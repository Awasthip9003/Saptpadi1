import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { NextFunction, Request, Response } from 'express';
import type { Gender } from '../types/matrimony.ts';

export type UserRole = 'user' | 'admin';

export interface AuthUserPublic {
  uid: string;
  name: string;
  email: string;
  lookingFor: 'all' | Gender;
  role: UserRole;
}

interface StoredUser extends AuthUserPublic {
  passwordHash: string; // "<saltHex>:<scryptHex>"
  createdAt: string;
}

export interface AuthenticatedRequest extends Request {
  authUser?: AuthUserPublic;
}

export const ADMIN_USERNAME = 'Awasthi';

// Read Firebase projectId from firebase-applet-config.json without bundling issues
function loadFirebaseProjectId(): string {
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as {
        projectId?: string;
      };
      if (parsed.projectId) return parsed.projectId;
    }
  } catch {
    // ignore
  }
  return '';
}

const FIREBASE_PROJECT_ID = loadFirebaseProjectId();

// Ephemeral server secret fallback (never hardcoded; overridden by process.env.SESSION_SECRET when set)
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

// In-memory user store keyed by normalized lowercase email (fallback/session tracking)
const usersByEmail = new Map<string, StoredUser>();

// In-memory first-run claimed admin scrypt hash (overridden whenever process.env.ADMIN_PASSWORD is set)
let claimedAdminHash: string | null = null;

// Cached Google public x509 certs for Firebase ID token verification
let cachedCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(hashHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function verifyEnvSecret(submitted: string, configured: string): boolean {
  const a = crypto.createHash('sha256').update(submitted, 'utf8').digest();
  const b = crypto.createHash('sha256').update(configured, 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}

export function isEnvAdminConfigured(): boolean {
  return (
    typeof process.env.ADMIN_PASSWORD === 'string' &&
    process.env.ADMIN_PASSWORD.length > 0
  );
}

export function isAdminConfigured(): boolean {
  return isEnvAdminConfigured() || claimedAdminHash !== null;
}

export function signToken(user: AuthUserPublic): string {
  const payload = {
    uid: user.uid,
    name: user.name,
    email: user.email,
    lookingFor: user.lookingFor,
    role: user.role,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url'
  );
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

export function verifyToken(token: string): AuthUserPublic | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encodedPayload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encodedPayload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as AuthUserPublic & { exp?: number };
    if (!decoded.uid || !decoded.email || !decoded.name) return null;
    if (typeof decoded.exp !== 'number' || decoded.exp < Date.now()) return null;
    return {
      uid: decoded.uid,
      name: decoded.name,
      email: decoded.email,
      lookingFor:
        decoded.lookingFor === 'bride' || decoded.lookingFor === 'groom'
          ? decoded.lookingFor
          : 'all',
      role: decoded.role === 'admin' ? 'admin' : 'user',
    };
  } catch {
    return null;
  }
}

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  if (cachedCerts && cachedCerts.expiresAt > Date.now()) {
    return cachedCerts.certs;
  }
  const res = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!res.ok) {
    throw new Error('Failed to fetch Firebase public certificates.');
  }
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  const certs = (await res.json()) as Record<string, string>;
  cachedCerts = {
    certs,
    expiresAt: Date.now() + Math.max(60, maxAgeSec) * 1000,
  };
  return certs;
}

export async function verifyFirebaseIdTokenAndIssueSession(raw: unknown): Promise<
  | { ok: true; user: AuthUserPublic; token: string }
  | { ok: false; status: number; error: string }
