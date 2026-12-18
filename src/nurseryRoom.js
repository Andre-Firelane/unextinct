// Aufzuchtstation im Spiel (plan.md 7.0c): die Jungen im Raum (Eier und neugeborene Säuger an den Brutplätzen, Babys in den Babyboxen,
// Halbwüchsige und fast Erwachsene im Auslauf), das Pflege-Fenster (3 Pflegen mit Preis, der Balken füllt sich gleich),
// Wachsen und Schlüpfen (mit Namen): erst nach der nächsten Expedition (ready), dann sieht Ivy es mit E; „ins Gehege“, wenn groß. Regeln und Daten: src/nursery.js. Raum: stil-tests/aufzucht.cjs (sec.nursery).
import { t } from './text.js';
import { ICONS } from './ui/icons.js';
import { coll, randomName, NAME_MAX } from './collection.js';
import { nurseryYoung, carePrice, canCare, careFull, payCare, grow, nameYoung, moveToPen, careList, isEgg, fixSlots, STAGE_BIG, YOUNG_SP, adultAnim } from './nursery.js';
import { nurseryLevel } from './collection.js';
import { sfx, callAt } from './sound.js';
import { setAction } from './ui/actionHint.js';

const FPS = 25, CS = 0.8;
const toW = (tx, ty) => ({ x: (tx - ty) * 32, y: (tx + ty) * 16 });
const toT = (x, y) => ({ tx: (x / 32 + y / 16) / 2, ty: (y / 16 - x / 32) / 2 });
const rand = (a, b) => a + Math.random() * (b - a);
const SIZE = [1, 1, 1, 0.85, 1];       // fast erwachsen: der normale Dodo etwas kleiner
const NEWBORN = 0.8;                   // neugeborener Säuger: das Baby-Bild etwas kleiner
const SPEED = [0, 0, 16, 19, 20];      // Weltpixel/s im Auslauf
// Symbole der Pflegen (40×40 wie ICONS); was es dort nicht gibt, hier gezeichnet
const sv = (s) => `<svg viewBox="0 0 40 40" width="40" height="40">${s}</svg>`;
const CARE_ICON = {
  warm: ICONS.sun,
  cover: sv('<path d="M5 24 L14 14 L35 17 L26 29 Z" fill="#F2B8A6"/><path d="M9 23 L16 16 M17 26 L24 18" stroke="#E9876D" stroke-width="2.5"/><circle cx="27" cy="14" r="5" fill="#C9A06A"/>'),
  heartbeat: sv('<path d="M20 34 L7 21 A7 7 0 0 1 20 11 A7 7 0 0 1 33 21 Z" fill="#E9876D"/><path d="M3 22 L12 22 L15 16 L19 28 L23 19 L26 22 L37 22" stroke="#FFF7EA" stroke-width="2.5" fill="none" stroke-linejoin="round"/>'),
  turn: sv('<ellipse cx="20" cy="22" rx="8" ry="11" fill="#F2E8D2" stroke="#C9BC9C" stroke-width="1.5"/><path d="M6 14 A15 15 0 0 1 30 6" stroke="#2E7C74" stroke-width="3" fill="none"/><path d="M30 2 L33 9 L26 9 Z" fill="#2E7C74"/><path d="M34 26 A15 15 0 0 1 10 34" stroke="#2E7C74" stroke-width="3" fill="none"/><path d="M10 38 L7 31 L14 31 Z" fill="#2E7C74"/>'),
  listen: ICONS.recorder,
  bottle: sv('<rect x="13" y="13" width="14" height="23" rx="4" fill="#F4F8F8" stroke="#9AA6AE" stroke-width="1.5"/><rect x="13" y="24" width="14" height="12" rx="3" fill="#F4E3B4"/><path d="M15 13 L17 5 L23 5 L25 13 Z" fill="#E9876D"/>'),
  cuddle: ICONS.heart,
  sleep: ICONS.night,
  play: ICONS.ball,
  groom: sv('<rect x="8" y="20" width="24" height="9" rx="3" fill="#C9A06A"/><path d="M10 29 L10 35 M14 29 L14 35 M18 29 L18 35 M22 29 L22 35 M26 29 L26 35 M30 29 L30 35" stroke="#8A6640" stroke-width="2"/><rect x="16" y="6" width="8" height="15" rx="3" fill="#A88050"/>'),
  yard: ICONS.paw,
  forage: ICONS.food,
  trip: sv('<path d="M4 34 L16 14 L24 26 L28 20 L36 34 Z" fill="#6E9A5E"/><path d="M16 14 L20 21 L13 21 Z" fill="#FFF7EA"/><circle cx="31" cy="9" r="4" fill="#E8B84E"/>'),
  sniff: sv('<path d="M6 34 L6 18 L20 7 L34 18 L34 34 Z" fill="#E3D6BC"/><path d="M4 19 L20 5 L36 19" stroke="#A88050" stroke-width="3" fill="none"/><ellipse cx="15" cy="28" rx="4" ry="5" fill="#7D8FA3"/><ellipse cx="25" cy="29" rx="3" ry="4" fill="#A3B2C2"/>'),
};

