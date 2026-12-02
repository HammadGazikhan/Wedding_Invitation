import { createClient } from '@supabase/supabase-js';

function requireUrl() {
  const url = process.env.SUPABASE_URL;
  if (!url) throw new Error('Missing SUPABASE_URL');
  return url;
}

export function getSupabase() {
  const key = process.env.SUPABASE_ANON_KEY;
  if (!key) throw new Error('Missing SUPABASE_ANON_KEY');
  return createClient(requireUrl(), key, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

/** Server-only client that can insert/update rows. Never expose this key in the browser. */
export function getSupabaseAdmin() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY');
  return createClient(requireUrl(), key, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

export async function fetchInviteRow(key) {
  const slug = String(key || '').trim().toLowerCase();
  if (!slug || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(slug)) return null;

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('invitations')
    .select('*')
    .eq('key', slug)
    .maybeSingle();

  if (error) throw error;
  return data || null;
}
