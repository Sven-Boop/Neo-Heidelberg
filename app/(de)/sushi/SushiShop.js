'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { abholTage } from '../../sushi/zeiten';
import s from './sushi.module.css';

const euro = (v) => v.toFixed(2).replace('.', ',') + ' €';
const SPEICHER = 'neo-sushi-korb';
const ZAHLARTEN = 'Kreditkarte, Apple Pay, Google Pay, PayPal';
// Gerichte, die im Restaurant auf Etagere oder Platte kommen: zum Mitnehmen in To-go-Boxen
const toGo = (g) => (/tower|etagere/i.test(g?.name || '') ? 'Zum Mitnehmen in To-go-Boxen angerichtet, ohne Etagere' : null);

// Gerichte mit demselben Foto direkt hintereinander (etwa Edamame in drei Sorten) werden eine Karte mit Sorten
function eintraege(r) {
  const aus = [];
  for (const g of r.gerichte) {
    const vor = aus[aus.length - 1];
    if (g.bild && vor && vor.bild === g.bild) vor.sorten.push(g);
    else aus.push({ id: g.id, bild: g.bild, sorten: [g] });
  }
  return aus.map((e) => {
    if (e.sorten.length < 2) return { ...e, g: e.sorten[0] };
    const w = e.sorten.map((g) => g.name.split(' '));
    let n = 0;
    while (w.every((x) => x.length > n + 1 && x[n] === w[0][n])) n++;
    const name = w[0].slice(0, n).join(' ') || e.sorten[0].name;
    return { ...e, name, sorten: e.sorten.map((g, i) => ({ ...g, sorte: w[i].slice(n).join(' ') || g.name })) };
  });
}

