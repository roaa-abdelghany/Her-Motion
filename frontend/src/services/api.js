// All API calls live here so pages never call fetch directly.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// One small helper for every request: builds the URL, checks response.ok,
// and turns network failures into a readable error.
async function request(path, options = {}) {
  const { headers, ...rest } = options;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...rest,
      headers: { 'Content-Type': 'application/json', ...(headers || {}) },
    });
  } catch (error) {
    throw new Error('Cannot reach the server. Check that the API is running.');
  }

  if (!response.ok) {
    throw new Error(`The server returned status ${response.status}. Please try again.`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

// Removes the password before a user is returned to the app.
function safeUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

// Exercises
export function getExercises() {
  return request('/exercises');
}

// Routines
export function getRoutines() {
  return request('/routines');
}

export function createRoutine(routine) {
  return request('/routines', { method: 'POST', body: JSON.stringify(routine) });
}

export function updateRoutine(id, routine) {
  return request(`/routines/${id}`, { method: 'PUT', body: JSON.stringify(routine) });
}

export function deleteRoutine(id) {
  return request(`/routines/${id}`, { method: 'DELETE' });
}

// History
export function getHistory() {
  return request('/history');
}

export function createHistoryEntry(entry) {
  return request('/history', { method: 'POST', body: JSON.stringify(entry) });
}

// Settings
export function getSettings() {
  return request('/settings');
}

export function updateSettings(settings) {
  return request('/settings', { method: 'PATCH', body: JSON.stringify(settings) });
}

// Users / auth
export async function loginUser(email, password) {
  const cleanEmail = email.trim().toLowerCase();
  const users = await request(
    `/users?email=${encodeURIComponent(cleanEmail)}&password=${encodeURIComponent(password)}`
  );

  if (users.length === 0) {
    throw new Error('The email or password is not correct.');
  }

  return safeUser(users[0]);
}

export async function registerUser({ name, email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const existingUsers = await request(`/users?email=${encodeURIComponent(cleanEmail)}`);

  if (existingUsers.length > 0) {
    throw new Error('An account with this email already exists.');
  }

  const savedUser = await request('/users', {
    method: 'POST',
    body: JSON.stringify({
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      password,
    }),
  });

  return safeUser(savedUser);
}
