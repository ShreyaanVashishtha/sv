'use client';

import React from 'react';
import { ExperienceItem } from '@/types/content';
import { getExperienceSticker } from '@/lib/stickers';
import { Briefcase } from 'lucide-react';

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
    <section id="experience" className="ds-section">
      <div className="ds-container">
        <div className="ds-section-header">
          <div className="ds-section-eyebrow">
            <Briefcase className="w-4 h-4 text-white" />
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

        <div className="relative pl-6 md:pl-8 border-l border-white/[0.10] space-y-6">
          {safeExperience.map((item) => {
            const sticker = getExperienceSticker(item.role, item.company);

            return (
              <div key={item.id} className="relative group">
                {/* Timeline marker node centered cleanly on border-l rail */}
                <div className="absolute -left-[30px] md:-left-[38px] top-6 w-3 h-3 rounded-full bg-zinc-900 border-2 border-zinc-500 group-hover:border-white group-hover:bg-white group-hover:scale-110 transition-all duration-300" />

                <div className="ds-card p-6 hover:border-white/[0.18] transition-colors duration-300">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
                    <div className="flex items-center gap-3.5">
                      {sticker && (
                        <img
                          src={sticker.src}
                          alt={sticker.alt}
                          className="hidden sm:block w-12 h-12 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.8)] shrink-0"
                          loading="lazy"
                        />
                      )}
                      <div>
                        <h3 className="text-base md:text-lg font-bold text-white tracking-tight">
                          {item.role}
                        </h3>
                        <p className="text-xs md:text-sm font-medium text-zinc-400">
                          {item.company}
                        </p>
                      </div>
                    </div>
                    {item.period && (
                      <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-mono text-zinc-300 bg-zinc-800/70 border border-white/[0.08] self-start sm:self-center shrink-0">
                        {item.period}
                      </span>
                    )}
                  </div>

                  <p className="text-xs md:text-sm text-zinc-300 leading-relaxed mb-4">
                    {item.description}
                  </p>

                  {Array.isArray(item.highlights) && item.highlights.length > 0 && (
                    <ul className="space-y-2 pt-3 border-t border-white/[0.07]">
                      {item.highlights
                        .filter((h) => h && h.trim())
                        .map((highlight, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-xs text-zinc-400 leading-normal">
                            <span aria-hidden="true" className="w-2 h-px bg-zinc-500 mt-2 shrink-0" />
                            <span>{highlight}</span>
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
