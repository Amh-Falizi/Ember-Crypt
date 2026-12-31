import { PALETTE_HEX } from './palette';
import type { Vec2 } from './rules';
import {
  ARROW_FALL_SECONDS,
  getRingRadius,
  RING_SECONDS,
  SLAM_RADIUS,
  SpecialFx,
  SpecialFxEvent,
} from './specials';
import { DICE_TUMBLE_SECONDS, isDiceWin, SURPRISE_DEFS, SurpriseRoom, SURVIVE_SECONDS } from './surpriseRooms';
import { drawMiniText } from './worldEffectsRenderer';

/** Drawings for the special moves and the surprise rooms, shared by solo and co-op. */

export interface SpecialVisual extends SpecialFxEvent {
  age: number;
  duration: number;
  seed: number;
}

const DURATIONS: Partial<Record<SpecialFx, number>> = {
  leap: 0.3,
  slam: 1.1,
  aftershock: 1.3,
  vanish: 0.7,
  strike: 0.34,
  ring: RING_SECONDS + 0.12,
  arrow: ARROW_FALL_SECONDS,
  arrow_hit: 0.9,
};

export function createSpecialVisual(event: SpecialFxEvent): SpecialVisual | null {
  const duration = DURATIONS[event.fx];
  return duration ? { ...event, age: 0, duration, seed: Math.floor(Math.random() * 1000) } : null;
}

export function stepSpecialVisuals(visuals: SpecialVisual[], dt: number): SpecialVisual[] {
  for (const v of visuals) v.age += dt;
  return visuals.filter((v) => v.age < v.duration);
}

/** The same "random" number every frame for one part of one drawing. */
const noise = (seed: number, i: number) => {
  const n = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
  return n - Math.floor(n);
};

const dot = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h = w) =>
  ctx.fillRect(Math.round(x), Math.round(y), w, h);

/** Under the heroes and foes: broken floor, scorched marks, shadows of falling arrows. */
export function drawSpecialGround(ctx: CanvasRenderingContext2D, visuals: readonly SpecialVisual[]): void {
  for (const v of visuals) {
    const p = v.age / v.duration;
    ctx.save();
    if (v.fx === 'slam' || v.fx === 'aftershock') drawCracks(ctx, v, p);
    else if (v.fx === 'arrow') {
      ctx.globalAlpha = 0.25 + p * 0.4;
      ctx.fillStyle = PALETTE_HEX.ink;
      const r = Math.round(2 + p * 4);
      dot(ctx, v.x - r, v.y - 1, r * 2, 3);
    } else if (v.fx === 'arrow_hit') {
      // The arrow stays in the floor for a moment
      ctx.globalAlpha = Math.min(1, (1 - p) * 2.5);
      const x = Math.round(v.x);
      const y = Math.round(v.y);
      ctx.fillStyle = PALETTE_HEX.ink;
      dot(ctx, x - 2, y, 5, 2);
      ctx.fillStyle = PALETTE_HEX.wood;
      dot(ctx, x, y - 8, 1, 9);
      ctx.fillStyle = PALETTE_HEX.crimson;
      dot(ctx, x - 1, y - 10, 1, 3);
      dot(ctx, x + 1, y - 10, 1, 3);
    }
    ctx.restore();
  }
}

function drawCracks(ctx: CanvasRenderingContext2D, v: SpecialVisual, p: number): void {
  const grow = Math.min(1, v.age / 0.12);
  const wider = (v.radius ?? SLAM_RADIUS) / SLAM_RADIUS;
  ctx.globalAlpha = Math.min(1, (1 - p) * 1.8);
  for (let i = 0; i < 9; i++) {
    let a = (i / 9) * Math.PI * 2 + noise(v.seed, i) * 0.5;
    let x = v.x;
    let y = v.y + 4;
    const steps = Math.round((7 + noise(v.seed, i + 20) * 4) * grow * wider);
    for (let s = 0; s < steps; s++) {
      a += (noise(v.seed, i * 13 + s) - 0.5) * 0.9;
      const nx = x + Math.cos(a) * 6;
      const ny = y + Math.sin(a) * 5;
      const wide = s < steps / 2;
      ctx.lineWidth = wide ? 3 : 2;
      ctx.strokeStyle = PALETTE_HEX.ink;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      // Ember light shows through the widest part while it is fresh
      if (wide && p < 0.55) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = p < 0.2 ? PALETTE_HEX.gold : PALETTE_HEX.ember;
        ctx.stroke();
      }
      x = nx;
      y = ny;
    }
  }
}

