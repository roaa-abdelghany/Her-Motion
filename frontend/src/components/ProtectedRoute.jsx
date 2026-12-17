import { Navigate } from 'react-router-dom';

function ProtectedRoute({ session, children }) {
  return session ? children : <Navigate to="/login" replace />;
}

export default ProtectedRoute;
