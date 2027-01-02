import { useEffect, useRef, useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { FiArrowUp, FiArrowUpRight, FiMessageCircle, FiRefreshCw, FiShield } from 'react-icons/fi';
import './assistant.css';

const money = n => 'Rs '+n.toLocaleString('en-US');
const suggestions = [
  ['Pools on Bedian Road', 'Find a swimming pool on Bedian Road'],
  ['70k tak Barki mein', 'Barki mein 70k tak farm dikhao'],
  ['بکنگ کا طریقہ', 'بکنگ کیسے ہوتی ہے؟']
];
const local = {
  en: ['guests', 'rooms', 'Check capacity', 'View details', 'Ask on WhatsApp', 'Photos', 'videos', 'Ask for rate', 'Sources'],
  roman: ['mehmaan', 'kamray', 'Gunjaish poochein', 'Tafseel', 'WhatsApp par poochein', 'Tasveerein', 'videos', 'Rate poochein', 'Hawalay'],
  ur: ['مہمان', 'کمرے', 'گنجائش پوچھیں', 'تفصیل', 'واٹس ایپ پر پوچھیں', 'تصاویر', 'ویڈیوز', 'قیمت پوچھیں', 'حوالے']
};

function Card({ farm, lang, filters }) {
  const url = '/farmhouses/'+farm.id;
  const [guests, rooms, ask, details, enquiry, photos, videos, price] = local[lang];
  return <article className="ask-card">
    <Link to={url} className="ask-profile">
      {farm.photo && <img loading="lazy" src={farm.photo} alt="" />}
      <div>
        {farm.example && <small>Example listing</small>}
        <h3>{farm.name} <FiArrowUpRight /></h3>
        <span>{[farm.area, farm.capacity ? farm.capacity+' '+guests : ask,
          farm.rooms != null && farm.rooms+' '+rooms].filter(Boolean).join(' · ')}</span>
      </div>
    </Link>
    <div className="ask-rates">
      {farm.prices.map(item => <div key={item.slot} data-selected={filters.slot === item.slot}>
        <span>{item.timing.replaceAll(':00','')}</span>
        <b>{item.price ? money(item.price) : price}</b>
      </div>)}
    </div>
    {farm.facilities.length > 0 && <p>{farm.facilities.join(' · ')}</p>}
    {farm.description && <details><summary>{details}</summary><p>{farm.description}</p></details>}
    <div className="ask-links">
      {(farm.photos > 0 || farm.videos > 0) && <Link to={url+'/photos'}>{photos} ({farm.photos}) · {farm.videos} {videos}</Link>}
      <Link className="ff-button" to={url+'/enquire'} state={{ guests: filters.guests || '' }}>{enquiry} <FiArrowUpRight /></Link>
    </div>
  </article>;
}

export default function Assistant() {
  const { farms, chat, setChat, version } = useOutletContext();
  const [params] = useSearchParams();
  const id = params.get('farm') || '';
  const farm = farms.find(f => f.id === id);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(null);
  const latest = useRef(null);
  const conversation = chat.scope === id ? chat.turns : [];
  const answer = conversation.at(-1)?.answer;
  const criteria = answer?.memory.filters;
  const filters = criteria ? [criteria.road, ...criteria.amenities,
    criteria.guests > 0 && criteria.guests+'+ '+local[answer.lang][0],
    criteria.rooms > 0 && criteria.rooms+'+ '+local[answer.lang][1],
    criteria.budget > 0 && '≤ '+money(criteria.budget), criteria.slot].filter(Boolean) : [];
  const changed = version && answer?.version && version !== answer.version && answer.version === chat.lastVersion;
  useEffect(() => {
    if (version && version === answer?.version && chat.lastVersion !== version) {
      setChat(prev => ({ ...prev, lastVersion: version }));
    }
  }, [version, answer, chat.lastVersion]);
  const urdu = chat.language === 'ur' || (chat.language === 'auto' && answer?.lang === 'ur');
  const label = (en, roman, ur) => urdu ? ur : chat.language === 'roman' || (chat.language === 'auto' && answer?.lang === 'roman') ? roman : en;
  const prompts = !conversation.length && farm
    ? [['Prices & facilities','What are the prices and facilities here?'], ['Photos & videos','Show photos and videos'], ['وقت پوچھیں','بکنگ کا وقت کیسے پوچھوں؟']]
    : answer?.cards.length > 1 ? [['Compare first two','Compare the first two'],['First one','Show details of the first'],['More options','Show more options'],['Start over','Reset search']]
    : suggestions;
  useEffect(() => () => pending.current?.abort(), [id]);
  useEffect(() => {
    if (conversation.length) latest.current?.scrollIntoView({ block: 'start' });
  }, [conversation.length, answer]);

  async function send(question) {
    if (busy || !question.trim()) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError('');
    const timer = setTimeout(() => controller.abort(), import.meta.env.DEV ? 68000 : 15000);
    try {
      const result = await fetch('/api/chat', {
        method: 'POST', credentials: 'omit', signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: question.trim(), language: chat.language, farmId: farm?.id, memory: answer?.memory })
      });
      if (!result.ok) throw new Error(String(result.status));
      const reply = await result.json();
      if (!reply.memory || !reply.message) throw new Error();
      const history = conversation.slice(-7).map(turn => ({ ...turn, answer: { ...turn.answer, cards: [] } }));
      setChat(prev => ({ ...prev, scope: id, lastVersion: version, turns: [...history, { question, answer: reply }] }));
      setDraft('');
    } catch (cause) {
      setError(cause.message === '429'
        ? label('Please wait a minute before asking again.', 'Ek minute baad poochein.', 'ایک منٹ بعد دوبارہ پوچھیں۔')
        : label('I can’t check listings right now. Try again or contact support.', 'Dobara koshish karein ya team se poochein.', 'دوبارہ کوشش کریں یا ٹیم سے رابطہ کریں۔'));
    } finally {
      clearTimeout(timer);
      setBusy(false);
    }
  }

  return <section className="ff-wrap ff-ask">
    <div className="ask-head">
      <Link to={farm ? '/farmhouses/'+id : '/'}>← {farm?.name || 'Explore'}</Link>
      <select aria-label="Reply language" disabled={busy} value={chat.language} onChange={e => setChat({ ...chat, language: e.target.value })}>
        <option value="auto">Auto language</option><option value="en">English</option>
        <option value="ur">اردو</option><option value="roman">Roman Urdu</option>
      </select>
      <button aria-label="Clear conversation" title="Clear conversation" disabled={busy}
        onClick={() => { setChat({ language: chat.language, turns: [] }); setDraft(''); setError(''); }}><FiRefreshCw /></button>
    </div>
    <div className="ask-welcome">
      <div className="ask-mark"><FiMessageCircle /> Fun_Farmhouses</div>
      <h1 dir="auto">{farm ? label('Ask about ', 'Is farm ki tafseel · ', 'تفصیل · ')+farm.name
        : label('What’s your plan?', 'Kya plan hai?', 'آپ کا کیا منصوبہ ہے؟')}</h1>
      <p dir="auto">{label('Tell me the area, group size or budget. I’ll check our listings.', 'Ilaqa, mehmaan ya budget batayein. Main listed farms check karoon ga.', 'علاقہ، مہمانوں کی تعداد یا بجٹ بتائیں۔ میں فہرست دیکھوں گا۔')}</p>
    </div>
    <ol aria-label="Conversation">
      {conversation.map(({ question, answer: a }, i) => {
        const last = i === conversation.length-1;
        return <li key={i} ref={last ? latest : null}>
          <p className="ask-question" dir="auto">{question}</p>
          <div className="ask-reply">
            <p dir="auto" lang={a.lang === 'ur' ? 'ur' : a.lang === 'roman' ? 'ur-Latn' : 'en'}>{a.message}</p>
            {last && !changed && filters.length > 0 && ['search','compare'].includes(a.tool) &&
              <small>{filters.join(' · ')} <button type="button" disabled={busy} onClick={() => send('Reset search')}>× Clear filters</button></small>}
            {last && changed && <button className="ff-button" disabled={busy} onClick={() => send(question)}>Listings changed · Check again</button>}
            {last && !changed && a.cards.map(card => <Card key={card.id} farm={card} lang={a.lang} filters={a.memory.filters} />)}
            {last && <div className="ask-sources"><span>{local[a.lang][8]}</span>
              {a.sources.map(link => <Link key={link.url} to={link.url}>{link.title} ↗</Link>)}
            </div>}
          </div>
        </li>;
      })}
    </ol>
    <div role="status" className={busy || error ? 'ask-status' : 'sr-only'}>{busy ? label('Checking listings…', 'Dekh raha hoon…', 'تلاش جاری ہے…') : error || answer?.message}</div>
    <div className="ask-prompts">
      {prompts.map(([name, q]) => <button type="button" key={q} disabled={busy} onClick={() => send(q)}>{name}</button>)}
    </div>
    <div className="ask-compose">
      <form onSubmit={e => { e.preventDefault(); send(draft); }}>
        <input aria-label="Message" autoComplete="off" dir="auto" maxLength={420} disabled={busy} value={draft}
          onChange={e => setDraft(e.target.value)} placeholder={label('Ask about a farmhouse…','Farm ke baare mein poochein…','فارم کے بارے میں پوچھیں…')} />
        <button type="submit" disabled={busy || !draft.trim()} aria-label="Send question"><FiArrowUp /></button>
      </form>
      <small><FiShield /> Leave out personal details. <Link to="/privacy">Privacy</Link> · <Link to={'/contact'+(farm ? '?farm='+farm.id : '')}>Contact support</Link></small>
    </div>
  </section>;
}
