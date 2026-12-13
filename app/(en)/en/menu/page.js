// /en/menu = dieselbe englische Online-Karte wie /menu, aber ohne die Sprach-Weiterleitung
// (next.config.mjs) — Ziel des Umschalters „EN“ auf /speisekarte.
export { default, metadata } from '../../menu/page';

// Stündlich neu erzeugen wie /menu (Zeitweiche, app/zeitweiche.js); muss hier selbst stehen, ein Re-Export reicht dafür nicht
export const revalidate = 3600;
