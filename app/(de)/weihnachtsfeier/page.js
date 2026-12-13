import { anlassHtml, anlassMetadata, anlassLd } from '../../anlassSeiten';
import SiteScripts from '../../SiteScripts';
import { zeitweiche } from '../../zeitweiche';

// Stündlich neu erzeugen: zeitweise Teile (Menü- und Fußpunkt Silvester, Gans, Feiertage) verschwinden nach ihrem Tag
// ohne neuen Deploy (app/zeitweiche.js); im Browser blendet das Skript im <head> sie zusätzlich aus.
export const revalidate = 3600;

export const metadata = anlassMetadata('weihnachtsfeier');

const html = anlassHtml('weihnachtsfeier');
const ld = anlassLd('weihnachtsfeier');

export default function Seite() {
  return (
    <>
      {ld.map((json, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      ))}
      <div id="app-root" dangerouslySetInnerHTML={{ __html: zeitweiche(html) }} />
      <SiteScripts />
    </>
  );
}
