// Störer auf der Startseite (Sven 09.11.2026: „Störer mittig auf HP machen und geiler“).
// Mittiges Overlay über dem Startbild, nur auf / und /en (app/(de)/page.js, app/(en)/en/page.js), Unterseiten werben nicht.
// Seit 15.12.2026 ohne Adventskalender (Sven 15.12.2026: „kalender kann von den startseiten weg“). Bis dahin stand oben groß
// der BLISS Adventskalender mit Film, darunter der Gutschein-Block und ein Silvester-Streifen; danach kurz die Silvester-Karte
// (Champagner-Bild, PARIS meets SAN SEBASTIÁN, Text, Preis, Knopf) mit Gutschein-Block darunter. Heute: Phasen, siehe unten.
// Die Startseiten werden stündlich neu erzeugt (revalidate), das Skript wählt die Phase im Browser (Europe/Berlin).
// Erscheint 1 s nach dem Laden, nie zusammen mit dem Cookie-Hinweis (erst nach der Entscheidung dort).
// ×, Klick auf den dunklen Hintergrund, ESC oder ein Klick auf ein Angebot schließen; gemerkt 7 Tage (localStorage, Schlüssel unten).
// Die Bilder laden erst beim Erscheinen (data-src). Trennpunkte „·“ mit pk(): nie am Zeilenende.
// Seit 15.12.2026 abends (Sven: „Die neuen Störer für alle zehn Startseiten so bauen wie in der Präsentation“,
// Development/stoerer-ideen): Phasen mit Startdatum, der Störer schaltet am richtigen Tag von selbst um.
// Der Server setzt alle Phasen ein, die noch nicht vorbei sind (Startseite stündlich neu); das Skript wählt im Browser die
// Phase zum heutigen Berliner Datum und wirft die anderen raus. Weggedrückt wird je Phase (Schlüssel + '|' + Phase).
//  Deutsch  bis 24.12.2026  Gutschein groß mit Bar-Foto, darunter kurz Silvester mit Buchungslink
//           25.–31.12.2026  Silvester-Karte allein (wie bis 15.12., ohne Gutschein-Block)
//  Englisch bis 31.12.2026  Silvester-Karte (englisch gab es im Störer nie einen Gutschein)
//  beide    ab 01.01.2027   Dry Aged &amp; Bone (Rubrik der Winterkarte, app/winterkarte/karte.json), Knopf „Tisch reservieren“
// Nicht dabei: freie Silvester-Plätze live (die Seite fragt bei Gastronaut keine Restplätze ab) und Valentinstag
// (im Repo gibt es kein Menü für den 14.02.2027). Im Störer steht nirgends ein Kalender.
import { pk, silvesterStoererHref } from './silvester';

export const PHASEN = {
  de: [
    { id: 'gutschein', ab: '2026-12-01', bis: '2026-12-24' },
    { id: 'silvester', ab: '2026-12-25', bis: '2026-12-31' },
    { id: 'dryaged', ab: '2027-01-01', bis: '2027-12-31' },
  ],
  en: [
    { id: 'silvester', ab: '2026-12-01', bis: '2026-12-31' },
    { id: 'dryaged', ab: '2027-01-01', bis: '2027-12-31' },
  ],
};
// Grundschlüssel wie seit 15.12.2026 (vorher neo-stoerer-advent-2026-v2); das Skript hängt '|' + Phase an
export const SCHLUESSEL = 'neo-stoerer-silvester-2026';
// Gutschein (Sven 10.11.2026: „gutscheine … mit in den störer“), nur Deutsch
const GUTSCHEIN_ZIEL = 'https://www.gastroguide.de/api-v1/widget/voucher/?id=MjM2NjE4&amp;mode=widgetLayer&amp;font=TGF0bw==&amp;mainColor=AAC8DA&amp;value=0&amp;darkMode=0&amp;utm_source=neo&amp;utm_medium=stoerer-gutschein';
const SILVESTER_BILD = '/img/silvester/champagner.webp';
const GUTSCHEIN_BILD = '/bg/bar.webp';
const DRY_BILD = '/img/drya/humidor-detail.webp';
// Reservierung wie die übrigen Knöpfe der Seite, Kennung wie beim Silvester-Störer
const reservierenHref = (lang) =>
  `https://reservation.gastronaut.ai/neo-heidelberg?utm_source=website&utm_medium=stoerer&utm_campaign=dryaged2027&utm_content=${lang}`.replace(/&/g, '&amp;');

