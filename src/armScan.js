// Arm-Scan bei neuen Arten (plan.md 8d.5, Andre 19./20. Dezember 2026). Trifft Ivy zum ersten Mal auf eine Art: Sobald sie
// von der Plattform heruntergegangen ist (die Begrüßung im Funk wartet so lange), bleibt sie stehen, hebt den Arm wie beim Uhr-Ablesen
// (Pose C, Bogen girl*-scan), über dem Handgelenk geht eine kleine Holotafel auf, die Kamera zoomt darauf. Dann liegt die
// Nahaufnahme über dem Spiel: Unterarm mit Armgerät, darüber der Holo-Bildschirm. Erst der Kopf (Name, dann tippen Fakt und
// Grund fürs Aussterben), danach die drei Filme (Verhalten, Hürde, Fang) mit je einem Satz in Dauerschleife. Eine beliebige
// Taste oder Antippen schließt: Bildschirm zurück ins Gerät, Kamera zurück, Tafel zu, Arm runter. Einmal je Art für immer
// (src/told.js, ?fresh vergisst), ?scan zeigt ihn trotzdem. Das Spiel steht so lange (Tiere warten).
// Bild-Daten aus tools/build-scan.cjs (public/art/scan-<art>.json), Texte aus src/text.js.
import { t } from './text.js';
import { toldEver, tellOnce } from './told.js';
import { viewZoom } from './view.js';
import { holdRadio } from './ui/radio.js';
import { NEU, LAB_SPECIES } from './lab.js';

// Arten mit fertigem Scan, in dieser Reihenfolge: zuerst die Art, von der eine andere abhängt (Krokodil vor Känguru;
// Andre: zwei neue Arten auf einer Lichtung kommen nacheinander in derselben Szene, eine beliebige Taste geht zur nächsten)
// Inseln: Dodos fressen jedes Futter (zuerst), das Flusspferd scheucht die Ralle auf, der Papagei plappert fremde Rufe (zuletzt)
const SPECIES = ['quinkana', 'megalania', 'meiolania', 'echidna', 'parakeet', 'thunderbird', 'kangaroo', 'thylacine', 'dodo', 'hippo', 'rail', 'tortoise', 'skink', 'flyingfox', 'lemur', 'parrot',
  'mammoth', 'rhino', 'deer', 'smilodon', 'auk', 'duck', 'pika', 'teratorn'];
// Funkspruch zur Art, den der Scan ersetzt (erklärt dasselbe; Andre, 20. Dezember 2026: auch beim Krokodil)
// Nicht beim Papagei: seine Vorstellung hängt davon ab, ob Ivy schon einen fremden Ruf hat.
const TOLD = { kangaroo: 'roo', quinkana: 'croc', megalania: 'mon', meiolania: 'horn', echidna: 'echIntro', parakeet: 'pkIntro', thunderbird: 'tbIntro', thylacine: 'thyIntro', hippo: 'hippo', lemur: 'lemur', flyingfox: 'bats', rail: 'railFled',
  mammoth: 'mammoth', rhino: 'rhino', deer: 'deer', smilodon: 'smilodon', auk: 'auk', duck: 'duck', pika: 'pika', teratorn: 'teratorn' };
