import { useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { api } from '../api.js';
import { formatDate, labelize, todayInputValue } from '../utils/format.js';

const SYMPTOMS = [
  'cramps',
  'acne',
  'fatigue',
  'bloating',
  'hirsutism',
  'hair_loss',
  'cravings',
  'headache',
  'pelvic_pain',
  'breast_tenderness',
];

const MOODS = ['calm', 'happy', 'focused', 'anxious', 'irritable', 'low'];

export function SymptomsTab({ symptoms, onRefresh }) {
  const [form, setForm] = useState({
    date: todayInputValue(),
    symptoms: ['fatigue'],
    painLevel: 2,
    energyLevel: 3,
    mood: 'calm',
    sleepHours: 7.5,
    stressLevel: 2,
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function toggleSymptom(item) {
    setForm((prev) => ({
      ...prev,
      symptoms: prev.symptoms.includes(item)
        ? prev.symptoms.filter((s) => s !== item)
        : [...prev.symptoms, item],
    }));
  }

  async function handleAdd(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.createSymptom({
        ...form,
        painLevel: Number(form.painLevel),
        energyLevel: Number(form.energyLevel),
        sleepHours: Number(form.sleepHours),
        stressLevel: Number(form.stressLevel),
      });
      setForm((prev) => ({ ...prev, notes: '' }));
      await onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    await api.deleteSymptom(id);
    await onRefresh();
  }

  return (
    <div className="grid-split">
      <div className="card">
        <h3 className="card-title">Daily Symptom Check-In</h3>
        {error && <div className="alert-banner alert-error">{error}</div>}

        <form className="form-stack" onSubmit={handleAdd}>
          <div className="row-2">
            <div className="field">
              <label>Date</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Mood</label>
              <select
                value={form.mood}
                onChange={(e) => setForm({ ...form, mood: e.target.value })}
              >
                {MOODS.map((m) => (
                  <option key={m} value={m}>
                    {labelize(m)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label>Symptoms Present</label>
            <div className="chip-group">
              {SYMPTOMS.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={`chip ${form.symptoms.includes(item) ? 'selected' : ''}`}
                  onClick={() => toggleSymptom(item)}
                >
                  {labelize(item)}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label>Pain Level: {form.painLevel} / 10</label>
            <input
              type="range"
              min={0}
              max={10}
              value={form.painLevel}
              onChange={(e) => setForm({ ...form, painLevel: e.target.value })}
            />
          </div>

          <div className="row-2">
            <div className="field">
              <label>Energy (1–5): {form.energyLevel}</label>
              <input
                type="range"
                min={1}
                max={5}
                value={form.energyLevel}
                onChange={(e) => setForm({ ...form, energyLevel: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Stress (1–5): {form.stressLevel}</label>
              <input
                type="range"
                min={1}
                max={5}
                value={form.stressLevel}
                onChange={(e) => setForm({ ...form, stressLevel: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label>Sleep (hours)</label>
            <input
              type="number"
              step="0.5"
              min={0}
              max={24}
              value={form.sleepHours}
              onChange={(e) => setForm({ ...form, sleepHours: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Triggers, skin flares, digestion..."
            />
          </div>

          <button className="btn btn-primary" type="submit" disabled={saving}>
            <Plus size={16} />
            {saving ? 'Saving...' : 'Save Symptom Log'}
          </button>
        </form>
      </div>

      <div className="card">
        <h3 className="card-title">Recent Check-Ins ({symptoms.length})</h3>
        <div className="list-stack">
          {symptoms.length === 0 && (
            <p style={{ color: 'var(--muted)' }}>No symptom logs yet.</p>
          )}
          {symptoms.map((s) => (
            <div className="entry-row" key={s._id}>
              <div>
                <div style={{ fontWeight: 700 }}>{formatDate(s.date)}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                  <span className="badge badge-plum">Mood: {labelize(s.mood)}</span>
                  <span className="badge badge-coral">Pain {s.painLevel}/10</span>
                  <span className="badge badge-sage">Sleep {s.sleepHours}h</span>
                  <span className="badge badge-amber">Energy {s.energyLevel}/5</span>
                </div>
                {s.symptoms?.length > 0 && (
                  <div style={{ marginTop: 8, fontSize: '0.86rem', color: 'var(--text)' }}>
                    {s.symptoms.map(labelize).join(' • ')}
                  </div>
                )}
                {s.notes && (
                  <p style={{ marginTop: 6, fontSize: '0.85rem', color: 'var(--muted)' }}>{s.notes}</p>
                )}
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => handleDelete(s._id)}
                title="Delete symptom log"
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

