import {
  formatKeyCode,
  formatPadButton,
  formatSoloMoveKeys,
  KeyBindings,
  PadBindings,
} from './localInput';

// ============================================================
// FIRST-RUN GUIDE: one short hint at a time, each shown once
// ============================================================

export type GuideStepId = 'move' | 'attack' | 'dash' | 'special' | 'pedestal' | 'curse' | 'door';
export type GuideInput = 'keys' | 'touch' | 'pad';

export const GUIDE_STEPS: readonly GuideStepId[] = [
  'move',
  'attack',
  'dash',
  'special',
  'pedestal',
  'curse',
  'door',
];

/** Even a hint the player already followed stays up long enough to read. */
const MIN_SECONDS = 1.6;
/** Then it goes away by itself, followed or not. */
const MAX_SECONDS: Record<GuideStepId, number> = {
  move: 12,
  attack: 12,
  dash: 12,
  special: 12,
  pedestal: 7,
  curse: 7,
  door: 12,
};

/** What is going on right now, as far as the guide cares. */
export interface GuideScene {
  /** Solo only: in co-op every player has different controls. */
  teachControls: boolean;
  doorsOpen: boolean;
  /** Something is for sale. */
  hasPedestal: boolean;
  hasCurse: boolean;
  moved: boolean;
  attacked: boolean;
  dashed: boolean;
  /** The meter is full right now. */
  specialReady: boolean;
  bought: boolean;
}

export class Guide {
  public step: GuideStepId | null = null;
  private shownFor = 0;
  /** Things the player has already done without being told. */
  private known = new Set<GuideStepId>();

  constructor(private seen: GuideStepId[]) {}

  /** Moves the guide along. Returns true when `seen` grew and should be saved. */
  public tick(dt: number, scene: GuideScene): boolean {
    const before = this.seen.length;
    if (this.step === null) this.showNext(scene);

    if (scene.moved) this.known.add('move');
    if (scene.attacked) this.known.add('attack');
    if (scene.dashed) this.known.add('dash');
    if (scene.bought) this.known.add('pedestal');

    if (this.step !== null) {
      this.shownFor += dt;
      const read = this.shownFor >= MIN_SECONDS;
      const fits = this.fits(this.step, scene);
      if (
        (read && (!fits || this.known.has(this.step))) ||
        this.shownFor >= MAX_SECONDS[this.step]
      ) {
        this.seen.push(this.step);
        this.step = null;
      } else if (!fits) {
        // Gone before it could be read: show it again another time
        this.step = null;
      }
    }
    return this.seen.length !== before;
  }

  private showNext(scene: GuideScene): void {
    for (const id of GUIDE_STEPS) {
      if (this.seen.includes(id) || !this.fits(id, scene)) continue;
      if (this.known.has(id)) {
        this.seen.push(id);
        continue;
      }
      this.step = id;
      this.shownFor = 0;
      return;
    }
  }

  private fits(id: GuideStepId, scene: GuideScene): boolean {
    if (id === 'pedestal') return scene.doorsOpen && scene.hasPedestal;
    if (id === 'curse') return scene.doorsOpen && scene.hasCurse;
    if (id === 'door') return scene.doorsOpen;
    if (id === 'special') return scene.teachControls && !scene.doorsOpen && scene.specialReady;
    return scene.teachControls && !scene.doorsOpen;
  }
}

export function sanitizeGuideSeen(raw: unknown, hasPlayedBefore: boolean): GuideStepId[] {
  // Saves from before the guide existed belong to people who know the game
  if (!Array.isArray(raw)) return hasPlayedBefore ? [...GUIDE_STEPS] : [];
  return GUIDE_STEPS.filter((id) => raw.includes(id));
}

export function getGuideText(
  step: GuideStepId,
  input: GuideInput,
  pad: Pick<PadBindings, 'attack' | 'dash' | 'special'>,
  keys: KeyBindings
): string {
  switch (step) {
    case 'move': {
      if (input === 'touch') return 'Use the arrow buttons to move';
      if (input === 'pad') return 'Left stick to move';
      const move = formatSoloMoveKeys(keys);
      return move === 'ARROWS' ? 'Arrow keys to move' : `${move} or arrow keys to move`;
    }
    case 'attack':
      if (input === 'touch') return 'Tap A, or hold it, to attack';
      return `${input === 'pad' ? formatPadButton(pad.attack) : formatKeyCode(keys.attack)} to attack`;
    case 'dash': {
      const tail = 'to dash. Nothing can hurt you during a dash';
      if (input === 'touch') return `Tap B ${tail}`;
      return `${input === 'pad' ? formatPadButton(pad.dash) : formatKeyCode(keys.dash)} ${tail}`;
    }
    case 'special': {
      const tail = 'to use your special move. Fighting charges it again';
      if (input === 'touch') return `Tap SPECIAL ${tail}`;
      return `${input === 'pad' ? formatPadButton(pad.special) : formatKeyCode(keys.special)} ${tail}`;
    }
    case 'pedestal':
      return 'Stand on a pedestal to take what it holds. The price is in gold';
    case 'curse':
      return 'A curse gives a gift and a drawback for the whole run. Stay off it to refuse';
    case 'door':
      return 'Room clear! Walk through a door to go deeper';
  }
}
