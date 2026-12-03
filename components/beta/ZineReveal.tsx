'use client';

import React, { useEffect, useRef, useState } from 'react';

interface ZineRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

export function ZineReveal({ children, className = '', delayMs = 0 }: ZineRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`zine-reveal ${visible ? 'is-inview' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
