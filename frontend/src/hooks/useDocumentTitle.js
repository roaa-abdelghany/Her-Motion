import { useEffect } from 'react';

/**
 * Sets the browser tab title for the current page.
 * The app name is added at the end so every tab title is unique.
 *
 * @param {string} title - The page name, for example "Exercises".
 * @returns {void}
 *
 * @example
 * function Exercises() {
 *   useDocumentTitle('Exercises');
 *   return <h1>Exercises</h1>;
 * }
 */
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Her Motion` : 'Her Motion';
  }, [title]);
}
