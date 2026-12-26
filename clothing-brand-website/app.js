/* Acpanta storefront script: products, bag, filters, size guide, sign-up form. Shared by every page. */
(function () {
  // Small line icons (Lucide, ISC licence) instead of emoji
  var svg = function (d) { return '<svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var ICON = {
    box: svg('<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"/><path d="m7.5 4.27 9 5.15"/>'),
    cal: svg('<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>'),
    ruler: svg('<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>'),
    chat: svg('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'),
    bell: svg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'),
    image: svg('<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>'),
  };
  // No drawings: a piece without a photo is hidden in products.js (see hidden / hiddenColors), so nothing is ever drawn.
  function art() { return ''; }
  var SHARE_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></svg>';
  var ZOOM_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M11 8v6M8 11h6"/></svg>';

  // Every photo of one colour: its main photo first, then any extra shoot photos for that colour
  // from gallery in products.js (back, fabric close-up, print close-up, flat lay). Empty = use the drawing.
  function viewsFor(p, i) {
    var c = p.colors[i] || p.colors[0];
    var extra = ((p.gallery || {})[c[0]] || []).filter(function (v) { return v && /\.jpg$/.test(v[0]); });
    if (c[2] && c[4] === 'later' && extra.length) return [extra[0], [c[2], c[3]]].concat(extra.slice(1)); // a worn photo first, the main photo next
    return (c[2] ? [[c[2], c[3]]] : []).concat(extra);
  }
  // One photo of a colour (v = which photo). first: the product page's main photo, which loads straight away.
  function photoHTML(p, i, v, first) {
    var c = p.colors[i] || p.colors[0], views = viewsFor(p, i), ph = views[v] || views[0];
    if (!ph) return art(p.shape, c[1], p.print);
    return '<picture><source srcset="' + ph[0].replace(/\.jpg$/, '.webp') + '" type="image/webp"><img src="' + ph[0] + '" alt="' + esc(ph[1] || p.name + ', ' + c[0]) + '"' +
      (first ? ' fetchpriority="high" draggable="false"' : ' loading="lazy"') + ' decoding="async"></picture>';
  }
  // Product picture: the real photo when a variant has one, otherwise the drawing
  function artFor(p, i) { return photoHTML(p, i, 0, false); }
  // Sold out: stock 0 for the whole product, or a size listed in soldOut (e.g. soldOut: ['L'])
  function isSoldOut(p) { return typeof p.stock === 'number' && p.stock <= 0; }
  function sizeLeft(p, s) { return p.sizeStock && typeof p.sizeStock[s] === 'number' ? p.sizeStock[s] : null; }
  function sizeSoldOut(p, s) { return isSoldOut(p) || (p.soldOut || []).indexOf(s) !== -1 || sizeLeft(p, s) === 0; }
  // Sale: only when products.js has a real old price (was). See the note there.
  function onSale(p) { return typeof p.was === 'number' && p.was > p.price; }
  function priceHTML(p) {
    if (!onSale(p)) return '<span class="price">' + money(p.price) + '</span>';
    return '<span class="price is-sale"><span class="sr-only">Now </span>' + money(p.price) + '</span> <s class="was-price"><span class="sr-only">Was </span>' + money(p.was) + '</s>';
  }
  // Stock in plain words, only when products.js has a real number for the piece
  function stockHTML(p) {
    if (p.digital || typeof p.stock !== 'number') return '';
    return p.stock <= 0 ? '<span class="st-out">Sold out</span>' : p.stock <= 5 ? '<span class="st-low">Only ' + p.stock + ' left</span>' : '<span class="st-in">In stock</span>';
  }
  function badgeFor(p) {
    if (isSoldOut(p)) return 'Sold out';
    if (onSale(p)) return 'Sale -' + Math.round((1 - p.price / p.was) * 100) + '%';
    if (typeof p.stock === 'number' && p.stock <= 5) return 'Only ' + p.stock + ' left';
    return p.badge || '';
  }

  // Free visitor counts: Cloudflare Web Analytics. No cookies, nothing stored on the visitor's phone.
  // Off until Anjan's free Cloudflare account gives the site token (see docs/WORKFLOWS.md, "Turn on visitor counts").
  // Counts only the real shop (acpanta.com), not Netlify previews.
  var CF_ANALYTICS_TOKEN = '';
  if (CF_ANALYTICS_TOKEN && /(^|\.)acpanta\.com$/.test(location.hostname)) {
    var cfBeacon = document.createElement('script');
    cfBeacon.defer = true;
    cfBeacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    cfBeacon.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_ANALYTICS_TOKEN }));
    document.head.appendChild(cfBeacon);
  }

  var PRODUCTS = window.ACPANTA_PRODUCTS || [];
  var byId = {}; PRODUCTS.forEach(function (p) { byId[p.id] = p; p.sel = 0; });
  // Complete the look: each piece's natural partner (tee with its hoodie, and so on)
  var PAIRS = { 'logo-tee': 'zip-hoodie', 'zip-hoodie': 'logo-tee', 'boxy-hoodie': 'logo-tee', 'sweatshirt': 'logo-tee',
    'pleasures-hoodie': 'logo-tee', 'take-the-risk-hoodie': 'logo-tee', 'plain-hoodie': 'logo-tee', 'boxy-jeans': 'logo-tee',
    'plain-tee': 'zip-hoodie', 'plain-blue-tee': 'zip-hoodie', 'reborn-tee': 'zip-hoodie', 'tiger-tee': 'zip-hoodie', 'phoenix-tee': 'zip-hoodie', 'lotus-tee': 'zip-hoodie',
    'richest-hoodie': 'logo-tee', 'gangster-hoodie': 'logo-tee' };
  var DELIVERY = PRODUCTS.DELIVERY || { fee: 3.99, freeOver: 34.99 };
  // Free delivery is worked out in pence, so sums like 15.99 + 19 never miss by a rounding crumb
  function reachesFree(pounds) { return Math.round(pounds * 100) >= Math.round(DELIVERY.freeOver * 100); }
  var money = function (n) { return '£' + (n % 1 ? n.toFixed(2) : n); };
  window.ACPANTA_MONEY = money;
  var $ = function (id) { return document.getElementById(id); };

  // Search: matches names, categories, fabrics, colours and everyday words
  var CAT_WORDS = {
    'T-shirts': 'tshirt tshirts tee tees top',
    'Hoodies': 'hoodie hoodies hoody hood top',
    'Sweatshirts': 'sweatshirt sweatshirts jumper sweater crew top'
  };
  var PRODUCT_WORDS = { 'pleasures-hoodie': 'face hands graphic back print oversized boxy', 'dice-hoodie': 'dice graphic back print oversized boxy gamble', 'take-the-risk-hoodie': 'risk chance dice question graphic back print oversized boxy slogan', 'zip-hoodie': 'zipper zipped zip up jacket', 'boxy-hoodie': 'oversized loose graphic print back skull cigarette plain blank cotton black', 'printed-tee': 'graphic print', 'logo-tee': 'basic plain', 'logo-hoodie': 'heavy thick' };
  function norm(t) { return String(t).toLowerCase().replace(/\bt[\s-]+shirt/g, 'tshirt').replace(/[-‐–]/g, '').replace(/[^a-z0-9£ ]+/g, ' '); }
  PRODUCTS.forEach(function (p) {
    p.words = norm([p.name, p.cat, p.spec, p.badge || '', p.colors.map(function (c) { return c[0]; }).join(' '), CAT_WORDS[p.cat] || '', PRODUCT_WORDS[p.id] || ''].join(' ')).split(/\s+/).filter(Boolean);
  });
  function hasWord(p, w) { return p.words.some(function (x) { return x.indexOf(w) === 0; }); }
  function matches(p, q) {
    var words = norm(q).split(/\s+/).filter(function (w) { return w.length > 1 || /\d/.test(w); });
    if (!words.length) return true;
    return words.every(function (w) { return hasWord(p, w) || (w.length > 3 && /s$/.test(w) && hasWord(p, w.slice(0, -1))); });
  }
  function searchProducts(q) { return PRODUCTS.filter(function (p) { return matches(p, q); }); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var PID = '';
  try { PID = new URLSearchParams(location.search).get('id') || ''; } catch (err) {}
  function productLink(p) { return 'product.html?id=' + encodeURIComponent(p.id); }

  // Saved items and recently viewed, kept only in this browser
  function readList(k) { try { var v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch (err) { return []; } }
  function writeList(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (err) {} }
  var SAVED = readList('acpanta-saved');
  function isSaved(id) { return SAVED.indexOf(id) !== -1; }
  var HEART = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
  function saveBtn(p, cls) { return '<button type="button" class="' + cls + '" data-save aria-pressed="' + isSaved(p.id) + '" aria-label="' + (isSaved(p.id) ? 'Remove ' : 'Save ') + esc(p.name) + (isSaved(p.id) ? ' from saved items' : ' for later') + '">' + HEART + (cls === 'save-btn' ? '<span>' + (isSaved(p.id) ? 'Saved' : 'Save for later') + '</span>' : '') + '</button>'; }
  var query = '';
  try { query = new URLSearchParams(location.search).get('q') || ''; } catch (err) {}

  // Filters + grid (shop page shows every piece; home shows a featured few)
  var grid = $('grid'), filters = $('filters');
  var cats = ['All'].concat(PRODUCTS.map(function (p) { return p.cat; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
  var slug = function (c) { return c.toLowerCase().replace(/[^a-z]+/g, '-'); };
  var active = 'All';
  var sortBy = 'featured';
  function gsmOf(p) { var m = /(\d+)\+? GSM/.exec(p.spec + ' ' + (p.details || []).join(' ')); return m ? +m[1] : 0; }
  function sortList(list) {
    if (sortBy === 'featured') return list;
    return list.slice().sort(function (x, y) {
      if (sortBy === 'price-asc') return x.price - y.price;
      if (sortBy === 'price-desc') return y.price - x.price;
      return gsmOf(y) - gsmOf(x);
    });
  }
  function fromHash() {
    var h = (location.hash || '').slice(1);
    for (var i = 0; i < cats.length; i++) if (slug(cats[i]) === h) return cats[i];
    return 'All';
  }
  function syncFilters() {
    [].forEach.call(filters.children, function (x) { x.setAttribute('aria-pressed', x.dataset.cat === active); });
  }
  if (filters) {
    active = fromHash();
    filters.innerHTML = cats.map(function (c) { return '<button class="chip" data-cat="' + c + '" aria-pressed="' + (c === active) + '">' + c + '</button>'; }).join('');
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]'); if (!b) return;
      active = b.dataset.cat; syncFilters(); renderGrid();
      try { history.replaceState(null, '', active === 'All' ? location.pathname : '#' + slug(active)); } catch (err) {}
    });
    window.addEventListener('hashchange', function () { active = fromHash(); syncFilters(); renderGrid(); });
  }
  // Size filter (shop page): only pieces that come in that size and still have it in stock
  // (sizes, sizeStock, soldOut and stock in products.js), and that size is picked on each card.
  var sizeSel = $('size-filter'), sizeActive = '';
  var SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  function inSize(p) { return !sizeActive || (!p.digital && p.sizes.indexOf(sizeActive) !== -1 && !sizeSoldOut(p, sizeActive)); }
  if (sizeSel) {
    var allSizes = [];
    PRODUCTS.forEach(function (p) { if (!p.digital) p.sizes.forEach(function (s) { if (allSizes.indexOf(s) === -1) allSizes.push(s); }); });
    allSizes.sort(function (a, b) { return SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b); });
    sizeSel.innerHTML = '<option value="">Any</option>' + allSizes.map(function (s) { return '<option value="' + s + '">' + s + '</option>'; }).join('');
    sizeSel.parentNode.hidden = allSizes.length < 2;
    sizeSel.addEventListener('change', function () { sizeActive = this.value; renderGrid(); });
  }
  // Home page: how heavy each piece is, grouped by GSM. Only pieces whose GSM is written in products.js
  // (spec or details) appear, so a piece shows up here as soon as its real GSM is added.
  var wScale = $('weight-scale');
  if (wScale) {
    var byGsm = {};
    PRODUCTS.forEach(function (p) { var g = !p.digital && gsmOf(p); if (g) (byGsm[g] = byGsm[g] || []).push(p); });
    var gsms = Object.keys(byGsm).map(Number).sort(function (a, b) { return a - b; });
    if (gsms.length > 1) {
      wScale.innerHTML = '<h3>How heavy is each piece?</h3><p>GSM means grams per square metre of fabric. The higher the number, the thicker and heavier the piece feels.</p>' +
        '<ul>' + gsms.map(function (g) {
          return '<li><span class="ws-gsm mono">' + g + ' GSM</span><span class="ws-bar" aria-hidden="true"><i style="width:' + Math.round(g / gsms[gsms.length - 1] * 100) + '%"></i></span>' +
            '<span class="ws-names">' + byGsm[g].map(function (p) { return '<a href="' + productLink(p) + '">' + esc(p.name) + '</a>'; }).join(', ') + '</span></li>';
        }).join('') + '</ul>';
      wScale.hidden = false;
    }
  }

  // Measurements for each size (also used by the size guide page).
  // MEASUREMENTS_READY: keep false until SIZE_TABLES holds the REAL measurements of your stock.
  // While false, no numbers are shown anywhere; customers are asked to message you instead.
  var MEASUREMENTS_READY = true;
  // Each row: [international size, chest flat, body length, sleeve], in cm, measured on real stock.
  // S, M and L were measured by Anjan on his real stock (confirmed 20 Dec 2026). XL still to measure.
  // null = not measured yet: the size guide says "Not measured yet" and shoppers are sent to WhatsApp.
  // A row only shows when a product in that group really comes in that size (sizes in products.js).
  var SIZE_TABLES = {
    'size-body-tee': [['S', 53, 71, 22], ['M', 56, 73, 23], ['L', 59, 75, 24], ['XL', null, null, null]],
    'size-body-hood': [['S', 58, 70, 60], ['M', 61, 72, 61], ['L', 64, 74, 62], ['XL', null, null, null]]
  };
  function measured(row) { return row.slice(1).every(function (v) { return typeof v === 'number'; }); }
  function sizeOffered(tableId, size) {
    return PRODUCTS.some(function (p) { return !p.digital && (tableId === 'size-body-tee') === (p.cat === 'T-shirts') && (p.sizes || []).indexOf(size) !== -1; });
  }
  // Rough body chest each size suits, worked out from the garment's flat chest width.
  // Tees sit closer; hoodies and sweatshirts are cut roomier.
  // Body chest each size fits (cm), from Acpanta's own size guide (international sizes).
  // XL follows the same 8 cm steps; Anjan approved showing it on 20 Dec 2026.
  var FIT_CHEST = { S: [91, 96], M: [99, 104], L: [107, 112], XL: [115, 120] };
  function fitRange(tableId, row) { return FIT_CHEST[row[0]]; }

  // Text shown on a product card and in the bag once a size is picked
  function sizeText(p, size) {
    if (!MEASUREMENTS_READY) return '';
    var id = p.cat === 'T-shirts' ? 'size-body-tee' : 'size-body-hood', rows = SIZE_TABLES[id] || [];
    for (var i = 0; i < rows.length; i++) if (rows[i][0] === size && !measured(rows[i]) && fitRange(id, rows[i])) {
      var fr0 = fitRange(id, rows[i]);
      return '<b>Size ' + size + '</b> · best for a body chest of about ' + fr0[0] + '–' + fr0[1] + ' cm' +
        '<br>Chest, length and sleeve not measured yet. <a href="https://wa.me/447448795690" target="_blank" rel="noopener">Ask us on WhatsApp</a>';
    } else if (rows[i][0] === size && measured(rows[i]) && fitRange(id, rows[i])) {
      var fit = fitRange(id, rows[i]);
      return '<b>Size ' + size + '</b> · chest ' + rows[i][1] + ' cm · length ' + rows[i][2] + ' cm · sleeve ' + rows[i][3] + ' cm' +
        '<br>Best for a body chest of about ' + fit[0] + '–' + fit[1] + ' cm';
    }
    return '';
  }
  function refreshSize(el) {
    var info = el.querySelector('[data-size-info]'), sel = el.querySelector('select');
    if (!info || !sel) return;
    [].forEach.call(el.querySelectorAll('[data-size-btn]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.sizeBtn === sel.value)); });
    var grp = el.querySelector('.size-btns'); if (grp && sel.value) grp.classList.remove('need-size');
    var t = sel.value ? sizeText(byId[el.dataset.id], sel.value) : '';
    var left = sel.value ? sizeLeft(byId[el.dataset.id], sel.value) : null;
    // Low stock: only from real per-size counts (sizeStock in products.js), never made up
    var low = left !== null && left > 0 && left <= 3 ? '<span class="low-size">Only ' + left + ' left in ' + sel.value + '</span><br>' : '';
    info.innerHTML = low + (t || (sel.value ? 'We have no measurements for ' + sel.value + ' yet. <a href="https://wa.me/447448795690" target="_blank" rel="noopener">Message us on WhatsApp</a>' : MEASUREMENTS_READY ? 'Pick a size to see its measurements' :
      'Need exact measurements? <a href="https://wa.me/447448795690" target="_blank" rel="noopener">Message us on WhatsApp</a>'));
    info.classList.toggle('is-set', !!t);
  }
  // Sharing: phone share menu where available, otherwise WhatsApp / Facebook / X / email / copy link
  function shareInfo(p) {
    var url = new URL(productLink(p), location.href).href;
    return { url: url, title: p.name + ' · Acpanta', text: p.name + ' from Acpanta, ' + money(p.price) + '. Have a look:' };
  }
  function shareLinksHTML(p) {
    var s = shareInfo(p), u = encodeURIComponent(s.url), t = encodeURIComponent(s.text);
    return '<a class="share-link" href="https://wa.me/?text=' + t + '%20' + u + '" target="_blank" rel="noopener">WhatsApp</a>' +
      '<a class="share-link" href="https://www.facebook.com/sharer/sharer.php?u=' + u + '" target="_blank" rel="noopener">Facebook</a>' +
      '<a class="share-link" href="https://twitter.com/intent/tweet?text=' + t + '&url=' + u + '" target="_blank" rel="noopener">X</a>' +
      '<a class="share-link" href="mailto:?subject=' + encodeURIComponent(s.title) + '&body=' + t + '%20' + u + '">Email</a>' +
      '<button type="button" class="share-link" data-copy-link>Copy link</button>';
  }
  function copyLink(p) {
    var url = shareInfo(p).url;
    var done = function () { toast('Link copied. Paste it to a friend'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { window.prompt('Copy this link:', url); });
    else window.prompt('Copy this link:', url);
  }
  function shareProduct(p, el) {
    var s = shareInfo(p);
    if (navigator.share) { navigator.share({ title: s.title, text: s.text, url: s.url }).catch(function () {}); return; }
    var pdpShare = el && el.querySelector('.share-links');
    if (pdpShare) { pdpShare.classList.add('flash'); setTimeout(function () { pdpShare.classList.remove('flash'); }, 900); pdpShare.querySelector('a').focus(); return; }
    copyLink(p);
  }
  function cardHTML(p, el) { return el && el.classList.contains('pdp') ? pdpHTML(p) : card(p); }
  function badgeHTML(p) { return badgeFor(p) ? '<span class="badge mono' + (/^(Only|Sale)/.test(badgeFor(p)) ? '' : ' holo') + '">' + badgeFor(p) + '</span>' : ''; }
  // Estimated delivery dates: post in 1-2 working days, then 2-4 working days with Royal Mail (weekends skipped)
  // UK bank holidays (England and Wales, gov.uk) don't count as working days. Add 2028 before the end of 2027.
  var BANK_HOLIDAYS = ['2026-12-25', '2026-12-28', '2027-01-01', '2027-03-26', '2027-03-29', '2027-05-03', '2027-05-31', '2027-08-30', '2027-12-27', '2027-12-28', '2028-01-03'];
  function isWorkingDay(d) {
    var two = function (x) { return (x < 10 ? '0' : '') + x; };
    return d.getDay() % 6 !== 0 && BANK_HOLIDAYS.indexOf(d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate())) === -1;
  }
  function addWorkingDays(d, n) { d = new Date(d); while (n > 0) { d.setDate(d.getDate() + 1); if (isWorkingDay(d)) n--; } return d; }
  function etaText() {
    var now = new Date(), f = function (d) { return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
    return 'Estimated delivery: <b>' + f(addWorkingDays(now, 3)) + ' – ' + f(addWorkingDays(now, 6)) + '</b>';
  }
  // Home and shop: "Order today" with the real estimated dates, in place of "3 to 6 working days"
  [].forEach.call(document.querySelectorAll('[data-eta]'), function (el) { el.innerHTML = etaText().replace('Estimated delivery:', 'Order today, estimated delivery'); });
  // Colour/design swatches, size measurements, size picker and Add to bag (product cards and product pages)
  function buyHTML(p) {
    var c = p.colors[p.sel];
    return (p.digital ? '' : '<p class="variant-name mono">' + (p.variantLabel || 'Colour') + ': <b>' + esc(c[0]) + '</b></p>') +
      '<div' + (p.digital ? ' hidden' : '') + ' class="swatches" role="group" aria-label="' + (p.variantLabel || 'Colour') + '">' + p.colors.map(function (col, i) {
        var look = col[2] ? 'background:' + col[1] + ' url(' + col[2].replace('.jpg', '-thumb.jpg') + ') center 40%/cover' : 'background:' + col[1];
        return '<button class="sw' + (col[2] ? ' sw-img' : '') + '" data-sw="' + i + '" style="' + look + '" aria-label="' + esc(col[0]) + '" aria-pressed="' + (i === p.sel) + '" title="' + esc(col[0]) + '"></button>';
      }).join('') + '</div>' +
      (p.digital ? '<p class="size-info mono">Emailed to you within 1 working day. Valid for 12 months.</p>' :
      '<p class="size-info mono" data-size-info aria-live="polite">' + (p.noSizeFinder ? 'Pick your size' : MEASUREMENTS_READY ? 'Pick a size to see its measurements' :
        'Need exact measurements? <a href="https://wa.me/447448795690" target="_blank" rel="noopener">Message us on WhatsApp</a>') + '</p>') +
      (p.digital ? '' : '<div class="size-btns" role="group" aria-label="Size">' + p.sizes.map(function (s) {
        var left = sizeLeft(p, s), out = sizeSoldOut(p, s);
        return '<button type="button" class="size-btn" data-size-btn="' + s + '" aria-pressed="' + (p.sizes.length === 1 && !out) + '"' + (out ? ' disabled' : '') +
          ' aria-label="Size ' + s + (out ? ', sold out' : left !== null && left <= 5 ? ', ' + left + ' left' : '') + '">' + s +
          (out ? '<small>Sold out</small>' : left !== null && left <= 5 ? '<small>' + left + ' left</small>' : '') + '</button>';
      }).join('') + '</div>') +
      '<div class="buy' + (p.digital ? ' buy-digital' : '') + '"><label class="mono" for="size-' + p.id + '" hidden>Size</label><select id="size-' + p.id + '"' + (p.digital ? ' hidden' : '') + '>' +
      (p.sizes.length > 1 ? '<option value="">Select size</option>' : '') +
      p.sizes.map(function (s) { var left = sizeLeft(p, s); return sizeSoldOut(p, s) ? '<option value="' + s + '" disabled>' + s + ' (sold out)</option>' : '<option value="' + s + '">' + s + (left !== null && left <= 5 ? ' (' + left + ' left)' : '') + '</option>'; }).join('') + '</select>' +
      (isSoldOut(p) ? '<button class="add" data-add disabled aria-disabled="true">Sold out</button>' : '<button class="add" data-add>Add to bag</button>') + '</div>' +
      // Delivery and returns right under Add to bag, so nobody has to scroll to find them
      (p.digital ? '' : '<p class="buy-assure mono">Delivery ' + money(DELIVERY.fee) + ', free from ' + money(DELIVERY.freeOver) + ' · Great Britain · <a href="returns.html">14-day returns</a></p>') +
      (isSoldOut(p) || (p.soldOut || []).length ? '<a class="notify-link mono" href="https://wa.me/447448795690?text=' +
        encodeURIComponent('Hi Acpanta, please tell me when the ' + p.name + ' is back' + (isSoldOut(p) ? '' : ' in ' + p.soldOut.join('/')) + '.') +
        '" target="_blank" rel="noopener">' + (isSoldOut(p) ? 'Sold out. Tell me when it\'s back' : (p.soldOut.join(', ') + ' sold out. Tell me when it\'s back')) + '</a>' : '');
  }
  // Back-in-stock email (product page): only for sizes that are really sold out
  function restockHTML(p) {
    if (p.digital) return '';
    var gone = p.sizes.filter(function (s) { return sizeSoldOut(p, s); });
    if (!gone.length) return '';
    return '<details class="restock"' + (isSoldOut(p) ? ' open' : '') + '><summary>' + ICON.bell + 'Email me when it\'s back</summary>' +
      '<form class="restock-form" name="restock" method="POST" data-netlify="true" netlify-honeypot="bot-field" data-nf-ajax data-ok="Done. We\'ll email you once when it\'s back.">' +
      '<input type="hidden" name="form-name" value="restock"><input type="hidden" name="product" value="' + esc(p.name + ' · ' + p.colors[p.sel][0]) + '">' +
      '<p hidden><label>Leave this empty <input name="bot-field"></label></p>' +
      '<label>Size<select name="size" required>' + (gone.length > 1 ? '<option value="">Choose a size</option>' : '') + gone.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></label>' +
      '<label>Email<input type="email" name="email" required autocomplete="email" placeholder="you@example.com"></label>' +
      '<label class="consent"><input type="checkbox" name="consent" value="yes" required> Email me once when this is back. Nothing else.</label>' +
      '<button class="btn btn-accent" type="submit">Notify me</button><p class="form-msg" role="status"></p></form></details>';
  }
  // Delivery and returns in full on the product page, word for word from returns.html (change both together)
  function policyHTML() {
    return '<details class="pdp-policy"><summary>Delivery</summary><ul>' +
      '<li>' + money(DELIVERY.fee) + ', free on orders from ' + money(DELIVERY.freeOver) + '</li>' +
      '<li>Great Britain only (England, Scotland and Wales). Not Northern Ireland, the Channel Islands or the Isle of Man yet</li>' +
      '<li>Packed by hand and dispatched within 1–2 working days</li>' +
      '<li>Tracked with Royal Mail or Evri, 2–4 working days from dispatch. Your tracking link comes by email</li>' +
      '</ul><p><a href="returns.html#delivery">Full delivery policy</a></p></details>' +
      '<details class="pdp-policy"><summary>Returns &amp; exchanges</summary><ul>' +
      '<li>Tell us within 14 days of delivery, then post it back within 14 days of telling us</li>' +
      '<li>Unworn and unwashed, with the tags on. Trying it on to check the size is fine</li>' +
      '<li>Return postage is yours to pay, unless the item is faulty or wrong</li>' +
      '<li>Different size? If it\'s in stock we send it once your return arrives, with nothing extra to pay</li>' +
      '<li>Message us first by email or WhatsApp and we\'ll send the return address</li>' +
      '</ul><p><a href="returns.html#returns">Full returns policy</a></p></details>';
  }
  // Pairs well with (product page): the natural partner piece, if it isn't sold out.
  // When the two together reach free delivery (and this piece alone doesn't), it says so: a true sum, worked out here.
  // One true line under the price: this piece ships free, or how much more gets there
  function freeLineHTML(p) {
    if (p.digital) return '';
    return '<p class="pdp-free mono">' + (reachesFree(p.price) ? '✓ Free delivery on this piece' :
      'Delivery ' + money(DELIVERY.fee) + ' · add ' + money(Math.round((DELIVERY.freeOver - p.price) * 100) / 100) + ' more for free delivery') + '</p>';
  }
  // The fabric: weight on a scale, what it's made of, and real close-ups. Only facts from products.js.
  // Hidden until the piece has its GSM. AI-made pictures are never shown here: they can't prove what the cloth looks like.
  function fabricHTML(p) {
    var g = gsmOf(p); if (p.digital || !g) return '';
    var shots = viewsFor(p, p.sel).filter(function (v) { return v[2] !== 'ai' && /-(fabric|print|label)\.jpg$/.test(v[0]); });
    // Short rows: [what it is, why it matters]. Wash and iron facts are Anjan's own (26 Dec 2026):
    // tees are pure cotton with no polyester and need a little ironing; hoodies are bio-washed (he didn't say it for the sweatshirt).
    var tee = p.cat === 'T-shirts', pure = p.fabric === '100% cotton', has = function (re) { return (p.details || []).some(function (d) { return re.test(d); }); };
    var facts = [];
    if (p.fabric) facts.push([p.fabric, tee && pure ? 'No polyester' : '']);
    if (p.cat === 'Hoodies') facts.push(['Bio-washed', 'Softer and smoother to touch']);
    if (has(/pre-shrunk/i)) facts.push(['Pre-shrunk', 'Keeps its fit better in the wash']);
    if (has(/colour-fast/i)) facts.push(['Colour-fast', 'Resists fading']);
    if (tee && pure) facts.push(['Light iron', 'Cotton creases a little. Iron inside out' + (/no print/i.test(p.spec) ? '' : ', never on the print')]);
    return '<section class="fabric-proof" aria-labelledby="fabric-h"><h2 class="pdp-h" id="fabric-h">The fabric</h2>' +
      '<p class="fp-gsm"><b>' + g + '</b> GSM</p>' +
      '<div class="fp-track" aria-hidden="true"><i style="width:' + Math.min(100, Math.round(g / 450 * 100)) + '%"></i><span style="left:' + Math.round(150 / 450 * 100) + '%"></span></div>' +
      '<p class="fp-key mono">The line marks a typical light tee, about 150 GSM. Higher means thicker and heavier.</p>' +
      (facts.length ? '<dl class="fp-facts">' + facts.map(function (d) { return '<div><dt>' + esc(d[0]) + '</dt>' + (d[1] ? '<dd>' + esc(d[1]) + '</dd>' : '') + '</div>'; }).join('') + '</dl>' : '') +
      (shots.length ? '<div class="fp-shots">' + shots.map(function (v) { return '<figure><img src="' + v[0] + '" alt="' + esc(v[1]) + '" loading="lazy" decoding="async"><figcaption>' + esc(v[1]) + '</figcaption></figure>'; }).join('') + '</div>' : '') +
      '</section>';
  }
  function pairHTML(p) {
    var q = byId[PAIRS[p.id]];
    if (!q || isSoldOut(q)) return '';
    var ci = q.colors[p.sel] && p.variantLabel !== 'Design' ? p.sel : 0;
    var both = Math.round((p.price + q.price) * 100) / 100;
    var free = !p.digital && !q.digital && !reachesFree(p.price) && reachesFree(both);
    return '<a class="pair-card" href="' + productLink(q) + (ci ? '&c=' + ci : '') + '"><span class="pair-art">' + artFor(q, ci) + '</span>' +
      '<span><span class="mono pair-kicker">Pairs well with</span><b>' + esc(q.name) + '</b><span>' + esc(q.colors[ci][0]) + ' · ' + money(q.price) + '</span>' +
      (free ? '<em class="pair-free">Both for ' + money(both) + ' · free delivery</em>' : '') + '</span><span aria-hidden="true">→</span></a>';
  }
  function card(p) {
    var c = p.colors[p.sel];
    return '<article class="card" data-id="' + p.id + '">' +
      '<div class="art' + (viewsFor(p, p.sel).length ? ' has-photo' : '') + '"><a class="art-link" href="' + productLink(p) + '" aria-label="View ' + esc(p.name) + '"></a>' + badgeHTML(p) + artFor(p, p.sel) +
      saveBtn(p, 'save-btn-icon') + '</div>' +
      '<div class="card-top"><h3><a href="' + productLink(p) + '">' + p.name + '</a></h3><span class="card-prices">' + priceHTML(p) + '</span></div>' +
      '<p class="spec mono">' + p.spec + '</p>' +
      '<p class="card-facts">' + [stockHTML(p), !p.digital && reachesFree(p.price) ? '<span class="st-free">Free delivery</span>' : ''].filter(Boolean).join(' · ') + '</p>' +
      (p.details ? '<details class="pdetails"><summary>Details</summary><ul>' + p.details.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul></details>' : '') +
      buyHTML(p) + '<a class="view-link mono" href="' + productLink(p) + '">View details</a></article>';
  }
  // Fit note and quick facts, shown just above Add to bag (only facts already in products.js)
  function fitBoxHTML(p) {
    if (p.digital) return '';
    var boxy = p.shape === 'boxy';
    // The weight pill only shows when products.js backs it up: a real GSM, or 'Substantial weight' in the spec
    var pills = gsmOf(p) >= 260 || /substantial weight/i.test(p.spec) ? ['Substantial weight · Structured drape'] : [];
    if ((p.details || []).some(function (d) { return /pre-shrunk/i.test(d); })) pills.push('Pre-shrunk');
    return '<div class="acp-fit-box"><div><strong>Fit note:</strong> ' + (p.noSizeFinder ?
      'Boxy fit. Not sure which size to pick? <a href="https://wa.me/447448795690" target="_blank" rel="noopener">Ask us on WhatsApp</a> and we\'ll help.' : boxy ?
      'Boxy, wide cut. Take your normal size for a relaxed drape, or size down for a closer fit.' :
      'Unisex fit. Take your usual size, or use Find my size below.') + '</div>' +
      (pills.length ? '<div class="acp-care-pills">' + pills.map(function (t) { return '<span class="acp-pill">' + esc(t) + '</span>'; }).join('') + '</div>' : '') + '</div>';
  }
  // Product page pictures: the chosen photo of the chosen colour, and a row of small photos to switch between
  // (only when that colour has more than one photo). Swipe the big photo on a phone to see the next one.
  function pdpMediaHTML(p) {
    var views = viewsFor(p, p.sel), n = views.length, v = Math.min(p.view || 0, Math.max(n - 1, 0));
    return '<div class="art' + (n ? ' has-photo' : '') + (n > 1 ? ' has-views' : '') + '" data-zoom>' + badgeHTML(p) + photoHTML(p, p.sel, v, true) +
      (n > 1 ? '<span class="view-count mono" aria-hidden="true">' + (v + 1) + ' / ' + n + '</span>' : '') +
      '<button type="button" class="zoom-btn" data-zoom aria-label="Zoom in on ' + esc(p.name) + '">' + ZOOM_ICON + '</button></div>' +
      (n > 1 ? '<div class="pdp-thumbs" role="group" aria-label="Photos of the ' + esc(p.colors[p.sel][0]) + ' ' + esc(p.name) + '">' + views.map(function (ph, k) {
        return '<button type="button" class="pdp-thumb" data-view="' + k + '" aria-pressed="' + (k === v) + '" aria-label="Photo ' + (k + 1) + ' of ' + n + (ph[1] ? ': ' + esc(ph[1]) : '') + '"' +
          ' style="background-image:url(' + ph[0].replace(/\.jpg$/, '-thumb.jpg') + ')"></button>';
      }).join('') + '</div>' : '');
  }
  function showView(p, el, v, focus) {
    var n = viewsFor(p, p.sel).length, media = el.querySelector('.pdp-media');
    if (n < 2 || !media) return;
    p.view = (v + n) % n;
    media.innerHTML = pdpMediaHTML(p);
    if (focus) { var b = media.querySelector('[data-view="' + p.view + '"]'); if (b) b.focus(); }
  }
  // Product page: big picture, all details, size picker and Add to bag
  function pdpHTML(p) {
    var c = p.colors[p.sel];
    var details = p.digital ? ['A code for ' + money(p.price) + ' to spend at acpanta.com', 'Emailed to you within 1 working day of your order', 'Valid for 12 months from purchase', 'Enter the code in the discount box at checkout', 'Spend less than its value? Message us and we\'ll send a new code for the balance', 'Can\'t be exchanged for cash. Unused cards can be cancelled within 14 days for a full refund']
      : (p.details || p.spec.split(' · ').concat(['Unisex fit'])).concat(p.fabric ? ['Fabric: ' + p.fabric] : []).concat(['Sizes ' + p.sizes.join(', ')]);
    return '<article class="card pdp" data-id="' + p.id + '">' +
      '<div class="pdp-media">' + pdpMediaHTML(p) + '</div>' +
      '<div class="pdp-info">' +
      '<nav class="crumbs mono" aria-label="Breadcrumb"><a href="shop.html">Shop</a> / <a href="shop.html#' + slug(p.cat) + '">' + esc(p.cat) + '</a></nav>' +
      (p.digital ? '<p class="batch-label mono">Digital gift card</p>' : p.drop ? '<p class="batch-label mono">' + esc(p.drop) + '</p>' : '<p class="batch-label mono">Batch 01 · one of 185 pieces</p>') +
      '<h1>' + esc(p.name) + '</h1>' +
      '<p class="pdp-price">' + priceHTML(p) + '</p>' + (stockHTML(p) ? '<p class="card-facts">' + stockHTML(p) + '</p>' : '') + freeLineHTML(p) +
      // Weight and fabric together in one bold line, only once the fabric is in products.js (e.g. "430 GSM · 100% cotton")
      '<p class="spec mono">' + p.spec + '</p>' + (p.fabric ? '<p class="pdp-fabric"><b>' + (gsmOf(p) ? gsmOf(p) + ' GSM · ' : 'Fabric: ') + esc(p.fabric) + '</b></p>' : '') + (p.model ? '<p class="pdp-model mono">' + esc(p.model) + '</p>' : '') + (p.sizeNote ? '<p class="pdp-model mono">' + esc(p.sizeNote) + '</p>' : '') + fitBoxHTML(p) + buyHTML(p) + saveBtn(p, 'save-btn') +
      (p.digital || p.noSizeFinder ? '' : '<details class="size-finder"><summary>' + ICON.ruler + 'Find my size</summary><div class="sf-body"><label>Your chest, measured around the fullest part<span class="sf-row"><input type="number" inputmode="decimal" min="20" max="160" step="0.5" data-sf-chest placeholder="e.g. 100"><select data-sf-unit aria-label="Unit"><option value="cm">cm</option><option value="in">in</option></select></span></label><p class="sf-out" data-sf-out aria-live="polite">Enter your chest to see your size.</p></div></details>') +
      '<div class="share-box"><p class="mono share-title">Share with a friend</p>' +
      '<div class="share-links">' + (p.digital ? '' : '<button type="button" class="share-link" data-story>' + ICON.image + ' Story image</button>') + (navigator.share ? '<button type="button" class="share-link share-native" data-share>' + SHARE_ICON + ' Share</button>' : '') + shareLinksHTML(p) + '</div></div>' +
      (p.digital ? '' : '<a class="wa-help" href="https://wa.me/447448795690?text=' + encodeURIComponent('Hi Acpanta, I\'m looking at the ' + p.name + ' and need sizing help.') + '" target="_blank" rel="noopener">' + ICON.chat + 'Need sizing help? Chat with us on WhatsApp</a>' +
      '<p class="pdp-guide"><a href="size-guide.html">Size guide</a></p>') +
      restockHTML(p) + pairHTML(p) + fabricHTML(p) +
      '<h2 class="pdp-h">Details</h2><ul class="pdp-list">' + details.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' +
      (p.why ? '<p class="pdp-why">' + esc(p.why) + '</p>' : '') +
      (p.digital ? '<ul class="pdp-perks mono"><li>Emailed, no delivery needed</li><li>Valid 12 months</li><li>Secure checkout by Stripe</li></ul>' :
      '<p class="dispatch-line">' + ICON.box + 'Packed by hand · dispatched in 1–2 working days · tracked</p>' +
      '<p class="eta-line">' + ICON.cal + etaText() + '</p>' +
      '<ul class="pdp-perks mono"><li>Delivery ' + money(DELIVERY.fee) + ', free from ' + money(DELIVERY.freeOver) + '</li><li>14-day returns</li><li>Secure checkout by Stripe</li></ul>' +
      policyHTML()) +
      (p.digital ? '' : p.care === 'label' ?
      '<div class="pdp-care"><h2 class="pdp-h">Care</h2><p>Always check the care label.</p></div>' :
      '<div class="pdp-care"><h2 class="pdp-h">Care</h2><p class="care-icons" aria-label="Care: wash at 30 degrees inside out, do not tumble dry, do not iron the print"><span aria-hidden="true"><b class="ci">30°</b> Wash inside out</span><span aria-hidden="true"><b class="ci ci-x">⊠</b> No tumble dry</span><span aria-hidden="true"><b class="ci ci-x">✕</b> Don\'t iron the print</span></p><ul><li>Wash cold, inside out, at 30°C max</li><li>Do not tumble dry</li><li>Hang dry only, to keep the fabric weight and fit</li></ul><p>Always check the care label. <a href="care.html?id=' + p.id + '">Full care guide for this piece</a></p></div>') +
      '</div></article>';
  }
  // One review card (home page and product pages). Fields are explained at the top of reviews.js.
  // gifted: true, or how 'I was given it by Acpanta', shows a "Gifted by Acpanta" label (UK law: say when a piece was free).
  // reply: Anjan's reply, shown under the review. Add it only once he has approved the exact words.
  function reviewCardHTML(r, showProduct) {
    var day = function (d) { return d ? new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; };
    var when = day(r.date), full = Math.round(r.rating);
    var gifted = r.gifted === true || r.how === 'I was given it by Acpanta';
    return '<article class="review-card"><div class="review-top"><span class="stars" aria-hidden="true">' + '★★★★★'.slice(0, full) + '<span class="stars-off">' + '★★★★★'.slice(full) + '</span></span>' +
      '<span class="sr-only">' + r.rating + ' out of 5 stars</span>' +
      (r.verified ? '<span class="verified mono">✓ Verified buyer</span>' : '') + (gifted ? '<span class="gifted mono">Gifted by Acpanta</span>' : '') + (r.connection ? '<span class="gifted mono">' + esc(r.connection) + '</span>' : '') + '</div>' +
      (r.photo && r.photoOk === true ? '<img class="review-photo" src="' + esc(r.photo) + '" alt="' + esc(r.photoAlt || 'Photo sent with this review') + '" loading="lazy" decoding="async">' : '') +
      '<p class="review-text">' + esc(r.text) + '</p>' +
      '<p class="review-meta mono">' + esc(r.name || 'Customer') + (showProduct && r.product ? ' · ' + esc(r.product) : '') + (when ? ' · ' + when : '') + (r.how && !r.verified && !gifted ? ' · ' + esc(r.how) : '') + '</p>' +
      (r.height || r.size ? '<p class="review-fit mono">' + (r.height ? 'Height ' + esc(r.height) : '') + (r.height && r.size ? ' · ' : '') + (r.size ? 'Wears size ' + esc(r.size) : '') + '</p>' : '') +
      (r.reply ? '<div class="review-reply"><p class="review-reply-by mono">Reply from ' + esc(r.replyBy || 'Anjan, founder') + (r.replyDate ? ' · ' + day(r.replyDate) : '') + '</p><p>' + esc(r.reply) + '</p></div>' : '') +
      '</article>';
  }
  // Reviews on a product page: only real reviews from reviews.js for this piece, plus a link to write one
  function productReviews(p) {
    var host = document.getElementById('pdp'); if (!host || document.getElementById('pdp-reviews')) return;
    var list = (window.ACPANTA_REVIEWS || []).filter(function (r) { return r && r.text && r.rating >= 1 && r.rating <= 5 && r.product === p.name; });
    var st = function (n) { var f = Math.round(n); return '<span class="stars" aria-hidden="true">' + '★★★★★'.slice(0, f) + '<span class="stars-off">' + '★★★★★'.slice(f) + '</span></span>'; };
    var avg = list.reduce(function (t, r) { return t + r.rating; }, 0) / (list.length || 1);
    var link = 'index.html?review=' + encodeURIComponent(p.name) + '#review-form';
    var body = list.length ? list.slice().sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); }).map(function (r) {
      return reviewCardHTML(r, false);
    }).join('') : '<div class="review-empty"><p><b>No reviews of the ' + esc(p.name) + ' yet.</b> Be the first to tell people what you think.</p></div>';
    // How many reviews gave 5, 4, 3, 2 and 1 stars: drawn only from real reviews, so it stays hidden until there is one
    var bars = list.length ? '<div class="review-bars" role="list" aria-label="Reviews by star rating">' + [5, 4, 3, 2, 1].map(function (s) {
      var n = list.filter(function (r) { return Math.round(r.rating) === s; }).length;
      return '<div class="rb-row" role="listitem"><span class="rb-label">' + s + ' ★</span><span class="rb-track" aria-hidden="true"><span class="rb-fill" style="width:' + Math.round(n / list.length * 100) + '%"></span></span>' +
        '<span class="rb-n">' + n + '</span><span class="sr-only">' + n + (n === 1 ? ' review' : ' reviews') + ' with ' + s + (s === 1 ? ' star' : ' stars') + '</span></div>';
    }).join('') + '</div>' : '';
    var sec = document.createElement('section'); sec.id = 'pdp-reviews'; sec.className = 'reviews pdp-reviews';
    sec.innerHTML = '<div class="wrap"><div class="section-head"><div><h2>Reviews</h2></div>' +
      (list.length ? '<div class="review-summary">' + st(avg) + '<span class="review-avg">' + avg.toFixed(1) + ' out of 5</span><span class="review-count">' + list.length + (list.length === 1 ? ' review' : ' reviews') + '</span></div>' : '') +
      '</div>' + bars + '<div class="review-list">' + body + '</div><p><a class="btn btn-outline" href="' + link + '">Write a review</a></p></div>';
    host.insertAdjacentElement('afterend', sec);
  }
  // The brand/product story under the clothes. Text lives in products.js (PRODUCTS.STORY, or story on one piece); hidden while empty.
  function productStory(p) {
    var host = document.getElementById('pdp'); if (!host || document.getElementById('pdp-story')) return;
    var txt = String(p.story || PRODUCTS.STORY || '').trim(); if (!txt) return;
    var sec = document.createElement('section'); sec.id = 'pdp-story'; sec.className = 'pdp-story';
    sec.innerHTML = '<div class="wrap"><p class="mono story-label">The ' + esc(p.name) + ' story · a short story</p><h2>Take the chance, or lose it.</h2>' + txt.split(/\n\s*\n/).map(function (t) { return '<p>' + esc(t.trim()) + '</p>'; }).join('') + '</div>';
    host.insertAdjacentElement('afterend', sec);
  }
  // Real view counts (how many times a product page was opened). Shown only from 10 views, so a new piece never says "0 views".
  var VIEWS = {}, VIEW_MIN = 10;
  function applyViews() {
    document.querySelectorAll('.card[data-id], .pdp').forEach(function (el) {
      var id = el.dataset.id || PID, n = VIEWS[id];
      var old = el.querySelector('.views'); if (old) old.remove();
      if (!(n >= VIEW_MIN)) return;
      var span = document.createElement('p'); span.className = 'views mono'; span.textContent = n + ' views';
      var at = el.querySelector('.spec'); if (at) at.insertAdjacentElement('afterend', span);
    });
  }
  function loadViews() {
    try {
      var ids = PRODUCTS.filter(function (p) { return !p.digital; }).map(function (p) { return p.id; }).join(',');
      if (PID && pdpEl) {
        var key = 'acp-viewed-' + PID;
        if (!sessionStorage.getItem(key)) {
          sessionStorage.setItem(key, '1');
          fetch('/.netlify/functions/views', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: PID }) }).catch(function () {});
        }
      }
      fetch('/.netlify/functions/views?ids=' + ids).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (d && d.counts) { VIEWS = d.counts; applyViews(); }
      }).catch(function () {});
    } catch (e) { /* no counts, no problem */ }
  }
  // The closed Filter button says what is switched on, so nobody wonders where pieces went
  function filterLabel() {
    var on = [active === 'All' ? '' : active, sizeActive ? 'Size ' + sizeActive : '', sortBy === 'featured' ? '' : sortBy === 'price-asc' ? 'Low to high' : 'High to low'].filter(Boolean);
    if ($('filter-on')) $('filter-on').textContent = on.length ? on.join(' · ') : '';
  }
  function renderGrid() {
    if (!grid) return;
    filterLabel();
    var list = grid.hasAttribute('data-saved')
      ? SAVED.map(function (id) { return byId[id]; }).filter(Boolean)
      : grid.hasAttribute('data-related')
      ? PRODUCTS.filter(function (p) { return p.id !== PID && !p.digital; }).sort(function (a, b) { var cur = byId[PID]; return cur ? (b.cat === cur.cat) - (a.cat === cur.cat) : 0; }).slice(0, 3)
      : grid.dataset.featured
      ? grid.dataset.featured.split(',').map(function (id) { return byId[id]; }).filter(Boolean)
      : sortList(PRODUCTS.filter(function (p) { return (active === 'All' || p.cat === active) && (!query || matches(p, query)) && inSize(p); }));
    if (grid.hasAttribute('data-saved') && !list.length) { grid.innerHTML = '<div class="no-results"><p><b>Nothing saved yet.</b></p><p>Tap the ♡ on any piece to save it here for later.</p><p><a class="btn btn-accent" href="shop.html">Browse the shop</a></p></div>'; return; }
    var where = (active !== 'All' ? ' in ' + active : '') + (sizeActive ? ' in size ' + sizeActive : '');
    grid.innerHTML = list.length ? list.map(card).join('') :
      '<div class="no-results"><p><b>' + (query ? 'No items match “' + esc(query) + '”' + esc(where) : 'Nothing' + esc(where) + ' right now') + '.</b></p>' +
      '<p>' + (query ? 'Try “tee”, “black” or “jacket”, or ' : 'Try another size, or ') + '<button class="link-btn" data-clear-search>show everything</button>.</p></div>';
    // Size filter on: that size is already picked on every card, ready for Add to bag
    if (sizeActive) [].forEach.call(grid.querySelectorAll('.card'), function (el) {
      var sel = el.querySelector('select'), o = sel && sel.querySelector('option[value="' + sizeActive + '"]');
      if (o && !o.disabled) { sel.value = sizeActive; refreshSize(el); }
      // ...and it stays picked on the product page
      [].forEach.call(el.querySelectorAll('a[href^="product.html?id="]'), function (a) { a.href = a.getAttribute('href') + '&size=' + encodeURIComponent(sizeActive); });
    });
    applyViews();
    var note = $('result-note');
    if (note) note.textContent = query || sizeActive ? list.length + (list.length === 1 ? ' item' : ' items') + (query ? ' for “' + query + '”' : '') + where : '';
  }
  function onCardClick(e) {
    if (e.target.closest('[data-clear-search]')) { sizeActive = ''; if (sizeSel) sizeSel.value = ''; setQuery(''); active = 'All'; if (filters) syncFilters(); renderGrid(); if ($('q')) $('q').focus(); return; }
    var el = e.target.closest('.card'); if (!el) return;
    var p = byId[el.dataset.id];
    if (e.target.closest('[data-save]')) { toggleSaved(p, el); return; }
    if (e.target.closest('[data-share]')) { shareProduct(p, el); return; }
    if (e.target.closest('[data-copy-link]')) { copyLink(p); return; }
    var vb = e.target.closest('[data-view]');
    if (vb) { showView(p, el, +vb.dataset.view, true); return; }
    if (e.target.closest('[data-zoom]')) { if (Date.now() - swipedAt > 400) openZoom(p, el); return; }
    var sb = e.target.closest('[data-size-btn]');
    if (sb) {
      var ss = el.querySelector('select');
      ss.value = sb.dataset.sizeBtn; ss.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }
    var sw = e.target.closest('[data-sw]');
    if (sw) {
      var size = el.querySelector('select').value;
      p.sel = +sw.dataset.sw; p.view = 0;
      el.outerHTML = cardHTML(p, el);
      var fresh = document.querySelector('.card[data-id="' + p.id + '"]');
      fresh.querySelector('select').value = size;
      refreshSize(fresh);
      fresh.querySelector('[data-sw="' + p.sel + '"]').focus();
      return;
    }
    if (e.target.closest('[data-add]')) {
      var sel = el.querySelector('select');
      var grp0 = el.querySelector('.size-btns');
      if (!sel.value && grp0) { grp0.classList.add('need-size'); var fb = grp0.querySelector('button:not([disabled])'); if (fb) fb.focus(); toast('Pick a size first'); return; }
      if (!sel.value) { sel.classList.add('need-size'); sel.addEventListener('change', function () { sel.classList.remove('need-size'); }, { once: true }); sel.focus(); toast('Pick a size first'); return; }
      addToBag(p, p.sel, sel.value);
    }
  }
  if (grid) grid.addEventListener('click', onCardClick);
  // Swipe the big product photo left or right to see the colour's other photos (a swipe is not a tap, so no zoom)
  var swipedAt = 0, swipe = null;
  function onSwipeStart(e) {
    var a = e.target.closest('.pdp-media .art.has-views');
    swipe = a && !e.target.closest('button') ? { x: e.clientX, y: e.clientY } : null;
  }
  function onSwipeEnd(e) {
    var s = swipe; swipe = null; if (!s) return;
    var dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    var el = e.target.closest('.card'); if (!el) return;
    var p = byId[el.dataset.id];
    swipedAt = Date.now();
    showView(p, el, (p.view || 0) + (dx < 0 ? 1 : -1), false);
  }
  // Hologram shine and tilt on product pictures, following the mouse or finger
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (grid && !calm) {
    grid.addEventListener('pointermove', function (e) {
      var a = e.target.closest('.art'); if (!a) return;
      var r = a.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      a.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      a.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      a.style.setProperty('--ry', ((x - 0.5) * 10).toFixed(2) + 'deg');
      a.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(2) + 'deg');
      a.classList.add('holo-on');
    });
    var holoOff = function (e) {
      var a = e.target.closest && e.target.closest('.art');
      if (!a || (e.relatedTarget && a.contains(e.relatedTarget))) return;
      a.classList.remove('holo-on'); a.style.removeProperty('--rx'); a.style.removeProperty('--ry');
    };
    grid.addEventListener('pointerout', holoOff);
    grid.addEventListener('pointercancel', holoOff);
  }

  // Show a size's measurements as soon as it is picked
  function onCardChange(e) {
    var el = e.target.closest('.card');
    if (el && e.target.tagName === 'SELECT') refreshSize(el);
  }
  if (grid) grid.addEventListener('change', onCardChange);

  // Product page (product.html?id=...)
  var pdpEl = $('pdp');
  if (pdpEl) {
    var P0 = byId[PID];
    // ?c=1 opens a specific colour/design (used by the Batch 01 page)
    if (P0) { var c0i = +new URLSearchParams(location.search).get('c'); if (Number.isInteger(c0i) && P0.colors[c0i]) P0.sel = c0i; }
    if (!P0) {
      pdpEl.innerHTML = '<div class="pdp-missing"><h1>We can\'t find that piece</h1><p>It may have sold out or moved. Have a look at everything we have.</p><p><a class="btn btn-accent" href="shop.html">Shop all</a></p></div>';
    } else {
      pdpEl.innerHTML = pdpHTML(P0);
      // ?size=XL (from the shop's size filter) picks that size, if it's in stock
      var s0 = (new URLSearchParams(location.search).get('size') || '').replace(/[^A-Za-z]/g, '').toUpperCase(), sel0 = pdpEl.querySelector('select');
      var o0 = s0 && sel0 && sel0.querySelector('option[value="' + s0 + '"]');
      if (o0 && !o0.disabled) { sel0.value = s0; refreshSize(pdpEl.querySelector('.card')); }
      productReviews(P0);
      productStory(P0);
      // Keep the search title from products.js (the edge function puts it in <title> too)
      document.title = (P0.seoTitle || P0.name) + ' · Acpanta';
      // Product data for Google (price, stock, brand)
      try {
        var ld = document.createElement('script'); ld.type = 'application/ld+json';
        var c0 = P0.colors[0], url0 = 'https://acpanta.com/product.html?id=' + P0.id;
        ld.textContent = JSON.stringify({
          '@context': 'https://schema.org', '@type': 'Product', name: P0.name, sku: P0.id,
          brand: { '@type': 'Brand', name: 'Acpanta' },
          description: P0.name + ' by Acpanta. ' + P0.spec + '.',
          image: (function (real) { return real.length ? real.map(function (v) { return 'https://acpanta.com/' + v[0]; }) : 'https://acpanta.com/og-image.jpg'; })(viewsFor(P0, 0).filter(function (v) { return v[2] !== 'ai'; })),
          url: url0,
          material: P0.fabric || undefined,
          offers: { '@type': 'Offer', url: url0, priceCurrency: 'GBP', price: P0.price.toFixed(2),
            availability: isSoldOut(P0) ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: { '@type': 'Organization', name: 'Acpanta' },
            shippingDetails: P0.digital ? undefined : { '@type': 'OfferShippingDetails',
              shippingRate: { '@type': 'MonetaryAmount', value: reachesFree(P0.price) ? 0 : DELIVERY.fee, currency: 'GBP' },
              shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'GB' },
              deliveryTime: { '@type': 'ShippingDeliveryTime',
                handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' },
                transitTime: { '@type': 'QuantitativeValue', minValue: 2, maxValue: 4, unitCode: 'DAY' } } },
            hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'GB',
              returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 14,
              returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/ReturnShippingFees' } }
        });
        document.head.appendChild(ld);
        var bc = document.createElement('script'); bc.type = 'application/ld+json';
        bc.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Shop', item: 'https://acpanta.com/shop.html' },
          { '@type': 'ListItem', position: 2, name: P0.cat, item: 'https://acpanta.com/shop.html#' + slug(P0.cat) },
          { '@type': 'ListItem', position: 3, name: P0.name, item: url0 }] });
        document.head.appendChild(bc);
      } catch (err) {}
      var md = document.querySelector('meta[name="description"]');
      if (md) md.setAttribute('content', P0.name + ' by Acpanta. ' + P0.spec + '. ' + money(P0.price) + ', free delivery from £34.99 in Great Britain and 14-day returns.');
      pdpEl.addEventListener('click', onCardClick);
      pdpEl.addEventListener('change', onCardChange);
      pdpEl.addEventListener('pointerdown', onSwipeStart);
      pdpEl.addEventListener('pointerup', onSwipeEnd);
      pdpEl.addEventListener('pointercancel', function () { swipe = null; });
    }
  }

  // Shop page search box
  function setQuery(q) {
    query = q;
    if ($('q') && $('q').value !== q) $('q').value = q;
    try {
      var u = new URL(location.href);
      if (q) u.searchParams.set('q', q); else u.searchParams.delete('q');
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (err) {}
  }
  if ($('q')) {
    $('q').value = query;
    $('q').addEventListener('input', function () { setQuery(this.value.trim()); renderGrid(); });
    $('shop-search').addEventListener('submit', function (e) { e.preventDefault(); $('q').blur(); });
  }
  renderGrid();
  if (grid || pdpEl) loadViews();

  // Menu drawer: a side panel with the shop sections and help links (opened from the header)
  var MENU_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  var mBtn = document.createElement('button');
  mBtn.className = 'search-btn menu-btn'; mBtn.id = 'open-menu'; mBtn.type = 'button';
  mBtn.setAttribute('aria-label', 'Open menu'); mBtn.innerHTML = MENU_ICON + '<span>Menu</span>';
  var mScrim = document.createElement('div'); mScrim.className = 'search-scrim'; mScrim.hidden = true;
  var menu = document.createElement('nav');
  menu.className = 'menu-drawer'; menu.hidden = true; menu.setAttribute('aria-label', 'Menu');
  var item = function (href, label, note, low) { return '<li><a href="' + href + '">' + label + (note ? ' <small class="menu-note' + (low ? ' low' : '') + '">' + note + '</small>' : '') + '</a></li>'; };
  menu.innerHTML = '<div class="menu-head"><span class="mono">Menu</span><button type="button" class="x" id="close-menu" aria-label="Close menu">×</button></div>' +
    '<ul class="menu-list">' + item('shop.html', 'Shop') + item('batch-01.html', 'Batch 01', 'The series') + item('index.html', 'The Acpanta world', 'Story & reviews') + '</ul>' +
    '<ul class="menu-list">' + item('shop.html', 'New in') + item('shop.html#t-shirts', 'T-shirts') + item('shop.html#hoodies', 'Hoodies') +
    item('shop.html#sweatshirts', 'Sweatshirts') + item('customisation.html', 'Customisation') + '</ul>' +
    '<ul class="menu-list menu-list-small">' + item('shop.html#search', 'Search') + '<li><a href="saved.html">Saved items <span id="saved-count"></span></a></li>' + item('help.html', 'Help centre') + item('size-guide.html', 'Size guide') + item('care.html', 'Care guide') + item('returns.html', 'Delivery &amp; returns') + item('track.html', 'Track your order') +
    item('about.html', 'About us') + item('contact.html', 'Contact us') + '<li><a href="https://www.instagram.com/acpanta9" target="_blank" rel="noopener">Instagram @acpanta9</a></li></ul>';
  document.body.appendChild(mScrim); document.body.appendChild(menu);
  function openMenu() { mScrim.hidden = false; menu.hidden = false; document.documentElement.classList.add('no-scroll'); $('close-menu').focus(); }
  function closeMenu() { mScrim.hidden = true; menu.hidden = true; document.documentElement.classList.remove('no-scroll'); mBtn.focus(); }
  mBtn.addEventListener('click', openMenu);
  $('close-menu').addEventListener('click', closeMenu);
  mScrim.addEventListener('click', closeMenu);
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) closeMenu(); });

  // Header buttons: menu and bag. The only search box is at the top of the shop page.
  var openBagBtn = $('open-bag');
  var actions = document.createElement('div'); actions.className = 'header-actions';
  openBagBtn.parentNode.insertBefore(actions, openBagBtn);
  actions.appendChild(mBtn); actions.appendChild(openBagBtn);
  // Front page search: up to 5 matching pieces with photo and price while you type
  if ($('home-search')) {
    var hq = $('home-q'), hOut = $('home-results');
    var homeSearch = function () {
      var t = hq.value.trim();
      if (t.length < 2) { hOut.hidden = true; hOut.innerHTML = ''; return; }
      var hits = searchProducts(t);
      hOut.innerHTML = hits.length ? '<ul class="result-list">' + hits.slice(0, 5).map(function (p) {
        var v = viewsFor(p, 0)[0];
        return '<li><a href="' + productLink(p) + '"><span class="thumb">' + (v ? '<img src="' + v[0].replace(/\.jpg$/, '-thumb.jpg') + '" alt="" width="56" height="64">' : '') + '</span>' +
          '<span class="r-meta"><b>' + esc(p.name) + '</b><span>' + esc(p.cat) + '</span></span><span>' + priceHTML(p) + '</span></a></li>';
      }).join('') + '</ul>' + (hits.length > 5 ? '<button type="submit" form="home-search" class="link-btn hs-all">See all ' + hits.length + ' results</button>' : '')
        : '<p class="search-empty">Nothing found for “' + esc(t) + '”. Try “hoodie” or “black”.</p>';
      hOut.hidden = false;
    };
    hq.addEventListener('input', homeSearch);
    hq.addEventListener('keydown', function (e) { if (e.key === 'Escape') { hq.value = ''; homeSearch(); } });
    if (hq.value) homeSearch(); // coming back with the Back button
  }

  // shop.html#search (from the menu) puts the cursor straight in the search box
  if ($('q') && location.hash === '#search') { $('q').focus(); }
  // '/' jumps to the search box on the shop page
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && $('q') && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); $('q').focus(); }
  });

  // Zoom viewer: full-screen picture, tap/click to zoom, drag or move to look around, switch designs
  var Z = { p: null, i: 0, zoomed: false, ox: 50, oy: 50, card: null, start: null, moved: false };
  var ZSCALE = 2.5;
  var zoomEl = document.createElement('div');
  zoomEl.className = 'zoom'; zoomEl.hidden = true;
  zoomEl.setAttribute('role', 'dialog'); zoomEl.setAttribute('aria-modal', 'true');
  zoomEl.innerHTML = '<div class="zoom-top"><div class="zoom-title"><b id="zoom-name"></b><span class="mono" id="zoom-variant"></span></div>' +
    '<button type="button" class="x zoom-close" id="zoom-close" aria-label="Close">×</button></div>' +
    '<div class="zoom-stage" id="zoom-stage"><div class="zoom-media" id="zoom-media"></div></div>' +
    '<button type="button" class="zoom-nav zoom-prev" id="zoom-prev" aria-label="Previous design">‹</button>' +
    '<button type="button" class="zoom-nav zoom-next" id="zoom-next" aria-label="Next design">›</button>' +
    '<div class="zoom-bottom"><p class="zoom-hint mono" id="zoom-hint">Tap the picture to zoom in</p><div class="zoom-thumbs" id="zoom-thumbs"></div></div>';
  document.body.appendChild(zoomEl);
  var zStage = $('zoom-stage'), zMedia = $('zoom-media');
  function zoomArt(p, i, v) {
    var c = p.colors[i], ph = viewsFor(p, i)[v || 0];
    if (ph) return '<picture><source srcset="' + ph[0].replace(/\.jpg$/, '-large.webp') + '" type="image/webp"><img src="' + ph[0].replace(/\.jpg$/, '-large.jpg') + '" alt="' + esc(ph[1] || p.name + ', ' + c[0]) + '" draggable="false"></picture>';
    return art(p.shape, c[1], p.print);
  }
  // Arrows, swipes and arrow keys step through the colour's photos when it has several, otherwise through the colours
  function zoomStep(d) { if (viewsFor(Z.p, Z.i).length > 1) showZoom(Z.i, Z.v + d); else showZoom(Z.i + d, 0); }
  function applyZoom() {
    zMedia.style.transformOrigin = Z.ox + '% ' + Z.oy + '%';
    zMedia.style.transform = Z.zoomed ? 'scale(' + ZSCALE + ')' : 'none';
    zStage.classList.toggle('is-zoomed', Z.zoomed);
    $('zoom-hint').textContent = Z.zoomed ? 'Drag to look around · tap to zoom out' : 'Tap the picture to zoom in';
  }
  function showZoom(i, v) {
    var p = Z.p, n = p.colors.length;
    Z.i = (i + n) % n; Z.zoomed = false; Z.ox = 50; Z.oy = 50;
    var views = viewsFor(p, Z.i), nv = views.length, byView = nv > 1;
    Z.v = nv ? ((v || 0) % nv + nv) % nv : 0;
    zMedia.innerHTML = zoomArt(p, Z.i, Z.v);
    $('zoom-name').textContent = p.name + ' · ' + money(p.price);
    $('zoom-variant').textContent = (p.variantLabel || 'Colour') + ': ' + p.colors[Z.i][0] + (byView ? ' · photo ' + (Z.v + 1) + ' of ' + nv : '');
    $('zoom-prev').hidden = $('zoom-next').hidden = n < 2 && !byView;
    $('zoom-prev').setAttribute('aria-label', 'Previous ' + (byView ? 'photo' : (p.variantLabel || 'colour').toLowerCase()));
    $('zoom-next').setAttribute('aria-label', 'Next ' + (byView ? 'photo' : (p.variantLabel || 'colour').toLowerCase()));
    $('zoom-thumbs').innerHTML = (byView ? '<span class="zoom-views">' + views.map(function (ph, k) {
      return '<button type="button" class="sw sw-img" data-zv="' + k + '" style="background:#2a2a2a url(' + ph[0].replace(/\.jpg$/, '-thumb.jpg') + ') center 40%/cover" aria-label="Photo ' + (k + 1) + ' of ' + nv + '" aria-pressed="' + (k === Z.v) + '"></button>';
    }).join('') + '</span>' : '') + (n < 2 ? '' : p.colors.map(function (c, k) {
      var look = c[2] ? 'background:' + c[1] + ' url(' + c[2].replace('.jpg', '-thumb.jpg') + ') center 40%/cover' : 'background:' + c[1];
      return '<button type="button" class="sw' + (c[2] ? ' sw-img' : '') + '" data-zi="' + k + '" style="' + look + '" aria-label="' + esc(c[0]) + '" aria-pressed="' + (k === Z.i) + '"></button>';
    }).join(''));
    applyZoom();
    centreThumb();
  }
  // With many photos the little pictures scroll sideways; keep the one you are on in the middle
  function centreThumb() {
    var th = $('zoom-thumbs'), on = th && th.querySelector('[aria-pressed="true"][data-zv], [aria-pressed="true"]');
    if (on && th.clientWidth) th.scrollLeft = on.offsetLeft - (th.clientWidth - on.offsetWidth) / 2;
  }
  function openZoom(p, card) {
    Z.p = p; Z.card = card;
    zoomEl.setAttribute('aria-label', p.name);
    showZoom(p.sel, card.classList.contains('pdp') ? p.view || 0 : 0);
    zoomEl.hidden = false;
    centreThumb();
    document.documentElement.classList.add('no-scroll');
    $('zoom-close').focus();
  }
  function closeZoom() {
    zoomEl.hidden = true;
    document.documentElement.classList.remove('no-scroll');
    var p = Z.p, card = Z.card;
    var isPdp = card && card.classList.contains('pdp');
    if (p && card && document.body.contains(card) && (p.sel !== Z.i || (isPdp && (p.view || 0) !== Z.v))) {
      var size = card.querySelector('select').value;
      p.sel = Z.i; p.view = isPdp ? Z.v : 0; card.outerHTML = cardHTML(p, card);
      card = document.querySelector('.card[data-id="' + p.id + '"]');
      card.querySelector('select').value = size;
      refreshSize(card);
    }
    var back = card && card.querySelector('.zoom-btn'); if (back) back.focus();
  }
  $('zoom-close').addEventListener('click', closeZoom);
  $('zoom-prev').addEventListener('click', function () { zoomStep(-1); });
  $('zoom-next').addEventListener('click', function () { zoomStep(1); });
  $('zoom-thumbs').addEventListener('click', function (e) {
    var v = e.target.closest('[data-zv]'); if (v) { showZoom(Z.i, +v.dataset.zv); return; }
    var b = e.target.closest('[data-zi]'); if (b) showZoom(+b.dataset.zi, 0);
  });
  function pct(e) { var r = zStage.getBoundingClientRect(); return [Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100)), Math.min(100, Math.max(0, (e.clientY - r.top) / r.height * 100))]; }
  zStage.addEventListener('pointerdown', function (e) {
    Z.start = { x: e.clientX, y: e.clientY, ox: Z.ox, oy: Z.oy }; Z.moved = false;
    try { zStage.setPointerCapture(e.pointerId); } catch (err) {}
  });
  zStage.addEventListener('pointermove', function (e) {
    if (Z.start) {
      var dx = e.clientX - Z.start.x, dy = e.clientY - Z.start.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) Z.moved = true;
      if (Z.zoomed && Z.moved) {
        var r = zStage.getBoundingClientRect();
        Z.ox = Math.min(100, Math.max(0, Z.start.ox - dx / r.width * 100 * 1.3));
        Z.oy = Math.min(100, Math.max(0, Z.start.oy - dy / r.height * 100 * 1.3));
        applyZoom();
      }
    } else if (Z.zoomed && e.pointerType === 'mouse') {
      var q = pct(e); Z.ox = q[0]; Z.oy = q[1]; applyZoom();
    }
  });
  zStage.addEventListener('pointerup', function (e) {
    var st = Z.start; Z.start = null; if (!st) return;
    var dx = e.clientX - st.x;
    if (!Z.moved) { var q = pct(e); Z.zoomed = !Z.zoomed; Z.ox = q[0]; Z.oy = q[1]; applyZoom(); }
    else if (!Z.zoomed && Math.abs(dx) > 50 && (Z.p.colors.length > 1 || viewsFor(Z.p, Z.i).length > 1)) zoomStep(dx < 0 ? 1 : -1);
  });
  zStage.addEventListener('pointercancel', function () { Z.start = null; });
  document.addEventListener('keydown', function (e) {
    if (zoomEl.hidden) return;
    if (e.key === 'Escape') closeZoom();
    else if (e.key === 'ArrowRight') zoomStep(1);
    else if (e.key === 'ArrowLeft') zoomStep(-1);
    else if (e.key === '+' || e.key === '=' || e.key === '-') { Z.zoomed = e.key !== '-'; applyZoom(); }
  });

  // Bag
  var bag = [];
  try {
    // Only keep bag lines that match a real product, colour and size (ignores anything tampered with)
    bag = JSON.parse(localStorage.getItem('acpanta-bag') || '[]').filter(function (l) {
      var p = l && byId[l.id];
      return p && Number.isInteger(l.color) && p.colors[l.color] && p.sizes.indexOf(l.size) !== -1 && l.qty === Math.floor(l.qty) && l.qty >= 1 && l.qty <= 20;
    });
  } catch (err) { bag = []; }
  function save() { try { localStorage.setItem('acpanta-bag', JSON.stringify(bag)); } catch (err) {} }
  function addToBag(p, color, size) {
    if (sizeSoldOut(p, size)) { toast('Sorry, that size is sold out'); return; }
    var hit = bag.find(function (l) { return l.id === p.id && l.color === color && l.size === size; });
    if (hit) hit.qty++; else bag.push({ id: p.id, color: color, size: size, qty: 1 });
    save(); renderBag();
    toast('Added ' + p.name + ' (' + p.colors[color][0] + ', ' + size + ')');
  }
  // Story image (product page): a 1080 x 1920 picture of the piece for an Instagram or WhatsApp story
  function loadImg(src) {
    return new Promise(function (ok, bad) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = bad; im.src = src; });
  }
  function storyImage(p) {
    var c = p.colors[p.sel] || p.colors[0], W = 1080, H = 1920;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var x = cv.getContext('2d');
    var ph = viewsFor(p, p.sel)[0];
    var pic = ph ? loadImg(ph[0].replace(/\.jpg$/, '-large.jpg')).catch(function () { return loadImg(ph[0]); }) : Promise.reject(new Error('no photo'));
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('600 110px "Cormorant Garamond"'), document.fonts.load('400 46px "Work Sans"')]).catch(function () {}) : Promise.resolve();
    return Promise.all([pic, loadImg('logo.svg').catch(function () { return null; }), fonts]).then(function (r) {
      var im = r[0], logo = r[1];
      x.fillStyle = '#faf9f6'; x.fillRect(0, 0, W, H);
      if (logo) { var lw = 240, lh = lw * logo.height / logo.width; x.drawImage(logo, (W - lw) / 2, 110, lw, lh); }
      // the picture, cropped to fill a rounded box
      var bx = 90, by = 300, bw = 900, bh = 1120, sc = Math.max(bw / im.width, bh / im.height);
      x.save(); x.beginPath();
      if (x.roundRect) x.roundRect(bx, by, bw, bh, 24); else x.rect(bx, by, bw, bh);
      x.clip(); x.fillStyle = '#efece6'; x.fillRect(bx, by, bw, bh);
      x.drawImage(im, bx + (bw - im.width * sc) / 2, by + (bh - im.height * sc) * 0.35, im.width * sc, im.height * sc);
      x.restore();
      x.textAlign = 'center'; x.fillStyle = '#141414';
      x.font = '600 110px "Cormorant Garamond", "Arial Narrow", sans-serif'; x.fillText(p.name, W / 2, 1580);
      x.font = '400 46px "Work Sans", system-ui, sans-serif'; x.fillStyle = '#4a463f';
      x.fillText(c[0] + ' · ' + money(p.price) + ' · ' + p.spec.split(' · ')[0], W / 2, 1660);
      x.fillStyle = '#e0102e'; x.font = '600 46px "Work Sans", system-ui, sans-serif'; x.fillText('acpanta.com', W / 2, 1790);
      return new Promise(function (ok) { cv.toBlob(function (b) { ok(b); }, 'image/png'); });
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-story]'); if (!b) return;
    var el = b.closest('[data-id]'), p = el && byId[el.dataset.id]; if (!p) return;
    b.disabled = true;
    storyImage(p).then(function (blob) {
      var name = 'acpanta-' + p.id + '.png', file = window.File ? new File([blob], name, { type: 'image/png' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        return navigator.share({ files: [file], title: p.name }).catch(function () {});
      }
      var r = new FileReader();
      r.onload = function () { var a = document.createElement('a'); a.href = r.result; a.download = name; document.body.appendChild(a); a.click(); a.remove(); toast('Saved. Add it to your story from your photos'); };
      r.readAsDataURL(blob);
    }).catch(function () { toast('Sorry, that image couldn’t be made. Please try again'); })
      .then(function () { b.disabled = false; });
  });
  // Bag emblem: only shown when there's room for the whole thing
  function fitEmblem() {
    var w = document.querySelector('.bag-watermark'); if (!w) return;
    w.classList.remove('is-hidden');
    if (w.clientHeight < 110) w.classList.add('is-hidden');
  }
  window.addEventListener('resize', fitEmblem);
  // Partner of the most recently added piece that isn't already in the bag or sold out, in the same colour when it exists
  function completeTheLook() {
    for (var i = bag.length - 1; i >= 0; i--) {
      var p = byId[PAIRS[bag[i].id]];
      if (!p || isSoldOut(p) || bag.some(function (l) { return l.id === p.id; })) continue;
      return { p: p, c: p.colors[bag[i].color] && byId[bag[i].id].variantLabel !== 'Design' ? bag[i].color : 0 };
    }
    return null;
  }
  function renderBag() {
    setTimeout(fitEmblem, 0);
    if (!$('bag-extra') && $('lines')) { var bx = document.createElement('div'); bx.id = 'bag-extra'; $('lines').parentNode.insertBefore(bx, $('lines').nextSibling); }
    var count = 0, sub = 0;
    bag.forEach(function (l) { count += l.qty; sub += l.qty * byId[l.id].price; });
    $('bag-count').textContent = count;
    $('bag-count').hidden = count === 0; // no "0" bubble on an empty bag
    $('lines').innerHTML = bag.length ? bag.map(function (l, i) {
      var p = byId[l.id], c = p.colors[l.color];
      return '<div class="line"><div class="thumb">' + artFor(p, l.color) + '</div><div class="meta"><b>' + p.name + '</b>' +
        '<span class="mono" style="color:var(--muted)">' + (p.digital ? 'Emailed gift card' : c[0] + ' · ' + l.size) + '</span>' +
        '<span class="line-size mono">' + sizeText(p, l.size) + '</span>' +
        '<div class="qty"><button type="button" data-dec="' + i + '" aria-label="Remove one ' + esc(p.name) + '">−</button><span aria-live="polite" aria-label="Quantity ' + l.qty + '">' + l.qty + '</span><button type="button" data-inc="' + i + '" aria-label="Add one more ' + esc(p.name) + '"' + (l.qty >= 20 ? ' disabled' : '') + '>+</button>' +
        '<button type="button" class="line-remove" data-remove="' + i + '" aria-label="Remove ' + esc(p.name) + ' from bag">Remove</button></div></div>' +
        '<span class="price">' + money(p.price * l.qty) + '</span></div>';
    }).join('') : '<p class="empty">Your bag is empty. Pick a size on any piece and add it here.</p>';
    var extra = $('bag-extra');
    // Delivery: £3.99, free once the clothing (not gift cards) reaches £34.99
    var goods = bag.reduce(function (a, l) { return a + (byId[l.id].digital ? 0 : l.qty * byId[l.id].price); }, 0);
    var ship = goods === 0 ? 0 : reachesFree(goods) ? 0 : DELIVERY.fee;
    if (extra) {
      var look = completeTheLook();
      // Say so when the suggested piece would take the bag to free delivery
      var unlocks = look && ship && reachesFree(goods + look.p.price);
      extra.innerHTML = '<p class="batch-note">Batch 01 · 185 pieces</p><p class="dispatch-line">' + ICON.box + 'Packed by hand · dispatched in 1–2 working days · tracked</p>' +
        (bag.some(function (l) { return byId[l.id] && !byId[l.id].digital; }) ? '<p class="eta-line">' + ICON.cal + etaText() + '</p>' : '') +
        (look ? '<a class="xsell" href="' + productLink(look.p) + '"><span class="xsell-art">' + artFor(look.p, look.c) + '</span><span><b>Complete the look</b><span>' + esc(look.p.name) + ' · ' + esc(look.p.colors[look.c][0]) + ' · ' + money(look.p.price) + '</span>' +
          (unlocks ? '<span class="xsell-free">Adding it gets you free delivery</span>' : '') + '</span><span class="xsell-go">View →</span></a>' : '');
    }
    $('subtotal').textContent = money(sub);
    $('shipping').textContent = sub === 0 ? '—' : goods === 0 ? 'Emailed' : ship ? money(ship) : 'Free';
    $('total').textContent = money(Math.round((sub + ship) * 100) / 100);
    // Free delivery progress: how far the clothing in the bag is from £34.99, as words and a bar
    var away = $('free-away');
    if (!away) { away = document.createElement('p'); away.id = 'free-away'; away.className = 'free-away mono'; $('shipping').parentNode.insertAdjacentElement('afterend', away); }
    away.innerHTML = !goods ? '' : ship
      ? '<span>Add <b>' + money(Math.round((DELIVERY.freeOver - goods) * 100) / 100) + '</b> more for free delivery</span><span class="free-bar" aria-hidden="true"><i style="width:' + Math.round(goods / DELIVERY.freeOver * 100) + '%"></i></span>'
      : '<span class="free-done">✓ You\'ve got free delivery</span><span class="free-bar is-full" aria-hidden="true"><i style="width:100%"></i></span>';
    $('checkout').disabled = !bag.length;
    $('checkout-msg').textContent = '';
  }
  $('lines').addEventListener('click', function (e) {
    var inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]'), rm = e.target.closest('[data-remove]');
    if (inc) { var l = bag[+inc.dataset.inc]; if (l.qty < 20) l.qty++; }
    else if (dec) { var i = +dec.dataset.dec; if (--bag[i].qty <= 0) bag.splice(i, 1); }
    else if (rm) bag.splice(+rm.dataset.remove, 1);
    else return;
    save(); renderBag();
  });
  function openBag() { $('scrim').hidden = false; $('drawer').hidden = false; $('toast').hidden = true; fitEmblem(); $('close-bag').focus(); }
  function closeBag() { $('scrim').hidden = true; $('drawer').hidden = true; $('open-bag').focus(); }
  $('open-bag').addEventListener('click', openBag);
  $('close-bag').addEventListener('click', closeBag);
  $('scrim').addEventListener('click', closeBag);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('drawer').hidden) closeBag(); });
  // Checkout: the server works out prices from products.js and returns a Stripe Checkout page
  var CHECKOUT_URL = '/.netlify/functions/create-checkout';
  $('checkout').addEventListener('click', function () {
    var btn = this, msg = $('checkout-msg');
    if (!bag.length) return;
    btn.disabled = true; btn.textContent = 'Opening secure checkout…'; msg.textContent = '';
    function fail(text) { btn.disabled = false; btn.textContent = 'Checkout'; msg.textContent = text; }
    fetch(CHECKOUT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: bag.map(function (l) { return { id: l.id, color: l.color, size: l.size, qty: l.qty }; }) })
    }).then(function (r) {
      var type = r.headers.get('Content-Type') || '';
      if (type.indexOf('application/json') === -1) throw new Error('unavailable');
      return r.json().then(function (data) { if (!r.ok || !data.url) throw new Error(data.error || 'failed'); return data; });
    }).then(function (data) {
      window.location.href = data.url;
    }).catch(function (err) {
      if (err.message === 'unavailable' || err instanceof TypeError) fail('Checkout opens on the live website once payments are connected. It isn’t available in this preview.');
      else fail(err.message === 'failed' ? 'We couldn’t start checkout. Please try again, or message us on WhatsApp.' : err.message);
    });
  });
  if (document.body.getAttribute('data-page') === 'thanks' && /session_id=/.test(location.search)) { bag = []; save(); }
  renderBag();

  // Size guide: show the tables only once the real measurements are in
  if ($('size-tables')) {
    $('size-tables').hidden = !MEASUREMENTS_READY;
    $('unit-switch').hidden = !MEASUREMENTS_READY;
  }
  if ($('size-body-tee')) {
  function renderSizes(unit) {
    Object.keys(SIZE_TABLES).forEach(function (id) {
      if (!$(id)) return;
      $(id).innerHTML = SIZE_TABLES[id].filter(function (r) { return sizeOffered(id, r[0]); }).map(function (r) {
        var fr = fitRange(id, r);
        var fitCell = fr ? '<td>' + (unit === 'in' ? (fr[0] / 2.54).toFixed(0) + '\u2013' + (fr[1] / 2.54).toFixed(0) + '\u2033' : fr[0] + '\u2013' + fr[1] + ' cm') + '</td>' : '<td class="size-unmeasured">Not measured yet</td>';
        if (!measured(r)) return '<tr><td>' + r[0] + '</td><td colspan="3" class="size-unmeasured">Not measured yet. <a href="https://wa.me/447448795690" target="_blank" rel="noopener">Ask us on WhatsApp</a></td>' + fitCell + '</tr>';
        if (!fr) return '<tr><td>' + r[0] + '</td><td colspan="4" class="size-unmeasured">Not measured yet. <a href="https://wa.me/447448795690" target="_blank" rel="noopener">Ask us on WhatsApp</a></td></tr>';
        return '<tr><td>' + r[0] + '</td>' + r.slice(1).map(function (v) {
          return '<td>' + (unit === 'in' ? (v / 2.54).toFixed(1) + '\u2033' : v + ' cm') + '</td>';
        }).join('') + '<td>' + (unit === 'in' ? (fr[0] / 2.54).toFixed(0) + '\u2013' + (fr[1] / 2.54).toFixed(0) + '\u2033' : fr[0] + '\u2013' + fr[1] + ' cm') + '</td></tr>';
      }).join('');
    });
    $('unit-cm').setAttribute('aria-pressed', unit === 'cm');
    $('unit-in').setAttribute('aria-pressed', unit === 'in');
  }
  $('unit-cm').addEventListener('click', function () { renderSizes('cm'); });
  $('unit-in').addEventListener('click', function () { renderSizes('in'); });
  renderSizes('cm');
  }

  // Newsletter
  if ($('join-form')) $('join-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('email').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { $('form-msg').textContent = 'Enter an email address like name@example.com.'; $('email').focus(); return; }
    $('form-msg').textContent = 'Looks good. This form is a demo: connect an email service (for example Mailchimp or Klaviyo) to collect sign-ups.';
    this.reset();
  });

  // Customer reviews (home page): real reviews from reviews.js only
  if ($('review-list')) {
    var REVIEWS = (window.ACPANTA_REVIEWS || []).filter(function (r) { return r && r.text && r.rating >= 1 && r.rating <= 5; });
    var stars = function (n) { var full = Math.round(n); return '<span class="stars" aria-hidden="true">' + '★★★★★'.slice(0, full) + '<span class="stars-off">' + '★★★★★'.slice(full) + '</span></span>'; };
    if (!REVIEWS.length) {
      $('review-summary').innerHTML = '';
      $('review-list').innerHTML =
        '<div class="review-empty"><p><b>No reviews yet.</b> We’re new, and we’d rather show nothing than make something up.</p>' +
        '<p>Tried an Acpanta piece? Be the first to write one below.</p></div>';
    } else {
      var avg = REVIEWS.reduce(function (t, r) { return t + r.rating; }, 0) / REVIEWS.length;
      $('review-summary').innerHTML = stars(avg) + '<span class="review-avg">' + avg.toFixed(1) + ' out of 5</span>' +
        '<span class="review-count">' + REVIEWS.length + (REVIEWS.length === 1 ? ' review' : ' reviews') + '</span>';
      $('review-list').innerHTML = REVIEWS.slice().sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); }).map(function (r) {
        return reviewCardHTML(r, true);
      }).join('');
    }
  }

  // Review form: sends to Netlify Forms. Reviews are checked against an order before going up.
  var rForm = $('review-form');
  // Makes a smaller copy of the customer's photo on their own phone before it is sent: quicker to upload,
  // under Netlify's 8 MB limit, and without the hidden location that phones save inside photos.
  function smallPhoto(file) {
    return createImageBitmap(file).then(function (im) {
      var k = Math.min(1, 1600 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
      cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      return new Promise(function (ok, bad) { cv.toBlob(function (b) { if (b) ok(b); else bad(new Error('photo')); }, 'image/jpeg', 0.85); });
    }).catch(function () { throw new Error('photo'); });
  }
  if (rForm) {
    // The photo permission box appears, and must be ticked, only when a photo is chosen
    var rPhoto = rForm.elements.photo, rPerm = rForm.elements['photo-permission'];
    var syncPhoto = function () { var has = rPhoto.files.length > 0; $('photo-ok').hidden = !has; rPerm.required = has; if (!has) rPerm.checked = false; };
    rPhoto.addEventListener('change', syncPhoto);
    rForm.addEventListener('reset', function () { setTimeout(syncPhoto, 0); });
    try { var rp = new URLSearchParams(location.search).get('review'), rs = rForm.querySelector('select[name=product]'); if (rp && rs) rs.value = rp; } catch (e) {}
    // The form sits closed behind a "Write a review" button. A link to #review-form or #write-review
    // (product pages use index.html?review=Name#review-form) opens it and scrolls to it.
    var rWrap = rForm.closest('details');
    var openReviewForm = function () {
      if (!rWrap || !/^#(review-form|write-review)$/.test(location.hash)) return;
      rWrap.open = true; rForm.scrollIntoView({ block: 'start' });
    };
    openReviewForm();
    window.addEventListener('hashchange', openReviewForm);
    rForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = $('review-msg'), btn = rForm.querySelector('button[type=submit]');
      msg.className = 'form-msg';
      if (!rForm.checkValidity()) { rForm.reportValidity(); return; }
      btn.disabled = true; msg.textContent = 'Sending…';
      var data = new FormData(rForm), pic = rPhoto.files[0];
      data.delete('photo');
      (pic ? smallPhoto(pic).then(function (b) { data.append('photo', b, 'review-photo.jpg'); }) : Promise.resolve())
        .then(function () { return fetch('/', { method: 'POST', body: data }); })
        .then(function (r) { if (!r.ok) throw new Error('bad'); })
        .then(function () {
          rForm.reset(); msg.className = 'form-msg ok';
          msg.textContent = 'Thank you. We’ll check it against your order and post it here soon.';
        })
        .catch(function (err) {
          msg.className = 'form-msg err';
          if (err && err.message === 'photo') { msg.textContent = 'We couldn’t read that photo. Try a JPG or PNG, or send your review without it.'; return; }
          msg.innerHTML = 'Sorry, that didn’t send. Please try again, or send your review on <a href="https://wa.me/447448795690" target="_blank" rel="noopener">WhatsApp</a>.';
        })
        .then(function () { btn.disabled = false; });
    });
  }

  // Other forms (drop alerts, custom inquiries): send to Netlify Forms and show a message
  document.addEventListener('submit', function (e) {
    var form = e.target.closest && e.target.closest('form[data-nf-ajax]'); if (!form) return;
    (function () {
      e.preventDefault();
      var msg = form.querySelector('.form-msg'), btn = form.querySelector('button[type=submit]');
      msg.className = 'form-msg';
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var hasFile = form.querySelector('input[type=file]');
      btn.disabled = true; msg.textContent = 'Sending…';
      fetch('/', hasFile ? { method: 'POST', body: new FormData(form) } :
        { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })
        .then(function (r) { if (!r.ok) throw new Error('bad'); })
        .then(function () { form.reset(); msg.className = 'form-msg ok'; msg.textContent = form.getAttribute('data-ok') || 'Thank you, that’s sent.'; })
        .catch(function () {
          msg.className = 'form-msg err';
          msg.innerHTML = 'Sorry, that didn’t send. Please try again, or message us on <a href="https://wa.me/447448795690" target="_blank" rel="noopener">WhatsApp</a>.';
        })
        .then(function () { btn.disabled = false; });
    })();
  });

  // Help centre: type to filter the questions
  if ($('faq-q')) {
    var wrap = document.querySelector('.help-wrap');
    $('faq-q').addEventListener('input', function () {
      // Ordinary words are ignored, and a few everyday words also find their help-centre cousin (arrive -> delivery)
      var STOP = /^(a|an|the|it|is|are|do|does|can|i|my|me|we|you|to|of|for|when|will|how|what|where|why|if|on|in|be|get|and|or)$/;
      var SAME = { arrive: ['delivery'], arrives: ['delivery'], arrival: ['delivery'], ship: ['delivery'], shipping: ['delivery'], post: ['delivery'], parcel: ['delivery'], long: ['days'], wait: ['days'], time: ['days'], refund: ['return'], refunds: ['return'], exchange: ['return', 'size'], cancel: ['return'], fit: ['size'], washing: ['care', 'wash'], pay: ['payment', 'card'], track: ['tracking'] };
      var raw = this.value.trim().toLowerCase().split(/[^a-z0-9£]+/).filter(Boolean);
      var words = raw.filter(function (w) { return !STOP.test(w); });
      if (!words.length) words = raw;
      var alts = words.map(function (w) { return [w].concat(SAME[w] || []); });
      var shown = 0, group = null, groupShown = 0;
      var finish = function () { if (group) group.hidden = words.length > 0 && groupShown === 0; };
      [].forEach.call(wrap.children, function (el) {
        if (el.tagName === 'H2') { finish(); group = el; groupShown = 0; return; }
        if (!el.classList.contains('faq')) return;
        var text = el.textContent.toLowerCase(), ok = alts.every(function (opts) { return opts.some(function (w) { return text.indexOf(w) !== -1; }); });
        el.hidden = !ok; if (ok) { shown++; groupShown++; }
        el.open = ok && words.length > 0 && shown <= 3;
      });
      finish();
      if (!words.length) [].forEach.call(wrap.querySelectorAll('.faq'), function (f) { f.open = false; });
      $('faq-empty').hidden = !(words.length && !shown);
      var topics = wrap.querySelector('.help-topics'); if (topics) topics.hidden = words.length > 0;
    });
  }

  // Interactive weight guide (home page): compare a typical 150 GSM tee with Acpanta fabrics
  if ($('gsm-slider')) {
    var GSM = [
      { gsm: 150, label: 'Typical tee', tag: '150 GSM · Typical high-street tee', title: 'A typical high-street T-shirt',
        desc: 'The thin, lightweight jersey most fast-fashion tees use. It tends to cling, and collars can stretch and lose their shape after a few washes.',
        drape: 'Thin and clingy', warmth: 'Warm weather only', fabric: 'Lightweight jersey', base: true },
      { gsm: 260, id: 'logo-tee', label: 'Tee', desc: 'Roughly 70% heavier than a typical tee. It holds a clean shape around the collar and shoulders without feeling stiff.',
        drape: 'Clean and structured', warmth: 'All year, on its own or layered' },
      { gsm: 320, id: 'sweatshirt', label: 'Sweatshirt', desc: 'Over twice the weight of a typical tee. Solid and warm, with a relaxed drape that keeps its shape.',
        drape: 'Relaxed, holds its shape', warmth: 'Spring, autumn and cool evenings' },
      { gsm: 400, id: 'boxy-hoodie', label: 'Boxy Hoodie', plus: true, desc: 'More than 2.5 times a typical tee. Cut wide for a boxy drape, pre-shrunk and bio-washed.',
        drape: 'Wide, boxy drape', warmth: 'Autumn and winter' },
      { gsm: 430, id: 'plain-hoodie', label: 'Plain Hoodie', desc: 'Our heaviest piece, nearly three times a typical tee. You feel it the moment you pick it up.',
        drape: 'Heavy, solid structure', warmth: 'Winter and cold days' }
    ];
    GSM = GSM.filter(function (g) { return g.base || byId[g.id]; }); // a piece that is hidden (no photo yet) drops out
    var gsmSteps = $('gsm-steps'), gsmSlider = $('gsm-slider');
    gsmSteps.innerHTML = GSM.map(function (g, i) {
      return '<button type="button" class="gsm-step" data-gi="' + i + '" aria-pressed="false">' + g.gsm + (g.plus ? '+' : '') + ' GSM<span>' + g.label + '</span></button>';
    }).join('');
    var showGsm = function (i) {
      var g = GSM[i], p = g.id && byId[g.id], x = g.gsm / 150;
      gsmSlider.value = i;
      gsmSlider.setAttribute('aria-valuetext', g.gsm + (g.plus ? '+' : '') + ' GSM, ' + (p ? p.name : g.title));
      [].forEach.call(gsmSteps.children, function (b, k) { b.setAttribute('aria-pressed', k === i); });
      $('gsm-tag').textContent = g.tag || (g.gsm + (g.plus ? '+' : '') + ' GSM · ' + (p ? p.cat.replace(/s$/, '') : ''));
      $('gsm-price').textContent = p ? money(p.price) : 'For comparison';
      $('gsm-title').textContent = p ? p.name : g.title;
      $('gsm-desc').textContent = g.desc;
      $('gsm-x').textContent = g.base ? 'Baseline' : (x.toFixed(1) + (g.plus ? '×+' : '×') + ' a typical tee');
      $('gsm-fill').style.width = Math.round(g.gsm / 430 * 100) + '%';
      $('gsm-drape').textContent = g.drape;
      $('gsm-warmth').textContent = g.warmth;
      $('gsm-fabric').textContent = g.fabric || (g.gsm + (g.plus ? '+' : '') + ' GSM heavyweight cotton');
      var cta = $('gsm-cta');
      if (p) { cta.href = productLink(p); cta.textContent = 'Shop the ' + p.name + ' →'; cta.classList.remove('is-base'); }
      else { cta.href = '#weights'; cta.textContent = 'Compare with our tee →'; cta.classList.add('is-base'); }
    };
    gsmSlider.addEventListener('input', function () { showGsm(+gsmSlider.value); });
    gsmSteps.addEventListener('click', function (e) { var b = e.target.closest('[data-gi]'); if (b) showGsm(+b.dataset.gi); });
    $('gsm-cta').addEventListener('click', function (e) { if (this.classList.contains('is-base')) { e.preventDefault(); showGsm(1); gsmSlider.focus(); } });
    showGsm(1);
  }

  // Bulk enquiry shortcut: tick the bulk box and set 20 pieces
  if ($('bulk-start')) $('bulk-start').addEventListener('click', function () {
    var f = document.querySelector('.custom-form'); if (!f) return;
    f.elements.bulk.checked = true; if (+f.elements.quantity.value < 20) f.elements.quantity.value = 20;
  });

  // Customisation previewer: garment, colour, view, placement and text, then hand off to WhatsApp or the form
  if ($('cz-preview')) {
    var CZ = { piece: 'tee', colour: 'Black', view: 'front', place: 'chest', text: 'YOUR TEXT' };
    var CZ_PIECES = { tee: { name: 'Logo Tee', gsm: 'heavy weight', shape: 'tee' }, hood: { name: 'Plain Hoodie', gsm: 'heavy weight', shape: 'hood' } };
    var CZ_PLACES = { front: { chest: ['Centre chest', 100, 70, 13], left: ['Left chest', 122, 66, 8] }, back: { big: ['Oversized back print', 100, 106, 22], upper: ['Upper back', 100, 66, 11] } };
    var czDraw = function () {
      var g = CZ_PIECES[CZ.piece], places = CZ_PLACES[CZ.view];
      if (!places[CZ.place]) CZ.place = Object.keys(places)[0];
      var pl = places[CZ.place], dark = CZ.colour === 'Black';
      var t = esc((CZ.text || 'YOUR TEXT').slice(0, 24));
      var fs = pl[3] * (t.length > 10 ? 10 / t.length : 1);
      $('cz-preview').innerHTML = '<div class="cz-card' + (dark ? ' cz-dark' : '') + '"><p class="mono">' + esc(g.name) + ' · ' + esc(CZ.colour) + '</p><p class="cz-big">' + t + '</p><p class="mono">' + (CZ.view === 'front' ? 'Front' : 'Back') + ' · ' + esc(pl[0]) + '</p></div>';
      $('cz-caption').textContent = g.name + ' (' + g.gsm + ') · ' + CZ.colour + ' · ' + (CZ.view === 'front' ? 'Front' : 'Back') + ' · ' + pl[0];
      $('cz-place').innerHTML = Object.keys(places).map(function (k) { return '<button type="button" class="chip" data-cz-place="' + k + '" aria-pressed="' + (k === CZ.place) + '">' + places[k][0] + '</button>'; }).join('');
      [].forEach.call(document.querySelectorAll('[data-cz-piece]'), function (b) { b.setAttribute('aria-pressed', b.dataset.czPiece === CZ.piece); });
      [].forEach.call(document.querySelectorAll('[data-cz-colour]'), function (b) { b.setAttribute('aria-pressed', b.dataset.czColour === CZ.colour); });
      [].forEach.call(document.querySelectorAll('[data-cz-view]'), function (b) { b.setAttribute('aria-pressed', b.dataset.czView === CZ.view); });
      var size = $('cz-size').value, qty = $('cz-qty').value || 1;
      var msg = 'Hi Acpanta, I\'d like a custom piece:\n• ' + g.name + ' (' + g.gsm + '), ' + CZ.colour + '\n• ' + (CZ.view === 'front' ? 'Front' : 'Back') + ': ' + pl[0] + '\n• Text: ' + (CZ.text || '(my own design)') + '\n• Size: ' + (size || 'not sure yet') + '\n• Quantity: ' + qty;
      $('cz-wa').href = 'https://wa.me/447448795690?text=' + encodeURIComponent(msg);
    };
    $('cz-builder').addEventListener('click', function (e) {
      var b = e.target.closest('[data-cz-piece],[data-cz-colour],[data-cz-view],[data-cz-place]'); if (!b) return;
      if (b.dataset.czPiece) CZ.piece = b.dataset.czPiece;
      if (b.dataset.czColour) CZ.colour = b.dataset.czColour;
      if (b.dataset.czView) { CZ.view = b.dataset.czView; CZ.place = Object.keys(CZ_PLACES[CZ.view])[0]; }
      if (b.dataset.czPlace) CZ.place = b.dataset.czPlace;
      czDraw();
    });
    $('cz-text').addEventListener('input', function () { CZ.text = this.value.trim(); czDraw(); });
    $('cz-size').addEventListener('change', czDraw); $('cz-qty').addEventListener('input', czDraw);
    // Copy the design into the enquiry form below
    $('cz-to-form').addEventListener('click', function () {
      var f = document.querySelector('.custom-form'); if (!f) return;
      var g = CZ_PIECES[CZ.piece], pl = CZ_PLACES[CZ.view][CZ.place];
      f.elements.piece.value = g.name; f.elements.colour.value = CZ.colour; f.elements.quantity.value = $('cz-qty').value || 1;
      f.elements.position.value = CZ.view === 'front' ? 'Front' : 'Back';
      f.elements.idea.value = (CZ.view === 'front' ? 'Front' : 'Back') + ', ' + pl[0] + '. Text: ' + (CZ.text || '(my own design)') + '. Size: ' + ($('cz-size').value || 'not sure yet') + '.';
      $('enquire').scrollIntoView({ behavior: 'smooth' }); setTimeout(function () { f.elements.name.focus(); }, 500);
    });
    czDraw();
  }

  // Care guide (care.html): pick a piece, get its care steps
  if ($('care-pick')) {
    var CARE_BASE = ['Wash cold, at 30°C max', 'Turn it inside out before washing', 'Wash with similar colours', 'Never tumble dry', 'Line dry or dry flat, away from direct heat', 'Always check the care label'];
    var CARE_EXTRA = {
      'logo-tee': ['Iron inside out on a low heat, never directly on the logo'],
      'printed-tee': ['Iron inside out on a low heat, never directly on the print', 'Avoid harsh stain removers on the printed area'],
      'logo-hoodie': ['Heavy pieces hold water: reshape while damp and dry it flat or over a thick hanger so it keeps its length', 'Iron inside out, never directly on the logo'],
      'boxy-hoodie': ['It\'s pre-shrunk, but hot washes and tumble drying can still change the fit', 'Dry it flat to keep the boxy shape', 'Iron inside out, never directly on the back print'],
      'zip-hoodie': ['Close the zip before washing, so it doesn\'t snag the fabric', 'Iron inside out on a low heat'],
      'sweatshirt': ['Reshape while damp and dry flat, so the cuffs and hem keep their shape']
    };
    var carePick = $('care-pick');
    carePick.innerHTML = PRODUCTS.filter(function (p) { return !p.digital; }).map(function (p) { return '<button type="button" class="chip" data-care="' + p.id + '">' + esc(p.name) + '</button>'; }).join('');
    var showCare = function (id) {
      var p = (byId[id] && !byId[id].digital) ? byId[id] : PRODUCTS[0];
      [].forEach.call(carePick.children, function (b) { b.setAttribute('aria-pressed', b.dataset.care === p.id); });
      $('care-title').textContent = p.name;
      $('care-spec').textContent = p.spec;
      $('care-list').innerHTML = (p.care === 'label' ? ['Always check the care label'] : CARE_BASE.concat(CARE_EXTRA[p.id] || [])).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
      $('care-shop').href = productLink(p);
      try { history.replaceState(null, '', 'care.html?id=' + p.id); } catch (err) {}
    };
    carePick.addEventListener('click', function (e) { var b = e.target.closest('[data-care]'); if (b) showCare(b.dataset.care); });
    showCare(PID);
  }

  // Referral prompt (thank-you page). Create the code in Stripe first, then set REFERRAL_READY = true.
  var REFERRAL_CODE = 'FRIEND10', REFERRAL_READY = false;
  if ($('refer')) {
    var shopUrl = new URL('shop.html', location.href).href;
    var rText = REFERRAL_READY ? 'I just got something from Acpanta, heavyweight tees and hoodies, packed by hand. Use code ' + REFERRAL_CODE + ' for 10% off your first order: ' : 'I just got something from Acpanta, heavyweight tees and hoodies, packed by hand. Have a look: ';
    $('refer-code').hidden = !REFERRAL_READY;
    $('refer-code').innerHTML = 'Your friend gets <b>10% off</b> their first order with code <b class="code">' + REFERRAL_CODE + '</b>';
    $('refer-wa').href = 'https://wa.me/?text=' + encodeURIComponent(rText + shopUrl);
    $('refer-copy').addEventListener('click', function () {
      var t = rText + shopUrl, done = function () { toast('Copied. Paste it to a friend'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { window.prompt('Copy this:', t); });
      else window.prompt('Copy this:', t);
    });
  }

  // "Worn by customers" lookbook (home page): real customer photos from lookbook.js, hidden until there are some
  if ($('lookbook')) {
    var LOOK = (window.ACPANTA_LOOKBOOK || []).filter(function (l) { return l && l.photo && l.permission; });
    if (LOOK.length) {
      $('lookbook').hidden = false;
      $('lookbook-grid').innerHTML = LOOK.map(function (l) {
        var p = byId[l.product];
        return '<figure class="look"><img src="' + esc(l.photo) + '" alt="' + esc(l.alt || ((l.name || 'A customer') + ' wearing ' + (p ? p.name : 'Acpanta'))) + '" loading="lazy" decoding="async">' +
          '<figcaption class="mono">' + esc(l.height) + ' · wears ' + esc(l.size) + (p ? ' · <a href="' + productLink(p) + '">' + esc(p.name) + '</a>' : '') + '</figcaption></figure>';
      }).join('');
    }
  }

  // Saved items: toggle, refresh buttons, update the menu count, re-render the saved page
  function toggleSaved(p, el) {
    var i = SAVED.indexOf(p.id);
    if (i === -1) SAVED.unshift(p.id); else SAVED.splice(i, 1);
    writeList('acpanta-saved', SAVED);
    [].forEach.call(document.querySelectorAll('.card[data-id="' + p.id + '"] [data-save]'), function (b) {
      var on = isSaved(p.id);
      b.setAttribute('aria-pressed', on);
      b.setAttribute('aria-label', (on ? 'Remove ' : 'Save ') + p.name + (on ? ' from saved items' : ' for later'));
      var t = b.querySelector('span'); if (t) t.textContent = on ? 'Saved' : 'Save for later';
    });
    toast(isSaved(p.id) ? 'Saved. Find it in Menu → Saved items' : 'Removed from saved items');
    updateSavedCount();
    if (grid && grid.hasAttribute('data-saved')) renderGrid();
  }
  function updateSavedCount() { var c = $('saved-count'); if (c) c.textContent = SAVED.length ? '(' + SAVED.length + ')' : ''; }
  updateSavedCount();

  // Find my size: compares body chest with each size's "fits chest" range
  function sizeAdvice(p, chestCm) {
    var boxy = p.cat !== 'T-shirts', pick = null, between = null;
    var order = ['S', 'M', 'L', 'XL'].filter(function (s) { return p.sizes.indexOf(s) !== -1 && FIT_CHEST[s]; });
    var unmeasured = p.sizes.filter(function (s) { return !FIT_CHEST[s]; });
    var ask = '<a href="https://wa.me/447448795690" target="_blank" rel="noopener">Ask us on WhatsApp</a>';
    if (!order.length) return 'We haven\'t published measurements for this piece yet. ' + ask + ' and we\'ll help you choose.';
    for (var i = 0; i < order.length; i++) {
      var r = FIT_CHEST[order[i]];
      if (chestCm >= r[0] && chestCm <= r[1]) { pick = order[i]; break; }
      if (i < order.length - 1 && chestCm > r[1] && chestCm < FIT_CHEST[order[i + 1]][0]) { between = [order[i], order[i + 1]]; break; }
    }
    if (pick) return '<b>We recommend ' + pick + '.</b> ' + (boxy ? 'That gives the relaxed, boxy fit. Size down for a closer, standard fit.' : 'True to size, with a clean everyday drape.');
    if (between) return '<b>You\'re between ' + between[0] + ' and ' + between[1] + '.</b> Pick ' + between[0] + ' for a closer fit or ' + between[1] + (boxy ? ' for the full boxy look.' : ' for a relaxed fit.');
    if (chestCm < FIT_CHEST[order[0]][0]) return '<b>' + order[0] + ' is our smallest size</b> and will fit you loosely. ' + ask + ' if you\'re unsure.';
    if (unmeasured.length) return '<b>' + order[order.length - 1] + ' may be snug on you.</b> This piece also comes in ' + unmeasured.join(' and ') + ', but we haven\'t published its measurements yet. ' + ask + ' and we\'ll help.';
    return '<b>' + order[order.length - 1] + ' is our largest size</b> and may be snug on you. ' + ask + ' and we\'ll help.';
  }
  document.addEventListener('input', function (e) {
    var box = e.target.closest && e.target.closest('.size-finder'); if (!box) return;
    var el = box.closest('.card'), p = el && byId[el.dataset.id]; if (!p) return;
    var v = parseFloat(box.querySelector('[data-sf-chest]').value), unit = box.querySelector('[data-sf-unit]').value;
    var out = box.querySelector('[data-sf-out]');
    if (!v) { out.textContent = 'Enter your chest to see your size.'; return; }
    var cm = unit === 'in' ? v * 2.54 : v;
    out.innerHTML = sizeAdvice(p, cm);
    // Remember it on this device, and pick the recommended size if none is chosen yet
    try { localStorage.setItem('acpanta-chest', JSON.stringify({ v: v, unit: unit })); } catch (err) {}
    var rec = /We recommend (S|M|L|XL)\./.exec(out.textContent), sel = el.querySelector('select[id^="size-"]');
    if (rec && sel && !sel.value) {
      var opt = sel.querySelector('option[value="' + rec[1] + '"]');
      if (opt && !opt.disabled) { sel.value = rec[1]; sel.dispatchEvent(new Event('change', { bubbles: true })); }
    }
  });
  document.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[data-sf-unit]')) e.target.closest('.size-finder').querySelector('[data-sf-chest]').dispatchEvent(new Event('input', { bubbles: true })); });

  // Product page extras: recently viewed, and an Add to bag bar that stays on screen on phones
  if (pdpEl && byId[PID]) {
    // Fill Find my size from last time, so the recommended size is ready
    try {
      var saved = JSON.parse(localStorage.getItem('acpanta-chest') || 'null'), sf = pdpEl.querySelector('.size-finder');
      if (saved && sf && saved.v) {
        sf.querySelector('[data-sf-unit]').value = saved.unit === 'in' ? 'in' : 'cm';
        var ci = sf.querySelector('[data-sf-chest]'); ci.value = saved.v;
        ci.dispatchEvent(new Event('input', { bubbles: true }));
        sf.querySelector('summary').innerHTML = ICON.ruler + 'Find my size · using your saved chest size';
      }
    } catch (err) {}
    var RV = readList('acpanta-recent').filter(function (id) { return id !== PID && byId[id]; });
    if ($('recent-grid') && RV.length) {
      $('recent').hidden = false;
      $('recent-grid').innerHTML = RV.slice(0, 4).map(function (id) { return card(byId[id]); }).join('');
      $('recent-grid').addEventListener('click', onCardClick);
      $('recent-grid').addEventListener('change', onCardChange);
    }
    writeList('acpanta-recent', [PID].concat(RV).slice(0, 8));
    var P1 = byId[PID], stick = document.createElement('div');
    stick.className = 'sticky-buy'; stick.hidden = true;
    stick.innerHTML = '<span class="sb-name"><b>' + esc(P1.name) + '</b><span class="price">' + money(P1.price) + '</span></span><button type="button" class="btn btn-accent" data-sticky-add' + (isSoldOut(P1) ? ' disabled>Sold out' : '>Add to bag') + '</button>';
    document.body.appendChild(stick);
    stick.addEventListener('click', function (e) {
      if (!e.target.closest('[data-sticky-add]')) return;
      var card0 = pdpEl.querySelector('.pdp'), sel = card0.querySelector('select');
      if (sel && !sel.value && !P1.digital) {
        var grp1 = card0.querySelector('.size-btns'), fb1 = grp1 && grp1.querySelector('button:not([disabled])');
        (grp1 || card0.querySelector('.buy')).scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (grp1) grp1.classList.add('need-size');
        (fb1 || sel).focus(); toast('Pick a size first'); return;
      }
      card0.querySelector('[data-add]').click();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { stick.hidden = es[0].isIntersecting || window.innerWidth > 820; }).observe(pdpEl.querySelector('.buy'));
    }
  }

  // Mark the current page in the menu
  var page = document.body.getAttribute('data-page');
  [].forEach.call(document.querySelectorAll('nav.main a[data-page]'), function (a) {
    if (a.getAttribute('data-page') === page) a.setAttribute('aria-current', 'page');
  });

  var tt;
  // Welcome back: remind returning visitors what's still in their bag (once per visit)
  try {
    if (bag.length && !sessionStorage.getItem('acpanta-welcome') && document.body.getAttribute('data-page') !== 'thanks') {
      sessionStorage.setItem('acpanta-welcome', '1');
      var n = bag.reduce(function (s, l) { return s + l.qty; }, 0);
      setTimeout(function () { if ($('drawer').hidden) toast('Welcome back. ' + n + (n === 1 ? ' item is' : ' items are') + ' still in your bag.'); }, 900);
    }
  } catch (err) {}
  if ($('sort')) $('sort').addEventListener('change', function () { sortBy = this.value; renderGrid(); });
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, 2200); }
})();

