// Alk-Halle (Zuflucht, Andre 11. Dezember 2026, stil-tests/zuflucht-berg.cjs alkhalle): die Riesenalke leben auf drei
// Höhen: Felssockel (Land, Ivy kommt über die Treppe hinauf), Eisschollen im Becken und im Wasser. Von Zeit zu Zeit taucht
// einer ab, dann sieht man ihn hinter dem Unterwasserfenster vorn am Becken rudern.
// Seit 11. Dezember 2026 (Andre) leben hier auch die Labradorenten: gleiches Verhalten, eigener Ruf, unter Wasser 'under'.
// Daten je Gehege (pen.hall): land [x0, y0, x1, y1] mit landZ, pool [x0, y0, x1, y1] mit waterZ, floes [[cx, cy, r, z]],
// win { u0, u1, at, z0, z1 } (Fenster in der Ebene ty = at, Höhe z0..z1 über dem Steg).
// Je Alk: a.hz ('land' | 'floe' | 'water'), a.z (Höhe über dem Steg), a.plan (Schritte), a.ang (Neigung beim Sprung).
import { callAt } from './sound.js';

const FPS = 25, CS = 0.8, SWIM_V = 24;
const DIVE_K = 0.6, DIVE_MID = { auk: 23.4, duck: 4 };   // Taucher hinter der Scheibe kleiner (wirkt weiter weg, passt ins Fenster); Körpermitte so weit über dem Fußpunkt des Bildes
const DIVE_ANIM = { auk: 'dive', duck: 'under' };   // Bild unter Wasser je Art
// Ruf je Art (Alk: vorerst die Ralle tiefer)
export const hallCall = (s, a, vol = 1) => (a.sp === 'duck' ? callAt(s, 'duck_2', a, { vol }) : callAt(s, 'rail', a, { vol, detune: -300 }));
const toW = (tx, ty) => ({ x: (tx - ty) * 32, y: (tx + ty) * 16 });
const toT = (x, y) => ({ tx: (x / 32 + y / 16) / 2, ty: (y / 16 - x / 32) / 2 });
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
// gezeichnete Scholle (hall.floes r ist nur die Standfläche, 0,55 davon) plus Rand für den Alk, in Kacheln; Ellipse mit y · 0,8
const floeR = (f) => f[2] / 0.55 * 0.95 + 0.15;
const inPool = (H, q) => q.tx >= H.pool[0] && q.tx <= H.pool[2] && q.ty >= H.pool[1] && q.ty <= H.pool[3];

export class AukHall {
  constructor(scene, D) { this.s = scene; this.D = D; }   // D: Tiefen-Ebenen der Szene

  // Startplatz: meist auf dem Sockel, sonst auf einer Scholle oder im Wasser
  place(a) {
    const H = a.pen.hall, r = Math.random();
    a.back = false; a.ang = 0; a.plan = null; a.t = rand(0.5, 4);
    if (r < 0.5) this.put(a, this.landPoint(a) || toW(H.land[0] + 1, H.land[1] + 1), 'land', H.landZ);
    else if (r < 0.8) { const f = H.floes[Math.floor(Math.random() * H.floes.length)]; this.put(a, this.floePoint(f), 'floe', f[3], f); }
    else this.put(a, this.waterPoint(H), 'water', H.waterZ);
  }
  put(a, p, hz, z, floe = null) { a.x = p.x; a.y = p.y; a.hz = hz; a.z = z; a.floe = floe; a.anim = hz === 'water' ? 'swim' : 'idle'; }
  landPoint(a) { return this.s.randomIn(a, a.pen); }
  // freie Stelle im Becken (nicht auf einer Scholle)
  waterPoint(H, ty = null) {
    const [x0, y0, x1, y1] = H.pool;
    for (let k = 0; k < 30; k++) {
      const tx = rand(x0, x1), y = ty === null ? rand(y0, y1) : clamp(ty, y0, y1);
      if (!H.floes.some((f) => Math.hypot(tx - f[0], (y - f[1]) / 0.8) < floeR(f))) return toW(tx, y);
    }
    return toW(x0 + 0.3, ty === null ? (y0 + y1) / 2 : clamp(ty, y0, y1));
  }
  floePoint(f) { const an = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * f[2]; return toW(f[0] + Math.cos(an) * r, f[1] + Math.sin(an) * r * 0.8); }

