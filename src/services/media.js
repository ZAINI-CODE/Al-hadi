import { upload } from '@vercel/blob/client';
import { resizeImageFile } from '../utils/image';

export async function uploadMedia(file, kind, report) {
  const formats = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'video/mp4': 'mp4', 'video/webm': 'webm' };
  const video = kind === 'videos';
  if (!file || !Object.hasOwn(formats, file.type) || !file.type.startsWith(video ? 'video/' : 'image/'))
    throw new Error(video ? 'Choose an MP4 or WebM.' : 'Choose a JPG, PNG or WebP.');
  if (file.size > (video ? 50000000 : 12000000)) throw new Error(video ? 'Video exceeds 50 MB.' : 'Photo exceeds 12 MB.');
  const size = kind === 'logo' ? 420 : 1800;
  const body = video ? file : await resizeImageFile(file, { maxWidth: size, maxHeight: size, quality: 0.85 });
  if (!video && body.size > 2500000) throw new Error('Try a smaller image.');
  const path = 'venues/' + crypto.randomUUID() + '.' + formats[body.type];
  const result = await upload(path, body, {
    access: 'public', handleUploadUrl: '/api/media', contentType: body.type,
    multipart: body.size > 8000000, onUploadProgress: ({ percentage }) => report(Math.round(percentage))
  });
  return result.url;
}
