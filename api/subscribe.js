import { redis, keyOf, body } from './_lib.js';

// POST: Abo speichern/aktualisieren · DELETE: Abo entfernen
export default async function handler(req, res) {
  const b = await body(req);
  const ep = b.sub?.endpoint || b.endpoint;
  if (!ep || !/^https:\/\//.test(ep)) return res.status(400).json({ error: 'no endpoint' });
  const k = keyOf(ep);
  if (req.method === 'DELETE') { await redis.del(k); await redis.srem('subs', k); return res.json({ ok: true }); }
  if (req.method !== 'POST') return res.status(405).end();
  const prev = (await redis.get(k)) || {};
  const rec = {
    ...prev,
    sub: b.sub || prev.sub,
    days: Array.isArray(b.days) ? b.days.filter(d => d >= 1 && d <= 7) : prev.days || [1, 3, 5],
    hour: Number.isInteger(b.hour) ? Math.min(23, Math.max(0, b.hour)) : prev.hour ?? 18,
    warn: typeof b.warn === 'boolean' ? b.warn : prev.warn ?? true,
    tz: typeof b.tz === 'string' ? b.tz.slice(0, 64) : prev.tz || 'Europe/Berlin',
    lastActive: typeof b.lastActive === 'string' ? b.lastActive.slice(0, 10) : prev.lastActive || '',
    lastTrain: typeof b.lastTrain === 'string' ? b.lastTrain.slice(0, 10) : prev.lastTrain || '',
    name: typeof b.name === 'string' ? b.name.slice(0, 30) : prev.name || '',
  };
  if (!rec.sub) return res.status(400).json({ error: 'no subscription' });
  await redis.set(k, rec);
  await redis.sadd('subs', k);
  res.json({ ok: true });
}
