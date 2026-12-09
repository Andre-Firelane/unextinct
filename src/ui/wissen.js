// Wissen in der Zuflucht (plan.md 7.0): Anzeige oben rechts wie der Tank auf den Lichtungen, beschriftet.
// Bringt ein Forscher Wissen (bei der Rückkehr oder als Notiz am Gehege), steigt ein Zettel „+n Wissen“ auf und fliegt in die Anzeige.
import { ICONS } from './icons.js';
import { t } from '../text.js';
import { coll, AMBER_MAX } from '../collection.js';

export class WissenHud {
  constructor(n) {
    this.shown = n;
    this.el = document.createElement('div');
    this.el.className = 'tank wissen';
    document.getElementById('ui').append(this.el);
    this.render();
  }
  // darunter der Bernstein-Vorrat (plan.md 3b.1b), sobald es welchen gibt
  render() {
    this.el.innerHTML = `<div class="tk-head"><span class="ico">${ICONS.wissen}</span><b class="num">${this.shown}</b></div><div class="wl">${t('wissenName')}</div>`
      + (coll.amber > 0 ? `<div class="tk-amber"><span class="ico">${ICONS.amber}</span><b>${coll.amber}<i>/${AMBER_MAX}</i></b><small>${t('amberStock')}</small></div>` : '');
  }
  set(n) { this.shown = n; this.render(); }
  // x, y: Bildschirm; n kommt erst beim Ankommen in der Anzeige dazu
  spark(x, y, n, delay = 0) {
    const s = document.createElement('div');
    s.className = 'spark wissen';
    s.innerHTML = `<span class="ico">${ICONS.wissen}</span><b>+${n}</b><small>${t('wissenName')}</small>`;
    s.style.left = `${x}px`; s.style.top = `${y}px`;
    s.style.animationDelay = `${delay}ms`;
    document.getElementById('ui').append(s);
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
  destroy() { this.el.remove(); document.querySelectorAll('.spark.wissen').forEach((s) => s.remove()); }
}
