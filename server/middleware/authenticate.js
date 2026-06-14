import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';

// Initialize Firebase Admin SDK if not already initialized
if (!admin.apps.length) {
  // Ensure you have a service account JSON file at server/config/firebaseAdmin.json
  admin.initializeApp({
    credential: admin.credential.cert(require('../config/firebaseAdmin.json')),
  });
}

const db = getFirestore();

/**
 * Middleware to verify Firebase ID token and attach user info (uid, email, role) to req.user.
 */
export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace(/^Bearer\s+/, '');
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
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