export class NurseryRoom {
  // Bögen für die Jungen, die gerade in der Station sind (vk: Bogen mit Variante)
  static sheets() {
    const out = [];
    for (const y of nurseryYoung()) {
      const base = (YOUNG_SP[y.sp] || {}).sheet, vb = base + (y.variant || ''), va = y.sp + (y.variant || '');
      if (!base) continue;
      if (YOUNG_SP[y.sp].egg) out.push(`${base}-egg`);
      if (y.stage <= 1) out.push(...['babyIdle', 'babyJoy', 'babySleep', 'teenIdle'].map((k) => `${vb}-${k}`));
      if (y.stage === 2 || y.stage === 1) out.push(...['teenIdle', 'teenIdleBack', 'teenWalk', 'teenWalkBack', 'teenJoy', 'teenEat'].map((k) => `${vb}-${k}`));
      if (y.stage >= 2) out.push(...['idle', 'idleBack', 'walk', 'walkBack', 'joy', 'eat'].map((k) => `${va}-${adultAnim(y.sp, k).name}`));
    }
    return [...new Set(out)];
  }

  constructor(s) {
    this.s = s;
    const N = s.sec.nursery;
    this.N = N;
    this.yard = nurseryLevel() >= 2 && N.yardBig ? N.yardBig : N.yard;   // Ausbaustufe 2: größerer Auslauf
    fixSlots();
    this.objs = nurseryYoung().map((y) => this.make(y));
    this.panel = null;
  }
  get g() { return this.s.girl; }
  // Bogen-Name für Stufe und Bewegung (Ei: base-egg; Baby/halbwüchsig: dodobaby…; fast erwachsen und groß: der Dodo)
  key(o, anim) {
    const y = o.y, base = YOUNG_SP[y.sp].sheet;
    if (y.stage === 0 && isEgg(y)) return `${base}-egg`;
    if (y.stage <= 2) return `${base}${y.variant || ''}-${anim}`;
    return `${y.sp}${y.variant || ''}-${adultAnim(y.sp, anim).name}`;
  }
  // fast erwachsen und groß: fehlt der Eltern-Figur die Rückansicht (Alk, Ente), wird das Vorderbild gespiegelt
  flipOf(o) { return o.y.stage >= 3 && adultAnim(o.y.sp, o.anim).flip; }
  // Ausgangspunkt je Stufe: Ei auf dem Stroh im Brutkasten, Baby in seiner Box, die anderen im Auslauf
  home(y) {
    const N = this.N;
    if (y.stage === 0) { const [tx, ty, w] = N.incub[y.slot] || N.incub[0]; const p = toW(tx + w / 2, ty + 0.55); return { x: p.x, y: p.y, z: 28, depth: toW(tx + w / 2, ty + 0.5).y + 1, stand: [tx + w / 2, ty + 1.5], inc: [tx, ty, w] }; }
    if (y.stage === 1) { const [x0, y0, w, d] = N.boxes[y.slot] || N.boxes[0]; const p = toW(x0 + w * 0.5, y0 + d * 0.5); return { x: p.x, y: p.y, z: 6, depth: toW(x0 + w / 2, y0 + d / 2).y + 1, stand: [x0 + w / 2, y0 + d + 0.5] }; }
    const [a, b, c, d] = this.yard, gx = (N.gap[0] + N.gap[1]) / 2;
    if (y.stage === STAGE_BIG) { const p = toW(gx, d - 0.3); return { x: p.x, y: p.y, z: 0 }; }
    const p = toW(rand(a, c), rand(b, d)); return { x: p.x, y: p.y, z: 0 };
  }
  make(y) {
    const h = this.home(y);
    const img = this.s.add.image(h.x, h.y - h.z, this.key({ y }, this.idleAnim(y)), 0).setScale(CS / this.s.RES * SIZE[y.stage] * (y.stage === 0 && !isEgg(y) ? NEWBORN : 1));
    const o = { y, img, x: h.x, y0: h.y, z: h.z, depth: h.depth, stand: h.stand, inc: h.inc, anim: this.idleAnim(y), frame: Math.random() * 40, loop: true, t: rand(2, 6),
      walkAcc: 0, back: false, mirror: Math.random() < 0.5, route: null, hop: 0, script: false };
    if (h.inc) { o.deco = this.s.add.graphics().setDepth(h.depth - 0.5); o.lamp = this.s.add.graphics().setDepth(h.depth + 0.5); this.drawSlot(o); }
    o.tag = y.name ? this.s.sign(0, 0, y.name, 'name') : null;
    o.bar = this.s.add.graphics().setDepth(1e6);
    this.drawBar(o);
    return o;
  }
  idleAnim(y) { return y.stage === 0 ? (isEgg(y) ? 'egg' : 'babySleep') : y.stage === 1 ? 'babyIdle' : y.stage === 2 ? 'teenIdle' : 'idle'; }
  // Wachstumsbalken über dem Jungen: 3 Felder (gemachte Pflegen grün), darunter 4 kleine Punkte für die Stufen
  drawBar(o) {
    const g = o.bar, y = o.y;
    g.clear();
    if (o.deco) this.drawSlot(o);
    if (y.stage >= STAGE_BIG) return;
    const W = 30, H = 5;
    g.fillStyle(0x2C3A44, 0.85).fillRoundedRect(-W / 2 - 2, -H - 2, W + 4, H + 4, 3);
    const full = careFull(y) ? 0xE8B84E : 0x4FAE5E;   // voll: gold (wächst auf der nächsten Reise bzw. ist so weit)
    for (let i = 0; i < 3; i++) g.fillStyle(i < y.done.length ? full : 0xE3D6BC, 1).fillRect(-W / 2 + i * (W / 3) + 0.5, -H, W / 3 - 1, H);
    for (let i = 0; i < 4; i++) g.fillStyle(i < y.stage ? 0x4FAE5E : i === y.stage ? 0xE8B84E : 0x9AA6AE, 1).fillCircle(-7.5 + i * 5, 5, 1.6);
  }
  // Brutplatz passt sich dem Jungen an (Andre, 13. Dezember 2026: kein fester kalter Kasten): Lampe an, warmes Licht für Eier,
  // kaltes Blau mit Raureif für Eiszeit-Eier, Nestkörbchen mit warmem Licht für neugeborene Säuger; vorn die Anzeige füllt sich mit den Pflegen
  drawSlot(o) {
    const [tx, ty, w] = o.inc, d = 1.0, y = o.y, cold = !!YOUNG_SP[y.sp].cold, H = 28, G = 26;
    const P = (x, yy, z) => { const p = toW(x, yy); return [p.x, p.y - z]; };
    const quad = (g, pts, col, a) => { g.fillStyle(col, a).beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath().fillPath(); };
    const g = o.deco, l = o.lamp;
    g.clear(); l.clear();
    const [cx, cy] = P(tx + w / 2, ty + d / 2, H + 6);
    g.fillStyle(cold ? 0xBFEFFF : 0xFFC870, cold ? 0.4 : 0.45).fillEllipse(cx, cy, 68 * w / 1.3, 32);
    if (cold) {
      if (!o.frost) o.frost = Array.from({ length: 7 }, () => [tx + 0.15 + Math.random() * (w - 0.3), ty + 0.15 + Math.random() * 0.7, H + 4 + Math.random() * 20]);
      g.lineStyle(1, 0xFFFFFF, 0.8);
      for (const [fx, fy, fz] of o.frost) { const [x, yy] = P(fx, fy, fz); g.lineBetween(x - 2.5, yy, x + 2.5, yy).lineBetween(x, yy - 2.5, x, yy + 2.5); }
    }
    if (!isEgg(y)) {   // Nestkörbchen (geflochten) unter dem Neugeborenen
      const [bx, by] = P(tx + w / 2, ty + 0.55, H);
      g.fillStyle(0x8A6640, 1).fillEllipse(bx, by + 1, 40, 17);
      g.fillStyle(0xA88050, 1).fillEllipse(bx, by - 1, 38, 15);
      g.fillStyle(0xE2C57A, 1).fillEllipse(bx, by - 2.5, 30, 10);
      g.lineStyle(1.2, 0x8A6640, 0.8);
      for (let i = -3; i <= 3; i++) g.lineBetween(bx + i * 5 - 1.5, by + 3, bx + i * 5 + 1.5, by + 6.5 - Math.abs(i) * 0.6);
    }
    // Lampenleiste oben (an) und die Anzeige vorn
    quad(l, [P(tx + 0.3, ty + 0.35, H + G + 4), P(tx + w - 0.3, ty + 0.35, H + G + 4), P(tx + w - 0.3, ty + 0.65, H + G + 4), P(tx + 0.3, ty + 0.65, H + G + 4)], cold ? 0x9FE3FF : 0xFFD99A, 1);
    const fill = careFull(y) ? 1 : y.done.length / 3;
    if (fill > 0) quad(l, [P(tx + 0.2, ty + d, 12), P(tx + 0.2 + 0.5 * fill, ty + d, 12), P(tx + 0.2 + 0.5 * fill, ty + d, 16), P(tx + 0.2, ty + d, 16)], careFull(y) ? 0xE8B84E : cold ? 0xCFEFFA : 0x7FD8A8, 1);
    const [lx, ly] = P(tx + w - 0.25, ty + d, 15);
    l.fillStyle(cold ? 0x7FD0F0 : 0xE8B84E, 1).fillCircle(lx, ly, 2.4);
  }
  // Ivy nah an einem Jungen: an seinem Stehplatz (Ei, Baby) oder am Tier im Auslauf
  near() {
    if (this.panel) return null;
    const g = this.g, q = toT(g.x, g.y);
    let best = null, bd = 1e9;
    for (const o of this.objs) {
      if (o.script) continue;
      const d = o.stand ? Math.hypot(q.tx - o.stand[0], q.ty - o.stand[1]) * 40 : Math.hypot(o.x - g.x, (o.y0 - g.y) * 1.6);
      if (d < 52 && d < bd) { bd = d; best = o; }
    }
    if (!best) return null;
    const y = best.y;
    if (y.stage >= STAGE_BIG) return { tag: 'young', o: best, label: 'actToPen', icon: 'paw' };
    if (y.ready) return { tag: 'young', o: best, label: y.stage === 0 && isEgg(y) ? 'actHatch' : 'actGrow', icon: 'lens' };
    return { tag: 'young', o: best, label: 'actCare', icon: 'heart' };
  }

