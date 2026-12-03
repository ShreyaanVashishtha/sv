'use client';

import React, { useEffect, useRef, useState } from 'react';

interface WrappedBackgroundProps {
  chapterIndex: number;
}

export function WrappedBackground({ chapterIndex }: WrappedBackgroundProps) {
  const [grainUrl, setGrainUrl] = useState<string>('');
  const [cursor, setCursor] = useState({ x: 0.5, y: 0.4 });
  const targetRef = useRef({ x: 0.5, y: 0.4 });
  const curRef = useRef({ x: 0.5, y: 0.4 });

  // Precompute crisp 1:1 pixel analog halide film grain tile
  useEffect(() => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = ctx.createImageData(size, size);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = (Math.random() + Math.random()) * 0.5;
      const v = Math.floor(r * 255);
      const tint = Math.random() > 0.88;
      d[i] = tint ? Math.min(255, v + 16) : v;
      d[i + 1] = v;
      d[i + 2] = tint ? Math.max(0, v - 14) : v;
      d[i + 3] = 36;
    }
    ctx.putImageData(img, 0, 0);
    setGrainUrl(canvas.toDataURL('image/png'));
  }, []);

  // Smooth spring-damped cursor interaction for the iridescent light ribbons
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetRef.current = {
        x: e.clientX / Math.max(window.innerWidth, 1),
        y: e.clientY / Math.max(window.innerHeight, 1),
      };
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    let raf = 0;
    const tick = () => {
      curRef.current.x += (targetRef.current.x - curRef.current.x) * 0.06;
      curRef.current.y += (targetRef.current.y - curRef.current.y) * 0.06;
      setCursor({
        x: Number(curRef.current.x.toFixed(4)),
        y: Number(curRef.current.y.toFixed(4)),
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  const dx = (cursor.x - 0.5) * 60;
  const dy = (cursor.y - 0.5) * 44;

  const isLightCream = chapterIndex === 1;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-0 pointer-events-none overflow-hidden transition-colors duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isLightCream ? 'bg-[#efece3]' : 'bg-[#121215]'
      }`}
    >
      {/* Chapter 0 & 5: Iconic Reference 1 Diagonal Iridescent Ribbon Wave */}
      {(chapterIndex === 0 || chapterIndex === 5) && (
        <>
          {/* Main luminous sweeping cyan -> cream -> coral -> periwinkle band */}
          <div
            style={{
              transform: `translate3d(${dx * 0.8}px, ${dy * 0.7}px, 0) rotate(-17deg)`,
              background:
                'linear-gradient(102deg, rgba(241,110,90,0.92) 0%, rgba(245,168,125,0.85) 18%, rgba(205,232,136,0.72) 32%, rgba(126,242,248,0.94) 55%, rgba(244,241,234,0.85) 70%, rgba(144,158,255,0.92) 88%, rgba(182,128,245,0.82) 100%)',
              filter: 'blur(48px) saturate(1.25)',
            }}
            className="absolute -left-[22%] -right-[22%] -top-[10%] h-[54vh] min-h-[340px] rounded-[100%] opacity-90 transition-opacity duration-700"
          />
          {/* Crisp bright silk streak core */}
          <div
            style={{
              transform: `translate3d(${-dx * 0.55}px, ${dy * 0.4}px, 0) rotate(-15deg)`,
              background:
                'linear-gradient(95deg, rgba(241,110,90,0.75) 8%, rgba(126,242,248,0.95) 48%, rgba(247,245,238,0.9) 64%, rgba(144,158,255,0.85) 90%)',
              filter: 'blur(26px)',
            }}
            className="absolute -left-[10%] -right-[15%] top-[6%] h-[28vh] min-h-[190px] rounded-[100%] opacity-80"
          />
          {/* Subtle chartreuse/coral lower atmospheric bleed matching Reference 1 */}
          <div
            style={{
              transform: `translate3d(${dx * 0.4}px, ${-dy * 0.3}px, 0)`,
              background:
                'radial-gradient(ellipse 65% 40% at 50% 100%, rgba(143,156,255,0.22) 0%, rgba(241,110,90,0.12) 45%, transparent 80%)',
            }}
            className="absolute inset-0"
          />
        </>
      )}

      {/* Chapter 1: Reference 2 Warm Cream + Optical Halation Bloom */}
      {chapterIndex === 1 && (
        <>
          <div
            style={{
              transform: `translate3d(${dx * 0.7}px, ${dy * 0.7}px, 0)`,
              background:
                'radial-gradient(circle at 30% 35%, rgba(125,242,248,0.52) 0%, rgba(143,156,255,0.32) 38%, transparent 72%)',
              filter: 'blur(54px)',
            }}
            className="absolute -left-24 -top-24 w-[68vw] h-[68vw] max-w-[780px] max-h-[780px] rounded-full"
          />
          <div
            style={{
              transform: `translate3d(${-dx * 0.8}px, ${-dy * 0.6}px, 0)`,
              background:
                'radial-gradient(circle at 65% 65%, rgba(241,110,90,0.55) 0%, rgba(226,145,105,0.34) 40%, transparent 72%)',
              filter: 'blur(54px)',
            }}
            className="absolute -right-20 -bottom-24 w-[68vw] h-[68vw] max-w-[760px] max-h-[760px] rounded-full"
          />
        </>
      )}

      {/* Chapter 2: Obsidian Stage with Sweeping Coral & Cyan Collector Rim */}
      {chapterIndex === 2 && (
        <>
          <div
            style={{
              transform: `translate3d(${dx * 0.75}px, ${dy * 0.6}px, 0) rotate(-22deg)`,
              background:
                'linear-gradient(110deg, rgba(241,110,90,0.52) 0%, rgba(182,128,245,0.45) 45%, rgba(126,242,248,0.55) 100%)',
              filter: 'blur(68px)',
            }}
            className="absolute -left-[15%] right-[10%] top-[18%] h-[46vh] rounded-full opacity-80"
          />
          <div
            style={{
              transform: `translate3d(${-dx * 0.5}px, ${-dy * 0.5}px, 0)`,
              background:
                'radial-gradient(circle at 75% 75%, rgba(126,242,248,0.28) 0%, rgba(143,156,255,0.2) 40%, transparent 72%)',
              filter: 'blur(60px)',
            }}
            className="absolute inset-0"
          />
        </>
      )}

      {/* Chapter 3: Periwinkle / Cyan / Lime Aura */}
      {chapterIndex === 3 && (
        <div
          style={{
            transform: `translate3d(${dx * 0.8}px, ${dy * 0.8}px, 0) rotate(14deg)`,
            background:
              'linear-gradient(105deg, rgba(143,156,255,0.55) 0%, rgba(126,242,248,0.55) 52%, rgba(189,232,117,0.42) 100%)',
            filter: 'blur(72px)',
          }}
          className="absolute -left-[15%] -right-[15%] top-[24%] h-[48vh] rounded-full opacity-75"
        />
      )}

      {/* Chapter 4: Terracotta Coral -> Lilac -> Ice Cyan Atmosphere */}
      {chapterIndex === 4 && (
        <div
          style={{
            transform: `translate3d(${-dx * 0.7}px, ${dy * 0.7}px, 0) rotate(-14deg)`,
            background:
              'linear-gradient(100deg, rgba(241,110,90,0.52) 0%, rgba(182,128,245,0.48) 50%, rgba(126,242,248,0.46) 100%)',
            filter: 'blur(72px)',
          }}
          className="absolute -left-[15%] -right-[15%] top-[20%] h-[50vh] rounded-full opacity-75"
        />
      )}

      {/* Subtle Cursor Spotlight (follows pointer softly across any chapter) */}
      <div
        style={{
          background: isLightCream
            ? `radial-gradient(480px circle at ${(cursor.x * 100).toFixed(1)}% ${(cursor.y * 100).toFixed(1)}%, rgba(125,242,248,0.26), rgba(241,110,90,0.14) 45%, transparent 75%)`
            : `radial-gradient(520px circle at ${(cursor.x * 100).toFixed(1)}% ${(cursor.y * 100).toFixed(1)}%, rgba(125,242,248,0.22), rgba(241,110,90,0.12) 45%, transparent 75%)`,
        }}
        className="absolute inset-0 transition-opacity duration-300"
      />

      {/* Proper Tactile 1:1 Analog Film Grain Tile (never stretched!) */}
      {grainUrl && (
        <div
          className={`absolute inset-0 ${
            isLightCream ? 'opacity-45 mix-blend-multiply' : 'opacity-65 mix-blend-overlay'
          }`}
          style={{
            backgroundImage: `url(${grainUrl})`,
            backgroundRepeat: 'repeat',
            backgroundSize: '256px 256px',
          }}
        />
      )}
    </div>
  );
}
