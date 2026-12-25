#!/usr/bin/env node
// Acpanta site check: one command that answers "is the site safe to send live, and what is still missing?"
// It only reads files. It never changes the site, pushes code, posts anything or messages anyone.
//
//   node tools/check-site.js            report: missing facts, photo slots, broken links, honesty checks, stock
//   node tools/check-site.js --photos   also rewrites docs/PHOTOS.md (the shot list and photo descriptions) from products.js
//
// Exit code 1 means something is broken (a link or photo file is missing, or an honesty rule is broken).
// Missing facts and photos are listed but don't fail the check: they're waiting on Anjan, not bugs.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PRODUCTS = require('../products.js');
const REVIEWS = require('../reviews.js');
const SHOP = PRODUCTS.filter((p) => !p.digital);

const problems = []; // break the check
const waiting = []; // facts or photos Anjan still has to send
const notes = []; // worth knowing, not wrong

const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
const gsmOf = (p) => { const m = /(\d+)\+? GSM/.exec(p.spec + ' ' + (p.details || []).join(' ')); return m ? +m[1] : 0; };
const slug = (s) => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Photo names used before (the photos of a person removed on 20 Dec). Visitors' phones may still have them cached
// for a week, so new photos never reuse these names: they get -2 on the end instead.
const RETIRED = fs.readFileSync(path.join(__dirname, 'retired-photo-names.txt'), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
const fresh = (name) => (RETIRED.includes(name) ? `${name}-2` : name);

// ---------- Photo plan: product-only photos (laid flat or on a hanger), in the order the product page shows them ----------
// Main photo = front. Then back, fabric close-up, logo or print close-up (only if the piece has one), inside label.
function subject(p, colour) {
  if ((p.variantLabel || 'Colour') === 'Design') return p.colors.length === 1 || p.name.includes(colour) ? p.name : `${p.name}, ${colour} design`;
  return `${colour.toLowerCase()} ${p.name}`;
}
function hasPrint(p, colour) {
  if (/no print/i.test(p.spec) || /^plain$/i.test(colour)) return false;
  return !!p.print || /print/i.test(p.spec);
}
function photoPlan(p) {
  return p.colors.map((c) => {
    const base = c[2] ? c[2].replace(/^images\//, '').replace(/\.jpg$/, '') : fresh(p.colors.length === 1 ? p.id : `${p.id}-${slug(c[0])}`);
    const the = `the ${subject(p, c[0])}`;
    const shots = [
      { kind: 'Front', file: `images/${base}.jpg`, alt: c[2] ? c[3] : `Front of ${the}`, main: true },
      { kind: 'Back', file: `images/${base}-back.jpg`, alt: `Back of ${the}` },
      { kind: 'Fabric close-up', file: `images/${base}-fabric.jpg`, alt: `Close-up of ${the} fabric` },
    ];
    if (hasPrint(p, c[0])) shots.push({ kind: p.print === 'logo' ? 'Logo close-up' : 'Print close-up', file: `images/${base}-print.jpg`, alt: `Close-up of the ${p.print === 'logo' ? 'logo' : 'print'} on ${the}` });
    shots.push({ kind: 'Inside label', file: `images/${base}-label.jpg`, alt: `Inside label of ${the}` });
    const inGallery = ((p.gallery || {})[c[0]] || []).map((g) => g[0]);
    shots.forEach((sh) => { sh.onDisk = exists(sh.file); sh.onPage = sh.main ? !!c[2] : inGallery.includes(sh.file); });
    return { colour: c[0], base, shots };
  });
}

// ---------- 1. Product facts ----------
for (const p of SHOP) {
  const miss = [];
  if (!gsmOf(p)) miss.push('GSM');
  if (!p.fabric) miss.push('fabric (e.g. "100% cotton")');
  const noPhoto = p.colors.filter((c) => !c[2]).map((c) => c[0]);
  if (noPhoto.length) miss.push(`front photo: ${noPhoto.join(', ')}`);
  if (miss.length) waiting.push(`${p.name}: ${miss.join('; ')}`);
}

// ---------- 2. Photo files: every photo products.js points at must exist in all five sizes ----------
for (const p of SHOP) {
  const files = [];
  p.colors.forEach((c) => { if (c[2]) files.push([c[2], c[3]]); });
  Object.values(p.gallery || {}).forEach((list) => list.forEach((g) => files.push(g)));
  for (const [file, alt] of files) {
    for (const f of [file, file.replace(/\.jpg$/, '.webp'), file.replace(/\.jpg$/, '-large.jpg'), file.replace(/\.jpg$/, '-large.webp'), file.replace(/\.jpg$/, '-thumb.jpg')]) {
      if (!exists(f)) problems.push(`${p.name}: ${f} is in products.js but not in the folder (make it with tools/prepare-photos.sh)`);
    }
    if (!alt) problems.push(`${p.name}: ${file} has no description for screen readers and Google`);
    if (RETIRED.includes(file.replace(/^images\//, '').replace(/\.jpg$/, ''))) problems.push(`${p.name}: ${file} reuses an old photo name; phones may still show the old photo. Use ${fresh(file.replace(/^images\//, '').replace(/\.jpg$/, ''))}`);
    if (/\bmodel\b/i.test(alt || '')) problems.push(`${p.name}: "${alt}" mentions a model, but the photos are product-only`);
  }
}

// ---------- 3. Links and images on every page ----------
const pages = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
const pretty = (u) => { // Netlify serves about.html at /about and index.html at /
  if (u === '' || u === '/') return 'index.html';
  const clean = u.replace(/^\//, '');
  if (exists(clean)) return clean;
  if (exists(`${clean}.html`)) return `${clean}.html`;
  return clean;
};
for (const page of pages) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
  const refs = [...html.matchAll(/\s(?:href|src|srcset|content)="([^"]+)"/g)].map((m) => m[1]);
  for (let ref of refs) {
    ref = ref.split(/\s+/)[0];
    if (ref.startsWith('https://acpanta.com/')) ref = ref.slice('https://acpanta.com'.length);
    else if (/^(https?:|mailto:|tel:|#|data:|javascript:|\/\/|sms:)/.test(ref)) continue;
    if (!/^[./a-z0-9_-]/i.test(ref) || /\s/.test(ref) || !/[./]/.test(ref)) continue; // plain words in content="", not links
    const file = pretty(ref.split(/[?#]/)[0]);
    if (/^\.netlify\//.test(file) || file === '') continue;
    if (!exists(file)) problems.push(`${page}: links to ${ref}, which doesn't exist`);
  }
}
// Pictures written straight into the scripts
for (const js of ['app.js', 'batch-01.js', 'lookbook.js']) {
  if (!exists(js)) continue;
  const code = fs.readFileSync(path.join(ROOT, js), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); // skip the examples in comments
  for (const m of code.matchAll(/'(images\/[a-z0-9/_.-]+\.(?:jpg|webp|png|svg))'/g)) if (!exists(m[1])) problems.push(`${js}: uses ${m[1]}, which doesn't exist`);
  for (const m of code.matchAll(/alt: '([^']*)'/g)) if (/\bmodel\b/i.test(m[1])) problems.push(`${js}: "${m[1]}" mentions a model, but the photos are product-only`);
}

// ---------- 4. Honesty rules ----------
const everything = pages.map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n') + fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
if (/aggregateRating/i.test(everything) && !REVIEWS.length) problems.push('Star rating data for Google is on the site, but there are no real reviews in reviews.js');
for (const r of REVIEWS) {
  if (r.photo && !exists(r.photo)) problems.push(`Review by ${r.name}: ${r.photo} is not in the folder`);
  if (r.photo && r.photoOk !== true) notes.push(`Review by ${r.name}: has a photo but no permission (photoOk), so it stays hidden`);
  if (/given it by Acpanta/i.test(r.how || '') && r.verified) notes.push(`Review by ${r.name}: gifted pieces can't be a verified purchase; check it`);
  if (r.reply && !r.replyDate) notes.push(`Review by ${r.name}: has a founder reply without a date (fine, just checking it was approved)`);
}
// Anjan's decision (22 Dec 2026): no London anywhere a visitor, Google or the chat assistant can see. "Packed by hand" instead.
const PUBLIC_TEXT = [...pages, 'app.js', 'products.js', 'reviews.js', 'batch-01.js', 'lookbook.js', 'llms.txt', 'site.webmanifest', 'feed.xml', 'tools/make-feed.js', 'netlify/functions/chat.js', 'netlify/edge-functions/product-meta.js'];
for (const f of PUBLIC_TEXT) {
  if (!exists(f)) continue;
  const n = (fs.readFileSync(path.join(ROOT, f), 'utf8').match(/london/gi) || []).length;
  if (n) problems.push(`${f}: says London ${n} time(s); Anjan decided the site never says London (use "packed by hand")`);
}
// Free visitor counts (Cloudflare Web Analytics): code is ready in app.js, off until the token is in
const cfToken = (/var CF_ANALYTICS_TOKEN = '([^']*)'/.exec(fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8')) || [])[1];
const privacyNamesCloudflare = /Cloudflare/.test(fs.readFileSync(path.join(ROOT, 'privacy.html'), 'utf8'));
if (cfToken === '') waiting.push('Visitor counts: the free Cloudflare Web Analytics token (docs/WORKFLOWS.md, guide 6). The privacy page already names Cloudflare, so add the token before going live, or take Cloudflare out of the privacy page');
else if (cfToken && !privacyNamesCloudflare) problems.push('Visitor counts are on (Cloudflare token in app.js), but the privacy page doesn\'t say so');
if (!REVIEWS.length) notes.push('Reviews: none on the site yet (Sam\'s gifted review waits for Anjan\'s OK on the exact words)');

// ---------- 4b. Every colour on sale has a photo (no drawings in the shop) ----------
for (const p of SHOP) {
  for (const c of p.colors) {
    if (!c[2] && !((p.gallery || {})[c[0]] || []).length) problems.push(`${p.name} ${c[0]}: no photo, so the shop would show a drawing. Add a photo, or hide it (hidden: true or hiddenColors in products.js)`);
  }
}
if (PRODUCTS.WAITING && PRODUCTS.WAITING.length) notes.push(`Hidden from the shop until they have photos: ${PRODUCTS.WAITING.join(', ')}`);

// ---------- 5. Stock ----------
for (const p of SHOP) {
  if (p.sizeStock) {
    const total = Object.values(p.sizeStock).reduce((a, b) => a + b, 0);
    if (typeof p.stock === 'number' && total !== p.stock) problems.push(`${p.name}: sizes add up to ${total} but stock says ${p.stock}`);
    const extra = Object.keys(p.sizeStock).filter((s) => !p.sizes.includes(s));
    if (extra.length) problems.push(`${p.name}: stock listed for ${extra.join(', ')}, which isn't one of its sizes`);
  }
  if (p.was !== undefined && !(p.was > p.price)) problems.push(`${p.name}: the old price (was) must be higher than the price`);
  if (p.was !== undefined && !p.wasDates) problems.push(`${p.name}: has an old price (was) but no wasDates saying when it was really sold at that price`);
  if (typeof p.stock === 'number' && p.stock <= 0) notes.push(`${p.name}: sold out`);
  else if (typeof p.stock === 'number' && p.stock <= 5) notes.push(`${p.name}: only ${p.stock} left`);
  else if (typeof p.stock !== 'number') notes.push(`${p.name}: no stock number written down yet, so the shop does not limit how many can be ordered. Add one before going live`);
  else if (!p.sizeStock) notes.push(`${p.name}: ${p.stock} in stock in total (no per-size counts, so every size shows as available)`);
}

// ---------- PHOTOS.md ----------
if (process.argv.includes('--photos')) {
  const out = ['# Acpanta photo list', '',
    'Product-only photos, laid flat or on a hanger (no model). For each colour, take the shots in this order; the product page shows them in the same order.',
    '', '1. Front (the main photo)', '2. Back', '3. Fabric close-up', '4. Logo or print close-up (only pieces that have one)', '5. Inside label', '',
    'Same background and light for every piece. Make each file with `tools/prepare-photos.sh PHOTO NAME` (it makes the five web sizes and removes the GPS location), using the NAME below.',
    'Then give the front photo to the colour in products.js and the rest to `gallery`, with the description below, word for word. Check the description matches the photo (for example, add "on a hanger" if it is).',
    '', 'This file is made by `node tools/check-site.js --photos` from products.js. ✓ = already on the site.', ''];
  for (const p of SHOP) {
    out.push(`## ${p.name}`, '');
    for (const c of photoPlan(p)) {
      if (p.colors.length > 1) out.push(`**${c.colour}**`, '');
      out.push('| Shot | NAME | Description |', '|---|---|---|');
      for (const s of c.shots) out.push(`| ${s.kind}${s.onPage ? ' ✓' : ''} | ${s.file.replace(/^images\//, '').replace(/\.jpg$/, '')} | ${s.alt} |`);
      out.push('');
    }
  }
  fs.writeFileSync(path.join(ROOT, 'docs', 'PHOTOS.md'), out.join('\n'));
  console.log('docs/PHOTOS.md written\n');
}

// ---------- Report ----------
const slots = SHOP.flatMap(photoPlan).flatMap((c) => c.shots);
console.log(`Acpanta site check: ${SHOP.length} products, ${pages.length} pages\n`);
console.log(`Photos on the site: ${slots.filter((s) => s.onPage).length} of ${slots.length} planned shots (see docs/PHOTOS.md)\n`);
console.log(waiting.length ? `Waiting on Anjan (${waiting.length}):\n- ${waiting.join('\n- ')}\n` : 'Every product has its GSM, fabric and photos.\n');
if (notes.length) console.log(`Good to know:\n- ${notes.join('\n- ')}\n`);
console.log(problems.length ? `PROBLEMS (${problems.length}), fix before going live:\n- ${problems.join('\n- ')}` : 'No problems: links, photo files, stock and honesty checks all pass.');
process.exitCode = problems.length ? 1 : 0;
