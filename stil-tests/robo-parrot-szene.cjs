// Robo-Papagei in der Szene (Vorschau als GIF): node robo-parrot-szene.cjs → robo-szene-*.svg + robo-szene-*-meta.json
// 1) schulter: Helena steht, er sitzt auf der Schulter, hebt ab, schwirrt einmal um sie herum (hinter ihr, wenn er oben ist) und landet
// 2) laufen: Helena läuft mit drei Dodos in der Schlange, er bleibt ruhig auf der Schulter
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const D = require('./dodo.cjs');
const R = require('./robo-parrot.cjs');

const S = 0.62;                                   // Größe des Papageis im Verhältnis zu Helena
const COLS = 12;
const robo = (x, y, svg, faceRight) => `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${faceRight ? -S : S} ${S})">${svg}</g>`;
const smooth = (t) => t * t * (3 - 2 * t);

function sheet(name, N, CW, CH, frame) {
  let cells = '';
  for (let k = 0; k < N; k++) {
    const x = (k % COLS) * CW, y = Math.floor(k / COLS) * CH;
    cells += `<g transform="translate(${x} ${y})"><rect width="${CW}" height="${CH}" fill="#EAD5AA"/>${frame(k)}</g>`;
  }
  const rows = Math.ceil(N / COLS), SC = 2;
  fs.writeFileSync(path.join(__dirname, `robo-szene-${name}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CW * COLS} ${CH * rows}" width="${CW * COLS * SC}" height="${CH * rows * SC}"><defs>${DEFS}</defs>${cells}</svg>`);
  fs.writeFileSync(path.join(__dirname, `robo-szene-${name}-meta.json`), JSON.stringify({ N, COLS, CW: CW * SC, CH: CH * SC }));
  console.log(`robo-szene-${name}`, CW * COLS * SC, CH * rows * SC);
}

// ---- 1) Schulter und kurzer Ausflug ----
{
  const GX = 80, GY = 150, LIFT = 24, ORBIT = 120;
  const T = { sit1: 40, lift: LIFT, up: 12, orbit: ORBIT, down: 12, land: LIFT, sit2: 28 };
  const N = Object.values(T).reduce((a, b) => a + b, 0);
  const HOVER_Y = -20;                             // Schwebehöhe über der Schulter beim Abheben
  sheet('schulter', N, 160, 165, (k) => {
    const gsvg = girl.idle((k % 48) / 48);
    const sh = girl.HAND.shoulder;
    const sx = GX + sh[0], sy = GY + sh[1];
    let t = k, state, x = sx, y = sy, right = true, behind = false;
    if (t < T.sit1) state = R.idle(t / 48);
    else if ((t -= T.sit1) < T.lift) state = R.lift(t / T.lift), y = sy + HOVER_Y * smooth(Math.max(0, (t / T.lift - 0.45) / 0.55));
    else if ((t -= T.lift) < T.up) { const u = smooth(t / T.up); state = R.hover(t / 24); y = sy + HOVER_Y; x = sx - 18 * u; }
    else if ((t -= T.up) < T.orbit) {
      // eine Runde auf einer flachen Ellipse um Helena (Mitte auf Brusthöhe), langsam
      const a = Math.PI + TAU_(t / T.orbit), cx = GX + 2, cy = GY - 62;
      x = cx + 34 * Math.cos(a); y = cy + 12 * Math.sin(a) + HOVER_Y * 0.4 + 2 * Math.sin(a * 2);
      right = -Math.sin(a) > 0;                    // schaut in Flugrichtung
      behind = Math.sin(a) < 0;
      state = (t > 40 && t < 64) ? R.scan(t / 24) : R.hover(t / 24);
    } else if ((t -= T.orbit) < T.down) { const u = smooth(t / T.down); state = R.hover(t / 24); x = sx - 18 * (1 - u); y = sy + HOVER_Y; }
    else if ((t -= T.down) < T.land) state = R.lift(1 - t / T.land), y = sy + HOVER_Y * smooth(Math.max(0, ((1 - t / T.land) - 0.45) / 0.55));
    else { t -= T.land; state = t < 24 ? R.joy(t / 24) : R.idle(t / 48); }
    const r = robo(x, y, state, right);
    const g = `<g transform="translate(${GX} ${GY})">${gsvg}</g>`;
    return behind ? r + g : g + r;
  });
}
function TAU_(u) { return Math.PI * 2 * u; }

// ---- 2) Laufen mit Schlange ----
{
  const N = 48, step = girl.TRAVEL / 12, vx = step, vy = step * 0.5;
  const ratio = (girl.TRAVEL / 12) / (D.TRAVEL / 12);
  sheet('laufen', N, 400, 230, (k) => {
    const gx = 200 + vx * k, gy = 135 + vy * 0.6 * k;       // echtes Lauftempo, kein Rutschen
    const parts = [];
    for (let i = 1; i <= 3; i++) {
      const dx = gx - 50 * i, dy = gy - 18 * i;
      parts.push([dy, `<g transform="translate(${dx.toFixed(2)} ${dy.toFixed(2)}) scale(-1 1)">${D.walk(((k * ratio + i * 3) % 12) / 12)}</g>`]);
    }
    const gsvg = girl.walk((k % 12) / 12), sh = girl.HAND.shoulder;
    parts.push([gy, `<g transform="translate(${gx.toFixed(2)} ${gy.toFixed(2)})">${gsvg}</g>` + robo(gx + sh[0], gy + sh[1], R.idle((k % 48) / 48), true)]);
    return parts.sort((a, b) => a[0] - b[0]).map((p) => p[1]).join('');
  });
}
