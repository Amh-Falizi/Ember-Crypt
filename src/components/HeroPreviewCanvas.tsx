import React, { useEffect, useRef } from 'react';
import { ClassId } from '../game/rules';
import { getHeroSpritesForClassAndSlot } from '../game/sprites';

interface HeroPreviewCanvasProps {
  classId: ClassId;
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

    const heroSet = getHeroSpritesForClassAndSlot(classId, slot, useSlotColor);
    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    // Play a brief attack showcase right after picking a class
    let attackTimer = reducedMotion ? 0 : classId === 'rogue' ? 0.34 : 0.36;
    let nextAttackCooldown = 2.4;

    const drawFrame = () => {
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, 24, 24);

      // Subtle grounded pedestal glow & contact shadow
      ctx.save();
      ctx.fillStyle = glowColor ?? '#e86a24';
      ctx.globalAlpha = 0.22;
      ctx.fillRect(4, 17, 16, 4);
      ctx.restore();
      ctx.fillStyle = 'rgba(13, 8, 20, 0.65)';
      ctx.fillRect(7, 18, 10, 3);

      let variant;
      if (attackTimer > 0 && !reducedMotion) {
        const dur = classId === 'rogue' ? 0.34 : 0.36;
        const progress = 1 - attackTimer / dur;
        const af = progress < 0.5 ? 0 : 1;
        variant = heroSet.attackDown[af];
      } else {
        const idleFrame = reducedMotion ? 0 : Math.floor(elapsed * 3.0) % 2;
        variant = heroSet.downIdle[idleFrame];
      }

      const pad = variant.height > 16 ? (variant.height - 16) / 2 : 0;
      const dx = Math.round(12 - variant.width / 2);
      const dy = Math.round(20 - variant.height + pad);
      ctx.drawImage(variant.canvas, dx, dy);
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
  }, [classId, slot, useSlotColor, glowColor]);

  return (
    <canvas
      ref={canvasRef}
      width={24}
      height={24}
      aria-label={`${classId} animated preview`}
      className={`pixel-canvas block ${className}`}
    />
  );
};
