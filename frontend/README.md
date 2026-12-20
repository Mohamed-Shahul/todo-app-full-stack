# Todo App — Frontend

React + Vite.

## Run locally

Start the backend first (see `../backend/README.md`), then:

```bash
cd frontend
npm install
npm run dev            # http://localhost:5173 (calls the backend on :3002)
```

## Environment variables

| Variable       | Purpose                                                       |
|----------------|---------------------------------------------------------------|
| `VITE_API_URL` | Backend URL when deployed, e.g. `https://todo-backend.onrender.com` |

## Deploy on Render (Static Site)

Root Directory `frontend` · Build `npm install && npm run build` · Publish `dist`
