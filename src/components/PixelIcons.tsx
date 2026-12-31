import React from 'react';
import { ClassId, PowerUpId, UpgradeId } from '../game/rules';

export const PixelHeart: React.FC<{ state: 'full' | 'half' | 'empty'; className?: string }> = ({
  state,
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 9 8" className={className} shapeRendering="crispEdges" aria-hidden="true">
    {/* Dark outer silhouette */}
    <path
      d="M1 1h2v1h1v1h1V2h1V1h2v1h1v2H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V2h1V1z"
      fill="#0d0814"
    />
    {/* Empty hollow socket */}
    <path
      d="M2 2h1v1h1v1h1V3h1V2h1v2H6v1H5v1H4V5H3V4H2V2z"
      fill="#2e223d"
    />
    {/* Left half fill */}
    {(state === 'full' || state === 'half') && (
      <>
        <path d="M1 2h2v1h1v1h1v3H4V6H3V5H2V4H1V2z" fill="#c92a3e" />
        <rect x="2" y="2" width="1" height="1" fill="#f4eedc" />
        <rect x="1" y="3" width="1" height="1" fill="#e86a24" />
      </>
    )}
    {/* Right half fill */}
    {state === 'full' && (
      <path d="M5 3h1V2h2v2H7v1H6v1H5V3z" fill="#c92a3e" />
    )}
  </svg>
);

export const PixelCoin: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 8 8" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <path d="M2 0h4v1h1v1h1v4H7v1H6v1H2V7H1V6H0V2h1V1h1V0z" fill="#0d0814" />
    <path d="M2 1h4v1h1v4H6v1H2V6H1V2h1V1z" fill="#f7cf4f" />
    <rect x="2" y="2" width="1" height="1" fill="#fff8e7" />
    <rect x="4" y="2" width="1" height="4" fill="#e86a24" />
    <rect x="3" y="5" width="2" height="1" fill="#e86a24" />
  </svg>
);

/** One of the five Ember stones, or its empty socket. */
export const PixelStone: React.FC<{ color: string; lit: boolean; className?: string }> = ({
  color,
  lit,
  className = 'w-4 h-4',
}) => (
  <svg viewBox="0 0 8 10" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <path d="M3 0h2v1h1v1h1v2h1v2H7v2H6v1H5v1H3V9H2V8H1V6H0V4h1V2h1V1h1z" fill="#0d0814" />
    <path
      d="M3 1h2v1h1v2h1v2H6v2H5v1H3V8H2V6H1V4h1V2h1z"
      fill={lit ? color : '#2e223d'}
    />
    {lit && (
      <>
        <path d="M3 2h1v2H3v2H2V4h1z" fill="#ffffff" opacity="0.75" />
        <path d="M5 6h1v1H5v1H4V7h1z" fill="#0d0814" opacity="0.35" />
      </>
    )}
  </svg>
);

export const PixelSkull: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 8 8" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <path d="M2 0h4v1h1v4H6v2H2V5H1V1h1V0z" fill="#0d0814" />
    <path d="M2 1h4v4H5v1H3V5H2V1z" fill="#f4eedc" />
    <rect x="2" y="3" width="1" height="1" fill="#0d0814" />
    <rect x="5" y="3" width="1" height="1" fill="#0d0814" />
    <rect x="3" y="5" width="2" height="1" fill="#9ea2b8" />
  </svg>
);

export const PixelSoundIcon: React.FC<{ muted: boolean; className?: string }> = ({
  muted,
  className = 'w-4 h-4',
}) => (
  <svg viewBox="0 0 9 9" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <path d="M0 3h2l2-2h1v7H4L2 6H0V3z" fill="#f4eedc" />
    {muted ? (
      <path d="M6 3h1v1h1V3h1v1H8v1h1v1H8V5H7v1H6V5h1V4H6V3z" fill="#c92a3e" />
    ) : (
      <>
        <rect x="6" y="3" width="1" height="3" fill="#f7cf4f" />
        <rect x="8" y="2" width="1" height="5" fill="#e86a24" />
      </>
    )}
  </svg>
);

