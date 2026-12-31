import type { FeatId } from './progression';
import type { WeaponId } from './weapons';
import {
  ActivePowerUp,
  BiomeId,
  BossKind,
  ChamberDoorDef,
  ClassId,
  ComboTierId,
  CurseId,
  DoorSide,
  EnemyKind,
  LavaPoolDef,
  MerchantPedestal,
  PillarDef,
  PowerUpId,
  FoeFx,
  ProjectileStyle,
  Rect,
  RoomShapeId,
  RunModifierId,
  ShiftBlockDef,
  SpikeDef,
  UpgradeDef,
  UpgradeId,
  Vec2,
} from './rules';
import type { SkillFx } from './skills';
import type { SpecialFx } from './specials';
import type { SurpriseKind, SurpriseRoom } from './surpriseRooms';
import type { Decoy, RelicId } from './relics';

export const PLAYER_SLOT_COLORS = [
  '#c92a3e', // P1: Crimson
  '#38b6d6', // P2: Arcane Cyan
  '#6de058', // P3: Emerald
  '#8d48c4', // P4: Shadow Violet
] as const;

export const MAX_PLAYERS_PER_ROOM = 4;

export function sanitizeRoomCode(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
}

export function sanitizePlayerName(raw: string, slot: number): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9 _-]/g, '').slice(0, 10);
  return cleaned.length > 0 ? cleaned.toUpperCase() : `P${slot + 1}`;
}

export interface NetPlayerState {
  id: string;
  slot: number; // 0..3
  name: string;
  classId: ClassId;
  weapon: WeaponId;
  x: number;
  y: number;
  facing: 'down' | 'up' | 'left' | 'right';
  facingAngle: number;
  moving: boolean;
  dashing: boolean;
  hp: number;
  maxHp: number;
  downed: boolean;
  reviveProgress: number; // 0..1
  invuln: boolean;
  flash: boolean;
  kills: number;
  coins: number;
  dashReadyRatio: number;
  activePowerUp?: ActivePowerUp | null;
  activeUpgrades?: Partial<Record<UpgradeId, number>>;
  attackStep?: number;
  aimLock?: boolean;
  comboGuardCharges?: number;
  /** Patient Blade is charged. */
  heavyReady?: boolean;
  /** 0 to 1 */
  specialRatio: number;
  /** Height above the ground during the Knight's leap. */
  leap?: number;
  vanished?: boolean;
}

export interface NetEnemyState {
  id: number;
  kind: EnemyKind;
  bossKind?: BossKind;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  state: 'idle' | 'telegraph' | 'attack' | 'recover';
  stateTimer: number;
  aimX: number;
  aimY: number;
  facingLeft: boolean;
  hopPhase: number;
  flash: boolean;
  dying: boolean;
  isElite?: boolean;
  isChampion?: boolean;
  burning?: boolean;
  chilled?: boolean;
  shieldAngle?: number;
  /** Left of the shieldbearer's sword swing, for drawing. */
  swingTimer?: number;
  fuseTimer?: number;
  /** Which attack the Ember Tyrant is winding up, for its ground marks. */
  bossAction?: string;
  /** The hero a mirror shade copies. */
  heroClass?: ClassId;
  heroWeapon?: WeaponId;
  heroSlot?: number;
  quaking?: boolean;
}

export interface NetPropState {
  id: number;
  kind: 'crate' | 'pot';
  x: number;
  y: number;
  hp: number;
  flash: boolean;
}

export interface NetProjectileState {
  id?: number;
  x: number;
  y: number;
  angle: number;
  owner: 'player' | 'enemy';
  style: ProjectileStyle;
  drop?: number;
  finisher?: boolean;
  boomerangPhase?: 'out' | 'return';
}

export interface NetPickupState {
  id: number;
  kind: 'coin' | 'xp' | 'heart' | 'powerup';
  x: number;
  y: number;
  phase: number;
  powerUpId?: PowerUpId;
  ttl?: number;
}

export interface NetFlameState {
  x: number;
  y: number;
}

