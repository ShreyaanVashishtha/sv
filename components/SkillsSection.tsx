'use client';

import React from 'react';
import { SkillCategory } from '@/types/content';
import { getSkillSticker } from '@/lib/stickers';
import { Cpu, Layers, Terminal, Database } from 'lucide-react';

interface SkillsSectionProps {
  skills?: SkillCategory[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
}

export function SkillsSection({
  skills = [],
  eyebrow = 'Core Capabilities',
  title = 'Engineering Stack & Disciplines',
  subtitle = 'Core engineering tools, CAD assemblies, aerodynamic mechanisms, and computational frameworks applied across aerospace and marine systems.',
}: SkillsSectionProps) {
  const safeSkills = Array.isArray(skills) ? skills : [];

  if (safeSkills.length === 0) {
    return null;
  }

  const getCategoryIcon = (category: string) => {
    const lower = (category || '').toLowerCase();
    if (lower.includes('lang')) return <Terminal className="w-4 h-4 text-sky-400" />;
    if (lower.includes('front') || lower.includes('ux')) return <Layers className="w-4 h-4 text-purple-400" />;
    if (lower.includes('back') || lower.includes('cloud')) return <Database className="w-4 h-4 text-emerald-400" />;
    return <Cpu className="w-4 h-4 text-zinc-300" />;
  };

  return (
    <section id="skills" className="py-14 md:py-16 border-t border-white/5 relative bg-zinc-950/40">
      <div className="max-w-5xl mx-auto px-6">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 uppercase tracking-widest mb-1.5">
            <Cpu className="w-4 h-4 text-white" />
            <span>{eyebrow}</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs md:text-sm text-zinc-400 mt-1.5 max-w-2xl">
              {subtitle}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
          {safeSkills.map((categoryGroup, index) => {
            const sticker = getSkillSticker(categoryGroup.category);

            return (
              <div
                key={index}
                className="group relative p-5 md:p-6 rounded-2xl bg-zinc-900/30 border border-white/10 hover:border-white/25 hover:-translate-y-0.5 hover:shadow-card-subtle transition-all duration-300 backdrop-blur-sm overflow-hidden"
              >
                <div className="flex items-center justify-between gap-3 mb-3.5 pb-2.5 border-b border-white/5">
                  <div className="flex items-center gap-2.5">
                    {getCategoryIcon(categoryGroup.category)}
                    <h3 className="font-semibold text-white tracking-tight text-sm md:text-base">
                      {categoryGroup.category}
                    </h3>
                  </div>

                  {sticker && (
                    <img
                      src={sticker.src}
                      alt={sticker.alt}
                      className="w-11 h-11 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.8)] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 shrink-0"
                      loading="lazy"
                    />
                  )}
                </div>

                {Array.isArray(categoryGroup.items) && categoryGroup.items.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {categoryGroup.items.map((skill, idx) => (
                      <div
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-zinc-900/90 border border-white/5 text-xs font-medium text-zinc-300 hover:text-white hover:border-white/20 hover:bg-zinc-800/80 transition-all duration-200"
                      >
                        {skill.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