export const PixelMusicIcon: React.FC<{ muted: boolean; className?: string }> = ({
  muted,
  className = 'w-4 h-4',
}) => (
  <svg viewBox="0 0 9 9" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <path
      d="M3 1h5v2H4v4H3V1zm4 1h1v4H7V2z"
      fill={muted ? '#6b5d7a' : '#f4eedc'}
    />
    <rect x="1" y="6" width="3" height="2" fill={muted ? '#6b5d7a' : '#f7cf4f'} />
    <rect x="5" y="5" width="3" height="2" fill={muted ? '#6b5d7a' : '#e86a24'} />
    {muted && (
      <path
        d="M1 1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H7V7H6V6H5V5H4V4H3V3H2V2H1V1z"
        fill="#c92a3e"
      />
    )}
  </svg>
);

export const PixelPauseIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 8 8" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="1" y="1" width="2" height="6" fill="#f4eedc" />
    <rect x="5" y="1" width="2" height="6" fill="#f4eedc" />
  </svg>
);

export const PixelCrtIcon: React.FC<{ active: boolean; className?: string }> = ({
  active,
  className = 'w-4 h-4',
}) => (
  <svg viewBox="0 0 9 8" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="0" y="0" width="9" height="7" fill={active ? '#f7cf4f' : '#6b5d7a'} />
    <rect x="1" y="1" width="7" height="5" fill="#1c1428" />
    <rect x="1" y="2" width="7" height="1" fill={active ? '#e86a24' : '#463959'} />
    <rect x="1" y="4" width="7" height="1" fill={active ? '#e86a24' : '#463959'} />
    <rect x="2" y="7" width="5" height="1" fill={active ? '#f7cf4f' : '#6b5d7a'} />
  </svg>
);

export const PixelGearIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 9 9" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <path
      d="M3 0h3v1h1v1h1v1h1v3H8v1H7v1H6v1H3V8H2V7H1V6H0V3h1V2h1V1h1V0z"
      fill="#0d0814"
    />
    <path
      d="M4 1h1v1h1V1h1v2h1v1H7v1h1v2H6V6H5v2H4V6H3v1H1V5h1V4H1V3h2V1h1z"
      fill="#f4eedc"
    />
    <rect x="3" y="3" width="3" height="3" fill="#1c1428" />
    <rect x="4" y="4" width="1" height="1" fill="#f7cf4f" />
  </svg>
);

