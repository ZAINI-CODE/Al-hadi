// utils/image.js
//
// Gallery and logo images are stored as base64 data URLs directly in the
// settings record in the database (see api/_lib/kv.js) — there's no file
// storage service in this project. That's fine for a handful of photos,
// but only if each one is resized down first; an unresized phone photo can
// be 5-10MB, which would make the settings record huge. This resizes to a
// sensible max dimension and re-encodes as JPEG before it ever reaches
// LocalStorage or the network.
export function resizeImageFile(file, { maxWidth = 1400, maxHeight = 1000, quality = 0.82 } = {}) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read that file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('That file could not be read as an image.'));
      img.onload = () => {
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
