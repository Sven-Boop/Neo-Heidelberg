'use client';
// Dankeseite nach der Zahlung: /sushi/danke?id=<payableItemId> (ohne id: letzte Bestellung aus diesem Browser).
// Fragt den Stand bei Gastronaut ab (über /api/sushi/stand), bis die Zahlung bestätigt oder abgebrochen ist.
import { useEffect, useState } from 'react';
import Image from 'next/image';
import s from '../sushi.module.css';
import { berlinJetzt, tagLabel } from '../../../sushi/zeiten';

const euro = (v) => Number(v || 0).toFixed(2).replace('.', ',') + ' €';
const KARTE = 'https://www.google.com/maps/search/?api=1&query=NEO+Bar+%26+Restaurant+Zollhofgarten+2+Heidelberg';

export default function Danke() {
  const [letzte, setLetzte] = useState(null);
  const [stand, setStand] = useState(null); // null = lädt, {status,…}, 'fehlt'
  const [zulange, setZulange] = useState(false);
  useEffect(() => {
    let l = null;
    try { l = JSON.parse(localStorage.getItem('neo-sushi-letzte') || 'null'); } catch {}
    const id = new URLSearchParams(window.location.search).get('id') || l?.id;
    if (l && l.id !== id) l = null;
    setLetzte(l);
    if (!id) { setStand('fehlt'); return; }
    let aus = false, runden = 0;
    const holen = async () => {
      try {
        const r = await fetch('/api/sushi/stand?id=' + encodeURIComponent(id), { cache: 'no-store' });
        const j = await r.json();
        if (aus) return;
        if (!j.ok) { setStand('fehlt'); return; }
        setStand(j);
        if (j.status === 'bezahlt') { try { localStorage.removeItem('neo-sushi-korb'); } catch {} return; }
        if (j.status === 'offen') { if (++runden < 40) setTimeout(holen, 3000); else setZulange(true); }
      } catch { if (!aus && ++runden < 40) setTimeout(holen, 4000); }
    };
    holen();
    return () => { aus = true; };
  }, []);

  const bezahlt = stand && stand !== 'fehlt' && stand.status === 'bezahlt';
  const abgebrochen = stand && stand !== 'fehlt' && stand.status === 'abgebrochen';
  const offen = stand === null || (stand !== 'fehlt' && stand.status === 'offen');
  const zeilen = stand && stand !== 'fehlt' && stand.produkte?.length ? stand.produkte.map((p) => [p.titel, p.anzahl, p.preis]) : letzte?.zeilen || [];
  const summe = stand && stand !== 'fehlt' ? stand.betrag : letzte?.summe;

  return (
    <div className={s.seite}>
      <header className={s.kopf}>
        <div className={s.kopfIn}>
          <a className={s.zurueck} href="/sushi" aria-label="Zur Sushi-Karte">‹</a>
          <a href="/" className={s.logo}><img src="/img/neo-logo-weiss.png" alt="NEO" width="46" height="46" /></a>
          <div className={s.kopfTitel}>Sushi to go</div>
        </div>
      </header>

      <section className={`${s.buehne} ${s.dankeBuehne}`}>
        <Image src="/menu/sushi2go.webp" alt="" fill priority sizes="100vw" className={s.buehneBild} />
        <div className={s.buehneText}>
          {bezahlt && <><h1>Danke{letzte?.name ? `, ${letzte.name}` : ''}</h1><p>Deine Bestellung ist bezahlt und in der Küche angekommen. Wir rollen frisch, wenn du kommst, liegt alles bereit.</p></>}
          {offen && !zulange && <><h1>Einen Moment</h1><p>Wir warten noch auf die Bestätigung deiner Zahlung. Das dauert meist nur ein paar Sekunden.</p></>}
          {offen && zulange && <><h1>Noch offen</h1><p>Die Zahlung ist bei uns noch nicht bestätigt. Wenn du bezahlt hast, kommt die Bestätigung gleich per Mail. Sonst einfach noch einmal über den Warenkorb bestellen.</p></>}
          {abgebrochen && <><h1>Nicht bezahlt</h1><p>Die Zahlung ist nicht durchgegangen, deshalb ist auch keine Bestellung entstanden. Dein Warenkorb ist noch da.</p></>}
          {stand === 'fehlt' && <><h1>Sushi to go</h1><p>Zu diesem Link finden wir keine Bestellung. Schau in deine Mails oder ruf uns an: 06221 7239099.</p></>}
        </div>
      </section>

      <div className={s.danke}>
        {(bezahlt || offen) && letzte?.label && (
          <div className={s.dankeAbhol}>
            <span>Abholung</span>
            <strong>{tagLabel(letzte.datum, berlinJetzt().datum)}, {letzte.zeit} Uhr</strong>
            <p>NEO Bar & Restaurant, Zollhofgarten 2, Heidelberg, am Tresen. <a href={KARTE} target="_blank" rel="noopener">Route</a></p>
          </div>
        )}
        {zeilen.length > 0 && (
          <div className={s.dankeListe}>
            <h4>{bezahlt ? 'Deine Bestellung' : 'Bestellung'}</h4>
            <div className={s.korbListe}>
              {zeilen.map(([t, n, p], i) => (
                <div key={i} className={s.dankeZeile}><span>{n} ×</span><span className={s.korbName}>{t}</span><span className={s.korbPreis}>{euro(p * n)}</span></div>
              ))}
            </div>
            <div className={s.summe}><span>{bezahlt ? 'Bezahlt' : 'Summe'}</span><strong>{euro(summe)}</strong></div>
          </div>
        )}
        <div className={s.dankeKnoepfe}>
          {abgebrochen || zulange ? <a className={s.kasseKnopf} href="/sushi">Zurück zum Warenkorb</a> : <a className={s.dankeZweit} href="/sushi">Zur Sushi-Karte</a>}
          <a className={s.dankeZweit} href="tel:+4962217239099">06221 7239099</a>
        </div>
        {bezahlt && <p className={s.korbFuss}>Die Bestätigung kommt per Mail. Bitte bei der Abholung deinen Namen nennen.</p>}
      </div>
    </div>
  );
}
