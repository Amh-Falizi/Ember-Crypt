import React from 'react';
import { HudSnapshot } from '../game/engine';
import { CLASS_DEFS, CLASS_ORDER, ClassId } from '../game/rules';
import {
  EmberCryptLogo,
  PixelClassIcon,
  PixelCoin,
  PixelHeart,
  PixelSkull,
  PixelUpgradeIcon,
} from './PixelIcons';

const ClassSelectorRow: React.FC<{
  selected: ClassId;
  onSelect: (id: ClassId) => void;
  compact?: boolean;
}> = ({ selected, onSelect, compact = false }) => (
  <div
    className={`grid grid-cols-4 w-full ${compact ? 'gap-1.5' : 'gap-2 sm:gap-2.5 max-w-xl'}`}
    role="radiogroup"
    aria-label="Choose character class"
  >
    {CLASS_ORDER.map((id) => {
      const def = CLASS_DEFS[id];
      const active = selected === id;
      const fullSlots = Math.ceil(def.maxHp / 2);
      return (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={active}
          data-class={id}
          onClick={() => onSelect(id)}
          className={`flex flex-col items-center text-center cursor-pointer transition-transform ${
            compact ? 'px-1.5 py-2 gap-1' : 'px-2 py-2.5 sm:px-3 sm:py-3 gap-1.5'
          } ${
            active
              ? 'bg-[#36254b] -translate-y-0.5 shadow-[0_0_0_2px_#0d0814,0_0_0_4px_#f7cf4f,inset_0_2px_0_0_#ffe380]'
              : 'bg-[#1c1428]/92 shadow-[0_0_0_2px_#0d0814,0_0_0_3px_#463959] hover:bg-[#2a1d3b]'
          }`}
        >
          <div className="flex items-center justify-center gap-1">
            {active && <span className="text-[7px] text-[#f7cf4f]" aria-hidden="true">▸</span>}
            <PixelClassIcon id={id} className={compact ? 'w-5 h-5' : 'w-6 h-6 sm:w-7 sm:h-7'} />
          </div>
          <span
            className={`${compact ? 'text-[7px]' : 'text-[8px] sm:text-[9px]'} pixel-text-shadow leading-none`}
            style={{ color: active ? '#f7cf4f' : def.accent }}
          >
            {def.name}
          </span>
          {!compact && (
            <span className="text-[6px] sm:text-[7px] text-[#d6cfe3] leading-none">
              {def.weapon}
            </span>
          )}
          <div className="flex items-center gap-0.5 mt-0.5" aria-label={`${def.maxHp / 2} hearts`}>
            {Array.from({ length: fullSlots }).map((_, i) => {
              const rem = def.maxHp - i * 2;
              const heartState = rem >= 2 ? 'full' : rem === 1 ? 'half' : 'empty';
              return (
                <PixelHeart
                  key={i}
                  state={heartState}
                  className={compact ? 'w-2 h-2' : 'w-2.5 h-2.5'}
                />
              );
            })}
          </div>
        </button>
      );
    })}
  </div>
);

interface TitleOverlayProps {
  hud: HudSnapshot;
  onStart: () => void;
  onOpenCoop: () => void;
  onSelectClass: (id: ClassId) => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  hud,
  onStart,
  onOpenCoop,
  onSelectClass,
}) => (
  <div className="absolute inset-0 flex flex-col items-center justify-between py-6 px-4 sm:py-9 bg-[#0d0814]/60 pointer-events-auto">
    {/* Top record readout */}
    <div className="flex items-center gap-6 text-[10px] sm:text-xs text-[#f4eedc]/95 pixel-text-shadow tabular-nums">
      <span>BEST WAVE {hud.bestWave > 0 ? hud.bestWave : '—'}</span>
      <span aria-hidden="true" className="text-[#6b5d7a]">
        ·
      </span>
      <span className="text-[#f7cf4f]">HIGH {hud.highScore}</span>
    </div>

    {/* Centerpiece Title, Class Picker & Start Action */}
    <div className="flex flex-col items-center gap-3.5 sm:gap-5 max-w-xl w-full -mt-1">
      <EmberCryptLogo className="w-[260px] sm:w-[400px] h-auto" />

      <ClassSelectorRow selected={hud.selectedClass} onSelect={onSelectClass} />

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          data-start="true"
          onClick={onStart}
          className="pixel-btn px-7 py-3 sm:px-8 sm:py-3.5 text-xs sm:text-sm tracking-wider uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f7cf4f]"
        >
          Start Solo
        </button>

        <button
          type="button"
          onClick={onOpenCoop}
          className="pixel-btn-secondary px-6 py-3 sm:px-7 sm:py-3.5 text-xs sm:text-sm tracking-wider uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38b6d6]"
        >
          Co-op
        </button>
      </div>

      <p className="text-[9px] sm:text-[10px] text-[#f7cf4f] pixel-text-shadow animate-pixel-blink text-center">
        PRESS ENTER OR SPACE TO START
      </p>
    </div>

    {/* Single flat borderless control hint line */}
    <div className="text-[8px] sm:text-[10px] text-[#d6cfe3] pixel-text-shadow text-center leading-relaxed tracking-wide">
      WASD/ARROWS MOVE · SPACE/Z ATTACK · SHIFT/X DASH · ESC PAUSE · M MUTE
    </div>
  </div>
);

