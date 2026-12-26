import React, { useEffect, useState } from 'react';
import { HudSnapshot } from '../game/engine';
import { ScreenShakeMode, TouchControlsMode } from '../game/rules';
import { PWAInstallButton } from './PWAStatus';

export type OptionsTab = 'audio' | 'display' | 'controls' | 'data';

interface OptionsModalProps {
  hud: HudSnapshot;
  activeTab?: OptionsTab;
  onTabChange?: (tab: OptionsTab) => void;
  onToggleSfx: () => void;
  onToggleMusic: () => void;
  onChangeSfxVolume: (vol: number, preview?: boolean) => void;
  onChangeMusicVolume: (vol: number) => void;
  onToggleCrt: () => void;
  onChangeScreenShake: (mode: ScreenShakeMode) => void;
  onToggleHitFlashes: () => void;
  onToggleDamageNumbers: () => void;
  onToggleDirectionalPointers: () => void;
  onToggleStoryText: () => void;
  onChangeTouchControlsMode: (mode: TouchControlsMode) => void;
  onOpenControlsRemap: () => void;
  onResetSettings: () => void;
  onClearHighScores: () => void;
  onClose: () => void;
}

const TAB_LIST: Array<{ id: OptionsTab; label: string }> = [
  { id: 'audio', label: 'AUDIO' },
  { id: 'display', label: 'DISPLAY' },
  { id: 'controls', label: 'CONTROLS' },
  { id: 'data', label: 'DATA' },
];

const ToggleButton: React.FC<{
  label: string;
  desc?: string;
  checked: boolean;
  onToggle: () => void;
  dataAttr?: string;
}> = ({ label, desc, checked, onToggle, dataAttr }) => (
  <div className="flex items-center justify-between gap-3 py-1.5 border-b border-[#2e223d]/70 last:border-b-0">
    <div className="flex flex-col gap-0.5 min-w-0">
      <span className="text-[8px] sm:text-[9px] text-[#f4eedc]">{label}</span>
      {desc && <span className="text-[6px] sm:text-[7px] text-[#9ea2b8]">{desc}</span>}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      data-option={dataAttr}
      onClick={onToggle}
      className={`px-2.5 py-1.5 text-[7px] sm:text-[8px] min-w-[3.25rem] cursor-pointer shrink-0 transition-colors ${
        checked
          ? 'bg-[#36254b] text-[#f7cf4f] shadow-[0_0_0_2px_#0d0814,inset_0_0_0_1px_#f7cf4f]'
          : 'bg-[#1a1226] text-[#9ea2b8] shadow-[0_0_0_1px_#463959] hover:text-[#f4eedc]'
      }`}
    >
      {checked ? 'ON' : 'OFF'}
    </button>
  </div>
);

