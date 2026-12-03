'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Profile, Social, HeroSettings, ContactSettings } from '@/types/content';
import { copyToClipboard } from '@/lib/clipboard';
import {
  ArrowDown,
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  ArrowUpRight,
  Compass,
  Box,
} from 'lucide-react';

interface BetaHeroProps {
  profile: Profile;
  socials: Social[];
  showMetrics?: boolean;
  heroSettings?: HeroSettings;
  contactSettings?: ContactSettings;
}

export function BetaHero({
  profile,
  socials,
  showMetrics = true,
  heroSettings,
  contactSettings,
}: BetaHeroProps) {
  const [copied, setCopied] = useState(false);

  const hideRawEmail = contactSettings?.hideEmailAddress !== false;
  const displayEmail = contactSettings?.publicDisplayEmail || profile.email || 'contact@sv7.dev';

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(displayEmail);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const validMetrics = (profile.metrics || []).filter(
    (m) => m && m.label && m.value !== undefined && m.value !== ''
  );

  const linkedinUrl =
    socials.find((s) => s.url.includes('linkedin.com'))?.url ||
    'https://www.linkedin.com/in/shreyaanv/';
  const githubUrl =
    socials.find((s) => s.url.includes('github.com'))?.url ||
    'https://github.com/ShreyaanVashishtha';

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const nameParts = (profile.name || 'Shreyaan Vashishtha').trim().split(/\s+/);
  const firstName = nameParts[0] || 'Shreyaan';
  const lastName = nameParts.slice(1).join(' ') || 'Vashishtha';

  const tickerItems = [
    'HKUST B.ENG MECHANICAL',
    'PROJECT AQUANAUT',
    'ASTRIX CANSAT',
    'SOLIDWORKS & FUSION 360',
    'DESCENT & RECOVERY',
    'UAV AIRFRAME R&D',
    'HONG KONG SAR',
  ];

  return (
    <section className="relative min-h-[92vh] pt-28 pb-10 md:pt-32 md:pb-12 flex flex-col justify-between">
      {/* Main Split Editorial Poster Stage */}
      <div className="max-w-6xl mx-auto px-6 w-full flex-1 flex flex-col justify-center">
        {/* Top Micro Metadata Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-8 border-b border-white/15">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="beta-badge-prism inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-mono text-white backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-[#a6f26b] shadow-[0_0_8px_#a6f26b]" />
              <span>{profile.status?.text || 'BEng Mechanical Engineering @ HKUST'}</span>
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-300">
            <Compass className="w-3.5 h-3.5 text-[#7af0f8]" />
            <span>{profile.location || 'Hong Kong SAR'}</span>
            <span className="text-zinc-500">/</span>
            <span className="text-[#f06d5b]">22.3364° N, 114.2655° E</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left 7 Cols: Monumental Stacked Chromatic Display Typography */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-1">
              <span className="inline-block text-xs font-mono uppercase tracking-[0.22em] text-[#7af0f8] mb-2">
                2026 // Engineering Edition
              </span>
              <h1 className="beta-display tracking-tight select-none">
                <span className="block text-6xl sm:text-8xl xl:text-[7.25rem] text-[#f5f2ec] beta-chromatic-text">
                  {firstName}
                </span>
                <span className="block text-6xl sm:text-8xl xl:text-[7.25rem] beta-ink-prism-text -mt-1 sm:-mt-2">
                  {lastName}
                </span>
              </h1>
            </div>

            <p className="text-lg sm:text-xl font-bold text-white tracking-tight leading-snug max-w-2xl">
              {profile.title}
            </p>

            <p className="text-sm sm:text-base text-zinc-200/90 leading-relaxed max-w-xl">
              {profile.tagline}
            </p>

            {/* Primary & Chromatic Halo CTA Stack */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('projects')}
                className="beta-pill-primary px-7 py-3.5 rounded-full text-sm flex items-center gap-2"
              >
                <span>{heroSettings?.exploreButtonText || 'Explore Works'}</span>
                <ArrowDown className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="beta-pill-halo px-6 py-3.5 rounded-full text-sm flex items-center gap-2"
              >
                <Mail className="w-4 h-4 text-[#f06d5b]" />
                <span>Get in Touch</span>
              </button>

              <Link
                href="/cad"
                className="beta-pill-halo px-5 py-3.5 rounded-full text-sm flex items-center gap-2"
              >
                <Box className="w-4 h-4 text-[#7af0f8]" />
                <span>3D CAD Lab</span>
              </Link>
            </div>
          </div>

          {/* Right 5 Cols: Tactile Analog Cream Editorial Collector Plate (Reference 2) */}
          <div className="lg:col-span-5">
            <div className="beta-cream-plate rounded-[2rem] p-6 sm:p-7 relative overflow-hidden lg:rotate-[1.25deg] hover:rotate-0 transition-transform duration-500">
              {/* Subtle prism wash corner inside the cream print card */}
              <div
                aria-hidden="true"
                className="absolute -right-14 -top-14 w-48 h-48 rounded-full bg-gradient-to-br from-[#7af0f8]/50 via-[#8e9bff]/35 to-[#f06d5b]/45 blur-2xl pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute -left-10 -bottom-12 w-44 h-44 rounded-full bg-gradient-to-tr from-[#f06d5b]/35 via-[#a6f26b]/25 to-transparent blur-2xl pointer-events-none"
              />

              <div className="relative z-10 space-y-5">
                <div className="flex items-center justify-between border-b border-black/15 pb-3.5">
                  <span className="text-[11px] font-mono uppercase tracking-widest font-bold text-black/70">
                    System Snapshot
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#111115] text-[#f5f2ec] text-[10px] font-mono uppercase tracking-wider">
                    SV7 // 2026
                  </span>
                </div>

                {/* Metrics Grid inside Cream Collector Plate */}
                {showMetrics && validMetrics.length > 0 && (
                  <div className="grid grid-cols-2 gap-2.5">
                    {validMetrics.map((m, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl bg-black/[0.05] border border-black/10 p-3"
                      >
                        <span className="block text-[10px] font-mono uppercase tracking-wider text-black/60">
                          {m.label}
                        </span>
                        <span className="block text-sm font-extrabold text-[#111115] mt-0.5 tracking-tight">
                          {m.value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Concise Bio Highlights */}
                {Array.isArray(profile.bio) && profile.bio.length > 0 && (
                  <div className="space-y-2.5 pt-1">
                    {profile.bio.slice(0, 2).map((line, i) => (
                      <p
                        key={i}
                        className="text-xs text-black/80 leading-relaxed font-medium border-l-2 border-[#f06d5b] pl-3"
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                )}

                {/* Quick External Row */}
                <div className="pt-3 border-t border-black/15 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#111115] text-white text-xs font-semibold hover:bg-black/80 transition-colors"
                    >
                      <Linkedin className="w-3.5 h-3.5 text-[#7af0f8]" />
                      <span>LinkedIn</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                    <a
                      href={githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/10 hover:bg-black/15 text-[#111115] text-xs font-semibold transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>GitHub</span>
                    </a>
                  </div>

                  {!hideRawEmail && (
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-black/75 hover:text-black"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Email</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Continuous Engineering Ticker Strip at Base of Hero */}
      <div className="mt-12 border-y border-white/15 bg-[#0b0b0e]/55 backdrop-blur-md py-3 overflow-hidden">
        <div className="beta-marquee-track items-center gap-8 text-xs font-mono uppercase tracking-[0.2em] text-zinc-200">
          {[...tickerItems, ...tickerItems].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-6 shrink-0">
              <span>{item}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#f06d5b] via-[#7af0f8] to-[#8e9bff]" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
