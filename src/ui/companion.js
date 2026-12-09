// Knopf des Begleiters (plan.md 4.9) über dem Gürtel: F oder Antippen startet den Rundflug (Papagei) bzw. die Spürnase (Hund).
// Danach lädt er sich über das Solarpaneel wieder auf: eine dunkle Fläche über dem Knopf gibt ihn im Uhrzeigersinn wieder
// frei (eckig wie der Knopf). Keine Ladungen zum Aufsparen.
import { ICONS } from './icons.js';

export class CompanionButton {
  constructor(onUse, icon = 'robo') {
    const el = document.createElement('div');
    el.className = 'companion';
    el.innerHTML = `<div class="shadow"></div><div class="box"></div><div class="ico">${ICONS[icon]}</div><div class="cd"></div><kbd>F</kbd>`;
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); onUse(); });
    document.getElementById('ui').append(el);
    this.el = el;
    this.cd = el.querySelector('.cd');
    this.last = -1;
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
