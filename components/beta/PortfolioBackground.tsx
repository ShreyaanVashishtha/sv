'use client';

import React, { useEffect, useRef, useState } from 'react';

export function PortfolioBackground() {
  const [fineGrainUrl, setFineGrainUrl] = useState('');
  const [coarseGrainUrl, setCoarseGrainUrl] = useState('');
  const [cursor, setCursor] = useState({ x: 0.52, y: 0.34, active: 0 });
  const [scrollProg, setScrollProg] = useState(0);

  const targetRef = useRef({ x: 0.52, y: 0.34, active: 0 });
  const curRef = useRef({ x: 0.52, y: 0.34, active: 0 });

  // Generate heavy dual-layer 1:1 analog halide film grain textures
  useEffect(() => {
    // 1. High-density fine silver halide grain (256x256)
    const size1 = 256;
    const c1 = document.createElement('canvas');
    c1.width = size1;
    c1.height = size1;
    const ctx1 = c1.getContext('2d');
    if (ctx1) {
      const img = ctx1.createImageData(size1, size1);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = (Math.random() + Math.random()) * 0.5;
        const v = Math.floor(r * 255);
        const tint = Math.random() > 0.84;
        d[i] = tint ? Math.min(255, v + 22) : v;
        d[i + 1] = v;
        d[i + 2] = tint ? Math.max(0, v - 18) : v;
        d[i + 3] = 56; // Heavy, tactile film stipple
      }
      ctx1.putImageData(img, 0, 0);
      setFineGrainUrl(c1.toDataURL('image/png'));
    }

    // 2. Subtle coarser 35mm grain clumps (192x192 rendered at 320px tile)
    const size2 = 192;
    const c2 = document.createElement('canvas');
    c2.width = size2;
    c2.height = size2;
    const ctx2 = c2.getContext('2d');
    if (ctx2) {
      const img = ctx2.createImageData(size2, size2);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = Math.random() > 0.5 ? 235 : 15;
        d[i] = v;
        d[i + 1] = v;
        d[i + 2] = v;
        d[i + 3] = Math.floor(Math.random() * 28);
      }
      ctx2.putImageData(img, 0, 0);
      setCoarseGrainUrl(c2.toDataURL('image/png'));
    }
  }, []);

  // Track cursor and scroll smoothly for live ribbon morphing + cursor bloom
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onScroll = () => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      setScrollProg(window.scrollY / max);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (reduced) {
      return () => window.removeEventListener('scroll', onScroll);
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetRef.current = {
        x: e.clientX / Math.max(window.innerWidth, 1),
        y: e.clientY / Math.max(window.innerHeight, 1),
        active: 1,
      };
    };

    const onLeave = () => {
      targetRef.current.active = 0;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    let raf = 0;
    const tick = () => {
      curRef.current.x += (targetRef.current.x - curRef.current.x) * 0.07;
      curRef.current.y += (targetRef.current.y - curRef.current.y) * 0.07;
      curRef.current.active += (targetRef.current.active - curRef.current.active) * 0.05;
      setCursor({
        x: Number(curRef.current.x.toFixed(4)),
        y: Number(curRef.current.y.toFixed(4)),
        active: Number(curRef.current.active.toFixed(3)),
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const dx = (cursor.x - 0.5) * 75;
  const dy = (cursor.y - 0.5) * 55;
  const rotShift = scrollProg * 28 - 17;
  const verticalWaveOffset = Math.sin(scrollProg * Math.PI * 2) * 10;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#111114]"
    >
      {/* Primary Sweeping Iridescent Ribbon (shifts angle & drifts organically on scroll + cursor) */}
      <div
        style={{
          transform: `translate3d(${dx * 0.85}px, ${dy * 0.75 + verticalWaveOffset}px, 0) rotate(${rotShift}deg)`,
          background:
            'linear-gradient(102deg, rgba(241,110,90,0.88) 0%, rgba(245,168,125,0.82) 18%, rgba(205,232,136,0.68) 34%, rgba(126,242,248,0.92) 55%, rgba(244,241,234,0.88) 70%, rgba(144,158,255,0.88) 88%, rgba(182,128,245,0.78) 100%)',
          filter: 'blur(52px) saturate(1.28)',
        }}
        className="absolute -left-[22%] -right-[22%] -top-[6%] h-[54vh] min-h-[340px] rounded-[100%] opacity-85"
      />

      {/* Blooming Highlight Silk Core (intense cream-cyan mist bloom) */}
      <div
        style={{
          transform: `translate3d(${-dx * 0.6}px, ${dy * 0.45 - verticalWaveOffset}px, 0) rotate(${rotShift + 3}deg)`,
          background:
            'linear-gradient(95deg, rgba(241,110,90,0.65) 10%, rgba(126,242,248,0.92) 45%, rgba(255,252,245,0.94) 62%, rgba(144,158,255,0.82) 90%)',
          filter: 'blur(30px)',
        }}
        className="absolute -left-[8%] -right-[12%] top-[7%] h-[26vh] min-h-[180px] rounded-[100%] opacity-75 mix-blend-screen"
      />

      {/* Secondary Counter-Flow Lower Ribbon (reacts oppositely on scroll for depth) */}
      <div
        style={{
          transform: `translate3d(${-dx * 0.7}px, ${-dy * 0.55}px, 0) rotate(${-rotShift * 0.6}deg)`,
          background:
            'radial-gradient(ellipse 70% 45% at 65% 85%, rgba(143,156,255,0.34) 0%, rgba(241,110,90,0.22) 45%, rgba(125,242,248,0.16) 70%, transparent 90%)',
          filter: 'blur(56px)',
        }}
        className="absolute -left-[15%] -right-[15%] bottom-[-12%] h-[52vh] rounded-[100%]"
      />

      {/* Interactive Cursor Optical Bloom Flare (mist-filter highlight following pointer) */}
      <div
        style={{
          background: `radial-gradient(460px circle at ${(cursor.x * 100).toFixed(1)}% ${(cursor.y * 100).toFixed(1)}%, rgba(255,250,242,${(0.2 + cursor.active * 0.14).toFixed(3)}), rgba(125,242,248,${(0.22 + cursor.active * 0.14).toFixed(3)}) 28%, rgba(241,110,90,${(0.14 + cursor.active * 0.1).toFixed(3)}) 55%, transparent 78%)`,
        }}
        className="absolute inset-0 mix-blend-screen"
      />

      {/* Heavy Dual-Layer 1:1 Analog Film Grain */}
      {fineGrainUrl && (
        <div
          className="absolute inset-0 opacity-85 mix-blend-overlay"
          style={{
            backgroundImage: `url(${fineGrainUrl})`,
            backgroundRepeat: 'repeat',
            backgroundSize: '256px 256px',
          }}
        />
      )}
      {coarseGrainUrl && (
        <div
          className="absolute inset-0 opacity-55 mix-blend-soft-light"
          style={{
            backgroundImage: `url(${coarseGrainUrl})`,
            backgroundRepeat: 'repeat',
            backgroundSize: '320px 320px',
          }}
        />
      )}

      {/* Subtle analog optical edge vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 85% at 50% 45%, transparent 55%, rgba(8,8,10,0.58) 100%)',
        }}
      />
    </div>
  );
}
