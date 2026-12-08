// HUD oben links: die Tierarten dieser Karte mit Bild und „gerettet / vorhanden“.
// Ein Tier zählt als gerettet, sobald es folgt; die Zahl hüpft kurz, wenn sie sich ändert.
import { t } from '../text.js';

export class Roster {
  constructor(totals) {
    this.totals = totals;                 // { dodo: 3, tortoise: 2 }
    this.done = {};
    const el = document.createElement('div');
    el.className = 'roster';
    el.innerHTML = `<div class="shadow"></div><div class="box"></div><div class="rows"></div>`;
    this.rows = el.querySelector('.rows');
    for (const sp of Object.keys(totals)) {
      const r = document.createElement('div');
      r.className = 'row';
      r.dataset.sp = sp;
      r.title = t(`name_${sp}`);
      r.innerHTML = `<img src="art/icon-${sp}.svg" alt=""><span class="n"></span>`;
      this.rows.append(r);
    }
    if (!Object.keys(totals).length) el.style.display = 'none';   // Endling-Lichtung: keine Arten zu zählen
    document.getElementById('ui').append(el);
    this.el = el;
    this.set({});
  }

  set(done) {
    for (const r of this.rows.children) {
      const sp = r.dataset.sp, n = done[sp] || 0, total = this.totals[sp];
      const before = this.done[sp] || 0;
      r.querySelector('.n').textContent = `${n}/${total}`;
      r.classList.toggle('full', n >= total);
      if (n > before) { r.classList.remove('pop'); void r.offsetWidth; r.classList.add('pop'); }
    }
    this.done = { ...done };
  }
  show(on) { this.el.style.display = on ? '' : 'none'; }
  destroy() { this.el.remove(); }
}
