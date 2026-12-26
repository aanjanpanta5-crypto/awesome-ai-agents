// Security regression tests for the Acpanta site. Run with:  node --test tests/
// They call the checkout function directly with a pretend Stripe, so nothing real is charged or created.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

process.env.stripe = 'sk_test_dummy'; // never a real key
const PRODUCTS = require('../products.js');
const { handler } = require('../netlify/functions/create-checkout.js');

let sent = null; // what the function would send to Stripe
global.fetch = async (url, opts) => {
  sent = { url, params: new URLSearchParams(opts.body) };
  return { ok: true, json: async () => ({ url: 'https://checkout.stripe.com/test' }) };
};
let visitor = 0; // every call is a different pretend visitor, so the spam limit is not triggered by the tests themselves
const call = (items) => handler({ httpMethod: 'POST', headers: { host: 'acpanta.test', 'x-nf-client-connection-ip': 'test-' + visitor++ }, body: JSON.stringify({ items }) });
const ok = { id: 'logo-tee', color: 0, size: 'M', qty: 1 };

test('only POST is accepted', async () => {
  const r = await handler({ httpMethod: 'GET', headers: {} });
  assert.equal(r.statusCode, 405);
});

test('made-up product names are refused, never a crash (constructor, __proto__, toString)', async () => {
  for (const id of ['constructor', '__proto__', 'toString', 'hasOwnProperty', 'nope', 42, null]) {
    const r = await call([{ ...ok, id }]);
    assert.equal(r.statusCode, 400, `id ${String(id)}`);
    assert.ok(!/TypeError|undefined/.test(r.body), 'no internal error text');
  }
});

test('bad quantities are refused', async () => {
  for (const qty of [0, -1, 0.5, 'abc', null, NaN, 1e9]) {
    const r = await call([{ ...ok, qty }]);
    assert.equal(r.statusCode, 400, `qty ${qty}`);
  }
  assert.equal((await call([{ ...ok, qty: 21 }])).statusCode, 400, 'over 20 of one piece');
});

test('bad sizes and colours are refused', async () => {
  for (const size of ['XL', 'XXL', '__proto__', '', null]) assert.equal((await call([{ ...ok, size }])).statusCode, 400, `size ${size}`);
  for (const color of [-1, 99, 'constructor', null, 0.5]) assert.equal((await call([{ ...ok, color }])).statusCode, 400, `color ${color}`);
});

test('empty or malformed bags are refused', async () => {
  for (const items of [[], {}, 'x', null, Array(51).fill(ok)]) assert.equal((await call(items)).statusCode, 400);
  const r = await handler({ httpMethod: 'POST', headers: { host: 'x' }, body: 'not json' });
  assert.equal(r.statusCode, 400);
});

test('splitting a product across lines cannot beat the stock limit', async () => {
  const sweat = PRODUCTS.find((p) => p.id === 'sweatshirt'); // stock is small
  const lines = Array.from({ length: sweat.stock + 1 }, () => ({ id: 'sweatshirt', color: 0, size: 'S', qty: 1 }));
  assert.equal((await call(lines)).statusCode, 400);
});

test('the customer cannot set the price: it always comes from products.js', async () => {
  sent = null;
  const r = await call([{ ...ok, qty: 2, price: 0.01, unit_amount: 1, total: 0 }]);
  assert.equal(r.statusCode, 200);
  const logo = PRODUCTS.find((p) => p.id === 'logo-tee');
  assert.equal(sent.params.get('line_items[0][price_data][unit_amount]'), String(Math.round(logo.price * 100)));
  assert.equal(sent.params.get('line_items[0][price_data][currency]'), 'gbp');
});

test('delivery: shown fee below the free-delivery limit, free at or above it', async () => {
  const D = PRODUCTS.DELIVERY;
  sent = null; await call([ok]); // one tee, under the limit
  assert.equal(sent.params.get('shipping_options[0][shipping_rate_data][fixed_amount][amount]'), String(Math.round(D.fee * 100)));
  sent = null; await call([{ ...ok, qty: 3 }]); // three tees, over the limit
  assert.equal(sent.params.get('shipping_options[0][shipping_rate_data][fixed_amount][amount]'), '0');
  sent = null; await call([{ id: 'plain-hoodie', size: 'L', color: 0, qty: 1 }]); // one £34.99 hoodie: free delivery starts at £34.99
  assert.equal(D.freeOver, 34.99);
  assert.equal(sent.params.get('shipping_options[0][shipping_rate_data][fixed_amount][amount]'), '0');
  sent = null; await call([{ ...ok, qty: 2 }]); // two £15.99 tees = £31.98, still under
  assert.equal(sent.params.get('shipping_options[0][shipping_rate_data][fixed_amount][amount]'), String(Math.round(D.fee * 100)));
});

