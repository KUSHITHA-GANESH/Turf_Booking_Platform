import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isMockEnabled = process.env.VITE_MOCK_AUTH === 'true';

let db = null;
let useMock = isMockEnabled;

if (!useMock) {
  const configPath = path.resolve(__dirname, '../config/firebaseAdmin.json');
  if (fs.existsSync(configPath)) {
    try {
      const require = createRequire(import.meta.url);
      const serviceAccount = require(configPath);
      if (!admin.apps.length) {
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
        });
      }
      db = getFirestore();
    } catch (e) {
      console.warn('Failed to initialize real Firebase admin. Falling back to mock auth.', e);
      useMock = true;
    }
  } else {
    console.warn('Firebase admin config file not found at server/config/firebaseAdmin.json. Falling back to mock auth.');
    useMock = true;
  }
}

/**
 * Middleware to verify Firebase ID token and attach user info (uid, email, role) to req.user.
 */
export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace(/^Bearer\s+/, '');
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  if (useMock) {
    // Return a mock user based on token
    if (token === 'mock-admin-token' || token.includes('admin')) {
      req.user = { uid: 'mock-admin-uid', email: 'admin@example.com', role: 'admin' };
    } else {
      req.user = { uid: 'mock-user-uid', email: 'user@example.com', role: 'user' };
    }
    return next();
  }

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    const userDoc = await db.collection('users').doc(decoded.uid).get();
    const userData = userDoc.exists ? userDoc.data() : {};
    req.user = { uid: decoded.uid, email: decoded.email, role: userData.role || 'user' };
    next();
  } catch (err) {
    console.error('Auth error:', err);
    return res.status(401).json({ error: 'Invalid token' });
  }
};
