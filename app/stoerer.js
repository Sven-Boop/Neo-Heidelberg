// Störer auf der Startseite (Sven 09.11.2026: „Störer mittig auf HP machen und geiler“).
// Mittiges Overlay über dem Startbild, nur auf / und /en (app/(de)/page.js, app/(en)/en/page.js), Unterseiten werben nicht.
// Seit 15.12.2026 ohne Adventskalender (Sven 15.12.2026: „kalender kann von den startseiten weg“). Bis dahin stand oben groß
// der BLISS Adventskalender mit Film, darunter der Gutschein-Block und ein Silvester-Streifen. Jetzt: die Silvester-Karte
// (Champagner-Bild, PARIS meets SAN SEBASTIÁN, Text, Preis, Knopf) bis 31.12.2026, auf Deutsch bis 24.12.2026 darunter der
// Gutschein-Block „Das perfekte Geschenk“ (Sven 10.11.2026: „gutscheine … mit in den störer … perfekte geschenk“). Danach nichts.
// Die Startseiten werden stündlich neu erzeugt (revalidate), das Skript prüft die Daten im Browser zusätzlich (Europe/Berlin).
// Erscheint 1 s nach dem Laden, nie zusammen mit dem Cookie-Hinweis (erst nach der Entscheidung dort).
// ×, Klick auf den dunklen Hintergrund, ESC oder ein Klick auf ein Angebot schließen; gemerkt 7 Tage (localStorage, Schlüssel unten).
// Das Silvester-Bild lädt erst beim Erscheinen (data-src). Trennpunkte „·“ mit pk(): nie am Zeilenende.
import { pk, silvesterStoererHref } from './silvester';

export const SILVESTER_BIS = '2026-12-31';
export const GUTSCHEIN_BIS = '2026-12-24';
// neuer Schlüssel seit 15.12.2026 (vorher neo-stoerer-advent-2026-v2): wer den Kalender weggedrückt hat, sieht Silvester und Gutschein einmal
export const SCHLUESSEL = 'neo-stoerer-silvester-2026';
// Gutschein-Block (Sven 10.11.2026: „gutscheine … mit in den störer“, abends: „… perfekte geschenk“), nur Deutsch
const GUTSCHEIN_ZIEL = 'https://www.gastroguide.de/api-v1/widget/voucher/?id=MjM2NjE4&amp;mode=widgetLayer&amp;font=TGF0bw==&amp;mainColor=AAC8DA&amp;value=0&amp;darkMode=0&amp;utm_source=neo&amp;utm_medium=stoerer-gutschein';
const SILVESTER_BILD = '/img/silvester/champagner.webp';

// Kalendertag in Europe/Berlin als JJJJ-MM-TT (sv-SE liefert genau dieses Format)
export function berlinTag(jetzt = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(jetzt);
}

const TEXT = {
  de: {
    zu: 'Schließen',
    gutscheinDach: 'Das perfekte Geschenk',
    gutscheinSatz: 'Ein Abend im NEO, als Gutschein in jeder Höhe, sofort per Mail.',
    gutschein: '<span class="stoe-nw">NEO-Gutschein</span> verschenken',
    silvesterKnopf: 'Jetzt buchen',
    silvesterAria: 'Silvester 31. Dezember, Paris meets San Sebastián: jetzt buchen',
    svKicker: 'Silvester · 31.12.2026',
    svText: 'Zwei Snacks und fünf Gänge, Fleisch und Fisch oder vegetarisch. Ab 18 Uhr geöffnet, um 19 Uhr servieren wir das Menü. Auf Wunsch mit Weinbegleitung, 55&nbsp;€ pro&nbsp;Person.',
    svPreis: '179 € pro Person · ohne Getränke',
    svBildAlt: 'Champagner im Kühler, dahinter Gläser im NEO',
  },
  en: {
    zu: 'Close',
    silvesterKnopf: 'Book now',
    silvesterAria: 'New Year’s Eve, 31 December, Paris meets San Sebastián: book now',
    svKicker: 'New Year’s Eve · 31 Dec 2026',
    svText: 'Two snacks and five courses, meat and fish or vegetarian. Doors open at 6 pm, the menu is served at 7 pm. Wine pairing on request, €55 per&nbsp;person.',
    svPreis: '€179 per person · drinks not included',
    svBildAlt: 'Champagne on ice with glasses at NEO',
  },
};

