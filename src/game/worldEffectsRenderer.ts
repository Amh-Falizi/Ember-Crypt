import { getMerchantSprite, MERCHANT_FRAME } from './merchantSprite';
import { PALETTE_HEX } from './palette';
import { drawChest } from './specialFxRenderer';
import {
  BIOME_DEFS,
  BiomeId,
  ChamberDoorDef,
  DoorSide,
  GAME_H,
  GAME_W,
  BossKind,
  EnemyKind,
  isFreePedestal,
  PedestalKind,
  LAVA_TELEGRAPH_SECONDS,
  RAM_LOCK_SECONDS,
  SHADE_LOCK_SECONDS,
  SHADE_STRIKE_RADIUS,
  SHADE_WINDUP_SECONDS,
  SPORE_WINDUP_SECONDS,
  sporeRadius,
  LavaPoolDef,
  MerchantPedestal,
  PEDESTAL_TRIGGER_RADIUS,
  SHIFT_TELEGRAPH_SECONDS,
  ShiftBlockDef,
  VOLATILE_BLAST_RADIUS,
  VOLATILE_FUSE_SECONDS,
} from './rules';
import {
  BINDER_WINDUP_SECONDS,
  COLOSSUS_WINDUP_SECONDS,
  graveSpots,
  stompRadius,
  WISP_BEAM_HALF_WIDTH,
  WISP_LOCK_SECONDS,
} from './deepFoes';
import { MIRROR_QUAKE_RADIUS, MIRROR_QUAKE_WINDUP_SECONDS } from './mirrorFoe';
import { TYRANT_BLINK_RADIUS, TYRANT_RING_SHOTS, TYRANT_SPORE_RADIUS, TYRANT_WINDUP } from './tyrant';

export interface SlashArcDrawData {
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

export interface BurstRingDrawData {
  x: number;
  y: number;
  timer: number;
  duration: number;
  maxRadius: number;
  outerColor?: string;
  innerColor?: string;
}

// Crisp 3x5 bitmap glyphs rendered directly onto the 320x180 pixel canvas
export const MINI_FONT: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '010', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  '+': ['000', '010', '111', '010', '000'],
  '-': ['000', '000', '111', '000', '000'],
  '!': ['010', '010', '010', '000', '010'],
  "'": ['010', '010', '000', '000', '000'],
  '?': ['111', '001', '010', '000', '010'],
  ' ': ['000', '000', '000', '000', '000'],
  A: ['010', '101', '111', '101', '101'],
  B: ['110', '101', '110', '101', '110'],
  C: ['111', '100', '100', '100', '111'],
  D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'],
  F: ['111', '100', '110', '100', '100'],
  G: ['111', '100', '101', '101', '111'],
  H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  K: ['101', '101', '110', '101', '101'],
  L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'],
  N: ['111', '101', '101', '101', '101'],
  O: ['111', '101', '101', '101', '111'],
  P: ['111', '101', '111', '100', '100'],
  R: ['110', '101', '110', '101', '101'],
  S: ['111', '100', '111', '001', '111'],
  T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'],
  V: ['101', '101', '101', '101', '010'],
  W: ['101', '101', '111', '111', '101'],
  X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'],
  J: ['001', '001', '001', '101', '111'],
  Q: ['111', '101', '101', '111', '001'],
  Z: ['111', '001', '010', '100', '111'],
  '.': ['000', '000', '000', '000', '010'],
  '·': ['000', '000', '010', '000', '000'],
  ':': ['000', '010', '000', '010', '000'],
  '/': ['001', '001', '010', '100', '100'],
  '%': ['101', '001', '010', '100', '101'],
  '&': ['010', '101', '010', '101', '011'],
};

export function drawMiniText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  centered = false
): void {
  const upper = text.toUpperCase();
  const totalW = upper.length * 4 - 1;
  let cursorX = centered ? Math.round(x - totalW / 2) : Math.round(x);
  const startY = Math.round(y);

  for (let i = 0; i < upper.length; i++) {
    const glyph = MINI_FONT[upper[i]] ?? MINI_FONT[' '];
    ctx.fillStyle = PALETTE_HEX.ink;
    for (let gy = 0; gy < 5; gy++) {
      for (let gx = 0; gx < 3; gx++) {
        if (glyph[gy][gx] === '1') {
          ctx.fillRect(cursorX + gx + 1, startY + gy + 1, 1, 1);
        }
      }
    }
    ctx.fillStyle = color;
    for (let gy = 0; gy < 5; gy++) {
      for (let gx = 0; gx < 3; gx++) {
        if (glyph[gy][gx] === '1') {
          ctx.fillRect(cursorX + gx, startY + gy, 1, 1);
        }
      }
    }
    cursorX += 4;
  }
}

