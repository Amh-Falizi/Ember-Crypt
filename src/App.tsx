import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ClassSelectModal,
  CoopLobbyModal,
  GameOverModal,
  HighScoresModal,
  PauseModal,
  TitleOverlay,
  UpgradeModal,
} from './components/GameModals';
import {
  PixelCoin,
  PixelGearIcon,
  PixelHeart,
  PixelPauseIcon,
  PixelPowerUpIcon,
} from './components/PixelIcons';
import { CodexModal } from './components/CodexModal';
import { VictoryModal } from './components/VictoryModal';
import { AWAKENING_PANEL, INTRO_PANELS } from './game/story';
import { OptionsModal, OptionsTab } from './components/OptionsModal';
import { IntroModal, StoryOverlay } from './components/StoryOverlay';
import { OfflineIndicator } from './components/PWAStatus';
import { TouchControls } from './components/TouchControls';
import { ControlsRemapModal, LocalUpgradeModal } from './components/LocalCoopPanel';
import { EmberCryptEngine, HudSnapshot } from './game/engine';
import {
  LocalControlSettings,
  LocalRosterSlot,
  loadLocalControlSettings,
  loadLocalRoster,
} from './game/localInput';
import {
  CURSE_DEFS,
  createEmptyProgression,
  FEAT_DEFS,
  getAdjacentUnlockedClass,
  getFeatRewardLabel,
} from './game/progression';
import {
  CLASS_DEFS,
  COMBO_BREAK_CUE_MIN,
  COMBO_TIERS,
  createEmptyModifierScores,
  DEFAULT_USER_SETTINGS,
  getComboTierIndex,
  loadRecords,
  POWERUP_DEFS,
  POWERUP_EXPIRE_WARN_SECONDS,
} from './game/rules';
import { RELIC_DEFS } from './game/relics';
import { SPECIAL_DEFS } from './game/specials';

const EMPTY_PROGRESSION = createEmptyProgression();
const INITIAL_RECORDS = loadRecords();

