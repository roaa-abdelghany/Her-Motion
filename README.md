# Her Motion — Fitness & Workout Planner

## Team

* Marwa Omar Youssef 202401652
* Rana Sherif Mohammed 202401784
* Yasmeen Ayman Ebrahim 202402432
* Roaa Abdelghany Abdo 202400980

## Project Overview

Her Motion is a fitness and workout planning web application for SW302 — User Interface Development.

The current deliverable is **Phase 4: Advanced Frontend Features and Data Integration**. The app is a React single-page application (React 18 + Vite 5 + Tailwind CSS 3.4 + React Router 6 + Recharts). Global state lives in React Context, and data is read from and written to a local mock REST API (`json-server`) through `fetch()`.

## Features

* **Home**: landing sections, routine preview, and featured exercise preview loaded from the API.
* **Exercise library**: search with debounce, muscle group / equipment / difficulty filters, sorting, pagination, empty state, and a quick "Add to routine" modal with sets/reps validation.
* **Exercise details**: image, description, steps, target muscles, safety tips, related exercises, and add-to-routine.
* **Authentication**: login and register through the API with field validation, duplicate email rejection, session persistence, logout, and protected routes that send unauthenticated visitors to `/login` and back to the page they wanted after login.
* **Dashboard** (protected): summary cards, weekly minutes bar chart, muscle-group doughnut chart, latest workout, and history list.
* **Routines** (protected): search, category filter, sorting, favorites filter, create/edit/delete through the API, confirmation modal before delete, and favorite toasts.
* **Routine builder** (protected): create (POST) and edit (PUT) with pre-filled values from the API, per-row validation, and reordering.
* **Workout log** (protected): check off sets, progress bar, rest timer, save workout to history (POST), and export history as CSV or JSON.
* **Settings** (protected): profile, goals, equipment, and notification fields with validation; saved with PATCH; dark mode toggle.
* **Profile** (protected): read-only summary of the saved settings with a link to Settings and a logout button.
* **UX**: skeleton placeholders and spinners while loading, disabled buttons with spinners while submitting, error boxes with a "Try again" button, toast notifications for actions, empty states, and a responsive dark-mode interface that respects `prefers-reduced-motion`.
* **Accessibility**: semantic landmarks, one `h1` per page, linked labels for every input, `aria-label` on icon-only buttons, focus traps and Escape handling for the modal and mobile drawer, keyboard navigation, and visible focus rings.

## Prerequisites

* Node.js and npm
* A modern browser
* A code editor such as Visual Studio Code

## How to Run (both servers)

Run both servers in two separate terminals. `concurrently` is not installed; this project uses two terminals on purpose.

```bash
cd frontend
npm install
```

Terminal 1 — mock API (json-server):

```bash
npm run api
```

This runs `json-server --watch ../backend/db.json --port 3001 --delay 600`. It serves `http://localhost:3001` and writes changes back to `backend/db.json`. Test it in the browser at `http://localhost:3001/routines`.

Terminal 2 — React app (Vite):

```bash
npm run dev
```

Open `http://localhost:5173`.

Notes:

* The API has a 600 ms artificial delay so loading states are visible.
* The app must reach the API. If the API is stopped, data pages show an error box with a "Try again" button, and actions show an error toast.
* The API base URL comes from `VITE_API_URL` (for example in `frontend/.env`), falling back to `http://localhost:3001`.

Other scripts (from `frontend/`):

```bash
npm run build     # production build into frontend/dist
npm run preview   # preview the production build
```

## Demo Login Credentials (demo only)

| Name | Email | Password |
| --- | --- | --- |
| Amelia Morgan | `amelia.morgan@email.com` | `hermotion123` |
| Demo Member | `demo@hermotion.app` | `hermotion123` |

These accounts are **demo only**. Passwords are stored in plain text inside `backend/db.json` so the local mock API can check them. This is not real security and must not be used with real passwords. Registering creates a new user in `backend/db.json`. Password reset is not available.

## Data and Persistence

### Through the mock API (`backend/db.json`)

* `exercises` — read-only exercise library (16 seed items).
* `routines` — read, create, update (PUT), delete.
* `history` — read, create (POST) when a workout is saved.
* `settings` — read and update (PATCH).
* `users` — read for login, duplicate email checks, and create (POST) on register.

