// Küchenbon für Sushi to go auf dem Epson TM-m30III (ePOS-Print-XML, 80 mm, 48 Zeichen).
// Aufbau und Zeichensatz wie die Weihnachtsmarkt-Kasse (bliss-weihnachtsmarkt/lib/kuechenbon.js).
// Nur für die Küche, kein Beleg für den Gast: bezahlt ist online über Gastronaut.
const NS = 'http://www.epson-pos.com/schemas/2011/03/epos-print';
const SPALTEN = 48;

export function druckText(wert) {
  return String(wert ?? '')
    .replace(/[×✕]/g, 'x')
    .replace(/\s*·\s*/g, ', ')
    .replace(/[–—]/g, '-')
    .replace(/[„“”«»]/g, '"')
    .replace(/[‚‘’`´]/g, "'")
    .replace(/…/g, '...')
    .replace(/€/g, 'EUR')
    .replace(/[^\x20-\x7EäöüÄÖÜßéèêáàâóòôíìîúùûçñÉÈÁÀÓÒÍÚÇÑ°]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function umbrechen(text, breite, einzug = 0) {
  const zeilen = [];
  let z = '';
  for (let w of String(text).split(' ').filter(Boolean)) {
    while (w.length > breite - (zeilen.length ? einzug : 0)) {
      if (z) { zeilen.push(z); z = ''; }
      const p = breite - (zeilen.length ? einzug : 0);
      zeilen.push(w.slice(0, p));
      w = w.slice(p);
    }
    const p = breite - (zeilen.length ? einzug : 0);
    if (!z) z = w;
    else if (z.length + 1 + w.length <= p) z += ` ${w}`;
    else { zeilen.push(z); z = w; }
  }
  if (z) zeilen.push(z);
  return zeilen.map((zl, i) => (i ? ' '.repeat(einzug) + zl : zl));
}

const TAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

/** „2026-12-19“ → „Sa 19.12.“ */
export function tagText(datum) {
  const m = String(datum || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return druckText(datum);
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12));
  return `${TAGE[d.getUTCDay()]} ${m[3]}.${m[2]}.`;
}

const euro = (cent) => `${(Math.round(Number(cent) || 0) / 100).toFixed(2).replace('.', ',')} EUR`;

/**
 * bestellung = { nr, datum: 'JJJJ-MM-TT', zeit: 'HH:MM', name, telefon, kommentar, summeCent, bestelltUm, posten: [{ anzahl, name }] }
 * test = true → Testbon „Drucker verbunden“.
 */
export function sushiBonXml(bestellung, { test = false } = {}) {
  const t = [];
  const text = (s) => t.push(`<text>${xml(s)}&#10;</text>`);
  const stil = (attr) => t.push(`<text${attr}/>`);
  t.push('<text lang="de" smooth="true"/>');
  stil(' align="center"');
  stil(' width="2" height="2" em="true" reverse="true"');
  text(test ? ' TESTBON ' : ' SUSHI TO GO ');
  stil(' width="1" height="1" em="false" reverse="false"');
  if (test) {
    t.push('<feed unit="16"/>');
    text('Der Küchendrucker ist verbunden.');
    text('Neue Sushi-Bestellungen kommen ab jetzt hier raus.');
    if (bestellung?.bestelltUm) text(druckText(bestellung.bestelltUm));
    t.push('<feed line="3"/>');
    t.push('<cut type="feed"/>');
    return `<epos-print xmlns="${NS}">${t.join('')}</epos-print>`;
  }
  const b = bestellung || {};
  t.push('<feed unit="16"/>');
  stil(' width="3" height="3" em="true"');
  text(`Nr. ${druckText(b.nr ?? '')}`);
  t.push('<feed unit="16"/>');
  stil(' width="1" height="1" em="false"');
  text('ABHOLUNG');
  stil(' width="2" height="2" em="true"');
  text(druckText(`${tagText(b.datum)} ${b.zeit || ''} Uhr`));
  stil(' width="1" height="1" em="false"');
  t.push('<feed unit="16"/>');
  stil(' width="1" height="2" em="true"');
  for (const z of umbrechen(druckText(b.name || ''), SPALTEN)) text(z);
  stil(' width="1" height="1" em="false"');
  if (b.telefon) text(druckText(`Tel. ${b.telefon}`));
  t.push('<feed unit="24"/>');
  stil(' align="left"');
  stil(' width="2" height="2" em="true"');
  for (const p of b.posten || []) {
    const vorne = `${Math.max(1, Math.floor(Number(p.anzahl) || 1))} x `;
    for (const z of umbrechen(vorne + druckText(p.name), SPALTEN / 2, vorne.length)) text(z);
  }
  stil(' width="1" height="1" em="false"');
  const notiz = druckText(b.kommentar || '');
  if (notiz) {
    t.push('<feed unit="16"/>');
    stil(' width="1" height="2" em="true"');
    for (const z of umbrechen(`Notiz: ${notiz}`, SPALTEN, 7)) text(z);
    stil(' width="1" height="1" em="false"');
  }
  t.push('<feed unit="24"/>');
  stil(' align="center"');
  text('Alles in To-go-Verpackung anrichten');
  text(druckText(`online bezahlt ${euro(b.summeCent)}`));
  if (b.bestelltUm) text(druckText(`bestellt ${b.bestelltUm}`));
  t.push('<feed line="3"/>');
  t.push('<cut type="feed"/>');
  return `<epos-print xmlns="${NS}">${t.join('')}</epos-print>`;
}

/** Antwort des Druckers (ePOS response) → { ok, code, status } */
export function antwortLesen(text) {
  const m = String(text || '').match(/<response\b([^>]*)\/?>/i);
  if (!m) return { ok: false, code: 'keine-antwort', status: 0 };
  const attr = (n) => (m[1].match(new RegExp(`\\b${n}="([^"]*)"`, 'i')) || [])[1] || '';
  return { ok: attr('success') === 'true', code: attr('code'), status: Number(attr('status')) || 0 };
}

export const FEHLER = {
  EPTR_COVER_OPEN: 'Deckel vom Drucker ist offen',
  EPTR_REC_EMPTY: 'Papier ist alle, neue Rolle einlegen',
  EPTR_CUTTER: 'Abschneider hängt',
  EPTR_MECHANICAL: 'Druckerfehler, aus- und wieder einschalten',
  EPTR_AUTOMATICAL: 'Druckerfehler, Deckel auf und zu',
  EPTR_UNRECOVERABLE: 'schwerer Druckerfehler, aus- und wieder einschalten',
  EX_TIMEOUT: 'Drucker antwortet nicht rechtzeitig',
  SchemaError: 'Bon-Inhalt fehlerhaft',
};
