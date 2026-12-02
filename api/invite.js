import { fetchInviteRow } from '../lib/supabase.js';
import { mapInvite } from '../lib/mapInvite.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const key = typeof req.query.key === 'string' ? req.query.key : '';
    const row = await fetchInviteRow(key);
    if (!row) return res.status(404).json({ error: 'Invitation not found' });
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return res.status(200).json(mapInvite(row));
  } catch (err) {
    console.error('api/invite', err);
    return res.status(500).json({ error: 'Failed to load invitation' });
  }
}