  // ---------- Ablauf je Bild ----------
  update(a, dt) {
    if (!a.hz) this.place(a);
    if (a.dive) return;                                   // taucht gerade (diver), sein Bild ist versteckt
    if (a.plan && a.plan.length) { this.step(a, dt); return; }
    a.frame += dt * FPS;
    a.anim = a.hz === 'water' ? 'swim' : a.anim === 'swim' || a.anim === 'walk' ? 'idle' : a.anim;
    // Hilde kommt mit Futter: alle an Land, zu ihrer Futterstelle; dort aufgeregt hüpfen
    if (a.excited) {
      const fp = this.s.food && this.s.food[a.pen.id];
      if (a.hz !== 'land') { this.planTo(a, 'land', fp ? this.nearLand(a, fp) : null); return; }
      if (fp && dist(a, fp) > 60) { const p = this.nearLand(a, fp); if (p && dist(a, p) > 6) { a.plan = [{ k: 'walk', p }]; return; } }
      a.hopT = (a.hopT || Math.random() * 3) + dt; a.hop = -Math.abs(Math.sin(a.hopT * 7)) * 3;
      const kp = this.s.workers.find((o) => o.keeper); if (kp) a.mirror = kp.x > a.x;
      a.anim = 'idle'; return;
    }
    if (a.mode === 'walk') a.mode = 'idle';               // nach dem Folgen (updateFriend) wieder selbst weiter
    a.t -= dt;
    if (a.t > 0) return;
    a.t = rand(3, 8);
    // Wunsch: an die Vorderkante des Sockels, damit Ivy ihn erreicht, dann warten
    if (a.need) { if (a.hz === 'land') { const H = a.pen.hall, { tx } = toT(a.x, a.y), p = toW(clamp(tx, H.land[0] + 0.3, H.land[2] - 0.3), H.land[3] - 0.15);
      if (this.s.okFor(a, p.x, p.y) && dist(a, p) > 8) a.plan = [{ k: 'walk', p }]; } a.t = 1.5; return; }
    const r = Math.random();
    if (a.hz === 'water' && r < 0.4) { this.dive(a); return; }
    if (a.hz !== 'water' && r < 0.3) { a.anim = Math.random() < 0.5 ? 'call' : 'idle'; a.frame = 0; if (a.anim === 'call') hallCall(this.s, a, 0.4); return; }
    const dest = r < 0.62 ? 'land' : r < 0.82 ? 'floe' : 'water';
    this.planTo(a, dest);
  }
  // Punkt an Land möglichst nah an p (für die Futterstelle)
  nearLand(a, p) {
    for (let k = 0; k < 30; k++) { const an = Math.random() * Math.PI * 2, r = rand(26, 50 + k * 2), q = { x: p.x + Math.cos(an) * r, y: p.y + Math.sin(an) * r * 0.5 }; if (this.s.okFor(a, q.x, q.y)) return q; }
    return null;
  }

