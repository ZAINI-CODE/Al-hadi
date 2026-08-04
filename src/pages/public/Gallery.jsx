import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiX, FiImage, FiVideo } from 'react-icons/fi';
import { useData } from '../../context/DataContext';
import PlaceholderImage from '../../components/PlaceholderImage';

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const fadeUp = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } };

export default function Gallery() {
  const { settings } = useData();
  const gallery = settings.gallery || [];
  const videos = settings.galleryVideos || [];
  const [tab, setTab] = useState('photos');
  const [active, setActive] = useState(null);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 mb-3">Gallery</h1>
        <p className="text-stone-500 max-w-xl mx-auto">
          A look around {settings.businessName || 'Al Hadi Farmhouse'} — the pool, the lawn, the halls, and everything in between.
        </p>
      </motion.div>

      {videos.length > 0 && (
        <div className="flex justify-center gap-2 mb-8">
          <TabButton active={tab === 'photos'} onClick={() => setTab('photos')} icon={FiImage} label={`Photos${gallery.length ? ` (${gallery.length})` : ''}`} />
          <TabButton active={tab === 'videos'} onClick={() => setTab('videos')} icon={FiVideo} label={`Videos (${videos.length})`} />
        </div>
      )}

      <AnimatePresence mode="wait">
        {tab === 'photos' ? (
          <motion.div key="photos" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {gallery.length > 0 ? (
              <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {gallery.map((photo) => (
                  <motion.button
                    key={photo.id}
                    variants={fadeUp}
                    transition={{ duration: 0.35 }}
                    onClick={() => setActive({ type: 'photo', ...photo })}
                    className="group rounded-2xl overflow-hidden aspect-square bg-stone-100 relative"
                  >
                    <img
                      src={photo.src}
                      alt={photo.caption || 'Al Hadi Farmhouse'}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {photo.caption && (
                      <span className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent text-white text-xs text-left px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {photo.caption}
                      </span>
                    )}
                  </motion.button>
                ))}
              </motion.div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {Array.from({ length: 9 }).map((_, i) => (
                  <PlaceholderImage key={i} className="rounded-2xl aspect-square" label={i === 4 ? 'Photos coming soon' : ''} iconSize={22} />
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div key="videos" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {videos.map((video) => (
                <motion.div key={video.id} variants={fadeUp} transition={{ duration: 0.35 }} className="rounded-2xl overflow-hidden bg-stone-900">
                  <video
                    src={video.src}
                    controls
                    preload="metadata"
                    className="w-full aspect-video bg-black"
                  />
                  {video.caption && <p className="text-xs text-stone-500 px-3 py-2">{video.caption}</p>}
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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

function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
        active ? 'bg-green-700 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
      }`}
    >
      <Icon size={14} /> {label}
    </button>
  );
}
