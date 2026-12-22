import React, { useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        data-pwa-install="true"
        onClick={() => {
          void install();
        }}
        className={
          compact
            ? `text-[8px] sm:text-[10px] text-[#f7cf4f] hover:text-[#fff3b0] underline underline-offset-2 cursor-pointer whitespace-nowrap ${className}`
            : `pixel-btn-secondary px-3 py-2 text-[7px] sm:text-[8px] text-[#f7cf4f] whitespace-nowrap shrink-0 ${className}`
        }
      >
        {compact ? 'INSTALL' : 'Install App'}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          data-pwa-install="ios"
          onClick={() => setShowIOSGuide(true)}
          className={
            compact
              ? `text-[8px] sm:text-[10px] text-[#f7cf4f] hover:text-[#fff3b0] underline underline-offset-2 cursor-pointer whitespace-nowrap ${className}`
              : `pixel-btn-secondary px-3 py-2 text-[7px] sm:text-[8px] text-[#f7cf4f] whitespace-nowrap shrink-0 ${className}`
          }
        >
          {compact ? 'INSTALL' : 'Install on iOS'}
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0d0814]/82 pointer-events-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Install Ember Crypt on iOS"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowIOSGuide(false);
            }}
          >
            <div className="pixel-panel-gold w-full max-w-xs p-5 flex flex-col gap-3 text-center">
              <h3 className="text-[11px] text-[#f7cf4f] pixel-text-shadow">
                INSTALL ON iOS
              </h3>
              <p className="text-[7px] sm:text-[8px] text-[#d6cfe3] leading-relaxed">
                1. Tap the <strong className="text-[#f4eedc] font-normal">Share</strong> button in Safari.
                <br />
                2. Tap <strong className="text-[#f7cf4f] font-normal">Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="pixel-btn w-full py-2.5 text-[9px]"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-3 left-3 z-50 bg-[#1c1428]/95 px-2.5 py-1.5 flex items-center gap-2 shadow-[0_0_0_2px_#e86a24]"
      role="status"
      aria-live="polite"
      data-testid="offline-indicator"
    >
      <span className="inline-block w-2 h-2 bg-[#e86a24] animate-pixel-blink" aria-hidden="true" />
      <span className="text-[6px] sm:text-[7px] text-[#f7cf4f] pixel-text-shadow">
        OFFLINE · SOLO &amp; LOCAL PLAY READY
      </span>
    </div>
  );
};
