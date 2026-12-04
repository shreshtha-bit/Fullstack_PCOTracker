import { useState } from 'react';
import { Sparkles, ShieldCheck } from 'lucide-react';
import { api } from '../api.js';

export function AuthScreen({ onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    pcosPhenotype: 'unsure',
    targetCycleDays: 32,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload =
        mode === 'login'
          ? { email: form.email, password: form.password }
          : {
            name: form.name,
            email: form.email,
            password: form.password,
            pcosPhenotype: form.pcosPhenotype,
            targetCycleDays: Number(form.targetCycleDays) || 30,
          };
      const result = mode === 'login' ? await api.login(payload) : await api.register(payload);
      onAuthSuccess(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDemo() {
    setError('');
    setLoading(true);
    try {
      const result = await api.demoLogin();
      onAuthSuccess(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }
    
        
       return (
    <div className="auth-wrap">
      <div className="auth-card" style={{ maxWidth: '520px', width: '100%', padding: '24px' }}>
        <img
          src="/images/pcos-banner.jpeg"
          alt="PCOS self care illustration"
          style={{
            width: '100%',
            height: 'auto',
            borderRadius: '14px',
            marginBottom: '20px',
            display: 'block'
          }}
        />

        

        {error && <div className="alert-banner alert-error">{error}</div>}

        <form className="form-stack" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="field">
              <label>Full Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Maya Patel"
              />
            </div>
          )}

          <div className="field">
            <label>Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </div>

          <div className="field">
            <label>Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6 characters"
            />
          </div>

          {mode === 'register' && (
            <div className="row-2">
              <div className="field">
                <label>PCOS Profile</label>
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
              <div className="field">
                <label>Typical Cycle (days)</label>
                <input
                  type="number"
                  min={21}
                  max={60}
                  value={form.targetCycleDays}
                  onChange={(e) => setForm({ ...form, targetCycleDays: e.target.value })}
                />
              </div>
            </div>
          )}

          <button className="btn btn-primary" type="submit" disabled={loading}>
            <ShieldCheck size={17} />
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div style={{ margin: '16px 0', display: 'grid', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleDemo}
            disabled={loading}
          >
            <Sparkles size={16} />
            Explore Demo Account (Maya Patel)
          </button>
        </div>

        <p style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--muted)' }}>
          {mode === 'login' ? 'New to PCO Tracker?' : 'Already have an account?'}{' '}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
            style={{
              border: 'none',
              background: 'none',
              color: 'var(--plum)',
              fontWeight: 700,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            {mode === 'login' ? 'Create an account' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}

