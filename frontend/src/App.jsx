import { useState, useRef, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { Modal } from './components/UI';
import { api } from './utils/api';
import Sidebar from './components/Sidebar';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetail from './pages/ProjectDetail';
import MyTasks from './pages/MyTasks';

import { formatDate } from './components/UI';

function GlobalActions() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const { toast } = useToast();
  const isDark = theme === 'dark';
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [projects, setProjects] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', project_id: '', priority: 'medium', due_date: '' });
  const panelRef = useRef(null);

  // Fetch projects for selection if the task modal is ever used
  useEffect(() => {
    if (taskModalOpen && user) {
      api.get('/projects').then(setProjects).catch(() => toast.error('Failed to load projects'));
    }
  }, [taskModalOpen, user, toast]);

  // Fetch notifications
  useEffect(() => {
    if (user) {
      api.get('/notifications').then(setNotifications).catch(console.error);
    }
  }, [user]);

  // Close on click outside
  useEffect(() => {
    if (!notifOpen) return;
    const handler = (e) => { if (panelRef.current && !panelRef.current.contains(e.target)) setNotifOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [notifOpen]);

  const unreadCount = notifications.filter(n => n.unread).length;
  const markAllRead = () => {
    api.put('/notifications/read').then(() => {
      setNotifications(ns => ns.map(n => ({ ...n, unread: 0 })));
    }).catch(console.error);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title || !newTask.project_id) return toast.error('Please fill all fields');
    try {
      await api.post('/tasks', newTask);
      toast.success('Task created successfully');
      setTaskModalOpen(false);
      setNewTask({ title: '', project_id: '', priority: 'medium', due_date: '' });
      window.location.reload(); 
    } catch (err) {
      toast.error('Failed to create task');
    }
  };

  if (!user) return null;

  return (
    <div className="global-header" ref={panelRef}>
      <div className="global-search" style={{ visibility: 'hidden' }}>
      </div>

      <div className="header-right">
        {/* Notification button */}
        <button
          className={`notification-btn ${notifOpen ? 'active' : ''}`}
          title="Notifications"
          onClick={() => setNotifOpen(v => !v)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none">
            <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.62 5.36 6 7.93 6 11v5l-2 2v1h16v-1l-2-2z"/>
          </svg>
          {unreadCount > 0 && <span className="notification-dot" />}
        </button>

        {/* Task Modal (Keeping for future use or if called from other components) */}
        <Modal isOpen={taskModalOpen} onClose={() => setTaskModalOpen(false)} title="Create New Task">
          <form onSubmit={handleCreateTask} style={{ padding: '20px' }}>
            <div className="form-group">
              <label className="form-label">Task Title</label>
              <input 
                type="text" 
                className="form-input" 
                value={newTask.title} 
                onChange={e => setNewTask({...newTask, title: e.target.value})} 
                placeholder="What needs to be done?"
              />
            </div>
            <div className="form-group" style={{ marginTop: 12 }}>
              <label className="form-label">Project</label>
              <select 
                className="form-input" 
                value={newTask.project_id} 
                onChange={e => setNewTask({...newTask, project_id: e.target.value})}
              >
                <option value="">Select a project</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="input-row" style={{ marginTop: 12 }}>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-input" value={newTask.priority} onChange={e => setNewTask({...newTask, priority: e.target.value})}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input type="date" className="form-input" value={newTask.due_date} onChange={e => setNewTask({...newTask, due_date: e.target.value})} />
              </div>
            </div>
            <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button type="button" className="btn btn-ghost" onClick={() => setTaskModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create Task</button>
            </div>
          </form>
        </Modal>

        {/* Notification panel */}
        {notifOpen && (
          <div className="notif-panel">
            <div className="notif-panel-header">
              <span className="notif-panel-title">Notifications</span>
              {unreadCount > 0 && (
                <button className="notif-mark-read" onClick={markAllRead}>Mark all as read</button>
              )}
            </div>
            <div className="notif-list">
              {notifications.map(n => (
                <div key={n.id} className={`notif-item ${n.unread ? 'unread' : ''}`}>
                  <span className="notif-icon">{n.icon}</span>
                  <div className="notif-body">
                    <div className="notif-title">{n.title}</div>
                    <div className="notif-desc">{n.desc}</div>
                    <div className="notif-time">{formatDate(n.created_at)}</div>
                  </div>
                  {n.unread && <span className="notif-unread-dot" />}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Theme toggle */}
        <div className={`theme-switch ${isDark ? 'dark' : 'light'}`} onClick={toggleTheme} title={`Switch to ${isDark ? 'light' : 'dark'} mode`}>
          <div className="theme-switch-thumb">
            <span className="thumb-icon">
              {isDark ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#f0c040" stroke="none">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="4"/>
                  <line x1="12" y1="2" x2="12" y2="4"/>
                  <line x1="12" y1="20" x2="12" y2="22"/>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                  <line x1="2" y1="12" x2="4" y2="12"/>
                  <line x1="20" y1="12" x2="22" y2="12"/>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                </svg>
              )}
            </span>
          </div>
        </div>

        {/* User Profile Info (Top Right) */}
        {user && (
          <div className="header-user">
            <div className="header-user-info">
              <div className="header-user-name">{user.name.replace(' (Admin)', '')}</div>
              <div className="header-user-role">{user.is_global_admin ? 'ADMIN' : 'MEMBER'}</div>
            </div>
            <div className="header-user-avatar" style={{ background: user.avatar_color || 'var(--accent)' }}>
              {user.name?.charAt(0)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return !user ? children : <Navigate to="/dashboard" />;
}

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return null;
  if (!user) return <Navigate to="/login" state={{ from: location }} />;
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <GlobalActions />
            <Routes>
              <Route path="/login" element={<PublicRoute><AuthPage /></PublicRoute>} />
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
              <Route path="/projects" element={<PrivateRoute><ProjectsPage /></PrivateRoute>} />
              <Route path="/projects/new" element={<PrivateRoute><ProjectsPage /></PrivateRoute>} />
              <Route path="/projects/:id" element={<PrivateRoute><ProjectDetail /></PrivateRoute>} />
              <Route path="/my-tasks" element={<PrivateRoute><MyTasks /></PrivateRoute>} />
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
