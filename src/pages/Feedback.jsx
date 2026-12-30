import { useState, useEffect } from 'react';
import { getFeedback, reviewFeedback, deleteFeedback } from '../services/api';
import { useData } from '../context/DataContext';

export default function Feedback() {
  const { settings, pushToast } = useData();
  const [items, setItems] = useState([]);
  const [farm, setFarm] = useState('');
  const [reviewed, setReviewed] = useState(false);
  const [status, setStatus] = useState('loading');
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      setStatus('loading');
      const rows = [];
      try {
        let page;
        for (let offset = 0; active; offset += 50) {
          page = await getFeedback(offset);
          rows.push(...page.items);
          if (!page.more) break;
        }
        if (active) {
          setItems([...new Map(rows.map(item => [item.id, item])).values()]);
          setStatus('ready');
        }
      } catch {
        if (active) setStatus('error');
      }
    }
    load();
    return () => { active = false; };
  }, [version]);

  async function act(item, remove = false) {
    if (remove && !window.confirm('Delete this feedback permanently?')) return;
    setBusy(true);
    try {
      if (remove) {
        await deleteFeedback(item.id);
        setItems(old => old.filter(m => m.id !== item.id));
      } else {
        const updated = await reviewFeedback(item.id, !item.reviewed);
        setItems(old => old.map(m => m.id === updated.id ? updated : m));
      }
      pushToast(remove ? 'Feedback deleted.' : 'Review status updated.');
    } catch (error) { pushToast(error.message, 'error'); }
    finally { setBusy(false); }
  }

  const rows = items.filter(m => !farm || m.farmId === farm);
  const visible = rows.filter(m => m.reviewed === reviewed);
  return <div className="staff-tools">
    <h1>Guest feedback</h1>
    <p>Private to staff. Messages expire after 180 days.</p>
    <div className="staff-actions">
      <select aria-label="Filter by farmhouse" value={farm} onChange={e => setFarm(e.target.value)}>
        <option value="">All farmhouses</option>
        {settings.farms.map(f => <option value={f.id} key={f.id}>{f.name}</option>)}
      </select>
      {[false, true].map(value => <button key={String(value)} aria-pressed={reviewed === value} onClick={() => setReviewed(value)}>
        {value ? 'Reviewed' : 'New'} ({rows.filter(m => m.reviewed === value).length})
      </button>)}
      <button disabled={busy || status === 'loading'} onClick={() => setVersion(v => v + 1)}>Refresh</button>
    </div>
    {status === 'error' ? <p role="alert">Could not load feedback. Try Refresh.</p>
      : status === 'loading' ? <p role="status">Loading feedback…</p>
        : !visible.length ? <p>No messages in this view.</p>
          : visible.map(item => <article key={item.id} className="staff-panel">
            <h2>{settings.farms.find(f => f.id === item.farmId)?.name} · {item.topic}</h2>
            <span className="text-amber-300">{'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}</span>
            <small className="ml-4">{new Date(item.createdAt).toLocaleString()}</small>
            <p className="whitespace-pre-wrap break-words">{item.comment}</p>
            <div className="staff-actions">
              <button disabled={busy} onClick={() => act(item)}>{reviewed ? 'Move to new' : 'Mark reviewed'}</button>
              <button disabled={busy} onClick={() => act(item, true)}>Delete</button>
            </div>
          </article>)}
  </div>;
}
