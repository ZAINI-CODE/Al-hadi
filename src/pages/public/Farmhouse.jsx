import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { FiArrowLeft, FiLock, FiShare } from 'react-icons/fi';
import { FiCalendar } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import VisitPicker from './VisitPicker';
import { Save } from '../../layouts/PublicLayout';
import { sendFeedback } from '../../services/api';
import Gallery from './Gallery';
import Pricing, { Price } from './Pricing';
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
  const [status, setStatus] = useState('');
  const url = window.location.origin + '/farmhouses/' + farm.id;
  return <div className="ff-share-page">
    <h1>Share {farm.name}</h1>
    <p>Send a link to the public listing, including its gallery, facilities and prices.</p>
    <label>Farmhouse link<input value={url} readOnly onFocus={e => e.target.select()} /></label>
    <div className="ff-actions">
      <button className="ff-button" onClick={async () => {
        try { await navigator.clipboard.writeText(url); setStatus('Link copied'); }
        catch { setStatus('Select the link above to copy it.'); }
      }}>Copy link</button>
      <a className="ff-text" href={'https://wa.me/?text=' + encodeURIComponent(farm.name + ' ' + url)}
        target="_blank" rel="noopener noreferrer"><FaWhatsapp />Share on WhatsApp</a>
    </div>
    <span role="status">{status}</span>
  </div>;
}

function Profile({ farm }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const next = { guests: state?.guests, fromProfile: true };
  const enquiry = '/farmhouses/' + farm.id + '/enquire';
  return <article className="ff-wrap ff-detail">
    <div className="ff-profile-head ff-row">
      {state?.directory ? <button className="ff-back" onClick={() => navigate(-1)}><FiArrowLeft />Back to results</button>
        : <Link className="ff-back" to="/"><FiArrowLeft />All farmhouses</Link>}
      <div className="ff-actions"><Link className="ff-share" aria-label="Share farmhouse" to={'/farmhouses/' + farm.id + '/share'} state={next}><FiShare /><span>Share</span></Link><Save farm={farm} /></div>
    </div>
    {farm.example && <p className="ff-notice">Example listing · Photos, prices and amenities are illustrative.</p>}
    <h1>{farm.name}</h1>
    <Gallery farm={farm} />
    <div className="ff-profile">
      <div>
        <Location rooms={farm.rooms} capacity={farm.capacity} />
        {farm.description && <p className="ff-description">{farm.description}</p>}
        <section className="ff-details-block"><h2>What this farmhouse offers</h2><Facilities farm={farm} /></section>
        <div className="ff-inline-links">
          <button onClick={() => document.getElementById('feedback')?.scrollIntoView()}>Leave feedback</button><Link to="/booking-guide">How to book</Link>
          <Link to={'/assistant?farm=' + farm.id}>Ask about this farmhouse</Link>
          <Link to={'/contact?farm=' + farm.id}>Get support</Link>
        </div>
      </div>
      <aside id="enquiry">
        <h2>{farm.example ? 'Example prices' : 'Plan your visit'}</h2>
        <Pricing farm={farm} />
        <Link className="visit-trigger" to={enquiry} state={next}>
          <FiCalendar />Select a date and time
        </Link>
        <Link className="ff-button ff-wa" to={enquiry} state={next}><FaWhatsapp size={20} />Enquire on WhatsApp</Link>
        <p>Ask about availability for your preferred slot.</p>
      </aside>
      <GuestFeedback farm={farm} />
    </div>
    <div className="ff-dock">
      <Link to={enquiry} state={next}><Price farm={farm} /><small><FiCalendar /> Select a date</small></Link>
      <Link className="ff-button ff-wa" to={enquiry} state={next}><FaWhatsapp size={20} />Enquire</Link>
    </div>
  </article>;
}

export default function Farmhouse({ view }) {
  const { state, hash } = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  const { farms } = useOutletContext();
  const farm = farms.find(f => f.id === id);
  if (!farm) return <div className="ff-empty">
    <h1>This farmhouse isn’t listed</h1><Link className="ff-button" to="/">Browse farmhouses</Link></div>;
  const base = '/farmhouses/' + id;
  if (!view && hash === '#photos') return <Navigate to={base + '/photos'} replace />;
  if (!view) return <Profile key={id} farm={farm} />;
  return <article key={id} className={'ff-wrap ff-subpage ff-' + view + '-page'}>
    {state?.fromProfile
      ? <button className="ff-back" onClick={() => navigate(-1)}><FiArrowLeft />Back to farmhouse</button>
      : <Link className="ff-back" to={base}><FiArrowLeft />View farmhouse</Link>}
    {view === 'photos' && <Gallery farm={farm} full />}
    {view === 'enquire' && <VisitPicker farm={farm} initialGuests={state?.guests} />}
    {view === 'share' && <Share farm={farm} />}
  </article>;
}
