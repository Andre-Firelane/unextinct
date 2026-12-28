// Tafel der Versorgungskapsel: 1 aus 3 Boni (Karte antippen oder 1–3), neu würfeln (Knopf oder R) solange Würfel übrig sind.
// Das Spiel steht still, solange die Tafel offen ist. Dazu die kleine Leiste der Boni unter der Tierliste.
import { edge } from '../view.js';
import { companion } from '../collection.js';
import { ICONS } from './icons.js';
import { t } from '../text.js';
import { BONI, run, REROLLS, level, rollCards, cardText, take } from '../supply.js';
import { exp } from '../expedition.js';

const iconOf = (id) => `${ICONS[id === 'robo' && companion() !== 'parrot' ? companion() : BONI[id].icon]}${BONI[id].boost ? '<i class="up"></i>' : ''}`;

export function openSupply(tools, onDone) {
  const N = exp.boni && exp.boni.dropFour ? 4 : 3;   // Zugvogel III (Labradorente): 1 aus 4
  let cards = rollCards(tools, N);
  const el = document.createElement('div');
  el.className = N > 3 ? 'supply four' : 'supply';
  document.getElementById('ui').append(el);
  const fit = () => {
    const k = Math.min(1, (window.innerWidth - 24 - edge()) / (N > 3 ? 820 : 640), (window.innerHeight - 24 - edge()) / 380);
    el.style.transform = `translate(-50%, -50%) scale(${k})`;
  };
  const render = () => {
    const dice = Array.from({ length: run.maxRerolls || REROLLS }, (_, i) => `<span class="${i < run.rerolls ? '' : 'used'}">${ICONS.die}</span>`).join('');
    el.innerHTML = `<div class="shadow"></div><div class="box"></div>
      <div class="in"><h1>${t('dropTitle')}</h1><p>${t('dropPick')}</p>
        <div class="cards">${cards.map((c, i) => {
          const { name, text } = cardText(c.id, c.lv);
          return `<button class="card${c.lv > 1 ? ' lv2' : ''}" data-i="${i}"><kbd>${i + 1}</kbd>
            <div class="ico">${iconOf(c.id)}</div><b>${name}</b>${c.lv > 1 ? `<span class="tag">${t('levelUp')}</span>` : ''}<small>${text}</small></button>`;
        }).join('')}</div>
        <button class="reroll"${run.rerolls > 0 ? '' : ' disabled'}><span class="dice">${dice}</span>${t('reroll')}<kbd>R</kbd></button>
      </div>`;
    el.querySelectorAll('.card').forEach((b) => b.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); pick(+b.dataset.i); }));
    el.querySelector('.reroll').addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); reroll(); });
    fit();
  };
  const reroll = () => {
    if (run.rerolls <= 0) return;
    run.rerolls--;
    cards = rollCards(tools, N);
    render();
    el.querySelector('.cards').classList.add('roll');
  };
  const pick = (i) => {
    const c = cards[i];
    if (!c) return;
    take(c.id);
    run.drops++;
    close();
    onDone(c.id);
  };
  const onKey = (e) => {
    const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 }[e.code];
    if (n !== undefined) pick(n);
    else if (e.code === 'KeyR') reroll();
    e.stopPropagation(); e.preventDefault();
  };
  const close = () => { window.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', fit); el.remove(); };
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', fit);
  render();
}

// Leiste der Boni unter der Tierliste (Symbol, darunter die Stufe als Punkte)
export class BoniBar {
  constructor(under) {
    this.under = under;
    this.el = document.createElement('div');
    this.el.className = 'boni';
    document.getElementById('ui').append(this.el);
    this.render();
  }
  render() {
    const ids = Object.keys(BONI).filter((id) => level(id) > 0);
    this.el.innerHTML = ids.map((id) => `<div class="b" title="${cardText(id, level(id)).name}"><div class="ico">${iconOf(id)}</div>
      <span class="lv">${'●'.repeat(level(id))}</span></div>`).join('');
    this.el.style.display = ids.length ? '' : 'none';
    this.place();
  }
  place() {
    const b = this.under.getBoundingClientRect(), k = window.innerHeight <= 500 ? 0.8 : 1;   // klein: zoom .8 (style.css)
    this.el.style.top = `${(b.bottom + 14) / k}px`;
  }
  pop(id) {
    this.render();
    const i = Object.keys(BONI).filter((x) => level(x) > 0).indexOf(id);
    const b = this.el.children[i];
    if (b) b.classList.add('pop');
  }
  destroy() { this.el.remove(); }
}
