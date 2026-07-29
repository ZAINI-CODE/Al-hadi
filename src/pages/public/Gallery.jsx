import { useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useData } from '../../context/DataContext';
import PlaceholderImage from '../../components/PlaceholderImage';

export default function Gallery() {
  const { settings } = useData();
  const gallery = settings.gallery || [];
  const [active, setActive] = useState(null);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
      <div className="text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 mb-3">Gallery</h1>
        <p className="text-stone-500 max-w-xl mx-auto">
          A look around {settings.businessName || 'Al Hadi Farmhouse'} — the pool, the lawn, the halls, and everything in between.
        </p>
      </div>

      {gallery.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {gallery.map((photo) => (
            <button
              key={photo.id}
              onClick={() => setActive(photo)}
              className="group rounded-2xl overflow-hidden aspect-square bg-stone-100 relative"
            >
              <img src={photo.src} alt={photo.caption || 'Al Hadi Farmhouse'} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              {photo.caption && (
                <span className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent text-white text-xs text-left px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  {photo.caption}
                </span>
              )}
            </button>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <PlaceholderImage key={i} className="rounded-2xl aspect-square" label={i === 4 ? 'Photos coming soon' : ''} iconSize={22} />
          ))}
        </div>
      )}

      {active && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setActive(null)}
        >
          <button
            onClick={() => setActive(null)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20"
          >
            <FiX size={20} />
          </button>
          <img
            src={active.src}
            alt={active.caption || 'Al Hadi Farmhouse'}
            className="max-w-full max-h-[85vh] rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          {active.caption && <p className="absolute bottom-6 text-white text-sm">{active.caption}</p>}
        </div>
      )}
    </div>
  );
}
