import { PALETTE } from './palette';
import { BiomeFoeKind, ClassId, DeepFoeKind, PowerUpId } from './rules';

export interface SpriteVariant {
  canvas: HTMLCanvasElement;
  flash: HTMLCanvasElement;
  width: number;
  height: number;
}

export interface BiomeFoeSprites {
  idle: SpriteVariant[];
  windup: SpriteVariant;
  attack: SpriteVariant;
  recover: SpriteVariant;
  death: SpriteVariant[];
}

export interface SpriteBank {
  heroDown: SpriteVariant[];
  heroUp: SpriteVariant[];
  heroSide: SpriteVariant[];
  heroSideFlip: SpriteVariant[];
  heroDownIdle: SpriteVariant[];
  heroUpIdle: SpriteVariant[];
  heroSideIdle: SpriteVariant[];
  heroSideIdleFlip: SpriteVariant[];
  slime: SpriteVariant[];
  slimeLunge: SpriteVariant;
  slimeDeath: SpriteVariant[];
  miniSlime: SpriteVariant[];
  miniSlimeLunge: SpriteVariant;
  miniSlimeDeath: SpriteVariant[];
  skeleton: SpriteVariant[];
  skeletonDraw: SpriteVariant;
  skeletonRelease: SpriteVariant;
  skeletonDeath: SpriteVariant[];
  bat: SpriteVariant[];
  batAttack: SpriteVariant;
  batDeath: SpriteVariant;
  boss: SpriteVariant[];
  bossWindup: SpriteVariant;
  bossSlam: SpriteVariant;
  bossDefeat: SpriteVariant;
  magmaGolem: SpriteVariant[];
  magmaGolemWindup: SpriteVariant;
  magmaGolemCast: SpriteVariant;
  magmaGolemDefeat: SpriteVariant;
  boneLich: SpriteVariant[];
  boneLichWindup: SpriteVariant;
  boneLichCast: SpriteVariant;
  boneLichDefeat: SpriteVariant;
  frostWarden: SpriteVariant[];
  frostWardenWindup: SpriteVariant;
  frostWardenCast: SpriteVariant;
  frostWardenDefeat: SpriteVariant;
  briarSovereign: SpriteVariant[];
  briarSovereignWindup: SpriteVariant;
  briarSovereignCast: SpriteVariant;
  briarSovereignDefeat: SpriteVariant;
  emberTyrant: SpriteVariant[];
  emberTyrantWindup: SpriteVariant;
  emberTyrantCast: SpriteVariant;
  emberTyrantDefeat: SpriteVariant;
  shieldbearer: SpriteVariant[];
  shieldbearerDeath: SpriteVariant[];
  volatile: SpriteVariant[];
  volatileLunge: SpriteVariant;
  volatileDeath: SpriteVariant[];
  biomeFoes: Record<BiomeFoeKind | DeepFoeKind, BiomeFoeSprites>;
  floors: HTMLCanvasElement[];
  wallTop: HTMLCanvasElement;
  wallFront: HTMLCanvasElement;
  wallBrick: HTMLCanvasElement;
  pillar: HTMLCanvasElement;
  crate: SpriteVariant;
  crateCracked: SpriteVariant;
  crateShatter: SpriteVariant[];
  pot: SpriteVariant;
  potCracked: SpriteVariant;
  potShatter: SpriteVariant[];
  torch: HTMLCanvasElement[];
  spikeOff: HTMLCanvasElement;
  spikeWarn: HTMLCanvasElement;
  spikeOn: HTMLCanvasElement;
  lavaWarn: HTMLCanvasElement[];
  lava: HTMLCanvasElement[];
  heart: HTMLCanvasElement;
  heartFrames: HTMLCanvasElement[];
  coin: HTMLCanvasElement[];
  xpGem: HTMLCanvasElement[];
  powerUps: Record<PowerUpId, HTMLCanvasElement[]>;
  arrow: HTMLCanvasElement;
  bone: HTMLCanvasElement;
  arcaneBolt: HTMLCanvasElement;
  fireball: HTMLCanvasElement;
  soulOrb: HTMLCanvasElement;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function renderMatrix(
  matrix: string[],
  flipX = false,
  flashColor?: string,
  colorOverrides?: Record<string, string>
): HTMLCanvasElement {
  const h = matrix.length;
  const w = matrix[0].length;
  const [canvas, ctx] = makeCanvas(w, h);
  for (let y = 0; y < h; y++) {
    const row = matrix[y];
    for (let x = 0; x < w; x++) {
      const ch = row[flipX ? w - 1 - x : x];
      const baseColor = colorOverrides?.[ch] ?? PALETTE[ch];
      if (!baseColor) continue;
      ctx.fillStyle = flashColor ?? baseColor;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

function buildVariant(
  matrix: string[],
  flipX = false,
  colorOverrides?: Record<string, string>
): SpriteVariant {
  const h = matrix.length;
  const w = matrix[0].length;
  return {
    canvas: renderMatrix(matrix, flipX, undefined, colorOverrides),
    flash: renderMatrix(matrix, flipX, PALETTE['w'], colorOverrides),
    width: w,
    height: h,
  };
}

// ============================================================
// HERO SPRITES (16x16) — Knight with crimson cape & gold crest
// ============================================================
const HERO_DOWN_0 = [
  '.....kkkkkk.....',
  '....kyyyyyyk....',
  '...kkawaaawkk...',
  '..kllaaaaalllk..',
  '..klawwwwwwalk..',
  '..klwkwkkwkwlk..',
  '..kllwaaaawllk..',
  '..krrkkwwkkrrk..',
  '.krrrklllkrrkrk.',
  '.krkrklylkkrkrk.',
  '.krrkllallkkrkk.',
  '..k.kbbllbbk.k..',
  '....kbk..kbk....',
  '....kpk..kpk....',
  '....kkk..kkk....',
  '................',
];

const HERO_DOWN_1 = [
  '................',
  '.....kkkkkk.....',
  '....kyyyyyyk....',
  '...kkawaaawkk...',
  '..kllaaaaalllk..',
  '..klawwwwwwalk..',
  '..klwkwkkwkwlk..',
  '..kllwaaaawllk..',
  '..krrkkwwkkrrk..',
  '.krrrklllkrrkrk.',
  '.krkrklylkkrkrk.',
  '.krrkllallkkrkk.',
  '....kbbllbbk....',
  '....kbk..kbk....',
  '....kpk..kpk....',
  '....kkk..kkk....',
];

const HERO_DOWN_W1 = [
  '.....kkkkkk.....',
  '....kyyyyyyk....',
  '...kkawaaawkk...',
  '..kllaaaaalllk..',
  '..klawwwwwwalk..',
  '..klwkwkkwkwlk..',
  '..kllwaaaawllk..',
  '..krrkkwwkkrrk..',
  '.krrrklllkrrkrk.',
  '.krkrklylkkrkrk.',
  '..krkllallkkrk..',
  '...kbbbllbbbk...',
  '...kbk...kpk....',
  '...kkk...kkk....',
  '................',
  '................',
];

const HERO_DOWN_W3 = [
  '.....kkkkkk.....',
  '....kyyyyyyk....',
  '...kkawaaawkk...',
  '..kllaaaaalllk..',
  '..klawwwwwwalk..',
  '..klwkwkkwkwlk..',
  '..kllwaaaawllk..',
  '..krrkkwwkkrrk..',
  '.krrrklllkrrkrk.',
  '.krkrklylkkrkrk.',
  '..krkllallkkrk..',
  '...kbbllbbbk....',
  '....kpk...kbk...',
  '....kkk...kkk...',
  '................',
  '................',
];

const HERO_UP_0 = [
  '.....kkkkkk.....',
  '....kyyyyyyk....',
  '...kllaaaallk...',
  '..kllaawwaallk..',
  '..kllaaaaalllk..',
  '..kllllllllllk..',
  '..krrkllkllrrk..',
  '.krrrrrrrrrrrrk.',
  '.krrorrrrrrorrk.',
  '.krrrrrrrrrrrrk.',
  '.krrkrrrrrrkrrk.',
  '..k.krk..krk.k..',
  '....kbk..kbk....',
  '....kpk..kpk....',
  '....kkk..kkk....',
  '................',
];

const HERO_UP_1 = [
  '................',
  '.....kkkkkk.....',
  '....kyyyyyyk....',
  '...kllaaaallk...',
  '..kllaawwaallk..',
  '..kllaaaaalllk..',
  '..kllllllllllk..',
  '..krrkllkllrrk..',
  '.krrrrrrrrrrrrk.',
  '.krrorrrrrrorrk.',
  '.krrrrrrrrrrrrk.',
  '..krrkrrrrkrrk..',
  '....kbk..kbk....',
  '....kpk..kpk....',
  '....kkk..kkk....',
  '................',
];

const HERO_UP_W1 = [
  '.....kkkkkk.....',
  '....kyyyyyyk....',
  '...kllaaaallk...',
  '..kllaawwaallk..',
  '..kllaaaaalllk..',
  '..kllllllllllk..',
  '..krrkllkllrrk..',
  '.krrrrrrrrrrrrk.',
  '.krrorrrrrrorrk.',
  '.krrrrrrrrrrrrk.',
  '..krrkrrrrkrrk..',
  '...kbk...kpk....',
  '...kkk...kkk....',
  '................',
  '................',
  '................',
];

const HERO_UP_W3 = [
  '.....kkkkkk.....',
  '....kyyyyyyk....',
  '...kllaaaallk...',
  '..kllaawwaallk..',
  '..kllaaaaalllk..',
  '..kllllllllllk..',
  '..krrkllkllrrk..',
  '.krrrrrrrrrrrrk.',
  '.krrorrrrrrorrk.',
  '.krrrrrrrrrrrrk.',
  '..krrkrrrrkrrk..',
  '....kpk...kbk...',
  '....kkk...kkk...',
  '................',
  '................',
  '................',
];

// Facing RIGHT (flipped for LEFT)
const HERO_SIDE_0 = [
  '.....kkkkkk.....',
  '....kyyyyyyk....',
  '...kklaaaawkk...',
  '...kllaaaawlk...',
  '..kllaawwwwwk...',
  '..kllaawwkwwk...',
  '..krrllaaaaak...',
  '.krrrkllwwllk...',
  '.krrokllayllk...',
  '.krrklllaalkk...',
  '.krrkbbllbbk....',
  '..k..kbkkbk.....',
  '.....kbkkpk.....',
  '.....kkkkkk.....',
  '................',
  '................',
];

const HERO_SIDE_1 = [
  '................',
  '.....kkkkkk.....',
  '....kyyyyyyk....',
  '...kklaaaawkk...',
  '...kllaaaawlk...',
  '..kllaawwwwwk...',
  '..kllaawwkwwk...',
  '..krrllaaaaak...',
  '.krrrkllwwllk...',
  '.krrokllayllk...',
  '.krrklllaalkk...',
  '..k.kbbllbbk....',
  '.....kbkkbk.....',
  '.....kbkkpk.....',
  '.....kkkkkk.....',
  '................',
];

const HERO_SIDE_W1 = [
  '.....kkkkkk.....',
  '....kyyyyyyk....',
  '...kklaaaawkk...',
  '...kllaaaawlk...',
  '..kllaawwwwwk...',
  '..kllaawwkwwk...',
  '..krrllaaaaak...',
  '.krrrkllwwllk...',
  '.krrokllayllk...',
  '.krrklllaalkk...',
  '..k.kbbllbbk....',
  '....kbk..kbk....',
  '...kbk....kpk...',
  '...kkk....kkk...',
  '................',
  '................',
];

const HERO_SIDE_W3 = [
  '.....kkkkkk.....',
  '....kyyyyyyk....',
  '...kklaaaawkk...',
  '...kllaaaawlk...',
  '..kllaawwwwwk...',
  '..kllaawwkwwk...',
  '..krrllaaaaak...',
  '.krrrkllwwllk...',
  '.krrokllayllk...',
  '.krrklllaalkk...',
  '..k.kbbllbbk....',
  '.....kbbkbk.....',
  '....kpk.kbk.....',
  '....kkk.kkk.....',
  '................',
  '................',
];

// ============================================================
// SLIME (16x16) & MINI-SLIME (8x8)
// ============================================================
const SLIME_0 = [
  '................',
  '................',
  '................',
  '......kkkk......',
  '....kkmmmmkk....',
  '...kmwmmmmmmk...',
  '..kmwmwmmmmmmk..',
  '..kmmmmmmmmmmk..',
  '.kmmmkmmmmkmmmk.',
  '.kmmmkmmmmkmmmk.',
  '.kmmgmmggmmgmmk.',
  '.kggmmmmmmmmggk.',
  '..kggggggggggk..',
  '...kkkkkkkkkk...',
  '................',
  '................',
];

const SLIME_1 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '.....kkkkkk.....',
  '...kkmmmmmmkk...',
  '..kmwmmmmmmmmk..',
  '.kmwmwmmmmmmmmk.',
  '.kmmmkmmmmkmmmk.',
  '.kmmmkmmmmkmmmk.',
  'kmmggmmggmmggmmk',
  'kggggggggggggggk',
  '.kkkkkkkkkkkkkk.',
  '................',
  '................',
];

const SLIME_LUNGE = [
  '................',
  '......kkkk......',
  '.....kmmmmk.....',
  '....kmwmmmmk....',
  '...kmwmwmmmmk...',
  '...kmmmmmmmmk...',
  '...kmmkmmkmmk...',
  '...kmmkmmkmmk...',
  '...kmmmmmmmmk...',
  '...kmmgmmgmmk...',
  '...kggmmmmggk...',
  '....kggggggk....',
  '....kggggggk....',
  '.....kkkkkk.....',
  '................',
  '................',
];

const SLIME_DEATH_0 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '....kk....kk....',
  '..kkmmkkkkmmkk..',
  '.kmmmmmmmmmmmmk.',
  'kmmgmmggggmmgmmk',
  'kggggggggggggggk',
  '.kkkkkkkkkkkkkk.',
  '................',
  '................',
];

const SLIME_DEATH_1 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '..k...kkkk...k..',
  '.kmk.kmmmmk.kmk.',
  'kggkggggggggkggk',
  '.kk.kkkkkkkk.kk.',
  '................',
  '................',
];

const MINI_SLIME_0 = [
  '..kkkk..',
  '.kmmmmk.',
  'kmwmmmmk',
  'kmkmmkmk',
  'kmmggmmk',
  '.kggggk.',
  '..kkkk..',
  '........',
];

const MINI_SLIME_1 = [
  '........',
  '.kkkkkk.',
  'kmwmmmmk',
  'kmkmmkmk',
  'kggggggk',
  'kggggggk',
  '.kkkkkk.',
  '........',
];

const MINI_SLIME_LUNGE = [
  '..kkkk..',
  '.kmwmmk.',
  '.kmkkmk.',
  '.kmmmmk.',
  '.kmmmmk.',
  '.kggggk.',
  '..kkkk..',
  '........',
];

const MINI_SLIME_DEATH_0 = [
  '........',
  '........',
  '........',
  '........',
  '.k.kk.k.',
  'kmmggmmk',
  '.kkkkkk.',
  '........',
];

const MINI_SLIME_DEATH_1 = [
  '........',
  '........',
  '........',
  '........',
  '........',
  'k.kggk.k',
  '..kkkk..',
  '........',
];

// ============================================================
// SKELETON ARCHER (16x16)
// ============================================================
const SKELETON_0 = [
  '.....kkkkkk.....',
  '....kwwwwwwk....',
  '...kwwaaaawwk...',
  '...kwwkwwkwwk...',
  '...kwwkwwkwwk...',
  '....kwawwawk.kb.',
  '...k.kwwwwk.kbnk',
  '..kvkkakkaakbnk.',
  '.kvvkawkkwakbnk.',
  '.kvvkkwwwwkkb.k.',
  '..k..kawwak..k..',
  '.....kw..wk.....',
  '.....ka..ak.....',
  '.....kw..wk.....',
  '.....kk..kk.....',
  '................',
];

const SKELETON_1 = [
  '................',
  '.....kkkkkk.....',
  '....kwwwwwwk....',
  '...kwwaaaawwk...',
  '...kwwkwwkwwk...',
  '...kwwkwwkwwk...',
  '....kwawwawk.kb.',
  '...k.kwwwwk.kbnk',
  '..kvkkakkaakbnk.',
  '.kvvkawkkwakbnk.',
  '.kvvkkwwwwkkb.k.',
  '.....kawwak..k..',
  '....kw....wk....',
  '....ka....ak....',
  '....kk....kk....',
  '................',
];

const SKELETON_DEATH_0 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '.....kkkkkk.....',
  '....kwwwwwwk....',
  '...kwwkwwkwwk...',
  '..kvkwawwawk....',
  '.kvvkkakkaak.kb.',
  '..kk.kw..wk.kbnk',
  '..kkkkk..kkkkkk.',
  '................',
  '................',
];

const SKELETON_DEATH_1 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '....kkkkkk......',
  '...kwwkwwkk.kkk.',
  '..kwaaawkkakwwwk',
  '.kkkkkkkkkkkkkkk',
  '................',
  '................',
];

// ============================================================
// SKELETON BONE THROWER (16x16) — bowless poses with bone
// ============================================================
const SKELETON_THROW_0 = [
  '.....kkkkkk.....',
  '....kwwwwwwk....',
  '...kwwaaaawwk...',
  '...kwwkwwkwwk...',
  '...kwwkwwkwwk...',
  '....kwawwawk..k.',
  '...k.kwwwwk..kwk',
  '..kvkkakkaak.kak',
  '.kvvkawkkwak.kwk',
  '.kvvkkwwwwkkkwwk',
  '..k..kawwak..kk.',
  '.....kw..wk.....',
  '.....ka..ak.....',
  '.....kw..wk.....',
  '.....kk..kk.....',
  '................',
];

const SKELETON_THROW_1 = [
  '................',
  '.....kkkkkk.....',
  '....kwwwwwwk....',
  '...kwwaaaawwk...',
  '...kwwkwwkwwk...',
  '...kwwkwwkwwk...',
  '....kwawwawk..k.',
  '...k.kwwwwk..kwk',
  '..kvkkakkaak.kak',
  '.kvvkawkkwak.kwk',
  '.kvvkkwwwwkkkwwk',
  '.....kawwak..kk.',
  '....kw....wk....',
  '....ka....ak....',
  '....kk....kk....',
  '................',
];

const SKELETON_THROW_WINDUP = [
  '..........kk.kk.',
  '....kkkkkkwwkwwk',
  '...kwwwwwwkwaak.',
  '..kwwaaaawwkwwk.',
  '..kwwkwwkwwkwwk.',
  '..kwwkwwkwwk.k..',
  '...kwawwawk.kwk.',
  '..kvkkwwwwkkwak.',
  '.kvvkakkaak.kk..',
  '.kvvkkwwwwk.....',
  '..k..kawwak.....',
  '.....kw..wk.....',
  '....ka....ak....',
  '....kw....wk....',
  '....kk....kk....',
  '................',
];

const SKELETON_THROW_RELEASE = [
  '................',
  '.....kkkkkk.....',
  '....kwwwwwwk....',
  '...kwwaaaawwk...',
  '...kwwkwwkwwk...',
  '...kwwkwwkwwk...',
  '....kwawwawk....',
  '..kvkkwwwwkkkkk.',
  '.kvvkakkaakwwwwk',
  '.kvvkwwwwkkakkak',
  '..k..kawwak..kk.',
  '....kw...wk.....',
  '...ka.....ak....',
  '...kw.....wk....',
  '...kk.....kk....',
  '................',
];

const SKELETON_THROW_DEATH_0 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '.....kkkkkk.....',
  '....kwwwwwwk....',
  '...kwwkwwkwwk...',
  '..kvkwawwawk.kk.',
  '.kvvkkakkaakkwwk',
  '..kk.kw..wk.kaak',
  '..kkkkk..kkkkkk.',
  '................',
  '................',
];

const SKELETON_THROW_DEATH_1 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '....kkkkkk...kk.',
  '...kwwkwwkk.kwwk',
  '..kwaaawkka.kaak',
  '.kkkkkkkkkkkkkk.',
  '................',
  '................',
];

