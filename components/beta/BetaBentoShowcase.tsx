'use client';

import React, { useRef, useState } from 'react';
import { Project, SkillCategory, Metric } from '@/types/content';
import { ZineDetailItem } from '@/components/beta/ZineModal';
import { ArrowRight } from 'lucide-react';

interface BetaBentoShowcaseProps {
  projects: Project[];
  skills: SkillCategory[];
  metrics: Metric[];
  onOpenDetail: (item: ZineDetailItem) => void;
}

function projectToDetail(p: Project, accent: 'lime' | 'cobalt' | 'coral' | 'lilac'): ZineDetailItem {
  return {
    id: p.id,
    kind: 'project',
    category: p.category || 'Engineering System',
    title: p.title,
    description: p.description,
    bullets: p.longDescription
      ? p.longDescription
          .split('\n\n')
          .map((s) => s.replace(/^•\s*/, '').trim())
          .filter(Boolean)
      : undefined,
    tags: p.tags,
    imageUrl: p.imageUrl,
    demoUrl: p.demoUrl,
    githubUrl: p.githubUrl,
    accent,
  };
}

export function BetaBentoShowcase({
  projects,
  skills,
  metrics,
  onOpenDetail,
}: BetaBentoShowcaseProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const aquanaut = projects.find((p) => p.id === 'proj-aquanaut') || projects[0];
  const recovery = projects.find((p) => p.id === 'proj-flight-recovery') || projects[2] || projects[1];
  const zerodrag = projects.find((p) => p.id === 'proj-zerodrag') || projects[3] || projects[1];
  const roboticsOrCad = projects.find((p) => p.id === 'proj-light-tracking') || projects[1] || projects[4];

  const handleScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const cardWidth = el.firstElementChild?.getBoundingClientRect().width || 320;
    const idx = Math.round(el.scrollLeft / (cardWidth + 16));
    setActiveSlide(Math.max(0, Math.min(4, idx)));
  };

  const scrollToSlide = (idx: number) => {
    const el = carouselRef.current;
    if (!el) return;
    const child = el.children[idx] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({ left: child.offsetLeft - 20, behavior: 'smooth' });
      setActiveSlide(idx);
    }
  };

  const openReceiptDetail = () => {
    const allTools = skills.flatMap((cat) => cat.items.map((i) => i.name));
    const bullets = skills.map(
      (cat) => `${cat.category}: ${cat.items.map((i) => i.name).join(', ')}`
    );
    onOpenDetail({
      id: 'skills-receipt-detail',
      kind: 'skills',
      category: 'Engineering Stack',
      title: 'Technical Disciplines & CAD Stack',
      subtitle: `${skills.length} Core Domains • ${allTools.length} Capabilities`,
      period: 'REV // 2026',
      description:
        'Core mechanical design tools, hardware prototyping workflows, aerodynamic systems, and computational tooling.',
      bullets,
      tags: allTools.slice(0, 12),
      accent: 'receipt',
    });
  };

  // Card definitions for unified desktop bento + mobile snap carousel rendering
  const card1 = aquanaut ? (
    <div
      key="bento-lime"
      onClick={() => onOpenDetail(projectToDetail(aquanaut, 'lime'))}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenDetail(projectToDetail(aquanaut, 'lime'));
        }
      }}
      className="group relative rounded-[24px] p-7 bg-[#C4F82A] text-[#111111] overflow-hidden flex flex-col justify-between min-h-[380px] lg:min-h-[420px] lg:col-span-6 flex-[0_0_84vw] max-w-[380px] lg:max-w-none snap-start cursor-pointer"
    >
      {/* Top Pill */}
      <div className="relative z-10 flex items-center justify-between">
        <span className="font-zine-mono text-[11px] font-bold uppercase tracking-[0.08em] px-2.5 py-1 rounded-full bg-black/[0.12] text-[#111111]">
          {aquanaut.category || 'Marine Robotics'}
        </span>
        <span className="font-zine-mono text-xs font-bold">01</span>
      </div>

      {/* Concentric Wave SVG Art */}
      <div className="relative z-0 my-auto py-4 flex items-center justify-end pointer-events-none">
        <svg
          viewBox="0 0 360 150"
          className="w-full max-w-[340px] h-auto text-[#111111] zine-bento-svg"
          fill="none"
        >
          <path
            d="M10 75 Q 55 15, 100 75 T 190 75 T 280 75 T 350 75"
            stroke="currentColor"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M10 105 Q 55 45, 100 105 T 190 105 T 280 105 T 350 105"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.45"
          />
          <circle cx="295" cy="40" r="22" stroke="currentColor" strokeWidth="8" />
        </svg>
      </div>

      {/* Title & Action Pill */}
      <div className="relative z-10 space-y-4">
        <div>
          <h3 className="zine-h3-bento text-[#111111]">{aquanaut.title}</h3>
          <p className="text-sm text-[#111111]/80 mt-2 line-clamp-2 font-medium">
            {aquanaut.description}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-[#111111] text-white px-[18px] py-[10px] text-sm font-bold">
          <span>Inspect Specs</span>
          <ArrowRight className="w-4 h-4 zine-arrow-right" />
        </div>
      </div>
    </div>
  ) : null;

  const card2 = recovery ? (
    <div
      key="bento-cobalt"
      onClick={() => onOpenDetail(projectToDetail(recovery, 'cobalt'))}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenDetail(projectToDetail(recovery, 'cobalt'));
        }
      }}
      className="group relative rounded-[24px] p-7 bg-[#2E5BFF] text-[#FFFFFF] overflow-hidden flex flex-col justify-between min-h-[380px] lg:min-h-[420px] lg:col-span-6 flex-[0_0_84vw] max-w-[380px] lg:max-w-none snap-start cursor-pointer"
    >
      <div className="relative z-10 flex items-center justify-between">
        <span className="font-zine-mono text-[11px] font-bold uppercase tracking-[0.08em] px-2.5 py-1 rounded-full bg-white/[0.14] text-white">
          {recovery.category || 'Aerospace'}
        </span>
        <span className="font-zine-mono text-xs font-bold">02</span>
      </div>

      {/* Equalizer / Aperture Arcs SVG */}
      <div className="relative z-0 my-auto py-4 flex items-center justify-center pointer-events-none">
        <svg
          viewBox="0 0 320 140"
          className="w-full max-w-[300px] h-auto text-white zine-bento-svg"
          fill="none"
        >
          <path d="M40 120 A 120 120 0 0 1 280 120" stroke="currentColor" strokeWidth="14" strokeLinecap="round" />
          <path d="M78 120 A 82 82 0 0 1 242 120" stroke="#C4F82A" strokeWidth="10" strokeLinecap="round" />
          <path d="M116 120 A 44 44 0 0 1 204 120" stroke="currentColor" strokeWidth="10" strokeLinecap="round" opacity="0.6" />
          <circle cx="160" cy="118" r="14" fill="#FFFFFF" />
        </svg>
      </div>

      <div className="relative z-10 space-y-4">
        <div>
          <h3 className="zine-h3-bento text-white">{recovery.title}</h3>
          <p className="text-sm text-white/85 mt-2 line-clamp-2 font-medium">
            {recovery.description}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-white text-[#111111] px-[18px] py-[10px] text-sm font-bold">
          <span>Inspect Specs</span>
          <ArrowRight className="w-4 h-4 zine-arrow-right" />
        </div>
      </div>
    </div>
  ) : null;

  const card3 = zerodrag ? (
    <div
      key="bento-coral"
      onClick={() => onOpenDetail(projectToDetail(zerodrag, 'coral'))}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenDetail(projectToDetail(zerodrag, 'coral'));
        }
      }}
      className="group relative rounded-[24px] p-7 bg-[#FF4F38] text-[#111111] overflow-hidden flex flex-col justify-between min-h-[380px] lg:col-span-4 flex-[0_0_84vw] max-w-[380px] lg:max-w-none snap-start cursor-pointer"
    >
      <div className="relative z-10 flex items-center justify-between">
        <span className="font-zine-mono text-[11px] font-bold uppercase tracking-[0.08em] px-2.5 py-1 rounded-full bg-black/[0.12] text-[#111111]">
          {zerodrag.category || 'UAV Systems'}
        </span>
        <span className="font-zine-mono text-xs font-bold">03</span>
      </div>

      {/* Stacked Oversized Index Numerals Vector Motif */}
      <div className="relative z-0 my-auto py-2 pointer-events-none select-none overflow-hidden">
        <svg
          viewBox="0 0 280 110"
          className="w-full h-auto zine-bento-svg"
          fill="none"
        >
          <text
            x="2"
            y="84"
            fill="#111111"
            fontFamily="var(--font-zine-mono), monospace"
            fontWeight="800"
            fontSize="66"
            letterSpacing="-4"
          >
            01/02
          </text>
          <text
            x="206"
            y="84"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            fill="none"
            fontFamily="var(--font-zine-mono), monospace"
            fontWeight="800"
            fontSize="44"
            letterSpacing="-2"
          >
            03
          </text>
        </svg>
      </div>

      <div className="relative z-10 space-y-4">
        <div>
          <h3 className="zine-h3-bento text-[#111111]">{zerodrag.title}</h3>
          <p className="text-sm text-[#111111]/85 mt-2 line-clamp-2 font-medium">
            {zerodrag.description}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-[#111111] text-white px-[18px] py-[10px] text-sm font-bold">
          <span>Inspect Specs</span>
          <ArrowRight className="w-4 h-4 zine-arrow-right" />
        </div>
      </div>
    </div>
  ) : null;

  // Card 4: Tactile Thermal Paper Receipt Variant (#F7F5EE)
  const card4 = (
    <div
      key="bento-receipt"
      onClick={openReceiptDetail}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openReceiptDetail();
        }
      }}
      className="group relative min-h-[380px] lg:col-span-4 flex-[0_0_84vw] max-w-[380px] lg:max-w-none snap-start cursor-pointer flex flex-col justify-between bg-[#F7F5EE] text-[#111111] rounded-none"
      style={{
        clipPath:
          'polygon(0% 10px, 3% 0px, 6% 10px, 9% 0px, 12% 10px, 15% 0px, 18% 10px, 21% 0px, 24% 10px, 27% 0px, 30% 10px, 33% 0px, 36% 10px, 39% 0px, 42% 10px, 45% 0px, 48% 10px, 51% 0px, 54% 10px, 57% 0px, 60% 10px, 63% 0px, 66% 10px, 69% 0px, 72% 10px, 75% 0px, 78% 10px, 81% 0px, 84% 10px, 87% 0px, 90% 10px, 93% 0px, 96% 10px, 100% 0px, 100% calc(100% - 10px), 96% 100%, 93% calc(100% - 10px), 90% 100%, 87% calc(100% - 10px), 84% 100%, 81% calc(100% - 10px), 78% 100%, 75% calc(100% - 10px), 72% 100%, 69% calc(100% - 10px), 66% 100%, 63% calc(100% - 10px), 60% 100%, 57% calc(100% - 10px), 54% 100%, 51% calc(100% - 10px), 48% 100%, 45% calc(100% - 10px), 42% 100%, 39% calc(100% - 10px), 36% 100%, 33% calc(100% - 10px), 30% 100%, 27% calc(100% - 10px), 24% 100%, 21% calc(100% - 10px), 18% 100%, 15% calc(100% - 10px), 12% 100%, 9% calc(100% - 10px), 6% 100%, 3% calc(100% - 10px), 0% 100%)',
      }}
    >
      <div className="p-7 pt-8 pb-8 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-dashed border-black/25">
            <span className="font-zine-mono text-xs font-bold uppercase tracking-[0.08em]">
              SV7 // CAPABILITY LOG
            </span>
            <span className="font-zine-mono text-[11px] font-bold">REV // 2026</span>
          </div>

          <div className="mt-3 divide-y divide-dashed divide-black/25 font-zine-mono text-xs">
            {(skills.length > 0 ? skills.slice(0, 4) : []).map((group, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between gap-2">
                <span className="uppercase tracking-[0.04em] font-bold truncate">
                  {group.category}
                </span>
                <span className="shrink-0 font-bold">
                  {String(group.items.length).padStart(2, '0')} TOOLS
                </span>
              </div>
            ))}
            {metrics.slice(0, 2).map((m, idx) => (
              <div key={`m-${idx}`} className="py-2.5 flex items-center justify-between gap-2">
                <span className="uppercase tracking-[0.04em] text-black/70">{m.label}</span>
                <span className="font-bold">{m.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Barcode + Pill */}
        <div className="pt-4 border-t border-dashed border-black/25 space-y-3">
          <div className="flex items-center justify-between gap-3">
            {/* Authentic SVG Barcode */}
            <svg viewBox="0 0 180 28" className="h-7 w-36 text-[#111111] zine-bento-svg" fill="currentColor">
              {[0, 5, 8, 14, 18, 25, 29, 36, 40, 44, 52, 56, 62, 69, 73, 80, 84, 92, 97, 105, 110, 118, 123, 130, 136, 142, 150, 156, 162, 170].map(
                (x, i) => (
                  <rect
                    key={i}
                    x={x}
                    y="0"
                    width={i % 3 === 0 ? 3.5 : i % 2 === 0 ? 2 : 1.2}
                    height="28"
                  />
                )
              )}
            </svg>
            <span className="font-zine-mono text-[10px] font-bold tracking-[0.12em]">
              HKUST-MAE
            </span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-[#111111] text-white px-[18px] py-[10px] text-sm font-bold">
            <span>View Full Stack</span>
            <ArrowRight className="w-4 h-4 zine-arrow-right" />
          </div>
        </div>
      </div>
    </div>
  );

  // Card 5: #121215 Dark Card + #C792EA Lilac Duotone Overlay
  const card5 = roboticsOrCad ? (
    <div
      key="bento-lilac"
      onClick={() => onOpenDetail(projectToDetail(roboticsOrCad, 'lilac'))}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenDetail(projectToDetail(roboticsOrCad, 'lilac'));
        }
      }}
      className="group relative rounded-[24px] p-7 bg-[#121215] border border-white/[0.12] text-white overflow-hidden flex flex-col justify-between min-h-[380px] lg:col-span-4 flex-[0_0_84vw] max-w-[380px] lg:max-w-none snap-start cursor-pointer"
    >
      {/* Duotone #C792EA Lilac Image Overlay */}
      {roboticsOrCad.imageUrl && (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
          <img
            src={roboticsOrCad.imageUrl}
            alt=""
            className="w-full h-full object-cover grayscale contrast-125 opacity-45 zine-bento-svg"
          />
          <div className="absolute inset-0 bg-[#C792EA] mix-blend-multiply opacity-75" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121215] via-[#121215]/70 to-transparent" />
        </div>
      )}

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-zine-mono text-[11px] font-bold uppercase tracking-[0.08em] px-2.5 py-1 rounded-full bg-[#C792EA] text-[#111111]">
          {roboticsOrCad.category || 'Robotics'}
        </span>
        <span className="font-zine-mono text-xs font-bold text-[#C792EA]">04</span>
      </div>

      <div className="relative z-10 mt-auto space-y-4">
        <div>
          <h3 className="zine-h3-bento text-white">{roboticsOrCad.title}</h3>
          <p className="text-sm text-zinc-200 mt-2 line-clamp-2">
            {roboticsOrCad.description}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-[#C792EA] text-[#111111] px-[18px] py-[10px] text-sm font-bold">
          <span>Inspect Specs</span>
          <ArrowRight className="w-4 h-4 zine-arrow-right" />
        </div>
      </div>
    </div>
  ) : null;

  const cards = [card1, card2, card3, card4, card5].filter(Boolean);

  return (
    <section
      id="showcase"
      className="relative bg-[#09090b] pb-20 pt-2 px-5 md:px-6 border-t border-white/[0.12]"
    >
      <div aria-hidden="true" className="absolute inset-0 zine-noise-overlay" />

      <div className="relative z-10 max-w-[1360px] mx-auto pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-zine-mono text-xs uppercase tracking-[0.08em] text-[#C4F82A] block mb-2">
              Selected Systems // 01–05
            </span>
            <h2 className="zine-h2 text-white">Engineering Showcase</h2>
          </div>
          <span className="font-zine-mono text-xs uppercase tracking-[0.08em] text-[#A1A1AA]">
            Click any card for technical notes
          </span>
        </div>

        {/* Desktop 12-Col Bento / Mobile Horizontal Snap Carousel */}
        <div
          ref={carouselRef}
          onScroll={handleScroll}
          className="zine-snap-carousel flex overflow-x-auto snap-x snap-mandatory gap-4 lg:grid lg:grid-cols-12 lg:gap-5 lg:overflow-visible pb-2 lg:pb-0"
        >
          {cards}
        </div>

        {/* Mobile/Tablet Pagination Dots */}
        <div className="flex lg:hidden items-center justify-center gap-2 mt-5">
          {cards.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => scrollToSlide(idx)}
              aria-label={`Go to card ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                activeSlide === idx ? 'w-6 bg-[#C4F82A]' : 'w-2 bg-white/25'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
