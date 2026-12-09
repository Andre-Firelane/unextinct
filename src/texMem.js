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
    if (scene.keepTextures) return;
    for (const k of owned) if (scene.textures.exists(k)) scene.textures.remove(k);
    owned.clear();
  });
}
