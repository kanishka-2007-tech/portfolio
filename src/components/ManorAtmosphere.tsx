import React, { useEffect, useRef, useState } from 'react';

interface Particle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  alpha: number;
  pulsePhase: number;
  warm: boolean;
  depth: number;
}

export const ManorAtmosphere: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cursor, setCursor] = useState({ x: -400, y: -400 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setCursor({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let scrollY = window.scrollY;

    const particleCount = Math.min(72, Math.max(36, Math.floor((width * height) / 24000)));
    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.9 + 0.5,
      speedY: -(Math.random() * 0.16 + 0.04),
      speedX: (Math.random() - 0.5) * 0.12,
      alpha: Math.random() * 0.5 + 0.18,
      pulsePhase: Math.random() * Math.PI * 2,
      warm: i % 3 !== 0,
      depth: Math.random() * 0.25 + 0.08
    }));

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const onScroll = () => {
      scrollY = window.scrollY;
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });

    let time = 0;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const render = () => {
      time += 0.015;
      ctx.clearRect(0, 0, width, height);

      const theme = document.documentElement.dataset.theme;
      const isParchment = theme === 'parchment';

      for (const p of particles) {
        if (!prefersReduced) {
          p.y += p.speedY;
          p.x += p.speedX + Math.sin(time + p.pulsePhase) * 0.08;
        }

        if (p.y < -12) p.y = height + 12;
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const parallaxY = ((p.y - scrollY * p.depth) % (height + 24) + (height + 24)) % (height + 24) - 12;
        const twinkle = 0.65 + 0.35 * Math.sin(time * 1.4 + p.pulsePhase);
        const alpha = p.alpha * twinkle * (isParchment ? 0.38 : 0.85);

        ctx.beginPath();
        ctx.arc(p.x, parallaxY, p.radius, 0, Math.PI * 2);
        if (isParchment) {
          ctx.fillStyle = `rgba(150, 104, 39, ${alpha})`;
        } else if (p.warm) {
          ctx.fillStyle = `rgba(242, 204, 132, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(219, 228, 245, ${alpha * 0.85})`;
        }
        ctx.fill();
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* Subtle drifting candlelight dust & moonlight stars */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Soft lantern cursor glow (desktop) */}
      <div
        className="hidden md:block absolute w-[520px] h-[520px] rounded-full transition-opacity duration-500"
        style={{
          left: cursor.x - 260,
          top: cursor.y - 260,
          background:
            'radial-gradient(circle, rgba(214, 168, 92, 0.075) 0%, rgba(214, 168, 92, 0.025) 35%, transparent 70%)'
        }}
      />

      {/* Atmospheric vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 40%, transparent 45%, rgba(0, 0, 0, 0.42) 100%)'
        }}
      />

      {/* Subtle film grain */}
      <div className="manor-grain absolute inset-0" />

      {/* Delicate brass architectural frame corners */}
      <div className="hidden lg:block fixed top-5 left-5 w-7 h-7 border-t border-l border-[#d6a85c]/25" />
      <div className="hidden lg:block fixed top-5 right-5 w-7 h-7 border-t border-r border-[#d6a85c]/25" />
      <div className="hidden lg:block fixed bottom-5 left-5 w-7 h-7 border-b border-l border-[#d6a85c]/25" />
      <div className="hidden lg:block fixed bottom-5 right-5 w-7 h-7 border-b border-r border-[#d6a85c]/25" />
    </div>
  );
};
