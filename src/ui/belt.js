// Werkzeuggürtel unten rechts: ein Knopf zeigt das Werkzeug in der Hand (am Anfang den leeren Gürtel). Q oder Antippen
// klappt den Gürtel auf: die Werkzeuge dieser Lichtung in einer Spalte darüber (die anderen gar nicht, Andre 9. Dezember 2026).
// Auswahl per Klick/Tipp oder Zahl 1–n; das gewählte noch einmal wählen legt es weg. Das Spiel läuft weiter.
import { ICONS } from './icons.js';
import { t } from '../text.js';
import { ui } from '../sound.js';

export const TOOLS = ['food', 'cloth', 'lantern', 'soles', 'scanner', 'rod', 'shovel', 'bait'];   // bait: Köderfisch (Outback, Landkrokodil), mit Anzahl   // rod: Blasenangel (src/fishing.js), shovel: Handschaufel (Australien, src/seeps.js)

export class Belt {
  constructor(onChange, unlocked = ['food']) {
    this.onChange = onChange;
    this.held = null;
    this.unlocked = new Set(unlocked);
    this.isOpen = false;
    this.variant = {};
    this.count = {};                    // Anzahl je Werkzeug (Köderfische), als Zahl am Symbol                  // Symbol je Werkzeug nach Zustand (z. B. Leise-Sohlen: soles / solesOn / solesWait)
    const el = document.createElement('div');
    el.className = 'belt';
    el.innerHTML = `<div class="slots"></div>
      <div class="btn"><div class="shadow"></div><div class="box"></div><div class="ico"></div><kbd>Q</kbd><b class="cnt"></b></div>`;
    document.getElementById('ui').append(el);
    this.el = el;
    this.btn = el.querySelector('.btn');
    this.btn.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); this.toggle(); });
    this.slots = el.querySelector('.slots');
    TOOLS.forEach((id, i) => {
      const s = document.createElement('div');
      s.className = 'slot';
      s.dataset.id = id;
      s.innerHTML = `<span class="name"></span><div class="sq"><div class="shadow"></div><div class="box"></div>
        <div class="ico"></div><div class="lock">${ICONS.lock}</div><kbd>${i + 1}</kbd><b class="cnt"></b></div>`;
      s.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); this.pick(id); });
      this.slots.append(s);
    });
    this.render();
  }

  render() {
    const ico = (id) => ICONS[this.variant[id] || id];
    this.btn.querySelector('.ico').innerHTML = ico(this.held || 'belt');
    const cnt = (el, id) => { const n = id && this.count[id]; el.textContent = n != null ? n : ''; el.style.display = n != null ? '' : 'none'; };
    cnt(this.btn.querySelector('.cnt'), this.held);
    this.el.classList.toggle('open', this.isOpen);
    const shown = this.shown();
    for (const s of this.slots.children) {
      const id = s.dataset.id;
      s.style.display = shown.includes(id) ? '' : 'none';
      s.querySelector('kbd').textContent = shown.indexOf(id) + 1;
      s.classList.toggle('locked', !this.unlocked.has(id));
      s.classList.toggle('held', this.held === id);
      s.querySelector('.ico').innerHTML = ico(id);
      cnt(s.querySelector('.cnt'), id);
      s.querySelector('.name').textContent = this.unlocked.has(id) ? t(`tool_${id}`) : '?';
    }
  }

  // Symbol eines Werkzeugs wechseln (nur bei Änderung neu zeichnen)
  setVariant(id, icon) {
    if ((this.variant[id] || id) === icon) return;
    this.variant[id] = icon;
    this.render();
  }

  toggle() { this.isOpen = !this.isOpen; ui(this.isOpen ? 'open' : 'back'); this.render(); }
  close() { if (this.isOpen) { this.isOpen = false; this.render(); } }
  shown() { return TOOLS.filter((id) => this.unlocked.has(id)); }
  pickIndex(i) { const id = this.shown()[i]; if (id) this.pick(id); }
  pick(id) {
    if (!this.unlocked.has(id)) { this.wobble(id); return; }
    this.held = this.held === id ? null : id;
    ui(this.held ? 'tap' : 'back');
    this.isOpen = false;
    this.render();
    this.onChange(this.held);
  }
  // gesperrtes Werkzeug angetippt: kurz wackeln
  wobble(id) {
    const s = [...this.slots.children].find((c) => c.dataset.id === id);
    s.classList.remove('nope'); void s.offsetWidth; s.classList.add('nope');
  }
  hint(on) { this.el.classList.toggle('hint', on); }
  destroy() { this.el.remove(); }
}
