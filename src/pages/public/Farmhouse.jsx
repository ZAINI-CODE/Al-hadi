import { useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { FiArrowLeft, FiLock } from 'react-icons/fi';
import { Enquiry } from '../../layouts/PublicLayout';
import { sendFeedback } from '../../services/api';
import Gallery from './Gallery';
import Pricing from './Pricing';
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
        <p>Only the admin can read your message. Please leave out contact details.</p>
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

function Profile({ farm }) {
  const [guests, setGuests] = useState('');
  return <>
    <div className="ff-profile-head">
      <Link to="/"><FiArrowLeft /> All farmhouses</Link>
      <a href="#feedback">Leave feedback ↓</a>
    </div>
    {farm.example && <p className="ff-notice"><b>Example listing</b> · Images and video are illustrations. Prices, capacity and facilities are examples.</p>}
    <h1 className="ff-name">{farm.name}</h1>
    <Location farm={farm} directions />
    <div className="ff-profile">
      <div>
        <Gallery farm={farm} />
        {farm.description && <p className="ff-description">{farm.description}</p>}
        <section><h2>Facilities</h2><Facilities farm={farm} /></section>
      </div>
      <aside>
        <h2>{farm.example ? 'Example prices' : 'Prices'}</h2>
        <Pricing farm={farm} />
        <label>Guests (optional)<input type="number" value={guests} min="1" max="100000" placeholder="Group size"
          onChange={e => setGuests(e.target.value)} /></label>
        {farm.capacity && guests > Number(farm.capacity) && <p role="alert">This group exceeds the listed capacity. Ask about other options.</p>}
        <Enquiry farm={farm} guests={guests} />
        <p>Our team confirms prices and dates on WhatsApp.</p>
      </aside>
    </div>
    <GuestFeedback farm={farm} />
  </>;
}

export default function Farmhouse() {
  const { id } = useParams();
  const farms = useOutletContext();
  const farm = farms.find(f => f.id === id);
  return farm ? <Profile key={farm.id} farm={farm} /> : <div className="ff-empty">
    <h2>This farmhouse isn’t listed</h2><Link className="ff-button" to="/">Browse farmhouses</Link></div>;
}
