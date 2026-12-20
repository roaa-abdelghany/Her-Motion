import { lazy } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { DataProvider } from './context/DataContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';

// Each page is loaded on demand so the first visit only downloads the needed code.
const Home = lazy(() => import('./pages/Home.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Exercises = lazy(() => import('./pages/Exercises.jsx'));
const ExerciseDetails = lazy(() => import('./pages/ExerciseDetails.jsx'));
const Routines = lazy(() => import('./pages/Routines.jsx'));
const RoutineForm = lazy(() => import('./pages/RoutineForm.jsx'));
const WorkoutLog = lazy(() => import('./pages/WorkoutLog.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const Settings = lazy(() => import('./pages/Settings.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));

function App() {
  const location = useLocation();

  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <DataProvider>
            <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="/exercises" element={<Exercises />} />
              <Route
                path="/exercises/:id"
                element={<ExerciseDetails key={location.pathname} />}
              />
              <Route
                path="/routines"
                element={
                  <ProtectedRoute>
                    <Routines />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/routines/new"
                element={
                  <ProtectedRoute>
                    <RoutineForm key={location.pathname} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/routines/:id/edit"
                element={
                  <ProtectedRoute>
                    <RoutineForm key={location.pathname} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/routines/:id/workout"
                element={
                  <ProtectedRoute>
                    <WorkoutLog key={location.pathname} />
                  </ProtectedRoute>
                }
              />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Route>
            </Routes>
          </DataProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
