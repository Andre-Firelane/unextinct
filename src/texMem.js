// Grafikspeicher (Tablet, 8. Dezember 2026): Jede Szene gibt beim Verlassen die Bilder wieder frei, die sie geladen hat.
// Sonst sammeln sich Tier-, Varianten- und Deko-Bögen über den Durchlauf an (eine Lichtung allein rund 370 MB bei
// Auflösung 1,5) und bei der zweiten Insel ist der Speicher voll: Bilder fehlen. Die nächste Szene lädt, was sie
// braucht, ohnehin selbst (alle prüfen textures.exists vor dem Laden). Beim Abschnittswechsel derselben Szene
// (Tür in der Zuflucht, Treppe auf der Arche) setzt sie scene.keepTextures, dann bleiben die Bilder bis zum Verlassen.
export function trackTextures(scene) {
  const key = `owned-${scene.scene.key}`;
  let owned = scene.registry.get(key);
  if (!owned) { owned = new Set(); scene.registry.set(key, owned); }
  scene.keepTextures = false;
  const add = (k) => owned.add(k);
  scene.textures.on('addtexture', add);
  scene.events.once('shutdown', () => {
    scene.textures.off('addtexture', add);
    // Tür in der Zuflucht: die großen Eiszeit-Tiere trotzdem freigeben (Tablet, 11. Dezember 2026: sonst blieben die
    // Bögen des Schneegeheges in jedem anderen Abschnitt im Grafikspeicher); kommt man zurück, lädt preload sie neu
    if (scene.keepTextures) {
      if (TOUCH) for (const k of [...owned]) if (isHeavy(k)) { if (scene.textures.exists(k)) scene.textures.remove(k); owned.delete(k); }
      return;
    }
    for (const k of owned) if (scene.textures.exists(k)) scene.textures.remove(k);
    owned.clear();
  });
}

// Große Eiszeit-Tiere auf Tablet und Handy (11. Dezember 2026): Mammut, Nashorn, Hirsch, Säbelzahnkatze und Teratorn haben
// große, viele Bilder (Mammut allein 137 MB bei Auflösung 1,5, jede Variante noch einmal so viel). Eine Steppen-Lichtung
// kam so auf rund 830 MB Grafikspeicher (eine Insel 520 MB), das Tablet ruckelte und blieb nach zwei Minuten stehen.
// Mit Finger-Bedienung lädt sie deshalb höchstens mit Auflösung 1 (etwa 570 MB); am PC bleibt alles scharf.
// Die Szenen schneiden die Bögen nach der tatsächlich geladenen Größe (sliceSheet) und gleichen beim Zeigen die
// Bildgröße aus (fitRes): so stimmt es auch, wenn eine andere Szene denselben Bogen anders geladen hat.
export const HEAVY = new Set(['mammoth', 'rhino', 'deer', 'smilodon', 'teratorn']);
export const TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const spOf = (key) => key.split('-')[0].replace(/[SE]\d+$/, '');   // Varianten (mammothS2) wie die Art
export const isHeavy = (key) => HEAVY.has(spOf(key));
// most: höchste Auflösung für die großen Tiere (Zuflucht 0,8: im Schneegehege stehen viele Varianten zugleich)
export function sheetRes(key, RES, most = 1) {
  return TOUCH && isHeavy(key) ? Math.min(RES, most) : RES;
}
// Bogen in Einzelbilder teilen (m.C: Spalten); tex.resK = geladene Auflösung / RES
export function sliceSheet(tex, m, RES) {
  if (tex.has(0)) return;
  const C = m.C || 12, got = tex.source[0].width / (Math.min(m.N, C) * m.CW);
  const R = Math.abs(got - RES) < 0.02 ? RES : got;
  tex.resK = R / RES;
  for (let i = 0; i < m.N; i++) tex.add(i, 0, (i % C) * m.CW * R, Math.floor(i / C) * m.CH * R, m.CW * R, m.CH * R);
}
// Bild nach einem Bogenwechsel auf dieselbe Größe bringen (Maßstab war für volle Auflösung gesetzt); gibt resK zurück
export function fitRes(img) {
  const k = img.texture.resK || 1, was = img.resK || 1;
  if (k !== was) { img.setScale(img.scaleX * was / k, img.scaleY * was / k); img.resK = k; }
  return k;
}
