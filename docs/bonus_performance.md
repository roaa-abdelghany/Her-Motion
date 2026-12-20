# Bonus Track 1 — Performance and Code Splitting

This file records the bundle sizes before and after the Track 1 changes, where each
technique lives, and how to capture the DevTools Profiler and Lighthouse screenshots.
All numbers come from `npm run build` in `frontend/` on the same machine.

## Before

Build output before any bonus-track change (`vite v5.4.21`, 677 modules transformed):

| File | Raw size | Gzip size |
| --- | --- | --- |
| `dist/index.html` | 1.12 kB | 0.61 kB |
| `dist/assets/index-BvwMEdok.css` | 29.75 kB | 6.00 kB |
| `dist/assets/index-CznJovVe.js` | 700.20 kB | 194.51 kB |

Vite warned that the single JavaScript chunk was larger than 500 kB after minification.
Every page, `recharts`, and all dependencies were bundled into one JavaScript file.

## After

Build output after the Track 1 changes (`vite v5.4.21`, 679 modules transformed).
These numbers were measured at the end of Track 1; later bonus tracks (theme toggle, quick
search, drag-and-drop, tests) add a few kB to the app shell, so a fresh build after all
tracks shows slightly different hashes and sizes. The split between the shell, the page
chunks, and the `charts` chunk stays the same.

| File | Raw size | Gzip size | Loaded when |
| --- | --- | --- | --- |
| `dist/index.html` | 1.20 kB | 0.64 kB | always |
| `dist/assets/index-CY4rbvui.css` | 29.81 kB | 6.02 kB | always |
| `dist/assets/index-BMK9aKDO.js` | 44.52 kB | 15.66 kB | app shell (React, Router, Layout, Navbar, Footer, contexts) |
| `dist/assets/charts-FhAEmM3V.js` | 555.35 kB | 157.05 kB | only with Dashboard (lazy) |
| `dist/assets/Dashboard-C_xsRrKA.js` | 10.90 kB | 3.56 kB | `/dashboard` |
| `dist/assets/Home-Dsxl0HXa.js` | 14.81 kB | 3.52 kB | `/` |
| `dist/assets/Exercises-BTtK2AUZ.js` | 8.13 kB | 2.99 kB | `/exercises` |
| `dist/assets/ExerciseDetails-BcSh-Ul3.js` | 8.77 kB | 2.61 kB | `/exercises/:id` |
| `dist/assets/Routines-C2MdNufW.js` | 9.15 kB | 3.19 kB | `/routines` |
| `dist/assets/RoutineForm-Cl-JwfIp.js` | 9.37 kB | 3.19 kB | `/routines/new`, `/routines/:id/edit` |
| `dist/assets/WorkoutLog-B61iwT4k.js` | 10.10 kB | 3.40 kB | `/routines/:id/workout` |
| `dist/assets/Settings-7VWEMzC3.js` | 16.07 kB | 4.70 kB | `/settings` |
| `dist/assets/Profile-BHEWf_L4.js` | 1.80 kB | 0.82 kB | `/profile` |
| `dist/assets/Login-BskgajAj.js` | 3.31 kB | 1.57 kB | `/login` |
| `dist/assets/Register-DmNgYKt5.js` | 3.68 kB | 1.63 kB | `/register` |
| `dist/assets/NotFound-DD42c7dj.js` | 1.33 kB | 0.60 kB | unknown routes |
| shared small chunks (`Button`, `InputField`, `SelectField`, `Modal`, `ExerciseCard`, `AddToRoutineModal`, `PageHeader`, `EmptyState`, `stats`, `useData`, `validation`) | 0.18–2.40 kB | 0.16–1.14 kB | as needed by pages |

Result: the first visit used to download one 700.20 kB (194.51 kB gzip) JavaScript file.
Now the app shell is 44.52 kB (15.66 kB gzip) and each page downloads only its own small
chunk. The large `charts` chunk (555.35 kB, 157.05 kB gzip) is only requested when the
user opens the lazy-loaded Dashboard, so Home, Exercises, Login, and Register never
download Recharts. Vite still prints the >500 kB warning for `charts`, which is expected
because Recharts itself is a large library kept in one dedicated chunk.

## What changed and where

