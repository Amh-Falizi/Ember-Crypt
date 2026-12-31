import { isSecondWeapon, WeaponId } from './weapons';
import { PALETTE } from './palette';
import type { ClassId } from './rules';
import type { SpriteVariant } from './sprites';

/**
 * Hero art. Bodies are drawn as colour maps without outlines; the outline, the lighting on
 * front and back views, the legs, and the weapons are added when the frames are built.
 */

export interface HeroSpriteSet {
  /** Walk cycles, four frames each. */
  down: SpriteVariant[];
  up: SpriteVariant[];
  side: SpriteVariant[];
  sideFlip: SpriteVariant[];
  /** Two frames each. */
  downIdle: SpriteVariant[];
  upIdle: SpriteVariant[];
  sideIdle: SpriteVariant[];
  sideIdleFlip: SpriteVariant[];
  attackDown: SpriteVariant[];
  attackUp: SpriteVariant[];
  attackSide: SpriteVariant[];
  attackSideFlip: SpriteVariant[];
  dashDown: SpriteVariant;
  dashUp: SpriteVariant;
  dashSide: SpriteVariant;
  dashSideFlip: SpriteVariant;
  hurtDown: SpriteVariant;
  hurtUp: SpriteVariant;
  hurtSide: SpriteVariant;
  hurtSideFlip: SpriteVariant;
  downed: SpriteVariant;
}

type View = 'down' | 'up' | 'side';
type Colors = Record<string, string>;

/** Hero frames are SIZE x SIZE; attacks get ATTACK_MARGIN more on every side for the weapon. */
export const HERO_FRAME_SIZE = 32;
const SIZE = HERO_FRAME_SIZE;
const ATTACK_MARGIN = 12;
const BODY_X = 7;
const BODY_Y = 1;
const LEGS_Y = 20;

const BASE_COLORS: Colors = {
  k: PALETTE.k,
  // Steel, dark to bright
  '1': '#4b4f6b',
  '2': '#7a809f',
  '3': '#b1b9cf',
  '4': '#f1f5ff',
  // Leather, dark to bright
  '5': '#43251a',
  b: '#6e3c24',
  n: '#a46033',
  '6': '#cf8f55',
  // Gold
  Y: '#b5762b',
  y: '#f7cf4f',
  // Skin and hair
  F: '#b0704f',
  f: '#eab58c',
  h: '#7d3f22',
  H: '#5a2b1a',
  // The rogue's mask
  x: '#2a2338',
  X: '#41375a',
  // Cloth white
  w: '#f4eedc',
  a: '#b9b3c4',
  // Fire
  v: '#d9401f',
  V: '#ff8a3b',
};

/** r is the cloth, o the trim. Darker and brighter shades are mixed from them. */
const CLASS_CLOTH: Record<ClassId, { r: string; o: string; e: string }> = {
  knight: { r: '#c92a3e', o: '#f7cf4f', e: '#ffd76a' },
  rogue: { r: '#4d3a69', o: '#b04a6e', e: '#0d0814' },
  mage: { r: '#2b6cab', o: '#38b6d6', e: '#1f6fa8' },
  archer: { r: '#2c8c4f', o: '#a8e05a', e: '#0d0814' },
};

/** Co-op player colours. */
const SLOT_CLOTH: ReadonlyArray<{ r: string; o: string }> = [
  { r: '#c92a3e', o: '#ff6b7a' },
  { r: '#2889a8', o: '#5fd3ee' },
  { r: '#2c8c4f', o: '#6de058' },
  { r: '#673194', o: '#a86ee0' },
];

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

function heroColors(classId: ClassId, slot: number | null): Colors {
  const cloth = CLASS_CLOTH[classId];
  const { r, o } = slot === null ? cloth : SLOT_CLOTH[slot];
  return {
    ...BASE_COLORS,
    r,
    R: mix(r, '#120a20', 0.45),
    q: mix(r, '#ffe9d0', 0.3),
    o,
    O: mix(o, '#120a20', 0.4),
    e: cloth.e,
    ...(classId === 'mage' ? { h: '#4b3170', H: '#332050' } : {}),
  };
}

