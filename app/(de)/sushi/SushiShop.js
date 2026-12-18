'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { abholTage } from '../../sushi/zeiten';
import s from './sushi.module.css';

const euro = (v) => v.toFixed(2).replace('.', ',') + ' €';
const SPEICHER = 'neo-sushi-korb';

export default function SushiShop({ karte, schliesstage }) {
  const rubriken = karte?.rubriken || [];
  const gerichte = useMemo(() => new Map(rubriken.flatMap((r) => r.gerichte.map((g) => [g.id, { ...g, rubrik: r.titel }]))), [rubriken]);

  // Warenkorb (bleibt beim Neuladen erhalten)
  const [korb, setKorb] = useState({});
  useEffect(() => {
    try {
      const alt = JSON.parse(localStorage.getItem(SPEICHER) || '{}');
      setKorb(Object.fromEntries(Object.entries(alt).filter(([id, n]) => gerichte.has(id) && n > 0)));
    } catch {}
  }, [gerichte]);
  const aendern = (id, d) =>
    setKorb((k) => {
      const n = Math.max(0, Math.min(20, (k[id] || 0) + d));
      const neu = { ...k, [id]: n };
      if (!n) delete neu[id];
      try { localStorage.setItem(SPEICHER, JSON.stringify(neu)); } catch {}
      return neu;
    });
  const zeilen = Object.entries(korb).filter(([id]) => gerichte.has(id)).map(([id, n]) => ({ g: gerichte.get(id), n }));
  const summe = zeilen.reduce((x, z) => x + z.g.preis * z.n, 0);
  const stueck = zeilen.reduce((x, z) => x + z.n, 0);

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
  const abholText = tagObj ? `${tagObj.label}, ${zeit} Uhr` : '';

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

  const [offen, setOffen] = useState({}); // Allergene je Gericht
  const [kasse, setKasse] = useState(false);
  useEffect(() => {
    document.body.style.overflow = kasse ? 'hidden' : '';
    const esc = (e) => e.key === 'Escape' && setKasse(false);
    window.addEventListener('keydown', esc);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', esc); };
  }, [kasse]);

  // Kasse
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

  const Menge = ({ id, n }) =>
    n ? (
      <div className={s.menge}>
        <button type="button" onClick={() => aendern(id, -1)} aria-label="eins weniger">−</button>
        <b>{n}</b>
        <button type="button" onClick={() => aendern(id, 1)} aria-label="eins mehr">+</button>
      </div>
    ) : (
      <button type="button" className={s.rein} onClick={() => aendern(id, 1)}>Hinzufügen</button>
    );

  const Abholwahl = ({ klein }) =>
    tage === null ? (
      <div className={s.abholung}><span>Abholen</span><em>Zeiten werden geladen</em></div>
    ) : tage.length ? (
      <div className={`${s.abholung} ${klein ? s.abholungKlein : ''}`}>
        <span>Abholen</span>
        <select value={tag} onChange={(e) => waehleTag(e.target.value)} aria-label="Abholtag">
          {tage.map((t) => <option key={t.datum} value={t.datum}>{t.label}</option>)}
        </select>
        <select value={zeit} onChange={(e) => setZeit(e.target.value)} aria-label="Abholzeit">
          {tagObj?.zeiten.map((z) => <option key={z} value={z}>{z} Uhr</option>)}
        </select>
      </div>
    ) : (
      <div className={s.abholung}><span>Abholen</span><em>Gerade keine Abholzeiten frei</em></div>
    );

  const Korbliste = () => (
    <div className={s.korbListe}>
      {zeilen.length ? zeilen.map(({ g, n }) => (
        <div className={s.korbZeile} key={g.id}>
          <span className={s.korbName}>{g.name}</span>
          <Menge id={g.id} n={n} />
          <span className={s.korbPreis}>{euro(g.preis * n)}</span>
        </div>
      )) : <p className={s.korbLeer}>Noch nichts ausgewählt. Such dir deine Rolls aus, wir rollen sie frisch.</p>}
    </div>
  );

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

  return (
    <div className={s.seite}>
      <Kopf status={tage?.[0] ? `${tage[0].label} ab ${tage[0].zeiten[0]}` : ''} />

      <section className={s.buehne}>
        <Image src="/menu/sushi2go.webp" alt="T N T Roll mit Jalapeño auf schwarzem Teller" fill priority sizes="100vw" className={s.buehneBild} />
        <div className={s.buehneText}>
          <h1>Sushi<br />to go</h1>
          <p>Die Rolls aus dem NEO, frisch gerollt zum Mitnehmen. Online bestellen und bezahlen, am Tresen abholen.</p>
          <Abholwahl />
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
          {rubriken.map((r) => (
            <section key={r.id} id={`r-${r.id}`} className={s.rubrik}>
              <h2>{r.titel}</h2>
              {r.gerichte.every((g) => !g.bild) && r.bild && (
                <div className={s.rubrikBild}><Image src={r.bild} alt="" fill sizes="(max-width: 900px) 100vw, 860px" /></div>
              )}
              {r.gerichte.map((g) => (
                <article key={g.id} className={`${s.gericht} ${g.bild ? '' : s.ohneBild}`}>
                  {g.bild && (
                    <div className={s.bild}><Image src={g.bild} alt={g.name} fill sizes="(max-width: 900px) 96px, 168px" /></div>
                  )}
                  <div className={s.inhalt}>
                    <div className={s.zeile1}>
                      <h3>{g.name}</h3>
                      <span className={s.preis}>{euro(g.preis)}{g.proPerson && <small className={s.proPerson}>pro Person</small>}</span>
                    </div>
                    {g.beschr && <p className={s.beschr}>{g.beschr}</p>}
                    {g.veggie && <p className={`${s.veggie} ${s.veggieZeile}`}>{g.vegan ? 'vegan' : 'vegetarisch'}</p>}
                    <div className={s.zeile3}>
                      {g.allergene.length > 0 && (
                        <button type="button" className={s.allergenKnopf} aria-expanded={!!offen[g.id]} onClick={() => setOffen((o) => ({ ...o, [g.id]: !o[g.id] }))}>
                          Allergene
                        </button>
                      )}
                      {g.veggie && <span className={s.veggie}>{g.vegan ? 'vegan' : 'vegetarisch'}</span>}
                      <Menge id={g.id} n={korb[g.id] || 0} />
                    </div>
                    {offen[g.id] && <p className={s.allergene}>Enthält {g.allergene.join(', ')}</p>}
                  </div>
                </article>
              ))}
            </section>
          ))}
          <p className={s.hinweis}>Alle Preise zum Mitnehmen inklusive Mehrwertsteuer. Fragen zu Allergenen beantwortet dir das Team unter <a href="tel:+4962217239099">06221 7239099</a>.</p>
        </main>

        <aside className={s.korb}>
          <h4>Deine Bestellung</h4>
          <Korbliste />
          <div className={s.korbAbhol}>{abholText ? <>Abholung {abholText}<br /></> : null}NEO, Zollhofgarten 2, Heidelberg</div>
          <div className={s.summe}><span>Summe</span><strong>{euro(summe)}</strong></div>
          <button type="button" className={s.kasseKnopf} disabled={!zeilen.length || !tage?.length} onClick={() => setKasse(true)}>Zur Kasse</button>
          <p className={s.korbFuss}>Bezahlt wird online über Mollie, die Bestellung geht direkt an unsere Sushi-Küche</p>
        </aside>
      </div>

      <div className={s.fuss} role="contentinfo">
        <div>NEO Bar & Restaurant, Zollhofgarten 2, 69115 Heidelberg, <a href="tel:+4962217239099">06221 7239099</a></div>
        <div><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a><a href="/speisekarte">Speisekarte</a></div>
      </div>

      {stueck > 0 && !kasse && (
        <button type="button" className={s.leiste} onClick={() => setKasse(true)}>
          <span className={s.anz}>{stueck}</span><span className={s.leisteText}>Zur Kasse</span><strong>{euro(summe)}</strong>
        </button>
      )}

      {kasse && (
        <div className={s.huelle} onClick={(e) => e.target === e.currentTarget && setKasse(false)}>
          <form className={s.kasse} onSubmit={bestellen} role="dialog" aria-modal="true" aria-label="Kasse">
            <div className={s.kasseKopf}>
              <button type="button" className={s.kasseZu} onClick={() => setKasse(false)} aria-label="Zurück zur Karte">‹</button>
              <h2>Kasse</h2>
            </div>
            <div className={s.kasseInhalt}>
              <h4>Abholung im NEO</h4>
              <Abholwahl klein />
              <h4>Deine Bestellung</h4>
              <Korbliste />
              <div className={s.summe}><span>Summe</span><strong>{euro(summe)}</strong></div>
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
              <p className={s.korbFuss}>Weiter zur Zahlung bei Mollie mit Karte, Sofortüberweisung und weiteren. Mit der Bestellung gelten unsere <a href="/datenschutz" target="_blank">Datenschutzhinweise</a>.</p>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function Kopf({ status }) {
  return (
    <header className={s.kopf}>
      <div className={s.kopfIn}>
        <a className={s.zurueck} href="/" aria-label="Zur Startseite">‹</a>
        <a href="/" className={s.logo}><img src="/img/neo-logo-weiss.png" alt="NEO" width="46" height="46" /></a>
        <div className={s.kopfTitel}>Sushi to go</div>
        {status && <div className={s.kopfStatus}><i />{status}</div>}
      </div>
    </header>
  );
}
