'use client';

import React, { useState, useMemo } from 'react';
import {
  Project,
  ExperienceItem,
  EducationItem,
  CertificationItem,
} from '@/types/content';
import { ZineDetailItem } from '@/components/beta/ZineModal';

interface BetaEditorialFeedProps {
  projects: Project[];
  experience: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  onOpenDetail: (item: ZineDetailItem) => void;
}

interface FeedEntry {
  detail: ZineDetailItem;
  filterKey: 'Experience' | 'Projects' | 'Education' | 'Credentials';
  footerMeta: string;
  imageUrl?: string;
  swatchColor: string;
  indexCode: string;
}

export function BetaEditorialFeed({
  projects,
  experience,
  education,
  certifications,
  onOpenDetail,
}: BetaEditorialFeedProps) {
  const [filter, setFilter] = useState<'All' | 'Experience' | 'Projects' | 'Education' | 'Credentials'>('All');

  const entries = useMemo<FeedEntry[]>(() => {
    const out: FeedEntry[] = [];
    const swatches = ['#C4F82A', '#2E5BFF', '#FF4F38', '#C792EA', '#111111'];

    experience.forEach((exp, i) => {
      out.push({
        filterKey: 'Experience',
        footerMeta: exp.period || 'Active Role',
        swatchColor: swatches[i % swatches.length],
        indexCode: `EXP-${String(i + 1).padStart(2, '0')}`,
        detail: {
          id: exp.id,
          kind: 'experience',
          category: 'Experience',
          title: `${exp.role} — ${exp.company}`,
          subtitle: exp.company,
          period: exp.period,
          description: exp.description,
          bullets: exp.highlights,
          accent: 'cobalt',
        },
      });
    });

    education.forEach((ed, i) => {
      out.push({
        filterKey: 'Education',
        footerMeta: ed.period || ed.institution,
        swatchColor: i === 0 ? '#C4F82A' : '#111111',
        indexCode: `EDU-${String(i + 1).padStart(2, '0')}`,
        detail: {
          id: ed.id,
          kind: 'education',
          category: 'Education & Honors',
          title: ed.degree,
          subtitle: ed.institution,
          period: ed.period,
          description: `${ed.institution}${ed.location ? ` • ${ed.location}` : ''}`,
          bullets: ed.highlights,
          accent: 'lime',
        },
      });
    });

    projects.forEach((p, i) => {
      out.push({
        filterKey: 'Projects',
        footerMeta: p.category || 'Engineering System',
        imageUrl: p.imageUrl,
        swatchColor: swatches[(i + 1) % swatches.length],
        indexCode: `SYS-${String(i + 1).padStart(2, '0')}`,
        detail: {
          id: `feed-${p.id}`,
          kind: 'project',
          category: p.category || 'Project',
          title: p.title,
          description: p.description,
          bullets: p.longDescription
            ?.split('\n\n')
            .map((s) => s.replace(/^•\s*/, '').trim())
            .filter(Boolean),
          tags: p.tags,
          imageUrl: p.imageUrl,
          demoUrl: p.demoUrl,
          githubUrl: p.githubUrl,
          accent: 'coral',
        },
      });
    });

    certifications.forEach((cert, i) => {
      out.push({
        filterKey: 'Credentials',
        footerMeta: cert.date ? `${cert.issuer} • ${cert.date}` : cert.issuer,
        swatchColor: '#F7F5EE',
        indexCode: `CERT-${String(i + 1).padStart(2, '0')}`,
        detail: {
          id: cert.id,
          kind: 'certification',
          category: 'Credential',
          title: cert.title,
          subtitle: cert.issuer,
          period: cert.date,
          description: cert.details || `Issued by ${cert.issuer}`,
          accent: 'receipt',
        },
      });
    });

    return out;
  }, [projects, experience, education, certifications]);

  const filters: Array<'All' | 'Experience' | 'Projects' | 'Education' | 'Credentials'> = [
    'All',
    'Experience',
    'Projects',
    'Education',
    'Credentials',
  ];

  // When 'All' is chosen, curate a punchy 8-item overview (no clutter); filtered tabs show every matching entry
  const visibleEntries = useMemo(() => {
    if (filter === 'All') {
      const topExp = entries.filter((e) => e.filterKey === 'Experience').slice(0, 3);
      const topEdu = entries.filter((e) => e.filterKey === 'Education').slice(0, 2);
      const topCert = entries.filter((e) => e.filterKey === 'Credentials').slice(0, 3);
      return [...topExp, ...topEdu, ...topCert];
    }
    return entries.filter((e) => e.filterKey === filter);
  }, [entries, filter]);

  const featuredTwo = visibleEntries.slice(0, 2);
  const standardRest = visibleEntries.slice(2);

  return (
    <section
      id="editorial-feed"
      className="bg-[#F6F6F6] text-[#111111] pt-20 pb-16 px-5 md:pt-24 md:px-6"
    >
      <div className="max-w-[1360px] mx-auto">
        {/* Header & Interactive Filter Pills */}
        <div className="flex flex-wrap items-end justify-between gap-5 pb-10 border-b border-black/[0.10]">
          <div>
            <span className="font-zine-mono text-xs font-bold uppercase tracking-[0.08em] text-[#52525B] block mb-2">
              Experience, Education &amp; Credentials
            </span>
            <h2 className="zine-h2 text-[#111111]">Editorial Index</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {filters.map((f) => {
              const active = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`rounded-full px-[18px] py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#111111] text-white border border-[#111111]'
                      : 'bg-white text-[#111111] border border-black/[0.12] hover:border-black/40'
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>

        {/* Top Featured Row: 2-Column 16:10 */}
        {featuredTwo.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7 mt-10">
            {featuredTwo.map((entry) => (
              <article
                key={entry.detail.id}
                onClick={() => onOpenDetail(entry.detail)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenDetail(entry.detail);
                  }
                }}
                className="group cursor-pointer text-left"
              >
                <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#E4E4E7]">
                  {entry.imageUrl ? (
                    <img
                      src={entry.imageUrl}
                      alt={entry.detail.title}
                      className="w-full h-full object-cover transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      className="w-full h-full p-7 flex flex-col justify-between transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      style={{
                        backgroundColor: entry.swatchColor === '#111111' ? '#121215' : entry.swatchColor,
                        color:
                          entry.swatchColor === '#2E5BFF' || entry.swatchColor === '#111111'
                            ? '#FFFFFF'
                            : '#111111',
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-zine-mono text-xs font-bold uppercase tracking-[0.08em]">
                          {entry.indexCode}
                        </span>
                        <span className="font-zine-mono text-xs opacity-75">
                          {entry.detail.subtitle || entry.filterKey}
                        </span>
                      </div>
                      <div className="font-zine-mono text-3xl sm:text-4xl font-extrabold tracking-tight opacity-90 truncate">
                        {entry.detail.title.includes('@')
                          ? entry.detail.title.split('@')[1].split('—')[0].trim().toUpperCase()
                          : entry.detail.title.split('—')[0].trim().slice(0, 18).toUpperCase()}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-3.5">
                  <span className="font-zine-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#52525B] block">
                    {entry.detail.category}
                  </span>
                  <h3 className="zine-h3-feed text-[#111111] mt-1.5">
                    <span className="zine-underline-link">{entry.detail.title}</span>
                  </h3>
                  <p className="text-sm text-[#52525B] mt-2 line-clamp-2">
                    {entry.detail.description}
                  </p>
                  <div className="font-zine-mono text-xs text-[#71717A] mt-3">
                    {entry.footerMeta}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Standard Grid Rows: 3-Column 16:9 */}
        {standardRest.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
            {standardRest.map((entry) => (
              <article
                key={entry.detail.id}
                onClick={() => onOpenDetail(entry.detail)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenDetail(entry.detail);
                  }
                }}
                className="group cursor-pointer text-left"
              >
                <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#E4E4E7] border border-black/[0.06]">
                  {entry.imageUrl ? (
                    <img
                      src={entry.imageUrl}
                      alt={entry.detail.title}
                      className="w-full h-full object-cover transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      className="w-full h-full p-5 flex flex-col justify-between transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      style={{
                        backgroundColor:
                          entry.swatchColor === '#111111'
                            ? '#121215'
                            : entry.swatchColor === '#F7F5EE'
                            ? '#FFFFFF'
                            : entry.swatchColor,
                        color:
                          entry.swatchColor === '#2E5BFF' || entry.swatchColor === '#111111'
                            ? '#FFFFFF'
                            : '#111111',
                      }}
                    >
                      <span className="font-zine-mono text-[11px] font-bold uppercase tracking-[0.08em]">
                        {entry.indexCode}
                      </span>
                      <div className="font-zine-mono text-2xl font-extrabold tracking-tight truncate opacity-85">
                        {entry.detail.subtitle || entry.filterKey}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-3.5">
                  <span className="font-zine-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#52525B] block">
                    {entry.detail.category}
                  </span>
                  <h3 className="zine-h3-feed text-[#111111] mt-1">
                    <span className="zine-underline-link">{entry.detail.title}</span>
                  </h3>
                  <div className="font-zine-mono text-xs text-[#71717A] mt-2">
                    {entry.footerMeta}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
