import { useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../api.js';

export function ProfileModal({ user, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: user?.name || '',
    pcosPhenotype: user?.pcosPhenotype || 'unsure',
    targetCycleDays: user?.targetCycleDays || 30,
    waterGoalMl: user?.waterGoalMl || 2500,
    supplementsText: (user?.supplementsPlan || []).join(', '),
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateMe({
        name: form.name,
        pcosPhenotype: form.pcosPhenotype,
        targetCycleDays: Number(form.targetCycleDays),
        waterGoalMl: Number(form.waterGoalMl),
        supplementsPlan: form.supplementsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      onSaved(updated);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="card-title">
          <h3>Profile &amp; PCO Tracker Goals</h3>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label>Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="field">
            <label>PCOS Phenotype</label>
            <select
              value={form.pcosPhenotype}
              onChange={(e) => setForm({ ...form, pcosPhenotype: e.target.value })}
            >
              <option value="unsure">Exploring / Unsure</option>
              <option value="insulin-resistant">Insulin-Resistant</option>
              <option value="inflammatory">Inflammatory</option>
              <option value="adrenal">Adrenal</option>
              <option value="post-pill">Post-Pill</option>
            </select>
          </div>
          <div className="row-2">
            <div className="field">
              <label>Target Cycle (days)</label>
              <input
                type="number"
                min={21}
                max={60}
                value={form.targetCycleDays}
                onChange={(e) => setForm({ ...form, targetCycleDays: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Daily Water Goal (ml)</label>
              <input
                type="number"
                min={500}
                max={6000}
                step={100}
                value={form.waterGoalMl}
                onChange={(e) => setForm({ ...form, waterGoalMl: e.target.value })}
              />
            </div>
          </div>
          <div className="field">
            <label>Supplements Plan (comma-separated)</label>
            <input
              value={form.supplementsText}
              onChange={(e) => setForm({ ...form, supplementsText: e.target.value })}
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      </div>
    </div>
  );
}