// ============================================================
// BODIES. Front and back are the left half; the right half is mirrored and shaded.
// ============================================================
const BODIES: Record<ClassId, Record<View, string[]>> = {
  knight: {
    down: [
      '.......rq',
      '......Rrq',
      '....33Rrq',
      '...3443yy',
      '..34433yy',
      '..34333yy',
      '..YyyyyyY',
      '..2kkkkk3',
      '..2kkekk3',
      '..22kkkk3',
      '..1223k3k',
      '...12232k',
      '.44311122',
      '3443RrrrY',
      '33321234y',
      '122R1233y',
      'r11R1223y',
      'r33R5bbYy',
      'R22.23r2r',
    ],
    up: [
      '.......rq',
      '......Rrq',
      '....33Rrq',
      '...3443rq',
      '..34433rr',
      '..34333rr',
      '..YyyyyRr',
      '..222332R',
      '..2222332',
      '..1222233',
      '...112222',
      '....11112',
      '.443YyyyY',
      '3443rrrrq',
      '332Rrqrrr',
      '12RrrqrrR',
      '11RrqrrRr',
      '32RrqrrRr',
      '2RrrqrrRr',
    ],
    side: [
      '....Rrrq..........',
      '...Rrrrrrq........',
      '...Rrr33343.......',
      '..RRr3334443......',
      '..R.33334444......',
      '....33333443......',
      '....YyyyyyyyY.....',
      '....2222233kkk....',
      '....2222333kek....',
      '....1222233kkk....',
      '.....122223k3.....',
      '......1112222.....',
      '...Rr334431Y......',
      '..Rrrr34443234....',
      '..Rrrr23332234....',
      '.RRrrrR22212y3....',
      '.RrrrR.12211y2....',
      '.RrrR..bbb5bYy....',
      'RRrR...22r322.....',
    ],
  },
  rogue: {
    down: [
      '.......rr',
      '.....rrqq',
      '....rqqrr',
      '...rqrrRR',
      '..rqrRRkk',
      '..rqrRkkk',
      '..rrRkFFF',
      '..rrRfeff',
      '..RrRfeff',
      '..RrRxxXX',
      '...RRxxxX',
      '...RRxxxx',
      '..qrRoooo',
      '.qrrR5OoO',
      'qrrR5bn1b',
      'rrR.5nb1n',
      'rR5.bn1bb',
      '55..5YyYY',
      'ff..Rr5rR',
    ],
    up: [
      '.......rr',
      '.....rrqq',
      '....rqqrr',
      '...rqrrrr',
      '..rqrrrrR',
      '..rqrrrrR',
      '..rrrrrrR',
      '..rrrrrRr',
      '..RrrrrRr',
      '..RRrrRrr',
      '...RRRRRR',
      '...RooooO',
      '..qrrrrrr',
      '.qrrrrRrr',
      'qrrRrrrRr',
      'rrRrrqRrr',
      'rRRrrqrRr',
      '55RrrRrrR',
      'ffRrRRrRR',
    ],
    side: [
      '......rrqq........',
      '....rrqqqrr.......',
      '...rrqqrrrrr......',
      '..rrqrrrrrRRk.....',
      '..rrrrrrRRkkkk....',
      '.RrrrrrrRkkkkk....',
      '.R.rrrrRRkFFFF....',
      '...rrrrRRkffef....',
      '...RrrrRRfffeff...',
      '...RRrrrRxxXXX....',
      '....RRRRRxxxX.....',
      '..oo.RRRRxxx......',
      '.OOoooooooO.......',
      '...rrqqrr5b.......',
      '..Rrrqrrr5bn......',
      '..Rrr.rrRb1n......',
      '..RrR.555bn1......',
      '..RR..ff5YyY......',
      '......FfRr5r......',
    ],
  },
  mage: {
    down: [
      '........q',
      '.......rq',
      '......Rrq',
      '......rrq',
      '.....Rrrq',
      '.....YyyY',
      '.Rrrrrqqq',
      'Rrrqqqqqq',
      '...hhHhhH',
      '...hhfhff',
      '...hffeff',
      '...hffeff',
      '..hhFfffF',
      '.qrhRFfff',
      'qrrRrRyyo',
      'rrRRrrryo',
      'rrR.rrRro',
      'yyY.rrRro',
      'ff..YyyyY',
    ],
    up: [
      '........q',
      '.......rq',
      '......Rrq',
      '......rrq',
      '.....Rrrq',
      '.....YyyY',
      '.Rrrrrqqq',
      'Rrrqqqqqq',
      '.RRRRRRRR',
      '...hhhhHh',
      '...hhHhhh',
      '...hhHhHh',
      '..rhhhhHh',
      '.qrrHhHHh',
      'qrrRrRrrr',
      'rrRrrrrRr',
      'rrRrrqrRr',
      'yyYrrqrRr',
      'ffRYyyyyY',
    ],
    side: [
      '...rq.............',
      '...Rrqq...........',
      '....Rrrqq.........',
      '....RRrrqq........',
      '.....Rrrrqq.......',
      '.....YyyyyyY......',
      '.Rrrrrrrqqqqqq....',
      'Rrrrqqqqqqqqqqq...',
      '.RRRRRRRRRRRRRR...',
      '...hhhhhHhhF......',
      '...hhhhhhffef.....',
      '...hhHhhfffeff....',
      '...HhhhhFffff.....',
      '...HhhhrRFfF......',
      '...RHhqrrryo......',
      '..Rrrqqrrryo......',
      '..RrrRrrrrro......',
      '..RrrRyyyyro......',
      '..RYyyYfffyyY.....',
    ],
  },
  archer: {
    down: [
      '.......rr',
      '.....rrqq',
      '....rqqrr',
      '...rqrrRR',
      '..rqrRhhh',
      '..rqRhhhh',
      '..rrhhfhf',
      '..rrhffff',
      '..rrhfkff',
      '..RrRfkff',
      '...RRfffF',
      '....RRFff',
      '..qrrRRoo',
      '.qrrrroyo',
      'qrrR6nnrr',
      'rrR.nnbnn',
      'bn..nbnnn',
      '5b..5YyYY',
      'ff..rqRrr',
    ],
    up: [
      '.......rr',
      '.....rrqq',
      '....rqqrr',
      '...rqrrrr',
      '..rqrrrrR',
      '..rqrrrrR',
      '..rrrrrrR',
      '..rrrrrRr',
      '..rrrrrRr',
      '..RrrrrRr',
      '...RrrRrr',
      '....RRRRR',
      '..qrrrrrr',
      '.qrrrrRrr',
      'qrrRrrrRr',
      'rrRrrqrrR',
      'bnRrrqrrr',
      '5bRrqrrRr',
      'ffRrqrRrr',
    ],
    side: [
      '......rrqq........',
      '....rrqqqrr.......',
      '...rrqqrrrrr......',
      '..rrqrrrrrRRh.....',
      '..rrrrrrRhhhh.....',
      '.RrrrrrRhhhfff....',
      '.R.rrrrRhhffff....',
      '...rrrrRhhffkf....',
      '...RrrrRhfffkff...',
      '...RRrrRRfffff....',
      '....RRrrRFfff.....',
      '.....RRRRRFF......',
      '...rrrrrrooy......',
      '..Rrrqqrr6no......',
      '..Rrrqrrrnnnb.....',
      '..Rrr.nnbbnnn.....',
      '..RrR.5bbnnnb.....',
      '..RR..ff5YyYY.....',
      '......FfrrqRr.....',
    ],
  },
};

/** The lit side of the right half is one shade darker. */
const SHADED: Record<string, string> = { '4': '3', '3': '2', q: 'r', '6': 'n', w: 'a' };

