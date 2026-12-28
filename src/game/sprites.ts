import { PALETTE } from './palette';
import { BiomeFoeKind, DeepFoeKind, PowerUpId } from './rules';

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
