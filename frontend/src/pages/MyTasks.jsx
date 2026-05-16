import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../utils/api';
import { Loading, StatusBadge, PriorityIcon, formatDate, isOverdue, EmptyState, ViewToggle } from '../components/UI';

const FILTERS = ['all', 'todo', 'in_progress', 'review', 'done'];

export default function MyTasks() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFilter = searchParams.get('status') || 'all';
  
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(initialFilter);
  const [sort, setSort] = useState('due_date');
  const [viewMode, setViewMode] = useState('list');

  useEffect(() => {
    const status = searchParams.get('status');
    if (status && FILTERS.includes(status)) {
      setFilter(status);
    } else if (!status) {
      setFilter('all');
    }
  }, [searchParams]);

  const handleFilterChange = (f) => {
    setFilter(f);
    if (f === 'all') {
      searchParams.delete('status');
    } else {
      searchParams.set('status', f);
    }
    setSearchParams(searchParams);
  };

  useEffect(() => {
    api.get('/tasks/my').then(setTasks).finally(() => setLoading(false));
  }, []);

  const filtered = tasks
    .filter(t => filter === 'all' || t.status === filter)
    .sort((a, b) => {
      if (sort === 'due_date') {
        if (!a.due_date && !b.due_date) return 0;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date) - new Date(b.due_date);
      }
      if (sort === 'priority') {
        const p = { high: 0, medium: 1, low: 2 };
        return (p[a.priority] ?? 1) - (p[b.priority] ?? 1);
      }
      return new Date(b.created_at) - new Date(a.created_at);
    });

  if (loading) return <Loading />;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="page-title">My Tasks</div>
          <div className="page-subtitle">{tasks.length} tasks assigned to you across all projects</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <span style={{ fontSize: 13, color: 'var(--text3)', fontWeight: 600, marginLeft: 12 }}>Sort by</span>
          <div style={{ position: 'relative' }}>
            <select 
              className="select" 
              style={{ 
                width: 'auto', 
                minWidth: 140,
                height: 38, 
                fontSize: 13, 
                borderRadius: '10px', 
                padding: '0 32px 0 12px',
                background: 'var(--bg1)',
                border: '1px solid var(--border)',
                cursor: 'pointer',
                appearance: 'none',
                fontWeight: 600,
                color: 'var(--text)'
              }} 
              value={sort} 
              onChange={e => setSort(e.target.value)}
            >
              <option value="due_date">Due Date</option>
              <option value="priority">Priority</option>
              <option value="created">Created</option>
            </select>
            <div style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', fontSize: 10, opacity: 0.5, color: 'var(--text)' }}>
              ▼
            </div>
          </div>
        </div>
      </div>

      <div className="section" style={{ paddingTop: 16, paddingBottom: 0 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="tabs">
            {FILTERS.map(f => (
              <button key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => handleFilterChange(f)}>
                {f === 'all' ? 'All' : f === 'todo' ? 'To Do' : f === 'in_progress' ? 'In Progress' : f === 'review' ? 'Review' : 'Done'}
                <span style={{ marginLeft: 6, background: filter === f ? 'var(--accent)' : 'var(--bg3)', color: filter === f ? 'white' : 'var(--text2)', padding: '1px 6px', borderRadius: '4px', fontSize: 10, fontWeight: 700 }}>
                  {f === 'all' ? tasks.length : tasks.filter(t => t.status === f).length}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="◉" title="No tasks found" desc={filter === 'all' ? "You have no tasks assigned yet" : `No ${filter.replace('_', ' ')} tasks`} />
      ) : viewMode === 'list' ? (
        <div className="table-container" style={{ paddingTop: 16 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Project</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => {
                const overdue = isOverdue(t.due_date) && t.status !== 'done';
                return (
                  <tr key={t.id}>
                    <td>
                      <Link to={`/projects/${t.project_id}`} style={{ textDecoration: 'none' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 6 }}>
                          <PriorityIcon priority={t.priority} />
                          {t.title}
                        </div>
                        {t.description && <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{t.description.slice(0, 60)}{t.description.length > 60 ? '…' : ''}</div>}
                      </Link>
                    </td>
                    <td>
                      <Link to={`/projects/${t.project_id}`} style={{ textDecoration: 'none' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div style={{ width: 8, height: 8, borderRadius: '50%', background: t.project_color, flexShrink: 0 }} />
                          <span style={{ fontSize: 13, color: 'var(--text2)' }}>{t.project_name}</span>
                        </div>
                      </Link>
                    </td>
                    <td><StatusBadge status={t.status} /></td>
                    <td>
                      <span style={{ fontSize: 12, fontWeight: 700, textTransform: 'capitalize' }} className={`priority-${t.priority}`}>
                        {t.priority}
                      </span>
                    </td>
                    <td>
                      {t.due_date ? (
                        <span style={{ fontSize: 13, color: overdue ? 'var(--red)' : 'var(--text3)', fontWeight: overdue ? 600 : 400 }}>
                          {overdue && '⚠ '}{formatDate(t.due_date)}
                        </span>
                      ) : <span style={{ color: 'var(--text3)', fontSize: 13 }}>—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="projects-grid" style={{ paddingTop: 16 }}>
          {filtered.map(t => {
            const overdue = isOverdue(t.due_date) && t.status !== 'done';
            return (
              <div key={t.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, position: 'relative' }}>
                <Link to={`/projects/${t.project_id}`} style={{ textDecoration: 'none', color: 'inherit', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text3)', fontWeight: 600 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: t.project_color }} />
                      {t.project_name}
                    </div>
                    <StatusBadge status={t.status} />
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text)', marginBottom: 6 }}>
                    {t.title}
                  </div>
                  {t.description && (
                    <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.5, marginBottom: 12, flex: 1 }}>
                      {t.description.length > 100 ? t.description.slice(0, 100) + '...' : t.description}
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <PriorityIcon priority={t.priority} />
                      <span style={{ fontSize: 12, fontWeight: 700, textTransform: 'capitalize' }} className={`priority-${t.priority}`}>
                        {t.priority}
                      </span>
                    </div>
                    {t.due_date && (
                      <span style={{ fontSize: 12, color: overdue ? 'var(--red)' : 'var(--text3)', fontWeight: overdue ? 600 : 500 }}>
                        {overdue && '⚠ '}{formatDate(t.due_date)}
                      </span>
                    )}
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


