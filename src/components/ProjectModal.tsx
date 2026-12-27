import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Project } from '../types';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'architecture'>('overview');

  useEffect(() => {
    setActiveTab('overview');
  }, [project]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && project) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="manor-plate max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 sm:p-7 border-b border-[var(--manor-border)] flex justify-between items-start gap-4 bg-[var(--manor-bg)]/85">
              <div>
                <p className="font-engraved text-[9px] tracking-[0.28em] uppercase text-[var(--manor-brass-bright)] mb-1.5">
                  Gallery Folio · {project.category}
                </p>
                <h3 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--manor-ink)]">
                  {project.title}
                </h3>
                <p className="font-display italic text-lg text-[var(--manor-muted)] mt-0.5">
                  {project.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project folio"
                className="p-2 text-[var(--manor-muted)] hover:text-[var(--manor-brass-bright)] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-[var(--manor-border)] px-6 bg-[var(--manor-bg-elevated)]/80">
              {(['overview', 'architecture'] as const).map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`relative py-3.5 px-4 font-engraved text-[10px] tracking-[0.22em] uppercase transition-colors cursor-pointer ${
                      isActive
                        ? 'text-[var(--manor-brass-bright)]'
                        : 'text-[var(--manor-muted)] hover:text-[var(--manor-ink)]'
                    }`}
                  >
                    {tab === 'overview' ? 'Overview & Notes' : 'Architecture'}
                    {isActive && (
                      <motion.span
                        layoutId="project-modal-tab"
                        className="absolute left-0 right-0 bottom-0 h-[2px] bg-[var(--manor-brass-bright)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8 overflow-y-auto flex-grow space-y-6">
              {activeTab === 'overview' ? (
                <div className="space-y-6">
                  {project.image && (
                    <div className="w-full h-56 overflow-hidden border border-[var(--manor-border)]">
                      <img
                        src={project.image}
                        alt={project.title}
                        className="w-full h-full object-cover sepia-[.12]"
                      />
                    </div>
                  )}

                  {project.isCodeSnippet && (
                    <div className="border border-[var(--manor-brass)]/35 bg-[#070a11] p-5">
                      <pre className="font-mono-code text-xs leading-relaxed text-[#e8dcc4]/90 whitespace-pre-wrap">
                        <code>{project.codeSnippet}</code>
                      </pre>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span key={tag} className="manor-tag font-mono-code text-[10px] px-2.5 py-1">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div>
                    <h4 className="font-engraved text-[10px] tracking-[0.26em] uppercase text-[var(--manor-brass-bright)] mb-2">
                      Description
                    </h4>
                    <p className="text-sm text-[var(--manor-muted)] leading-relaxed">
                      {project.fullDescription}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-engraved text-[10px] tracking-[0.26em] uppercase text-[var(--manor-brass-bright)] mb-3">
                      Key Features
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {project.features.map((feat, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2.5 p-3.5 border border-[var(--manor-border)] bg-[var(--manor-bg)]/45"
                        >
                          <span className="text-[var(--manor-brass-bright)] text-xs mt-0.5">◆</span>
                          <span className="text-xs text-[var(--manor-ink)]/90 leading-relaxed">
                            {feat}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="font-display italic text-lg text-[var(--manor-muted)]">
                    Structural blueprints and implementation notes behind {project.title}.
                  </p>
                  <div className="space-y-3">
                    {project.architecture?.map((arch, idx) => (
                      <div
                        key={idx}
                        className="p-4 border border-[var(--manor-border)] bg-[var(--manor-bg)]/50 flex items-start gap-4"
                      >
                        <span className="font-engraved text-xs text-[var(--manor-brass-bright)] tracking-widest pt-0.5">
                          0{idx + 1}
                        </span>
                        <span className="text-sm text-[var(--manor-ink)]/90 leading-relaxed">
                          {arch}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 sm:p-5 border-t border-[var(--manor-border)] bg-[var(--manor-bg)]/90 flex flex-wrap justify-between items-center gap-3">
              <span className="font-display italic text-sm text-[var(--manor-muted)]">
                Archived in the Grand Gallery
              </span>
              <div className="flex items-center gap-3">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-etch px-4 py-2 font-engraved text-[10px]"
                  >
                    Inspect Source
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-brass px-5 py-2 font-engraved text-[10px] cursor-pointer"
                >
                  Close Folio
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
