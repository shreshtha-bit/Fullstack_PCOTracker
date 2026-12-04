import { useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { api } from '../api.js';
import { formatDate, todayInputValue } from '../utils/format.js';

export function LabsTab({ labs, onRefresh }) {
  const [form, setForm] = useState({
    testDate: todayInputValue(),
    lh: '',
    fsh: '',
    totalTestosterone: '',
    fastingInsulin: '',
    fastingGlucose: '',
    amh: '',
    tsh: '',
    vitaminD: '',
    bmi: '',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = { testDate: form.testDate, notes: form.notes };
      for (const key of [
        'lh',
        'fsh',
        'totalTestosterone',
        'fastingInsulin',
        'fastingGlucose',
        'amh',
        'tsh',
        'vitaminD',
        'bmi',
      ]) {
        if (form[key] !== '') {
          payload[key] = Number(form[key]);
        }
      }
      await api.createLab(payload);
      setForm({
        testDate: todayInputValue(),
        lh: '',
        fsh: '',
        totalTestosterone: '',
        fastingInsulin: '',
        fastingGlucose: '',
        amh: '',
        tsh: '',
        vitaminD: '',
        bmi: '',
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
    await api.deleteLab(id);
    await onRefresh();
  }

  return (
    <div className="grid-split">
      <div className="card">
        <h3 className="card-title">Log Hormone &amp; Metabolic Labs</h3>
        <p style={{ color: 'var(--muted)', fontSize: '0.84rem', marginBottom: 14 }}>
          LH:FSH ratio and HOMA-IR insulin resistance index are calculated automatically on save.
        </p>
        {error && <div className="alert-banner alert-error">{error}</div>}

        <form className="form-stack" onSubmit={handleSave}>
          <div className="field">
            <label>Lab Test Date</label>
            <input
              type="date"
              required
              value={form.testDate}
              onChange={(e) => setForm({ ...form, testDate: e.target.value })}
            />
          </div>

          <div className="row-2">
            <div className="field">
              <label>LH (mIU/mL)</label>
              <input
                type="number"
                step="0.1"
                value={form.lh}
                onChange={(e) => setForm({ ...form, lh: e.target.value })}
              />
            </div>
            <div className="field">
              <label>FSH (mIU/mL)</label>
              <input
                type="number"
                step="0.1"
                value={form.fsh}
                onChange={(e) => setForm({ ...form, fsh: e.target.value })}
              />
            </div>
          </div>

          <div className="row-2">
            <div className="field">
              <label>Fasting Insulin (uIU/mL)</label>
              <input
                type="number"
                step="0.1"
                value={form.fastingInsulin}
                onChange={(e) => setForm({ ...form, fastingInsulin: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Fasting Glucose (mg/dL)</label>
              <input
                type="number"
                step="0.1"
                value={form.fastingGlucose}
                onChange={(e) => setForm({ ...form, fastingGlucose: e.target.value })}
              />
            </div>
          </div>

          <div className="row-2">
            <div className="field">
              <label>Total Testosterone (ng/dL)</label>
              <input
                type="number"
                step="0.1"
                value={form.totalTestosterone}
                onChange={(e) => setForm({ ...form, totalTestosterone: e.target.value })}
              />
            </div>
            <div className="field">
              <label>AMH (ng/mL)</label>
              <input
                type="number"
                step="0.1"
                value={form.amh}
                onChange={(e) => setForm({ ...form, amh: e.target.value })}
              />
            </div>
          </div>

          <div className="row-2">
            <div className="field">
              <label>TSH (mIU/L)</label>
              <input
                type="number"
                step="0.1"
                value={form.tsh}
                onChange={(e) => setForm({ ...form, tsh: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Vitamin D (ng/mL)</label>
              <input
                type="number"
                step="0.1"
                value={form.vitaminD}
                onChange={(e) => setForm({ ...form, vitaminD: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label>Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Cycle day of blood draw, fasting status..."
            />
          </div>

          <button className="btn btn-primary" type="submit" disabled={saving}>
            <Plus size={16} />
            {saving ? 'Saving...' : 'Save Lab Result'}
          </button>
        </form>
      </div>

      <div className="card">
        <h3 className="card-title">Lab History ({labs.length})</h3>
        <div className="list-stack">
          {labs.length === 0 && (
            <p style={{ color: 'var(--muted)' }}>No lab panels recorded yet.</p>
          )}
          {labs.map((lab) => (
            <div className="entry-row" key={lab._id}>
              <div>
                <div style={{ fontWeight: 700 }}>{formatDate(lab.testDate)}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                  {lab.lhFshRatio !== undefined && (
                    <span className={`badge ${lab.lhFshRatio >= 2 ? 'badge-amber' : 'badge-sage'}`}>
                      LH:FSH {lab.lhFshRatio}:1
                    </span>
                  )}
                  {lab.homaIr !== undefined && (
                    <span className={`badge ${lab.homaIr >= 2.5 ? 'badge-coral' : 'badge-sage'}`}>
                      HOMA-IR {lab.homaIr}
                    </span>
                  )}
                  {lab.totalTestosterone !== undefined && (
                    <span className="badge badge-plum">Testosterone {lab.totalTestosterone} ng/dL</span>
                  )}
                  {lab.vitaminD !== undefined && (
                    <span className="badge badge-sage">Vit D {lab.vitaminD} ng/mL</span>
                  )}
                </div>
                <div style={{ marginTop: 8, fontSize: '0.84rem', color: 'var(--muted)' }}>
                  {[
                    lab.lh !== undefined && `LH ${lab.lh}`,
                    lab.fsh !== undefined && `FSH ${lab.fsh}`,
                    lab.fastingInsulin !== undefined && `Insulin ${lab.fastingInsulin}`,
                    lab.fastingGlucose !== undefined && `Glucose ${lab.fastingGlucose}`,
                    lab.amh !== undefined && `AMH ${lab.amh}`,
                    lab.tsh !== undefined && `TSH ${lab.tsh}`,
                  ]
                    .filter(Boolean)
                    .join(' • ')}
                </div>
                {lab.notes && (
                  <p style={{ marginTop: 6, fontSize: '0.85rem', color: 'var(--muted)' }}>{lab.notes}</p>
                )}
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => handleDelete(lab._id)}
                title="Delete lab entry"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

