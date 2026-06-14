// src/server/routes/train.js
import express from 'express';
const router = express.Router();

// Placeholder training handler – replace with real training logic.
router.post('/', async (req, res) => {
  const { operatingHoursFrom, operatingHoursTo } = req.body;
  console.log('[TRAIN] Received training trigger with hours:', operatingHoursFrom, operatingHoursTo);
  // TODO: invoke actual training script / ML service here.
  res.json({ status: 'training_started', hours: { operatingHoursFrom, operatingHoursTo } });
});

export default router;
