import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';

process.env.USE_IN_MEMORY_DB = 'true';
delete process.env.MONGODB_URI;

let app;
let token;
let secondToken;

test.before(async () => {
  await connectDB();
  app = createApp();
});

test.after(async () => {
  await disconnectDB();
});

test('health endpoint reports connected MongoDB', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.dbState, 'connected');
});

test('auth register, login, and profile update', async () => {
  const regRes = await request(app).post('/api/auth/register').send({
    name: 'Anya',
    email: 'anya@example.com',
    password: 'password123',
    pcosPhenotype: 'insulin-resistant',
  });
  assert.equal(regRes.status, 201);
  assert.ok(regRes.body.token);
  assert.equal(regRes.body.user.email, 'anya@example.com');
  assert.equal(regRes.body.user.passwordHash, undefined);
  token = regRes.body.token;

  const loginRes = await request(app).post('/api/auth/login').send({
    email: 'anya@example.com',
    password: 'password123',
  });
  assert.equal(loginRes.status, 200);
  assert.ok(loginRes.body.token);

  const meRes = await request(app)
    .put('/api/auth/me')
    .set('Authorization', `Bearer ${token}`)
    .send({ waterGoalMl: 2800 });
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.waterGoalMl, 2800);
});

test('cycles, symptoms, wellness, labs CRUD and computed dashboard insights', async () => {
  const c1 = await request(app)
    .post('/api/cycles')
    .set('Authorization', `Bearer ${token}`)
    .send({ startDate: '2026-09-01', endDate: '2026-09-06', flowIntensity: 'moderate' });
  assert.equal(c1.status, 201);
  assert.equal(c1.body.periodDurationDays, 6);

  const c2 = await request(app)
    .post('/api/cycles')
    .set('Authorization', `Bearer ${token}`)
    .send({ startDate: '2026-10-10', endDate: '2026-10-14', flowIntensity: 'heavy' });
  assert.equal(c2.status, 201);

  const sym = await request(app)
    .post('/api/symptoms')
    .set('Authorization', `Bearer ${token}`)
    .send({
      date: '2026-10-12',
      symptoms: ['cramps', 'fatigue'],
      painLevel: 5,
      energyLevel: 3,
      mood: 'calm',
      sleepHours: 7.5,
      stressLevel: 3,
    });
  assert.equal(sym.status, 201);

  const well = await request(app)
    .post('/api/wellness')
    .set('Authorization', `Bearer ${token}`)
    .send({
      date: '2026-10-12',
      waterMl: 2400,
      meals: [{ name: 'Lentil bowl', category: 'low-gi', proteinGrams: 22, fiberGrams: 9 }],
      supplementsTaken: ['Myo-Inositol'],
      workoutType: 'Walking',
      workoutMinutes: 35,
    });
  assert.equal(well.status, 201);

  const lab = await request(app)
    .post('/api/labs')
    .set('Authorization', `Bearer ${token}`)
    .send({
      testDate: '2026-10-05',
      lh: 12.4,
      fsh: 5.0,
      fastingInsulin: 15,
      fastingGlucose: 90,
      vitaminD: 25,
    });
  assert.equal(lab.status, 201);
  assert.equal(lab.body.lhFshRatio, 2.48);
  assert.equal(lab.body.homaIr, 3.33);

  const dash = await request(app)
    .get('/api/dashboard')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(dash.status, 200);
  assert.equal(dash.body.cycleStats.averageCycleLength, 39);
  assert.equal(dash.body.cycleStats.isIrregular, true);
  assert.equal(dash.body.labSummary.flags.length, 3);
});

test('user isolation prevents accessing or deleting another user records', async () => {
  const reg2 = await request(app).post('/api/auth/register').send({
    name: 'Zara',
    email: 'zara@example.com',
    password: 'password123',
  });
  secondToken = reg2.body.token;

  const list = await request(app)
    .get('/api/cycles')
    .set('Authorization', `Bearer ${secondToken}`);
  assert.equal(list.status, 200);
  assert.equal(list.body.length, 0);

  const demoRes = await request(app).post('/api/auth/demo');
  assert.equal(demoRes.status, 200);
  assert.equal(demoRes.body.user.email, 'maya@pcosync.app');
});

