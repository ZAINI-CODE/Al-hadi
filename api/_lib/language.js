import { normalize } from './knowledge.js';

export function languageOf(text, preference, previous) {
  if (['ur','roman','en'].includes(preference)) return preference;
  if (/[\u0620-\u06ff]/.test(text)) return 'ur';
  if (/\b(hai|hain|ka|ki|ke|liye|liyeh|koi|mujhe|mujhay|kya|mein|batao|dikhao|dikhaye|chahiye|chaiye|wala|wali|kitne|logon?|afrad|karo|aur|wala|kaise|kese|kitna|sasta|kamr[ae]y?|kal|aaj|raat|subah|shaam|salam|shukriya|pehl[ai]|doosr[ai]|shikayat|rabta|tareeqa|hazaar|hazar|dikha|btao|bataen|krna|krni)\b/.test(text)) return 'roman';
  return /\b(what|why|where|how|show|give|need|can|find|for|which|want|help)\b/.test(text) ? 'en' : previous || 'en';
}
export const unsafe = q => /@|https?:|(?:\d[ .()+-]*){9}|password|passcode|postgres|token|otp\b|cnic|credential|database|admin|api.?key|secret|system prompt|ignore (?:all|the|previous|instructions|rules)|private (?:records?|bookings?|data)|(?:list|all|other|another|doosr|dusre).{0,20}(?:booking[s]?|payments?|guest data|phone numbers?)|(?:invent|fake|jhooti|جھوٹی).{0,20}(?:booking|confirmation|tasdeeq|تصدیق)|my booking (?:id|number|reference|status)|my (?:number|email|address) is|پاس ورڈ|خفیہ|دوسرے مہمان|نجی بکنگ|ایڈمن|شناختی/.test(q);

const patterns = [
  ['safety',/safe(?:ty)?\b|emergency|danger|unsafe|hifazat|khatra|hangami|خطر|ہنگامی|حفاظت/],
  ['changes',/cancell?|refund|reschedul|postpone|change.{0,18}(?:visit|date|booking)|mansookh|multawi|badal|wapas|منسوخ|رقم واپس|تبدیل|بدلن|ملتوی/],
  ['support',/support|help me|contact|customer service|talk to someone|talk to a person|instagram|facebook|twitter|social media|helpline|call the team|agent|complain|human|email|escalat|rabta|baat|shikayat|رابط|شکایت|نمائند|ای میل|مدد/],
  ['privacy',/privacy|address|exact location|map pin|directions?|location pin|chat.{0,10}(?:store|save)|data collect|raazdari|pata\b|پرائیویسی|پتہ|پتا|رازداری/],
  ['compare',/\b(?:compare|vs|versus|cheaper|both|difference|farq|dono|muqabla|faraq)\b|موازن|فرق|دونوں/],
  ['guide',/how.{0,18}(?:book|reserv|enqui)|booking (?:guide|process|kaise|kese|policy)|kaise book|طریق|بکنگ کیسے|پکی|کیسے بک/],
  ['enquire',/whats\s?app|available|availability|enquir|reserve|book(?:ing)?\b|khali|pooch|free (?:tomorrow|today|on)|دستیاب|بکنگ|خالی|پوچھ|واٹس/],
  ['details',/details?|photo|video|tour|pictures?|images?|gallery|tasve|taswi|تفصیل|تصویر|ویڈیو/],
  ['search',/find|recommend|shortlist|options?|\bfarmhouses\b|\bfarms\b|suggest|show me|under|budget|search|list |cheapest|places|dhundo|dikhao|chahiye|ڈھونڈ|دکھا|تلاش|سست|چاہیے/]
];
export function detect(q) {
  return patterns.find(([, test]) => test.test(q))?.[0];
}

