import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, type User as FirebaseUser } from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PROFILES } from '../data/profiles';
import { auth, googleProvider } from '../firebase';
import { Copy, translateCity, translateReligion } from '../i18n/translations';
import {
  DbUserProfile,
  fetchAllRegisteredUsersForAdmin,
  setProfileVerificationInDb,
} from '../services/firestoreService';
import { Language } from '../types/matrimony';

interface AdminPanelProps {
  token: string;
  lang: Language;
  copy: Copy;
  verificationOverrides: Record<string, boolean>;
  onUnauthorized: () => void;
  onProfileVerificationChanged: (nextOverrides?: Record<string, boolean>) => void;
  onBack: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  token,
  lang,
  copy,
  verificationOverrides,
  onUnauthorized,
  onProfileVerificationChanged,
  onBack,
}) => {
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(() => auth.currentUser);
  const [dbUsers, setDbUsers] = useState<DbUserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [dbError, setDbError] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
    });
    return unsub;
  }, []);

  const isAdminGoogleReady =
    Boolean(fbUser) &&
    fbUser?.email === 'pa1876220@gmail.com' &&
    fbUser?.emailVerified === true;

  const loadFirestoreUsers = useCallback(async () => {
    if (!isAdminGoogleReady) return;
    setLoading(true);
    setDbError('');
    try {
      const users = await fetchAllRegisteredUsersForAdmin();
      setDbUsers(users);
    } catch (err) {
      setDbError(
        err instanceof Error ? err.message : 'Unable to query Firestore database.'
      );
    } finally {
      setLoading(false);
    }
  }, [isAdminGoogleReady]);

  useEffect(() => {
    if (isAdminGoogleReady) {
      void loadFirestoreUsers();
    }
  }, [isAdminGoogleReady, loadFirestoreUsers]);

  const handleConnectAdminGoogle = async () => {
    setDbError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setDbError(
        err instanceof Error ? err.message : 'Google authentication failed.'
      );
    }
  };

  const handleToggleVerify = async (profileId: string, nextVerified: boolean) => {
    setUpdatingId(profileId);
    try {
      if (isAdminGoogleReady && fbUser) {
        await setProfileVerificationInDb(profileId, nextVerified, fbUser.uid);
      }

      const res = await fetch(
        `/api/admin/profiles/${encodeURIComponent(profileId)}/verify`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ verified: nextVerified }),
        }
      );
      if (res.status === 401 || res.status === 403) {
        onUnauthorized();
        return;
      }

      onProfileVerificationChanged({
        ...verificationOverrides,
        [profileId]: nextVerified,
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const mergedProfiles = PROFILES.map((p) => ({
    ...p,
    verified:
      typeof verificationOverrides[p.id] === 'boolean'
        ? verificationOverrides[p.id]
        : p.verified,
  }));

  const verifiedCount = mergedProfiles.filter((p) => p.verified).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E7E2DA] pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#9F1239]">
            <ShieldCheck className="w-4 h-4" />
            <span>{copy.adminRoleBadge}</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E1B18]">
            {copy.adminPanelTitle}
          </h2>
          <p className="text-sm text-[#575049]">{copy.adminPanelSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto shrink-0">
          {isAdminGoogleReady && (
            <button
              type="button"
              onClick={() => void loadFirestoreUsers()}
              disabled={loading}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-white border border-[#DED7CC] hover:border-[#9F1239] text-[#1E1B18] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{copy.adminDbRefresh}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white border border-[#DED7CC] hover:border-[#9F1239] text-[#1E1B18] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{copy.adminBackToMatchmaking}</span>
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E7E2DA] rounded-xl p-5 space-y-1">
          <p className="text-xs text-[#7A7168]">{copy.adminStatTotalProfiles}</p>
          <p className="text-2xl font-semibold text-[#1E1B18] tabular-nums">
            {mergedProfiles.length}
          </p>
        </div>
        <div className="bg-white border border-[#E7E2DA] rounded-xl p-5 space-y-1">
          <p className="text-xs text-[#7A7168]">{copy.adminStatVerified}</p>
          <p className="text-2xl font-semibold text-[#0F766E] tabular-nums">
            {verifiedCount}
          </p>
        </div>
        <div className="bg-white border border-[#E7E2DA] rounded-xl p-5 space-y-1">
          <p className="text-xs text-[#7A7168]">{copy.adminStatPending}</p>
          <p className="text-2xl font-semibold text-[#9F1239] tabular-nums">
            {mergedProfiles.length - verifiedCount}
          </p>
        </div>
        <div className="bg-white border border-[#E7E2DA] rounded-xl p-5 space-y-1">
          <p className="text-xs text-[#7A7168]">{copy.adminStatRegisteredUsers}</p>
          <p className="text-2xl font-semibold text-[#1E1B18] tabular-nums">
            {isAdminGoogleReady ? dbUsers.length : '—'}
          </p>
        </div>
      </div>

      {/* Live Firestore Registered Users Database */}
      <section className="bg-white border border-[#E7E2DA] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E7E2DA] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#9F1239]" />
            <h3 className="font-display text-lg font-semibold text-[#1E1B18]">
              {copy.adminMembersListTitle}
            </h3>
          </div>
          {isAdminGoogleReady && (
            <span className="text-xs text-[#0F766E] font-medium">
              {fbUser?.email}
            </span>
          )}
        </div>

        {!isAdminGoogleReady ? (
          <div className="p-8 text-center space-y-4">
            <Users className="w-8 h-8 text-[#9F1239] mx-auto" />
            <p className="text-sm text-[#575049] max-w-md mx-auto">
              {copy.authAdminConnectGoogleHint}
            </p>
            <button
              type="button"
              onClick={() => void handleConnectAdminGoogle()}
              className="px-4 py-2.5 text-xs font-semibold bg-[#9F1239] hover:bg-[#881337] text-white rounded-lg cursor-pointer"
            >
              {copy.authAdminConnectGoogle}
            </button>
          </div>
        ) : dbError ? (
          <div className="p-6 text-xs text-[#9F1239] bg-[#FFF1F2]">{dbError}</div>
        ) : dbUsers.length === 0 ? (
          <div className="px-6 py-10 text-sm text-[#7A7168] text-center">
            {loading ? copy.authSubmitting : copy.adminNoMembersYet}
          </div>
        ) : (
          <div className="divide-y divide-[#EFECE6]">
            {dbUsers.map((u) => (
              <div
                key={u.uid}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#1E1B18]">
                      {u.displayName}
                    </span>
                    <span className="text-[#575049]">{u.email}</span>
                  </div>
                  <p className="text-[#575049]">
                    {u.city}
                    {u.profession ? ` · ${u.profession}` : ''} ·{' '}
                    {u.lookingFor === 'all'
                      ? copy.all
                      : u.lookingFor === 'bride'
                        ? copy.bride
                        : copy.groom}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-[#7A7168] shrink-0 tabular-nums">
                  <span>
                    {copy.navShortlisted}: <strong className="text-[#1E1B18]">{u.shortlistCount}</strong>
                  </span>
                  <span>
                    {copy.navInterests}: <strong className="text-[#1E1B18]">{u.sentCount}</strong>
                  </span>
                  <span>{new Date(u.createdAtIso).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Profile ID Verification Database */}
      <section className="bg-white border border-[#E7E2DA] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E7E2DA] flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-[#1E1B18]">
            {copy.adminProfilesListTitle}
          </h3>
        </div>
        <div className="divide-y divide-[#EFECE6]">
          {mergedProfiles.map((p) => (
            <div
              key={p.id}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-[#1E1B18]">
                    {lang === 'mr' ? p.nameMr : p.name}
                  </span>
                  <span className="text-xs text-[#7A7168] tabular-nums">{p.code}</span>
                  {p.verified ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{copy.verifiedText}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#9F1239]">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>{copy.pendingStatus}</span>
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#575049]">
                  {p.age} {copy.yearsShort} · {translateCity(p.city, lang)} ·{' '}
                  {translateReligion(p.religion, lang)} ·{' '}
                  {lang === 'mr' ? p.professionMr : p.profession}
                </p>
              </div>

              <button
                type="button"
                disabled={updatingId === p.id}
                onClick={() => void handleToggleVerify(p.id, !p.verified)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 ${
                  p.verified
                    ? 'bg-white border-[#DED7CC] text-[#575049] hover:border-[#9F1239] hover:text-[#9F1239]'
                    : 'bg-[#0F766E] border-[#0F766E] text-white hover:bg-[#115E59]'
                }`}
              >
                {p.verified ? copy.adminRevokeVerifyAction : copy.adminVerifyAction}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
