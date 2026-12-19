import {
  MAX_PLAYERS_PER_ROOM,
  NetEvent,
  NetPlayerState,
  NetRoomSnapshot,
  sanitizePlayerName,
  sanitizeRoomCode,
} from './protocol';
import {
  addXp,
  applyUpgrade,
  buildWavePlan,
  clampEntityToRoom,
  computeDerivedCombat,
  createInitialStats,
  EnemyKind,
  generateWaveLayout,
  getEnemyBaseStats,
  isPointInSlashArc,
  isSpikePhaseDangerous,
  normalizeVector,
  PillarDef,
  PlayerStats,
  Rect,
  resolveWorldObstacles,
  rollUpgradeChoices,
  ROOM_BOTTOM,
  ROOM_LEFT,
  ROOM_RIGHT,
  ROOM_TOP,
  shouldSlimeSplit,
  SpikeDef,
  UpgradeDef,
} from './rules';

interface ServerPlayer {
  id: string;
  slot: number;
  name: string;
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
  inputDx: number;
  inputDy: number;
  kills: number;
  coins: number;
}

interface ServerEnemy {
  id: number;
  kind: EnemyKind;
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
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  damage: number;
  angle: number;
}

interface ServerPickup {
  id: number;
  kind: 'coin' | 'xp' | 'heart';
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  life: number;
  phase: number;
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
  private enemies: ServerEnemy[] = [];
  private pillars: PillarDef[] = [];
  private spikes: SpikeDef[] = [];
  private props: ServerProp[] = [];
  private projectiles: ServerProjectile[] = [];
  private pickups: ServerPickup[] = [];
  private flames: ServerFlame[] = [];
  private shockwaves: ServerShockwave[] = [];
  private pendingEvents: NetEvent[] = [];

  private stats: PlayerStats = createInitialStats();
  private phase: 'playing' | 'gameover' = 'playing';
  private elapsedTime = 0;
  private layoutStartTime = 0;
  private wave = 1;
  private isBossWave = false;
  private waveBannerText = 'WAVE 1';
  private waveBannerTimer = 1.6;
  private waveClearDelay = 0;
  private pendingSpawns: EnemyKind[] = [];
  private spawnTimer = 0.85;
  private hpScale = 1;
  private speedScale = 1;
  private nextId = 1;
  private vampKillCounter = 0;
  private upgradeBannerChoices: UpgradeDef[] = [];
  private upgradeTimer = 0;

  constructor(roomCode: string) {
    this.roomCode = sanitizeRoomCode(roomCode) || 'CRYPT';
    this.beginWave(1);
  }

  public getPlayerCount(): number {
    return this.players.size;
  }

  public hasPlayer(id: string): boolean {
    return this.players.has(id);
  }

  public addPlayer(id: string, rawName?: string): ServerPlayer | null {
    if (this.players.has(id)) {
      return this.players.get(id)!;
    }
    if (this.players.size >= MAX_PLAYERS_PER_ROOM) {
      return null;
    }

    const usedSlots = new Set<number>();
    for (const p of this.players.values()) usedSlots.add(p.slot);
    let slot = 0;
    while (usedSlots.has(slot) && slot < MAX_PLAYERS_PER_ROOM) slot += 1;

    const rawSpawn = SPAWN_OFFSETS[slot % SPAWN_OFFSETS.length];
    const spawn = resolveWorldObstacles(rawSpawn.x, rawSpawn.y, 5, this.getSolidObstacles());
    const player: ServerPlayer = {
      id,
      slot,
      name: sanitizePlayerName(rawName ?? '', slot),
      x: spawn.x,
      y: spawn.y,
      radius: 5,
      facing: 'down',
      facingAngle: Math.PI / 2,
      hp: this.stats.maxHp,
      maxHp: this.stats.maxHp,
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
      inputDx: 0,
      inputDy: 0,
      kills: 0,
      coins: 0,
    };

    this.players.set(id, player);
    return player;
  }

  public removePlayer(id: string): void {
    this.players.delete(id);
  }

  public setPlayerInput(id: string, dx: number, dy: number, slash: boolean, dash: boolean): void {
    const p = this.players.get(id);
    if (!p || p.downed) return;
    p.inputDx = Math.max(-1, Math.min(1, Number.isFinite(dx) ? dx : 0));
    p.inputDy = Math.max(-1, Math.min(1, Number.isFinite(dy) ? dy : 0));
    if (slash) p.slashBuffer = 0.14;
    if (dash) p.dashBuffer = 0.14;
  }