interface CoopLobbyModalProps {
  hud: HudSnapshot;
  onCreate: (name: string) => void;
  onJoin: (code: string, name: string) => void;
  onSelectClass: (id: ClassId) => void;
  onClose: () => void;
}

export const CoopLobbyModal: React.FC<CoopLobbyModalProps> = ({
  hud,
  onCreate,
  onJoin,
  onSelectClass,
  onClose,
}) => {
  const [name, setName] = React.useState('');
  const [roomCode, setRoomCode] = React.useState('');

  const cleanCode = roomCode.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

  return (
    <div
      className="absolute inset-0 flex items-center justify-center p-4 bg-[#0d0814]/78 pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Co-op Online Lobby"
    >
      <div className="pixel-panel-gold w-full max-w-md p-5 sm:p-6 flex flex-col gap-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm sm:text-base text-[#f7cf4f] pixel-text-shadow">
            CO-OP (UP TO 4)
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn-secondary px-2.5 py-1.5 text-[9px]"
          >
            Back
          </button>
        </div>

        <label className="flex flex-col gap-1.5 text-[9px] text-[#9ea2b8]">
          <span>NAME (OPTIONAL)</span>
          <input
            type="text"
            maxLength={10}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={CLASS_DEFS[hud.selectedClass].name}
            className="w-full bg-[#120c1c] px-3 py-2 text-[11px] text-[#f4eedc] placeholder-[#6b5d7a] shadow-[inset_0_0_0_2px_#463959] focus:outline-none focus:shadow-[inset_0_0_0_2px_#f7cf4f]"
          />
        </label>

        <div className="flex flex-col gap-1.5 text-[9px] text-[#9ea2b8]">
          <span>CLASS · {CLASS_DEFS[hud.selectedClass].weapon}</span>
          <ClassSelectorRow selected={hud.selectedClass} onSelect={onSelectClass} compact />
        </div>

        <button
          type="button"
          onClick={() => onCreate(name)}
          disabled={hud.coopStatus === 'connecting'}
          className="pixel-btn w-full py-3 text-[11px] disabled:opacity-60"
        >
          {hud.coopStatus === 'connecting' ? 'Connecting...' : 'Create Room'}
        </button>

        <div className="flex items-center gap-2 text-[8px] text-[#6b5d7a]">
          <div className="h-px flex-1 bg-[#2e223d]" />
          <span>OR JOIN</span>
          <div className="h-px flex-1 bg-[#2e223d]" />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (cleanCode.length >= 2) onJoin(cleanCode, name);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            maxLength={6}
            value={cleanCode}
            onChange={(e) => setRoomCode(e.target.value)}
            placeholder="CODE"
            aria-label="Room Code"
            className="flex-1 bg-[#120c1c] px-3 py-2.5 text-[11px] uppercase tracking-widest text-[#f7cf4f] placeholder-[#6b5d7a] shadow-[inset_0_0_0_2px_#463959] focus:outline-none focus:shadow-[inset_0_0_0_2px_#38b6d6]"
          />
          <button
            type="submit"
            disabled={cleanCode.length < 2 || hud.coopStatus === 'connecting'}
            className="pixel-btn-secondary px-5 py-2.5 text-[10px] disabled:opacity-50"
          >
            Join
          </button>
        </form>

        {hud.coopError && (
          <p className="text-[9px] text-[#ff6b81] text-center">{hud.coopError}</p>
        )}

        <p className="text-[8px] text-[#9ea2b8] text-center leading-relaxed">
          Share your 4-letter room code so friends join the same crypt map.
        </p>
      </div>
    </div>
  );
};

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
  muted: boolean;
  musicMuted: boolean;
  onToggleSfx: () => void;
  onToggleMusic: () => void;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  muted,
  musicMuted,
  onToggleSfx,
  onToggleMusic,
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
        <div className="grid grid-cols-2 gap-2.5 w-full">
          <button
            type="button"
            onClick={onToggleMusic}
            className="pixel-btn-secondary w-full py-2.5 text-[9px] flex items-center justify-center gap-1.5"
            aria-pressed={!musicMuted}
          >
            <span className={musicMuted ? 'text-[#9ea2b8]' : 'text-[#f7cf4f]'}>
              MUSIC {musicMuted ? 'OFF' : 'ON'}
            </span>
          </button>
          <button
            type="button"
            onClick={onToggleSfx}
            className="pixel-btn-secondary w-full py-2.5 text-[9px] flex items-center justify-center gap-1.5"
            aria-pressed={!muted}
          >
            <span className={muted ? 'text-[#9ea2b8]' : 'text-[#f7cf4f]'}>
              SFX {muted ? 'OFF' : 'ON'}
            </span>
          </button>
        </div>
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
        ESC / P RESUME · M SFX · N MUSIC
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
