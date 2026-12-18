export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Druck-Tor für den Sushi-Bestellwächter am Mac mini (neo-sushi-shop/werkzeug/sushi-bestellwaechter.mjs).
 * POST { bestellung } reiht einen Küchenbon ein (je Bestell-ID nur einmal), POST { test: true } einen Testbon.
 * GET liefert den Stand der Warteschlange (ohne Bon-Inhalt), damit der Wächter Alarm geben kann.
 * Zugang nur mit SUSHI_MELDEN_TOKEN.
 */
import { timingSafeEqual } from 'node:crypto';
import { sushiBonXml } from '../../../sushi/kuechenbon';
import { einreihen, stand } from '../../../sushi/druck';

const gleich = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};
const erlaubt = (req) => {
  const soll = process.env.SUSHI_MELDEN_TOKEN;
  const ist = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  return Boolean(soll && soll.length >= 24 && gleich(ist, soll));
};
const kurz = (v, n) => String(v ?? '').slice(0, n);
const bonZeit = () => new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date()).replace(',', '');

export async function POST(req) {
  if (!erlaubt(req)) return Response.json({ ok: false }, { status: 401 });
  const b = await req.json().catch(() => null);
  try {
    if (b?.test) {
      const r = await einreihen({ bezug: `test-${Date.now()}`, nr: 'Test', xml: sushiBonXml({ bestelltUm: bonZeit() }, { test: true }) });
      return Response.json({ ok: true, ...r });
    }
    const o = b?.bestellung;
    if (!o?.id || !Array.isArray(o.posten) || !o.posten.length) return Response.json({ ok: false, fehler: 'bestellung unvollständig' }, { status: 400 });
    const bestellung = {
      nr: kurz(o.nr, 20),
      datum: /^\d{4}-\d{2}-\d{2}$/.test(o.datum) ? o.datum : '',
      zeit: /^\d{1,2}:\d{2}$/.test(o.zeit) ? o.zeit : '',
      name: kurz(o.name, 80),
      telefon: kurz(o.telefon, 40),
      kommentar: kurz(o.kommentar, 500),
      summeCent: Math.round(Number(o.summeCent) || 0),
      bestelltUm: kurz(o.bestelltUm, 20),
      posten: o.posten.slice(0, 60).map((p) => ({ anzahl: Math.max(1, Math.min(99, Math.floor(Number(p.anzahl) || 1))), name: kurz(p.name, 120) })),
    };
    const r = await einreihen({ bezug: kurz(o.id, 80), nr: bestellung.nr, xml: sushiBonXml(bestellung) });
    return Response.json({ ok: true, ...r });
  } catch (e) {
    console.error('Sushi-Druck einreihen fehlgeschlagen', e);
    return Response.json({ ok: false, fehler: 'speicher' }, { status: 502 });
  }
}

export async function GET(req) {
  if (!erlaubt(req)) return Response.json({ ok: false }, { status: 401 });
  try {
    return Response.json({ ok: true, ...(await stand()) });
  } catch (e) {
    return Response.json({ ok: false, fehler: 'speicher' }, { status: 502 });
  }
}