export default function SushiShop({ karte, schliesstage }) {
  const rubriken = karte?.rubriken || [];
  const gerichte = useMemo(
    () => new Map(rubriken.flatMap((r) => {
      const gruppenBild = r.gerichte.every((x) => !x.bild) ? r.bild : null;
      return r.gerichte.map((g) => [g.id, { ...g, rubrik: r.titel, gruppenBild }]);
    })),
    [rubriken]
  );
  const bildVon = (g) => g?.bild || g?.gruppenBild || null;

  // Warenkorb (bleibt beim Neuladen erhalten)
  const [korb, setKorb] = useState({});
  const [zuletzt, setZuletzt] = useState(null); // { id, t } für Hinweis und Aufleuchten im Warenkorb
  useEffect(() => {
    try {
      const alt = JSON.parse(localStorage.getItem(SPEICHER) || '{}');
      setKorb(Object.fromEntries(Object.entries(alt).filter(([id, n]) => gerichte.has(id) && n > 0)));
    } catch {}
  }, [gerichte]);
  const aendern = (id, d) => {
    setKorb((k) => {
      const n = Math.max(0, Math.min(20, (k[id] || 0) + d));
      const neu = { ...k, [id]: n };
      if (!n) delete neu[id];
      try { localStorage.setItem(SPEICHER, JSON.stringify(neu)); } catch {}
      return neu;
    });
    if (d > 0) setZuletzt({ id, t: Date.now() });
  };
  useEffect(() => {
    if (!zuletzt) return;
    const t = setTimeout(() => setZuletzt(null), 2600);
    return () => clearTimeout(t);
  }, [zuletzt]);
  const zeilen = Object.entries(korb).filter(([id]) => gerichte.has(id)).map(([id, n]) => ({ g: gerichte.get(id), n }));
  const summe = zeilen.reduce((x, z) => x + z.g.preis * z.n, 0);
  const stueck = zeilen.reduce((x, z) => x + z.n, 0);

  // Dazu passt: Edamame, solange keins im Warenkorb ist
  const vorschlag = useMemo(
    () => [...gerichte.values()].filter((g) => /^edamame/i.test(g.name)).sort((a, b) => a.preis - b.preis)[0] || null,
    [gerichte]
  );
  const zeigVorschlag = vorschlag && zeilen.length > 0 && !zeilen.some((z) => /^edamame/i.test(z.g.name));

  // Abholzeiten erst im Browser (hängen an der Uhrzeit)
  const [tage, setTage] = useState(null);
  const [tag, setTag] = useState('');
  const [zeit, setZeit] = useState('');
  useEffect(() => {
    const t = karte && !karte.notfallZu ? abholTage({ schichten: karte.schichten, schliesstage, warteMin: karte.warteMin }) : [];
    setTage(t);
    if (t.length) { setTag(t[0].datum); setZeit(t[0].zeiten[0]); }
  }, [karte, schliesstage]);
  const tagObj = tage?.find((t) => t.datum === tag);
  const waehleTag = (d) => { setTag(d); const t = tage.find((x) => x.datum === d); setZeit(t?.zeiten[0] || ''); };

  // Rubrik-Leiste folgt dem Scrollen
  const [aktiv, setAktiv] = useState(rubriken[0]?.id);
  const leiste = useRef(null);
  useEffect(() => {
    const f = () => {
      let a = rubriken[0]?.id;
      for (const r of rubriken) { const el = document.getElementById('r-' + r.id); if (el && el.getBoundingClientRect().top < 190) a = r.id; }
      setAktiv(a);
    };
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, [rubriken]);
  useEffect(() => {
    const el = leiste.current?.querySelector(`[data-id="${aktiv}"]`);
    if (el && leiste.current) leiste.current.scrollTo({ left: el.offsetLeft - 20, behavior: 'smooth' });
  }, [aktiv]);

  // Großansicht eines Gerichts und Kasse
  const [kasse, setKasse] = useState(false);
  const [detail, setDetail] = useState(null);
  const [detailN, setDetailN] = useState(1);
  const [allergeneAuf, setAllergeneAuf] = useState(false);
  const zeigDetail = (id) => { setDetail(id); setDetailN(1); setAllergeneAuf(false); };
  const ueberlagert = kasse || !!detail;
  useEffect(() => {
    document.body.style.overflow = ueberlagert ? 'hidden' : '';
    const esc = (e) => { if (e.key === 'Escape') { setKasse(false); setDetail(null); } };
    window.addEventListener('keydown', esc);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', esc); };
  }, [ueberlagert]);

  const [daten, setDaten] = useState({ name: '', email: '', telefon: '', anmerkung: '', _honey: '' });
  useEffect(() => { try { setDaten((d) => ({ ...d, ...JSON.parse(localStorage.getItem('neo-sushi-gast') || '{}') })); } catch {} }, []);
  const [sendet, setSendet] = useState(false);
  const [meldung, setMeldung] = useState('');
  async function bestellen(e) {
    e.preventDefault();
    setMeldung('');
    if (!zeilen.length) return setMeldung('Dein Warenkorb ist leer.');
    if (!tagObj || !zeit) return setMeldung('Bitte eine Abholzeit wählen.');
    setSendet(true);
    try { localStorage.setItem('neo-sushi-gast', JSON.stringify({ name: daten.name, email: daten.email, telefon: daten.telefon })); } catch {}
    try {
      const r = await fetch('/api/sushi/bestellen', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...daten, datum: tag, zeit, warenkorb: zeilen.map((z) => ({ id: z.g.id, anzahl: z.n })) }),
      });
      const j = await r.json().catch(() => ({}));
      if (j.ok && j.url) {
        // Warenkorb bleibt, bis die Dankeseite die Zahlung bestätigt sieht (bei Abbruch ist er noch da)
        try { localStorage.setItem('neo-sushi-letzte', JSON.stringify({ id: j.id, datum: tag, zeit, label: tagObj.label, name: daten.name.trim().split(' ')[0], zeilen: zeilen.map((z) => [z.g.name, z.n, z.g.preis]), summe, am: Date.now() })); } catch {}
        window.location.href = j.url;
        return;
      }
      setMeldung(j.fehler || 'Das hat nicht geklappt. Bitte noch einmal versuchen.');
    } catch {
      setMeldung('Keine Verbindung. Bitte noch einmal versuchen.');
    }
    setSendet(false);
  }

  // Bausteine (als Funktionen aufgerufen, damit Bilder beim Hinzufügen nicht neu geladen werden)
  const menge = (id, n) =>
    n ? (
      <div className={s.menge}>
        <button type="button" onClick={() => aendern(id, -1)} aria-label={n === 1 ? 'entfernen' : 'eins weniger'}>{n === 1 ? <Muell /> : '−'}</button>
        <b>{n}</b>
        <button type="button" onClick={() => aendern(id, 1)} aria-label="eins mehr">+</button>
      </div>
    ) : (
      <button type="button" className={s.rein} onClick={() => aendern(id, 1)}><span aria-hidden="true">+</span>Hinzufügen</button>
    );

  const abholwahl = (klein) => (
    <div className={`${s.abholung} ${klein ? s.abholungKlein : ''}`}>
      <span>Abholen</span>
      {tage === null ? <em>Zeiten werden geladen</em> : tage.length ? (
        <>
          <select value={tag} onChange={(e) => waehleTag(e.target.value)} aria-label="Abholtag">
            {tage.map((t) => <option key={t.datum} value={t.datum}>{t.label}</option>)}
          </select>
          <select value={zeit} onChange={(e) => setZeit(e.target.value)} aria-label="Abholzeit">
            {tagObj?.zeiten.map((z) => <option key={z} value={z}>{z} Uhr</option>)}
          </select>
        </>
      ) : <em>Gerade keine Abholzeiten frei</em>}
    </div>
  );

  const daumen = (g, gr = 64) => {
    const b = bildVon(g);
    return (
      <span className={s.daumen} style={{ width: gr, height: gr }}>
        {b ? <Image src={b} alt="" fill sizes={`${gr * 2}px`} /> : <img src="/img/neo-logo-weiss.png" alt="" className={s.daumenLogo} />}
      </span>
    );
  };

  const korbliste = () => (
    <div className={s.korbListe}>
      {zeilen.length ? zeilen.map(({ g, n }) => (
        <div className={`${s.korbZeile} ${zuletzt?.id === g.id ? s.blitz : ''}`} key={g.id}>
          <button type="button" className={s.korbBild} onClick={() => zeigDetail(g.id)} aria-label={g.name + ' ansehen'}>{daumen(g)}</button>
          <div className={s.korbMitte}>
            <span className={s.korbName}>{g.name}</span>
            <span className={s.korbEinzel}>{euro(g.preis)}{g.proPerson ? ' pro Person' : ''}</span>
            {menge(g.id, n)}
          </div>
          <span className={s.korbPreis}>{euro(g.preis * n)}</span>
        </div>
      )) : (
        <div className={s.korbLeer}>
          <p>Dein Warenkorb ist noch leer.</p>
          <p>Such dir deine Rolls aus der Karte aus, wir rollen sie frisch für dich.</p>
        </div>
      )}
    </div>
  );

  const vorschlagZeile = () =>
    zeigVorschlag ? (
      <div className={s.vorschlag}>
        {daumen(vorschlag, 48)}
        <div><span>Dazu passt</span><b>{vorschlag.name}</b></div>
        <button type="button" onClick={() => aendern(vorschlag.id, 1)} aria-label={vorschlag.name + ' hinzufügen'}>+ {euro(vorschlag.preis)}</button>
      </div>
    ) : null;

  const karteEl = (e, breit) => {
    const g = e.g;
    if (!g) {
      return (
        <article key={e.id} className={`${s.karte} ${breit ? s.karteBreit : ''}`}>
          <button type="button" className={s.karteBild} onClick={() => zeigDetail(e.sorten[0].id)} aria-label={e.name + ' ansehen'}>
            <Image src={e.bild} alt={e.name} fill sizes={breit ? '(max-width: 900px) 100vw, 520px' : '(max-width: 900px) 100vw, 440px'} />
          </button>
          <div className={s.karteText}>
            <h3><button type="button" onClick={() => zeigDetail(e.sorten[0].id)}>{e.name}</button></h3>
            <div className={s.sorten}>
              {e.sorten.map((x) => (
                <div key={x.id} className={s.sorte}>
                  <button type="button" className={s.sorteName} onClick={() => zeigDetail(x.id)}>
                    <b>{x.sorte}<i>{euro(x.preis)}</i></b>
                    {x.beschr && <small>{x.beschr}</small>}
                  </button>
                  {korb[x.id] ? menge(x.id, korb[x.id]) : (
                    <button type="button" className={s.plus} onClick={() => aendern(x.id, 1)} aria-label={x.name + ' hinzufügen'}>+</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </article>
      );
    }
    return (
      <article key={e.id} className={`${s.karte} ${breit ? s.karteBreit : ''} ${g.bild ? '' : s.karteOhneBild}`}>
        {g.bild && (
          <button type="button" className={s.karteBild} onClick={() => zeigDetail(g.id)} aria-label={g.name + ' ansehen'}>
            <Image src={g.bild} alt={g.name} fill sizes={breit ? '(max-width: 900px) 100vw, 520px' : '(max-width: 900px) 100vw, 440px'} />
          </button>
        )}
        <div className={s.karteText}>
          <h3><button type="button" onClick={() => zeigDetail(g.id)}>{g.name}</button></h3>
          {g.veggie && <span className={s.markeText}>{g.vegan ? 'vegan' : 'vegetarisch'}</span>}
          {g.beschr && <p className={s.beschr}>{g.beschr}</p>}
          {toGo(g) && <p className={s.toGo}>{toGo(g)}</p>}
          <div className={s.karteFuss}>
            <span className={s.preis}>{euro(g.preis)}{g.proPerson && <small className={s.proPerson}>pro Person</small>}</span>
            {menge(g.id, korb[g.id] || 0)}
          </div>
        </div>
      </article>
    );
  };

  if (!karte) {
    return (
      <div className={s.seite}>
        <Kopf />
        <div className={s.stoerung}>
          <h1>Sushi to go</h1>
          <p>Die Bestellannahme ist gerade nicht erreichbar. Bitte in ein paar Minuten noch einmal versuchen oder anrufen: <a href="tel:+4962217239099">06221 7239099</a></p>
        </div>
      </div>
    );
  }

  const dg = detail ? gerichte.get(detail) : null;
  const dBild = dg ? bildVon(dg) : null;
  const imKorb = dg ? korb[dg.id] || 0 : 0;
  const neu = zuletzt ? gerichte.get(zuletzt.id) : null;
  const zumKorb = () => {
    if (window.matchMedia('(max-width: 900px)').matches) return setKasse(true);
    const k = document.getElementById('warenkorb');
    k?.classList.remove(s.puls); void k?.offsetWidth; k?.classList.add(s.puls);
  };

  return (
    <div className={s.seite}>
      <Kopf status={tage?.[0] ? `${tage[0].label} ab ${tage[0].zeiten[0]}` : ''} stueck={stueck} summe={summe} onKorb={zumKorb} />

      <section className={s.buehne}>
        <Image src="/menu/sushi2go.webp" alt="T N T Roll mit Jalapeño auf schwarzem Teller" fill priority sizes="100vw" className={s.buehneBild} />
        <div className={s.buehneText}>
          <h1>Sushi<br />to go</h1>
          <p>Die Rolls aus dem NEO, frisch gerollt und in To-go-Verpackung angerichtet. Online bestellen und bezahlen, am Tresen abholen.</p>
          {abholwahl(false)}
        </div>
      </section>

      <div className={s.reiter} role="navigation" aria-label="Rubriken">
        <div className={s.reiterIn} ref={leiste}>
          {rubriken.map((r) => (
            <a key={r.id} data-id={r.id} href={`#r-${r.id}`} className={aktiv === r.id ? s.an : ''}>{r.titel}</a>
          ))}
        </div>
      </div>

      <div className={s.raster}>
        <main>
          {rubriken.map((r, ri) => {
            const gruppe = r.gerichte.every((g) => !g.bild) && r.bild;
            const vorsatz = r.titel.split(' ')[0] + ' ';
            return (
              <section key={r.id} id={`r-${r.id}`} className={s.rubrik}>
                <h2>{r.titel}</h2>
                {gruppe ? (
                  <div className={s.gruppe}>
                    <div className={s.gruppeBild}><Image src={r.bild} alt={r.titel} fill sizes="(max-width: 900px) 100vw, 400px" /></div>
                    <div className={s.kacheln}>
                      {r.gerichte.map((g) => (
                        <article key={g.id} className={s.kachel}>
                          <button type="button" className={s.kachelName} onClick={() => zeigDetail(g.id)}>
                            {g.name.startsWith(vorsatz) ? g.name.slice(vorsatz.length) : g.name}
                            {g.veggie && <small>{g.vegan ? 'vegan' : 'vegetarisch'}</small>}
                          </button>
                          <span className={s.kachelPreis}>{euro(g.preis)}</span>
                          {korb[g.id] ? menge(g.id, korb[g.id]) : (
                            <button type="button" className={s.plus} onClick={() => aendern(g.id, 1)} aria-label={g.name + ' hinzufügen'}>+</button>
                          )}
                        </article>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className={s.karten}>
                    {(() => {
                      const alle = eintraege(r);
                      const mit = alle.filter((e) => e.bild);
                      const ohne = alle.filter((e) => !e.bild);
                      return [
                        ...mit.map((e, i) => karteEl(e, ri === 0 || (mit.length % 2 === 1 && i === mit.length - 1))),
                        ...ohne.map((e) => karteEl(e, false)),
                      ];
                    })()}
                  </div>
                )}
              </section>
            );
          })}
          <p className={s.hinweis}>Alles wird frisch in To-go-Verpackung angerichtet. Für den gleichen Tag nimmt die Küche Bestellungen bis 17 Uhr an, mit mindestens einer Stunde Vorlauf. Alle Preise zum Mitnehmen inklusive Mehrwertsteuer. Fragen zu Allergenen beantwortet dir das Team unter <a href="tel:+4962217239099">06221 7239099</a>.</p>
        </main>

        <aside className={s.korb} id="warenkorb" aria-label="Warenkorb">
          <div className={s.korbKopf}>
            <h4>Warenkorb</h4>
            {stueck > 0 && <span>{stueck} Artikel</span>}
          </div>
          {zeilen.length > 0 && (
            <div className={s.korbOben}>
              <div className={s.summe}><span>Summe</span><strong>{euro(summe)}</strong></div>
              <p className={s.mwst}>inklusive Mehrwertsteuer</p>
              <button type="button" className={s.kasseKnopf} disabled={!tage?.length} onClick={() => setKasse(true)}>Zur Kasse</button>
              {abholwahl(true)}
            </div>
          )}
          {korbliste()}
          {vorschlagZeile()}
          {!zeilen.length && <button type="button" className={s.kasseKnopf} disabled>Zur Kasse</button>}
          <p className={s.korbFuss}>Abholung im NEO, Zollhofgarten 2, Heidelberg, alles in To-go-Verpackung. Sicher bezahlen mit {ZAHLARTEN} und weiteren.</p>
        </aside>
      </div>

      <div className={s.fuss} role="contentinfo">
        <div>NEO Bar & Restaurant, Zollhofgarten 2, 69115 Heidelberg, <a href="tel:+4962217239099">06221 7239099</a></div>
        <div><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a><a href="/speisekarte">Speisekarte</a></div>
      </div>

      {neu && !ueberlagert && (
        <div className={s.toast} role="status" key={zuletzt.t}>
          {daumen(neu, 44)}
          <div><span>Im Warenkorb</span><b>{neu.name}</b></div>
          <strong>{euro(summe)}</strong>
        </div>
      )}

      {stueck > 0 && !ueberlagert && (
        <button type="button" className={s.leiste} onClick={() => setKasse(true)}>
          <span className={s.anz}>{stueck}</span><span className={s.leisteText}>Zur Kasse</span><strong>{euro(summe)}</strong>
        </button>
      )}

      {dg && (
        <div className={`${s.huelle} ${s.huelleMitte}`} onClick={(e) => e.target === e.currentTarget && setDetail(null)}>
          <div className={`${s.detail} ${dBild ? '' : s.detailOhneBild}`} role="dialog" aria-modal="true" aria-label={dg.name}>
            <button type="button" className={s.detailZu} onClick={() => setDetail(null)} aria-label="Schließen">×</button>
            {dBild && (
              <div className={s.detailBild}><Image src={dBild} alt={dg.name} fill sizes="(max-width: 900px) 100vw, 620px" /></div>
            )}
            <div className={s.detailText}>
              <span className={s.detailRubrik}>{dg.rubrik}</span>
              <h3>{dg.name}</h3>
              <div className={s.detailPreis}>{euro(dg.preis)}{dg.proPerson && <small> pro Person</small>}</div>
              {dg.beschr && <p className={s.detailBeschr}>{dg.beschr}</p>}
              {toGo(dg) && <p className={s.toGo}>{toGo(dg)}</p>}
              {dg.veggie && <span className={s.markeText}>{dg.vegan ? 'vegan' : 'vegetarisch'}</span>}
              {dg.allergene.length > 0 && (
                <div className={s.detailAllergene}>
                  <button type="button" className={s.allergenKnopf} aria-expanded={allergeneAuf} onClick={() => setAllergeneAuf(!allergeneAuf)}>Allergene</button>
                  {allergeneAuf && <p className={s.allergene}>Enthält {dg.allergene.join(', ')}</p>}
                </div>
              )}
              <div className={s.detailKauf}>
                <div className={s.menge}>
                  <button type="button" onClick={() => setDetailN(Math.max(1, detailN - 1))} aria-label="eins weniger">−</button>
                  <b>{detailN}</b>
                  <button type="button" onClick={() => setDetailN(Math.min(20, detailN + 1))} aria-label="eins mehr">+</button>
                </div>
                <button type="button" className={`${s.kasseKnopf} ${s.bestellKnopf}`} onClick={() => { aendern(dg.id, detailN); setDetail(null); }}>
                  <span>In den Warenkorb</span><span>{euro(dg.preis * detailN)}</span>
                </button>
              </div>
              {imKorb > 0 && <p className={s.detailImKorb}>Schon {imKorb} im Warenkorb</p>}
            </div>
          </div>
        </div>
      )}

      {kasse && (
        <div className={s.huelle} onClick={(e) => e.target === e.currentTarget && setKasse(false)}>
          <form className={s.kasse} onSubmit={bestellen} role="dialog" aria-modal="true" aria-label="Kasse">
            <div className={s.kasseKopf}>
              <button type="button" className={s.kasseZu} onClick={() => setKasse(false)} aria-label="Zurück zur Karte">‹</button>
              <h2>Kasse</h2>
              {stueck > 0 && <span className={s.kasseAnz}>{stueck} Artikel</span>}
            </div>
            <div className={s.kasseInhalt}>
              <h4>Deine Bestellung</h4>
              {korbliste()}
              {vorschlagZeile()}
              <div className={s.summe}><span>Summe</span><strong>{euro(summe)}</strong></div>
              <h4>Abholung im NEO</h4>
              {abholwahl(true)}
              <p className={s.korbOrt}>Zollhofgarten 2, Heidelberg, am Tresen</p>
              <h4>Deine Angaben</h4>
              <label className={s.feld}><span>Name</span><input required autoComplete="name" value={daten.name} onChange={(e) => setDaten({ ...daten, name: e.target.value })} /></label>
              <label className={s.feld}><span>E-Mail für die Bestätigung</span><input required type="email" autoComplete="email" value={daten.email} onChange={(e) => setDaten({ ...daten, email: e.target.value })} /></label>
              <label className={s.feld}><span>Telefon, falls die Küche Fragen hat</span><input required type="tel" autoComplete="tel" value={daten.telefon} onChange={(e) => setDaten({ ...daten, telefon: e.target.value })} /></label>
              <label className={s.feld}><span>Anmerkung, etwa Allergien</span><textarea rows={2} value={daten.anmerkung} onChange={(e) => setDaten({ ...daten, anmerkung: e.target.value })} /></label>
              <input className={s.honig} tabIndex={-1} autoComplete="off" aria-hidden="true" value={daten._honey} onChange={(e) => setDaten({ ...daten, _honey: e.target.value })} />
              {meldung && <p className={s.meldung} role="alert">{meldung}</p>}
            </div>
            <div className={s.kasseFuss}>
              <button type="submit" className={`${s.kasseKnopf} ${s.bestellKnopf}`} disabled={sendet || !zeilen.length || !tage?.length}>
                {sendet ? 'Einen Moment' : <><span>Zahlungspflichtig bestellen</span><span>{euro(summe)}</span></>}
              </button>
              <p className={s.korbFuss}>Weiter zur sicheren Zahlung bei Mollie mit {ZAHLARTEN} und weiteren. Mit der Bestellung gelten unsere <a href="/datenschutz" target="_blank">Datenschutzhinweise</a>.</p>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function Muell() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
    </svg>
  );
}

function Kopf({ status, stueck = 0, summe = 0, onKorb }) {
  return (
    <header className={s.kopf}>
      <div className={s.kopfIn}>
        <a className={s.zurueck} href="/" aria-label="Zur Startseite">‹</a>
        <a href="/" className={s.logo}><img src="/img/neo-logo-weiss.png" alt="NEO" width="46" height="46" /></a>
        <div className={s.kopfTitel}>Sushi to go</div>
        {status && <div className={s.kopfStatus}><i />{status}</div>}
        {onKorb && (
          <button type="button" className={s.kopfKorb} onClick={onKorb} aria-label={`Warenkorb, ${stueck} Artikel`}>
            <span className={s.kopfTasche}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M5 8h14l-1.2 12H6.2L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
              {stueck > 0 && <span className={s.kopfAnz}>{stueck}</span>}
            </span>
            {stueck > 0 && <b>{euro(summe)}</b>}
          </button>
        )}
      </div>
    </header>
  );
}