const FORCE = new URLSearchParams(location.search).has('scan');
const N = 12, REST = [-12.8, -42], AIM = [16, -50];   // wie girl.cjs (SCAN, scanHand)
const HOLO = { line: 0x9FF3EE, fill: 0x6FE0DA, deep: 0x1E6E78, glow: 0xC9FFFB };
const D = { raise: 0.5, open: 0.5, zoom: 0.5, shrink: 0.4, fade: 0.3, unzoom: 0.2, shut: 0.3, lower: 0.5 };
const ZOOM = 2.6;                             // so viel näher an die kleine Tafel
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const ramp = (x, a, b) => clamp((x - a) / (b - a));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export class ArmScan {
  constructor(scene, CS) {
    this.s = scene; this.CS = CS;
    this.state = null; this.T = 0; this.sp = null; this.data = null; this.ui = null;
    this.g = scene.add.graphics().setVisible(false);
    // welche Arten brauchen noch ihren Scan? (alle, die auf der Lichtung leben, nacheinander)
    const here = new Set(scene.animals.map((a) => a.sp));
    // nicht auf der Übungsinsel (Andre, 20. Dezember 2026: die wird später ganz von Hand gemacht); nicht mit dem neuen
    // Fangsystem für die umgebauten Arten (LAB_SPECIES): ihre alten Scans erklären die alten Wege
    const list = scene.mapId === 'tutorial' ? [] : SPECIES.filter((sp) => here.has(sp) && !(NEU && LAB_SPECIES.includes(sp)) && (FORCE || !toldEver(`scan-${sp}`)));
    this.want = list.length ? list : null;
    this.datas = {};
    if (this.want) holdRadio(true);         // kein Funk vor dem Scan (Andre: der Scan kommt zuerst)
    if (this.want) Promise.all(list.map((sp) => fetch(`art/scan-${sp}.json`).then((r) => r.json()).then((d) => { this.datas[sp] = d; })))
      .then(() => { this.data = true; }).catch(() => { this.want = null; this.runAfter(); });
    this.onKey = (e) => { if (this.state === 'show') { e.preventDefault(); e.stopPropagation(); this.close(); } };
    scene.events.once('shutdown', () => this.destroy());
  }
  get active() { return !!this.state; }
  get holding() { return !!(this.want || this.state); }   // Scan kommt noch: Funksprüche zur Art warten
  // Begrüßung im Funk erst nach dem Scan (Andre, 20. Dezember 2026: die Funksprüche dauern, der Scan kam zu spät)
  beforeRadio(fn) { if (this.want || this.state) this.after = fn; else this.s.time.delayedCall(150, fn); }
  // nach dem Scan: erst die Begrüßung, dann was inzwischen gewartet hat (z. B. Krokodil)
  runAfter() { const fn = this.after; this.after = null; this.s.time.delayedCall(300, () => holdRadio(false, fn)); }

  // im Spiel jedes Bild: losgehen, sobald Ivy von der Plattform herunter ist (Andre, 20. Dezember 2026)
  check(ready) {
    if (this.state || !this.want || !ready) return;
    if (!this.data) { this.state = 'wait'; return; }   // Bild-Daten noch nicht da: das Spiel wartet kurz (sonst funkt es schon los)
    this.begin();
  }
  begin() {
    this.queue = this.want; this.want = null;
    this.sp = this.queue.shift(); this.data = this.datas[this.sp];
    this.state = 'raise'; this.T = 0;
    const s = this.s; s.target = null; s.route = [];
    s.girl.anim = 'scan'; s.girl.frame = 0;
  }

  update(dt) {
    this.T += dt;
    const st = this.state, T = this.T, g = this.s.girl;
    const next = (name) => { this.state = name; this.T = 0; };
    if (st === 'wait') {
      if (this.data && this.want) this.begin();
      else if (!this.want) this.state = null;   // Laden fehlgeschlagen: ohne Scan weiter
      else this.s.idleGirl(dt);
      return;
    }
    let k = 1;                                // Arm: 0 unten … 1 oben
    if (st === 'raise') { k = T / D.raise; if (T >= D.raise) next('open'); }
    else if (st === 'open') { if (T >= D.open) next('zoom'); }
    else if (st === 'zoom') { if (T >= D.zoom) { next('show'); this.openUi(); } }
    else if (st === 'show') this.drawUi(T);
    else if (st === 'shrink') { this.drawUi(this.showT + T); if (T >= D.shrink + D.fade) { next('unzoom'); this.closeUi(); } }
    else if (st === 'unzoom') { if (T >= D.unzoom) next('shut'); }
    else if (st === 'shut') { if (T >= D.shut) next('lower'); }
    else if (st === 'lower') {
      k = 1 - T / D.lower;
      if (T >= D.lower) { this.state = null; tellOnce(`scan-${this.sp}`); if (TOLD[this.sp]) this.s.told[TOLD[this.sp]] = true; this.runAfter(); g.anim = 'idle'; g.frame = 0; this.g.setVisible(false); this.s.cameras.main.setZoom(viewZoom()); return; }
    }
    g.anim = 'scan'; g.frame = Math.round(clamp(k) * (N - 1));
  }

  // wie weit die kleine Tafel offen ist (0 … 1) und wie weit die Kamera gezoomt hat
  holoOpen() {
    const st = this.state, T = this.T;
    if (st === 'open') return ease(T / D.open);
    if (st === 'zoom' || st === 'show' || st === 'shrink' || st === 'unzoom') return 1;
    if (st === 'shut') return 1 - ease(T / D.shut);
    return 0;
  }
  zoomK() { return this.state === 'zoom' ? ease(this.T / D.zoom) : 0; }
  // Nahaufnahme = Ivys eigener Blick: hinter dem Holo-Bildschirm ist sie selbst nicht zu sehen (Andre, 20. Dezember 2026).
  // Unter dem hellen Blitz springt die Kamera zurück auf normale Größe und Ivy (mit Papagei, Beutel, Schuhen) wird
  // ausgeblendet; beim Ausblenden der Nahaufnahme steht sie wieder da, Arm noch oben, die kleine Tafel offen.
  get pov() { return this.state === 'show' || (this.state === 'shrink' && this.T < D.shrink); }
  hide() {
    const s = this.s, pov = this.pov;
    if (!pov && !this.hidden) return;
    this.hidden = pov;
    s.girl.img.setVisible(!pov);
    if (s.robo && s.robo.img) s.robo.img.setVisible(!pov);
    if (pov) { for (const im of [s.shoes, s.carry, ...(s.pouchImgs || [])]) if (im) im.setVisible(false); this.g.setVisible(false); }
  }
  // Handgelenk in Weltkoordinaten (gleiche Formel wie girl.cjs scan(), Drehung des Oberkörpers um (0, -30))
  wrist(off) {
    const g = this.s.girl, e = ease(g.frame / (N - 1)), roll = -2 * e * Math.PI / 180;
    const hx = REST[0] + (AIM[0] - REST[0]) * e, hy = REST[1] + (AIM[1] - REST[1]) * e;
    const rx = hx * Math.cos(roll) - (hy + 30) * Math.sin(roll), ry = hx * Math.sin(roll) + (hy + 30) * Math.cos(roll) - 30;
    const dir = g.mirror ? -1 : 1;
    return { x: g.x + dir * rx * this.CS, y: g.y + off + ry * this.CS, dir };
  }

  // kleine Holotafel neben der Hand (in draw() der Lichtung, nach Ivy)
  draw(off) {
    const op = this.state ? this.holoOpen() : 0;
    this.g.setVisible(op > 0);
    if (op <= 0) return;
    const w = this.wrist(off), C = this.CS, gr = this.g.clear();
    const tw = 22 * op * C, th = 14 * Math.min(1, op * 1.3) * C, x0 = w.x + w.dir * 6 * C, x1 = x0 + w.dir * tw, by = w.y + C, top = by - th;
    this.center = { x: (x0 + x1) / 2, y: (by + top) / 2 };
    gr.setDepth(this.s.depthOf(this.s.girl) + 0.02);
    gr.fillStyle(HOLO.fill, 0.18).fillTriangle(w.x + w.dir * C, w.y - 2 * C, x0, by, x0, top);
    const xl = Math.min(x0, x1);
    gr.fillStyle(HOLO.deep, 0.5).fillRect(xl, top, tw, th);
    gr.fillStyle(HOLO.fill, 0.35).fillRect(xl, top, tw, th);
    gr.fillStyle(HOLO.glow, 0.25);
    for (let y = top + 0.4 * C; y < by; y += 2.2 * C) gr.fillRect(xl, y, tw, 0.8 * C);
    if (op > 0.8) {
      const lx = w.dir > 0 ? xl : xl + tw;            // Inhalt von der Hand aus
      const at = (dx, dy, ww, hh, col, a) => gr.fillStyle(col, a).fillRect(w.dir > 0 ? lx + dx * C : lx - (dx + ww) * C, top + dy * C, ww * C, hh * C);
      at(2, 2, 5, 5, HOLO.glow, 0.8); at(9, 2.5, 9, 1.4, HOLO.glow, 1); at(9, 5, 6, 1, HOLO.glow, 0.6); at(2, 9, 18, 3, HOLO.glow, 0.35);
    }
  }
  // Kamera: zur Tafel hin und näher heran (nach centerOn der Lichtung)
  camera(cam) {
    const z = this.state ? this.zoomK() : 0;
    if (z <= 0 || !this.center) { if (this.zoomed) { cam.setZoom(viewZoom()); this.zoomed = false; } return; }
    this.zoomed = true;
    const ct = this.s.camTarget;
    cam.setZoom(viewZoom() * (1 + (ZOOM - 1) * z));
    cam.centerOn(ct.x + (this.center.x - ct.x) * z, ct.y + (this.center.y - ct.y) * z);
  }

  // ---------- Nahaufnahme (über dem Spiel, im DOM) ----------
  openUi() {
    const d = this.data, sp = this.sp;
    const el = document.createElement('div');
    el.className = 'armscan';
    el.style.cssText = 'position:fixed;inset:0;z-index:60;background:#2C3A44;opacity:0;transition:opacity .25s;touch-action:none';
    // dahinter eine gezeichnete Seitenansicht mit der Art (Andre: nicht das Spielbild), füllt den ganzen Bildschirm;
    // davor Bildschirm und Arm, immer ganz zu sehen
    el.innerHTML = `<svg viewBox="0 0 ${d.W} ${d.H}" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%"><defs>${d.defs}</defs>${d.bg}</svg>` +
      `<svg viewBox="0 0 ${d.W} ${d.H}" preserveAspectRatio="xMidYMid meet" style="position:absolute;inset:0;width:100%;height:100%">` +
      `<g class="scr">${d.screen}</g>${d.arm}` +
      `<text x="${d.W - 30}" y="${d.H - 26}" text-anchor="end" font-family="'Bahnschrift','Segoe UI',sans-serif" font-size="20" fill="#F7EEDC" opacity="0.75">${esc(t('scanClose'))}</text></svg>` +
      '<div class="flash" style="position:absolute;inset:0;background:#C9FFFB;opacity:.85;transition:opacity .35s;pointer-events:none"></div>';
    document.body.appendChild(el);
    requestAnimationFrame(() => { el.style.opacity = '1'; el.querySelector('.flash').style.opacity = '0'; });
    const q = (sel) => el.querySelector(sel);
    this.ui = { el, scr: q('.scr'), hdr: q('#hdr'), name: q('#hName'), fact: q('#hFact'), ext: q('#hExt'), film: q('#film'), cap: q('#cap'), dots: [...q('#dots').children], flick: q('#flick'), lastF: -1 };
    this.ui.name.textContent = t(`name_${sp}`);
    // Zeitplan nach den Texten der Sprache: erst der Kopf, dann die Filme
    const fact = t(`scanFact_${sp}`), lab = t('scanExtinct'), why = ' ' + t(`scanWhy_${sp}`), steps = t(`scanSteps_${sp}`);
    const f0 = d.T.head[1], e0 = f0 + fact.length / d.CPS + 0.4, film0 = e0 + (lab + why).length / d.CPS + 1.0;
    Object.assign(this.ui, { fact: this.ui.fact, factTxt: fact, lab, why, steps, f0, e0, film0, L: d.T.s3[1] - d.T.s1[0] });
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (this.state === 'show') this.close(); });
    addEventListener('keydown', this.onKey, true);
    this.drawUi(0);
  }
  close() {
    // noch eine neue Art: gleich deren Bildschirm (Blitz, wächst wieder aus dem Gerät), Ivy bleibt mit erhobenem Arm stehen
    if (this.queue && this.queue.length) {
      tellOnce(`scan-${this.sp}`); if (TOLD[this.sp]) this.s.told[TOLD[this.sp]] = true;
      removeEventListener('keydown', this.onKey, true);
      if (this.ui) { const old = this.ui.el; setTimeout(() => old.remove(), 350); this.ui = null; }   // bleibt, bis die neue da ist
      this.sp = this.queue.shift(); this.data = this.datas[this.sp]; this.T = 0;
      this.openUi();
      return;
    }
    this.showT = this.T; this.state = 'shrink'; this.T = 0;
    const kb = this.s.input.keyboard; if (kb) kb.resetKeys();   // die Taste zum Schließen löst danach nichts im Spiel aus
  }
  closeUi() {
    removeEventListener('keydown', this.onKey, true);
    if (this.ui) { const el = this.ui.el; el.style.opacity = '0'; setTimeout(() => el.remove(), 300); this.ui = null; }
  }
  drawUi(t0) {
    const u = this.ui, d = this.data;
    if (!u) return;
    const st = this.state, T = this.T;
    // Bildschirm wächst aus dem Gerät / zieht sich zurück
    const gk = st === 'shrink' ? 1 - ease(T / D.shrink) : ease(ramp(t0, d.T.grow[0], d.T.grow[1]));
    const [ex, ey] = d.EM;
    u.scr.setAttribute('transform', `translate(${ex} ${ey}) scale(${Math.max(0.001, gk)}) translate(${-ex} ${-ey})`);
    u.scr.setAttribute('opacity', Math.min(1, gk * 1.5));
    if (st === 'shrink' && T >= D.shrink) u.el.style.opacity = '0';
    if (st === 'shrink') return;
    // Kopf: Name, dann Fakt und Grund Buchstabe für Buchstabe
    u.hdr.setAttribute('opacity', ramp(t0, d.T.head[0], d.T.head[0] + 0.3));
    const cur = '<tspan fill="#9FF3EE">▌</tspan>';
    const nf = Math.max(0, Math.floor((t0 - u.f0) * d.CPS)), ne = Math.max(0, Math.floor((t0 - u.e0) * d.CPS)), all = u.lab + u.why;
    u.fact.innerHTML = esc(u.factTxt.slice(0, nf)) + (nf > 0 && nf < u.factTxt.length ? cur : '');
    const eb = all.slice(0, ne);
    u.ext.innerHTML = (eb ? `<tspan font-weight="600" fill="#FFFFFF">${esc(eb.slice(0, u.lab.length))}</tspan>${esc(eb.slice(u.lab.length))}` : '') + (ne > 0 && ne < all.length ? cur : '');
    // Filme in Dauerschleife
    const ft = t0 < u.film0 ? -1 : d.T.s1[0] + ((t0 - u.film0) % u.L);
    const fi = ft < 0 ? -1 : Math.min(d.film.length - 1, Math.floor(ft * d.FPS));
    if (fi !== u.lastF) { u.film.innerHTML = fi < 0 ? '' : d.film[fi]; u.lastF = fi; }
    const step = ft < d.T.s2[0] ? 0 : ft < d.T.s3[0] ? 1 : 2, s0 = [d.T.s1, d.T.s2, d.T.s3][step][0];
    let c = '', typing = false;
    if (ft >= 0) for (let i = 0; i < u.steps[step].length; i++) {
      const txt = u.steps[step][i], n = Math.floor((ft - s0 - d.capStarts[step][i]) * d.CPS);
      if (n <= 0) break;
      c += txt.slice(0, n);
      if (n < txt.length) { typing = true; break; }
    }
    // '\n' im Satz beginnt die zweite Zeile
    const ls = c.split('\n'), tail = typing || ((t0 * 2) % 1 < 0.5 && c) ? cur : '';
    u.cap.innerHTML = ls.map((l, i) => `<tspan x="${d.capX}"${i ? ` dy="${d.capDy}"` : ''}>${esc(l)}${i === ls.length - 1 ? tail : ''}</tspan>`).join('');
    u.dots.forEach((el, i) => el.setAttribute('opacity', ft >= 0 && i === step ? 1 : 0.35));
    u.flick.setAttribute('y', 18 + ((t0 * 0.35) % 1) * 540);   // heller Streifen wandert (Bildschirm y 18, Höhe 540)
  }

  destroy() {
    holdRadio(false);
    removeEventListener('keydown', this.onKey, true);
    if (this.ui) { this.ui.el.remove(); this.ui = null; }
    this.state = null;
  }
}