// ============================================================
// SHADOW BAT (16x16)
// ============================================================
const BAT_0 = [
  '................',
  '.k............k.',
  'kdk...kkkk...kdk',
  'kvdk.kdvvdk.kdvK'.toLowerCase(),
  'kvvdkdvvvvdkdvvk',
  '.kvvvdvrwrdvvvk.',
  '..kvvvvddvvvvvk.',
  '...kdvvwwvvddk..',
  '....kkdvvvdkk...',
  '......k..k......',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const BAT_1 = [
  '................',
  '................',
  '................',
  '......kkkk......',
  '.....kdvvdk.....',
  '....kdvvvvdk....',
  '...kdvvrwrdvk...',
  '..kdvvvddvvvdk..',
  '.kvvvvdkkdvvvvk.',
  'kdvvdk.kk.kdvvdk',
  'kvdk........kdvk',
  'kdk..........kdk',
  '.k............k.',
  '................',
  '................',
  '................',
];

const BAT_ATTACK = [
  '................',
  '................',
  '..kk........kk..',
  '.kdk..kkkk..kdk.',
  '.kvdkkdvvdkkdvk.',
  '..kvvdvrwrdvvk..',
  '...kvvrrorvvk...',
  '...kdvvwwvvdk...',
  '....kkdvvdkk....',
  '.....kw..wk.....',
  '......k..k......',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const BAT_DEATH = [
  '................',
  '................',
  '................',
  '................',
  '......kkkk......',
  '.....kdvvdk.....',
  '....kkdvvdkk....',
  '....kvvddvvk....',
  '....kdvrwvk.....',
  '.....kdvvdk.....',
  '......kddk......',
  '......k..k......',
  '................',
  '................',
  '................',
  '................',
];

// ============================================================
// CRYPT KNIGHT BOSS (24x24)
// ============================================================
const BOSS_0 = [
  '....kk............kk....',
  '...kywk..kkkkkk..kwyk...',
  '...kwwkklaaaaaalkkwwk...',
  '....kwwlaallllaalwwk....',
  '.....kllaakkkaalllk.....',
  '.....klakkkkkkkalkk.....',
  '.....klakookkoolakk.....',
  '.....klakyykkyylakk.....',
  '..kkkklakkkkkkklakkkkk..',
  '.kllallakllwwllkalalllk.',
  'klaaalllkllrrllklllaaalk',
  'klallkrrkllrrllkrrkllalk',
  'kllkkrrrrklaalkrrrrkkllk',
  '.kk.krrorklaalkrorrk.kk.',
  '....krrrklaaalkrrrrk.kpk',
  '....krrkllallallkrrk.kak',
  '....krrkllkyyklkrrrk.kak',
  '....k..kllallalk..k..kak',
  '.......kllk..kllk....kyk',
  '.......kppk..kppk....kbk',
  '.......kllk..kllk...kbkk',
  '.......kddk..kddk...kkk.',
  '.......kkkk..kkkk.......',
  '........................',
];

const BOSS_1 = [
  '........................',
  '....kk............kk....',
  '...kywk..kkkkkk..kwyk...',
  '...kwwkklaaaaaalkkwwk...',
  '....kwwlaallllaalwwk....',
  '.....kllaakkkaalllk.....',
  '.....klakkkkkkkalkk.....',
  '.....klakookkoolakk.....',
  '.....klakyykkyylakk.....',
  '..kkkklakkkkkkklakkkkk..',
  '.kllallakllwwllkalalllk.',
  'klaaalllkllrrllklllaaalk',
  'klallkrrkllrrllkrrkllalk',
  'kllkkrrrrklaalkrrrrkkllk',
  '.kk.krrorklaalkrorrk.kpk',
  '....krrrklaaalkrrrrk.kak',
  '....krrkllallallkrrk.kak',
  '....krrkllkyyklkrrrk.kak',
  '.......kllallalk.....kyk',
  '......kllk....kllk...kbk',
  '......kppk....kppk..kbkk',
  '......kddk....kddk..kkk.',
  '......kkkk....kkkk......',
  '........................',
];

const BOSS_WINDUP = [
  '....kk..kkkk..kk....kpk.',
  '...kywklaaaalkywk...kak.',
  '...kwwkllwwllkwwk..kwwk.',
  '....kwlaallllaalw..kwwk.',
  '.....klaakkkaallk..kwwk.',
  '.....klakkkkkkalk..kwwk.',
  '.....klakyykkyylk..kyyk.',
  '..kkkklakyykkyylk..kbk..',
  '.kllallakllwwllkk.kbkk..',
  'klaaalllkllrrllkllakkk..',
  'klallkrrklloooolrklalk..',
  'kllkkrrrrklaalkrrklllk..',
  '.kk.krrorklaalkrork.kk..',
  '....krrrklaaalkrrrk.....',
  '....krrkllallallkrrk....',
  '....krrkllkyyklkrrrk....',
  '....k..kllallalk..k.....',
  '.......kllk..kllk.......',
  '.......kppk..kppk.......',
  '.......kllk..kllk.......',
  '.......kddk..kddk.......',
  '.......kkkk..kkkk.......',
  '........................',
  '........................',
];

const BOSS_SLAM = [
  '....kk............kk....',
  '...koyk..kkkkkk..kyok...',
  '...kyykkloooooolkkyyk...',
  '....kyylaallllaalyyk....',
  '.....kllaakkkaalllk.....',
  '.....klakkkkkkkalkk.....',
  '.....klakyykkyylakk.....',
  '..kkkklakyykkyylakkkkk..',
  '.kllallakllwwllkalalllk.',
  'klaaalllklloooollllaaalk',
  'klallkrrklloooolrrkllalk',
  'kllkkrrrrklaalkrrrrkkllk',
  '.kk.krrorklaalkrorrk.kk.',
  '....krrrklaaalkrrrrk....',
  '...krrrkllallallkrrrk...',
  '...krrk.llkyyklk.krrk...',
  '..kllk..kllallalk.kllk..',
  '..kppk..kll..kllk.kppk..',
  '..kddk..kpp..kppk.kddk..',
  '..kkkk..kkk..kkkk.kkkk..',
  '.....kkkyyyyyyyykkk.....',
  '....kooyywwwwwwyyook....',
  '.....kkkkkkkkkkkkkk.....',
  '........................',
];

const BOSS_DEFEAT = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '....kk............kk....',
  '...kyyk..kkkkkk..kyyk...',
  '..kllkklaaaaaalkkllkk...',
  '..klllaallllaallalllk...',
  '..krrkllkkkkkkllkrrkk...',
  '.krrkllakookkoolakkrrk..',
  '.krkllallllwwllallakrk..',
  'kk.krrkllrrllrrlkrrk.kk.',
  'k..krrkllkyyklkrrk..kpk.',
  '...kddkllallallkddk.kak.',
  '..kppk.kppk..kppk...kyk.',
  '..kkkk.kkkk..kkkk..kbkk.',
  '....................kkk.',
  '........................',
  '........................',
];

// ============================================================
// MAGMA GOLEM BOSS (24x24) — Obsidian & molten core brute
// ============================================================
const MAGMA_GOLEM_0 = [
  '.......kkkkkkkkkk.......',
  '.....kkddpppppdddkk.....',
  '....kddppoorrooppddk....',
  '...kdpproyyyyyyorppdk...',
  '...kdppkkooyyookkppdk...',
  '...kdpkwwkoyyokwwkpdk...',
  '..kkddkwwkoyyokwwkddkk..',
  '.kddpddkkroooorkkddpddk.',
  'kddppddprooyyoorpddppddk',
  'kdproodproywwyorpdoorpdk',
  'kdroyodppoyyyyoppdoyordk',
  'kdppddpkkooyyookkpddppdk',
  'kddpddkppooyyooppkddpddk',
  'kddpppkpproyyorppkpppddk',
  '.kdddkkddpoooopddkkdddk.',
  '..kkk.kddproorpddk.kkk..',
  '......kddppddppddk......',
  '......kppk.kk.kppk......',
  '......kdok....kodk......',
  '......kppk....kppk......',
  '.....kddok....koddk.....',
  '.....kdddk....kdddk.....',
  '.....kkkkk....kkkkk.....',
  '........................',
];

const MAGMA_GOLEM_1 = [
  '........................',
  '.......kkkkkkkkkk.......',
  '.....kkddpppppdddkk.....',
  '....kddppoorrooppddk....',
  '...kdpproyyyyyyorppdk...',
  '...kdppkkooyyookkppdk...',
  '...kdpkwwkoyyokwwkpdk...',
  '..kkddkwwkoyyokwwkddkk..',
  '.kddpddkkroooorkkddpddk.',
  'kddppddprooyyoorpddppddk',
  'kdproodproywwyorpdoorpdk',
  'kdroyodppoyyyyoppdoyordk',
  'kdppddpkkooyyookkpddppdk',
  'kddpddkppooyyooppkddpddk',
  'kddpppkpproyyorppkpppddk',
  '.kdddkkddpoooopddkkdddk.',
  '..kkk.kddproorpddk.kkk..',
  '......kddppddppddk......',
  '.....kppk..kk..kppk.....',
  '.....kdok......kodk.....',
  '.....kddok....koddk.....',
  '.....kdddk....kdddk.....',
  '.....kkkkk....kkkkk.....',
  '........................',
];

const MAGMA_GOLEM_WINDUP = [
  '.kkkkk.kkkkkkkkkk.kkkkk.',
  'koyyok.kddppppddk.koyyok',
  'kdwodkkdppoorroppdkdowdk',
  'kddpdkdpproyyyyorpdkpddk',
  'kddpk.kdppkkooyookk.kpdk',
  '.kkk..kdpkyykoykyyk..kkk',
  '.....kkddkyykoykyykddkk.',
  '....kddpddkkroooorkkddk.',
  '...kddppddprooyyoorpddk.',
  '...kdproodproywwyorpdk..',
  '...kdroyodppoyyyyoppd...',
  '...kdppddpkkooyyookkp...',
  '...kddpddkppooyyooppk...',
  '....kddpkpproyyorppkk...',
  '.....kkkkddpoooopddk....',
  '......kddproorpddk......',
  '......kddppddppddk......',
  '......kppk.kk.kppk......',
  '......kdok....kodk......',
  '......kppk....kppk......',
  '.....kddok....koddk.....',
  '.....kdddk....kdddk.....',
  '.....kkkkk....kkkkk.....',
  '........................',
];

const MAGMA_GOLEM_CAST = [
  '.......kkoyyyokk........',
  '.....kkdoyyyyyoddkk.....',
  '....kddpooywwyoopddk....',
  '...kdpproywwwwyorppdk...',
  '...kdppkkooyyookkppdk...',
  '..kkdpkyykoyyokyykpdkk..',
  '.koyddkyykoyyokyykddyok.',
  'koyypddkkroooorkkddpyyok',
  'koywpddprooyyoorpddpwyok',
  'koyyoodproywwyorpdooyyok',
  'kdrooodppoywwwoppdodordk',
  'kdppddpkkooyyookkpddppdk',
  '.kddpdkppooyyooppkdpddk.',
  '..kddpkpproyyorppkpddk..',
  '...kkk.ddpoooopdd.kkk...',
  '......kddproorpddk......',
  '......kddppddppddk......',
  '.....kppk..kk..kppk.....',
  '.....kdok......kodk.....',
  '.....kppk......kppk.....',
  '....koyyok....koyyok....',
  '....kooyok....koyook....',
  '.....kkkk......kkkk.....',
  '........................',
];

const MAGMA_GOLEM_DEFEAT = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '.......kkkkkkkkkk.......',
  '.....kkddpppppdddkk.....',
  '...kkdppoorrooppddkk....',
  '..kddpproyoooyorppddk...',
  '.kddppkkoorrrookkppddk..',
  'kddpddkproooooopkddpddk.',
  'kdddk.kddpprrppddk.kdddk',
  '.kkk.kddppddppddk...kkk.',
  '.....kppk.kppk.kppk.....',
  '....kddok.kddk.koddk....',
  '....kkkkk.kkkk.kkkkk....',
  '........................',
  '........................',
  '........................',
];

// ============================================================
// BONE LICH BOSS (24x24) — Crowned necromancer & soul staff
// ============================================================
const BONE_LICH_0 = [
  '......k.k..kk..k.k......',
  '.....kyykkyyyykkyyk.....',
  '......kyyyyyyyyyyk......',
  '......kkwwwwwwwwkk......',
  '.....kwwaaaaaaaawwk.....',
  '.....kwkkwwaawwkkwk.....',
  '.....kwckwwaawwkcwk.....',
  '.....kwwkwwaawwkwwk.....',
  '......kkwakkkaawkk......',
  '......k..kwwwwk..k...kk.',
  '....kkvvvkkwwkkvvvk.kcck',
  '...kvvvvvkwwwwkvvvvkcwwc',
  '..kvvvdkvkkwwkkvdvvvkcck',
  '..kvvdkvvvkkkkvvvkdvkbbk',
  '...k..kvvvvvvvvvvk..kbbk',
  '......kvvvvvvvvvvk..kbbk',
  '.....kvvvdvvvvdvvvk.kbbk',
  '.....kvvdvvkkvvdvvk.kbbk',
  '.....kvvvvvvvvvvvvk.kbbk',
  '....kvvvdvvvvvvdvvvk.kk.',
  '....kvvdkvvvvvvvdvvk....',
  '....kddk..kddk..kddk....',
  '.....kk....kk....kk.....',
  '........................',
];

const BONE_LICH_1 = [
  '........................',
  '......k.k..kk..k.k......',
  '.....kyykkyyyykkyyk.....',
  '......kyyyyyyyyyyk......',
  '......kkwwwwwwwwkk......',
  '.....kwwaaaaaaaawwk.....',
  '.....kwkkwwaawwkkwk.....',
  '.....kwckwwaawwkcwk.....',
  '.....kwwkwwaawwkwwk..kk.',
  '......kkwakkkaawkk..kcck',
  '....kkvvvkkwwkkvvvk.cwwc',
  '...kvvvvvkwwwwkvvvvkcwwc',
  '..kvvvdkvkkwwkkvdvvvkcck',
  '..kvvdkvvvkkkkvvvkdvkbbk',
  '...k..kvvvvvvvvvvk..kbbk',
  '......kvvvvvvvvvvk..kbbk',
  '.....kvvvdvvvvdvvvk.kbbk',
  '.....kvvdvvkkvvdvvk.kbbk',
  '.....kvvvvvvvvvvvvk.kbbk',
  '....kvvvdvvvvvvdvvvk.kk.',
  '...kddkvvvvvvvvvdkddk...',
  '...kkk..kdd..ddk..kkk...',
  '.........kk..kk.........',
  '........................',
];

const BONE_LICH_WINDUP = [
  '......k.k..kk..k.k..kck.',
  '.....kyykkyyyykkyykcwwc.',
  '......kyyyyyyyyyyk.kcck.',
  '......kkwwwwwwwwkk.kbbk.',
  '.....kwwaaaaaaaawwk.kbbk',
  '.....kwkkwwaawwkkwk.kbbk',
  '.....kwckwwaawwkcwk.kbbk',
  '....kwwkwwaawwkwwk..kbbk',
  '...kckkkwakkkaawkkk.kbbk',
  '...kcck.k..kwwwwk..k.kk.',
  '....kkvvvkkwwkkvvvkk....',
  '...kvvvvvkwwwwkvvvvk....',
  '..kvvvdkvkkwwkkvdvvvk...',
  '..kvvdkvvvkkkkvvvkdvk...',
  '...k..kvvvvvvvvvvk..k...',
  '......kvvvvvvvvvvk......',
  '.....kvvvdvvvvdvvvk.....',
  '.....kvvdvvkkvvdvvk.....',
  '.....kvvvvvvvvvvvvk.....',
  '....kvvvdvvvvvvdvvvk....',
  '....kvvdkvvvvvvvdvvk....',
  '....kddk..kddk..kddk....',
  '.....kk....kk....kk.....',
  '........................',
];

const BONE_LICH_CAST = [
  '......k.k..kk..k.k...cc.',
  '.....kyykkyyyykkyyk.cwwc',
  '......kyyyyyyyyyyk.kcwwc',
  '......kkwwwwwwwwkk.kcwwc',
  '.....kwwaaaaaaaawwk.kcck',
  '.....kwckwwaawwkcwk.kbbk',
  '.....kwwcwwaawwcwwk.kbbk',
  '.....kwwkwwaawwkwwk.kbbk',
  '....kkkwakkwwkkawkkk.bb.',
  '...kcvvvvkkwwkkvvvvk.kk.',
  '..kcvvvvvkwwwwkvvvvck...',
  '..kcvvdkvkkwwkkvdvvck...',
  '...kkdkvvvkkkkvvvkdkk...',
  '......kvvvvvvvvvvk......',
  '.....kcvvvvvvvvvvck.....',
  '.....kvvvdvvvvdvvvk.....',
  '.....kvvdvvkkvvdvvk.....',
  '....kvvvvvcwwcvvvvvk....',
  '....kvvvdvcwwcvdvvvk....',
  '....kvvdkvcwwcvkdvvk....',
  '...kddkvvvccccvvvkddk...',
  '...kkk..kk.cc.kk..kkk...',
  '........................',
  '........................',
];

const BONE_LICH_DEFEAT = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........k.k..kk..k.k....',
  '.......kyykkyyyykkyyk...',
  '........kkwwwwwwwwkk....',
  '.......kwwaaaaaaaawwk...',
  '......kkvvkkwwkkvvkk....',
  '.....kvvvdvvkkvvdvvvk...',
  '....kvvvvvvvvvvvvvvvk...',
  '...kddkvvvdkvvdvvvkddk..',
  '...kkk.kkddk..kddk.kkk..',
  '....kk.kbbkbbkbbk.kcck..',
  '....kk.kkkkkkkkkk..kk...',
  '........................',
  '........................',
  '........................',
];

// ============================================================
// EXTRA PLAYABLE CLASSES (16x16) — Rogue, Mage, Archer
// Cape/robe/hood accent uses 'r'/'o' so Co-op slot tints apply cleanly
// ============================================================
const ROGUE_DOWN_0 = [
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrrrrrrrk...',
  '..krrddppddrrk..',
  '..krdwwwwwwdrk..',
  '..kdwkwkkwkwdk..',
  '..kddwaaaawddk..',
  '..krrkppppkrrk..',
  '.krrokpllpkorrk.',
  'kawka.kppk.akwak',
  '.kk...kllk...kk.',
  '......kbbk......',
  '.....kbkkbk.....',
  '.....kpk.kpk....',
  '.....kkk.kkk....',
  '................',
];

const ROGUE_DOWN_1 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrrrrrrrk...',
  '..krrddppddrrk..',
  '..krdwwwwwwdrk..',
  '..kdwkwkkwkwdk..',
  '..kddwaaaawddk..',
  '..krrkppppkrrk..',
  '.krrokpllpkorrk.',
  'kawka.kppk.akwak',
  '.kk...kllk...kk.',
  '.....kbkkbk.....',
  '.....kpk.kpk....',
  '.....kkk.kkk....',
  '................',
];

const ROGUE_DOWN_W1 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrrrrrrrk...',
  '..krrddppddrrk..',
  '..krdwwwwwwdrk..',
  '..kdwkwkkwkwdk..',
  '..kddwaaaawddk..',
  '.krrokppppkrrk..',
  '.krka.pllpkorwk.',
  'kawk..kppk..kak.',
  '.kk..kbkkbk..k..',
  '....kbbk.kpk....',
  '....kpk..kkk....',
  '....kkk.........',
  '................',
];

const ROGUE_DOWN_W3 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrrrrrrrk...',
  '..krrddppddrrk..',
  '..krdwwwwwwdrk..',
  '..kdwkwkkwkwdk..',
  '..kddwaaaawddk..',
  '..krrkppppkorrk.',
  '.kwrokpllp.akrk.',
  '.kak..kppk..kwak',
  '..k..kbkkbk..kk.',
  '....kpk.kbbk....',
  '....kkk..kpk....',
  '.........kkk....',
  '................',
];

const ROGUE_UP_0 = [
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrrrrrrrk...',
  '..krroooooorrk..',
  '..krrrrrrrrrrk..',
  '..krrddrrddrrk..',
  '..krrkppppkrrk..',
  '.krrrrrrrrrrrrk.',
  '.krroorrrroorrk.',
  'kawkrrrrrrrrkwak',
  '.kk..krrrrk..kk.',
  '.....kbbbbk.....',
  '.....kbkkbk.....',
  '.....kpk.kpk....',
  '.....kkk.kkk....',
  '................',
];

const ROGUE_UP_1 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrrrrrrrk...',
  '..krroooooorrk..',
  '..krrrrrrrrrrk..',
  '..krrddrrddrrk..',
  '..krrkppppkrrk..',
  '.krrrrrrrrrrrrk.',
  '.krroorrrroorrk.',
  'kawkrrrrrrrrkwak',
  '.kk..krrrrk..kk.',
  '.....kbkkbk.....',
  '.....kpk.kpk....',
  '.....kkk.kkk....',
  '................',
];

