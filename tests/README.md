# Manual Test Checklist — Phase 4

Use this checklist before submitting or presenting Phase 4. All data now comes from the local mock API, and the only data kept in the browser is the session, favorites, and theme.

## Running the App for Tests

1. Open two terminals in `frontend/`.
2. Install once: `npm install`.
3. Terminal 1: `npm run api` — json-server at `http://localhost:3001` with a 600 ms delay. Check `http://localhost:3001/routines` returns JSON.
4. Terminal 2: `npm run dev` — Vite at `http://localhost:5173`.
5. Keep the browser Console and the DevTools Application → Local Storage and Network tabs open.

**Important:** API tests change `backend/db.json`. Before testing, keep a backup of the seed file so it can be restored afterwards (see "Reset Between Test Runs").

## 1. Setup, Routing, and API Layer

- [ ] `npm install` finishes without errors.
- [ ] `npm run api` serves `/exercises`, `/routines`, `/history`, `/settings`, and `/users` on port 3001.
- [ ] `npm run dev` loads the home page at `http://localhost:5173`.
- [ ] Requests take about 600 ms (visible in the Network tab) so loading states can be seen.
- [ ] These routes load: `/`, `/exercises`, `/exercises/glute-bridge`, `/login`, `/register`.
- [ ] After logging in, these routes load: `/dashboard`, `/routines`, `/routines/new`, `/routines/gentle-strength/edit`, `/routines/gentle-strength/workout`, `/settings`, `/profile`.
- [ ] An unknown URL such as `/does-not-exist` shows the 404 page with a link home.
- [ ] Browser back and forward work without a full reload.
- [ ] The active page is highlighted in the desktop navigation and mobile drawer.
- [ ] There is exactly one `h1` on every page.
- [ ] `frontend/src/main.js`, `input.css`, `output.css`, `style.css`, and `frontend/legacy/` are unchanged.

## 2. Authentication and Protected Routes

- [ ] Logged out, opening `/dashboard`, `/routines`, `/routines/new`, `/routines/gentle-strength/edit`, `/routines/gentle-strength/workout`, `/settings`, or `/profile` redirects to `/login`.
- [ ] After logging in from a protected route redirect, the app returns to that exact page (for example `/settings` or `/routines/gentle-strength/workout`).
- [ ] Public routes stay public: `/`, `/exercises`, `/exercises/glute-bridge`, `/login`, `/register`.

### Login

- [ ] Empty submit shows "Please enter your email address." and "Please enter your password.".
- [ ] Invalid email format shows an email error.
- [ ] Password shorter than 8 characters shows a length error.
- [ ] Errors appear next to the fields with `aria-invalid` and `aria-describedby`; typing clears that field's error.
- [ ] Wrong credentials show a form error (`role="alert"`) and an error toast; no navigation.
- [ ] Logging in with `amelia.morgan@email.com` / `hermotion123` works; welcome toast appears; app goes to `/dashboard` or the page saved in `location.state`.
- [ ] Logging in with `demo@hermotion.app` / `hermotion123` works.
- [ ] The login button is disabled with a small spinner while the request is running.
- [ ] `her-motion-session` in localStorage contains only `id`, `name`, and `email` — no password.
- [ ] Reloading keeps the user logged in; navbar shows the avatar and "Log out".
- [ ] While logged in, opening `/login` or `/register` redirects to `/dashboard`.
- [ ] "Forgot password?" shows an info toast and sends no request.

### Register

- [ ] Name shorter than 2 characters shows a name error.
- [ ] Empty or invalid email shows an email error.
- [ ] Password shorter than 8 characters shows a password error.
- [ ] Non-matching confirmation shows a confirm-password error.
- [ ] Registering a new email creates the user (check `http://localhost:3001/users`), logs in, stores only `{ id, name, email }`, shows a success toast, and goes to `/dashboard`.
- [ ] Registering `amelia.morgan@email.com` (also try uppercase letters or extra spaces) shows "An account with this email already exists." next to the email field plus an error toast, and does not create a user.
- [ ] Errors are shown next to fields with ARIA attributes and clear while typing.
- [ ] The register button is disabled with a spinner while submitting.

### Logout

