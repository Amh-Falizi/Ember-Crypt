import type { WeaponId } from '../game/weapons';
import { MyRunsPanel } from './MyRunsPanel';
import { TrialRow } from './TrialRow';
import { WeaponRow } from './WeaponRow';
import React from 'react';
import { HudSnapshot } from '../game/engine';
import { describeUpgrade, SPECIAL_DEFS } from '../game/specials';
import {
  ActivePowerUp,
  CLASS_DEFS,
  getHeroDef,
  CLASS_ORDER,
  ClassId,
  computeDerivedCombat,
  CURSE_DEFS,
  CurseId,
  LocalScoreEntry,
  MAX_INITIALS_LEN,
  qualifiesForHighScores,
  RUN_MODIFIER_DEFS,
  applyModifierMaxHp,
  RUN_MODIFIER_ORDER,
  RunModifierId,
  sanitizeInitials,
  UPGRADE_POOL,
  UpgradeId,
  HERO_WALK_SPEED,
} from '../game/rules';
import { MAX_RELICS, RELIC_DEFS, RelicId } from '../game/relics';
import {
  FEAT_DEFS,
  getClassUnlockFeat,
  getDailyScoresForDate,
  getUnlockedStartingUpgrades,
  getUpgradeSynergies,
  isClassUnlocked,
  ProgressionData,
  getChosenWeapon,
} from '../game/progression';
import { CLASS_STORY } from '../game/story';
import { HeroPreviewCanvas } from './HeroPreviewCanvas';
import { StoneRow } from './StoneRow';
import { PWAInstallButton } from './PWAStatus';
import {
  EmberCryptLogo,
  PixelClassIcon,
  PixelCoin,
  PixelHeart,
  PixelSkull,
  PixelUpgradeIcon,
} from './PixelIcons';
import {
  ConnectedPadInfo,
  getSoloKeyHelp,
  KeyBindings,
  LocalControlSettings,
  LocalRosterSlot,
} from '../game/localInput';
import { LocalCoopLobbyPanel } from './LocalCoopPanel';

