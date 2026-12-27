import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

interface ChapterHeaderProps {
  numeral: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  align?: 'left' | 'center';
}

export const ChapterHeader: React.FC<ChapterHeaderProps> = ({
  numeral,
  eyebrow,
  title,
  subtitle,
  align = 'left'
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start']
  });

  const watermarkY = useTransform(scrollYProgress, [0, 1], [54, -54]);
  const watermarkOpacity = useTransform(scrollYProgress, [0, 0.35, 0.75, 1], [0.03, 0.14, 0.11, 0.03]);

  const isCenter = align === 'center';

  return (
    <div
      ref={ref}
      className={`relative mb-12 md:mb-16 pt-8 perspective-1200 ${
        isCenter ? 'text-center mx-auto max-w-2xl' : 'max-w-3xl'
      }`}
    >
      {/* Parallax giant chapter numeral watermark synced to city hue */}
      <motion.span
        aria-hidden="true"
        style={{ y: watermarkY, opacity: watermarkOpacity, color: 'var(--city-accent)' }}
        className={`pointer-events-none select-none font-engraved text-[92px] sm:text-[134px] md:text-[172px] leading-none absolute -top-8 ${
          isCenter ? 'left-1/2 -translate-x-1/2' : '-left-3 sm:-left-6'
        }`}
      >
        {numeral}
      </motion.span>

      {/* Eyebrow city badge */}
      <motion.div
        initial={{ opacity: 0, y: 14, rotateX: 20 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className={`relative flex items-center gap-3 mb-4 ${isCenter ? 'justify-center' : ''}`}
      >
        <span className="h-px w-8 bg-[var(--city-accent)]" />
        <span className="font-mono-code text-[10px] tracking-[0.28em] uppercase text-[var(--city-accent)]">
          Chapter {numeral} // {eyebrow}
        </span>
        {isCenter && <span className="h-px w-8 bg-[var(--city-accent)]" />}
      </motion.div>

      {/* 3D tilted rising headline */}
      <div className="overflow-hidden relative">
        <motion.h2
          initial={{ y: '108%', opacity: 0, rotateX: 22 }}
          whileInView={{ y: '0%', opacity: 1, rotateX: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.85, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-white leading-[1.05] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]"
        >
          {title}
        </motion.h2>
      </div>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.75, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="relative font-display italic text-lg sm:text-xl text-white/75 mt-3 leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]"
      >
        {subtitle}
      </motion.p>

      {/* Glowing city-border divider rule */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.9, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className={`relative mt-6 h-px ${isCenter ? 'origin-center' : 'origin-left'}`}
        style={{
          background: isCenter
            ? 'linear-gradient(90deg, transparent, var(--city-accent), transparent)'
            : 'linear-gradient(90deg, var(--city-accent), transparent)'
        }}
      />
    </div>
  );
};
