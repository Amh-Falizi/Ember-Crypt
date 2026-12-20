import { PALETTE_HEX } from './palette';
import { GAME_H, GAME_W } from './rules';

interface AshFlake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  size: number;
  alpha: number;
}

interface DyingSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  bright: boolean;
}

interface FaintStar {
  x: number;
  y: number;
  phase: number;
  speed: number;
}

const HEARTH_CX = 160;
const HEARTH_Y = 128;

// Shared blade rows along a crisp (+1, -3) tilt (~18.4 deg right lean)
// anchored at (158, 125) inside the glowing ash mound.
const PLANTED_BLADE_ROWS: ReadonlyArray<readonly [number, number, readonly string[]]> = [
  [125, 158, ['l', 'a']],
  [124, 158, ['l', 'a']],
  [123, 158, ['l', 'a', 'w']],
  [122, 158, ['l', 'a', 'w']],
  [121, 159, ['l', 'a', 'w']],
  [120, 159, ['l', 'a', 'w']],
  [119, 159, ['l', 'a', 'w']],
  [118, 160, ['l', 'a', 'w']],
  [117, 160, ['l', 'a', 'w']],
  [116, 160, ['l', 'a', 'w']],
  [115, 161, ['l', 'a', 'w']],
  [114, 161, ['l', 'a', 'w']],
  [113, 161, ['l', 'a', 'w']],
  [112, 162, ['l', 'a', 'w']],
  [111, 162, ['l', 'a', 'w']],
  [110, 162, ['l', 'a', 'w']],
  [109, 163, ['l', 'a', 'w']],
  [108, 163, ['l', 'a', 'w']],
];

const PLANTED_GUARD_UNDERSIDE: ReadonlyArray<readonly [number, number]> = [
  [161, 105],
  [162, 106],
  [163, 107],
  [164, 107],
  [165, 107],
  [166, 107],
  [167, 107],
];

/**
 * Dedicated 320x180 fading-ember pixel crypt ruin scene for the Game Over screen.
 * Deliberately somber and still compared to the Main Menu entrance: cracked stonework,
 * dying coals, falling gray ash, and rare fading crimson sparks.
 */
export class GameOverSceneRenderer {
  private staticLayer: HTMLCanvasElement;
  private stars: FaintStar[] = [];
  private ash: AshFlake[] = [];
  private sparks: DyingSpark[] = [];

  constructor() {
    this.staticLayer = this.buildStaticLayer();
    this.initStars();
    this.initAsh();
    this.initSparks();
  }

