// Lastenplattform für große Tiere (plan.md 2, entschieden 11. Dezember 2026, Andre).
// Große Tiere (BIG) folgen nicht in der Schlange: sie verdeckten fast die ganze Sicht. Gleich nach dem Fang senkt sich dort,
// wo sie gefangen wurden, eine eigene Plattform aus der Wolkenlücke. Das Tier steigt von selbst auf (ein Stück weg von Ivy),
// frisst das Futter darauf und schwebt leicht schaukelnd nach oben. Kein Greifarm, kein Strahl, keine Zwischensequenz.
// Ein Mammut nimmt sein Kalb mit. Gezählt wird das Tier gleich beim Fang (Roster), hochfahren darf Ivy erst, wenn alle
// Plattformen oben sind (busy()).
import { Loop } from './sound.js';

export const BIG = new Set(['mammoth', 'rhino', 'deer']);
const FEED = { mammoth: 0, rhino: 0, deer: 1 };   // Bild in fx-cargoFeed: 0 Gras, 1 Weidenzweige
const R = 92, RY = 46;              // Plattform (wie stil-tests/fx.cjs cargoBack)
const TOP = -420;                   // von so hoch kommt sie
const WAIT_T = 0.9;                 // nach dem Fang: Freude zu Ende, dann kommt sie
const DOWN_T = 2.4, EAT_T = 1.6, UP_T = 3.4;
const SPOT = 22;                    // das Tier steht so weit hinter der Mitte, das Futter liegt vor ihm
const FEED_X = 50;
const BOARD_V = 46;                 // so gemächlich steigt es auf
const easeIn = (x) => Math.pow(x, 2.2), easeOut = (x) => 1 - Math.pow(1 - x, 2.2);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export class Cargo {
  constructor(s, k) {
    this.s = s; this.k = k;
    this.list = [];                 // Plattformen unterwegs
    this.shipped = [];              // Tiere, die schon oben sind
    this.loop = new Loop('lift');
  }

  // Tiere, die gerade auf einer Plattform sind (für Zählen und Abschluss der Lichtung)
  riding() { return this.list.flatMap((c) => c.animals); }
  all() { return [...this.shipped, ...this.riding()]; }
  busy() { return this.list.length > 0; }

  // Fang eines großen Tiers: Plattform bestellen (das Kalb fährt mit)
  start(a, calf) {
    const s = this.s, g = s.girl;
    const animals = calf ? [a, calf] : [a];
    for (const x of animals) { x.state = 'cargo'; x.moving = false; x.cargoEat = false; }
    // Plattform ein Stück weg von Ivy, das Tier geht dorthin (Futter auf der von Ivy abgewandten Seite)
    let dx0 = a.x - g.x, dy0 = a.y - g.y;
    const l = Math.hypot(dx0, dy0);
    if (l < 1) { dx0 = a.mirror ? 1 : -1; dy0 = 0; } else { dx0 /= l; dy0 /= l; }
    // erst gerade weg von Ivy, sonst etwas schräg; ganze Plattform auf freiem Boden, nicht auf Ivy oder anderen Tieren
    let P = null, hd = Math.abs(dx0) > 0.2 ? Math.sign(dx0) : (a.mirror ? 1 : -1);   // Blickrichtung des Tiers auf der Plattform
    for (const ang of [0, 0.6, -0.6, 1.2, -1.2]) {
      const dx = dx0 * Math.cos(ang) - dy0 * Math.sin(ang), dy = dx0 * Math.sin(ang) + dy0 * Math.cos(ang);
      const h = Math.abs(dx) > 0.2 ? Math.sign(dx) : hd;
      for (const push of [30, 60, 90, 130]) {
        const q = { x: a.x + dx * push + h * SPOT, y: a.y + dy * push * 0.6 };
        const inside = ((g.x - q.x) / (R + 30)) ** 2 + ((g.y - q.y) / (RY + 20)) ** 2 < 1;
        const crowd = s.animals.some((o) => o.state === 'wild' && o !== a && o !== calf && ((o.x - q.x) / (R + 20)) ** 2 + ((o.y - q.y) / (RY + 16)) ** 2 < 1);
        const free = [0, 1, 2, 3, 4, 5, 6, 7].every((i) => s.walkable(q.x + Math.cos(i * Math.PI / 4) * R * 0.8, q.y + Math.sin(i * Math.PI / 4) * RY * 0.8, 4));
        if (!inside && !crowd && free && s.walkable(q.x, q.y, 20) && !this.list.some((c) => dist(c.P, q) < R * 2)) { P = q; hd = h; break; }
      }
      if (P) break;
    }
    if (!P) P = { x: a.x + hd * SPOT, y: a.y };   // notfalls dort, wo es steht
    const c = {
      a, calf, animals, P, hd, phase: 'wait', t: 0, h: TOP,
      spots: [{ x: P.x - hd * SPOT, y: P.y - 4 }, calf ? { x: P.x - hd * 46, y: P.y + 22 } : null],
      shadow: s.sprite('fx-cargoShadow', 0, P.x, P.y).setDepth(-8.9e4).setAlpha(0),
      back: s.sprite('fx-cargoBack', 0, P.x, P.y),
      front: s.sprite('fx-cargoFront', 0, P.x, P.y),
      feed: s.sprite('fx-cargoFeed', FEED[a.sp] || 0, P.x + hd * FEED_X, P.y - 6).setScale(this.k.CS / s.RES),
    };
    this.list.push(c);
  }

  update(dt) {
    const s = this.s;
    for (const c of [...this.list]) {
      c.t += dt;
      if (c.phase === 'wait') {
        if (c.t >= WAIT_T) { c.phase = 'down'; c.t = 0; }
      } else if (c.phase === 'down') {
        const p = Math.min(1, c.t / DOWN_T);
        c.h = TOP * (1 - easeOut(p));
        if (p >= 1) { c.phase = 'board'; c.t = 0; c.h = 0; }
      } else if (c.phase === 'board') {
        let all = true;
        c.animals.forEach((x, i) => {
          const to = c.spots[i];
          const v = s.step(x, to, BOARD_V * (x.calf ? 1.3 : 1) * dt, true);
          x.moving = v > 0.3 * dt * 25;
          if (v > 0) s.walkFrames(x, v, dt);
          if (dist(x, to) > 1) all = false;
        });
        if (all || c.t > 6) {
          for (const x of c.animals) { x.x = c.spots[c.animals.indexOf(x)].x; x.y = c.spots[c.animals.indexOf(x)].y; x.moving = false; x.back = false; x.mirror = c.hd > 0; }
          c.a.cargoEat = true; c.phase = 'eat'; c.t = 0;
        }
      } else if (c.phase === 'eat') {
        if (c.t >= EAT_T) { c.phase = 'up'; c.t = 0; }
      } else if (c.phase === 'up') {
        const p = Math.min(1, c.t / UP_T);
        c.h = TOP * easeIn(p);
        if (p >= 1) this.arrive(c);
      }
    }
    const moving = this.list.some((c) => c.phase === 'down' || c.phase === 'up');
    if (moving !== this.moving) { this.moving = moving; this.loop.to(moving ? 0.7 : 0, moving ? 0.3 : 0.6); }
    this.loop.update(dt);
  }

  arrive(c) {
    for (const x of c.animals) { x.state = 'aboard'; x.cargoEat = false; x.lift = 0; this.shipped.push(x); }
    for (const k of ['shadow', 'back', 'front', 'feed']) c[k].destroy();
    this.list.splice(this.list.indexOf(c), 1);
  }

  // Ivy läuft nicht durch eine Plattform, die unten steht (weg von ihr geht immer)
  blocks(who, x, y) {
    for (const c of this.list) {
      if (c.h < -30) continue;
      const e = (px, py) => ((px - c.P.x) / (R + 14)) ** 2 + ((py - c.P.y) / (RY + 8)) ** 2;
      if (e(x, y) < 1 && e(x, y) < e(who.x, who.y)) return true;
    }
    return false;
  }

  draw() {
    const s = this.s;
    for (const c of this.list) {
      const up = c.phase === 'up' ? Math.min(1, c.t / UP_T) : 0;
      const sway = Math.sin(s.time_ * 2.3) * 4 * Math.min(1, up * 3);   // schaukelt leicht beim Hochfahren
      const e = s.elev(c.P.x, c.P.y), y = c.P.y - e + c.h, x = c.P.x + sway;
      c.shadow.setAlpha(Math.max(0, 1 + c.h / 330)).setY(c.P.y - e);
      c.back.setPosition(x, y).setDepth(c.P.y - RY);
      c.front.setPosition(x, y).setDepth(c.P.y + RY);
      c.feed.setPosition(x + c.hd * FEED_X, y - 6).setDepth(c.P.y - RY + 1)
        .setScale((this.k.CS / s.RES) * (c.phase === 'eat' || c.phase === 'up' ? 0.75 : 1));
      // die Tiere fahren mit (Höhe über lift, Schaukeln über x)
      c.animals.forEach((a, i) => {
        if (c.phase === 'up' || c.phase === 'eat') { a.lift = -c.h; a.x = c.spots[i].x + sway; }
      });
    }
  }

  destroy() {
    this.loop.stop();
    for (const c of this.list) for (const k of ['shadow', 'back', 'front', 'feed']) c[k].destroy();
    this.list = [];
  }
}
