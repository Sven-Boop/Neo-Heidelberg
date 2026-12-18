// llms.txt als Route statt statischer Datei (Website-Check 18.12.2026): Feiertage, Schließtage und Silvester kommen aus
// app/zeitweiche.js und verschwinden nach ihrem Tag von selbst (Tag nach Europe/Berlin, stündlich neu erzeugt).
import { ANGEBOTE, SONDERTAGE, berlinTag, feiertageText } from '../zeitweiche';

export const revalidate = 3600;

const datum = (tag) => {
  const [j, m, t] = tag.split('-').map(Number);
  return `${t}.${m}.${j}`;
};

export function llmsText(tag = berlinTag()) {
  const feiertage = feiertageText('de', tag);
  // Schließtage außerhalb der Feiertagszeile (geschlossene Gesellschaften), nur künftige
  const feiertagsTage = new Set(['2026-12-24']);
  const zu = SONDERTAGE.filter((s) => s.zu && s.tag >= tag && !feiertagsTage.has(s.tag)).map((s) => datum(s.tag));
  const silvester = tag <= ANGEBOTE.silvester.bis;

  const z = [];
  z.push('# NEO Bar & Restaurant Heidelberg', '');
  z.push('> Bar und Restaurant in der Heidelberger Bahnstadt, seit 2016: Dry-Aged-Steaks aus dem eigenen Humidor, handgerolltes kalifornisches Sushi, Bar mit Terrasse und Garten. Eventlocation für Firmenfeiern, Weihnachtsfeiern, Hochzeiten und private Feiern bis 199 Gäste. Ein Haus der BLISS Group.', '');
  z.push('## Eckdaten', '');
  z.push('- Name: NEO Bar & Restaurant (kurz: NEO)');
  z.push('- Betreiber: NEO – Gastronomie GmbH, ein Haus der BLISS Group (https://www.bliss-group.de)');
  z.push('- Adresse: Zollhofgarten 2, 69115 Heidelberg (Bahnstadt, im ehemaligen Güterbahnhof)');
  z.push('- Telefon: +49 (0) 6221 7239099');
  z.push('- E-Mail: info@neo-heidelberg.de');
  z.push('- Öffnungszeiten: Montag bis Donnerstag 17:30–24:00, Freitag und Samstag 17:30–01:00, Sonntag 16:00–23:00');
  if (feiertage.length) z.push(`- Feiertage: ${feiertage.join(', ')}`);
  if (zu.length) z.push(`- Geschlossen wegen geschlossener Gesellschaft: ${zu.join(', ')}`);
  z.push('- Küchenzeiten: Freitag und Samstag bis 23:00, Sonntag bis 21:00');
  z.push('- Reservierung: https://reservation.gastronaut.ai/neo-heidelberg', '');
  z.push('## Angebot', '');
  z.push('- Dry Aged & Bone: vier Rassen (Black Angus, Wagyu, Rubia Gallega, Chianina), drei bis vier Wochen trocken am Knochen gereift, je 100 g ab 11,00 € (Kotelett Black Angus) bis 22,00 € (Porterhouse Wagyu)');
  z.push('- Kalifornisches Sushi, handgerollt auf Bestellung; vegetarische und vegane Gerichte');
  z.push('- Signature Sharing Menu für zwei: vier Gänge, 125 € pro Person');
  z.push('- Bar mit hausgemachten Infusionen, Signatures, Weinkarte und Spirituosen; exklusiv buchbar auf Anfrage');
  z.push('- Sushi to go zum Abholen (online bestellen und bezahlen): https://www.neo-heidelberg.de/sushi');
  z.push('- Family Day: sonntags ab 16 Uhr, Kinderbetreuung auf Anfrage (Partner Grinsebacke)');
  z.push('- Gutscheine per E-Mail in jeder Höhe');
  z.push('- Hunde sind willkommen', '');
  z.push('## Events und Feiern', '');
  z.push('- Bis 199 Gäste, innen und außen: Restaurant, Bar, Terrasse und Garten, auch das ganze Haus exklusiv');
  z.push('- Feste Wintermenüs 2026/27 ab 65 € pro Person');
  z.push('- Hochzeit: freie Trauung im Garten (Mai bis September), Hochzeitsmenü mit drei Gängen ab 52 € pro Person');
  if (silvester) z.push('- Silvester 2026 (Donnerstag, 31. Dezember): „Paris meets San Sebastián“, zwei Snacks und fünf Gänge, 179 € pro Person ohne Getränke');
  z.push('- Anfragen: info@neo-heidelberg.de oder +49 (0) 6221 7239099', '');
  z.push('## Wichtigste Seiten', '');
  z.push('- Startseite: https://www.neo-heidelberg.de/');
  z.push('- Speisekarte mit Preisen: https://www.neo-heidelberg.de/speisekarte');
  z.push('- Menu (English): https://www.neo-heidelberg.de/menu');
  z.push('- Eventlocation: https://www.neo-heidelberg.de/eventlocation-heidelberg');
  z.push('- Firmenfeier: https://www.neo-heidelberg.de/firmenfeier');
  z.push('- Weihnachtsfeier: https://www.neo-heidelberg.de/weihnachtsfeier');
  z.push('- Hochzeit: https://www.neo-heidelberg.de/hochzeit');
  if (silvester) z.push('- Silvester: https://www.neo-heidelberg.de/silvester');
  z.push('- Menü-Baukasten: https://www.neo-heidelberg.de/menue-baukasten');
  z.push('- English: https://www.neo-heidelberg.de/en');
  z.push('- Impressum: https://www.neo-heidelberg.de/impressum', '');
  z.push(`Stand: ${datum(tag)}`);
  return z.join('\n') + '\n';
}

export function GET() {
  return new Response(llmsText(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=600' },
  });
}
