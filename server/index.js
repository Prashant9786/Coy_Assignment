import express from 'express';
import cors from 'cors';
import { load, save, createSeed } from './db.js';

const app = express();
app.use(cors());
app.use(express.json());

// Remove private fields before anything leaves the server.
const toPublic = ({ likesMe, ...rest }) => rest;

app.get('/feed', (req, res) => {
  const db = load();
  const feed = db.profiles.filter((p) => !db.swipes[p.id]).map(toPublic);
  res.json(feed);
});

app.post('/swipe', (req, res) => {
  const { profileId, direction } = req.body || {};
  if (!['like', 'pass'].includes(direction)) {
    return res.status(400).json({ error: 'direction must be "like" or "pass"' });
  }
  const db = load();
  const profile = db.profiles.find((p) => p.id === Number(profileId));
  if (!profile) return res.status(404).json({ error: 'Profile not found' });
  if (db.swipes[profile.id]) {
    return res.status(409).json({ error: 'Already swiped on this profile' });
  }

  db.swipes[profile.id] = direction;
  const match = direction === 'like' && profile.likesMe === true;
  if (match) db.matches.push({ profileId: profile.id, matchedAt: new Date().toISOString() });
  save(db);

  // A match is only revealed in the same response that creates it.
  res.json({ match, profile: match ? toPublic(profile) : undefined });
});

app.get('/matches', (req, res) => {
  const db = load();
  const list = db.matches
    .map((m) => {
      const p = db.profiles.find((x) => x.id === m.profileId);
      return p ? { ...toPublic(p), matchedAt: m.matchedAt } : null;
    })
    .filter(Boolean)
    .reverse();
  res.json(list);
});

// Demo helper only: lets you restart the demo without deleting files.
app.post('/reset', (req, res) => {
  save(createSeed());
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
