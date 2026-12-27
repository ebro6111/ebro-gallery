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

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on http://localhost:${PORT}`));