import React from 'react';
import { getWeaponUnlockFeat, isWeaponUnlocked, ProgressionData } from '../game/progression';
import type { ClassId } from '../game/rules';
import { CLASS_WEAPONS, WEAPON_DEFS, WeaponId } from '../game/weapons';

/** The hero's two weapons, or how to earn the second one. */
export const WeaponRow: React.FC<{
  classId: ClassId;
  selected: WeaponId;
  progression: ProgressionData;
  onSelect: (id: WeaponId) => void;
}> = ({ classId, selected, progression, onSelect }) => (
  <div className="flex flex-col w-full gap-1">
    <span className="text-ui-7 sm:text-ui-8 text-[#9ea2b8] tracking-wide px-0.5">WEAPON</span>
    <div className="grid grid-cols-2 gap-2 w-full" role="radiogroup" aria-label="Weapon">
      {CLASS_WEAPONS[classId].map((id) => {
        const def = WEAPON_DEFS[id];
        const active = id === selected;
        const open = isWeaponUnlocked(progression, id);
        const feat = getWeaponUnlockFeat(id);
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            data-weapon={id}
            disabled={!open}
            onClick={() => onSelect(id)}
            className={`flex flex-col items-start text-left gap-1 px-2.5 py-2 ${
              active
                ? 'cursor-pointer bg-[#36254b] shadow-[0_0_0_2px_#0d0814,0_0_0_3px_#f7cf4f]'
                : open
                  ? 'cursor-pointer bg-[#1a1226]/92 shadow-[0_0_0_1px_#463959] hover:bg-[#2a1d3b]'
                  : 'cursor-not-allowed bg-[#120c1c]/92 shadow-[0_0_0_1px_#2e223d]'
            }`}
          >
            <span className={`text-ui-8 sm:text-ui-9 ${active ? 'text-[#f7cf4f]' : open ? 'text-[#f4eedc]' : 'text-[#9ea2b8]'}`}>
              {def.name}
              {!open && ' · LOCKED'}
            </span>
            <span className="text-ui-7 text-[#d6cfe3] leading-relaxed">
              {open ? def.desc : feat?.desc}
            </span>
          </button>
        );
      })}
    </div>
  </div>
);
