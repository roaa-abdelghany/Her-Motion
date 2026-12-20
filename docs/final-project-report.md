# Her Motion — Final Project Report

**Course:** SW302 — User Interface Development  
**Semester:** Fall 2026  
**Project:** Her Motion — Fitness & Workout Planner  
**Team:** Marwa Omar Youssef, Rana Sherif Mohammed, Yasmeen Ayman Ebrahim, Roaa Abdelghany Abdo

> **Submission instruction:** This is a structured report draft. The team must replace every `[TEAM TO COMPLETE]` field with verified facts, remove features that are not actually working, and export the final report as a 5–7 page PDF. Do not state that a test passed unless it was run on the final version.

## 1. Project Overview

Her Motion is a fitness and workout-planning web application designed to bring exercise discovery, routine organization, workout logging, and progress review into one interface. The intended users include beginners who need exercise instructions, people who want to organize workouts, and regular exercisers who want to review their activity.

The main problem addressed by the project is fragmentation: users may otherwise need separate sources to discover exercises, understand how to perform them, plan routines, and track completed workouts. Her Motion provides a unified frontend experience for these tasks.

The project was developed for SW302 to demonstrate responsive UI development, reusable React components, client-side routing, state management, asynchronous data access, and CRUD workflows.

**Final scope actually demonstrated:** [TEAM TO COMPLETE — list only working features and identify any incomplete features.]

## 2. Implemented Features

The current source tree contains React pages and components for the following application areas. The team must verify each one in the running application before retaining it in this report.

### 2.1 Home and navigation
The home page introduces the application and provides navigation to the main areas. Shared layout and navigation components are used to maintain a consistent experience.

### 2.2 Dashboard and progress
The dashboard presents workout-related summary information and visualizations using Recharts. The project brief requires at least two chart visualizations for the Fitness & Workout Planner idea. The team should identify the exact chart types and explain what data each chart represents.

**Verified charts:** [TEAM TO COMPLETE — chart name, data source, and what changes after a new workout is saved.]

### 2.3 Exercise library and details
The exercise library presents exercise records and supports the browsing experience. The exercise details page presents an individual exercise and its information. Confirm the search, filters, sorting, pagination, and add-to-routine behavior that actually work.

### 2.4 Routines and workout logging
The routines area supports the routine workflow. The routine form is used for creating or editing routines, while the workout log records completion activity. Describe the verified create, read, update, delete, reorder, completion, and export actions.

### 2.5 Authentication, profile, and settings
The project includes login, registration, protected routes, profile, and settings pages. Authentication is simulated through the JSON Server data. The team should explain the session persistence behavior and the limitations of this mock authentication approach.

## 3. Architecture and Data Flow

The frontend is a Vite-based React application. React Router provides client-side navigation. Reusable UI elements are organized under `frontend/src/components/`, page-level views under `frontend/src/pages/`, shared state under `frontend/src/context/`, custom hooks under `frontend/src/hooks/`, API calls under `frontend/src/services/`, and calculation/validation helpers under `frontend/src/utils/`.

The application uses Context API providers for authentication, shared application data, and toast notifications. The data context loads exercises, routines, history, and settings through the API service. The API service centralizes asynchronous HTTP requests and handles network and HTTP response errors.

JSON Server provides a mock REST API using `backend/db.json`. The frontend communicates with the mock API using `fetch` and asynchronous functions. Routine creation, updates, deletion, history creation, and settings updates are represented by the API service methods.

**Architecture diagram to add:** [TEAM TO COMPLETE — insert a simple diagram showing Pages → Context → API service → JSON Server / db.json.]

## 4. Technologies Used

| Technology | Role |
|---|---|
| HTML5 | Semantic page structure |
| Tailwind CSS | Responsive styling and design utilities |
| React | Component-based user interface |
| Vite | Development server and build tool |
| React Router | Client-side routing and protected routes |
| Context API | Shared application and authentication state |
| JSON Server | Mock REST API |
| Fetch API | Asynchronous HTTP communication |
| Recharts | Dashboard data visualizations |
| Git and GitHub | Version control and team collaboration |

## 5. Technical Challenges and Solutions

Complete this section using challenges the team actually encountered. Suggested topics to verify:

1. **Shared data synchronization:** Explain how the DataContext loads shared data and updates the UI after API mutations.
2. **API failures:** Explain how the request helper handles unreachable servers and unsuccessful HTTP responses, and how the interface communicates failures.
3. **Protected navigation:** Explain how authentication state is stored and how ProtectedRoute handles unauthenticated users.
4. **Responsive layouts:** Describe one or more layout changes made for mobile screens and how they were checked.
5. **Form validation:** Describe the validation rules and how field-level errors are shown.

**Actual challenge and solution examples:** [TEAM TO COMPLETE — add concrete examples from your implementation, not generic claims.]

## 6. Testing and Validation

Testing must be performed against the final merged version. Record the browser, viewport sizes, API state, and result for each test. At minimum, verify:

- Frontend and mock API start successfully.
- All required routes load, including a direct refresh on nested routes.
- Dashboard displays both required charts and updates after saving a workout.
- Exercise search/filter and details navigation work.
- Routine create, edit, and delete operations persist through the API.
- Workout logging saves history and updates dashboard data.
- Login, registration, logout, and protected routes behave correctly.
- API/network failure produces a user-visible error.
- Forms show validation messages for invalid input.
- Desktop and mobile layouts have no unintended horizontal overflow.
- Keyboard navigation, labels, accessible names, focus visibility, and chart labels are checked.
- `npm run build` completes successfully.

**Test summary:** [TEAM TO COMPLETE — number passed, number failed, number not tested, date, browser, and evidence location.]

Do not report a 100% pass rate unless the recorded evidence supports it.

## 7. Team Contributions

The course asks for individual contributions. Describe each member's actual work, including design, frontend, data/API, testing, documentation, and integration. Workload distribution should be vertical: every member should understand the full application lifecycle and be prepared to explain the overall project.

- **Marwa Omar Youssef:** [TEAM TO COMPLETE — actual files/features, testing, integration.]
- **Rana Sherif Mohammed:** [TEAM TO COMPLETE — actual files/features, testing, integration.]
- **Yasmeen Ayman Ebrahim:** [TEAM TO COMPLETE — actual files/features, testing, integration.]
- **Roaa Abdelghany Abdo:** [TEAM TO COMPLETE — actual files/features, testing, integration.]

## 8. Conclusion and Future Work

Her Motion brings exercise discovery, routine planning, workout logging, and progress visualization into one responsive application. The final evaluation should be based on the features demonstrated in the submitted version and the test evidence included with the repository.

Potential future improvements may include a production-grade authentication backend, stronger data validation, deployment, and optional advanced React engineering features. These are future improvements and must not be described as completed baseline features unless they are implemented and verified.

## Appendix: Evidence to include
- Screenshot of the final dashboard showing both charts.
- Screenshot of exercise library and details.
- Screenshot of routine create/edit and workout log.
- Screenshot of successful API-backed create/update/delete behavior.
- Desktop and mobile screenshots.
- Test results and successful production build evidence.
