// Tier auf dem Logo (Ladebildschirm und Hauptmenü): bei jedem Ladebildschirm ein anderes zufälliges Tier (nextPet, selten eine Variante), steht in
// der Ruhe-Animation auf „EXTINCT“ und läuft ab und zu ein Stück über die Buchstaben. Ladebildschirm und Menü zeigen
// dasselbe Tier. Bilder sind die Bögen aus tools/build-art.cjs (12 Spalten); die Zellmaße hier müssen zu art.json passen
// (art.json selbst ist zu groß, um es vor dem Spiel zu laden).
// cell: [CW, CH, FX, FY]; T: Weg je Laufzyklus (figs.TRAVEL); k: Größe in em je Bildpunkt; v: Varianten mit eigenen Bögen
const PETS = {
  dodo: { cell: [96, 92, 46, 82], T: 20, k: 0.0232, v: ['S1', 'S2', 'E1', 'E4'] },
  tortoise: { cell: [130, 72, 70, 62], T: 12.2, k: 0.021, v: ['S1', 'S3', 'E3', 'E4'] },
  skink: { cell: [100, 60, 52, 46], T: 12, k: 0.028, v: ['S1', 'S2', 'E2', 'E4'] },
  rail: { cell: [104, 70, 52, 60], T: 14.5, k: 0.025, v: ['S1', 'S4', 'E2', 'E4'] },
  lemur: { cell: [116, 148, 58, 110], T: 30.6, k: 0.02, v: ['S1', 'S2', 'E1', 'E3'] },
  hippo: { cell: [172, 98, 87, 88], T: 24, k: 0.016, v: ['S1', 'S2', 'E1', 'E2'] },
  macaque: { cell: [90, 84, 45, 54], T: 20, k: 0.024, v: [], idle: 'sit', walk: 'run' },
  ebchick: { cell: [70, 76, 38, 66], T: 21.8, k: 0.024, v: [] },
};
const GROUND = 0.93;   // Oberkante der Großbuchstaben über dem unteren Rand von .lg-ex (em)
const FPS = 25, IDLE_N = 48, WALK_N = 12;

const pick = (a) => a[Math.floor(Math.random() * a.length)];
// aktuelles Tier (Logo, Ladebalken und Menü zeigen dasselbe); gen zählt die Wechsel, die Anzeigen bauen sich dann neu auf
const cur = { sp: null, P: null, look: '', SHEETS: null, gen: 0 };
let x = null, face = 1;   // Stelle (em vom linken Rand von EXTINCT) und Blickrichtung (1 = links wie im Bogen) über beide Bildschirme
// neues Tier würfeln (nie dasselbe wie eben); bei jedem neuen Ladebildschirm (Szenen rufen es, bevor sie ihn zeigen)
export function nextPet() {
  const sp = pick(Object.keys(PETS).filter((k) => k !== cur.sp)), P = PETS[sp];
  const look = P.v.length && Math.random() < 0.15 ? pick(P.v) : '';
  const src = (anim) => `art/${sp}${look}-${anim}.svg`;
  Object.assign(cur, { sp, P, look, SHEETS: { idle: src(P.idle || 'idle'), walk: src(P.walk || 'walk') }, gen: cur.gen + 1 });
  x = null;
}
nextPet();

// Bogen-Anzeige eines Tier-Elements: Maße und Bilder fürs aktuelle Tier (blendet es ein, sobald beide Bögen geladen sind)
function petView(el, extra = () => ({})) {
  const V = { gen: -1, sheet: '' };
  V.sync = () => {
    if (V.gen === cur.gen) return false;
    V.gen = cur.gen; V.sheet = '';
    const [CW, CH, FX, FY] = cur.P.cell, k = cur.P.k;
    Object.assign(el.style, { width: `${CW * k}em`, height: `${CH * k}em`, transformOrigin: `${FX * k}em 100%`, visibility: 'hidden', ...extra(CH, FY, k) });
    let ready = 0;
    const gen = cur.gen;
    for (const s of Object.values(cur.SHEETS)) { const im = new Image(); im.onload = im.onerror = () => { if (++ready === 2 && V.gen === gen) el.style.visibility = ''; }; im.src = s; }
    return true;
  };
  V.show = (name, n, i) => {
    const [CW, CH] = cur.P.cell, k = cur.P.k;
    if (V.sheet !== name) { V.sheet = name; el.style.backgroundImage = `url("${cur.SHEETS[name]}")`; el.style.backgroundSize = `${Math.min(n, 12) * CW * k}em auto`; }
    const f = Math.floor(i) % n;
    el.style.backgroundPosition = `${-(f % 12) * CW * k}em ${-Math.floor(f / 12) * CH * k}em`;
  };
  return V;
}

