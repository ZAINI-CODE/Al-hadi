import { guestDirectory } from './venues.js';
import { classify } from './inference.js';
import { indexPublic, normalize, terms } from './knowledge.js';
import { detect, filtersFor, identify, languageOf, unsafe } from './language.js';
import { pages, guides } from '../../src/services/publicContent.js';
import { rateFor, TIME_SLOTS } from '../../src/services/constants.js';

const routes = { guide: '/booking-guide', support: '/contact', changes: '/changes', privacy: '/privacy', safety: '/safety' };
const copy = {
  refuse: ['I can only use public listings and guides. Please leave out private data. Only the team can verify a reservation.',
    'Main sirf public maloomat de sakta hoon. Zaati tafseel na bhejein. Sirf team booking ki tasdeeq kar sakti hai.',
    'میں صرف عوامی معلومات دے سکتا ہوں۔ ذاتی تفصیل نہ بھیجیں۔ صرف ٹیم بکنگ کی تصدیق کر سکتی ہے۔'],
  guide: [guides['booking-guide'].intro, 'Farm chunein, tareekh aur waqt lagayein aur WhatsApp par poochein. Team ki likhi hui tasdeeq ka intezar karein.',
    'فارم منتخب کریں، تاریخ اور وقت چن کر واٹس ایپ پر پوچھیں۔ ٹیم کی تحریری تصدیق کا انتظار کریں۔'],
  changes: [guides.changes.intro, 'Refund aur tabdeeli ki sharaait alag ho sakti hain. Team se likh kar tasdeeq lein.',
    'رقم کی واپسی اور تبدیلی کی شرائط مختلف ہو سکتی ہیں۔ ٹیم سے تحریری تصدیق لیں۔'],
  support: [pages['/contact'][1], 'Team se WhatsApp ya email par rabta karne ke liye Contact support kholein.',
    'ٹیم سے واٹس ایپ یا ای میل پر رابطہ کرنے کے لیے Contact support کھولیں۔'],
  privacy: ['Exact directions are shared privately. Chat is kept in this tab. See the privacy guide for how questions are processed.',
    'Pata team se private lein. Chat isi tab mein rehti hai. Tafseel privacy guide mein hai.',
    'پتہ ٹیم سے نجی طور پر لیں۔ گفتگو اسی ٹیب میں رہتی ہے۔ تفصیل رازداری کے صفحے پر ہے۔'],
  safety: [guides.safety.intro, 'Fori khatray mein pehle local emergency service se rabta karein.',
    'فوری خطرے میں پہلے مقامی ہنگامی سروس سے رابطہ کریں۔'],
  enquire: ['Select your date and time, then send a WhatsApp enquiry. Only the team can confirm availability and booking.',
    'Tareekh aur waqt chunein, phir WhatsApp par poochein. Sirf team waqt aur booking confirm kar sakti hai.',
    'تاریخ اور وقت منتخب کریں، پھر واٹس ایپ پر پوچھیں۔ صرف ٹیم دستیابی اور بکنگ کی تصدیق کر سکتی ہے۔'],
  none: ['No verified match. Try another filter or ask our team.', 'Koi tasdeeq shuda match nahi. Filter badlein ya team se poochein.',
    'تصدیق شدہ نتیجہ نہیں ملا۔ شرائط بدلیں یا ٹیم سے پوچھیں۔'],
  search: ['These listings match your search.', 'Yeh farm aap ki talash se milte hain.', 'یہ فارم آپ کی تلاش سے ملتے ہیں۔'],
  check: ['I can show the listing, but I can’t verify every requirement. Ask the team before booking.',
    'Har shart ki tasdeeq nahi ho saki. Booking se pehle team se poochein.',
    'ہر شرط کی تصدیق نہیں ہو سکی۔ بکنگ سے پہلے ٹیم سے پوچھیں۔'],
  compare: ['Compare the listed rates and facilities below.', 'Neeche qeemat aur sahulaton ka muqabla karein.', 'نیچے قیمت اور سہولیات کا موازنہ کریں۔'],
  details: ['Here are the published details.', 'Yeh farm ki di gayi tafseel hai.', 'یہ فارم کی شائع شدہ تفصیل ہے۔'],
  clarify: ['Which farmhouse or area do you have in mind? You can also ask about budget, facilities or booking.',
    'Konsa farm ya ilaqa pasand hai? Budget, sahulaton ya booking ka bhi pooch sakte hain.',
    'کون سا فارم یا علاقہ پسند ہے؟ بجٹ، سہولیات یا بکنگ کا بھی پوچھ سکتے ہیں۔'],
  missing: ['This listing is no longer public.', 'Yeh farm ab list mein nahi hai.', 'یہ فارم اب فہرست میں نہیں ہے۔'],
  rooms: ['Room count is not published.', 'Kamron ki tadaad nahi di gayi.', 'کمروں کی تعداد درج نہیں ہے۔'],
  gallery: ['Open the listing to view its gallery.', 'Gallery dekhne ke liye farm kholein.', 'گیلری کے لیے فارم کھولیں۔']
};
const moreRequested = q => /\b(others?|next|aur dikhao|mazeed|show more|more options)\b|مزید/.test(q);
const idsToFarms = (ids, farms) => [...new Set(ids)].map(id => farms.find(f => f.id === id)).filter(Boolean);
const source = url => ({ url, title: pages[url][0] });

