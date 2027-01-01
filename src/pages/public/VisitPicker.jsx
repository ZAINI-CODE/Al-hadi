import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FiCalendar, FiCheck, FiChevronLeft, FiChevronRight, FiClock, FiMoon, FiSun, FiSunset, FiX } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { Enquiry } from '../../layouts/PublicLayout';
import { TIME_SLOTS, rateFor, NIGHT_EXTRA } from '../../services/constants';
import { canRequest, formatVisit, lahoreNow, monthGrid, enquiryText } from '../../services/enquiry';
import { money } from './Pricing';
import Dialog from './Dialog';
import './visit.css';

const icons = { Morning: FiSun, Evening: FiSunset, Night: FiMoon };
const days = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function Calendar({ date, now, select }) {
  const [cursor, setCursor] = useState(date || now.today);
  const month = monthGrid(cursor);
  const previous = monthGrid(cursor, -1);
  const next = monthGrid(cursor, 1);
  const tomorrow = new Date(Date.parse(now.today + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10);

  return <div className="visit-calendar">
    <div className="ff-row">
      <button className="ff-circle" aria-label="Previous month" disabled={month.start <= now.today}
        onClick={() => setCursor(previous.start)}><FiChevronLeft /></button>
      <h3 aria-live="polite">{month.label}</h3>
      <button className="ff-circle" aria-label="Next month" onClick={() => setCursor(next.start)}><FiChevronRight /></button>
    </div>
    <div className="visit-month">
      {days.map(day => <span key={day}>{day}</span>)}
      {month.days.map((day, i) => <button key={day} style={!i ? { gridColumnStart: month.leading + 1 } : undefined}
        disabled={!canRequest(day, 'Any', now)} aria-label={formatVisit(day)} aria-pressed={day === date}
        aria-current={day === now.today ? 'date' : undefined} onClick={() => select(day)}>{i + 1}</button>)}
    </div>
    <div className="visit-quick">
      <button onClick={() => select(now.today)} disabled={!canRequest(now.today, 'Any', now)}>Today</button>
      <button onClick={() => select(tomorrow)}>Tomorrow</button>
    </div>
    <p>All times are in Lahore. Choose a date to ask about a slot.</p>
  </div>;
}

export default function VisitPicker({ farm, initialGuests, onClose }) {
  const [now, setNow] = useState(() => lahoreNow());
  const [date, setDate] = useState('');
  const [calendar, showCalendar] = useState(true);
  const [slot, setSlot] = useState('');
  const [guests, setGuests] = useState(initialGuests || '');
  const heading = useRef(null);
  const body = useRef(null);
  useEffect(() => {
    const tick = () => setNow(lahoreNow());
    const timer = setInterval(tick, 15000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', tick); };
  }, []);
  useLayoutEffect(() => {
    body.current.scrollTop = 0;
    heading.current.focus({ preventScroll: true });
  }, [calendar]);
  const select = day => {
    setDate(day);
    setSlot('');
    showCalendar(false);
  };
  const valid = canRequest(date, slot, now);
  const message = valid ? enquiryText(farm, date, slot, guests) : '';
  return <Dialog className="visit-picker" label="WhatsApp availability enquiry" onClose={onClose}>
    <div className="visit-sheet">
      <div className="ff-row ff-modal-top">
        <div><small>{farm.name}</small><h2 ref={heading} tabIndex={-1}>{calendar ? 'Select a date' : 'Choose a time slot'}</h2></div>
        <button className="ff-circle" aria-label="Close enquiry" onClick={onClose}><FiX /></button>
      </div>
      <div className="visit-body" ref={body}>
        {calendar ? <Calendar date={date} now={now} select={select} /> :
          <div className="visit-options">
            <button className="visit-date" onClick={() => showCalendar(true)}><FiCalendar />
              {formatVisit(date)} <span>Change</span></button>
            {Object.entries(TIME_SLOTS).map(([key, option]) => {
              const Icon = icons[key];
              const future = canRequest(date, key, now);
              const price = rateFor(farm.pricing, key);
              return <button key={key} className="visit-choice" disabled={!future} aria-pressed={slot === key && future}
                onClick={() => setSlot(key)}>
                <Icon /><span>{option.label}<small>{option.timing}</small></span>
                <strong>{future ? (price && money(price)) : 'Past start'}</strong>
                <i>{slot === key && future && <FiCheck />}</i>
              </button>;
            })}
            <button className="visit-choice" disabled={!canRequest(date, 'Any', now)} aria-pressed={slot === 'Any' && valid}
              onClick={() => setSlot('Any')}><FiClock /><span>Ask about all slots</span><i>{slot === 'Any' && valid && <FiCheck />}</i></button>
            {!canRequest(date, 'Any', now) ? <p role="alert">All start times have passed. Please change the date.</p> :
              slot === 'Night' && <p>Starts at midnight on {formatVisit(date)}.{farm.pricing.evening && ' The price includes the extra ' + money(NIGHT_EXTRA) + '.'}</p>}
            <label>Guests (optional)<input inputMode="numeric" placeholder="Group size" value={guests}
              onChange={e => setGuests(e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 6))} /></label>
            {!!farm.capacity && Number(guests) > farm.capacity && <p role="alert">This exceeds the listed capacity of {farm.capacity}. Ask about other options.</p>}
            <p>Send the draft in WhatsApp. Our team will confirm availability.</p>
          </div>}
      </div>
      {!calendar && <div className="ff-modal-foot">
        {valid ? <Enquiry message={message}>Ask on WhatsApp</Enquiry> :
          <button disabled className="ff-button"><FaWhatsapp />Select a time slot</button>}
      </div>}
    </div>
  </Dialog>;
}
