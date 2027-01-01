import { useState } from 'react';
import { Link, useLocation, useOutletContext, useSearchParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiCalendar, FiChevronDown, FiHelpCircle, FiLock, FiMessageCircle, FiSearch } from 'react-icons/fi';
import { Enquiry } from '../../layouts/PublicLayout';

const guides = {
  'booking-guide': {
    icon: FiCalendar, title: 'How to book', topic: 'Planning a visit', sections: [
      ['Choose a farmhouse', 'Search by road, group size and budget. Open a venue to see its photos, facilities and starting rates. Save favourites with the heart to compare them later.'],
      ['Ask about your visit', 'Tap Enquire on a farmhouse, select a date and choose a time slot. You can also ask about all slots for the day. Add your guest count if you know it, then send the draft in WhatsApp. You can also ask for a video tour or the exact location.'],
      ['Confirm the details', 'Ask which hours, facilities, decorations, catering and other charges are included. Get the total in PKR, payment details and cancellation terms in writing before paying.'],
      ['Keep your confirmation', 'An enquiry alone does not reserve the venue. Wait for written confirmation of the farmhouse, date, guest count and agreed rate. Keep the confirmation and directions handy for your visit.']
    ] },
  changes: {
    icon: FiHelpCircle, title: 'Changes and cancellations', topic: 'Change or cancel', sections: [
      ['Check your confirmation', 'Change deadlines, deposits and refund terms can differ by venue and event. Look at the terms you received when booking.'],
      ['Request a change', 'Send the farmhouse name, booked date, booking reference and preferred new date to our support team. Ask about any price difference before agreeing to a change.'],
      ['Request a cancellation', 'Ask our team to confirm any applicable fees, refundable amount and timing in writing. Your message is a request. Wait for confirmation before making other arrangements.']
    ] },
  privacy: {
    icon: FiLock, title: 'Privacy', topic: 'Privacy', sections: [
      ['Search and saved places', 'Your theme and saved farmhouse IDs stay in this browser. Search filters appear in the page address and browser history. Avoid entering personal details in search. Remove a favourite by tapping its heart again.'],
      ['Messages and bookings', 'WhatsApp opens with a draft containing the information you enter. WhatsApp handles this link and your conversation. Our team keeps booking details, guest contact information and payment records for managing reservations.'],
      ['Private feedback', 'Ratings and comments go to our team for review. They are not published. Feedback is available for up to 180 days. Please leave names and contact details out of reviews.'],
      ['Questions about your data', 'Contact support to ask about a record, correct your information or request deletion. Never send passwords, payment card details or one-time codes.']
    ] }
};

const questions = [
  ['How do I check a date?', 'Tap Enquire to open the calendar. Choose a date, then a time or Ask about all slots. Send the WhatsApp message for confirmation. The calendar does not show live availability.'],
  ['What does the starting price include?', 'Each slot lasts six hours. Morning runs from 10 AM to 4 PM and evening runs from 5 PM to 11 PM. The night slot runs from midnight to 6 AM on the selected date. Its displayed price already includes the extra Rs 5,000. Ask about catering and other extras separately.'],
  ['Which date should I pick for midnight?', 'For the night after Saturday evening, choose Sunday. The slot starts at 12 AM on Sunday and ends at 6 AM that morning. All times are in Lahore.'],
  ['Where is the exact location?', 'Some listings only show a road or neighbourhood. Ask for the map pin and gate directions on WhatsApp before travelling.'],
  ['Why did a farmhouse disappear after filtering?', 'The guest filter hides places with unconfirmed capacity. A maximum price hides places without a published rate. Clear the filters to see them again.'],
  ['How do I change my booking?', 'Use the changes and cancellations guide, then contact support with your booking reference, venue and date.'],
  ['How do I send feedback?', 'Open the farmhouse and choose Leave feedback. Choose a rating and topic, then send a private comment to our team. For help with a current visit, contact support directly.']
];
const topics = ['Planning a visit', 'Existing booking', 'Change or cancel', 'Safety', 'Privacy', 'Website help'];

function Contact() {
  const [params] = useSearchParams();
  const { farms } = useOutletContext();
  const [topic, setTopic] = useState(() => topics.includes(params.get('topic')) ? params.get('topic') : topics[0]);
  const [id, setId] = useState(params.get('farm') || '');
  const [message, setMessage] = useState('');
  const farm = farms.find(item => item.id === id);
  const draft = ['Hello Fun_Farmhouses!', topic, farm?.name, message.trim()].filter(Boolean).join('\n');
  return <>
    <h1>Contact support</h1>
    <p>Write your message here, then review and send it in WhatsApp.</p>
    <div className="ff-contact-form">
      <label>What do you need help with?<select value={topic} onChange={e => setTopic(e.target.value)}>
        {topics.map(t => <option key={t}>{t}</option>)}</select></label>
      {topic === 'Safety' && <p role="alert">For immediate danger, contact local emergency services first. This inbox is for non-urgent concerns.</p>}
      <label>Farmhouse (optional)<select value={farm?.id || ''} onChange={e => setId(e.target.value)}>
        <option value="">General enquiry</option>
        {farms.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
      </select></label>
      <label>Your message<textarea rows={4} maxLength={600} value={message}
        placeholder="Tell us how we can help…" onChange={e => setMessage(e.target.value)} /></label>
      <p>Avoid sharing passwords, card details or verification codes.</p>
      <Enquiry message={draft}>Continue to WhatsApp</Enquiry>
    </div>
  </>;
}

function Help() {
  const [q, setQuery] = useState('');
  const matches = questions.filter(pair => pair.join(' ').toLowerCase().includes(q.toLowerCase().trim()));
  return <>
    <h1>How can we help?</h1>
    <label className="ff-help-search"><FiSearch /><input type="search" aria-label="Search help" value={q}
      onChange={e => setQuery(e.target.value)} placeholder="Search help and questions" /></label>
    <div className="ff-guides">
      {Object.entries(guides).map(([path, { icon: Icon, title }]) =>
        <Link key={path} to={'/' + path}><Icon />{title}<FiArrowRight /></Link>)}
    </div>
    <h2>Common questions</h2>
    {matches.map(([title, body]) => <details key={title}><summary>{title}<FiChevronDown /></summary><p>{body}</p></details>)}
    {!matches.length && <p>No matching questions. Try a different term or message us below.</p>}
    <Link className="ff-button" to="/contact"><FiMessageCircle />Contact support</Link>
  </>;
}

export default function Support({ page }) {
  const guide = guides[page];
  const { search } = useLocation();
  return <article className="ff-wrap ff-support">
    <Link className="ff-back" to={page === 'help' ? '/' : '/help'}><FiArrowLeft />{page === 'help' ? 'All farmhouses' : 'Help centre'}</Link>
    {page === 'help' ? <Help /> : page === 'contact' ? <Contact key={search} /> : <>
      <h1>{guide.title}</h1>
      {guide.sections.map(([title, body]) => <section key={title}><h2>{title}</h2><p>{body}</p></section>)}
      <Link className="ff-button" to={'/contact?topic=' + encodeURIComponent(guide.topic)}><FiMessageCircle />Contact support</Link>
    </>}
  </article>;
}
