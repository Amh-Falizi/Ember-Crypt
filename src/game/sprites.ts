import { PALETTE } from './palette';
import { PowerUpId } from './rules';

export interface SpriteVariant {
  canvas: HTMLCanvasElement;
  flash: HTMLCanvasElement;
  width: number;
  height: number;
}

export interface SpriteBank {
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

let cachedBank: SpriteBank | null = null;

export function getSpriteBank(): SpriteBank {
  if (cachedBank) return cachedBank;

  cachedBank = {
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