const ROGUE_UP_W1 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrrrrrrrk...',
  '..krroooooorrk..',
  '..krrrrrrrrrrk..',
  '..krrddrrddrrk..',
  '..krrkppppkrrk..',
  '.krrrrrrrrrrrrk.',
  'kawkoorrrroorrk.',
  '.kk.krrrrrrrkawk',
  '....krrrrrrk.kk.',
  '....kbbkkpk.....',
  '....kpk..kkk....',
  '....kkk.........',
  '................',
];

const ROGUE_UP_W3 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrrrrrrrk...',
  '..krroooooorrk..',
  '..krrrrrrrrrrk..',
  '..krrddrrddrrk..',
  '..krrkppppkrrk..',
  '.krrrrrrrrrrrrk.',
  '.krroorrrrookwak',
  'kwakrrrrrrrk.kk.',
  '.kk.krrrrrrk....',
  '.....kpk.kbbk...',
  '....kkk..kpk....',
  '.........kkk....',
  '................',
];

const ROGUE_SIDE_0 = [
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrrrrrrrk...',
  '..krrddppwwwk...',
  '..krrddpwwkwwk..',
  '..krrddpaaaaak..',
  '..krrkppppkllk..',
  '.krrokpllpkaawk.',
  '.krrkpppppkkwkk.',
  '.krrkbbbbkk..k..',
  '..k..kbbbbk.....',
  '.....kbkkbk.....',
  '.....kbkkbk.....',
  '.....kpk.kpk....',
  '.....kkk.kkk....',
  '................',
];

const ROGUE_SIDE_1 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrrrrrrrk...',
  '..krrddppwwwk...',
  '..krrddpwwkwwk..',
  '..krrddpaaaaak..',
  '..krrkppppkllk..',
  '.krrokpllpkaawk.',
  '.krrkpppppkkwkk.',
  '..k..kbbbbk..k..',
  '.....kbkkbk.....',
  '.....kbkkbk.....',
  '.....kpk.kpk....',
  '.....kkk.kkk....',
  '................',
];

const ROGUE_SIDE_W1 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrrrrrrrk...',
  '..krrddppwwwk...',
  '..krrddpwwkwwk..',
  '..krrddpaaaaak..',
  '.krrkppppkllkk..',
  'krrokpllpkaawk..',
  'krrkppppppkwk...',
  '.k..kbbbbk..k...',
  '...kbbk.kbbk....',
  '..kbbk...kbbk...',
  '..kpk.....kpk...',
  '..kkk.....kkk...',
  '................',
];

const ROGUE_SIDE_W3 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrrrrrrrk...',
  '..krrddppwwwk...',
  '..krrddpwwkwwk..',
  '..krrddpaaaaak..',
  '..krrkppppkkwk..',
  '.krrokpllpkawk..',
  '.krrkppppkkak...',
  '..k..kbbbbk.....',
  '....kbbkkbk.....',
  '....kpk.kbbk....',
  '....kkk..kpk....',
  '.........kkk....',
  '................',
];

const MAGE_DOWN_0 = [
  '......kkkk......',
  '.....krrrkk.....',
  '....krroorrk....',
  '...krrrrrrrrk...',
  '..kkkyyyyyykkk..',
  '.krrrrwwwwrrrrk.',
  '..kkkwkwwkwkkk..',
  '....kwaaaawk.kck',
  '...krrkppkrrkcwc',
  '..krrkpoopkrkckk',
  '..krkrrrrrrkrkbk',
  '..kk.krrrrk.kkbk',
  '.....krrrrk..kbk',
  '....krrkkrrk.kkk',
  '....kkkkkkkk....',
  '................',
];

const MAGE_DOWN_1 = [
  '................',
  '......kkkk......',
  '.....krrrkk.....',
  '....krroorrk....',
  '...krrrrrrrrk...',
  '..kkkyyyyyykkk..',
  '.krrrrwwwwrrrrk.',
  '..kkkwkwwkwkkk..',
  '....kwaaaawk.kck',
  '...krrkppkrrkcwc',
  '..krrkpoopkrkckk',
  '..krkrrrrrrkrkbk',
  '.....krrrrk..kbk',
  '....krrkkrrk.kkk',
  '....kkkkkkkk....',
  '................',
];

const MAGE_DOWN_W1 = [
  '................',
  '.......kkkk.....',
  '......krrrkk....',
  '.....krroorrk...',
  '....krrrrrrrrk..',
  '..kkkyyyyyykkk..',
  '.krrrrwwwwrrrrk.',
  '..kkkwkwwkwkkkck',
  '....kwaaaawk.cwc',
  '...krrkppkrrkckk',
  '..krrkpoopkrkbk.',
  '..krkrrrrrrkkbk.',
  '....krrrrrk.kbk.',
  '...krrokkrk.kkk.',
  '...kkk.kkkk.....',
  '................',
];

const MAGE_DOWN_W3 = [
  '................',
  '.....kkkk.......',
  '....kkrrrk......',
  '...krroorrk.....',
  '..krrrrrrrrk....',
  '..kkkyyyyyykkk..',
  '.krrrrwwwwrrrrk.',
  '..kkkwkwwkwkkk..',
  '....kwaaaawk.kck',
  '...krrkppkrrkcwc',
  '..krrkpoopkrkckk',
  '..krkrrrrrrkrkbk',
  '....krrrrrrk.kbk',
  '....krkkorrk.kbk',
  '....kkkk.kkk.kkk',
  '................',
];

const MAGE_UP_0 = [
  '......kkkk......',
  '.....krrrkk.....',
  '....krroorrk....',
  '...krrrrrrrrk...',
  '..kkkyyyyyykkk..',
  '.krrrrrrrrrrrrk.',
  '..kkrrrrrrrrkk..',
  '...krrrrrrrrkkck',
  '..krrrrrrrrrkcwc',
  '..krroooooorrckk',
  '..krrrrrrrrrrkbk',
  '..kk.krrrrk.kkbk',
  '.....krrrrk..kbk',
  '....krrkkrrk.kkk',
  '....kkkkkkkk....',
  '................',
];

const MAGE_UP_1 = [
  '................',
  '......kkkk......',
  '.....krrrkk.....',
  '....krroorrk....',
  '...krrrrrrrrk...',
  '..kkkyyyyyykkk..',
  '.krrrrrrrrrrrrk.',
  '..kkrrrrrrrrkk..',
  '...krrrrrrrrkkck',
  '..krrrrrrrrrkcwc',
  '..krroooooorrckk',
  '..krrrrrrrrrrkbk',
  '.....krrrrk..kbk',
  '....krrkkrrk.kkk',
  '....kkkkkkkk....',
  '................',
];

const MAGE_UP_W1 = [
  '................',
  '.......kkkk.....',
  '......krrrkk....',
  '.....krroorrk...',
  '....krrrrrrrrk..',
  '..kkkyyyyyykkk..',
  '.krrrrrrrrrrrrk.',
  '..kkrrrrrrrrkck.',
  '...krrrrrrrrkcwc',
  '..krrrrrrrrrkckk',
  '..krroooooorrkbk',
  '..krrrrrrrrrrkbk',
  '....krrrrrk..kbk',
  '...krrkrrrk..kkk',
  '...kkk.kkkk.....',
  '................',
];

const MAGE_UP_W3 = [
  '................',
  '.....kkkk.......',
  '....kkrrrk......',
  '...krroorrk.....',
  '..krrrrrrrrk....',
  '..kkkyyyyyykkk..',
  '.krrrrrrrrrrrrk.',
  '..kkrrrrrrrrkk..',
  '...krrrrrrrrkkck',
  '..krrrrrrrrrkcwc',
  '..krroooooorrckk',
  '..krrrrrrrrrrkbk',
  '....krrrrrrk.kbk',
  '....krkkorrk.kbk',
  '....kkkk.kkk.kkk',
  '................',
];

const MAGE_SIDE_0 = [
  '......kkkk......',
  '.....krrrkk.....',
  '....krroorrk....',
  '...krrrrrrrrk...',
  '..kkkyyyyyykkk..',
  '.krrrkwwwwwkk...',
  '..kkkpwwkwwk.kck',
  '...krrwaaaak.cwc',
  '..krrkpoopkrkckk',
  '..krkrrrrrrkrkbk',
  '..kk.krrrrk..kbk',
  '.....krrrrk..kbk',
  '....krrrrrrk.kbk',
  '....krrkkrrk.kkk',
  '....kkkkkkkk....',
  '................',
];

const MAGE_SIDE_1 = [
  '................',
  '......kkkk......',
  '.....krrrkk.....',
  '....krroorrk....',
  '...krrrrrrrrk...',
  '..kkkyyyyyykkk..',
  '.krrrkwwwwwkk...',
  '..kkkpwwkwwk.kck',
  '...krrwaaaak.cwc',
  '..krrkpoopkrkckk',
  '..krkrrrrrrkrkbk',
  '.....krrrrk..kbk',
  '....krrrrrrk.kbk',
  '....krrkkrrk.kkk',
  '....kkkkkkkk....',
  '................',
];

const MAGE_SIDE_W1 = [
  '................',
  '.....kkkk.......',
  '....kkrrrk......',
  '...krroorrk.....',
  '...krrrrrrrrk...',
  '..kkkyyyyyykkk..',
  '.krrrkwwwwwkkkck',
  '..kkkpwwkwwk.cwc',
  '...krrwaaaak.ckk',
  '..krrkpoopkrkbk.',
  '.krkkrrrrrrkkbk.',
  '.kk.krrrrrrkkbk.',
  '...krrrkrrrk.kk.',
  '..kbbk..kbbk....',
  '..kkk...kkkk....',
  '................',
];

const MAGE_SIDE_W3 = [
  '................',
  '......kkkk......',
  '.....krrrkk.....',
  '....krroorrk....',
  '...krrrrrrrrk...',
  '..kkkyyyyyykkk..',
  '.krrrkwwwwwkk...',
  '..kkkpwwkwwk.kck',
  '...krrwaaaak.cwc',
  '..krrkpoopkrkckk',
  '..krkrrrrrrkrkbk',
  '....krrrrrrk.kbk',
  '....krrrrrrk.kbk',
  '....krrkkbbk.kkk',
  '....kkkk.kkk....',
  '................',
];

const ARCHER_DOWN_0 = [
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrroorrrk...',
  '..krrawwwwarrk..',
  '..krrwkwkkwkrk..',
  '..kkrwaaaawrkk..',
  '...kbbkrrkbbk...',
  '..krrkbyybkrrk..',
  '.krrokbnnbbkbkk.',
  '.krkkbnnnnbbknk.',
  '..k..kbbbbk.kbnk',
  '.....kbkkbk..kbk',
  '....kbk..kbk.kk.',
  '....kpk..kpk....',
  '....kkk..kkk....',
  '................',
];

const ARCHER_DOWN_1 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrroorrrk...',
  '..krrawwwwarrk..',
  '..krrwkwkkwkrk..',
  '..kkrwaaaawrkk..',
  '...kbbkrrkbbk...',
  '..krrkbyybkrrk..',
  '.krrokbnnbbkbkk.',
  '.krkkbnnnnbbknk.',
  '.....kbbbbk.kbnk',
  '....kbk..kbk.kbk',
  '....kpk..kpk.kk.',
  '....kkk..kkk....',
  '................',
];

const ARCHER_DOWN_W1 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrroorrrk...',
  '..krrawwwwarrk..',
  '..krrwkwkkwkrk..',
  '..kkrwaaaawrkk..',
  '..krrkbyybkrkk..',
  '.krrokbnnbbkbkk.',
  '.krkkbnnnnbbknk.',
  '..k..kbbbbk.kbnk',
  '....kbbk.kbk.kbk',
  '...kbbk...kpk.k.',
  '...kpk....kkk...',
  '...kkk..........',
  '................',
];

const ARCHER_DOWN_W3 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrroorrrk...',
  '..krrawwwwarrk..',
  '..krrwkwkkwkrk..',
  '..kkrwaaaawrkk..',
  '...kbbkrrkbbkk..',
  '..krrkbyybkrrkk.',
  '.krrokbnnbbkbnk.',
  '.krkkbnnnnbbkbnk',
  '.....kbbbbk.kbk.',
  '....kbk.kbbk.k..',
  '....kkk..kpk....',
  '.........kkk....',
  '................',
];

const ARCHER_UP_0 = [
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrroorrrk...',
  '..krrrrrrrrrrk..',
  '..krrwrrrrwrrk..',
  '..kkrbbkkbbrkk..',
  '..kbnnkrrknnbbk.',
  '.krrbnnyynnbkrrk',
  '.krrkbbnnbbkkrrk',
  '..k..krrrrk..knk',
  '.....kbbbbk..kbk',
  '.....kbkkbk..kk.',
  '....kbk..kbk....',
  '....kpk..kpk....',
  '....kkk..kkk....',
  '................',
];

const ARCHER_UP_1 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrroorrrk...',
  '..krrrrrrrrrrk..',
  '..krrwrrrrwrrk..',
  '..kkrbbkkbbrkk..',
  '..kbnnkrrknnbbk.',
  '.krrbnnyynnbkrrk',
  '.krrkbbnnbbkkrrk',
  '..k..krrrrk..knk',
  '.....kbkkbk..kbk',
  '....kbk..kbk.kk.',
  '....kpk..kpk....',
  '....kkk..kkk....',
  '................',
];

const ARCHER_UP_W1 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrroorrrk...',
  '..krrrrrrrrrrk..',
  '..krrwrrrrwrrk..',
  '..kkrbbkkbbrkk..',
  '..kbnnkrrknnbbkk',
  '.krrbnnyynnbkrrk',
  '.krrkbbnnbbkknk.',
  '..k..krrrrk.kbk.',
  '....kbbk.kbk.kk.',
  '...kbbk...kpk...',
  '...kpk....kkk...',
  '...kkk..........',
  '................',
];

const ARCHER_UP_W3 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrroorrrk...',
  '..krrrrrrrrrrk..',
  '..krrwrrrrwrrk..',
  '..kkrbbkkbbrkk..',
  '..kbnnkrrknnbbk.',
  '.krrbnnyynnbkrrk',
  '.krrkbbnnbbkkrrk',
  '..k..krrrrk..knk',
  '.....kbk.kbbkkbk',
  '....kpk...kbbkk.',
  '....kkk...kpk...',
  '..........kkk...',
  '................',
];

const ARCHER_SIDE_0 = [
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrroorrrk...',
  '..krrrawwwwkk...',
  '..krrrawwkwwk...',
  '.kbbkrwaaaaak...',
  '.knnkbbkrrkkbkk.',
  '.knnkrkbyybkwnk.',
  '.kbbkrrkbbk.kwnk',
  '..k..kbbbbk.kbnk',
  '.....kbbbbk..kbk',
  '.....kbkkbk..kk.',
  '....kbk..kbk....',
  '....kpk..kpk....',
  '....kkk..kkk....',
  '................',
];

const ARCHER_SIDE_1 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrroorrrk...',
  '..krrrawwwwkk...',
  '..krrrawwkwwk...',
  '.kbbkrwaaaaak...',
  '.knnkbbkrrkkbkk.',
  '.knnkrkbyybkwnk.',
  '.kbbkrrkbbk.kwnk',
  '..k..kbbbbk.kbnk',
  '.....kbkkbk..kbk',
  '....kbk..kbk.kk.',
  '....kpk..kpk....',
  '....kkk..kkk....',
  '................',
];

const ARCHER_SIDE_W1 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrroorrrk...',
  '..krrrawwwwkk...',
  '..krrrawwkwwk...',
  '.kbbkrwaaaaakbkk',
  '.knnkbbkrrkkwnk.',
  '.knnkrkbyybkwnk.',
  '.kbbkrrkbbk.kbnk',
  '..k..kbbbbk..kk.',
  '....kbbk.kbbk...',
  '...kbbk...kbbk..',
  '...kpk.....kpk..',
  '...kkk.....kkk..',
  '................',
];

const ARCHER_SIDE_W3 = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrroorrrk...',
  '..krrrawwwwkk...',
  '..krrrawwkwwk...',
  '.kbbkrwaaaaak...',
  '.knnkbbkrrkkbkk.',
  '.knnkrkbyybkwnk.',
  '.kbbkrrkbbk.kwnk',
  '..k..kbbbbk.kbnk',
  '.....kbbkbk..kbk',
  '....kpk.kbbk.kk.',
  '....kkk..kpk....',
  '.........kkk....',
  '................',
];

// ============================================================
// ENVIRONMENT TILES (16x16)
// ============================================================
const FLOOR_0 = [
  'pppppppppppppppp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pssssssssppssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pppppppppppppppp',
];

const FLOOR_1 = [
  'pppppppppppppppp',
  'pssssssssssssssp',
  'pssspssssssssssp',
  'pssssppssssssssp',
  'pssssssppssssssp',
  'pssssssspssssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pssssssssspssssp',
  'pssssssssppssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'psssllsssssssssp',
  'pppppppppppppppp',
];

const FLOOR_2 = [
  'pppppppppppppppp',
  'pssssssspssssssp',
  'pssssssspssssssp',
  'pssssssspssssssp',
  'pssssssspssssssp',
  'pssssssspssssssp',
  'pssssssspssssssp',
  'pppppppppppppppp',
  'pssspssssssssssp',
  'pssspssssssssssp',
  'pssspssssssssssp',
  'pssspsssllsssssp',
  'pssspssssssssssp',
  'pssspssssssssssp',
  'pssspssssssssssp',
  'pppppppppppppppp',
];

const FLOOR_3 = [
  'pppppppppppppppp',
  'pssssssssssssssp',
  'pssllssssssssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pssssssppssssssp',
  'psssssspddpssssp',
  'pssssssspppssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'psssssssggsssssp',
  'pssssssssgsssssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pppppppppppppppp',
];

const WALL_TOP = [
  'kkkkkkkkkkkkkkkk',
  'kddddddddddddddk',
  'kddpddpddpddpddk',
  'kddddddddddddddk',
  'kdpddpddpddpdddk',
  'kddddddddddddddk',
  'kddddddddddddddk',
  'kppppppppppppppk',
  'ksspssspssspsssk',
  'ksspssspssspsssk',
  'kppppppppppppppk',
  'ksssspssspssspsk',
  'ksssspssspssspsk',
  'kppppppppppppppk',
  'kddddddddddddddk',
  'kkkkkkkkkkkkkkkk',
];

const WALL_FRONT = [
  'llllllllllllllll',
  'kssssssssssssssk',
  'ksssspssssspsssk',
  'kppppppppppppppk',
  'kspssssspssssspk',
  'kspssssspssssspk',
  'kppppppppppppppk',
  'ksssspssssspsssk',
  'ksssspssssspsssk',
  'kddddddddddddddk',
  'kddpddpddpddpddk',
  'kddddddddddddddk',
  'kddddddddddddddk',
  'kddddddddddddddk',
  'kppppppppppppppk',
  'kkkkkkkkkkkkkkkk',
];

const WALL_BRICK = [
  'kkkkkkkkkkkkkkkk',
  'kddddddddddddddk',
  'kdppddppddppddpk',
  'kddddddddddddddk',
  'kddppddppddppddk',
  'kddddddddddddddk',
  'kddddddddddddddk',
  'kdppddppddppddpk',
  'kddddddddddddddk',
  'kddppddppddppddk',
  'kddddddddddddddk',
  'kddddddddddddddk',
  'kddppddppddppddk',
  'kddddddddddddddk',
  'kddddddddddddddk',
  'kkkkkkkkkkkkkkkk',
];

const PILLAR = [
  '..kkkkkkkkkkkk..',
  '.kllllllllllllk.',
  '.klaaaaaaaaaalk.',
  '.klaaassssaaalk.',
  '.klasllllllsalk.',
  '.kllllllllllllk.',
  '.kssllllllllssk.',
  '.ksspssssssppsk.',
  '.ksspssssssppsk.',
  '.ksspssssssppsk.',
  '.ksspllllllppsk.',
  '.ksspssssssppsk.',
  '.ksspssssssppsk.',
  '.kpppsssssspppk.',
  '.kllppppppppllk.',
  '..kkkkkkkkkkkk..',
];

