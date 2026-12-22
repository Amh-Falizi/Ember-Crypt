import { PALETTE_HEX } from './palette';
import { GAME_H, GAME_W } from './rules';

interface TitleStar {
  x: number;
  y: number;
  phase: number;
  speed: number;
  bright: boolean;
}

interface TitleEmber {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  gold: boolean;
  origin: 'arch' | 'left' | 'right';
}

interface MistBand {
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
  alpha: number;
}

const ARCH_CX = 160;
const ARCH_INNER_W = 54;
const ARCH_INNER_TOP = 64;
const ARCH_SPRING_Y = 92;
const ARCH_BASE_Y = 140;

const BRAZIER_POS = [
  { x: 102, y: 122 },
  { x: 218, y: 122 },
] as const;

/**
 * Hand-crafted 320x180 pixel-art crypt entrance scene for the main menu.
 * Completely independent of the gameplay arena so the title screen has its own iconic vista.
 */
export class TitleSceneRenderer {
  private staticLayer: HTMLCanvasElement;
  private stars: TitleStar[] = [];
  private embers: TitleEmber[] = [];
  private mist: MistBand[] = [];

  constructor() {
    this.staticLayer = this.buildStaticLayer();
    this.initStars();
    this.initMist();
    this.initEmbers();
  }

