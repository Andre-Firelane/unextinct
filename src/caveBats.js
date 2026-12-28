// Fledermäuse in der Bärenhöhle (plan.md 6d.7, neues Konzept, Bauschritt D). Sie hängen in kleinen Gruppen an der Decke über
// dem Weg zur Mutter: in der Halle über dem Durchgang nördlich der Felssäule (südlich kommt man außen herum) und über dem
// engen Gang danach (dort nur mit Leise-Sohlen). Läuft Ivy ohne Leise-Sohlen darunter durch, fliegt die Gruppe auf
// (onScare: das Junge erschrickt, src/caveBear.js), nach einer Weile hängen sie wieder da. Am Boden darunter verrät Kot die
// Stelle. Man sieht sie nur im Lichtkreis (die Dunkelheit liegt über ihnen), mit der Fackel früher.
// Bilder: stil-tests/cavebat.cjs (Entwurf A), Bögen cavebat-hangIdle / -wake / -flyLoop.

import { sfx } from './sound.js';

const N_BATS = [5, 6];               // so viele je Gruppe
const SPREAD = [26, 9];              // so weit verteilt (x, y am Boden)
const HANG_H = [86, 104];            // so hoch hängen sie (Decke)
const TRIGGER_R = 62;                // so nah (Abstand am Boden) unter der Gruppe: sie hören Ivy
const FLY_T = 2.8, BACK_T = 4.5;     // so lange fliegen sie sichtbar, so lange bis sie wieder hängen (kurz: wer das Junge holt
                                     // und ohne Leise-Sohlen zurückkommt, scheucht sie wieder auf, Andre)
const FADE_IN = 1.2;
// neues Fangsystem (Andre, 28. Dezember 2026, plan.md 6d.7 Umbau): Dösen (großer Hörkreis) und fester Schlaf (kleiner) im
// Wechsel. Ivy hören sie schleichend nie, gehend schon; das Junge tapst laut. Durch geht es nur im festen Schlaf.
const DOZE = [3, 5], DEEP = [5, 8];   // so lange dösen sie bzw. schlafen sie fest (fester Schlaf geteilt durch die Nervosität der Lichtung)
const HEAR_DOZE = 62, HEAR_DEEP = 18; // Hörweite (am Boden, y doppelt)
const BAT_D = 8.4e4;                 // über allen Figuren, unter der Dunkelheit (8.5e4)
const gdist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 2);
const rnd = (a, b) => a + Math.random() * (b - a);

export class CaveBats {
  constructor(scene, CS, FPS, spots) {
    this.s = scene; this.CS = CS; this.FPS = FPS;
    const p = spots.pillar, gs = spots.gangs;
    // Schwarm 1 in der Halle über dem Durchgang nördlich der Säule (die Säule reicht bis an die Südwand: kein Weg außen herum).
    // Schwarm 2 im langen Gang zur Schlafkammer, mit Abstand: einmal Sohlen reicht nicht für beide (5 s), man wartet das
    // Aufladen ab. Dazwischen der Rastplatz (safe) gleich hinter der Halle: dorthin rennt das Junge, wenn es bei Schwarm 2 erschrickt.
    const lerp = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
    this.safe = { ...lerp(gs[6], gs[7], 0.6), seg: 6 };   // seg: liegt zwischen gangs[seg] und gangs[seg+1]
    const safe1 = { ...lerp(gs[1], gs[2], 0.45), seg: 1 };   // Schwarm 1: das Junge rennt zurück bis kurz hinter die Abzweigung zu seiner Kammer, so weit, dass Ivy es holen muss
    this.groups = [{ x: gs[4].x, y: gs[4].y + 6, pack: 1, safe: safe1 }, { x: gs[10].x, y: gs[10].y, pack: 2, safe: this.safe }]
      .map((c) => ({ ...c, state: 'hang', t: 0, bats: [] }));
    const G = scene.add.graphics().setDepth(-9.5e4);   // Kot am Boden: helle Spritzer unter jeder Gruppe
    for (const g of this.groups) {
      const n = Math.floor(rnd(N_BATS[0], N_BATS[1] + 1));
      for (let i = 0; i < n; i++) {
        const b = { dx: rnd(-SPREAD[0], SPREAD[0]), dy: rnd(-SPREAD[1], SPREAD[1]), h: rnd(...HANG_H), ph: Math.random() * 48,
          mirror: Math.random() < 0.5, img: scene.sprite('cavebat-hangIdle', 0, 0, 0).setScale(CS / scene.RES).setDepth(BAT_D) };
        g.bats.push(b);
        for (let k = 0; k < 3; k++) G.fillStyle(0xD9D2C4, 0.55).fillEllipse(g.x + b.dx + rnd(-6, 6), g.y + b.dy + rnd(-3, 3), rnd(2, 4), rnd(1.2, 2.2));
      }
    }
    this.gx = null;
    for (const G of this.groups) { G.deep = Math.random() < 0.5; G.sleepFor = rnd(...(G.deep ? DEEP : DOZE)); G.sleepT = G.sleepFor * Math.random(); }
    this.hudG = scene.add.graphics().setDepth(9.1e4);   // Hörkreis und Schlaf-Balken über der Dunkelheit
  }
  hearR(G) { return G.deep ? HEAR_DEEP : HEAR_DOZE; }