const CRATE = [
  '.kkkkkkkkkkkkkk.',
  'knnnnnnnnnnnnnnk',
  'knbbbbbbbbbbbbnk',
  'knbnnbnnnnnbnbnk',
  'knbnnnbnnnbnnbnk',
  'knbnnbbnnbbnnbnk',
  'knbnnnbbnbnnnbnk',
  'knbnbbnbbnbbnbnk',
  'knbnnnbbnbnnnbnk',
  'knbnnbbnnbbnnbnk',
  'knbnnnbnnnbnnbnk',
  'knbnnbnnnnnbnbnk',
  'knbbbbbbbbbbbbnk',
  'kbbbbbbbbbbbbbbk',
  'kbbkkkkkkkkkkbbk',
  '.kkkkkkkkkkkkkk.',
];

const CRATE_CRACKED = [
  '.kkkkkkkkkkkkkk.',
  'knnnnnnnnnnnnnnk',
  'knbbbbkbbbbbbbnk',
  'knbnnkknnnnbnbnk',
  'knbnnnkknnbnnbnk',
  'knbnnbbkknbbnbnk',
  'knbnnnbkknnnnbnk',
  'knbnbkknbbnbbnbk',
  'knbnkbnbbnbnnbnk',
  'knbnnbbnnbbnnbnk',
  'knbnnnbnnnbnnbnk',
  'knbnnbnnnnnbnbnk',
  'knbbbbbbbbbbbbnk',
  'kbbbbbbbbbbbbbbk',
  'kbbkkkkkkkkkkbbk',
  '.kkkkkkkkkkkkkk.',
];

const CRATE_SHATTER_0 = [
  '................',
  'k..k........k..k',
  'knnk.kkkkkk.knnk',
  '.kk..kbbbbk..kk.',
  '....kbn..nbk....',
  '..k.kn.nn.nk.k..',
  '.knk.kb..bk.knk.',
  '..k..kbbbbk..k..',
  '.k...knnnnk...k.',
  'kbbk..kbbk..kbbk',
  '.kk.k.kkkk.k.kk.',
  '....kbb..bbk....',
  '..k..kkkkkk..k..',
  '.kbbk......kbbk.',
  '..kk........kk..',
  '................',
];

const CRATE_SHATTER_1 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  'k..............k',
  '.k............k.',
  '..knk......knk..',
  'k..kk.kbbk.kk..k',
  '.k....knnk....k.',
  '..kbbk.kk.kbbk..',
  '.kkkk..kk..kkkk.',
  '................',
  '................',
];

const POT = [
  '................',
  '.....kkkkkk.....',
  '....knnoonnk....',
  '....kbbbbbbk....',
  '.....knnnnk.....',
  '...kkbbbbbbkk...',
  '..knnnnnnnnnnk..',
  '..knnooooonnnk..',
  '..knyyyyyyyynk..',
  '..knnnnnnnnnnk..',
  '..kbbnnnnnnbbk..',
  '...kbbbbbbbbk...',
  '....kbbbbbbk....',
  '.....kkkkkk.....',
  '................',
  '................',
];

const POT_CRACKED = [
  '................',
  '.....kkkkkk.....',
  '....knnoonnk....',
  '....kbbbbbbk....',
  '.....knkknk.....',
  '...kkbbkkbbkk...',
  '..knnnnkkonnnk..',
  '..knnoookonnnk..',
  '..knyyykkyyynk..',
  '..knnnnkkonnnk..',
  '..kbbnnnnnnbbk..',
  '...kbbbbbbbbk...',
  '....kbbbbbbk....',
  '.....kkkkkk.....',
  '................',
  '................',
];

const POT_SHATTER_0 = [
  '................',
  '..k..........k..',
  '.kok..kkkk..kok.',
  '..k..knnnnk..k..',
  '....kbb..bbk....',
  '..k..kn..nk..k..',
  '.kyk.knoonk.kyk.',
  '..k..knyynk..k..',
  '....kbb..bbk....',
  '.knk..kbbk..knk.',
  '..k...kkkk...k..',
  '..kbbk....kbbk..',
  '...kk..kk..kk...',
  '......kbbk......',
  '................',
  '................',
];

const POT_SHATTER_1 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '.k............k.',
  '..k..........k..',
  '.kok..knnk..kyk.',
  '..k..kbbbbk..k..',
  '..knk.kkkk.knk..',
  '..kk..kkkk..kk..',
  '................',
  '................',
];

const TORCH_0 = [
  '.......y........',
  '......yyy.......',
  '.....oywyo......',
  '.....oywyo......',
  '.....oooyo......',
  '......ooo.......',
  '.....klllk......',
  '.....kbbbk......',
  '......kbk.......',
  '......kbk.......',
  '......kbk.......',
  '......kpk.......',
  '.......k........',
  '................',
  '................',
  '................',
];

const TORCH_1 = [
  '........y.......',
  '......oyo.......',
  '.....oyyyo......',
  '.....oywyo......',
  '......oyoo......',
  '......ooo.......',
  '.....klllk......',
  '.....kbbbk......',
  '......kbk.......',
  '......kbk.......',
  '......kbk.......',
  '......kpk.......',
  '.......k........',
  '................',
  '................',
  '................',
];

const TORCH_2 = [
  '......y.........',
  '.....oyo........',
  '......yyo.......',
  '.....oywyo......',
  '.....oyyoo......',
  '......ooo.......',
  '.....klllk......',
  '.....kbbbk......',
  '......kbk.......',
  '......kbk.......',
  '......kbk.......',
  '......kpk.......',
  '.......k........',
  '................',
  '................',
  '................',
];

const TORCH_3 = [
  '.......o........',
  '......yyy.......',
  '......ywyo......',
  '.....oyyyo......',
  '.....ooyoo......',
  '......ooo.......',
  '.....klllk......',
  '.....kbbbk......',
  '......kbk.......',
  '......kbk.......',
  '......kbk.......',
  '......kpk.......',
  '.......k........',
  '................',
  '................',
  '................',
];

const SPIKE_OFF = [
  'pppppppppppppppp',
  'pssssssssssssssp',
  'psdkkpsssspkkdsp',
  'psdkkpsssspkkdsp',
  'psspppsssspppssp',
  'pssssssssssssssp',
  'pssssssssssssssp',
  'pssssdkkpssssssp',
  'pssssdkkpssssssp',
  'pssssspppssssssp',
  'pssssssssssssssp',
  'psdkkpsssspkkdsp',
  'psdkkpsssspkkdsp',
  'psspppsssspppssp',
  'pssssssssssssssp',
  'pppppppppppppppp',
];

const SPIKE_WARN = [
  'pppppppppppppppp',
  'pssssoooooossssp',
  'psdkkpsssspkkdsp',
  'psoropssssporosp',
  'psspppsssspppssp',
  'pssssssssssssssp',
  'psssssoropsssssp',
  'psssskawkksssssp',
  'psssskrrkksssssp',
  'pssssspppssssssp',
  'pssssssssssssssp',
  'psdkkpsssspkkdsp',
  'psoropssssporosp',
  'psspppsssspppssp',
  'pssssoooooossssp',
  'pppppppppppppppp',
];

const SPIKE_ON = [
  'pppkppppppppkppp',
  'pskwkpsssspkwksp',
  'pskakpsssspkaksp',
  'psklkpsssspklksp',
  'psdkkpsssspkkdsp',
  'pssssssksssssssp',
  'pssssskwkssssssp',
  'pssssskakssssssp',
  'psssssklkssssssp',
  'pssssdkkkssssssp',
  'psskppppppppkssp',
  'pskwkpsssspkwksp',
  'pskakpsssspkaksp',
  'psklkpsssspklksp',
  'psdkkpsssspkkdsp',
  'pppppppppppppppp',
];

// ============================================================
// PICKUPS & PROJECTILES (8x8)
// ============================================================
const HEART = [
  '.kk..kk.',
  'krrkkrrk',
  'krwrrrrk',
  'krrrrrrk',
  '.krrrrk.',
  '..krrk..',
  '...kk...',
  '........',
];

const HEART_1 = [
  '.kk..kk.',
  'krookrrk',
  'krwworrk',
  'krrworrk',
  '.krorrk.',
  '..krrk..',
  '...kk...',
  '........',
];

const COIN_0 = [
  '..kkkk..',
  '.kyyyyk.',
  'kywyyoyk',
  'kyyoyoyk',
  'kyyoyoyk',
  'kyyoooyk',
  '.kyyyyk.',
  '..kkkk..',
];

const COIN_1 = [
  '...kk...',
  '..kyyk..',
  '..kwyk..',
  '..kyok..',
  '..kyok..',
  '..koyk..',
  '..kyyk..',
  '...kk...',
];

const XP_GEM_0 = [
  '...kk...',
  '..kcck..',
  '.kcwwck.',
  'kcwccwck',
  'kcccccck',
  '.kcccck.',
  '..kcck..',
  '...kk...',
];

const XP_GEM_1 = [
  '...kk...',
  '..kwwk..',
  '.kcccck.',
  'kcwccwck',
  'kcccccck',
  '.kcccck.',
  '..kcck..',
  '...kk...',
];

// Power-up runes (10x10, 2 shimmer frames each)
const RUNE_FURY_0 = [
  '....kk....',
  '...kook...',
  '..koyyok..',
  '.korwyyok.',
  '.koywwyok.',
  '.koywwyok.',
  '.koroyrok.',
  '..korrok..',
  '...kork...',
  '....kk....',
];
const RUNE_FURY_1 = [
  '....kk....',
  '...kyyk...',
  '..koywok..',
  '.koywwyok.',
  '.korwyyok.',
  '.koywwrok.',
  '.kooyyook.',
  '..korrok..',
  '...kork...',
  '....kk....',
];

const RUNE_HASTE_0 = [
  '....kkkk..',
  '...kyyyk..',
  '..kywwyk..',
  '.kywwyk...',
  'kyyyyyyyk.',
  '.kkkkyywk.',
  '...kyywk..',
  '..kyyok...',
  '.kyook....',
  '..kkk.....',
];
const RUNE_HASTE_1 = [
  '....kkkk..',
  '...kwwyk..',
  '..kyywok..',
  '.kyyyyk...',
  'kwwyyyywk.',
  '.kkkkyywk.',
  '...kywwk..',
  '..kyyyk...',
  '.kyook....',
  '..kkk.....',
];

const RUNE_OVERCHARGE_0 = [
  '....kk....',
  '...kvvk...',
  '.kkvwwvkk.',
  'kvvwccwvvk',
  'kvwcwwcwvk',
  'kvvwccwvvk',
  '.kkvwwvkk.',
  '...kvvk...',
  '....kk....',
  '..........',
];
const RUNE_OVERCHARGE_1 = [
  '....kk....',
  '...kwwk...',
  '.kkvccvkk.',
  'kvvcwwcvvk',
  'kcwwvvwwck',
  'kvvcwwcvvk',
  '.kkvccvkk.',
  '...kwwk...',
  '....kk....',
  '..........',
];

const RUNE_FROST_0 = [
  '....kk....',
  '..k.kwk.k.',
  '.kwkcckwk.',
  '..kcccck..',
  'kwccwwccwk',
  '.kkcwwckk.',
  '..kcccck..',
  '.kwkcckwk.',
  '..k.kwk.k.',
  '....kk....',
];
const RUNE_FROST_1 = [
  '....kk....',
  '..k.kck.k.',
  '.kckwwkck.',
  '..kcwwck..',
  'kccwccwcck',
  '.kkcwwckk.',
  '..kcwwck..',
  '.kckwwkck.',
  '..k.kck.k.',
  '....kk....',
];

const RUNE_WRATH_0 = [
  '.kk....kk.',
  'krrk..krrk',
  'kryk..kyrk',
  '.krkrrkrk.',
  '..krwwrk..',
  '..krrrrk..',
  '...krrk...',
  '...kyyk...',
  '....kk....',
  '..........',
];
const RUNE_WRATH_1 = [
  '.kk....kk.',
  'kyyk..kyyk',
  'kwrk..krwk',
  '.krkyykrk.',
  '..krwwrk..',
  '..krwwrk..',
  '...krrk...',
  '...kork...',
  '....kk....',
  '..........',
];


const ARROW = [
  '.....k..',
  'kkkkkkwk',
  'awbbbnwk',
  'kkkkkkwk',
  '.....k..',
  '........',
  '........',
  '........',
];

// 10x10 spinning bone projectile (centered at 5,5)
const BONE = [
  '..........',
  '..........',
  '.kk....kk.',
  'kwwkkkkwwk',
  'kwawaawawk',
  'kwwkkkkwwk',
  '.kk....kk.',
  '..........',
  '..........',
  '..........',
];

const ARCANE_BOLT = [
  '..kkkk..',
  '.kcccck.',
  'kcwwwwck',
  'kcwwwwck',
  '.kcccck.',
  '..kkkk..',
  '........',
  '........',
];

const FIREBALL = [
  '..kkkk..',
  '.krrrrk.',
  'kroooork',
  'koywwyok',
  'kroooork',
  '.krrrrk.',
  '..kkkk..',
  '........',
];

const SOUL_ORB = [
  '..kkkk..',
  '.kvvvvk.',
  'kvwwwwvk',
  'kvwccwvk',
  'kvwwwwvk',
  '.kvvvvk.',
  '..kkkk..',
  '........',
];

// ============================================================
// LAVA FLOOR HAZARDS (16x16) — Cracking telegraph + molten pool
// ============================================================
const LAVA_WARN_0 = [
  '................',
  '....k......k....',
  '...kok....kk....',
  '....k.k..krok...',
  '..kk...k.kr.k...',
  '.krok..kork..k..',
  '..k.kkorook.ko..',
  '...k.rororok.k..',
  '....kroyork.....',
  '...korororok.k..',
  '..k.kkroorkkk...',
  '...k..kork..k...',
  '....k..kk.ko....',
  '.....k...k..k...',
  '................',
  '................',
];

const LAVA_WARN_1 = [
  '................',
  '...kok....kok...',
  '..koryk..koryk..',
  '...korkkkoryk...',
  '.kkororoororkk..',
  '.kroyoyoyoork...',
  '..koryyyyyorok..',
  '..korywyywyrork.',
  '..koroyyyyyrork.',
  '.kkoryoyooyork..',
  '..korororororok.',
  '...koryk.koryk..',
  '....kok...kok...',
  '.....k.....k....',
  '................',
  '................',
];

const LAVA_0 = [
  '....kkkkkkkk....',
  '..kkddrrrrddkk..',
  '.kdrroooooorrdk.',
  '.kdrooyyyyoordk.',
  'kdrooyooooooyrdk',
  'kdrooooyyoooordk',
  'kdrooorrroooordk',
  'kdroorooooroyrdk',
  'kdrooooyyoooyrdk',
  'kdrooyooooooyrdk',
  'kdroooyyyoooordk',
  '.kdroooyyyoordk.',
  '.kdrroooooorrdk.',
  '..kkddrrrrddkk..',
  '....kkkkkkkk....',
  '................',
];

const LAVA_1 = [
  '....kkkkkkkk....',
  '..kkddrrrrddkk..',
  '.kdrrooyyooorrk.',
  '.kdrooyyyooordk.',
  'kdrooooorrooordk',
  'kdrooyyoyyooordk',
  'kdrooywoooooyrdk',
  'kdrooyyoooyyordk',
  'kdrooooorooyyrdk',
  'kdrooyoooyywordk',
  'kdrooooooyyoordk',
  '.kdrooyyoooordk.',
  '.kdrrooooyyorrk.',
  '..kkddrrrrddkk..',
  '....kkkkkkkk....',
  '................',
];

const LAVA_2 = [
  '....kkkkkkkk....',
  '..kkddrrrrddkk..',
  '.kdrroooooorrdk.',
  '.kdrooooyyoordk.',
  'kdrooroooyywordk',
  'kdroooooyyyoordk',
  'kdrooyyooorooydk',
  'kdrooyyoooooorrk',
  'kdrooorrroooyydk',
  'kdroooyywoooordk',
  'kdrooyyooooyyrdk',
  '.kdrooooooyordk.',
  '.kdrroyyooorrdk.',
  '..kkddrrrrddkk..',
  '....kkkkkkkk....',
  '................',
];

const FROST_WARDEN_COLORS: Record<string, string> = {
  d: '#182436',
  p: '#243a54',
  s: '#3a5d80',
  l: '#6c9cc4',
  a: '#b5d8f0',
  b: '#2b4766',
  n: '#4c7ba3',
  r: '#38b6d6',
  o: '#7ee6ff',
  y: '#f4eedc',
};

const BRIAR_SOVEREIGN_COLORS: Record<string, string> = {
  d: '#182414',
  p: '#2b3d24',
  s: '#3f5732',
  l: '#5a7846',
  a: '#8d9b72',
  w: '#d5e6a8',
  v: '#2c8c4f',
  c: '#6de058',
  r: '#e86a24',
};

const SHIELDBEARER_COLORS: Record<string, string> = {
  p: '#2e223d',
  s: '#4f556e',
  l: '#7b829c',
  a: '#9ea2b8',
  w: '#d8dbe8',
  b: '#5c4b3a',
  n: '#f7cf4f',
  r: '#38b6d6',
};

// ============================================================
// CINDER TOAD (16x16)
// ============================================================
const TOAD_0 = [
  '................',
  '................',
  '................',
  '..kkk......kkk..',
  '.kwwmk....kmwwk.',
  '.kwkmkkkkkkmkwk.',
  '.kmmmmcmmmmmmmk.',
  'kmmcmmmmmcmmmmmk',
  'kmmmmmmmmmmcmmmk',
  'kmkkkkkkkkkkkkmk',
  'kgmccwccccwccmgk',
  'kggmccccccccmggk',
  '.kggkggggggkggk.',
  '.kggk.kkkk.kggk.',
  '.kkkk......kkkk.',
  '................',
];

const TOAD_1 = [
  '................',
  '................',
  '................',
  '................',
  '..kkk......kkk..',
  '.kwwmk....kmwwk.',
  '.kwkmkkkkkkmkwk.',
  'kmmmmcmmmmmmmmmk',
  'kmmcmmmmmcmmcmmk',
  'kmkkkkkkkkkkkkmk',
  'kgmccwccccwccmgk',
  'kggmccccccccmggk',
  'kggggggggggggggk',
  '.kkkkkkkkkkkkkk.',
  '................',
  '................',
];

const TOAD_WINDUP = [
  '................',
  '..kkk......kkk..',
  '.kwwmk....kmwwk.',
  '.kwkmkkkkkkmkwk.',
  'kmmmmcmmmmcmmmmk',
  'kmmcmmmmmmmmcmmk',
  'kmkkkkkkkkkkkkmk',
  'kkccccccccccccck',
  'kccwwwccccwwwcck',
  'kcwwwwwwwwwwwwck',
  'kcwwwwwwwwwwwwck',
  'kccwwwwwwwwwwcck',
  '.kccccccccccccck',
  '.kkkkkkkkkkkkkk.',
  '................',
  '................',
];

const TOAD_SPIT = [
  '................',
  '................',
  '.kkk........kkk.',
  'kwwmkkkkkkkkmwwk',
  'kkkmmcmmmmcmmkkk',
  'kmmkkkkkkkkkkmmk',
  'kmkrrccwwccrrkmk',
  'kmkrccwwwwccrkmk',
  'kmkrrccwwccrrkmk',
  'kgmkkkkkkkkkkmgk',
  'kggmmcmmmmcmmggk',
  '.kggkggggggkggk.',
  '.kggk.kkkk.kggk.',
  '.kkkk......kkkk.',
  '................',
  '................',
];

const TOAD_DEATH_0 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '..kk........kk..',
  '.kwkkkkkkkkkkwk.',
  'kmmcmmckkcmmcmmk',
  'kmcccmccccmcccmk',
  'kgmccwwccwwccmgk',
  'kgggccccccccgggk',
  '.kkkkkkkkkkkkkk.',
  '................',
  '................',
  '................',
];

const TOAD_DEATH_1 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '...kk...k...kk..',
  '..kgmk.kck.kmgk.',
  '.kgcckkccckkccgk',
  'kggccwccccwccggk',
  '.kkkkkkkkkkkkkk.',
  '................',
  '................',
];

const CINDER_TOAD_COLORS: Record<string, string> = {
  g: '#463959',
  m: '#8a7396',
  c: '#e86a24',
  w: '#f7cf4f',
  r: '#8f1d2c',
};

