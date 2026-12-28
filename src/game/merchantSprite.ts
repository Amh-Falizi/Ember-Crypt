import { FoePainter, GOLD, INK, LAVA, ramp, toCanvas, WOOD } from './foeSprites';

/** The merchant and his counter, in one frame. `x` and `y` mark the spot he stands on. */
export const MERCHANT_FRAME = { size: 72, x: 36, y: 38 } as const;

export type MerchantPose = 'idle0' | 'idle1' | 'blink';

const CLOAK = ramp('#7a3a68', '#ffe0ec');
const PACK = ramp('#8a6238', '#ffeec4');
const SKIN = ramp('#d49a6e', '#fff0d8');
const BEARD = ramp('#6b3d22', '#ffc98a');
const CLOTH = ramp('#a82f3f', '#ffd9b0');

function potion(p: FoePainter, x: number, y: number, color: string): void {
  p.part(() => {
    p.ball(x, y, 2.4, 2.4, ramp(color, '#ffffff'));
    p.px(x - 1, y - 4, '#e8f4ff', 2, 2);
    p.px(x - 1, y - 5, WOOD[2], 2);
  });
}

export function paintMerchant(pose: MerchantPose): (string | null)[][] {
  const p = new FoePainter(MERCHANT_FRAME.size, 0, 0);
  const dy = pose === 'idle1' ? 1 : 0;

  // A bulging backpack: bedroll, map tubes, a pan and a spare sword
  p.part(() => {
    p.line([[51, 22 + dy], [57, 5 + dy]], '#dfe5f2', 2);
    p.line([[49, 21 + dy], [54, 23 + dy]], GOLD[3], 2);
  });
  p.part(() => {
    p.line([[22, 20 + dy], [17, 7 + dy]], '#e6d3a4', 4);
    p.line([[16, 7 + dy], [18, 6 + dy]], '#b89a62', 2);
  });
  p.part(() => p.ball(36, 25 + dy, 17, 14, PACK));
  p.part(() => {
    p.ball(36, 9 + dy, 14, 4, ramp('#4f7a78', '#e8fff4'));
    for (const x of [27, 44]) p.px(x, 6 + dy, WOOD[1], 2, 7);
  });
  p.part(() => {
    p.ball(18, 30 + dy, 4, 4, ramp('#6d7392', '#ffffff'));
    p.ball(18, 30 + dy, 2, 2, ramp('#3e4258'));
  });

  // Cloak and arms
  p.part(() => {
    p.poly([[28, 24 + dy], [44, 24 + dy], [50, 34 + dy], [51, 46], [21, 46], [22, 34 + dy]], CLOAK);
    p.poly([[33, 27 + dy], [39, 27 + dy], [41, 46], [31, 46]], ramp('#3f2a52'));
    p.line([[32, 28 + dy], [30, 44]], GOLD[2]);
    p.line([[40, 28 + dy], [42, 44]], GOLD[1]);
  });
  p.part(() => p.limb([[47, 29 + dy], [52, 35 + dy], [48, 39]], 7, 6, CLOAK));
  p.part(() => p.ball(47, 40, 2.4, 2, SKIN));
  p.part(() => p.limb([[25, 29 + dy], [18, 32 + dy], [15, 27 + dy]], 7, 6, CLOAK));
  p.part(() => p.ball(14, 25 + dy, 2.6, 2.4, SKIN));
  // The coin he is always holding up
  p.part(() => {
    p.ball(14, 20 + dy, 3, 3, GOLD);
    p.px(14, 19 + dy, GOLD[0], 1, 3);
  });

  // Hood, face and beard
  p.part(() => {
    p.ball(36, 17 + dy, 10, 10, CLOAK);
    p.poly([[32, 9 + dy], [38, 5 + dy], [42, 10 + dy]], CLOAK);
    p.ball(36, 18.5 + dy, 7.4, 7.4, ['#2a1430', '#2a1430', '#2a1430', '#2a1430', '#2a1430']);
  });
  p.part(() => {
    p.ball(36, 18.5 + dy, 6, 5.6, SKIN);
    p.px(30, 14 + dy, '#8a5638', 13);
  }, null);
  p.part(() => {
    p.poly([[30, 20 + dy], [42, 20 + dy], [41, 25 + dy], [36, 29 + dy], [31, 25 + dy]], BEARD);
    p.line([[32, 20 + dy], [36, 21 + dy], [40, 20 + dy]], BEARD[3], 2);
    p.px(34, 23 + dy, '#fff3dc', 5);
    p.px(35, 24 + dy, '#5c1a24', 3);
  }, null);
  p.part(() => {
    for (const x of [32, 39]) {
      p.px(x, 15 + dy, BEARD[1], 3);
      if (pose === 'blink') p.px(x, 18 + dy, INK, 2);
      else {
        p.px(x, 17 + dy, INK, 2, 2);
        p.px(x, 17 + dy, '#ffd75a');
      }
    }
    p.px(35, 18 + dy, SKIN[3], 2, 2);
    p.px(37, 19 + dy, SKIN[1]);
  }, null);
  p.part(() => p.ball(36, 30 + dy, 2, 2, GOLD));

  // Counter with a striped cloth
  p.part(() => {
    p.box(11, 41, 51, 13, WOOD);
    for (const x of [20, 53]) p.px(x, 44, WOOD[1], 1, 9);
    p.px(11, 41, WOOD[3], 51, 2);
    p.px(11, 41, WOOD[4], 40);
    for (const x of [13, 58]) p.px(x, 46, GOLD[3], 2, 2);
  });
  p.part(() => {
    p.px(24, 41, CLOTH[2], 26, 8);
    for (const x of [28, 36, 44]) p.px(x, 41, '#f0dcb4', 3, 8);
    p.px(24, 41, CLOTH[3], 26);
    for (let x = 24; x < 50; x += 4) p.px(x, 49, GOLD[3], 2, 2);
    p.px(24, 48, GOLD[2], 26);
  });

  // Goods for sale
  p.part(() => {
    for (const [x, y, w] of [[14, 39, 7], [15, 37, 6], [14, 35, 6]]) {
      p.px(x, y, GOLD[3], w, 1);
      p.px(x, y + 1, GOLD[1], w, 1);
      p.px(x, y, GOLD[4], 2);
    }
  });
  potion(p, 27, 38, '#d63a52');
  potion(p, 33, 38, '#3a9ed6');
  p.part(() => {
    p.px(53, 31, INK, 6, 1);
    p.px(52, 32, WOOD[1], 8, 2);
    p.ball(55.5, 36, 3, 3, [LAVA.deep, LAVA.hot, LAVA.hot, LAVA.bright, '#fff3c4']);
    p.px(52, 39, WOOD[1], 8, 2);
    p.px(54, 29, WOOD[2], 4);
  });
  return p.cells;
}

const cache = new Map<MerchantPose, HTMLCanvasElement>();

export function getMerchantSprite(pose: MerchantPose): HTMLCanvasElement {
  let sprite = cache.get(pose);
  if (!sprite) {
    sprite = toCanvas(paintMerchant(pose));
    cache.set(pose, sprite);
  }
  return sprite;
}