export const PixelUpgradeIcon: React.FC<{ id: UpgradeId; className?: string }> = ({
  id,
  className = 'w-8 h-8',
}) => {
  switch (id) {
    case 'twin_slash':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M1 9l2-2 1 1-2 2H1V9z" fill="#a46033" />
          <path d="M3 7l6-6h2v2L5 9 3 7z" fill="#f4eedc" />
          <path d="M9 9l2 2h-1l-2-2 1 0z" fill="#a46033" />
          <path d="M7 9L1 3V1h2l6 6-2 2z" fill="#f7cf4f" />
        </svg>
      );
    case 'flame_trail':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M5 1h2v2h1v1h1v2h1v3H9v1H8v1H4v-1H3V9H2V6h1V4h1V3h1V1z" fill="#e86a24" />
          <path d="M5 4h2v2h1v3H7v1H5V9H4V6h1V4z" fill="#f7cf4f" />
          <rect x="5" y="7" width="2" height="2" fill="#f4eedc" />
        </svg>
      );
    case 'vampiric_blade':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M2 10l2-2-1-1-2 2v1h1z" fill="#6b5d7a" />
          <path d="M4 7l5-5h2v2L6 9 4 7z" fill="#c92a3e" />
          <rect x="8" y="3" width="2" height="1" fill="#f4eedc" />
          <rect x="9" y="7" width="2" height="2" fill="#c92a3e" />
        </svg>
      );
    case 'swift_boots':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M4 2h4v5h3v3H3V6h1V2z" fill="#6de058" />
          <rect x="3" y="9" width="8" height="2" fill="#2c8c4f" />
          <rect x="1" y="4" width="2" height="1" fill="#f4eedc" />
          <rect x="0" y="6" width="2" height="1" fill="#f4eedc" />
        </svg>
      );
    case 'chain_lightning':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M6 1h3L6 5h3l-5 6 1-5H2l4-5z" fill="#38b6d6" />
          <path d="M6 2h1L5 5h2l-2 4 1-3H4l2-4z" fill="#f4eedc" />
        </svg>
      );
    case 'max_heart':
      return <PixelHeart state="full" className={className} />;
    case 'iron_edge':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M2 9h2v2H2V9z" fill="#a46033" />
          <path d="M3 7h2v2H3V7z" fill="#f7cf4f" />
          <path d="M5 5h2v2H5V5zM7 3h2v2H7V3zM9 1h2v2H9V1z" fill="#f4eedc" />
          <path d="M6 3h1v2H6V3zM8 1h1v2H8V1z" fill="#e86a24" />
        </svg>
      );
    case 'quick_dash':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M2 4h3v4H2V4z" fill="#463959" />
          <path d="M5 3h3v6H5V3z" fill="#8d48c4" />
          <path d="M8 2h3v8H8V2z" fill="#f4eedc" />
        </svg>
      );
    case 'searing_brand':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M5 1h2v2h2v2h1v4H9v1H8v1H4v-1H3V9H2V5h1V3h2V1z" fill="#c92a3e" />
          <path d="M5 3h2v2h1v4H7v1H5V9H4V5h1V3z" fill="#e86a24" />
          <rect x="5" y="6" width="2" height="2" fill="#f7cf4f" />
          <rect x="5" y="7" width="1" height="1" fill="#f4eedc" />
        </svg>
      );
    case 'frostbite':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M5 1h2v4h4v2H7v4H5V7H1V5h4V1z" fill="#38b6d6" />
          <path d="M2 2h2v2H2V2zm6 0h2v2H8V2zM2 8h2v2H2V8zm6 0h2v2H8V8z" fill="#9ea2b8" />
          <rect x="5" y="5" width="2" height="2" fill="#f4eedc" />
        </svg>
      );
    case 'wrath':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M1 1h2v3h1v1h4V4h1V1h2v4h-1v1H9v2H8v2H4V8H3V6H2V5H1V1z" fill="#c92a3e" />
          <rect x="4" y="5" width="4" height="2" fill="#f7cf4f" />
          <rect x="5" y="6" width="2" height="2" fill="#f4eedc" />
        </svg>
      );
    case 'ricochet':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M1 9h2v2H1V9zM3 7h2v2H3V7zM5 5h2v2H5V5z" fill="#f7cf4f" />
          <path d="M6 3h2v2H6V3zM8 1h3v3H9V3H8V1z" fill="#f4eedc" />
          <path d="M7 7h2v2H7V7zM9 9h2v2H9V9z" fill="#e86a24" />
        </svg>
      );
    case 'frost_nova':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M5 1h2v2h2v2h2v2H9v2H7v2H5V9H3V7H1V5h2V3h2V1z" fill="#38b6d6" />
          <path d="M5 3h2v2h2v2H7v2H5V7H3V5h2V3z" fill="#9cecff" />
          <rect x="5" y="5" width="2" height="2" fill="#f4eedc" />
        </svg>
      );
    case 'combo_guard':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M2 1h8v5H9v2H8v1H7v1H5V9H4V8H3V6H2V1z" fill="#f7cf4f" />
          <path d="M3 2h6v4H8v1H7v1H5V7H4V6H3V2z" fill="#38b6d6" />
          <rect x="5" y="3" width="2" height="4" fill="#f4eedc" />
          <rect x="4" y="4" width="4" height="1" fill="#f4eedc" />
        </svg>
      );
    case 'echo_dash':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M1 5h3v2H1V5zM2 3h2v1H2V3zM2 8h2v1H2V8z" fill="#e86a24" />
          <path d="M4 3h3v6H4V3z" fill="#f7cf4f" />
          <path d="M7 2h2v2h2v4H9v2H7V2z" fill="#f4eedc" />
        </svg>
      );
    case 'ember_ward':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M4 4h4v5H4V4z" fill="#9ea2b8" />
          <path d="M5 3h2v2H5V3z" fill="#f4eedc" />
          <path d="M0 5h3v3H0V5zM9 2h3v3H9V2zM8 9h3v3H8V9z" fill="#e86a24" />
          <path d="M1 6h1v1H1V6zM10 3h1v1h-1V3zM9 10h1v1H9v-1z" fill="#f7cf4f" />
        </svg>
      );
    case 'thornmail':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M2 2h8v5H9v2H8v1H4V9H3V7H2V2z" fill="#3f7a3a" />
          <path d="M3 3h6v4H8v2H4V7H3V3z" fill="#6de058" />
          <path d="M0 4h2v1H0V4zM10 4h2v1h-2V4zM5 0h2v2H5V0zM1 9h2v1H1V9zM9 9h2v1H9V9z" fill="#f4eedc" />
        </svg>
      );
    case 'patient_blade':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M8 1h3v3h-1v1H9v1H8v1H7v1H5V6h1V5h1V4h1V1z" fill="#f4eedc" />
          <path d="M3 6h2v2h2v2H5V9H4V8H3V6z" fill="#f7cf4f" />
          <path d="M1 9h2v2H1V9z" fill="#8d48c4" />
          <path d="M1 1h3v1H1V1zM1 3h2v1H1V3z" fill="#f7cf4f" />
        </svg>
      );
    case 'executioner':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M5 1h2v10H5V1z" fill="#7a4a2b" />
          <path d="M7 2h3v1h1v4h-1v1H7V2z" fill="#9ea2b8" />
          <path d="M2 3h3v4H2V3z" fill="#6b5d7a" />
          <path d="M10 3h1v4h-1V3z" fill="#c92a3e" />
        </svg>
      );
    case 'battle_mend':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M2 2h3v1h2V2h3v1h1v3h-1v1H9v1H8v1H7v1H5V9H4V8H3V7H2V6H1V3h1V2z" fill="#ff6b81" />
          <path d="M5 4h2v1h1v2H7v1H5V7H4V5h1V4z" fill="#f4eedc" />
        </svg>
      );
    case 'falling_embers':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M8 0h3v2h-1v1H9v1H8V0zM4 2h2v2H5v1H4V2z" fill="#e86a24" />
          <path d="M5 5h3v1h1v3H8v1H4V9H3V7h1V6h1V5z" fill="#c92a3e" />
          <path d="M5 7h2v2H5V7z" fill="#f7cf4f" />
          <path d="M1 11h10v1H1v-1z" fill="#463959" />
        </svg>
      );
    case 'rising_fury':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M1 10h10v1H1v-1zM1 8h10v1H1V8z" fill="#463959" />
          <path d="M2 8h6v1H2V8zM2 10h8v1H2v-1z" fill="#ff7a2e" />
          <path d="M6 0h1v1h1v1h1v1h1v2H8v2H5V5H3V3h1V2h1V1h1V0z" fill="#e86a24" />
          <path d="M6 2h1v1h1v1H7v2H6V4H5V3h1V2z" fill="#f7cf4f" />
        </svg>
      );
    case 'unleashed':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M5 0h2v2H5V0zM5 10h2v2H5v-2zM0 5h2v2H0V5zM10 5h2v2h-2V5z" fill="#a86be0" />
          <path d="M1 1h2v1h1v1H3v1H2V3H1V1zM9 1h2v2h-1v1H9V3H8V2h1V1zM1 9h1V8h1v1h1v1H3v1H1V9zM8 9h1V8h1v1h1v2H9v-1H8V9z" fill="#8d48c4" />
          <path d="M5 3h2v1h1v1h1v2H8v1H7v1H5V8H4V7H3V5h1V4h1V3z" fill="#f4eedc" />
          <path d="M5 5h2v2H5V5z" fill="#c92a3e" />
        </svg>
      );
    case 'gilded_greed':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M3 1h6v1h1v1h1v6h-1v1H9v1H3v-1H2V9H1V3h1V2h1V1z" fill="#f7cf4f" />
          <path d="M3 2h6v8H3V2z" fill="#e86a24" />
          <rect x="4" y="3" width="4" height="6" fill="#f7cf4f" />
          <rect x="5" y="4" width="2" height="4" fill="#fff3b0" />
        </svg>
      );
  }
};