  private buildStaticLayer(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = GAME_W;
    canvas.height = GAME_H;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;

    // 1. Dimmer obsidian-ash twilight sky with ordered pixel dithering
    const skyBands: Array<{ y: number; h: number; color: string }> = [
      { y: 0, h: 36, color: '#09060e' },
      { y: 36, h: 32, color: PALETTE_HEX.ink },
      { y: 68, h: 30, color: '#150e1f' },
      { y: 98, h: 30, color: PALETTE_HEX.cryptDark },
    ];
    for (const band of skyBands) {
      ctx.fillStyle = band.color;
      ctx.fillRect(0, band.y, GAME_W, band.h);
    }
    for (let i = 0; i < skyBands.length - 1; i++) {
      const seamY = skyBands[i].y + skyBands[i].h;
      ctx.fillStyle = skyBands[i + 1].color;
      for (let x = 0; x < GAME_W; x += 2) {
        ctx.fillRect(x, seamY - 2, 1, 1);
      }
      ctx.fillStyle = skyBands[i].color;
      for (let x = 1; x < GAME_W; x += 2) {
        ctx.fillRect(x, seamY, 1, 1);
      }
    }

    // Pale eclipsed sliver of moon fading behind thin cloud haze
    ctx.fillStyle = 'rgba(158, 162, 184, 0.08)';
    ctx.fillRect(52, 18, 22, 22);
    ctx.fillStyle = PALETTE_HEX.steel;
    this.fillCirclePixels(ctx, 63, 29, 7);
    ctx.fillStyle = '#09060e';
    this.fillCirclePixels(ctx, 66, 26, 7);

    // 2. Low ruined horizon wall and jagged dark silhouettes
    ctx.fillStyle = '#120b1c';
    for (let x = 0; x < GAME_W; x += 4) {
      const h = 92 + Math.round(Math.sin(x * 0.05 + 0.6) * 10) + Math.round(Math.cos(x * 0.14) * 5);
      ctx.fillRect(x, h, 4, GAME_H - h);
    }

    // 3. Cracked flanking ruin walls (asymmetric collapse)
    this.drawBrokenWall(ctx, 0, 56, 72, 'left');
    this.drawBrokenWall(ctx, 264, 56, 78, 'right');

    // 4. Central weathered archway silhouette framing the dying hearth
    const archW = 108;
    const archLeft = HEARTH_CX - archW / 2;
    const archTop = 44;
    ctx.fillStyle = PALETTE_HEX.ink;
    ctx.fillRect(archLeft - 2, archTop - 2, archW + 4, 88);
    ctx.fillStyle = PALETTE_HEX.cryptDark;
    ctx.fillRect(archLeft, archTop, archW, 86);

    // Masonry courses with missing notches at top for a ruined silhouette
    for (let row = 0; row < 10; row++) {
      const y = archTop + row * 8;
      const offset = row % 2 === 0 ? 0 : 8;
      for (let bx = archLeft - 8 + offset; bx < archLeft + archW; bx += 16) {
        const x0 = Math.max(archLeft, bx);
        const x1 = Math.min(archLeft + archW, bx + 15);
        if (x1 <= x0) continue;
        // Skip a few top-outer blocks to convey crumbled stone
        if (row === 0 && (bx < archLeft + 16 || bx > archLeft + archW - 24)) continue;
        const hash = (row * 23 + bx * 13) & 7;
        ctx.fillStyle = hash < 3 ? '#241a32' : hash < 6 ? PALETTE_HEX.stoneMid : '#3a2f4b';
        ctx.fillRect(x0 + 1, y + 1, Math.max(1, x1 - x0 - 1), 6);
        ctx.fillStyle = PALETTE_HEX.stoneSlate;
        ctx.fillRect(x0 + 1, y + 1, Math.max(1, x1 - x0 - 3), 1);
      }
    }

    // Cracks etched down the stone facade
    ctx.fillStyle = PALETTE_HEX.ink;
    ctx.fillRect(archLeft + 18, archTop + 12, 2, 10);
    ctx.fillRect(archLeft + 20, archTop + 20, 2, 12);
    ctx.fillRect(archLeft + 84, archTop + 8, 2, 14);
    ctx.fillRect(archLeft + 82, archTop + 20, 2, 10);

    // Recessed dark arch interior
    const innerR = 30;
    ctx.fillStyle = PALETTE_HEX.ink;
    this.fillArch(ctx, HEARTH_CX, 84, innerR + 5, 130);
    ctx.fillStyle = '#312640';
    this.fillArch(ctx, HEARTH_CX, 84, innerR + 3, 130);
    ctx.fillStyle = '#09060e';
    this.fillArch(ctx, HEARTH_CX, 84, innerR, 130);

    // Snapped bent iron bars hanging from arch crown
    ctx.fillStyle = PALETTE_HEX.stoneMid;
    ctx.fillRect(HEARTH_CX - 18, 60, 2, 15);
    ctx.fillRect(HEARTH_CX - 9, 55, 2, 12);
    ctx.fillRect(HEARTH_CX + 8, 55, 2, 19);
    ctx.fillRect(HEARTH_CX + 17, 60, 2, 9);
    ctx.fillStyle = PALETTE_HEX.stoneSlate;
    ctx.fillRect(HEARTH_CX + 8, 72, 2, 2);
    ctx.fillRect(HEARTH_CX - 18, 73, 2, 2);

    // 5. Broken flanking pillars (left snapped short, right cracked top)
    this.drawBrokenPillar(ctx, 84, 96, 16, 36);
    this.drawBrokenPillar(ctx, 220, 82, 16, 50);

    // 6. Cracked ash-dusted courtyard floor
    ctx.fillStyle = PALETTE_HEX.ink;
    ctx.fillRect(0, 128, GAME_W, 52);
    for (let gy = 128; gy < GAME_H; gy += 10) {
      const row = (gy - 128) / 10;
      const offset = row % 2 === 0 ? 0 : 12;
      for (let gx = -12 + offset; gx < GAME_W; gx += 24) {
        const hash = (row * 17 + gx * 11) & 7;
        ctx.fillStyle =
          hash < 3 ? '#1a1324' : hash < 6 ? '#251c31' : PALETTE_HEX.stoneMid;
        ctx.fillRect(gx + 1, gy + 1, 22, 8);
        ctx.fillStyle = '#3a2f4b';
        ctx.fillRect(gx + 2, gy + 1, 18, 1);
      }
    }

    // Scattered ash piles & fallen rubble stones
    const rubble: Array<[number, number, number, number]> = [
      [26, 138, 10, 5],
      [34, 141, 7, 4],
      [72, 134, 12, 6],
      [96, 142, 6, 4],
      [212, 139, 9, 5],
      [246, 134, 14, 6],
      [278, 142, 8, 4],
    ];
    for (const [rx, ry, rw, rh] of rubble) {
      ctx.fillStyle = PALETTE_HEX.ink;
      ctx.fillRect(rx - 1, ry - 1, rw + 2, rh + 2);
      ctx.fillStyle = PALETTE_HEX.stoneMid;
      ctx.fillRect(rx, ry, rw, rh);
      ctx.fillStyle = PALETTE_HEX.stoneLight;
      ctx.fillRect(rx, ry, rw - 2, 1);
    }

    // 7. Fallen iron brazier ring & ash bed at center hearth
    ctx.fillStyle = PALETTE_HEX.ink;
    ctx.fillRect(HEARTH_CX - 20, HEARTH_Y - 2, 40, 8);
    ctx.fillStyle = '#251c31';
    ctx.fillRect(HEARTH_CX - 18, HEARTH_Y - 1, 36, 5);
    ctx.fillStyle = PALETTE_HEX.stoneSlate;
    ctx.fillRect(HEARTH_CX - 18, HEARTH_Y - 1, 36, 1);

    // Mound of cooled gray ash inside the hearth (rear silhouette behind blade)
    ctx.fillStyle = PALETTE_HEX.stoneSlate;
    ctx.fillRect(HEARTH_CX - 14, HEARTH_Y - 3, 28, 3);
    ctx.fillRect(HEARTH_CX - 9, HEARTH_Y - 5, 18, 2);
    ctx.fillStyle = PALETTE_HEX.steel;
    ctx.fillRect(HEARTH_CX - 6, HEARTH_Y - 4, 4, 1);
    ctx.fillRect(HEARTH_CX + 3, HEARTH_Y - 3, 5, 1);

    // Heroic tilted broadsword planted slightly off-center inside the glowing ember mound
    this.drawPlantedSword(ctx);

    // Foreground ash ridge & cooled ember crust overlapping the buried blade tip
    ctx.fillStyle = PALETTE_HEX.stoneSlate;
    ctx.fillRect(HEARTH_CX - 7, HEARTH_Y - 4, 14, 2);
    ctx.fillRect(HEARTH_CX - 12, HEARTH_Y - 2, 24, 2);
    ctx.fillStyle = PALETTE_HEX.steel;
    ctx.fillRect(HEARTH_CX - 5, HEARTH_Y - 3, 3, 1);
    ctx.fillRect(HEARTH_CX + 2, HEARTH_Y - 2, 4, 1);

    // Soft dark vignette framing top and bottom
    ctx.fillStyle = 'rgba(9, 6, 14, 0.48)';
    ctx.fillRect(0, 0, GAME_W, 18);
    ctx.fillRect(0, GAME_H - 22, GAME_W, 22);

    return canvas;
  }