> {
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const idToken = typeof body.idToken === 'string' ? body.idToken.trim() : '';
  const displayNameInput =
    typeof body.displayName === 'string' ? body.displayName.trim().slice(0, 80) : '';
  const lookingForRaw = body.lookingFor;
  const lookingFor: 'all' | Gender =
    lookingForRaw === 'bride' || lookingForRaw === 'groom' ? lookingForRaw : 'all';

  if (!idToken || idToken.split('.').length !== 3 || !FIREBASE_PROJECT_ID) {
    return { ok: false, status: 400, error: 'Invalid Firebase ID token.' };
  }

  try {
    const [headerB64, payloadB64, sigB64] = idToken.split('.');
    const header = JSON.parse(
      Buffer.from(headerB64, 'base64url').toString('utf8')
    ) as { alg?: string; kid?: string };
    if (header.alg !== 'RS256' || !header.kid) {
      return { ok: false, status: 401, error: 'Invalid token header.' };
    }

    const certs = await getFirebasePublicCerts();
    const certPem = certs[header.kid];
    if (!certPem) {
      return { ok: false, status: 401, error: 'Unknown signing key.' };
    }

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();
    const isValidSig = verifier.verify(certPem, Buffer.from(sigB64, 'base64url'));
    if (!isValidSig) {
      return { ok: false, status: 401, error: 'Invalid token signature.' };
    }

    const payload = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as {
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      iat?: number;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };

    const nowSec = Math.floor(Date.now() / 1000);
    if (
      payload.aud !== FIREBASE_PROJECT_ID ||
      payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}` ||
      !payload.sub ||
      typeof payload.exp !== 'number' ||
      payload.exp <= nowSec ||
      payload.email_verified !== true ||
      !payload.email
    ) {
      return { ok: false, status: 401, error: 'Firebase session verification failed.' };
    }

    const user: AuthUserPublic = {
      uid: payload.sub,
      name: displayNameInput || payload.name || payload.email.split('@')[0],
      email: payload.email.toLowerCase(),
      lookingFor,
      role: 'user',
    };

    const token = signToken(user);
    return { ok: true, user, token };
  } catch {
    return { ok: false, status: 401, error: 'Unable to verify Firebase session.' };
  }
}

export function registerUser(raw: unknown):
  | { ok: true; user: AuthUserPublic; token: string }
  | { ok: false; status: number; error: string } {
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const lookingForRaw = body.lookingFor;
  const lookingFor: 'all' | Gender =
    lookingForRaw === 'bride' || lookingForRaw === 'groom' ? lookingForRaw : 'all';

  if (name.length < 2 || name.length > 80) {
    return { ok: false, status: 400, error: 'Name must be between 2 and 80 characters.' };
  }
  if (!EMAIL_RE.test(email) || email.length > 120) {
    return { ok: false, status: 400, error: 'Please provide a valid email address.' };
  }
  if (password.length < 8 || password.length > 128) {
    return {
      ok: false,
      status: 400,
      error: 'Password must be between 8 and 128 characters.',
    };
  }

  if (usersByEmail.has(email)) {
    return {
      ok: false,
      status: 409,
      error: 'An account with this email already exists. Please log in.',
    };
  }

  const uid = `usr_${crypto.randomUUID()}`;
  const publicUser: AuthUserPublic = {
    uid,
    name,
    email,
    lookingFor,
    role: 'user',
  };
  usersByEmail.set(email, {
    ...publicUser,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  });

  const token = signToken(publicUser);
  return { ok: true, user: publicUser, token };
}

export function authenticateUser(raw: unknown):
  | { ok: true; user: AuthUserPublic; token: string }
  | { ok: false; status: number; error: string } {
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!EMAIL_RE.test(email) || !password) {
    return { ok: false, status: 400, error: 'Please enter both email and password.' };
  }

  const stored = usersByEmail.get(email);
  if (!stored || !verifyPassword(password, stored.passwordHash)) {
    return { ok: false, status: 401, error: 'Invalid email or password.' };
  }

  const publicUser: AuthUserPublic = {
    uid: stored.uid,
    name: stored.name,
    email: stored.email,
    lookingFor: stored.lookingFor,
    role: stored.role,
  };
  const token = signToken(publicUser);
  return { ok: true, user: publicUser, token };
}

function getAdminPublicUser(): AuthUserPublic {
  return {
    uid: 'admin_awasthi',
    name: ADMIN_USERNAME,
    email: 'pa1876220@gmail.com',
    lookingFor: 'all',
    role: 'admin',
  };
}

export function claimAdminCredentials(raw: unknown):
  | { ok: true; user: AuthUserPublic; token: string }
  | { ok: false; status: number; error: string } {
  if (isAdminConfigured()) {
    return {
      ok: false,
      status: 409,
      error: 'Admin access is already configured. Please log in.',
    };
  }

  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (username !== ADMIN_USERNAME) {
    return {
      ok: false,
      status: 400,
      error: `Admin username must be "${ADMIN_USERNAME}".`,
    };
  }
  if (password.length < 6 || password.length > 128) {
    return {
      ok: false,
      status: 400,
      error: 'Admin password must be between 6 and 128 characters.',
    };
  }

  claimedAdminHash = hashPassword(password);
  const adminUser = getAdminPublicUser();
  const token = signToken(adminUser);
  return { ok: true, user: adminUser, token };
}

export function authenticateAdmin(raw: unknown):
  | { ok: true; user: AuthUserPublic; token: string }
  | { ok: false; status: number; error: string } {
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!username || !password) {
    return { ok: false, status: 400, error: 'Please enter admin username and password.' };
  }

  if (!isAdminConfigured()) {
    return {
      ok: false,
      status: 403,
      error: 'Admin password is not configured yet. Please complete first-run setup.',
    };
  }

  if (username !== ADMIN_USERNAME) {
    return { ok: false, status: 401, error: 'Invalid admin username or password.' };
  }

  const valid = isEnvAdminConfigured()
    ? verifyEnvSecret(password, process.env.ADMIN_PASSWORD!)
    : claimedAdminHash !== null && verifyPassword(password, claimedAdminHash);

  if (!valid) {
    return { ok: false, status: 401, error: 'Invalid admin username or password.' };
  }

  const adminUser = getAdminPublicUser();
  const token = signToken(adminUser);
  return { ok: true, user: adminUser, token };
}

export function listPublicUsers(): Array<AuthUserPublic & { createdAt: string }> {
  return Array.from(usersByEmail.values()).map((u) => ({
    uid: u.uid,
    name: u.name,
    email: u.email,
    lookingFor: u.lookingFor,
    role: u.role,
    createdAt: u.createdAt,
  }));
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const user = verifyToken(token);
  if (!user) {
    res.status(401).json({ error: 'Invalid or expired session.' });
    return;
  }
  req.authUser = user;
  next();
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.authUser || req.authUser.role !== 'admin') {
    res.status(403).json({ error: 'Admin privileges required.' });
    return;
  }
  next();
}
