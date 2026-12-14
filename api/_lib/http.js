import { createHash, timingSafeEqual } from 'node:crypto';

const digest = (text) => createHash('sha256').update(String(text)).digest();

/** True if `given` is the site password (APP_PASSWORD). Constant-time compare. */
function passwordMatches(given) {
  const expected = process.env.APP_PASSWORD;
  if (!expected || typeof given !== 'string') return false;
  return timingSafeEqual(digest(given), digest(expected));
}

/**
 * Wraps a Vercel-style (req, res) handler: password check, method routing, JSON errors.
 * Every request must send the site password in the X-App-Password header.
 */
export function route(methods) {
  return async function handler(req, res) {
    if (!process.env.APP_PASSWORD) {
      console.error('[api] APP_PASSWORD is not set: refusing all requests');
      return res.status(500).json({ error: 'Server is missing its password setting' });
    }
    if (!passwordMatches(req.headers['x-app-password'])) {
      return res.status(401).json({ error: 'Wrong password' });
    }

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