/** Over the heroes and foes: fire, arrows in the air, dust and blades. */
export function drawSpecialAir(ctx: CanvasRenderingContext2D, visuals: readonly SpecialVisual[]): void {
  for (const v of visuals) {
    const p = v.age / v.duration;
    ctx.save();
    if (v.fx === 'slam' || v.fx === 'aftershock') drawDust(ctx, v);
    else if (v.fx === 'ring') drawFireRing(ctx, v, p);
    else if (v.fx === 'arrow') drawFallingArrow(ctx, v, p);
    else if (v.fx === 'vanish') drawSmoke(ctx, v, p);
    else if (v.fx === 'strike') drawStrike(ctx, v, p);
    ctx.restore();
  }
}

/** Rubble and dust thrown outward by the slam. */
function drawDust(ctx: CanvasRenderingContext2D, v: SpecialVisual): void {
  const p = v.age / 0.42;
  if (p >= 1) return;
  const out = 1 - (1 - p) * (1 - p);
  ctx.globalAlpha = (1 - p) * 0.9;
  const reach = v.radius ?? SLAM_RADIUS;
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2 + noise(v.seed, i) * 0.2;
    const r = 8 + reach * out * (0.82 + noise(v.seed, i + 40) * 0.25);
    const size = Math.max(1, Math.round((3 + noise(v.seed, i + 80) * 4) * (1 - p * 0.6)));
    ctx.fillStyle = i % 3 === 0 ? PALETTE_HEX.bone : i % 3 === 1 ? PALETTE_HEX.steel : '#6b5d7a';
    dot(ctx, v.x + Math.cos(a) * r - size / 2, v.y + 4 + Math.sin(a) * r * 0.8 - size / 2, size);
  }
  for (let i = 0; i < 10; i++) {
    const a = noise(v.seed, i + 120) * Math.PI * 2;
    const r = 10 + 44 * out * noise(v.seed, i + 140);
    const lift = Math.sin(p * Math.PI) * (12 + noise(v.seed, i + 160) * 16);
    ctx.fillStyle = PALETTE_HEX.ink;
    dot(ctx, v.x + Math.cos(a) * r - 2, v.y + Math.sin(a) * r - lift - 2, 4);
    ctx.fillStyle = PALETTE_HEX.steel;
    dot(ctx, v.x + Math.cos(a) * r - 1, v.y + Math.sin(a) * r - lift - 1, 2);
  }
}

function drawFireRing(ctx: CanvasRenderingContext2D, v: SpecialVisual, p: number): void {
  const r = getRingRadius(v.age, v.radius);
  const tongues = Math.max(12, Math.round(r * 0.7));
  const flicker = Math.floor(v.age * 30);
  ctx.globalAlpha = p > 0.75 ? (1 - p) * 4 : 1;
  // Back to front, so the near side of the ring covers the far side
  const order = Array.from({ length: tongues }, (_, i) => (i / tongues) * Math.PI * 2).sort(
    (a, b) => Math.sin(a) - Math.sin(b)
  );
  order.forEach((a, i) => {
    const x = Math.round(v.x + Math.cos(a) * r);
    const y = Math.round(v.y + 3 + Math.sin(a) * r);
    const h = 9 + Math.round(noise(v.seed + flicker, i) * 8);
    ctx.fillStyle = PALETTE_HEX.crimson;
    dot(ctx, x - 3, y - h + 4, 7, h - 2);
    ctx.fillStyle = PALETTE_HEX.ember;
    dot(ctx, x - 2, y - h + 2, 5, h - 1);
    ctx.fillStyle = PALETTE_HEX.gold;
    dot(ctx, x - 1, y - h + 6, 3, h - 6);
    ctx.fillStyle = '#fff3b0';
    dot(ctx, x, y - 3, 1, 3);
  });
}

