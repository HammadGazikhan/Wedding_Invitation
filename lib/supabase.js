import { createClient } from '@supabase/supabase-js';

export function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_ANON_KEY');
  }
  return createClient(url, key, {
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