  public applyUpgradeChoice(index: number): void {
    if (this.upgradeBannerChoices.length === 0) return;
    const picked = this.upgradeBannerChoices[index];
    if (!picked) return;
    this.stats = applyUpgrade(this.stats, picked.id);
    this.upgradeBannerChoices = [];
    this.upgradeTimer = 0;

    for (const p of this.players.values()) {
      p.maxHp = this.stats.maxHp;
      if (picked.id === 'max_heart' && !p.downed) {
        p.hp = Math.min(p.maxHp, p.hp + 2);
      }
      p.invulnTimer = Math.max(p.invulnTimer, 0.5);
    }

    this.pendingEvents.push({ type: 'upgrade_picked', name: picked.name, accent: picked.accent });
  }

  public restartRun(): void {
    this.stats = createInitialStats();
    this.phase = 'playing';
    this.wave = 1;
    this.enemies = [];
    this.projectiles = [];
    this.pickups = [];
    this.flames = [];
    this.shockwaves = [];
    this.vampKillCounter = 0;
    this.upgradeBannerChoices = [];
    this.upgradeTimer = 0;

    for (const p of this.players.values()) {
      const sp = SPAWN_OFFSETS[p.slot % SPAWN_OFFSETS.length];
      p.x = sp.x;
      p.y = sp.y;
      p.hp = this.stats.maxHp;
      p.maxHp = this.stats.maxHp;
      p.downed = false;
      p.reviveProgress = 0;
      p.invulnTimer = 0.9;
      p.flashTimer = 0;
      p.knockX = 0;
      p.knockY = 0;
      p.dashTimer = 0;
      p.slashCooldown = 0;
      p.dashCooldown = 0;
      p.kills = 0;
      p.coins = 0;
    }

    this.beginWave(1);
    this.pendingEvents.push({ type: 'restart' });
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

    if (this.players.size === 0 || this.phase === 'gameover') {
      return;
    }

    // Auto-select first upgrade if team hasn't picked after 10 seconds so co-op keeps flowing
    if (this.upgradeBannerChoices.length > 0) {
      this.upgradeTimer += dt;
      if (this.upgradeTimer >= 10) {
        this.applyUpgradeChoice(0);
      }
      return;
    }

    if (this.waveBannerTimer > 0) {
      this.waveBannerTimer = Math.max(0, this.waveBannerTimer - dt);
    }

    this.updateWaveSpawns(dt);
    this.updatePlayers(dt);
    this.updateTraps();
    this.updateFlames(dt);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updateShockwaves(dt);
    this.updatePickups(dt);
  }

  private applyWaveLayout(waveNum: number): void {
    const playerPositions = Array.from(this.players.values())
      .filter((p) => !p.downed)
      .map((p) => ({ x: p.x, y: p.y }));
    const layout = generateWaveLayout(
      waveNum,
      playerPositions.length > 0 ? playerPositions : SPAWN_OFFSETS.slice(0, 2)
    );

    this.pillars = layout.pillars;
    this.spikes = layout.spikes;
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
    const playerScale = 1 + Math.max(0, this.players.size - 1) * 0.45;
    const plan = buildWavePlan(waveNum);
    this.wave = plan.wave;
    this.isBossWave = plan.isBossWave;
    this.hpScale = plan.hpScale * playerScale;
    this.speedScale = plan.speedScale;

    this.pendingSpawns = [...plan.spawns];
    // Add extra escort enemies for bigger co-op squads
    const extraCount = Math.max(0, this.players.size - 1);
    for (let i = 0; i < extraCount; i++) {
      this.pendingSpawns.push(i % 2 === 0 ? 'slime' : 'bat');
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
    this.pendingEvents.push({ type: 'wave', wave: this.wave, isBoss: this.isBossWave });
  }

  private getSolidObstacles(): Rect[] {
    const obs: Rect[] = [...this.pillars];
    for (const prop of this.props) {
      obs.push({ x: prop.x, y: prop.y, w: prop.w, h: prop.h });
    }
    return obs;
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
    if (this.pendingSpawns.length > 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.enemies.length < 14) {
        const nextKind = this.pendingSpawns.shift()!;
        this.spawnEnemy(nextKind);
        this.spawnTimer = nextKind === 'boss' ? 1.0 : Math.max(0.4, 0.85 - this.wave * 0.04);
      }
      return;
    }

    const living = this.enemies.filter((e) => e.dyingTimer <= 0).length;
    if (living === 0) {
      this.waveClearDelay += dt;
      if (this.waveClearDelay >= 1.2) {
        this.beginWave(this.wave + 1);
      }
    }
  }

