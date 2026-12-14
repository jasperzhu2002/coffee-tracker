import { route } from './_lib/http.js';
import { getStore } from './_lib/store.js';
import { validateBrew } from './_lib/validate.js';

// GET /api/brews  -> all brews, newest first
// POST /api/brews -> create a brew, returns it with id + createdAt
export default route({
  async GET(req, res) {
    const store = await getStore();
    res.status(200).json(await store.list());
  },

  async POST(req, res) {
    const { brew, error } = validateBrew(req.body);
    if (error) return res.status(400).json({ error });
    const store = await getStore();
    res.status(201).json(await store.insert(brew));
  },
});
