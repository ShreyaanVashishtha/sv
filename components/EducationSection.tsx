'use client';

import React from 'react';
import { EducationItem, CertificationItem } from '@/types/content';
import { GraduationCap, Award, CheckCircle2, Calendar, MapPin } from 'lucide-react';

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
    <section id="education" className="py-14 md:py-16 border-t border-white/5 relative bg-zinc-950/30">
      <div className="max-w-5xl mx-auto px-6">
        {/* Section Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 uppercase tracking-widest mb-1.5">
            <GraduationCap className="w-4 h-4 text-white" />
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

        {/* Education Cards */}
        {safeEducation.length > 0 && (
          <div className="space-y-4 md:space-y-5 mb-10">
            {safeEducation.map((item) => (
              <div
                key={item.id}
                className="p-5 md:p-6 rounded-2xl bg-zinc-900/40 border border-white/10 hover:border-white/20 hover:-translate-y-0.5 hover:shadow-card-subtle transition-all duration-300"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-base md:text-lg font-bold text-white tracking-tight">
                      {item.degree}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs md:text-sm text-zinc-400 mt-0.5">
                      <span className="font-semibold text-zinc-200">{item.institution}</span>
                      {item.location && (
                        <span className="flex items-center gap-1 text-[11px] text-zinc-500">
                          <MapPin className="w-3 h-3" />
                          {item.location}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.score && item.score.trim() !== '' && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                        {item.score}
                      </span>
                    )}
                    {item.period && (
                      <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono text-zinc-400 bg-zinc-800/60 border border-white/5">
                        <Calendar className="w-3 h-3" />
                        {item.period}
                      </span>
                    )}
                  </div>
                </div>

                {Array.isArray(item.highlights) && item.highlights.length > 0 && (
                  <ul className="space-y-1.5 pt-2.5 border-t border-white/5">
                    {item.highlights
                      .filter((h) => h && h.trim())
                      .map((highlight, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-zinc-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-zinc-500 mt-0.5 shrink-0" />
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
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 uppercase tracking-widest mb-4">
              <Award className="w-4 h-4 text-white" />
              <span>{certificationsTitle}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
              {safeCertifications.map((cert) => (
                <div
                  key={cert.id}
                  className="p-4 rounded-xl bg-zinc-900/30 border border-white/10 hover:border-white/20 hover:-translate-y-0.5 hover:shadow-card-subtle transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[10px] font-mono text-zinc-500 block mb-1">
                      {cert.issuer} {cert.date ? `• ${cert.date}` : ''}
                    </span>
                    <h4 className="text-xs sm:text-sm font-bold text-white mb-1 leading-snug">
                      {cert.title}
                    </h4>
                    {cert.details && (
                      <p className="text-[11px] text-zinc-400 leading-relaxed font-mono line-clamp-2">
                        {cert.details}
                      </p>
                    )}
                  </div>

                  {cert.score && cert.score.trim() !== '' && (
                    <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between">
                      <span className="text-[10px] text-zinc-500 font-medium">Result</span>
                      <span className="text-[11px] font-bold text-white font-mono bg-zinc-800 px-2 py-0.5 rounded">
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