* **Route-based code splitting (`React.lazy` + `<Suspense>`)**
  * `frontend/src/App.jsx` — every page is created with `lazy(() => import('./pages/...'))`
    instead of a normal static import. `Layout`, `Navbar`, `Footer`, `ProtectedRoute`, and
    the contexts stay eager.
  * `frontend/src/components/Layout.jsx` — wraps `<Outlet />` in `<Suspense fallback={<PageLoader />}>`
    so the navbar and footer stay visible while a page chunk loads.
  * `frontend/src/components/PageLoader.jsx` — new custom fallback built from the existing
    `Spinner` with the accessible label "Loading page, please wait…" (rendered by `Spinner`
    as `role="status"` + `sr-only` text) and a visible "Loading…" hint.
* **Recharts split into its own chunk**
  * `frontend/vite.config.js` — `build.rollupOptions.output.manualChunks` puts `recharts`,
    `victory-vendor`, `react-smooth`, `recharts-scale`, and `d3-*` into a `charts` chunk.
  * `frontend/src/App.jsx` — Dashboard itself is lazy, so the `charts` chunk is only
    requested when `/dashboard` is opened.
* **`useMemo` for expensive filtering, sorting, and chart aggregation**
  * `frontend/src/pages/Exercises.jsx` — memoizes filter option lists, filtered exercises,
    sorted exercises, and pagination maths.
  * `frontend/src/pages/Routines.jsx` — memoizes the last-used lookup per routine,
    filtered routines, and sorted routines.
  * `frontend/src/pages/Dashboard.jsx` — memoizes all chart data and summary numbers
    (`getWeekData`, `getMuscleGroupData`, `getLatestWorkout`, `getActiveStreak`,
    `getTotalCalories`, `getWeeklyMinutes`, `getWeeklyWorkoutCount`).
  * `frontend/src/pages/ExerciseDetails.jsx` — memoizes related exercises.
  * `frontend/src/pages/Home.jsx` — memoizes the featured routine and preview cards.
* **`useCallback` for handlers passed to child components**
  * `Exercises.jsx` — `handleAddExercise`, `closeAddModal`, `resetFilters`.
  * `Routines.jsx` — `handleToggleFavorite`, `closeDeleteModal`, `confirmDelete`, `resetFilters`.
  * `ExerciseDetails.jsx` — `handleAddExercise`, `closeAddModal`.
* **`React.memo` on repeated cards**
  * `frontend/src/components/ExerciseCard.jsx` — memoized (used in `.map()` on Exercises,
    ExerciseDetails, and Home).
  * `frontend/src/components/RoutineCard.jsx` — memoized (used in `.map()` on Routines).
  * `frontend/src/components/StatCard.jsx` — memoized (used in `.map()` on Dashboard).

Note: memoizing a card only helps if its props are stable, which is why the callbacks
above use `useCallback` and the derived arrays use `useMemo`.

## How to take the React DevTools Profiler / Lighthouse screenshots

These screenshots were **not** taken by the assistant (they need a real browser session).
Steps for the team:

### React DevTools Profiler

1. Start both servers: in `frontend/`, run `npm run api` in one terminal and `npm run dev` in another.
2. Open `http://localhost:5173` in Chrome with the **React Developer Tools** extension installed.
3. Open DevTools (F12) → **Components** / **Profiler** tab.
4. In the Profiler tab, click the blue **Record** button.
5. While recording: type in the Exercises search box, open and close the "Add to routine"
   modal, go to Routines and toggle a favorite, then open Dashboard.
6. Click **Stop**. Screenshot the flame chart and the ranked chart (this shows the
   commit list and component render durations, including `ExerciseCard`, `RoutineCard`,
   and `StatCard`).
7. Save the screenshot as `docs/screenshots/profiler.png` (create the folder).

### Lighthouse

1. Keep both servers running and open `http://localhost:5173` in a Chrome **Incognito** window.
2. Open DevTools → **Lighthouse** tab.
3. Choose **Mobile**, tick Performance, Accessibility, and Best Practices, then click
   **Analyze page load**. Run it on `/` (Home). Optionally repeat on `/exercises`.
4. Screenshot the Lighthouse report (scores and Core Web Vitals) and save it as
   `docs/screenshots/lighthouse-home.png`.
5. Remember that Lighthouse scores vary by machine and network; the numbers in this file
   are bundle sizes only, not Lighthouse scores.

### Final PDF

Combine this file, the Before/After tables, and the screenshots above into
`docs/bonus_performance.pdf` (for example with any Markdown-to-PDF or print-to-PDF tool).