// ============================================================
// FRAME BUILDING
// ============================================================
type Grid = string[][];
type Point = [number, number];

const newGrid = (margin = 0): Grid => {
  const size = SIZE + margin * 2;
  return Array.from({ length: size }, () => Array<string>(size).fill('.'));
};

function plot(g: Grid, x: number, y: number, ch: string): void {
  const margin = (g.length - SIZE) / 2;
  const px = Math.round(x) + margin;
  const py = Math.round(y) + margin;
  if (px >= 0 && py >= 0 && px < g.length && py < g.length) g[py][px] = ch;
}

/** Puts a layer on top of the frame with a dark outline around it. */
function stamp(target: Grid, layer: Grid): void {
  for (let y = 0; y < target.length; y++) {
    for (let x = 0; x < target.length; x++) {
      if (layer[y][x] !== '.') {
        target[y][x] = layer[y][x];
      } else if (
        (layer[y - 1]?.[x] ?? '.') !== '.' ||
        (layer[y + 1]?.[x] ?? '.') !== '.' ||
        (layer[y][x - 1] ?? '.') !== '.' ||
        (layer[y][x + 1] ?? '.') !== '.'
      ) {
        target[y][x] = 'k';
      }
    }
  }
}

function drawBody(
  g: Grid,
  classId: ClassId,
  view: View,
  dx: number,
  dy: number,
  lean = 0
): void {
  const rows = BODIES[classId][view];
  rows.forEach((row, y) => {
    const tilt = Math.round(lean * (1 - y / (rows.length - 1)));
    const right = view === 'side' ? '' : [...row].reverse().map((ch) => SHADED[ch] ?? ch).join('');
    [...row, ...right].forEach((ch, x) => {
      if (ch !== '.') plot(g, BODY_X + x + dx + tilt, BODY_Y + y + dy, ch);
    });
  });
}

const LEG_COLORS: Record<ClassId, [thigh: string, boot: string, toe: string]> = {
  knight: ['2', '3', '1'],
  rogue: ['5', 'b', '5'],
  mage: ['5', 'b', '5'],
  archer: ['b', 'n', '5'],
};

/** step: 0 standing, 1 and -1 the two strides. */
function drawLegs(g: Grid, classId: ClassId, view: View, step: number, dx: number): void {
  const [thigh, boot, toe] = LEG_COLORS[classId];
  const side = view === 'side';
  if (classId === 'mage') {
    // A robe down to the ground, boots peeking out under the hem
    const left = (side ? 9 : 10) + dx;
    const right = (side ? 20 : 21) + dx;
    const boots = side ? [13 + step * 2, 17 + step * 2] : [12, 18];
    boots.forEach((x, i) => {
      const lifted = step !== 0 && (i === 0) === step > 0;
      for (let n = 0; n < 2 + Number(side); n++) plot(g, x + n + dx, lifted ? 21 : 22, boot);
    });
    for (let y = LEGS_Y - 1; y <= 21; y++) {
      const flare = y - LEGS_Y;
      for (let x = left - Math.max(0, flare) + 1; x <= right + Math.max(0, flare) - 1; x++) {
        const fold = (x - dx + step + 40) % 4;
        const lit = x < 15 + dx;
        const ch = y === 21 ? (lit ? 'y' : 'Y') : fold === 0 ? 'R' : fold === 1 && lit ? 'q' : 'r';
        plot(g, x, y, ch);
      }
    }
    return;
  }
  const leg = (x: number, foot: number, far: boolean) => {
    for (let y = LEGS_Y - 1; y <= foot; y++) {
      const last = y === foot;
      const cols = last ? [toe, toe, toe] : y === LEGS_Y - 1 ? [thigh, thigh, thigh] : [boot, thigh, thigh];
      cols.forEach((ch, i) => plot(g, x + i + dx, y, far && !last ? toe : ch));
      if (last && side) plot(g, x + 3 + dx, y, toe);
    }
  };
  if (side) {
    leg(14 - step * 3, step < 0 ? 22 : 21 + Number(step === 0), true);
    leg(13 + step * 3, step > 0 ? 22 : 21 + Number(step === 0), false);
  } else {
    leg(11, step > 0 ? 21 : 22, false);
    leg(18, step < 0 ? 21 : 22, false);
  }
}

