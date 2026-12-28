import React from 'react';
import { motion } from 'motion/react';
import { HACKATHONS_DATA } from '../data/portfolioData';
import { ChapterHeader } from './ChapterHeader';
import { Tilt3DCard } from './Tilt3DCard';

export const Hackathons: React.FC = () => {
  return (
    <section
      id="hackathons"
      className="relative min-h-[90vh] flex flex-col justify-center py-28 md:py-36 px-4 sm:px-8 md:px-14 max-w-[1180px] mx-auto"
    >
      <ChapterHeader
        numeral="05"
        eyebrow="The Duelling Arena"
        title="Competitions & Hackathons"
        subtitle="Arcane vaulted arches frame the Duelling Arena — rapid prototypes and inter-university challenges forged under pressure."
        align="center"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-7 md:gap-9">
        {HACKATHONS_DATA.map((hackathon, idx) => (
          <motion.div
            key={hackathon.id}
            initial={{ opacity: 0, y: 42, rotateX: 16 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.78,
              delay: idx * 0.14,
              ease: [0.16, 1, 0.3, 1]
            }}
            style={{ perspective: 1000 }}
          >
            <Tilt3DCard
              intensity={9}
              className="manor-plate p-8 sm:p-10 group"
            >
              <div className="flex flex-col items-center text-center h-full">
                <div className="relative mb-6 w-16 h-16 flex items-center justify-center">
                  <span
                    className="absolute inset-0 rotate-45 border group-hover:rotate-[135deg] transition-all duration-700"
                    style={{ borderColor: 'var(--city-accent)' }}
                  />
                  <span className="material-symbols-outlined text-[var(--city-accent)] text-2xl relative z-10">
                    workspace_premium
                  </span>
                </div>

                <span className="font-mono-code text-[10px] tracking-[0.2em] uppercase text-white/55">
                  {hackathon.date}
                </span>

                <h3 className="font-engraved text-2xl sm:text-3xl tracking-[0.12em] text-white group-hover:text-[var(--city-accent)] transition-colors mt-3">
                  {hackathon.title}
                </h3>

                <p className="font-display italic text-lg text-[var(--city-accent)] mt-1.5">
                  {hackathon.event}
                </p>

                <p className="font-mono-code text-[9.5px] tracking-[0.22em] uppercase text-white/55 mt-2">
                  {hackathon.organizer}
                </p>

                <div className="w-12 h-px bg-[var(--city-accent)]/60 my-5" />

                <p className="text-sm leading-relaxed text-white/75 max-w-md">
                  {hackathon.description}
                </p>
              </div>
            </Tilt3DCard>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