function SegmentedRow<T extends string>({
  label,
  desc,
  value,
  options,
  onChange,
}: {
  label: string;
  desc?: string;
  value: T;
  options: Array<{ id: T; label: string }>;
  onChange: (next: T) => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-1.5 border-b border-[#2e223d]/70 last:border-b-0">
      <div className="flex flex-col gap-0.5 min-w-0">
        <span className="text-[8px] sm:text-[9px] text-[#f4eedc]">{label}</span>
        {desc && <span className="text-[6px] sm:text-[7px] text-[#9ea2b8]">{desc}</span>}
      </div>
      <div className="flex items-center gap-1 shrink-0" role="radiogroup" aria-label={label}>
        {options.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt.id)}
              className={`px-2 py-1.5 text-[7px] cursor-pointer whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[#36254b] text-[#f7cf4f] shadow-[0_0_0_2px_#0d0814,inset_0_0_0_1px_#f7cf4f]'
                  : 'bg-[#1a1226] text-[#9ea2b8] shadow-[0_0_0_1px_#463959] hover:text-[#f4eedc]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const OptionsModal: React.FC<OptionsModalProps> = ({
  hud,
  activeTab,
  onTabChange,
  onToggleSfx,
  onToggleMusic,
  onChangeSfxVolume,
  onChangeMusicVolume,
  onToggleCrt,
  onChangeScreenShake,
  onToggleHitFlashes,
  onToggleDamageNumbers,
  onToggleDirectionalPointers,
  onToggleStoryText,
  onChangeTouchControlsMode,
  onOpenControlsRemap,
  onResetSettings,
  onClearHighScores,
  onClose,
}) => {
  const [internalTab, setInternalTab] = useState<OptionsTab>('audio');
  const tab = activeTab ?? internalTab;
  const setTab = (next: OptionsTab) => {
    setInternalTab(next);
    onTabChange?.(next);
  };
  const [confirmClear, setConfirmClear] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setConfirmClear(false);
  }, [tab]);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 1800);
    return () => window.clearTimeout(id);
  }, [notice]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (confirmClear) {
          setConfirmClear(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [confirmClear, onClose]);

  const musicPct = Math.round((hud.musicVolume ?? 1) * 100);
  const sfxPct = Math.round((hud.sfxVolume ?? 1) * 100);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-3 sm:p-5 bg-[#0d0814]/78 pointer-events-auto z-40"
      role="dialog"
      aria-modal="true"
      aria-label="Options"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pixel-panel-gold w-full max-w-md p-4 sm:p-5 flex flex-col gap-3.5 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xs sm:text-base text-[#f7cf4f] pixel-text-shadow">
            OPTIONS
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn-secondary px-3 py-1.5 text-[8px] sm:text-[9px] whitespace-nowrap shrink-0"
          >
            Close
          </button>
        </div>

        {/* 4-Tab Bar */}
        <div
          className="grid grid-cols-4 gap-1"
          role="tablist"
          aria-label="Options categories"
        >
          {TAB_LIST.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-options-tab={t.id}
                onClick={() => setTab(t.id)}
                className={`py-2 text-[7px] sm:text-[8px] cursor-pointer whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#36254b] text-[#f7cf4f] shadow-[inset_0_-2px_0_0_#f7cf4f]'
                    : 'bg-[#120c1c] text-[#9ea2b8] hover:text-[#f4eedc]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="bg-[#120c1c]/85 px-3 py-2.5 shadow-[inset_0_0_0_1px_#463959] min-h-[205px] flex flex-col justify-center">
          {tab === 'audio' && (
            <div className="flex flex-col gap-3">
              {/* Music */}
              <div className="flex flex-col gap-2 pb-3 border-b border-[#2e223d]/80">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[8px] sm:text-[9px] text-[#f4eedc]">
                    MUSIC
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] text-[#f7cf4f] tabular-nums w-9 text-right">
                      {hud.musicMuted ? 'OFF' : `${musicPct}%`}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={!hud.musicMuted}
                      aria-label="Toggle music"
                      onClick={onToggleMusic}
                      className={`px-2 py-1 text-[7px] cursor-pointer ${
                        !hud.musicMuted
                          ? 'bg-[#36254b] text-[#f7cf4f] shadow-[0_0_0_1px_#f7cf4f]'
                          : 'bg-[#1a1226] text-[#ff6b81] shadow-[0_0_0_1px_#c92a3e]'
                      }`}
                    >
                      {hud.musicMuted ? 'MUTED' : 'ON'}
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={musicPct}
                  aria-label="Music volume"
                  onChange={(e) => onChangeMusicVolume(Number(e.target.value) / 100)}
                  className="pixel-slider w-full"
                />
              </div>

              {/* SFX */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[8px] sm:text-[9px] text-[#f4eedc]">
                    SFX
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] text-[#f7cf4f] tabular-nums w-9 text-right">
                      {hud.muted ? 'OFF' : `${sfxPct}%`}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={!hud.muted}
                      aria-label="Toggle sound effects"
                      onClick={onToggleSfx}
                      className={`px-2 py-1 text-[7px] cursor-pointer ${
                        !hud.muted
                          ? 'bg-[#36254b] text-[#f7cf4f] shadow-[0_0_0_1px_#f7cf4f]'
                          : 'bg-[#1a1226] text-[#ff6b81] shadow-[0_0_0_1px_#c92a3e]'
                      }`}
                    >
                      {hud.muted ? 'MUTED' : 'ON'}
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={sfxPct}
                  aria-label="SFX volume"
                  onChange={(e) => onChangeSfxVolume(Number(e.target.value) / 100, false)}
                  onPointerUp={(e) =>
                    onChangeSfxVolume(Number((e.target as HTMLInputElement).value) / 100, true)
                  }
                  onKeyUp={(e) =>
                    onChangeSfxVolume(Number((e.target as HTMLInputElement).value) / 100, true)
                  }
                  className="pixel-slider w-full"
                />
              </div>

              <p className="text-[6px] sm:text-[7px] text-[#9ea2b8] pt-1">
                SHORTCUTS: [N] MUSIC · [M] SFX
              </p>
            </div>
          )}

          {tab === 'display' && (
            <div className="flex flex-col">
              <ToggleButton
                label="CRT SCANLINES"
                desc="Retro screen lines & vignette"
                checked={hud.crt}
                onToggle={onToggleCrt}
                dataAttr="crt"
              />
              <SegmentedRow<ScreenShakeMode>
                label="SCREEN SHAKE"
                desc="Hit & explosion camera kick"
                value={hud.screenShake}
                options={[
                  { id: 'off', label: 'OFF' },
                  { id: 'low', label: 'LOW' },
                  { id: 'full', label: 'FULL' },
                ]}
                onChange={onChangeScreenShake}
              />
              <ToggleButton
                label="HIT FLASHES"
                desc="White strobe on hits & windups"
                checked={hud.hitFlashes}
                onToggle={onToggleHitFlashes}
                dataAttr="hitFlashes"
              />
              <ToggleButton
                label="DAMAGE NUMBERS"
                desc="Keep callouts like BLOCK/SHATTER"
                checked={hud.damageNumbers}
                onToggle={onToggleDamageNumbers}
                dataAttr="damageNumbers"
              />
              <ToggleButton
                label="POINTER ARROWS"
                desc="Last-enemy & open-door chevrons"
                checked={hud.directionalPointers}
                onToggle={onToggleDirectionalPointers}
                dataAttr="directionalPointers"
              />
              <ToggleButton
                label="STORY TEXT"
                desc="Intros, boss taunts & merchant quips"
                checked={hud.storyText}
                onToggle={onToggleStoryText}
                dataAttr="storyText"
              />
              <SegmentedRow<TouchControlsMode>
                label="TOUCH UI"
                desc="On-screen D-pad & buttons"
                value={hud.touchControlsMode}
                options={[
                  { id: 'auto', label: 'AUTO' },
                  { id: 'on', label: 'ON' },
                  { id: 'off', label: 'OFF' },
                ]}
                onChange={onChangeTouchControlsMode}
              />
            </div>
          )}

          {tab === 'controls' && (
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-[7px] sm:text-[8px]">
                <span className="text-[#9ea2b8]">MOVE</span>
                <span className="text-[#f4eedc] text-right">WASD / ARROWS</span>
                <span className="text-[#9ea2b8]">ATTACK</span>
                <span className="text-[#f4eedc] text-right">SPACE / Z / J</span>
                <span className="text-[#9ea2b8]">DASH</span>
                <span className="text-[#f4eedc] text-right">SHIFT / X / K</span>
                <span className="text-[#9ea2b8]">AIM</span>
                <span className="text-[#f4eedc] text-right">C / L (HOLD)</span>
                <span className="text-[#9ea2b8]">PAUSE</span>
                <span className="text-[#f4eedc] text-right">ESC / P</span>
                <span className="text-[#9ea2b8]">AUDIO</span>
                <span className="text-[#f4eedc] text-right">M SFX · N MUSIC</span>
              </div>

              <div className="pt-2 border-t border-[#2e223d] flex flex-col gap-2">
                <p className="text-[6px] sm:text-[7px] text-[#9ea2b8] leading-relaxed">
                  Customize couch co-op keyboards & gamepads:
                </p>
                <button
                  type="button"
                  onClick={onOpenControlsRemap}
                  className="pixel-btn-secondary w-full py-2.5 text-[9px] text-[#38b6d6]"
                >
                  Controls & Remap
                </button>
              </div>
            </div>
          )}

          {tab === 'data' && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5 pb-3 border-b border-[#2e223d]/80">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[8px] sm:text-[9px] text-[#f4eedc]">
                      RESET SETTINGS
                    </span>
                    <span className="text-[6px] sm:text-[7px] text-[#9ea2b8]">
                      Restore defaults (keeps scores)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onResetSettings();
                      setNotice('SETTINGS RESET');
                    }}
                    className="pixel-btn-secondary px-3 py-2 text-[7px] sm:text-[8px] whitespace-nowrap shrink-0"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] sm:text-[9px] text-[#ff6b81]">
                    CLEAR HIGH SCORES
                  </span>
                  <span className="text-[6px] sm:text-[7px] text-[#9ea2b8]">
                    Empties modifier, daily boards &amp; best wave
                  </span>
                </div>

                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="px-3 py-2 text-[8px] bg-[#2a121a] text-[#ff6b81] shadow-[0_0_0_2px_#0d0814,inset_0_0_0_1px_#c92a3e] hover:bg-[#3f1924] cursor-pointer"
                  >
                    Clear All Scores
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClearHighScores();
                        setConfirmClear(false);
                        setNotice('SCORES CLEARED');
                      }}
                      className="flex-1 py-2 text-[8px] bg-[#c92a3e] text-[#fff8e7] shadow-[0_0_0_2px_#0d0814] hover:bg-[#df374d] cursor-pointer"
                    >
                      Confirm Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="pixel-btn-secondary px-3 py-2 text-[8px]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-[#2e223d]/80 flex items-center justify-between gap-3 empty:hidden">
                <PWAInstallButton />
              </div>

              {notice && (
                <p className="text-[7px] sm:text-[8px] text-[#f7cf4f] text-center pt-1">
                  {notice}
                </p>
              )}
            </div>
          )}
        </div>

        <p className="text-[7px] text-[#9ea2b8] text-center">
          CHANGES SAVE AUTOMATICALLY · ESC TO CLOSE
        </p>
      </div>
    </div>
  );
};