`backend/db.json` was built from the existing `backend/data/*.json` files, which are kept. Seed history entries were converted from `daysAgo` to real `date` strings, and settings were seeded from `frontend/src/data/settings.js`.

### In the browser (`localStorage`)

* `her-motion-session` — the logged-in user, stored as `{ id, name, email }` only. Passwords are never stored in the browser.
* `her-motion-favorite-routines` — array of favorite routine IDs.
* `her-motion-theme` — `"light"` or `"dark"`.

`useLocalStorage` handles invalid or unreadable stored JSON by falling back to the default value. `AuthContext` also drops a stored session that is missing `id`, `name`, or `email`.

Login sends email and password to the local mock API as query parameters on `GET /users`; the password is never written to `localStorage` or the session.

## Global State Structure

Providers live in `frontend/src/App.jsx` in this order: `ToastProvider` → `AuthProvider` → `DataProvider` → `Routes`. Pages read state from context instead of props.

### `AuthContext` (`src/context/AuthContext.jsx`)

* State: `session` (`{ id, name, email }` or `null`, persisted in `localStorage`).
* Actions: `login(email, password)`, `register({ name, email, password })` (both call the API), `updateSession(changes)` (used by Settings to sync name and email), `logout()` (clears the session, shows a toast, navigates to `/login`).
* Hooks: `useAuth()`.

### `ToastContext` (`src/context/ToastContext.jsx`)

* State: list of toasts `{ id, message, type }` where `type` is `success`, `error`, or `info`.
* Actions: `showToast(message, type)`, `dismissToast(id)`.
* Renders the `Toast` component (bottom-right, `role="status"` / `aria-live="polite"`, closable, auto-dismiss after about 4 seconds). Timers are cleared on unmount.
* Hooks: `useToast()`.

### `DataContext` (`src/context/DataContext.jsx`)

* State: `exercises`, `routines`, `history`, `settings`, `favoriteRoutineIds`, `theme`, `loading`, `error`.
* On mount it loads exercises, routines, history, and settings together with `Promise.all` (one loading flag and one error message).
* Actions:
  * `reload()` — retry loading.
  * `saveRoutine(routine)` — POST for a new routine, PUT when the routine already exists.
  * `removeRoutine(routineId)` — DELETE on the API and removes it from favorites.
  * `toggleFavorite(routineId)` — updates favorites in `localStorage`.
  * `addExerciseToRoutine(routineId, exerciseId, sets, reps)` — adds or updates an exercise in the routine and PUTs it.
  * `saveWorkout(entry)` — POSTs a history entry and prepends it.
  * `saveSettings(nextSettings)` — PATCHes settings and merges defaults.
  * `setTheme(value)` — updates the theme; a small effect toggles the `dark` class on `<html>`.
* Hooks: `useData()`.

### Other hooks (`src/hooks/`)

* `useLocalStorage` — persistent state with safe JSON parsing.
* `useDebounce` — delays search updates.
* `useFocusTrap` — keeps keyboard focus inside the modal and mobile drawer and handles Escape.
* `useToast`, `useAuth`, `useData` — read the contexts and throw a clear error if used outside their provider.

### `ProtectedRoute` (`src/components/ProtectedRoute.jsx`)

Reads `useAuth()`. When there is no session it redirects to `/login` and stores the original `pathname + search` in `location.state.from`. Login redirects back to that path after a successful login.

## API Layer

`frontend/src/services/api.js` contains all `fetch` calls. Pages and contexts never call `fetch` directly.

* `API_URL` is one constant: `import.meta.env.VITE_API_URL || 'http://localhost:3001'`.
* `request(path, options)` uses `fetch` with async/await and try/catch. It sets the JSON `Content-Type`, turns network failures into `"Cannot reach the server. Check that the API is running."`, checks `response.ok`, and throws an `Error` containing the HTTP status code when the response fails.
* Exports: `getExercises`, `getRoutines`, `createRoutine`, `updateRoutine`, `deleteRoutine`, `getHistory`, `createHistoryEntry`, `getSettings`, `updateSettings`, `loginUser`, `registerUser`.
* `safeUser` removes the password before returning a user from login or register.

## Routes

