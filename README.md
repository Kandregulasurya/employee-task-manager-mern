# TaskFlow — Employee Task Management System

A full-stack task management workspace with role-based dashboards for HR and
employees. HR creates and assigns work; employees track it on a drag-and-drop
board with touch-friendly status controls on mobile.

## Tech stack

| Layer    | Technology                                      |
| -------- | ----------------------------------------------- |
| Frontend | React 19, Vite 7, React Router 7, Recharts       |
| Styling  | Hand-written CSS design system (responsive)     |
| Backend  | Node.js, Express 5, Mongoose 9                  |
| Auth     | JWT (Bearer tokens), bcrypt password hashing    |
| Database | MongoDB Atlas                                   |
| UX       | react-toastify, react-icons                     |

## Features

- Email/password registration and login with JWT authentication.
- Role-based access control (`HR` and `Employee`).
- HR dashboard: create, edit, assign, re-status, search, filter and delete tasks.
- Employee dashboard: kanban board with drag-and-drop plus mobile status buttons.
- Live task analytics with a completion rate.
- Responsive layouts for desktop, laptop, tablet and phones.
- Skeleton loaders, empty states, inline validation, toasts and accessible modals.
- Accessible forms, keyboard focus states, skip link, ARIA labels and reduced-motion support.

## Project structure

```
backend/
  config/         MongoDB connection
  controllers/    auth, task and user logic
  middleware/     JWT protect + role authorize
  models/         User and Task schemas
  routes/         REST endpoints
  server.js       Express app + CORS + error handling
frontend/
  src/
    api/          Axios instance + interceptors
    components/   Navbar, PrivateRoute, ConfirmDialog, ErrorBoundary
    constants/    Shared task status config
    context/      Auth provider and hook
    pages/        Login, Register, HRDashboard, EmployeeDashboard, NotFound
    styles/       Page-level CSS
    utils/        API error + date helpers
```

## Local setup

### 1. Backend

```bash
cd backend
npm install
# copy .env.example to .env and fill in MONGO_URI / JWT_SECRET
npm run dev      # nodemon, http://localhost:5000
```

`.env` values:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173,https://your-frontend-domain.com
```

`CLIENT_URL` is a comma-separated allow-list of browser origins. Localhost and
private-network origins are also permitted automatically for device testing.

### 2. Frontend

```bash
cd frontend
npm install
# copy .env.example to .env if the API is not on localhost:5000
npm run dev      # http://localhost:5173
```

`.env` values:

```env
VITE_API_URL=http://localhost:5000/api
```

## API endpoints

| Method | Endpoint             | Access   | Description                     |
| ------ | -------------------- | -------- | ------------------------------- |
| GET    | `/api/health`        | Public   | Health + database status        |
| POST   | `/api/auth/register` | Public   | Create account (returns token)  |
| POST   | `/api/auth/login`    | Public   | Sign in                         |
| GET    | `/api/tasks`         | HR       | List all tasks                  |
| POST   | `/api/tasks`         | HR       | Create a task                   |
| PUT    | `/api/tasks/:id`     | HR/owner | Update task / employee status   |
| DELETE | `/api/tasks/:id`     | HR       | Delete a task                   |
| GET    | `/api/tasks/my`      | Employee | List the signed-in user's tasks |
| GET    | `/api/users`         | HR       | List employees                  |

## Quality checks

```bash
# Frontend
cd frontend
npm run lint
npm run build

# Backend syntax check
cd backend
node --check server.js
```

## Deployment

1. Deploy `backend` to a Node host (Render, Railway, Fly.io, etc.).
   Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` and `PORT` in the host dashboard.
2. Deploy `frontend` to a static host (Render, Netlify, Vercel, etc.) with
   `VITE_API_URL` pointing at the deployed API (including `/api`).
3. Configure SPA rewrites so unknown paths fall back to `index.html`.

> **Security note:** never commit `.env` files. The examples above are safe to
> share; real secrets should be stored in your hosting provider's environment
> settings.
