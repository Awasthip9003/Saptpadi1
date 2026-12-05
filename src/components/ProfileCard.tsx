import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  Lock,
  Scale,
  Send,
} from 'lucide-react';
import {
  Copy,
  translateCity,
  translateCommunity,
  translateMaritalStatus,
  translateTongue,
} from '../i18n/translations';
import { Language, MatchBreakdown, Profile } from '../types/matrimony';
import { VerifiedBadge } from './VerifiedBadge';

interface ProfileCardProps {
  profile: Profile;
  match: MatchBreakdown;
  lang: Language;
  copy: Copy;
  isShortlisted: boolean;
  isInterestSent: boolean;
  isPhotoRequested: boolean;
  isCompared: boolean;
  onOpenProfile: (profile: Profile) => void;
  onToggleShortlist: (profileId: string) => void;
  onSendInterest: (profile: Profile) => void;
  onRequestPhoto: (profileId: string) => void;
  onToggleCompare: (profileId: string) => void;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  profile,
  match,
  lang,
  copy,
  isShortlisted,
  isInterestSent,
  isPhotoRequested,
  isCompared,
  onOpenProfile,
  onToggleShortlist,
  onSendInterest,
  onRequestPhoto,
  onToggleCompare,
}) => {
  const [imgError, setImgError] = useState(false);

  const displayName = lang === 'mr' ? profile.nameMr : profile.name;
  const displayCity = translateCity(profile.city, lang);
  const displayProfession = lang === 'mr' ? profile.professionMr : profile.profession;
  const displayCommunity = translateCommunity(profile.community, lang);
  const displayReligion = lang === 'mr' ? profile.religionMr : profile.religion;
  const displayTongue = translateTongue(profile.motherTongue, lang);
  const displayMarital = translateMaritalStatus(profile.maritalStatus, lang);
  const displayIncome = lang === 'mr' ? profile.incomeLabelMr : profile.incomeLabel;

  const initials = profile.name
    .replace(/^Dr\.\s+/i, '')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <article
      onClick={() => onOpenProfile(profile)}
      className="group bg-white border border-[#E7E2DA] rounded-xl flex flex-col cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#D5CEC3]"
    >
      {/* Portrait Slot: uniform 3:4 aspect ratio */}
      <div className="relative aspect-[3/4] w-full">
        {profile.verified && (
          <div className="absolute top-3 left-3 z-20">
            <VerifiedBadge
              label={copy.verifiedText}
              tooltipTitle={copy.verifiedTooltipTitle}
              tooltipDesc={copy.verifiedTooltipDesc}
            />
          </div>
        )}

        <div className="w-full h-full bg-[#F3EFE8] rounded-t-xl overflow-hidden">
          {profile.photoUrl && !imgError ? (
            <img
              src={profile.photoUrl}
              alt={displayName}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-[#F5F0E6] to-[#EBE3D5]">
              <div className="w-20 h-20 rounded-full border border-[#D4C9B8] bg-white/80 flex items-center justify-center mb-4">
                <span className="font-display text-2xl font-semibold text-[#7C2D12]">
                  {initials}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#575049] mb-1">
                <Lock className="w-3.5 h-3.5 text-[#9F1239]" />
                <span>{copy.photoProtectedTitle}</span>
              </div>
              <p className="text-xs text-[#7A7168] max-w-[200px] leading-relaxed mb-4">
                {copy.photoProtectedHint}
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRequestPhoto(profile.id);
                }}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isPhotoRequested
                    ? 'bg-[#F3EFE8] border-[#D5CEC3] text-[#575049]'
                    : 'bg-white border-[#D5CEC3] text-[#1E1B18] hover:border-[#9F1239] hover:text-[#9F1239]'
                }`}
              >
                {isPhotoRequested ? copy.photoRequested : copy.requestPhoto}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Card Body: strictly unboxed metadata, identical field order */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          {/* Line 1: Code + Match % */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="tabular-nums font-medium text-[#7A7168]">
              {profile.code}
            </span>
            <span className="font-semibold text-[#9F1239] tabular-nums whitespace-nowrap shrink-0">
              {match.score}% {copy.matchLabel}
            </span>
          </div>

          {/* Line 2: Name */}
          <h3 className="font-display text-xl font-semibold text-[#1E1B18] leading-snug truncate">
            {displayName}
          </h3>

          {/* Line 3: Age · Height · City */}
          <p className="text-sm text-[#3D3731] tabular-nums truncate">
            {profile.age} {copy.yearsShort} · {profile.heightLabel} · {displayCity}
          </p>

          {/* Line 4: Profession & Education */}
          <div className="pt-1 space-y-0.5 text-xs text-[#575049]">
            <p className="font-medium text-[#1E1B18] truncate">{displayProfession}</p>
            <p className="truncate">
              {profile.degree} · <span className="tabular-nums">{displayIncome}</span>
            </p>
          </div>

          {/* Line 5: Religion · Tongue · Community · Marital */}
          <p className="text-xs text-[#7A7168] truncate pt-0.5">
            {displayReligion} · {displayTongue} · {displayCommunity} · {displayMarital}
          </p>
        </div>

        {/* Action Row */}
        <div className="pt-3 border-t border-[#ECE7DF] flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSendInterest(profile);
            }}
            disabled={isInterestSent}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isInterestSent
                ? 'bg-[#F3EFE8] text-[#2E6F40] border border-[#DCE6DF] cursor-default'
                : 'bg-[#9F1239] text-white hover:bg-[#881337]'
            }`}
          >
            {isInterestSent ? (
              <>
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>{copy.interestSent}</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span>{copy.sendInterest}</span>
              </>
            )}
          </button>

          <button
            type="button"
            aria-label={isShortlisted ? copy.shortlisted : copy.shortlist}
            title={isShortlisted ? copy.shortlisted : copy.shortlist}
            onClick={(e) => {
              e.stopPropagation();
              onToggleShortlist(profile.id);
            }}
            className={`p-2 rounded-lg border transition-colors cursor-pointer shrink-0 ${
              isShortlisted
                ? 'bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]'
                : 'bg-white border-[#DED7CC] text-[#575049] hover:border-[#9F1239] hover:text-[#9F1239]'
            }`}
          >
            <Bookmark
              className={`w-4 h-4 ${isShortlisted ? 'fill-current' : ''}`}
            />
          </button>

          <button
            type="button"
            aria-label={isCompared ? copy.comparing : copy.compare}
            title={isCompared ? copy.comparing : copy.compare}
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(profile.id);
            }}
            className={`p-2 rounded-lg border transition-colors cursor-pointer shrink-0 ${
              isCompared
                ? 'bg-[#1E1B18] border-[#1E1B18] text-white'
                : 'bg-white border-[#DED7CC] text-[#575049] hover:border-[#1E1B18] hover:text-[#1E1B18]'
            }`}
          >
            <Scale className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
};
