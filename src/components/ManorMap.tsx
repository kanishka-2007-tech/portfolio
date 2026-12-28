import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CITY_DISTRICTS } from '../data/rooms';

interface ManorMapProps {
  isOpen: boolean;
  activeSection: string;
  onClose: () => void;
  onSelectRoom: (roomId: string) => void;
}

export const ManorMap: React.FC<ManorMapProps> = ({
  isOpen,
  activeSection,
  onClose,
  onSelectRoom
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/78 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 22, rotateX: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="manor-plate relative w-full max-w-3xl p-6 sm:p-9 overflow-hidden"
          >
            {/* Header */}
            <div className="relative flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="font-mono-code text-[10px] tracking-[0.28em] uppercase text-[var(--city-accent)]">
                  The Marauder’s Floor Plan · 6 Enchanted Halls
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
                  Jump to Any <span className="italic text-[var(--city-accent)]">Hall</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close transit map"
                className="p-2 text-white/70 hover:text-[var(--city-accent)] border border-white/15 hover:border-[var(--city-accent)] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl block">close</span>
              </button>
            </div>

            {/* Interactive SVG City Transit Network */}
            <div className="relative w-full overflow-x-auto bg-[#060912]/70 border border-white/10 p-3">
              <svg
                viewBox="0 0 655 445"
                className="w-full h-auto max-h-[56vh]"
                role="img"
                aria-label="Interactive map of the 6 Hogwarts corridor halls"
              >
                <defs>
                  <pattern id="cityMapGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                    <path d="M 32 0 L 0 0 0 32" fill="none" stroke="white" strokeOpacity="0.06" strokeWidth="0.7" />
                  </pattern>
                </defs>
                <rect x="0" y="0" width="655" height="445" fill="url(#cityMapGrid)" />

                {/* Transit lines connecting every city */}
                <g stroke="var(--city-accent)" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="6 6" fill="none">
                  <path d="M 104 196 L 104 142 L 186 142" />
                  <path d="M 308 142 L 395 142 L 395 196" />
                  <path d="M 395 196 L 430 142 L 482 142" />
                  <path d="M 543 188 L 543 296" />
                  <path d="M 482 360 L 394 360" />
                </g>

                {CITY_DISTRICTS.map((d) => {
                  const isActive = activeSection === d.id;
                  return (
                    <g
                      key={d.id}
                      onClick={() => {
                        onSelectRoom(d.id);
                        onClose();
                      }}
                      className="cursor-pointer group"
                    >
                      <rect
                        x={d.mapX}
                        y={d.mapY}
                        width={d.mapW}
                        height={d.mapH}
                        fill={isActive ? `${d.accentHex}26` : 'rgba(12, 18, 32, 0.85)'}
                        stroke={isActive ? d.accentHex : 'rgba(255,255,255,0.22)'}
                        strokeWidth={isActive ? 2.2 : 1.2}
                        className="transition-all duration-300 group-hover:stroke-white"
                      />
                      {/* Accent top bar */}
                      <rect
                        x={d.mapX}
                        y={d.mapY}
                        width={d.mapW}
                        height={4}
                        fill={d.accentHex}
                        opacity={isActive ? 1 : 0.65}
                      />
                      <text
                        x={d.mapX + d.mapW / 2}
                        y={d.mapY + 26}
                        textAnchor="middle"
                        fontSize="9"
                        fontFamily="JetBrains Mono, monospace"
                        letterSpacing="1.6"
                        fill={d.accentHex}
                      >
                        {d.numeral} · {d.code}
                      </text>
                      <text
                        x={d.mapX + d.mapW / 2}
                        y={d.mapY + 50}
                        textAnchor="middle"
                        fontSize="14.5"
                        fontWeight="600"
                        fontFamily="Cormorant Garamond, serif"
                        fill="#ffffff"
                      >
                        {d.shortName}
                      </text>
                      <text
                        x={d.mapX + d.mapW / 2}
                        y={d.mapY + 70}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontFamily="JetBrains Mono, monospace"
                        fill="rgba(255,255,255,0.58)"
                      >
                        Z: {d.z}m
                      </text>

                      {isActive && (
                        <circle
                          cx={d.mapX + d.mapW - 12}
                          cy={d.mapY + 18}
                          r="4"
                          fill={d.accentHex}
                        />
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-white/65">
              <span className="flex items-center gap-2 font-mono-code text-[10px] tracking-[0.18em] uppercase">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--city-accent)]" />
                Current Corridor Position
              </span>
              <span className="font-display italic text-base">
                Click any hall to travel straight through the arches.
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
