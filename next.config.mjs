/** @type {import('next').NextConfig} */
// Menü-Baukasten (eigenes Vercel-Projekt neo-baukasten, basePath /menue-baukasten) als Unterseite
// www.neo-heidelberg.de/menue-baukasten (Sven 20.10.2026). Live: Produktion des Baukastens; Vorschauen: seine Winter-Vorschau.
const BAUKASTEN =
  process.env.VERCEL_ENV === 'production'
    ? 'https://neo-baukasten.vercel.app'
    : 'https://neo-baukasten-git-winter-sven-boops-projects.vercel.app';

const nextConfig = {
  // Fotos der Sushi-to-go-Karte liegen bei Gastronaut (Firebase Storage), /sushi
  images: { remotePatterns: [{ protocol: 'https', hostname: 'firebasestorage.googleapis.com', pathname: '/v0/b/schillingroofbarhd.appspot.com/o/**' }] },
  async rewrites() {
    return [
      { source: '/menue-baukasten', destination: `${BAUKASTEN}/menue-baukasten` },
      { source: '/menue-baukasten/:pfad*', destination: `${BAUKASTEN}/menue-baukasten/:pfad*` },
    ];
  },
  async redirects() {
    return [
      // Doppelte Adresse: die vercel.app-Adresse des Projekts auf die Hauptdomain
      // (neo-heidelberg-xgr1.vercel.app ist ein eigenes, altes Projekt und bleibt unberührt)
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'neo-heidelberg.vercel.app' }],
        destination: 'https://www.neo-heidelberg.de/:path*',
        permanent: true,
      },
      // Alte Abholseite (Gastronaut über ghostkitchen-heidelberg.de) -> eigener Shop (Sven 18.12.2026).
      // Greift, sobald die Domain bei SiteGround auf Vercel zeigt und im Projekt eingetragen ist.
      ...['ghostkitchen-heidelberg.de', 'www.ghostkitchen-heidelberg.de'].map((host) => ({
        source: '/:path*',
        has: [{ type: 'host', value: host }],
        destination: 'https://www.neo-heidelberg.de/sushi',
        permanent: false,
      })),
      // QR-Code der gedruckten Winterkarte zeigt auf /menu (englische Online-Karte). Handys mit
      // Deutsch als erster Sprache landen gleich auf der deutschen Online-Karte (Sven 29.10.2026).
      // Der Wert gilt für den ganzen Kopf (^…$), „en-GB,en;q=0.9,de;q=0.8“ bleibt also englisch.
      // Der Link in der Instagram-Bio von neo_bar_restaurant lautet „/%23eventanfrage“ (ein kodiertes #)
      // und lief ins Leere (404). Im Dezember verweisen die Beiträge auf den „Link in der Bio“:
      // darum führt diese Adresse auf die Link-Seite mit den Knöpfen (09.12.2026).
      { source: '/%23:anker', destination: '/links', permanent: false },
      {
        source: '/menu',
        has: [{ type: 'header', key: 'accept-language', value: 'de.*' }],
        destination: '/speisekarte',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