// ============================================================
// EMBER TYRANT (32x32) — the final boss
// ============================================================
const EMBER_TYRANT_0 = [
  '..........k....kk....k..........',
  '.........kyk..kyyk..kyk.........',
  '.........koyk.kook.kyok.........',
  '.........kooykooookyook.........',
  '.........kroooooooooork.........',
  '.........kkkkkkkkkkkkkk.........',
  '........kddppppppppppddk........',
  '........kdpkkkkkkkkkkpdk........',
  '........kdkoyykkkkyyokdk........',
  '........kdkkyykkkkyykkdk........',
  '........kdpkkkkkkkkkkpdk........',
  '....kkkkkddpkokookokpddkkkkk....',
  '..kkppppkkddkkkkkkkkddkkppppkk..',
  '.kpsssppokkddddddddddkkoppssspk.',
  '.kpssppdooksdppooppdskoodppsspk.',
  'kpsspddkookspppoopppskookddpsspk',
  'kpspddkkrokppppooppppkorkkddpspk',
  'kpppdk.krrkdppooooppdkrrk.kdpppk',
  'kkddk..krrkddpoyyopddkrrk..kddkk',
  '.kook..krrkddpoyyopddkrrk..kook.',
  '.koyk..krrkddppooppddkrrk..kyok.',
  '.kook.krrrkkdddoodddkkrrrk.kook.',
  '..kk..krrrkskkkkkkkkskrrrk..kk..',
  '......krrkssppkkkkppsskrrk......',
  '.....krrrkspdpk..kpdpskrrrk.....',
  '.....krrkkspdpk..kpdpskkrrk.....',
  '.....krrk.kpdpk..kpdpk.krrk.....',
  '....krrk..kpdpk..kpdpk..krrk....',
  '....krk..kkppdk..kdppkk..krk....',
  '....kk..ksspppk..kpppssk..kk....',
  '........kkkkkkk..kkkkkkk........',
  '................................',
];

const EMBER_TYRANT_1 = [
  '................................',
  '.........k...k....k...k.........',
  '.........kk.kyk..kyk.kk.........',
  '.........kykkoykkyokkyk.........',
  '.........kooykooookyook.........',
  '.........kroooooooooork.........',
  '.........kkkkkkkkkkkkkk.........',
  '........kddppppppppppddk........',
  '........kdpkkkkkkkkkkpdk........',
  '........kdkoyykkkkyyokdk........',
  '........kdkkyykkkkyykkdk........',
  '........kdpkkkkkkkkkkpdk........',
  '....kkkkkddpkokookokpddkkkkk....',
  '..kkppppkkddkkkkkkkkddkkppppkk..',
  '.kpsssppokkddddddddddkkoppssspk.',
  '.kpssppdooksdppooppdskoodppsspk.',
  'kpsspddkookspppoopppskookddpsspk',
  'kpspddkkrokppppooppppkorkkddpspk',
  'kpppdk.krrkdppooooppdkrrk.kdpppk',
  'kkddk..krrkddpoyyopddkrrk..kddkk',
  '.kook..krrkddpoyyopddkrrk..kook.',
  '.koyk..krrkddppooppddkrrk..kyok.',
  '.kook.krrrkkdddoodddkkrrrk.kook.',
  '..kk..krrrkskkkkkkkkskrrrk..kk..',
  '......krrkssppkkkkppsskrrk......',
  '.....krrrkspdpk..kpdpskrrrk.....',
  '.....krrkkspdpk..kpdpskkrrk.....',
  '....krrk..kpdpk..kpdpk..krrk....',
  '....krk..kkppdk..kdppkk..krk....',
  '....kk..ksspppk..kpppssk..kk....',
  '........kkkkkkk..kkkkkkk........',
  '................................',
];

const EMBER_TYRANT_WINDUP = [
  '..........k....kk....k..........',
  '.........kyk..kyyk..kyk.........',
  '.........koyk.kook.kyok.........',
  '.........kooykooookyook.........',
  'kk.......kroooooooooork.......kk',
  'kyk......kkkkkkkkkkkkkk......kyk',
  'koyk....kddppppppppppddk....kyok',
  'kook....kdpkkkkkkkkkkpdk....kook',
  'krok....kdkyywkkkkwyykdk....kork',
  'kppk....kdkkywkkkkwykkdk....kppk',
  'kpsk....kdpkkkkkkkkkkpdk....kspk',
  'kpspk.kkkddpkykyykykpddkkk.kpspk',
  '.kpspkppkkddkkkkkkkkddkkppkpspk.',
  '.kpssppppokddddddddddkoppppsspk.',
  '..kpsppdooksdppyyppdskoodppspk..',
  '...kppdkookspppyypppskookdppk...',
  '....kkdkrokppppyyppppkorkdkk....',
  '.......krrkdppoyyoppdkrrk.......',
  '.......krrkddpywwypddkrrk.......',
  '.......krrkddpywwypddkrrk.......',
  '.......krrkddppyyppddkrrk.......',
  '......krrrkkdddyydddkkrrrk......',
  '..kk..krrrkskkkkkkkkskrrrk..kk..',
  '......krrkssppkkkkppsskrrk......',
  '.....krrrkspdpk..kpdpskrrrk.....',
  '.....krrkkspdpk..kpdpskkrrk.....',
  '.....krrk.kpdpk..kpdpk.krrk.....',
  '....krrk..kpdpk..kpdpk..krrk....',
  '....krk..kkppdk..kdppkk..krk....',
  '....kk..ksspppk..kpppssk..kk....',
  '........kkkkkkk..kkkkkkk........',
  '................................',
];

const EMBER_TYRANT_CAST = [
  '..........k....kk....k..........',
  '.........kyk..kyyk..kyk.........',
  '.........koyk.kook.kyok.........',
  '.........kooykooookyook.........',
  '.........kroooooooooork.........',
  '.........kkkkkkkkkkkkkk.........',
  '........kddppppppppppddk........',
  '........kdpkkkkkkkkkkpdk........',
  '........kdkyywkkkkwyykdk........',
  '........kdkkywkkkkwykkdk........',
  '........kdpkkkkkkkkkkpdk........',
  '....kkkkkddpkykyykykpddkkkkk....',
  'kkkkppppkkddkkkkkkkkddkkppppkkkk',
  'yokpsssppokkddddddddkkoppssspkoy',
  'wyokpssppdookdpyypdkoodppsspkoyw',
  'yokkppppdkokkppyyppkkokdppppkkoy',
  'kk..kkkkkrokpppyypppkorkkkkk..kk',
  '.......krrkdppoyyoppdkrrk.......',
  '.......krrkddpywwypddkrrk.......',
  '.......krrkddpywwypddkrrk.......',
  '.......krrkddppyyppddkrrk.......',
  '......krrrkkdddyydddkkrrrk......',
  '..kk..krrrkskkkkkkkkskrrrk..kk..',
  '......krrkssppkkkkppsskrrk......',
  '.....krrrkspdpk..kpdpskrrrk.....',
  '.....krrkkspdpk..kpdpskkrrk.....',
  '.....krrk.kpdpk..kpdpk.krrk.....',
  '....krrk..kpdpk..kpdpk..krrk....',
  '....krk..kkppdk..kdppkk..krk....',
  '....kk..ksspppk..kpppssk..kk....',
  '........kkkkkkk..kkkkkkk........',
  '................................',
];

const EMBER_TYRANT_DEFEAT = [
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '.........k....k..k....k.........',
  '.........kpk..kppk..kpk.........',
  '.........kppkkppppkkppk.........',
  '.........kkkkkkkkkkkkkk.........',
  '........kddppppppppppddk........',
  '........kdpkkkkkkkkkkpdk........',
  '........kdkrrkkkkkkrrkdk........',
  '........kdpkkkkkkkkkkpdk........',
  '...kkkkkkddkkkkkkkkkkddkkkkkk...',
  '..kpssppkkddddddddddddkkppsspk..',
  '.kpsspddkkspppddddpppskkddpsspk.',
  '.kpspdkkrkpppddddddpppkrkkdpspk.',
  '.kppdkkrrkdppddddddppdkrrkkdppk.',
  '..kkkkrrrkkdddpddpdddkkrrrkkkk..',
  '.kpkkrrrrkskkkkkkkkkkskrrrrkkpk.',
  '.kpppkrrksspppkkkkpppsskrrkpppk.',
  '..kkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
  '................................',
  '................................',
  '................................',
];

// ============================================================
// TOMB SHADE (16x16)
// ============================================================
const SHADE_0 = [
  '................',
  '.....kkkkkk.....',
  '....kmmmmmmk....',
  '...kmmwwwwmmk...',
  '...kmkkkkkkmk...',
  '...kmkrkkrkmk...',
  '...kmkkkkkkmk...',
  '..kmmmkkkkmmmk..',
  '.kwkmmmmmmmmkwk.',
  '.kwkgmmmmmmgkwk.',
  '..kkgmmmmmmgkk..',
  '...kggmmmmggk...',
  '...kgggmmgggk...',
  '....kgkggkgk....',
  '.....k.kk.k.....',
  '................',
];

const SHADE_1 = [
  '................',
  '................',
  '.....kkkkkk.....',
  '....kmmmmmmk....',
  '...kmmwwwwmmk...',
  '...kmkkkkkkmk...',
  '...kmkrkkrkmk...',
  '...kmkkkkkkmk...',
  '..kmmmkkkkmmmk..',
  '.kwkmmmmmmmmkwk.',
  '.kwkgmmmmmmgkwk.',
  '..kkgmmmmmmgkk..',
  '...kggmmmmggk...',
  '....kggggggk....',
  '....k.kggk.k....',
  '.......kk.......',
];

const SHADE_WINDUP = [
  '..kk........kk..',
  '.kwwkkkkkkkkwwk.',
  '.kwkkmmmmmmkkwk.',
  '.kmkmmwwwwmmkmk.',
  '..kmmkkkkkkmmk..',
  '..kmmkrkkrkmmk..',
  '...kmkkkkkkmk...',
  '...kmmkkkkmmk...',
  '....kmmmmmmk....',
  '....kgmmmmgk....',
  '....kgmmmmgk....',
  '.....kggggk.....',
  '.....kggggk.....',
  '......kggk......',
  '.......kk.......',
  '................',
];

const SHADE_RECOVER = [
  '................',
  '................',
  '................',
  '.....kkkkkk.....',
  '....kmmmmmmk....',
  '...kmmwwwwmmk...',
  '...kmkkkkkkmk...',
  '...kmkrkkrkmk...',
  '..kkmkkkkkkmkk..',
  '.kmmmmkkkkmmmmk.',
  'kwkkgmmmmmmgkkwk',
  'kwwkgmmmmmmgkwwk',
  '.kkkggmmmmggkkk.',
  '...kggggggggk...',
  '....kkgkkgkk....',
  '......k..k......',
];

const SHADE_DEATH_0 = [
  '................',
  '................',
  '.....kk..kk.....',
  '....kmmkkmmk....',
  '...kmwmkkmwmk...',
  '...kmk.kk.kmk...',
  '....kkrkkrkk....',
  '..k..kk..kk..k..',
  '.kmk..kggk..kmk.',
  '..kk.kgmmgk.kk..',
  '....kgmmmmgk....',
  '...kgg.kk.ggk...',
  '....kk.kk.kk....',
  '................',
  '................',
  '................',
];

const SHADE_DEATH_1 = [
  '................',
  '................',
  '................',
  '................',
  '.....k....k.....',
  '....kmk..kmk....',
  '.....k....k.....',
  '..k..........k..',
  '.kgk..k..k..kgk.',
  '..k..kgkkgk..k..',
  '......k..k......',
  '................',
  '...k........k...',
  '..kgk..kk..kgk..',
  '...k........k...',
  '................',
];

// ============================================================
// SPORECAP (16x16)
// ============================================================
const CAP_0 = [
  '................',
  '.....kkkkkk.....',
  '...kkmmmmmmkk...',
  '..kmmwwmmwwmmk..',
  '.kmwmwwmmwwmwmk.',
  '.kmmmmmmmmmmmmk.',
  'kmmmwmmmmmmwmmmk',
  'kggmmmwwwwmmmggk',
  'kkggggggggggggkk',
  '..kkcccccccckk..',
  '...kckcccckck...',
  '...kckcccckck...',
  '...kcccccccck...',
  '...kdccccccdk...',
  '..kddkkkkkkddk..',
  '..kkk......kkk..',
];

const CAP_1 = [
  '................',
  '................',
  '................',
  '....kkkkkkkk....',
  '..kkmmmmmmmmkk..',
  '.kmmwwmmmmwwmmk.',
  'kmwmwwmmmmwwmwmk',
  'kmmmmmmmmmmmmmmk',
  'kggmmmwwwwmmmggk',
  'kkggggggggggggkk',
  '..kkcccccccckk..',
  '...kckcccckck...',
  '...kckcccckck...',
  '...kdccccccdk...',
  '...kddkkkkddk...',
  '...kkk....kkk...',
];

const CAP_WINDUP = [
  '....kkkkkkkk....',
  '..kkmmmmmmmmkk..',
  '.kmmwwmmmmwwmmk.',
  'kmmwwwwmmwwwwmmk',
  'kmwmwwmmmmwwmwmk',
  'kmmmmmmmmmmmmmmk',
  'kmwwmmwwwwmmwwmk',
  'kmwwmmwwwwmmwwmk',
  'kmmmmmmmmmmmmmmk',
  'kkggggggggggggkk',
  '..kkcccccccckk..',
  '...ckkcccckkc...',
  '...cccccccccc...',
  '...kdcckkccdk...',
  '...kddkkkkddk...',
  '...kkk....kkk...',
];

const CAP_RECOVER = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '..kkkkkkkkkkkk..',
  '.kmmwmmmmmmwmmk.',
  'kmwmmmmwwmmmmwmk',
  'kggmmmmmmmmmmggk',
  'kkggggggggggggkk',
  '..kkcccccccckk..',
  '...kkkcccckkk...',
  '...kdccccccdk...',
  '...kddkkkkddk...',
  '...kkk....kkk...',
];

const CAP_DEATH_0 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '...kkk.kk.kkk...',
  '.kkmmmkmmkmmmkk.',
  'kmmwmk.kk.kmwmmk',
  'kggmk.kmmk.kmggk',
  '.kkk.kggggk.kkk.',
  '...kcckkkkcck...',
  '...kdccccccdk...',
  '....kkkkkkkk....',
  '................',
  '................',
];

const CAP_DEATH_1 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '...k........k...',
  '..kmk.k..k.kmk..',
  '.kggkkmkkmkkggk.',
  '..kkkdkggkdkkk..',
  '....kkkkkkkk....',
  '................',
];

// ============================================================
// DEEP FOES (16x16) — Gravebinder, Crypt Colossus, Lantern Wisp
// ============================================================
const GRAVEBINDER_COLORS: Record<string, string> = { g: '#8dffc4', d: '#2f6b5a', p: '#4f9c80' };
const COLOSSUS_COLORS: Record<string, string> = { s: '#8f96ad', p: '#c3cbdc', d: '#5c6178' };

const BINDER_0 = [
  '................',
  '.....kkkkkk.....',
  '....kddddddk....',
  '...kddddddddk...',
  '...kdkkkkkkdk...',
  '...kdkgkkgkdk...',
  '...kdkkkkkkdk...',
  '...kkddddddkk...',
  '..kpkddbbddkpk..',
  '.kppkdbbbbdkppk.',
  '.kppkddbbddkppk.',
  '.kbkkddddddkkbk.',
  '..kkddddddddkk..',
  '...kdpddddpdk...',
  '...kdpddddpdk...',
  '...kkkkkkkkkk...',
];

const BINDER_1 = [
  '................',
  '................',
  '.....kkkkkk.....',
  '....kddddddk....',
  '...kddddddddk...',
  '...kdkkkkkkdk...',
  '...kdkgkkgkdk...',
  '...kdkkkkkkdk...',
  '..kpkddddddkpk..',
  '.kppkdbbbbdkppk.',
  '.kppkddbbddkppk.',
  '.kbkkddddddkkbk.',
  '..kkddddddddkk..',
  '...kdpddddpdk...',
  '..kddpddddpddk..',
  '..kkkkkkkkkkkk..',
];

const BINDER_WINDUP = [
  '................',
  '.g...kkkkkk...g.',
  'ggg.kddddddk.ggg',
  '.g.kddddddddk.g.',
  '.kbkdkkkkkkdkbk.',
  '.kpkdkggggkdkpk.',
  '.kpkdkkkkkkdkpk.',
  '.kppkddddddkppk.',
  '..kpkddbbddkpk..',
  '...kkdbbbbdkk...',
  '...kkddbbddkk...',
  '...kkddddddkk...',
  '...kddddddddk...',
  '...kdpddddpdk...',
  '...kdpddddpdk...',
  '...kkkkkkkkkk...',
];

const BINDER_REST = [
  '................',
  '.....kkkkkk.....',
  '....kddddddk....',
  '...kddddddddk...',
  '...kdkkkkkkdk...',
  '...kdkpkkpkdk...',
  '...kdkkkkkkdk...',
  '...kkddddddkk...',
  '...kkddbbddkk...',
  '..kpkdbbbbdkpk..',
  '..kpkddbbddkpk..',
  '..kpkddddddkpk..',
  '..kbkddddddkbk..',
  '...kkpddddpkk...',
  '...kdpddddpdk...',
  '...kkkkkkkkkk...',
];

const BINDER_D0 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '....kkkkkkkk....',
  '...kddddddddk...',
  '...kdkkkkkkdk...',
  '...kdkpkkpkdk...',
  '..kkddddddddkk..',
  '.kppkddbbddkppk.',
  '.kbkddddddddkbk.',
  '..kkkkkkkkkkkk..',
];

const BINDER_D1 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '...kkkkkkkkkk...',
  '..kddbddddbddk..',
  '.kkkkkkkkkkkkkk.',
];

const COLOSSUS_0 = [
  '....kkkkkkkk....',
  '...kssssssssk...',
  '...kskksskksk...',
  '...ksoksskosk...',
  '...kssssssssk...',
  '.kkkkkkkkkkkkkk.',
  'kssskssssssksssk',
  'ksspksskksskpssk',
  'kspdkskookskdpsk',
  'ksskksskksskkssk',
  'kpdkksssssskkdpk',
  'ksskkkppppkkkssk',
  'kssk.kpkkpk.kssk',
  '.kk.ksskkssk.kk.',
  '....kspkkpsk....',
  '...kkkkkkkkkk...',
];

const COLOSSUS_1 = [
  '................',
  '....kkkkkkkk....',
  '...kssssssssk...',
  '...kskksskksk...',
  '...ksoksskosk...',
  '...kssssssssk...',
  '.kkkkkkkkkkkkkk.',
  'kssskssssssksssk',
  'ksspksskksskpssk',
  'kspdkskookskdpsk',
  'ksskksskksskkssk',
  'kpdkksssssskkdpk',
  'ksskkkppppkkkssk',
  'ksskksskksskkssk',
  '.kkkksskksskkkk.',
  '..kkkkkkkkkkkk..',
];

const COLOSSUS_WINDUP = [
  '.kkkkkkkkkkkkkk.',
  'kssksssssssskssk',
  'ksskskksskkskssk',
  'kspksoksskoskpsk',
  'kpdksssssssskdpk',
  'ksskkkkkkkkkkssk',
  '.kskssskksssksk.',
  '..kksskooksskk..',
  '...ksskookssk...',
  '...kssskksssk...',
  '...kssssssssk...',
  '...kkkppppkkk...',
  '...kskpkkpksk...',
  '...kssk..kssk...',
  '...ksspkkpssk...',
  '...kkkkkkkkkk...',
];

const COLOSSUS_REST = [
  '................',
  '................',
  '................',
  '....kkkkkkkk....',
  '...kssssssssk...',
  '...kskksskksk...',
  '...kskksskksk...',
  '.kkksssssssskkk.',
  'ksskkkkkkkkkkssk',
  'ksskskyyyykskssk',
  'kspkksyooyskkpsk',
  'kpdkksyyyyskkdpk',
  'ksskksssssskkssk',
  'ksskkkppppkkkssk',
  'ksssksskkssksssk',
  '.kkkkkkkkkkkkkk.',
];

const COLOSSUS_D0 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '...kkkkkkkkkk...',
  '..kssskkkksssk..',
  '..kskksssskksk..',
  '.kksssskksssskk.',
  'ksskkkyooykkkssk',
  'ksspkssyysskpssk',
  'kpskksssssskkspk',
  '.kkkkkkkkkkkkkk.',
];

const COLOSSUS_D1 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '..kk.kkkkkk.kk..',
  '.ksskksssskkssk.',
  'kspskspsspskspsk',
  'kkkkkkkkkkkkkkkk',
];

