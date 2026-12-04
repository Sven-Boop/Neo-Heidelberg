'use client';
// Knöpfe der Bio-Seite /links. Der Server schickt schon die gefilterte Liste (Stand beim Aufruf),
// im Browser wird nach dem Laden und danach jede Minute mit der Uhr des Geräts noch einmal gefiltert.
// So taucht ein abgelaufener Knopf auch aus einer zwischengespeicherten Fassung nicht wieder auf.
import { useEffect, useState } from 'react';
import { sichtbarAm } from './zeit';

export default function Knoepfe({ knoepfe, gewinnspiel, start }) {
  const [jetzt, setJetzt] = useState(start);
  useEffect(() => {
    setJetzt(Date.now());
    const t = setInterval(() => setJetzt(Date.now()), 60 * 1000);
    return () => clearInterval(t);
  }, []);
  const sichtbar = knoepfe.filter((k) => sichtbarAm(k, jetzt));
  return (
    <>
      <ul className="links-liste">
        {sichtbar.map((k, i) => (
          <li key={k.id}>
            <a href={k.href} target="_blank" rel="noopener" className={`links-knopf${i === 0 ? ' links-knopf-erst' : ''}`} data-link={k.id}>
              <span className="links-text">{k.text}</span>
              <span className="links-pfeil" aria-hidden="true">→</span>
            </a>
            {k.hinweis ? <p className="links-hinweis">{k.hinweis}</p> : null}
          </li>
        ))}
      </ul>
      {gewinnspiel && sichtbarAm(gewinnspiel, jetzt) ? (
        <a href={gewinnspiel.href} className="links-bedingungen" data-link="gewinnspiel">{gewinnspiel.text}</a>
      ) : null}
    </>
  );
}
