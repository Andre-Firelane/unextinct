// Hinweise am Bildschirmrand (wie die Fallen-Hinweise im Zoo): ein runder Knopf in Richtung jedes Ziels, das gerade nicht
// im Bild ist, genau auf der Linie von der Bildmitte zum Ziel, mit einem Pfeil dorthin. Im Bild verschwindet er.
// Allgemeine Zielliste { id, x, y, icon | img, state }: die Plattform und beim Rundflug des Robo-Papageis die Tiere; später der Spürhund.
// Feste Anzeigen (Tierliste, Funk, Gürtel, Aktionskarte) werden als Rechtecke übergeben; der Hinweis rutscht daneben.
import { ICONS } from './icons.js';

const MARGIN = 38;          // Abstand der Mitte vom Bildschirmrand (CSS-Pixel)
const GAP = 12;             // Abstand zu festen Anzeigen
const R = 25;               // halber Durchmesser (für Ausweichen und „im Bild“)

export class EdgeMarkers {
  constructor() {
    this.box = document.createElement('div');
    this.box.className = 'edge-markers';
    document.getElementById('ui').append(this.box);
    this.els = new Map();
  }

  // cam: Phaser-Kamera; targets: [{ id, x, y, icon, state }]; avoid: Elemente, denen der Hinweis ausweicht
  update(cam, targets, avoid = []) {
    const view = cam.worldView, z = cam.zoom;
    const W = window.innerWidth, H = window.innerHeight;
    const k = H <= 500 ? 0.8 : 1;                                   // kleine Bildschirme: alles etwas kleiner (wie Gürtel)
    const m = MARGIN * k, r = R * k;
    const rects = [];
    for (const el of avoid) {
      const b = el?.getBoundingClientRect?.();
      if (b && b.width && b.height && getComputedStyle(el).display !== 'none') rects.push(b);
    }
    const seen = new Set();
    for (const t of targets) {
      seen.add(t.id);
      let el = this.els.get(t.id);
      if (!el) {
        el = document.createElement('div');
        el.className = 'edge-marker';
        el.innerHTML = `<span class="pointer"></span><span class="disc"></span><span class="ico"></span>`;
        this.box.append(el);
        this.els.set(t.id, el);
      }
      // icon: Name aus ICONS oder img: Bild (z. B. art/icon-dodo.svg, Rundflug des Robo-Papageis)
      const key = t.img || t.icon;
      if (el.iconKey !== key) { el.iconKey = key; el.querySelector('.ico').innerHTML = t.img ? `<img src="${t.img}" alt="">` : ICONS[t.icon] || ''; }
      el.classList.toggle('ready', t.state === 'ready');
      el.style.zoom = k === 1 ? '' : k;

      const sx = (t.x - view.x) * z, sy = (t.y - view.y) * z;
      // im Bild (mit etwas Rand, damit man das Ziel wirklich sieht): kein Hinweis
      const pad = 24;
      if (sx > pad && sx < W - pad && sy > pad && sy < H - pad) { el.classList.remove('show'); continue; }

      // von der Bildmitte in Richtung Ziel bis an den Rand
      const dx = sx - W / 2 || 1e-6, dy = sy - H / 2 || 1e-6;
      const kx = (dx > 0 ? W - m - W / 2 : m - W / 2) / dx;
      const ky = (dy > 0 ? H - m - H / 2 : m - H / 2) / dy;
      const s = Math.min(kx, ky);
      let x = W / 2 + dx * s, y = H / 2 + dy * s;
      // festen Anzeigen ausweichen: nächster freier Platz darunter, darüber oder daneben (auch an zwei Anzeigen vorbei),
      // ohne den Bildschirm zu verlassen
      const free = this.dodge({ x, y }, rects, r, m, W, H);
      x = free.x; y = free.y;
      // Pfeil zeigt von der Stelle des Hinweises aufs Ziel
      el.style.left = `${x / k}px`;
      el.style.top = `${y / k}px`;
      el.querySelector('.pointer').style.transform = `rotate(${Math.atan2(sy - y, sx - x)}rad)`;
      el.classList.add('show');
    }
    for (const [id, el] of this.els) {
      if (seen.has(id)) continue;
      el.remove();
      this.els.delete(id);
    }
  }

  dodge(p0, rects, r, m, W, H) {
    const hits = (p) => rects.filter((b) => !(p.x + r + GAP <= b.left || p.x - r - GAP >= b.right
      || p.y + r + GAP <= b.top || p.y - r - GAP >= b.bottom));
    const inside = (p) => p.x >= m && p.x <= W - m && p.y >= m && p.y <= H - m;
    if (!hits(p0).length) return p0;
    let front = [p0], best = null;
    for (let depth = 0; depth < 3 && !best; depth++) {
      const next = [];
      for (const p of front) {
        for (const b of hits(p)) {
          for (const q of [{ x: p.x, y: b.bottom + GAP + r }, { x: p.x, y: b.top - GAP - r },
            { x: b.left - GAP - r, y: p.y }, { x: b.right + GAP + r, y: p.y }]) {
            if (!inside(q)) continue;
            if (hits(q).length) { next.push(q); continue; }
            const d = Math.hypot(q.x - p0.x, q.y - p0.y);
            if (!best || d < best.d) best = { ...q, d };
          }
        }
      }
      front = next;
    }
    return best || p0;
  }

  hideAll() { for (const el of this.els.values()) el.classList.remove('show'); }
  destroy() { this.box.remove(); this.els.clear(); }
}
