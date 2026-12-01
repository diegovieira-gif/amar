'use client';

import React, { createContext, useContext, useSyncExternalStore } from 'react';

export type Theme = 'dark' | 'light' | 'pink';

type ThemeContextType = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  cycleTheme: () => void;
};

const THEMES: Theme[] = ['dark', 'light', 'pink'];
export const DEFAULT_THEME: Theme = 'pink';
export const THEME_STORAGE_KEY = 'amar_theme';
const THEME_EVENT = 'amar-theme-change';

// Script executado no <head> antes da primeira pintura: aplica o tema salvo e evita o "flash" de cor.
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(['dark','light','pink'].indexOf(t)<0)t='${DEFAULT_THEME}';var d=document.documentElement;d.setAttribute('data-theme',t);d.style.colorScheme=t==='light'?'light':'dark';}catch(e){}})();`;

function isTheme(value: unknown): value is Theme {
  return typeof value === 'string' && (THEMES as string[]).includes(value);
}

function readTheme(): Theme {
  const attr = document.documentElement.getAttribute('data-theme');
  return isTheme(attr) ? attr : DEFAULT_THEME;
}

function subscribe(callback: () => void) {
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.colorScheme = theme === 'light' ? 'light' : 'dark';
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // armazenamento indisponível (modo privado): o tema vale só nesta visita
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // O tema mora no atributo data-theme do <html> (definido pelo THEME_INIT_SCRIPT);
  // no servidor usamos o padrão.
  const theme = useSyncExternalStore(subscribe, readTheme, () => DEFAULT_THEME);

  const setTheme = (newTheme: Theme) => {
    if (isTheme(newTheme)) applyTheme(newTheme);
  };

  const cycleTheme = () => {
    setTheme(THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]);
  };

  return <ThemeContext.Provider value={{ theme, setTheme, cycleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme precisa estar dentro de <ThemeProvider>.');
  }
  return context;
}
