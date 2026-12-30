import { handleUpload } from '@vercel/blob/client';
import { isAuthenticated } from './_lib/auth.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST required.' });
  if (!isAuthenticated(req)) return res.status(401).json({ error: 'Sign in first.' });
  try {
    const result = await handleUpload({
      request: req, body: req.body,
      onBeforeGenerateToken: async pathname => {
        if (!/^venues\/[a-f0-9-]{36}\.(jpg|png|webp|mp4|webm)$/.test(pathname)) throw new Error('Invalid media.');
        const ext = pathname.split('.').pop();
        const mime = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4', webm: 'video/webm' };
        return {
          allowedContentTypes: [mime[ext]], addRandomSuffix: true,
          maximumSizeInBytes: mime[ext].startsWith('video/') ? 50000000 : 2500000,
          validUntil: Date.now() + 10 * 60 * 1000
        };
      }
    });
    return res.status(200).json(result);
  } catch {
    return res.status(400).json({ error: 'Could not authorize media. Check the format and storage connection.' });
  }
}
