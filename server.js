const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static('.'));

const DATA_FILE = path.join(__dirname, 'scores.json');

function readScores() {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}
function writeScores(scores) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(scores, null, 2), 'utf8');
}

app.get('/api/scores', (req, res) => {
  const scores = readScores().sort((a, b) => b.score - a.score).slice(0, 20);
  res.json(scores);
});

app.post('/api/scores', (req, res) => {
  const { name, score, date } = req.body || {};
  if (typeof score !== 'number' || !Number.isFinite(score)) {
    return res.status(400).json({ error: 'invalid score' });
  }
  const scores = readScores();
  scores.push({
    name: String(name || 'Anonymous').slice(0, 24),
    score,
    date: date || Date.now()
  });
  scores.sort((a, b) => b.score - a.score);
  writeScores(scores.slice(0, 200));
  res.json({ ok: true });
});

app.get('/api/health', (req, res) => res.json({ ok: true }));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`leaderboard server on :${port}`));
