# Deployment and Environment Notes

## Current baseline
The supplied repository contains a Vite frontend and JSON Server mock backend. The baseline can be run locally using the instructions in the root README.

## Environment variable
Create `frontend/.env` if the API URL needs to be changed:
```env
VITE_API_URL=http://localhost:3001
```
Do not commit credentials or private tokens.

## Local production check
```bash
cd frontend
npm ci
npm run build
npm run preview
```
Keep JSON Server running separately if the built frontend still needs the mock API.

## Hosting note
A static frontend host alone does not host the JSON Server database. If the team chooses to publish the app, the mock API must also be hosted somewhere reachable, and `VITE_API_URL` must point to that public API URL. Do not claim a live deployment until the deployed URL and API have been tested.

## Deployment status
- Frontend public URL: [TEAM TO COMPLETE or "Not deployed"]
- API public URL: [TEAM TO COMPLETE or "Local only"]
- Deployment date: [TEAM TO COMPLETE]
- Verified commit: [TEAM TO COMPLETE]
