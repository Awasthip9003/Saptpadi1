import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PROFILES } from './src/data/profiles.ts';
import {
  ADMIN_USERNAME,
  authenticateAdmin,
  authenticateUser,
  claimAdminCredentials,
  isAdminConfigured,
  listPublicUsers,
  registerUser,
  requireAdmin,
  requireAuth,
  verifyFirebaseIdTokenAndIssueSession,
  type AuthenticatedRequest,
} from './src/server/auth.ts';
import {
  getTopCompatibleMatches,
  searchAndFilterProfiles,
} from './src/server/matchmakingEngine.ts';
import {
  DEFAULT_SERVER_PREFERENCES,
  MATRIMONY_BACKEND_SCHEMA,
  validatePartnerPreferences,
  validateSearchFilters,
  validateTopMatchLimit,
} from './src/server/schema.ts';
import type { PartnerPreferences, Profile } from './src/types/matrimony.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Mutable in-memory profiles store so admin ID verification updates reflect immediately
const serverProfiles: Profile[] = PROFILES.map((p) => ({ ...p }));

// Per-user preference store keyed by authenticated uid
const preferencesByUser = new Map<string, PartnerPreferences>();

function getUserPreferences(
  uid: string,
  defaultLookingFor: PartnerPreferences['lookingFor']
): PartnerPreferences {
  const existing = preferencesByUser.get(uid);
  if (existing) return existing;
  const initial: PartnerPreferences = {
    ...DEFAULT_SERVER_PREFERENCES,
    lookingFor: defaultLookingFor,
  };
  preferencesByUser.set(uid, initial);
  return initial;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Public Auth Routes
  app.post('/api/auth/signup', (req, res) => {
    const result = registerUser(req.body);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    const preferences = getUserPreferences(result.user.uid, result.user.lookingFor);
    res.status(201).json({
      token: result.token,
      user: result.user,
      preferences,
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const result = authenticateUser(req.body);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    const preferences = getUserPreferences(result.user.uid, result.user.lookingFor);
    res.json({
      token: result.token,
      user: result.user,
      preferences,
    });
  });

  app.post('/api/auth/firebase-session', async (req, res) => {
    const result = await verifyFirebaseIdTokenAndIssueSession(req.body);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    const preferences = getUserPreferences(result.user.uid, result.user.lookingFor);
    res.json({
      token: result.token,
      user: result.user,
      preferences,
    });
  });

  app.get('/api/auth/admin-status', (_req, res) => {
    res.json({
      configured: isAdminConfigured(),
      username: ADMIN_USERNAME,
    });
  });

  app.post('/api/auth/admin-claim', (req, res) => {
    const result = claimAdminCredentials(req.body);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    const preferences = getUserPreferences(result.user.uid, result.user.lookingFor);
    res.status(201).json({
      token: result.token,
      user: result.user,
      preferences,
    });
  });

  app.post('/api/auth/admin-login', (req, res) => {
    const result = authenticateAdmin(req.body);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    const preferences = getUserPreferences(result.user.uid, result.user.lookingFor);
    res.json({
      token: result.token,
      user: result.user,
      preferences,
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const preferences = getUserPreferences(user.uid, user.lookingFor);
    res.json({ user, preferences });
  });

  // Protected Schema & Matchmaking Routes
  app.get('/api/schema', requireAuth, (_req, res) => {
    res.json(MATRIMONY_BACKEND_SCHEMA);
  });

  app.get('/api/preferences', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    res.json({ preferences: getUserPreferences(user.uid, user.lookingFor) });
  });

  app.put('/api/preferences', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const validated = validatePartnerPreferences(req.body?.preferences ?? req.body);
    preferencesByUser.set(user.uid, validated);
    const topMatches = getTopCompatibleMatches(serverProfiles, validated, 5);
    res.json({ preferences: validated, topMatches });
  });

  app.post('/api/profiles/search', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const filters = validateSearchFilters(req.body?.filters);
    const prefs = req.body?.preferences
      ? validatePartnerPreferences(req.body.preferences)
      : getUserPreferences(user.uid, user.lookingFor);

    const { results, facets } = searchAndFilterProfiles(serverProfiles, filters, prefs);
    res.json({
      total: results.length,
      filtersApplied: filters,
      facets,
      results,
    });
  });

  app.post('/api/matches/top', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const prefs = req.body?.preferences
      ? validatePartnerPreferences(req.body.preferences)
      : getUserPreferences(user.uid, user.lookingFor);
    const limit = validateTopMatchLimit(req.body?.limit);
    const topMatches = getTopCompatibleMatches(serverProfiles, prefs, limit);

    res.json({
      limit,
      preferences: prefs,
      weights: MATRIMONY_BACKEND_SCHEMA.matchmakingWeights,
      topMatches,
    });
  });

  // Admin-Only Routes
  app.get(
    '/api/admin/overview',
    requireAuth,
    requireAdmin,
    (_req: AuthenticatedRequest, res) => {
      const users = listPublicUsers();
      const verifiedCount = serverProfiles.filter((p) => p.verified).length;
      res.json({
        stats: {
          totalProfiles: serverProfiles.length,
          verifiedCount,
          unverifiedCount: serverProfiles.length - verifiedCount,
          registeredUsersCount: users.length,
        },
        profiles: serverProfiles.map((p) => ({
          id: p.id,
          code: p.code,
          name: p.name,
          nameMr: p.nameMr,
          age: p.age,
          gender: p.gender,
          city: p.city,
          cityMr: p.cityMr,
          profession: p.profession,
          professionMr: p.professionMr,
          religion: p.religion,
          religionMr: p.religionMr,
          verified: p.verified,
        })),
        users,
      });
    }
  );

  app.post(
    '/api/admin/profiles/:id/verify',
    requireAuth,
    requireAdmin,
    (req: AuthenticatedRequest, res) => {
      const targetId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
      const target = serverProfiles.find((p) => p.id === targetId);
      if (!target) {
        res.status(404).json({ error: 'Profile not found.' });
        return;
      }
      if (typeof req.body?.verified !== 'boolean') {
        res.status(400).json({ error: 'verified boolean field is required.' });
        return;
      }
      target.verified = req.body.verified;
      res.json({
        profile: {
          id: target.id,
          code: target.code,
          verified: target.verified,
        },
      });
    }
  );

  // Safe JSON error handler for malformed JSON bodies
  app.use(
    (
      err: Error,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      if (err instanceof SyntaxError) {
        res.status(400).json({ error: 'Invalid JSON request payload' });
        return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  );

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Saptapadi server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
