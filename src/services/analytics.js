const guestPage = /^\/(?:farmhouses\/[a-z0-9-]+)?$/;

// Allow only known guest page views. Omit query strings, fragments and booking URLs.
export function publicPageView(event) {
  if (event.type !== 'pageview') return null;
  let url;
  try {
    url = new URL(event.url);
  } catch {
    return null;
  }
  if (!guestPage.test(url.pathname)) return null;
  return { ...event, url: url.origin + url.pathname };
}
