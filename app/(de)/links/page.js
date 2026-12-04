// Bio-Link des Instagram-Kontos @neo_bar_restaurant im Dezember 2026 (Auftrag 04.12.2026, Paket für circa zwei):
// www.neo-heidelberg.de/links bündelt die Ziele, auf die die Beiträge mit „Link in der Bio“ zeigen.
// Die Sushi-Knöpfe verschwinden nach ihrem Bestellschluss von selbst, Silvester nach dem 31.12. (Europe/Berlin):
// serverseitig beim Erzeugen (revalidate alle 5 Minuten) und zusätzlich im Browser (Skript unten), falls eine
// ältere Fassung im Zwischenspeicher liegt. Danach bleiben Tisch reservieren und Gutschein.
// Nicht in Navigation oder Sitemap verlinkt, noindex.
import { SILVESTER_BUCHEN } from '../../silvester';

export const revalidate = 300;

export const metadata = {
  title: 'NEO Bar & Restaurant Heidelberg · Links',
  description: 'Tisch reservieren, Silvester buchen, Sushi-Box bestellen und Gutschein verschenken im NEO Heidelberg.',
  robots: { index: false, follow: true },
  alternates: { canonical: 'https://www.neo-heidelberg.de/links' },
};

const UTM = 'utm_source=instagram&utm_medium=bio';
const mit = (url, kampagne) => `${url}${url.includes('?') ? '&' : '?'}${UTM}${kampagne ? `&utm_campaign=${kampagne}` : ''}`;

// bis = letzter Zeitpunkt, an dem der Knopf noch steht (Europe/Berlin, Dezember = MEZ +01:00)
const KNOEPFE = [
  { id: 'tisch', text: 'Tisch reservieren', href: mit('https://reservation.gastronaut.ai/neo-heidelberg') },
  {
    id: 'silvester', text: 'Silvester buchen', hinweis: 'Paris meets San Sebastián, 31.12. ab 18 Uhr. Im Kalender den 31.12. wählen',
    href: mit(SILVESTER_BUCHEN, 'silvester2026'), bis: '2027-01-01T00:00:00+01:00',
  },
  {
    id: 'sushi-heiligabend', text: 'Sushi-Box für Heiligabend', hinweis: 'Bestellen bis 23.12., 20 Uhr. Abholung am 24.12. von 12 bis 13 Uhr',
    href: mit('https://reservation.gastronaut.ai/neo-heidelberg?date=2026-12-24&occassion=silvester-zum-mitnehmen&guests=2', 'sushibox2026'),
    bis: '2026-12-23T20:00:00+01:00',
  },
  {
    id: 'sushi-silvester', text: 'Sushi-Box für Silvester', hinweis: 'Bestellen bis 30.12., 20 Uhr. Abholung am 31.12. von 14 bis 16 Uhr',
    href: mit('https://reservation.gastronaut.ai/neo-heidelberg?date=2026-12-31&occassion=silvester-zum-mitnehmen&guests=2', 'sushibox2026'),
    bis: '2026-12-30T20:00:00+01:00',
  },
  {
    id: 'gutschein', text: 'Gutschein verschenken', hinweis: 'In jeder Höhe, kommt sofort per Mail',
    href: mit('https://www.gastroguide.de/api-v1/widget/voucher/?id=MjM2NjE4&mode=widgetLayer&font=TGF0bw==&mainColor=AAC8DA&value=0&darkMode=0'),
  },
];

const AUSBLENDEN = `(function(){var j=Date.now();var l=document.querySelectorAll('[data-bis]');for(var i=0;i<l.length;i++){if(j>=Date.parse(l[i].getAttribute('data-bis')))l[i].remove();}})();`;

export default function LinksSeite() {
  const jetzt = Date.now();
  const sichtbar = KNOEPFE.filter((k) => !k.bis || jetzt < Date.parse(k.bis));
  return (
    <main className="links-seite">
      <div className="links-inner">
        <a href="/" className="links-logo" aria-label="Zur Startseite des NEO">
          <img src="/img/neo-logo-weiss.png" alt="NEO Bar & Restaurant" width="112" height="112" />
        </a>
        <p className="links-ort">Bar &amp; Restaurant, Zollhofgarten 2, Heidelberg</p>
        <ul className="links-liste">
          {sichtbar.map((k, i) => (
            <li key={k.id} data-bis={k.bis || undefined}>
              <a href={k.href} target="_blank" rel="noopener" className={`links-knopf${i === 0 ? ' links-knopf-erst' : ''}`} data-link={k.id}>
                <span className="links-text">{k.text}</span>
                <span className="links-pfeil" aria-hidden="true">→</span>
              </a>
              {k.hinweis ? <p className="links-hinweis">{k.hinweis}</p> : null}
            </li>
          ))}
        </ul>
        <a href="/" className="links-web">neo-heidelberg.de</a>
      </div>
      <script dangerouslySetInnerHTML={{ __html: AUSBLENDEN }} />
    </main>
  );
}
