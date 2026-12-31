import { sanitizeWeapon, WeaponId } from './weapons';
import { ClassId, sanitizeClassId } from './rules';

export type LocalDeviceId = 'kb1' | 'kb2' | 'pad0' | 'pad1' | 'pad2' | 'pad3';
export type LocalAction = 'up' | 'down' | 'left' | 'right' | 'attack' | 'dash' | 'aim' | 'special';

export const LOCAL_ACTIONS: readonly LocalAction[] = [
  'up',
  'down',
  'left',
  'right',
  'attack',
  'dash',
  'aim',
  'special',
];

export interface KeyBindings {
  up: string;
  down: string;
  left: string;
  right: string;
  attack: string;
  dash: string;
  aim: string;
  special: string;
}

export interface PadBindings {
  attack: number;
  dash: number;
  aim: number;
  special: number;
  pause: number;
  up: number;
  down: number;
  left: number;
  right: number;
}

export interface LocalControlSettings {
  /** Playing alone. The spare keys below keep working next to these. */
  solo: KeyBindings;
  kb1: KeyBindings;
  kb2: KeyBindings;
  pad: Record<'pad0' | 'pad1' | 'pad2' | 'pad3', PadBindings>;
}

export interface LocalRosterSlot {
  slot: number;
  enabled: boolean;
  name: string;
  classId: ClassId;
  /** Left out for the hero's first weapon. */
  weapon?: WeaponId;
  deviceId: LocalDeviceId | 'off';
}

export interface LocalPlayerInputFrame {
  dx: number;
  dy: number;
  slash: boolean;
  dash: boolean;
  special: boolean;
  aimLock: boolean;
}

export interface LocalMenuInputFrame {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  confirm: boolean;
  cancel: boolean;
}

export interface ConnectedPadInfo {
  index: number;
  deviceId: 'pad0' | 'pad1' | 'pad2' | 'pad3';
  id: string;
  label: string;
}

export interface BindingConflict {
  deviceId: 'kb1' | 'kb2';
  action: LocalAction;
  code: string;
  otherDeviceId: 'kb1' | 'kb2';
  otherAction: LocalAction;
}

export const DEFAULT_SOLO_BINDINGS: KeyBindings = {
  up: 'KeyW',
  down: 'KeyS',
  left: 'KeyA',
  right: 'KeyD',
  attack: 'Space',
  dash: 'ShiftLeft',
  aim: 'KeyC',
  special: 'KeyV',
};

const SOLO_SPARE_KEYS: Record<LocalAction, readonly string[]> = {
  up: ['ArrowUp'],
  down: ['ArrowDown'],
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
  attack: ['KeyZ', 'KeyJ'],
  dash: ['ShiftRight', 'KeyX', 'KeyK'],
  aim: ['KeyL'],
  special: ['KeyE', 'KeyI'],
};

/** Keys a solo action cannot use: Escape pauses, the others belong to the browser. */
export function canBindSoloKey(code: string): boolean {
  return code !== '' && !/^(Escape|Control|Alt|Meta|F\d+$)/.test(code);
}

/** The action a player chose this key for. */
export function getChosenSoloAction(code: string, keys: KeyBindings): LocalAction | null {
  return LOCAL_ACTIONS.find((action) => keys[action] === code) ?? null;
}

export function getSoloAction(code: string, keys: KeyBindings): LocalAction | null {
  return (
    getChosenSoloAction(code, keys) ??
    LOCAL_ACTIONS.find((action) => SOLO_SPARE_KEYS[action].includes(code)) ??
    null
  );
}

/** Sets one key. If another action had it, the two swap, so no action is left without one. */
export function bindSoloKey(keys: KeyBindings, action: LocalAction, code: string): KeyBindings {
  const taken = getChosenSoloAction(code, keys);
  return { ...keys, ...(taken ? { [taken]: keys[action] } : {}), [action]: code };
}

export function formatSoloMoveKeys(keys: KeyBindings): string {
  const names = [keys.up, keys.left, keys.down, keys.right].map(formatKeyCode);
  if (names.join() === 'UP,LEFT,DOWN,RIGHT') return 'ARROWS';
  return names.join(names.every((n) => n.length === 1) ? '' : '/');
}

