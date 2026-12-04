import bcrypt from 'bcryptjs';
import { User } from './models/User.js';
import { CycleLog } from './models/CycleLog.js';
import { SymptomLog } from './models/SymptomLog.js';
import { WellnessLog } from './models/WellnessLog.js';
import { LabResult } from './models/LabResult.js';

function daysAgo(n) {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

export async function ensureDemoUserWithData() {
  const email = 'maya@pcosync.app';
  let user = await User.findOne({ email });
  if (user) {
    return user;
  }

  const passwordHash = await bcrypt.hash('pcosync123', 10);
  user = await User.create({
    name: 'Maya Patel',
    email,
    passwordHash,
    age: 27,
    heightCm: 163,
    weightKg: 66,
    pcosPhenotype: 'insulin-resistant',
    targetCycleDays: 34,
    waterGoalMl: 2500,
    supplementsPlan: ['Myo-Inositol', 'Vitamin D3', 'Omega-3', 'Magnesium Glycinate'],
  });

  await CycleLog.insertMany([
    {
      userId: user._id,
      startDate: daysAgo(116),
      endDate: daysAgo(111),
      flowIntensity: 'moderate',
      periodDurationDays: 6,
      notes: 'Mild cramping on day 1-2',
    },
    {
      userId: user._id,
      startDate: daysAgo(81),
      endDate: daysAgo(76),
      flowIntensity: 'heavy',
      periodDurationDays: 6,
      notes: 'Longer 35-day cycle after stressful travel week',
    },
    {
      userId: user._id,
      startDate: daysAgo(45),
      endDate: daysAgo(41),
      flowIntensity: 'moderate',
      periodDurationDays: 5,
      ovulationConfirmed: true,
      notes: 'Started walking after meals consistently',
    },
    {
      userId: user._id,
      startDate: daysAgo(12),
      endDate: daysAgo(8),
      flowIntensity: 'moderate',
      periodDurationDays: 5,
      notes: 'Cycle shortened to 33 days, smoother energy',
    },
  ]);

  await SymptomLog.insertMany([
    {
      userId: user._id,
      date: daysAgo(6),
      symptoms: ['fatigue', 'bloating'],
      painLevel: 3,
      energyLevel: 3,
      mood: 'calm',
      sleepHours: 7.2,
      stressLevel: 2,
      notes: 'Better afternoon energy after high-protein breakfast',
    },
    {
      userId: user._id,
      date: daysAgo(5),
      symptoms: ['acne', 'cravings'],
      painLevel: 2,
      energyLevel: 3,
      mood: 'irritable',
      sleepHours: 6.5,
      stressLevel: 4,
      notes: 'Late work evening triggered sugar cravings',
    },
    {
      userId: user._id,
      date: daysAgo(4),
      symptoms: ['fatigue'],
      painLevel: 2,
      energyLevel: 4,
      mood: 'focused',
      sleepHours: 7.8,
      stressLevel: 2,
    },
    {
      userId: user._id,
      date: daysAgo(3),
      symptoms: ['bloating', 'headache'],
      painLevel: 4,
      energyLevel: 3,
      mood: 'anxious',
      sleepHours: 7.0,
      stressLevel: 3,
    },
    {
      userId: user._id,
      date: daysAgo(2),
      symptoms: ['acne'],
      painLevel: 1,
      energyLevel: 4,
      mood: 'happy',
      sleepHours: 8.0,
      stressLevel: 2,
    },
    {
      userId: user._id,
      date: daysAgo(1),
      symptoms: ['cravings'],
      painLevel: 1,
      energyLevel: 4,
      mood: 'calm',
      sleepHours: 7.6,
      stressLevel: 2,
    },
    {
      userId: user._id,
      date: daysAgo(0),
      symptoms: ['fatigue'],
      painLevel: 1,
      energyLevel: 5,
      mood: 'focused',
      sleepHours: 8.1,
      stressLevel: 1,
      notes: 'Feeling steady today',
    },
  ]);

  await WellnessLog.insertMany([
    {
      userId: user._id,
      date: daysAgo(4),
      waterMl: 2200,
      meals: [
        { name: 'Moong dal chilla & avocado', category: 'low-gi', proteinGrams: 24, fiberGrams: 9 },
        { name: 'Quinoa paneer bowl', category: 'balanced', proteinGrams: 30, fiberGrams: 8 },
      ],
      supplementsTaken: ['Myo-Inositol', 'Vitamin D3'],
      workoutType: 'Strength Training',
      workoutMinutes: 35,
      steps: 7800,
    },
    {
      userId: user._id,
      date: daysAgo(3),
      waterMl: 2500,
      meals: [
        { name: 'Greek yogurt, chia & berries', category: 'low-gi', proteinGrams: 22, fiberGrams: 10 },
        { name: 'Grilled salmon & greens', category: 'low-gi', proteinGrams: 34, fiberGrams: 7 },
      ],
      supplementsTaken: ['Myo-Inositol', 'Vitamin D3', 'Omega-3'],
      workoutType: 'Brisk Walk',
      workoutMinutes: 30,
      steps: 9200,
    },
    {
      userId: user._id,
      date: daysAgo(2),
      waterMl: 2400,
      meals: [
        { name: 'Tofu scramble & sourdough', category: 'balanced', proteinGrams: 26, fiberGrams: 7 },
        { name: 'Lentil soup & roasted veggies', category: 'low-gi', proteinGrams: 20, fiberGrams: 11 },
      ],
      supplementsTaken: ['Myo-Inositol', 'Omega-3', 'Magnesium Glycinate'],
      workoutType: 'Pilates',
      workoutMinutes: 40,
      steps: 8400,
    },
    {
      userId: user._id,
      date: daysAgo(1),
      waterMl: 2700,
      meals: [
        { name: 'Eggs, spinach & flaxseed toast', category: 'low-gi', proteinGrams: 25, fiberGrams: 8 },
        { name: 'Chickpea salad & tahini', category: 'low-gi', proteinGrams: 21, fiberGrams: 12 },
      ],
      supplementsTaken: ['Myo-Inositol', 'Vitamin D3', 'Omega-3', 'Magnesium Glycinate'],
      workoutType: 'Strength Training',
      workoutMinutes: 45,
      steps: 10100,
    },
  ]);

  await LabResult.create([
    {
      userId: user._id,
      testDate: daysAgo(90),
      lh: 14.2,
      fsh: 5.8,
      totalTestosterone: 54,
      fastingInsulin: 16.5,
      fastingGlucose: 94,
      amh: 6.4,
      tsh: 2.3,
      vitaminD: 24,
      bmi: 25.1,
      notes: 'Baseline endocrine panel before starting Myo-Inositol & strength routine',
    },
    {
      userId: user._id,
      testDate: daysAgo(10),
      lh: 10.6,
      fsh: 5.9,
      totalTestosterone: 43,
      fastingInsulin: 11.4,
      fastingGlucose: 89,
      amh: 5.9,
      tsh: 2.1,
      vitaminD: 36,
      bmi: 24.8,
      notes: 'Follow-up labs showing improved HOMA-IR and Vitamin D levels',
    },
  ]);

  return user;
}

