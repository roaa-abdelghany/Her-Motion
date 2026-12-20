# Bonus Track 4 — Automated Testing and CI/CD

This file lists the exact test commands and a template for the terminal-log evidence.
All tests live in the root `tests/` folder and run from `frontend/`.

## Test stack

* **Vitest** (`vitest@3.x`) — test runner, configured in `frontend/vitest.config.js`
* **jsdom** — simulated browser environment
* **React Testing Library** (`@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`) — renders components and simulates user actions
* Test files: `tests/*.test.{js,jsx}` (5 files, 25 tests)
* Setup file: `tests/setup.js`

`frontend/vitest.config.js` keeps the tests outside `frontend/`. It sets `test.dir` to the repository root, allows Vite to read the root `tests/` folder, and aliases bare package names (`react`, `react-dom`, `react-router-dom`, `@testing-library/*`) to `frontend/node_modules` so imports inside `tests/` resolve.

## Commands

Run these from the `frontend/` folder:

```bash
cd frontend
npm install        # only needed the first time (or after package.json changes)
npm test           # runs every test once: vitest run
npm run test:watch # watch mode while developing: vitest
```

Useful single-run variants:

```bash
npx vitest run ../tests/api.test.js                 # one test file
npx vitest run ../tests/useDebounce.test.jsx        # one test file
npx vitest run --reporter=verbose                   # one line per test
```

Expected last lines of `npm test`:

```text
 Test Files  5 passed (5)
      Tests  25 passed (25)
```

The React Router v6 future-flag warnings printed on stderr are informational and do not fail the tests.

## What each test file covers

| File | Requirement covered |
| --- | --- |
| `tests/login-validation.test.jsx` | Form validation: required fields, invalid email, short password, typing clears errors, successful submit, failed login |
| `tests/exercises-states.test.jsx` | Conditional rendering: loading skeleton, error box + retry, empty state, loaded cards + quick-add modal |
| `tests/add-to-routine-modal.test.jsx` | User interactions: open/close modal (Cancel, Escape, Close), typing, selecting, submitting, validation errors, empty routines state |
| `tests/api.test.js` | Mocked `fetch`: success, HTTP error status, network error, 204 response, failed login |
| `tests/useDebounce.test.jsx` | Custom hook `useDebounce` with fake timers: delay, timer reset, custom delay, cleanup on unmount |

## Evidence template for the report

Replace the placeholders and paste the real output. To save the terminal output to a file in PowerShell:

```powershell
cd frontend
npm test 2>&1 | Tee-Object -FilePath ..\docs\test-output.txt
```

Template:

```text
Date: <YYYY-MM-DD>
Machine / OS: <Windows 11 / etc.>
Node version (node -v): <v20.x.x or v24.x.x>
npm version (npm -v): <x.x.x>

Command: cd frontend && npm test
Exit code: <0>

--- terminal output (start) ---
> her-motion@1.0.0 test
> vitest run

 RUN  v3.2.7 D:/UID Project/Her-Motion/frontend

 ✓ ../tests/exercises-states.test.jsx (4 tests)
 ✓ ../tests/add-to-routine-modal.test.jsx (5 tests)
 ✓ ../tests/login-validation.test.jsx (5 tests)
 ✓ ../tests/api.test.js (6 tests)
 ✓ ../tests/useDebounce.test.jsx (5 tests)

 Test Files  5 passed (5)
      Tests  25 passed (25)
   Start at  <time>
   Duration  <time>

--- terminal output (end) ---

Command: cd frontend && npm run build
Exit code: <0>

--- build output summary (start) ---
vite v5.4.21 building for production...
✓ <N> modules transformed.
dist/index.html                     ...
...
✓ built in <time>
--- build output summary (end) ---

GitHub Actions run (after pushing):
Repository: <owner>/<repo>
Workflow: CI (.github/workflows/ci.yml)
Run URL: <https://github.com/owner/repo/actions/runs/...>
Result: <green check / failed>
```
