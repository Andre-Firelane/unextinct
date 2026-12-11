// Aquarium der Zuflucht (plan.md 5.7): die mitgenommenen ausgestorbenen Fische (coll.fish.tank) schwimmen in
// Seitenansicht hinter der Scheibe hin und her, Meeresfische links, Flussfische rechts, in verschiedenen Höhen.
// Sie schwimmen waagerecht auf dem Bildschirm (Kachel tx+, ty-), so bleibt ihre Tiefe gleich. Bild: art/fish-<id>.svg
// (stil-tests/fische.cjs, Kopf links bei x=0, Schwanz bei 100).
import { FISH } from './fishing.js';

const MAX = 16;                                          // so viele Fische zeigt das Becken höchstens
const toW = (tx, ty) => ({ x: (tx - ty) * 32, y: (tx + ty) * 16 });
const rnd = (a, b) => a + Math.random() * (b - a);
const lenOf = (cm) => 82 * Math.sqrt(cm / 150);          // Länge in Weltpunkten (wie im Entwurf: Quastenflosser ≈ Ivy)

// welche Fische ins Becken kommen: jede Art reihum, die größten zuerst
export function tankShown(tank) {
  const by = {};
  for (const f of tank) if (FISH[f.id]) (by[f.id] = by[f.id] || []).push(f);
  for (const k in by) by[k].sort((a, b) => b.cm - a.cm);
  const out = [], lists = Object.values(by);
  for (let i = 0; out.length < MAX && lists.some((l) => l.length > i); i++) for (const l of lists) if (l[i] && out.length < MAX) out.push(l[i]);
  return out;
}

export class Aquarium {
  // box: sec.tank { sea: [tx0, tx1], river: [tx0, tx1], ty: [ty0, ty1], z: [z0, z1] }; depth0: Tiefe der Gehege-Ebene
  // sway: Pflanzen-Bilder { img, s } (tag 'sway'): schwingen um ihren Fußpunkt
  constructor(scene, box, tank, depth0, sway = []) {
    this.s = scene; this.box = box; this.t = 0;
    this.sway = sway.map(({ img, s }) => {
      const f = s.foot, w = toW((f[0] + f[2]) / 2, (f[1] + f[3]) / 2), W = img.displayWidth, H = img.displayHeight;
      img.setOrigin((w.x - s.x) / W, (w.y - s.y) / H).setPosition(w.x, w.y);   // Drehpunkt am Fuß
      return { img, ph: rnd(0, 6.28), sp: rnd(0.6, 1.1), amp: rnd(2.5, 4.5) };
    });
    // Blasen: steigen ab und zu in kleinen Ketten vom Grund bis zur Oberfläche
    this.bub = []; this.nextBub = rnd(0.3, 1.2);
    this.g = scene.add.graphics().setDepth(depth0 + 1.4e4);
    this.fish = tankShown(tank).map((f) => {
      const W = /river/i.test(FISH[f.id].pool) ? box.river : box.sea;
      const len = lenOf(f.cm), big = FISH[f.id].big;
      const tx = rnd(W[0] + 0.6, W[1] - 0.6), ty = rnd(box.ty[0], box.ty[1]);
      const o = { id: f.id, W, box, tx, ty, z: rnd(box.z[0], box.z[1]), zTo: 0, dir: Math.random() < 0.5 ? -1 : 1,
        speed: (big ? 0.28 : 0.5) * rnd(0.8, 1.2), pause: rnd(0, 2), ph: rnd(0, 6.28), len };
      o.zTo = o.z;
      o.img = scene.add.image(0, 0, `fish-${f.id}`).setScale(len / 100 / scene.RES);
      o.img.setOrigin((50 + 3) / 108, 0.5);   // Bildmitte = Körpermitte (viewBox ab x=-3)
      return o;
    });
    this.depth0 = depth0;
    this.place(0);
  }
  update(dt) {
    for (const o of this.fish) {
      o.ph += dt;
      if (o.pause > 0) o.pause -= dt;
      else {
        // waagerecht auf dem Bildschirm (tx+, ty−); stößt ty an Rückwand oder Scheibe, gleitet er an ihr entlang (nur tx)
        const st = o.dir * o.speed * dt, m = o.len / 64 / 2;   // halbe Länge in Kacheln: Kopf stößt nicht an
        let ntx = o.tx + st, nty = o.ty - st;
        if (nty < o.box.ty[0] || nty > o.box.ty[1]) nty = o.ty;
        if (ntx > o.W[1] - m || ntx < o.W[0] + m) { o.dir *= -1; o.pause = rnd(0.4, 1.6); }
        else {
          o.tx = ntx; o.ty = nty;
          if (Math.random() < dt * 0.06) { o.pause = rnd(1, 3); if (Math.random() < 0.4) o.dir *= -1; }
        }
      }
      if (Math.abs(o.zTo - o.z) < 2 && Math.random() < dt * 0.2) o.zTo = rnd(o.box.z[0], o.box.z[1]);
      o.z += Math.sign(o.zTo - o.z) * Math.min(Math.abs(o.zTo - o.z), 6 * dt);
    }
    this.place(dt);
    this.t += dt;
    for (const p of this.sway) p.img.setAngle(Math.sin(this.t * p.sp + p.ph) * p.amp + Math.sin(this.t * p.sp * 2.3 + p.ph) * p.amp * 0.3);
    this.bubbles(dt);
  }
  bubbles(dt) {
    const B = this.box;
    if ((this.nextBub -= dt) <= 0) {
      this.nextBub = rnd(0.8, 2.6);
      const W = Math.random() < 0.6 ? B.sea : B.river, tx = rnd(W[0] + 0.3, W[1] - 0.3), ty = rnd(B.ty[0] - 1, B.gy - 0.4), n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) this.bub.push({ tx: tx + rnd(-0.08, 0.08), ty, z: -i * 9, r: rnd(1.2, 2.8), v: rnd(22, 34), ph: rnd(0, 6.28) });
    }
    const g = this.g.clear();
    for (const b of this.bub) {
      b.z += b.v * dt; b.ph += dt * 3;
      if (b.z < 0) continue;
      const w = toW(b.tx, b.ty), x = w.x + Math.sin(b.ph) * 1.8, y = w.y - b.z, a = b.z > B.top - 20 ? Math.max(0, (B.top - b.z) / 20) : 1;
      g.lineStyle(1, 0xE8FAFF, 0.65 * a).strokeCircle(x, y, b.r);
      g.fillStyle(0xFFFFFF, 0.5 * a).fillCircle(x - b.r * 0.35, y - b.r * 0.35, b.r * 0.3);
    }
    this.bub = this.bub.filter((b) => b.z < B.top);
  }
  place() {
    for (const o of this.fish) {
      const w = toW(o.tx, o.ty), bob = Math.sin(o.ph * 1.3) * 2.5;
      o.img.setPosition(w.x, w.y - o.z + bob).setFlipX(o.dir > 0).setDepth(this.depth0 + w.y);   // Kopf links im Bild: nach rechts gespiegelt
      o.img.setAngle(Math.sin(o.ph * (o.pause > 0 ? 1.2 : 3.2)) * (o.pause > 0 ? 1 : 2.5));
    }
  }
  destroy() { for (const o of this.fish) o.img.destroy(); this.fish = []; this.g.destroy(); }
}
