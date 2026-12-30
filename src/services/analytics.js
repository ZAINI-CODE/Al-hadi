const publicPages = new Set(['/', '/gallery', '/facilities', '/pricing', '/location', '/availability']);

// Allow only known guest page views. Omit query strings, fragments and booking URLs.
export function publicPageView(event) {
  if (event.type !== 'pageview') return null;
  let url;
  try {
    url = new URL(event.url);
  } catch {
    return null;
  }
  if (!publicPages.has(url.pathname)) return null;
  return { ...event, url: url.origin + url.pathname };
}
