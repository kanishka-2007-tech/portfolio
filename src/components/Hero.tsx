import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { USER_BIO } from '../data/portfolioData';

interface HeroProps {
  onOpenResume: () => void;
  onEnterDimension?: (districtId: string) => void;
  onEnterDiagonAlley?: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onOpenResume,
  onEnterDimension,
  onEnterDiagonAlley
}) => {
  const [photoAvailable, setPhotoAvailable] = useState(true);
  const heroRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start']
  });

  // Hero text floats gently forward in 3D depth as the camera flies through the gate
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -85]);
  const contentScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.68], [1, 0]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.22], [1, 0]);

  const scrollToSection = (id: string) => {
    if (onEnterDimension) {
      onEnterDimension(id);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="gate"
      ref={heroRef}
      className="relative min-h-[100svh] w-full flex flex-col items-center justify-center px-4 sm:px-8 pt-24 pb-20"
    >
      {/* Central Floating Spatial Intro over the live 3D City */}
      <motion.div
        style={{ y: contentY, scale: contentScale, opacity: contentOpacity }}
        className="relative z-10 max-w-3xl mx-auto text-center flex flex-col items-center"
      >
        {/* Portrait Cameo framed in glowing holographic 3D rings */}
        <motion.div
          initial={{ opacity: 0, scale: 0.84, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
          className="relative mb-8"
        >
          {/* Orbiting outer ring */}
          <motion.div
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
            className="absolute -inset-4 rounded-full border border-dashed"
            style={{ borderColor: 'color-mix(in srgb, var(--city-accent) 45%, transparent)' }}
          />
          <div
            className="w-32 h-32 sm:w-36 sm:h-36 rounded-full p-[3px]"
            style={{
              background:
                'linear-gradient(180deg, var(--city-accent), rgba(255,255,255,0.22), transparent)',
              boxShadow: '0 0 55px -10px var(--city-accent)'
            }}
          >
            <div className="w-full h-full rounded-full bg-[#090e1c] border border-white/25 overflow-hidden flex items-center justify-center relative">
              {photoAvailable ? (
                <img
                  src="/professional-photo.jpg"
                  alt="Portrait of Kanishka Gupta"
                  className="w-full h-full object-cover object-top scale-[1.06]"
                  onError={() => setPhotoAvailable(false)}
                />
              ) : (
                <span className="font-engraved text-3xl font-semibold text-[var(--city-accent)]">
                  KG
                </span>
              )}
            </div>
          </div>
          <span
            className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full border border-white"
            style={{
              backgroundColor: 'var(--city-accent)',
              boxShadow: '0 0 14px var(--city-accent)'
            }}
          />
        </motion.div>

        {/* Sector Badge */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 backdrop-blur-md bg-[#070c18]/55 border mb-5"
          style={{ borderColor: 'var(--manor-border)' }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ backgroundColor: 'var(--city-accent)' }}
          />
          <span className="font-mono-code text-[10px] tracking-[0.26em] uppercase text-[var(--city-accent)]">
            Hall I · The Great Entrance · BTech CSE
          </span>
        </motion.div>

        {/* Display Headline */}
        <div className="overflow-hidden">
          <motion.h1
            initial={{ y: '105%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ duration: 1, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-5xl sm:text-7xl md:text-[88px] font-medium text-white tracking-tight leading-[0.98] drop-shadow-[0_6px_32px_rgba(0,0,0,0.75)]"
          >
            Kanishka{' '}
            <span className="italic" style={{ color: 'var(--city-accent)' }}>
              Gupta
            </span>
          </motion.h1>
        </div>

        {/* Bio */}
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="font-display italic text-xl sm:text-2xl text-white/85 mt-5 max-w-xl leading-relaxed drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]"
        >
          {USER_BIO.bio}
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.58, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-center gap-4 mt-9"
        >
          <button
            type="button"
            onClick={() => scrollToSection('technical-arsenal')}
            className="btn-brass px-7 py-3.5 font-engraved text-[11px] flex items-center gap-2.5 cursor-pointer"
          >
            <span>Walk the Corridor</span>
            <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('work')}
            className="btn-etch px-6 py-3.5 font-engraved text-[11px] cursor-pointer"
          >
            Grand Gallery
          </button>

          {onEnterDiagonAlley && (
            <button
              type="button"
              onClick={onEnterDiagonAlley}
              className="btn-etch px-6 py-3.5 font-engraved text-[11px] flex items-center gap-2 cursor-pointer border-[var(--city-accent)]/60 text-[var(--city-accent)]"
            >
              <span className="material-symbols-outlined text-[15px]">auto_awesome</span>
              <span>Enter Diagon Alley</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenResume}
            className="px-3 py-2 font-display italic text-lg text-white/80 hover:text-[var(--city-accent)] underline underline-offset-4 transition-colors cursor-pointer"
          >
            Open Resume
          </button>
        </motion.div>

        {/* Interactive 3D hint */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0, duration: 0.8 }}
          className="mt-7 font-mono-code text-[9.5px] tracking-[0.22em] uppercase text-white/50"
        >
          Move cursor to look around · Click to cast a pulse · Scroll through all 6 Hogwarts halls
        </motion.p>
      </motion.div>

      {/* Scroll Cue */}
      <motion.button
        type="button"
        onClick={() => scrollToSection('technical-arsenal')}
        style={{ opacity: cueOpacity }}
        className="absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/70 hover:text-[var(--city-accent)] transition-colors cursor-pointer"
      >
        <span className="font-mono-code text-[9px] tracking-[0.3em] uppercase">
          Scroll to Travel
        </span>
        <div className="relative h-11 w-px bg-white/25 overflow-hidden">
          <motion.span
            animate={{ y: [-18, 44] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut' }}
            className="block w-px h-5"
            style={{ backgroundColor: 'var(--city-accent)' }}
          />
        </div>
      </motion.button>
    </section>
  );
};
