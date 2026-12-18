// Druckwarteschlange für Sushi to go (Sven 18.12.2026: „dass automatisch die Bestellung auch gleich gedruckt wird,
// egal wann die kommt“). Der Epson TM-m30III in der NEO-Küche holt seine Bons selbst ab (Epson „Server Direct Print“,
// /api/sushi/drucker), wie die Weihnachtsmarkt-Kasse. Einreihen tut der Bestell-Wächter am Mac mini (/api/sushi/drucken).
//
// kv „neo-sushi:druck“ = { liste: [Auftrag], kontakt, kontaktJemals, kontaktText }
//   Auftrag { id, bezug, nr, xml, angelegt, gesendet, versuche, antworten, ergebnis: null | { ok, code, status, zeit } }
// Anders als am Markt verfällt hier nichts nach Minuten: Ist der Drucker nachts aus, druckt er die Bons beim Einschalten.
import crypto from 'node:crypto';
import { kvGet, kvPatch } from './kv';
import { antwortLesen } from './kuechenbon';

const KEY = 'druck';
export const NOCHMAL_NACH_MS = 90 * 1000;
const MAX_OHNE_ANTWORT = 3; // abgeholt, aber nie eine Rückmeldung: höchstens dreimal, sonst druckt er womöglich endlos
const MAX_VERSUCHE = 40; // mit Fehlermeldung (Papier alle, Deckel offen): weiter versuchen, bis es behoben ist
const ERLEDIGT_BEHALTEN_MS = 2 * 24 * 3600 * 1000;
const OFFEN_BEHALTEN_MS = 4 * 24 * 3600 * 1000;
const KONTAKT_MERKEN_MS = 60 * 1000;
const MAX_LISTE = 200;

export function abholSchluessel() {
  const g = process.env.SUSHI_MELDEN_TOKEN;
  if (!g || g.length < 24) return '';
  return crypto.createHmac('sha256', g).update('sushi-drucker-abholen').digest('base64url').slice(0, 32);
}

export function abholSchluesselPruefen(t) {
  const soll = abholSchluessel();
  if (!soll) return false;
  const a = Buffer.from(String(t || '')), b = Buffer.from(soll);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function aufraeumen(liste, jetzt = Date.now()) {
  return (Array.isArray(liste) ? liste : [])
    .filter((a) => jetzt - Date.parse(a.angelegt) < (a.ergebnis?.ok ? ERLEDIGT_BEHALTEN_MS : OFFEN_BEHALTEN_MS))
    .slice(-MAX_LISTE);
}

export function faellige(liste, jetzt = Date.now(), max = 4) {
  return (Array.isArray(liste) ? liste : []).filter((a) => {
    if (!a.xml || a.ergebnis?.ok) return false;
    if (!a.gesendet) return true;
    if (jetzt - Date.parse(a.gesendet) < NOCHMAL_NACH_MS) return false;
    return (a.antworten || 0) > 0 ? (a.versuche || 0) < MAX_VERSUCHE : (a.versuche || 0) < MAX_OHNE_ANTWORT;
  }).slice(0, max);
}

export function abholXml(auftraege) {
  if (!auftraege.length) return '';
  const teile = auftraege.map((a) => `<ePOSPrint><Parameter><devid>local_printer</devid><timeout>10000</timeout><printjobid>${a.id}</printjobid></Parameter><PrintData>${a.xml}</PrintData></ePOSPrint>`);
  return `<?xml version="1.0" encoding="utf-8"?><PrintRequestInfo Version="2.00">${teile.join('')}</PrintRequestInfo>`;
}

export function rueckmeldungLesen(xml) {
  const aus = [];
  for (const m of String(xml || '').matchAll(/<ePOSPrint\b[^>]*>([\s\S]*?)<\/ePOSPrint>/gi)) {
    const id = (m[1].match(/<printjobid>\s*([A-Za-z0-9_-]{1,40})\s*<\/printjobid>/i) || [])[1];
    if (!id) continue;
    const r = antwortLesen(m[1]);
    aus.push({ id, ok: r.ok, code: r.code, status: r.status });
  }
  return aus;
}

/** Bon einreihen. Gleicher Bezug (Bestell-ID) nur einmal → { id, neu } */
export async function einreihen({ bezug, nr, xml }) {
  let erg = null;
  const jetzt = new Date().toISOString();
  await kvPatch(KEY, { liste: [] }, (alt) => {
    const liste = aufraeumen(alt?.liste);
    const da = liste.find((a) => a.bezug === bezug);
    if (da) { erg = { id: da.id, neu: false }; return { ...(alt || {}), liste }; }
    const id = `s${crypto.randomBytes(8).toString('hex')}`;
    erg = { id, neu: true };
    return { ...(alt || {}), liste: [...liste, { id, bezug: String(bezug).slice(0, 80), nr: String(nr ?? '').slice(0, 20), xml, angelegt: jetzt, gesendet: null, versuche: 0, antworten: 0, ergebnis: null }] };
  });
  return erg;
}

export async function abholen(kontaktText = '') {
  const jetzt = Date.now();
  const stand = await kvGet(KEY, { liste: [] });
  const kontaktFaellig = jetzt - (Date.parse(stand?.kontakt || '') || 0) > KONTAKT_MERKEN_MS;
  const kontakt = (alt) => ({ kontakt: new Date(jetzt).toISOString(), kontaktJemals: alt?.kontaktJemals || new Date(jetzt).toISOString(), kontaktText: String(kontaktText).slice(0, 600) });
  if (!faellige(stand?.liste, jetzt).length) {
    if (kontaktFaellig) await kvPatch(KEY, { liste: [] }, (alt) => ({ ...(alt || {}), ...kontakt(alt), liste: aufraeumen(alt?.liste, jetzt) })).catch(() => {});
    return [];
  }
  let raus = [];
  await kvPatch(KEY, { liste: [] }, (alt) => {
    const liste = aufraeumen(alt?.liste, jetzt);
    raus = faellige(liste, jetzt);
    const ids = new Set(raus.map((a) => a.id));
    const gesendet = new Date(jetzt).toISOString();
    return { ...(alt || {}), ...kontakt(alt), liste: liste.map((a) => (ids.has(a.id) ? { ...a, gesendet, versuche: (a.versuche || 0) + 1 } : a)) };
  });
  return raus;
}

export async function rueckmeldungEintragen(ergebnisse) {
  if (!ergebnisse.length) return;
  const zeit = new Date().toISOString();
  const je = new Map(ergebnisse.map((e) => [e.id, e]));
  await kvPatch(KEY, { liste: [] }, (alt) => ({
    ...(alt || {}),
    kontakt: zeit,
    liste: aufraeumen(alt?.liste).map((a) => {
      const e = je.get(a.id);
      if (!e || a.ergebnis?.ok) return a;
      return { ...a, xml: e.ok ? '' : a.xml, antworten: (a.antworten || 0) + 1, ergebnis: { ok: e.ok, code: e.code, status: e.status, zeit } };
    }),
  }));
}

/** Für den Wächter: ohne Bon-Inhalt. */
export async function stand() {
  const s = await kvGet(KEY, { liste: [] });
  return {
    kontakt: s?.kontakt || null,
    kontaktJemals: s?.kontaktJemals || null,
    liste: aufraeumen(s?.liste).map(({ xml, ...a }) => ({
      ...a,
      offen: !a.ergebnis?.ok,
      aufgegeben: !a.ergebnis?.ok && (a.versuche || 0) >= ((a.antworten || 0) > 0 ? MAX_VERSUCHE : MAX_OHNE_ANTWORT),
    })),
  };
}
