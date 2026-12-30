import { useRef, useState } from 'react';
import { FiDownloadCloud, FiUploadCloud, FiTrash2, FiDatabase } from 'react-icons/fi';
import { useData } from '../context/DataContext';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Backup() {
  const { bookings, importBookings, clearAll, pushToast } = useData();
  const fileRef = useRef(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [busy, setBusy] = useState('');

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(bookings, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookings-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Backup exported.');
  };

  const handleImportClick = () => fileRef.current?.click();

  const [pendingRestore, setPendingRestore] = useState(null);

  const handleImportFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy('read');
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data) || !data.length) throw new Error();
      setPendingRestore(data);
    } catch {
      pushToast('Select a valid, non-empty booking backup.', 'error');
    } finally {
      setBusy('');
    }
  };

  const handleRestore = async () => {
    const records = pendingRestore;
    setPendingRestore(null);
    setBusy('import');
    try {
      await importBookings(records);
      pushToast(`Restored ${records.length} booking${records.length === 1 ? '' : 's'}.`);
    } catch (err) {
      pushToast(err.message || 'Restore failed.', 'error');
    } finally {
      setBusy('');
    }
  };

  const handleClear = async () => {
    try {
      setBusy('clear');
      await clearAll();
      pushToast('All bookings cleared.');
    } catch (err) {
      pushToast(err.message || 'Could not clear bookings.', 'error');
    }
    setBusy('');
    setConfirmClear(false);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Backup</h1>
        <p className="text-sm text-gray-400 mt-1">Export, restore, or clear your booking data in the shared database.</p>
      </div>

      <div className="bg-surface-card border border-surface-border rounded-2xl p-5 sm:p-6 shadow-card mb-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
            <FiDatabase size={18} />
          </div>
          <div>
            <div className="text-sm font-semibold text-white">{bookings.length} booking{bookings.length === 1 ? '' : 's'} stored</div>
            <div className="text-xs text-gray-500">Live in the shared database — visible from any device you log into.</div>
          </div>
        </div>

        <p className="text-xs text-gray-500 mb-5 leading-relaxed">
          Every booking you add, edit, or delete is saved immediately to the shared database — no
          action needed, and it's what powers the public availability checker too. Use the options
          below for a manual backup file, or to restore from one.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium"
          >
            <FiDownloadCloud size={16} /> Export JSON Backup
          </button>
          <button
            onClick={handleImportClick}
            disabled={!!busy}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-surface border border-surface-border text-gray-200 hover:border-emerald-500/30 disabled:opacity-50 text-sm font-medium"
          >
            <FiUploadCloud size={16} /> {busy === 'import' ? 'Restoring…' : 'Import / Restore Backup'}
          </button>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleImportFile} />
        </div>
      </div>

      <div className="bg-surface-card border border-red-900/40 rounded-2xl p-5 sm:p-6 shadow-card">
        <div className="text-sm font-semibold text-red-400 mb-1">Danger zone</div>
        <p className="text-xs text-gray-500 mb-4 leading-relaxed">
          Permanently deletes every booking in the shared database — including from the public
          availability checker. Export a backup first if you might need this data again.
        </p>
        <button
          onClick={() => setConfirmClear(true)}
          disabled={!!busy}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-800 text-red-400 hover:bg-red-950/40 disabled:opacity-50 text-sm font-medium"
        >
          <FiTrash2 size={15} /> Clear All Bookings
        </button>
      </div>

      <ConfirmDialog
        open={!!pendingRestore}
        title="Replace all bookings?"
        message={`This replaces the shared booking list with ${pendingRestore?.length} records from the file. Export the current list first if you need a copy.`}
        confirmLabel="Replace bookings"
        onConfirm={handleRestore}
        onCancel={() => setPendingRestore(null)}
      />

      <ConfirmDialog
        open={confirmClear}
        title="Clear all bookings?"
        message="This permanently deletes every booking in the shared database. This can't be undone."
        confirmLabel="Clear all bookings"
        onConfirm={handleClear}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
