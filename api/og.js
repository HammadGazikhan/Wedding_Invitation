import React from 'react';
import { ImageResponse } from '@vercel/og';
import { fetchInviteRow } from '../lib/supabase.js';
import { mapInvite } from '../lib/mapInvite.js';

export const config = { runtime: 'edge' };

const h = React.createElement;

function notFoundImage() {
  return new ImageResponse(
    h(
      'div',
      {
        style: {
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
        }
      },
      'Invitation not found'
    ),
    { width: 1200, height: 630 }
  );
}

export default async function handler(req) {
  try {
    const { searchParams } = new URL(req.url);
    const key = (searchParams.get('key') || '').trim();
    const row = await fetchInviteRow(key);
    if (!row) return notFoundImage();

    const cfg = mapInvite(row);
    const couple = `${cfg.groom.name}  &  ${cfg.bride.name}`;
    const nikah = cfg.events[0];
    const reception = cfg.events[1];

    return new ImageResponse(
      h(
        'div',
        {
          style: {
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
          }
        },
        h(
          'div',
          {
            style: {
              display: 'flex',
              fontSize: 22,
              letterSpacing: 8,
              textTransform: 'uppercase',
              color: '#8a6f8c',
              marginBottom: 28
            }
          },
          "YOU'RE INVITED"
        ),
        h(
          'div',
          {
            style: {
              display: 'flex',
              fontSize: 72,
              fontStyle: 'italic',
              lineHeight: 1.1,
              marginBottom: 20
            }
          },
          couple
        ),
        h('div', {
          style: {
            display: 'flex',
            width: 320,
            height: 2,
            background: '#d4a1aa',
            marginBottom: 20
          }
        }),
        h(
          'div',
          {
            style: {
              display: 'flex',
              fontSize: 30,
              fontStyle: 'italic',
              color: '#8a6f8c',
              marginBottom: 36
            }
          },
          'Nikah Invitation'
        ),
        nikah
          ? h(
              'div',
              { style: { display: 'flex', fontSize: 26, marginBottom: 12 } },
              `Nikah  ·  ${nikah.day || ''}, ${nikah.date || ''}`
            )
          : null,
        reception
          ? h(
              'div',
              { style: { display: 'flex', fontSize: 26, marginBottom: 18 } },
              `Reception  ·  ${reception.day || ''}, ${reception.date || ''}`
            )
          : null,
        h(
          'div',
          { style: { display: 'flex', fontSize: 20, color: '#8a6f8c', marginTop: 8 } },
          'Pune'
        )
      ),
      { width: 1200, height: 630 }
    );
  } catch (err) {
    console.error('api/og', err);
    return new Response('Failed to render image', { status: 500 });
  }
}
