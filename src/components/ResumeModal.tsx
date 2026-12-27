import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  USER_BIO,
  EXPERIENCE_DATA,
  CERTIFICATIONS_DATA,
  SKILLS_DATA
} from '../data/portfolioData';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(USER_BIO.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="manor-plate max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-[var(--manor-border)] flex justify-between items-center bg-[var(--manor-bg)]/90">
              <div>
                <p className="font-engraved text-[9px] tracking-[0.28em] uppercase text-[var(--manor-brass-bright)]">
                  Personal Dossier · Curriculum Vitae
                </p>
                <h3 className="font-display text-3xl font-semibold text-[var(--manor-ink)]">
                  {USER_BIO.name}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  title="Print or Save PDF"
                  className="p-2 text-[var(--manor-muted)] hover:text-[var(--manor-brass-bright)] transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-xl">print</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume dossier"
                  className="p-2 text-[var(--manor-muted)] hover:text-[var(--manor-brass-bright)] transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-2xl">close</span>
                </button>
              </div>
            </div>

            {/* Body */}
            <div
              id="printable-resume"
              className="p-6 sm:p-8 overflow-y-auto flex-grow space-y-7 text-[var(--manor-ink)]"
            >
              <div className="border-b border-[var(--manor-border)] pb-5 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                <div>
                  <h1 className="font-display text-3xl font-semibold">{USER_BIO.name}</h1>
                  <p className="font-display italic text-lg text-[var(--manor-brass-bright)]">
                    {USER_BIO.tagline}
                  </p>
                </div>
                <div className="font-mono-code text-xs space-y-1 text-[var(--manor-muted)]">
                  <div>
                    Email: <span className="text-[var(--manor-brass-bright)]">{USER_BIO.email}</span>
                  </div>
                  <div>Location: India · Remote Ready</div>
                </div>
              </div>

              <div>
                <h2 className="font-engraved text-[10px] tracking-[0.26em] uppercase text-[var(--manor-brass-bright)] mb-2">
                  Summary
                </h2>
                <p className="text-sm text-[var(--manor-muted)] leading-relaxed">{USER_BIO.bio}</p>
              </div>

              <div>
                <h2 className="font-engraved text-[10px] tracking-[0.26em] uppercase text-[var(--manor-brass-bright)] mb-3">
                  Education
                </h2>
                <div className="p-4 border border-[var(--manor-border)] bg-[var(--manor-bg)]/45 flex flex-col sm:flex-row justify-between items-start gap-2">
                  <div>
                    <h3 className="font-display text-xl font-semibold">
                      BTech in Computer Science & Engineering
                    </h3>
                    <p className="text-xs text-[var(--manor-muted)] mt-1">
                      Data Structures, Algorithms, Distributed Systems & Software Engineering
                    </p>
                  </div>
                  <span className="font-mono-code text-[10px] text-[var(--manor-brass-bright)] border border-[var(--manor-border)] px-2.5 py-1 whitespace-nowrap">
                    Current Student
                  </span>
                </div>
              </div>

              <div>
                <h2 className="font-engraved text-[10px] tracking-[0.26em] uppercase text-[var(--manor-brass-bright)] mb-3">
                  Instruments & Skills
                </h2>
                <div className="flex flex-wrap gap-2">
                  {SKILLS_DATA.map((s) => (
                    <span key={s.id} className="manor-tag font-mono-code text-[10px] px-2.5 py-1">
                      {s.name} ({s.level})
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-engraved text-[10px] tracking-[0.26em] uppercase text-[var(--manor-brass-bright)] mb-3">
                  Experience
                </h2>
                {EXPERIENCE_DATA.map((exp) => (
                  <div
                    key={exp.id}
                    className="p-4 border border-[var(--manor-border)] bg-[var(--manor-bg)]/45 space-y-1.5"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-display text-xl font-semibold">{exp.title}</h3>
                      <span className="font-mono-code text-[10px] text-[var(--manor-muted)]">
                        {exp.duration}
                      </span>
                    </div>
                    <p className="font-display italic text-sm text-[var(--manor-brass-bright)]">
                      {exp.role} · {exp.company}
                    </p>
                    <p className="text-xs text-[var(--manor-muted)] leading-relaxed">
                      {exp.description}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <h2 className="font-engraved text-[10px] tracking-[0.26em] uppercase text-[var(--manor-brass-bright)] mb-3">
                  Certifications
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {CERTIFICATIONS_DATA.map((cert) => (
                    <div
                      key={cert.id}
                      className="p-3.5 border border-[var(--manor-border)] bg-[var(--manor-bg)]/45"
                    >
                      <div className="font-display text-lg font-medium leading-snug">
                        {cert.title}
                      </div>
                      <div className="font-mono-code text-[10px] text-[var(--manor-brass-bright)] mt-1">
                        {cert.issuer} · {cert.issueDate}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-[var(--manor-border)] bg-[var(--manor-bg)]/90 flex justify-between items-center gap-3">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="btn-etch px-4 py-2 font-engraved text-[10px] cursor-pointer"
              >
                {copied ? 'Email Copied' : 'Copy Email'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-brass px-5 py-2 font-engraved text-[10px] cursor-pointer"
              >
                Close Dossier
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
