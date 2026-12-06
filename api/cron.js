import { redis, webpush, localNow } from './_lib.js';

const TRAIN = [
  ['[SYSTEM] Tägliche Quest verfügbar', 'Deine nächste Einheit wartet. Das System hat alles vorbereitet.'],
  ['[SYSTEM] Quest-Benachrichtigung', 'Training heute fällig. Annehmen, starten, fertig – ca. 30 Min.'],
  ['[SYSTEM] Der Spieler wird erwartet', 'Jede Einheit bringt EXP. Dein nächstes Level ist näher, als du denkst.'],
  ['[SYSTEM] Neue Quest', 'Keine Ausreden. Nur eine Einheit. Los.'],
];
const WARN = [
  ['[SYSTEM] Warnung', 'Deine Serie endet um Mitternacht. 2 Tages-Aufgaben reichen, um sie zu halten.'],
  ['[SYSTEM] Serie in Gefahr', 'Heute noch nichts erledigt. Ein paar Minuten genügen.'],
];
const pick = a => a[Math.floor(Math.random() * a.length)];

export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) return res.status(401).end();
  const keys = (await redis.smembers('subs')) || [];
  let sent = 0, removed = 0;
  for (const k of keys) {
    const r = await redis.get(k);
    if (!r || !r.sub) { await redis.srem('subs', k); continue; }
    const now = localNow(r.tz);
    let msg = null, mark = null;
    if (r.days?.includes(now.wd) && now.hour === r.hour && r.sentTrain !== now.date && r.lastTrain !== now.date) {
      msg = pick(TRAIN); mark = 'sentTrain';
    } else if (r.warn && now.hour === 20 && r.sentWarn !== now.date && r.lastActive !== now.date) {
      msg = pick(WARN); mark = 'sentWarn';
    }
    if (!msg) continue;
    try {
      await webpush.sendNotification(r.sub, JSON.stringify({ title: msg[0], body: msg[1], url: '/' }), { TTL: 3600 });
      r[mark] = now.date; await redis.set(k, r); sent++;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) { await redis.del(k); await redis.srem('subs', k); removed++; }
    }
  }
  res.json({ ok: true, checked: keys.length, sent, removed });
}