export interface NetRoomSnapshot {
  roomCode: string;
  hostPlayerId: string;
  layoutVersion: number;
  phase: 'playing' | 'gameover';
  elapsedTime: number;
  spikeElapsed: number;
  wave: number;
  isBossWave: boolean;
  bossKind?: BossKind;
  bossName?: string;
  waveBannerText: string;
  waveBannerTimer: number;
  enemiesRemaining: number;
  level: number;
  xp: number;
  xpToNext: number;
  teamScore: number;
  teamCoins: number;
  teamKills: number;
  teamCombo: number;
  teamMaxCombo: number;
  players: NetPlayerState[];
  enemies: NetEnemyState[];
  pillars: PillarDef[];
  spikes: SpikeDef[];
  lava: LavaPoolDef[];
  props: NetPropState[];
  projectiles: NetProjectileState[];
  pickups: NetPickupState[];
  flames: NetFlameState[];
  activeUpgrades: Partial<Record<UpgradeId, number>>;
  biome: BiomeId;
  roomShape: RoomShapeId;
  carvedWalls: Rect[];
  shiftBlocks: ShiftBlockDef[];
  doors: ChamberDoorDef[];
  doorsOpen: boolean;
  pendingDoorId: number | null;
  doorCountdown: number;
  entrySide: DoorSide;
  inMerchantRoom?: boolean;
  surprise?: SurpriseRoom;
  activeCurses?: CurseId[];
  relics?: RelicId[];
  decoy?: Decoy;
  pedestals?: MerchantPedestal[];
  modifier?: RunModifierId;
}

export type NetRoomDeltaSnapshot = Omit<
  NetRoomSnapshot,
  'pillars' | 'spikes' | 'carvedWalls' | 'doors'
> &
  Partial<Pick<NetRoomSnapshot, 'pillars' | 'spikes' | 'carvedWalls' | 'doors'>>;

