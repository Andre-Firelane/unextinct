// Bewegungen der Vogeljungen (vogeljunge.cjs): Standbild-Bogen (PNG) und Vorschau mit allen Bewegungen (HTML).
// Je Art eine Zeile normal, darunter eine seltene Variante (Farben geerbt).
// node stil-tests/vogeljunge-bewegungen.cjs → vogeljunge-bewegungen.png und vogeljunge-animation.html
// node stil-tests/vogeljunge-bewegungen.cjs saeuger → saeugerjunge-…
// node stil-tests/vogeljunge-bewegungen.cjs reptilien → reptiljunge-bewegungen.png und reptiljunge-animation.html
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const REP = process.argv[2] === 'reptilien', SAE = process.argv[2] === 'saeuger';
const VJ = SAE ? require('./saeugerjunge.cjs') : REP ? require('./reptiljunge.cjs') : require('./vogeljunge.cjs');
const girl = require('./girl.cjs');
const f = (n) => Number(n.toFixed(2));

const SP = SAE ? [['lemurbaby', 'Katta-Riese', 'E1'], ['flyingfoxbaby', 'Flughund', 'E4'], ['pikababy', 'Pfeifhase', 'E4']]
  : REP ? [['tortoisebaby', 'Riesenschildkröte', 'E4'], ['skinkbaby', 'Riesenskink', 'S1']]
  : [['aukbaby', 'Riesenalk', 'E4'], ['duckbaby', 'Labradorente', 'E1'], ['railbaby', 'Ralle', 'E4'], ['parrotbaby', 'Papagei', 'E2']];
const KINDS = Object.keys(VJ[SP[0][0]].ANIMS);
const allDefs = DEFS + SP.map(([k]) => VJ[k].DEFS || '').join('');

// ---- Standbild-Bogen: je Bewegung ein Bild (p 0.3), normal und selten ----
const CW = 104, CH = 110, SC = 1.25;
let body = '';
const rows = [];
for (const [k, name, rid] of SP) for (const id of [null, rid]) rows.push([k, name, id]);
rows.forEach(([k, name, id], r) => {
  const M = VJ[k]; M.setLook(id ? { rare: id } : null);
  body += `<text x="8" y="${r * CH + 20}" font-family="Trebuchet MS" font-size="13" font-weight="bold" fill="#2C3A44">${name}${id ? ' ' + id : ''}</text>`;
  KINDS.forEach((kind, c) => {
    body += `<g transform="translate(${130 + c * CW + 50} ${r * CH + 92}) scale(${SC})">${M[kind](0.3)}</g>`;
  });
  body += `<g transform="translate(${130 + KINDS.length * CW + 30} ${r * CH + 100}) scale(0.8)">${girl.idle(0)}</g>`;
  M.setLook(null);
});
const head = KINDS.map((kind, c) => `<text x="${130 + c * CW + 22}" y="14" font-family="Trebuchet MS" font-size="11" fill="#2C3A44">${kind}</text>`).join('');
const W = 130 + KINDS.length * CW + 80, H = rows.length * CH + 20;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -10 ${W} ${H}" width="${W}" height="${H}"><defs>${allDefs}</defs><rect y="-10" width="${W}" height="${H}" fill="#EEF0E6"/>${head}${body}</svg>`;
const out = path.join(__dirname, SAE ? 'saeugerjunge-bewegungen.svg' : REP ? 'reptiljunge-bewegungen.svg' : 'vogeljunge-bewegungen.svg');
fs.writeFileSync(out, svg);

// ---- Vorschau: alle Bewegungen laufen (12 Bilder je Sekunde) ----
const data = {};
for (const [k, , rid] of SP) for (const id of [null, rid]) {
  const M = VJ[k]; M.setLook(id ? { rare: id } : null);
  data[k + (id || '')] = Object.fromEntries(KINDS.map((kind) => [kind, Array.from({ length: M.ANIMS[kind] }, (_, i) => M[kind](i / M.ANIMS[kind]))]));
  M.setLook(null);
}
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Vogeljunge</title><style>body{font-family:Trebuchet MS;background:#EEF0E6;color:#2C3A44}
.row{display:flex;align-items:flex-end;gap:4px;margin:6px 0}.row b{width:120px}.c{text-align:center;font-size:10px}svg{background:#E3DCC8}</style></head><body>
<svg width="0" height="0" style="position:absolute"><defs>${allDefs}</defs></svg><div id="m"></div><script>
const D=${JSON.stringify(data)};const K=${JSON.stringify(KINDS)};const m=document.getElementById('m');const cells=[];
for(const [n,a] of Object.entries(D)){const r=document.createElement('div');r.className='row';r.innerHTML='<b>'+n+'</b>';
for(const k of K){const c=document.createElement('div');c.className='c';c.innerHTML='<svg width="96" height="100" viewBox="-46 -78 92 96"><g></g></svg><br>'+k;r.append(c);cells.push([c.querySelector('g'),a[k]]);}m.append(r);}
let t=0;setInterval(()=>{t++;for(const [g,fr] of cells)g.innerHTML=fr[t%fr.length];},1000/12);
</script></body></html>`;
fs.writeFileSync(path.join(__dirname, SAE ? 'saeugerjunge-animation.html' : REP ? 'reptiljunge-animation.html' : 'vogeljunge-animation.html'), html);

let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png'), fullPage: true }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
