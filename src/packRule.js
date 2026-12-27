// Welche Datei in welches Paket gehört (Spiel: src/artPack.js, Build: tools/pack-art.mjs; beide müssen dieselbe Regel haben).
// Bilder: je Tier und Variante, Figur oder Karte ein Paket (die Szenen laden sie ohnehin immer zusammen). null = einzeln laden:
// von den großen Bodenkacheln der Zuflucht braucht ein Bildschirm nur wenige (chunksOf in RefugeScene.js).
export function packOf(key) {
  if (/^rf-[a-z]+-bg-/.test(key)) return null;
  const m = /^(ground|fog|wall|ak|rf)-([a-z]+)/.exec(key);
  if (m) return `${m[1] === 'ground' || m[1] === 'fog' ? 'map' : m[1]}-${m[2]}`;
  return key.split('-')[0];
}
// Kurze Töne: ein Paket (alle Szenen laden alle). Die großen (sound.js BIG) kommen einzeln im Hintergrund
export const SOUND_PACK = 'sounds';
export const BIG_SOUND = /^(amb_|ark|lift|music_)/;
