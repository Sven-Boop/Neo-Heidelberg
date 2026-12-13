import { silvesterHtml } from '../../seitenTeile';
import { silvesterMetadata, silvesterLd, KARTEN_SKRIPT } from '../../silvester';
import SiteScripts from '../../SiteScripts';
import { zeitweiche } from '../../zeitweiche';

// Stündlich neu erzeugen: zeitweise Teile (Menü- und Fußpunkt Silvester, Gans, Feiertage) verschwinden nach ihrem Tag
// ohne neuen Deploy (app/zeitweiche.js); im Browser blendet das Skript im <head> sie zusätzlich aus.
export const revalidate = 3600;

// Silvester 2026 „Paris meets San Sebastián“ (Entwurf 06.11.2026, Inhalt in app/silvester.js)
export const metadata = silvesterMetadata('de');

const ld = silvesterLd('de');

export default function Seite() {
  return (
    <>
      {ld.map((json, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      ))}
      <div id="app-root" dangerouslySetInnerHTML={{ __html: zeitweiche(silvesterHtml) }} />
      <script dangerouslySetInnerHTML={{ __html: KARTEN_SKRIPT }} />
      <SiteScripts />
    </>
  );
}
