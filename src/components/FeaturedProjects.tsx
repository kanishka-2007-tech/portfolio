import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { PROJECTS_DATA } from '../data/portfolioData';
import { Project } from '../types';
import { ChapterHeader } from './ChapterHeader';

interface FeaturedProjectsProps {
  onSelectProject: (project: Project) => void;
  onViewAllProjects?: () => void;
}

interface GalleryPlateProps {
  project: Project;
  index: number;
  onSelect: (project: Project) => void;
}

const GalleryPlate: React.FC<GalleryPlateProps> = ({ project, index, onSelect }) => {
  const plateRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: plateRef,
    offset: ['start end', 'end start']
  });

  // 3D depth parallax & tilt as the camera flies past each Neo Gallery monolith
  const mediaY = useTransform(scrollYProgress, [0, 1], [-30, 30]);
  const mediaScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.1, 1.0, 1.07]);
  const cardRotateY = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [index % 2 === 0 ? -7 : 7, 0, index % 2 === 0 ? 5 : -5]
  );

  const reversed = index % 2 === 1;
  const repoUrl = project.githubUrl;

  const cardContent = (
    <>
      {/* Framed Media / Manuscript */}
      <div
        className={`relative lg:col-span-7 min-h-[260px] sm:min-h-[340px] lg:min-h-[385px] overflow-hidden border-b lg:border-b-0 border-white/10 ${
          reversed ? 'lg:order-2 lg:border-l' : 'lg:border-r'
        } bg-[#060912]/80`}
      >
        <motion.div
          style={{ y: mediaY, scale: mediaScale }}
          className="absolute inset-0 w-full h-full flex items-center justify-center"
        >
          {project.isCodeSnippet ? (
            <div
              className="w-full h-full p-7 sm:p-10 flex flex-col justify-center"
              style={{
                background:
                  'radial-gradient(ellipse at 20% 20%, color-mix(in srgb, var(--city-accent) 16%, transparent), transparent 65%)'
              }}
            >
              <div className="border border-white/15 bg-[#070b16]/85 p-5 sm:p-7 backdrop-blur-md shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                  <span className="font-mono-code text-[9.5px] tracking-[0.24em] uppercase text-[var(--city-accent)]">
                    Display Slab // 0{index + 1}
                  </span>
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: 'var(--city-accent)' }}
                  />
                </div>
                <pre className="font-mono-code text-xs sm:text-[13px] leading-relaxed text-white/85 whitespace-pre-wrap">
                  <code>{project.codeSnippet}</code>
                </pre>
              </div>
            </div>
          ) : (
            <img
              src={project.image}
              alt={project.title}
              loading="lazy"
              className="w-full h-full object-cover object-left-top opacity-92 group-hover:opacity-100 transition-opacity duration-500"
            />
          )}
        </motion.div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,9,18,0.22) 0%, transparent 40%, rgba(6,9,18,0.58) 100%)'
          }}
        />

        <div
          className="absolute top-4 left-4 bg-[#070b16]/80 backdrop-blur-md border px-3 py-1 font-mono-code text-[9px] tracking-[0.24em] uppercase text-[var(--city-accent)]"
          style={{ borderColor: 'var(--manor-border)' }}
        >
          Plate 0{index + 1} · {project.category}
        </div>
      </div>

      {/* Info Panel */}
      <div
        className={`lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between ${
          reversed ? 'lg:order-1' : ''
        }`}
      >
        <div>
          <p className="font-mono-code text-[9.5px] tracking-[0.24em] uppercase text-[var(--city-accent)] mb-3">
            Exhibited Work
          </p>
          <h3 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-medium text-white group-hover:text-[var(--city-accent)] transition-colors leading-[1.06]">
            {project.title}
          </h3>
          <p className="font-display italic text-lg text-white/75 mt-2">
            {project.subtitle}
          </p>

          <div className="w-12 h-px bg-[var(--city-accent)]/70 my-5" />

          <p className="text-sm leading-relaxed text-white/70">
            {project.description}
          </p>

          <div className="flex flex-wrap gap-2 mt-6">
            {project.tags.map((tag) => (
              <span key={tag} className="manor-tag font-mono-code text-[10px] px-2.5 py-1">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-8 mt-8 border-t border-white/10 flex items-center justify-between">
          <span className="font-mono-code text-[10px] tracking-[0.22em] uppercase text-[var(--city-accent)] flex items-center gap-2 group-hover:gap-3 transition-all">
            <span>{repoUrl ? 'Open GitHub Repo' : 'Inspect Slab'}</span>
            <span className="material-symbols-outlined text-[15px]">
              {repoUrl ? 'arrow_outward' : 'arrow_forward'}
            </span>
          </span>
          <span className="font-display italic text-sm text-white/55">
            {project.linkText}
          </span>
        </div>
      </div>
    </>
  );

  return (
    <div ref={plateRef} style={{ perspective: 1200 }}>
      {repoUrl ? (
        <motion.a
          href={repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${project.title} on GitHub`}
          initial={{ opacity: 0, y: 54, rotateX: 12 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          exit={{ opacity: 0, y: 24 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          style={{ rotateY: cardRotateY, transformStyle: 'preserve-3d' }}
          className="manor-plate grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden cursor-pointer group no-underline"
        >
          {cardContent}
        </motion.a>
      ) : (
        <motion.article
          initial={{ opacity: 0, y: 54, rotateX: 12 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          exit={{ opacity: 0, y: 24 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          style={{ rotateY: cardRotateY, transformStyle: 'preserve-3d' }}
          onClick={() => onSelect(project)}
          className="manor-plate grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden cursor-pointer group"
        >
          {cardContent}
        </motion.article>
      )}
    </div>
  );
};

export const FeaturedProjects: React.FC<FeaturedProjectsProps> = ({ onSelectProject }) => {
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const categories = ['All', 'Full Stack', 'APIs & Systems', 'Mobile & FinTech'];

  const filteredProjects =
    filterCategory === 'All'
      ? PROJECTS_DATA
      : PROJECTS_DATA.filter((p) => p.category === filterCategory);

  return (
    <section
      id="work"
      className="relative min-h-[100vh] py-28 md:py-36 px-4 sm:px-8 md:px-14 max-w-[1280px] mx-auto"
    >
      <ChapterHeader
        numeral="03"
        eyebrow="Neo Gallery Quarter"
        title="Selected Works & Slabs"
        subtitle="Passing beneath the skybridges of the violet Neo Gallery, each glass project monolith rotates with your scroll."
      />

      <div className="flex flex-wrap gap-x-6 gap-y-3 mb-12 border-b border-white/15 pb-3">
        {categories.map((cat) => {
          const isActive = filterCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`relative pb-2.5 font-mono-code text-[10.5px] tracking-[0.18em] uppercase transition-colors cursor-pointer ${
                isActive ? 'text-[var(--city-accent)]' : 'text-white/60 hover:text-white'
              }`}
            >
              {cat}
              {isActive && (
                <motion.span
                  layoutId="gallery-active-tab"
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

      <div className="space-y-14 md:space-y-20">
        <AnimatePresence mode="popLayout">
          {filteredProjects.length > 0 ? (
            filteredProjects.map((project, idx) => (
              <GalleryPlate
                key={project.id}
                project={project}
                index={idx}
                onSelect={onSelectProject}
              />
            ))
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="manor-plate p-12 text-center"
            >
              <p className="font-display italic text-2xl text-white/65">
                This gallery alcove awaits its next commission.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