- [ ] Log out from the desktop navbar: `her-motion-session` is removed, an info toast appears, the app goes to `/login`, and the navbar shows "Log in".
- [ ] Log out from the mobile drawer: same result, and the drawer closes.
- [ ] Log out from Profile or Settings: same result.
- [ ] After logout, a protected URL redirects to `/login` again.

## 3. Loading, Error States, and Retry

With both servers running:

- [ ] Exercise library, exercise details, routines, dashboard cards/charts, workout log, routine builder, settings, and profile show skeletons or spinners while loading.
- [ ] The home page shows skeleton/loading placeholders for its API preview section.
- [ ] Buttons show a spinner and are disabled while their forms are submitting.

With the API running, then stopped (Ctrl+C in the API terminal):

- [ ] Reload `/exercises`, `/exercises/glute-bridge`, `/dashboard`, `/routines`, `/routines/gentle-strength/edit`, `/routines/gentle-strength/workout`, `/settings`, and `/profile`: each shows an error box with "Try again" and a friendly "Cannot reach the server..." message instead of a blank page or crash.
- [ ] The home page still shows static content and shows the error box in the data section.
- [ ] With the API still stopped, try actions: login, register, quick-add exercise to routine, create/edit/delete routine, save workout, save settings. Each shows a friendly error toast and the app stays usable.
- [ ] Restart `npm run api`, then press "Try again" on a page: the data loads normally.
- [ ] Failed action requests show error toasts, not silent failures.

## 4. Exercise Library and Exercise Details (Read + Quick Add)

- [ ] The library loads 16 seeded exercises from the API.
- [ ] Search waits briefly (debounce) before filtering.
- [ ] Muscle group, equipment, and difficulty filters work alone and together.
- [ ] Sorting changes the order; pagination and the result count update.
- [ ] Clearing filters restores the full list.
- [ ] A search with no matches shows the empty state.
- [ ] Opening a card shows the matching exercise details (not a previous one).
- [ ] Details show steps, target muscles, safety tips, and related exercises; bad IDs show the not-found state.
- [ ] "Add to routine" opens the modal: a missing routine, sets, or reps outside 1–99 show field errors and no request is sent.
- [ ] Valid quick-add updates the routine through the API (`PUT /routines/:id`), shows a spinner while sending, updates the toast, and does not duplicate an exercise already in the routine (it updates sets/reps instead).
- [ ] The new sets/reps appear on `/routines/gentle-strength/edit` and survive a reload.
- [ ] With no routines, the modal tells the user to create one first and links to `/routines/new`.

## 5. Routines CRUD, Favorites, and Delete

### Read and filters

- [ ] Routines load from the API (6 seeded routines) and show skeletons while loading.
- [ ] Searching and category filtering work.
- [ ] Sorting by Recently used, Alphabetical, and Duration works.
- [ ] All / Favorites filter buttons work and expose `aria-pressed`.
- [ ] A search or favorites filter with no matches shows the empty state with a reset action.

### Favorites

- [ ] Toggling a star changes it and shows a success toast.
- [ ] Favorites are stored in `her-motion-favorite-routines` and survive a reload.
- [ ] Favorites are not tied to the API; clearing the browser's localStorage resets them.

### Create

- [ ] `/routines/new` validates name, category, duration, and at least one exercise with field errors; nothing is sent when invalid.
- [ ] Saving a valid routine shows a disabled "Saving…" button with spinner, sends `POST /routines`, shows a "Routine created." toast, returns to `/routines`, and the new card appears.
- [ ] The new routine exists at `http://localhost:3001/routines`, in `backend/db.json`, and after a reload.

### Edit

- [ ] The edit page is pre-filled from the API for that routine.
- [ ] Changing fields and saving sends `PUT /routines/:id`, shows a "Routine updated." toast, and the list updates.
- [ ] Reordering exercises with Up/Down buttons saves the new order.
- [ ] Validation errors still show for bad duration or row values.
- [ ] Navigating between create and edit pages does not keep stale form values.
- [ ] Editing a routine that does not exist shows the not-found state.

### Delete

