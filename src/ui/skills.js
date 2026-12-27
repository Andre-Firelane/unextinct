// Fähigkeiten-Knöpfe unten rechts (plan.md 5.4, Andre 22. Dezember 2026): statt des Werkzeuggürtels hat jede Fähigkeit ihren
// eigenen Knopf und ihre eigene Taste. Futter (Q), Schleichen (C), Rennen (Shift); der Begleiter (F) bleibt ein eigener Knopf
// (src/ui/companion.js). Aussehen wie der Begleiter-Knopf: Ladezeit als dunkle Fläche, die den Knopf im Uhrzeigersinn
// wieder freigibt; läuft eine Fähigkeit gerade, ist der Knopf hell türkis und die Fläche zeigt die Restzeit.
import { ICONS } from './icons.js';

const KEYS = { food: 'Q', sneak: 'C', run: 'Shift' };

const DRAG_PX = 14;   // so weit gezogen gilt es als Zielen

export class Skills {
  // ids: welche Knöpfe es auf dieser Karte gibt (in dieser Reihenfolge); onUse(id)
  constructor(ids, onUse) {
    const el = document.createElement('div');
    el.className = ids.length === 1 ? 'skills solo' : 'skills';   // solo: nur Rennen (Zuflucht), sitzt ganz rechts
    document.getElementById('ui').append(el);
    this.el = el;
    this.btns = {};
    this.hold = null;           // Finger (oder Maus) auf dem Futter-Knopf: { id, x0, y0, dx, dy, dragged }, solange er unten ist
    this.holdLost = false;      // Halten abgebrochen (Browser-Geste, Fensterwechsel): nicht werfen
    for (const id of ids) {
      const b = document.createElement('div');
      b.className = `skill sk-${id}`;
      b.innerHTML = `<div class="shadow"></div><div class="box"></div><div class="ico"></div><div class="cd"></div><kbd>${KEYS[id]}</kbd><b class="cnt"></b>`;
      b.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); if (id === 'food') this.startHold(b, e); onUse(id); });
      if (id === 'food') this.trackHold(b);
      el.append(b);
      this.btns[id] = { el: b, ico: b.querySelector('.ico'), cd: b.querySelector('.cd'), cnt: b.querySelector('.cnt'), key: '' };
    }
  }

  // Futter-Knopf halten und ziehen zielt (src/lab.js foodInput), loslassen wirft
  startHold(b, e) {
    this.hold = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, dragged: false };
    this.holdLost = false;
    try { b.setPointerCapture(e.pointerId); } catch { /* Zeiger schon weg */ }
  }
  trackHold(b) {
    const mine = (e) => this.hold && e.pointerId === this.hold.id;
    b.addEventListener('pointermove', (e) => {
      if (!mine(e)) return;
      const h = this.hold;
      h.dx = e.clientX - h.x0; h.dy = e.clientY - h.y0;
      if (Math.hypot(h.dx, h.dy) > DRAG_PX) h.dragged = true;
    });
    b.addEventListener('pointerup', (e) => { if (mine(e)) this.hold = null; });
    const lost = (e) => { if (mine(e)) { this.hold = null; this.holdLost = true; } };
    b.addEventListener('pointercancel', lost);
    b.addEventListener('lostpointercapture', lost);   // kommt auch nach pointerup, dann ist hold schon null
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