export const PixelPowerUpIcon: React.FC<{ id: PowerUpId; className?: string }> = ({
  id,
  className = 'w-4 h-4',
}) => {
  switch (id) {
    case 'fury':
      return (
        <svg viewBox="0 0 10 10" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M4 0h2v1h1v1h1v1h1v4H8v1H7v1H6v1H4V9H3V8H2V7H1V3h1V2h1V1h1V0z" fill="#0d0814" />
          <path d="M4 1h2v1h1v1h1v4H7v1H3V7H2V3h1V2h1V1z" fill="#e86a24" />
          <path d="M4 3h2v3H4V3z" fill="#f7cf4f" />
          <rect x="4" y="4" width="2" height="2" fill="#f4eedc" />
        </svg>
      );
    case 'haste':
      return (
        <svg viewBox="0 0 10 10" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M4 0h4v4H6v1h2v2H6v1H4v2H2V7h1V5H0V3h2V2h1V1h1V0z" fill="#0d0814" />
          <path d="M4 1h3v2H5v1h3v1H5v2H4v1H3V5H1V4h2V2h1V1z" fill="#f7cf4f" />
          <rect x="3" y="2" width="2" height="2" fill="#f4eedc" />
        </svg>
      );
    case 'overcharge':
      return (
        <svg viewBox="0 0 10 10" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M4 0h2v2h2v2h2v2H8v2H6v2H4V8H2V6H0V4h2V2h2V0z" fill="#0d0814" />
          <path d="M4 1h2v2h2v2H6v2H4V5H2V3h2V1z" fill="#8d48c4" />
          <rect x="4" y="3" width="2" height="2" fill="#f4eedc" />
          <rect x="3" y="4" width="4" height="1" fill="#38b6d6" />
        </svg>
      );
    case 'frost':
      return (
        <svg viewBox="0 0 10 10" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M4 0h2v3h3v2H6v3H4V5H1V3h3V0z" fill="#0d0814" />
          <path d="M4 1h2v3h3v2H6v3H4V6H1V4h3V1z" fill="#38b6d6" />
          <rect x="4" y="4" width="2" height="2" fill="#f4eedc" />
        </svg>
      );
    case 'wrath':
      return (
        <svg viewBox="0 0 10 10" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M1 0h2v2h1v1h2V2h1V0h2v4H8v3H7v2H3V7H2V4H1V0z" fill="#0d0814" />
          <path d="M1 1h2v3h4V1h2v3H8v3H6v1H4V7H2V4H1V1z" fill="#c92a3e" />
          <rect x="4" y="4" width="2" height="2" fill="#f4eedc" />
          <rect x="2" y="2" width="1" height="1" fill="#f7cf4f" />
          <rect x="7" y="2" width="1" height="1" fill="#f7cf4f" />
        </svg>
      );
  }
};

