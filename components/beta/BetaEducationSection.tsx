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
    <section id="education" className="py-16 md:py-20 border-t border-white/10 relative">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#a6f26b] uppercase tracking-widest mb-2">
            <GraduationCap className="w-4 h-4" />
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

        {/* Education Split Plates */}
        {safeEducation.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            {safeEducation.map((item, idx) => (
              <div
                key={item.id}
                className={`${
                  idx === 0 ? 'beta-cream-plate' : 'beta-card'
                } p-6 md:p-7 rounded-[2rem] flex flex-col justify-between`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    {item.period && (
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono ${
                          idx === 0
                            ? 'bg-[#111115] text-white'
                            : 'bg-white/[0.06] border border-white/15 text-zinc-200'
                        }`}
                      >
                        <Calendar className="w-3 h-3 text-[#7af0f8]" />
                        {item.period}
                      </span>
                    )}
                    {item.score && item.score.trim() !== '' && (
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                          idx === 0
                            ? 'bg-black/10 text-black'
                            : 'bg-[#a6f26b]/15 border border-[#a6f26b]/30 text-[#a6f26b]'
                        }`}
                      >
                        {item.score}
                      </span>
                    )}
                  </div>

                  <h3
                    className={`text-lg md:text-xl font-bold tracking-tight ${
                      idx === 0 ? 'text-[#111115]' : 'text-white'
                    }`}
                  >
                    {item.degree}
                  </h3>

                  <div
                    className={`flex flex-wrap items-center gap-2.5 text-xs md:text-sm mt-1 ${
                      idx === 0 ? 'text-black/75' : 'text-zinc-300'
                    }`}
                  >
                    <span className="font-semibold">{item.institution}</span>
                    {item.location && (
                      <span className="flex items-center gap-1 text-[11px] opacity-80">
                        <MapPin className="w-3 h-3 text-[#f06d5b]" />
                        {item.location}
                      </span>
                    )}
                  </div>
                </div>

                {Array.isArray(item.highlights) && item.highlights.length > 0 && (
                  <ul
                    className={`space-y-2 pt-4 mt-4 border-t ${
                      idx === 0 ? 'border-black/15' : 'border-white/10'
                    }`}
                  >
                    {item.highlights
                      .filter((h) => h && h.trim())
                      .map((highlight, hIdx) => (
                        <li
                          key={hIdx}
                          className={`flex items-start gap-2.5 text-xs leading-relaxed ${
                            idx === 0 ? 'text-black/80' : 'text-zinc-300'
                          }`}
                        >
                          <CheckCircle2
                            className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                              idx === 0 ? 'text-[#f06d5b]' : 'text-[#7af0f8]'
                            }`}
                          />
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
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-200 uppercase tracking-widest mb-4">
              <Award className="w-4 h-4 text-[#f06d5b]" />
              <span>{certificationsTitle}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {safeCertifications.map((cert) => (
                <div
                  key={cert.id}
                  className="beta-card p-5 rounded-3xl flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[11px] font-mono text-[#7af0f8] block mb-1.5">
                      {cert.issuer}
                      {cert.date ? ` • ${cert.date}` : ''}
                    </span>
                    <h4 className="text-sm font-bold text-white mb-1.5 leading-snug">
                      {cert.title}
                    </h4>
                    {cert.details && (
                      <p className="text-[11px] text-zinc-300 leading-relaxed font-mono line-clamp-2">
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
