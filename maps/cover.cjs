// Deckung für die Australien-Karten im neuen Fangsystem (Andre, 29. Dezember 2026): Salzbüsche (scrub, 2 Kacheln, begehbar,
// Ivy versteckt sich darin) und gestapelte Sandsteine (redstack, sperren die Sicht), abwechselnd. Auf Kachelmitten, damit
// Bild und Sichtschatten zusammenpassen. Immer zuletzt setzen, dann bleibt der Rest der Karte gleich.
// ctx: rnd, randomLand, put, free, occupy, at(tx, ty), tile(p), dLift(p)
// Rückgabe cover(pred, n, gap, lift0, first): n Stücke auf Kacheln mit pred, gap auseinander, lift0 vom Aufzug weg;
// first 0: beginnt mit einem Busch, 1: mit einem Stein
module.exports = function coverOf({ rnd, randomLand, put, free, occupy, at, tile, dLift }) {
  const covers = [];
  return (pred, n, gap, lift0, first) => {
    for (let m = 0, k = 0; m < 5000 && k < n; m++) {
      const q = randomLand(pred);
      if (!q) continue;
      const [tx, ty] = tile(q), p = at(tx, ty), bush = (k + first) % 2 === 0;
      if (!pred(tx, ty) || dLift(p) < lift0 || !free(p.x, p.y, 24) || covers.some((c) => Math.hypot(c.x - p.x, (c.y - p.y) * 2) < gap)) continue;
      if (bush) {
        put('scrub', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 20);
        const nb = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => [tx + a, ty + b]).filter(([a, b]) => pred(a, b)).map(([a, b]) => at(a, b)).filter((c) => free(c.x, c.y, 10))[0];
        if (nb) { put('scrub', nb, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(nb.x, nb.y, 20); }
      } else { put('redstack', p, { frame: Math.floor(rnd() * 2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 30); }
      covers.push(p); k++;
    }
  };
};
