import { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  Activity,
  Salad,
  FlaskConical,
  FileText,
  LogOut,
  Settings,
} from 'lucide-react';
import { api, getStoredToken, setStoredToken } from './api.js';
import { AuthScreen } from './components/AuthScreen.jsx';
import { OverviewTab } from './components/OverviewTab.jsx';
import { CyclesTab } from './components/CyclesTab.jsx';
import { SymptomsTab } from './components/SymptomsTab.jsx';
import { WellnessTab } from './components/WellnessTab.jsx';
import { LabsTab } from './components/LabsTab.jsx';
import { ReportTab } from './components/ReportTab.jsx';
import { ProfileModal } from './components/ProfileModal.jsx';
import { labelize } from './utils/format.js';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'cycles', label: 'Cycle Tracker', icon: CalendarDays },
  { id: 'symptoms', label: 'Symptoms & Mood', icon: Activity },
  { id: 'wellness', label: 'Nutrition & Sync', icon: Salad },
  { id: 'labs', label: 'Hormone Labs', icon: FlaskConical },
  { id: 'report', label: 'Doctor Report', icon: FileText },
];

export function App() {
  const [token, setToken] = useState(getStoredToken);
  const [tab, setTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [cycles, setCycles] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [wellnessLogs, setWellnessLogs] = useState([]);
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState('');
  const [showProfile, setShowProfile] = useState(false);

  const loadAll = useCallback(async () => {
    if (!getStoredToken()) return;
    setLoading(true);
    setError('');
    try {
      const [dash, cyc, sym, well, labList] = await Promise.all([
        api.getDashboard(),
        api.listCycles(),
        api.listSymptoms(),
        api.listWellness(),
        api.listLabs(),
      ]);
      setDashboard(dash);
      setCycles(cyc);
      setSymptoms(sym);
      setWellnessLogs(well);
      setLabs(labList);
    } catch (err) {
      setError(err.message);
      if (err.message.toLowerCase().includes('token') || err.message.includes('Authentication')) {
        setStoredToken(null);
        setToken(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadAll();
    }
  }, [token, loadAll]);

  function handleAuthSuccess({ token: nextToken }) {
    setStoredToken(nextToken);
    setToken(nextToken);
  }

  function handleLogout() {
    setStoredToken(null);
    setToken(null);
    setDashboard(null);
  }

  if (!token) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  const user = dashboard?.user;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">P</div>
          <div>
            <div className="brand-title serif">PCO Tracker</div>
            <div className="brand-sub">PCOS, on your terms</div>
          </div>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-btn ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          {user && (
            <div style={{ padding: '0 6px' }}>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{user.name}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                {labelize(user.pcosPhenotype)} profile
              </div>
            </div>
          )}
          <button
            type="button"
            className="nav-btn"
            onClick={() => setShowProfile(true)}
            style={{ padding: '8px 10px' }}
          >
            <Settings size={17} />
            <span>Goals &amp; Profile</span>
          </button>
          <button
            type="button"
            className="nav-btn"
            onClick={handleLogout}
            style={{ padding: '8px 10px', color: 'var(--coral)' }}
          >
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <div className="topbar">
          <div>
            <h1 className="page-title">
              {NAV_ITEMS.find((n) => n.id === tab)?.label || 'Overview'}
            </h1>
            <p className="page-sub">
              Irregular, welcome home • Calm daily care for cycles, habits &amp; hormones
            </p>
          </div>
          {dashboard?.cycleStats?.estimatedPhase && (
            <span className="badge badge-plum">
              {dashboard.cycleStats.currentCycleDay
                ? `Cycle Day ${dashboard.cycleStats.currentCycleDay} • `
                : ''}
              {dashboard.cycleStats.estimatedPhase}
            </span>
          )}
        </div>

        {error && <div className="alert-banner alert-error">{error}</div>}
        {loading && !dashboard ? (
          <div className="card">Preparing your PCO Tracker space...</div>
        ) : (
          <>
            {tab === 'overview' && <OverviewTab dashboard={dashboard} onNavigate={setTab} />}
            {tab === 'cycles' && (
              <CyclesTab
                cycles={cycles}
                cycleStats={dashboard?.cycleStats}
                onRefresh={loadAll}
              />
            )}
            {tab === 'symptoms' && <SymptomsTab symptoms={symptoms} onRefresh={loadAll} />}
            {tab === 'wellness' && (
              <WellnessTab wellnessLogs={wellnessLogs} user={user} onRefresh={loadAll} />
            )}
            {tab === 'labs' && <LabsTab labs={labs} onRefresh={loadAll} />}
            {tab === 'report' && <ReportTab dashboard={dashboard} />}
          </>
        )}
      </main>

      {showProfile && user && (
        <ProfileModal
          user={user}
          onClose={() => setShowProfile(false)}
          onSaved={() => loadAll()}
        />
      )}
    </div>
  );
}

