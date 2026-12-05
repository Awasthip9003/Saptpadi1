import React, { useEffect, useState } from 'react';
import { signInWithPopup, type User as FirebaseUser } from 'firebase/auth';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { Copy } from '../i18n/translations';
import {
  createUserBundleInDb,
  DbUserBundle,
  fetchUserBundle,
} from '../services/firestoreService';
import { Gender, Language, PartnerPreferences } from '../types/matrimony';
import { DEFAULT_PREFERENCES } from '../utils/matchmaking';

export interface AuthUser {
  uid: string;
  name: string;
  email: string;
  lookingFor: 'all' | Gender;
  role: 'user' | 'admin';
}

interface AuthGateProps {
  lang: Language;
  copy: Copy;
  initialMode?: 'user' | 'admin';
  onChangeLang: (lang: Language) => void;
  onBackToHome?: () => void;
  onAuthenticated: (
    token: string,
    user: AuthUser,
    preferences: PartnerPreferences,
    userBundle?: DbUserBundle
  ) => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  lang,
  copy,
  initialMode = 'user',
  onChangeLang,
  onBackToHome,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'user' | 'admin'>(initialMode);

  // User Firebase Auth + Firestore registration state
  const [pendingFirebaseUser, setPendingFirebaseUser] =
    useState<FirebaseUser | null>(null);
  const [pendingToken, setPendingToken] = useState<string>('');
  const [regName, setRegName] = useState('');
  const [regCity, setRegCity] = useState('');
  const [regProfession, setRegProfession] = useState('');
  const [regLookingFor, setRegLookingFor] = useState<'all' | Gender>('all');