/** Every key that works for each action, for the help texts. */
export function getSoloKeyHelp(keys: KeyBindings): Record<'move' | 'attack' | 'dash' | 'aim' | 'special', string> {
  const list = (action: LocalAction) => {
    const codes = [keys[action], ...SOLO_SPARE_KEYS[action]].filter(
      (code, i, all) => all.indexOf(code) === i && getSoloAction(code, keys) === action
    );
    const names = codes.map(formatKeyCode);
    if (!names.includes('L-SHIFT') || !names.includes('R-SHIFT')) return names.join('/');
    return ['SHIFT', ...names.filter((n) => !n.endsWith('-SHIFT'))].join('/');
  };
  const move = formatSoloMoveKeys(keys);
  return {
    move: move === 'ARROWS' ? move : `${move}/ARROWS`,
    attack: list('attack'),
    dash: list('dash'),
    aim: list('aim'),
    special: list('special'),
  };
}

export const DEFAULT_KB1_BINDINGS: KeyBindings = {
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight',
  attack: 'KeyA',
  dash: 'KeyS',
  aim: 'KeyD',
  special: 'KeyF',
};

export const DEFAULT_KB2_BINDINGS: KeyBindings = {
  up: 'Numpad8',
  down: 'Numpad5',
  left: 'Numpad4',
  right: 'Numpad6',
  attack: 'KeyK',
  dash: 'KeyL',
  aim: 'KeyJ',
  special: 'KeyH',
};

export const DEFAULT_PAD_BINDINGS: PadBindings = {
  attack: 0, // A / Cross
  dash: 1, // B / Circle
  aim: 4, // LB / L1
  special: 3, // Y / Triangle
  pause: 9, // Start / Options
  up: 12, // D-pad Up
  down: 13, // D-pad Down
  left: 14, // D-pad Left
  right: 15, // D-pad Right
};

export function createDefaultLocalControlSettings(): LocalControlSettings {
  return {
    solo: { ...DEFAULT_SOLO_BINDINGS },
    kb1: { ...DEFAULT_KB1_BINDINGS },
    kb2: { ...DEFAULT_KB2_BINDINGS },
    pad: {
      pad0: { ...DEFAULT_PAD_BINDINGS },
      pad1: { ...DEFAULT_PAD_BINDINGS },
      pad2: { ...DEFAULT_PAD_BINDINGS },
      pad3: { ...DEFAULT_PAD_BINDINGS },
    },
  };
}

export function createDefaultLocalRoster(): LocalRosterSlot[] {
  return [
    { slot: 0, enabled: true, name: 'P1', classId: 'knight', deviceId: 'kb1' },
    { slot: 1, enabled: true, name: 'P2', classId: 'rogue', deviceId: 'kb2' },
    { slot: 2, enabled: false, name: 'P3', classId: 'archer', deviceId: 'pad0' },
    { slot: 3, enabled: false, name: 'P4', classId: 'mage', deviceId: 'pad1' },
  ];
}

const CONTROL_STORAGE_KEY = 'ember_crypt_local_controls_v1';
const ROSTER_STORAGE_KEY = 'ember_crypt_local_roster_v1';

const STICK_DEADZONE = 0.28;
const MENU_AXIS_THRESHOLD = 0.55;

function sanitizeKeyCode(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  return trimmed.length > 0 && trimmed.length <= 24 ? trimmed : fallback;
}

function sanitizePadButton(raw: unknown, fallback: number): number {
  if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < 0 || raw > 31) {
    return fallback;
  }
  return raw;
}

/** Buttons saved before the special move existed may already use its key: take a free one. */
function pickSpecialKey(raw: unknown, fallback: string, taken: readonly string[]): string {
  const spare = ['KeyV', 'KeyE', 'KeyF', 'KeyH', 'KeyG', 'KeyB', 'KeyT', 'KeyY', 'KeyU'];
  if (typeof raw === 'string' && raw.trim()) return sanitizeKeyCode(raw, fallback);
  return [fallback, ...spare].find((code) => !taken.includes(code)) ?? fallback;
}

