import { getKillerName, nameFoe, RunRecord } from './runLog';
import { getRunRules, promoteElites, raisePrices } from './runRules';
import { sanitizeTrial } from './trials';
import { drawFlameShot, drawQuarrel } from './weaponShots';
import {
  CLASS_WEAPONS,
  DASH_STRIKE_SECONDS,
  getSwingSeconds,
  sanitizeWeapon,
  WEAPON_DEFS,
  WeaponId,
} from './weapons';
import { GameOverSceneRenderer } from './gameOverScene';
import { MusicTrack, RetroAudio } from './audio';
import { PALETTE_HEX } from './palette';
import { TitleSceneRenderer } from './titleScene';
import { renderRoomBackgroundCanvas } from './arenaRenderer';
import { HudSnapshot, NearbyPedestalInfo } from './hudTypes';
import {
  drawAimLockChevron as drawAimLockChevronImpl,
  drawBurstRings as drawBurstRingsImpl,
  drawChamberDoors as drawChamberDoorsImpl,
  drawChamberWipe as drawChamberWipeImpl,
  drawFinisherPrimedGlint as drawFinisherPrimedGlintImpl,
  drawCinderGlobs,
  drawEmberDarkness,
  drawFoeWarnings,
  drawLavaPools as drawLavaPoolsImpl,
  drawMerchantKeeper as drawMerchantKeeperImpl,
  drawMiniText as drawMiniTextImpl,
  drawPedestals as drawPedestalsImpl,
  drawShieldPlate as drawShieldPlateImpl,
  drawShiftBlockFloor as drawShiftBlockFloorImpl,
  drawShiftBlockSolid as drawShiftBlockSolidImpl,
  drawSlashArc as drawSlashArcImpl,
  drawVolatileFuse as drawVolatileFuseImpl,
} from './worldEffectsRenderer';
import {
  clearSavedSoloRun,
  createSeededRng,
  hashStringToSeed,
  DailyRunConfig,
  FeatId,
  getDailyRunConfig,
  getDailyScoresForDate,
  getUpgradeSynergies,
  insertDailyHighScore,
  isVictoryMilestoneWave,
  loadProgression,
  loadSavedSoloRun,
  ProgressionData,
  recordProgressionBossDefeated,
  recordProgressionEnemySeen,
  SavedSoloRun,
  saveProgression,
  saveSoloRun,
  getUnlockedStartingUpgrades,
  isClassUnlocked,
  unlockFeat,
  DEAD_EYE_WAVE,
  getChosenWeapon,
  isWeaponUnlocked,
  KATANA_COMBO,
  openNextTrial,
  PYRE_KILLS,
  recordRun,
} from './progression';
import {
  countWardensSlain,
  BIOME_BANNERS,
  BOSS_INTRO_PAUSE_SECONDS,
  BOSS_STORY,
  EMBER_STONES,
  isTrueEndingUnlocked,
  BossIntroSnapshot,
  CLASS_STORY,
  DialogueVoice,
  MERCHANT_ACCENT,
  MERCHANT_BROKE_QUIPS,
  MERCHANT_NPC_X,
  MERCHANT_NPC_Y,
  MERCHANT_PURCHASE_QUIPS,
  MERCHANT_RESTOCK_QUIPS,
  MerchantBubbleSnapshot,
  nextRotatingQuip,
  pickMerchantGreeting,
  SHRINE_STORY,
  SHRINE_WHISPER_RADIUS,
  StoryAnchorTarget,
  StoryBannerKind,
  StoryBannerSnapshot,
} from './story';
export type { HudSnapshot, NearbyPedestalInfo };
import {
  ActivePowerUp,
  addXp,
  applyComboDamageBonus,
  applyComboScoreBonus,
  applyComboXpBonus,
  applyEliteModifiers,
  applyUpgrade,
  ARENA_PILLARS,
  ARENA_SPIKES,
  BIOME_DEFS,
  BiomeId,
  BossKind,
  buildMeleeSlashSchedule,
  buildWavePlan,
  createCinderPools,
  isLavaProof,
  BossProgress,
  FoeFx,
  healFromSpores,
  isBiomeFoe,
  SHADE_STRIKE_RADIUS,
  SHADE_WINDUP_SECONDS,
  sporeRadius,
  stepCinderToad,
  stepRimeRam,
  stepSporecap,
  stepTombShade,
  Vec2,
  CHAMBER_WIPE_SECONDS,
  ChamberDoorDef,
  CLASS_DEFS,
  ClassId,
  COMBO_BREAK_CUE_MIN,
  COMBO_TIERS,
  ComboTierId,
  computeDerivedCombat,
  computeEnemyHpScale,
  applyModifierMaxHp,
  getHitDamage,
  getHitInvulnSeconds,
  getMaxFoesAlive,
  getSpawnInterval,
  getWaveClearHeal,
  getModifierEnemyHpMult,
  computeShatterDamage,
  computeThermalShockDamage,
  computeWildfireDamage,
  createEmptyModifierScores,
  createInitialShiftBlocks,
  createInitialStats,
  CURSE_DEFS,
  CurseId,
  DEFAULT_TITLE_PROPS,
  DOOR_TRIGGER_RADIUS,
  DoorSide,
  ENEMY_BURN_TICK_INTERVAL,
  EnemyKind,
  findRandomLavaEruptionSpot,
  FINISHER_SPECS,
  GAME_H,
  GAME_W,
  GameMode,
  generateWaveLayout,
  getBossDef,
  getComboTier,
  getComboTierIndex,
  findRestingSpot,
  getDoorSpawnPoint,
  getDoorwayAprons,
  getEnemyBaseStats,
  getLavaEnemyBurnDamage,
  getMeleeStrikeSpecs,
  getMerchantUpgradeCost,
  getScoresForModifier,
  getShapeBlockedRects,
  getShapeChasmRects,
  getShapeTile,
  getVolatileBlastEnemyDamage,
  insertHighScore,
  insertModifierHighScore,
  isAreaWalkable,
  isChamberClearWave,
  isPointInLavaPool,
  isPointInSolidRock,
  isPointInSlashArc,
  isShieldBlockingHit,
  isSpikePhaseDangerous,
  LAVA_TELEGRAPH_SECONDS,
  LavaPoolDef,
  loadRecords,
  LocalScoreEntry,
  MerchantPedestal,
  normalizeVector,
  oppositeDoorSide,
  PEDESTAL_BUY_SECONDS,
  PEDESTAL_TRIGGER_RADIUS,
  isDeepFoe,
  isFreePedestal,
  pickBossForWave,
  pickRandomBossKind,
  pickShapeEnemySpawnPoint,
  PillarDef,
  PlayerStats,
  POWERUP_BLINK_SECONDS,
  POWERUP_DEFS,
  POWERUP_EXPIRE_WARN_SECONDS,
  POWERUP_TTL_SECONDS,
  PowerUpId,
  ProjectileStyle,
  qualifiesForHighScores,
  Rect,
  resolveAttackHit,
  resolveProjectileAngles,
  resolveWorldObstacles,
  RICOCHET_SEARCH_RADIUS,
  rollChamberDoors,
  rollMerchantRoomPedestals,
  rollPostBossPedestals,
  rollPowerUpDrop,
  rollUpgradeChoices,
  ROOM_BOTTOM,
  ROOM_GRID_COLS,
  ROOM_GRID_ROWS,
  DASH_SECONDS,
  DASH_SPEED,
  HERO_STRIDE,
  ROOM_LEFT,
  ROOM_RIGHT,
  ROOM_SHAPE_DEFS,
  ROOM_TOP,
  RoomShapeId,
  RUN_MODIFIER_DEFS,
  RunModifierId,
  DEFAULT_USER_SETTINGS,
  getScreenShakeScale,
  sanitizeClassId,
  sanitizeInitials,
  sanitizeRunModifier,
  sanitizeScreenShakeMode,
  sanitizeTouchControlsMode,
  sanitizeVolume,
  saveRecords,
  scaleCoinValue,
  ScheduledMeleeStrike,
  ScreenShakeMode,
  SHATTER_RADIUS,
  SHIELDBEARER_BLOCK_MULT,
  SHIELDBEARER_SWING_SECONDS,
  SHIFT_INTERVAL_MAX,
  TextSize,
  TouchControlsMode,
  SHIFT_INTERVAL_MIN,
  SHIFT_TELEGRAPH_SECONDS,
  ShiftBlockDef,
  shouldSlimeSplit,
  BONE_BOOMERANG_ELITE_MAX_DIST,
  BONE_BOOMERANG_ELITE_SPEED,
  BONE_BOOMERANG_MAX_DIST,
  BONE_BOOMERANG_SPEED,
  BoomerangPhase,
  SpawnModifier,
  SpikeDef,
  stepArrowBallistics,
  stepAttackCombo,
  stepBoomerangBone,
  stepShiftBlocks,
  THERMAL_SHOCK_RADIUS,
  tickLavaPools,
  TILE,
  triggerRandomShift,
  UpgradeDef,
  UpgradeId,
  UPGRADE_POOL,
  VOLATILE_BLAST_PLAYER_DAMAGE,
  VOLATILE_BLAST_RADIUS,
  VOLATILE_FUSE_SECONDS,
  VOLATILE_TRIGGER_RADIUS,
} from './rules';
import {
  BOMB_HEART_RADIUS,
  bombHeartDamage,
  Decoy,
  DECOY_COOLDOWN_SECONDS,
  DECOY_SECONDS,
  HOURGLASS_HP,
  HOURGLASS_INVULN_SECONDS,
  relicDamageMult,
  RelicId,
  rollRelicPedestals,
  canHeal,
  isStabbed,
  spendHourglass,
  spikeStabDamage,
  SPIKE_STAB_SECONDS,
  winterCrownFactor,
  WINTER_CROWN_RADIUS,
  RELIC_DEFS,
} from './relics';
import {
  armouredDamage,
  isOnBeam,
  stepDeepFoe,
  WISP_BEAM_HALF_WIDTH,
} from './deepFoes';
import {
  applyExecute,
  chargeAttack,
  FALL_RADIUS,
  getSkills,
  getWardOrbs,
  HEAVY_REST_SECONDS,
  skillDamage,
  SkillFx,
  THORNS_RADIUS,
  WARD_HIT_SECONDS,
  WARD_ORB_RADIUS,
} from './skills';
import {
  createSpecialVisual,
  drawSpecialAir,
  drawSpecialGround,
  drawSpecialReady,
  drawSurpriseRoom,
  drawSurviveTimer,
  SpecialVisual,
  stepSpecialVisuals,
} from './specialFxRenderer';
import {
  addCharge,
  BELL_CHARGE,
  blocksAttack,
  chargeSpecial,
  createSpecialState,
  getLeapHeight,
  getSpecialPower,
  isVanished,
  LEAP_SECONDS,
  SPECIAL_BUFFER_SECONDS,
  SPECIAL_DEFS,
  SPECIAL_FULL,
  SpecialFx,
  SpecialFxEvent,
  SpecialPower,
  stepSpecial,
  VANISH_SPEED,
  countRingKills,
} from './specials';
import {
  addSurpriseDoor,
  clearDiceTable,
  createSurprisePedestals,
  createSurpriseRoom,
  DICE_BLOOD_PRICE,
  DiceRoll,
  getMirrorSpot,
  getUpgradeGift,
  getSurpriseFoeLimit,
  getSurpriseGold,
  getSurpriseSpawnSeconds,
  isDiceWin,
  planSurpriseFight,
  SOUL_BLOOD_PRICE,
  startsAtOnce,
  stepDice,
  SURPRISE_DEFS,
  SurpriseKind,
  SurpriseRoom,
  SURVIVE_SECONDS,
  throwDice,
} from './surpriseRooms';
import { getTyrantPhase, stepEmberTyrant } from './tyrant';
import {
  NetEvent,
  NetRoomSnapshot,
  PLAYER_SLOT_COLORS,
} from './protocol';
import { getGuideText, Guide, GUIDE_STEPS, GuideInput } from './guide';
import {
  areDevicesReady,
  clearSavedCoopRun,
  CoopRunState,
  getActiveSlots,
  loadSavedCoopRun,
  rewindToWaveStart,
  SavedCoopRun,
  storeCoopRun,
} from './coopSave';
import { CoopRoom } from './coopServer';
import { getAttackFrame, getHeroSpritesForClassAndSlot } from './heroSprites';
import { handlePadMenuInput } from './padMenu';
import {
  ConnectedPadInfo,
  createDefaultLocalControlSettings,
  getChosenSoloAction,
  getSoloAction,
  loadKeyLabels,
  LocalAction,
  LocalControlSettings,
  LocalDeviceId,
  LocalInputManager,
  LocalRosterSlot,
  loadLocalControlSettings,
  loadLocalRoster,
  saveLocalControlSettings,
  saveLocalRoster,
} from './localInput';
import {
  getSpriteBank,
  SpriteBank,
  SpriteVariant,
} from './sprites';
import { Rumble, RumbleKind } from './rumble';
import { getShadowCanvas } from './mirrorSprite';
import {
  isInMirrorCut,
  MIRROR_CUT_RADIUS,
  MIRROR_QUAKE_RADIUS,
  MIRROR_STRIKE_SECONDS,
  stepMirror,
} from './mirrorFoe';
import { BOSS_FRAME, FOE_FRAME, getFoeHeight, getFoeSprite, type FoeFrame, type FoePose } from './foeSprites';

const DEFEAT_DURATION_SECONDS = 2.6;
const DEFEAT_REDUCED_DURATION_SECONDS = 1.0;
const DEFEAT_SKIP_AFTER_SECONDS = 0.6;
const DEFEAT_REDUCED_SKIP_AFTER_SECONDS = 0.25;
const GAMEOVER_REVEAL_SECONDS = 0.55;

/** What the renderer needs to know about an enemy, from the solo world or a co-op snapshot. */
type FoeDrawData = Pick<
  EnemyEntity,
  'id' | 'kind' | 'state' | 'stateTimer' | 'hopPhase' | 'facingLeft' | 'aimX' | 'aimY' | 'heroClass' | 'heroWeapon' | 'heroSlot' | 'shieldAngle' | 'swingTimer' | 'fuseTimer'
> & { lunging: boolean };

/** How long the shieldbearer's cut mark shows, from the moment he hits. */
const FOE_CUT_SECONDS = 0.2;
const WALK_CYCLE = ['idle0', 'idle1', 'idle2', 'idle3'] as const;
/** How long the pictures of an attack stay up: drawing back, the swing, and the follow-through. */
const FOE_DRAW_BACK_SECONDS = 0.14;
const FOE_STRIKE_SECONDS = 0.08;
const FOE_FOLLOW_SECONDS = 0.28;

/** A vanished Rogue stays faintly visible, so the player does not lose track. */
const VANISHED_ALPHA = 0.28;
const BLACKOUT_LIGHT_RADIUS = 58;
const SPECIAL_RUMBLES: Partial<Record<SpecialFx, RumbleKind>> = {
  ready: 'hit',
  slam: 'heavy',
  aftershock: 'heavy',
  vanish: 'hit',
  strike: 'heavy',
  ring: 'heavy',
  rain: 'hurt',
};

const getHeadHeight = (kind: Exclude<EnemyKind, 'boss'>) => (kind === 'mirrorShade' ? 26 : getFoeHeight(kind));

function getFacing(angle: number): 'down' | 'up' | 'left' | 'right' {
  const x = Math.cos(angle);
  const y = Math.sin(angle);
  if (Math.abs(x) >= Math.abs(y)) return x < 0 ? 'left' : 'right';
  return y < 0 ? 'up' : 'down';
}

/** One hop of a slime: gathers itself, springs up, hangs in the air, comes down. */
function getHopFrame(phase: number): FoePose {
  const height = Math.sin(phase);
  if (height > 0.8) return 'idle0';
  if (height < -0.1) return 'idle1';
  return Math.cos(phase) > 0 ? 'idle2' : 'idle3';
}

/** Puts a boss's speech bubble above its head. */
const BOSS_SPEECH_OFFSET = 50;

/** How high each enemy bounces as it moves, in pixels. */
const HOP_HEIGHT: Partial<Record<EnemyKind, number>> = {
  slime: 3,
  miniSlime: 2,
  volatile: 2.5,
  cinderToad: 3,
  lanternWisp: 3,
  sporecap: 2,
  tombShade: 1,
  rimeRam: 1,
  gravebinder: 1,
  cryptColossus: 1,
};

interface EnemyEntity {
  id: number;
  kind: EnemyKind;
  bossKind?: BossKind;
  bossAction?: 'slam' | 'charge' | 'ring' | 'erupt' | 'volley' | 'summon' | 'blink' | 'spore';
  tyrantPhase?: number;
  spikeTimer?: number;
  wardTimer?: number;
  /** The Gravebinder that raised this enemy. */
  risenBy?: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  speed: number;
  xp: number;
  coins: number;
  score: number;
  damage: number;
  flashTimer: number;
  knockX: number;
  knockY: number;
  state: 'idle' | 'telegraph' | 'attack' | 'recover';
  stateTimer: number;
  cooldown: number;
  hopPhase: number;
  aimX: number;
  aimY: number;
  facingLeft: boolean;
  dyingTimer: number;
  spawnAnimTimer?: number;
  slashHitIds: number;
  lavaBurnTimer: number;
  burnTimer: number;
  burnTickTimer: number;
  burnTickDamage: number;
  slowTimer: number;
  slowFactor: number;
  bossMidDropDone?: boolean;
  isElite?: boolean;
  isChampion?: boolean;
  shieldAngle?: number;
  swingTimer?: number;
  fuseTimer?: number;
  detonated?: boolean;
  chain?: number;
  chargeFrom?: { x: number; y: number; dt: number };
  heroClass?: ClassId;
  heroWeapon?: WeaponId;
  heroSlot?: number;
  quaking?: boolean;
}

interface PropEntity {
  id: number;
  kind: 'crate' | 'pot';
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  flashTimer: number;
}

interface ProjectileEntity {
  /** Who fired it, for enemy shots. */
  by?: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  damage: number;
  angle: number;
  owner: 'player' | 'enemy';
  style: ProjectileStyle;
  pierce: number;
  knockSpeed: number;
  hitEnemyIds: Set<number>;
  dist?: number;
  drop?: number;
  dropVy?: number;
  dropStartDist?: number;
  maxDist?: number;
  finisher?: boolean;
  splashRadius?: number;
  splashDamageRatio?: number;
  bouncesLeft?: number;
  boomerangPhase?: BoomerangPhase;
  ownerEnemyId?: number;
  originX?: number;
  originY?: number;
  outboundDirX?: number;
  outboundDirY?: number;
  boneSpeed?: number;
  hitPlayerThisPass?: boolean;
}

interface PickupEntity {
  kind: 'coin' | 'xp' | 'heart' | 'powerup';
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  life: number;
  phase: number;
  powerUpId?: PowerUpId;
}

interface SlashArcEffect {
  id: number;
  x: number;
  y: number;
  angle: number;
  radius: number;
  timer: number;
  duration: number;
  color: string;
  sweep?: number;
  handIndex?: number;
  finisher?: boolean;
}

interface ShockwaveEffect {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  duration: number;
  hitPlayer: boolean;
}

interface Afterimage {
  x: number;
  y: number;
  facing: 'down' | 'up' | 'left' | 'right';
  life: number;
  maxLife: number;
  classId?: ClassId;
  slot?: number;
}

interface PropBreakAnim {
  kind: 'crate' | 'pot';
  x: number;
  y: number;
  timer: number;
  duration: number;
}

interface FlamePatch {
  x: number;
  y: number;
  life: number;
  tickTimer: number;
  damage: number;
}

interface LightningBolt {
  points: { x: number; y: number }[];
  life: number;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
}

interface FloatingText {
  active: boolean;
  text: string;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

const TORCH_POSITIONS = [
  { x: 46, y: 12 },
  { x: 102, y: 12 },
  { x: 218, y: 12 },
  { x: 274, y: 12 },
  { x: 16, y: 80 },
  { x: 304, y: 80 },
];

const PARTICLE_POOL_SIZE = 180;
const FLOAT_TEXT_POOL_SIZE = 32;

const DEFAULT_SPIKE_OFFSETS = [0, 1.05, 2.1, 3.15];

const WON_STONE_SECONDS = 2.2;

/** Co-op saves this often, and straight away at the moments below. */
const COOP_SAVE_SECONDS = 1;
const COOP_SAVE_EVENTS = new Set<NetEvent['type']>([
  'wave',
  'doors_open',
  'chamber_enter',
  'purchase',
  'shrine_accept',
  'levelup',
  'victory',
]);

export class EmberCryptEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sprites: SpriteBank;
  private roomBg: HTMLCanvasElement;
  private roomBgKey = 'crypt:hall';
  private biome: BiomeId = 'crypt';
  private roomShape: RoomShapeId = 'hall';
  private carvedWalls: Rect[] = [];
  private shiftBlocks: ShiftBlockDef[] = [];
  private shiftTimer = 9.0;
  private doors: ChamberDoorDef[] = [];
  private doorsOpen = false;
  private entrySide: DoorSide = 'south';
  private pendingForcedBossKind?: BossKind;
  /** 0 to 1: how far the Ember Tyrant's darkness has closed in. */
  private tyrantDark = 0;
  private inMerchantRoom = false;
  private surprise: SurpriseRoom | null = null;
  private roomDark = 0;
  private special = createSpecialState();
  private specialVisuals: SpecialVisual[] = [];
  private activeCurses: CurseId[] = [];
  private relics: RelicId[] = [];
  private decoy?: Decoy;
  private decoyCooldown = 0;
  private pedestals: MerchantPedestal[] = [];
  private merchantRerollCount = 0;
  private merchantBuysInVisit = 0;
  private pedestalDeniedCooldown = new Map<number, number>();
  private wipeActive = false;
  private wipeProgress = 0;
  private wipeSwapped = false;
  private wipeSide: DoorSide = 'north';
  private wipeKind: 'door' | 'solo_start' | 'coop_start' = 'door';
  private pendingDoorTransition: ChamberDoorDef | null = null;
  private titleScene: TitleSceneRenderer;
  private gameOverScene: GameOverSceneRenderer;
  private audio: RetroAudio;
  private currentMusicTrack: MusicTrack = 'menu';
  private titleView: 'main' | 'class_select' | 'coop_lobby' = 'main';
  private onHudUpdate: (snapshot: HudSnapshot) => void;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsedTime = 0;
  private hudEmitTimer = 0;

  private mode: GameMode = 'title';
  private selectedClass: ClassId = 'knight';
  /** The weapon of the current run. */
  private selectedWeapon: WeaponId = 'broadsword';
  /** The trial of the current run; 0 is the plain game. */
  private activeTrial = 0;
  /** The trial the last win opened, for the victory screen. */
  private openedTrial = 0;
  /** Time played in the current solo run. */
  private runSeconds = 0;
  private lastHitBy: string | null = null;
  /** Counts down after a dash; a katana cut in this time hits harder. */
  private dashStrikeTimer = 0;
  private savedSelectedClass: ClassId = 'knight';
  private selectedModifier: RunModifierId = 'standard';
  private savedSelectedModifier: RunModifierId = 'standard';
  private stats: PlayerStats = createInitialStats('knight');
  private highScore = 0;
  private bestWave = 0;
  private highScores: LocalScoreEntry[] = [];
  private highScoresByModifier: Record<RunModifierId, LocalScoreEntry[]> = createEmptyModifierScores();
  private lastInitials = '';
  private currentRunSeq = 0;
  private savedRunId: string | null = null;
  private lastRunSnapshot: {
    runId: string;
    score: number;
    wave: number;
    kills: number;
    gold: number;
    classId: ClassId;
    mode: 'solo' | 'coop';
    modifier: RunModifierId;
  } | null = null;
  private crt = true;
  private screenShake: ScreenShakeMode = DEFAULT_USER_SETTINGS.screenShake;
  private hitFlashes = DEFAULT_USER_SETTINGS.hitFlashes;
  private damageNumbers = DEFAULT_USER_SETTINGS.damageNumbers;
  private rumble = new Rumble();
  private directionalPointers = DEFAULT_USER_SETTINGS.directionalPointers;
  private storyText = DEFAULT_USER_SETTINGS.storyText;
  private touchControlsMode: TouchControlsMode = DEFAULT_USER_SETTINGS.touchControlsMode;
  private textSize = DEFAULT_USER_SETTINGS.textSize;
  private optionsModalOpen = false;
  private wasPausedBeforeOptions = false;
  private storySeq = 1;
  private storyBanner: StoryBannerSnapshot | null = null;
  private bossIntro: BossIntroSnapshot | null = null;
  private merchantBubble: MerchantBubbleSnapshot | null = null;
  private merchantBuyQuipIdx = -1;
  private merchantBrokeQuipIdx = -1;
  private merchantRestockQuipIdx = -1;
  private lastBiomeBannerShown: BiomeId | null = null;
  private whisperedShrineIds = new Set<number>();
  private bossHalfSpokenIds = new Set<number>();
  private coopDownedPlayerIds = new Set<string>();

  private wave = 1;
  private waveBannerTimer = 0;
  private waveBannerText = '';
  private waveClearDelay = 0;
  private pendingSpawns: EnemyKind[] = [];
  private pendingSpawnModifiers: SpawnModifier[] = [];
  private spawnTimer = 0;
  private hpScale = 1;
  private speedScale = 1;
  private isBossWave = false;
  private activeBossKind?: BossKind;
  private activeBossName = 'CRYPT KNIGHT';

  private hitstopTimer = 0;
  private shakeTrauma = 0;
  private endBeatTimer = 0;
  private endReason: 'defeat' | 'victory' | null = null;
  private progression: ProgressionData;
  private dailyConfig: DailyRunConfig;
  private activeDailyDateKey: string | null = null;
  private runSeed = 0;
  /** Run state as it was when the current wave began; see saveCurrentSoloCheckpoint. */
  private waveCheckpoint: SavedSoloRun | null = null;
  private waveSpawnIndex = 0;
  private savedSoloRun: SavedSoloRun | null = null;
  private savedCoopRun: SavedCoopRun | null = null;
  private guide = new Guide([]);
  private lastInput: GuideInput = 'keys';
  private lastPad: ConnectedPadInfo['deviceId'] = 'pad0';
  /** The co-op run as it was when the current wave began. */
  private coopWaveStart: CoopRunState | null = null;
  private coopSaveTimer = 0;
  private victoryShown = false;
  private victoryOverTyrant = false;
  private tyrantSlain = false;
  /** The Tyrant fell in this wave and its ending has not been shown yet. */
  private tyrantJustSlain = false;
  private victoryModalOpen = false;
  private endlessActive = false;
  private waveTookDamage = false;
  private recentFeat: FeatId | null = null;
  private recentFeatTimer = 0;
  private featToastQueue: FeatId[] = [];
  private lastNearbyPedestalId: number | null = null;

  private nextId = 1;
  private attackTokenCount = 0;
  /** When each foe last changed what it is doing. Looks only. */
  private foeMotions = new Map<number, { state: EnemyEntity['state']; since: number; struck: boolean }>();

  // Player state
  private px = 160;
  private py = 96;
  private pRadius = 5;
  private facing: 'down' | 'up' | 'left' | 'right' = 'down';
  private facingAngle = Math.PI / 2;
  private walkDist = 0;
  private pFlashTimer = 0;
  private invulnTimer = 0;
  private knockX = 0;
  private knockY = 0;
  private slashCooldown = 0;
  private slashBuffer = 0;
  private dashCooldown = 0;
  private dashBuffer = 0;
  private dashTimer = 0;
  private dashDirX = 0;
  private dashDirY = 0;
  private dashTrailTimer = 0;
  private attackAnimTimer = 0;
  private attackAnimDuration = 0.22;
  private attackAnimHand: number | undefined = undefined;
  private heroDeathTimer = 0;
  private defeatActive = false;
  private defeatElapsed = 0;
  private defeatDuration = DEFEAT_DURATION_SECONDS;
  private defeatSfxPlayed = false;
  private gameOverRevealTimer = 0;
  private propBreakAnims: PropBreakAnim[] = [];
  private coopAttackAnims = new Map<
    string,
    { timer: number; duration: number; hand?: number }
  >();
  private coopBossSpawnTimers = new Map<number, number>();
  private coopEnemyDeathTimers = new Map<number, number>();
  private flameDropTimer = 0;
  private vampKillCounter = 0;
  private comboGuardCharges = 0;
  /** Seconds since the last attack, for Patient Blade. */
  private restTimer = 0;
  private fallTimer = 0;
  /** Stones dropped by wardens beaten for the first time. */
  private wonStones: { x: number; y: number; color: string; timer: number }[] = [];
  private awakeningOpen = false;
  /** Waiting for the fifth warden to finish its last words. */
  private awakeningPending = false;
  private wispBeams: { x: number; y: number; to: Vec2; timer: number }[] = [];
  private emberStreaks: { x: number; y: number; timer: number }[] = [];
  private combo = 0;
  private maxCombo = 0;
  private comboTierIndex = 0;
  private attackStep = 0;
  private attackStepTimer = 0;
  private burstRings: Array<{
    x: number;
    y: number;
    maxRadius: number;
    timer: number;
    duration: number;
    outerColor?: string;
    innerColor?: string;
  }> = [];
  private activePowerUp: ActivePowerUp | null = null;
  private squashX = 1;
  private squashY = 1;

  // Entities
  private enemies: EnemyEntity[] = [];
  private props: PropEntity[] = [];
  private projectiles: ProjectileEntity[] = [];
  private pickups: PickupEntity[] = [];
  private slashes: SlashArcEffect[] = [];
  private pendingSlashes: ScheduledMeleeStrike[] = [];
  private shockwaves: ShockwaveEffect[] = [];
  private afterimages: Afterimage[] = [];
  private flames: FlamePatch[] = [];
  private bolts: LightningBolt[] = [];
  private particles: Particle[] = [];
  private floatTexts: FloatingText[] = [];
  private ambientEmbers: { x: number; y: number; vx: number; vy: number; life: number }[] = [];

  // Dynamic arena layout (title uses symmetrical showcase, waves randomize)
  private pillars: PillarDef[] = ARENA_PILLARS.map((p) => ({ ...p }));
  private spikes: SpikeDef[] = ARENA_SPIKES.map((s, i) => ({
    x: s.x,
    y: s.y,
    phaseOffset: DEFAULT_SPIKE_OFFSETS[i] ?? 0,
  }));
  private layoutStartTime = 0;
  private trapSoundTriggered: boolean[] = [];
  private lava: LavaPoolDef[] = [];
  private lavaEruptTimer = 6.5;
  private lavaDashSparkTimer = 0;
  private lavaEmberTimer = 0.2;

  // Upgrade modal state
  private upgradeChoices: UpgradeDef[] = [];
  private selectedUpgradeIndex = 0;

  // Input state
  private keysHeld = new Set<string>();
  private virtualMoveX = 0;
  private virtualMoveY = 0;
  private virtualAimLock = false;

  // Cached DOM body dataset mirror
  private lastBodyState = '';

  // Co-op multiplayer state
  private isCoop = false;
  private coopPlayerId = '';
  private coopSlot = 0;
  private netSnapshot: NetRoomSnapshot | null = null;
  private interpPlayers = new Map<string, { x: number; y: number; walkDist: number }>();
  private interpEnemies = new Map<number, { x: number; y: number }>();
  private interpProjectiles = new Map<number, { x: number; y: number }>();
  private lastCoopHudSig = '';

  // Local couch co-op state (in-process CoopRoom, zero network latency)
  private isLocalCoop = false;
  private localCoopRoom: CoopRoom | null = null;
  private localControlSettings: LocalControlSettings;
  private localInput: LocalInputManager;
  private localRoster: LocalRosterSlot[];
  private localPlayerDevices = new Map<string, LocalDeviceId>();
  private localUpgradeCursors = new Map<string, number>();
  private localHudEmitTimer = 0;
  private localPadPollTimer = 0;
  private localConnectedPads: ConnectedPadInfo[] = [];
  private localPauseLatch = false;
  private padMoveX = 0;
  private padMoveY = 0;
  private padAimLock = false;
  private controlsModalOpen = false;

  constructor(
    canvas: HTMLCanvasElement,
    onHudUpdate: (snapshot: HudSnapshot) => void
  ) {
    this.canvas = canvas;
    this.canvas.width = GAME_W;
    this.canvas.height = GAME_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;

    this.onHudUpdate = onHudUpdate;
    this.sprites = getSpriteBank();

    const records = loadRecords();
    this.highScore = records.highScore;
    this.bestWave = records.bestWave;
    this.highScoresByModifier = createEmptyModifierScores();
    for (const key of Object.keys(this.highScoresByModifier) as RunModifierId[]) {
      this.highScoresByModifier[key] = [...getScoresForModifier(records, key)];
    }
    this.highScores = this.highScoresByModifier.standard;
    this.lastInitials = records.lastInitials;
    this.crt = records.crt;
    this.screenShake = sanitizeScreenShakeMode(records.screenShake);
    this.hitFlashes = records.hitFlashes ?? DEFAULT_USER_SETTINGS.hitFlashes;
    this.damageNumbers = records.damageNumbers ?? DEFAULT_USER_SETTINGS.damageNumbers;
    this.rumble.enabled = records.vibration ?? DEFAULT_USER_SETTINGS.vibration;
    this.directionalPointers =
      records.directionalPointers ?? DEFAULT_USER_SETTINGS.directionalPointers;
    this.storyText = records.storyText ?? DEFAULT_USER_SETTINGS.storyText;
    this.touchControlsMode = sanitizeTouchControlsMode(records.touchControlsMode);
    this.textSize = records.textSize ?? DEFAULT_USER_SETTINGS.textSize;
    this.selectedClass = records.selectedClass;
    this.savedSelectedClass = records.selectedClass;
    this.stats = createInitialStats(this.selectedClass);
    this.audio = new RetroAudio(
      records.muted,
      records.musicMuted,
      sanitizeVolume(records.sfxVolume, 1),
      sanitizeVolume(records.musicVolume, 1)
    );
    this.localControlSettings = loadLocalControlSettings();
    void loadKeyLabels().then(() => this.emitHud());
    this.localInput = new LocalInputManager(this.localControlSettings);
    this.localRoster = loadLocalRoster();
    this.localConnectedPads = this.localInput.getConnectedPads();
    this.progression = loadProgression(records.highScore > 0 || records.bestWave > 0);
    // Saved right away so later co-op scores don't look like an older save
    saveProgression(this.progression);
    if (!isClassUnlocked(this.progression, this.selectedClass)) {
      this.selectedClass = 'knight';
      this.savedSelectedClass = 'knight';
      this.stats = createInitialStats('knight');
    }
    this.syncWeapon();
    this.dailyConfig = getDailyRunConfig();
    this.guide = new Guide(this.progression.guideSeen);
    if (window.matchMedia?.('(pointer: coarse)').matches) this.lastInput = 'touch';
    this.savedSoloRun = loadSavedSoloRun();
    this.savedCoopRun = loadSavedCoopRun();

    this.roomBg = this.buildRoomBackground();
    this.titleScene = new TitleSceneRenderer();
    this.gameOverScene = new GameOverSceneRenderer();
    this.initPools();
    this.initAmbientEmbers();
    this.resetTitleLayout();

    this.syncBodyState();
    this.syncMusicState();
    this.attachEvents();
    this.emitHud();
  }

  private initPools(): void {
    this.particles = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0.3,
      size: 1,
      color: PALETTE_HEX.bone,
      gravity: 0,
    }));

    this.floatTexts = Array.from({ length: FLOAT_TEXT_POOL_SIZE }, () => ({
      active: false,
      text: '',
      x: 0,
      y: 0,
      vy: -22,
      life: 0,
      maxLife: 0.5,
      color: PALETTE_HEX.bone,
    }));
  }

  private initAmbientEmbers(): void {
    this.ambientEmbers = [];
    for (let i = 0; i < 18; i++) {
      this.ambientEmbers.push({
        x: Math.random() * GAME_W,
        y: Math.random() * GAME_H,
        vx: (Math.random() - 0.5) * 6,
        vy: -5 - Math.random() * 8,
        life: Math.random() * 4,
      });
    }
  }

  private ensureRoomBackground(biomeId: BiomeId, shapeId: RoomShapeId): void {
    const key = `${biomeId}:${shapeId}`;
    if (this.roomBgKey === key && this.roomBg) return;
    this.roomBgKey = key;
    this.roomBg = this.buildRoomBackground(biomeId, shapeId);
  }

  private buildRoomBackground(
    biomeId: BiomeId = this.biome,
    shapeId: RoomShapeId = this.roomShape
  ): HTMLCanvasElement {
    return renderRoomBackgroundCanvas(biomeId, shapeId, this.sprites);
  }

  public start(): void {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const loop = (now: number) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      this.update(dt);
      this.render();

      this.rafId = window.requestAnimationFrame(loop);
    };
    this.rafId = window.requestAnimationFrame(loop);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.detachEvents();
    this.audio.dispose();
  }

  public getLocalControlSettings(): LocalControlSettings {
    return this.localControlSettings;
  }

  public setLocalControlSettings(settings: LocalControlSettings): void {
    this.localControlSettings = settings;
    this.localInput.setSettings(settings);
    saveLocalControlSettings(settings);
    this.emitHud();
  }

  public resetLocalControlSettings(): LocalControlSettings {
    const defaults = createDefaultLocalControlSettings();
    this.setLocalControlSettings(defaults);
    return defaults;
  }

  public setLocalCaptureSuspended(suspended: boolean): void {
    this.localInput.setCaptureSuspended(suspended);
  }

  public setControlsModalOpen(open: boolean): void {
    if (this.controlsModalOpen === open) return;
    this.controlsModalOpen = open;
    this.keysHeld.clear();
    this.localInput.clear();
    this.localPauseLatch = open;
  }

  public setOptionsModalOpen(open: boolean): void {
    if (this.optionsModalOpen === open) return;
    this.optionsModalOpen = open;
    this.keysHeld.clear();
    this.localInput.clear();
    this.localPauseLatch = open;
    if (open) {
      this.wasPausedBeforeOptions = this.mode === 'paused';
      if (this.mode === 'playing') {
        this.mode = 'paused';
        this.audio.setMusicDucked(true);
        this.syncBodyState();
        this.emitHud();
      }
    } else if (!this.wasPausedBeforeOptions && this.mode === 'paused') {
      this.mode = 'playing';
      this.audio.setMusicDucked(false);
      this.syncBodyState();
      this.emitHud();
    }
  }

  public getLocalRoster(): LocalRosterSlot[] {
    return this.localRoster.map((slot) => ({ ...slot }));
  }

  public setLocalRoster(roster: LocalRosterSlot[]): void {
    this.localRoster = roster.slice(0, 4).map((s, idx) => ({ ...s, slot: idx }));
    saveLocalRoster(this.localRoster);
  }

  /** Puts the saved team back in the lobby, for when a controller is missing. */
  public loadSavedCoopRoster(): void {
    if (this.savedCoopRun) this.setLocalRoster(this.savedCoopRun.roster);
  }

  /** False when a hero's controller has not been seen yet; browsers hide them until a button press. */
  public canResumeCoopRun(): boolean {
    return (
      this.savedCoopRun !== null &&
      areDevicesReady(this.savedCoopRun.roster, this.localInput.getConnectedPads())
    );
  }

  /** `useLobbyDevices` keeps the saved heroes but takes their controls from the lobby. */
  public resumeSavedCoopRun(useLobbyDevices = false): void {
    const saved = loadSavedCoopRun();
    this.savedCoopRun = saved;
    if (!saved) {
      this.emitHud();
      return;
    }
    let roster = saved.roster;
    if (useLobbyDevices) {
      const swapped = roster.map((slot, i) => {
        const lobby = this.localRoster[i];
        const joined = slot.enabled && lobby?.enabled && lobby.deviceId !== 'off';
        return joined ? { ...slot, deviceId: lobby.deviceId } : slot;
      });
      const devices = getActiveSlots(swapped).map((s) => s.deviceId);
      if (new Set(devices).size === devices.length) roster = swapped;
    }
    this.startLocalCoop(roster, saved);
  }

  private saveCoopRun(): void {
    this.coopSaveTimer = COOP_SAVE_SECONDS;
    if (!this.isLocalCoop || !this.localCoopRoom || this.defeatActive || this.mode === 'gameover') return;
    const live = this.localCoopRoom.exportRun();
    if (!live) return;
    const state =
      this.coopWaveStart && !live.run.waveCleared ? rewindToWaveStart(this.coopWaveStart, live) : live;
    this.savedCoopRun = {
      version: 1,
      run: { ...state.run, endlessActive: this.endlessActive },
      heroes: state.heroes,
      roster: this.localRoster,
    };
    storeCoopRun(this.savedCoopRun);
  }

  private clearCoopRun(): void {
    this.savedCoopRun = null;
    this.coopWaveStart = null;
    clearSavedCoopRun();
  }

  public startLocalCoop(rosterInput?: LocalRosterSlot[], saved?: CoopRunState): void {
    const roster = rosterInput ? rosterInput.slice(0, 4) : this.localRoster;
    this.setLocalRoster(roster);
    const active = roster.filter((s) => s.enabled && s.deviceId !== 'off');
    if (active.length === 0) return;

    this.cancelDefeatSequence();
    this.resetCoopTransientState();
    this.coopAttackAnims.clear();
    this.coopBossSpawnTimers.clear();
    this.coopEnemyDeathTimers.clear();
    this.localPlayerDevices.clear();
    this.localUpgradeCursors.clear();
    this.localPauseLatch = false;
    this.coopWaveStart = null;
    this.coopSaveTimer = 0;
    if (saved) this.selectedModifier = saved.run.modifier;
    this.activeTrial = saved ? saved.run.trial : this.getChosenTrial();
    this.openedTrial = 0;

    const room = new CoopRoom('LOCAL', {
      upgradeMode: 'individual',
      modifier: this.selectedModifier,
      beatenBosses: this.progression.defeatedBosses,
      trial: this.activeTrial,
    });
    const holds = (slot: LocalRosterSlot) =>
      slot.weapon && (saved || isWeaponUnlocked(this.progression, slot.weapon)) ? slot.weapon : undefined;
    active.forEach((slotCfg, idx) => {
      const pid = `local_${idx}`;
      room.addPlayer(pid, slotCfg.name || `P${slotCfg.slot + 1}`, slotCfg.classId, slotCfg.slot, holds(slotCfg));
      if (slotCfg.deviceId !== 'off') {
        this.localPlayerDevices.set(pid, slotCfg.deviceId);
      }
    });
    if (saved) {
      room.restoreRun(saved);
      this.discoverRelics(saved.run.relics ?? []);
    }

    this.isCoop = true;
    this.isLocalCoop = true;
    this.victoryModalOpen = false;
    this.endlessActive = saved?.run.endlessActive ?? false;
    this.localCoopRoom = room;
    this.coopPlayerId = 'local_0';
    this.coopSlot = active[0].slot;
    this.selectedClass = active[0].classId;
    this.selectedWeapon = sanitizeWeapon(active[0].classId, holds(active[0]));
    this.upgradeChoices = [];
    this.selectedUpgradeIndex = 0;
    this.endReason = null;
    this.savedRunId = null;
    this.lastRunSnapshot = null;
    this.wipeActive = false;
    this.wipeProgress = 0;
    this.wipeSwapped = false;
    this.pendingDoorTransition = null;
    this.keysHeld.clear();
    this.localInput.clear();

    this.netSnapshot = room.getSnapshot(true);
    this.clearStoryState();
    this.lastBiomeBannerShown = this.netSnapshot.biome;
    this.ensureRoomBackground(this.netSnapshot.biome, this.netSnapshot.roomShape);
    this.mode = 'playing';
    if (room.isUpgradePending()) {
      this.mode = 'upgrade';
      for (const st of room.getIndividualUpgradeStates()) {
        this.localUpgradeCursors.set(st.playerId, 0);
      }
    }
    this.audio.unlock();
    this.audio.sfxMenuClick();
    this.syncMusicState(this.classIdToMusicTrack(this.selectedClass));
    this.showStoryBanner(
      'biome',
      'biome',
      BIOME_DEFS[this.netSnapshot.biome].name,
      BIOME_BANNERS[this.netSnapshot.biome],
      BIOME_DEFS[this.netSnapshot.biome].accent,
      2.6
    );
    this.syncBodyState();
    this.emitHud();
  }

  public moveLocalUpgradeCursor(playerId: string, dir: -1 | 1): void {
    if (!this.isLocalCoop || !this.localCoopRoom || this.mode !== 'upgrade') return;
    const states = this.localCoopRoom.getIndividualUpgradeStates();
    const state = states.find((s) => s.playerId === playerId);
    if (!state || state.lockedIndex !== null || state.choices.length === 0) return;
    const cur = this.localUpgradeCursors.get(playerId) ?? 0;
    const next = (cur + dir + state.choices.length) % state.choices.length;
    this.localUpgradeCursors.set(playerId, next);
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  public chooseLocalUpgrade(playerId: string, index: number): void {
    if (!this.isLocalCoop || !this.localCoopRoom || this.mode !== 'upgrade') return;
    this.localUpgradeCursors.set(playerId, index);
    const finalized = this.localCoopRoom.lockIndividualUpgrade(playerId, index);
    this.audio.sfxMenuClick();
    if (finalized) {
      const events = this.localCoopRoom.drainEvents();
      this.netSnapshot = this.localCoopRoom.getSnapshot(true);
      this.localUpgradeCursors.clear();
      this.handleNetEvents(events);
      this.mode = 'playing';
      this.saveCoopRun();
      this.syncMusicState();
      this.syncBodyState();
    }
    this.emitHud();
  }

  public unlockLocalUpgrade(playerId: string): void {
    if (!this.isLocalCoop || !this.localCoopRoom || this.mode !== 'upgrade') return;
    this.localCoopRoom.unlockIndividualUpgrade(playerId);
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  private handleNetEvents(events: NetEvent[]): void {
    for (const ev of events) {
      switch (ev.type) {
        case 'slash': {
          const slashDur = ev.finisher ? 0.2 : 0.14;
          this.slashes.push({
            id: this.nextId++,
            x: ev.x,
            y: ev.y,
            angle: ev.angle,
            radius: ev.radius,
            timer: slashDur,
            duration: slashDur,
            color: ev.color,
            sweep: ev.sweep,
            handIndex: ev.handIndex,
            finisher: ev.finisher,
          });
          const slashClassId =
            ev.classId ?? this.netSnapshot?.players.find((pl) => pl.id === ev.playerId)?.classId ?? 'knight';
          if (ev.playerId) {
            const dual = slashClassId === 'rogue' && ev.weapon !== 'katana';
            const dur = getSwingSeconds(ev.weapon);
            this.coopAttackAnims.set(ev.playerId, {
              timer: dur,
              duration: dur,
              hand: dual ? ev.handIndex : undefined,
            });
          }
          this.playSwing(slashClassId, ev.weapon, Boolean(ev.finisher), ev.x, ev.y, ev.angle, ev.radius);
          break;
        }
        case 'hit':
          this.spawnFloatText(
            ev.crit ? `${ev.amount}!` : `${ev.amount}`,
            ev.x,
            ev.y - (ev.crit ? 10 : 8),
            ev.crit ? PALETTE_HEX.gold : ev.color
          );
          this.spawnBurst(ev.x, ev.y, ev.crit ? 12 : ev.heavy ? 8 : 5, ev.crit ? PALETTE_HEX.gold : ev.color, ev.crit ? 68 : 52);
          if (ev.crit) {
            if (ev.playerId) this.buzz('tap', ev.playerId);
            this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.28);
            this.hitstopTimer = Math.max(this.hitstopTimer, 0.032);
            this.audio.sfxCrit();
          } else {
            if (ev.heavy) this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.18);
            this.audio.sfxHit();
          }
          break;
        case 'kill': {
          const c =
            ev.kind === 'slime' || ev.kind === 'miniSlime'
              ? PALETTE_HEX.slime
              : ev.kind === 'skeleton'
                ? PALETTE_HEX.bone
                : ev.kind === 'bat'
                  ? PALETTE_HEX.violet
                  : PALETTE_HEX.ember;
          this.spawnBurst(ev.x, ev.y, ev.kind === 'boss' ? 28 : 14, c, 70);
          this.audio.sfxEnemyPop();
          if (ev.kind === 'boss') {
            this.buzz('heavy');
            const bKind = ev.bossKind ?? this.activeBossKind ?? 'crypt_knight';
            // Wardens beaten together also count towards the Tyrant's door
            if (this.isLocalCoop) this.recordBossDefeat(bKind, ev.x, ev.y);
            const bDef = getBossDef(bKind);
            this.showStoryBanner(
              'boss_defeat',
              'boss',
              bDef.name,
              BOSS_STORY[bKind].defeat,
              bDef.accent,
              2.8,
              { kind: 'boss', fallbackX: ev.x, fallbackY: ev.y }
            );
          }
          break;
        }
        case 'crate':
          this.propBreakAnims.push({
            kind: ev.kind,
            x: ev.x - 7,
            y: ev.y - 7,
            timer: 0.28,
            duration: 0.28,
          });
          this.spawnBurst(
            ev.x,
            ev.y,
            10,
            ev.kind === 'crate' ? PALETTE_HEX.wood : PALETTE_HEX.ember,
            58,
            2
          );
          this.spawnBurst(
            ev.x,
            ev.y,
            6,
            ev.kind === 'crate' ? PALETTE_HEX.woodDark : PALETTE_HEX.gold,
            46,
            1
          );
          this.audio.sfxCrateBreak();
          break;
        case 'hurt':
          this.spawnBurst(ev.x, ev.y, 10, PALETTE_HEX.crimson, 62);
          this.spawnFloatText(`-${ev.amount}`, ev.x, ev.y - 10, PALETTE_HEX.crimson);
          this.buzz('hurt', ev.playerId);
          if (ev.playerId === this.coopPlayerId) {
            this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.5);
            this.audio.sfxHurt();
          }
          break;
        case 'dash':
          this.afterimages.push({
            x: ev.x,
            y: ev.y,
            facing: ev.facing,
            life: 0.18,
            maxLife: 0.18,
            classId: ev.classId,
            slot: ev.slot,
          });
          this.spawnBurst(ev.x, ev.y + 3, 5, PALETTE_HEX.bone, 34);
          if (ev.playerId === this.coopPlayerId) this.audio.sfxDash();
          break;
        case 'pickup':
          if (ev.kind === 'coin') {
            this.spawnBurst(ev.x, ev.y, 4, PALETTE_HEX.gold, 32);
            this.audio.sfxCoin();
          } else if (ev.kind === 'xp') {
            this.audio.sfxXp();
          } else {
            this.spawnBurst(ev.x, ev.y, 6, PALETTE_HEX.crimson, 36);
            this.audio.sfxHeart();
          }
          break;
        case 'powerup_pickup': {
          const def = POWERUP_DEFS[ev.powerUpId];
          this.spawnBurst(ev.x, ev.y, 12, def.accent, 58, 2);
          this.spawnFloatText(def.pickupText, ev.x, ev.y - 12, def.accent);
          if (ev.playerId === this.coopPlayerId) {
            this.audio.sfxPowerUp();
          }
          break;
        }
        case 'powerup_expire':
          if (ev.playerId === this.coopPlayerId) {
            this.audio.sfxPowerUpExpire();
          }
          break;
        case 'lightning':
          this.bolts.push({ points: ev.points, life: 0.16 });
          this.audio.sfxLightning();
          break;
        case 'slam':
          this.shockwaves.push({
            x: ev.x,
            y: ev.y,
            radius: 8,
            maxRadius: ev.maxRadius,
            life: 0.45,
            duration: 0.45,
            hitPlayer: true,
          });
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.65);
          this.spawnBurst(ev.x, ev.y + 4, 18, PALETTE_HEX.gold, 80);
          this.audio.sfxBossSlam();
          break;
        case 'arrow':
          this.audio.sfxArrow();
          break;
        case 'bone':
          this.audio.sfxBoneThrow();
          break;
        case 'bone_catch':
          this.spawnBurst(ev.x, ev.y, 3, PALETTE_HEX.bone, 22);
          this.audio.sfxBoneCatch();
          break;
        case 'shoot':
          if (ev.playerId) {
            const dur = 0.22;
            this.coopAttackAnims.set(ev.playerId, { timer: dur, duration: dur });
          }
          if (ev.finisher && ev.playerId) {
            this.audio.sfxFinisher(ev.style === 'bolt' || ev.style === 'flame' ? 'mage' : 'archer');
          } else if (ev.style === 'bolt') this.audio.sfxCastBolt();
          else if (ev.style === 'fireball') this.audio.sfxFireball();
          else if (ev.style === 'soul') this.audio.sfxCastBolt();
          else {
            const from = this.netSnapshot?.players.find((pl) => pl.id === ev.playerId);
            this.playShot(ev.style, from?.x ?? 160, from?.y ?? 96, from?.facingAngle ?? 0);
          }
          break;
        case 'arcane_burst':
          this.burstRings.push({
            x: ev.x,
            y: ev.y,
            maxRadius: ev.radius,
            timer: 0.24,
            duration: 0.24,
          });
          this.spawnBurst(ev.x, ev.y, 14, PALETTE_HEX.gold, 68, 2);
          this.spawnBurst(ev.x, ev.y, 10, PALETTE_HEX.cyan, 56, 1);
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.26);
          break;
        case 'combo_tier': {
          const tierIdx = getComboTierIndex(ev.combo);
          this.audio.sfxComboTier(tierIdx);
          const focal = this.netSnapshot?.players.find((pl) => pl.id === this.coopPlayerId)
            ?? this.netSnapshot?.players[0];
          if (focal) {
            this.spawnFloatText(ev.label, focal.x, focal.y - 20, ev.accent);
          }
          break;
        }
        case 'combo_break':
          this.audio.sfxComboBreak();
          this.spawnFloatText('BREAK!', ev.x, ev.y - 18, PALETTE_HEX.crimson);
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.28);
          break;
        case 'summon':
          this.spawnBurst(ev.x, ev.y, 12, PALETTE_HEX.violet, 48);
          this.audio.sfxSummon();
          break;
        case 'boss_spawn':
          this.activeBossKind = ev.bossKind;
          this.activeBossName = ev.name;
          this.spawnBurst(160, 48, 22, getBossDef(ev.bossKind).accent, 65);
          this.audio.sfxBossSlam();
          this.syncMusicState(this.bossKindToMusicTrack(ev.bossKind));
          this.triggerBossIntro(ev.bossKind, undefined, 160, 48);
          break;
        case 'wave':
          if (ev.wave > 1) this.audio.sfxWaveStart();
          if (this.isLocalCoop) this.coopWaveStart = this.localCoopRoom?.exportRun() ?? null;
          break;
        case 'layout_shift':
          for (const pl of ev.pillars) {
            this.spawnBurst(pl.x + 8, pl.y + 10, 6, PALETTE_HEX.steel, 26);
          }
          for (const pr of ev.props) {
            this.spawnBurst(pr.x + 7, pr.y + 8, 4, PALETTE_HEX.wood, 22);
          }
          break;
        case 'lava_crack':
          this.spawnBurst(ev.x, ev.y, 7, PALETTE_HEX.ember, 28);
          this.audio.sfxLavaCrack();
          break;
        case 'lava_erupt':
          this.spawnBurst(ev.x, ev.y, 14, PALETTE_HEX.gold, 56);
          this.spawnBurst(ev.x, ev.y, 8, PALETTE_HEX.ember, 42);
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.22);
          this.audio.sfxLavaErupt();
          break;
        case 'lava_cool':
          this.spawnBurst(ev.x, ev.y, 8, PALETTE_HEX.steel, 22);
          break;
        case 'lava_dash':
          this.spawnBurst(ev.x, ev.y, 4, PALETTE_HEX.gold, 34);
          this.audio.sfxLavaSizzle();
          break;
        case 'revive':
          this.spawnFloatText('REVIVED!', ev.x, ev.y - 12, PALETTE_HEX.slime);
          this.spawnBurst(ev.x, ev.y, 12, PALETTE_HEX.slime, 55);
          this.audio.sfxHeart();
          break;
        case 'shift_telegraph':
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.14);
          this.audio.sfxWallShift(false);
          for (const b of ev.blocks) {
            this.spawnBurst(b.x + 8, b.y + 8, 6, b.rising ? PALETTE_HEX.gold : PALETTE_HEX.steel, 24);
          }
          break;
        case 'shift_lock':
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.26);
          this.audio.sfxWallShift(true);
          for (const b of ev.blocks) {
            this.spawnBurst(b.x + 8, b.y + 10, 12, PALETTE_HEX.steel, 42);
          }
          break;
        case 'shift_drop':
          this.audio.sfxWallShift(false);
          for (const b of ev.blocks) {
            this.spawnBurst(b.x + 8, b.y + 8, 8, PALETTE_HEX.steel, 28);
          }
          break;
        case 'doors_open':
          this.audio.sfxDoorOpen();
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.18);
          if (this.isLocalCoop) this.maybeOpenAwakening();
          break;
        case 'chamber_enter':
          this.resetCoopTransientState();
          this.ensureRoomBackground(ev.biome, ev.shape);
          this.wipeActive = true;
          this.wipeProgress = 0.5;
          this.wipeSwapped = true;
          this.wipeSide = ev.side;
          this.audio.sfxChamberWipe();
          if (ev.isMerchantRoom) {
            this.spawnFloatText('MERCHANT', 160, 62, PALETTE_HEX.gold);
            this.whisperedShrineIds.clear();
            this.openMerchantBubbleGreeting(
              this.netSnapshot?.wave ?? this.wave,
              this.netSnapshot?.players.length ?? 2
            );
          } else if (ev.surprise) {
            const def = SURPRISE_DEFS[ev.surprise];
            this.discoverRoom(ev.surprise);
            this.merchantBubble = null;
            this.whisperedShrineIds.clear();
            this.showStoryBanner('biome', 'biome', def.name, def.line, def.accent, 3.6);
            // Leaving in the middle of the fight brings the team back to the start of it
            this.coopWaveStart = this.localCoopRoom?.exportRun() ?? null;
          } else {
            this.merchantBubble = null;
            this.whisperedShrineIds.clear();
            if (this.lastBiomeBannerShown !== ev.biome) {
              this.lastBiomeBannerShown = ev.biome;
              this.showStoryBanner(
                'biome',
                'biome',
                BIOME_DEFS[ev.biome].name,
                BIOME_BANNERS[ev.biome],
                BIOME_DEFS[ev.biome].accent,
                2.6
              );
            }
          }
          break;
        case 'shatter':
          this.burstRings.push({
            x: ev.x,
            y: ev.y,
            maxRadius: ev.radius,
            timer: 0.24,
            duration: 0.24,
            outerColor: '#9cecff',
            innerColor: PALETTE_HEX.bone,
          });
          this.spawnBurst(ev.x, ev.y, 12, '#9cecff', 64, 2);
          this.spawnFloatText('SHATTER!', ev.x, ev.y - 12, '#9cecff');
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.22);
          this.audio.sfxShatter();
          break;
        case 'thermal_shock':
          this.burstRings.push({
            x: ev.x,
            y: ev.y,
            maxRadius: ev.radius,
            timer: 0.22,
            duration: 0.22,
            outerColor: '#fff3b0',
            innerColor: PALETTE_HEX.ember,
          });
          this.spawnBurst(ev.x, ev.y, 10, '#fff3b0', 54, 2);
          this.spawnFloatText('SHOCK!', ev.x, ev.y - 12, '#fff3b0');
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.18);
          this.audio.sfxThermalShock();
          break;
        case 'wildfire':
          this.spawnBurst(ev.x, ev.y, 8, '#fff3b0', 46, 2);
          this.spawnFloatText('FLARE!', ev.x, ev.y - 10, PALETTE_HEX.gold);
          this.audio.sfxWildfire();
          break;
        case 'frost_nova':
          this.burstRings.push({
            x: ev.x,
            y: ev.y,
            maxRadius: ev.radius,
            timer: 0.26,
            duration: 0.26,
            outerColor: PALETTE_HEX.cyan,
            innerColor: '#9cecff',
          });
          this.spawnBurst(ev.x, ev.y, 12, '#9cecff', 52, 2);
          this.audio.sfxFrostNova();
          break;
        case 'combo_guard':
          this.burstRings.push({
            x: ev.x,
            y: ev.y,
            maxRadius: 20,
            timer: 0.26,
            duration: 0.26,
            outerColor: PALETTE_HEX.gold,
            innerColor: PALETTE_HEX.cyan,
          });
          this.spawnFloatText('GUARDED!', ev.x, ev.y - 14, PALETTE_HEX.gold);
          this.audio.sfxComboGuard();
          break;
        case 'purchase':
          if (ev.relicId) this.discoverRelics([ev.relicId]);
          this.spawnBurst(ev.x, ev.y, 14, ev.accent, 52, 2);
          this.spawnFloatText(ev.label, ev.x, ev.y - 14, ev.accent);
          this.audio.sfxPurchase();
          if (this.netSnapshot?.inMerchantRoom) {
            this.setMerchantBubbleQuip(ev.label === 'RESTOCKED' ? 'restock' : 'purchase');
          }
          break;
        case 'shrine_accept':
          this.burstRings.push({
            x: ev.x,
            y: ev.y,
            maxRadius: 34,
            timer: 0.36,
            duration: 0.36,
            outerColor: ev.accent,
            innerColor: PALETTE_HEX.gold,
          });
          this.spawnBurst(ev.x, ev.y, 18, ev.accent, 64, 2);
          this.spawnFloatText(ev.label, ev.x, ev.y - 16, ev.accent);
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.3);
          this.audio.sfxShrineAccept();
          if (ev.curseId && SHRINE_STORY[ev.curseId]) {
            this.showStoryBanner(
              'shrine_accept',
              'shrine',
              CURSE_DEFS[ev.curseId].name,
              SHRINE_STORY[ev.curseId].accept,
              CURSE_DEFS[ev.curseId].accent,
              2.6,
              { kind: 'shrine', fallbackX: ev.x, fallbackY: ev.y, headOffsetY: 16 }
            );
          }
          break;
        case 'pedestal_denied':
          this.spawnFloatText(ev.reason ?? 'LOW GOLD', ev.x, ev.y - 14, PALETTE_HEX.crimson);
          this.audio.sfxDenied();
          if (this.netSnapshot?.inMerchantRoom) {
            this.setMerchantBubbleQuip('broke');
          }
          break;
        case 'shield_block':
          this.spawnBurst(ev.x, ev.y, 6, PALETTE_HEX.steel, 44, 1);
          this.spawnFloatText('BLOCK', ev.x, ev.y - 12, PALETTE_HEX.steel);
          this.audio.sfxHit();
          break;
        case 'special':
          this.playSpecialFx(ev, ev.playerId);
          break;
        case 'ambush':
          if (ev.chest) {
            this.storyBanner = null;
            this.spawnBurst(ev.chest.x, ev.chest.y - 6, 26, PALETTE_HEX.gold, 80, 2);
            this.audio.sfxChestOpen();
          }
          if (ev.mirror) {
            this.storyBanner = null;
            this.playMirrorBreak();
          }
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.5);
          this.audio.sfxAmbush();
          break;
        case 'dice':
          this.playDiceFx(ev, ev.won);
          break;
        case 'grand_finish':
          if (this.isLocalCoop) this.announceFeat('grand_finish');
          break;
        case 'feat':
          if (this.isLocalCoop) this.announceFeat(ev.feat);
          break;
        case 'countdown':
          this.audio.sfxCountdown();
          break;
        case 'surprise_done':
          if (this.isLocalCoop) this.celebrateRoom(ev.kind);
          for (const at of ev.fallen) this.spawnBurst(at.x, at.y, 10, PALETTE_HEX.bone, 60);
          break;
        case 'soul':
          this.playSoulFx(ev.freed);
          break;
        case 'skill_fx':
          this.playSkillFx(ev);
          break;
        case 'relic_fx':
          this.playRelicFx(ev);
          break;
        case 'foe_fx':
          this.playFoeFx(ev);
          break;
        case 'volatile_blast':
          this.burstRings.push({
            x: ev.x,
            y: ev.y,
            maxRadius: ev.radius,
            timer: 0.3,
            duration: 0.3,
            outerColor: PALETTE_HEX.crimson,
            innerColor: PALETTE_HEX.gold,
          });
          this.spawnBurst(ev.x, ev.y, 18, PALETTE_HEX.ember, 82, 2);
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.55);
          this.audio.sfxBossSlam();
          break;
        case 'levelup':
          if (this.isLocalCoop && this.localCoopRoom) {
            this.upgradeChoices = [];
            this.localUpgradeCursors.clear();
            for (const st of this.localCoopRoom.getIndividualUpgradeStates()) {
              this.localUpgradeCursors.set(st.playerId, 0);
            }
          } else {
            this.upgradeChoices = ev.choices;
            this.selectedUpgradeIndex = 0;
          }
          this.mode = 'upgrade';
          this.audio.sfxLevelUp();
          this.syncMusicState();
          this.syncBodyState();
          this.emitHud();
          break;
        case 'upgrade_picked':
          if (this.isLocalCoop && this.localCoopRoom?.isUpgradePending()) {
            break;
          }
          this.upgradeChoices = [];
          if (this.mode === 'upgrade') {
            this.mode = 'playing';
            this.syncBodyState();
          }
          this.syncMusicState();
          this.spawnFloatText(ev.name, 160, 76, ev.accent);
          this.audio.sfxWaveStart();
          this.emitHud();
          break;
        case 'gameover':
          if (this.mode !== 'gameover' && !this.defeatActive) {
            this.beginDefeatSequence(false);
            if (this.isLocalCoop) this.clearCoopRun();
          }
          break;
        case 'victory':
          if (ev.first) this.countWin();
          else this.openedTrial = 0;
          this.announceFeat('crypt_victor');
          saveProgression(this.progression);
          this.victoryModalOpen = true;
          this.victoryOverTyrant = ev.overTyrant;
          this.keysHeld.clear();
          this.localInput.clear();
          this.audio.sfxWaveStart();
          this.syncMusicState();
          this.emitHud();
          break;
        case 'restart':
          this.cancelDefeatSequence();
          this.victoryModalOpen = false;
          this.endlessActive = false;
          this.mode = 'playing';
          this.endReason = null;
          this.savedRunId = null;
          this.lastRunSnapshot = null;
          this.upgradeChoices = [];
          this.activeBossKind = undefined;
          this.activeBossName = 'CRYPT KNIGHT';
          this.resetCoopTransientState();
          this.ensureRoomBackground('crypt', 'hall');
          this.syncMusicState(this.classIdToMusicTrack(this.selectedClass));
          this.syncBodyState();
          this.emitHud();
          break;
      }
    }
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    const target = e.target;
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement
    ) {
      return;
    }

    if (this.controlsModalOpen || this.optionsModalOpen) {
      return;
    }

    const code = e.code;
    const key = e.key.toLowerCase();
    // In a solo fight the player's own keys come before M, N and P
    const chosen =
      this.mode === 'playing' &&
      !this.isCoop &&
      !this.bossIntro &&
      !this.defeatActive &&
      !this.victoryModalOpen &&
      !this.awakeningOpen &&
      getChosenSoloAction(code, this.localControlSettings.solo) !== null;

    if (chosen && !e.ctrlKey && !e.metaKey && !e.altKey) e.preventDefault();
    if (
      [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Space',
      ].includes(code)
    ) {
      e.preventDefault();
    }

    if (e.repeat) return;

    // Leave browser shortcuts (Ctrl+R, Cmd+M, ...) alone
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    // Global SFX / music mute toggles
    if (key === 'm' && !chosen) {
      this.toggleMute();
      return;
    }
    if (key === 'n' && !chosen) {
      this.toggleMusicMute();
      return;
    }

    if (this.victoryModalOpen || this.awakeningOpen) {
      return;
    }

    if (this.mode === 'title') {
      return;
    }

    if (this.bossIntro) {
      if (code === 'Space' || code === 'Enter' || code === 'Escape') {
        e.preventDefault();
        this.dismissBossIntro();
      }
      return;
    }

    if (this.defeatActive) {
      if (this.isDefeatSkipReady()) {
        this.skipDefeatSequence();
      }
      return;
    }

    if (this.mode === 'gameover') {
      if (
        this.endBeatTimer <= 0 &&
        (!this.isCoop || this.isCoopHost()) &&
        (code === 'Enter' || code === 'Space')
      ) {
        this.startNewRun();
      }
      return;
    }

    if (this.mode === 'upgrade') {
      if (this.isLocalCoop) {
        return;
      }
      if (this.isCoop && !this.isCoopHost()) {
        return;
      }
      const menuAction = getSoloAction(code, this.localControlSettings.solo);
      if (key === '1') {
        this.chooseUpgrade(0);
        return;
      }
      if (key === '2') {
        this.chooseUpgrade(1);
        return;
      }
      if (key === '3') {
        this.chooseUpgrade(2);
        return;
      }
      if (menuAction === 'left') {
        this.selectedUpgradeIndex =
          (this.selectedUpgradeIndex + this.upgradeChoices.length - 1) %
          Math.max(1, this.upgradeChoices.length);
        this.audio.sfxMenuClick();
        this.emitHud();
        return;
      }
      if (menuAction === 'right') {
        this.selectedUpgradeIndex =
          (this.selectedUpgradeIndex + 1) % Math.max(1, this.upgradeChoices.length);
        this.audio.sfxMenuClick();
        this.emitHud();
        return;
      }
      if (code === 'Enter' || code === 'Space') {
        this.chooseUpgrade(this.selectedUpgradeIndex);
        return;
      }
      return;
    }

    if (this.mode === 'paused') {
      if (code === 'Escape' || key === 'p' || (!this.isLocalCoop && (code === 'Enter' || code === 'Space'))) {
        this.togglePause();
      } else if (key === 'r' && (!this.isCoop || this.isCoopHost())) {
        this.startNewRun();
      }
      return;
    }

    // Active play controls
    if (code === 'Escape' || (key === 'p' && !chosen)) {
      this.togglePause();
      return;
    }

    if (this.isLocalCoop) {
      this.audio.unlock();
      return;
    }

    this.lastInput = 'keys';
    this.keysHeld.add(code);

    const action = getSoloAction(code, this.localControlSettings.solo);
    if (action === 'attack') {
      this.audio.unlock();
      this.slashBuffer = 0.14;
    }

    if (action === 'dash') {
      this.audio.unlock();
      this.dashBuffer = 0.14;
    }

    if (action === 'special') {
      this.audio.unlock();
      this.special.buffer = SPECIAL_BUFFER_SECONDS;
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keysHeld.delete(e.code);
  };

  private clearVirtualInputs(): void {
    this.virtualMoveX = 0;
    this.virtualMoveY = 0;
    this.virtualAimLock = false;
  }

  private handleBlur = (): void => {
    this.keysHeld.clear();
    this.clearVirtualInputs();
    this.pauseWhenAway();
  };

  /** Nobody is at the controls once the window loses focus, so do not let the hero die. */
  private pauseWhenAway(): void {
    if (this.mode === 'playing') this.togglePause();
  }

  private handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.keysHeld.clear();
      this.clearVirtualInputs();
      this.pauseWhenAway();
    }
  };

  private handleFirstInteraction = (): void => {
    if (this.audio.isRunning()) {
      window.removeEventListener('pointerdown', this.handleFirstInteraction);
      window.removeEventListener('keydown', this.handleFirstInteraction);
      return;
    }
    this.audio.unlock();
    this.syncMusicState();
    if (this.audio.isRunning()) {
      window.removeEventListener('pointerdown', this.handleFirstInteraction);
      window.removeEventListener('keydown', this.handleFirstInteraction);
    }
  };

  private handlePointerDownSkip = (e: PointerEvent): void => {
    if (!this.isDefeatSkipReady()) return;
    if (e.target instanceof Element && e.target.closest('button')) return;
    e.preventDefault();
    this.skipDefeatSequence();
  };

  private attachEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('pointerdown', this.handlePointerDownSkip, { passive: false });
    window.addEventListener('pointerdown', this.handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', this.handleFirstInteraction, { passive: true });
    window.addEventListener('blur', this.handleBlur);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.localInput.attach();
  }

  private detachEvents(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('pointerdown', this.handlePointerDownSkip);
    window.removeEventListener('pointerdown', this.handleFirstInteraction);
    window.removeEventListener('keydown', this.handleFirstInteraction);
    window.removeEventListener('blur', this.handleBlur);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.localInput.detach();
  }

  private getDefeatDuration(): number {
    return this.prefersReducedMotion()
      ? DEFEAT_REDUCED_DURATION_SECONDS
      : DEFEAT_DURATION_SECONDS;
  }

  private getDefeatProgress(): number {
    if (!this.defeatActive) return 0;
    return Math.max(0, Math.min(1, this.defeatElapsed / Math.max(0.01, this.defeatDuration)));
  }

  private isDefeatSkipReady(): boolean {
    if (!this.defeatActive) return false;
    const minDelay = this.prefersReducedMotion()
      ? DEFEAT_REDUCED_SKIP_AFTER_SECONDS
      : DEFEAT_SKIP_AFTER_SECONDS;
    return this.defeatElapsed >= minDelay;
  }

  private beginDefeatSequence(isSolo: boolean): void {
    if (this.defeatActive || this.mode === 'gameover') return;
    this.defeatActive = true;
    this.defeatElapsed = 0;
    this.defeatDuration = this.getDefeatDuration();
    this.hudEmitTimer = 0;
    this.keysHeld.clear();
    this.clearVirtualInputs();
    this.slashBuffer = 0;
    this.dashBuffer = 0;
    this.upgradeChoices = [];
    if (this.mode === 'paused' || this.mode === 'upgrade') {
      this.mode = 'playing';
    }
    if (isSolo) {
      this.heroDeathTimer = 1;
      this.attackAnimTimer = 0;
      this.dashTimer = 0;
      this.spawnBurst(this.px, this.py, 18, PALETTE_HEX.crimson, 72, 2);
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.65);
    }
    const heroCls =
      !isSolo && this.netSnapshot
        ? (this.netSnapshot.players.find((p) => p.id === this.coopPlayerId)?.classId ??
          this.netSnapshot.players[0]?.classId ??
          this.selectedClass)
        : this.selectedClass;
    const heroDef = CLASS_DEFS[heroCls];
    const heroPos =
      !isSolo && this.netSnapshot
        ? (this.netSnapshot.players.find((p) => p.id === this.coopPlayerId) ??
          this.netSnapshot.players[0] ?? { x: this.px, y: this.py })
        : { x: this.px, y: this.py };
    this.bossIntro = null;
    this.showStoryBanner(
      'hero_defeat',
      'hero',
      heroDef.name,
      CLASS_STORY[heroCls].defeat,
      heroDef.accent,
      Math.max(2.6, this.defeatDuration + 0.2),
      {
        kind: 'hero',
        playerId: !isSolo ? this.coopPlayerId : undefined,
        fallbackX: heroPos.x,
        fallbackY: heroPos.y,
      }
    );
    if (!this.defeatSfxPlayed) {
      this.defeatSfxPlayed = true;
      this.audio.sfxGameOver();
    }
    this.syncMusicState();
    this.syncBodyState();
    this.emitHud();
  }

  private finishDefeatSequence(): void {
    this.defeatActive = false;
    this.defeatElapsed = 0;
    this.heroDeathTimer = 0;
    this.mode = 'gameover';
    this.endReason = 'defeat';
    this.endBeatTimer = 0.55;
    this.gameOverRevealTimer = this.prefersReducedMotion() ? 0.25 : GAMEOVER_REVEAL_SECONDS;
    this.captureGameOverRun();
    this.syncMusicState();
    this.syncBodyState();
    this.emitHud();
  }

  private cancelDefeatSequence(): void {
    this.defeatActive = false;
    this.defeatElapsed = 0;
    this.defeatSfxPlayed = false;
    this.heroDeathTimer = 0;
    this.gameOverRevealTimer = 0;
  }

  private skipDefeatSequence(): void {
    if (!this.isDefeatSkipReady()) return;
    this.finishDefeatSequence();
  }

  // Public UI / Touch controls API
  private resetCoopTransientState(): void {
    this.interpPlayers.clear();
    this.interpEnemies.clear();
    this.interpProjectiles.clear();
    this.coopAttackAnims.clear();
    this.coopBossSpawnTimers.clear();
    this.coopEnemyDeathTimers.clear();
    this.lastCoopHudSig = '';
    this.propBreakAnims = [];
    this.slashes = [];
    this.pendingSlashes = [];
    this.shockwaves = [];
    this.afterimages = [];
    this.bolts = [];
    this.specialVisuals = [];
    this.clearPools();
  }

  public setTitleView(view: 'main' | 'class_select' | 'coop_lobby'): void {
    if (this.titleView === view) return;
    this.titleView = view;
    if (this.mode === 'title') {
      this.syncMusicState();
    }
  }

  public playMenuClick(): void {
    this.audio.unlock();
    this.audio.sfxMenuClick();
  }

  public playTypeBlip(voice: DialogueVoice = 'narrator'): void {
    this.audio.sfxTypeBlip(voice);
  }

  public dismissBossIntro(): void {
    if (!this.bossIntro) return;
    this.bossIntro = null;
    this.emitHud();
  }

  private clearStoryState(): void {
    this.awakeningPending = false;
    this.storyBanner = null;
    this.bossIntro = null;
    this.merchantBubble = null;
    this.lastBiomeBannerShown = null;
    this.whisperedShrineIds.clear();
    this.bossHalfSpokenIds.clear();
    this.coopDownedPlayerIds.clear();
  }

  public getStoryAnchor(target?: StoryAnchorTarget | null): { x: number; y: number } | null {
    if (!target) return null;
    const headOffset = target.headOffsetY ?? 12;
    if (target.kind === 'merchant') {
      // Beside his shoulder: he is too tall for a bubble above his head
      return { x: MERCHANT_NPC_X + 26, y: MERCHANT_NPC_Y - 4 };
    }
    if (target.kind === 'hero') {
      if (this.isCoop && this.netSnapshot) {
        const preferred = target.playerId
          ? this.netSnapshot.players.find((p) => p.id === target.playerId)
          : undefined;
        const me =
          preferred ??
          this.netSnapshot.players.find((p) => p.id === this.coopPlayerId) ??
          this.netSnapshot.players[0];
        // Above the name tag
        if (me) return { x: me.x, y: me.y - 27 };
      }
      return { x: this.px, y: this.py - 19 };
    }
    if (target.kind === 'boss') {
      if (this.isCoop && this.netSnapshot) {
        const boss =
          (target.entityId !== undefined
            ? this.netSnapshot.enemies.find((e) => e.id === target.entityId)
            : undefined) ?? this.netSnapshot.enemies.find((e) => e.kind === 'boss');
        if (boss) return { x: boss.x, y: boss.y - BOSS_SPEECH_OFFSET };
      } else {
        const boss =
          (target.entityId !== undefined
            ? this.enemies.find((e) => e.id === target.entityId)
            : undefined) ?? this.enemies.find((e) => e.kind === 'boss');
        if (boss) return { x: boss.x, y: boss.y - BOSS_SPEECH_OFFSET };
      }
      return { x: target.fallbackX, y: target.fallbackY - BOSS_SPEECH_OFFSET };
    }
    if (target.kind === 'shrine') {
      if (this.isCoop && this.netSnapshot?.pedestals && target.entityId !== undefined) {
        const pk = this.netSnapshot.pedestals.find((p) => p.id === target.entityId);
        if (pk) return { x: pk.x, y: pk.y - headOffset };
      } else if (target.entityId !== undefined) {
        const pk = this.pedestals.find((p) => p.id === target.entityId);
        if (pk) return { x: pk.x, y: pk.y - headOffset };
      }
      return { x: target.fallbackX, y: target.fallbackY - headOffset };
    }
    return { x: target.fallbackX, y: target.fallbackY };
  }

  private showStoryBanner(
    kind: StoryBannerKind,
    voice: DialogueVoice,
    speaker: string,
    text: string,
    accent: string,
    durationSec = 2.8,
    anchor?: StoryAnchorTarget
  ): void {
    if (!this.storyText) return;
    this.storyBanner = {
      id: this.storySeq++,
      kind,
      voice,
      speaker,
      text,
      accent,
      remainingSec: durationSec,
      durationSec,
      anchor,
    };
    this.emitHud();
  }

  private triggerBossIntro(
    bossKind: BossKind,
    entityId?: number,
    fallbackX = GAME_W / 2,
    fallbackY = 74
  ): void {
    if (!this.storyText) return;
    const def = getBossDef(bossKind);
    this.bossIntro = {
      id: this.storySeq++,
      bossKind,
      name: def.name,
      text: BOSS_STORY[bossKind].intro,
      accent: def.accent,
      remainingSec: BOSS_INTRO_PAUSE_SECONDS,
      durationSec: BOSS_INTRO_PAUSE_SECONDS,
      anchor: {
        kind: 'boss',
        entityId,
        fallbackX,
        fallbackY,
      },
    };
    this.emitHud();
  }

  private openMerchantBubbleGreeting(currentWave: number, playerCount: number): void {
    if (!this.storyText) return;
    const nextWave = currentWave + 1;
    const nextWaveIsBoss = this.selectedModifier === 'boss_rush' || (nextWave >= 5 && nextWave % 5 === 0);
    const hasMetMerchant = Boolean(this.progression.hasMetMerchant) || this.progression.merchantBuys > 0;
    const text = pickMerchantGreeting({
      nextWaveIsBoss,
      playerCount,
      defeatedBossCount: countWardensSlain(this.progression.defeatedBosses),
      victories: this.progression.victories,
      totalKills: this.progression.totalKills,
      hasMetMerchant,
    });
    if (!this.progression.hasMetMerchant) {
      this.progression.hasMetMerchant = true;
      saveProgression(this.progression);
    }
    this.merchantBubble = {
      seq: this.storySeq++,
      text,
      accent: MERCHANT_ACCENT,
      anchor: {
        kind: 'merchant',
        fallbackX: MERCHANT_NPC_X,
        fallbackY: MERCHANT_NPC_Y,
        headOffsetY: 15,
      },
    };
    this.emitHud();
  }

  private setMerchantBubbleQuip(kind: 'purchase' | 'broke' | 'restock'): void {
    if (!this.storyText) return;
    const anchor: StoryAnchorTarget = {
      kind: 'merchant',
      fallbackX: MERCHANT_NPC_X,
      fallbackY: MERCHANT_NPC_Y,
      headOffsetY: 15,
    };
    if (kind === 'purchase') {
      const res = nextRotatingQuip(MERCHANT_PURCHASE_QUIPS, this.merchantBuyQuipIdx);
      this.merchantBuyQuipIdx = res.index;
      this.merchantBubble = { seq: this.storySeq++, text: res.text, accent: MERCHANT_ACCENT, anchor };
    } else if (kind === 'broke') {
      const res = nextRotatingQuip(MERCHANT_BROKE_QUIPS, this.merchantBrokeQuipIdx);
      this.merchantBrokeQuipIdx = res.index;
      this.merchantBubble = { seq: this.storySeq++, text: res.text, accent: '#ff7b8a', anchor };
    } else {
      const res = nextRotatingQuip(MERCHANT_RESTOCK_QUIPS, this.merchantRestockQuipIdx);
      this.merchantRestockQuipIdx = res.index;
      this.merchantBubble = { seq: this.storySeq++, text: res.text, accent: '#38b6d6', anchor };
    }
    this.emitHud();
  }

  private prefersReducedMotion(): boolean {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  public beginSoloRunWithWipe(): void {
    if (this.mode !== 'title' || this.wipeActive) return;
    if (this.prefersReducedMotion()) {
      this.startNewRun(false);
      return;
    }
    this.audio.unlock();
    this.audio.sfxMenuClick();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.keysHeld.clear();
    this.wipeActive = true;
    this.wipeProgress = 0;
    this.wipeSwapped = false;
    this.wipeSide = 'north';
    this.wipeKind = 'solo_start';
    this.emitHud();
  }

  private isCoopHost(): boolean {
    if (this.isLocalCoop) return true;
    return Boolean(
      this.isCoop &&
        this.coopPlayerId &&
        this.netSnapshot &&
        this.netSnapshot.hostPlayerId === this.coopPlayerId
    );
  }

  private getRunRules() {
    return getRunRules(this.activeTrial, this.activeCurses);
  }

  /** Daily runs are the same for everyone, so they use the hero's first weapon. */
  private syncWeapon(): void {
    this.selectedWeapon = this.activeDailyDateKey
      ? CLASS_WEAPONS[this.selectedClass][0]
      : getChosenWeapon(this.progression, this.selectedClass);
  }

  public setWeapon(weapon: WeaponId): void {
    const { classId } = WEAPON_DEFS[weapon];
    if (this.mode !== 'title' || !isWeaponUnlocked(this.progression, weapon)) return;
    this.progression.weapons = { ...this.progression.weapons, [classId]: weapon };
    saveProgression(this.progression);
    this.syncWeapon();
    this.audio.unlock();
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  public setTrial(trial: number): void {
    const next = Math.min(this.progression.trialsOpen, sanitizeTrial(trial));
    if (this.progression.selectedTrial === next) return;
    this.progression.selectedTrial = next;
    saveProgression(this.progression);
    this.audio.unlock();
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  /** Trials belong to the Standard mode. */
  private getChosenTrial(): number {
    return this.selectedModifier === 'standard' && !this.activeDailyDateKey
      ? this.progression.selectedTrial
      : 0;
  }

  /** Curses the altars must not offer: those already taken, and one that does nothing without hearts. */
  private getClosedCurses(): CurseId[] {
    return this.selectedModifier === 'no_hearts' ? [...this.activeCurses, 'hollow_heart'] : this.activeCurses;
  }

  private getCurrentMaxHp(): number {
    const cls = CLASS_DEFS[this.selectedClass];
    const rawMax = Math.min(cls.maxHpCap, cls.maxHp + (this.stats.upgrades.max_heart ?? 0) * 2);
    return Math.max(2, applyModifierMaxHp(rawMax, this.selectedModifier) - this.getRunRules().maxHpLoss);
  }

  private countWin(): void {
    this.progression.victories += 1;
    this.openedTrial = openNextTrial(this.progression, this.activeTrial, this.selectedModifier);
  }

  /** A run given up by starting another one still belongs in the diary. */
  private logAbandonedRun(): void {
    const saved = this.savedSoloRun;
    if (!saved || (saved.wave < 2 && !saved.waveCleared)) return;
    recordRun(this.progression, {
      id: `left_${saved.savedAt}`,
      endedAt: saved.savedAt,
      classId: saved.classId,
      weapon: saved.weapon,
      mode: 'solo',
      modifier: saved.modifier,
      trial: saved.trial,
      ...(saved.dailyDateKey ? { daily: true } : {}),
      wave: saved.wave,
      score: saved.score,
      kills: saved.kills,
      level: saved.level,
      seconds: saved.seconds,
      result: saved.victoryShown ? 'won' : 'left',
      killer: null,
      upgrades: { ...saved.upgrades },
      curses: [...saved.curses],
      relics: [...(saved.relics ?? [])],
    });
  }

  private logFinishedRun(snap: { runId: string; score: number; wave: number; kills: number }): void {
    const room = this.isLocalCoop ? this.localCoopRoom?.getRunInfo() : undefined;
    const first = this.netSnapshot?.players[0];
    const run: RunRecord = {
      id: snap.runId,
      endedAt: Date.now(),
      classId: this.selectedClass,
      weapon: this.selectedWeapon,
      mode: this.isCoop ? 'coop' : 'solo',
      modifier: this.getActiveRunModifier(),
      trial: room?.trial ?? this.activeTrial,
      ...(this.activeDailyDateKey ? { daily: true } : {}),
      wave: snap.wave,
      score: snap.score,
      kills: snap.kills,
      level: this.isCoop ? this.netSnapshot?.level ?? 1 : this.stats.level,
      seconds: Math.floor(room?.seconds ?? this.runSeconds),
      result: this.endReason === 'victory' || (room?.won ?? this.victoryShown) ? 'won' : 'fell',
      killer: this.endReason === 'victory' ? null : room ? room.lastHitBy : this.lastHitBy,
      upgrades: { ...(this.isCoop ? first?.activeUpgrades : this.stats.upgrades) },
      curses: [...(this.isCoop ? this.netSnapshot?.activeCurses ?? [] : this.activeCurses)],
      relics: [...(this.isCoop ? this.netSnapshot?.relics ?? [] : this.relics)],
    };
    recordRun(this.progression, run);
  }

  public startNewRun(preserveOpeningWipe = false): void {
    if (this.isLocalCoop && this.localCoopRoom) {
      this.audio.unlock();
      this.audio.sfxMenuClick();
      this.localCoopRoom.restartRun(this.selectedModifier, this.getChosenTrial());
      this.localUpgradeCursors.clear();
      this.localInput.clear();
      const events = this.localCoopRoom.drainEvents();
      this.netSnapshot = this.localCoopRoom.getSnapshot(true);
      this.handleNetEvents(events);
      return;
    }

    this.isCoop = false;
    this.isLocalCoop = false;
    this.localCoopRoom = null;
    this.netSnapshot = null;

    this.audio.unlock();
    this.audio.sfxMenuClick();

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    this.keysHeld.clear();
    this.clearVirtualInputs();

    // Daily runs lend out their featured class, locked or not
    if (!this.activeDailyDateKey && !isClassUnlocked(this.progression, this.selectedClass)) {
      this.selectedClass = 'knight';
    }
    this.stats = createInitialStats(this.selectedClass);
    this.syncWeapon();
    this.activeTrial = this.getChosenTrial();
    this.openedTrial = 0;
    this.runSeconds = 0;
    this.lastHitBy = null;
    this.activeCurses = [];
    this.stats.maxHp = this.getCurrentMaxHp();
    this.stats.hp = this.stats.maxHp;
    this.wave = 1;
    this.activeBossKind = undefined;
    this.activeBossName = 'CRYPT KNIGHT';
    this.endReason = null;
    this.endBeatTimer = 0;
    this.hitstopTimer = 0;
    this.shakeTrauma = 0;
    this.vampKillCounter = 0;
    this.upgradeChoices = [];
    this.selectedUpgradeIndex = 0;

    this.px = 160;
    this.py = 96;
    this.facing = 'down';
    this.facingAngle = Math.PI / 2;
    this.walkDist = 0;
    this.pFlashTimer = 0;
    this.invulnTimer = 0.7;
    this.knockX = 0;
    this.knockY = 0;
    this.slashCooldown = 0;
    this.slashBuffer = 0;
    this.dashCooldown = 0;
    this.dashBuffer = 0;
    this.dashTimer = 0;
    this.attackAnimTimer = 0;
    this.attackAnimHand = undefined;
    this.heroDeathTimer = 0;
    this.cancelDefeatSequence();
    this.propBreakAnims = [];
    this.coopAttackAnims.clear();
    this.coopBossSpawnTimers.clear();
    this.coopEnemyDeathTimers.clear();
    this.activePowerUp = null;
    this.vampKillCounter = 0;
    this.comboGuardCharges = 0;
    this.inMerchantRoom = false;
    this.surprise = null;
    this.special = createSpecialState();
    this.specialVisuals = [];
    this.activeCurses = [];
    this.relics = [];
    this.decoy = undefined;
    this.pedestals = [];
    this.merchantRerollCount = 0;
    this.merchantBuysInVisit = 0;
    this.pedestalDeniedCooldown.clear();
    this.combo = 0;
    this.maxCombo = 0;
    this.comboTierIndex = 0;
    this.attackStep = 0;
    this.attackStepTimer = 0;
    this.burstRings = [];
    this.squashX = 1;
    this.squashY = 1;

    this.enemies = [];
    this.projectiles = [];
    this.pickups = [];
    this.slashes = [];
    this.pendingSlashes = [];
    this.shockwaves = [];
    this.afterimages = [];
    this.flames = [];
    this.bolts = [];
    this.clearPools();
    this.pendingForcedBossKind = undefined;
    if (preserveOpeningWipe) {
      this.wipeActive = true;
      this.wipeProgress = Math.max(0.5, this.wipeProgress);
      this.wipeSwapped = true;
    } else {
      this.wipeActive = false;
      this.wipeProgress = 0;
      this.wipeSwapped = false;
      this.wipeKind = 'door';
    }
    this.pendingDoorTransition = null;
    this.setChamberState('crypt', 'hall', 'south');

    this.savedRunId = null;
    this.lastRunSnapshot = null;
    this.victoryShown = false;
    this.tyrantSlain = false;
    this.victoryModalOpen = false;
    this.endlessActive = false;
    this.waveTookDamage = false;
    this.lastNearbyPedestalId = null;
    if (!this.activeDailyDateKey) {
      this.runSeed = Math.floor(Math.random() * 0xffffffff) >>> 0;
    }
    this.logAbandonedRun();
    this.clearCurrentSoloCheckpoint();
    this.clearStoryState();
    this.applyStartingUpgrade();
    this.progression.totalRuns += 1;
    saveProgression(this.progression);
    this.mode = 'playing';
    this.syncMusicState(this.classIdToMusicTrack(this.selectedClass));
    this.beginWave(1);
    const clsDef = CLASS_DEFS[this.selectedClass];
    this.showStoryBanner(
      'class',
      'hero',
      clsDef.name,
      CLASS_STORY[this.selectedClass].opening,
      clsDef.accent,
      3.1,
      { kind: 'hero', fallbackX: this.px, fallbackY: this.py, headOffsetY: 13 }
    );
    this.lastBiomeBannerShown = this.biome;
    this.syncBodyState();
    this.emitHud();
  }

  public startDailyRun(): void {
    this.dailyConfig = getDailyRunConfig();
    this.activeDailyDateKey = this.dailyConfig.dateKey;
    this.selectedModifier = this.dailyConfig.modifier;
    this.selectedClass = this.dailyConfig.featuredClass;
    this.runSeed = this.dailyConfig.seed;
    this.startNewRun(false);
  }

  public clearActiveDailyContext(): void {
    if (this.activeDailyDateKey) {
      this.selectedClass = this.savedSelectedClass;
      this.selectedModifier = this.savedSelectedModifier;
    }
    this.activeDailyDateKey = null;
    this.syncWeapon();
  }

  public resumeSavedSoloRun(): void {
    const saved = loadSavedSoloRun();
    if (!saved) {
      this.savedSoloRun = null;
      this.emitHud();
      return;
    }
    this.isCoop = false;
    this.isLocalCoop = false;
    this.localCoopRoom = null;
    this.netSnapshot = null;

    this.audio.unlock();
    this.audio.sfxMenuClick();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.keysHeld.clear();
    this.clearVirtualInputs();

    this.selectedClass = saved.classId;
    this.selectedWeapon = saved.weapon;
    this.activeTrial = saved.trial;
    this.openedTrial = 0;
    this.runSeconds = saved.seconds;
    this.lastHitBy = null;
    this.selectedModifier = saved.modifier;
    this.activeDailyDateKey = saved.dailyDateKey;
    this.runSeed = saved.runSeed;

    this.stats = {
      ...createInitialStats(saved.classId),
      hp: saved.hp,
      maxHp: saved.maxHp,
      xp: saved.xp,
      xpToNext: saved.xpToNext,
      level: saved.level,
      coins: saved.coins,
      kills: saved.kills,
      score: saved.score,
      upgrades: { ...saved.upgrades },
    };
    this.wave = saved.wave;
    this.maxCombo = saved.maxCombo;
    this.combo = 0;
    this.comboTierIndex = 0;
    this.activeCurses = [...saved.curses];
    this.relics = [...(saved.relics ?? [])];
    this.discoverRelics(this.relics);
    this.victoryShown = saved.victoryShown;
    this.tyrantSlain = saved.tyrantSlain ?? false;
    this.victoryModalOpen = false;
    this.endlessActive = saved.endlessActive;
    this.endReason = null;
    this.endBeatTimer = 0;
    this.hitstopTimer = 0;
    this.shakeTrauma = 0;
    this.vampKillCounter = 0;
    this.upgradeChoices = [];
    this.selectedUpgradeIndex = 0;
    this.px = 160;
    this.py = 96;
    this.facing = 'down';
    this.facingAngle = Math.PI / 2;
    this.walkDist = 0;
    this.pFlashTimer = 0;
    this.invulnTimer = 1.0;
    this.knockX = 0;
    this.knockY = 0;
    this.slashCooldown = 0;
    this.slashBuffer = 0;
    this.dashCooldown = 0;
    this.dashBuffer = 0;
    this.dashTimer = 0;
    this.attackAnimTimer = 0;
    this.attackAnimHand = undefined;
    this.heroDeathTimer = 0;
    this.cancelDefeatSequence();
    this.propBreakAnims = [];
    this.coopAttackAnims.clear();
    this.coopBossSpawnTimers.clear();
    this.coopEnemyDeathTimers.clear();
    this.activePowerUp = null;
    this.inMerchantRoom = false;
    this.surprise = saved.surprise
      ? createSurpriseRoom(saved.surprise.kind, saved.surprise)
      : null;
    this.special = createSpecialState(saved.specialCharge);
    this.specialVisuals = [];
    this.decoy = undefined;
    this.pedestals = [];
    this.merchantRerollCount = 0;
    this.merchantBuysInVisit = 0;
    this.pedestalDeniedCooldown.clear();
    this.burstRings = [];
    this.enemies = [];
    this.projectiles = [];
    this.pickups = [];
    this.slashes = [];
    this.pendingSlashes = [];
    this.shockwaves = [];
    this.afterimages = [];
    this.flames = [];
    this.bolts = [];
    this.clearPools();
    this.pendingForcedBossKind = undefined;
    this.wipeActive = false;
    this.wipeProgress = 0;
    this.wipeSwapped = false;
    this.pendingDoorTransition = null;
    this.lastNearbyPedestalId = null;
    this.setChamberState(saved.biome, saved.roomShape, saved.entrySide);
    this.savedRunId = null;
    this.lastRunSnapshot = null;
    const restoredChoices = (saved.pendingUpgradeIds ?? [])
      .map((id) => UPGRADE_POOL.find((u) => u.id === id))
      .filter((u): u is UpgradeDef => Boolean(u));
    if (restoredChoices.length > 0) {
      this.upgradeChoices = restoredChoices;
      this.selectedUpgradeIndex = 0;
      this.mode = 'upgrade';
    } else {
      this.mode = 'playing';
    }
    this.syncMusicState(this.classIdToMusicTrack(this.selectedClass));
    if (saved.inMerchantRoom || saved.waveCleared) {
      this.restoreClearedRoom(saved);
    } else if (saved.surprise) {
      this.enterSurpriseRoom(saved.surprise.kind);
    } else {
      this.pendingForcedBossKind = saved.bossKind;
      this.beginWave(saved.wave);
    }
    this.syncBodyState();
    this.emitHud();
  }

  /** Puts a resumed run back in front of the open doors of a room it had already cleared. */
  private restoreClearedRoom(saved: SavedSoloRun): void {
    this.inMerchantRoom = Boolean(saved.inMerchantRoom);
    this.merchantRerollCount = saved.merchantRerollCount ?? 0;
    this.merchantBuysInVisit = saved.merchantBuysInVisit ?? 0;
    this.waveCheckpoint = null;
    this.pendingSpawns = [];
    this.pendingSpawnModifiers = [];
    this.pillars = [];
    this.spikes = [];
    this.lava = [];
    this.props = [];
    this.isBossWave = false;
    this.activeBossKind = undefined;
    this.activeBossName = 'CRYPT KNIGHT';

    this.pedestals = (saved.pedestals ?? []).map((pk) => ({ ...pk, id: this.nextId++ }));
    if (this.inMerchantRoom && this.pedestals.length === 0) {
      // Saves from before the shop stock was stored
      this.pedestals = this.rollShopPedestals();
    }
    if (saved.doors && saved.doors.length > 0) {
      this.doors = saved.doors.map((d) => ({ ...d }));
      this.doorsOpen = true;
    } else {
      this.openSoloDoors(!this.inMerchantRoom);
    }

    const spot = findRestingSpot(
      this.entrySide,
      this.doors,
      this.pedestals,
      this.getSolidObstacles(),
      this.pRadius
    );
    this.px = spot.x;
    this.py = spot.y;
    this.saveCurrentSoloCheckpoint();
  }

  /**
   * RNG for one specific decision of this run. Each decision gets its own stream
   * derived from the run seed, so results never depend on how combat played out
   * or on whether the run was saved and resumed.
   */
  private seededRng(decision: string): () => number {
    return createSeededRng(hashStringToSeed(`${this.runSeed}:${decision}`));
  }

  private rollShopPedestals(): MerchantPedestal[] {
    const offers = rollMerchantRoomPedestals(
      this.wave,
      this.merchantRerollCount,
      this.stats.upgrades,
      this.getClosedCurses(),
      this.seededRng(`shop:${this.wave}:${this.merchantRerollCount}`),
      () => this.nextId++,
      this.merchantBuysInVisit,
      false
    );
    return raisePrices(offers, this.getRunRules().priceMult);
  }

  public continueEndlessAfterVictory(): void {
    if (!this.victoryModalOpen) return;
    this.victoryModalOpen = false;
    this.endlessActive = true;
    this.audio.unlock();
    this.audio.sfxMenuClick();
    if (this.localCoopRoom) {
      this.localInput.clear();
      this.localCoopRoom.continueAfterVictory();
      this.saveCoopRun();
    } else {
      this.openSoloDoors();
      this.saveCurrentSoloCheckpoint();
      this.maybeOpenAwakening();
    }
    this.syncMusicState();
    this.emitHud();
  }

  public finishRunFromVictory(): void {
    if (!this.victoryModalOpen) return;
    this.victoryModalOpen = false;
    // Finishing one kind of run leaves a save of the other kind alone
    if (this.isLocalCoop) this.clearCoopRun();
    else if (!this.isCoop) this.clearCurrentSoloCheckpoint();
    this.mode = 'gameover';
    this.endReason = 'victory';
    this.endBeatTimer = 0.25;
    this.gameOverRevealTimer = this.prefersReducedMotion() ? 0.25 : GAMEOVER_REVEAL_SECONDS;
    this.captureGameOverRun();
    this.syncMusicState();
    this.syncBodyState();
    this.maybeOpenAwakening();
    this.emitHud();
  }

  /** Adds relics to the codex. A spent hourglass counts as the cracked one it was. */
  private discoverRelics(ids: readonly RelicId[]): void {
    const found = this.progression.discoveredRelics;
    const before = found.length;
    for (const id of ids) {
      const relic = id === 'spent_hourglass' ? 'cracked_hourglass' : id;
      if (!found.includes(relic)) found.push(relic);
    }
    if (found.length > before) saveProgression(this.progression);
  }

  /** Daily runs skip this so that everyone plays the same run. */
  private applyStartingUpgrade(): void {
    const id = this.progression.startingUpgrade;
    if (!id || this.activeDailyDateKey) return;
    this.stats = applyUpgrade(this.stats, id, this.selectedClass);
    if (id === 'combo_guard') this.comboGuardCharges += 1;
    if (!this.progression.discoveredUpgrades.includes(id)) {
      this.progression.discoveredUpgrades.push(id);
    }
  }

  public setStartingUpgrade(id: UpgradeId | null): void {
    if (id && !getUnlockedStartingUpgrades(this.progression).includes(id)) return;
    if (this.progression.startingUpgrade === id) return;
    this.progression.startingUpgrade = id;
    saveProgression(this.progression);
    this.audio.unlock();
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  /** Feats earned together are shown one after another, as each names a reward. */
  private showFeatToast(id: FeatId): void {
    if (this.recentFeat !== null) {
      this.featToastQueue.push(id);
      return;
    }
    this.recentFeat = id;
    this.recentFeatTimer = 3.4;
  }

  private announceFeat(id: FeatId): void {
    if (!unlockFeat(this.progression, id)) return;
    this.showFeatToast(id);
    saveProgression(this.progression);
    this.audio.sfxPowerUp?.();
  }

  private checkBuildFeats(): void {
    const totalLevels = Object.values(this.stats.upgrades).reduce(
      (sum, v) => sum + (v ?? 0),
      0
    );
    if (totalLevels >= 6) {
      this.announceFeat('overgeared');
    }
    const synergies = getUpgradeSynergies(this.stats.upgrades, this.activeCurses);
    if (synergies.some((s) => s.active)) {
      this.announceFeat('synergy_master');
    }
  }

  /**
   * Resuming mid-wave replays the wave, so mid-wave saves keep the state from the
   * start of that wave (minus any health lost since). Otherwise the score and loot
   * of a wave could be collected again and again by quitting and resuming.
   */
  private saveCurrentSoloCheckpoint(): void {
    if (this.isCoop || this.isLocalCoop || this.defeatActive) return;
    if (this.mode !== 'playing' && this.mode !== 'paused' && this.mode !== 'upgrade') return;
    if (this.stats.hp <= 0) return;
    const live: SavedSoloRun = {
      version: 1,
      savedAt: Date.now(),
      classId: this.selectedClass,
      weapon: this.selectedWeapon,
      modifier: this.selectedModifier,
      trial: this.activeTrial,
      seconds: Math.floor(this.runSeconds),
      dailyDateKey: this.activeDailyDateKey,
      runSeed: this.runSeed,
      wave: this.wave,
      hp: Math.max(1, Math.min(this.stats.maxHp, this.stats.hp)),
      maxHp: this.stats.maxHp,
      xp: this.stats.xp,
      xpToNext: this.stats.xpToNext,
      level: this.stats.level,
      coins: this.stats.coins,
      kills: this.stats.kills,
      score: this.stats.score,
      maxCombo: this.maxCombo,
      upgrades: { ...this.stats.upgrades },
      curses: [...this.activeCurses],
      relics: [...this.relics],
      biome: this.biome,
      roomShape: this.roomShape,
      entrySide: this.entrySide,
      victoryShown: this.victoryShown,
      tyrantSlain: this.tyrantSlain,
      endlessActive: this.endlessActive,
      inMerchantRoom: this.inMerchantRoom,
      ...(this.surprise
        ? {
            surprise: {
              kind: this.surprise.kind,
              done: this.surprise.phase === 'done',
              throwsLeft: this.surprise.throwsLeft,
            },
          }
        : {}),
      specialCharge: this.special.charge,
      ...(this.mode === 'upgrade' && this.upgradeChoices.length > 0
        ? { pendingUpgradeIds: this.upgradeChoices.map((u) => u.id) }
        : {}),
      ...(this.pendingForcedBossKind ? { bossKind: this.pendingForcedBossKind } : {}),
      ...(this.doorsOpen
        ? {
            waveCleared: true,
            doors: this.doors.map((d) => ({ ...d })),
            pedestals: this.pedestals.map((pk) => ({ ...pk })),
            merchantRerollCount: this.merchantRerollCount,
            merchantBuysInVisit: this.merchantBuysInVisit,
          }
        : {}),
    };
    const saved: SavedSoloRun =
      this.waveCheckpoint && !this.doorsOpen
        ? {
            ...this.waveCheckpoint,
            savedAt: live.savedAt,
            seconds: live.seconds,
            hp: Math.min(this.waveCheckpoint.hp, live.hp),
            // An hourglass used this wave stays used
            relics: live.relics,
          }
        : live;
    this.savedSoloRun = saved;
    saveSoloRun(saved);
  }

  private clearCurrentSoloCheckpoint(): void {
    this.savedSoloRun = null;
    clearSavedSoloRun();
  }

  private getNearbyPedestalInfo(): NearbyPedestalInfo | null {
    if (this.isCoop && !this.isLocalCoop) return null;
    const list =
      this.isCoop && this.netSnapshot
        ? this.netSnapshot.pedestals ?? []
        : this.pedestals;
    if (!list.length) return null;
    const coins =
      this.isCoop && this.netSnapshot
        ? this.netSnapshot.teamCoins
        : this.stats.coins;
    // On a shared screen, any hero standing by a pedestal shows its description
    const heroes: Vec2[] =
      this.isCoop && this.netSnapshot
        ? this.netSnapshot.players.filter((p) => !p.downed)
        : [{ x: this.px, y: this.py }];
    let best: { pk: MerchantPedestal; dist: number } | null = null;
    for (const pk of list) {
      if (pk.purchased) continue;
      const dist = Math.min(...heroes.map((h) => Math.hypot(h.x - pk.x, h.y - pk.y)));
      if (dist <= 32 && (!best || dist < best.dist)) {
        best = { pk, dist };
      }
    }
    if (!best) return null;
    const pk = best.pk;
    return {
      label: pk.label,
      subLabel: pk.subLabel,
      kind: pk.kind,
      cost: pk.cost,
      canAfford: isFreePedestal(pk.kind) || coins >= pk.cost,
      accent: pk.accent,
      curseId: pk.curseId,
    };
  }

  public togglePause(): void {
    if (this.defeatActive || this.victoryModalOpen || this.awakeningOpen) return;
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.saveCurrentSoloCheckpoint();
      this.saveCoopRun();
      this.syncMusicState();
      this.audio.sfxMenuClick();
      this.keysHeld.clear();
      this.localInput.clear();
      this.clearVirtualInputs();
      this.syncBodyState();
      this.emitHud();
    } else if (this.mode === 'paused') {
      this.mode = 'playing';
      this.localInput.clear();
      this.syncMusicState();
      this.audio.sfxMenuClick();
      this.syncBodyState();
      this.emitHud();
    }
  }

  public returnToTitle(): void {
    this.saveCurrentSoloCheckpoint();
    this.saveCoopRun();
    this.cancelDefeatSequence();
    this.isCoop = false;
    this.isLocalCoop = false;
    this.localCoopRoom = null;
    this.localPlayerDevices.clear();
    this.localUpgradeCursors.clear();
    this.coopAttackAnims.clear();
    this.netSnapshot = null;
    this.upgradeChoices = [];
    this.wipeActive = false;
    this.wipeProgress = 0;
    this.wipeSwapped = false;
    this.wipeKind = 'door';
    this.pendingDoorTransition = null;
    this.inMerchantRoom = false;
    this.surprise = null;
    this.special = createSpecialState();
    this.specialVisuals = [];
    this.activeCurses = [];
    this.relics = [];
    this.decoy = undefined;
    this.pedestals = [];
    this.merchantRerollCount = 0;
    this.merchantBuysInVisit = 0;
    this.pedestalDeniedCooldown.clear();
    this.comboGuardCharges = 0;
    this.setChamberState('crypt', 'hall', 'south');
    this.resetTitleLayout();
    this.savedRunId = null;
    this.lastRunSnapshot = null;
    this.victoryModalOpen = false;
    this.selectedClass = this.savedSelectedClass;
    this.selectedModifier = this.savedSelectedModifier;
    this.activeDailyDateKey = null;
    this.activeTrial = 0;
    this.syncWeapon();
    this.clearStoryState();
    this.titleView = 'main';
    this.mode = 'title';
    this.syncMusicState();
    this.audio.sfxMenuClick();
    this.keysHeld.clear();
    this.clearVirtualInputs();
    this.syncBodyState();
    this.emitHud();
  }

  public toggleMute(): void {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    this.persistRecords();
    if (!muted) {
      this.audio.sfxMenuClick();
    }
    this.emitHud();
  }

  public toggleMusicMute(): void {
    this.audio.unlock();
    this.audio.toggleMusicMute();
    this.persistRecords();
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  public toggleCrt(): void {
    this.crt = !this.crt;
    this.persistRecords();
    this.emitHud();
  }

  public setSfxVolume(vol: number, preview = false): void {
    this.audio.unlock();
    this.audio.setSfxVolume(sanitizeVolume(vol, 1));
    this.persistRecords();
    if (preview && !this.audio.isMuted() && this.audio.getSfxVolume() > 0) {
      this.audio.sfxMenuClick();
    }
    this.emitHud();
  }

  public setMusicVolume(vol: number): void {
    this.audio.unlock();
    this.audio.setMusicVolume(sanitizeVolume(vol, 1));
    this.persistRecords();
    this.emitHud();
  }

  public setScreenShakeMode(mode: ScreenShakeMode): void {
    this.screenShake = sanitizeScreenShakeMode(mode);
    this.persistRecords();
    this.audio.unlock();
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  public setHitFlashes(enabled: boolean): void {
    this.hitFlashes = Boolean(enabled);
    this.persistRecords();
    this.audio.unlock();
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  public setDamageNumbers(enabled: boolean): void {
    this.damageNumbers = Boolean(enabled);
    this.persistRecords();
    this.audio.unlock();
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  public setVibration(enabled: boolean): void {
    this.rumble.enabled = Boolean(enabled);
    this.persistRecords();
    this.audio.unlock();
    this.audio.sfxMenuClick();
    this.buzz('hurt');
    this.emitHud();
  }

  /** Shakes what the solo player, or one co-op hero, is holding. */
  private buzz(kind: RumbleKind, playerId?: string): void {
    if (this.isCoop && this.isLocalCoop) {
      for (const [id, device] of this.localPlayerDevices) {
        if (!playerId || id === playerId) this.rumble.play(device, kind);
      }
    } else if (this.isCoop && playerId && playerId !== this.coopPlayerId) {
      return;
    } else if (this.lastInput !== 'keys') {
      this.rumble.play(this.lastInput === 'pad' ? this.lastPad : 'touch', kind);
    }
  }

  public setDirectionalPointers(enabled: boolean): void {
    this.directionalPointers = Boolean(enabled);
    this.persistRecords();
    this.audio.unlock();
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  public setTextSize(size: TextSize): void {
    this.textSize = size;
    this.persistRecords();
    this.audio.unlock();
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  /** Turning the hints back on starts the guide over; turning them off ends it. */
  public setGuideEnabled(enabled: boolean): void {
    this.progression.guideSeen = enabled ? [] : [...GUIDE_STEPS];
    this.guide = new Guide(this.progression.guideSeen);
    saveProgression(this.progression);
    this.audio.unlock();
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  private getGuideText(): string | null {
    const { step } = this.guide;
    if (!step) return null;
    return getGuideText(
      step,
      this.lastInput,
      this.localInput.getPadBindings(this.lastPad),
      this.localControlSettings.solo
    );
  }

  private updateGuide(dt: number): void {
    // A pedestal's card takes the hint's place on screen, so the hint waits
    if (this.getNearbyPedestalInfo()) return;
    const doorsOpen = this.isCoop ? Boolean(this.netSnapshot?.doorsOpen) : this.doorsOpen;
    const pedestals = (this.isCoop ? this.netSnapshot?.pedestals : this.pedestals) ?? [];
    // The chest and the soul explain themselves
    const unsold = pedestals.filter(
      (pk) =>
        !pk.purchased &&
        !['chest', 'soul_free', 'soul_take', 'mirror', 'stake_gold', 'stake_blood'].includes(pk.kind)
    );
    const step = this.guide.step;
    // Not the hero's position: a hit or a new room moves that too
    const steer = this.getInputVector();
    const saw = this.guide.tick(dt, {
      teachControls: !this.isCoop && !this.wipeActive,
      doorsOpen,
      hasPedestal: unsold.some((pk) => pk.kind !== 'shrine'),
      hasCurse: unsold.some((pk) => pk.kind === 'shrine'),
      moved: steer.x !== 0 || steer.y !== 0,
      attacked: this.slashCooldown > 0,
      dashed: this.dashTimer > 0,
      specialReady: this.special.charge >= SPECIAL_FULL,
      bought: doorsOpen && unsold.length < pedestals.length,
    });
    if (saw) saveProgression(this.progression);
    if (this.guide.step !== step) this.emitHud();
  }

  public setStoryText(enabled: boolean): void {
    this.storyText = Boolean(enabled);
    if (!this.storyText) {
      this.storyBanner = null;
      this.bossIntro = null;
      this.merchantBubble = null;
    }
    this.persistRecords();
    this.audio.unlock();
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  public setTouchControlsMode(mode: TouchControlsMode): void {
    this.touchControlsMode = sanitizeTouchControlsMode(mode);
    this.persistRecords();
    this.audio.unlock();
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  public resetSettings(): void {
    this.audio.unlock();
    this.audio.setMuted(DEFAULT_USER_SETTINGS.muted);
    this.audio.setMusicMuted(DEFAULT_USER_SETTINGS.musicMuted);
    this.audio.setSfxVolume(DEFAULT_USER_SETTINGS.sfxVolume);
    this.audio.setMusicVolume(DEFAULT_USER_SETTINGS.musicVolume);
    this.crt = DEFAULT_USER_SETTINGS.crt;
    this.screenShake = DEFAULT_USER_SETTINGS.screenShake;
    this.hitFlashes = DEFAULT_USER_SETTINGS.hitFlashes;
    this.damageNumbers = DEFAULT_USER_SETTINGS.damageNumbers;
    this.rumble.enabled = DEFAULT_USER_SETTINGS.vibration;
    this.directionalPointers = DEFAULT_USER_SETTINGS.directionalPointers;
    this.storyText = DEFAULT_USER_SETTINGS.storyText;
    this.touchControlsMode = DEFAULT_USER_SETTINGS.touchControlsMode;
    this.textSize = DEFAULT_USER_SETTINGS.textSize;
    this.persistRecords();
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  public clearHighScores(): void {
    this.highScore = 0;
    this.bestWave = 0;
    this.highScoresByModifier = createEmptyModifierScores();
    this.highScores = this.highScoresByModifier.standard;
    this.progression.dailyHighScores = [];
    this.progression.dailyHighScoresByDate = {};
    this.progression.dailyBestScore = {};
    saveProgression(this.progression);
    this.savedRunId = null;
    this.persistRecords();
    this.audio.unlock();
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  public setSelectedClass(classId: ClassId): void {
    const next = sanitizeClassId(classId);
    if (this.selectedClass === next || !isClassUnlocked(this.progression, next)) return;
    this.selectedClass = next;
    this.savedSelectedClass = next;
    this.syncWeapon();
    this.stats = createInitialStats(next);
    this.audio.unlock();
    this.audio.sfxMenuClick();
    if (this.mode === 'title' && this.titleView === 'class_select') {
      this.syncMusicState();
    }
    this.persistRecords();
    this.emitHud();
  }

  public chooseUpgrade(index: number): void {
    if (this.mode !== 'upgrade' || this.isCoop) return;
    const picked = this.upgradeChoices[index];
    if (!picked) return;
    const prevMaxHp = this.stats.maxHp;
    const prevHp = this.stats.hp;
    this.stats = applyUpgrade(this.stats, picked.id, this.selectedClass);
    if (picked.id === 'max_heart') {
      const nextMax = this.getCurrentMaxHp();
      const grew = nextMax > prevMaxHp;
      this.stats.maxHp = nextMax;
      this.stats.hp = grew ? Math.min(nextMax, prevHp + 2) : Math.min(nextMax, prevHp);
    }
    if (picked.id === 'combo_guard') {
      this.comboGuardCharges += 1;
    }
    if (!this.progression.discoveredUpgrades.includes(picked.id)) {
      this.progression.discoveredUpgrades.push(picked.id);
      saveProgression(this.progression);
    }
    this.checkBuildFeats();
    this.upgradeChoices = [];
    this.selectedUpgradeIndex = 0;
    this.mode = 'playing';
    this.invulnTimer = Math.max(this.invulnTimer, 0.7);
    this.syncMusicState();
    this.audio.sfxWaveStart();
    this.spawnFloatText(picked.name, this.px, this.py - 12, picked.accent);
    this.spawnBurst(this.px, this.py, 14, picked.accent, 60);
    this.saveCurrentSoloCheckpoint();
    this.syncBodyState();
    this.emitHud();
  }

  public selectUpgradeIndex(index: number): void {
    if (this.mode !== 'upgrade') return;
    if (this.isCoop && !this.isCoopHost()) return;
    this.selectedUpgradeIndex = Math.max(0, Math.min(this.upgradeChoices.length - 1, index));
    this.emitHud();
  }

  public setVirtualMove(dx: number, dy: number): void {
    if (dx !== 0 || dy !== 0) this.lastInput = 'touch';
    this.virtualMoveX = dx;
    this.virtualMoveY = dy;
  }

  public setVirtualAimLock(locked: boolean): void {
    this.virtualAimLock = locked;
  }

  public triggerVirtualAttack(): void {
    if (this.mode !== 'playing' || this.defeatActive) return;
    this.audio.unlock();
    this.slashBuffer = 0.14;
  }

  public triggerVirtualDash(): void {
    if (this.mode !== 'playing' || this.defeatActive) return;
    this.audio.unlock();
    this.dashBuffer = 0.14;
  }

  public triggerVirtualSpecial(): void {
    if (this.mode !== 'playing' || this.defeatActive) return;
    this.audio.unlock();
    this.special.buffer = SPECIAL_BUFFER_SECONDS;
  }

  public setRunModifier(mod: RunModifierId): void {
    const next = sanitizeRunModifier(mod);
    this.selectedModifier = next;
    this.savedSelectedModifier = next;
    this.emitHud();
  }

  public getActiveRunModifier(): RunModifierId {
    return this.isCoop && this.netSnapshot?.modifier
      ? sanitizeRunModifier(this.netSnapshot.modifier)
      : this.selectedModifier;
  }

  private captureGameOverRun(): void {
    this.currentRunSeq += 1;
    const runId = `run_${Date.now()}_${this.currentRunSeq}`;
    this.savedRunId = null;
    const activeMod = this.getActiveRunModifier();

    if (this.isCoop && this.netSnapshot) {
      const snap = this.netSnapshot;
      this.lastRunSnapshot = {
        runId,
        score: Math.max(0, Math.floor(snap.teamScore)),
        wave: Math.max(1, Math.floor(snap.wave)),
        kills: Math.max(0, Math.floor(snap.teamKills)),
        gold: Math.max(0, Math.floor(snap.teamCoins)),
        classId: this.selectedClass,
        mode: 'coop',
        modifier: activeMod,
      };
    } else {
      this.lastRunSnapshot = {
        runId,
        score: Math.max(0, Math.floor(this.stats.score)),
        wave: Math.max(1, Math.floor(this.wave)),
        kills: Math.max(0, Math.floor(this.stats.kills)),
        gold: Math.max(0, Math.floor(this.stats.coins)),
        classId: this.selectedClass,
        mode: 'solo',
        modifier: activeMod,
      };
    }

    this.raiseRecords(this.lastRunSnapshot);
    this.logFinishedRun(this.lastRunSnapshot);
    if (!this.isCoop) {
      this.clearCurrentSoloCheckpoint();
    }
    if (this.activeDailyDateKey) {
      const score = this.lastRunSnapshot.score;
      if (score > (this.progression.dailyBestScore[this.activeDailyDateKey] ?? 0)) {
        this.progression.dailyBestScore[this.activeDailyDateKey] = score;
      }
      this.announceFeat('daily_runner');
    }
    saveProgression(this.progression);
    this.persistRecords();
  }

  private checkHighScoreQualification(snap: {
    score: number;
    modifier: RunModifierId;
  }): { qualifiesMod: boolean; qualifiesDaily: boolean } {
    const mod = sanitizeRunModifier(snap.modifier);
    const modList = this.highScoresByModifier[mod] ?? [];
    const qualifiesMod = qualifiesForHighScores(snap.score, modList);
    const qualifiesDaily = Boolean(
      this.activeDailyDateKey &&
      !this.isCoop &&
      qualifiesForHighScores(
        snap.score,
        getDailyScoresForDate(this.progression, this.activeDailyDateKey)
      )
    );
    return { qualifiesMod, qualifiesDaily };
  }

  public saveLocalHighScore(rawInitials: string): LocalScoreEntry | null {
    const snap = this.lastRunSnapshot;
    if (!snap || this.savedRunId === snap.runId) return null;
    const mod = sanitizeRunModifier(snap.modifier);
    const { qualifiesMod, qualifiesDaily } = this.checkHighScoreQualification(snap);
    if (!qualifiesMod && !qualifiesDaily) return null;

    const initials = sanitizeInitials(rawInitials) || 'HERO';
    const entry: LocalScoreEntry = {
      id: snap.runId,
      initials,
      score: snap.score,
      wave: snap.wave,
      kills: snap.kills,
      gold: snap.gold,
      classId: snap.classId,
      mode: snap.mode,
      modifier: mod,
      createdAt: Date.now(),
    };

    if (qualifiesMod) {
      const updated = insertModifierHighScore(
        {
          highScore: this.highScore,
          bestWave: this.bestWave,
          muted: this.audio.isMuted(),
          musicMuted: this.audio.isMusicMuted(),
          sfxVolume: this.audio.getSfxVolume(),
          musicVolume: this.audio.getMusicVolume(),
          crt: this.crt,
          screenShake: this.screenShake,
          hitFlashes: this.hitFlashes,
          damageNumbers: this.damageNumbers,
          vibration: this.rumble.enabled,
          directionalPointers: this.directionalPointers,
          touchControlsMode: this.touchControlsMode,
          textSize: this.textSize,
          selectedClass: this.selectedClass,
          lastInitials: initials,
          highScores: this.highScores,
          highScoresByModifier: this.highScoresByModifier,
        },
        mod,
        entry
      );
      this.highScoresByModifier = {
        ...createEmptyModifierScores(),
        ...(updated.highScoresByModifier ?? {}),
      };
      this.highScores = this.highScoresByModifier.standard;
    }
    this.lastInitials = initials;
    this.savedRunId = snap.runId;
    this.raiseRecords(snap);
    if (this.activeDailyDateKey && qualifiesDaily) {
      this.progression = insertDailyHighScore(this.progression, entry, this.activeDailyDateKey);
      saveProgression(this.progression);
    }
    this.persistRecords();
    this.audio.unlock();
    this.audio.sfxCoin();
    this.emitHud();
    return entry;
  }

  /** Easy runs keep to their own score board and leave the overall bests alone. */
  private raiseRecords(run: { score: number; wave: number; modifier: RunModifierId }): boolean {
    if (run.modifier === 'easy') return false;
    if (run.score <= this.highScore && run.wave <= this.bestWave) return false;
    this.highScore = Math.max(this.highScore, run.score);
    this.bestWave = Math.max(this.bestWave, run.wave);
    return true;
  }

  private raiseSoloRecords(): void {
    const run = { score: this.stats.score, wave: this.wave, modifier: this.selectedModifier };
    if (this.raiseRecords(run)) this.persistRecords();
  }

  private persistRecords(): void {
    saveRecords({
      highScore: this.highScore,
      bestWave: this.bestWave,
      muted: this.audio.isMuted(),
      musicMuted: this.audio.isMusicMuted(),
      sfxVolume: this.audio.getSfxVolume(),
      musicVolume: this.audio.getMusicVolume(),
      crt: this.crt,
      screenShake: this.screenShake,
      hitFlashes: this.hitFlashes,
      damageNumbers: this.damageNumbers,
      vibration: this.rumble.enabled,
      directionalPointers: this.directionalPointers,
      storyText: this.storyText,
      touchControlsMode: this.touchControlsMode,
      textSize: this.textSize,
      selectedClass: this.savedSelectedClass,
      lastInitials: this.lastInitials,
      highScores: this.highScoresByModifier.standard,
      highScoresByModifier: this.highScoresByModifier,
    });
  }

  private syncBodyState(): void {
    const mapped =
      this.mode === 'upgrade' ? 'paused' : this.mode;
    if (this.lastBodyState !== mapped) {
      this.lastBodyState = mapped;
      document.body.dataset.state = mapped;
    }
  }

  private classIdToMusicTrack(classId: ClassId): MusicTrack {
    if (classId === 'rogue') return 'char_rogue';
    if (classId === 'mage') return 'char_mage';
    if (classId === 'archer') return 'char_archer';
    return 'char_knight';
  }

  private bossKindToMusicTrack(kind?: BossKind): MusicTrack {
    if (kind === 'magma_golem') return 'boss_magma_golem';
    if (kind === 'bone_lich') return 'boss_bone_lich';
    if (kind === 'frost_warden') return 'boss_frost_warden';
    if (kind === 'briar_sovereign') return 'boss_briar_sovereign';
    if (kind === 'ember_tyrant') return 'boss_ember_tyrant';
    return 'boss_crypt_knight';
  }

  private resolveActiveMusicTrack(): MusicTrack {
    const classTrack = this.classIdToMusicTrack(this.selectedClass);
    if (this.isCoop) {
      const liveBoss = this.netSnapshot?.enemies.find(
        (e) => e.kind === 'boss' && !e.dying
      );
      return liveBoss ? this.bossKindToMusicTrack(liveBoss.bossKind) : classTrack;
    }
    const liveBoss = this.enemies.find(
      (e) => e.kind === 'boss' && e.dyingTimer <= 0
    );
    return liveBoss ? this.bossKindToMusicTrack(liveBoss.bossKind) : classTrack;
  }

  private resolveIntensityLevel(): number {
    if (this.isCoop && this.netSnapshot) {
      return Math.max(1, this.netSnapshot.level, this.netSnapshot.wave);
    }
    return Math.max(1, this.stats.level, this.wave);
  }

  private syncMusicState(forceTrack?: MusicTrack): void {
    const classTrack = this.classIdToMusicTrack(this.selectedClass);
    if (this.mode === 'title') {
      if (this.titleView === 'class_select') {
        this.currentMusicTrack = classTrack;
        this.audio.setMusicState(true, classTrack, true, 1);
      } else if (this.titleView === 'coop_lobby') {
        this.currentMusicTrack = 'menu';
        this.audio.setMusicState(true, 'menu', true, 1);
      } else {
        this.currentMusicTrack = 'menu';
        this.audio.setMusicState(true, 'menu', false, 1);
      }
      return;
    }

    if (this.defeatActive) {
      this.audio.setMusicState(false, this.currentMusicTrack, true, 1);
      return;
    }

    if (this.victoryModalOpen || (this.mode === 'gameover' && this.endReason === 'victory')) {
      this.currentMusicTrack = 'victory';
      this.audio.setMusicState(true, 'victory', false, 1);
      return;
    }

    if (this.mode === 'gameover') {
      this.currentMusicTrack = 'gameover';
      this.audio.setMusicState(true, 'gameover', false, 1);
      return;
    }

    const ducked = this.mode === 'paused' || this.mode === 'upgrade';

    if (forceTrack) {
      this.currentMusicTrack = forceTrack;
    } else if (this.mode === 'playing') {
      this.currentMusicTrack = this.resolveActiveMusicTrack();
    }

    this.audio.setMusicState(
      true,
      this.currentMusicTrack,
      ducked,
      this.resolveIntensityLevel()
    );
  }

  private clearPools(): void {
    for (const p of this.particles) p.active = false;
    for (const f of this.floatTexts) f.active = false;
  }

  private resetTitleLayout(): void {
    this.pillars = ARENA_PILLARS.map((p) => ({ ...p }));
    this.spikes = ARENA_SPIKES.map((s, i) => ({
      x: s.x,
      y: s.y,
      phaseOffset: DEFAULT_SPIKE_OFFSETS[i] ?? 0,
    }));
    this.props = DEFAULT_TITLE_PROPS.map((slot) => ({
      id: this.nextId++,
      kind: slot.kind,
      x: slot.x,
      y: slot.y,
      w: 14,
      h: 14,
      hp: 2,
      flashTimer: 0,
    }));
    this.layoutStartTime = this.elapsedTime;
    this.trapSoundTriggered = this.spikes.map(() => false);
    this.lava = [];
    this.lavaEruptTimer = 6.5;
  }

  private setChamberState(biome: BiomeId, shape: RoomShapeId, entrySide: DoorSide): void {
    this.biome = biome;
    this.roomShape = shape;
    this.entrySide = entrySide;
    this.carvedWalls = [...ROOM_SHAPE_DEFS[shape].carvedWalls];
    this.shiftBlocks = createInitialShiftBlocks(shape);
    this.shiftTimer = 8.0 + Math.random() * 2.5;
    this.doors = [];
    this.doorsOpen = false;
    this.ensureRoomBackground(biome, shape);
  }

  private getExtraBlockedLayoutRects(): Rect[] {
    return [
      ...this.carvedWalls,
      ...ROOM_SHAPE_DEFS[this.roomShape].shiftSlots,
      ...getDoorwayAprons(),
    ];
  }

  private applyWaveLayout(waveNum: number): void {
    const layout = generateWaveLayout(
      waveNum,
      [{ x: this.px, y: this.py }],
      this.seededRng(`layout:${waveNum}`),
      this.getExtraBlockedLayoutRects(),
      this.roomShape
    );
    this.pillars = layout.pillars;
    this.spikes = layout.spikes;
    this.lava = layout.lava.map((lv) => ({ ...lv, id: this.nextId++ }));
    this.lavaEruptTimer = 6.0 + Math.random() * 2.0;
    this.props = layout.props.map((slot) => ({
      id: this.nextId++,
      kind: slot.kind,
      x: slot.x,
      y: slot.y,
      w: 14,
      h: 14,
      hp: 2,
      flashTimer: 0,
    }));
    this.layoutStartTime = this.elapsedTime;
    this.trapSoundTriggered = this.spikes.map(() => false);

    // Push any surviving pickups clear of newly spawned solid cover
    const obstacles = this.getSolidObstacles();
    for (const pk of this.pickups) {
      const resolved = resolveWorldObstacles(pk.x, pk.y, 4, obstacles);
      pk.x = resolved.x;
      pk.y = resolved.y;
    }

    // Subtle dust puffs where new stone pillars & crates/pots settle
    for (const pl of this.pillars) {
      this.spawnBurst(pl.x + 8, pl.y + 10, 6, PALETTE_HEX.steel, 26);
    }
    for (const pr of this.props) {
      this.spawnBurst(pr.x + 7, pr.y + 8, 4, PALETTE_HEX.wood, 22);
    }
  }

  /** Saves a beaten boss. The first win over a warden also earns its Ember stone. */
  private recordBossDefeat(kind: BossKind, x: number, y: number): void {
    const stone = EMBER_STONES.find((s) => s.warden === kind);
    if (stone && !this.progression.defeatedBosses.includes(kind)) {
      this.wonStones.push({ x, y, color: stone.color, timer: WON_STONE_SECONDS });
      this.spawnFloatText(stone.name, x, y + 40, stone.color);
      this.spawnBurst(x, y - 8, 22, stone.color, 80, 2);
    }
    const unlocked = recordProgressionBossDefeated(this.progression, kind);
    for (const id of unlocked) this.showFeatToast(id);
    const knightHere = this.isCoop
      ? this.netSnapshot?.players.some((p) => p.classId === 'knight')
      : this.selectedClass === 'knight';
    if (knightHere) this.announceFeat('hammer_oath');
    saveProgression(this.progression);
  }

  /** Once per save: the story panel for the fifth stone, as soon as the room is quiet. */
  private maybeOpenAwakening(): void {
    if (this.progression.awakeningSeen || !this.storyText) {
      this.awakeningPending = false;
      return;
    }
    if (!isTrueEndingUnlocked(this.progression.defeatedBosses)) return;
    const speaking = this.storyBanner?.kind === 'boss_defeat' || this.wipeActive;
    this.awakeningPending = speaking && this.mode !== 'gameover';
    if (this.awakeningPending) return;
    this.awakeningOpen = true;
    this.keysHeld.clear();
    this.localInput.clear();
    this.clearVirtualInputs();
    this.emitHud();
  }

  public dismissAwakening(): void {
    if (!this.awakeningOpen) return;
    this.awakeningOpen = false;
    this.progression.awakeningSeen = true;
    saveProgression(this.progression);
    this.localInput.clear();
    this.audio.sfxMenuClick();
    this.emitHud();
  }

  /** Daily runs leave this out so that everyone meets the same bosses. */
  private getBossProgress(): BossProgress | undefined {
    if (this.activeDailyDateKey) return undefined;
    return { beaten: this.progression.defeatedBosses, tyrantSlain: this.tyrantSlain };
  }

  private beginWave(waveNum: number): void {
    this.surprise = null;
    this.tyrantJustSlain = false;
    const plan = buildWavePlan(waveNum, this.stats.level, this.selectedModifier, this.biome);
    this.wave = plan.wave;
    this.isBossWave = plan.isBossWave;
    if (!plan.isBossWave) {
      this.activeBossKind = undefined;
      this.activeBossName = 'CRYPT KNIGHT';
    } else if (!this.pendingForcedBossKind) {
      this.pendingForcedBossKind = pickBossForWave(
        plan.wave,
        this.selectedModifier,
        this.seededRng(`boss:${plan.wave}`),
        this.getBossProgress()
      );
    }
    if (this.pendingForcedBossKind === 'ember_tyrant') {
      // The Tyrant fights alone at first and calls its own guards
      plan.spawns.length = 1;
      plan.spawnModifiers.length = 1;
    }
    this.syncMusicState();
    this.waveSpawnIndex = 0;
    this.pendingSpawns = [...plan.spawns];
    this.pendingSpawnModifiers = [...plan.spawnModifiers];
    const rules = this.getRunRules();
    this.hpScale = plan.hpScale * rules.enemyHpMult;
    this.speedScale = plan.speedScale * rules.speedMult;
    promoteElites(this.pendingSpawns, this.pendingSpawnModifiers, rules.extraElites);
    const waveDerived = computeDerivedCombat(
      this.stats.upgrades,
      this.selectedClass,
      this.activePowerUp?.id ?? null,
      this.activeCurses,
      this.selectedModifier,
      relicDamageMult(this.relics, this.stats, this.stats.coins),
      this.selectedWeapon
    );
    this.comboGuardCharges = waveDerived.comboGuardMax;
    this.spawnTimer = waveNum === 1 ? 0.85 : 0.3;
    this.waveClearDelay = 0;

    const hasChampion = plan.spawnModifiers.some((m) => m.isChampion);
    const biomeLabel = BIOME_DEFS[this.biome].shortName;
    this.waveBannerText = plan.isBossWave
      ? `${biomeLabel} · BOSS`
      : hasChampion
        ? `WAVE ${plan.wave} · CHAMP`
        : waveNum === 1 || this.doors.length === 0
          ? `${biomeLabel} · WAVE ${plan.wave}`
          : `WAVE ${plan.wave}`;
    this.waveBannerTimer = 1.8;
    if (waveNum > 1) {
      this.audio.sfxWaveStart();
    }

    this.waveTookDamage = false;
    this.applyWaveLayout(waveNum);
    this.waveCheckpoint = null;
    this.saveCurrentSoloCheckpoint();
    this.waveCheckpoint = this.savedSoloRun;

    this.raiseSoloRecords();

    this.emitHud();
  }

  private getSolidObstacles(): Rect[] {
    const obs: Rect[] = [...getShapeBlockedRects(this.roomShape, 'ground'), ...this.pillars];
    for (const sb of this.shiftBlocks) {
      if (sb.phase === 'solid') {
        obs.push({ x: sb.x, y: sb.y, w: sb.w, h: sb.h });
      }
    }
    for (const prop of this.props) {
      obs.push({ x: prop.x, y: prop.y, w: prop.w, h: prop.h });
    }
    return obs;
  }

  private getFlyingObstacles(): Rect[] {
    const obs: Rect[] = [...getShapeBlockedRects(this.roomShape, 'flying'), ...this.pillars];
    for (const sb of this.shiftBlocks) {
      if (sb.phase === 'solid') {
        obs.push({ x: sb.x, y: sb.y, w: sb.w, h: sb.h });
      }
    }
    for (const prop of this.props) {
      obs.push({ x: prop.x, y: prop.y, w: prop.w, h: prop.h });
    }
    return obs;
  }

  private spawnEnemy(
    kind: EnemyKind,
    customX?: number,
    customY?: number,
    forcedBossKind?: BossKind,
    isElite = false,
    isChampion = false
  ): void {
    const bossKind =
      kind === 'boss'
        ? forcedBossKind ?? this.pendingForcedBossKind ?? pickRandomBossKind()
        : undefined;
    if (kind === 'boss') {
      this.pendingForcedBossKind = undefined;
    }
    if (recordProgressionEnemySeen(this.progression, kind, bossKind)) {
      saveProgression(this.progression);
    }
    const bossDef = bossKind ? getBossDef(bossKind) : undefined;
    const effectiveHpScale =
      kind === 'boss'
        ? computeEnemyHpScale(this.wave, this.stats.level, true) *
          getModifierEnemyHpMult(this.selectedModifier) *
          this.getRunRules().bossHpMult
        : this.hpScale;
    const baseStats = getEnemyBaseStats(kind, effectiveHpScale, this.speedScale);
    const stats = kind === 'boss' ? baseStats : applyEliteModifiers(baseStats, isElite, isChampion);
    const maxHp = bossDef ? Math.round(stats.hp * bossDef.hpMult) : stats.hp;
    const speed = bossDef ? stats.speed * bossDef.speedMult : stats.speed;
    let sx = customX ?? 0;
    let sy = customY ?? 0;

    if (customX === undefined || customY === undefined) {
      if (kind === 'boss') {
        const ca = ROOM_SHAPE_DEFS[this.roomShape].centerAnchor;
        sx = ca.x;
        sy = Math.max(ROOM_TOP + 18, ca.y - 36);
      } else {
        const pt = pickShapeEnemySpawnPoint(
          this.roomShape,
          kind,
          [{ x: this.px, y: this.py }],
          this.seededRng(`spawn:${this.wave}:${this.waveSpawnIndex++}`)
        );
        sx = pt.x;
        sy = pt.y;
      }
    }

    const spawnObstacles = kind === 'bat' ? this.getFlyingObstacles() : this.getSolidObstacles();
    const pos = resolveWorldObstacles(sx, sy, stats.radius, spawnObstacles);
    const enemyId = this.nextId++;
    this.enemies.push({
      id: enemyId,
      kind,
      bossKind,
      x: pos.x,
      y: pos.y,
      vx: 0,
      vy: 0,
      radius: stats.radius,
      hp: maxHp,
      maxHp,
      speed,
      xp: stats.xp,
      coins: stats.coins,
      score: stats.score,
      damage: stats.damage,
      flashTimer: 0,
      knockX: 0,
      knockY: 0,
      state: 'idle',
      stateTimer: 0,
      cooldown: 0.6 + Math.random() * 0.9,
      hopPhase: Math.random() * Math.PI * 2,
      aimX: this.px,
      aimY: this.py,
      facingLeft: false,
      dyingTimer: 0,
      spawnAnimTimer: kind === 'boss' ? 0.65 : 0,
      slashHitIds: -1,
      lavaBurnTimer: 0,
      burnTimer: 0,
      burnTickTimer: 0,
      burnTickDamage: 0,
      slowTimer: 0,
      slowFactor: 1,
      bossMidDropDone: false,
      isElite: isElite || isChampion,
      isChampion,
      ...(kind === 'shieldbearer' ? { shieldAngle: Math.PI / 2 } : {}),
      ...(kind === 'volatile' ? { fuseTimer: 0, detonated: false } : {}),
    });

    if (bossDef && bossKind) {
      this.activeBossKind = bossKind;
      this.activeBossName = bossDef.name;
      this.waveBannerText = bossDef.name;
      this.waveBannerTimer = 2.0;
      this.audio.sfxBossSlam();
      this.syncMusicState(this.bossKindToMusicTrack(bossKind));
      this.triggerBossIntro(bossKind, enemyId, pos.x, pos.y);
    } else if (isChampion) {
      this.spawnFloatText('CHAMPION!', pos.x, pos.y - 14, PALETTE_HEX.gold);
      this.audio.sfxWaveStart();
    }

    this.spawnBurst(
      pos.x,
      pos.y,
      kind === 'boss' ? 22 : isChampion ? 16 : isElite ? 12 : 8,
      bossDef ? bossDef.accent : isChampion ? PALETTE_HEX.gold : isElite ? PALETTE_HEX.ember : PALETTE_HEX.violet,
      46
    );
  }

  private spawnBurst(
    x: number,
    y: number,
    count: number,
    color: string,
    speed: number,
    size = 1
  ): void {
    let spawned = 0;
    for (let i = 0; i < this.particles.length && spawned < count; i++) {
      const p = this.particles[i];
      if (p.active) continue;
      const angle = Math.random() * Math.PI * 2;
      const mag = (0.35 + Math.random() * 0.75) * speed;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * mag;
      p.vy = Math.sin(angle) * mag - 8;
      p.maxLife = 0.22 + Math.random() * 0.24;
      p.life = p.maxLife;
      p.size = Math.random() < 0.35 ? size + 1 : size;
      p.color = color;
      p.gravity = 90;
      spawned += 1;
    }
  }

  private spawnDirectionalSparks(
    x: number,
    y: number,
    dirAngle: number,
    count: number,
    color: string
  ): void {
    let spawned = 0;
    for (let i = 0; i < this.particles.length && spawned < count; i++) {
      const p = this.particles[i];
      if (p.active) continue;
      const spread = (Math.random() - 0.5) * 1.1;
      const mag = 35 + Math.random() * 55;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(dirAngle + spread) * mag;
      p.vy = Math.sin(dirAngle + spread) * mag;
      p.maxLife = 0.16 + Math.random() * 0.18;
      p.life = p.maxLife;
      p.size = Math.random() < 0.3 ? 2 : 1;
      p.color = color;
      p.gravity = 45;
      spawned += 1;
    }
  }

  private spawnFloatText(text: string, x: number, y: number, color: string): void {
    if (!this.damageNumbers && /^-?\d+!?$/.test(text.trim())) {
      return;
    }
    for (let i = 0; i < this.floatTexts.length; i++) {
      const f = this.floatTexts[i];
      if (f.active) continue;
      f.active = true;
      f.text = text.toUpperCase();
      f.x = Math.round(x);
      f.y = Math.round(y);
      f.vy = -22;
      f.maxLife = 0.55;
      f.life = 0.55;
      f.color = color;
      return;
    }
  }

  /** Gamepads for everything except couch co-op play, which maps each pad to its own player. */
  private pollSoloPads(): void {
    this.padMoveX = 0;
    this.padMoveY = 0;
    this.padAimLock = false;
    if (
      this.isLocalCoop &&
      !this.victoryModalOpen &&
      !this.awakeningOpen &&
      this.mode !== 'gameover'
    ) {
      return;
    }
    // The remapping screen reads the pads itself
    if (this.controlsModalOpen) {
      this.localInput.endFrame();
      return;
    }

    for (const { deviceId } of this.localInput.getConnectedPads()) {
      const inMenu =
        this.mode !== 'playing' ||
        this.victoryModalOpen ||
        this.awakeningOpen ||
        this.defeatActive ||
        this.bossIntro !== null;
      const startPressed = this.localInput.didAnyPadPressPause([deviceId]);
      const canTogglePause = !inMenu || (this.mode === 'paused' && !this.optionsModalOpen);
      if (startPressed && canTogglePause) {
        this.togglePause();
        break;
      }

      if (!inMenu) {
        const frame = this.localInput.sampleDevice(deviceId);
        if (frame.dx || frame.dy || frame.slash || frame.dash || frame.special) {
          this.lastInput = 'pad';
          this.lastPad = deviceId;
        }
        this.padMoveX += frame.dx;
        this.padMoveY += frame.dy;
        this.padAimLock ||= frame.aimLock;
        if (frame.slash) this.slashBuffer = 0.14;
        if (frame.dash) this.dashBuffer = 0.14;
        if (frame.special) this.special.buffer = SPECIAL_BUFFER_SECONDS;
        continue;
      }

      const menu = this.localInput.sampleMenuInput(deviceId);
      if (startPressed) menu.confirm = true;
      if (!Object.values(menu).some(Boolean)) continue;
      this.audio.unlock();
      if (this.defeatActive) {
        if (menu.confirm) this.skipDefeatSequence();
      } else if (this.bossIntro) {
        if (menu.confirm || menu.cancel) this.dismissBossIntro();
      } else if (this.mode !== 'gameover' || this.endBeatTimer <= 0) {
        handlePadMenuInput(menu);
      }
      break;
    }
    this.localInput.endFrame();
  }

  private update(dt: number): void {
    this.pollSoloPads();
    this.elapsedTime += dt;
    if (this.mode === 'playing' && !this.isCoop && !this.defeatActive && !this.victoryModalOpen) this.runSeconds += dt;

    // Ambient embers always drift even on title/paused screens
    for (const e of this.ambientEmbers) {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.life -= dt;
      if (e.life <= 0 || e.y < 0) {
        e.x = ROOM_LEFT + Math.random() * (ROOM_RIGHT - ROOM_LEFT);
        e.y = ROOM_BOTTOM - Math.random() * 30;
        e.vx = (Math.random() - 0.5) * 6;
        e.vy = -6 - Math.random() * 9;
        e.life = 2 + Math.random() * 3;
      }
    }

    // Decay camera shake in real time
    this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.8);

    if (this.mode === 'title') {
      this.localPadPollTimer -= dt;
      if (this.localPadPollTimer <= 0) {
        this.localPadPollTimer = 0.2;
        const pads = this.localInput.getConnectedPads();
        const prevSig = this.localConnectedPads.map((p) => `${p.index}:${p.id}`).join('|');
        const nextSig = pads.map((p) => `${p.index}:${p.id}`).join('|');
        if (prevSig !== nextSig) {
          this.localConnectedPads = pads;
          this.emitHud();
        }
      }
      this.localInput.endFrame();
      this.titleScene.update(dt, this.prefersReducedMotion());
      if (this.wipeActive) {
        this.wipeProgress += dt / CHAMBER_WIPE_SECONDS;
        if (!this.wipeSwapped && this.wipeProgress >= 0.5) {
          this.wipeSwapped = true;
          if (this.wipeKind === 'solo_start') {
            this.startNewRun(true);
            return;
          }
        }
        if (this.wipeProgress >= 1) {
          this.wipeActive = false;
          this.wipeProgress = 0;
          this.wipeSwapped = false;
          this.wipeKind = 'door';
        }
      }
      return;
    }

    if (this.awakeningOpen) return;

    if (this.mode === 'paused' || this.mode === 'upgrade') {
      if (this.isLocalCoop && this.localCoopRoom) {
        if (this.mode === 'paused') {
          if (this.controlsModalOpen || this.optionsModalOpen) {
            this.localInput.endFrame();
            return;
          }
          const activeDevices = Array.from(this.localPlayerDevices.values());
          if (this.localInput.didAnyPadPressPause(activeDevices)) {
            this.togglePause();
          }
          this.localInput.endFrame();
          return;
        }
        this.pollLocalUpgradeInputs();
        this.localInput.endFrame();
        return;
      }
      return;
    }

    if (this.mode === 'gameover') {
      this.endBeatTimer = Math.max(0, this.endBeatTimer - dt);
      this.gameOverRevealTimer = Math.max(0, this.gameOverRevealTimer - dt);
      this.gameOverScene.update(dt, this.prefersReducedMotion());
      return;
    }

    // Real-time flash timers continue during hit-stop
    if (this.pFlashTimer > 0) this.pFlashTimer = Math.max(0, this.pFlashTimer - dt);
    for (const e of this.enemies) {
      if (e.flashTimer > 0) e.flashTimer = Math.max(0, e.flashTimer - dt);
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      return;
    }

    if (this.defeatActive) {
      const reduced = this.prefersReducedMotion();
      this.defeatElapsed += dt;
      const p = this.getDefeatProgress();
      this.heroDeathTimer = Math.max(0, this.defeatDuration - this.defeatElapsed);

      if (!reduced) {
        const rampT = Math.min(1, Math.max(0, (p - 0.12) / 0.52));
        const slowScale = 0.55 - 0.41 * (rampT * rampT * (3 - 2 * rampT));
        const worldDt = dt * slowScale;

        if (this.isCoop) {
          this.updateEffects(worldDt);
          this.updateParticles(worldDt);
        } else {
          this.px += this.knockX * worldDt;
          this.py += this.knockY * worldDt;
          this.knockX *= Math.pow(0.015, dt);
          this.knockY *= Math.pow(0.015, dt);
          const clamped = resolveWorldObstacles(
            this.px,
            this.py,
            this.pRadius,
            this.getSolidObstacles()
          );
          this.px = clamped.x;
          this.py = clamped.y;
          this.updateEnemies(worldDt);
          this.updateProjectiles(worldDt);
          this.updateShockwaves(worldDt);
          this.updateEffects(worldDt);
          this.updateParticles(worldDt);
        }
      }

      if (this.defeatElapsed >= this.defeatDuration) {
        this.finishDefeatSequence();
        return;
      }

      this.hudEmitTimer += dt;
      if (this.hudEmitTimer >= 0.05) {
        this.hudEmitTimer = 0;
        this.emitHud();
      }
      return;
    }

    if (this.recentFeatTimer > 0) {
      this.recentFeatTimer = Math.max(0, this.recentFeatTimer - dt);
      if (this.recentFeatTimer <= 0 && this.recentFeat !== null) {
        const nextFeat = this.featToastQueue.shift();
        this.recentFeat = null;
        if (nextFeat) this.showFeatToast(nextFeat);
        this.emitHud();
      }
    }

    if (this.victoryModalOpen) {
      return;
    }

    if (this.bossIntro) {
      this.bossIntro = {
        ...this.bossIntro,
        remainingSec: this.bossIntro.remainingSec - dt,
      };
      if (this.bossIntro.remainingSec <= 0) {
        this.bossIntro = null;
        this.emitHud();
      }
      return;
    }

    if (this.storyBanner) {
      this.storyBanner = {
        ...this.storyBanner,
        remainingSec: this.storyBanner.remainingSec - dt,
      };
      if (this.storyBanner.remainingSec <= 0) {
        this.storyBanner = null;
        this.emitHud();
      }
    }

    if (this.awakeningPending) {
      this.maybeOpenAwakening();
      if (this.awakeningOpen) return;
    }

    this.updateGuide(dt);

    if (this.waveBannerTimer > 0) {
      this.waveBannerTimer = Math.max(0, this.waveBannerTimer - dt);
    }

    if (this.wipeActive) {
      this.wipeProgress += dt / CHAMBER_WIPE_SECONDS;
      if (!this.wipeSwapped && this.wipeProgress >= 0.5) {
        this.wipeSwapped = true;
        if (!this.isCoop && this.pendingDoorTransition) {
          this.completeSoloDoorTransition(this.pendingDoorTransition);
          this.pendingDoorTransition = null;
        }
      }
      if (this.wipeProgress >= 1) {
        this.wipeActive = false;
        this.wipeProgress = 0;
        this.wipeSwapped = false;
        this.wipeKind = 'door';
      }
      if (!this.isCoop) {
        return;
      }
    }

    if (this.isLocalCoop && this.localCoopRoom) {
      this.updateLocalCoop(dt);
      return;
    }

    if (!this.inMerchantRoom) {
      this.updateWaveSpawns(dt);
      this.updateShiftBlocks(dt);
    }
    this.updateSoloDoors();
    this.updateSoloPedestals(dt);
    this.updatePlayer(dt);
    if (!this.inMerchantRoom) {
      this.updateTraps(dt);
      this.updateLava(dt);
    }
    this.updateFlames(dt);
    if (!this.inMerchantRoom) {
      this.updateRelics(dt);
      this.updateEnemies(dt);
    }
    this.updateProjectiles(dt);
    this.updateShockwaves(dt);
    this.updatePickups(dt);
    this.updateEffects(dt);
    this.updateParticles(dt);

    // Emit throttled HUD snapshots (~10Hz) for smooth XP/boss/dash readouts
    this.hudEmitTimer += dt;
    if (this.hudEmitTimer >= 0.09) {
      this.hudEmitTimer = 0;
      this.emitHud();
    }
  }

  private updateShiftBlocks(dt: number): void {
    if (this.doorsOpen || this.shiftBlocks.length === 0) return;

    const stepped = stepShiftBlocks(this.shiftBlocks, dt);
    this.shiftBlocks = stepped.next;

    if (stepped.lockedSolid.length > 0) {
      const obstacles = this.getSolidObstacles();
      const pr = resolveWorldObstacles(this.px, this.py, this.pRadius, obstacles);
      this.px = pr.x;
      this.py = pr.y;
      for (const e of this.enemies) {
        if (e.kind === 'bat' || e.dyingTimer > 0) continue;
        const er = resolveWorldObstacles(e.x, e.y, e.radius, obstacles);
        e.x = er.x;
        e.y = er.y;
      }
      for (const pk of this.pickups) {
        const kr = resolveWorldObstacles(pk.x, pk.y, 4, obstacles);
        pk.x = kr.x;
        pk.y = kr.y;
      }
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.25);
      this.audio.sfxWallShift(true);
      for (const b of stepped.lockedSolid) {
        this.spawnBurst(b.x + 8, b.y + 10, 12, PALETTE_HEX.steel, 42);
      }
    }

    if (stepped.finishedDrop.length > 0) {
      this.audio.sfxWallShift(false);
      for (const b of stepped.finishedDrop) {
        this.spawnBurst(b.x + 8, b.y + 8, 8, PALETTE_HEX.steel, 28);
      }
    }

    const hasActiveCombat =
      this.pendingSpawns.length > 0 || this.enemies.some((e) => e.dyingTimer <= 0);
    if (!hasActiveCombat) return;

    this.shiftTimer -= dt;
    if (this.shiftTimer <= 0) {
      const shifted = triggerRandomShift(this.shiftBlocks, Math.random, this.isBossWave ? 1 : 2);
      this.shiftBlocks = shifted.next;
      if (shifted.started.length > 0) {
        this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.14);
        this.audio.sfxWallShift(false);
        for (const b of shifted.started) {
          this.spawnBurst(
            b.x + 8,
            b.y + 8,
            6,
            b.phase === 'telegraph_rise' ? PALETTE_HEX.gold : PALETTE_HEX.steel,
            24
          );
        }
      }
      this.shiftTimer =
        SHIFT_INTERVAL_MIN + Math.random() * (SHIFT_INTERVAL_MAX - SHIFT_INTERVAL_MIN);
    }
  }

  private openSoloDoors(allowMerchantDoor = true): void {
    this.doors = rollChamberDoors(
      this.wave,
      this.biome,
      this.roomShape,
      this.entrySide,
      this.seededRng(`doors:${this.wave}:${this.inMerchantRoom ? 'shop' : this.surprise ? 'surprise' : 'room'}`),
      undefined,
      allowMerchantDoor && !this.inMerchantRoom,
      this.selectedModifier,
      this.getBossProgress(),
      this.inMerchantRoom
    );
    if (!this.inMerchantRoom && !this.surprise) {
      this.doors = addSurpriseDoor(
        this.doors,
        this.wave,
        this.selectedModifier,
        this.seededRng(`surprise:${this.wave}`)
      );
    }
    this.doorsOpen = true;
    this.shiftBlocks = this.shiftBlocks.map((b) =>
      b.phase === 'solid' || b.phase === 'telegraph_rise'
        ? { ...b, phase: 'retracted', timer: 0 }
        : b
    );
    if (this.isBossWave && !this.inMerchantRoom) {
      this.pedestals = rollPostBossPedestals(
        this.wave,
        this.getClosedCurses(),
        this.seededRng(`rewards:${this.wave}`),
        () => this.nextId++
      );
      this.pedestals = raisePrices(this.pedestals, this.getRunRules().priceMult);
      this.pedestals.push(
        ...rollRelicPedestals(
          this.relics,
          this.roomShape,
          [...this.pillars, ...this.spikes, ...this.props, ...this.lava],
          this.seededRng(`relics:${this.wave}`),
          () => this.nextId++
        )
      );
      this.pedestalDeniedCooldown.clear();
    }
    this.waveBannerText = this.inMerchantRoom
      ? 'EMBER MERCHANT'
      : this.doors.some((d) => d.isBossDoor)
        ? 'BOSS DOOR OPEN'
        : 'CHOOSE A DOOR';
    this.waveBannerTimer = 2.6;
    this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.18);
    this.audio.sfxDoorOpen();
  }

  private updateSoloDoors(): void {
    if (!this.doorsOpen || this.wipeActive || this.doors.length === 0) return;
    for (const door of this.doors) {
      if (Math.hypot(this.px - door.triggerX, this.py - door.triggerY) <= DOOR_TRIGGER_RADIUS) {
        this.pendingDoorTransition = door;
        this.wipeActive = true;
        this.wipeProgress = 0;
        this.wipeSwapped = false;
        this.wipeSide = door.side;
        this.audio.sfxChamberWipe();
        return;
      }
    }
  }

  private completeSoloDoorTransition(door: ChamberDoorDef): void {
    const entrySide = oppositeDoorSide(door.side);
    this.pendingForcedBossKind = door.isBossDoor ? door.targetBossKind : undefined;
    this.setChamberState(door.targetBiome, door.targetShape, entrySide);
    this.projectiles = [];
    this.flames = [];
    this.shockwaves = [];
    this.pickups = [];
    this.pedestalDeniedCooldown.clear();

    const spawn = getDoorSpawnPoint(entrySide, door.isMerchantDoor);
    this.px = spawn.x;
    this.py = spawn.y;
    this.knockX = 0;
    this.knockY = 0;
    this.dashTimer = 0;
    this.dashDirX = 0;
    this.dashDirY = 0;
    this.dashBuffer = 0;
    this.slashBuffer = 0;
    this.pendingSlashes = [];
    this.attackAnimTimer = 0;
    this.attackAnimHand = undefined;
    this.propBreakAnims = [];
    this.slashes = [];
    this.afterimages = [];
    this.bolts = [];
    this.invulnTimer = Math.max(this.invulnTimer, 0.9);

    if (door.surprise) {
      this.inMerchantRoom = false;
      this.merchantBubble = null;
      this.enterSurpriseRoom(door.surprise);
      return;
    }

    if (door.isMerchantDoor) {
      this.surprise = null;
      this.inMerchantRoom = true;
      this.merchantRerollCount = 0;
      this.merchantBuysInVisit = 0;
      this.enemies = [];
      this.pendingSpawns = [];
      this.pendingSpawnModifiers = [];
      this.pillars = [];
      this.spikes = [];
      this.lava = [];
      this.props = [];
      this.isBossWave = false;
      this.activeBossKind = undefined;
      this.activeBossName = 'CRYPT KNIGHT';
      this.pedestals = this.rollShopPedestals();
      this.whisperedShrineIds.clear();
      this.openSoloDoors(false);
      this.openMerchantBubbleGreeting(this.wave, 1);
      this.saveCurrentSoloCheckpoint();
      this.emitHud();
      return;
    }

    this.inMerchantRoom = false;
    this.merchantBuysInVisit = 0;
    this.merchantBubble = null;
    this.whisperedShrineIds.clear();
    this.pedestals = [];
    if (this.lastBiomeBannerShown !== door.targetBiome) {
      this.lastBiomeBannerShown = door.targetBiome;
      this.showStoryBanner(
        'biome',
        'biome',
        BIOME_DEFS[door.targetBiome].name,
        BIOME_BANNERS[door.targetBiome],
        BIOME_DEFS[door.targetBiome].accent,
        2.6
      );
    }
    this.beginWave(this.wave + 1);
  }

  private enterSurpriseRoom(kind: SurpriseKind): void {
    const def = SURPRISE_DEFS[kind];
    this.surprise = createSurpriseRoom(kind);
    this.discoverRoom(kind);
    this.enemies = [];
    this.pendingSpawns = [];
    this.pendingSpawnModifiers = [];
    this.pillars = [];
    this.spikes = [];
    this.lava = [];
    this.props = [];
    this.isBossWave = false;
    this.activeBossKind = undefined;
    this.activeBossName = 'CRYPT KNIGHT';
    this.pedestals = createSurprisePedestals(kind, this.stats.coins, 1, () => this.nextId++);
    this.waveCheckpoint = null;
    if (startsAtOnce(kind)) {
      this.applyWaveLayout(this.wave % 5 === 0 ? this.wave + 1 : this.wave);
      this.startSurpriseFight(this.surprise);
    } else {
      this.openSoloDoors();
    }
    this.waveBannerText = def.name;
    // The story card already names the room
    this.waveBannerTimer = this.storyText ? 0 : 2.6;
    this.showStoryBanner('biome', 'biome', def.name, def.line, def.accent, 3.6);
    this.saveCurrentSoloCheckpoint();
    // Leaving in the middle of the fight brings the hero back to the start of it
    this.waveCheckpoint = this.savedSoloRun;
    this.emitHud();
  }

  private startSurpriseFight(room: SurpriseRoom): void {
    const fight = planSurpriseFight(
      room.kind,
      this.wave,
      this.stats.level,
      this.selectedModifier,
      this.biome,
      1
    );
    room.phase = 'fight';
    room.timer = room.kind === 'survival' ? SURVIVE_SECONDS : 0;
    this.pendingSpawns = fight.spawns;
    this.pendingSpawnModifiers = fight.modifiers;
    const rules = this.getRunRules();
    this.hpScale = fight.hpScale * rules.enemyHpMult;
    this.speedScale = fight.speedScale * rules.speedMult;
    this.spawnTimer = 0.9;
    this.waveClearDelay = 0;
    this.doors = [];
    this.doorsOpen = false;
    this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.5);
    this.audio.sfxAmbush();
  }

  private discoverRoom(kind: SurpriseKind): void {
    if (this.progression.discoveredRooms.includes(kind)) return;
    this.progression.discoveredRooms.push(kind);
    saveProgression(this.progression);
  }

  private updateSurprise(room: SurpriseRoom, dt: number): void {
    const landed = stepDice(room, dt);
    if (landed) this.settleDice(room, landed);
    if (room.phase !== 'fight') return;
    if (room.kind === 'survival') {
      const before = Math.ceil(room.timer);
      room.timer = Math.max(0, room.timer - dt);
      if (room.timer <= 0) {
        this.finishSurprise(room);
        return;
      }
      if (before <= 6 && Math.ceil(room.timer) < before) this.audio.sfxCountdown();
    }
    if (this.pendingSpawns.length > 0) {
      this.spawnTimer -= dt;
      const living = this.enemies.filter((e) => e.dyingTimer <= 0).length;
      if (this.spawnTimer <= 0 && living < getSurpriseFoeLimit(room.kind, this.wave, 1)) {
        const mod = this.pendingSpawnModifiers.shift();
        const kind = this.pendingSpawns.shift()!;
        const at = kind === 'mirrorShade' ? getMirrorSpot(0, 1) : undefined;
        this.spawnEnemy(kind, at?.x, at?.y, undefined, mod?.isElite);
        if (at) {
          Object.assign(this.enemies[this.enemies.length - 1], { heroClass: this.selectedClass, heroWeapon: this.selectedWeapon, heroSlot: 0, cooldown: 1.2 });
          this.spawnBurst(at.x, at.y, 26, PALETTE_HEX.violet, 90, 2);
        }
        this.spawnTimer = getSurpriseSpawnSeconds(room.kind);
      }
      return;
    }
    if (this.enemies.length > 0) return;
    this.waveClearDelay += dt;
    if (this.waveClearDelay >= 0.6) this.finishSurprise(room);
  }

  private finishSurprise(room: SurpriseRoom): void {
    const def = SURPRISE_DEFS[room.kind];
    room.phase = 'done';
    room.timer = 0;
    this.pendingSpawns = [];
    this.pendingSpawnModifiers = [];
    // Whatever is still standing falls apart, without loot
    for (const e of this.enemies) {
      if (e.dyingTimer > 0) continue;
      e.hp = 0;
      e.dyingTimer = 0.28;
      this.spawnBurst(e.x, e.y, 10, PALETTE_HEX.bone, 60);
    }
    this.projectiles = this.projectiles.filter((pr) => pr.owner !== 'enemy');

    const gold = getSurpriseGold(this.wave, room.kind);
    for (let i = 0; i < 6; i++) this.spawnPickup('coin', 160, 96, Math.ceil(gold / 6));
    const relics =
      room.kind === 'cursed_chest'
        ? rollRelicPedestals(
            this.relics,
            this.roomShape,
            [{ x: 144, y: 78, w: 32, h: 28 }],
            this.seededRng(`relics:surprise:${this.wave}`),
            () => this.nextId++
          )
        : [];
    this.pedestals.push(...relics);
    if (relics.length === 0) {
      if (this.selectedModifier !== 'no_hearts') this.spawnPickup('heart', 160, 96, 4);
      this.spawnPowerUpPickup(rollPowerUpDrop('boss', 0) ?? 'fury', 160, 96);
    }
    this.openSoloDoors();
    this.waveBannerText = def.done;
    this.celebrateRoom(room.kind);
    if (room.kind === 'mirror') this.triggerLevelUp(`mirror:${this.wave}`);
    else this.saveCurrentSoloCheckpoint();
    this.emitHud();
  }

  private celebrateRoom(kind: SurpriseKind): void {
    if (kind === 'survival') this.announceFeat('last_standing');
    if (kind === 'mirror') this.announceFeat('mirror_breaker');
  }

  private settleDice(room: SurpriseRoom, roll: DiceRoll): void {
    const won = isDiceWin(roll);
    if (roll.stake === 'gold') {
      this.stats.coins = Math.max(0, this.stats.coins + (won ? roll.cost : -roll.cost));
    } else if (won) {
      this.special.charge = SPECIAL_FULL;
      this.spawnPowerUpPickup(rollPowerUpDrop('boss', 0) ?? 'fury', 160, 128);
    } else {
      this.stats.hp = Math.max(1, this.stats.hp - DICE_BLOOD_PRICE);
      this.pFlashTimer = 0.18;
    }
    this.pedestals = clearDiceTable(room, this.pedestals, this.stats.coins, () => this.nextId++);
    this.playDiceFx(roll, won);
    this.saveCurrentSoloCheckpoint();
    this.emitHud();
  }

  /** The dice leave the hand, or, once `won` is known, come to rest. */
  private playDiceFx({ stake, cost }: Pick<DiceRoll, 'stake' | 'cost'>, won?: boolean): void {
    if (won === undefined) {
      this.audio.sfxDice();
      return;
    }
    const prize = stake === 'gold' ? `${cost} GOLD` : won ? 'POWER' : '1 HEART';
    const color = won ? PALETTE_HEX.gold : PALETTE_HEX.crimson;
    this.spawnFloatText(`${won ? '+' : '-'} ${prize}`, 160, 66, color);
    this.spawnBurst(160, 92, won ? 26 : 14, color, won ? 90 : 50, 2);
    if (won) this.audio.sfxDiceWon();
    else this.audio.sfxDiceLost();
  }

  /** A hero without the health to pay is turned away. */
  private denyWeak(pk: MerchantPedestal, price: number): boolean {
    if (this.stats.hp > price) return false;
    pk.progress = 0;
    if (!this.pedestalDeniedCooldown.has(pk.id)) {
      this.pedestalDeniedCooldown.set(pk.id, 0.9);
      this.audio.sfxDenied();
      this.spawnFloatText('TOO WEAK', pk.x, pk.y - 14, PALETTE_HEX.crimson);
    }
    return true;
  }

  /** The two ways to deal with the trapped soul. Returns false when the hero cannot pay. */
  private chooseSoul(pk: MerchantPedestal, room: SurpriseRoom): boolean {
    if (pk.kind === 'soul_free') {
      if (this.denyWeak(pk, SOUL_BLOOD_PRICE)) return false;
      this.stats.hp -= SOUL_BLOOD_PRICE;
      this.pFlashTimer = 0.18;
    } else {
      this.stats.coins -= pk.cost;
      this.stats.hp = this.stats.maxHp;
      this.special.charge = SPECIAL_FULL;
    }
    room.phase = 'done';
    this.pedestals = [];
    this.playSoulFx(pk.kind === 'soul_free');
    if (pk.kind === 'soul_free') this.triggerLevelUp(`soul:${this.wave}`);
    else this.saveCurrentSoloCheckpoint();
    this.emitHud();
    return true;
  }

  private playSoulFx(freed: boolean): void {
    const accent = freed ? '#8fd3e8' : PALETTE_HEX.crimson;
    this.spawnBurst(160, 78, 30, accent, freed ? 60 : 110, 2);
    this.burstRings.push({
      x: 160,
      y: 80,
      maxRadius: 52,
      timer: 0.5,
      duration: 0.5,
      outerColor: accent,
      innerColor: PALETTE_HEX.bone,
    });
    this.spawnFloatText(freed ? 'FREE AT LAST' : 'DEVOURED', 160, 62, accent);
    if (freed) {
      this.announceFeat('soul_mercy');
      this.audio.sfxSoulFreed();
    } else {
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.6);
      this.audio.sfxSoulTaken();
    }
  }

  private updateSoloPedestals(dt: number): void {
    if (this.pedestals.length === 0 || this.surprise?.roll) return;
    for (const [id, cd] of this.pedestalDeniedCooldown.entries()) {
      const nextCd = cd - dt;
      if (nextCd <= 0) this.pedestalDeniedCooldown.delete(id);
      else this.pedestalDeniedCooldown.set(id, nextCd);
    }

    for (let i = 0; i < this.pedestals.length; i++) {
      const pk = this.pedestals[i];
      if (pk.purchased) {
        pk.progress = 0;
        continue;
      }
      const dist = Math.hypot(this.px - pk.x, this.py - pk.y);
      if (dist > PEDESTAL_TRIGGER_RADIUS) {
        pk.progress = Math.max(0, pk.progress - dt * 2.2);
        continue;
      }
      pk.progress = Math.min(1, pk.progress + dt / PEDESTAL_BUY_SECONDS);
      if (pk.progress >= 1) {
        if (this.completeSoloPedestalPurchase(pk)) {
          break;
        }
      }
    }

    let nearestId: number | null = null;
    let nearestDist = 32;
    for (const pk of this.pedestals) {
      if (pk.purchased) continue;
      const d = Math.hypot(this.px - pk.x, this.py - pk.y);
      if (d <= nearestDist) {
        nearestDist = d;
        nearestId = pk.id;
      }
      if (
        pk.kind === 'shrine' &&
        pk.curseId &&
        d <= SHRINE_WHISPER_RADIUS &&
        // A beaten boss finishes its last words first
        this.storyBanner?.kind !== 'boss_defeat' &&
        !this.whisperedShrineIds.has(pk.id)
      ) {
        this.whisperedShrineIds.add(pk.id);
        const def = CURSE_DEFS[pk.curseId];
        this.showStoryBanner(
          'shrine_whisper',
          'shrine',
          def.name,
          SHRINE_STORY[pk.curseId].whisper,
          def.accent,
          3.0,
          { kind: 'shrine', entityId: pk.id, fallbackX: pk.x, fallbackY: pk.y, headOffsetY: 16 }
        );
      }
    }
    if (nearestId !== this.lastNearbyPedestalId) {
      this.lastNearbyPedestalId = nearestId;
      this.emitHud();
    }
  }

  private playMirrorBreak(): void {
    this.spawnBurst(160, 66, 34, '#c9b8ff', 120, 2);
    this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.4);
    this.audio.sfxMirrorBreak();
  }

  private completeSoloPedestalPurchase(pk: MerchantPedestal): boolean {
    if (pk.kind === 'chest' && this.surprise) {
      pk.purchased = true;
      pk.progress = 0;
      this.spawnBurst(pk.x, pk.y - 6, 26, PALETTE_HEX.gold, 80, 2);
      this.audio.sfxChestOpen();
      this.startSurpriseFight(this.surprise);
      this.storyBanner = null;
      this.waveBannerText = 'THEY ARE AWAKE';
      this.waveBannerTimer = 1.8;
      this.emitHud();
      return true;
    }

    if (pk.kind === 'mirror' && this.surprise) {
      this.pedestals = [];
      this.playMirrorBreak();
      this.startSurpriseFight(this.surprise);
      this.storyBanner = null;
      this.waveBannerText = 'IT STEPS OUT';
      this.waveBannerTimer = 1.8;
      this.emitHud();
      return true;
    }

    if (pk.kind === 'relic' && pk.relicId) {
      const def = RELIC_DEFS[pk.relicId];
      this.relics.push(pk.relicId);
      this.discoverRelics([pk.relicId]);
      // Taking one gives up the other
      this.pedestals = this.pedestals.filter((p) => p.kind !== 'relic');
      this.spawnBurst(pk.x, pk.y, 22, def.accent, 70, 2);
      this.spawnFloatText(def.name, pk.x, pk.y - 14, def.accent);
      this.audio.sfxPurchase();
      this.saveCurrentSoloCheckpoint();
      this.emitHud();
      return true;
    }

    if (!isFreePedestal(pk.kind) && this.stats.coins < pk.cost) {
      pk.progress = 0;
      if (!this.pedestalDeniedCooldown.has(pk.id)) {
        this.pedestalDeniedCooldown.set(pk.id, 0.9);
        this.audio.sfxDenied();
        this.spawnFloatText('LOW GOLD', pk.x, pk.y - 14, PALETTE_HEX.crimson);
        if (this.inMerchantRoom) {
          this.setMerchantBubbleQuip('broke');
        }
      }
      return false;
    }

    if ((pk.kind === 'soul_free' || pk.kind === 'soul_take') && this.surprise) {
      return this.chooseSoul(pk, this.surprise);
    }

    if ((pk.kind === 'stake_gold' || pk.kind === 'stake_blood') && this.surprise) {
      const stake = pk.kind === 'stake_gold' ? 'gold' : 'blood';
      if (stake === 'blood' && this.denyWeak(pk, DICE_BLOOD_PRICE)) return false;
      pk.progress = 0;
      throwDice(this.surprise, stake, pk.cost, this.seededRng(`dice:${this.wave}:${this.surprise.throwsLeft}`));
      this.playDiceFx({ stake, cost: pk.cost });
      this.emitHud();
      return true;
    }

    if (pk.kind === 'reroll') {
      this.stats.coins -= pk.cost;
      this.merchantRerollCount += 1;
      const keptShrine = this.pedestals.find((p) => p.kind === 'shrine' && !p.purchased);
      const next = this.rollShopPedestals();
      if (!keptShrine && next.length === 4 && next[3].kind === 'shrine') {
        next[3].purchased = true;
      }
      this.pedestals = next;
      this.audio.sfxPurchase();
      this.spawnBurst(pk.x, pk.y, 14, pk.accent, 52, 2);
      this.spawnFloatText('RESTOCKED', pk.x, pk.y - 14, pk.accent);
      if (this.inMerchantRoom) {
        this.setMerchantBubbleQuip('restock');
      }
      this.saveCurrentSoloCheckpoint();
      this.emitHud();
      return true;
    }

    if (pk.kind === 'shrine' && pk.curseId) {
      pk.purchased = true;
      pk.progress = 0;
      if (!this.activeCurses.includes(pk.curseId)) {
        const priceBefore = this.getRunRules().priceMult;
        this.activeCurses.push(pk.curseId);
        this.pedestals = raisePrices(this.pedestals, this.getRunRules().priceMult / priceBefore);
        if (pk.curseId === 'blood_pact') {
          this.stats.maxHp = Math.max(2, this.stats.maxHp - 2);
          this.stats.hp = Math.min(this.stats.hp, this.stats.maxHp);
        }
      }
      if (!this.progression.discoveredCurses.includes(pk.curseId)) {
        this.progression.discoveredCurses.push(pk.curseId);
      }
      this.announceFeat('cursed_pact');
      this.checkBuildFeats();
      saveProgression(this.progression);
      const def = CURSE_DEFS[pk.curseId];
      this.burstRings.push({
        x: pk.x,
        y: pk.y,
        maxRadius: 34,
        timer: 0.36,
        duration: 0.36,
        outerColor: def.accent,
        innerColor: PALETTE_HEX.gold,
      });
      this.spawnBurst(pk.x, pk.y, 18, def.accent, 64, 2);
      this.spawnFloatText(def.name, pk.x, pk.y - 16, def.accent);
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.3);
      this.audio.sfxShrineAccept();
      this.showStoryBanner(
        'shrine_accept',
        'shrine',
        def.name,
        SHRINE_STORY[pk.curseId].accept,
        def.accent,
        2.6,
        { kind: 'shrine', entityId: pk.id, fallbackX: pk.x, fallbackY: pk.y, headOffsetY: 16 }
      );
      this.saveCurrentSoloCheckpoint();
      this.emitHud();
      return false;
    }

    this.stats.coins -= pk.cost;
    pk.purchased = true;
    pk.progress = 0;

    if (pk.kind === 'supply_heart') {
      this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 4);
      this.spawnFloatText('+2 HEARTS', pk.x, pk.y - 14, pk.accent);
    } else if (pk.kind === 'supply_powerup' && pk.powerUpId) {
      const def = POWERUP_DEFS[pk.powerUpId];
      this.activePowerUp = {
        id: pk.powerUpId,
        remaining: def.duration,
        duration: def.duration,
      };
      this.spawnFloatText(def.pickupText, pk.x, pk.y - 14, def.accent);
    } else if (pk.kind === 'supply_xp') {
      const res = addXp(this.stats, Math.round(45 * this.getRunRules().xpMult));
      this.stats = res.next;
      this.spawnFloatText('+45 XP', pk.x, pk.y - 14, pk.accent);
      if (res.leveledUp) {
        this.triggerLevelUp();
      }
    } else if (pk.kind === 'upgrade' && pk.upgradeId) {
      const prevMaxHp = this.stats.maxHp;
      const prevHp = this.stats.hp;
      this.stats = applyUpgrade(this.stats, pk.upgradeId, this.selectedClass);
      if (pk.upgradeId === 'max_heart') {
        const nextMax = this.getCurrentMaxHp();
        const grew = nextMax > prevMaxHp;
        this.stats.maxHp = nextMax;
        this.stats.hp = grew ? Math.min(nextMax, prevHp + 2) : Math.min(nextMax, prevHp);
      }
      if (pk.upgradeId === 'combo_guard') {
        this.comboGuardCharges += 1;
      }
      this.merchantBuysInVisit += 1;
      this.progression.merchantBuys += 1;
      if (!this.progression.discoveredUpgrades.includes(pk.upgradeId)) {
        this.progression.discoveredUpgrades.push(pk.upgradeId);
      }
      this.announceFeat('merchant_patron');
      this.checkBuildFeats();
      saveProgression(this.progression);
      const nextCost = Math.round(
        getMerchantUpgradeCost(this.wave, this.merchantBuysInVisit, false) * this.getRunRules().priceMult
      );
      for (const other of this.pedestals) {
        if (other.kind === 'upgrade' && !other.purchased) {
          other.cost = nextCost;
        }
      }
      this.spawnFloatText(pk.label, pk.x, pk.y - 14, pk.accent);
    }

    this.spawnBurst(pk.x, pk.y, 14, pk.accent, 52, 2);
    this.audio.sfxPurchase();
    if (this.inMerchantRoom) {
      this.setMerchantBubbleQuip('purchase');
    }
    this.saveCurrentSoloCheckpoint();
    this.emitHud();
    return false;
  }

  private updateWaveSpawns(dt: number): void {
    if (this.surprise) {
      this.updateSurprise(this.surprise, dt);
      return;
    }
    if (this.pendingSpawns.length > 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.enemies.length < getMaxFoesAlive(this.wave, 10)) {
        const nextKind = this.pendingSpawns.shift()!;
        const mod = this.pendingSpawnModifiers.shift() ?? { isElite: false, isChampion: false };
        this.spawnEnemy(nextKind, undefined, undefined, undefined, mod.isElite, mod.isChampion);
        const baseInterval = nextKind === 'boss' ? 1.0 : getSpawnInterval(this.wave, 0.9);
        this.spawnTimer =
          this.selectedModifier === 'fast_waves' ? Math.max(0.25, baseInterval * 0.6) : baseInterval;
      }
      return;
    }

    if (this.doorsOpen) {
      return;
    }

    const living = this.enemies.filter((e) => e.dyingTimer <= 0).length;
    if (living === 0) {
      this.waveClearDelay += dt;
      const clearWait = this.selectedModifier === 'fast_waves' ? 0.72 : 1.15;
      if (this.waveClearDelay >= clearWait) {
        if (!this.waveTookDamage) {
          this.announceFeat('unscathed_wave');
          if (this.selectedClass === 'archer' && this.wave >= DEAD_EYE_WAVE) this.announceFeat('dead_eye');
        }
        const mend =
          getWaveClearHeal(this.wave, this.stats.upgrades.battle_mend ?? 0) + this.getRunRules().clearHeal;
        if (mend > 0 && canHeal(this.stats, this.selectedModifier)) {
          this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + mend);
          this.playSkillFx({ fx: 'mend', x: this.px, y: this.py });
        }
        if (
          this.tyrantJustSlain ||
          (!this.victoryShown && isVictoryMilestoneWave(this.wave, this.selectedModifier))
        ) {
          // A run counts as one victory, even when the Tyrant falls after the first screen
          if (!this.victoryShown) this.countWin();
          else this.openedTrial = 0;
          this.victoryShown = true;
          this.victoryModalOpen = true;
          this.victoryOverTyrant = this.tyrantJustSlain;
          this.tyrantJustSlain = false;
          this.announceFeat('crypt_victor');
          if (this.activeDailyDateKey) {
            this.announceFeat('daily_runner');
          }
          saveProgression(this.progression);
          this.clearVirtualInputs();
          this.keysHeld.clear();
          this.audio.sfxWaveStart();
          this.syncMusicState();
          this.emitHud();
          return;
        }
        if (isChamberClearWave(this.wave, this.selectedModifier)) {
          this.openSoloDoors();
          this.saveCurrentSoloCheckpoint();
          this.maybeOpenAwakening();
        } else {
          this.beginWave(this.wave + 1);
        }
      }
    }
  }

  private getInputVector(): { x: number; y: number } {
    let dx = this.virtualMoveX + this.padMoveX;
    let dy = this.virtualMoveY + this.padMoveY;
    if (this.isActionHeld('left')) dx -= 1;
    if (this.isActionHeld('right')) dx += 1;
    if (this.isActionHeld('up')) dy -= 1;
    if (this.isActionHeld('down')) dy += 1;
    return normalizeVector(dx, dy);
  }

  private isAimLocked(): boolean {
    return this.virtualAimLock || this.padAimLock || this.isActionHeld('aim');
  }

  private isActionHeld(action: LocalAction): boolean {
    for (const code of this.keysHeld) {
      if (getSoloAction(code, this.localControlSettings.solo) === action) return true;
    }
    return false;
  }

  private updatePlayer(dt: number): void {
    if (this.activePowerUp) {
      this.activePowerUp.remaining -= dt;
      if (this.activePowerUp.remaining <= 0) {
        this.activePowerUp = null;
        this.audio.sfxPowerUpExpire();
        this.emitHud();
      }
    }
    const derived = computeDerivedCombat(
      this.stats.upgrades,
      this.selectedClass,
      this.activePowerUp?.id ?? null,
      this.activeCurses,
      this.selectedModifier,
      relicDamageMult(this.relics, this.stats, this.stats.coins),
      this.selectedWeapon
    );

    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    this.slashCooldown = Math.max(0, this.slashCooldown - dt);
    this.slashBuffer = Math.max(0, this.slashBuffer - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.dashBuffer = Math.max(0, this.dashBuffer - dt);
    this.dashStrikeTimer = Math.max(0, this.dashStrikeTimer - dt);
    if (this.attackStepTimer > 0) {
      this.attackStepTimer = Math.max(0, this.attackStepTimer - dt);
      if (this.attackStepTimer <= 0) {
        this.attackStep = 0;
      }
    }

    // Tick delayed follow-up melee Twin Slash strikes
    for (let i = this.pendingSlashes.length - 1; i >= 0; i--) {
      const ps = this.pendingSlashes[i];
      ps.timer -= dt;
      if (ps.timer <= 0) {
        this.pendingSlashes.splice(i, 1);
        this.executeMeleeStrike(
          derived,
          this.facingAngle + ps.angleOffset,
          ps.color,
          ps.damage,
          ps.handIndex
        );
      }
    }

    // Relax squash-and-stretch back to 1
    this.squashX += (1 - this.squashX) * Math.min(1, dt * 16);
    this.squashY += (1 - this.squashY) * Math.min(1, dt * 16);

    const input = this.getInputVector();
    const aimLocked = this.isAimLocked();
    if (Math.abs(input.x) > 0.01 || Math.abs(input.y) > 0.01) {
      this.facingAngle = Math.atan2(input.y, input.x);
      if (Math.abs(input.x) >= Math.abs(input.y)) {
        this.facing = input.x < 0 ? 'left' : 'right';
      } else {
        this.facing = input.y < 0 ? 'up' : 'down';
      }
    }

    // Dash trigger
    if (this.dashBuffer > 0 && this.dashCooldown <= 0 && this.dashTimer <= 0) {
      this.dashBuffer = 0;
      this.dashCooldown = derived.dashCooldown;
      this.dashTimer = DASH_SECONDS;
      this.dashStrikeTimer = DASH_STRIKE_SECONDS;
      this.invulnTimer = Math.max(this.invulnTimer, derived.dashInvuln);
      if (Math.abs(input.x) > 0.01 || Math.abs(input.y) > 0.01) {
        this.dashDirX = input.x;
        this.dashDirY = input.y;
      } else {
        this.dashDirX = Math.cos(this.facingAngle);
        this.dashDirY = Math.sin(this.facingAngle);
      }
      this.squashX = 1.24;
      this.squashY = 0.8;
      if (this.relics.includes('shade_cloak') && this.decoyCooldown <= 0) {
        this.decoyCooldown = DECOY_COOLDOWN_SECONDS;
        this.decoy = { x: this.px, y: this.py, life: DECOY_SECONDS, facing: this.facing };
        this.playRelicFx({ relicId: 'shade_cloak', x: this.px, y: this.py });
      }
      this.audio.sfxDash();
      this.spawnBurst(this.px, this.py + 3, 6, PALETTE_HEX.bone, 38);
      if (derived.echoDashLevel > 0) {
        const echoAngle = Math.atan2(this.dashDirY, this.dashDirX);
        this.projectiles.push({
          x: this.px + this.dashDirX * 5,
          y: this.py + this.dashDirY * 5,
          vx: this.dashDirX * 210,
          vy: this.dashDirY * 210,
          life: 0.42,
          damage: derived.echoDashDamage,
          angle: echoAngle,
          owner: 'player',
          style: 'fireball',
          pierce: 2,
          knockSpeed: 95,
          hitEnemyIds: new Set(),
          bouncesLeft: 0,
        });
      }
    }

    this.updateSkills(derived, dt);
    this.updateSpecial(derived, dt);

    // Attack trigger
    if (this.slashBuffer > 0 && this.slashCooldown <= 0 && !blocksAttack(this.special)) {
      this.slashBuffer = 0;
      this.slashCooldown = derived.slashCooldown;
      const { heavyMult } = getSkills(this.stats.upgrades);
      const heavy = heavyMult > 1 && this.restTimer >= HEAVY_REST_SECONDS;
      this.restTimer = 0;
      if (heavy) this.playSkillFx({ fx: 'heavy', x: this.px, y: this.py, radius: 26 });
      this.performAttack(heavy ? chargeAttack(derived, heavyMult) : derived);
    }

    let vx = 0;
    let vy = 0;
    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      vx = this.dashDirX * DASH_SPEED;
      vy = this.dashDirY * DASH_SPEED;
      this.dashTrailTimer -= dt;
      if (this.dashTrailTimer <= 0) {
        this.dashTrailTimer = 0.025;
        this.afterimages.push({
          x: this.px,
          y: this.py,
          facing: this.facing,
          life: 0.18,
          maxLife: 0.18,
        });
      }
      if (derived.flameTrailLevel > 0) {
        this.flameDropTimer -= dt;
        if (this.flameDropTimer <= 0) {
          this.flameDropTimer = 0.04;
          this.flames.push({
            x: this.px,
            y: this.py + 2,
            life: 1.6 + derived.flameTrailLevel * 0.4,
            tickTimer: 0.05,
            damage: 6 + derived.flameTrailLevel * 4,
          });
        }
      }
    } else if (!aimLocked) {
      const speed = derived.moveSpeed * (isVanished(this.special) ? VANISH_SPEED : 1);
      vx = input.x * speed;
      vy = input.y * speed;
    }

    // Apply decaying knockback
    vx += this.knockX;
    vy += this.knockY;
    this.knockX *= Math.pow(0.001, dt);
    this.knockY *= Math.pow(0.001, dt);

    const moved = Math.hypot(vx * dt, vy * dt);
    if (Math.hypot(input.x, input.y) > 0.1 && this.dashTimer <= 0) {
      this.walkDist += moved;
    }

    const next = resolveWorldObstacles(
      this.px + vx * dt,
      this.py + vy * dt,
      this.pRadius,
      this.getSolidObstacles()
    );
    this.px = next.x;
    this.py = next.y;
  }

  private updateSpecial(derived: ReturnType<typeof computeDerivedCombat>, dt: number): void {
    const cast = this.special.cast;
    const striking = isVanished(this.special) && this.slashBuffer > 0;
    stepSpecial(
      this.special,
      this.selectedClass,
      { x: this.px, y: this.py, damage: derived.heroDamage, attackPressed: striking, power: this.getSpecialPower() },
      dt,
      {
        foes: this.enemies.filter((e) => !(e.spawnAnimTimer && e.spawnAnimTimer > 0)),
        hit: (e, amount, kx, ky, color, crit) => {
          if (this.damageEnemy(e, amount, kx, ky, color, crit, false) && e.kind === 'boss') {
            this.announceFeat('grand_finish');
          }
        },
        shield: (seconds) => {
          this.invulnTimer = Math.max(this.invulnTimer, seconds);
        },
        decoy: (life) => {
          this.decoy = { x: this.px, y: this.py, life, facing: this.facing };
        },
        clearShots: (x, y, radius) => {
          this.projectiles = this.projectiles.filter(
            (pr) => pr.owner !== 'enemy' || Math.hypot(pr.x - x, pr.y - y) > radius
          );
        },
        flame: (x, y, life, damage) => {
          this.flames.push({ x, y, life, tickTimer: 0.1, damage });
        },
        moveHero: (x, y, angle) => {
          const spot = resolveWorldObstacles(x, y, this.pRadius, this.getSolidObstacles());
          this.px = spot.x;
          this.py = spot.y;
          this.facingAngle = angle;
          this.facing = getFacing(angle);
        },
        fx: (ev) => this.playSpecialFx(ev),
      }
    );
    if (countRingKills(cast) >= PYRE_KILLS) this.announceFeat('pyre_keeper');
    if (striking && !isVanished(this.special)) {
      // This press was the strike; the next attack starts fresh
      this.slashBuffer = 0;
      this.slashCooldown = Math.max(this.slashCooldown, 0.2);
      this.decoy = undefined;
    }
  }

  private gainSpecial(killed: boolean, direct: boolean): void {
    if (chargeSpecial(this.special, { killed, direct }, this.getSpecialPower())) this.onSpecialReady();
  }

  private getSpecialPower(): SpecialPower {
    return getSpecialPower(this.stats.upgrades, this.relics, this.selectedWeapon, this.getRunRules().chargeMult);
  }

  private onSpecialReady(): void {
    this.playSpecialFx({ fx: 'ready', x: this.px, y: this.py });
    this.emitHud();
  }

  /** Draws and sounds a special move, for the solo hero or for one of the co-op heroes. */
  private playSpecialFx(ev: SpecialFxEvent, playerId?: string): void {
    const visual = createSpecialVisual(ev);
    if (visual) this.specialVisuals.push(visual);
    const shake = (amount: number) => {
      this.shakeTrauma = Math.min(1, this.shakeTrauma + amount);
    };
    const swing = (duration: number) => {
      if (playerId) {
        this.coopAttackAnims.set(playerId, { timer: duration, duration });
      } else {
        this.attackAnimDuration = duration;
        this.attackAnimTimer = duration;
        this.attackAnimHand = undefined;
      }
    };
    const rumble = SPECIAL_RUMBLES[ev.fx];
    if (rumble) this.buzz(rumble, playerId);
    switch (ev.fx) {
      case 'ready': {
        const classId = playerId
          ? this.netSnapshot?.players.find((p) => p.id === playerId)?.classId ?? 'knight'
          : this.selectedClass;
        this.spawnFloatText('SPECIAL READY', ev.x, ev.y - 18, SPECIAL_DEFS[classId].accent);
        this.audio.sfxSpecialReady();
        break;
      }
      case 'leap':
        // The sword comes down as the Knight lands
        swing(LEAP_SECONDS + 0.12);
        this.spawnBurst(ev.x, ev.y + 4, 10, PALETTE_HEX.steel, 44);
        this.audio.sfxDash();
        break;
      case 'slam':
        this.shockwaveRing(ev.x, ev.y, ev.radius ?? 60, PALETTE_HEX.gold);
        this.spawnBurst(ev.x, ev.y, 26, PALETTE_HEX.ember, 120, 2);
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.07);
        shake(0.9);
        this.audio.sfxSpecial('knight');
        break;
      case 'aftershock':
        this.shockwaveRing(ev.x, ev.y, ev.radius ?? 70, PALETTE_HEX.ember);
        this.spawnBurst(ev.x, ev.y, 18, PALETTE_HEX.gold, 130, 2);
        shake(0.6);
        this.audio.sfxLavaErupt();
        break;
      case 'vanish':
        this.audio.sfxSpecial('rogue');
        break;
      case 'strike':
        swing(0.24);
        this.spawnBurst(ev.x, ev.y, 24, PALETTE_HEX.violet, 110, 2);
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.08);
        shake(0.6);
        this.audio.sfxShadeStrike();
        break;
      case 'ring':
        swing(0.34);
        this.spawnBurst(ev.x, ev.y, 30, PALETTE_HEX.gold, 100, 2);
        shake(0.55);
        this.audio.sfxSpecial('mage');
        break;
      case 'rain':
        swing(0.4);
        this.spawnBurst(ev.x, ev.y - 10, 12, PALETTE_HEX.bone, 70);
        shake(0.25);
        this.audio.sfxSpecial('archer');
        break;
      case 'arrow':
        break;
      case 'arrow_hit':
        this.spawnBurst(ev.x, ev.y, 5, PALETTE_HEX.bone, 46);
        shake(0.06);
        this.audio.sfxHit();
        break;
    }
  }

  private shockwaveRing(x: number, y: number, maxRadius: number, color: string): void {
    this.burstRings.push({
      x,
      y,
      maxRadius,
      timer: 0.34,
      duration: 0.34,
      outerColor: color,
      innerColor: PALETTE_HEX.bone,
    });
  }

  /** Upgrades that act on their own: Ember Ward and Falling Embers. */
  private updateSkills(derived: ReturnType<typeof computeDerivedCombat>, dt: number): void {
    this.restTimer += dt;
    const skills = getSkills(this.stats.upgrades, this.activeCurses);
    const foes = this.enemies.filter((e) => e.dyingTimer <= 0 && !(e.spawnAnimTimer && e.spawnAnimTimer > 0));

    for (const orb of getWardOrbs({ x: this.px, y: this.py }, skills.wardOrbs, this.elapsedTime)) {
      for (const e of foes) {
        if (e.dyingTimer > 0 || (e.wardTimer ?? 0) > 0) continue;
        if (Math.hypot(e.x - orb.x, e.y - orb.y) > e.radius + WARD_ORB_RADIUS) continue;
        e.wardTimer = WARD_HIT_SECONDS;
        if (skills.wardIgnites) {
          e.burnTimer = Math.max(e.burnTimer, 2);
          e.burnTickDamage = Math.max(e.burnTickDamage, skillDamage(derived, 0.2));
        }
        const away = normalizeVector(e.x - orb.x, e.y - orb.y);
        const push = e.kind === 'boss' ? 0 : 50;
        this.damageEnemy(e, skillDamage(derived, 0.35), away.x * push, away.y * push, '#ff9a3d', false, false);
      }
      this.projectiles = this.projectiles.filter((pr) => {
        if (pr.owner !== 'enemy') return true;
        if (Math.hypot(pr.x - orb.x, pr.y - orb.y) > WARD_ORB_RADIUS + 3) return true;
        this.playSkillFx({ fx: 'block', x: pr.x, y: pr.y });
        return false;
      });
    }

    if (skills.fallSeconds > 0 && foes.length > 0) {
      this.fallTimer += dt;
      if (this.fallTimer >= skills.fallSeconds) {
        this.fallTimer = 0;
        const { x, y } = foes[Math.floor(Math.random() * foes.length)];
        this.playSkillFx({ fx: 'fall', x: x, y: y, radius: FALL_RADIUS });
        for (const e of foes) {
          if (Math.hypot(e.x - x, e.y - y) > FALL_RADIUS + e.radius) continue;
          this.damageEnemy(e, skillDamage(derived, skills.fallMult), 0, 0, '#e86a24', false, false);
        }
      }
    }
  }

  /** Thornmail: being hurt strikes back at everything close. */
  private triggerThorns(): void {
    const skills = getSkills(this.stats.upgrades, this.activeCurses);
    if (skills.thornsMult <= 0) return;
    const derived = computeDerivedCombat(
      this.stats.upgrades,
      this.selectedClass,
      this.activePowerUp?.id ?? null,
      this.activeCurses,
      this.selectedModifier,
      relicDamageMult(this.relics, this.stats, this.stats.coins),
      this.selectedWeapon
    );
    const at: Vec2 = { x: this.px, y: this.py };
    this.playSkillFx({ fx: 'thorns', x: at.x, y: at.y, radius: THORNS_RADIUS });
    for (const e of [...this.enemies]) {
      if (e.dyingTimer > 0 || Math.hypot(e.x - at.x, e.y - at.y) > THORNS_RADIUS + e.radius) continue;
      if (skills.thornsChill) {
        e.slowTimer = Math.max(e.slowTimer, 2);
        e.slowFactor = Math.min(e.slowFactor, 0.55);
      }
      const away = normalizeVector(e.x - at.x, e.y - at.y);
      const push = e.kind === 'boss' ? 0 : 90;
      this.damageEnemy(e, skillDamage(derived, skills.thornsMult), away.x * push, away.y * push, '#6de058', false, false);
    }
  }

  private playSkillFx(ev: { fx: SkillFx; x: number; y: number; radius?: number }): void {
    const color = {
      thorns: PALETTE_HEX.slime,
      heavy: PALETTE_HEX.gold,
      fall: PALETTE_HEX.ember,
      mend: PALETTE_HEX.slime,
      block: PALETTE_HEX.ember,
    }[ev.fx];
    this.spawnBurst(ev.x, ev.y, ev.fx === 'block' ? 5 : 12, color, 56);
    if (ev.radius) {
      this.burstRings.push({
        x: ev.x,
        y: ev.y,
        maxRadius: ev.radius,
        timer: 0.26,
        duration: 0.26,
        outerColor: color,
        innerColor: PALETTE_HEX.gold,
      });
    }
    if (ev.fx === 'fall') {
      this.emberStreaks.push({ x: ev.x, y: ev.y, timer: 0.22 });
      this.audio.sfxFireball();
    } else if (ev.fx === 'heavy') {
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.25);
    } else if (ev.fx === 'mend') {
      this.spawnFloatText('MENDED', ev.x, ev.y - 14, color);
    }
  }

  /** The sound and the dust of a swing. */
  private playSwing(
    classId: ClassId,
    weapon: WeaponId | undefined,
    finisher: boolean,
    x: number,
    y: number,
    angle: number,
    radius: number
  ): void {
    if (finisher) this.audio.sfxFinisher(classId);
    if (weapon === 'warhammer') {
      const tip = { x: x + Math.cos(angle) * radius * 0.8, y: y + Math.sin(angle) * radius * 0.8 };
      if (!finisher) this.audio.sfxHammer();
      this.spawnBurst(tip.x, tip.y + 3, finisher ? 14 : 8, PALETTE_HEX.steel, 58);
      this.burstRings.push({
        x: tip.x,
        y: tip.y,
        maxRadius: finisher ? 20 : 13,
        timer: 0.2,
        duration: 0.2,
        outerColor: PALETTE_HEX.steel,
        innerColor: PALETTE_HEX.gold,
      });
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.2);
    } else if (!finisher) {
      if (weapon === 'katana') this.audio.sfxSlice();
      else this.audio.sfxSwing();
    }
  }

  private playShot(style: ProjectileStyle, x: number, y: number, angle: number): void {
    const tip = { x: x + Math.cos(angle) * 9, y: y + Math.sin(angle) * 9 };
    if (style === 'flame') {
      this.audio.sfxFlameBurst();
      this.spawnBurst(tip.x, tip.y, 6, PALETTE_HEX.ember, 44);
    } else if (style === 'quarrel') {
      this.audio.sfxCrossbow();
      this.spawnBurst(tip.x, tip.y, 5, PALETTE_HEX.steel, 40);
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.14);
    } else {
      this.audio.sfxBowShot();
    }
  }

  private performAttack(derived: ReturnType<typeof computeDerivedCombat>): void {
    const comboStep = stepAttackCombo(this.attackStep, this.attackStepTimer);
    this.attackStep = comboStep.nextStep;
    this.attackStepTimer = comboStep.nextTimer;
    const isFinisher = comboStep.isFinisher;
    const finisherSpec = FINISHER_SPECS[this.selectedClass];
    const comboDmg = applyComboDamageBonus(derived.slashDamage, this.combo);
    const dashStrike = derived.dashStrikeMult > 1 && this.dashStrikeTimer > 0;
    if (dashStrike) this.dashStrikeTimer = 0;
    const finalDmg = Math.max(
      1,
      Math.round(
        comboDmg * (isFinisher ? finisherSpec.damageMult : 1) * (dashStrike ? derived.dashStrikeMult : 1)
      )
    );

    if (derived.attackStyle === 'projectile') {
      const angles = resolveProjectileAngles(
        this.facingAngle,
        derived.twinSlashLevel,
        derived.bonusProjectiles,
        derived.maxProjectiles
      );
      const speedMult = isFinisher ? finisherSpec.speedMult : 1;
      const knockMult = isFinisher ? finisherSpec.knockbackMult : 1;
      const pierceBonus = isFinisher ? finisherSpec.bonusPierce : 0;
      for (const angle of angles) {
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        this.projectiles.push({
          x: this.px + dx * 6,
          y: this.py + dy * 6,
          vx: dx * derived.projectileSpeed * speedMult,
          vy: dy * derived.projectileSpeed * speedMult,
          life: derived.projectileLife,
          damage: finalDmg,
          angle,
          owner: 'player',
          style: derived.projectileStyle,
          pierce: derived.projectilePierce + pierceBonus,
          knockSpeed: derived.knockback * knockMult,
          hitEnemyIds: new Set(),
          dist: 0,
          drop: 0,
          dropVy: 0,
          dropStartDist: derived.projectileDropStartDist,
          maxDist: derived.projectileMaxDist,
          bouncesLeft: derived.ricochetBounces,
          ...(isFinisher
            ? {
                finisher: true,
                splashRadius:
                  derived.projectileStyle === 'flame' && angle !== angles[0] ? 0 : finisherSpec.splashRadius,
                splashDamageRatio: finisherSpec.splashDamageRatio,
              }
            : {}),
        });
      }
      const cast = this.selectedClass === 'mage';
      this.squashX = cast ? 1.18 : 1.1;
      this.squashY = cast ? 0.86 : 0.92;
      this.attackAnimDuration = getSwingSeconds(this.selectedWeapon);
      this.attackAnimTimer = this.attackAnimDuration;
      this.attackAnimHand = undefined;
      if (isFinisher) {
        this.audio.sfxFinisher(this.selectedClass);
        this.spawnBurst(
          this.px + Math.cos(this.facingAngle) * 7,
          this.py + Math.sin(this.facingAngle) * 7,
          10,
          PALETTE_HEX.gold,
          52
        );
      } else if (derived.projectileStyle === 'bolt') {
        this.audio.sfxCastBolt();
        this.spawnBurst(
          this.px + Math.cos(this.facingAngle) * 7,
          this.py + Math.sin(this.facingAngle) * 7,
          7,
          PALETTE_HEX.cyan,
          40
        );
      } else {
        this.playShot(derived.projectileStyle, this.px, this.py, this.facingAngle);
      }
      return;
    }

    const slashRadiusMult = isFinisher ? finisherSpec.radiusMult : 1;
    const knockMult = isFinisher ? finisherSpec.knockbackMult : 1;
    const slashColor = isFinisher || dashStrike ? finisherSpec.color : derived.slashColor;
    const strikeDerived = isFinisher
      ? {
          ...derived,
          slashRadius: Math.round(derived.slashRadius * slashRadiusMult),
          knockback: Math.round(derived.knockback * knockMult),
        }
      : derived;

    this.executeMeleeStrike(
      strikeDerived,
      this.facingAngle,
      slashColor,
      finalDmg,
      0,
      isFinisher
    );

    if (isFinisher && derived.dualArc) {
      this.executeMeleeStrike(
        strikeDerived,
        this.facingAngle,
        PALETTE_HEX.bone,
        Math.max(1, Math.round(finalDmg * 0.72)),
        1,
        true
      );
    }

    const delayed = buildMeleeSlashSchedule(
      this.selectedClass,
      derived.twinSlashLevel,
      slashColor,
      PALETTE_HEX.gold,
      finalDmg,
      this.selectedWeapon
    );
    for (const strike of delayed) {
      this.pendingSlashes.push(strike);
    }
  }

  private executeMeleeStrike(
    derived: ReturnType<typeof computeDerivedCombat>,
    baseAngle: number,
    slashColor: string,
    damage: number,
    handIndex?: number,
    isFinisher = false
  ): void {
    this.playSwing(this.selectedClass, this.selectedWeapon, isFinisher, this.px, this.py, baseAngle, derived.slashRadius);
    this.squashX = derived.dualArc ? 1.12 : 1.15;
    this.squashY = derived.dualArc ? 0.9 : 0.88;
    this.attackAnimDuration = getSwingSeconds(this.selectedWeapon);
    this.attackAnimTimer = this.attackAnimDuration;
    this.attackAnimHand = derived.dualArc ? handIndex : undefined;

    const allStrikes = getMeleeStrikeSpecs(this.px, this.py, baseAngle, this.selectedClass, this.selectedWeapon);
    const strikes =
      handIndex !== undefined
        ? allStrikes.filter((s) => s.handIndex === handIndex)
        : allStrikes;
    const arcDuration = isFinisher ? 0.2 : derived.dualArc ? 0.11 : 0.15;
    let hitSomething = false;
    let heavyKill = isFinisher;

    for (const spec of strikes) {
      const strikeSlashId = this.nextId++;
      this.slashes.push({
        id: strikeSlashId,
        x: spec.x,
        y: spec.y,
        angle: spec.angle,
        radius: derived.slashRadius,
        timer: arcDuration,
        duration: arcDuration,
        color: slashColor,
        sweep: spec.sweep,
        handIndex: spec.handIndex,
        finisher: isFinisher,
      });

      // Check destructible props
      for (let i = this.props.length - 1; i >= 0; i--) {
        const prop = this.props[i];
        const cx = prop.x + prop.w / 2;
        const cy = prop.y + prop.h / 2;
        if (
          isPointInSlashArc(
            spec.x,
            spec.y,
            spec.angle,
            cx,
            cy,
            8,
            derived.slashRadius,
            spec.halfArc
          )
        ) {
          prop.hp -= damage >= 30 ? 2 : 1;
          prop.flashTimer = 0.08;
          hitSomething = true;
          this.spawnDirectionalSparks(cx, cy, spec.angle, 4, PALETTE_HEX.wood);
          if (prop.hp <= 0) {
            this.breakProp(prop, i);
          } else {
            this.audio.sfxHit();
          }
        }
      }

      // Check enemies (each hand of Rogue uses its own strikeSlashId so both daggers can land)
      for (const e of this.enemies) {
        if (e.dyingTimer > 0 || e.slashHitIds === strikeSlashId) continue;
        if (
          isPointInSlashArc(
            spec.x,
            spec.y,
            spec.angle,
            e.x,
            e.y,
            e.radius,
            derived.slashRadius,
            spec.halfArc
          )
        ) {
          e.slashHitIds = strikeSlashId;
          hitSomething = true;
          const kb = e.kind === 'boss' ? derived.knockback * 0.34 : derived.knockback;
          const hit = resolveAttackHit(
            { ...derived, slashDamage: damage },
            this.wave,
            e.kind === 'boss'
          );
          if (hit.applyBurn) {
            if (e.slowTimer > 0) {
              this.triggerSoloThermalShock(e);
            }
            e.burnTimer = hit.burnDuration;
            e.burnTickDamage = Math.max(e.burnTickDamage, hit.burnTickDamage);
            if (e.burnTickTimer <= 0) e.burnTickTimer = ENEMY_BURN_TICK_INTERVAL;
          }
          if (hit.applyFrost) {
            if (e.burnTimer > 0) {
              this.triggerSoloThermalShock(e);
            }
            const wasChilled = e.slowTimer > 0;
            e.slowTimer = Math.max(e.slowTimer, hit.frostDuration);
            e.slowFactor = Math.min(e.slowFactor, hit.frostSlowFactor);
            if (!wasChilled) this.audio.sfxFrost();
          }
          const shieldBlocked =
            e.kind === 'shieldbearer' &&
            e.shieldAngle !== undefined &&
            !derived.breaksShields &&
            isShieldBlockingHit(e.shieldAngle, e.x, e.y, this.px, this.py);
          const finalDmg = shieldBlocked
            ? Math.max(1, Math.round(hit.damage * SHIELDBEARER_BLOCK_MULT))
            : hit.damage;
          if (shieldBlocked) {
            this.spawnBurst(e.x, e.y, 5, PALETTE_HEX.steel, 42, 1);
            this.spawnFloatText('BLOCK', e.x, e.y - 12, PALETTE_HEX.steel);
          }
          const killed = this.damageEnemy(
            e,
            finalDmg,
            Math.cos(spec.angle) * kb * (shieldBlocked ? 0.5 : 1),
            Math.sin(spec.angle) * kb * (shieldBlocked ? 0.5 : 1),
            shieldBlocked ? PALETTE_HEX.steel : hit.isCrit || isFinisher ? PALETTE_HEX.gold : slashColor,
            !shieldBlocked && (hit.isCrit || isFinisher)
          );
          if (killed || hit.isCrit) heavyKill = true;

          // Chain lightning arc
          if (derived.lightningLevel > 0) {
            this.triggerChainLightning(e, derived.lightningDamage);
          }
          if (isFinisher && derived.ricochetLevel > 0) {
            this.triggerSoloMeleeRicochet(e, Math.max(1, Math.round(hit.damage * 0.65)));
          }
        }
      }
    }

    if (hitSomething) {
      this.hitstopTimer = Math.max(this.hitstopTimer, heavyKill ? 0.042 : 0.024);
      this.shakeTrauma = Math.min(1, this.shakeTrauma + (heavyKill ? 0.34 : 0.18));
    }
  }

  private triggerSoloThermalShock(source: EnemyEntity): void {
    source.burnTimer = 0;
    source.slowTimer = 0;
    source.slowFactor = 1;
    const dmg = computeThermalShockDamage(this.wave);
    this.burstRings.push({
      x: source.x,
      y: source.y,
      maxRadius: THERMAL_SHOCK_RADIUS,
      timer: 0.22,
      duration: 0.22,
      outerColor: '#fff3b0',
      innerColor: PALETTE_HEX.ember,
    });
    this.spawnBurst(source.x, source.y, 10, '#fff3b0', 54, 2);
    this.spawnFloatText('SHOCK!', source.x, source.y - 12, '#fff3b0');
    this.audio.sfxThermalShock();
    for (const other of this.enemies) {
      if (other.dyingTimer > 0) continue;
      if (Math.hypot(other.x - source.x, other.y - source.y) <= THERMAL_SHOCK_RADIUS + other.radius) {
        const dir = normalizeVector(other.x - source.x, other.y - source.y);
        this.damageEnemy(other, dmg, dir.x * 75, dir.y * 75, '#fff3b0');
      }
    }
  }

  private triggerSoloMeleeRicochet(source: EnemyEntity, damage: number): void {
    let best: EnemyEntity | null = null;
    let bestDist = RICOCHET_SEARCH_RADIUS;
    for (const other of this.enemies) {
      if (other.id === source.id || other.dyingTimer > 0) continue;
      const d = Math.hypot(other.x - source.x, other.y - source.y);
      if (d < bestDist) {
        bestDist = d;
        best = other;
      }
    }
    if (!best) return;
    this.bolts.push({
      points: [
        { x: source.x, y: source.y },
        { x: best.x, y: best.y },
      ],
      life: 0.14,
    });
    this.audio.sfxLightning();
    this.damageEnemy(best, damage, 0, 0, PALETTE_HEX.gold);
  }

  private triggerChainLightning(source: EnemyEntity, damage: number): void {
    let best: EnemyEntity | null = null;
    let bestDist = 72;
    for (const other of this.enemies) {
      if (other.id === source.id || other.dyingTimer > 0) continue;
      const d = Math.hypot(other.x - source.x, other.y - source.y);
      if (d < bestDist) {
        bestDist = d;
        best = other;
      }
    }
    if (!best) return;

    const midX = (source.x + best.x) / 2 + (Math.random() - 0.5) * 10;
    const midY = (source.y + best.y) / 2 + (Math.random() - 0.5) * 10;
    this.bolts.push({
      points: [
        { x: source.x, y: source.y },
        { x: midX, y: midY },
        { x: best.x, y: best.y },
      ],
      life: 0.16,
    });
    this.audio.sfxLightning();
    const wasChilled = best.slowTimer > 0;
    this.damageEnemy(best, damage, 0, 0, PALETTE_HEX.cyan);
    if (wasChilled) {
      best.slowTimer = 0;
      best.slowFactor = 1;
      const shatterDmg = computeShatterDamage(damage, this.wave);
      this.burstRings.push({
        x: best.x,
        y: best.y,
        maxRadius: SHATTER_RADIUS,
        timer: 0.24,
        duration: 0.24,
        outerColor: '#9cecff',
        innerColor: PALETTE_HEX.bone,
      });
      this.spawnBurst(best.x, best.y, 12, '#9cecff', 64, 2);
      this.spawnFloatText('SHATTER!', best.x, best.y - 12, '#9cecff');
      this.audio.sfxShatter();
      for (const other of this.enemies) {
        if (other.dyingTimer > 0 || other.id === best.id) continue;
        if (Math.hypot(other.x - best.x, other.y - best.y) <= SHATTER_RADIUS + other.radius) {
          const dir = normalizeVector(other.x - best.x, other.y - best.y);
          this.damageEnemy(other, shatterDmg, dir.x * 80, dir.y * 80, '#9cecff');
        }
      }
    }
  }

  private breakProp(prop: PropEntity, index: number): void {
    const cx = prop.x + prop.w / 2;
    const cy = prop.y + prop.h / 2;
    this.props.splice(index, 1);
    this.propBreakAnims.push({
      kind: prop.kind,
      x: prop.x,
      y: prop.y,
      timer: 0.28,
      duration: 0.28,
    });
    this.audio.sfxCrateBreak();
    this.spawnBurst(
      cx,
      cy,
      10,
      prop.kind === 'crate' ? PALETTE_HEX.wood : PALETTE_HEX.ember,
      58,
      2
    );
    this.spawnBurst(
      cx,
      cy,
      6,
      prop.kind === 'crate' ? PALETTE_HEX.woodDark : PALETTE_HEX.gold,
      46,
      1
    );

    const powerDrop = rollPowerUpDrop('crate', this.countFloorPowerUps());
    if (powerDrop) {
      this.spawnPowerUpPickup(powerDrop, cx, cy);
    } else {
      const roll = Math.random();
      if (roll < 0.28 && this.selectedModifier !== 'no_hearts' && this.stats.hp < this.stats.maxHp) {
        this.spawnPickup('heart', cx, cy, 2);
      } else if (roll >= 0.28 && roll < 0.63) {
        this.spawnPickup('coin', cx, cy, 1);
      }
    }
  }

  private incrementCombo(amount = 1): void {
    if (amount <= 0) return;
    this.combo += amount;
    if (this.combo > this.maxCombo) {
      this.maxCombo = this.combo;
    }
    if (this.combo >= KATANA_COMBO && this.selectedClass === 'rogue') this.announceFeat('katana_flow');
    if (this.combo > this.progression.bestCombo) {
      this.progression.bestCombo = this.combo;
      if (this.combo >= 25) {
        this.announceFeat('combo_legend');
      }
      saveProgression(this.progression);
    }
    const nextIdx = getComboTierIndex(this.combo);
    if (nextIdx > this.comboTierIndex) {
      this.comboTierIndex = nextIdx;
      const tier = COMBO_TIERS[nextIdx];
      this.audio.sfxComboTier(nextIdx);
      this.spawnFloatText(tier.label, this.px, this.py - 20, tier.accent);
    }
  }

  private resetCombo(): void {
    const broken = this.combo;
    this.combo = 0;
    this.comboTierIndex = 0;
    if (broken >= COMBO_BREAK_CUE_MIN) {
      this.audio.sfxComboBreak();
      this.spawnFloatText('BREAK!', this.px, this.py - 20, PALETTE_HEX.crimson);
    }
  }

  private damageEnemy(
    e: EnemyEntity,
    amount: number,
    kx: number,
    ky: number,
    textColor: string,
    isCrit = false,
    fromPlayerDirect = true
  ): boolean {
    // A single attack can land several hits (e.g. Thermal Shock, then the strike
    // itself), so never credit a kill for an enemy that is already dead.
    if (e.hp <= 0 || e.dyingTimer > 0) return false;
    if (fromPlayerDirect) amount = applyExecute(amount, e, this.stats.upgrades);
    amount = armouredDamage(e, amount);
    if (e.kind === 'cryptColossus') {
      kx *= 0.3;
      ky *= 0.3;
    }
    e.hp -= amount;
    e.flashTimer = isCrit ? 0.12 : 0.08;
    e.knockX += kx;
    e.knockY += ky;

    if (fromPlayerDirect) {
      this.incrementCombo(e.hp <= 0 ? 2 : 1);
    } else if (e.hp <= 0) {
      this.incrementCombo(1);
    }
    this.gainSpecial(e.hp <= 0, fromPlayerDirect);

    this.spawnFloatText(
      isCrit ? `${amount}!` : `${amount}`,
      e.x,
      e.y - (isCrit ? 10 : 8),
      textColor
    );
    const hitAngle = Math.atan2(e.y - this.py, e.x - this.px);
    this.spawnDirectionalSparks(
      e.x,
      e.y,
      hitAngle,
      isCrit ? 12 : 7,
      isCrit
        ? PALETTE_HEX.gold
        : e.kind === 'slime' || e.kind === 'miniSlime'
          ? PALETTE_HEX.slime
          : e.kind === 'bat'
            ? PALETTE_HEX.violet
            : PALETTE_HEX.gold
    );

    if (
      e.kind === 'boss' &&
      e.hp > 0 &&
      e.hp <= e.maxHp * 0.5 &&
      !this.bossHalfSpokenIds.has(e.id)
    ) {
      this.bossHalfSpokenIds.add(e.id);
      const bKind = e.bossKind ?? 'crypt_knight';
      const bDef = getBossDef(bKind);
      this.showStoryBanner(
        'boss_mid',
        'boss',
        bDef.name,
        BOSS_STORY[bKind].halfHp,
        bDef.accent,
        2.8,
        { kind: 'boss', entityId: e.id, fallbackX: e.x, fallbackY: e.y }
      );
    }

    if (
      e.kind === 'boss' &&
      !e.bossMidDropDone &&
      e.hp > 0 &&
      e.hp <= e.maxHp * 0.55
    ) {
      e.bossMidDropDone = true;
      const midDrop = rollPowerUpDrop('boss', this.countFloorPowerUps());
      if (midDrop) {
        this.spawnPowerUpPickup(midDrop, e.x, e.y + 8);
      }
    }

    if (e.hp <= 0) {
      e.hp = 0;
      e.dyingTimer = e.kind === 'boss' ? 0.72 : 0.28;
      this.audio.sfxEnemyPop();
      this.onEnemyKilled(e);
      if (e.kind === 'boss') {
        this.buzz('heavy');
        this.syncMusicState();
      }
      return true;
    }

    if (isCrit) {
      if (fromPlayerDirect) this.buzz('tap');
      this.audio.sfxCrit();
    } else {
      this.audio.sfxHit();
    }
    return false;
  }

  private onEnemyKilled(e: EnemyEntity): void {
    this.stats.kills += 1;
    this.progression.totalKills += 1;
    if (this.progression.totalKills === 1) {
      this.announceFeat('first_blood');
    } else if (this.progression.totalKills >= 100) {
      this.announceFeat('slayer_100');
    }
    if (e.kind === 'boss') {
      const bKind = e.bossKind ?? 'crypt_knight';
      const bDef = getBossDef(bKind);
      this.showStoryBanner(
        'boss_defeat',
        'boss',
        bDef.name,
        BOSS_STORY[bKind].defeat,
        bDef.accent,
        2.8,
        { kind: 'boss', fallbackX: e.x, fallbackY: e.y }
      );
      if (e.bossKind === 'ember_tyrant') {
        this.tyrantSlain = true;
        this.tyrantJustSlain = true;
      }
      this.recordBossDefeat(bKind, e.x, e.y);
    }
    const modScoreMult = RUN_MODIFIER_DEFS[this.selectedModifier].scoreMult * this.getRunRules().scoreMult;
    this.stats.score += Math.round(applyComboScoreBonus(e.score, this.combo) * modScoreMult);
    this.raiseSoloRecords();

    // Vampiric Blade healing check
    const derived = computeDerivedCombat(
      this.stats.upgrades,
      this.selectedClass,
      this.activePowerUp?.id ?? null,
      this.activeCurses,
      this.selectedModifier,
      relicDamageMult(this.relics, this.stats, this.stats.coins),
      this.selectedWeapon
    );
    if (derived.vampEveryKills > 0) {
      this.vampKillCounter += 1;
      if (this.vampKillCounter >= derived.vampEveryKills) {
        this.vampKillCounter = 0;
        if (this.stats.hp < this.stats.maxHp) {
          this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 1);
          this.spawnFloatText('+1HP', this.px, this.py - 12, PALETTE_HEX.slime);
        }
      }
    }

    if (e.kind === 'gravebinder') {
      for (const risen of [...this.enemies]) {
        if (risen.risenBy === e.id) this.damageEnemy(risen, risen.maxHp, 0, 0, PALETTE_HEX.bone, false, false);
      }
    }

    if (this.relics.includes('bomb_heart')) {
      this.playRelicFx({ relicId: 'bomb_heart', x: e.x, y: e.y, radius: BOMB_HEART_RADIUS });
      const blast = bombHeartDamage(derived.heroDamage);
      for (const other of this.enemies) {
        if (other === e || Math.hypot(other.x - e.x, other.y - e.y) > BOMB_HEART_RADIUS + other.radius) {
          continue;
        }
        this.damageEnemy(other, blast, 0, 0, PALETTE_HEX.ember, false, false);
      }
    }

    if (e.slowTimer > 0 && derived.frostNovaLevel > 0) {
      this.burstRings.push({
        x: e.x,
        y: e.y,
        maxRadius: derived.frostNovaRadius,
        timer: 0.26,
        duration: 0.26,
        outerColor: PALETTE_HEX.cyan,
        innerColor: '#9cecff',
      });
      this.spawnBurst(e.x, e.y, 12, '#9cecff', 52, 2);
      this.audio.sfxFrostNova();
      for (const other of this.enemies) {
        if (other.id === e.id || other.dyingTimer > 0) continue;
        if (Math.hypot(other.x - e.x, other.y - e.y) <= derived.frostNovaRadius + other.radius) {
          other.slowTimer = Math.max(other.slowTimer, 2.2);
          other.slowFactor = Math.min(other.slowFactor, 0.55);
          this.damageEnemy(other, derived.frostNovaDamage, 0, 0, '#9cecff');
        }
      }
    }

    const burstColor =
      e.kind === 'slime' || e.kind === 'miniSlime'
        ? PALETTE_HEX.slime
        : e.kind === 'skeleton'
          ? PALETTE_HEX.bone
          : e.kind === 'bat'
            ? PALETTE_HEX.violet
            : PALETTE_HEX.ember;

    this.spawnBurst(e.x, e.y, e.kind === 'boss' ? 28 : 14, burstColor, e.kind === 'boss' ? 95 : 65);

    // Slime split mechanic in Wave 2+ (elites split into 3!)
    if (shouldSlimeSplit(e.kind, this.wave)) {
      const splitCount = e.isElite ? 3 : 2;
      for (let s = 0; s < splitCount; s++) {
        const ox = (s - (splitCount - 1) / 2) * 8;
        this.spawnEnemy('miniSlime', e.x + ox, e.y);
      }
    }

    // Drop XP gems & coins (bonus loot for elites & champions)
    const gemCount = e.kind === 'boss' ? 6 : e.isChampion ? 4 : e.isElite ? 2 : 1;
    const gemVal = Math.max(1, Math.round(e.xp / gemCount));
    for (let i = 0; i < gemCount; i++) {
      this.spawnPickup('xp', e.x, e.y, gemVal);
    }

    const coinCount =
      e.kind === 'boss'
        ? 6
        : e.isChampion
          ? 4
          : e.isElite
            ? 3
            : Math.random() < (e.kind === 'miniSlime' ? 0.3 : 0.55)
              ? 1
              : 0;
    const coinVal = Math.max(1, Math.round(e.coins / Math.max(1, coinCount)));
    for (let i = 0; i < coinCount; i++) {
      this.spawnPickup('coin', e.x, e.y, coinVal);
    }

    if (e.kind === 'volatile' && !e.detonated && (e.fuseTimer ?? 0) > 0) {
      this.detonateSoloVolatile(e);
    }

    const heartChance = e.isChampion ? 0.8 : e.isElite ? 0.45 : 0.14;
    if (
      this.selectedModifier !== 'no_hearts' &&
      (e.kind === 'boss' || (Math.random() < heartChance && this.stats.hp < this.stats.maxHp))
    ) {
      this.spawnPickup('heart', e.x, e.y, 2);
    }

    const powerSource =
      e.kind === 'boss'
        ? 'boss'
        : e.isChampion
          ? 'champion'
          : e.isElite
            ? 'elite'
            : null;
    if (powerSource) {
      const powerDrop = rollPowerUpDrop(powerSource, this.countFloorPowerUps());
      if (powerDrop) {
        this.spawnPowerUpPickup(powerDrop, e.x, e.y);
      }
    }

    this.emitHud();
  }

  private countFloorPowerUps(): number {
    let count = 0;
    for (const pk of this.pickups) {
      if (pk.kind === 'powerup') count += 1;
    }
    return count;
  }

  private spawnPowerUpPickup(powerUpId: PowerUpId, x: number, y: number): void {
    const angle = Math.random() * Math.PI * 2;
    const speed = 30 + Math.random() * 24;
    this.pickups.push({
      kind: 'powerup',
      powerUpId,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      value: 1,
      life: POWERUP_TTL_SECONDS,
      phase: Math.random() * Math.PI * 2,
    });
  }

  private spawnPickup(kind: 'coin' | 'xp' | 'heart', x: number, y: number, value: number): void {
    if (kind === 'heart') {
      const { heartMult } = this.getRunRules();
      // Big hearts are rewards, so only a curse takes those away
      if (heartMult === 0 || (value <= 2 && Math.random() >= heartMult)) return;
    }
    const angle = Math.random() * Math.PI * 2;
    const speed = 26 + Math.random() * 28;
    this.pickups.push({
      kind,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      value,
      life: 16,
      phase: Math.random() * Math.PI * 2,
    });
  }

  /** `by` is remembered for the diary: "Slain by a Gloom Bat". */
  private damagePlayer(amount: number, fromX: number, fromY: number, by?: string): void {
    if (this.defeatActive || this.invulnTimer > 0 || this.mode !== 'playing') return;
    this.lastHitBy = by ?? null;

    amount = getHitDamage(amount, this.selectedModifier, this.wave);
    this.waveTookDamage = true;
    if (this.stats.hp <= amount && spendHourglass(this.relics)) {
      this.stats.hp = Math.min(this.stats.maxHp, HOURGLASS_HP);
      this.invulnTimer = HOURGLASS_INVULN_SECONDS;
      this.pFlashTimer = 0.18;
      this.hitstopTimer = 0.12;
      this.playRelicFx({ relicId: 'cracked_hourglass', x: this.px, y: this.py, radius: 60 });
      this.saveCurrentSoloCheckpoint();
      this.emitHud();
      return;
    }
    this.stats.hp = Math.max(0, this.stats.hp - amount);
    this.pFlashTimer = 0.18;
    this.invulnTimer = getHitInvulnSeconds(this.selectedModifier) * this.getRunRules().hitInvulnMult;
    this.hitstopTimer = 0.045;
    this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.55);

    const dir = normalizeVector(this.px - fromX, this.py - fromY);
    this.knockX = dir.x * 135;
    this.knockY = dir.y * 135;

    if (this.comboGuardCharges > 0 && this.combo > 0) {
      this.comboGuardCharges -= 1;
      this.burstRings.push({
        x: this.px,
        y: this.py,
        maxRadius: 20,
        timer: 0.26,
        duration: 0.26,
        outerColor: PALETTE_HEX.gold,
        innerColor: PALETTE_HEX.cyan,
      });
      this.spawnFloatText('GUARDED!', this.px, this.py - 14, PALETTE_HEX.gold);
      this.audio.sfxComboGuard();
    } else {
      this.resetCombo();
    }
    this.audio.sfxHurt();
    this.buzz('hurt');
    this.triggerThorns();
    if (this.relics.includes('martyrs_bell') && this.stats.hp > 0) {
      this.playRelicFx({ relicId: 'martyrs_bell', x: this.px, y: this.py });
      if (addCharge(this.special, BELL_CHARGE)) this.onSpecialReady();
    }
    this.spawnBurst(this.px, this.py, 12, PALETTE_HEX.crimson, 65);
    this.spawnFloatText(`-${amount}`, this.px, this.py - 10, PALETTE_HEX.crimson);

    if (this.stats.hp <= 0) {
      this.hitstopTimer = 0.14;
      this.buzz('heavy');
      this.beginDefeatSequence(true);
      return;
    }

    this.emitHud();
  }

  private updateTraps(dt: number): void {
    const spikeElapsed = Math.max(0, this.elapsedTime - this.layoutStartTime);
    for (let i = 0; i < this.spikes.length; i++) {
      const trap = this.spikes[i];
      const state = isSpikePhaseDangerous(spikeElapsed + trap.phaseOffset);
      if (state === 'on') {
        if (!this.trapSoundTriggered[i]) {
          this.trapSoundTriggered[i] = true;
          this.spawnBurst(trap.x + 8, trap.y + 8, 3, PALETTE_HEX.steel, 24);
        }
        if (
          this.px > trap.x + 1 &&
          this.px < trap.x + 15 &&
          this.py > trap.y + 1 &&
          this.py < trap.y + 15 &&
          !this.relics.includes('iron_soles')
        ) {
          this.damagePlayer(1, trap.x + 8, trap.y + 8, 'spikes');
        }
        if (this.relics.includes('iron_soles')) {
          for (const e of this.enemies) {
            if (!isStabbed(e, trap)) continue;
            e.spikeTimer = SPIKE_STAB_SECONDS;
            this.damageEnemy(e, spikeStabDamage(this.wave), 0, 0, PALETTE_HEX.steel, false, false);
          }
        }
      } else {
        this.trapSoundTriggered[i] = false;
      }
      void dt;
    }
  }

  private updateLava(dt: number): void {
    // Periodic mid-wave eruptions that crack open with a clear telegraph before turning molten
    // Surprise rooms stay calm until their fight starts
    if (!this.surprise || this.surprise.phase === 'fight') this.lavaEruptTimer -= dt;
    if (this.lavaEruptTimer <= 0) {
      this.lavaEruptTimer = 6.0 + Math.random() * 2.0;
      const spot = findRandomLavaEruptionSpot(
        [{ x: this.px, y: this.py }],
        this.pillars,
        this.spikes,
        this.props,
        this.lava,
        Math.random,
        this.roomShape
      );
      if (spot) {
        this.lava.push({
          id: this.nextId++,
          x: spot.x,
          y: spot.y,
          phase: 'telegraph',
          timer: LAVA_TELEGRAPH_SECONDS,
          permanent: false,
          phaseOffset: Math.random() * Math.PI * 2,
        });
        this.spawnBurst(spot.x + 8, spot.y + 8, 7, PALETTE_HEX.ember, 28);
        this.audio.sfxLavaCrack();
      }
    }

    const tick = tickLavaPools(this.lava, dt);
    this.lava = tick.next;
    for (const pool of tick.erupted) {
      this.spawnBurst(pool.x + 8, pool.y + 8, 14, PALETTE_HEX.gold, 56);
      this.spawnBurst(pool.x + 8, pool.y + 8, 8, PALETTE_HEX.ember, 42);
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.22);
      this.audio.sfxLavaErupt();
    }
    for (const pool of tick.cooled) {
      this.spawnBurst(pool.x + 8, pool.y + 8, 8, PALETTE_HEX.steel, 22);
    }

    // Subtle rising pixel embers from active lava pools
    this.lavaEmberTimer -= dt;
    if (this.lavaEmberTimer <= 0) {
      this.lavaEmberTimer = 0.24;
      this.spawnLavaEmbers(this.lava);
    }

    // Player lava check (dashing skips lava burn damage)
    if (this.lavaDashSparkTimer > 0) {
      this.lavaDashSparkTimer = Math.max(0, this.lavaDashSparkTimer - dt);
    }
    for (const pool of this.lava) {
      if (!isPointInLavaPool(this.px, this.py, pool)) continue;
      if (this.dashTimer > 0) {
        if (this.lavaDashSparkTimer <= 0) {
          this.lavaDashSparkTimer = 0.08;
          this.spawnBurst(this.px, this.py + 3, 4, PALETTE_HEX.gold, 34);
          this.audio.sfxLavaSizzle();
        }
      } else if (this.relics.includes('toad_gullet')) {
        if (canHeal(this.stats, this.selectedModifier) && !this.doorsOpen) {
          this.stats.hp += 1;
          this.lava = this.lava.filter((l) => l !== pool);
          this.playRelicFx({ relicId: 'toad_gullet', x: this.px, y: this.py });
          this.emitHud();
        }
      } else {
        const hpBefore = this.stats.hp;
        this.damagePlayer(1, pool.x + 8, pool.y + 8, 'lava');
        if (this.stats.hp < hpBefore) {
          this.spawnBurst(this.px, this.py + 2, 8, PALETTE_HEX.ember, 44);
          this.audio.sfxLavaSizzle();
        }
      }
      break;
    }

    // Most ground enemies take periodic burn ticks
    const burnDamage = getLavaEnemyBurnDamage(this.wave);
    for (const e of this.enemies) {
      if (e.dyingTimer > 0 || isLavaProof(e.kind)) continue;
      if (e.lavaBurnTimer > 0) {
        e.lavaBurnTimer = Math.max(0, e.lavaBurnTimer - dt);
      }
      if (e.lavaBurnTimer > 0) continue;
      for (const pool of this.lava) {
        if (isPointInLavaPool(e.x, e.y, pool)) {
          e.lavaBurnTimer = 0.45;
          this.damageEnemy(e, burnDamage, 0, 0, PALETTE_HEX.ember, false, false);
          break;
        }
      }
    }
  }

  private updateFlames(dt: number): void {
    for (let i = this.flames.length - 1; i >= 0; i--) {
      const f = this.flames[i];
      f.life -= dt;
      f.tickTimer -= dt;
      if (f.life <= 0) {
        this.flames.splice(i, 1);
        continue;
      }
      if (f.tickTimer <= 0) {
        f.tickTimer = 0.25;
        for (const e of this.enemies) {
          if (e.dyingTimer > 0) continue;
          if (Math.hypot(e.x - f.x, e.y - f.y) < e.radius + 9) {
            if (e.burnTimer > 0) {
              const burst = computeWildfireDamage(f.damage, this.wave);
              this.spawnBurst(e.x, e.y, 8, '#fff3b0', 46, 2);
              this.spawnFloatText('FLARE!', e.x, e.y - 10, PALETTE_HEX.gold);
              this.audio.sfxWildfire();
              this.damageEnemy(e, burst, 0, 0, '#fff3b0', false, false);
            } else {
              this.damageEnemy(e, f.damage, 0, 0, PALETTE_HEX.ember, false, false);
            }
          }
        }
      }
    }
  }

  private updateEmberTyrant(e: EnemyEntity, target: Vec2, dt: number): Vec2 {
    // Too heavy to shove around
    e.knockX = 0;
    e.knockY = 0;
    const step = stepEmberTyrant(e, target, dt);
    for (const act of step.actions) {
      if (act.type === 'slam') {
        this.shockwaves.push({
          x: e.x,
          y: e.y + 4,
          radius: 8,
          maxRadius: act.maxRadius,
          life: 0.5,
          duration: 0.5,
          hitPlayer: false,
        });
        this.audio.sfxBossSlam();
        this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.65);
      } else if (act.type === 'shots') {
        for (const angle of act.angles) {
          this.projectiles.push({
            x: e.x + Math.cos(angle) * 12,
            y: e.y + Math.sin(angle) * 12,
            vx: Math.cos(angle) * act.speed,
            vy: Math.sin(angle) * act.speed,
            life: 3,
            damage: 1,
            angle,
            owner: 'enemy',
            by: nameFoe(e),
            style: 'fireball',
            pierce: 0,
            knockSpeed: 0,
            hitEnemyIds: new Set(),
          });
        }
        this.audio.sfxFireball();
      } else if (act.type === 'lava') {
        for (const spot of [target]) {
          const pools = createCinderPools(
            { x: e.x, y: e.y - 8, isElite: true },
            spot,
            this.roomShape,
            this.getSolidObstacles(),
            this.lava,
            () => this.nextId++
          );
          this.lava.push(...pools);
        }
        this.audio.sfxFireball();
      } else if (act.type === 'hit') {
        if (Math.hypot(this.px - act.x, this.py - act.y) < act.radius) {
          this.damagePlayer(act.damage, e.x, e.y, nameFoe(e));
        }
        this.playFoeFx({ fx: act.fx, x: act.x, y: act.y, radius: act.radius });
      } else if (act.type === 'fx') {
        this.playFoeFx({ fx: act.fx, x: e.x, y: e.y });
      } else {
        act.kinds.forEach((kind, i) => {
          const x = e.x + (i === 0 ? -30 : 30);
          this.spawnEnemy(kind, x, e.y);
        });
        this.audio.sfxSummon();
      }
    }
    return { x: step.moveX, y: step.moveY };
  }

  private updateRelics(dt: number): void {
    this.decoyCooldown = Math.max(0, this.decoyCooldown - dt);
    if (this.decoy && (this.decoy.life -= dt) <= 0) this.decoy = undefined;
  }

  private updateEnemies(dt: number): void {
    const obstacles = this.getSolidObstacles();
    const flyingObstacles = this.getFlyingObstacles();
    this.attackTokenCount = this.enemies.filter(
      (e) => e.dyingTimer <= 0 && (e.state === 'telegraph' || e.state === 'attack')
    ).length;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.spawnAnimTimer && e.spawnAnimTimer > 0) {
        e.spawnAnimTimer = Math.max(0, e.spawnAnimTimer - dt);
        continue;
      }
      if (e.dyingTimer > 0) {
        e.dyingTimer -= dt;
        e.x += e.knockX * dt;
        e.y += e.knockY * dt;
        e.knockX *= Math.pow(0.004, dt);
        e.knockY *= Math.pow(0.004, dt);
        if (e.kind === 'boss' && Math.random() < dt * 26) {
          this.spawnBurst(e.x + (Math.random() - 0.5) * 16, e.y + (Math.random() - 0.5) * 14, 2, PALETTE_HEX.ember, 36);
        }
        if (e.dyingTimer <= 0) {
          if (e.kind === 'boss') {
            this.spawnBurst(e.x, e.y, 26, PALETTE_HEX.gold, 80, 2);
          }
          this.enemies.splice(i, 1);
        }
        continue;
      }

      if (e.burnTimer > 0) {
        e.burnTimer = Math.max(0, e.burnTimer - dt);
        e.burnTickTimer -= dt;
        if (Math.random() < dt * 8) {
          this.spawnBurst(e.x + (Math.random() - 0.5) * 8, e.y - 2, 1, PALETTE_HEX.ember, 18);
        }
        if (e.burnTickTimer <= 0) {
          e.burnTickTimer = ENEMY_BURN_TICK_INTERVAL;
          const killed = this.damageEnemy(e, e.burnTickDamage, 0, 0, PALETTE_HEX.ember, false, false);
          if (killed) continue;
        }
        if (e.burnTimer <= 0) e.burnTickDamage = 0;
      }

      if (e.slowTimer > 0) {
        e.slowTimer = Math.max(0, e.slowTimer - dt);
        if (Math.random() < dt * 6) {
          this.spawnBurst(e.x + (Math.random() - 0.5) * 8, e.y - 1, 1, PALETTE_HEX.cyan, 14);
        }
        if (e.slowTimer <= 0) e.slowFactor = 1;
      }

      // Enemies go after a decoy while there is one
      const aimAt: Vec2 = this.decoy ?? { x: this.px, y: this.py };
      const toP = normalizeVector(aimAt.x - e.x, aimAt.y - e.y);
      const distP = Math.hypot(aimAt.x - e.x, aimAt.y - e.y);
      e.facingLeft = aimAt.x < e.x;
      e.cooldown = Math.max(0, e.cooldown - dt);
      e.spikeTimer = Math.max(0, (e.spikeTimer ?? 0) - dt);
      e.wardTimer = Math.max(0, (e.wardTimer ?? 0) - dt);
      e.swingTimer = Math.max(0, (e.swingTimer ?? 0) - dt);

      let moveX = 0;
      let moveY = 0;

      if (e.kind === 'slime' || e.kind === 'miniSlime') {
        e.hopPhase += dt * (e.kind === 'miniSlime' ? 8.5 : 6.0);
        const hopBurst = Math.sin(e.hopPhase) > 0.15 ? 1.45 : 0.45;
        moveX = toP.x * e.speed * hopBurst;
        moveY = toP.y * e.speed * hopBurst;
      } else if (e.kind === 'bat') {
        if (e.state === 'idle') {
          // Orbit / weave diagonally
          const perpX = -toP.y;
          const perpY = toP.x;
          moveX = (toP.x * 0.45 + perpX * 0.85) * e.speed;
          moveY = (toP.y * 0.45 + perpY * 0.85) * e.speed;
          if (e.cooldown <= 0 && distP < 120 && this.attackTokenCount < 3) {
            e.state = 'telegraph';
            e.stateTimer = 0.36;
            e.aimX = toP.x;
            e.aimY = toP.y;
            e.flashTimer = 0.12;
            this.attackTokenCount += 1;
          }
        } else if (e.state === 'telegraph') {
          e.stateTimer -= dt;
          moveX = -e.aimX * 14;
          moveY = -e.aimY * 14;
          if (e.stateTimer <= 0) {
            e.state = 'attack';
            e.stateTimer = 0.42;
            e.aimX = toP.x;
            e.aimY = toP.y;
            if (e.isElite) {
              const boltAngle = Math.atan2(toP.y, toP.x);
              this.projectiles.push({
                x: e.x + toP.x * 5,
                y: e.y + toP.y * 5,
                vx: Math.cos(boltAngle) * 116,
                vy: Math.sin(boltAngle) * 116,
                life: 1.9,
                damage: e.isChampion ? 2 : 1,
                angle: boltAngle,
                owner: 'enemy',
                by: nameFoe(e),
                style: 'soul',
                pierce: 0,
                knockSpeed: 0,
                hitEnemyIds: new Set(),
              });
              this.audio.sfxCastBolt();
            }
          }
        } else if (e.state === 'attack') {
          e.stateTimer -= dt;
          moveX = e.aimX * e.speed * (e.isElite ? 2.45 : 2.15);
          moveY = e.aimY * e.speed * (e.isElite ? 2.45 : 2.15);
          if (e.stateTimer <= 0) {
            e.state = 'idle';
            e.cooldown = (e.isElite ? 0.85 : 1.2) + Math.random() * 0.5;
          }
        }
      } else if (e.kind === 'shieldbearer') {
        const desiredAngle = Math.atan2(aimAt.y - e.y, aimAt.x - e.x);
        const curAngle = e.shieldAngle ?? desiredAngle;
        let diff = desiredAngle - curAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const maxTurn = 2.0 * dt;
        e.shieldAngle = curAngle + Math.max(-maxTurn, Math.min(maxTurn, diff));
        moveX = toP.x * e.speed;
        moveY = toP.y * e.speed;
      } else if (e.kind === 'volatile') {
        if ((e.fuseTimer ?? 0) > 0) {
          e.fuseTimer = (e.fuseTimer ?? 0) + dt;
          moveX = 0;
          moveY = 0;
          if (e.fuseTimer >= VOLATILE_FUSE_SECONDS) {
            this.detonateSoloVolatile(e);
            continue;
          }
        } else {
          e.hopPhase += dt * 7.5;
          moveX = toP.x * e.speed * (Math.sin(e.hopPhase) > 0 ? 1.25 : 0.72);
          moveY = toP.y * e.speed * (Math.sin(e.hopPhase) > 0 ? 1.25 : 0.72);
          if (distP <= VOLATILE_TRIGGER_RADIUS) {
            e.fuseTimer = 0.01;
            e.flashTimer = 0.14;
          }
        }
      } else if (e.kind === 'cinderToad') {
        const target = aimAt;
        const step = stepCinderToad(e, target, dt, this.attackTokenCount < 3);
        moveX = step.moveX;
        moveY = step.moveY;
        if (step.startedAttack) this.attackTokenCount += 1;
        if (step.spit) {
          const pools = createCinderPools(
            e,
            target,
            this.roomShape,
            obstacles,
            this.lava,
            () => this.nextId++
          );
          this.lava.push(...pools);
          if (pools.length > 0) this.audio.sfxFireball();
          this.spawnBurst(e.x, e.y - 6, 6, PALETTE_HEX.gold, 34);
        }
      } else if (isDeepFoe(e.kind)) {
        const hero: Vec2 = { x: this.px, y: this.py };
        const step = stepDeepFoe(
          e,
          aimAt,
          flyingObstacles,
          this.enemies.length + this.pendingSpawns.length,
          dt,
          this.attackTokenCount < 3
        );
        moveX = step.moveX;
        moveY = step.moveY;
        if (step.startedAttack) this.attackTokenCount += 1;
        const act = step.action;
        if (act?.type === 'raise') {
          for (const spot of act.spots) {
            this.spawnEnemy('skeleton', spot.x, spot.y);
            // The raised dead are frail and worth nothing, so a binder cannot be farmed
            const risen = this.enemies[this.enemies.length - 1];
            risen.maxHp = Math.max(1, Math.round(risen.maxHp * 0.5));
            Object.assign(risen, { hp: risen.maxHp, xp: 0, coins: 0, score: 0, risenBy: e.id });
            this.playFoeFx({ fx: 'raise', x: spot.x, y: spot.y });
          }
        } else if (act?.type === 'stomp') {
          if (Math.hypot(hero.x - e.x, hero.y - e.y) < act.radius) this.damagePlayer(e.damage + 1, e.x, e.y, nameFoe(e));
          this.playFoeFx({ fx: 'stomp', x: e.x, y: e.y, radius: act.radius });
        } else if (act?.type === 'beam') {
          if (isOnBeam(hero, e, act.to, WISP_BEAM_HALF_WIDTH + this.pRadius)) this.damagePlayer(e.damage, e.x, e.y, nameFoe(e));
          this.playFoeFx({ fx: 'beam', x: e.x, y: e.y, to: act.to });
        }
      } else if (e.kind === 'mirrorShade') {
        const step = stepMirror(e, aimAt, dt, this.attackTokenCount < 3);
        moveX = step.moveX;
        moveY = step.moveY;
        if (step.startedAttack) this.attackTokenCount += 1;
        const act = step.action;
        if (act?.type === 'cut') {
          if (isInMirrorCut(e, act, { x: this.px, y: this.py })) this.damagePlayer(e.damage, e.x, e.y, nameFoe(e));
          this.playFoeFx({ fx: 'mirror_cut', x: e.x, y: e.y, radius: act.radius, to: act.to });
        } else if (act?.type === 'quake') {
          if (Math.hypot(this.px - e.x, this.py - e.y) < act.radius) this.damagePlayer(e.damage + 1, e.x, e.y, nameFoe(e));
          this.playFoeFx({ fx: 'mirror_quake', x: e.x, y: e.y, radius: act.radius });
        } else if (act?.type === 'shots') {
          for (const angle of act.angles) {
            this.projectiles.push({
              x: e.x + Math.cos(angle) * 10,
              y: e.y + Math.sin(angle) * 10,
              vx: Math.cos(angle) * act.speed,
              vy: Math.sin(angle) * act.speed,
              life: 2.6,
              damage: 1,
              angle,
              owner: 'enemy',
              by: nameFoe(e),
              style: act.style,
              pierce: 0,
              knockSpeed: 0,
              hitEnemyIds: new Set(),
            });
          }
          if (act.style === 'arrow') this.audio.sfxArrow();
          else this.audio.sfxCastBolt();
        }
      } else if (e.kind === 'tombShade' || e.kind === 'sporecap' || e.kind === 'rimeRam') {
        const target = aimAt;
        const canAttack = this.attackTokenCount < 3;
        const step =
          e.kind === 'tombShade'
            ? stepTombShade(e, target, dt, canAttack)
            : e.kind === 'sporecap'
              ? stepSporecap(e, target, this.enemies, dt, canAttack)
              : stepRimeRam(e, target, dt, canAttack);
        moveX = step.moveX;
        moveY = step.moveY;
        if (step.startedAttack) this.attackTokenCount += 1;
        if (step.fx === 'strike' || step.fx === 'puff') {
          const radius = step.fx === 'puff' ? sporeRadius(e.isElite) : SHADE_STRIKE_RADIUS;
          const healed = step.fx === 'puff' ? healFromSpores(e, this.enemies) : [];
          const { x, y } = step.at ?? e;
          if (Math.hypot(this.px - x, this.py - y) < radius) this.damagePlayer(e.damage, e.x, e.y, nameFoe(e));
          this.playFoeFx({ fx: step.fx, x, y, radius, healed });
        } else if (step.fx) {
          this.playFoeFx({ fx: step.fx, x: e.x, y: e.y });
        }
      } else if (e.kind === 'skeleton') {
        if (e.state === 'idle') {
          if (distP < 64) {
            // Kite away
            moveX = -toP.x * e.speed;
            moveY = -toP.y * e.speed;
          } else if (distP > 118) {
            moveX = toP.x * e.speed;
            moveY = toP.y * e.speed;
          } else {
            // Strafe laterally
            moveX = -toP.y * e.speed * 0.6;
            moveY = toP.x * e.speed * 0.6;
          }

          if (e.cooldown <= 0 && distP < 155 && this.attackTokenCount < 3) {
            e.state = 'telegraph';
            e.stateTimer = 0.56;
            e.aimX = aimAt.x;
            e.aimY = aimAt.y;
            e.flashTimer = 0.16;
            this.attackTokenCount += 1;
          }
        } else if (e.state === 'telegraph') {
          e.stateTimer -= dt;
          // Track gently during first half of windup
          if (e.stateTimer > 0.24) {
            e.aimX = aimAt.x;
            e.aimY = aimAt.y;
          }
          if (e.stateTimer <= 0) {
            const shotDir = normalizeVector(e.aimX - e.x, e.aimY - e.y);
            const baseAngle = Math.atan2(shotDir.y, shotDir.x);
            const spreads = e.isElite ? [-0.24, 0, 0.24] : [0];
            const boneSpeed = e.isElite ? BONE_BOOMERANG_ELITE_SPEED : BONE_BOOMERANG_SPEED;
            const maxDist = e.isElite ? BONE_BOOMERANG_ELITE_MAX_DIST : BONE_BOOMERANG_MAX_DIST;
            for (const offset of spreads) {
              const ang = baseAngle + offset;
              const dirX = Math.cos(ang);
              const dirY = Math.sin(ang);
              this.projectiles.push({
                x: e.x + dirX * 6,
                y: e.y + dirY * 6,
                vx: dirX * boneSpeed,
                vy: dirY * boneSpeed,
                life: 3.8,
                damage: 1,
                angle: ang,
                owner: 'enemy',
                by: nameFoe(e),
                style: 'bone',
                pierce: 0,
                knockSpeed: 0,
                hitEnemyIds: new Set(),
                dist: 0,
                maxDist,
                boomerangPhase: 'out',
                ownerEnemyId: e.id,
                originX: e.x,
                originY: e.y,
                outboundDirX: dirX,
                outboundDirY: dirY,
                boneSpeed,
                hitPlayerThisPass: false,
              });
            }
            this.audio.sfxBoneThrow();
            e.state = 'recover';
            e.stateTimer = e.isElite ? 0.26 : 0.35;
            e.cooldown = (e.isElite ? 1.55 : 1.95) + Math.random() * 0.6;
          }
        } else if (e.state === 'recover') {
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) e.state = 'idle';
        }
      } else if (e.kind === 'boss') {
        const bk: BossKind = e.bossKind ?? 'crypt_knight';
        if (bk === 'ember_tyrant') {
          const move = this.updateEmberTyrant(e, aimAt, dt);
          moveX = move.x;
          moveY = move.y;
        } else if (bk === 'magma_golem') {
          if (e.state === 'idle') {
            moveX = toP.x * e.speed;
            moveY = toP.y * e.speed;
            if (e.cooldown <= 0) {
              e.state = 'telegraph';
              e.bossAction = Math.random() < 0.6 ? 'ring' : 'erupt';
              e.stateTimer = e.bossAction === 'ring' ? 0.72 : 0.62;
              e.aimX = aimAt.x;
              e.aimY = aimAt.y;
              e.flashTimer = 0.16;
            }
          } else if (e.state === 'telegraph') {
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) {
              if (e.bossAction === 'ring') {
                const count = 8;
                const baseAngle = Math.atan2(toP.y, toP.x);
                for (let k = 0; k < count; k++) {
                  const a = baseAngle + (Math.PI * 2 * k) / count;
                  this.projectiles.push({
                    x: e.x + Math.cos(a) * 10,
                    y: e.y + Math.sin(a) * 10,
                    vx: Math.cos(a) * 84,
                    vy: Math.sin(a) * 84,
                    life: 2.8,
                    damage: 1,
                    angle: a,
                    owner: 'enemy',
                    by: nameFoe(e),
                    style: 'fireball',
                    pierce: 0,
                    knockSpeed: 0,
                    hitEnemyIds: new Set(),
                  });
                }
                this.audio.sfxFireball();
                this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.3);
                e.cooldown = 2.05;
              } else {
                const spot = findRandomLavaEruptionSpot(
                  [{ x: this.px, y: this.py }],
                  this.pillars,
                  this.spikes,
                  this.props,
                  this.lava,
                  Math.random,
                  this.roomShape
                );
                if (spot) {
                  this.lava.push({
                    id: this.nextId++,
                    x: spot.x,
                    y: spot.y,
                    phase: 'telegraph',
                    timer: LAVA_TELEGRAPH_SECONDS,
                    permanent: false,
                    phaseOffset: Math.random() * Math.PI * 2,
                  });
                  this.spawnBurst(spot.x + 8, spot.y + 8, 9, PALETTE_HEX.ember, 34);
                  this.audio.sfxLavaCrack();
                }
                this.shockwaves.push({
                  x: e.x,
                  y: e.y + 4,
                  radius: 8,
                  maxRadius: 56,
                  life: 0.4,
                  duration: 0.4,
                  hitPlayer: false,
                });
                this.audio.sfxBossSlam();
                this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.55);
                e.cooldown = 2.25;
              }
              e.state = 'recover';
              e.stateTimer = 0.55;
            }
          } else if (e.state === 'recover') {
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) e.state = 'idle';
          }
        } else if (bk === 'frost_warden') {
          if (e.state === 'idle') {
            moveX = toP.x * e.speed * 0.88;
            moveY = toP.y * e.speed * 0.88;
            if (e.cooldown <= 0) {
              e.bossAction = Math.random() < 0.55 ? 'ring' : 'slam';
              e.state = 'telegraph';
              e.stateTimer = e.bossAction === 'ring' ? 0.68 : 0.72;
              e.aimX = aimAt.x;
              e.aimY = aimAt.y;
              e.flashTimer = 0.16;
            }
          } else if (e.state === 'telegraph') {
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) {
              if (e.bossAction === 'ring') {
                const count = 10;
                const baseAngle = Math.atan2(toP.y, toP.x);
                for (let k = 0; k < count; k++) {
                  const a = baseAngle + (Math.PI * 2 * k) / count;
                  this.projectiles.push({
                    x: e.x + Math.cos(a) * 10,
                    y: e.y + Math.sin(a) * 10,
                    vx: Math.cos(a) * 96,
                    vy: Math.sin(a) * 96,
                    life: 2.8,
                    damage: 1,
                    angle: a,
                    owner: 'enemy',
                    by: nameFoe(e),
                    style: 'bolt',
                    pierce: 0,
                    knockSpeed: 0,
                    hitEnemyIds: new Set(),
                  });
                }
                this.audio.sfxCastBolt();
                e.cooldown = 1.95;
              } else {
                this.shockwaves.push({
                  x: e.x,
                  y: e.y + 4,
                  radius: 8,
                  maxRadius: 68,
                  life: 0.45,
                  duration: 0.45,
                  hitPlayer: false,
                });
                this.burstRings.push({
                  x: e.x,
                  y: e.y,
                  maxRadius: 68,
                  timer: 0.4,
                  duration: 0.4,
                  outerColor: PALETTE_HEX.cyan,
                  innerColor: PALETTE_HEX.bone,
                });
                this.audio.sfxFrostNova();
                this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.5);
                e.cooldown = 2.15;
              }
              e.state = 'recover';
              e.stateTimer = 0.48;
            }
          } else if (e.state === 'recover') {
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) e.state = 'idle';
          }
        } else if (bk === 'briar_sovereign') {
          if (e.state === 'idle') {
            moveX = toP.x * e.speed * 0.95;
            moveY = toP.y * e.speed * 0.95;
            if (e.cooldown <= 0) {
              const aliveCount = this.enemies.filter((en) => en.dyingTimer <= 0).length;
              e.bossAction = aliveCount < 8 && Math.random() < 0.42 ? 'summon' : 'volley';
              e.state = 'telegraph';
              e.stateTimer = e.bossAction === 'summon' ? 0.68 : 0.58;
              e.aimX = toP.x;
              e.aimY = toP.y;
              e.flashTimer = 0.16;
            }
          } else if (e.state === 'telegraph') {
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) {
              if (e.bossAction === 'summon') {
                for (let s = 0; s < 2; s++) {
                  const angle = Math.atan2(toP.y, toP.x) + (s === 0 ? -0.95 : 0.95);
                  this.spawnEnemy(s === 0 ? 'volatile' : 'slime', e.x + Math.cos(angle) * 26, e.y + Math.sin(angle) * 26);
                }
                this.audio.sfxSummon();
                e.cooldown = 2.55;
              } else {
                const base = Math.atan2(toP.y, toP.x);
                const offsets = [-0.55, -0.28, 0, 0.28, 0.55];
                for (const off of offsets) {
                  const a = base + off;
                  this.projectiles.push({
                    x: e.x + Math.cos(a) * 10,
                    y: e.y + Math.sin(a) * 10,
                    vx: Math.cos(a) * 108,
                    vy: Math.sin(a) * 108,
                    life: 2.5,
                    damage: 1,
                    angle: a,
                    owner: 'enemy',
                    by: nameFoe(e),
                    style: 'arrow',
                    pierce: 0,
                    knockSpeed: 0,
                    hitEnemyIds: new Set(),
                  });
                }
                this.audio.sfxArrow();
                e.cooldown = 1.75;
              }
              e.state = 'recover';
              e.stateTimer = 0.42;
            }
          } else if (e.state === 'recover') {
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) e.state = 'idle';
          }
        } else if (bk === 'bone_lich') {
          if (e.state === 'idle') {
            if (distP < 68) {
              moveX = -toP.x * e.speed;
              moveY = -toP.y * e.speed;
            } else if (distP > 120) {
              moveX = toP.x * e.speed;
              moveY = toP.y * e.speed;
            } else {
              moveX = -toP.y * e.speed * 0.72;
              moveY = toP.x * e.speed * 0.72;
            }
            if (e.cooldown <= 0) {
              const aliveCount = this.enemies.filter((en) => en.dyingTimer <= 0).length;
              e.bossAction = aliveCount < 8 && Math.random() < 0.38 ? 'summon' : 'volley';
              e.state = 'telegraph';
              e.stateTimer = e.bossAction === 'summon' ? 0.75 : 0.6;
              e.aimX = toP.x;
              e.aimY = toP.y;
              e.flashTimer = 0.16;
            }
          } else if (e.state === 'telegraph') {
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) {
              if (e.bossAction === 'summon') {
                for (let s = 0; s < 2; s++) {
                  const angle = Math.atan2(toP.y, toP.x) + (s === 0 ? -0.9 : 0.9);
                  const sx = e.x + Math.cos(angle) * 26;
                  const sy = e.y + Math.sin(angle) * 26;
                  this.spawnEnemy(s === 0 ? 'skeleton' : 'bat', sx, sy);
                }
                this.audio.sfxSummon();
                e.cooldown = 2.6;
              } else {
                const base = Math.atan2(toP.y, toP.x);
                const offsets = [-0.42, -0.21, 0, 0.21, 0.42];
                for (const off of offsets) {
                  const a = base + off;
                  this.projectiles.push({
                    x: e.x + Math.cos(a) * 8,
                    y: e.y + Math.sin(a) * 8,
                    vx: Math.cos(a) * 98,
                    vy: Math.sin(a) * 98,
                    life: 2.8,
                    damage: 1,
                    angle: a,
                    owner: 'enemy',
                    by: nameFoe(e),
                    style: 'soul',
                    pierce: 0,
                    knockSpeed: 0,
                    hitEnemyIds: new Set(),
                  });
                }
                this.audio.sfxCastBolt();
                e.cooldown = 1.95;
              }
              e.state = 'recover';
              e.stateTimer = 0.45;
            }
          } else if (e.state === 'recover') {
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) e.state = 'idle';
          }
        } else {
          // Default: Crypt Knight
          if (e.state === 'idle') {
            moveX = toP.x * e.speed;
            moveY = toP.y * e.speed;
            if (e.cooldown <= 0) {
              if (distP < 58 && Math.random() < 0.65) {
                e.state = 'telegraph';
                e.bossAction = 'slam';
                e.stateTimer = 0.68;
                e.aimX = 0; // 0 = ground slam
                e.aimY = 0;
              } else {
                e.state = 'telegraph';
                e.bossAction = 'charge';
                e.stateTimer = 0.55;
                e.aimX = toP.x;
                e.aimY = toP.y;
              }
              e.flashTimer = 0.14;
            }
          } else if (e.state === 'telegraph') {
            e.stateTimer -= dt;
            if (e.aimX !== 0 || e.aimY !== 0) {
              e.aimX = toP.x;
              e.aimY = toP.y;
            }
            if (e.stateTimer <= 0) {
              if (e.aimX === 0 && e.aimY === 0) {
                // Ground-slam shockwave!
                this.shockwaves.push({
                  x: e.x,
                  y: e.y + 4,
                  radius: 8,
                  maxRadius: 72,
                  life: 0.45,
                  duration: 0.45,
                  hitPlayer: false,
                });
                this.audio.sfxBossSlam();
                this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.68);
                this.spawnBurst(e.x, e.y + 6, 18, PALETTE_HEX.gold, 80);
                e.state = 'recover';
                e.stateTimer = 0.55;
                e.cooldown = 1.9;
              } else {
                // Armored dash
                e.state = 'attack';
                e.stateTimer = 0.42;
                this.audio.sfxDash();
              }
            }
          } else if (e.state === 'attack') {
            e.stateTimer -= dt;
            moveX = e.aimX * 124;
            moveY = e.aimY * 124;
            if (Math.random() < 0.5) {
              this.spawnBurst(e.x, e.y + 6, 1, PALETTE_HEX.ember, 20);
            }
            if (e.stateTimer <= 0) {
              e.state = 'recover';
              e.stateTimer = 0.4;
              e.cooldown = 1.45;
            }
          } else if (e.state === 'recover') {
            e.stateTimer -= dt;
            if (e.stateTimer <= 0) e.state = 'idle';
          }
        }
      }

      // Soft separation from other enemies
      for (let j = 0; j < this.enemies.length; j++) {
        if (i === j) continue;
        const other = this.enemies[j];
        if (other.dyingTimer > 0) continue;
        const sx = e.x - other.x;
        const sy = e.y - other.y;
        const d = Math.hypot(sx, sy);
        const minD = e.radius + other.radius + 1;
        if (d > 0.001 && d < minD) {
          moveX += (sx / d) * 28;
          moveY += (sy / d) * 28;
        }
      }

      if (e.slowTimer > 0) {
        moveX *= e.slowFactor;
        moveY *= e.slowFactor;
      }
      const chill = winterCrownFactor(
        this.relics,
        Math.hypot(e.x - this.px, e.y - this.py),
        e.kind
      );
      moveX *= chill;
      moveY *= chill;
      moveX += e.knockX;
      moveY += e.knockY;
      e.knockX *= Math.pow(0.002, dt);
      e.knockY *= Math.pow(0.002, dt);

      const resolved = resolveWorldObstacles(
        e.x + moveX * dt,
        e.y + moveY * dt,
        e.radius,
        e.kind === 'bat' ? flyingObstacles : obstacles
      );
      e.x = resolved.x;
      e.y = resolved.y;

      // Contact damage against hero
      if (Math.hypot(e.x - this.px, e.y - this.py) < e.radius + this.pRadius) {
        if (e.kind === 'shieldbearer' && this.invulnTimer <= 0) e.swingTimer = SHIELDBEARER_SWING_SECONDS;
        this.damagePlayer(e.damage, e.x, e.y, nameFoe(e));
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      let arrowLanded = false;
      let boneCaught = false;
      if (pr.owner === 'player' && pr.style === 'arrow' && pr.maxDist && pr.maxDist > 0) {
        const res = stepArrowBallistics(
          {
            x: pr.x,
            y: pr.y,
            vx: pr.vx,
            vy: pr.vy,
            dist: pr.dist ?? 0,
            drop: pr.drop ?? 0,
            dropVy: pr.dropVy ?? 0,
            angle: pr.angle,
            dropStartDist: pr.dropStartDist ?? 64,
            maxDist: pr.maxDist,
          },
          dt
        );
        pr.x = res.x;
        pr.y = res.y;
        pr.vx = res.vx;
        pr.vy = res.vy;
        pr.dist = res.dist;
        pr.drop = res.drop;
        pr.dropVy = res.dropVy;
        pr.angle = res.angle;
        arrowLanded = res.landed;
      } else if (pr.style === 'bone' && pr.boomerangPhase) {
        const thrower =
          pr.ownerEnemyId !== undefined
            ? this.enemies.find((en) => en.id === pr.ownerEnemyId && en.dyingTimer <= 0)
            : undefined;
        const targetX = thrower ? thrower.x : (pr.originX ?? pr.x);
        const targetY = thrower ? thrower.y : (pr.originY ?? pr.y);
        const res = stepBoomerangBone(
          {
            x: pr.x,
            y: pr.y,
            vx: pr.vx,
            vy: pr.vy,
            outboundDirX: pr.outboundDirX ?? Math.cos(pr.angle),
            outboundDirY: pr.outboundDirY ?? Math.sin(pr.angle),
            baseSpeed: pr.boneSpeed ?? BONE_BOOMERANG_SPEED,
            dist: pr.dist ?? 0,
            maxDist: pr.maxDist ?? BONE_BOOMERANG_MAX_DIST,
            phase: pr.boomerangPhase,
            spinAngle: pr.angle,
          },
          targetX,
          targetY,
          dt
        );
        pr.x = res.x;
        pr.y = res.y;
        pr.vx = res.vx;
        pr.vy = res.vy;
        pr.dist = res.dist;
        pr.boomerangPhase = res.phase;
        pr.angle = res.spinAngle;
        if (res.turnedAround) {
          pr.hitPlayerThisPass = false;
          this.spawnBurst(pr.x, pr.y, 3, PALETTE_HEX.bone, 20);
        }
        boneCaught = res.caught;
        if (boneCaught && thrower) {
          this.audio.sfxBoneCatch();
        }
      } else {
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        if (pr.owner === 'player' && pr.style === 'bolt' && Math.random() < 0.35) {
          this.spawnBurst(pr.x, pr.y, 1, PALETTE_HEX.cyan, 14);
        } else if (pr.style === 'flame' && Math.random() < 0.4) {
          this.spawnBurst(pr.x, pr.y, 1, PALETTE_HEX.ember, 16);
        }
      }

      if (boneCaught) {
        this.spawnBurst(pr.x, pr.y, 3, PALETTE_HEX.bone, 22);
        this.projectiles.splice(i, 1);
        continue;
      }

      if (arrowLanded || pr.life <= 0) {
        this.spawnBurst(
          pr.x,
          pr.y + (pr.drop ?? 0),
          arrowLanded ? 3 : 4,
          pr.style === 'bolt' ? PALETTE_HEX.cyan : pr.style === 'flame' ? PALETTE_HEX.ember : PALETTE_HEX.bone,
          arrowLanded ? 18 : 28
        );
        this.projectiles.splice(i, 1);
        continue;
      }

      const outOfBounds =
        pr.x < ROOM_LEFT ||
        pr.x > ROOM_RIGHT ||
        pr.y < ROOM_TOP ||
        pr.y > ROOM_BOTTOM;
      if (outOfBounds) {
        if (pr.style === 'bone' && pr.boomerangPhase) {
          pr.x = Math.max(ROOM_LEFT, Math.min(ROOM_RIGHT, pr.x));
          pr.y = Math.max(ROOM_TOP, Math.min(ROOM_BOTTOM, pr.y));
          if (pr.boomerangPhase === 'out') {
            pr.boomerangPhase = 'return';
            pr.hitPlayerThisPass = false;
            this.spawnBurst(pr.x, pr.y, 3, PALETTE_HEX.bone, 22);
          }
        } else {
          this.spawnBurst(
            pr.x,
            pr.y + (pr.drop ?? 0),
            4,
            pr.style === 'bolt' ? PALETTE_HEX.cyan : PALETTE_HEX.bone,
            28
          );
          this.projectiles.splice(i, 1);
          continue;
        }
      }

      const reboundBone = () => {
        pr.x = Math.max(ROOM_LEFT, Math.min(ROOM_RIGHT, pr.x - pr.vx * dt));
        pr.y = Math.max(ROOM_TOP, Math.min(ROOM_BOTTOM, pr.y - pr.vy * dt));
        pr.boomerangPhase = 'return';
        pr.hitPlayerThisPass = false;
      };

      // Returning boomerang bones arc cleanly back to their thrower instead of vanishing on walls/props
      const checkSolidObstacles = !(pr.style === 'bone' && pr.boomerangPhase === 'return');
      if (checkSolidObstacles) {
        // Check solid cavern rock walls (projectiles fly freely over open chasms!)
        if (isPointInSolidRock(this.roomShape, pr.x, pr.y)) {
          this.spawnBurst(pr.x, pr.y, 4, PALETTE_HEX.steel, 30);
          if (pr.style === 'bone' && pr.boomerangPhase === 'out') {
            reboundBone();
          } else {
            this.projectiles.splice(i, 1);
            continue;
          }
        }

        // Check pillars & props
        if (!(pr.style === 'bone' && pr.boomerangPhase === 'return')) {
          let blocked = false;
          for (const pillar of this.pillars) {
            if (
              pr.x >= pillar.x &&
              pr.x <= pillar.x + pillar.w &&
              pr.y >= pillar.y &&
              pr.y <= pillar.y + pillar.h
            ) {
              blocked = true;
              break;
            }
          }
          if (blocked) {
            this.spawnBurst(pr.x, pr.y, 4, PALETTE_HEX.steel, 30);
            if (pr.style === 'bone' && pr.boomerangPhase === 'out') {
              reboundBone();
            } else {
              this.projectiles.splice(i, 1);
              continue;
            }
          }
        }

        if (!(pr.style === 'bone' && pr.boomerangPhase === 'return')) {
          let propHit = false;
          for (let j = this.props.length - 1; j >= 0; j--) {
            const prop = this.props[j];
            if (
              pr.x >= prop.x &&
              pr.x <= prop.x + prop.w &&
              pr.y >= prop.y &&
              pr.y <= prop.y + prop.h
            ) {
              prop.hp -= 1;
              if (prop.hp <= 0) this.breakProp(prop, j);
              if (pr.style === 'bone' && pr.boomerangPhase === 'out') {
                this.spawnBurst(pr.x, pr.y, 3, PALETTE_HEX.bone, 22);
                reboundBone();
              } else {
                this.projectiles.splice(i, 1);
                propHit = true;
              }
              break;
            }
          }
          if (propHit) continue;
        }
      }

      if (pr.owner === 'player') {
        const derived = computeDerivedCombat(
          this.stats.upgrades,
          this.selectedClass,
          this.activePowerUp?.id ?? null,
          this.activeCurses,
          this.selectedModifier,
          relicDamageMult(this.relics, this.stats, this.stats.coins),
      this.selectedWeapon
        );
        let consumed = false;
        let ricocheted = false;
        for (const e of this.enemies) {
          if (e.dyingTimer > 0 || pr.hitEnemyIds.has(e.id)) continue;
          if (Math.hypot(pr.x - e.x, pr.y - e.y) < e.radius + 4) {
            pr.hitEnemyIds.add(e.id);
            const kb = e.kind === 'boss' ? pr.knockSpeed * 0.3 : pr.knockSpeed;
            const len = Math.hypot(pr.vx, pr.vy) || 1;
            const hit = resolveAttackHit(
              { ...derived, slashDamage: pr.damage },
              this.wave,
              e.kind === 'boss'
            );
            if (hit.applyBurn) {
              if (e.slowTimer > 0) {
                this.triggerSoloThermalShock(e);
              }
              e.burnTimer = hit.burnDuration;
              e.burnTickDamage = Math.max(e.burnTickDamage, hit.burnTickDamage);
              if (e.burnTickTimer <= 0) e.burnTickTimer = ENEMY_BURN_TICK_INTERVAL;
            }
            if (hit.applyFrost) {
              if (e.burnTimer > 0) {
                this.triggerSoloThermalShock(e);
              }
              const wasChilled = e.slowTimer > 0;
              e.slowTimer = Math.max(e.slowTimer, hit.frostDuration);
              e.slowFactor = Math.min(e.slowFactor, hit.frostSlowFactor);
              if (!wasChilled) this.audio.sfxFrost();
            }
            const shieldBlocked =
              e.kind === 'shieldbearer' &&
              e.shieldAngle !== undefined &&
              isShieldBlockingHit(e.shieldAngle, e.x, e.y, pr.x, pr.y);
            const finalDmg = shieldBlocked
              ? Math.max(1, Math.round(hit.damage * SHIELDBEARER_BLOCK_MULT))
              : hit.damage;
            if (shieldBlocked) {
              this.spawnBurst(e.x, e.y, 5, PALETTE_HEX.steel, 42, 1);
              this.spawnFloatText('BLOCK', e.x, e.y - 12, PALETTE_HEX.steel);
            }
            const killed = this.damageEnemy(
              e,
              finalDmg,
              (pr.vx / len) * kb * (shieldBlocked ? 0.5 : 1),
              (pr.vy / len) * kb * (shieldBlocked ? 0.5 : 1),
              shieldBlocked
                ? PALETTE_HEX.steel
                : hit.isCrit || pr.finisher
                  ? PALETTE_HEX.gold
                  : derived.activePowerUp
                    ? derived.slashColor
                    : pr.style === 'bolt'
                      ? PALETTE_HEX.cyan
                      : pr.style === 'flame'
                        ? PALETTE_HEX.ember
                        : PALETTE_HEX.gold,
              !shieldBlocked && (hit.isCrit || Boolean(pr.finisher))
            );
            if (pr.finisher && pr.splashRadius && pr.splashRadius > 0) {
              this.burstRings.push({
                x: pr.x,
                y: pr.y,
                maxRadius: pr.splashRadius,
                timer: 0.24,
                duration: 0.24,
              });
              this.spawnBurst(pr.x, pr.y, 14, PALETTE_HEX.gold, 68, 2);
              this.spawnBurst(pr.x, pr.y, 10, PALETTE_HEX.cyan, 56, 1);
              const splashDmg = Math.max(
                1,
                Math.round(hit.damage * (pr.splashDamageRatio ?? 0.6))
              );
              for (const other of this.enemies) {
                if (other.id === e.id || other.dyingTimer > 0) continue;
                if (Math.hypot(other.x - pr.x, other.y - pr.y) <= pr.splashRadius + other.radius) {
                  const dir = normalizeVector(other.x - pr.x, other.y - pr.y);
                  this.damageEnemy(
                    other,
                    splashDmg,
                    dir.x * 55,
                    dir.y * 55,
                    PALETTE_HEX.gold,
                    false
                  );
                }
              }
            }
            if (derived.lightningLevel > 0) {
              this.triggerChainLightning(e, derived.lightningDamage);
            }
            this.shakeTrauma = Math.min(
              1,
              this.shakeTrauma +
                (hit.isCrit || pr.finisher ? 0.28 : killed ? 0.28 : pr.style === 'bolt' ? 0.16 : 0.08)
            );
            if (hit.isCrit || pr.finisher) {
              this.hitstopTimer = Math.max(this.hitstopTimer, 0.032);
            }
            if (pr.style === 'bolt') {
              this.spawnBurst(pr.x, pr.y, 7, derived.activePowerUp ? derived.slashColor : PALETTE_HEX.cyan, 46);
            }
            if (pr.pierce > 0) {
              pr.pierce -= 1;
            } else if ((pr.bouncesLeft ?? 0) > 0) {
              let best: EnemyEntity | null = null;
              let bestDist = RICOCHET_SEARCH_RADIUS;
              for (const cand of this.enemies) {
                if (cand.dyingTimer > 0 || pr.hitEnemyIds.has(cand.id)) continue;
                const d = Math.hypot(cand.x - pr.x, cand.y - pr.y);
                if (d < bestDist) {
                  bestDist = d;
                  best = cand;
                }
              }
              if (best) {
                const spd = Math.hypot(pr.vx, pr.vy) || 180;
                const ang = Math.atan2(best.y - pr.y, best.x - pr.x);
                pr.vx = Math.cos(ang) * spd;
                pr.vy = Math.sin(ang) * spd;
                pr.angle = ang;
                pr.bouncesLeft = (pr.bouncesLeft ?? 0) - 1;
                pr.life = Math.max(pr.life, 0.6);
                ricocheted = true;
                break;
              }
              consumed = true;
              break;
            } else {
              consumed = true;
              break;
            }
          }
        }
        if (consumed && !ricocheted) {
          this.projectiles.splice(i, 1);
        }
        continue;
      }

      if (Math.hypot(pr.x - this.px, pr.y - this.py) < this.pRadius + 3) {
        if (pr.style === 'bone') {
          if (!pr.hitPlayerThisPass) {
            pr.hitPlayerThisPass = true;
            this.damagePlayer(pr.damage, pr.x, pr.y, pr.by);
            this.spawnBurst(pr.x, pr.y, 4, PALETTE_HEX.bone, 28);
          }
        } else {
          this.damagePlayer(pr.damage, pr.x, pr.y, pr.by);
          this.projectiles.splice(i, 1);
        }
      }
    }
  }

  private updateShockwaves(dt: number): void {
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      const progress = 1 - Math.max(0, sw.life / sw.duration);
      sw.radius = 8 + (sw.maxRadius - 8) * progress;

      if (!sw.hitPlayer) {
        const dist = Math.hypot(this.px - sw.x, this.py - sw.y);
        if (Math.abs(dist - sw.radius) < 8) {
          sw.hitPlayer = true;
          this.damagePlayer(2, sw.x, sw.y, getKillerName({ kind: 'boss' }, this.activeBossName));
        }
      }

      if (sw.life <= 0) {
        this.shockwaves.splice(i, 1);
      }
    }
  }

  private updatePickups(dt: number): void {
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.life -= dt;
      pk.phase += dt * 7;
      if (pk.life <= 0) {
        this.pickups.splice(i, 1);
        continue;
      }

      const dx = this.px - pk.x;
      const dy = this.py - pk.y;
      const dist = Math.hypot(dx, dy);

      const pickupDerived = computeDerivedCombat(
        this.stats.upgrades,
        this.selectedClass,
        this.activePowerUp?.id ?? null,
        this.activeCurses,
        this.selectedModifier,
        relicDamageMult(this.relics, this.stats, this.stats.coins),
      this.selectedWeapon
      );
      // Magnetize toward player when nearby
      const magnetRadius =
        (pk.kind === 'heart' || pk.kind === 'powerup' ? 30 : 48) +
        pickupDerived.magnetBonus;
      if (dist < magnetRadius && dist > 1) {
        const pull = 145 * (1 - dist / magnetRadius) + 55;
        pk.vx += (dx / dist) * pull * dt * 6;
        pk.vy += (dy / dist) * pull * dt * 6;
      }

      pk.vx *= Math.pow(0.03, dt);
      pk.vy *= Math.pow(0.03, dt);

      const clamped = resolveWorldObstacles(
        pk.x + pk.vx * dt,
        pk.y + pk.vy * dt,
        4,
        getShapeBlockedRects(this.roomShape, 'ground')
      );
      pk.x = clamped.x;
      pk.y = clamped.y;

      if (dist < 11) {
        if (pk.kind === 'coin') {
          const mult = pickupDerived.coinValueMult * (this.selectedModifier === 'hyper_gold' ? 2 : 1);
          const coinGain = scaleCoinValue(pk.value, mult);
          this.stats.coins += coinGain;
          this.stats.score += coinGain * 10;
          this.raiseSoloRecords();
          this.audio.sfxCoin();
          this.spawnBurst(pk.x, pk.y, 4, PALETTE_HEX.gold, 34);
        } else if (pk.kind === 'xp') {
          const res = addXp(this.stats, Math.round(applyComboXpBonus(pk.value, this.combo) * this.getRunRules().xpMult));
          this.stats = res.next;
          this.audio.sfxXp();
          if (res.leveledUp) {
            this.triggerLevelUp();
          }
        } else if (pk.kind === 'heart') {
          this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + pk.value);
          this.audio.sfxHeart();
          this.spawnFloatText('+1HP', this.px, this.py - 12, PALETTE_HEX.crimson);
          this.spawnBurst(pk.x, pk.y, 6, PALETTE_HEX.crimson, 36);
        } else if (pk.kind === 'powerup' && pk.powerUpId) {
          const def = POWERUP_DEFS[pk.powerUpId];
          this.activePowerUp = {
            id: pk.powerUpId,
            remaining: def.duration,
            duration: def.duration,
          };
          this.audio.sfxPowerUp();
          this.spawnFloatText(def.pickupText, this.px, this.py - 12, def.accent);
          this.spawnBurst(pk.x, pk.y, 12, def.accent, 58, 2);
        }
        this.pickups.splice(i, 1);
        this.emitHud();
      }
    }
  }

  private triggerLevelUp(seedKey = `levelup:${this.stats.level}`): void {
    this.upgradeChoices = rollUpgradeChoices(
      this.stats.upgrades,
      this.seededRng(seedKey),
      3,
      this.selectedClass,
      this.stats.maxHp,
      undefined,
      this.selectedModifier
    );
    this.selectedUpgradeIndex = 0;
    this.mode = 'upgrade';
    this.keysHeld.clear();
    this.syncMusicState();
    this.audio.sfxLevelUp();
    this.saveCurrentSoloCheckpoint();
    this.syncBodyState();
    this.emitHud();
  }

  private updateEffects(dt: number): void {
    if (this.attackAnimTimer > 0) {
      this.attackAnimTimer = Math.max(0, this.attackAnimTimer - dt);
      if (this.attackAnimTimer === 0) this.attackAnimHand = undefined;
    }
    for (const [id, anim] of this.coopAttackAnims) {
      anim.timer -= dt;
      if (anim.timer <= 0) this.coopAttackAnims.delete(id);
    }
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].timer -= dt;
      if (this.slashes[i].timer <= 0) this.slashes.splice(i, 1);
    }
    this.specialVisuals = stepSpecialVisuals(this.specialVisuals, dt);
    for (const s of this.wonStones) s.timer -= dt;
    this.wonStones = this.wonStones.filter((s) => s.timer > 0);
    for (const b of this.wispBeams) b.timer -= dt;
    this.wispBeams = this.wispBeams.filter((b) => b.timer > 0);
    for (const s of this.emberStreaks) s.timer -= dt;
    this.emberStreaks = this.emberStreaks.filter((s) => s.timer > 0);
    for (let i = this.burstRings.length - 1; i >= 0; i--) {
      this.burstRings[i].timer -= dt;
      if (this.burstRings[i].timer <= 0) this.burstRings.splice(i, 1);
    }
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].life -= dt;
      if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
    }
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      this.bolts[i].life -= dt;
      if (this.bolts[i].life <= 0) this.bolts.splice(i, 1);
    }
    for (let i = this.propBreakAnims.length - 1; i >= 0; i--) {
      this.propBreakAnims[i].timer -= dt;
      if (this.propBreakAnims[i].timer <= 0) this.propBreakAnims.splice(i, 1);
    }
    for (const [id, timer] of this.coopBossSpawnTimers) {
      const next = timer - dt;
      if (next <= 0) this.coopBossSpawnTimers.delete(id);
      else this.coopBossSpawnTimers.set(id, next);
    }
    for (const prop of this.props) {
      if (prop.flashTimer > 0) prop.flashTimer = Math.max(0, prop.flashTimer - dt);
    }
  }

  private updateParticles(dt: number): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
    }

    for (const f of this.floatTexts) {
      if (!f.active) continue;
      f.life -= dt;
      if (f.life <= 0) {
        f.active = false;
        continue;
      }
      f.y += f.vy * dt;
      f.vy *= Math.pow(0.08, dt);
    }
  }

  // ============================================================
  // RENDERING (fixed 320x180 pixel-crisp surface)
  // ============================================================
  private render(): void {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;

    const shakeMag =
      this.shakeTrauma * this.shakeTrauma * 5.2 * getScreenShakeScale(this.screenShake);
    const ox = shakeMag > 0.2 ? Math.round((Math.random() - 0.5) * 2 * shakeMag) : 0;
    const oy = shakeMag > 0.2 ? Math.round((Math.random() - 0.5) * 2 * shakeMag) : 0;

    ctx.save();
    ctx.fillStyle = PALETTE_HEX.ink;
    ctx.fillRect(0, 0, GAME_W, GAME_H);
    ctx.translate(ox, oy);

    if (this.mode === 'title') {
      this.titleScene.render(ctx, this.elapsedTime, this.prefersReducedMotion());
      if (this.wipeActive) {
        this.drawChamberWipe(ctx);
      }
      ctx.restore();
      return;
    }

    if (this.mode === 'gameover') {
      this.gameOverScene.render(ctx, this.elapsedTime, this.prefersReducedMotion());
      ctx.restore();
      this.drawGameOverReveal(ctx);
      return;
    }

    if (this.isCoop && this.netSnapshot) {
      this.renderCoop(ctx, this.netSnapshot);
      ctx.restore();
      if (this.defeatActive) {
        this.drawDefeatOverlay(ctx, GAME_W / 2, GAME_H / 2);
      }
      return;
    }

    // 1. Pre-rendered crypt stone floor & walls
    ctx.drawImage(this.roomBg, 0, 0);

    // 2. Floor spike traps
    const spikeElapsed = Math.max(0, this.elapsedTime - this.layoutStartTime);
    for (let i = 0; i < this.spikes.length; i++) {
      const trap = this.spikes[i];
      const st = isSpikePhaseDangerous(spikeElapsed + trap.phaseOffset);
      const img =
        st === 'on'
          ? this.sprites.spikeOn
          : st === 'warn'
            ? Math.floor(this.elapsedTime * 14) % 2 === 0
              ? this.sprites.spikeWarn
              : this.sprites.spikeOff
            : this.sprites.spikeOff;
      ctx.drawImage(img, trap.x, trap.y);
    }

    // 2b. Molten lava pools & cracking eruption telegraphs
    this.drawLavaPools(ctx, this.lava);

    // 2c. Shifting floor sockets & telegraph crack outlines
    this.drawShiftBlockFloor(ctx, this.shiftBlocks);

    // 2d. Unlocked glowing archway doors between dungeon chambers
    this.drawChamberDoors(ctx, this.doors, this.doorsOpen, null, 0);

    // 2e. Merchant sanctuary overlay + keeper NPC + pedestals / cursed shrines
    if (this.inMerchantRoom) {
      ctx.save();
      ctx.fillStyle = 'rgba(247, 207, 79, 0.06)';
      ctx.fillRect(ROOM_LEFT, ROOM_TOP, ROOM_RIGHT - ROOM_LEFT, ROOM_BOTTOM - ROOM_TOP);
      ctx.restore();
      drawMerchantKeeperImpl(ctx, MERCHANT_NPC_X, MERCHANT_NPC_Y, this.elapsedTime);
    }
    if (this.surprise) {
      drawSurpriseRoom(ctx, this.surprise, this.elapsedTime, getShadowCanvas(this.getHeroIdleSprite('down')));
    }
    drawSpecialGround(ctx, this.specialVisuals);
    this.drawPedestals(ctx, this.pedestals, this.stats.coins, [{ x: this.px, y: this.py }]);

    // 3. Flame trail patches
    for (const f of this.flames) {
      const r = 4 + (Math.floor(this.elapsedTime * 12 + f.x) % 2);
      ctx.fillStyle = 'rgba(232, 106, 36, 0.72)';
      ctx.fillRect(Math.round(f.x - r), Math.round(f.y - r / 2), r * 2, r);
      ctx.fillStyle = 'rgba(247, 207, 79, 0.85)';
      ctx.fillRect(Math.round(f.x - r / 2), Math.round(f.y - r / 2), r, Math.max(2, r - 1));
    }

    // 4. Shockwaves
    for (const sw of this.shockwaves) {
      const alpha = Math.max(0.2, sw.life / sw.duration);
      ctx.strokeStyle = `rgba(247, 207, 79, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(Math.round(sw.x), Math.round(sw.y), Math.round(sw.radius), 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(232, 106, 36, ${(alpha * 0.85).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(Math.round(sw.x), Math.round(sw.y), Math.round(sw.radius + 3), 0, Math.PI * 2);
      ctx.stroke();
    }

    // 5. Wall torches with biome-tinted stepped pixel light halos
    const activeBiome = BIOME_DEFS[this.biome];
    const torchFrame = Math.floor(this.elapsedTime * 9) % 4;
    for (const t of TORCH_POSITIONS) {
      const flicker = Math.round(Math.sin(this.elapsedTime * 11 + t.x) * 2);
      ctx.drawImage(this.sprites.torch[torchFrame], Math.round(t.x - 8), Math.round(t.y - 6));

      const rOuter = 26 + flicker;
      const rMid = 16 + Math.round(flicker * 0.5);
      ctx.fillStyle = activeBiome.torchOuter;
      ctx.fillRect(t.x - rOuter, t.y + 4 - rOuter + 6, rOuter * 2, (rOuter - 6) * 2);
      ctx.fillRect(t.x - rOuter + 6, t.y + 4 - rOuter, (rOuter - 6) * 2, rOuter * 2);

      ctx.fillStyle = activeBiome.torchInner;
      ctx.fillRect(t.x - rMid, t.y + 2 - rMid + 4, rMid * 2, (rMid - 4) * 2);
      ctx.fillRect(t.x - rMid + 4, t.y + 2 - rMid, (rMid - 4) * 2, rMid * 2);
    }

    // 6. Pickups
    for (const pk of this.pickups) {
      const bob = Math.round(Math.sin(pk.phase) * 1.4);
      const sx = Math.round(pk.x - 4);
      const sy = Math.round(pk.y - 4 + bob);
      ctx.fillStyle = 'rgba(13, 8, 20, 0.45)';
      ctx.fillRect(Math.round(pk.x - 2), Math.round(pk.y + 3), 5, 2);

      if (pk.kind === 'coin') {
        const frame = Math.floor(this.elapsedTime * 8 + pk.phase) % 2;
        ctx.drawImage(this.sprites.coin[frame], sx, sy);
      } else if (pk.kind === 'xp') {
        const frame = Math.floor(this.elapsedTime * 7 + pk.phase) % 2;
        ctx.drawImage(this.sprites.xpGem[frame], sx, sy);
      } else if (pk.kind === 'powerup' && pk.powerUpId) {
        const blinkHide =
          pk.life < POWERUP_BLINK_SECONDS && Math.floor(this.elapsedTime * 14) % 2 === 0;
        if (!blinkHide) {
          const def = POWERUP_DEFS[pk.powerUpId];
          const frame = Math.floor(this.elapsedTime * 6 + pk.phase) % 2;
          ctx.save();
          ctx.globalAlpha = 0.25 + Math.sin(this.elapsedTime * 8 + pk.phase) * 0.1;
          ctx.fillStyle = def.accent;
          ctx.beginPath();
          ctx.ellipse(Math.round(pk.x), Math.round(pk.y + 3), 7, 3.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          ctx.drawImage(
            this.sprites.powerUps[pk.powerUpId][frame],
            Math.round(pk.x - 5),
            Math.round(pk.y - 6 + bob)
          );
        }
      } else {
        const frame = Math.floor(this.elapsedTime * 4 + pk.phase) % 2;
        ctx.drawImage(this.sprites.heartFrames[frame], sx, sy);
      }
    }

    // 7. Afterimages from dash
    this.drawRelicAura(ctx, this.relics, [{ x: this.px, y: this.py }], this.decoy);
    if (this.heroDeathTimer <= 0) {
      this.drawSkillAura(
        ctx,
        { x: this.px, y: this.py },
        this.stats.upgrades,
        this.elapsedTime,
        getSkills(this.stats.upgrades).heavyMult > 1 && this.restTimer >= HEAVY_REST_SECONDS
      );
      if (this.special.charge >= SPECIAL_FULL) {
        drawSpecialReady(
          ctx,
          { x: this.px, y: this.py },
          SPECIAL_DEFS[this.selectedClass].accent,
          this.elapsedTime
        );
      }
    }
    for (const ai of this.afterimages) {
      const alpha = (ai.life / ai.maxLife) * 0.45;
      ctx.save();
      ctx.globalAlpha = alpha;
      const sprite = this.getHeroDashSprite(ai.facing);
      const pad = sprite.height > 16 ? (sprite.height - 16) / 2 : 0;
      ctx.drawImage(
        sprite.flash,
        Math.round(ai.x - sprite.width / 2),
        Math.round(ai.y + 5 - sprite.height + pad)
      );
      ctx.restore();
    }

    // 8. Telegraph sightlines behind sprites
    drawFoeWarnings(
      ctx,
      this.enemies.filter((e) => e.dyingTimer <= 0),
      this.elapsedTime
    );
    for (const e of this.enemies) {
      if (e.dyingTimer > 0) continue;
      if (e.kind === 'skeleton' && e.state === 'telegraph') {
        ctx.strokeStyle =
          Math.floor(this.elapsedTime * 20) % 2 === 0
            ? 'rgba(244, 238, 220, 0.65)'
            : 'rgba(201, 42, 62, 0.65)';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(Math.round(e.x), Math.round(e.y));
        ctx.lineTo(Math.round(e.aimX), Math.round(e.aimY));
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (e.kind === 'boss' && e.bossKind !== 'ember_tyrant' && e.state === 'telegraph') {
        const bk: BossKind = e.bossKind ?? 'crypt_knight';
        if (bk === 'magma_golem') {
          ctx.strokeStyle =
            Math.floor(this.elapsedTime * 18) % 2 === 0
              ? 'rgba(232, 106, 36, 0.8)'
              : 'rgba(247, 207, 79, 0.8)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(Math.round(e.x), Math.round(e.y + 4), 18 + (0.72 - e.stateTimer) * 28, 0, Math.PI * 2);
          ctx.stroke();
        } else if (bk === 'bone_lich') {
          ctx.strokeStyle =
            Math.floor(this.elapsedTime * 18) % 2 === 0
              ? 'rgba(141, 72, 196, 0.85)'
              : 'rgba(56, 182, 214, 0.85)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(Math.round(e.x), Math.round(e.y + 2), 18 + Math.sin(this.elapsedTime * 22) * 3, 0, Math.PI * 2);
          ctx.stroke();
        } else if (bk === 'frost_warden') {
          ctx.strokeStyle =
            Math.floor(this.elapsedTime * 18) % 2 === 0
              ? 'rgba(56, 182, 214, 0.88)'
              : 'rgba(244, 238, 220, 0.82)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          if (e.bossAction === 'slam') {
            ctx.arc(Math.round(e.x), Math.round(e.y + 4), 20 + Math.max(0, 0.72 - e.stateTimer) * 44, 0, Math.PI * 2);
          } else {
            ctx.arc(Math.round(e.x), Math.round(e.y + 2), 18 + Math.sin(this.elapsedTime * 22) * 3, 0, Math.PI * 2);
          }
          ctx.stroke();
        } else if (bk === 'briar_sovereign') {
          if (e.bossAction === 'summon') {
            ctx.strokeStyle =
              Math.floor(this.elapsedTime * 18) % 2 === 0
                ? 'rgba(94, 199, 94, 0.85)'
                : 'rgba(247, 207, 79, 0.82)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(Math.round(e.x), Math.round(e.y + 2), 18 + Math.sin(this.elapsedTime * 22) * 3, 0, Math.PI * 2);
            ctx.stroke();
          } else {
            const base = Math.atan2(e.aimY, e.aimX);
            ctx.strokeStyle = 'rgba(94, 199, 94, 0.65)';
            ctx.lineWidth = 1;
            ctx.setLineDash([2, 3]);
            for (const off of [-0.55, 0, 0.55]) {
              const a = base + off;
              ctx.beginPath();
              ctx.moveTo(Math.round(e.x), Math.round(e.y));
              ctx.lineTo(Math.round(e.x + Math.cos(a) * 44), Math.round(e.y + Math.sin(a) * 44));
              ctx.stroke();
            }
            ctx.setLineDash([]);
          }
        } else if (e.aimX === 0 && e.aimY === 0) {
          ctx.strokeStyle =
            Math.floor(this.elapsedTime * 18) % 2 === 0
              ? 'rgba(247, 207, 79, 0.7)'
              : 'rgba(201, 42, 62, 0.7)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(Math.round(e.x), Math.round(e.y + 4), 26 + (0.68 - e.stateTimer) * 32, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.strokeStyle = 'rgba(201, 42, 62, 0.55)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(Math.round(e.x), Math.round(e.y));
          ctx.lineTo(Math.round(e.x + e.aimX * 48), Math.round(e.y + e.aimY * 48));
          ctx.stroke();
        }
      }
    }

    // 9. Depth-sorted draw list (pillars, props, enemies, hero, title slimes)
    const drawList: { y: number; draw: () => void }[] = [];

    for (const pillar of this.pillars) {
      drawList.push({
        y: pillar.y + pillar.h,
        draw: () => {
          ctx.fillStyle = 'rgba(13, 8, 20, 0.48)';
          ctx.fillRect(pillar.x - 1, pillar.y + pillar.h - 2, pillar.w + 2, 5);
          ctx.drawImage(this.sprites.pillar, pillar.x, pillar.y - 2);
        },
      });
    }

    for (const sb of this.shiftBlocks) {
      if (sb.phase === 'solid' || sb.phase === 'telegraph_drop') {
        drawList.push({
          y: sb.y + sb.h,
          draw: () => this.drawShiftBlockSolid(ctx, sb, this.biome),
        });
      }
    }

    for (const prop of this.props) {
      drawList.push({
        y: prop.y + prop.h,
        draw: () => {
          ctx.fillStyle = 'rgba(13, 8, 20, 0.42)';
          ctx.fillRect(prop.x, prop.y + prop.h - 1, prop.w, 3);
          const v =
            prop.kind === 'crate'
              ? prop.hp <= 1
                ? this.sprites.crateCracked
                : this.sprites.crate
              : prop.hp <= 1
                ? this.sprites.potCracked
                : this.sprites.pot;
          ctx.drawImage(
            this.hitFlashes && prop.flashTimer > 0 ? v.flash : v.canvas,
            prop.x - 1,
            prop.y - 2
          );
        },
      });
    }

    for (const pb of this.propBreakAnims) {
      drawList.push({
        y: pb.y + 12,
        draw: () => this.drawPropBreakAnim(ctx, pb),
      });
    }

    for (const e of this.enemies) {
      drawList.push({
        y: e.y + (e.kind === 'boss' ? 8 : 4),
        draw: () => this.drawEnemy(ctx, e),
      });
    }

    drawList.push({
      y: this.py + 4,
      draw: () => this.drawHero(ctx),
    });

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.draw();

    // 10. Sword slash arcs
    for (const sl of this.slashes) {
      this.drawSlashArc(ctx, sl);
    }
    for (const e of this.enemies) if (e.dyingTimer <= 0) this.drawFoeCut(ctx, e, e.x, e.y);

    // 11. Chain lightning bolts
    for (const b of this.bolts) {
      ctx.strokeStyle = PALETTE_HEX.cyan;
      ctx.lineWidth = 2;
      ctx.beginPath();
      b.points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(Math.round(pt.x), Math.round(pt.y));
        else ctx.lineTo(Math.round(pt.x), Math.round(pt.y));
      });
      ctx.stroke();

      ctx.strokeStyle = PALETTE_HEX.bone;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 12. Projectiles (arrows, spinning bones, arcane bolts, fireballs, soul orbs)
    for (const pr of this.projectiles) {
      this.drawProjectile(
        ctx,
        pr.style,
        pr.x,
        pr.y,
        pr.angle,
        pr.drop ?? 0,
        Boolean(pr.finisher),
        pr.boomerangPhase === 'return'
      );
    }
    this.drawBurstRings(ctx);
    drawSpecialAir(ctx, this.specialVisuals);

    // 13. Particles
    for (const p of this.particles) {
      if (!p.active) continue;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // 14. Ambient biome-themed drifting particles (dust, embers, spores, snow)
    this.drawAmbientBiomeParticles(ctx, this.biome);
    this.drawTyrantDarkness(ctx, this.enemies, [{ x: this.px, y: this.py }], this.projectiles, this.lava);
    this.drawBlackout(
      ctx,
      this.surprise,
      this.enemies.filter((e) => e.dyingTimer <= 0),
      [{ x: this.px, y: this.py }],
      this.projectiles,
      this.lava
    );

    // 14b. Subtle directional chevrons for last 1-2 surviving enemies and open exit doors
    if (this.mode === 'playing' && this.directionalPointers) {
      this.drawDirectionalPointers(
        ctx,
        this.px,
        this.py,
        this.enemies.filter((e) => e.dyingTimer <= 0).map((e) => ({ x: e.x, y: e.y })),
        this.pendingSpawns.length,
        this.doors,
        this.doorsOpen
      );
    }

    // 15. Floating pixel damage numbers
    drawCinderGlobs(ctx, this.lava);
    for (const f of this.floatTexts) {
      if (!f.active) continue;
      const alpha = Math.max(0, Math.min(1, (f.life / f.maxLife) * 1.4));
      ctx.globalAlpha = alpha;
      this.drawMiniText(ctx, f.text, Math.round(f.x), Math.round(f.y), f.color, true);
    }
    ctx.globalAlpha = 1;

    // 16. Wave transition pixel banner directly on canvas
    if (this.mode === 'playing' && this.waveBannerTimer > 0) {
      const alpha = Math.min(1, this.waveBannerTimer * 2);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(13, 8, 20, 0.72)';
      ctx.fillRect(96, 36, 128, 16);
      ctx.fillStyle = this.isBossWave ? PALETTE_HEX.crimson : PALETTE_HEX.gold;
      ctx.fillRect(96, 36, 128, 1);
      ctx.fillRect(96, 51, 128, 1);
      this.drawMiniText(
        ctx,
        this.waveBannerText,
        160,
        41,
        this.isBossWave ? PALETTE_HEX.gold : PALETTE_HEX.bone,
        true
      );
      ctx.globalAlpha = 1;
    }

    if (this.surprise) drawSurviveTimer(ctx, this.surprise, this.elapsedTime);

    // 17. Low-HP subtle peripheral vignette
    if (this.mode === 'playing' && this.stats.hp <= 2) {
      const pulse = 0.16 + Math.sin(this.elapsedTime * 7) * 0.08;
      ctx.fillStyle = `rgba(201, 42, 62, ${pulse.toFixed(2)})`;
      ctx.fillRect(0, 0, GAME_W, 5);
      ctx.fillRect(0, GAME_H - 5, GAME_W, 5);
      ctx.fillRect(0, 0, 5, GAME_H);
      ctx.fillRect(GAME_W - 5, 0, 5, GAME_H);
    }

    // 18. Directional chamber wipe transition
    if (this.wipeActive) {
      this.drawChamberWipe(ctx);
    }

    ctx.restore();

    if (this.defeatActive) {
      this.drawDefeatOverlay(ctx, this.px, this.py);
    }
  }

  private drawDefeatOverlay(
    ctx: CanvasRenderingContext2D,
    focusX: number,
    focusY: number
  ): void {
    const p = this.getDefeatProgress();
    if (p <= 0) return;

    const reduced = this.prefersReducedMotion();
    if (reduced) {
      const fadeAlpha = Math.min(1, p * 1.15);
      ctx.fillStyle = `rgba(201, 42, 62, ${(Math.sin(p * Math.PI) * 0.16).toFixed(3)})`;
      ctx.fillRect(0, 0, GAME_W, GAME_H);
      ctx.fillStyle = `rgba(13, 8, 20, ${fadeAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, GAME_W, GAME_H);
      return;
    }

    // 1. Subtle overall dim so the fallen hero and red vignette stand out
    const dimT = Math.min(1, Math.max(0, (p - 0.14) / 0.55));
    const dimAlpha = dimT * 0.42;
    if (dimAlpha > 0.01) {
      ctx.fillStyle = `rgba(13, 8, 20, ${dimAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, GAME_W, GAME_H);
    }

    // 2. Closing crimson radial vignette focused on the hero (or center in co-op)
    const vigT = Math.min(1, Math.max(0, (p - 0.04) / 0.62));
    if (vigT > 0.01) {
      const innerR = Math.round(78 - vigT * 42);
      const outerR = Math.round(195 - vigT * 30);
      const grad = ctx.createRadialGradient(
        Math.round(focusX),
        Math.round(focusY),
        Math.max(12, innerR),
        Math.round(focusX),
        Math.round(focusY),
        Math.max(80, outerR)
      );
      grad.addColorStop(0, 'rgba(201, 42, 62, 0)');
      grad.addColorStop(0.55, `rgba(150, 22, 42, ${(vigT * 0.36).toFixed(3)})`);
      grad.addColorStop(1, `rgba(92, 12, 26, ${(vigT * 0.78).toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, GAME_W, GAME_H);

      // Stepped pixel border frame for crisp retro edge emphasis
      const borderAlpha = vigT * 0.55;
      ctx.fillStyle = `rgba(201, 42, 62, ${borderAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, GAME_W, 4);
      ctx.fillRect(0, GAME_H - 4, GAME_W, 4);
      ctx.fillRect(0, 0, 4, GAME_H);
      ctx.fillRect(GAME_W - 4, 0, 4, GAME_H);
    }

    // 3. Smooth fade to full ink black before handing off to Game Over scene
    const fadeT = Math.min(1, Math.max(0, (p - 0.56) / 0.42));
    if (fadeT > 0.005) {
      const eased = fadeT * fadeT * (3 - 2 * fadeT);
      ctx.fillStyle = `rgba(13, 8, 20, ${eased.toFixed(3)})`;
      ctx.fillRect(0, 0, GAME_W, GAME_H);
    }
  }

  private drawGameOverReveal(ctx: CanvasRenderingContext2D): void {
    if (this.gameOverRevealTimer <= 0) return;
    const dur = this.prefersReducedMotion() ? 0.25 : GAMEOVER_REVEAL_SECONDS;
    const t = Math.max(0, Math.min(1, this.gameOverRevealTimer / dur));
    const eased = t * t;
    ctx.fillStyle = `rgba(13, 8, 20, ${eased.toFixed(3)})`;
    ctx.fillRect(0, 0, GAME_W, GAME_H);
  }

  private drawShiftBlockFloor(
    ctx: CanvasRenderingContext2D,
    blocks: readonly ShiftBlockDef[]
  ): void {
    drawShiftBlockFloorImpl(ctx, blocks, this.elapsedTime);
  }

  private drawShiftBlockSolid(
    ctx: CanvasRenderingContext2D,
    b: ShiftBlockDef,
    biomeId: BiomeId
  ): void {
    drawShiftBlockSolidImpl(ctx, b, biomeId, this.elapsedTime);
  }

  private drawChamberDoors(
    ctx: CanvasRenderingContext2D,
    doors: readonly ChamberDoorDef[],
    doorsOpen: boolean,
    pendingDoorId: number | null,
    countdown: number
  ): void {
    drawChamberDoorsImpl(ctx, doors, doorsOpen, pendingDoorId, countdown, this.elapsedTime);
  }

  private drawPedestals(
    ctx: CanvasRenderingContext2D,
    pedestals: readonly MerchantPedestal[],
    teamCoins: number,
    playerPositions: readonly { x: number; y: number }[]
  ): void {
    drawPedestalsImpl(ctx, pedestals, teamCoins, playerPositions, this.elapsedTime);
  }

  /** The last phase of the Ember Tyrant: only heroes, the boss and fire give off light. */
  private drawTyrantDarkness(
    ctx: CanvasRenderingContext2D,
    enemies: readonly (Pick<EnemyEntity, 'kind' | 'bossKind' | 'x' | 'y' | 'hp' | 'maxHp' | 'state' | 'stateTimer' | 'aimX' | 'aimY'>)[],
    heroes: readonly Vec2[],
    shots: readonly Vec2[],
    lava: readonly LavaPoolDef[]
  ): void {
    const tyrant = enemies.find((e) => e.bossKind === 'ember_tyrant' && e.hp > 0);
    const dark = tyrant && getTyrantPhase(tyrant.hp, tyrant.maxHp) === 3;
    this.tyrantDark = Math.max(0, Math.min(1, this.tyrantDark + (dark ? 0.02 : -0.04)));
    if (this.tyrantDark <= 0) return;
    drawEmberDarkness(ctx, this.tyrantDark * 0.8, [
      ...heroes.map((h) => ({ ...h, radius: 54 })),
      ...enemies.map((e) => ({ x: e.x, y: e.y, radius: e.kind === 'boss' ? 52 : 20 })),
      ...shots.map((s) => ({ x: s.x, y: s.y, radius: 14 })),
      ...lava.map((lv) => ({ x: lv.x + 8, y: lv.y + 8, radius: 22 })),
    ]);
    // Warnings stay readable in the dark
    if (tyrant) drawFoeWarnings(ctx, [tyrant], this.elapsedTime);
  }

  /** The Lights Out room: only the heroes carry light, and the foes are pairs of eyes. */
  private drawBlackout(
    ctx: CanvasRenderingContext2D,
    room: SurpriseRoom | null | undefined,
    foes: readonly (Pick<
      EnemyEntity,
      'id' | 'kind' | 'state' | 'stateTimer' | 'x' | 'y' | 'aimX' | 'aimY' | 'isElite'
    >)[],
    heroes: readonly Vec2[],
    shots: readonly Vec2[],
    lava: readonly LavaPoolDef[]
  ): void {
    const dark = room?.kind === 'blackout' && room.phase === 'fight';
    this.roomDark = room?.kind === 'blackout' ? Math.max(0, Math.min(1, this.roomDark + (dark ? 0.025 : -0.03))) : 0;
    if (this.roomDark <= 0) return;
    const light = BLACKOUT_LIGHT_RADIUS + Math.sin(this.elapsedTime * 9) * 1.5;
    drawEmberDarkness(ctx, this.roomDark * 0.96, [
      ...heroes.map((h) => ({ x: h.x, y: h.y, radius: light })),
      ...shots.map((s) => ({ x: s.x, y: s.y, radius: 13 })),
      ...lava.map((lv) => ({ x: lv.x + 8, y: lv.y + 8, radius: 20 })),
    ]);
    ctx.globalAlpha = this.roomDark;
    for (const e of foes) {
      if (heroes.some((h) => Math.hypot(h.x - e.x, h.y - e.y) < light - 12)) continue;
      // Everything in here blinks, but never at the same time
      if ((this.elapsedTime + e.id * 0.73) % 2.9 < 0.12) continue;
      ctx.fillStyle = PALETTE_HEX.crimson;
      ctx.fillRect(Math.round(e.x) - 4, Math.round(e.y) - 8, 3, 2);
      ctx.fillRect(Math.round(e.x) + 2, Math.round(e.y) - 8, 3, 2);
      ctx.fillStyle = PALETTE_HEX.gold;
      ctx.fillRect(Math.round(e.x) - 3, Math.round(e.y) - 8, 1, 1);
      ctx.fillRect(Math.round(e.x) + 3, Math.round(e.y) - 8, 1, 1);
    }
    ctx.globalAlpha = 1;
    // Warnings stay readable in the dark
    drawFoeWarnings(ctx, foes, this.elapsedTime);
  }

  private drawAmbientBiomeParticles(ctx: CanvasRenderingContext2D, biomeId: BiomeId): void {
    const biome = BIOME_DEFS[biomeId];
    // Animated shimmer flecks rising inside open biome chasm pockets
    const activeShape = this.isCoop && this.netSnapshot ? this.netSnapshot.roomShape : this.roomShape;
    const chasms = getShapeChasmRects(activeShape ?? 'hall');
    for (let i = 0; i < chasms.length; i++) {
      const ch = chasms[i];
      const pulse = Math.sin(this.elapsedTime * 2.2 + ch.x * 0.08 + ch.y * 0.13);
      if (pulse < 0.25) continue;
      const sx = Math.round(ch.x + ((ch.x * 7 + ch.y * 13 + Math.floor(this.elapsedTime * 4) * 5) % Math.max(8, ch.w - 4)) + 2);
      const sy = Math.round(ch.y + 4 + ((1 - pulse) * 8));
      if (biome.id === 'magma') {
        ctx.fillStyle = pulse > 0.7 ? 'rgba(247, 207, 79, 0.75)' : 'rgba(232, 106, 36, 0.55)';
        ctx.fillRect(sx, sy, 1, 2);
      } else if (biome.id === 'moss') {
        ctx.fillStyle = 'rgba(109, 224, 88, 0.45)';
        ctx.fillRect(sx, sy, 2, 1);
      } else if (biome.id === 'frost') {
        ctx.fillStyle = 'rgba(217, 244, 255, 0.58)';
        ctx.fillRect(sx, sy, 1, 1);
      } else {
        ctx.fillStyle = 'rgba(141, 72, 196, 0.35)';
        ctx.fillRect(sx, sy, 1, 1);
      }
    }

    for (const emb of this.ambientEmbers) {
      const bright = Math.sin(this.elapsedTime * 8 + emb.x) > 0;
      if (biome.particleStyle === 'snow') {
        const sx = Math.round(emb.x + Math.sin(this.elapsedTime * 1.8 + emb.life) * 3);
        const sy = Math.round(GAME_H - ((emb.y * 1.1) % GAME_H));
        ctx.fillStyle = bright ? 'rgba(217, 244, 255, 0.65)' : 'rgba(121, 184, 212, 0.45)';
        ctx.fillRect(sx, sy, 1, 1);
      } else if (biome.particleStyle === 'spore') {
        const sx = Math.round(emb.x + Math.sin(this.elapsedTime * 2.4 + emb.y * 0.1) * 2);
        ctx.fillStyle = bright ? 'rgba(109, 224, 88, 0.55)' : 'rgba(44, 140, 79, 0.45)';
        ctx.fillRect(sx, Math.round(emb.y), bright ? 2 : 1, 1);
      } else if (biome.particleStyle === 'ember') {
        ctx.fillStyle = bright ? 'rgba(247, 207, 79, 0.68)' : 'rgba(232, 106, 36, 0.55)';
        ctx.fillRect(Math.round(emb.x), Math.round(emb.y), 1, bright ? 2 : 1);
      } else {
        ctx.fillStyle = bright ? 'rgba(247, 207, 79, 0.52)' : 'rgba(232, 106, 36, 0.42)';
        ctx.fillRect(Math.round(emb.x), Math.round(emb.y), 1, 1);
      }
    }
  }

  private drawChamberWipe(ctx: CanvasRenderingContext2D): void {
    drawChamberWipeImpl(ctx, this.wipeProgress, this.wipeSide);
  }

  private getHeroIdleSprite(
    facing: 'down' | 'up' | 'left' | 'right',
    classId: ClassId = this.selectedClass,
    slot = 0,
    useSlotColor = false,
    weapon = this.selectedWeapon
  ): SpriteVariant {
    const heroSet = getHeroSpritesForClassAndSlot(classId, slot, useSlotColor, weapon);
    const idleFrame = Math.floor(this.elapsedTime * 3.2) % 2;
    if (facing === 'up') return heroSet.upIdle[idleFrame];
    if (facing === 'left') return heroSet.sideIdleFlip[idleFrame];
    if (facing === 'right') return heroSet.sideIdle[idleFrame];
    return heroSet.downIdle[idleFrame];
  }

  private drawProjectile(
    ctx: CanvasRenderingContext2D,
    style: ProjectileStyle,
    x: number,
    y: number,
    angle: number,
    drop = 0,
    finisher = false,
    returning = false
  ): void {
    const rx = Math.round(x);
    const ry = Math.round(y);
    if (finisher) {
      ctx.fillStyle = 'rgba(247, 207, 79, 0.34)';
      ctx.fillRect(rx - 6, ry - 6 + Math.round(drop), 12, 12);
    }
    if (style === 'bolt') {
      ctx.fillStyle = finisher ? 'rgba(247, 207, 79, 0.36)' : 'rgba(56, 182, 214, 0.28)';
      ctx.fillRect(rx - 5, ry - 5, 10, 10);
      ctx.fillStyle = 'rgba(244, 238, 220, 0.25)';
      ctx.fillRect(rx - 3, ry - 3, 6, 6);
      ctx.drawImage(this.sprites.arcaneBolt, rx - 4, ry - 4);
    } else if (style === 'flame') {
      drawFlameShot(ctx, rx, ry, angle, this.elapsedTime);
    } else if (style === 'quarrel') {
      drawQuarrel(ctx, x, y, angle, finisher);
    } else if (style === 'fireball') {
      ctx.fillStyle = 'rgba(232, 106, 36, 0.28)';
      ctx.fillRect(rx - 4, ry - 4, 8, 8);
      ctx.drawImage(this.sprites.fireball, rx - 4, ry - 4);
    } else if (style === 'soul') {
      ctx.fillStyle = 'rgba(141, 72, 196, 0.30)';
      ctx.fillRect(rx - 4, ry - 4, 8, 8);
      ctx.drawImage(this.sprites.soulOrb, rx - 4, ry - 4);
    } else if (style === 'bone') {
      ctx.fillStyle = 'rgba(13, 8, 20, 0.36)';
      ctx.fillRect(rx - 3, ry + 4, 6, 2);
      if (returning) {
        ctx.fillStyle = 'rgba(247, 207, 79, 0.26)';
        ctx.fillRect(rx - 5, ry - 5, 10, 10);
      }
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(angle);
      ctx.drawImage(this.sprites.bone, -5, -5);
      ctx.restore();
    } else {
      if (drop > 0.2) {
        ctx.fillStyle = 'rgba(13, 8, 20, 0.42)';
        ctx.fillRect(rx - 2, ry + 5, 5, 2);
      }
      ctx.save();
      ctx.translate(rx, Math.round(y + drop));
      ctx.rotate(angle);
      ctx.drawImage(this.sprites.arrow, -4, -3);
      if (finisher) {
        ctx.fillStyle = PALETTE_HEX.gold;
        ctx.fillRect(2, -1, 3, 2);
      }
      ctx.restore();
    }
  }

  private drawBurstRings(ctx: CanvasRenderingContext2D): void {
    drawBurstRingsImpl(ctx, this.burstRings);
    for (const s of this.wonStones) {
      const t = 1 - s.timer / WON_STONE_SECONDS;
      const x = Math.round(s.x);
      // Drops below the boss, clear of its last words, then bobs
      const y = Math.round(s.y + Math.min(1, t * 4) * 20 + Math.sin(t * 14) * 1.5);
      ctx.save();
      ctx.globalAlpha = Math.min(1, s.timer / 0.4);
      ctx.fillStyle = s.color;
      for (let i = -5; i <= 5; i++) {
        const half = 4 - Math.floor((Math.abs(i) * 4) / 5);
        ctx.fillRect(x - half, y + i, half * 2 + 1, 1);
      }
      ctx.fillStyle = PALETTE_HEX.bone;
      ctx.fillRect(x - 1, y - 3, 1, 4);
      ctx.fillRect(x - 2, y - 1, 1, 3);
      ctx.restore();
    }
    for (const b of this.wispBeams) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, b.timer / 0.14);
      for (const [width, color] of [
        [10, PALETTE_HEX.ember],
        [6, PALETTE_HEX.gold],
        [2, PALETTE_HEX.bone],
      ] as const) {
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.to.x, b.to.y);
        ctx.stroke();
      }
      ctx.restore();
    }
    for (const s of this.emberStreaks) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, s.timer / 0.22);
      ctx.fillStyle = PALETTE_HEX.ember;
      ctx.fillRect(Math.round(s.x) - 2, Math.round(s.y) - 70, 4, 70);
      ctx.fillStyle = PALETTE_HEX.gold;
      ctx.fillRect(Math.round(s.x) - 1, Math.round(s.y) - 70, 2, 72);
      ctx.restore();
    }
  }

  private drawFinisherPrimedGlint(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    drawFinisherPrimedGlintImpl(ctx, x, y, this.elapsedTime);
  }

  private drawAimLockChevron(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    angle: number,
    color: string
  ): void {
    drawAimLockChevronImpl(ctx, x, y, angle, color);
  }

  private getHeroDashSprite(
    facing: 'down' | 'up' | 'left' | 'right',
    classId: ClassId = this.selectedClass,
    slot = 0,
    useSlotColor = false,
    weapon = this.selectedWeapon
  ): SpriteVariant {
    const heroSet = getHeroSpritesForClassAndSlot(classId, slot, useSlotColor, weapon);
    if (facing === 'up') return heroSet.dashUp;
    if (facing === 'left') return heroSet.dashSideFlip;
    if (facing === 'right') return heroSet.dashSide;
    return heroSet.dashDown;
  }

  private getHeroHurtSprite(
    facing: 'down' | 'up' | 'left' | 'right',
    classId: ClassId = this.selectedClass,
    slot = 0,
    useSlotColor = false,
    weapon = this.selectedWeapon
  ): SpriteVariant {
    const heroSet = getHeroSpritesForClassAndSlot(classId, slot, useSlotColor, weapon);
    if (facing === 'up') return heroSet.hurtUp;
    if (facing === 'left') return heroSet.hurtSideFlip;
    if (facing === 'right') return heroSet.hurtSide;
    return heroSet.hurtDown;
  }

  private drawPropBreakAnim(ctx: CanvasRenderingContext2D, pb: PropBreakAnim): void {
    const progress = 1 - Math.max(0, pb.timer / pb.duration);
    const frame = progress < 0.45 ? 0 : 1;
    const frames = pb.kind === 'crate' ? this.sprites.crateShatter : this.sprites.potShatter;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - progress * 0.9);
    ctx.drawImage(frames[frame].canvas, Math.round(pb.x - 1), Math.round(pb.y - 2));
    ctx.restore();
  }

  private drawBossSprite(
    ctx: CanvasRenderingContext2D,
    id: number,
    bossKind: BossKind | undefined,
    state: EnemyEntity['state'],
    flash: boolean,
    x: number,
    y: number,
    dyingProgress: number,
    spawnTimer: number,
    heroes: readonly Vec2[]
  ): void {
    const bk: BossKind = bossKind ?? 'crypt_knight';
    const { size, feet } = BOSS_FRAME;
    const left = Math.round(x - size / 2);
    const floor = Math.round(y + 10);

    ctx.fillStyle = 'rgba(13, 8, 20, 0.58)';
    ctx.fillRect(Math.round(x - 18), Math.round(y + 7), 36, 5);

    if (spawnTimer > 0) {
      const sp = 1 - Math.min(1, spawnTimer / 0.65);
      const beamColor = bk === 'bone_lich' ? PALETTE_HEX.cyan : bk === 'magma_golem' ? PALETTE_HEX.ember : PALETTE_HEX.gold;
      const bw = Math.max(6, Math.round((1 - sp) * 48));
      ctx.save();
      ctx.globalAlpha = Math.max(0.15, (1 - sp) * 0.65);
      ctx.fillStyle = beamColor;
      ctx.fillRect(Math.round(x - bw / 2), Math.round(y - 74), bw, 86);
      ctx.restore();

      const dropY = Math.round((1 - sp * sp) * -28);
      const scale = 0.6 + sp * 0.4;
      const v = getFoeSprite(bk, 'idle0');
      const d = Math.round(size * scale);
      ctx.save();
      ctx.globalAlpha = Math.min(1, 0.35 + sp * 0.65);
      ctx.drawImage(
        this.hitFlashes && sp < 0.35 ? v.flash : v.canvas,
        Math.round(x - d / 2),
        Math.round(floor - feet * scale + dropY),
        d,
        d
      );
      ctx.restore();
      return;
    }

    const dying = dyingProgress >= 0;
    const frame: FoeFrame = dying
      ? dyingProgress < 0.45
        ? 'defeat0'
        : 'defeat1'
      : (this.getAttackPose(id, state) ?? WALK_CYCLE[Math.floor(this.elapsedTime * 6.5) % 4]);
    const v = getFoeSprite(bk, frame);
    const shakeX = dying
      ? Math.round(Math.sin(this.elapsedTime * 55) * (1.8 * (1 - dyingProgress * 0.5)))
      : 0;

    ctx.save();
    // Never hide a hero who is standing behind it
    const covered =
      !dying && heroes.some((h) => h.y < y + 4 && h.y > y - getFoeHeight(bk) && Math.abs(h.x - x) < 30);
    if (covered) ctx.globalAlpha *= 0.5;
    ctx.drawImage(v.canvas, left + shakeX, floor - feet);
    if (this.hitFlashes && flash) {
      // A boss fills much of the room, so it blinks pale instead of solid white
      ctx.globalAlpha *= 0.45;
      ctx.drawImage(v.flash, left + shakeX, floor - feet);
    }
    ctx.restore();
  }

  private detonateSoloVolatile(e: EnemyEntity): void {
    if (e.detonated) return;
    e.detonated = true;
    e.hp = 0;
    if (e.dyingTimer <= 0) e.dyingTimer = 0.18;
    const radius = VOLATILE_BLAST_RADIUS;
    this.burstRings.push({
      x: e.x,
      y: e.y,
      maxRadius: radius,
      timer: 0.3,
      duration: 0.3,
      outerColor: PALETTE_HEX.crimson,
      innerColor: PALETTE_HEX.gold,
    });
    this.spawnBurst(e.x, e.y, 18, PALETTE_HEX.ember, 82, 2);
    this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.55);
    this.audio.sfxBossSlam();
    if (Math.hypot(this.px - e.x, this.py - e.y) <= radius + 5) {
      this.damagePlayer(VOLATILE_BLAST_PLAYER_DAMAGE, e.x, e.y, nameFoe(e));
    }
    const enemyDmg = getVolatileBlastEnemyDamage(this.wave);
    for (const other of this.enemies) {
      if (other.id === e.id || other.dyingTimer > 0) continue;
      if (Math.hypot(other.x - e.x, other.y - e.y) <= radius + other.radius) {
        const dir = normalizeVector(other.x - e.x, other.y - e.y);
        this.damageEnemy(other, enemyDmg, dir.x * 115, dir.y * 115, PALETTE_HEX.ember);
      }
    }
  }

  private drawShieldPlate(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    shieldAngle: number
  ): void {
    drawShieldPlateImpl(ctx, x, y, shieldAngle);
  }

  private drawVolatileFuse(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    fuseTimer: number
  ): void {
    drawVolatileFuseImpl(ctx, x, y, fuseTimer, this.elapsedTime);
  }

  private drawDirectionalPointers(
    ctx: CanvasRenderingContext2D,
    originX: number,
    originY: number,
    livingEnemies: Array<{ x: number; y: number }>,
    pendingCount: number,
    doors: readonly ChamberDoorDef[],
    doorsOpen: boolean
  ): void {
    const bob = Math.sin(this.elapsedTime * 7) * 1.5;
    const drawChevron = (tx: number, ty: number, color: string, distOverride?: number) => {
      const dx = tx - originX;
      const dy = ty - originY;
      const dist = Math.hypot(dx, dy);
      if (dist < (distOverride ?? 26)) return;
      const a = Math.atan2(dy, dx);
      const r = 18 + bob;
      const px = Math.round(originX + Math.cos(a) * r);
      const py = Math.round(originY + Math.sin(a) * r);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(a);
      ctx.fillStyle = PALETTE_HEX.ink;
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.lineTo(-3, -4);
      ctx.lineTo(-3, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(3, 0);
      ctx.lineTo(-2, -2.5);
      ctx.lineTo(-2, 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    if (doorsOpen && doors.length > 0) {
      for (const d of doors) {
        const col = d.isBossDoor
          ? PALETTE_HEX.crimson
          : d.isMerchantDoor
            ? PALETTE_HEX.gold
            : d.surprise
              ? PALETTE_HEX.violet
            : PALETTE_HEX.bone;
        drawChevron(d.triggerX, d.triggerY, col, 28);
      }
      return;
    }

    if (pendingCount === 0 && livingEnemies.length > 0 && livingEnemies.length <= 2) {
      for (const e of livingEnemies) {
        drawChevron(e.x, e.y, PALETTE_HEX.crimson, 46);
      }
    }
  }

  /** Ember Ward's circling embers, and the glint that says Patient Blade is ready. */
  private drawSkillAura(
    ctx: CanvasRenderingContext2D,
    hero: Vec2,
    upgrades: Partial<Record<UpgradeId, number>>,
    elapsed: number,
    heavyReady: boolean
  ): void {
    if (heavyReady) {
      ctx.save();
      ctx.globalAlpha = 0.55 + Math.sin(this.elapsedTime * 8) * 0.25;
      ctx.strokeStyle = PALETTE_HEX.gold;
      ctx.beginPath();
      ctx.ellipse(Math.round(hero.x), Math.round(hero.y) + 5, 10, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const orb of getWardOrbs(hero, upgrades.ember_ward ?? 0, elapsed)) {
      const x = Math.round(orb.x);
      const y = Math.round(orb.y);
      ctx.fillStyle = PALETTE_HEX.crimson;
      ctx.fillRect(x - 3, y - 2, 6, 4);
      ctx.fillRect(x - 2, y - 3, 4, 6);
      ctx.fillStyle = PALETTE_HEX.ember;
      ctx.fillRect(x - 2, y - 2, 4, 4);
      ctx.fillStyle = PALETTE_HEX.gold;
      ctx.fillRect(x - 1, y - 1, 2, 2);
    }
  }

  /** The Winter Crown's reach, and the Shade Cloak's decoy. */
  private drawRelicAura(
    ctx: CanvasRenderingContext2D,
    relics: readonly RelicId[],
    heroes: readonly Vec2[],
    decoy?: Decoy
  ): void {
    ctx.save();
    if (relics.includes('winter_crown')) {
      ctx.strokeStyle = RELIC_DEFS.winter_crown.accent;
      ctx.globalAlpha = 0.28 + Math.sin(this.elapsedTime * 3) * 0.08;
      ctx.setLineDash([3, 5]);
      ctx.lineDashOffset = -this.elapsedTime * 6;
      for (const h of heroes) {
        ctx.beginPath();
        ctx.arc(Math.round(h.x), Math.round(h.y), WINTER_CROWN_RADIUS, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    if (decoy) {
      const { classId, slot, weapon } =
        decoy.hero ?? { classId: this.selectedClass, slot: 0, weapon: this.selectedWeapon };
      const sprite = this.getHeroDashSprite(decoy.facing, classId, slot, Boolean(decoy.hero), weapon);
      const pad = sprite.height > 16 ? (sprite.height - 16) / 2 : 0;
      const x = Math.round(decoy.x);
      const y = Math.round(decoy.y);
      const fade = Math.min(1, decoy.life / 0.4);
      ctx.globalAlpha = 0.35 * fade;
      ctx.fillStyle = RELIC_DEFS.shade_cloak.accent;
      ctx.beginPath();
      ctx.ellipse(x, y + 5, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = (0.6 + Math.sin(this.elapsedTime * 14) * 0.15) * fade;
      ctx.drawImage(sprite.canvas, Math.round(x - sprite.width / 2), y + 5 - sprite.height + pad);
    }
    ctx.restore();
  }

  private drawHero(ctx: CanvasRenderingContext2D): void {
    // Flicker gently during i-frames
    if (
      this.heroDeathTimer <= 0 &&
      this.invulnTimer > 0 &&
      this.dashTimer <= 0 &&
      !this.special.cast &&
      Math.floor(this.elapsedTime * 22) % 2 === 0
    ) {
      ctx.globalAlpha = 0.45;
    }
    if (isVanished(this.special)) ctx.globalAlpha = VANISHED_ALPHA;

    // Active power-up rune aura beneath hero feet
    if (this.activePowerUp && this.heroDeathTimer <= 0) {
      this.drawPowerUpAura(ctx, this.px, this.py, this.activePowerUp);
    }

    // Contact shadow
    ctx.fillStyle = 'rgba(13, 8, 20, 0.55)';
    ctx.fillRect(
      Math.round(this.px - (this.heroDeathTimer > 0 ? 10 : 7)),
      Math.round(this.py + 3),
      this.heroDeathTimer > 0 ? 20 : 14,
      3
    );

    if (this.mode === 'playing' && !this.defeatActive && this.heroDeathTimer <= 0 && this.isAimLocked()) {
      this.drawAimLockChevron(ctx, this.px, this.py, this.facingAngle, PALETTE_HEX.gold);
    }

    const moving =
      this.mode === 'playing' &&
      this.heroDeathTimer <= 0 &&
      !this.isAimLocked() &&
      (Math.abs(this.getInputVector().x) > 0.05 || Math.abs(this.getInputVector().y) > 0.05);

    const heroSet = getHeroSpritesForClassAndSlot(this.selectedClass, 0, false, this.selectedWeapon);
    let variant: SpriteVariant;
    if (this.heroDeathTimer > 0) {
      variant = heroSet.downed;
    } else if (this.dashTimer > 0) {
      variant = this.getHeroDashSprite(this.facing);
    } else if (this.attackAnimTimer > 0) {
      const progress = 1 - this.attackAnimTimer / Math.max(0.01, this.attackAnimDuration);
      const frames =
        this.facing === 'up' ? heroSet.attackUp
          : this.facing === 'left' ? heroSet.attackSideFlip
            : this.facing === 'right' ? heroSet.attackSide
              : heroSet.attackDown;
      variant = getAttackFrame(frames, progress, this.attackAnimHand);
    } else if (this.pFlashTimer > 0.06) {
      variant = this.getHeroHurtSprite(this.facing);
    } else if (moving) {
      const wf = Math.floor(this.walkDist / HERO_STRIDE) % 4;
      if (this.facing === 'up') variant = heroSet.up[wf];
      else if (this.facing === 'left') variant = heroSet.sideFlip[wf];
      else if (this.facing === 'right') variant = heroSet.side[wf];
      else variant = heroSet.down[wf];
    } else {
      variant = this.getHeroIdleSprite(this.facing);
    }

    const img =
      this.hitFlashes && this.pFlashTimer > 0 && this.heroDeathTimer <= 0
        ? variant.flash
        : variant.canvas;
    const pad = variant.height > 16 ? (variant.height - 16) / 2 : 0;
    const dw = Math.round(variant.width * this.squashX);
    const dh = Math.round(variant.height * this.squashY);
    const dPad = Math.round(pad * this.squashY);
    const deathDrop = this.defeatActive
      ? Math.round(Math.min(1, this.defeatElapsed / 0.45) * 2)
      : this.heroDeathTimer > 0
        ? Math.round((1 - this.heroDeathTimer / 0.55) * 2)
        : 0;

    ctx.drawImage(
      img,
      Math.round(this.px - dw / 2),
      Math.round(this.py + 5 - dh + dPad + deathDrop - getLeapHeight(this.special)),
      dw,
      dh
    );
    ctx.globalAlpha = 1;
    if (this.mode === 'playing' && !this.defeatActive && this.attackStepTimer > 0 && this.attackStep === 2) {
      this.drawFinisherPrimedGlint(ctx, this.px, this.py);
    }
  }

  private drawPowerUpAura(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    buff: ActivePowerUp
  ): void {
    const warn = buff.remaining <= POWERUP_EXPIRE_WARN_SECONDS;
    if (warn && Math.floor(this.elapsedTime * 14) % 2 === 0) return;
    const def = POWERUP_DEFS[buff.id];
    const pulse = Math.sin(this.elapsedTime * 8) * 0.5 + 0.5;
    const rx = 7.5 + pulse * 1.6;
    const ry = 3.5 + pulse * 0.8;
    const cx = Math.round(x);
    const cy = Math.round(y + 4);
    ctx.save();
    ctx.globalAlpha = 0.24 + pulse * 0.16;
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.72;
    ctx.strokeStyle = def.accent;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawEnemyStatusTint(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    burning: boolean,
    chilled: boolean
  ): void {
    const cx = Math.round(x);
    const cy = Math.round(y);
    if (chilled) {
      ctx.save();
      ctx.globalAlpha = 0.34;
      ctx.fillStyle = PALETTE_HEX.cyan;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 6.5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = PALETTE_HEX.bone;
      ctx.fillRect(cx - 4 + (Math.floor(this.elapsedTime * 5) % 2), cy - 6, 1, 1);
      ctx.fillRect(cx + 3, cy - 3 - (Math.floor(this.elapsedTime * 4) % 2), 1, 1);
    }
    if (burning) {
      const flick = Math.floor(this.elapsedTime * 12) % 2;
      ctx.fillStyle = PALETTE_HEX.ember;
      ctx.fillRect(cx - 3 + flick, cy - 8, 2, 2);
      ctx.fillRect(cx + 2 - flick, cy - 6, 2, 2);
      ctx.fillStyle = PALETTE_HEX.gold;
      ctx.fillRect(cx - 2 + flick, cy - 7, 1, 1);
    }
  }

  private drawEliteAura(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    isChampion: boolean
  ): void {
    const pulse = Math.sin(this.elapsedTime * (isChampion ? 7 : 5)) * 0.5 + 0.5;
    const rx = (isChampion ? 9.5 : 8) + pulse * 1.6;
    const ry = (isChampion ? 4.8 : 4) + pulse * 0.8;
    const cx = Math.round(x);
    const cy = Math.round(y + 4);

    ctx.save();
    ctx.globalAlpha *= isChampion ? 0.34 + pulse * 0.22 : 0.24 + pulse * 0.16;
    ctx.fillStyle = isChampion ? PALETTE_HEX.gold : PALETTE_HEX.violet;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha *= 1.8;
    ctx.strokeStyle = isChampion ? PALETTE_HEX.gold : PALETTE_HEX.ember;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Orbiting pixel ember sparks for champions
    if (isChampion) {
      ctx.fillStyle = PALETTE_HEX.gold;
      for (let i = 0; i < 2; i++) {
        const a = this.elapsedTime * 3.5 + i * Math.PI;
        const sx = Math.round(cx + Math.cos(a) * rx);
        const sy = Math.round(cy + Math.sin(a) * ry);
        ctx.fillRect(sx, sy - 1, 2, 2);
      }
    }
    ctx.restore();
  }

  private drawEliteCrown(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    isChampion: boolean
  ): void {
    const cx = Math.round(x);
    const bob = Math.round(Math.sin(this.elapsedTime * 6 + x * 0.1) * 0.8);
    if (isChampion) {
      const top = Math.round(y - 20 + bob);
      // Ink outline
      ctx.fillStyle = PALETTE_HEX.ink;
      ctx.fillRect(cx - 4, top, 9, 5);
      // Gold crown spikes & band
      ctx.fillStyle = PALETTE_HEX.gold;
      ctx.fillRect(cx - 3, top + 2, 7, 2);
      ctx.fillRect(cx - 3, top + 1, 1, 1);
      ctx.fillRect(cx, top, 1, 2);
      ctx.fillRect(cx + 3, top + 1, 1, 1);
      // Ruby center jewel
      ctx.fillStyle = PALETTE_HEX.crimson;
      ctx.fillRect(cx, top + 2, 1, 1);
    } else {
      const top = Math.round(y - 19 + bob);
      // Crisp glowing diamond pip for elites
      ctx.fillStyle = PALETTE_HEX.ink;
      ctx.fillRect(cx - 2, top + 1, 5, 3);
      ctx.fillRect(cx - 1, top, 3, 5);
      ctx.fillStyle = PALETTE_HEX.ember;
      ctx.fillRect(cx - 1, top + 1, 3, 3);
      ctx.fillStyle = PALETTE_HEX.gold;
      ctx.fillRect(cx, top + 2, 1, 1);
    }
  }

  /**
   * Plays an attack in order. Most foes strike at the moment their windup ends, so the blow is
   * shown over the start of what follows it.
   */
  private getAttackPose(id: number, state: EnemyEntity['state']): FoePose | null {
    let motion = this.foeMotions.get(id);
    if (motion?.state !== state) {
      if (this.foeMotions.size > 80) this.foeMotions.clear();
      motion = { state, since: this.elapsedTime, struck: motion?.state === 'telegraph' && state !== 'telegraph' };
      this.foeMotions.set(id, motion);
    }
    const age = this.elapsedTime - motion.since;
    if (state === 'telegraph') return age < FOE_DRAW_BACK_SECONDS ? 'windup' : 'windup1';
    if (motion.struck && age < FOE_STRIKE_SECONDS) return 'attack';
    if (motion.struck && age < FOE_FOLLOW_SECONDS) return 'attack1';
    return state === 'idle' ? null : state === 'attack' ? 'attack1' : 'recover';
  }

  /** Which drawing shows what this enemy is doing. */
  private getFoeFrame(e: FoeDrawData, dyingProgress: number): FoeFrame {
    if (dyingProgress >= 0) return dyingProgress < 0.5 ? 'defeat0' : 'defeat1';
    const flip = (speed: number) => Math.floor(this.elapsedTime * speed + e.id) % 2 === 0;
    switch (e.kind) {
      case 'slime':
      case 'miniSlime':
        return e.lunging ? 'attack' : getHopFrame(e.hopPhase);
      case 'volatile': {
        // Throbs faster and faster until it bursts
        const fuse = e.fuseTimer ?? 0;
        if (fuse > 0) return Math.sin(fuse * fuse * 30) > 0 ? 'windup1' : 'windup';
        return getHopFrame(e.hopPhase);
      }
      case 'shieldbearer': {
        const left = (e.swingTimer ?? 0) / SHIELDBEARER_SWING_SECONDS;
        // His touch already hurt, so there is no time to draw back slowly
        if (left > 0) return left > 0.92 ? 'windup1' : left > 0.72 ? 'attack' : left > 0.3 ? 'attack1' : 'recover';
        return WALK_CYCLE[Math.floor(this.elapsedTime * 7 + e.id) % 4];
      }
      case 'rimeRam':
        if (e.state === 'telegraph') return flip(8) ? 'windup' : 'windup1';
        if (e.state === 'attack') return flip(11) ? 'attack' : 'attack1';
        if (e.state === 'recover') return 'recover';
        break;
      case 'bat':
        // Beats its wings hard all through the dive
        if (e.state === 'attack') return flip(16) ? 'attack' : 'attack1';
    }
    const pose = this.getAttackPose(e.id, e.state);
    if (pose) return pose;
    if (e.kind === 'skeleton' || e.kind === 'bat') {
      const speed = e.kind === 'bat' ? 18 : 8;
      return WALK_CYCLE[Math.floor(this.elapsedTime * speed + e.id) % 4];
    }
    const phase = ((e.hopPhase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return WALK_CYCLE[Math.floor(phase / (Math.PI / 2)) % 4];
  }

  /** The mark of the shieldbearer's sword, on top of everyone so the hero does not hide it. */
  private drawFoeCut(
    ctx: CanvasRenderingContext2D,
    e: { swingTimer?: number; facingLeft: boolean },
    x: number,
    y: number
  ): void {
    const timer = (e.swingTimer ?? 0) - (SHIELDBEARER_SWING_SECONDS - FOE_CUT_SECONDS);
    if (timer <= 0) return;
    this.drawSlashArc(ctx, {
      x,
      y: y - 6,
      angle: e.facingLeft ? Math.PI : 0,
      radius: 21,
      timer,
      duration: FOE_CUT_SECONDS,
      color: PALETTE_HEX.crimson,
      sweep: Math.PI * 0.6,
      // Always from above downwards, like the sword
      handIndex: e.facingLeft ? 0 : 1,
    });
  }

  /** The hero's shadow uses the hero's own pictures, attack and all. */
  private drawMirrorShade(
    ctx: CanvasRenderingContext2D,
    e: FoeDrawData,
    x: number,
    y: number,
    dyingProgress: number,
    hit: boolean
  ): void {
    const set = getHeroSpritesForClassAndSlot(e.heroClass ?? 'knight', e.heroSlot ?? 0, this.isCoop, e.heroWeapon);
    const facing = getFacing(Math.atan2(e.aimY - y, e.aimX - x));
    const pick = <T,>(down: T, up: T, side: T, flip: T): T =>
      facing === 'down' ? down : facing === 'up' ? up : facing === 'right' ? side : flip;
    let sprite: SpriteVariant;
    if (dyingProgress >= 0) sprite = set.downed;
    else if (e.state === 'telegraph' || e.state === 'attack') {
      const progress = e.state === 'telegraph' ? 0.05 : 0.2 + (1 - e.stateTimer / MIRROR_STRIKE_SECONDS) * 0.7;
      sprite = getAttackFrame(pick(set.attackDown, set.attackUp, set.attackSide, set.attackSideFlip), progress, 0);
    } else if (e.state === 'recover') sprite = pick(set.downIdle, set.upIdle, set.sideIdle, set.sideIdleFlip)[0];
    else sprite = pick(set.down, set.up, set.side, set.sideFlip)[Math.floor(this.elapsedTime * 8) % 4];

    const pad = sprite.height > 16 ? (sprite.height - 16) / 2 : 0;
    const shake = e.state === 'telegraph' && dyingProgress < 0 ? Math.floor(this.elapsedTime * 24) % 2 : 0;
    const left = Math.round(x - sprite.width / 2) + shake;
    const top = Math.round(y + 5 - sprite.height + pad);
    ctx.fillStyle = 'rgba(80, 30, 130, 0.5)';
    ctx.fillRect(Math.round(x - 8), Math.round(y + 3), 16, 4);
    if (this.hitFlashes && hit) ctx.drawImage(sprite.flash, left, top);
    else ctx.drawImage(getShadowCanvas(sprite), left - 1, top - 1);
  }

  /** Draws any enemy except a boss, for solo and co-op alike. `hit` is the white blink when hurt. */
  private drawFoe(
    ctx: CanvasRenderingContext2D,
    look: Exclude<EnemyKind, 'boss'>,
    e: FoeDrawData,
    x: number,
    y: number,
    dyingProgress: number,
    hit: boolean
  ): void {
    if (look === 'mirrorShade') {
      this.drawMirrorShade(ctx, e, x, y, dyingProgress, hit);
      return;
    }
    const alive = dyingProgress < 0;
    const v = getFoeSprite(look, this.getFoeFrame(e, dyingProgress));
    const areaFoe = isBiomeFoe(look) || isDeepFoe(look);
    const fuse = alive ? (e.fuseTimer ?? 0) : 0;
    // Area enemies have their own attack warnings, so they skip the flicker
    const flicker =
      alive && ((!areaFoe && e.state === 'telegraph') || fuse > 0) && Math.floor(this.elapsedTime * 18) % 2 === 0;
    const flash = this.hitFlashes && (hit || flicker);

    const bobbing = alive && e.state === 'idle' ? Math.max(0, Math.sin(e.hopPhase)) : 0;
    let lift = Math.round(bobbing * (HOP_HEIGHT[look] ?? 0));
    if (look === 'bat') {
      lift = alive ? 6 - Math.round(Math.sin(this.elapsedTime * 11 + e.id) * 2) : Math.round((1 - dyingProgress) * 6);
    } else if (look === 'lanternWisp' && alive) lift += 5;
    const shake =
      alive && areaFoe && e.state === 'telegraph' && look !== 'tombShade' ? Math.floor(this.elapsedTime * 24) % 2 : 0;

    if (fuse > 0) this.drawVolatileFuse(ctx, x, y, fuse);

    const shadow = look === 'miniSlime' ? 10 : look === 'bat' || look === 'lanternWisp' ? 12 : 18;
    ctx.save();
    if (look === 'tombShade' && alive && e.state === 'telegraph') {
      ctx.globalAlpha *= Math.max(0.15, Math.min(1, e.stateTimer / SHADE_WINDUP_SECONDS));
    }
    ctx.fillStyle = 'rgba(13, 8, 20, 0.48)';
    ctx.fillRect(Math.round(x - shadow / 2), Math.round(y + 3), shadow, 4);
    ctx.translate(Math.round(x) + shake, Math.round(y + 5 - lift));
    // Only these are drawn turned to one side; the others face the camera
    const turns = look === 'rimeRam' || look === 'skeleton' || look === 'shieldbearer';
    const faceLeft = look === 'rimeRam' && e.state === 'attack' ? e.aimX < 0 : e.facingLeft;
    if (turns && faceLeft) ctx.scale(-1, 1);
    ctx.drawImage(flash ? v.flash : v.canvas, -FOE_FRAME.size / 2, -FOE_FRAME.feet);
    if (look === 'rimeRam' && alive && e.state === 'attack') {
      // Snow kicked up behind the hooves
      for (let i = 0; i < 4; i++) {
        const t = (this.elapsedTime * 4 + i / 4) % 1;
        const size = t < 0.5 ? 3 : 2;
        ctx.globalAlpha = 0.8 * (1 - t);
        ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#9be4ff';
        ctx.fillRect(Math.round(-15 - t * 14), Math.round(-3 - t * (3 + i * 2)), size, size);
      }
    }
    if (look === 'rimeRam' && alive && e.state === 'recover') {
      for (let i = 0; i < 3; i++) {
        const a = this.elapsedTime * 6 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = PALETTE_HEX.gold;
        ctx.fillRect(Math.round(8 + Math.cos(a) * 7), Math.round(-20 + Math.sin(a) * 2), 1, 1);
      }
    }
    ctx.restore();

    if (look === 'shieldbearer' && alive && e.shieldAngle !== undefined) {
      this.drawShieldPlate(ctx, x, y, e.shieldAngle);
    }
  }

  private playRelicFx(ev: { relicId: RelicId; x: number; y: number; radius?: number }): void {
    const { accent } = RELIC_DEFS[ev.relicId];
    this.burstRings.push({
      x: ev.x,
      y: ev.y,
      maxRadius: ev.radius ?? 22,
      timer: 0.3,
      duration: 0.3,
      outerColor: accent,
      innerColor: PALETTE_HEX.gold,
    });
    this.spawnBurst(ev.x, ev.y, 14, accent, 62, 2);
    if (ev.relicId === 'toad_gullet') {
      this.spawnFloatText('GULP! +1HP', ev.x, ev.y - 14, PALETTE_HEX.slime);
      this.audio.sfxLavaSizzle();
    } else if (ev.relicId === 'cracked_hourglass') {
      this.spawnFloatText('SECOND CHANCE', ev.x, ev.y - 16, accent);
      this.shakeTrauma = 1;
      this.audio.sfxShatter();
    } else if (ev.relicId === 'shade_cloak') {
      this.audio.sfxSwing();
    } else if (ev.relicId === 'martyrs_bell') {
      this.audio.sfxBell();
    }
  }

  private playFoeFx(ev: { fx: FoeFx; x: number; y: number; radius?: number; healed?: Vec2[]; to?: Vec2 }): void {
    if (ev.fx === 'raise') {
      this.spawnBurst(ev.x, ev.y, 12, '#6fe0a8', 46);
      this.audio.sfxSummon();
    } else if (ev.fx === 'stomp') {
      this.burstRings.push({
        x: ev.x,
        y: ev.y,
        maxRadius: ev.radius ?? 46,
        timer: 0.3,
        duration: 0.3,
        outerColor: PALETTE_HEX.steel,
        innerColor: PALETTE_HEX.bone,
      });
      this.spawnBurst(ev.x, ev.y + 6, 18, PALETTE_HEX.steel, 84, 2);
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.4);
      this.audio.sfxBossSlam();
    } else if (ev.fx === 'beam' && ev.to) {
      this.wispBeams.push({ x: ev.x, y: ev.y, to: ev.to, timer: 0.22 });
      this.spawnBurst(ev.to.x, ev.to.y, 8, PALETTE_HEX.gold, 48);
      this.audio.sfxCastBolt();
    } else if (ev.fx === 'mirror_cut' && ev.to) {
      this.slashes.push({
        id: this.nextId++,
        x: ev.x,
        y: ev.y - 4,
        angle: Math.atan2(ev.to.y - ev.y, ev.to.x - ev.x),
        radius: ev.radius ?? MIRROR_CUT_RADIUS,
        timer: MIRROR_STRIKE_SECONDS,
        duration: MIRROR_STRIKE_SECONDS,
        color: '#a86be0',
        sweep: Math.PI * 0.8,
      });
      this.audio.sfxSwing();
    } else if (ev.fx === 'mirror_quake') {
      const cracks = createSpecialVisual({ fx: 'slam', x: ev.x, y: ev.y, radius: ev.radius });
      if (cracks) this.specialVisuals.push(cracks);
      this.shockwaveRing(ev.x, ev.y, ev.radius ?? MIRROR_QUAKE_RADIUS, '#a86be0');
      this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.6);
      this.audio.sfxBossSlam();
    } else if (ev.fx === 'phase') {
      this.spawnBurst(ev.x, ev.y, 34, PALETTE_HEX.ember, 120, 2);
      this.spawnBurst(ev.x, ev.y, 20, PALETTE_HEX.gold, 90, 2);
      this.shakeTrauma = 1;
      this.audio.sfxLavaErupt();
      this.audio.sfxBossSlam();
    } else if (ev.fx === 'strike') {
      this.spawnBurst(ev.x, ev.y, 14, PALETTE_HEX.violet, 62);
      this.audio.sfxSwing();
    } else if (ev.fx === 'puff') {
      this.burstRings.push({
        x: ev.x,
        y: ev.y,
        maxRadius: ev.radius ?? sporeRadius(),
        timer: 0.35,
        duration: 0.35,
        outerColor: '#e0668c',
        innerColor: PALETTE_HEX.slime,
      });
      this.spawnBurst(ev.x, ev.y, 18, '#e0668c', 70);
      for (const h of ev.healed ?? []) {
        this.spawnFloatText('HEAL', h.x, h.y - 12, PALETTE_HEX.slime);
        this.spawnBurst(h.x, h.y, 5, PALETTE_HEX.slime, 26);
      }
      this.audio.sfxSummon();
    } else {
      this.spawnBurst(ev.x, ev.y, ev.fx === 'crash' ? 14 : 8, '#dff4ff', 58);
      this.shakeTrauma = Math.min(1, this.shakeTrauma + (ev.fx === 'crash' ? 0.3 : 0.16));
      this.audio.sfxShatter();
    }
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: EnemyEntity): void {
    const dyingDuration = e.kind === 'boss' ? 0.72 : 0.28;
    const dyingProgress =
      e.dyingTimer > 0 ? Math.max(0, Math.min(1, 1 - e.dyingTimer / dyingDuration)) : -1;
    if (dyingProgress >= 0) {
      ctx.globalAlpha = Math.max(0, 1 - dyingProgress * 0.92);
    }

    const flash =
      this.hitFlashes &&
      (e.flashTimer > 0 || (e.state === 'telegraph' && Math.floor(this.elapsedTime * 18) % 2 === 0));

    if ((e.isElite || e.isChampion) && dyingProgress < 0) {
      this.drawEliteAura(ctx, e.x, e.y, Boolean(e.isChampion));
    }

    if (e.kind === 'boss') {
      // The Tyrant's ground marks are its warning, so it skips the windup flicker
      const bossFlash = e.bossKind === 'ember_tyrant' ? e.flashTimer > 0 : flash;
      this.drawBossSprite(ctx, e.id, e.bossKind, e.state, bossFlash, e.x, e.y, dyingProgress, e.spawnAnimTimer ?? 0, [
        { x: this.px, y: this.py },
      ]);
    } else {
      const reach = e.kind === 'miniSlime' ? 44 : 56;
      const lunging = Math.sin(e.hopPhase) > 0.65 && Math.hypot(this.px - e.x, this.py - e.y) < reach;
      this.drawFoe(ctx, e.kind, { ...e, lunging }, e.x, e.y, dyingProgress, e.flashTimer > 0);
    }

    // Crown and health bar sit above the head
    const headLift = e.kind === 'boss' ? 0 : getHeadHeight(e.kind) - 15;
    if ((e.isElite || e.isChampion) && e.kind !== 'boss' && e.dyingTimer <= 0) {
      this.drawEliteCrown(ctx, e.x, e.y - headLift, Boolean(e.isChampion));
    }

    // Mini health bar above damaged non-boss enemies (or always for Champions)
    if (e.kind !== 'boss' && (e.hp < e.maxHp || e.isChampion) && e.dyingTimer <= 0) {
      const bw = e.kind === 'miniSlime' ? 8 : 12;
      const ratio = Math.max(0, e.hp / e.maxHp);
      ctx.fillStyle = PALETTE_HEX.ink;
      ctx.fillRect(Math.round(e.x - bw / 2), Math.round(e.y - 13 - headLift), bw, 2);
      ctx.fillStyle = PALETTE_HEX.crimson;
      ctx.fillRect(Math.round(e.x - bw / 2), Math.round(e.y - 13 - headLift), Math.ceil(bw * ratio), 2);
    }

    if (e.dyingTimer <= 0 && (e.burnTimer > 0 || e.slowTimer > 0)) {
      this.drawEnemyStatusTint(ctx, e.x, e.y, e.burnTimer > 0, e.slowTimer > 0);
    }

    ctx.globalAlpha = 1;
  }

  private drawSlashArc(ctx: CanvasRenderingContext2D, sl: Omit<SlashArcEffect, 'id'>): void {
    drawSlashArcImpl(ctx, sl);
  }

  private drawMiniText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    color: string,
    centered = false
  ): void {
    drawMiniTextImpl(ctx, text, x, y, color, centered);
  }

  private pollLocalUpgradeInputs(): void {
    const room = this.localCoopRoom;
    if (!room) return;
    const states = room.getIndividualUpgradeStates();
    let changed = false;
    for (const st of states) {
      const dev = this.localPlayerDevices.get(st.playerId);
      if (!dev) continue;
      const menu = this.localInput.sampleMenuInput(dev);
      if (st.lockedIndex !== null) {
        if (menu.cancel) {
          room.unlockIndividualUpgrade(st.playerId);
          this.audio.sfxMenuClick();
          changed = true;
        }
        continue;
      }
      if (st.choices.length === 0) continue;
      const cur = this.localUpgradeCursors.get(st.playerId) ?? 0;
      if (menu.left || menu.up) {
        this.localUpgradeCursors.set(st.playerId, (cur + st.choices.length - 1) % st.choices.length);
        this.audio.sfxMenuClick();
        changed = true;
      } else if (menu.right || menu.down) {
        this.localUpgradeCursors.set(st.playerId, (cur + 1) % st.choices.length);
        this.audio.sfxMenuClick();
        changed = true;
      } else if (menu.confirm) {
        const finalized = room.lockIndividualUpgrade(st.playerId, cur);
        this.audio.sfxMenuClick();
        changed = true;
        if (finalized) {
          const events = room.drainEvents();
          this.netSnapshot = room.getSnapshot(true);
          this.localUpgradeCursors.clear();
          this.handleNetEvents(events);
          this.mode = 'playing';
          this.syncMusicState();
          this.syncBodyState();
          break;
        }
      }
    }
    if (changed) {
      this.emitHud();
    }
  }

  private updateLocalCoop(dt: number): void {
    const room = this.localCoopRoom;
    if (!room) return;

    const activeDevices = Array.from(this.localPlayerDevices.values());
    if (this.localInput.didAnyPadPressPause(activeDevices)) {
      if (!this.localPauseLatch) {
        this.localPauseLatch = true;
        this.localInput.endFrame();
        this.togglePause();
        return;
      }
    } else {
      this.localPauseLatch = false;
    }

    for (const [pid, dev] of this.localPlayerDevices.entries()) {
      const frame = this.localInput.sampleDevice(dev);
      room.setPlayerInput(pid, frame.dx, frame.dy, frame.slash, frame.dash, frame.aimLock, frame.special);
    }
    this.localInput.endFrame();

    room.step(dt);
    const snap = room.getSnapshot(true);
    this.netSnapshot = snap;

    const events = room.drainEvents();
    if (events.length > 0) {
      this.handleNetEvents(events);
    }
    this.coopSaveTimer -= dt;
    if (this.coopSaveTimer <= 0 || events.some((ev) => COOP_SAVE_EVENTS.has(ev.type))) {
      this.saveCoopRun();
    }

    // Zero-latency direct placement (no smoothing buffer in local co-op)
    const seenPlayers = new Set<string>();
    for (const p of snap.players) {
      seenPlayers.add(p.id);
      let interp = this.interpPlayers.get(p.id);
      if (!interp) {
        interp = { x: p.x, y: p.y, walkDist: 0 };
        this.interpPlayers.set(p.id, interp);
      } else {
        const moveDist = Math.hypot(p.x - interp.x, p.y - interp.y);
        interp.x = p.x;
        interp.y = p.y;
        if (p.moving && !p.downed) {
          interp.walkDist += Math.max(moveDist, dt * 12);
        }
      }
      if (p.downed) {
        if (!this.coopDownedPlayerIds.has(p.id)) {
          this.coopDownedPlayerIds.add(p.id);
          const allDown = snap.players.length > 0 && snap.players.every((pl) => pl.downed);
          if (!allDown && !this.defeatActive) {
            const clsDef = CLASS_DEFS[p.classId];
            this.showStoryBanner(
              'hero_downed',
              'hero',
              clsDef.name,
              CLASS_STORY[p.classId].downed,
              clsDef.accent,
              2.4,
              { kind: 'hero', playerId: p.id, fallbackX: p.x, fallbackY: p.y, headOffsetY: 13 }
            );
          }
        }
      } else {
        this.coopDownedPlayerIds.delete(p.id);
      }
    }
    for (const id of this.interpPlayers.keys()) {
      if (!seenPlayers.has(id)) this.interpPlayers.delete(id);
    }

    const seenEnemies = new Set<number>();
    for (const e of snap.enemies) {
      seenEnemies.add(e.id);
      const prev = this.interpEnemies.get(e.id);
      if (!prev) {
        this.interpEnemies.set(e.id, { x: e.x, y: e.y });
        if (e.kind === 'boss' && !e.dying) {
          this.coopBossSpawnTimers.set(e.id, 0.65);
        }
      } else {
        prev.x = e.x;
        prev.y = e.y;
      }
      if (e.dying) {
        this.coopEnemyDeathTimers.set(e.id, (this.coopEnemyDeathTimers.get(e.id) ?? 0) + dt);
      } else {
        this.coopEnemyDeathTimers.delete(e.id);
        if (
          e.kind === 'boss' &&
          e.hp > 0 &&
          e.hp <= e.maxHp * 0.5 &&
          !this.bossHalfSpokenIds.has(e.id)
        ) {
          this.bossHalfSpokenIds.add(e.id);
          const bKind = e.bossKind ?? this.activeBossKind ?? 'crypt_knight';
          const bDef = getBossDef(bKind);
          this.showStoryBanner(
            'boss_mid',
            'boss',
            bDef.name,
            BOSS_STORY[bKind].halfHp,
            bDef.accent,
            2.8,
            { kind: 'boss', entityId: e.id, fallbackX: e.x, fallbackY: e.y }
          );
        }
      }
    }
    if (snap.inMerchantRoom && snap.pedestals) {
      for (const pk of snap.pedestals) {
        if (pk.purchased || pk.kind !== 'shrine' || !pk.curseId) continue;
        if (this.whisperedShrineIds.has(pk.id)) continue;
        const near = snap.players.some(
          (pl) => !pl.downed && Math.hypot(pl.x - pk.x, pl.y - pk.y) <= SHRINE_WHISPER_RADIUS
        );
        if (near) {
          this.whisperedShrineIds.add(pk.id);
          const def = CURSE_DEFS[pk.curseId];
          this.showStoryBanner(
            'shrine_whisper',
            'shrine',
            def.name,
            SHRINE_STORY[pk.curseId].whisper,
            def.accent,
            3.0,
            { kind: 'shrine', entityId: pk.id, fallbackX: pk.x, fallbackY: pk.y, headOffsetY: 16 }
          );
          break;
        }
      }
    }
    for (const id of this.interpEnemies.keys()) {
      if (!seenEnemies.has(id)) {
        this.interpEnemies.delete(id);
        this.coopBossSpawnTimers.delete(id);
        this.coopEnemyDeathTimers.delete(id);
      }
    }

    const seenProj = new Set<number>();
    for (const pr of snap.projectiles) {
      if (pr.id === undefined) continue;
      seenProj.add(pr.id);
      const prev = this.interpProjectiles.get(pr.id);
      if (!prev) {
        this.interpProjectiles.set(pr.id, { x: pr.x, y: pr.y });
      } else {
        prev.x = pr.x;
        prev.y = pr.y;
      }
    }
    for (const id of this.interpProjectiles.keys()) {
      if (!seenProj.has(id)) this.interpProjectiles.delete(id);
    }

    this.updateEffects(dt);
    this.updateParticles(dt);
    this.lavaEmberTimer -= dt;
    if (this.lavaEmberTimer <= 0) {
      this.lavaEmberTimer = 0.24;
      this.spawnLavaEmbers(snap.lava);
    }
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      sw.radius = 8 + (sw.maxRadius - 8) * (1 - Math.max(0, sw.life / sw.duration));
      if (sw.life <= 0) this.shockwaves.splice(i, 1);
    }

    this.localHudEmitTimer -= dt;
    if (this.localHudEmitTimer <= 0) {
      this.localHudEmitTimer = 0.06;
      this.emitHud();
    }
  }

  private spawnLavaEmbers(pools: readonly LavaPoolDef[]): void {
    for (const pool of pools) {
      if (pool.phase !== 'active' || Math.random() >= 0.45) continue;
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        if (p.active) continue;
        p.active = true;
        p.x = pool.x + 3 + Math.random() * 10;
        p.y = pool.y + 3 + Math.random() * 9;
        p.vx = (Math.random() - 0.5) * 6;
        p.vy = -12 - Math.random() * 10;
        p.maxLife = 0.35 + Math.random() * 0.25;
        p.life = p.maxLife;
        p.size = 1;
        p.color = Math.random() < 0.5 ? PALETTE_HEX.gold : PALETTE_HEX.ember;
        p.gravity = 0;
        break;
      }
    }
  }

  private drawLavaPools(ctx: CanvasRenderingContext2D, pools: readonly LavaPoolDef[]): void {
    drawLavaPoolsImpl(ctx, pools, this.sprites.lavaWarn, this.sprites.lava, this.elapsedTime);
  }

  private renderCoop(ctx: CanvasRenderingContext2D, snap: NetRoomSnapshot): void {
    const biomeId = snap.biome ?? 'crypt';
    const shapeId = snap.roomShape ?? 'hall';
    this.ensureRoomBackground(biomeId, shapeId);
    const activeBiome = BIOME_DEFS[biomeId];
    ctx.drawImage(this.roomBg, 0, 0);

    // Spikes synced to server wave layout timer
    for (let i = 0; i < snap.spikes.length; i++) {
      const trap = snap.spikes[i];
      const st = isSpikePhaseDangerous(snap.spikeElapsed + trap.phaseOffset);
      const img =
        st === 'on'
          ? this.sprites.spikeOn
          : st === 'warn'
            ? Math.floor(this.elapsedTime * 14) % 2 === 0
              ? this.sprites.spikeWarn
              : this.sprites.spikeOff
            : this.sprites.spikeOff;
      ctx.drawImage(img, trap.x, trap.y);
    }

    // Lava pools synced from Co-op server
    this.drawLavaPools(ctx, snap.lava);

    // Shifting floor sockets & telegraphs
    this.drawShiftBlockFloor(ctx, snap.shiftBlocks ?? []);

    // Chamber archway doors
    this.drawChamberDoors(
      ctx,
      snap.doors ?? [],
      Boolean(snap.doorsOpen),
      snap.pendingDoorId ?? null,
      snap.doorCountdown ?? 0
    );

    if (snap.inMerchantRoom) {
      ctx.save();
      ctx.fillStyle = 'rgba(247, 207, 79, 0.06)';
      ctx.fillRect(ROOM_LEFT, ROOM_TOP, ROOM_RIGHT - ROOM_LEFT, ROOM_BOTTOM - ROOM_TOP);
      ctx.restore();
      drawMerchantKeeperImpl(ctx, MERCHANT_NPC_X, MERCHANT_NPC_Y, this.elapsedTime);
    }
    if (snap.surprise) {
      const first = snap.players[0];
      const reflected = this.getHeroIdleSprite('down', first?.classId ?? 'knight', first?.slot ?? 0, true, first?.weapon);
      drawSurpriseRoom(ctx, snap.surprise, this.elapsedTime, getShadowCanvas(reflected));
    }
    drawSpecialGround(ctx, this.specialVisuals);
    this.drawPedestals(
      ctx,
      snap.pedestals ?? [],
      snap.teamCoins,
      snap.players.filter((p) => !p.downed).map((p) => ({ x: p.x, y: p.y }))
    );

    // Flames
    for (const f of snap.flames) {
      const r = 4 + (Math.floor(this.elapsedTime * 12 + f.x) % 2);
      ctx.fillStyle = 'rgba(232, 106, 36, 0.72)';
      ctx.fillRect(Math.round(f.x - r), Math.round(f.y - r / 2), r * 2, r);
      ctx.fillStyle = 'rgba(247, 207, 79, 0.85)';
      ctx.fillRect(Math.round(f.x - r / 2), Math.round(f.y - r / 2), r, Math.max(2, r - 1));
    }

    // Shockwaves
    for (const sw of this.shockwaves) {
      const alpha = Math.max(0.2, sw.life / sw.duration);
      ctx.strokeStyle = `rgba(247, 207, 79, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(Math.round(sw.x), Math.round(sw.y), Math.round(sw.radius), 0, Math.PI * 2);
      ctx.stroke();
    }

    // Torches
    const torchFrame = Math.floor(this.elapsedTime * 9) % 4;
    for (const t of TORCH_POSITIONS) {
      const flicker = Math.round(Math.sin(this.elapsedTime * 11 + t.x) * 2);
      ctx.drawImage(this.sprites.torch[torchFrame], Math.round(t.x - 8), Math.round(t.y - 6));
      const rOuter = 26 + flicker;
      const rMid = 16 + Math.round(flicker * 0.5);
      ctx.fillStyle = activeBiome.torchOuter;
      ctx.fillRect(t.x - rOuter, t.y + 4 - rOuter + 6, rOuter * 2, (rOuter - 6) * 2);
      ctx.fillRect(t.x - rOuter + 6, t.y + 4 - rOuter, (rOuter - 6) * 2, rOuter * 2);
      ctx.fillStyle = activeBiome.torchInner;
      ctx.fillRect(t.x - rMid, t.y + 2 - rMid + 4, rMid * 2, (rMid - 4) * 2);
      ctx.fillRect(t.x - rMid + 4, t.y + 2 - rMid, (rMid - 4) * 2, rMid * 2);
    }

    // Pickups
    for (const pk of snap.pickups) {
      const bob = Math.round(Math.sin(pk.phase) * 1.4);
      const sx = Math.round(pk.x - 4);
      const sy = Math.round(pk.y - 4 + bob);
      if (pk.kind === 'coin') {
        ctx.drawImage(this.sprites.coin[Math.floor(this.elapsedTime * 8 + pk.phase) % 2], sx, sy);
      } else if (pk.kind === 'xp') {
        ctx.drawImage(this.sprites.xpGem[Math.floor(this.elapsedTime * 7 + pk.phase) % 2], sx, sy);
      } else if (pk.kind === 'powerup' && pk.powerUpId) {
        const blinkHide =
          pk.ttl !== undefined &&
          pk.ttl < POWERUP_BLINK_SECONDS &&
          Math.floor(this.elapsedTime * 14) % 2 === 0;
        if (!blinkHide) {
          const def = POWERUP_DEFS[pk.powerUpId];
          const frame = Math.floor(this.elapsedTime * 6 + pk.phase) % 2;
          ctx.save();
          ctx.globalAlpha = 0.25 + Math.sin(this.elapsedTime * 8 + pk.phase) * 0.1;
          ctx.fillStyle = def.accent;
          ctx.beginPath();
          ctx.ellipse(Math.round(pk.x), Math.round(pk.y + 3), 7, 3.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          ctx.drawImage(
            this.sprites.powerUps[pk.powerUpId][frame],
            Math.round(pk.x - 5),
            Math.round(pk.y - 6 + bob)
          );
        }
      } else {
        const frame = Math.floor(this.elapsedTime * 4 + pk.phase) % 2;
        ctx.drawImage(this.sprites.heartFrames[frame], sx, sy);
      }
    }

    // Afterimages
    this.drawRelicAura(ctx, snap.relics ?? [], snap.players.filter((p) => !p.downed), snap.decoy);
    for (const p of snap.players) {
      if (p.downed) continue;
      this.drawSkillAura(
        ctx,
        p,
        p.activeUpgrades ?? snap.activeUpgrades,
        snap.elapsedTime,
        Boolean(p.heavyReady)
      );
      if (p.specialRatio >= 1) {
        drawSpecialReady(ctx, p, SPECIAL_DEFS[p.classId].accent, this.elapsedTime);
      }
    }
    for (const ai of this.afterimages) {
      ctx.save();
      ctx.globalAlpha = (ai.life / ai.maxLife) * 0.4;
      const sprite = this.getHeroDashSprite(
        ai.facing,
        ai.classId ?? this.selectedClass,
        ai.slot ?? 0,
        true
      );
      const pad = sprite.height > 16 ? (sprite.height - 16) / 2 : 0;
      ctx.drawImage(
        sprite.flash,
        Math.round(ai.x - sprite.width / 2),
        Math.round(ai.y + 5 - sprite.height + pad)
      );
      ctx.restore();
    }

    drawFoeWarnings(
      ctx,
      snap.enemies.filter((e) => !e.dying),
      this.elapsedTime
    );

    // Depth-sorted world drawables
    const drawList: { y: number; draw: () => void }[] = [];

    for (const pillar of snap.pillars) {
      drawList.push({
        y: pillar.y + pillar.h,
        draw: () => {
          ctx.fillStyle = 'rgba(13, 8, 20, 0.48)';
          ctx.fillRect(pillar.x - 1, pillar.y + pillar.h - 2, pillar.w + 2, 5);
          ctx.drawImage(this.sprites.pillar, pillar.x, pillar.y - 2);
        },
      });
    }

    for (const sb of snap.shiftBlocks ?? []) {
      if (sb.phase === 'solid' || sb.phase === 'telegraph_drop') {
        drawList.push({
          y: sb.y + sb.h,
          draw: () => this.drawShiftBlockSolid(ctx, sb, biomeId),
        });
      }
    }

    for (const prop of snap.props) {
      drawList.push({
        y: prop.y + 14,
        draw: () => {
          const v =
            prop.kind === 'crate'
              ? prop.hp <= 1 ? this.sprites.crateCracked : this.sprites.crate
              : prop.hp <= 1 ? this.sprites.potCracked : this.sprites.pot;
          ctx.drawImage(
            this.hitFlashes && prop.flash ? v.flash : v.canvas,
            prop.x - 1,
            prop.y - 2
          );
        },
      });
    }

    for (const pb of this.propBreakAnims) {
      drawList.push({
        y: pb.y + 12,
        draw: () => this.drawPropBreakAnim(ctx, pb),
      });
    }

    for (const e of snap.enemies) {
      const interp = this.interpEnemies.get(e.id) ?? { x: e.x, y: e.y };
      drawList.push({
        y: interp.y + (e.kind === 'boss' ? 8 : 4),
        draw: () => {
          const dyingDur = e.kind === 'boss' ? 0.65 : 0.26;
          const dyingProgress = e.dying
            ? Math.min(1, (this.coopEnemyDeathTimers.get(e.id) ?? 0.08) / dyingDur)
            : -1;
          if (dyingProgress >= 0) {
            ctx.globalAlpha = Math.max(0.15, 1 - dyingProgress * 0.8);
          }
          const flash =
            this.hitFlashes &&
            (e.flash || (e.state === 'telegraph' && Math.floor(this.elapsedTime * 18) % 2 === 0));
          if ((e.isElite || e.isChampion) && !e.dying) {
            this.drawEliteAura(ctx, interp.x, interp.y, Boolean(e.isChampion));
          }
          if (e.kind === 'boss') {
            const spawnT = this.coopBossSpawnTimers.get(e.id) ?? 0;
            const bossFlash = e.bossKind === 'ember_tyrant' ? e.flash : flash;
            const heroes = snap.players.map((p) => this.interpPlayers.get(p.id) ?? p);
            this.drawBossSprite(ctx, e.id, e.bossKind, e.state, bossFlash, interp.x, interp.y, dyingProgress, spawnT, heroes);
          } else {
            const lunging = Math.sin(e.hopPhase) > 0.65;
            this.drawFoe(ctx, e.kind, { ...e, lunging }, interp.x, interp.y, dyingProgress, e.flash);
          }
          if ((e.isElite || e.isChampion) && e.kind !== 'boss' && !e.dying) {
            this.drawEliteCrown(ctx, interp.x, interp.y - (getHeadHeight(e.kind) - 15), Boolean(e.isChampion));
          }
          if (!e.dying && (e.burning || e.chilled)) {
            this.drawEnemyStatusTint(ctx, interp.x, interp.y, Boolean(e.burning), Boolean(e.chilled));
          }
          ctx.globalAlpha = 1;
        },
      });
    }

    for (const p of snap.players) {
      const interp = this.interpPlayers.get(p.id) ?? { x: p.x, y: p.y, walkDist: 0 };
      drawList.push({
        y: interp.y + 4,
        draw: () => {
          const heroSet = getHeroSpritesForClassAndSlot(p.classId ?? 'knight', p.slot, true, p.weapon);
          const idleFrame = Math.floor(this.elapsedTime * 3.2) % 2;
          const atkAnim = !p.downed ? this.coopAttackAnims.get(p.id) : undefined;
          let variant: SpriteVariant;
          if (p.downed) {
            variant = heroSet.downed;
          } else if (p.dashing) {
            variant = this.getHeroDashSprite(p.facing, p.classId ?? 'knight', p.slot, true, p.weapon);
          } else if (atkAnim) {
            const progress = 1 - atkAnim.timer / Math.max(0.01, atkAnim.duration);
            const frames =
              p.facing === 'up' ? heroSet.attackUp
                : p.facing === 'left' ? heroSet.attackSideFlip
                  : p.facing === 'right' ? heroSet.attackSide
                    : heroSet.attackDown;
            variant = getAttackFrame(frames, progress, atkAnim.hand);
          } else if (p.flash) {
            variant = this.getHeroHurtSprite(p.facing, p.classId ?? 'knight', p.slot, true, p.weapon);
          } else if (p.moving) {
            const wf = Math.floor(interp.walkDist / HERO_STRIDE) % 4;
            variant =
              p.facing === 'up' ? heroSet.up[wf]
                : p.facing === 'left' ? heroSet.sideFlip[wf]
                  : p.facing === 'right' ? heroSet.side[wf]
                    : heroSet.down[wf];
          } else {
            variant =
              p.facing === 'up' ? heroSet.upIdle[idleFrame]
                : p.facing === 'left' ? heroSet.sideIdleFlip[idleFrame]
                  : p.facing === 'right' ? heroSet.sideIdle[idleFrame]
                    : heroSet.downIdle[idleFrame];
          }

          if (p.activePowerUp && !p.downed) {
            this.drawPowerUpAura(ctx, interp.x, interp.y, p.activePowerUp);
          }
          ctx.fillStyle = 'rgba(13, 8, 20, 0.52)';
          ctx.fillRect(
            Math.round(interp.x - (p.downed ? 10 : 7)),
            Math.round(interp.y + 3),
            p.downed ? 20 : 14,
            3
          );
          if (!p.downed && p.aimLock) {
            const slotColor = PLAYER_SLOT_COLORS[p.slot % PLAYER_SLOT_COLORS.length];
            this.drawAimLockChevron(ctx, interp.x, interp.y, p.facingAngle, slotColor);
          }

          if (p.downed) {
            ctx.globalAlpha = Math.floor(this.elapsedTime * 5) % 2 === 0 ? 0.55 : 0.85;
          } else if (p.vanished) {
            ctx.globalAlpha = VANISHED_ALPHA;
          } else if (
            p.invuln &&
            !p.dashing &&
            p.leap === undefined &&
            Math.floor(this.elapsedTime * 22) % 2 === 0
          ) {
            ctx.globalAlpha = 0.45;
          }

          const pad = variant.height > 16 ? (variant.height - 16) / 2 : 0;
          const downedBob = p.downed ? Math.round(Math.sin(this.elapsedTime * 4) * 0.6) : 0;
          ctx.drawImage(
            this.hitFlashes && p.flash && !p.downed ? variant.flash : variant.canvas,
            Math.round(interp.x - variant.width / 2),
            Math.round(interp.y + 5 - variant.height + pad + downedBob - (p.leap ?? 0))
          );
          ctx.globalAlpha = 1;
          if (!p.downed && p.attackStep === 2) {
            this.drawFinisherPrimedGlint(ctx, interp.x, interp.y);
          }

          // Distinct colored player tag above each hero
          const tagColor = PLAYER_SLOT_COLORS[p.slot % PLAYER_SLOT_COLORS.length];
          const label = p.downed ? 'HELP' : p.name.slice(0, 6);
          this.drawMiniText(ctx, label, Math.round(interp.x), Math.round(interp.y - (p.downed ? 18 : 26)), p.downed ? PALETTE_HEX.gold : tagColor, true);

          if (p.downed && p.reviveProgress > 0) {
            ctx.fillStyle = PALETTE_HEX.ink;
            ctx.fillRect(Math.round(interp.x - 7), Math.round(interp.y - 21), 14, 3);
            ctx.fillStyle = PALETTE_HEX.slime;
            ctx.fillRect(Math.round(interp.x - 6), Math.round(interp.y - 20), Math.round(12 * p.reviveProgress), 1);
          }
        },
      });
    }

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.draw();

    // Slash arcs, lightning, bone arrows
    for (const sl of this.slashes) this.drawSlashArc(ctx, sl);
    for (const e of snap.enemies) {
      if (e.dying) continue;
      const at = this.interpEnemies.get(e.id) ?? e;
      this.drawFoeCut(ctx, e, at.x, at.y);
    }
    for (const b of this.bolts) {
      ctx.strokeStyle = PALETTE_HEX.cyan;
      ctx.lineWidth = 2;
      ctx.beginPath();
      b.points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(Math.round(pt.x), Math.round(pt.y));
        else ctx.lineTo(Math.round(pt.x), Math.round(pt.y));
      });
      ctx.stroke();
    }
    for (const pr of snap.projectiles) {
      const interp = pr.id !== undefined ? this.interpProjectiles.get(pr.id) : undefined;
      this.drawProjectile(
        ctx,
        pr.style ?? 'arrow',
        interp ? interp.x : pr.x,
        interp ? interp.y : pr.y,
        pr.angle,
        pr.drop ?? 0,
        Boolean(pr.finisher),
        pr.boomerangPhase === 'return'
      );
    }
    this.drawBurstRings(ctx);
    drawSpecialAir(ctx, this.specialVisuals);

    // Particles & embers & floating numbers
    for (const p of this.particles) {
      if (!p.active) continue;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;
    const localCoopSelf = snap.players.find((p) => p.id === this.coopPlayerId) ?? snap.players[0];
    if (localCoopSelf && !localCoopSelf.downed && this.directionalPointers) {
      const livingEnemies = snap.enemies.filter((e) => !e.dying);
      this.drawDirectionalPointers(
        ctx,
        localCoopSelf.x,
        localCoopSelf.y,
        livingEnemies.map((e) => ({ x: e.x, y: e.y })),
        Math.max(0, snap.enemiesRemaining - livingEnemies.length),
        snap.doors ?? [],
        Boolean(snap.doorsOpen)
      );
    }
    this.drawAmbientBiomeParticles(ctx, biomeId);
    this.drawTyrantDarkness(
      ctx,
      snap.enemies,
      snap.players.filter((p) => !p.downed),
      snap.projectiles,
      snap.lava
    );
    this.drawBlackout(
      ctx,
      snap.surprise,
      snap.enemies.filter((e) => !e.dying).map((e) => ({ ...e, ...this.interpEnemies.get(e.id) })),
      snap.players.filter((p) => !p.downed).map((p) => this.interpPlayers.get(p.id) ?? p),
      snap.projectiles,
      snap.lava
    );
    drawCinderGlobs(ctx, snap.lava);
    for (const f of this.floatTexts) {
      if (!f.active) continue;
      ctx.globalAlpha = Math.max(0, Math.min(1, (f.life / f.maxLife) * 1.4));
      this.drawMiniText(ctx, f.text, Math.round(f.x), Math.round(f.y), f.color, true);
    }
    ctx.globalAlpha = 1;

    // The story card already names a surprise room
    const namedByStory = snap.surprise && this.storyBanner?.speaker === snap.waveBannerText;
    if (snap.waveBannerTimer > 0 && !namedByStory) {
      ctx.globalAlpha = Math.min(1, snap.waveBannerTimer * 2);
      ctx.fillStyle = 'rgba(13, 8, 20, 0.72)';
      ctx.fillRect(96, 36, 128, 16);
      ctx.fillStyle = snap.isBossWave ? PALETTE_HEX.crimson : PALETTE_HEX.gold;
      ctx.fillRect(96, 36, 128, 1);
      ctx.fillRect(96, 51, 128, 1);
      this.drawMiniText(ctx, snap.waveBannerText, 160, 41, snap.isBossWave ? PALETTE_HEX.gold : PALETTE_HEX.bone, true);
      ctx.globalAlpha = 1;
    }

    if (snap.surprise) drawSurviveTimer(ctx, snap.surprise, this.elapsedTime);

    if (this.wipeActive) {
      this.drawChamberWipe(ctx);
    }
  }

  private emitHud(): void {
    if (this.isCoop && this.netSnapshot) {
      const snap = this.netSnapshot;
      const self = snap.players.find((p) => p.id === this.coopPlayerId) ?? snap.players[0];
      const boss = snap.enemies.find((e) => e.kind === 'boss' && !e.dying);
      const bossDef = getBossDef(boss?.bossKind ?? snap.bossKind ?? this.activeBossKind);
      const dashReady = self ? self.dashReadyRatio : 1;
      const dashStep = Math.round(dashReady * 20);
      const localUpgradeStates =
        this.isLocalCoop && this.localCoopRoom
          ? this.localCoopRoom.getIndividualUpgradeStates().map((st) => ({
              playerId: st.playerId,
              slot: st.slot,
              name: st.name,
              classId: st.classId,
              color: PLAYER_SLOT_COLORS[st.slot % PLAYER_SLOT_COLORS.length],
              deviceId: this.localPlayerDevices.get(st.playerId) ?? 'kb1',
              choices: st.choices,
              cursorIndex: this.localUpgradeCursors.get(st.playerId) ?? 0,
              lockedIndex: st.lockedIndex,
              activeUpgrades: st.activeUpgrades,
            }))
          : undefined;
      const nearbyPedestal = this.getNearbyPedestalInfo();
      const sig = [
        this.mode,
        this.isLocalCoop ? 1 : 0,
        self ? self.hp : 0,
        self ? self.maxHp : 8,
        snap.xp,
        snap.xpToNext,
        snap.level,
        snap.wave,
        snap.enemiesRemaining,
        snap.teamCoins,
        snap.teamKills,
        snap.teamScore,
        snap.teamCombo ?? 0,
        snap.teamMaxCombo ?? 0,
        boss ? boss.hp : 0,
        boss ? boss.maxHp : 0,
        bossDef.id,
        dashStep,
        this.audio.isMuted() ? 1 : 0,
        this.audio.isMusicMuted() ? 1 : 0,
        Math.round(this.audio.getSfxVolume() * 100),
        Math.round(this.audio.getMusicVolume() * 100),
        this.crt ? 1 : 0,
        this.screenShake,
        this.hitFlashes ? 1 : 0,
        this.damageNumbers ? 1 : 0,
        this.rumble.enabled ? 1 : 0,
        this.directionalPointers ? 1 : 0,
        this.storyText ? 1 : 0,
        this.storyBanner?.id ?? 0,
        this.bossIntro?.id ?? 0,
        this.merchantBubble?.seq ?? 0,
        this.touchControlsMode,
        this.textSize,
        this.guide.step ?? '',
        this.defeatActive ? 1 : 0,
        this.victoryModalOpen ? 1 : 0,
        this.awakeningOpen ? 1 : 0,
        this.recentFeat ?? '',
        this.upgradeChoices.length,
        this.selectedUpgradeIndex,
        this.isCoopHost() ? 1 : 0,
        self?.activePowerUp?.id ?? '',
        self?.activePowerUp ? Math.ceil(self.activePowerUp.remaining * 4) : 0,
        snap.inMerchantRoom ? 1 : 0,
        (snap.activeCurses ?? []).join(','),
        (snap.relics ?? []).join(','),
        nearbyPedestal?.label ?? '',
        nearbyPedestal?.canAfford ? 1 : 0,
        self?.comboGuardCharges ?? 0,
        snap.modifier ?? this.selectedModifier,
        snap.players.map((p) => `${p.id}:${p.hp}/${p.maxHp}:${p.downed ? 1 : 0}:${p.activePowerUp?.id ?? ''}:${Math.round(p.specialRatio * 20)}`).join(','),
        localUpgradeStates
          ? localUpgradeStates.map((u) => `${u.playerId}:${u.cursorIndex}:${u.lockedIndex ?? -1}`).join(',')
          : '',
      ].join('|');
      if (sig === this.lastCoopHudSig) {
        return;
      }
      this.lastCoopHudSig = sig;
      const coopTier = getComboTier(snap.teamCombo ?? 0);
      const coopMod = sanitizeRunModifier(snap.modifier ?? this.selectedModifier);
      this.onHudUpdate({
        mode: this.mode,
        hp: self ? self.hp : 0,
        maxHp: self ? self.maxHp : 8,
        xp: snap.xp,
        xpToNext: snap.xpToNext,
        level: snap.level,
        wave: snap.wave,
        enemiesRemaining: snap.enemiesRemaining,
        coins: snap.teamCoins,
        kills: snap.teamKills,
        score: snap.teamScore,
        highScore: snap.modifier === 'easy' ? this.highScore : Math.max(this.highScore, snap.teamScore),
        bestWave: snap.modifier === 'easy' ? this.bestWave : Math.max(this.bestWave, snap.wave),
        combo: snap.teamCombo ?? 0,
        maxCombo: snap.teamMaxCombo ?? 0,
        comboTier: coopTier.id,
        comboLabel: coopTier.label,
        comboAccent: coopTier.accent,
        comboScoreMult: coopTier.scoreMult,
        comboXpMult: coopTier.xpMult,
        comboDamageMult: coopTier.damageMult,
        highScores: this.highScoresByModifier.standard,
        highScoresByModifier: this.highScoresByModifier,
        activeModifier: coopMod,
        lastInitials: this.lastInitials,
        lastRunId: this.lastRunSnapshot?.runId ?? null,
        savedRunId: this.savedRunId,
        qualifiesForHighScore: Boolean(
          this.mode === 'gameover' &&
          this.lastRunSnapshot &&
          this.savedRunId !== this.lastRunSnapshot.runId &&
          qualifiesForHighScores(
            this.lastRunSnapshot.score,
            this.highScoresByModifier[sanitizeRunModifier(this.lastRunSnapshot.modifier)] ?? []
          )
        ),
        muted: this.audio.isMuted(),
        musicMuted: this.audio.isMusicMuted(),
        sfxVolume: this.audio.getSfxVolume(),
        musicVolume: this.audio.getMusicVolume(),
        crt: this.crt,
        screenShake: this.screenShake,
        hitFlashes: this.hitFlashes,
        damageNumbers: this.damageNumbers,
        vibration: this.rumble.enabled,
        directionalPointers: this.directionalPointers,
        storyText: this.storyText,
        touchControlsMode: this.touchControlsMode,
        textSize: this.textSize,
        guideText: this.getGuideText(),
        storyBanner: this.storyBanner,
        bossIntro: this.bossIntro,
        merchantBubble: this.merchantBubble,
        isBossWave: snap.isBossWave,
        bossKind: bossDef.id,
        bossName: bossDef.name,
        bossAccent: bossDef.accent,
        bossHp: boss ? boss.hp : 0,
        bossMaxHp: boss ? boss.maxHp : 0,
        dashReadyRatio: dashReady,
        specialRatio: self?.specialRatio ?? 0,
        selectedClass: this.selectedClass,
        upgradeChoices: this.upgradeChoices,
        selectedUpgradeIndex: this.selectedUpgradeIndex,
        upgradeGift: getUpgradeGift(snap.surprise),
        activeUpgrades: snap.activeUpgrades,
        activePowerUp: self?.activePowerUp ?? null,
        inMerchantRoom: Boolean(snap.inMerchantRoom),
        activeCurses: snap.activeCurses ?? [],
        relics: snap.relics ?? [],
        nearbyPedestal,
        comboGuardCharges: self?.comboGuardCharges ?? 0,
        endReason: this.endReason,
        victoryModalOpen: this.victoryModalOpen,
        victoryOverTyrant: this.victoryOverTyrant,
        openedTrial: this.openedTrial,
        trial: this.activeTrial,
        selectedWeapon: this.selectedWeapon,
        awakeningOpen: this.awakeningOpen,
        endlessActive: this.endlessActive,
        dailyConfig: this.dailyConfig,
        activeDailyDateKey: null,
        savedSoloRun: this.savedSoloRun,
        savedCoopRun: this.savedCoopRun,
        progression: this.progression,
        recentFeat: this.recentFeat,
        defeating: this.defeatActive,
        defeatProgress: this.getDefeatProgress(),
        defeatSkipReady: this.isDefeatSkipReady(),
        isCoop: true,
        isLocalCoop: this.isLocalCoop,
        localUpgradeStates,
        localConnectedPads: this.localConnectedPads,
        coopPlayerId: this.coopPlayerId,
        coopSlot: this.coopSlot,
        coopIsHost: this.isCoopHost(),
        coopPlayers: snap.players.map((p) => ({
          id: p.id,
          slot: p.slot,
          name: p.name,
          classId: p.classId ?? 'knight',
          weapon: p.weapon,
          hp: p.hp,
          maxHp: p.maxHp,
          downed: p.downed,
          color: PLAYER_SLOT_COLORS[p.slot % PLAYER_SLOT_COLORS.length],
          specialRatio: p.specialRatio,
          activePowerUp: p.activePowerUp ?? null,
          activeUpgrades: p.activeUpgrades,
        })),
      });
      return;
    }

    this.lastCoopHudSig = '';
    const boss = this.enemies.find((e) => e.kind === 'boss' && e.dyingTimer <= 0);
    const bossDef = getBossDef(boss?.bossKind ?? this.activeBossKind);
    const livingEnemies =
      this.enemies.filter((e) => e.dyingTimer <= 0).length +
      // A survival room is about the clock, not about how many are still to come
      (this.surprise?.kind === 'survival' ? 0 : this.pendingSpawns.length);
    const derived = computeDerivedCombat(
      this.stats.upgrades,
      this.selectedClass,
      this.activePowerUp?.id ?? null,
      this.activeCurses,
      this.selectedModifier,
      relicDamageMult(this.relics, this.stats, this.stats.coins),
      this.selectedWeapon
    );
    const dashReadyRatio =
      derived.dashCooldown <= 0
        ? 1
        : Math.max(0, Math.min(1, 1 - this.dashCooldown / derived.dashCooldown));

    const soloTier = getComboTier(this.combo);
    this.onHudUpdate({
      mode: this.mode,
      hp: this.stats.hp,
      maxHp: this.stats.maxHp,
      xp: this.stats.xp,
      xpToNext: this.stats.xpToNext,
      level: this.stats.level,
      wave: this.wave,
      enemiesRemaining: livingEnemies,
      coins: this.stats.coins,
      kills: this.stats.kills,
      score: this.stats.score,
      highScore: this.highScore,
      bestWave: this.bestWave,
      combo: this.combo,
      maxCombo: this.maxCombo,
      comboTier: soloTier.id,
      comboLabel: soloTier.label,
      comboAccent: soloTier.accent,
      comboScoreMult: soloTier.scoreMult,
      comboXpMult: soloTier.xpMult,
      comboDamageMult: soloTier.damageMult,
      highScores: this.highScoresByModifier.standard,
      highScoresByModifier: this.highScoresByModifier,
      activeModifier: this.selectedModifier,
      lastInitials: this.lastInitials,
      lastRunId: this.lastRunSnapshot?.runId ?? null,
      savedRunId: this.savedRunId,
      qualifiesForHighScore: Boolean(
        this.mode === 'gameover' &&
        this.lastRunSnapshot &&
        this.savedRunId !== this.lastRunSnapshot.runId &&
        (() => {
          const q = this.checkHighScoreQualification(this.lastRunSnapshot);
          return q.qualifiesMod || q.qualifiesDaily;
        })()
      ),
      muted: this.audio.isMuted(),
      musicMuted: this.audio.isMusicMuted(),
      sfxVolume: this.audio.getSfxVolume(),
      musicVolume: this.audio.getMusicVolume(),
      crt: this.crt,
      screenShake: this.screenShake,
      hitFlashes: this.hitFlashes,
      damageNumbers: this.damageNumbers,
      vibration: this.rumble.enabled,
      directionalPointers: this.directionalPointers,
      storyText: this.storyText,
      touchControlsMode: this.touchControlsMode,
      textSize: this.textSize,
      guideText: this.getGuideText(),
      storyBanner: this.storyBanner,
      bossIntro: this.bossIntro,
      merchantBubble: this.merchantBubble,
      isBossWave: this.isBossWave,
      bossKind: bossDef.id,
      bossName: bossDef.name,
      bossAccent: bossDef.accent,
      bossHp: boss ? boss.hp : 0,
      bossMaxHp: boss ? boss.maxHp : 0,
      dashReadyRatio,
      specialRatio: this.special.charge / SPECIAL_FULL,
      selectedClass: this.selectedClass,
      upgradeChoices: this.upgradeChoices,
      selectedUpgradeIndex: this.selectedUpgradeIndex,
      upgradeGift: getUpgradeGift(this.surprise),
      activeUpgrades: this.stats.upgrades,
      activePowerUp: this.activePowerUp ? { ...this.activePowerUp } : null,
      inMerchantRoom: this.inMerchantRoom,
      activeCurses: [...this.activeCurses],
      relics: [...this.relics],
      comboGuardCharges: this.comboGuardCharges,
      nearbyPedestal: this.getNearbyPedestalInfo(),
      endReason: this.endReason,
      victoryModalOpen: this.victoryModalOpen,
      victoryOverTyrant: this.victoryOverTyrant,
      openedTrial: this.openedTrial,
      trial: this.activeTrial,
      selectedWeapon: this.selectedWeapon,
        awakeningOpen: this.awakeningOpen,
      endlessActive: this.endlessActive,
      dailyConfig: this.dailyConfig,
      activeDailyDateKey: this.activeDailyDateKey,
      savedSoloRun: this.savedSoloRun,
      savedCoopRun: this.savedCoopRun,
      progression: this.progression,
      recentFeat: this.recentFeat,
      startingRun: this.mode === 'title' && this.wipeActive && this.wipeKind === 'solo_start',
      defeating: this.defeatActive,
      defeatProgress: this.getDefeatProgress(),
      defeatSkipReady: this.isDefeatSkipReady(),
      isCoop: this.isCoop,
      isLocalCoop: false,
      localConnectedPads: this.localConnectedPads,
      coopPlayerId: this.coopPlayerId,
      coopSlot: this.coopSlot,
      coopIsHost: false,
      coopPlayers: [],
    });
  }
}
