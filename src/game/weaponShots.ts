import { PALETTE_HEX } from './palette';

/** The flame staff's fire: a flickering tongue, pointing the way it flies. */
export function drawFlameShot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  elapsed: number
): void {
  const flick = Math.floor(elapsed * 24 + x) % 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(232, 106, 36, 0.2)';
  ctx.fillRect(-7, -4, 14, 8);
  ctx.fillRect(-4, -7, 8, 14);
  ctx.rotate(angle);
  // A round head with a tail that licks from side to side
  ctx.fillStyle = '#d9401f';
  ctx.fillRect(-10, flick ? -2 : 0, 4, 2);
  ctx.fillRect(-7, -3, 11, 6);
  ctx.fillRect(-4, -4, 7, 8);
  ctx.fillStyle = '#ff8a3b';
  ctx.fillRect(-6, flick ? -2 : 0, 3, 2);
  ctx.fillRect(-4, -3, 7, 6);
  ctx.fillRect(3, -2, 2, 4);
  ctx.fillStyle = PALETTE_HEX.gold;
  ctx.fillRect(-2, -2, 5, 4);
  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(1, -1, 2, 2);
  ctx.restore();
}

/** The crossbow's bolt: short, thick and steel, with a streak behind it. */
export function drawQuarrel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  finisher: boolean
): void {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  ctx.fillStyle = finisher ? 'rgba(247, 207, 79, 0.4)' : 'rgba(232, 237, 255, 0.28)';
  ctx.fillRect(-20, -1, 14, 2);
  ctx.fillStyle = '#0d0814';
  ctx.fillRect(-8, -2, 16, 4);
  ctx.fillStyle = '#a46033';
  ctx.fillRect(-6, -1, 10, 2);
  ctx.fillStyle = '#a8e05a';
  ctx.fillRect(-8, -3, 3, 2);
  ctx.fillRect(-8, 1, 3, 2);
  ctx.fillStyle = finisher ? PALETTE_HEX.gold : '#f1f5ff';
  ctx.fillRect(4, -2, 3, 4);
  ctx.fillRect(7, -1, 2, 2);
  ctx.restore();
}
