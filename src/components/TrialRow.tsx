import React from 'react';
import type { ProgressionData } from '../game/progression';
import type { RunModifierId } from '../game/rules';
import { MAX_TRIAL, TRIAL_DEFS } from '../game/trials';

/** Harder levels, opened one by one with wins. */
export const TrialRow: React.FC<{
  progression: ProgressionData;
  modifier: RunModifierId;
  onSelect: (trial: number) => void;
}> = ({ progression, modifier, onSelect }) => {
  const { trialsOpen, selectedTrial } = progression;
  const usable = modifier === 'standard';
  const trial = usable ? selectedTrial : 0;
  const hint =
    trialsOpen === 0
      ? 'Win a run to open harder levels'
      : !usable
        ? 'Trials need the Standard modifier'
        : trial === 0
          ? 'Off. Each one adds to the ones before it'
          : `+${trial * 10}% SCORE`;
  return (
    <div className="flex flex-col w-full gap-1" data-testid="trials">
      <div className="flex items-center justify-between gap-2 text-ui-7 sm:text-ui-8 px-0.5">
        <span className="text-[#9ea2b8] tracking-wide whitespace-nowrap">
          TRIALS{trialsOpen > 0 && ` · ${trialsOpen}/${MAX_TRIAL}`}
        </span>
        <span className="text-[#d6cfe3] text-right">{hint}</span>
      </div>
      {trialsOpen > 0 && usable && (
        <>
          <div className="grid grid-cols-9 gap-1.5 w-full" role="radiogroup" aria-label="Trial">
            {Array.from({ length: MAX_TRIAL + 1 }, (_, level) => {
              const active = level === trial;
              const open = level <= trialsOpen;
              return (
                <button
                  key={level}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={level === 0 ? 'No trial' : `Trial ${level}: ${TRIAL_DEFS[level - 1].name}`}
                  data-trial={level}
                  disabled={!open}
                  onClick={() => onSelect(level)}
                  className={`py-1.5 text-ui-7 sm:text-ui-8 ${
                    active
                      ? 'cursor-pointer bg-[#4a1f2a] text-[#ff9a5c] shadow-[0_0_0_2px_#0d0814,0_0_0_3px_#ff7b3b]'
                      : open
                        ? 'cursor-pointer bg-[#1a1226]/92 text-[#d6cfe3] shadow-[0_0_0_1px_#463959] hover:bg-[#2a1d3b]'
                        : 'cursor-not-allowed bg-[#120c1c]/80 text-[#5b4a70]'
                  }`}
                >
                  {level === 0 ? 'OFF' : level}
                </button>
              );
            })}
          </div>
          {trial > 0 && (
            <p className="text-ui-7 text-[#d6cfe3] leading-relaxed px-0.5">
              {TRIAL_DEFS.slice(0, trial)
                .map((t) => t.desc)
                .join(' · ')}
            </p>
          )}
        </>
      )}
    </div>
  );
};
