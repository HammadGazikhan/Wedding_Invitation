import fs from 'fs';
import path from 'path';
import { fetchInviteRow } from '../lib/supabase.js';
import { inviteMeta, mapInvite } from '../lib/mapInvite.js';

function originFromReq(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost';
  const proto = req.headers['x-forwarded-proto'] || (host.includes('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

function notFoundHtml(origin) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#e9cfd0">
<title>Invitation not found</title>
<meta name="robots" content="noindex">
<meta property="og:title" content="Invitation not found">
<meta property="og:type" content="website">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Montserrat:wght@400;600&display=swap">
<style>
  :root{--blush:#f2dcdc;--plum:#5b4a5d;--mauve:#8a6f8c;--lav:#f7eef1}
  *{box-sizing:border-box}
  body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:32px 20px;
    font-family:Montserrat,system-ui,sans-serif;color:var(--plum);
    background:radial-gradient(1200px 600px at 50% 0%,#fff8f9,var(--lav))}
  .card{max-width:420px;width:100%;text-align:center;padding:42px 28px;border-radius:18px;
    background:linear-gradient(180deg,#fff,#f7ecef);box-shadow:0 18px 40px -20px rgba(91,74,93,.45);
    border:1px solid #e4d2d8}
  .eyebrow{letter-spacing:.28em;text-transform:uppercase;font-size:11px;color:var(--mauve);margin-bottom:14px}
  h1{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:40px;line-height:1.1;margin:0 0 12px}
  p{margin:0;font-size:14px;line-height:1.6;color:#7a687c}
  .hint{margin-top:22px;font-size:12px;color:var(--mauve)}
  code{font-size:12px;background:#f0e4e8;padding:2px 6px;border-radius:6px}
</style>
</head>
<body>
  <main class="card">
    <div class="eyebrow">Nikah Invitation</div>
    <h1>Invitation not found</h1>
    <p>This link is missing a valid invitation key, or the key does not match any invitation.</p>
    <p class="hint">Use a link like<br><code>${origin}/?key=your-invite-key</code></p>
  </main>
</body>
</html>`;
}

function escapeReplace(html, pattern, value) {
  return html.replace(pattern, () => value);
}

function injectInvite(html, cfg, meta, key) {
  const configJson = JSON.stringify(cfg).replace(/</g, '\\u003c');
  const configScript = `<script>window.INVITE_CONFIG=${configJson};</script>`;

  let out = html;
  out = escapeReplace(out, /<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`);
  out = escapeReplace(
    out,
    /<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${escAttr(meta.description)}">`
  );
  out = escapeReplace(
    out,
    /<meta property="og:title" content="[^"]*">/,
    `<meta property="og:title" content="${escAttr(meta.ogTitle)}">`
  );
  out = escapeReplace(
    out,
    /<meta property="og:description" content="[^"]*">/,
    `<meta property="og:description" content="${escAttr(meta.description)}">`
  );
  out = escapeReplace(
    out,
    /<meta property="og:url" content="[^"]*">/,
    `<meta property="og:url" content="${escAttr(meta.pageUrl)}">`
  );
  out = escapeReplace(
    out,
    /<meta property="og:image" content="[^"]*">/,
    `<meta property="og:image" content="${escAttr(meta.imageUrl)}">`
  );
  // WhatsApp / Facebook prefer an explicit secure image URL
  if (out.includes('og:image:secure_url')) {
    out = escapeReplace(
      out,
      /<meta property="og:image:secure_url" content="[^"]*">/,
      `<meta property="og:image:secure_url" content="${escAttr(meta.imageUrl)}">`
    );
  } else {
    out = out.replace(
      `<meta property="og:image" content="${escAttr(meta.imageUrl)}">`,
      `<meta property="og:image" content="${escAttr(meta.imageUrl)}">\n<meta property="og:image:secure_url" content="${escAttr(meta.imageUrl)}">`
    );
  }
  out = escapeReplace(
    out,
    /<meta property="og:image:alt" content="[^"]*">/,
    `<meta property="og:image:alt" content="${escAttr(meta.imageAlt)}">`
  );
  out = escapeReplace(
    out,
    /<meta name="twitter:image" content="[^"]*">/,
    `<meta name="twitter:image" content="${escAttr(meta.imageUrl)}">`
  );

  out = out.replace(
    /<script src="config\.js[^"]*" defer><\/script>/,
    `${configScript}\n<script src="config.js?v=18" defer></script>`
  );

  // Keep guest personalization; ensure key survives in relative assets via base if needed.
  out = out.replace('<body class="locked">', `<body class="locked" data-invite-key="${escAttr(key)}">`);
  return out;
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escAttr(s) {
  return esc(s).replace(/"/g, '&quot;');
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).send('Method not allowed');
  }

  const origin = originFromReq(req);
  const key = typeof req.query.key === 'string' ? req.query.key.trim() : '';

  if (!key) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.end(notFoundHtml(origin));
  }

  try {
    const row = await fetchInviteRow(key);
    if (!row) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      return res.end(notFoundHtml(origin));
    }

    const cfg = mapInvite(row);
    const meta = inviteMeta(cfg, origin, row.key);
    const templatePath = path.join(process.cwd(), 'invite.html');
    const template = fs.readFileSync(templatePath, 'utf8');
    const html = injectInvite(template, cfg, meta, row.key);

    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return res.end(html);
  } catch (err) {
    console.error('api/render', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.end(notFoundHtml(origin));
  }
}