  private buildStaticLayer(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = GAME_W;
    canvas.height = GAME_H;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;

    // 1. Banded twilight night sky with ordered pixel dithering between strips
    const skyBands: Array<{ y: number; h: number; color: string }> = [
      { y: 0, h: 28, color: PALETTE_HEX.ink },
      { y: 28, h: 30, color: '#140d20' },
      { y: 58, h: 30, color: PALETTE_HEX.cryptDark },
      { y: 88, h: 28, color: '#241a33' },
      { y: 116, h: 24, color: PALETTE_HEX.stoneMid },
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

    // Subtle distant crescent moon nestled upper-right
    ctx.fillStyle = 'rgba(244, 238, 220, 0.04)';
    this.fillCirclePixels(ctx, 258, 28, 17);
    ctx.fillStyle = 'rgba(244, 238, 220, 0.07)';
    this.fillCirclePixels(ctx, 258, 28, 13);
    ctx.fillStyle = PALETTE_HEX.bone;
    this.fillCirclePixels(ctx, 258, 28, 9);
    ctx.fillStyle = PALETTE_HEX.ink;
    this.fillCirclePixels(ctx, 262, 25, 8);

    // 2. Distant jagged mountain ridge & crypt spires
    ctx.fillStyle = '#181026';
    for (let x = 0; x < GAME_W; x += 4) {
      const ridge =
        86 +
        Math.round(Math.sin(x * 0.045) * 14) +
        Math.round(Math.cos(x * 0.11 + 1.2) * 8);
      ctx.fillRect(x, ridge, 4, GAME_H - ridge);
    }
    // Weathered spires on the far horizon
    this.drawSpire(ctx, 42, 42, 10, 58, '#1b122b');
    this.drawSpire(ctx, 64, 58, 7, 42, '#1e1430');
    this.drawSpire(ctx, 274, 48, 9, 54, '#1b122b');
    this.drawSpire(ctx, 294, 62, 6, 40, '#1e1430');

    // 3. Framing rocky cliff walls rising up both sides of the crypt
    this.drawCliffMass(ctx, 0, 104, 'left');
    this.drawCliffMass(ctx, 216, 104, 'right');

    // 4. Outer crypt stonework facade housing the central archway
    const facadeLeft = 92;
    const facadeTop = 44;
    const facadeW = 136;
    const facadeH = 98;

    // Stepped gabled crown above the entrance
    ctx.fillStyle = PALETTE_HEX.ink;
    ctx.fillRect(facadeLeft + 10, facadeTop - 8, facadeW - 20, 10);
    ctx.fillRect(facadeLeft + 26, facadeTop - 16, facadeW - 52, 10);
    ctx.fillRect(facadeLeft - 2, facadeTop - 2, facadeW + 4, facadeH + 4);

    ctx.fillStyle = PALETTE_HEX.cryptDark;
    ctx.fillRect(facadeLeft, facadeTop, facadeW, facadeH);
    ctx.fillRect(facadeLeft + 12, facadeTop - 6, facadeW - 24, 8);
    ctx.fillRect(facadeLeft + 28, facadeTop - 14, facadeW - 56, 8);

    // Dressed stone masonry courses across the facade
    for (let row = 0; row < 12; row++) {
      const y = facadeTop + row * 8;
      const offset = row % 2 === 0 ? 0 : 8;
      for (let bx = facadeLeft - 8 + offset; bx < facadeLeft + facadeW; bx += 16) {
        const x0 = Math.max(facadeLeft, bx);
        const x1 = Math.min(facadeLeft + facadeW, bx + 15);
        if (x1 <= x0) continue;
        const hash = (row * 31 + bx * 17) & 7;
        ctx.fillStyle =
          hash < 2
            ? PALETTE_HEX.stoneMid
            : hash < 6
              ? '#362948'
              : PALETTE_HEX.stoneSlate;
        ctx.fillRect(x0 + 1, y + 1, Math.max(1, x1 - x0 - 1), 6);
        // Top highlight edge
        ctx.fillStyle = PALETTE_HEX.stoneLight;
        ctx.fillRect(x0 + 1, y + 1, Math.max(1, x1 - x0 - 2), 1);
      }
    }

    // Carved flanking pilasters
    this.drawPilaster(ctx, 108, 42, 16, 100);
    this.drawPilaster(ctx, 196, 42, 16, 100);

    // Top cornice & bevel highlight
    ctx.fillStyle = PALETTE_HEX.ink;
    ctx.fillRect(facadeLeft - 4, facadeTop - 2, facadeW + 8, 2);
    ctx.fillStyle = PALETTE_HEX.stoneSlate;
    ctx.fillRect(facadeLeft - 2, facadeTop, facadeW + 4, 5);
    ctx.fillStyle = PALETTE_HEX.stoneLight;
    ctx.fillRect(facadeLeft - 2, facadeTop, facadeW + 4, 1);

    // Ornamental keystone crest at peak of gable (sword cross)
    ctx.fillStyle = PALETTE_HEX.ink;
    ctx.fillRect(149, 25, 22, 16);
    ctx.fillStyle = PALETTE_HEX.stoneSlate;
    ctx.fillRect(150, 26, 20, 14);
    ctx.fillStyle = PALETTE_HEX.stoneLight;
    ctx.fillRect(151, 26, 18, 1);
    ctx.fillStyle = PALETTE_HEX.cryptDark;
    ctx.fillRect(152, 27, 16, 12);

    const crestColors: Record<string, string> = {
      k: PALETTE_HEX.ink,
      b: PALETTE_HEX.woodDark,
      n: PALETTE_HEX.wood,
      r: PALETTE_HEX.crimson,
      y: PALETTE_HEX.gold,
      w: PALETTE_HEX.bone,
      a: PALETTE_HEX.steel,
      l: PALETTE_HEX.stoneLight,
    };
    const crestArt: readonly string[] = [
      '.....yy.....',
      '....nyyn....',
      '.....nb.....',
      '.y...nb...y.',
      '.yyyyrryyyy.',
      '...nnwann...',
      '....kwak....',
      '....kwak....',
      '....kwak....',
      '....klak....',
      '.....wa.....',
    ];
    for (let cy = 0; cy < crestArt.length; cy++) {
      const row = crestArt[cy];
      for (let cx = 0; cx < row.length; cx++) {
        const ch = row[cx];
        const col = crestColors[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(154 + cx, 28 + cy, 1, 1);
      }
    }

    // 5. Recessed stone archway ring around dark portal
    const halfInner = ARCH_INNER_W / 2;
    ctx.fillStyle = PALETTE_HEX.ink;
    this.fillArch(ctx, ARCH_CX, ARCH_SPRING_Y, halfInner + 8, ARCH_BASE_Y + 2);
    ctx.fillStyle = PALETTE_HEX.stoneSlate;
    this.fillArch(ctx, ARCH_CX, ARCH_SPRING_Y, halfInner + 6, ARCH_BASE_Y);
    // Bevel highlight segments along the arch voussoirs
    ctx.fillStyle = PALETTE_HEX.stoneLight;
    for (let deg = 180; deg <= 360; deg += 18) {
      const rad = (deg * Math.PI) / 180;
      const vx = Math.round(ARCH_CX + Math.cos(rad) * (halfInner + 4));
      const vy = Math.round(ARCH_SPRING_Y + Math.sin(rad) * (halfInner + 4));
      ctx.fillRect(vx - 1, vy - 1, 2, 2);
    }

    // Hollow dark interior portal
    ctx.fillStyle = PALETTE_HEX.ink;
    this.fillArch(ctx, ARCH_CX, ARCH_SPRING_Y, halfInner, ARCH_BASE_Y);

    // Hanging iron portcullis teeth near top of archway
    ctx.fillStyle = PALETTE_HEX.stoneMid;
    for (let bx = ARCH_CX - 20; bx <= ARCH_CX + 20; bx += 8) {
      const dx = bx - ARCH_CX;
      const topY = ARCH_SPRING_Y - Math.round(Math.sqrt(Math.max(0, halfInner * halfInner - dx * dx)));
      ctx.fillRect(bx, topY, 2, 16);
      ctx.fillStyle = PALETTE_HEX.steel;
      ctx.fillRect(bx, topY + 14, 2, 2);
      ctx.fillStyle = PALETTE_HEX.stoneMid;
    }
    ctx.fillRect(ARCH_CX - 23, ARCH_INNER_TOP + 12, 46, 2);

    // 6. Stepped descending staircase & foreground flagstone landing
    for (let step = 0; step < 5; step++) {
      const sy = 140 + step * 4;
      const sw = 60 + step * 16;
      const sx = ARCH_CX - sw / 2;
      ctx.fillStyle = PALETTE_HEX.ink;
      ctx.fillRect(sx - 1, sy, sw + 2, 5);
      ctx.fillStyle = step % 2 === 0 ? PALETTE_HEX.stoneMid : '#352846';
      ctx.fillRect(sx, sy + 1, sw, 3);
      ctx.fillStyle = PALETTE_HEX.stoneSlate;
      ctx.fillRect(sx + 1, sy + 1, sw - 2, 1);
    }

    // Ground courtyard flagstones spanning full bottom width
    ctx.fillStyle = PALETTE_HEX.ink;
    ctx.fillRect(0, 140, GAME_W, 40);
    for (let gy = 140; gy < GAME_H; gy += 10) {
      const row = (gy - 140) / 10;
      const offset = row % 2 === 0 ? 0 : 12;
      for (let gx = -12 + offset; gx < GAME_W; gx += 24) {
        const hash = (row * 19 + gx * 7) & 7;
        ctx.fillStyle =
          hash < 2
            ? PALETTE_HEX.cryptDark
            : hash < 5
              ? PALETTE_HEX.stoneMid
              : '#362948';
        ctx.fillRect(gx + 1, gy + 1, 22, 8);
        ctx.fillStyle = PALETTE_HEX.stoneSlate;
        ctx.fillRect(gx + 2, gy + 1, 20, 1);
      }
    }
    // Re-draw clean central stair apron on top of flagstones
    for (let step = 0; step < 4; step++) {
      const sy = 140 + step * 5;
      const sw = 64 + step * 14;
      const sx = ARCH_CX - sw / 2;
      ctx.fillStyle = PALETTE_HEX.ink;
      ctx.fillRect(sx - 1, sy, sw + 2, 5);
      ctx.fillStyle = PALETTE_HEX.stoneMid;
      ctx.fillRect(sx, sy + 1, sw, 4);
      ctx.fillStyle = PALETTE_HEX.stoneSlate;
      ctx.fillRect(sx + 1, sy + 1, sw - 2, 1);
      ctx.fillStyle = PALETTE_HEX.stoneLight;
      ctx.fillRect(sx + 4, sy + 1, sw - 8, 1);
    }

    // Subtle moss tufts in outer flagstone seams
    const mossSpots = [
      [14, 146],
      [34, 158],
      [62, 148],
      [88, 168],
      [230, 166],
      [256, 149],
      [286, 160],
      [304, 144],
    ];
    for (const [mx, my] of mossSpots) {
      ctx.fillStyle = PALETTE_HEX.slimeDark;
      ctx.fillRect(mx, my, 4, 2);
      ctx.fillRect(mx + 1, my - 1, 2, 1);
      ctx.fillStyle = PALETTE_HEX.slime;
      ctx.fillRect(mx + 1, my - 1, 1, 1);
    }

    // 7. Twin carved stone brazier pedestals flanking the staircase
    for (const b of BRAZIER_POS) {
      this.drawBrazierPedestal(ctx, b.x, b.y);
    }

    // 8. Soft dark edge vignette so logo & controls stay readable
    ctx.fillStyle = 'rgba(13, 8, 20, 0.36)';
    ctx.fillRect(0, 0, GAME_W, 12);
    ctx.fillRect(0, GAME_H - 18, GAME_W, 18);

    return canvas;
  }

  private drawSpire(
    ctx: CanvasRenderingContext2D,
    x: number,
    topY: number,
    baseW: number,
    h: number,
    color: string
  ): void {
    ctx.fillStyle = color;
    for (let dy = 0; dy < h; dy += 2) {
      const w = Math.max(2, Math.round((dy / h) * baseW));
      ctx.fillRect(x - Math.floor(w / 2), topY + dy, w, 2);
    }
    ctx.fillStyle = PALETTE_HEX.stoneMid;
    ctx.fillRect(x, topY + 2, 1, Math.floor(h * 0.5));
  }

  private drawCliffMass(
    ctx: CanvasRenderingContext2D,
    startX: number,
    width: number,
    side: 'left' | 'right'
  ): void {
    for (let lx = 0; lx < width; lx += 4) {
      const t = side === 'left' ? 1 - lx / width : lx / width;
      const topY =
        Math.round(98 - t * 66) + Math.round(Math.sin((startX + lx) * 0.17) * 6);
      const x = startX + lx;
      ctx.fillStyle = PALETTE_HEX.ink;
      ctx.fillRect(x, topY - 2, 4, GAME_H - topY + 2);
      ctx.fillStyle = PALETTE_HEX.cryptDark;
      ctx.fillRect(x, topY, 4, 142 - topY);
      ctx.fillStyle = PALETTE_HEX.stoneMid;
      ctx.fillRect(x, topY + 2, 3, 6);
      ctx.fillStyle = PALETTE_HEX.stoneSlate;
      ctx.fillRect(x, topY, 3, 2);
    }
    // Deep diagonal crag streaks
    ctx.fillStyle = PALETTE_HEX.ink;
    for (let i = 0; i < 6; i++) {
      const cx = startX + (side === 'left' ? 10 + i * 14 : 18 + i * 14);
      const cy = 78 + (i % 3) * 18;
      ctx.fillRect(cx, cy, 2, 22);
    }
  }

  private drawPilaster(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number
  ): void {
    ctx.fillStyle = PALETTE_HEX.ink;
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = PALETTE_HEX.stoneSlate;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = PALETTE_HEX.stoneMid;
    ctx.fillRect(x + 3, y + 6, w - 6, h - 12);
    ctx.fillStyle = PALETTE_HEX.stoneLight;
    ctx.fillRect(x, y, w, 3);
    ctx.fillRect(x + 1, y + 4, 2, h - 8);
    // Base cap
    ctx.fillStyle = PALETTE_HEX.stoneSlate;
    ctx.fillRect(x - 2, y + h - 8, w + 4, 8);
    ctx.fillStyle = PALETTE_HEX.stoneLight;
    ctx.fillRect(x - 2, y + h - 8, w + 4, 2);
  }

  private drawBrazierPedestal(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
    // Contact shadow
    ctx.fillStyle = 'rgba(13, 8, 20, 0.55)';
    ctx.fillRect(cx - 10, cy + 19, 20, 4);
    // Iron bowl
    ctx.fillStyle = PALETTE_HEX.ink;
    ctx.fillRect(cx - 9, cy - 2, 18, 8);
    ctx.fillStyle = PALETTE_HEX.stoneSlate;
    ctx.fillRect(cx - 8, cy - 1, 16, 5);
    ctx.fillStyle = PALETTE_HEX.stoneLight;
    ctx.fillRect(cx - 8, cy - 1, 16, 1);
    // Glowing coal bed
    ctx.fillStyle = PALETTE_HEX.crimson;
    ctx.fillRect(cx - 6, cy - 2, 12, 2);
    ctx.fillStyle = PALETTE_HEX.ember;
    ctx.fillRect(cx - 4, cy - 2, 8, 1);
    // Carved pillar base
    ctx.fillStyle = PALETTE_HEX.ink;
    ctx.fillRect(cx - 6, cy + 5, 12, 15);
    ctx.fillStyle = PALETTE_HEX.stoneMid;
    ctx.fillRect(cx - 5, cy + 6, 10, 13);
    ctx.fillStyle = PALETTE_HEX.stoneSlate;
    ctx.fillRect(cx - 4, cy + 6, 3, 12);
    ctx.fillStyle = PALETTE_HEX.stoneSlate;
    ctx.fillRect(cx - 8, cy + 16, 16, 4);
    ctx.fillStyle = PALETTE_HEX.stoneLight;
    ctx.fillRect(cx - 8, cy + 16, 16, 1);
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

  private initStars(): void {
    this.stars = [];
    for (let i = 0; i < 34; i++) {
      const sx = (i * 47 + 19) % GAME_W;
      const sy = 8 + ((i * 23 + 7) % 62);
      // Avoid crowding directly inside the doorway facade
      if (sx > 90 && sx < 230 && sy > 36) continue;
      this.stars.push({
        x: sx,
        y: sy,
        phase: (i * 1.37) % (Math.PI * 2),
        speed: 1.4 + (i % 4) * 0.55,
        bright: i % 5 === 0,
      });
    }
  }

  private initMist(): void {
    this.mist = [
      { x: 10, y: 98, w: 68, h: 6, speed: 5, alpha: 0.1 },
      { x: 196, y: 86, w: 76, h: 5, speed: -4, alpha: 0.08 },
      { x: 64, y: 126, w: 54, h: 4, speed: 6.5, alpha: 0.09 },
      { x: 228, y: 118, w: 62, h: 5, speed: -5.5, alpha: 0.1 },
    ];
  }

  private initEmbers(): void {
    this.embers = [];
    for (let i = 0; i < 24; i++) {
      const origin: 'arch' | 'left' | 'right' =
        i < 12 ? 'arch' : i < 18 ? 'left' : 'right';
      const e = this.spawnEmber(origin);
      e.life = Math.random() * e.maxLife;
      e.y -= e.life * Math.abs(e.vy);
      this.embers.push(e);
    }
  }

  private spawnEmber(origin: 'arch' | 'left' | 'right'): TitleEmber {
    const cx =
      origin === 'arch'
        ? ARCH_CX + (Math.random() - 0.5) * 40
        : origin === 'left'
          ? BRAZIER_POS[0].x + (Math.random() - 0.5) * 10
          : BRAZIER_POS[1].x + (Math.random() - 0.5) * 10;
    const cy =
      origin === 'arch'
        ? 132 - Math.random() * 24
        : BRAZIER_POS[0].y - 6;
    const maxLife = 1.6 + Math.random() * 2.2;
    return {
      x: cx,
      y: cy,
      vx: (Math.random() - 0.5) * 9,
      vy: -(11 + Math.random() * 14),
      life: 0,
      maxLife,
      size: Math.random() < 0.35 ? 2 : 1,
      gold: Math.random() < 0.55,
      origin,
    };
  }

  public update(dt: number, reducedMotion: boolean): void {
    if (reducedMotion) return;

    for (const s of this.stars) {
      s.phase += dt * s.speed;
    }

    for (const m of this.mist) {
      m.x += m.speed * dt;
      if (m.speed > 0 && m.x > GAME_W + 20) m.x = -m.w - 16;
      if (m.speed < 0 && m.x + m.w < -20) m.x = GAME_W + 16;
    }

    for (let i = 0; i < this.embers.length; i++) {
      const e = this.embers[i];
      e.life += dt;
      if (e.life >= e.maxLife) {
        this.embers[i] = this.spawnEmber(e.origin);
        continue;
      }
      e.x += (e.vx + Math.sin(e.life * 3.5 + i) * 5) * dt;
      e.y += e.vy * dt;
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    elapsedTime: number,
    reducedMotion: boolean
  ): void {
    ctx.drawImage(this.staticLayer, 0, 0);

    // Twinkling pixel stars
    for (const s of this.stars) {
      const pulse = reducedMotion ? 0.65 : Math.sin(s.phase) * 0.5 + 0.5;
      if (pulse < 0.25) continue;
      ctx.fillStyle =
        s.bright && pulse > 0.72 ? PALETTE_HEX.bone : PALETTE_HEX.steel;
      ctx.globalAlpha = 0.25 + pulse * 0.65;
      ctx.fillRect(s.x, s.y, s.bright && pulse > 0.85 ? 2 : 1, 1);
    }
    ctx.globalAlpha = 1;

    // Breathing ember hearth glow deep inside the crypt archway
    const breath = reducedMotion ? 0.55 : Math.sin(elapsedTime * 2.1) * 0.5 + 0.5;
    const flick = reducedMotion ? 0 : Math.sin(elapsedTime * 9.5) * 0.08;
    const intensity = Math.max(0.25, Math.min(1, 0.55 + breath * 0.35 + flick));

    ctx.fillStyle = `rgba(201, 42, 62, ${(0.18 + intensity * 0.24).toFixed(2)})`;
    this.fillArch(ctx, ARCH_CX, ARCH_SPRING_Y + 4, 24, ARCH_BASE_Y);
    ctx.fillStyle = `rgba(232, 106, 36, ${(0.16 + intensity * 0.26).toFixed(2)})`;
    this.fillArch(ctx, ARCH_CX, ARCH_SPRING_Y + 14, 18, ARCH_BASE_Y);
    ctx.fillStyle = `rgba(247, 207, 79, ${(0.14 + intensity * 0.22).toFixed(2)})`;
    ctx.fillRect(ARCH_CX - 11, 122, 22, 18);
    ctx.fillRect(ARCH_CX - 16, 130, 32, 10);

    // Warm spilled firelight onto the top staircase steps
    ctx.fillStyle = `rgba(232, 106, 36, ${(0.12 + intensity * 0.14).toFixed(2)})`;
    ctx.fillRect(ARCH_CX - 28, 140, 56, 5);
    ctx.fillStyle = `rgba(232, 106, 36, ${(0.06 + intensity * 0.08).toFixed(2)})`;
    ctx.fillRect(ARCH_CX - 36, 145, 72, 5);

    // Subtle firelight glint on the sword-cross keystone crest
    ctx.fillStyle = `rgba(232, 106, 36, ${(0.04 + intensity * 0.08).toFixed(2)})`;
    ctx.fillRect(153, 28, 14, 10);
    if (!reducedMotion && intensity > 0.65) {
      ctx.fillStyle = PALETTE_HEX.ember;
      ctx.fillRect(159, 32, 2, 1);
    }
    if (!reducedMotion && intensity > 0.78) {
      ctx.fillStyle = PALETTE_HEX.gold;
      ctx.fillRect(159, 28, 1, 1);
      ctx.fillStyle = PALETTE_HEX.bone;
      ctx.fillRect(159, 35, 1, 1);
    }

    // Subtle drifting horizon mist behind the foreground landing
    for (const m of this.mist) {
      ctx.fillStyle = `rgba(158, 162, 184, ${m.alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(m.x), m.y, m.w, m.h);
      ctx.fillRect(Math.round(m.x) + 8, m.y - 2, m.w - 16, 2);
    }

    // Twin flickering stone brazier flames & stepped firelight halos
    for (let i = 0; i < BRAZIER_POS.length; i++) {
      const b = BRAZIER_POS[i];
      const f = reducedMotion ? 0 : Math.floor(elapsedTime * 10 + i * 2) % 3;
      const sway = reducedMotion ? 0 : Math.round(Math.sin(elapsedTime * 12 + i * 3) * 1);

      // Concentric pixel-stepped glow halo
      const haloOuter = 20 + (reducedMotion ? 0 : Math.round(Math.sin(elapsedTime * 7 + i) * 2));
      ctx.fillStyle = 'rgba(232, 106, 36, 0.07)';
      this.fillCirclePixels(ctx, b.x, b.y - 8, haloOuter);
      ctx.fillStyle = 'rgba(232, 106, 36, 0.11)';
      this.fillCirclePixels(ctx, b.x, b.y - 8, Math.round(haloOuter * 0.72));
      ctx.fillStyle = 'rgba(247, 207, 79, 0.12)';
      this.fillCirclePixels(ctx, b.x, b.y - 8, 10);

      // Outer crimson/orange flame tongue
      ctx.fillStyle = PALETTE_HEX.crimson;
      ctx.fillRect(b.x - 6, b.y - 7, 12, 6);
      ctx.fillRect(b.x - 5 + sway, b.y - 12 - (f === 1 ? 2 : 0), 10, 6);
      ctx.fillStyle = PALETTE_HEX.ember;
      ctx.fillRect(b.x - 5, b.y - 6, 10, 5);
      ctx.fillRect(b.x - 3 + sway, b.y - 13 - f, 6, 8);
      ctx.fillRect(b.x - 1 + sway, b.y - 16 - (f === 2 ? 2 : 0), 2, 4);
      // Bright yellow-white core
      ctx.fillStyle = PALETTE_HEX.gold;
      ctx.fillRect(b.x - 3, b.y - 5, 6, 4);
      ctx.fillRect(b.x - 2 + sway, b.y - 9, 4, 4);
      ctx.fillStyle = PALETTE_HEX.bone;
      ctx.fillRect(b.x - 1, b.y - 4, 2, 2);
    }

    // Rising ember sparks drifting up from doorway & braziers
    for (const e of this.embers) {
      const t = e.life / e.maxLife;
      const alpha = t < 0.2 ? t * 4 : Math.max(0, 1 - (t - 0.2) / 0.8);
      ctx.globalAlpha = alpha * 0.9;
      ctx.fillStyle = e.gold ? PALETTE_HEX.gold : PALETTE_HEX.ember;
      ctx.fillRect(Math.round(e.x), Math.round(e.y), e.size, e.size);
    }
    ctx.globalAlpha = 1;
  }
}
