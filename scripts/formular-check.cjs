// Täglicher Kontroll-Lauf für neo-heidelberg.de (GitHub Actions, Playwright).
// Prüft: Startseite lädt, Anfrageformular ist klickbar und sendet wirklich (Kontroll-Anfrage mit
// _kontrolle=1 → /api/anfrage → Resend → Resend-Testadresse statt Postfach), Hochzeits- und EN-Formular
// sind da, der Reservieren-Knopf ist mobil sichtbar, die API-Route antwortet, Sushi to go (/sushi) bestellt bis zur Kasse.
// Schlägt etwas fehl → Exit 1 → GitHub schickt „All jobs have failed" an Sven.
// Zusätzlich: Bericht per Mail an sven@bliss-group.de über /api/kontrolle (Ausweis = GitHub-OIDC-Token).
//
// Lokal: SITE_URL=https://…vercel.app PW_CHANNEL=chrome node scripts/formular-check.cjs
let pw;
try { pw = require('playwright'); } catch { pw = require('playwright-core'); }
const { chromium } = pw;

const BASIS = (process.env.SITE_URL || 'https://neo-heidelberg.de').replace(/\/+$/, '');
const HEUTE = new Date().toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin' });
const fehler = [];
const protokoll = [];
const log = (...a) => { const z = new Date().toISOString().slice(11, 19) + ' ' + a.join(' '); protokoll.push(z); console.log(z); };
const pruefe = (ok, text) => { log(ok ? '✓' : '✗', text); if (!ok) fehler.push(text); };

// Alarm an Sven: über die Website (Resend-Key liegt dort), Ausweis = GitHub-OIDC-Token — kein Secret im Repo.
async function alarm(betreff, text) {
  try {
    const url = process.env.ACTIONS_ID_TOKEN_REQUEST_URL, tok = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
    if (!url || !tok) { console.log('kein OIDC-Token (läuft nicht in Actions) — Alarm nur im Log'); return; }
    const { value } = await fetch(`${url}&audience=neo-heidelberg-kontrolle`, { headers: { Authorization: `bearer ${tok}` } }).then((r) => r.json());
    const r = await fetch(`${BASIS}/api/kontrolle`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: value, betreff, text }) });
    console.log('Alarm-Mail:', r.status, await r.text().catch(() => ''));
  } catch (e) { console.log('Alarm-Mail fehlgeschlagen:', e.message); }
}

// Störer (seit 09.11.2026, nur / und /en): erscheint ca. 1 s nach der Cookie-Wahl mittig über der Seite.
// Gäste schließen ihn per ×; der Lauf macht das auch und prüft dabei, dass das × wirklich schließt.
// Seit 15.12.2026 gilt das Wegdrücken je Phase (app/stoerer.js, PHASEN): Deutsch bis 24.12. Gutschein, Englisch Silvester.
// Darum auf jeder Startseite einzeln schließen, sonst liegt der Störer auf /en über dem Formular.
async function stoererZu(page, wo) {
  const stoe = page.locator('#neo-stoerer');
  if (!(await stoe.count())) return;
  await stoe.waitFor({ state: 'visible', timeout: 4000 }).catch(() => {});
  if (!(await stoe.isVisible())) return;
  await page.click('#neo-stoerer .stoe-zu');
  await page.waitForTimeout(700);
  pruefe(!(await stoe.isVisible()), `${wo}Störer lässt sich per × schließen`);
}