  update(dt, time) {
    const g = this.g;
    for (const o of this.objs) {
      if (!o.script) this.behave(o, dt);
      const key = this.key(o, o.anim), m = this.s.S[key];
      if (o.loop || !m) o.frame += dt * FPS; else o.frame = Math.min(o.frame + dt * FPS, m.N - 1);
      if (o.y.stage === 0 && o.anim === 'egg' && o.loop) o.frame = 0;   // (Säuger schlafen im Körbchen, Bild läuft)   // Ei liegt still, wackelt nur ab und zu (wobble)
      this.s.show(o.img, this.s.textures.exists(key) ? key : this.key(o, this.idleAnim(o.y)), o.frame, this.flipOf(o) ? !o.mirror : o.mirror);
      const depth = o.depth ?? this.s.roomDepth({ x: o.x, y: o.y0 });
      o.img.setPosition(o.x + (o.img.flipOff || 0), o.y0 - o.z + o.hop).setDepth(depth);
      const top = o.y0 - o.z + o.hop - o.img.displayHeight * o.img.originY * 0.85 - 4;
      if (o.tag) o.tag.setPosition(o.x, top);
      const close = Math.hypot(o.x - g.x, (o.y0 - g.y) * 1.6) < 150;
      o.bar.setVisible(close && o.y.stage < STAGE_BIG).setPosition(o.x, top - (o.tag ? 12 : 2));
      // so weit (nach der Expedition): ab und zu ein kleines goldenes Funkeln, bis Ivy hinkommt
      if (o.y.ready && !o.script && (o.spark = (o.spark ?? rand(0.5, 2)) - dt) <= 0) { o.spark = rand(1.6, 2.6); this.sparkle(o.x, top + 8, 4, 0.6); }
    }
  }
  // Leben im Raum: Ei wackelt ab und zu, Baby schläft zwischendurch, im Auslauf hin und her laufen, picken
  behave(o, dt) {
    const y = o.y;
    if ((o.t -= dt) > 0 && !o.route) return;
    if (y.stage === 0 && !isEgg(y)) {   // neugeboren: schläft; so weit: wacht ab und zu kurz auf
      o.loop = true; o.frame = 0;
      o.anim = y.ready && o.anim === 'babySleep' && Math.random() < 0.5 ? 'babyIdle' : 'babySleep';
      o.t = o.anim === 'babyIdle' ? rand(1.5, 3) : rand(4, 8);
      return;
    }
    if (y.stage === 0) {
      if (o.anim === 'egg' && o.loop) { o.loop = false; o.frame = 0; o.t = 24 / FPS; }
      else { o.loop = true; o.t = y.ready ? rand(1.5, 3) : rand(6, 14); }   // schlüpfbereit: wackelt oft
      return;
    }
    if (y.stage === 1) {
      o.loop = true; o.frame = 0;
      const r = Math.random();
      o.anim = r < 0.35 ? 'babySleep' : 'babyIdle'; o.t = o.anim === 'babySleep' ? rand(6, 12) : rand(4, 9);
      if (Math.random() < 0.3) o.mirror = !o.mirror;
      return;
    }
    // Auslauf: laufen
    if (o.route) {
      const p = o.route, dx = p.x - o.x, dy = p.y - o.y0, d = Math.hypot(dx, dy), v = SPEED[y.stage] * dt;
      if (d <= v) { o.x = p.x; o.y0 = p.y; o.route = null; o.anim = o.back ? this.backIdle(y) : this.idleAnim(y); o.t = rand(2, 6); return; }
      o.x += dx / d * v; o.y0 += dy / d * v;
      o.back = dy < 0; o.mirror = o.back ? dx < 0 : dx > 0;
      o.anim = this.walkAnim(y, o.back);
      const tr = y.stage === 2 ? (this.s.art.figs[YOUNG_SP[y.sp].sheet] || {}).TRAVEL || 11.6 : (this.s.art.figs[y.sp] || {}).TRAVEL || 20;
      o.walkAcc += v / (tr * CS * SIZE[y.stage] / 12); o.frame = o.walkAcc; o.loop = true;
      return;
    }
    if (y.stage === STAGE_BIG) { o.anim = 'idle'; o.back = false; o.loop = true; o.t = 3; return; }   // wartet an der Lücke
    if (y.stage >= 3 && YOUNG_SP[y.sp].still) { o.anim = Math.random() < 0.3 ? 'eat' : 'idle'; o.back = false; o.loop = true; o.frame = 0; o.t = rand(3, 6); return; }   // Flughund: sitzt
    const [a, b, c, d] = this.yard;
    if (Math.random() < 0.3) { o.anim = y.stage === 2 ? 'teenEat' : 'eat'; o.back = false; o.loop = true; o.frame = 0; o.t = rand(2, 4); return; }
    const p = toW(rand(a, c), rand(b, d));
    o.route = p;
  }
  walkAnim(y, back) { return y.stage === 2 ? (back ? 'teenWalkBack' : 'teenWalk') : back ? 'walkBack' : 'walk'; }
  backIdle(y) { return y.stage === 2 ? 'teenIdleBack' : 'idleBack'; }
  joyAnim(y) { return y.stage === 0 ? (isEgg(y) ? 'egg' : 'babySleep') : y.stage === 1 ? 'babyJoy' : y.stage === 2 ? 'teenJoy' : 'joy'; }