function drawFallingArrow(ctx: CanvasRenderingContext2D, v: SpecialVisual, p: number): void {
  const x = Math.round(v.x);
  const y = Math.round(v.y - (1 - p) * 130);
  ctx.fillStyle = 'rgba(244, 238, 220, 0.35)';
  dot(ctx, x, y - 34, 1, 24);
  ctx.fillStyle = PALETTE_HEX.ink;
  dot(ctx, x - 1, y - 12, 3, 12);
  ctx.fillStyle = PALETTE_HEX.wood;
  dot(ctx, x, y - 12, 1, 10);
  ctx.fillStyle = PALETTE_HEX.crimson;
  dot(ctx, x - 1, y - 13, 3, 2);
  ctx.fillStyle = PALETTE_HEX.bone;
  dot(ctx, x - 1, y - 3, 3, 2);
  dot(ctx, x, y - 1, 1, 2);
}

function drawSmoke(ctx: CanvasRenderingContext2D, v: SpecialVisual, p: number): void {
  for (let i = 0; i < 16; i++) {
    const a = noise(v.seed, i) * Math.PI * 2;
    const r = 3 + p * (10 + noise(v.seed, i + 30) * 14);
    const size = Math.max(1, Math.round((8 - noise(v.seed, i + 60) * 4) * (1 - p)));
    ctx.globalAlpha = (1 - p) * 0.8;
    ctx.fillStyle = i % 3 === 0 ? '#5a2f86' : i % 3 === 1 ? '#2a1a3c' : PALETTE_HEX.violet;
    dot(ctx, v.x + Math.cos(a) * r - size / 2, v.y - 6 + Math.sin(a) * r * 0.7 - p * 10 - size / 2, size);
  }
}

/** A dark line from where the Rogue was, then two crossing cuts on the foe. */
function drawStrike(ctx: CanvasRenderingContext2D, v: SpecialVisual, p: number): void {
  if (v.from) {
    ctx.globalAlpha = Math.max(0, 1 - p * 1.8);
    for (const [width, color] of [[4, '#2a1a3c'], [2, PALETTE_HEX.violet]] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(Math.round(v.from.x), Math.round(v.from.y - 3));
      ctx.lineTo(Math.round(v.x), Math.round(v.y - 3));
      ctx.stroke();
    }
  }
  const reach = 20 * Math.min(1, p * 5);
  const thick = Math.max(1, Math.round(5 * (1 - p)));
  ctx.globalAlpha = Math.min(1, (1 - p) * 2);
  for (const side of [-1, 1]) {
    if (side === 1 && p < 0.18) continue;
    for (const [width, color] of [[thick + 2, PALETTE_HEX.violet], [thick, '#fff8ff']] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(v.x - reach * side, v.y - 4 - reach * 0.7);
      ctx.lineTo(v.x + reach * side, v.y - 4 + reach * 0.7);
      ctx.stroke();
    }
  }
}

