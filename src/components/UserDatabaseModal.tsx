import React, { useState } from 'react';
import { Database, Lock, Save, X } from 'lucide-react';
import { Copy } from '../i18n/translations';
import { DbUserProfile } from '../services/firestoreService';
import { Gender } from '../types/matrimony';

interface UserDatabaseModalProps {
  profile: DbUserProfile;
  shortlistCount: number;
  sentCount: number;
  copy: Copy;
  onSaveOwnProfile: (updates: {
    displayName: string;
    city: string;
    lookingFor: 'all' | Gender;
    profession: string;
  }) => Promise<void>;
  onClose: () => void;
}

export const UserDatabaseModal: React.FC<UserDatabaseModalProps> = ({
  profile,
  shortlistCount,
  sentCount,
  copy,
  onSaveOwnProfile,
  onClose,
}) => {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [city, setCity] = useState(profile.city);
  const [profession, setProfession] = useState(profile.profession);
  const [lookingFor, setLookingFor] = useState<'all' | Gender>(profile.lookingFor);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await onSaveOwnProfile({ displayName, city, lookingFor, profession });
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-db-title"
    >
      <div className="bg-white border border-[#E7E2DA] rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-[#E7E2DA] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#9F1239]" />
            <h2
              id="user-db-title"
              className="font-display text-xl font-semibold text-[#1E1B18]"
            >
              {copy.userDbTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="p-1.5 text-[#7A7168] hover:text-[#1E1B18] rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Isolation Guarantee Notice */}
          <div className="flex items-start gap-2.5 p-3.5 bg-[#FAF8F5] border border-[#E7E2DA] rounded-xl text-xs text-[#575049] leading-relaxed">
            <Lock className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
            <span>{copy.userDbIsolationNote}</span>
          </div>

          {/* Read-only DB Metadata */}
          <div className="grid grid-cols-2 gap-3 text-xs bg-[#FAF8F5] border border-[#E7E2DA] rounded-xl p-4">
            <div>
              <span className="block text-[#7A7168]">{copy.userDbEmailLabel}</span>
              <span className="font-medium text-[#1E1B18] break-all">
                {profile.email}
              </span>
            </div>
            <div>
              <span className="block text-[#7A7168]">{copy.userDbActivityLabel}</span>
              <span className="font-medium text-[#1E1B18] tabular-nums">
                {shortlistCount} {copy.navShortlisted} · {sentCount} {copy.navInterests}
              </span>
            </div>
          </div>

          {/* Editable Own Fields Only */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="own-name"
                className="block text-xs font-semibold text-[#3D3731]"
              >
                {copy.authNameLabel}
              </label>
              <input
                id="own-name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF8F5] border border-[#DED7CC] rounded-lg text-[#1E1B18] focus:outline-none focus:border-[#9F1239]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="own-city"
                  className="block text-xs font-semibold text-[#3D3731]"
                >
                  {copy.cityLabel}
                </label>
                <input
                  id="own-city"
                  type="text"
                  required
                  minLength={1}
                  maxLength={60}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF8F5] border border-[#DED7CC] rounded-lg text-[#1E1B18] focus:outline-none focus:border-[#9F1239]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="own-prof"
                  className="block text-xs font-semibold text-[#3D3731]"
                >
                  {copy.occupationLabel}
                </label>
                <input
                  id="own-prof"
                  type="text"
                  maxLength={80}
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF8F5] border border-[#DED7CC] rounded-lg text-[#1E1B18] focus:outline-none focus:border-[#9F1239]"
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
                    onClick={() => setLookingFor(opt)}
                    className={`py-2 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      lookingFor === opt
                        ? 'bg-white text-[#1E1B18] shadow-xs'
                        : 'text-[#575049] hover:text-[#1E1B18]'
                    }`}
                  >
                    {opt === 'all' ? copy.all : opt === 'bride' ? copy.bride : copy.groom}
                  </button>
                ))}
              </div>
            </div>

            {savedNotice && (
              <p className="text-xs font-medium text-[#0F766E]">
                {copy.userDbSavedNotice}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-[#575049] hover:text-[#1E1B18] cursor-pointer"
              >
                {copy.close}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#9F1239] hover:bg-[#881337] text-white rounded-lg cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? copy.authSubmitting : copy.userDbSaveBtn}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
