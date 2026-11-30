import { useState, useEffect, useCallback } from 'react';

export type PortfolioTheme = 'paper' | 'deep-space';

const THEME_STORAGE_KEY = 'ekindo-theme';

function readStoredTheme(): PortfolioTheme {
  if (typeof window === 'undefined') return 'paper';
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'deep-space' ? 'deep-space' : 'paper';
  } catch {
    return 'paper';
  }
}

export function useTheme() {
  const [theme, setThemeState] = useState<PortfolioTheme>(readStoredTheme);

  useEffect(() => {
    const isDark = theme === 'deep-space';
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage unavailable ignored cleanly
    }
  }, [theme]);

  const setTheme = useCallback((next: PortfolioTheme) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'paper' ? 'deep-space' : 'paper'));
  }, []);

  return { theme, setTheme, toggleTheme };
}
