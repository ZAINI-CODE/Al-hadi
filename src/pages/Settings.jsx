import { useState } from 'react';
import { useData } from '../context/DataContext';
import { defaultProfiles, networks, profileUrl } from '../services/socials';
import { uploadMedia } from '../services/media';

export default function Settings() {
  const { settings, updateSettings, pushToast } = useData();
  const [draft, set] = useState(() => ({ ...settings, socials: settings.socials ?? defaultProfiles }));
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  async function logo(file) {
    if (!file) return;
    setError('');
    setStatus('Resizing…');
    try {
      const src = await uploadMedia(file, 'logo', n => setStatus('Uploading ' + n + '%'));
      set({ ...draft, logo: src });
    } catch (err) { setError(err.message); }
    finally { setStatus(''); }
  }

  async function save(e) {
    e.preventDefault();
    setError('');
    setStatus('Saving…');
    try {
      const next = await updateSettings(draft);
      set(next);
      pushToast('Contact and branding saved.');
    } catch (err) { setError(err.message); }
    finally { setStatus(''); }
  }

  return <form className="staff-tools" onSubmit={save}>
    <h1>Contact & branding</h1>
    <fieldset disabled={!!status} className="staff-panel">
      <h2>Fun_Farmhouses</h2>
      <p>All public enquiries go to this WhatsApp number. Include the country code.</p>
      <div className="staff-row">
        <label>Public WhatsApp<input type="tel" required maxLength={32} value={draft.whatsapp}
          onChange={e => set({ ...draft, whatsapp: e.target.value })} /></label>
        <label>Phone on booking slips<input type="tel" maxLength={36} value={draft.phone}
          onChange={e => set({ ...draft, phone: e.target.value })} /></label>
      </div>
      <h2>Social profiles</h2>
      <p>Enter your official profile link or @handle. Leave it blank to hide that icon in the footer.</p>
      {Object.entries(networks).map(([key, network]) => {
        const value = draft.socials?.[key] || '';
        const url = profileUrl(key, value);
        return <label key={key}>{network.label}
          <input maxLength="500" autoCapitalize="none" spellCheck={false} value={value}
            placeholder="@handle" aria-invalid={!!value.trim() && !url}
            onChange={e => set({ ...draft, socials: { ...draft.socials, [key]: e.target.value } })} />
          {url && <small>{url}</small>}
          {value.trim() && !url && <small role="alert">Use a {network.label} profile, without a post or share link.</small>}
        </label>;
      })}
      <label>Default booking note<textarea rows="4" maxLength={1800} value={draft.defaultNote}
        onChange={e => set({ ...draft, defaultNote: e.target.value })} /></label>
      <div className="staff-actions">
        <img src={draft.logo || '/mark.svg'} width="60" height="60" alt="Current logo" />
        <label>Change public logo<input type="file" accept="image/jpeg,image/png,image/webp"
          onChange={e => { logo(e.target.files[0]); e.target.value = ''; }} /></label>
        {draft.logo && <button type="button" onClick={() => set({ ...draft, logo: '' })}>Reset logo</button>}
      </div>
      {error && <p role="alert">{error}</p>}
      <button type="submit" className="save">{status || 'Save settings'}</button>
    </fieldset>
  </form>;
}
