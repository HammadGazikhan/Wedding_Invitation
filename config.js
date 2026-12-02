/* =====================================================================
   LOCAL / DEV FALLBACK — used when opening invite.html without ?key=.
   On Vercel, /api/render injects window.INVITE_CONFIG from Supabase first;
   this file will not overwrite it.
   ===================================================================== */
window.INVITE_CONFIG = window.INVITE_CONFIG || {
  groom: { name: "Faizan", parents: "S/o Mrs. Gulnar Rauf Shaikh and Mr. Rauf Hussain Shaikh" },
  bride: { name: "Ayesha", parents: "D/o Mrs. Juveriya Ilyas Khan and Mr. Ilyas Samad Khan" },

  memorial: "Mrs. Gulnar Rauf Shaikh and Mr. Rauf Hussain Shaikh",
  invitationLine: "We kindly request the honour of your presence at the Wedding Ceremony of their beloved son",
  tagline: "Celebrating Love and Happiness",
  from: "Rauf Hussain Shaikh",
  presentNote: "Your presence is the only present desired.",
  familyMessage: "With love & duas, from Rauf Hussain Shaikh",

  // {groom} and {bride} are replaced automatically
  story: "In the Name of Almighty Allah, the most Merciful and most Kind — we are honoured to welcome you to the Nikah of {groom} & {bride}, as they begin their journey together in faith and love.",

  events: [
    {
      id: "nikah", name: "Nikah", art: "mosque",
      day: "Saturday", date: "26th December 2026", hijri: "17th Rajab 1448 Hijri",
      time: "After Namaz-e-Maghrib",
      venue: "Kausar Baugh Masjid",
      address: "Kausar Baugh, Kondhwa, Pune 411048",
      lat: 18.47299, lng: 73.89273, placeId: "ChIJPVIcGGPqwjsRrKNTG7yD_PE",
      dress: "", colour: "", colourHex: "",
      start: "2026-12-26T18:15:00+05:30", end: "2026-12-26T20:15:00+05:30"
    },
    {
      id: "reception", name: "Reception", art: "reception",
      day: "Monday", date: "28th December 2026", hijri: "19th Rajab 1448 Hijri",
      time: "Dinner at 7:30 PM onwards",
      venue: "Jehangir Baugh Lawns",
      address: "Opp. Kaka Halwai, Fatima Nagar, Wanowrie, Pune 411013",
      lat: 18.505472, lng: 73.900939, placeId: "ChIJB2QPH8bBwjsR23Iw5hxl8zs",
      dress: "", colour: "", colourHex: "",
      start: "2026-12-28T19:30:00+05:30", end: "2026-12-28T23:00:00+05:30"
    }
  ],

  countdownTo: "2026-12-28T19:30:00+05:30",
  countdownLabel: "Counting down to the Reception",

  music: {
    file: "",
    softSong: true,
    youtube: ""
  }
};
