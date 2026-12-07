// Aussehen der eingestellten Forscher (stil-tests/worker.cjs RLOOKS): jeder bekommt eins nach seiner id, als Figur in der
// Zuflucht und als Porträt auf den Tafeln (Bogen rportraits, stil-tests/forscher-portraits.cjs, gleiche Reihenfolge).
export const R_LOOKS = ['rA', 'rB', 'rC', 'rD', 'rE', 'rF'];
export function lookIndex(r) {
  let h = 0;
  for (const ch of r.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % R_LOOKS.length;
}
export const lookOf = (r) => R_LOOKS[lookIndex(r)];
