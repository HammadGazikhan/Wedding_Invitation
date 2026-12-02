/**
 * Checks that the faizan-ayesha row exists in Supabase.
 * Usage: node --env-file=.env scripts/verify-invite.mjs
 */
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_ANON_KEY;

if (!url || !key || url.includes('YOUR_PROJECT') || key.includes('your_anon')) {
  console.error('Create a .env file with real SUPABASE_URL and SUPABASE_ANON_KEY first.');
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false }
});

const { data, error } = await supabase
  .from('invitations')
  .select('key, groom_name, bride_name, countdown_to, events')
  .eq('key', 'faizan-ayesha')
  .maybeSingle();

if (error) {
  console.error('Supabase error:', error.message);
  console.error('If the table is missing, run supabase/schema.sql in the Supabase SQL Editor.');
  process.exit(1);
}

if (!data) {
  console.error('No row with key=faizan-ayesha. Run supabase/schema.sql in the Supabase SQL Editor.');
  process.exit(1);
}

console.log('OK — invitation found:');
console.log(`  ${data.groom_name} & ${data.bride_name}`);
console.log(`  key: ${data.key}`);
console.log(`  events: ${Array.isArray(data.events) ? data.events.length : 0}`);
console.log(`  countdown: ${data.countdown_to}`);
