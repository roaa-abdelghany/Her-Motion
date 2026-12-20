import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const frontendDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(frontendDir, '..');
const nodeModules = path.join(frontendDir, 'node_modules');

// Turns a Windows path into the forward-slash form Vite uses for module ids.
function packagePath(name) {
  return path.join(nodeModules, name).replace(/\\/g, '/');
}

// The test files live in <repo>/tests, outside frontend/. Node and Vite would
// look for bare packages (react, react-dom, @testing-library/...) in
// <repo>/node_modules, which does not exist. These aliases point those imports
// to frontend/node_modules so `npm test` works from frontend/ without moving the
// tests. Files inside frontend/src resolve packages normally.
export default defineConfig({
  plugins: [react()],
  root: frontendDir,
  server: {
    fs: {
      // Tests and setup live one level above frontend/, so allow Vite to read them.
      allow: [repoRoot],
    },
  },
  resolve: {
    alias: [
      { find: /^react($|\/)/, replacement: `${packagePath('react')}$1` },
      { find: /^react-dom($|\/)/, replacement: `${packagePath('react-dom')}$1` },
      {
        find: /^react-router-dom($|\/)/,
        replacement: `${packagePath('react-router-dom')}$1`,
      },
      {
        find: /^@testing-library\/(.+)$/,
        replacement: `${packagePath('@testing-library')}/$1`,
      },
    ],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    dir: repoRoot,
    include: ['tests/**/*.test.{js,jsx}'],
    setupFiles: [path.join(repoRoot, 'tests', 'setup.js')],
    css: false,
  },
});
