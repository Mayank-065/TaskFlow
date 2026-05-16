TASKFLOW - PROJECT MANAGEMENT APP

A full-stack project management app with role-based access control, task boards, dashboards, and team collaboration.

FEATURES
- Authentication: Signup/Login with JWT tokens
- Projects: Create, manage, and color-code projects
- Role-Based Access: Admin (full control) and Member roles per project
- Task Board: Kanban board + List view with drag-style status updates
- Task Details: Priority, assignee, due dates, comments
- Dashboard: Stats, overdue alerts, project progress bars
- My Tasks: All your tasks across every project, filterable & sortable
- Team Management: Invite members by email, change roles, remove members

TECH STACK
- Backend: Node.js, Express, sql.js (SQLite), JWT, bcryptjs
- Frontend: React 18, React Router v6, Vite
- Database: SQLite (via sql.js, file-persisted)

PROJECT STRUCTURE
taskflow/
  backend/           - Express API and Database logic
  frontend/          - React UI and Vite configuration
  package.json       - Project dependencies
  railway.toml       - Deployment configuration
  nixpacks.toml      - Deployment environment configuration

API ENDPOINTS

Auth
- POST /api/auth/signup - Register
- POST /api/auth/login - Login
- GET /api/auth/me - Get current user

Projects
- GET /api/projects - List my projects
- POST /api/projects - Create project
- GET /api/projects/:id - Get project + members
- PUT /api/projects/:id - Update (admin only)
- DELETE /api/projects/:id - Delete (owner only)
- POST /api/projects/:id/members - Add member (admin)
- PUT /api/projects/:id/members/:userId - Change role (admin)
- DELETE /api/projects/:id/members/:userId - Remove member (admin)

Tasks
- GET /api/tasks/dashboard - Dashboard stats
- GET /api/tasks/my - My tasks across all projects
- GET /api/tasks/project/:id - Tasks in a project
- POST /api/tasks - Create task
- PUT /api/tasks/:id - Update task
- DELETE /api/tasks/:id - Delete task
- GET /api/tasks/:id - Task detail + comments
- POST /api/tasks/:id/comments - Add comment

DEPLOYMENT
This application is fully containerized and configured for automatic deployment on Railway via the provided railway.toml and nixpacks.toml configurations.
