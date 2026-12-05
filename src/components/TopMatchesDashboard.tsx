import React, { useState } from 'react';
import { Check, Lock, SlidersHorizontal } from 'lucide-react';
import { Copy, translateCity, translateReligion } from '../i18n/translations';
import { Language, Profile, RankedMatchResult } from '../types/matrimony';
import { VerifiedBadge } from './VerifiedBadge';

interface TopMatchesDashboardProps {
  topMatches: RankedMatchResult[];
  loading: boolean;
  lang: Language;
  copy: Copy;
  onOpenProfile: (profile: Profile) => void;
  onOpenPreferences: () => void;
}

export const TopMatchesDashboard: React.FC<TopMatchesDashboardProps> = ({
  topMatches,
  loading,
  lang,
  copy,
  onOpenProfile,
  onOpenPreferences,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section
      aria-labelledby="top-five-heading"
      className="bg-white border border-[#E7E2DA] rounded-2xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#ECE7DF]">
        <div className="space-y-1">
          <h2
            id="top-five-heading"
            className="font-display text-xl sm:text-2xl font-semibold text-[#1E1B18]"
          >
            {copy.topFiveTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#575049]">{copy.topFiveSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={onOpenPreferences}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#9F1239] bg-[#FFF1F2]/70 hover:bg-[#FFF1F2] border border-[#FECDD3] rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{copy.adjustPreferences}</span>
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 rounded-xl bg-[#F5F1EA] border border-[#ECE7DF]"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {topMatches.slice(0, 5).map(({ profile, match }, index) => {
            const name = lang === 'mr' ? profile.nameMr : profile.name;
            const city = translateCity(profile.city, lang);
            const religion = translateReligion(profile.religion, lang);
            const profession =
              lang === 'mr' ? profile.professionMr : profile.profession;
            const matchedReasons = match.criteria
              .filter((c) => c.matched)
              .slice(0, 2)
              .map((c) => (lang === 'mr' ? c.labelMr : c.labelEn));

            const initials = profile.name
              .replace(/^Dr\.\s+/i, '')
              .split(' ')
              .map((p) => p[0])
              .slice(0, 2)
              .join('')
              .toUpperCase();

            return (
              <div
                key={profile.id}
                role="button"
                tabIndex={0}
                onClick={() => onOpenProfile(profile)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenProfile(profile);
                  }
                }}
                className="group text-left bg-[#FAF8F5] hover:bg-white border border-[#E7E2DA] hover:border-[#9F1239]/50 rounded-xl flex flex-col transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239]"
              >
                <div className="relative aspect-[4/3] w-full">
                  {profile.verified && (
                    <div className="absolute top-2.5 left-2.5 z-20">
                      <VerifiedBadge
                        compact
                        label={copy.verifiedText}
                        tooltipTitle={copy.verifiedTooltipTitle}
                        tooltipDesc={copy.verifiedTooltipDesc}
                      />
                    </div>
                  )}
                  <div className="w-full h-full bg-[#EFE9DF] rounded-t-xl overflow-hidden">
                    {profile.photoUrl && !failedImages[profile.id] ? (
                      <img
                        src={profile.photoUrl}
                        alt={name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [profile.id]: true }))
                        }
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#F5F0E6] to-[#EAE1D2] p-3">
                        <span className="font-display text-xl font-semibold text-[#7C2D12]">
                          {initials}
                        </span>
                        <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#7A7168]">
                          <Lock className="w-3 h-3" />
                          {copy.photoProtectedTitle}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5 w-full">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#575049] tabular-nums">
                        {copy.rankPrefix}
                        {index + 1}
                      </span>
                      <span className="font-semibold text-[#9F1239] tabular-nums">
                        {match.score}% {copy.matchLabel}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-[#1E1B18] truncate">
                      {name}
                    </h3>
                    <p className="text-xs text-[#575049] tabular-nums truncate">
                      {profile.age} {copy.yearsShort} · {city} · {religion}
                    </p>
                    <p className="text-xs text-[#3D3731] font-medium truncate">
                      {profession}
                    </p>
                  </div>

                  {matchedReasons.length > 0 && (
                    <div className="pt-2 border-t border-[#E7E2DA] flex items-center gap-1 text-[11px] text-[#2E6F40] truncate">
                      <Check className="w-3 h-3 shrink-0" />
                      <span className="truncate">{matchedReasons.join(' · ')}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
