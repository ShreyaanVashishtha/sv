'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Project,
  ExperienceItem,
  EducationItem,
  CertificationItem,
  SkillCategory,
  HeaderSettings,
} from '@/types/content';
import { BrandLogo } from '@/components/BrandLogo';
import { ZineDetailItem } from '@/components/beta/ZineModal';
import {
  ChevronDown,
  Search,
  X,
  ArrowUpRight,
  Menu,
} from 'lucide-react';

interface BetaZineNavbarProps {
  siteName: string;
  headerSettings?: HeaderSettings;
  projects: Project[];
  experience: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  skills: SkillCategory[];
  onOpenDetail: (item: ZineDetailItem) => void;
}

type MegaKey = 'systems' | 'archive' | null;

export function BetaZineNavbar({
  siteName,
  headerSettings,
  projects,
  experience,
  education,
  certifications,
  skills,
  onOpenDetail,
}: BetaZineNavbarProps) {
  const [openMenu, setOpenMenu] = useState<MegaKey>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const logoBadge = headerSettings?.logoBadge || 'sv7';
  const brandTitle = headerSettings?.brandTitle || siteName || 'sv7.dev';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpenMenu(null);
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Build searchable corpus across all live CMS content
  const searchCorpus = useMemo<ZineDetailItem[]>(() => {
    const list: ZineDetailItem[] = [];
    projects.forEach((p, idx) => {
      const accents: Array<'lime' | 'coral' | 'cobalt' | 'lilac'> = ['lime', 'cobalt', 'coral', 'lilac'];
      list.push({
        id: p.id,
        kind: 'project',
        category: p.category || 'Engineering Project',
        title: p.title,
        description: p.description,
        bullets: p.longDescription
          ? p.longDescription.split('\n\n').map((s) => s.replace(/^•\s*/, '').trim()).filter(Boolean)
          : undefined,
        tags: p.tags,
        imageUrl: p.imageUrl,
        demoUrl: p.demoUrl,
        githubUrl: p.githubUrl,
        accent: accents[idx % accents.length],
      });
    });

    experience.forEach((exp) => {
      list.push({
        id: exp.id,
        kind: 'experience',
        category: 'Experience',
        title: `${exp.role} — ${exp.company}`,
        subtitle: exp.company,
        period: exp.period,
        description: exp.description,
        bullets: exp.highlights,
        accent: 'cobalt',
      });
    });

    education.forEach((ed) => {
      list.push({
        id: ed.id,
        kind: 'education',
        category: 'Education',
        title: ed.degree,
        subtitle: ed.institution,
        period: ed.period,
        description: `${ed.institution}${ed.location ? ` (${ed.location})` : ''}`,
        bullets: ed.highlights,
        accent: 'lime',
      });
    });

    certifications.forEach((cert) => {
      list.push({
        id: cert.id,
        kind: 'certification',
        category: 'Credential',
        title: cert.title,
        subtitle: cert.issuer,
        period: cert.date,
        description: cert.details || cert.issuer,
        accent: 'receipt',
      });
    });

    skills.forEach((group, idx) => {
      list.push({
        id: `skill-${idx}`,
        kind: 'skills',
        category: 'Capability',
        title: group.category,
        description: `Tools & disciplines in ${group.category}`,
        tags: group.items.map((i) => i.name),
        accent: 'lime',
      });
    });

    return list;
  }, [projects, experience, education, certifications, skills]);

  const filteredResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return searchCorpus.slice(0, 6);
    return searchCorpus
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          (item.tags || []).some((t) => t.toLowerCase().includes(q)) ||
          (item.bullets || []).some((b) => b.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [searchQuery, searchCorpus]);

  const popularTopics = [
    'Project Aquanaut',
    'CanSat',
    'SolidWorks',
    'ZeroDrag',
    'HKUST',
    'Arduino',
  ];

  const scrollTo = (id: string) => {
    setOpenMenu(null);
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const featuredMiniCards = [
    {
      badge: '01',
      badgeColor: 'bg-[#C4F82A] text-[#111111]',
      bg: 'bg-[#1a220c]',
      title: 'Project Aquanaut',
      subtitle: 'Marine Hull CAD',
      action: () => {
        setOpenMenu(null);
        if (projects[0]) {
          onOpenDetail({
            id: projects[0].id,
            kind: 'project',
            category: projects[0].category,
            title: projects[0].title,
            description: projects[0].description,
            bullets: projects[0].longDescription
              ?.split('\n\n')
              .map((s) => s.replace(/^•\s*/, '').trim())
              .filter(Boolean),
            tags: projects[0].tags,
            imageUrl: projects[0].imageUrl,
            demoUrl: projects[0].demoUrl,
            githubUrl: projects[0].githubUrl,
            accent: 'lime',
          });
        }
      },
    },
    {
      badge: 'CAD',
      badgeColor: 'bg-[#2E5BFF] text-white',
      bg: 'bg-[#0e1633]',
      title: '3D CAD Lab',
      subtitle: 'Interactive WebGL',
      href: '/cad',
    },
    {
      badge: 'UAV',
      badgeColor: 'bg-[#FF4F38] text-[#111111]',
      bg: 'bg-[#281210]',
      title: 'CanSat & Recovery',
      subtitle: 'Astrix Aero Team',
      action: () => scrollTo('showcase'),
    },
    {
      badge: 'RAW',
      badgeColor: 'bg-[#C792EA] text-[#111111]',
      bg: 'bg-[#1f1629]',
      title: 'Photography',
      subtitle: 'Editorial Archive',
      href: '/photography',
    },
  ];

  return (
    <>
      {/* Skip Links */}
      <div className="sr-only focus-within:not-sr-only focus-within:fixed focus-within:top-3 focus-within:left-3 focus-within:z-[100] focus-within:flex focus-within:gap-2">
        <a
          href="#main-content"
          className="px-4 py-2 rounded-full bg-[#C4F82A] text-[#111111] font-bold text-xs shadow-lg"
        >
          Skip to main content
        </a>
        <a
          href="#site-footer"
          className="px-4 py-2 rounded-full bg-[#C4F82A] text-[#111111] font-bold text-xs shadow-lg"
        >
          Skip to footer
        </a>
      </div>

      {/* Sticky 72px Global Header */}
      <header
        className="sticky top-0 z-50 h-[72px] w-full border-b border-white/[0.12]"
        style={{
          backgroundColor: 'rgba(9, 9, 11, 0.88)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
        }}
        onMouseLeave={() => setOpenMenu(null)}
      >
        <div className="max-w-[1360px] mx-auto h-full px-5 sm:px-6 flex items-center justify-between gap-4">
          {/* Left: Brand */}
          <div className="flex items-center gap-3">
            <Link href="/beta" className="flex items-center gap-2.5 group">
              <BrandLogo
                style={headerSettings?.logoStyle || 'tc1-balanced'}
                badgeText={logoBadge}
              />
              <span className="font-bold text-sm tracking-tight text-white">
                {brandTitle}
              </span>
            </Link>
            <span className="font-zine-mono text-[10px] font-bold uppercase tracking-[0.08em] px-2.5 py-0.5 rounded-full bg-[#C4F82A] text-[#111111]">
              Beta
            </span>
          </div>

          {/* Center: Desktop Mega-Menu Triggers */}
          <nav className="hidden lg:flex items-center gap-2" aria-label="Primary Navigation">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'systems' ? null : 'systems')}
              onMouseEnter={() => setOpenMenu('systems')}
              aria-expanded={openMenu === 'systems'}
              className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-colors ${
                openMenu === 'systems'
                  ? 'bg-[#1c1c21] text-white'
                  : 'text-zinc-300 hover:text-white hover:bg-[#1c1c21]'
              }`}
            >
              <span>Systems</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  openMenu === 'systems' ? 'rotate-180 text-[#C4F82A]' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'archive' ? null : 'archive')}
              onMouseEnter={() => setOpenMenu('archive')}
              aria-expanded={openMenu === 'archive'}
              className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-colors ${
                openMenu === 'archive'
                  ? 'bg-[#1c1c21] text-white'
                  : 'text-zinc-300 hover:text-white hover:bg-[#1c1c21]'
              }`}
            >
              <span>Archive</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  openMenu === 'archive' ? 'rotate-180 text-[#C4F82A]' : ''
                }`}
              />
            </button>

            <a
              href="#editorial-feed"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('editorial-feed');
              }}
              className="px-4 py-2 rounded-full text-sm font-semibold text-zinc-300 hover:text-white hover:bg-[#1c1c21] transition-colors"
            >
              Experience &amp; Index
            </a>

            <Link
              href="/cad"
              className="px-4 py-2 rounded-full text-sm font-semibold text-zinc-300 hover:text-white hover:bg-[#1c1c21] transition-colors"
            >
              3D CAD
            </Link>

            <Link
              href="/"
              className="px-3.5 py-1.5 rounded-full font-zine-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] hover:text-[#C4F82A] border border-white/[0.12] hover:border-[#C4F82A]/50 transition-colors flex items-center gap-1 ml-1"
            >
              <span>Main Site</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </nav>

          {/* Right: Interactive Search Pill + Mobile Menu Button */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                setSearchOpen(true);
              }}
              className="rounded-full bg-[#18181b] hover:bg-[#1c1c21] border border-white/15 px-4 py-2 text-xs font-zine-mono text-zinc-300 hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
              aria-label="Search site"
            >
              <Search className="w-3.5 h-3.5 text-[#C4F82A]" />
              <span className="hidden sm:inline">Search</span>
              <span className="hidden md:inline text-[10px] text-zinc-500 border border-white/10 px-1.5 py-0.5 rounded">
                ⌘K
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-full bg-[#18181b] border border-white/15 text-white"
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Full-Width #121215 Mega-Menu Drawer */}
        {openMenu && (
          <div className="hidden lg:block absolute left-0 right-0 top-[72px] bg-[#121215] border-b border-white/[0.12] shadow-2xl zine-drawer-in">
            <div className="max-w-[1360px] mx-auto px-6 py-8 flex gap-10">
              {/* Left 35%: Category Navigation */}
              <div className="w-[35%] space-y-2 border-r border-white/[0.10] pr-8">
                <span className="font-zine-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] block mb-3">
                  {openMenu === 'systems' ? 'Engineering Systems' : 'Background & Media'}
                </span>
                {(openMenu === 'systems'
                  ? [
                      { label: '5-Card Bento Showcase', action: () => scrollTo('showcase') },
                      { label: 'Interactive 3D CAD Lab', href: '/cad' },
                      { label: 'All Projects & Specs', action: () => scrollTo('editorial-feed') },
                      { label: 'Direct Inquiries', action: () => scrollTo('callout') },
                    ]
                  : [
                      { label: 'Experience & Milestones', action: () => scrollTo('editorial-feed') },
                      { label: 'Education & Honors', action: () => scrollTo('editorial-feed') },
                      { label: 'Photography Archive', href: '/photography' },
                      { label: 'Brand Guidelines', href: '/brand' },
                    ]
                ).map((item, idx) =>
                  item.href ? (
                    <Link
                      key={idx}
                      href={item.href}
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center justify-between py-2 text-[1.125rem] font-bold text-white hover:text-[#C4F82A] transition-all hover:translate-x-[6px]"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-4 h-4 opacity-50" />
                    </Link>
                  ) : (
                    <button
                      key={idx}
                      type="button"
                      onClick={item.action}
                      className="w-full flex items-center justify-between py-2 text-left text-[1.125rem] font-bold text-white hover:text-[#C4F82A] transition-all hover:translate-x-[6px]"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-4 h-4 opacity-50" />
                    </button>
                  )
                )}
              </div>

              {/* Right 65%: Featured Row of 4 Visual Mini Cards */}
              <div className="w-[65%]">
                <span className="font-zine-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] block mb-3">
                  Featured
                </span>
                <div className="grid grid-cols-4 gap-4">
                  {featuredMiniCards.map((card, idx) => {
                    const inner = (
                      <div className="group rounded-[14px] border border-white/10 bg-[#09090b] overflow-hidden hover:border-white/30 transition-colors h-full flex flex-col">
                        <div className={`relative aspect-[4/3] ${card.bg} p-3 flex items-start justify-between overflow-hidden`}>
                          <span
                            className={`font-zine-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${card.badgeColor}`}
                          >
                            {card.badge}
                          </span>
                          {/* Geometric decorative rings */}
                          <svg
                            viewBox="0 0 80 80"
                            className="w-16 h-16 absolute -right-3 -bottom-3 opacity-35 group-hover:scale-110 transition-transform duration-300"
                            fill="none"
                          >
                            <circle cx="40" cy="40" r="32" stroke="currentColor" strokeWidth="2" />
                            <circle cx="40" cy="40" r="18" stroke="currentColor" strokeWidth="2" />
                          </svg>
                        </div>
                        <div className="p-3">
                          <div className="text-xs font-bold text-white group-hover:text-[#C4F82A] transition-colors truncate">
                            {card.title}
                          </div>
                          <div className="font-zine-mono text-[10px] text-[#A1A1AA] mt-0.5 truncate">
                            {card.subtitle}
                          </div>
                        </div>
                      </div>
                    );

                    return card.href ? (
                      <Link key={idx} href={card.href} onClick={() => setOpenMenu(null)}>
                        {inner}
                      </Link>
                    ) : (
                      <button key={idx} type="button" onClick={card.action} className="text-left">
                        {inner}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#121215] border-b border-white/[0.12] px-5 py-5 space-y-3 zine-drawer-in">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => scrollTo('showcase')}
                className="p-3 rounded-xl bg-[#09090b] border border-white/10 text-left text-sm font-bold text-white"
              >
                Showcase
              </button>
              <button
                type="button"
                onClick={() => scrollTo('editorial-feed')}
                className="p-3 rounded-xl bg-[#09090b] border border-white/10 text-left text-sm font-bold text-white"
              >
                Editorial Index
              </button>
              <Link
                href="/cad"
                onClick={() => setMobileMenuOpen(false)}
                className="p-3 rounded-xl bg-[#09090b] border border-white/10 text-sm font-bold text-white"
              >
                3D CAD Lab
              </Link>
              <Link
                href="/photography"
                onClick={() => setMobileMenuOpen(false)}
                className="p-3 rounded-xl bg-[#09090b] border border-white/10 text-sm font-bold text-white"
              >
                Photography
              </Link>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <Link
                href="/"
                className="flex-1 py-2.5 rounded-full border border-white/15 text-center font-zine-mono text-xs text-white"
              >
                Main Site ↗
              </Link>
              <button
                type="button"
                onClick={() => scrollTo('callout')}
                className="flex-1 py-2.5 rounded-full bg-[#C4F82A] text-[#111111] font-bold text-xs"
              >
                Get in Touch
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Instant Search Overlay */}
      {searchOpen && (
        <div
          role="presentation"
          onClick={() => setSearchOpen(false)}
          className="fixed inset-0 z-[9998] bg-black/80 backdrop-blur-md flex items-start justify-center pt-20 px-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search portfolio"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-[24px] bg-[#121215] border border-white/[0.16] p-6 shadow-2xl zine-drawer-in"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-white/[0.12]">
              <Search className="w-5 h-5 text-[#C4F82A] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects, Astrix roles, CAD software, HKUST..."
                className="w-full bg-transparent text-base text-white placeholder:text-zinc-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 rounded-full bg-[#1c1c21] text-zinc-300 hover:text-white"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Popular Topics */}
            <div className="py-4 border-b border-white/[0.08]">
              <span className="font-zine-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] block mb-2.5">
                Popular Topics
              </span>
              <div className="flex flex-wrap gap-2">
                {popularTopics.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setSearchQuery(topic)}
                    className="px-3.5 py-1.5 rounded-full bg-[#27272a] hover:bg-[#C4F82A] text-xs font-medium text-white hover:text-[#111111] transition-colors cursor-pointer"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            {/* Filtered Live Results */}
            <div className="mt-4 max-h-[340px] overflow-y-auto space-y-2">
              {filteredResults.length === 0 ? (
                <p className="text-sm text-zinc-400 py-8 text-center font-zine-mono">
                  No matches for &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                filteredResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      onOpenDetail(item);
                    }}
                    className="w-full text-left p-3.5 rounded-2xl bg-[#09090b] hover:bg-[#1c1c21] border border-white/[0.08] hover:border-white/25 transition-colors flex items-center justify-between gap-3 group"
                  >
                    <div className="min-w-0">
                      <span className="font-zine-mono text-[10px] uppercase tracking-[0.08em] text-[#C4F82A] block">
                        {item.category}
                      </span>
                      <div className="text-sm font-bold text-white truncate">
                        {item.title}
                      </div>
                      <p className="text-xs text-zinc-400 truncate mt-0.5">
                        {item.description}
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-[#C4F82A] shrink-0" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