// Liegt an der Stelle des Elements wirklich das Element (oder eine unsichtbare Schicht darüber)?
async function trifft(page, selector) {
  const loc = page.locator(selector).first();
  if (!(await loc.count())) return false;
  await loc.scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return !!hit && (hit === el || el.contains(hit));
  }, selector);
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}),
    args: ['--use-mock-keychain'],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const jsFehler = [];
  page.on('pageerror', (e) => jsFehler.push(e.message));

  // 1) Startseite: erreichbar, Formular da, klickbar, Tippen kommt an
  // 'load' statt 'networkidle': das Hero-Video streamt nach dem Laden weiter, „Netz ruhig“ käme evtl. nie
  const r = await page.goto(BASIS + '/', { waitUntil: 'load', timeout: 60000 });
  pruefe(r && r.ok(), `Startseite lädt (HTTP ${r && r.status()})`);
  await page.waitForTimeout(2500);
  // Cookie-Hinweis (seit 17.10.2026): ablehnen, falls er unten steht (die Wahl gilt danach für den ganzen Lauf)
  const nein = page.locator('.einw .einw-knopf', { hasText: 'Ablehnen' });
  if ((await nein.count()) && (await nein.first().isVisible())) { await nein.first().click(); await page.waitForTimeout(400); log('Cookie-Hinweis abgelehnt'); }
  await stoererZu(page, '');
  const F = '#anfrage-form';
  const formDa = (await page.locator(F).count()) === 1;
  pruefe(formDa, 'Anfrageformular auf der Startseite vorhanden');
  if (formDa) {
    pruefe(await trifft(page, `${F} [name=name]`), 'Klick trifft das Namensfeld im Formular');
    await page.click(`${F} [name=name]`);
    await page.keyboard.type('abc');
    pruefe((await page.inputValue(`${F} [name=name]`)) === 'abc', 'Tippen im Formularfeld kommt an');

    // 2) Kontroll-Anfrage wirklich absenden (geht an die Resend-Testadresse)
    await page.evaluate((sel) => { const f = document.querySelector(sel); const i = document.createElement('input'); i.type = 'hidden'; i.name = '_kontrolle'; i.value = '1'; f.appendChild(i); }, F);
    await page.fill(`${F} [name=name]`, 'Formular-Check Startseite');
    await page.fill(`${F} [name=mail]`, 'sven@bliss-group.de');
    await page.fill(`${F} [name=nachricht]`, `Automatischer Kontroll-Lauf ${HEUTE}. Kommt diese Mail täglich an, funktioniert das Formular. Kann gelöscht werden.`);
    const [antwort] = await Promise.all([
      page.waitForResponse((x) => x.url().includes('/api/anfrage') && x.request().method() === 'POST', { timeout: 20000 }).catch(() => null),
      page.click(`${F} .af-submit`),
    ]);
    const body = antwort ? await antwort.text().catch(() => '') : '';
    log('Antwort /api/anfrage:', antwort ? antwort.status() : 'keine', body.slice(0, 200));
    pruefe(!!antwort && antwort.status() === 200 && /"ok":true/.test(body), 'Formular: Versand über /api/anfrage (Resend) angenommen');
    await page.waitForTimeout(1200);
    const danke = await page.evaluate((sel) => { const s = document.querySelector(sel + ' .af-status'); return s && s.classList.contains('ok') && /Danke|Thank/.test(s.textContent) ? s.textContent : ''; }, F);
    pruefe(!!danke, `Formular: Danke-Meldung angezeigt${danke ? ` („${danke.slice(0, 40)}…“)` : ''}`);
  }

  // 3) Hochzeits-Unterseite: Formular vorhanden und klickbar (seit 12.10.2026 eigene Adresse /hochzeit)
  const hz = await page.goto(BASIS + '/hochzeit#hochzeit-anfrage', { waitUntil: 'load', timeout: 60000 }).catch(() => null);
  pruefe(hz && hz.ok(), `/hochzeit lädt (HTTP ${hz && hz.status()})`);
  await page.waitForTimeout(2500);
  pruefe(await trifft(page, '#anfrage-form-hochzeit [name=name]'), 'Hochzeit: Formularfeld klickbar');

  // 4) Englische Seite: lädt, Formular vorhanden und klickbar
  const en = await page.goto(BASIS + '/en', { waitUntil: 'load', timeout: 60000 }).catch(() => null);
  pruefe(en && en.ok(), `/en lädt (HTTP ${en && en.status()})`);
  await page.waitForTimeout(2500);
  if (en && en.ok()) {
    // eigene Störer-Phase (Silvester), das Wegdrücken auf / gilt hier nicht
    await stoererZu(page, '/en: ');
    pruefe(await trifft(page, '#anfrage-form [name=name]'), '/en: Formularfeld klickbar');
  }
  pruefe(jsFehler.length === 0, `Keine JS-Fehler (${jsFehler.length}${jsFehler.length ? ': ' + jsFehler.slice(0, 3).join(' | ') : ''})`);

  // 5) Mobil: Reservieren-Knopf in der Kopfzeile sichtbar
  const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await mob.goto(BASIS + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await mob.waitForTimeout(1500);
  const knopf = await mob.evaluate(() => {
    const a = document.querySelector('#nav .nav-cta');
    if (!a) return null;
    const r = a.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { sichtbar: r.width > 0 && r.height > 0 && r.top >= 0 && r.right <= window.innerWidth && !!hit && (hit === a || a.contains(hit)), h: Math.round(r.height) };
  });
  pruefe(!!knopf && knopf.sichtbar, `Mobil: Reservieren-Knopf sichtbar (${knopf ? knopf.h + ' px hoch' : 'fehlt'})`);

  // 6) API-Route antwortet — nur Erreichbarkeit, Honeypot verhindert jede Mail
  const api = await page.request.post(`${BASIS}/api/anfrage`, { multipart: { name: 'x', mail: 'x@x.de', _honey: 'bot' } }).catch(() => null);
  pruefe(api && api.status() === 200, `API-Route /api/anfrage erreichbar (HTTP ${api && api.status()})`);

  // 7) Sushi to go (/sushi, seit 18.12.2026): Karte von Gastronaut da, Warenkorb und Kasse gehen,
  //    Bestell-API erreicht Gastronaut (ungültige Uhrzeit -> erwartete Ablehnung, es entsteht nichts),
  //    Kassenpreis = Shoppreis (Gastronaut rechnet die Summe mit price, die Zeilen mit takeAwayPrice).
  const su = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const suAntw = await su.goto(BASIS + '/sushi', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  pruefe(suAntw && suAntw.ok(), `/sushi lädt (HTTP ${suAntw && suAntw.status()})`);
  await su.waitForTimeout(1500);
  const suGerichte = await su.locator('article').count();
  pruefe(suGerichte >= 15, `/sushi zeigt die Karte (${suGerichte} Gerichte)`);
  const einw = su.locator('.einw button').last(); if (await einw.count()) await einw.click().catch(() => {});
  await su.locator('button:has-text("Hinzufügen")').first().click().catch(() => {});
  await su.waitForTimeout(500);
  const leiste = su.locator('button:has-text("Zur Kasse")').last();
  pruefe(await leiste.isVisible().catch(() => false), '/sushi: Warenkorb-Leiste erscheint');
  await leiste.click().catch(() => {});
  await su.waitForTimeout(500);
  pruefe(await su.locator('form button[type=submit]').isVisible().catch(() => false), '/sushi: Kasse öffnet');
  const morgen = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const bestell = await su.request.post(`${BASIS}/api/sushi/bestellen`, { data: { warenkorb: [{ id: 'T339DgK1w22ijuwQJAIF', anzahl: 1 }], datum: morgen, zeit: '03:00', name: 'Kontrolle', email: 'kontrolle@example.com', telefon: '0000000000' } }).catch(() => null);
  const bj = bestell ? await bestell.json().catch(() => ({})) : {};
  pruefe(bj.ok === false && /Abholzeit|Gericht/.test(bj.fehler || ''), `Sushi-Bestell-API prüft bei Gastronaut (${bj.fehler || (bestell && bestell.status())})`);
  const gk = await fetch('https://api.gastronaut.ai/v03/takeAway/neo-heidelberg').then((r) => r.json()).catch(() => null);
  const schief = ((gk && gk.meals) || []).filter((m) => m.active !== false && m.showOnTakeAway !== false && m.takeAwayPrice != null && Number(m.price) !== Number(m.takeAwayPrice));
  const tor = await fetch(`${BASIS}/api/sushi/melden`, { method: 'POST' }).catch(() => null);
  pruefe(tor && tor.status === 401, `Sushi-Mail-Tor für den Bestell-Wächter da und gesperrt (HTTP ${tor && tor.status})`);
  const dtor = await fetch(`${BASIS}/api/sushi/drucken`, { method: 'POST' }).catch(() => null);
  pruefe(dtor && dtor.status === 401, `Sushi-Druck-Tor für den Bestell-Wächter da und gesperrt (HTTP ${dtor && dtor.status})`);
  const abhol = await fetch(`${BASIS}/api/sushi/drucker?t=falsch`, { method: 'POST', body: 'ConnectionType=GetRequest' }).catch(() => null);
  pruefe(abhol && abhol.status === 403, `Abholweg des Küchendruckers da und gesperrt (HTTP ${abhol && abhol.status})`);
  pruefe(!!gk && schief.length === 0, `Gastronaut: Kassenpreis = Shoppreis (${gk ? schief.map((m) => m.translations?.de?.title).join(', ') || 'alle gleich' : 'API nicht erreichbar'})`);

  await browser.close();

  if (fehler.length) {
    const text = `Kontroll-Lauf neo-heidelberg.de vom ${HEUTE} (${BASIS}) — ${fehler.length} Problem(e):\n\n- ${fehler.join('\n- ')}\n\nDetails im GitHub-Actions-Log (Repo Sven-Boop/Neo-Heidelberg, Workflow „Formular-Check“).`;
    console.error('\n' + text);
    await alarm(`⚠️ neo-heidelberg.de: Formular/Seite kaputt (${fehler.length})`, text + '\n\nProtokoll:\n' + protokoll.join('\n'));
    process.exit(1);
  }
  log(`Alles in Ordnung — ${HEUTE} (${BASIS})`);
})().catch(async (e) => {
  console.error('Kontroll-Lauf abgebrochen:', e);
  await alarm('⚠️ neo-heidelberg.de: Kontroll-Lauf abgebrochen', `Fehler: ${(e && e.stack) || e}\n\nBisherige Prüfungen:\n${protokoll.join('\n')}`);
  process.exit(1);
});
