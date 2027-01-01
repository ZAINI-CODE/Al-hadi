import { useState } from 'react';
import { FiArrowLeft, FiArrowRight, FiPlay } from 'react-icons/fi';

export function Cover({ farm, eager }) {
  const photo = farm.photos[0];
  if (!photo) return <div className="ff-placeholder"><img src="/mark.svg" alt="" />Photos coming soon</div>;
  return <img src={photo.src} alt={photo.caption || farm.name} loading={eager ? 'eager' : 'lazy'} />;
}

export default function Gallery({ farm }) {
  const [selected, setIndex] = useState(0);
  const media = [...farm.photos, ...farm.videos];
  if (!media.length) return <Cover farm={farm} />;
  const index = selected % media.length;
  const item = media[index];
  const move = step => setIndex(i => (i + step + media.length) % media.length);
  return <section className="ff-gallery" aria-label="Photo and video gallery">
    <div className="ff-stage">
      {index < farm.photos.length ? <img key={item.src} src={item.src} alt={item.caption || farm.name} /> :
        <video key={item.src} src={item.src} controls playsInline preload="metadata" aria-label={item.caption || 'Farmhouse tour'} />}
      {media.length > 1 && <div className="ff-arrows">
        <button aria-label="Previous media" onClick={() => move(-1)}><FiArrowLeft /></button>
        <button aria-label="Next media" onClick={() => move(1)}><FiArrowRight /></button>
      </div>}
    </div>
    <div className="ff-caption" aria-live="polite">{item.caption || farm.name}<span>{index + 1} / {media.length}</span></div>
    <div className="ff-thumbs">
      {media.map((file, i) => <button key={file.src} aria-pressed={index === i} onClick={() => setIndex(i)}
        aria-label={'Show ' + (file.caption || 'media ' + (i + 1))}>
        {i < farm.photos.length ? <img loading="lazy" src={file.src} alt="" /> : <><FiPlay /> Video</>}
      </button>)}
    </div>
  </section>;
}
