import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { pool } from './db.js';

const FACE_SHAPES = ['Round', 'Square', 'Oval', 'Heart', 'Oblong', 'Diamond'];

const toCustomer = (row) => ({
  id: row.id,
  name: row.name,
  faceShape: row.face_shape,
  confidence: row.confidence === null ? 0 : Number(row.confidence),
  photoUrl: row.photo_url ?? undefined,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const isUuid = (v) =>
  typeof v === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

const app = express();
app.use(cors(process.env.CORS_ORIGIN ? { origin: process.env.CORS_ORIGIN } : undefined));
app.use(express.json({ limit: '1mb' }));

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

app.get('/api/health', wrap(async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true });
}));

// Create
app.post('/api/customers', wrap(async (req, res) => {
  const { name, faceShape, confidence = 0, photoUrl = null } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'name is required' });
  }
  if (!FACE_SHAPES.includes(faceShape)) {
    return res.status(400).json({ error: 'invalid faceShape' });
  }
  if (typeof confidence !== 'number' || confidence < 0 || confidence > 1) {
    return res.status(400).json({ error: 'confidence must be between 0 and 1' });
  }

  const { rows } = await pool.query(
    `INSERT INTO customers (name, face_shape, confidence, photo_url)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [name.trim(), faceShape, confidence, photoUrl]
  );
  res.status(201).json(toCustomer(rows[0]));
}));

// List (newest first)
app.get('/api/customers', wrap(async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM customers ORDER BY created_at DESC');
  res.json(rows.map(toCustomer));
}));

// Search by name (ilike, latest match) -> 404 ila ma l9ahch
app.get('/api/customers/search', wrap(async (req, res) => {
  const name = String(req.query.name ?? '').trim();
  if (!name) return res.status(400).json({ error: 'name is required' });

  // escape % _ \ bach ykhdmo b7al text 3adi
  const escaped = name.replace(/[\\%_]/g, (c) => `\\${c}`);
  const { rows } = await pool.query(
    `SELECT * FROM customers WHERE name ILIKE $1
     ORDER BY created_at DESC LIMIT 1`,
    [`%${escaped}%`]
  );
  if (!rows[0]) return res.status(404).json({ error: 'not found' });
  res.json(toCustomer(rows[0]));
}));

// Update
app.patch('/api/customers/:id', wrap(async (req, res) => {
  const { id } = req.params;
  if (!isUuid(id)) return res.status(400).json({ error: 'invalid id' });

  const { name, faceShape, confidence, photoUrl } = req.body ?? {};
  const sets = [];
  const values = [];
  const add = (col, val) => { values.push(val); sets.push(`${col} = $${values.length}`); };

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) return res.status(400).json({ error: 'invalid name' });
    add('name', name.trim());
  }
  if (faceShape !== undefined) {
    if (!FACE_SHAPES.includes(faceShape)) return res.status(400).json({ error: 'invalid faceShape' });
    add('face_shape', faceShape);
  }
  if (confidence !== undefined) {
    if (typeof confidence !== 'number' || confidence < 0 || confidence > 1) {
      return res.status(400).json({ error: 'confidence must be between 0 and 1' });
    }
    add('confidence', confidence);
  }
  if (photoUrl !== undefined) add('photo_url', photoUrl);

  if (!sets.length) return res.status(400).json({ error: 'nothing to update' });
  sets.push('updated_at = now()');
  values.push(id);

  const { rows } = await pool.query(
    `UPDATE customers SET ${sets.join(', ')} WHERE id = $${values.length} RETURNING *`,
    values
  );
  if (!rows[0]) return res.status(404).json({ error: 'not found' });
  res.json(toCustomer(rows[0]));
}));

// Delete
app.delete('/api/customers/:id', wrap(async (req, res) => {
  const { id } = req.params;
  if (!isUuid(id)) return res.status(400).json({ error: 'invalid id' });
  const { rowCount } = await pool.query('DELETE FROM customers WHERE id = $1', [id]);
  if (!rowCount) return res.status(404).json({ error: 'not found' });
  res.status(204).end();
}));

// Production: l-server y9dr ykhdem l-frontend (npm run build f root => dist/)
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'internal server error' });
});

const port = Number(process.env.PORT) || 3001;
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
