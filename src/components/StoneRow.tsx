import React from 'react';
import { BossKind } from '../game/rules';
import { EMBER_STONES } from '../game/story';
import { PixelStone } from './PixelIcons';

/** The five Ember stones, lit for every warden beaten so far. */
export const StoneRow: React.FC<{
  defeatedBosses: readonly BossKind[] | undefined;
  className?: string;
  stoneClassName?: string;
}> = ({ defeatedBosses, className = '', stoneClassName = 'w-4 h-5' }) => {
  const lit = EMBER_STONES.filter((s) => defeatedBosses?.includes(s.warden));
  return (
    <div
      className={`flex items-center justify-center gap-2 ${className}`}
      role="img"
      aria-label={`Ember stones: ${lit.length} of ${EMBER_STONES.length}`}
      data-testid="stone-row"
      data-lit={lit.length}
    >
      {EMBER_STONES.map((s) => (
        <PixelStone key={s.warden} color={s.color} lit={lit.includes(s)} className={stoneClassName} />
      ))}
    </div>
  );
};
