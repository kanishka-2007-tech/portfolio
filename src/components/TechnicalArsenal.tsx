import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SKILLS_DATA } from '../data/portfolioData';
import { Skill } from '../types';
import { ChapterHeader } from './ChapterHeader';
import { Tilt3DCard } from './Tilt3DCard';

interface TechnicalArsenalProps {
  onSelectSkill?: (skill: Skill) => void;
}

const proficiencyWidth = (level: Skill['level']) => {
  if (level === 'Expert') return '95%';
  if (level === 'Advanced') return '82%';
  if (level === 'Intermediate') return '68%';
  return '52%';
};

export const TechnicalArsenal: React.FC<TechnicalArsenalProps> = ({ onSelectSkill }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeModalSkill, setActiveModalSkill] = useState<Skill | null>(null);

  const categories = [
    'All',
    'Languages',
    'Frameworks & Libraries',
    'AI & Computer Vision',
    'Databases & Infrastructure'
  ];

  const filteredSkills =
    selectedCategory === 'All'
      ? SKILLS_DATA
      : SKILLS_DATA.filter((s) => s.category === selectedCategory);

  const handleSkillClick = (skill: Skill) => {
    setActiveModalSkill(skill);
    if (onSelectSkill) onSelectSkill(skill);
  };

  return (
    <section
      id="technical-arsenal"
      className="relative min-h-[96vh] flex flex-col justify-center py-28 md:py-36 px-4 sm:px-8 md:px-14 max-w-[1280px] mx-auto"
    >
      <ChapterHeader
        numeral="02"
        eyebrow="Potions & Charms Wing"
        title="Instruments & Technical Craft"
        subtitle="Now passing through the emerald-lit Charms corridor — hover each glass plaque to inspect it in 3D space."
      />

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-x-6 gap-y-3 mb-10 border-b border-white/15 pb-3">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`relative pb-2.5 font-mono-code text-[10.5px] tracking-[0.18em] uppercase transition-colors cursor-pointer ${
                isActive ? 'text-[var(--city-accent)]' : 'text-white/60 hover:text-white'
              }`}
            >
              {cat}
              {isActive && (
                <motion.span
                  layoutId="arsenal-active-tab"
                  transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                  className="absolute left-0 right-0 -bottom-[13px] h-[2px]"
                  style={{
                    backgroundColor: 'var(--city-accent)',
                    boxShadow: '0 0 12px var(--city-accent)'
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* 3D Interactive Specimen Grid */}
      <motion.div
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5"
      >
        <AnimatePresence mode="popLayout">
          {filteredSkills.map((skill, idx) => (
            <motion.div
              key={skill.id}
              layout
              initial={{ opacity: 0, y: 34, rotateX: 16 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.62,
                delay: Math.min(idx * 0.045, 0.36),
                ease: [0.16, 1, 0.3, 1]
              }}
              style={{ perspective: 900 }}
            >
              <Tilt3DCard
                intensity={11}
                onClick={() => handleSkillClick(skill)}
                className="manor-plate p-5 sm:p-6 min-h-[150px] cursor-pointer group"
              >
                <div className="flex flex-col justify-between h-full">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono-code text-[9px] tracking-[0.22em] uppercase text-white/55">
                      No. {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className="font-mono-code text-[9.5px] px-2 py-0.5 border text-[var(--city-accent)]"
                      style={{ borderColor: 'var(--manor-border)' }}
                    >
                      {skill.level}
                    </span>
                  </div>

                  <div className="mt-4">
                    <h3 className="font-display text-2xl font-semibold text-white group-hover:text-[var(--city-accent)] transition-colors">
                      {skill.name}
                    </h3>
                    <p className="font-display italic text-sm text-white/65 mt-1 line-clamp-1">
                      {skill.category}
                    </p>
                  </div>

                  <div className="mt-4 h-[2px] w-full bg-white/15 overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.9, delay: 0.15 + idx * 0.03, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full origin-left"
                      style={{
                        width: proficiencyWidth(skill.level),
                        backgroundColor: 'var(--city-accent)',
                        boxShadow: '0 0 10px var(--city-accent)'
                      }}
                    />
                  </div>
                </div>
              </Tilt3DCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Detail Modal */}
      <AnimatePresence>
        {activeModalSkill && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveModalSkill(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/78 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20, rotateX: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="manor-plate max-w-md w-full p-7 sm:p-8"
            >
              <button
                type="button"
                onClick={() => setActiveModalSkill(null)}
                aria-label="Close skill detail"
                className="absolute top-4 right-4 text-white/60 hover:text-[var(--city-accent)] p-1 cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>

              <p className="font-mono-code text-[10px] tracking-[0.24em] uppercase text-[var(--city-accent)]">
                Forge Module · {activeModalSkill.category}
              </p>
              <h3 className="font-display text-4xl font-semibold text-white mt-2">
                {activeModalSkill.name}
              </h3>

              <div className="my-5">
                <div className="flex justify-between font-mono-code text-[10px] tracking-[0.2em] uppercase text-white/65 mb-2">
                  <span>Mastery</span>
                  <span className="text-[var(--city-accent)]">{activeModalSkill.level}</span>
                </div>
                <div className="w-full h-1.5 bg-white/15 overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full origin-left"
                    style={{
                      width: proficiencyWidth(activeModalSkill.level),
                      backgroundColor: 'var(--city-accent)'
                    }}
                  />
                </div>
              </div>

              <p className="text-sm text-white/75 leading-relaxed mb-7">
                {activeModalSkill.description}
              </p>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveModalSkill(null)}
                  className="btn-brass px-5 py-2.5 font-engraved text-[10px] cursor-pointer"
                >
                  Close Module
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