  private drawBrokenWall(
    ctx: CanvasRenderingContext2D,
    startX: number,
    width: number,
    baseTop: number,
    side: 'left' | 'right'
  ): void {
    for (let lx = 0; lx < width; lx += 4) {
      const t = side === 'left' ? 1 - lx / width : lx / width;
      const topY = Math.round(baseTop + (1 - t) * 44) + ((lx * 7) % 5);
      const x = startX + lx;
      ctx.fillStyle = PALETTE_HEX.ink;
      ctx.fillRect(x, topY - 2, 4, 134 - topY);
      ctx.fillStyle = '#181122';
      ctx.fillRect(x, topY, 4, 130 - topY);
      ctx.fillStyle = PALETTE_HEX.stoneMid;
      ctx.fillRect(x, topY, 3, 3);
    }
  }

  private drawBrokenPillar(
    ctx: CanvasRenderingContext2D,
    x: number,
    topY: number,
    w: number,
    h: number
  ): void {
    ctx.fillStyle = PALETTE_HEX.ink;
    ctx.fillRect(x - 1, topY - 1, w + 2, h + 2);
    ctx.fillStyle = PALETTE_HEX.stoneMid;
    ctx.fillRect(x, topY, w, h);
    ctx.fillStyle = PALETTE_HEX.stoneSlate;
    ctx.fillRect(x + 2, topY + 2, 4, h - 6);
    // Jagged broken crown
    ctx.fillStyle = '#09060e';
    ctx.fillRect(x + 6, topY, 5, 3);
    ctx.fillRect(x + 11, topY, 5, 5);
    ctx.fillStyle = PALETTE_HEX.stoneLight;
    ctx.fillRect(x, topY, 6, 2);
    // Base lip
    ctx.fillStyle = PALETTE_HEX.stoneSlate;
    ctx.fillRect(x - 2, topY + h - 6, w + 4, 6);
  }

