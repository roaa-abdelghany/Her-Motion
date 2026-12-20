import { useEffect, useState } from 'react';

/**
 * Returns a delayed copy of a fast-changing value (for example, a search box).
 * The timer restarts every time the value changes, so the returned value only
 * updates after the user stops changing it for `delay` milliseconds.
 *
 * @param {*} value - The value to delay.
 * @param {number} [delay=300] - Delay in milliseconds.
 * @returns {*} The debounced value.
 *
 * @example
 * const [search, setSearch] = useState('');
 * const debouncedSearch = useDebounce(search, 300);
 * // debouncedSearch only changes 300 ms after typing stops.
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [value, delay]);

  return debouncedValue;
}
