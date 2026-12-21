import { useEffect, useRef, useState } from 'react';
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
  PixelCrtIcon,
  PixelGearIcon,
  PixelHeart,
  PixelMusicIcon,
  PixelPauseIcon,
  PixelPowerUpIcon,
  PixelSoundIcon,
} from './components/PixelIcons';
import { OptionsModal } from './components/OptionsModal';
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
  CLASS_DEFS,
  CLASS_ORDER,
  COMBO_BREAK_CUE_MIN,
  COMBO_TIERS,
  createEmptyModifierScores,
  DEFAULT_USER_SETTINGS,
  getComboTierIndex,
  loadRecords,
  POWERUP_DEFS,
  POWERUP_EXPIRE_WARN_SECONDS,
} from './game/rules';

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
  directionalPointers:
    INITIAL_RECORDS.directionalPointers ?? DEFAULT_USER_SETTINGS.directionalPointers,
  touchControlsMode: INITIAL_RECORDS.touchControlsMode ?? DEFAULT_USER_SETTINGS.touchControlsMode,
  isBossWave: false,
  bossKind: 'crypt_knight',
  bossName: 'CRYPT KNIGHT',
  bossAccent: '#f7cf4f',
  bossHp: 0,
  bossMaxHp: 0,
  dashReadyRatio: 1,
  activePowerUp: null,
  selectedClass: INITIAL_RECORDS.selectedClass,
  upgradeChoices: [],
  selectedUpgradeIndex: 0,
  activeUpgrades: {},
  endReason: null,
  isCoop: false,
  coopStatus: 'idle',
  coopError: '',
  coopRoomCode: '',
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
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const [showControlsModal, setShowControlsModal] = useState(false);
  const [localRoster, setLocalRoster] = useState<LocalRosterSlot[]>(() => loadLocalRoster());
  const [localControls, setLocalControls] = useState<LocalControlSettings>(() =>
    loadLocalControlSettings()
  );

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

      if (showControlsModal || showOptionsModal) {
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
        const cur = CLASS_ORDER.indexOf(hud.selectedClass);
        const next = CLASS_ORDER[(cur + CLASS_ORDER.length - 1) % CLASS_ORDER.length];
        engineRef.current?.setSelectedClass(next);
      } else if (code === 'ArrowRight' || key === 'd') {
        e.preventDefault();
        const cur = CLASS_ORDER.indexOf(hud.selectedClass);
        const next = CLASS_ORDER[(cur + 1) % CLASS_ORDER.length];
        engineRef.current?.setSelectedClass(next);
      } else if ((code === 'Enter' || code === 'Space') && !(target instanceof HTMLButtonElement)) {
        e.preventDefault();
        engineRef.current?.beginSoloRunWithWipe();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hud.mode, hud.selectedClass, showCoopLobby, showControlsModal, showOptionsModal, showScoresModal, titleStep]);

  const coopAvailable =
    typeof window !== 'undefined' &&
    window.location.protocol !== 'file:' &&
    Boolean(window.location.host);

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
    <main className="relative w-screen h-screen overflow-hidden bg-[#0d0814] flex items-center justify-center font-pixel">
      {/* Crisp 16:9 scaled pixel viewport */}
      <div className="relative w-full h-full flex items-center justify-center">
        <div
          className="relative aspect-video w-full max-w-[min(100vw,calc(100vh*16/9))] max-h-[min(100vh,calc(100vw*9/16))] shadow-[0_0_0_3px_#1c1428,0_0_60px_rgba(13,8,20,0.95)]"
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
              className="pointer-events-none absolute inset-0 flex flex-col justify-between p-2 sm:p-3.5 transition-opacity duration-150"
              style={{
                opacity: hud.defeating
                  ? Math.max(0, 1 - (hud.defeatProgress ?? 0) * 1.9)
                  : 1,
              }}
            >
              {/* Top Perimeter Strip */}
              <div className="flex items-start justify-between gap-2">
                {/* Top-Left: Hearts + XP Bar (or compact 4P Local Co-op strip + Shared XP) */}
                <div className="flex flex-col gap-1.5 bg-[#0d0814]/88 px-2 py-1.5 shadow-[0_0_0_2px_#2e223d]">
                  {hud.isLocalCoop ? (
                    <div className="grid grid-cols-2 gap-x-2.5 gap-y-1 text-[6px] sm:text-[7px] tabular-nums">
                      {hud.coopPlayers.map((pl) => (
                        <div key={pl.id} className="flex items-center gap-1 whitespace-nowrap">
                          <span style={{ color: pl.downed ? '#9ea2b8' : pl.color }}>
                            P{pl.slot + 1}
                          </span>
                          <span className="text-[#f4eedc]">
                            {pl.downed ? 'DOWN' : `${pl.hp}/${pl.maxHp}`}
                          </span>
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
                            className="w-3.5 h-3.5 sm:w-5 sm:h-5"
                          />
                        );
                      })}
                    </div>
                  )}

                  {/* Segmented Shared XP Bar */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[7px] sm:text-[9px] text-[#38b6d6] pixel-text-shadow tabular-nums">
                      LV{hud.level}
                    </span>
                    <div className="w-20 sm:w-28 h-2 bg-[#1c1428] shadow-[inset_0_0_0_1px_#463959]">
                      <div
                        className="h-full bg-[#38b6d6] transition-[width] duration-150"
                        style={{ width: `${xpPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Online Co-op teammate status */}
                  {hud.isCoop && !hud.isLocalCoop && hud.coopPlayers.length > 1 && (
                    <div className="flex items-center gap-2 pt-0.5 text-[7px] tabular-nums">
                      {hud.coopPlayers.map((pl) => (
                        <div key={pl.id} className="flex items-center gap-1">
                          <span
                            className="inline-block w-2 h-2"
                            style={{ backgroundColor: pl.downed ? '#463959' : pl.color }}
                          />
                          <span
                            style={{ color: pl.downed ? '#9ea2b8' : pl.color }}
                          >
                            {pl.name.slice(0, 4)}
                          </span>
                          <span className="text-[#f4eedc]">
                            {pl.downed ? 'DOWN' : `${pl.hp}/${pl.maxHp}`}
                          </span>
                          {!pl.downed && pl.activePowerUp && (
                            <PixelPowerUpIcon
                              id={pl.activePowerUp.id}
                              className="w-2.5 h-2.5 shrink-0"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Top-Center: Wave, Coins, Score */}
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-3 sm:gap-5 bg-[#0d0814]/88 px-2.5 py-1.5 shadow-[0_0_0_2px_#2e223d] tabular-nums">
                    <div className="flex flex-col items-center">
                      <span className="text-[6px] sm:text-[7px] text-[#9ea2b8]">WAVE</span>
                      <span
                        className="text-[10px] sm:text-xs text-[#f7cf4f] pixel-text-shadow"
                        data-testid="hud-wave"
                      >
                        {hud.wave}
                      </span>
                    </div>
                    <div className="w-px h-5 bg-[#2e223d]" aria-hidden="true" />
                    <div className="flex items-center gap-1">
                      <PixelCoin className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span
                        className="text-[10px] sm:text-xs text-[#f4eedc] pixel-text-shadow"
                        data-testid="hud-coins"
                      >
                        {hud.coins}
                      </span>
                    </div>
                    <div className="hidden sm:flex flex-col items-center pl-1 border-l border-[#2e223d]">
                      <span className="text-[6px] sm:text-[7px] text-[#9ea2b8]">SCORE</span>
                      <span
                        className="text-[10px] sm:text-xs text-[#f4eedc] pixel-text-shadow"
                        data-testid="hud-score"
                      >
                        {hud.score}
                      </span>
                    </div>
                    {hud.isCoop && !hud.isLocalCoop && hud.coopRoomCode && (
                      <div
                        className="flex flex-col items-center pl-2 border-l border-[#2e223d]"
                        data-testid="hud-room"
                      >
                        <span className="text-[6px] sm:text-[7px] text-[#38b6d6]">
                          ROOM {hud.coopPlayers.length}/4
                        </span>
                        <span className="text-[10px] sm:text-xs text-[#f7cf4f] tracking-wider pixel-text-shadow">
                          {hud.coopRoomCode}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Top-Right: Square Utility Buttons + Prominent Combo Stack */}
                <div className="relative flex flex-col items-end">
                <div
                  className={`flex items-center gap-1.5 ${
                    hud.defeating ? 'pointer-events-none' : 'pointer-events-auto'
                  }`}
                >
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={hud.crt ? 'Disable CRT scanlines' : 'Enable CRT scanlines'}
                    title="CRT Scanlines"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      engineRef.current?.toggleCrt();
                    }}
                    className="pixel-btn-icon w-7 h-7 sm:w-8 sm:h-8"
                  >
                    <PixelCrtIcon active={hud.crt} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={hud.musicMuted ? 'Unmute music (N)' : 'Mute music (N)'}
                    title="Music [N]"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      engineRef.current?.toggleMusicMute();
                    }}
                    className="pixel-btn-icon w-7 h-7 sm:w-8 sm:h-8"
                  >
                    <PixelMusicIcon muted={hud.musicMuted} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={hud.muted ? 'Unmute sound effects (M)' : 'Mute sound effects (M)'}
                    title="SFX [M]"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      engineRef.current?.toggleMute();
                    }}
                    className="pixel-btn-icon w-7 h-7 sm:w-8 sm:h-8"
                  >
                    <PixelSoundIcon muted={hud.muted} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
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
                    className="absolute top-full right-0 mt-2 animate-combo-tier bg-[#0d0814]/88 px-2.5 sm:px-3 py-1.5 sm:py-2 min-w-[96px] sm:min-w-[132px] tabular-nums"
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
                      <span className="text-[7px] sm:text-[9px] text-[#f4eedc] pixel-text-shadow">
                        HIT{comboCount === 1 ? '' : 'S'}
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 mt-1 text-[6px] sm:text-[8px] whitespace-nowrap pixel-text-shadow">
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
                    className="absolute top-full right-0 mt-2 animate-combo-break bg-[#0d0814]/88 px-2.5 sm:px-3 py-1.5 tabular-nums text-right"
                    style={{
                      boxShadow: '0 0 0 2px #c92a3e, 0 0 12px rgba(201,42,62,0.45)',
                      borderLeft: '4px solid #c92a3e',
                    }}
                    data-testid="hud-combo-break"
                  >
                    <div className="text-[9px] sm:text-xs text-[#ff6b7a] pixel-text-shadow tracking-wider">
                      BREAK!
                    </div>
                    <div className="text-[6px] sm:text-[7px] text-[#9ea2b8] mt-0.5">
                      {comboBreak.broken} LOST
                    </div>
                  </div>
                ) : null}
                </div>
              </div>

              {/* Bottom Perimeter: Boss Health Bar (only when Boss is alive) + Dash readiness & active power-up */}
              <div className="flex items-end justify-between gap-3">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="hidden sm:flex items-center gap-1.5 bg-[#0d0814]/65 px-2 py-1 shadow-[0_0_0_1px_#2e223d]">
                    <span className="text-[7px] text-[#9ea2b8]">DASH</span>
                    <div className="w-14 h-1.5 bg-[#1c1428]">
                      <div
                        className="h-full transition-[width] duration-75"
                        style={{
                          width: `${Math.round(hud.dashReadyRatio * 100)}%`,
                          backgroundColor: hud.dashReadyRatio >= 0.99 ? '#f7cf4f' : '#8d48c4',
                        }}
                      />
                    </div>
                  </div>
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
                          className="text-[6px] sm:text-[7px] pixel-text-shadow"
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
                    className="flex-1 max-w-md mx-auto bg-[#0d0814]/82 px-3 py-1.5"
                    style={{ boxShadow: `0 0 0 2px ${hud.bossAccent}` }}
                    data-testid="boss-bar"
                  >
                    <div className="flex items-center justify-between text-[7px] sm:text-[8px] mb-1">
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

                <div className="hidden sm:flex items-center gap-2 text-[7px] text-[#9ea2b8] pixel-text-shadow tabular-nums">
                  <span>FOES {hud.enemiesRemaining}</span>
                </div>
              </div>
            </div>
          )}

          {/* Quiet skip hint shown once defeat skip unlocks */}
          {hud.defeating && hud.defeatSkipReady && (
            <div className="defeat-skip-hint pointer-events-none absolute bottom-3 sm:bottom-5 inset-x-0 flex justify-center z-20 px-4">
              <span className="text-[7px] sm:text-[8px] text-[#d6cfe3] pixel-text-shadow tracking-wide text-center">
                TAP OR PRESS ANY KEY TO SKIP
              </span>
            </div>
          )}

          {/* Screens & Modals */}
          {hud.mode === 'title' && !hud.startingRun && !showCoopLobby && titleStep === 'main' && (
            <TitleOverlay
              hud={hud}
              coopAvailable={coopAvailable}
              onPlay={() => {
                engineRef.current?.playMenuClick();
                setShowScoresModal(false);
                setTitleStep('class_select');
              }}
              onOpenCoop={() => {
                engineRef.current?.playMenuClick();
                setShowScoresModal(false);
                setShowCoopLobby(true);
              }}
              onOpenScores={() => {
                engineRef.current?.playMenuClick();
                setShowScoresModal(true);
              }}
              onOpenOptions={() => {
                engineRef.current?.playMenuClick();
                setShowOptionsModal(true);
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

          {hud.mode === 'title' && !hud.startingRun && !showCoopLobby && titleStep === 'class_select' && (
            <ClassSelectModal
              selectedClass={hud.selectedClass}
              activeModifier={hud.activeModifier}
              onSelectClass={(id) => engineRef.current?.setSelectedClass(id)}
              onSelectModifier={(mod) => engineRef.current?.setRunModifier(mod)}
              onStartRun={() => engineRef.current?.beginSoloRunWithWipe()}
              onBack={() => {
                engineRef.current?.playMenuClick();
                setTitleStep('main');
              }}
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

          {hud.mode === 'paused' && (
            <PauseModal
              muted={hud.muted}
              musicMuted={hud.musicMuted}
              isCoop={hud.isCoop}
              isLocalCoop={hud.isLocalCoop}
              isHost={!hud.isCoop || hud.coopIsHost}
              activeModifier={hud.activeModifier}
              activeUpgrades={hud.activeUpgrades}
              activeCurses={hud.activeCurses}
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

          {/* Subtle top-right CRT/Mute buttons on Title & Game Over screens */}
          {((hud.mode === 'title' && !hud.startingRun) || hud.mode === 'gameover') && (
            <div className="absolute top-2 right-2 sm:top-3.5 sm:right-3.5 flex items-center gap-1.5 pointer-events-auto z-20">
              <button
                type="button"
                tabIndex={-1}
                aria-label={hud.crt ? 'Disable CRT scanlines' : 'Enable CRT scanlines'}
                title="CRT Scanlines"
                onClick={(e) => {
                  e.currentTarget.blur();
                  engineRef.current?.toggleCrt();
                }}
                className="pixel-btn-icon w-7 h-7 sm:w-8 sm:h-8"
              >
                <PixelCrtIcon active={hud.crt} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                aria-label={hud.musicMuted ? 'Unmute music (N)' : 'Mute music (N)'}
                title="Music [N]"
                onClick={(e) => {
                  e.currentTarget.blur();
                  engineRef.current?.toggleMusicMute();
                }}
                className="pixel-btn-icon w-7 h-7 sm:w-8 sm:h-8"
              >
                <PixelMusicIcon muted={hud.musicMuted} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                aria-label={hud.muted ? 'Unmute sound effects (M)' : 'Mute sound effects (M)'}
                title="SFX [M]"
                onClick={(e) => {
                  e.currentTarget.blur();
                  engineRef.current?.toggleMute();
                }}
                className="pixel-btn-icon w-7 h-7 sm:w-8 sm:h-8"
              >
                <PixelSoundIcon muted={hud.muted} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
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
        </div>
      </div>

      {/* Full-viewport Co-op staging, simultaneous upgrade, and controls overlays */}
      {hud.mode === 'title' && !hud.startingRun && showCoopLobby && (
        <CoopLobbyModal
          hud={hud}
          coopAvailable={coopAvailable}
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
            setShowCoopLobby(false);
            engineRef.current?.startLocalCoop();
          }}
          onCreate={(name) => engineRef.current?.startCoop({ create: true, name })}
          onJoin={(roomCode, name) => engineRef.current?.startCoop({ roomCode, name })}
          onSelectClass={(id) => engineRef.current?.setSelectedClass(id)}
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
          hud={hud}
          onToggleSfx={() => engineRef.current?.toggleMute()}
          onToggleMusic={() => engineRef.current?.toggleMusicMute()}
          onChangeSfxVolume={(vol, preview) => engineRef.current?.setSfxVolume(vol, preview)}
          onChangeMusicVolume={(vol) => engineRef.current?.setMusicVolume(vol)}
          onToggleCrt={() => engineRef.current?.toggleCrt()}
          onChangeScreenShake={(mode) => engineRef.current?.setScreenShakeMode(mode)}
          onToggleHitFlashes={() => engineRef.current?.setHitFlashes(!hud.hitFlashes)}
          onToggleDamageNumbers={() => engineRef.current?.setDamageNumbers(!hud.damageNumbers)}
          onToggleDirectionalPointers={() =>
            engineRef.current?.setDirectionalPointers(!hud.directionalPointers)
          }
          onChangeTouchControlsMode={(mode) => engineRef.current?.setTouchControlsMode(mode)}
          onOpenControlsRemap={() => setShowControlsModal(true)}
          onResetSettings={() => engineRef.current?.resetSettings()}
          onClearHighScores={() => engineRef.current?.clearHighScores()}
          onClose={() => {
            engineRef.current?.playMenuClick();
            setShowOptionsModal(false);
          }}
        />
      )}

      {/* Mobile-only on-screen touch controls (respects Options touch mode) */}
      {hud.mode === 'playing' && !hud.defeating && !hud.isLocalCoop && hud.touchControlsMode !== 'off' && (
        <TouchControls
          mode={hud.touchControlsMode}
          onMove={(dx, dy) => engineRef.current?.setVirtualMove(dx, dy)}
          onAttack={() => engineRef.current?.triggerVirtualAttack()}
          onDash={() => engineRef.current?.triggerVirtualDash()}
          onAimChange={(locked) => engineRef.current?.setVirtualAimLock(locked)}
        />
      )}
    </main>
  );
}