const WISP_0 = [
  '................',
  '......kkkk......',
  '.....kpkkpk.....',
  '......kkkk......',
  '....kkppppkk....',
  '...kppppppppk...',
  '...kkkkkkkkkk...',
  '...kooyyyyook...',
  '...koyybbyyok...',
  '...koybbbbyok...',
  '...koyybbyyok...',
  '...kooyyyyook...',
  '...kkkkkkkkkk...',
  '....kppppppk....',
  '.....kkkkkk.....',
  '......kook......',
];

const WISP_1 = [
  '................',
  '......kkkk......',
  '.....kpkkpk.....',
  '......kkkk......',
  '....kkppppkk....',
  '...kppppppppk...',
  '...kkkkkkkkkk...',
  '...koooyyoook...',
  '...kooyyyyook...',
  '...koyybbyyok...',
  '...kooyyyyook...',
  '...koooyyoook...',
  '...kkkkkkkkkk...',
  '....kppppppk....',
  '.....kkkkkk.....',
  '.......kk.......',
];

const WISP_WINDUP = [
  '................',
  '......kkkk......',
  '.y...kpkkpk...y.',
  '......kkkk......',
  '.y..kkppppkk..y.',
  '...kppppppppk...',
  '..kkkkkkkkkkkk..',
  'y.kyybbbbbbyyk.y',
  '..kybbbbbbbbyk..',
  'y.kbbbbbbbbbbk.y',
  '..kybbbbbbbbyk..',
  'y.kyybbbbbbyyk.y',
  '..kkkkkkkkkkkk..',
  '.y..kppppppk..y.',
  '.....kkkkkk.....',
  '.y....kook....y.',
];

const WISP_REST = [
  '................',
  '......kkkk......',
  '.....kpkkpk.....',
  '......kkkk......',
  '....kkppppkk....',
  '...kppppppppk...',
  '...kkkkkkkkkk...',
  '...krrrrrrrrk...',
  '...krroooorrk...',
  '...kroooooork...',
  '...krroooorrk...',
  '...krrrrrrrrk...',
  '...kkkkkkkkkk...',
  '....kppppppk....',
  '.....kkkkkk.....',
  '.......kk.......',
];

const WISP_D0 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '......kkkk......',
  '....kkppppkk....',
  '...kkpkppkpkk...',
  '..krkrroorrkrk..',
  '..kkrkooookrkk..',
  '...krrkrrkrrk...',
  '...kkkkkkkkkk...',
];

const WISP_D1 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '...k..kkkk..k...',
  '..kp.kppppk.pk..',
  '..kkrkkrrkkrkk..',
  '.kpkkkpkkpkkkpk.',
];

// ============================================================
// RIME RAM (16x16, facing right)
// ============================================================
const RAM_0 = [
  '................',
  '..........kkk...',
  '.........kcccck.',
  '..kk....kckkkck.',
  '.kwwkkkkkcckkck.',
  'kwwwwwwwkwkcckk.',
  'kwmwwmwwkwwkkwk.',
  'kmwwmwwwwwwrkwwk',
  'kmmmwwmwwkwwwwwk',
  'kgmmmmmmmkkwwkk.',
  'kgmmmmmmmgkkk...',
  '.kgggggggggk....',
  '.kgkkkkkgkgk....',
  '.kgk...kgkgk....',
  '.kkk...kkkkk....',
  '................',
];

const RAM_1 = [
  '................',
  '................',
  '..........kkk...',
  '.........kcccck.',
  '..kk....kckkkck.',
  '.kwwkkkkkcckkck.',
  'kwwwwwwwkwkcckk.',
  'kwmwwmwwkwwkkwk.',
  'kmwwmwwwwwwrkwwk',
  'kmmmwwmwwkwwwwwk',
  'kgmmmmmmmkkwwkk.',
  'kggmmmmmmgkkk...',
  '.kgggggggggk....',
  '.kgkkkkgkkgk....',
  '.kkk..kkkkkk....',
  '................',
];

const RAM_WINDUP = [
  '................',
  '................',
  '................',
  '..kkkkk.........',
  '.kwwwwwkkk......',
  'kwwmwwwwwwkkkk..',
  'kwwwwmwwwkcccck.',
  'kmmwwwwwkcckkkck',
  'kmmmwmwwkckwkkck',
  'kgmmmmmwwkccwcck',
  'kgmmmmmwwwkkkkk.',
  '.kggggmmwrkwwwk.',
  '.kgkkgggkwwwwwk.',
  '.kgk.kgkgkkkkk..',
  '.kkk.kkkkk......',
  '................',
];

const RAM_ATTACK = [
  '................',
  '................',
  '................',
  '................',
  '..kkkkkkkk......',
  'kkwwwwwwwwkkkk..',
  'kwwmwwmwwkcccck.',
  'kmwwwwwwkcckkkck',
  'kmmmwwmwkckrkkck',
  'kgmmmmmwwkccwcck',
  '.kgmmmmmwwkkkkwk',
  'kkgggggmmwwwwwk.',
  'kggkkkkgggkkkk..',
  '.kk....kkggk....',
  '.........kk.....',
  '................',
];

const RAM_RECOVER = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '..kkkkk.........',
  '.kwwwwwkkkkkk...',
  'kwwmwwwwkccccck.',
  'kwwwwmwkcckkkck.',
  'kmmwwwwkckwwkck.',
  'kmmmwmwwkcckcck.',
  'kgmmmmmwwkkkkwwk',
  'kggmmmmmwwrkrwwk',
  'kkggggggkwwwwwk.',
  '.kkkkkkkkkkkkk..',
  '................',
];

const RAM_DEATH_0 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '..kkk..kkkk.....',
  '.kwwwkkcccck....',
  'kwwmwk.kkkck.kk.',
  'kmwk.kwwkcckkwwk',
  'kmmkkwwmwkkwwrwk',
  'kgmmk.kmmwwkwwk.',
  'kggmmkkgmmmk.kk.',
  '.kkkkkkkkkkkkk..',
  '................',
  '................',
];

const RAM_DEATH_1 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '..k.......k.....',
  '.kwk..kk.kck.k..',
  '.kmmkkwwk.kckwk.',
  'kgmk.kgmmkkkwmk.',
  'kkkkkkkkkkkkkkk.',
  '................',
  '................',
];

const TOMB_SHADE_COLORS: Record<string, string> = {
  g: '#5b3f8f',
  m: '#9478d2',
  w: '#e9dcff',
  r: '#ff4d6d',
};

const SPORECAP_COLORS: Record<string, string> = {
  g: '#8f2f56',
  m: '#d4557f',
  w: '#ffe3ec',
  c: '#ead9b4',
  d: '#a98a5e',
};

const RIME_RAM_COLORS: Record<string, string> = {
  g: '#3f6f96',
  m: '#8fc4e0',
  w: '#eaf8ff',
  c: '#d1a55a',
  r: '#c92a3e',
};

function buildFoeSet(
  frames: Record<'idle0' | 'idle1' | 'windup' | 'attack' | 'recover' | 'death0' | 'death1', string[]>,
  colors: Record<string, string>
): BiomeFoeSprites {
  const build = (matrix: string[]) => buildVariant(matrix, false, colors);
  return {
    idle: [build(frames.idle0), build(frames.idle1)],
    windup: build(frames.windup),
    attack: build(frames.attack),
    recover: build(frames.recover),
    death: [build(frames.death0), build(frames.death1)],
  };
}

const VOLATILE_COLORS: Record<string, string> = {
  g: '#8f1d2c',
  m: '#e86a24',
  w: '#f7cf4f',
  c: '#ff9c3b',
  d: '#2c1016',
};

let cachedBank: SpriteBank | null = null;

export function getSpriteBank(): SpriteBank {
  if (cachedBank) return cachedBank;

  cachedBank = {
    heroDown: [
      buildVariant(HERO_DOWN_0),
      buildVariant(HERO_DOWN_W1),
      buildVariant(HERO_DOWN_0),
      buildVariant(HERO_DOWN_W3),
    ],
    heroUp: [
      buildVariant(HERO_UP_0),
      buildVariant(HERO_UP_W1),
      buildVariant(HERO_UP_0),
      buildVariant(HERO_UP_W3),
    ],
    heroSide: [
      buildVariant(HERO_SIDE_0),
      buildVariant(HERO_SIDE_W1),
      buildVariant(HERO_SIDE_0),
      buildVariant(HERO_SIDE_W3),
    ],
    heroSideFlip: [
      buildVariant(HERO_SIDE_0, true),
      buildVariant(HERO_SIDE_W1, true),
      buildVariant(HERO_SIDE_0, true),
      buildVariant(HERO_SIDE_W3, true),
    ],
    heroDownIdle: [buildVariant(HERO_DOWN_0), buildVariant(HERO_DOWN_1)],
    heroUpIdle: [buildVariant(HERO_UP_0), buildVariant(HERO_UP_1)],
    heroSideIdle: [buildVariant(HERO_SIDE_0), buildVariant(HERO_SIDE_1)],
    heroSideIdleFlip: [buildVariant(HERO_SIDE_0, true), buildVariant(HERO_SIDE_1, true)],
    slime: [buildVariant(SLIME_0), buildVariant(SLIME_1)],
    slimeLunge: buildVariant(SLIME_LUNGE),
    slimeDeath: [buildVariant(SLIME_DEATH_0), buildVariant(SLIME_DEATH_1)],
    miniSlime: [buildVariant(MINI_SLIME_0), buildVariant(MINI_SLIME_1)],
    miniSlimeLunge: buildVariant(MINI_SLIME_LUNGE),
    miniSlimeDeath: [buildVariant(MINI_SLIME_DEATH_0), buildVariant(MINI_SLIME_DEATH_1)],
    skeleton: [buildVariant(SKELETON_THROW_0), buildVariant(SKELETON_THROW_1)],
    skeletonDraw: buildVariant(SKELETON_THROW_WINDUP),
    skeletonRelease: buildVariant(SKELETON_THROW_RELEASE),
    skeletonDeath: [buildVariant(SKELETON_THROW_DEATH_0), buildVariant(SKELETON_THROW_DEATH_1)],
    bat: [buildVariant(BAT_0), buildVariant(BAT_1)],
    batAttack: buildVariant(BAT_ATTACK),
    batDeath: buildVariant(BAT_DEATH),
    boss: [buildVariant(BOSS_0), buildVariant(BOSS_1)],
    bossWindup: buildVariant(BOSS_WINDUP),
    bossSlam: buildVariant(BOSS_SLAM),
    bossDefeat: buildVariant(BOSS_DEFEAT),
    magmaGolem: [buildVariant(MAGMA_GOLEM_0), buildVariant(MAGMA_GOLEM_1)],
    magmaGolemWindup: buildVariant(MAGMA_GOLEM_WINDUP),
    magmaGolemCast: buildVariant(MAGMA_GOLEM_CAST),
    magmaGolemDefeat: buildVariant(MAGMA_GOLEM_DEFEAT),
    boneLich: [buildVariant(BONE_LICH_0), buildVariant(BONE_LICH_1)],
    boneLichWindup: buildVariant(BONE_LICH_WINDUP),
    boneLichCast: buildVariant(BONE_LICH_CAST),
    boneLichDefeat: buildVariant(BONE_LICH_DEFEAT),
    frostWarden: [
      buildVariant(MAGMA_GOLEM_0, false, FROST_WARDEN_COLORS),
      buildVariant(MAGMA_GOLEM_1, false, FROST_WARDEN_COLORS),
    ],
    frostWardenWindup: buildVariant(MAGMA_GOLEM_WINDUP, false, FROST_WARDEN_COLORS),
    frostWardenCast: buildVariant(MAGMA_GOLEM_CAST, false, FROST_WARDEN_COLORS),
    frostWardenDefeat: buildVariant(MAGMA_GOLEM_DEFEAT, false, FROST_WARDEN_COLORS),
    briarSovereign: [
      buildVariant(BONE_LICH_0, false, BRIAR_SOVEREIGN_COLORS),
      buildVariant(BONE_LICH_1, false, BRIAR_SOVEREIGN_COLORS),
    ],
    briarSovereignWindup: buildVariant(BONE_LICH_WINDUP, false, BRIAR_SOVEREIGN_COLORS),
    briarSovereignCast: buildVariant(BONE_LICH_CAST, false, BRIAR_SOVEREIGN_COLORS),
    briarSovereignDefeat: buildVariant(BONE_LICH_DEFEAT, false, BRIAR_SOVEREIGN_COLORS),
    emberTyrant: [buildVariant(EMBER_TYRANT_0), buildVariant(EMBER_TYRANT_1)],
    emberTyrantWindup: buildVariant(EMBER_TYRANT_WINDUP),
    emberTyrantCast: buildVariant(EMBER_TYRANT_CAST),
    emberTyrantDefeat: buildVariant(EMBER_TYRANT_DEFEAT),
    shieldbearer: [
      buildVariant(SKELETON_0, false, SHIELDBEARER_COLORS),
      buildVariant(SKELETON_1, false, SHIELDBEARER_COLORS),
    ],
    shieldbearerDeath: [
      buildVariant(SKELETON_DEATH_0, false, SHIELDBEARER_COLORS),
      buildVariant(SKELETON_DEATH_1, false, SHIELDBEARER_COLORS),
    ],
    volatile: [
      buildVariant(SLIME_0, false, VOLATILE_COLORS),
      buildVariant(SLIME_1, false, VOLATILE_COLORS),
    ],
    volatileLunge: buildVariant(SLIME_LUNGE, false, VOLATILE_COLORS),
    volatileDeath: [
      buildVariant(SLIME_DEATH_0, false, VOLATILE_COLORS),
      buildVariant(SLIME_DEATH_1, false, VOLATILE_COLORS),
    ],
    biomeFoes: {
      cinderToad: buildFoeSet(
        {
          idle0: TOAD_0,
          idle1: TOAD_1,
          windup: TOAD_WINDUP,
          attack: TOAD_SPIT,
          recover: TOAD_SPIT,
          death0: TOAD_DEATH_0,
          death1: TOAD_DEATH_1,
        },
        CINDER_TOAD_COLORS
      ),
      tombShade: buildFoeSet(
        {
          idle0: SHADE_0,
          idle1: SHADE_1,
          windup: SHADE_WINDUP,
          attack: SHADE_RECOVER,
          recover: SHADE_RECOVER,
          death0: SHADE_DEATH_0,
          death1: SHADE_DEATH_1,
        },
        TOMB_SHADE_COLORS
      ),
      sporecap: buildFoeSet(
        {
          idle0: CAP_0,
          idle1: CAP_1,
          windup: CAP_WINDUP,
          attack: CAP_RECOVER,
          recover: CAP_RECOVER,
          death0: CAP_DEATH_0,
          death1: CAP_DEATH_1,
        },
        SPORECAP_COLORS
      ),
      rimeRam: buildFoeSet(
        {
          idle0: RAM_0,
          idle1: RAM_1,
          windup: RAM_WINDUP,
          attack: RAM_ATTACK,
          recover: RAM_RECOVER,
          death0: RAM_DEATH_0,
          death1: RAM_DEATH_1,
        },
        RIME_RAM_COLORS
      ),
      gravebinder: buildFoeSet(
        {
          idle0: BINDER_0,
          idle1: BINDER_1,
          windup: BINDER_WINDUP,
          attack: BINDER_REST,
          recover: BINDER_REST,
          death0: BINDER_D0,
          death1: BINDER_D1,
        },
        GRAVEBINDER_COLORS
      ),
      cryptColossus: buildFoeSet(
        {
          idle0: COLOSSUS_0,
          idle1: COLOSSUS_1,
          windup: COLOSSUS_WINDUP,
          attack: COLOSSUS_REST,
          recover: COLOSSUS_REST,
          death0: COLOSSUS_D0,
          death1: COLOSSUS_D1,
        },
        COLOSSUS_COLORS
      ),
      lanternWisp: buildFoeSet(
        {
          idle0: WISP_0,
          idle1: WISP_1,
          windup: WISP_WINDUP,
          attack: WISP_REST,
          recover: WISP_REST,
          death0: WISP_D0,
          death1: WISP_D1,
        },
        {}
      ),
    },
    floors: [
      renderMatrix(FLOOR_0),
      renderMatrix(FLOOR_1),
      renderMatrix(FLOOR_2),
      renderMatrix(FLOOR_3),
    ],
    wallTop: renderMatrix(WALL_TOP),
    wallFront: renderMatrix(WALL_FRONT),
    wallBrick: renderMatrix(WALL_BRICK),
    pillar: renderMatrix(PILLAR),
    crate: buildVariant(CRATE),
    crateCracked: buildVariant(CRATE_CRACKED),
    crateShatter: [buildVariant(CRATE_SHATTER_0), buildVariant(CRATE_SHATTER_1)],
    pot: buildVariant(POT),
    potCracked: buildVariant(POT_CRACKED),
    potShatter: [buildVariant(POT_SHATTER_0), buildVariant(POT_SHATTER_1)],
    torch: [
      renderMatrix(TORCH_0),
      renderMatrix(TORCH_1),
      renderMatrix(TORCH_2),
      renderMatrix(TORCH_3),
    ],
    spikeOff: renderMatrix(SPIKE_OFF),
    spikeWarn: renderMatrix(SPIKE_WARN),
    spikeOn: renderMatrix(SPIKE_ON),
    lavaWarn: [renderMatrix(LAVA_WARN_0), renderMatrix(LAVA_WARN_1)],
    lava: [renderMatrix(LAVA_0), renderMatrix(LAVA_1), renderMatrix(LAVA_2)],
    heart: renderMatrix(HEART),
    heartFrames: [renderMatrix(HEART), renderMatrix(HEART_1)],
    coin: [renderMatrix(COIN_0), renderMatrix(COIN_1)],
    xpGem: [renderMatrix(XP_GEM_0), renderMatrix(XP_GEM_1)],
    powerUps: {
      fury: [renderMatrix(RUNE_FURY_0), renderMatrix(RUNE_FURY_1)],
      haste: [renderMatrix(RUNE_HASTE_0), renderMatrix(RUNE_HASTE_1)],
      overcharge: [renderMatrix(RUNE_OVERCHARGE_0), renderMatrix(RUNE_OVERCHARGE_1)],
      frost: [renderMatrix(RUNE_FROST_0), renderMatrix(RUNE_FROST_1)],
      wrath: [renderMatrix(RUNE_WRATH_0), renderMatrix(RUNE_WRATH_1)],
    },
    arrow: renderMatrix(ARROW),
    bone: renderMatrix(BONE),
    arcaneBolt: renderMatrix(ARCANE_BOLT),
    fireball: renderMatrix(FIREBALL),
    soulOrb: renderMatrix(SOUL_ORB),
  };

  return cachedBank;
}

export interface HeroSpriteSet {
  down: SpriteVariant[];
  up: SpriteVariant[];
  side: SpriteVariant[];
  sideFlip: SpriteVariant[];
  downIdle: SpriteVariant[];
  upIdle: SpriteVariant[];
  sideIdle: SpriteVariant[];
  sideIdleFlip: SpriteVariant[];
  // 20x20 two-frame directional attack sprites (padded 2px on each side around the 16x16 body)
  attackDown: SpriteVariant[];
  attackUp: SpriteVariant[];
  attackSide: SpriteVariant[];
  attackSideFlip: SpriteVariant[];
  // 20x20 directional dash / lunge poses with speed streaks
  dashDown: SpriteVariant;
  dashUp: SpriteVariant;
  dashSide: SpriteVariant;
  dashSideFlip: SpriteVariant;
  // 20x20 directional hurt / knockback recoil poses
  hurtDown: SpriteVariant;
  hurtUp: SpriteVariant;
  hurtSide: SpriteVariant;
  hurtSideFlip: SpriteVariant;
  // 20x20 fallen / downed / death collapse pose
  downed: SpriteVariant;
}

interface AttackPoseDef {
  dx: number;
  dy: number;
  /** Compact pixel list [x, y, paletteKey] on a 20x20 canvas */
  pixels: Array<[number, number, string]>;
}

const ATK_SIZE = 20;

function drawSpriteLayer(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  offsetX: number,
  offsetY: number,
  flipX: boolean,
  flashColor?: string,
  colorOverrides?: Record<string, string>
): void {
  const h = matrix.length;
  const w = matrix[0].length;
  for (let y = 0; y < h; y++) {
    const row = matrix[y];
    for (let x = 0; x < w; x++) {
      const ch = row[flipX ? w - 1 - x : x];
      const baseColor = colorOverrides?.[ch] ?? PALETTE[ch];
      if (!baseColor) continue;
      ctx.fillStyle = flashColor ?? baseColor;
      ctx.fillRect(offsetX + x, offsetY + y, 1, 1);
    }
  }
}