/** A slow light at the feet of a hero whose special move is ready. */
export function drawSpecialReady(ctx: CanvasRenderingContext2D, hero: Vec2, accent: string, elapsed: number): void {
  const pulse = Math.sin(elapsed * 6) * 0.5 + 0.5;
  const x = Math.round(hero.x);
  const y = Math.round(hero.y) + 5;
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.45 + pulse * 0.4;
  ctx.beginPath();
  ctx.ellipse(x, y, 10 + pulse * 2, 4.5 + pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = accent;
  for (let i = 0; i < 4; i++) {
    const rise = (elapsed * 0.9 + i / 4) % 1;
    ctx.globalAlpha = (1 - rise) * 0.9;
    dot(ctx, x + Math.cos(i * 2.4 + elapsed) * 9, y - rise * 18, 1, 2);
  }
  ctx.restore();
}

// ------------------------------------------------------------
// Surprise rooms
// ------------------------------------------------------------

/** The light of the room and what stands in the middle, on the floor. */
const ROOM_LIGHT: Partial<Record<SurpriseRoom['kind'], string>> = {
  trapped_soul: '#2f6f9c',
  mirror: '#6a35a8',
  gambler: '#7a4a1c',
  blackout: '#101830',
};

export function drawSurpriseRoom(
  ctx: CanvasRenderingContext2D,
  room: SurpriseRoom,
  elapsed: number,
  /** The hero as the dark mirror shows them. */
  reflection?: HTMLCanvasElement
): void {
  const awake = room.phase === 'fight';
  ctx.save();
  ctx.globalAlpha = awake ? 0.14 + Math.sin(elapsed * 5) * 0.05 : 0.1;
  ctx.fillStyle = ROOM_LIGHT[room.kind] ?? PALETTE_HEX.crimson;
  ctx.fillRect(16, 32, 288, 128);
  ctx.restore();
  if (room.kind === 'trapped_soul') drawSoul(ctx, room, elapsed);
  if (room.kind === 'mirror') drawMirror(ctx, room, elapsed, reflection);
  if (room.kind === 'gambler') drawGambler(ctx, room, elapsed);
}

/** A tall mirror on clawed feet. Once the shadow is out, the frame stands empty over its glass. */
function drawMirror(
  ctx: CanvasRenderingContext2D,
  room: SurpriseRoom,
  elapsed: number,
  reflection?: HTMLCanvasElement
): void {
  const x = 160;
  const top = 40;
  const whole = room.phase === 'waiting';
  ctx.save();
  ctx.fillStyle = 'rgba(13, 8, 20, 0.55)';
  dot(ctx, x - 20, top + 47, 40, 5);
  if (whole) {
    ctx.globalAlpha = 0.14 + Math.sin(elapsed * 2.2) * 0.05;
    ctx.fillStyle = PALETTE_HEX.violet;
    ctx.beginPath();
    ctx.ellipse(x, top + 24, 32, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Frame: an arch in three shades, with a jewel at the top and claws below
  ctx.fillStyle = PALETTE_HEX.ink;
  dot(ctx, x - 17, top + 5, 34, 44);
  dot(ctx, x - 13, top + 1, 26, 6);
  dot(ctx, x - 7, top - 3, 14, 6);
  ctx.fillStyle = '#4b3a63';
  dot(ctx, x - 16, top + 6, 32, 42);
  dot(ctx, x - 12, top + 2, 24, 5);
  ctx.fillStyle = '#7d6a9c';
  dot(ctx, x - 16, top + 6, 2, 42);
  dot(ctx, x - 12, top + 2, 24, 1);
  dot(ctx, x - 6, top - 2, 12, 4);
  ctx.fillStyle = '#c92a3e';
  dot(ctx, x - 2, top - 1, 4, 3);
  ctx.fillStyle = '#ff8a94';
  dot(ctx, x - 2, top - 1, 1, 1);
  for (const side of [-1, 1]) {
    for (const row of [14, 26, 38]) {
      ctx.fillStyle = '#b9a4d8';
      dot(ctx, x + side * 14 - 1, top + row, 2, 2);
    }
    ctx.fillStyle = PALETTE_HEX.ink;
    dot(ctx, x + side * 15 - 4, top + 46, 8, 5);
    ctx.fillStyle = '#7d6a9c';
    dot(ctx, x + side * 15 - 3, top + 47, 6, 2);
  }
  // Glass
  ctx.fillStyle = PALETTE_HEX.ink;
  dot(ctx, x - 12, top + 7, 24, 39);
  if (whole) {
    ctx.fillStyle = '#1b1236';
    dot(ctx, x - 11, top + 8, 22, 37);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 11, top + 8, 22, 37);
    ctx.clip();
    if (reflection) {
      // It breathes a little slower than the hero does
      const late = Math.round(Math.sin(elapsed * 1.3) * 0.8);
      ctx.drawImage(reflection, Math.round(x - reflection.width / 2), Math.round(top + 45 - reflection.height * 0.86 + late));
    }
    ctx.fillStyle = 'rgba(201, 184, 255, 0.16)';
    const slide = ((elapsed * 9) % 60) - 12;
    for (let row = 0; row < 37; row++) dot(ctx, x - 11 + slide - row * 0.5, top + 8 + row, 5, 1);
    ctx.restore();
  } else {
    // Splinters left in the frame, and the rest on the floor
    ctx.fillStyle = '#5d4a86';
    for (const [sx, sy, w, h] of [[-11, 8, 5, 3], [-11, 11, 2, 6], [6, 8, 5, 2], [9, 10, 2, 8], [-11, 41, 7, 4], [5, 42, 6, 3]]) {
      dot(ctx, x + sx, top + sy, w, h);
    }
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#c9b8ff' : '#5d4a86';
      const size = 1 + Math.floor(noise(7, i + 50) * 3);
      dot(ctx, x + (noise(7, i) - 0.5) * 66, top + 50 + noise(7, i + 20) * 18, size, Math.max(1, size - 1));
    }
  }
  ctx.restore();
}

/** Which squares of a die's 3 by 3 face carry a pip. */
const PIPS: Record<number, readonly (readonly [number, number])[]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
};

