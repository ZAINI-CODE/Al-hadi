import { useRef, useState, useEffect } from 'react';
import { FiSave, FiUpload, FiTrash2, FiPlus, FiX, FiImage } from 'react-icons/fi';
import { useData } from '../context/DataContext';
import Logo from '../components/Logo';
import { resizeImageFile } from '../utils/image';

export default function Settings() {
  const { settings, updateSettings, pushToast } = useData();
  const fileRef = useRef(null);
  const galleryFileRef = useRef(null);
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [newFacility, setNewFacility] = useState('');
  const [uploadingGallery, setUploadingGallery] = useState(false);

  useEffect(() => setForm(settings), [settings]);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleLogoFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file, { maxWidth: 400, maxHeight: 400, quality: 0.9 });
      setForm((f) => ({ ...f, logo: dataUrl }));
    } catch (err) {
      pushToast(err.message || 'Could not process that image.', 'error');
    }
    e.target.value = '';
  };

  const removeLogo = () => setForm((f) => ({ ...f, logo: '' }));

  // ---- Facilities ----
  const addFacility = () => {
    const value = newFacility.trim();
    if (!value) return;
    if ((form.facilities || []).includes(value)) {
      pushToast('That facility is already listed.', 'error');
      return;
    }
    setForm((f) => ({ ...f, facilities: [...(f.facilities || []), value] }));
    setNewFacility('');
  };
  const removeFacility = (value) => {
    setForm((f) => ({ ...f, facilities: (f.facilities || []).filter((x) => x !== value) }));
  };

  // ---- Gallery ----
  const handleGalleryFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const currentCount = (form.gallery || []).length;
    if (currentCount + files.length > 24) {
      pushToast('Keep the gallery to 24 photos or fewer for now.', 'error');
      e.target.value = '';
      return;
    }
    setUploadingGallery(true);
    try {
      const newPhotos = [];
      for (const file of files) {
        const dataUrl = await resizeImageFile(file, { maxWidth: 1400, maxHeight: 1000, quality: 0.8 });
        newPhotos.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, src: dataUrl, caption: '' });
      }
      setForm((f) => ({ ...f, gallery: [...(f.gallery || []), ...newPhotos] }));
      pushToast(`Added ${newPhotos.length} photo${newPhotos.length === 1 ? '' : 's'}.`);
    } catch (err) {
      pushToast(err.message || 'Could not process one of those images.', 'error');
    }
    setUploadingGallery(false);
    e.target.value = '';
  };

  const removeGalleryPhoto = (id) => setForm((f) => ({ ...f, gallery: (f.gallery || []).filter((p) => p.id !== id) }));
  const updateCaption = (id, caption) =>
    setForm((f) => ({ ...f, gallery: (f.gallery || []).map((p) => (p.id === id ? { ...p, caption } : p)) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings(form);
      pushToast('Settings saved — the public site updates immediately.');
    } catch (err) {
      pushToast(err.message || 'Could not save settings.', 'error');
    }
    setSaving(false);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-sm text-gray-400 mt-1">These details power both the booking slip and the public website.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-surface-card border border-surface-border rounded-2xl p-5 sm:p-6 shadow-card">
          <SectionLabel>Identity</SectionLabel>
          <div className="flex items-center gap-4 mb-5 flex-wrap">
            <Logo settings={form} size={68} rounded="rounded-2xl" />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface border border-surface-border text-sm text-gray-200 hover:border-emerald-500/30"
              >
                <FiUpload size={14} /> Upload logo
              </button>
              <button
                type="button"
                onClick={removeLogo}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm text-gray-400 hover:text-red-400"
              >
                <FiTrash2 size={14} /> Remove
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleLogoFile} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <Field label="Business Name" required>
              <input value={form.businessName} onChange={update('businessName')} className={inputClass} required />
            </Field>
            <Field label="Homepage Tagline">
              <input
                value={form.heroTagline || ''}
                onChange={update('heroTagline')}
                placeholder="e.g. A premium event venue & swimming pool"
                className={inputClass}
              />
            </Field>
          </div>
        </div>

        <div className="bg-surface-card border border-surface-border rounded-2xl p-5 sm:p-6 shadow-card">
          <SectionLabel>Contact</SectionLabel>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Business Phone">
              <input value={form.phone} onChange={update('phone')} placeholder="e.g. +92 300 1234567" className={inputClass} />
            </Field>
            <Field label="WhatsApp Number">
              <input value={form.whatsapp} onChange={update('whatsapp')} placeholder="e.g. +92 300 1234567" className={inputClass} />
              <span className="text-[11px] text-gray-500 mt-1 block">Used for the WhatsApp share link and the public "Enquire" button.</span>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Address">
                <input value={form.address} onChange={update('address')} placeholder="e.g. Bedian Road, Lahore" className={inputClass} />
              </Field>
            </div>
          </div>
        </div>

        <div className="bg-surface-card border border-surface-border rounded-2xl p-5 sm:p-6 shadow-card">
          <SectionLabel>Facilities</SectionLabel>
          <p className="text-xs text-gray-500 mb-3">Shown on the public Facilities page.</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {(form.facilities || []).map((f) => (
              <span
                key={f}
                className="inline-flex items-center gap-2 bg-surface border border-surface-border rounded-full pl-3 pr-1.5 py-1.5 text-xs text-gray-200"
              >
                {f}
                <button
                  type="button"
                  onClick={() => removeFacility(f)}
                  className="w-4 h-4 rounded-full flex items-center justify-center text-gray-500 hover:text-red-400 hover:bg-red-500/10"
                >
                  <FiX size={11} />
                </button>
              </span>
            ))}
            {!(form.facilities || []).length && <span className="text-xs text-gray-500">No facilities added yet.</span>}
          </div>
          <div className="flex gap-2">
            <input
              value={newFacility}
              onChange={(e) => setNewFacility(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addFacility();
                }
              }}
              placeholder="e.g. Kids Play Area"
              className={inputClass}
            />
            <button
              type="button"
              onClick={addFacility}
              className="inline-flex items-center gap-1.5 px-4 rounded-lg bg-surface border border-surface-border text-sm text-gray-200 hover:border-emerald-500/30 shrink-0"
            >
              <FiPlus size={14} /> Add
            </button>
          </div>
        </div>

        <div className="bg-surface-card border border-surface-border rounded-2xl p-5 sm:p-6 shadow-card">
          <SectionLabel>Gallery</SectionLabel>
          <p className="text-xs text-gray-500 mb-4">
            Shown on the public Gallery page and homepage. Photos are resized automatically on upload.
          </p>

          <button
            type="button"
            onClick={() => galleryFileRef.current?.click()}
            disabled={uploadingGallery}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface border border-surface-border text-sm text-gray-200 hover:border-emerald-500/30 disabled:opacity-50 mb-4"
          >
            <FiImage size={15} /> {uploadingGallery ? 'Processing…' : 'Upload photos'}
          </button>
          <input ref={galleryFileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleGalleryFiles} />

          {(form.gallery || []).length ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {form.gallery.map((photo) => (
                <div key={photo.id} className="relative group rounded-xl overflow-hidden border border-surface-border bg-surface">
                  <img src={photo.src} alt={photo.caption || 'Farmhouse photo'} className="w-full h-28 object-cover" />
                  <button
                    type="button"
                    onClick={() => removeGalleryPhoto(photo.id)}
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-red-600"
                    title="Remove photo"
                  >
                    <FiX size={13} />
                  </button>
                  <input
                    value={photo.caption}
                    onChange={(e) => updateCaption(photo.id, e.target.value)}
                    placeholder="Caption (optional)"
                    className="w-full bg-surface-card text-[11px] text-gray-300 placeholder:text-gray-600 px-2 py-1.5 outline-none border-t border-surface-border"
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-500">No photos yet — upload some to bring the public site to life.</p>
          )}
        </div>

        <div className="bg-surface-card border border-surface-border rounded-2xl p-5 sm:p-6 shadow-card">
          <SectionLabel>Booking Slip</SectionLabel>
          <Field label="Default Note">
            <textarea value={form.defaultNote} onChange={update('defaultNote')} rows={4} className={inputClass} />
            <span className="text-[11px] text-gray-500 mt-1 block">Shown at the bottom of every booking confirmation slip.</span>
          </Field>
        </div>

        <div className="flex justify-end pt-2 pb-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold"
          >
            <FiSave size={15} /> {saving ? 'Saving…' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}

const inputClass =
  'w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-sm text-gray-100 placeholder:text-gray-500 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition-colors';

function Field({ label, required, children }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-300 mb-1.5 flex items-center gap-1">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
    </div>
  );
}

function SectionLabel({ children }) {
  return <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-3 pb-2 border-b border-surface-border">{children}</div>;
}
