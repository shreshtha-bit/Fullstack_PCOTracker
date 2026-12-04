import express from 'express';
import { buildDashboardSummary } from '../services/insightsService.js';

const router = express.Router();

router.get('/dashboard', async (req, res, next) => {
  try {
    const summary = await buildDashboardSummary(req.userId);
    res.json(summary);
  } catch (err) {
    next(err);
  }
});

router.get('/reports/summary', async (req, res, next) => {
  try {
    const summary = await buildDashboardSummary(req.userId);
    res.json({
      generatedAt: new Date().toISOString(),
      disclaimer:
        'PCO Tracker informational summary for clinical discussion. Not a medical diagnosis.',
      ...summary,
    });
  } catch (err) {
    next(err);
  }
});

export default router;

