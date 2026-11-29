'use client';

import React, { useEffect, useRef, useState } from 'react';

interface AnimateInProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'down' | 'none';
}

export function AnimateIn({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: AnimateInProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [animationDone, setAnimationDone] = useState(false);
  const domRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsVisible(true);
      setAnimationDone(true);
      return;
    }

    let doneTimer: NodeJS.Timeout | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            doneTimer = setTimeout(() => {
              setAnimationDone(true);
            }, 800 + delay);
            if (domRef.current) observer.unobserve(domRef.current);
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: '0px 0px 60px 0px',
      }
    );

    const current = domRef.current;
    if (current) observer.observe(current);

    return () => {
      if (current) observer.unobserve(current);
      if (doneTimer) clearTimeout(doneTimer);
    };
  }, [delay]);

  const getTransform = () => {
    if (!isVisible) {
      if (direction === 'up') return 'translate-y-4 opacity-0';
      if (direction === 'down') return '-translate-y-4 opacity-0';
      return 'opacity-0';
    }
    if (animationDone) {
      return 'opacity-100';
    }
    return 'translate-y-0 opacity-100';
  };

  return (
    <div
      ref={domRef}
      style={{ transitionDelay: `${delay}ms` }}
      className={`${animationDone ? '' : 'transform-gpu'} transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isVisible ? 'will-change-auto' : 'will-change-[transform,opacity]'
      } ${getTransform()} ${className}`}
    >
      {children}
    </div>
  );
}
