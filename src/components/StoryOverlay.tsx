import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import introSealedThrone from '../assets/images/intro_sealed_throne_1798305923428.webp';
import introSplitEmber from '../assets/images/intro_split_ember_1798305924841.webp';
import introDescent from '../assets/images/intro_descent_1798305924544.webp';
import introAwakening from '../assets/images/intro_awakening_1798377054347.webp';
import { GAME_H, GAME_W } from '../game/rules';
import {
  BossIntroSnapshot,
  clampBubbleLayout,
  DialogueVoice,
  EMBER_STONES,
  INTRO_PANELS,
  IntroPanelDef,
  MERCHANT_NAME,
  MerchantBubbleSnapshot,
  StoryAnchorTarget,
  StoryBannerSnapshot,
} from '../game/story';

/** A panel without a picture here is drawn by AwakeningScene instead. */
const INTRO_ART: Partial<Record<IntroPanelDef['id'], { src: string; alt: string }>> = {
  vaults: {
    src: introSealedThrone,
    alt: 'A grand subterranean stone crypt with a glowing golden flame between four sealed vault doors.',
  },
  split: {
    src: introSplitEmber,
    alt: 'Five colored ember shards bursting from a cracked pedestal toward the silhouettes of five dungeon wardens.',
  },
  descent: {
    src: introDescent,
    alt: 'A hooded adventurer holding a lantern atop a torchlit stone staircase leading down into the crypt.',
  },
  awakening: {
    src: introAwakening,
    alt: 'Five glowing stones above a cracked pedestal, with a crowned armoured king rising from the dark behind them.',
  },
};

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Maps bright speaker accents to crisp dark-ink shades with high contrast
 * against warm parchment cream (#fbf3de).
 */
function speakerInkColor(voice: DialogueVoice, accent: string): string {
  if (voice === 'merchant') return '#944d00';
  if (voice === 'biome') return '#4b3b24';
  const low = accent.toLowerCase();
  if (low.includes('f7cf') || low.includes('f2b6') || low.includes('ffd')) return '#8c4c00';
  if (low.includes('38b6') || low.includes('58d1') || low.includes('6bd')) return '#0f5c78';
  if (low.includes('6de0') || low.includes('72e0') || low.includes('56c')) return '#1f6a2e';
  if (low.includes('c92a') || low.includes('ff6b') || low.includes('ff7b') || low.includes('e063')) {
    return '#8c1a2e';
  }
  if (low.includes('8d48') || low.includes('a86e') || low.includes('b26')) return '#5b248a';
  if (low.includes('e86a') || low.includes('ff9e') || low.includes('d95d')) return '#9e3609';
  return '#3b2430';
}

/**
 * Retro typewriter reveal with speaker-pitched Web Audio blips and
 * instant reveal support (for smart Enter/Space/click comic advance).
 */
function useTypewriterText(
  fullText: string,
  triggerKey: string | number,
  voice: DialogueVoice,
  onBlip?: (voice: DialogueVoice) => void,
  msPerChar = 24
): { shown: string; done: boolean; revealAll: () => void } {
  const [count, setCount] = useState(() => (prefersReducedMotion() ? fullText.length : 0));
  const blipRef = useRef(onBlip);
  blipRef.current = onBlip;
  const intervalRef = useRef<number | null>(null);

  const revealAll = () => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setCount(fullText.length);
  };

  useEffect(() => {
    if (prefersReducedMotion()) {
      setCount(fullText.length);
      return;
    }
    setCount(0);
    let idx = 0;
    let lastBlipAt = 0;
    const id = window.setInterval(() => {
      idx += 1;
      if (idx >= fullText.length) {
        setCount(fullText.length);
        window.clearInterval(id);
        intervalRef.current = null;
        return;
      }
      setCount(idx);
      const ch = fullText[idx - 1];
      const now = performance.now();
      if (
        ch &&
        /[a-zA-Z0-9']/.test(ch) &&
        idx % 2 === 1 &&
        now - lastBlipAt >= 48
      ) {
        lastBlipAt = now;
        blipRef.current?.(voice);
      }
    }, msPerChar);
    intervalRef.current = id;
    return () => {
      window.clearInterval(id);
      intervalRef.current = null;
    };
  }, [fullText, triggerKey, voice, msPerChar]);

  return {
    shown: fullText.slice(0, count),
    done: count >= fullText.length,
    revealAll,
  };
}

/**
 * Crisp pixel-stepped directional speech bubble tail matching cream fill (#fbf3de)
 * and dark ink outline (#0d0814).
 */
const BubbleTail: React.FC<{
  placement: 'above' | 'below';
  tailX: number;
}> = ({ placement, tailX }) => {
  const isAbove = placement === 'above';
  return (
    <svg
      width="16"
      height="12"
      viewBox="0 -2 16 12"
      aria-hidden="true"
      className="pointer-events-none absolute overflow-visible"
      style={{
        left: `${tailX - 8}px`,
        [isAbove ? 'bottom' : 'top']: '-10px',
        transform: isAbove ? undefined : 'scaleY(-1)',
        imageRendering: 'pixelated',
      }}
    >
      {/* Solid dark ink outline */}
      <rect x="0" y="0" width="16" height="2" fill="#0d0814" />
      <rect x="2" y="2" width="12" height="2" fill="#0d0814" />
      <rect x="4" y="4" width="8" height="2" fill="#0d0814" />
      <rect x="6" y="6" width="4" height="2" fill="#0d0814" />
      <rect x="7" y="8" width="2" height="2" fill="#0d0814" />
      {/* Parchment cream bridge erasing outer box-shadow seam across the tail base */}
      <rect x="2" y="-2" width="12" height="4" fill={isAbove ? '#e5d8b8' : '#fffdf5'} />
      <rect x="4" y="2" width="8" height="2" fill={isAbove ? '#e5d8b8' : '#fffdf5'} />
      <rect x="6" y="4" width="4" height="2" fill="#fbf3de" />
      <rect x="7" y="6" width="2" height="2" fill="#fbf3de" />
    </svg>
  );
};

/** Stand-in for the fifth-stone picture: the stones back on their pedestal, and a crowned shadow. */
const AwakeningScene: React.FC = () => (
  <svg
    viewBox="0 0 160 90"
    className="w-full h-full block"
    shapeRendering="crispEdges"
    role="img"
    aria-label="Five glowing stones on a cracked pedestal, with a crowned shadow rising behind them."
  >
    <rect width="160" height="90" fill="#120c1c" />
    <rect x="30" width="100" height="70" fill="#1a1026" />
    <rect x="44" width="72" height="66" fill="#251633" />
    <path d="M62 24V10h4v6h6V8h4v6h8V8h4v8h6v-6h4v14z" fill="#0d0814" />
    <path d="M62 24h36v18h10v6h8v22H44V48h8v-6h10z" fill="#0d0814" />
    <rect x="70" y="30" width="6" height="2" fill="#ff7b3b" />
    <rect x="84" y="30" width="6" height="2" fill="#ff7b3b" />
    <rect y="70" width="160" height="20" fill="#1c1428" />
    <path d="M58 64h44v5h-4v13h6v4H56v-4h6V69h-4z" fill="#463959" />
    <path d="M58 64h44v2H58zM78 66h2v5h2v6h-2v-4h-2z" fill="#6b5d7a" />
    {EMBER_STONES.map((s, i) => (
      <g key={s.warden} transform={`translate(${60 + i * 9} ${54 + (i % 2) * 2})`}>
        <path d="M-2 4h8v2h-8zM1-3h2v14H1z" fill={s.color} opacity="0.25" />
        <path d="M1 0h2v1h1v2h1v2H4v2H3v1H1V7H0V5h-1V3h1V1h1z" fill={s.color} />
        <path d="M1 1h1v3H1z" fill="#ffffff" opacity="0.8" />
      </g>
    ))}
  </svg>
);

interface IntroModalProps {
  panels?: readonly IntroPanelDef[];
  replayOnly?: boolean;
  onBlip?: (voice: DialogueVoice) => void;
  onComplete: () => void;
  onSkip: () => void;
}

export const IntroModal: React.FC<IntroModalProps> = ({
  panels = INTRO_PANELS,
  replayOnly = false,
  onBlip,
  onComplete,
  onSkip,
}) => {
  const [panelIdx, setPanelIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const panel = panels[panelIdx];
  const single = panels.length === 1;
  const art = INTRO_ART[panel.id];
  const fullText = useMemo(() => panel.lines.join('\n'), [panel]);
  const { shown, done, revealAll } = useTypewriterText(fullText, panelIdx, 'narrator', onBlip, 22);
  const nextBtnRef = useRef<HTMLButtonElement | null>(null);
  const isLast = panelIdx >= panels.length - 1;
  const isFirst = panelIdx === 0;

  useEffect(() => {
    nextBtnRef.current?.focus({ preventScroll: true });
  }, [panelIdx]);

  const handleAdvance = () => {
    if (!done) {
      revealAll();
      return;
    }
    if (isLast) {
      onComplete();
    } else {
      setPanelIdx((prev) => Math.min(panels.length - 1, prev + 1));
    }
  };

  const handleBack = () => {
    if (!isFirst) {
      setPanelIdx((prev) => Math.max(0, prev - 1));
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onSkip();
      } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        handleAdvance();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        handleBack();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  });

  const kickerInk = speakerInkColor('narrator', panel.accent);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-3 sm:p-6 bg-[#0d0814]/90 pointer-events-auto z-40"
      role="dialog"
      data-pad-keys
      aria-modal="true"
      aria-label={single ? panel.label : 'Ember Crypt Intro'}
      data-testid="intro-modal"
    >
      <div className="pixel-comic-frame w-full max-w-3xl max-h-[94dvh] flex flex-col overflow-hidden">
        {/* Comic Artwork Panel (full-width 16:9 inside thick ink gutter) */}
        <div
          className={`relative w-full aspect-video overflow-hidden border-b-[4px] border-[#0d0814] ${
            panel.id === 'awakening' && art && !imgFailed[panel.id] ? 'bg-black' : 'bg-[#120c1c]'
          }`}
        >
          {panel.id === 'awakening' && (!art || imgFailed[panel.id]) ? (
            <AwakeningScene />
          ) : art && !imgFailed[panel.id] ? (
            <img
              key={panel.id}
              src={art.src}
              alt={art.alt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed((prev) => ({ ...prev, [panel.id]: true }))}
              className={`w-full h-full object-cover pixel-canvas block${
                panel.id === 'awakening' ? ' object-top animate-awakening-art' : ''
              }`}
            />
          ) : (
            <div
              className="w-full h-full flex flex-col items-center justify-center p-6 text-center"
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, #38234a 0%, #1a1026 60%, #0d0814 100%)',
              }}
            >
              <span
                className="text-ui-10 sm:text-xs tracking-widest pixel-text-shadow"
                style={{ color: panel.accent }}
              >
                {panel.label}
              </span>
            </div>
          )}

          {/* Crisp chapter progress bars top-right inside panel */}
          <div
            className={`absolute top-2.5 right-2.5 items-center gap-1.5 bg-[#0d0814]/82 px-2 py-1.5 shadow-[0_0_0_2px_#0d0814] ${single ? 'hidden' : 'flex'}`}
            aria-label={`Panel ${panelIdx + 1} of ${panels.length}`}
          >
            {panels.map((p, i) => (
              <span
                key={p.id}
                className="h-2 block transition-colors"
                style={{
                  width: i === panelIdx ? '18px' : '8px',
                  backgroundColor: i === panelIdx ? p.accent : '#463959',
                }}
              />
            ))}
          </div>
        </div>

        {/* Classic Cream Comic Caption Plate */}
        <button
          type="button"
          onClick={handleAdvance}
          className="pixel-cream-caption w-full px-3 py-3.5 sm:px-6 sm:py-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#f2b632]"
          aria-label={done ? (isLast ? 'Finish intro' : 'Next panel') : 'Reveal full line'}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <span
              className="text-ui-7 sm:text-ui-9 tracking-widest"
              style={{ color: kickerInk }}
            >
              {panel.label}
            </span>
            <span className="text-ui-6 sm:text-ui-7 text-[#6b5a42] tabular-nums shrink-0">
              {single ? '' : `${panelIdx + 1} / ${panels.length}`}
            </span>
          </div>
          <p
            className="text-ui-8 sm:text-ui-11 text-[#1a1226] leading-[1.95] min-h-[3.9em] whitespace-pre-line"
            data-testid="intro-lines"
          >
            {shown}
            {!done && <span style={{ color: kickerInk }} className="animate-pulse">_</span>}
          </p>
        </button>

        {/* Action Strip (clean ink footer with >=44px mobile controls) */}
        <div className="w-full flex items-center justify-between gap-2 bg-[#1a1126] px-3 py-2.5 sm:px-5 sm:py-3 border-t-[3px] border-[#0d0814]">
          <button
            type="button"
            onClick={onSkip}
            className={`pixel-btn-secondary px-3.5 sm:px-4 min-h-[44px] text-[7.5px] sm:text-ui-9 whitespace-nowrap shrink-0 ${single ? 'invisible' : ''}`}
          >
            {replayOnly ? 'Close' : 'Skip Intro'}
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {!isFirst && (
              <button
                type="button"
                onClick={handleBack}
                className="pixel-btn-secondary px-3.5 sm:px-4 min-h-[44px] text-[7.5px] sm:text-ui-9 whitespace-nowrap shrink-0"
              >
                Back
              </button>
            )}
            <button
              ref={nextBtnRef}
              type="button"
              onClick={handleAdvance}
              className="pixel-btn px-4 sm:px-5 min-h-[44px] text-[7.5px] sm:text-ui-9 whitespace-nowrap shrink-0"
            >
              {isLast ? (single ? 'Continue' : replayOnly ? 'Finish' : 'Descend') : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export interface StoryOverlayProps {
  storyText: boolean;
  defeating?: boolean;
  bossIntro?: BossIntroSnapshot | null;
  storyBanner?: StoryBannerSnapshot | null;
  merchantBubble?: MerchantBubbleSnapshot | null;
  inMerchantRoom?: boolean;
  getAnchor?: (target?: StoryAnchorTarget | null) => { x: number; y: number } | null;
  onDismissBossIntro: () => void;
  onBlip?: (voice: DialogueVoice) => void;
}

/**
 * Shared world-anchored cream pixel speech bubble positioned inside the scaled
 * 16:9 game viewport. Uses requestAnimationFrame to follow moving speakers
 * (hero / boss) smoothly without forcing React re-renders per frame.
 */
const AnchoredSpeechBubble: React.FC<{
  speaker: string;
  text: string;
  triggerKey: string | number;
  voice: DialogueVoice;
  accent: string;
  anchor?: StoryAnchorTarget;
  getAnchor?: (target?: StoryAnchorTarget | null) => { x: number; y: number } | null;
  onBlip?: (voice: DialogueVoice) => void;
  opacity?: number;
  msPerChar?: number;
  progressPct?: number;
  interactiveSkip?: boolean;
  onDismiss?: () => void;
  testId: string;
}> = ({
  speaker,
  text,
  triggerKey,
  voice,
  accent,
  anchor,
  getAnchor,
  onBlip,
  opacity = 1,
  msPerChar = 20,
  progressPct,
  interactiveSkip = false,
  onDismiss,
  testId,
}) => {
  const { shown, done } = useTypewriterText(text, triggerKey, voice, onBlip, msPerChar);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [tailState, setTailState] = useState<{ placement: 'above' | 'below'; tailX: number }>({
    placement: 'above',
    tailX: 110,
  });
  const getAnchorRef = useRef(getAnchor);
  getAnchorRef.current = getAnchor;
  const anchorRef = useRef(anchor);
  anchorRef.current = anchor;

  const updatePosition = () => {
    const el = wrapRef.current;
    const parent = el?.offsetParent as HTMLElement | null;
    if (!el || !parent) return;

    const containerW = parent.clientWidth;
    const containerH = parent.clientHeight;
    if (containerW <= 0 || containerH <= 0) return;

    const world =
      getAnchorRef.current?.(anchorRef.current) ??
      (anchorRef.current
        ? {
            x: anchorRef.current.fallbackX,
            y: anchorRef.current.fallbackY - (anchorRef.current.headOffsetY ?? 12),
          }
        : { x: GAME_W / 2, y: GAME_H * 0.45 });

    const anchorX = (world.x / GAME_W) * containerW;
    const anchorY = (world.y / GAME_H) * containerH;
    const bubbleW = el.offsetWidth || 210;
    const bubbleH = el.offsetHeight || 56;
    const isTinyMobile = containerH < 320;

    const layout = clampBubbleLayout({
      anchorX,
      anchorY,
      bubbleW,
      bubbleH,
      containerW,
      containerH,
      safePadX: 8,
      safeTop: isTinyMobile ? 4 : 62,
      safeBottom: 10,
      gap: 11,
      tailEdgePad: 18,
      allowVerticalOverflow: isTinyMobile,
      beside: anchorRef.current?.kind === 'merchant',
    });

    el.style.left = `${layout.left}px`;
    el.style.top = `${layout.top}px`;
    el.style.visibility = 'visible';

    setTailState((prev) =>
      prev.placement === layout.placement && prev.tailX === layout.tailX
        ? prev
        : { placement: layout.placement, tailX: layout.tailX }
    );
  };

  useLayoutEffect(() => {
    updatePosition();
    let rafId = 0;
    const tick = () => {
      updatePosition();
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [triggerKey, shown]);

  const ink = speakerInkColor(voice, accent);

  const innerContent = (
    <>
      <div className="flex items-center justify-between gap-2 mb-1">
        <span
          className="text-ui-6 sm:text-ui-7 tracking-wider uppercase truncate"
          style={{ color: ink }}
        >
          {speaker}
        </span>
        {interactiveSkip && (
          <span className="text-[5.5px] sm:text-ui-6 text-[#6b5a42] shrink-0">SKIP</span>
        )}
      </div>
      <p className="text-ui-7 sm:text-[8.5px] text-[#1a1226] leading-[1.65] text-left">
        &ldquo;{shown}&rdquo;
        {!done && <span style={{ color: ink }}>_</span>}
      </p>
      {progressPct !== undefined && (
        <div className="w-full h-1 bg-[#d8c9a3] mt-1.5 overflow-hidden">
          <div
            className="h-full transition-[width] duration-75"
            style={{ width: `${progressPct}%`, backgroundColor: ink }}
          />
        </div>
      )}
      <BubbleTail placement={tailState.placement} tailX={tailState.tailX} />
    </>
  );

  return (
    <div
      ref={wrapRef}
      data-testid={testId}
      data-placement={tailState.placement}
      className={`absolute z-30 w-max max-w-[min(238px,68vw)] sm:max-w-[275px] animate-bubble-pop ${
        interactiveSkip ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
      style={{
        left: '0px',
        top: '0px',
        visibility: 'hidden',
        opacity: Math.max(0, Math.min(1, opacity)),
      }}
      aria-live="polite"
    >
      {interactiveSkip ? (
        <button
          type="button"
          onClick={onDismiss}
          className="pixel-cream-bubble relative block w-full px-3 py-2 sm:px-3.5 sm:py-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2b632]"
          aria-label={`${speaker}: ${text}. Click to continue`}
        >
          {innerContent}
        </button>
      ) : (
        <div className="pixel-cream-bubble relative px-3 py-2 sm:px-3.5 sm:py-2.5">
          {innerContent}
        </div>
      )}
    </div>
  );
};

/**
 * Quiet cream comic caption plaque used strictly for biome entrance lines
 * (environment narration rather than a character speaking).
 */
const BiomeCaptionPlaque: React.FC<{
  banner: StoryBannerSnapshot;
  onBlip?: (voice: DialogueVoice) => void;
}> = ({ banner, onBlip }) => {
  const { shown } = useTypewriterText(banner.text, banner.id, 'biome', onBlip, 18);
  const fadeOut = banner.remainingSec < 0.45 ? banner.remainingSec / 0.45 : 1;
  const ink = speakerInkColor('biome', banner.accent);

  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-3 sm:top-[68px] flex justify-center px-3 z-20"
      style={{ opacity: Math.max(0, Math.min(1, fadeOut)) }}
      data-testid="story-banner"
      aria-live="polite"
    >
      <div className="pixel-cream-bubble max-w-sm px-3.5 py-1.5 text-center animate-bubble-pop">
        <div
          className="text-ui-6 sm:text-ui-7 tracking-widest mb-0.5 uppercase"
          style={{ color: ink }}
        >
          {banner.speaker}
        </div>
        <p className="text-ui-7 sm:text-ui-8 text-[#1a1226] leading-relaxed">{shown}</p>
      </div>
    </div>
  );
};

export const StoryOverlay: React.FC<StoryOverlayProps> = ({
  storyText,
  defeating = false,
  bossIntro,
  storyBanner,
  merchantBubble,
  inMerchantRoom,
  getAnchor,
  onDismissBossIntro,
  onBlip,
}) => {
  if (!storyText) return null;

  const bossPct = bossIntro
    ? Math.max(0, Math.min(100, (bossIntro.remainingSec / Math.max(0.1, bossIntro.durationSec)) * 100))
    : 0;
  const bannerFade =
    storyBanner && storyBanner.kind !== 'hero_defeat' && storyBanner.remainingSec < 0.45
      ? storyBanner.remainingSec / 0.45
      : 1;

  if (defeating) {
    if (!storyBanner || storyBanner.kind !== 'hero_defeat') return null;
    return (
      <AnchoredSpeechBubble
        speaker={storyBanner.speaker}
        text={storyBanner.text}
        triggerKey={storyBanner.id}
        voice={storyBanner.voice}
        accent={storyBanner.accent}
        anchor={storyBanner.anchor}
        getAnchor={getAnchor}
        onBlip={onBlip}
        msPerChar={20}
        testId="story-banner"
      />
    );
  }

  return (
    <>
      {bossIntro && (
        <AnchoredSpeechBubble
          speaker={bossIntro.name}
          text={bossIntro.text}
          triggerKey={bossIntro.id}
          voice="boss"
          accent={bossIntro.accent}
          anchor={bossIntro.anchor}
          getAnchor={getAnchor}
          onBlip={onBlip}
          msPerChar={24}
          progressPct={bossPct}
          interactiveSkip
          onDismiss={onDismissBossIntro}
          testId="boss-intro-card"
        />
      )}

      {!bossIntro && inMerchantRoom && merchantBubble && (
        <AnchoredSpeechBubble
          speaker={MERCHANT_NAME}
          text={merchantBubble.text}
          triggerKey={merchantBubble.seq}
          voice="merchant"
          accent={merchantBubble.accent}
          anchor={merchantBubble.anchor}
          getAnchor={getAnchor}
          onBlip={onBlip}
          msPerChar={18}
          testId="merchant-bubble"
        />
      )}

      {!bossIntro && storyBanner && storyBanner.kind === 'biome' && (
        <BiomeCaptionPlaque banner={storyBanner} onBlip={onBlip} />
      )}

      {!bossIntro && storyBanner && storyBanner.kind !== 'biome' && (
        <AnchoredSpeechBubble
          speaker={storyBanner.speaker}
          text={storyBanner.text}
          triggerKey={storyBanner.id}
          voice={storyBanner.voice}
          accent={storyBanner.accent}
          anchor={storyBanner.anchor}
          getAnchor={getAnchor}
          onBlip={onBlip}
          opacity={bannerFade}
          msPerChar={18}
          testId="story-banner"
        />
      )}
    </>
  );
};
