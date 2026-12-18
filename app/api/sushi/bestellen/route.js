export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * NEO Sushi to go: Bestellung prüfen und an Gastronaut übergeben.
 * Antwort { ok: true, url } -> der Browser geht zur Mollie-Zahlung. Gastronaut legt die Bestellung an,
 * die Küche sieht sie nach der Zahlung wie bisher im Gastronaut-Dashboard.
 * Geprüft wird hier alles noch einmal mit frischen Daten: Gerichte, Preise kommen nur von Gastronaut,
 * Abholzeit muss frei sein (Schicht, Vorlauf, Schließtage der Website und Gastronauts eigene Prüfung).
 */
import { holeKarteFrisch, bestellbar, zahlungAnlegen } from '../../../sushi/gastronaut';
import { abholTage } from '../../../sushi/zeiten';
import { SCHLIESSTAGE } from '../../../zeitweiche';
import { sushiMail } from '../../../sushi/mail';

const fehler = (text, status = 400) => Response.json({ ok: false, fehler: text }, { status });
const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req) {
  let b;
  try {
    b = await req.json();
  } catch {
    return fehler('Die Bestellung kam nicht richtig an. Bitte noch einmal versuchen.');
  }
  if (b?._honey) return Response.json({ ok: true, url: '/sushi' }); // Bot

  const s = (v, max) => String(v ?? '').trim().slice(0, max);
  const name = s(b.name, 80), email = s(b.email, 120), telefon = s(b.telefon, 40), anmerkung = s(b.anmerkung, 400);
  const datum = s(b.datum, 10), zeit = s(b.zeit, 5);
  if (name.length < 2) return fehler('Bitte deinen Namen eintragen.');
  if (!MAIL.test(email)) return fehler('Bitte eine gültige E-Mail-Adresse eintragen.');
  if (telefon.replace(/\D/g, '').length < 6) return fehler('Bitte eine Telefonnummer eintragen, falls die Küche Fragen hat.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datum) || !/^\d{2}:\d{2}$/.test(zeit)) return fehler('Bitte eine Abholzeit wählen.');

  const roh = Array.isArray(b.warenkorb) ? b.warenkorb.slice(0, 40) : [];
  const warenkorb = roh
    .map((w) => ({ id: s(w?.id, 40), anzahl: Math.floor(Number(w?.anzahl)) }))
    .filter((w) => w.id && w.anzahl > 0);
  if (!warenkorb.length) return fehler('Dein Warenkorb ist leer.');
  if (warenkorb.some((w) => w.anzahl > 20)) return fehler('Für mehr als 20 Stück eines Gerichts ruf uns bitte an: 06221 7239099.');

  let karte;
  try {
    karte = await holeKarteFrisch();
  } catch {
    return fehler('Unsere Bestellannahme ist gerade nicht erreichbar. Bitte in ein paar Minuten noch einmal versuchen.', 502);
  }
  if (karte.notfallZu) return fehler('Die Sushi-Küche nimmt gerade keine Bestellungen an.');
  const gerichte = new Map(karte.rubriken.flatMap((r) => r.gerichte).map((g) => [g.id, g]));
  const fehlt = warenkorb.filter((w) => !gerichte.has(w.id));
  if (fehlt.length) return fehler('Ein Gericht in deinem Warenkorb gibt es gerade nicht mehr. Bitte die Seite neu laden.', 409);

  const tage = abholTage({ schichten: karte.schichten, schliesstage: SCHLIESSTAGE, warteMin: karte.warteMin });
  const tag = tage.find((t) => t.datum === datum);
  if (!tag || !tag.zeiten.includes(zeit)) return fehler('Diese Abholzeit ist nicht mehr frei. Bitte eine andere wählen.', 409);

  const frei = await bestellbar(datum, zeit);
  if (!warenkorb.every((w) => frei.has(w.id))) return fehler('Zu dieser Zeit ist die Küche nicht besetzt. Bitte eine andere Abholzeit wählen.', 409);

  try {
    const { url, id } = await zahlungAnlegen({ warenkorb, datum, zeit, name, email, telefon, anmerkung });
    const summe = warenkorb.reduce((x, w) => x + gerichte.get(w.id).preis * w.anzahl, 0);
    console.log('Sushi-Bestellung angelegt', datum, zeit, summe.toFixed(2));
    return Response.json({ ok: true, url, id });
  } catch (e) {
    console.error('Sushi-Bestellung fehlgeschlagen', e);
    // Gast wollte bestellen, Gastronaut hat die Zahlung nicht angelegt: Team sofort per Mail, damit jemand zurückruft
    const zeilen = warenkorb.map((w) => `${w.anzahl} × ${gerichte.get(w.id)?.name || w.id}`).join('\n');
    await sushiMail({
      betreff: `ALARM Sushi to go: Bestellung von ${name} kam nicht durch`,
      text: `Ein Gast wollte über neo-heidelberg.de/sushi bestellen, Gastronaut hat die Zahlung aber nicht angelegt.\nBitte zurückrufen und die Bestellung telefonisch aufnehmen.\n\nName: ${name}\nTelefon: ${telefon}\nE-Mail: ${email}\nAbholung: ${datum} ${zeit} Uhr\n\n${zeilen}\n${anmerkung ? '\nAnmerkung: ' + anmerkung + '\n' : ''}\nFehler: ${String(e?.message || e).slice(0, 300)}`,
      antwortAn: email,
    }).catch((m) => console.error('Alarm-Mail fehlgeschlagen', m));
    return fehler('Die Zahlung konnte nicht gestartet werden. Bitte noch einmal versuchen oder anrufen: 06221 7239099.', 502);
  }
}
