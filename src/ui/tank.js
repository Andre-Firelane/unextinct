// Tank der Arche (plan.md 3b.1/3b.2): Zeitenergie oben rechts, als Balken mit einem Strich je Einheit und einer Marke für
// die Kosten des nächsten Sprungs (grün: reicht, Koralle: reicht noch nicht). Nachschub fliegt als Funke vom Tier in den Tank.
import { ICONS } from './icons.js';
import { t } from '../text.js';

export function tankHtml(energy, cost) {
  const max = Math.max(energy, cost) + 2;
  const ok = energy >= cost;
  return `<div class="tk-head"><span class="ico">${ICONS.energy}</span><b class="num">${energy}</b></div>
    <div class="tk-bar" style="--u:${100 / max}%"><i class="fill" style="width:${(100 * energy) / max}%"></i>
      <i class="mark${ok ? ' ok' : ''}" style="left:${(100 * cost) / max}%"></i></div>
    <div class="tk-cost${ok ? ' ok' : ''}">${t('tankJump', cost)}</div>`;
}

export class Tank {
  constructor(energy, cost) {
    this.shown = energy;                // angezeigt (Funken kommen erst beim Ankommen dazu)
    this.cost = cost;
    this.el = document.createElement('div');
    this.el.className = 'tank';
    this.el.title = t('energyName');
    document.getElementById('ui').append(this.el);
    this.sparks = [];
    this.render();
  }
  render() { this.el.innerHTML = tankHtml(this.shown, this.cost); }

  // Funke: „+n sanft“ steigt am Tier auf, fliegt dann in den Tank; dort zählt er dazu (x, y: Bildschirm)
  spark(x, y, n, kind, delay = 0) {
    const s = document.createElement('div');
    s.className = `spark ${kind}`;
    s.innerHTML = `<span class="ico">${ICONS.energy}</span><b>+${n}</b><small>${t(`spark_${kind}`)}</small>`;
    s.style.left = `${x}px`; s.style.top = `${y}px`;
    s.style.animationDelay = `${delay}ms`;
    document.getElementById('ui').append(s);
    this.sparks.push(s);
    setTimeout(() => {
      if (!s.isConnected) return;
      const r = this.el.querySelector('.ico').getBoundingClientRect();
      s.classList.add('fly');
      s.style.left = `${r.left + r.width / 2}px`; s.style.top = `${r.top + r.height / 2}px`;
      setTimeout(() => {
        s.remove();
        if (!this.el.isConnected) return;
        this.shown += n;
        this.render();
        this.el.classList.remove('pop'); void this.el.offsetWidth; this.el.classList.add('pop');
      }, 650);
    }, delay + 1100);
  }
  show(on) { this.el.style.display = on ? '' : 'none'; }
  destroy() { this.el.remove(); for (const s of this.sparks) s.remove(); }
}
