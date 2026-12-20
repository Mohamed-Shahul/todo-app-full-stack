import { Router } from 'express';
import db from './db.js';

const router = Router();

// Express 4 doesn't forward rejected promises to the error handler on its own
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

const parseId = (value) => (/^\d+$/.test(value) ? Number(value) : null);

router.get('/', wrap(async (req, res) => {
  const { rows } = await db.query('SELECT * FROM todos ORDER BY id DESC');
  res.json(rows);
}));

router.post('/', wrap(async (req, res) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  if (!title) return res.status(400).json({ error: 'Title is required' });
  const { rows } = await db.query('INSERT INTO todos (title) VALUES ($1) RETURNING *', [title]);
  res.status(201).json(rows[0]);
}));

router.patch('/:id', wrap(async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(404).json({ error: 'Todo not found' });

  let title = null;
  if (req.body?.title !== undefined) {
    title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    if (!title) return res.status(400).json({ error: 'Title cannot be empty' });
  }
  const completed = req.body?.completed !== undefined ? Boolean(req.body.completed) : null;

  const { rows } = await db.query(
    `UPDATE todos
        SET title = COALESCE($1, title),
            completed = COALESCE($2, completed)
      WHERE id = $3
      RETURNING *`,
    [title, completed, id]
  );
  if (!rows.length) return res.status(404).json({ error: 'Todo not found' });
  res.json(rows[0]);
}));

router.delete('/:id', wrap(async (req, res) => {
  const id = parseId(req.params.id);
  const { rowCount } = id === null
    ? { rowCount: 0 }
    : await db.query('DELETE FROM todos WHERE id = $1', [id]);
  if (!rowCount) return res.status(404).json({ error: 'Todo not found' });
  res.status(204).end();
}));

export default router;