/* Count-up stats: starts once as the section scrolls into view. */
(function () {
  var DURATION = 1600;   // ms each number takes to count up
  var STAGGER = 250;     // ms delay between one stat and the next
  var LOCALE = 'en-GB';  // 'en-GB' gives 12,480; use 'en-IN' for Indian grouping (1,23,456)

  var section = document.getElementById('stats');
  if (!section) return;
  var stats = [].slice.call(section.querySelectorAll('.stat'));

  // Format a number with thousand separators and a fixed number of decimals
  function format(n, decimals) {
    return n.toLocaleString(LOCALE, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }

  // Ease-out curve (cubic): fast at the start, gentle as it lands
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  // Read each stat's settings, and fix the number's width at its final size so nothing shifts
  var items = stats.map(function (card) {
    var num = card.querySelector('.num');
    var item = {
      num: num,
      value: parseFloat(num.getAttribute('data-value')) || 0,
      decimals: parseInt(num.getAttribute('data-decimals'), 10) || 0,
      wrap: card.querySelector('.stat-value'),
      bar: card.querySelector('.stat-bar span')
    };
    num.textContent = format(item.value, item.decimals); // show the final value, formatted (12,480 / 4.9)
    return item;
  });

  // Fix each number's width at its final size (after the font loads) so digits don't shift while counting
  function lockWidths() {
    items.forEach(function (it) {
      var shown = it.num.textContent;
      it.num.style.minWidth = '';
      // Measure the final value written with each digit 0-9 and keep the widest,
      // so no in-between number can be wider than the space reserved for it
      var final = format(it.value, it.decimals), widest = 0;
      for (var d = 0; d <= 9; d++) {
        it.num.textContent = final.replace(/\d/g, String(d));
        widest = Math.max(widest, it.num.getBoundingClientRect().width);
      }
      it.num.style.minWidth = Math.ceil(widest) + 'px';
      it.num.textContent = shown;
    });
  }
  lockWidths();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(lockWidths);

  // Visitors who prefer reduced motion see the final numbers straight away
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return; // final values are already in place

  // The real numbers stay in place until the count-up starts, so screenshots, search engines
  // and anyone who never scrolls there always see 430 / 185 / 14, never 0

  // Animate one stat with requestAnimationFrame
  function run(it) {
    var start = null;
    it.num.textContent = format(0, it.decimals);
    it.bar.style.transform = 'scaleX(0)';
    function frame(now) {
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / DURATION);
      var eased = easeOut(t);
      it.num.textContent = format(it.value * eased, it.decimals);
      it.bar.style.transform = 'scaleX(' + eased + ')';   // bar fills in sync with the number
      if (t < 1) { requestAnimationFrame(frame); return; }
      it.num.textContent = format(it.value, it.decimals);  // land exactly on the final value
      it.wrap.classList.add('pop');                        // small pop when it lands
    }
    requestAnimationFrame(frame);
  }

  // Watch for the section to be 40% visible, then count up once and stop watching
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      items.forEach(function (it, i) { setTimeout(function () { run(it); }, i * STAGGER); });
    });
  }, { threshold: 0, rootMargin: '0px 0px -15% 0px' }); // starts as the section's top comes into view, before the numbers do
  observer.observe(section);
})();

