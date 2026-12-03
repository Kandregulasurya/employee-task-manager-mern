# TaskFlow Frontend

React 19 + Vite client for the TaskFlow employee task management system.

See the [root README](../README.md) for setup, environment variables, API
endpoints and deployment instructions.

## Scripts

```bash
npm run dev      # start Vite dev server
npm run lint     # ESLint
npm run build    # production build to dist/
npm run preview  # preview the production build
```

The API base URL is read from `VITE_API_URL` and falls back to
`http://localhost:5000/api`.
