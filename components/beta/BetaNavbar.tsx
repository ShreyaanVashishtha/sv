'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { HeaderSettings } from '@/types/content';
import { BrandLogo } from '@/components/BrandLogo';
import { Menu, X, ArrowUpRight } from 'lucide-react';

interface BetaNavbarProps {
  siteName: string;
  headerSettings?: HeaderSettings;
}

export function BetaNavbar({ siteName, headerSettings }: BetaNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  const logoBadge = headerSettings?.logoBadge || 'sv7';
  const brandTitle = headerSettings?.brandTitle || siteName || 'sv7.dev';

  const navLinks = [
    { name: 'Projects', href: '#projects' },
    { name: 'Skills', href: '#skills' },
    { name: 'Experience', href: '#experience' },
    { name: 'Education', href: '#education' },
    { name: '3D CAD', href: '/cad' },
    { name: 'Photography', href: '/photography' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
      if (window.scrollY < 200) {
        setActiveSection('');
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const sectionIds = ['projects', 'skills', 'experience', 'education', 'contact'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 200) return;
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) {
          visible.sort(
            (a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top)
          );
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-18% 0px -45% 0px', threshold: [0, 0.25] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const target = document.getElementById(href.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0e0e11]/85 backdrop-blur-xl border-b border-white/10 py-3 shadow-xl shadow-black/40'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between gap-4">
        {/* Brand Logo + Beta Tag */}
        <div className="flex items-center gap-3">
          <Link href="/beta" className="flex items-center gap-2.5 group">
            <BrandLogo style={headerSettings?.logoStyle || 'tc1-balanced'} badgeText={logoBadge} />
            <span className="font-bold text-sm tracking-tight text-white group-hover:text-[#7af0f8] transition-colors">
              {brandTitle}
            </span>
          </Link>
          <span className="beta-badge-prism px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-widest text-white">
            Beta
          </span>
        </div>

        {/* Desktop Pill Nav */}
        <nav
          aria-label="Beta Navigation"
          className="hidden lg:flex items-center gap-1 bg-[#15151a]/85 p-1.5 rounded-full border border-white/10 backdrop-blur-md shadow-lg"
        >
          {navLinks.map((link) => {
            const isAnchor = link.href.startsWith('#');
            const isActive = isAnchor && activeSection === link.href.slice(1);
            const cls = `px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
              isActive
                ? 'bg-gradient-to-r from-[#f06d5b] via-[#c67df2] to-[#859bff] text-[#0e0e11] font-bold shadow-sm'
                : 'text-zinc-300 hover:text-white hover:bg-white/5'
            }`;

            if (!isAnchor) {
              return (
                <Link key={link.name} href={link.href} className={cls}>
                  {link.name}
                </Link>
              );
            }

            return (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleAnchorClick(e, link.href)}
                className={cls}
              >
                {link.name}
              </a>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <Link
            href="/"
            className="beta-pill-halo px-3.5 py-1.5 rounded-full text-xs flex items-center gap-1.5"
            title="Switch back to main sv7.dev version"
          >
            <span>Main Site</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#7af0f8]" />
          </Link>
          <a
            href="#contact"
            onClick={(e) => handleAnchorClick(e, '#contact')}
            className="beta-pill-primary px-4 py-1.5 rounded-full text-xs flex items-center gap-1.5"
          >
            <span>Get in Touch</span>
          </a>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-zinc-300 hover:text-white rounded-full border border-white/15 bg-[#15151a]/90"
          aria-label="Toggle Menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-2 mx-4 rounded-3xl bg-[#141418]/95 backdrop-blur-xl border border-white/15 p-5 space-y-3 shadow-2xl">
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((link) => {
              const isAnchor = link.href.startsWith('#');
              if (!isAnchor) {
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3.5 py-2 rounded-xl text-xs font-medium text-zinc-200 hover:text-white bg-white/[0.03] border border-white/5"
                  >
                    {link.name}
                  </Link>
                );
              }
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleAnchorClick(e, link.href)}
                  className="px-3.5 py-2 rounded-xl text-xs font-medium text-zinc-200 hover:text-white bg-white/[0.03] border border-white/5"
                >
                  {link.name}
                </a>
              );
            })}
          </div>
          <div className="pt-3 border-t border-white/10 flex items-center gap-2.5">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="beta-pill-halo flex-1 py-2.5 rounded-full text-xs text-center flex items-center justify-center gap-1"
            >
              <span>Main Site</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href="#contact"
              onClick={(e) => handleAnchorClick(e, '#contact')}
              className="beta-pill-primary flex-1 py-2.5 rounded-full text-xs text-center"
            >
              Get in Touch
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