function sanitizeKeyBindings(
  raw: unknown,
  fallback: KeyBindings,
  alsoTaken: readonly string[] = []
): KeyBindings {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const keys = {
    up: sanitizeKeyCode(obj.up, fallback.up),
    down: sanitizeKeyCode(obj.down, fallback.down),
    left: sanitizeKeyCode(obj.left, fallback.left),
    right: sanitizeKeyCode(obj.right, fallback.right),
    attack: sanitizeKeyCode(obj.attack, fallback.attack),
    dash: sanitizeKeyCode(obj.dash, fallback.dash),
    aim: sanitizeKeyCode(obj.aim, fallback.aim),
  };
  const taken = [...Object.values(keys), ...alsoTaken];
  return { ...keys, special: pickSpecialKey(obj.special, fallback.special, taken) };
}

function sanitizeSoloBindings(raw: unknown): KeyBindings {
  const keys = sanitizeKeyBindings(raw, DEFAULT_SOLO_BINDINGS);
  const codes = Object.values(keys);
  const usable = codes.every(canBindSoloKey) && new Set(codes).size === codes.length;
  return usable ? keys : { ...DEFAULT_SOLO_BINDINGS };
}

function sanitizePadBindings(raw: unknown): PadBindings {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const taken = Object.values(obj);
  const special = [DEFAULT_PAD_BINDINGS.special, 2, 5, 6, 7].find((b) => !taken.includes(b));
  return {
    special: sanitizePadButton(obj.special, special ?? DEFAULT_PAD_BINDINGS.special),
    attack: sanitizePadButton(obj.attack, DEFAULT_PAD_BINDINGS.attack),
    dash: sanitizePadButton(obj.dash, DEFAULT_PAD_BINDINGS.dash),
    aim: sanitizePadButton(obj.aim, DEFAULT_PAD_BINDINGS.aim),
    pause: sanitizePadButton(obj.pause, DEFAULT_PAD_BINDINGS.pause),
    up: sanitizePadButton(obj.up, DEFAULT_PAD_BINDINGS.up),
    down: sanitizePadButton(obj.down, DEFAULT_PAD_BINDINGS.down),
    left: sanitizePadButton(obj.left, DEFAULT_PAD_BINDINGS.left),
    right: sanitizePadButton(obj.right, DEFAULT_PAD_BINDINGS.right),
  };
}

