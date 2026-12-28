import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'motion/react';

interface WizardIntroGateProps {
  onEnter: () => void;
}

interface Firefly {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

interface BurstSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

export const WizardIntroGate: React.FC<WizardIntroGateProps> = ({ onEnter }) => {
  const [stage, setStage] = useState<'sealed' | 'opening' | 'fading'>('sealed');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<BurstSpark[]>([]);
  const letterRef = useRef<HTMLDivElement | null>(null);

  // Subtle 3D tilt following cursor
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 18 });
  const sy = useSpring(my, { stiffness: 120, damping: 18 });
  const tiltX = useTransform(sy, [-0.5, 0.5], [8, -8]);
  const tiltY = useTransform(sx, [-0.5, 0.5], [-10, 10]);
  const bgX = useTransform(sx, [-0.5, 0.5], [14, -14]);
  const bgY = useTransform(sy, [-0.5, 0.5], [10, -10]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [mx, my]);

  // Ambient floating Hogwarts golden fireflies + wax-seal spark bursts
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const fireflies: Firefly[] = Array.from({ length: 58 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(0.12 + Math.random() * 0.28),
      alpha: 0.25 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2
    }));

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    let time = 0;
    let last = performance.now();

    const draw = (now: number) => {
      animId = requestAnimationFrame(draw);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (const f of fireflies) {
        f.x += f.vx * 60 * dt + Math.sin(time * 0.9 + f.phase) * 0.2;
        f.y += f.vy * 60 * dt;
        if (f.y < -10) {
          f.y = height + 10;
          f.x = Math.random() * width;
        }
        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;

        const twinkle = 0.45 + 0.55 * Math.sin(time * 2.1 + f.phase);
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 5);
        grad.addColorStop(0, `rgba(255, 232, 168, ${f.alpha * twinkle})`);
        grad.addColorStop(0.4, `rgba(232, 178, 86, ${f.alpha * twinkle * 0.45})`);
        grad.addColorStop(1, 'rgba(232, 178, 86, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Magical seal-breaking spark burst
      const sparks = sparksRef.current;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * 60 * dt;
        s.y += s.vy * 60 * dt;
        s.vy += 0.03 * 60 * dt;
        s.life -= dt / s.maxLife;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const handleOpenLetter = () => {
    if (stage !== 'sealed') return;

    // Emit golden wizard sparks from the crimson wax seal
    const rect = letterRef.current?.getBoundingClientRect();
    const ox = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const oy = rect ? rect.top + rect.height * 0.5 : window.innerHeight / 2;

    const palette = ['#fff6d1', '#ffd670', '#f5a638', '#e66c4c', '#ffffff'];
    for (let i = 0; i < 64; i++) {
      const theta = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 6.5;
      sparksRef.current.push({
        x: ox,
        y: oy,
        vx: Math.cos(theta) * speed,
        vy: Math.sin(theta) * speed - 1.2,
        size: 1.8 + Math.random() * 3.8,
        life: 1,
        maxLife: 0.7 + Math.random() * 0.85,
        color: palette[i % palette.length]
      });
    }

    setStage('opening');

    window.setTimeout(() => {
      setStage('fading');
    }, 1180);

    window.setTimeout(() => {
      onEnter();
    }, 1780);
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: stage === 'fading' ? 0 : 1 }}
      transition={{ duration: 0.62, ease: 'easeInOut' }}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center overflow-hidden bg-[#060912]"
    >
      {/* Hogwarts-inspired Moonlit Castle Background with slow Ken Burns + parallax */}
      <motion.div
        aria-hidden="true"
        style={{ x: bgX, y: bgY }}
        initial={{ scale: 1.04 }}
        animate={{ scale: stage === 'opening' || stage === 'fading' ? 1.14 : 1.08 }}
        transition={{ duration: stage === 'sealed' ? 18 : 1.8, ease: 'easeOut' }}
        className="absolute -inset-6 bg-cover bg-center bg-no-repeat"
      >
        <img
          src="/hogwarts-bg.jpg"
          alt=""
          className="w-full h-full object-cover"
        />
      </motion.div>

      {/* Atmospheric vintage midnight vignette & warm amber horizon mist */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(18, 22, 34, 0.28) 0%, rgba(6, 9, 18, 0.68) 65%, rgba(3, 5, 10, 0.92) 100%)'
        }}
      />

      {/* Subtle vintage film grain */}
      <div className="manor-grain pointer-events-none absolute inset-0 opacity-[0.06]" />

      {/* Drifting golden fireflies + spark bursts */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 w-full h-full" />

      {/* Top vintage subtitle */}
      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: stage === 'sealed' ? 1 : 0, y: stage === 'sealed' ? 0 : -16 }}
        transition={{ duration: 0.75, delay: 0.15 }}
        className="relative z-10 mb-7 sm:mb-9 text-center px-4"
      >
        <p className="font-engraved text-[10px] sm:text-[11px] tracking-[0.38em] uppercase text-[#f2d08b]/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
          Owl Post · Special Delivery
        </p>
        <h1 className="font-crest text-xl sm:text-2xl md:text-3xl text-[#fbf0d4] tracking-[0.08em] mt-2 drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]">
          A Letter Awaits You
        </h1>
      </motion.div>

      {/* Interactive 3D Hogwarts-style Parchment Envelope */}
      <div className="relative z-10 px-4 w-full flex justify-center" style={{ perspective: 1300 }}>
        <motion.div
          ref={letterRef}
          role="button"
          tabIndex={0}
          aria-label="Click the sealed letter to open and enter Kanishka Gupta's portfolio"
          onClick={handleOpenLetter}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenLetter();
            }
          }}
          style={{
            rotateX: stage === 'sealed' ? tiltX : 0,
            rotateY: stage === 'sealed' ? tiltY : 0,
            transformStyle: 'preserve-3d'
          }}
          initial={{ opacity: 0, y: 38, scale: 0.9 }}
          animate={
            stage === 'sealed'
              ? { opacity: 1, y: [0, -7, 0], scale: 1 }
              : stage === 'opening'
              ? { opacity: 1, y: 12, scale: 1.06 }
              : { opacity: 0, y: -12, scale: 1.18 }
          }
          transition={
            stage === 'sealed'
              ? {
                  opacity: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
                  scale: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
                  y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }
                }
              : { duration: 0.65, ease: [0.16, 1, 0.3, 1] }
          }
          className="relative w-full max-w-[490px] sm:max-w-[540px] aspect-[16/10] cursor-pointer group select-none"
        >
          {/* Magical golden aura halo behind envelope */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-2xl transition-opacity duration-700"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(242, 200, 114, 0.28) 0%, rgba(196, 134, 52, 0.08) 50%, transparent 75%)',
              opacity: stage === 'opening' ? 1 : 0.72
            }}
          />

          {/* Envelope Back Body (Aged Thick Parchment) */}
          <div
            className="relative w-full h-full rounded-[3px] border border-[#735127]/75 overflow-visible"
            style={{
              background:
                'radial-gradient(ellipse at 25% 20%, #f5e6c4 0%, #e6cea0 54%, #c9a870 100%)',
              boxShadow:
                '0 32px 80px -12px rgba(0, 0, 0, 0.88), inset 0 0 55px rgba(99, 63, 22, 0.36), inset 0 0 6px rgba(61, 37, 13, 0.5)'
            }}
          >
            {/* Inner Illuminated Invitation Card (slides up when opened!) */}
            <motion.div
              aria-hidden={stage === 'sealed'}
              initial={{ y: 0, opacity: 0.96 }}
              animate={{
                y: stage === 'opening' || stage === 'fading' ? -105 : 0,
                scale: stage === 'opening' || stage === 'fading' ? 1.03 : 0.95
              }}
              transition={{ duration: 0.78, delay: stage === 'opening' ? 0.24 : 0, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-5 sm:inset-x-7 top-4 bottom-4 rounded-[2px] border border-[#8e6732]/65 p-5 sm:p-7 flex flex-col items-center justify-center text-center z-10"
              style={{
                background:
                  'radial-gradient(circle at 50% 35%, #fff6dc 0%, #f0deb4 62%, #d8b982 100%)',
                boxShadow:
                  stage === 'opening'
                    ? '0 0 42px rgba(255, 220, 125, 0.65), inset 0 0 24px rgba(133, 88, 34, 0.22)'
                    : 'inset 0 0 24px rgba(133, 88, 34, 0.2)'
              }}
            >
              <p className="font-engraved text-[8.5px] sm:text-[9.5px] tracking-[0.28em] uppercase text-[#1c4a32]">
                School of Code & Craft
              </p>
              <h2 className="font-crest text-xl sm:text-2xl text-[#2a1d11] mt-2 leading-snug">
                Kanishka Gupta
              </h2>
              <div className="w-16 h-px bg-[#7d5a2b]/60 my-2.5" />
              <p className="font-wizard italic text-sm sm:text-base text-[#1c4a32] max-w-xs leading-relaxed">
                “You are hereby invited to step beyond the enchanted gates into the digital portfolio.”
              </p>
            </motion.div>

            {/* Envelope Bottom & Side Fold Flaps */}
            <svg
              viewBox="0 0 540 338"
              className="pointer-events-none absolute inset-0 w-full h-full z-20"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="leftFlap" x1="0%" y1="0%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#d8b982" />
                  <stop offset="100%" stopColor="#ead3a6" />
                </linearGradient>
                <linearGradient id="rightFlap" x1="100%" y1="0%" x2="0%" y2="50%">
                  <stop offset="0%" stopColor="#d2b176" />
                  <stop offset="100%" stopColor="#e8d0a1" />
                </linearGradient>
                <linearGradient id="bottomFlap" x1="50%" y1="100%" x2="50%" y2="0%">
                  <stop offset="0%" stopColor="#cfa96b" />
                  <stop offset="100%" stopColor="#ecd8ad" />
                </linearGradient>
              </defs>
              <polygon points="0,0 270,175 0,338" fill="url(#leftFlap)" stroke="#8b6633" strokeOpacity="0.45" strokeWidth="1.2" />
              <polygon points="540,0 270,175 540,338" fill="url(#rightFlap)" stroke="#8b6633" strokeOpacity="0.45" strokeWidth="1.2" />
              <polygon points="0,338 270,152 540,338" fill="url(#bottomFlap)" stroke="#8b6633" strokeOpacity="0.55" strokeWidth="1.3" />
            </svg>

            {/* Iconic Emerald-Green Hogwarts Ink Addressing on Front */}
            <div
              className={`pointer-events-none absolute inset-x-0 bottom-5 sm:bottom-7 z-20 text-center px-6 transition-opacity duration-300 ${
                stage === 'sealed' ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <p className="font-wizard text-lg sm:text-xl text-[#1b4a33] tracking-wide drop-shadow-[0_1px_0_rgba(255,248,220,0.65)]">
                Miss / Mr. Esteemed Guest
              </p>
              <p className="font-wizard italic text-xs sm:text-sm text-[#1b4a33]/85 mt-0.5">
                The Great Digital Hall · Portfolio of Kanishka Gupta
              </p>
            </div>

            {/* Vintage Corner Filigree Marks */}
            <div className="pointer-events-none absolute top-2.5 left-2.5 w-6 h-6 border-t border-l border-[#6b4821]/55 z-20" />
            <div className="pointer-events-none absolute top-2.5 right-2.5 w-6 h-6 border-t border-r border-[#6b4821]/55 z-20" />
            <div className="pointer-events-none absolute bottom-2.5 left-2.5 w-6 h-6 border-b border-l border-[#6b4821]/55 z-20" />
            <div className="pointer-events-none absolute bottom-2.5 right-2.5 w-6 h-6 border-b border-r border-[#6b4821]/55 z-20" />

            {/* 3D Foldable Top Triangular Envelope Flap */}
            <motion.div
              animate={{
                rotateX: stage === 'opening' || stage === 'fading' ? -175 : 0
              }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              style={{
                transformOrigin: 'top center',
                transformStyle: 'preserve-3d',
                zIndex: stage === 'opening' || stage === 'fading' ? 5 : 30
              }}
              className="absolute inset-x-0 top-0 h-[58%]"
            >
              <svg
                viewBox="0 0 540 196"
                className="w-full h-full drop-shadow-[0_10px_18px_rgba(32,18,5,0.4)]"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="topFlap" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#efe0be" />
                    <stop offset="68%" stopColor="#e2c794" />
                    <stop offset="100%" stopColor="#cca566" />
                  </linearGradient>
                </defs>
                <polygon
                  points="0,0 540,0 270,192"
                  fill="url(#topFlap)"
                  stroke="#7c5627"
                  strokeOpacity="0.6"
                  strokeWidth="1.4"
                />
              </svg>

              {/* Postmark emblem on top-left corner of flap */}
              <div className="hidden sm:flex absolute top-3 left-5 items-center gap-1.5 opacity-60">
                <span className="w-7 h-7 rounded-full border border-[#6b4620] flex items-center justify-center font-crest text-[9px] text-[#5a3918]">
                  HP
                </span>
                <span className="font-wizard text-[9.5px] uppercase tracking-[0.16em] text-[#5a3918]">
                  Owl Post
                </span>
              </div>
            </motion.div>

            {/* Crimson Hogwarts Wax Seal stamped with KG */}
            <AnimatePresence>
              {stage === 'sealed' && (
                <motion.div
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 1.5, opacity: 0, rotate: 24 }}
                  transition={{ duration: 0.38, ease: 'easeOut' }}
                  whileHover={{ scale: 1.1, rotate: -4 }}
                  whileTap={{ scale: 0.94 }}
                  className="wax-seal absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 z-40 w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center border-2 border-[#e3b868]/50"
                  style={{
                    boxShadow:
                      '0 10px 28px rgba(0,0,0,0.65), 0 0 26px rgba(242, 180, 92, 0.35), inset 0 2px 6px rgba(255,205,205,0.3), inset 0 -5px 10px rgba(42,6,6,0.75)'
                  }}
                >
                  <div className="w-[76%] h-[76%] rounded-full border border-[#f5d28e]/45 flex flex-col items-center justify-center">
                    <span className="font-crest text-xl sm:text-2xl font-bold tracking-wider text-[#f8e4be] drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
                      KG
                    </span>
                    <span className="text-[7px] text-[#f5d28e]/80 tracking-[0.35em] -mt-0.5">
                      ✦
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Bottom enchanted prompt */}
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{
          opacity: stage === 'sealed' ? [0.65, 1, 0.65] : 0,
          y: stage === 'sealed' ? 0 : 12
        }}
        transition={
          stage === 'sealed'
            ? {
                opacity: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
                y: { duration: 0.7, delay: 0.3 }
              }
            : { duration: 0.3 }
        }
        className="relative z-10 mt-8 sm:mt-10 font-wizard italic text-base sm:text-lg text-[#f7e7c1] tracking-wide drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)] px-4 text-center"
      >
        Tap the crimson wax seal to break the charm &amp; enter
      </motion.p>

      {/* Radiant Golden Spell Bloom on Open */}
      <AnimatePresence>
        {stage === 'opening' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.25 }}
            animate={{ opacity: [0, 0.62, 0.2], scale: [0.25, 1.4, 2.4] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none fixed inset-0 z-50 m-auto w-[420px] h-[420px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255,244,200,0.9) 0%, rgba(235,180,76,0.45) 38%, transparent 72%)'
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};
