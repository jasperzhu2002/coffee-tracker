// Local API server. Runs the same handlers Vercel will run from /api,
// so deploying later needs no changes to them.
import { config } from 'dotenv';
import express from 'express';
import brews from '../api/brews.js';
import brewById from '../api/brews/[id].js';
import login from '../api/login.js';

config({ path: '.env.local', quiet: true });

const PORT = Number(process.env.API_PORT) || 3001;
const app = express();
app.use(express.json({ limit: '100kb' }));

/** Express keeps route params in req.params; Vercel puts them in req.query. */
const withParams = (handler) => (req, res) => {
  Object.defineProperty(req, 'query', { value: { ...req.query, ...req.params } });
  return handler(req, res);
};

app.all('/api/login', login);
app.all('/api/brews', brews);
app.all('/api/brews/:id', withParams(brewById));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

app.listen(PORT, () => console.log(`[api] listening on http://localhost:${PORT}`));
