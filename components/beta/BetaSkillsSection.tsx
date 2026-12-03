'use client';

import React from 'react';
import { SkillCategory } from '@/types/content';
import { Cpu, Layers, Terminal, Database } from 'lucide-react';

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
  if (safeSkills.length === 0) return null;

  const getCategoryIcon = (category: string) => {
    const lower = (category || '').toLowerCase();
    if (lower.includes('lang') || lower.includes('comp') || lower.includes('soft')) {
      return <Terminal className="w-4 h-4 text-[#7af0f8]" />;
    }
    if (lower.includes('cad') || lower.includes('design') || lower.includes('mech')) {
      return <Layers className="w-4 h-4 text-[#8e9bff]" />;
    }
    if (lower.includes('sim') || lower.includes('aero') || lower.includes('proto')) {
      return <Database className="w-4 h-4 text-[#f06d5b]" />;
    }
    return <Cpu className="w-4 h-4 text-[#a6f26b]" />;
  };

  return (
    <section id="skills" className="py-14 md:py-16 border-t border-white/10 relative">
      <div className="max-w-5xl mx-auto px-6">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#8e9bff] uppercase tracking-widest mb-2">
            <Cpu className="w-4 h-4" />
            <span>{eyebrow}</span>
          </div>
          <h2 className="beta-display beta-chromatic-text text-3xl sm:text-4xl md:text-5xl text-white">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs md:text-sm text-zinc-400 mt-2.5 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
          {safeSkills.map((categoryGroup, index) => (
            <div key={index} className="beta-card p-6 rounded-3xl">
              <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-white/10">
                <div className="p-2 rounded-xl bg-white/[0.04] border border-white/10">
                  {getCategoryIcon(categoryGroup.category)}
                </div>
                <h3 className="font-bold text-white tracking-tight text-base">
                  {categoryGroup.category}
                </h3>
              </div>

              {Array.isArray(categoryGroup.items) && categoryGroup.items.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {categoryGroup.items.map((skill, idx) => (
                    <div
                      key={idx}
                      className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs font-medium text-zinc-200 hover:text-white hover:border-[#7af0f8]/50 hover:bg-white/[0.08] transition-all"
                    >
                      {skill.name}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
