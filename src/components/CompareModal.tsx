import React from 'react';
import { Check, Send, X } from 'lucide-react';
import {
  Copy,
  translateCity,
  translateCommunity,
  translateDiet,
  translateMaritalStatus,
  translateTongue,
} from '../i18n/translations';
import { Language, MatchBreakdown, Profile } from '../types/matrimony';

interface CompareModalProps {
  items: Array<{ profile: Profile; match: MatchBreakdown }>;
  lang: Language;
  copy: Copy;
  sentIds: Set<string>;
  onRemove: (profileId: string) => void;
  onSendInterest: (profile: Profile) => void;
  onOpenProfile: (profile: Profile) => void;
  onClose: () => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  items,
  lang,
  copy,
  sentIds,
  onRemove,
  onSendInterest,
  onOpenProfile,
  onClose,
}) => {
  const rows: Array<{
    label: string;
    render: (item: { profile: Profile; match: MatchBreakdown }) => string;
    tabular?: boolean;
  }> = [
    {
      label: copy.matchLabel,
      render: ({ match }) => `${match.score}% (${match.matchedCount}/${match.totalCount})`,
      tabular: true,
    },
    {
      label: copy.ageRange,
      render: ({ profile }) => `${profile.age} ${copy.yearsShort}`,
      tabular: true,
    },
    {
      label: copy.heightRange,
      render: ({ profile }) => `${profile.heightLabel} (${profile.heightCm} cm)`,
      tabular: true,
    },
    {
      label: copy.cityLabel,
      render: ({ profile }) => translateCity(profile.city, lang),
    },
    {
      label: copy.communityLabel,
      render: ({ profile }) =>
        `${translateTongue(profile.motherTongue, lang)} · ${translateCommunity(
          profile.community,
          lang
        )}`,
    },
    {
      label: copy.educationLabel,
      render: ({ profile }) => `${profile.degree} (${profile.university})`,
    },
    {
      label: copy.careerSection,
      render: ({ profile }) =>
        `${lang === 'mr' ? profile.professionMr : profile.profession} · ${
          profile.company
        }`,
    },
    {
      label: copy.minIncomeLabel,
      render: ({ profile }) =>
        lang === 'mr' ? profile.incomeLabelMr : profile.incomeLabel,
      tabular: true,
    },
    {
      label: copy.familyTypeLabel,
      render: ({ profile }) =>
        lang === 'mr'
          ? profile.familyType === 'Nuclear'
            ? 'विभक्त'
            : 'एकत्र'
          : profile.familyType,
    },
    {
      label: copy.dietLabel,
      render: ({ profile }) => translateDiet(profile.diet, lang),
    },
    {
      label: copy.maritalStatusLabel,
      render: ({ profile }) => translateMaritalStatus(profile.maritalStatus, lang),
    },
    {
      label: copy.manglikLabel,
      render: ({ profile }) =>
        lang === 'mr'
          ? profile.horoscope.manglik === 'No'
            ? 'नाही'
            : profile.horoscope.manglik === 'Anshik'
              ? 'अंशिक'
              : 'आहे'
          : profile.horoscope.manglik,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E7E2DA] rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-[#E7E2DA] px-6 py-4 flex items-center justify-between gap-4 z-10">
          <h2
            id="compare-modal-title"
            className="font-display text-xl font-semibold text-[#1E1B18]"
          >
            {copy.compareDrawerTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="p-1.5 rounded-lg text-[#575049] hover:text-[#1E1B18] hover:bg-[#F3EFE8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-[#E7E2DA]">
                <th className="py-3 pr-4 text-xs font-semibold text-[#7A7168] w-44 align-bottom">
                  {copy.filtersTitle}
                </th>
                {items.map(({ profile }) => {
                  const name = lang === 'mr' ? profile.nameMr : profile.name;
                  return (
                    <th key={profile.id} className="py-3 px-4 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenProfile(profile);
                            }}
                            className="font-display text-lg font-semibold text-[#1E1B18] hover:text-[#9F1239] text-left cursor-pointer"
                          >
                            {name}
                          </button>
                          <p className="text-xs text-[#7A7168] font-normal tabular-nums">
                            {profile.code}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(profile.id)}
                          aria-label={`Remove ${name}`}
                          className="p-1 text-[#7A7168] hover:text-[#1E1B18] cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE7DF] text-sm">
              {rows.map((row) => (
                <tr key={row.label}>
                  <td className="py-3 pr-4 text-xs font-medium text-[#7A7168]">
                    {row.label}
                  </td>
                  {items.map((item) => (
                    <td
                      key={item.profile.id}
                      className={`py-3 px-4 text-[#1E1B18] ${
                        row.tabular ? 'tabular-nums font-medium' : ''
                      }`}
                    >
                      {row.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="py-4 pr-4" />
                {items.map(({ profile }) => {
                  const sent = sentIds.has(profile.id);
                  return (
                    <td key={profile.id} className="py-4 px-4">
                      <button
                        type="button"
                        disabled={sent}
                        onClick={() => onSendInterest(profile)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg cursor-pointer ${
                          sent
                            ? 'bg-[#F3EFE8] text-[#2E6F40] border border-[#DCE6DF]'
                            : 'bg-[#9F1239] text-white hover:bg-[#881337]'
                        }`}
                      >
                        {sent ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>{copy.interestSent}</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            <span>{copy.sendInterest}</span>
                          </>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
