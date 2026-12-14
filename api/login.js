import { route } from './_lib/http.js';

// POST /api/login -> 204 if the X-App-Password header is right (route() checks it), 401 if not.
export default route({
  async POST(req, res) {
    res.status(204).end();
  },
});
