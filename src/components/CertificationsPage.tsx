import React, { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CERTIFICATIONS_DATA } from '../data/portfolioData';
import { Certification } from '../types';
import { DiagonAlley3D, SHOP_THEMES } from './DiagonAlley3D';

interface CertificationsPageProps {
  onBack: () => void;
}

export const CertificationsPage: React.FC<CertificationsPageProps> = ({ onBack }) => {
  const [activeCert, setActiveCert] = useState<Certification | null>(null);
  const [activeCertIdx, setActiveCertIdx] = useState<number>(0);
  const [activeShopIdx, setActiveShopIdx] = useState<number>(0);
  const [hoveredShopIdx, setHoveredShopIdx] = useState<number | null>(null);

  const openCertificate = useCallback((cert: Certification, idx: number) => {
    setActiveCertIdx(idx);
    setActiveCert(cert);
  }, []);

  const scrollToShop = (idx: number) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = CERTIFICATIONS_DATA.length <= 1 ? 0 : idx / (CERTIFICATIONS_DATA.length - 1);
    window.scrollTo({ top: ratio * maxScroll, behavior: 'smooth' });
  };

  const currentShopTheme = SHOP_THEMES[activeShopIdx % SHOP_THEMES.length];
  const currentCert = CERTIFICATIONS_DATA[activeShopIdx] ?? CERTIFICATIONS_DATA[0];
  const hoveredTheme =
    hoveredShopIdx !== null ? SHOP_THEMES[hoveredShopIdx % SHOP_THEMES.length] : null;
  const hoveredCert =
    hoveredShopIdx !== null ? CERTIFICATIONS_DATA[hoveredShopIdx] : null;

  return (
    <div className="relative min-h-screen bg-[#0c0b14]">
      {/* Live 3D Scrollable Diagon Alley Scene */}
      <DiagonAlley3D
        certifications={CERTIFICATIONS_DATA}
        onSelectCert={openCertificate}
        onActiveShopChange={setActiveShopIdx}
        onHoverShopChange={setHoveredShopIdx}
      />

      {/* Tall transparent scroll runway driving the 3D walk past every shop */}
      <div
        aria-hidden="true"
        className="relative z-[1] pointer-events-none"
        style={{ height: `${Math.max(3, CERTIFICATIONS_DATA.length) * 105}vh` }}
      />

      {/* Fixed Top Navigation HUD */}
      <header
        data-ui-overlay
        className="fixed top-0 left-0 right-0 z-30 bg-gradient-to-b from-[#08070d]/85 via-[#08070d]/45 to-transparent px-4 sm:px-8 py-4 sm:py-5"
      >
        <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="btn-etch font-engraved text-[10px] px-4 py-2.5 flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            Return to Hogwarts
          </button>

          <div className="text-center hidden sm:block">
            <p className="font-engraved text-[9px] tracking-[0.3em] uppercase text-[var(--city-accent)]">
              3D Wizarding Street · Click Any Shop
            </p>
            <h1 className="font-crest text-xl md:text-2xl text-[#fbf0d4] tracking-wide">
              Diagon Alley Certifications
            </h1>
          </div>

          <div
            className="px-3.5 py-2 border backdrop-blur-md bg-[#0a0810]/70 font-mono-code text-[10px] tracking-[0.2em] uppercase text-[var(--city-accent)]"
            style={{ borderColor: 'var(--manor-border)' }}
          >
            Shop 0{activeShopIdx + 1} / 0{CERTIFICATIONS_DATA.length}
          </div>
        </div>
      </header>

      {/* Dynamic Hover Callout when wand cursor touches a 3D shop */}
      <AnimatePresence>
        {hoveredCert && hoveredTheme && !activeCert && (
          <motion.div
            key={`hover-${hoveredShopIdx}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none fixed top-24 left-1/2 -translate-x-1/2 z-30 px-5 py-2.5 border backdrop-blur-md bg-[#0c0a12]/82 text-center shadow-2xl max-w-md"
            style={{ borderColor: hoveredTheme.accentColor }}
          >
            <p
              className="font-mono-code text-[9.5px] tracking-[0.24em] uppercase"
              style={{ color: hoveredTheme.accentColor }}
            >
              Click Shop 0{(hoveredShopIdx ?? 0) + 1} · {hoveredTheme.shopName}
            </p>
            <p className="font-display text-lg font-semibold text-white leading-tight mt-0.5">
              {hoveredCert.title}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Interactive Shop Dock + Current Shop Quick-Open */}
      <div
        data-ui-overlay
        className="fixed bottom-4 sm:bottom-6 inset-x-0 z-30 px-4 sm:px-8 flex flex-col items-center gap-3 pointer-events-none"
      >
        {/* Active Shop Spotlight Card */}
        <motion.button
          key={currentCert.id}
          type="button"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          onClick={() => openCertificate(currentCert, activeShopIdx)}
          className="pointer-events-auto manor-plate px-5 py-3 flex items-center gap-4 max-w-xl w-full cursor-pointer group text-left"
        >
          <span
            className="w-9 h-9 shrink-0 flex items-center justify-center font-crest text-sm font-bold text-[#0b0805]"
            style={{ backgroundColor: currentShopTheme.accentColor }}
          >
            {activeShopIdx + 1}
          </span>
          <div className="min-w-0 flex-grow">
            <p
              className="font-mono-code text-[9px] tracking-[0.22em] uppercase"
              style={{ color: currentShopTheme.accentColor }}
            >
              {currentShopTheme.shopName} · {currentCert.issuer}
            </p>
            <p className="font-display text-lg sm:text-xl font-semibold text-white truncate group-hover:text-[var(--city-accent)] transition-colors">
              {currentCert.title}
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 font-engraved text-[9.5px] tracking-[0.18em] uppercase text-[var(--city-accent)] shrink-0">
            Open
            <span className="material-symbols-outlined text-[15px]">arrow_outward</span>
          </span>
        </motion.button>

        {/* Shop 1..N Directory Pills */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
          {CERTIFICATIONS_DATA.map((cert, idx) => {
            const theme = SHOP_THEMES[idx % SHOP_THEMES.length];
            const isActive = idx === activeShopIdx;
            return (
              <button
                key={cert.id}
                type="button"
                onClick={() => {
                  scrollToShop(idx);
                }}
                title={`${theme.shopName}: ${cert.title}`}
                className="px-3 py-1.5 backdrop-blur-md border font-mono-code text-[9.5px] tracking-[0.16em] uppercase transition-all cursor-pointer"
                style={{
                  backgroundColor: isActive ? `${theme.accentColor}28` : 'rgba(10, 9, 16, 0.72)',
                  borderColor: isActive ? theme.accentColor : 'rgba(255,255,255,0.18)',
                  color: isActive ? theme.accentColor : 'rgba(255,255,255,0.75)'
                }}
              >
                Shop 0{idx + 1}
              </button>
            );
          })}
          <span className="hidden md:inline font-wizard italic text-xs text-white/55 ml-2">
            Scroll to walk · Click any 3D shop
          </span>
        </div>
      </div>

      {/* Vintage Parchment Certificate Scroll Modal */}
      <AnimatePresence>
        {activeCert && (
          <motion.div
            data-ui-overlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveCert(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/82 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 24, rotateX: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 14 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="parchment-paper p-7 sm:p-10 max-w-lg w-full relative border-2 border-[#7b5c30]/60"
            >
              <div className="pointer-events-none absolute inset-3 border border-[#7b5c30]/35" />

              <button
                type="button"
                onClick={() => setActiveCert(null)}
                aria-label="Close certificate"
                className="absolute top-5 right-5 text-[#5c4527] hover:text-[#231b12] p-1 cursor-pointer z-10"
              >
                <span className="material-symbols-outlined">close</span>
              </button>

              <div className="relative z-10">
                <p className="font-engraved text-[9px] tracking-[0.28em] uppercase text-[#7b5c30]">
                  Shop 0{activeCertIdx + 1} · {SHOP_THEMES[activeCertIdx % SHOP_THEMES.length].shopName}
                </p>
                <h3 className="font-display text-3xl font-semibold text-[#231b12] mt-2 pr-8 leading-snug">
                  {activeCert.title}
                </h3>
                <p className="font-wizard italic text-lg text-[#5c4527] mt-1">
                  {activeCert.issuer}
                </p>

                <div className="my-6 p-4 border border-[#7b5c30]/40 bg-white/45 space-y-2.5 text-xs text-[#231b12]">
                  <div className="flex justify-between gap-4">
                    <span className="font-engraved text-[9px] tracking-[0.2em] uppercase text-[#6b5234]">
                      Credential ID
                    </span>
                    <span className="font-mono-code text-[#8f2d2d] font-semibold text-right">
                      {activeCert.credentialId}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="font-engraved text-[9px] tracking-[0.2em] uppercase text-[#6b5234]">
                      Issued
                    </span>
                    <span>{activeCert.issueDate}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-7">
                  {activeCert.skillsVerified.map((skill) => (
                    <span
                      key={skill}
                      className="font-mono-code text-[10px] px-2.5 py-1 border border-[#7b5c30]/45 bg-[#e6d5b2]/70 text-[#2b2015]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Quick Prev / Next Shop Buttons inside Modal */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const prev =
                          (activeCertIdx - 1 + CERTIFICATIONS_DATA.length) %
                          CERTIFICATIONS_DATA.length;
                        openCertificate(CERTIFICATIONS_DATA[prev], prev);
                        scrollToShop(prev);
                      }}
                      className="px-3 py-2 border border-[#5c4527]/50 text-[#231b12] hover:bg-[#231b12] hover:text-[#f0e6d2] transition-colors font-mono-code text-[10px] cursor-pointer"
                    >
                      ← Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const next = (activeCertIdx + 1) % CERTIFICATIONS_DATA.length;
                        openCertificate(CERTIFICATIONS_DATA[next], next);
                        scrollToShop(next);
                      }}
                      className="px-3 py-2 border border-[#5c4527]/50 text-[#231b12] hover:bg-[#231b12] hover:text-[#f0e6d2] transition-colors font-mono-code text-[10px] cursor-pointer"
                    >
                      Next →
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {activeCert.credentialUrl && (
                      <a
                        href={activeCert.credentialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2 border border-[#5c4527]/60 text-[#231b12] hover:bg-[#231b12] hover:text-[#f0e6d2] transition-colors font-engraved text-[9.5px] tracking-[0.16em] uppercase"
                      >
                        Verify
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveCert(null)}
                      className="px-4 py-2 bg-[#8f2d2d] hover:bg-[#6e2121] text-[#f5e3be] transition-colors font-engraved text-[9.5px] tracking-[0.16em] uppercase cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
