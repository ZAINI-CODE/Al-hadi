import { useState } from 'react';
import { FiDownload, FiX, FiSmartphone } from 'react-icons/fi';
import { useInstallPrompt } from '../hooks/useInstallPrompt';

export default function InstallBanner() {
  const { canInstall, promptInstall } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(() => localStorage.getItem('ffh_install_dismissed') === '1');

  if (!canInstall || dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    localStorage.setItem('ffh_install_dismissed', '1');
  };

  return (
    <div className="print:hidden bg-surface-card border border-surface-border rounded-2xl p-4 mb-6 flex items-center gap-4 flex-wrap">
      <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
        <FiSmartphone size={18} />
      </div>
      <div className="flex-1 min-w-[180px]">
        <div className="text-sm font-semibold text-white">Install this app</div>
        <div className="text-xs text-gray-400">Add it to your home screen for one-tap, offline access.</div>
      </div>
      <button
        onClick={promptInstall}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium"
      >
        <FiDownload size={14} />
        Install
      </button>
      <button onClick={dismiss} className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center text-gray-500 hover:text-white">
        <FiX size={14} />
      </button>
    </div>
  );
}