function drawOverlayPixels(
  ctx: CanvasRenderingContext2D,
  pixels: Array<[number, number, string]>,
  flipX: boolean,
  flashColor?: string,
  colorOverrides?: Record<string, string>,
  offsetX = 0,
  offsetY = 0
): void {
  for (const [px, py, ch] of pixels) {
    const baseColor = colorOverrides?.[ch] ?? PALETTE[ch];
    if (!baseColor) continue;
    ctx.fillStyle = flashColor ?? baseColor;
    const ox = px + offsetX;
    const x = flipX ? ATK_SIZE - 1 - ox : ox;
    ctx.fillRect(x, py + offsetY, 1, 1);
  }
}

/** Draw an outlined pixel blade/staff line from (x0,y0) to (x1,y1) for crisp weapon poses */
function buildBladeOverlay(
  points: Array<[number, number, string]>,
  outline = true
): Array<[number, number, string]> {
  if (!outline) return points;
  const occupied = new Set<string>();
  for (const [x, y] of points) {
    occupied.add(`${x},${y}`);
  }
  const out: Array<[number, number, string]> = [];
  const seenOutline = new Set<string>();
  const dirs: Array<[number, number]> = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [x, y] of points) {
    for (const [dx, dy] of dirs) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || nx >= ATK_SIZE || ny < 0 || ny >= ATK_SIZE) continue;
      const key = `${nx},${ny}`;
      if (!occupied.has(key) && !seenOutline.has(key)) {
        seenOutline.add(key);
        out.push([nx, ny, 'k']);
      }
    }
  }
  return [...out, ...points];
}

function buildAttackVariant(
  baseMatrix: string[],
  pose: AttackPoseDef,
  flipX = false,
  colorOverrides?: Record<string, string>,
  underlay = false,
  followBody = false
): SpriteVariant {
  const renderOne = (flashColor?: string): HTMLCanvasElement => {
    const [canvas, ctx] = makeCanvas(ATK_SIZE, ATK_SIZE);
    const bodyX = 2 + (flipX ? -pose.dx : pose.dx);
    const bodyY = 2 + pose.dy;
    const ovX = followBody ? pose.dx : 0;
    const ovY = followBody ? pose.dy : 0;
    if (underlay) {
      drawOverlayPixels(ctx, pose.pixels, flipX, flashColor, colorOverrides, ovX, ovY);
      drawSpriteLayer(ctx, baseMatrix, bodyX, bodyY, flipX, flashColor, colorOverrides);
    } else {
      drawSpriteLayer(ctx, baseMatrix, bodyX, bodyY, flipX, flashColor, colorOverrides);
      drawOverlayPixels(ctx, pose.pixels, flipX, flashColor, colorOverrides, ovX, ovY);
    }
    return canvas;
  };
  return {
    canvas: renderOne(undefined),
    flash: renderOne(PALETTE['w']),
    width: ATK_SIZE,
    height: ATK_SIZE,
  };
}

// ============================================================
// ATTACK POSES (20x20, body anchored at +2,+2 with subtle lunge)
// ============================================================
const KNIGHT_ATTACK_POSES: Record<'down' | 'up' | 'side', [AttackPoseDef, AttackPoseDef]> = {
  down: [
    // Frame 0: heavy cleave down-left with gleaming broadsword
    {
      dx: -1,
      dy: 1,
      pixels: buildBladeOverlay([
        [5, 11, 'b'],
        [4, 12, 'y'],
        [5, 12, 'y'],
        [6, 12, 'y'],
        [4, 13, 'w'],
        [5, 13, 'a'],
        [3, 14, 'w'],
        [4, 14, 'a'],
        [2, 15, 'w'],
        [3, 15, 'a'],
        [1, 16, 'w'],
        [2, 16, 'l'],
        [1, 17, 'w'],
        [0, 17, 'y'],
      ]),
    },
    // Frame 1: sweeping follow-through down-right
    {
      dx: 1,
      dy: 1,
      pixels: buildBladeOverlay([
        [14, 11, 'b'],
        [13, 12, 'y'],
        [14, 12, 'y'],
        [15, 12, 'y'],
        [14, 13, 'a'],
        [15, 13, 'w'],
        [15, 14, 'a'],
        [16, 14, 'w'],
        [16, 15, 'a'],
        [17, 15, 'w'],
        [17, 16, 'l'],
        [18, 16, 'w'],
        [18, 17, 'w'],
        [19, 17, 'y'],
      ]),
    },
  ],
  up: [
    // Frame 0: overhead thrust up-right
    {
      dx: 1,
      dy: -1,
      pixels: buildBladeOverlay([
        [14, 8, 'b'],
        [13, 7, 'y'],
        [14, 7, 'y'],
        [15, 7, 'y'],
        [14, 6, 'a'],
        [15, 6, 'w'],
        [15, 5, 'a'],
        [16, 5, 'w'],
        [16, 4, 'l'],
        [17, 4, 'w'],
        [17, 3, 'w'],
        [18, 2, 'w'],
        [18, 1, 'y'],
      ]),
    },
    // Frame 1: sweeping follow-through up-left
    {
      dx: -1,
      dy: -1,
      pixels: buildBladeOverlay([
        [5, 8, 'b'],
        [4, 7, 'y'],
        [5, 7, 'y'],
        [6, 7, 'y'],
        [4, 6, 'w'],
        [5, 6, 'a'],
        [3, 5, 'w'],
        [4, 5, 'a'],
        [2, 4, 'w'],
        [3, 4, 'l'],
        [2, 3, 'w'],
        [1, 2, 'w'],
        [1, 1, 'y'],
      ]),
    },
  ],
  side: [
    // Frame 0: extended armored gauntlet holding forward horizontal cleave clear of midsection
    {
      dx: 0,
      dy: 0,
      pixels: buildBladeOverlay([
        // Extended steel forearm & gauntlet reaching out from shoulder (y=9)
        [12, 9, 'a'],
        [13, 9, 'a'],
        [14, 9, 'w'],
        // Gold crossguard outside front torso edge
        [15, 7, 'y'],
        [15, 8, 'y'],
        [15, 9, 'y'],
        [15, 10, 'y'],
        // Forward broadsword blade
        [16, 8, 'w'],
        [16, 9, 'a'],
        [17, 8, 'w'],
        [17, 9, 'a'],
        [18, 8, 'w'],
        [18, 9, 'l'],
        [19, 8, 'y'],
        [19, 9, 'w'],
      ]),
    },
    // Frame 1: lowered arm driving diagonal follow-through clear of waist/belt
    {
      dx: 0,
      dy: 1,
      pixels: buildBladeOverlay([
        // Lowered armored forearm & gauntlet
        [12, 10, 'a'],
        [13, 10, 'a'],
        [14, 11, 'w'],
        // Angled gold crossguard outside torso edge
        [15, 10, 'y'],
        [15, 11, 'y'],
        [14, 12, 'y'],
        // Low diagonal broadsword follow-through
        [15, 12, 'a'],
        [16, 12, 'w'],
        [16, 13, 'a'],
        [17, 13, 'w'],
        [17, 14, 'l'],
        [18, 14, 'w'],
        [18, 15, 'a'],
        [19, 15, 'w'],
      ]),
    },
  ],
};

const ROGUE_ATTACK_POSES: Record<'down' | 'up' | 'side', [AttackPoseDef, AttackPoseDef]> = {
  down: [
    // Frame 0: right-hand dagger thrust down-right, left tucked
    {
      dx: 1,
      dy: 1,
      pixels: buildBladeOverlay([
        // Tucked left dagger
        [3, 10, 'b'],
        [2, 9, 'a'],
        [1, 9, 'l'],
        // Lunging right dagger
        [15, 12, 'b'],
        [15, 13, 'y'],
        [16, 13, 'w'],
        [16, 14, 'w'],
        [17, 15, 'a'],
        [17, 16, 'w'],
        [18, 17, 'w'],
      ]),
    },
    // Frame 1: left-hand dagger thrust down-left, right tucked
    {
      dx: -1,
      dy: 1,
      pixels: buildBladeOverlay([
        // Tucked right dagger
        [16, 10, 'b'],
        [17, 9, 'a'],
        [18, 9, 'l'],
        // Lunging left dagger
        [4, 12, 'b'],
        [4, 13, 'y'],
        [3, 13, 'w'],
        [3, 14, 'w'],
        [2, 15, 'a'],
        [2, 16, 'w'],
        [1, 17, 'w'],
      ]),
    },
  ],
  up: [
    // Frame 0: right-hand dagger lunge up-right
    {
      dx: 1,
      dy: -1,
      pixels: buildBladeOverlay([
        [3, 9, 'b'],
        [2, 10, 'a'],
        [1, 10, 'l'],
        [15, 7, 'b'],
        [15, 6, 'y'],
        [16, 5, 'w'],
        [16, 4, 'a'],
        [17, 3, 'w'],
        [17, 2, 'w'],
      ]),
    },
    // Frame 1: left-hand dagger lunge up-left
    {
      dx: -1,
      dy: -1,
      pixels: buildBladeOverlay([
        [16, 9, 'b'],
        [17, 10, 'a'],
        [18, 10, 'l'],
        [4, 7, 'b'],
        [4, 6, 'y'],
        [3, 5, 'w'],
        [3, 4, 'a'],
        [2, 3, 'w'],
        [2, 2, 'w'],
      ]),
    },
  ],
  side: [
    // Frame 0: upper forward dagger stab + lower rear dagger tucked
    {
      dx: 1,
      dy: 0,
      pixels: buildBladeOverlay([
        // Back dagger tucked
        [3, 12, 'b'],
        [2, 12, 'a'],
        [1, 13, 'l'],
        // Front high dagger lunge
        [14, 9, 'b'],
        [15, 8, 'y'],
        [15, 9, 'w'],
        [16, 8, 'a'],
        [17, 8, 'w'],
        [18, 8, 'w'],
        [19, 8, 'w'],
      ]),
    },
    // Frame 1: lower forward dagger cross-slash + upper rear tucked
    {
      dx: 1,
      dy: 1,
      pixels: buildBladeOverlay([
        // Back dagger tucked
        [3, 9, 'b'],
        [2, 8, 'a'],
        [1, 8, 'l'],
        // Front low dagger lunge
        [14, 12, 'b'],
        [15, 12, 'y'],
        [16, 12, 'a'],
        [17, 12, 'w'],
        [18, 13, 'w'],
        [19, 13, 'w'],
      ]),
    },
  ],
};

const MAGE_ATTACK_POSES: Record<'down' | 'up' | 'side', [AttackPoseDef, AttackPoseDef]> = {
  down: [
    // Frame 0: bright arcane burst flared from staff crystal
    {
      dx: 0,
      dy: 1,
      pixels: [
        ...buildBladeOverlay([
          [15, 10, 'b'],
          [15, 11, 'b'],
          [16, 12, 'b'],
          [16, 13, 'c'],
        ]),
        [16, 14, 'w'],
        [15, 14, 'c'],
        [17, 14, 'c'],
        [16, 15, 'c'],
        [14, 13, 'c'],
        [18, 13, 'c'],
        [14, 15, 'c'],
        [18, 15, 'c'],
        [16, 16, 'w'],
        // Left palm spark
        [3, 12, 'c'],
        [3, 13, 'w'],
      ],
    },
    // Frame 1: fading recoil sparkle
    {
      dx: 0,
      dy: 0,
      pixels: [
        ...buildBladeOverlay([
          [15, 9, 'b'],
          [15, 10, 'b'],
          [16, 11, 'b'],
        ]),
        [16, 12, 'c'],
        [16, 13, 'w'],
        [15, 13, 'c'],
        [17, 13, 'c'],
        [14, 15, 'c'],
        [18, 15, 'c'],
      ],
    },
  ],
  up: [
    // Frame 0: staff thrust high with flaring cyan star
    {
      dx: 0,
      dy: -1,
      pixels: [
        ...buildBladeOverlay([
          [15, 7, 'b'],
          [15, 6, 'b'],
          [16, 5, 'b'],
        ]),
        [16, 3, 'w'],
        [15, 3, 'c'],
        [17, 3, 'c'],
        [16, 2, 'c'],
        [16, 4, 'c'],
        [14, 2, 'c'],
        [18, 2, 'c'],
        [16, 1, 'w'],
        [3, 6, 'c'],
        [3, 5, 'w'],
      ],
    },
    // Frame 1: fading settle sparkles
    {
      dx: 0,
      dy: 0,
      pixels: [
        ...buildBladeOverlay([
          [15, 7, 'b'],
          [16, 6, 'b'],
        ]),
        [16, 4, 'c'],
        [15, 4, 'c'],
        [17, 4, 'w'],
        [15, 2, 'c'],
      ],
    },
  ],
  side: [
    // Frame 0: staff thrust straight forward erupting arcane orb
    {
      dx: 1,
      dy: 0,
      pixels: [
        ...buildBladeOverlay([
          [12, 10, 'b'],
          [13, 10, 'b'],
          [14, 10, 'b'],
          [15, 9, 'b'],
        ]),
        [17, 8, 'w'],
        [16, 8, 'c'],
        [18, 8, 'c'],
        [17, 7, 'c'],
        [17, 9, 'c'],
        [16, 7, 'c'],
        [18, 7, 'c'],
        [16, 9, 'c'],
        [18, 9, 'c'],
        [19, 8, 'w'],
        [17, 6, 'w'],
      ],
    },
    // Frame 1: slight recoil with drifting arcane sparks
    {
      dx: 0,
      dy: 0,
      pixels: [
        ...buildBladeOverlay([
          [12, 10, 'b'],
          [13, 9, 'b'],
          [14, 8, 'b'],
        ]),
        [15, 7, 'c'],
        [16, 7, 'w'],
        [17, 6, 'c'],
        [18, 8, 'c'],
        [16, 5, 'c'],
      ],
    },
  ],
};

// Clean Archer attack bodies (stowed side bow removed; arms positioned to grip the active bow)
const ARCHER_ATTACK_DOWN_BODY = [
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrroorrrk...',
  '..krrawwwwarrk..',
  '..krrwkwkkwkrk..',
  '..kkrwaaaawrkk..',
  '...kbbkrrkbbk...',
  '..krrkbyybkrrk..',
  '..krkbnnnnbbkk..',
  '..krkbnnnnbbkk..',
  '.....kbbbbk.....',
  '.....kbkkbk.....',
  '....kbk..kbk....',
  '....kpk..kpk....',
  '....kkk..kkk....',
  '................',
];

const ARCHER_ATTACK_UP_BODY = [
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrooorrrk...',
  '..kkrrrrrrrrkk..',
  '.krkrrwrrwrrkrk.',
  '..kkrbbkkbbrkk..',
  '..kbnnkrrknnbbk.',
  '..krrbnnyynnbk..',
  '.....kbbnnbbk...',
  '.....krrrrrrk...',
  '.....kbbbbbbk...',
  '.....kbkkbk.....',
  '....kbk..kbk....',
  '....kpk..kpk....',
  '....kkk..kkk....',
  '................',
];

const ARCHER_ATTACK_SIDE_BODY = [
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrroorrrk...',
  '..krrrawwwwkk...',
  '..krrrawwkwwk...',
  '.kbbkrwaaaaak...',
  '.knnkbbkrrkkk...',
  '.knnkrkbyyrrrk..',
  '.kbbkrrkbbrrrk..',
  '..k..kbbbbk.....',
  '.....kbbbbk.....',
  '.....kbkkbk.....',
  '....kbk..kbk....',
  '....kpk..kpk....',
  '....kkk..kkk....',
  '................',
];

const ARCHER_ATTACK_POSES: Record<'down' | 'up' | 'side', [AttackPoseDef, AttackPoseDef]> = {
  down: [
    // Frame 0: bow held squarely across chest/waist with both hands gripping string & arrow
    {
      dx: 0,
      dy: 0,
      pixels: [
        ...buildBladeOverlay([
          // Curved wooden bow held in front of chest/waist
          [4, 11, 'b'],
          [5, 12, 'n'],
          [6, 13, 'n'],
          [7, 13, 'n'],
          [8, 14, 'n'],
          [9, 14, 'b'],
          [10, 14, 'b'],
          [11, 14, 'n'],
          [12, 13, 'n'],
          [13, 13, 'n'],
          [14, 12, 'n'],
          [15, 11, 'b'],
          // Bow hand gripping center wood
          [8, 12, 'r'],
          [9, 13, 'b'],
          [10, 13, 'b'],
          // Drawing arm pulling bowstring back
          [12, 9, 'r'],
          [11, 9, 'r'],
          [10, 9, 'w'],
        ]),
        // Taut V-shaped white bowstring pulled cleanly from tips to drawing hand
        [5, 11, 'w'],
        [6, 10, 'w'],
        [7, 10, 'w'],
        [8, 9, 'w'],
        [11, 9, 'w'],
        [12, 10, 'w'],
        [13, 10, 'w'],
        [14, 11, 'w'],
        // Nocked arrow pointing straight down
        [9, 9, 'w'],
        [9, 10, 'n'],
        [9, 11, 'n'],
        [9, 12, 'n'],
        [9, 13, 'n'],
        [9, 14, 'n'],
        [9, 15, 'a'],
        [9, 16, 'w'],
        [9, 17, 'a'],
      ],
    },
    // Frame 1: released bow + body recoil upward together (followBody = true)
    {
      dx: 0,
      dy: -1,
      pixels: [
        ...buildBladeOverlay([
          [4, 11, 'b'],
          [5, 12, 'n'],
          [6, 13, 'n'],
          [7, 13, 'n'],
          [8, 14, 'n'],
          [9, 14, 'b'],
          [10, 14, 'b'],
          [11, 14, 'n'],
          [12, 13, 'n'],
          [13, 13, 'n'],
          [14, 12, 'n'],
          [15, 11, 'b'],
          [8, 12, 'r'],
          [9, 13, 'b'],
          [10, 13, 'b'],
          [12, 9, 'r'],
          [11, 9, 'w'],
        ]),
        // Rebounded flat white bowstring
        [5, 11, 'w'],
        [6, 11, 'w'],
        [7, 11, 'w'],
        [8, 11, 'w'],
        [9, 11, 'w'],
        [10, 11, 'w'],
        [11, 11, 'w'],
        [12, 11, 'w'],
        [13, 11, 'w'],
        [14, 11, 'w'],
        // Crisp release glint
        [8, 16, 'w'],
        [10, 16, 'w'],
      ],
    },
  ],
  up: [
    // Frame 0: wide drawn bow connected directly to raised arms, visible taut string & arrow
    {
      dx: 0,
      dy: 0,
      pixels: [
        ...buildBladeOverlay([
          // Wide curved wooden bow held straight out ahead of shoulders
          [2, 5, 'b'],
          [3, 4, 'n'],
          [4, 3, 'n'],
          [5, 2, 'n'],
          [6, 2, 'n'],
          [7, 1, 'n'],
          [8, 1, 'n'],
          [9, 1, 'b'],
          [10, 1, 'b'],
          [11, 1, 'n'],
          [12, 1, 'n'],
          [13, 2, 'n'],
          [14, 2, 'n'],
          [15, 3, 'n'],
          [16, 4, 'n'],
          [17, 5, 'b'],
          // Raised ranger arms reaching right up to grip the bow limbs
          [3, 5, 'r'],
          [3, 6, 'r'],
          [4, 6, 'b'],
          [16, 5, 'r'],
          [16, 6, 'r'],
          [15, 6, 'b'],
        ]),
        // Clearly visible taut white bowstring stretching from both outer tips
        [3, 5, 'w'],
        [4, 5, 'w'],
        [5, 5, 'w'],
        [14, 5, 'w'],
        [15, 5, 'w'],
        [16, 5, 'w'],
        // Nocked arrow projecting straight up
        [9, 0, 'a'],
        [9, 1, 'w'],
        [9, 2, 'a'],
        [9, 3, 'n'],
        [9, 4, 'n'],
      ],
    },
    // Frame 1: released bow + raised arms recoil downward together (followBody = true)
    {
      dx: 0,
      dy: 1,
      pixels: [
        ...buildBladeOverlay([
          [2, 5, 'b'],
          [3, 4, 'n'],
          [4, 3, 'n'],
          [5, 2, 'n'],
          [6, 2, 'n'],
          [7, 1, 'n'],
          [8, 1, 'n'],
          [9, 1, 'b'],
          [10, 1, 'b'],
          [11, 1, 'n'],
          [12, 1, 'n'],
          [13, 2, 'n'],
          [14, 2, 'n'],
          [15, 3, 'n'],
          [16, 4, 'n'],
          [17, 5, 'b'],
          [3, 5, 'r'],
          [3, 6, 'r'],
          [4, 6, 'b'],
          [16, 5, 'r'],
          [16, 6, 'r'],
          [15, 6, 'b'],
        ]),
        // Rebounded straight white bowstring
        [3, 5, 'w'],
        [4, 5, 'w'],
        [5, 5, 'w'],
        [14, 5, 'w'],
        [15, 5, 'w'],
        [16, 5, 'w'],
        // Release spark at arrow departure
        [8, 0, 'w'],
        [10, 0, 'w'],
      ],
    },
  ],
  side: [
    // Frame 0: full side draw gripping bow in outstretched front hand
    {
      dx: 0,
      dy: 0,
      pixels: [
        ...buildBladeOverlay([
          // Outstretched front ranger arm & gloved bow hand supporting the bow
          [12, 10, 'r'],
          [13, 10, 'r'],
          [14, 10, 'r'],
          [15, 10, 'b'],
          // Tall curved wooden bow gripped at (16, 9..10)
          [14, 5, 'b'],
          [15, 6, 'n'],
          [16, 7, 'n'],
          [16, 8, 'n'],
          [16, 9, 'b'],
          [16, 10, 'n'],
          [16, 11, 'n'],
          [15, 12, 'n'],
          [14, 13, 'b'],
        ]),
        // Pulled V-shaped bowstring back to cheek hand
        [13, 6, 'w'],
        [12, 7, 'w'],
        [11, 8, 'w'],
        [11, 10, 'w'],
        [12, 11, 'w'],
        [13, 12, 'w'],
        // Nocked arrow pointing straight right
        [11, 9, 'w'],
        [12, 9, 'n'],
        [13, 9, 'n'],
        [14, 9, 'n'],
        [15, 9, 'n'],
        [16, 9, 'n'],
        [17, 9, 'a'],
        [18, 9, 'w'],
        [19, 9, 'a'],
      ],
    },
    // Frame 1: released bowstring + body recoil backward together (followBody = true)
    {
      dx: -1,
      dy: 0,
      pixels: [
        ...buildBladeOverlay([
          [12, 10, 'r'],
          [13, 10, 'r'],
          [14, 10, 'r'],
          [15, 10, 'b'],
          [14, 5, 'b'],
          [15, 6, 'n'],
          [16, 7, 'n'],
          [16, 8, 'n'],
          [16, 9, 'b'],
          [16, 10, 'n'],
          [16, 11, 'n'],
          [15, 12, 'n'],
          [14, 13, 'b'],
        ]),
        // Rebounded straight white string
        [14, 6, 'w'],
        [14, 7, 'w'],
        [14, 8, 'w'],
        [14, 9, 'w'],
        [14, 10, 'w'],
        [14, 11, 'w'],
        [14, 12, 'w'],
        // Twang spark
        [18, 8, 'w'],
        [18, 10, 'w'],
      ],
    },
  ],
};

