'use client';

import React, { useState } from 'react';
import { Profile, Social, HeroSettings, ContactSettings } from '@/types/content';
import { copyToClipboard } from '@/lib/clipboard';
import { HERO_SHOWCASE_STICKERS } from '@/lib/stickers';
import {
  ArrowDown,
  Check,
  Copy,
  Github,
  Twitter,
  Linkedin,
  Mail,
  FileText,
  ArrowUpRight,
} from 'lucide-react';

interface HeroProps {
  profile: Profile;
  socials: Social[];
  showMetrics?: boolean;
  cvUrl?: string;
  heroSettings?: HeroSettings;
  contactSettings?: ContactSettings;
}

export function Hero({
  profile,
  socials,
  showMetrics = true,
  cvUrl,
  heroSettings,
  contactSettings,
}: HeroProps) {
  const [copied, setCopied] = useState(false);

  const hideRawEmail = contactSettings?.hideEmailAddress !== false;
  const displayEmail = contactSettings?.publicDisplayEmail || 'contact@sv7.dev';

  const copyEmail = async () => {
    const success = await copyToClipboard(displayEmail);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const renderSocialIcon = (icon: string) => {
    const lower = (icon || '').toLowerCase();
    if (lower.includes('git')) return <Github className="w-4 h-4" />;
    if (lower.includes('twit') || lower.includes('x')) return <Twitter className="w-4 h-4" />;
    if (lower.includes('link')) return <Linkedin className="w-4 h-4" />;
    return <Mail className="w-4 h-4" />;
  };

  const statusPrefix = heroSettings?.statusBadgePrefix || (profile.status?.available ? 'Status' : 'Notice');
  const exploreText = heroSettings?.exploreButtonText || 'Explore Work';
  const exploreHref = heroSettings?.exploreButtonHref || '#projects';
  const copyText = heroSettings?.copyEmailText || (hideRawEmail ? 'Copy Contact Address' : 'Copy email');
  const showAvatar = heroSettings?.showAvatar && (heroSettings.avatarUrl || profile.avatar);
  const avatarSrc = heroSettings?.avatarUrl || profile.avatar;

  const validMetrics = (profile.metrics || []).filter(
    (m) => m && m.label && m.value !== undefined && m.value !== ''
  );

  // Avoid duplicating contact link in socials if contact button is already visible
  const cleanSocials = (socials || []).filter((s) => {
    if (hideRawEmail && (s.url === '#contact' || s.name.toLowerCase().includes('dispatch') || s.name.toLowerCase().includes('contact') || s.name.toLowerCase().includes('message'))) {
      return false;
    }
    if (!cvUrl && s.url.includes('linkedin.com')) {
      return false;
    }
    return true;
  });

  return (
    <section className="relative pt-32 pb-12 md:pt-40 md:pb-16 overflow-hidden bg-mesh">
      {/* Subtle ambient lighting drift */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[380px] bg-white/[0.03] blur-[130px] rounded-full pointer-events-none animate-ambient-drift" />

      <div className="ds-container relative z-10">
        {/* Availability Badge (Hidden by default, toggleable in admin) */}
        {Boolean(heroSettings?.showStatusBadge) && profile.status && profile.status.text && (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900/80 border border-white/[0.10] text-xs text-zinc-300 mb-8 backdrop-blur-md shadow-sm animate-hero-fade">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${profile.status.available ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              <span className={`relative inline-flex rounded-full h-2 w-2 ${profile.status.available ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              {statusPrefix}
            </span>
            <span className="text-zinc-500">•</span>
            <span className="font-medium text-zinc-200">{profile.status.text}</span>
          </div>
        )}

        {/* Hero Title & Optional Avatar + Technical Asset Specimen Grid */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 mb-6">
          <div className="flex flex-col md:flex-row md:items-center gap-8">
            {showAvatar && (
              <div className="relative w-24 h-24 md:w-28 md:h-28 rounded-2xl overflow-hidden border border-white/[0.12] shadow-2xl shrink-0 animate-hero-fade">
                <img
                  src={avatarSrc}
                  alt={profile.name}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>
            )}

            <div className="space-y-4 max-w-2xl">
              <div className="flex flex-wrap items-center gap-3 animate-hero-fade delay-100">
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white">
                  {profile.name}
                </h1>
                {Boolean(profile.handle && profile.handle.trim()) && (
                  <span className="px-2.5 py-1 rounded-md bg-zinc-800/80 text-zinc-400 font-mono text-xs border border-white/[0.08]">
                    /{profile.handle.replace(/^\//, '')}
                  </span>
                )}
              </div>

              {profile.title && (
                <p className="text-xl sm:text-2xl font-light text-zinc-300 leading-snug tracking-tight animate-hero-fade delay-200">
                  {profile.title}
                </p>
              )}

              {profile.tagline && (
                <p className="text-sm sm:text-base md:text-lg text-zinc-400 leading-relaxed font-normal pt-1 max-w-2xl animate-hero-fade delay-300">
                  {profile.tagline}
                </p>
              )}
            </div>
          </div>

          {/* Desktop Hardware & Systems Decal Cluster (explicit interactive jump-tiles) */}
          <div className="hidden lg:grid grid-cols-2 gap-3 w-[248px] shrink-0 animate-hero-fade delay-300">
            {HERO_SHOWCASE_STICKERS.map((sticker) => (
              <a
                key={sticker.label}
                href={sticker.href || '#projects'}
                className="group relative aspect-square ds-card-interactive ds-focus p-3 flex flex-col items-center justify-between"
                aria-label={`Jump to ${sticker.label}`}
              >
                <ArrowDown className="w-3 h-3 text-zinc-400 opacity-0 group-hover:opacity-100 group-hover:text-white transition-all duration-200 absolute top-2.5 right-2.5" />
                <div className="flex-1 flex items-center justify-center w-full overflow-hidden">
                  <img
                    src={sticker.src}
                    alt={sticker.alt}
                    className="w-16 h-16 object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.85)] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3"
                  />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 group-hover:text-white transition-colors truncate max-w-full">
                  {sticker.label}
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Action Buttons & Social Links */}
        <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-3.5 animate-hero-fade delay-400">
          <a
            href={exploreHref}
            className="group ds-btn-primary ds-focus"
          >
            <span>{exploreText}</span>
            <ArrowDown className="w-4 h-4 transition-transform duration-300 group-hover:translate-y-0.5" />
          </a>

          {cvUrl ? (
            <a
              href={cvUrl}
              target="_blank"
              rel="noreferrer"
              className="group ds-btn-secondary ds-focus"
            >
              <FileText className="w-4 h-4 text-zinc-400" />
              <span>Resume / CV</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          ) : (
            <a
              href="https://www.linkedin.com/in/shreyaanv/"
              target="_blank"
              rel="noreferrer"
              className="group ds-btn-secondary ds-focus"
              title="Shreyaan Vashishtha on LinkedIn"
            >
              <Linkedin className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors" />
              <span>LinkedIn</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          )}

          {hideRawEmail ? (
            <a
              href="#contact"
              className="group ds-btn-secondary ds-focus"
            >
              <Mail className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors" />
              <span>Get in Touch</span>
              <ArrowDown className="w-3.5 h-3.5 text-zinc-500 transition-transform duration-300 group-hover:translate-y-0.5 group-hover:text-white" />
            </a>
          ) : (
            <button
              onClick={copyEmail}
              className="group ds-btn-secondary ds-focus"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400 font-mono text-xs">Copied to clipboard</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-zinc-400 transition-transform duration-300 group-hover:scale-110" />
                  <span>{copyText}</span>
                </>
              )}
            </button>
          )}

          {/* Social icons pills */}
          {cleanSocials.length > 0 && (
            <div className="flex items-center gap-2 pl-1 sm:pl-3 sm:border-l border-white/[0.10]">
              {cleanSocials.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target={social.url.startsWith('#') ? '_self' : '_blank'}
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-zinc-900/70 border border-white/[0.10] text-zinc-400 hover:text-white hover:border-white/[0.24] hover:bg-zinc-800/80 active:scale-95 transition-all duration-200 ds-focus"
                  title={social.name}
                  aria-label={social.name}
                >
                  {renderSocialIcon(social.icon || social.name)}
                </a>
              ))}
            </div>
          )}
        </div>

        {/* High-level metrics: calm read-only specification strip so static facts never mimic clickable buttons */}
        {showMetrics && validMetrics.length > 0 && (
          <dl className="mt-10 pt-6 border-t border-white/[0.08] grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 animate-hero-fade delay-500">
            {validMetrics.map((metric, i) => (
              <div
                key={i}
                className="flex flex-col gap-0.5 pl-3 border-l border-white/[0.08]"
              >
                <dt className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                  {metric.label}
                </dt>
                <dd className="text-sm sm:text-base font-semibold text-white tracking-tight tabular-nums">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
