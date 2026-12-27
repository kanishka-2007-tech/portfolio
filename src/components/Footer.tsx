import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { USER_BIO } from '../data/portfolioData';
import { ChapterHeader } from './ChapterHeader';

interface FooterProps {
  onOpenResume: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenResume }) => {
  const [letterOpen, setLetterOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(USER_BIO.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <footer
      id="contact"
      className="relative min-h-[96vh] flex flex-col justify-between pt-28 md:pt-36 pb-14 px-4 sm:px-8 md:px-14"
    >
      <div className="max-w-[920px] mx-auto w-full flex-grow flex flex-col justify-center">
        <ChapterHeader
          numeral="06"
          eyebrow="Dawn Observatory"
          title="Leave Word Beyond the Skyline"
          subtitle="You’ve reached the final twilight city. Break the crimson wax seal to open direct correspondence."
          align="center"
        />

        <div className="relative flex flex-col items-center justify-center my-8 perspective-1200">
          <AnimatePresence mode="wait">
            {!letterOpen ? (
              <motion.div
                key="sealed-envelope"
                initial={{ opacity: 0, y: 28, scale: 0.94, rotateX: 14 }}
                whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: -14 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-full max-w-[520px] aspect-[16/10] parchment-paper border border-[#7b5c30]/55 cursor-pointer group overflow-hidden"
                onClick={() => setLetterOpen(true)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setLetterOpen(true);
                  }
                }}
                aria-label="Break the wax seal to open contact letter"
              >
                <svg
                  viewBox="0 0 520 325"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0 0 L260 185 L520 0"
                    fill="rgba(123,92,48,0.08)"
                    stroke="#7b5c30"
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M0 325 L260 165 L520 325"
                    fill="none"
                    stroke="#7b5c30"
                    strokeOpacity="0.32"
                    strokeWidth="1"
                  />
                </svg>

                <div className="absolute top-6 left-7 font-engraved text-[9px] tracking-[0.26em] uppercase text-[#5c4527]/75">
                  Sector Ω · Final Dispatch
                </div>
                <div className="absolute bottom-6 left-0 right-0 text-center font-display italic text-lg text-[#3b2c1a]/85 group-hover:text-[#1f160d] transition-colors">
                  Click the wax seal to open correspondence
                </div>

                <motion.div
                  whileHover={{ scale: 1.09, rotate: -4 }}
                  whileTap={{ scale: 0.94 }}
                  className="wax-seal absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center border border-[#d6a85c]/45"
                >
                  <div className="w-[74%] h-[74%] rounded-full border border-[#f2cc84]/35 flex flex-col items-center justify-center">
                    <span className="font-engraved text-xl font-semibold tracking-wider text-[#f3dfb8]">
                      KG
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key="opened-letter"
                initial={{ opacity: 0, y: 36, rotateX: -14 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="parchment-paper relative w-full max-w-[600px] p-8 sm:p-11 border-2 border-[#7b5c30]/50"
              >
                <div className="pointer-events-none absolute inset-3 border border-[#7b5c30]/30" />

                <div className="relative text-center">
                  <p className="font-engraved text-[9px] tracking-[0.3em] uppercase text-[#7b5c30]">
                    Correspondence · Opened
                  </p>
                  <h3 className="font-display text-3xl sm:text-4xl font-semibold text-[#231b12] italic mt-2">
                    Let’s build something remarkable.
                  </h3>
                  <p className="text-sm text-[#4c3c29] mt-3 max-w-md mx-auto leading-relaxed">
                    Whether you wish to collaborate on full-stack engineering, AI projects, or internships, my desk is always open.
                  </p>

                  <div className="mt-7 p-3.5 border border-[#7b5c30]/40 bg-white/40 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono-code text-xs sm:text-sm text-[#231b12] break-all">
                      {USER_BIO.email}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="px-3.5 py-1.5 bg-[#231b12] text-[#f0e6d2] hover:bg-[#8f2d2d] transition-colors font-engraved text-[9px] tracking-[0.2em] uppercase cursor-pointer"
                    >
                      {copied ? 'Copied' : 'Copy Address'}
                    </button>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={USER_BIO.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2.5 border border-[#5c4527]/55 hover:bg-[#231b12] hover:text-[#f0e6d2] text-[#231b12] transition-colors font-engraved text-[10px] tracking-[0.2em] uppercase flex items-center gap-2"
                    >
                      <span>LinkedIn</span>
                      <span className="material-symbols-outlined text-[14px]">arrow_outward</span>
                    </a>
                    <a
                      href={USER_BIO.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2.5 border border-[#5c4527]/55 hover:bg-[#231b12] hover:text-[#f0e6d2] text-[#231b12] transition-colors font-engraved text-[10px] tracking-[0.2em] uppercase flex items-center gap-2"
                    >
                      <span>GitHub</span>
                      <span className="material-symbols-outlined text-[14px]">arrow_outward</span>
                    </a>
                    <button
                      type="button"
                      onClick={onOpenResume}
                      className="px-5 py-2.5 bg-[#8f2d2d] hover:bg-[#6e2121] text-[#f3dfb8] transition-colors font-engraved text-[10px] tracking-[0.2em] uppercase cursor-pointer"
                    >
                      Open Dossier
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setLetterOpen(false)}
                    className="mt-6 font-display italic text-sm text-[#6b5234] hover:text-[#231b12] underline underline-offset-4 cursor-pointer"
                  >
                    Fold & re-seal the envelope
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto w-full mt-14 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="flex items-center gap-3">
          <span className="font-engraved text-[11px] tracking-[0.28em] uppercase text-[var(--city-accent)]">
            KG
          </span>
          <span className="h-3 w-px bg-white/20" />
          <span className="font-display italic text-base text-white/65">
            Built as a living 3D multi-city journey.
          </span>
        </div>
        <p className="font-mono-code text-[10px] tracking-[0.2em] uppercase text-white/50">
          © {new Date().getFullYear()} Kanishka Gupta
        </p>
      </div>
    </footer>
  );
};
