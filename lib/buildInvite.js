const DEFAULT_NIKAH = {
  venue: 'Kausar Baugh Masjid',
  address: 'Kausar Baugh, Kondhwa, Pune 411048',
  lat: 18.47299,
  lng: 73.89273,
  placeId: 'ChIJPVIcGGPqwjsRrKNTG7yD_PE',
  time: 'After Namaz-e-Maghrib'
};

const DEFAULT_RECEPTION = {
  venue: 'Jehangir Baugh Lawns',
  address: 'Opp. Kaka Halwai, Fatima Nagar, Wanowrie, Pune 411013',
  lat: 18.505472,
  lng: 73.900939,
  placeId: 'ChIJB2QPH8bBwjsR23Iw5hxl8zs',
  time: 'Dinner at 7:30 PM onwards'
};

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

function ordinal(n) {
  const j = n % 10;
  const k = n % 100;
  if (j === 1 && k !== 11) return `${n}st`;
  if (j === 2 && k !== 12) return `${n}nd`;
  if (j === 3 && k !== 13) return `${n}rd`;
  return `${n}th`;
}

/** Parse YYYY-MM-DD as a calendar date in Asia/Kolkata sense (no TZ shift). */
export function parseYmd(ymd) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || '').trim());
  if (!m) return null;
  const y = +m[1];
  const mo = +m[2];
  const d = +m[3];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return { y, mo, d, dt };
}

export function formatDisplayDate(ymd) {
  const p = parseYmd(ymd);
  if (!p) return '';
  return `${ordinal(p.d)} ${MONTHS[p.mo - 1]} ${p.y}`;
}

export function weekdayName(ymd) {
  const p = parseYmd(ymd);
  if (!p) return '';
  return DAYS[p.dt.getUTCDay()];
}

