import { config } from 'dotenv';
config({ path: new URL('../.env', import.meta.url).pathname });
import express from 'express';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import todosRouter from './todos.js';
import { initDb } from './db.js';

const app = express();
const PORT = process.env.PORT || 3002;

// Allow the separately deployed frontend (CLIENT_URL) to call this API
app.use((req, res, next) => {
  if (process.env.CLIENT_URL) {
    res.set('Access-Control-Allow-Origin', process.env.CLIENT_URL);
    res.set('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(express.json());
app.use('/api/todos', todosRouter);
app.get('/api/health', (req, res) => res.json({ ok: true }));

// Serve the built frontend in production (after `npm run build`)
const clientDist = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'frontend', 'dist');
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^\/(?!api).*/, (req, res) => res.sendFile(join(clientDist, 'index.html')));
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

initDb()
  .then(() => app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`)))
  .catch((err) => {
    const reason = err.message || err.code || err.errors?.[0]?.message || String(err);
    console.error(`Could not connect to PostgreSQL: ${reason}`);
    if (err.code === 'ECONNREFUSED') {
      console.error('Is the database running? Start it with: docker compose up -d');
    }
    process.exit(1);
  });
