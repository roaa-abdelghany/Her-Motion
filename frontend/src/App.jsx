import { Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Exercises from './pages/Exercises.jsx';
import ExerciseDetails from './pages/ExerciseDetails.jsx';
import Routines from './pages/Routines.jsx';
import RoutineForm from './pages/RoutineForm.jsx';
import WorkoutLog from './pages/WorkoutLog.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Settings from './pages/Settings.jsx';
import NotFound from './pages/NotFound.jsx';
import Profile from './pages/Profile.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { DataProvider } from './context/DataContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';

function App() {
  const location = useLocation();

  return (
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
  );
}

export default App;
