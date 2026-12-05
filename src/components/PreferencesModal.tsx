import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  Copy,
  translateCity,
  translateCommunity,
  translateDiet,
  translateEducation,
  translateMaritalStatus,
  translateOccupation,
  translateReligion,
} from '../i18n/translations';
import {
  DietType,
  EducationCategory,
  Gender,
  Language,
  MaritalStatus,
  OccupationCategory,
  PartnerPreferences,
  Religion,
} from '../types/matrimony';
import {
  ALL_CITIES,
  ALL_COMMUNITIES,
  ALL_DIETS,
  ALL_EDUCATION,
  ALL_MARITAL_STATUSES,
  ALL_OCCUPATIONS,
  ALL_RELIGIONS,
  HEIGHT_OPTIONS,
} from '../utils/matchmaking';

interface PreferencesModalProps {
  preferences: PartnerPreferences;
  lang: Language;
  copy: Copy;
  onSave: (next: PartnerPreferences) => void;
  onClose: () => void;
}

export const PreferencesModal: React.FC<PreferencesModalProps> = ({
  preferences,
  lang,
  copy,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<PartnerPreferences>(preferences);
  const ages = Array.from({ length: 20 }, (_, i) => 21 + i);

  const toggleItem = <T extends string>(arr: T[], val: T): T[] =>
    arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pref-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E7E2DA] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-[#E7E2DA] px-6 py-4 flex items-center justify-between gap-4 z-10">
          <div>
            <h2
              id="pref-modal-title"
              className="font-display text-xl font-semibold text-[#1E1B18]"
            >
              {copy.prefModalTitle}
            </h2>
            <p className="text-xs text-[#575049] mt-0.5">{copy.prefModalSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="p-1.5 rounded-lg text-[#575049] hover:text-[#1E1B18] hover:bg-[#F3EFE8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 text-sm">
          {/* Looking For */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#575049]">
              {copy.lookingFor}
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F2EDE4] rounded-lg max-w-sm">
              {(['all', 'bride', 'groom'] as Array<'all' | Gender>).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDraft({ ...draft, lookingFor: opt })}
                  className={`py-1.5 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    draft.lookingFor === opt
                      ? 'bg-white text-[#1E1B18] shadow-xs'
                      : 'text-[#575049] hover:text-[#1E1B18]'
                  }`}
                >
                  {opt === 'all' ? copy.all : opt === 'bride' ? copy.bride : copy.groom}
                </button>
              ))}
            </div>
          </div>

          {/* Age & Height */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#575049]">
                {copy.ageRange}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={draft.ageMin}
                  onChange={(e) => {
                    const min = Number(e.target.value);
                    setDraft({
                      ...draft,
                      ageMin: min,
                      ageMax: Math.max(min, draft.ageMax),
                    });
                  }}
                  className="px-2.5 py-2 text-xs bg-[#FAF8F5] border border-[#DED7CC] rounded-md tabular-nums"
                >
                  {ages.map((a) => (
                    <option key={a} value={a}>
                      {a} {copy.yearsShort}
                    </option>
                  ))}
                </select>
                <select
                  value={draft.ageMax}
                  onChange={(e) => {
                    const max = Number(e.target.value);
                    setDraft({
                      ...draft,
                      ageMax: max,
                      ageMin: Math.min(draft.ageMin, max),
                    });
                  }}
                  className="px-2.5 py-2 text-xs bg-[#FAF8F5] border border-[#DED7CC] rounded-md tabular-nums"
                >
                  {ages.map((a) => (
                    <option key={a} value={a}>
                      {a} {copy.yearsShort}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#575049]">
                {copy.heightRange}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={draft.heightMinCm}
                  onChange={(e) => {
                    const min = Number(e.target.value);
                    setDraft({
                      ...draft,
                      heightMinCm: min,
                      heightMaxCm: Math.max(min, draft.heightMaxCm),
                    });
                  }}
                  className="px-2.5 py-2 text-xs bg-[#FAF8F5] border border-[#DED7CC] rounded-md tabular-nums"
                >
                  {HEIGHT_OPTIONS.map((h) => (
                    <option key={h.cm} value={h.cm}>
                      {h.label}
                    </option>
                  ))}
                </select>
                <select
                  value={draft.heightMaxCm}
                  onChange={(e) => {
                    const max = Number(e.target.value);
                    setDraft({
                      ...draft,
                      heightMaxCm: max,
                      heightMinCm: Math.min(draft.heightMinCm, max),
                    });
                  }}
                  className="px-2.5 py-2 text-xs bg-[#FAF8F5] border border-[#DED7CC] rounded-md tabular-nums"
                >
                  {HEIGHT_OPTIONS.map((h) => (
                    <option key={h.cm} value={h.cm}>
                      {h.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Min Income & Manglik */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#575049]">
                {copy.minIncomeLabel}
              </label>
              <select
                value={draft.minIncomeLakh}
                onChange={(e) =>
                  setDraft({ ...draft, minIncomeLakh: Number(e.target.value) })
                }
                className="w-full px-2.5 py-2 text-xs bg-[#FAF8F5] border border-[#DED7CC] rounded-md tabular-nums"
              >
                <option value={0}>{copy.anyOption}</option>
                <option value={10}>₹10 LPA+</option>
                <option value={15}>₹15 LPA+</option>
                <option value={20}>₹20 LPA+</option>
                <option value={25}>₹25 LPA+</option>
                <option value={35}>₹35 LPA+</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#575049]">
                {copy.manglikLabel}
              </label>
              <select
                value={draft.manglikPreference}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    manglikPreference: e.target
                      .value as PartnerPreferences['manglikPreference'],
                  })
                }
                className="w-full px-2.5 py-2 text-xs bg-[#FAF8F5] border border-[#DED7CC] rounded-md"
              >
                <option value="any">{copy.anyOption}</option>
                <option value="non_manglik">{copy.nonManglik}</option>
                <option value="manglik">{copy.manglikOnly}</option>
              </select>
            </div>
          </div>

          {/* Preferred Cities */}
          <div className="space-y-2 pt-3 border-t border-[#ECE7DF]">
            <p className="text-xs font-semibold text-[#575049]">
              {copy.cityLabel}{' '}
              <span className="font-normal text-[#7A7168]">
                (
                {draft.preferredCities.length === 0
                  ? copy.anyOption
                  : draft.preferredCities.length}
                )
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              {ALL_CITIES.map((city) => {
                const active = draft.preferredCities.includes(city);
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        preferredCities: toggleItem(draft.preferredCities, city),
                      })
                    }
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#9F1239] border-[#9F1239] text-white'
                        : 'bg-[#FAF8F5] border-[#DED7CC] text-[#3D3731] hover:border-[#9F1239]'
                    }`}
                  >
                    {translateCity(city, lang)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preferred Religions */}
          <div className="space-y-2 pt-3 border-t border-[#ECE7DF]">
            <p className="text-xs font-semibold text-[#575049]">
              {copy.religionLabel}{' '}
              <span className="font-normal text-[#7A7168]">
                (
                {draft.preferredReligions.length === 0
                  ? copy.anyOption
                  : draft.preferredReligions.length}
                )
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              {ALL_RELIGIONS.map((religion: Religion) => {
                const active = draft.preferredReligions.includes(religion);
                return (
                  <button
                    key={religion}
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        preferredReligions: toggleItem(
                          draft.preferredReligions,
                          religion
                        ),
                      })
                    }
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#9F1239] border-[#9F1239] text-white'
                        : 'bg-[#FAF8F5] border-[#DED7CC] text-[#3D3731] hover:border-[#9F1239]'
                    }`}
                  >
                    {translateReligion(religion, lang)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preferred Communities */}
          <div className="space-y-2 pt-3 border-t border-[#ECE7DF]">
            <p className="text-xs font-semibold text-[#575049]">
              {copy.communityLabel}{' '}
              <span className="font-normal text-[#7A7168]">
                (
                {draft.preferredCommunities.length === 0
                  ? copy.anyOption
                  : draft.preferredCommunities.length}
                )
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              {ALL_COMMUNITIES.map((community) => {
                const active = draft.preferredCommunities.includes(community);
                return (
                  <button
                    key={community}
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        preferredCommunities: toggleItem(
                          draft.preferredCommunities,
                          community
                        ),
                      })
                    }
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#9F1239] border-[#9F1239] text-white'
                        : 'bg-[#FAF8F5] border-[#DED7CC] text-[#3D3731] hover:border-[#9F1239]'
                    }`}
                  >
                    {translateCommunity(community, lang)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Education */}
          <div className="space-y-2 pt-3 border-t border-[#ECE7DF]">
            <p className="text-xs font-semibold text-[#575049]">{copy.educationLabel}</p>
            <div className="flex flex-wrap gap-2">
              {ALL_EDUCATION.map((edu: EducationCategory) => {
                const active = draft.preferredEducation.includes(edu);
                return (
                  <button
                    key={edu}
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        preferredEducation: toggleItem(draft.preferredEducation, edu),
                      })
                    }
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#9F1239] border-[#9F1239] text-white'
                        : 'bg-[#FAF8F5] border-[#DED7CC] text-[#3D3731] hover:border-[#9F1239]'
                    }`}
                  >
                    {translateEducation(edu, lang)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Occupation */}
          <div className="space-y-2 pt-3 border-t border-[#ECE7DF]">
            <p className="text-xs font-semibold text-[#575049]">{copy.occupationLabel}</p>
            <div className="flex flex-wrap gap-2">
              {ALL_OCCUPATIONS.map((occ: OccupationCategory) => {
                const active = draft.preferredOccupations.includes(occ);
                return (
                  <button
                    key={occ}
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        preferredOccupations: toggleItem(
                          draft.preferredOccupations,
                          occ
                        ),
                      })
                    }
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#9F1239] border-[#9F1239] text-white'
                        : 'bg-[#FAF8F5] border-[#DED7CC] text-[#3D3731] hover:border-[#9F1239]'
                    }`}
                  >
                    {translateOccupation(occ, lang)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Diet & Marital Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-3 border-t border-[#ECE7DF]">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#575049]">{copy.dietLabel}</p>
              <div className="flex flex-wrap gap-2">
                {ALL_DIETS.map((diet: DietType) => {
                  const active = draft.preferredDiet.includes(diet);
                  return (
                    <button
                      key={diet}
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          preferredDiet: toggleItem(draft.preferredDiet, diet),
                        })
                      }
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#9F1239] border-[#9F1239] text-white'
                          : 'bg-[#FAF8F5] border-[#DED7CC] text-[#3D3731]'
                      }`}
                    >
                      {translateDiet(diet, lang)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#575049]">
                {copy.maritalStatusLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {ALL_MARITAL_STATUSES.map((status: MaritalStatus) => {
                  const active = draft.preferredMaritalStatus.includes(status);
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          preferredMaritalStatus: toggleItem(
                            draft.preferredMaritalStatus,
                            status
                          ),
                        })
                      }
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#9F1239] border-[#9F1239] text-white'
                          : 'bg-[#FAF8F5] border-[#DED7CC] text-[#3D3731]'
                      }`}
                    >
                      {translateMaritalStatus(status, lang)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E7E2DA] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#575049] hover:text-[#1E1B18] cursor-pointer"
            >
              {copy.close}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#9F1239] hover:bg-[#881337] rounded-lg transition-colors cursor-pointer"
            >
              {copy.savePreferences}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
