// Tank der Arche (plan.md 3b.1/3b.2): Zeitenergie oben rechts, als Balken mit einem Strich je Einheit und einer Marke für
// die Kosten des nächsten Sprungs (grün: reicht, Koralle: reicht noch nicht). Nachschub fliegt als Funke vom Tier in den Tank.
import { ICONS } from './icons.js';
import { t } from '../text.js';
import { sfx } from '../sound.js';

export function tankHtml(energy, cost) {
  const max = Math.max(energy, cost) + 2;
  const ok = energy >= cost;
  return `<div class="tk-head"><span class="ico">${ICONS.energy}</span><b class="num">${energy}</b></div>
    <div class="tk-bar" style="--u:${100 / max}%"><i class="fill" style="width:${(100 * energy) / max}%"></i>
      <i class="mark${ok ? ' ok' : ''}" style="left:${(100 * cost) / max}%"></i></div>
    <div class="tk-cost${ok ? ' ok' : ''}">${t('tankJump', cost)}</div>`;
}

// amber: Bernstein im Rucksack (plan.md 3b.1b), darunter mit eigenem Zeichen; Funken von Fundstellen fliegen dorthin
export class Tank {
  constructor(energy, cost, amber = null) {
    this.shown = energy;                // angezeigt (Funken kommen erst beim Ankommen dazu)
    this.cost = cost;
    this.amber = amber;
    this.el = document.createElement('div');
    this.el.className = 'tank';
    this.el.title = t('energyName');
    document.getElementById('ui').append(this.el);
    this.sparks = [];
    this.render();
  }
  render() {
    this.el.innerHTML = tankHtml(this.shown, this.cost) + (this.amber === null ? ''
      : `<div class="tk-amber"><span class="ico">${ICONS.amber}</span><b>${this.amber}</b><small>${t('amberName')}</small></div>`);
  }
  set(energy, amber = this.amber) { this.shown = energy; this.amber = amber; this.render(); this.pop(); }
  pop() { this.el.classList.remove('pop'); void this.el.offsetWidth; this.el.classList.add('pop'); }

  // Funke: „+n sanft“ steigt am Tier auf, fliegt dann in den Tank; dort zählt er dazu (x, y: Bildschirm)
  spark(x, y, n, kind, delay = 0) {
    const s = document.createElement('div');
    s.className = `spark ${kind}`;
    const toAmber = this.amber !== null && kind.startsWith('amber');
    s.innerHTML = `<span class="ico">${ICONS[toAmber ? 'amber' : 'energy']}</span><b>+${n}</b><small>${t(`spark_${kind}`)}</small>`;
    s.style.left = `${x}px`; s.style.top = `${y}px`;
    s.style.animationDelay = `${delay}ms`;
    document.getElementById('ui').append(s);
    this.sparks.push(s);
    setTimeout(() => {
      if (!s.isConnected) return;
      const r = this.el.querySelector(toAmber ? '.tk-amber .ico' : '.ico').getBoundingClientRect();
      s.classList.add('fly');
      s.style.left = `${r.left + r.width / 2}px`; s.style.top = `${r.top + r.height / 2}px`;
      setTimeout(() => {
        s.remove();
        if (!this.el.isConnected) return;
        if (toAmber) this.amber += n; else this.shown += n;
        sfx('pop_1', { group: 'pop', detune: Math.min(600, n * 60) });   // je mehr, desto heller
        this.render();
        this.el.classList.remove('pop'); void this.el.offsetWidth; this.el.classList.add('pop');
      }, 650);
    }, delay + 1100);
  }
  show(on) { this.el.style.display = on ? '' : 'none'; }
  destroy() { this.el.remove(); for (const s of this.sparks) s.remove(); }
}
