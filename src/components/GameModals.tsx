import React from 'react';
import { HudSnapshot } from '../game/engine';
import {
  EmberCryptLogo,
  PixelCoin,
  PixelSkull,
  PixelUpgradeIcon,
} from './PixelIcons';

interface TitleOverlayProps {
  hud: HudSnapshot;
  onStart: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({ hud, onStart }) => (
  <div className="absolute inset-0 flex flex-col items-center justify-between py-6 px-4 sm:py-9 bg-[#0d0814]/60 pointer-events-auto">
    {/* Top record readout */}
    <div className="flex items-center gap-6 text-[10px] sm:text-xs text-[#f4eedc]/95 pixel-text-shadow tabular-nums">
      <span>BEST WAVE {hud.bestWave > 0 ? hud.bestWave : '—'}</span>
      <span aria-hidden="true" className="text-[#6b5d7a]">
        ·
      </span>
      <span className="text-[#f7cf4f]">HIGH {hud.highScore}</span>
    </div>

    {/* Centerpiece Title & Start Action */}
    <div className="flex flex-col items-center gap-5 sm:gap-6 max-w-xl w-full -mt-2">
      <EmberCryptLogo className="w-[300px] sm:w-[460px] h-auto" />

      <button
        type="button"
        data-start="true"
        onClick={onStart}
        className="pixel-btn px-8 py-3.5 sm:px-10 sm:py-4 text-xs sm:text-sm tracking-wider uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f7cf4f]"
      >
        Start Game
      </button>

      <p className="text-[10px] sm:text-[11px] text-[#f7cf4f] pixel-text-shadow animate-pixel-blink text-center">
        PRESS ENTER OR SPACE TO START
      </p>
    </div>

    {/* Single flat borderless control hint line */}
    <div className="text-[8px] sm:text-[10px] text-[#d6cfe3] pixel-text-shadow text-center leading-relaxed tracking-wide">
      WASD/ARROWS MOVE · SPACE/Z SLASH · SHIFT/X DASH · ESC PAUSE · M MUTE
    </div>
  </div>
);

interface UpgradeModalProps {
  hud: HudSnapshot;
  onSelect: (index: number) => void;
  onHover: (index: number) => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  hud,
  onSelect,
  onHover,
}) => (
  <div
    className="absolute inset-0 flex items-center justify-center p-4 bg-[#0d0814]/72 pointer-events-auto"
    role="dialog"
    aria-modal="true"
    aria-label="Level Up Upgrades"
  >
    <div className="pixel-panel-gold w-full max-w-2xl p-5 sm:p-6 flex flex-col items-center gap-5">
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="text-[10px] text-[#38b6d6] tracking-widest">
          LEVEL {hud.level}
        </span>
        <h2 className="text-base sm:text-lg text-[#f7cf4f] pixel-text-shadow">
          CHOOSE AN UPGRADE
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 w-full">
        {hud.upgradeChoices.map((u, idx) => {
          const selected = idx === hud.selectedUpgradeIndex;
          const currentLvl = hud.activeUpgrades[u.id] ?? 0;
          return (
            <button
              key={u.id}
              type="button"
              onMouseEnter={() => onHover(idx)}
              onClick={() => onSelect(idx)}
              className={`flex flex-col items-center text-center p-4 gap-3 cursor-pointer transition-transform ${
                selected
                  ? 'bg-[#36254b] -translate-y-1 shadow-[0_0_0_2px_#0d0814,0_0_0_4px_#f7cf4f,inset_0_2px_0_0_#ffe380]'
                  : 'bg-[#1c1428] shadow-[0_0_0_2px_#0d0814,0_0_0_3px_#463959] hover:bg-[#2a1d3b]'
              }`}
            >
              <div className="flex items-center justify-between w-full text-[9px] text-[#9ea2b8]">
                <span className="text-[#f7cf4f]">[{idx + 1}]</span>
                <span>LV {currentLvl + 1}</span>
              </div>

              <div className="my-1">
                <PixelUpgradeIcon id={u.id} className="w-9 h-9" />
              </div>

              <div
                className="text-[10px] leading-snug pixel-text-shadow"
                style={{ color: u.accent }}
              >
                {u.name}
              </div>

              <div className="text-[8px] leading-relaxed text-[#f4eedc]/85">
                {u.desc}
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-[9px] text-[#9ea2b8] text-center">
        PRESS 1, 2, 3 OR ARROWS + ENTER
      </p>
    </div>
  </div>
);

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onTitle,
}) => (
  <div
    className="absolute inset-0 flex items-center justify-center p-4 bg-[#0d0814]/70 pointer-events-auto"
    role="dialog"
    aria-modal="true"
    aria-label="Game Paused"
  >
    <div className="pixel-panel w-full max-w-sm p-6 flex flex-col items-center gap-5">
      <h2 className="text-lg text-[#f7cf4f] pixel-text-shadow">PAUSED</h2>

      <div className="flex flex-col gap-3 w-full">
        <button
          type="button"
          onClick={onResume}
          className="pixel-btn w-full py-3 text-[11px]"
        >
          Resume
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="pixel-btn-secondary w-full py-3 text-[11px]"
        >
          Restart Run
        </button>
        <button
          type="button"
          onClick={onTitle}
          className="pixel-btn-secondary w-full py-3 text-[11px]"
        >
          Title Screen
        </button>
      </div>

      <p className="text-[8px] text-[#9ea2b8] text-center">
        ESC / P TO RESUME · R TO RESTART
      </p>
    </div>
  </div>
);

interface GameOverModalProps {
  hud: HudSnapshot;
  onRestart: () => void;
  onTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  hud,
  onRestart,
  onTitle,
}) => (
  <div
    className="absolute inset-0 flex items-center justify-center p-4 bg-[#0d0814]/78 pointer-events-auto"
    role="dialog"
    aria-modal="true"
    aria-label="Game Over"
  >
    <div className="pixel-panel w-full max-w-md p-6 flex flex-col items-center gap-5">
      <h2 className="text-xl text-[#c92a3e] pixel-text-shadow">GAME OVER</h2>

      <div className="grid grid-cols-3 gap-3 w-full tabular-nums">
        <div className="bg-[#120c1c] p-3 flex flex-col items-center gap-2 shadow-[inset_0_0_0_2px_#2e223d]">
          <span className="text-[8px] text-[#9ea2b8]">WAVE</span>
          <span className="text-sm text-[#f7cf4f]">{hud.wave}</span>
        </div>
        <div className="bg-[#120c1c] p-3 flex flex-col items-center gap-2 shadow-[inset_0_0_0_2px_#2e223d]">
          <div className="flex items-center gap-1 text-[8px] text-[#9ea2b8]">
            <PixelSkull className="w-3 h-3" />
            <span>SLAIN</span>
          </div>
          <span className="text-sm text-[#f4eedc]">{hud.kills}</span>
        </div>
        <div className="bg-[#120c1c] p-3 flex flex-col items-center gap-2 shadow-[inset_0_0_0_2px_#2e223d]">
          <div className="flex items-center gap-1 text-[8px] text-[#9ea2b8]">
            <PixelCoin className="w-3 h-3" />
            <span>GOLD</span>
          </div>
          <span className="text-sm text-[#f7cf4f]">{hud.coins}</span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4 text-[9px] text-[#9ea2b8] tabular-nums">
        <span>SCORE {hud.score}</span>
        <span aria-hidden="true">·</span>
        <span className="text-[#f7cf4f]">BEST {hud.highScore}</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full">
        <button
          type="button"
          data-start="true"
          onClick={onRestart}
          className="pixel-btn flex-1 py-3 text-[11px]"
        >
          Play Again
        </button>
        <button
          type="button"
          onClick={onTitle}
          className="pixel-btn-secondary py-3 px-5 text-[11px]"
        >
          Title
        </button>
      </div>

      <p className="text-[8px] text-[#f7cf4f] animate-pixel-blink text-center">
        PRESS ENTER OR SPACE TO RESTART
      </p>
    </div>
  </div>
);
