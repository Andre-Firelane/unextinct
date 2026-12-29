// Futter je Karte (cfg.food, src/maps.js), Andre, 29. Dezember 2026: Inseln Apfel, Eiszeit Rübe, Australien Beeren (vorher auf
// beiden ein Grasbüschel, das sich kaum vom Boden abhob). Bilder: stil-tests/fx.cjs, Entwürfe stil-tests/futter-varianten.png
const KEYS = { beet: 'fx-beetFood', berry: 'fx-berryFood', fish: 'fx-fishFood' };
const BUBBLES = { beet: 'fx-bubbleBeet', berry: 'fx-bubbleBerry' };
const ICON = { beet: 'foodBeet', berry: 'foodBerry', fish: 'foodFish' };
export const foodKey = (cfg) => KEYS[cfg.food] || 'fx-fruit';               // am Boden, im Wurf, in den Krallen der Elster
export const foodBubble = (cfg) => BUBBLES[cfg.food] || 'fx-bubbleFood';    // Futterblase über dem Tier
export const foodIcon = (cfg) => ICON[cfg.food] || 'food';                  // Futter-Knopf
