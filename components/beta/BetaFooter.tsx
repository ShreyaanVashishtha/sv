'use client';

import React from 'react';
import Link from 'next/link';
import { FooterSettings } from '@/types/content';
import { ArrowUpRight } from 'lucide-react';

interface BetaFooterProps {
  siteName?: string;
  footerNote?: string;
  footerSettings?: FooterSettings;
}

export function BetaFooter({
  siteName = 'sv7.dev',
  footerNote,
  footerSettings,
}: BetaFooterProps) {
  const copyrightName = footerSettings?.copyrightName || 'Shreyaan Vashishtha';
  const note =
    footerSettings?.footerNote ||
    footerNote ||
    'Mechanical & Aerospace Engineering @ HKUST.';
  const showLegalLinks = footerSettings?.showLegalLinks !== false;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/15 bg-[#0b0b0e]/60 backdrop-blur-lg py-10 relative">
      <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-zinc-300">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">{siteName}</span>
            <span className="beta-badge-prism px-2 py-0.5 rounded-full text-[10px] font-mono uppercase text-white">
              Beta Edition
            </span>
          </div>
          <p className="text-xs text-zinc-400">{note}</p>
          <p className="text-[11px] font-mono text-zinc-500">
            &copy; {currentYear} {copyrightName}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="beta-pill-halo px-3.5 py-1.5 rounded-full text-xs flex items-center gap-1"
          >
            <span>Main Production Site</span>
            <ArrowUpRight className="w-3 h-3 text-[#7af0f8]" />
          </Link>
          <Link href="/cad" className="hover:text-white transition-colors">
            3D CAD
          </Link>
          <Link href="/photography" className="hover:text-white transition-colors">
            Photography
          </Link>
          <Link href="/brand" className="hover:text-white transition-colors">
            Brand
          </Link>
          {showLegalLinks && (
            <>
              <Link href="/privacy" className="hover:text-white transition-colors">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-white transition-colors">
                Terms
              </Link>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
