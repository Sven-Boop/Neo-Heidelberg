import { bodyHtml } from './bodyHtmlEn';
import SiteScripts from '../../SiteScripts';
import SetLang from '../../SetLang';
import { structuredDataEn } from '../../structuredData';
import { mitHaeuserLeiste } from '../../haeuser';
import { mitKarte, mitSharingTeaser } from '../../winterkarte/render';
import { mitSilvesterTeaser } from '../../silvester';
import { stoererHtml, STOERER_SKRIPT } from '../../stoerer';
import { mitFilm } from '../../film';
import { mitFeiertagen, zeitweiche } from '../../zeitweiche';

// Stündlich neu erzeugen: der Störer (app/stoerer.js) zeigt Silvester bis 31.12.2026, auf Deutsch bis 24.12. mit Gutschein
// und verschwindet danach ohne neuen Deploy. Ebenso die zeitweisen Teile aus app/zeitweiche.js (Silvester-Hinweis,
// Menü- und Fußpunkt New Year’s Eve, Feiertage) und die Sondertage in den strukturierten Daten.
export const revalidate = 3600;

// Fuß mit Häuser-Leiste über der Copyright-Zeile (app/haeuser.js), Winterkarte aus app/winterkarte
// Silvester-Hinweis an <!--SILVESTER-TEASER--> (app/silvester.js, Entwurf 06.11.2026)
// Link „Watch the film“ im BLISS-Abschnitt und im Fuß (app/film.js)
// Zeile „Holidays“ im Kontaktteil an <!--FEIERTAGE--> (app/zeitweiche.js)
const html = mitFeiertagen(mitFilm(mitKarte(mitSilvesterTeaser(mitSharingTeaser(mitHaeuserLeiste(bodyHtml, 'en'), 'en'), 'en'), 'en'), 'en'), 'en');

export const metadata = {
  title: 'NEO Heidelberg · Dry-Aged Steaks, Sushi & Bar at Main Station',
  description:
    "Bar & restaurant in Heidelberg's Bahnstadt by the main station: dry-aged steaks from our humidor, hand-rolled sushi, bar and garden. Parties up to 199 guests.",
  alternates: {
    canonical: 'https://www.neo-heidelberg.de/en',
    languages: {
      'de-DE': 'https://www.neo-heidelberg.de/',
      'en': 'https://www.neo-heidelberg.de/en',
      'x-default': 'https://www.neo-heidelberg.de/',
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_GB',
    siteName: 'NEO Bar & Restaurant',
    url: 'https://www.neo-heidelberg.de/en',
    title: 'NEO Heidelberg · Dry-Aged Steaks, Sushi & Bar at Main Station',
    description: "Bar & restaurant in Heidelberg's Bahnstadt by the main station: dry-aged steaks from our humidor, hand-rolled sushi, bar and garden. Parties up to 199 guests.",
    images: [{ url: 'https://www.neo-heidelberg.de/img/og-neo.jpg', width: 1200, height: 630 }],
  },
};

export default function HomeEN() {
  // Störer mittig über dem Startbild, nur auf der Startseite (app/stoerer.js); leer nach dem 31.12.2026
  const stoerer = stoererHtml('en');
  return (
    <>
      <SetLang lang="en" />
      {structuredDataEn().map((json, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      ))}
      <div id="app-root" dangerouslySetInnerHTML={{ __html: zeitweiche(html) }} />
      {stoerer && <div dangerouslySetInnerHTML={{ __html: stoerer }} />}
      {stoerer && <script dangerouslySetInnerHTML={{ __html: STOERER_SKRIPT }} />}
      <SiteScripts />
    </>
  );
}