export const PixelClassIcon: React.FC<{ id: ClassId; className?: string }> = ({
  id,
  className = 'w-6 h-6',
}) => {
  switch (id) {
    case 'knight':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M8 1h3v3L6 9 3 6l5-5z" fill="#0d0814" />
          <path d="M9 1h2v2L5 9 4 8l5-7z" fill="#9ea2b8" />
          <path d="M8 2h2v1L5 8H4l4-6z" fill="#f4eedc" />
          <rect x="2" y="6" width="5" height="2" fill="#f7cf4f" />
          <rect x="1" y="9" width="2" height="2" fill="#a46033" />
          <rect x="3" y="8" width="1" height="1" fill="#6e3c24" />
        </svg>
      );
    case 'rogue':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M1 3h2l3 3-1 1-3-3H1V3z" fill="#f4eedc" />
          <rect x="1" y="5" width="2" height="1" fill="#f7cf4f" />
          <rect x="0" y="6" width="2" height="2" fill="#6e3c24" />
          <path d="M11 3H9L6 6l1 1 3-3h1V3z" fill="#f4eedc" />
          <rect x="9" y="5" width="2" height="1" fill="#f7cf4f" />
          <rect x="10" y="6" width="2" height="2" fill="#6e3c24" />
        </svg>
      );
    case 'mage':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <rect x="5" y="4" width="2" height="7" fill="#a46033" />
          <rect x="5" y="5" width="1" height="6" fill="#6e3c24" />
          <rect x="4" y="1" width="4" height="4" fill="#0d0814" />
          <rect x="4" y="2" width="4" height="2" fill="#38b6d6" />
          <rect x="5" y="1" width="2" height="4" fill="#38b6d6" />
          <rect x="5" y="2" width="2" height="2" fill="#f4eedc" />
        </svg>
      );
    case 'archer':
      return (
        <svg viewBox="0 0 12 12" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <path d="M3 1h2v1h1v2h1v4H6v2H5v1H3v-1h1V8h1V4H4V2H3V1z" fill="#a46033" />
          <rect x="3" y="2" width="1" height="8" fill="#f4eedc" />
          <rect x="2" y="5" width="8" height="2" fill="#e86a24" />
          <path d="M9 4h1v1h1v2h-1v1H9V4z" fill="#f4eedc" />
        </svg>
      );
  }
};

