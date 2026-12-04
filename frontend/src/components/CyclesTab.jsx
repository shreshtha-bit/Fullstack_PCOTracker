import { useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { api } from '../api.js';
import { formatDate, labelize, todayInputValue } from '../utils/format.js';

export function CyclesTab({ cycles, cycleStats, onRefresh }) {
  const [form, setForm] = useState({
    startDate: todayInputValue(),
    endDate: '',
    flowIntensity: 'moderate',
    ovulationConfirmed: false,
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleAdd(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.createCycle({
        startDate: form.startDate,
        endDate: form.endDate || undefined,
        flowIntensity: form.flowIntensity,
        ovulationConfirmed: form.ovulationConfirmed,
        notes: form.notes,
      });
      setForm({
        startDate: todayInputValue(),
        endDate: '',
        flowIntensity: 'moderate',
        ovulationConfirmed: false,
        notes: '',
      });
      await onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    await api.deleteCycle(id);
    await onRefresh();
  }

  return (
    <div className="grid-split">
      <div className="card">
        <h3 className="card-title">Log Period / Cycle</h3>
        {error && <div className="alert-banner alert-error">{error}</div>}
        <form className="form-stack" onSubmit={handleAdd}>
          <div className="field">
            <label>Period Start Date</label>
            <input
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Period End Date (optional)</label>
            <input
              type="date"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Flow Intensity</label>
            <select
              value={form.flowIntensity}
              onChange={(e) => setForm({ ...form, flowIntensity: e.target.value })}
            >
              <option value="spotting">Spotting</option>
              <option value="light">Light</option>
              <option value="moderate">Moderate</option>
              <option value="heavy">Heavy</option>
            </select>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
            <input
              type="checkbox"
              checked={form.ovulationConfirmed}
              onChange={(e) => setForm({ ...form, ovulationConfirmed: e.target.checked })}
            />
            Ovulation confirmed (LH surge / BBT shift)
          </label>
          <div className="field">
            <label>Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Clotting, triggers, travel, medication changes..."
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={saving}>
            <Plus size={16} />
            {saving ? 'Saving...' : 'Save Cycle Log'}
          </button>
        </form>
      </div>

      <div className="form-stack">
        {cycleStats?.predictedWindow && (
          <div className="card" style={{ background: 'var(--plum-soft)', borderColor: 'transparent' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div className="stat-label">Predicted Next Period Window</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--plum-dark)' }}>
                  {formatDate(cycleStats.predictedWindow.earliest)} –{' '}
                  {formatDate(cycleStats.predictedWindow.latest)}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="stat-label">Range Observed</div>
                <div style={{ fontWeight: 600 }}>
                  {cycleStats.shortestCycle && cycleStats.longestCycle
                    ? `${cycleStats.shortestCycle}–${cycleStats.longestCycle} days`
                    : `${cycleStats.averageCycleLength || '—'} days`}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="card">
          <h3 className="card-title">Cycle History ({cycles.length})</h3>
          <div className="list-stack">
            {cycles.length === 0 && (
              <p style={{ color: 'var(--muted)' }}>No cycle entries yet. Add your last period start date.</p>
            )}
            {cycles.map((c) => (
              <div className="entry-row" key={c._id}>
                <div>
                  <div style={{ fontWeight: 700 }}>
                    {formatDate(c.startDate)}
                    {c.endDate ? ` → ${formatDate(c.endDate)}` : ''}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                    <span className="badge badge-plum">{labelize(c.flowIntensity)} flow</span>
                    {c.periodDurationDays && (
                      <span className="badge badge-sage">{c.periodDurationDays} days</span>
                    )}
                    {c.ovulationConfirmed && (
                      <span className="badge badge-amber">Ovulation confirmed</span>
                    )}
                  </div>
                  {c.notes && (
                    <p style={{ marginTop: 8, fontSize: '0.88rem', color: 'var(--muted)' }}>{c.notes}</p>
                  )}
                </div>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => handleDelete(c._id)}
                  title="Delete cycle log"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