function drawDie(ctx: CanvasRenderingContext2D, x: number, y: number, face: number, his: boolean): void {
  ctx.fillStyle = PALETTE_HEX.ink;
  dot(ctx, x - 7, y - 7, 14, 15);
  ctx.fillStyle = his ? '#7c1f30' : '#b9b09a';
  dot(ctx, x - 6, y - 6, 12, 13);
  ctx.fillStyle = his ? '#c92a3e' : PALETTE_HEX.bone;
  dot(ctx, x - 6, y - 6, 12, 11);
  ctx.fillStyle = his ? '#ffe3c2' : PALETTE_HEX.ink;
  for (const [px, py] of PIPS[face]) dot(ctx, x - 5 + px * 4, y - 5 + py * 3.5, 2, 2);
}

/** A dead man in a wide hat behind a small table. He leaves when the dice are his again. */
function drawGambler(ctx: CanvasRenderingContext2D, room: SurpriseRoom, elapsed: number): void {
  const x = 160;
  const y = 84;
  const roll = room.roll;
  const here = room.phase === 'waiting' || Boolean(roll);
  const tumbling = Boolean(roll && roll.time < DICE_TUMBLE_SECONDS);
  ctx.save();
  if (here) {
    const bob = Math.round(Math.sin(elapsed * 1.8));
    const top = y - 38 + bob;
    // Coat
    ctx.fillStyle = PALETTE_HEX.ink;
    dot(ctx, x - 14, top + 18, 28, 26);
    dot(ctx, x - 11, top + 15, 22, 5);
    ctx.fillStyle = '#3a2233';
    dot(ctx, x - 13, top + 19, 26, 24);
    ctx.fillStyle = '#58304a';
    dot(ctx, x - 10, top + 16, 20, 4);
    dot(ctx, x - 13, top + 19, 4, 20);
    ctx.fillStyle = '#1c1020';
    dot(ctx, x - 3, top + 18, 6, 24);
    ctx.fillStyle = PALETTE_HEX.gold;
    for (const row of [22, 27, 32]) dot(ctx, x - 5, top + row, 1, 2);
    // Skull
    ctx.fillStyle = PALETTE_HEX.ink;
    dot(ctx, x - 7, top + 5, 14, 12);
    ctx.fillStyle = PALETTE_HEX.bone;
    dot(ctx, x - 6, top + 5, 12, 8);
    dot(ctx, x - 4, top + 13, 8, 3);
    ctx.fillStyle = '#b9b09a';
    dot(ctx, x + 4, top + 6, 2, 7);
    ctx.fillStyle = PALETTE_HEX.ink;
    dot(ctx, x - 5, top + 8, 4, 4);
    dot(ctx, x + 1, top + 8, 4, 4);
    dot(ctx, x - 1, top + 12, 2, 1);
    for (const tooth of [-3, -1, 1, 3]) dot(ctx, x + tooth, top + 14, 1, 2);
    ctx.fillStyle = tumbling || elapsed % 3.7 > 0.12 ? PALETTE_HEX.gold : PALETTE_HEX.ink;
    dot(ctx, x - 4 + (tumbling ? 1 : 0), top + 9, 2, 2);
    dot(ctx, x + 2 + (tumbling ? 1 : 0), top + 9, 2, 2);
    // Hat, low over the eyes
    ctx.fillStyle = PALETTE_HEX.ink;
    dot(ctx, x - 15, top + 2, 30, 5);
    dot(ctx, x - 8, top - 7, 16, 10);
    ctx.fillStyle = '#2b1b2e';
    dot(ctx, x - 14, top + 3, 28, 3);
    dot(ctx, x - 7, top - 6, 14, 9);
    ctx.fillStyle = '#58304a';
    dot(ctx, x - 7, top - 6, 14, 1);
    dot(ctx, x - 14, top + 3, 28, 1);
    ctx.fillStyle = PALETTE_HEX.crimson;
    dot(ctx, x - 7, top, 14, 2);
  }
  // Table with a worn cloth
  ctx.fillStyle = 'rgba(13, 8, 20, 0.55)';
  dot(ctx, x - 25, y + 22, 50, 4);
  ctx.fillStyle = PALETTE_HEX.ink;
  dot(ctx, x - 26, y - 1, 52, 18);
  dot(ctx, x - 23, y + 16, 6, 9);
  dot(ctx, x + 17, y + 16, 6, 9);
  ctx.fillStyle = '#6b2435';
  dot(ctx, x - 25, y, 50, 12);
  ctx.fillStyle = '#8a3145';
  dot(ctx, x - 25, y, 50, 1);
  ctx.fillStyle = '#4a1826';
  dot(ctx, x - 25, y + 12, 50, 4);
  ctx.fillStyle = '#b98a2e';
  for (let i = 0; i < 13; i++) dot(ctx, x - 24 + i * 4, y + 14, 2, 2);
  ctx.fillStyle = '#7a4d2b';
  dot(ctx, x - 22, y + 17, 4, 7);
  dot(ctx, x + 18, y + 17, 4, 7);
  if (here) {
    ctx.fillStyle = PALETTE_HEX.ink;
    dot(ctx, x - 25, y - 3, 9, 6);
    dot(ctx, x + 16, y - 3, 9, 6);
    ctx.fillStyle = PALETTE_HEX.bone;
    for (const side of [-24, 17]) for (let i = 0; i < 3; i++) dot(ctx, x + side + i * 3 - (side < 0 ? 0 : 1), y - 2, 2, 4);
    // Gold already on the table
    ctx.fillStyle = PALETTE_HEX.gold;
    for (const [cx, cy] of [[-21, 7], [-18, 7], [-20, 4], [18, 7]]) dot(ctx, x + cx, y + cy, 3, 2);
    const flicker = Math.floor(elapsed * 14);
    [roll?.his ?? 6, roll?.yours ?? 1].forEach((face, i) => {
      const side = i === 0 ? -1 : 1;
      const t = roll ? Math.min(1, roll.time / DICE_TUMBLE_SECONDS) : 1;
      const hop = Math.abs(Math.sin(t * Math.PI * 3)) * 18 * (1 - t);
      const shown = tumbling ? 1 + Math.floor(noise(flicker, i) * 6) : face;
      drawDie(ctx, x + side * (9 + (1 - t) * 4), y + 4 - hop, shown, i === 0);
    });
  }
  if (roll && !tumbling) {
    const won = isDiceWin(roll);
    drawMiniText(ctx, `HIM ${roll.his}`, x - 41, y + 2, won ? '#9ea2b8' : PALETTE_HEX.crimson, true);
    drawMiniText(ctx, `YOU ${roll.yours}`, x + 41, y + 2, won ? PALETTE_HEX.gold : '#9ea2b8', true);
  } else if (here && !roll) {
    const left = room.throwsLeft ?? 0;
    drawMiniText(ctx, `${left} ${left === 1 ? 'THROW' : 'THROWS'} LEFT`, x, y + 34, '#d6cfe3', true);
  }
  ctx.restore();
}

