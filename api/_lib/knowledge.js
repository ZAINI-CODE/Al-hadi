import { guides, pages, questions } from '../../src/services/publicContent.js';

export function normalize(value) {
  return value.normalize('NFKC').toLowerCase().replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) & 15))
    .replace(/(\d),(?=\d{3})/g, '$1').replace(/[\u064b-\u065f]/g, '').replace(/[^\p{L}\p{N}.]+/gu, ' ').trim();
}
const ignore = new Set('has have does is if there here there an can some place places venue venues who any where when how much this these at all which i to what the this which that about for are any have you show please me my with tell a on do is of in and farms farmhouse farm house hai hain ka ki ke kya mujhe my ko wala chahiye aur mein par hai میں ہے کی کے کا اور کیا'.split(' '));
export const terms = text => [...new Set(normalize(text).split(/[ .]+/).filter(x => x && !ignore.has(x)))];

export const general = [
  ...Object.entries(pages).map(([url, [title, body]]) => ({ url, title, body })),
  ...Object.entries(guides).flatMap(([key, g]) => g.sections.map(([title, body]) => ({ url: '/' + key, title, body }))),
  ...questions.map(([title, body]) => ({ url: '/help', title, body }))
];

// A request receives its own snapshot. Warm invocations reuse only identical documents.
// This synchronous diff also drops unpublished sources, without a background queue.
export function makeIndex() {
  let cache = new Map();
  return (farms, docs = general) => {
    const next = new Map();
    const documents = [...docs, ...farms.filter(f => f.listed).map(f => ({
      url: '/farmhouses/' + f.id, id: f.id, title: f.name, body: f.description,
      extra: [f.area, ...f.facilities, ...f.photos.map(p => p.caption), ...f.videos.map(p => p.caption)].join(' ')
    }))];
    for (const doc of documents) {
      const key = JSON.stringify(doc);
      next.set(key, cache.get(key) ?? { ...doc, words: new Set(terms([doc.title, doc.body, doc.extra].join(' '))),
        heading: new Set(terms(doc.title)) });
    }
    cache = next;
    return query => {
      const words = terms(query);
      const weights = words.map(word => Math.log(1 + next.size /
        (1 + [...next.values()].filter(doc => doc.words.has(word)).length)));
      return [...next.values()].map(doc => ({ ...doc, score: words.reduce((total, w, i) =>
        total + weights[i] * (doc.heading.has(w) ? 3 : doc.words.has(w) ? 1 : 0), 0) }))
        .filter(d => d.score > 0).sort((a, b) => b.score - a.score);
    };
  };
}
export const indexPublic = makeIndex();
