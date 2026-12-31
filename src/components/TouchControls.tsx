import React, { useEffect, useRef, useState } from 'react';
import { TouchControlsMode } from '../game/rules';

interface TouchControlsProps {
  mode?: TouchControlsMode;
  onMove: (dx: number, dy: number) => void;
  onAttack: () => void;
  onDash: () => void;
  onSpecial: () => void;
  /** 0 to 1; the button lights up at 1. */
  specialRatio: number;
  specialAccent: string;
  onAimChange?: (locked: boolean) => void;
}

/** While A is held, keep swinging. The engine still enforces the attack cooldown. */
const HOLD_ATTACK_MS = 90;
/** Middle of the pad that means "stand still", as a share of its half width. */
const PAD_DEAD_ZONE = 0.2;

const DIAGONAL = Math.SQRT1_2;
/** Clockwise from right, one per 45 degrees. */
const PAD_DIRECTIONS: readonly (readonly [number, number])[] = [
  [1, 0],
  [DIAGONAL, DIAGONAL],
  [0, 1],
  [-DIAGONAL, DIAGONAL],
  [-1, 0],
  [-DIAGONAL, -DIAGONAL],
  [0, -1],
  [DIAGONAL, -DIAGONAL],
];

const ARROWS = [
  { name: 'up', glyph: '▲', cell: 'col-start-2 row-start-1', on: (_: number, y: number) => y < 0 },
  { name: 'left', glyph: '◄', cell: 'col-start-1 row-start-2', on: (x: number) => x < 0 },
  { name: 'right', glyph: '►', cell: 'col-start-3 row-start-2', on: (x: number) => x > 0 },
  { name: 'down', glyph: '▼', cell: 'col-start-2 row-start-3', on: (_: number, y: number) => y > 0 },
] as const;

const capture = (e: React.PointerEvent<HTMLElement>) => {
  e.preventDefault();
  try {
    e.currentTarget.setPointerCapture(e.pointerId);
  } catch {
    // Ignore if pointer capture is unavailable in synthetic events
  }
};

/** Some phones do not report a coarse pointer, so a real touch counts as well. */
function useTouchSeen(): boolean {
  const [seen, setSeen] = useState(
    () => window.matchMedia?.('(pointer: coarse)').matches ?? false
  );
  useEffect(() => {
    if (seen) return;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') setSeen(true);
    };
    window.addEventListener('pointerdown', onPointer, true);
    return () => window.removeEventListener('pointerdown', onPointer, true);
  }, [seen]);
  return seen;
}

/**
 * On-screen D-pad + action buttons (auto = touch devices only, on = always, off = hidden).
 * The D-pad is one surface: the thumb can drift, slide to another arrow or press diagonally.
 */