test('checkout only ships to the UK and promises 3 to 6 working days', async () => {
  sent = null; await call([ok]);
  assert.equal(sent.params.get('shipping_address_collection[allowed_countries][0]'), 'GB');
  assert.equal(sent.params.get('shipping_address_collection[allowed_countries][1]'), null);
  assert.equal(sent.params.get('shipping_options[0][shipping_rate_data][delivery_estimate][minimum][value]'), '3');
  assert.equal(sent.params.get('shipping_options[0][shipping_rate_data][delivery_estimate][maximum][value]'), '6');
});

test('no piece is sold in XL or XXL for now (Anjan, 25 Dec 2026)', () => {
  for (const p of PRODUCTS) assert.ok(!p.sizes.includes('XXL') && !p.sizes.includes('XL'), p.id);
});

test('no secret keys are stored in the project files', () => {
  const skip = new Set(['node_modules', '.git', 'images', 'icons', 'brand', 'tests']);
  const pattern = /(sk_live_|rk_live_|sk_test_|whsec_|sk-ant-)[A-Za-z0-9]{20,}|BEGIN (RSA |EC )?PRIVATE KEY|AKIA[0-9A-Z]{16}/;
  const bad = [];
  (function walk(dir) {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      if (skip.has(f.name)) continue;
      const p = path.join(dir, f.name);
      if (f.isDirectory()) walk(p);
      else if (/\.(js|html|css|json|md|toml|xml|txt|webmanifest)$/.test(f.name) && pattern.test(fs.readFileSync(p, 'utf8'))) bad.push(p);
    }
  })(path.join(__dirname, '..'));
  assert.deepEqual(bad, []);
});

