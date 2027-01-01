import test from 'node:test';
import assert from 'node:assert/strict';
import { profileUrl, socialProfiles } from '../src/services/socials.js';
import { initialFarms, validateDirectory, guestDirectory, CONTACT } from '../api/_lib/venues.js';

test('profile links support handles and remove tracking parameters', () => {
  assert.equal(profileUrl('instagram', '@my_farm'), 'https://www.instagram.com/my_farm');
  assert.equal(profileUrl('facebook', 'facebook.com/Example.Farm/?ref=app'), 'https://www.facebook.com/Example.Farm');
  assert.equal(profileUrl('facebook', 'https://www.facebook.com/profile.php?id=123&x=2'), 'https://www.facebook.com/profile.php?id=123');
  assert.equal(profileUrl('x', 'https://twitter.com/visitfarm'), 'https://x.com/visitfarm');
});

test('rejects unrelated domains, posts and scripts', () => {
  for (const value of ['javascript:alert(1)', 'https://x.com@evil.test/a', 'https://x.com.evil.test/a',
    'https://x.com/me/status/3', 'https://x.com/intent', 'http://x.com/me', 'https://x.com/', 'https://instagram.com/myname']) {
    assert.equal(profileUrl('x', value), '');
    assert.throws(() => socialProfiles({ x: value }, true), /profile URL/);
  }
});

test('guest settings only show configured profiles and allow removal', () => {
  const before = { farms: initialFarms(), whatsapp: CONTACT };
  assert.deepEqual(guestDirectory(before).socials, {
    instagram: 'https://www.instagram.com/fun_farmhouses',
    facebook: 'https://www.facebook.com/fun_farmhouses',
    x: 'https://x.com/fun_farmhouses'
  });
  const next = validateDirectory({ ...before, socials: { x: '@farm', facebook: '', private: 'hidden' } }, before);
  assert.deepEqual(guestDirectory(next).socials, { x: 'https://x.com/farm' });
  assert.deepEqual(validateDirectory(before, next).socials, next.socials);
  assert.deepEqual(validateDirectory({ ...next, socials: { x: '' } }, next).socials, {});
});