/** Walks from a point at an angle in degrees (0 right, 90 down) and plots across the line. */
function drawAlong(
  g: Grid,
  [x, y]: Point,
  degrees: number,
  length: number,
  across: (t: number) => string
): void {
  const a = (degrees * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  for (let t = 0; t <= length; t += 0.5) {
    const strip = across(t);
    [...strip].forEach((ch, i) => {
      const off = i - Math.floor(strip.length / 2);
      if (ch !== '.') plot(g, x + ux * t - uy * off, y + uy * t + ux * off, ch);
    });
  }
}

function drawWeapon(
  g: Grid,
  classId: ClassId,
  second: boolean,
  hand: Point,
  degrees: number,
  drawn = false,
  glow = false
): void {
  const a = (degrees * Math.PI) / 180;
  const at = (t: number, off = 0): Point => [
    hand[0] + Math.cos(a) * t - Math.sin(a) * off,
    hand[1] + Math.sin(a) * t + Math.cos(a) * off,
  ];
  if (classId === 'knight' && second) {
    // Warhammer: a long haft and a square steel head with a gold band
    drawAlong(g, at(-4), degrees, 15, (t) => (t < 1 ? 'Y' : t < 6 && (t * 2) % 4 < 2 ? '5' : 'n'));
    drawAlong(g, at(8.5), degrees, 5, (t) => (t < 0.5 ? '1222221' : t > 4.5 ? '3444443' : t > 1.5 && t < 3.5 ? '24yYy32' : '2433321'));
  } else if (classId === 'rogue' && second) {
    // Katana: a wrapped grip, a small guard and a long blade that bends back a little
    drawAlong(g, at(-4), degrees, 5, (t) => ((t * 2) % 3 < 1.5 ? 'x' : 'o'));
    drawAlong(g, at(1), degrees, 0.5, () => 'YyY');
    for (let t = 2; t <= 17; t += 0.5) {
      const bend = -((t - 2) * (t - 2)) / 90;
      plot(g, ...at(t, bend), t > 15.5 ? '4' : '3');
      if (t < 16) plot(g, ...at(t, bend + 1), '4');
    }
  } else if (classId === 'mage' && second) {
    // Flame staff: a black iron rod with a fire basket on top
    drawAlong(g, at(-7), degrees, 16, (t) => (t < 1 ? 'Y' : (t * 2) % 6 < 2 ? '2' : '1'));
    drawAlong(g, at(9), degrees, 2, (t) => (t < 1 ? 'YyY' : 'Y...Y'));
    const size = glow ? 5 : 3.5;
    for (let t = 0; t <= size + 1; t += 0.5) {
      const half = Math.max(0, Math.round((glow ? 2.4 : 1.7) * Math.sin(((t + 0.8) / (size + 1.8)) * Math.PI)));
      for (let off = -half; off <= half; off++) {
        const core = Math.abs(off) < half - 0.5 && t < size * 0.7;
        plot(g, ...at(10.5 + t, off), core ? (glow ? 'w' : 'y') : t > size * 0.75 ? 'v' : 'V');
      }
    }
  } else if (classId === 'archer' && second) {
    // Crossbow: a wooden stock with short steel arms across its front
    drawAlong(g, at(-6), degrees, 14, (t) => (t < 4 ? 'n6b' : t > 12.5 ? '3' : '6n'));
    const pull = drawn ? 0 : 5;
    for (const side of [-1, 1]) {
      for (let off = 0; off <= 6; off += 0.5) {
        plot(g, ...at(6.5 - (off * off) / 14, off * side), off > 5 ? 'y' : off < 1.5 ? '2' : '3');
      }
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        plot(g, ...at(4 + (pull - 4) * t, side * 6 * (1 - t)), 'a');
      }
    }
    if (drawn) drawAlong(g, at(0), degrees, 10, (t) => (t < 1.5 ? 'oo' : t > 8.5 ? '4' : '2'));
  } else if (classId === 'knight') {
    drawAlong(g, at(-2), degrees, 14.5, (t) => {
      if (t < 1) return 'y';
      if (t < 3) return 'b';
      if (t < 4) return 'yyyyy';
      return t > 13.5 ? '4' : '342'.slice(t > 12.5 ? 1 : 0);
    });
  } else if (classId === 'rogue') {
    drawAlong(g, at(-1), degrees, 8, (t) => (t < 2 ? 'b' : t < 2.5 ? 'YyY' : t > 7 ? '4' : '42'));
  } else if (classId === 'mage') {
    drawAlong(g, at(-7), degrees, 17, (t) => (t < 1 ? 'Y' : t > 15 ? 'yy' : (t * 2) % 5 < 2 ? 'n' : 'b'));
    const [ox, oy] = at(12.5);
    const r = glow ? 3 : 2;
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        const edge = Math.abs(x) + Math.abs(y);
        if (edge > r + 1) continue;
        plot(g, ox + x, oy + y, glow ? (edge < 3 ? 'w' : 'o') : x + y < -1 ? 'w' : x + y > 1 ? 'O' : 'o');
      }
    }
  } else {
    // The bow curves away from the hand; the string runs tip to tip
    const tips: Point[] = [at(-3, -8), at(-3, 8)];
    const pull = drawn ? at(-6) : at(-3);
    for (const tip of tips) {
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        plot(g, tip[0] + (pull[0] - tip[0]) * t, tip[1] + (pull[1] - tip[1]) * t, 'a');
      }
    }
    for (let off = -8; off <= 8; off += 0.5) {
      const bend = 1.5 - (off * off) / 14;
      const [x, y] = at(bend, off);
      plot(g, x, y, Math.abs(off) < 1.5 ? '5' : Math.abs(off) > 6.5 ? 'y' : 'n');
    }
    if (drawn) {
      drawAlong(g, at(-6), degrees, 13, (t) => (t < 1.5 ? 'oo' : t > 11.5 ? '4' : '6'));
    }
  }
}

const ARM_COLORS: Record<ClassId, [sleeve: string, light: string, hand: string]> = {
  knight: ['2', '3', '3'],
  rogue: ['r', 'q', 'f'],
  mage: ['r', 'q', 'f'],
  archer: ['r', 'q', 'f'],
};

function drawArm(g: Grid, classId: ClassId, from: Point, to: Point): void {
  const [sleeve, light, hand] = ARM_COLORS[classId];
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const degrees = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  drawAlong(g, from, degrees, length, (t) => (t > length - 1.5 ? hand + hand : light + sleeve));
}

interface Held {
  hand: Point;
  /** Left out for an empty hand. */
  angle?: number;
  /** The arm is drawn from here when it leaves its resting place. */
  shoulder?: Point;
  drawn?: boolean;
  /** The mage's orb flares while casting. */
  glow?: boolean;
  behind?: boolean;
}

interface Pose {
  step?: number;
  bodyX?: number;
  bodyY?: number;
  /** How far the head tips sideways while the feet stay put. */
  lean?: number;
  held: Held[];
}

const REST: Record<ClassId, Record<View, Held[]>> = {
  knight: {
    down: [{ hand: [6, 18], angle: -98 }],
    up: [{ hand: [25, 18], angle: -82 }],
    side: [{ hand: [20, 19], angle: -48, shoulder: [15, 16] }],
  },
  rogue: {
    down: [
      { hand: [7, 19], angle: 112 },
      { hand: [24, 19], angle: 68 },
    ],
    up: [
      { hand: [7, 19], angle: 112 },
      { hand: [24, 19], angle: 68 },
    ],
    side: [{ hand: [16, 19], angle: 28 }],
  },
  mage: {
    down: [{ hand: [25, 18], angle: -90 }],
    up: [{ hand: [6, 18], angle: -90 }],
    side: [{ hand: [21, 18], angle: -84, shoulder: [15, 17] }],
  },
  archer: {
    down: [{ hand: [24, 17], angle: 0 }],
    up: [{ hand: [7, 17], angle: 180 }],
    side: [{ hand: [23, 18], angle: 12, shoulder: [15, 16] }],
  },
};

