// api/me.js
import { isAuthenticated } from './_lib/auth.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.status(200).json({ authenticated: isAuthenticated(req) });
}
