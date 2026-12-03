'use client';

import React from 'react';
import { EducationItem, CertificationItem } from '@/types/content';
import { GraduationCap, Award, CheckCircle2, Calendar, MapPin } from 'lucide-react';

interface BetaEducationSectionProps {
  education?: EducationItem[];
  certifications?: CertificationItem[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  certificationsTitle?: string;
}

export function BetaEducationSection({
  education = [],
  certifications = [],
  eyebrow = 'Academic Background',
  title = 'Education & Honors',
  subtitle,
  certificationsTitle = 'Exams & Certifications',
}: BetaEducationSectionProps) {
  const safeEducation = Array.isArray(education) ? education : [];
  const safeCertifications = Array.isArray(certifications) ? certifications : [];

  if (safeEducation.length === 0 && safeCertifications.length === 0) return null;

  return (
    <section id="education" className="py-14 md:py-16 border-t border-white/10 relative">
      <div className="max-w-5xl mx-auto px-6">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#a6f26b] uppercase tracking-widest mb-2">
            <GraduationCap className="w-4 h-4" />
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

        {/* Education Cards */}
        {safeEducation.length > 0 && (
          <div className="space-y-4 md:space-y-5 mb-10">
            {safeEducation.map((item) => (
              <div key={item.id} className="beta-card p-6 rounded-3xl">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                  <div>
                    <h3 className="text-base md:text-lg font-bold text-white tracking-tight">
                      {item.degree}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs md:text-sm text-zinc-300 mt-1">
                      <span className="font-semibold text-white">{item.institution}</span>
                      {item.location && (
                        <span className="flex items-center gap-1 text-[11px] text-zinc-400">
                          <MapPin className="w-3 h-3 text-[#f06d5b]" />
                          {item.location}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.score && item.score.trim() !== '' && (
                      <span className="px-3 py-1 rounded-full text-[11px] font-semibold text-[#a6f26b] bg-[#a6f26b]/10 border border-[#a6f26b]/25">
                        {item.score}
                      </span>
                    )}
                    {item.period && (
                      <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono text-zinc-300 bg-white/[0.04] border border-white/10">
                        <Calendar className="w-3 h-3 text-[#7af0f8]" />
                        {item.period}
                      </span>
                    )}
                  </div>
                </div>

                {Array.isArray(item.highlights) && item.highlights.length > 0 && (
                  <ul className="space-y-2 pt-3 border-t border-white/10">
                    {item.highlights
                      .filter((h) => h && h.trim())
                      .map((highlight, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs text-zinc-300 leading-relaxed"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#7af0f8] mt-0.5 shrink-0" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Certifications */}
        {safeCertifications.length > 0 && (
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-300 uppercase tracking-widest mb-4">
              <Award className="w-4 h-4 text-[#f06d5b]" />
              <span>{certificationsTitle}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {safeCertifications.map((cert) => (
                <div
                  key={cert.id}
                  className="beta-card p-5 rounded-2xl flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[11px] font-mono text-[#8e9bff] block mb-1.5">
                      {cert.issuer}
                      {cert.date ? ` • ${cert.date}` : ''}
                    </span>
                    <h4 className="text-sm font-bold text-white mb-1.5 leading-snug">
                      {cert.title}
                    </h4>
                    {cert.details && (
                      <p className="text-[11px] text-zinc-400 leading-relaxed font-mono line-clamp-2">
                        {cert.details}
                      </p>
                    )}
                  </div>

                  {cert.score && cert.score.trim() !== '' && (
                    <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between">
                      <span className="text-[10px] text-zinc-400 font-medium">Credential</span>
                      <span className="text-[11px] font-bold text-white font-mono beta-badge-prism px-2.5 py-0.5 rounded-full">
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
