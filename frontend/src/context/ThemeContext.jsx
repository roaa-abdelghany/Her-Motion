import { createContext, useEffect, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

export const ThemeContext = createContext(null);

// Owns the light/dark theme for the whole app and saves it in localStorage.
export function ThemeProvider({ children }) {
  const [storedTheme, setStoredTheme] = useLocalStorage('her-motion-theme', 'light');
  const theme = storedTheme === 'dark' ? 'dark' : 'light';

  // Dark mode is a class on the <html> element, so every page follows it.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      setTheme: (nextTheme) => setStoredTheme(nextTheme === 'dark' ? 'dark' : 'light'),
      toggleTheme: () =>
        setStoredTheme((current) => (current === 'dark' ? 'light' : 'dark')),
    }),
    [theme, setStoredTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