  // Ivy darunter ohne Leise-Sohlen (und in Bewegung): die Gruppe fliegt auf
  // cub: das Junge (laut, wenn es läuft); nerv: Nervosität der Lichtung (fester Schlaf kürzer)
  update(dt, onScare, cub = null, nerv = 1) {
    const s = this.s, g = s.girl;
    const moved = this.gx !== null && Math.hypot(g.x - this.gx, g.y - this.gy) > 0.3;
    this.gx = g.x; this.gy = g.y;
    const cubLoud = cub && (cub.walking || cub.mode === 'spooked');
    for (const G of this.groups) {
      G.t += dt;
      if (G.state === 'hang' && (G.sleepT -= dt) <= 0) { G.deep = !G.deep; G.sleepFor = rnd(...(G.deep ? DEEP : DOZE)) / (G.deep ? nerv : 1); G.sleepT = G.sleepFor; }
      const R = this.hearR(G) * 2;
      if (G.state === 'hang' && ((moved && !s.isQuiet() && gdist(g, G) < R) || (cubLoud && gdist(cub, G) < R))) this.scare(G, onScare);
      else if (G.state === 'fly' && G.t > BACK_T) { G.state = 'back'; G.t = 0; }
      else if (G.state === 'back' && G.t > FADE_IN) G.state = 'hang';
      if (G.state === 'fly') for (const b of G.bats) {
        // flattern auseinander und nach oben, im Bogen
        if (G.t > b.delay) { b.vx += Math.sin(G.t * 3 + b.ph) * 60 * dt; b.fx += b.vx * dt; b.fy += b.vy * dt; b.vy -= 14 * dt; }
      }
    }
  }
  scare(G, onScare) {
    G.state = 'fly'; G.t = 0;
    for (const b of G.bats) {
      const a = rnd(0, Math.PI * 2);
      b.delay = rnd(0, 0.35); b.fx = 0; b.fy = 0; b.vx = Math.cos(a) * rnd(70, 120); b.vy = Math.sin(a) * rnd(25, 50) - 30;
    }
    for (let i = 0; i < 3; i++) this.s.time.delayedCall(i * 140, () => sfx('bat', { vol: 0.5 - i * 0.1, detune: 500 + Math.random() * 300 }));
    if (onScare) onScare(G);
  }

  draw() {
    const s = this.s, N = s.nightFx, F = this.FPS, H = this.hudG, g = s.girl, CS = this.CS;
    // Hörkreis am Boden (gestrichelt) und über der Gruppe ein Balken: fester Schlaf grün (wie lange noch), dösend ein „z“-loser Ring
    H.clear();
    for (const G of this.groups) {
      if (G.state !== 'hang' || gdist(g, G) > 700) continue;
      const r = this.hearR(G), gy = G.y - s.elev(G.x, G.y), n = 32;
      H.lineStyle(1.4, G.deep ? 0x8FC7E8 : 0xFFF7EA, G.deep ? 0.45 : 0.6);
      for (let i = 0; i < n; i += 2) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2; H.lineBetween(G.x + Math.cos(a0) * r, gy + Math.sin(a0) * r / 2, G.x + Math.cos(a1) * r, gy + Math.sin(a1) * r / 2); }
      if (G.deep) {
        const left = Math.max(0, G.sleepT / G.sleepFor), w = 30 * CS, h = 4.5 * CS, bx = G.x - w / 2, by = gy - 112 * CS;
        H.fillStyle(0x2C3A44, 0.6).fillRoundedRect(bx - CS, by - CS, w + 2 * CS, h + 2 * CS, 2.5 * CS);
        H.fillStyle(left < 0.25 ? 0xE0902E : 0x4FAE5E, 0.95).fillRoundedRect(bx, by, Math.max(h, w * left), h, 2 * CS);
      }
    }
    for (const G of this.groups) for (const b of G.bats) {
      const x0 = G.x + b.dx, y0 = G.y + b.dy, gy = y0 - s.elev(x0, y0) - b.h;
      let key = 'cavebat-hangIdle', fr = s.time_ * F + b.ph, x = x0, y = gy, al = 1;
      if (G.state === 'fly') {
        const k = G.t - b.delay;
        if (k < 12 / 24) { key = 'cavebat-wake'; fr = Math.min(11, k * 24); }
        else { key = 'cavebat-flyLoop'; fr = k * 24; x = x0 + b.fx; y = gy + b.fy; }
        al = Math.max(0, Math.min(1, (FLY_T - k) / 0.6));
      } else if (G.state === 'back') al = Math.min(1, G.t / FADE_IN);
      b.img.setVisible(al > 0.01).setAlpha(al);
      if (al <= 0.01) continue;
      s.show(b.img, key, Math.floor(fr) % s.S[key].N, key === 'cavebat-flyLoop' ? b.vx > 0 : b.mirror);
      s.at(b.img, x, y);
      b.img.setTint(N ? N.tintOf(N.darkAt({ x: x0, y: y0 })) : 0xFFFFFF);
    }
  }
}
