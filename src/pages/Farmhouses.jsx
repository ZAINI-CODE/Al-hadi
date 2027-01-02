import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { DEFAULT_SLOT_RATE, NIGHT_EXTRA, slotPricing } from '../services/constants';
import { publicArea } from '../services/publicFarms';
import { uploadMedia } from '../services/media';
import { facilities, facilityLabel } from '../utils/facilityIcons';

const blank = {
  id: '', name: '', area: '', capacity: '', description: '', example: false, listed: false,
  pricing: slotPricing(), facilities: [], photos: [], videos: []
};

function Media({ kind, items, change, setStatus, setError }) {
  const video = kind === 'videos';
  const max = video ? 4 : 25;
  async function add(files) {
    setError('');
    if (items.length + files.length > max) return setError('Limit of ' + max + ' ' + kind + ' per farmhouse.');
    const next = [...items];
    try {
      for (const file of files) {
        setStatus('Preparing ' + file.name);
        const src = await uploadMedia(file, kind, percent => setStatus('Uploading ' + file.name + ' · ' + percent + '%'));
        next.push({ src, caption: '' });
        change([...next]);
      }
    } catch (err) { setError(err.message); }
    finally { setStatus(''); }
  }
  return <section className="staff-panel">
    <h2>{video ? 'Video tours' : 'Photos & cover'}</h2>
    <p>{video ? 'Up to 4 MP4 or WebM videos, 50 MB each.' : 'Up to 25 JPG, PNG or WebP photos, 12 MB each. The first photo is the cover.'}</p>
    <label>Upload {kind}
      <input type="file" multiple accept={video ? 'video/mp4,video/webm' : 'image/jpeg,image/png,image/webp'}
        onChange={e => { add(Array.from(e.target.files)); e.target.value = ''; }} />
    </label>
    <div className="staff-media">
      {items.map((item, index) => <div key={item.src}>
        {video ? <video src={item.src} controls preload="metadata" /> : <img src={item.src} alt={item.caption} />}
        <input aria-label={'Caption for ' + kind + ' ' + (index + 1)} placeholder="Caption" value={item.caption} maxLength={140}
          onChange={e => change(items.map(x => x === item ? { ...x, caption: e.target.value } : x))} />
        <div className="staff-actions">
          {index > 0 && <button type="button" onClick={() => change([item, ...items.filter(x => x !== item)])}>
            {video ? 'Move first' : 'Make cover'}
          </button>}
          {!index && !video && <small>Cover</small>}
          <button type="button" onClick={() => change(items.filter(x => x !== item))}>Remove</button>
        </div>
      </div>)}
    </div>
  </section>;
}