export const EmberCryptLogo: React.FC<{ className?: string }> = ({
  className = 'w-full max-w-[460px] h-auto',
}) => (
  <svg
    viewBox="0 0 260 70"
    className={className}
    shapeRendering="crispEdges"
    role="img"
    aria-label="Ember Crypt"
  >
    <defs>
      <linearGradient id="emberTitleGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fff3b0" />
        <stop offset="46%" stopColor="#f7cf4f" />
        <stop offset="52%" stopColor="#e86a24" />
        <stop offset="100%" stopColor="#c92a3e" />
      </linearGradient>
    </defs>

    {/* Pixel flame crest above title */}
    <rect x="122" y="2" width="16" height="4" fill="#0d0814" />
    <rect x="126" y="0" width="8" height="4" fill="#e86a24" />
    <rect x="128" y="2" width="4" height="6" fill="#f7cf4f" />
    <rect x="124" y="4" width="12" height="6" fill="#e86a24" />
    <rect x="128" y="5" width="4" height="4" fill="#f4eedc" />
    <rect x="120" y="9" width="20" height="3" fill="#6b5d7a" />
    <rect x="124" y="10" width="12" height="1" fill="#9ea2b8" />

    {/* Sword divider bars */}
    <rect x="26" y="10" width="90" height="2" fill="#6b5d7a" />
    <rect x="26" y="12" width="90" height="2" fill="#0d0814" />
    <rect x="144" y="10" width="90" height="2" fill="#6b5d7a" />
    <rect x="144" y="12" width="90" height="2" fill="#0d0814" />

    {/* Heavy pixel shadow + main wordmark */}
    <text
      x="130"
      y="43"
      textAnchor="middle"
      fontFamily="'Press Start 2P', monospace"
      fontSize="24"
      fill="#0d0814"
      dx="3"
      dy="4"
      aria-hidden="true"
    >
      EMBER
    </text>
    <text
      x="130"
      y="43"
      textAnchor="middle"
      fontFamily="'Press Start 2P', monospace"
      fontSize="24"
      fill="url(#emberTitleGrad)"
      stroke="#0d0814"
      strokeWidth="5"
      paintOrder="stroke fill"
      aria-hidden="true"
    >
      EMBER
    </text>

    <text
      x="130"
      y="64"
      textAnchor="middle"
      fontFamily="'Press Start 2P', monospace"
      fontSize="16"
      letterSpacing="3"
      fill="#0d0814"
      dx="2"
      dy="3"
      aria-hidden="true"
    >
      CRYPT
    </text>
    <text
      x="130"
      y="64"
      textAnchor="middle"
      fontFamily="'Press Start 2P', monospace"
      fontSize="16"
      letterSpacing="3"
      fill="#f4eedc"
      stroke="#0d0814"
      strokeWidth="4"
      paintOrder="stroke fill"
      aria-hidden="true"
    >
      CRYPT
    </text>
  </svg>
);
