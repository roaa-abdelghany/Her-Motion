import { createContext, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { useToast } from '../hooks/useToast.js';
import { loginUser, registerUser } from '../services/api.js';

export const AuthContext = createContext(null);

// Only a clean { id, name, email } object counts as a real session.
function cleanSession(storedSession) {
  if (
    !storedSession ||
    typeof storedSession !== 'object' ||
    !storedSession.id ||
    !storedSession.name ||
    !storedSession.email
  ) {
    return null;
  }

  return {
    id: storedSession.id,
    name: storedSession.name,
    email: storedSession.email,
  };
}

export function AuthProvider({ children }) {
  const [storedSession, setStoredSession] = useLocalStorage('her-motion-session', null);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const session = useMemo(() => cleanSession(storedSession), [storedSession]);

  useEffect(() => {
    if (storedSession && !session) {
      setStoredSession(null);
    }
  }, [storedSession, session, setStoredSession]);

  async function login(email, password) {
    const user = await loginUser(email, password);
    setStoredSession({ id: user.id, name: user.name, email: user.email });
    return user;
  }

  async function register(form) {
    const user = await registerUser(form);
    setStoredSession({ id: user.id, name: user.name, email: user.email });
    return user;
  }

  function updateSession(changes) {
    if (!session) {
      return;
    }
    setStoredSession({ ...session, ...changes });
  }

  function logout() {
    setStoredSession(null);
    showToast('You have been logged out.', 'info');
    navigate('/login', { replace: true });
  }

  return (
    <AuthContext.Provider value={{ session, login, register, logout, updateSession }}>
      {children}
    </AuthContext.Provider>
  );
}