export default function Farmhouses() {
  const { settings, updateSettings, pushToast } = useData();
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState(null);
  const [custom, setCustom] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  function edit(value) {
    setError('');
    setCustom('');
    setDraft(value);
    window.scrollTo(0, 0);
  }
  function patch(fields) { setDraft(prev => ({ ...prev, ...fields })); }
  function toggle(name) {
    if (!name) return;
    const list = draft.facilities;
    patch({ facilities: list.includes(name) ? list.filter(f => f !== name) : [...list, name] });
  }
  async function persist(farm) {
    setStatus('Saving…');
    setError('');
    try {
      const farms = farm.id ? settings.farms.map(f => f.id === farm.id ? farm : f) : [...settings.farms, farm];
      await updateSettings({ ...settings, farms });
      pushToast(farm.listed ? 'Public listing saved.' : 'Hidden listing saved.');
      edit(null);
    } catch (err) { setError(err.message); }
    finally { setStatus(''); }
  }
  const matches = settings.farms.filter(f => (f.name + ' ' + f.area).toLowerCase()
    .includes(query.toLowerCase().replace(/burki/g, 'barki').trim()));
  if (!draft) return <div className="staff-tools">
    <div className="staff-actions">
      <h1>Farmhouses</h1>
      <button disabled={!!status} className="save" onClick={() => edit(blank)}>+ Add farmhouse</button>
    </div>
    <p>Hidden listings retain private bookings and feedback. Public listings appear in the rotating banner.</p>
    {error && <p role="alert">{error}</p>}
    <label>Find a farmhouse
      <input type="search" placeholder="Search name or road" value={query} onChange={e => setQuery(e.target.value)} />
    </label>
    {!matches.length && <p role="status">No matching farmhouses.</p>}
    {matches.map(f => <article key={f.id} className="staff-panel staff-listing">
      <img loading="lazy" src={f.photos[0]?.src || '/mark.svg'} alt="" />
      <div><h2>{f.name}</h2><p>{f.listed ? 'Public' : 'Hidden'}{f.example ? ' · Example' : ''} · {f.area} · {f.photos.length} photos</p></div>
      <div className="staff-actions">
        {f.listed && <Link to={'/farmhouses/' + f.id} target="_blank">View ↗</Link>}
        <button disabled={!!status} onClick={() => edit(f)}>Edit</button>
        <button disabled={!!status} onClick={() => persist({ ...f, listed: !f.listed })}>{f.listed ? 'Hide' : 'Publish'}</button>
      </div>
    </article>)}
  </div>;

  const real = file => !file.src.startsWith('/examples/');
  const illustrated = [...draft.photos, ...draft.videos].some(file => !real(file));
  return <form className="staff-tools" onSubmit={e => { e.preventDefault(); persist(draft); }}>
    <h1>{draft.id ? 'Edit farmhouse' : 'New farmhouse'}</h1>
    <fieldset disabled={!!status}>
      <section className="staff-panel">
        <div className="staff-row">
          <label>Farmhouse name<input required maxLength="80" value={draft.name} onChange={e => patch({ name: e.target.value })} /></label>
          <label>Private address for confirmation slips
            <input maxLength="240" value={draft.area} onChange={e => patch({ area: e.target.value })} />
            <small>Public search area · {publicArea(draft.area) || 'None'}</small>
          </label>
        </div>
        <p>Include Bedian Road or Barki Road in the address for road searches. Keep pins and directions out of public descriptions, photos and captions.</p>
        <label>Public description<textarea rows="3" maxLength="900" value={draft.description} onChange={e => patch({ description: e.target.value })} /></label>
        <div className="staff-row">
          <label>Guest capacity<input type="number" min="1" max="100000" value={draft.capacity} onChange={e => patch({ capacity: e.target.value })} /></label>
          <label>Rooms (optional)<input type="number" min="0" max="10000" value={draft.rooms ?? ''} onChange={e => patch({ rooms: e.target.value })} /></label>
          {draft.pricing.evening !== undefined ? <label>Morning and evening per slot (PKR)
            <input type="number" min="1" max={99999999 - NIGHT_EXTRA} required inputMode="numeric"
              value={draft.pricing.morning} onChange={e => {
                const base = e.target.value;
                patch({ pricing: { morning: base, evening: base, night: base ? Number(base) + NIGHT_EXTRA : '' } });
              }} />
            <small>Night slot · {draft.pricing.night ? 'PKR ' + draft.pricing.night.toLocaleString('en-PK') : 'Enter a base rate'} · includes PKR {NIGHT_EXTRA.toLocaleString('en-PK')} extra</small>
          </label> : ['morning', 'weekday', 'weekend', 'event', 'day', 'night'].map((key, i) => <label key={key}>
            {['Morning', 'Weekday evening / night', 'Weekend evening / night', 'Starting rate per event', 'Starting rate per day', 'Starting rate per night'][i]} (PKR)
            <input type="number" min="1" max="99999999" placeholder="On request" value={draft.pricing[key] ?? ''}
              onChange={e => patch({ pricing: { ...draft.pricing, [key]: e.target.value } })} />
          </label>)}
        </div>
        <div className="staff-actions">
          <label><input type="checkbox" checked={draft.listed} onChange={e => patch({ listed: e.target.checked })} /> Show in directory</label>
          <label><input type="checkbox" disabled={illustrated} checked={draft.example} onChange={e => patch({ example: e.target.checked })} /> Example listing</label>
        </div>
        {draft.pricing.evening === undefined && <button type="button" onClick={() => patch({ pricing: slotPricing() })}>
          Switch to slot rates · PKR {DEFAULT_SLOT_RATE.toLocaleString('en-PK')} base
        </button>}
        {draft.example && <p>Replace the sample details, remove the illustrations and untick Example listing when the information is accurate.</p>}
        {illustrated && <button type="button" onClick={() => patch({ photos: draft.photos.filter(real), videos: draft.videos.filter(real) })}>
          Remove example photos and videos
        </button>}
      </section>
      <section className="staff-panel">
        <h2>Facilities</h2>
        <div className="staff-actions">
          {[...new Set([...Object.keys(facilities), ...draft.facilities])].map(name =>
            <button type="button" key={name} aria-pressed={draft.facilities.includes(name)} onClick={() => toggle(name)}>
              {facilityLabel(name)}
            </button>)}
        </div>
        <div className="staff-actions">
          <input value={custom} aria-label="Custom facility" maxLength={55} placeholder="e.g. 🏏 Cricket pitch"
            onChange={e => setCustom(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.nextElementSibling.click(); } }} />
          <button type="button" disabled={!custom.trim() || draft.facilities.includes(custom.trim())}
            onClick={() => { toggle(custom.trim()); setCustom(''); }}>Add facility</button>
        </div>
      </section>
      <p>Upload only public media. Removing a file here detaches it from the listing. To erase the file, delete it in Vercel Blob too.</p>
      {['photos', 'videos'].map(kind => <Media key={kind} kind={kind} items={draft[kind]} change={items => patch({ [kind]: items })}
        setStatus={setStatus} setError={setError} />)}
      <div className="staff-panel staff-bottom">
        {error && <p role="alert">{error}</p>}
        <div className="staff-actions">
          <button type="submit" className="save">{status || 'Save farmhouse'}</button>
          <button type="button" onClick={() => { if (draft === blank || settings.farms.includes(draft) || window.confirm('Discard unsaved changes?')) edit(null); }}>Cancel</button>
        </div>
      </div>
    </fieldset>
  </form>;
}
