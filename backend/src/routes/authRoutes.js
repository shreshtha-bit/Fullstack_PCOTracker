import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { ensureDemoUserWithData } from '../seedData.js';

const router = express.Router();

router.post('/demo', async (req, res, next) => {
  try {
    const user = await ensureDemoUserWithData();
    const token = signToken(user._id);
    return res.json({ token, user: user.toSafeObject() });
  } catch (err) {
    return next(err);
  }
});

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, pcosPhenotype, age, heightCm, weightKg, targetCycleDays } =
      req.body;

    if (!name || !email || !password || password.length < 6) {
      return res
        .status(400)
        .json({ error: 'Name, valid email, and password (min 6 chars) are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: normalizedEmail,
      passwordHash,
      pcosPhenotype,
      age,
      heightCm,
      weightKg,
      targetCycleDays,
    });

    const token = signToken(user._id);
    return res.status(201).json({ token, user: user.toSafeObject() });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signToken(user._id);
    return res.json({ token, user: user.toSafeObject() });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json(user.toSafeObject());
  } catch (err) {
    return next(err);
  }
});

router.put('/me', requireAuth, async (req, res, next) => {
  try {
    const allowed = [
      'name',
      'age',
      'heightCm',
      'weightKg',
      'pcosPhenotype',
      'targetCycleDays',
      'waterGoalMl',
      'supplementsPlan',
    ];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const user = await User.findByIdAndUpdate(req.userId, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json(user.toSafeObject());
  } catch (err) {
    return next(err);
  }
});

export default router;
