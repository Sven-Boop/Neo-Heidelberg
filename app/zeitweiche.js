// Zeitweichen der NEO-Website (Website-Check 13.12.2026): Angebote mit Ablaufdatum und Sondertage an EINER Stelle.
// Alle Tage gelten nach Europe/Berlin und stehen als JJJJ-MM-TT; „bis“ ist der letzte Tag, an dem etwas noch zu sehen ist.
//
// So wirkt eine Weiche (Muster wie der Störer in app/stoerer.js):
// 1. Server: Seiten mit zeitweisen Teilen werden stündlich neu erzeugt (revalidate) und schneiden Abgelaufenes
//    zwischen <!--zw:schluessel--> und <!--/zw:schluessel--> aus dem HTML (zeitweiche()).
// 2. Browser: ZEITWEICHE_SKRIPT läuft im <head> vor dem ersten Bild (app/Grundgeruest.js), setzt die abgelaufenen Schlüssel als
//    data-zw-aus an <html>, und ZEITWEICHE_STIL blendet [data-zw="schluessel"] dann aus, falls die Seite noch aus der Stunde
//    davor stammt. So steht nach Mitternacht nichts Abgelaufenes da und nichts blitzt auf.
// Der Störer (Phasen Gutschein, Silvester, Dry Aged & Bone) hat eigene Daten in app/stoerer.js (PHASEN).

// ===== Angebote mit Ablaufdatum =====
export const ANGEBOTE = {
  // Menü „Die Gans“ (11. November bis 27. Dezember 2026): Startseite und Feierseiten, Menü aus app/menuvorschlaege.json (id gans)
  gans: { bis: '2026-12-27' },
  // Silvester-Hinweis auf / und /en, Menü- und Fußpunkt „Silvester“ bzw. „New Year’s Eve“; /silvester und /en/new-years-eve bleiben erreichbar
  silvester: { bis: '2026-12-31' },
};

// ===== Saisonbilder =====
export const SAISON = {
  // Weihnachtsfotos (Shooting „NEO X-MAS Dezember 2026“, Selina Gargiullo; Sven 17.12.2026: „auch teilweise auf der Homepage
  // für die Weihnachtsstimmung“): auf / und /en sechs vorn in „Ein Abend im NEO“ (die letzten sechs bisherigen rücken solange in
  // die Lightbox, Regel am Ende von app/globals.css) und drei vorn in „Das Neo in Bildern“. Ab 7.1.2027 sind sie weg und die
  // bisherigen stehen wieder vorn. Bilder in public/img/weihnachten, Lightbox-Einträge GAL_IMGS 65–73 in app/inlineScripts.js
  // (3. Feld = dieser Schlüssel, Weiterblättern überspringt sie nach Ablauf).
  weihnachtsbilder: { bis: '2027-01-06' },
  // Häuser-Kachel „l'ab Wiesloch, Loft & Studio, neu 2026“ (DE/EN, bodyHtml): die Zeile „Loft & Studio, neu 2026“ gilt nur bis
  // Jahresende. Ab 1.1.2027 fällt sie ganz weg, denn „Loft & Studio“ steht schon als Überzeile in der Kachel (sonst doppelt)
  // (Website-Check 18.12.2026, Gegenprüfung)
  'lab-neu': { bis: '2026-12-31' },
};

