// Tier auf dem Logo (Ladebildschirm und Hauptmenü): bei jedem Start ein zufälliges Tier (selten eine Variante), steht in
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
const sp = pick(Object.keys(PETS));
const P = PETS[sp];
const look = P.v.length && Math.random() < 0.15 ? pick(P.v) : '';
const src = (anim) => `art/${sp}${look}-${anim}.svg`;
const SHEETS = { idle: src(P.idle || 'idle'), walk: src(P.walk || 'walk') };
let x = null, face = 1;   // Stelle (em vom linken Rand von EXTINCT) und Blickrichtung (1 = links wie im Bogen) über beide Bildschirme

export function startLogoPet(root) {
  const ex = root.querySelector('.lg-ex');
  if (!ex) return;
  const [CW, CH, FX, FY] = P.cell, k = P.k;
  const el = document.createElement('div');
  el.className = 'lg-pet';
  Object.assign(el.style, { width: `${CW * k}em`, height: `${CH * k}em`, bottom: `${GROUND - (CH - FY) * k}em`, transformOrigin: `${FX * k}em 100%`,
    visibility: 'hidden' });
  ex.append(el);
  let ready = 0;
  for (const s of Object.values(SHEETS)) { const im = new Image(); im.onload = im.onerror = () => { if (++ready === 2) el.style.visibility = ''; }; im.src = s; }

  const width = () => ex.offsetWidth / (parseFloat(getComputedStyle(ex).fontSize) || 1);
  if (x === null) x = width() - 0.45;   // erst auf dem T
  let mode = 'idle', frame = 0, wait = 1.5 + Math.random() * 2.5, to = x, last = performance.now(), sheet = '';
  const show = (name, n, i) => {
    if (sheet !== name) { sheet = name; el.style.backgroundImage = `url("${SHEETS[name]}")`; el.style.backgroundSize = `${Math.min(n, 12) * CW * k}em auto`; }
    const f = Math.floor(i) % n;
    el.style.backgroundPosition = `${-(f % 12) * CW * k}em ${-Math.floor(f / 12) * CH * k}em`;
  };
  const tick = (now) => {
    if (!root.isConnected || root.classList.contains('gone')) return;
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
    show(mode, mode === 'idle' ? IDLE_N : WALK_N, frame);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
