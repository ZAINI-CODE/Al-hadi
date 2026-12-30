// Old clients must never receive dates or time slots.
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  return res.status(410).json({ error: 'Public availability has been retired.' });
}