  // ---------- Pflege-Fenster ----------
  open(o) {
    const s = this.s, y = o.y;
    s.panelOpen = true; s.target = null; setAction(null);
    if (y.ready && y.stage < STAGE_BIG) { this.face(o); this.growUp(o); return; }
    if (y.wild && !y.name) { this.face(o); this.askName(o); return; }   // Junges von der Lichtung: zuerst einen Namen   // so weit: Ivy sieht das Schlüpfen/Wachsen
    const el = document.createElement('div');
    el.className = 'askname care';
    const title = `${y.name ? `<b>${y.name}</b> · ` : ''}${t(y.stage === 0 && !isEgg(y) ? 'stage_0m' : `stage_${Math.min(y.stage, 4)}`)}`;
    if (y.stage >= STAGE_BIG) {
      el.innerHTML = `<p>${t('careBig', y.name || t(`name_${y.sp}`))}</p><div class="kg"><button class="yes">${t('actToPen')}<kbd>E</kbd></button><button class="later">${t('askNameLater')}<kbd>Esc</kbd></button></div>`;
    } else {
      const price = carePrice(y), all = careFull(y);
      const btn = (id, i) => {
        const done = y.done.includes(i), ok = canCare(y, i);
        return `<button class="cb${done ? ' did' : ''}${!ok && !done ? ' off' : ''}" data-i="${i}" ${ok ? '' : 'disabled'}>${CARE_ICON[id] || ''}<b>${t(`care_${id}`)}</b>`
          + `<small>${done ? '✓' : `${ICONS.wissen}${price}`}</small><kbd>${i + 1}</kbd></button>`;
      };
      const note = all ? t(y.stage === 0 && isEgg(y) ? 'careAllDoneEgg' : 'careAllDone') : coll.wissen < price ? t('carePoor') : '';
      el.innerHTML = `<p>${title}</p><div class="kg cares">${careList(y).map(btn).join('')}</div>${note ? `<div class="cnote">${note}</div>` : ''}`;
    }
    document.getElementById('ui').append(el);
    const place = () => { const cam = s.cameras.main, wv = cam.worldView; el.style.left = `${(o.x - wv.x) * cam.zoom}px`; el.style.top = `${(o.y0 - o.z - 46 - wv.y) * cam.zoom}px`; };
    place();
    let closed = false;
    const close = (then) => {
      if (closed) return;
      closed = true;
      window.removeEventListener('keydown', onKey, true);
      el.remove();
      this.panel = null;
      if (s.keys) for (const k of Object.values(s.keys)) k.reset && k.reset();
      if (then) then(); else s.time.delayedCall(150, () => { s.panelOpen = false; });
    };
    const pick = (i) => { if (canCare(y, i)) close(() => this.doCare(o, i)); };
    const onKey = (e) => {
      e.stopPropagation();
      if (e.code === 'Escape') { e.preventDefault(); close(); return; }
      if (y.stage >= STAGE_BIG) { if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); close(() => this.toPen(o)); } return; }
      const n = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 }[e.code];
      if (n !== undefined) { e.preventDefault(); pick(n); }
      else if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') {   // E: die erste Pflege, die noch geht
        e.preventDefault();
        const i = [0, 1, 2].find((k) => canCare(y, k));
        if (i !== undefined) pick(i); else close();
      }
    };
    window.addEventListener('keydown', onKey, true);
    for (const b of el.querySelectorAll('button.cb')) b.addEventListener('click', () => pick(+b.dataset.i));
    const yes = el.querySelector('.yes'), later = el.querySelector('.later');
    if (yes) yes.addEventListener('click', () => close(() => this.toPen(o)));
    if (later) later.addEventListener('click', () => close());
    this.panel = el;
  }

  // Pflege: bezahlen, Ivy greift hin, das Junge freut sich (Ei wackelt), Herzen; nach der dritten wächst es
  doCare(o, i) {
    const s = this.s, g = this.g, y = o.y, price = carePrice(y);
    const res = payCare(y, i);
    if (!res) { s.panelOpen = false; return; }
    s.wissen.set(coll.wissen);
    this.minus(o, price);
    o.script = true; o.route = null;
    this.face(o);
    g.anim = g.back ? 'idleBack' : 'reach'; g.frame = 0; g.hold = true; g.loop = false;
    if (y.stage >= 2) { o.back = false; o.mirror = g.x > o.x; }
    const id = careList(y)[i];
    if (id === 'sleep' && y.stage === 1) { o.anim = 'babySleep'; o.loop = true; }
    else if ((id === 'forage' || id === 'trip') && y.stage >= 2) { o.anim = y.stage === 2 ? 'teenEat' : 'eat'; o.loop = true; }
    else { o.anim = this.joyAnim(y); o.loop = false; }
    o.frame = 0;
    if (y.stage === 0 && id === 'warm') this.glow(o);
    for (let n = 0; n < 3; n++) s.heart(o.x + rand(-10, 10), o.y0 - o.z - 22, 200 + n * 140);
    if (y.stage >= 1) callAt(s, y.sp, { x: o.x, y: o.y0 }, { vol: 0.5, detune: y.stage === 1 ? 900 : y.stage === 2 ? 500 : 200 });
    this.drawBar(o);
    s.time.delayedCall(1300, () => {
      g.hold = false; g.loop = false; g.anim = g.back ? 'idleBack' : 'idle'; g.frame = 0;
      o.script = false; o.anim = this.idleAnim(y); o.loop = true; o.t = rand(2, 5); s.panelOpen = false;
      // voll: es wächst nicht gleich, sondern auf der nächsten Reise (Hilde sagt bei der Rückkehr Bescheid)
      if (res.full) { this.sparkle(o.x, o.y0 - o.z - 14); this.toast(t('careFull'), t(y.stage === 0 && isEgg(y) ? 'careAllDoneEgg' : 'careAllDone')); }
    });
  }
  // Ivy schaut zum Jungen (Ei und Baby liegen hinter ihr im Brutkasten/in der Box: von hinten)
  face(o) {
    const g = this.g;
    g.back = o.y0 - o.z < g.y - 10;
    g.mirror = g.back ? o.x > g.x : o.x < g.x;
  }
  // abgezogenes Wissen: kleiner Zettel „−n“ steigt über dem Jungen auf
  minus(o, n) {
    const s = this.s;
    const txt = s.add.text(o.x, o.y0 - o.z - 40, `−${n}`, { fontFamily: 'Bahnschrift, Barlow, Segoe UI, sans-serif', fontStyle: 'bold', fontSize: '12px', color: '#2C3A44', backgroundColor: '#F7EEDCee', padding: { x: 5, y: 2 }, resolution: 4 })
      .setOrigin(0.5).setDepth(1e6 + 2);
    s.tweens.add({ targets: txt, y: txt.y - 24, alpha: { from: 1, to: 0 }, delay: 500, duration: 1100, onComplete: () => txt.destroy() });
  }
  glow(o) {
    const c = this.s.add.circle(o.x, o.y0 - o.z - 10, 18, 0xFFC870, 0.45).setDepth((o.depth || o.y0) + 0.5);
    this.s.tweens.add({ targets: c, alpha: 0, scale: 1.6, duration: 1400, onComplete: () => c.destroy() });
  }
  sparkle(x, y, count = 10, size = 1) {
    for (let n = 0; n < count; n++) {
      const a = Math.random() * Math.PI * 2, r = rand(14, 30) * size;
      const p = this.s.add.star(x, y, 4, 1.5 * size, 4 * size, n % 2 ? 0xE8B84E : 0xFFF7EA).setDepth(1e6 + 1);
      this.s.tweens.add({ targets: p, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.7 - 10, alpha: 0, angle: 180, duration: 900, delay: n * 30, onComplete: () => p.destroy() });
    }
  }
  toast(text, small = '') {
    const el = document.createElement('div');
    el.className = 'insight';
    el.innerHTML = `<b>${text}</b>${small ? `<small>${small}</small>` : ''}`;
    document.getElementById('ui').append(el);
    setTimeout(() => el.classList.add('out'), 2800);
    setTimeout(() => el.remove(), 3300);
  }
  // wachsen: Ei schlüpft (Schalen, Name), sonst Funkeln und das Junge ist eine Stufe weiter (Baby zieht in den Auslauf)
  growUp(o) {
    const s = this.s, y = o.y, from = y.stage;
    sfx('success_2', { group: 'success' });
    const top = o.y0 - o.z - 14;
    if (from === 0 && !isEgg(y)) {   // neugeboren: macht die Augen auf, steht in der Babybox, dann der Name
      this.sparkle(o.x, top);
      grow(y);
      this.replace(o, true);
      const n = this.objs.find((q) => q.y === y);
      this.sparkle(n.x, n.y0 - n.z - 14);
      this.toast(t('youngAwake'));
      n.script = true; n.anim = 'babyJoy'; n.loop = false; n.frame = 0;
      callAt(s, y.sp, { x: n.x, y: n.y0 }, { vol: 0.5, detune: 900 });
      s.time.delayedCall(1400, () => { n.script = false; n.anim = 'babyIdle'; n.loop = true; this.askName(n); });
      return;
    }
    if (from === 0) {
      o.anim = 'egg'; o.loop = false; o.frame = 0;
      s.time.delayedCall(900, () => {
        this.shells(o.x, o.y0 - o.z - 10, o.depth);
        grow(y);
        this.replace(o, true);
        this.toast(t('youngHatched'));
        const n = this.objs.find((q) => q.y === y);
        n.script = true; n.anim = 'babyJoy'; n.loop = false; n.frame = 0;
        s.time.delayedCall(1400, () => { n.script = false; n.anim = 'babyIdle'; n.loop = true; this.askName(n); });
      });
      return;
    }
    this.sparkle(o.x, top);
    s.cameras.main.flash(200, 255, 247, 234);
    grow(y);
    s.time.delayedCall(250, () => {
      this.replace(o, from === 1);
      const n = this.objs.find((q) => q.y === y);
      if (from === 1) this.sparkle(n.x, n.y0 - 20);
      this.toast(y.stage >= STAGE_BIG ? t('careBig', y.name || t(`name_${y.sp}`)) : t('youngGrew', y.name || t(`name_${y.sp}`)));
      s.panelOpen = false;
    });
  }
  // Bild des Jungen neu (neue Stufe, neuer Platz)
  replace(o, fresh) {
    this.drop(o);
    const n = this.make(o.y);
    if (!fresh && o.y.stage >= 2) { n.x = o.x; n.y0 = o.y0; }   // im Auslauf an derselben Stelle weiter
    if (o.y.stage === STAGE_BIG && !YOUNG_SP[o.y.sp].still) { n.route = { x: this.home(o.y).x, y: this.home(o.y).y }; n.x = o.x; n.y0 = o.y0; }
    this.objs[this.objs.indexOf(o)] = n;
  }
  drop(o) { o.img.destroy(); if (o.tag) o.tag.destroy(); o.bar.destroy(); if (o.deco) { o.deco.destroy(); o.lamp.destroy(); } }
  shells(x, y, depth) {
    for (let n = 0; n < 7; n++) {
      const p = this.s.add.triangle(x, y, 0, 0, 5, 1, 2, 5, 0xF2E8D2).setDepth(depth + 1);
      this.s.tweens.add({ targets: p, x: x + rand(-22, 22), y: y + rand(4, 14), angle: rand(-180, 180), duration: 500, ease: 'Quad.out' });
      this.s.tweens.add({ targets: p, alpha: 0, delay: 1600, duration: 500, onComplete: () => p.destroy() });
    }
  }
  // Name gleich nach dem Schlüpfen (Ziehkinder haben immer einen Namen; Esc behält den Vorschlag)
  askName(o) {
    const s = this.s, y = o.y;
    s.panelOpen = true;
    const el = document.createElement('div');
    el.className = 'askname';
    el.innerHTML = `<p>${t('youngName')}</p><div class="kg nmrow"><input class="nmin" maxlength="${NAME_MAX}" placeholder="${t('namePh')}" spellcheck="false"><button class="dice" title="${t('nameDice')}" aria-label="${t('nameDice')}">${ICONS.dice}</button><button class="nmok">${t('nameOk')}</button></div>`;
    document.getElementById('ui').append(el);
    const cam = s.cameras.main, wv = cam.worldView;
    el.style.left = `${(o.x - wv.x) * cam.zoom}px`; el.style.top = `${(o.y0 - o.z - 40 - wv.y) * cam.zoom}px`;
    const inp = el.querySelector('.nmin');
    inp.value = randomName(y.sp);
    // solange das Fenster offen ist, gehören alle Tasten dem Namen: hat das Feld den Fokus verloren, landen Buchstaben trotzdem
    // im Feld statt beim Spiel (I öffnete sonst das Tierbuch, P das Menü)
    const guard = (e) => {
      if (e.target === inp) return;
      e.stopPropagation(); e.preventDefault();
      if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Escape') { done(); return; }
      if (e.key === 'Backspace') inp.value = inp.value.slice(0, -1);
      else if (e.key.length === 1 && inp.value.length < NAME_MAX) inp.value += e.key;
      inp.focus();
    };
    window.addEventListener('keydown', guard, true);
    const done = () => {
      window.removeEventListener('keydown', guard, true);
      nameYoung(y, inp.value || randomName(y.sp));
      el.remove();
      if (o.tag) o.tag.destroy();
      o.tag = s.sign(0, 0, y.name, 'name');
      for (let n = 0; n < 4; n++) s.heart(o.x + rand(-12, 12), o.y0 - o.z - 24, n * 120);
      if (s.keys) for (const k of Object.values(s.keys)) k.reset && k.reset();
      s.time.delayedCall(150, () => { s.panelOpen = false; });
    };
    el.querySelector('.dice').addEventListener('click', () => { inp.value = randomName(y.sp, inp.value.trim()); inp.focus(); inp.select(); });
    el.querySelector('.nmok').addEventListener('click', done);
    inp.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Escape') { e.preventDefault(); done(); }
    });
    setTimeout(() => { inp.focus(); inp.select(); }, 0);
  }
  // groß: Abblenden, das Ziehkind zieht ins Gehege seiner Art
  toPen(o) {
    const s = this.s, cam = s.cameras.main;
    cam.fadeOut(350, 0, 0, 0);
    cam.once('camerafadeoutcomplete', () => {
      const a = moveToPen(o.y);
      this.drop(o);
      this.objs = this.objs.filter((q) => q !== o);
      cam.fadeIn(350, 0, 0, 0);
      this.toast(t('youngMoved', a.name || t(`name_${a.sp}`)));
      s.panelOpen = false;
    });
  }
}
