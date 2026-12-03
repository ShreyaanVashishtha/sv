'use client';

import React, { useEffect, useState } from 'react';

export function BetaFilmGrain() {
  const [grainUrl, setGrainUrl] = useState<string>('');

  useEffect(() => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;

    // Generate crisp high-density analog film stipple grain
    for (let i = 0; i < data.length; i += 4) {
      // Triangular distribution feels far more like analog halide grain than uniform noise
      const r1 = Math.random();
      const r2 = Math.random();
      const val = Math.floor(((r1 + r2) * 0.5) * 255);
      // Slight subtle color split on 10% of grains for authentic chromatic film texture
      const hasTint = Math.random() > 0.9;
      data[i] = hasTint ? Math.min(255, val + 18) : val;
      data[i + 1] = val;
      data[i + 2] = hasTint ? Math.max(0, val - 14) : val;
      data[i + 3] = 44; // Visible, tactile stipple without washing out contrast
    }

    ctx.putImageData(imageData, 0, 0);
    setGrainUrl(canvas.toDataURL('image/png'));
  }, []);

  if (!grainUrl) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[30] pointer-events-none mix-blend-overlay opacity-70"
      style={{
        backgroundImage: `url(${grainUrl})`,
        backgroundRepeat: 'repeat',
        backgroundSize: '256px 256px',
      }}
    />
  );
}
