// Junge auf den Lichtungen (plan.md „Arten-Bonus Beutel“): auf einer Lichtung hat höchstens ein kleines Tier ein Junges dabei.
// Ab der Aufzuchtstation selten (WILD_CHANCE): wird die Mutter gefangen, läuft es hinter ihr mit nach Hause (mode 'trail', eins je
// Durchlauf). Mit dem Känguru in der Crew öfter (Arten-Bonus Beutel), und es hüpft in Ivys Beutel (mode 'pouch', auf Ivy geprägt).
// Das Junge ist nur ein Bild an der Seite der Mutter: es zählt nicht zu den Tieren der Lichtung, man kann es weder fangen
// noch erschrecken, und es macht den Fang der Mutter nicht schwerer (Fairness-Regel).
// Läuft die Mutter am Boden, trippelt es hinter ihr her; ist sie oben (Baum, Palme, Flug) oder schwimmt sie, reitet es auf ihr mit.
import { YOUNG_SP } from './nursery.js';
import { exp } from './expedition.js';
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { sfx } from './sound.js';
import { nurseryOpen } from './nursery.js';
import { tellOnce } from './told.js';

export const WILD_CHANCE = 0.1;   // ohne Känguru, sobald die Aufzuchtstation offen ist (Andre, 18. Dezember 2026)
const FORCE = new URLSearchParams(location.search).get('young');   // ?young=trail: immer ein Junges, das hinter der Mutter mitläuft

const HOP_T = 0.75;       // so lange dauert der Sprung in den Beutel (s)
const HOP_H = 46;         // so hoch springt es dabei

const SPEED = 95;          // so schnell trippelt das Junge (Pixel/s), etwas schneller als die meisten Mütter
const NEAR = 6;            // so nah am Ziel bleibt es stehen
const WATER = ['-swim', '-float', '-dive'];
// so lange ist es unter den Flügeln oder am Bauch versteckt (Mutter fliegt, hängt kopfüber, taucht, klettert)
const TUCKED = /-(fly|glide|takeoff|land|dive|under|sleep|climb|cling)/;

// Im Ladeschritt: würfeln, ob und welche Art ein Junges dabeihat (rolls: Anzahl je Art auf dieser Karte). pouchChance: Wert
// des Känguru-Bonus (0 = kein Känguru). Gibt { sp, mode } zurück oder null.
export function rollYoung(rolls, pouchChance) {
  const canPouch = pouchChance > 0 && !exp.pouch, canTrail = (nurseryOpen() || FORCE === 'trail') && !exp.trail;
  const mode = FORCE === 'trail' ? (exp.trail ? null : 'trail') : canPouch ? 'pouch' : canTrail ? 'trail' : null;
  const chance = FORCE === 'trail' ? 1 : mode === 'pouch' ? pouchChance : WILD_CHANCE;
  if (!mode || Math.random() >= chance) return null;
  const pool = Object.entries(rolls).filter(([sp, n]) => YOUNG_SP[sp] && n > 0).flatMap(([sp, n]) => Array(n).fill(sp));
  return pool.length ? { sp: pool[Math.floor(Math.random() * pool.length)], mode } : null;
}
// Bögen, die für das Junge geladen werden müssen: Grundbogen und die Varianten der Mütter dieser Art (Seltenheit erbt es)
export function youngSheets(sp, variants, sheets) {
  const base = YOUNG_SP[sp].sheet, out = new Set([base]);
  for (const id of variants || []) if (id && Object.keys(sheets).some((k) => k.startsWith(`${base}${id}-`))) out.add(base + id);
  return [...out];
}

