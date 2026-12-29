// Kleine Bilder für Gürtel und Aktionskarte (40×40), im flachen Stil des Spiels.
const svg = (s) => `<svg viewBox="0 0 40 40" width="40" height="40">${s}</svg>`;

// Schleichen: Ivy (Kopf wie in stil-tests/girl.cjs) schaut über das hohe Gras (Andre, 27. Dezember 2026; vorher ein Filzschuh)
const SNEAK = svg(`<g transform="translate(23.4 89) scale(.85)"><path d="M-9 -93 C-17 -96 -25 -91 -26 -82 C-27 -74 -24 -68 -19 -63 C-18.5 -65 -17.5 -66 -17 -70 C-16 -78 -14 -85 -8 -88 Z" fill="#6B4A32"/><path d="M-12 -88 C-16 -84 -18 -76 -19 -63 C-17 -67 -15.5 -72 -14 -78 C-13 -82 -11 -86 -8 -88 Z" fill="#573A28"/><circle cx="1" cy="-80" r="14" fill="#F0BE94"/><path d="M-14 -78 L-15 -88 L-11 -94 L-4 -97 L4 -97 L11 -94 L15.5 -88 L16 -79 C12 -82 6 -85 0 -90 C-3 -87 -6 -85.5 -9 -85 L-10 -77 L-13 -74 Z" fill="#6B4A32"/><path d="M-14 -79 L-15 -88 L-11 -94 L-9 -86 L-10 -77 L-13 -75 Z" fill="#573A28"/><ellipse cx="4.6" cy="-78" rx="2.1" ry="2.9" fill="#2C3A44"/><ellipse cx="11.6" cy="-78" rx="1.9" ry="2.8" fill="#2C3A44"/><circle cx="5.3" cy="-79.2" r=".8" fill="#fff"/><circle cx="12.2" cy="-79.2" r=".8" fill="#fff"/><path d="M-14.5 -88.5 L15.5 -91" stroke="#2C3A44" stroke-width="2.8"/><circle cx="2.4" cy="-91" r="4.6" fill="#8FD3CC" stroke="#2C3A44" stroke-width="2.2"/><ellipse cx="12.6" cy="-91.6" rx="3.4" ry="4.4" fill="#8FD3CC" stroke="#2C3A44" stroke-width="2.2"/><circle cx="1.2" cy="-92.4" r="1.4" fill="#F7EEDC"/></g>
    <path d="M1 38 L2 25 L6 32 L9.5 22 L13 31 L17 24 L20 31 L23.6 22.5 L27 30 L30.3 23 L33.5 30 L37.5 22.5 L39 38 Z" fill="#4FAE5E"/><path d="M1 38 L6 31 L10 36 L16 31 L21 36 L27 31 L32 36 L37 31 L39 38 Z" fill="#3A8A48"/>`);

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
  // Futter: nur die Frucht mit Blatt, ohne Beutel (Andre, 27. Dezember 2026)
  food: svg(`<circle cx="20" cy="24" r="13" fill="#E9876D"/><path d="M7 24 A13 13 0 0 1 20 11 C13.5 15.3 11.3 19.7 12.4 30.5 C9.2 29.4 7 27 7 24 Z" fill="#F2A285"/>
    <path d="M20 11.5 L21.6 5.5" stroke="#2C3A44" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M21.3 7.6 C26 2.6 33.5 4 35.8 8.6 C30 10.8 25 10.6 21.3 7.6 Z" fill="#4E9A7E"/>`),
  // Locktuch: rotes Tuch am Stock
  cloth: svg(`<path d="M8 37 L14 4" stroke="#A06A36" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M14 5 C20 3 26 8 34 6 L32 22 C25 24 19 19 11.5 21 Z" fill="#D9573F"/><path d="M14 5 C20 3 26 8 34 6 L33.4 11 C26 13 20 8 13.2 10 Z" fill="#E9876D"/>`),
  // Traumlicht: Laterne
  lantern: svg(`<path d="M15 8 L25 8 L27 12 L13 12 Z" fill="#2C3A44"/><path d="M20 3 L20 8" stroke="#2C3A44" stroke-width="2"/>
    <path d="M14 12 L26 12 L27 32 L13 32 Z" fill="#F4D77E"/><path d="M20 12 L26 12 L27 32 L20 32 Z" fill="#E8B84E"/>
    <path d="M12 32 L28 32 L28 36 L12 36 Z" fill="#2C3A44"/><circle cx="20" cy="22" r="3.4" fill="#FFF7EA"/>`),
  // Schleichen: ob es an ist, zeigt der Knopf selbst (hell türkis)
  soles: SNEAK,
  solesOn: SNEAK,
  solesWait: SNEAK,
  // Rennen: Ivys Stiefel im Sprung, dahinter Tempo-Striche
  run: svg(`<path d="M4 15 L13 15 M2 21 L11 21 M5 27 L12 27" stroke="#3E9E9A" stroke-width="2.6" stroke-linecap="round"/>
    <g transform="rotate(-14 25 22)"><path d="M17 9 L26 9 L26 20 C32 20 37 23 37.5 29 L17 29 Z" fill="#6B4A32"/><path d="M26 9 L26 20 C32 20 37 23 37.5 29 L31 29 C31 24 29 21 26 20 Z" fill="#5A3D29"/>
    <path d="M16 6 L27 6 L27 10.5 L16 10.5 Z" fill="#F1E6D0"/><path d="M16 28 L38 28 L38 32 L16 32 Z" fill="#F1E6D0"/></g>`),
  // Spurenscanner: Lupe über Fußspur
  scanner: svg(`<path d="M6 32 L10 30 M9 36 L13 34 M14 26 L18 24 M17 30 L21 28" stroke="#A06A36" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="24" cy="15" r="9" fill="#BFE3D6" stroke="#2C3A44" stroke-width="3"/><path d="M30.5 21.5 L36 27" stroke="#2C3A44" stroke-width="4" stroke-linecap="round"/>
    <path d="M19 12 A6 6 0 0 1 24 9" stroke="#F7EEDC" stroke-width="2" fill="none" stroke-linecap="round"/>`),
  // Blasenangel (plan.md 5.7): Rute schräg, Schnur, türkise Köderkapsel in einer Wasserblase
  rod: svg(`<path d="M5 36 L30 5" stroke="#6B4A2E" stroke-width="2.6" stroke-linecap="round"/><path d="M8 32 L12 27" stroke="#3E9E9A" stroke-width="4" stroke-linecap="round"/>
    <circle cx="11" cy="31" r="2.6" fill="#2C3A44"/><path d="M30 5 Q34 14 31 23" fill="none" stroke="#2C3A44" stroke-width="1" opacity=".7"/>
    <circle cx="30" cy="29" r="8" fill="#8FD3E8" opacity=".55" stroke="#4F8FD6" stroke-width="1.6"/>
    <path d="M27 28 L30 24 L33 28 L30 32 Z" fill="#3E9E9A"/><circle cx="30" cy="24" r="1.6" fill="#E9876D"/>
    <ellipse cx="26.5" cy="25.5" rx="2.4" ry="1.3" fill="#FFFFFF" opacity=".8"/>`),
  // Plattform (Aufzug): Holzboden schräg von oben an drei Seilen, vorn die Reling (für den Hinweis am Bildschirmrand)
  lift: svg(`<path d="M6 25 L13 4 M34 25 L27 4 M20 18 L20 3" stroke="#B8A888" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M5 25 L20 32.5 L20 36 L5 28.5 Z" fill="#A06A36"/><path d="M35 25 L20 32.5 L20 36 L35 28.5 Z" fill="#8A5A2E"/>
    <path d="M20 17.5 L35 25 L20 32.5 L5 25 Z" fill="#C99256"/><path d="M20 17.5 L35 25 L33 25.6 L20 19.3 L7 25.6 L5 25 Z" fill="#DDAA6C"/>
    <path d="M9.5 22.8 L24.5 30.3 M15.5 19.8 L30.5 27.3" stroke="#A06A36" stroke-width="0.9" opacity="0.6"/>
    <path d="M5 21 L20 28.5 L35 21" fill="none" stroke="#8A5A2E" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M5 21 L5 25 M20 28.5 L20 32.5 M35 21 L35 25 M12.5 24.8 L12.5 28.8 M27.5 24.8 L27.5 28.8" stroke="#8A5A2E" stroke-width="1.8"/>`),
  // Robo-Elster (Begleiter): blauschwarzer Kopf mit Drehknopf-Auge, Schnabel und Halsband in Koralle
  magpie: svg(`<path d="M13 31 Q24 25 35 29 L36 38 L12 38 Z" fill="#F7EEDC"/><circle cx="24" cy="18" r="13" fill="#33486B"/><path d="M20 7.4 Q29 6 33.4 13" stroke="#4F8FD6" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M13 29.6 Q24 34.6 35.4 27.4 L36 31.6 Q24 38.6 12.6 33.6 Z" fill="#E9876D"/><path d="M13.6 15.6 L0.8 21.4 L13 22 Z" fill="#E9876D"/><path d="M4 21.5 L13 22 L13.6 25 Z" fill="#C96B53"/>
    <circle cx="21" cy="16.6" r="5.8" fill="#F7EEDC"/><circle cx="21" cy="16.6" r="4.2" fill="#2C3A44"/><path d="M21 16.6 L18 14.4" stroke="#8FD3CC" stroke-width="1.6" stroke-linecap="round"/>`),
  // Hover-Hörnchen (Begleiter): grauer Kopf mit Fliegerbrille, buschiger Schwanz mit ockerfarbener Spitze
  squirrel: svg(`<path d="M14 37 Q0 30 3 17 Q4 9 1 5 Q13 1 14 13 Q14 22 20 28 Z" fill="#3B4F63"/><path d="M3.4 14 Q4 9 1 5 Q13 1 14 13 Q8 10 3.4 14 Z" fill="#E8B84E"/>
    <path d="M15 14 L16 3 L23 8.6 Z M26 8.6 L32 2 L34 13 Z" fill="#7E8B95"/><ellipse cx="25" cy="21" rx="13" ry="12" fill="#A3AFB8"/><ellipse cx="32" cy="26" rx="7" ry="5.4" fill="#F7EEDC"/>
    <rect x="33" y="30" width="4" height="4" rx="0.8" fill="#fff"/><circle cx="38" cy="23.4" r="2" fill="#2C3A44"/><path d="M12.6 17 L36 16" stroke="#2C3A44" stroke-width="3.2"/>
    <circle cx="27.6" cy="17.6" r="6.6" fill="#C89436"/><circle cx="27.6" cy="17.6" r="4.8" fill="#8FD3CC"/><circle cx="28.6" cy="18" r="2.7" fill="#2C3A44"/><circle cx="26" cy="15.8" r="1.3" fill="#fff"/>`),
  // Robo-Faultier (Begleiter): türkiser Kopf, helle Maske, dunkle Augenstreifen, gähnt
  sloth: svg(`<path d="M17 8 L16 3 M22 8 L23.5 2.5" stroke="#7E8B95" stroke-width="2" stroke-linecap="round"/><ellipse cx="20" cy="21" rx="16.5" ry="14" fill="#3E9E9A"/>
    <path d="M24 7.5 A16.5 14 0 0 1 32 30.5 Q34 17 24 7.5 Z" fill="#2E7C74"/><ellipse cx="20" cy="22.5" rx="12.6" ry="11" fill="#F7EEDC"/>
    <ellipse cx="12.6" cy="21" rx="6.4" ry="3.8" fill="#2E7C74" transform="rotate(-24 12.6 21)"/><ellipse cx="27.4" cy="21" rx="6.4" ry="3.8" fill="#2E7C74" transform="rotate(24 27.4 21)"/>
    <path d="M11 20 Q14 23.4 17 20 M23 20 Q26 23.4 29 20" stroke="#F7EEDC" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <ellipse cx="20" cy="23" rx="2.4" ry="1.6" fill="#E9876D"/><ellipse cx="20" cy="29" rx="3.4" ry="3.6" fill="#2C3A44"/><ellipse cx="20" cy="31" rx="2" ry="1.4" fill="#E9876D"/>`),
  // Robo-Hund (Begleiter): türkiser Kopf mit Drehknopf-Auge, Spitzohr, cremefarbene Schnauze mit Nase in Koralle
  dog: svg(`<path d="M24 12 L28 2 L32 13 Z" fill="#3E9E9A"/><path d="M28 2 L32 13 L29.5 12.5 Z" fill="#2E7C74"/>
    <circle cx="23" cy="21" r="12" fill="#3E9E9A"/><path d="M35 21 A12 12 0 0 1 23 33 C29 29 31 22 29 10.5 A12 12 0 0 1 35 21 Z" fill="#2E7C74"/>
    <path d="M13 22 L4 23.5 C1.5 24 1.5 30 4 30.4 L17 31.5 Z" fill="#F7EEDC"/><path d="M5 26 L13 26 M5.5 28.4 L13.5 28.4" stroke="#E3D6BC" stroke-width="1.2"/>
    <circle cx="3.4" cy="24.6" r="2.8" fill="#E9876D"/>
    <circle cx="21" cy="19" r="5.4" fill="#F7EEDC"/><circle cx="21" cy="19" r="3.9" fill="#2C3A44"/><path d="M21 19 L18.2 16.6" stroke="#8FD3CC" stroke-width="1.6" stroke-linecap="round"/>`),
  // Pfote: versteckte Stelle des Robo-Hunds (Randpfeil bei der Spürnase)
  paw: svg(`<ellipse cx="20" cy="25" rx="8" ry="6.5" fill="#2E7C74"/><ellipse cx="11" cy="15" rx="3" ry="3.8" fill="#2E7C74"/>
    <ellipse cx="17" cy="11" rx="3" ry="3.8" fill="#2E7C74"/><ellipse cx="23" cy="11" rx="3" ry="3.8" fill="#2E7C74"/><ellipse cx="29" cy="15" rx="3" ry="3.8" fill="#2E7C74"/>`),
  // Robo-Papagei (Begleiter): türkiser Kopf mit Drehknopf-Auge, Hakenschnabel, Propeller
  robo: svg(`<path d="M20 4 L20 10" stroke="#7E8B95" stroke-width="2"/><path d="M20 5 L6 3.4 L6 6.2 Z M20 5 L34 6.6 L34 3.8 Z" fill="#E9876D"/>
    <circle cx="20" cy="5" r="1.8" fill="#2C3A44"/>
    <circle cx="22" cy="21" r="11" fill="#3E9E9A"/><path d="M33 21 A11 11 0 0 1 20 31.8 C25 28 27 22 26 11 A11 11 0 0 1 33 21 Z" fill="#2E7C74"/>
    <path d="M13 13 C7 13 3 17 3 22 C3 25 4 27.5 6 28.5 C6 25 8 22.5 12 22 L16 22 L16 14 Z" fill="#E9876D"/>
    <path d="M16 22 L7 24 L9 29 L16 26 Z" fill="#C96B53"/>
    <circle cx="20" cy="18" r="5.6" fill="#F7EEDC"/><circle cx="20" cy="18" r="3.8" fill="#2C3A44"/>
    <path d="M20 18 L17.6 15.6" stroke="#E8B84E" stroke-width="1.6" stroke-linecap="round"/>`),
  // Boni aus der Versorgungskapsel (src/supply.js)
  // Flinke Schuhe: Stiefel mit Tempostrichen
  bonusSwift: svg(`<path d="M3 15 L11 15 M1 21 L10 21 M4 27 L11 27" stroke="#8FD3CC" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M16 7 L26 7 L26 18 C32 19 36 23 36.5 29 L15 29 Z" fill="#E9876D"/><path d="M15 4 L27 4 L27 9 L15 9 Z" fill="#C96B53"/>
    <path d="M13 28 L38 28 C39.5 31 38.5 35 35 35 L15.5 35 C12.5 35 11.8 31 13 28 Z" fill="#2C3A44"/>
    <path d="M26 18 L22 21 M27.5 21.5 L23.5 24.5" stroke="#F7EEDC" stroke-width="1.8" stroke-linecap="round"/>`),
  // Echo: Note, dahinter zwei schwächere Echos
  bonusEcho: svg(`<path d="M9 12 Q4 20 9 28 M5 9 Q-1 20 5 31" fill="none" stroke="#8FD3CC" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
    <path d="M31 12 Q36 20 31 28 M35 9 Q41 20 35 31" fill="none" stroke="#8FD3CC" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
    <path d="M20 8 L27 6 L27 11 L20 13 Z" fill="#2E7C74"/><path d="M20 8 L20 26" stroke="#2E7C74" stroke-width="2.6"/>
    <ellipse cx="17" cy="27" rx="5" ry="4" fill="#3E9E9A" transform="rotate(-20 17 27)"/>`),
  // Köder: Frucht auf einem Blatt, darum türkise Duftwellen
  bonusLure: svg(`<path d="M8 13 Q4 20 8 27 M32 13 Q36 20 32 27" fill="none" stroke="#8FD3CC" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M10 31 C13 24 22 23 30 27 C24 33 15 34 10 31 Z" fill="#4FAE5E"/><path d="M12 30.5 C17 28 23 27.5 28 27.5" stroke="#3A8A48" stroke-width="1.4" fill="none"/>
    <circle cx="20" cy="18" r="7.5" fill="#E9876D"/><path d="M12.5 18 A7.5 7.5 0 0 1 20 10.5 C16.5 13 15.5 16 16.3 21.5 C14 21 12.5 19.8 12.5 18 Z" fill="#F2A285"/>
    <path d="M20 10.5 L22 7" stroke="#2C3A44" stroke-width="1.4" stroke-linecap="round"/>`),
  // Funkenfang: Energie-Kristall mit Funken drumherum
  bonusSparks: svg(`<path d="M20 9 L30 15 L30 28 L20 34 L10 28 L10 15 Z" fill="#E8B84E"/><path d="M20 9 L30 15 L30 28 L20 34 Z" fill="#C89436"/>
    <path d="M15 16 L20 13 L20 18 Z" fill="#F7E2A6"/>
    <path d="M5 6 L6.5 9.5 L10 11 L6.5 12.5 L5 16 L3.5 12.5 L0 11 L3.5 9.5 Z M35 4 L36.2 6.8 L39 8 L36.2 9.2 L35 12 L33.8 9.2 L31 8 L33.8 6.8 Z M34 27 L35 29.5 L37.5 30.5 L35 31.5 L34 34 L33 31.5 L30.5 30.5 L33 29.5 Z" fill="#3E9E9A"/>`),
  // Scanner-Verstärker: Armscanner mit weiten Wellen
  bonusScan: svg(`<path d="M22 12 Q30 20 22 28 M27 8 Q38 20 27 32" fill="none" stroke="#8FD3CC" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="4" y="13" width="14" height="14" rx="3" fill="#2C3A44"/><rect x="7" y="16" width="8" height="8" rx="1.5" fill="#3E9E9A"/>
    <path d="M9 20 L13 20" stroke="#F7EEDC" stroke-width="1.6" stroke-linecap="round"/>`),
  // Tierradar: Pfote, darunter ein ablaufender Balken
  bonusRadar: svg(`<ellipse cx="20" cy="19" rx="6.5" ry="5.5" fill="#E9876D"/>
    <circle cx="11.5" cy="11.5" r="3" fill="#E9876D"/><circle cx="17" cy="7.5" r="3" fill="#E9876D"/><circle cx="23" cy="7.5" r="3" fill="#E9876D"/><circle cx="28.5" cy="11.5" r="3" fill="#E9876D"/>
    <rect x="6" y="29" width="28" height="6" rx="3" fill="#2C3A44"/><rect x="7.5" y="30.5" width="16" height="3" rx="1.5" fill="#4FAE5E"/>`),
  // Versorgungskapsel am Fallschirm (Hinweis am Bildschirmrand)
  drop: svg(`<path d="M4 15 C6 6 13 2 20 2 C27 2 34 6 36 15 Z" fill="#E9876D"/><path d="M20 2 C24 4 26 9 26 15 L14 15 C14 9 16 4 20 2 Z" fill="#FBF3E4"/>
    <path d="M5 15 L15 27 M35 15 L25 27 M14 15 L17 27 M26 15 L23 27" stroke="#7E8B95" stroke-width="1.2"/>
    <path d="M13 27 L27 27 L27 37 L13 37 Z" fill="#FBF3E4"/><path d="M20 27 L27 27 L27 37 L20 37 Z" fill="#E3D6BC"/>
    <path d="M13 30.5 L27 30.5 L27 33 L13 33 Z" fill="#3E9E9A"/><circle cx="20" cy="26" r="1.8" fill="#E8B84E"/>`),
  // Wetter auf den Karten der Lichtungswahl
  sun: svg(`<path d="M20 3 L22 9 L18 9 Z M20 37 L22 31 L18 31 Z M3 20 L9 18 L9 22 Z M37 20 L31 18 L31 22 Z M8 8 L13.5 11 L11 13.5 Z
    M32 32 L26.5 29 L29 26.5 Z M32 8 L29 13.5 L26.5 11 Z M8 32 L11 26.5 L13.5 29 Z" fill="#E8B84E"/>
    <circle cx="20" cy="20" r="8.5" fill="#E8B84E"/><path d="M20 11.5 A8.5 8.5 0 0 0 20 28.5 Z" fill="#F2CC6E"/>`),
  changeable: svg(`<path d="M15 3 L16.6 7.5 L13.4 7.5 Z M3 15 L7.5 13.4 L7.5 16.6 Z M6.5 6.5 L10.6 8.8 L8.8 10.6 Z M23.5 6.5 L21.2 10.6 L19.4 8.8 Z" fill="#E8B84E"/>
    <circle cx="15" cy="15" r="6.5" fill="#E8B84E"/>
    <path d="M10 33 C5 33 4 26 9.5 25 C10 19 18 17 21 22 C24 17.5 33 19 32 25.5 C37 26 37 33 32 33 Z" fill="#FBF3E4" stroke="#7E8B95" stroke-width="1.6"/>`),
  rain: svg(`<path d="M9 24 C3 24 3 16 9 15.5 C9.5 8.5 19 6 22 12 C25 7 35 9 33.5 16.5 C38.5 17 38 24 33 24 Z" fill="#9AAAB4"/>
    <path d="M9 24 C3 24 3 16 9 15.5 C11 19 30 20 33 24 Z" fill="#7E8B95"/>
    <path d="M12 28 L10 34 M20 28 L18 36 M28 28 L26 34" stroke="#3E9E9A" stroke-width="2.4" stroke-linecap="round"/>`),
  fog: svg(`<path d="M5 12 L29 12 M10 19 L36 19 M4 26 L28 26 M12 33 L34 33" stroke="#9AAAB4" stroke-width="3.6" stroke-linecap="round"/>`),
  snow: svg(`<path d="M9 20 C3 20 3 12 9 11.5 C9.5 4.5 19 2 22 8 C25 3 35 5 33.5 12.5 C38.5 13 38 20 33 20 Z" fill="#9AAAB4"/>
    <path d="M9 20 C3 20 3 12 9 11.5 C11 15 30 16 33 20 Z" fill="#7E8B95"/>
    <path d="M12 25 L12 31 M9.4 26.5 L14.6 29.5 M9.4 29.5 L14.6 26.5 M27 27 L27 33 M24.4 28.5 L29.6 31.5 M24.4 31.5 L29.6 28.5 M19.5 31 L19.5 37 M16.9 32.5 L22.1 35.5 M16.9 35.5 L22.1 32.5" stroke="#5E9FC0" stroke-width="1.8" stroke-linecap="round"/>`),
  night: svg(`<path d="M25 5 C15 6 8 13 8 22 C8 30 15 36 23 36 C29 36 33 33 36 28 C27 30 19 24 19 15 C19 11 21 7 25 5 Z" fill="#3D4F7C"/>
    <path d="M25 5 C21 7 19 11 19 15 C19 24 27 30 36 28 C34 31 31 33 28 34 C20 33 14 26 15 17 C15 12 19 7 25 5 Z" fill="#2C3A60"/>
    <path d="M31 9 L32 11.5 L34.5 12.5 L32 13.5 L31 16 L30 13.5 L27.5 12.5 L30 11.5 Z" fill="#E8B84E"/>`),
  // Bernstein (Rucksack und Vorrat, plan.md 3b.1b): runder Tropfen, honigfarben, mit Lichtpunkt
  amber: svg(`<path d="M20 4 C29 11 34 19 33 26 C32 33 26 37 20 37 C14 37 8 33 7 26 C6 19 11 11 20 4 Z" fill="#E0962E"/>
    <path d="M20 4 C29 11 34 19 33 26 C32 33 26 37 20 37 Z" fill="#C77A1E"/><ellipse cx="15" cy="21" rx="3.5" ry="6" fill="#F6CC7A" transform="rotate(20 15 21)"/>`),
  // Zeitenergie: Bernstein-Kristall (gespeicherte Zeit, plan.md 3b.1)
  energy: svg(`<path d="M20 3 L33 11 L33 29 L20 37 L7 29 L7 11 Z" fill="#E8B84E"/><path d="M20 3 L33 11 L33 29 L20 37 Z" fill="#C89436"/>
    <path d="M20 20 L33 29 L20 37 L7 29 Z" fill="#B07A2A" opacity=".55"/><path d="M13 13 L20 9 L20 16 Z" fill="#F7E2A6"/>`),
  // Graben (Fundstelle): kleiner Spaten im Erdhügel
  // Hand hinhalten (Elefantenvogel bei Nacht): offene Hand, Handfläche nach oben
  // Fackel (Bärenhöhle): schräger Stock, dunkle Wicklung, Flamme
  torch: svg(`<path d="M11 35 L14 36.5 L23.5 18.5 L20.5 17 Z" fill="#8A5E36"/><path d="M18.6 13.6 L25.6 17.2 L23.6 21 L16.6 17.4 Z" fill="#4A3A30"/>
    <path d="M22.5 15 C16.5 13 17.5 7 21.5 2.5 C21.5 6.5 24.5 6 25.5 9 C26.5 6 29.5 8 28.5 11 C27.5 14 25.5 15.5 22.5 15 Z" fill="#E8562A"/>
    <path d="M23 13.5 C20 12 21 8.5 23 7 C23 9.5 25 9 25.5 11 C25.5 12.5 24.5 13.8 23 13.5 Z" fill="#FFD65A"/>`),
  hand: svg(`<path d="M6 26 C10 22 16 22 20 23 L33 22 C35 22 35 25 33 25.5 L24 26.5 L31 27 C33.5 27.2 33.5 30.2 31 30.2 L20 31 C14 31 9 30 6 30 Z" fill="#E9B08F"/>
    <path d="M6 30 C9 30 14 31 20 31 L31 30.2 C32.6 30.2 33.3 29 33 28 C31 29.6 22 29.4 20 29.4 C14 29.4 9 28.6 6 28 Z" fill="#C98E70"/>
    <path d="M2 24 L7 24 L7 32 L2 32 Z" fill="#3E9E9A"/>`),
  // Lupe (Hinweis untersuchen): türkiser Ring, Glas, Griff
  lens: svg(`<path d="M24 24 L35 35" stroke="#A06A36" stroke-width="5" stroke-linecap="round"/><circle cx="17" cy="17" r="11" fill="#CDEFEA"/>
    <circle cx="17" cy="17" r="11" fill="none" stroke="#3FC1B0" stroke-width="4"/><path d="M11 14 C12 11 14 10 17 9.5" stroke="#FFFFFF" stroke-width="2.2" fill="none" stroke-linecap="round"/>`),
  // Köderfisch (Outback, fürs Landkrokodil): silberner Fisch, Blick nach links
  // Trockenfisch (Futter in der Bärenhöhle)
  // Rübe (Eiszeit) und Beeren (Australien), src/food.js
  foodBeet: svg(`<path transform="translate(20 16) rotate(-34)" d="M0 0 Q-4 -7.700000000000001 0 -14 Q4 -7.700000000000001 0 0 Z" fill="#2E7C74"/><path transform="translate(20 16) rotate(32)" d="M0 0 Q-4 -7.700000000000001 0 -14 Q4 -7.700000000000001 0 0 Z" fill="#4E9A7E"/><path transform="translate(20 16) rotate(-2)" d="M0 0 Q-4 -8.25 0 -15 Q4 -8.25 0 0 Z" fill="#8DBB6A"/><path d="M7 23 C7 16 13 13 20 13 C27 13 33 16 33 23 C33 31 26 35 21 38 C14 35 7 31 7 23 Z" fill="#EADBC0"/><path d="M7 23 C7 16 13 13 20 13 C27 13 33 16 33 23 Q27 27 20 24.6 Q13 22.4 7 23 Z" fill="#A8527E"/><path d="M10.6 20 Q12.4 16 17.4 15.4" stroke="#D07FA6" stroke-width="2.2" fill="none" stroke-linecap="round"/>`),
  foodBerry: svg(`<path transform="translate(16 19) rotate(-62)" d="M0 0 Q-5 -9.350000000000001 0 -17 Q5 -9.350000000000001 0 0 Z" fill="#2E7C74"/><path transform="translate(24 19) rotate(58)" d="M0 0 Q-5 -9.350000000000001 0 -17 Q5 -9.350000000000001 0 0 Z" fill="#4E9A7E"/><path transform="translate(20 16) rotate(4)" d="M0 0 Q-5 -7.700000000000001 0 -14 Q5 -7.700000000000001 0 0 Z" fill="#8DBB6A"/><circle cx="10.6" cy="29" r="6.4" fill="#7C3F86"/><circle cx="8.6" cy="26.8" r="1.7" fill="#fff" opacity="0.7"/><circle cx="29.4" cy="29" r="6.4" fill="#7C3F86"/><circle cx="27.4" cy="26.8" r="1.7" fill="#fff" opacity="0.7"/><circle cx="20" cy="30" r="6.4" fill="#A9529E"/><circle cx="18" cy="27.8" r="1.7" fill="#fff" opacity="0.7"/><circle cx="15" cy="20.4" r="6.4" fill="#A9529E"/><circle cx="13" cy="18.2" r="1.7" fill="#fff" opacity="0.7"/><circle cx="25.4" cy="20.4" r="6.4" fill="#8E468F"/><circle cx="23.4" cy="18.2" r="1.7" fill="#fff" opacity="0.7"/>`),
  foodFish: svg(`<g transform="rotate(-14 20 20)"><path d="M33 20 L39 13 L38 20 L39 27 Z" fill="#9A6E44"/><path d="M4 20 C9 12 25 11 33 20 C25 29 9 28 4 20 Z" fill="#B98A5A"/><path d="M9 18 C15 14 23 14 29 18" fill="none" stroke="#DDBB8A" stroke-width="2"/><path d="M14 25 L16 19 M19 26 L21 19 M24 25 L25.5 20" stroke="#8A5F3A" stroke-width="1.4" opacity="0.7"/><circle cx="10" cy="19" r="1.6" fill="#2C3A44"/></g>`),
  bait: svg(`<path d="M31 20 L38 13 L37 20 L38 27 Z" fill="#6E7E78"/><path d="M4 21 L9 14 L18 11 L28 13 L32 20 L28 26 L18 29 L9 27 Z" fill="#B4BEBA"/>
    <path d="M9 14 L18 11 L28 13 L32 20 L6 19 Z" fill="#7E8A86"/><path d="M15 12 L18 7 L24 8 L25 12 Z" fill="#6E7E78"/>
    <circle cx="10.5" cy="18" r="2.2" fill="#E87A4A"/><circle cx="10.2" cy="18" r="1.1" fill="#2C3A44"/><path d="M4 21 L11 22.5" stroke="#2C3A44" stroke-width="1.2"/>`),
  // Handschaufel (Werkzeug Australien): Griff, Blatt schräg
  shovel: svg(`<path d="M27 4 L31 6 L24 19 L20 17 Z" fill="#A06A36"/><path d="M19 15 L26 19 L24.5 21.5 L17.5 17.5 Z" fill="#7E8B95"/>
    <path d="M17 17 L25 21.5 L19 33 L12 34 L11 27 Z" fill="#9AAAB4"/><path d="M17 17 L21 19.3 L15 33.5 L12 34 L11 27 Z" fill="#C3CDD3"/>`),
  dig: svg(`<path d="M4 34 L12 26 L22 24 L32 27 L37 34 Z" fill="#B98A57"/><path d="M22 24 L32 27 L37 34 L26 34 Z" fill="#94683D"/>
    <path d="M24 4 L27 5 L21 23 L18 22 Z" fill="#A06A36"/><path d="M15 20 L24 23 L21 31 L13 28 Z" fill="#9AAAB4"/>
    <path d="M15 20 L19.5 21.5 L17 29.5 L13 28 Z" fill="#C3CDD3"/><path d="M22 3 L29 5.4 L28.4 7.4 L21.4 5 Z" fill="#2C3A44"/>`),
  // Würfel (neu würfeln)
  die: `<svg viewBox="0 0 24 24" width="24" height="24"><rect x="2.5" y="2.5" width="19" height="19" rx="3" fill="#FBF3E4" stroke="#2C3A44" stroke-width="2.2"/>
    <circle cx="8" cy="8" r="1.9" fill="#2C3A44"/><circle cx="16" cy="16" r="1.9" fill="#2C3A44"/><circle cx="12" cy="12" r="1.9" fill="#2C3A44"/></svg>`,
  pin: svg(`<rect x="5" y="6" width="30" height="24" fill="#8A6A48"/><rect x="7" y="8" width="26" height="20" fill="#B98A5A"/>
    <rect x="9" y="10" width="8" height="10" fill="#F7EEDC"/><rect x="19" y="12" width="8" height="10" fill="#F2E4A6"/><rect x="13" y="18" width="8" height="8" fill="#CFE7E0"/>
    <circle cx="13" cy="10.5" r="1.6" fill="#E9876D"/><circle cx="23" cy="12.5" r="1.6" fill="#E9876D"/><circle cx="17" cy="18.5" r="1.6" fill="#E9876D"/>`),
  wissen: svg(`<path d="M6 8 L19 10 L19 33 L6 31 Z" fill="#3E9E9A"/><path d="M34 8 L21 10 L21 33 L34 31 Z" fill="#2E7C74"/>
    <path d="M8 10.5 L17.5 12 L17.5 30.5 L8 29 Z M32 10.5 L22.5 12 L22.5 30.5 L32 29 Z" fill="#F7EEDC"/>
    <path d="M10 15 L16 16 M10 19 L16 20 M10 23 L14 23.6 M24 16 L30 15 M24 20 L30 19 M24 24 L28 23.4" stroke="#7D8FA3" stroke-width="1.2"/>`),
  wrench: svg(`<path d="M11 31 L24 18" stroke="#5D6F7A" stroke-width="5" stroke-linecap="round"/><circle cx="27" cy="14" r="7" fill="#5D6F7A"/>
    <path d="M27 14 L33 8" stroke="#F7EEDC" stroke-width="4.5" stroke-linecap="round"/><circle cx="11" cy="31" r="2" fill="#E8B84E"/>`),
  // Namen würfeln (flacher Würfel, schräg)
  dice: `<svg viewBox="0 0 40 40"><rect x="8" y="8" width="24" height="24" fill="#FFF7EA" stroke="#2C3A44" stroke-width="3" transform="rotate(-8 20 20)"/>`
    + [[14, 14], [26, 14], [20, 20], [14, 26], [26, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#2C3A44" transform="rotate(-8 20 20)"/>`).join('') + '</svg>',
  heart: `<svg viewBox="0 0 40 40"><circle cx="14" cy="15" r="8" fill="#E9876D"/><circle cx="26" cy="15" r="8" fill="#E9876D"/><path d="M6.5 18 L33.5 18 L20 33 Z" fill="#E9876D"/><circle cx="12" cy="13" r="2.6" fill="#F7B9A6"/></svg>`,
  eggMark: '<svg viewBox="0 0 12 14" width="10" height="12"><path d="M6 1 C9.5 1 11 7 11 9 C11 11.8 8.8 13 6 13 C3.2 13 1 11.8 1 9 C1 7 2.5 1 6 1 Z" fill="#F2E8D2" stroke="#2C3A44" stroke-width="1.2"/></svg>',
  egg: `<svg viewBox="0 0 40 40"><ellipse cx="20" cy="34" rx="13" ry="3.5" fill="#C9A85A"/><path d="M20 5 C29 5 32 20 32 25 C32 32 27 36 20 36 C13 36 8 32 8 25 C8 20 11 5 20 5 Z" fill="#F2E8D2"/><path d="M9 26 C12 33 28 33 31 26 C30 32 26 36 20 36 C14 36 10 32 9 26 Z" fill="#D8CCB2"/><ellipse cx="15" cy="14" rx="3" ry="4.5" fill="#FFFFFF" opacity="0.7"/></svg>`,
  ball: `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="#4A90C8"/><rect x="7" y="17" width="26" height="5" fill="#FFF7EA"/><circle cx="20" cy="19.5" r="4" fill="#E8B84E"/></svg>`,
  lock: `<svg viewBox="0 0 20 20" width="18" height="18"><path d="M6 9 L6 6 A4 4 0 0 1 14 6 L14 9" fill="none" stroke="#2C3A44" stroke-width="2"/><rect x="4" y="9" width="12" height="9" fill="#2C3A44"/></svg>`,
};
