// Creates a Stripe Checkout page for the items in the customer's bag.
// Prices always come from products.js on the server, never from the browser.
// Needs the stripe (or STRIPE_SECRET_KEY / Anjan) environment variable, set in Netlify (never in this code).
const PRODUCTS = require('../../products.js');

const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
// Only real product ids count. Names like "constructor" or "__proto__" must not find anything.
const find = (id) => (typeof id === 'string' && Object.prototype.hasOwnProperty.call(byId, id) ? byId[id] : undefined);
const MAX_LINES = 50;
const MAX_QTY = 20;

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

// Best-effort limit per warm function instance: 30 checkout starts per 10 minutes per visitor.
// A real customer never gets near this; it stops a script flooding checkout.
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // keep memory small
  return recent.length > 30;
}
exports._resetLimits = () => hits.clear(); // for tests

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Use POST.' });
  const ip = (event.headers && (event.headers['x-nf-client-connection-ip'] || event.headers['x-forwarded-for'])) || 'unknown';
  if (limited(ip)) return json(429, { error: 'Too many checkout attempts. Please wait a few minutes and try again, or message us on WhatsApp.' });

  // The owner's Netlify variable may be named STRIPE_SECRET_KEY or Anjan
  // Checked in order: stripe (current key), then older names
  const key = (process.env.stripe || process.env.STRIPE_SECRET_KEY || process.env.Anjan || process.env.ANJAN || '').trim();
  if (!key) return json(503, { error: 'Payments are not switched on yet. Please message us on WhatsApp to order.' });

  let items;
  try {
    items = JSON.parse(event.body || '{}').items;
  } catch {
    return json(400, { error: 'Your bag could not be read. Please refresh and try again.' });
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_LINES) {
    return json(400, { error: 'Your bag is empty.' });
  }

  // Count each product across all bag lines, so splitting it into several lines can't get past the stock limit
  const totals = {};
  for (const item of items) {
    const p = find(item && item.id);
    if (p) totals[p.id] = (totals[p.id] || 0) + (Number(item.qty) || 0);
  }
  for (const id of Object.keys(totals)) {
    const p = byId[id];
    if (totals[id] > MAX_QTY || (typeof p.stock === 'number' && totals[id] > p.stock)) {
      return json(400, { error: `Sorry, we don't have that many of the ${p.name}. Please lower the quantity and try again.` });
    }
  }

  // Same for one size: every line of that size counts together (all colours), so split lines can't get past sizeStock
  const perSize = {};
  for (const item of items) {
    const p = find(item && item.id);
    if (!p || !p.sizeStock || typeof p.sizeStock[item.size] !== 'number') continue;
    const k = `${p.id}|${item.size}`;
    perSize[k] = (perSize[k] || 0) + (Number(item.qty) || 0);
    if (perSize[k] > p.sizeStock[item.size]) {
      return json(400, { error: `Sorry, we don't have that many of the ${p.name} in size ${item.size}. Please lower the quantity and try again.` });
    }
  }

  const params = new URLSearchParams();
  let i = 0;
  for (const item of items) {
    const p = find(item && item.id);
    // Colour must be a real index into the product's colour list (never a property name like "constructor")
    const color = p && Number.isInteger(item.color) && item.color >= 0 && item.color < p.colors.length ? p.colors[item.color] : null;
    const qty = Number(item && item.qty);
    if (!p || !color || !p.sizes.includes(item.size) || (p.soldOut || []).includes(item.size) || (p.sizeStock && typeof p.sizeStock[item.size] === 'number' && qty > p.sizeStock[item.size]) || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY || (typeof p.stock === 'number' && qty > p.stock)) {
      return json(400, { error: 'Something in your bag is no longer available. Please remove it and try again.' });
    }
    const base = `line_items[${i}]`;
    params.append(`${base}[quantity]`, String(qty));
    params.append(`${base}[price_data][currency]`, 'gbp');
    params.append(`${base}[price_data][unit_amount]`, String(Math.round(p.price * 100)));
    params.append(`${base}[price_data][product_data][name]`, `${p.name} (${color[0]}, ${item.size})`);
    params.append(`${base}[price_data][product_data][metadata][product_id]`, p.id);
    i += 1;
  }

  const site = (process.env.URL || `https://${event.headers.host}`).replace(/\/$/, '');
  params.append('mode', 'payment');
  params.append('success_url', `${site}/thank-you.html?session_id={CHECKOUT_SESSION_ID}`);
  params.append('cancel_url', `${site}/shop.html`);
  // Discount box for gift card and referral codes (created in Stripe as promotion codes)
  params.append('allow_promotion_codes', 'true');
  params.append('phone_number_collection[enabled]', 'true');
  // Optional gift note, shown on the Stripe payment page; we print it and pack it with the order
  params.append('custom_fields[0][key]', 'giftnote');
  params.append('custom_fields[0][label][type]', 'custom');
  params.append('custom_fields[0][label][custom]', 'Gift note (optional)');
  params.append('custom_fields[0][type]', 'text');
  params.append('custom_fields[0][optional]', 'true');
  params.append('custom_fields[0][text][maximum_length]', '200');
  // Gift-card-only orders are emailed, so they skip the delivery address
  const physical = items.some((item) => !(find(item.id) && find(item.id).digital));
  // £3.99 delivery, free when the clothing comes to £34.99 or more (same rule as the bag, from products.js)
  const D = PRODUCTS.DELIVERY;
  const goods = items.reduce((a, item) => { const p = find(item.id); return a + (p && !p.digital ? p.price * Number(item.qty) : 0); }, 0);
  const shipPence = Math.round(goods * 100) >= Math.round(D.freeOver * 100) ? 0 : Math.round(D.fee * 100);
  if (physical) {
  params.append('shipping_address_collection[allowed_countries][0]', 'GB');
  params.append('shipping_options[0][shipping_rate_data][type]', 'fixed_amount');
  params.append('shipping_options[0][shipping_rate_data][display_name]', shipPence ? 'Tracked delivery (Great Britain)' : 'Free delivery (Great Britain)');
  params.append('shipping_options[0][shipping_rate_data][fixed_amount][amount]', String(shipPence));
  params.append('shipping_options[0][shipping_rate_data][fixed_amount][currency]', 'gbp');
  params.append('shipping_options[0][shipping_rate_data][delivery_estimate][minimum][unit]', 'business_day');
  // Same as the product pages: posted within 1-2 working days, then 2-4 working days in transit = 3 to 6 working days
  params.append('shipping_options[0][shipping_rate_data][delivery_estimate][minimum][value]', '3');
  params.append('shipping_options[0][shipping_rate_data][delivery_estimate][maximum][unit]', 'business_day');
  params.append('shipping_options[0][shipping_rate_data][delivery_estimate][maximum][value]', '6');
  }
  params.append('custom_text[submit][message]', 'Free delivery from £34.99 in Great Britain. 14 days to return. See acpanta.com/returns.html');

  let res;
  try {
    res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
    });
  } catch (err) {
    console.error('Stripe request failed', err);
    return json(502, { error: 'We couldn’t reach the payment service. Please try again.' });
  }
  const session = await res.json();
  if (!res.ok) {
    // Log Stripe's reason (never the key) so it shows in Netlify → Logs → Functions
    const e = session.error || {};
    console.error('Stripe error', res.status, e.type || '', e.code || '', e.message || '');
    return json(502, { error: 'We couldn’t start checkout. Please try again, or message us on WhatsApp.' });
  }
  return json(200, { url: session.url });
};