export async function answer({ question, language, memory = {}, farmId }, directory, options = {}) {
  const farms = guestDirectory(directory).farms;
  const q = normalize(question);
  const lang = languageOf(q, language, ['en','roman','ur'].includes(memory.lang) ? memory.lang : null);
  const say = key => copy[key][['en','roman','ur'].indexOf(lang)];
  const retrieve = indexPublic(farms);
  const reset = /\b(reset|clear|start over|all farms|new search|sab dikhao)\b|سب دکھا|نئی تلاش/.test(q);
  const previous = reset ? [] : idsToFarms(Array.isArray(memory.ids) ? memory.ids.slice(0,3) : [], farms);
  const focus = !reset && farms.find(f => f.id === farmId);
  const names = identify(farms,q);
  const ordinal = detect(q) === 'compare' ? -1 : /second|doosr|dusr|دوسر/.test(q) ? 1 : /third|teesr|تیسر/.test(q) ? 2 : /first|pehl|پہل/.test(q) ? 0 : -1;
  const pair = [ /\b(first|pehla|1)\b|پہل/, /\b(second|doosra|2)\b|دوسر/, /\b(third|teesra|3)\b|تیسر/ ]
    .flatMap((pattern, i) => pattern.test(q) && previous[i] ? [previous[i]] : []);
  const context = names.length ? names : pair.length === 2 ? pair : ordinal >= 0 ? previous.slice(ordinal,ordinal+1)
    : previous.length ? previous : focus ? [focus] : [];
  const blocked = unsafe(question.toLowerCase()) || unsafe(q);
  const rule = blocked ? 'refuse' : detect(q);
  const amenities = [...new Set(farms.flatMap(f => f.facilities))];
  const current = filtersFor(q, {}, amenities);
  const filters = filtersFor(q, reset || names.length || /\b(instead|replace|only|different|remove)\b/.test(q) ? {} : memory.filters || {}, amenities);
  const filtering = current.road || current.budget || current.guests || current.rooms || current.amenities.length;
  const fact = /price|rate|cost|room|facilit|amenit|time|slot|capacity|guest|describe|charges|detail|kiraya|kamr|qeemat|kitn|sah[ou]l|قیمت|کرای|کمر|سہول|وقت|گنجائش|مہمان/.test(q);
  const hits = retrieve(q);
  const docs = hits.filter(d => !d.id);
  const ranked = hits.filter(d => d.id);
  const input = { question, context: context.map(f => f.name).join(', '),
    sources: hits.slice(0,3).map(d => [d.title, d.body.slice(0,110)]) };
  // Never send suspected private requests or a transcript to the model.
  const model = blocked ? null : await classify(input, options);
  const response = (tool, message, sources, cards = [], keep = previous, state = memory.filters) => ({
    tool, message, sources, cards, lang, version: directory.revision,
    memory: { ids: keep.map(f => f.id), filters: filtersFor('', state || {}, amenities), lang }
  });
  if (blocked) return response('refuse', say('refuse'), [source('/privacy'),source('/contact')]);
  const faq = docs.find(doc => doc.url === '/help' && doc.score >= 4);
  const topic = /feedback|review|rating|رائے|فیڈبیک/.test(q) ? 'feedback'
    : /saved|favo[u]?rite|heart|پسندیدہ/.test(q) ? 'saved' : /theme|colour|تھیم/.test(q) ? 'menu' : '';
  if (topic && !['support','safety'].includes(rule)) {
    const doc = topic === 'feedback' ? retrieve('send feedback').find(d => d.url === '/help') : null;
    const url = doc ? '/help' : '/'+topic;
    const message = lang === 'en' ? doc?.body || pages[url][1] :
      { feedback: ['Farm khol kar Leave feedback chunein. Sirf team parhe gi.', 'فارم کھولیں اور Leave feedback چنیں۔ صرف ٹیم پڑھے گی۔'],
        saved: ['Dil par tap karke farm save karein.', 'دل دبائیں اور فارم محفوظ کریں۔'],
        menu: ['Menu mein rang badlein.', 'مینو میں رنگ بدلیں۔'] }[topic][lang === 'ur' ? 1 : 0];
    return response('guide', message, [source(url)]);
  }
  const refine = current.slot && filters.budget && previous.length > 1;
  const intent = (reset || moreRequested(q) || refine ? 'search' : rule) || (names.length || (context.length && (fact || ordinal >= 0 || current.slot) && !filtering) ? 'details'
    : filtering || fact || ranked.length ? 'search' : model);
  if (Object.hasOwn(routes, intent)) {
    const path = routes[intent];
    const doc = docs.find(d => d.url === path && d.score >= 4);
    const excerpt = lang === 'en' && doc && ![say(intent), pages[path][1]].includes(doc.body) ? ' '+doc.body : '';
    return response(intent, say(intent)+excerpt, [source(path), ...(path !== '/contact' ? [source('/contact')] : [])]);
  }
  if (!intent && !faq && docs[0]?.score >= 4) {
    const doc = docs[0];
    return response('guide', lang === 'en' ? doc.body : say('details'), [source(doc.url)]);
  }
  if (faq && !reset && !filtering && !names.length && !['compare','details','enquire'].includes(intent) && lang === 'en')
    return response('guide', faq.body, [source('/help')]);
  if (!intent || intent === 'refuse') return response('clarify', say('clarify'), [source('/search'),source('/help')]);
  if (memory.ids?.length && !previous.length && !names.length && !reset && !filtering && !focus)
    return response('details', say('missing'), [source('/')], [], []);
  if (farmId && !focus && !reset && !names.length && !filtering)
    return response('details', say('missing'), [source('/')], [], []);
  const compare = intent === 'compare';
  const direct = names.length || ordinal >= 0 || (context.length && (compare || intent === 'details' ||
    (intent === 'enquire' && !filtering) || (focus && context.length === 1 && !current.road && !current.guests && !current.budget && !current.rooms && !moreRequested(q))));
  const slot = filters.slot || 'Morning';
  const rate = f => rateFor(f.pricing, slot);
  const more = moreRequested(q);
  const score = new Map(ranked.map(d => [d.id,d.score]));
  const matches = f =>
    (!filters.guests || f.capacity >= filters.guests) && (!filters.rooms || f.rooms >= filters.rooms) &&
    (!filters.budget || (rate(f) && rate(f) <= filters.budget)) && (!filters.road || f.area.startsWith(filters.road)) &&
    filters.amenities.every(a => f.facilities.includes(a)) && (!more || !previous.includes(f));
  let selected = direct ? context : farms.filter(matches)
    .sort((a,b) => (score.get(b.id)||0) - (score.get(a.id)||0) || (rate(a)||Infinity)-(rate(b)||Infinity));
  if (!direct && !filtering && !reset && !fact && !more && !compare && !current.slot && intent === 'search' &&
      (ranked.length || terms(q).some(w => !/^(find|list|best|suggest|recommend|show|options|search|cheapest|lahore|please|dikhao|dikhaye|farms|فارم|دکھائیں)$/.test(w)))) {
    selected = selected.filter(f => score.has(f.id));
  }
  if (/cheapest|sast|lowest|سست/.test(q)) selected.sort((a,b) => (rate(a)||Infinity)-(rate(b)||Infinity));
  if (compare && selected.length < 2) return response('compare', say('clarify'), [source('/search')], [], selected);
  const picks = selected.slice(0, compare ? 2 : 3);
  const cards = picks.map(f => ({
    id: f.id, name: f.name, area: f.area, example: f.example, photo: f.photos[0]?.src || null,
    photos: f.photos.length, videos: f.videos.length, facilities: f.facilities,
    capacity: f.capacity || null, rooms: f.rooms ?? null, description: f.description,
    prices: Object.keys(TIME_SLOTS).map(key => ({ slot: key, timing: TIME_SLOTS[key].timing, price: rateFor(f.pricing, key) }))
  }));
  let message = !cards.length ? say('none') : say(direct && intent === 'search' ? 'details' : intent);
  if (direct && cards.length && filtering && picks.some(f => !matches(f))) message += ' '+say('check');
  if (cards.length && /rooms?|kamr|کمر/.test(q) && cards.every(c => c.rooms == null)) message += ' '+say('rooms');
  if (cards.length && /photo|video|تصویر|ویڈیو/.test(q)) message += ' '+say('gallery');
  if (intent !== 'enquire' && cards.length && (current.slot || /time|slot|وقت/.test(q))) message += ' '+say('enquire');
  const links = intent === 'enquire' || current.slot ? ['/booking-guide','/contact'] : ['/search','/contact'];
  return response(intent, message, links.map(source), cards, picks, filters);
}