const ClassSelectorRow: React.FC<{
  selected: ClassId;
  progression: ProgressionData;
  onSelect: (id: ClassId) => void;
  modifier: RunModifierId;
  compact?: boolean;
}> = ({ selected, progression, onSelect, modifier, compact = false }) => (
  <div
    className={`grid grid-cols-4 w-full ${compact ? 'gap-1.5' : 'gap-2 sm:gap-2.5'}`}
    role="radiogroup"
    aria-label="Choose character class"
  >
    {CLASS_ORDER.map((id) => {
      const def = CLASS_DEFS[id];
      const active = selected === id;
      const unlockFeat = isClassUnlocked(progression, id) ? null : getClassUnlockFeat(id);
      const maxHp = applyModifierMaxHp(def.maxHp, modifier);
      const fullSlots = Math.ceil(maxHp / 2);
      return (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={active}
          data-class={id}
          disabled={unlockFeat !== null}
          onClick={() => onSelect(id)}
          className={`flex flex-col items-center text-center transition-transform ${
            unlockFeat ? 'cursor-not-allowed' : 'cursor-pointer'
          } ${
            compact ? 'px-1.5 py-2 gap-1' : 'px-2 py-2.5 sm:px-3 sm:py-3 gap-1.5'
          } ${
            active
              ? 'bg-[#36254b] -translate-y-0.5 shadow-[0_0_0_2px_#0d0814,0_0_0_4px_#f7cf4f,inset_0_2px_0_0_#ffe380]'
              : unlockFeat
                ? 'bg-[#120c1c]/92 shadow-[0_0_0_2px_#0d0814,0_0_0_3px_#2e223d]'
                : 'bg-[#1c1428]/92 shadow-[0_0_0_2px_#0d0814,0_0_0_3px_#463959] hover:bg-[#2a1d3b]'
          }`}
        >
          <div className="flex items-center justify-center gap-1">
            {active && <span className="text-ui-7 text-[#f7cf4f]" aria-hidden="true">▸</span>}
            <PixelClassIcon
              id={id}
              className={`${compact ? 'w-5 h-5' : 'w-6 h-6 sm:w-7 sm:h-7'} ${unlockFeat ? 'opacity-35 grayscale' : ''}`}
            />
          </div>
          <span
            className={`${compact ? 'text-ui-7' : 'text-ui-8 sm:text-ui-9'} pixel-text-shadow leading-none`}
            style={{ color: active ? '#f7cf4f' : unlockFeat ? '#9ea2b8' : def.accent }}
          >
            {def.name}
          </span>
          {unlockFeat ? (
            <span className="text-ui-6 sm:text-ui-7 text-[#d6cfe3] leading-relaxed">
              LOCKED · {unlockFeat.desc.replace(/\.$/, '')}
              {unlockFeat.id === 'slayer_100' && ` (${progression.totalKills}/100)`}
            </span>
          ) : (<>
          {!compact && (
            <span className="max-sm:hidden text-ui-6 sm:text-ui-7 text-[#d6cfe3] leading-none">
              {getHeroDef(id, getChosenWeapon(progression, id)).weapon}
            </span>
          )}
          <div className="flex items-center gap-0.5 mt-0.5" aria-label={`${maxHp / 2} hearts`}>
            {Array.from({ length: fullSlots }).map((_, i) => {
              const rem = maxHp - i * 2;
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
          </>)}
        </button>
      );
    })}
  </div>
);

const StartingUpgradeRow: React.FC<{
  progression: ProgressionData;
  onSelect: (id: UpgradeId | null) => void;
}> = ({ progression, onSelect }) => {
  const unlocked = getUnlockedStartingUpgrades(progression);
  const total = FEAT_DEFS.filter((f) => f.reward.kind === 'upgrade').length;
  const selected = UPGRADE_POOL.find((u) => u.id === progression.startingUpgrade);
  return (
    <div className="flex flex-col w-full gap-1">
      <div className="flex items-center justify-between gap-2 text-ui-7 sm:text-ui-8 px-0.5">
        <span className="text-[#9ea2b8] tracking-wide whitespace-nowrap">
          STARTING UPGRADE · {unlocked.length}/{total}
        </span>
        <span className="text-[#d6cfe3] truncate text-right">
          {unlocked.length === 0 ? 'Earn feats to unlock these' : selected?.desc ?? 'Pick one to begin with'}
        </span>
      </div>
      {unlocked.length > 0 && (
        <div className="flex flex-wrap gap-1.5 w-full" role="radiogroup" aria-label="Starting upgrade">
          {[null, ...unlocked].map((id) => {
            const def = UPGRADE_POOL.find((u) => u.id === id);
            const active = progression.startingUpgrade === id;
            return (
              <button
                key={id ?? 'none'}
                type="button"
                role="radio"
                aria-checked={active}
                data-starting-upgrade={id ?? 'none'}
                title={def?.desc}
                onClick={() => onSelect(id)}
                className={`px-2 py-1.5 text-ui-7 cursor-pointer transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#36254b] shadow-[0_0_0_2px_#0d0814,0_0_0_3px_#f7cf4f]'
                    : 'bg-[#1a1226]/92 text-[#9ea2b8] shadow-[0_0_0_1px_#463959] hover:bg-[#2a1d3b] hover:text-[#f4eedc]'
                }`}
                style={active ? { color: def?.accent ?? '#f4eedc' } : undefined}
              >
                {def?.name ?? 'NONE'}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const RunModifierRow: React.FC<{
  selected: RunModifierId;
  onSelect: (id: RunModifierId) => void;
  compact?: boolean;
}> = ({ selected, onSelect, compact = false }) => {
  const activeDef = RUN_MODIFIER_DEFS[selected];
  return (
    <div className={`flex flex-col w-full ${compact ? 'gap-1' : 'gap-1.5'}`}>
      <div className="flex items-center justify-between gap-2 text-ui-7 sm:text-ui-8 px-0.5">
        <span className="text-[#9ea2b8] tracking-wide">
          MODIFIER · <strong className="font-normal" style={{ color: activeDef.accent }}>{activeDef.name}</strong>
        </span>
        <span className="text-[#d6cfe3] sm:truncate text-right">
          {activeDef.desc}
          {activeDef.scoreMult !== 1 ? ` · ${activeDef.scoreMult.toFixed(2).replace(/\.?0+$/, '')}× SCORE` : ''}
        </span>
      </div>
      <div
        className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 w-full"
        role="radiogroup"
        aria-label="Run modifier"
      >
        {RUN_MODIFIER_ORDER.map((id) => {
          const def = RUN_MODIFIER_DEFS[id];
          const active = selected === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              data-modifier={id}
              title={`${def.name}: ${def.desc}`}
              onClick={() => onSelect(id)}
              className={`px-1.5 cursor-pointer transition-colors whitespace-nowrap truncate ${
                compact ? 'py-1.5 text-ui-7' : 'py-2 text-ui-7 sm:text-ui-8'
              } ${
                active
                  ? 'bg-[#36254b] shadow-[0_0_0_2px_#0d0814,0_0_0_3px_#f7cf4f]'
                  : 'bg-[#1a1226]/92 text-[#9ea2b8] shadow-[0_0_0_1px_#463959] hover:bg-[#2a1d3b] hover:text-[#f4eedc]'
              }`}
              style={active ? { color: def.accent } : undefined}
            >
              {def.shortLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
};

type ScoreBoardTab = RunModifierId | 'daily';

interface ModifierHighScoreBoardProps {
  highScoresByModifier: Record<RunModifierId, LocalScoreEntry[]>;
  fallbackScores?: LocalScoreEntry[];
  dailyScores?: LocalScoreEntry[];
  dailyLabel?: string;
  activeTab: ScoreBoardTab;
  onChangeTab: (tab: ScoreBoardTab) => void;
  savedRunId?: string | null;
  justSaved?: boolean;
  maxHeightClass?: string;
}

const ModifierHighScoreBoard: React.FC<ModifierHighScoreBoardProps> = ({
  highScoresByModifier,
  fallbackScores = [],
  dailyScores = [],
  dailyLabel,
  activeTab,
  onChangeTab,
  savedRunId = null,
  justSaved = false,
  maxHeightClass = 'max-h-[30vh] sm:max-h-[195px]',
}) => {
  const isDaily = activeTab === 'daily';
  const list = isDaily
    ? dailyScores
    : highScoresByModifier?.[activeTab] ?? (activeTab === 'standard' ? fallbackScores : []);
  const headerName = isDaily
    ? dailyLabel ? `DAILY ${dailyLabel}` : 'DAILY SEED'
    : RUN_MODIFIER_DEFS[activeTab].name;
  const headerAccent = isDaily ? '#38b6d6' : RUN_MODIFIER_DEFS[activeTab].accent;
  const emptyLabel = isDaily ? 'DAILY' : RUN_MODIFIER_DEFS[activeTab].shortLabel;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-ui-7 sm:text-ui-8 text-[#d6cfe3] pixel-text-shadow px-1">
        <span>
          HIGH SCORES · <span style={{ color: headerAccent }}>{headerName}</span>
        </span>
        {justSaved && savedRunId && list.some((entry) => entry.id === savedRunId) && (
          <span className="text-[#f7cf4f]">SAVED</span>
        )}
      </div>

      <div
        className="grid grid-cols-4 sm:grid-cols-8 gap-1"
        role="tablist"
        aria-label="High score modifier mode"
      >
        {RUN_MODIFIER_ORDER.map((id) => {
          const def = RUN_MODIFIER_DEFS[id];
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              data-score-tab={id}
              onClick={() => onChangeTab(id)}
              className={`py-1 text-ui-6 sm:text-ui-7 cursor-pointer whitespace-nowrap truncate transition-colors ${
                active
                  ? 'bg-[#36254b] shadow-[inset_0_-2px_0_0_#f7cf4f]'
                  : 'bg-[#120c1c]/85 text-[#9ea2b8] hover:text-[#f4eedc]'
              }`}
              style={active ? { color: def.accent } : undefined}
            >
              {def.shortLabel}
            </button>
          );
        })}
        <button
          type="button"
          role="tab"
          aria-selected={isDaily}
          data-score-tab="daily"
          onClick={() => onChangeTab('daily')}
          className={`py-1 text-ui-6 sm:text-ui-7 cursor-pointer whitespace-nowrap truncate transition-colors ${
            isDaily
              ? 'bg-[#36254b] text-[#38b6d6] shadow-[inset_0_-2px_0_0_#38b6d6]'
              : 'bg-[#120c1c]/85 text-[#9ea2b8] hover:text-[#38b6d6]'
          }`}
        >
          DAILY
        </button>
      </div>

      <div className="grid grid-cols-[2rem_1fr_4.5rem_3rem_4.5rem] gap-1 px-2 py-1 text-ui-6 sm:text-ui-7 text-[#9ea2b8] pixel-text-shadow border-b border-[#463959]/60">
        <span>#</span>
        <span>NAME</span>
        <span>CLASS</span>
        <span className="text-right">WV</span>
        <span className="text-right">SCORE</span>
      </div>

      {list.length === 0 ? (
        <div className="py-4 text-center text-ui-8 text-[#9ea2b8] pixel-text-shadow">
          NO {emptyLabel} SCORES YET
        </div>
      ) : (
        <div className={`${maxHeightClass} overflow-y-auto tabular-nums divide-y divide-[#463959]/30`}>
          {list.map((entry, idx) => {
            const isCurrent = Boolean(savedRunId && entry.id === savedRunId);
            const classDef = CLASS_DEFS[entry.classId];
            return (
              <div
                key={entry.id}
                className={`grid grid-cols-[2rem_1fr_4.5rem_3rem_4.5rem] items-center gap-1 px-2 py-1 text-ui-7 sm:text-ui-8 pixel-text-shadow ${
                  isCurrent
                    ? 'text-[#f7cf4f] shadow-[inset_2px_0_0_0_#f7cf4f]'
                    : 'text-[#f4eedc]'
                }`}
              >
                <span className={idx < 3 ? 'text-[#f7cf4f]' : 'text-[#9ea2b8]'}>
                  {idx + 1}.
                </span>
                <span className="truncate flex items-center gap-1.5">
                  <span className="tracking-wider">{entry.initials}</span>
                  {entry.mode === 'coop' && (
                    <span className="text-ui-6 text-[#38b6d6]">CO</span>
                  )}
                </span>
                <span
                  className="truncate text-ui-6 sm:text-ui-7"
                  style={{ color: isCurrent ? '#f7cf4f' : classDef.accent }}
                >
                  {classDef.name}
                </span>
                <span className="text-right text-[#d6cfe3]">{entry.wave}</span>
                <span className="text-right text-[#f7cf4f]">{entry.score}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface HighScoresModalProps {
  hud: HudSnapshot;
  onClose: () => void;
}

export const HighScoresModal: React.FC<HighScoresModalProps> = ({ hud, onClose }) => {
  const [tab, setTab] = React.useState<ScoreBoardTab>(
    hud.activeDailyDateKey ? 'daily' : hud.activeModifier ?? 'standard'
  );

  const [page, setPage] = React.useState<'scores' | 'runs'>('scores');

  return (
    <div
      className="fixed inset-0 sm:absolute flex items-center justify-center p-3 sm:p-5 bg-[#0d0814]/72 pointer-events-auto z-40 sm:z-30"
      role="dialog"
      aria-modal="true"
      aria-label="High Scores"
    >
      <div className="pixel-panel-gold w-full max-w-lg max-h-full overflow-y-auto p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Scores or runs">
            {(['scores', 'runs'] as const).map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={page === id}
                data-page={id}
                onClick={() => setPage(id)}
                className={`px-3 py-1.5 text-ui-9 sm:text-ui-11 cursor-pointer whitespace-nowrap ${
                  page === id
                    ? 'bg-[#36254b] text-[#f7cf4f] shadow-[inset_0_-2px_0_0_#f7cf4f]'
                    : 'bg-[#120c1c]/85 text-[#9ea2b8] hover:text-[#f4eedc]'
                }`}
              >
                {id === 'scores' ? 'HIGH SCORES' : 'MY RUNS'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn-secondary px-3 py-1.5 text-ui-8 sm:text-ui-9"
          >
            Close
          </button>
        </div>
        {page === 'runs' ? (
          <MyRunsPanel runs={hud.progression?.runs ?? []} bestRuns={hud.progression?.bestRuns ?? {}} />
        ) : (
          <ModifierHighScoreBoard
            highScoresByModifier={hud.highScoresByModifier}
            fallbackScores={hud.highScores}
            dailyScores={getDailyScoresForDate(
              hud.progression,
              hud.activeDailyDateKey ?? hud.dailyConfig?.dateKey
            )}
            dailyLabel={hud.activeDailyDateKey ?? hud.dailyConfig?.dateKey}
            activeTab={tab}
            onChangeTab={setTab}
            maxHeightClass="max-h-[45vh]"
          />
        )}
      </div>
    </div>
  );
};

interface TitleOverlayProps {
  hud: HudSnapshot;
  onPlay: () => void;
  onResumeRun?: () => void;
  soloKeys: KeyBindings;
  onResumeCoop?: () => void;
  onStartDaily?: () => void;
  onOpenCodex?: () => void;
  onOpenCoop: () => void;
  onOpenScores: () => void;
  onOpenOptions: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  hud,
  onPlay,
  soloKeys,
  onResumeRun,
  onResumeCoop,
  onStartDaily,
  onOpenCodex,
  onOpenCoop,
  onOpenScores,
  onOpenOptions,
}) => {
  const modList = hud.highScoresByModifier?.[hud.activeModifier] ?? hud.highScores;
  const modTop = modList[0]?.score ?? (hud.activeModifier === 'standard' ? hud.highScore : 0);
  const featCount = hud.progression?.unlockedFeats.length ?? 0;
  const savedRun = hud.savedSoloRun ?? null;
  const savedCoop = hud.savedCoopRun ?? null;
  const keyHelp = getSoloKeyHelp(soloKeys);
  const dailyConfig = hud.dailyConfig ?? null;

  return (
    <div className="fit-short fixed inset-0 sm:absolute flex flex-col items-center justify-between py-6 px-4 sm:py-7 bg-gradient-to-b from-[#0d0814]/65 via-[#0d0814]/15 to-[#0d0814]/82 sm:from-[#0d0814]/52 sm:via-transparent sm:to-[#0d0814]/72 pointer-events-auto">
      {/* Top record readout */}
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-ui-9 sm:text-xs text-[#f4eedc]/95 pixel-text-shadow tabular-nums">
        <span>BEST WAVE {hud.bestWave > 0 ? hud.bestWave : '—'}</span>
        <span aria-hidden="true" className="text-[#9ea2b8]">
          ·
        </span>
        <span className="text-[#f7cf4f]">HIGH {modTop}</span>
        <span aria-hidden="true" className="text-[#9ea2b8]">
          ·
        </span>
        <button
          type="button"
          onClick={onOpenScores}
          className="text-ui-8 sm:text-ui-10 text-[#38b6d6] hover:text-[#f7cf4f] underline underline-offset-2 cursor-pointer"
        >
          SCORES
        </button>
        {onOpenCodex && (
          <>
            <span aria-hidden="true" className="text-[#9ea2b8]">
              ·
            </span>
            <button
              type="button"
              data-open-codex="true"
              onClick={onOpenCodex}
              className="text-ui-8 sm:text-ui-10 text-[#6de058] hover:text-[#f7cf4f] underline underline-offset-2 cursor-pointer"
            >
              CODEX {featCount}/{FEAT_DEFS.length}
            </button>
          </>
        )}
        <PWAInstallButton compact className="ml-0.5" />
      </div>

      {/* Centerpiece Logo & Primary Actions floating over the crypt entrance */}
      <div className="flex flex-col items-center gap-4 sm:gap-5 max-w-2xl w-full -mt-1">
        <div className="flex flex-col items-center gap-2.5">
          <EmberCryptLogo className="w-[260px] sm:w-[400px] h-auto" />
          <StoneRow defeatedBosses={hud.progression?.defeatedBosses} />
        </div>

        {(savedRun || savedCoop) && (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3">
            {savedRun && onResumeRun && (
              <button
                type="button"
                data-resume="true"
                onClick={onResumeRun}
                className="pixel-btn px-7 py-2.5 text-ui-10 sm:text-xs tracking-wider uppercase whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f7cf4f]"
              >
                Resume · Wv {savedRun.wave} {CLASS_DEFS[savedRun.classId].name}
              </button>
            )}
            {savedCoop && onResumeCoop && (
              <button
                type="button"
                data-resume-coop="true"
                onClick={onResumeCoop}
                className="pixel-btn px-7 py-2.5 text-ui-10 sm:text-xs tracking-wider uppercase whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f7cf4f]"
              >
                Resume Co-op · Wv {savedCoop.run.wave}
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 sm:flex sm:flex-nowrap items-center justify-center gap-2.5 sm:gap-3 w-full max-w-xs sm:max-w-none">
          <button
            type="button"
            data-start="true"
            onClick={onPlay}
            className={`${savedRun ? 'pixel-btn-crimson focus-visible:outline-[#e06377]' : 'pixel-btn focus-visible:outline-[#f7cf4f]'} px-5 sm:px-7 py-3 text-ui-11 sm:text-sm tracking-wider uppercase whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4`}
          >
            {savedRun ? 'New Run' : 'Play'}
          </button>

          {onStartDaily && (
            <button
              type="button"
              data-daily="true"
              onClick={onStartDaily}
              title={
                dailyConfig
                  ? `Daily Seed ${dailyConfig.label} · ${CLASS_DEFS[dailyConfig.featuredClass].name}`
                  : 'Start Daily Seed Run'
              }
              className="pixel-btn-cyan px-4 sm:px-5 py-3 text-ui-11 sm:text-sm tracking-wider uppercase whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#58d1ee]"
            >
              Daily
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCoop}
            title="Local Couch Co-op"
            className="pixel-btn-green px-4 sm:px-6 py-3 text-ui-11 sm:text-sm tracking-wider uppercase whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#72e088]"
          >
            Co-op
          </button>

          <button
            type="button"
            onClick={onOpenOptions}
            className="pixel-btn-secondary px-4 sm:px-5 py-3 text-ui-11 sm:text-sm tracking-wider uppercase whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f7cf4f]"
          >
            Options
          </button>
        </div>

        <div className="flex flex-col items-center gap-1">
          <p className="hidden sm:block short:hidden text-ui-10 text-[#f7cf4f] pixel-text-shadow animate-pixel-blink text-center">
            PRESS ENTER TO PLAY
          </p>
          {dailyConfig && (
            <p className="text-ui-7 text-[#9ea2b8] pixel-text-shadow text-center tabular-nums">
              DAILY SEED · {dailyConfig.label} ·{' '}
              <span style={{ color: CLASS_DEFS[dailyConfig.featuredClass].accent }}>
                {CLASS_DEFS[dailyConfig.featuredClass].name}
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Single flat borderless control hint line */}
      <div className="hidden sm:block short:hidden text-ui-9 text-[#d6cfe3] pixel-text-shadow text-center leading-relaxed tracking-wide">
        {keyHelp.move} MOVE · {keyHelp.attack} ATTACK · {keyHelp.dash} DASH · {keyHelp.aim.split('/')[0]} AIM · {keyHelp.special.split('/')[0]} SPECIAL · ESC PAUSE ·
        M/N SOUND
      </div>
      <div className="sm:hidden text-ui-7 text-[#9ea2b8] pixel-text-shadow text-center tracking-wide">
        TOUCH CONTROLS ENABLE IN RUN
      </div>
    </div>
  );
};

interface ClassSelectModalProps {
  selectedClass: ClassId;
  activeModifier: RunModifierId;
  progression: ProgressionData;
  onSelectClass: (id: ClassId) => void;
  onSelectStartingUpgrade: (id: UpgradeId | null) => void;
  onSelectWeapon: (id: WeaponId) => void;
  onSelectTrial: (trial: number) => void;
  onSelectModifier: (id: RunModifierId) => void;
  onStartRun: () => void;
  onBack: () => void;
}

export const ClassSelectModal: React.FC<ClassSelectModalProps> = ({
  selectedClass,
  activeModifier,
  progression,
  onSelectClass,
  onSelectStartingUpgrade,
  onSelectWeapon,
  onSelectTrial,
  onSelectModifier,
  onStartRun,
  onBack,
}) => {
  const weapon = getChosenWeapon(progression, selectedClass);
  const def = getHeroDef(selectedClass, weapon);
  const maxHp = applyModifierMaxHp(def.maxHp, activeModifier);
  const fullSlots = Math.ceil(maxHp / 2);
  const speedPct = Math.round(def.speedMult * 100);
  const atkLabel = def.attackStyle === 'melee' ? 'MELEE' : 'RANGED';

  return (
    <div
      className="fixed inset-0 z-40 sm:absolute sm:z-auto flex items-center justify-center p-3 sm:p-5 bg-[#0d0814]/56 pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Choose Hero Class"
    >
      <div className="pixel-panel-gold w-full max-w-2xl max-h-full overflow-y-auto p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4 short:sticky short:-top-5 short:z-10 short:-mt-2 short:py-2 short:bg-[#1a1226]">
          <h2 className="mr-auto text-xs sm:text-base text-[#f7cf4f] pixel-text-shadow">
            CHOOSE HERO
          </h2>
          <div className="hidden short:block shrink-0">
            <button
              type="button"
              onClick={onStartRun}
              className="pixel-btn px-5 py-2 text-ui-10 uppercase whitespace-nowrap"
            >
              Start Run
            </button>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="pixel-btn-secondary px-3 py-2 text-ui-9 sm:text-ui-10 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38b6d6]"
          >
            Back
          </button>
        </div>

        {/* Live Animated Hero Spotlight + Unboxed Stat Readout */}
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 px-2 py-1">
          <div className="w-24 h-24 shrink-0 flex items-center justify-center bg-[#120c1c] shadow-[inset_0_0_0_2px_#463959]">
            <HeroPreviewCanvas classId={selectedClass} weapon={weapon} className="w-24 h-24" />
          </div>

          <div className="flex-1 flex flex-col items-center sm:items-start gap-2.5 text-center sm:text-left min-w-0">
            <div className="flex flex-col gap-1">
              <span
                className="text-sm sm:text-lg pixel-text-shadow leading-none"
                style={{ color: def.accent }}
              >
                {def.name}
              </span>
              <span className="text-ui-8 sm:text-ui-9 text-[#d6cfe3] tracking-wide">
                {def.weapon} · {def.role} · {atkLabel}
              </span>
            </div>

            <div className="flex items-center gap-1" aria-label={`${maxHp / 2} starting hearts`}>
              {Array.from({ length: fullSlots }).map((_, i) => {
                const rem = maxHp - i * 2;
                const heartState = rem >= 2 ? 'full' : rem === 1 ? 'half' : 'empty';
                return (
                  <PixelHeart
                    key={i}
                    state={heartState}
                    className="w-4 h-4 sm:w-5 sm:h-5"
                  />
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-ui-8 sm:text-ui-9 text-[#9ea2b8] tabular-nums">
              <span>
                DMG <strong className="text-[#f4eedc] font-normal">{def.baseDamage}</strong>
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-[#463959]">
                ·
              </span>
              <span>
                SPD <strong className="text-[#f4eedc] font-normal">{speedPct}%</strong>
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-[#463959]">
                ·
              </span>
              <span>
                CD <strong className="text-[#f4eedc] font-normal">{def.attackCooldown.toFixed(2)}s</strong>
              </span>
            </div>
            <p className="text-ui-7 sm:text-ui-8 text-[#d6cfe3] leading-relaxed" data-testid="class-special">
              SPECIAL · <span style={{ color: SPECIAL_DEFS[selectedClass].accent }}>{SPECIAL_DEFS[selectedClass].name}</span>
              {' '}{SPECIAL_DEFS[selectedClass].desc}
            </p>
          </div>
        </div>

        {/* 4-Class Selection Strip */}
        <ClassSelectorRow
          selected={selectedClass}
          progression={progression}
          onSelect={onSelectClass}
          modifier={activeModifier}
        />

        <WeaponRow classId={selectedClass} selected={weapon} progression={progression} onSelect={onSelectWeapon} />

        <StartingUpgradeRow progression={progression} onSelect={onSelectStartingUpgrade} />

        {/* Run Modifier Selector */}
        <RunModifierRow selected={activeModifier} onSelect={onSelectModifier} compact />

        <TrialRow progression={progression} modifier={activeModifier} onSelect={onSelectTrial} />

        {/* Start Action & Quiet Control Hint, kept in view when the panel scrolls */}
        <div className="short:hidden sticky -bottom-4 sm:-bottom-5 -mb-4 sm:-mb-5 pb-4 pt-2 bg-[#1a1226] flex flex-col items-center gap-2">
          <button
            type="button"
            data-start="true"
            onClick={onStartRun}
            className="pixel-btn w-full sm:w-64 py-3.5 text-xs sm:text-sm tracking-wider uppercase whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f7cf4f]"
          >
            Start Run
          </button>
          <p className="pointer-coarse:hidden text-ui-7 sm:text-ui-8 text-[#9ea2b8] text-center">
            ARROWS SELECT · ENTER START · ESC BACK
          </p>
        </div>
      </div>
    </div>
  );
};

interface CoopLobbyModalProps {
  hud: HudSnapshot;
  localRoster: LocalRosterSlot[];
  controlSettings: LocalControlSettings;
  connectedPads: ConnectedPadInfo[];
  controlsOpen?: boolean;
  onChangeLocalRoster: (next: LocalRosterSlot[]) => void;
  onOpenControls: () => void;
  onMenuSound?: () => void;
  onStartLocal: () => void;
  onResumeSaved: () => void;
  onSelectTrial: (trial: number) => void;
  onSelectModifier: (id: RunModifierId) => void;
  onClose: () => void;
}

export const CoopLobbyModal: React.FC<CoopLobbyModalProps> = ({
  hud,
  localRoster,
  controlSettings,
  connectedPads,
  controlsOpen = false,
  onChangeLocalRoster,
  onOpenControls,
  onMenuSound,
  onStartLocal,
  onResumeSaved,
  onSelectTrial,
  onSelectModifier,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 flex flex-col justify-between p-4 sm:p-6 lg:p-8 bg-[#0d0814]/90 pointer-events-auto z-40 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Local Co-op Lobby"
    >
      {/* Top Bar: Title on left, Controls + Back on right */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#2e223d]">
        <div className="flex items-center gap-3 sm:gap-5">
          <h2 className="text-sm sm:text-lg text-[#f7cf4f] pixel-text-shadow whitespace-nowrap">
            LOCAL CO-OP
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenControls}
            className="pixel-btn-secondary px-4 py-2 text-ui-9 sm:text-ui-10 whitespace-nowrap shrink-0"
          >
            Controls
          </button>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn-secondary px-4 py-2 text-ui-9 sm:text-ui-10 whitespace-nowrap shrink-0"
          >
            Back
          </button>
        </div>
      </div>

      {/* Run Modifier strip for local couch co-op */}
      <div className="pt-3 max-w-2xl w-full mx-auto">
        <RunModifierRow
          selected={hud.activeModifier}
          onSelect={onSelectModifier}
          compact
        />
        {hud.progression && (
          <div className="pt-2">
            <TrialRow progression={hud.progression} modifier={hud.activeModifier} onSelect={onSelectTrial} />
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col pt-5 min-h-0">
        <LocalCoopLobbyPanel
          progression={hud.progression}
          roster={localRoster}
          controlSettings={controlSettings}
          connectedPads={connectedPads}
          controlsOpen={controlsOpen}
          onChangeRoster={onChangeLocalRoster}
          onMenuSound={onMenuSound}
          onStart={onStartLocal}
          savedRun={hud.savedCoopRun}
          onResume={onResumeSaved}
        />
      </div>
    </div>
  );
};

interface UpgradeModalProps {
  hud: HudSnapshot;
  isCoop?: boolean;
  isHost?: boolean;
  onSelect: (index: number) => void;
  onHover: (index: number) => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  hud,
  isCoop = false,
  isHost = true,
  onSelect,
  onHover,
}) => {
  const canPick = !isCoop || isHost;
  return (
    <div
      className="fit-short absolute inset-0 flex items-center justify-center p-4 short:p-2 bg-[#0d0814]/72 pointer-events-auto"
      role="dialog"
      data-pad-keys
      aria-modal="true"
      aria-label="Level Up Upgrades"
    >
      <div className="pixel-panel-gold w-full max-w-2xl sm:max-h-full overflow-y-auto p-5 sm:p-6 short:p-3 flex flex-col items-center gap-5 short:gap-3">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="text-ui-10 text-[#38b6d6] tracking-widest">
            {hud.upgradeGift ?? `LEVEL ${hud.level}`}
          </span>
          <h2 className="text-base sm:text-lg text-[#f7cf4f] pixel-text-shadow">
            {canPick ? 'CHOOSE AN UPGRADE' : 'HOST CHOOSES AN UPGRADE'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 w-full">
          {hud.upgradeChoices.map((u, idx) => {
            const selected = canPick && idx === hud.selectedUpgradeIndex;
            const currentLvl = hud.activeUpgrades[u.id] ?? 0;
            return (
              <button
                key={u.id}
                type="button"
                disabled={!canPick}
                onMouseEnter={() => {
                  if (canPick) onHover(idx);
                }}
                onClick={() => {
                  if (canPick) onSelect(idx);
                }}
                className={`flex flex-col items-center text-center p-4 gap-3 transition-transform ${
                  canPick ? 'cursor-pointer' : 'cursor-default opacity-80'
                } ${
                  selected
                    ? 'bg-[#36254b] -translate-y-1 shadow-[0_0_0_2px_#0d0814,0_0_0_4px_#f7cf4f,inset_0_2px_0_0_#ffe380]'
                    : `bg-[#1c1428] shadow-[0_0_0_2px_#0d0814,0_0_0_3px_#463959] ${canPick ? 'hover:bg-[#2a1d3b]' : ''}`
                }`}
              >
                <div className="flex items-center justify-between w-full text-ui-9 text-[#9ea2b8]">
                  <span className="text-[#f7cf4f]">[{idx + 1}]</span>
                  <span>LV {currentLvl + 1}</span>
                </div>

                <div className="my-1">
                  <PixelUpgradeIcon id={u.id} className="w-9 h-9" />
                </div>

                <div
                  className="text-ui-10 leading-snug pixel-text-shadow"
                  style={{ color: u.accent }}
                >
                  {u.name}
                </div>

                <div className="text-ui-8 leading-relaxed text-[#f4eedc]/85">
                  {isCoop ? u.desc : describeUpgrade(u, hud.selectedClass)}
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-ui-9 text-[#9ea2b8] text-center">
          {canPick ? 'PRESS 1, 2, 3 OR ARROWS + ENTER' : 'WAITING FOR HOST TO PICK'}
        </p>
      </div>
    </div>
  );
};

interface PauseModalProps {
  muted: boolean;
  musicMuted: boolean;
  isCoop?: boolean;
  isLocalCoop?: boolean;
  isHost?: boolean;
  selectedClass?: ClassId;
  activePowerUp?: ActivePowerUp | null;
  activeModifier?: RunModifierId;
  weapon?: WeaponId;
  trial?: number;
  activeUpgrades?: Partial<Record<UpgradeId, number>>;
  activeCurses?: CurseId[];
  relics?: RelicId[];
  coopPlayers?: HudSnapshot['coopPlayers'];
  onToggleSfx: () => void;
  onToggleMusic: () => void;
  onOpenOptions: () => void;
  onOpenControls?: () => void;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  muted,
  musicMuted,
  isLocalCoop = false,
  selectedClass = 'knight',
  activePowerUp = null,
  activeModifier = 'standard',
  weapon,
  trial = 0,
  activeUpgrades = {},
  activeCurses = [],
  relics = [],
  coopPlayers = [],
  onToggleSfx,
  onToggleMusic,
  onOpenOptions,
  onOpenControls,
  onResume,
  onRestart,
  onTitle,
}) => {
  const [heroIdx, setHeroIdx] = React.useState(0);
  const showHeroSwitcher = isLocalCoop && coopPlayers.length > 0;
  const safeHeroIdx = showHeroSwitcher ? Math.min(heroIdx, coopPlayers.length - 1) : 0;
  const selectedHero = showHeroSwitcher ? coopPlayers[safeHeroIdx] : null;
  const shownUpgrades: Partial<Record<UpgradeId, number>> =
    selectedHero?.activeUpgrades ?? activeUpgrades;
  const shownClass: ClassId = selectedHero?.classId ?? selectedClass;
  const shownPowerUp = selectedHero?.activePowerUp ?? activePowerUp;
  const ownedUpgrades = UPGRADE_POOL.map((u) => ({
    def: u,
    level: shownUpgrades[u.id] ?? 0,
  })).filter((item) => item.level > 0);
  const modDef = RUN_MODIFIER_DEFS[activeModifier];
  const derived = computeDerivedCombat(
    shownUpgrades,
    shownClass,
    shownPowerUp?.id ?? null,
    activeCurses,
    activeModifier,
    1,
    selectedHero ? selectedHero.weapon : weapon
  );
  const speedPct = Math.round((derived.moveSpeed / HERO_WALK_SPEED) * 100);
  const critPct = Math.round(derived.critChance * 100);
  const synergies = getUpgradeSynergies(shownUpgrades, activeCurses);
  const activeSynergies = synergies.filter((s) => s.active);

  return (
    <div
      className="fixed inset-0 sm:absolute flex items-center justify-center p-2.5 sm:p-4 bg-[#0d0814]/74 pointer-events-auto z-40 sm:z-30"
      role="dialog"
      aria-modal="true"
      aria-label="Game Paused"
    >
      <div className="pixel-panel w-full max-w-md max-h-[94%] overflow-y-auto p-4 sm:p-5 flex flex-col items-center gap-3">
        <div className="flex flex-col items-center gap-1 text-center w-full">
          <h2 className="text-base sm:text-lg text-[#f7cf4f] pixel-text-shadow">
            PAUSED
          </h2>
          {trial > 0 && (
            <p className="text-ui-7 text-[#ff9a5c]">
              TRIAL {trial} · +{trial * 10}% SCORE
            </p>
          )}
          {activeModifier !== 'standard' && (
            <p className="text-ui-7" style={{ color: modDef.accent }}>
              {modDef.name} · {modDef.scoreMult.toFixed(2).replace(/\.?0+$/, '')}× SCORE
            </p>
          )}
        </div>

        {/* Live Derived Stats & Active Build Panel */}
        <div className="w-full bg-[#120c1c] px-2.5 py-2 shadow-[inset_0_0_0_1px_#463959] flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 text-ui-6 sm:text-ui-7">
            <span className="text-[#9ea2b8] tracking-wide">
              {CLASS_DEFS[shownClass].name} · BUILD ({ownedUpgrades.length})
            </span>
            {showHeroSwitcher && (
              <div className="flex items-center gap-1" role="tablist" aria-label="Inspect hero build">
                {coopPlayers.map((pl, idx) => (
                  <button
                    key={pl.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeHeroIdx}
                    onClick={() => setHeroIdx(idx)}
                    className={`px-1.5 py-0.5 text-ui-6 cursor-pointer ${
                      idx === safeHeroIdx
                        ? 'bg-[#36254b] shadow-[0_0_0_1px_#f7cf4f]'
                        : 'bg-[#1c1428] text-[#9ea2b8] hover:text-[#f4eedc]'
                    }`}
                    style={idx === safeHeroIdx ? { color: pl.color } : undefined}
                  >
                    P{pl.slot + 1}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div
            className="grid grid-cols-4 gap-1 bg-[#0d0814]/85 px-2 py-1.5 text-center tabular-nums"
            data-testid="pause-stats"
          >
            <div className="flex flex-col gap-0.5">
              <span className="text-ui-6 text-[#9ea2b8]">DMG</span>
              <span className="text-ui-8 text-[#f7cf4f]">{derived.slashDamage}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-ui-6 text-[#9ea2b8]">SPD</span>
              <span className="text-ui-8 text-[#f4eedc]">{speedPct}%</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-ui-6 text-[#9ea2b8]">CRIT</span>
              <span className="text-ui-8 text-[#ff7b3b]">{critPct}%</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-ui-6 text-[#9ea2b8]">DASH</span>
              <span className="text-ui-8 text-[#38b6d6]">{derived.dashCooldown.toFixed(2)}s</span>
            </div>
          </div>

          {ownedUpgrades.length === 0 ? (
            <p className="text-ui-7 text-[#6b5d7a] text-center py-0.5">
              NO UPGRADES YET
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5">
              {ownedUpgrades.map(({ def, level }) => (
                <div
                  key={def.id}
                  title={`${def.name} Lv.${level} — ${def.desc}`}
                  className="relative flex items-center justify-center w-7 h-7 bg-[#1c1428] shadow-[inset_0_0_0_1px_#463959]"
                >
                  <PixelUpgradeIcon id={def.id} className="w-5 h-5" />
                  {level > 1 && (
                    <span className="absolute -bottom-0.5 -right-0.5 px-0.5 bg-[#0d0814] text-ui-6 text-[#f7cf4f] leading-none">
                      ×{level}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Active Synergies */}
          <div className="flex flex-col gap-1 pt-1 border-t border-[#2e223d]/80">
            <span className="text-ui-6 text-[#9ea2b8] tracking-wide">
              SYNERGIES ({activeSynergies.length}/{synergies.length})
            </span>
            {activeSynergies.length === 0 ? (
              <span className="text-ui-6 text-[#6b5d7a]">
                Pair elemental upgrades (e.g. Frostbite + Chain Lightning) to unlock synergies.
              </span>
            ) : (
              <div className="flex flex-col gap-1">
                {activeSynergies.map((syn) => (
                  <div
                    key={syn.id}
                    className="flex flex-col bg-[#1c1428] px-2 py-1 shadow-[inset_2px_0_0_0_#f7cf4f]"
                  >
                    <span className="text-ui-7" style={{ color: syn.accent }}>
                      {syn.name}
                    </span>
                    <span className="text-ui-6 text-[#d6cfe3]/85">{syn.desc}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Relics */}
          {relics.length > 0 && (
            <div className="flex flex-col gap-1 pt-1 border-t border-[#2e223d]/80">
              <span className="text-ui-6 text-[#f7cf4f] tracking-wide">
                RELICS ({relics.length}/{MAX_RELICS})
              </span>
              {relics.map((id) => (
                <div key={id} className="flex flex-col gap-0.5 bg-[#1a1a30] px-2 py-1 text-ui-6 text-left">
                  <span style={{ color: RELIC_DEFS[id].accent }}>{RELIC_DEFS[id].name}</span>
                  <span className="text-[#d6cfe3] leading-snug">{RELIC_DEFS[id].desc}</span>
                </div>
              ))}
            </div>
          )}

          {/* Active Curses */}
          {activeCurses.length > 0 && (
            <div className="flex flex-col gap-1 pt-1 border-t border-[#2e223d]/80">
              <span className="text-ui-6 text-[#e86a24] tracking-wide">
                ACTIVE CURSES ({activeCurses.length})
              </span>
              <div className="flex flex-col gap-1">
                {activeCurses.map((cId) => {
                  const c = CURSE_DEFS[cId];
                  return (
                    <div
                      key={cId}
                      className="flex items-center justify-between gap-2 bg-[#22142b] px-2 py-1 text-ui-6"
                    >
                      <span style={{ color: c.accent }}>{c.name}</span>
                      <span className="text-[#6de058]">{c.gift}</span>
                      <span className="text-[#ff6b7a]">{c.curse}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 w-full">
          <button
            type="button"
            onClick={onResume}
            className="pixel-btn w-full py-3 text-ui-11"
          >
            Resume
          </button>
          <div className="grid grid-cols-2 gap-2.5 w-full">
            <button
              type="button"
              onClick={onToggleMusic}
              className="pixel-btn-secondary w-full py-2.5 text-ui-9 flex items-center justify-center gap-1.5"
              aria-pressed={!musicMuted}
            >
              <span className={musicMuted ? 'text-[#9ea2b8]' : 'text-[#f7cf4f]'}>
                MUSIC {musicMuted ? 'OFF' : 'ON'}
              </span>
            </button>
            <button
              type="button"
              onClick={onToggleSfx}
              className="pixel-btn-secondary w-full py-2.5 text-ui-9 flex items-center justify-center gap-1.5"
              aria-pressed={!muted}
            >
              <span className={muted ? 'text-[#9ea2b8]' : 'text-[#f7cf4f]'}>
                SFX {muted ? 'OFF' : 'ON'}
              </span>
            </button>
          </div>
          <button
            type="button"
            onClick={onOpenOptions}
            className="pixel-btn-secondary w-full py-2.5 text-ui-10 text-[#f7cf4f]"
          >
            Options
          </button>
          {isLocalCoop && onOpenControls && (
            <button
              type="button"
              onClick={onOpenControls}
              className="pixel-btn-secondary w-full py-2.5 text-ui-10"
            >
              Controls & Remap
            </button>
          )}
          <button
            type="button"
            onClick={onRestart}
            className="pixel-btn-secondary w-full py-3 text-ui-11"
          >
            Restart Run
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="pixel-btn-secondary w-full py-3 text-ui-11"
          >
            Title Screen
          </button>
        </div>

        <p className="text-ui-8 text-[#9ea2b8] text-center">
          ESC / P RESUME · R RESTART · M SFX · N MUSIC
        </p>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  hud: HudSnapshot;
  isCoop?: boolean;
  isHost?: boolean;
  onSaveScore: (initials: string) => void;
  onRestart: () => void;
  onTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  hud,
  isCoop = false,
  isHost = true,
  onSaveScore,
  onRestart,
  onTitle,
}) => {
  const [initials, setInitials] = React.useState(() => sanitizeInitials(hud.lastInitials));
  const [justSaved, setJustSaved] = React.useState(false);
  const [scoreTab, setScoreTab] = React.useState<ScoreBoardTab>(
    hud.activeDailyDateKey ? 'daily' : hud.activeModifier ?? 'standard'
  );
  const initialsInputRef = React.useRef<HTMLInputElement | null>(null);
  const isVictory = hud.endReason === 'victory';

  React.useEffect(() => {
    setInitials(sanitizeInitials(hud.lastInitials));
    setJustSaved(false);
    setScoreTab(hud.activeDailyDateKey ? 'daily' : hud.activeModifier ?? 'standard');
  }, [hud.lastRunId, hud.lastInitials, hud.activeModifier, hud.activeDailyDateKey]);

  React.useEffect(() => {
    if (!hud.qualifiesForHighScore) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.setTimeout(() => {
      initialsInputRef.current?.focus({ preventScroll: true });
    }, reduced ? 0 : 420);
    return () => window.clearTimeout(id);
  }, [hud.qualifiesForHighScore, hud.lastRunId]);

  const killer = hud.progression?.runs[0]?.killer;
  const activeModScores = hud.highScoresByModifier?.[hud.activeModifier] ?? hud.highScores;
  const dailyDateKey = hud.activeDailyDateKey ?? hud.dailyConfig?.dateKey;
  const dailyScores = getDailyScoresForDate(hud.progression, dailyDateKey);
  const activeBoardBest = hud.activeDailyDateKey
    ? (dailyScores[0]?.score ?? 0)
    : (activeModScores[0]?.score ?? 0);
  const isNewBest = hud.score > 0 && hud.score >= activeBoardBest;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hud.qualifiesForHighScore) return;
    const clean = sanitizeInitials(initials) || 'HERO';
    onSaveScore(clean);
    setJustSaved(true);
    if (
      hud.activeDailyDateKey &&
      !qualifiesForHighScores(hud.score, dailyScores)
    ) {
      setScoreTab(hud.activeModifier);
    }
  };

  return (
    <div
      className="fit-short absolute inset-0 flex flex-col items-center justify-between gap-3 sm:gap-2 py-4 px-3 sm:py-6 sm:px-6 pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label={isVictory ? 'Victory' : 'Game Over'}
    >
      {/* Header & Compact Run Summary floating directly over the fading-ember crypt */}
      <div className="gameover-stagger-1 flex flex-col items-center gap-2">
        <h2
          className={`text-lg sm:text-2xl pixel-text-shadow leading-none ${
            isVictory ? 'text-[#f7cf4f]' : 'text-[#c92a3e]'
          }`}
        >
          {isVictory ? 'VICTORY!' : 'GAME OVER'}
        </h2>
        {!isVictory && killer && (
          <p className="text-ui-8 sm:text-ui-9 text-[#e06377] pixel-text-shadow" data-testid="killer">
            Slain by {killer}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-ui-8 sm:text-ui-10 text-[#f4eedc] pixel-text-shadow tabular-nums">
          <span>
            WAVE <strong className="text-[#f7cf4f] font-normal">{hud.wave}</strong>
          </span>
          <span aria-hidden="true" className="text-[#6b5d7a]">·</span>
          <span className="inline-flex items-center gap-1">
            <PixelSkull className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            <strong className="text-[#f4eedc] font-normal">{hud.kills}</strong>
          </span>
          <span aria-hidden="true" className="text-[#6b5d7a]">·</span>
          <span className="inline-flex items-center gap-1">
            <PixelCoin className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            <strong className="text-[#f7cf4f] font-normal">{hud.coins}</strong>
          </span>
          <span aria-hidden="true" className="text-[#6b5d7a]">·</span>
          <span>
            SCORE <strong className="text-[#f4eedc] font-normal">{hud.score}</strong>
          </span>
          <span aria-hidden="true" className="text-[#6b5d7a]">·</span>
          <span className="text-[#f7cf4f]">
            BEST {Math.max(activeBoardBest, hud.score)}
          </span>
          {hud.activeDailyDateKey && (
            <>
              <span aria-hidden="true" className="text-[#6b5d7a]">·</span>
              <span className="text-[#38b6d6]">DAILY {hud.activeDailyDateKey}</span>
            </>
          )}
          {(hud.trial ?? 0) > 0 && (
            <>
              <span aria-hidden="true" className="text-[#6b5d7a]">·</span>
              <span className="text-[#ff9a5c]">TRIAL {hud.trial}</span>
            </>
          )}
          {hud.activeModifier !== 'standard' && (
            <>
              <span aria-hidden="true" className="text-[#6b5d7a]">·</span>
              <span style={{ color: RUN_MODIFIER_DEFS[hud.activeModifier].accent }}>
                {RUN_MODIFIER_DEFS[hud.activeModifier].shortLabel}
              </span>
            </>
          )}
          {(hud.maxCombo ?? 0) > 0 && (
            <>
              <span aria-hidden="true" className="text-[#6b5d7a]">·</span>
              <span className="text-[#e86a24]">
                COMBO {hud.maxCombo}
              </span>
            </>
          )}
        </div>

        {!isVictory && hud.storyText && (
          <p
            className="max-w-md text-center text-ui-7 sm:text-[8.5px] leading-relaxed text-[#f3e6c5] pixel-text-shadow mt-0.5 px-2"
            data-testid="gameover-hero-quote"
          >
            <span style={{ color: CLASS_DEFS[hud.selectedClass].accent }}>
              {CLASS_DEFS[hud.selectedClass].name}:
            </span>{' '}
            &ldquo;{CLASS_STORY[hud.selectedClass].defeat}&rdquo;
          </p>
        )}
      </div>

      {/* Center floating initials prompt & Top 10 high score table */}
      <div className="gameover-stagger-2 w-full max-w-lg flex flex-col gap-3">
        {hud.qualifiesForHighScore && (
          <form
            onSubmit={handleSubmit}
            className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-2.5 px-2 py-1"
          >
            <label
              htmlFor="high-score-initials"
              className="text-ui-8 sm:text-ui-9 text-[#f7cf4f] pixel-text-shadow whitespace-nowrap"
            >
              {isNewBest ? 'NEW BEST!' : 'TOP 10!'} INITIALS
            </label>
            <input
              ref={initialsInputRef}
              id="high-score-initials"
              type="text"
              maxLength={MAX_INITIALS_LEN}
              value={initials}
              onChange={(e) => setInitials(sanitizeInitials(e.target.value))}
              onKeyDown={(e) => {
                if (e.key === ' ') {
                  e.stopPropagation();
                }
              }}
              placeholder="HERO"
              aria-label="Arcade initials"
              className="w-24 sm:w-28 bg-[#0d0814]/85 px-2.5 py-1.5 text-ui-10 sm:text-ui-11 uppercase tracking-widest text-[#f7cf4f] placeholder-[#6b5d7a] text-center shadow-[inset_0_0_0_2px_#463959] focus:outline-none focus:shadow-[inset_0_0_0_2px_#f7cf4f]"
            />
            <button
              type="submit"
              className="pixel-btn px-3 py-1.5 text-ui-8 sm:text-ui-9 whitespace-nowrap shrink-0"
            >
              Save Score
            </button>
          </form>
        )}

        <ModifierHighScoreBoard
          highScoresByModifier={hud.highScoresByModifier}
          fallbackScores={hud.highScores}
          dailyScores={dailyScores}
          dailyLabel={dailyDateKey}
          activeTab={scoreTab}
          onChangeTab={setScoreTab}
          savedRunId={hud.savedRunId}
          justSaved={justSaved}
        />
      </div>

      {/* Bottom Actions & Hint */}
      <div className="gameover-stagger-3 flex flex-col items-center gap-2 w-full max-w-md">
        <div className="flex flex-col sm:flex-row gap-2.5 w-full justify-center">
          <button
            type="button"
            data-start="true"
            onClick={onRestart}
            disabled={isCoop && !isHost}
            className="pixel-btn flex-1 py-2.5 sm:py-3 text-ui-10 sm:text-ui-11 disabled:opacity-50"
          >
            {isCoop && !isHost ? 'Waiting for Host' : 'Play Again'}
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="pixel-btn-secondary py-2.5 sm:py-3 px-5 text-ui-10 sm:text-ui-11"
          >
            Title Screen
          </button>
        </div>

        {!isCoop || isHost ? (
          <p className="text-ui-7 sm:text-ui-8 text-[#d6cfe3] pixel-text-shadow text-center">
            {hud.qualifiesForHighScore
              ? 'TYPE INITIALS + ENTER TO SAVE · M SFX · N MUSIC'
              : 'PRESS ENTER OR SPACE TO RESTART · M SFX · N MUSIC'}
          </p>
        ) : (
          <p className="text-ui-7 sm:text-ui-8 text-[#d6cfe3] pixel-text-shadow text-center">
            WAITING FOR HOST TO RESTART
          </p>
        )}
      </div>
    </div>
  );
};
