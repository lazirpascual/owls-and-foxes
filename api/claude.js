/* Vercel function: asks Claude on behalf of the page, so the API key stays on the server.
   It only accepts game data and builds the prompt itself, so it can't be used as a general Claude proxy. */
require('../prompts.js');
const { guess, clue, schema } = globalThis.OWL_PROMPTS;

const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5-6';
const LIMIT = 40, WINDOW = 10 * 60 * 1000, hits = new Map();

const word = (s, max = 30) => {
  if (typeof s !== 'string') throw new Error('bad word');
  s = s.trim();
  if (!s || s.length > max || !/^[\p{L}\p{M}\p{N} .'’&-]+$/u.test(s)) throw new Error('bad word');
  return s;
};
const words = (a, max = 25) => {
  if (!Array.isArray(a) || a.length > max) throw new Error('bad list');
  return a.map(w => word(w));
};
const count = n => {
  if (!Number.isInteger(n) || n < 1 || n > 9) throw new Error('bad number');
  return n;
};

function clean(type, d) {
  if (!d || typeof d !== 'object') throw new Error('bad data');
  if (type === 'guess') {
    if (!Array.isArray(d.earlier) || d.earlier.length > 25) throw new Error('bad list');
    const w = words(d.words);
    if (!w.length) throw new Error('no words');
    return { clue: word(d.clue), n: count(d.n), words: w, earlier: d.earlier.map(c => ({ clue: word(c.clue), n: count(c.n) })) };
  }
  if (type === 'clue') {
    const s = d.sets || {}, p = d.student;
    const out = { sets: { o: words(s.o), f: words(s.f), n: words(s.n), x: words(s.x) }, used: words(d.used, 60), level: Number(d.level) || 0 };
    if (!out.sets.o.length) throw new Error('no words');
    if (p) {
      if (!Array.isArray(p.picked) || p.picked.length > 10) throw new Error('bad list');
      out.student = { clue: word(p.clue), n: count(p.n), targets: words(p.targets, 9), picked: p.picked.map(x => {
        if (!['o', 'f', 'n', 'x'].includes(x.kind)) throw new Error('bad kind');
        return { word: word(x.word), kind: x.kind };
      }) };
    }
    return out;
  }
  throw new Error('bad type');
}

/* Best effort: each server instance keeps its own count. Set a spend limit in the Claude Console too. */
function tooMany(ip) {
  const now = Date.now(), recent = (hits.get(ip) || []).filter(t => now - t < WINDOW);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const key = process.env.ANTHROPIC_API_KEY;
  if (req.method === 'GET') return res.status(200).json({ ready: !!key });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  let from = '';
  try { from = new URL(req.headers.origin).host; } catch {}
  if (!from || from !== (req.headers['x-forwarded-host'] || req.headers.host)) return res.status(403).json({ error: 'origin' });
  if (!key) return res.status(503).json({ error: 'no_key' });
  if (tooMany(String(req.headers['x-forwarded-for'] || '').split(',')[0].trim())) return res.status(429).json({ error: 'busy' });

  let type, data;
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    type = body.type;
    data = clean(type, body.data);
  } catch { return res.status(400).json({ error: 'bad_request' }); }

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: AbortSignal.timeout(55000),
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2026-10-21' },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 6000,
        output_config: { effort: 'low', format: { type: 'json_schema', schema: schema(type, data) } },
        messages: [{ role: 'user', content: (type === 'guess' ? guess : clue)(data) }],
      }),
    });
    const m = await r.json();
    if (!r.ok) {
      console.error('Claude API', r.status, m?.error?.type, m?.error?.message);
      return res.status(502).json({ error: r.status === 401 || r.status === 403 ? 'bad_key' : r.status === 429 ? 'busy' : 'claude' });
    }
    const text = (m.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    return res.status(200).json(JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)));
  } catch (e) {
    console.error('Claude call failed', e?.name, e?.message);
    return res.status(502).json({ error: 'claude' });
  }
};
