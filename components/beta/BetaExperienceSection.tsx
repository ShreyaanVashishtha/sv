'use client';

import React from 'react';
import { ExperienceItem } from '@/types/content';
import { Briefcase, CheckCircle2 } from 'lucide-react';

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
  if (safeExperience.length === 0) return null;

  return (
    <section id="experience" className="py-14 md:py-16 border-t border-white/10 relative">
      <div className="max-w-5xl mx-auto px-6">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#f06d5b] uppercase tracking-widest mb-2">
            <Briefcase className="w-4 h-4" />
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

        <div className="relative pl-6 md:pl-8 border-l border-white/15 space-y-6">
          {safeExperience.map((item) => (
            <div key={item.id} className="relative group">
              {/* Iridescent Timeline Node */}
              <div className="absolute -left-[31px] md:-left-[39px] top-3 w-3.5 h-3.5 rounded-full bg-[#0e0e11] border-2 border-[#8e9bff] group-hover:border-[#7af0f8] group-hover:bg-[#7af0f8] group-hover:scale-125 transition-all duration-300 shadow-[0_0_12px_rgba(122,240,248,0.35)]" />

              <div className="beta-card p-6 rounded-3xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-base md:text-lg font-bold text-white tracking-tight group-hover:text-[#7af0f8] transition-colors">
                      {item.role}
                    </h3>
                    <p className="text-xs md:text-sm font-medium text-zinc-300 mt-0.5">
                      {item.company}
                    </p>
                  </div>
                  {item.period && (
                    <span className="beta-badge-prism inline-block px-3 py-1 rounded-full text-[11px] font-mono text-zinc-200 self-start sm:self-center">
                      {item.period}
                    </span>
                  )}
                </div>

                {item.description && (
                  <p className="text-xs md:text-sm text-zinc-300 leading-relaxed mb-3.5">
                    {item.description}
                  </p>
                )}

                {Array.isArray(item.highlights) && item.highlights.length > 0 && (
                  <ul className="space-y-2 pt-3 border-t border-white/10">
                    {item.highlights
                      .filter((h) => h && h.trim())
                      .map((highlight, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs text-zinc-400 leading-relaxed"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#8e9bff] mt-0.5 shrink-0" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
