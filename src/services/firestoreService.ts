import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  Gender,
  PartnerPreferences,
  SentInterest,
} from '../types/matrimony';

export interface DbUserProfile {
  uid: string;
  displayName: string;
  city: string;
  lookingFor: 'all' | Gender;
  profession: string;
  role: 'user' | 'admin';
  shortlistCount: number;
  sentCount: number;
  email: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface DbUserWorkspace {
  preferences: PartnerPreferences;
  shortlistedIds: string[];
  acceptedIncomingIds: string[];
  photoRequestedIds: string[];
  sentInterests: SentInterest[];
}

export interface DbUserBundle {
  profile: DbUserProfile;
  workspace: DbUserWorkspace;
}

function formatTs(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  return new Date().toISOString();
}

function sanitizeShortStr(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export async function fetchUserBundle(
  uid: string,
  fallbackPreferences: PartnerPreferences
): Promise<DbUserBundle | null> {
  const userPath = `users/${uid}`;
  let userSnap;
  try {
    userSnap = await getDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (!userSnap.exists()) {
    return null;
  }

  const u = userSnap.data();
  let email = '';
  const privatePath = `users/${uid}/private/info`;
  try {
    const privateSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
    if (privateSnap.exists()) {
      email = String(privateSnap.data().email ?? '');
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, privatePath);
  }

  let workspace: DbUserWorkspace = {
    preferences: fallbackPreferences,
    shortlistedIds: [],
    acceptedIncomingIds: [],
    photoRequestedIds: [],
    sentInterests: [],
  };
  const workspacePath = `users/${uid}/workspace/state`;
  try {
    const wsSnap = await getDoc(doc(db, 'users', uid, 'workspace', 'state'));
    if (wsSnap.exists()) {
      const ws = wsSnap.data();
      workspace = {
        preferences: (ws.preferences as PartnerPreferences) || fallbackPreferences,
        shortlistedIds: Array.isArray(ws.shortlistedIds)
          ? (ws.shortlistedIds as string[]).slice(0, 100)
          : [],
        acceptedIncomingIds: Array.isArray(ws.acceptedIncomingIds)
          ? (ws.acceptedIncomingIds as string[]).slice(0, 100)
          : [],
        photoRequestedIds: Array.isArray(ws.photoRequestedIds)
          ? (ws.photoRequestedIds as string[]).slice(0, 100)
          : [],
        sentInterests: Array.isArray(ws.sentInterests)
          ? (ws.sentInterests as SentInterest[]).slice(0, 100)
          : [],
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, workspacePath);
  }

  return {
    profile: {
      uid: String(u.uid ?? uid),
      displayName: String(u.displayName ?? ''),
      city: String(u.city ?? ''),
      lookingFor:
        u.lookingFor === 'bride' || u.lookingFor === 'groom' ? u.lookingFor : 'all',
      profession: String(u.profession ?? ''),
      role: u.role === 'admin' ? 'admin' : 'user',
      shortlistCount: Number(u.shortlistCount ?? 0),
      sentCount: Number(u.sentCount ?? 0),
      email,
      createdAtIso: formatTs(u.createdAt),
      updatedAtIso: formatTs(u.updatedAt),
    },
    workspace,
  };
}

export async function createUserBundleInDb(params: {
  uid: string;
  email: string;
  displayName: string;
  city: string;
  lookingFor: 'all' | Gender;
  profession: string;
  preferences: PartnerPreferences;
}): Promise<DbUserBundle> {
  const safeName = sanitizeShortStr(params.displayName, 80);
  const safeCity = sanitizeShortStr(params.city, 60) || 'Pune';
  const safeProf = sanitizeShortStr(params.profession, 80);
  const safeEmail = sanitizeShortStr(params.email, 120);
  const safePrefs: PartnerPreferences = {
    ...params.preferences,
    lookingFor: params.lookingFor,
  };

  if (safeName.length < 2) {
    throw new Error('Display name must be at least 2 characters.');
  }
  if (safeEmail.length < 3) {
    throw new Error('Verified email is required.');
  }

  const path = `users/${params.uid}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', params.uid), {
      uid: params.uid,
      displayName: safeName,
      city: safeCity,
      lookingFor: params.lookingFor,
      profession: safeProf,
      role: 'user',
      shortlistCount: 0,
      sentCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'users', params.uid, 'private', 'info'), {
      uid: params.uid,
      email: safeEmail,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'users', params.uid, 'workspace', 'state'), {
      uid: params.uid,
      preferences: safePrefs,
      shortlistedIds: [],
      acceptedIncomingIds: [],
      photoRequestedIds: [],
      sentInterests: [],
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }

  const nowIso = new Date().toISOString();
  return {
    profile: {
      uid: params.uid,
      displayName: safeName,
      city: safeCity,
      lookingFor: params.lookingFor,
      profession: safeProf,
      role: 'user',
      shortlistCount: 0,
      sentCount: 0,
      email: safeEmail,
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
    },
    workspace: {
      preferences: safePrefs,
      shortlistedIds: [],
      acceptedIncomingIds: [],
      photoRequestedIds: [],
      sentInterests: [],
    },
  };
}

export async function updateOwnUserProfileInDb(
  uid: string,
  updates: {
    displayName: string;
    city: string;
    lookingFor: 'all' | Gender;
    profession: string;
  }
): Promise<void> {
  const safeName = sanitizeShortStr(updates.displayName, 80);
  const safeCity = sanitizeShortStr(updates.city, 60) || 'Pune';
  const safeProf = sanitizeShortStr(updates.profession, 80);
  if (safeName.length < 2) {
    throw new Error('Display name must be at least 2 characters.');
  }
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: safeName,
      city: safeCity,
      lookingFor: updates.lookingFor,
      profession: safeProf,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveUserWorkspaceInDb(
  uid: string,
  workspace: DbUserWorkspace
): Promise<void> {
  const boundedShortlist = workspace.shortlistedIds.slice(0, 100);
  const boundedAccepted = workspace.acceptedIncomingIds.slice(0, 100);
  const boundedPhoto = workspace.photoRequestedIds.slice(0, 100);
  const boundedSent = workspace.sentInterests.slice(0, 100);
  const path = `users/${uid}/workspace/state`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid, 'workspace', 'state'), {
      preferences: workspace.preferences,
      shortlistedIds: boundedShortlist,
      acceptedIncomingIds: boundedAccepted,
      photoRequestedIds: boundedPhoto,
      sentInterests: boundedSent,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', uid), {
      shortlistCount: boundedShortlist.length,
      sentCount: boundedSent.length,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchProfileVerificationsInDb(): Promise<Record<string, boolean>> {
  const path = 'profileVerifications';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    const map: Record<string, boolean> = {};
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (typeof data.profileId === 'string' && typeof data.verified === 'boolean') {
        map[data.profileId] = data.verified;
      }
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function setProfileVerificationInDb(
  profileId: string,
  verified: boolean,
  adminUid: string
): Promise<void> {
  const safeId = sanitizeShortStr(profileId, 128);
  const path = `profileVerifications/${safeId}`;
  try {
    await setDoc(doc(db, 'profileVerifications', safeId), {
      profileId: safeId,
      verified: Boolean(verified),
      updatedByUid: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAllRegisteredUsersForAdmin(): Promise<DbUserProfile[]> {
  const path = 'users';
  let snap;
  try {
    snap = await getDocs(query(collection(db, path), limit(50)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }

  const users: DbUserProfile[] = [];
  for (const docSnap of snap.docs) {
    const u = docSnap.data();
    const uid = String(u.uid ?? docSnap.id);
    let email = '';
    try {
      const privSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
      if (privSnap.exists()) {
        email = String(privSnap.data().email ?? '');
      }
    } catch {
      email = '';
    }
    users.push({
      uid,
      displayName: String(u.displayName ?? ''),
      city: String(u.city ?? ''),
      lookingFor:
        u.lookingFor === 'bride' || u.lookingFor === 'groom' ? u.lookingFor : 'all',
      profession: String(u.profession ?? ''),
      role: u.role === 'admin' ? 'admin' : 'user',
      shortlistCount: Number(u.shortlistCount ?? 0),
      sentCount: Number(u.sentCount ?? 0),
      email,
      createdAtIso: formatTs(u.createdAt),
      updatedAtIso: formatTs(u.updatedAt),
    });
  }

  return users.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
}