- [ ] Delete opens the confirmation modal; Cancel keeps the routine.
- [ ] Confirm Delete shows a spinner/disabled state, sends `DELETE /routines/:id`, shows a `“Routine name” was deleted.` toast, and removes the card.
- [ ] If the deleted routine was a favorite, it is also removed from favorites.
- [ ] After reload, the routine is still gone, and `/routines/<deleted-id>/workout` shows the not-found state.
- [ ] Closing the modal with Escape, X, or backdrop is blocked while deletion is in progress.

## 6. Workout Log and History

- [ ] A routine's workout page lists its exercises and sets, loaded from the API.
- [ ] Checking sets updates the progress bar and completion count.
- [ ] Start rest / Pause / Reset control the countdown; leaving the page mid-countdown causes no console errors.
- [ ] Saving with zero completed sets shows an error alert and sends nothing.
- [ ] Saving a completed workout shows a spinner/disabled button, sends `POST /history`, shows "Workout saved to your history." toast, and navigates to `/dashboard`.
- [ ] The new history entry appears on the dashboard and workout log, exists at `http://localhost:3001/history`, and survives a reload.
- [ ] Export CSV downloads a `.csv` with a header and one row per history entry; commas/quotes are escaped.
- [ ] Export JSON downloads a `.json` matching the history data.
- [ ] With API stopped, saving a workout shows an error toast and stays on the page.

## 7. Dashboard

- [ ] Total workouts, streak, and calories reflect the API history.
- [ ] Weekly bar chart shows the correct days and minutes.
- [ ] Muscle-group doughnut chart shows proportions with a legend and text labels.
- [ ] Charts and cards update after saving a new workout.
- [ ] Latest workout card and weekly goal progress are correct.
- [ ] Loading shows skeleton cards/charts.
- [ ] With API stopped, the page shows an error box with "Try again".

## 8. Settings and Profile

- [ ] Settings are pre-filled from `GET /settings`; loading shows a skeleton.
- [ ] Clearing first name or entering an invalid email shows field errors and blocks saving.
- [ ] Saving sends `PATCH /settings`, disables buttons with "Saving…" and a spinner, shows "Your settings have been saved.", and keeps values after reload.
- [ ] The name/email in the navbar update after saving.
- [ ] Cancel restores the last saved values and shows a "Changes discarded." info toast.
- [ ] Notification switches are keyboard-operable and expose `aria-checked`.
- [ ] Dark mode toggle applies immediately, persists via `her-motion-theme`, and survives reload.
- [ ] With API stopped, saving shows an error toast and does not show success.
- [ ] Profile shows the saved settings and a link to Settings; logout works.

## 9. Toasts

- [ ] Create, update, delete, add-to-routine, favorite toggle, save workout, save settings, login, register, logout, and errors each show a toast.
- [ ] Toasts use `role="status"` inside a polite live region.
- [ ] Toasts auto-dismiss after about 4 seconds.
- [ ] Every toast has a close button with an accessible name and works with keyboard (Tab + Enter/Space).
- [ ] Errors from failed API calls appear as error toasts.
- [ ] Toasts fit on a 375px screen without horizontal scrolling.

## 10. Validation and Forms

- [ ] Login, Register, Routine form, Add-to-routine modal, and Settings show field-level errors next to the field.
- [ ] Inputs with errors have `aria-invalid="true"` and `aria-describedby` pointing to the error/hint text.
- [ ] Sets and reps reject zero, negatives, decimals, and values above 99; routine duration has numeric limits.
- [ ] There are no user-entered date fields; workout history entries are dated automatically with today's local date.
- [ ] Buttons are disabled with a spinner while submitting.

## 11. Accessibility

- [ ] Tab from the top: "Skip to content" appears first and jumps to `<main>`.
- [ ] Landmarks exist: header/nav, main, footer.
- [ ] Every input, select, and textarea has a linked label (search and filters may use visually hidden labels).
- [ ] Icon-only buttons have names: menu, close, favorite star, reorder up/down, remove exercise, toast close, profile avatar.
- [ ] Focus rings are visible on all interactive elements in light and dark mode.
- [ ] Modal: focus moves inside, Tab stays inside, Escape closes, focus returns to the opener.
- [ ] Mobile drawer: same focus trap and Escape behavior, focus returns to the menu button.
- [ ] Charts have text labels/legends, not color-only meaning.
- [ ] Full flows can be completed with the keyboard only.

