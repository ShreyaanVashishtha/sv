'use client';

import React, { useEffect, useRef } from 'react';

interface WrapEffectHandle {
  set: (options: Record<string, unknown>) => void;
  pause: () => void;
  resume: () => void;
  destroy: () => void;
}

export function PortfolioBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let effect: WrapEffectHandle | null = null;
    let lastUpdate = 0;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const handlePointerMove = (e: PointerEvent) => {
      if (!effect || prefersReducedMotion) return;
      const now = performance.now();
      if (now - lastUpdate < 50) return;
      lastUpdate = now;

      const nx = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
      const ny = e.clientY / Math.max(window.innerHeight, 1) - 0.5;

      // Subtly steer the heat source angle and fold with pointer movement.
      effect.set({
        turn: nx * 36,
        warp: 0.14 + Math.abs(ny) * 0.28,
      });
    };

    (async () => {
      const { wrap } = await import('@/lib/ittybitty/wrap.js');
      if (cancelled || !canvasRef.current) return;

      effect = wrap(canvasRef.current, {
        look: 'arcs',
        palette: 'violet',
        colors: [
          [0, '#1c1c1c'],
          [0.3, '#4d44c4'],
          [0.5, '#6aa0b0'],
          [0.7, '#557a1c'],
          [1, '#c2efe4'],
        ],
        speed: 1,
        heat: 1.05,
        scale: 1,
        turn: 0,
        warp: 0.14,
        grain: 1.25,
        mirror: true,
        dpr: 2,
        adaptive: true,
      }) as WrapEffectHandle;

      window.addEventListener('pointermove', handlePointerMove, {
        passive: true,
      });
    })();

    return () => {
      cancelled = true;
      window.removeEventListener('pointermove', handlePointerMove);
      if (effect) {
        effect.destroy();
        effect = null;
      }
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#1c1c1c]"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} aria-hidden="true" className="w-full h-full block" />
      {/* Subtle scrim so bright iridescent bands keep foreground typography crisp */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 90% 85% at 50% 42%, rgba(16, 16, 20, 0.18) 0%, rgba(16, 16, 20, 0.58) 100%)',
        }}
      />
    </div>
  );
}
