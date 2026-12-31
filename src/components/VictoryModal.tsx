import { TRIAL_DEFS } from '../game/trials';
import React from 'react';
import { HudSnapshot } from '../game/hudTypes';
import { FEAT_DEFS } from '../game/progression';
import { CLASS_DEFS, RUN_MODIFIER_DEFS } from '../game/rules';
import {
  CLASS_STORY,
  isTrueEndingUnlocked,
  MERCHANT_TRUE_ENDING_NOD,
  STANDARD_VICTORY_LINE,
  THRONE_LOCKED_HINT,
  THRONE_OPEN_HINT,
  TYRANT_VICTORY_LINE,
  TRUE_ENDING_LINES,
} from '../game/story';
import { PixelCoin, PixelSkull } from './PixelIcons';
import { StoneRow } from './StoneRow';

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
  const modDef = RUN_MODIFIER_DEFS[hud.activeModifier];
  const featCount = hud.progression?.unlockedFeats.length ?? 0;
  const trueEnding = Boolean(hud.victoryOverTyrant);
  const beaten = hud.progression?.defeatedBosses;
  const classDef = CLASS_DEFS[hud.selectedClass];
  const continueBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const finishBtnRef = React.useRef<HTMLButtonElement | null>(null);

  const team = hud.isCoop ? hud.coopPlayers ?? [] : [];

  // In co-op somebody is usually still mashing attack when the last enemy falls
  const openedAt = React.useRef(performance.now());
  const press = (action: () => void) => () => {
    if (hud.isCoop && performance.now() - openedAt.current < 900) return;
    action();
  };

  React.useEffect(() => {
    continueBtnRef.current?.focus({ preventScroll: true });
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.repeat && e.key === 'Enter') {
      e.preventDefault();
      return;
    }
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
      className="fixed inset-0 sm:absolute flex items-center justify-center p-3 sm:p-5 bg-[#0d0814]/78 pointer-events-auto z-40 sm:z-30"
      role="dialog"
      aria-modal="true"
      aria-label="Crypt Victory"
      onKeyDown={handleKeyDown}
    >
      <div
        className={`pixel-panel-gold w-full ${team.length > 2 ? 'max-w-2xl' : 'max-w-md'} max-h-full overflow-y-auto p-5 sm:p-6 [@media(max-height:480px)]:p-3 flex flex-col items-center gap-4 [@media(max-height:480px)]:gap-2 text-center`}
      >
        <div className="flex flex-col items-center gap-2">
          <span className="text-ui-7 sm:text-ui-8 text-[#38b6d6] tracking-widest">
            {trueEnding
              ? `EMBER TYRANT SLAIN · WAVE ${hud.wave}`
              : `WARDEN SLAIN · WAVE ${hud.wave}`}
          </span>
          <h2 className="text-lg sm:text-2xl text-[#f7cf4f] pixel-text-shadow">
            {trueEnding ? 'TRUE ENDING' : team.length > 1 ? 'TEAM VICTORY!' : 'VICTORY!'}
          </h2>
          {trueEnding ? (
            <div className="flex flex-col gap-2 w-full bg-[#120c1c]/80 p-3 shadow-[inset_0_0_0_1px_#463959]">
              <p className="text-ui-7 sm:text-ui-8 text-[#d6cfe3] leading-relaxed">
                {TYRANT_VICTORY_LINE}
              </p>
              <p className="text-ui-7 sm:text-ui-8 text-[#f4eedc] leading-[1.85] whitespace-pre-line">
                {TRUE_ENDING_LINES.join('\n')}
              </p>
              <p className="text-ui-6 sm:text-ui-7 text-[#f7cf4f]/90 italic leading-relaxed border-t border-[#2e223d] pt-1.5">
                &ldquo;{MERCHANT_TRUE_ENDING_NOD}&rdquo;
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              <p className="text-ui-7 sm:text-ui-8 text-[#d6cfe3] leading-relaxed">
                {STANDARD_VICTORY_LINE}
              </p>
              {!hud.activeDailyDateKey && (
                <div className="flex flex-col items-center gap-1.5 py-0.5" data-testid="throne-hint">
                  <StoneRow defeatedBosses={beaten} />
                  <p className="text-ui-7 sm:text-ui-8 text-[#ff7b3b] leading-relaxed">
                    {isTrueEndingUnlocked(beaten) ? THRONE_OPEN_HINT : THRONE_LOCKED_HINT}
                  </p>
                </div>
              )}
              {team.length === 0 && (
                <p
                  className="text-ui-6 sm:text-ui-7 italic leading-relaxed"
                  style={{ color: classDef.accent }}
                >
                  &ldquo;{CLASS_STORY[hud.selectedClass].victory}&rdquo;
                </p>
              )}
            </div>
          )}
          {hud.openedTrial ? (
            <div
              className="flex flex-col gap-1 bg-[#2a1220] px-3 py-2 shadow-[inset_0_0_0_1px_#ff7b3b]"
              data-testid="trial-opened"
            >
              <span className="text-ui-8 sm:text-ui-9 text-[#ff9a5c]">
                TRIAL {hud.openedTrial} OPEN · {TRIAL_DEFS[hud.openedTrial - 1].name}
              </span>
              <span className="text-ui-7 sm:text-ui-8 text-[#d6cfe3] leading-relaxed">
                {TRIAL_DEFS[hud.openedTrial - 1].desc}. Turn it on where you choose your hero.
              </span>
            </div>
          ) : hud.trial ? (
            <span className="text-ui-7 text-[#ff9a5c]">WON ON TRIAL {hud.trial}</span>
          ) : null}
          {hud.activeModifier !== 'standard' && (
            <span className="text-ui-7" style={{ color: modDef.accent }}>
              {modDef.name}
            </span>
          )}
        </div>

        {team.length > 0 && (
          <div className="w-full grid gap-2 [@media(max-height:480px)]:gap-1"
            style={{ gridTemplateColumns: `repeat(${team.length}, minmax(0, 1fr))` }}
            data-testid="victory-team">
            {team.map((p) => (
              <div
                key={p.id}
                className="flex flex-col items-center gap-1 bg-[#120c1c] p-2 [@media(max-height:480px)]:p-1 shadow-[inset_0_0_0_1px_#463959]"
              >
                <span className="text-ui-8 sm:text-ui-9" style={{ color: p.color }}>
                  {p.name}
                </span>
                <span className="text-ui-6 sm:text-ui-7" style={{ color: CLASS_DEFS[p.classId].accent }}>
                  {CLASS_DEFS[p.classId].name}
                </span>
                <span className="text-ui-6 text-[#9ea2b8] [@media(max-height:480px)]:hidden">
                  {p.downed ? 'FELL IN THE FINAL FIGHT' : 'STILL STANDING'}
                </span>
              </div>
            ))}
          </div>
        )}

        <div
          className={`w-full grid gap-2 ${
            hud.isCoop ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'
          } bg-[#120c1c] p-3 shadow-[inset_0_0_0_1px_#463959] tabular-nums`}
        >
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-ui-6 text-[#9ea2b8]">SCORE</span>
            <span className="text-ui-10 sm:text-xs text-[#f7cf4f]">{hud.score}</span>
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-ui-6 text-[#9ea2b8]">KILLS</span>
            <span className="text-ui-10 sm:text-xs text-[#f4eedc] inline-flex items-center gap-1">
              <PixelSkull className="w-2.5 h-2.5" />
              {hud.kills}
            </span>
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-ui-6 text-[#9ea2b8]">GOLD</span>
            <span className="text-ui-10 sm:text-xs text-[#f7cf4f] inline-flex items-center gap-1">
              <PixelCoin className="w-2.5 h-2.5" />
              {hud.coins}
            </span>
          </div>
          {!hud.isCoop && (
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-ui-6 text-[#9ea2b8]">FEATS</span>
              <span className="text-ui-10 sm:text-xs text-[#6de058]">
                {featCount}/{FEAT_DEFS.length}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2.5 w-full">
          <button
            ref={continueBtnRef}
            type="button"
            onClick={press(onContinueEndless)}
            className="pixel-btn w-full py-3 [@media(max-height:480px)]:py-2 text-ui-10 sm:text-ui-11 focus:outline-none focus:ring-2 focus:ring-[#f7cf4f]"
          >
            Continue Endless
          </button>
          <button
            ref={finishBtnRef}
            type="button"
            onClick={press(onFinishRun)}
            className="pixel-btn-secondary w-full py-3 [@media(max-height:480px)]:py-2 text-ui-10 sm:text-ui-11 focus:outline-none focus:ring-2 focus:ring-[#f7cf4f]"
          >
            Finish &amp; Save Score
          </button>
        </div>

        <p className="text-ui-6 sm:text-ui-7 text-[#9ea2b8]">
          ↑/↓ SELECT · ENTER CONFIRM · M SFX · N MUSIC
        </p>
      </div>
    </div>
  );
};
