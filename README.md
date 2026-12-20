# Her Motion — Fitness & Workout Planner

> SW302 — User Interface Development | Fall 2026  
> Final baseline submission documentation

## Team
- Marwa Omar Youssef
- Rana Sherif Mohammed
- Yasmeen Ayman Ebrahim
- Roaa Abdelghany Abdo

## Project overview
Her Motion is a responsive fitness and workout-planning web application. Users can explore exercises, review exercise instructions, create and manage routines, log workouts, and review activity statistics through a dashboard.

## Implemented application areas
The React application currently includes:
- Landing / Home
- Dashboard with workout summaries and charts
- Exercise library and exercise details
- Routine listing, creation, editing, and workout logging
- Login and registration
- Profile and settings
- Not-found route

The app uses React, Vite, Tailwind CSS, React Router, Recharts, and a JSON Server mock REST API.

## Repository structure
```text
Her-Motion/
├── backend/
│   ├── data/
│   ├── db.json
│   └── README.md
├── docs/
│   ├── design-system.md
│   ├── project-proposal.md
│   ├── requirements.md
│   ├── phase-2-report.md
│   ├── final-project-report.md
│   ├── video-walkthrough.md
│   └── final-submission-checklist.md
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
├── tests/
│   ├── README.md
│   └── final-test-results-template.md
├── deployment/
│   └── README.md
└── README.md
```

## Requirements
- Node.js and npm
- Git
- A modern browser

## Installation and running locally
Open two terminals.

**Terminal 1 — API / mock backend**
```bash
cd backend
npm install
npm run api
```
If the backend package is not installed independently, use the frontend package scripts instead:
```bash
cd frontend
npm install
npm run api
```

**Terminal 2 — frontend**
```bash
cd frontend
npm install
npm run dev
```

Vite normally serves the frontend at `http://localhost:5173`. JSON Server is configured for `http://localhost:3001`.

**Production build**
```bash
cd frontend
npm run build
npm run preview
```

Do not commit `node_modules/`. Commit the package manifest and lockfile.

## Demo account
Use the seeded demo account in `backend/db.json`:
- Email: `demo@hermotion.app`
- Password: `hermotion123`

This is a local demonstration account only. Do not use real personal passwords in the repository.

## API overview
The mock API is backed by `backend/db.json`. Main collections are:
- `/exercises`
- `/routines`
- `/history`
- `/settings`
- `/users`

The frontend API service is `frontend/src/services/api.js`. See [Backend setup and API](backend/README.md).

## Documentation
- [Project proposal](docs/project-proposal.md)
- [Phase 2 requirements](docs/requirements.md)
- [Design system](docs/design-system.md)
- [Final project report draft](docs/final-project-report.md)
- [Video walkthrough plan](docs/video-walkthrough.md)
- [Final submission checklist](docs/final-submission-checklist.md)
- [Testing results template](tests/final-test-results-template.md)
- [Deployment notes](deployment/README.md)

## Testing status
The test checklist is a plan until the team runs it and records actual outcomes. Do not mark a test as passed unless it has been performed on the final committed version. See `tests/`.

## Known limitations / items to verify before submission
1. Reinstall dependencies from the lockfile and run a clean production build.
2. Start the mock API and verify every required GET/POST/PUT/PATCH/DELETE flow in the browser.
3. Confirm responsive behavior on the final React pages, not only the Phase 2 mockup images.
4. Complete the test-results document with real outcomes and evidence.
5. Export the final project report to PDF (5–7 pages).
6. Record the 5–8 minute walkthrough and submit the video file or accessible link.

## Bonus work
Optional bonus tracks are intentionally not claimed in this baseline README. Add a `Bonus Features Implemented` section only after a bonus track has actually been implemented, tested, documented, and demonstrated. Do not claim bonus points for planned work.


## Bonus features included in this version

The repository includes source code and documentation for these bonus areas. The team must verify each feature in the running application and attach the evidence listed in `docs/bonus_*_evidence_checklist.md` before claiming it as fully completed.

- **Performance:** route-based lazy loading, a dedicated charts chunk, and memoization (`docs/bonus_performance.md`).
- **Custom hooks and URL state:** custom hooks and URL-synchronized exercise/routine filters (review `frontend/src/hooks/` and the relevant page components).
- **Interactive UX:** sortable routine exercises, optimistic routine updates, theme support, and keyboard quick search (verify the complete interactions in the browser).
- **Testing and CI:** Vitest/React Testing Library tests and GitHub Actions workflow (`tests/`, `frontend/vitest.config.js`, `.github/workflows/ci.yml`).

**Evidence status:** automated test output, successful GitHub Actions run, React Profiler/Lighthouse screenshots, and final bonus PDF must be added after they are genuinely produced. Do not treat templates or expected test counts as test results.
