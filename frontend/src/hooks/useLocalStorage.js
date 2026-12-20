import { useEffect, useState } from 'react';

function matchesStoredType(initialValue, parsedValue) {
  if (Array.isArray(initialValue)) {
    return Array.isArray(parsedValue);
  }

  if (initialValue === null) {
    return parsedValue === null || typeof parsedValue === 'object';
  }

  if (typeof initialValue === 'object') {
    return parsedValue !== null && typeof parsedValue === 'object' && !Array.isArray(parsedValue);
  }

  return typeof parsedValue === typeof initialValue;
}

function readStoredValue(key, initialValue) {
  try {
    const storedValue = window.localStorage.getItem(key);
    if (storedValue === null) {
      return initialValue;
    }

    const parsedValue = JSON.parse(storedValue);
    return matchesStoredType(initialValue, parsedValue) ? parsedValue : initialValue;
  } catch (error) {
    return initialValue;
  }
}

/**
 * Works like `useState`, but also reads and writes the value in `localStorage`.
 * Invalid JSON, a wrong stored type, or blocked storage falls back safely to `initialValue`.
 *
 * @param {string} key - The `localStorage` key.
 * @param {*} initialValue - The value to use when nothing valid is stored.
 * @returns {[*, Function]} A state value and its setter (same as `useState`).
 *
 * @example
 * const [theme, setTheme] = useLocalStorage('her-motion-theme', 'light');
 * // The value survives a page refresh; setTheme('dark') saves it.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => readStoredValue(key, initialValue));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      // If storage is full or blocked, the app keeps working in memory.
    }
  }, [key, value]);

  return [value, setValue];
}
