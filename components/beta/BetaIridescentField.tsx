'use client';

import React, { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_scroll;
  uniform float u_hoverIntensity;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.03;
      a *= 0.5;
    }
    return v;
  }

  // Seamless periodic iridescence palette (0.0 == 1.0 == coral, zero discontinuity)
  vec3 iridescence(float t) {
    vec3 coral      = vec3(0.941, 0.427, 0.357); // #F06D5B
    vec3 lime       = vec3(0.651, 0.949, 0.420); // #A6F26B
    vec3 cyan       = vec3(0.478, 0.941, 0.973); // #7AF0F8
    vec3 cream      = vec3(0.949, 0.937, 0.914); // #F2EFE9
    vec3 periwinkle = vec3(0.557, 0.608, 1.000); // #8E9BFF

    t = fract(t);
    if (t < 0.2) return mix(coral, lime, smoothstep(0.0, 0.2, t));
    if (t < 0.4) return mix(lime, cyan, smoothstep(0.2, 0.4, t));
    if (t < 0.6) return mix(cyan, cream, smoothstep(0.4, 0.6, t));
    if (t < 0.8) return mix(cream, periwinkle, smoothstep(0.6, 0.8, t));
    return mix(periwinkle, coral, smoothstep(0.8, 1.0, t));
  }

  // Domain-warped organic fluid wave
  float evalWave(vec2 p, vec2 mousePos, float t) {
    vec2 d = p - mousePos;
    float dist = length(d);
    float push = exp(-dist * 2.2) * (0.28 + 0.45 * u_hoverIntensity);
    vec2 warped = p + normalize(d + 0.0001) * push * 0.32;

    // Two-stage fluid FBM domain warp for silk-like iridescent aurora curves
    vec2 q = vec2(
      fbm(warped * 1.15 + vec2(t * 0.06, -t * 0.04 + u_scroll * 0.2)),
      fbm(warped * 1.15 + vec2(-t * 0.05 + 5.2, t * 0.07 + 1.3))
    );
    float f = fbm(warped * 1.35 + q * 1.85 + vec2(0.0, u_scroll * 0.35));

    float diag = sin((warped.x * 0.7 - warped.y * 0.55 + f * 2.1 + t * 0.05) * 3.14159);
    return clamp(mix(f, diag * 0.5 + 0.5, 0.55), 0.0, 1.0);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 m = (u_mouse - 0.5) * vec2(aspect, 1.0);

    float t = u_time;

    float distToCursor = length(p - m);
    float cursorHalo = exp(-distToCursor * 2.5) * (0.32 + 0.5 * u_hoverIntensity);
    vec2 dispDir = normalize(p - m + vec2(0.0001));
    float dispAmt = 0.012 + cursorHalo * 0.032;

    float wR = evalWave(p + dispDir * dispAmt, m, t);
    float wG = evalWave(p, m, t);
    float wB = evalWave(p - dispDir * dispAmt, m, t);

    // Rich dark obsidian base
    vec3 baseBg = vec3(0.043, 0.043, 0.055);

    // Flowing iridescent oil-slick across whole canvas
    float ribbonStrength = smoothstep(0.20, 0.86, wG);
    float intensity = mix(0.28, 0.88, ribbonStrength) + cursorHalo * 0.52;

    float phase = wG * 0.85 + p.x * 0.16 - p.y * 0.14 + t * 0.035 + u_scroll * 0.15;
    vec3 iridR = iridescence(phase + 0.045);
    vec3 iridG = iridescence(phase);
    vec3 iridB = iridescence(phase - 0.045);

    vec3 prismColor = vec3(
      mix(iridG.r, iridR.r, 0.82) * smoothstep(0.10, 0.90, wR),
      iridG.g * smoothstep(0.14, 0.90, wG),
      mix(iridG.b, iridB.b, 0.82) * smoothstep(0.10, 0.90, wB)
    );

    // Crisp delicate topographic contour lines
    float topoField = fbm(p * 1.85 + vec2(t * 0.018, u_scroll * 0.18)) * 9.0 + cursorHalo * 1.8;
    float contourDist = abs(fract(topoField) - 0.5);
    float contourLine = 1.0 - smoothstep(0.0, 0.052, contourDist);
    vec3 contourColor = iridescence(phase + 0.2) * contourLine * (0.24 + cursorHalo * 0.38);

    vec3 color = mix(baseBg, prismColor, clamp(intensity * 0.72, 0.0, 0.82));
    color += contourColor;
    color += iridescence(phase + 0.15) * cursorHalo * 0.32;

    // Fine shader-level film grain
    float grainFine = hash(gl_FragCoord.xy + vec2(fract(t * 1.9) * 113.0, fract(t * 2.7) * 71.0));
    float grainCoarse = noise(gl_FragCoord.xy * 0.35);
    float grain = ((grainFine - 0.5) * 0.11) + ((grainCoarse - 0.5) * 0.04);
    color += vec3(grain);

    // Gentle edge vignette
    float vig = 1.0 - smoothstep(0.6, 1.4, length(p));
    color *= mix(0.78, 1.0, vig);

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;

export function BetaIridescentField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let mouseX = 0.65;
    let mouseY = 0.4;
    let targetX = 0.65;
    let targetY = 0.4;
    let hoverIntensity = 0.0;
    let targetHover = 0.0;
    let scrollFactor = 0.0;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX / Math.max(window.innerWidth, 1);
      targetY = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
      targetHover = 1.0;
    };

    const onPointerLeave = () => {
      targetHover = 0.0;
    };

    const onScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      scrollFactor = window.scrollY / maxScroll;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    });

    if (gl) {
      const compile = (type: number, source: string) => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      };

      const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);

      if (vs && fs) {
        const program = gl.createProgram();
        if (program) {
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);

          if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
            gl.useProgram(program);

            const buffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
              gl.STATIC_DRAW
            );

            const posLoc = gl.getAttribLocation(program, 'a_position');
            gl.enableVertexAttribArray(posLoc);
            gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

            const uRes = gl.getUniformLocation(program, 'u_resolution');
            const uTime = gl.getUniformLocation(program, 'u_time');
            const uMouse = gl.getUniformLocation(program, 'u_mouse');
            const uScroll = gl.getUniformLocation(program, 'u_scroll');
            const uHover = gl.getUniformLocation(program, 'u_hoverIntensity');

            const resize = () => {
              const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
              canvas.width = Math.floor(window.innerWidth * dpr);
              canvas.height = Math.floor(window.innerHeight * dpr);
              gl.viewport(0, 0, canvas.width, canvas.height);
            };
            resize();
            window.addEventListener('resize', resize);

            const start = performance.now();
            const render = (now: number) => {
              mouseX += (targetX - mouseX) * 0.08;
              mouseY += (targetY - mouseY) * 0.08;
              hoverIntensity += (targetHover - hoverIntensity) * 0.05;
              targetHover *= 0.985;

              const elapsed = prefersReducedMotion ? 2.5 : (now - start) * 0.001;

              gl.uniform2f(uRes, canvas.width, canvas.height);
              gl.uniform1f(uTime, elapsed);
              gl.uniform2f(uMouse, mouseX, mouseY);
              gl.uniform1f(uScroll, scrollFactor * 2.5);
              gl.uniform1f(uHover, hoverIntensity);

              gl.drawArrays(gl.TRIANGLES, 0, 6);

              if (!prefersReducedMotion) {
                rafId = requestAnimationFrame(render);
              }
            };

            rafId = requestAnimationFrame(render);

            return () => {
              cancelAnimationFrame(rafId);
              window.removeEventListener('resize', resize);
              window.removeEventListener('pointermove', onPointerMove);
              document.removeEventListener('pointerleave', onPointerLeave);
              window.removeEventListener('scroll', onScroll);
              gl.deleteProgram(program);
              gl.deleteShader(vs);
              gl.deleteShader(fs);
              gl.deleteBuffer(buffer);
            };
          }
        }
      }
    }

    // Soft-feathered radial gradient 2D fallback (zero hard edges)
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return () => {
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerleave', onPointerLeave);
        window.removeEventListener('scroll', onScroll);
      };
    }

    const resize2d = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize2d();
    window.addEventListener('resize', resize2d);

    const draw2d = (now: number) => {
      mouseX += (targetX - mouseX) * 0.08;
      mouseY += (targetY - mouseY) * 0.08;
      const t = prefersReducedMotion ? 0 : now * 0.0005;
      const w = canvas.width;
      const h = canvas.height;

      ctx.fillStyle = '#0b0b0e';
      ctx.fillRect(0, 0, w, h);

      const blobs = [
        { x: w * (0.22 + Math.sin(t) * 0.1), y: h * 0.22, r: w * 0.58, c: 'rgba(240, 109, 91, 0.48)' },
        { x: w * (0.76 + Math.cos(t * 0.8) * 0.1), y: h * 0.38, r: w * 0.62, c: 'rgba(122, 240, 248, 0.48)' },
        { x: w * 0.48, y: h * (0.78 + Math.sin(t * 0.6) * 0.1), r: w * 0.6, c: 'rgba(142, 155, 255, 0.46)' },
        { x: mouseX * w, y: (1 - mouseY) * h, r: Math.max(w, h) * 0.45, c: 'rgba(166, 242, 107, 0.3)' },
      ];

      for (const b of blobs) {
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        grad.addColorStop(0, b.c);
        grad.addColorStop(1, 'rgba(11, 11, 14, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(draw2d);
      }
    };

    rafId = requestAnimationFrame(draw2d);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize2d);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-0 pointer-events-none"
    />
  );
}
