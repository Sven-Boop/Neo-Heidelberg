import { menuHtmlEn } from '../../seitenTeile';
import SiteScripts from '../../SiteScripts';

// Englische Online-Karte — Ziel des QR-Codes auf der gedruckten Winterkarte (neo-heidelberg.de/menu).
// Sven 29.10.2026: Gäste sollen die Online-Karte mit Fotos sehen und die Sprache umschalten können.
// Deshalb Kopf (mit DE → /speisekarte), Speisekarte und Fuß wie die übrigen Seiten (app/seitenTeile.js).
// Deutsch eingestellte Handys schickt next.config.mjs von /menu direkt auf /speisekarte.
const URL = 'https://www.neo-heidelberg.de/menu';
const TITLE = 'Menu (English) — NEO Bar & Restaurant Heidelberg';
const TEXT =
  'The NEO winter menu 2026/27 in English. Dry-aged steaks, Californian sushi, signature rolls, bowls and desserts — Zollhofgarten 2, Heidelberg.';

export const metadata = {
  title: TITLE,
  description: TEXT,
  alternates: {
    canonical: URL,
    languages: { 'de-DE': 'https://www.neo-heidelberg.de/speisekarte', en: URL },
  },
  // Vorschau beim Teilen (QR-Code, WhatsApp): eigene Adresse und Titel statt der Startseite aus dem EN-Layout
  twitter: { card: 'summary_large_image', title: TITLE, description: TEXT, images: ['https://www.neo-heidelberg.de/img/og-neo.jpg'] },
  openGraph: { type: 'website', locale: 'en_GB', siteName: 'NEO Bar & Restaurant', url: URL, title: TITLE, description: TEXT, images: [{ url: 'https://www.neo-heidelberg.de/img/og-neo.jpg', width: 1200, height: 630 }] },
};

export default function MenuEnglishPage() {
  return (
    <>
      <div id="app-root" dangerouslySetInnerHTML={{ __html: menuHtmlEn }} />
      <SiteScripts />
    </>
  );
}