export function loadLocalControlSettings(): LocalControlSettings {
  const defaults = createDefaultLocalControlSettings();
  if (typeof window === 'undefined' || !window.localStorage) return defaults;
  try {
    const raw = window.localStorage.getItem(CONTROL_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const codesOf = (saved: unknown) =>
      saved && typeof saved === 'object' ? Object.values(saved).map(String) : [];
    const kb1 = sanitizeKeyBindings(
      parsed.kb1,
      DEFAULT_KB1_BINDINGS,
      parsed.kb2 ? codesOf(parsed.kb2) : Object.values(DEFAULT_KB2_BINDINGS)
    );
    const kb2 = sanitizeKeyBindings(parsed.kb2, DEFAULT_KB2_BINDINGS, Object.values(kb1));
    const padObj = parsed.pad && typeof parsed.pad === 'object' ? (parsed.pad as Record<string, unknown>) : {};
    return {
      solo: sanitizeSoloBindings(parsed.solo),
      kb1,
      kb2,
      pad: {
        pad0: sanitizePadBindings(padObj.pad0),
        pad1: sanitizePadBindings(padObj.pad1),
        pad2: sanitizePadBindings(padObj.pad2),
        pad3: sanitizePadBindings(padObj.pad3),
      },
    };
  } catch {
    return defaults;
  }
}

export function saveLocalControlSettings(settings: LocalControlSettings): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(CONTROL_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

function sanitizeDeviceId(raw: unknown, fallback: LocalDeviceId | 'off'): LocalDeviceId | 'off' {
  if (
    raw === 'kb1' ||
    raw === 'kb2' ||
    raw === 'pad0' ||
    raw === 'pad1' ||
    raw === 'pad2' ||
    raw === 'pad3' ||
    raw === 'off'
  ) {
    return raw;
  }
  return fallback;
}

export function sanitizeLocalRoster(parsed: readonly unknown[]): LocalRosterSlot[] {
  return createDefaultLocalRoster().map((def, idx) => {
    const raw = parsed[idx];
    const item = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
    const cleanedName = typeof item.name === 'string'
      ? item.name.replace(/[^a-zA-Z0-9 _-]/g, '').trim().slice(0, 10).toUpperCase()
      : '';
    const deviceId = sanitizeDeviceId(item.deviceId, def.deviceId);
    return {
      slot: idx,
      enabled: typeof item.enabled === 'boolean' ? item.enabled && deviceId !== 'off' : def.enabled,
      name: cleanedName.length > 0 ? cleanedName : def.name,
      classId: sanitizeClassId(item.classId),
      ...(item.weapon ? { weapon: sanitizeWeapon(sanitizeClassId(item.classId), item.weapon) } : {}),
      deviceId,
    };
  });
}

export function loadLocalRoster(): LocalRosterSlot[] {
  const defaults = createDefaultLocalRoster();
  if (typeof window === 'undefined' || !window.localStorage) return defaults;
  try {
    const raw = window.localStorage.getItem(ROSTER_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return defaults;
    return sanitizeLocalRoster(parsed);
  } catch {
    return defaults;
  }
}

export function saveLocalRoster(roster: LocalRosterSlot[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(roster.slice(0, 4)));
  } catch {
    // Ignore storage errors
  }
}

/** What is printed on the keys, where the browser can tell: W is Z on a French keyboard. */
let keyLabels: ReadonlyMap<string, string> | null = null;

export async function loadKeyLabels(): Promise<void> {
  const { keyboard } = navigator as Navigator & {
    keyboard?: { getLayoutMap?: () => Promise<ReadonlyMap<string, string>> };
  };
  try {
    keyLabels = (await keyboard?.getLayoutMap?.()) ?? null;
  } catch {
    // Not allowed here: keep the US names
  }
}

export function formatKeyCode(code: string): string {
  if (!code) return '—';
  if (code.startsWith('Key')) {
    const label = keyLabels?.get(code) ?? '';
    return /^[a-z]$/i.test(label) ? label.toUpperCase() : code.slice(3);
  }
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) {
    const rest = code.slice(6);
    if (rest === 'Enter') return 'NUM ENT';
    if (rest === 'Add') return 'NUM +';
    if (rest === 'Subtract') return 'NUM -';
    if (rest === 'Multiply') return 'NUM *';
    if (rest === 'Divide') return 'NUM /';
    if (rest === 'Decimal') return 'NUM .';
    return `NUM ${rest}`;
  }
  switch (code) {
    case 'ArrowUp': return 'UP';
    case 'ArrowDown': return 'DOWN';
    case 'ArrowLeft': return 'LEFT';
    case 'ArrowRight': return 'RIGHT';
    case 'Space': return 'SPACE';
    case 'ShiftLeft': return 'L-SHIFT';
    case 'ShiftRight': return 'R-SHIFT';
    case 'ControlLeft': return 'L-CTRL';
    case 'ControlRight': return 'R-CTRL';
    case 'AltLeft': return 'L-ALT';
    case 'AltRight': return 'R-ALT';
    case 'Slash': return '/';
    case 'Backslash': return '\\';
    case 'Period': return '.';
    case 'Comma': return ',';
    case 'Semicolon': return ';';
    case 'Quote': return "'";
    case 'BracketLeft': return '[';
    case 'BracketRight': return ']';
    case 'Enter': return 'ENTER';
    case 'Tab': return 'TAB';
    default: return code.toUpperCase().slice(0, 8);
  }
}

export function formatPadButton(index: number): string {
  switch (index) {
    case 0: return 'A / X';
    case 1: return 'B / O';
    case 2: return 'X / SQ';
    case 3: return 'Y / TR';
    case 4: return 'LB / L1';
    case 5: return 'RB / R1';
    case 6: return 'LT / L2';
    case 7: return 'RT / R2';
    case 8: return 'SELECT';
    case 9: return 'START';
    case 10: return 'L3';
    case 11: return 'R3';
    case 12: return 'D-UP';
    case 13: return 'D-DOWN';
    case 14: return 'D-LEFT';
    case 15: return 'D-RIGHT';
    default: return `BTN ${index}`;
  }
}

export function findKeyboardConflicts(settings: LocalControlSettings): BindingConflict[] {
  const conflicts: BindingConflict[] = [];
  const entries: Array<{ deviceId: 'kb1' | 'kb2'; action: LocalAction; code: string }> = [];
  for (const dev of ['kb1', 'kb2'] as const) {
    for (const action of LOCAL_ACTIONS) {
      entries.push({ deviceId: dev, action, code: settings[dev][action] });
    }
  }
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      if (entries[i].code && entries[i].code === entries[j].code) {
        conflicts.push({
          deviceId: entries[i].deviceId,
          action: entries[i].action,
          code: entries[i].code,
          otherDeviceId: entries[j].deviceId,
          otherAction: entries[j].action,
        });
      }
    }
  }
  return conflicts;
}

