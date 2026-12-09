// Ansicht etwa 360 Weltpixel hoch (wie im Zoo), auf schmalen Bildschirmen mindestens 400 breit.
export const viewZoom = () => Math.min(window.innerHeight / 360, window.innerWidth / 400);

// Zusätzlicher Rand der Tafeln auf dem Tablet (Andre: Knöpfe nicht so nah am Rand), in CSS-Pixeln für beide Seiten zusammen
export const edge = () => (document.body.classList.contains('touch') || matchMedia('(pointer: coarse)').matches ? 72 : 0);
