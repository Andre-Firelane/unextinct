// Speicher im Browser (localStorage), mit Schalter fürs Test-Spiel aus dem Hauptmenü: dann wird nichts gelesen und nichts
// geschrieben, jeder Test beginnt von vorn und der echte Spielstand bleibt unberührt (src/ui/mainMenu.js).
// ?test (aus der Schalter-Tafel, src/ui/testPanel.js): Test-Spiel gleich ab dem Laden, auch mit allen anderen Test-Schaltern
export const store = { test: new URLSearchParams(location.search).has('test') };
export const KEYS = ['unextinct.collection', 'unextinct.record', 'unextinct.told'];
export function getItem(k) { if (store.test) return null; try { return localStorage.getItem(k); } catch { return null; } }
export function setItem(k, v) { if (store.test) return; try { localStorage.setItem(k, v); } catch { /* ohne Speicher eben ohne */ } }
export function removeItem(k) { if (store.test) return; try { localStorage.removeItem(k); } catch { /* egal */ } }
// gibt es einen Spielstand? (die Sammlung; Rekord und Funksprüche allein zählen nicht)
export const hasSave = () => !!getItem(KEYS[0]);
