export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Mail-Tor für den Sushi-Bestellwächter am Mac mini (neo-sushi-shop/werkzeug/sushi-bestellwaechter.mjs).
 * Der Wächter liest die Bestellungen bei Gastronaut und schickt hier „neue Bestellung“ bzw. Alarm.
 * Zugang nur mit SUSHI_MELDEN_TOKEN, Empfänger sind fest (app/sushi/mail.js).
 */
import { timingSafeEqual } from 'node:crypto';
import { sushiMail } from '../../../sushi/mail';

const gleich = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

export async function POST(req) {
  const soll = process.env.SUSHI_MELDEN_TOKEN;
  const ist = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!soll || soll.length < 24 || !gleich(ist, soll)) return Response.json({ ok: false }, { status: 401 });
  const b = await req.json().catch(() => null);
  if (!b?.betreff || !b?.text) return Response.json({ ok: false, fehler: 'betreff/text fehlt' }, { status: 400 });
  const antwortAn = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(b.antwortAn || '')) ? String(b.antwortAn) : undefined;
  try {
    const r = await sushiMail({ betreff: b.betreff, text: b.text, antwortAn });
    return Response.json({ ok: true, id: r?.id || null });
  } catch (e) {
    console.error('Sushi-Mail fehlgeschlagen', e);
    return Response.json({ ok: false, fehler: 'mail' }, { status: 502 });
  }
}
