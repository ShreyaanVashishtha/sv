'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { WebsiteData, Project } from '@/types/content';
import { PortfolioBackground } from '@/components/beta/PortfolioBackground';
import { ScrollReveal } from '@/components/beta/ScrollReveal';
import { ProjectModal } from '@/components/beta/ProjectModal';
import { BrandLogo } from '@/components/BrandLogo';
import { copyToClipboard } from '@/lib/clipboard';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Box,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Send,
  X,
  AlertCircle,
} from 'lucide-react';

interface PortfolioClientProps {
  data: WebsiteData;
}

export function PortfolioClient({ data }: PortfolioClientProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeModalProject, setActiveModalProject] = useState<Project | null>(null);
  const [activeSkillTab, setActiveSkillTab] = useState(0);
  const [expandedExp, setExpandedExp] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    (data.experience || []).slice(0, 2).forEach((item, idx) => {
      init[item.id || String(idx)] = true;
    });
    return init;
  });

  // Contact state
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const projects = Array.isArray(data.projects) ? data.projects : [];
  const skills = Array.isArray(data.skills) ? data.skills : [];
  const experience = Array.isArray(data.experience) ? data.experience : [];
  const education = Array.isArray(data.education) ? data.education : [];
  const certifications = Array.isArray(data.certifications) ? data.certifications : [];
  const metrics = Array.isArray(data.profile?.metrics) ? data.profile.metrics : [];

  const showImages = data.settings?.showProjectImages !== false;
  const headings = data.settings?.headings || ({} as any);

  const rawCategories = projects
    .map((p) => p.category)
    .filter((c): c is string => Boolean(c && c.trim()));
  const categories = ['All', ...Array.from(new Set(rawCategories))];
  const filteredProjects =
    selectedCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  const displayEmail =
    data.settings?.contact?.publicDisplayEmail || data.profile?.email || 'contact@sv7.dev';
  const linkedinUrl =
    data.socials?.find((s) => s.url.includes('linkedin.com'))?.url ||
    'https://www.linkedin.com/in/shreyaanv/';
  const githubUrl =
    data.socials?.find((s) => s.url.includes('github.com'))?.url ||
    'https://github.com/ShreyaanVashishtha';
  const instagramUrl =
    data.socials?.find((s) => s.url.includes('instagram.com'))?.url ||
    'https://www.instagram.com/sv.snap/';

  const scrollTo = (id: string) => {
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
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
        setErrorMsg(json.error || 'Failed to deliver message.');
      }
    } catch {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeSkillGroup = skills[activeSkillTab] || skills[0];

  return (
    <div className="relative min-h-screen flex flex-col justify-between">
      {/* Continuous Cursor + Scroll Reactive Iridescent Silk, Heavy Film Grain & Blooming Highlights */}
      <PortfolioBackground />

      {/* Minimalist Sticky Portfolio Navbar */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#111114]/82 backdrop-blur-xl border-b border-white/15 py-3 shadow-xl shadow-black/35'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/beta" className="flex items-center gap-2.5 group">
              <BrandLogo
                style={data.settings?.header?.logoStyle || 'tc1-balanced'}
                badgeText={data.settings?.header?.logoBadge || 'sv7'}
              />
              <span className="font-bold text-sm tracking-tight text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
                {data.settings?.siteName || 'sv7.dev'}
              </span>
            </Link>
            <span className="font-p-mono text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-black/40 border border-white/20 text-white backdrop-blur-md">
              Beta
            </span>
          </div>

          <nav className="hidden lg:flex items-center gap-1 bg-black/40 border border-white/15 backdrop-blur-md p-1.5 rounded-full">
            {[
              { label: 'Projects', id: 'projects' },
              { label: 'Stack', id: 'stack' },
              { label: 'Experience', id: 'experience' },
              { label: 'Education', id: 'education' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium text-zinc-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <Link
              href="/cad"
              className="px-3.5 py-1.5 rounded-full text-xs font-medium text-zinc-200 hover:text-white hover:bg-white/10 transition-colors"
            >
              3D CAD
            </Link>
            <Link
              href="/photography"
              className="px-3.5 py-1.5 rounded-full text-xs font-medium text-zinc-200 hover:text-white hover:bg-white/10 transition-colors"
            >
              Photography
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <Link
              href="/"
              className="pill-halo px-4 py-2 rounded-full text-xs inline-flex items-center gap-1.5"
            >
              <span>Main Site</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#7df2f8]" />
            </Link>
            <button
              type="button"
              onClick={() => scrollTo('contact')}
              className="pill-primary px-4 py-2 rounded-full text-xs cursor-pointer"
            >
              Get in Touch
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            className="lg:hidden p-2 rounded-full bg-black/50 border border-white/20 text-white"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden mx-4 mt-2 rounded-3xl bg-[#131317]/95 backdrop-blur-xl border border-white/15 p-5 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Projects', id: 'projects' },
                { label: 'Stack', id: 'stack' },
                { label: 'Experience', id: 'experience' },
                { label: 'Education', id: 'education' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollTo(item.id)}
                  className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-left text-xs font-semibold text-white"
                >
                  {item.label}
                </button>
              ))}
              <Link
                href="/cad"
                onClick={() => setMobileOpen(false)}
                className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-semibold text-white"
              >
                3D CAD
              </Link>
              <Link
                href="/photography"
                onClick={() => setMobileOpen(false)}
                className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-semibold text-white"
              >
                Photography
              </Link>
            </div>
            <div className="flex gap-2 pt-2 border-t border-white/10">
              <Link href="/" className="pill-halo flex-1 py-2.5 rounded-full text-xs text-center">
                Main Site ↗
              </Link>
              <button
                type="button"
                onClick={() => scrollTo('contact')}
                className="pill-primary flex-1 py-2.5 rounded-full text-xs text-center"
              >
                Get in Touch
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10 flex-1">
        {/* ACT 1: KINETIC REVEAL HERO */}
        <section className="min-h-[84vh] flex flex-col items-center justify-center text-center px-6 pt-10 pb-16">
          <div className="max-w-5xl mx-auto flex flex-col items-center">
            <div className="hero-reveal-1 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/45 border border-white/25 backdrop-blur-md text-[11px] font-p-mono uppercase tracking-widest text-white mb-7 shadow-lg">
              <MapPin className="w-3.5 h-3.5 text-[#f16e5a]" />
              <span>{data.profile?.location || 'Hong Kong SAR'}</span>
              <span className="text-zinc-500">•</span>
              <span>{data.profile?.status?.text || 'Mechanical Engineering @ HKUST'}</span>
            </div>

            <h1 className="hero-reveal-2 font-p-display title-dark-rim text-6xl sm:text-8xl md:text-[7.25rem] leading-[0.88] tracking-tight select-none">
              {data.profile?.name || 'Shreyaan Vashishtha'}
            </h1>

            <p className="hero-reveal-3 mt-7 text-base sm:text-xl font-bold text-white tracking-tight max-w-2xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
              {data.profile?.title}
            </p>

            <p className="hero-reveal-3 mt-3 text-sm sm:text-base text-zinc-200/95 leading-relaxed max-w-xl">
              {data.profile?.tagline}
            </p>

            <div className="hero-reveal-4 mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="pill-primary px-7 py-3.5 rounded-full text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Explore Projects</span>
                <ArrowDown className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('contact')}
                className="pill-halo px-6 py-3.5 rounded-full text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Mail className="w-4 h-4 text-[#f16e5a]" />
                <span>Get in Touch</span>
              </button>

              <Link
                href="/cad"
                className="pill-halo px-5 py-3.5 rounded-full text-sm inline-flex items-center gap-2"
              >
                <Box className="w-4 h-4 text-[#7df2f8]" />
                <span>3D CAD Lab</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ACT 2: WARM ANALOG CREAM IDENTITY & METRICS REVEAL */}
        <section id="overview" className="py-12 px-6">
          <ScrollReveal className="max-w-5xl mx-auto">
            <div className="cream-bloom-plate rounded-[2.25rem] p-7 sm:p-10 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/15 pb-5">
                <div>
                  <span className="font-p-mono text-[11px] uppercase tracking-widest font-bold text-black/60 block">
                    Engineering Profile
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141417] mt-0.5">
                    Mechanical Design, Prototyping &amp; Aerospace Systems
                  </h2>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-full bg-[#141417] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-black/80 transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5 text-[#7df2f8]" />
                    <span>LinkedIn</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-full bg-black/10 hover:bg-black/15 text-[#141417] transition-colors"
                    aria-label="GitHub"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {metrics.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                  {metrics.map((m, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl bg-black/[0.05] border border-black/10 p-4"
                    >
                      <span className="font-p-mono text-[10px] uppercase tracking-wider text-black/60 font-bold block">
                        {m.label}
                      </span>
                      <span className="text-base sm:text-lg font-extrabold text-[#141417] mt-1 block tracking-tight">
                        {m.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {Array.isArray(data.profile?.bio) && data.profile.bio.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
                  {data.profile.bio.map((line, i) => (
                    <p
                      key={i}
                      className="text-xs sm:text-sm text-black/80 leading-relaxed font-medium border-l-2 border-[#f16e5a] pl-3.5"
                    >
                      {line}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </ScrollReveal>
        </section>

        {/* ACT 3: ALTERNATING OPTICAL-BLOOM PROJECT SHOWCASE */}
        {projects.length > 0 && (
          <section id="projects" className="py-20 px-6">
            <div className="max-w-5xl mx-auto">
              <ScrollReveal className="mb-10">
                <span className="font-p-mono text-xs uppercase tracking-widest text-white bg-black/45 border border-white/15 backdrop-blur-md px-3 py-1 rounded-full inline-block mb-3">
                  {headings.projectsEyebrow || 'Selected Works'}
                </span>
                <h2 className="font-p-display title-dark-rim text-5xl sm:text-7xl">
                  {headings.projectsTitle || 'Featured Projects & Systems'}
                </h2>
                {headings.projectsSubtitle && (
                  <p className="text-sm text-zinc-100 drop-shadow-[0_1px_10px_rgba(0,0,0,0.85)] mt-3 max-w-2xl leading-relaxed font-medium">
                    {headings.projectsSubtitle}
                  </p>
                )}

                {projects.length > 3 && categories.length > 2 && (
                  <div className="flex flex-wrap items-center gap-2 mt-7">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-4 py-1.5 rounded-full text-xs cursor-pointer transition-all ${
                          selectedCategory === cat ? 'pill-primary' : 'pill-halo'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </ScrollReveal>

              <div className="space-y-8">
                {filteredProjects.map((project, idx) => {
                  const reverse = idx % 2 === 1;
                  return (
                    <ScrollReveal key={project.id || idx} delayMs={(idx % 2) * 70}>
                      <div
                        onClick={() => setActiveModalProject(project)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveModalProject(project);
                          }
                        }}
                        className="glass-bloom-card group rounded-[2rem] overflow-hidden grid grid-cols-1 lg:grid-cols-12 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7df2f8]"
                      >
                        {showImages && project.imageUrl && (
                          <div
                            className={`photo-halation relative lg:col-span-6 aspect-[16/10] lg:aspect-auto lg:min-h-[320px] bg-black ${
                              reverse ? 'lg:order-2' : ''
                            }`}
                          >
                            <img
                              src={project.imageUrl}
                              alt={project.title}
                              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                            />
                            <span className="absolute top-4 left-4 z-10 font-p-mono text-[11px] font-bold px-3 py-1 rounded-full bg-black/75 border border-white/25 text-white backdrop-blur-md">
                              0{idx + 1}
                            </span>
                          </div>
                        )}

                        <div
                          className={`${
                            showImages && project.imageUrl ? 'lg:col-span-6' : 'lg:col-span-12'
                          } p-6 sm:p-8 flex flex-col justify-between space-y-5 ${
                            reverse ? 'lg:order-1' : ''
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2.5">
                              <span className="font-p-mono text-[11px] uppercase tracking-wider text-[#f16e5a]">
                                {project.category || 'Engineering'}
                              </span>
                              {project.featured && (
                                <span className="font-p-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-[#7df2f8]">
                                  Featured
                                </span>
                              )}
                            </div>

                            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight group-hover:text-[#7df2f8] transition-colors">
                              {project.title}
                            </h3>

                            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mt-3">
                              {project.description}
                            </p>

                            {Array.isArray(project.tags) && project.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-4">
                                {project.tags.slice(0, 6).map((tag, tIdx) => (
                                  <span
                                    key={tIdx}
                                    className="font-p-mono text-[11px] px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-zinc-200"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t border-white/10 text-xs">
                            <span className="text-white font-semibold inline-flex items-center gap-1.5">
                              <span>Engineering Notes</span>
                              <ArrowRight className="w-3.5 h-3.5 text-[#f16e5a] transition-transform duration-300 group-hover:translate-x-1.5" />
                            </span>

                            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                              {project.githubUrl && (
                                <a
                                  href={project.githubUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-2 rounded-full text-zinc-300 hover:text-white hover:bg-white/10 transition-colors"
                                  title="Source Code"
                                >
                                  <Github className="w-4 h-4" />
                                </a>
                              )}
                              {project.demoUrl && (
                                project.demoUrl.startsWith('/') ? (
                                  <Link
                                    href={project.demoUrl}
                                    className="p-2 rounded-full text-[#7df2f8] hover:bg-white/10 transition-colors"
                                    title="Interactive 3D CAD Lab"
                                  >
                                    <Box className="w-4 h-4" />
                                  </Link>
                                ) : (
                                  <a
                                    href={project.demoUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-2 rounded-full text-zinc-300 hover:text-white hover:bg-white/10 transition-colors"
                                    title="External Link"
                                  >
                                    <ExternalLink className="w-4 h-4" />
                                  </a>
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </ScrollReveal>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ACT 4: KINETIC DISCIPLINE STACK REVEAL */}
        {skills.length > 0 && activeSkillGroup && (
          <section id="stack" className="py-20 px-6 border-t border-white/10">
            <div className="max-w-5xl mx-auto">
              <ScrollReveal className="mb-8">
                <span className="font-p-mono text-xs uppercase tracking-widest text-white bg-black/45 border border-white/15 backdrop-blur-md px-3 py-1 rounded-full inline-block mb-3">
                  {headings.skillsEyebrow || 'Core Capabilities'}
                </span>
                <h2 className="font-p-display title-dark-rim text-5xl sm:text-7xl">
                  {headings.skillsTitle || 'Engineering Stack & Disciplines'}
                </h2>
              </ScrollReveal>

              <ScrollReveal delayMs={80}>
                <div className="flex flex-wrap gap-2 mb-6">
                  {skills.map((group, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveSkillTab(idx)}
                      className={`px-4 py-2 rounded-full text-xs sm:text-sm cursor-pointer transition-all ${
                        idx === activeSkillTab ? 'pill-primary' : 'pill-halo'
                      }`}
                    >
                      {group.category}
                    </button>
                  ))}
                </div>

                <div
                  key={activeSkillTab}
                  className="glass-bloom-card rounded-[2rem] p-7 sm:p-10 modal-bloom-in"
                >
                  <div className="flex flex-wrap gap-2.5">
                    {activeSkillGroup.items.map((item, i) => (
                      <span
                        key={i}
                        style={{ animationDelay: `${i * 35}ms` }}
                        className="hero-reveal-1 px-5 py-2.5 rounded-full bg-white/[0.07] border border-white/20 text-xs sm:text-sm font-semibold text-white hover:border-[#7df2f8] hover:bg-white/[0.14] transition-all"
                      >
                        {item.name}
                      </span>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </section>
        )}

        {/* ACT 5: EXPERIENCE TIMELINE & EDUCATION */}
        {(experience.length > 0 || education.length > 0) && (
          <section id="experience" className="py-20 px-6 border-t border-white/10">
            <div className="max-w-5xl mx-auto space-y-16">
              {experience.length > 0 && (
                <div>
                  <ScrollReveal className="mb-10">
                    <span className="font-p-mono text-xs uppercase tracking-widest text-white bg-black/45 border border-white/15 backdrop-blur-md px-3 py-1 rounded-full inline-block mb-3">
                      {headings.experienceEyebrow || 'Track Record'}
                    </span>
                    <h2 className="font-p-display title-dark-rim text-5xl sm:text-7xl">
                      {headings.experienceTitle || 'Experience & Milestones'}
                    </h2>
                  </ScrollReveal>

                  <div className="relative pl-6 sm:pl-8 space-y-4">
                    {/* Blooming Iridescent Vertical Timeline Spine */}
                    <div
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-[2px] rounded-full bg-gradient-to-b from-[#f16e5a] via-[#7df2f8] to-[#8f9cff] opacity-65"
                    />

                    {experience.map((item, idx) => {
                      const key = item.id || String(idx);
                      const isOpen = !!expandedExp[key];
                      const highlights = Array.isArray(item.highlights)
                        ? item.highlights.filter((h) => h && h.trim())
                        : [];

                      return (
                        <ScrollReveal key={key} delayMs={(idx % 3) * 55}>
                          <div className="relative glass-bloom-card rounded-3xl overflow-hidden">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedExp((prev) => ({ ...prev, [key]: !prev[key] }))
                              }
                              aria-expanded={isOpen}
                              className="w-full text-left p-5 sm:p-6 flex items-start justify-between gap-4 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <span className="font-p-mono text-[11px] text-[#7df2f8] block mb-1">
                                  {item.period}
                                </span>
                                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                                  {item.role}
                                </h3>
                                <p className="text-xs sm:text-sm text-zinc-300 font-medium mt-0.5">
                                  {item.company}
                                </p>
                              </div>
                              <ChevronDown
                                className={`w-4 h-4 text-zinc-300 shrink-0 mt-1 transition-transform duration-300 ${
                                  isOpen ? 'rotate-180 text-[#f16e5a]' : ''
                                }`}
                              />
                            </button>

                            {isOpen && (
                              <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-white/10 space-y-3 modal-bloom-in">
                                {item.description && (
                                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                                    {item.description}
                                  </p>
                                )}
                                {highlights.length > 0 && (
                                  <ul className="space-y-2">
                                    {highlights.map((h, hIdx) => (
                                      <li
                                        key={hIdx}
                                        className="flex items-start gap-2.5 text-xs text-zinc-300 leading-relaxed"
                                      >
                                        <CheckCircle2 className="w-3.5 h-3.5 text-[#8f9cff] mt-0.5 shrink-0" />
                                        <span>{h}</span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            )}
                          </div>
                        </ScrollReveal>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Education & Credentials */}
              {(education.length > 0 || certifications.length > 0) && (
                <div id="education">
                  <ScrollReveal className="mb-8">
                    <span className="font-p-mono text-xs uppercase tracking-widest text-white bg-black/45 border border-white/15 backdrop-blur-md px-3 py-1 rounded-full inline-block mb-3">
                      {headings.educationEyebrow || 'Academic Background'}
                    </span>
                    <h2 className="font-p-display title-dark-rim text-5xl sm:text-7xl">
                      {headings.educationTitle || 'Education & Honors'}
                    </h2>
                  </ScrollReveal>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {education.map((ed, idx) => (
                      <ScrollReveal key={ed.id} delayMs={idx * 70}>
                        <div
                          className={`${
                            idx === 0 ? 'cream-bloom-plate' : 'glass-bloom-card'
                          } rounded-[2rem] p-6 sm:p-7 h-full flex flex-col justify-between space-y-4`}
                        >
                          <div>
                            <span
                              className={`font-p-mono text-[11px] uppercase tracking-wider block mb-2 ${
                                idx === 0 ? 'text-black/60 font-bold' : 'text-[#7df2f8]'
                              }`}
                            >
                              {ed.period}
                            </span>
                            <h3
                              className={`text-lg sm:text-xl font-bold tracking-tight ${
                                idx === 0 ? 'text-[#141417]' : 'text-white'
                              }`}
                            >
                              {ed.degree}
                            </h3>
                            <p
                              className={`text-xs sm:text-sm font-semibold mt-1 ${
                                idx === 0 ? 'text-black/75' : 'text-zinc-300'
                              }`}
                            >
                              {ed.institution}
                            </p>
                          </div>

                          {Array.isArray(ed.highlights) && ed.highlights.length > 0 && (
                            <ul
                              className={`space-y-1.5 pt-4 border-t text-xs ${
                                idx === 0
                                  ? 'border-black/15 text-black/80'
                                  : 'border-white/10 text-zinc-300'
                              }`}
                            >
                              {ed.highlights
                                .filter((h) => h && h.trim())
                                .map((h, i) => (
                                  <li key={i}>• {h}</li>
                                ))}
                            </ul>
                          )}
                        </div>
                      </ScrollReveal>
                    ))}
                  </div>

                  {certifications.length > 0 && (
                    <ScrollReveal delayMs={100} className="mt-6">
                      <div className="glass-bloom-card rounded-3xl p-5 flex flex-wrap gap-2">
                        {certifications.map((c) => (
                          <span
                            key={c.id}
                            className="font-p-mono text-xs px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 text-zinc-200"
                          >
                            {c.title} {c.issuer ? `• ${c.issuer}` : ''}
                          </span>
                        ))}
                      </div>
                    </ScrollReveal>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ACT 6: BLOOMING CONTACT FINALE */}
        <section id="contact" className="py-20 px-6 border-t border-white/10">
          <div className="max-w-5xl mx-auto">
            <ScrollReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-5">
                <span className="font-p-mono text-xs uppercase tracking-widest text-white bg-black/45 border border-white/15 backdrop-blur-md px-3 py-1 rounded-full inline-block">
                  Direct Inquiries
                </span>
                <h2 className="font-p-display title-dark-rim text-6xl sm:text-7xl">
                  Get In Touch
                </h2>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  {headings.contactSubtitle ||
                    'Interested in mechanical engineering internships, Astrix rocketry, submersible systems, or technical collaboration? Reach out directly.'}
                </p>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="pill-halo px-4 py-2.5 rounded-full text-xs inline-flex items-center gap-2 cursor-pointer"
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
                    className="pill-halo px-4 py-2.5 rounded-full text-xs inline-flex items-center gap-1.5"
                  >
                    <Linkedin className="w-3.5 h-3.5 text-[#8f9cff]" />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="pill-halo px-4 py-2.5 rounded-full text-xs inline-flex items-center gap-1.5"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#f16e5a]" />
                    <span>@sv.snap</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7 glass-bloom-card rounded-[2rem] p-6 sm:p-8">
                {submitted ? (
                  <div className="py-10 text-center space-y-3">
                    <CheckCircle2 className="w-9 h-9 text-[#bde875] mx-auto" />
                    <h3 className="text-lg font-bold text-white">Message Sent</h3>
                    <p className="text-xs text-zinc-300">
                      Delivered directly. Replies typically sent within 24–48 hours.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="pill-halo px-5 py-2 rounded-full text-xs cursor-pointer"
                    >
                      Send Another
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name *"
                        className="px-4 py-3 rounded-2xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#7df2f8]"
                      />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email address *"
                        className="px-4 py-3 rounded-2xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#7df2f8]"
                      />
                    </div>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Subject / Topic"
                      className="w-full px-4 py-3 rounded-2xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8f9cff]"
                    />
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Your message *"
                      className="w-full px-4 py-3 rounded-2xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#f16e5a] resize-y"
                    />
                    {errorMsg && (
                      <div className="flex items-center gap-2 text-xs text-[#f16e5a] font-p-mono">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="pill-primary w-full py-3.5 rounded-full text-sm flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                    </button>
                  </form>
                )}
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>

      {/* Clean Minimal Portfolio Footer */}
      <footer className="relative z-10 border-t border-white/15 bg-black/35 backdrop-blur-md py-10 px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-zinc-300">
          <div className="space-y-1">
            <span className="font-bold text-white">{data.settings?.siteName || 'sv7.dev'}</span>
            <p className="text-zinc-400">
              {data.settings?.footer?.footerNote || 'Mechanical & Aerospace Engineering @ HKUST.'}
            </p>
            <p className="font-p-mono text-[11px] text-zinc-500">
              &copy; {new Date().getFullYear()} {data.profile?.name || 'Shreyaan Vashishtha'}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link href="/" className="pill-halo px-3.5 py-1.5 rounded-full text-xs inline-flex items-center gap-1">
              <span>Main Production Site</span>
              <ArrowUpRight className="w-3 h-3 text-[#7df2f8]" />
            </Link>
            <Link href="/cad" className="hover:text-white transition-colors">
              3D CAD
            </Link>
            <Link href="/photography" className="hover:text-white transition-colors">
              Photography
            </Link>
            <Link href="/brand" className="hover:text-white transition-colors">
              Brand
            </Link>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
          </div>
        </div>
      </footer>

      <ProjectModal
        project={activeModalProject}
        onClose={() => setActiveModalProject(null)}
      />
    </div>
  );
}
