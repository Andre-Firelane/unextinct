// Ansicht etwa 360 Weltpixel hoch (wie im Zoo), auf schmalen Bildschirmen mindestens 400 breit.
export const viewZoom = () => Math.min(window.innerHeight / 360, window.innerWidth / 400);
