import { isWeaponUnlocked, ProgressionData } from '../game/progression';
import { CLASS_WEAPONS, sanitizeWeapon, WEAPON_DEFS, WeaponId } from '../game/weapons';
import { describeUpgrade } from '../game/specials';
import React from 'react';
import type { SavedCoopRun } from '../game/coopSave';
import { HudSnapshot } from '../game/engine';
import {
  bindSoloKey,
  canBindSoloKey,
  ConnectedPadInfo,
  findKeyboardConflicts,
  formatKeyCode,
  formatPadButton,
  getActionSummary,
  getDeviceShortLabel,
  isGamepadDevice,
  LOCAL_ACTIONS,
  LocalAction,
  LocalControlSettings,
  LocalDeviceId,
  LocalRosterSlot,
  padDeviceIndex,
} from '../game/localInput';
import { PLAYER_SLOT_COLORS } from '../game/protocol';
import { CLASS_DEFS, CLASS_ORDER } from '../game/rules';
import { HeroPreviewCanvas } from './HeroPreviewCanvas';
import { PixelClassIcon, PixelUpgradeIcon } from './PixelIcons';

const ALL_DEVICES: ReadonlyArray<LocalDeviceId | 'off'> = [
  'kb1',
  'kb2',
  'pad0',
  'pad1',
  'pad2',
  'pad3',
  'off',
];

const ACTION_LABELS: Record<LocalAction, string> = {
  up: 'UP',
  down: 'DOWN',
  left: 'LEFT',
  right: 'RIGHT',
  attack: 'ATTACK',
  dash: 'DASH',
  aim: 'AIM',
  special: 'SPECIAL',
};

interface LocalCoopLobbyPanelProps {
  /** Decides which second weapons the party may take. */
  progression?: ProgressionData;
  roster: LocalRosterSlot[];
  controlSettings: LocalControlSettings;
  connectedPads: ConnectedPadInfo[];
  controlsOpen?: boolean;
  onChangeRoster: (next: LocalRosterSlot[]) => void;
  onMenuSound?: () => void;
  onStart: () => void;
  /** Set when a co-op run can be continued with the devices chosen here. */
  savedRun?: SavedCoopRun | null;
  onResume?: () => void;
}

/**
 * Full-screen arcade staging roster (Option A): 4 spacious hero columns edge-to-edge.
 */