  // Weg zum Ziel: an Land laufen, an der Kante ins Wasser hüpfen, schwimmen, auf Scholle oder Sockel hinaufhüpfen
  planTo(a, dest, target = null) {
    const H = a.pen.hall, plan = [];
    let floe = null, P = target;
    if (dest === 'land') P = P || this.landPoint(a);
    else if (dest === 'floe') { floe = H.floes.filter((f) => f !== a.floe)[0] || H.floes[0]; if (a.floe && Math.random() < 0.5) floe = H.floes.find((f) => f !== a.floe) || floe; P = this.floePoint(floe); }
    else P = this.waterPoint(H);
    if (!P) return;
    const { ty: pty } = toT(P.x, P.y), cur = toT(a.x, a.y);
    if (a.hz === 'land') {
      if (dest === 'land') { plan.push({ k: 'walk', p: P }); a.plan = plan; return; }
      const ty = clamp(cur.ty, H.land[1] + 0.3, H.land[3] - 0.3), edge = toW(H.land[2] - 0.05, ty);
      if (!this.s.okFor(a, edge.x, edge.y)) return;
      plan.push({ k: 'walk', p: edge }, { k: 'hopIn', p: toW(H.pool[0] + 0.25, ty) });
    } else if (a.hz === 'floe') {
      const f = a.floe, an = Math.atan2(pty - f[1], toT(P.x, P.y).tx - f[0]);
      const w = toT(toW(f[0] + Math.cos(an) * (f[2] + 0.7), f[1] + Math.sin(an) * (f[2] + 0.6)).x, toW(f[0] + Math.cos(an) * (f[2] + 0.7), f[1] + Math.sin(an) * (f[2] + 0.6)).y);
      plan.push({ k: 'hopIn', p: toW(clamp(w.tx, H.pool[0], H.pool[2]), clamp(w.ty, H.pool[1], H.pool[3])) });
    }
    // jetzt im Wasser (oder gleich nach dem Sprung)
    if (dest === 'water') plan.push({ k: 'swim', p: P });
    else if (dest === 'floe') {
      const from = plan.length ? toT(plan[plan.length - 1].p.x, plan[plan.length - 1].p.y) : cur;
      const an = Math.atan2(from.ty - floe[1], from.tx - floe[0]);
      const e = toW(clamp(floe[0] + Math.cos(an) * (floe[2] + 0.6), H.pool[0], H.pool[2]), clamp(floe[1] + Math.sin(an) * (floe[2] + 0.5), H.pool[1], H.pool[3]));
      plan.push({ k: 'swim', p: e }, { k: 'hopOut', p: P, z: floe[3], hz: 'floe', floe });
    } else {
      const ty = clamp(pty, H.land[1] + 0.3, H.land[3] - 0.3);
      const top = toW(H.land[2] - 0.25, ty);
      if (!this.s.okFor(a, top.x, top.y)) return;
      plan.push({ k: 'swim', p: toW(H.pool[0] + 0.2, ty) }, { k: 'hopOut', p: top, z: H.landZ, hz: 'land' }, { k: 'walk', p: P });
    }
    a.plan = plan;
  }

  // Weg im Wasser: liegt eine Scholle auf der Strecke, ein Wegpunkt seitlich daran vorbei (Andre: nie über die Schollen
  // schwimmen). Schollen, auf denen Start oder Ziel liegt (abspringen, anlegen), zählen nicht. Liefert die Punkte nach A.
  route(H, A, B, depth = 0) {
    for (const f of H.floes) {
      const R = floeR(f), e = (q) => ({ x: q.tx - f[0], y: (q.ty - f[1]) / 0.8 }), a = e(A), b = e(B);
      if (Math.hypot(a.x, a.y) < R || Math.hypot(b.x, b.y) < R) continue;
      const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1, t = clamp(-(a.x * dx + a.y * dy) / L2, 0, 1);
      const cx = a.x + dx * t, cy = a.y + dy * t, d = Math.hypot(cx, cy);
      if (d >= R) continue;
      const l = Math.sqrt(L2), n1 = d > 0.01 ? [cx / d, cy / d] : [-dy / l, dx / l];
      // beide Seiten: lieber die, die ganz im Becken liegt
      const side = (k) => ({ tx: f[0] + n1[0] * k * (R + 0.25), ty: f[1] + n1[1] * k * (R + 0.25) * 0.8 });
      const W0 = side(1), W1 = side(-1), raw = inPool(H, W0) || !inPool(H, W1) ? W0 : W1;
      const W = { tx: clamp(raw.tx, H.pool[0], H.pool[2]), ty: clamp(raw.ty, H.pool[1], H.pool[3]) };
      if (depth > 4) return [W, B];
      return [...this.route(H, A, W, depth + 1), ...this.route(H, W, B, depth + 1)];
    }
    return [B];
  }