// ===== Sondertage laut Gastronaut =====
// Quelle: Firestore restaurants/neo-heidelberg/reservationDates und das öffentliche Buchungs-Widget (freie Zeiten je Tag),
// gelesen am 13.12.2026 für 13.12.2026 bis 31.01.2027. Wie in 0b084d2: Ein Tag, an dem Gastronaut „Restaurant ist geschlossen“
// meldet (geschlossene Gesellschaft), ist ein Schließtag. Zeiten: von = erster Einlass laut Gastronaut-Schicht,
// bis = Ende (01:00 heißt nach Mitternacht). An normalen Tagen mit unveränderter Schicht gelten die üblichen Zeiten.
// Speist die Statuszeile im Kopf (app/inlineScripts.js), die strukturierten Daten (app/structuredData.js) und die Zeile „Feiertage“.
export const SONDERTAGE = [
  { tag: '2026-12-17', zu: true }, // geschlossene Gesellschaft
  { tag: '2026-12-18', zu: true }, // geschlossene Gesellschaft
  { tag: '2026-12-24', zu: true }, // Heiligabend: Restaurant in allen Schichten gesperrt, nur Abholung der Sushi-Boxen
  { tag: '2026-12-25', von: '17:30', bis: '01:00' }, // 1. Weihnachtstag: normale Freitagsschicht
  { tag: '2026-12-26', von: '17:30', bis: '01:00' }, // 2. Weihnachtstag: normale Samstagsschicht
  { tag: '2026-12-31', von: '18:00', bis: '01:00' }, // Silvester: nur die Silvester-Schicht 18:00 bis 01:00
  { tag: '2027-01-01', von: '17:30', bis: '01:00' }, // Neujahr: normale Freitagsschicht
  { tag: '2027-01-08', zu: true }, // geschlossene Gesellschaft
  { tag: '2027-01-12', zu: true }, // geschlossene Gesellschaft
  { tag: '2027-01-16', zu: true }, // geschlossene Gesellschaft
  { tag: '2027-01-19', zu: true }, // geschlossene Gesellschaft
  { tag: '2027-01-27', zu: true }, // geschlossene Gesellschaft
];

// Zeile „Feiertage“ im Kontaktteil von / und /en (Markierung <!--FEIERTAGE--> in bodyHtml). Jeder Teil verschwindet nach seinem Tag,
// die ganze Zeile nach dem letzten. Reihenfolge nach Datum, damit das Komma am Ende eines Teils nie allein stehen bleibt.
const FEIERTAGE = {
  de: {
    titel: 'Feiertage:',
    teile: [
      ['2026-12-24', '24.12. geschlossen'],
      ['2026-12-25', '25.12. ab 17:30'],
      ['2026-12-26', '26.12. ab 17:30'],
      ['2026-12-31', '31.12. Silvestermenü ab 18:00'],
      ['2027-01-01', '1.1. ab 17:30'],
    ],
  },
  en: {
    titel: 'Holidays:',
    teile: [
      ['2026-12-24', '24 Dec closed'],
      ['2026-12-25', '25 Dec from 17:30'],
      ['2026-12-26', '26 Dec from 17:30'],
      ['2026-12-31', '31 Dec New Year’s Eve menu from 18:00'],
      ['2027-01-01', '1 Jan from 17:30'],
    ],
  },
};
const FEIERTAGE_BIS = FEIERTAGE.de.teile[FEIERTAGE.de.teile.length - 1][0];

// Feiertage als Klartext für llms.txt (app/llms.txt/route.js): nur Teile, deren Tag noch nicht vorbei ist
export function feiertageText(lang = 'de', tag = berlinTag()) {
  const f = FEIERTAGE[lang] || FEIERTAGE.de;
  return f.teile.filter(([t]) => t >= tag).map(([, text]) => text);
}

// Alle Weichen: Schlüssel → letzter sichtbarer Tag
export const WEICHEN = {
  ...Object.fromEntries(Object.entries(ANGEBOTE).map(([k, v]) => [k, v.bis])),
  ...Object.fromEntries(Object.entries(SAISON).map(([k, v]) => [k, v.bis])),
  feiertage: FEIERTAGE_BIS,
  ...Object.fromEntries(FEIERTAGE.de.teile.map(([tag], i) => [`feiertag-${i + 1}`, tag])),
};

// Kalendertag in Europe/Berlin als JJJJ-MM-TT (sv-SE liefert genau dieses Format)
export function berlinTag(jetzt = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(jetzt);
}

