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
  constructor(scene, box, tank, depth0) {
    this.s = scene;
    this.fish = tankShown(tank).map((f) => {
      const W = FISH[f.id].pool === 'river' ? box.river : box.sea;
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
  }
  place() {
    for (const o of this.fish) {
      const w = toW(o.tx, o.ty), bob = Math.sin(o.ph * 1.3) * 2.5;
      o.img.setPosition(w.x, w.y - o.z + bob).setFlipX(o.dir > 0).setDepth(this.depth0 + w.y);   // Kopf links im Bild: nach rechts gespiegelt
      o.img.setAngle(Math.sin(o.ph * (o.pause > 0 ? 1.2 : 3.2)) * (o.pause > 0 ? 1 : 2.5));
    }
  }
  destroy() { for (const o of this.fish) o.img.destroy(); this.fish = []; }
}
