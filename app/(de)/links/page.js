// Bio-Link des Instagram-Kontos @neo_bar_restaurant im Dezember 2026 (Auftrag 04.12.2026, Paket für circa zwei):
// www.neo-heidelberg.de/links bündelt die Ziele, auf die die Beiträge mit „Link in der Bio“ zeigen.
// Die Sushi-Knöpfe verschwinden nach ihrem Bestellschluss, Silvester nach dem 31.12. (Zeiten mit fester
// Zeitzone +01:00 = Europe/Berlin im Dezember). Die Seite wird bei jedem Aufruf frisch erzeugt (force-dynamic)
// und im Browser nach dem Laden noch einmal gefiltert (Knoepfe.js). Bis 31.12. ist „Silvester buchen“ der
// Hauptknopf, danach „Tisch reservieren“. Nicht in Navigation oder Sitemap verlinkt, noindex.
import { SILVESTER_BUCHEN } from '../../silvester';
import Knoepfe from './Knoepfe';
import { sichtbarAm } from './zeit';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'NEO Bar & Restaurant Heidelberg · Links',
  description: 'Silvester buchen, Tisch reservieren, Gutschein verschenken, Sushi & Sashimi Box bestellen, Firmenfeier und Hochzeit anfragen im NEO Heidelberg.',
  robots: { index: false, follow: true },
  alternates: { canonical: 'https://www.neo-heidelberg.de/links' },
  // Vorschau beim Teilen (Instagram-Bio, WhatsApp): eigene Adresse und Titel statt der Startseite aus dem Layout (Website-Check 18.12.2026)
  openGraph: {
    type: 'website',
    locale: 'de_DE',
    siteName: 'NEO Bar & Restaurant',
    url: 'https://www.neo-heidelberg.de/links',
    title: 'NEO Bar & Restaurant Heidelberg · Links',
    description: 'Silvester buchen, Tisch reservieren, Gutschein verschenken, Sushi & Sashimi Box bestellen, Firmenfeier und Hochzeit anfragen im NEO Heidelberg.',
    images: [{ url: 'https://www.neo-heidelberg.de/img/og-neo.jpg', width: 1200, height: 630 }],
  },
};

const UTM = 'utm_source=instagram&utm_medium=bio';
const mit = (url, kampagne) => `${url}${url.includes('?') ? '&' : '?'}${UTM}${kampagne ? `&utm_campaign=${kampagne}` : ''}`;

// ab/bis = von wann bis wann der Eintrag steht (bis = erster Zeitpunkt ohne ihn). „\u00a0“ hält Zeitangaben zusammen.
const NB = '\u00a0'; // geschütztes Leerzeichen
// Reihenfolge seit 08.12.2026 (Schlussprüfung Dezember-Paket): Der Gutschein steht bis Heiligabend auf Platz 2
// (Weihnachtsgeschäft), danach wieder am Ende. Neu „Firmenfeier anfragen“ und „Hochzeit 2027 anfragen“, weil die
// Beiträge vom 16.12. und 25.12. mit „Link in der Bio“ darauf zeigen. „Silvester buchen“ öffnet den 31.12. direkt.
const GUTSCHEIN = {
  text: 'Gutschein verschenken', hinweis: 'In jeder Höhe, kommt sofort per Mail',
  href: mit('https://www.gastroguide.de/api-v1/widget/voucher/?id=MjM2NjE4&mode=widgetLayer&font=TGF0bw==&mainColor=AAC8DA&value=0&darkMode=0'),
};
const NACH_HEILIGABEND = '2026-12-25T00:00:00+01:00';
const KNOEPFE = [
  {
    id: 'silvester', text: 'Silvester buchen', hinweis: `Paris meets San Sebastián, 31.12. ab${NB}18${NB}Uhr, Menü um${NB}19${NB}Uhr`,
    href: mit(SILVESTER_BUCHEN, 'silvester2026'), bis: '2027-01-01T00:00:00+01:00',
  },
  { id: 'gutschein-oben', ...GUTSCHEIN, bis: NACH_HEILIGABEND },
  { id: 'tisch', text: 'Tisch reservieren', href: mit('https://reservation.gastronaut.ai/neo-heidelberg') },
  {
    id: 'sushi-heiligabend', text: 'Sushi & Sashimi Box für Heiligabend', hinweis: `Bestellen bis 23.12., 20${NB}Uhr. Abholung am 24.12. von 12${NB}bis${NB}13${NB}Uhr`,
    href: mit('https://reservation.gastronaut.ai/neo-heidelberg?date=2026-12-24&occassion=silvester-zum-mitnehmen&guests=2', 'sushibox2026'),
    bis: '2026-12-23T20:00:00+01:00',
  },
  {
    id: 'sushi-silvester', text: 'Sushi & Sashimi Box für Silvester', hinweis: `Bestellen bis 30.12., 20${NB}Uhr. Abholung am 31.12. von 14${NB}bis${NB}16${NB}Uhr`,
    href: mit('https://reservation.gastronaut.ai/neo-heidelberg?date=2026-12-31&occassion=silvester-zum-mitnehmen&guests=2', 'sushibox2026'),
    bis: '2026-12-30T20:00:00+01:00',
  },
  { id: 'firmenfeier', text: 'Firmenfeier anfragen', hinweis: 'Bis 199 Gäste, auch nur die Bar exklusiv', href: mit('https://www.neo-heidelberg.de/firmenfeier', 'feiern') },
  { id: 'hochzeit', text: 'Hochzeit 2027 anfragen', hinweis: 'Noch wenige Termine frei', href: mit('https://hochzeit.bliss-group.de/neo', 'hochzeit2027') },
  { id: 'gutschein', ...GUTSCHEIN, ab: NACH_HEILIGABEND },
];

// Kleiner Textlink, solange das Gewinnspiel läuft: vom Post am Sa 12.12. (seit der Umplanung, vorher 13.12.) bis zur Auslosung am 18.12. (Sven 05.12.2026)
const GEWINNSPIEL = { text: 'Teilnahmebedingungen Gewinnspiel', href: '/gewinnspiel', ab: '2026-12-12T00:00:00+01:00', bis: '2026-12-19T00:00:00+01:00' };

// Nur für lokale Tests mit vorgestellter Uhr (z. B. LINKS_TEST_JETZT=2026-12-24T09:00:00+01:00), live nie gesetzt
const serverJetzt = () => (process.env.LINKS_TEST_JETZT ? Date.parse(process.env.LINKS_TEST_JETZT) : Date.now());

export default function LinksSeite() {
  const jetzt = serverJetzt();
  const knoepfe = KNOEPFE.filter((k) => sichtbarAm(k, jetzt));
  return (
    <main className="links-seite">
      <div className="links-inner">
        <a href="/" className="links-logo" aria-label="Zur Startseite des NEO">
          <img src="/img/neo-logo-weiss.png" alt="NEO Bar & Restaurant" width="112" height="112" />
        </a>
        <p className="links-ort">Bar &amp; Restaurant, Zollhofgarten 2, Heidelberg</p>
        <Knoepfe knoepfe={knoepfe} gewinnspiel={GEWINNSPIEL} start={jetzt} />
        <a href="/" className="links-web">neo-heidelberg.de</a>
        <div className="links-fuss">
          <a href="https://bliss-group.de" target="_blank" rel="noopener" className="bliss-haus">Ein Haus der BLISS&nbsp;Group</a>
        </div>
      </div>
    </main>
  );
}
