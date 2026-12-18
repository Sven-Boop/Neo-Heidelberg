// Mails des Sushi-Shops über Resend (Absender wie Formular und Kontrolle: neo@bliss-group.de).
// Empfänger sind fest, damit das Mail-Tor (/api/sushi/melden) nicht an beliebige Adressen schreiben kann.
export const AN_TEAM = ['info@neo-heidelberg.de', 'sven@bliss-group.de'];

export async function sushiMail({ betreff, text, antwortAn }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error('RESEND_API_KEY fehlt');
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'NEO Sushi to go <neo@bliss-group.de>',
      to: AN_TEAM,
      ...(antwortAn ? { reply_to: antwortAn } : {}),
      subject: String(betreff || 'Sushi to go').slice(0, 200),
      text: String(text || '').slice(0, 20000),
    }),
    cache: 'no-store',
  });
  if (!r.ok) throw new Error('Resend ' + r.status + ' ' + (await r.text().catch(() => '')).slice(0, 200));
  return r.json();
}
