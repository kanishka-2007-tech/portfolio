import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ThemeSelector } from './ThemeSelector';
import { CITY_DISTRICTS } from '../data/rooms';

interface HeaderProps {
  onOpenResume: () => void;
  onScrollToContact: () => void;
  onOpenCertifications: () => void;
  onOpenTerminal: () => void;
  onOpenMap: () => void;
  activeSection: string;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenResume,
  onScrollToContact,
  onOpenCertifications,
  onOpenTerminal,
  onOpenMap,
  activeSection
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const currentDistrict = CITY_DISTRICTS.find((r) => r.id === activeSection) ?? CITY_DISTRICTS[0];

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-[#070a14]/72 backdrop-blur-xl border-b border-white/10 shadow-[0_14px_36px_-22px_rgba(0,0,0,0.85)]'
          : 'bg-gradient-to-b from-[#060912]/70 to-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-[1360px] mx-auto h-16 sm:h-[72px] px-4 sm:px-8 flex items-center justify-between gap-4">
        {/* Left: Crest & Brand */}
        <a
          href="#gate"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3 group"
        >
          <span
            className="w-8 h-8 border flex items-center justify-center font-engraved text-xs tracking-wider transition-colors"
            style={{ borderColor: 'var(--city-accent)', color: 'var(--city-accent)' }}
          >
            KG
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-lg sm:text-xl font-semibold tracking-wide text-white group-hover:text-[var(--city-accent)] transition-colors">
              Kanishka Gupta
            </span>
            <span className="hidden sm:block font-mono-code text-[8px] tracking-[0.26em] uppercase text-white/55 mt-0.5">
              3D City Portfolio
            </span>
          </div>
        </a>

        {/* Center: Live City Sector Indicator */}
        <button
          type="button"
          onClick={onOpenMap}
          className="hidden lg:flex items-center gap-2.5 px-4 py-1.5 backdrop-blur-md bg-[#080d1a]/55 border hover:border-[var(--city-accent)] transition-colors cursor-pointer group"
          style={{ borderColor: 'var(--manor-border)' }}
          title="Open 3D City Transit Map"
        >
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ backgroundColor: 'var(--city-accent)' }}
          />
          <span className="font-mono-code text-[10px] tracking-[0.22em] uppercase text-white/85 group-hover:text-[var(--city-accent)] transition-colors">
            {currentDistrict.numeral} · {currentDistrict.shortName}
          </span>
          <span className="material-symbols-outlined text-[14px] text-[var(--city-accent)]">
            explore
          </span>
        </button>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMap}
            className="lg:hidden h-9 px-3 border border-white/15 hover:border-[var(--city-accent)] font-mono-code text-[10px] tracking-[0.18em] uppercase text-white hover:text-[var(--city-accent)] transition-colors cursor-pointer"
          >
            Map
          </button>

          <button
            type="button"
            onClick={onOpenCertifications}
            className="h-9 px-3 font-mono-code text-[10px] tracking-[0.18em] uppercase text-white/75 hover:text-[var(--city-accent)] transition-colors cursor-pointer"
          >
            Archive
          </button>

          <button
            type="button"
            onClick={onScrollToContact}
            className="h-9 px-3 font-mono-code text-[10px] tracking-[0.18em] uppercase text-white/75 hover:text-[var(--city-accent)] transition-colors cursor-pointer"
          >
            Contact
          </button>

          <ThemeSelector />

          <button
            type="button"
            onClick={onOpenTerminal}
            title="Open Terminal CLI (Cmd+K)"
            className="h-9 px-2.5 border border-white/15 hover:border-[var(--city-accent)] text-white/75 hover:text-[var(--city-accent)] transition-colors flex items-center gap-1.5 font-mono-code text-[10px] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[14px]">terminal</span>
            <span className="hidden xl:inline">⌘K</span>
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="btn-etch h-9 px-4 font-engraved text-[10px] cursor-pointer"
          >
            Dossier
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={onOpenMap}
            aria-label="Open City Map"
            className="p-2 text-[var(--city-accent)]"
          >
            <span className="material-symbols-outlined text-xl">explore</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="p-2 text-white"
          >
            <span className="material-symbols-outlined text-2xl">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden overflow-hidden bg-[#060912]/92 backdrop-blur-2xl border-b border-white/10"
          >
            <div className="px-6 py-5 flex flex-col gap-3">
              {CITY_DISTRICTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => scrollToSection(d.id)}
                  className={`flex items-center justify-between py-2 border-b border-white/10 text-left cursor-pointer ${
                    activeSection === d.id ? 'text-[var(--city-accent)]' : 'text-white/90'
                  }`}
                >
                  <span className="font-display text-xl">{d.name}</span>
                  <span className="font-mono-code text-[10px] tracking-[0.2em] text-white/55">
                    {d.numeral}
                  </span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCertifications();
                }}
                className="flex items-center justify-between py-2 text-left text-[var(--city-accent)] cursor-pointer"
              >
                <span className="font-display text-xl italic">Certification Archive</span>
                <span className="material-symbols-outlined text-base">arrow_outward</span>
              </button>

              <div className="pt-3 flex items-center gap-3">
                <ThemeSelector />
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenTerminal();
                  }}
                  className="btn-etch flex-1 h-10 font-engraved text-[10px] flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">terminal</span>
                  CLI
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenResume();
                  }}
                  className="btn-brass flex-1 h-10 font-engraved text-[10px]"
                >
                  Dossier
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
