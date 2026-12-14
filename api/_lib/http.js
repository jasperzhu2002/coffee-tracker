/** Wraps a Vercel-style (req, res) handler: method routing + JSON errors. */
export function route(methods) {
  return async function handler(req, res) {
    const fn = methods[req.method];
    if (!fn) {
      res.setHeader('Allow', Object.keys(methods).join(', '));
      return res.status(405).json({ error: `Method ${req.method} not allowed` });
    }
    try {
      await fn(req, res);
    } catch (err) {
      console.error('[api]', req.method, req.url, err);
      res.status(500).json({ error: 'Something went wrong on the server' });
    }
  };
}
