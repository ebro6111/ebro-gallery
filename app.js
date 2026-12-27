require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/bootstrap', express.static(path.join(__dirname, 'bootstrap')));

app.get('/api/images', async (req, res) => {
  try {
    const { category } = req.query;
    let sql = 'SELECT * FROM gallery_images';
    const values = [];
    if (category) {
      sql += ' WHERE category = ?';
      values.push(String(category));
    }
    const [rows] = await db.execute(sql + ' ORDER BY id', values);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

const limits = { title: 100, category: 50, image_url: 2048 };

// partial = true ከሆነ (PUT) ያልተላኩ መስኮች ይታለፋሉ
function validate(body = {}, partial = false) {
  const data = {};
  for (const [field, max] of Object.entries(limits)) {
    if (partial && body[field] === undefined) continue;
    const value = typeof body[field] === 'string' ? body[field].trim() : '';
    if (!value || value.length > max) return { error: `Invalid ${field}` };
    data[field] = value;
  }
  if (data.image_url && !/^https?:\/\/\S+$/i.test(data.image_url)) {
    return { error: 'Invalid image_url' };
  }
  if (!Object.keys(data).length) return { error: 'Nothing to update' };
  return { data };
}

// ስህተቶችን ወደ error handler ይልካል
const wrap = fn => (req, res, next) => fn(req, res).catch(next);

app.post('/api/images', wrap(async (req, res) => {
  const { data, error } = validate(req.body);
  if (error) return res.status(400).json({ error });
  const [result] = await db.execute(
    'INSERT INTO gallery_images (title, category, image_url) VALUES (?, ?, ?)',
    [data.title, data.category, data.image_url]
  );
  res.status(201).json({ id: result.insertId, ...data });
}));

app.put('/api/images/:id', wrap(async (req, res) => {
  const { data, error } = validate(req.body, true);
  if (error) return res.status(400).json({ error });
  const [rows] = await db.execute('SELECT * FROM gallery_images WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Image not found' });
  const image = { ...rows[0], ...data };
  await db.execute(
    'UPDATE gallery_images SET title = ?, category = ?, image_url = ? WHERE id = ?',
    [image.title, image.category, image.image_url, image.id]
  );
  res.json(image);
}));

app.delete('/api/images/:id', wrap(async (req, res) => {
  const [result] = await db.execute('DELETE FROM gallery_images WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ error: 'Image not found' });
  res.json({ message: 'Image deleted' });
}));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: 'Request failed' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on http://localhost:${PORT}`));