export function slugifyKey(groom, bride) {
  const clean = s => String(s || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const g = clean(groom);
  const b = clean(bride);
  if (!g || !b) return '';
  return `${g}-${b}`.slice(0, 64);
}

export function buildParents(mother, father, kind) {
  const m = String(mother || '').trim();
  const f = String(father || '').trim();
  if (kind === 'groom') {
    if (m && f) return `S/o Mrs. ${m} and Mr. ${f}`;
    if (f) return `S/o Mr. ${f}`;
    if (m) return `S/o Mrs. ${m}`;
  } else {
    if (m && f) return `D/o Mrs. ${m} and Mr. ${f}`;
    if (f) return `D/o Mr. ${f}`;
    if (m) return `D/o Mrs. ${m}`;
  }
  return '';
}

export function buildMemorial(mother, father) {
  const m = String(mother || '').trim();
  const f = String(father || '').trim();
  if (m && f) return `Mrs. ${m} and Mr. ${f}`;
  if (f) return `Mr. ${f}`;
  if (m) return `Mrs. ${m}`;
  return '';
}

/**
 * Turn the simple admin form payload into an invitations table row.
 */
export function formToRow(body) {
  const groomName = String(body.groomName || '').trim();
  const brideName = String(body.brideName || '').trim();
  const groomMother = String(body.groomMother || '').trim();
  const groomFather = String(body.groomFather || '').trim();
  const brideMother = String(body.brideMother || '').trim();
  const brideFather = String(body.brideFather || '').trim();

  let key = String(body.key || '').trim().toLowerCase();
  if (!key) key = slugifyKey(groomName, brideName);
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(key)) {
    throw new Error('Invite link key must be lowercase letters, numbers, and hyphens only');
  }
  if (!groomName || !brideName) throw new Error('Groom and bride names are required');
  if (!groomFather) throw new Error('Groom father name is required');
  if (!brideFather) throw new Error('Bride father name is required');

  const nikahYmd = String(body.nikahDate || '').trim();
  const receptionYmd = String(body.receptionDate || '').trim();
  if (!parseYmd(nikahYmd)) throw new Error('Nikah date is required (use the date picker)');
  if (!parseYmd(receptionYmd)) throw new Error('Reception date is required (use the date picker)');

  const nikahTime = String(body.nikahTime || DEFAULT_NIKAH.time).trim() || DEFAULT_NIKAH.time;
  const receptionTime = String(body.receptionTime || DEFAULT_RECEPTION.time).trim() || DEFAULT_RECEPTION.time;
  const nikahHijri = String(body.nikahHijri || '').trim();
  const receptionHijri = String(body.receptionHijri || '').trim();

  const nikahVenue = String(body.nikahVenue || DEFAULT_NIKAH.venue).trim() || DEFAULT_NIKAH.venue;
  const nikahAddress = String(body.nikahAddress || DEFAULT_NIKAH.address).trim() || DEFAULT_NIKAH.address;
  const receptionVenue = String(body.receptionVenue || DEFAULT_RECEPTION.venue).trim() || DEFAULT_RECEPTION.venue;
  const receptionAddress = String(body.receptionAddress || DEFAULT_RECEPTION.address).trim() || DEFAULT_RECEPTION.address;

  // Clock times for maps / countdown (Pune +05:30). Maghrib ~18:15, dinner 19:30.
  const nikahStart = `${nikahYmd}T18:15:00+05:30`;
  const nikahEnd = `${nikahYmd}T20:15:00+05:30`;
  const receptionStart = `${receptionYmd}T19:30:00+05:30`;
  const receptionEnd = `${receptionYmd}T23:00:00+05:30`;

  const fromName = String(body.fromName || groomFather).trim() || groomFather;
  const invitationLine = String(body.invitationLine || '').trim()
    || 'We kindly request the honour of your presence at the Wedding Ceremony of their beloved son';
  const tagline = String(body.tagline || '').trim() || 'Celebrating Love and Happiness';
  const presentNote = String(body.presentNote || '').trim()
    || 'Your presence is the only present desired.';
  const familyMessage = String(body.familyMessage || '').trim()
    || `With love & duas, from ${fromName}`;
  const memorial = String(body.memorial || '').trim()
    || buildMemorial(groomMother, groomFather);

  return {
    key,
    groom_name: groomName,
    groom_parents: buildParents(groomMother, groomFather, 'groom'),
    bride_name: brideName,
    bride_parents: buildParents(brideMother, brideFather, 'bride'),
    memorial,
    invitation_line: invitationLine,
    tagline,
    from_name: fromName,
    present_note: presentNote,
    family_message: familyMessage,
    countdown_to: receptionStart,
    countdown_label: String(body.countdownLabel || '').trim() || 'Counting down to the Reception',
    music_file: String(body.musicFile || '').trim(),
    music_soft_song: body.musicSoftSong !== false && body.musicSoftSong !== 'false',
    music_youtube: String(body.musicYoutube || '').trim(),
    events: [
      {
        id: 'nikah',
        name: 'Nikah',
        art: 'mosque',
        day: weekdayName(nikahYmd),
        date: formatDisplayDate(nikahYmd),
        hijri: nikahHijri,
        time: nikahTime,
        venue: nikahVenue,
        address: nikahAddress,
        lat: DEFAULT_NIKAH.lat,
        lng: DEFAULT_NIKAH.lng,
        placeId: DEFAULT_NIKAH.placeId,
        dress: '',
        colour: '',
        colourHex: '',
        start: nikahStart,
        end: nikahEnd
      },
      {
        id: 'reception',
        name: 'Reception',
        art: 'reception',
        day: weekdayName(receptionYmd),
        date: formatDisplayDate(receptionYmd),
        hijri: receptionHijri,
        time: receptionTime,
        venue: receptionVenue,
        address: receptionAddress,
        lat: DEFAULT_RECEPTION.lat,
        lng: DEFAULT_RECEPTION.lng,
        placeId: DEFAULT_RECEPTION.placeId,
        dress: '',
        colour: '',
        colourHex: '',
        start: receptionStart,
        end: receptionEnd
      }
    ]
  };
}
