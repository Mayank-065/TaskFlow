import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Loading, StatusBadge, PriorityIcon, formatDate } from '../components/UI';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  useEffect(() => {
    api.get('/tasks/dashboard').then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  const s = data?.stats || {};
  const percent = s.total > 0 ? Math.round((s.done / s.total) * 100) : 0;

  return (
    <div className="dashboard-container">
      {/* Welcome Banner */}
      <div className="welcome-banner">
        <div className="welcome-content">
          <div className="welcome-title">Welcome back, {user?.name?.split(' ')[0]}! 👋</div>
          <div className="welcome-subtitle">Let's make today productive and achieve more.</div>
          <div className="welcome-stats">
            <div className="welcome-stat-item">
              <div className="welcome-stat-value">{percent}%</div>
              <div className="welcome-stat-label">Completed this week</div>
            </div>
            <div className="welcome-stat-item">
              <div className="welcome-stat-value">5</div>
              <div className="welcome-stat-label">Day Streak</div>
            </div>
            <div className="welcome-stat-item">
              <div className="welcome-stat-value">{s.done || 0}</div>
              <div className="welcome-stat-label">Tasks Done</div>
            </div>
          </div>
        </div>
        <div className="welcome-illustration-wrap">
          <img 
            src={isDark ? "/dark_illustration.png" : "/light_illustration.png"} 
            alt="Illustration" 
            className="welcome-illustration" 
          />
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          {/* Stat Cards */}
          <div className="stat-grid" style={{ padding: 0 }}>
            <Link to="/my-tasks" style={{ textDecoration: 'none' }}>
              <StatCard label="Total Tasks" value={s.total || 0} trend="+4%" trendUp={true} color="#6366f1" />
            </Link>
            <Link to="/my-tasks?status=todo" style={{ textDecoration: 'none' }}>
              <StatCard label="To Do" value={s.todo || 0} trend="-2%" trendUp={false} color="#f59e0b" />
            </Link>
            <Link to="/my-tasks?status=in_progress" style={{ textDecoration: 'none' }}>
              <StatCard label="In Progress" value={s.in_progress || 0} trend="+8%" trendUp={true} color="#8b5cf6" />
            </Link>
            <Link to="/my-tasks?status=done" style={{ textDecoration: 'none' }}>
              <StatCard label="Completed" value={s.done || 0} trend="+15%" trendUp={true} color="#10b981" />
            </Link>
          </div>

          {/* Task Progress Chart */}
          <div className="card">
            <div className="section-header">
              <div className="section-title">Task Progress</div>
              <div style={{ fontSize: 12, color: 'var(--text3)' }}>Weekly productivity</div>
            </div>
            <div className="area-chart-container">
              <AreaChart 
                data={[20, 20, 20, 20, 20, 28, 45]} 
                labels={['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']} 
                color={isDark ? "#007AFF" : "var(--accent)"} 
                isDark={isDark}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 24 }}>
            {/* Recent Tasks */}
            <div className="card">
              <div className="section-header">
                <div className="section-title">Recent Tasks</div>
                <Link to="/my-tasks" className="btn btn-ghost btn-sm">View all →</Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {data?.recentTasks?.map(t => (
                  <Link key={t.id} to={`/projects/${t.project_id}`} style={{ textDecoration: 'none' }}>
                    <div className="task-card" style={{ background: 'var(--bg1)', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <PriorityIcon priority={t.priority} />
                        <span className="task-title" style={{ margin: 0 }}>{t.title}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <StatusBadge status={t.status} />
                        <span style={{ fontSize: 11, color: 'var(--text3)' }}>{t.project_name}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Tasks by Priority */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="section-header">
                <div className="section-title">Tasks by Priority</div>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div className="donut-wrap" style={{ width: 160, height: 160 }}>
                  <svg className="donut-svg" width="160" height="160" viewBox="0 0 160 160">
                    <defs>
                      <linearGradient id="grad-high" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#f43f5e" />
                        <stop offset="100%" stopColor="#fb7185" />
                      </linearGradient>
                      <linearGradient id="grad-medium" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#fbbf24" />
                      </linearGradient>
                      <linearGradient id="grad-low" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#34d399" />
                      </linearGradient>
                    </defs>
                    <circle cx="80" cy="80" r="65" fill="none" stroke="var(--bg3)" strokeWidth="12" opacity="0.3" />
                    
                    {(() => {
                      const total = s.total || 1; // avoid /0
                      const pHigh = (s.high_priority || 0) / total;
                      const pMed = (s.medium_priority || 0) / total;
                      const pLow = (s.low_priority || 0) / total;
                      const circ = 408.4; // 2 * PI * 65

                      const highOffset = circ - (circ * pHigh);
                      const medOffset = circ - (circ * pMed);
                      const lowOffset = circ - (circ * pLow);

                      const highRot = -90;
                      const medRot = highRot + (pHigh * 360);
                      const lowRot = medRot + (pMed * 360);

                      return (
                        <>
                          {pHigh > 0 && <circle cx="80" cy="80" r="65" fill="none" stroke="url(#grad-high)" strokeWidth="12" strokeDasharray={circ} strokeDashoffset={highOffset} strokeLinecap="round" transform={`rotate(${highRot}, 80, 80)`} />}
                          {pMed > 0 && <circle cx="80" cy="80" r="65" fill="none" stroke="url(#grad-medium)" strokeWidth="12" strokeDasharray={circ} strokeDashoffset={medOffset} strokeLinecap="round" transform={`rotate(${medRot}, 80, 80)`} />}
                          {pLow > 0 && <circle cx="80" cy="80" r="65" fill="none" stroke="url(#grad-low)" strokeWidth="12" strokeDasharray={circ} strokeDashoffset={lowOffset} strokeLinecap="round" transform={`rotate(${lowRot}, 80, 80)`} />}
                        </>
                      );
                    })()}
                  </svg>
                  <div className="donut-text">
                    <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--text)' }}>{s.total || 0}</div>
                    <div style={{ fontSize: 10, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>Total Tasks</div>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <PriorityLegend label="High" count={s.high_priority || 0} color="#f43f5e" />
                <PriorityLegend label="Medium" count={s.medium_priority || 0} color="#f59e0b" />
                <PriorityLegend label="Low" count={s.low_priority || 0} color="#10b981" />
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Sidebar */}
        <div className="dashboard-side">
          <div className="card" style={{ height: '100%' }}>
            <div className="section-header">
              <div className="section-title">Recent Activity</div>
              <button className="btn btn-ghost btn-sm">View all</button>
            </div>
            <ActivityFeed />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, trend, trendUp, color }) {
  // Create versions of the color for background and glow
  const bgTint = `${color}10`; // 10% opacity
  const glowColor = `${color}40`; // 25% opacity for hover glow
  
  return (
    <div className="stat-card" style={{ 
      '--accent-color': color, 
      '--hover-glow': glowColor,
      background: bgTint, 
      borderTop: `4px solid ${color}`,
      borderColor: `${color}20` 
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div className="stat-label" style={{ color: `${color}cc` }}>{label}</div>
        <div className={`trend-badge ${trendUp ? 'trend-up' : 'trend-down'}`} style={{ background: `${color}15`, color }}>
          {trendUp ? '↑' : '↓'} {trend}
        </div>
      </div>
      <div className="stat-value" style={{ margin: '12px 0 4px', color, fontSize: 42 }}>{value}</div>
      <div className="stat-sub" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
        <span style={{ color: 'var(--text3)', fontSize: 12 }}>Your tasks</span>
        <div className="stat-view-link" style={{ color, fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
          View <span style={{ fontSize: 14 }}>→</span>
        </div>
      </div>
    </div>
  );
}

function ActivityFeed() {
  const activities = [
    { icon: '✅', text: 'You marked as', target: 'In Progress', sub: 'Talks LHC Task', time: '2M AGO', color: '#30d158' },
    { icon: '➕', text: 'You created', target: 'LLM POST TRAINING', sub: '', time: '1H AGO', color: '#0a84ff' },
    { icon: '👤', text: 'Admin assigned', target: 'data creation team', sub: 'to To Do', time: '2H AGO', color: '#ffd60a' },
    { icon: '📤', text: 'You submitted', target: 'fine tune', sub: 'for review', time: 'YESTERDAY', color: '#bf5af2' },
    { icon: '📝', text: 'Admin added new', target: 'guidelines', sub: 'for LLM projects', time: '1D AGO', color: '#30d158' },
  ];

  return (
    <div className="activity-list">
      {activities.map((a, i) => (
        <div key={i} className="activity-item">
          <div className="activity-icon-wrap" style={{ background: `${a.color}15`, color: a.color }}>
            {a.icon}
          </div>
          <div className="activity-content">
            <div className="activity-text">
              {a.text} <span className="activity-target">{a.target}</span>
            </div>
            {a.sub && <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>{a.sub}</div>}
            <div className="activity-time">{a.time}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function PriorityLegend({ label, count, color }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg2)', borderRadius: '10px', border: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 10, height: 10, borderRadius: '3px', background: color, boxShadow: `0 0 10px ${color}40` }} />
        <span style={{ color: 'var(--text2)', fontWeight: 600, fontSize: 13 }}>{label}</span>
      </div>
      <div style={{ background: `${color}15`, color: color, padding: '2px 8px', borderRadius: '6px', fontSize: 11, fontWeight: 800 }}>
        {count}
      </div>
    </div>
  );
}
function AreaChart({ data, labels, color, isDark }) {
  const max = Math.max(...data, 100);
  const width = 1000;
  const height = 300;
  
  // Create smooth bezier path
  const points = data.map((v, i) => ({
    x: (i / (data.length - 1)) * width,
    y: height - (v / max) * height
  }));

  const pathData = points.reduce((acc, point, i, a) => {
    if (i === 0) return `M ${point.x},${point.y}`;
    const p0 = a[i - 1];
    const cp1x = p0.x + (point.x - p0.x) / 2;
    const cp2x = p0.x + (point.x - p0.x) / 2;
    return `${acc} C ${cp1x},${p0.y} ${cp2x},${point.y} ${point.x},${point.y}`;
  }, '');

  const areaData = `${pathData} L ${width},${height} L 0,${height} Z`;

  return (
    <div className="area-chart">
      <div className="chart-grid">
        <div className="grid-line" style={{ top: '0%' }} />
        <div className="grid-line" style={{ top: '50%' }} />
        <div className="grid-line" style={{ top: '100%' }} />
      </div>
      <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id={`chartGradient-${isDark ? 'dark' : 'light'}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.12" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaData} fill={`url(#chartGradient-${isDark ? 'dark' : 'light'})`} />
        <path
          d={pathData}
          fill="none"
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="chart-line-anim"
        />
      </svg>
      <div className="chart-labels">
        {labels.map((l, i) => <span key={i}>{l}</span>)}
      </div>
    </div>
  );
}