/** Four pictures (wind-up, swing, hit, return; shots leave on the first one, so no wind-up there); the rogue has three for each hand. */
const ATTACKS: Record<ClassId, Record<View, Pose[]>> = {
  knight: {
    down: [
      { bodyX: -1, bodyY: 0, lean: -1, held: [{ hand: [5, 12], angle: -112, shoulder: [8, 16] }] },
      { bodyY: 1, step: 1, held: [{ hand: [8, 21], angle: 150, shoulder: [9, 17] }] },
      { bodyX: 1, bodyY: 2, lean: 1, step: 1, held: [{ hand: [19, 22], angle: 58, shoulder: [11, 19] }] },
      { bodyY: 1, held: [{ hand: [21, 20], angle: 20, shoulder: [11, 18] }] },
    ],
    up: [
      { bodyX: 1, bodyY: 1, lean: 1, held: [{ hand: [26, 17], angle: 25, shoulder: [23, 17] }] },
      { bodyY: 0, step: 1, held: [{ hand: [26, 12], angle: -28, shoulder: [23, 16] }] },
      { bodyX: -1, bodyY: -1, lean: -1, step: 1, held: [{ hand: [13, 5], angle: -106, shoulder: [21, 14], behind: true }] },
      { bodyX: -1, held: [{ hand: [6, 9], angle: -135, shoulder: [9, 16], behind: true }] },
    ],
    side: [
      { bodyX: -1, lean: -2, held: [{ hand: [8, 10], angle: -125, shoulder: [13, 15], behind: true }] },
      { bodyX: 1, lean: 1, step: 1, held: [{ hand: [24, 10], angle: -48, shoulder: [18, 16] }] },
      { bodyX: 2, bodyY: 1, lean: 2, step: 1.6, held: [{ hand: [23, 18], angle: 24, shoulder: [17, 16] }] },
      { bodyX: 1, bodyY: 1, lean: 1, step: 1, held: [{ hand: [20, 20], angle: 52, shoulder: [16, 16] }] },
    ],
  },
  rogue: {
    down: [
      { bodyX: -1, lean: -1, held: [{ hand: [24, 19], angle: 68 }, { hand: [3, 14], angle: 170, shoulder: [8, 16] }] },
      { bodyY: 1, step: 1, held: [{ hand: [25, 19], angle: 50 }, { hand: [9, 22], angle: 115, shoulder: [9, 17] }] },
      { bodyX: 1, bodyY: 1, lean: 1, held: [{ hand: [26, 18], angle: 20 }, { hand: [17, 22], angle: 62, shoulder: [10, 18] }] },
      { bodyX: 1, lean: 1, held: [{ hand: [8, 19], angle: 112 }, { hand: [28, 14], angle: 10, shoulder: [24, 16] }] },
      { bodyY: 1, step: -1, held: [{ hand: [6, 19], angle: 130 }, { hand: [22, 22], angle: 65, shoulder: [22, 17] }] },
      { bodyX: -1, bodyY: 1, lean: -1, held: [{ hand: [5, 18], angle: 160 }, { hand: [14, 22], angle: 118, shoulder: [21, 18] }] },
    ],
    up: [
      { bodyX: 1, bodyY: 1, lean: 1, held: [{ hand: [7, 19], angle: 112 }, { hand: [28, 16], angle: 10, shoulder: [24, 17] }] },
      { step: 1, held: [{ hand: [7, 19], angle: 125 }, { hand: [26, 9], angle: -55, shoulder: [23, 15] }] },
      { bodyX: -1, bodyY: -1, lean: -1, held: [{ hand: [6, 19], angle: 140 }, { hand: [19, 0], angle: -115, shoulder: [23, 13], behind: true }] },
      { bodyX: -1, bodyY: 1, lean: -1, held: [{ hand: [24, 19], angle: 68 }, { hand: [3, 16], angle: 170, shoulder: [7, 17] }] },
      { step: -1, held: [{ hand: [24, 19], angle: 55 }, { hand: [5, 9], angle: -125, shoulder: [8, 15] }] },
      { bodyX: 1, bodyY: -1, lean: 1, held: [{ hand: [25, 19], angle: 40 }, { hand: [12, 0], angle: -65, shoulder: [8, 13], behind: true }] },
    ],
    side: [
      { bodyX: -1, lean: -1, held: [{ hand: [9, 18], angle: 160, behind: true }, { hand: [14, 21], angle: 80, shoulder: [13, 17] }] },
      { bodyX: 1, lean: 1, step: 1, held: [{ hand: [9, 18], angle: 160, behind: true }, { hand: [22, 19], angle: 18, shoulder: [16, 17] }] },
      { bodyX: 1, lean: 1, step: 1, held: [{ hand: [9, 18], angle: 150, behind: true }, { hand: [22, 13], angle: -32, shoulder: [16, 16] }] },
      { bodyX: 1, step: 1, held: [{ hand: [23, 8], angle: -80, shoulder: [18, 15], behind: true }, { hand: [16, 19], angle: 60, shoulder: [15, 17] }] },
      { bodyX: 2, lean: 1, step: 1.6, held: [{ hand: [25, 13], angle: -15, shoulder: [18, 16], behind: true }, { hand: [12, 19], angle: 140, shoulder: [15, 17] }] },
      { bodyX: 2, bodyY: 1, lean: 2, step: 1.6, held: [{ hand: [24, 19], angle: 32, shoulder: [18, 17], behind: true }, { hand: [10, 18], angle: 165, shoulder: [15, 17] }] },
    ],
  },
  mage: {
    down: [
      { held: [{ hand: [25, 17], angle: 62, shoulder: [23, 16], glow: true }] },
      { bodyY: 1, lean: -1, held: [{ hand: [24, 19], angle: 104, shoulder: [23, 17], glow: true }] },
      { bodyY: 1, held: [{ hand: [25, 19], angle: 92, shoulder: [23, 17] }] },
      { bodyY: 0, held: [{ hand: [25, 17], angle: -30, shoulder: [22, 17] }] },
    ],
    up: [
      { held: [{ hand: [7, 11], angle: -92, shoulder: [9, 16], glow: true }] },
      { bodyY: -1, lean: 1, held: [{ hand: [10, 7], angle: -72, shoulder: [9, 15], glow: true }] },
      { bodyY: 0, held: [{ hand: [9, 9], angle: -80, shoulder: [9, 16] }] },
      { bodyY: 0, held: [{ hand: [6, 15], angle: -96, shoulder: [9, 17] }] },
    ],
    side: [
      { lean: 1, held: [{ hand: [21, 14], angle: -34, shoulder: [15, 17], glow: true }] },
      { bodyX: 1, bodyY: 1, lean: 2, held: [{ hand: [23, 16], angle: -8, shoulder: [16, 17], glow: true }] },
      { bodyX: 1, lean: 1, held: [{ hand: [22, 16], angle: -14, shoulder: [16, 17] }] },
      { bodyX: 0, held: [{ hand: [21, 17], angle: -50, shoulder: [15, 17] }] },
    ],
  },
  archer: {
    down: [
      { held: [{ hand: [16, 21], angle: 90, shoulder: [22, 16], drawn: true }, { hand: [15, 15], shoulder: [9, 16] }] },
      { bodyY: -1, held: [{ hand: [16, 22], angle: 90, shoulder: [22, 15] }, { hand: [4, 12], shoulder: [9, 15] }] },
      { held: [{ hand: [17, 22], angle: 84, shoulder: [22, 16] }, { hand: [4, 15], shoulder: [9, 16] }] },
      { bodyX: 1, held: [{ hand: [21, 20], angle: 55, shoulder: [23, 16] }, { hand: [6, 7], shoulder: [9, 15] }] },
    ],
    up: [
      { bodyY: 1, held: [{ hand: [16, -1], angle: -90, shoulder: [23, 14], drawn: true, behind: true }] },
      { bodyY: 2, held: [{ hand: [16, -2], angle: -90, shoulder: [24, 14], behind: true }, { hand: [28, 13], shoulder: [23, 17] }] },
      { bodyY: 1, held: [{ hand: [16, -1], angle: -94, shoulder: [24, 14], behind: true }, { hand: [28, 16], shoulder: [23, 17] }] },
      { held: [{ hand: [4, 14], angle: -165, shoulder: [8, 16], behind: true }, { hand: [24, 7], shoulder: [23, 15] }] },
    ],
    side: [
      { held: [{ hand: [24, 16], angle: 0, shoulder: [15, 16], drawn: true }, { hand: [17, 16], shoulder: [13, 16] }] },
      { bodyX: -1, lean: -1, held: [{ hand: [24, 15], angle: -4, shoulder: [14, 16] }, { hand: [6, 15], shoulder: [12, 16] }] },
      { bodyX: -1, held: [{ hand: [23, 16], angle: 4, shoulder: [14, 16] }, { hand: [7, 18], shoulder: [12, 16] }] },
      { held: [{ hand: [23, 18], angle: 16, shoulder: [15, 16] }, { hand: [8, 10], shoulder: [13, 15] }] },
    ],
  },
};

