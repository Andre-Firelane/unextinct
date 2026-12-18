// Die Zuflucht im Berg (plan.md 7.0) als begehbare Abschnitte. Die Bilder kommen aus dem Stil-Test
// stil-tests/zuflucht-berg.cjs (dieselben Zeichnungen wie die Vorschaubilder), hier werden sie fürs Spiel aufgeteilt:
//   bg     Hintergrund (Wände, Boden, flache Dinge auf dem Boden, Pflanzen hinter dem Glas außerhalb der Gehege)
//   pen    Bilder in den Gehegen (sortiert mit den Tieren); layer 0 hinter, 2 vor der Trennwand penMid
//   glass  die Glaswände zwischen Gehegen und Innenraum
//   room   Bilder im Innenraum (sortiert mit Ivy; foot = Fläche, auf der man nicht stehen kann)
//   front  vorne über allem (Schnittkanten, Reling, niedrige Pflanzen vor den Hallen)
// Koordinaten: Kacheln (tx, ty) je Abschnitt, Welt = P(tx, ty) wie überall (64×32).
const ZB = require('../stil-tests/zuflucht-berg.cjs');
const { P } = ZB;

const inPoly = (pl, x, y) => {
  let c = false;
  for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) {
    const [xi, yi] = pl[i], [xj, yj] = pl[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const footBox = (f) => (!f ? null : Array.isArray(f) ? f : [f.c[0] - f.r, f.c[1] - f.r, f.c[0] + f.r, f.c[1] + f.r]);
const footMid = (f) => (Array.isArray(f) ? [(f[0] + f[2]) / 2, (f[1] + f[3]) / 2] : f.c);
const round = (v) => Math.round(v * 100) / 100;

// list: Abschnitte (Standard: die Zuflucht; die Arche gibt ihre aus stil-tests/arche-innen.cjs, maps/ark.cjs)
function build(list = ZB.sections()) {
  const out = {};
  for (const s of list) {
    const pens = s.pens || [];
    // größte Ausbaustufe: was dort steht, sortiert mit den Tieren (sie kommen nach dem Ausbau hin)
    const big = (q) => (q.polys ? q.polys[q.polys.length - 1] : q.poly);
    const penOf = (o) => o.foot && pens.find((q) => inPoly(big(q), ...footMid(o.foot)));
    // Pflanzen knapp vor einem Gehege: ragt das Bild über Gehegefläche, die weiter hinten liegt, muss es mit den Tieren
    // sortiert werden (sonst schwimmen die Flusspferde vor dem Baum). Prüfpunkte über dem Fußpunkt, so hoch wie ein Baum.
    const overPen = (o) => {
      if (!o.foot) return null;
      const [x, y] = P(...footMid(o.foot));
      return pens.find((q) => { for (let dx = -40; dx <= 40; dx += 20) for (let dy = 10; dy <= 150; dy += 20) {
        const X = x + dx, Y = y - dy; if (inPoly(big(q), (X / 32 + Y / 16) / 2, (Y / 16 - X / 32) / 2)) return true; } return false; });
    };
    const penSort = (o) => (o.cond && o.cond.pen && !o.decal ? pens.find((q) => q.id === o.cond.pen) : null) || penOf(o) || overPen(o);
    const groundCond = (o) => o.decal && o.cond && (o.cond.pen || o.cond.nl !== undefined);   // Boden, der erst mit dem Ausbau kommt: eigenes flaches Bild
    const room = s.room || [];
    // Hintergrund: flache Dinge aus dem Innenraum und Pflanzen hinter dem Glas, die in keinem Gehege stehen
    const flat = [...room.filter((o) => o.decal && !groundCond(o)), ...(s.jungle || []).filter((o) => !groundCond(o) && !penSort(o))].sort((a, b) => a.y - b.y);
    const layers = [...(s.clouds ? [{ name: 'clouds', svg: s.clouds }] : []), { name: 'bg', svg: s.bg + flat.map((o) => o.svg).join('') }];   // clouds: Wolkendecke unter der Arche (beweglich)
    if (s.penMid) layers.push({ name: 'penMid', svg: s.penMid });
    if (s.glass) layers.push({ name: 'glass', svg: s.glass });
    if (s.front) layers.push({ name: 'front', svg: s.front });
    const sprites = [];
    const add = (o, kind, layer = 0) => {
      const f = footBox(o.foot);
      const d = o.foot ? P(...footMid(o.foot))[1] : o.y;
      // runde Grundfläche: zusätzlich als Kreis (round: [cx, cy, r]), damit sie im Spiel rund sperrt und nicht als Quadrat
      // (Andre 10. Dezember 2026: die Ecke der Pflanzinsel ragte bis an den Kübel)
      const rnd = o.foot && !Array.isArray(o.foot) ? [...o.foot.c, o.foot.r].map(round) : null;
      sprites.push({ svg: o.svg, kind, layer, depth: round(d), foot: f && f.map(round), ...(rnd ? { round: rnd } : {}), ...(o.npc ? { npc: 1 } : {}), ...(o.cond ? { cond: o.cond } : {}), ...(o.tag ? { tag: o.tag } : {}) });
    };
    for (const o of [...room, ...(s.jungle || []), ...(s.pen || [])]) if (groundCond(o)) add(o, 'ground');
    for (const o of s.pen || []) if (!groundCond(o)) add(o, 'pen', o.layer || 0);
    for (const o of s.jungle || []) { if (groundCond(o)) continue; const q = penSort(o); if (q) add(o, 'pen', q.layer || 0); }
    for (const o of room) if (!o.decal) add(o, 'room');
    out[s.id] = {
      layers, sprites, sky: s.sky, walk: s.walk, doors: s.doors, gates: s.gates || [], names: s.names || [], spots: s.spots || [], workers: s.workers || [], study: s.study || [], start: s.start, pad: s.pad || null, bounds: s.bounds || null,
      ...(s.side ? { side: s.side } : {}), ...(s.hatch ? { hatch: s.hatch } : {}), ...(s.hole ? { hole: s.hole } : {}), ...(s.core ? { core: s.core } : {}), ...(s.tank ? { tank: s.tank } : {}), ...(s.heights ? { heights: s.heights } : {}), ...(s.film ? { film: s.film } : {}), ...(s.chiller ? { chiller: s.chiller } : {}), ...(s.nursery ? { nursery: s.nursery } : {}), ...(s.snowGuns ? { snowGuns: s.snowGuns, snowArea: s.snowArea, snowSkip: s.snowSkip } : {}),
      pens: pens.map((q) => ({ id: q.id, sp: q.sp, poly: q.poly.map((p) => p.map(round)), layer: q.layer || 0, ...(q.polys ? { polys: q.polys.map((pl) => pl.map((p) => p.map(round))) } : {}),
        ...(q.water ? { water: q.water } : {}), ...(q.nest ? { nest: q.nest } : {}), ...(q.hole ? { hole: q.hole } : {}), ...(q.roosts ? { roosts: q.roosts.map((p) => p.map(round)) } : {}), ...(q.perches ? { perches: q.perches } : {}), ...(q.favs ? { favs: q.favs } : {}), ...(q.feed ? { feed: q.feed } : {}),
        ...(q.room ? { room: true } : {}), ...(q.gap ? { gap: q.gap } : {}), ...(q.hall ? { hall: q.hall } : {}) })),
    };
  }
  return out;
}

module.exports = { build };