export const TouchControls: React.FC<TouchControlsProps> = ({
  mode = 'auto',
  onMove,
  onAttack,
  onDash,
  onSpecial,
  specialRatio,
  specialAccent,
  onAimChange,
}) => {
  const touchSeen = useTouchSeen();
  const padPointer = useRef<number | null>(null);
  const attackPointer = useRef<number | null>(null);
  const attackTimer = useRef<number | undefined>(undefined);
  const aimPointers = useRef(new Set<number>());
  const handlers = useRef({ onMove, onAttack, onAimChange });
  const [dir, setDir] = useState<readonly [number, number]>([0, 0]);
  const [aimHeld, setAimHeld] = useState(false);

  useEffect(() => {
    handlers.current = { onMove, onAttack, onAimChange };
  }, [onMove, onAttack, onAimChange]);

  const steer = (x: number, y: number) => {
    setDir((d) => (d[0] === x && d[1] === y ? d : [x, y]));
    handlers.current.onMove(x, y);
  };

  const stopAttack = () => {
    attackPointer.current = null;
    window.clearInterval(attackTimer.current);
  };

  useEffect(() => {
    const releaseAll = () => {
      stopAttack();
      if (padPointer.current !== null) {
        padPointer.current = null;
        steer(0, 0);
      }
      if (aimPointers.current.size > 0) {
        aimPointers.current.clear();
        setAimHeld(false);
        handlers.current.onAimChange?.(false);
      }
    };
    const handleVisibilityChange = () => {
      if (document.hidden) releaseAll();
    };

    window.addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('blur', releaseAll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stopAttack();
      handlers.current.onMove(0, 0);
      handlers.current.onAimChange?.(false);
    };
  }, []);

  const steerFrom = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / (box.width / 2) - 1;
    const y = (e.clientY - box.top) / (box.height / 2) - 1;
    if (Math.hypot(x, y) < PAD_DEAD_ZONE) {
      steer(0, 0);
      return;
    }
    const sector = (Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) % 8;
    steer(...PAD_DIRECTIONS[sector]);
  };

  const releasePad = (e: React.PointerEvent) => {
    if (padPointer.current !== e.pointerId) return;
    padPointer.current = null;
    steer(0, 0);
  };

  const releaseAttack = (e: React.PointerEvent) => {
    if (attackPointer.current === e.pointerId) stopAttack();
  };

  const releaseAim = (e: React.PointerEvent) => {
    if (aimPointers.current.delete(e.pointerId) && aimPointers.current.size === 0) {
      setAimHeld(false);
      onAimChange?.(false);
    }
  };

  if (mode === 'off') return null;
  const specialReady = specialRatio >= 1;

  return (
    <div
      className={`${mode === 'auto' && !touchSeen ? 'md:hidden ' : ''}fixed inset-x-0 bottom-3 px-4 flex items-end justify-between pointer-events-none z-30`}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* D-Pad */}
      <div
        role="group"
        aria-label="Move"
        data-testid="touch-pad"
        className="touch-surface grid grid-cols-3 grid-rows-3 gap-1 w-36 h-36 short:w-32 short:h-32 pointer-events-auto"
        onPointerDown={(e) => {
          capture(e);
          // A new thumb takes over, so a press the browser lost can never stay stuck
          padPointer.current = e.pointerId;
          steerFrom(e);
        }}
        onPointerMove={(e) => {
          if (padPointer.current === e.pointerId) steerFrom(e);
        }}
        onPointerUp={releasePad}
        onPointerCancel={releasePad}
        onLostPointerCapture={releasePad}
      >
        {ARROWS.map(({ name, glyph, cell, on }) => (
          <div
            key={name}
            data-arrow={name}
            aria-hidden="true"
            className={`pixel-btn-icon pointer-events-none text-ui-11 ${cell} ${
              on(dir[0], dir[1]) ? 'opacity-100 shadow-[0_0_0_2px_#f7cf4f] text-[#f7cf4f]' : 'opacity-85'
            }`}
          >
            {glyph}
          </div>
        ))}
        <div className="col-start-2 row-start-2 bg-[#1c1428]/60 pointer-events-none" />
      </div>

      {/* Action Buttons */}
      <div className="touch-surface flex flex-col items-end gap-2 pointer-events-auto pb-1">
        <div className="flex items-center gap-3">
        {onAimChange && (
          <button
            type="button"
            aria-label="Hold to aim in place"
            aria-pressed={aimHeld}
            onPointerDown={(e) => {
              capture(e);
              aimPointers.current.add(e.pointerId);
              setAimHeld(true);
              onAimChange(true);
            }}
            onPointerUp={releaseAim}
            onPointerCancel={releaseAim}
            onLostPointerCapture={releaseAim}
            className={`touch-surface pixel-btn-secondary w-14 h-9 text-ui-7 ${
              aimHeld ? 'opacity-100 shadow-[0_0_0_2px_#f7cf4f] text-[#f7cf4f]' : 'opacity-85'
            }`}
          >
            AIM
          </button>
        )}
          <button
            type="button"
            aria-label={specialReady ? 'Special move, ready' : 'Special move, charging'}
            onPointerDown={(e) => {
              e.preventDefault();
              onSpecial();
            }}
            className={`touch-surface pixel-btn-secondary w-16 h-10 text-ui-6 ${
              specialReady ? 'opacity-100' : 'opacity-85'
            }`}
            style={{
              // Fills from the bottom as the meter charges
              backgroundImage: `linear-gradient(to top, ${specialAccent}${specialReady ? '' : '66'} ${Math.floor(
                specialRatio * 100
              )}%, transparent 0)`,
              color: specialReady ? '#0d0814' : undefined,
              textShadow: specialReady ? 'none' : undefined,
              boxShadow: specialReady ? `0 0 0 2px ${specialAccent}, 0 0 12px ${specialAccent}` : undefined,
            }}
          >
            SPECIAL
          </button>
        </div>
        <div className="flex items-end gap-3">
          <button
            type="button"
            aria-label="Dash"
            onPointerDown={(e) => {
              e.preventDefault();
              onDash();
            }}
            className="touch-surface pixel-btn-secondary w-14 h-14 text-ui-9 opacity-90"
          >
            B
          </button>
          <button
            type="button"
            aria-label="Sword Slash"
            onPointerDown={(e) => {
              capture(e);
              stopAttack();
              attackPointer.current = e.pointerId;
              onAttack();
              attackTimer.current = window.setInterval(
                () => handlers.current.onAttack(),
                HOLD_ATTACK_MS
              );
            }}
            onPointerUp={releaseAttack}
            onPointerCancel={releaseAttack}
            onLostPointerCapture={releaseAttack}
            className="touch-surface pixel-btn w-16 h-16 text-ui-10 opacity-90"
          >
            A
          </button>
        </div>
      </div>
    </div>
  );
};
