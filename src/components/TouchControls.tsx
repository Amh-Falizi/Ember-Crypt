import React, { useRef } from 'react';

interface TouchControlsProps {
  onMove: (dx: number, dy: number) => void;
  onAttack: () => void;
  onDash: () => void;
}

/**
 * Clean on-screen touch D-pad + action buttons rendered ONLY on narrow mobile screens.
 */
export const TouchControls: React.FC<TouchControlsProps> = ({
  onMove,
  onAttack,
  onDash,
}) => {
  const heldDirs = useRef(new Set<string>());

  const emitDir = () => {
    let dx = 0;
    let dy = 0;
    if (heldDirs.current.has('left')) dx -= 1;
    if (heldDirs.current.has('right')) dx += 1;
    if (heldDirs.current.has('up')) dy -= 1;
    if (heldDirs.current.has('down')) dy += 1;
    onMove(dx, dy);
  };

  const bindDir = (dir: string) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      heldDirs.current.add(dir);
      emitDir();
    },
    onPointerUp: () => {
      heldDirs.current.delete(dir);
      emitDir();
    },
    onPointerLeave: () => {
      heldDirs.current.delete(dir);
      emitDir();
    },
    onPointerCancel: () => {
      heldDirs.current.delete(dir);
      emitDir();
    },
  });

  return (
    <div className="md:hidden fixed inset-x-0 bottom-3 px-4 flex items-end justify-between pointer-events-none z-30">
      {/* D-Pad */}
      <div className="grid grid-cols-3 grid-rows-3 gap-1 w-32 h-32 pointer-events-auto">
        <div />
        <button
          type="button"
          aria-label="Move Up"
          className="pixel-btn-icon text-[11px] opacity-85"
          {...bindDir('up')}
        >
          ▲
        </button>
        <div />
        <button
          type="button"
          aria-label="Move Left"
          className="pixel-btn-icon text-[11px] opacity-85"
          {...bindDir('left')}
        >
          ◄
        </button>
        <div className="bg-[#1c1428]/60" />
        <button
          type="button"
          aria-label="Move Right"
          className="pixel-btn-icon text-[11px] opacity-85"
          {...bindDir('right')}
        >
          ►
        </button>
        <div />
        <button
          type="button"
          aria-label="Move Down"
          className="pixel-btn-icon text-[11px] opacity-85"
          {...bindDir('down')}
        >
          ▼
        </button>
        <div />
      </div>

      {/* Action Buttons */}
      <div className="flex items-end gap-3 pointer-events-auto pb-2">
        <button
          type="button"
          aria-label="Dash"
          onPointerDown={(e) => {
            e.preventDefault();
            onDash();
          }}
          className="pixel-btn-secondary w-14 h-14 text-[9px] opacity-90"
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
          className="pixel-btn w-16 h-16 text-[10px] opacity-90"
        >
          A
        </button>
      </div>
    </div>
  );
};
