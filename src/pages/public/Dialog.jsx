import { useLayoutEffect, useRef } from 'react';

export default function Dialog({ label, className = '', onClose, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    dialog.showModal();
    dialog.querySelector('[data-focus="true"]')?.focus();
    return () => {
      dialog.close();
      root.style.overflow = before;
    };
  }, []);

  return <dialog ref={ref} aria-label={label} className={'ff-dialog ' + className}
    onCancel={e => { e.preventDefault(); onClose(); }}
    onClick={e => { if (e.target === ref.current) onClose(); }}>
    {children}
  </dialog>;
}
