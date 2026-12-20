// Arm-Scan (plan.md 8d.5): Nahaufnahme mit Kopf und drei Filmen je Art als fertige Bild-Daten fürs Spiel (src/armScan.js).
// Zeichnung und Zeitplan aus stil-tests/arm-scan-animation.cjs (SPECS, dort auch die Vorschau). Die Texte (Name, Fakt, Grund,
// Sätze) kommen aus src/text.js, hier nur, wann welcher Satzteil anfängt.
// Eigener Prozess (build-art.cjs ruft ihn auf), weil die Zeichnung Ivy dauerhaft auf Sommerkleidung stellt.
// node tools/build-scan.cjs → public/art/scan-<art>.json (alle Arten in SPECS)
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', 'public', 'art');
fs.mkdirSync(OUT, { recursive: true });
const A = require(path.join(__dirname, '..', 'stil-tests', 'arm-scan-animation.cjs'));
for (const sp of Object.keys(A.SPECS)) {
  const B = A.build(sp);
  const data = {
    T: B.T, FPS: B.FPS, CPS: B.CPS, W: B.W, H: B.H, EM: B.EM, capX: B.SCR.x + 24, capDy: A.CAP_DY,
    capStarts: B.CAP.map((parts) => parts.map(([, st]) => st)),   // Beginn je Satzteil (Sekunden im Film)
    defs: B.defs, bg: B.bg, screen: B.screenSvg, arm: B.armSvg, film: B.frames.film,
  };
  const json = JSON.stringify(data);
  fs.writeFileSync(path.join(OUT, `scan-${sp}.json`), json);
  console.log(`scan-${sp}.json ${(json.length / 1e6).toFixed(1)} MB, ${data.film.length} Bilder`);
}
