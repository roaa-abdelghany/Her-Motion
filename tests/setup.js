import '@testing-library/jest-dom/vitest';

// localStorage is shared by every test in a file, so remove it after each test.
afterEach(() => {
  window.localStorage.clear();
});