const INITIAL_HUD: HudSnapshot = {
  mode: 'title',
  hp: CLASS_DEFS[INITIAL_RECORDS.selectedClass].maxHp,
  maxHp: CLASS_DEFS[INITIAL_RECORDS.selectedClass].maxHp,
  xp: 0,
  xpToNext: 45,
  level: 1,
  wave: 1,
  enemiesRemaining: 0,
  coins: 0,
  kills: 0,
  score: 0,
  highScore: INITIAL_RECORDS.highScore,
  bestWave: INITIAL_RECORDS.bestWave,
  combo: 0,
  maxCombo: 0,
  comboTier: 'none',
  comboLabel: '',
  comboAccent: '#f4eedc',
  comboScoreMult: 1,
  comboXpMult: 1,
  comboDamageMult: 1,
  highScores: INITIAL_RECORDS.highScores,
  highScoresByModifier: {
    ...createEmptyModifierScores(),
    ...(INITIAL_RECORDS.highScoresByModifier ?? {}),
    standard: INITIAL_RECORDS.highScores,
  },
  activeModifier: 'standard',
  lastInitials: INITIAL_RECORDS.lastInitials,
  lastRunId: null,
  savedRunId: null,
  qualifiesForHighScore: false,
  muted: INITIAL_RECORDS.muted,
  musicMuted: INITIAL_RECORDS.musicMuted,
  sfxVolume: INITIAL_RECORDS.sfxVolume ?? DEFAULT_USER_SETTINGS.sfxVolume,
  musicVolume: INITIAL_RECORDS.musicVolume ?? DEFAULT_USER_SETTINGS.musicVolume,
  crt: INITIAL_RECORDS.crt,
  screenShake: INITIAL_RECORDS.screenShake ?? DEFAULT_USER_SETTINGS.screenShake,
  hitFlashes: INITIAL_RECORDS.hitFlashes ?? DEFAULT_USER_SETTINGS.hitFlashes,
  damageNumbers: INITIAL_RECORDS.damageNumbers ?? DEFAULT_USER_SETTINGS.damageNumbers,
  vibration: INITIAL_RECORDS.vibration ?? DEFAULT_USER_SETTINGS.vibration,
  directionalPointers:
    INITIAL_RECORDS.directionalPointers ?? DEFAULT_USER_SETTINGS.directionalPointers,
  storyText: INITIAL_RECORDS.storyText ?? DEFAULT_USER_SETTINGS.storyText,
  textSize: INITIAL_RECORDS.textSize ?? DEFAULT_USER_SETTINGS.textSize,
  touchControlsMode: INITIAL_RECORDS.touchControlsMode ?? DEFAULT_USER_SETTINGS.touchControlsMode,
  isBossWave: false,
  bossKind: 'crypt_knight',
  bossName: 'CRYPT KNIGHT',
  bossAccent: '#f7cf4f',
  bossHp: 0,
  bossMaxHp: 0,
  dashReadyRatio: 1,
  specialRatio: 0,
  activePowerUp: null,
  selectedClass: INITIAL_RECORDS.selectedClass,
  upgradeChoices: [],
  upgradeGift: null,
  selectedUpgradeIndex: 0,
  activeUpgrades: {},
  endReason: null,
  isCoop: false,
  coopPlayerId: '',
  coopSlot: 0,
  coopIsHost: false,
  coopPlayers: [],
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<EmberCryptEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [titleStep, setTitleStep] = useState<'main' | 'class_select'>('main');
  const [showCoopLobby, setShowCoopLobby] = useState(false);
  const [showScoresModal, setShowScoresModal] = useState(false);
  const [showCodexModal, setShowCodexModal] = useState(false);
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const [optionsTab, setOptionsTab] = useState<OptionsTab>('audio');
  const [showControlsModal, setShowControlsModal] = useState(false);
  const [introMode, setIntroMode] = useState<'none' | 'replay' | 'solo' | 'daily' | 'coop'>('none');
  const [localRoster, setLocalRoster] = useState<LocalRosterSlot[]>(() => loadLocalRoster());
  const [localControls, setLocalControls] = useState<LocalControlSettings>(() =>
    loadLocalControlSettings()
  );

  const launchPendingRun = (kind: 'solo' | 'daily' | 'coop') => {
    setIntroMode('none');
    if (kind === 'daily') {
      engineRef.current?.startDailyRun();
    } else if (kind === 'coop') {
      setShowCoopLobby(false);
      engineRef.current?.startLocalCoop();
    } else {
      engineRef.current?.clearActiveDailyContext();
      engineRef.current?.beginSoloRunWithWipe();
    }
  };

  const requestNewRunWithIntro = (kind: 'solo' | 'daily' | 'coop') => {
    setShowScoresModal(false);
    setShowCodexModal(false);
    if (hud.storyText) {
      engineRef.current?.playMenuClick();
      if (kind === 'coop') {
        setShowCoopLobby(false);
      }
      setIntroMode(kind);
    } else {
      launchPendingRun(kind);
    }
  };

  const progression = hud.progression ?? EMPTY_PROGRESSION;

  useLayoutEffect(() => {
    document.documentElement.style.setProperty('--text-scale', hud.textSize === 'large' ? '1.25' : '1');
  }, [hud.textSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new EmberCryptEngine(canvas, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    engine.start();

    // Support ?autostart=1 to jump directly into active gameplay
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startNewRun();
    }

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setTitleView(
      showCoopLobby ? 'coop_lobby' : titleStep
    );
  }, [showCoopLobby, titleStep, hud.mode]);

  useEffect(() => {
    engineRef.current?.setControlsModalOpen(showControlsModal);
    return () => {
      engineRef.current?.setControlsModalOpen(false);
    };
  }, [showControlsModal]);

  useEffect(() => {
    engineRef.current?.setOptionsModalOpen(showOptionsModal);
    return () => {
      engineRef.current?.setOptionsModalOpen(false);
    };
  }, [showOptionsModal]);

  useEffect(() => {
    if (hud.mode !== 'title') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const target = e.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        return;
      }
      const key = e.key.toLowerCase();
      const code = e.code;

      if (showControlsModal || showOptionsModal || introMode !== 'none') {
        return;
      }

      if (showCodexModal) {
        if (code === 'Escape') {
          e.preventDefault();
          engineRef.current?.playMenuClick();
          setShowCodexModal(false);
        }
        return;
      }

      if (showScoresModal) {
        if (code === 'Escape') {
          e.preventDefault();
          engineRef.current?.playMenuClick();
          setShowScoresModal(false);
        }
        return;
      }

      if (showCoopLobby) {
        if (code === 'Escape') {
          e.preventDefault();
          setShowCoopLobby(false);
          setTitleStep('main');
          engineRef.current?.returnToTitle();
        }
        return;
      }

      if (titleStep === 'main') {
        if ((code === 'Enter' || code === 'Space') && !(target instanceof HTMLButtonElement)) {
          e.preventDefault();
          engineRef.current?.playMenuClick();
          setTitleStep('class_select');
        }
        return;
      }

      // titleStep === 'class_select'
      if (code === 'Escape') {
        e.preventDefault();
        engineRef.current?.playMenuClick();
        setTitleStep('main');
      } else if (code === 'ArrowLeft' || key === 'a') {
        e.preventDefault();
        engineRef.current?.setSelectedClass(getAdjacentUnlockedClass(progression, hud.selectedClass, -1));
      } else if (code === 'ArrowRight' || key === 'd') {
        e.preventDefault();
        engineRef.current?.setSelectedClass(getAdjacentUnlockedClass(progression, hud.selectedClass, 1));
      } else if ((code === 'Enter' || code === 'Space') && !(target instanceof HTMLButtonElement)) {
        e.preventDefault();
        requestNewRunWithIntro('solo');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hud.mode, hud.selectedClass, hud.storyText, introMode, showCodexModal, showCoopLobby, showControlsModal, showOptionsModal, showScoresModal, titleStep, progression]);

  const prevComboRef = useRef(0);
  const prevModeRef = useRef(hud.mode);
  const breakTimerRef = useRef<number | null>(null);
  const [comboBreak, setComboBreak] = useState<{ broken: number; id: number } | null>(null);

  useEffect(() => {
    const prevCombo = prevComboRef.current;
    const prevMode = prevModeRef.current;
    const nextCombo = hud.combo ?? 0;
    prevComboRef.current = nextCombo;
    prevModeRef.current = hud.mode;

    if (hud.mode !== 'playing') {
      if (breakTimerRef.current !== null) {
        window.clearTimeout(breakTimerRef.current);
        breakTimerRef.current = null;
      }
      setComboBreak(null);
      return;
    }

    if (prevMode === 'playing' && prevCombo >= COMBO_BREAK_CUE_MIN && nextCombo === 0) {
      setComboBreak({ broken: prevCombo, id: Date.now() });
      if (breakTimerRef.current !== null) window.clearTimeout(breakTimerRef.current);
      breakTimerRef.current = window.setTimeout(() => {
        setComboBreak(null);
        breakTimerRef.current = null;
      }, 750);
    } else if (nextCombo > 0) {
      if (breakTimerRef.current !== null) {
        window.clearTimeout(breakTimerRef.current);
        breakTimerRef.current = null;
      }
      setComboBreak((cur) => (cur ? null : cur));
    }
  }, [hud.combo, hud.mode]);

  useEffect(() => {
    return () => {
      if (breakTimerRef.current !== null) window.clearTimeout(breakTimerRef.current);
    };
  }, []);

  const totalHearts = Math.ceil(hud.maxHp / 2);
  const xpPercent =
    hud.xpToNext > 0 ? Math.min(100, Math.round((hud.xp / hud.xpToNext) * 100)) : 0;
  const bossPercent =
    hud.bossMaxHp > 0
      ? Math.max(0, Math.min(100, Math.round((hud.bossHp / hud.bossMaxHp) * 100)))
      : 0;
  const comboCount = hud.combo ?? 0;
  const comboTierIdx = getComboTierIndex(comboCount);
  const comboCurTier = COMBO_TIERS[comboTierIdx];
  const comboNextTier = COMBO_TIERS[comboTierIdx + 1] ?? null;
  const comboProgress = comboNextTier
    ? Math.max(
        0,
        Math.min(
          1,
          (comboCount - comboCurTier.minCombo) /
            Math.max(1, comboNextTier.minCombo - comboCurTier.minCombo)
        )
      )
    : 1;
  const comboDmgBonusPct = Math.round(((hud.comboDamageMult ?? 1) - 1) * 100);
  const comboAccent = hud.comboAccent ?? '#f4eedc';

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#0d0814] flex items-center justify-center font-pixel">
      {/* Crisp 16:9 scaled pixel viewport */}
      <div className="relative w-full h-full flex items-center justify-center">
        <div
          className="relative aspect-video w-full game-viewport shadow-[0_0_0_3px_#1c1428,0_0_60px_rgba(13,8,20,0.95)]"
          data-testid="game-viewport"
        >
          {/* Isolated 320x180 internal pixel-art canvas */}
          <canvas
            ref={canvasRef}
            width={320}
            height={180}
            data-testid="game-canvas"
            className="pixel-canvas block w-full h-full bg-[#0d0814]"
            aria-label="Ember Crypt game arena"
          />

          {/* Optional CRT scanline overlay */}
          {hud.crt && (
            <div
              className="crt-scanlines pointer-events-none absolute inset-0"
              aria-hidden="true"
            />
          )}

          {/* Active Gameplay Perimeter HUD (leaves central playfield >=85% clear) */}
          {hud.mode === 'playing' && (
            <div
              className="fit-short pointer-events-none sm:absolute sm:inset-0 sm:flex sm:flex-col sm:justify-between sm:p-3.5 transition-opacity duration-150"
              style={{
                opacity: hud.defeating
                  ? Math.max(0, 1 - (hud.defeatProgress ?? 0) * 1.9)
                  : 1,
              }}
            >
              {/* Top Perimeter Strip */}
              <div className="max-sm:[--text-scale:1] fixed top-2 inset-x-2 z-20 flex items-start justify-between gap-1.5 sm:static sm:inset-auto sm:z-auto sm:gap-2">
                {/* Top-Left: Hearts + XP Bar (or compact 4P Local Co-op strip + Shared XP) */}
                <div className="flex flex-col gap-1.5 bg-[#0d0814]/88 px-2 py-1.5 shadow-[0_0_0_2px_#2e223d]">
                  {hud.isLocalCoop ? (
                    <div className="grid grid-cols-2 gap-x-2.5 gap-y-1 text-ui-6 sm:text-ui-7 tabular-nums">
                      {hud.coopPlayers.map((pl) => (
                        <div key={pl.id} className="flex items-center gap-1 whitespace-nowrap">
                          <span style={{ color: pl.downed ? '#9ea2b8' : pl.color }}>
                            P{pl.slot + 1}
                          </span>
                          <span className="text-[#f4eedc]">
                            {pl.downed ? 'DOWN' : `${pl.hp}/${pl.maxHp}`}
                          </span>
                          {!pl.downed && (
                            <span
                              className="w-7 h-1 bg-[#1c1428]"
                              role="img"
                              aria-label={`Special ${Math.floor(pl.specialRatio * 100)}%`}
                            >
                              <span
                                className="block h-full"
                                style={{
                                  width: `${Math.floor(pl.specialRatio * 100)}%`,
                                  backgroundColor: pl.specialRatio >= 1 ? '#f7cf4f' : '#8a5a2b',
                                }}
                              />
                            </span>
                          )}
                          {!pl.downed && pl.activePowerUp && (
                            <PixelPowerUpIcon
                              id={pl.activePowerUp.id}
                              className="w-2.5 h-2.5 shrink-0"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div
                      className="flex items-center gap-0.5 sm:gap-1"
                      aria-label={`Health ${hud.hp} of ${hud.maxHp}`}
                    >
                      {Array.from({ length: totalHearts }).map((_, idx) => {
                        const val = hud.hp - idx * 2;
                        const state = val >= 2 ? 'full' : val === 1 ? 'half' : 'empty';
                        return (
                          <PixelHeart
                            key={idx}
                            state={state}
                            className="w-3 h-3 sm:w-5 sm:h-5"
                          />
                        );
                      })}
                    </div>
                  )}

                  {/* Segmented Shared XP Bar */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-ui-7 sm:text-ui-9 text-[#38b6d6] pixel-text-shadow tabular-nums">
                      LV{hud.level}
                    </span>
                    <div className="w-16 sm:w-28 h-2 bg-[#1c1428] shadow-[inset_0_0_0_1px_#463959]">
                      <div
                        className="h-full bg-[#38b6d6] transition-[width] duration-150"
                        style={{ width: `${xpPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Relics Compact Strip */}
                  {(hud.relics?.length ?? 0) > 0 && (
                    <div
                      className="flex flex-wrap items-center gap-1 pt-0.5 text-ui-6 sm:text-ui-7"
                      data-testid="hud-relics"
                    >
                      {hud.relics!.map((id) => {
                        const r = RELIC_DEFS[id];
                        return (
                          <span
                            key={id}
                            title={`${r.name}: ${r.desc}`}
                            className="px-1 py-0.5 bg-[#1a1a30]/95 pixel-text-shadow"
                            style={{ color: r.accent, boxShadow: `inset 0 0 0 1px ${r.accent}` }}
                          >
                            ◆ {r.shortLabel}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Active Curses Compact Strip */}
                  {(hud.activeCurses?.length ?? 0) > 0 && (
                    <div
                      className="flex flex-wrap items-center gap-1 pt-0.5 text-ui-6 sm:text-ui-7"
                      data-testid="hud-curses"
                    >
                      {hud.activeCurses!.map((cId) => {
                        const c = CURSE_DEFS[cId];
                        return (
                          <span
                            key={cId}
                            title={`${c.name}: ${c.gift} / ${c.curse}`}
                            className="px-1 py-0.5 bg-[#22142b]/95 pixel-text-shadow"
                            style={{
                              color: c.accent,
                              boxShadow: `inset 0 0 0 1px ${c.accent}`,
                            }}
                          >
                            {c.shortLabel}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Top-Center: Wave, Coins, Score */}
                <div className="flex flex-col items-center">
                  <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:flex-nowrap sm:gap-5 bg-[#0d0814]/88 px-2 sm:px-2.5 py-1.5 shadow-[0_0_0_2px_#2e223d] tabular-nums">
                    <div className="flex flex-col items-center">
                      <span className="text-ui-6 sm:text-ui-7 text-[#9ea2b8]">WAVE</span>
                      <span
                        className="text-ui-10 sm:text-xs text-[#f7cf4f] pixel-text-shadow"
                        data-testid="hud-wave"
                      >
                        {hud.wave}
                      </span>
                    </div>
                    <div className="w-px h-5 bg-[#2e223d]" aria-hidden="true" />
                    <div className="flex items-center gap-1">
                      <PixelCoin className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span
                        className="text-ui-10 sm:text-xs text-[#f4eedc] pixel-text-shadow"
                        data-testid="hud-coins"
                      >
                        {hud.coins}
                      </span>
                    </div>
                    <div className="flex flex-col items-center pl-2 border-l border-[#2e223d]">
                      <span className="text-ui-6 sm:text-ui-7 text-[#9ea2b8]">SCORE</span>
                      <span
                        className="text-ui-10 sm:text-xs text-[#f4eedc] pixel-text-shadow"
                        data-testid="hud-score"
                      >
                        {hud.score}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Top-Right: Square Utility Buttons + Prominent Combo Stack */}
                <div className="relative flex flex-col items-end">
                <div
                  className={`flex items-center gap-1.5 ${
                    hud.defeating || hud.victoryModalOpen
                      ? 'pointer-events-none'
                      : 'pointer-events-auto'
                  }`}
                >
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label="Open options"
                    title="Options"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      engineRef.current?.playMenuClick();
                      setShowOptionsModal(true);
                    }}
                    className="pixel-btn-icon w-7 h-7 sm:w-8 sm:h-8"
                  >
                    <PixelGearIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label="Pause game (P or Escape)"
                    title="Pause [P / Esc]"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      engineRef.current?.togglePause();
                    }}
                    className="pixel-btn-icon w-7 h-7 sm:w-8 sm:h-8"
                  >
                    <PixelPauseIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </button>
                </div>

                {/* Prominent Combo Counter / Break Flash */}
                {comboCount >= 2 ? (
                  <div
                    key={hud.comboTier ?? 'none'}
                    className="absolute top-full right-0 mt-12 sm:mt-2 animate-combo-tier bg-[#0d0814]/88 px-2.5 sm:px-3 py-1.5 sm:py-2 min-w-[96px] sm:min-w-[132px] tabular-nums"
                    style={{
                      boxShadow:
                        comboTierIdx > 0
                          ? `0 0 0 2px ${comboAccent}, 0 0 14px ${comboAccent}55`
                          : '0 0 0 2px #463959',
                      borderLeft: `4px solid ${comboAccent}`,
                    }}
                    data-testid="hud-combo"
                  >
                    <div className="flex items-baseline justify-end gap-1.5">
                      <span
                        key={comboCount}
                        className="animate-combo-hit text-xl sm:text-3xl leading-none tracking-tight inline-block"
                        style={{
                          color: comboAccent,
                          textShadow:
                            comboTierIdx > 0
                              ? `2px 2px 0 #0d0814, 0 0 10px ${comboAccent}88`
                              : '2px 2px 0 #0d0814',
                        }}
                      >
                        {comboCount}
                      </span>
                      <span className="text-ui-7 sm:text-ui-9 text-[#f4eedc] pixel-text-shadow">
                        HIT{comboCount === 1 ? '' : 'S'}
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 mt-1 text-ui-6 sm:text-ui-8 whitespace-nowrap pixel-text-shadow">
                      <span style={{ color: comboTierIdx > 0 ? comboAccent : '#9ea2b8' }}>
                        {hud.comboLabel || 'COMBO'}
                      </span>
                      {(hud.comboScoreMult ?? 1) > 1 && (
                        <span className="text-[#f4eedc]">
                          {(hud.comboScoreMult ?? 1).toFixed(1)}×
                        </span>
                      )}
                      {comboDmgBonusPct > 0 && (
                        <span className="hidden sm:inline text-[#f7cf4f]">
                          +{comboDmgBonusPct}% DMG
                        </span>
                      )}
                    </div>

                    <div className="w-full h-1.5 bg-[#1c1428] mt-1.5 shadow-[inset_0_0_0_1px_#2e223d] overflow-hidden">
                      <div
                        className="h-full w-full transition-transform duration-100 origin-left"
                        style={{
                          backgroundColor: comboAccent,
                          transform: `scaleX(${comboProgress})`,
                        }}
                      />
                    </div>
                  </div>
                ) : comboBreak ? (
                  <div
                    key={comboBreak.id}
                    className="absolute top-full right-0 mt-12 sm:mt-2 animate-combo-break bg-[#0d0814]/88 px-2.5 sm:px-3 py-1.5 tabular-nums text-right"
                    style={{
                      boxShadow: '0 0 0 2px #c92a3e, 0 0 12px rgba(201,42,62,0.45)',
                      borderLeft: '4px solid #c92a3e',
                    }}
                    data-testid="hud-combo-break"
                  >
                    <div className="text-ui-9 sm:text-xs text-[#ff6b7a] pixel-text-shadow tracking-wider">
                      BREAK!
                    </div>
                    <div className="text-ui-6 sm:text-ui-7 text-[#9ea2b8] mt-0.5">
                      {comboBreak.broken} LOST
                    </div>
                  </div>
                ) : null}
                </div>
              </div>

              {/* Bottom Perimeter: Boss Health Bar (only when Boss is alive) + Dash readiness & active power-up */}
              <div className="absolute top-full inset-x-0 z-20 px-2 pt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 sm:static sm:inset-auto sm:z-auto sm:p-0 sm:flex-nowrap sm:items-end sm:gap-3">
                <div className="flex items-center gap-1.5 sm:gap-2 order-1">
                  <div className="flex items-center gap-1.5 bg-[#0d0814]/80 sm:bg-[#0d0814]/65 px-2 py-1 shadow-[0_0_0_1px_#2e223d]">
                    <span className="text-ui-7 text-[#9ea2b8]">DASH</span>
                    <div className="w-12 sm:w-14 h-1.5 bg-[#1c1428]">
                      <div
                        className="h-full transition-[width] duration-75"
                        style={{
                          width: `${Math.round(hud.dashReadyRatio * 100)}%`,
                          backgroundColor: hud.dashReadyRatio >= 0.99 ? '#f7cf4f' : '#8d48c4',
                        }}
                      />
                    </div>
                  </div>
                  {!hud.isLocalCoop && (
                    <div
                      className="flex items-center gap-1.5 bg-[#0d0814]/80 sm:bg-[#0d0814]/65 px-2 py-1"
                      style={{
                        boxShadow: `0 0 0 1px ${
                          hud.specialRatio >= 1 ? SPECIAL_DEFS[hud.selectedClass].accent : '#2e223d'
                        }`,
                      }}
                      data-testid="hud-special"
                    >
                      <span
                        className="text-ui-7"
                        style={{
                          color: hud.specialRatio >= 1 ? SPECIAL_DEFS[hud.selectedClass].accent : '#9ea2b8',
                        }}
                      >
                        SPECIAL
                      </span>
                      <div className="w-12 sm:w-16 h-1.5 bg-[#1c1428]">
                        <div
                          className="h-full transition-[width] duration-75"
                          style={{
                            width: `${Math.floor(hud.specialRatio * 100)}%`,
                            backgroundColor:
                              hud.specialRatio >= 1 ? SPECIAL_DEFS[hud.selectedClass].accent : '#8a5a2b',
                          }}
                        />
                      </div>
                    </div>
                  )}
                  {hud.activePowerUp && (() => {
                    const def = POWERUP_DEFS[hud.activePowerUp.id];
                    const ratio =
                      hud.activePowerUp.duration > 0
                        ? Math.max(0, Math.min(1, hud.activePowerUp.remaining / hud.activePowerUp.duration))
                        : 0;
                    const expiring = hud.activePowerUp.remaining <= POWERUP_EXPIRE_WARN_SECONDS;
                    return (
                      <div
                        className={`flex items-center gap-1.5 bg-[#0d0814]/82 px-1.5 sm:px-2 py-1 ${expiring ? 'animate-pixel-blink' : ''}`}
                        style={{ boxShadow: `0 0 0 1px ${def.accent}` }}
                        data-testid="hud-powerup"
                      >
                        <PixelPowerUpIcon id={def.id} className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                        <span
                          className="text-ui-6 sm:text-ui-7 pixel-text-shadow"
                          style={{ color: def.accent }}
                        >
                          {def.shortName}
                        </span>
                        <div className="w-10 sm:w-14 h-1.5 bg-[#1c1428]">
                          <div
                            className="h-full w-full"
                            style={{
                              backgroundColor: def.accent,
                              transform: `scaleX(${ratio})`,
                              transformOrigin: 'left',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {hud.bossMaxHp > 0 && hud.bossHp > 0 && (
                  <div
                    className="order-3 w-full sm:order-2 sm:w-auto sm:flex-1 sm:max-w-md sm:mx-auto bg-[#0d0814]/82 px-3 py-1.5"
                    style={{ boxShadow: `0 0 0 2px ${hud.bossAccent}` }}
                    data-testid="boss-bar"
                  >
                    <div className="flex items-center justify-between text-ui-7 sm:text-ui-8 mb-1">
                      <span style={{ color: hud.bossAccent }}>{hud.bossName}</span>
                      <span className="text-[#f4eedc] tabular-nums">
                        {hud.bossHp}/{hud.bossMaxHp}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-[#1c1428] shadow-[inset_0_0_0_1px_#463959]">
                      <div
                        className="h-full transition-[width] duration-100"
                        style={{ width: `${bossPercent}%`, backgroundColor: hud.bossAccent === '#f7cf4f' ? '#c92a3e' : hud.bossAccent }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 text-ui-7 text-[#9ea2b8] pixel-text-shadow tabular-nums order-2 sm:order-3">
                  <span>FOES {hud.enemiesRemaining}</span>
                </div>
              </div>
            </div>
          )}

          {/* Nearby Merchant / Shrine Pedestal Preview Card */}
          {hud.mode === 'playing' && !hud.victoryModalOpen && !hud.defeating && hud.nearbyPedestal && (
            <div
              className="pointer-events-none absolute bottom-12 sm:bottom-14 left-1/2 -translate-x-1/2 z-20 w-[min(92%,300px)] bg-[#0d0814]/92 px-3 py-2 text-center flex flex-col gap-0.5"
              style={{ boxShadow: `0 0 0 2px ${hud.nearbyPedestal.accent}` }}
              data-testid="pedestal-preview"
            >
              <div className="flex items-center justify-center gap-2 text-ui-7 sm:text-ui-8 pixel-text-shadow">
                <span style={{ color: hud.nearbyPedestal.accent }}>{hud.nearbyPedestal.label}</span>
                {hud.nearbyPedestal.cost > 0 && (
                  <span
                    className={`tabular-nums inline-flex items-center gap-0.5 ${
                      hud.nearbyPedestal.canAfford ? 'text-[#f7cf4f]' : 'text-[#ff6b7a]'
                    }`}
                  >
                    <PixelCoin className="w-2.5 h-2.5" />
                    {hud.nearbyPedestal.cost}
                  </span>
                )}
              </div>
              {hud.nearbyPedestal.subLabel && !hud.nearbyPedestal.curseId && (
                <p className="text-ui-6 sm:text-ui-7 text-[#d6cfe3] leading-snug">
                  {hud.nearbyPedestal.subLabel}
                </p>
              )}
              {hud.nearbyPedestal.curseId && (
                <p className="text-ui-6 leading-snug">
                  <span className="text-[#6de058]">{CURSE_DEFS[hud.nearbyPedestal.curseId].gift}</span>
                  <span className="text-[#9ea2b8]"> · </span>
                  <span className="text-[#ff6b7a]">{CURSE_DEFS[hud.nearbyPedestal.curseId].curse}</span>
                </p>
              )}
              <span className="text-ui-5 sm:text-ui-6 text-[#9ea2b8]">
                {hud.nearbyPedestal.kind === 'relic'
                  ? 'STAND TO TAKE · YOU CAN ONLY TAKE ONE'
                  : hud.nearbyPedestal.kind === 'chest'
                    ? 'STAND TO OPEN · OR LEAVE THROUGH A DOOR'
                  : hud.nearbyPedestal.kind === 'mirror'
                    ? 'STAND TO LOOK · OR LEAVE THROUGH A DOOR'
                  : hud.nearbyPedestal.canAfford && hud.nearbyPedestal.kind.startsWith('stake_')
                    ? 'STAND TO THROW THE DICE'
                  : hud.nearbyPedestal.canAfford
                    ? 'STAND TO CLAIM'
                    : 'NEED MORE GOLD'}
              </span>
            </div>
          )}

          {/* First-run guide: one hint at a time, out of the way of a pedestal card */}
          {hud.mode === 'playing' &&
            hud.guideText &&
            !hud.nearbyPedestal &&
            !hud.victoryModalOpen &&
            !hud.awakeningOpen &&
            !hud.bossIntro &&
            !hud.defeating && (
              <p
                key={hud.guideText}
                className="animate-bubble-pop pointer-events-none absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-20 w-max max-w-[92%] sm:max-w-[52%] bg-[#0d0814]/92 px-3 py-2 text-center text-ui-8 sm:text-ui-9 leading-relaxed text-[#f4eedc] shadow-[0_0_0_2px_#38b6d6]"
                role="status"
                data-testid="guide-hint"
              >
                {hud.guideText}
              </p>
            )}

          {/* Non-blocking Feat Unlocked Toast */}
          {hud.recentFeat && (() => {
            const feat = FEAT_DEFS.find((f) => f.id === hud.recentFeat);
            if (!feat) return null;
            return (
              <div
                className="pointer-events-none absolute top-14 sm:top-16 right-3 sm:right-5 z-30 bg-[#1c1428]/95 px-3 py-2 flex items-center gap-2"
                style={{ boxShadow: `0 0 0 2px ${feat.accent}` }}
                role="status"
                aria-live="polite"
                data-testid="feat-toast"
              >
                <span className="text-ui-10" style={{ color: feat.accent }} aria-hidden="true">★</span>
                <div className="flex flex-col gap-0.5 text-left">
                  <span className="text-ui-6 text-[#9ea2b8] leading-none">FEAT UNLOCKED</span>
                  <span className="text-ui-7 sm:text-ui-8 pixel-text-shadow leading-none" style={{ color: feat.accent }}>
                    {feat.name}
                  </span>
                  {!(feat.reward.kind === 'class' && progression.allClassesUnlocked) && (
                    <span className="text-ui-6 sm:text-ui-7 text-[#6de058] leading-none">
                      NEW · {getFeatRewardLabel(feat)}
                    </span>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Quiet skip hint shown once defeat skip unlocks */}
          {hud.defeating && hud.defeatSkipReady && (
            <div className="defeat-skip-hint pointer-events-none absolute bottom-3 sm:bottom-5 inset-x-0 flex justify-center z-20 px-4">
              <span className="text-ui-7 sm:text-ui-8 text-[#d6cfe3] pixel-text-shadow tracking-wide text-center">
                TAP OR PRESS ANY KEY TO SKIP
              </span>
            </div>
          )}

          {/* Screens & Modals */}
          {hud.mode === 'title' && !hud.startingRun && !showCoopLobby && titleStep === 'main' && !showCodexModal && !showScoresModal && (
            <TitleOverlay
              soloKeys={localControls.solo}
              hud={hud}
              onPlay={() => {
                engineRef.current?.playMenuClick();
                setShowScoresModal(false);
                setShowCodexModal(false);
                setTitleStep('class_select');
              }}
              onResumeRun={() => {
                setShowScoresModal(false);
                setShowCodexModal(false);
                engineRef.current?.resumeSavedSoloRun();
              }}
              onResumeCoop={() => {
                const engine = engineRef.current;
                if (!engine) return;
                setShowScoresModal(false);
                setShowCodexModal(false);
                if (engine.canResumeCoopRun()) {
                  engine.resumeSavedCoopRun();
                  return;
                }
                // A controller is missing: sort that out in the lobby first
                engine.playMenuClick();
                engine.loadSavedCoopRoster();
                setLocalRoster(engine.getLocalRoster());
                setShowCoopLobby(true);
              }}
              onStartDaily={() => {
                requestNewRunWithIntro('daily');
              }}
              onOpenCodex={() => {
                engineRef.current?.playMenuClick();
                setShowScoresModal(false);
                setShowCodexModal(true);
              }}
              onOpenCoop={() => {
                engineRef.current?.playMenuClick();
                setShowScoresModal(false);
                setShowCodexModal(false);
                setShowCoopLobby(true);
              }}
              onOpenScores={() => {
                engineRef.current?.playMenuClick();
                setShowCodexModal(false);
                setShowScoresModal(true);
              }}
              onOpenOptions={() => {
                engineRef.current?.playMenuClick();
                setShowOptionsModal(true);
              }}
            />
          )}

          {hud.mode === 'title' && !hud.startingRun && !showCoopLobby && showCodexModal && introMode === 'none' && (
            <CodexModal
              progression={hud.progression}
              onReplayIntro={() => {
                engineRef.current?.playMenuClick();
                setIntroMode('replay');
              }}
              onClose={() => {
                engineRef.current?.playMenuClick();
                setShowCodexModal(false);
              }}
            />
          )}

          {hud.mode === 'title' && !hud.startingRun && !showCoopLobby && showScoresModal && (
            <HighScoresModal
              hud={hud}
              onClose={() => {
                engineRef.current?.playMenuClick();
                setShowScoresModal(false);
              }}
            />
          )}

          {hud.mode === 'title' && !hud.startingRun && !showCoopLobby && titleStep === 'class_select' && introMode === 'none' && (
            <ClassSelectModal
              selectedClass={hud.selectedClass}
              activeModifier={hud.activeModifier}
              progression={progression}
              onSelectClass={(id) => engineRef.current?.setSelectedClass(id)}
              onSelectStartingUpgrade={(id) => engineRef.current?.setStartingUpgrade(id)}
              onSelectWeapon={(id) => engineRef.current?.setWeapon(id)}
              onSelectTrial={(trial) => engineRef.current?.setTrial(trial)}
              onSelectModifier={(mod) => engineRef.current?.setRunModifier(mod)}
              onStartRun={() => {
                requestNewRunWithIntro('solo');
              }}
              onBack={() => {
                engineRef.current?.playMenuClick();
                setTitleStep('main');
              }}
            />
          )}

          {hud.victoryModalOpen && (
            <VictoryModal
              hud={hud}
              onContinueEndless={() => engineRef.current?.continueEndlessAfterVictory()}
              onFinishRun={() => engineRef.current?.finishRunFromVictory()}
            />
          )}

          {hud.mode === 'upgrade' && !hud.isLocalCoop && (
            <UpgradeModal
              hud={hud}
              isCoop={hud.isCoop}
              isHost={!hud.isCoop || hud.coopIsHost}
              onSelect={(idx) => engineRef.current?.chooseUpgrade(idx)}
              onHover={(idx) => engineRef.current?.selectUpgradeIndex(idx)}
            />
          )}

          {hud.mode === 'paused' && !showOptionsModal && !showControlsModal && (
            <PauseModal
              muted={hud.muted}
              musicMuted={hud.musicMuted}
              isLocalCoop={hud.isLocalCoop}
              selectedClass={hud.selectedClass}
              weapon={hud.selectedWeapon}
              trial={hud.trial}
              activePowerUp={hud.activePowerUp}
              activeModifier={hud.activeModifier}
              activeUpgrades={hud.activeUpgrades}
              activeCurses={hud.activeCurses}
              relics={hud.relics}
              coopPlayers={hud.coopPlayers}
              onToggleSfx={() => engineRef.current?.toggleMute()}
              onToggleMusic={() => engineRef.current?.toggleMusicMute()}
              onOpenOptions={() => {
                engineRef.current?.playMenuClick();
                setShowOptionsModal(true);
              }}
              onOpenControls={() => setShowControlsModal(true)}
              onResume={() => engineRef.current?.togglePause()}
              onRestart={() => engineRef.current?.startNewRun()}
              onTitle={() => {
                setShowCoopLobby(false);
                setShowControlsModal(false);
                setTitleStep('main');
                engineRef.current?.returnToTitle();
              }}
            />
          )}

          {hud.mode === 'gameover' && (
            <GameOverModal
              hud={hud}
              isCoop={hud.isCoop}
              isHost={!hud.isCoop || hud.coopIsHost}
              onSaveScore={(initials) => engineRef.current?.saveLocalHighScore(initials)}
              onRestart={() => engineRef.current?.startNewRun()}
              onTitle={() => {
                setShowCoopLobby(false);
                setShowControlsModal(false);
                setTitleStep('main');
                engineRef.current?.returnToTitle();
              }}
            />
          )}

          {/* Subtle top-right Options button on Game Over */}
          {hud.mode === 'gameover' && (
            <div className="absolute top-2 right-2 sm:top-3.5 sm:right-3.5 flex items-center gap-1.5 pointer-events-auto z-20">
              <button
                type="button"
                tabIndex={-1}
                aria-label="Open options"
                title="Options"
                onClick={(e) => {
                  e.currentTarget.blur();
                  engineRef.current?.playMenuClick();
                  setShowOptionsModal(true);
                }}
                className="pixel-btn-icon w-7 h-7 sm:w-8 sm:h-8"
              >
                <PixelGearIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          )}
          {/* In-run world-anchored cream speech bubbles and biome caption plaques */}
          {hud.mode === 'playing' && !hud.victoryModalOpen && introMode === 'none' && (
            <StoryOverlay
              storyText={hud.storyText}
              defeating={Boolean(hud.defeating)}
              bossIntro={hud.bossIntro}
              storyBanner={hud.storyBanner}
              merchantBubble={hud.merchantBubble}
              inMerchantRoom={hud.inMerchantRoom}
              getAnchor={(target) => engineRef.current?.getStoryAnchor(target) ?? null}
              onDismissBossIntro={() => engineRef.current?.dismissBossIntro()}
              onBlip={(voice) => engineRef.current?.playTypeBlip(voice)}
            />
          )}
        </div>
      </div>

      {/* Full-viewport Co-op staging, simultaneous upgrade, and controls overlays */}
      {hud.mode === 'title' && !hud.startingRun && showCoopLobby && (
        <CoopLobbyModal
          hud={hud}
          localRoster={localRoster}
          controlSettings={localControls}
          connectedPads={hud.localConnectedPads ?? []}
          controlsOpen={showControlsModal}
          onChangeLocalRoster={(next) => {
            setLocalRoster(next);
            engineRef.current?.setLocalRoster(next);
          }}
          onOpenControls={() => setShowControlsModal(true)}
          onMenuSound={() => engineRef.current?.playMenuClick()}
          onStartLocal={() => {
            requestNewRunWithIntro('coop');
          }}
          onResumeSaved={() => {
            setShowCoopLobby(false);
            engineRef.current?.resumeSavedCoopRun(true);
          }}
          onSelectTrial={(trial) => engineRef.current?.setTrial(trial)}
          onSelectModifier={(mod) => engineRef.current?.setRunModifier(mod)}
          onClose={() => {
            setShowCoopLobby(false);
            setShowControlsModal(false);
            setTitleStep('main');
            engineRef.current?.returnToTitle();
          }}
        />
      )}

      {hud.mode === 'upgrade' && hud.isLocalCoop && (
        <LocalUpgradeModal
          hud={hud}
          controlSettings={localControls}
          onSelect={(pid, idx) => engineRef.current?.chooseLocalUpgrade(pid, idx)}
          onUnlock={(pid) => engineRef.current?.unlockLocalUpgrade(pid)}
        />
      )}

      {showControlsModal && (
        <ControlsRemapModal
          initialTab={showCoopLobby || hud.isLocalCoop ? 'kb' : 'solo'}
          settings={localControls}
          connectedPads={hud.localConnectedPads ?? []}
          onSave={(next) => {
            setLocalControls(next);
            engineRef.current?.setLocalControlSettings(next);
          }}
          onReset={() => {
            const defaults = engineRef.current?.resetLocalControlSettings();
            if (defaults) setLocalControls(defaults);
          }}
          onCaptureChange={(capturing) => {
            engineRef.current?.setLocalCaptureSuspended(capturing);
          }}
          onClose={() => setShowControlsModal(false)}
        />
      )}

      {showOptionsModal && !showControlsModal && (
        <OptionsModal
          soloKeys={localControls.solo}
          hud={hud}
          activeTab={optionsTab}
          onTabChange={setOptionsTab}
          onToggleSfx={() => engineRef.current?.toggleMute()}
          onToggleMusic={() => engineRef.current?.toggleMusicMute()}
          onChangeSfxVolume={(vol, preview) => engineRef.current?.setSfxVolume(vol, preview)}
          onChangeMusicVolume={(vol) => engineRef.current?.setMusicVolume(vol)}
          onToggleCrt={() => engineRef.current?.toggleCrt()}
          onChangeScreenShake={(mode) => engineRef.current?.setScreenShakeMode(mode)}
          onToggleHitFlashes={() => engineRef.current?.setHitFlashes(!hud.hitFlashes)}
          onToggleDamageNumbers={() => engineRef.current?.setDamageNumbers(!hud.damageNumbers)}
          onToggleVibration={() => engineRef.current?.setVibration(!hud.vibration)}
          onToggleDirectionalPointers={() =>
            engineRef.current?.setDirectionalPointers(!hud.directionalPointers)
          }
          onToggleStoryText={() => engineRef.current?.setStoryText(!hud.storyText)}
          onChangeTextSize={(size) => engineRef.current?.setTextSize(size)}
          onToggleGuide={(on) => engineRef.current?.setGuideEnabled(on)}
          onChangeTouchControlsMode={(mode) => engineRef.current?.setTouchControlsMode(mode)}
          onOpenControlsRemap={() => setShowControlsModal(true)}
          onResetSettings={() => engineRef.current?.resetSettings()}
          onClearHighScores={() => engineRef.current?.clearHighScores()}
          onClose={() => {
            engineRef.current?.playMenuClick();
            setShowOptionsModal(false);
            setOptionsTab('audio');
          }}
        />
      )}

      {/* 3-Panel Rhyming Intro (every new run when Story Text is ON, or Codex replay) */}
      {introMode !== 'none' && (
        <IntroModal
          replayOnly={introMode === 'replay'}
          panels={
            introMode === 'replay' && progression.awakeningSeen
              ? [...INTRO_PANELS, AWAKENING_PANEL]
              : INTRO_PANELS
          }
          onBlip={(voice) => engineRef.current?.playTypeBlip(voice)}
          onComplete={() => {
            engineRef.current?.playMenuClick();
            if (introMode === 'replay') {
              setIntroMode('none');
            } else {
              launchPendingRun(introMode);
            }
          }}
          onSkip={() => {
            engineRef.current?.playMenuClick();
            if (introMode === 'replay') {
              setIntroMode('none');
            } else {
              launchPendingRun(introMode);
            }
          }}
        />
      )}

      {/* The fifth stone: shown once, over the paused run */}
      {hud.awakeningOpen && introMode === 'none' && (
        <IntroModal
          panels={[AWAKENING_PANEL]}
          onBlip={(voice) => engineRef.current?.playTypeBlip(voice)}
          onComplete={() => engineRef.current?.dismissAwakening()}
          onSkip={() => engineRef.current?.dismissAwakening()}
        />
      )}

      {/* Offline connectivity indicator */}
      <OfflineIndicator />

      {/* Mobile-only on-screen touch controls (respects Options touch mode) */}
      {hud.mode === 'playing' &&
        !hud.defeating &&
        !hud.victoryModalOpen &&
        !hud.isLocalCoop &&
        hud.touchControlsMode !== 'off' && (
          <TouchControls
          mode={hud.touchControlsMode}
          onMove={(dx, dy) => engineRef.current?.setVirtualMove(dx, dy)}
          onAttack={() => engineRef.current?.triggerVirtualAttack()}
          onDash={() => engineRef.current?.triggerVirtualDash()}
          onSpecial={() => engineRef.current?.triggerVirtualSpecial()}
          specialRatio={hud.specialRatio}
          specialAccent={SPECIAL_DEFS[hud.selectedClass].accent}
          onAimChange={(locked) => engineRef.current?.setVirtualAimLock(locked)}
        />
      )}
    </main>
  );
}
