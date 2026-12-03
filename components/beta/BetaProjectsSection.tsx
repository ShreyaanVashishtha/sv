'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Project } from '@/types/content';
import { ExternalLink, Github, FolderGit2, X, Box, ArrowRight } from 'lucide-react';

interface BetaProjectsSectionProps {
  projects?: Project[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  showImages?: boolean;
}

export function BetaProjectsSection({
  projects = [],
  eyebrow = 'Selected Works',
  title = 'Featured Projects & Systems',
  subtitle,
  showImages = true,
}: BetaProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeModalProject, setActiveModalProject] = useState<Project | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!activeModalProject) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveModalProject(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeModalProject]);

  const safeProjects = Array.isArray(projects) ? projects : [];
  if (safeProjects.length === 0) return null;

  const rawCategories = safeProjects
    .map((p) => p.category)
    .filter((cat): cat is string => Boolean(cat && cat.trim()));
  const categories = ['All', ...Array.from(new Set(rawCategories))];

  const filteredProjects =
    selectedCategory === 'All'
      ? safeProjects
      : safeProjects.filter((p) => p.category === selectedCategory);

  return (
    <section id="projects" className="py-14 md:py-16 border-t border-white/10 relative">
      <div className="max-w-5xl mx-auto px-6">
        {/* Section Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#7af0f8] uppercase tracking-widest mb-2">
            <FolderGit2 className="w-4 h-4" />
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

        {/* Category Filter Pills */}
        {safeProjects.length > 3 && categories.length > 2 && (
          <div className="flex flex-wrap items-center gap-2 mb-8">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              const count =
                cat === 'All'
                  ? safeProjects.length
                  : safeProjects.filter(
                      (p) => (p.category || '').toLowerCase() === cat.toLowerCase()
                    ).length;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? 'beta-pill-primary'
                      : 'beta-pill-halo text-zinc-300 hover:text-white'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`text-[10px] font-mono ${
                      isSelected ? 'text-[#0e0e11]/75' : 'text-zinc-400'
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredProjects.map((project, idx) => (
            <div
              key={project.id || idx}
              onClick={() => setActiveModalProject(project)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveModalProject(project);
                }
              }}
              className="beta-card group rounded-3xl overflow-hidden flex flex-col justify-between cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7af0f8]"
            >
              {/* Optional Thumbnail with Optical Halation */}
              {showImages && project.imageUrl && (
                <div className="beta-media-halation relative aspect-[16/9] w-full bg-[#0a0a0d]">
                  <img
                    src={project.imageUrl}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {project.featured && (
                    <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-[#0e0e11]/80 border border-white/20 backdrop-blur-md text-[10px] font-mono uppercase tracking-wider text-[#7af0f8]">
                      Featured
                    </span>
                  )}
                </div>
              )}

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#8e9bff]">
                      {project.category || 'Engineering'}
                    </span>
                    {!showImages && project.featured && (
                      <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full beta-badge-prism text-[#7af0f8]">
                        Featured
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg md:text-xl font-bold text-white tracking-tight group-hover:text-[#7af0f8] transition-colors">
                    {project.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mt-2">
                    {project.description}
                  </p>
                </div>

                {Array.isArray(project.tags) && project.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.slice(0, 5).map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="text-[11px] font-mono text-zinc-300 bg-white/[0.04] px-2.5 py-0.5 rounded-full border border-white/10"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Card Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
                  <span className="text-zinc-300 group-hover:text-white flex items-center gap-1.5 font-semibold transition-colors">
                    <span>Architecture &amp; Specs</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#f06d5b] transition-transform duration-300 group-hover:translate-x-1" />
                  </span>

                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                        title="Source Code"
                      >
                        <Github className="w-4 h-4" />
                      </a>
                    )}
                    {project.demoUrl && (
                      project.demoUrl.startsWith('/') ? (
                        <Link
                          href={project.demoUrl}
                          className="p-1.5 rounded-full text-[#7af0f8] hover:bg-white/10 transition-colors"
                          title="Interactive 3D CAD Lab"
                        >
                          <Box className="w-4 h-4" />
                        </Link>
                      ) : (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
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
          ))}
        </div>
      </div>

      {/* Portaled Project Detail Modal */}
      {mounted &&
        activeModalProject &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md transition-opacity duration-200"
            onClick={() => setActiveModalProject(null)}
            role="presentation"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="beta-project-modal-title"
              className="relative w-full max-w-2xl rounded-3xl bg-[#141418] border border-white/20 p-6 md:p-8 shadow-[0_0_50px_-10px_rgba(142,155,255,0.35)] text-left max-h-[90vh] overflow-y-auto z-10 my-auto animate-fadeIn"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setActiveModalProject(null)}
                className="absolute top-5 right-5 z-20 p-2.5 rounded-full text-zinc-300 hover:text-white bg-black/70 hover:bg-white/15 border border-white/15 transition-colors cursor-pointer"
                aria-label="Close Project Details"
              >
                <X className="w-5 h-5" />
              </button>

              {showImages && activeModalProject.imageUrl && (
                <div className="beta-media-halation relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#0a0a0d] mb-6 border border-white/10 shadow-lg">
                  <img
                    src={activeModalProject.imageUrl}
                    alt={activeModalProject.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="flex items-center gap-2 text-xs font-mono text-[#7af0f8] mb-2">
                <span>{activeModalProject.category || 'Engineering'}</span>
                {activeModalProject.featured && (
                  <>
                    <span className="text-zinc-500">•</span>
                    <span className="text-[#f06d5b]">Featured System</span>
                  </>
                )}
              </div>

              <h3
                id="beta-project-modal-title"
                className="text-2xl md:text-3xl font-bold text-white mb-4 tracking-tight"
              >
                {activeModalProject.title}
              </h3>

              <p className="text-zinc-300 text-sm md:text-base leading-relaxed mb-6">
                {activeModalProject.description}
              </p>

              {activeModalProject.longDescription && (
                <div className="p-5 rounded-2xl bg-black/45 border border-white/10 mb-6 text-xs md:text-sm text-zinc-300 leading-relaxed font-mono whitespace-pre-line">
                  <span className="text-[#8e9bff] font-semibold block mb-2 font-sans text-xs uppercase tracking-wider">
                    Architecture &amp; Engineering Notes
                  </span>
                  {activeModalProject.longDescription}
                </div>
              )}

              {Array.isArray(activeModalProject.tags) && activeModalProject.tags.length > 0 && (
                <div className="space-y-3 mb-8">
                  <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider block">
                    Technologies &amp; Disciplines
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {activeModalProject.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="text-xs font-mono text-white bg-white/[0.06] px-3 py-1 rounded-full border border-white/10"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
                {activeModalProject.demoUrl && (
                  activeModalProject.demoUrl.startsWith('/') ? (
                    <Link
                      href={activeModalProject.demoUrl}
                      className="beta-pill-primary flex items-center gap-2 px-5 py-2.5 rounded-full text-xs"
                    >
                      <Box className="w-4 h-4" />
                      <span>Open 3D CAD Lab</span>
                    </Link>
                  ) : (
                    <a
                      href={activeModalProject.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="beta-pill-primary flex items-center gap-2 px-5 py-2.5 rounded-full text-xs"
                    >
                      <span>
                        {activeModalProject.demoUrl.includes('linkedin.com')
                          ? 'View on LinkedIn'
                          : 'Open External Link'}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )
                )}
                {activeModalProject.githubUrl && (
                  <a
                    href={activeModalProject.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="beta-pill-halo flex items-center gap-2 px-5 py-2.5 rounded-full text-xs"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>View Repository</span>
                  </a>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
