# Her Motion — Mock Backend Documentation

## Overview
Her Motion uses JSON Server as a mock REST backend for development and demonstration. The database file is `backend/db.json`. The frontend request layer is `frontend/src/services/api.js`.

## Start the API
From the frontend directory:
```bash
npm install
npm run api
```
The configured command starts JSON Server on port `3001`, watches `../backend/db.json`, and adds a simulated delay of 600 ms.

Expected base URL:
```text
http://localhost:3001
```

If the API command is run from another directory, adjust the database path accordingly. Keep the API running while using the frontend.

## Data collections
The supplied database currently contains:
- `exercises`: exercise records and their descriptive fields.
- `routines`: user-created or seeded workout routines.
- `history`: completed workout records.
- `settings`: application settings object.
- `users`: demo user records for simulated authentication.

Inspect `db.json` for the exact field names and seed values. Do not change the schema without updating the frontend service and this document.

## API endpoints used by the frontend

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/exercises` | Fetch exercise library |
| GET | `/routines` | Fetch routines |
| POST | `/routines` | Create routine |
| PUT | `/routines/:id` | Replace/update routine |
| DELETE | `/routines/:id` | Delete routine |
| GET | `/history` | Fetch workout history |
| POST | `/history` | Save workout history entry |
| GET | `/settings` | Fetch settings |
| PATCH | `/settings` | Update settings |
| GET | `/users?email=...&password=...` | Simulated login lookup |
| GET | `/users?email=...` | Check email availability |
| POST | `/users` | Register a demo user |

## Frontend integration
`frontend/src/services/api.js` centralizes requests and checks `response.ok`. The API URL can be overridden with the Vite environment variable `VITE_API_URL`; otherwise it defaults to `http://localhost:3001`.

Example local `.env` file inside `frontend/`:
```env
VITE_API_URL=http://localhost:3001
```
Do not commit secrets. This project uses a mock backend and is not a production authentication service.

## Important security limitation
The seeded JSON Server user records store passwords as plain text and the login endpoint filters by email and password. This is acceptable only as a classroom mock demonstration. It is not secure and must not be represented as production-grade authentication.

## Troubleshooting
- If the frontend reports that it cannot reach the server, confirm JSON Server is running on port `3001`.
- If a request returns 404, confirm the collection name and `db.json` structure.
- If a mutation does not appear after refresh, inspect the API response and the corresponding record in `db.json`.
- If port `3001` is occupied, stop the other process or change the API script and `VITE_API_URL` consistently.
