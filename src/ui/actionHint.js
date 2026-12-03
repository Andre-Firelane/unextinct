// Aktions-Hinweis unten rechts (wie im Zoo): Rekorder-Bild, Taste E und was sie gerade tut.
// Kontext-Aktion: erscheint nur, wenn sie jetzt geht (nah an einem Tier), und pulsiert dann leicht.
// Auf Touch-Geräten ist die Karte selbst der Aktionsknopf (ohne Tastenkappe).
import { t } from '../text.js';
import { ICONS } from './icons.js';

const ui = document.getElementById('ui');
let el = null, labelEl = null, iconEl = null, barEl = null, last = '';
let handler = null;

window.addEventListener('touchstart', () => document.body.classList.add('touch'), { once: true, passive: true });



function build() {
  el = document.createElement('div');
  el.className = 'action';
  el.innerHTML = `<div class="shadow"></div><div class="box"></div>
    <div class="in"><span class="ico"></span><kbd>E</kbd><span class="lbl"></span></div>
    <div class="bar"><i></i></div>`;
  labelEl = el.querySelector('.lbl');
  iconEl = el.querySelector('.ico');
  barEl = el.querySelector('.bar');
  el.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); handler?.(); });
  ui.append(el);
}

// state: null = ausblenden, sonst { label: Textschlüssel, active, icon: 'recorder' oder ein Werkzeug }
export function setAction(state, onPress) {
  handler = onPress;
  const key = state ? `${state.label}|${state.active}|${state.icon}` : '';
  if (key === last) return;
  last = key;
  if (!el) build();
  el.classList.toggle('show', !!state);
  if (!state) return;                    // Text bleibt beim Ausblenden stehen
  labelEl.textContent = t(state.label);
  iconEl.innerHTML = ICONS[state.icon || 'recorder'];
  el.classList.toggle('active', !!state.active);
}
// Ladebalken unten auf der Karte (z. B. Leise-Sohlen): p 0..1 oder null (aus); kind 'run' (wirkt, läuft leer) oder
// 'charge' (lädt, füllt sich)
export function setActionBar(p, kind = 'charge') {
  if (!el) build();
  el.classList.toggle('has-bar', p !== null);
  if (p === null) return;
  barEl.dataset.kind = kind;
  barEl.firstChild.style.width = `${Math.round(Math.max(0, Math.min(1, p)) * 1000) / 10}%`;
}
export function removeAction() { el?.remove(); el = null; last = ''; }