| Path | Page | Access |
| --- | --- | --- |
| `/` | Home | Public |
| `/exercises` | Exercises | Public |
| `/exercises/:id` | ExerciseDetails | Public |
| `/login` | Login | Public (redirects to `/dashboard` when logged in) |
| `/register` | Register | Public (redirects to `/dashboard` when logged in) |
| `/dashboard` | Dashboard | Protected |
| `/routines` | Routines | Protected |
| `/routines/new` | RoutineForm | Protected |
| `/routines/:id/edit` | RoutineForm | Protected |
| `/routines/:id/workout` | WorkoutLog | Protected |
| `/settings` | Settings | Protected |
| `/profile` | Profile | Protected |
| `*` | NotFound | Public |

## Folder Structure

```text
Her-Motion/
├── backend/
│   ├── db.json                  # json-server database (exercises, routines, history, settings, users)
│   ├── data/                    # original seed files kept from earlier phases
│   │   ├── exercises.json
│   │   ├── history.json
│   │   └── routines.json
│   └── README.md
├── docs/                        # earlier-phase documentation (design system, proposal, requirements, Phase 2 report)
├── deployment/
│   └── README.md                # build and hosting notes
├── frontend/
│   ├── legacy/                  # Phase 2 static prototype (not used by the React app)
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AddToRoutineModal.jsx, Button.jsx, ChartCard.jsx, EmptyState.jsx,
│   │   │   │   ErrorBox.jsx, ExerciseCard.jsx, Footer.jsx, InputField.jsx, Layout.jsx,
│   │   │   │   Modal.jsx, Navbar.jsx, PageHeader.jsx, Pagination.jsx, ProtectedRoute.jsx,
│   │   │   │   RoutineCard.jsx, SelectField.jsx, Skeleton.jsx, Spinner.jsx, StatCard.jsx, Toast.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── DataContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── data/
│   │   │   ├── exercises.js, history.js, routines.js, settings.js   # static helpers/categories/seeds
│   │   ├── hooks/
│   │   │   ├── useAuth.js, useData.js, useDebounce.js, useFocusTrap.js, useLocalStorage.js, useToast.js
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx, ExerciseDetails.jsx, Exercises.jsx, Home.jsx, Login.jsx,
│   │   │   │   NotFound.jsx, Profile.jsx, Register.jsx, RoutineForm.jsx, Routines.jsx,
│   │   │   │   Settings.jsx, WorkoutLog.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   ├── export.js, stats.js, validation.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── tests/
│   └── README.md                # manual test checklist
├── README.md
└── phase4-opencode-prompt.md
```

`frontend/src/main.js`, `input.css`, `output.css`, `style.css`, and `frontend/legacy/` are Phase 2 leftovers and are not used by the React app.

## Known Limitations

* **Mock API only**: `json-server` is a local development mock. It has no real authentication or authorization, and every visitor shares the same routines, history, settings, and users in `backend/db.json`.
* **Plain demo passwords**: passwords are stored in plain text in `backend/db.json` and sent as query parameters during login. This is for classroom demo only; never use real credentials.
* **No password reset or email verification**: "Forgot password?" only shows an info toast.
* **Favorites and theme** are stored only in this browser's `localStorage`; routines, history, and settings are stored by the mock API. Favorites are not tied to a user account.
* **Settings are global**: settings are saved on a single `/settings` resource, not per user; the Profile page reads those settings.
* **No live deployment**: the production build is configured for Vite, but no hosting is set up and `VITE_API_URL` must point to a reachable API (see `deployment/README.md`). Deployment was not tested on a live host.
* **No automated tests or CI**: testing is manual, using `tests/README.md`. Bonus tracks (lazy loading, automated tests, drag-and-drop, CI) were intentionally not built.
* **History is shared and append-only from the UI**: there is no delete-history action in the app.
* **Earlier docs**: files in `docs/` describe earlier phases and were not rewritten for Phase 4.

## Documentation

* [Deployment Notes](deployment/README.md)
* [Manual Test Checklist](tests/README.md)
* [Project Proposal](docs/project-proposal.md)
* [Requirements](docs/requirements.md)
* [Design System](docs/design-system.md)
* [Phase 2 Report](docs/phase-2-report.md)
