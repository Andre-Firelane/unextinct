// Kleine Bilder für Gürtel und Aktionskarte (40×40), im flachen Stil des Spiels.
const svg = (s) => `<svg viewBox="0 0 40 40" width="40" height="40">${s}</svg>`;

function solesIcon(felt, dark, pad) {
  return svg(`<path d="M11 9 L21 9 L21 18 C28 18 34 22 34.5 29 L11 29 Z" fill="${felt}"/>
    <path d="M10 5 L22 5 L22 10 L10 10 Z" fill="${dark}"/>
    <path d="M8 28 L36 28 C38.5 31 37.5 36 33.5 36 L11.5 36 C8 36 6.8 32 8 28 Z" fill="${pad}"/>
    <path d="M13 32 L17 32 M20 32 L24 32 M27 32 L31 32" stroke="${felt}" stroke-width="1.6" stroke-linecap="round"/>`);
}

export const ICONS = {
  // Ruf-Rekorder: Rucksack mit Antenne und Schallbögen
  recorder: svg(`<path d="M12 34 L28 34 L26 22 L14 22 Z" fill="#E9876D"/><path d="M20 22 L28 34 L26 22 Z" fill="#C96B53"/>
    <path d="M17 22 L23 6" stroke="#2C3A44" stroke-width="2" stroke-linecap="round"/>
    <circle cx="23.4" cy="5.4" r="3.4" fill="#8FD3CC"/><circle cx="22.4" cy="4.4" r="1.1" fill="#F7EEDC"/>
    <path d="M29 4 Q33 7 30.5 11.5 M32 1 Q38 7 33.5 14" fill="none" stroke="#2E7C74" stroke-width="2" stroke-linecap="round"/>`),
  // Gürtel (nichts in der Hand): Riemen mit zwei Taschen
  belt: svg(`<path d="M3 15 L37 13 L37 19 L3 21 Z" fill="#A06A36"/><path d="M3 15 L37 13 L37 15 L3 17 Z" fill="#C99256"/>
    <rect x="17" y="13" width="7" height="7" fill="none" stroke="#E8B84E" stroke-width="2"/>
    <path d="M6 19 L15 18.5 L15.5 30 L6.5 31 Z" fill="#3E9E9A"/><path d="M6 19 L15 18.5 L15 21.5 L6 22 Z" fill="#2E7C74"/>
    <path d="M26 18 L34 17.5 L34.5 28 L26.5 28.5 Z" fill="#E8B84E"/><path d="M26 18 L34 17.5 L34 20.5 L26 21 Z" fill="#C89436"/>`),
  // Futterbeutel: Säckchen mit Frucht und Blatt
  food: svg(`<path d="M9 36 C6 28 8 20 13 17 L27 17 C32 20 34 28 31 36 Z" fill="#E8B84E"/>
    <path d="M22 17 L27 17 C32 20 34 28 31 36 L24 36 C27 28 26 22 22 17 Z" fill="#C89436"/>
    <path d="M12 17 L28 17 L26 14 L14 14 Z" fill="#C89436"/><path d="M13 19 L27 19" stroke="#A06A36" stroke-width="2"/>
    <circle cx="20" cy="10" r="6" fill="#E9876D"/><path d="M14 10 A6 6 0 0 1 20 4 C17 6 16 8 16.5 13 C15 12.5 14 11.4 14 10 Z" fill="#F2A285"/>
    <path d="M20 4 L21 1.5" stroke="#2C3A44" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M20.8 2.4 C24 0 28 1 29 3.5 C26 4 23 3.8 20.8 2.4 Z" fill="#4E9A7E"/>`),
  // Locktuch: rotes Tuch am Stock
  cloth: svg(`<path d="M8 37 L14 4" stroke="#A06A36" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M14 5 C20 3 26 8 34 6 L32 22 C25 24 19 19 11.5 21 Z" fill="#D9573F"/><path d="M14 5 C20 3 26 8 34 6 L33.4 11 C26 13 20 8 13.2 10 Z" fill="#E9876D"/>`),
  // Traumlicht: Laterne
  lantern: svg(`<path d="M15 8 L25 8 L27 12 L13 12 Z" fill="#2C3A44"/><path d="M20 3 L20 8" stroke="#2C3A44" stroke-width="2"/>
    <path d="M14 12 L26 12 L27 32 L13 32 Z" fill="#F4D77E"/><path d="M20 12 L26 12 L27 32 L20 32 Z" fill="#E8B84E"/>
    <path d="M12 32 L28 32 L28 36 L12 36 Z" fill="#2C3A44"/><circle cx="20" cy="22" r="3.4" fill="#FFF7EA"/>`),
  // Leise-Sohlen: weicher Filzschuh mit dicker Polstersohle, Farbe nach Zustand: blau bereit, grün aktiv (leise), rot lädt
  soles: solesIcon('#4F8FD6', '#3A6FAE', '#BFDDF7'),
  solesOn: solesIcon('#4FAE5E', '#3A8A48', '#C4EBC8'),
  solesWait: solesIcon('#D9573F', '#B0402D', '#F5C2B6'),
  // Spurenscanner: Lupe über Fußspur
  scanner: svg(`<path d="M6 32 L10 30 M9 36 L13 34 M14 26 L18 24 M17 30 L21 28" stroke="#A06A36" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="24" cy="15" r="9" fill="#BFE3D6" stroke="#2C3A44" stroke-width="3"/><path d="M30.5 21.5 L36 27" stroke="#2C3A44" stroke-width="4" stroke-linecap="round"/>
    <path d="M19 12 A6 6 0 0 1 24 9" stroke="#F7EEDC" stroke-width="2" fill="none" stroke-linecap="round"/>`),
  // Plattform (Aufzug): Holzboden schräg von oben an drei Seilen, vorn die Reling (für den Hinweis am Bildschirmrand)
  lift: svg(`<path d="M6 25 L13 4 M34 25 L27 4 M20 18 L20 3" stroke="#B8A888" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M5 25 L20 32.5 L20 36 L5 28.5 Z" fill="#A06A36"/><path d="M35 25 L20 32.5 L20 36 L35 28.5 Z" fill="#8A5A2E"/>
    <path d="M20 17.5 L35 25 L20 32.5 L5 25 Z" fill="#C99256"/><path d="M20 17.5 L35 25 L33 25.6 L20 19.3 L7 25.6 L5 25 Z" fill="#DDAA6C"/>
    <path d="M9.5 22.8 L24.5 30.3 M15.5 19.8 L30.5 27.3" stroke="#A06A36" stroke-width="0.9" opacity="0.6"/>
    <path d="M5 21 L20 28.5 L35 21" fill="none" stroke="#8A5A2E" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M5 21 L5 25 M20 28.5 L20 32.5 M35 21 L35 25 M12.5 24.8 L12.5 28.8 M27.5 24.8 L27.5 28.8" stroke="#8A5A2E" stroke-width="1.8"/>`),
  // Robo-Papagei (Begleiter): türkiser Kopf mit Drehknopf-Auge, Hakenschnabel, Propeller
  robo: svg(`<path d="M20 4 L20 10" stroke="#7E8B95" stroke-width="2"/><path d="M20 5 L6 3.4 L6 6.2 Z M20 5 L34 6.6 L34 3.8 Z" fill="#E9876D"/>
    <circle cx="20" cy="5" r="1.8" fill="#2C3A44"/>
    <circle cx="22" cy="21" r="11" fill="#3E9E9A"/><path d="M33 21 A11 11 0 0 1 20 31.8 C25 28 27 22 26 11 A11 11 0 0 1 33 21 Z" fill="#2E7C74"/>
    <path d="M13 13 C7 13 3 17 3 22 C3 25 4 27.5 6 28.5 C6 25 8 22.5 12 22 L16 22 L16 14 Z" fill="#E9876D"/>
    <path d="M16 22 L7 24 L9 29 L16 26 Z" fill="#C96B53"/>
    <circle cx="20" cy="18" r="5.6" fill="#F7EEDC"/><circle cx="20" cy="18" r="3.8" fill="#2C3A44"/>
    <path d="M20 18 L17.6 15.6" stroke="#E8B84E" stroke-width="1.6" stroke-linecap="round"/>`),
  lock: `<svg viewBox="0 0 20 20" width="18" height="18"><path d="M6 9 L6 6 A4 4 0 0 1 14 6 L14 9" fill="none" stroke="#2C3A44" stroke-width="2"/><rect x="4" y="9" width="12" height="9" fill="#2C3A44"/></svg>`,
};
