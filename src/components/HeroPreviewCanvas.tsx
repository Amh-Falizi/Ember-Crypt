import type { WeaponId } from '../game/weapons';
import React, { useEffect, useRef } from 'react';
import { ClassId } from '../game/rules';
import { getAttackFrame, getHeroSpritesForClassAndSlot, HERO_FRAME_SIZE } from '../game/heroSprites';

interface HeroPreviewCanvasProps {
  classId: ClassId;
  weapon?: WeaponId;
  slot?: number;
  useSlotColor?: boolean;
  glowColor?: string;
  className?: string;
}

/**
 * Crisp pixelated live preview of the selected hero's idle and attack sprites.
 */
export const HeroPreviewCanvas: React.FC<HeroPreviewCanvasProps> = ({
  classId,
  weapon,
  slot = 0,
  useSlotColor = false,
  glowColor,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const heroSet = getHeroSpritesForClassAndSlot(classId, slot, useSlotColor, weapon);
    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    // Play a brief attack showcase right after picking a class
    let attackTimer = reducedMotion ? 0 : classId === 'rogue' ? 0.34 : 0.36;
    let nextAttackCooldown = 2.4;

    const drawFrame = () => {
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, HERO_FRAME_SIZE, HERO_FRAME_SIZE);

      // Subtle grounded pedestal glow & contact shadow
      ctx.save();
      ctx.fillStyle = glowColor ?? '#e86a24';
      ctx.globalAlpha = 0.22;
      ctx.fillRect(4, 24, 24, 5);
      ctx.restore();
      ctx.fillStyle = 'rgba(13, 8, 20, 0.65)';
      ctx.fillRect(9, 25, 14, 3);

      let variant;
      if (attackTimer > 0 && !reducedMotion) {
        const dur = classId === 'rogue' ? 0.34 : 0.36;
        const progress = 1 - attackTimer / dur;
        variant = getAttackFrame(heroSet.attackDown, progress);
      } else {
        const idleFrame = reducedMotion ? 0 : Math.floor(elapsed * 3.0) % 2;
        variant = heroSet.downIdle[idleFrame];
      }

      const offset = (HERO_FRAME_SIZE - variant.width) / 2;
      ctx.drawImage(variant.canvas, offset, offset + 3);
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;

      if (!reducedMotion) {
        if (attackTimer > 0) {
          attackTimer = Math.max(0, attackTimer - dt);
        } else {
          nextAttackCooldown -= dt;
          if (nextAttackCooldown <= 0) {
            attackTimer = classId === 'rogue' ? 0.34 : 0.36;
            nextAttackCooldown = 2.6;
          }
        }
      }

      drawFrame();
      if (!reducedMotion) {
        rafId = requestAnimationFrame(loop);
      }
    };

    drawFrame();
    if (!reducedMotion) {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [classId, weapon, slot, useSlotColor, glowColor]);

  return (
    <canvas
      ref={canvasRef}
      width={HERO_FRAME_SIZE}
      height={HERO_FRAME_SIZE}
      aria-label={`${classId} animated preview`}
      className={`pixel-canvas block ${className}`}
    />
  );
};
