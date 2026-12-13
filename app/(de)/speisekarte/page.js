import { speisekarteHtml } from '../../seitenTeile';
import { brotkrumenLd } from '../../anlassSeiten';
import SiteScripts from '../../SiteScripts';
import { KAPITEL_NAMEN } from '../../winterkarte/render';
import { zeitweiche } from '../../zeitweiche';

// Stündlich neu erzeugen: zeitweise Teile (Menü- und Fußpunkt Silvester, Gans, Feiertage) verschwinden nach ihrem Tag
// ohne neuen Deploy (app/zeitweiche.js); im Browser blendet das Skript im <head> sie zusätzlich aus.
export const revalidate = 3600;

const URL = 'https://www.neo-heidelberg.de/speisekarte';
const TITEL = 'Speisekarte — NEO Bar & Restaurant Heidelberg';
const TEXT =
  'Die Winterkarte 2026/27 des NEO in der Bahnstadt: Dry-Aged aus dem Humidor, Filets, Californisches Sushi, Rolls, Bowl und Desserts — mit Preisen.';

export const metadata = {
  title: TITEL,
  description: TEXT,
  alternates: {
    canonical: URL,
    languages: { 'de-DE': URL, en: 'https://www.neo-heidelberg.de/menu' },
  },
  twitter: { card: 'summary_large_image', title: TITEL, description: TEXT, images: ['https://www.neo-heidelberg.de/img/og-neo.jpg'] },
  openGraph: { type: 'website', locale: 'de_DE', siteName: 'NEO Bar & Restaurant', url: URL, title: TITEL, description: TEXT, images: [{ url: 'https://www.neo-heidelberg.de/img/og-neo.jpg', width: 1200, height: 630 }] },
};

// Eigenes JSON-LD der Speisekarte: die Karte mit ihren Kapiteln (wie die Überschriften der Seite), Brotkrumen
const KAPITEL = KAPITEL_NAMEN.de;
const ld = [
  {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    '@id': `${URL}#karte`,
    name: 'Speisekarte NEO Bar & Restaurant Heidelberg · Winter 2026/27',
    url: URL,
    inLanguage: 'de',
    hasMenuSection: KAPITEL.map((name) => ({ '@type': 'MenuSection', name })),
  },
  brotkrumenLd('Speisekarte', '/speisekarte'),
].map((o) => JSON.stringify(o));

export default function Speisekarte() {
  return (
    <>
      {ld.map((json, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      ))}
      <div id="app-root" dangerouslySetInnerHTML={{ __html: zeitweiche(speisekarteHtml) }} />
      <SiteScripts />
    </>
  );
}
