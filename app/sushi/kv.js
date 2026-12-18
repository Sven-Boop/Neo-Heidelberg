// Speicher für die Sushi-Druckwarteschlange: dieselbe Supabase-Tabelle kv wie die anderen BLISS-Apps,
// eigene Schlüssel mit Präfix „neo-sushi:“. Nur serverseitig (Service-Role), ohne Zusatzpaket über PostgREST.
// Schreiben mit optimistischem Sperren über updated_at (wie bliss-weihnachtsmarkt/lib/store.js).
const PREFIX = 'neo-sushi:';

// Lokal ohne Supabase (nur Entwicklung und Tests): Datei .data/neo-sushi-<key>.json statt Datenbank.
const LOKAL = !process.env.SUPABASE_URL && process.env.NODE_ENV !== 'production';
const lokalDatei = async (key) => {
  const path = await import('node:path');
  return path.join(process.cwd(), '.data', `neo-sushi-${key}.json`);
};

const basis = () => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Supabase fehlt (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)');
  return { url: url.replace(/\/$/, '') + '/rest/v1/kv', kopf: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' } };
};

let letzteMarke = 0;
const neueMarke = () => { letzteMarke = Math.max(Date.now(), letzteMarke + 1); return new Date(letzteMarke).toISOString(); };

async function lesen(key) {
  if (LOKAL) {
    const fs = await import('node:fs/promises');
    try { const j = JSON.parse(await fs.readFile(await lokalDatei(key), 'utf8')); return { data: j.data, marke: j.marke }; } catch { return { data: null, marke: null }; }
  }
  const { url, kopf } = basis();
  const r = await fetch(`${url}?key=eq.${encodeURIComponent(PREFIX + key)}&select=data,updated_at`, { headers: kopf, cache: 'no-store' });
  if (!r.ok) throw new Error(`kv lesen ${r.status}`);
  const zeilen = await r.json();
  return zeilen[0] ? { data: zeilen[0].data, marke: zeilen[0].updated_at } : { data: null, marke: null };
}

export async function kvGet(key, fallback) {
  const { data } = await lesen(key);
  return data ?? fallback;
}

/** Lesen, ändern, nur schreiben, wenn in der Zwischenzeit niemand geschrieben hat (sonst neu versuchen). */
export async function kvPatch(key, fallback, aendern, versuche = 5) {
  if (LOKAL) {
    const fs = await import('node:fs/promises');
    const { data } = await lesen(key);
    const neu = aendern(data ?? fallback);
    const datei = await lokalDatei(key);
    await fs.mkdir((await import('node:path')).dirname(datei), { recursive: true });
    await fs.writeFile(datei, JSON.stringify({ data: neu, marke: neueMarke() }));
    return neu;
  }
  const { url, kopf } = basis();
  for (let i = 0; i < versuche; i++) {
    const { data, marke } = await lesen(key);
    const neu = aendern(data ?? fallback);
    const stempel = neueMarke();
    let r;
    if (!marke) {
      r = await fetch(url, { method: 'POST', headers: { ...kopf, Prefer: 'return=minimal' }, body: JSON.stringify({ key: PREFIX + key, data: neu, updated_at: stempel }), cache: 'no-store' });
      if (r.ok) return neu;
      if (r.status === 409) continue; // gleichzeitig angelegt
    } else {
      r = await fetch(`${url}?key=eq.${encodeURIComponent(PREFIX + key)}&updated_at=eq.${encodeURIComponent(marke)}`, {
        method: 'PATCH', headers: { ...kopf, Prefer: 'return=representation' }, body: JSON.stringify({ data: neu, updated_at: stempel }), cache: 'no-store',
      });
      if (r.ok && (await r.json()).length) return neu;
      if (r.ok) continue; // in der Zwischenzeit geändert
    }
    throw new Error(`kv schreiben ${r.status}`);
  }
  throw new Error('kv: zu viele gleichzeitige Änderungen');
}
