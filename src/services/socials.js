export const supportEmail = 'funfarmhousedeals@gmail.com';
export const defaultProfiles = { instagram: 'fun_farmhouses', facebook: 'fun_farmhouses', x: 'fun_farmhouses' };

export const networks = {
  instagram: { label: 'Instagram', host: 'www.instagram.com', handle: /^[a-z0-9_](?:[a-z0-9_.]{0,28}[a-z0-9_])?$/i },
  facebook: { label: 'Facebook', host: 'www.facebook.com', handle: /^[a-z0-9_.]{1,80}$/i },
  x: { label: 'X (Twitter)', host: 'x.com', handle: /^[a-z0-9_]{1,15}$/i }
};

// Rebuild URLs from known hosts and a single profile name. Discard tracking data.
export function profileUrl(key, input) {
  const { host, handle } = networks[key];
  if (typeof input !== 'string' || input.length > 500) return '';
  let value = input.trim();
  if (!value) return '';
  if (value.includes('/')) {
    let url;
    try { url = new URL(/^https:\/\//i.test(value) ? value : 'https://' + value); }
    catch { return ''; }
    const hostname = url.hostname.replace(/^www\./, '');
    if (url.protocol !== 'https:' || url.username || url.password || url.port ||
      (hostname !== host.replace(/^www\./, '') && !(key === 'x' && hostname === 'twitter.com'))) return '';
    value = url.pathname.slice(1).replace(/\/$/, '');
    if (key === 'facebook' && value === 'profile.php') {
      const id = url.searchParams.get('id');
      return /^\d{1,25}$/.test(id) ? 'https://' + host + '/profile.php?id=' + id : '';
    }
  }
  value = value.replace(/^@/, '');
  if (!handle.test(value) || value.includes('..') || /^(?:\.|login|share|explore|intent|profile\.php|sharer\.php|l\.php|reels?|p|stories|home|i|groups|watch)$/i.test(value)) return '';
  return 'https://' + host + '/' + value;
}

export function socialProfiles(values = defaultProfiles, validate = false) {
  const profiles = {};
  for (const [key, network] of Object.entries(networks)) {
    const input = values?.[key];
    if (input == null || (typeof input === 'string' && !input.trim())) continue;
    const url = profileUrl(key, input);
    if (url) profiles[key] = url;
    else if (validate) throw new TypeError('Check the ' + network.label + ' handle or profile URL.');
  }
  return profiles;
}
