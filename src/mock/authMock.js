// Mock authentication for development
// Export a simple login function that validates against hard‑coded credentials.
// Returns a user object compatible with AuthContext.

export const mockUsers = [
  {
    uid: 'mock-admin-uid',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
    name: 'Admin User',
  },
  {
    uid: 'mock-user-uid',
    email: 'user@example.com',
    password: 'user123',
    role: 'user',
    name: 'Regular User',
  },
];

/**
 * Simulate a login call.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{user: object}>}
 */
export async function login(email, password) {
  const found = mockUsers.find((u) => u.email === email && u.password === password);
  if (!found) {
    // Simulate Firebase error shape
    const err = new Error('Invalid credentials');
    err.code = 'auth/wrong-password';
    throw err;
  }
  // Return an object with a similar shape to Firebase's credential response
  return { user: { uid: found.uid, email: found.email } };
}

/**
 * Simulate sign‑out – a no‑op for mock.
 */
export async function signOut() {
  return;
}

/**
 * Helper to check if mock mode is enabled (based on env variable).
 */
export const isMockEnabled = () => {
  return import.meta.env.VITE_MOCK_AUTH === 'true';
};
