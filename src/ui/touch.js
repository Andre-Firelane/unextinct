// Tablet-Steuerung (wie im Zoo): Joystick in der linken Bildschirmhälfte, er erscheint dort, wo der Finger aufsetzt.
// Laufen nur damit, Tippen ins Bild lässt Ivy nicht hinlaufen (die Szenen fragen pointer.wasTouch ab); die Aktionskarte
// ist der Aktionsknopf. Kurzes Tippen in der Joystick-Hälfte schließt nur einen offenen Gürtel. Erscheint erst, wenn der Bildschirm berührt wird
// (body.touch); am PC ändert sich nichts. Beim ersten Tippen geht das Spiel ins Vollbild (quer); Knopf unten links.
import { t } from '../text.js';

// Symbole des Vollbild-Knopfs: Ecken nach außen (Vollbild an) bzw. nach innen (wieder aus), wie im Zoo
const ICON = (d) => `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#2C3A44" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICON_EXPAND = ICON('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>');
const ICON_SHRINK = ICON('<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>');
const RADIUS = 55;       // so weit (CSS-Pixel) lässt sich der Knopf ziehen
const DEADZONE = 0.15;   // kleine Ausschläge zählen nicht
const TAP_MS = 300, TAP_PX = 12;   // so kurz und so ruhig ist ein Tippen statt Laufen

// Laufrichtung vom Joystick: x/y zwischen -1 und 1 (Bildschirmrichtung), 0/0 = steht
export const stick = { x: 0, y: 0 };

// Richtung für inputDir der Szenen: null, wenn der Joystick ruht
export function stickDir() {
  const l = Math.hypot(stick.x, stick.y);
  if (!l) return null;
  const k = Math.min(1, 0.35 + l) / l;     // schon ein kleiner Ausschlag läuft zügig, voll ausgelenkt volle Geschwindigkeit
  return { x: stick.x * k, y: stick.y * k };
}

let game = null;
export function setupTouch(g) {
  game = g;
  const ui = document.getElementById('ui');
  const zone = document.createElement('div');
  zone.id = 'stick-zone';
  const base = document.createElement('div');
  base.id = 'stick';
  base.innerHTML = '<i></i>';
  const knob = base.firstChild;
  zone.append(base);
  ui.prepend(zone);                        // zuerst: alle Karten und Tafeln liegen darüber

  window.addEventListener('touchstart', () => document.body.classList.add('touch'), { once: true, passive: true });
  window.addEventListener('contextmenu', (e) => e.preventDefault());

  // Vollbild: beim ersten Tippen von selbst (Chrome erlaubt es erst beim Loslassen des Fingers), dazu der Knopf unten
  // links (auch am PC): an bzw. wieder aus. Mit dem Knopf beendet: dann nicht bei jedem Tippen wieder ins Vollbild.
  const root = document.documentElement;
  const request = root.requestFullscreen?.bind(root) ?? root.webkitRequestFullscreen?.bind(root);
  const isFull = () => !!(document.fullscreenElement ?? document.webkitFullscreenElement);
  let leftOnPurpose = false;
  const enter = () => {
    if (!request || isFull() || leftOnPurpose) return;
    Promise.resolve(request({ navigationUI: 'hide' })).then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
  };
  window.addEventListener('touchend', enter);
  if (request) {
    const btn = document.createElement('div');
    btn.className = 'fullbtn';
    btn.innerHTML = '<div class="shadow"></div><div class="box"></div><span class="ico"></span>';
    const mark = () => {
      btn.querySelector('.ico').innerHTML = isFull() ? ICON_SHRINK : ICON_EXPAND;
      btn.title = isFull() ? t('fullOff') : t('fullOn');
    };
    mark();
    document.addEventListener('fullscreenchange', mark);
    document.addEventListener('webkitfullscreenchange', mark);
    btn.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isFull()) { leftOnPurpose = true; (document.exitFullscreen ?? document.webkitExitFullscreen)?.call(document); }
      else { leftOnPurpose = false; enter(); }
    });
    ui.append(btn);
  }

  let id = null, origin = null, downAt = 0, wander = 0;
  const move = (e) => {
    let dx = e.clientX - origin.x, dy = e.clientY - origin.y;
    const d = Math.hypot(dx, dy);
    wander = Math.max(wander, d);
    if (d > RADIUS) { dx = dx / d * RADIUS; dy = dy / d * RADIUS; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    if (Math.min(1, d / RADIUS) < DEADZONE) { stick.x = 0; stick.y = 0; }
    else { stick.x = dx / RADIUS; stick.y = dy / RADIUS; }
  };
  const release = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    if (e.type === 'pointerup' && wander < TAP_PX && e.timeStamp - downAt < TAP_MS) tap(e.clientX, e.clientY);
    stick.x = 0; stick.y = 0;
    base.classList.remove('show');
    knob.style.transform = '';
  };
  // Ein neuer Finger übernimmt immer: ging das Loslassen des alten verloren (Vollbild-Wechsel, Fenster drüber), hing
  // der Joystick sonst für immer und Ivy lief nicht mehr (Tablet, 9. Dezember 2026)
  const reset = () => { id = null; stick.x = 0; stick.y = 0; base.classList.remove('show'); knob.style.transform = ''; };
  zone.addEventListener('pointerdown', (e) => {
    // Zwischensequenz (Zeitsprung, Übergang, Tal): Tippen überspringt, auch in dieser Hälfte (Andre 11.12.2026: ging
    // auf dem Tablet nicht, die Zone fing jedes Tippen ab)
    const cut = game && game.scene.getScenes(true).find((s) => s.skipCut);
    if (cut) { e.preventDefault(); cut.skipCut(); return; }
    if (id !== null) { try { zone.releasePointerCapture(id); } catch { /* schon weg */ } reset(); }
    e.preventDefault();
    id = e.pointerId;
    zone.setPointerCapture(id);
    origin = { x: e.clientX, y: e.clientY };
    downAt = e.timeStamp; wander = 0;
    base.style.left = `${origin.x}px`;
    base.style.top = `${origin.y}px`;
    base.classList.add('show');
    move(e);
  });
  zone.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
  zone.addEventListener('pointerup', release);
  zone.addEventListener('pointercancel', release);
  zone.addEventListener('lostpointercapture', (e) => { if (e.pointerId === id) reset(); });
  document.addEventListener('visibilitychange', reset);
  document.addEventListener('fullscreenchange', () => { if (id !== null && !stick.x && !stick.y) reset(); });
}

// Kurzes Tippen in der Joystick-Hälfte: an die laufende Szene weitergeben wie ein Tippen ins Bild (schließt den Gürtel)
function tap(cx, cy) {
  if (!game) return;
  const r = game.canvas.getBoundingClientRect();
  const p = { x: (cx - r.left) * game.scale.width / r.width, y: (cy - r.top) * game.scale.height / r.height, wasTouch: true };
  for (const s of game.scene.getScenes(true)) if (s.pointTo) { s.pointTo(p); return; }
}
