import { ImageResponse } from '@vercel/og';
import { fetchInviteRow } from '../lib/supabase.js';
import { mapInvite } from '../lib/mapInvite.js';

export const config = { runtime: 'edge' };

function shortDate(dateStr) {
  if (!dateStr) return '';
  return String(dateStr);
}

export default async function handler(req) {
  try {
    const { searchParams } = new URL(req.url);
    const key = (searchParams.get('key') || '').trim();
    const row = await fetchInviteRow(key);

    if (!row) {
      return new ImageResponse(
        (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#f2dcdc',
              color: '#5b4a5d',
              fontSize: 42,
              fontFamily: 'Georgia, serif'
            }}
          >
            Invitation not found
          </div>
        ),
        { width: 1200, height: 630 }
      );
    }

    const cfg = mapInvite(row);
    const couple = `${cfg.groom.name}  &  ${cfg.bride.name}`;
    const nikah = cfg.events[0];
    const reception = cfg.events[1];

    return new ImageResponse(
      (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#f2dcdc',
            color: '#5b4a5d',
            border: '24px solid #e9d0d4',
            fontFamily: 'Georgia, serif'
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: 22,
              letterSpacing: 8,
              textTransform: 'uppercase',
              color: '#8a6f8c',
              marginBottom: 28
            }}
          >
            YOU&apos;RE INVITED
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 72,
              fontStyle: 'italic',
              lineHeight: 1.1,
              marginBottom: 20
            }}
          >
            {couple}
          </div>
          <div
            style={{
              display: 'flex',
              width: 320,
              height: 2,
              background: '#d4a1aa',
              marginBottom: 20
            }}
          />
          <div
            style={{
              display: 'flex',
              fontSize: 30,
              fontStyle: 'italic',
              color: '#8a6f8c',
              marginBottom: 36
            }}
          >
            Nikah Invitation
          </div>
          {nikah ? (
            <div style={{ display: 'flex', fontSize: 26, marginBottom: 12 }}>
              {`Nikah  ·  ${nikah.day || ''}, ${shortDate(nikah.date)}`}
            </div>
          ) : null}
          {reception ? (
            <div style={{ display: 'flex', fontSize: 26, marginBottom: 18 }}>
              {`Reception  ·  ${reception.day || ''}, ${shortDate(reception.date)}`}
            </div>
          ) : null}
          <div style={{ display: 'flex', fontSize: 20, color: '#8a6f8c', marginTop: 8 }}>
            Pune
          </div>
        </div>
      ),
      { width: 1200, height: 630 }
    );
  } catch (err) {
    console.error('api/og', err);
    return new Response('Failed to render image', { status: 500 });
  }
}