export function drawShiftBlockFloor(
  ctx: CanvasRenderingContext2D,
  blocks: readonly ShiftBlockDef[],
  elapsedTime: number
): void {
  for (const b of blocks) {
    if (b.phase === 'retracted') {
      ctx.fillStyle = 'rgba(13, 8, 20, 0.36)';
      ctx.fillRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
      ctx.strokeStyle = 'rgba(158, 162, 184, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(b.x + 1.5, b.y + 1.5, b.w - 3, b.h - 3);
    } else if (b.phase === 'telegraph_rise') {
      const pulse = Math.floor(elapsedTime * 14) % 2 === 0;
      const pct = Math.max(0, Math.min(1, 1 - b.timer / SHIFT_TELEGRAPH_SECONDS));
      ctx.fillStyle = pulse ? 'rgba(232, 106, 36, 0.32)' : 'rgba(247, 207, 79, 0.24)';
      ctx.fillRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
      ctx.strokeStyle = pulse ? PALETTE_HEX.gold : PALETTE_HEX.ember;
      ctx.lineWidth = 1;
      ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
      const innerH = Math.max(1, Math.round((b.h - 4) * pct));
      ctx.fillStyle = 'rgba(247, 207, 79, 0.55)';
      ctx.fillRect(b.x + 2, b.y + b.h - 2 - innerH, b.w - 4, innerH);
    }
  }
}

export function drawShiftBlockSolid(
  ctx: CanvasRenderingContext2D,
  b: ShiftBlockDef,
  biomeId: BiomeId,
  elapsedTime: number
): void {
  const biome = BIOME_DEFS[biomeId];
  const jitter =
    b.phase === 'telegraph_drop' && Math.floor(elapsedTime * 22) % 2 === 0 ? 1 : 0;
  const x = b.x + jitter;
  const y = b.y;
  ctx.fillStyle = 'rgba(13, 8, 20, 0.52)';
  ctx.fillRect(x - 1, y + b.h - 2, b.w + 2, 5);
  ctx.fillStyle = biome.wallShadow;
  ctx.fillRect(x, y - 2, b.w, b.h + 2);
  ctx.fillStyle = b.phase === 'telegraph_drop' ? '#5e6b7c' : biome.wallTop;
  ctx.fillRect(x + 1, y - 1, b.w - 2, b.h - 4);
  ctx.fillStyle = b.phase === 'telegraph_drop' ? PALETTE_HEX.cyan : biome.wallHighlight;
  ctx.fillRect(x + 1, y - 1, b.w - 2, 1);
  ctx.fillRect(x + 1, y + b.h - 5, b.w - 2, 1);
  ctx.fillStyle = biome.wallBrick;
  ctx.fillRect(x + 1, y + b.h - 4, b.w - 2, 3);
  if (b.phase === 'telegraph_drop') {
    ctx.fillStyle = PALETTE_HEX.cyan;
    ctx.fillRect(x + 4, y + 3, 2, 4);
    ctx.fillRect(x + 9, y + 6, 3, 2);
  }
}

export function drawChamberDoors(
  ctx: CanvasRenderingContext2D,
  doors: readonly ChamberDoorDef[],
  doorsOpen: boolean,
  pendingDoorId: number | null,
  countdown: number,
  elapsedTime: number
): void {
  if (!doorsOpen || doors.length === 0) return;
  const pulse = Math.sin(elapsedTime * 7) * 0.5 + 0.5;
  const bob = Math.round(Math.sin(elapsedTime * 6) * 1.4);

  for (const door of doors) {
    const target = BIOME_DEFS[door.targetBiome];
    const isShop = Boolean(door.isMerchantDoor);
    const isSurprise = Boolean(door.surprise);
    const accent = door.isBossDoor
      ? PALETTE_HEX.crimson
      : isShop
        ? PALETTE_HEX.gold
        : isSurprise
          ? PALETTE_HEX.violet
          : target.accent;
    const glow = door.isBossDoor
      ? PALETTE_HEX.gold
      : isShop
        ? '#fff3b0'
        : isSurprise
          ? '#b98be6'
          : target.accent;

    ctx.fillStyle = PALETTE_HEX.ink;
    ctx.fillRect(door.x, door.y, door.w, door.h);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 1;
    ctx.strokeRect(door.x + 0.5, door.y + 0.5, door.w - 1, door.h - 1);

    if (isShop) {
      ctx.fillStyle = PALETTE_HEX.gold;
      ctx.fillRect(door.x - 1, door.y - 1, 2, 2);
      ctx.fillRect(door.x + door.w - 1, door.y - 1, 2, 2);
      ctx.fillRect(door.x - 1, door.y + door.h - 1, 2, 2);
      ctx.fillRect(door.x + door.w - 1, door.y + door.h - 1, 2, 2);
    }

    ctx.save();
    ctx.globalAlpha = 0.22 + pulse * 0.2;
    ctx.fillStyle = glow;
    ctx.fillRect(door.triggerX - 10, door.triggerY - 8, 20, 16);
    ctx.restore();

    ctx.fillStyle = glow;
    const rx = Math.round(door.x + door.w / 2);
    const ry = Math.round(door.y + door.h / 2);
    ctx.fillRect(rx - 2, ry - 2, 4, 4);
    ctx.fillStyle = isShop ? PALETTE_HEX.ember : PALETTE_HEX.bone;
    ctx.fillRect(rx - 1, ry - 1, 2, 2);

    const label = door.isBossDoor ? 'BOSS' : isShop ? 'SHOP' : isSurprise ? '???' : target.shortName;
    const lx =
      door.side === 'west'
        ? door.triggerX + 8
        : door.side === 'east'
          ? door.triggerX - 12
          : door.triggerX;
    const ly =
      door.side === 'north'
        ? door.triggerY + 9 + bob
        : door.side === 'south'
          ? door.triggerY - 14 - bob
          : door.triggerY - 14 + bob;
    drawMiniText(
      ctx,
      label,
      lx,
      ly,
      door.isBossDoor || isShop ? PALETTE_HEX.gold : glow,
      true
    );

    if (pendingDoorId === door.id && countdown > 0) {
      const secs = Math.max(1, Math.ceil(countdown));
      drawMiniText(ctx, `${secs}`, door.triggerX, door.triggerY - 4, PALETTE_HEX.gold, true);
    }
  }
}