  step(a, dt) {
    const st = a.plan[0], H = a.pen.hall;
    if (st.k === 'swim' && !st.routed) {
      st.routed = true;
      const way = this.route(H, toT(a.x, a.y), toT(st.p.x, st.p.y));
      if (way.length > 1) { a.plan.splice(0, 1, ...way.slice(0, -1).map((q) => ({ k: 'swim', p: toW(q.tx, q.ty), routed: true })), st); return; }
    }
    if (st.k === 'walk' || st.k === 'swim') {
      const swim = st.k === 'swim', v = swim ? SWIM_V : a.S.v;
      const d = dist(a, st.p), m = Math.min(d, v * dt);
      if (d > 0.5) {
        const dx = st.p.x - a.x, dy = st.p.y - a.y;
        if (!swim && !this.s.okFor(a, a.x + dx / d * m, a.y + dy / d * m)) { a.plan = null; a.anim = 'idle'; return; }
        a.x += dx / d * m; a.y += dy / d * m;
        a.back = false; if (Math.abs(dx) > 0.2) a.mirror = dx > 0;
      }
      if (swim) { a.anim = 'swim'; a.frame += dt * FPS; a.z = H.waterZ; }
      else { a.anim = 'walk'; const tr = (this.s.art.figs[a.sp] && this.s.art.figs[a.sp].TRAVEL) || 14; a.walkAcc += m / (tr * CS / 12); a.frame = a.walkAcc; }
      if (d - m < 0.5) { a.plan.shift(); if (!a.plan.length) { a.anim = swim ? 'swim' : 'idle'; a.frame = 0; a.t = rand(2, 6); } }
      return;
    }
    // Sprung (hopIn: ins Wasser, hopOut: hinauf auf Scholle oder Sockel): Bogen, leicht nach vorn gekippt
    if (!st.from) { st.from = { x: a.x, y: a.y, z: a.z }; st.k0 = 0; st.dur = st.k === 'hopIn' ? 0.55 : 0.6; a.mirror = st.p.x > a.x; a.back = false; }
    st.k0 = Math.min(1, st.k0 + dt / st.dur);
    const k = st.k0, z1 = st.k === 'hopIn' ? H.waterZ : st.z;
    a.x = st.from.x + (st.p.x - st.from.x) * k; a.y = st.from.y + (st.p.y - st.from.y) * k;
    a.z = st.from.z + (z1 - st.from.z) * k + Math.sin(Math.PI * k) * 16;
    a.anim = 'idle'; a.ang = (a.mirror ? 1 : -1) * (st.k === 'hopIn' ? 20 + 50 * k : 30 * (1 - k));
    if (k >= 1) {
      a.ang = 0; a.z = z1;
      if (st.k === 'hopIn') { a.hz = 'water'; a.floe = null; a.anim = 'swim'; this.splash(a); }
      else { a.hz = st.hz; a.floe = st.floe || null; a.anim = 'idle'; if (st.from.z <= H.waterZ + 1) this.splash({ x: st.from.x, y: st.from.y, z: H.waterZ, pen: a.pen }, 0.6); }
      a.plan.shift();
      if (!a.plan.length) { a.t = rand(2, 6); a.frame = 0; }
    }
  }

