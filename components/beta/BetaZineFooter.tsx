'use client';

import React from 'react';
import Link from 'next/link';
import { Social, FooterSettings, Profile } from '@/types/content';
import { Github, Linkedin, Instagram, Mail, ArrowUpRight } from 'lucide-react';

interface BetaZineFooterProps {
  siteName?: string;
  profile: Profile;
  socials: Social[];
  footerNote?: string;
  footerSettings?: FooterSettings;
}

export function BetaZineFooter({
  siteName = 'sv7.dev',
  profile,
  socials,
  footerNote,
  footerSettings,
}: BetaZineFooterProps) {
  const copyrightName = footerSettings?.copyrightName || profile.name || 'Shreyaan Vashishtha';
  const note =
    footerSettings?.footerNote ||
    footerNote ||
    'Mechanical & Aerospace Engineering @ HKUST.';
  const year = new Date().getFullYear();

  const linkedinUrl =
    socials.find((s) => s.url.includes('linkedin.com'))?.url ||
    'https://www.linkedin.com/in/shreyaanv/';
  const githubUrl =
    socials.find((s) => s.url.includes('github.com'))?.url ||
    'https://github.com/ShreyaanVashishtha';
  const instagramUrl =
    socials.find((s) => s.url.includes('instagram.com'))?.url ||
    'https://www.instagram.com/sv.snap/';

  return (
    <footer
      id="site-footer"
      className="relative bg-[#09090b] border-t border-white/[0.12] pt-[72px] pb-10 px-6 text-white"
    >
      <div aria-hidden="true" className="absolute inset-0 zine-noise-overlay" />

      <div className="relative z-10 max-w-[1360px] mx-auto">
        {/* 5-Column Responsive Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr] gap-10">
          {/* Col 1: Brand & Overview */}
          <div className="col-span-2 lg:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="font-extrabold text-lg tracking-tight text-white">
                {siteName}
              </span>
              <span className="font-zine-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#C4F82A] text-[#111111]">
                Beta
              </span>
            </div>
            <p className="text-sm text-[#A1A1AA] leading-relaxed max-w-xs">
              {note}
            </p>
            <p className="font-zine-mono text-xs text-zinc-500">
              {profile.location || 'Hong Kong SAR'}
            </p>
          </div>

          {/* Col 2: Portfolio */}
          <div className="space-y-3">
            <h4 className="font-zine-mono text-xs font-bold uppercase tracking-[0.08em] text-[#A1A1AA]">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm font-medium">
              <li>
                <a href="#showcase" className="text-zinc-300 hover:text-[#C4F82A] transition-colors">
                  5-Card Showcase
                </a>
              </li>
              <li>
                <a href="#editorial-feed" className="text-zinc-300 hover:text-[#C4F82A] transition-colors">
                  Editorial Index
                </a>
              </li>
              <li>
                <Link href="/" className="text-zinc-300 hover:text-[#C4F82A] inline-flex items-center gap-1 transition-colors">
                  <span>Main Production Site</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-zinc-300 hover:text-[#C4F82A] transition-colors">
                  Admin CMS
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Sub-Labs */}
          <div className="space-y-3">
            <h4 className="font-zine-mono text-xs font-bold uppercase tracking-[0.08em] text-[#A1A1AA]">
              Labs &amp; Visuals
            </h4>
            <ul className="space-y-2.5 text-sm font-medium">
              <li>
                <Link href="/cad" className="text-zinc-300 hover:text-[#C4F82A] transition-colors">
                  3D CAD Lab
                </Link>
              </li>
              <li>
                <Link href="/photography" className="text-zinc-300 hover:text-[#C4F82A] transition-colors">
                  Photography Archive
                </Link>
              </li>
              <li>
                <Link href="/brand" className="text-zinc-300 hover:text-[#C4F82A] transition-colors">
                  Brand Guidelines
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Selected Systems */}
          <div className="space-y-3">
            <h4 className="font-zine-mono text-xs font-bold uppercase tracking-[0.08em] text-[#A1A1AA]">
              Engineering
            </h4>
            <ul className="space-y-2.5 text-sm font-medium text-zinc-300">
              <li>Project Aquanaut</li>
              <li>Astrix CanSat</li>
              <li>Descent &amp; Recovery</li>
              <li>ZeroDrag UAV R&amp;D</li>
            </ul>
          </div>

          {/* Col 5: Social Icons (40x40 Circular #18181b, hover #27272a + #C4F82A) */}
          <div className="col-span-2 lg:col-span-1 space-y-3">
            <h4 className="font-zine-mono text-xs font-bold uppercase tracking-[0.08em] text-[#A1A1AA]">
              Connect
            </h4>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="w-10 h-10 rounded-full bg-[#18181b] hover:bg-[#27272a] text-white hover:text-[#C4F82A] flex items-center justify-center transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href={githubUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="w-10 h-10 rounded-full bg-[#18181b] hover:bg-[#27272a] text-white hover:text-[#C4F82A] flex items-center justify-center transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-full bg-[#18181b] hover:bg-[#27272a] text-white hover:text-[#C4F82A] flex items-center justify-center transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#callout"
                aria-label="Contact"
                className="w-10 h-10 rounded-full bg-[#18181b] hover:bg-[#27272a] text-white hover:text-[#C4F82A] flex items-center justify-center transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-14 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A1A1AA]">
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
            <Link href="/legal" className="hover:text-white transition-colors">
              Legal
            </Link>
          </div>
          <div className="font-zine-mono">
            &copy; {year} {copyrightName}. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
