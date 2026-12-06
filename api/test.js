import { redis, webpush, keyOf, body } from './_lib.js';

// Sofort eine Test-Benachrichtigung an das eigene Gerät senden
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const b = await body(req);
  if (!b.endpoint) return res.status(400).end();
  const r = await redis.get(keyOf(b.endpoint));
  if (!r?.sub) return res.status(404).json({ error: 'not subscribed' });
  try {
    await webpush.sendNotification(r.sub, JSON.stringify({ title: '[SYSTEM] Verbindung hergestellt', body: 'Benachrichtigungen sind aktiv. Das System meldet sich an deinen Quest-Tagen.', url: '/' }));
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: String(e.statusCode || e.message) }); }
}
