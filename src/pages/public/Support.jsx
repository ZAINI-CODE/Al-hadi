import { useState } from 'react';
import { Link, useLocation, useOutletContext, useSearchParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiCalendar, FiChevronDown, FiHelpCircle, FiLock, FiMail, FiMessageCircle, FiSearch, FiShield } from 'react-icons/fi';
import { supportEmail } from '../../services/socials';
import { Enquiry } from '../../layouts/PublicLayout';

import { guides, questions } from '../../services/publicContent';

const guideIcons = { FiShield, FiCalendar, FiHelpCircle, FiLock };
const topics = ['Planning a visit', 'Existing booking', 'Change or cancel', 'Safety', 'Privacy', 'Website help'];

function Contact() {
  const [params] = useSearchParams();
  const { farms } = useOutletContext();
  const [topic, setTopic] = useState(() => topics.includes(params.get('topic')) ? params.get('topic') : topics[0]);
  const [id, setId] = useState(params.get('farm') || '');
  const [message, setMessage] = useState('');
  const farm = farms.find(item => item.id === id);
  const draft = ['Hello Fun_Farmhouses!', topic, farm?.name, message.trim()].filter(Boolean).join('\n');
  const email = 'mailto:' + supportEmail + '?subject=' + encodeURIComponent(topic + (farm ? ' · ' + farm.name : '')) + '&body=' + encodeURIComponent(draft);
  return <>
    <h1>Contact support</h1>
    <p>Ask about a farmhouse, get help with a booking or report a problem. Review your draft in WhatsApp or your email app before sending.</p>
    <a className="ff-text ff-mail" href={'mailto:' + supportEmail}><FiMail />{supportEmail}</a>
    <div className="ff-contact-form">
      <label>What do you need help with?<select value={topic} onChange={e => setTopic(e.target.value)}>
        {topics.map(t => <option key={t}>{t}</option>)}</select></label>
      {topic === 'Safety' && <p role="alert">For immediate danger, contact local emergency services first. This inbox is for non-urgent concerns.</p>}
      <label>Farmhouse (optional)<select value={farm?.id || ''} onChange={e => setId(e.target.value)}>
        <option value="">General enquiry</option>
        {farms.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
      </select></label>
      <label>Your message<textarea rows={4} maxLength={600} value={message} maxLength={1200}
        placeholder="Tell us how we can help…" onChange={e => setMessage(e.target.value)} /></label>
      <p>Avoid sharing passwords, card details or verification codes.</p>
      <div className="ff-support-actions">
        <Enquiry message={draft}>Continue to WhatsApp</Enquiry>
        <a className="ff-button ff-secondary" href={email}><FiMail />Open email draft</a>
      </div>
    </div>
  </>;
}

function Help() {
  const [q, setQuery] = useState('');
  const matches = questions.filter(pair => pair.join(' ').toLowerCase().includes(q.toLowerCase().trim()));
  return <>
    <span className="ff-kicker">Help centre</span>
    <h1>How can we help?</h1>
    <p>Find booking instructions, manage a change or get in touch with the team.</p>
    <Link className="ff-text" to="/assistant">Ask the farmhouse assistant <FiArrowRight /></Link>
    <label className="ff-help-search"><FiSearch /><input type="search" aria-label="Search help" value={q}
      onChange={e => setQuery(e.target.value)} placeholder="Search help and questions" /></label>
    <div className="ff-guides">
      {Object.entries(guides).filter(([, guide]) => guide.icon).map(([path, { icon, title }]) => {
        const Icon = guideIcons[icon] || FiHelpCircle;
        return <Link key={path} to={'/' + path}><Icon />{title}<FiArrowRight /></Link>;
      })}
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
    <Link className="ff-back" to={page === 'help' || page === 'about' ? '/' : '/help'}><FiArrowLeft />{page === 'help' || page === 'about' ? 'All farmhouses' : 'Help centre'}</Link>
    {page === 'help' ? <Help /> : page === 'contact' ? <Contact key={search} /> : <>
      <h1>{guide.title}</h1>
      <p>{guide.intro}</p>
      <div className={page === 'booking-guide' ? 'ff-steps' : 'ff-guide-body'}>
        {guide.sections.map(([title, body]) => <section key={title}><h2>{title}</h2><p>{body}</p></section>)}
      </div>
      <div className="ff-support-actions">
        {(page === 'booking-guide' || page === 'about') && <Link className="ff-button" to="/">Explore farmhouses</Link>}
        <Link className="ff-button ff-secondary" to={'/contact?topic=' + encodeURIComponent(guide.topic)}>
          <FiMessageCircle />{page === 'safety' ? 'Report a concern' : 'Contact support'}
        </Link>
      </div>
    </>}
  </article>;
}
