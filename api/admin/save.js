import { getSupabaseAdmin } from '../../lib/supabase.js';
import { formToRow } from '../../lib/buildInvite.js';

function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return {};
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return res.status(503).json({ error: 'Admin form is not configured (missing ADMIN_PASSWORD)' });
  }

  try {
    const body = readBody(req);
    const password = String(body.password || '');
    if (password !== adminPassword) {
      return res.status(401).json({ error: 'Wrong admin password' });
    }

    const row = formToRow(body);
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('invitations')
      .upsert(row, { onConflict: 'key' })
      .select('key, groom_name, bride_name')
      .single();

    if (error) {
      console.error('admin/save', error);
      return res.status(500).json({ error: error.message || 'Failed to save invitation' });
    }

    const origin = `${req.headers['x-forwarded-proto'] || 'https'}://${req.headers['x-forwarded-host'] || req.headers.host}`;
    return res.status(200).json({
      ok: true,
      key: data.key,
      couple: `${data.groom_name} & ${data.bride_name}`,
      url: `${origin}/?key=${encodeURIComponent(data.key)}`
    });
  } catch (err) {
    console.error('admin/save', err);
    return res.status(400).json({ error: err.message || 'Could not save invitation' });
  }
}
