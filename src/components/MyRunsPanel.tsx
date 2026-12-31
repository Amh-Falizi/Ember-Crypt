import React from 'react';
import { RELIC_DEFS } from '../game/relics';
import { CLASS_DEFS, CLASS_ORDER, CURSE_DEFS, RUN_MODIFIER_DEFS, UPGRADE_POOL } from '../game/rules';
import { formatRunTime, RunLog, RunRecord } from '../game/runLog';
import { WEAPON_DEFS } from '../game/weapons';
import { PixelClassIcon, PixelUpgradeIcon } from './PixelIcons';

function describeEnd(run: RunRecord): string {
  if (run.result === 'left') return 'Gave up this run';
  if (run.result === 'won') return run.killer ? `Won, then slain by ${run.killer}` : 'Won the run';
  return run.killer ? `Slain by ${run.killer}` : 'Fell in the crypt';
}

function describeMode(run: RunRecord): string {
  return [
    ...(run.mode === 'coop' ? ['CO-OP'] : []),
    ...(run.daily ? ['DAILY'] : []),
    ...(run.modifier !== 'standard' ? [RUN_MODIFIER_DEFS[run.modifier].shortLabel] : []),
    ...(run.trial > 0 ? [`TRIAL ${run.trial}`] : []),
  ].join(' · ');
}

const RunDetails: React.FC<{ run: RunRecord }> = ({ run }) => {
  const upgrades = UPGRADE_POOL.filter((u) => run.upgrades[u.id]);
  return (
    <div className="flex flex-col gap-2 px-2.5 pb-2.5 text-ui-7 sm:text-ui-8 text-[#d6cfe3] leading-relaxed">
      <p className="tabular-nums">
        {WEAPON_DEFS[run.weapon].name} · LV {run.level} · {run.kills} KILLS · {run.score} SCORE
      </p>
      {upgrades.length > 0 ? (
        <div className="flex flex-wrap gap-x-3 gap-y-1.5">
          {upgrades.map((u) => (
            <span key={u.id} className="inline-flex items-center gap-1" style={{ color: u.accent }}>
              <PixelUpgradeIcon id={u.id} className="w-4 h-4" />
              {u.name}
              {(run.upgrades[u.id] ?? 0) > 1 && ` ×${run.upgrades[u.id]}`}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-[#9ea2b8]">No upgrades</p>
      )}
      {(run.curses.length > 0 || run.relics.length > 0) && (
        <p>
          {[...run.relics.map((id) => RELIC_DEFS[id].name), ...run.curses.map((id) => CURSE_DEFS[id].name)].join(' · ')}
        </p>
      )}
    </div>
  );
};

/** The last runs, and the best one with every hero. */
export const MyRunsPanel: React.FC<RunLog> = ({ runs, bestRuns }) => {
  const [openId, setOpenId] = React.useState<string | null>(runs[0]?.id ?? null);
  return (
    <div className="flex flex-col gap-3" data-testid="my-runs">
      <div className="grid grid-cols-4 gap-1.5" aria-label="Best run with each hero">
        {CLASS_ORDER.map((id) => {
          const best = bestRuns[id];
          return (
            <div
              key={id}
              className="flex flex-col items-center gap-1 px-1 py-2 bg-[#120c1c] text-center shadow-[inset_0_0_0_1px_#463959]"
            >
              <PixelClassIcon id={id} className={`w-5 h-5 ${best ? '' : 'opacity-35 grayscale'}`} />
              <span className="text-ui-7" style={{ color: CLASS_DEFS[id].accent }}>
                {CLASS_DEFS[id].name}
              </span>
              <span className="text-ui-7 text-[#f4eedc]">{best ? `WAVE ${best.wave}` : '—'}</span>
              <span className="text-ui-6 text-[#f7cf4f]">
                {best?.result === 'won' ? (best.trial > 0 ? `WON · T${best.trial}` : 'WON') : best ? 'BEST' : 'NO RUN'}
              </span>
            </div>
          );
        })}
      </div>

      {runs.length === 0 ? (
        <p className="py-4 text-center text-ui-8 text-[#9ea2b8]">Finish a run and it will be written down here</p>
      ) : (
        <ul className="max-h-[45vh] short:max-h-none overflow-y-auto divide-y divide-[#463959]/40">
          {runs.map((run) => {
            const open = run.id === openId;
            const mode = describeMode(run);
            return (
              <li key={run.id} className={open ? 'bg-[#1c1428]' : ''}>
                <button
                  type="button"
                  data-run={run.id}
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? null : run.id)}
                  className="w-full flex items-center gap-2.5 px-2 py-2 text-left cursor-pointer hover:bg-[#2a1d3b]"
                >
                  <PixelClassIcon id={run.classId} className="w-5 h-5 shrink-0" />
                  <span className="flex-1 min-w-0 flex flex-col gap-1">
                    <span className={`text-ui-8 leading-snug ${run.result === 'won' ? 'text-[#f7cf4f]' : 'text-[#f4eedc]'}`}>
                      {describeEnd(run)}
                    </span>
                    <span className="text-ui-6 sm:text-ui-7 text-[#9ea2b8] leading-snug">
                      {[new Date(run.endedAt).toLocaleDateString(), ...(mode ? [mode] : [])].join(' · ')}
                    </span>
                  </span>
                  <span className="shrink-0 flex flex-col items-end gap-1 tabular-nums">
                    <span className="text-ui-8 text-[#d6cfe3]">WAVE {run.wave}</span>
                    <span className="text-ui-6 sm:text-ui-7 text-[#9ea2b8]">{formatRunTime(run.seconds)}</span>
                  </span>
                </button>
                {open && <RunDetails run={run} />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
