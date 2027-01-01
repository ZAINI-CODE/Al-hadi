import { supabaseCA } from './supabase-ca.js';
import postgres from 'postgres';

let pool;
export function database() {
  if (pool) return pool;
  if (!process.env.POSTGRES_URL) throw new Error('PostgreSQL is not configured.');
  const url = new URL(process.env.POSTGRES_URL);
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new Error('Invalid PostgreSQL configuration.');
  // Use only server-side credentials. Ignore provider-specific URL flags.
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) && !process.env.VERCEL;
  url.search = '';
  const supabase = url.hostname.endsWith('.pooler.supabase.com') || url.hostname.endsWith('.supabase.co');
  pool = postgres(url.href, {
    ssl: local ? false : supabase ? { ca: supabaseCA, rejectUnauthorized: true, servername: url.hostname } : 'verify-full',
    prepare: false, max: 2, idle_timeout: 15, connect_timeout: 12,
    onnotice: () => {}
  });
  return pool;
}

export async function closeDatabase() {
  const client = pool;
  pool = undefined;
  if (client) await client.end({ timeout: 5 });
}
