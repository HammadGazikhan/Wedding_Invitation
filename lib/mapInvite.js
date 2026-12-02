/* Story template stays in code (duas / fixed wording). Names come from the DB row. */
export const STORY_TEMPLATE =
  'In the Name of Almighty Allah, the most Merciful and most Kind — we are honoured to welcome you to the Nikah of {groom} & {bride}, as they begin their journey together in faith and love.';

export function mapInvite(row) {
  const events = Array.isArray(row.events) ? row.events : [];
  return {
    key: row.key,
    groom: { name: row.groom_name, parents: row.groom_parents || '' },
    bride: { name: row.bride_name, parents: row.bride_parents || '' },
    memorial: row.memorial || '',
    invitationLine: row.invitation_line || '',
    tagline: row.tagline || '',
    from: row.from_name || '',
    presentNote: row.present_note || '',
    familyMessage: row.family_message || '',
    story: STORY_TEMPLATE,
    events,
    countdownTo: row.countdown_to,
    countdownLabel: row.countdown_label || 'Counting down to the Reception',
    music: {
      file: row.music_file || '',
      softSong: row.music_soft_song !== false,
      youtube: row.music_youtube || ''
    }
  };
}

export function inviteMeta(cfg, origin, key) {
  const couple = `${cfg.groom.name} & ${cfg.bride.name}`;
  const nikah = cfg.events[0];
  const reception = cfg.events[1];
  const descParts = [];
  if (nikah) {
    descParts.push(
      `Nikah: ${nikah.day?.slice(0, 3) || ''}, ${shortDate(nikah.date)} · ${nikah.venue}${nikah.time ? `, ${nikah.time}` : ''}`
    );
  }
  if (reception) {
    descParts.push(
      `Reception: ${reception.day?.slice(0, 3) || ''}, ${shortDate(reception.date)} · ${reception.venue}`
    );
  }
  const pageUrl = `${origin}/?key=${encodeURIComponent(key)}`;
  // Path-style image URL (no query string) — WhatsApp crawls these more reliably
  const imageUrl = `${origin}/og/${encodeURIComponent(key)}.png`;
  return {
    title: `${couple} — Nikah Invitation`,
    ogTitle: `${couple} — You're Invited`,
    description: descParts.join('. ') || `You are warmly invited to the Nikah of ${couple}.`,
    pageUrl,
    imageUrl,
    imageAlt: `${couple} — Nikah Invitation`
  };
}

function shortDate(dateStr) {
  if (!dateStr) return '';
  return dateStr.replace(/(\d+)(st|nd|rd|th)/, '$1').replace(/ December /, ' Dec ');
}
