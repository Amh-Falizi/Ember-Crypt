import { PALETTE_HEX } from './palette';
import type { BossKind, EnemyKind } from './rules';
import type { SpriteVariant } from './sprites';

/**
 * Enemy and boss art, built from shaded shapes. Each part is stamped with a dark outline, so
 * later parts read as standing in front of earlier ones.
 */

/** Only the ram uses the second wind-up and attack pictures. */
export type FoePose = 'idle0' | 'idle1' | 'windup' | 'windup1' | 'attack' | 'attack1' | 'recover';
export type FoeLook = Exclude<EnemyKind, 'boss'> | BossKind;

type Point = readonly [number, number];
/** Five shades of one colour, dark to bright. */
type Ramp = readonly string[];
type Cells = (string | null)[][];

export const INK = '#0d0814';

/** Frame sizes, with a margin so raised arms and crowns are not cut off. */
export const FOE_FRAME = { size: 40, left: 4, top: 6, feet: 28 } as const;
export const BOSS_FRAME = { size: 76, left: 6, top: 14, feet: 69 } as const;

function mix(hex: string, other: string, amount: number): string {
  const part = (i: number) => {
    const a = parseInt(hex.slice(i, i + 2), 16);
    const b = parseInt(other.slice(i, i + 2), 16);
    return Math.round(a + (b - a) * amount)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${part(1)}${part(3)}${part(5)}`;
}

export const ramp = (base: string, light = '#fff3dc'): Ramp => [
  mix(base, '#140a24', 0.62),
  mix(base, '#1c0f30', 0.34),
  base,
  mix(base, light, 0.28),
  mix(base, light, 0.62),
];

export const BONE = ramp('#d8cdb8', '#ffffff');
export const STEEL = ramp('#7e85a3', '#ffffff');
export const GOLD = ramp('#d99a34', '#fff2a8');
export const WOOD = ramp('#7d4a2c');
export const LAVA = { deep: '#c9341c', hot: '#ff7a24', bright: '#ffd75a' };

export class FoePainter {
  readonly cells: Cells;
  private layer: Cells;

  constructor(
    readonly size: number,
    private readonly left: number,
    private readonly top: number
  ) {
    this.cells = this.blank();
    this.layer = this.blank();
  }

  private blank(): Cells {
    return Array.from({ length: this.size }, () => Array<string | null>(this.size).fill(null));
  }

  /** Draws one part and stamps it, outlined unless told otherwise. */
  part(draw: () => void, outline: string | null = INK): void {
    this.layer = this.blank();
    draw();
    const { layer, size } = this;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const c = layer[y][x];
        if (c) this.cells[y][x] = c;
        else if (
          outline &&
          (layer[y - 1]?.[x] || layer[y + 1]?.[x] || layer[y][x - 1] || layer[y][x + 1])
        ) {
          this.cells[y][x] = outline;
        }
      }
    }
  }

  px(x: number, y: number, color: string, w = 1, h = 1): void {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const cx = Math.round(x) + i + this.left;
        const cy = Math.round(y) + j + this.top;
        if (cx >= 0 && cy >= 0 && cx < this.size && cy < this.size) this.layer[cy][cx] = color;
      }
    }
  }

  /** A shaded ball, lit from the upper left. `floor` cuts it off flat. */
  ball(cx: number, cy: number, rx: number, ry: number, shades: Ramp, floor = Infinity): void {
    for (let y = Math.floor(cy - ry); y <= Math.min(floor, Math.ceil(cy + ry)); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.35);
        const ny = (y - cy) / (ry + 0.35);
        const rest = 1 - nx * nx - ny * ny;
        if (rest < 0) continue;
        const lit = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(rest);
        this.px(x, y, shades[lit > 0.93 ? 4 : lit > 0.72 ? 3 : lit > 0.32 ? 2 : lit > -0.08 ? 1 : 0]);
      }
    }
  }

  /** A shaded shape with straight edges, rounded like a cylinder. */
  poly(points: readonly Point[], shades: Ramp): void {
    const ys = points.map((p) => p[1]);
    for (let y = Math.round(Math.min(...ys)); y <= Math.round(Math.max(...ys)); y++) {
      const hits: number[] = [];
      const sy = Math.max(Math.min(...ys) + 0.01, Math.min(Math.max(...ys) - 0.01, y));
      points.forEach((a, i) => {
        const b = points[(i + 1) % points.length];
        if (a[1] > sy !== b[1] > sy) hits.push(a[0] + ((sy - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      });
      hits.sort((a, b) => a - b);
      for (let i = 0; i + 1 < hits.length; i += 2) {
        const from = Math.round(hits[i]);
        const to = Math.round(hits[i + 1]);
        for (let x = from; x <= to; x++) {
          const t = (x - from + 0.5) / (to - from + 1);
          this.px(x, y, shades[t < 0.14 ? 3 : t < 0.58 ? 2 : t < 0.84 ? 1 : 0]);
        }
      }
    }
  }

  /** A stone or metal block with a lit top and left edge. */
  box(x: number, y: number, w: number, h: number, shades: Ramp): void {
    this.px(x, y, shades[2], w, h);
    this.px(x + w - 2, y, shades[1], 2, h);
    this.px(x, y + h - 1, shades[1], w, 1);
    this.px(x, y, shades[3], w - 1, 1);
    this.px(x, y, shades[3], 1, h - 1);
    this.px(x, y, shades[4], 2, 1);
    this.px(x + w - 1, y + h - 1, shades[0]);
  }

  line(points: readonly Point[], color: string, width = 1): void {
    for (let i = 0; i + 1 < points.length; i++) {
      const [ax, ay] = points[i];
      const [bx, by] = points[i + 1];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 1.5));
      for (let s = 0; s <= steps; s++) {
        const o = (width - 1) / 2;
        this.px(ax + ((bx - ax) * s) / steps - o, ay + ((by - ay) * s) / steps - o, color, width, width);
      }
    }
  }

  /** A limb or horn: thick at the start, thin at the end, lit on the upper left. */
  limb(points: readonly Point[], from: number, to: number, shades: Ramp): void {
    const total = points.length - 1;
    for (const [grow, shade, off] of [[0, 1, 0], [-1.4, 2, -0.4], [-2.6, 3, -0.9]] as const) {
      for (let i = 0; i < total; i++) {
        for (let s = 0; s <= 12; s++) {
          const t = (i + s / 12) / total;
          const r = (from + (to - from) * t + grow) / 2;
          if (r < 0.4 && grow < 0) continue;
          const x = points[i][0] + ((points[i + 1][0] - points[i][0]) * s) / 12 + off;
          const y = points[i][1] + ((points[i + 1][1] - points[i][1]) * s) / 12 + off;
          for (let yy = Math.floor(y - r); yy <= Math.ceil(y + r); yy++) {
            for (let xx = Math.floor(x - r); xx <= Math.ceil(x + r); xx++) {
              if ((xx - x) ** 2 + (yy - y) ** 2 <= r * r + 0.3) this.px(xx, yy, shades[shade]);
            }
          }
        }
      }
    }
  }

  /** Letters to colours. `mirror` treats the rows as the left half of a face. */
  map(x: number, y: number, rows: readonly string[], colors: Record<string, string>, mirror = false): void {
    rows.forEach((row, j) => {
      [...(mirror ? row + [...row].reverse().join('') : row)].forEach((ch, i) => {
        if (colors[ch]) this.px(x + i, y + j, colors[ch]);
      });
    });
  }
}

const flame = (p: FoePainter, x: number, y: number, h: number, lean = 0): void => {
  p.part(() => {
    p.limb([[x, y], [x + lean * 0.4, y - h * 0.5], [x + lean, y - h]], h * 0.62, 1, [LAVA.deep, LAVA.deep, LAVA.hot, LAVA.hot, LAVA.bright]);
    p.limb([[x, y], [x + lean * 0.5, y - h * 0.55]], h * 0.32, 1, [LAVA.bright, LAVA.bright, LAVA.bright, '#fff3c4', '#fff3c4']);
  }, null);
};

type Drawer = (p: FoePainter, pose: FoePose) => void;

// ============================================================
// ENEMIES: drawn in a 32x32 area, centred on x 16, standing on row 22
// ============================================================
function drawSlime(p: FoePainter, pose: FoePose, base: string, size: number, explosive: boolean): void {
  const shades = ramp(base, '#fbffd8');
  const tall = pose === 'windup' || pose === 'attack';
  const rx = size * (tall ? 0.8 : pose === 'idle1' ? 1.12 : 1);
  const ry = size * (tall ? 1.15 : pose === 'idle1' ? 0.72 : 0.88);
  const cy = 22 - ry * 0.72;
  const big = size > 6;
  p.part(() => {
    p.ball(16, cy, rx, ry, shades, 22);
    // Drips along the ground
    p.px(16 - rx, 22, shades[1], 2);
    p.px(15 + rx, 22, shades[0], 2);
    if (big && !explosive) {
      // A swallowed bone and bubbles
      p.line([[18, cy + 3], [22, cy + 1]], shades[4]);
      p.px(18, cy + 4, shades[4]);
      p.px(22, cy, shades[4]);
      p.px(10, cy + 3, shades[3], 2, 2);
      p.px(21, cy - 4, shades[3]);
    }
    if (explosive) {
      p.line([[9, cy + 4], [12, cy + 2], [13, cy + 5]], LAVA.bright);
      p.line([[23, cy + 5], [20, cy + 3], [21, cy]], LAVA.bright);
      p.line([[16, cy - ry + 2], [17, cy - ry + 4], [15, cy - ry + 5]], '#fff3c4');
    }
    // Wet shine
    p.px(16 - rx * 0.55, cy - ry * 0.55, '#ffffff', big ? 3 : 1);
    p.px(16 - rx * 0.7, cy - ry * 0.4, '#ffffff', 1, big ? 2 : 1);
    const ex = big ? 4 : 2;
    const eh = big ? 4 : 2;
    const ew = big ? 2 : 1;
    p.px(16 - ex, cy - 1, INK, ew, eh);
    p.px(17 + ex - ew, cy - 1, INK, ew, eh);
    if (big) {
      p.px(16 - ex, cy - 1, '#ffffff');
      p.px(17 + ex - ew, cy - 1, '#ffffff');
      if (explosive) {
        p.line([[10, cy - 3], [13, cy - 2]], INK);
        p.line([[22, cy - 3], [19, cy - 2]], INK);
        p.map(14, cy + 3, ['k.k.k', '.k.k.'], { k: INK });
      } else p.px(15, cy + 3, INK, 3, tall ? 2 : 1);
    }
  });
  if (explosive) flame(p, 16, cy - ry, tall ? 7 : 4, pose === 'idle1' ? 1 : -1);
}

const SKULL = [
  '...bbbb',
  '.bBBBbb',
  '.BBbbbb',
  'bBbbbbb',
  'bkkkbbb',
  'bkekkba',
  'bkkkbak',
  'abbbbak',
  '.abbbbb',
  '..bkbkb',
  '..abaab',
];
const skull = (eye: string): Record<string, string> => ({ B: BONE[4], b: BONE[3], a: BONE[1], k: INK, e: eye });

function drawBone(p: FoePainter, x: number, y: number, dx: number, dy: number): void {
  p.part(() => {
    p.line([[x, y], [x + dx, y + dy]], BONE[3], 2);
    for (const [ex, ey] of [[x, y], [x + dx, y + dy]]) {
      p.px(ex - 1, ey - 1, BONE[4], 2, 2);
      p.px(ex + 1, ey, BONE[2], 1, 2);
    }
  });
}

const drawSkeleton: Drawer = (p, pose) => {
  const dy = pose === 'idle1' ? 1 : 0;
  // Legs
  p.part(() => {
    for (const x of [12, 18]) {
      p.px(x, 18, BONE[3], 2, 4);
      p.px(x, 20, BONE[1], 2);
      p.px(x - 1, 22, BONE[2], 3);
    }
  });
  // Ribs over a dark chest, torn cloth at the hips
  p.part(() => {
    p.px(12, 13 + dy, '#231532', 8, 6);
    for (const y of [13, 15]) p.map(11, y + dy, ['bbbbb'], skull(''), true);
    p.map(12, 14 + dy, ['...a'], skull(''), true);
    p.map(12, 16 + dy, ['...a', '..bb'], skull(''), true);
    p.poly([[11, 17 + dy], [21, 17 + dy], [22, 20 + dy], [18, 19 + dy], [15, 21 + dy], [13, 19 + dy], [10, 20 + dy]], ramp('#6b3a94'));
  });
  p.part(() => p.limb([[11, 14 + dy], [8, 17 + dy], [9, 20 + dy]], 2.4, 2, BONE));
  const raised = pose === 'windup';
  const thrown = pose === 'attack' || pose === 'recover';
  const hand: Point = raised ? [24, 8] : thrown ? [26, 15] : [24, 18 + dy];
  if (!thrown) drawBone(p, hand[0] - (raised ? 3 : 1), hand[1] - (raised ? 1 : 0), raised ? 7 : 3, raised ? -5 : -8);
  p.part(() => p.limb([[21, 14 + dy], raised ? [25, 13] : [23, 16 + dy], hand], 2.4, 2, BONE));
  p.part(() => p.map(9, 1 + dy, SKULL, skull('#ff4d5e'), true));
};

/** The sword while he strikes: up, across, then low. */
const SWORD_SWING: Partial<Record<FoePose, { hand: Point; tip: Point }>> = {
  windup: { hand: [28, 8], tip: [30, -4] },
  attack: { hand: [25, 15], tip: [33, 17] },
  recover: { hand: [26, 19], tip: [31, 27] },
};

const drawShieldbearer: Drawer = (p, pose) => {
  const swing = SWORD_SWING[pose];
  const dy = pose === 'idle1' || pose === 'attack' || pose === 'recover' ? 1 : 0;
  // Leans into the blow
  const dx = pose === 'windup' ? -1 : pose === 'attack' ? 2 : pose === 'recover' ? 1 : 0;
  p.part(() => p.poly([[10, 12 + dy], [22, 12 + dy], [25, 21], [7, 21]], ramp('#5a3b86')));
  p.part(() => {
    for (const x of [11, 18]) {
      p.box(x, 18, 4, 4, STEEL);
      p.px(x - 1, 22, STEEL[1], 5);
    }
  });
  p.part(() => {
    p.poly([[10, 12 + dy], [22, 12 + dy], [20, 19 + dy], [12, 19 + dy]], STEEL);
    p.px(15, 13 + dy, GOLD[3], 2, 5);
    p.px(13, 15 + dy, GOLD[2], 6, 1);
    p.px(12, 18 + dy, WOOD[2], 9);
  });
  // Sword arm
  if (!swing) p.part(() => {
    p.line([[25, 17 + dy], [27, 6 + dy]], STEEL[4], 2);
    p.line([[26, 16 + dy], [28, 6 + dy]], STEEL[2]);
    p.px(23, 16 + dy, GOLD[3], 5);
  });
  p.part(() => p.limb([[21 + dx, 14 + dy], swing?.hand ?? [24, 18 + dy]], 3.4, 3, STEEL));
  p.part(() => p.ball(10 + dx, 14 + dy, 3, 3, STEEL));
  p.part(() => p.ball(22 + dx, 14 + dy, 3, 3, STEEL));
  if (swing) {
    const { hand: [x, y], tip } = swing;
    p.part(() => {
      p.line([[x, y], tip], STEEL[4], 2);
      p.line([[x + 1, y + 1], [tip[0], tip[1] + 1]], STEEL[2]);
    });
    p.part(() => p.ball(x, y, 1.5, 1.5, GOLD));
  }
  for (const side of [-1, 1]) {
    p.part(() => p.limb([[16 + dx + side * 6, 6 + dy], [16 + dx + side * 10, 5 + dy], [16 + dx + side * 10, 1 + dy]], 3, 1, BONE));
  }
  p.part(() => p.map(9 + dx, 1 + dy, [
    '...3344', '.234433', '.233333', 'YyyyyyY', '2kkkbb3', '2kekkb3', '2bkkba3', '12bbbak', '.2abbbb', '..akbkb', '...aaaa',
  ], { ...skull('#6fe3ff'), '1': STEEL[0], '2': STEEL[1], '3': STEEL[3], '4': STEEL[4], y: GOLD[3], Y: GOLD[1] }, true));
};

const drawBat: Drawer = (p, pose) => {
  const skin = ramp('#7a45b0');
  const web = ramp('#4d2a78');
  const up = pose === 'idle0';
  const attack = pose === 'windup' || pose === 'attack';
  const tip = attack ? 6 : up ? 3 : 19;
  for (const s of [-1, 1]) {
    const x = (d: number) => 16 + s * d;
    p.part(() => {
      p.poly([[x(4), 11], [x(9), (11 + tip) / 2 - 2], [x(15), tip], [x(14), tip + 6], [x(11), tip + 5 - Number(!up)], [x(9), 15], [x(6), 14], [x(4), 17]], web);
      p.line([[x(4), 11], [x(9), (11 + tip) / 2 - 2], [x(15), tip]], skin[3]);
      p.line([[x(9), (11 + tip) / 2 - 2], [x(10), 14]], skin[2]);
    });
    p.part(() => p.poly([[x(2), 7], [x(6), 2], [x(6), 9]], skin));
    p.part(() => p.px(x(2) - Number(s > 0), 19, skin[1], 2, 2));
  }
  p.part(() => {
    p.ball(16, 13, 6, 6.5, skin);
    p.ball(16, 16, 3.4, 2.6, ramp('#a878d8'));
    for (const s of [-1, 1]) {
      p.px(16 + s * 3 - 1, 10, '#ff3d52', 2, 2);
      p.px(16 + s * 3 - 1, 10, '#ffd0d0');
      p.line([[16 + s * 5, 8], [16 + s * 2, 9]], INK);
    }
    p.px(16, 13, skin[0]);
    if (attack) {
      p.px(13, 14, INK, 7, 4);
      p.px(14, 17, '#c92a3e', 5);
    } else p.px(13, 14, INK, 7);
    p.px(14, 15, '#ffffff', 1, 2);
    p.px(18, 15, '#ffffff', 1, 2);
  });
};

const drawToad: Drawer = (p, pose) => {
  const rock = ramp('#6d5570');
  const swollen = pose === 'windup';
  const open = pose === 'attack' || pose === 'recover';
  const dy = pose === 'idle1' ? 1 : 0;
  for (const s of [-1, 1]) {
    p.part(() => p.ball(16 + s * 9, 19, 4, 3.4, rock, 22));
    p.part(() => p.px(16 + s * 11 - 2, 21, rock[2], 5, 2));
  }
  p.part(() => {
    p.ball(16, 15 + dy, 11, 7, rock, 22);
    // Lava between the warts
    p.line([[8, 11 + dy], [11, 9 + dy], [13, 11 + dy]], LAVA.hot);
    p.line([[19, 10 + dy], [21, 9 + dy], [24, 12 + dy]], LAVA.hot);
    p.px(16, 9 + dy, LAVA.bright, 2);
    for (const [x, y] of [[10, 13], [22, 14], [14, 11]]) p.px(x, y + dy, rock[4]);
  });
  p.part(() => {
    if (swollen) p.ball(16, 18, 9, 5, [LAVA.deep, LAVA.hot, LAVA.hot, LAVA.bright, '#fff3c4'], 22);
    else {
      p.ball(16, 18 + dy, 8, 3.4, ramp('#d9935c'), 22);
      p.px(11, 19 + dy, LAVA.deep, 11);
    }
  });
  if (open) {
    p.part(() => {
      p.ball(16, 16, 7.5, 4.4, ['#3a0b14', '#3a0b14', '#5c1018', '#5c1018', '#5c1018']);
      p.ball(16, 17, 4.5, 2.6, [LAVA.deep, LAVA.hot, LAVA.hot, LAVA.bright, '#fff3c4']);
    });
  } else p.part(() => p.line([[7, 15 + dy], [10, 16 + dy], [22, 16 + dy], [25, 15 + dy]], INK), null);
  for (const s of [-1, 1]) {
    p.part(() => {
      p.ball(16 + s * 6, 7 + dy, 3.4, 3.4, rock);
      p.ball(16 + s * 6, 7 + dy, 2.2, 2.2, GOLD);
      p.px(16 + s * 6, 6 + dy, INK, 1, 3);
    });
  }
};

const drawShade: Drawer = (p, pose) => {
  const cloth = ramp('#7d62c4', '#f2e6ff');
  const dy = pose === 'idle1' ? 1 : 0;
  const claws = pose === 'windup' || pose === 'attack';
  p.part(() => {
    p.poly([[10, 9 + dy], [22, 9 + dy], [25, 18 + dy], [23, 22], [21, 19 + dy], [18, 23], [16, 20 + dy], [13, 23], [11, 19 + dy], [8, 21], [7, 17 + dy]], cloth);
    p.line([[13, 14 + dy], [12, 19 + dy]], cloth[0]);
    p.line([[19, 14 + dy], [20, 18 + dy]], cloth[0]);
    p.line([[16, 15 + dy], [16, 18 + dy]], cloth[1]);
  });
  for (const s of [-1, 1]) {
    const hand: Point = claws ? [16 + s * 11, 6] : [16 + s * 10, 17 + dy];
    p.part(() => p.limb([[16 + s * 6, 12 + dy], [16 + s * 10, claws ? 11 : 13 + dy], hand], 4.4, 3, cloth));
    p.part(() => {
      for (const o of [-1, 0, 1]) {
        const end = claws ? -4 : 3;
        p.line([[hand[0] + o * 1.5, hand[1]], [hand[0] + o * 2 + s * 0.5, hand[1] + end]], '#efe4ff');
      }
    });
  }
  p.part(() => {
    p.ball(16, 8 + dy, 7, 7, cloth);
    p.ball(16, 9.5 + dy, 4.6, 4.8, ['#160b22', '#160b22', '#1c0f2c', '#1c0f2c', '#1c0f2c']);
    for (const s of [-1, 1]) {
      p.px(16 + s * 2 - Number(s < 0), 8 + dy, '#ff4f8b', 2, 2);
      p.px(16 + s * 2, 8 + dy, '#ffd2e4');
    }
    if (claws) p.map(14, 12 + dy, ['w.w.w'], { w: '#efe4ff' });
  });
};

const drawSporecap: Drawer = (p, pose) => {
  const cap = ramp('#c93d6c', '#ffd9e6');
  const stem = ramp('#d6bf98', '#fffbe8');
  const dy = pose === 'idle1' ? 1 : pose === 'recover' ? 3 : 0;
  const puff = pose === 'windup' ? 2 : 0;
  p.part(() => {
    p.px(10, 21, stem[1], 5, 2);
    p.px(18, 21, stem[0], 5, 2);
  });
  p.part(() => {
    p.poly([[12, 11 + dy], [20, 11 + dy], [22, 17 + dy / 2], [21, 21], [11, 21], [10, 17 + dy / 2]], stem);
    for (const s of [-1, 1]) {
      p.px(16 + s * 3 - Number(s < 0), 15 + dy / 2, INK, 2, 3);
      p.px(16 + s * 3 - Number(s < 0), 15 + dy / 2, '#ffffff');
      p.line([[16 + s * 5, 13 + dy], [16 + s * 2, 14 + dy]], INK);
    }
    p.map(14, 19, pose === 'attack' ? ['kkkkk', 'kkkkk'] : ['kkkkk'], { k: INK });
  });
  p.part(() => {
    p.ball(16, 11 + dy, 12 + puff, 10 + puff, cap, 12 + dy);
    p.px(5 - puff, 12 + dy, cap[0], 23 + puff * 2);
    for (let x = 6; x < 27; x += 3) p.px(x, 12 + dy, stem[2]);
    for (const [x, y, r] of [[11, 7, 2.2], [18, 4, 1.8], [22, 9, 1.8], [15, 10, 1.1], [7, 11, 0.8]]) {
      p.ball(x, y + dy - puff / 2, r, r * 0.8, ramp('#f3dfe2', '#ffffff'));
    }
  });
  if (pose === 'windup' || pose === 'attack') {
    p.part(() => [[4, 5], [28, 4], [2, 10], [30, 11], [9, 0]].forEach(([x, y]) => p.px(x, y, '#ffb3cc', 2, 2)), null);
  }
};

interface RamPose {
  /** How far the body and the head move from standing still. */
  body: Point;
  head: Point;
  /** Per leg: where it leaves the body, where the hoof is, and the hoof's height. */
  legs: readonly (readonly [number, number, number])[];
}
const RAM_STANDING: RamPose['legs'] = [[7, 7, 22], [11, 11, 22], [17, 17, 22], [20, 20, 22]];
const RAM_POSES: Record<FoePose, RamPose> = {
  idle0: { body: [0, 0], head: [0, 0], legs: RAM_STANDING },
  idle1: { body: [0, 0], head: [0, 1], legs: RAM_STANDING },
  // Leans back with the horns down and scrapes the floor with a front hoof
  windup: { body: [-3, 1], head: [-3, 4], legs: [[5, 2, 22], [9, 7, 22], [15, 17, 22], [19, 26, 21]] },
  windup1: { body: [-3, 1], head: [-3, 4], legs: [[5, 2, 22], [9, 7, 22], [15, 17, 22], [19, 21, 22]] },
  // Gallop: stretched out, then legs gathered under the body
  attack: { body: [1, 0], head: [4, 3], legs: [[6, -1, 19], [10, 3, 21], [19, 25, 22], [22, 31, 21]] },
  attack1: { body: [1, -2], head: [4, 1], legs: [[7, 12, 20], [11, 15, 22], [17, 12, 22], [20, 17, 20]] },
  // Dizzy: legs apart, sunk down, head hanging
  recover: { body: [0, 2], head: [0, 6], legs: [[6, 3, 22], [11, 8, 22], [17, 20, 22], [20, 26, 22]] },
};

const drawRam: Drawer = (p, pose) => {
  const wool = ramp('#a9cfe6', '#ffffff');
  const face = ramp('#4c5b86');
  const horn = ramp('#c08a4d');
  const { body: [bx, by], head: [hx, hy], legs } = RAM_POSES[pose];
  p.part(() => {
    for (const [top, foot, y] of legs) {
      p.line([[top, 17 + by], [foot, y - 1]], face[2], 2);
      p.px(foot - 1, y, INK, 3);
    }
  });
  p.part(() => p.ball(3 + bx, 13 + by, 1.8, 2, wool));
  p.part(() => {
    for (const [x, y, r] of [[7, 14, 4.5], [18, 15, 4.5], [12, 16, 5], [9, 10, 4], [14, 9, 4.3], [18, 11, 4]]) p.ball(x + bx, y + by, r, r, wool);
    // Curls and frost
    for (const [x, y] of [[8, 11], [13, 12], [17, 14], [6, 15], [12, 17]]) {
      p.px(x + bx, y + by, wool[1], 2);
      p.px(x + 2 + bx, y - 1 + by, wool[1]);
    }
  });
  p.part(() => {
    for (const [sx, h] of [[6, 5], [11, 7], [16, 5]]) {
      const x = sx + bx;
      p.poly([[x, 8 + by], [x + 1.5, 8 - h + by], [x + 3, 8 + by]], ['#3f8fc4', '#62b8e0', '#9be4ff', '#d8f8ff', '#ffffff']);
    }
  });
  p.part(() => {
    p.ball(23 + hx, 12 + hy, 4, 3.6, face);
    p.ball(26 + hx, 14.5 + hy, 2.8, 2.4, ramp('#7486b4'));
    p.px(27 + hx, 14 + hy, INK);
    if (pose === 'recover') {
      // Crossed-out eye
      for (const [x, y] of [[23, 10], [25, 10], [24, 11], [23, 12], [25, 12]]) p.px(x + hx, y + hy, '#ffffff');
    } else {
      p.px(24 + hx, 11 + hy, '#ff4d5e', 2, 1);
      p.px(24 + hx, 10 + hy, INK, 3);
    }
  });
  p.part(() => {
    const at = (x: number, y: number): Point => [x + hx, y + hy];
    p.limb([at(21, 8), at(17, 9), at(16, 13), at(19, 16), at(22, 14), at(21, 12)], 4.2, 1.6, horn);
    for (const [x, y] of [[18, 8], [16, 11], [17, 15], [20, 16]]) p.px(x + hx, y + hy, horn[0]);
  });
  // Angry breath
  if (pose === 'windup1') {
    p.part(() => {
      p.px(28, 20, '#ffffff', 2, 2);
      p.px(31, 18, '#d8f8ff', 2, 2);
    }, null);
  }
};

const drawGravebinder: Drawer = (p, pose) => {
  const robe = ramp('#2f7a66', '#d2ffe9');
  const dy = pose === 'idle1' ? 1 : 0;
  const cast = pose === 'windup' || pose === 'attack';
  const glow = '#8dffc4';
  p.part(() => {
    p.poly([[11, 10 + dy], [21, 10 + dy], [24, 21], [23, 23], [9, 23], [8, 21]], robe);
    p.poly([[14, 12 + dy], [18, 12 + dy], [19, 23], [13, 23]], ramp('#23404a'));
    for (const y of [14, 17, 20]) p.px(15, y + dy, glow, 2);
    p.line([[11, 14 + dy], [10, 22]], robe[0]);
    p.line([[21, 14 + dy], [22, 22]], robe[0]);
    p.px(9, 22, GOLD[2], 14);
  });
  // Staff with a caged soul
  p.part(() => p.line([[26, 22], [26, 8]], WOOD[2], 2));
  p.part(() => {
    p.ball(26, 4 + dy, 3, 3, ['#1f6e58', '#38b08a', glow, '#d8ffee', '#ffffff']);
    p.px(24, 4 + dy, INK, 1, 2);
    p.px(27, 4 + dy, INK, 1, 2);
  });
  p.part(() => p.limb([[21, 12 + dy], [24, 15 + dy], [26, 14 + dy]], 4.4, 3, robe));
  p.part(() => p.ball(26, 14 + dy, 1.4, 1.4, BONE));
  const hand: Point = cast ? [5, 7] : [8, 17 + dy];
  p.part(() => p.limb([[11, 12 + dy], cast ? [7, 12] : [8, 14 + dy], hand], 4.4, 3, robe));
  p.part(() => p.ball(hand[0], hand[1], 1.5, 1.5, BONE));
  if (cast) p.part(() => p.ball(5, 3, 2.4, 2.8, ['#1f6e58', '#38b08a', glow, '#d8ffee', '#ffffff']), null);
  p.part(() => {
    p.ball(16, 7 + dy, 6.6, 6.6, robe);
    p.poly([[13, 2 + dy], [16, -1 + dy], [19, 2 + dy]], robe);
    p.ball(16, 8.5 + dy, 4.4, 4.6, ['#0d1418', '#0d1418', '#0d1418', '#0d1418', '#0d1418']);
    p.map(12, 6 + dy, ['.bbb', 'bbbb', 'bkkb', 'bekb', '.bba', '.bkb'], skull(glow), true);
  });
};

const drawColossus: Drawer = (p, pose) => {
  const stone = ramp('#8b90a8', '#f0f4ff');
  const dy = pose === 'idle1' ? 1 : pose === 'recover' ? 2 : 0;
  const up = pose === 'windup';
  const slam = pose === 'attack' || pose === 'recover';
  const core = up || slam ? '#fff3c4' : LAVA.bright;
  p.part(() => {
    p.box(9, 18, 6, 5, stone);
    p.box(18, 18, 6, 5, stone);
  });
  p.part(() => {
    p.box(8, 9 + dy, 17, 10, stone);
    p.line([[10, 11 + dy], [12, 13 + dy], [11, 16 + dy]], stone[0]);
    p.line([[22, 17 + dy], [21, 14 + dy], [23, 12 + dy]], stone[0]);
    p.px(9, 17 + dy, '#5f8a5a', 3);
    p.px(20, 9 + dy, '#5f8a5a', 4);
  });
  p.part(() => {
    p.ball(16, 14 + dy, 2.8, 2.8, [LAVA.deep, LAVA.hot, LAVA.hot, core, core]);
  });
  for (const s of [-1, 1]) {
    const x = s < 0 ? 3 : 24;
    if (up) {
      p.part(() => p.box(x + 1, 4, 5, 8, stone));
      p.part(() => p.box(x - Number(s < 0), 0, 7, 6, stone));
    } else {
      p.part(() => p.box(x, 9 + dy, 6, 6, stone));
      p.part(() => p.box(x - Number(s < 0), (slam ? 17 : 15) + dy / 2, 7, 6, stone));
      p.part(() => p.px(x + 1, (slam ? 20 : 18) + dy / 2, stone[0], 1, 2), null);
    }
  }
  p.part(() => {
    p.box(11, 2 + dy, 11, 8, stone);
    p.px(12, 5 + dy, INK, 9, 3);
    p.px(13, 6 + dy, LAVA.hot, 2, 1);
    p.px(18, 6 + dy, LAVA.hot, 2, 1);
    p.line([[19, 2 + dy], [18, 4 + dy]], stone[0]);
    p.px(11, 2 + dy, '#5f8a5a', 4);
  });
};

const drawWisp: Drawer = (p, pose) => {
  const iron = ramp('#4b4260', '#e8dcff');
  const dy = pose === 'idle1' ? 1 : 0;
  const lit = pose === 'windup' || pose === 'attack';
  const dim = pose === 'recover';
  const glass = dim ? ['#5a1a20', '#7d2226', '#a0302a', '#c9502c', '#e86a24'] : [LAVA.deep, LAVA.hot, '#ffb038', LAVA.bright, '#fffbe0'];
  if (lit) {
    p.part(() => {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        p.line([[16 + Math.cos(a) * 11, 13 + Math.sin(a) * 10], [16 + Math.cos(a) * 14, 13 + Math.sin(a) * 13]], LAVA.bright);
      }
    }, null);
  }
  // A ghostly tail holds it up
  p.part(() => p.limb([[16, 19 + dy], [18, 22 + dy], [15, 25], [17, 28]], 5, 1, ['#6b3f9c', '#8d5cc4', '#b48ce8', '#dcc6ff', '#ffffff']), null);
  p.part(() => {
    p.line([[13, 3 + dy], [13, 1 + dy], [19, 1 + dy], [19, 3 + dy]], iron[3]);
  });
  p.part(() => p.poly([[13, 3 + dy], [19, 3 + dy], [24, 8 + dy], [8, 8 + dy]], iron));
  p.part(() => {
    p.ball(16, 13 + dy, 7, 6, glass);
    // The flame is its face
    p.ball(16, 14 + dy, 3.8, 3.6, dim ? glass : [LAVA.hot, LAVA.bright, LAVA.bright, '#fff3c4', '#ffffff']);
    p.px(14, 13 + dy, INK, 1, 2);
    p.px(18, 13 + dy, INK, 1, 2);
    p.px(15, 16 + dy, INK, 3, lit ? 2 : 1);
  });
  p.part(() => {
    p.px(9, 9 + dy, iron[2], 1, 9);
    p.px(23, 9 + dy, iron[1], 1, 9);
  }, null);
  p.part(() => p.poly([[8, 19 + dy], [24, 19 + dy], [21, 21 + dy], [11, 21 + dy]], iron));
};

// ============================================================
// BOSSES: drawn in a 64x64 area, centred on x 32, standing on row 55
// ============================================================
const bossDy = (pose: FoePose) => (pose === 'idle1' || pose === 'attack' || pose === 'recover' ? 1 : 0);

const drawCryptKnight: Drawer = (p, pose) => {
  const dark = ramp('#5b5f7c', '#eaf0ff');
  const red = ramp('#a81f35');
  const dy = bossDy(pose);
  p.part(() => {
    p.poly([[21, 22 + dy], [43, 22 + dy], [50, 48], [47, 54], [43, 50], [38, 55], [32, 51], [26, 55], [21, 50], [17, 54], [14, 48]], red);
    for (const x of [20, 27, 37, 44]) p.line([[x + (32 - x) * 0.3, 30], [x, 50]], red[0]);
  });
  for (const x of [22, 34]) {
    p.part(() => p.box(x, 41, 9, 11, dark));
    p.part(() => p.ball(x + 4, 43, 4, 3, dark));
    p.part(() => p.box(x - 1, 51, 11, 5, dark));
  }
  p.part(() => {
    p.poly([[20, 21 + dy], [44, 21 + dy], [41, 36 + dy], [42, 43], [36, 45], [32, 42], [28, 45], [22, 43], [23, 36 + dy]], dark);
    p.line([[32, 22 + dy], [32, 35 + dy]], dark[0]);
    p.line([[25, 27 + dy], [31, 31 + dy]], dark[3]);
    p.line([[39, 27 + dy], [33, 31 + dy]], dark[1]);
    p.px(23, 35 + dy, WOOD[1], 19, 3);
    p.ball(32, 36 + dy, 2.4, 2.4, GOLD);
    p.ball(32, 27 + dy, 2, 2.6, [LAVA.deep, LAVA.hot, LAVA.hot, LAVA.bright, '#fff3c4']);
  });
  // Greatsword
  const up = pose === 'windup';
  const down = pose === 'attack';
  const hand: Point = up ? [56, 18] : down ? [47, 38] : [52, 39 + dy];
  const tip: Point = up ? [62, -10] : down ? [62, 58] : [60, 8 + dy];
  p.part(() => {
    p.line([hand, tip], dark[4], 4);
    p.line([[hand[0] + 1, hand[1]], [tip[0] + 1, tip[1]]], dark[2], 2);
    p.line([hand, tip], LAVA.hot);
  });
  const len = Math.hypot(tip[0] - hand[0], tip[1] - hand[1]);
  const ux = (tip[0] - hand[0]) / len;
  const uy = (tip[1] - hand[1]) / len;
  p.part(() => {
    p.line([[hand[0] - uy * 5 + ux * 3, hand[1] + ux * 5 + uy * 3], [hand[0] + uy * 5 + ux * 3, hand[1] - ux * 5 + uy * 3]], GOLD[3], 2);
    p.line([hand, [hand[0] - ux * 5, hand[1] - uy * 5]], WOOD[2], 2);
  });
  p.part(() => p.limb([[44, 25 + dy], [up ? 54 : 50, up ? 27 : 32 + dy], hand], 7, 6, dark));
  p.part(() => p.limb([[20, 25 + dy], [14, 32 + dy], [15, 40 + dy]], 7, 6, dark));
  p.part(() => p.ball(15, 41 + dy, 3.4, 3.4, dark));
  p.part(() => p.ball(hand[0], hand[1], 3.2, 3.2, dark));
  for (const s of [-1, 1]) {
    p.part(() => p.poly([[32 + s * 13, 19 + dy], [32 + s * 21, 11 + dy], [32 + s * 18, 22 + dy]], BONE));
    p.part(() => {
      p.ball(32 + s * 14, 23 + dy, 6.5, 5.5, dark);
      p.line([[32 + s * 9, 27 + dy], [32 + s * 14, 28 + dy], [32 + s * 19, 26 + dy]], GOLD[2]);
    });
    p.part(() => p.limb([[32 + s * 7, 9 + dy], [32 + s * 14, 9 + dy], [32 + s * 16, 1 + dy]], 5.4, 1, BONE));
  }
  p.part(() => {
    p.ball(32, 11 + dy, 8.5, 9, dark);
    p.poly([[24, 11 + dy], [40, 11 + dy], [37, 20 + dy], [32, 22 + dy], [27, 20 + dy]], dark);
    p.px(24, 7 + dy, GOLD[2], 17, 2);
    p.px(31, 1 + dy, GOLD[3], 3, 9);
    // Burning eyes behind the visor
    p.map(25, 10 + dy, ['kkkkkkk', 'keEkkkk', '.keEkkd', '..kkkdd'], { k: INK, e: LAVA.hot, E: LAVA.bright, d: dark[2] }, true);
    for (const x of [28, 31, 34]) p.px(x, 16 + dy, INK, 1, 4);
  });
};

function drawLimbStones(p: FoePainter, points: ReadonlyArray<readonly [number, number, number]>, shades: Ramp): void {
  for (const [x, y, r] of points) p.part(() => p.ball(x, y, r, r * 0.92, shades));
}

const drawMagmaGolem: Drawer = (p, pose) => {
  const rock = ramp('#4a3444', '#ffc08a');
  const lava: Ramp = [LAVA.deep, LAVA.hot, LAVA.hot, LAVA.bright, '#fff3c4'];
  const dy = bossDy(pose);
  const up = pose === 'windup';
  const vein = (points: Point[]) => {
    p.part(() => p.line(points, LAVA.deep, 2), null);
    p.part(() => p.line(points, pose === 'attack' ? '#fff3c4' : LAVA.bright), null);
  };
  drawLimbStones(p, [[23, 45, 6], [41, 45, 6]], rock);
  p.part(() => p.ball(22, 52, 7.5, 4.6, rock, 55));
  p.part(() => p.ball(42, 52, 7.5, 4.6, rock, 55));
  vein([[21, 42], [23, 46], [21, 49]]);
  vein([[42, 42], [41, 46], [43, 49]]);
  p.part(() => p.ball(32, 31 + dy, 17, 14, rock));
  p.part(() => p.ball(32, 32 + dy, 7, 7.5, lava));
  p.part(() => {
    // Broken crust over the core
    p.poly([[26, 24 + dy], [31, 24 + dy], [29, 31 + dy]], rock);
    p.poly([[36, 30 + dy], [40, 33 + dy], [35, 38 + dy]], rock);
    p.poly([[25, 34 + dy], [30, 38 + dy], [26, 39 + dy]], rock);
  });
  vein([[25, 28 + dy], [20, 25 + dy], [18, 29 + dy]]);
  vein([[39, 28 + dy], [44, 24 + dy], [47, 29 + dy]]);
  vein([[27, 39 + dy], [24, 43 + dy]]);
  vein([[37, 39 + dy], [41, 43 + dy]]);
  for (const s of [-1, 1]) {
    const x = (d: number) => 32 + s * d;
    drawLimbStones(p, up ? [[x(19), 20, 7.5], [x(24), 11, 6]] : [[x(18), 22 + dy, 8], [x(23), 33 + dy, 6]], rock);
    const [fx, fy] = up ? [x(23), 5] : [x(23), (pose === 'attack' ? 47 : 43) + dy];
    p.part(() => p.ball(fx, fy, 7.5, 6.8, rock));
    p.part(() => {
      for (const o of [-3, 0, 3]) p.px(fx + o, fy + (up ? -3 : 2), LAVA.hot, 1, 3);
    }, null);
    vein([[x(16), 19 + (up ? 0 : dy)], [x(20), 23 + (up ? -3 : dy)]]);
    p.part(() => p.poly([[x(12), 16 + dy], [x(17), 7 + dy], [x(19), 17 + dy]], rock));
  }
  p.part(() => {
    p.ball(32, 15 + dy, 9, 7.5, rock);
    p.line([[24, 12 + dy], [30, 14 + dy]], rock[4], 2);
    p.line([[40, 12 + dy], [34, 14 + dy]], rock[3], 2);
    for (const s of [-1, 1]) p.px(32 + s * 4 - 1, 15 + dy, '#fff3c4', 3, 2);
    p.map(27, 19 + dy, ['hhhhh', '.hBhB'], { h: LAVA.hot, B: LAVA.bright }, true);
  });
  flame(p, 27, 9 + dy, 6, -2);
  flame(p, 32, 8 + dy, 9, pose === 'idle1' ? 1 : -1);
  flame(p, 37, 9 + dy, 6, 2);
};

const drawBoneLich: Drawer = (p, pose) => {
  const robe = ramp('#6d37a6', '#f0dcff');
  const under = ramp('#2c1b46');
  const soul: Ramp = ['#1b6f9c', '#2f9ccc', '#5fd8f5', '#c4f6ff', '#ffffff'];
  const dy = bossDy(pose);
  const cast = pose === 'windup' || pose === 'attack';
  p.part(() => {
    p.poly([[24, 24 + dy], [40, 24 + dy], [47, 47], [49, 55], [44, 52], [40, 57], [36, 53], [32, 57], [28, 53], [24, 57], [20, 52], [15, 55], [17, 47]], robe);
    for (const x of [21, 26, 38, 43]) p.line([[32 + (x - 32) * 0.6, 30], [x, 51]], robe[0]);
    p.poly([[28, 24 + dy], [36, 24 + dy], [38, 52], [26, 52]], under);
    // Ribs under the open robe
    for (const y of [27, 30, 33]) p.map(28, y + dy, ['bbbB'], skull(''), true);
    p.line([[32, 26 + dy], [32, 38 + dy]], BONE[1]);
    p.px(27, 40 + dy, GOLD[2], 11, 2);
    p.ball(32, 41 + dy, 2, 2.4, soul);
    p.line([[17, 48], [21, 47], [24, 50]], GOLD[2]);
    p.line([[47, 48], [43, 47], [40, 50]], GOLD[1]);
  });
  // Staff
  const sx = cast ? 52 : 51;
  const sy = cast ? 8 : 13 + dy;
  p.part(() => p.line([[sx, sy + 4], [sx, 54 - (cast ? 5 : 0)]], WOOD[2], 2));
  p.part(() => {
    p.limb([[sx, sy + 7], [sx - 6, sy + 3], [sx - 4, sy - 5]], 3, 1, BONE);
    p.limb([[sx, sy + 7], [sx + 6, sy + 3], [sx + 4, sy - 5]], 3, 1, BONE);
  });
  p.part(() => p.ball(sx, sy, cast ? 4.4 : 3.6, cast ? 4.4 : 3.6, soul));
  const right: Point = [sx, cast ? 26 : 33 + dy];
  const left: Point = cast ? [11, 15] : [13, 36 + dy];
  for (const [from, mid, hand] of [
    [[40, 26 + dy], [46, cast ? 29 : 33 + dy], right],
    [[24, 26 + dy], cast ? [16, 25] : [16, 30 + dy], left],
  ] as [Point, Point, Point][]) {
    p.part(() => p.limb([from, mid, hand], 9, 7, robe));
    p.part(() => {
      p.ball(hand[0], hand[1], 2, 2, BONE);
      if (hand === left) for (const o of [-3, 0, 3]) p.line([[hand[0] + o * 0.5, hand[1]], [hand[0] + o, hand[1] + (cast ? -5 : 5)]], BONE[3]);
    });
  }
  if (cast) p.part(() => p.ball(11, 5, 3.4, 3.8, soul), null);
  p.part(() => p.poly([[21, 27 + dy], [25, 20 + dy], [39, 20 + dy], [43, 27 + dy], [36, 25 + dy], [32, 29 + dy], [28, 25 + dy]], ramp('#8f55cc', '#fbeeff')));
  p.part(() => {
    p.ball(32, 13 + dy, 9.5, 8.5, BONE);
    p.poly([[26, 18 + dy], [38, 18 + dy], [36, 25 + dy], [28, 25 + dy]], BONE);
    p.map(24, 12 + dy, ['..kkk...', '.kkkkk..', '.ksSkk.a', '.kkkkk.k', '..kkk..k', 'a......b', '.a.bkbkb', '..aakbkb', '...bbbbb', '....kbkb'], { ...skull(''), s: '#5fd8f5', S: '#ffffff' }, true);
    p.line([[37, 6 + dy], [39, 9 + dy], [38, 11 + dy]], BONE[0]);
  });
  p.part(() => {
    p.poly([[22, 8 + dy], [22, 0 + dy], [26, 4 + dy], [29, -1 + dy], [32, 4 + dy], [35, -1 + dy], [38, 4 + dy], [42, 0 + dy], [42, 8 + dy]], GOLD);
    p.px(22, 8 + dy, GOLD[1], 21);
    for (const x of [25, 32, 38]) p.px(x, 6 + dy, soul[2], 2, 2);
  });
};

const drawFrostWarden: Drawer = (p, pose) => {
  const ice: Ramp = ['#2a5f9e', '#4a94cf', '#86cdf0', '#c8f1ff', '#ffffff'];
  const armor = ramp('#35507e', '#dff2ff');
  const fur = ramp('#c5d4e6', '#ffffff');
  const dy = bossDy(pose);
  const up = pose === 'windup';
  const shard = (x: number, y: number, h: number, lean: number, w = 5) =>
    p.part(() => {
      p.poly([[x - w / 2, y], [x + lean, y - h], [x + w / 2, y]], ice);
      p.line([[x, y - 1], [x + lean, y - h + 1]], ice[4]);
    });
  for (const x of [21, 34]) {
    p.part(() => p.box(x, 42, 10, 9, armor));
    p.part(() => p.box(x - 1, 50, 12, 6, armor));
    p.part(() => {
      for (let i = 0; i < 4; i++) p.ball(x + 1 + i * 3, 48, 2, 2, fur);
    });
  }
  p.part(() => {
    p.poly([[17, 22 + dy], [47, 22 + dy], [44, 38 + dy], [45, 45], [19, 45], [20, 38 + dy]], armor);
    p.poly([[27, 24 + dy], [37, 24 + dy], [34, 36 + dy], [30, 36 + dy]], ice);
    p.px(20, 38 + dy, WOOD[1], 25, 3);
    p.box(29, 37 + dy, 7, 5, ice);
    for (const x of [22, 26, 38, 42]) p.poly([[x - 1, 44], [x + 1, 44], [x, 49]], ice);
  });
  for (const s of [-1, 1]) {
    shard(32 + s * 13, 20 + dy, 13, s * 3, 6);
    shard(32 + s * 19, 21 + dy, 15, s * 7, 6);
  }
  // Ice hammer
  const hand: Point = up ? [56, 20] : pose === 'attack' ? [51, 41] : [52, 38 + dy];
  const head: Point = up ? [57, 2] : pose === 'attack' ? [54, 53] : [54, 17 + dy];
  p.part(() => p.line([[hand[0] + (hand[0] - head[0]) * 0.4, hand[1] + (hand[1] - head[1]) * 0.4], head], WOOD[2], 3));
  p.part(() => {
    p.box(head[0] - 7, head[1] - 4, 14, 9, ice);
    p.line([[head[0] - 5, head[1] + 3], [head[0] - 1, head[1] - 3]], ice[4]);
  });
  p.part(() => p.limb([[47, 26 + dy], [up ? 54 : 52, up ? 28 : 32 + dy], hand], 8.5, 7, armor));
  p.part(() => p.limb([[17, 26 + dy], [11, 33 + dy], [12, 42 + dy]], 8.5, 7, armor));
  p.part(() => p.ball(12, 43 + dy, 4.4, 4.2, ice));
  p.part(() => p.ball(hand[0], hand[1], 4, 3.8, ice));
  p.part(() => {
    for (const x of [15, 20, 25, 30, 35, 40, 45, 49]) p.ball(x, 23 + dy + (x % 2), 3.4, 3, fur);
  });
  // Helm, beard of icicles
  p.part(() => {
    p.poly([[25, 14 + dy], [39, 14 + dy], [40, 22 + dy], [37, 28 + dy], [35, 24 + dy], [32, 32 + dy], [29, 24 + dy], [27, 28 + dy], [24, 22 + dy]], ice);
    for (const x of [28, 32, 36]) p.line([[x, 18 + dy], [x, 24 + dy]], ice[1]);
  });
  p.part(() => {
    p.ball(32, 11 + dy, 8.5, 7.5, armor, 15 + dy);
    p.px(24, 14 + dy, '#17243f', 17, 3);
    for (const s of [-1, 1]) p.px(32 + s * 4 - 1, 14 + dy, '#e8fdff', 3, 2);
    p.px(23, 11 + dy, ice[3], 19, 2);
  });
  for (const [x, h, lean] of [[25, 8, -3], [32, 12, 0], [39, 8, 3]]) shard(x, 9 + dy, h, lean, 5);
};

const drawBriarSovereign: Drawer = (p, pose) => {
  const leaf = ramp('#2f7d3c', '#e6ffb8');
  const vine = ramp('#5a6b2c', '#e6ffb8');
  const rose = ramp('#c42a4e', '#ffd0dc');
  const skin = ramp('#e3bfae', '#fff6ea');
  const dy = bossDy(pose);
  const cast = pose === 'windup' || pose === 'attack';
  const bloom = (x: number, y: number, r: number) =>
    p.part(() => {
      p.ball(x, y, r, r, rose);
      p.line([[x - r * 0.4, y], [x, y - r * 0.5], [x + r * 0.5, y], [x, y + r * 0.4]], rose[0]);
      p.px(x, y, rose[4]);
    });
  const thorns = (points: Point[], width: number) => {
    p.part(() => p.limb(points, width, 1.4, vine));
    p.part(() => points.slice(1).forEach(([x, y], i) => p.px(x + (i % 2 ? 2 : -2), y - 1, '#f0e6b8')), null);
  };
  // Roots
  for (const s of [-1, 1]) {
    thorns([[32 + s * 8, 47], [32 + s * 16, 50], [32 + s * 22, 55]], 6);
    thorns([[32 + s * 4, 48], [32 + s * 8, 53], [32 + s * 14, 56]], 5);
  }
  // Thorned vines rising behind
  for (const s of [-1, 1]) {
    thorns([[32 + s * 9, 34], [32 + s * 20, 28], [32 + s * 25, 18], [32 + s * 20, 9 - (cast ? 4 : 0)], [32 + s * 25, 4]], 5);
    bloom(32 + s * 21, 22 + dy, 3);
  }
  // A gown of leaves
  p.part(() => p.poly([[26, 30 + dy], [38, 30 + dy], [48, 52], [16, 52]], leaf));
  for (const [y, half, n] of [[52, 14, 7], [46, 11, 6], [40, 8, 5]]) {
    for (let i = 0; i < n; i++) {
      const x = 32 - half + (i * half * 2) / (n - 1);
      p.part(() => {
        p.poly([[x - 3, y - 6], [x + 3, y - 6], [x + 2, y - 1], [x, y + 3], [x - 2, y - 1]], leaf);
        p.line([[x, y - 5], [x, y + 1]], leaf[3]);
      });
    }
  }
  p.part(() => {
    p.poly([[25, 23 + dy], [39, 23 + dy], [36, 33 + dy], [28, 33 + dy]], skin);
    p.poly([[25, 26 + dy], [32, 29 + dy], [39, 26 + dy], [37, 34 + dy], [27, 34 + dy]], leaf);
  });
  const reach = pose === 'windup' ? 12 : cast ? 24 : 40 + dy;
  const out = cast ? 18 : 15;
  for (const s of [-1, 1]) {
    p.part(() => p.limb([[32 + s * 6, 25 + dy], [32 + s * (out - 1), cast ? 27 : 31 + dy], [32 + s * out, reach]], 5, 3.4, skin));
    p.part(() => {
      for (const o of [-1, 0, 1]) p.line([[32 + s * out + o, reach], [32 + s * out + o * 2.5, reach + (cast ? -5 : 5)]], leaf[1]);
    });
    p.part(() => p.poly([[32 + s * 4, 21 + dy], [32 + s * 15, 19 + dy], [32 + s * 12, 27 + dy], [32 + s * 6, 27 + dy]], leaf));
  }
  // Rose mane and face
  for (const [x, y] of [[23, 13], [41, 13], [22, 19], [42, 19], [26, 7], [38, 7], [32, 5]]) bloom(x, y + dy, 4.6);
  p.part(() => {
    p.ball(32, 15 + dy, 7.4, 8, skin);
    p.map(26, 13 + dy, ['.kk...', 'kyyk..', '.kyk..', '......', '....l.', '..k...', '...kkk'], { k: INK, y: '#ffd75a', l: skin[0] }, true);
  });
  p.part(() => {
    for (const [x, h] of [[26, 7], [32, 10], [38, 7]]) p.poly([[x - 2.5, 7 + dy], [x, 7 - h + dy], [x + 2.5, 7 + dy]], GOLD);
    p.line([[24, 8 + dy], [32, 9 + dy], [40, 8 + dy]], GOLD[1], 2);
  });
};

const drawEmberTyrant: Drawer = (p, pose) => {
  const plate = ramp('#3d2f4e', '#ffb98a');
  const cape = ramp('#a31b2e', '#ffb03c');
  const dy = bossDy(pose);
  const up = pose === 'windup';
  const down = pose === 'attack';
  const crack = (points: Point[]) => {
    p.part(() => p.line(points, LAVA.deep, 2), null);
    p.part(() => p.line(points, up || down ? '#fff3c4' : LAVA.bright), null);
  };
  p.part(() => {
    p.poly([[18, 20 + dy], [46, 20 + dy], [57, 50], [54, 57], [49, 52], [44, 58], [38, 53], [32, 58], [26, 53], [20, 58], [15, 52], [10, 57], [7, 50]], cape);
    for (const x of [14, 21, 43, 50]) p.line([[32 + (x - 32) * 0.6, 30], [x, 52]], cape[0]);
  });
  // Burning hem
  for (const [x, y] of [[12, 56], [20, 57], [44, 57], [52, 56]]) flame(p, x, y, 6, pose === 'idle1' ? 1 : -1);
  for (const x of [21, 34]) {
    p.part(() => p.box(x, 41, 10, 11, plate));
    p.part(() => p.poly([[x + 1, 43], [x + 5, 36], [x + 9, 43], [x + 5, 47]], plate));
    p.part(() => p.box(x - 1, 51, 12, 5, plate));
    crack([[x + 3, 47], [x + 6, 49], [x + 5, 52]]);
  }
  p.part(() => {
    p.poly([[18, 20 + dy], [46, 20 + dy], [41, 36 + dy], [43, 44], [36, 46], [32, 43], [28, 46], [21, 44], [23, 36 + dy]], plate);
    p.px(22, 36 + dy, GOLD[1], 21, 3);
  });
  p.part(() => p.ball(32, 28 + dy, 5, 5.5, [LAVA.deep, LAVA.hot, LAVA.hot, LAVA.bright, '#fff3c4']));
  p.part(() => p.poly([[29, 24 + dy], [35, 24 + dy], [32, 30 + dy]], plate));
  crack([[27, 26 + dy], [23, 24 + dy], [21, 27 + dy]]);
  crack([[37, 26 + dy], [41, 24 + dy], [43, 27 + dy]]);
  crack([[32, 34 + dy], [30, 38 + dy], [33, 42]]);
  // Flaming sword
  const hand: Point = up ? [58, 17] : down ? [49, 38] : [55, 39 + dy];
  const tip: Point = up ? [63, -10] : down ? [62, 58] : [62, 7 + dy];
  p.part(() => p.limb([[46, 24 + dy], [up ? 55 : 53, up ? 27 : 31 + dy], hand], 8.5, 7, plate));
  p.part(() => p.limb([[18, 24 + dy], [10, 31 + dy], [11, 40 + dy]], 8.5, 7, plate));
  p.part(() => p.ball(11, 41 + dy, 3.8, 3.6, plate));
  flame(p, 11, 39 + dy, up || down ? 13 : 8, pose === 'idle1' ? 1 : -1);
  for (const s of [-1, 1]) {
    p.part(() => p.poly([[32 + s * 13, 18 + dy], [32 + s * 18, 6 + dy], [32 + s * 20, 19 + dy]], plate));
    p.part(() => p.poly([[32 + s * 17, 20 + dy], [32 + s * 27, 11 + dy], [32 + s * 23, 24 + dy]], plate));
    p.part(() => {
      p.ball(32 + s * 16, 22 + dy, 7.5, 6, plate);
      p.line([[32 + s * 10, 26 + dy], [32 + s * 16, 28 + dy], [32 + s * 22, 26 + dy]], GOLD[2]);
    });
  }
  p.part(() => p.line([hand, tip], LAVA.deep, 6), null);
  p.part(() => p.line([hand, tip], LAVA.hot, 4), null);
  p.part(() => p.line([hand, tip], '#fff3c4', 2), null);
  p.part(() => p.line([[hand[0] - 5, hand[1] - 2], [hand[0] + 5, hand[1] - 2]], GOLD[2], 2));
  p.part(() => p.ball(hand[0], hand[1], 3.8, 3.6, plate));
  for (const s of [-1, 1]) p.part(() => p.limb([[32 + s * 6, 10 + dy], [32 + s * 13, 11 + dy], [32 + s * 15, 3 + dy]], 5, 1, plate));
  p.part(() => {
    p.ball(32, 13 + dy, 8.5, 8, plate);
    p.poly([[25, 13 + dy], [39, 13 + dy], [36, 23 + dy], [32, 25 + dy], [28, 23 + dy]], plate);
    p.map(25, 12 + dy, ['kkkkkkk', 'kYYykkk', '.kYYkkp', '..kkkpp', '.......', '.khkhkh', '..khkhk'], { k: INK, Y: '#fff3c4', y: LAVA.bright, h: LAVA.hot, p: plate[2] }, true);
  });
  // Crown of fire
  for (const [x, h] of [[25, 6], [28.5, 9], [32, 11], [35.5, 9], [39, 6]]) flame(p, x, 8 + dy, h, (x - 32) * 0.2);
  p.part(() => {
    p.poly([[23, 9 + dy], [23, 4 + dy], [27, 6 + dy], [32, 2 + dy], [37, 6 + dy], [41, 4 + dy], [41, 9 + dy]], GOLD);
    p.px(31, 6 + dy, '#ff3d52', 3, 2);
  });
};

const DRAWERS: Record<FoeLook, Drawer> = {
  slime: (p, pose) => drawSlime(p, pose, '#4fb848', 9, false),
  miniSlime: (p, pose) => drawSlime(p, pose, '#4fb848', 5, false),
  volatile: (p, pose) => drawSlime(p, pose, '#e0561f', 9, true),
  skeleton: drawSkeleton,
  shieldbearer: drawShieldbearer,
  bat: drawBat,
  cinderToad: drawToad,
  tombShade: drawShade,
  sporecap: drawSporecap,
  rimeRam: drawRam,
  gravebinder: drawGravebinder,
  cryptColossus: drawColossus,
  lanternWisp: drawWisp,
  crypt_knight: drawCryptKnight,
  magma_golem: drawMagmaGolem,
  bone_lich: drawBoneLich,
  frost_warden: drawFrostWarden,
  briar_sovereign: drawBriarSovereign,
  ember_tyrant: drawEmberTyrant,
};

export const isBossLook = (look: FoeLook): look is BossKind => look.includes('_');

export function paintFoe(look: FoeLook, pose: FoePose): Cells {
  const p = isBossLook(look)
    ? new FoePainter(BOSS_FRAME.size, BOSS_FRAME.left, BOSS_FRAME.top)
    : new FoePainter(FOE_FRAME.size, FOE_FRAME.left, FOE_FRAME.top);
  DRAWERS[look](p, pose);
  return p.cells;
}

// ============================================================
// DEFEAT FRAMES
// ============================================================
type DefeatStyle = 'squash' | 'sink' | 'flip' | 'bones';

const DEFEAT_STYLE: Record<FoeLook, DefeatStyle> = {
  slime: 'squash',
  miniSlime: 'squash',
  volatile: 'squash',
  cinderToad: 'squash',
  sporecap: 'squash',
  bat: 'squash',
  skeleton: 'bones',
  shieldbearer: 'bones',
  tombShade: 'sink',
  gravebinder: 'sink',
  cryptColossus: 'sink',
  lanternWisp: 'sink',
  rimeRam: 'flip',
  crypt_knight: 'sink',
  magma_golem: 'sink',
  bone_lich: 'sink',
  frost_warden: 'sink',
  briar_sovereign: 'sink',
  ember_tyrant: 'sink',
};

const frameOf = (look: FoeLook) => (isBossLook(look) ? BOSS_FRAME : FOE_FRAME);

/** Rebuilds a frame by asking, for each pixel, which pixel of the original to copy. */
function remap(cells: Cells, from: (x: number, y: number) => readonly [number, number], fade: number): Cells {
  return cells.map((row, y) =>
    row.map((_, x) => {
      const [sx, sy] = from(x, y);
      const c = cells[Math.round(sy)]?.[Math.round(sx)] ?? null;
      return c && c !== INK ? mix(c, '#1c1230', fade) : c;
    })
  );
}

function drawBonePile(p: FoePainter, late: boolean, armored: boolean): void {
  drawBone(p, 6, 20, 8, 1);
  drawBone(p, 18, 21, 8, -1);
  if (!late) drawBone(p, 21, 16, 4, -5);
  p.part(() => p.poly([[10, 18], [22, 18], [24, 22], [8, 22]], ramp(armored ? '#5a3b86' : '#6b3a94')));
  if (armored) p.part(() => p.ball(24, 20, 3, 2.6, STEEL));
  const y = late ? 12 : 8;
  p.part(() => p.map(9, y, SKULL, skull(INK), true));
  if (armored) {
    p.part(() => {
      p.ball(16, y + 2, 7, 4, STEEL, y + 3);
      p.px(9, y + 3, GOLD[3], 14);
    });
  }
}

function paintDefeat(look: FoeLook, late: boolean): Cells {
  const { size, left, feet } = frameOf(look);
  const middle = left + (isBossLook(look) ? 32 : 16);
  const style = DEFEAT_STYLE[look];
  const fade = late ? 0.4 : 0.15;
  if (style === 'bones') {
    const p = new FoePainter(FOE_FRAME.size, FOE_FRAME.left, FOE_FRAME.top);
    drawBonePile(p, late, look === 'shieldbearer');
    return p.cells;
  }
  const body = paintFoe(look, 'recover');
  if (style === 'flip') {
    const top = body.findIndex((row) => row.some(Boolean));
    return remap(body, (x, y) => [x, feet + top + 1 - y], fade);
  }
  if (style === 'squash') {
    const tall = late ? 0.3 : 0.6;
    const wide = late ? 1.25 : 1.12;
    return remap(body, (x, y) => [middle + (x - middle) / wide, feet + 1 - (feet + 1 - y) / tall], fade);
  }
  // Drops to its knees, then further: the lower body disappears into the floor
  const drop = Math.round(size * (late ? 0.34 : 0.17));
  const sunk = remap(body, (x, y) => [x, y > feet ? -1 : y - drop], fade);
  sunk[feet + 1] = sunk[feet].map((c) => (c ? INK : null));
  return sunk;
}

// ============================================================
// READY-TO-DRAW SPRITES
// ============================================================
export type FoeFrame = FoePose | 'defeat0' | 'defeat1';

const spriteCache = new Map<string, SpriteVariant>();
const heightCache = new Map<FoeLook, number>();

export function toCanvas(cells: Cells, flat?: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = cells.length;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    cells.forEach((row, y) =>
      row.forEach((c, x) => {
        if (!c) return;
        ctx.fillStyle = flat ?? c;
        ctx.fillRect(x, y, 1, 1);
      })
    );
  }
  return canvas;
}

export function getFoeSprite(look: FoeLook, frame: FoeFrame): SpriteVariant {
  const key = `${look}:${frame}`;
  let sprite = spriteCache.get(key);
  if (!sprite) {
    const cells =
      frame === 'defeat0' || frame === 'defeat1' ? paintDefeat(look, frame === 'defeat1') : paintFoe(look, frame);
    sprite = {
      canvas: toCanvas(cells),
      flash: toCanvas(cells, PALETTE_HEX.bone),
      width: cells.length,
      height: cells.length,
    };
    spriteCache.set(key, sprite);
  }
  return sprite;
}

/** How tall it stands, in pixels from the top of its head to the floor. */
export function getFoeHeight(look: FoeLook): number {
  let height = heightCache.get(look);
  if (height === undefined) {
    height = frameOf(look).feet + 1 - paintFoe(look, 'idle0').findIndex((row) => row.some(Boolean));
    heightCache.set(look, height);
  }
  return height;
}