  private fillCirclePixels(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number
  ): void {
    for (let dy = -r; dy <= r; dy++) {
      const span = Math.floor(Math.sqrt(r * r - dy * dy));
      ctx.fillRect(cx - span, cy + dy, span * 2, 1);
    }
  }

  private fillArch(
    ctx: CanvasRenderingContext2D,
    cx: number,
    springY: number,
    radius: number,
    baseY: number
  ): void {
    for (let dy = -radius; dy <= 0; dy++) {
      const span = Math.floor(Math.sqrt(Math.max(0, radius * radius - dy * dy)));
      ctx.fillRect(cx - span, springY + dy, span * 2, 1);
    }
    ctx.fillRect(cx - radius, springY, radius * 2, baseY - springY);
  }

  private drawPlantedSword(ctx: CanvasRenderingContext2D): void {
    const colorMap: Record<string, string> = {
      l: PALETTE_HEX.stoneLight,
      a: PALETTE_HEX.steel,
      w: PALETTE_HEX.bone,
      b: PALETTE_HEX.woodDark,
      n: PALETTE_HEX.wood,
      y: PALETTE_HEX.gold,
    };

    const pixels = new Map<string, [number, number, string]>();
    const put = (x: number, y: number, ch: string) => {
      pixels.set(`${x},${y}`, [x, y, ch]);
    };

    // Blade rising cleanly from the ash bed
    for (const [y, x0, cols] of PLANTED_BLADE_ROWS) {
      cols.forEach((ch, idx) => put(x0 + idx, y, ch));
    }

    // Perpendicular tilted crossguard (~10px wide, solid collar directly under grip & over blade)
    const guardTop: ReadonlyArray<readonly [number, number]> = [
      [160, 104],
      [161, 104],
      [162, 105],
      [163, 105],
      [164, 105],
      [165, 105],
      [163, 106],
      [164, 106],
      [165, 106],
      [166, 106],
      [167, 106],
      [168, 107],
      [169, 107],
    ];
    for (const [x, y] of guardTop) put(x, y, 'y');
    for (const [x, y] of PLANTED_GUARD_UNDERSIDE) put(x, y, 'n');

    // Leather grip continuing the right tilt cleanly (4px tall)
    const gripRows: ReadonlyArray<readonly [number, number]> = [
      [104, 164],
      [103, 165],
      [102, 165],
      [101, 166],
    ];
    for (const [y, x0] of gripRows) {
      put(x0, y, 'b');
      put(x0 + 1, y, 'n');
    }

    // Compact rounded gold pommel cap aligned with the tilted grip axis
    put(166, 100, 'y');
    put(167, 100, 'n');
    put(165, 99, 'n');
    put(166, 99, 'w');
    put(167, 99, 'y');
    put(166, 98, 'y');
    put(167, 98, 'n');

    // 1px dark ink outline around the entire sword silhouette
    ctx.fillStyle = PALETTE_HEX.ink;
    const outlineSeen = new Set<string>();
    const dirs: ReadonlyArray<readonly [number, number]> = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const [x, y] of pixels.values()) {
      for (const [dx, dy] of dirs) {
        const key = `${x + dx},${y + dy}`;
        if (!pixels.has(key) && !outlineSeen.has(key)) {
          outlineSeen.add(key);
          ctx.fillRect(x + dx, y + dy, 1, 1);
        }
      }
    }

