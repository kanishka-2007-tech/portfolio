import React, { useRef, useState } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'motion/react';
import { EXPERIENCE_DATA, ACHIEVEMENTS_DATA } from '../data/portfolioData';
import { ChapterHeader } from './ChapterHeader';

export const ExperienceAndAchievements: React.FC = () => {
  const [expandedExp, setExpandedExp] = useState<string | null>(null);
  const [expandedAch, setExpandedAch] = useState<string | null>(null);

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%']
  });

  const spineScale = useSpring(scrollYProgress, { stiffness: 110, damping: 26 });

  return (
    <section
      id="experience"
      className="relative min-h-[96vh] flex flex-col justify-center py-28 md:py-36 px-4 sm:px-8 md:px-14 max-w-[1280px] mx-auto"
    >
      <ChapterHeader
        numeral="04"
        eyebrow="Chronicle Spire"
        title="Service, Open Source & Honors"
        subtitle="Ascending the golden megaspire where every milestone lights up along a scroll-drawn central beacon."
      />

      <div ref={timelineRef} className="relative">
        <div
          aria-hidden="true"
          className="hidden md:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px bg-white/15"
        />
        <motion.div
          aria-hidden="true"
          style={{
            scaleY: spineScale,
            background: 'var(--city-accent)',
            boxShadow: '0 0 18px var(--city-accent)'
          }}
          className="hidden md:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[2px] origin-top"
        />

        <div className="space-y-12 md:space-y-16">
          {EXPERIENCE_DATA.map((exp) => {
            const isExpanded = expandedExp === exp.id;
            return (
              <div key={exp.id} className="relative md:grid md:grid-cols-2 md:gap-12 items-start">
                <span
                  aria-hidden="true"
                  className="hidden md:block absolute left-1/2 -translate-x-1/2 top-8 w-3.5 h-3.5 rotate-45 bg-[#0a0f18] border-2 z-10"
                  style={{
                    borderColor: 'var(--city-accent)',
                    boxShadow: '0 0 14px var(--city-accent)'
                  }}
                />

                <motion.div
                  initial={{ opacity: 0, x: -42, rotateY: -8 }}
                  whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                  className="manor-plate p-7 sm:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="font-mono-code text-[9.5px] tracking-[0.24em] uppercase text-[var(--city-accent)]">
                      Experience Entry
                    </span>
                    <span className="font-mono-code text-[10.5px] text-white/65 border border-white/15 px-2.5 py-0.5">
                      {exp.duration}
                    </span>
                  </div>

                  <h3 className="font-display text-3xl font-semibold text-white">
                    {exp.title}
                  </h3>
                  <p className="font-display italic text-base text-[var(--city-accent)] mt-1">
                    {exp.role} · {exp.company}
                  </p>

                  <p className="text-sm leading-relaxed text-white/70 mt-4">
                    {exp.description}
                  </p>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="mt-5 pt-5 border-t border-white/15 space-y-2.5">
                          <p className="font-mono-code text-[10px] tracking-[0.2em] uppercase text-[var(--city-accent)]">
                            Key Contributions
                          </p>
                          {exp.highlights.map((item, idx) => (
                            <div key={idx} className="flex items-start gap-2.5 text-xs text-white/85 leading-relaxed">
                              <span className="text-[var(--city-accent)] mt-0.5">◆</span>
                              <span>{item}</span>
                            </div>
                          ))}
                          <div className="flex flex-wrap gap-2 pt-3">
                            {exp.skills.map((skill) => (
                              <span key={skill} className="manor-tag font-mono-code text-[10px] px-2 py-0.5">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={() => setExpandedExp(isExpanded ? null : exp.id)}
                    className="mt-5 font-mono-code text-[10px] tracking-[0.2em] uppercase text-[var(--city-accent)] hover:underline flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{isExpanded ? 'Collapse Ledger' : 'Unfold Impact & Highlights'}</span>
                    <span className="material-symbols-outlined text-[15px]">
                      {isExpanded ? 'expand_less' : 'expand_more'}
                    </span>
                  </button>
                </motion.div>

                <div className="hidden md:flex items-center h-full pt-7 pl-4">
                  <span className="font-display italic text-xl text-white/60">
                    “Open source is where craft meets community.”
                  </span>
                </div>
              </div>
            );
          })}

          {ACHIEVEMENTS_DATA.map((ach) => {
            const isExpanded = expandedAch === ach.id;
            return (
              <div key={ach.id} className="relative md:grid md:grid-cols-2 md:gap-12 items-start">
                <span
                  aria-hidden="true"
                  className="hidden md:block absolute left-1/2 -translate-x-1/2 top-8 w-3.5 h-3.5 rotate-45 bg-[#0a0f18] border-2 z-10"
                  style={{
                    borderColor: 'var(--city-accent)',
                    boxShadow: '0 0 14px var(--city-accent)'
                  }}
                />

                <div className="hidden md:flex items-center justify-end h-full pt-7 pr-4 text-right">
                  <span className="font-display italic text-xl text-white/60">
                    “Distinctions forged in cloud architecture.”
                  </span>
                </div>

                <motion.div
                  initial={{ opacity: 0, x: 42, rotateY: 8 }}
                  whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                  className="manor-plate p-7 sm:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="font-mono-code text-[9.5px] tracking-[0.24em] uppercase text-[var(--city-accent)]">
                      Honor & Distinction
                    </span>
                    <span className="font-mono-code text-[10.5px] text-white/65 border border-white/15 px-2.5 py-0.5">
                      {ach.date}
                    </span>
                  </div>

                  <h3 className="font-display text-3xl font-semibold text-white">
                    {ach.title}
                  </h3>
                  <p className="font-display italic text-base text-[var(--city-accent)] mt-1">
                    {ach.role} · {ach.organization}
                  </p>

                  <p className="text-sm leading-relaxed text-white/70 mt-4">
                    {ach.description}
                  </p>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="mt-5 pt-5 border-t border-white/15 space-y-2.5">
                          <p className="font-mono-code text-[10px] tracking-[0.2em] uppercase text-[var(--city-accent)]">
                            Earned Badges & Competencies
                          </p>
                          {ach.details.map((detail, idx) => (
                            <div key={idx} className="flex items-start gap-2.5 text-xs text-white/85 leading-relaxed">
                              <span className="material-symbols-outlined text-[var(--city-accent)] text-[14px] mt-0.5">
                                verified
                              </span>
                              <span>{detail}</span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={() => setExpandedAch(isExpanded ? null : ach.id)}
                    className="mt-5 font-mono-code text-[10px] tracking-[0.2em] uppercase text-[var(--city-accent)] hover:underline flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{isExpanded ? 'Collapse Ledger' : 'Unfold Cloud Badges'}</span>
                    <span className="material-symbols-outlined text-[15px]">
                      {isExpanded ? 'expand_less' : 'expand_more'}
                    </span>
                  </button>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
