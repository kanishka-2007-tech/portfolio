import React, { useEffect, useRef, useState } from 'react';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
}

interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

interface BurstRing {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

export const WandCursor: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wandRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReduced) return;

    setEnabled(true);
    document.body.classList.add('wand-cursor-active');

    return () => {
      document.body.classList.remove('wand-cursor-active');
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    const wandEl = wandRef.current;
    if (!canvas || !wandEl) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = { x: width / 2, y: height / 2, active: false };
    const smooth = { x: width / 2, y: height / 2 };
    let angle = -0.68; // resting angled wand tilt
    let hoveringInteractive = false;
    let pressing = false;

    const trail: TrailPoint[] = [];
    const sparks: Spark[] = [];
    const rings: BurstRing[] = [];

    const readAccent = () => {
      const value = getComputedStyle(document.documentElement)
        .getPropertyValue('--city-accent')
        .trim();
      return value || '#7ee8ff';
    };

    const spawnSparks = (x: number, y: number, count: number, burstSpeed = 1.6) => {
      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2;
        const speed = (0.35 + Math.random() * 1.15) * burstSpeed;
        sparks.push({
          x,
          y,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed - 0.35,
          size: 1.1 + Math.random() * 2.2,
          life: 1,
          maxLife: 0.45 + Math.random() * 0.45
        });
      }
      if (sparks.length > 140) {
        sparks.splice(0, sparks.length - 140);
      }
    };

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - mouse.x;
      const dy = e.clientY - mouse.y;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;

      const dist = Math.hypot(dx, dy);
      if (dist > 1.2) {
        // Record smooth luminous trail
        trail.push({ x: e.clientX, y: e.clientY, life: 1 });
        if (trail.length > 34) trail.shift();

        // Spawn delicate glowing sparks along motion
        if (Math.random() < Math.min(0.9, dist * 0.08)) {
          spawnSparks(e.clientX, e.clientY, 1, 0.9);
        }
      }

      const target = e.target as HTMLElement | null;
      hoveringInteractive = Boolean(
        target?.closest('a, button, input, select, textarea, [role="button"], .cursor-pointer')
      );
    };

    const onDown = (e: PointerEvent) => {
      pressing = true;
      rings.push({ x: e.clientX, y: e.clientY, radius: 6, alpha: 0.95 });
      spawnSparks(e.clientX, e.clientY, 16, 2.8);
    };

    const onUp = () => {
      pressing = false;
    };

    const onLeave = () => {
      mouse.active = false;
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    let animId = 0;
    let lastTime = performance.now();
    let canvasDirty = false;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const accent = readAccent();

      // Smooth wand follow for tactile weight
      const prevX = smooth.x;
      const prevY = smooth.y;
      smooth.x += (mouse.x - smooth.x) * Math.min(1, dt * 28);
      smooth.y += (mouse.y - smooth.y) * Math.min(1, dt * 28);

      const moveSpeed = Math.hypot(smooth.x - prevX, smooth.y - prevY);
      const targetAngle =
        moveSpeed > 0.6
          ? Math.max(-1.15, Math.min(-0.22, -0.68 - (mouse.x - smooth.x) * 0.012))
          : -0.68 + Math.sin(now * 0.002) * 0.03;
      angle += (targetAngle - angle) * Math.min(1, dt * 10);

      // Update DOM wand tip + shaft transform
      const scale = pressing ? 0.88 : hoveringInteractive ? 1.24 : 1;
      wandEl.style.opacity = mouse.active ? '1' : '0';
      wandEl.style.transform = `translate3d(${smooth.x}px, ${smooth.y}px, 0) scale(${scale})`;
      const shaft = wandEl.querySelector<HTMLDivElement>('[data-wand-shaft]');
      if (shaft) {
        shaft.style.transform = `rotate(${angle}rad)`;
      }
      const halo = wandEl.querySelector<HTMLDivElement>('[data-wand-halo]');
      if (halo) {
        halo.style.opacity = hoveringInteractive ? '0.95' : pressing ? '1' : '0.72';
      }
      const ring = wandEl.querySelector<HTMLDivElement>('[data-wand-hover-ring]');
      if (ring) {
        ring.style.opacity = hoveringInteractive ? '0.9' : '0';
        ring.style.transform = hoveringInteractive ? 'scale(1)' : 'scale(0.55)';
      }

      // Skip full-screen 2D canvas clear/draw when there are no active trails/sparks/rings
      if (trail.length === 0 && sparks.length === 0 && rings.length === 0) {
        if (canvasDirty) {
          ctx.clearRect(0, 0, width, height);
          canvasDirty = false;
        }
        return;
      }
      canvasDirty = true;

      // Render luminous ribbon trail, sparks & shockwave rings
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Ribbon trail
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].life -= dt * 3.1;
        if (trail[i].life <= 0) trail.splice(i, 1);
      }

      if (trail.length > 1) {
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const t = p1.life;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = accent;
          ctx.globalAlpha = t * 0.55;
          ctx.lineWidth = t * 6.5;
          ctx.lineCap = 'round';
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = t * 0.65;
          ctx.lineWidth = t * 2.1;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      // Sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * 60 * dt;
        s.y += s.vy * 60 * dt;
        s.vy += 0.04 * 60 * dt; // subtle gravity float
        s.life -= dt / s.maxLife;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = s.life * 0.9;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.4 + s.life * 0.8), 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = s.life;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.45 * s.life, 0, Math.PI * 2);
        ctx.fill();
      }

      // Click shockwave rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.radius += dt * 165;
        r.alpha -= dt * 2.1;
        if (r.alpha <= 0) {
          rings.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = r.alpha * 0.8;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2 * r.alpha;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[100]" aria-hidden="true">
      {/* Canvas ribbon trail + sparks + click bursts */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Physical glowing wand cursor pinned exactly at pointer tip */}
      <div
        ref={wandRef}
        className="absolute top-0 left-0 will-change-transform transition-opacity duration-200"
        style={{ opacity: 0 }}
      >
        {/* Outer soft light bloom */}
        <div
          data-wand-halo
          className="absolute -left-14 -top-14 w-28 h-28 rounded-full transition-opacity duration-200"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.5) 0%, color-mix(in srgb, var(--city-accent) 48%, transparent) 26%, color-mix(in srgb, var(--city-accent) 12%, transparent) 55%, transparent 72%)'
          }}
        />

        {/* Delicate interactive hover ring */}
        <div
          data-wand-hover-ring
          className="absolute -left-5 -top-5 w-10 h-10 rounded-full border transition-all duration-200"
          style={{
            opacity: 0,
            borderColor: 'var(--city-accent)',
            boxShadow: '0 0 14px var(--city-accent)'
          }}
        />

        {/* Angled glowing wand shaft extending back from tip */}
        <div
          data-wand-shaft
          className="absolute left-0 top-0 origin-[0_50%] flex items-center"
          style={{ transform: 'rotate(-0.68rad)' }}
        >
          {/* Glowing tip collar */}
          <span
            className="block w-2 h-2 -ml-1 rounded-full bg-white"
            style={{
              boxShadow: '0 0 10px #fff, 0 0 22px var(--city-accent), 0 0 38px var(--city-accent)'
            }}
          />
          {/* Tiny luminous crystal ferrule */}
          <span
            className="block w-2.5 h-[5px] -ml-0.5 rounded-r-sm"
            style={{
              background: 'linear-gradient(90deg, #ffffff, var(--city-accent))',
              boxShadow: '0 0 10px var(--city-accent)'
            }}
          />
          {/* Sleek tapered wand body */}
          <span
            className="block w-12 h-[4px] rounded-r-full"
            style={{
              background:
                'linear-gradient(90deg, color-mix(in srgb, var(--city-accent) 65%, #1c2230) 0%, #171c29 45%, #0c1018 100%)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.65), 0 0 10px color-mix(in srgb, var(--city-accent) 35%, transparent)'
            }}
          />
        </div>

        {/* White-hot 4-point star flare right at the exact click point */}
        <span
          className="absolute -left-[5px] -top-[1px] w-[10px] h-[2px] rounded-full bg-white"
          style={{ boxShadow: '0 0 8px #fff, 0 0 16px var(--city-accent)' }}
        />
        <span
          className="absolute -left-[1px] -top-[5px] w-[2px] h-[10px] rounded-full bg-white"
          style={{ boxShadow: '0 0 8px #fff, 0 0 16px var(--city-accent)' }}
        />
      </div>
    </div>
  );
};