/** Resting and attack poses that differ with the second weapon in hand. */
const SECOND_REST: Partial<Record<ClassId, Record<View, Held[]>>> = {
  knight: {
    down: [{ hand: [6, 17], angle: -100 }],
    up: [{ hand: [25, 17], angle: -80 }],
    side: [{ hand: [19, 19], angle: -58, shoulder: [15, 16] }],
  },
  rogue: {
    down: [{ hand: [7, 18], angle: 128 }],
    up: [{ hand: [24, 18], angle: 52 }],
    side: [{ hand: [16, 19], angle: 158, shoulder: [15, 17] }],
  },
  archer: {
    down: [{ hand: [21, 19], angle: 62, shoulder: [23, 16] }],
    up: [{ hand: [8, 14], angle: -118, shoulder: [9, 16], behind: true }],
    side: [{ hand: [21, 18], angle: 14, shoulder: [15, 16] }],
  },
};

const SECOND_ATTACKS: Partial<Record<ClassId, Record<View, Pose[]>>> = {
  // The hammer goes up over the head, falls and stays down for a moment
  knight: {
    down: [
      { bodyX: -1, bodyY: -1, lean: -1, held: [{ hand: [7, 8], angle: -118, shoulder: [8, 15] }] },
      { bodyY: 0, step: 1, held: [{ hand: [8, 16], angle: 165, shoulder: [9, 16] }] },
      { bodyX: 1, bodyY: 3, lean: 1, step: 1, held: [{ hand: [15, 22], angle: 84, shoulder: [10, 19] }] },
      { bodyX: 1, bodyY: 2, held: [{ hand: [17, 21], angle: 70, shoulder: [10, 18] }] },
    ],
    up: [
      { bodyX: 1, bodyY: 2, lean: 1, held: [{ hand: [26, 18], angle: 42, shoulder: [23, 18] }] },
      { bodyY: 0, step: 1, held: [{ hand: [27, 12], angle: -20, shoulder: [23, 16] }] },
      { bodyX: -1, bodyY: -2, lean: -1, step: 1, held: [{ hand: [17, 4], angle: -92, shoulder: [21, 13], behind: true }] },
      { bodyX: -1, bodyY: -1, held: [{ hand: [15, 5], angle: -100, shoulder: [20, 14], behind: true }] },
    ],
    side: [
      { bodyX: -1, bodyY: -1, lean: -2, held: [{ hand: [10, 8], angle: -132, shoulder: [13, 15], behind: true }] },
      { bodyX: 1, lean: 0, step: 1, held: [{ hand: [20, 6], angle: -70, shoulder: [17, 15] }] },
      { bodyX: 2, bodyY: 2, lean: 3, step: 1.6, held: [{ hand: [24, 18], angle: 18, shoulder: [17, 17] }] },
      { bodyX: 2, bodyY: 2, lean: 2, step: 1.6, held: [{ hand: [23, 20], angle: 28, shoulder: [17, 17] }] },
    ],
  },
  rogue: {
    down: [
      { bodyX: -1, lean: -1, held: [{ hand: [5, 15], angle: 178, shoulder: [8, 16] }] },
      { bodyY: 1, step: 1, held: [{ hand: [9, 21], angle: 128, shoulder: [9, 17] }] },
      { bodyX: 1, bodyY: 2, lean: 1, step: 1, held: [{ hand: [19, 22], angle: 52, shoulder: [11, 18] }] },
      { bodyX: 1, bodyY: 1, held: [{ hand: [22, 19], angle: 12, shoulder: [11, 17] }] },
    ],
    up: [
      { bodyX: 1, bodyY: 1, lean: 1, held: [{ hand: [26, 17], angle: 8, shoulder: [23, 17] }] },
      { step: 1, held: [{ hand: [25, 10], angle: -42, shoulder: [23, 15] }] },
      { bodyX: -1, bodyY: -1, lean: -1, step: 1, held: [{ hand: [14, 4], angle: -118, shoulder: [21, 13], behind: true }] },
      { bodyX: -1, held: [{ hand: [7, 9], angle: -160, shoulder: [9, 15], behind: true }] },
    ],
    side: [
      { bodyX: -1, lean: -1, held: [{ hand: [10, 15], angle: -150, shoulder: [13, 16], behind: true }] },
      { bodyX: 1, lean: 1, step: 1, held: [{ hand: [23, 11], angle: -46, shoulder: [17, 16] }] },
      { bodyX: 2, bodyY: 1, lean: 2, step: 1.6, held: [{ hand: [24, 17], angle: 16, shoulder: [17, 17] }] },
      { bodyX: 1, bodyY: 1, lean: 1, step: 1, held: [{ hand: [20, 20], angle: 62, shoulder: [16, 17] }] },
    ],
  },
  // The crossbow kicks back, then the string is drawn again
  archer: {
    down: [
      { held: [{ hand: [16, 20], angle: 90, shoulder: [22, 16], drawn: true }, { hand: [15, 17], shoulder: [9, 16] }] },
      { bodyY: -2, held: [{ hand: [16, 17], angle: 90, shoulder: [22, 15] }, { hand: [15, 14], shoulder: [9, 15] }] },
      { bodyY: -1, held: [{ hand: [16, 18], angle: 88, shoulder: [22, 15] }, { hand: [15, 15], shoulder: [9, 15] }] },
      { held: [{ hand: [17, 20], angle: 80, shoulder: [22, 16] }, { hand: [15, 21], shoulder: [9, 16] }] },
    ],
    up: [
      { bodyY: 1, held: [{ hand: [16, 1], angle: -90, shoulder: [23, 14], drawn: true, behind: true }] },
      { bodyY: 3, held: [{ hand: [16, 4], angle: -90, shoulder: [24, 15], behind: true }] },
      { bodyY: 2, held: [{ hand: [16, 3], angle: -92, shoulder: [24, 15], behind: true }] },
      { held: [{ hand: [11, 6], angle: -108, shoulder: [9, 16], behind: true }] },
    ],
    side: [
      { held: [{ hand: [22, 16], angle: 0, shoulder: [15, 16], drawn: true }, { hand: [18, 17], shoulder: [13, 17] }] },
      { bodyX: -2, lean: -2, held: [{ hand: [19, 15], angle: -10, shoulder: [13, 16] }, { hand: [15, 16], shoulder: [11, 16] }] },
      { bodyX: -1, lean: -1, held: [{ hand: [20, 16], angle: -4, shoulder: [14, 16] }, { hand: [16, 17], shoulder: [12, 16] }] },
      { held: [{ hand: [21, 17], angle: 10, shoulder: [15, 16] }, { hand: [22, 19], shoulder: [13, 16] }] },
    ],
  },
};