export class Young {
  constructor(s, { sp, mode }, { CS, FPS }) {
    this.s = s; this.sp = sp; this.mode = mode; this.CS = CS; this.FPS = FPS;
    this.mother = null; this.img = null;
    this.x = 0; this.y = 0; this.frame = 0; this.moving = false; this.mirror = false; this.ride = false;
  }
  // Mutter erst wählen, wenn alle Tiere da sind (Flughunde und Papageien kommen nach den anderen)
  pick() {
    const all = this.s.animals.filter((a) => a.sp === this.sp && a.state === 'wild' && !a.bonus);
    if (!all.length) return false;
    const m = all[Math.floor(Math.random() * all.length)];
    this.mother = m; m.young = this;
    const base = YOUNG_SP[this.sp].sheet;
    this.base = this.s.S[`${base}${m.variant || ''}-babyIdle`] ? base + (m.variant || '') : base;
    this.x = m.x + 18 * this.CS; this.y = m.y + 6 * this.CS;
    this.img = this.s.sprite(`${this.base}-babyIdle`, 0, this.x, this.y).setScale(this.CS / this.s.RES);
    return true;
  }
  // reitet auf der Mutter mit: sie ist oben (Baum, Palme, Luft) oder im Wasser
  riding(m) {
    return (m.lift || 0) > 4 || (m.key && WATER.some((w) => m.key.endsWith(w)));
  }
  // Mutter gefangen: das Junge hüpft in Ivys Beutel (im Bogen von seinem Platz zum Bauch; der Beutel trägt es durch den Durchlauf)
  // ohne Beutel: es bleibt bei der Mutter und fährt mit ihr nach Hause
  caught() {
    if (this.mode === 'pouch') { this.toPouch(); return; }
    if (this.home) return;
    this.home = true;
    exp.trail = { sp: this.sp, variant: this.mother.variant || null, base: this.base };
    if (tellOnce('youngTrail')) this.s.time.delayedCall(2600, () => radio(t('youngTrail')));
  }
  toPouch() {
    if (this.hop || this.inPouch || !this.img) return;
    this.hop = { t: 0, x0: this.x, y0: this.y - (this.ride ? (this.mother.lift || 0) : 0) };
    this.frame = 0;
  }
  update(dt) {
    if (this.inPouch) return;
    if (this.hop) {
      const h = this.hop, s = this.s, g = s.girl;
      h.t += dt;
      const p = Math.min(1, h.t / HOP_T), e = p * p * (3 - 2 * p);
      const to = s.pouchTarget();
      this.x = h.x0 + (to.x - h.x0) * e; this.y = h.y0 + (to.y - h.y0) * e;
      this.hopZ = Math.sin(Math.PI * p) * HOP_H * this.CS;
      this.mirror = to.x > h.x0;
      this.hopS = 1 - 0.5 * e;   // wird im Flug so klein wie im Beutel (POUCH_KID in ClearingScene)
      this.frame += dt * this.FPS;
      if (p >= 1) {
        this.inPouch = true; this.hop = null;
        exp.pouch = { sp: this.sp, variant: this.mother.variant || null, base: this.base };
        sfx('pop_2', { group: 'pop', detune: 500 });
        radio(t('pouchIn'));
        if (this.img) this.img.setVisible(false);
        g.still = 0;
      }
      return;
    }
    if (!this.mother && !this.pick()) return;
    const m = this.mother;
    this.ride = this.riding(m);
    if (this.ride) { this.x = m.x + (m.mirror ? 1 : -1) * 7 * this.CS; this.y = m.y + 1; this.moving = false; this.frame += dt * this.FPS; return; }
    // Platz schräg hinter der Mutter und etwas davor (gegen ihre Blickrichtung; gespiegelt schaut sie nach links), damit sie es nicht verdeckt
    const T = YOUNG_SP[this.sp].trail || {};
    const tx = m.x + (m.mirror ? 1 : -1) * (T.side ? -1 : 1) * (T.d || 24) * this.CS, ty = m.y + 9 * this.CS;
    const dx = tx - this.x, dy = ty - this.y, d = Math.hypot(dx, dy);
    if (d > 260) { this.x = tx; this.y = ty; }                       // weit weg (Mutter gesprungen, getragen): gleich da
    else if (d > (this.moving ? NEAR : NEAR * 2.5)) {   // erst ab einem kleinen Abstand loslaufen (kein Zappeln)
      const v = Math.min(d, Math.max(SPEED, d * 2.5) * dt);
      this.x += dx / d * v; this.y += dy / d * v;
      if (Math.abs(dx) > 1) this.mirror = dx > 0;
      if (!this.moving) this.frame = 0;
      this.moving = true;
      this.frame += dt * this.FPS * 1.3;
      return;
    }
    if (this.moving) this.frame = 0;
    this.moving = false;
    this.mirror = m.mirror;
    this.frame += dt * this.FPS;
  }
  draw(off) {
    const m = this.mother, s = this.s;
    if (!m || !this.img || this.inPouch) return;
    if (this.hop) {   // im Sprung: über allem in der Nähe (landet vor Ivy im Beutel)
      s.show(this.img, `${this.base}-babyJoy`, this.frame, this.mirror);
      this.img.setScale(this.CS / s.RES * this.hopS);
      s.at(this.img, this.x, this.y - this.hopZ).setDepth(s.depthOf(s.girl) + 0.003).setVisible(true).setAlpha(1);
      return;
    }
    const gone = m.state === 'gone' || m.state === 'aboard';
    const key = `${this.base}-${this.moving ? 'babyWalk' : 'babyIdle'}`;
    s.show(this.img, key, this.frame, this.mirror);
    const lift = this.ride ? (m.lift || 0) + 4 * this.CS : 0;
    s.at(this.img, this.x, this.y + off(this) - lift)
      .setDepth(this.ride ? s.depthOf(m) + 0.02 : s.depthOf(this))
      .setVisible(!gone && m.seen > 0.01 && m.img.visible && !m.img.isCropped && !(this.ride && TUCKED.test(m.key || '')) && !((YOUNG_SP[this.sp].trail || {}).tuck || /$^/).test(m.key || '') && !(m.den && ['hide', 'watch'].includes(m.mode)))   // Beutelwolf im Versteck: das Junge liegt mit drin
      .setAlpha(Math.min(1, m.img.alpha));
  }
  destroy() { if (this.img) this.img.destroy(); this.img = null; this.mother = null; }
}
