# Testing and CI evidence checklist

- [ ] Run `npm ci` from `frontend/`.
- [ ] Run `npm run build` and retain the actual terminal output.
- [ ] Run `npm test` and retain the actual terminal output.
- [ ] Confirm the tests cover validation, loading/error/empty states, interactions, API success/failure/network error, and a custom hook.
- [ ] Push the workflow to GitHub and confirm the Actions run succeeds.
- [ ] Add the actual GitHub Actions run URL to the report.
- [ ] Never label expected results as actual results.
