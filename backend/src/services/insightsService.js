import { CycleLog } from '../models/CycleLog.js';
import { SymptomLog } from '../models/SymptomLog.js';
import { WellnessLog } from '../models/WellnessLog.js';
import { LabResult } from '../models/LabResult.js';
import { User } from '../models/User.js';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function daysBetween(a, b) {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / MS_PER_DAY);
}

function addDays(date, days) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function computeCycleStats(cycles, targetCycleDays = 30) {
  if (!cycles.length) {
    return {
      totalCyclesLogged: 0,
      averageCycleLength: null,
      shortestCycle: null,
      longestCycle: null,
      variabilityDays: null,
      isIrregular: false,
      currentCycleDay: null,
      estimatedPhase: 'No cycle logged yet',
      predictedNextStart: null,
      predictedWindow: null,
      intervals: [],
    };
  }

  // cycles are sorted descending by startDate; compute intervals between consecutive starts
  const ascending = [...cycles].sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  const intervals = [];
  for (let i = 1; i < ascending.length; i += 1) {
    const len = daysBetween(ascending[i - 1].startDate, ascending[i].startDate);
    if (len >= 12 && len <= 120) {
      intervals.push({
        startDate: ascending[i - 1].startDate,
        endStartDate: ascending[i].startDate,
        lengthDays: len,
      });
    }
  }

  const latest = ascending[ascending.length - 1];
  const today = new Date();
  const currentCycleDay = Math.max(1, daysBetween(latest.startDate, today) + 1);

  const avgLen = intervals.length
    ? Math.round(intervals.reduce((sum, item) => sum + item.lengthDays, 0) / intervals.length)
    : targetCycleDays;

  const shortest = intervals.length ? Math.min(...intervals.map((i) => i.lengthDays)) : null;
  const longest = intervals.length ? Math.max(...intervals.map((i) => i.lengthDays)) : null;
  const variabilityDays = shortest !== null && longest !== null ? longest - shortest : 0;

  const isIrregular =
    intervals.some((i) => i.lengthDays < 21 || i.lengthDays > 35) || variabilityDays > 7;

  let estimatedPhase = 'Follicular';
  if (currentCycleDay <= (latest.periodDurationDays || 5)) {
    estimatedPhase = 'Menstrual';
  } else if (currentCycleDay >= Math.max(11, avgLen - 16) && currentCycleDay <= Math.max(16, avgLen - 11)) {
    estimatedPhase = 'Ovulatory Window';
  } else if (currentCycleDay > avgLen) {
    estimatedPhase = 'Extended / Late Luteal';
  } else if (currentCycleDay > Math.max(16, avgLen - 11)) {
    estimatedPhase = 'Luteal';
  }

  const predictedNextStart = addDays(latest.startDate, avgLen);
  const spread = Math.max(2, Math.min(7, Math.round(variabilityDays / 2) || 2));

  return {
    totalCyclesLogged: cycles.length,
    averageCycleLength: avgLen,
    shortestCycle: shortest,
    longestCycle: longest,
    variabilityDays,
    isIrregular,
    currentCycleDay,
    estimatedPhase,
    predictedNextStart,
    predictedWindow: {
      earliest: addDays(predictedNextStart, -spread),
      latest: addDays(predictedNextStart, spread),
    },
    intervals,
  };
}

function computeSymptomStats(symptoms) {
  if (!symptoms.length) {
    return {
      logsCount: 0,
      averagePain: 0,
      averageEnergy: 0,
      averageSleep: 0,
      averageStress: 0,
      topSymptoms: [],
      recentTrend: [],
    };
  }

  const counts = new Map();
  let painSum = 0;
  let energySum = 0;
  let sleepSum = 0;
  let stressSum = 0;

  for (const log of symptoms) {
    painSum += log.painLevel || 0;
    energySum += log.energyLevel || 0;
    sleepSum += log.sleepHours || 0;
    stressSum += log.stressLevel || 0;
    for (const s of log.symptoms || []) {
      counts.set(s, (counts.get(s) || 0) + 1);
    }
  }

  const n = symptoms.length;
  const topSymptoms = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({ name, count }));

  const recentTrend = [...symptoms]
    .slice(0, 7)
    .reverse()
    .map((s) => ({
      date: s.date,
      painLevel: s.painLevel,
      energyLevel: s.energyLevel,
      stressLevel: s.stressLevel,
      sleepHours: s.sleepHours,
      mood: s.mood,
    }));

  return {
    logsCount: n,
    averagePain: Number((painSum / n).toFixed(1)),
    averageEnergy: Number((energySum / n).toFixed(1)),
    averageSleep: Number((sleepSum / n).toFixed(1)),
    averageStress: Number((stressSum / n).toFixed(1)),
    topSymptoms,
    recentTrend,
  };
}

