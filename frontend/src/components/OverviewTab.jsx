import { Calendar, Droplets, FlaskConical, HeartPulse, Sparkles, AlertCircle } from 'lucide-react';
import { formatDate, labelize } from '../utils/format.js';
import { SymptomChart } from './SymptomChart.jsx';

export function OverviewTab({ dashboard, onNavigate }) {
  if (!dashboard) return null;
  const { user, cycleStats, symptomStats, wellnessStats, labSummary } = dashboard;
  const waterPct = Math.min(
    100,
    Math.round(((wellnessStats.avgWaterMl || 0) / (wellnessStats.waterGoalMl || 2500)) * 100)
  );

  return (
    <div className="form-stack" style={{ gap: 22 }}>
      
<section className="hero-banner">
  <div className="hero-copy">
    <div className="hero-eyebrow">
      <Sparkles size={14} />
      <span>
        Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
      </span>
    </div>

    <h2 className="hero-title">
      PCOS, <em>on your terms.</em>
    </h2>

    <p className="hero-sub">
      With the right support, lifestyle, and self-love,
      you can take charge of your health.
      {cycleStats.predictedNextStart
        ? ` Next period window starts around ${formatDate(cycleStats.predictedNextStart)}.`
        : ''}
    </p>

    <div className="hero-actions">
      <button
        type="button"
        className="btn btn-hero"
        onClick={() => onNavigate('symptoms')}
      >
        + Daily Check-In
      </button>

      <button
        type="button"
        className="btn btn-hero-ghost"
        onClick={() => onNavigate('cycles')}
      >
        Log Period / Cycle
      </button>
    </div>
  </div>

  

  <div className="cycle-ring">
    <div className="cycle-ring-num">
      {cycleStats.currentCycleDay
        ? `Day ${cycleStats.currentCycleDay}`
        : 'Ready'}
    </div>
    <div className="cycle-ring-sub">
      {cycleStats.estimatedPhase}
    </div>
  </div>
</section>


      <div className="grid-4">
        <div className="pillar-card pillar-rose">
          <div className="stat-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Cycle Tracker</span>
            <Calendar size={16} color="var(--plum)" />
          </div>
          <div className="pillar-title">
            Irregular, <em>welcome home.</em>
          </div>
          <div className="stat-value">
            {cycleStats.averageCycleLength ? `${cycleStats.averageCycleLength} days` : '—'}
          </div>
          <div className="stat-hint">
            Variability: {cycleStats.variabilityDays ?? 0} days
          </div>
          <span className={`badge ${cycleStats.isIrregular ? 'badge-amber' : 'badge-sage'}`}>
            {cycleStats.isIrregular ? 'Irregular pattern' : 'Regular window'}
          </span>
        </div>

        <div className="pillar-card pillar-cream">
          <div className="stat-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Symptoms &amp; Mood</span>
            <HeartPulse size={16} color="var(--coral)" />
          </div>
          <div className="pillar-title">
            Daily <em>check-in.</em>
          </div>
          <div className="stat-value">{symptomStats.logsCount} logs</div>
          <div className="stat-hint">
            Avg Pain: {symptomStats.averagePain}/10 • Sleep: {symptomStats.averageSleep}h
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '6px 12px', fontSize: '0.8rem', width: 'fit-content', borderRadius: 999 }}
            onClick={() => onNavigate('symptoms')}
          >
            Check In Today
          </button>
        </div>

        <div className="pillar-card pillar-sage">
          <div className="stat-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Nutrition &amp; Sync</span>
            <Droplets size={16} color="var(--sage)" />
          </div>
          <div className="pillar-title">
            Hormones <em>over calories.</em>
          </div>
          <div className="stat-value">{wellnessStats.avgWaterMl} ml</div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${waterPct}%` }} />
          </div>
          <div className="stat-hint">
            Low-GI meals: {wellnessStats.lowGiMealPercent}% • {wellnessStats.totalWorkoutMinutes7d}m active
          </div>
        </div>

        <div className="pillar-card pillar-blush">
          <div className="stat-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Pills &amp; Labs</span>
            <FlaskConical size={16} color="var(--plum)" />
          </div>
          <div className="pillar-title">
            Every pill, <em>on time.</em>
          </div>
          <div className="stat-value">{wellnessStats.supplementAdherencePercent}% days</div>
          <div className="stat-hint">
            LH:FSH {labSummary?.latest?.lhFshRatio ? `${labSummary.latest.lhFshRatio}:1` : '—'} • HOMA-IR:{' '}
            {labSummary?.latest?.homaIr ?? '—'}
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '6px 12px', fontSize: '0.8rem', width: 'fit-content', borderRadius: 999 }}
            onClick={() => onNavigate('labs')}
          >
            Open Hormone Labs
          </button>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">
            <span>7-Day Symptom &amp; Recovery Trend</span>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              onClick={() => onNavigate('symptoms')}
            >
              + Log Today
            </button>
          </div>
          <SymptomChart points={symptomStats.recentTrend} />
        </div>

        <div className="card">
          <div className="card-title">
            <span>Top PCOS Symptoms (Last 30 Logs)</span>
            <span className="badge badge-plum">Avg Sleep {symptomStats.averageSleep}h</span>
          </div>

          {symptomStats.topSymptoms.length ? (
            <div className="list-stack">
              {symptomStats.topSymptoms.map((item) => {
                const pct = Math.round((item.count / symptomStats.logsCount) * 100);
                return (
                  <div key={item.name} style={{ display: 'grid', gap: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                      <strong>{labelize(item.name)}</strong>
                      <span style={{ color: 'var(--muted)' }}>
                        {item.count} logs ({pct}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
              No symptoms logged yet. Track your energy, acne, cravings, or cramps to see patterns.
            </p>
          )}
        </div>
      </div>

      {labSummary?.flags?.length > 0 && (
        <div className="card" style={{ borderColor: 'rgba(184, 116, 30, 0.35)', background: '#fffcf7' }}>
          <div className="card-title" style={{ marginBottom: 8 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertCircle size={18} color="var(--amber)" />
              Endocrine &amp; Metabolic Insights for Your Doctor Visit
            </span>
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--text)', fontSize: '0.92rem' }}>
            {labSummary.flags.map((flag) => (
              <li key={flag} style={{ marginBottom: 4 }}>
                {flag}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

