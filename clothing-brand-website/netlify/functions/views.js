// Counts how many times each product page has been opened.
// POST {id}  -> adds 1 for that product (real products only)
// GET ?ids=a,b -> returns { counts: { a: 12, b: 3 } }
// Stores only a number per product. No names, IPs or cookies are saved.
// Fails quietly: if storage is unavailable the site just shows no count.
const PRODUCTS = require('../../products.js');

const known = new Set(PRODUCTS.map((p) => p.id));
const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body),
});

// Best-effort limit per warm instance: 60 counts per 10 minutes per visitor
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 60;
}
exports._resetLimits = () => hits.clear();

let testStore = null;
exports._setStore = (s) => { testStore = s; };

function getStore(event) {
  if (testStore) return testStore;
  const blobs = require('@netlify/blobs');
  try { blobs.connectLambda(event); } catch (e) { /* already connected */ }
  return blobs.getStore({ name: 'views', consistency: 'strong' });
}

exports.handler = async (event) => {
  try {
    const store = getStore(event);
    if (event.httpMethod === 'GET') {
      const ids = String((event.queryStringParameters && event.queryStringParameters.ids) || '')
        .split(',').filter((id) => known.has(id)).slice(0, 60);
      const counts = {};
      for (const id of ids) {
        const n = Number(await store.get(id));
        if (Number.isFinite(n) && n > 0) counts[id] = n;
      }
      return json(200, { counts });
    }
    if (event.httpMethod === 'POST') {
      const ip = (event.headers && (event.headers['x-nf-client-connection-ip'] || event.headers['x-forwarded-for'])) || 'unknown';
      if (limited(ip)) return json(429, { error: 'Slow down.' });
      let id;
      try { id = JSON.parse(event.body || '{}').id; } catch (e) { return json(400, { error: 'Bad request.' }); }
      if (typeof id !== 'string' || !known.has(id)) return json(400, { error: 'Unknown product.' });
      const n = (Number(await store.get(id)) || 0) + 1;
      await store.set(id, String(n));
      return json(200, { id, count: n });
    }
    return json(405, { error: 'Use GET or POST.' });
  } catch (e) {
    return json(200, { counts: {} });
  }
};
