import { holeKarte } from '../../sushi/gastronaut';
import { SCHLIESSTAGE } from '../../zeitweiche';
import SushiShop from './SushiShop';

// NEO Sushi to go: eigener Shop, Bestellung und Bezahlung laufen über Gastronaut (app/sushi/gastronaut.js).
// Karte jede Minute frisch von Gastronaut, damit „aus“ oder neue Preise sofort sichtbar sind.
export const revalidate = 60;

const URL = 'https://www.neo-heidelberg.de/sushi';
const TITEL = 'Sushi to go — NEO Heidelberg';
const TEXT = 'Rolls, Crispy Futomaki, Maki und Sashimi aus der NEO-Küche zum Mitnehmen. Online bestellen und bezahlen, im NEO am Zollhofgarten abholen.';

export const metadata = {
  title: TITEL,
  description: TEXT,
  alternates: { canonical: URL },
  openGraph: {
    type: 'website', locale: 'de_DE', siteName: 'NEO Bar & Restaurant', url: URL, title: TITEL, description: TEXT,
    images: [{ url: 'https://www.neo-heidelberg.de/menu/sushi2go.webp', width: 1600, height: 1067 }],
  },
  twitter: { card: 'summary_large_image', title: TITEL, description: TEXT, images: ['https://www.neo-heidelberg.de/menu/sushi2go.webp'] },
};

export default async function Seite() {
  const karte = await holeKarte();
  return <SushiShop karte={karte} schliesstage={SCHLIESSTAGE} />;
}
