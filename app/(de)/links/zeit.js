// Gemeinsam für Server (page.js) und Browser (Knoepfe.js): steht ein Eintrag zum Zeitpunkt jetzt (ms)?
export const sichtbarAm = (eintrag, jetzt) =>
  (!eintrag.ab || jetzt >= Date.parse(eintrag.ab)) && (!eintrag.bis || jetzt < Date.parse(eintrag.bis));
