import { useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { api } from '../api.js';
import { formatDate, labelize, todayInputValue } from '../utils/format.js';

export function WellnessTab({ wellnessLogs, user, onRefresh }) {
  const supplementsPlan = user?.supplementsPlan?.length
    ? user.supplementsPlan
    : ['Myo-Inositol', 'Vitamin D3', 'Omega-3'];

  const [form, setForm] = useState({
    date: todayInputValue(),
    waterMl: 2000,
    mealName: '',
    mealCategory: 'low-gi',
    proteinGrams: 25,
    fiberGrams: 8,
    meals: [],
    supplementsTaken: [...supplementsPlan],
    workoutType: 'Brisk Walk',
    workoutMinutes: 30,
    steps: 8000,
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function toggleSupplement(sup) {
    setForm((prev) => ({
      ...prev,
      supplementsTaken: prev.supplementsTaken.includes(sup)
        ? prev.supplementsTaken.filter((x) => x !== sup)
        : [...prev.supplementsTaken, sup],
    }));
  }

  function addMealToDraft() {
    if (!form.mealName.trim()) return;
    setForm((prev) => ({
      ...prev,
      meals: [
        ...prev.meals,
        {
          name: prev.mealName.trim(),
          category: prev.mealCategory,
          proteinGrams: Number(prev.proteinGrams) || 0,
          fiberGrams: Number(prev.fiberGrams) || 0,
        },
      ],
      mealName: '',
    }));
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const finalMeals = form.mealName.trim()
        ? [
            ...form.meals,
            {
              name: form.mealName.trim(),
              category: form.mealCategory,
              proteinGrams: Number(form.proteinGrams) || 0,
              fiberGrams: Number(form.fiberGrams) || 0,
            },
          ]
        : form.meals;

      await api.createWellness({
        date: form.date,
        waterMl: Number(form.waterMl) || 0,
        meals: finalMeals,
        supplementsTaken: form.supplementsTaken,
        workoutType: form.workoutType,
        workoutMinutes: Number(form.workoutMinutes) || 0,
        steps: Number(form.steps) || 0,
        notes: form.notes,
      });

      setForm((prev) => ({ ...prev, mealName: '', meals: [], notes: '' }));
      await onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    await api.deleteWellness(id);
    await onRefresh();
  }

  return (
    <div className="grid-split">
      <div className="card">
        <h3 className="card-title">Nutrition, Hydration &amp; Sync</h3>
        {error && <div className="alert-banner alert-error">{error}</div>}

        <form className="form-stack" onSubmit={handleSave}>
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
              <label>Water (ml)</label>
              <input
                type="number"
                min={0}
                step={100}
                value={form.waterMl}
                onChange={(e) => setForm({ ...form, waterMl: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label>Supplements Taken</label>
            <div className="chip-group">
              {supplementsPlan.map((sup) => (
                <button
                  type="button"
                  key={sup}
                  className={`chip ${form.supplementsTaken.includes(sup) ? 'selected' : ''}`}
                  onClick={() => toggleSupplement(sup)}
                >
                  {sup}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label>Add Low-GI / Balanced Meal</label>
            <input
              value={form.mealName}
              onChange={(e) => setForm({ ...form, mealName: e.target.value })}
              placeholder="e.g., Greek yogurt, walnuts & berries"
            />
            <div className="row-2" style={{ marginTop: 6 }}>
              <select
                value={form.mealCategory}
                onChange={(e) => setForm({ ...form, mealCategory: e.target.value })}
              >
                <option value="low-gi">Low-GI</option>
                <option value="balanced">Balanced</option>
                <option value="treat">Treat / High-GI</option>
              </select>
              <button type="button" className="btn btn-secondary" onClick={addMealToDraft}>
                + Queue Meal
              </button>
            </div>
            <div className="row-2" style={{ marginTop: 6 }}>
              <input
                type="number"
                min={0}
                value={form.proteinGrams}
                onChange={(e) => setForm({ ...form, proteinGrams: e.target.value })}
                placeholder="Protein (g)"
              />
              <input
                type="number"
                min={0}
                value={form.fiberGrams}
                onChange={(e) => setForm({ ...form, fiberGrams: e.target.value })}
                placeholder="Fiber (g)"
              />
            </div>
            {form.meals.length > 0 && (
              <div style={{ marginTop: 6, fontSize: '0.84rem', color: 'var(--sage)' }}>
                Queued: {form.meals.map((m) => m.name).join(', ')}
              </div>
            )}
          </div>

          <div className="row-2">
            <div className="field">
              <label>Workout Type</label>
              <input
                value={form.workoutType}
                onChange={(e) => setForm({ ...form, workoutType: e.target.value })}
                placeholder="Strength / Pilates / Walk"
              />
            </div>
            <div className="field">
              <label>Minutes</label>
              <input
                type="number"
                min={0}
                value={form.workoutMinutes}
                onChange={(e) => setForm({ ...form, workoutMinutes: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label>Steps</label>
            <input
              type="number"
              min={0}
              step={500}
              value={form.steps}
              onChange={(e) => setForm({ ...form, steps: e.target.value })}
            />
          </div>

          <button className="btn btn-primary" type="submit" disabled={saving}>
            <Plus size={16} />
            {saving ? 'Saving...' : 'Save Daily Sync'}
          </button>
        </form>
      </div>

      <div className="card">
        <h3 className="card-title">Lifestyle History ({wellnessLogs.length})</h3>
        <div className="list-stack">
          {wellnessLogs.length === 0 && (
            <p style={{ color: 'var(--muted)' }}>No wellness logs yet.</p>
          )}
          {wellnessLogs.map((w) => (
            <div className="entry-row" key={w._id}>
              <div>
                <div style={{ fontWeight: 700 }}>{formatDate(w.date)}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                  <span className="badge badge-sage">{w.waterMl} ml water</span>
                  {w.workoutMinutes > 0 && (
                    <span className="badge badge-plum">
                      {w.workoutType || 'Movement'} • {w.workoutMinutes}m
                    </span>
                  )}
                  {w.steps > 0 && <span className="badge badge-amber">{w.steps} steps</span>}
                </div>
                {w.supplementsTaken?.length > 0 && (
                  <p style={{ marginTop: 6, fontSize: '0.85rem', color: 'var(--muted)' }}>
                    Supplements: {w.supplementsTaken.join(', ')}
                  </p>
                )}
                {w.meals?.length > 0 && (
                  <p style={{ marginTop: 4, fontSize: '0.85rem' }}>
                    Meals:{' '}
                    {w.meals
                      .map((m) => `${m.name} (${labelize(m.category)}, ${m.proteinGrams}g P)`)
                      .join(' • ')}
                  </p>
                )}
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => handleDelete(w._id)}
                title="Delete wellness log"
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

