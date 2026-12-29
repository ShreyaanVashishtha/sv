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
    if (lower.includes('lang') || lower.includes('program')) return <Terminal className="w-4 h-4 text-zinc-300" />;
    if (lower.includes('robot') || lower.includes('uav')) return <Layers className="w-4 h-4 text-zinc-300" />;
    if (lower.includes('analyt') || lower.includes('science')) return <Database className="w-4 h-4 text-zinc-300" />;
    return <Cpu className="w-4 h-4 text-zinc-300" />;
  };

  return (
    <section id="skills" className="ds-section bg-zinc-950/40">
      <div className="ds-container">
        <div className="ds-section-header">
          <div className="ds-section-eyebrow">
            <Cpu className="w-4 h-4 text-white" />
            <span>{eyebrow}</span>
          </div>
          <h2 className="ds-section-title">
            {title}
          </h2>
          {subtitle && (
            <p className="ds-section-subtitle">
              {subtitle}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {safeSkills.map((categoryGroup, index) => {
            const sticker = getSkillSticker(categoryGroup.category);

            return (
              <div
                key={index}
                className="group relative ds-card p-6 hover:border-white/[0.16] transition-colors duration-300 overflow-hidden"
              >
                <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-white/[0.07]">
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
                      className="w-11 h-11 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.8)] transition-transform duration-300 group-hover:scale-105 shrink-0"
                      loading="lazy"
                    />
                  )}
                </div>

                {Array.isArray(categoryGroup.items) && categoryGroup.items.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {categoryGroup.items.map((skill, idx) => (
                      <div
                        key={idx}
                        className="ds-chip"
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
