import React from 'react';
import { Camera, Check, Clock, Eye, Inbox } from 'lucide-react';
import { Copy, translateCity, translateCommunity } from '../i18n/translations';
import {
  Language,
  MatchBreakdown,
  Profile,
  ProfileActivity,
  SentInterest,
} from '../types/matrimony';

interface InterestsViewProps {
  lang: Language;
  copy: Copy;
  activities: Array<{
    activity: ProfileActivity;
    profile: Profile;
    match: MatchBreakdown;
  }>;
  incoming: Array<{ profile: Profile; match: MatchBreakdown }>;
  sent: Array<{
    record: SentInterest;
    profile: Profile;
    match: MatchBreakdown;
  }>;
  acceptedIncomingIds: Set<string>;
  onAcceptIncoming: (profileId: string) => void;
  onApprovePhotoRequest: (activityId: string) => void;
  onMarkAllActivitiesRead: () => void;
  onOpenProfile: (profile: Profile) => void;
}

export const InterestsView: React.FC<InterestsViewProps> = ({
  lang,
  copy,
  activities,
  incoming,
  sent,
  acceptedIncomingIds,
  onAcceptIncoming,
  onApprovePhotoRequest,
  onMarkAllActivitiesRead,
  onOpenProfile,
}) => {
  const unreadCount = activities.filter((a) => !a.activity.read).length;

  return (
    <div className="space-y-10">
      {/* Recent Profile Views & Photo Requests */}
      {activities.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-[#1E1B18]">
              {copy.activitySectionTitle}
            </h2>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllActivitiesRead}
                className="text-xs font-medium text-[#9F1239] hover:underline cursor-pointer"
              >
                {copy.markAllRead}
              </button>
            )}
          </div>

          <div className="bg-white border border-[#E7E2DA] rounded-xl divide-y divide-[#ECE7DF]">
            {activities.map(({ activity, profile, match }) => {
              const name = lang === 'mr' ? profile.nameMr : profile.name;
              const isPhotoReq = activity.type === 'photo_request';
              const actionText = isPhotoReq
                ? copy.sentPhotoRequest
                : copy.viewedYourProfile;
              const timeLabel = lang === 'mr' ? activity.timeMr : activity.timeEn;

              return (
                <div
                  key={activity.id}
                  className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    !activity.read ? 'bg-[#FFF1F2]/35' : ''
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#F5F0E6] text-[#9F1239] flex items-center justify-center shrink-0 mt-0.5">
                      {isPhotoReq ? (
                        <Camera className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm text-[#1E1B18]">
                        <button
                          type="button"
                          onClick={() => onOpenProfile(profile)}
                          className="font-semibold hover:text-[#9F1239] cursor-pointer"
                        >
                          {name}
                        </button>{' '}
                        <span className="text-[#575049]">{actionText}</span>
                      </p>
                      <p className="text-xs text-[#7A7168] tabular-nums">
                        {profile.age} {copy.yearsShort} · {translateCity(profile.city, lang)} ·{' '}
                        {match.score}% {copy.matchLabel} · {timeLabel}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenProfile(profile)}
                      className="text-xs font-medium text-[#575049] hover:text-[#1E1B18] cursor-pointer"
                    >
                      {copy.viewBiodata}
                    </button>
                    {isPhotoReq && (
                      <button
                        type="button"
                        disabled={Boolean(activity.photoApproved)}
                        onClick={() => onApprovePhotoRequest(activity.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                          activity.photoApproved
                            ? 'bg-[#F3EFE8] text-[#2E6F40] border border-[#DCE6DF]'
                            : 'bg-[#9F1239] text-white hover:bg-[#881337]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>
                          {activity.photoApproved
                            ? copy.photoApprovedLabel
                            : copy.approvePhoto}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Received Proposals */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#1E1B18]">
          {copy.receivedInterestsTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {incoming.map(({ profile, match }) => {
            const accepted = acceptedIncomingIds.has(profile.id);
            const name = lang === 'mr' ? profile.nameMr : profile.name;
            const note = lang === 'mr' ? profile.incomingNoteMr : profile.incomingNote;
            return (
              <div
                key={profile.id}
                className="bg-white border border-[#E7E2DA] rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#7A7168]">
                    <span className="tabular-nums font-medium">{profile.code}</span>
                    <span className="font-semibold text-[#9F1239] tabular-nums">
                      {match.score}% {copy.matchLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenProfile(profile)}
                    className="font-display text-xl font-semibold text-[#1E1B18] hover:text-[#9F1239] text-left cursor-pointer"
                  >
                    {name}
                  </button>
                  <p className="text-sm text-[#575049] tabular-nums">
                    {profile.age} {copy.yearsShort} · {profile.heightLabel} ·{' '}
                    {translateCity(profile.city, lang)} ·{' '}
                    {translateCommunity(profile.community, lang)}
                  </p>
                  {note && (
                    <p className="text-sm text-[#3D3731] bg-[#FAF8F5] border border-[#ECE7DF] rounded-lg p-3 leading-relaxed">
                      “{note}”
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#ECE7DF]">
                  <button
                    type="button"
                    onClick={() => onOpenProfile(profile)}
                    className="text-xs font-medium text-[#575049] hover:text-[#1E1B18] cursor-pointer"
                  >
                    {copy.viewBiodata}
                  </button>
                  <button
                    type="button"
                    disabled={accepted}
                    onClick={() => onAcceptIncoming(profile.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                      accepted
                        ? 'bg-[#F3EFE8] text-[#2E6F40] border border-[#DCE6DF]'
                        : 'bg-[#9F1239] text-white hover:bg-[#881337]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{accepted ? copy.acceptedStatus : copy.acceptProposal}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sent Interests */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#1E1B18]">
          {copy.sentInterestsTitle}
        </h2>
        {sent.length === 0 ? (
          <div className="bg-white border border-[#E7E2DA] rounded-xl p-10 text-center space-y-2">
            <Inbox className="w-8 h-8 text-[#9E958B] mx-auto" />
            <h3 className="text-base font-semibold text-[#1E1B18]">
              {copy.emptyInterestsTitle}
            </h3>
            <p className="text-sm text-[#575049] max-w-md mx-auto">
              {copy.emptyInterestsDesc}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {sent.map(({ record, profile, match }) => {
              const name = lang === 'mr' ? profile.nameMr : profile.name;
              return (
                <div
                  key={profile.id}
                  className="bg-white border border-[#E7E2DA] rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#7A7168] tabular-nums">{profile.code}</span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#92400E]">
                        <Clock className="w-3.5 h-3.5" />
                        {copy.pendingStatus}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenProfile(profile)}
                      className="font-display text-xl font-semibold text-[#1E1B18] hover:text-[#9F1239] text-left cursor-pointer"
                    >
                      {name}
                    </button>
                    <p className="text-sm text-[#575049] tabular-nums">
                      {profile.age} {copy.yearsShort} · {translateCity(profile.city, lang)} ·{' '}
                      {match.score}% {copy.matchLabel}
                    </p>
                    {record.note && (
                      <p className="text-xs text-[#575049] bg-[#FAF8F5] border border-[#ECE7DF] rounded-lg p-3">
                        “{record.note}”
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#ECE7DF] text-xs text-[#7A7168]">
                    <span className="tabular-nums">{record.sentAt}</span>
                    <button
                      type="button"
                      onClick={() => onOpenProfile(profile)}
                      className="font-medium text-[#9F1239] hover:underline cursor-pointer"
                    >
                      {copy.viewBiodata}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
