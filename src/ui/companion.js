// Knopf des Begleiters (Robo-Papagei, plan.md 4.9) über dem Gürtel: F oder Antippen startet den Rundflug.
// Danach lädt er sich über das Solarpaneel wieder auf: ein Ring um den Knopf füllt sich. Keine Ladungen zum Aufsparen.
import { ICONS } from './icons.js';

export class CompanionButton {
  constructor(onUse) {
    const el = document.createElement('div');
    el.className = 'companion';
    el.innerHTML = `<div class="ring"></div><div class="shadow"></div><div class="box"></div><div class="ico">${ICONS.robo}</div><kbd>F</kbd>`;
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); onUse(); });
    document.getElementById('ui').append(el);
    this.el = el;
    this.ring = el.querySelector('.ring');
    this.last = -1;
  }

  // charge 0..1 (1 = bereit), busy: gerade unterwegs
  set(charge, busy) {
    const k = Math.round(charge * 100);
    if (k !== this.last) { this.last = k; this.ring.style.setProperty('--p', `${k}%`); }
    this.el.classList.toggle('ready', charge >= 1 && !busy);
    this.el.classList.toggle('busy', !!busy);
  }
  show(on) { this.el.style.display = on ? '' : 'none'; }
  nope() { this.el.classList.remove('nope'); void this.el.offsetWidth; this.el.classList.add('nope'); }
  destroy() { this.el.remove(); }
}
