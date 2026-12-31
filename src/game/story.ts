/**
 * Centralized pure Story & Dialogue definitions and selectors for Ember Crypt.
 * Zero DOM or Web Audio dependencies so solo, local co-op, UI modals, and
 * node:test unit tests all share the exact same verbatim script and priority rules.
 */

import type { BiomeId, BossKind, ClassId, CurseId, EnemyKind } from './rules';

export type DialogueVoice = 'narrator' | 'hero' | 'boss' | 'merchant' | 'shrine' | 'biome';

export type StoryBannerKind =
  | 'class'
  | 'biome'
  | 'boss_mid'
  | 'boss_defeat'
  | 'shrine_whisper'
  | 'shrine_accept'
  | 'hero_defeat'
  | 'hero_downed';

export type StoryAnchorKind = 'merchant' | 'hero' | 'boss' | 'shrine' | 'biome';

export interface StoryAnchorTarget {
  kind: StoryAnchorKind;
  entityId?: number;
  playerId?: string;
  fallbackX: number;
  fallbackY: number;
  headOffsetY?: number;
}

export interface StoryBannerSnapshot {
  id: number;
  kind: StoryBannerKind;
  voice: DialogueVoice;
  speaker: string;
  text: string;
  accent: string;
  remainingSec: number;
  durationSec: number;
  anchor?: StoryAnchorTarget;
}

export interface BossIntroSnapshot {
  id: number;
  bossKind: BossKind;
  name: string;
  text: string;
  accent: string;
  remainingSec: number;
  durationSec: number;
  anchor?: StoryAnchorTarget;
}

export interface MerchantBubbleSnapshot {
  seq: number;
  text: string;
  accent: string;
  anchor?: StoryAnchorTarget;
}

export interface IntroPanelDef {
  id: 'vaults' | 'split' | 'descent' | 'awakening';
  label: string;
  lines: readonly [string, string];
  accent: string;
}

export const BOSS_INTRO_PAUSE_SECONDS = 1.9;
export const SHRINE_WHISPER_RADIUS = 56;
export const TOTAL_UNIQUE_BOSSES = 5;
export const MERCHANT_NPC_X = 160;
export const MERCHANT_NPC_Y = 53;

export interface BubbleLayoutInput {
  anchorX: number;
  anchorY: number;
  bubbleW: number;
  bubbleH: number;
  containerW: number;
  containerH: number;
  safePadX?: number;
  safeTop?: number;
  safeBottom?: number;
  gap?: number;
  tailEdgePad?: number;
  allowVerticalOverflow?: boolean;
  /** Starts the bubble at the anchor and runs right, for a speaker with no room above the head. */
  beside?: boolean;
}

export interface BubbleLayoutResult {
  left: number;
  top: number;
  placement: 'above' | 'below';
  tailX: number;
}

/**
 * Pure speech-bubble placement math.
 * Centers the bubble above the speaker, flips below when near the top edge,
 * clamps horizontally inside the container, and slides the tail so it stays
 * aimed at the speaker without overflowing the bubble corners.
 */
export function clampBubbleLayout(input: BubbleLayoutInput): BubbleLayoutResult {
  const safePadX = input.safePadX ?? 8;
  const safeTop = input.safeTop ?? 8;
  const safeBottom = input.safeBottom ?? 8;
  const gap = input.gap ?? 10;
  const tailEdgePad = input.tailEdgePad ?? 18;
  const maxLeft = Math.max(safePadX, input.containerW - input.bubbleW - safePadX);
  const rawLeft = input.anchorX - (input.beside ? tailEdgePad : input.bubbleW / 2);
  const left = Math.max(safePadX, Math.min(maxLeft, rawLeft));

  const topAbove = input.anchorY - gap - input.bubbleH;
  const topBelow = input.anchorY + gap;

  let placement: 'above' | 'below' = 'above';
  let top = topAbove;

  if (input.beside) {
    top = input.allowVerticalOverflow ? topAbove : Math.max(safeTop, topAbove);
  } else if (!input.allowVerticalOverflow && topAbove < safeTop) {
    const fitsBelow = topBelow + input.bubbleH <= input.containerH - safeBottom;
    if (fitsBelow || input.containerH - input.anchorY > input.anchorY) {
      placement = 'below';
      top = topBelow;
    } else {
      placement = 'above';
      top = safeTop;
    }
  }

  if (!input.allowVerticalOverflow) {
    const maxTop = Math.max(safeTop, input.containerH - input.bubbleH - safeBottom);
    top = Math.max(safeTop, Math.min(maxTop, top));
  }

  const maxTailX = Math.max(tailEdgePad, input.bubbleW - tailEdgePad);
  const tailX = Math.max(tailEdgePad, Math.min(maxTailX, input.anchorX - left));

  return {
    left: Math.round(left),
    top: Math.round(top),
    placement,
    tailX: Math.round(tailX),
  };
}

