// Ansicht etwa 360 Weltpixel hoch (wie im Zoo), auf schmalen Bildschirmen mindestens 400 breit.
// Weiter herausgezoomt (Andre 11.12.2026): PC und Tablet 0.85, Handy (kürzere Seite unter 600 px) vorerst wie bisher.
// ?zoom=0.8 usw. zum Testen, ?zoom=1 alte Ansicht
const zq = new URLSearchParams(location.search).get('zoom');
const ZOOM_K = +zq > 0.3 && +zq <= 2 ? +zq
  : !matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) >= 600 ? 0.85 : 1;
export const viewZoom = () => Math.min(window.innerHeight / 360, window.innerWidth / 400) * ZOOM_K;

// Zusätzlicher Rand der Tafeln auf dem Tablet (Andre: Knöpfe nicht so nah am Rand), in CSS-Pixeln für beide Seiten zusammen
export const edge = () => (document.body.classList.contains('touch') || matchMedia('(pointer: coarse)').matches ? 72 : 0);
