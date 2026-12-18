// Abholzeiten für NEO Sushi to go (Browser und Server rechnen gleich).
// Grundlage: Gastronaut-Schichten (Wochentage, von/bis), Vorlaufzeit der Küche und die Schließtage
// der Website (app/zeitweiche.js SONDERTAGE mit zu: true, z. B. geschlossene Gesellschaft).

const TAKT = 15; // Minuten zwischen zwei Abholzeiten
export const BESTELLSCHLUSS = '17:00'; // für heute nur bis 17 Uhr bestellen (Sven 18.12.2026), danach ab morgen
export const VORLAUF = 60; // mindestens eine Stunde zwischen Bestellung und Abholung
const WOCHENTAG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

const minuten = (hhmm) => {
  const [h, m] = String(hhmm || '0:0').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};
const hhmm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

// Datum und Uhrzeit in Berlin, unabhängig von der Zeitzone des Rechners
export function berlinJetzt(jetzt = new Date()) {
  const teile = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(jetzt).map((p) => [p.type, p.value]),
  );
  return { datum: `${teile.year}-${teile.month}-${teile.day}`, min: Number(teile.hour) * 60 + Number(teile.minute) };
}

function plusTage(datum, n) {
  const d = new Date(datum + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function tagLabel(datum, heute) {
  if (datum === heute) return 'Heute';
  if (datum === plusTage(heute, 1)) return 'Morgen';
  const d = new Date(datum + 'T12:00:00Z');
  return `${WOCHENTAG[d.getUTCDay()]}, ${d.getUTCDate()}.${d.getUTCMonth() + 1}.`;
}

// Liste der nächsten Abholtage mit ihren Zeiten
export function abholTage({ schichten, schliesstage = [], warteMin = 30, jetzt = new Date(), tage = 8 }) {
  const { datum: heute, min: jetztMin } = berlinJetzt(jetzt);
  const liste = [];
  for (let i = 0; i < tage; i++) {
    const datum = plusTage(heute, i);
    if (schliesstage.includes(datum)) continue;
    if (i === 0 && jetztMin >= minuten(BESTELLSCHLUSS)) continue;
    const wtag = new Date(datum + 'T12:00:00Z').getUTCDay();
    const zeiten = new Set();
    for (const s of schichten || []) {
      if (!s.tage.includes(wtag)) continue;
      let ab = minuten(s.von) + TAKT;
      if (i === 0) ab = Math.max(ab, Math.ceil((jetztMin + Math.max(VORLAUF, warteMin)) / TAKT) * TAKT);
      for (let m = ab; m <= minuten(s.bis); m += TAKT) zeiten.add(hhmm(m));
    }
    if (zeiten.size) liste.push({ datum, label: tagLabel(datum, heute), zeiten: [...zeiten].sort() });
  }
  return liste;
}