export function getDeviceShortLabel(deviceId: LocalDeviceId | 'off'): string {
  switch (deviceId) {
    case 'kb1': return 'KB 1';
    case 'kb2': return 'KB 2';
    case 'pad0': return 'PAD 1';
    case 'pad1': return 'PAD 2';
    case 'pad2': return 'PAD 3';
    case 'pad3': return 'PAD 4';
    case 'off': return 'OFF';
  }
}

export function formatPadShortName(rawId: string, index: number): string {
  const lower = rawId.toLowerCase();
  if (lower.includes('xbox')) return `Xbox #${index + 1}`;
  if (lower.includes('dualsense') || lower.includes('dualshock') || lower.includes('sony')) {
    return `PS #${index + 1}`;
  }
  if (lower.includes('switch') || lower.includes('nintendo') || lower.includes('pro controller')) {
    return `Switch #${index + 1}`;
  }
  return `Pad #${index + 1}`;
}

export function isGamepadDevice(deviceId: LocalDeviceId | 'off'): deviceId is 'pad0' | 'pad1' | 'pad2' | 'pad3' {
  return deviceId === 'pad0' || deviceId === 'pad1' || deviceId === 'pad2' || deviceId === 'pad3';
}

export function padDeviceIndex(deviceId: 'pad0' | 'pad1' | 'pad2' | 'pad3'): number {
  return Number(deviceId.slice(3));
}

export function getActionSummary(deviceId: LocalDeviceId | 'off', settings: LocalControlSettings): string {
  if (deviceId === 'off') return 'Inactive';
  if (deviceId === 'kb1' || deviceId === 'kb2') {
    const b = settings[deviceId];
    return `${formatKeyCode(b.up)}/${formatKeyCode(b.down)}/${formatKeyCode(b.left)}/${formatKeyCode(b.right)} · ${formatKeyCode(b.attack)} ATK · ${formatKeyCode(b.dash)} DASH · ${formatKeyCode(b.aim)} AIM · ${formatKeyCode(b.special)} SPECIAL`;
  }
  const pb = settings.pad[deviceId];
  return `Stick/D-pad · ${formatPadButton(pb.attack)} ATK · ${formatPadButton(pb.dash)} DASH · ${formatPadButton(pb.aim)} AIM · ${formatPadButton(pb.special)} SPECIAL`;
}

export class LocalInputManager {
  private keysDown = new Set<string>();
  private keyJustPressed = new Set<string>();
  private prevPadButtons = new Map<number, boolean[]>();
  private prevPadMenuDir = new Map<number, { left: boolean; right: boolean; up: boolean; down: boolean }>();
  private settings: LocalControlSettings;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;
  private onBlurBound: () => void;
  private attached = false;
  private captureSuspended = false;

  constructor(settings: LocalControlSettings) {
    this.settings = settings;
    this.onKeyDownBound = (e) => {
      if (this.captureSuspended) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (!this.keysDown.has(e.code)) {
        this.keyJustPressed.add(e.code);
      }
      this.keysDown.add(e.code);
    };
    this.onKeyUpBound = (e) => {
      this.keysDown.delete(e.code);
    };
    this.onBlurBound = () => {
      this.clear();
    };
  }

