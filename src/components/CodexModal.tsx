import React from 'react';
import {
  CODEX_BOSSES,
  CODEX_ENEMIES,
  CURSE_DEFS,
  CURSE_ORDER,
  FEAT_DEFS,
  getFeatRewardLabel,
  ProgressionData,
  createEmptyProgression,
} from '../game/progression';
import { RELIC_DEFS, RELIC_POOL } from '../game/relics';
import { CLASS_DEFS, CLASS_ORDER, UPGRADE_POOL } from '../game/rules';
import { SPECIAL_DEFS } from '../game/specials';
import { SURPRISE_DEFS, SURPRISE_KINDS } from '../game/surpriseRooms';
import { BOSS_STORY, EMBER_STONES, ENEMY_LORE, SHRINE_STORY } from '../game/story';
import { PixelSkull, PixelStone, PixelUpgradeIcon } from './PixelIcons';

type CodexTab = 'feats' | 'bestiary' | 'upgrades' | 'relics' | 'curses' | 'secrets';

interface CodexModalProps {
  progression?: ProgressionData;
  onReplayIntro?: () => void;
  onClose: () => void;
}

export const CodexModal: React.FC<CodexModalProps> = ({ progression, onReplayIntro, onClose }) => {
  const data = progression ?? createEmptyProgression();
  const [tab, setTab] = React.useState<CodexTab>('feats');

  const unlockedFeatSet = new Set(data.unlockedFeats);
  const seenEnemySet = new Set(data.discoveredEnemies);
  const seenBossSet = new Set(data.discoveredBosses);
  const defeatedBossSet = new Set(data.defeatedBosses);
  const seenUpgradeSet = new Set(data.discoveredUpgrades);
  const seenRelicSet = new Set(data.discoveredRelics);
  const seenCurseSet = new Set(data.discoveredCurses);
  const seenRoomSet = new Set(data.discoveredRooms);

  const tabs: Array<{ id: CodexTab; label: string; count: string }> = [
    { id: 'feats', label: 'FEATS', count: `${data.unlockedFeats.length}/${FEAT_DEFS.length}` },
    {
      id: 'bestiary',
      label: 'BESTIARY',
      count: `${data.discoveredEnemies.length + data.discoveredBosses.length}/${CODEX_ENEMIES.length + CODEX_BOSSES.length}`,
    },
    { id: 'upgrades', label: 'UPGRADES', count: `${data.discoveredUpgrades.length}/${UPGRADE_POOL.length}` },
    { id: 'relics', label: 'RELICS', count: `${data.discoveredRelics.length}/${RELIC_POOL.length}` },
    { id: 'curses', label: 'CURSES', count: `${data.discoveredCurses.length}/${CURSE_ORDER.length}` },
    { id: 'secrets', label: 'SECRETS', count: `${data.discoveredRooms.length}/${SURPRISE_KINDS.length}` },
  ];

  return (
    <div
      className="fixed inset-0 sm:absolute flex items-center justify-center p-2.5 sm:p-5 bg-[#0d0814]/78 pointer-events-auto z-40 sm:z-30"
      role="dialog"
      aria-modal="true"
      aria-label="Crypt Codex"
    >
      <div className="pixel-panel-gold w-full max-w-2xl max-h-[90%] p-3.5 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-xs sm:text-base text-[#f7cf4f] pixel-text-shadow">
              CRYPT CODEX
            </h2>
            <p className="text-ui-6 sm:text-ui-7 text-[#9ea2b8] tabular-nums">
              RUNS {data.totalRuns} · KILLS {data.totalKills} · WINS {data.victories} · BEST COMBO {data.bestCombo}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onReplayIntro && (
              <button
                type="button"
                onClick={onReplayIntro}
                className="pixel-btn-secondary px-2.5 py-1.5 text-ui-7 sm:text-ui-8 text-[#f7cf4f] whitespace-nowrap"
              >
                Replay Intro
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="pixel-btn-secondary px-3 py-1.5 text-ui-8 sm:text-ui-9 whitespace-nowrap"
            >
              Close
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1" role="tablist" aria-label="Codex sections">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-codex-tab={t.id}
                onClick={() => setTab(t.id)}
                className={`px-1.5 py-2 flex flex-col items-center gap-0.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#36254b] text-[#f7cf4f] shadow-[inset_0_-2px_0_0_#f7cf4f]'
                    : 'bg-[#120c1c] text-[#9ea2b8] hover:text-[#f4eedc]'
                }`}
              >
                <span className="text-ui-6 sm:text-ui-8 leading-none">{t.label}</span>
                <span className="text-ui-6 text-[#d6cfe3]/80 tabular-nums leading-none">{t.count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto pr-1">
          {tab === 'feats' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FEAT_DEFS.map((feat) => {
                const earned = unlockedFeatSet.has(feat.id);
                return (
                  <div
                    key={feat.id}
                    className={`p-2.5 flex items-start gap-2.5 ${
                      earned
                        ? 'bg-[#261a36] shadow-[inset_0_0_0_1px_#f7cf4f]'
                        : 'bg-[#120c1c]/85 shadow-[inset_0_0_0_1px_#2e223d] opacity-75'
                    }`}
                  >
                    <div
                      className="w-6 h-6 shrink-0 flex items-center justify-center text-ui-9 font-bold bg-[#0d0814]"
                      style={{
                        color: earned ? feat.accent : '#463959',
                        boxShadow: `inset 0 0 0 1px ${earned ? feat.accent : '#2e223d'}`,
                      }}
                      aria-hidden="true"
                    >
                      {earned ? '★' : '·'}
                    </div>
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="text-ui-7 sm:text-ui-8 pixel-text-shadow truncate"
                          style={{ color: earned ? feat.accent : '#9ea2b8' }}
                        >
                          {feat.name}
                        </span>
                        {earned && (
                          <span className="text-ui-6 text-[#6de058] shrink-0">DONE</span>
                        )}
                      </div>
                      <p className="text-ui-6 sm:text-ui-7 text-[#d6cfe3]/85 leading-relaxed">
                        {feat.desc}
                      </p>
                      <p className="text-ui-6 sm:text-ui-7 leading-relaxed" style={{ color: earned ? '#6de058' : '#9ea2b8' }}>
                        {earned ? 'UNLOCKED' : 'UNLOCKS'} · {getFeatRewardLabel(feat)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'bestiary' && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <span className="text-ui-7 text-[#9ea2b8] tracking-wide px-0.5">
                  CRYPT FOES ({data.discoveredEnemies.length}/{CODEX_ENEMIES.length})
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {CODEX_ENEMIES.map((enemy) => {
                    const seen = seenEnemySet.has(enemy.kind);
                    return (
                      <div
                        key={enemy.kind}
                        className={`p-2 flex flex-col gap-1 ${
                          seen
                            ? 'bg-[#1c1428] shadow-[inset_0_0_0_1px_#463959]'
                            : 'bg-[#120c1c]/80 shadow-[inset_0_0_0_1px_#2e223d] opacity-65'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-ui-7 sm:text-ui-8 pixel-text-shadow"
                            style={{ color: seen ? enemy.accent : '#6b5d7a' }}
                          >
                            {seen ? enemy.name : '???'}
                          </span>
                          <span className="text-ui-6 text-[#9ea2b8]">
                            {seen ? 'DISCOVERED' : 'UNSEEN'}
                          </span>
                        </div>
                        <p className="text-ui-6 sm:text-ui-7 text-[#d6cfe3]/85 leading-relaxed">
                          {seen ? enemy.trait : 'Encounter this creature inside the crypt.'}
                        </p>
                        {seen && (
                          <p className="text-ui-6 text-[#b8adc9]/85 italic leading-relaxed border-t border-[#2e223d]/70 pt-1">
                            {ENEMY_LORE[enemy.kind]}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-ui-7 text-[#9ea2b8] tracking-wide px-0.5">
                  BOSSES ({data.defeatedBosses.length}/{CODEX_BOSSES.length} SLAIN)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {CODEX_BOSSES.map((boss) => {
                    const seen = seenBossSet.has(boss.kind) || defeatedBossSet.has(boss.kind);
                    const slain = defeatedBossSet.has(boss.kind);
                    const stone = EMBER_STONES.find((s) => s.warden === boss.kind);
                    return (
                      <div
                        key={boss.kind}
                        className={`p-2 flex flex-col gap-1 ${
                          slain
                            ? 'bg-[#2a1a28] shadow-[inset_0_0_0_1px_#f7cf4f]'
                            : seen
                              ? 'bg-[#1c1428] shadow-[inset_0_0_0_1px_#463959]'
                              : 'bg-[#120c1c]/80 shadow-[inset_0_0_0_1px_#2e223d] opacity-65'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-ui-7 sm:text-ui-8 pixel-text-shadow flex items-center gap-1"
                            style={{ color: seen ? boss.accent : '#6b5d7a' }}
                          >
                            {slain &&
                              (stone ? (
                                <PixelStone color={stone.color} lit className="w-2.5 h-3 shrink-0" />
                              ) : (
                                <PixelSkull className="w-2.5 h-2.5 shrink-0" />
                              ))}
                            <span>{seen ? boss.name : '???'}</span>
                          </span>
                          <span
                            className="text-ui-6"
                            style={{ color: slain ? '#f7cf4f' : '#9ea2b8' }}
                          >
                            {slain ? 'SLAIN' : seen ? 'SEEN' : 'UNSEEN'}
                          </span>
                        </div>
                        <p className="text-ui-6 sm:text-ui-7 text-[#d6cfe3]/85 leading-relaxed">
                          {seen ? boss.trait : 'Face this warden on a boss wave.'}
                        </p>
                        {seen && (
                          <p className="text-ui-6 text-[#b8adc9]/85 italic leading-relaxed border-t border-[#2e223d]/70 pt-1">
                            {BOSS_STORY[boss.kind].lore}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'upgrades' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {UPGRADE_POOL.map((u) => {
                const seen = seenUpgradeSet.has(u.id);
                return (
                  <div
                    key={u.id}
                    className={`p-2 flex items-start gap-2 ${
                      seen
                        ? 'bg-[#1c1428] shadow-[inset_0_0_0_1px_#463959]'
                        : 'bg-[#120c1c]/80 shadow-[inset_0_0_0_1px_#2e223d] opacity-65'
                    }`}
                  >
                    <div className="w-7 h-7 shrink-0 flex items-center justify-center bg-[#0d0814] shadow-[inset_0_0_0_1px_#2e223d]">
                      {seen ? (
                        <PixelUpgradeIcon id={u.id} className="w-5 h-5" />
                      ) : (
                        <span className="text-ui-8 text-[#463959]">?</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span
                        className="text-ui-7 sm:text-ui-8 pixel-text-shadow truncate"
                        style={{ color: seen ? u.accent : '#6b5d7a' }}
                      >
                        {seen ? u.name : 'UNDISCOVERED'}
                      </span>
                      <p className="text-ui-6 sm:text-ui-7 text-[#d6cfe3]/85 leading-relaxed">
                        {seen ? u.desc : 'Claim this upgrade on a level-up or merchant pedestal.'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'relics' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {RELIC_POOL.map((id) => {
                const r = RELIC_DEFS[id];
                const seen = seenRelicSet.has(id);
                return (
                  <div
                    key={id}
                    data-codex-relic={seen ? id : 'unknown'}
                    className={`p-2 flex items-start gap-2 ${
                      seen
                        ? 'bg-[#1c1428] shadow-[inset_0_0_0_1px_#463959]'
                        : 'bg-[#120c1c]/80 shadow-[inset_0_0_0_1px_#2e223d] opacity-65'
                    }`}
                  >
                    <div
                      className="w-7 h-7 shrink-0 flex items-center justify-center bg-[#0d0814] text-ui-12"
                      style={{
                        color: seen ? r.accent : '#463959',
                        boxShadow: `inset 0 0 0 1px ${seen ? r.accent : '#2e223d'}`,
                      }}
                      aria-hidden="true"
                    >
                      {seen ? '◆' : '?'}
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span
                        className="text-ui-7 sm:text-ui-8 pixel-text-shadow truncate"
                        style={{ color: seen ? r.accent : '#6b5d7a' }}
                      >
                        {seen ? r.name : 'UNDISCOVERED'}
                      </span>
                      <p className="text-ui-6 sm:text-ui-7 text-[#d6cfe3]/85 leading-relaxed">
                        {seen ? r.desc : 'Beat a boss and choose this relic to reveal its power.'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'secrets' && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <span className="text-ui-7 text-[#9ea2b8] tracking-wide px-0.5">SPECIAL MOVES</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {CLASS_ORDER.map((id) => {
                    const move = SPECIAL_DEFS[id];
                    return (
                      <div
                        key={id}
                        data-codex-move={id}
                        className="p-2 flex flex-col gap-1 bg-[#1c1428] shadow-[inset_0_0_0_1px_#463959]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-ui-7 sm:text-ui-8 pixel-text-shadow" style={{ color: move.accent }}>
                            {move.name}
                          </span>
                          <span className="text-ui-6 text-[#9ea2b8]">{CLASS_DEFS[id].name}</span>
                        </div>
                        <p className="text-ui-6 sm:text-ui-7 text-[#d6cfe3]/85 leading-relaxed">{move.desc}</p>
                        <p className="text-ui-6 text-[#b8adc9]/85 leading-relaxed border-t border-[#2e223d]/70 pt-1">
                          UNLEASHED · {move.grows}.
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-ui-7 text-[#9ea2b8] tracking-wide px-0.5">
                  SURPRISE ROOMS ({data.discoveredRooms.length}/{SURPRISE_KINDS.length})
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {SURPRISE_KINDS.map((kind) => {
                    const room = SURPRISE_DEFS[kind];
                    const seen = seenRoomSet.has(kind);
                    return (
                      <div
                        key={kind}
                        data-codex-room={seen ? kind : 'unknown'}
                        className={`p-2 flex flex-col gap-1 ${
                          seen
                            ? 'bg-[#1c1428] shadow-[inset_0_0_0_1px_#463959]'
                            : 'bg-[#120c1c]/80 shadow-[inset_0_0_0_1px_#2e223d] opacity-65'
                        }`}
                      >
                        <span
                          className="text-ui-7 sm:text-ui-8 pixel-text-shadow"
                          style={{ color: seen ? room.accent : '#6b5d7a' }}
                        >
                          {seen ? room.name : '???'}
                        </span>
                        <p className="text-ui-6 sm:text-ui-7 text-[#d6cfe3]/85 leading-relaxed">
                          {seen ? room.codex : 'Walk through a door marked ??? to find it.'}
                        </p>
                        {seen && (
                          <p className="text-ui-6 text-[#b8adc9]/85 italic leading-relaxed border-t border-[#2e223d]/70 pt-1">
                            {room.line}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'curses' && (
            <div className="grid grid-cols-1 gap-2">
              {CURSE_ORDER.map((id) => {
                const c = CURSE_DEFS[id];
                const seen = seenCurseSet.has(id);
                return (
                  <div
                    key={id}
                    className={`p-3 flex flex-col gap-1.5 ${
                      seen
                        ? 'bg-[#22142b] shadow-[inset_0_0_0_1px_#8d48c4]'
                        : 'bg-[#120c1c]/80 shadow-[inset_0_0_0_1px_#2e223d] opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-ui-8 sm:text-ui-9 pixel-text-shadow"
                        style={{ color: seen ? c.accent : '#6b5d7a' }}
                      >
                        {seen ? c.name : 'SEALED SHRINE PACT'}
                      </span>
                      <span className="text-ui-6 text-[#9ea2b8]">
                        {seen ? 'ACCEPTED' : 'LOCKED'}
                      </span>
                    </div>
                    {seen ? (
                      <>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ui-7">
                          <span className="text-[#6de058]">GIFT: {c.gift}</span>
                          <span className="text-[#ff6b7a]">COST: {c.curse}</span>
                        </div>
                        <p className="text-ui-6 sm:text-ui-7 text-[#d6cfe3]/85 italic leading-relaxed border-t border-[#463959]/70 pt-1.5">
                          {SHRINE_STORY[id].lore}
                        </p>
                      </>
                    ) : (
                      <p className="text-ui-6 sm:text-ui-7 text-[#9ea2b8]">
                        Accept this pact at a merchant shrine to reveal its power.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
