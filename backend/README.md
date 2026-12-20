# Todo App — Backend

Node.js + Express API with PostgreSQL.

## Run locally

```bash
cd backend
npm install
docker compose up -d   # starts PostgreSQL on :5432 (user/pass postgres, db "todos")
npm run dev            # API on http://localhost:3002
```

The `todos` table is created automatically on first start.
Optional: copy `.env.example` to `.env` and edit it.

## Environment variables

| Variable       | Purpose                                                  |
|----------------|----------------------------------------------------------|
| `DATABASE_URL` | PostgreSQL connection string                             |
| `PORT`         | Port to listen on (default 3002)                         |
| `CLIENT_URL`   | Frontend URL, allowed to call this API (CORS)            |

## Deploy on Render (Web Service)

Root Directory `backend` · Build `npm install` · Start `npm start`

## API

| Method | Path             | Body                          |
|--------|------------------|-------------------------------|
| GET    | /api/health      |                               |
| GET    | /api/todos       |                               |
| POST   | /api/todos       | `{ "title": "..." }`          |
| PATCH  | /api/todos/:id   | `{ "title"?, "completed"? }`  |
| DELETE | /api/todos/:id   |                               |
