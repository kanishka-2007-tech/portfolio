import React from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { CITY_DISTRICTS } from '../data/rooms';

interface RoomProgressRailProps {
  activeSection: string;
  onSelectRoom: (roomId: string) => void;
}

export const RoomProgressRail: React.FC<RoomProgressRailProps> = ({
  activeSection,
  onSelectRoom
}) => {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001
  });

  return (
    <aside
      aria-label="Hogwarts corridor navigation"
      className="hidden xl:flex fixed right-6 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-4"
    >
      <span className="font-mono-code text-[9px] tracking-[0.28em] text-white/55 uppercase [writing-mode:vertical-rl] rotate-180">
        Corridor
      </span>

      <div className="relative flex flex-col items-center justify-between h-60 py-1">
        {/* Track */}
        <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-px bg-white/15" />

        {/* Scroll-linked city accent line */}
        <motion.div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[2px] origin-top"
          style={{
            scaleY: smoothProgress,
            height: '100%',
            background: 'var(--city-accent)',
            boxShadow: '0 0 12px var(--city-accent)'
          }}
        />

        {CITY_DISTRICTS.map((district) => {
          const isActive = activeSection === district.id;
          return (
            <button
              key={district.id}
              type="button"
              onClick={() => onSelectRoom(district.id)}
              aria-label={`Fly to ${district.name}`}
              className="group relative z-10 flex items-center justify-center w-6 h-6 cursor-pointer"
            >
              <span
                className={`pointer-events-none absolute right-8 whitespace-nowrap px-2.5 py-1 text-[9px] font-mono-code tracking-[0.18em] uppercase border backdrop-blur-md transition-all duration-300 ${
                  isActive
                    ? 'opacity-100 translate-x-0 bg-[#080d18]/90 text-[var(--city-accent)]'
                    : 'opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 bg-[#080d18]/85 text-white/90 border-white/20'
                }`}
                style={isActive ? { borderColor: 'var(--city-accent)' } : undefined}
              >
                {district.numeral} · {district.shortName}
              </span>

              <span
                className={`block rotate-45 transition-all duration-300 border ${
                  isActive
                    ? 'w-2.5 h-2.5 scale-110'
                    : 'w-2 h-2 bg-[#070b14] border-white/40 group-hover:border-[var(--city-accent)] group-hover:scale-125'
                }`}
                style={
                  isActive
                    ? {
                        backgroundColor: 'var(--city-accent)',
                        borderColor: 'var(--city-accent)',
                        boxShadow: '0 0 12px var(--city-accent)'
                      }
                    : undefined
                }
              />
            </button>
          );
        })}
      </div>
    </aside>
  );
};
