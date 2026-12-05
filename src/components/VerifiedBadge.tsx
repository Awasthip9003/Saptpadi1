import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';

interface VerifiedBadgeProps {
  label: string;
  tooltipTitle: string;
  tooltipDesc: string;
  compact?: boolean;
}

export const VerifiedBadge: React.FC<VerifiedBadgeProps> = ({
  label,
  tooltipTitle,
  tooltipDesc,
  compact = false,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={`${label}: ${tooltipTitle}`}
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className={`inline-flex items-center gap-1 rounded-md bg-white/95 backdrop-blur-xs border border-[#DCE6DF] text-[#1E5631] shadow-xs hover:border-[#2E6F40] transition-colors cursor-help whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E6F40] ${
          compact ? 'px-2 py-0.5 text-[11px] font-semibold' : 'px-2.5 py-1 text-xs font-semibold'
        }`}
      >
        <ShieldCheck className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
        <span>{label}</span>
      </button>

      {open && (
        <div
          role="tooltip"
          onClick={(e) => e.stopPropagation()}
          className="absolute left-0 top-full mt-2 w-64 max-w-[calc(100vw-3rem)] z-30 bg-[#1E1B18] text-[#FAF8F5] rounded-lg p-3 shadow-xl border border-[#3D3731] text-left pointer-events-auto"
        >
          <p className="text-xs font-semibold text-white mb-1 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#86EFAC] shrink-0" />
            <span>{tooltipTitle}</span>
          </p>
          <p className="text-[11px] text-[#E7E2DA] leading-relaxed">{tooltipDesc}</p>
        </div>
      )}
    </div>
  );
};