test('security headers are set for every page', () => {
  const toml = fs.readFileSync(path.join(__dirname, '..', '..', 'netlify.toml'), 'utf8');
  for (const h of ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Frame-Options', 'X-Content-Type-Options', 'Referrer-Policy']) assert.ok(toml.includes(h), h);
  assert.ok(toml.includes("script-src 'self'"), 'scripts only from this site');
});

test('private build and code files are hidden from visitors', () => {
  const toml = fs.readFileSync(path.join(__dirname, '..', '..', 'netlify.toml'), 'utf8');
  for (const p of ['/tools/*', '/tests/*', '/package.json', '/package-lock.json', '/node_modules/*', '/netlify/*']) assert.ok(toml.includes(`from = "${p}"`), p);
});

test('home pages carry valid brand data with no street address or personal email', () => {
  for (const f of ['shop.html', 'index.html']) {
    const html = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const text = JSON.stringify(blocks);
    assert.ok(text.includes('"Organization"') && text.includes('instagram.com/acpanta9'), f);
    assert.ok(!/Rangland|SE18|@gmail\.com/.test(text), `${f}: private details must not be in the brand data`);
  }
});

test('checkout limits one visitor to 30 starts per 10 minutes', async () => {
  require('../netlify/functions/create-checkout.js')._resetLimits();
  const from = (ip) => handler({ httpMethod: 'POST', headers: { host: 'x', 'x-nf-client-connection-ip': ip }, body: JSON.stringify({ items: [ok] }) });
  let last;
  for (let i = 0; i < 30; i++) last = await from('203.0.113.7');
  assert.equal(last.statusCode, 200, 'the first 30 go through');
  assert.equal((await from('203.0.113.7')).statusCode, 429, 'the 31st is slowed');
  assert.equal((await from('203.0.113.8')).statusCode, 200, 'other visitors are not affected');
  require('../netlify/functions/create-checkout.js')._resetLimits();
});

test('the chat assistant only answers our own website, and is off without a key', async () => {
  delete process.env.ANTHROPIC_API_KEY;
  const chat = require('../netlify/functions/chat.js').handler;
  const post = (origin, body) => chat({ httpMethod: 'POST', headers: origin ? { origin, 'x-nf-client-connection-ip': '198.51.100.' + Math.floor(Math.random() * 200) } : { 'x-nf-client-connection-ip': '198.51.100.9' }, body: JSON.stringify(body) });
  const good = { messages: [{ role: 'user', content: 'How much is delivery?' }] };
  assert.equal((await post(null, good)).statusCode, 403, 'no Origin (a script) is refused');
  assert.equal((await post('https://evil.example', good)).statusCode, 403, 'another website is refused');
  assert.equal((await post('https://acpanta.com.evil.example', good)).statusCode, 403, 'look-alike address is refused');
  assert.equal((await post('https://acpanta.com', { messages: [] })).statusCode, 400, 'bad message list');
  assert.equal((await post('https://acpanta.com', good)).statusCode, 503, 'no key set, so it is off');
  const g = await chat({ httpMethod: 'GET', headers: {} });
  assert.deepEqual(JSON.parse(g.body), { ready: false });
});

test('no page, script or data file shows the home street address or a personal Gmail', () => {
  const root = path.join(__dirname, '..');
  const files = fs.readdirSync(root).filter((f) => /\.(html|js|json|xml)$/.test(f) && f !== 'package-lock.json')
    .concat(fs.readdirSync(path.join(root, 'netlify', 'functions')).map((f) => path.join('netlify', 'functions', f)));
  for (const f of files) {
    const text = fs.readFileSync(path.join(root, f), 'utf8');
    assert.ok(!/Rangland|SE18\s*7LF|@gmail\.com/i.test(text), `${f}: private address or personal email found`);
  }
});

test('XL is refused on every piece, and the Plain Hoodie per-size stock is respected', async () => {
  const plain = { id: 'plain-hoodie', size: 'L', color: 0, qty: 1 };
  assert.equal((await call([plain])).statusCode, 200, 'L plain hoodie is accepted');
  assert.equal((await call([{ ...plain, qty: 6 }])).statusCode, 400, 'more L than the 5 in stock is refused');
  assert.equal((await call([{ ...plain, size: 'XL' }])).statusCode, 400, 'XL plain hoodie is refused');
  assert.equal((await call([{ ...plain, id: 'logo-hoodie', size: 'XL' }])).statusCode, 400, 'XL on another hoodie is refused');
});

test('views counter counts real products only, stores just a number, and fails quietly', async () => {
  const views = require('../netlify/functions/views.js');
  const data = {};
  views._setStore({ get: async (k) => data[k] ?? null, set: async (k, v) => { data[k] = v; } });
  views._resetLimits();
  const post = (id) => views.handler({ httpMethod: 'POST', headers: {}, body: JSON.stringify({ id }) });
  assert.equal((await post('logo-tee')).statusCode, 200);
  assert.equal((await post('logo-tee')).statusCode, 200);
  assert.equal((await post('__proto__')).statusCode, 400);
  assert.equal((await post('not-a-product')).statusCode, 400);
  assert.deepEqual(Object.keys(data), ['logo-tee']);
  const g = await views.handler({ httpMethod: 'GET', headers: {}, queryStringParameters: { ids: 'logo-tee,zip-hoodie,nope' } });
  assert.deepEqual(JSON.parse(g.body), { counts: { 'logo-tee': 2 } });
  assert.equal((await views.handler({ httpMethod: 'PUT', headers: {} })).statusCode, 405);
  views._setStore({ get: async () => { throw new Error('down'); }, set: async () => { throw new Error('down'); } });
  assert.equal((await post('logo-tee')).statusCode, 200, 'storage down does not break the page');
  views._setStore(null);
});

test('jeans: even sizes 28 to 36 only, 4 pairs a size, and split lines cannot beat the size limit (Anjan, 25 Dec 2026)', async () => {
  const jean = { id: 'boxy-jeans', color: 0, size: '30', qty: 4 };
  assert.equal((await call([jean])).statusCode, 200);
  assert.equal((await call([{ ...jean, qty: 5 }])).statusCode, 400);
  assert.equal((await call([{ ...jean, qty: 3 }, { ...jean, qty: 3 }])).statusCode, 400);
  assert.equal((await call([jean, { ...jean, size: '36' }])).statusCode, 200, 'two sizes are fine');
  for (const size of ['29', '31', '33', '35', '37']) assert.equal((await call([{ ...jean, size, qty: 1 }])).statusCode, 400, size);
});
