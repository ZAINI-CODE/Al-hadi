import { useState } from 'react';
import { Link, useLocation, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { FiArrowLeft, FiLock, FiShare, FiX } from 'react-icons/fi';
import { Enquiry, Save } from '../../layouts/PublicLayout';
import { sendFeedback } from '../../services/api';
import Gallery from './Gallery';
import Pricing, { Price } from './Pricing';
import Dialog from './Dialog';
import Facilities from './Facilities';
import Location from './Location';

function GuestFeedback({ farm }) {
  const [rating, setRating] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (status === 'sending') return;
    const fields = new FormData(e.currentTarget);
    if (!rating) return setError('Please choose a star rating.');
    if (fields.get('comment').trim().length < 5) return setError('Write at least five characters.');
    setStatus('sending');
    setError('');
    try {
      await sendFeedback({ farmId: farm.id, rating, topic: fields.get('topic'),
        comment: fields.get('comment').trim(), website: fields.get('website') });
      setStatus('sent');
    } catch (err) { setStatus(''); setError(err.message); }
  }

  return <section id="feedback" className="ff-feedback">
    <span className="ff-kicker"><FiLock /> Private feedback</span>
    <h2>How was {farm.name}?</h2>
    {status === 'sent' ? <p role="status">Thank you. Your feedback was sent privately to our team.</p> :
      <form onSubmit={submit}>
        <p>Only our team can read your message. Please leave out contact details.</p>
        <fieldset disabled={status === 'sending'}>
          <legend>Your rating</legend>
          <div className="ff-stars">
            {[1, 2, 3, 4, 5].map(n => <button type="button" key={n} aria-label={n + (n === 1 ? ' star' : ' stars')}
              aria-pressed={n === rating} className={rating >= n ? 'filled' : ''} onClick={() => setRating(n)}>★</button>)}
          </div>
          <label>Topic<select name="topic">
            {['Visit', 'Facilities', 'Cleanliness', 'Staff', 'Pricing', 'Website'].map(t => <option key={t}>{t}</option>)}
          </select></label>
          <input type="text" name="website" hidden tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <label>Message<textarea name="comment" placeholder="Tell us what went well or what we could improve…" rows={4}
            required minLength={5} maxLength={600} /></label>
          {error && <p role="alert">{error}</p>}
          <button type="submit" className="ff-button">{status === 'sending' ? 'Sending…' : 'Send private feedback'}</button>
        </fieldset>
      </form>}
  </section>;
}

function Share({ farm }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('');
  const url = window.location.origin + '/farmhouses/' + farm.id;
  async function share() {
    if (navigator.share) {
      try { await navigator.share({ title: farm.name, url }); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    setStatus('');
    setOpen(true);
  }
  return <>
    <button onClick={share} className="ff-share" aria-label="Share farmhouse"><FiShare /><span>Share</span></button>
    {open && <Dialog label="Share farmhouse" onClose={() => setOpen(false)}>
      <div className="ff-menu">
        <div className="ff-row"><h2>Share this farmhouse</h2>
          <button className="ff-circle" aria-label="Close share" onClick={() => setOpen(false)}><FiX /></button></div>
        <label>{farm.name}<input value={url} readOnly onFocus={e => e.target.select()} /></label>
        <button className="ff-button" onClick={async () => {
          try { await navigator.clipboard.writeText(url); setStatus('Link copied'); }
          catch { setStatus('Select the link above to copy it.'); }
        }}>Copy link</button>
        <span role="status">{status}</span>
      </div>
    </Dialog>}
  </>;
}

function Profile({ farm }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [guests, setGuests] = useState(state?.guests || '');
  const [date, setDate] = useState('');
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Karachi' }).format(new Date());
  const exceeds = !!farm.capacity && Number(guests) > farm.capacity;
  const past = date && date < today;
  const enquiry = <Enquiry farm={farm} guests={guests} date={past ? '' : date} />;
  return <article className="ff-wrap ff-detail">
    <div className="ff-profile-head ff-row">
      {state?.directory ? <button className="ff-back" onClick={() => navigate(-1)}><FiArrowLeft />Back to results</button>
        : <Link className="ff-back" to="/"><FiArrowLeft />All farmhouses</Link>}
      <div className="ff-actions"><Share farm={farm} /><Save farm={farm} /></div>
    </div>
    {farm.example && <p className="ff-notice">Example listing · Photos, prices and amenities are illustrative.</p>}
    <h1>{farm.name}</h1>
    <Gallery farm={farm} />
    <div className="ff-profile">
      <div>
        <Location farm={farm} directions />
        {farm.description && <p className="ff-description">{farm.description}</p>}
        <section className="ff-details-block"><h2>What this farmhouse offers</h2><Facilities farm={farm} /></section>
        <div className="ff-inline-links">
          <button onClick={() => document.getElementById('feedback')?.scrollIntoView()}>Leave feedback</button><Link to="/booking-guide">How to book</Link>
          <Link to={'/contact?farm=' + farm.id}>Get support</Link>
        </div>
      </div>
      <aside id="enquiry">
        <h2>{farm.example ? 'Example prices' : 'Plan your visit'}</h2>
        <Pricing farm={farm} />
        <div className="ff-visit">
          <label>Preferred date<input type="date" min={today} value={date} onChange={e => setDate(e.target.value)} /></label>
          <label>Guests<input type="text" inputMode="numeric" value={guests} placeholder="Group size"
            onChange={e => setGuests(e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 6))} /></label>
        </div>
        {past && <p role="alert">Pick today or a future date. Past dates are left out of enquiries.</p>}
        {exceeds && <p role="alert">Your group exceeds the listed capacity. Ask about other options.</p>}
        {enquiry}
        <p>Both fields are optional. Our team confirms rates and dates on WhatsApp.</p>
      </aside>
      <GuestFeedback farm={farm} />
    </div>
    <div className="ff-dock"><button onClick={() => document.getElementById('enquiry')?.scrollIntoView()}><Price farm={farm} /><small>View rates and details</small></button>
      <Enquiry farm={farm} guests={guests} date={past ? '' : date}>Enquire</Enquiry></div>
  </article>;
}

export default function Farmhouse() {
  const { id } = useParams();
  const { farms } = useOutletContext();
  const farm = farms.find(f => f.id === id);
  return farm ? <Profile key={farm.id} farm={farm} /> : <div className="ff-empty">
    <h2>This farmhouse isn’t listed</h2><Link className="ff-button" to="/">Browse farmhouses</Link></div>;
}