// Batch 01 stock bar (home page) and floating WhatsApp size helper (every page)
(function () {
  var PRODUCTS = window.ACPANTA_PRODUCTS || [];
  var bar = document.getElementById('batch-bar');
  if (bar) {
    // Pieces left = the stock numbers in products.js, so keep those up to date as pieces sell
    var total = Number(bar.getAttribute('data-total')) || 185, left = 0;
    PRODUCTS.forEach(function (p) { if (!p.digital && !p.drop && typeof p.stock === 'number') left += p.stock; }); // new drops aren't part of Batch 01
    left = Math.max(0, Math.min(total, left));
    bar.querySelector('[data-batch-count]').textContent = left + ' / ' + total + ' pieces left';
    bar.querySelector('[data-batch-fill]').style.width = Math.round(left / total * 100) + '%';
    bar.querySelector('.acp-progress-track').setAttribute('aria-valuenow', left);
    bar.hidden = false;
  }
  if (document.body.getAttribute('data-page') === 'contact') return;
  // Acpanta assistant (AI chat). Answers come from netlify/functions/chat.js; a person is always one tap away on WhatsApp.
  var WA_LINK = 'https://wa.me/447448795690?text=' + encodeURIComponent('Hi Acpanta, I have a question.');
  var launcher = document.createElement('button');
  launcher.type = 'button'; launcher.className = 'acp-wa-float acp-chat-launch';
  launcher.setAttribute('aria-label', 'Questions? Ask the Acpanta assistant'); launcher.setAttribute('aria-expanded', 'false');
  launcher.innerHTML = '<span class="acp-wa-dot" aria-hidden="true"></span><svg class="acp-wa-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C7 3 3 6.6 3 11c0 2.4 1.2 4.6 3.1 6L5.5 21l4-2.1c.8.2 1.6.3 2.5.3 5 0 9-3.6 9-8s-4-8-9-8z"/></svg><span class="acp-wa-text">Questions? Ask us</span>';
  var panel = document.createElement('section');
  panel.className = 'acp-chat'; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Acpanta assistant');
  panel.innerHTML = '<div class="acp-chat-head"><div><b>Acpanta assistant</b><span class="mono">AI · replies in seconds</span></div><button type="button" class="acp-chat-x" aria-label="Close chat">×</button></div>' +
    '<div class="acp-chat-log" aria-live="polite"></div>' +
    '<div class="acp-chat-chips"><button type="button">What size am I?</button><button type="button">How much is delivery?</button><button type="button">How do returns work?</button></div>' +
    '<form class="acp-chat-form"><label class="sr-only" for="acp-chat-in">Your question</label><input id="acp-chat-in" maxlength="600" autocomplete="off" placeholder="Ask about sizes, delivery, returns…"><button type="submit" class="btn btn-accent">Send</button></form>' +
    '<a class="acp-chat-human" href="' + WA_LINK + '" target="_blank" rel="noopener">Talk to a person on WhatsApp →</a>';
  document.body.appendChild(launcher); document.body.appendChild(panel);
  var log = panel.querySelector('.acp-chat-log'), form = panel.querySelector('form'), input = panel.querySelector('input');
  var history = [], busy = false;
  function bubble(text, who) {
    var b = document.createElement('p'); b.className = 'acp-msg acp-msg-' + who;
    b.textContent = text; // text only, never HTML
    log.appendChild(b); log.scrollTop = log.scrollHeight; return b;
  }
  bubble('Hi, I’m the Acpanta assistant (AI). Ask me about sizes, delivery, returns or anything in the shop. For your order, message us on WhatsApp.', 'bot');
  function toggle(open) {
    panel.hidden = !open; launcher.setAttribute('aria-expanded', String(open)); launcher.hidden = open;
    if (open) input.focus(); else launcher.focus();
  }
  // Until the AI key is added in Netlify, the bubble simply opens WhatsApp (checked once per visit)
  var chatReady = null;
  try { chatReady = JSON.parse(sessionStorage.getItem('acpanta-chat-ready')); } catch (err) {}
  if (chatReady === null) fetch('/.netlify/functions/chat').then(function (r) { return r.json(); }).then(function (d) {
    chatReady = !!d.ready; try { sessionStorage.setItem('acpanta-chat-ready', String(chatReady)); } catch (err) {}
  }).catch(function () { chatReady = false; });
  launcher.addEventListener('click', function () {
    if (chatReady === false) { window.open(WA_LINK, '_blank', 'noopener'); return; }
    toggle(true);
  });
  panel.querySelector('.acp-chat-x').addEventListener('click', function () { toggle(false); });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
  function ask(q) {
    q = (q || '').trim().slice(0, 600);
    if (!q || busy) return;
    busy = true; input.value = '';
    panel.querySelector('.acp-chat-chips').hidden = true;
    bubble(q, 'me'); history.push({ role: 'user', content: q });
    if (history.length > 11) history = history.slice(-11); // keep it short; must start with the shopper
    var wait = bubble('Typing…', 'bot'); wait.classList.add('acp-typing');
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 25000);
    fetch('/.netlify/functions/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history }), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (d) {
        var text = d.reply || d.error || 'Sorry, something went wrong. Message us on WhatsApp.';
        wait.classList.remove('acp-typing'); wait.textContent = text;
        if (d.reply) history.push({ role: 'assistant', content: d.reply }); else history.pop();
      })
      .catch(function () { wait.classList.remove('acp-typing'); wait.textContent = 'Sorry, that took too long. Try again, or message us on WhatsApp.'; history.pop(); })
      .then(function () { clearTimeout(timer); busy = false; log.scrollTop = log.scrollHeight; input.focus(); });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });
  panel.querySelector('.acp-chat-chips').addEventListener('click', function (e) { if (e.target.tagName === 'BUTTON') ask(e.target.textContent); });
})();