  // Admin mode state
  const [adminUsername, setAdminUsername] = useState('Awasthi');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [adminConfigured, setAdminConfigured] = useState<boolean>(true);
  const [adminStatusLoading, setAdminStatusLoading] = useState<boolean>(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setErrorMsg('');
  }, [initialMode]);

  useEffect(() => {
    if (mode !== 'admin') return;
    let active = true;
    setAdminStatusLoading(true);
    fetch('/api/auth/admin-status')
      .then((res) => res.json())
      .then((data: { configured?: boolean; username?: string }) => {
        if (!active) return;
        setAdminConfigured(Boolean(data.configured));
        if (data.username) {
          setAdminUsername(data.username);
        }
      })
      .catch(() => {
        if (active) setAdminConfigured(true);
      })
      .finally(() => {
        if (active) setAdminStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mode]);

  const handleUserGoogleSignIn = async () => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const fbUser = cred.user;
      const idToken = await fbUser.getIdToken();

      const sessionRes = await fetch('/api/auth/firebase-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idToken,
          displayName: fbUser.displayName || '',
        }),
      });

      const contentType = sessionRes.headers.get('content-type') || '';
      const isStaticHost =
        sessionRes.status === 404 ||
        sessionRes.status === 405 ||
        !contentType.includes('application/json');

      let resolvedToken = idToken;
      let resolvedPrefs: PartnerPreferences = DEFAULT_PREFERENCES;

      if (!isStaticHost) {
        const sessionJson = (await sessionRes.json()) as {
          token?: string;
          user?: AuthUser;
          preferences?: PartnerPreferences;
          error?: string;
        };

        if (!sessionRes.ok || !sessionJson.token || !sessionJson.user) {
          setErrorMsg(
            sessionJson.error || 'Could not verify Google account with server.'
          );
          return;
        }
        resolvedToken = sessionJson.token;
        resolvedPrefs = sessionJson.preferences || DEFAULT_PREFERENCES;
      }

      const existingBundle = await fetchUserBundle(fbUser.uid, resolvedPrefs);

      if (existingBundle) {
        onAuthenticated(
          resolvedToken,
          {
            uid: fbUser.uid,
            name: existingBundle.profile.displayName,
            email: existingBundle.profile.email || fbUser.email || '',
            lookingFor: existingBundle.profile.lookingFor,
            role: 'user',
          },
          existingBundle.workspace.preferences,
          existingBundle
        );
      } else {
        setPendingFirebaseUser(fbUser);
        setPendingToken(resolvedToken);
        setRegName(fbUser.displayName || '');
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Google Sign-In failed. Please try again.';
      setErrorMsg(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteUserRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingFirebaseUser || !pendingToken) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      const bundle = await createUserBundleInDb({
        uid: pendingFirebaseUser.uid,
        email: pendingFirebaseUser.email || '',
        displayName: regName,
        city: regCity,
        lookingFor: regLookingFor,
        profession: regProfession,
        preferences: {
          ...DEFAULT_PREFERENCES,
          lookingFor: regLookingFor,
        },
      });

      onAuthenticated(
        pendingToken,
        {
          uid: pendingFirebaseUser.uid,
          name: bundle.profile.displayName,
          email: bundle.profile.email,
          lookingFor: bundle.profile.lookingFor,
          role: 'user',
        },
        bundle.workspace.preferences,
        bundle
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not save user profile to database.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const endpoint = adminConfigured
        ? '/api/auth/admin-login'
        : '/api/auth/admin-claim';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: adminUsername,
          password: adminPassword,
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (res.status === 404 || res.status === 405 || !contentType.includes('application/json')) {
        setErrorMsg(
          lang === 'mr'
            ? 'अ‍ॅडमिन मोडसाठी बॅकएंड सर्व्हर आवश्यक आहे (GitHub Pages वर फक्त युजर लॉगिन चालते).'
            : 'Admin mode requires full-stack hosting with the backend server.'
        );
        return;
      }
      const data = (await res.json()) as {
        token?: string;
        user?: AuthUser;
        preferences?: PartnerPreferences;
        error?: string;
      };
      if (!res.ok || !data.token || !data.user || !data.preferences) {
        setErrorMsg(data.error || 'Admin authentication failed.');
        return;
      }
      onAuthenticated(data.token, data.user, data.preferences);
    } catch {
      setErrorMsg('Unable to reach authentication server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1E1B18]">
      {/* Clean Minimal Top Bar */}
      <header className="border-b border-[#E7E2DA] bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <span className="font-display text-2xl font-semibold tracking-tight text-[#1E1B18] whitespace-nowrap shrink-0">
            {copy.brand}
          </span>

          <div className="flex items-center gap-3 shrink-0">
            {onBackToHome && (
              <button
                type="button"
                onClick={onBackToHome}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#575049] hover:text-[#1E1B18] border border-[#DED7CC] hover:border-[#9F1239] bg-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{copy.backToHome}</span>
              </button>
            )}

            <div
              role="group"
              aria-label="Language"
              className="inline-flex items-center p-1 bg-[#F2EDE4] rounded-lg shrink-0"
            >
              <button
                type="button"
                onClick={() => onChangeLang('mr')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lang === 'mr'
                    ? 'bg-white text-[#1E1B18] shadow-xs'
                    : 'text-[#575049] hover:text-[#1E1B18]'
                }`}
              >
                मराठी
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lang === 'en'
                    ? 'bg-white text-[#1E1B18] shadow-xs'
                    : 'text-[#575049] hover:text-[#1E1B18]'
                }`}
              >
                English
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Split Content */}
      <main className="flex-1 flex items-center py-10 sm:py-16">
        <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Editorial Pitch */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-3">
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#1E1B18] leading-tight text-balance">
                {copy.heroTitle}
              </h1>
              <p className="text-base text-[#575049] leading-relaxed max-w-xl">
                {copy.heroSubtitle}
              </p>
            </div>

            <div className="space-y-5 pt-4 border-t border-[#E7E2DA]">
              <div className="space-y-1">
                <h2 className="font-sans text-sm font-semibold text-[#1E1B18]">
                  {copy.authFeature1Title}
                </h2>
                <p className="text-sm text-[#575049] leading-relaxed">
                  {copy.authFeature1Desc}
                </p>
              </div>
              <div className="space-y-1">
                <h2 className="font-sans text-sm font-semibold text-[#1E1B18]">
                  {copy.authFeature2Title}
                </h2>
                <p className="text-sm text-[#575049] leading-relaxed">
                  {copy.authFeature2Desc}
                </p>
              </div>
              <div className="space-y-1">
                <h2 className="font-sans text-sm font-semibold text-[#1E1B18]">
                  {copy.authFeature3Title}
                </h2>
                <p className="text-sm text-[#575049] leading-relaxed">
                  {copy.authFeature3Desc}
                </p>
              </div>
            </div>
          </div>

          {/* Right Auth Form Card */}
          <div className="lg:col-span-6">
            <div className="bg-white border border-[#E7E2DA] rounded-2xl p-6 sm:p-8 max-w-md mx-auto lg:ml-auto lg:mr-0">
              {/* Separate User Login vs Admin Mode Switch */}
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#F2EDE4] rounded-lg mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode('user');
                    setErrorMsg('');
                  }}
                  className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                    mode === 'user'
                      ? 'bg-white text-[#1E1B18] shadow-xs'
                      : 'text-[#575049] hover:text-[#1E1B18]'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>{copy.authTabUser}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('admin');
                    setErrorMsg('');
                  }}
                  className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                    mode === 'admin'
                      ? 'bg-white text-[#9F1239] shadow-xs'
                      : 'text-[#575049] hover:text-[#1E1B18]'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>{copy.authTabAdmin}</span>
                </button>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="mb-4 px-3.5 py-2.5 text-xs font-medium text-[#9F1239] bg-[#FFF1F2] border border-[#FECDD3] rounded-lg"
                >
                  {errorMsg}
                </div>
              )}

              {mode === 'user' ? (
                !pendingFirebaseUser ? (
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <h2 className="font-display text-2xl font-semibold text-[#1E1B18]">
                        {copy.authUserTitle}
                      </h2>
                      <p className="text-xs text-[#575049] leading-relaxed">
                        {copy.authUserSubtitle}
                      </p>
                    </div>

                    <div className="flex items-start gap-2.5 p-3.5 bg-[#FAF8F5] border border-[#E7E2DA] rounded-xl text-xs text-[#575049]">
                      <Lock className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                      <span>{copy.userDbIsolationNote}</span>
                    </div>

                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleUserGoogleSignIn()}
                      className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#9F1239] hover:bg-[#881337] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                    >
                      {submitting ? copy.authSubmitting : copy.authUserGoogleBtn}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCompleteUserRegistration} className="space-y-4">
                    <div className="space-y-1.5">
                      <h2 className="font-display text-2xl font-semibold text-[#1E1B18]">
                        {copy.authProfileSetupTitle}
                      </h2>
                      <p className="text-xs text-[#575049] leading-relaxed">
                        {copy.authProfileSetupHint}
                      </p>
                    </div>

                    <div className="text-xs px-3 py-2 bg-[#FAF8F5] border border-[#E7E2DA] rounded-lg text-[#575049]">
                      {pendingFirebaseUser.email}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="reg-name"
                        className="block text-xs font-semibold text-[#3D3731]"
                      >
                        {copy.authNameLabel}
                      </label>
                      <input
                        id="reg-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={80}
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder={copy.authNamePlaceholder}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#DED7CC] rounded-lg text-[#1E1B18] placeholder:text-[#8E857B] focus:outline-none focus:border-[#9F1239]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="reg-city"
                          className="block text-xs font-semibold text-[#3D3731]"
                        >
                          {copy.cityLabel}
                        </label>
                        <input
                          id="reg-city"
                          type="text"
                          required
                          minLength={1}
                          maxLength={60}
                          value={regCity}
                          onChange={(e) => setRegCity(e.target.value)}
                          placeholder={copy.authCityPlaceholder}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#DED7CC] rounded-lg text-[#1E1B18] placeholder:text-[#8E857B] focus:outline-none focus:border-[#9F1239]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="reg-prof"
                          className="block text-xs font-semibold text-[#3D3731]"
                        >
                          {copy.occupationLabel}
                        </label>
                        <input
                          id="reg-prof"
                          type="text"
                          maxLength={80}
                          value={regProfession}
                          onChange={(e) => setRegProfession(e.target.value)}
                          placeholder={copy.authProfessionPlaceholder}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#DED7CC] rounded-lg text-[#1E1B18] placeholder:text-[#8E857B] focus:outline-none focus:border-[#9F1239]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-xs font-semibold text-[#3D3731]">
                        {copy.authLookingForLabel}
                      </span>
                      <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F2EDE4] rounded-lg">
                        {(['all', 'bride', 'groom'] as Array<'all' | Gender>).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setRegLookingFor(opt)}
                            className={`py-2 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                              regLookingFor === opt
                                ? 'bg-white text-[#1E1B18] shadow-xs'
                                : 'text-[#575049] hover:text-[#1E1B18]'
                            }`}
                          >
                            {opt === 'all'
                              ? copy.all
                              : opt === 'bride'
                                ? copy.bride
                                : copy.groom}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full mt-2 py-3 px-4 text-sm font-semibold text-white bg-[#9F1239] hover:bg-[#881337] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                    >
                      {submitting ? copy.authSubmitting : copy.authSaveProfileEnter}
                    </button>
                  </form>
                )
              ) : (
                <>
                  <h2 className="font-display text-2xl font-semibold text-[#1E1B18] mb-3">
                    {adminConfigured
                      ? copy.authAdminLoginTitle
                      : copy.authAdminSetupTitle}
                  </h2>

                  {!adminConfigured && !adminStatusLoading && (
                    <p className="mb-4 px-3.5 py-2.5 text-xs text-[#3D3731] bg-[#FAF8F5] border border-[#E7E2DA] rounded-lg leading-relaxed">
                      {copy.authAdminSetupHint}
                    </p>
                  )}

                  <form onSubmit={handleAdminSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="auth-admin-username"
                        className="block text-xs font-semibold text-[#3D3731]"
                      >
                        {copy.authUsernameLabel}
                      </label>
                      <input
                        id="auth-admin-username"
                        type="text"
                        required
                        autoComplete="username"
                        value={adminUsername}
                        onChange={(e) => setAdminUsername(e.target.value)}
                        placeholder={copy.authUsernamePlaceholder}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#DED7CC] rounded-lg text-[#1E1B18] placeholder:text-[#8E857B] focus:outline-none focus:border-[#9F1239]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="auth-admin-password"
                          className="block text-xs font-semibold text-[#3D3731]"
                        >
                          {copy.authPasswordLabel}
                        </label>
                        {!adminConfigured && (
                          <span className="text-[11px] text-[#7A7168]">
                            {copy.authAdminPasswordHint}
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          id="auth-admin-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          maxLength={128}
                          autoComplete="current-password"
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-[#FAF8F5] border border-[#DED7CC] rounded-lg text-[#1E1B18] focus:outline-none focus:border-[#9F1239]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#7A7168] hover:text-[#1E1B18] cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || adminStatusLoading}
                      className="w-full mt-2 py-3 px-4 text-sm font-semibold text-white bg-[#9F1239] hover:bg-[#881337] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                    >
                      {submitting
                        ? copy.authSubmitting
                        : adminConfigured
                          ? copy.authSubmitAdminLogin
                          : copy.authSubmitAdminClaim}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E7E2DA] bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#7A7168]">
          <p>
            <span className="font-display text-sm font-semibold text-[#1E1B18] mr-2">
              {copy.brand}
            </span>
            © 2026
          </p>
          <p>Developed by Awasthi Pradeep</p>
        </div>
      </footer>
    </div>
  );
};
