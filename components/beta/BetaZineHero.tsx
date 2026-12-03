'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Profile } from '@/types/content';
import { ArrowUpRight, Box } from 'lucide-react';

interface BetaZineHeroProps {
  profile: Profile;
  onOpenContact: () => void;
}

export function BetaZineHero({ profile, onOpenContact }: BetaZineHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      targetRef.current = { x: nx * 12, y: ny * 12 };
    };

    window.addEventListener('pointermove', onMove, { passive: true });

    let raf = 0;
    const tick = () => {
      currentRef.current.x += (targetRef.current.x - currentRef.current.x) * 0.08;
      currentRef.current.y += (targetRef.current.y - currentRef.current.y) * 0.08;
      setOffset({
        x: Number(currentRef.current.x.toFixed(2)),
        y: Number(currentRef.current.y.toFixed(2)),
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  const scrollToShowcase = () => {
    document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#09090b] overflow-hidden pt-16 pb-14 px-5 md:pt-24 md:pb-20 md:px-6"
    >
      {/* Subtle Paper / Film Grain over #09090b */}
      <div aria-hidden="true" className="absolute inset-0 zine-noise-overlay" />

      {/* Decorative Geometric Vector Layers with Spring-Damped ±12px Cursor Parallax */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 max-w-[1360px] mx-auto overflow-hidden"
      >
        {/* Top-right Concentric Rounded Rings (#2E5BFF Cobalt) */}
        <svg
          viewBox="0 0 320 320"
          style={{
            transform: `translate3d(${offset.x * 0.9}px, ${offset.y * 0.9}px, 0)`,
          }}
          className="absolute -right-12 -top-8 w-56 h-56 sm:w-80 sm:h-80 text-[#2E5BFF] opacity-85"
          fill="none"
        >
          <rect x="20" y="20" width="280" height="280" rx="88" stroke="currentColor" strokeWidth="14" />
          <rect x="64" y="64" width="192" height="192" rx="56" stroke="currentColor" strokeWidth="10" opacity="0.65" />
          <circle cx="160" cy="160" r="36" fill="#C4F82A" />
        </svg>

        {/* Bottom-right Halftone Dot Cluster (#FF4F38 Coral) */}
        <svg
          viewBox="0 0 180 120"
          style={{
            transform: `translate3d(${-offset.x * 1.0}px, ${-offset.y * 0.8}px, 0)`,
          }}
          className="hidden sm:block absolute right-12 bottom-6 w-44 h-28 text-[#FF4F38]"
          fill="currentColor"
        >
          {Array.from({ length: 4 }).map((_, row) =>
            Array.from({ length: 6 }).map((__, col) => (
              <circle
                key={`${row}-${col}`}
                cx={16 + col * 28}
                cy={16 + row * 28}
                r={7 - row * 1.1}
                opacity={0.95 - row * 0.15}
              />
            ))
          )}
        </svg>

        {/* Left Chevron Vector Stripes (#C4F82A Lime) */}
        <svg
          viewBox="0 0 140 220"
          style={{
            transform: `translate3d(${offset.x * 0.65}px, ${-offset.y * 0.75}px, 0)`,
          }}
          className="hidden lg:block absolute right-[24%] top-10 w-28 h-44 text-[#C4F82A] opacity-90"
          fill="none"
        >
          <path d="M24 20 L84 80 L24 140" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M62 20 L122 80 L62 140" stroke="#C792EA" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
        </svg>
      </div>

      {/* Crisp Stationary Foreground Typography */}
      <div className="relative z-10 max-w-[1360px] mx-auto">
        <div className="flex flex-wrap items-center gap-2.5 mb-7">
          <span className="font-zine-mono text-xs uppercase tracking-[0.08em] text-[#C4F82A] px-3 py-1 rounded-full bg-white/[0.06] border border-white/[0.12]">
            {profile.location || 'Hong Kong SAR'} // HKUST B.ENG
          </span>
          <span className="font-zine-mono text-xs uppercase tracking-[0.08em] text-[#A1A1AA]">
            {profile.status?.text || 'Mechanical Engineering • Astrix Aquanaut & CanSat'}
          </span>
        </div>

        <h1 className="zine-h1 text-white max-w-5xl">
          {profile.name}
          <span className="text-[#C4F82A]">.</span>
        </h1>

        <p className="mt-5 text-lg sm:text-xl font-semibold text-zinc-200 tracking-tight max-w-3xl">
          {profile.title}
        </p>

        <p className="mt-3 zine-lead text-[#A1A1AA]">
          {profile.tagline}
        </p>

        {/* Action Pills */}
        <div className="mt-9 flex flex-wrap items-center gap-3.5">
          <button
            type="button"
            onClick={scrollToShowcase}
            className="zine-cta-primary rounded-full bg-[#C4F82A] text-[#111111] font-bold px-7 py-3.5 text-sm inline-flex items-center gap-2 cursor-pointer transition-transform active:scale-95"
          >
            <span>Explore Showcase</span>
            <ArrowUpRight className="w-4 h-4 zine-arrow-diag" />
          </button>

          <button
            type="button"
            onClick={onOpenContact}
            className="rounded-full bg-white/[0.08] hover:bg-[#1c1c21] border border-white/[0.18] text-white font-semibold px-7 py-3.5 text-sm inline-flex items-center gap-2 transition-colors cursor-pointer active:scale-95"
          >
            <span>Get in Touch</span>
          </button>

          <Link
            href="/cad"
            className="rounded-full bg-[#121215] hover:bg-[#1c1c21] border border-white/[0.12] text-[#A1A1AA] hover:text-white font-zine-mono text-xs uppercase tracking-[0.08em] px-5 py-3.5 inline-flex items-center gap-2 transition-colors"
          >
            <Box className="w-4 h-4 text-[#2E5BFF]" />
            <span>3D CAD Lab ↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
