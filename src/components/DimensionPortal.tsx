import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CITY_DISTRICTS } from '../data/rooms';

interface DimensionPortalProps {
  targetDistrictId: string | null;
  onMidpoint: (districtId: string) => void;
  onComplete: () => void;
}

interface Streak {
  angle: number;
  dist: number;
  speed: number;
  length: number;
  width: number;
  color: string;
}

export const DimensionPortal: React.FC<DimensionPortalProps> = ({
  targetDistrictId,
  onMidpoint,
  onComplete
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const district = targetDistrictId
    ? CITY_DISTRICTS.find((d) => d.id === targetDistrictId) ?? CITY_DISTRICTS[0]
    : null;

  useEffect(() => {
    if (!targetDistrictId || !district) return;

    const midTimer = window.setTimeout(() => {
      onMidpoint(targetDistrictId);
    }, 450);

    const endTimer = window.setTimeout(() => {
      onComplete();
    }, 1060);

    return () => {
      window.clearTimeout(midTimer);
      window.clearTimeout(endTimer);
    };
  }, [targetDistrictId, district, onMidpoint, onComplete]);

  useEffect(() => {
    if (!targetDistrictId || !district) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = (canvas.width = window.innerWidth);
    const height = (canvas.height = window.innerHeight);
    const cx = width / 2;
    const cy = height / 2;
    const maxR = Math.hypot(cx, cy) * 1.15;

    const streaks: Streak[] = Array.from({ length: 120 }, (_, i) => ({
      angle: (Math.PI * 2 * i) / 120 + (Math.random() - 0.5) * 0.14,
      dist: Math.random() * 80 + 10,
      speed: 24 + Math.random() * 44,
      length: 40 + Math.random() * 140,
      width: 0.9 + Math.random() * 2.2,
      color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? district.accentHex : district.secondaryHex
    }));

    let animId = 0;
    const startTime = performance.now();

    const draw = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      if (elapsed > 1.15) return;

      // Intensity peaks around 0.45s (midpoint jump), then smoothly dissolves
      const peak = elapsed < 0.46 ? elapsed / 0.46 : Math.max(0, 1 - (elapsed - 0.46) / 0.6);

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (const s of streaks) {
        s.dist += s.speed * (0.75 + peak * 1.85);
        if (s.dist > maxR) s.dist = 12 + Math.random() * 35;

        const r0 = Math.max(0, s.dist - s.length * (0.5 + peak * 1.1));
        const r1 = s.dist;

        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(s.angle) * r0, cy + Math.sin(s.angle) * r0);
        ctx.lineTo(cx + Math.cos(s.angle) * r1, cy + Math.sin(s.angle) * r1);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = Math.min(1, peak * 0.9);
        ctx.lineWidth = s.width * (0.7 + peak * 0.9);
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      ctx.restore();
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [targetDistrictId, district]);

  return (
    <AnimatePresence>
      {district && (
        <motion.div
          key={district.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="fixed inset-0 z-[70] pointer-events-none flex items-center justify-center overflow-hidden"
          style={{ perspective: 1100 }}
        >
          {/* Deep dimensional backdrop tinted to target city */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.92, 0.96, 0] }}
            transition={{ duration: 1.04, times: [0, 0.38, 0.56, 1], ease: 'easeInOut' }}
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at 50% 50%, ${district.accentHex}44 0%, ${district.skyHex}f2 52%, #02040a 100%)`
            }}
          />

          {/* Hyperspace radial streak tunnel */}
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

          {/* Concentric 3D Stargate Rings rushing past the camera */}
          {[0, 1, 2, 3].map((ringIdx) => (
            <motion.div
              key={ringIdx}
              initial={{
                scale: 0.12,
                opacity: 0,
                rotateX: 52 + ringIdx * 10,
                rotateZ: ringIdx * 45
              }}
              animate={{
                scale: [0.15, 2.8],
                opacity: [0, 0.85, 0],
                rotateX: [52 + ringIdx * 10, 18],
                rotateZ: [ringIdx * 45, ringIdx * 45 + (ringIdx % 2 === 0 ? 110 : -110)]
              }}
              transition={{
                duration: 0.92,
                delay: ringIdx * 0.08,
                ease: [0.22, 1, 0.36, 1]
              }}
              className="absolute rounded-full border-2"
              style={{
                width: `${280 + ringIdx * 95}px`,
                height: `${280 + ringIdx * 95}px`,
                borderColor: ringIdx % 2 === 0 ? district.accentHex : district.secondaryHex,
                borderStyle: ringIdx === 1 ? 'dashed' : 'solid',
                boxShadow: `0 0 38px ${district.accentHex}aa, inset 0 0 28px ${district.accentHex}55`
              }}
            />
          ))}

          {/* Peak white-gold dimensional flash */}
          <motion.div
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: [0, 0.85, 0], scale: [0.4, 1.5, 2.2] }}
            transition={{ duration: 0.56, delay: 0.24, ease: 'easeOut' }}
            className="absolute w-72 h-72 rounded-full"
            style={{
              background: `radial-gradient(circle, #ffffff 0%, ${district.accentHex}99 42%, transparent 72%)`
            }}
          />

          {/* Dimensional Destination Readout */}
          <motion.div
            initial={{ opacity: 0, scale: 0.86, y: 12 }}
            animate={{
              opacity: [0, 1, 1, 0],
              scale: [0.86, 1, 1.05, 1.18],
              y: [12, 0, 0, -10]
            }}
            transition={{ duration: 1.0, times: [0, 0.24, 0.65, 1], ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 text-center px-6"
          >
            <p
              className="font-mono-code text-[10.5px] tracking-[0.38em] uppercase mb-2"
              style={{ color: district.accentHex, textShadow: `0 0 18px ${district.accentHex}` }}
            >
              Entering Dimension · {district.code}
            </p>
            <h2
              className="font-display text-5xl sm:text-7xl font-semibold text-white tracking-tight"
              style={{ textShadow: `0 0 40px ${district.accentHex}aa, 0 8px 30px rgba(0,0,0,0.85)` }}
            >
              {district.name}
            </h2>
            <p className="font-mono-code text-[10px] tracking-[0.26em] uppercase text-white/75 mt-3">
              {district.coordinates} · Z {district.z}m
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
