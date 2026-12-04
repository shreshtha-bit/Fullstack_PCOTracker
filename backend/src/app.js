import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { requireAuth } from './middleware/auth.js';
import { createUserCrudRouter } from './utils/crudRouter.js';
import { CycleLog } from './models/CycleLog.js';
import { SymptomLog } from './models/SymptomLog.js';
import { WellnessLog } from './models/WellnessLog.js';
import { LabResult } from './models/LabResult.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => {
    res.json({
      ok: true,
      service: 'pcosync-api',
      dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    });
  });

  app.get('/', (req, res) => {
    const clientUrl = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
      .split(',')[0]
      .trim();

    res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PCO Tracker — PCOS, on your terms</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,400;1,9..144,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      color: #2c1e26;
      background:
        radial-gradient(circle at 12% 16%, #f9e3ea 0%, transparent 42%),
        radial-gradient(circle at 88% 18%, #e5f2ea 0%, transparent 42%),
        radial-gradient(circle at 80% 86%, #fceee5 0%, transparent 45%),
        #faf7f3;
    }
    .shell {
      width: 100%;
      max-width: 720px;
      background: rgba(255, 255, 255, 0.94);
      border: 1px solid #eadfd6;
      border-radius: 28px;
      padding: 38px 34px;
      box-shadow: 0 20px 50px rgba(105, 48, 76, 0.08);
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .leaf {
      position: absolute;
      opacity: 0.14;
      pointer-events: none;
    }
    .leaf-tl { top: -18px; left: -18px; width: 120px; color: #3d6b52; }
    .leaf-br { bottom: -18px; right: -18px; width: 130px; color: #8c385a; transform: rotate(180deg); }
    .badge-row {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      border-radius: 999px;
      background: #f8e8ee;
      color: #8c385a;
      font-size: 0.8rem;
      font-weight: 600;
      margin-bottom: 16px;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #3d7a5a;
    }
    h1 {
      font-family: 'Fraunces', Georgia, serif;
      font-size: 2.3rem;
      font-weight: 600;
      color: #3d1d2e;
      line-height: 1.15;
      margin-bottom: 10px;
    }
    h1 em {
      font-style: italic;
      font-weight: 400;
      color: #a64168;
    }
    .quote {
      max-width: 500px;
      margin: 0 auto 26px;
      color: #6b5a63;
      font-size: 0.96rem;
      line-height: 1.6;
    }
    .mini-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
      margin-bottom: 28px;
      text-align: left;
    }
    .mini-card {
      padding: 16px;
      border-radius: 18px;
      border: 1px solid rgba(0, 0, 0, 0.05);
    }
    .mini-rose { background: linear-gradient(145deg, #b84a70, #8a2f52); color: #fff; }
    .mini-cream { background: #fdf5ee; color: #3d1d2e; }
    .mini-sage { background: #eef6f0; color: #214535; }
    .mini-blush { background: #fbf0f4; color: #472134; }
    .mini-title {
      font-family: 'Fraunces', Georgia, serif;
      font-size: 1.05rem;
      margin-bottom: 4px;
    }
    .mini-title em { font-style: italic; font-weight: 400; }
    .mini-desc {
      font-size: 0.82rem;
      opacity: 0.86;
      line-height: 1.45;
    }
    .cta {
      display: inline-block;
      padding: 13px 28px;
      border-radius: 999px;
      background: linear-gradient(135deg, #9d3b61, #c85a44);
      color: #fff;
      text-decoration: none;
      font-weight: 600;
      font-size: 0.96rem;
      box-shadow: 0 10px 24px rgba(157, 59, 97, 0.24);
      transition: transform 0.15s ease;
    }
    .cta:hover { transform: translateY(-1px); }
    .foot {
      margin-top: 18px;
      font-size: 0.8rem;
      color: #7c6b74;
    }
    @media (max-width: 560px) {
      .mini-grid { grid-template-columns: 1fr; }
      h1 { font-size: 1.85rem; }
    }
  </style>
</head>
<body>
  <main class="shell">
    <svg class="leaf leaf-tl" viewBox="0 0 120 120" fill="none">
      <path d="M18 102C30 64 60 34 102 18C90 60 60 90 18 102Z" fill="currentColor"/>
    </svg>
    <svg class="leaf leaf-br" viewBox="0 0 120 120" fill="none">
      <path d="M18 102C30 64 60 34 102 18C90 60 60 90 18 102Z" fill="currentColor"/>
    </svg>

    <div class="badge-row">
      <span class="dot"></span>
      Your PCO Tracker Care Space is Ready
    </div>

    <h1>PCOS, <em>on your terms.</em></h1>
    <p class="quote">
      With the right support, lifestyle, and self-love, you can take charge of your health — one gentle check-in at a time.
    </p>

    <section class="mini-grid">
      <div class="mini-card mini-rose">
        <div class="mini-title">Cycles &amp; <em>check-ins</em></div>
        <div class="mini-desc">Cycles, symptoms, food, supplements &amp; labs in one private place.</div>
      </div>
      <div class="mini-card mini-cream">
        <div class="mini-title">Irregular, <em>welcome home.</em></div>
        <div class="mini-desc">Built for longer cycles, skipped months, and everything in between.</div>
      </div>
      <div class="mini-card mini-sage">
        <div class="mini-title">Hormones <em>over calories.</em></div>
        <div class="mini-desc">Low-GI meals, protein, fiber, and hydration that support balance.</div>
      </div>
      <div class="mini-card mini-blush">
        <div class="mini-title">Every pill, <em>on time.</em></div>
        <div class="mini-desc">Daily supplement habits and printable summaries for doctor visits.</div>
      </div>
    </section>

    <a class="cta" href="${clientUrl}">Open PCO Tracker &rarr;</a>
    <p class="foot">Calm, private hormone &amp; cycle care</p>
  </main>
</body>
</html>`);
  });


  app.use('/api/auth', authRoutes);
  app.use('/api', requireAuth, dashboardRoutes);
  app.use('/api/cycles', requireAuth, createUserCrudRouter(CycleLog, { sortField: 'startDate' }));
  app.use('/api/symptoms', requireAuth, createUserCrudRouter(SymptomLog, { sortField: 'date' }));
  app.use('/api/wellness', requireAuth, createUserCrudRouter(WellnessLog, { sortField: 'date' }));
  app.use('/api/labs', requireAuth, createUserCrudRouter(LabResult, { sortField: 'testDate' }));

  app.use((err, req, res, _next) => {
    if (err?.name === 'ValidationError' || err?.name === 'CastError') {
      return res.status(400).json({ error: err.message });
    }
    const status = err?.status || 500;
    return res.status(status).json({ error: err?.message || 'Internal server error' });
  });

  return app;
}