// Ein zeitweises Stück HTML: Markierung für den Server, data-zw am ersten Element für den Browser
export function zeitweise(schluessel, html) {
  if (!WEICHEN[schluessel]) return html;
  const mitAttr = html.replace(/^(\s*<[a-zA-Z][\w-]*)/, `$1 data-zw="${schluessel}"`);
  if (mitAttr === html) throw new Error('zeitweiche: Stück beginnt nicht mit einem Element: ' + schluessel);
  return `<!--zw:${schluessel}-->${mitAttr}<!--/zw:${schluessel}-->`;
}

// Server: Abgelaufenes aus dem HTML schneiden (Tag in Europe/Berlin)
export function zeitweiche(html, tag = berlinTag()) {
  return html.replace(/<!--zw:([\w-]+)-->([\s\S]*?)<!--\/zw:\1-->/g, (ganz, schluessel, innen) =>
    WEICHEN[schluessel] && tag > WEICHEN[schluessel] ? '' : `<!--zw:${schluessel}-->${zeitweiche(innen, tag)}<!--/zw:${schluessel}-->`,
  );
}

// Browser: Das Skript läuft im <head>, bevor der Inhalt gezeichnet wird, und schreibt die abgelaufenen Schlüssel an <html>
// (data-zw-aus, wie die Klasse .js aus dem Lazy-Skript; React lässt das Attribut stehen). Die Regel dazu steht als <style> im Server-HTML.
export const ZEITWEICHE_STIL =
  Object.keys(WEICHEN).map((k) => `html[data-zw-aus~="${k}"] [data-zw="${k}"]`).join(',') + '{display:none!important}';
export const ZEITWEICHE_SKRIPT = `(function(){try{var w=${JSON.stringify(WEICHEN)},t,s=[],k;
try{t=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}catch(e){t=new Date().toISOString().slice(0,10)}
for(k in w)if(t>w[k])s.push(k);
if(s.length)document.documentElement.setAttribute('data-zw-aus',s.join(' '))}catch(e){}})();`;

// Zeile „Feiertage“ an der Markierung <!--FEIERTAGE--> (Startbild und Kontaktteil der Startseite DE und EN)
export function mitFeiertagen(html, lang) {
  const marke = '<!--FEIERTAGE-->';
  if (!html.includes(marke)) throw new Error('zeitweiche: Markierung nicht gefunden: ' + marke);
  const f = FEIERTAGE[lang] || FEIERTAGE.de;
  const letzter = f.teile.length - 1;
  const zeile =
    zeitweise('feiertage', `<span class="feiertage"><br>${f.titel}</span>`) +
    f.teile.map(([, text], i) => ' ' + zeitweise(`feiertag-${i + 1}`, `<span class="nb">${text}${i < letzter ? ',' : ''}</span>`)).join('');
  // Seit 18.12.2026 (Website-Check) steht die Markierung auch im Startbild unter den Öffnungszeiten, darum jede Stelle ersetzen
  return html.split(marke).join(zeile);
}

// ===== Für Statuszeile und strukturierte Daten =====
const minuten = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
// Schließtage für NEO_CLOSED_DAYS in der Statuszeile
export const SCHLIESSTAGE = SONDERTAGE.filter((s) => s.zu).map((s) => s.tag);
// Abweichende bzw. bestätigte Zeiten je Tag in Minuten ab 0 Uhr; Ende nach Mitternacht über 1440 (01:00 → 1500)
export const SONDERZEITEN = Object.fromEntries(
  SONDERTAGE.filter((s) => !s.zu).map((s) => {
    const von = minuten(s.von);
    let bis = minuten(s.bis);
    if (bis <= von) bis += 1440;
    return [s.tag, [von, bis]];
  }),
);

// schema.org specialOpeningHoursSpecification ab heute (geschlossen = opens und closes 00:00)
export function sonderOeffnungszeiten(tag = berlinTag()) {
  return SONDERTAGE.filter((s) => s.tag >= tag).map((s) => ({
    '@type': 'OpeningHoursSpecification',
    validFrom: s.tag,
    validThrough: s.tag,
    opens: s.zu ? '00:00' : s.von,
    closes: s.zu ? '00:00' : s.bis,
  }));
}