  // ---------- Tauchen hinter dem Fenster ----------
  // Der Alk taucht an seiner Stelle ab (Spritzer), rudert hinter der Scheibe einmal quer, taucht vorn wieder auf.
  dive(a, opts = {}) {
    const s = this.s, H = a.pen.hall, W = H.win;
    a.dive = true; a.plan = null;
    this.splash(a);
    a.img.setVisible(false); if (a.nameTag) a.nameTag.setVisible(false);
    const right = opts.right ?? Math.random() < 0.5, u0 = right ? W.u0 : W.u1, u1 = right ? W.u1 : W.u0;
    const span = opts.span || 1, uEnd = u0 + (u1 - u0) * span;
    const z = (W.z0 - 6 + W.z1 + 8) / 2 + (opts.z === undefined ? rand(-2, 2) : 0);   // Körpermitte in der Mitte des Wasserkörpers
    const dk = `${a.vk}-${DIVE_ANIM[a.sp] || 'dive'}`, key = s.textures.exists(dk) ? dk : null, mid = DIVE_MID[a.sp] ?? DIVE_MID.auk;
    const pt = (u, zz) => { const w = toW(u, W.at); return { x: w.x, y: w.y - zz }; };
    const mask = s.make.graphics({ add: false });
    mask.fillStyle(0xffffff).fillPoints([pt(W.u0 - 0.3, W.z0 - 8), pt(W.u1 + 0.3, W.z0 - 8), pt(W.u1 + 0.3, W.z1 + 10), pt(W.u0 - 0.3, W.z1 + 10)], true);
    const gm = mask.createGeometryMask();
    const depth = this.D.pen2 + pt(W.u1, 0).y;
    const sc = CS * a.size * DIVE_K, img = key ? s.add.image(0, 0, key, 0).setScale(sc / s.RES).setTint(0xc8e2ee).setDepth(depth).setMask(gm) : null;
    const bub = s.add.graphics().setDepth(depth + 1).setMask(gm);
    const bubbles = [];
    const ms = Math.abs(uEnd - u0) * 32 / 34 * 1000 + 300;
    return new Promise((done) => {
      const o = { k: 0 };
      s.tweens.add({ targets: o, k: 1, duration: ms, ease: 'Sine.inOut',
        onUpdate: (tw) => {
          const zc = z + Math.sin(o.k * Math.PI * 2) * 3, p = pt(u0 + (uEnd - u0) * o.k, zc);
          if (img) { s.show(img, key, s.time.now / 1000 * FPS, right); img.setPosition(p.x + (img.flipOff || 0), p.y + mid * sc); }
          // Bläschen steigen bis zur Wasserlinie
          if (Math.random() < 0.12) bubbles.push({ x: p.x + (right ? -14 : 14), y: p.y - 6, lim: p.y - (W.z1 + 10 - zc), r: rand(1.2, 2.6), v: rand(18, 30) });
          bub.clear().lineStyle(1, 0xe8faff, 0.8);
          for (const b of bubbles) { b.y -= b.v * 0.016; if (b.y > b.lim) bub.strokeCircle(b.x + Math.sin(b.y / 6) * 1.2, b.y, b.r); }
        },
        onComplete: () => {
          if (img) img.destroy(); bub.destroy(); mask.destroy();
          // vorn wieder auftauchen, nah an der Stelle, wo er hinter der Scheibe war
          const end = toT(pt(uEnd, 0).x, pt(uEnd, 0).y);
          const p = opts.at || this.waterPoint(H, H.pool[3] - rand(0.2, 0.9));
          if (!opts.at) { const q = toW(clamp(end.tx, H.pool[0], H.pool[2]), toT(p.x, p.y).ty); p.x = q.x; p.y = q.y; }
          this.put(a, p, 'water', H.waterZ);
          a.dive = false; a.img.setVisible(true); if (a.nameTag) a.nameTag.setVisible(true);
          this.splash(a, 0.7); a.t = rand(2, 5); a.frame = 0;
          done();
        } });
    });
  }

