// Feste Zeichnungen einmal zu Bildern backen (Tablet-Ruckeln, 8. Dezember 2026): Phaser zerlegt Graphics in WebGL in
// jedem Bild neu in Dreiecke. Bei Hunderten Kreisen und Vielecken (Berg, Ranken, Wolken, Wirbel) kostet das auf dem
// Tablet den größten Teil der Bildzeit. Gebacken ist es ein einziges Bild, das nur noch verschoben wird.

// Kleine Zeichnung als Textur (für viele Bilder derselben Form): draw(g) zeichnet in eigenen Einheiten im Rechteck
// [x0, y0, w, h]; k = Bildpunkte je Einheit (als Maßstab später durch k teilen). ox/oy: Ursprung, damit 0,0 der
// Zeichnung an der Position des Bilds liegt.
export function bakeTex(scene, name, [x0, y0, w, h], k, draw) {
  const key = `${name}@${Math.round(k * 100)}`;
  if (!scene.textures.exists(key)) {
    const g = scene.make.graphics({ add: false });
    g.scaleCanvas(k, k).translateCanvas(-x0, -y0);
    draw(g);
    g.generateTexture(key, Math.ceil(w * k), Math.ceil(h * k));
    g.destroy();
  }
  return { key, ox: -x0 / w, oy: -y0 / h, k };
}
export function bakedImage(scene, tex) { return scene.add.image(0, 0, tex.key).setOrigin(tex.ox, tex.oy); }

// Mehrere fertige Objekte (Graphics, Bilder, Container; in der Reihenfolge übereinander) im Rechteck [x0, y0, w, h]
// zu einem Bild backen; die Objekte werden danach entfernt. Das Ergebnis liegt (Position 0,0) genau dort, wo sie lagen.
export function bakeLayer(scene, objs, [x0, y0, w, h], k) {
  const rt = scene.add.renderTexture(0, 0, Math.ceil(w * k), Math.ceil(h * k));
  for (const o of objs) {
    const { x, y, scaleX, scaleY } = o;
    o.setScale(scaleX * k, scaleY * k);
    rt.draw(o, (x - x0) * k, (y - y0) * k);
    o.destroy();
  }
  return rt.setOrigin(-x0 * k / rt.width, -y0 * k / rt.height).setScale(1 / k);
}

// Wolkenbuckel (Zeitsprung und Übergänge): Schatten unten, hell oben, flacher Boden. Zwei weiße Bilder, eingefärbt;
// tint(light, shade) färbt um (im Zeitsprung wechseln die Farben). Maßstab: gewünschter Maßstab / c.k.
const CLOUD_R = [-50, -75, 285, 122];
export function cloudShade(g, col = 0xFFFFFF) {
  for (let q = 0; q < 5; q++) g.fillStyle(col, 1).fillCircle(q * 46, -14 - Math.sin(q * 1.3) * 12, 34 + (q % 2) * 10);
  return g;
}
export function cloudLight(g, col = 0xFFFFFF) {
  for (let q = 0; q < 5; q++) g.fillStyle(col, 1).fillCircle(q * 46 - 3, -20 - Math.sin(q * 1.3) * 12, 30 + (q % 2) * 10);
  return g.fillStyle(col, 1).fillRect(0, -16, 184, 16);
}
export function frontCloud(scene, k, light, shade) {
  const a = bakeTex(scene, 'cloud-shade', CLOUD_R, k, (g) => cloudShade(g));
  const b = bakeTex(scene, 'cloud-light', CLOUD_R, k, (g) => cloudLight(g));
  const c = scene.add.container(0, 0, [bakedImage(scene, a), bakedImage(scene, b)]);
  c.k = k;
  c.tint = (l, s) => { c.list[0].setTint(s); c.list[1].setTint(l); return c; };
  return c.tint(light, shade);
}
