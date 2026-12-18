// NEO Sushi to go: Anbindung an den Gastronaut-Abholshop (nur Server).
// Gastronaut bleibt Kasse und Küche: Karte, Abholzeiten und Bezahlung laufen über dieselben offenen
// Schnittstellen, die der Gastronaut-Shop selbst nutzt (ghostkitchen-heidelberg.de). Die Karte pflegt
// neo-sushi-shop/werkzeug/gastronaut-karte.mjs aus der Winterkarte der Website (Stand 18.12.2026).
// Wichtig: Gastronaut rechnet die Summe mit „price“, die Zeilen mit „takeAwayPrice“ — beide sind gleich gesetzt.

const RID = 'neo-heidelberg';
const API = `https://api.gastronaut.ai/v03/takeAway/${RID}`;

export const ALLERGEN_NAMEN = {
  1: 'Gluten', 2: 'Krebstiere', 3: 'Ei', 4: 'Fisch', 5: 'Erdnuss', 6: 'Soja', 7: 'Milch',
  8: 'Schalenfrüchte', 9: 'Sellerie', 10: 'Senf', 11: 'Sesam', 12: 'Sulfite', 13: 'Lupinen', 14: 'Weichtiere',
};

const text = (html) =>
  String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

const zahl = (v) => {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};

// Rohdaten von Gastronaut -> Karte für den Shop
export function aufbereiten(j) {
  const subs = (j.subCategories || [])
    .filter((s) => s.active !== false)
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  const meals = (j.meals || []).filter((m) => m.active !== false && m.showOnTakeAway !== false);
  const rubriken = subs
    .map((s) => ({
      id: s.id,
      titel: s.translations?.de?.title || s.shortName || '',
      bild: typeof s.image === 'string' && s.image.startsWith('http') ? s.image : null,
      gerichte: meals
        .filter((m) => m.subCategory === s.id)
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
        .map((m) => ({
          id: m.id,
          name: m.translations?.de?.title || m.shortName || '',
          beschr: text(m.translations?.de?.description).replace(/^Preis pro Person,?\s*/, ''),
          proPerson: /^Preis pro Person/.test(text(m.translations?.de?.description)),
          preis: zahl(m.takeAwayPrice) ?? zahl(m.price) ?? 0,
          bild: typeof m.image === 'string' && m.image.startsWith('http') ? m.image : null,
          allergene: (m.allergens || []).map((a) => ALLERGEN_NAMEN[a]).filter(Boolean),
          veggie: !!(m.vegetarian || m.veggie),
          vegan: !!m.vegan,
        })),
    }))
    .filter((r) => r.gerichte.length);
  const schichten = (j.restaurant?.shifts || j.todaysOpeningHours || [])
    .filter((s) => (s.deliveryMethods || ['pickup']).includes('pickup'))
    .map((s) => ({ tage: s.wDays || [], von: s.start, bis: s.close }));
  const [h, mi] = String(j.restaurant?.currentWaitingTimes?.pickup || '00:30').split(':').map(Number);
  return {
    rubriken,
    schichten,
    warteMin: (h || 0) * 60 + (mi || 0),
    notfallZu: !!j.emergencyClose,
  };
}

export async function holeKarte() {
  try {
    const r = await fetch(API, { next: { revalidate: 60, tags: ['sushi'] } });
    if (!r.ok) throw new Error('Gastronaut ' + r.status);
    return aufbereiten(await r.json());
  } catch (e) {
    console.error('Sushi-Karte nicht geladen', e);
    return null;
  }
}

// Frische Karte ohne Zwischenspeicher (für die Bestellung)
export async function holeKarteFrisch() {
  const r = await fetch(API, { cache: 'no-store' });
  if (!r.ok) throw new Error('Gastronaut ' + r.status);
  return aufbereiten(await r.json());
}

// Ist die Küche zu diesem Abholzeitpunkt offen? Liefert die IDs der bestellbaren Gerichte.
export async function bestellbar(datum, zeit) {
  const r = await fetch(`${API}/takeAwayAvailability/${datum}/${zeit}`, { cache: 'no-store' });
  if (!r.ok) return new Set();
  const j = await r.json();
  return new Set((j.meals || []).filter((m) => m.active !== false).map((m) => m.id));
}

// Bestellung bei Gastronaut anlegen -> Mollie-Zahlungslink
export async function zahlungAnlegen({ warenkorb, datum, zeit, name, email, telefon, anmerkung }) {
  const zeitpunkt = `${datum}T${zeit}`;
  const body = {
    name, email, phone: telefon, comment: anmerkung || '',
    paymentMethod: 'mollie', paymentProvider: 'mollie', orderMethod: 'pickup', deliveryMethod: 'pickup',
    cart: warenkorb.map((w) => ({ id: w.id, amount: w.anzahl })),
    orderTime: zeitpunkt, deliveryTime: zeitpunkt,
    allergens: [], preferences: [], customer: {}, deliveryPrice: 0, version: 'v02',
  };
  const r = await fetch(`${API}/createPayment`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://www.neo-heidelberg.de' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  const t = await r.text();
  let j = null;
  try { j = JSON.parse(t); } catch {}
  if (!r.ok || !j?.paymentUrl) throw new Error('createPayment ' + r.status + ' ' + t.slice(0, 200));
  return { url: j.paymentUrl, id: j.payableItemId };
}

// Stand einer Zahlung (für die Dankeseite): { status, betrag, produkte:[{titel, anzahl, preis}] } oder null.
// Gastronaut liefert hier keine persönlichen Daten, nur Betrag, Gerichte und Status.
export async function zahlungsStand(id) {
  if (!/^[A-Za-z0-9]{10,40}$/.test(String(id || ''))) return null;
  try {
    const r = await fetch(`https://api.gastronaut.ai/v02/payableItems/${RID}/${id}`, { headers: { 'X-Origin': 'take-away' }, cache: 'no-store' });
    if (!r.ok) return null;
    const j = await r.json();
    const st = String(j.status || '').toLowerCase();
    const status = /succe|paid|complete|success|captured|authori/.test(st) ? 'bezahlt' : /fail|cancel|expire|abort/.test(st) ? 'abgebrochen' : 'offen';
    return {
      status, roh: st,
      betrag: (j.amount || 0) / 100,
      produkte: (j.products || []).map((p) => ({ titel: p.title?.de || p.title?.en || '', anzahl: Number(p.amount) || 1, preis: (p.price || 0) / 100 })),
    };
  } catch {
    return null;
  }
}