/**
 * Draws the hooded Ember Merchant keeper standing behind a small sanctuary
 * counter at the top-center of the merchant room, giving the world-anchored
 * Merchant speech bubble a clear speaker.
 */
export function drawMerchantKeeper(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  elapsedTime: number
): void {
  const cx = Math.round(x);
  const cy = Math.round(y);
  const lanternGlow = 0.14 + Math.sin(elapsedTime * 7.5) * 0.04;

  ctx.save();
  // Warm sanctuary carpet runner under the stall
  ctx.fillStyle = '#3b1e2e';
  ctx.fillRect(cx - 34, cy + 6, 68, 17);
  ctx.fillStyle = '#5c2c42';
  ctx.fillRect(cx - 32, cy + 7, 64, 15);
  ctx.fillStyle = PALETTE_HEX.gold;
  ctx.fillRect(cx - 32, cy + 7, 64, 1);
  ctx.fillRect(cx - 32, cy + 21, 64, 1);

  // Soft golden lantern halo behind keeper
  ctx.fillStyle = `rgba(247, 207, 79, ${lanternGlow.toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 10, 34, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(13, 8, 20, 0.55)';
  ctx.fillRect(cx - 25, cy + 15, 52, 3);
  const blink = elapsedTime % 4 < 0.15;
  const sprite = getMerchantSprite(blink ? 'blink' : Math.sin(elapsedTime * 3) > 0 ? 'idle0' : 'idle1');
  ctx.drawImage(sprite, cx - MERCHANT_FRAME.x, cy - MERCHANT_FRAME.y);
  ctx.restore();
}

function drawPedestalProgress(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  progress: number,
  color: string
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy + 2, PEDESTAL_TRIGGER_RADIUS - 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
  ctx.stroke();
  ctx.restore();
}

export function drawPedestals(
  ctx: CanvasRenderingContext2D,
  pedestals: readonly MerchantPedestal[],
  teamCoins: number,
  playerPositions: readonly { x: number; y: number }[],
  elapsedTime: number
): void {
  if (!pedestals || pedestals.length === 0) return;
  const pulse = Math.sin(elapsedTime * 5.5) * 0.5 + 0.5;
  const bob = Math.round(Math.sin(elapsedTime * 4.5) * 1.4);

  for (const pk of pedestals) {
    const cx = Math.round(pk.x);
    const cy = Math.round(pk.y);
    const isShrine = pk.kind === 'shrine';
    const isRelic = pk.kind === 'relic';
    const canAfford = isFreePedestal(pk.kind) || teamCoins >= pk.cost;

    if (!pk.purchased) {
      ctx.save();
      ctx.globalAlpha = pk.progress > 0 ? 0.55 : 0.22 + pulse * 0.1;
      ctx.strokeStyle = isShrine ? pk.accent : canAfford ? PALETTE_HEX.gold : PALETTE_HEX.crimson;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy + 2, PEDESTAL_TRIGGER_RADIUS - 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (pk.kind === 'chest') {
      drawChest(ctx, cx, cy, pk.purchased, elapsedTime);
      if (pk.progress > 0) drawPedestalProgress(ctx, cx, cy, pk.progress, PALETTE_HEX.crimson);
      continue;
    }

    ctx.fillStyle = PALETTE_HEX.ink;
    ctx.fillRect(cx - 8, cy - 2, 16, 9);
    ctx.fillStyle = isShrine ? '#3b1e2e' : '#463959';
    ctx.fillRect(cx - 7, cy - 1, 14, 7);
    ctx.fillStyle = isShrine ? '#7a2b44' : '#6b5d7a';
    ctx.fillRect(cx - 7, cy - 1, 14, 2);
    ctx.fillStyle = isShrine ? pk.accent : PALETTE_HEX.gold;
    ctx.fillRect(cx - 5, cy + 3, 10, 1);

    if (pk.purchased) {
      drawMiniText(ctx, isShrine ? 'SEAL' : 'SOLD', cx, cy - 11, '#9ea2b8', true);
      continue;
    }

    const iy = cy - 9 + bob;
    ctx.fillStyle = PALETTE_HEX.ink;
    ctx.fillRect(cx - 4, iy - 4, 8, 8);
    ctx.fillStyle = pk.accent;
    if (pk.kind === 'supply_heart') {
      ctx.fillRect(cx - 3, iy - 2, 2, 2);
      ctx.fillRect(cx + 1, iy - 2, 2, 2);
      ctx.fillRect(cx - 3, iy, 6, 2);
      ctx.fillRect(cx - 1, iy + 2, 2, 1);
    } else if (pk.kind === 'reroll') {
      ctx.fillRect(cx - 2, iy - 3, 4, 1);
      ctx.fillRect(cx + 2, iy - 2, 1, 4);
      ctx.fillRect(cx - 2, iy + 2, 4, 1);
      ctx.fillRect(cx - 3, iy - 2, 1, 4);
    } else if (pk.kind === 'shrine') {
      ctx.fillRect(cx - 1, iy - 3, 2, 6);
      ctx.fillRect(cx - 3, iy - 1, 6, 2);
      ctx.fillStyle = PALETTE_HEX.gold;
      ctx.fillRect(cx - 1, iy - 1, 2, 2);
    } else if (isRelic) {
      // A cut gem, larger than the shop goods
      ctx.fillStyle = PALETTE_HEX.ink;
      ctx.fillRect(cx - 6, iy - 6, 12, 11);
      ctx.fillStyle = pk.accent;
      ctx.fillRect(cx - 3, iy - 5, 6, 1);
      ctx.fillRect(cx - 5, iy - 4, 10, 3);
      ctx.fillRect(cx - 4, iy - 1, 8, 2);
      ctx.fillRect(cx - 2, iy + 1, 4, 2);
      ctx.fillStyle = PALETTE_HEX.bone;
      ctx.fillRect(cx - 3, iy - 4, 2, 2);
    } else if (pk.kind === 'soul_free') {
      // Broken chain
      ctx.fillRect(cx - 3, iy - 3, 3, 1);
      ctx.fillRect(cx - 3, iy - 2, 1, 3);
      ctx.fillRect(cx - 3, iy + 1, 2, 1);
      ctx.fillRect(cx + 1, iy - 2, 2, 1);
      ctx.fillRect(cx + 2, iy - 1, 1, 3);
      ctx.fillRect(cx, iy + 2, 3, 1);
    } else if (pk.kind === 'mirror') {
      // An eye
      ctx.fillRect(cx - 2, iy - 2, 4, 1);
      ctx.fillRect(cx - 3, iy - 1, 6, 2);
      ctx.fillRect(cx - 2, iy + 1, 4, 1);
      ctx.fillStyle = PALETTE_HEX.ink;
      ctx.fillRect(cx - 1, iy - 1, 2, 2);
    } else if (pk.kind === 'stake_gold') {
      ctx.fillRect(cx - 2, iy - 3, 4, 6);
      ctx.fillRect(cx - 3, iy - 2, 6, 4);
      ctx.fillStyle = PALETTE_HEX.ink;
      ctx.fillRect(cx, iy - 1, 1, 2);
    } else if (pk.kind === 'stake_blood') {
      ctx.fillRect(cx - 1, iy - 3, 2, 2);
      ctx.fillRect(cx - 2, iy - 1, 4, 1);
      ctx.fillRect(cx - 3, iy, 6, 2);
      ctx.fillRect(cx - 2, iy + 2, 4, 1);
    } else if (pk.kind === 'soul_take') {
      // Open jaws
      ctx.fillRect(cx - 3, iy - 3, 6, 1);
      ctx.fillRect(cx - 3, iy + 2, 6, 1);
      ctx.fillRect(cx - 3, iy - 2, 1, 2);
      ctx.fillRect(cx - 1, iy - 2, 1, 2);
      ctx.fillRect(cx + 1, iy - 2, 1, 2);
      ctx.fillRect(cx - 2, iy, 1, 2);
      ctx.fillRect(cx, iy, 1, 2);
      ctx.fillRect(cx + 2, iy, 1, 2);
    } else if (pk.kind === 'supply_xp') {
      ctx.fillRect(cx - 2, iy - 2, 4, 4);
      ctx.fillStyle = PALETTE_HEX.bone;
      ctx.fillRect(cx - 1, iy - 1, 2, 2);
    } else {
      ctx.fillRect(cx - 3, iy - 3, 6, 6);
      ctx.fillStyle = PALETTE_HEX.bone;
      ctx.fillRect(cx - 1, iy - 2, 2, 4);
    }

    if (pk.progress > 0) {
      drawPedestalProgress(
        ctx,
        cx,
        cy,
        pk.progress,
        isShrine ? pk.accent : canAfford ? PALETTE_HEX.gold : PALETTE_HEX.crimson
      );
    }

    const paidIn: Partial<Record<PedestalKind, string>> = {
      shrine: 'CURSE',
      relic: 'RELIC',
      soul_free: 'BLOOD',
      stake_blood: 'BLOOD',
      mirror: 'LOOK',
    };
    const priceText = paidIn[pk.kind] ?? `${pk.cost}G`;
    const priceColor = paidIn[pk.kind]
      ? pk.accent
      : canAfford
        ? PALETTE_HEX.gold
        : PALETTE_HEX.crimson;
    drawMiniText(ctx, priceText, cx, cy + 9, priceColor, true);

    const near = playerPositions.some((pl) => Math.hypot(pl.x - pk.x, pl.y - pk.y) <= 28);
    // A relic's name and description go in the panel below, where there is room
    if (near && !isRelic) {
      drawMiniText(ctx, pk.label, cx, cy - 23, isShrine ? pk.accent : PALETTE_HEX.bone, true);
      if (isShrine || pk.subLabel === '1 HERO') {
        drawMiniText(ctx, pk.subLabel, cx, cy - 16, PALETTE_HEX.gold, true);
      }
    }
  }
}

export function drawChamberWipe(
  ctx: CanvasRenderingContext2D,
  wipeProgress: number,
  wipeSide: DoorSide
): void {
  const p = Math.max(0, Math.min(1, wipeProgress));
  const cover = p <= 0.5 ? p * 2 : (1 - p) * 2;
  ctx.fillStyle = PALETTE_HEX.ink;
  if (wipeSide === 'north' || wipeSide === 'south') {
    const h = Math.ceil(GAME_H * cover);
    const y =
      (p <= 0.5 && wipeSide === 'north') || (p > 0.5 && wipeSide === 'south')
        ? 0
        : GAME_H - h;
    ctx.fillRect(0, y, GAME_W, h);
  } else {
    const w = Math.ceil(GAME_W * cover);
    const x =
      (p <= 0.5 && wipeSide === 'west') || (p > 0.5 && wipeSide === 'east')
        ? 0
        : GAME_W - w;
    ctx.fillRect(x, 0, w, GAME_H);
  }
}

export function drawBurstRings(
  ctx: CanvasRenderingContext2D,
  rings: readonly BurstRingDrawData[]
): void {
  for (const ring of rings) {
    const progress = 1 - Math.max(0, ring.timer / ring.duration);
    const r = 4 + (ring.maxRadius - 4) * progress;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - progress);
    ctx.strokeStyle = ring.outerColor ?? PALETTE_HEX.gold;
    ctx.lineWidth = Math.max(1, 3 - progress * 2);
    ctx.beginPath();
    ctx.arc(Math.round(ring.x), Math.round(ring.y), r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = ring.innerColor ?? PALETTE_HEX.cyan;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(Math.round(ring.x), Math.round(ring.y), Math.max(1, r - 3), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawFinisherPrimedGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  elapsedTime: number
): void {
  const blink = Math.floor(elapsedTime * 14) % 2 === 0;
  const cx = Math.round(x);
  const cy = Math.round(y - 13);
  ctx.save();
  ctx.fillStyle = blink ? PALETTE_HEX.gold : PALETTE_HEX.bone;
  ctx.fillRect(cx - 2, cy, 5, 1);
  ctx.fillRect(cx, cy - 2, 1, 5);
  ctx.restore();
}

export function drawAimLockChevron(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  color: string
): void {
  const cx = x;
  const cy = y + 4;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const px = -sin;
  const py = cos;
  const tipX = Math.round(cx + cos * 11);
  const tipY = Math.round(cy + sin * 7);
  const w1x = Math.round(cx + cos * 8 + px * 2.5);
  const w1y = Math.round(cy + sin * 5 + py * 2.5);
  const w2x = Math.round(cx + cos * 8 - px * 2.5);
  const w2y = Math.round(cy + sin * 5 - py * 2.5);
  const mid1x = Math.round((tipX + w1x) * 0.5);
  const mid1y = Math.round((tipY + w1y) * 0.5);
  const mid2x = Math.round((tipX + w2x) * 0.5);
  const mid2y = Math.round((tipY + w2y) * 0.5);

  ctx.save();
  ctx.fillStyle = 'rgba(13, 8, 20, 0.85)';
  ctx.fillRect(tipX - 1, tipY, 3, 2);
  ctx.fillRect(mid1x, mid1y + 1, 1, 1);
  ctx.fillRect(mid2x, mid2y + 1, 1, 1);
  ctx.fillRect(w1x, w1y + 1, 1, 1);
  ctx.fillRect(w2x, w2y + 1, 1, 1);

  ctx.fillStyle = color;
  ctx.fillRect(tipX, tipY, 1, 1);
  ctx.fillRect(mid1x, mid1y, 1, 1);
  ctx.fillRect(mid2x, mid2y, 1, 1);
  ctx.fillRect(w1x, w1y, 1, 1);
  ctx.fillRect(w2x, w2y, 1, 1);
  ctx.restore();
}

export function drawShieldPlate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  shieldAngle: number
): void {
  const startA = shieldAngle - 0.75;
  const endA = shieldAngle + 0.75;
  ctx.save();
  ctx.strokeStyle = PALETTE_HEX.ink;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(Math.round(x), Math.round(y - 6), 13, startA, endA);
  ctx.stroke();
  ctx.strokeStyle = PALETTE_HEX.steel;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(Math.round(x), Math.round(y - 6), 13, startA, endA);
  ctx.stroke();
  ctx.fillStyle = PALETTE_HEX.gold;
  ctx.fillRect(
    Math.round(x + Math.cos(shieldAngle) * 13 - 1),
    Math.round(y - 6 + Math.sin(shieldAngle) * 13 - 1),
    2,
    2
  );
  ctx.restore();
}

export function drawVolatileFuse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  fuseTimer: number,
  elapsedTime: number
): void {
  const ratio = Math.max(0, Math.min(1, fuseTimer / VOLATILE_FUSE_SECONDS));
  const pulse = 0.45 + 0.45 * Math.sin(elapsedTime * (16 + ratio * 22));
  ctx.save();
  ctx.strokeStyle = ratio > 0.65 ? PALETTE_HEX.crimson : PALETTE_HEX.ember;
  ctx.globalAlpha = pulse;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(Math.round(x), Math.round(y), VOLATILE_BLAST_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE_HEX.ember;
  ctx.globalAlpha = 0.14 + ratio * 0.18;
  ctx.beginPath();
  ctx.arc(Math.round(x), Math.round(y), Math.round(VOLATILE_BLAST_RADIUS * ratio), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Seconds the blade takes to cross the arc; matches the swing pictures in heroSprites. */
const SLASH_TRAVEL_SECONDS = 0.11;
const DAGGER_TRAVEL_SECONDS = 0.055;

/** The way the drawn blade turns: over the top and down to the right, right to left for the rest. */
function slashTurn(angle: number): 1 | -1 {
  // Exact diagonals face sideways, so they count as right here too
  return Math.cos(angle) > Math.abs(Math.sin(angle)) - 1e-6 ? 1 : -1;
}

export function drawSlashArc(ctx: CanvasRenderingContext2D, sl: SlashArcDrawData): void {
  const progress = 1 - sl.timer / sl.duration;
  const sweep = sl.sweep ?? (sl.finisher ? Math.PI * 1.12 : Math.PI * 0.88);
  const isMini = sweep < Math.PI * 0.7;
  const x = Math.round(sl.x);
  const y = Math.round(sl.y);

  // The arc follows the blade: thick at the front, thin at the back, with the
  // back catching up as it fades. Each dagger cuts from its own side inwards.
  const travelled =
    (sl.duration - sl.timer) / (isMini ? DAGGER_TRAVEL_SECONDS : SLASH_TRAVEL_SECONDS);
  const head = Math.min(1, 0.22 + travelled * 0.78);
  const tail = Math.max(0, progress - 0.45) * 1.3;
  const turn = isMini ? (sl.handIndex === 1 ? 1 : -1) : slashTurn(sl.angle);
  const at = (t: number) => sl.angle + turn * sweep * (t - 0.5);
  const pieces = isMini ? 8 : 12;

  const band = (color: string, radius: number, width: number, inset: number) => {
    ctx.strokeStyle = color;
    const from = tail + inset / sweep;
    const to = head - inset / sweep;
    for (let i = 0; i < pieces; i++) {
      const a = at(from + ((to - from) * i) / pieces);
      const b = at(from + ((to - from) * (i + 1)) / pieces);
      ctx.lineWidth = Math.max(0.75, width * (0.2 + (0.8 * (i + 1)) / pieces));
      ctx.beginPath();
      ctx.arc(x, y, radius, a, b, turn < 0);
      ctx.stroke();
    }
  };

  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - progress * progress * (sl.finisher ? 0.78 : 0.9));
  const outer = sl.finisher
    ? PALETTE_HEX.ember
    : sl.color === PALETTE_HEX.bone
      ? isMini
        ? PALETTE_HEX.cyan
        : PALETTE_HEX.ember
      : sl.color;
  if (sl.finisher) {
    band(outer, sl.radius - 2, Math.max(3, 8.5 - progress * 5), 0);
    band(PALETTE_HEX.gold, sl.radius - 1, Math.max(1.5, 5 - progress * 3.2), 0.05);
    band(PALETTE_HEX.bone, sl.radius, 1, 0.12);
  } else if (isMini) {
    band(outer, sl.radius - 2, Math.max(1.5, 5 - progress * 2.5), 0);
    band(sl.color, sl.radius - 1, Math.max(1, 3 - progress * 1.8), 0.05);
  } else {
    band(outer, sl.radius - 2, Math.max(2, 7 - progress * 4), 0);
    band(sl.color, sl.radius - 1, Math.max(1, 4.5 - progress * 3), 0.05);
  }
  ctx.restore();
}

export function drawLavaPools(
  ctx: CanvasRenderingContext2D,
  pools: readonly LavaPoolDef[],
  lavaWarnSprites: readonly HTMLCanvasElement[],
  lavaSprites: readonly HTMLCanvasElement[],
  elapsedTime: number
): void {
  for (const pool of pools) {
    if (pool.phase === 'telegraph') {
      const blinkRate = pool.timer < 0.45 ? 18 : 8;
      const frame = Math.floor(elapsedTime * blinkRate + pool.phaseOffset) % 2;
      ctx.drawImage(lavaWarnSprites[frame], pool.x, pool.y);
      if (frame === 1) {
        ctx.fillStyle = 'rgba(232, 106, 36, 0.14)';
        ctx.fillRect(pool.x + 1, pool.y + 1, 14, 14);
      }
    } else {
      ctx.fillStyle = 'rgba(232, 106, 36, 0.11)';
      ctx.fillRect(pool.x - 1, pool.y + 2, 18, 12);
      ctx.fillRect(pool.x + 2, pool.y - 1, 12, 18);
      ctx.fillStyle = 'rgba(247, 207, 79, 0.08)';
      ctx.fillRect(pool.x, pool.y + 1, 16, 14);
      const frame = Math.floor(elapsedTime * 5 + pool.phaseOffset) % 3;
      ctx.drawImage(lavaSprites[frame], pool.x, pool.y);
    }
  }
}

let darknessLayer: HTMLCanvasElement | null = null;

/** Covers the room in darkness, with soft holes around each light. */
export function drawEmberDarkness(
  ctx: CanvasRenderingContext2D,
  alpha: number,
  lights: readonly { x: number; y: number; radius: number }[]
): void {
  darknessLayer ??= document.createElement('canvas');
  const layer = darknessLayer;
  if (layer.width !== GAME_W) layer.width = GAME_W;
  if (layer.height !== GAME_H) layer.height = GAME_H;
  const lctx = layer.getContext('2d');
  if (!lctx) return;
  lctx.globalCompositeOperation = 'source-over';
  lctx.clearRect(0, 0, GAME_W, GAME_H);
  lctx.fillStyle = `rgba(13, 8, 20, ${alpha.toFixed(3)})`;
  lctx.fillRect(0, 0, GAME_W, GAME_H);
  lctx.globalCompositeOperation = 'destination-out';
  for (const light of lights) {
    const glow = lctx.createRadialGradient(light.x, light.y, light.radius * 0.35, light.x, light.y, light.radius);
    glow.addColorStop(0, 'rgba(0, 0, 0, 1)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    lctx.fillStyle = glow;
    lctx.fillRect(light.x - light.radius, light.y - light.radius, light.radius * 2, light.radius * 2);
  }
  ctx.drawImage(layer, 0, 0);
}

/** Ground marks that show where a Tomb Shade, Sporecap or Rime Ram is about to hit. */
export function drawFoeWarnings(
  ctx: CanvasRenderingContext2D,
  foes: readonly {
    kind: EnemyKind;
    state: string;
    stateTimer: number;
    x: number;
    y: number;
    aimX: number;
    aimY: number;
    isElite?: boolean;
    bossKind?: BossKind;
    bossAction?: string;
    quaking?: boolean;
  }[],
  elapsedTime: number
): void {
  const blink = Math.floor(elapsedTime * 10) % 2 === 0;
  ctx.save();
  ctx.lineWidth = 1;
  for (const e of foes) {
    if (e.state !== 'telegraph') continue;
    const tyrant = e.bossKind === 'ember_tyrant' ? e.bossAction : undefined;
    if (tyrant === 'slam' || tyrant === 'ring' || tyrant === 'erupt' || tyrant === 'volley') {
      const x = Math.round(e.x);
      const y = Math.round(e.y);
      const windup = 1 - Math.max(0, Math.min(1, e.stateTimer / TYRANT_WINDUP[tyrant]));
      ctx.strokeStyle = blink ? '#f7cf4f' : '#e86a24';
      ctx.beginPath();
      if (tyrant === 'slam') {
        ctx.fillStyle = `rgba(232, 106, 36, ${(0.08 + windup * 0.2).toFixed(2)})`;
        ctx.arc(x, y + 4, 24 + windup * 30, 0, Math.PI * 2);
        ctx.fill();
      } else if (tyrant === 'erupt') {
        ctx.arc(x, y, 26 - windup * 12, 0, Math.PI * 2);
      } else {
        const aim = Math.atan2(e.aimY - e.y, e.aimX - e.x);
        const count = tyrant === 'volley' ? 5 : TYRANT_RING_SHOTS;
        for (let i = 0; i < count; i++) {
          const a =
            tyrant === 'volley' ? aim + (i - 2) * 0.24 : aim + ((i + 0.5) * Math.PI * 2) / count;
          ctx.moveTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18);
          ctx.lineTo(x + Math.cos(a) * (24 + windup * 26), y + Math.sin(a) * (24 + windup * 26));
        }
      }
      ctx.stroke();
    } else if (e.kind === 'tombShade' || tyrant === 'blink') {
      const x = Math.round(e.aimX);
      const y = Math.round(e.aimY);
      const reach = tyrant ? TYRANT_BLINK_RADIUS : SHADE_STRIKE_RADIUS;
      const locked = e.stateTimer <= SHADE_LOCK_SECONDS;
      ctx.fillStyle = locked ? 'rgba(201, 42, 62, 0.3)' : 'rgba(141, 72, 196, 0.28)';
      ctx.strokeStyle = locked && blink ? '#f4eedc' : locked ? '#c92a3e' : '#b79bf0';
      ctx.beginPath();
      ctx.arc(x, y, reach, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Closes in on the centre as the strike gets nearer
      ctx.beginPath();
      ctx.arc(x, y, reach * Math.max(0, Math.min(1, e.stateTimer / SHADE_WINDUP_SECONDS)), 0, Math.PI * 2);
      ctx.stroke();
    } else if (e.kind === 'mirrorShade' && e.quaking) {
      const windup = 1 - Math.max(0, Math.min(1, e.stateTimer / MIRROR_QUAKE_WINDUP_SECONDS));
      ctx.fillStyle = `rgba(141, 72, 196, ${(0.12 + windup * 0.22).toFixed(2)})`;
      ctx.strokeStyle = blink ? '#f4eedc' : '#a86be0';
      ctx.beginPath();
      ctx.arc(Math.round(e.x), Math.round(e.y), MIRROR_QUAKE_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(Math.round(e.x), Math.round(e.y), MIRROR_QUAKE_RADIUS * windup, 0, Math.PI * 2);
      ctx.stroke();
    } else if (e.kind === 'gravebinder') {
      const left = Math.max(0, Math.min(1, e.stateTimer / BINDER_WINDUP_SECONDS));
      for (const spot of graveSpots(e)) {
        const x = Math.round(spot.x);
        const y = Math.round(spot.y);
        ctx.fillStyle = `rgba(111, 224, 168, ${(0.12 + (1 - left) * 0.3).toFixed(2)})`;
        ctx.strokeStyle = blink ? '#f4eedc' : '#6fe0a8';
        ctx.beginPath();
        ctx.ellipse(x, y + 4, 10, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (e.kind === 'cryptColossus') {
      const radius = stompRadius(e.isElite);
      const grow = 1 - Math.max(0, Math.min(1, e.stateTimer / COLOSSUS_WINDUP_SECONDS));
      ctx.fillStyle = 'rgba(201, 42, 62, 0.22)';
      ctx.beginPath();
      ctx.arc(Math.round(e.x), Math.round(e.y), radius * grow, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = blink ? '#f4eedc' : '#c92a3e';
      ctx.beginPath();
      ctx.arc(Math.round(e.x), Math.round(e.y), radius, 0, Math.PI * 2);
      ctx.stroke();
    } else if (e.kind === 'lanternWisp') {
      const locked = e.stateTimer <= WISP_LOCK_SECONDS;
      ctx.save();
      ctx.globalAlpha = locked ? 0.35 : 0.16;
      ctx.lineWidth = WISP_BEAM_HALF_WIDTH * 2;
      ctx.strokeStyle = locked ? '#c92a3e' : '#ffe08a';
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.aimX, e.aimY);
      ctx.stroke();
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = 1;
      ctx.strokeStyle = locked && blink ? '#f4eedc' : locked ? '#c92a3e' : '#ffe08a';
      ctx.stroke();
      ctx.restore();
    } else if (e.kind === 'sporecap' || tyrant === 'spore') {
      const radius = tyrant ? TYRANT_SPORE_RADIUS : sporeRadius(e.isElite);
      const grow = 1 - Math.max(0, Math.min(1, e.stateTimer / SPORE_WINDUP_SECONDS));
      const x = Math.round(e.x);
      const y = Math.round(e.y);
      ctx.fillStyle = 'rgba(224, 102, 140, 0.2)';
      ctx.beginPath();
      ctx.arc(x, y, radius * grow, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = blink ? '#ffd3e0' : '#e0668c';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (e.kind === 'rimeRam' || tyrant === 'charge') {
      const angle = Math.atan2(e.aimY - e.y, e.aimX - e.x);
      const locked = e.stateTimer <= RAM_LOCK_SECONDS;
      ctx.fillStyle = locked ? (blink ? '#f4eedc' : '#c92a3e') : '#dff4ff';
      for (let d = 16 + ((elapsedTime * 60) % 12); d < 112; d += 12) {
        for (let k = -4; k <= 4; k++) {
          const along = d - Math.abs(k);
          ctx.fillRect(
            Math.round(e.x + Math.cos(angle) * along - Math.sin(angle) * k),
            Math.round(e.y + Math.sin(angle) * along + Math.cos(angle) * k),
            1,
            1
          );
        }
      }
    }
  }
  ctx.restore();
}

/** Cinder Toad globs arcing towards their marked landing spots. */
export function drawCinderGlobs(
  ctx: CanvasRenderingContext2D,
  pools: readonly LavaPoolDef[]
): void {
  for (const pool of pools) {
    if (pool.phase !== 'telegraph' || pool.spitFromX === undefined || pool.spitFromY === undefined) {
      continue;
    }
    // Corner marks around the landing spot, since the hero often stands on top of it
    ctx.fillStyle = Math.floor(pool.timer * (pool.timer < 0.45 ? 18 : 8)) % 2 === 0 ? '#f7cf4f' : '#e86a24';
    for (const [cx, dirX] of [[pool.x - 3, 1], [pool.x + 18, -1]]) {
      for (const [cy, dirY] of [[pool.y - 3, 1], [pool.y + 18, -1]]) {
        ctx.fillRect(dirX > 0 ? cx : cx - 3, cy, 4, 1);
        ctx.fillRect(cx, dirY > 0 ? cy : cy - 3, 1, 4);
      }
    }
    for (const [lag, size, color] of [
      [0.12, 2, '#8f1d2c'],
      [0.06, 3, '#e86a24'],
      [0, 5, '#f7cf4f'],
    ] as const) {
      const t = 1 - pool.timer / LAVA_TELEGRAPH_SECONDS - lag;
      if (t < 0) continue;
      const x = pool.spitFromX + (pool.x + 8 - pool.spitFromX) * t;
      const y = pool.spitFromY + (pool.y + 8 - pool.spitFromY) * t - Math.sin(t * Math.PI) * 34;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
      if (lag === 0) {
        ctx.fillStyle = '#e86a24';
        ctx.fillRect(Math.round(x - 1), Math.round(y + 1), 3, 2);
      }
    }
  }
}
