import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CITY_DISTRICTS } from '../data/rooms';

interface DistrictBannerProps {
  activeSection: string;
}

export const DistrictBanner: React.FC<DistrictBannerProps> = ({ activeSection }) => {
  const [visible, setVisible] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  const district = CITY_DISTRICTS.find((d) => d.id === activeSection) ?? CITY_DISTRICTS[0];

  useEffect(() => {
    if (!hasMounted) {
      setHasMounted(true);
      return;
    }

    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 2100);
    return () => window.clearTimeout(timer);
  }, [activeSection]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={district.id}
          initial={{ opacity: 0, y: 26, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.97 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed bottom-7 left-1/2 -translate-x-1/2 z-40"
        >
          <div
            className="px-5 py-2.5 backdrop-blur-xl border flex items-center gap-4 shadow-2xl"
            style={{
              background: 'rgba(8, 12, 22, 0.72)',
              borderColor: 'var(--city-accent)',
              boxShadow: '0 14px 40px -12px rgba(0,0,0,0.75), 0 0 28px -10px var(--city-accent)'
            }}
          >
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: 'var(--city-accent)' }}
            />
            <div className="flex flex-col leading-tight">
              <span className="font-mono-code text-[9px] tracking-[0.26em] uppercase text-[var(--city-accent)]">
                Entering {district.code} · Corridor {district.numeral}
              </span>
              <span className="font-display text-xl font-semibold text-[#f5f1e8]">
                {district.name}
              </span>
            </div>
            <span className="hidden sm:block h-6 w-px bg-white/15" />
            <span className="hidden sm:block font-mono-code text-[9px] text-white/60 tracking-wider">
              {district.coordinates}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