    // Solid pixel fill over outline
    for (const [x, y, ch] of pixels.values()) {
      ctx.fillStyle = colorMap[ch];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  private initStars(): void {
    this.stars = [];
    for (let i = 0; i < 18; i++) {
      const sx = (i * 53 + 29) % GAME_W;
      const sy = 10 + ((i * 19 + 11) % 58);
      if (sx > 100 && sx < 220 && sy > 38) continue;
      this.stars.push({
        x: sx,
        y: sy,
        phase: (i * 1.9) % (Math.PI * 2),
        speed: 0.7 + (i % 3) * 0.35,
      });
    }
  }

  private initAsh(): void {
    this.ash = [];
    for (let i = 0; i < 32; i++) {
      this.ash.push({
        x: (i * 37 + 13) % GAME_W,
        y: (i * 29 + 7) % GAME_H,
        vx: -3 - (i % 3) * 1.2,
        vy: 5 + (i % 4) * 2.1,
        phase: (i * 1.1) % (Math.PI * 2),
        size: i % 5 === 0 ? 2 : 1,
        alpha: 0.25 + (i % 4) * 0.14,
      });
    }
  }

  private initSparks(): void {
    this.sparks = [];
    for (let i = 0; i < 9; i++) {
      const s = this.spawnSpark();
      s.life = Math.random() * s.maxLife;
      s.y += s.vy * s.life;
      this.sparks.push(s);
    }
  }

  private spawnSpark(): DyingSpark {
    return {
      x: HEARTH_CX + (Math.random() - 0.5) * 24,
      y: HEARTH_Y - 3,
      vx: (Math.random() - 0.5) * 6,
      vy: -(5 + Math.random() * 8),
      life: 0,
      maxLife: 1.8 + Math.random() * 2.6,
      bright: Math.random() < 0.35,
    };
  }

  public update(dt: number, reducedMotion: boolean): void {
    if (reducedMotion) return;

    for (const s of this.stars) {
      s.phase += dt * s.speed;
    }

    for (const a of this.ash) {
      a.phase += dt * 1.4;
      a.x += (a.vx + Math.sin(a.phase) * 4) * dt;
      a.y += a.vy * dt;
      if (a.y > GAME_H + 4) {
        a.y = -4;
        a.x = Math.random() * GAME_W;
      }
      if (a.x < -4) a.x = GAME_W + 4;
      if (a.x > GAME_W + 4) a.x = -4;
    }

    for (let i = 0; i < this.sparks.length; i++) {
      const s = this.sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparks[i] = this.spawnSpark();
        continue;
      }
      s.x += (s.vx + Math.sin(s.life * 2.6 + i) * 3) * dt;
      s.y += s.vy * dt;
      s.vy += dt * 1.8; // Gradually lose lift and drift slowly downward as they cool
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    elapsedTime: number,
    reducedMotion: boolean
  ): void {
    ctx.drawImage(this.staticLayer, 0, 0);

    // Faint slow-breathing stars
    for (const s of this.stars) {
      const pulse = reducedMotion ? 0.5 : Math.sin(s.phase) * 0.5 + 0.5;
      if (pulse < 0.3) continue;
      ctx.fillStyle = PALETTE_HEX.steel;
      ctx.globalAlpha = 0.16 + pulse * 0.38;
      ctx.fillRect(s.x, s.y, 1, 1);
    }
    ctx.globalAlpha = 1;

    // Dying ember pulse inside the ruined hearth (gentle fading oscillation)
    const slowFade = reducedMotion ? 0.45 : Math.sin(elapsedTime * 1.15) * 0.5 + 0.5;
    const flick = reducedMotion ? 0 : Math.sin(elapsedTime * 5.2) * 0.06;
    const heat = Math.max(0.18, Math.min(0.82, 0.28 + slowFade * 0.42 + flick));

    // Weak crimson/amber aura inside the broken archway
    ctx.fillStyle = `rgba(201, 42, 62, ${(0.1 + heat * 0.16).toFixed(2)})`;
    this.fillArch(ctx, HEARTH_CX, 98, 22, HEARTH_Y);
    ctx.fillStyle = `rgba(232, 106, 36, ${(0.07 + heat * 0.14).toFixed(2)})`;
    ctx.fillRect(HEARTH_CX - 16, HEARTH_Y - 14, 32, 14);

    // Soft animated ember rim glow catching the sword edge & crossguard underside
    for (const [y, x0, cols] of PLANTED_BLADE_ROWS) {
      if (y > 123 || y < 109) continue;
      const prox = Math.max(0, Math.min(1, (y - 108) / 15));
      const edgeX = x0 + cols.length - 1;
      const glowA = (0.14 + prox * 0.42) * heat;
      ctx.fillStyle = `rgba(232, 106, 36, ${glowA.toFixed(2)})`;
      ctx.fillRect(edgeX, y, 1, 1);
      if (prox > 0.45) {
        ctx.fillStyle = `rgba(247, 207, 79, ${((prox - 0.45) * 0.45 * heat).toFixed(2)})`;
        ctx.fillRect(edgeX, y, 1, 1);
      }
      ctx.fillStyle = `rgba(201, 42, 62, ${(0.08 + prox * 0.2 * heat).toFixed(2)})`;
      ctx.fillRect(x0, y, 1, 1);
    }
    ctx.fillStyle = `rgba(232, 106, 36, ${(0.12 + heat * 0.24).toFixed(2)})`;
    for (const [gx, gy] of PLANTED_GUARD_UNDERSIDE) {
      ctx.fillRect(gx, gy, 1, 1);
    }

    // Dim glowing coal pixels nestled in the cooled ash mound (overlapping buried blade tip)
    ctx.fillStyle = `rgba(201, 42, 62, ${(0.45 + heat * 0.45).toFixed(2)})`;
    ctx.fillRect(HEARTH_CX - 11, HEARTH_Y - 3, 22, 2);
    ctx.fillStyle = `rgba(232, 106, 36, ${(0.3 + heat * 0.55).toFixed(2)})`;
    ctx.fillRect(HEARTH_CX - 7, HEARTH_Y - 4, 5, 2);
    ctx.fillRect(HEARTH_CX + 1, HEARTH_Y - 3, 6, 1);
    ctx.fillStyle = `rgba(247, 207, 79, ${(0.15 + heat * 0.45).toFixed(2)})`;
    ctx.fillRect(HEARTH_CX - 5, HEARTH_Y - 4, 2, 1);
    ctx.fillRect(HEARTH_CX + 3, HEARTH_Y - 3, 2, 1);

    // Faint warm floor reflection spilled before the hearth
    ctx.fillStyle = `rgba(201, 42, 62, ${(0.05 + heat * 0.1).toFixed(2)})`;
    ctx.fillRect(HEARTH_CX - 28, HEARTH_Y + 4, 56, 5);
    ctx.fillStyle = `rgba(232, 106, 36, ${(0.03 + heat * 0.06).toFixed(2)})`;
    ctx.fillRect(HEARTH_CX - 18, HEARTH_Y + 9, 36, 4);

    // Subtle static ash haze along floor line
    const mistShift = reducedMotion ? 0 : Math.sin(elapsedTime * 0.35) * 14;
    ctx.fillStyle = 'rgba(158, 162, 184, 0.06)';
    ctx.fillRect(Math.round(28 + mistShift), 120, 96, 6);
    ctx.fillRect(Math.round(188 - mistShift), 116, 98, 5);

    // Rare fading ember sparks losing lift and cooling to crimson
    for (const s of this.sparks) {
      const t = s.life / s.maxLife;
      const alpha = Math.max(0, 1 - t) * 0.78;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.bright && t < 0.35 ? PALETTE_HEX.ember : PALETTE_HEX.crimson;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1);
    }

    // Slow drifting falling gray ash flakes across the scene
    for (const a of this.ash) {
      ctx.globalAlpha = a.alpha;
      ctx.fillStyle = a.size > 1 ? PALETTE_HEX.steel : PALETTE_HEX.stoneLight;
      ctx.fillRect(Math.round(a.x), Math.round(a.y), a.size, a.size);
    }
    ctx.globalAlpha = 1;

    // Scene-level dim pass so floating scores, initials, and controls read sharply
    ctx.fillStyle = 'rgba(9, 6, 14, 0.6)';
    ctx.fillRect(0, 0, GAME_W, GAME_H);
  }
}
