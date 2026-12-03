'use client';

import React, { useState } from 'react';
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
  MapPin,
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

  return (
    <section className="relative pt-28 pb-14 md:pt-36 md:pb-20 overflow-hidden">
      {/* Diagonal Iridescent Aurora Wave Canvas (Reference 1 & 2) */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -top-28 h-[480px] md:h-[560px] pointer-events-none overflow-hidden"
      >
        {/* Main sweeping iridescent ribbon */}
        <div className="absolute -left-24 -right-24 top-4 h-64 md:h-80 beta-aurora-band-1 opacity-90 rounded-full" />
        {/* Secondary bright cyan-cream-coral highlight streak */}
        <div className="absolute left-1/4 -right-16 top-16 h-40 md:h-52 beta-aurora-band-2 opacity-90 rounded-full" />
        {/* Crisp chartreuse-lime bottom refraction edge */}
        <div className="absolute left-8 right-1/3 top-56 h-24 bg-[#a6f26b]/35 blur-3xl rounded-full" />
        {/* Smooth dark obsidian fade mask preserving crisp typography contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0e0e11]/15 via-[#0e0e11]/45 to-[#0e0e11]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0e0e11]/55 via-transparent to-transparent" />
      </div>

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        {/* Location + Discipline Pill */}
        <div className="flex flex-wrap items-center gap-2.5 mb-6">
          <span className="beta-badge-prism inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono text-white backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-[#7af0f8] shadow-[0_0_8px_#7af0f8]" />
            <span>{profile.status?.text || 'Mechanical Engineering @ HKUST'}</span>
          </span>
          {profile.location && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#15151a]/80 border border-white/10 text-xs font-mono text-zinc-300 backdrop-blur-md">
              <MapPin className="w-3 h-3 text-[#f06d5b]" />
              <span>{profile.location}</span>
            </span>
          )}
        </div>

        {/* Display Headline with Chromatic Edge */}
        <div className="space-y-4 max-w-4xl">
          <h1 className="beta-display beta-chromatic-text text-5xl sm:text-7xl md:text-8xl text-[#f7f7f9] tracking-tight">
            {profile.name}
          </h1>

          <p className="text-base sm:text-xl md:text-2xl font-semibold text-zinc-200 tracking-tight leading-snug max-w-3xl">
            {profile.title}
          </p>

          <p className="text-sm sm:text-base text-zinc-300/90 leading-relaxed max-w-2xl">
            {profile.tagline}
          </p>
        </div>

        {/* Action Pills matching Reference 1 CTA Geometry */}
        <div className="flex flex-wrap items-center gap-3.5 mt-8">
          <button
            type="button"
            onClick={() => scrollToSection('projects')}
            className="beta-pill-primary px-6 py-3 rounded-full text-sm flex items-center gap-2"
          >
            <span>{heroSettings?.exploreButtonText || 'Explore Projects'}</span>
            <ArrowDown className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('contact')}
            className="beta-pill-halo px-6 py-3 rounded-full text-sm flex items-center gap-2"
          >
            <Mail className="w-4 h-4 text-[#f06d5b]" />
            <span>Get in Touch</span>
          </button>

          <a
            href={linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="beta-pill-halo px-5 py-3 rounded-full text-sm flex items-center gap-2"
          >
            <Linkedin className="w-4 h-4 text-[#7af0f8]" />
            <span>LinkedIn</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
          </a>

          <a
            href={githubUrl}
            target="_blank"
            rel="noreferrer"
            className="p-3 rounded-full bg-[#15151a]/90 border border-white/15 text-zinc-300 hover:text-white hover:border-[#8e9bff]/60 transition-all"
            title="GitHub"
            aria-label="GitHub Profile"
          >
            <Github className="w-4 h-4" />
          </a>

          {!hideRawEmail && (
            <button
              type="button"
              onClick={handleCopyEmail}
              className="px-4 py-3 rounded-full bg-[#15151a]/90 border border-white/10 hover:border-white/25 text-xs font-mono text-zinc-300 hover:text-white flex items-center gap-2 transition-all"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#a6f26b]" />
                  <span className="text-[#a6f26b]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{displayEmail}</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Summary Metrics Strip */}
        {showMetrics && validMetrics.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-10 pt-8 border-t border-white/10">
            {validMetrics.map((metric, idx) => (
              <div
                key={idx}
                className="beta-card rounded-2xl px-4 py-3.5 flex flex-col justify-between"
              >
                <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                  {metric.label}
                </span>
                <span className="text-sm sm:text-base font-bold text-white mt-1 tracking-tight">
                  {metric.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Concise Bio Card with Analog Cream/Prism Accent */}
        {Array.isArray(profile.bio) && profile.bio.length > 0 && (
          <div className="mt-6 beta-card rounded-3xl p-6 md:p-7 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-gradient-to-br from-[#7af0f8]/15 via-[#8e9bff]/10 to-[#f06d5b]/15 blur-2xl pointer-events-none"
            />
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              {profile.bio.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-xs sm:text-sm text-zinc-300 leading-relaxed border-l-2 border-white/10 pl-3.5"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