// Track your order page: opens Royal Mail or Evri tracking (picked from the number's format), or asks us on WhatsApp
(function () {
  var form = document.getElementById('track-form');
  if (!form) return;
  var input = document.getElementById('track-number'), msg = document.getElementById('track-msg');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = input.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    if (n.length < 8) { msg.textContent = 'Please enter the tracking number from your posting email.'; input.focus(); return; }
    // Royal Mail numbers look like AB123456789GB; anything else is an Evri number
    var rm = /^[A-Z]{2}\d{9}[A-Z]{2}$/.test(n);
    msg.textContent = 'Opening ' + (rm ? 'Royal Mail' : 'Evri') + ' tracking for ' + n + '…';
    window.open(rm ? 'https://www.royalmail.com/track-your-item#/tracking-results/' + encodeURIComponent(n)
      : 'https://www.evri.com/track/parcel/' + encodeURIComponent(n), '_blank', 'noopener');
  });
  var ask = document.getElementById('track-order'), wa = document.getElementById('track-wa');
  function setWa() {
    var t = 'Hi Acpanta, could you send me my tracking link?' + (ask.value.trim() ? ' My order: ' + ask.value.trim() : '');
    wa.href = 'https://wa.me/447448795690?text=' + encodeURIComponent(t);
  }
  ask.addEventListener('input', setWa); setWa();
  document.getElementById('track-ask').addEventListener('submit', function (e) { e.preventDefault(); wa.click(); });
})();

// Business details for Google (Organization and WebSite) are in the <head> of index.html and shop.html.

// Customer reviews live on the brand home page (index.html), but acpanta.com/ shows the shop.
// Netlify publishes links to index.html#reviews as /#reviews, so any page without the reviews
// section sends #reviews and #review-form on to index.html (links made here are not rewritten).
(function () {
  function toReviews() {
    var h = location.hash;
    if ((h === '#reviews' || h === '#review-form') && !document.getElementById(h.slice(1))) location.replace('index.html' + h);
  }
  toReviews();
  window.addEventListener('hashchange', toReviews);
})();

// "Shop all N pieces" on the home page counts the pieces in products.js, so it never goes out of date
(function () {
  var a = document.getElementById('shop-all'), n = (window.ACPANTA_PRODUCTS || []).length;
  if (a && n) a.textContent = 'Shop all ' + n + ' pieces';
})();