const zuKnopf = (z) => `<button type="button" class="stoe-zu" data-stoe-zu aria-label="${z.zu}"><span aria-hidden="true">×</span></button>`;

function gutscheinHtml(z) {
  if (!z.gutschein) return '';
  return `<div class="stoe-gs" data-gutschein-block data-bis="${GUTSCHEIN_BIS}">
        <p class="stoe-gs-dach">${z.gutscheinDach}</p>
        <p class="stoe-gs-satz">${z.gutscheinSatz}</p>
        <a class="stoe-knopf stoe-knopf-gs" data-stoe-angebot data-gutschein-knopf href="${GUTSCHEIN_ZIEL}" target="_blank" rel="noopener"><span>${z.gutschein}</span></a>
      </div>`;
}

function silvesterKarte(z, svHref, mitGutschein) {
  return `<div class="stoe-karte stoe-karte-silvester" data-art="silvester" data-bis="${SILVESTER_BIS}" role="dialog" aria-modal="true" aria-labelledby="stoe-titel-silvester" tabindex="-1">
    ${zuKnopf(z)}
    <div class="stoe-medium"><img class="stoe-bild" data-src="${SILVESTER_BILD}" alt="${z.svBildAlt}" width="1067" height="600" decoding="async"></div>
    <div class="stoe-inhalt">
      <p class="stoe-kicker sv-pk">${pk(z.svKicker)}</p>
      <h2 class="stoe-titel stoe-titel-sv sv-titel" id="stoe-titel-silvester"><span class="stoe-z"><span class="sv-paris">Paris</span> <span class="sv-meets">meets</span></span> <span class="stoe-z sv-ss">San&nbsp;Sebastián</span></h2>
      <p class="stoe-text">${z.svText}</p>
      <p class="stoe-preis sv-pk">${pk(z.svPreis)}</p>
      <a class="stoe-knopf stoe-knopf-hell" data-stoe-angebot href="${svHref}" target="_blank" rel="noopener" aria-label="${z.silvesterAria}">${z.silvesterKnopf}</a>
      ${mitGutschein ? gutscheinHtml(z) : ''}
    </div>
  </div>`;
}

// HTML des Störers; leer, wenn kein Angebot mehr gilt (nach dem 31.12.2026).
export function stoererHtml(lang, jetzt = new Date()) {
  const z = TEXT[lang] || TEXT.de;
  const svHref = silvesterStoererHref(lang === 'en' ? 'en' : 'de');
  const tag = berlinTag(jetzt);
  if (tag > SILVESTER_BIS) return '';
  return `<div class="stoe" id="neo-stoerer" data-schluessel="${SCHLUESSEL}" hidden>
  <div class="stoe-hg" data-stoe-zu></div>
  ${silvesterKarte(z, svHref, tag <= GUTSCHEIN_BIS)}
</div>`;
}

// Läuft direkt nach dem Störer-HTML (vor React).
export const STOERER_SKRIPT = `(function(){
var w=document.getElementById('neo-stoerer');if(!w)return;
var K=w.getAttribute('data-schluessel'),TAGE=7,html=document.documentElement,zeit=false,offen=false,weg=false,vorher=null;
function ls(f){try{return f(window.localStorage)}catch(e){return null}}
function raus(el){if(el&&el.parentNode)el.parentNode.removeChild(el)}
var tag;try{tag=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}catch(e){tag=new Date().toISOString().slice(0,10)}
var karte=w.querySelector('[data-art="silvester"]');
if(!karte||tag>karte.getAttribute('data-bis')){raus(w);return}
// Gutschein-Block nur bis 24.12. (auch wenn die Seite noch aus der Stunde davor stammt)
var gs=karte.querySelector('[data-gutschein-block][data-bis]');if(gs&&tag>gs.getAttribute('data-bis'))raus(gs);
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
