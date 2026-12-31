import type { SpriteVariant } from './sprites';

/** Any hero picture turned into a dark copy with a cold glow around its edge. */
const cache = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();

function paint(size: { width: number; height: number }, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = size.width + 2;
  canvas.height = size.height + 2;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx);
  return canvas;
}

export function getShadowCanvas(sprite: SpriteVariant): HTMLCanvasElement {
  let shadow = cache.get(sprite.canvas);
  if (!shadow) {
    const tinted = (color: string, spots: readonly (readonly [number, number])[]) =>
      paint(sprite, (ctx) => {
        for (const [x, y] of spots) ctx.drawImage(sprite.canvas, x, y);
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, sprite.width + 2, sprite.height + 2);
      });
    const edge = tinted('#a86be0', [[0, 1], [2, 1], [1, 0], [1, 2]]);
    const body = tinted('rgba(18, 7, 36, 0.74)', [[1, 1]]);
    shadow = paint(sprite, (ctx) => {
      ctx.drawImage(edge, 0, 0);
      ctx.drawImage(body, 0, 0);
    });
    cache.set(sprite.canvas, shadow);
  }
  return shadow;
}