export function startLogoPet(root) {
  const ex = root.querySelector('.lg-ex');
  if (!ex) return;
  const el = document.createElement('div');
  el.className = 'lg-pet';
  ex.append(el);
  const V = petView(el, (CH, FY, k) => ({ bottom: `${GROUND - (CH - FY) * k}em` }));
  const width = () => ex.offsetWidth / (parseFloat(getComputedStyle(ex).fontSize) || 1);
  let mode = 'idle', frame = 0, wait = 0, to = 0, last = performance.now();
  const reset = () => { if (x === null) x = width() - 0.45; mode = 'idle'; frame = 0; wait = 1.5 + Math.random() * 2.5; to = x; };   // erst auf dem T
  const tick = (now) => {
    if (!root.isConnected) return;
    // Ladebildschirm ausgeblendet: nur warten (er kommt bei jedem Laden wieder)
    if (root.classList.contains('gone')) { last = now; requestAnimationFrame(tick); return; }
    if (V.sync() || x === null) reset();
    const P = cur.P, k = P.k, FX = P.cell[2];
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (mode === 'idle') {
      frame += dt * FPS;
      wait -= dt;
      if (wait <= 0) {
        const w = width(), lo = 0.25, hi = w - 0.2;
        to = lo + Math.random() * (hi - lo);
        if (Math.abs(to - x) < 0.6) to = x < w / 2 ? Math.min(hi, x + 1.2) : Math.max(lo, x - 1.2);
        face = to < x ? 1 : -1;
        mode = 'walk'; frame = 0;
      }
    } else {
      const v = P.T * k * 1.2;   // em je Sekunde (gut ein Laufzyklus pro Sekunde)
      const d = Math.min(Math.abs(to - x), v * dt);
      x += d * Math.sign(to - x);
      frame += d / k / (P.T / WALK_N);
      if (Math.abs(to - x) < 0.001) { mode = 'idle'; frame = 0; wait = 2.5 + Math.random() * 4; }
    }
    el.style.left = `${x - FX * k}em`;
    el.style.transform = face < 0 ? 'scaleX(-1)' : '';
    V.show(mode, mode === 'idle' ? IDLE_N : WALK_N, frame);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Dasselbe Tier läuft oben auf dem Ladebalken mit (Andre): steht an der Kante der Füllung, läuft ihr nach, solange sie
// wächst (hängt es weit zurück, rennt es schneller), und wartet in der Ruhe-Animation, wenn das Laden kurz steht.
// Fängt der Balken neu an (nächstes Laden), steht es gleich wieder vorn an der Füllung.
const BAR_EM = 34;   // Schriftgröße des Läufers in px (seine Maße sind in em wie auf dem Logo)
export function startBarPet(root) {
  const track = root.querySelector('.track'), fill = root.querySelector('.fill');
  if (!track || !fill) return;
  const el = document.createElement('div');
  el.className = 'bar-pet';
  el.style.fontSize = `${BAR_EM}px`;
  track.append(el);
  const V = petView(el, (CH, FY, k) => ({ bottom: `calc(100% - 4px - ${(CH - FY) * k}em)` }));
  let bx = null, mode = 'idle', frame = 0, last = performance.now(), still = 0;
  const tick = (now) => {
    if (!root.isConnected) return;
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (root.classList.contains('gone')) { bx = null; requestAnimationFrame(tick); return; }
    if (V.sync()) { bx = null; mode = 'idle'; frame = 0; }
    const P = cur.P, k = P.k, FX = P.cell[2];
    const tr = track.getBoundingClientRect(), to = fill.getBoundingClientRect().right - tr.left - 4;   // Kante der Füllung (px)
    if (bx === null || to < bx - 8) bx = to;                     // neues Laden: gleich vorn
    const px = BAR_EM * k;                                       // px je Bildpunkt des Bogens
    const v = P.T * px * 1.2 * (to - bx > 60 ? 2.5 : 1);        // px je Sekunde
    const d = Math.min(Math.max(0, to - bx), v * dt);
    if (d > 0.05) { bx += d; still = 0; if (mode !== 'walk') { mode = 'walk'; frame = 0; } frame += d / px / (P.T / WALK_N); }
    else if ((still += dt) > 0.25 && mode !== 'idle') { mode = 'idle'; frame = 0; }
    else if (mode === 'idle') frame += dt * FPS;
    el.style.left = `${bx - FX * px}px`;
    el.style.transform = 'scaleX(-1)';                          // Blick nach rechts, in Laufrichtung
    V.show(mode, mode === 'idle' ? IDLE_N : WALK_N, frame);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