// Kalendertag in Europe/Berlin als JJJJ-MM-TT (sv-SE liefert genau dieses Format)
export function berlinTag(jetzt = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(jetzt);
}

const TEXT = {
  de: {
    zu: 'Schließen',
    gsTitel: 'Ein <span class="stoe-nw">NEO-Gutschein</span> <span class="stoe-nw">in jeder Höhe</span>',
    gsSatz: 'Ein Abend im NEO zum Verschenken, kommt sofort per Mail.',
    gutschein: '<span class="stoe-nw">NEO-Gutschein</span> verschenken',
    gsBildAlt: 'Die Bar im NEO mit Flaschenregal, Barhockern und Lounge',
    svZeileTitel: 'Silvester: Paris meets San&nbsp;Sebastián',
    svZeileDaten: '31.12.2026, 179&nbsp;€ pro Person ohne Getränke',
    svZeileKnopf: 'Silvester buchen',
    silvesterKnopf: 'Jetzt buchen',
    silvesterAria: 'Silvester 31. Dezember, Paris meets San Sebastián: jetzt buchen',
    svKicker: 'Silvester · 31.12.2026',
    svText: 'Zwei Snacks und fünf Gänge, Fleisch und Fisch oder vegetarisch. Ab 18 Uhr geöffnet, um 19 Uhr servieren wir das Menü. Auf Wunsch mit Weinbegleitung, 55&nbsp;€ pro&nbsp;Person.',
    svPreis: '179 € pro Person · ohne Getränke',
    svBildAlt: 'Champagner im Kühler, dahinter Gläser im NEO',
    dryTitel: 'Dry Aged &amp; Bone',
    dryKurz: 'Gereift im eigenen Humidor, <span class="stoe-nw">mitten im NEO</span>',
    dryText: 'Kotelett, T-Bone und Porterhouse von Black Angus, Wagyu, Rubia Gallega und Chianina, drei bis vier Wochen am Knochen gereift',
    dryKnopf: 'Tisch reservieren',
    dryBildAlt: 'Porterhouse-Cuts im Dry-Aged-Humidor des NEO',
  },
  en: {
    zu: 'Close',
    silvesterKnopf: 'Book now',
    silvesterAria: 'New Year’s Eve, 31 December, Paris meets San Sebastián: book now',
    svKicker: 'New Year’s Eve · 31 Dec 2026',
    svText: 'Two snacks and five courses, meat and fish or vegetarian. Doors open at 6 pm, the menu is served at 7 pm. Wine pairing on request, €55 per&nbsp;person.',
    svPreis: '€179 per person · drinks not included',
    svBildAlt: 'Champagne on ice with glasses at NEO',
    dryTitel: 'Dry Aged &amp; Bone',
    dryKurz: 'Aged in our own humidor, <span class="stoe-nw">right inside NEO</span>',
    dryText: 'Chop, T-bone and porterhouse from Black Angus, Wagyu, Rubia Gallega and Chianina, dry-aged on the bone for three to four weeks',
    dryKnopf: 'Book a table',
    dryBildAlt: 'Porterhouse cuts in the NEO dry-aged humidor',
  },
};

const zuKnopf = (z) => `<button type="button" class="stoe-zu" data-stoe-zu aria-label="${z.zu}"><span aria-hidden="true">×</span></button>`;
const rahmen = (ph, z, klasse, inhalt) => `<div class="stoe-karte ${klasse}" data-phase="${ph.id}" data-ab="${ph.ab}" data-bis="${ph.bis}" role="dialog" aria-modal="true" aria-labelledby="stoe-titel-${ph.id}" tabindex="-1">
    ${zuKnopf(z)}
    ${inhalt}
  </div>`;

