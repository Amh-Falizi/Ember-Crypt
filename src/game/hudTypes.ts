import type { WeaponId } from './weapons';
import {
  ActivePowerUp,
  BossKind,
  ClassId,
  ComboTierId,
  CurseId,
  GameMode,
  LocalScoreEntry,
  PedestalKind,
  RunModifierId,
  ScreenShakeMode,
  TextSize,
  TouchControlsMode,
  UpgradeDef,
  UpgradeId,
} from './rules';
import type { RelicId } from './relics';
import { ConnectedPadInfo, LocalDeviceId } from './localInput';
import type { SavedCoopRun } from './coopSave';
import { DailyRunConfig, FeatId, ProgressionData, SavedSoloRun } from './progression';
import type {
  BossIntroSnapshot,
  MerchantBubbleSnapshot,
  StoryBannerSnapshot,
} from './story';

export interface NearbyPedestalInfo {
  label: string;
  subLabel: string;
  kind: PedestalKind;
  cost: number;
  canAfford: boolean;
  accent: string;
  curseId?: CurseId;
}

export interface HudSnapshot {
  mode: GameMode;
  hp: number;
  maxHp: number;
  xp: number;
  xpToNext: number;
  level: number;
  wave: number;
  enemiesRemaining: number;
  coins: number;
  kills: number;
  score: number;
  highScore: number;
  bestWave: number;
  combo?: number;
  maxCombo?: number;
  comboTier?: ComboTierId;
  comboLabel?: string;
  comboAccent?: string;
  comboScoreMult?: number;
  comboXpMult?: number;
  comboDamageMult?: number;
  highScores: LocalScoreEntry[];
  highScoresByModifier: Record<RunModifierId, LocalScoreEntry[]>;
  activeModifier: RunModifierId;
  lastInitials: string;
  lastRunId: string | null;
  savedRunId: string | null;
  qualifiesForHighScore: boolean;
  muted: boolean;
  musicMuted: boolean;
  sfxVolume: number;
  musicVolume: number;
  crt: boolean;
  screenShake: ScreenShakeMode;
  hitFlashes: boolean;
  damageNumbers: boolean;
  vibration: boolean;
  directionalPointers: boolean;
  storyText: boolean;
  touchControlsMode: TouchControlsMode;
  textSize: TextSize;
  /** The first-run hint on screen, if any. */
  guideText?: string | null;
  storyBanner?: StoryBannerSnapshot | null;
  bossIntro?: BossIntroSnapshot | null;
  merchantBubble?: MerchantBubbleSnapshot | null;
  isBossWave: boolean;
  bossKind?: BossKind;
  bossName: string;
  bossAccent: string;
  bossHp: number;
  bossMaxHp: number;
  dashReadyRatio: number;
  /** 0 to 1; the special move can be used at 1. */
  specialRatio: number;
  selectedClass: ClassId;
  upgradeChoices: UpgradeDef[];
  selectedUpgradeIndex: number;
  /** Shown in place of the level when the upgrade is a room's gift. */
  upgradeGift: string | null;
  activeUpgrades: Partial<Record<UpgradeId, number>>;
  activePowerUp?: ActivePowerUp | null;
  inMerchantRoom?: boolean;
  activeCurses?: CurseId[];
  relics?: RelicId[];
  comboGuardCharges?: number;
  nearbyPedestal?: NearbyPedestalInfo | null;
  endReason: 'defeat' | 'victory' | null;
  victoryModalOpen?: boolean;
  /** The win was over the Ember Tyrant, not one of the wardens. */
  victoryOverTyrant?: boolean;
  /** The trial this win opened, or 0. */
  openedTrial?: number;
  /** The trial of the run being played. */
  trial?: number;
  selectedWeapon?: WeaponId;
  /** The fifth stone was just won: show its story panel over the paused game. */
  awakeningOpen?: boolean;
  endlessActive?: boolean;
  dailyConfig?: DailyRunConfig;
  activeDailyDateKey?: string | null;
  savedSoloRun?: SavedSoloRun | null;
  savedCoopRun?: SavedCoopRun | null;
  progression?: ProgressionData;
  recentFeat?: FeatId | null;
  startingRun?: boolean;
  defeating?: boolean;
  defeatProgress?: number;
  defeatSkipReady?: boolean;
  // Co-op multiplayer metadata
  isCoop: boolean;
  coopPlayerId: string;
  coopSlot: number;
  coopIsHost: boolean;
  coopPlayers: Array<{
    id: string;
    slot: number;
    name: string;
    classId: ClassId;
    weapon?: WeaponId;
    hp: number;
    maxHp: number;
    downed: boolean;
    color: string;
    specialRatio: number;
    activePowerUp?: ActivePowerUp | null;
    activeUpgrades?: Partial<Record<UpgradeId, number>>;
  }>;
  // Local couch co-op metadata
  isLocalCoop?: boolean;
  localUpgradeStates?: Array<{
    playerId: string;
    slot: number;
    name: string;
    classId: ClassId;
    color: string;
    deviceId: LocalDeviceId;
    choices: UpgradeDef[];
    cursorIndex: number;
    lockedIndex: number | null;
    activeUpgrades: Partial<Record<UpgradeId, number>>;
  }>;
  localConnectedPads?: ConnectedPadInfo[];
}
