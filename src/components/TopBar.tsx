import React from 'react';
import { Copy } from '../i18n/translations';
import { ActiveTab } from '../types/matrimony';

interface TopBarProps {
  copy: Copy;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  shortlistCount: number;
  unreadInterestsBadge: number;
  onOpenPreferences: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  copy,
  activeTab,
  onSelectTab,
  shortlistCount,
  unreadInterestsBadge,
  onOpenPreferences,
}) => {
  const navItems: Array<{
    id: ActiveTab;
    label: string;
    count?: number;
    badge?: number;
  }> = [
    { id: 'discover', label: copy.navDiscover },
    { id: 'matches', label: copy.navMatches },
    { id: 'shortlisted', label: copy.navShortlisted, count: shortlistCount },
    { id: 'interests', label: copy.navInterests, badge: unreadInterestsBadge },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E7E2DA]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('discover');
          }}
          className="font-display text-2xl font-semibold tracking-tight text-[#1E1B18] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] rounded-sm"
        >
          {copy.brand}
        </a>

        {/* Zone 2: 4 single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] ${
                  isActive
                    ? 'text-[#9F1239] font-semibold'
                    : 'text-[#575049] hover:text-[#1E1B18]'
                }`}
              >
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 ? (
                  <span
                    aria-label={`${item.badge} unread`}
                    className="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[11px] font-semibold tabular-nums bg-[#9F1239] text-white rounded-md leading-none"
                  >
                    {item.badge}
                  </span>
                ) : (
                  typeof item.count === 'number' &&
                  item.count > 0 && (
                    <span className="ml-1.5 text-xs tabular-nums text-[#7A7168]">
                      ({item.count})
                    </span>
                  )
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#9F1239]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenPreferences}
            className="px-4 py-2 text-sm font-medium text-white bg-[#9F1239] hover:bg-[#881337] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#9F1239]"
          >
            {copy.ctaPreferences}
          </button>
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-around border-t border-[#ECE7DF] px-2 bg-[#FAF8F5]"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`py-2.5 px-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
                isActive
                  ? 'border-[#9F1239] text-[#9F1239]'
                  : 'border-transparent text-[#575049]'
              }`}
            >
              <span>{item.label}</span>
              {typeof item.badge === 'number' && item.badge > 0 ? (
                <span className="ml-1 inline-flex items-center justify-center min-w-[16px] h-[16px] px-1 text-[10px] font-semibold tabular-nums bg-[#9F1239] text-white rounded">
                  {item.badge}
                </span>
              ) : (
                typeof item.count === 'number' && item.count > 0 && ` (${item.count})`
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
