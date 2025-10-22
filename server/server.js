// server/server.js
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Armazenamento em memória (troque por DB se quiser)
const scores = []; // { name: 'Bruno', score: 1234, ts: 1699999999999 }

app.get('/scores', (req, res) => {
  const top = scores
    .sort((a,b) => b.score - a.score || a.ts - b.ts)
    .slice(0, 100);
  res.json(top);
});

app.post('/scores', (req, res) => {
  const { name, score } = req.body || {};
  if (typeof name !== 'string' || typeof score !== 'number') {
    return res.status(400).json({ ok:false, error:'name (string) e score (number) são obrigatórios' });
  }
  scores.push({ name: name.slice(0,16), score: Math.max(0, Math.floor(score)), ts: Date.now() });
  res.json({ ok: true });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log('Leaderboard server on http://localhost:' + PORT));