/** Half the width of each row of the soul, from the hood down to the tail. */
const SOUL_ROWS = [
  2, 4, 5, 5, 5, 5, 5, 5, 5, 4, 5, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 1, 1,
];

/** A pale figure chained between two posts. Once the choice is made only the chains are left. */
function drawSoul(ctx: CanvasRenderingContext2D, room: SurpriseRoom, elapsed: number): void {
  const x = 160;
  const y = 84;
  ctx.save();
  ctx.strokeStyle = '#3c4a66';
  ctx.beginPath();
  ctx.ellipse(x, y + 12, 24, 9, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y + 12, 18, 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = PALETTE_HEX.ink;
    dot(ctx, x + side * 26 - 4, y - 16, 8, 30);
    ctx.fillStyle = '#4a4260';
    dot(ctx, x + side * 26 - 3, y - 15, 6, 28);
    ctx.fillStyle = '#6b5d7a';
    dot(ctx, x + side * 26 - 3, y - 15, 6, 3);
    const held = room.phase === 'waiting';
    ctx.fillStyle = PALETTE_HEX.steel;
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      if (held) dot(ctx, x + side * (22 - t * 14), y - 8 + Math.sin(t * Math.PI) * 5, 2);
      else dot(ctx, x + side * 22, y - 8 + t * 18, 2);
    }
  }
  if (room.phase === 'waiting') {
    const bob = Math.sin(elapsed * 2) * 2;
    const top = Math.round(y - 20 + bob);
    ctx.globalAlpha = 0.16 + Math.sin(elapsed * 3) * 0.05;
    ctx.fillStyle = '#8fd3e8';
    ctx.beginPath();
    ctx.ellipse(x, top + 15, 20, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    // Hood, shoulders and a robe that narrows into a tail; the arms hang in the chains
    const sway = (row: number) => Math.round(Math.sin(elapsed * 2.4 - row * 0.28) * Math.max(0, row - 16) * 0.16);
    ctx.globalAlpha = 0.88;
    SOUL_ROWS.forEach((half, row) => {
      const left = x - half + sway(row);
      ctx.fillStyle = '#2f6f9c';
      dot(ctx, left - 1, top + row, half * 2 + 2, 1);
      ctx.fillStyle = row > 26 ? '#5aa3c4' : '#8fd3e8';
      dot(ctx, left, top + row, half * 2, 1);
      ctx.fillStyle = '#5aa3c4';
      dot(ctx, left + half * 2 - 2, top + row, Math.min(2, half), 1);
    });
    ctx.fillStyle = '#e6f8ff';
    dot(ctx, x - 3, top + 1, 4, 1);
    dot(ctx, x - 5, top + 3, 1, 4);
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#8fd3e8';
      dot(ctx, x + side * 8 - 1, y - 9, 3, 3);
      dot(ctx, x + side * 10 - 1, y - 10, 2, 2);
    }
    // The face is a hollow with two lights in it
    ctx.fillStyle = '#122a40';
    dot(ctx, x - 3, top + 3, 6, 7);
    dot(ctx, x - 4, top + 4, 8, 4);
    ctx.fillStyle = elapsed % 3.4 < 0.12 ? '#122a40' : '#e6f8ff';
    dot(ctx, x - 3, top + 5, 2, 2);
    dot(ctx, x + 1, top + 5, 2, 2);
    // Folds of the robe
    ctx.fillStyle = '#5aa3c4';
    dot(ctx, x - 2 + sway(18), top + 14, 1, 9);
    dot(ctx, x + 2 + sway(18), top + 16, 1, 8);
  }
  ctx.restore();
}