function buildAttackFrames(
  classId: ClassId,
  downBase: string[],
  upBase: string[],
  sideBase: string[],
  ov?: Record<string, string>
): Pick<HeroSpriteSet, 'attackDown' | 'attackUp' | 'attackSide' | 'attackSideFlip'> {
  const poses =
    classId === 'rogue'
      ? ROGUE_ATTACK_POSES
      : classId === 'mage'
        ? MAGE_ATTACK_POSES
        : classId === 'archer'
          ? ARCHER_ATTACK_POSES
          : KNIGHT_ATTACK_POSES;
  const upUnderlay = classId === 'archer' || classId === 'knight';
  const followBody = classId === 'archer';
  const dBody = classId === 'archer' ? ARCHER_ATTACK_DOWN_BODY : downBase;
  const uBody = classId === 'archer' ? ARCHER_ATTACK_UP_BODY : upBase;
  const sBody = classId === 'archer' ? ARCHER_ATTACK_SIDE_BODY : sideBase;
  return {
    attackDown: [
      buildAttackVariant(dBody, poses.down[0], false, ov, false, followBody),
      buildAttackVariant(dBody, poses.down[1], false, ov, false, followBody),
    ],
    attackUp: [
      buildAttackVariant(uBody, poses.up[0], false, ov, upUnderlay, followBody),
      buildAttackVariant(uBody, poses.up[1], false, ov, upUnderlay, followBody),
    ],
    attackSide: [
      buildAttackVariant(sBody, poses.side[0], false, ov, false, followBody),
      buildAttackVariant(sBody, poses.side[1], false, ov, false, followBody),
    ],
    attackSideFlip: [
      buildAttackVariant(sBody, poses.side[0], true, ov, false, followBody),
      buildAttackVariant(sBody, poses.side[1], true, ov, false, followBody),
    ],
  };
}

const SLOT_CAPE_OVERRIDES: Array<Record<string, string>> = [
  { r: '#c92a3e', o: '#ff6b7a', c: '#ff6b7a' }, // P1: Crimson
  { r: '#2889a8', o: '#38b6d6', c: '#38b6d6' }, // P2: Arcane Cyan
  { r: '#2c8c4f', o: '#6de058', c: '#6de058' }, // P3: Emerald
  { r: '#673194', o: '#a86ee0', c: '#c084f5' }, // P4: Shadow Violet
];

const CLASS_DEFAULT_OVERRIDES: Record<ClassId, Record<string, string> | undefined> = {
  knight: undefined, // Crimson cape
  rogue: { r: '#2e223d', o: '#6de058' }, // Shadow cloak + emerald trim
  mage: { r: '#286694', o: '#38b6d6' }, // Arcane sapphire robe + cyan trim
  archer: { r: '#2c8c4f', o: '#6de058' }, // Ranger green hood + lime trim
};

function buildHeroDashVariant(
  baseMatrix: string[],
  dir: 'down' | 'up' | 'side',
  flipX: boolean,
  ov?: Record<string, string>
): SpriteVariant {
  const renderOne = (flashColor?: string): HTMLCanvasElement => {
    const [canvas, ctx] = makeCanvas(ATK_SIZE, ATK_SIZE);
    // Render crisp horizontal/vertical speed streaks behind the lunging hero
    ctx.fillStyle = flashColor ?? PALETTE['w'];
    if (dir === 'side') {
      const lx = flipX ? 13 : 1;
      ctx.fillRect(lx, 6, 5, 1);
      ctx.fillRect(lx + (flipX ? 1 : 0), 10, 6, 1);
      ctx.fillRect(lx, 14, 4, 1);
    } else if (dir === 'up') {
      ctx.fillRect(5, 14, 1, 5);
      ctx.fillRect(10, 15, 1, 4);
      ctx.fillRect(14, 14, 1, 5);
    } else {
      ctx.fillRect(5, 1, 1, 4);
      ctx.fillRect(10, 0, 1, 5);
      ctx.fillRect(14, 1, 1, 4);
    }

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    // Slight lean + stretch along dash axis while keeping crisp pixels
    ctx.translate(ATK_SIZE / 2, ATK_SIZE / 2 + 2);
    if (dir === 'side') {
      const sign = flipX ? -1 : 1;
      ctx.transform(1.06, 0, -0.24 * sign, 0.9, sign * 1, 0);
    } else if (dir === 'up') {
      ctx.scale(0.92, 1.06);
      ctx.translate(0, -1);
    } else {
      ctx.scale(1.06, 0.9);
      ctx.translate(0, 1);
    }
    const base = renderMatrix(baseMatrix, flipX, flashColor, ov);
    ctx.drawImage(base, -8, -10);
    ctx.restore();
    return canvas;
  };
  return {
    canvas: renderOne(undefined),
    flash: renderOne(PALETTE['w']),
    width: ATK_SIZE,
    height: ATK_SIZE,
  };
}

function buildHeroHurtVariant(
  baseMatrix: string[],
  dir: 'down' | 'up' | 'side',
  flipX: boolean,
  ov?: Record<string, string>
): SpriteVariant {
  const renderOne = (flashColor?: string): HTMLCanvasElement => {
    const [canvas, ctx] = makeCanvas(ATK_SIZE, ATK_SIZE);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(ATK_SIZE / 2, ATK_SIZE / 2 + 5);
    const tilt = dir === 'side' ? (flipX ? 0.24 : -0.24) : 0.16;
    ctx.rotate(tilt);
    ctx.scale(1.04, 0.92);
    const base = renderMatrix(baseMatrix, flipX, flashColor, ov);
    ctx.drawImage(base, -8, -13);
    ctx.restore();
    // Sharp crimson impact glint ticks near upper shoulder
    if (!flashColor) {
      ctx.fillStyle = PALETTE['r'];
      ctx.fillRect(flipX ? 15 : 3, 2, 2, 1);
      ctx.fillRect(flipX ? 16 : 2, 4, 1, 2);
      ctx.fillStyle = PALETTE['w'];
      ctx.fillRect(flipX ? 14 : 4, 3, 1, 1);
    }
    return canvas;
  };
  return {
    canvas: renderOne(undefined),
    flash: renderOne(PALETTE['w']),
    width: ATK_SIZE,
    height: ATK_SIZE,
  };
}

function buildHeroDownedVariant(
  sideMatrix: string[],
  ov?: Record<string, string>
): SpriteVariant {
  const renderOne = (flashColor?: string): HTMLCanvasElement => {
    const [canvas, ctx] = makeCanvas(ATK_SIZE, ATK_SIZE);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    // Rotate hero prone onto ground line (row 16 inside 20x20 padded canvas)
    ctx.translate(10, 13);
    ctx.rotate(-Math.PI * 0.48);
    ctx.scale(0.95, 0.95);
    const base = renderMatrix(sideMatrix, false, flashColor, ov);
    ctx.drawImage(base, -8, -8);
    ctx.restore();
    return canvas;
  };
  return {
    canvas: renderOne(undefined),
    flash: renderOne(PALETTE['w']),
    width: ATK_SIZE,
    height: ATK_SIZE,
  };
}

function buildExtraHeroPoses(
  downBase: string[],
  upBase: string[],
  sideBase: string[],
  ov?: Record<string, string>
): Pick<
  HeroSpriteSet,
  | 'dashDown'
  | 'dashUp'
  | 'dashSide'
  | 'dashSideFlip'
  | 'hurtDown'
  | 'hurtUp'
  | 'hurtSide'
  | 'hurtSideFlip'
  | 'downed'
> {
  return {
    dashDown: buildHeroDashVariant(downBase, 'down', false, ov),
    dashUp: buildHeroDashVariant(upBase, 'up', false, ov),
    dashSide: buildHeroDashVariant(sideBase, 'side', false, ov),
    dashSideFlip: buildHeroDashVariant(sideBase, 'side', true, ov),
    hurtDown: buildHeroHurtVariant(downBase, 'down', false, ov),
    hurtUp: buildHeroHurtVariant(upBase, 'up', false, ov),
    hurtSide: buildHeroHurtVariant(sideBase, 'side', false, ov),
    hurtSideFlip: buildHeroHurtVariant(sideBase, 'side', true, ov),
    downed: buildHeroDownedVariant(sideBase, ov),
  };
}

const cachedHeroSets: Partial<Record<string, HeroSpriteSet>> = {};

function buildClassHeroSet(
  classId: ClassId,
  ov?: Record<string, string>
): HeroSpriteSet {
  if (classId === 'rogue') {
    const d0 = buildVariant(ROGUE_DOWN_0, false, ov);
    const d1 = buildVariant(ROGUE_DOWN_1, false, ov);
    const dw1 = buildVariant(ROGUE_DOWN_W1, false, ov);
    const dw3 = buildVariant(ROGUE_DOWN_W3, false, ov);
    const u0 = buildVariant(ROGUE_UP_0, false, ov);
    const u1 = buildVariant(ROGUE_UP_1, false, ov);
    const uw1 = buildVariant(ROGUE_UP_W1, false, ov);
    const uw3 = buildVariant(ROGUE_UP_W3, false, ov);
    const s0 = buildVariant(ROGUE_SIDE_0, false, ov);
    const s1 = buildVariant(ROGUE_SIDE_1, false, ov);
    const sw1 = buildVariant(ROGUE_SIDE_W1, false, ov);
    const sw3 = buildVariant(ROGUE_SIDE_W3, false, ov);
    const s0f = buildVariant(ROGUE_SIDE_0, true, ov);
    const s1f = buildVariant(ROGUE_SIDE_1, true, ov);
    const sw1f = buildVariant(ROGUE_SIDE_W1, true, ov);
    const sw3f = buildVariant(ROGUE_SIDE_W3, true, ov);
    return {
      down: [d0, dw1, d0, dw3],
      up: [u0, uw1, u0, uw3],
      side: [s0, sw1, s0, sw3],
      sideFlip: [s0f, sw1f, s0f, sw3f],
      downIdle: [d0, d1],
      upIdle: [u0, u1],
      sideIdle: [s0, s1],
      sideIdleFlip: [s0f, s1f],
      ...buildAttackFrames('rogue', ROGUE_DOWN_0, ROGUE_UP_0, ROGUE_SIDE_0, ov),
      ...buildExtraHeroPoses(ROGUE_DOWN_0, ROGUE_UP_0, ROGUE_SIDE_0, ov),
    };
  }
  if (classId === 'mage') {
    const d0 = buildVariant(MAGE_DOWN_0, false, ov);
    const d1 = buildVariant(MAGE_DOWN_1, false, ov);
    const dw1 = buildVariant(MAGE_DOWN_W1, false, ov);
    const dw3 = buildVariant(MAGE_DOWN_W3, false, ov);
    const u0 = buildVariant(MAGE_UP_0, false, ov);
    const u1 = buildVariant(MAGE_UP_1, false, ov);
    const uw1 = buildVariant(MAGE_UP_W1, false, ov);
    const uw3 = buildVariant(MAGE_UP_W3, false, ov);
    const s0 = buildVariant(MAGE_SIDE_0, false, ov);
    const s1 = buildVariant(MAGE_SIDE_1, false, ov);
    const sw1 = buildVariant(MAGE_SIDE_W1, false, ov);
    const sw3 = buildVariant(MAGE_SIDE_W3, false, ov);
    const s0f = buildVariant(MAGE_SIDE_0, true, ov);
    const s1f = buildVariant(MAGE_SIDE_1, true, ov);
    const sw1f = buildVariant(MAGE_SIDE_W1, true, ov);
    const sw3f = buildVariant(MAGE_SIDE_W3, true, ov);
    return {
      down: [d0, dw1, d0, dw3],
      up: [u0, uw1, u0, uw3],
      side: [s0, sw1, s0, sw3],
      sideFlip: [s0f, sw1f, s0f, sw3f],
      downIdle: [d0, d1],
      upIdle: [u0, u1],
      sideIdle: [s0, s1],
      sideIdleFlip: [s0f, s1f],
      ...buildAttackFrames('mage', MAGE_DOWN_0, MAGE_UP_0, MAGE_SIDE_0, ov),
      ...buildExtraHeroPoses(MAGE_DOWN_0, MAGE_UP_0, MAGE_SIDE_0, ov),
    };
  }
  if (classId === 'archer') {
    const d0 = buildVariant(ARCHER_DOWN_0, false, ov);
    const d1 = buildVariant(ARCHER_DOWN_1, false, ov);
    const dw1 = buildVariant(ARCHER_DOWN_W1, false, ov);
    const dw3 = buildVariant(ARCHER_DOWN_W3, false, ov);
    const u0 = buildVariant(ARCHER_UP_0, false, ov);
    const u1 = buildVariant(ARCHER_UP_1, false, ov);
    const uw1 = buildVariant(ARCHER_UP_W1, false, ov);
    const uw3 = buildVariant(ARCHER_UP_W3, false, ov);
    const s0 = buildVariant(ARCHER_SIDE_0, false, ov);
    const s1 = buildVariant(ARCHER_SIDE_1, false, ov);
    const sw1 = buildVariant(ARCHER_SIDE_W1, false, ov);
    const sw3 = buildVariant(ARCHER_SIDE_W3, false, ov);
    const s0f = buildVariant(ARCHER_SIDE_0, true, ov);
    const s1f = buildVariant(ARCHER_SIDE_1, true, ov);
    const sw1f = buildVariant(ARCHER_SIDE_W1, true, ov);
    const sw3f = buildVariant(ARCHER_SIDE_W3, true, ov);
    return {
      down: [d0, dw1, d0, dw3],
      up: [u0, uw1, u0, uw3],
      side: [s0, sw1, s0, sw3],
      sideFlip: [s0f, sw1f, s0f, sw3f],
      downIdle: [d0, d1],
      upIdle: [u0, u1],
      sideIdle: [s0, s1],
      sideIdleFlip: [s0f, s1f],
      ...buildAttackFrames('archer', ARCHER_DOWN_0, ARCHER_UP_0, ARCHER_SIDE_0, ov),
      ...buildExtraHeroPoses(ARCHER_DOWN_0, ARCHER_UP_0, ARCHER_SIDE_0, ov),
    };
  }

  return {
    down: [
      buildVariant(HERO_DOWN_0, false, ov),
      buildVariant(HERO_DOWN_W1, false, ov),
      buildVariant(HERO_DOWN_0, false, ov),
      buildVariant(HERO_DOWN_W3, false, ov),
    ],
    up: [
      buildVariant(HERO_UP_0, false, ov),
      buildVariant(HERO_UP_W1, false, ov),
      buildVariant(HERO_UP_0, false, ov),
      buildVariant(HERO_UP_W3, false, ov),
    ],
    side: [
      buildVariant(HERO_SIDE_0, false, ov),
      buildVariant(HERO_SIDE_W1, false, ov),
      buildVariant(HERO_SIDE_0, false, ov),
      buildVariant(HERO_SIDE_W3, false, ov),
    ],
    sideFlip: [
      buildVariant(HERO_SIDE_0, true, ov),
      buildVariant(HERO_SIDE_W1, true, ov),
      buildVariant(HERO_SIDE_0, true, ov),
      buildVariant(HERO_SIDE_W3, true, ov),
    ],
    downIdle: [buildVariant(HERO_DOWN_0, false, ov), buildVariant(HERO_DOWN_1, false, ov)],
    upIdle: [buildVariant(HERO_UP_0, false, ov), buildVariant(HERO_UP_1, false, ov)],
    sideIdle: [buildVariant(HERO_SIDE_0, false, ov), buildVariant(HERO_SIDE_1, false, ov)],
    sideIdleFlip: [buildVariant(HERO_SIDE_0, true, ov), buildVariant(HERO_SIDE_1, true, ov)],
    ...buildAttackFrames('knight', HERO_DOWN_0, HERO_UP_0, HERO_SIDE_0, ov),
    ...buildExtraHeroPoses(HERO_DOWN_0, HERO_UP_0, HERO_SIDE_0, ov),
  };
}

export function getHeroSpritesForClassAndSlot(
  classId: ClassId,
  slot: number,
  useSlotColor = false
): HeroSpriteSet {
  const idx = ((slot % 4) + 4) % 4;
  const useSlotPalette = useSlotColor || idx !== 0;
  const key = `${classId}:${useSlotPalette ? `slot${idx}` : 'class'}`;
  if (cachedHeroSets[key]) return cachedHeroSets[key]!;

  if (classId === 'knight' && !useSlotPalette) {
    const b = getSpriteBank();
    const set: HeroSpriteSet = {
      down: b.heroDown,
      up: b.heroUp,
      side: b.heroSide,
      sideFlip: b.heroSideFlip,
      downIdle: b.heroDownIdle,
      upIdle: b.heroUpIdle,
      sideIdle: b.heroSideIdle,
      sideIdleFlip: b.heroSideIdleFlip,
      ...buildAttackFrames('knight', HERO_DOWN_0, HERO_UP_0, HERO_SIDE_0, undefined),
      ...buildExtraHeroPoses(HERO_DOWN_0, HERO_UP_0, HERO_SIDE_0, undefined),
    };
    cachedHeroSets[key] = set;
    return set;
  }

  const ov = useSlotPalette ? SLOT_CAPE_OVERRIDES[idx] : CLASS_DEFAULT_OVERRIDES[classId];
  const set = buildClassHeroSet(classId, ov);
  cachedHeroSets[key] = set;
  return set;
}

export function getHeroSpritesForSlot(slot: number): HeroSpriteSet {
  return getHeroSpritesForClassAndSlot('knight', slot, true);
}
