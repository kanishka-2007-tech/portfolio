import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CERTIFICATIONS_DATA } from '../data/portfolioData';
import { Certification } from '../types';

interface CertificationsPageProps {
  onBack: () => void;
}

export const CertificationsPage: React.FC<CertificationsPageProps> = ({ onBack }) => {
  const [activeCert, setActiveCert] = useState<Certification | null>(null);

  return (
    <div className="min-h-screen px-4 py-8 sm:px-8 md:px-16">
      <header className="max-w-[1280px] mx-auto flex items-center justify-between border-b border-[var(--manor-border)] pb-6">
        <button
          type="button"
          onClick={onBack}
          className="btn-etch font-engraved text-[10px] px-4 py-2.5 flex items-center gap-2 cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Return to Manor
        </button>
        <span className="font-engraved text-[10px] tracking-[0.28em] uppercase text-[var(--manor-muted)]">
          Seal & Credential Archive
        </span>
      </header>

      <main className="max-w-[1280px] mx-auto pt-16 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mb-14"
        >
          <p className="font-engraved text-[10px] tracking-[0.3em] uppercase text-[var(--manor-brass-bright)] mb-3">
            Verified Folios
          </p>
          <h1 className="font-display text-5xl sm:text-6xl font-medium text-[var(--manor-ink)]">
            Certifications <span className="italic text-[var(--manor-brass-bright)]">Archive</span>
          </h1>
          <p className="font-display italic text-xl text-[var(--manor-muted)] mt-3 max-w-2xl">
            A bound ledger of technical, leadership, and professional distinctions.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CERTIFICATIONS_DATA.map((cert, idx) => (
            <motion.button
              key={cert.id}
              type="button"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -5 }}
              onClick={() => setActiveCert(cert)}
              className="manor-plate p-7 min-h-[210px] text-left cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <span className="material-symbols-outlined text-[var(--manor-brass-bright)] text-2xl">
                    verified
                  </span>
                  <span className="font-mono-code text-[10px] text-[var(--manor-muted)]">
                    {cert.issueDate}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-semibold text-[var(--manor-ink)] group-hover:text-[var(--manor-brass-bright)] transition-colors mt-4 leading-snug">
                  {cert.title}
                </h2>
                <p className="font-display italic text-base text-[var(--manor-muted)] mt-1.5">
                  {cert.issuer}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 mt-5">
                {cert.skillsVerified.map((skill) => (
                  <span key={skill} className="manor-tag font-mono-code text-[10px] px-2 py-0.5">
                    {skill}
                  </span>
                ))}
              </div>
            </motion.button>
          ))}
        </div>
      </main>

      <AnimatePresence>
        {activeCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveCert(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="manor-plate p-7 sm:p-9 max-w-lg w-full relative"
            >
              <button
                type="button"
                onClick={() => setActiveCert(null)}
                aria-label="Close certification details"
                className="absolute top-4 right-4 text-[var(--manor-muted)] hover:text-[var(--manor-brass-bright)] p-1 cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>

              <p className="font-engraved text-[9px] tracking-[0.28em] uppercase text-[var(--manor-brass-bright)]">
                Verified Credential
              </p>
              <h3 className="font-display text-3xl font-semibold text-[var(--manor-ink)] mt-2 pr-6">
                {activeCert.title}
              </h3>
              <p className="font-display italic text-lg text-[var(--manor-muted)] mt-1">
                {activeCert.issuer}
              </p>

              <div className="my-6 p-4 border border-[var(--manor-border)] bg-[var(--manor-bg)]/55 space-y-2.5 text-xs">
                <div className="flex justify-between gap-4">
                  <span className="font-engraved text-[9px] tracking-[0.2em] uppercase text-[var(--manor-muted)]">
                    Credential ID
                  </span>
                  <span className="font-mono-code text-[var(--manor-brass-bright)] text-right">
                    {activeCert.credentialId}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="font-engraved text-[9px] tracking-[0.2em] uppercase text-[var(--manor-muted)]">
                    Issued
                  </span>
                  <span className="text-[var(--manor-ink)]">{activeCert.issueDate}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-7">
                {activeCert.skillsVerified.map((skill) => (
                  <span key={skill} className="manor-tag font-mono-code text-[10px] px-2.5 py-1">
                    {skill}
                  </span>
                ))}
              </div>

              <div className="flex justify-end gap-3">
                {activeCert.credentialUrl && (
                  <a
                    href={activeCert.credentialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-etch font-engraved text-[10px] px-4 py-2.5"
                  >
                    View Credential
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActiveCert(null)}
                  className="btn-brass font-engraved text-[10px] px-5 py-2.5 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
