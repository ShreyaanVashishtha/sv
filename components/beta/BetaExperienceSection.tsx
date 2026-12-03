'use client';

import React, { useState } from 'react';
import { ExperienceItem } from '@/types/content';
import { Briefcase, CheckCircle2, ChevronDown } from 'lucide-react';

interface BetaExperienceSectionProps {
  experience?: ExperienceItem[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
}

export function BetaExperienceSection({
  experience = [],
  eyebrow = 'Track Record',
  title = 'Experience & Milestones',
  subtitle,
}: BetaExperienceSectionProps) {
  const safeExperience = Array.isArray(experience) ? experience : [];
  // Keep top 2 expanded by default; users can toggle any chapter open/closed cleanly
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    safeExperience.slice(0, 2).forEach((item, idx) => {
      init[item.id || String(idx)] = true;
    });
    return init;
  });

  if (safeExperience.length === 0) return null;

  const toggleItem = (key: string) => {
    setExpandedIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section id="experience" className="py-16 md:py-20 border-t border-white/10 relative">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Sticky Editorial Column */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-[#f06d5b] uppercase tracking-widest">
              <Briefcase className="w-4 h-4" />
              <span>{eyebrow}</span>
            </div>
            <h2 className="beta-display beta-chromatic-text text-4xl sm:text-5xl text-white">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs md:text-sm text-zinc-300 leading-relaxed">
                {subtitle}
              </p>
            )}
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="beta-badge-prism px-3 py-1 rounded-full text-[11px] font-mono text-white">
                {safeExperience.length} Roles Logged
              </span>
            </div>
          </div>

          {/* Right Numbered Chapter Cards */}
          <div className="lg:col-span-8 space-y-4">
            {safeExperience.map((item, idx) => {
              const key = item.id || String(idx);
              const isOpen = !!expandedIds[key];
              const num = `0${idx + 1}`.slice(-2);
              const highlights = Array.isArray(item.highlights)
                ? item.highlights.filter((h) => h && h.trim())
                : [];

              return (
                <div key={key} className="beta-card rounded-3xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggleItem(key)}
                    className="w-full text-left p-6 flex items-start justify-between gap-4 cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <span className="beta-display text-2xl sm:text-3xl text-[#7af0f8] shrink-0 pt-0.5">
                        {num}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-base md:text-lg font-bold text-white tracking-tight">
                          {item.role}
                        </h3>
                        <p className="text-xs md:text-sm font-medium text-zinc-300 mt-0.5">
                          {item.company}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {item.period && (
                        <span className="hidden sm:inline-block beta-badge-prism px-3 py-1 rounded-full text-[11px] font-mono text-zinc-100">
                          {item.period}
                        </span>
                      )}
                      <ChevronDown
                        className={`w-4 h-4 text-zinc-300 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-[#f06d5b]' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-0 space-y-3 border-t border-white/10 mt-0 pt-4">
                      {item.period && (
                        <span className="sm:hidden inline-block beta-badge-prism px-3 py-1 rounded-full text-[11px] font-mono text-zinc-100">
                          {item.period}
                        </span>
                      )}
                      {item.description && (
                        <p className="text-xs md:text-sm text-zinc-300 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                      {highlights.length > 0 && (
                        <ul className="space-y-2 pt-2">
                          {highlights.map((highlight, hIdx) => (
                            <li
                              key={hIdx}
                              className="flex items-start gap-2.5 text-xs text-zinc-300 leading-relaxed"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#8e9bff] mt-0.5 shrink-0" />
                              <span>{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
