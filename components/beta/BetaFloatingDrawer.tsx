'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { ArrowUpRight, X, Box } from 'lucide-react';

interface BetaFloatingDrawerProps {
  thumbnailUrl?: string;
  statusText?: string;
}

export function BetaFloatingDrawer({
  thumbnailUrl,
  statusText = 'ASTRIX // AQUANAUT & CANSAT',
}: BetaFloatingDrawerProps) {
  const [dismissed, setDismissed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || dismissed || typeof document === 'undefined') return null;

  return createPortal(
    <aside
      aria-label="Active focus widget"
      className="fixed bottom-5 right-5 max-[480px]:left-4 max-[480px]:right-4 z-[45] bg-[#121215] border border-white/[0.16] rounded-[16px] px-4 py-3 shadow-[0_12px_32px_rgba(0,0,0,0.45)] flex items-center gap-3.5 text-white"
      style={{
        fontFamily: 'var(--font-zine-sans), -apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      {/* Compact 40x40 Square Thumbnail */}
      <div className="w-10 h-10 rounded-[8px] overflow-hidden bg-[#1c1c21] border border-white/10 shrink-0 flex items-center justify-center">
        {thumbnailUrl ? (
          <img
            src={thumbnailUrl}
            alt="Current engineering focus"
            className="w-full h-full object-cover"
          />
        ) : (
          <Box className="w-5 h-5 text-[#C4F82A]" />
        )}
      </div>

      {/* 3-Bar CSS Equalizer + Monospace Status */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-end gap-[2.5px] h-3" aria-hidden="true">
            <span className="w-[2.5px] h-full bg-[#C4F82A] rounded-full zine-eq-bar" />
            <span className="w-[2.5px] h-full bg-[#C4F82A] rounded-full zine-eq-bar zine-eq-bar-2" />
            <span className="w-[2.5px] h-full bg-[#C4F82A] rounded-full zine-eq-bar zine-eq-bar-3" />
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#C4F82A]">
            Active Build
          </span>
        </div>
        <div className="font-mono text-xs text-white truncate mt-0.5 max-w-[200px] sm:max-w-[220px]">
          {statusText}
        </div>
      </div>

      {/* Action Pill */}
      <Link
        href="/cad"
        className="rounded-full bg-[#C4F82A] text-[#111111] font-bold text-xs px-3 py-1.5 inline-flex items-center gap-1 shrink-0 hover:brightness-105 transition-all"
      >
        <span>CAD</span>
        <ArrowUpRight className="w-3.5 h-3.5" />
      </Link>

      {/* 28x28 Circular Dismiss Button */}
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss mini drawer"
        className="w-7 h-7 rounded-full bg-[#1c1c21] hover:bg-[#27272a] text-zinc-400 hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </aside>,
    document.body
  );
}