export const INTRO_PANELS: readonly IntroPanelDef[] = [
  {
    id: 'vaults',
    label: 'I · THE SEALED THRONE',
    lines: [
      'One sacred flame beneath the stone,',
      'Four sealed-up vaults to guard the throne.',
    ],
    accent: '#f7cf4f',
  },
  {
    id: 'split',
    label: 'II · THE SPLIT EMBER',
    lines: [
      'The Ember split; the wards grew cold,',
      'Five wardens keep the flame of old.',
    ],
    accent: '#38b6d6',
  },
  {
    id: 'descent',
    label: 'III · THE DESCENT',
    lines: [
      'Step down the stairs, ignite the pyre—',
      'Outlive the dead, or feed the fire.',
    ],
    accent: '#e86a24',
  },
];

/** Shown once, when the fifth stone is won. Kept out of the opening so it stays a surprise. */
export const AWAKENING_PANEL: IntroPanelDef = {
  id: 'awakening',
  label: 'IV · THE FIFTH STONE',
  lines: ['Five shards returned, the flame made whole,', 'And something woke that wants it all.'],
  accent: '#ff7b3b',
};

export type WardenKind = Exclude<BossKind, 'ember_tyrant'>;

/** The Ember split into five stones, one per warden, in the order of the intro picture. */
export const EMBER_STONES: readonly { warden: WardenKind; name: string; color: string }[] = [
  { warden: 'crypt_knight', name: 'RED STONE', color: '#e5364b' },
  { warden: 'magma_golem', name: 'ORANGE STONE', color: '#f5812a' },
  { warden: 'bone_lich', name: 'PURPLE STONE', color: '#b45be6' },
  { warden: 'frost_warden', name: 'BLUE STONE', color: '#58c8ec' },
  { warden: 'briar_sovereign', name: 'GREEN STONE', color: '#6de058' },
];

export interface ClassStoryDef {
  opening: string;
  victory: string;
  defeat: string;
  downed: string;
}

export const CLASS_STORY: Record<ClassId, ClassStoryDef> = {
  knight: {
    opening: 'First through the door. Last to fall.',
    victory: 'The dark yields to those who stand.',
    defeat: 'Well... someone had to test that.',
    downed: 'Still breathing. Little help?',
  },
  rogue: {
    opening: "Locked vaults just mean nobody robbed 'em yet.",
    victory: "Best payday I've ever bled for.",
    defeat: 'Tell the merchant not to touch my loot.',
    downed: "Don't touch my coins. Pick me up!",
  },
  archer: {
    opening: 'Watch the angles. Keep breathing.',
    victory: 'One hunt ended. The trail goes deeper.',
    defeat: 'Missed a shot. Guess it counted.',
    downed: 'Bad luck. Could use a hand.',
  },
  mage: {
    opening: 'Horrid ventilation down here. And dreadful lighting.',
    victory: 'Finally. A room without something dripping on me.',
    defeat: 'And now the floor is terribly cold, too.',
    downed: 'Do hurry. This stone is ruining my robe.',
  },
};

export interface BossStoryDef {
  intro: string;
  halfHp: string;
  defeat: string;
  lore: string;
}

/** Each warden's last words hint at the Tyrant they were keeping in. */
export const BOSS_STORY: Record<BossKind, BossStoryDef> = {
  crypt_knight: {
    intro: 'Kneel, trespasser. My lance remembers how to kill.',
    halfHp: "You've cracked the steel—now face the storm.",
    defeat: 'Finally... but who will hold the door?',
    lore: 'The last captain buried in full plate, still charging at shadows that knock on his tomb.',
  },
  magma_golem: {
    intro: 'ASHES TO ASHES. FLAME TO THE FORGE.',
    halfHp: 'CRACK THE CRUST—DROWN IN CINDER.',
    defeat: 'THE LOCK... IS BROKEN...',
    lore: 'Forged to hold the broken furnace together; anything living looks like ore to be melted down.',
  },
  bone_lich: {
    intro: 'Every fallen hero becomes my finest guard.',
    halfHp: 'Rise, my choir—lend them a bone!',
    defeat: 'Fool... my choir kept him asleep...',
    lore: "An old scholar who stole a spark to outlast death, and now collects every trespasser's skeleton.",
  },
  frost_warden: {
    intro: 'No spark escapes the silence.',
    halfHp: 'Stand still. It hurts less when you freeze.',
    defeat: 'A thaw... he will feel it too.',
    lore: 'Sealed the western ossuary in endless winter so the broken Ember could never burn out of control.',
  },
  briar_sovereign: {
    intro: 'The stone forgets. The roots remember.',
    halfHp: 'Bleed into the soil. Feed the bloom.',
    defeat: 'My roots... held his door shut.',
    lore: 'A crowned seed woken by a fallen Ember shard, turning the ruined halls into a living cage.',
  },
  ember_tyrant: {
    intro: 'You lit the shards. I only had to wait.',
    halfHp: 'Every warden you broke was a lock on MY door!',
    defeat: 'The flame... was never... mine...',
    lore: 'The first king to touch the Ember. The five wardens were never guarding it from thieves. They were guarding it from him.',
  },
};