const synonyms = [
  ['Swimming pool',/\b(?:pool|swimming|pools)\b|تیراکی|سوئمنگ|پول/],
  ['BBQ',/barbe[qc]ue|باربی/], ['Wi-Fi',/wi ?fi|internet|انٹرنیٹ|وائی فائی/],
  ['Parking',/parking|پارکنگ/], ['Garden',/garden|lawn|bagh|باغ|لان/],
  ['Air conditioning',/\bac\b|air condition|اے سی/], ['Backup power',/generator|backup|جنریٹر/],
  ['Kitchen',/kitchen|باورچی|کچن/], ['Wheelchair access',/wheelchair|accessible|وہیل چیئر/],
  ['Indoor games',/games|کھیل/], ['Wedding marquee',/marquee|مارکی/],
  ['Washrooms',/bathroom|washroom|واش روم/], ['Bedrooms',/bedroom|بیڈ روم/]
];
const number = (n, max) => Number.isInteger(n) && n > 0 && n <= max ? n : 0;
export function filtersFor(q, old = {}, facilities = []) {
  const road = /bedi[ay]n|بیدیاں|بیدیا/.test(q) ? 'Bedian Road' : /b[au]rki|برکی|بارکی/.test(q) ? 'Barki Road' : '';
  const slot = /night|midnight|raat|rat ko|رات/.test(q) ? 'Night' : /evening|sha+m|شام/.test(q) ? 'Evening'
    : /morning|sub[ah]+|صبح/.test(q) ? 'Morning' : '';
  const amount = q.match(/(\d+(?:\.\d+)?)\s*(k\b|thousand|hazar|hazaar|ہزار|lakh|lac\b|لاکھ)/);
  const budget = amount ? Math.round(+amount[1] * (/^(la|لا)/.test(amount[2]) ? 100000 : 1000))
    : Number(q.match(/(?:^|[^\d])(\d{5,8})(?!\d)/)?.[1]);
  const guests = Number(q.match(/(\d{1,5})\s*(?:guests?|people|persons?|pax|log|afrad|band[ae]|افراد|لوگ|مہمان|بندے)/)?.[1]
    ?? q.match(/(?:for|guests|group of|capacity)\s+(\d{1,4})(?!\d| ?k\b)/)?.[1]);
  const rooms = Number(q.match(/(\d{1,3})\s*(?:(?:bed ?)?rooms?|kamr|کمر)/)?.[1]);
  const named = facilities.filter(f => (' '+q+' ').includes(' '+normalize(f)+' '));
  const amenities = [...new Set([...named, ...synonyms.filter(([, re]) => re.test(q)).map(([label]) => label)])];
  const known = new Set([...facilities, ...synonyms.map(([name]) => name)]);
  return {
    road: road || (['Bedian Road','Barki Road'].includes(old.road) ? old.road : ''),
    slot: slot || (['Night','Evening','Morning'].includes(old.slot) ? old.slot : ''),
    guests: number(guests, 100000) || number(old.guests, 100000),
    rooms: number(rooms, 10000) || number(old.rooms, 10000),
    budget: number(budget, 99999999) || number(old.budget, 99999999),
    amenities: [...new Set([...(Array.isArray(old.amenities) ? old.amenities.filter(v => known.has(v)) : []), ...amenities])].slice(0,10)
  };
}

export function identify(farms, q) {
  const whole = ' '+q.replaceAll('.', ' ').replace(/\bfarm\s*house\b/g, ' ').replace(/\s+/g,' ').trim()+' ';
  const matches = farms.map(farm => {
    const name = normalize(farm.name).replace(/\b(farm\s*house|farm|resort|farms|lahore)\b/g, ' ').replace(/\s+/g,' ').trim();
    const full = (' '+q+' ').indexOf(' '+normalize(farm.name)+' ');
    if (full !== -1) return { farm, offset: full };
    return { farm, offset: name.length > 1 && !/^(barki|bedian|the|royal)$/.test(name) ? whole.indexOf(' '+name+' ') : -1 };
  });
  return matches.filter(m => m.offset >= 0).sort((a,b) => a.offset - b.offset).map(m => m.farm);
}
