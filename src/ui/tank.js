// Tank der Arche (plan.md 3b.1/3b.2): Zeitenergie oben rechts, als Balken mit einem Strich je Einheit und einer Marke für
// die Kosten des nächsten Sprungs (grün: reicht, Koralle: reicht noch nicht). Nachschub fliegt als Funke vom Tier in den Tank.
import { ICONS } from './icons.js';
import { t } from '../text.js';
import { sfx } from '../sound.js';
import { cluesNow } from '../clue.js';
import { AMBER_MAX } from '../collection.js';

// rechte Spalte oben: Tank, darunter der Knopf Abbrechen (src/ui/abort.js), damit er mitrutscht, wenn der Tank wächst
export function hudRight() {
  let el = document.querySelector('#ui > .hud-r');
  if (!el) { el = document.createElement('div'); el.className = 'hud-r'; document.getElementById('ui').append(el); }
  return el;
}

// Wie steht es um den nächsten Sprung? ok: Tank reicht · amber: nur mit dem Bernstein im Rucksack (an der Reling einwerfen)
// · short: auch mit Bernstein nicht, diese Lichtung ist die letzte, außer es kommt noch genug Energie dazu
export const jumpState = (energy, cost, amber = 0) => (energy >= cost ? 'ok' : energy + amber >= cost ? 'amber' : 'short');

// cost null: kein weiterer Sprung (Endling-Lichtung, danach geht es heim)
export function tankHtml(energy, cost, amber = 0) {
  if (cost === null) {
    return `<div class="tk-head"><span class="ico">${ICONS.energy}</span><b class="num">${energy}</b></div>
    <div class="tk-bar" style="--u:${100 / (energy + 2)}%"><i class="fill" style="width:${(100 * energy) / (energy + 2)}%"></i></div>
    <div class="tk-cost ok">${t('tankLast')}</div>`;
  }
  const max = Math.max(energy, cost) + 2;
  const st = jumpState(energy, cost, amber), ok = st === 'ok';
  const line = st === 'short' ? `<b>${t('tankLastRun')}</b><small>${t('tankMissing', cost - energy - amber)}</small>`
    : st === 'amber' ? `${t('tankJump', cost)}<small>${t('tankWithAmber')}</small>` : t('tankJump', cost);
  return `<div class="tk-head"><span class="ico">${ICONS.energy}</span><b class="num">${energy}</b></div>
    <div class="tk-bar" style="--u:${100 / max}%"><i class="fill" style="width:${(100 * energy) / max}%"></i>
      <i class="mark${ok ? ' ok' : ''}" style="left:${(100 * cost) / max}%"></i></div>
    <div class="tk-cost ${st}">${line}</div>`;
}

// amber: Bernstein im Rucksack (plan.md 3b.1b), darunter mit eigenem Zeichen; Funken von Fundstellen fliegen dorthin
// clues: gefundene Hinweise auf den Endling (null: keine Spur-Zeile; sie erscheint mit dem ersten Hinweis)
export class Tank {
  constructor(energy, cost, amber = null, clues = null) {
    this.shown = energy;                // angezeigt (Funken kommen erst beim Ankommen dazu)
    this.cost = cost;
    this.amber = amber;
    this.clues = clues;
    this.el = document.createElement('div');
    this.el.className = 'tank';
    this.el.title = t('energyName');
    hudRight().prepend(this.el);
    this.sparks = [];
    this.render();
  }
  render() {
    // letzte Lichtung: der Tank leuchtet koralle, bis genug Energie dazukommt
    this.el.classList.toggle('short', this.cost !== null && jumpState(this.shown, this.cost, this.amber || 0) === 'short');
    this.el.innerHTML = tankHtml(this.shown, this.cost, this.amber || 0) + (this.amber === null ? ''
      : `<div class="tk-amber"><span class="ico">${ICONS.amber}</span><b>${this.amber}<i>/${AMBER_MAX}</i></b><small>${t('amberName')}</small></div>`)
      + (!this.clues && !this.clueRow ? '' : `<div class="tk-clue"><small>${t('clueName')}</small>${cluesNow().map((k, i) => (i < this.clues
        ? `<i class="on"><img src="art/icon-clue-${k}.svg" alt=""></i>` : '<i></i>')).join('')}</div>`);
  }

  // Hinweis gefunden: sein Bild steigt am Fundort auf (x, y: Bildschirm) und fliegt in sein Feld der Spur
  addClue(x, y, kind, done) {
    const f = document.createElement('div');
    f.className = 'clue-fly';
    f.innerHTML = `<img src="art/icon-clue-${kind}.svg" alt="">`;
    f.style.left = `${x}px`; f.style.top = `${y}px`;
    document.getElementById('ui').append(f);
    this.sparks.push(f);
    const i = cluesNow().indexOf(kind);
    if (!this.clueRow) { this.clueRow = true; this.clues = i; this.render(); }   // Zeile erscheint (noch ohne den neuen)
    setTimeout(() => {
      if (!f.isConnected || !this.el.isConnected) return;
      const slot = this.el.querySelectorAll('.tk-clue i')[i];
      const r = slot.getBoundingClientRect();
      Object.assign(f.style, { left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px`, width: '26px', height: '26px', margin: '-13px 0 0 -13px' });
      setTimeout(() => {
        f.remove();
        if (!this.el.isConnected) return;
        this.clues = i + 1;
        this.render();
        const s = this.el.querySelectorAll('.tk-clue i')[i];
        if (s) s.classList.add('pop');
        sfx('pop_2', { group: 'pop' });
        if (done) done();
      }, 720);
    }, 1000);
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
