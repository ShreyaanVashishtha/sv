'use client';

import React from 'react';
import { EducationItem, CertificationItem } from '@/types/content';
import { GraduationCap, Award, Calendar, MapPin } from 'lucide-react';

interface EducationSectionProps {
  education?: EducationItem[];
  certifications?: CertificationItem[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  certificationsEyebrow?: string;
  certificationsTitle?: string;
}

export function EducationSection({
  education = [],
  certifications = [],
  eyebrow = 'Academic Background',
  title = 'Education & Honors',
  subtitle = 'Undergraduate aerospace studies, International Baccalaureate diploma, and certified proficiencies.',
  certificationsEyebrow = 'Standardized Credentials',
  certificationsTitle = 'Standardized Exams & Certifications',
}: EducationSectionProps) {
  const safeEducation = Array.isArray(education) ? education : [];
  const safeCertifications = Array.isArray(certifications) ? certifications : [];

  if (safeEducation.length === 0 && safeCertifications.length === 0) {
    return null;
  }

  return (
    <section id="education" className="ds-section bg-zinc-950/30">
      <div className="ds-container">
        {/* Section Header */}
        <div className="ds-section-header">
          <div className="ds-section-eyebrow">
            <GraduationCap className="w-4 h-4 text-white" />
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

        {/* Education Cards */}
        {safeEducation.length > 0 && (
          <div className="space-y-6 mb-10">
            {safeEducation.map((item) => (
              <div
                key={item.id}
                className="ds-card p-6 hover:border-white/[0.16] transition-colors duration-300"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 mb-3">
                  <div>
                    <h3 className="text-base md:text-lg font-bold text-white tracking-tight">
                      {item.degree}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs md:text-sm text-zinc-400 mt-1">
                      <span className="font-semibold text-zinc-200">{item.institution}</span>
                      {item.location && (
                        <span className="flex items-center gap-1 text-[11px] text-zinc-400">
                          <MapPin className="w-3 h-3" />
                          {item.location}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.score && item.score.trim() !== '' && (
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                        {item.score}
                      </span>
                    )}
                    {item.period && (
                      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono text-zinc-300 bg-zinc-800/70 border border-white/[0.08]">
                        <Calendar className="w-3 h-3" />
                        {item.period}
                      </span>
                    )}
                  </div>
                </div>

                {Array.isArray(item.highlights) && item.highlights.length > 0 && (
                  <ul className="space-y-2 pt-3 border-t border-white/[0.07]">
                    {item.highlights
                      .filter((h) => h && h.trim())
                      .map((highlight, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs text-zinc-300">
                          <span aria-hidden="true" className="w-2 h-px bg-zinc-500 mt-2 shrink-0" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Certifications & Exams Row */}
        {safeCertifications.length > 0 && (
          <div>
            <div className="ds-section-eyebrow mb-4">
              <Award className="w-4 h-4 text-white" />
              <span>{certificationsTitle}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {safeCertifications.map((cert) => (
                <div
                  key={cert.id}
                  className="ds-card p-5 hover:border-white/[0.16] transition-colors duration-300 flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[10px] font-mono text-zinc-400 block mb-1.5">
                      {cert.issuer} {cert.date ? `• ${cert.date}` : ''}
                    </span>
                    <h4 className="text-xs sm:text-sm font-bold text-white mb-1.5 leading-snug">
                      {cert.title}
                    </h4>
                    {cert.details && (
                      <p className="text-[11px] text-zinc-400 leading-relaxed font-mono line-clamp-2">
                        {cert.details}
                      </p>
                    )}
                  </div>

                  {cert.score && cert.score.trim() !== '' && (
                    <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between gap-2">
                      <span className="text-[10px] text-zinc-400 font-medium">Result</span>
                      <span className="text-[11px] font-bold text-white font-mono bg-zinc-800/80 px-2 py-0.5 rounded-md border border-white/[0.06] truncate">
                        {cert.score}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