function buildGrid(classId: ClassId, view: View, pose: Pose, margin = 0, second = false): Grid {
  const { step = 0, bodyX = 0, bodyY = 0, lean = 0, held } = pose;
  const g = newGrid(margin);
  const layer = (draw: (l: Grid) => void) => {
    const l = newGrid(margin);
    draw(l);
    stamp(g, l);
  };
  const hold = (h: Held) => {
    const { angle } = h;
    if (angle !== undefined) layer((l) => drawWeapon(l, classId, second, h.hand, angle, h.drawn, h.glow));
    if (h.shoulder) layer((l) => drawArm(l, classId, h.shoulder!, h.hand));
  };
  held.filter((h) => h.behind).forEach(hold);
  layer((l) => {
    drawLegs(l, classId, view, step, bodyX);
    drawBody(l, classId, view, bodyX, bodyY, lean);
  });
  held.filter((h) => !h.behind).forEach(hold);
  return g;
}

function shiftHeld(held: Held[], dy: number): Held[] {
  return held.map((h) => ({
    ...h,
    hand: [h.hand[0], h.hand[1] + dy],
    shoulder: h.shoulder && [h.shoulder[0], h.shoulder[1] + dy],
  }));
}

function makeCanvas(size = SIZE): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}

function paint(g: Grid, colors: Colors, flip: boolean, flash?: string): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(g.length);
  g.forEach((row, y) =>
    row.forEach((ch, x) => {
      if (ch === '.') return;
      ctx.fillStyle = flash ?? colors[ch] ?? colors.k;
      ctx.fillRect(flip ? g.length - 1 - x : x, y, 1, 1);
    })
  );
  return canvas;
}

