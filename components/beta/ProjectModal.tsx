'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Project } from '@/types/content';
import { X, Box, ExternalLink, Github } from 'lucide-react';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!project) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  if (!mounted || !project || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="presentation"
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="beta-project-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-3xl bg-[#131318] border border-white/25 p-6 md:p-8 shadow-[0_0_70px_-10px_rgba(125,242,248,0.42)] text-left max-h-[90vh] overflow-y-auto text-white modal-bloom-in"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 z-20 p-2.5 rounded-full bg-black/75 hover:bg-white/15 border border-white/25 text-zinc-200 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {project.imageUrl && (
          <div className="photo-halation relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-black mb-6 border border-white/15">
            <img
              src={project.imageUrl}
              alt={project.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="flex items-center gap-2 font-mono text-xs text-[#7df2f8] mb-2">
          <span>{project.category || 'Engineering'}</span>
          {project.featured && (
            <>
              <span className="text-zinc-500">•</span>
              <span className="text-[#f16e5a]">Featured</span>
            </>
          )}
        </div>

        <h3
          id="beta-project-modal-title"
          className="text-2xl md:text-3xl font-bold text-white mb-3 tracking-tight"
        >
          {project.title}
        </h3>

        <p className="text-zinc-300 text-sm md:text-base leading-relaxed mb-5">
          {project.description}
        </p>

        {project.longDescription && (
          <div className="p-5 rounded-2xl bg-black/50 border border-white/10 mb-6 text-xs md:text-sm text-zinc-200 leading-relaxed font-mono whitespace-pre-line">
            <span className="text-[#8f9cff] font-semibold block mb-2 font-sans text-xs uppercase tracking-wider">
              Architecture &amp; Engineering Notes
            </span>
            {project.longDescription}
          </div>
        )}

        {Array.isArray(project.tags) && project.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {project.tags.map((tag, idx) => (
              <span
                key={idx}
                className="text-xs font-mono text-white bg-white/[0.08] px-3 py-1 rounded-full border border-white/15"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
          {project.demoUrl && (
            project.demoUrl.startsWith('/') ? (
              <Link
                href={project.demoUrl}
                className="pill-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs"
              >
                <Box className="w-4 h-4" />
                <span>Open 3D CAD Lab</span>
              </Link>
            ) : (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="pill-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs"
              >
                <span>
                  {project.demoUrl.includes('linkedin.com') ? 'View on LinkedIn' : 'Open Link'}
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="pill-halo inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs"
            >
              <Github className="w-3.5 h-3.5" />
              <span>Repository</span>
            </a>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
