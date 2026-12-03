'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { WebsiteData, Project } from '@/types/content';
import { WrappedBackground } from '@/components/beta/WrappedBackground';
import { WrappedModal } from '@/components/beta/WrappedModal';
import { BrandLogo } from '@/components/BrandLogo';
import { copyToClipboard } from '@/lib/clipboard';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Box,
  Camera,
  Check,
  Copy,
  ExternalLink,
  Github,
  Grid,
  Linkedin,
  Mail,
  RotateCcw,
  Send,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface WrappedExperienceProps {
  data: WebsiteData;
}

const CHAPTERS = [
  { id: 'intro', label: 'Intro' },
  { id: 'focus', label: '2026 Focus' },
  { id: 'projects', label: 'Builds Deck' },
  { id: 'toolkit', label: 'Toolkit' },
  { id: 'milestones', label: 'Milestones' },
  { id: 'contact', label: 'Contact' },
];

export function WrappedExperience({ data }: WrappedExperienceProps) {
  const [chapter, setChapter] = useState(0);
  const [projectIdx, setProjectIdx] = useState(0);
  const [skillTab, setSkillTab] = useState(0);
  const [milestoneMode, setMilestoneMode] = useState<'experience' | 'education'>('experience');
  const [expIdx, setExpIdx] = useState(0);
  const [indexOpen, setIndexOpen] = useState(false);
  const [modalProject, setModalProject] = useState<Project | null>(null);

  // Contact form state
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const projects = Array.isArray(data.projects) ? data.projects : [];
  const skills = Array.isArray(data.skills) ? data.skills : [];
  const experience = Array.isArray(data.experience) ? data.experience : [];
  const education = Array.isArray(data.education) ? data.education : [];
  const certifications = Array.isArray(data.certifications) ? data.certifications : [];
  const metrics = Array.isArray(data.profile?.metrics) ? data.profile.metrics : [];

  const isLightCream = chapter === 1;
  const displayEmail =
    data.settings?.contact?.publicDisplayEmail || data.profile?.email || 'contact@sv7.dev';

  const linkedinUrl =
    data.socials?.find((s) => s.url.includes('linkedin.com'))?.url ||
    'https://www.linkedin.com/in/shreyaanv/';
  const githubUrl =
    data.socials?.find((s) => s.url.includes('github.com'))?.url ||
    'https://github.com/ShreyaanVashishtha';

  // Keyboard navigation between chapters (ignored when typing in inputs or modal open)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modalProject || indexOpen) {
        if (e.key === 'Escape') setIndexOpen(false);
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowRight') {
        setChapter((c) => Math.min(CHAPTERS.length - 1, c + 1));
      } else if (e.key === 'ArrowLeft') {
        setChapter((c) => Math.max(0, c - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalProject, indexOpen]);

  const goChapter = (idx: number) => {
    setChapter(Math.max(0, Math.min(CHAPTERS.length - 1, idx)));
    setIndexOpen(false);
  };

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(displayEmail);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setSubmitted(true);
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      } else {
        setErrorMsg(json.error || 'Failed to send message.');
      }
    } catch {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeProject = projects[projectIdx] || projects[0] || null;
  const activeSkillGroup = skills[skillTab] || skills[0] || null;
  const activeExp = experience[expIdx] || experience[0] || null;

  return (
    <div
      className={`relative min-h-[100dvh] flex flex-col justify-between transition-colors duration-500 ${
        isLightCream ? 'text-[#141417]' : 'text-[#f5f3ee]'
      }`}
    >
      {/* Dynamic Cursor-Reactive Iridescent Ribbon & Film Grain Backdrop */}
      <WrappedBackground chapterIndex={chapter} />

      {/* Top Story Progress Bars + Minimalist Wrapped Header (Reference 1) */}
      <header className="relative z-30 w-full max-w-5xl mx-auto px-5 pt-4 sm:pt-5">
        {/* 6 Story Progress Segments */}
        <div className="grid grid-cols-6 gap-1.5 mb-3.5" role="tablist" aria-label="Story chapters">
          {CHAPTERS.map((ch, idx) => {
            const isPast = idx < chapter;
            const isCurrent = idx === chapter;
            return (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Chapter ${idx + 1}: ${ch.label}`}
                onClick={() => goChapter(idx)}
                className={`h-1.5 rounded-full overflow-hidden transition-all cursor-pointer ${
                  isLightCream ? 'bg-black/15' : 'bg-white/20'
                }`}
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isCurrent
                      ? 'w-full bg-gradient-to-r from-[#f16e5a] via-[#7df2f8] to-[#8f9cff]'
                      : isPast
                      ? isLightCream
                        ? 'w-full bg-[#141417]'
                        : 'w-full bg-white'
                      : 'w-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Clean Top Chrome Bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => goChapter(0)}
              className="flex items-center gap-2.5 group cursor-pointer"
            >
              <BrandLogo
                style={data.settings?.header?.logoStyle || 'tc1-balanced'}
                badgeText={data.settings?.header?.logoBadge || 'sv7'}
              />
              <span
                className={`font-bold text-sm tracking-tight ${
                  isLightCream ? 'text-[#141417]' : 'text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.55)]'
                }`}
              >
                {data.settings?.siteName || 'sv7.dev'}
              </span>
            </button>

            <Link
              href="/"
              className={`font-w-mono text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-full border inline-flex items-center gap-1 transition-colors ${
                isLightCream
                  ? 'bg-black/5 border-black/20 text-black/80 hover:bg-black/10'
                  : 'bg-black/40 border-white/25 text-white hover:bg-black/60 backdrop-blur-md'
              }`}
            >
              <span>Main Site</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`hidden sm:inline-block font-w-mono text-xs px-2.5 py-1 rounded-full ${
                isLightCream
                  ? 'text-black/75 bg-black/5'
                  : 'text-white bg-black/35 backdrop-blur-md border border-white/15'
              }`}
            >
              0{chapter + 1} / 0{CHAPTERS.length}
            </span>
            <button
              type="button"
              onClick={() => setIndexOpen(true)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                isLightCream
                  ? 'bg-black/10 border-black/15 text-[#141417] hover:bg-black/15'
                  : 'bg-black/35 border-white/20 text-white hover:bg-white/10 backdrop-blur-md'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Single-Chapter Stage (Zero Clutter, Smooth Kinetic Transitions) */}
      <main className="relative z-20 flex-1 flex items-center justify-center px-5 py-6 sm:py-8">
        <div key={chapter} className="w-full max-w-4xl mx-auto wrapped-chapter-enter">
          {/* CHAPTER 0: INTRO COVER (Reference 1 Composition) */}
          {chapter === 0 && (
            <div className="text-center flex flex-col items-center justify-center py-6 sm:py-10">
              <div className="wrapped-stagger-1 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/45 border border-white/20 backdrop-blur-md text-[11px] font-w-mono uppercase tracking-widest text-white mb-6">
                <span className="w-2 h-2 rounded-full bg-[#7df2f8]" />
                <span>2026 Engineering Portfolio</span>
              </div>

              {/* Giant Slanted Condensed Ink + Chromatic Edge Display Lockup */}
              <div className="wrapped-stagger-2 select-none">
                <div className="font-w-display wrapped-title-dark-rim text-5xl sm:text-7xl md:text-[5.75rem] leading-[0.88] tracking-tight">
                  2026
                </div>
                <h1 className="font-w-display wrapped-title-dark-rim text-6xl sm:text-8xl md:text-[6.75rem] leading-[0.88] tracking-tight -mt-1">
                  {data.profile?.name || 'Shreyaan Vashishtha'}
                </h1>
              </div>

              <p className="wrapped-stagger-3 mt-7 text-sm sm:text-base md:text-lg text-zinc-200 max-w-lg mx-auto leading-relaxed font-medium">
                {data.profile?.title || 'BEng Mechanical Engineering @ HKUST'}
              </p>

              {/* Signature Reference 1 Two-Button Pill Stack */}
              <div className="wrapped-stagger-4 mt-8 flex flex-col w-full max-w-[260px] gap-3">
                <button
                  type="button"
                  onClick={() => goChapter(1)}
                  className="wrapped-btn-primary w-full py-3.5 px-6 rounded-full text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Start Recap</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => goChapter(2)}
                  className="wrapped-btn-halo w-full py-3.5 px-6 rounded-full text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Featured Builds</span>
                </button>
              </div>
            </div>
          )}

          {/* CHAPTER 1: 2026 FOCUS (Reference 2 Warm Analog Cream + Optical Halation Mood) */}
          {chapter === 1 && (
            <div className="space-y-7 text-center sm:text-left">
              <div className="wrapped-stagger-1 space-y-2">
                <span className="font-w-mono text-xs uppercase tracking-widest text-black/65 font-bold block">
                  02 // Engineering Focus
                </span>
                <h2 className="font-w-display text-5xl sm:text-7xl text-[#141417] tracking-tight">
                  Systems In Motion
                </h2>
                <p className="text-sm sm:text-base text-black/75 max-w-2xl leading-relaxed font-medium">
                  {data.profile?.tagline}
                </p>
              </div>

              {/* 4 Oversized Focus Metrics inside Cream Glass Plates */}
              <div className="wrapped-stagger-2 grid grid-cols-2 md:grid-cols-4 gap-3.5">
                {metrics.map((m, idx) => (
                  <div
                    key={idx}
                    className="wrapped-cream-card rounded-3xl p-5 flex flex-col justify-between text-left"
                  >
                    <span className="font-w-mono text-[10px] uppercase tracking-wider text-black/60 font-bold">
                      {m.label}
                    </span>
                    <span className="text-lg sm:text-xl font-extrabold text-[#141417] mt-2 tracking-tight">
                      {m.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Bio Summary */}
              {Array.isArray(data.profile?.bio) && data.profile.bio.length > 0 && (
                <div className="wrapped-stagger-3 wrapped-cream-card rounded-3xl p-6 text-left grid grid-cols-1 md:grid-cols-3 gap-4">
                  {data.profile.bio.map((line, i) => (
                    <p
                      key={i}
                      className="text-xs sm:text-sm text-black/80 leading-relaxed font-medium border-l-2 border-[#f16e5a] pl-3"
                    >
                      {line}
                    </p>
                  ))}
                </div>
              )}

              <div className="wrapped-stagger-4 flex justify-center sm:justify-start">
                <button
                  type="button"
                  onClick={() => goChapter(2)}
                  className="wrapped-btn-primary px-7 py-3.5 rounded-full text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>See Featured Builds</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* CHAPTER 2: FEATURED BUILDS DECK (Interactive 1-Card-at-a-Time Collector Deck) */}
          {chapter === 2 && activeProject && (
            <div className="space-y-6">
              <div className="wrapped-stagger-1 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <span className="font-w-mono text-xs uppercase tracking-widest text-[#7df2f8] block mb-1">
                    03 // Collector Deck ({projectIdx + 1} of {projects.length})
                  </span>
                  <h2 className="font-w-display wrapped-title-light-rim text-4xl sm:text-6xl">
                    Featured Builds
                  </h2>
                </div>

                {/* Quick Card Switcher Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {projects.map((p, idx) => (
                    <button
                      key={p.id || idx}
                      type="button"
                      onClick={() => setProjectIdx(idx)}
                      className={`px-3 py-1.5 rounded-full font-w-mono text-xs transition-all cursor-pointer ${
                        idx === projectIdx
                          ? 'wrapped-btn-primary'
                          : 'bg-white/10 text-zinc-300 hover:text-white border border-white/15'
                      }`}
                    >
                      0{idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Focused Collector Card with Stacked Card Accent */}
              <div className="wrapped-stagger-2 relative">
                {/* Soft peeking card layers behind */}
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute inset-x-4 -bottom-3 h-8 rounded-b-3xl bg-white/[0.06] border border-white/10 -z-10"
                />

                <div
                  key={activeProject.id}
                  className="wrapped-glass rounded-[2rem] overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-2xl wrapped-chapter-enter"
                >
                  {activeProject.imageUrl && (
                    <div className="wrapped-photo-bloom md:col-span-5 relative aspect-[16/10] md:aspect-auto md:min-h-[340px] bg-black">
                      <img
                        src={activeProject.imageUrl}
                        alt={activeProject.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-4 left-4 z-10 font-w-mono text-[11px] font-bold px-3 py-1 rounded-full bg-black/75 border border-white/25 text-white">
                        #0{projectIdx + 1}
                      </span>
                    </div>
                  )}

                  <div
                    className={`${
                      activeProject.imageUrl ? 'md:col-span-7' : 'md:col-span-12'
                    } p-6 sm:p-8 flex flex-col justify-between space-y-5`}
                  >
                    <div>
                      <span className="font-w-mono text-[11px] uppercase tracking-wider text-[#f16e5a] block mb-2">
                        {activeProject.category || 'Engineering'}
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight leading-snug">
                        {activeProject.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mt-3">
                        {activeProject.description}
                      </p>

                      {Array.isArray(activeProject.tags) && activeProject.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-4">
                          {activeProject.tags.slice(0, 6).map((t, i) => (
                            <span
                              key={i}
                              className="font-w-mono text-[11px] px-2.5 py-0.5 rounded-full bg-white/[0.07] border border-white/15 text-zinc-200"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setModalProject(activeProject)}
                          className="wrapped-btn-primary px-5 py-2.5 rounded-full text-xs cursor-pointer"
                        >
                          Read Engineering Notes
                        </button>
                        {activeProject.githubUrl && (
                          <a
                            href={activeProject.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="wrapped-btn-halo px-4 py-2.5 rounded-full text-xs inline-flex items-center gap-1.5"
                          >
                            <Github className="w-3.5 h-3.5" />
                            <span>GitHub</span>
                          </a>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setProjectIdx((p) => (p - 1 + projects.length) % projects.length)
                          }
                          aria-label="Previous project"
                          className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                        >
                          <ArrowLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setProjectIdx((p) => (p + 1) % projects.length)}
                          aria-label="Next project"
                          className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CHAPTER 3: THE TOOLKIT (Skills & Stack) */}
          {chapter === 3 && activeSkillGroup && (
            <div className="space-y-7 text-center">
              <div className="wrapped-stagger-1 space-y-2">
                <span className="font-w-mono text-xs uppercase tracking-widest text-[#bde875] block">
                  04 // Disciplines &amp; Stack
                </span>
                <h2 className="font-w-display wrapped-title-light-rim text-5xl sm:text-7xl">
                  The Toolkit
                </h2>
              </div>

              <div className="wrapped-stagger-2 flex flex-wrap items-center justify-center gap-2">
                {skills.map((group, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSkillTab(idx)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm transition-all cursor-pointer ${
                      idx === skillTab ? 'wrapped-btn-primary' : 'wrapped-btn-halo'
                    }`}
                  >
                    {group.category}
                  </button>
                ))}
              </div>

              <div
                key={skillTab}
                className="wrapped-stagger-3 wrapped-glass rounded-[2rem] p-7 sm:p-10 wrapped-chapter-enter"
              >
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {activeSkillGroup.items.map((item, i) => (
                    <span
                      key={i}
                      className="px-5 py-2.5 rounded-full bg-white/[0.08] border border-white/20 text-sm sm:text-base font-semibold text-white hover:border-[#7df2f8] hover:bg-white/[0.14] transition-all"
                    >
                      {item.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* CHAPTER 4: MILESTONES (Experience & Education) */}
          {chapter === 4 && (
            <div className="space-y-6">
              <div className="wrapped-stagger-1 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="font-w-mono text-xs uppercase tracking-widest text-[#f16e5a] block mb-1">
                    05 // Track Record
                  </span>
                  <h2 className="font-w-display wrapped-title-light-rim text-4xl sm:text-6xl">
                    Milestones
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMilestoneMode('experience')}
                    className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                      milestoneMode === 'experience' ? 'wrapped-btn-primary' : 'wrapped-btn-halo'
                    }`}
                  >
                    Experience ({experience.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setMilestoneMode('education')}
                    className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                      milestoneMode === 'education' ? 'wrapped-btn-primary' : 'wrapped-btn-halo'
                    }`}
                  >
                    Education &amp; Credentials
                  </button>
                </div>
              </div>

              {milestoneMode === 'experience' && activeExp ? (
                <div className="wrapped-stagger-2 grid grid-cols-1 md:grid-cols-12 gap-5">
                  <div className="md:col-span-5 space-y-2 max-h-[340px] overflow-y-auto pr-1">
                    {experience.map((item, idx) => (
                      <button
                        key={item.id || idx}
                        type="button"
                        onClick={() => setExpIdx(idx)}
                        className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                          idx === expIdx
                            ? 'bg-white text-[#141417] border-white font-bold shadow-lg'
                            : 'bg-black/40 border-white/10 text-zinc-300 hover:border-white/25 hover:text-white'
                        }`}
                      >
                        <div className="text-xs sm:text-sm truncate">{item.role}</div>
                        <div
                          className={`text-[11px] font-w-mono truncate mt-0.5 ${
                            idx === expIdx ? 'text-black/65' : 'text-zinc-400'
                          }`}
                        >
                          {item.company}
                        </div>
                      </button>
                    ))}
                  </div>

                  <div
                    key={activeExp.id}
                    className="md:col-span-7 wrapped-glass rounded-3xl p-6 sm:p-7 space-y-4 wrapped-chapter-enter"
                  >
                    <div>
                      <span className="font-w-mono text-[11px] text-[#7df2f8] block mb-1">
                        {activeExp.period}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-bold text-white">
                        {activeExp.role}
                      </h3>
                      <p className="text-sm text-zinc-300 font-medium">{activeExp.company}</p>
                    </div>
                    {activeExp.description && (
                      <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                        {activeExp.description}
                      </p>
                    )}
                    {Array.isArray(activeExp.highlights) && activeExp.highlights.length > 0 && (
                      <ul className="space-y-2 pt-3 border-t border-white/10">
                        {activeExp.highlights.slice(0, 4).map((h, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-zinc-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#f16e5a] mt-1.5 shrink-0" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ) : (
                <div className="wrapped-stagger-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {education.map((ed) => (
                    <div key={ed.id} className="wrapped-glass rounded-3xl p-6 space-y-2">
                      <span className="font-w-mono text-[11px] text-[#7df2f8] block">
                        {ed.period}
                      </span>
                      <h3 className="text-lg font-bold text-white">{ed.degree}</h3>
                      <p className="text-xs text-zinc-300 font-semibold">{ed.institution}</p>
                      {Array.isArray(ed.highlights) && ed.highlights.length > 0 && (
                        <ul className="space-y-1.5 pt-2 border-t border-white/10 text-xs text-zinc-400">
                          {ed.highlights.slice(0, 3).map((h, i) => (
                            <li key={i}>• {h}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                  {certifications.length > 0 && (
                    <div className="md:col-span-2 wrapped-glass rounded-3xl p-5 flex flex-wrap gap-2">
                      {certifications.map((c) => (
                        <span
                          key={c.id}
                          className="text-xs font-w-mono px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/15 text-zinc-200"
                        >
                          {c.title} {c.issuer ? `• ${c.issuer}` : ''}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* CHAPTER 5: FINALE & CONTACT */}
          {chapter === 5 && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 space-y-5 text-center md:text-left">
                <span className="font-w-mono text-xs uppercase tracking-widest text-[#7df2f8] block">
                  06 // Get In Touch
                </span>
                <h2 className="font-w-display wrapped-title-dark-rim text-5xl sm:text-7xl">
                  Let&apos;s Connect
                </h2>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Open to mechanical engineering internships, Astrix collaboration, and technical R&amp;D inquiries.
                </p>

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="wrapped-btn-halo px-4 py-2.5 rounded-full text-xs inline-flex items-center gap-2 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#bde875]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#7df2f8]" />
                        <span>{displayEmail}</span>
                      </>
                    )}
                  </button>
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="wrapped-btn-halo px-4 py-2.5 rounded-full text-xs inline-flex items-center gap-1.5"
                  >
                    <Linkedin className="w-3.5 h-3.5 text-[#8f9cff]" />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="wrapped-btn-halo px-4 py-2.5 rounded-full text-xs inline-flex items-center gap-1.5"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                  </a>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3 text-xs font-w-mono text-zinc-400">
                  <Link href="/cad" className="hover:text-white inline-flex items-center gap-1">
                    <Box className="w-3.5 h-3.5 text-[#7df2f8]" />
                    <span>3D CAD Lab</span>
                  </Link>
                  <span>•</span>
                  <Link href="/photography" className="hover:text-white inline-flex items-center gap-1">
                    <Camera className="w-3.5 h-3.5 text-[#f16e5a]" />
                    <span>Photography</span>
                  </Link>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => goChapter(0)}
                    className="hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Replay</span>
                  </button>
                </div>
              </div>

              <div className="md:col-span-7 wrapped-glass rounded-3xl p-6 sm:p-7">
                {submitted ? (
                  <div className="py-10 text-center space-y-3">
                    <CheckCircle2 className="w-9 h-9 text-[#bde875] mx-auto" />
                    <h3 className="text-lg font-bold text-white">Message Sent</h3>
                    <p className="text-xs text-zinc-300">
                      Delivered directly. Thank you for reaching out.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="wrapped-btn-halo px-4 py-2 rounded-full text-xs cursor-pointer"
                    >
                      Send Another
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name *"
                        className="px-4 py-2.5 rounded-2xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#7df2f8]"
                      />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email address *"
                        className="px-4 py-2.5 rounded-2xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#7df2f8]"
                      />
                    </div>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Subject / Topic"
                      className="w-full px-4 py-2.5 rounded-2xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8f9cff]"
                    />
                    <textarea
                      required
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Your message *"
                      className="w-full px-4 py-2.5 rounded-2xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#f16e5a] resize-y"
                    />
                    {errorMsg && (
                      <div className="flex items-center gap-2 text-xs text-[#f16e5a] font-w-mono">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="wrapped-btn-primary w-full py-3 rounded-full text-sm flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Persistent Chapter Controls */}
      <footer className="relative z-30 w-full max-w-5xl mx-auto px-5 pb-5 pt-2 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => goChapter(chapter - 1)}
          disabled={chapter === 0}
          className={`px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border transition-all disabled:opacity-30 cursor-pointer ${
            isLightCream
              ? 'border-black/20 text-[#141417] hover:bg-black/10'
              : 'border-white/20 text-white hover:bg-white/10'
          }`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Prev</span>
        </button>

        <div className="flex items-center gap-2">
          {CHAPTERS.map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => goChapter(idx)}
              aria-label={ch.label}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === chapter
                  ? 'w-6 bg-gradient-to-r from-[#f16e5a] via-[#7df2f8] to-[#8f9cff]'
                  : isLightCream
                  ? 'w-2 bg-black/25 hover:bg-black/50'
                  : 'w-2 bg-white/30 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => goChapter(chapter === CHAPTERS.length - 1 ? 0 : chapter + 1)}
          className="wrapped-btn-primary px-5 py-2 rounded-full text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <span>{chapter === CHAPTERS.length - 1 ? 'Replay' : 'Next'}</span>
          {chapter === CHAPTERS.length - 1 ? (
            <RotateCcw className="w-3.5 h-3.5" />
          ) : (
            <ArrowRight className="w-3.5 h-3.5" />
          )}
        </button>
      </footer>

      {/* Quick Chapter Menu Overlay */}
      {indexOpen && (
        <div
          role="presentation"
          onClick={() => setIndexOpen(false)}
          className="fixed inset-0 z-[9998] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Chapter menu"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#141418] border border-white/20 p-6 space-y-4 text-white wrapped-chapter-enter"
          >
            <div className="flex items-center justify-between">
              <span className="font-w-mono text-xs uppercase tracking-widest text-[#7df2f8]">
                2026 Wrapped Index
              </span>
              <button
                type="button"
                onClick={() => setIndexOpen(false)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => goChapter(idx)}
                  className={`w-full text-left px-4 py-3 rounded-2xl flex items-center justify-between transition-all cursor-pointer ${
                    idx === chapter
                      ? 'wrapped-btn-primary'
                      : 'bg-white/[0.05] hover:bg-white/[0.1] text-white border border-white/10'
                  }`}
                >
                  <span className="font-bold text-sm">
                    0{idx + 1}. {ch.label}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-wrap gap-2 text-xs">
              <Link
                href="/"
                className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 text-white inline-flex items-center gap-1"
              >
                <span>Main Site</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
              <Link
                href="/cad"
                className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 text-white inline-flex items-center gap-1"
              >
                <span>3D CAD Lab</span>
              </Link>
              <Link
                href="/photography"
                className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 text-white inline-flex items-center gap-1"
              >
                <span>Photography</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Engineering Notes Modal */}
      <WrappedModal project={modalProject} onClose={() => setModalProject(null)} />
    </div>
  );
}
