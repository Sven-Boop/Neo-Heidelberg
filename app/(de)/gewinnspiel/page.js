export const metadata = {
  title: 'Teilnahmebedingungen Gewinnspiel — NEO Bar & Restaurant Heidelberg',
  description: 'Teilnahmebedingungen für das Gewinnspiel des NEO Bar & Restaurant Heidelberg.',
  robots: { index: false },
  alternates: { canonical: 'https://www.neo-heidelberg.de/gewinnspiel' },
  // Vorschau beim Teilen: eigene Adresse und Titel statt der Startseite aus dem Layout (Gegenprüfung Website-Check 18.12.2026)
  openGraph: {
    type: 'website',
    locale: 'de_DE',
    siteName: 'NEO Bar & Restaurant',
    url: 'https://www.neo-heidelberg.de/gewinnspiel',
    title: 'Teilnahmebedingungen Gewinnspiel — NEO Bar & Restaurant Heidelberg',
    description: 'Teilnahmebedingungen für das Gewinnspiel des NEO Bar & Restaurant Heidelberg.',
    images: [{ url: 'https://www.neo-heidelberg.de/img/og-neo.jpg', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', title: 'Teilnahmebedingungen Gewinnspiel — NEO Bar & Restaurant Heidelberg' },
};

// Ein Gewinnspiel Sushi-Box auf Instagram, Dezember 2026 (Sven 05.12.2026: „dann mach gewinnspiel bis 17.12“):
// Post 12.12. (bis 07.12. geplant 13.12.), Schluss 17.12. 23:59, Auslosung 18.12., je eine Box für Heiligabend und für Silvester. Ab 18.
// Ergänzt 15.12.2026 (Sven ca. 18.50: „1 ja jeweils pro Anlass … Herzenbox“, „ihr könnt auch kaufen … wenn ihr kauft und zufällig gezogen
// werdet, müsst ihr natürlich nicht den Kaufpreis zahlen“, „Video, ja … Abkürzung von den Namen“): Herzens-Boxen, Erstattung, Auslosung als Video.
export default function GewinnspielPage() {
  return (
    <main className="legal-page">
      <div className="legal-inner">
        <a href="/" className="legal-back">← Zurück zur Startseite</a>
        <div className="eyebrow">Teilnahmebedingungen</div>
        <h1>Gewinnspiel</h1>
        <p>Sushi &amp; Sashimi Boxen für Heiligabend und für Silvester, Instagram @neo_bar_restaurant, Dezember 2026</p>

        <h2>Veranstalter</h2>
        <p>
          NEO – Gastronomie GmbH<br />
          Zollhofgarten 2<br />
          69115 Heidelberg<br />
          E-Mail: <a href="mailto:info@neo-heidelberg.de">info@neo-heidelberg.de</a><br />
          Telefon: <a href="tel:+4962217239099">06221 7239099</a>
        </p>

        <h2>Zeitraum</h2>
        <p>
          Der Gewinnspiel-Beitrag ist am 13.12.2026 erschienen. Teilnahme bis Donnerstag, 17.12.2026, um
          23:59 Uhr, Auslosung am Freitag, 18.12.2026. Kommentare, die nach dem Teilnahmeschluss eingehen, nehmen nicht teil.
        </p>

        <h2>So nehmt ihr teil</h2>
        <p>
          Kommentiert den Gewinnspiel-Beitrag auf unserem Instagram-Konto @neo_bar_restaurant und
          schreibt, für welchen Tag ihr die Box möchtet, Heiligabend oder Silvester, und warum. Eine
          Person zu markieren ist freiwillig. Jede Person nimmt einmal teil, weitere Kommentare
          erhöhen die Chance nicht. Wer keinen Tag oder beide nennt, nimmt an beiden Auslosungen
          teil. Die Teilnahme ist kostenlos und hängt nicht von einer Bestellung ab.
        </p>

        <h2>Wer teilnehmen darf</h2>
        <p>
          Teilnehmen dürfen alle Personen ab 18 Jahren. Wir können Teilnehmende ausschließen, die
          gegen diese Bedingungen verstoßen, das Gewinnspiel manipulieren oder beleidigende oder
          rechtswidrige Kommentare schreiben.
        </p>

        <h2>Gewinn</h2>
        <p>
          Wir verlosen zwei Gewinne, je eine Sushi &amp; Sashimi Box für 2 Personen: eine für
          Heiligabend, abzuholen nur am 24.12.2026 von 12 bis 13 Uhr, und eine für Silvester,
          abzuholen nur am 31.12.2026 von 14 bis 16 Uhr. Jede Person kann höchstens eine Box gewinnen.
          Abgeholt wird im NEO, Zollhofgarten 2, 69115 Heidelberg, zur genannten Zeit. Bei der Abholung zeigt ihr unsere
          Gewinn-Nachricht auf Instagram vor, abholen kann auch eine andere Person mit dieser Nachricht. Eine Lieferung, eine
          Barauszahlung oder ein Tausch sind nicht möglich, außer der Erstattung einer schon bezahlten Bestellung (siehe unten).
          Wird eine Box nicht zur genannten Zeit abgeholt, verfällt der Gewinn.
        </p>

        <h2>Herzens-Boxen</h2>
        <p>
          Zusätzlich verschenken wir zwei Herzens-Boxen, je eine Sushi &amp; Sashimi Box für 2 Personen für Heiligabend und für
          Silvester, an die Kommentare, die uns am meisten berühren. Die Herzens-Boxen werden nicht verlost: Das NEO-Team wählt
          sie nach dem Teilnahmeschluss unter den gültigen Teilnahmen aus, die diesen Tag nennen. Wer ausgelost wird, bekommt
          keine zweite Box. Abholung, Benachrichtigung und alles Übrige wie bei den verlosten Boxen.
        </p>

        <h2>Schon bestellt?</h2>
        <p>
          Mitmachen und Bestellen schließen sich nicht aus. Wer eine Box gewinnt, verlost oder als Herzens-Box, und für denselben
          Tag schon eine Sushi &amp; Sashimi Box bei uns bestellt und bezahlt hat, bekommt den Preis einer Box zurück, auf dem
          Zahlungsweg der Bestellung. Die bestellte Box ist dann der Gewinn. Schreibt uns dafür nach der Gewinn-Nachricht auf
          Instagram den Namen, auf den die Bestellung läuft.
        </p>

        <h2>Auslosung und Benachrichtigung</h2>
        <p>
          Am 18.12.2026 losen wir für jeden Tag unter den gültigen Teilnahmen, die diesen Tag nennen,
          per Zufall eine Gewinnerin oder einen Gewinner aus. Wer keinen Tag oder beide nennt, nimmt
          an beiden Auslosungen teil. Die Auslosung zeigen wir als Video auf Instagram. Die Gewinner benachrichtigen wir per Instagram-Nachricht vom
          Konto @neo_bar_restaurant. Eine Antwort ist nicht nötig, die Box liegt zur Abholzeit
          bereit. Wir fragen nie nach Bank-,
          Karten- oder Zugangsdaten und schicken keine Links, auf denen ihr Daten eingeben sollt.
        </p>

        <h2>Datenschutz</h2>
        <p>
          Für das Gewinnspiel verarbeiten wir euren Instagram-Namen und euren Kommentar. Wir nutzen die Daten nur, um das
          Gewinnspiel durchzuführen und die Gewinne zu übergeben, geben sie nicht an Dritte weiter
          und löschen sie spätestens am 31.01.2027. Im Video der Auslosung zeigen wir Kommentare nur mit gekürztem
          Instagram-Namen. Den vollen Namen einer Gewinnerin oder eines Gewinners veröffentlichen wir nur, wenn sie oder er zustimmt.
          Eure Rechte auf Auskunft, Berichtigung, Löschung und Widerspruch und alles Weitere steht in
          unserer <a href="/datenschutz">Datenschutzerklärung</a>.
        </p>

        <h2>Instagram</h2>
        <p>
          Das Gewinnspiel steht in keiner Verbindung zu Instagram oder Meta und wird von Instagram
          weder gesponsert, unterstützt noch organisiert. Ansprechpartner ist allein der
          Veranstalter.
        </p>

        <h2>Sonstiges</h2>
        <p>
          Wir können das Gewinnspiel aus wichtigem Grund vorzeitig beenden oder ändern, etwa bei
          technischen Problemen oder wenn eine ordnungsgemäße Durchführung nicht mehr möglich ist.
          Der Rechtsweg ist ausgeschlossen. Es gilt deutsches Recht.
        </p>

        <p>Stand: 15.12.2026 (ergänzt um Herzens-Boxen, Erstattung bei Bestellung und Auslosung als Video)</p>

        <div className="legal-fuss">
          <a href="https://bliss-group.de" target="_blank" rel="noopener" className="bliss-haus">Ein Haus der BLISS&nbsp;Group</a>
        </div>
      </div>
    </main>
  );
}