  private spawnEnemy(kind: EnemyKind, customX?: number, customY?: number): void {
    const stats = getEnemyBaseStats(kind, this.hpScale, this.speedScale);
    let sx = customX ?? 160;
    let sy = customY ?? 48;

    if (customX === undefined || customY === undefined) {
      for (let attempt = 0; attempt < 16; attempt++) {
        const edge = Math.floor(Math.random() * 4);
        if (edge === 0) {
          sx = ROOM_LEFT + 22 + Math.random() * (ROOM_RIGHT - ROOM_LEFT - 44);
          sy = ROOM_TOP + 12;
        } else if (edge === 1) {
          sx = ROOM_LEFT + 22 + Math.random() * (ROOM_RIGHT - ROOM_LEFT - 44);
          sy = ROOM_BOTTOM - 14;
        } else if (edge === 2) {
          sx = ROOM_LEFT + 14;
          sy = ROOM_TOP + 20 + Math.random() * (ROOM_BOTTOM - ROOM_TOP - 40);
        } else {
          sx = ROOM_RIGHT - 14;
          sy = ROOM_TOP + 20 + Math.random() * (ROOM_BOTTOM - ROOM_TOP - 40);
        }
        const near = this.getNearestLivingPlayer(sx, sy);
        if (!near || Math.hypot(sx - near.x, sy - near.y) > 64) break;
      }
      if (kind === 'boss') {
        sx = 160;
        sy = 48;
      }
    }

    const pos = resolveWorldObstacles(sx, sy, stats.radius, this.getSolidObstacles());
    this.enemies.push({
      id: this.nextId++,
      kind,
      x: pos.x,
      y: pos.y,
      radius: stats.radius,
      hp: stats.hp,
      maxHp: stats.hp,
      speed: stats.speed,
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
    });
  }

