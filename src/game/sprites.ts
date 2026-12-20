import { PALETTE } from './palette';
import { ClassId } from './rules';

export interface SpriteVariant {
  canvas: HTMLCanvasElement;
  flash: HTMLCanvasElement;
  width: number;
  height: number;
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
  miniSlime: SpriteVariant[];
  skeleton: SpriteVariant[];
  skeletonDraw: SpriteVariant;
  bat: SpriteVariant[];
  boss: SpriteVariant[];
  bossSlam: SpriteVariant;
  magmaGolem: SpriteVariant[];
  magmaGolemCast: SpriteVariant;
  boneLich: SpriteVariant[];
  boneLichCast: SpriteVariant;
  floors: HTMLCanvasElement[];
  wallTop: HTMLCanvasElement;
  wallFront: HTMLCanvasElement;
  wallBrick: HTMLCanvasElement;
  pillar: HTMLCanvasElement;
  crate: SpriteVariant;
  crateCracked: SpriteVariant;
  pot: SpriteVariant;
  potCracked: SpriteVariant;
  torch: HTMLCanvasElement[];
  spikeOff: HTMLCanvasElement;
  spikeWarn: HTMLCanvasElement;
  spikeOn: HTMLCanvasElement;
  lavaWarn: HTMLCanvasElement[];
  lava: HTMLCanvasElement[];
  heart: HTMLCanvasElement;
  coin: HTMLCanvasElement[];
  xpGem: HTMLCanvasElement[];
  arrow: HTMLCanvasElement;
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

const SKELETON_DRAW = [
  '.....kkkkkk.....',
  '....kwwwwwwk....',
  '...kwwaaaawwk...',
  '...kwwkwwkwwk...',
  '...kwwkwwkwwk...',
  '....kwawwawk.kb.',
  '..kvkkwwwwkkbwnk',
  '.kvvkawkkwawwwnk',
  '.kvvkkakkaakbwnk',
  '..k..kwwwwkkb.k.',
  '.....kawwak..k..',
  '.....kw..wk.....',
  '.....ka..ak.....',
  '.....kw..wk.....',
  '.....kk..kk.....',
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
    miniSlime: [buildVariant(MINI_SLIME_0), buildVariant(MINI_SLIME_1)],
    skeleton: [buildVariant(SKELETON_0), buildVariant(SKELETON_1)],
    skeletonDraw: buildVariant(SKELETON_DRAW),
    bat: [buildVariant(BAT_0), buildVariant(BAT_1)],
    boss: [buildVariant(BOSS_0), buildVariant(BOSS_1)],
    bossSlam: buildVariant(BOSS_SLAM),
    magmaGolem: [buildVariant(MAGMA_GOLEM_0), buildVariant(MAGMA_GOLEM_1)],
    magmaGolemCast: buildVariant(MAGMA_GOLEM_CAST),
    boneLich: [buildVariant(BONE_LICH_0), buildVariant(BONE_LICH_1)],
    boneLichCast: buildVariant(BONE_LICH_CAST),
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
    pot: buildVariant(POT),
    potCracked: buildVariant(POT_CRACKED),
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
    coin: [renderMatrix(COIN_0), renderMatrix(COIN_1)],
    xpGem: [renderMatrix(XP_GEM_0), renderMatrix(XP_GEM_1)],
    arrow: renderMatrix(ARROW),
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
  colorOverrides?: Record<string, string>
): void {
  for (const [px, py, ch] of pixels) {
    const baseColor = colorOverrides?.[ch] ?? PALETTE[ch];
    if (!baseColor) continue;
    ctx.fillStyle = flashColor ?? baseColor;
    const x = flipX ? ATK_SIZE - 1 - px : px;
    ctx.fillRect(x, py, 1, 1);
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
  underlay = false
): SpriteVariant {
  const renderOne = (flashColor?: string): HTMLCanvasElement => {
    const [canvas, ctx] = makeCanvas(ATK_SIZE, ATK_SIZE);
    const bodyX = 2 + (flipX ? -pose.dx : pose.dx);
    const bodyY = 2 + pose.dy;
    if (underlay) {
      drawOverlayPixels(ctx, pose.pixels, flipX, flashColor, colorOverrides);
      drawSpriteLayer(ctx, baseMatrix, bodyX, bodyY, flipX, flashColor, colorOverrides);
    } else {
      drawSpriteLayer(ctx, baseMatrix, bodyX, bodyY, flipX, flashColor, colorOverrides);
      drawOverlayPixels(ctx, pose.pixels, flipX, flashColor, colorOverrides);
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
    // Frame 0: forward horizontal cleave
    {
      dx: 1,
      dy: 0,
      pixels: buildBladeOverlay([
        [12, 10, 'b'],
        [13, 9, 'y'],
        [13, 10, 'y'],
        [13, 11, 'y'],
        [14, 9, 'w'],
        [14, 10, 'a'],
        [15, 9, 'w'],
        [15, 10, 'a'],
        [16, 9, 'w'],
        [16, 10, 'a'],
        [17, 9, 'w'],
        [17, 10, 'l'],
        [18, 9, 'w'],
        [18, 10, 'w'],
        [19, 9, 'y'],
      ]),
    },
    // Frame 1: low diagonal follow-through
    {
      dx: 1,
      dy: 1,
      pixels: buildBladeOverlay([
        [12, 11, 'b'],
        [13, 11, 'y'],
        [13, 12, 'y'],
        [14, 12, 'w'],
        [14, 13, 'a'],
        [15, 13, 'w'],
        [15, 14, 'a'],
        [16, 14, 'w'],
        [16, 15, 'l'],
        [17, 15, 'w'],
        [18, 16, 'w'],
        [19, 16, 'y'],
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

const ARCHER_ATTACK_POSES: Record<'down' | 'up' | 'side', [AttackPoseDef, AttackPoseDef]> = {
  down: [
    // Frame 0: bow drawn downward with nocked white arrow
    {
      dx: 0,
      dy: 0,
      pixels: [
        ...buildBladeOverlay([
          [6, 15, 'b'],
          [7, 16, 'n'],
          [8, 17, 'n'],
          [9, 17, 'n'],
          [10, 17, 'n'],
          [11, 17, 'n'],
          [12, 16, 'n'],
          [13, 15, 'b'],
        ]),
        // Taut string
        [7, 14, 'w'],
        [8, 13, 'w'],
        [11, 13, 'w'],
        [12, 14, 'w'],
        // Nocked arrow pointing down
        [9, 13, 'w'],
        [9, 14, 'n'],
        [9, 15, 'n'],
        [9, 16, 'n'],
        [9, 17, 'a'],
        [9, 18, 'w'],
        [9, 19, 'a'],
      ],
    },
    // Frame 1: bow released, flat quivering string
    {
      dx: 0,
      dy: -1,
      pixels: [
        ...buildBladeOverlay([
          [6, 15, 'b'],
          [7, 16, 'n'],
          [8, 17, 'n'],
          [9, 17, 'n'],
          [10, 17, 'n'],
          [11, 17, 'n'],
          [12, 16, 'n'],
          [13, 15, 'b'],
        ]),
        [7, 15, 'w'],
        [8, 15, 'w'],
        [9, 15, 'w'],
        [10, 15, 'w'],
        [11, 15, 'w'],
        [12, 15, 'w'],
        [9, 19, 'w'],
      ],
    },
  ],
  up: [
    // Frame 0: bow drawn upward with nocked arrow
    {
      dx: 0,
      dy: 0,
      pixels: [
        ...buildBladeOverlay([
          [6, 4, 'b'],
          [7, 3, 'n'],
          [8, 2, 'n'],
          [9, 2, 'n'],
          [10, 2, 'n'],
          [11, 2, 'n'],
          [12, 3, 'n'],
          [13, 4, 'b'],
        ]),
        [9, 0, 'a'],
        [9, 1, 'w'],
        [9, 2, 'a'],
        [9, 3, 'n'],
        [9, 4, 'n'],
        [9, 5, 'w'],
      ],
    },
    // Frame 1: bow released upward
    {
      dx: 0,
      dy: 1,
      pixels: [
        ...buildBladeOverlay([
          [6, 4, 'b'],
          [7, 3, 'n'],
          [8, 2, 'n'],
          [9, 2, 'n'],
          [10, 2, 'n'],
          [11, 2, 'n'],
          [12, 3, 'n'],
          [13, 4, 'b'],
        ]),
        [7, 4, 'w'],
        [8, 4, 'w'],
        [9, 4, 'w'],
        [10, 4, 'w'],
        [11, 4, 'w'],
        [12, 4, 'w'],
        [9, 0, 'w'],
      ],
    },
  ],
  side: [
    // Frame 0: full side draw with taut string & nocked arrow
    {
      dx: 0,
      dy: 0,
      pixels: [
        ...buildBladeOverlay([
          [15, 5, 'b'],
          [16, 6, 'n'],
          [17, 7, 'n'],
          [17, 8, 'n'],
          [17, 9, 'n'],
          [17, 10, 'n'],
          [17, 11, 'n'],
          [16, 12, 'n'],
          [15, 13, 'b'],
        ]),
        // Pulled bowstring
        [14, 6, 'w'],
        [13, 7, 'w'],
        [12, 8, 'w'],
        [12, 10, 'w'],
        [13, 11, 'w'],
        [14, 12, 'w'],
        // Nocked arrow pointing right
        [12, 9, 'w'],
        [13, 9, 'n'],
        [14, 9, 'n'],
        [15, 9, 'n'],
        [16, 9, 'n'],
        [17, 9, 'a'],
        [18, 9, 'w'],
        [19, 9, 'a'],
      ],
    },
    // Frame 1: released bowstring with twang glint
    {
      dx: -1,
      dy: 0,
      pixels: [
        ...buildBladeOverlay([
          [15, 5, 'b'],
          [16, 6, 'n'],
          [17, 7, 'n'],
          [17, 8, 'n'],
          [17, 9, 'n'],
          [17, 10, 'n'],
          [17, 11, 'n'],
          [16, 12, 'n'],
          [15, 13, 'b'],
        ]),
        // Rebounded straight string
        [15, 6, 'w'],
        [15, 7, 'w'],
        [15, 8, 'w'],
        [15, 9, 'w'],
        [15, 10, 'w'],
        [15, 11, 'w'],
        [15, 12, 'w'],
        // Release spark
        [19, 8, 'w'],
        [19, 10, 'w'],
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
  return {
    attackDown: [
      buildAttackVariant(downBase, poses.down[0], false, ov),
      buildAttackVariant(downBase, poses.down[1], false, ov),
    ],
    attackUp: [
      buildAttackVariant(upBase, poses.up[0], false, ov, upUnderlay),
      buildAttackVariant(upBase, poses.up[1], false, ov, upUnderlay),
    ],
    attackSide: [
      buildAttackVariant(sideBase, poses.side[0], false, ov),
      buildAttackVariant(sideBase, poses.side[1], false, ov),
    ],
    attackSideFlip: [
      buildAttackVariant(sideBase, poses.side[0], true, ov),
      buildAttackVariant(sideBase, poses.side[1], true, ov),
    ],
  };
}

const SLOT_CAPE_OVERRIDES: Array<Record<string, string> | undefined> = [
  undefined, // P1: Crimson / class default
  { r: '#2889a8', o: '#38b6d6' }, // P2: Arcane Cyan
  { r: '#2c8c4f', o: '#6de058' }, // P3: Emerald
  { r: '#673194', o: '#a86ee0' }, // P4: Shadow Violet
];

const CLASS_DEFAULT_OVERRIDES: Record<ClassId, Record<string, string> | undefined> = {
  knight: undefined, // Crimson cape
  rogue: { r: '#2e223d', o: '#6de058' }, // Shadow cloak + emerald trim
  mage: { r: '#286694', o: '#38b6d6' }, // Arcane sapphire robe + cyan trim
  archer: { r: '#2c8c4f', o: '#6de058' }, // Ranger green hood + lime trim
};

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
  };
}

export function getHeroSpritesForClassAndSlot(classId: ClassId, slot: number): HeroSpriteSet {
  const idx = ((slot % 4) + 4) % 4;
  const key = `${classId}:${idx}`;
  if (cachedHeroSets[key]) return cachedHeroSets[key]!;

  if (classId === 'knight' && idx === 0) {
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
    };
    cachedHeroSets[key] = set;
    return set;
  }

  const ov = idx === 0 ? CLASS_DEFAULT_OVERRIDES[classId] : SLOT_CAPE_OVERRIDES[idx];
  const set = buildClassHeroSet(classId, ov);
  cachedHeroSets[key] = set;
  return set;
}

export function getHeroSpritesForSlot(slot: number): HeroSpriteSet {
  return getHeroSpritesForClassAndSlot('knight', slot);
}