export const MERCHANT_NAME = 'EMBER MERCHANT';
export const MERCHANT_ACCENT = '#f7cf4f';

export const MERCHANT_GREETINGS = {
  firstVisit: "Past the slimes already? Warm coins buy cold steel—spend 'em fast.",
  earlyRuns: "Back again? Either you're brave or terrible at dying.",
  veteran: 'The crypt knows your boots now. Mind if I raise the rent?',
  afterFirstWin: "You actually lit a shard. Didn't think I'd see the day—figuratively.",
  allBossesSlain: "Five wardens down. Pretty sure I'm the only thing keeping this place furnished.",
  coopSquad: 'Always nice to see friends die together. Wait—I meant buy together.',
  beforeBoss: 'Big door ahead. Buy something shiny—I hate losing repeat customers.',
} as const;

export const MERCHANT_PURCHASE_QUIPS: readonly string[] = [
  'Pleasure. Try not to drop it in the lava.',
  'Sold! No refunds if a skeleton takes it back.',
  'Sharp choice. Literally.',
  "Good buy. Keep the receipt—oh wait, there isn't one.",
];

export const MERCHANT_BROKE_QUIPS: readonly string[] = [
  'Empty pockets, heavy swing. Go rattle some bones first.',
  'I take gold, not dramatic sighs.',
  'Come back when your coin purse stops echoing.',
];

export const MERCHANT_RESTOCK_QUIPS: readonly string[] = [
  "Fresh junk from the back room. Don't ask whose.",
  'New stock, same questionable warranties.',
];

export const MERCHANT_TRUE_ENDING_NOD =
  "Guess the light's back on. Funny... I almost miss the dark.";

export interface ShrineStoryDef {
  whisper: string;
  accept: string;
  lore: string;
}

export const SHRINE_STORY: Record<CurseId, ShrineStoryDef> = {
  blood_pact: {
    whisper: 'Trade a heartbeat for sharper ruin?',
    accept: 'The blade drinks deep. Keep breathing.',
    lore: 'A crimson altar that remembers every oath signed in pain—and never returns what it takes.',
  },
  ember_tithe: {
    whisper: 'Faster hands, hotter steel—but the dark runs with you.',
    accept: 'Let the fire hurry us both.',
    lore: 'Stolen furnace ash that quickens any pulse near it, friend or monster alike.',
  },
  gilded_gamble: {
    whisper: 'Double the gold. Double the teeth waiting for it.',
    accept: 'The crypt loves a greedy hero.',
    lore: "A cracked golden scale left by the Merchant's predecessors. It always pays—and always sends company.",
  },
  hollow_heart: {
    whisper: 'I will mend you after every fight. Ask nobody else.',
    accept: 'No other hand will heal you now.',
    lore: 'A stone heart with a hole through it. It beats once when a room falls silent, and never in between.',
  },
  heavy_hand: {
    whisper: 'Longer arms for slower feet?',
    accept: 'Feel the weight. So will they.',
    lore: 'An iron gauntlet too large for any living hand. Whoever wears it strikes far and walks like the dead.',
  },
  bound_fury: {
    whisper: 'Stand still a little longer, and your anger will answer sooner.',
    accept: 'The rage is yours. The running was mine.',
    lore: 'A chain around a burning lump of coal. It grows hotter the less its owner can flee.',
  },
  open_wound: {
    whisper: 'Leave the wound open. Pain points at weak spots.',
    accept: 'You bleed. You see. Strike.',
    lore: 'A knife that never cleans itself. It teaches where to cut by cutting its owner first.',
  },
  scholars_debt: {
    whisper: 'Learn now. Pay the Merchant later. Pay a lot.',
    accept: 'Every page has its price.',
    lore: 'A book written in borrowed ink. The Merchant holds the bill and has never forgotten a name.',
  },
};

