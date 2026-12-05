import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  Lock,
  Minus,
  Scale,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  Copy,
  translateCity,
  translateCommunity,
  translateDiet,
  translateEducation,
  translateMaritalStatus,
  translateTongue,
} from '../i18n/translations';
import { Language, MatchBreakdown, Profile } from '../types/matrimony';

interface ProfileDetailModalProps {
  profile: Profile;
  match: MatchBreakdown;
  lang: Language;
  copy: Copy;
  isShortlisted: boolean;
  isInterestSent: boolean;
  isPhotoRequested: boolean;
  isCompared: boolean;
  onClose: () => void;
  onToggleShortlist: (profileId: string) => void;
  onSendInterest: (profile: Profile, note?: string) => void;
  onRequestPhoto: (profileId: string) => void;
  onToggleCompare: (profileId: string) => void;
}

export const ProfileDetailModal: React.FC<ProfileDetailModalProps> = ({
  profile,
  match,
  lang,
  copy,
  isShortlisted,
  isInterestSent,
  isPhotoRequested,
  isCompared,
  onClose,
  onToggleShortlist,
  onSendInterest,
  onRequestPhoto,
  onToggleCompare,
}) => {
  const [note, setNote] = useState('');
  const [imgError, setImgError] = useState(false);

  const displayName = lang === 'mr' ? profile.nameMr : profile.name;
  const displayCity = translateCity(profile.city, lang);
  const displayNative = lang === 'mr' ? profile.nativePlaceMr : profile.nativePlace;
  const displayProfession = lang === 'mr' ? profile.professionMr : profile.profession;
  const displayCommunity = translateCommunity(profile.community, lang);
  const displayTongue = translateTongue(profile.motherTongue, lang);
  const displayMarital = translateMaritalStatus(profile.maritalStatus, lang);
  const displayDiet = translateDiet(profile.diet, lang);
  const displayIncome = lang === 'mr' ? profile.incomeLabelMr : profile.incomeLabel;
  const displayBio = lang === 'mr' ? profile.bioMr : profile.bio;
  const displayExpectation =
    lang === 'mr' ? profile.partnerExpectationMr : profile.partnerExpectation;
  const displayFather =
    lang === 'mr' ? profile.fatherOccupationMr : profile.fatherOccupation;
  const displayMother =
    lang === 'mr' ? profile.motherOccupationMr : profile.motherOccupation;
  const displaySiblings = lang === 'mr' ? profile.siblingsMr : profile.siblings;
  const displayHobbies = lang === 'mr' ? profile.hobbiesMr : profile.hobbies;
  const displayFamilyType =
    lang === 'mr'
      ? profile.familyType === 'Nuclear'
        ? 'विभक्त कुटुंब'
        : 'एकत्र कुटुंब'
      : profile.familyType;
  const displayManglik =
    lang === 'mr'
      ? profile.horoscope.manglik === 'No'
        ? 'नाही'
        : profile.horoscope.manglik === 'Anshik'
          ? 'अंशिक'
          : 'आहे'
      : profile.horoscope.manglik;

  const initials = profile.name
    .replace(/^Dr\.\s+/i, '')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-profile-name"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF8F5] border border-[#E7E2DA] rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E7E2DA] px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs text-[#575049]">
            <span className="font-semibold text-[#1E1B18] tabular-nums">
              {profile.code}
            </span>
            {profile.verified && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#2E6F40] font-medium">
                  <ShieldCheck className="w-4 h-4" />
                  {copy.verifiedText}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#9F1239] tabular-nums">
              {match.score}% {copy.matchLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="p-1.5 rounded-lg text-[#575049] hover:text-[#1E1B18] hover:bg-[#ECE7DF] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: 2-Column Editorial Layout */}
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Left Column: Portrait + Compatibility Breakdown */}
          <div className="md:col-span-5 space-y-6">
            <div className="aspect-[3/4] w-full rounded-xl overflow-hidden bg-[#F3EFE8] border border-[#E7E2DA]">
              {profile.photoUrl && !imgError ? (
                <img
                  src={profile.photoUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-[#F5F0E6] to-[#EBE3D5]">
                  <div className="w-24 h-24 rounded-full border border-[#D4C9B8] bg-white/80 flex items-center justify-center mb-4">
                    <span className="font-display text-3xl font-semibold text-[#7C2D12]">
                      {initials}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm font-medium text-[#575049] mb-1">
                    <Lock className="w-4 h-4 text-[#9F1239]" />
                    <span>{copy.photoProtectedTitle}</span>
                  </div>
                  <p className="text-xs text-[#7A7168] max-w-[220px] mb-4">
                    {copy.photoProtectedHint}
                  </p>
                  <button
                    type="button"
                    onClick={() => onRequestPhoto(profile.id)}
                    className="px-4 py-2 text-xs font-medium rounded-lg bg-white border border-[#D5CEC3] text-[#1E1B18] hover:border-[#9F1239] hover:text-[#9F1239] transition-colors cursor-pointer"
                  >
                    {isPhotoRequested ? copy.photoRequested : copy.requestPhoto}
                  </button>
                </div>
              )}
            </div>

            {/* Compatibility Breakdown */}
            <div className="bg-white border border-[#E7E2DA] rounded-xl p-5 space-y-4">
              <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-[#ECE7DF]">
                <h3 className="text-sm font-semibold text-[#1E1B18]">
                  {copy.compatibilityTitle}
                </h3>
                <span className="text-sm font-semibold text-[#9F1239] tabular-nums whitespace-nowrap">
                  {match.matchedCount}/{match.totalCount} {copy.criteriaMatched}
                </span>
              </div>
              <ul className="space-y-2.5 text-xs">
                {match.criteria.map((c) => (
                  <li
                    key={c.key}
                    className="flex items-start justify-between gap-3 leading-relaxed"
                  >
                    <div className="flex items-center gap-2 text-[#3D3731] min-w-0">
                      {c.matched ? (
                        <Check className="w-4 h-4 text-[#2E6F40] shrink-0" />
                      ) : (
                        <Minus className="w-4 h-4 text-[#9E958B] shrink-0" />
                      )}
                      <span className="font-medium">
                        {lang === 'mr' ? c.labelMr : c.labelEn}
                      </span>
                    </div>
                    <span className="text-right text-[#7A7168] shrink-0 max-w-[50%]">
                      {lang === 'mr' ? c.detailMr : c.detailEn}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Full Biodata */}
          <div className="md:col-span-7 space-y-6">
            {/* Title & Vitals */}
            <div className="pb-5 border-b border-[#E7E2DA] space-y-2">
              <h2
                id="modal-profile-name"
                className="font-display text-3xl font-semibold text-[#1E1B18]"
              >
                {displayName}
              </h2>
              <p className="text-base text-[#3D3731] tabular-nums">
                {profile.age} {copy.yearsShort} · {profile.heightLabel} ({profile.heightCm} cm) ·{' '}
                {displayCity}
              </p>
              <p className="text-sm text-[#575049]">
                {lang === 'mr' ? profile.religionMr : profile.religion} · {displayTongue} ·{' '}
                {displayCommunity} · {displayMarital}
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onToggleShortlist(profile.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  isShortlisted
                    ? 'bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]'
                    : 'bg-white border-[#DED7CC] text-[#1E1B18] hover:border-[#9F1239]'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isShortlisted ? 'fill-current' : ''}`} />
                <span>{isShortlisted ? copy.shortlisted : copy.shortlist}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleCompare(profile.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  isCompared
                    ? 'bg-[#1E1B18] border-[#1E1B18] text-white'
                    : 'bg-white border-[#DED7CC] text-[#1E1B18] hover:border-[#1E1B18]'
                }`}
              >
                <Scale className="w-4 h-4" />
                <span>{isCompared ? copy.comparing : copy.compare}</span>
              </button>
            </div>

            {/* About */}
            <section className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A7168]">
                {copy.aboutSection}
              </h3>
              <p className="text-sm text-[#3D3731] leading-relaxed">{displayBio}</p>
            </section>

            {/* Education & Career */}
            <section className="pt-4 border-t border-[#ECE7DF] space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A7168]">
                {copy.careerSection}
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <div>
                  <dt className="text-xs text-[#7A7168]">{copy.educationLabel}</dt>
                  <dd className="font-medium text-[#1E1B18]">
                    {profile.degree} · {translateEducation(profile.educationCategory, lang)}
                  </dd>
                  <dd className="text-xs text-[#575049]">{profile.university}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#7A7168]">{displayProfession}</dt>
                  <dd className="font-medium text-[#1E1B18]">{profile.company}</dd>
                  <dd className="text-xs text-[#9F1239] font-medium tabular-nums">
                    {displayIncome}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Family Background */}
            <section className="pt-4 border-t border-[#ECE7DF] space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A7168]">
                {copy.familySection}
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
                <div>
                  <dt className="text-xs text-[#7A7168]">{copy.fatherLabel}</dt>
                  <dd className="text-[#1E1B18]">{displayFather}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#7A7168]">{copy.motherLabel}</dt>
                  <dd className="text-[#1E1B18]">{displayMother}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#7A7168]">{copy.siblingsLabel}</dt>
                  <dd className="text-[#1E1B18]">{displaySiblings}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#7A7168]">
                    {copy.familyTypeLabel} · {copy.nativePlaceLabel}
                  </dt>
                  <dd className="text-[#1E1B18]">
                    {displayFamilyType} · {displayNative}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Horoscope & Lifestyle */}
            <section className="pt-4 border-t border-[#ECE7DF] space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A7168]">
                {copy.horoscopeSection}
              </h3>
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-[#7A7168]">{copy.rashiLabel}</dt>
                  <dd className="text-[#1E1B18]">
                    {lang === 'mr' ? profile.horoscope.rashiMr : profile.horoscope.rashi}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#7A7168]">{copy.nakshatraLabel}</dt>
                  <dd className="text-[#1E1B18]">
                    {lang === 'mr'
                      ? profile.horoscope.nakshatraMr
                      : profile.horoscope.nakshatra}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#7A7168]">{copy.manglikLabel}</dt>
                  <dd className="text-[#1E1B18]">{displayManglik}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#7A7168]">{copy.dietLabel}</dt>
                  <dd className="text-[#1E1B18]">{displayDiet}</dd>
                </div>
              </dl>
              <p className="text-xs text-[#575049]">
                <span className="font-medium text-[#1E1B18]">{copy.hobbiesLabel}: </span>
                {displayHobbies.join(' · ')}
              </p>
            </section>

            {/* Partner Expectations */}
            <section className="pt-4 border-t border-[#ECE7DF] space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A7168]">
                {copy.partnerExpectationSection}
              </h3>
              <p className="text-sm text-[#3D3731] leading-relaxed">
                {displayExpectation}
              </p>
            </section>

            {/* Send Interest Form */}
            <div className="pt-5 border-t border-[#E7E2DA]">
              {isInterestSent ? (
                <div className="flex items-center gap-2 text-sm font-medium text-[#2E6F40] bg-[#F3EFE8] border border-[#DCE6DF] rounded-xl px-4 py-3">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{copy.interestSent}</span>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onSendInterest(profile, note.trim() || undefined);
                  }}
                  className="space-y-3 bg-white border border-[#E7E2DA] rounded-xl p-4"
                >
                  <label
                    htmlFor="interest-note"
                    className="block text-xs font-semibold text-[#1E1B18]"
                  >
                    {copy.sendWithNote}
                  </label>
                  <textarea
                    id="interest-note"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={copy.notePlaceholder}
                    className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-[#DED7CC] rounded-lg text-[#1E1B18] placeholder:text-[#8E857B] focus:outline-none focus:border-[#9F1239]"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#9F1239] hover:bg-[#881337] rounded-lg transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{copy.sendInterest}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