// Silvester-Karte wie bis 15.12.2026, jetzt ohne Gutschein-Block
function silvesterKarte(ph, z, svHref) {
  return rahmen(ph, z, 'stoe-karte-silvester', `<div class="stoe-medium"><img class="stoe-bild" data-src="${SILVESTER_BILD}" alt="${z.svBildAlt}" width="1067" height="600" decoding="async"></div>
    <div class="stoe-inhalt">
      <p class="stoe-kicker sv-pk">${pk(z.svKicker)}</p>
      <h2 class="stoe-titel stoe-titel-sv sv-titel" id="stoe-titel-${ph.id}"><span class="stoe-z"><span class="sv-paris">Paris</span> <span class="sv-meets">meets</span></span> <span class="stoe-z sv-ss">San&nbsp;Sebastián</span></h2>
      <p class="stoe-text">${z.svText}</p>
      <p class="stoe-preis sv-pk">${pk(z.svPreis)}</p>
      <a class="stoe-knopf stoe-knopf-hell" data-stoe-angebot href="${svHref}" target="_blank" rel="noopener" aria-label="${z.silvesterAria}">${z.silvesterKnopf}</a>
    </div>`);
}

// Gutschein groß mit Bar-Foto, darunter kurz Silvester (Silvester steht erst ab 25.12. allein)
function gutscheinKarte(ph, z, svHref) {
  return rahmen(ph, z, 'stoe-karte-phase stoe-karte-gutschein', `<div class="stoe-medium"><img class="stoe-bild" data-src="${GUTSCHEIN_BILD}" alt="${z.gsBildAlt}" style="object-position:62% 50%" decoding="async"></div>
    <div class="stoe-inhalt" data-gutschein-block>
      <h2 class="stoe-titel" id="stoe-titel-${ph.id}">${z.gsTitel}</h2>
      <p class="stoe-text">${z.gsSatz}</p>
      <a class="stoe-knopf stoe-knopf-hell" data-stoe-angebot data-gutschein-knopf href="${GUTSCHEIN_ZIEL}" target="_blank" rel="noopener"><span>${z.gutschein}</span></a>
      <div class="stoe-sv-zeile">
        <div class="stoe-sv-was">
          <p class="stoe-sv-titel">${z.svZeileTitel}</p>
          <p class="stoe-sv-daten">${z.svZeileDaten}</p>
        </div>
        <a class="stoe-sv-knopf" data-stoe-angebot href="${svHref}" target="_blank" rel="noopener">${z.svZeileKnopf}</a>
      </div>
    </div>`);
}

// Dry Aged & Bone: Foto aus dem Humidor, Knopf in NEO Blue
function dryKarte(ph, z, lang) {
  return rahmen(ph, z, 'stoe-karte-phase stoe-karte-dry', `<div class="stoe-medium"><img class="stoe-bild" data-src="${DRY_BILD}" alt="${z.dryBildAlt}" style="object-position:50% 55%" decoding="async"></div>
    <div class="stoe-inhalt">
      <h2 class="stoe-titel" id="stoe-titel-${ph.id}">${z.dryTitel}</h2>
      <p class="stoe-daten">${z.dryKurz}</p>
      <p class="stoe-text">${z.dryText}</p>
      <a class="stoe-knopf stoe-knopf-neo" data-stoe-angebot href="${reservierenHref(lang)}" target="_blank" rel="noopener">${z.dryKnopf}</a>
    </div>`);
}

// HTML des Störers: alle Phasen der Sprache, die noch nicht vorbei sind; leer, wenn keine mehr gilt.
export function stoererHtml(lang, jetzt = new Date()) {
  const l = lang === 'en' ? 'en' : 'de';
  const z = TEXT[l];
  const svHref = silvesterStoererHref(l);
  const heute = berlinTag(jetzt);
  const karten = PHASEN[l]
    .filter((ph) => ph.bis >= heute)
    .map((ph) => (ph.id === 'gutschein' ? gutscheinKarte(ph, z, svHref) : ph.id === 'silvester' ? silvesterKarte(ph, z, svHref) : dryKarte(ph, z, l)));
  if (!karten.length) return '';
  return `<div class="stoe" id="neo-stoerer" data-schluessel="${SCHLUESSEL}" hidden>
  <div class="stoe-hg" data-stoe-zu></div>
  ${karten.join('\n  ')}
</div>`;
}

