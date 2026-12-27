import React, { useEffect, useState } from 'react';

export type ThemeName = 'moonlit' | 'candlelight' | 'parchment';

const THEME_STORAGE_KEY = 'portfolio.manor.theme';

const THEMES: Array<{ id: ThemeName; label: string }> = [
  { id: 'moonlit', label: 'Moonlit' },
  { id: 'candlelight', label: 'Candlelight' },
  { id: 'parchment', label: 'Parchment' }
];

export const ThemeSelector: React.FC = () => {
  const [theme, setTheme] = useState<ThemeName>(() => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY) as ThemeName | null;
    return THEMES.some((item) => item.id === stored) ? stored! : 'moonlit';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const cycleTheme = () => {
    const idx = THEMES.findIndex((t) => t.id === theme);
    const next = THEMES[(idx + 1) % THEMES.length];
    setTheme(next.id);
  };

  const iconName = theme === 'moonlit' ? 'bedtime' : theme === 'candlelight' ? 'local_fire_department' : 'wb_sunny';
  const currentLabel = THEMES.find((t) => t.id === theme)?.label ?? 'Moonlit';

  return (
    <button
      type="button"
      onClick={cycleTheme}
      title={`Atmosphere: ${currentLabel} (click to switch)`}
      aria-label={`Atmosphere: ${currentLabel}. Click to cycle lighting mode.`}
      className="h-9 px-2.5 border border-[var(--manor-border)] hover:border-[var(--manor-brass)] text-[var(--manor-brass-bright)] bg-transparent transition-colors flex items-center gap-1.5 cursor-pointer"
    >
      <span className="material-symbols-outlined text-[15px]">{iconName}</span>
      <span className="hidden xl:inline font-engraved text-[9px] tracking-[0.2em] uppercase text-[var(--manor-muted)]">
        {currentLabel}
      </span>
    </button>
  );
};
