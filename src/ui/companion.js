// Knopf des Begleiters (plan.md 4.9) über dem Gürtel: F oder Antippen startet den Rundflug (Papagei) bzw. die Spürnase (Hund).
// Danach lädt er sich über das Solarpaneel wieder auf: eine dunkle Fläche über dem Knopf gibt ihn im Uhrzeigersinn wieder
// frei (eckig wie der Knopf). Keine Ladungen zum Aufsparen.
import { ICONS } from './icons.js';

export class CompanionButton {
  constructor(onUse, icon = 'robo') {
    const el = document.createElement('div');
    el.className = 'companion';
    el.innerHTML = `<div class="shadow"></div><div class="box"></div><div class="ico">${ICONS[icon]}</div><div class="cd"></div><kbd>F</kbd>`;
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); this.startHold(e); onUse(); });
    // Robo-Elster: Knopf halten und ziehen zielt, loslassen wirft ab (src/robomagpie.js); wie der Futter-Knopf (src/ui/skills.js)
    this.hold = null; this.holdLost = false;
    const mine = (e) => this.hold && e.pointerId === this.hold.id;
    el.addEventListener('pointermove', (e) => { if (!mine(e)) return; const h = this.hold; h.dx = e.clientX - h.x0; h.dy = e.clientY - h.y0; if (Math.hypot(h.dx, h.dy) > 14) h.dragged = true; });
    el.addEventListener('pointerup', (e) => { if (mine(e)) this.hold = null; });
    const lost = (e) => { if (mine(e)) { this.hold = null; this.holdLost = true; } };
    el.addEventListener('pointercancel', lost); el.addEventListener('lostpointercapture', lost);
    document.getElementById('ui').append(el);
    this.el = el;
    this.cd = el.querySelector('.cd');
    this.last = -1;
  }

  startHold(e) {
    this.hold = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, dragged: false }; this.holdLost = false;
    try { this.el.setPointerCapture(e.pointerId); } catch { /* Zeiger schon weg */ }
  }

  // charge 0..1 (1 = bereit), busy: gerade unterwegs
  set(charge, busy) {
    const k = Math.round(charge * 100);
    if (k !== this.last) { this.last = k; this.cd.style.setProperty('--p', `${k}%`); }
    this.el.classList.toggle('ready', charge >= 1 && !busy);
    this.el.classList.toggle('busy', !!busy);
  }
  show(on) { this.el.style.display = on ? '' : 'none'; }
  nope() { this.el.classList.remove('nope'); void this.el.offsetWidth; this.el.classList.add('nope'); }
  destroy() { this.el.remove(); }
}