function computeWellnessStats(wellnessLogs, user) {
  if (!wellnessLogs.length) {
    return {
      logsCount: 0,
      avgWaterMl: 0,
      waterGoalMl: user?.waterGoalMl || 2500,
      totalWorkoutMinutes7d: 0,
      lowGiMealPercent: 0,
      supplementAdherencePercent: 0,
    };
  }

  const recent7 = wellnessLogs.slice(0, 7);
  const avgWaterMl = Math.round(
    recent7.reduce((sum, w) => sum + (w.waterMl || 0), 0) / recent7.length
  );
  const totalWorkoutMinutes7d = recent7.reduce((sum, w) => sum + (w.workoutMinutes || 0), 0);

  let totalMeals = 0;
  let lowGiMeals = 0;
  let supplementDays = 0;

  for (const log of recent7) {
    for (const meal of log.meals || []) {
      totalMeals += 1;
      if (meal.category === 'low-gi' || meal.category === 'balanced') {
        lowGiMeals += 1;
      }
    }
    if ((log.supplementsTaken || []).length > 0) {
      supplementDays += 1;
    }
  }

  return {
    logsCount: wellnessLogs.length,
    avgWaterMl,
    waterGoalMl: user?.waterGoalMl || 2500,
    totalWorkoutMinutes7d,
    lowGiMealPercent: totalMeals ? Math.round((lowGiMeals / totalMeals) * 100) : 0,
    supplementAdherencePercent: Math.round((supplementDays / recent7.length) * 100),
  };
}

function evaluateLatestLab(lab) {
  if (!lab) return null;
  const flags = [];
  if (typeof lab.lhFshRatio === 'number' && lab.lhFshRatio >= 2) {
    flags.push('Elevated LH:FSH ratio (>= 2.0), commonly seen in PCOS profiles.');
  }
  if (typeof lab.homaIr === 'number' && lab.homaIr >= 2.5) {
    flags.push('HOMA-IR >= 2.5 suggests possible insulin resistance.');
  }
  if (typeof lab.totalTestosterone === 'number' && lab.totalTestosterone > 48) {
    flags.push('Total testosterone above typical adult female reference (~48 ng/dL).');
  }
  if (typeof lab.vitaminD === 'number' && lab.vitaminD < 30) {
    flags.push('Vitamin D below optimal range (< 30 ng/mL).');
  }
  return { latest: lab, flags };
}

export async function buildDashboardSummary(userId) {
  const [user, cycles, symptoms, wellnessLogs, labs] = await Promise.all([
    User.findById(userId),
    CycleLog.find({ userId }).sort({ startDate: -1 }).limit(24),
    SymptomLog.find({ userId }).sort({ date: -1 }).limit(30),
    WellnessLog.find({ userId }).sort({ date: -1 }).limit(30),
    LabResult.find({ userId }).sort({ testDate: -1 }).limit(10),
  ]);

  return {
    user: user ? user.toSafeObject() : null,
    cycleStats: computeCycleStats(cycles, user?.targetCycleDays || 30),
    symptomStats: computeSymptomStats(symptoms),
    wellnessStats: computeWellnessStats(wellnessLogs, user),
    labSummary: evaluateLatestLab(labs[0] || null),
    recentCycles: cycles.slice(0, 6),
    recentSymptoms: symptoms.slice(0, 5),
    recentWellness: wellnessLogs.slice(0, 7),
    recentLabs: labs.slice(0, 5),
  };
}

