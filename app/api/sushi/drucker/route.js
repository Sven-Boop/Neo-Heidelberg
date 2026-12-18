// Der Epson TM-m30III in der NEO-Küche holt die Sushi-Bons selbst ab (Epson „Server Direct Print“, app/sushi/druck.js).
// Im Drucker (WebConfig › TM-i Settings › Server Direct Print):
//   URL  https://www.neo-heidelberg.de/api/sushi/drucker?t=<abholSchluessel()>   Interval 3 s, ID neo-kueche
// Anfrage: POST-Formular mit ConnectionType=GetRequest | SetResponse (dann ResponseFile = PrintResponseInfo-XML).
import { abholen, abholSchluesselPruefen, abholXml, rueckmeldungEintragen, rueckmeldungLesen } from '../../../sushi/druck';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 15;

const leer = (status = 200) => new Response('', { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });

async function bearbeiten(req) {
  const p = new URL(req.url).searchParams;
  if (!abholSchluesselPruefen(p.get('t'))) return leer(403);
  let f = p, text = '';
  if (req.method === 'POST') {
    text = await req.text().catch(() => '');
    f = new URLSearchParams();
    if (text && !/^\s*</.test(text)) for (const [k, v] of new URLSearchParams(text)) f.set(k, v);
    else if (text) f.set('ResponseFile', text);
  }
  if (String(f.get('ConnectionType') || 'GetRequest') === 'SetResponse') {
    await rueckmeldungEintragen(rueckmeldungLesen(f.get('ResponseFile') || text)).catch((e) => console.error('Sushi-Drucker Rückmeldung', e));
    return leer();
  }
  const ip = (req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for') || '').split(',')[0].trim().slice(0, 45);
  const raus = await abholen(`ip=${ip} ${req.method} ${[...f.keys()].join(',')}`).catch((e) => { console.error('Sushi-Drucker abholen', e); return []; });
  if (!raus.length) return leer();
  return new Response(abholXml(raus), { status: 200, headers: { 'Content-Type': 'text/xml; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export const POST = bearbeiten;
export const GET = bearbeiten;