  // Ring auf dem Wasser
  splash(a, k = 1) {
    const s = this.s, g = s.add.graphics().setDepth(this.D.pen0 + a.y + 2);
    const y = a.y - (a.z ?? a.pen.hall.waterZ), o = { t: 0 };
    s.tweens.add({ targets: o, t: 1, duration: 700, onUpdate: () => {
      g.clear().lineStyle(1.6, 0xe8f4f8, (1 - o.t) * 0.9).strokeEllipse(a.x, y, (10 + o.t * 26) * k, (3 + o.t * 8) * k);
      if (o.t < 0.4) g.fillStyle(0xffffff, 0.8 * (1 - o.t / 0.4)).fillCircle(a.x - 6, y - 6 - o.t * 18, 1.8).fillCircle(a.x + 5, y - 8 - o.t * 22, 1.5).fillCircle(a.x, y - 10 - o.t * 26, 2);
    }, onComplete: () => g.destroy() });
  }

  // ---------- Spielen (Wunsch „spielen“, Ivy steht auf dem Sockel) ----------
  // Ivy wirft einen Fisch ins Becken, der Alk hüpft hinterher, taucht hinter dem Fenster nach ihm, kommt mit ihm hoch,
  // hüpft zurück auf den Sockel, schluckt ihn und freut sich.
  async play(a, g, hand) {
    const s = this.s, H = a.pen.hall, cur = toT(a.x, a.y);
    const ty = clamp(cur.ty, H.pool[1] + 0.6, H.pool[3] - 0.3), wp = toW(H.pool[0] + 0.6, ty), wy = wp.y - H.waterZ;
    // Fisch fliegt in einem Bogen ins Wasser
    const fish = s.add.graphics().fillStyle(0x9fb4c0, 1).fillEllipse(0, 0, 11, 4.4).fillTriangle(5, 0, 9, -3, 9, 3).fillStyle(0x2c3a44, 1).fillCircle(-3.6, -0.6, 0.8);
    const h0 = hand(), o = { k: 0 };
    fish.setPosition(h0.x, h0.y).setDepth(this.D.front - 1);
    await new Promise((r) => s.tweens.add({ targets: o, k: 1, duration: 750, onUpdate: () => { fish.setPosition(h0.x + (wp.x - h0.x) * o.k, h0.y + (wy - h0.y) * o.k - Math.sin(Math.PI * o.k) * 46); fish.setAngle(o.k * 300); }, onComplete: r }));
    fish.destroy();
    this.splash({ x: wp.x, y: wp.y, z: H.waterZ, pen: a.pen }, 0.8);
    a.holdFrame = false;
    // an die Kante, hinein, tauchen (kurzes Stück hinter der Scheibe), mit dem Fisch wieder hoch
    const edge = toW(H.land[2] - 0.05, clamp(cur.ty, H.land[1] + 0.3, H.land[3] - 0.3));
    a.plan = [{ k: 'walk', p: edge }, { k: 'hopIn', p: toW(H.pool[0] + 0.25, toT(edge.x, edge.y).ty) }, { k: 'swim', p: wp }];
    await this.runPlan(a);
    await this.dive(a, { right: true, span: 0.45, at: { x: wp.x, y: wp.y }, z: (H.win.z0 + H.win.z1) / 2 });
    a.plan = [{ k: 'hopOut', p: toW(H.land[2] - 0.3, ty), z: H.landZ, hz: 'land' }];
    await this.runPlan(a);
    a.back = false; a.mirror = g.x > a.x;
    callAt(s, 'rail', a, { detune: -300 });
    await s.playOnce(a, 'gulp');
    await s.loopAnim(a, 'joy', 1000);
  }
  // Schritte abspielen, während das Tier im Spiel steckt (a.script: updateAnimal macht nichts), bis alle erledigt sind
  runPlan(a) {
    return new Promise((done) => {
      const tick = (time, delta) => {
        if (!a.plan || !a.plan.length) { this.s.events.off('update', tick); done(); return; }
        this.step(a, Math.min(0.05, delta / 1000));
      };
      this.s.events.on('update', tick);
    });
  }
}