  public attach(): void {
    if (this.attached || typeof window === 'undefined') return;
    this.attached = true;
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    window.addEventListener('blur', this.onBlurBound);
  }

  public detach(): void {
    if (!this.attached || typeof window === 'undefined') return;
    this.attached = false;
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    window.removeEventListener('blur', this.onBlurBound);
  }

  public setSettings(settings: LocalControlSettings): void {
    this.settings = settings;
  }

  public setCaptureSuspended(suspended: boolean): void {
    this.captureSuspended = suspended;
    if (suspended) this.clear();
  }

  public clear(): void {
    this.keysDown.clear();
    this.keyJustPressed.clear();
  }

  public getPadBindings(deviceId: ConnectedPadInfo['deviceId']): PadBindings {
    return this.settings.pad[deviceId];
  }

  public getConnectedPads(): ConnectedPadInfo[] {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return [];
    }
    const raw = navigator.getGamepads();
    const list: ConnectedPadInfo[] = [];
    for (let i = 0; i < Math.min(raw.length, 4); i++) {
      const gp = raw[i];
      if (!gp || !gp.connected) continue;
      list.push({
        index: i,
        deviceId: `pad${i}` as 'pad0' | 'pad1' | 'pad2' | 'pad3',
        id: gp.id,
        label: formatPadShortName(gp.id, i),
      });
    }
    return list;
  }

  private getGamepad(index: number): Gamepad | null {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return null;
    }
    const gp = navigator.getGamepads()[index];
    return gp && gp.connected ? gp : null;
  }

  private readPadButtonEdges(gp: Gamepad): boolean[] {
    const prev = this.prevPadButtons.get(gp.index) ?? [];
    const edges = gp.buttons.map((btn, idx) => Boolean(btn?.pressed) && !prev[idx]);
    return edges;
  }

  public sampleDevice(deviceId: LocalDeviceId): LocalPlayerInputFrame {
    if (deviceId === 'kb1' || deviceId === 'kb2') {
      const b = this.settings[deviceId];
      let dx = 0;
      let dy = 0;
      if (this.keysDown.has(b.left)) dx -= 1;
      if (this.keysDown.has(b.right)) dx += 1;
      if (this.keysDown.has(b.up)) dy -= 1;
      if (this.keysDown.has(b.down)) dy += 1;
      return {
        dx,
        dy,
        slash: this.keyJustPressed.has(b.attack),
        dash: this.keyJustPressed.has(b.dash),
        special: this.keyJustPressed.has(b.special),
        aimLock: this.keysDown.has(b.aim),
      };
    }

    const gp = this.getGamepad(padDeviceIndex(deviceId));
    if (!gp) return { dx: 0, dy: 0, slash: false, dash: false, special: false, aimLock: false };

    const pb = this.settings.pad[deviceId];
    const edges = this.readPadButtonEdges(gp);

    let dx = 0;
    let dy = 0;
    const ax = gp.axes[0] ?? 0;
    const ay = gp.axes[1] ?? 0;
    if (Math.hypot(ax, ay) > STICK_DEADZONE) {
      dx = ax;
      dy = ay;
    }
    if (gp.buttons[pb.left]?.pressed) dx -= 1;
    if (gp.buttons[pb.right]?.pressed) dx += 1;
    if (gp.buttons[pb.up]?.pressed) dy -= 1;
    if (gp.buttons[pb.down]?.pressed) dy += 1;
    dx = Math.max(-1, Math.min(1, dx));
    dy = Math.max(-1, Math.min(1, dy));

    // The spare buttons, unless the player gave them to the special move
    const altAttack = pb.attack === 0 && pb.special !== 2 && Boolean(edges[2]);
    const altDash = pb.dash === 1 && pb.special !== 5 && Boolean(edges[5]);
    return {
      dx,
      dy,
      slash: Boolean(edges[pb.attack]) || altAttack,
      dash: Boolean(edges[pb.dash]) || altDash,
      special: Boolean(edges[pb.special]),
      aimLock: Boolean(gp.buttons[pb.aim]?.pressed),
    };
  }

  public sampleMenuInput(deviceId: LocalDeviceId): LocalMenuInputFrame {
    if (deviceId === 'kb1' || deviceId === 'kb2') {
      const b = this.settings[deviceId];
      return {
        left: this.keyJustPressed.has(b.left),
        right: this.keyJustPressed.has(b.right),
        up: this.keyJustPressed.has(b.up),
        down: this.keyJustPressed.has(b.down),
        confirm: this.keyJustPressed.has(b.attack),
        cancel: this.keyJustPressed.has(b.dash),
      };
    }

    const idx = padDeviceIndex(deviceId);
    const gp = this.getGamepad(idx);
    if (!gp) {
      return { left: false, right: false, up: false, down: false, confirm: false, cancel: false };
    }
    const pb = this.settings.pad[deviceId];
    const edges = this.readPadButtonEdges(gp);
    const prevDir = this.prevPadMenuDir.get(idx) ?? { left: false, right: false, up: false, down: false };
    const ax = gp.axes[0] ?? 0;
    const ay = gp.axes[1] ?? 0;
    const nowLeft = ax < -MENU_AXIS_THRESHOLD || Boolean(gp.buttons[pb.left]?.pressed);
    const nowRight = ax > MENU_AXIS_THRESHOLD || Boolean(gp.buttons[pb.right]?.pressed);
    const nowUp = ay < -MENU_AXIS_THRESHOLD || Boolean(gp.buttons[pb.up]?.pressed);
    const nowDown = ay > MENU_AXIS_THRESHOLD || Boolean(gp.buttons[pb.down]?.pressed);

    const altConfirm = pb.attack === 0 && Boolean(edges[2]);
    const altCancel = pb.dash === 1 && Boolean(edges[5]);
    return {
      left: nowLeft && !prevDir.left,
      right: nowRight && !prevDir.right,
      up: nowUp && !prevDir.up,
      down: nowDown && !prevDir.down,
      confirm: Boolean(edges[pb.attack]) || altConfirm,
      cancel: Boolean(edges[pb.dash]) || altCancel,
    };
  }

  public didAnyPadPressPause(activeDevices: LocalDeviceId[]): boolean {
    for (const dev of activeDevices) {
      if (!isGamepadDevice(dev)) continue;
      const gp = this.getGamepad(padDeviceIndex(dev));
      if (!gp) continue;
      const pb = this.settings.pad[dev];
      const edges = this.readPadButtonEdges(gp);
      if (edges[pb.pause]) return true;
    }
    return false;
  }

  public detectAnyNewPadButtonPress(): 'pad0' | 'pad1' | 'pad2' | 'pad3' | null {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return null;
    }
    const pads = navigator.getGamepads();
    for (let i = 0; i < Math.min(pads.length, 4); i++) {
      const gp = pads[i];
      if (!gp || !gp.connected) continue;
      const edges = this.readPadButtonEdges(gp);
      if (edges.some(Boolean)) {
        return `pad${i}` as 'pad0' | 'pad1' | 'pad2' | 'pad3';
      }
    }
    return null;
  }

  public endFrame(): void {
    this.keyJustPressed.clear();
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return;
    }
    const pads = navigator.getGamepads();
    for (let i = 0; i < Math.min(pads.length, 4); i++) {
      const gp = pads[i];
      if (!gp || !gp.connected) {
        this.prevPadButtons.delete(i);
        this.prevPadMenuDir.delete(i);
        continue;
      }
      this.prevPadButtons.set(
        i,
        gp.buttons.map((b) => Boolean(b?.pressed))
      );
      const pb = this.settings.pad[`pad${i}` as 'pad0' | 'pad1' | 'pad2' | 'pad3'];
      const ax = gp.axes[0] ?? 0;
      const ay = gp.axes[1] ?? 0;
      this.prevPadMenuDir.set(i, {
        left: ax < -MENU_AXIS_THRESHOLD || Boolean(gp.buttons[pb.left]?.pressed),
        right: ax > MENU_AXIS_THRESHOLD || Boolean(gp.buttons[pb.right]?.pressed),
        up: ay < -MENU_AXIS_THRESHOLD || Boolean(gp.buttons[pb.up]?.pressed),
        down: ay > MENU_AXIS_THRESHOLD || Boolean(gp.buttons[pb.down]?.pressed),
      });
    }
  }
}