## 12. Dark Mode, Responsive, and Reduced Motion

- [ ] Dark mode switch changes the whole app immediately; text, cards, inputs, charts, modals, toasts, skeletons, and error boxes are readable.
- [ ] Reloading keeps the chosen theme.
- [ ] At 375px wide, no page scrolls horizontally; cards and charts reflow; touch targets are about 44×44 px.
- [ ] Desktop layout matches the intended design.
- [ ] With `prefers-reduced-motion: reduce` emulated in DevTools Rendering, toast/modal/drawer animations, skeleton pulse, and spinners are disabled and sidebar scrolling does not animate.
- [ ] The page is usable at 200% zoom.

## 13. Local Storage, Invalid Data, and Console

- [ ] Local Storage shows only `her-motion-session`, `her-motion-favorite-routines`, and `her-motion-theme` from the app; no password anywhere.
- [ ] Set `her-motion-session` to `{broken` and reload: the app does not crash and treats the user as logged out.
- [ ] Set `her-motion-favorite-routines` to `{broken` and reload: favorites fall back to defaults without crashing.
- [ ] Set `her-motion-theme` to `{broken` and reload: the app falls back to light mode.
- [ ] Set `her-motion-session` to a JSON object missing `email` and reload: the invalid session is discarded.
- [ ] Clearing all site data resets session, favorites, and theme (API data stays in `backend/db.json`).
- [ ] Normal use produces no React key warnings, uncaught errors, or unexpected failed requests. (With the API stopped, browser network errors are expected and the app shows its error UI.)

## Final Build Check

- [ ] `npm run build` completes successfully.
- [ ] `npm run preview` serves the build; direct URLs work when SPA fallback is configured as described in `deployment/README.md`.

## Reset Between Test Runs

1. Restore `backend/db.json` to the seed version. If the file is committed, run `git checkout -- backend/db.json` from the repo root; otherwise copy it back from the backup made before testing. json-server reloads when the file changes; restart `npm run api` if needed.
2. In the browser, clear browser storage for the app (DevTools → Application → Clear site data) or run in the console:

```js
localStorage.clear();
location.reload();
```

This restores the session, favorites, and theme defaults. Restoring `backend/db.json` restores routines, history, settings, and users.

## Automated Tests (Bonus Track 4)

The manual checklist above stays as the Phase 4 manual QA list. The repository also has automated tests using Vitest, React Testing Library, and jsdom. The test files are the `.test.js` / `.test.jsx` files in this folder; this README and `setup.js` are not tests.

### How to run

Run these commands from `frontend/`:

```bash
npm test            # runs every test once (vitest run)
npm run test:watch  # re-runs tests while editing
```

`frontend/vitest.config.js` sets `test.dir` to the repository root, uses jsdom, loads `tests/setup.js`, and aliases bare package imports (`react`, `react-dom`, `react-router-dom`, `@testing-library/*`) to `frontend/node_modules` so tests outside `frontend/` can import packages. `vite.config.js` stays unchanged for the production build.

### Automated test files

| File | What it covers |
| --- | --- |
| `login-validation.test.jsx` | Login form validation (required fields, email format, password length), typing clears errors, successful submit with mocked `fetch`, failed login message |
| `exercises-states.test.jsx` | Conditional rendering on the Exercises page: loading skeleton, error box with retry, empty state, and loaded cards with quick-add modal |
| `add-to-routine-modal.test.jsx` | User interactions: opening and closing the modal (Cancel, Escape, Close), typing sets/reps, choosing a routine, submitting, validation errors, no-routines state |
| `api.test.js` | Mocked `fetch` in `src/services/api.js`: success, HTTP error status, network error, 204 response, failed login |
| `useDebounce.test.jsx` | The `useDebounce` custom hook with fake timers (delay, reset on quick changes, custom delay, cleanup on unmount) |

`setup.js` loads `@testing-library/jest-dom` matchers and clears `localStorage` after each test. Expected result: 5 test files passed, 25 tests passed. See `docs/bonus_testing.md` for the full command list and the terminal-log evidence template.
