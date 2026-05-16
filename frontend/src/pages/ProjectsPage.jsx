import { useAuth } from '../context/AuthContext';
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { Loading, EmptyState, ColorPicker, PROJECT_COLORS, ViewToggle, Avatar } from '../components/UI';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const toast = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    api.get('/projects').then(setProjects).finally(() => setLoading(false));
  }, []);

  // Check if opened via /projects/new route
  useEffect(() => {
    if (window.location.pathname === '/projects/new' && user?.is_global_admin) setShowCreate(true);
  }, [user]);

  const onCreate = (project) => {
    setProjects(p => [project, ...p]);
    setShowCreate(false);
    toast('Project created!');
    navigate(`/projects/${project.id}`);
  };

  const onDelete = (id) => {
    setProjects(p => p.filter(proj => proj.id !== id));
  };

  if (loading) return <Loading />;

  return (
    <div>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div className="flex" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div className="page-title">Projects</div>
            <div className="page-subtitle">{projects.length} project{projects.length !== 1 ? 's' : ''} in your workspace</div>
          </div>
          <div className="flex" style={{ alignItems: 'center', gap: 12 }}>
            <ViewToggle mode={viewMode} onChange={setViewMode} />
            {user?.is_global_admin ? (
              <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ New Project</button>
            ) : null}
          </div>
        </div>
      </div>

      {projects.length === 0 ? (
        <EmptyState icon="⬡" title="No projects yet" desc={user?.is_global_admin ? "Create your first project to get started" : "Ask your administrator to invite you to a project"}
          action={user?.is_global_admin ? <button className="btn btn-primary" onClick={() => setShowCreate(true)}>Create Project</button> : null} />
      ) : viewMode === 'grid' ? (
        <div className="projects-grid">
          {projects.map(p => <ProjectCard key={p.id} project={p} onDelete={onDelete} />)}
        </div>
      ) : (
        <div className="table-container" style={{ paddingTop: 16 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Project Name</th>
                <th>Description</th>
                <th>Progress</th>
                <th>Members</th>
                <th style={{ width: 60 }}></th>
              </tr>
            </thead>
            <tbody>
              {projects.map(p => {
                const pct = p.task_count > 0 ? Math.round((p.done_count / p.task_count) * 100) : 0;
                return (
                  <tr key={p.id}>
                    <td>
                      <Link to={`/projects/${p.id}`} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
                        <span style={{ fontWeight: 600, color: 'var(--text)' }}>{p.name}</span>
                      </Link>
                    </td>
                    <td>
                      <div style={{ fontSize: 13, color: 'var(--text2)', maxWidth: 300, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {p.description || <span style={{ color: 'var(--text3)' }}>No description</span>}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar" style={{ width: 100, background: 'var(--bg2)' }}>
                          <div className="progress-fill" style={{ width: `${pct}%`, background: p.color }}></div>
                        </div>
                        <span style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 600 }}>{pct}%</span>
                      </div>
                    </td>
                    <td>
                      <div className="avatar-stack">
                        {p.members?.slice(0, 3).map(m => <Avatar key={m.id} user={m} size={28} />)}
                        {p.members?.length > 3 && (
                          <div className="avatar" style={{ width: 28, height: 28, background: 'var(--bg3)', color: 'var(--text2)', fontSize: 11 }}>
                            +{p.members.length - 3}
                          </div>
                        )}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link to={`/projects/${p.id}`} className="btn btn-ghost btn-sm">View</Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && <CreateProjectModal onClose={() => setShowCreate(false)} onCreate={onCreate} />}
    </div>
  );
}

function ProjectCard({ project: p, onDelete }) {
  const pct = p.task_count > 0 ? Math.round((p.done_count / p.task_count) * 100) : 0;
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menuOpen]);

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm(`Delete "${p.name}"? This will remove all tasks too.`)) return;
    setDeleting(true);
    try {
      await api.delete(`/projects/${p.id}`);
      toast('Project deleted');
      onDelete(p.id);
    } catch (err) {
      toast(err.message || 'Failed to delete project');
      setDeleting(false);
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <Link to={`/projects/${p.id}`} className="project-card" style={{ '--project-color': p.color }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
          <div className="project-name">{p.name}</div>
          <span className={`role-badge ${p.my_role}`} style={{ marginLeft: 'auto' }}>{p.my_role}</span>
        </div>
        <div className="project-desc">{p.description || 'No description'}</div>
        <div className="project-meta">
          <div className="project-stats">
            <span className="project-stat">◉ {p.task_count || 0} tasks</span>
            <span className="project-stat">◈ {p.member_count || 0} members</span>
          </div>
          <span style={{ fontSize: 12, color: 'var(--text3)' }}>{pct}%</span>
        </div>
        <div className="progress-bar" style={{ '--project-color': p.color }}>
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </Link>

      {/* Kebab menu — only for admins */}
      {p.my_role === 'admin' && (
        <div ref={menuRef} style={{ position: 'absolute', top: 12, right: 12, zIndex: 10 }}>
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setMenuOpen(v => !v); }}
            style={{
              width: 28, height: 28, borderRadius: 6, border: '1px solid var(--border)',
              background: 'var(--bg2)', color: 'var(--text2)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 700, opacity: 0, transition: 'opacity 0.15s',
            }}
            className="card-menu-btn"
            title="More options"
          >⋮</button>
          {menuOpen && (
            <div style={{
              position: 'absolute', right: 0, top: 32, background: 'var(--bg2)',
              border: '1px solid var(--border2)', borderRadius: 8, minWidth: 130,
              boxShadow: 'var(--shadow)', overflow: 'hidden', zIndex: 100
            }}>
              <button
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  width: '100%', padding: '9px 14px', fontSize: 13,
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--red)', fontFamily: 'inherit', fontWeight: 500
                }}
              >
                🗑 {deleting ? 'Deleting...' : 'Delete Project'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


function CreateProjectModal({ onClose, onCreate }) {
  const [form, setForm] = useState({ name: '', description: '', color: PROJECT_COLORS[0] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Project name is required');
    setLoading(true);
    try {
      const p = await api.post('/projects', form);
      onCreate(p);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">New Project</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={submit}>
          <div className="modal-body">
            {error && <div className="error-msg">{error}</div>}
            <div className="form-group">
              <label className="label">Project Name</label>
              <input className="input" placeholder="e.g. Marketing Campaign" value={form.name} onChange={e => set('name', e.target.value)} required autoFocus />
            </div>
            <div className="form-group">
              <label className="label">Description</label>
              <textarea className="textarea" placeholder="What is this project about?" value={form.description} onChange={e => set('description', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="label">Color</label>
              <ColorPicker value={form.color} onChange={v => set('color', v)} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
