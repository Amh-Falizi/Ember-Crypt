import React from 'react';
import { HudSnapshot } from '../game/hudTypes';
import { FEAT_DEFS, STANDARD_VICTORY_WAVE } from '../game/progression';
import { RUN_MODIFIER_DEFS } from '../game/rules';
import { PixelCoin, PixelSkull } from './PixelIcons';

interface VictoryModalProps {
  hud: HudSnapshot;
  onContinueEndless: () => void;
  onFinishRun: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  hud,
  onContinueEndless,
  onFinishRun,
}) => {
  const milestoneWave = hud.victoryMilestoneWave ?? STANDARD_VICTORY_WAVE;
  const modDef = RUN_MODIFIER_DEFS[hud.activeModifier];
  const featCount = hud.progression?.unlockedFeats.length ?? 0;
  const continueBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const finishBtnRef = React.useRef<HTMLButtonElement | null>(null);

  React.useEffect(() => {
    continueBtnRef.current?.focus({ preventScroll: true });
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 's' || e.key === 'w') {
      e.preventDefault();
      if (document.activeElement === continueBtnRef.current) {
        finishBtnRef.current?.focus({ preventScroll: true });
      } else {
        continueBtnRef.current?.focus({ preventScroll: true });
      }
    }
  };

  return (
    <div
      className="absolute inset-0 flex items-center justify-center p-3 sm:p-5 bg-[#0d0814]/78 pointer-events-auto z-30"
      role="dialog"
      aria-modal="true"
      aria-label="Crypt Victory"
      onKeyDown={handleKeyDown}
    >
      <div className="pixel-panel-gold w-full max-w-md p-5 sm:p-6 flex flex-col items-center gap-4 text-center">
        <div className="flex flex-col items-center gap-1.5">
          <span className="text-[7px] sm:text-[8px] text-[#38b6d6] tracking-widest">
            WAVE {milestoneWave} CLEARED
          </span>
          <h2 className="text-lg sm:text-2xl text-[#f7cf4f] pixel-text-shadow">
            VICTORY!
          </h2>
          <p className="text-[7px] sm:text-[8px] text-[#d6cfe3] leading-relaxed">
            The crypt falls silent before you. Claim your glory or descend into Endless waves.
          </p>
          {hud.activeModifier !== 'standard' && (
            <span className="text-[7px]" style={{ color: modDef.accent }}>
              {modDef.name}
            </span>
          )}
        </div>

        <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#120c1c] p-3 shadow-[inset_0_0_0_1px_#463959] tabular-nums">
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-[6px] text-[#9ea2b8]">SCORE</span>
            <span className="text-[10px] sm:text-xs text-[#f7cf4f]">{hud.score}</span>
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-[6px] text-[#9ea2b8]">KILLS</span>
            <span className="text-[10px] sm:text-xs text-[#f4eedc] inline-flex items-center gap-1">
              <PixelSkull className="w-2.5 h-2.5" />
              {hud.kills}
            </span>
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-[6px] text-[#9ea2b8]">GOLD</span>
            <span className="text-[10px] sm:text-xs text-[#f7cf4f] inline-flex items-center gap-1">
              <PixelCoin className="w-2.5 h-2.5" />
              {hud.coins}
            </span>
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-[6px] text-[#9ea2b8]">FEATS</span>
            <span className="text-[10px] sm:text-xs text-[#6de058]">
              {featCount}/{FEAT_DEFS.length}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 w-full">
          <button
            ref={continueBtnRef}
            type="button"
            onClick={onContinueEndless}
            className="pixel-btn w-full py-3 text-[10px] sm:text-[11px] focus:outline-none focus:ring-2 focus:ring-[#f7cf4f]"
          >
            Continue Endless
          </button>
          <button
            ref={finishBtnRef}
            type="button"
            onClick={onFinishRun}
            className="pixel-btn-secondary w-full py-3 text-[10px] sm:text-[11px] focus:outline-none focus:ring-2 focus:ring-[#f7cf4f]"
          >
            Finish &amp; Save Score
          </button>
        </div>

        <p className="text-[6px] sm:text-[7px] text-[#9ea2b8]">
          ↑/↓ SELECT · ENTER CONFIRM · M SFX · N MUSIC
        </p>
      </div>
    </div>
  );
};
