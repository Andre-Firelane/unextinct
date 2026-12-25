// Fähigkeiten-Knöpfe unten rechts (plan.md 5.4, Andre 22. Dezember 2026): statt des Werkzeuggürtels hat jede Fähigkeit ihren
// eigenen Knopf und ihre eigene Taste. Futter (Q), Schleichen (C), Rennen (Shift); der Begleiter (F) bleibt ein eigener Knopf
// (src/ui/companion.js). Aussehen wie der Begleiter-Knopf: Ladezeit als dunkle Fläche, die den Knopf im Uhrzeigersinn
// wieder freigibt; läuft eine Fähigkeit gerade, ist der Knopf hell türkis und die Fläche zeigt die Restzeit.
import { ICONS } from './icons.js';

const KEYS = { food: 'Q', sneak: 'C', run: 'Shift' };

export class Skills {
  // ids: welche Knöpfe es auf dieser Karte gibt (in dieser Reihenfolge); onUse(id)
  constructor(ids, onUse) {
    const el = document.createElement('div');
    el.className = ids.length === 1 ? 'skills solo' : 'skills';   // solo: nur Rennen (Zuflucht), sitzt ganz rechts
    document.getElementById('ui').append(el);
    this.el = el;
    this.btns = {};
    for (const id of ids) {
      const b = document.createElement('div');
      b.className = `skill sk-${id}`;
      b.innerHTML = `<div class="shadow"></div><div class="box"></div><div class="ico"></div><div class="cd"></div><kbd>${KEYS[id]}</kbd><b class="cnt"></b>`;
      b.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); onUse(id); });
      el.append(b);
      this.btns[id] = { el: b, ico: b.querySelector('.ico'), cd: b.querySelector('.cd'), cnt: b.querySelector('.cnt'), key: '' };
    }
  }

  has(id) { return !!this.btns[id]; }
  // st: { icon, state: 'ready' | 'on' | 'wait', p: 0..1 (Restzeit bzw. Ladung), count }
  set(id, st) {
    const b = this.btns[id];
    if (!b) return;
    if (b.icon !== st.icon) { b.icon = st.icon; b.ico.innerHTML = ICONS[st.icon] || ''; }
    const p = st.state === 'ready' ? 100 : Math.round((st.p ?? 1) * 100);
    const key = `${st.state}|${p}|${st.count ?? ''}`;
    if (key === b.key) return;
    b.key = key;
    b.el.classList.toggle('ready', st.state === 'ready');
    b.el.classList.toggle('on', st.state === 'on');
    b.el.classList.toggle('wait', st.state === 'wait');
    b.cd.style.setProperty('--p', `${p}%`);
    b.cnt.textContent = st.count ?? '';
    b.cnt.style.display = st.count != null ? '' : 'none';
  }
  // Knopf pulsiert (Prof. Noah zeigt darauf), bis er benutzt wird
  hint(id, on) { const b = this.btns[id]; if (b) b.el.classList.toggle('hint', on); }
  nope(id) { const b = this.btns[id]; if (!b) return; b.el.classList.remove('nope'); void b.el.offsetWidth; b.el.classList.add('nope'); }
  show(on) { this.el.style.display = on ? '' : 'none'; }
  destroy() { this.el.remove(); }
}
