'use client';

import React from 'react';
import { ExperienceItem } from '@/types/content';
import { Briefcase, CheckCircle2 } from 'lucide-react';

interface ExperienceSectionProps {
  experience?: ExperienceItem[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
}

export function ExperienceSection({
  experience = [],
  eyebrow = 'Track Record',
  title = 'Experience & Milestones',
  subtitle,
}: ExperienceSectionProps) {
  const safeExperience = Array.isArray(experience) ? experience : [];

  if (safeExperience.length === 0) {
    return null;
  }

  return (
    <section id="experience" className="py-14 md:py-16 border-t border-white/5 relative">
      <div className="max-w-5xl mx-auto px-6">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 uppercase tracking-widest mb-1.5">
            <Briefcase className="w-4 h-4 text-white" />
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

        <div className="relative pl-5 md:pl-7 border-l border-white/10 space-y-6 md:space-y-7">
          {safeExperience.map((item) => (
            <div key={item.id} className="relative group">
              {/* Timeline marker node */}
              <div className="absolute -left-[27px] md:-left-[35px] top-2 w-3 h-3 rounded-full bg-zinc-900 border-2 border-zinc-500 group-hover:border-white group-hover:bg-white group-hover:scale-125 transition-all duration-300 shadow-[0_0_8px_rgba(255,255,255,0)] group-hover:shadow-[0_0_12px_rgba(255,255,255,0.4)]" />

              <div className="p-5 md:p-6 rounded-2xl bg-zinc-900/40 border border-white/10 hover:border-white/20 hover:-translate-y-0.5 hover:shadow-card-subtle transition-all duration-300">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-2.5">
                  <div>
                    <h3 className="text-base md:text-lg font-bold text-white tracking-tight">
                      {item.role}
                    </h3>
                    <p className="text-xs md:text-sm font-medium text-zinc-400">
                      {item.company}
                    </p>
                  </div>
                  {item.period && (
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-mono text-zinc-400 bg-zinc-800/60 border border-white/5 self-start sm:self-center">
                      {item.period}
                    </span>
                  )}
                </div>

                <p className="text-xs md:text-sm text-zinc-300 leading-relaxed mb-3">
                  {item.description}
                </p>

                {Array.isArray(item.highlights) && item.highlights.length > 0 && (
                  <ul className="space-y-1.5 pt-2 border-t border-white/5">
                    {item.highlights
                      .filter((h) => h && h.trim())
                      .map((highlight, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-zinc-400 leading-normal">
                          <CheckCircle2 className="w-3.5 h-3.5 text-zinc-500 mt-0.5 shrink-0" />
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