/** `render` draws one picture; it runs twice, the second time all white for hit flashes. */
function makeVariant(render: (flash?: string) => HTMLCanvasElement): SpriteVariant {
  const canvas = render();
  return { canvas, flash: render(PALETTE.w), width: canvas.width, height: canvas.height };
}

function buildSet(classId: ClassId, colors: Colors, second: boolean): HeroSpriteSet {
  const restHeld = (second && SECOND_REST[classId]) || REST[classId];
  const attacks = (second && SECOND_ATTACKS[classId]) || ATTACKS[classId];
  const frame = (view: View, pose: Pose, flip = false, margin = 0) => {
    const g = buildGrid(classId, view, pose, margin, second);
    return makeVariant((flash) => paint(g, colors, flip, flash));
  };
  const rest = (view: View, step = 0, bodyY = 0): Pose => ({
    step,
    bodyY,
    held: shiftHeld(restHeld[view], bodyY),
  });
  const walk = (view: View, flip = false) =>
    [rest(view), rest(view, 1, 1), rest(view), rest(view, -1, 1)].map((p) => frame(view, p, flip));
  const idle = (view: View, flip = false) =>
    [rest(view), rest(view, 0, 1)].map((p) => frame(view, p, flip));
  const attack = (view: View, flip = false) => {
    const frames = attacks[view].map((p) => frame(view, p, flip, ATTACK_MARGIN));
    // Mirrored, the rogue's first hand becomes the upper one
    return frames.length === 6 && flip ? [...frames.slice(3), ...frames.slice(0, 3)] : frames;
  };

  /** Leans or topples the standing frame around its feet. */
  const bend = (
    view: View,
    flip: boolean,
    move: (ctx: CanvasRenderingContext2D) => void,
    extra?: (ctx: CanvasRenderingContext2D, flash?: string) => void,
    step = 0
  ) => {
    const g = buildGrid(classId, view, rest(view, step), 0, second);
    return makeVariant((flash) => {
      const [canvas, ctx] = makeCanvas();
      extra?.(ctx, flash);
      ctx.translate(SIZE / 2, 23);
      move(ctx);
      ctx.drawImage(paint(g, colors, flip, flash), -SIZE / 2, -23);
      return canvas;
    });
  };
  const dash = (view: View, flip = false) =>
    bend(
      view,
      flip,
      (ctx) => {
        if (view === 'side') ctx.transform(1, 0, flip ? 0.25 : -0.25, 0.92, flip ? 2 : -2, 0);
        else ctx.scale(view === 'up' ? 0.94 : 1.04, view === 'up' ? 1 : 0.92);
      },
      (ctx, flash) => {
        ctx.fillStyle = flash ?? PALETTE.w;
        const streaks =
          view === 'side'
            ? [[0, 8, 6, 1], [1, 14, 7, 1], [0, 20, 5, 1]]
            : [[8, view === 'up' ? 24 : 0, 1, 6], [16, view === 'up' ? 25 : 0, 1, 6], [23, view === 'up' ? 24 : 0, 1, 6]];
        for (const [x, y, w, h] of streaks) ctx.fillRect(flip ? SIZE - x - w : x, y, w, h);
      },
      view === 'side' ? 1 : 0
    );
  const hurt = (view: View, flip = false) =>
    bend(view, flip, (ctx) => ctx.rotate(view === 'side' ? (flip ? 0.22 : -0.22) : 0.14));

  return {
    down: walk('down'),
    up: walk('up'),
    side: walk('side'),
    sideFlip: walk('side', true),
    downIdle: idle('down'),
    upIdle: idle('up'),
    sideIdle: idle('side'),
    sideIdleFlip: idle('side', true),
    attackDown: attack('down'),
    attackUp: attack('up'),
    attackSide: attack('side'),
    attackSideFlip: attack('side', true),
    dashDown: dash('down'),
    dashUp: dash('up'),
    dashSide: dash('side'),
    dashSideFlip: dash('side', true),
    hurtDown: hurt('down'),
    hurtUp: hurt('up'),
    hurtSide: hurt('side'),
    hurtSideFlip: hurt('side', true),
    downed: bend('side', false, (ctx) => {
      ctx.translate(10, -5);
      ctx.rotate(-Math.PI / 2);
    }),
  };
}

const cachedSets = new Map<string, HeroSpriteSet>();

/** `hand` picks one hand's cut for the rogue; without it both play in turn. */
export function getAttackFrame<T>(frames: T[], progress: number, hand?: number): T {
  if (frames.length === 6) {
    const second = hand === undefined ? progress >= 0.4 : hand % 2 === 1;
    const p = hand !== undefined ? progress : second ? (progress - 0.4) / 0.6 : progress / 0.4;
    return frames[(second ? 3 : 0) + (p < 0.1 ? 0 : p < 0.38 ? 1 : 2)];
  }
  return frames[progress < 0.14 ? 0 : progress < 0.32 ? 1 : progress < 0.76 ? 2 : 3];
}

export function getHeroSpritesForClassAndSlot(
  classId: ClassId,
  slot: number,
  useSlotColor = false,
  weapon?: WeaponId
): HeroSpriteSet {
  const idx = ((slot % 4) + 4) % 4;
  const cloth = useSlotColor || idx !== 0 ? idx : null;
  const second = isSecondWeapon(classId, weapon);
  const key = `${classId}:${cloth}:${second}`;
  let set = cachedSets.get(key);
  if (!set) {
    set = buildSet(classId, heroColors(classId, cloth), second);
    cachedSets.set(key, set);
  }
  return set;
}