export function drawChest(ctx: CanvasRenderingContext2D, x: number, y: number, open: boolean, elapsed: number): void {
  const cx = Math.round(x);
  const cy = Math.round(y);
  const shake = !open && elapsed % 2.4 < 0.22 ? Math.round(Math.sin(elapsed * 70)) : 0;
  const left = cx - 11 + shake;
  ctx.save();
  ctx.fillStyle = 'rgba(13, 8, 20, 0.55)';
  dot(ctx, cx - 13, cy + 6, 26, 4);
  // Light from inside: red through the seam while closed, gold once open
  ctx.globalAlpha = 0.2 + Math.sin(elapsed * 4) * 0.07;
  ctx.fillStyle = open ? PALETTE_HEX.gold : PALETTE_HEX.crimson;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 2, 22, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = PALETTE_HEX.ink;
  dot(ctx, left - 1, cy - 4, 24, 13);
  ctx.fillStyle = '#4a2430';
  dot(ctx, left, cy - 3, 22, 11);
  ctx.fillStyle = '#6e3440';
  dot(ctx, left, cy - 3, 22, 3);
  const lid = open ? cy - 17 : cy - 12;
  ctx.fillStyle = PALETTE_HEX.ink;
  dot(ctx, left - 1, lid - 1, 24, open ? 9 : 10);
  ctx.fillStyle = open ? '#2c141d' : '#6e3440';
  dot(ctx, left, lid, 22, open ? 7 : 8);
  if (open) {
    ctx.fillStyle = PALETTE_HEX.ink;
    dot(ctx, left, cy - 10, 22, 7);
    ctx.fillStyle = PALETTE_HEX.gold;
    for (let i = 0; i < 6; i++) dot(ctx, left + 2 + i * 3, cy - 6 - (i % 2) * 2, 3, 3);
  } else {
    ctx.fillStyle = '#8c4552';
    dot(ctx, left + 1, lid, 20, 2);
    ctx.fillStyle = PALETTE_HEX.crimson;
    dot(ctx, left, cy - 4, 22, 1);
  }
  ctx.fillStyle = '#b98a2e';
  for (const bx of [2, 17]) {
    dot(ctx, left + bx, cy - 3, 3, 11);
    dot(ctx, left + bx, lid, 3, open ? 7 : 8);
  }
  // The lock is a small skull
  if (!open) {
    ctx.fillStyle = PALETTE_HEX.ink;
    dot(ctx, left + 7, cy - 7, 8, 9);
    ctx.fillStyle = PALETTE_HEX.bone;
    dot(ctx, left + 8, cy - 6, 6, 5);
    dot(ctx, left + 9, cy - 1, 4, 2);
    ctx.fillStyle = elapsed % 1.6 < 0.8 ? PALETTE_HEX.crimson : PALETTE_HEX.ink;
    dot(ctx, left + 9, cy - 4, 1, 2);
    dot(ctx, left + 12, cy - 4, 1, 2);
  }
  ctx.restore();
}

/** Time left in a survival room, along the top of the floor. */
export function drawSurviveTimer(ctx: CanvasRenderingContext2D, room: SurpriseRoom, elapsed: number): void {
  if (room.kind !== 'survival' || room.phase !== 'fight') return;
  const secs = Math.ceil(room.timer);
  const last = secs <= 5;
  const width = 96;
  const x = 160 - width / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(13, 8, 20, 0.85)';
  ctx.fillRect(x - 2, 22, width + 4, 14);
  drawMiniText(
    ctx,
    `${SURPRISE_DEFS.survival.name} ${secs}`,
    160,
    24,
    last && elapsed % 0.4 < 0.2 ? PALETTE_HEX.crimson : PALETTE_HEX.bone,
    true
  );
  ctx.fillStyle = '#3b1e2e';
  ctx.fillRect(x, 32, width, 2);
  ctx.fillStyle = last ? PALETTE_HEX.crimson : PALETTE_HEX.gold;
  ctx.fillRect(x, 32, Math.round(width * Math.max(0, room.timer / SURVIVE_SECONDS)), 2);
  ctx.restore();
}
