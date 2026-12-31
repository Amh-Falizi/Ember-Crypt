import { getKillerName, nameFoe } from './runLog';
import { getRunRules, promoteElites, raisePrices } from './runRules';
import { sanitizeTrial } from './trials';
import { DEAD_EYE_WAVE, KATANA_COMBO, PYRE_KILLS } from './progression';
import { DASH_STRIKE_SECONDS, sanitizeWeapon, WeaponId } from './weapons';
import {
  MAX_PLAYERS_PER_ROOM,
  NetEvent,
  NetPlayerState,
  NetRoomDeltaSnapshot,
  NetRoomSnapshot,
  sanitizePlayerName,
  sanitizeRoomCode,
} from './protocol';
import {
  ActivePowerUp,
  addXp,
  applyComboDamageBonus,
  applyComboScoreBonus,
  applyComboXpBonus,
  applyEliteModifiers,
  applyUpgrade,
  BIOME_DEFS,
  BiomeId,
  BossKind,
  buildMeleeSlashSchedule,
  buildWavePlan,
  createCinderPools,
  isLavaProof,
  healFromSpores,
  SHADE_STRIKE_RADIUS,
  sporeRadius,
  stepCinderToad,
  stepRimeRam,
  stepSporecap,
  stepTombShade,
  ChamberDoorDef,
  CLASS_DEFS,
  ClassId,
  COMBO_BREAK_CUE_MIN,
  COMBO_TIERS,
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
  COOP_DOOR_COUNTDOWN_SECONDS,
  createInitialShiftBlocks,
  createInitialStats,
  CURSE_DEFS,
  CurseId,
  DOOR_TRIGGER_RADIUS,
  DoorSide,
  ENEMY_BURN_TICK_INTERVAL,
  EnemyKind,
  findRandomLavaEruptionSpot,
  FINISHER_SPECS,
  generateWaveLayout,
  getBossDef,
  getComboTierIndex,
  findRestingSpot,
  getDoorSpawnPoint,
  getDoorwayAprons,
  getEnemyBaseStats,
  getLavaEnemyBurnDamage,
  getMeleeStrikeSpecs,
  getMerchantUpgradeCost,
  getShapeBlockedRects,
  getVolatileBlastEnemyDamage,
  getVictoryWaveForModifier,
  isChamberClearWave,
  isPointInLavaPool,
  isPointInSolidRock,
  isPointInSlashArc,
  isShieldBlockingHit,
  isSpikePhaseDangerous,
  LAVA_TELEGRAPH_SECONDS,
  LavaPoolDef,
  MerchantPedestal,
  normalizeVector,
  oppositeDoorSide,
  PEDESTAL_BUY_SECONDS,
  PEDESTAL_TRIGGER_RADIUS,
  isDeepFoe,
  isFreePedestal,
  pickBossForWave,
  UPGRADE_POOL,
  Vec2,
  pickRandomBossKind,
  pickShapeEnemySpawnPoint,
  PillarDef,
  PlayerStats,
  POWERUP_DEFS,
  POWERUP_TTL_SECONDS,
  PowerUpId,
  ProjectileStyle,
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
  DASH_SECONDS,
  DASH_SPEED,
  ROOM_LEFT,
  ROOM_RIGHT,
  ROOM_SHAPE_DEFS,
  ROOM_TOP,
  RoomShapeId,
  RUN_MODIFIER_DEFS,
  RunModifierId,
  sanitizeClassId,
  sanitizeRunModifier,
  scaleCoinValue,
  ScheduledMeleeStrike,
  SHATTER_RADIUS,
  SHIELDBEARER_BLOCK_MULT,
  SHIELDBEARER_SWING_SECONDS,
  SHIFT_INTERVAL_MAX,
  SHIFT_INTERVAL_MIN,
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
  triggerRandomShift,
  UpgradeDef,
  UpgradeId,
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
  THORNS_RADIUS,
  WARD_HIT_SECONDS,
  WARD_ORB_RADIUS,
} from './skills';
import {
  addCharge,
  BELL_CHARGE,
  blocksAttack,
  chargeSpecial,
  createSpecialState,
  getLeapHeight,
  getSpecialPower,
  isVanished,
  SPECIAL_BUFFER_SECONDS,
  SPECIAL_FULL,
  SpecialState,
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
import { isInMirrorCut, stepMirror } from './mirrorFoe';
import { stepEmberTyrant } from './tyrant';
import type { CoopRunState } from './coopSave';

interface ServerPlayer {
  id: string;
  slot: number;
  name: string;
  classId: ClassId;
  weapon: WeaponId;
  /** Counts down after a dash; a katana cut in this time hits harder. */
  dashStrikeTimer: number;
  /** Took a hit in this wave. */
  waveHurt: boolean;
  x: number;
  y: number;
  radius: number;
  facing: 'down' | 'up' | 'left' | 'right';
  facingAngle: number;
  hp: number;
  maxHp: number;
  downed: boolean;
  reviveProgress: number;
  invulnTimer: number;
  flashTimer: number;
  knockX: number;
  knockY: number;
  slashCooldown: number;
  slashBuffer: number;
  dashCooldown: number;
  dashBuffer: number;
  dashTimer: number;
  dashDirX: number;
  dashDirY: number;
  flameDropTimer: number;
  lavaDashSparkTimer: number;
  inputDx: number;
  inputDy: number;
  aimLock: boolean;
  kills: number;
  coins: number;
  pendingSlashes: ScheduledMeleeStrike[];
  activePowerUp: ActivePowerUp | null;
  upgrades: Partial<Record<UpgradeId, number>>;
  bonusMaxHp: number;
  vampKillCounter: number;
  comboGuardCharges: number;
  /** Seconds since the last attack, for Patient Blade. */
  restTimer: number;
  fallTimer: number;
  attackStep: number;
  attackStepTimer: number;
  special: SpecialState;
}

interface ServerEnemy {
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

interface ServerProp {
  id: number;
  kind: 'crate' | 'pot';
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  flashTimer: number;
}

interface ServerProjectile {
  /** Who fired it, for enemy shots. */
  by?: string;
  id: number;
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
  attackerId?: string;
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
  hitPlayerIds?: Set<string>;
}

interface ServerPickup {
  id: number;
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

interface ServerFlame {
  x: number;
  y: number;
  life: number;
  tickTimer: number;
  damage: number;
}

interface ServerShockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  duration: number;
  hitIds: Set<string>;
}

const SPAWN_OFFSETS = [
  { x: 148, y: 96 },
  { x: 172, y: 96 },
  { x: 148, y: 112 },
  { x: 172, y: 112 },
];

export class CoopRoom {
  public readonly roomCode: string;
  private players = new Map<string, ServerPlayer>();
  private hostPlayerId: string | null = null;
  private enemies: ServerEnemy[] = [];
  private pillars: PillarDef[] = [];
  private spikes: SpikeDef[] = [];
  private lava: LavaPoolDef[] = [];
  private lavaEruptTimer = 6.5;
  private props: ServerProp[] = [];
  private projectiles: ServerProjectile[] = [];
  private pickups: ServerPickup[] = [];
  private flames: ServerFlame[] = [];
  private shockwaves: ServerShockwave[] = [];
  private pendingEvents: NetEvent[] = [];

  private stats: PlayerStats = createInitialStats();
  private bonusMaxHp = 0;
  private phase: 'playing' | 'gameover' = 'playing';
  private elapsedTime = 0;
  private layoutStartTime = 0;
  private layoutVersion = 1;
  private wave = 1;
  private isBossWave = false;
  private activeBossKind?: BossKind;
  private activeBossName?: string;
  private waveBannerText = 'WAVE 1';
  private waveBannerTimer = 1.6;
  private waveClearDelay = 0;
  private victoryShown = false;
  private victoryPending = false;
  private bossProgress?: { beaten: BossKind[]; tyrantSlain: boolean };
  /** The Tyrant fell in this wave and its ending has not been shown yet. */
  private tyrantJustSlain = false;
  private pendingSpawns: EnemyKind[] = [];
  private pendingSpawnModifiers: SpawnModifier[] = [];
  private spawnTimer = 0.85;
  private hpScale = 1;
  private speedScale = 1;
  private nextId = 1;
  private vampKillCounter = 0;
  private teamCombo = 0;
  private teamMaxCombo = 0;
  private teamComboTierIndex = 0;
  private upgradeBannerChoices: UpgradeDef[] = [];
  private upgradeTimer = 0;
  private biome: BiomeId = 'crypt';
  private roomShape: RoomShapeId = 'hall';
  private carvedWalls: Rect[] = [];
  private shiftBlocks: ShiftBlockDef[] = [];
  private shiftTimer = 9.0;
  private doors: ChamberDoorDef[] = [];
  private doorsOpen = false;
  private pendingDoorId: number | null = null;
  private doorCountdown = 0;
  private entrySide: DoorSide = 'south';
  private pendingForcedBossKind?: BossKind;
  private inMerchantRoom = false;
  private surprise: SurpriseRoom | null = null;
  private activeCurses: CurseId[] = [];
  private relics: RelicId[] = [];
  private decoy?: Decoy;
  private decoyCooldown = 0;
  private pedestals: MerchantPedestal[] = [];
  private merchantRerollCount = 0;
  private merchantBuysInVisit = 0;
  private pedestalDeniedCooldown = new Map<number, number>();
  public readonly upgradeMode: 'shared' | 'individual';
  public modifier: RunModifierId;
  private trial: number;
  private runSeconds = 0;
  private lastHitBy: string | null = null;
  private playerUpgradeChoices = new Map<string, UpgradeDef[]>();
  private playerLockedUpgrade = new Map<string, number>();

  constructor(
    roomCode: string,
    options?: {
      upgradeMode?: 'shared' | 'individual';
      modifier?: RunModifierId;
      /** Bosses this device has beaten before; needed to meet the Ember Tyrant. */
      beatenBosses?: readonly BossKind[];
      trial?: number;
    }
  ) {
    this.roomCode = sanitizeRoomCode(roomCode) || 'CRYPT';
    this.upgradeMode = options?.upgradeMode ?? 'shared';
    this.modifier = sanitizeRunModifier(options?.modifier);
    this.trial = sanitizeTrial(options?.trial);
    if (options?.beatenBosses) {
      this.bossProgress = { beaten: [...options.beatenBosses], tyrantSlain: false };
    }
    this.setChamberState('crypt', 'hall', 'south');
    this.beginWave(1);
  }

  private getRunRules() {
    return getRunRules(this.trial, this.activeCurses);
  }

  /** For the diary of runs. */
  public getRunInfo() {
    return {
      trial: this.trial,
      seconds: this.runSeconds,
      lastHitBy: this.lastHitBy,
      won: this.victoryShown,
    };
  }

  /** Curses the altars must not offer: those already taken, and one that does nothing without hearts. */
  private getClosedCurses(): CurseId[] {
    return this.modifier === 'no_hearts' ? [...this.activeCurses, 'hollow_heart'] : this.activeCurses;
  }

  private getEffectiveMaxHp(classId: ClassId, bonusMaxHp: number): number {
    const raw = Math.min(CLASS_DEFS[classId].maxHpCap, CLASS_DEFS[classId].maxHp + bonusMaxHp);
    const modBase = applyModifierMaxHp(raw, this.modifier);
    return Math.max(2, modBase - this.getRunRules().maxHpLoss);
  }

  public getPlayerCount(): number {
    return this.players.size;
  }

  public hasPlayer(id: string): boolean {
    return this.players.has(id);
  }

  public addPlayer(
    id: string,
    rawName?: string,
    rawClassId?: unknown,
    preferredSlot?: number,
    rawWeapon?: unknown
  ): ServerPlayer | null {
    if (this.players.has(id)) {
      return this.players.get(id)!;
    }
    if (this.players.size >= MAX_PLAYERS_PER_ROOM) {
      return null;
    }

    const usedSlots = new Set<number>();
    for (const p of this.players.values()) usedSlots.add(p.slot);
    let slot = 0;
    if (
      preferredSlot !== undefined &&
      Number.isInteger(preferredSlot) &&
      preferredSlot >= 0 &&
      preferredSlot < MAX_PLAYERS_PER_ROOM &&
      !usedSlots.has(preferredSlot)
    ) {
      slot = preferredSlot;
    } else {
      while (usedSlots.has(slot) && slot < MAX_PLAYERS_PER_ROOM) slot += 1;
    }

    const classId = sanitizeClassId(rawClassId);
    const baseMaxHp = this.getEffectiveMaxHp(classId, this.bonusMaxHp);
    const rawSpawn = SPAWN_OFFSETS[slot % SPAWN_OFFSETS.length];
    const spawn = resolveWorldObstacles(rawSpawn.x, rawSpawn.y, 5, this.getSolidObstacles());
    const player: ServerPlayer = {
      id,
      slot,
      name: sanitizePlayerName(rawName ?? '', slot),
      classId,
      weapon: sanitizeWeapon(classId, rawWeapon),
      dashStrikeTimer: 0,
      waveHurt: false,
      x: spawn.x,
      y: spawn.y,
      radius: 5,
      facing: 'down',
      facingAngle: Math.PI / 2,
      hp: baseMaxHp,
      maxHp: baseMaxHp,
      downed: false,
      reviveProgress: 0,
      invulnTimer: 1.0,
      flashTimer: 0,
      knockX: 0,
      knockY: 0,
      slashCooldown: 0,
      slashBuffer: 0,
      dashCooldown: 0,
      dashBuffer: 0,
      dashTimer: 0,
      dashDirX: 0,
      dashDirY: 0,
      flameDropTimer: 0,
      lavaDashSparkTimer: 0,
      inputDx: 0,
      inputDy: 0,
      aimLock: false,
      kills: 0,
      coins: 0,
      pendingSlashes: [],
      activePowerUp: null,
      upgrades: {},
      bonusMaxHp: 0,
      vampKillCounter: 0,
      comboGuardCharges: 0,
      restTimer: 0,
      fallTimer: 0,
      attackStep: 0,
      attackStepTimer: 0,
      special: createSpecialState(),
    };

    this.players.set(id, player);
    if (!this.hostPlayerId) {
      this.hostPlayerId = id;
    }
    return player;
  }

  public removePlayer(id: string): void {
    this.players.delete(id);
    this.playerUpgradeChoices.delete(id);
    this.playerLockedUpgrade.delete(id);
    if (this.upgradeMode === 'individual' && this.playerUpgradeChoices.size > 0) {
      this.maybeFinalizeIndividualUpgrades();
    }
    if (this.hostPlayerId === id) {
      let nextHost: ServerPlayer | null = null;
      for (const candidate of this.players.values()) {
        if (!nextHost || candidate.slot < nextHost.slot) {
          nextHost = candidate;
        }
      }
      this.hostPlayerId = nextHost ? nextHost.id : null;
    }
  }

  public isHost(id: string): boolean {
    return this.hostPlayerId !== null && this.hostPlayerId === id;
  }

  public getHostId(): string | null {
    return this.hostPlayerId;
  }

  public getPendingLevelUpEvent(): NetEvent | null {
    if (this.upgradeBannerChoices.length === 0) return null;
    return {
      type: 'levelup',
      level: this.stats.level,
      choices: this.upgradeBannerChoices,
    };
  }

  public setPlayerInput(
    id: string,
    dx: number,
    dy: number,
    slash: boolean,
    dash: boolean,
    aimLock = false,
    special = false
  ): void {
    const p = this.players.get(id);
    if (!p || p.downed) return;
    p.inputDx = Math.max(-1, Math.min(1, Number.isFinite(dx) ? dx : 0));
    p.inputDy = Math.max(-1, Math.min(1, Number.isFinite(dy) ? dy : 0));
    p.aimLock = Boolean(aimLock);
    if (slash) p.slashBuffer = 0.14;
    if (dash) p.dashBuffer = 0.14;
    if (special) p.special.buffer = SPECIAL_BUFFER_SECONDS;
  }

  private getPlayerUpgrades(p?: ServerPlayer): Partial<Record<UpgradeId, number>> {
    if (this.upgradeMode === 'individual' && p) {
      return p.upgrades;
    }
    return this.stats.upgrades;
  }

  public isUpgradePending(): boolean {
    if (this.upgradeMode === 'individual') {
      return this.playerUpgradeChoices.size > 0;
    }
    return this.upgradeBannerChoices.length > 0;
  }

  public getIndividualUpgradeStates(): Array<{
    playerId: string;
    slot: number;
    name: string;
    classId: ClassId;
    choices: UpgradeDef[];
    lockedIndex: number | null;
    activeUpgrades: Partial<Record<UpgradeId, number>>;
  }> {
    if (this.upgradeMode !== 'individual') return [];
    const list = Array.from(this.players.values())
      .filter((p) => this.playerUpgradeChoices.has(p.id))
      .sort((a, b) => a.slot - b.slot);
    return list.map((p) => ({
      playerId: p.id,
      slot: p.slot,
      name: p.name,
      classId: p.classId,
      choices: this.playerUpgradeChoices.get(p.id) ?? [],
      lockedIndex: this.playerLockedUpgrade.has(p.id)
        ? this.playerLockedUpgrade.get(p.id)!
        : null,
      activeUpgrades: { ...p.upgrades },
    }));
  }

  private rollIndividualUpgrades(): void {
    this.playerUpgradeChoices.clear();
    this.playerLockedUpgrade.clear();
    const sorted = Array.from(this.players.values()).sort((a, b) => a.slot - b.slot);
    const claimedIds = new Set<UpgradeId>();
    for (const p of sorted) {
      const choices = rollUpgradeChoices(
        p.upgrades,
        Math.random,
        3,
        p.classId,
        p.maxHp,
        claimedIds,
        this.modifier
      );
      this.playerUpgradeChoices.set(p.id, choices);
      for (const c of choices) {
        claimedIds.add(c.id);
      }
    }
  }

  public lockIndividualUpgrade(playerId: string, index: number): boolean {
    if (this.upgradeMode !== 'individual') return false;
    const choices = this.playerUpgradeChoices.get(playerId);
    if (!choices || !Number.isInteger(index) || index < 0 || index >= choices.length) {
      return false;
    }
    this.playerLockedUpgrade.set(playerId, index);
    return this.maybeFinalizeIndividualUpgrades();
  }

  public unlockIndividualUpgrade(playerId: string): void {
    if (this.upgradeMode !== 'individual') return;
    if (this.playerUpgradeChoices.size === 0) return;
    this.playerLockedUpgrade.delete(playerId);
  }

  private maybeFinalizeIndividualUpgrades(): boolean {
    if (this.playerUpgradeChoices.size === 0) return false;
    for (const pid of this.playerUpgradeChoices.keys()) {
      if (!this.playerLockedUpgrade.has(pid)) return false;
    }
    for (const [pid, choices] of this.playerUpgradeChoices.entries()) {
      const p = this.players.get(pid);
      const idx = this.playerLockedUpgrade.get(pid);
      if (!p || idx === undefined) continue;
      const picked = choices[idx];
      if (!picked) continue;
      const prevLvl = p.upgrades[picked.id] ?? 0;
      p.upgrades = { ...p.upgrades, [picked.id]: prevLvl + 1 };
      if (picked.id === 'max_heart') {
        p.bonusMaxHp = Math.min(8, p.bonusMaxHp + 2);
        p.maxHp = this.getEffectiveMaxHp(p.classId, p.bonusMaxHp);
        if (!p.downed) {
          p.hp = Math.min(p.maxHp, p.hp + 2);
        }
      }
      if (picked.id === 'combo_guard') {
        p.comboGuardCharges += 1;
      }
      p.invulnTimer = Math.max(p.invulnTimer, 0.7);
      this.pendingEvents.push({ type: 'upgrade_picked', name: `${p.name}: ${picked.name}`, accent: picked.accent });
    }
    this.playerUpgradeChoices.clear();
    this.playerLockedUpgrade.clear();
    return true;
  }

  public applyUpgradeChoice(index: number): void {
    if (this.upgradeMode === 'individual') return;
    if (this.upgradeBannerChoices.length === 0) return;
    if (!Number.isInteger(index) || index < 0 || index >= this.upgradeBannerChoices.length) return;
    const picked = this.upgradeBannerChoices[index];
    if (!picked) return;
    this.stats = applyUpgrade(this.stats, picked.id);
    this.upgradeBannerChoices = [];
    this.upgradeTimer = 0;

    if (picked.id === 'max_heart') {
      this.bonusMaxHp = Math.min(8, this.bonusMaxHp + 2);
    }

    for (const p of this.players.values()) {
      p.maxHp = this.getEffectiveMaxHp(p.classId, this.bonusMaxHp);
      if (picked.id === 'max_heart' && !p.downed) {
        p.hp = Math.min(p.maxHp, p.hp + 2);
      } else {
        p.hp = Math.min(p.maxHp, p.hp);
      }
      if (picked.id === 'combo_guard') {
        p.comboGuardCharges += 1;
      }
      p.invulnTimer = Math.max(p.invulnTimer, 0.5);
    }

    this.pendingEvents.push({ type: 'upgrade_picked', name: picked.name, accent: picked.accent });
  }

  public restartRun(nextModifier?: RunModifierId, trial = this.trial): void {
    this.trial = sanitizeTrial(trial);
    this.runSeconds = 0;
    this.lastHitBy = null;
    if (nextModifier !== undefined) {
      this.modifier = sanitizeRunModifier(nextModifier);
    }
    this.stats = createInitialStats();
    this.bonusMaxHp = 0;
    this.activeBossKind = undefined;
    this.activeBossName = undefined;
    this.phase = 'playing';
    this.victoryShown = false;
    this.victoryPending = false;
    this.tyrantJustSlain = false;
    if (this.bossProgress) this.bossProgress.tyrantSlain = false;
    this.wave = 1;
    this.enemies = [];
    this.projectiles = [];
    this.pickups = [];
    this.flames = [];
    this.shockwaves = [];
    this.vampKillCounter = 0;
    this.teamCombo = 0;
    this.teamMaxCombo = 0;
    this.teamComboTierIndex = 0;
    this.upgradeBannerChoices = [];
    this.upgradeTimer = 0;
    this.playerUpgradeChoices.clear();
    this.playerLockedUpgrade.clear();
    this.pendingForcedBossKind = undefined;
    this.inMerchantRoom = false;
    this.surprise = null;
    this.activeCurses = [];
    this.relics = [];
    this.decoy = undefined;
    this.pedestals = [];
    this.merchantRerollCount = 0;
    this.merchantBuysInVisit = 0;
    this.pedestalDeniedCooldown.clear();
    this.setChamberState('crypt', 'hall', 'south');

    for (const p of this.players.values()) {
      const sp = SPAWN_OFFSETS[p.slot % SPAWN_OFFSETS.length];
      p.x = sp.x;
      p.y = sp.y;
      p.maxHp = this.getEffectiveMaxHp(p.classId, 0);
      p.hp = p.maxHp;
      p.downed = false;
      p.reviveProgress = 0;
      p.invulnTimer = 0.9;
      p.flashTimer = 0;
      p.knockX = 0;
      p.knockY = 0;
      p.dashTimer = 0;
      p.dashDirX = 0;
      p.dashDirY = 0;
      p.slashCooldown = 0;
      p.dashCooldown = 0;
      p.pendingSlashes = [];
      p.activePowerUp = null;
      p.upgrades = {};
      p.bonusMaxHp = 0;
      p.vampKillCounter = 0;
      p.comboGuardCharges = 0;
      p.attackStep = 0;
      p.attackStepTimer = 0;
      p.aimLock = false;
      p.special = createSpecialState();
      p.kills = 0;
      p.coins = 0;
    }

    this.beginWave(1);
    this.pendingEvents.push({ type: 'restart' });
  }

  /** Everything needed to carry on later, or null once the run is over. */
  public exportRun(): CoopRunState | null {
    const players = [...this.players.values()];
    if (this.phase === 'gameover' || players.length === 0) return null;
    // Behind the victory screen the wave is won, but the doors are not open yet
    const cleared = this.doorsOpen || this.victoryPending;
    return {
      run: {
        version: 1,
        savedAt: Date.now(),
        classId: players[0].classId,
        weapon: players[0].weapon,
        modifier: this.modifier,
        trial: this.trial,
        seconds: Math.floor(this.runSeconds),
        dailyDateKey: null,
        runSeed: 0,
        wave: this.wave,
        hp: players[0].maxHp,
        maxHp: players[0].maxHp,
        xp: this.stats.xp,
        xpToNext: this.stats.xpToNext,
        level: this.stats.level,
        coins: this.stats.coins,
        kills: this.stats.kills,
        score: this.stats.score,
        maxCombo: this.teamMaxCombo,
        upgrades: {},
        curses: [...this.activeCurses],
        relics: [...this.relics],
        biome: this.biome,
        roomShape: this.roomShape,
        entrySide: this.entrySide,
        victoryShown: this.victoryShown,
        tyrantSlain: this.bossProgress?.tyrantSlain ?? false,
        endlessActive: false,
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
        ...(this.pendingForcedBossKind ? { bossKind: this.pendingForcedBossKind } : {}),
        ...(cleared
          ? {
              waveCleared: true,
              doors: this.doors.map((d) => ({ ...d })),
              pedestals: this.pedestals.map((pk) => ({ ...pk })),
              merchantRerollCount: this.merchantRerollCount,
              merchantBuysInVisit: this.merchantBuysInVisit,
            }
          : {}),
      },
      heroes: players.map((p) => {
        const choices = this.playerUpgradeChoices.get(p.id);
        return {
          hp: p.hp,
          downed: p.downed,
          bonusMaxHp: p.bonusMaxHp,
          upgrades: { ...p.upgrades },
          kills: p.kills,
          coins: p.coins,
          specialCharge: p.special.charge,
          ...(choices ? { pendingUpgradeIds: choices.map((u) => u.id) } : {}),
        };
      }),
    };
  }

  /** Continues a saved run. Its heroes must have joined first, in the same order. */
  public restoreRun({ run, heroes }: CoopRunState): void {
    this.pendingEvents = [];
    this.stats = {
      ...createInitialStats(),
      xp: run.xp,
      xpToNext: run.xpToNext,
      level: run.level,
      coins: run.coins,
      kills: run.kills,
      score: run.score,
    };
    this.teamMaxCombo = run.maxCombo;
    this.trial = run.trial;
    this.runSeconds = run.seconds;
    this.activeCurses = [...run.curses];
    this.relics = [...(run.relics ?? [])];
    this.victoryShown = run.victoryShown;
    if (this.bossProgress) this.bossProgress.tyrantSlain = run.tyrantSlain ?? false;
    this.pendingForcedBossKind = undefined;

    [...this.players.values()].forEach((p, i) => {
      const hero = heroes[i];
      if (!hero) return;
      p.bonusMaxHp = hero.bonusMaxHp;
      p.maxHp = this.getEffectiveMaxHp(p.classId, hero.bonusMaxHp);
      p.downed = hero.downed && Boolean(run.waveCleared);
      p.hp = p.downed ? 0 : Math.max(1, Math.min(p.maxHp, hero.hp));
      p.upgrades = { ...hero.upgrades };
      p.kills = hero.kills;
      p.coins = hero.coins;
      p.special = createSpecialState(hero.specialCharge);
      const choices = (hero.pendingUpgradeIds ?? []).flatMap(
        (id) => UPGRADE_POOL.find((u) => u.id === id) ?? []
      );
      if (choices.length > 0) this.playerUpgradeChoices.set(p.id, choices);
    });

    this.setChamberState(run.biome, run.roomShape, run.entrySide);
    if (!run.waveCleared && run.surprise) {
      this.wave = run.wave;
      this.placeHeroes(getDoorSpawnPoint(run.entrySide), run.entrySide);
      this.enterSurpriseRoom(run.surprise.kind);
      return;
    }
    if (!run.waveCleared) {
      this.pendingForcedBossKind = run.bossKind;
      this.placeHeroes(getDoorSpawnPoint(run.entrySide), run.entrySide);
      this.beginWave(run.wave);
      return;
    }

    this.wave = run.wave;
    this.inMerchantRoom = Boolean(run.inMerchantRoom);
    this.surprise = run.surprise
      ? createSurpriseRoom(run.surprise.kind, run.surprise)
      : null;
    this.merchantRerollCount = run.merchantRerollCount ?? 0;
    this.merchantBuysInVisit = run.merchantBuysInVisit ?? 0;
    this.pendingSpawns = [];
    this.pendingSpawnModifiers = [];
    this.pillars = [];
    this.spikes = [];
    this.lava = [];
    this.props = [];
    if (run.doors && run.doors.length > 0) {
      this.isBossWave = false;
      this.pedestals = (run.pedestals ?? []).map((pk) => ({ ...pk, id: this.nextId++ }));
      this.doors = run.doors.map((d) => ({ ...d }));
      this.doorsOpen = true;
      this.waveBannerText = this.inMerchantRoom ? 'EMBER MERCHANT' : 'CHOOSE A DOOR';
      this.waveBannerTimer = 2.6;
    } else {
      // Saved behind the victory screen: the boss is beaten, so hand out its rewards
      this.isBossWave = true;
      this.openChamberDoors();
    }
    this.placeHeroes(
      findRestingSpot(run.entrySide, this.doors, this.pedestals, this.getSolidObstacles(), 5, 12),
      run.entrySide
    );
  }

  /** Opens the way into endless mode once the team closes the victory screen. */
  public continueAfterVictory(): void {
    if (!this.victoryPending) return;
    this.victoryPending = false;
    this.openChamberDoors();
  }

  public getLayoutVersion(): number {
    return this.layoutVersion;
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
    this.pendingDoorId = null;
    this.doorCountdown = 0;
    this.layoutVersion += 1;
  }

  public drainEvents(): NetEvent[] {
    if (this.pendingEvents.length === 0) return [];
    const copy = this.pendingEvents;
    this.pendingEvents = [];
    return copy;
  }

  public step(rawDt: number): void {
    const dt = Math.min(Math.max(rawDt, 0), 0.05);
    this.elapsedTime += dt;

    if (this.players.size === 0 || this.phase === 'gameover' || this.victoryPending) {
      return;
    }

    // In individual (local co-op) mode, combat stays paused with no auto-pick timer until every player chooses.
    if (this.playerUpgradeChoices.size === 0) this.runSeconds += dt;
    if (this.upgradeMode === 'individual') {
      if (this.playerUpgradeChoices.size > 0) {
        return;
      }
    } else if (this.upgradeBannerChoices.length > 0) {
      // Auto-select first upgrade if online team hasn't picked after 10 seconds so co-op keeps flowing
      this.upgradeTimer += dt;
      if (this.upgradeTimer >= 10) {
        this.applyUpgradeChoice(0);
      }
      return;
    }

    if (this.waveBannerTimer > 0) {
      this.waveBannerTimer = Math.max(0, this.waveBannerTimer - dt);
    }

    if (!this.inMerchantRoom) {
      this.updateWaveSpawns(dt);
      if (this.victoryPending) return;
      this.updateShiftBlocks(dt);
    }
    this.updateDoors(dt);
    this.updatePedestals(dt);
    this.updatePlayers(dt);
    if (!this.inMerchantRoom) {
      this.updateTraps();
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
  }

  private getExtraBlockedLayoutRects(): Rect[] {
    return [
      ...this.carvedWalls,
      ...ROOM_SHAPE_DEFS[this.roomShape].shiftSlots,
      ...getDoorwayAprons(),
    ];
  }

  private applyWaveLayout(waveNum: number): void {
    const playerPositions = Array.from(this.players.values())
      .filter((p) => !p.downed)
      .map((p) => ({ x: p.x, y: p.y }));
    const layout = generateWaveLayout(
      waveNum,
      playerPositions.length > 0 ? playerPositions : SPAWN_OFFSETS.slice(0, 2),
      Math.random,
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
    this.layoutVersion += 1;

    // Push any surviving pickups clear of newly spawned solid cover
    const obstacles = this.getSolidObstacles();
    for (const pk of this.pickups) {
      const resolved = resolveWorldObstacles(pk.x, pk.y, 4, obstacles);
      pk.x = resolved.x;
      pk.y = resolved.y;
    }

    this.pendingEvents.push({
      type: 'layout_shift',
      pillars: this.pillars,
      props: this.props.map((pr) => ({ x: pr.x, y: pr.y })),
    });
  }

  private beginWave(waveNum: number): void {
    this.surprise = null;
    const playerScale = 1 + Math.max(0, this.players.size - 1) * 0.45;
    const plan = buildWavePlan(waveNum, this.stats.level, this.modifier, this.biome);
    this.wave = plan.wave;
    this.isBossWave = plan.isBossWave;
    if (!plan.isBossWave) {
      this.activeBossKind = undefined;
      this.activeBossName = undefined;
    } else if (!this.pendingForcedBossKind) {
      this.pendingForcedBossKind = pickBossForWave(
        plan.wave,
        this.modifier,
        Math.random,
        this.bossProgress
      );
    }
    if (this.pendingForcedBossKind === 'ember_tyrant') {
      // The Tyrant fights alone at first and calls its own guards
      plan.spawns.length = 1;
      plan.spawnModifiers.length = 1;
    }
    const rules = this.getRunRules();
    this.hpScale = plan.hpScale * playerScale * rules.enemyHpMult;
    this.speedScale = plan.speedScale * rules.speedMult;

    this.pendingSpawns = [...plan.spawns];
    this.pendingSpawnModifiers = [...plan.spawnModifiers];
    // Add extra escort enemies for bigger co-op squads
    const extraCount = Math.max(0, this.players.size - 1);
    for (let i = 0; i < extraCount; i++) {
      this.pendingSpawns.push(i % 2 === 0 ? 'slime' : 'bat');
      this.pendingSpawnModifiers.push({ isElite: waveNum >= 4 && i === 0, isChampion: false });
    }

    promoteElites(this.pendingSpawns, this.pendingSpawnModifiers, rules.extraElites);
    for (const p of this.players.values()) p.waveHurt = false;

    for (const p of this.players.values()) {
      const d = computeDerivedCombat(
        this.getPlayerUpgrades(p),
        p.classId,
        p.activePowerUp?.id ?? null,
        this.activeCurses,
        this.modifier,
        relicDamageMult(this.relics, p, this.stats.coins),
        p.weapon
      );
      p.comboGuardCharges = d.comboGuardMax;
    }

    this.spawnTimer = waveNum === 1 ? 0.9 : 0.35;
    this.waveClearDelay = 0;
    this.waveBannerText = plan.isBossWave ? 'BOSS WAVE' : `WAVE ${plan.wave}`;
    this.waveBannerTimer = 1.6;

    if (waveNum > 1) {
      // Revive downed teammates on wave clear!
      for (const p of this.players.values()) {
        if (p.downed) {
          p.downed = false;
          p.hp = Math.max(2, Math.floor(p.maxHp / 2));
          p.reviveProgress = 0;
          p.invulnTimer = 1.4;
          this.pendingEvents.push({ type: 'revive', x: p.x, y: p.y, name: p.name });
        }
      }
    }

    this.applyWaveLayout(waveNum);
    this.waveBannerText = plan.isBossWave
      ? `${BIOME_DEFS[this.biome].shortName} · BOSS`
      : waveNum === 1 || this.doors.length === 0
        ? `${BIOME_DEFS[this.biome].shortName} · WAVE ${this.wave}`
        : `WAVE ${this.wave}`;
    this.pendingEvents.push({ type: 'wave', wave: this.wave, isBoss: this.isBossWave });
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

  private updateShiftBlocks(dt: number): void {
    if (this.doorsOpen || this.shiftBlocks.length === 0) return;

    const stepped = stepShiftBlocks(this.shiftBlocks, dt);
    this.shiftBlocks = stepped.next;

    if (stepped.lockedSolid.length > 0) {
      const obstacles = this.getSolidObstacles();
      for (const p of this.players.values()) {
        const res = resolveWorldObstacles(p.x, p.y, 5, obstacles);
        p.x = res.x;
        p.y = res.y;
      }
      for (const e of this.enemies) {
        if (e.kind === 'bat' || e.dyingTimer > 0) continue;
        const res = resolveWorldObstacles(e.x, e.y, e.radius, obstacles);
        e.x = res.x;
        e.y = res.y;
      }
      for (const pk of this.pickups) {
        const res = resolveWorldObstacles(pk.x, pk.y, 4, obstacles);
        pk.x = res.x;
        pk.y = res.y;
      }
      this.pendingEvents.push({
        type: 'shift_lock',
        blocks: stepped.lockedSolid.map((b) => ({ x: b.x, y: b.y })),
      });
    }

    if (stepped.finishedDrop.length > 0) {
      this.pendingEvents.push({
        type: 'shift_drop',
        blocks: stepped.finishedDrop.map((b) => ({ x: b.x, y: b.y })),
      });
    }

    // Trigger periodic mid-wave stone shifts during active combat
    const hasActiveCombat =
      this.pendingSpawns.length > 0 || this.enemies.some((e) => e.dyingTimer <= 0);
    if (!hasActiveCombat) return;

    this.shiftTimer -= dt;
    if (this.shiftTimer <= 0) {
      const shifted = triggerRandomShift(this.shiftBlocks, Math.random, this.isBossWave ? 1 : 2);
      this.shiftBlocks = shifted.next;
      if (shifted.started.length > 0) {
        this.pendingEvents.push({
          type: 'shift_telegraph',
          blocks: shifted.started.map((b) => ({
            x: b.x,
            y: b.y,
            rising: b.phase === 'telegraph_rise',
          })),
        });
      }
      this.shiftTimer =
        SHIFT_INTERVAL_MIN + Math.random() * (SHIFT_INTERVAL_MAX - SHIFT_INTERVAL_MIN);
    }
  }

  private openChamberDoors(allowMerchantDoor = true): void {
    this.doors = rollChamberDoors(
      this.wave,
      this.biome,
      this.roomShape,
      this.entrySide,
      Math.random,
      undefined,
      allowMerchantDoor && !this.inMerchantRoom,
      this.modifier,
      this.bossProgress,
      this.inMerchantRoom
    );
    if (!this.inMerchantRoom && !this.surprise) {
      this.doors = addSurpriseDoor(this.doors, this.wave, this.modifier, Math.random);
    }
    this.doorsOpen = true;
    this.pendingDoorId = null;
    this.doorCountdown = 0;
    this.layoutVersion += 1;
    // Gently retract shifting blocks once chamber is clear so doorways are unobstructed
    this.shiftBlocks = this.shiftBlocks.map((b) =>
      b.phase === 'solid' || b.phase === 'telegraph_rise'
        ? { ...b, phase: 'retracted', timer: 0 }
        : b
    );
    if (this.isBossWave && !this.inMerchantRoom) {
      this.pedestals = raisePrices(
        rollPostBossPedestals(this.wave, this.getClosedCurses(), Math.random, () => this.nextId++),
        this.getRunRules().priceMult
      );
      this.pedestals.push(
        ...rollRelicPedestals(
          this.relics,
          this.roomShape,
          [...this.pillars, ...this.spikes, ...this.props, ...this.lava],
          Math.random,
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
    this.pendingEvents.push({
      type: 'doors_open',
      isBossDoor: this.doors.some((d) => d.isBossDoor),
    });
  }

  private updateDoors(dt: number): void {
    if (!this.doorsOpen || this.doors.length === 0) return;
    const living = this.getLivingPlayers();
    if (living.length === 0) return;

    let triggeredDoor: ChamberDoorDef | null = null;
    let insideCount = 0;

    if (this.pendingDoorId !== null) {
      triggeredDoor = this.doors.find((d) => d.id === this.pendingDoorId) ?? null;
    }

    if (!triggeredDoor) {
      for (const door of this.doors) {
        if (living.some((p) => Math.hypot(p.x - door.triggerX, p.y - door.triggerY) <= DOOR_TRIGGER_RADIUS)) {
          triggeredDoor = door;
          this.pendingDoorId = door.id;
          this.doorCountdown = COOP_DOOR_COUNTDOWN_SECONDS;
          break;
        }
      }
    }

    if (!triggeredDoor) {
      this.doorCountdown = 0;
      return;
    }

    for (const p of living) {
      if (
        Math.hypot(p.x - triggeredDoor.triggerX, p.y - triggeredDoor.triggerY) <=
        DOOR_TRIGGER_RADIUS + 4
      ) {
        insideCount += 1;
      }
    }

    if (insideCount >= living.length) {
      this.enterChamberDoor(triggeredDoor);
      return;
    }

    this.doorCountdown -= dt;
    if (this.doorCountdown <= 0) {
      this.enterChamberDoor(triggeredDoor);
    }
  }

  private getMerchantUpgradeSource(): Partial<Record<UpgradeId, number>> {
    if (this.upgradeMode === 'individual') {
      const first = this.players.values().next().value;
      return first ? first.upgrades : {};
    }
    return this.stats.upgrades;
  }

  /** Gathers the team around one spot, standing still and briefly safe. */
  private placeHeroes(spot: Vec2, entrySide: DoorSide): void {
    let idx = 0;
    for (const p of this.players.values()) {
      const offX = (idx % 2 === 0 ? -1 : 1) * (entrySide === 'north' || entrySide === 'south' ? 8 : 4);
      const offY = (idx < 2 ? -1 : 1) * (entrySide === 'west' || entrySide === 'east' ? 8 : 4);
      p.x = spot.x + offX;
      p.y = spot.y + offY;
      p.knockX = 0;
      p.knockY = 0;
      p.dashTimer = 0;
      p.dashDirX = 0;
      p.dashDirY = 0;
      p.dashBuffer = 0;
      p.slashBuffer = 0;
      p.pendingSlashes = [];
      p.invulnTimer = Math.max(p.invulnTimer, 0.9);
      idx += 1;
    }
  }

  private enterChamberDoor(door: ChamberDoorDef): void {
    const entrySide = oppositeDoorSide(door.side);
    this.pendingForcedBossKind = door.isBossDoor ? door.targetBossKind : undefined;
    this.setChamberState(door.targetBiome, door.targetShape, entrySide);
    this.projectiles = [];
    this.flames = [];
    this.shockwaves = [];
    this.pickups = [];
    this.pedestalDeniedCooldown.clear();

    const baseSpawn = getDoorSpawnPoint(entrySide, door.isMerchantDoor);
    this.placeHeroes(baseSpawn, entrySide);

    if (door.surprise) {
      this.inMerchantRoom = false;
      this.pendingEvents.push({
        type: 'chamber_enter',
        side: door.side,
        biome: this.biome,
        shape: this.roomShape,
        surprise: door.surprise,
      });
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
      this.activeBossName = undefined;
      this.pedestals = this.rollShopPedestals(0);
      this.pendingEvents.push({
        type: 'chamber_enter',
        side: door.side,
        biome: this.biome,
        shape: this.roomShape,
        isMerchantRoom: true,
      });
      this.openChamberDoors(false);
      return;
    }

    this.inMerchantRoom = false;
    this.merchantBuysInVisit = 0;
    this.pedestals = [];
    this.pendingEvents.push({
      type: 'chamber_enter',
      side: door.side,
      biome: this.biome,
      shape: this.roomShape,
    });
    this.beginWave(this.wave + 1);
  }

  private enterSurpriseRoom(kind: SurpriseKind): void {
    this.surprise = createSurpriseRoom(kind);
    this.enemies = [];
    this.pendingSpawns = [];
    this.pendingSpawnModifiers = [];
    this.pillars = [];
    this.spikes = [];
    this.lava = [];
    this.props = [];
    this.isBossWave = false;
    this.activeBossKind = undefined;
    this.activeBossName = undefined;
    this.pedestals = createSurprisePedestals(
      kind,
      this.stats.coins,
      this.players.size,
      () => this.nextId++
    );
    if (startsAtOnce(kind)) {
      this.applyWaveLayout(this.wave % 5 === 0 ? this.wave + 1 : this.wave);
      this.startSurpriseFight(this.surprise);
    } else {
      this.openChamberDoors();
    }
    this.waveBannerText = SURPRISE_DEFS[kind].name;
    this.waveBannerTimer = 2.6;
  }

  private startSurpriseFight(room: SurpriseRoom, opened: { chest?: Vec2; mirror?: Vec2 } = {}): void {
    const heroes = this.players.size;
    const fight = planSurpriseFight(
      room.kind,
      this.wave,
      this.stats.level,
      this.modifier,
      this.biome,
      heroes
    );
    room.phase = 'fight';
    room.timer = room.kind === 'survival' ? SURVIVE_SECONDS : 0;
    this.pendingSpawns = fight.spawns;
    this.pendingSpawnModifiers = fight.modifiers;
    // Every hero has a shadow of their own, so those need no extra health
    const rules = this.getRunRules();
    this.hpScale = rules.enemyHpMult * fight.hpScale * (room.kind === 'mirror' ? 1 : 1 + Math.max(0, heroes - 1) * 0.45);
    this.speedScale = fight.speedScale * rules.speedMult;
    this.spawnTimer = 0.9;
    this.waveClearDelay = 0;
    this.doors = [];
    this.doorsOpen = false;
    this.pendingDoorId = null;
    this.doorCountdown = 0;
    this.layoutVersion += 1;
    this.pendingEvents.push({ type: 'ambush', ...opened });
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
      if (before <= 6 && Math.ceil(room.timer) < before) this.pendingEvents.push({ type: 'countdown' });
    }
    if (this.pendingSpawns.length > 0) {
      this.spawnTimer -= dt;
      const living = this.enemies.filter((e) => e.dyingTimer <= 0).length;
      if (this.spawnTimer <= 0 && living < getSurpriseFoeLimit(room.kind, this.wave, this.players.size)) {
        const mod = this.pendingSpawnModifiers.shift();
        const kind = this.pendingSpawns.shift()!;
        if (kind === 'mirrorShade') this.spawnShadow(this.pendingSpawns.length);
        else this.spawnEnemy(kind, undefined, undefined, undefined, mod?.isElite);
        this.spawnTimer = getSurpriseSpawnSeconds(room.kind);
      }
      return;
    }
    if (this.enemies.length > 0) return;
    this.waveClearDelay += dt;
    if (this.waveClearDelay >= 0.6) this.finishSurprise(room);
  }

  /** The shadow of one of the heroes, counted from the last one to join. */
  private spawnShadow(fromLast: number): void {
    const heroes = [...this.players.values()];
    const index = Math.max(0, heroes.length - 1 - fromLast);
    const hero = heroes[index];
    const at = getMirrorSpot(index, heroes.length);
    this.spawnEnemy('mirrorShade', at.x, at.y);
    Object.assign(this.enemies[this.enemies.length - 1], {
      heroClass: hero.classId,
      heroWeapon: hero.weapon,
      heroSlot: hero.slot,
      cooldown: 1.2,
    });
  }

  private settleDice(room: SurpriseRoom, roll: DiceRoll): void {
    const won = isDiceWin(roll);
    const thrower = roll.playerId ? this.players.get(roll.playerId) : undefined;
    if (roll.stake === 'gold') {
      this.stats.coins = Math.max(0, this.stats.coins + (won ? roll.cost : -roll.cost));
    } else if (won) {
      if (thrower) thrower.special.charge = SPECIAL_FULL;
      this.spawnPowerUpPickup(rollPowerUpDrop('boss', 0) ?? 'fury', 160, 128);
    } else if (thrower) {
      thrower.hp = Math.max(1, thrower.hp - DICE_BLOOD_PRICE);
      thrower.flashTimer = 0.18;
    }
    this.pedestals = clearDiceTable(room, this.pedestals, this.stats.coins, () => this.nextId++);
    this.pendingEvents.push({ type: 'dice', stake: roll.stake, cost: roll.cost, won });
  }

  /** A hero without the health to pay is turned away. */
  private denyWeak(pk: MerchantPedestal, buyer: ServerPlayer, price: number): boolean {
    if (buyer.hp > price) return false;
    pk.progress = 0;
    if (!this.pedestalDeniedCooldown.has(pk.id)) {
      this.pedestalDeniedCooldown.set(pk.id, 0.9);
      this.pendingEvents.push({ type: 'pedestal_denied', x: pk.x, y: pk.y, reason: 'TOO WEAK' });
    }
    return true;
  }

  private finishSurprise(room: SurpriseRoom): void {
    room.phase = 'done';
    room.timer = 0;
    this.pendingSpawns = [];
    this.pendingSpawnModifiers = [];
    // Whatever is still standing falls apart, without loot
    const fallen: Vec2[] = [];
    for (const e of this.enemies) {
      if (e.dyingTimer > 0) continue;
      e.hp = 0;
      e.dyingTimer = 0.24;
      fallen.push({ x: e.x, y: e.y });
    }
    this.projectiles = this.projectiles.filter((pr) => pr.owner !== 'enemy');
    this.pendingEvents.push({ type: 'surprise_done', kind: room.kind, fallen });

    const gold = getSurpriseGold(this.wave, room.kind);
    for (let i = 0; i < 6; i++) this.spawnPickup('coin', 160, 96, Math.ceil(gold / 6));
    const relics =
      room.kind === 'cursed_chest'
        ? rollRelicPedestals(
            this.relics,
            this.roomShape,
            [{ x: 144, y: 78, w: 32, h: 28 }],
            Math.random,
            () => this.nextId++
          )
        : [];
    this.pedestals.push(...relics);
    if (relics.length === 0) {
      for (let i = 0; i < this.players.size; i++) {
        if (this.modifier !== 'no_hearts') this.spawnPickup('heart', 160, 96, 4);
      }
      this.spawnPowerUpPickup(rollPowerUpDrop('boss', 0) ?? 'fury', 160, 96);
    }
    // The fallen get up again, as they do after any wave
    for (const p of this.players.values()) {
      if (!p.downed) continue;
      p.downed = false;
      p.hp = Math.max(2, Math.floor(p.maxHp / 2));
      p.reviveProgress = 0;
      p.invulnTimer = 1.4;
      this.pendingEvents.push({ type: 'revive', x: p.x, y: p.y, name: p.name });
    }
    this.openChamberDoors();
    this.waveBannerText = SURPRISE_DEFS[room.kind].done;
    if (room.kind === 'mirror' && !this.isUpgradePending()) this.offerUpgrades();
  }

  /** The two ways to deal with the trapped soul. Returns false when the team cannot pay. */
  private chooseSoul(pk: MerchantPedestal, buyer: ServerPlayer, room: SurpriseRoom): boolean {
    const freed = pk.kind === 'soul_free';
    if (freed && this.denyWeak(pk, buyer, SOUL_BLOOD_PRICE)) return false;
    if (!freed) this.stats.coins -= pk.cost;
    for (const p of this.getLivingPlayers()) {
      if (freed) {
        // The one who chose can always pay; a weaker friend is left with a sliver
        p.hp = Math.max(1, p.hp - SOUL_BLOOD_PRICE);
        p.flashTimer = 0.18;
      } else {
        p.hp = p.maxHp;
        p.special.charge = SPECIAL_FULL;
      }
    }
    room.phase = 'done';
    this.pedestals = [];
    this.pendingEvents.push({ type: 'soul', freed });
    if (freed) this.offerUpgrades();
    return true;
  }

  private updatePedestals(dt: number): void {
    if (this.pedestals.length === 0 || this.surprise?.roll) return;
    for (const [id, cd] of this.pedestalDeniedCooldown.entries()) {
      const nextCd = cd - dt;
      if (nextCd <= 0) this.pedestalDeniedCooldown.delete(id);
      else this.pedestalDeniedCooldown.set(id, nextCd);
    }

    const living = this.getLivingPlayers();
    if (living.length === 0) return;

    for (let i = 0; i < this.pedestals.length; i++) {
      const pk = this.pedestals[i];
      if (pk.purchased) {
        pk.progress = 0;
        continue;
      }

      let buyer: ServerPlayer | null = null;
      let bestDist = PEDESTAL_TRIGGER_RADIUS;
      for (const p of living) {
        const d = Math.hypot(p.x - pk.x, p.y - pk.y);
        if (d <= bestDist) {
          bestDist = d;
          buyer = p;
        }
      }

      if (!buyer) {
        pk.progress = Math.max(0, pk.progress - dt * 2.2);
        continue;
      }

      pk.progress = Math.min(1, pk.progress + dt / PEDESTAL_BUY_SECONDS);
      if (pk.progress >= 1) {
        const completed = this.completePedestalPurchase(pk, buyer);
        if (completed) {
          break; // reroll may replace this.pedestals
        }
      }
    }
  }

  private completePedestalPurchase(pk: MerchantPedestal, buyer: ServerPlayer): boolean {
    if (pk.kind === 'chest' && this.surprise) {
      pk.purchased = true;
      pk.progress = 0;
      this.startSurpriseFight(this.surprise, { chest: { x: pk.x, y: pk.y } });
      this.waveBannerText = 'THEY ARE AWAKE';
      this.waveBannerTimer = 1.8;
      return true;
    }

    if (pk.kind === 'mirror' && this.surprise) {
      this.pedestals = [];
      this.startSurpriseFight(this.surprise, { mirror: { x: pk.x, y: pk.y } });
      this.waveBannerText = 'THEY STEP OUT';
      this.waveBannerTimer = 1.8;
      return true;
    }

    if (pk.kind === 'relic' && pk.relicId) {
      this.relics.push(pk.relicId);
      // Taking one gives up the other
      this.pedestals = this.pedestals.filter((p) => p.kind !== 'relic');
      this.pendingEvents.push({
        type: 'purchase',
        x: pk.x,
        y: pk.y,
        label: pk.label,
        accent: pk.accent,
        cost: 0,
        relicId: pk.relicId,
      });
      return true;
    }

    if (!isFreePedestal(pk.kind) && this.stats.coins < pk.cost) {
      pk.progress = 0;
      if (!this.pedestalDeniedCooldown.has(pk.id)) {
        this.pedestalDeniedCooldown.set(pk.id, 0.9);
        this.pendingEvents.push({ type: 'pedestal_denied', x: pk.x, y: pk.y });
      }
      return false;
    }

    if ((pk.kind === 'soul_free' || pk.kind === 'soul_take') && this.surprise) {
      return this.chooseSoul(pk, buyer, this.surprise);
    }

    if ((pk.kind === 'stake_gold' || pk.kind === 'stake_blood') && this.surprise) {
      const stake = pk.kind === 'stake_gold' ? 'gold' : 'blood';
      if (stake === 'blood' && this.denyWeak(pk, buyer, DICE_BLOOD_PRICE)) return false;
      pk.progress = 0;
      throwDice(this.surprise, stake, pk.cost, Math.random, buyer.id);
      this.pendingEvents.push({ type: 'dice', stake, cost: pk.cost });
      return true;
    }

    if (pk.kind === 'reroll') {
      this.stats.coins -= pk.cost;
      this.merchantRerollCount += 1;
      const keptShrine = this.pedestals.find((p) => p.kind === 'shrine' && !p.purchased);
      const next = this.rollShopPedestals(this.merchantRerollCount);
      if (!keptShrine && next.length === 4 && next[3].kind === 'shrine') {
        next[3].purchased = true;
      }
      this.pedestals = next;
      this.pendingEvents.push({
        type: 'purchase',
        x: pk.x,
        y: pk.y,
        label: 'RESTOCKED',
        accent: pk.accent,
        cost: pk.cost,
      });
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
          for (const p of this.players.values()) {
            p.maxHp = Math.max(2, p.maxHp - 2);
            p.hp = Math.min(p.hp, p.maxHp);
          }
        }
      }
      const def = CURSE_DEFS[pk.curseId];
      this.pendingEvents.push({
        type: 'shrine_accept',
        x: pk.x,
        y: pk.y,
        curseId: pk.curseId,
        label: def.name,
        accent: def.accent,
      });
      return false;
    }

    this.stats.coins -= pk.cost;
    pk.purchased = true;
    pk.progress = 0;

    if (pk.kind === 'supply_heart') {
      for (const p of this.players.values()) {
        if (!p.downed) {
          p.hp = Math.min(p.maxHp, p.hp + 4);
        }
      }
    } else if (pk.kind === 'supply_powerup' && pk.powerUpId) {
      const def = POWERUP_DEFS[pk.powerUpId];
      buyer.activePowerUp = {
        id: pk.powerUpId,
        remaining: def.duration,
        duration: def.duration,
      };
      this.pendingEvents.push({
        type: 'powerup_pickup',
        playerId: buyer.id,
        powerUpId: pk.powerUpId,
        x: pk.x,
        y: pk.y,
      });
    } else if (pk.kind === 'supply_xp') {
      this.grantTeamXp(45);
    } else if (pk.kind === 'upgrade' && pk.upgradeId) {
      if (this.upgradeMode === 'individual') {
        const prev = buyer.upgrades[pk.upgradeId] ?? 0;
        buyer.upgrades = { ...buyer.upgrades, [pk.upgradeId]: prev + 1 };
        if (pk.upgradeId === 'max_heart') {
          buyer.bonusMaxHp = Math.min(8, buyer.bonusMaxHp + 2);
          buyer.maxHp = this.getEffectiveMaxHp(buyer.classId, buyer.bonusMaxHp);
          if (!buyer.downed) buyer.hp = Math.min(buyer.maxHp, buyer.hp + 2);
        } else if (pk.upgradeId === 'combo_guard') {
          buyer.comboGuardCharges += 1;
        }
      } else {
        this.stats = applyUpgrade(this.stats, pk.upgradeId);
        if (pk.upgradeId === 'max_heart') {
          this.bonusMaxHp = Math.min(8, this.bonusMaxHp + 2);
        }
        for (const p of this.players.values()) {
          p.maxHp = this.getEffectiveMaxHp(p.classId, this.bonusMaxHp);
          if (pk.upgradeId === 'max_heart' && !p.downed) {
            p.hp = Math.min(p.maxHp, p.hp + 2);
          } else {
            p.hp = Math.min(p.maxHp, p.hp);
          }
          if (pk.upgradeId === 'combo_guard') {
            p.comboGuardCharges += 1;
          }
        }
      }
      this.merchantBuysInVisit += 1;
      const nextCost = Math.round(
        getMerchantUpgradeCost(this.wave, this.merchantBuysInVisit, this.upgradeMode === 'individual') *
          this.getRunRules().priceMult
      );
      for (const other of this.pedestals) {
        if (other.kind === 'upgrade' && !other.purchased) {
          other.cost = nextCost;
        }
      }
      this.pendingEvents.push({
        type: 'upgrade_picked',
        name: pk.label,
        accent: pk.accent,
      });
    }

    this.pendingEvents.push({
      type: 'purchase',
      x: pk.x,
      y: pk.y,
      label: pk.label,
      accent: pk.accent,
      cost: pk.cost,
    });
    return false;
  }

  private rollShopPedestals(rerolls: number): MerchantPedestal[] {
    const offers = rollMerchantRoomPedestals(
      this.wave,
      rerolls,
      this.getMerchantUpgradeSource(),
      this.getClosedCurses(),
      Math.random,
      () => this.nextId++,
      this.merchantBuysInVisit,
      this.upgradeMode === 'individual'
    );
    return raisePrices(offers, this.getRunRules().priceMult);
  }

  private grantTeamXp(amount: number): void {
    const res = addXp(this.stats, Math.round(amount * this.getRunRules().xpMult));
    this.stats = res.next;
    if (res.leveledUp && !this.isUpgradePending()) this.offerUpgrades();
  }

  private offerUpgrades(): void {
    if (this.upgradeMode === 'individual') {
      this.rollIndividualUpgrades();
      const firstChoices = this.playerUpgradeChoices.values().next().value ?? [];
      this.pendingEvents.push({
        type: 'levelup',
        level: this.stats.level,
        choices: firstChoices,
      });
    } else {
      const allPlayersAtHpCap =
        this.players.size > 0 &&
        Array.from(this.players.values()).every(
          (pl) =>
            pl.maxHp >= applyModifierMaxHp(CLASS_DEFS[pl.classId].maxHpCap, this.modifier)
        );
      this.upgradeBannerChoices = allPlayersAtHpCap
        ? rollUpgradeChoices(
            this.stats.upgrades,
            Math.random,
            3,
            'knight',
            CLASS_DEFS.knight.maxHpCap
          )
        : rollUpgradeChoices(this.stats.upgrades, Math.random, 3);
      this.upgradeTimer = 0;
      this.pendingEvents.push({
        type: 'levelup',
        level: this.stats.level,
        choices: this.upgradeBannerChoices,
      });
    }
  }

  private getLivingPlayers(): ServerPlayer[] {
    const list: ServerPlayer[] = [];
    for (const p of this.players.values()) {
      if (!p.downed) list.push(p);
    }
    return list;
  }

  private getNearestLivingPlayer(x: number, y: number): ServerPlayer | null {
    let best: ServerPlayer | null = null;
    let bestDist = Infinity;
    for (const p of this.players.values()) {
      if (p.downed) continue;
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    }
    return best;
  }

  private updateWaveSpawns(dt: number): void {
    if (this.surprise) {
      this.updateSurprise(this.surprise, dt);
      return;
    }
    if (this.pendingSpawns.length > 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.enemies.length < getMaxFoesAlive(this.wave, 14) + this.players.size - 1) {
        const nextKind = this.pendingSpawns.shift()!;
        const mod = this.pendingSpawnModifiers.shift() ?? { isElite: false, isChampion: false };
        this.spawnEnemy(nextKind, undefined, undefined, undefined, mod.isElite, mod.isChampion);
        const baseInterval = nextKind === 'boss' ? 0.9 : getSpawnInterval(this.wave, 0.85);
        this.spawnTimer = this.modifier === 'fast_waves' ? Math.max(0.24, baseInterval * 0.6) : baseInterval;
      }
      return;
    }

    if (this.doorsOpen) {
      return;
    }

    const living = this.enemies.filter((e) => e.dyingTimer <= 0).length;
    if (living === 0) {
      this.waveClearDelay += dt;
      const clearWait = this.modifier === 'fast_waves' ? 0.72 : 1.15;
      if (this.waveClearDelay >= clearWait) {
        for (const p of this.getLivingPlayers()) {
          if (p.classId === 'archer' && !p.waveHurt && this.wave >= DEAD_EYE_WAVE) {
            this.pendingEvents.push({ type: 'feat', feat: 'dead_eye' });
          }
          const mend =
            getWaveClearHeal(this.wave, this.getPlayerUpgrades(p).battle_mend ?? 0) + this.getRunRules().clearHeal;
          if (mend <= 0 || !canHeal(p, this.modifier)) continue;
          p.hp = Math.min(p.maxHp, p.hp + mend);
          this.pendingEvents.push({ type: 'skill_fx', fx: 'mend', x: p.x, y: p.y });
        }
        if (
          this.upgradeMode === 'individual' &&
          (this.tyrantJustSlain ||
            (!this.victoryShown && this.wave >= getVictoryWaveForModifier(this.modifier)))
        ) {
          this.pendingEvents.push({
            type: 'victory',
            overTyrant: this.tyrantJustSlain,
            first: !this.victoryShown,
          });
          this.victoryShown = true;
          this.victoryPending = true;
          this.tyrantJustSlain = false;
          return;
        }
        if (isChamberClearWave(this.wave, this.modifier)) {
          this.openChamberDoors();
        } else {
          this.beginWave(this.wave + 1);
        }
      }
    }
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
    const bossDef = bossKind ? getBossDef(bossKind) : undefined;
    const playerScale = 1 + Math.max(0, this.players.size - 1) * 0.45;
    const effectiveHpScale =
      kind === 'boss'
        ? computeEnemyHpScale(this.wave, this.stats.level, true) *
          getModifierEnemyHpMult(this.modifier) *
          this.getRunRules().bossHpMult *
          playerScale
        : this.hpScale;
    const baseStats = getEnemyBaseStats(kind, effectiveHpScale, this.speedScale);
    const stats = kind === 'boss' ? baseStats : applyEliteModifiers(baseStats, isElite, isChampion);
    const maxHp = bossDef ? Math.round(stats.hp * bossDef.hpMult) : stats.hp;
    const speed = bossDef ? stats.speed * bossDef.speedMult : stats.speed;
    let sx = customX ?? 160;
    let sy = customY ?? 48;

    if (customX === undefined || customY === undefined) {
      if (kind === 'boss') {
        const ca = ROOM_SHAPE_DEFS[this.roomShape].centerAnchor;
        sx = ca.x;
        sy = Math.max(ROOM_TOP + 18, ca.y - 36);
      } else {
        const livingPos = this.getLivingPlayers().map((lp) => ({ x: lp.x, y: lp.y }));
        const pt = pickShapeEnemySpawnPoint(
          this.roomShape,
          kind,
          livingPos.length > 0 ? livingPos : SPAWN_OFFSETS.slice(0, 2)
        );
        sx = pt.x;
        sy = pt.y;
      }
    }

    const spawnObstacles = kind === 'bat' ? this.getFlyingObstacles() : this.getSolidObstacles();
    const pos = resolveWorldObstacles(sx, sy, stats.radius, spawnObstacles);
    this.enemies.push({
      id: this.nextId++,
      kind,
      bossKind,
      x: pos.x,
      y: pos.y,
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
      cooldown: 0.65 + Math.random() * 0.9,
      hopPhase: Math.random() * Math.PI * 2,
      aimX: 160,
      aimY: 96,
      facingLeft: false,
      dyingTimer: 0,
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
      this.pendingEvents.push({ type: 'boss_spawn', bossKind, name: bossDef.name });
    }
  }

  private updatePlayers(dt: number): void {
    const obstacles = this.getSolidObstacles();

    for (const p of this.players.values()) {
      if (p.activePowerUp) {
        p.activePowerUp.remaining -= dt;
        if (p.activePowerUp.remaining <= 0) {
          const expiredId = p.activePowerUp.id;
          p.activePowerUp = null;
          this.pendingEvents.push({
            type: 'powerup_expire',
            playerId: p.id,
            powerUpId: expiredId,
          });
        }
      }
      const derived = computeDerivedCombat(
        this.getPlayerUpgrades(p),
        p.classId,
        p.activePowerUp?.id ?? null,
        this.activeCurses,
        this.modifier,
        relicDamageMult(this.relics, p, this.stats.coins),
        p.weapon
      );
      p.invulnTimer = Math.max(0, p.invulnTimer - dt);
      p.flashTimer = Math.max(0, p.flashTimer - dt);
      p.slashCooldown = Math.max(0, p.slashCooldown - dt);
      p.slashBuffer = Math.max(0, p.slashBuffer - dt);
      p.dashCooldown = Math.max(0, p.dashCooldown - dt);
      p.dashBuffer = Math.max(0, p.dashBuffer - dt);
      p.dashStrikeTimer = Math.max(0, p.dashStrikeTimer - dt);
      if (p.attackStepTimer > 0) {
        p.attackStepTimer = Math.max(0, p.attackStepTimer - dt);
        if (p.attackStepTimer <= 0) {
          p.attackStep = 0;
        }
      }

      if (p.downed) {
        p.pendingSlashes = [];
        p.attackStep = 0;
        p.attackStepTimer = 0;
        // Teammate revive when standing close
        let reviverNear = false;
        for (const other of this.players.values()) {
          if (other.id !== p.id && !other.downed) {
            if (Math.hypot(other.x - p.x, other.y - p.y) < 18) {
              reviverNear = true;
              break;
            }
          }
        }
        if (reviverNear) {
          p.reviveProgress = Math.min(1, p.reviveProgress + dt * 0.55);
          if (p.reviveProgress >= 1) {
            p.downed = false;
            p.reviveProgress = 0;
            p.hp = Math.max(2, Math.floor(p.maxHp / 2));
            p.invulnTimer = 1.2;
            this.pendingEvents.push({ type: 'revive', x: p.x, y: p.y, name: p.name });
          }
        } else {
          p.reviveProgress = Math.max(0, p.reviveProgress - dt * 0.25);
        }
        continue;
      }

      for (let i = p.pendingSlashes.length - 1; i >= 0; i--) {
        const ps = p.pendingSlashes[i];
        ps.timer -= dt;
        if (ps.timer <= 0) {
          p.pendingSlashes.splice(i, 1);
          this.executeMeleeStrike(
            p,
            derived,
            p.facingAngle + ps.angleOffset,
            ps.color,
            ps.damage,
            ps.handIndex
          );
        }
      }

      const input = normalizeVector(p.inputDx, p.inputDy);
      if (Math.abs(input.x) > 0.01 || Math.abs(input.y) > 0.01) {
        p.facingAngle = Math.atan2(input.y, input.x);
        if (Math.abs(input.x) >= Math.abs(input.y)) {
          p.facing = input.x < 0 ? 'left' : 'right';
        } else {
          p.facing = input.y < 0 ? 'up' : 'down';
        }
      }

      if (p.dashBuffer > 0 && p.dashCooldown <= 0 && p.dashTimer <= 0) {
        p.dashBuffer = 0;
        p.dashCooldown = derived.dashCooldown;
        p.dashTimer = DASH_SECONDS;
        p.dashStrikeTimer = DASH_STRIKE_SECONDS;
        p.invulnTimer = Math.max(p.invulnTimer, derived.dashInvuln);
        if (Math.abs(input.x) > 0.01 || Math.abs(input.y) > 0.01) {
          p.dashDirX = input.x;
          p.dashDirY = input.y;
        } else {
          p.dashDirX = Math.cos(p.facingAngle);
          p.dashDirY = Math.sin(p.facingAngle);
        }
        if (this.relics.includes('shade_cloak') && this.decoyCooldown <= 0) {
          this.decoyCooldown = DECOY_COOLDOWN_SECONDS;
          this.decoy = { x: p.x, y: p.y, life: DECOY_SECONDS, facing: p.facing, hero: { classId: p.classId, slot: p.slot, weapon: p.weapon } };
          this.pendingEvents.push({ type: 'relic_fx', relicId: 'shade_cloak', x: p.x, y: p.y });
        }
        this.pendingEvents.push({
          type: 'dash',
          playerId: p.id,
          x: p.x,
          y: p.y,
          facing: p.facing,
          classId: p.classId,
          slot: p.slot,
        });
        if (derived.echoDashLevel > 0) {
          const echoAngle = Math.atan2(p.dashDirY, p.dashDirX);
          this.projectiles.push({
            id: this.nextId++,
            x: p.x + p.dashDirX * 5,
            y: p.y + p.dashDirY * 5,
            vx: p.dashDirX * 210,
            vy: p.dashDirY * 210,
            life: 0.42,
            damage: derived.echoDashDamage,
            angle: echoAngle,
            owner: 'player',
            style: 'fireball',
            pierce: 2,
            knockSpeed: 95,
            hitEnemyIds: new Set(),
            attackerId: p.id,
            bouncesLeft: 0,
          });
        }
      }

      this.updateSkills(p, derived, dt);
      this.updateSpecial(p, derived, dt);

      if (p.slashBuffer > 0 && p.slashCooldown <= 0 && !blocksAttack(p.special)) {
        p.slashBuffer = 0;
        p.slashCooldown = derived.slashCooldown;
        const { heavyMult } = getSkills(this.getPlayerUpgrades(p));
        const heavy = heavyMult > 1 && p.restTimer >= HEAVY_REST_SECONDS;
        p.restTimer = 0;
        if (heavy) {
          this.pendingEvents.push({ type: 'skill_fx', fx: 'heavy', x: p.x, y: p.y, radius: 26 });
        }
        this.performAttack(p, heavy ? chargeAttack(derived, heavyMult) : derived);
      }

      let vx = 0;
      let vy = 0;
      if (p.dashTimer > 0) {
        p.dashTimer = Math.max(0, p.dashTimer - dt);
        vx = p.dashDirX * DASH_SPEED;
        vy = p.dashDirY * DASH_SPEED;
        if (derived.flameTrailLevel > 0) {
          p.flameDropTimer -= dt;
          if (p.flameDropTimer <= 0) {
            p.flameDropTimer = 0.05;
            this.flames.push({
              x: p.x,
              y: p.y + 2,
              life: 1.5 + derived.flameTrailLevel * 0.4,
              tickTimer: 0.08,
              damage: 6 + derived.flameTrailLevel * 4,
            });
          }
        }
      } else if (!p.aimLock) {
        const speed = derived.moveSpeed * (isVanished(p.special) ? VANISH_SPEED : 1);
        vx = input.x * speed;
        vy = input.y * speed;
      }

      vx += p.knockX;
      vy += p.knockY;
      p.knockX *= Math.pow(0.001, dt);
      p.knockY *= Math.pow(0.001, dt);

      const next = resolveWorldObstacles(p.x + vx * dt, p.y + vy * dt, p.radius, obstacles);
      p.x = next.x;
      p.y = next.y;
    }

    for (const prop of this.props) {
      if (prop.flashTimer > 0) prop.flashTimer = Math.max(0, prop.flashTimer - dt);
    }
  }

  private updateSpecial(
    p: ServerPlayer,
    derived: ReturnType<typeof computeDerivedCombat>,
    dt: number
  ): void {
    const striking = isVanished(p.special) && p.slashBuffer > 0;
    const cast = p.special.cast;
    stepSpecial(
      p.special,
      p.classId,
      {
        x: p.x,
        y: p.y,
        damage: derived.heroDamage,
        attackPressed: striking,
        power: getSpecialPower(this.getPlayerUpgrades(p), this.relics, p.weapon, this.getRunRules().chargeMult),
      },
      dt,
      {
        foes: this.enemies,
        hit: (e, amount, kx, ky, color, crit) => {
          if (this.damageEnemy(e, amount, kx, ky, p, color, crit) && e.kind === 'boss') {
            this.pendingEvents.push({ type: 'grand_finish' });
          }
        },
        shield: (seconds) => {
          p.invulnTimer = Math.max(p.invulnTimer, seconds);
        },
        decoy: (life) => {
          this.decoy = { x: p.x, y: p.y, life, facing: p.facing, hero: { classId: p.classId, slot: p.slot, weapon: p.weapon } };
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
          const spot = resolveWorldObstacles(x, y, p.radius, this.getSolidObstacles());
          p.x = spot.x;
          p.y = spot.y;
          p.facingAngle = angle;
          const [ax, ay] = [Math.cos(angle), Math.sin(angle)];
          p.facing =
            Math.abs(ax) >= Math.abs(ay) ? (ax < 0 ? 'left' : 'right') : ay < 0 ? 'up' : 'down';
        },
        fx: (ev) => this.pendingEvents.push({ type: 'special', playerId: p.id, ...ev }),
      }
    );
    if (countRingKills(cast) >= PYRE_KILLS) this.pendingEvents.push({ type: 'feat', feat: 'pyre_keeper' });
    if (striking && !isVanished(p.special)) {
      // This press was the strike; the next attack starts fresh
      p.slashBuffer = 0;
      p.slashCooldown = Math.max(p.slashCooldown, 0.2);
      this.decoy = undefined;
    }
  }

  /** Upgrades that act on their own: Ember Ward and Falling Embers. */
  private updateSkills(p: ServerPlayer, derived: ReturnType<typeof computeDerivedCombat>, dt: number): void {
    p.restTimer += dt;
    const skills = getSkills(this.getPlayerUpgrades(p), this.activeCurses);
    const foes = this.enemies.filter((e) => e.dyingTimer <= 0);

    for (const orb of getWardOrbs(p, skills.wardOrbs, this.elapsedTime)) {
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
        this.damageEnemy(e, skillDamage(derived, 0.35), away.x * push, away.y * push, p, '#ff9a3d');
      }
      this.projectiles = this.projectiles.filter((pr) => {
        if (pr.owner !== 'enemy') return true;
        if (Math.hypot(pr.x - orb.x, pr.y - orb.y) > WARD_ORB_RADIUS + 3) return true;
        this.pendingEvents.push({ type: 'skill_fx', fx: 'block', x: pr.x, y: pr.y });
        return false;
      });
    }

    if (skills.fallSeconds > 0 && foes.length > 0) {
      p.fallTimer += dt;
      if (p.fallTimer >= skills.fallSeconds) {
        p.fallTimer = 0;
        const { x, y } = foes[Math.floor(Math.random() * foes.length)];
        this.pendingEvents.push({ type: 'skill_fx', fx: 'fall', x: x, y: y, radius: FALL_RADIUS });
        for (const e of foes) {
          if (Math.hypot(e.x - x, e.y - y) > FALL_RADIUS + e.radius) continue;
          this.damageEnemy(e, skillDamage(derived, skills.fallMult), 0, 0, p, '#e86a24');
        }
      }
    }
  }

  /** Thornmail: being hurt strikes back at everything close. */
  private triggerThorns(p: ServerPlayer): void {
    const skills = getSkills(this.getPlayerUpgrades(p), this.activeCurses);
    if (skills.thornsMult <= 0) return;
    const derived = computeDerivedCombat(
      this.getPlayerUpgrades(p),
      p.classId,
      p.activePowerUp?.id ?? null,
      this.activeCurses,
      this.modifier,
      relicDamageMult(this.relics, p, this.stats.coins),
        p.weapon
    );
    const at: Vec2 = p;
    this.pendingEvents.push({ type: 'skill_fx', fx: 'thorns', x: at.x, y: at.y, radius: THORNS_RADIUS });
    for (const e of [...this.enemies]) {
      if (e.dyingTimer > 0 || Math.hypot(e.x - at.x, e.y - at.y) > THORNS_RADIUS + e.radius) continue;
      if (skills.thornsChill) {
        e.slowTimer = Math.max(e.slowTimer, 2);
        e.slowFactor = Math.min(e.slowFactor, 0.55);
      }
      const away = normalizeVector(e.x - at.x, e.y - at.y);
      const push = e.kind === 'boss' ? 0 : 90;
      this.damageEnemy(e, skillDamage(derived, skills.thornsMult), away.x * push, away.y * push, p, '#6de058');
    }
  }

  private performAttack(
    p: ServerPlayer,
    derived: ReturnType<typeof computeDerivedCombat>
  ): void {
    const comboStep = stepAttackCombo(p.attackStep, p.attackStepTimer);
    p.attackStep = comboStep.nextStep;
    p.attackStepTimer = comboStep.nextTimer;
    const isFinisher = comboStep.isFinisher;
    const finisherSpec = FINISHER_SPECS[p.classId];

    const comboDmg = applyComboDamageBonus(derived.slashDamage, this.teamCombo);
    const dashStrike = derived.dashStrikeMult > 1 && p.dashStrikeTimer > 0;
    if (dashStrike) p.dashStrikeTimer = 0;
    const finalDmg = Math.max(
      1,
      Math.round(
        comboDmg * (isFinisher ? finisherSpec.damageMult : 1) * (dashStrike ? derived.dashStrikeMult : 1)
      )
    );

    if (derived.attackStyle === 'projectile') {
      const angles = resolveProjectileAngles(
        p.facingAngle,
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
          id: this.nextId++,
          x: p.x + dx * 6,
          y: p.y + dy * 6,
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
          attackerId: p.id,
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
      this.pendingEvents.push({
        type: 'shoot',
        style: derived.projectileStyle,
        playerId: p.id,
        ...(isFinisher ? { finisher: true } : {}),
      });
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
      p,
      strikeDerived,
      p.facingAngle,
      slashColor,
      finalDmg,
      0,
      isFinisher
    );

    if (isFinisher && derived.dualArc) {
      this.executeMeleeStrike(
        p,
        strikeDerived,
        p.facingAngle,
        '#f4eedc',
        Math.max(1, Math.round(finalDmg * 0.72)),
        1,
        true
      );
    }

    const delayed = buildMeleeSlashSchedule(
      p.classId,
      derived.twinSlashLevel,
      slashColor,
      '#f7cf4f',
      finalDmg,
      p.weapon
    );
    for (const strike of delayed) {
      p.pendingSlashes.push(strike);
    }
  }

  private executeMeleeStrike(
    p: ServerPlayer,
    derived: ReturnType<typeof computeDerivedCombat>,
    baseAngle: number,
    slashColor: string,
    damage: number,
    handIndex?: number,
    isFinisher = false
  ): void {
    const allStrikes = getMeleeStrikeSpecs(p.x, p.y, baseAngle, p.classId, p.weapon);
    const strikes =
      handIndex !== undefined
        ? allStrikes.filter((s) => s.handIndex === handIndex)
        : allStrikes;

    for (const spec of strikes) {
      const strikeSlashId = this.nextId++;
      this.pendingEvents.push({
        type: 'slash',
        x: spec.x,
        y: spec.y,
        angle: spec.angle,
        radius: derived.slashRadius,
        color: slashColor,
        sweep: spec.sweep,
        playerId: p.id,
        classId: p.classId,
        weapon: p.weapon,
        handIndex: spec.handIndex,
        ...(isFinisher ? { finisher: true } : {}),
      });

      for (let i = this.props.length - 1; i >= 0; i--) {
        const prop = this.props[i];
        const cx = prop.x + prop.w / 2;
        const cy = prop.y + prop.h / 2;
        if (isPointInSlashArc(spec.x, spec.y, spec.angle, cx, cy, 8, derived.slashRadius, spec.halfArc)) {
          prop.hp -= damage >= 30 ? 2 : 1;
          prop.flashTimer = 0.08;
          if (prop.hp <= 0) {
            this.breakProp(prop, i);
          }
        }
      }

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
          const hit = resolveAttackHit(
            { ...derived, slashDamage: damage },
            this.wave,
            e.kind === 'boss'
          );
          if (hit.applyBurn) {
            if (e.slowTimer > 0) {
              this.triggerThermalShock(e, p);
            }
            e.burnTimer = Math.max(e.burnTimer, hit.burnDuration);
            e.burnTickDamage = Math.max(e.burnTickDamage, hit.burnTickDamage);
            if (e.burnTickTimer <= 0) e.burnTickTimer = ENEMY_BURN_TICK_INTERVAL;
          }
          if (hit.applyFrost) {
            if (e.burnTimer > 0) {
              this.triggerThermalShock(e, p);
            }
            e.slowTimer = Math.max(e.slowTimer, hit.frostDuration);
            e.slowFactor = Math.min(e.slowFactor, hit.frostSlowFactor);
          }
          const kb = e.kind === 'boss' ? derived.knockback * 0.34 : derived.knockback;
          const shieldBlocked =
            e.kind === 'shieldbearer' &&
            e.shieldAngle !== undefined &&
            !derived.breaksShields &&
            isShieldBlockingHit(e.shieldAngle, e.x, e.y, p.x, p.y);
          const finalDmg = shieldBlocked
            ? Math.max(1, Math.round(hit.damage * SHIELDBEARER_BLOCK_MULT))
            : hit.damage;
          if (shieldBlocked) {
            this.pendingEvents.push({ type: 'shield_block', x: e.x, y: e.y });
          }
          this.damageEnemy(
            e,
            finalDmg,
            Math.cos(spec.angle) * kb * (shieldBlocked ? 0.5 : 1),
            Math.sin(spec.angle) * kb * (shieldBlocked ? 0.5 : 1),
            p,
            shieldBlocked ? '#9ea2b8' : hit.isCrit || isFinisher ? '#f7cf4f' : slashColor,
            !shieldBlocked && (hit.isCrit || isFinisher)
          );
          if (derived.lightningLevel > 0) {
            this.triggerChainLightning(e, derived.lightningDamage, p);
          }
          if (isFinisher && derived.ricochetLevel > 0) {
            this.triggerMeleeRicochet(e, Math.max(1, Math.round(hit.damage * 0.65)), p);
          }
        }
      }
    }
  }

  private triggerThermalShock(source: ServerEnemy, attacker?: ServerPlayer): void {
    source.burnTimer = 0;
    source.slowTimer = 0;
    source.slowFactor = 1;
    const dmg = computeThermalShockDamage(this.wave);
    this.pendingEvents.push({
      type: 'thermal_shock',
      x: source.x,
      y: source.y,
      radius: THERMAL_SHOCK_RADIUS,
    });
    for (const other of this.enemies) {
      if (other.dyingTimer > 0) continue;
      const d = Math.hypot(other.x - source.x, other.y - source.y);
      if (d <= THERMAL_SHOCK_RADIUS + other.radius) {
        const dir = normalizeVector(other.x - source.x, other.y - source.y);
        this.damageEnemy(other, dmg, dir.x * 75, dir.y * 75, attacker, '#fff3b0');
      }
    }
  }

  private triggerMeleeRicochet(
    source: ServerEnemy,
    damage: number,
    attacker: ServerPlayer
  ): void {
    let best: ServerEnemy | null = null;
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
    this.pendingEvents.push({
      type: 'lightning',
      points: [
        { x: source.x, y: source.y },
        { x: best.x, y: best.y },
      ],
    });
    this.damageEnemy(best, damage, 0, 0, attacker, '#f7cf4f');
  }

  private triggerChainLightning(
    source: ServerEnemy,
    damage: number,
    attacker: ServerPlayer
  ): void {
    let best: ServerEnemy | null = null;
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
    this.pendingEvents.push({
      type: 'lightning',
      points: [
        { x: source.x, y: source.y },
        { x: midX, y: midY },
        { x: best.x, y: best.y },
      ],
    });
    const wasChilled = best.slowTimer > 0;
    this.damageEnemy(best, damage, 0, 0, attacker, '#38b6d6');
    if (wasChilled) {
      best.slowTimer = 0;
      best.slowFactor = 1;
      const shatterDmg = computeShatterDamage(damage, this.wave);
      this.pendingEvents.push({
        type: 'shatter',
        x: best.x,
        y: best.y,
        radius: SHATTER_RADIUS,
      });
      for (const other of this.enemies) {
        if (other.dyingTimer > 0 || other.id === best.id) continue;
        const d = Math.hypot(other.x - best.x, other.y - best.y);
        if (d <= SHATTER_RADIUS + other.radius) {
          const dir = normalizeVector(other.x - best.x, other.y - best.y);
          this.damageEnemy(other, shatterDmg, dir.x * 80, dir.y * 80, attacker, '#9cecff');
        }
      }
    }
  }

  private breakProp(prop: ServerProp, index: number): void {
    const cx = prop.x + prop.w / 2;
    const cy = prop.y + prop.h / 2;
    this.props.splice(index, 1);
    this.pendingEvents.push({ type: 'crate', x: cx, y: cy, kind: prop.kind });

    const powerUpId = rollPowerUpDrop('crate', this.countFloorPowerUps());
    if (powerUpId) {
      this.spawnPowerUpPickup(powerUpId, cx, cy);
      return;
    }

    const roll = Math.random();
    if (roll < 0.3 && this.modifier !== 'no_hearts') {
      this.spawnPickup('heart', cx, cy, 2);
    } else if (roll < 0.65) {
      this.spawnPickup('coin', cx, cy, 1);
    }
  }

  private incrementTeamCombo(amount = 1): void {
    if (amount <= 0) return;
    this.teamCombo += amount;
    if (this.teamCombo > this.teamMaxCombo) {
      this.teamMaxCombo = this.teamCombo;
    }
    if (this.teamCombo >= KATANA_COMBO && [...this.players.values()].some((p) => p.classId === 'rogue')) {
      this.pendingEvents.push({ type: 'feat', feat: 'katana_flow' });
    }
    const nextIdx = getComboTierIndex(this.teamCombo);
    if (nextIdx > this.teamComboTierIndex) {
      this.teamComboTierIndex = nextIdx;
      const tier = COMBO_TIERS[nextIdx];
      this.pendingEvents.push({
        type: 'combo_tier',
        tier: tier.id,
        label: tier.label,
        combo: this.teamCombo,
        accent: tier.accent,
      });
    }
  }

  private resetTeamCombo(x: number, y: number): void {
    const broken = this.teamCombo;
    this.teamCombo = 0;
    this.teamComboTierIndex = 0;
    if (broken >= COMBO_BREAK_CUE_MIN) {
      this.pendingEvents.push({ type: 'combo_break', x, y, broken });
    }
  }

  private onSpecialReady(p: ServerPlayer): void {
    this.pendingEvents.push({ type: 'special', playerId: p.id, fx: 'ready', x: p.x, y: p.y });
  }

  private damageEnemy(
    e: ServerEnemy,
    amount: number,
    kx: number,
    ky: number,
    attacker?: ServerPlayer,
    color = '#f4eedc',
    isCrit = false
  ): boolean {
    // A single attack can land several hits (e.g. Thermal Shock, then the strike
    // itself), so never credit a kill for an enemy that is already dead.
    if (e.hp <= 0 || e.dyingTimer > 0) return false;
    if (attacker) amount = applyExecute(amount, e, this.getPlayerUpgrades(attacker));
    amount = armouredDamage(e, amount);
    if (e.kind === 'cryptColossus') {
      kx *= 0.3;
      ky *= 0.3;
    }
    e.hp -= amount;
    e.flashTimer = 0.08;
    e.knockX += kx;
    e.knockY += ky;

    const killed = e.hp <= 0;
    if (attacker) {
      this.incrementTeamCombo(killed ? 2 : 1);
    } else if (killed) {
      this.incrementTeamCombo(1);
    }
    if (attacker && !attacker.downed) {
      const power = getSpecialPower(this.getPlayerUpgrades(attacker), this.relics, attacker.weapon, this.getRunRules().chargeMult);
      if (chargeSpecial(attacker.special, { killed, direct: true }, power)) this.onSpecialReady(attacker);
    }

    this.pendingEvents.push({
      type: 'hit',
      x: e.x,
      y: e.y,
      amount,
      color,
      heavy: killed || e.kind === 'boss' || isCrit,
      ...(isCrit ? { crit: true, playerId: attacker?.id } : {}),
    });

    if (
      !killed &&
      e.kind === 'boss' &&
      !e.bossMidDropDone &&
      e.hp <= e.maxHp * 0.55
    ) {
      e.bossMidDropDone = true;
      const midDrop = rollPowerUpDrop('boss', this.countFloorPowerUps());
      if (midDrop) {
        this.spawnPowerUpPickup(midDrop, e.x, e.y);
      }
    }

    if (killed) {
      e.hp = 0;
      e.dyingTimer = 0.24;
      this.stats.kills += 1;
      const modScoreMult = RUN_MODIFIER_DEFS[this.modifier].scoreMult * this.getRunRules().scoreMult;
      this.stats.score += Math.round(applyComboScoreBonus(e.score, this.teamCombo) * modScoreMult);
      if (attacker) attacker.kills += 1;

      const derived = computeDerivedCombat(
        this.getPlayerUpgrades(attacker),
        attacker?.classId ?? 'knight',
        attacker?.activePowerUp?.id ?? null,
        this.activeCurses,
        this.modifier,
        relicDamageMult(this.relics, attacker ?? { hp: 1, maxHp: 1 }, this.stats.coins),
        attacker?.weapon
      );
      if (derived.vampEveryKills > 0 && attacker && !attacker.downed) {
        if (this.upgradeMode === 'individual') {
          attacker.vampKillCounter += 1;
          if (attacker.vampKillCounter >= derived.vampEveryKills) {
            attacker.vampKillCounter = 0;
            attacker.hp = Math.min(attacker.maxHp, attacker.hp + 1);
          }
        } else {
          this.vampKillCounter += 1;
          if (this.vampKillCounter >= derived.vampEveryKills) {
            this.vampKillCounter = 0;
            attacker.hp = Math.min(attacker.maxHp, attacker.hp + 1);
          }
        }
      }

      this.pendingEvents.push({
        type: 'kill',
        x: e.x,
        y: e.y,
        kind: e.kind,
        ...(e.bossKind ? { bossKind: e.bossKind } : {}),
      });
      if (e.bossKind && this.bossProgress) {
        this.bossProgress.beaten.push(e.bossKind);
        if (e.bossKind === 'ember_tyrant') {
          this.bossProgress.tyrantSlain = true;
          this.tyrantJustSlain = true;
        }
      }

      if (e.kind === 'gravebinder') {
        for (const risen of [...this.enemies]) {
          if (risen.risenBy === e.id) this.damageEnemy(risen, risen.maxHp, 0, 0, undefined, '#f4eedc');
        }
      }

      if (this.relics.includes('bomb_heart')) {
        this.pendingEvents.push({
          type: 'relic_fx',
          relicId: 'bomb_heart',
          x: e.x,
          y: e.y,
          radius: BOMB_HEART_RADIUS,
        });
        const blast = bombHeartDamage(derived.heroDamage);
        for (const other of this.enemies) {
          if (other === e || Math.hypot(other.x - e.x, other.y - e.y) > BOMB_HEART_RADIUS + other.radius) {
            continue;
          }
          this.damageEnemy(other, blast, 0, 0, undefined, '#ff5a5a');
        }
      }

      if (e.slowTimer > 0 && derived.frostNovaLevel > 0) {
        this.pendingEvents.push({
          type: 'frost_nova',
          x: e.x,
          y: e.y,
          radius: derived.frostNovaRadius,
        });
        for (const other of this.enemies) {
          if (other.id === e.id || other.dyingTimer > 0) continue;
          const d = Math.hypot(other.x - e.x, other.y - e.y);
          if (d <= derived.frostNovaRadius + other.radius) {
            other.slowTimer = Math.max(other.slowTimer, 2.2);
            other.slowFactor = Math.min(other.slowFactor, 0.55);
            this.damageEnemy(other, derived.frostNovaDamage, 0, 0, attacker, '#9cecff');
          }
        }
      }

      if (shouldSlimeSplit(e.kind, this.wave)) {
        const splitCount = e.isElite ? 3 : 2;
        for (let s = 0; s < splitCount; s++) {
          const ox = (s - (splitCount - 1) / 2) * 8;
          this.spawnEnemy('miniSlime', e.x + ox, e.y);
        }
      }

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
        this.detonateVolatile(e);
      }

      const heartChance = e.isChampion ? 0.8 : e.isElite ? 0.42 : 0.14;
      if (
        this.modifier !== 'no_hearts' &&
        (e.kind === 'boss' || Math.random() < heartChance)
      ) {
        this.spawnPickup('heart', e.x, e.y, 2);
      }

      const dropSource =
        e.kind === 'boss'
          ? 'boss'
          : e.isChampion
            ? 'champion'
            : e.isElite
              ? 'elite'
              : null;
      if (dropSource) {
        const dropId = rollPowerUpDrop(dropSource, this.countFloorPowerUps());
        if (dropId) {
          this.spawnPowerUpPickup(dropId, e.x, e.y);
        }
      }
      return true;
    }
    return false;
  }

  private detonateVolatile(e: ServerEnemy): void {
    if (e.detonated) return;
    e.detonated = true;
    e.hp = 0;
    if (e.dyingTimer <= 0) e.dyingTimer = 0.18;
    const radius = VOLATILE_BLAST_RADIUS;
    this.pendingEvents.push({ type: 'volatile_blast', x: e.x, y: e.y, radius });
    for (const p of this.players.values()) {
      if (p.downed) continue;
      if (Math.hypot(p.x - e.x, p.y - e.y) <= radius + p.radius) {
        this.damagePlayer(p, VOLATILE_BLAST_PLAYER_DAMAGE, e.x, e.y, nameFoe(e));
      }
    }
    const enemyDmg = getVolatileBlastEnemyDamage(this.wave);
    for (const other of this.enemies) {
      if (other.id === e.id || other.dyingTimer > 0) continue;
      const d = Math.hypot(other.x - e.x, other.y - e.y);
      if (d <= radius + other.radius) {
        const dir = normalizeVector(other.x - e.x, other.y - e.y);
        this.damageEnemy(other, enemyDmg, dir.x * 115, dir.y * 115, undefined, '#e86a24');
      }
    }
  }

  private damagePlayer(p: ServerPlayer, amount: number, fromX: number, fromY: number, by?: string): void {
    if (p.invulnTimer > 0 || p.downed || this.phase !== 'playing') return;
    this.lastHitBy = by ?? null;
    p.waveHurt = true;
    amount = getHitDamage(amount, this.modifier, this.wave);
    if (p.hp <= amount && spendHourglass(this.relics)) {
      p.hp = Math.min(p.maxHp, HOURGLASS_HP);
      p.flashTimer = 0.18;
      p.invulnTimer = HOURGLASS_INVULN_SECONDS;
      this.pendingEvents.push({
        type: 'relic_fx',
        relicId: 'cracked_hourglass',
        x: p.x,
        y: p.y,
        radius: 60,
      });
      return;
    }
    p.hp = Math.max(0, p.hp - amount);
    p.flashTimer = 0.18;
    p.invulnTimer = getHitInvulnSeconds(this.modifier) * this.getRunRules().hitInvulnMult;

    const dir = normalizeVector(p.x - fromX, p.y - fromY);
    p.knockX = dir.x * 135;
    p.knockY = dir.y * 135;

    if (p.comboGuardCharges > 0 && this.teamCombo > 0) {
      p.comboGuardCharges -= 1;
      this.pendingEvents.push({ type: 'combo_guard', x: p.x, y: p.y, playerId: p.id });
    } else {
      this.resetTeamCombo(p.x, p.y);
    }
    this.pendingEvents.push({ type: 'hurt', playerId: p.id, x: p.x, y: p.y, amount });
    this.triggerThorns(p);
    if (this.relics.includes('martyrs_bell') && p.hp > 0) {
      this.pendingEvents.push({ type: 'relic_fx', relicId: 'martyrs_bell', x: p.x, y: p.y });
      if (addCharge(p.special, BELL_CHARGE)) this.onSpecialReady(p);
    }

    if (p.hp <= 0) {
      p.downed = true;
      p.reviveProgress = 0;
      p.special.cast = null;
      if (this.getLivingPlayers().length === 0) {
        this.phase = 'gameover';
        this.pendingEvents.push({ type: 'gameover' });
      }
    }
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
    const speed = 28 + Math.random() * 20;
    this.pickups.push({
      id: this.nextId++,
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
    const speed = 24 + Math.random() * 26;
    this.pickups.push({
      id: this.nextId++,
      kind,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      value,
      life: 18,
      phase: Math.random() * Math.PI * 2,
    });
  }

  private updateTraps(): void {
    const spikeElapsed = Math.max(0, this.elapsedTime - this.layoutStartTime);
    for (let i = 0; i < this.spikes.length; i++) {
      const trap = this.spikes[i];
      if (isSpikePhaseDangerous(spikeElapsed + trap.phaseOffset) !== 'on') continue;
      if (this.relics.includes('iron_soles')) {
        for (const e of this.enemies) {
          if (!isStabbed(e, trap)) continue;
          e.spikeTimer = SPIKE_STAB_SECONDS;
          this.damageEnemy(e, spikeStabDamage(this.wave), 0, 0, undefined, '#c3cbdc');
        }
        continue;
      }
      for (const p of this.players.values()) {
        if (p.downed) continue;
        if (p.x > trap.x + 1 && p.x < trap.x + 15 && p.y > trap.y + 1 && p.y < trap.y + 15) {
          this.damagePlayer(p, 1, trap.x + 8, trap.y + 8, 'spikes');
        }
      }
    }
  }

  private updateLava(dt: number): void {
    // Periodic mid-wave volcanic fissures that telegraph before erupting
    // Surprise rooms stay calm until their fight starts
    if (!this.surprise || this.surprise.phase === 'fight') this.lavaEruptTimer -= dt;
    if (this.lavaEruptTimer <= 0) {
      this.lavaEruptTimer = 6.0 + Math.random() * 2.0;
      const livingPlayers = this.getLivingPlayers().map((p) => ({ x: p.x, y: p.y }));
      const spot = findRandomLavaEruptionSpot(
        livingPlayers,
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
        this.pendingEvents.push({ type: 'lava_crack', x: spot.x + 8, y: spot.y + 8 });
      }
    }

    const tick = tickLavaPools(this.lava, dt);
    this.lava = tick.next;
    for (const pool of tick.erupted) {
      this.pendingEvents.push({ type: 'lava_erupt', x: pool.x + 8, y: pool.y + 8 });
    }
    for (const pool of tick.cooled) {
      this.pendingEvents.push({ type: 'lava_cool', x: pool.x + 8, y: pool.y + 8 });
    }

    // Player lava contact (dashing skips lava burn damage)
    for (const p of this.players.values()) {
      if (p.lavaDashSparkTimer > 0) {
        p.lavaDashSparkTimer = Math.max(0, p.lavaDashSparkTimer - dt);
      }
      if (p.downed) continue;
      for (const pool of this.lava) {
        if (!isPointInLavaPool(p.x, p.y, pool)) continue;
        if (p.dashTimer > 0) {
          if (p.lavaDashSparkTimer <= 0) {
            p.lavaDashSparkTimer = 0.08;
            this.pendingEvents.push({ type: 'lava_dash', x: p.x, y: p.y + 3 });
          }
        } else if (this.relics.includes('toad_gullet')) {
          if (canHeal(p, this.modifier) && !this.doorsOpen) {
            p.hp += 1;
            this.lava = this.lava.filter((l) => l !== pool);
            this.pendingEvents.push({ type: 'relic_fx', relicId: 'toad_gullet', x: p.x, y: p.y });
          }
        } else {
          this.damagePlayer(p, 1, pool.x + 8, pool.y + 8, 'lava');
        }
        break;
      }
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
          this.damageEnemy(e, burnDamage, 0, 0, undefined, '#e86a24');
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
              this.pendingEvents.push({ type: 'wildfire', x: e.x, y: e.y });
              this.damageEnemy(e, burst, 0, 0, undefined, '#fff3b0');
            } else {
              this.damageEnemy(e, f.damage, 0, 0, undefined, '#e86a24');
            }
          }
        }
      }
    }
  }

  private updateEmberTyrant(e: ServerEnemy, target: Vec2, dt: number): Vec2 {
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
          hitIds: new Set(),
        });
        this.pendingEvents.push({ type: 'slam', x: e.x, y: e.y + 4, maxRadius: act.maxRadius });
      } else if (act.type === 'shots') {
        for (const angle of act.angles) {
          this.projectiles.push({
            id: this.nextId++,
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
        this.pendingEvents.push({ type: 'shoot', style: 'fireball' });
      } else if (act.type === 'lava') {
        for (const spot of this.getLivingPlayers()) {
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
        this.pendingEvents.push({ type: 'shoot', style: 'fireball' });
      } else if (act.type === 'hit') {
        for (const p of this.getLivingPlayers()) {
          if (Math.hypot(p.x - act.x, p.y - act.y) < act.radius) {
            this.damagePlayer(p, act.damage, e.x, e.y, nameFoe(e));
          }
        }
        this.pendingEvents.push({ type: 'foe_fx', fx: act.fx, x: act.x, y: act.y, radius: act.radius });
      } else if (act.type === 'fx') {
        this.pendingEvents.push({ type: 'foe_fx', fx: act.fx, x: e.x, y: e.y });
      } else {
        act.kinds.forEach((kind, i) => {
          const x = e.x + (i === 0 ? -30 : 30);
          this.spawnEnemy(kind, x, e.y);
          this.pendingEvents.push({ type: 'summon', x, y: e.y });
        });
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
    let attackTokens = this.enemies.filter(
      (e) => e.dyingTimer <= 0 && (e.state === 'telegraph' || e.state === 'attack')
    ).length;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.flashTimer = Math.max(0, e.flashTimer - dt);

      if (e.dyingTimer > 0) {
        e.dyingTimer -= dt;
        e.x += e.knockX * dt;
        e.y += e.knockY * dt;
        e.knockX *= Math.pow(0.004, dt);
        e.knockY *= Math.pow(0.004, dt);
        if (e.dyingTimer <= 0) this.enemies.splice(i, 1);
        continue;
      }

      if (e.burnTimer > 0) {
        e.burnTimer = Math.max(0, e.burnTimer - dt);
        e.burnTickTimer -= dt;
        if (e.burnTickTimer <= 0) {
          e.burnTickTimer = ENEMY_BURN_TICK_INTERVAL;
          if (this.damageEnemy(e, e.burnTickDamage, 0, 0, undefined, '#e86a24')) {
            continue;
          }
        }
      }

      if (e.slowTimer > 0) {
        e.slowTimer = Math.max(0, e.slowTimer - dt);
        if (e.slowTimer <= 0) e.slowFactor = 1;
      }

      const nearest = this.getNearestLivingPlayer(e.x, e.y);
      if (!nearest) continue;
      // Enemies go after a decoy while there is one
      const target: Vec2 = this.decoy ?? nearest;

      const toP = normalizeVector(target.x - e.x, target.y - e.y);
      const distP = Math.hypot(target.x - e.x, target.y - e.y);
      e.facingLeft = target.x < e.x;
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
          const perpX = -toP.y;
          const perpY = toP.x;
          moveX = (toP.x * 0.45 + perpX * 0.85) * e.speed;
          moveY = (toP.y * 0.45 + perpY * 0.85) * e.speed;
          if (e.cooldown <= 0 && distP < 120 && attackTokens < 4) {
            e.state = 'telegraph';
            e.stateTimer = 0.36;
            e.aimX = toP.x;
            e.aimY = toP.y;
            e.flashTimer = 0.12;
            attackTokens += 1;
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
                id: this.nextId++,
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
              this.pendingEvents.push({ type: 'shoot', style: 'soul' });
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
        const desiredAngle = Math.atan2(target.y - e.y, target.x - e.x);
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
            this.detonateVolatile(e);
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
        const step = stepCinderToad(e, target, dt, attackTokens < 4);
        moveX = step.moveX;
        moveY = step.moveY;
        if (step.startedAttack) attackTokens += 1;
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
          if (pools.length > 0) this.pendingEvents.push({ type: 'shoot', style: 'fireball' });
        }
      } else if (isDeepFoe(e.kind)) {
        const step = stepDeepFoe(
          e,
          target,
          flyingObstacles,
          this.enemies.length + this.pendingSpawns.length,
          dt,
          attackTokens < 4
        );
        moveX = step.moveX;
        moveY = step.moveY;
        if (step.startedAttack) attackTokens += 1;
        const act = step.action;
        if (act?.type === 'raise') {
          for (const spot of act.spots) {
            this.spawnEnemy('skeleton', spot.x, spot.y);
            // The raised dead are frail and worth nothing, so a binder cannot be farmed
            const risen = this.enemies[this.enemies.length - 1];
            risen.maxHp = Math.max(1, Math.round(risen.maxHp * 0.5));
            Object.assign(risen, { hp: risen.maxHp, xp: 0, coins: 0, score: 0, risenBy: e.id });
            this.pendingEvents.push({ type: 'foe_fx', fx: 'raise', x: spot.x, y: spot.y });
          }
        } else if (act?.type === 'stomp') {
          for (const p of this.getLivingPlayers()) {
            if (Math.hypot(p.x - e.x, p.y - e.y) < act.radius) this.damagePlayer(p, e.damage + 1, e.x, e.y, nameFoe(e));
          }
          this.pendingEvents.push({ type: 'foe_fx', fx: 'stomp', x: e.x, y: e.y, radius: act.radius });
        } else if (act?.type === 'beam') {
          for (const p of this.getLivingPlayers()) {
            if (isOnBeam(p, e, act.to, WISP_BEAM_HALF_WIDTH + p.radius)) this.damagePlayer(p, e.damage, e.x, e.y, nameFoe(e));
          }
          this.pendingEvents.push({ type: 'foe_fx', fx: 'beam', x: e.x, y: e.y, to: act.to });
        }
      } else if (e.kind === 'mirrorShade') {
        const step = stepMirror(e, target, dt, attackTokens < 4);
        moveX = step.moveX;
        moveY = step.moveY;
        if (step.startedAttack) attackTokens += 1;
        const act = step.action;
        if (act?.type === 'cut') {
          for (const p of this.getLivingPlayers()) {
            if (isInMirrorCut(e, act, p)) this.damagePlayer(p, e.damage, e.x, e.y, nameFoe(e));
          }
          this.pendingEvents.push({ type: 'foe_fx', fx: 'mirror_cut', x: e.x, y: e.y, radius: act.radius, to: act.to });
        } else if (act?.type === 'quake') {
          for (const p of this.getLivingPlayers()) {
            if (Math.hypot(p.x - e.x, p.y - e.y) < act.radius) this.damagePlayer(p, e.damage + 1, e.x, e.y, nameFoe(e));
          }
          this.pendingEvents.push({ type: 'foe_fx', fx: 'mirror_quake', x: e.x, y: e.y, radius: act.radius });
        } else if (act?.type === 'shots') {
          for (const angle of act.angles) {
            this.projectiles.push({
              id: this.nextId++,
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
          this.pendingEvents.push({ type: 'shoot', style: act.style });
        }
      } else if (e.kind === 'tombShade' || e.kind === 'sporecap' || e.kind === 'rimeRam') {
        const canAttack = attackTokens < 4;
        const step =
          e.kind === 'tombShade'
            ? stepTombShade(e, target, dt, canAttack)
            : e.kind === 'sporecap'
              ? stepSporecap(e, target, this.enemies, dt, canAttack)
              : stepRimeRam(e, target, dt, canAttack);
        moveX = step.moveX;
        moveY = step.moveY;
        if (step.startedAttack) attackTokens += 1;
        if (step.fx === 'strike' || step.fx === 'puff') {
          const radius = step.fx === 'puff' ? sporeRadius(e.isElite) : SHADE_STRIKE_RADIUS;
          const healed = step.fx === 'puff' ? healFromSpores(e, this.enemies) : [];
          const { x, y } = step.at ?? e;
          for (const p of this.players.values()) {
            if (!p.downed && Math.hypot(p.x - x, p.y - y) < radius) {
              this.damagePlayer(p, e.damage, e.x, e.y, nameFoe(e));
            }
          }
          this.pendingEvents.push({ type: 'foe_fx', fx: step.fx, x, y, radius, healed });
        } else if (step.fx) {
          this.pendingEvents.push({ type: 'foe_fx', fx: step.fx, x: e.x, y: e.y });
        }
      } else if (e.kind === 'skeleton') {
        if (e.state === 'idle') {
          if (distP < 64) {
            moveX = -toP.x * e.speed;
            moveY = -toP.y * e.speed;
          } else if (distP > 118) {
            moveX = toP.x * e.speed;
            moveY = toP.y * e.speed;
          } else {
            moveX = -toP.y * e.speed * 0.6;
            moveY = toP.x * e.speed * 0.6;
          }
          if (e.cooldown <= 0 && distP < 155 && attackTokens < 4) {
            e.state = 'telegraph';
            e.stateTimer = 0.56;
            e.aimX = target.x;
            e.aimY = target.y;
            e.flashTimer = 0.16;
            attackTokens += 1;
          }
        } else if (e.state === 'telegraph') {
          e.stateTimer -= dt;
          if (e.stateTimer > 0.24) {
            e.aimX = target.x;
            e.aimY = target.y;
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
                id: this.nextId++,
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
                hitPlayerIds: new Set(),
              });
            }
            this.pendingEvents.push({ type: 'bone' });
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
          const move = this.updateEmberTyrant(e, target, dt);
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
              e.aimX = target.x;
              e.aimY = target.y;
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
                    id: this.nextId++,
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
                this.pendingEvents.push({ type: 'shoot', style: 'fireball' });
                e.cooldown = 2.05;
              } else {
                const livingPos = this.getLivingPlayers().map((lp) => ({ x: lp.x, y: lp.y }));
                const spot = findRandomLavaEruptionSpot(
                  livingPos,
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
                  this.pendingEvents.push({ type: 'lava_crack', x: spot.x + 8, y: spot.y + 8 });
                }
                this.shockwaves.push({
                  x: e.x,
                  y: e.y + 4,
                  radius: 8,
                  maxRadius: 56,
                  life: 0.4,
                  duration: 0.4,
                  hitIds: new Set(),
                });
                this.pendingEvents.push({ type: 'slam', x: e.x, y: e.y + 4, maxRadius: 56 });
                e.cooldown = 2.25;
              }
              e.state = 'recover';
              e.stateTimer = 0.55;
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
                const count = 2;
                for (let s = 0; s < count; s++) {
                  const angle = Math.atan2(toP.y, toP.x) + (s === 0 ? -0.9 : 0.9);
                  const sx = e.x + Math.cos(angle) * 26;
                  const sy = e.y + Math.sin(angle) * 26;
                  const kindToSpawn: EnemyKind = s === 0 ? 'skeleton' : 'bat';
                  this.spawnEnemy(kindToSpawn, sx, sy);
                  this.pendingEvents.push({ type: 'summon', x: sx, y: sy });
                }
                e.cooldown = 2.6;
              } else {
                const base = Math.atan2(toP.y, toP.x);
                const offsets = [-0.42, -0.21, 0, 0.21, 0.42];
                for (const off of offsets) {
                  const a = base + off;
                  this.projectiles.push({
                    id: this.nextId++,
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
                this.pendingEvents.push({ type: 'shoot', style: 'soul' });
                e.cooldown = 1.95;
              }
              e.state = 'recover';
              e.stateTimer = 0.45;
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
              e.aimX = target.x;
              e.aimY = target.y;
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
                    id: this.nextId++,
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
                this.pendingEvents.push({ type: 'shoot', style: 'bolt' });
                e.cooldown = 1.95;
              } else {
                this.shockwaves.push({
                  x: e.x,
                  y: e.y + 4,
                  radius: 8,
                  maxRadius: 68,
                  life: 0.45,
                  duration: 0.45,
                  hitIds: new Set(),
                });
                this.pendingEvents.push({ type: 'slam', x: e.x, y: e.y + 4, maxRadius: 68 });
                this.pendingEvents.push({ type: 'shatter', x: e.x, y: e.y, radius: 68 });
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
                  const sx = e.x + Math.cos(angle) * 26;
                  const sy = e.y + Math.sin(angle) * 26;
                  this.spawnEnemy(s === 0 ? 'volatile' : 'slime', sx, sy);
                  this.pendingEvents.push({ type: 'summon', x: sx, y: sy });
                }
                e.cooldown = 2.55;
              } else {
                const base = Math.atan2(toP.y, toP.x);
                const offsets = [-0.55, -0.28, 0, 0.28, 0.55];
                for (const off of offsets) {
                  const a = base + off;
                  this.projectiles.push({
                    id: this.nextId++,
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
                this.pendingEvents.push({ type: 'arrow' });
                e.cooldown = 1.75;
              }
              e.state = 'recover';
              e.stateTimer = 0.42;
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
                e.aimX = 0;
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
                this.shockwaves.push({
                  x: e.x,
                  y: e.y + 4,
                  radius: 8,
                  maxRadius: 72,
                  life: 0.45,
                  duration: 0.45,
                  hitIds: new Set(),
                });
                this.pendingEvents.push({ type: 'slam', x: e.x, y: e.y + 4, maxRadius: 72 });
                e.state = 'recover';
                e.stateTimer = 0.55;
                e.cooldown = 1.9;
              } else {
                e.state = 'attack';
                e.stateTimer = 0.42;
              }
            }
          } else if (e.state === 'attack') {
            e.stateTimer -= dt;
            moveX = e.aimX * 124;
            moveY = e.aimY * 124;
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

      if (e.slowTimer > 0) {
        moveX *= e.slowFactor;
        moveY *= e.slowFactor;
      }
      const chill = winterCrownFactor(
        this.relics,
        Math.hypot(nearest.x - e.x, nearest.y - e.y),
        e.kind
      );
      moveX *= chill;
      moveY *= chill;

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

      for (const p of this.players.values()) {
        if (p.downed) continue;
        if (Math.hypot(e.x - p.x, e.y - p.y) < e.radius + p.radius) {
          if (e.kind === 'shieldbearer' && p.invulnTimer <= 0) e.swingTimer = SHIELDBEARER_SWING_SECONDS;
          this.damagePlayer(p, e.damage, e.x, e.y, nameFoe(e));
        }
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
          pr.hitPlayerIds?.clear();
        }
        boneCaught = res.caught;
        if (boneCaught && thrower) {
          this.pendingEvents.push({ type: 'bone_catch', x: pr.x, y: pr.y });
        }
      } else {
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
      }

      if (boneCaught) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (arrowLanded || pr.life <= 0) {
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
            pr.hitPlayerIds?.clear();
          }
        } else {
          this.projectiles.splice(i, 1);
          continue;
        }
      }

      const reboundBone = () => {
        pr.x = Math.max(ROOM_LEFT, Math.min(ROOM_RIGHT, pr.x - pr.vx * dt));
        pr.y = Math.max(ROOM_TOP, Math.min(ROOM_BOTTOM, pr.y - pr.vy * dt));
        pr.boomerangPhase = 'return';
        pr.hitPlayerIds?.clear();
      };

      const checkSolidObstacles = !(pr.style === 'bone' && pr.boomerangPhase === 'return');
      if (checkSolidObstacles) {
        if (isPointInSolidRock(this.roomShape, pr.x, pr.y)) {
          if (pr.style === 'bone' && pr.boomerangPhase === 'out') {
            reboundBone();
          } else {
            this.projectiles.splice(i, 1);
            continue;
          }
        }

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
        const attacker = pr.attackerId ? this.players.get(pr.attackerId) : undefined;
        const derived = computeDerivedCombat(
          this.getPlayerUpgrades(attacker),
          attacker?.classId ?? 'knight',
          attacker?.activePowerUp?.id ?? null,
          this.activeCurses,
          this.modifier,
          relicDamageMult(this.relics, attacker ?? { hp: 1, maxHp: 1 }, this.stats.coins),
        attacker?.weapon
        );
        let consumed = false;
        let ricocheted = false;
        for (const e of this.enemies) {
          if (e.dyingTimer > 0 || pr.hitEnemyIds.has(e.id)) continue;
          if (Math.hypot(pr.x - e.x, pr.y - e.y) < e.radius + 4) {
            pr.hitEnemyIds.add(e.id);
            const hit = resolveAttackHit(
              { ...derived, slashDamage: pr.damage },
              this.wave,
              e.kind === 'boss'
            );
            if (hit.applyBurn) {
              if (e.slowTimer > 0) {
                this.triggerThermalShock(e, attacker);
              }
              e.burnTimer = Math.max(e.burnTimer, hit.burnDuration);
              e.burnTickDamage = Math.max(e.burnTickDamage, hit.burnTickDamage);
              if (e.burnTickTimer <= 0) e.burnTickTimer = ENEMY_BURN_TICK_INTERVAL;
            }
            if (hit.applyFrost) {
              if (e.burnTimer > 0) {
                this.triggerThermalShock(e, attacker);
              }
              e.slowTimer = Math.max(e.slowTimer, hit.frostDuration);
              e.slowFactor = Math.min(e.slowFactor, hit.frostSlowFactor);
            }
            const kb = e.kind === 'boss' ? pr.knockSpeed * 0.3 : pr.knockSpeed;
            const len = Math.hypot(pr.vx, pr.vy) || 1;
            const shieldBlocked =
              e.kind === 'shieldbearer' &&
              e.shieldAngle !== undefined &&
              isShieldBlockingHit(e.shieldAngle, e.x, e.y, pr.x, pr.y);
            const finalDmg = shieldBlocked
              ? Math.max(1, Math.round(hit.damage * SHIELDBEARER_BLOCK_MULT))
              : hit.damage;
            if (shieldBlocked) {
              this.pendingEvents.push({ type: 'shield_block', x: e.x, y: e.y });
            }
            const baseColor = pr.style === 'bolt' ? '#38b6d6' : pr.style === 'flame' ? '#ff8a3b' : '#f7cf4f';
            const hitColor = shieldBlocked
              ? '#9ea2b8'
              : hit.isCrit
                ? '#f7cf4f'
                : attacker?.activePowerUp
                  ? derived.slashColor
                  : baseColor;
            this.damageEnemy(
              e,
              finalDmg,
              (pr.vx / len) * kb * (shieldBlocked ? 0.5 : 1),
              (pr.vy / len) * kb * (shieldBlocked ? 0.5 : 1),
              attacker,
              pr.finisher && !shieldBlocked ? '#f7cf4f' : hitColor,
              !shieldBlocked && (hit.isCrit || Boolean(pr.finisher))
            );
            if (pr.finisher && pr.splashRadius && pr.splashRadius > 0) {
              this.pendingEvents.push({
                type: 'arcane_burst',
                x: pr.x,
                y: pr.y,
                radius: pr.splashRadius,
              });
              const splashDmg = Math.max(
                1,
                Math.round(hit.damage * (pr.splashDamageRatio ?? 0.6))
              );
              for (const other of this.enemies) {
                if (other.id === e.id || other.dyingTimer > 0) continue;
                const dist = Math.hypot(other.x - pr.x, other.y - pr.y);
                if (dist <= pr.splashRadius + other.radius) {
                  const dir = normalizeVector(other.x - pr.x, other.y - pr.y);
                  this.damageEnemy(
                    other,
                    splashDmg,
                    dir.x * 55,
                    dir.y * 55,
                    attacker,
                    '#f7cf4f',
                    false
                  );
                }
              }
            }
            if (derived.lightningLevel > 0 && attacker) {
              this.triggerChainLightning(e, derived.lightningDamage, attacker);
            }
            if (pr.pierce > 0) {
              pr.pierce -= 1;
            } else if ((pr.bouncesLeft ?? 0) > 0) {
              let best: ServerEnemy | null = null;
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

      for (const p of this.players.values()) {
        if (p.downed) continue;
        if (Math.hypot(pr.x - p.x, pr.y - p.y) < p.radius + 3) {
          if (pr.style === 'bone') {
            if (!pr.hitPlayerIds) pr.hitPlayerIds = new Set();
            if (!pr.hitPlayerIds.has(p.id)) {
              pr.hitPlayerIds.add(p.id);
              this.damagePlayer(p, pr.damage, pr.x, pr.y, pr.by);
            }
          } else {
            this.damagePlayer(p, pr.damage, pr.x, pr.y, pr.by);
            this.projectiles.splice(i, 1);
            break;
          }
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

      for (const p of this.players.values()) {
        if (p.downed || sw.hitIds.has(p.id)) continue;
        const dist = Math.hypot(p.x - sw.x, p.y - sw.y);
        if (Math.abs(dist - sw.radius) < 8) {
          sw.hitIds.add(p.id);
          this.damagePlayer(p, 2, sw.x, sw.y, getKillerName({ kind: 'boss' }, this.activeBossName));
        }
      }

      if (sw.life <= 0) this.shockwaves.splice(i, 1);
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

      const near = this.getNearestLivingPlayer(pk.x, pk.y);
      if (near) {
        const dx = near.x - pk.x;
        const dy = near.y - pk.y;
        const dist = Math.hypot(dx, dy);
        const collectorDerived = computeDerivedCombat(
          this.getPlayerUpgrades(near),
          near.classId,
          near.activePowerUp?.id ?? null,
          this.activeCurses,
          this.modifier,
          relicDamageMult(this.relics, near, this.stats.coins),
          near.weapon
        );
        const magnetRadius =
          (pk.kind === 'heart' || pk.kind === 'powerup' ? 30 : 48) +
          collectorDerived.magnetBonus;
        if (dist < magnetRadius && dist > 1) {
          const pull = 145 * (1 - dist / magnetRadius) + 55;
          pk.vx += (dx / dist) * pull * dt * 6;
          pk.vy += (dy / dist) * pull * dt * 6;
        }

        if (dist < 11) {
          if (pk.kind === 'powerup') {
            if (pk.powerUpId) {
              const def = POWERUP_DEFS[pk.powerUpId];
              near.activePowerUp = {
                id: pk.powerUpId,
                remaining: def.duration,
                duration: def.duration,
              };
              this.pendingEvents.push({
                type: 'powerup_pickup',
                playerId: near.id,
                powerUpId: pk.powerUpId,
                x: pk.x,
                y: pk.y,
              });
            }
            this.pickups.splice(i, 1);
            continue;
          }
          if (pk.kind === 'coin') {
            const mult = collectorDerived.coinValueMult * (this.modifier === 'hyper_gold' ? 2 : 1);
            const coinAmount = scaleCoinValue(pk.value, mult);
            this.stats.coins += coinAmount;
            this.stats.score += coinAmount * 10;
            near.coins += coinAmount;
          } else if (pk.kind === 'xp') {
            this.grantTeamXp(applyComboXpBonus(pk.value, this.teamCombo));
          } else if (pk.kind === 'heart') {
            near.hp = Math.min(near.maxHp, near.hp + pk.value);
          }
          this.pendingEvents.push({ type: 'pickup', kind: pk.kind, x: pk.x, y: pk.y });
          this.pickups.splice(i, 1);
          continue;
        }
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
    }
  }

  public getSnapshot(): NetRoomSnapshot;
  public getSnapshot(includeLayout: true): NetRoomSnapshot;
  public getSnapshot(includeLayout: false): NetRoomDeltaSnapshot;
  public getSnapshot(includeLayout = true): NetRoomDeltaSnapshot {
    const players: NetPlayerState[] = [];
    for (const p of this.players.values()) {
      const derived = computeDerivedCombat(
        this.getPlayerUpgrades(p),
        p.classId,
        p.activePowerUp?.id ?? null,
        this.activeCurses,
        this.modifier,
        relicDamageMult(this.relics, p, this.stats.coins),
        p.weapon
      );
      const dashReadyRatio =
        derived.dashCooldown <= 0
          ? 1
          : Math.max(0, Math.min(1, 1 - p.dashCooldown / derived.dashCooldown));
      players.push({
        id: p.id,
        slot: p.slot,
        name: p.name,
        classId: p.classId,
        weapon: p.weapon,
        x: Math.round(p.x * 10) / 10,
        y: Math.round(p.y * 10) / 10,
        facing: p.facing,
        facingAngle: Math.round(p.facingAngle * 100) / 100,
        moving: !p.aimLock && (Math.abs(p.inputDx) > 0.05 || Math.abs(p.inputDy) > 0.05),
        dashing: p.dashTimer > 0,
        hp: p.hp,
        maxHp: p.maxHp,
        downed: p.downed,
        reviveProgress: Math.round(p.reviveProgress * 100) / 100,
        invuln: p.invulnTimer > 0,
        flash: p.flashTimer > 0,
        kills: p.kills,
        coins: p.coins,
        dashReadyRatio: Math.round(dashReadyRatio * 100) / 100,
        activePowerUp: p.activePowerUp
          ? {
              ...p.activePowerUp,
              remaining: Math.round(p.activePowerUp.remaining * 100) / 100,
            }
          : null,
        ...(this.upgradeMode === 'individual' ? { activeUpgrades: { ...p.upgrades } } : {}),
        ...(p.attackStepTimer > 0 && p.attackStep === 2 ? { attackStep: 2 } : {}),
        ...(!p.downed && p.aimLock ? { aimLock: true } : {}),
        ...(p.comboGuardCharges > 0 ? { comboGuardCharges: p.comboGuardCharges } : {}),
        ...(p.restTimer >= HEAVY_REST_SECONDS && this.getPlayerUpgrades(p).patient_blade
          ? { heavyReady: true }
          : {}),
        specialRatio: Math.round((p.special.charge / SPECIAL_FULL) * 100) / 100,
        ...(p.special.cast?.kind === 'knight' ? { leap: Math.round(getLeapHeight(p.special)) } : {}),
        ...(isVanished(p.special) ? { vanished: true } : {}),
      });
    }
    players.sort((a, b) => a.slot - b.slot);

    const base: NetRoomDeltaSnapshot = {
      roomCode: this.roomCode,
      hostPlayerId: this.hostPlayerId ?? '',
      layoutVersion: this.layoutVersion,
      phase: this.phase,
      elapsedTime: Math.round(this.elapsedTime * 100) / 100,
      spikeElapsed: Math.max(0, Math.round((this.elapsedTime - this.layoutStartTime) * 100) / 100),
      wave: this.wave,
      isBossWave: this.isBossWave,
      bossKind: this.activeBossKind,
      bossName: this.activeBossName,
      waveBannerText: this.waveBannerText,
      waveBannerTimer: Math.max(0, Math.round(this.waveBannerTimer * 100) / 100),
      enemiesRemaining:
        this.enemies.filter((e) => e.dyingTimer <= 0).length +
        (this.surprise?.kind === 'survival' ? 0 : this.pendingSpawns.length),
      level: this.stats.level,
      xp: this.stats.xp,
      xpToNext: this.stats.xpToNext,
      teamScore: this.stats.score,
      teamCoins: this.stats.coins,
      teamKills: this.stats.kills,
      teamCombo: this.teamCombo,
      teamMaxCombo: this.teamMaxCombo,
      players,
      enemies: this.enemies.map((e) => ({
        id: e.id,
        kind: e.kind,
        bossKind: e.bossKind,
        x: Math.round(e.x * 10) / 10,
        y: Math.round(e.y * 10) / 10,
        hp: e.hp,
        maxHp: e.maxHp,
        state: e.state,
        stateTimer: Math.round(e.stateTimer * 100) / 100,
        aimX: Math.round(e.aimX * 10) / 10,
        aimY: Math.round(e.aimY * 10) / 10,
        facingLeft: e.facingLeft,
        hopPhase: Math.round(e.hopPhase * 100) / 100,
        flash: e.flashTimer > 0,
        dying: e.dyingTimer > 0,
        ...(e.isElite ? { isElite: true } : {}),
        ...(e.isChampion ? { isChampion: true } : {}),
        ...(e.burnTimer > 0 ? { burning: true } : {}),
        ...(e.slowTimer > 0 ? { chilled: true } : {}),
        ...(e.kind === 'shieldbearer' && e.shieldAngle !== undefined
          ? { shieldAngle: Math.round(e.shieldAngle * 100) / 100 }
          : {}),
        ...((e.swingTimer ?? 0) > 0 ? { swingTimer: Math.round((e.swingTimer ?? 0) * 100) / 100 } : {}),
        ...(e.bossKind === 'ember_tyrant' && e.bossAction ? { bossAction: e.bossAction } : {}),
        ...(e.heroClass ? { heroClass: e.heroClass, heroWeapon: e.heroWeapon, heroSlot: e.heroSlot, quaking: Boolean(e.quaking) } : {}),
        ...(e.kind === 'volatile' && (e.fuseTimer ?? 0) > 0
          ? { fuseTimer: Math.round((e.fuseTimer ?? 0) * 100) / 100 }
          : {}),
      })),
      lava: this.lava.map((lv) => ({
        ...lv,
        timer: Math.round(lv.timer * 100) / 100,
      })),
      props: this.props.map((pr) => ({
        id: pr.id,
        kind: pr.kind,
        x: pr.x,
        y: pr.y,
        hp: pr.hp,
        flash: pr.flashTimer > 0,
      })),
      projectiles: this.projectiles.map((pr) => ({
        id: pr.id,
        x: Math.round(pr.x * 10) / 10,
        y: Math.round(pr.y * 10) / 10,
        angle: Math.round(pr.angle * 100) / 100,
        owner: pr.owner,
        style: pr.style,
        ...(pr.drop && pr.drop > 0 ? { drop: Math.round(pr.drop * 10) / 10 } : {}),
        ...(pr.finisher ? { finisher: true } : {}),
        ...(pr.boomerangPhase ? { boomerangPhase: pr.boomerangPhase } : {}),
      })),
      pickups: this.pickups.map((pk) => ({
        id: pk.id,
        kind: pk.kind,
        x: Math.round(pk.x * 10) / 10,
        y: Math.round(pk.y * 10) / 10,
        phase: Math.round(pk.phase * 100) / 100,
        ...(pk.powerUpId ? { powerUpId: pk.powerUpId } : {}),
        ...(pk.kind === 'powerup' ? { ttl: Math.round(pk.life * 100) / 100 } : {}),
      })),
      flames: this.flames.map((f) => ({
        x: Math.round(f.x),
        y: Math.round(f.y),
      })),
      activeUpgrades: this.stats.upgrades,
      biome: this.biome,
      roomShape: this.roomShape,
      shiftBlocks: this.shiftBlocks.map((b) => ({
        ...b,
        timer: Math.round(b.timer * 100) / 100,
      })),
      doorsOpen: this.doorsOpen,
      pendingDoorId: this.pendingDoorId,
      doorCountdown: Math.max(0, Math.round(this.doorCountdown * 100) / 100),
      entrySide: this.entrySide,
      inMerchantRoom: this.inMerchantRoom,
      ...(this.surprise
        ? { surprise: { ...this.surprise, ...(this.surprise.roll ? { roll: { ...this.surprise.roll } } : {}) } }
        : {}),
      activeCurses: [...this.activeCurses],
      relics: [...this.relics],
      ...(this.decoy ? { decoy: { ...this.decoy } } : {}),
      pedestals: this.pedestals.map((pk) => ({ ...pk })),
      modifier: this.modifier,
    };

    if (!includeLayout) {
      return base;
    }

    return {
      ...base,
      pillars: this.pillars,
      spikes: this.spikes,
      carvedWalls: this.carvedWalls,
      doors: this.doors,
    };
  }
}

export class CoopRoomManager {
  private rooms = new Map<string, CoopRoom>();

  public generateRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    for (let attempt = 0; attempt < 25; attempt++) {
      let code = '';
      for (let i = 0; i < 4; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
      }
      if (!this.rooms.has(code)) return code;
    }
    return `R${Math.floor(100 + Math.random() * 899)}`;
  }

  public getOrCreateRoom(
    code: string,
    options?: { upgradeMode?: 'shared' | 'individual'; modifier?: RunModifierId }
  ): CoopRoom {
    const normalized = sanitizeRoomCode(code) || this.generateRoomCode();
    let room = this.rooms.get(normalized);
    if (!room) {
      room = new CoopRoom(normalized, options);
      this.rooms.set(normalized, room);
    }
    return room;
  }

  public getRoom(code: string): CoopRoom | undefined {
    return this.rooms.get(sanitizeRoomCode(code));
  }

  public cleanupEmptyRooms(): void {
    for (const [code, room] of this.rooms.entries()) {
      if (room.getPlayerCount() === 0) {
        this.rooms.delete(code);
      }
    }
  }

  public getAllRooms(): IterableIterator<CoopRoom> {
    return this.rooms.values();
  }

  public getRoomCount(): number {
    return this.rooms.size;
  }
}