  private updatePlayers(dt: number): void {
    const derived = computeDerivedCombat(this.stats.upgrades);
    const obstacles = this.getSolidObstacles();

    for (const p of this.players.values()) {
      p.invulnTimer = Math.max(0, p.invulnTimer - dt);
      p.flashTimer = Math.max(0, p.flashTimer - dt);
      p.slashCooldown = Math.max(0, p.slashCooldown - dt);
      p.slashBuffer = Math.max(0, p.slashBuffer - dt);
      p.dashCooldown = Math.max(0, p.dashCooldown - dt);
      p.dashBuffer = Math.max(0, p.dashBuffer - dt);

      if (p.downed) {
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
        p.dashTimer = 0.14;
        p.invulnTimer = Math.max(p.invulnTimer, derived.dashInvuln);
        if (Math.abs(input.x) > 0.01 || Math.abs(input.y) > 0.01) {
          p.dashDirX = input.x;
          p.dashDirY = input.y;
        } else {
          p.dashDirX = Math.cos(p.facingAngle);
          p.dashDirY = Math.sin(p.facingAngle);
        }
        this.pendingEvents.push({
          type: 'dash',
          playerId: p.id,
          x: p.x,
          y: p.y,
          facing: p.facing,
        });
      }

      if (p.slashBuffer > 0 && p.slashCooldown <= 0) {
        p.slashBuffer = 0;
        p.slashCooldown = derived.slashCooldown;
        this.performSlash(p, derived);
      }

      let vx = 0;
      let vy = 0;
      if (p.dashTimer > 0) {
        p.dashTimer = Math.max(0, p.dashTimer - dt);
        vx = p.dashDirX * 195;
        vy = p.dashDirY * 195;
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
      } else {
        vx = input.x * derived.moveSpeed;
        vy = input.y * derived.moveSpeed;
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

  private performSlash(
    p: ServerPlayer,
    derived: ReturnType<typeof computeDerivedCombat>
  ): void {
    const slashId = this.nextId++;
    const angles = [p.facingAngle];
    if (derived.twinSlashLevel > 0) angles.push(p.facingAngle + Math.PI);

    for (const angle of angles) {
      this.pendingEvents.push({
        type: 'slash',
        x: p.x,
        y: p.y,
        angle,
        radius: derived.slashRadius,
        color: derived.twinSlashLevel > 0 ? '#f7cf4f' : '#f4eedc',
      });

      for (let i = this.props.length - 1; i >= 0; i--) {
        const prop = this.props[i];
        const cx = prop.x + prop.w / 2;
        const cy = prop.y + prop.h / 2;
        if (isPointInSlashArc(p.x, p.y, angle, cx, cy, 8, derived.slashRadius, Math.PI * 0.46)) {
          prop.hp -= derived.slashDamage >= 30 ? 2 : 1;
          prop.flashTimer = 0.08;
          if (prop.hp <= 0) {
            this.breakProp(prop, i);
          }
        }
      }

      for (const e of this.enemies) {
        if (e.dyingTimer > 0 || e.slashHitIds === slashId) continue;
        if (
          isPointInSlashArc(p.x, p.y, angle, e.x, e.y, e.radius, derived.slashRadius, Math.PI * 0.48)
        ) {
          e.slashHitIds = slashId;
          this.damageEnemy(
            e,
            derived.slashDamage,
            Math.cos(angle) * (e.kind === 'boss' ? 45 : 135),
            Math.sin(angle) * (e.kind === 'boss' ? 45 : 135),
            p
          );
          if (derived.lightningLevel > 0) {
            this.triggerChainLightning(e, derived.lightningDamage, p);
          }
        }
      }
    }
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
    this.damageEnemy(best, damage, 0, 0, attacker, '#38b6d6');
  }

  private breakProp(prop: ServerProp, index: number): void {
    const cx = prop.x + prop.w / 2;
    const cy = prop.y + prop.h / 2;
    this.props.splice(index, 1);
    this.pendingEvents.push({ type: 'crate', x: cx, y: cy, kind: prop.kind });

    const roll = Math.random();
    if (roll < 0.3) {
      this.spawnPickup('heart', cx, cy, 2);
    } else if (roll < 0.78) {
      this.spawnPickup('coin', cx, cy, 2);
    }
  }

  private damageEnemy(
    e: ServerEnemy,
    amount: number,
    kx: number,
    ky: number,
    attacker?: ServerPlayer,
    color = '#f4eedc'
  ): boolean {
    e.hp -= amount;
    e.flashTimer = 0.08;
    e.knockX += kx;
    e.knockY += ky;

    const killed = e.hp <= 0;
    this.pendingEvents.push({
      type: 'hit',
      x: e.x,
      y: e.y,
      amount,
      color,
      heavy: killed || e.kind === 'boss',
    });

    if (killed) {
      e.hp = 0;
      e.dyingTimer = 0.24;
      this.stats.kills += 1;
      this.stats.score += e.score;
      if (attacker) attacker.kills += 1;

      const derived = computeDerivedCombat(this.stats.upgrades);
      if (derived.vampEveryKills > 0 && attacker && !attacker.downed) {
        this.vampKillCounter += 1;
        if (this.vampKillCounter >= derived.vampEveryKills) {
          this.vampKillCounter = 0;
          attacker.hp = Math.min(attacker.maxHp, attacker.hp + 1);
        }
      }

      this.pendingEvents.push({ type: 'kill', x: e.x, y: e.y, kind: e.kind });

      if (shouldSlimeSplit(e.kind, this.wave)) {
        this.spawnEnemy('miniSlime', e.x - 6, e.y);
        this.spawnEnemy('miniSlime', e.x + 6, e.y);
      }

      const gemCount = e.kind === 'boss' ? 6 : 1;
      const gemVal = Math.max(1, Math.round(e.xp / gemCount));
      for (let i = 0; i < gemCount; i++) {
        this.spawnPickup('xp', e.x, e.y, gemVal);
      }

      const coinCount = e.kind === 'boss' ? 6 : Math.random() < 0.72 ? 1 : 0;
      const coinVal = Math.max(1, Math.round(e.coins / Math.max(1, coinCount)));
      for (let i = 0; i < coinCount; i++) {
        this.spawnPickup('coin', e.x, e.y, coinVal);
      }

      if (e.kind === 'boss' || Math.random() < 0.14) {
        this.spawnPickup('heart', e.x, e.y, 2);
      }
      return true;
    }
    return false;
  }

  private damagePlayer(p: ServerPlayer, amount: number, fromX: number, fromY: number): void {
    if (p.invulnTimer > 0 || p.downed || this.phase !== 'playing') return;
    p.hp = Math.max(0, p.hp - amount);
    p.flashTimer = 0.18;
    p.invulnTimer = 0.85;

    const dir = normalizeVector(p.x - fromX, p.y - fromY);
    p.knockX = dir.x * 135;
    p.knockY = dir.y * 135;

    this.pendingEvents.push({ type: 'hurt', playerId: p.id, x: p.x, y: p.y, amount });

    if (p.hp <= 0) {
      p.downed = true;
      p.reviveProgress = 0;
      if (this.getLivingPlayers().length === 0) {
        this.phase = 'gameover';
        this.pendingEvents.push({ type: 'gameover' });
      }
    }
  }

  private spawnPickup(kind: 'coin' | 'xp' | 'heart', x: number, y: number, value: number): void {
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
      for (const p of this.players.values()) {
        if (p.downed) continue;
        if (p.x > trap.x + 1 && p.x < trap.x + 15 && p.y > trap.y + 1 && p.y < trap.y + 15) {
          this.damagePlayer(p, 1, trap.x + 8, trap.y + 8);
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
            this.damageEnemy(e, f.damage, 0, 0, undefined, '#e86a24');
          }
        }
      }
    }
  }

  private updateEnemies(dt: number): void {
    const obstacles = this.getSolidObstacles();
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

      const target = this.getNearestLivingPlayer(e.x, e.y);
      if (!target) continue;

      const toP = normalizeVector(target.x - e.x, target.y - e.y);
      const distP = Math.hypot(target.x - e.x, target.y - e.y);
      e.facingLeft = target.x < e.x;
      e.cooldown = Math.max(0, e.cooldown - dt);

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
          }
        } else if (e.state === 'attack') {
          e.stateTimer -= dt;
          moveX = e.aimX * e.speed * 2.15;
          moveY = e.aimY * e.speed * 2.15;
          if (e.stateTimer <= 0) {
            e.state = 'idle';
            e.cooldown = 1.2 + Math.random() * 0.6;
          }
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
            this.projectiles.push({
              x: e.x + shotDir.x * 6,
              y: e.y + shotDir.y * 6,
              vx: shotDir.x * 104,
              vy: shotDir.y * 104,
              life: 2.6,
              damage: 1,
              angle: Math.atan2(shotDir.y, shotDir.x),
            });
            this.pendingEvents.push({ type: 'arrow' });
            e.state = 'recover';
            e.stateTimer = 0.35;
            e.cooldown = 1.65 + Math.random() * 0.7;
          }
        } else if (e.state === 'recover') {
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) e.state = 'idle';
        }
      } else if (e.kind === 'boss') {
        if (e.state === 'idle') {
          moveX = toP.x * e.speed;
          moveY = toP.y * e.speed;
          if (e.cooldown <= 0) {
            if (distP < 58 && Math.random() < 0.65) {
              e.state = 'telegraph';
              e.stateTimer = 0.68;
              e.aimX = 0;
              e.aimY = 0;
            } else {
              e.state = 'telegraph';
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

      const resolved = resolveWorldObstacles(e.x + moveX * dt, e.y + moveY * dt, e.radius, obstacles);
      e.x = resolved.x;
      e.y = resolved.y;

      for (const p of this.players.values()) {
        if (p.downed) continue;
        if (Math.hypot(e.x - p.x, e.y - p.y) < e.radius + p.radius) {
          this.damagePlayer(p, e.damage, e.x, e.y);
        }
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      if (
        pr.life <= 0 ||
        pr.x < ROOM_LEFT ||
        pr.x > ROOM_RIGHT ||
        pr.y < ROOM_TOP ||
        pr.y > ROOM_BOTTOM
      ) {
        this.projectiles.splice(i, 1);
        continue;
      }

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
        this.projectiles.splice(i, 1);
        continue;
      }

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
          this.projectiles.splice(i, 1);
          blocked = true;
          break;
        }
      }
      if (blocked) continue;

      for (const p of this.players.values()) {
        if (p.downed) continue;
        if (Math.hypot(pr.x - p.x, pr.y - p.y) < p.radius + 3) {
          this.damagePlayer(p, pr.damage, pr.x, pr.y);
          this.projectiles.splice(i, 1);
          break;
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
          this.damagePlayer(p, 2, sw.x, sw.y);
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
        const magnetRadius = pk.kind === 'heart' ? 30 : 48;
        if (dist < magnetRadius && dist > 1) {
          const pull = 145 * (1 - dist / magnetRadius) + 55;
          pk.vx += (dx / dist) * pull * dt * 6;
          pk.vy += (dy / dist) * pull * dt * 6;
        }

        if (dist < 11) {
          if (pk.kind === 'coin') {
            this.stats.coins += pk.value;
            this.stats.score += pk.value * 10;
            near.coins += pk.value;
          } else if (pk.kind === 'xp') {
            const res = addXp(this.stats, pk.value);
            this.stats = res.next;
            if (res.leveledUp && this.upgradeBannerChoices.length === 0) {
              this.upgradeBannerChoices = rollUpgradeChoices(this.stats.upgrades, Math.random, 3);
              this.upgradeTimer = 0;
              this.pendingEvents.push({
                type: 'levelup',
                level: this.stats.level,
                choices: this.upgradeBannerChoices,
              });
            }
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
      const clamped = clampEntityToRoom(pk.x + pk.vx * dt, pk.y + pk.vy * dt, 4);
      pk.x = clamped.x;
      pk.y = clamped.y;
    }
  }

  public getSnapshot(): NetRoomSnapshot {
    const players: NetPlayerState[] = [];
    for (const p of this.players.values()) {
      players.push({
        id: p.id,
        slot: p.slot,
        name: p.name,
        x: Math.round(p.x * 10) / 10,
        y: Math.round(p.y * 10) / 10,
        facing: p.facing,
        facingAngle: Math.round(p.facingAngle * 100) / 100,
        moving: Math.abs(p.inputDx) > 0.05 || Math.abs(p.inputDy) > 0.05,
        dashing: p.dashTimer > 0,
        hp: p.hp,
        maxHp: p.maxHp,
        downed: p.downed,
        reviveProgress: Math.round(p.reviveProgress * 100) / 100,
        invuln: p.invulnTimer > 0,
        flash: p.flashTimer > 0,
        kills: p.kills,
        coins: p.coins,
      });
    }
    players.sort((a, b) => a.slot - b.slot);

    return {
      roomCode: this.roomCode,
      phase: this.phase,
      elapsedTime: Math.round(this.elapsedTime * 100) / 100,
      spikeElapsed: Math.max(0, Math.round((this.elapsedTime - this.layoutStartTime) * 100) / 100),
      wave: this.wave,
      isBossWave: this.isBossWave,
      waveBannerText: this.waveBannerText,
      waveBannerTimer: Math.max(0, Math.round(this.waveBannerTimer * 100) / 100),
      enemiesRemaining:
        this.enemies.filter((e) => e.dyingTimer <= 0).length + this.pendingSpawns.length,
      level: this.stats.level,
      xp: this.stats.xp,
      xpToNext: this.stats.xpToNext,
      teamScore: this.stats.score,
      teamCoins: this.stats.coins,
      teamKills: this.stats.kills,
      players,
      enemies: this.enemies.map((e) => ({
        id: e.id,
        kind: e.kind,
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
      })),
      pillars: this.pillars,
      spikes: this.spikes,
      props: this.props.map((pr) => ({
        id: pr.id,
        kind: pr.kind,
        x: pr.x,
        y: pr.y,
        hp: pr.hp,
        flash: pr.flashTimer > 0,
      })),
      projectiles: this.projectiles.map((pr) => ({
        x: Math.round(pr.x * 10) / 10,
        y: Math.round(pr.y * 10) / 10,
        angle: Math.round(pr.angle * 100) / 100,
      })),
      pickups: this.pickups.map((pk) => ({
        id: pk.id,
        kind: pk.kind,
        x: Math.round(pk.x * 10) / 10,
        y: Math.round(pk.y * 10) / 10,
        phase: Math.round(pk.phase * 100) / 100,
      })),
      flames: this.flames.map((f) => ({
        x: Math.round(f.x),
        y: Math.round(f.y),
      })),
      activeUpgrades: this.stats.upgrades,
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

  public getOrCreateRoom(code: string): CoopRoom {
    const normalized = sanitizeRoomCode(code) || this.generateRoomCode();
    let room = this.rooms.get(normalized);
    if (!room) {
      room = new CoopRoom(normalized);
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