export type NetEvent =
  | {
      type: 'slash';
      x: number;
      y: number;
      angle: number;
      radius: number;
      color: string;
      sweep?: number;
      playerId?: string;
      classId?: ClassId;
      weapon?: WeaponId;
      handIndex?: number;
      finisher?: boolean;
    }
  | {
      type: 'hit';
      x: number;
      y: number;
      amount: number;
      color: string;
      heavy: boolean;
      crit?: boolean;
      /** Who landed it. */
      playerId?: string;
    }
  | { type: 'kill'; x: number; y: number; kind: EnemyKind; bossKind?: BossKind }
  | { type: 'crate'; x: number; y: number; kind: 'crate' | 'pot' }
  | { type: 'hurt'; playerId: string; x: number; y: number; amount: number }
  | {
      type: 'dash';
      playerId: string;
      x: number;
      y: number;
      facing: 'down' | 'up' | 'left' | 'right';
      classId: ClassId;
      slot: number;
    }
  | { type: 'pickup'; kind: 'coin' | 'xp' | 'heart'; x: number; y: number }
  | { type: 'powerup_pickup'; playerId: string; powerUpId: PowerUpId; x: number; y: number }
  | { type: 'powerup_expire'; playerId: string; powerUpId: PowerUpId }
  | { type: 'lightning'; points: { x: number; y: number }[] }
  | { type: 'slam'; x: number; y: number; maxRadius: number }
  | { type: 'arrow'; finisher?: boolean }
  | { type: 'bone' }
  | { type: 'bone_catch'; x: number; y: number }
  | { type: 'shoot'; style: ProjectileStyle; playerId?: string; finisher?: boolean }
  | { type: 'arcane_burst'; x: number; y: number; radius: number }
  | { type: 'combo_tier'; tier: ComboTierId; label: string; combo: number; accent: string }
  | { type: 'combo_break'; x: number; y: number; broken: number }
  | { type: 'summon'; x: number; y: number }
  | { type: 'boss_spawn'; bossKind: BossKind; name: string }
  | { type: 'wave'; wave: number; isBoss: boolean }
  | { type: 'layout_shift'; pillars: PillarDef[]; props: { x: number; y: number }[] }
  | { type: 'lava_crack'; x: number; y: number }
  | { type: 'lava_erupt'; x: number; y: number }
  | { type: 'lava_cool'; x: number; y: number }
  | { type: 'lava_dash'; x: number; y: number }
  | { type: 'revive'; x: number; y: number; name: string }
  | { type: 'levelup'; level: number; choices: UpgradeDef[] }
  | { type: 'upgrade_picked'; name: string; accent: string }
  | { type: 'shift_telegraph'; blocks: { x: number; y: number; rising: boolean }[] }
  | { type: 'shift_lock'; blocks: { x: number; y: number }[] }
  | { type: 'shift_drop'; blocks: { x: number; y: number }[] }
  | { type: 'doors_open'; isBossDoor: boolean }
  | { type: 'chamber_enter'; side: DoorSide; biome: BiomeId; shape: RoomShapeId; isMerchantRoom?: boolean; surprise?: SurpriseKind }
  | { type: 'shatter'; x: number; y: number; radius: number }
  | { type: 'thermal_shock'; x: number; y: number; radius: number }
  | { type: 'wildfire'; x: number; y: number }
  | { type: 'frost_nova'; x: number; y: number; radius: number }
  | { type: 'combo_guard'; x: number; y: number; playerId?: string }
  | { type: 'purchase'; x: number; y: number; label: string; accent: string; cost: number; relicId?: RelicId }
  | { type: 'shrine_accept'; x: number; y: number; curseId: CurseId; label: string; accent: string }
  | { type: 'pedestal_denied'; x: number; y: number; reason?: string }
  | { type: 'shield_block'; x: number; y: number }
  | { type: 'volatile_blast'; x: number; y: number; radius: number }
  | {
      type: 'foe_fx';
      fx: FoeFx;
      x: number;
      y: number;
      radius?: number;
      healed?: Vec2[];
      /** Far end of a Lantern Wisp's beam. */
      to?: Vec2;
    }
  | { type: 'relic_fx'; relicId: RelicId; x: number; y: number; radius?: number }
  | { type: 'skill_fx'; fx: SkillFx; x: number; y: number; radius?: number }
  | { type: 'special'; playerId: string; fx: SpecialFx; x: number; y: number; radius?: number; from?: Vec2 }
  /** The chest is open and the room wakes, or a survival room begins. */
  | { type: 'ambush'; chest?: Vec2; mirror?: Vec2 }
  | { type: 'countdown' }
  | { type: 'grand_finish' }
  /** A hero of the party earned something. */
  | { type: 'feat'; feat: FeatId }
  | { type: 'surprise_done'; kind: SurpriseKind; fallen: Vec2[] }
  | { type: 'dice'; stake: 'gold' | 'blood'; cost: number; won?: boolean }
  | { type: 'soul'; freed: boolean }
  | { type: 'gameover' }
  /** The run is won. Local co-op waits for continueAfterVictory. */
  | { type: 'victory'; overTyrant: boolean; first?: boolean }
  | { type: 'restart' };

// Client -> Server messages
export type ClientMessage =
  | {
      type: 'join';
      roomCode?: string;
      name?: string;
      create?: boolean;
      classId?: ClassId;
      modifier?: RunModifierId;
    }
  | { type: 'input'; dx: number; dy: number; slash: boolean; dash: boolean; aimLock?: boolean }
  | { type: 'restart'; modifier?: RunModifierId }
  | { type: 'upgrade'; index: number }
  | { type: 'ping' };

// Server -> Client messages
export type ServerMessage =
  | {
      type: 'joined';
      playerId: string;
      slot: number;
      roomCode: string;
      name: string;
      classId: ClassId;
      modifier?: RunModifierId;
    }
  | { type: 'error'; message: string }
  | { type: 'state'; snapshot: NetRoomDeltaSnapshot }
  | { type: 'events'; events: NetEvent[] }
  | { type: 'pong' };