export const LocalCoopLobbyPanel: React.FC<LocalCoopLobbyPanelProps> = ({
  progression,
  roster,
  controlSettings,
  connectedPads,
  controlsOpen = false,
  onChangeRoster,
  onMenuSound,
  onStart,
  savedRun,
  onResume,
}) => {
  const rosterRef = React.useRef(roster);
  rosterRef.current = roster;

  const activeSlots = roster.filter((s) => s.enabled && s.deviceId !== 'off');
  const deviceCounts = new Map<string, number>();
  for (const s of activeSlots) {
    deviceCounts.set(s.deviceId, (deviceCounts.get(s.deviceId) ?? 0) + 1);
  }
  const hasDuplicateDevices = Array.from(deviceCounts.values()).some((c) => c > 1);
  const kbConflicts = findKeyboardConflicts(controlSettings);
  const canStart = activeSlots.length >= 2 && !hasDuplicateDevices;

  const updateSlot = (slotIdx: number, patch: Partial<LocalRosterSlot>) => {
    const next = rosterRef.current.map((s, idx) => (idx === slotIdx ? { ...s, ...patch } : s));
    rosterRef.current = next;
    onChangeRoster(next);
  };

  React.useEffect(() => {
    if (controlsOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        return;
      }

      const code = e.code;
      const current = rosterRef.current;
      let handled = false;
      let mutated = false;

      const next = current.map((slot) => {
        if (slot.deviceId !== 'kb1' && slot.deviceId !== 'kb2') return slot;
        const b = controlSettings[slot.deviceId];
        if (code === b.left) {
          handled = true;
          mutated = true;
          const curIdx = CLASS_ORDER.indexOf(slot.classId);
          const nextClass = CLASS_ORDER[(curIdx + CLASS_ORDER.length - 1) % CLASS_ORDER.length];
          return { ...slot, enabled: true, classId: nextClass };
        }
        if (code === b.right) {
          handled = true;
          mutated = true;
          const curIdx = CLASS_ORDER.indexOf(slot.classId);
          const nextClass = CLASS_ORDER[(curIdx + 1) % CLASS_ORDER.length];
          return { ...slot, enabled: true, classId: nextClass };
        }
        if (code === b.attack) {
          handled = true;
          if (!slot.enabled) {
            mutated = true;
            return { ...slot, enabled: true };
          }
          return slot;
        }
        if (code === b.dash) {
          handled = true;
          if (slot.enabled) {
            mutated = true;
            return { ...slot, enabled: false };
          }
          return slot;
        }
        return slot;
      });

      if (handled) {
        e.preventDefault();
        if (mutated) {
          rosterRef.current = next;
          onChangeRoster(next);
          onMenuSound?.();
        }
        return;
      }

      if (code === 'Enter' && !(target instanceof HTMLButtonElement) && canStart) {
        e.preventDefault();
        onStart();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canStart, controlSettings, controlsOpen, onChangeRoster, onMenuSound, onStart]);

  return (
    <div className="flex-1 shrink-0 basis-auto flex flex-col justify-between gap-5 sm:gap-6">
      {/* 4-Column Arcade Staging Roster */}
      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5 items-stretch min-h-0">
        {roster.map((slot, idx) => {
          const color = PLAYER_SLOT_COLORS[idx % PLAYER_SLOT_COLORS.length];
          const classDef = CLASS_DEFS[slot.classId];
          const canUse = (id: WeaponId) => !progression || isWeaponUnlocked(progression, id);
          const asked = sanitizeWeapon(slot.classId, slot.weapon);
          const weapon = canUse(asked) ? asked : CLASS_WEAPONS[slot.classId][0];
          const second = CLASS_WEAPONS[slot.classId][1];
          const active = slot.enabled && slot.deviceId !== 'off';
          const duplicate = active && (deviceCounts.get(slot.deviceId) ?? 0) > 1;
          const padInfo = isGamepadDevice(slot.deviceId)
            ? connectedPads.find((p) => p.deviceId === slot.deviceId)
            : undefined;
          const padMissing = active && isGamepadDevice(slot.deviceId) && !padInfo;

          return (
            <section
              key={slot.slot}
              className={`flex flex-col justify-between gap-4 p-4 sm:p-5 transition-opacity ${
                active ? 'bg-[#171024]/92' : 'bg-[#100b19]/75 opacity-80'
              }`}
              style={{
                boxShadow: duplicate
                  ? '0 0 0 2px #c92a3e, 0 8px 0 rgba(7, 4, 12, 0.7)'
                  : active
                    ? `0 0 0 2px #0d0814, 0 0 0 4px ${color}, 0 8px 0 rgba(7, 4, 12, 0.72)`
                    : '0 0 0 2px #2e223d, 0 6px 0 rgba(7, 4, 12, 0.5)',
              }}
            >
              {/* Top Slot Header */}
              <div className="flex items-center justify-between gap-2.5">
                <span
                  className="text-sm sm:text-base pixel-text-shadow shrink-0"
                  style={{ color: active ? color : '#9ea2b8' }}
                >
                  P{idx + 1}
                </span>
                <input
                  type="text"
                  maxLength={8}
                  value={slot.name}
                  aria-label={`Player ${idx + 1} name`}
                  onChange={(e) =>
                    updateSlot(idx, {
                      name: e.target.value.toUpperCase().replace(/[^A-Z0-9 _-]/g, ''),
                    })
                  }
                  className="flex-1 min-w-0 bg-[#0d0814] px-2.5 py-1.5 text-ui-10 sm:text-xs text-[#f4eedc] text-center shadow-[inset_0_0_0_1px_#463959] focus:outline-none focus:shadow-[inset_0_0_0_2px_#f7cf4f]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (active) {
                      updateSlot(idx, { enabled: false });
                    } else {
                      const nextDev = slot.deviceId === 'off' ? 'kb1' : slot.deviceId;
                      updateSlot(idx, { enabled: true, deviceId: nextDev });
                    }
                  }}
                  className={`px-2.5 py-1.5 text-ui-8 sm:text-ui-9 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#36254b] text-[#f7cf4f] shadow-[inset_0_0_0_1px_#f7cf4f]'
                      : 'bg-[#251a34] text-[#d6cfe3] hover:bg-[#36254b]'
                  }`}
                >
                  {active ? 'READY' : 'JOIN'}
                </button>
              </div>

              {/* Big Animated Hero Pedestal */}
              <div className="flex-1 flex flex-col items-center justify-center gap-3 py-3 sm:py-4 min-h-[140px] lg:min-h-[200px]">
                <div
                  className={`flex items-center justify-center w-28 h-28 sm:w-32 sm:h-32 lg:w-36 lg:h-36 bg-[#0f0a18] transition-opacity ${
                    active ? 'opacity-100' : 'opacity-35'
                  }`}
                  style={{
                    boxShadow: active
                      ? `inset 0 0 0 2px #36254b, 0 0 28px ${color}24`
                      : 'inset 0 0 0 1px #2a1e38',
                  }}
                >
                  <HeroPreviewCanvas
                    classId={slot.classId}
                    weapon={weapon}
                    slot={idx}
                    useSlotColor
                    glowColor={active ? color : '#463959'}
                    className="w-24 h-24 lg:w-32 lg:h-32"
                  />
                </div>

                <div className="flex flex-col items-center gap-1.5 text-center">
                  <span
                    className="text-xs sm:text-sm pixel-text-shadow leading-none"
                    style={{ color: active ? classDef.accent : '#9ea2b8' }}
                  >
                    {classDef.name}
                  </span>
                  <span className="text-ui-8 sm:text-ui-9 text-[#9ea2b8] leading-snug">
                    {WEAPON_DEFS[weapon].name} · {classDef.role}
                  </span>
                  {canUse(second) && (
                    <button
                      type="button"
                      data-swap-weapon={idx}
                      onClick={() =>
                        updateSlot(idx, { weapon: weapon === second ? CLASS_WEAPONS[slot.classId][0] : second })
                      }
                      className="px-2.5 py-1.5 text-ui-7 sm:text-ui-8 cursor-pointer bg-[#251a34] text-[#f7cf4f] shadow-[inset_0_0_0_1px_#463959] hover:bg-[#36254b]"
                    >
                      SWAP TO {WEAPON_DEFS[weapon === second ? CLASS_WEAPONS[slot.classId][0] : second].name}
                    </button>
                  )}
                </div>
              </div>

              {/* Class Selector Row */}
              <div
                className="grid grid-cols-4 gap-2"
                role="radiogroup"
                aria-label={`Player ${idx + 1} class`}
              >
                {CLASS_ORDER.map((cid) => {
                  const selected = slot.classId === cid;
                  return (
                    <button
                      key={cid}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      title={CLASS_DEFS[cid].name}
                      onClick={() => updateSlot(idx, { classId: cid, weapon: undefined })}
                      className={`py-2.5 px-1 flex flex-col items-center gap-1.5 cursor-pointer transition-transform ${
                        selected
                          ? 'bg-[#36254b] -translate-y-0.5 shadow-[0_0_0_2px_#f7cf4f]'
                          : 'bg-[#120c1c] hover:bg-[#231832] shadow-[inset_0_0_0_1px_#3a2b4f]'
                      }`}
                    >
                      <PixelClassIcon id={cid} className="w-6 h-6 sm:w-7 sm:h-7" />
                      <span
                        className="text-ui-7 leading-none"
                        style={{ color: selected ? '#f7cf4f' : '#d6cfe3' }}
                      >
                        {CLASS_DEFS[cid].name.slice(0, 3)}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Device Selector & Readable Controls Summary */}
              <div className="flex flex-col gap-2 pt-2 border-t border-[#2e223d]">
                <select
                  aria-label={`Player ${idx + 1} input device`}
                  value={active ? slot.deviceId : 'off'}
                  onChange={(e) => {
                    const val = e.target.value as LocalDeviceId | 'off';
                    updateSlot(idx, { deviceId: val, enabled: val !== 'off' });
                  }}
                  className="w-full bg-[#0d0814] px-3 py-2 text-ui-9 sm:text-ui-10 text-[#f7cf4f] shadow-[inset_0_0_0_2px_#463959] focus:outline-none focus:shadow-[inset_0_0_0_2px_#38b6d6]"
                >
                  {ALL_DEVICES.map((d) => {
                    const isPad = isGamepadDevice(d);
                    const connected = isPad
                      ? connectedPads.find((p) => p.deviceId === d)
                      : undefined;
                    const suffix = isPad ? (connected ? ` (${connected.label})` : ' (press btn)') : '';
                    return (
                      <option key={d} value={d}>
                        {getDeviceShortLabel(d)}{suffix}
                      </option>
                    );
                  })}
                </select>
                <p
                  className={`text-ui-8 sm:text-ui-9 leading-relaxed text-center min-h-[2.4em] ${
                    duplicate || padMissing ? 'text-[#ff6b81]' : 'text-[#d6cfe3]'
                  }`}
                >
                  {duplicate
                    ? 'Device already assigned to another player'
                    : padMissing
                      ? 'Press any button on this controller to wake it'
                      : active
                        ? getActionSummary(slot.deviceId, controlSettings)
                        : 'Click JOIN to add this player'}
                </p>
              </div>
            </section>
          );
        })}
      </div>

      {/* Bottom Launch Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-[#2e223d]">
        <div className="flex flex-col items-center sm:items-start gap-1 text-ui-9 sm:text-ui-10 text-[#d6cfe3]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1">
            <span>
              {connectedPads.length > 0
                ? `GAMEPADS: ${connectedPads.map((p) => p.label).join(' · ')}`
                : 'Press any button on a gamepad to connect'}
            </span>
            {kbConflicts.length > 0 && (
              <span className="text-[#ff6b81]">
                · {kbConflicts.length} key conflict{kbConflicts.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
          <span className="text-ui-8 text-[#9ea2b8]">
            LEFT/RIGHT CLASS · ATK JOIN · DASH LEAVE · ENTER START · ESC BACK
          </span>
        </div>

        {savedRun && onResume && (
          <button
            type="button"
            data-local-resume="true"
            disabled={hasDuplicateDevices}
            onClick={onResume}
            className="pixel-btn-green w-full sm:w-auto px-6 py-3.5 text-xs sm:text-sm tracking-wider uppercase whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            Resume · Wv {savedRun.run.wave} ({savedRun.heroes.length}P)
          </button>
        )}
        <button
          type="button"
          data-local-start="true"
          disabled={!canStart}
          onClick={onStart}
          className="pixel-btn w-full sm:w-auto px-10 py-3.5 text-xs sm:text-sm tracking-wider uppercase whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          {activeSlots.length < 2
            ? 'Need 2+ Players'
            : hasDuplicateDevices
              ? 'Fix Duplicate Device'
              : `Start Local (${activeSlots.length}P)`}
        </button>
      </div>
    </div>
  );
};

interface ControlsRemapModalProps {
  settings: LocalControlSettings;
  connectedPads: ConnectedPadInfo[];
  onSave: (next: LocalControlSettings) => void;
  onReset: () => void;
  onCaptureChange: (capturing: boolean) => void;
  onClose: () => void;
  initialTab: 'solo' | 'kb';
}

type CaptureTarget =
  | { kind: 'kb'; deviceId: 'solo' | 'kb1' | 'kb2'; action: LocalAction }
  | { kind: 'pad'; deviceId: 'pad0' | 'pad1' | 'pad2' | 'pad3'; action: 'attack' | 'dash' | 'aim' | 'special' | 'pause' };

export const ControlsRemapModal: React.FC<ControlsRemapModalProps> = ({
  settings,
  connectedPads,
  onSave,
  onReset,
  onCaptureChange,
  onClose,
  initialTab,
}) => {
  const [tab, setTab] = React.useState<'solo' | 'kb' | 'pad'>(initialTab);
  const [capture, setCapture] = React.useState<CaptureTarget | null>(null);
  const [selectedPad, setSelectedPad] = React.useState<'pad0' | 'pad1' | 'pad2' | 'pad3'>('pad0');

  React.useEffect(() => {
    onCaptureChange(capture !== null);
    return () => onCaptureChange(false);
  }, [capture, onCaptureChange]);

  React.useEffect(() => {
    if (capture) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [capture, onClose]);

  React.useEffect(() => {
    if (!capture || capture.kind !== 'kb') return;
    const onKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setCapture(null);
        return;
      }
      if (capture.deviceId === 'solo' && !canBindSoloKey(e.code)) return;
      const next: LocalControlSettings = {
        ...settings,
        [capture.deviceId]:
          capture.deviceId === 'solo'
            ? bindSoloKey(settings.solo, capture.action, e.code)
            : { ...settings[capture.deviceId], [capture.action]: e.code },
      };
      onSave(next);
      setCapture(null);
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [capture, settings, onSave]);

  React.useEffect(() => {
    if (!capture || capture.kind !== 'pad') return;
    let cancelled = false;
    const targetIdx = padDeviceIndex(capture.deviceId);
    const readHeld = () => {
      const gp = navigator.getGamepads?.()[targetIdx];
      return gp ? gp.buttons.map((b) => Boolean(b?.pressed)) : [];
    };
    const baseline = readHeld();

    const onKeyEsc = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setCapture(null);
      }
    };
    window.addEventListener('keydown', onKeyEsc, true);

    let raf = 0;
    const tick = () => {
      if (cancelled) return;
      const gp = navigator.getGamepads?.()[targetIdx];
      if (gp) {
        for (let i = 0; i < gp.buttons.length; i++) {
          if (gp.buttons[i]?.pressed && !baseline[i]) {
            const next: LocalControlSettings = {
              ...settings,
              pad: {
                ...settings.pad,
                [capture.deviceId]: {
                  ...settings.pad[capture.deviceId],
                  [capture.action]: i,
                },
              },
            };
            onSave(next);
            setCapture(null);
            return;
          }
        }
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyEsc, true);
    };
  }, [capture, settings, onSave]);

  const conflicts = findKeyboardConflicts(settings);
  const isConflicting = (dev: 'solo' | 'kb1' | 'kb2', action: LocalAction) =>
    conflicts.some(
      (c) =>
        (c.deviceId === dev && c.action === action) ||
        (c.otherDeviceId === dev && c.otherAction === action)
    );

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4 sm:p-6 bg-[#0d0814]/88 pointer-events-auto z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Local Controls and Remapping"
    >
      <div className="pixel-panel-gold w-full max-w-3xl max-h-[92vh] overflow-y-auto p-5 sm:p-7 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm sm:text-lg text-[#f7cf4f] pixel-text-shadow">
            CONTROLS & REMAP
          </h2>
          <button
            type="button"
            onClick={() => {
              setCapture(null);
              onClose();
            }}
            className="pixel-btn-secondary px-4 py-2 text-ui-9 sm:text-ui-10 whitespace-nowrap shrink-0"
          >
            Done
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['solo', 'Solo Keys'],
              ['kb', 'Co-op Keys'],
              ['pad', `Gamepads (${connectedPads.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              data-controls-tab={id}
              onClick={() => {
                setCapture(null);
                setTab(id);
              }}
              className={`px-4 py-2 text-ui-9 sm:text-ui-10 cursor-pointer whitespace-nowrap ${
                tab === id
                  ? 'bg-[#36254b] text-[#f7cf4f] shadow-[0_0_0_2px_#f7cf4f]'
                  : 'bg-[#1a1226] text-[#9ea2b8] hover:text-[#f4eedc]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab !== 'pad' ? (
          <div className={tab === 'solo' ? 'w-full max-w-md mx-auto' : 'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
            {(tab === 'solo' ? (['solo'] as const) : (['kb1', 'kb2'] as const)).map((dev) => (
              <div key={dev} className="bg-[#140e1f] p-4 flex flex-col gap-2.5 shadow-[inset_0_0_0_2px_#36254b]">
                <div className="text-ui-10 sm:text-xs mb-1">
                  <span style={{ color: dev === 'solo' ? '#f7cf4f' : PLAYER_SLOT_COLORS[dev === 'kb1' ? 0 : 1] }}>
                    {dev === 'solo' ? 'PLAYING ALONE' : dev === 'kb1' ? 'KEYBOARD 1 (P1)' : 'KEYBOARD 2 (P2)'}
                  </span>
                </div>
                {LOCAL_ACTIONS.map((action) => {
                  const listening =
                    capture?.kind === 'kb' && capture.deviceId === dev && capture.action === action;
                  const clash = isConflicting(dev, action);
                  return (
                    <div key={action} className="flex items-center justify-between gap-3 text-ui-9 sm:text-ui-10">
                      <span className="text-[#d6cfe3]">{ACTION_LABELS[action]}</span>
                      <button
                        type="button"
                        data-bind={`${dev}-${action}`}
                        onClick={() => setCapture({ kind: 'kb', deviceId: dev, action })}
                        className={`px-3.5 py-2 min-w-[116px] text-center cursor-pointer tabular-nums ${
                          listening
                            ? 'bg-[#d95d1e] text-[#fff8e7] shadow-[0_0_0_2px_#f7cf4f]'
                            : clash
                              ? 'bg-[#421720] text-[#ff6b81] shadow-[0_0_0_2px_#c92a3e]'
                              : 'bg-[#251a34] text-[#f7cf4f] hover:bg-[#36254b]'
                        }`}
                      >
                        {listening ? 'PRESS KEY...' : formatKeyCode(settings[dev][action])}
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-[#140e1f] p-4 sm:p-5 flex flex-col gap-4 shadow-[inset_0_0_0_2px_#36254b]">
            <div className="flex flex-wrap items-center gap-2">
              {(['pad0', 'pad1', 'pad2', 'pad3'] as const).map((pid) => {
                const info = connectedPads.find((p) => p.deviceId === pid);
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => {
                      setCapture(null);
                      setSelectedPad(pid);
                    }}
                    className={`px-3 py-2 text-ui-9 cursor-pointer whitespace-nowrap ${
                      selectedPad === pid
                        ? 'bg-[#36254b] text-[#f7cf4f] shadow-[0_0_0_2px_#f7cf4f]'
                        : 'bg-[#1f152d] text-[#9ea2b8] hover:text-[#f4eedc]'
                    }`}
                  >
                    {getDeviceShortLabel(pid)}{info ? ` · ${info.label}` : ''}
                  </button>
                );
              })}
            </div>
            <p className="text-ui-9 sm:text-ui-10 text-[#9ea2b8] leading-relaxed">
              Left Stick and D-Pad move automatically. Click an action below and press a gamepad button (Esc cancels).
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {(['attack', 'dash', 'aim', 'special', 'pause'] as const).map((action) => {
                const listening =
                  capture?.kind === 'pad' &&
                  capture.deviceId === selectedPad &&
                  capture.action === action;
                return (
                  <div
                    key={action}
                    className="flex items-center justify-between sm:flex-col sm:items-center gap-2.5 bg-[#1c1428] p-4"
                  >
                    <span className="text-ui-9 sm:text-ui-10 text-[#d6cfe3]">{action.toUpperCase()}</span>
                    <button
                      type="button"
                      onClick={() => setCapture({ kind: 'pad', deviceId: selectedPad, action })}
                      className={`px-4 py-2 text-ui-9 sm:text-ui-10 cursor-pointer whitespace-nowrap ${
                        listening
                          ? 'bg-[#d95d1e] text-[#fff8e7]'
                          : 'bg-[#2c203a] text-[#f7cf4f] hover:bg-[#3d2d50]'
                      }`}
                    >
                      {listening ? 'PRESS BTN...' : formatPadButton(settings.pad[selectedPad][action])}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-ui-8 sm:text-ui-9">
          <span
            className={`leading-relaxed ${
              tab !== 'solo' && conflicts.length > 0 ? 'text-[#ff6b81]' : 'text-[#9ea2b8]'
            }`}
          >
            {tab === 'solo'
              ? 'Arrow keys also move you. Picking a key you already use swaps the two.'
              : conflicts.length > 0
              ? `Conflict: ${formatKeyCode(conflicts[0].code)} bound to ${conflicts[0].deviceId.toUpperCase()} ${conflicts[0].action.toUpperCase()} & ${conflicts[0].otherDeviceId.toUpperCase()} ${conflicts[0].otherAction.toUpperCase()}`
              : 'No numpad? Remap Keyboard 2 to I/J/K/L or connect a gamepad.'}
          </span>
          <button
            type="button"
            onClick={() => {
              setCapture(null);
              onReset();
            }}
            className="pixel-btn-secondary px-4 py-2 text-ui-8 sm:text-ui-9 whitespace-nowrap shrink-0"
          >
            Reset Defaults
          </button>
        </div>
      </div>
    </div>
  );
};

interface LocalUpgradeModalProps {
  hud: HudSnapshot;
  controlSettings: LocalControlSettings;
  onSelect: (playerId: string, index: number) => void;
  onUnlock: (playerId: string) => void;
}

/**
 * Full-viewport simultaneous exclusive upgrade picker:
 * keeps every player picking at the same time with roomy, easy-to-read cards.
 */
export const LocalUpgradeModal: React.FC<LocalUpgradeModalProps> = ({
  hud,
  controlSettings,
  onSelect,
  onUnlock,
}) => {
  const states = hud.localUpgradeStates ?? [];
  const gridCols = states.length <= 2 ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1 lg:grid-cols-2';
  const readyCount = states.filter((s) => s.lockedIndex !== null).length;

  return (
    <div
      className="fixed inset-0 flex flex-col justify-between p-4 sm:p-6 lg:p-8 bg-[#0d0814]/90 pointer-events-auto z-40 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Local Co-op Exclusive Level Up"
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#2e223d]">
        <div className="flex flex-wrap items-baseline gap-3 sm:gap-4">
          <span className="text-ui-10 sm:text-xs text-[#38b6d6] tracking-widest">
            {hud.upgradeGift ?? `TEAM LV ${hud.level}`}
          </span>
          <h2 className="text-sm sm:text-xl text-[#f7cf4f] pixel-text-shadow">
            CHOOSE YOUR UPGRADE
          </h2>
        </div>
        <span className="text-ui-10 sm:text-xs text-[#f4eedc] tabular-nums">
          {readyCount}/{states.length} READY
        </span>
      </div>

      {/* Spacious Simultaneous Player Panels */}
      <div className={`flex-1 grid ${gridCols} gap-4 sm:gap-5 lg:gap-6 py-5 items-stretch`}>
        {states.map((st) => {
          const locked = st.lockedIndex !== null;
          const hint =
            st.deviceId === 'kb1' || st.deviceId === 'kb2'
              ? `${formatKeyCode(controlSettings[st.deviceId].left)}/${formatKeyCode(controlSettings[st.deviceId].right)} MOVE · ${formatKeyCode(controlSettings[st.deviceId].attack)} PICK`
              : `D-PAD MOVE · ${formatPadButton(controlSettings.pad[st.deviceId].attack)} PICK`;

          return (
            <section
              key={st.playerId}
              className="bg-[#150e21]/95 p-4 sm:p-5 flex flex-col gap-3.5 sm:gap-4"
              style={{
                boxShadow: locked
                  ? '0 0 0 2px #0d0814, 0 0 0 4px #f7cf4f, 0 6px 0 rgba(7, 4, 12, 0.7)'
                  : `0 0 0 2px #0d0814, 0 0 0 4px ${st.color}, 0 6px 0 rgba(7, 4, 12, 0.7)`,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <PixelClassIcon id={st.classId} className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" />
                  <span
                    className="text-xs sm:text-sm pixel-text-shadow truncate"
                    style={{ color: st.color }}
                  >
                    P{st.slot + 1} · {st.name}
                  </span>
                </div>
                {locked ? (
                  <button
                    type="button"
                    onClick={() => onUnlock(st.playerId)}
                    className="px-3 py-1.5 bg-[#36254b] text-ui-9 sm:text-ui-10 text-[#f7cf4f] hover:bg-[#493266] cursor-pointer whitespace-nowrap"
                  >
                    READY · UNDO
                  </button>
                ) : (
                  <span className="text-ui-8 sm:text-ui-9 text-[#d6cfe3] whitespace-nowrap">
                    {hint}
                  </span>
                )}
              </div>

              <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-3.5 items-stretch">
                {st.choices.map((u, idx) => {
                  const isCursor = !locked && idx === st.cursorIndex;
                  const isPicked = locked && idx === st.lockedIndex;
                  const currentLvl = st.activeUpgrades[u.id] ?? 0;

                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => onSelect(st.playerId, idx)}
                      className={`p-3.5 sm:p-4 flex flex-col items-center justify-center text-center gap-2.5 sm:gap-3 cursor-pointer transition-transform ${
                        isPicked
                          ? 'bg-[#3c2b54] shadow-[0_0_0_2px_#0d0814,0_0_0_4px_#f7cf4f]'
                          : isCursor
                            ? 'bg-[#2f2144] -translate-y-1 shadow-[0_0_0_2px_#0d0814,0_0_0_4px_#f7cf4f,inset_0_2px_0_0_#ffe380]'
                            : locked
                              ? 'bg-[#120c1c] opacity-40'
                              : 'bg-[#1c1428] shadow-[0_0_0_2px_#0d0814,0_0_0_3px_#463959] hover:bg-[#2a1d3b]'
                      }`}
                    >
                      <span className="text-ui-8 sm:text-ui-9 text-[#9ea2b8] tabular-nums">
                        LV {currentLvl + 1}
                      </span>
                      <PixelUpgradeIcon id={u.id} className="w-9 h-9 sm:w-11 sm:h-11 shrink-0" />
                      <span
                        className="text-ui-9 sm:text-ui-10 leading-snug pixel-text-shadow"
                        style={{ color: u.accent }}
                      >
                        {u.name}
                      </span>
                      <span className="text-ui-7 sm:text-ui-8 leading-relaxed text-[#f4eedc]/85">
                        {describeUpgrade(u, st.classId)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Quiet Bottom Hint */}
      <div className="pt-3 border-t border-[#2e223d] text-center text-ui-8 sm:text-ui-9 text-[#9ea2b8]">
        Game stays paused until all players lock in · Click any card or use your controls · Dash to undo
      </div>
    </div>
  );
};
