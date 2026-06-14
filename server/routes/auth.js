import express from 'express';
import { authenticate } from '../middleware/authenticate.js';

const router = express.Router();

// Returns the current user's profile (including role)
router.get('/me', authenticate, (req, res) => {
  const { uid, email, role } = req.user;
  res.json({ uid, email, role });
});

export default router;
