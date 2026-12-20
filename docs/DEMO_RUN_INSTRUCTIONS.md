# Run Her Motion for the final demo

## Requirements
- Node.js 24 (recommended for the current jsdom dependency in the lockfile)
- npm
- Chrome or another modern browser

## 1. Install dependencies
Open a terminal in the project folder:

```bash
cd frontend
npm ci
```

## 2. Start the mock API
Open Terminal 1 in the project folder:

```bash
cd frontend
npm run api
```

Leave it running. JSON Server should be available at `http://localhost:3001`.

## 3. Start the React app
Open Terminal 2 in the project folder:

```bash
cd frontend
npm run dev
```

Open the URL Vite prints, normally `http://localhost:5173`.

## 4. Demo account
The README lists the seeded local demo account. Use only that test account; do not show personal credentials in the recording.

## 5. Check before recording
- Confirm the API terminal is still running.
- Sign in and test the dashboard.
- Demonstrate exercise browsing and details.
- Create a disposable routine, edit it, and delete it.
- Demonstrate workout logging and resulting history/dashboard changes.
- Show both dashboard charts.
- Show the bonus interactions only after verifying them.
- Resize to a mobile viewport and show the responsive layout.
- Avoid claiming live deployment unless a real deployment URL has been tested.

## 6. Run build and tests separately
From `frontend/`:

```bash
npm run build
npm test
```

Save the real outputs in `docs/test-output.txt`. The test command must finish successfully before reporting the test suite as passing.
