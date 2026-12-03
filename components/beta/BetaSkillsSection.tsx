'use client';

import React, { useState } from 'react';
import { SkillCategory } from '@/types/content';
import { Cpu, Layers, Terminal, Database, ArrowRight } from 'lucide-react';

interface BetaSkillsSectionProps {
  skills?: SkillCategory[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
}

export function BetaSkillsSection({
  skills = [],
  eyebrow = 'Core Capabilities',
  title = 'Engineering Stack & Disciplines',
  subtitle,
}: BetaSkillsSectionProps) {
  const safeSkills = Array.isArray(skills) ? skills : [];
  const [activeIndex, setActiveIndex] = useState<number>(0);

  if (safeSkills.length === 0) return null;

  const activeCategory = safeSkills[activeIndex] || safeSkills[0];

  const getCategoryIcon = (category: string, dark = false) => {
    const lower = (category || '').toLowerCase();
    if (lower.includes('lang') || lower.includes('comp') || lower.includes('soft')) {
      return <Terminal className={`w-4 h-4 ${dark ? 'text-black' : 'text-[#7af0f8]'}`} />;
    }
    if (lower.includes('cad') || lower.includes('design') || lower.includes('mech')) {
      return <Layers className={`w-4 h-4 ${dark ? 'text-black' : 'text-[#8e9bff]'}`} />;
    }
    if (lower.includes('sim') || lower.includes('aero') || lower.includes('proto')) {
      return <Database className={`w-4 h-4 ${dark ? 'text-black' : 'text-[#f06d5b]'}`} />;
    }
    return <Cpu className={`w-4 h-4 ${dark ? 'text-black' : 'text-[#a6f26b]'}`} />;
  };

  return (
    <section id="skills" className="py-16 md:py-20 border-t border-white/10 relative">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#8e9bff] uppercase tracking-widest mb-2">
            <Cpu className="w-4 h-4" />
            <span>{eyebrow}</span>
          </div>
          <h2 className="beta-display beta-chromatic-text text-4xl sm:text-5xl md:text-6xl text-white">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs md:text-sm text-zinc-300 mt-2.5 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {/* Interactive Split Console: Warm Cream Index Selector (Left) + Obsidian Prism Inspection (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Cream Editorial Discipline Selector */}
          <div className="lg:col-span-5 beta-cream-plate rounded-[2rem] p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-black/15">
                <span className="text-[11px] font-mono uppercase tracking-widest font-bold text-black/70">
                  Select Discipline
                </span>
                <span className="text-[11px] font-mono font-bold text-black/60">
                  01 — 0{safeSkills.length}
                </span>
              </div>

              <div className="space-y-2">
                {safeSkills.map((cat, idx) => {
                  const isActive = idx === activeIndex;
                  const count = Array.isArray(cat.items) ? cat.items.length : 0;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`w-full text-left px-4 py-3.5 rounded-2xl transition-all flex items-center justify-between gap-3 ${
                        isActive
                          ? 'bg-[#111115] text-white shadow-lg'
                          : 'bg-black/[0.04] hover:bg-black/[0.09] text-[#111115]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`text-[11px] font-mono font-bold ${
                            isActive ? 'text-[#7af0f8]' : 'text-black/50'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                        <span className="font-bold text-sm truncate">{cat.category}</span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${
                            isActive
                              ? 'bg-white/10 text-zinc-200'
                              : 'bg-black/10 text-black/70'
                          }`}
                        >
                          {count}
                        </span>
                        <ArrowRight
                          className={`w-3.5 h-3.5 transition-transform ${
                            isActive ? 'text-[#f06d5b] translate-x-0.5' : 'text-black/40'
                          }`}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-black/15 text-[11px] font-mono text-black/65 flex items-center justify-between">
              <span>Active Focus</span>
              <span className="font-bold text-black">{activeCategory.category}</span>
            </div>
          </div>

          {/* Right Obsidian Foil Stage */}
          <div className="lg:col-span-7 beta-card rounded-[2rem] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 pb-4 mb-6 border-b border-white/15">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-white/[0.06] border border-white/15">
                    {getCategoryIcon(activeCategory.category)}
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#7af0f8] block">
                      Discipline // 0{activeIndex + 1}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                      {activeCategory.category}
                    </h3>
                  </div>
                </div>
              </div>

              {Array.isArray(activeCategory.items) && activeCategory.items.length > 0 && (
                <div className="flex flex-wrap gap-2.5">
                  {activeCategory.items.map((skill, idx) => (
                    <div
                      key={idx}
                      className="px-4 py-2.5 rounded-full bg-white/[0.06] border border-white/15 hover:border-[#7af0f8]/60 hover:bg-white/[0.12] text-xs sm:text-sm font-semibold text-white transition-all flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#f06d5b] via-[#7af0f8] to-[#8e9bff]" />
                      <span>{skill.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Compact Overview Chips Across Remaining Categories */}
            <div className="mt-8 pt-5 border-t border-white/10">
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 block mb-3">
                Quick Switch All Disciplines
              </span>
              <div className="flex flex-wrap gap-2">
                {safeSkills.map((cat, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`px-3 py-1 rounded-full text-xs font-mono transition-all ${
                      idx === activeIndex
                        ? 'beta-pill-primary'
                        : 'bg-white/[0.04] border border-white/10 text-zinc-300 hover:text-white'
                    }`}
                  >
                    {cat.category}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
