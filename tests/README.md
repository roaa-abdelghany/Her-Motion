# Manual Test Checklist

Use this checklist before submitting or presenting Phase 3. Run the app with `npm run dev` from `frontend/` and keep the browser console open.

## 1. Setup and Routing

- [ ] `npm install` finishes without errors.
- [ ] `npm run dev` starts Vite and the home page loads at `http://localhost:5173`.
- [ ] Every route loads with a normal page load and no blank screen: `/`, `/dashboard`, `/exercises`, `/exercises/glute-bridge`, `/routines`, `/routines/new`, `/routines/gentle-strength/edit`, `/routines/gentle-strength/workout`, `/login`, `/register`, `/settings`.
- [ ] An unknown URL such as `/does-not-exist` shows the 404 page with a link back home.
- [ ] Browser back and forward buttons move between pages without a full reload.
- [ ] The current page is highlighted in the desktop navigation and in the mobile drawer.
- [ ] The app does not use `.html` links or `href="#"`.
- [ ] There is exactly one `h1` on each page.

## 2. Home Page

- [ ] Hero, feature sections, routine preview, and exercise cards render with images.
- [ ] Routine and exercise cards link to the correct details pages.
- [ ] Images have alt text; no image shows a broken icon.
- [ ] Layout matches the Phase 2 design at desktop and mobile sizes.

## 3. Exercise Library

- [ ] Typing in search filters the list after a short debounce, not on every keystroke.
- [ ] Muscle group, equipment, and difficulty filters work alone and together.
- [ ] Sorting options change the card order as expected.
- [ ] Pagination moves between pages and the result count text updates.
- [ ] Clearing filters and search restores the full list.
- [ ] A search with no matches shows the empty state.
- [ ] Quick-add opens the modal, rejects empty or invalid sets/reps, saves valid values, and shows a confirmation message.
- [ ] Quick-add updates the chosen routine in `localStorage` (`her-motion-routines`).

## 4. Exercise Details

- [ ] Opening a card shows the matching exercise, not a previous one.
- [ ] Steps, target muscles, safety tips, and media preview render.
- [ ] Back to library and routine links work.
- [ ] Add-to-routine modal validates sets and reps and closes with Escape, the X button, and the backdrop.
- [ ] An invalid exercise ID shows the not-found state instead of crashing.

## 5. Routines

- [ ] Search filters routines in real time.
- [ ] Category filter and sorting work.
- [ ] Favorite toggle changes the star and persists after reload.
- [ ] Create routine opens the form; saving a valid routine returns to `/routines` and shows the new card.
- [ ] Empty name, short name, missing category, missing duration, or no exercises show field errors and do not save.
- [ ] Edit opens the form pre-filled with the selected routine.
- [ ] Up/down buttons reorder exercises and the order is saved.
- [ ] Delete opens the confirmation modal; Cancel keeps the routine.
- [ ] Confirm delete removes the routine and removes it from favorites.
- [ ] Deleted routines stay deleted after reload.
- [ ] The routine form does not keep stale values when switching between create and edit.

## 6. Workout Log

- [ ] Opening a routine's workout page lists all of its exercises and sets.
- [ ] Checking a set updates the progress bar and completion count.
- [ ] Start rest starts a countdown; pause/resume and reset work if present.
- [ ] Leaving the page during a countdown does not throw console errors or keep updating.
- [ ] Save to history adds an entry, navigates to the dashboard, and the dashboard updates.
- [ ] Export CSV downloads a `.csv` file with a header and one row per history entry.
- [ ] Export JSON downloads a `.json` file whose content matches the history data.
- [ ] CSV fields containing commas or quotes are escaped correctly.

## 7. Dashboard

- [ ] Total workouts, active streak, and calories reflect the current history.
- [ ] Weekly bar chart shows the correct days and minute values.
- [ ] Doughnut chart shows muscle-group proportions with a legend and text labels.
- [ ] Charts update after saving a new workout and after deleting history (if available).
- [ ] Latest workout card and weekly goal progress are correct.
- [ ] The layout does not overflow at 375px.

## 8. Login, Register, and Session

- [ ] Submitting the login form empty shows required-field errors.
- [ ] An invalid email shows an email-format error.
- [ ] A short password shows a length error.
- [ ] Valid login navigates to `/dashboard`, shows the user's name, and stores only name and email.
- [ ] Opening DevTools → Application → Local Storage shows no password value.
- [ ] Logout removes `her-motion-session` and changes the navbar back to guest links.
- [ ] Register validates name, email, password length, and matching confirmation.
- [ ] Successful registration creates a session and navigates to the dashboard.
- [ ] Visiting `/login` or `/register` while logged in does not crash.

## 9. Settings and Dark Mode

- [ ] All profile fields are pre-filled from `localStorage`.
- [ ] Clearing required fields shows validation errors and prevents saving.
- [ ] Saving valid settings writes `her-motion-settings` and shows a success message.
- [ ] Changing the first/last name updates the session name in the navbar.
- [ ] Dark mode switch changes the whole app immediately.
- [ ] Reloading keeps the chosen theme.
- [ ] Dark mode has readable text and visible focus rings on cards, forms, charts, and modals.
- [ ] The notifications switches are keyboard-operable and expose `aria-checked`.

## 10. Persistence and Invalid Data

- [ ] Reload keeps routines, favorites, history, settings, theme, and session.
- [ ] In DevTools, set `her-motion-routines` to `{broken` and reload; the app falls back to the default routines without crashing.
- [ ] Set `her-motion-history` to `null` or `[]`; the dashboard shows an empty/zero state instead of crashing.
- [ ] Set `her-motion-theme` to an unexpected value; the app still renders.
- [ ] Clearing all site data restores the original mock data.

## 11. Accessibility

- [ ] Tab from the top of the page: the "Skip to content" link appears first and jumps to `main`.
- [ ] Every interactive element shows a visible focus ring.
- [ ] Icon-only buttons (menu, close, favorite, delete, reorder) have meaningful accessible names.
- [ ] Modal: focus moves into the dialog, Tab stays inside, Escape closes it, and focus returns to the button that opened it.
- [ ] Mobile drawer: same focus behavior as the modal.
- [ ] The page can be used at 200% zoom without losing content.
- [ ] Form errors are announced or reachable by keyboard/screen reader.
- [ ] Charts have text labels or a legend, not color-only meaning.

## 12. Responsive and Console Checks

- [ ] At 375px wide, no page has horizontal scrolling.
- [ ] At 768px and 1024px, cards and grids reflow without overlap.
- [ ] The mobile drawer opens and closes without leaving the page scrolled or locked.
- [ ] Touch targets on mobile are about 44×44px.
- [ ] No console errors, failed network requests, or React key warnings while using the app.
- [ ] `npm run build` completes successfully.
- [ ] `npm run preview` serves the built app and direct URLs work (with SPA fallback configured as described in `deployment/README.md`).

## Reset Between Test Runs

In the browser console:

```js
localStorage.clear();
location.reload();
```

This restores the mock routines, history, settings, and light theme.
