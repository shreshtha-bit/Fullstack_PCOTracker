import { Printer, Download } from 'lucide-react';
import { formatDate, labelize } from '../utils/format.js';

export function ReportTab({ dashboard }) {
  if (!dashboard) return null;
  const { user, cycleStats, symptomStats, wellnessStats, labSummary } = dashboard;

  function downloadJson() {
    const blob = new Blob([JSON.stringify(dashboard, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pcosync-summary-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="form-stack" style={{ gap: 20 }}>
      <div className="card">
        <div className="card-title">
          <div>
            <h2 style={{ fontSize: '1.35rem' }}>PCO Tracker Clinical Visit Summary</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: 4 }}>
              Patient: {user?.name} • Profile: {labelize(user?.pcosPhenotype)} • Generated{' '}
              {formatDate(new Date())}
            </p>
          </div>
          <div className="no-print" style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={downloadJson}>
              <Download size={16} /> Export JSON
            </button>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              <Printer size={16} /> Print / Save PDF
            </button>
          </div>
        </div>

        <div className="grid-2" style={{ marginTop: 16 }}>
          <div className="entry-row" style={{ flexDirection: 'column' }}>
            <strong>Menstrual Cycle Overview</strong>
            <p style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
              Cycles Logged: {cycleStats.totalCyclesLogged} • Average Length:{' '}
              {cycleStats.averageCycleLength ?? '—'} days • Range:{' '}
              {cycleStats.shortestCycle && cycleStats.longestCycle
                ? `${cycleStats.shortestCycle}–${cycleStats.longestCycle} days`
                : 'N/A'}
            </p>
            <p style={{ fontSize: '0.9rem' }}>
              Pattern: {cycleStats.isIrregular ? 'Irregular / Extended variability' : 'Regular'}
            </p>
          </div>

          <div className="entry-row" style={{ flexDirection: 'column' }}>
            <strong>Lifestyle &amp; Supplement Adherence (7d)</strong>
            <p style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
              Avg Hydration: {wellnessStats.avgWaterMl} / {wellnessStats.waterGoalMl} ml • Active:{' '}
              {wellnessStats.totalWorkoutMinutes7d} mins
            </p>
            <p style={{ fontSize: '0.9rem' }}>
              Low-GI/Balanced Meals: {wellnessStats.lowGiMealPercent}% • Supplements:{' '}
              {wellnessStats.supplementAdherencePercent}% days
            </p>
          </div>
        </div>

        <div className="grid-2" style={{ marginTop: 16 }}>
          <div className="entry-row" style={{ flexDirection: 'column' }}>
            <strong>Symptom Burden ({symptomStats.logsCount} check-ins)</strong>
            <p style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
              Avg Pain: {symptomStats.averagePain}/10 • Avg Sleep: {symptomStats.averageSleep} hrs •
              Avg Stress: {symptomStats.averageStress}/5
            </p>
            <p style={{ fontSize: '0.9rem' }}>
              Most Frequent:{' '}
              {symptomStats.topSymptoms.length
                ? symptomStats.topSymptoms.map((s) => `${labelize(s.name)} (${s.count})`).join(', ')
                : 'None logged'}
            </p>
          </div>

          <div className="entry-row" style={{ flexDirection: 'column' }}>
            <strong>Latest Lab Markers</strong>
            {labSummary?.latest ? (
              <>
                <p style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                  Test Date: {formatDate(labSummary.latest.testDate)} • LH:FSH{' '}
                  {labSummary.latest.lhFshRatio ?? '—'} • HOMA-IR {labSummary.latest.homaIr ?? '—'}
                </p>
                <p style={{ fontSize: '0.9rem' }}>
                  Total Testosterone: {labSummary.latest.totalTestosterone ?? '—'} ng/dL • Vitamin D:{' '}
                  {labSummary.latest.vitaminD ?? '—'} ng/mL
                </p>
              </>
            ) : (
              <p style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>No lab panels recorded.</p>
            )}
          </div>
        </div>

        <p style={{ marginTop: 18, fontSize: '0.8rem', color: 'var(--muted)' }}>
          Disclaimer: PCO Tracker aggregates self-tracked health logs for personal insight and clinical
          discussion. It does not provide medical advice or diagnosis.
        </p>
      </div>
    </div>
  );
}

