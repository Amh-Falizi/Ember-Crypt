import React, { useEffect, useRef, useState } from 'react';
import { TouchControlsMode } from '../game/rules';

interface TouchControlsProps {
  mode?: TouchControlsMode;
  onMove: (dx: number, dy: number) => void;
  onAttack: () => void;
  onDash: () => void;
  onAimChange?: (locked: boolean) => void;
}

/**
 * Clean on-screen touch D-pad + action buttons (auto = mobile only, on = always, off = hidden).
 */
export const TouchControls: React.FC<TouchControlsProps> = ({
  mode = 'auto',
  onMove,
  onAttack,
  onDash,
  onAimChange,
}) => {
  const activePointers = useRef(new Map<number, string>());
  const aimPointers = useRef(new Set<number>());
  const onMoveRef = useRef(onMove);
  const onAimChangeRef = useRef(onAimChange);
  const [aimHeld, setAimHeld] = useState(false);

  useEffect(() => {
    onMoveRef.current = onMove;
    onAimChangeRef.current = onAimChange;
  }, [onMove, onAimChange]);

  useEffect(() => {
    const clearAllPointers = () => {
      const hadMove = activePointers.current.size > 0;
      const hadAim = aimPointers.current.size > 0;
      activePointers.current.clear();
      aimPointers.current.clear();
      if (hadAim) {
        setAimHeld(false);
        onAimChangeRef.current?.(false);
      }
      if (hadMove) {
        onMoveRef.current(0, 0);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) clearAllPointers();
    };

    window.addEventListener('blur', clearAllPointers);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('blur', clearAllPointers);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      activePointers.current.clear();
      aimPointers.current.clear();
      onMoveRef.current(0, 0);
      onAimChangeRef.current?.(false);
    };
  }, []);

  const emitDir = () => {
    let dx = 0;
    let dy = 0;
    for (const dir of activePointers.current.values()) {
      if (dir === 'left') dx -= 1;
      if (dir === 'right') dx += 1;
      if (dir === 'up') dy -= 1;
      if (dir === 'down') dy += 1;
    }
    onMoveRef.current(Math.max(-1, Math.min(1, dx)), Math.max(-1, Math.min(1, dy)));
  };

  const releasePointer = (e: React.PointerEvent) => {
    if (activePointers.current.delete(e.pointerId)) {
      emitDir();
    }
  };

  const bindDir = (dir: string) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable in synthetic events
      }
      activePointers.current.set(e.pointerId, dir);
      emitDir();
    },
    onPointerUp: releasePointer,
    onPointerCancel: releasePointer,
    onLostPointerCapture: releasePointer,
  });

  const releaseAimPointer = (e: React.PointerEvent) => {
    if (aimPointers.current.delete(e.pointerId) && aimPointers.current.size === 0) {
      setAimHeld(false);
      onAimChangeRef.current?.(false);
    }
  };

  if (mode === 'off') return null;

  return (
    <div
      className={`${mode === 'auto' ? 'md:not-pointer-coarse:hidden ' : ''}fixed inset-x-0 bottom-3 px-4 flex items-end justify-between pointer-events-none z-30`}
    >
      {/* D-Pad */}
      <div className="grid grid-cols-3 grid-rows-3 gap-1 w-32 h-32 pointer-events-auto">
        <div />
        <button
          type="button"
          aria-label="Move Up"
          className="pixel-btn-icon text-ui-11 opacity-85"
          {...bindDir('up')}
        >
          ▲
        </button>
        <div />
        <button
          type="button"
          aria-label="Move Left"
          className="pixel-btn-icon text-ui-11 opacity-85"
          {...bindDir('left')}
        >
          ◄
        </button>
        <div className="bg-[#1c1428]/60" />
        <button
          type="button"
          aria-label="Move Right"
          className="pixel-btn-icon text-ui-11 opacity-85"
          {...bindDir('right')}
        >
          ►
        </button>
        <div />
        <button
          type="button"
          aria-label="Move Down"
          className="pixel-btn-icon text-ui-11 opacity-85"
          {...bindDir('down')}
        >
          ▼
        </button>
        <div />
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col items-end gap-2 pointer-events-auto pb-1">
        {onAimChange && (
          <button
            type="button"
            aria-label="Hold to aim in place"
            aria-pressed={aimHeld}
            onPointerDown={(e) => {
              e.preventDefault();
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // Ignore if pointer capture is unavailable
              }
              aimPointers.current.add(e.pointerId);
              setAimHeld(true);
              onAimChange(true);
            }}
            onPointerUp={releaseAimPointer}
            onPointerCancel={releaseAimPointer}
            onLostPointerCapture={releaseAimPointer}
            className={`pixel-btn-secondary w-14 h-9 text-ui-7 ${
              aimHeld ? 'opacity-100 shadow-[0_0_0_2px_#f7cf4f] text-[#f7cf4f]' : 'opacity-85'
            }`}
          >
            AIM
          </button>
        )}
        <div className="flex items-end gap-3">
          <button
            type="button"
            aria-label="Dash"
            onPointerDown={(e) => {
              e.preventDefault();
              onDash();
            }}
            className="pixel-btn-secondary w-14 h-14 text-ui-9 opacity-90"
          >
            B
          </button>
          <button
            type="button"
            aria-label="Sword Slash"
            onPointerDown={(e) => {
              e.preventDefault();
              onAttack();
            }}
            className="pixel-btn w-16 h-16 text-ui-10 opacity-90"
          >
            A
          </button>
        </div>
      </div>
    </div>
  );
};