export const BIOME_BANNERS: Record<BiomeId, string> = {
  crypt: 'Cold stone. Fresh ash.',
  magma: 'The floor remembers fire.',
  moss: 'Something breathes beneath the ivy.',
  frost: 'Keep moving before your breath freezes.',
};

export const STANDARD_VICTORY_LINE =
  'A shard burns again. The crypt shudders, waking deeper vaults below.';

/** Shown after a win over a warden, to point the way to the Ember Tyrant. */
export const THRONE_LOCKED_HINT = 'Five stones, five locks. Something waits behind the last one.';
export const THRONE_OPEN_HINT = 'The last stone is lit. Go on: the throne door is open.';

export const TYRANT_VICTORY_LINE =
  'The throne is ash. For the first time in an age, the Ember burns for no one.';

export const TRUE_ENDING_LINES: readonly [string, string, string, string] = [
  'Five wardens sleep, the flame burns bright,',
  'No shadowed vault can hide its light.',
  'The Ember wakes, restored and whole—',
  'To test the next unbroken soul.',
];

export const ENEMY_LORE: Record<Exclude<EnemyKind, 'boss'>, string> = {
  slime: 'Puddles of cellar soot that learned how to hold a grudge.',
  miniSlime: 'Proof that cutting a problem in half just makes two.',
  skeleton: 'Refused to drop a weapon, even after losing the bow.',
  bat: 'Drawn to torchlight and careless ankles in equal measure.',
  shieldbearer: 'Still marching guard for a king buried centuries ago.',
  volatile: 'Over-stoked lantern spirits with very short patience.',
  cinderToad: 'Swallows embers whole and is generous with the leftovers.',
  tombShade: 'Never found the door out, so it stopped using doors.',
  sporecap: 'A kind healer, provided you are already a monster.',
  mirrorShade: 'It knows every move you will make. It has made them all already.',
  rimeRam: 'Has lost every argument with a wall and remembers none of them.',
  gravebinder: 'Buried here twice. Took notes both times.',
  cryptColossus: 'The builders ran out of walls, so they taught one to walk.',
  lanternWisp: 'It only wants to show you the way out, all at once.',
};

export interface MerchantGreetingContext {
  nextWaveIsBoss: boolean;
  playerCount: number;
  defeatedBossCount: number;
  victories: number;
  totalKills: number;
  hasMetMerchant: boolean;
}

/**
 * Picks the Ember Merchant's greeting line using strict priority ordering:
 * 1. Upcoming boss wave
 * 2. Co-op squad (2+ players)
 * 3. All 5 unique bosses slain
 * 4. After first win
 * 5. Veteran (100+ total kills)
 * 6. First visit ever
 * 7. Early runs fallback
 */
export function pickMerchantGreeting(ctx: MerchantGreetingContext): string {
  if (ctx.nextWaveIsBoss) {
    return MERCHANT_GREETINGS.beforeBoss;
  }
  if (ctx.playerCount > 1) {
    return MERCHANT_GREETINGS.coopSquad;
  }
  if (ctx.defeatedBossCount >= TOTAL_UNIQUE_BOSSES) {
    return MERCHANT_GREETINGS.allBossesSlain;
  }
  if (ctx.victories > 0) {
    return MERCHANT_GREETINGS.afterFirstWin;
  }
  if (ctx.totalKills >= 100) {
    return MERCHANT_GREETINGS.veteran;
  }
  if (!ctx.hasMetMerchant) {
    return MERCHANT_GREETINGS.firstVisit;
  }
  return MERCHANT_GREETINGS.earlyRuns;
}

/** Different wardens beaten. The Ember Tyrant is not one of them. */
export function countWardensSlain(defeatedBosses: readonly BossKind[] | undefined): number {
  return new Set((defeatedBosses ?? []).filter((b) => b !== 'ember_tyrant')).size;
}

export function isTrueEndingUnlocked(defeatedBosses: readonly BossKind[] | undefined): boolean {
  return countWardensSlain(defeatedBosses) >= TOTAL_UNIQUE_BOSSES;
}

export function nextRotatingQuip(
  pool: readonly string[],
  lastIndex: number
): { text: string; index: number } {
  if (pool.length === 0) return { text: '', index: -1 };
  const index = lastIndex < 0 ? 0 : (lastIndex + 1) % pool.length;
  return { text: pool[index], index };
}
