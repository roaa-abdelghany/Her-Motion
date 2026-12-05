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
