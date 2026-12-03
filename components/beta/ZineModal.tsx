'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { X, ArrowUpRight, Github, Box, CheckCircle2 } from 'lucide-react';

export interface ZineDetailItem {
  id: string;
  kind: 'project' | 'experience' | 'education' | 'certification' | 'skills';
  category: string;
  title: string;
  subtitle?: string;
  period?: string;
  description: string;
  bullets?: string[];
  tags?: string[];
  imageUrl?: string;
  demoUrl?: string;
  githubUrl?: string;
  accent?: 'lime' | 'coral' | 'cobalt' | 'receipt' | 'lilac';
}

interface ZineModalProps {
  item: ZineDetailItem | null;
  onClose: () => void;
}

export function ZineModal({ item, onClose }: ZineModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!item) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [item, onClose]);

  if (!mounted || !item || typeof document === 'undefined') return null;

  const badgeBg =
    item.accent === 'lime'
      ? 'bg-[#C4F82A] text-[#111111]'
      : item.accent === 'coral'
      ? 'bg-[#FF4F38] text-[#FFFFFF]'
      : item.accent === 'cobalt'
      ? 'bg-[#2E5BFF] text-[#FFFFFF]'
      : item.accent === 'lilac'
      ? 'bg-[#C792EA] text-[#111111]'
      : 'bg-[#F7F5EE] text-[#111111]';

  return createPortal(
    <div
      role="presentation"
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="zine-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-[24px] bg-[#121215] border border-white/[0.16] p-6 sm:p-8 text-left max-h-[90vh] overflow-y-auto zine-drawer-in text-white"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="absolute top-5 right-5 z-20 w-9 h-9 rounded-full bg-[#1c1c21] hover:bg-[#C4F82A] text-white hover:text-[#111111] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {item.imageUrl && (
          <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#09090b] mb-6 border border-white/10">
            <img
              src={item.imageUrl}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span
            className={`font-zine-mono text-[11px] font-bold uppercase tracking-[0.08em] px-3 py-1 rounded-full ${badgeBg}`}
          >
            {item.category}
          </span>
          {item.period && (
            <span className="font-zine-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] px-2.5 py-1 rounded-full border border-white/15">
              {item.period}
            </span>
          )}
        </div>

        <h3
          id="zine-modal-title"
          className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2 leading-tight"
        >
          {item.title}
        </h3>

        {item.subtitle && (
          <p className="font-zine-mono text-xs uppercase tracking-[0.08em] text-[#C4F82A] mb-4">
            {item.subtitle}
          </p>
        )}

        <p className="text-sm sm:text-base text-zinc-200 leading-relaxed mb-6">
          {item.description}
        </p>

        {item.bullets && item.bullets.length > 0 && (
          <div className="p-5 rounded-2xl bg-[#09090b] border border-white/10 mb-6 space-y-2.5">
            <span className="font-zine-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] block">
              Details &amp; Specifications
            </span>
            <ul className="space-y-2">
              {item.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-[#C4F82A] mt-0.5 shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {item.tags && item.tags.length > 0 && (
          <div className="mb-6">
            <span className="font-zine-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] block mb-2.5">
              Tools &amp; Areas
            </span>
            <div className="flex flex-wrap gap-2">
              {item.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="font-zine-mono text-[11px] uppercase tracking-[0.06em] text-white bg-[#1c1c21] px-3 py-1 rounded-full border border-white/10"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {(item.demoUrl || item.githubUrl) && (
          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
            {item.demoUrl && (
              item.demoUrl.startsWith('/') ? (
                <Link
                  href={item.demoUrl}
                  className="inline-flex items-center gap-2 rounded-full bg-[#C4F82A] text-[#111111] font-bold px-5 py-2.5 text-xs hover:brightness-105 transition-all"
                >
                  <Box className="w-4 h-4" />
                  <span>Open 3D CAD Lab</span>
                </Link>
              ) : (
                <a
                  href={item.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#C4F82A] text-[#111111] font-bold px-5 py-2.5 text-xs hover:brightness-105 transition-all"
                >
                  <span>
                    {item.demoUrl.includes('linkedin.com') ? 'View on LinkedIn' : 'Open Link'}
                  </span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )
            )}
            {item.githubUrl && (
              <a
                href={item.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#1c1c21] border border-white/15 text-white font-semibold px-5 py-2.5 text-xs hover:bg-[#27272a] transition-all"
              >
                <Github className="w-4 h-4" />
                <span>Repository</span>
              </a>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
