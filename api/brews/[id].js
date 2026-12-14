import { route } from '../_lib/http.js';
import { getStore } from '../_lib/store.js';
import { isUuid, validateNotes } from '../_lib/validate.js';

const notFound = (res) => res.status(404).json({ error: 'Brew not found' });

// PATCH /api/brews/:id  { notes } -> updated brew
// DELETE /api/brews/:id           -> 204
export default route({
  async PATCH(req, res) {
    const { id } = req.query;
    if (!isUuid(id)) return notFound(res);
    const { notes, error } = validateNotes(req.body?.notes);
    if (error) return res.status(400).json({ error });
    const brew = await (await getStore()).updateNotes(id, notes);
    if (!brew) return notFound(res);
    res.status(200).json(brew);
  },

  async DELETE(req, res) {
    const { id } = req.query;
    if (!isUuid(id)) return notFound(res);
    const deleted = await (await getStore()).remove(id);
    if (!deleted) return notFound(res);
    res.status(204).end();
  },
});
