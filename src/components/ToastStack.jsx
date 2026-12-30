import { AnimatePresence, motion } from 'framer-motion';
import { FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import { useData } from '../context/DataContext';

export default function ToastStack() {
  const { toasts } = useData();

  return (
    <div className="fixed bottom-4 right-4 left-4 sm:left-auto z-[200] flex flex-col items-end gap-2 pointer-events-none print:hidden">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            role={t.type === 'error' ? 'alert' : 'status'}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className={`pointer-events-auto flex items-center gap-2 rounded-xl px-4 py-3 text-sm shadow-card max-w-xs border ${
              t.type === 'error'
                ? 'bg-red-950/90 border-red-800 text-red-200'
                : 'bg-surface-card border-surface-border text-gray-100'
            }`}
          >
            {t.type === 'error' ? (
              <FiAlertCircle className="text-red-400 shrink-0" size={16} />
            ) : (
              <FiCheckCircle className="text-emerald-400 shrink-0" size={16} />
            )}
            <span>{t.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
