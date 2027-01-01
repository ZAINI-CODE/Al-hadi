import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight, FiGrid, FiImage, FiPlay, FiX } from 'react-icons/fi';
import Dialog from './Dialog';

function Picture({ file, eager }) {
  const [broken, setBroken] = useState(false);
  if (!file || broken) return <span className="ff-placeholder"><FiImage />Photo unavailable</span>;
  return <img src={file.src} alt={file.caption || ''} loading={eager ? 'eager' : 'lazy'} decoding="async"
    draggable="false" onError={() => setBroken(true)} />;
}

function Arrows({ move, label }) {
  return <div className="ff-arrows">
    <button type="button" aria-label={'Previous ' + label} onClick={() => move(-1)}><FiChevronLeft /></button>
    <button type="button" aria-label={'Next ' + label} onClick={() => move(1)}><FiChevronRight /></button>
  </div>;
}

// A rail owns its horizontal gesture. Individual results and open galleries support photo swipes.
function useSwipe(move) {
  const origin = useRef(null);
  return {
    onTouchStart(e) { origin.current = e.touches.length === 1 ? e.touches[0] : null; },
    onTouchCancel() { origin.current = null; },
    onTouchEnd(e) {
      if (!origin.current || e.touches.length) return;
      const x = e.changedTouches[0].clientX - origin.current.clientX;
      const y = e.changedTouches[0].clientY - origin.current.clientY;
      origin.current = null;
      if (Math.abs(x) > 36 && Math.abs(x) > Math.abs(y) * 1.4) {
        if (e.cancelable) e.preventDefault();
        move(x < 0 ? 1 : -1);
      }
    }
  };
}

export function Cover({ farm, rail, eager, children }) {
  const [current, select] = useState(0);
  const count = farm.photos.length;
  const index = current % (count || 1);
  const move = delta => select((index + count + delta) % (count || 1));
  const swipe = useSwipe(move);
  return <div className="ff-cover" {...(!rail && count > 1 ? swipe : {})}>
    <Picture key={farm.photos[index]?.src} file={farm.photos[index]} eager={eager} />
    {children}
    {count > 1 && <>
      <Arrows move={move} label={'photo of ' + farm.name} />
      <div className="ff-dots" aria-hidden="true">{Array.from({ length: Math.min(count, 5) }, (_, i) =>
        <i key={i} className={i === Math.round(index * (Math.min(count, 5) - 1) / (count - 1)) ? 'on' : ''} />)}</div>
    </>}
  </div>;
}

export default function Gallery({ farm }) {
  const [current, select] = useState(0);
  const { hash, state, pathname, search } = useLocation();
  const navigate = useNavigate();
  const media = [...farm.photos, ...farm.videos];
  const count = media.length;
  const index = current % (count || 1);
  const file = media[index];
  const open = hash === '#photos' && !!file;
  const move = delta => select(i => (i + count + delta) % (count || 1));
  const swipe = useSwipe(move);
  const strip = useRef(null);

  useEffect(() => {
    if (open) strip.current?.children[index]?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [index, open]);
  function show(i) {
    select(i);
    navigate(pathname + search + '#photos', { state: { ...state, gallery: true }, preventScrollReset: true });
  }
  function close() {
    if (state?.gallery) navigate(-1);
    else navigate(pathname + search, { replace: true, state, preventScrollReset: true });
  }

  if (!file) return <div className="ff-no-cover"><Picture /></div>;
  const preview = (item, i) => i < farm.photos.length
    ? <Picture key={item.src} file={item} eager={i === 0} />
    : <span className="ff-video-tile"><FiPlay />{item.caption || 'Play video'}</span>;
  return <section className="ff-gallery" aria-label="Photos and videos">
    <div className="ff-mosaic" data-count={Math.min(count, 5)}>
      {media.slice(0, 5).map((item, i) => <button key={item.src} onClick={() => show(i)}
        aria-label={'Open ' + (item.caption || 'photo ' + (i + 1))}>{preview(item, i)}</button>)}
    </div>
    <div className="ff-phone-gallery" {...swipe}>
      <button className="ff-photo-open" aria-label="Open full gallery" onClick={() => show(index)}>
        {preview(file, index)}
      </button>
      {count > 1 && <Arrows move={move} label="photo" />}
      <span className="ff-index">{index + 1} / {count}</span>
    </div>
    <button className="ff-show" onClick={() => show(index)}><FiGrid />{farm.videos.length ? 'Photos and videos' : 'Show all photos'}</button>
    {open && <Dialog label="Full gallery" className="ff-lightbox" onClose={close}>
      <div className="ff-viewer" onKeyDown={e => {
        if (e.target.tagName === 'VIDEO') return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          move(e.key === 'ArrowRight' ? 1 : -1);
        }
      }}>
        <div className="ff-row"><button aria-label="Close gallery" className="ff-circle" onClick={close}><FiX /></button>
          <strong>{farm.name}</strong><span>{index + 1} / {count}</span></div>
        <div className="ff-stage" {...(index < farm.photos.length ? swipe : {})}>
          {index < farm.photos.length ? <Picture key={file.src} file={file} eager /> :
            <video key={file.src} src={file.src} controls playsInline preload="metadata" aria-label={file.caption || 'Farmhouse tour'} />}
          {count > 1 && <Arrows move={move} label="media" />}
        </div>
        <p aria-live="polite">{file.caption || farm.name}</p>
        <div className="ff-thumbs" ref={strip}>
          {media.map((item, i) => <button key={item.src} aria-pressed={i === index} onClick={() => select(i)}
            aria-label={'Show ' + (item.caption || 'media ' + (i + 1))}>
            {i < farm.photos.length ? <Picture file={item} /> : <FiPlay />}
          </button>)}
        </div>
      </div>
    </Dialog>}
  </section>;
}