// Läuft direkt nach dem Störer-HTML (vor React).
export const STOERER_SKRIPT = `(function(){
var w=document.getElementById('neo-stoerer');if(!w)return;
var K=w.getAttribute('data-schluessel'),TAGE=7,html=document.documentElement,zeit=false,offen=false,weg=false,vorher=null;
function ls(f){try{return f(window.localStorage)}catch(e){return null}}
function raus(el){if(el&&el.parentNode)el.parentNode.removeChild(el)}
var tag;try{tag=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}catch(e){tag=new Date().toISOString().slice(0,10)}
// Phase zum heutigen Tag wählen, die übrigen Karten raus (auch wenn die Seite noch aus der Stunde davor stammt)
var karte=null,alle=w.querySelectorAll('.stoe-karte[data-phase]'),i;
for(i=0;i<alle.length;i++){var k=alle[i];if(!karte&&tag>=k.getAttribute('data-ab')&&tag<=k.getAttribute('data-bis'))karte=k;else raus(k)}
if(!karte){raus(w);return}
K+='|'+karte.getAttribute('data-phase');
var bis=+ls(function(s){return s.getItem(K)});if(bis&&Date.now()-bis<TAGE*864e5){raus(w);return}
function entschieden(){return !!ls(function(s){var e=JSON.parse(s.getItem('neo-consent')||'null');return e&&(e.wert==='ja'||e.wert==='nein')})}
var ruhig=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function fokusbar(){var l=karte.querySelectorAll('a[href],button'),r=[],i;for(i=0;i<l.length;i++)if(l[i].offsetWidth||l[i].offsetHeight)r.push(l[i]);return r}
function zeigen(){offen=true;vorher=document.activeElement;w.hidden=false;html.classList.add('stoe-offen');var im=karte.querySelector('img[data-src]');if(im)im.src=im.getAttribute('data-src');void w.offsetWidth;w.classList.add('stoe-da');try{karte.focus({preventScroll:true})}catch(e){karte.focus()}}
function verstecken(){offen=false;w.classList.remove('stoe-da');w.hidden=true;html.classList.remove('stoe-offen')}
function pruefen(){if(weg)return;var darf=zeit&&entschieden()&&!html.classList.contains('einw-offen');if(darf&&!offen)zeigen();else if(!darf&&offen)verstecken()}
function zu(){if(weg||!offen)return;weg=true;offen=false;ls(function(s){s.setItem(K,String(Date.now()))});
html.classList.remove('stoe-offen');w.classList.remove('stoe-da');w.classList.add('stoe-geht');
if(vorher&&vorher!==document.body&&vorher.focus&&document.contains(vorher)){try{vorher.focus({preventScroll:true})}catch(e){}}else if(w.contains(document.activeElement))document.activeElement.blur();
setTimeout(function(){w.hidden=true;raus(w)},ruhig?0:320)}
w.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;if(t.closest('[data-stoe-zu]'))zu();else if(t.closest('[data-stoe-angebot]'))setTimeout(zu,0)});
document.addEventListener('keydown',function(e){if(!offen)return;
if(e.key==='Escape'||e.key==='Esc'){e.preventDefault();zu();return}
if(e.key!=='Tab')return;var f=fokusbar();if(!f.length){e.preventDefault();return}var i=f.indexOf(document.activeElement);
if(e.shiftKey){if(i<=0){e.preventDefault();f[f.length-1].focus()}}else if(i<0||i===f.length-1){e.preventDefault();f[0].focus()}});
window.addEventListener('neo-consent-change',function(){setTimeout(pruefen,600)});
if(window.MutationObserver)new MutationObserver(function(){if(!offen)setTimeout(pruefen,html.classList.contains('einw-offen')?0:600)}).observe(html,{attributes:true,attributeFilter:['class']});
setTimeout(function(){zeit=true;pruefen()},1000);
})();`;
