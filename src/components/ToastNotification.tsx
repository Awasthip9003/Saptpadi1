import React from 'react';
import { Bell, Camera, Eye, X } from 'lucide-react';
import { ToastMessage } from '../types/matrimony';

interface ToastNotificationProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
  closeLabel: string;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({
  toasts,
  onDismiss,
  closeLabel,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 w-[calc(100vw-2.5rem)] max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.kind === 'photo_request'
            ? Camera
            : toast.kind === 'profile_view'
              ? Eye
              : Bell;

        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto bg-white border border-[#E7E2DA] rounded-xl p-4 shadow-xl flex items-start gap-3 transition-transform duration-200"
          >
            <div className="w-8 h-8 rounded-lg bg-[#FFF1F2] text-[#9F1239] flex items-center justify-center shrink-0 mt-0.5">
              <Icon className="w-4 h-4" />
            </div>

            <div className="flex-1 min-w-0 space-y-1">
              <p className="text-xs font-semibold text-[#1E1B18] leading-snug">
                {toast.title}
              </p>
              <p className="text-xs text-[#575049] leading-relaxed">
                {toast.subtitle}
              </p>
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    onDismiss(toast.id);
                  }}
                  className="pt-1 text-xs font-semibold text-[#9F1239] hover:underline cursor-pointer"
                >
                  {toast.actionLabel}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label={closeLabel}
              className="p-1 text-[#7A7168] hover:text-[#1E1B18] rounded-md cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
