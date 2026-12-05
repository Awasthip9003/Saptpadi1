import React from 'react';
import { RotateCcw, X } from 'lucide-react';
import {
  Copy,
  translateCity,
  translateCommunity,
  translateDiet,
  translateEducation,
  translateMaritalStatus,
  translateOccupation,
  translateReligion,
  translateTongue,
} from '../i18n/translations';
import {
  DietType,
  EducationCategory,
  FilterState,
  Gender,
  Language,
  MaritalStatus,
  OccupationCategory,
  Religion,
  SearchFacets,
} from '../types/matrimony';
import {
  ALL_CITIES,
  ALL_COMMUNITIES,
  ALL_DIETS,
  ALL_EDUCATION,
  ALL_MARITAL_STATUSES,
  ALL_OCCUPATIONS,
  ALL_RELIGIONS,
  ALL_TONGUES,
  HEIGHT_OPTIONS,
} from '../utils/matchmaking';

interface FilterSidebarProps {
  copy: Copy;
  lang: Language;
  filters: FilterState;
  facets: SearchFacets | null;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  activeFilterCount: number;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  copy,
  lang,
  filters,
  facets,
  onChange,
  onReset,
  activeFilterCount,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const toggleArrayValue = <T extends string>(arr: T[], value: T): T[] =>
    arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];

  const ages = Array.from({ length: 20 }, (_, i) => 21 + i);

  const content = (
    <div className="space-y-5 text-sm text-[#1E1B18]">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#E7E2DA]">
        <div className="flex items-center gap-2">
          <h2 className="font-sans text-base font-semibold text-[#1E1B18]">
            {copy.filtersTitle}
          </h2>
          {activeFilterCount > 0 && (
            <span className="text-xs font-medium text-[#9F1239] tabular-nums">
              ({activeFilterCount})
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#9F1239] hover:text-[#881337] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {copy.resetFilters}
            </button>
          )}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label={copy.close}
              className="lg:hidden p-1.5 text-[#575049] hover:text-[#1E1B18] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Looking For */}
      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold text-[#575049]">
          {copy.lookingFor}
        </legend>
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#F2EDE4] rounded-lg">
          {(['all', 'bride', 'groom'] as Array<'all' | Gender>).map((option) => {
            const active = filters.lookingFor === option;
            const label =
              option === 'all' ? copy.all : option === 'bride' ? copy.bride : copy.groom;
            return (
              <button
                key={option}
                type="button"
                onClick={() => onChange({ ...filters, lookingFor: option })}
                className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#1E1B18] shadow-xs'
                    : 'text-[#575049] hover:text-[#1E1B18]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* 1. Age Range */}
      <div className="space-y-2 pt-2 border-t border-[#ECE7DF]">
        <label className="block text-xs font-semibold text-[#575049]">
          {copy.ageRange}
        </label>
        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="Minimum Age"
            value={filters.ageMin}
            onChange={(e) => {
              const min = Number(e.target.value);
              onChange({
                ...filters,
                ageMin: min,
                ageMax: Math.max(min, filters.ageMax),
              });
            }}
            className="w-full px-2.5 py-2 text-xs bg-white border border-[#DED7CC] rounded-md text-[#1E1B18] tabular-nums focus:outline-none focus:border-[#9F1239]"
          >
            {ages.map((a) => (
              <option key={a} value={a}>
                {a} {copy.yearsShort}
              </option>
            ))}
          </select>
          <select
            aria-label="Maximum Age"
            value={filters.ageMax}
            onChange={(e) => {
              const max = Number(e.target.value);
              onChange({
                ...filters,
                ageMax: max,
                ageMin: Math.min(filters.ageMin, max),
              });
            }}
            className="w-full px-2.5 py-2 text-xs bg-white border border-[#DED7CC] rounded-md text-[#1E1B18] tabular-nums focus:outline-none focus:border-[#9F1239]"
          >
            {ages.map((a) => (
              <option key={a} value={a}>
                {a} {copy.yearsShort}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. Location */}
      <div className="space-y-2 pt-2 border-t border-[#ECE7DF]">
        <p className="text-xs font-semibold text-[#575049]">{copy.cityLabel}</p>
        <div className="grid grid-cols-2 gap-x-2 gap-y-1.5">
          {ALL_CITIES.map((city) => {
            const checked = filters.cities.includes(city);
            const count = facets?.cities[city];
            return (
              <label
                key={city}
                className="flex items-center justify-between gap-1 text-xs text-[#3D3731] cursor-pointer py-0.5"
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onChange({
                        ...filters,
                        cities: toggleArrayValue(filters.cities, city),
                      })
                    }
                    className="rounded border-[#CFC7BB] text-[#9F1239] focus:ring-[#9F1239]"
                  />
                  <span className="truncate">{translateCity(city, lang)}</span>
                </span>
                {typeof count === 'number' && (
                  <span className="text-[11px] text-[#8E857B] tabular-nums shrink-0">
                    {count}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </div>

      {/* 3. Religion */}
      <div className="space-y-2 pt-2 border-t border-[#ECE7DF]">
        <p className="text-xs font-semibold text-[#575049]">{copy.religionLabel}</p>
        <div className="grid grid-cols-2 gap-x-2 gap-y-1.5">
          {ALL_RELIGIONS.map((religion: Religion) => {
            const checked = filters.religions.includes(religion);
            const count = facets?.religions[religion];
            return (
              <label
                key={religion}
                className="flex items-center justify-between gap-1 text-xs text-[#3D3731] cursor-pointer py-0.5"
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onChange({
                        ...filters,
                        religions: toggleArrayValue(filters.religions, religion),
                      })
                    }
                    className="rounded border-[#CFC7BB] text-[#9F1239] focus:ring-[#9F1239]"
                  />
                  <span className="truncate">{translateReligion(religion, lang)}</span>
                </span>
                {typeof count === 'number' && (
                  <span className="text-[11px] text-[#8E857B] tabular-nums shrink-0">
                    {count}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </div>

      {/* 4. Education */}
      <div className="space-y-2 pt-2 border-t border-[#ECE7DF]">
        <p className="text-xs font-semibold text-[#575049]">{copy.educationLabel}</p>
        <div className="space-y-1.5">
          {ALL_EDUCATION.map((edu: EducationCategory) => {
            const checked = filters.educationCategories.includes(edu);
            const count = facets?.educations[edu];
            return (
              <label
                key={edu}
                className="flex items-center justify-between gap-2 text-xs text-[#3D3731] cursor-pointer py-0.5"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onChange({
                        ...filters,
                        educationCategories: toggleArrayValue(
                          filters.educationCategories,
                          edu
                        ),
                      })
                    }
                    className="rounded border-[#CFC7BB] text-[#9F1239] focus:ring-[#9F1239]"
                  />
                  <span className="truncate">{translateEducation(edu, lang)}</span>
                </span>
                {typeof count === 'number' && (
                  <span className="text-[11px] text-[#8E857B] tabular-nums shrink-0">
                    {count}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </div>

      {/* 5. Occupation */}
      <div className="space-y-2 pt-2 border-t border-[#ECE7DF]">
        <p className="text-xs font-semibold text-[#575049]">{copy.occupationLabel}</p>
        <div className="space-y-1.5">
          {ALL_OCCUPATIONS.map((occ: OccupationCategory) => {
            const checked = filters.occupationCategories.includes(occ);
            const count = facets?.occupations[occ];
            return (
              <label
                key={occ}
                className="flex items-center justify-between gap-2 text-xs text-[#3D3731] cursor-pointer py-0.5"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onChange({
                        ...filters,
                        occupationCategories: toggleArrayValue(
                          filters.occupationCategories,
                          occ
                        ),
                      })
                    }
                    className="rounded border-[#CFC7BB] text-[#9F1239] focus:ring-[#9F1239]"
                  />
                  <span className="truncate">{translateOccupation(occ, lang)}</span>
                </span>
                {typeof count === 'number' && (
                  <span className="text-[11px] text-[#8E857B] tabular-nums shrink-0">
                    {count}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </div>

      {/* Height & Income */}
      <div className="space-y-3 pt-2 border-t border-[#ECE7DF]">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#575049]">
            {copy.heightRange}
          </label>
          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="Minimum Height"
              value={filters.heightMinCm}
              onChange={(e) => {
                const min = Number(e.target.value);
                onChange({
                  ...filters,
                  heightMinCm: min,
                  heightMaxCm: Math.max(min, filters.heightMaxCm),
                });
              }}
              className="w-full px-2 py-2 text-xs bg-white border border-[#DED7CC] rounded-md text-[#1E1B18] tabular-nums focus:outline-none focus:border-[#9F1239]"
            >
              {HEIGHT_OPTIONS.map((h) => (
                <option key={h.cm} value={h.cm}>
                  {h.label}
                </option>
              ))}
            </select>
            <select
              aria-label="Maximum Height"
              value={filters.heightMaxCm}
              onChange={(e) => {
                const max = Number(e.target.value);
                onChange({
                  ...filters,
                  heightMaxCm: max,
                  heightMinCm: Math.min(filters.heightMinCm, max),
                });
              }}
              className="w-full px-2 py-2 text-xs bg-white border border-[#DED7CC] rounded-md text-[#1E1B18] tabular-nums focus:outline-none focus:border-[#9F1239]"
            >
              {HEIGHT_OPTIONS.map((h) => (
                <option key={h.cm} value={h.cm}>
                  {h.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="filter-min-income"
            className="block text-xs font-semibold text-[#575049]"
          >
            {copy.minIncomeLabel}
          </label>
          <select
            id="filter-min-income"
            value={filters.minIncomeLakh}
            onChange={(e) =>
              onChange({ ...filters, minIncomeLakh: Number(e.target.value) })
            }
            className="w-full px-2.5 py-2 text-xs bg-white border border-[#DED7CC] rounded-md text-[#1E1B18] tabular-nums focus:outline-none focus:border-[#9F1239]"
          >
            <option value={0}>{copy.anyOption}</option>
            <option value={10}>₹10 LPA+</option>
            <option value={15}>₹15 LPA+</option>
            <option value={20}>₹20 LPA+</option>
            <option value={25}>₹25 LPA+</option>
            <option value={35}>₹35 LPA+</option>
          </select>
        </div>
      </div>

      {/* Community */}
      <div className="space-y-2 pt-2 border-t border-[#ECE7DF]">
        <p className="text-xs font-semibold text-[#575049]">{copy.communityLabel}</p>
        <div className="grid grid-cols-2 gap-x-2 gap-y-1.5">
          {ALL_COMMUNITIES.map((community) => {
            const checked = filters.communities.includes(community);
            return (
              <label
                key={community}
                className="flex items-center gap-2 text-xs text-[#3D3731] cursor-pointer py-0.5"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    onChange({
                      ...filters,
                      communities: toggleArrayValue(filters.communities, community),
                    })
                  }
                  className="rounded border-[#CFC7BB] text-[#9F1239] focus:ring-[#9F1239]"
                />
                <span className="truncate">{translateCommunity(community, lang)}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Mother Tongue */}
      <div className="space-y-2 pt-2 border-t border-[#ECE7DF]">
        <p className="text-xs font-semibold text-[#575049]">{copy.motherTongueLabel}</p>
        <div className="grid grid-cols-2 gap-x-2 gap-y-1.5">
          {ALL_TONGUES.map((tongue) => {
            const checked = filters.motherTongues.includes(tongue);
            return (
              <label
                key={tongue}
                className="flex items-center gap-2 text-xs text-[#3D3731] cursor-pointer py-0.5"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    onChange({
                      ...filters,
                      motherTongues: toggleArrayValue(filters.motherTongues, tongue),
                    })
                  }
                  className="rounded border-[#CFC7BB] text-[#9F1239] focus:ring-[#9F1239]"
                />
                <span>{translateTongue(tongue, lang)}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Marital Status & Diet */}
      <div className="space-y-3 pt-2 border-t border-[#ECE7DF]">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#575049]">
            {copy.maritalStatusLabel}
          </p>
          {ALL_MARITAL_STATUSES.map((status: MaritalStatus) => {
            const checked = filters.maritalStatuses.includes(status);
            return (
              <label
                key={status}
                className="flex items-center gap-2 text-xs text-[#3D3731] cursor-pointer py-0.5"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    onChange({
                      ...filters,
                      maritalStatuses: toggleArrayValue(
                        filters.maritalStatuses,
                        status
                      ),
                    })
                  }
                  className="rounded border-[#CFC7BB] text-[#9F1239] focus:ring-[#9F1239]"
                />
                <span>{translateMaritalStatus(status, lang)}</span>
              </label>
            );
          })}
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#575049]">{copy.dietLabel}</p>
          {ALL_DIETS.map((diet: DietType) => {
            const checked = filters.diets.includes(diet);
            return (
              <label
                key={diet}
                className="flex items-center gap-2 text-xs text-[#3D3731] cursor-pointer py-0.5"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    onChange({
                      ...filters,
                      diets: toggleArrayValue(filters.diets, diet),
                    })
                  }
                  className="rounded border-[#CFC7BB] text-[#9F1239] focus:ring-[#9F1239]"
                />
                <span>{translateDiet(diet, lang)}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Verification Filter */}
      <div className="space-y-2 pt-2 border-t border-[#ECE7DF]">
        <label className="flex items-center gap-2 text-xs text-[#3D3731] cursor-pointer py-0.5">
          <input
            type="checkbox"
            checked={filters.verifiedOnly}
            onChange={(e) =>
              onChange({ ...filters, verifiedOnly: e.target.checked })
            }
            className="rounded border-[#CFC7BB] text-[#9F1239] focus:ring-[#9F1239]"
          />
          <span>{copy.verifiedOnly}</span>
        </label>
      </div>

      {onCloseMobile && (
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden w-full py-2.5 px-4 bg-[#9F1239] text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          {copy.applyFilters}
        </button>
      )}
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[290px] shrink-0">
        <div className="bg-white border border-[#E7E2DA] rounded-xl p-5 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto">
          {content}
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-full max-w-xs bg-white h-full overflow-y-auto p-5 z-10 shadow-xl">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
