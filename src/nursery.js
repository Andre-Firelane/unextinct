// Aufzuchtstation (plan.md 7.0c): Daten und Regeln. Wissen dauerhaft ausgeben, ohne Bonus für die Expedition.
// coll.nursery = { open, young: [{ id, sp, variant, tier, stage, slot, done, ready, name, parent }] }
//   stage: 0 Ei (Säuger: neugeboren, schläft im Nestkörbchen am Brutplatz), 1 Baby, 2 halbwüchsig, 3 fast erwachsen, 4 groß (wartet darauf, dass Ivy es ins Gehege bringt)
//   done: die Pflegen dieser Stufe (0–2); ready: alle 3 gemacht und eine Expedition vorbei, es wächst, sobald Ivy hinkommt
// Ablauf: freischalten (Tür in der Höhle) → bei jeder Rückkehr mit freiem Platz ein Junges von einem behaltenen Tier
// (erbt Seltenheit und Farben) → je Stufe 3 Pflegen, Preis steigt mit Stufe und Seltenheit; der Balken füllt sich sofort →
// alle 3 gemacht: es wächst während der nächsten Expedition (Andre, 12. Dezember 2026: Hilde sagt bei der Rückkehr Bescheid,
// geschlüpft bzw. gewachsen wird erst, wenn Ivy in die Station kommt; so höchstens eine Stufe je Rückkehr) → groß: Ivy bringt es ins Gehege seiner Art (Ziehkind:
// eigener Name, Freundschaft startet bei Stufe 2, wird im Gehege immer gezeigt). Nichts tun kostet nichts.
import { coll, saveNow, rollTraits, FRIEND_STEPS, nurseryLevel } from './collection.js';

export const NURSERY_PRICE = 60;
// Plätze je Ausbaustufe (Q baut aus, src/collection.js nursery1/nursery2). Jeder Bereich (Brutplätze, Babyboxen, Auslauf) hat
// so viele Plätze, wie die Station Junge aufnimmt (Andre, 13. Dezember 2026): so ist für die nächste Stufe immer Platz frei
export const PLACES = [2, 4, 6];
export const CARE_PRICE = [3, 5, 7, 10];         // je Pflege, nach Stufe (Ei/neugeboren, Baby, halbwüchsig, fast erwachsen)
const TIER_MUL = { normal: 1, rare: 1.5, epic: 2 };
export const STAGE_BIG = 4;
// Arten mit eigenen Jungen-Figuren (stil-tests/dodobaby.cjs, stil-tests/vogeljunge.cjs); egg: Vögel und Reptilien kommen als Ei,
// Säuger neugeboren (gleich viele Stufen für alle, Andre 13.12.); cold: Eiszeit-Ei, der Brutplatz leuchtet kalt blau statt warm.
// adult: Bewegungen der Eltern-Figur für „fast erwachsen“ und „groß“, wo sie anders heißen; null = gibt es nicht (nur von vorn,
// dann das Vorderbild gespiegelt); trail: Platz des Jungen auf der Lichtung (src/young.js), d Abstand, side: lange Seitenfigur,
// gespiegelt schaut sie nach rechts (das Junge läuft hinter dem Schwanz)
// nur kleine Arten (Andre, 12.12.): große passen nicht in die Station; später ihre Jungen ohne Ei/Babybox gleich in den Auslauf (Stufen überspringen)
export const YOUNG_SP = {
  dodo: { egg: true, sheet: 'dodobaby' },
  auk: { egg: true, cold: true, sheet: 'aukbaby', adult: { eat: 'gulp', idleBack: null, walkBack: null } },
  duck: { egg: true, cold: true, sheet: 'duckbaby', adult: { eat: 'call', idleBack: null, walkBack: null } },
  rail: { egg: true, sheet: 'railbaby', adult: { eat: 'call' } },
  parrot: { egg: true, sheet: 'parrotbaby', adult: { idle: 'idleGround', eat: 'chatter' } },
  tortoise: { egg: true, sheet: 'tortoisebaby' },
  skink: { egg: true, sheet: 'skinkbaby', adult: { eat: 'call' } },
  // Hornschildkröte (Andre, 19. Dezember 2026): Ei am warmen Brutplatz; nur Seitenansicht, von hinten das gespiegelte Vorderbild
  meiolania: { egg: true, sheet: 'meiolaniababy', adult: { idleBack: null, walkBack: null }, trail: { side: true, d: 62 } },
  // Ameisenigel (Andre, 21. Dezember 2026): Ei am warmen Brutplatz (Kloakentier); nur Seitenansicht; tuck: schwimmt, gräbt oder
  // versteckt sich die Mutter, steckt das Junge in ihrem Beutel (unsichtbar); eat: die Eltern-Figur leckt statt zu fressen
  echidna: { egg: true, sheet: 'echidnababy', adult: { eat: 'lick', idleBack: null, walkBack: null }, trail: { side: true, d: 58, tuck: /-(swim|dig|hidden)$/ } },
  // Paradiessittich (Andre, 22. Dezember 2026): Ei am warmen Brutplatz; nur von vorn wie die Eltern; trail: trippelt hinter der Mutter
  parakeet: { egg: true, sheet: 'parakeetbaby', adult: { idleBack: null, walkBack: null }, trail: { d: 30 } },
  // Donnervogel (Andre, 22. Dezember 2026, Entwurf D „Gesprenkelt“): gesprenkeltes Ei; nur Seitenansicht wie die Eltern;
  // eat: die Eltern-Figur hackt im Boden
  thunderbird: { egg: true, sheet: 'thunderbirdbaby', adult: { eat: 'peck', idleBack: null, walkBack: null }, trail: { side: true, d: 64 } },
  lemur: { egg: false, sheet: 'lemurbaby', adult: { eat: 'call' } },
  // still: fast erwachsen und groß bleibt er sitzen (die Eltern-Figur kann am Boden nicht laufen)
  flyingfox: { egg: false, sheet: 'flyingfoxbaby', still: true, adult: { idle: 'rest', walk: 'rest', idleBack: null, walkBack: null } },
  pika: { egg: false, sheet: 'pikababy', adult: { idleBack: null, walkBack: null } },
  // Beutelwolf (Andre, 21. Dezember 2026, Entwurf B): Welpe ohne Ei; nur Seitenansicht wie die Eltern
  thylacine: { egg: false, sheet: 'thylacinebaby', adult: { idleBack: null, walkBack: null }, trail: { side: true, d: 66 } },
};
// Bewegung der Eltern-Figur: { name, flip } (flip: Rückansicht fehlt, gespiegeltes Vorderbild)
export function adultAnim(sp, anim) {
  const m = (YOUNG_SP[sp] || {}).adult || {};
  if (!(anim in m)) return { name: anim, flip: false };
  if (m[anim] !== null) return { name: m[anim], flip: false };
  const front = anim.replace('Back', '');
  return { name: m[front] || front, flip: true };
}
// die 3 Pflegen je Stufe (Symbole und Texte: care_<id>)
export const CARES = [['warm', 'turn', 'listen'], ['bottle', 'cuddle', 'sleep'], ['play', 'groom', 'yard'], ['forage', 'trip', 'sniff']];
const CARES_NEWBORN = ['warm', 'cover', 'heartbeat'];   // Säuger in Stufe 0: wärmen, zudecken, Herzschlag horchen
export const careList = (y) => (y.stage === 0 && !isEgg(y) ? CARES_NEWBORN : CARES[Math.min(y.stage, 3)]);
export const isEgg = (y) => !!(YOUNG_SP[y.sp] || {}).egg;

const N = () => {
  if (!coll.nursery) coll.nursery = { open: false, young: [] };
  return coll.nursery;
};
export const nurseryOpen = () => N().open;
export const nurseryYoung = () => N().young;
export const nurseryPlaces = () => PLACES[Math.min(nurseryLevel(), PLACES.length - 1)];
// Freischalten: als Belohnung liegt gleich das erste Junge in der Station (Andre, 12. Dezember 2026: sonst wäre sie bis zur
// nächsten Expedition leer). Gibt das Junge zurück (oder true, wenn kein behaltenes Tier Junge bekommen kann), false = ging nicht
export function unlockNursery() {
  if (N().open || coll.wissen < NURSERY_PRICE) return false;
  coll.wissen -= NURSERY_PRICE;
  N().open = true;
  const y = addYoung();
  saveNow();
  return y || true;
}
// ein neues Junges von einem behaltenen Tier, wenn ein Platz frei ist (Vögel und Reptilien als Ei, Säuger neugeboren)
function addYoung() {
  const n = N(), parents = coll.animals.filter((a) => YOUNG_SP[a.sp] && !a.egg && !coll.arrivals.includes(a.id));
  if (!n.open || n.young.length >= nurseryPlaces() || !parents.length) return null;
  const p = parents[Math.floor(Math.random() * parents.length)];
  const y = { id: coll.next++, sp: p.sp, variant: p.variant || null, tier: p.tier || 'normal', stage: 0, done: [], parent: p.id };
  placeYoung(y);
  n.young.push(y);
  return y;
}
export const carePrice = (y) => Math.round(CARE_PRICE[Math.min(y.stage, 3)] * (TIER_MUL[y.tier] || 1));
export const careFull = (y) => y.done.length >= 3;   // Balken voll: wächst während der nächsten Expedition
export const canCare = (y, i) => y.stage < STAGE_BIG && !y.ready && !y.done.includes(i) && coll.wissen >= carePrice(y);

// freier Platz: Stufe 0 an einem Brutplatz, Babys in einer Babybox (je so viele, wie die Station Plätze hat); Halbwüchsige im Auslauf
function freeSlot(y) {
  const taken = new Set(N().young.filter((q) => q !== y && q.stage === y.stage).map((q) => q.slot));
  for (let i = 0; i < nurseryPlaces(); i++) if (!taken.has(i)) return i;
  return 0;
}
function placeYoung(y) { y.slot = y.stage <= 1 ? freeSlot(y) : 0; }
// alte Spielstände (vorher 3 warme Brutkästen + 1 kalter, 3 Boxen): wer auf einem Platz liegt, den es nicht gibt, rückt auf
export function fixSlots() {
  const seen = new Set();
  for (const y of N().young) {
    if (y.stage > 1) continue;
    const k = `${y.stage}:${y.slot}`;
    if (y.slot >= nurseryPlaces() || seen.has(k)) placeYoung(y);
    seen.add(`${y.stage}:${y.slot}`);
  }
}

// Rückkehr (src/scenes/RefugeScene.js, nach beginStay): wer voll gepflegt war, ist jetzt so weit (ready); ist ein Platz frei,
// bekommt ein behaltenes Tier ein Junges (höchstens eins). Gibt { young, ready } zurück: das neue Junge (oder null) und die,
// die gerade so weit geworden sind (für Hildes Satz). remind: sonst ist nichts passiert, aber Junge warten auf Ivy (Pflege
// oder ins Gehege); Hilde erinnert daran nur jede zweite solche Rückkehr (Andre, 13. Dezember 2026, statt Fläschchen-Blase).
// wild: Junge von den Lichtungen [{ sp, variant, imprint }] (src/young.js; das aus dem Beutel zuerst). Höchstens ein Junges je
// Rückkehr zieht ein, egal woher; bringt Ivy eins mit, gibt es dafür keinen Nachwuchs aus den Gehegen. Ist kein Platz frei (oder die
// Station zu), zieht es ins Tal (free: so viele) und zählt dort als „im Tal geboren“.
export function nurseryReturn(wild = []) {
  const n = N(), ready = [];
  for (const y of n.young) if (careFull(y) && !y.ready && y.stage < STAGE_BIG) { y.ready = true; ready.push(y); }
  let y = null, free = 0;
  for (const w of wild) {
    if (!y && n.open && n.young.length < nurseryPlaces()) {
      // gleich als Baby (Ei bzw. Neugeboren übersprungen); Seltenheit nach der Variante der Mutter (S… selten, E… episch)
      y = { id: coll.next++, sp: w.sp, variant: w.variant || null, tier: !w.variant ? 'normal' : w.variant[0] === 'E' ? 'epic' : 'rare', stage: 1, done: [], wild: true, ...(w.imprint ? { imprint: true } : {}) };
      placeYoung(y);
      n.young.push(y);
    } else { coll.bornFree = coll.bornFree || {}; coll.bornFree[w.sp] = (coll.bornFree[w.sp] || 0) + 1; free++; }
  }
  if (!wild.length) y = addYoung();
  let remind = false;
  if (y || ready.length) n.quiet = 0;
  else if (n.young.some((q) => q.stage >= STAGE_BIG || !careFull(q))) { n.quiet = (n.quiet || 0) + 1; if (n.quiet >= 2) { remind = true; n.quiet = 0; } }
  saveNow();
  return { young: y, ready, remind, free };
}
// eine Pflege bezahlen; true: alle 3 dieser Stufe gemacht (das Junge wächst, grow aufrufen)
export function payCare(y, i) {
  if (!canCare(y, i)) return null;
  coll.wissen -= carePrice(y);
  y.done.push(i);
  saveNow();
  return { full: careFull(y) };
}
// Ivy ist da: es schlüpft bzw. wächst eine Stufe (nur wenn ready)
export function grow(y) {
  y.stage = Math.min(STAGE_BIG, y.stage + 1);
  y.done = [];
  delete y.ready;
  placeYoung(y);
  saveNow();
}
export function nameYoung(y, name) { y.name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 12) || y.name; saveNow(); }
// groß: als Ziehkind ins Gehege seiner Art (Freundschaft startet bei Stufe 2)
export function moveToPen(y) {
  const n = N();
  n.young = n.young.filter((q) => q !== y);
  // Freundschaft startet bei Stufe 2 (auf Ivy geprägt); ein Junges, das hinter der Mutter von der Lichtung kam, bei 0
  const a = { id: y.id, sp: y.sp, variant: y.variant, tier: y.tier, traits: rollTraits(y.tier), at: Date.now(), raised: true, bond: y.wild && !y.imprint ? 0 : FRIEND_STEPS[0] };
  if (y.name) a.name = y.name;
  coll.animals.push(a);
  coll.needLeft.push(a.id);
  saveNow();
  return a;
}

// ?nursery: Station frei, je Stufe ein Junges (Ei schlüpfbereit, Baby, halbwüchsig selten, fast erwachsen), 200 Wissen, Ausbaustufe 1
// ?nursery=big: dazu eins, das groß ist und ins Gehege will
// ?nursery=birds: die Vogeljungen (Alk-Ei schlüpfbereit, Enten-Ei, Rallen-Ei, Enten-Baby, Rallen-Küken selten, Papagei halbwüchsig, Alk fast erwachsen)
// ?nursery=mammals: Katta neugeboren und so weit, Pfeifhase neugeboren, Flughund und Pfeifhase als Babys, halbwüchsig und fast erwachsen
// ?nursery=reptiles: Schildkröten-Ei schlüpfbereit, Skink-Baby, Schildkröte halbwüchsig selten, Skink halbwüchsig und fast erwachsen
// ?nursery=horn: Hornschildkröte (Ei schlüpfbereit, Baby Höcker, halbwüchsig Glut, fast erwachsen)
// ?nursery=igel: Ameisenigel (Ei schlüpfbereit, Baby Goldstachel, halbwüchsig Nachtigel, fast erwachsen)
// ?nlv=0–2: Ausbaustufe der Station (2, 4 oder 6 Plätze)
const params = new URLSearchParams(location.search);
if (params.has('nursery') || params.has('nlv')) {
  const lv = params.has('nlv') ? Math.max(0, Math.min(2, +params.get('nlv') || 0)) : 1;
  coll.built = coll.built.filter((id) => !id.startsWith('nursery'));
  for (let i = 1; i <= lv; i++) coll.built.push(`nursery${i}`);
}
if (params.has('nursery')) {
  const n = N();
  n.open = true;
  if (!n.young.length) {
    const mk = (stage, tier = 'normal', variant = null, name, ready = false) => ({ id: coll.next++, sp: 'dodo', variant, tier, stage, slot: 0, ...(name ? { name } : {}),
      done: ready ? [0, 1, 2] : [], ...(ready ? { ready: true } : {}) });
    const sets = {
      dodo: [['dodo', 0, 'normal', null, null, true], ['dodo', 1, 'normal', null, 'Pip'], ['dodo', 2, 'rare', 'S1', 'Krümel'], ['dodo', 3, 'normal', null, 'Lotta']],
      big: [['dodo', 0, 'normal', null, null, true], ['dodo', 1, 'normal', null, 'Pip'], ['dodo', 2, 'rare', 'S1', 'Krümel'], ['dodo', 3, 'normal', null, 'Lotta'], ['dodo', 4, 'epic', 'E1', 'Schnee']],
      mammals: [['lemur', 0, 'normal', null, null, true], ['pika', 0, 'epic', 'E4', null], ['flyingfox', 1, 'epic', 'E4', 'Flatter'], ['pika', 1, 'normal', null, 'Piep'], ['lemur', 2, 'epic', 'E1', 'Schatten'],
        ['flyingfox', 2, 'normal', null, 'Mango'], ['pika', 2, 'epic', 'E4', 'Minze'], ['pika', 3, 'normal', null, 'Heu'], ['flyingfox', 3, 'normal', null, 'Fledi']],
      reptiles: [['tortoise', 0, 'normal', null, null, true], ['skink', 1, 'normal', null, 'Flink'], ['tortoise', 2, 'epic', 'E4', 'Bernstein'], ['skink', 2, 'rare', 'S1', 'Moos'], ['skink', 3, 'normal', null, 'Sonne']],
      thyl: [['thylacine', 0, 'normal', null, null, true], ['thylacine', 1, 'normal', null, 'Tiger'], ['thylacine', 2, 'rare', 'S2', 'Silber'], ['thylacine', 3, 'epic', 'E1', 'Flocke']],
      horn: [['meiolania', 0, 'normal', null, null, true], ['meiolania', 1, 'rare', 'S5', 'Knubbel'], ['meiolania', 2, 'epic', 'E5', 'Glut'], ['meiolania', 3, 'normal', null, 'Keule']],
      sittich: [['parakeet', 0, 'normal', null, null, true], ['parakeet', 1, 'rare', 'S1', 'Goldi'], ['parakeet', 2, 'epic', 'E4', 'Regenbogen'], ['parakeet', 3, 'normal', null, 'Pieps']],
      donner: [['thunderbird', 0, 'normal', null, null, true], ['thunderbird', 1, 'rare', 'S1', 'Rumms'], ['thunderbird', 2, 'epic', 'E5', 'Funke'], ['thunderbird', 3, 'normal', null, 'Stampfi']],
      igel: [['echidna', 0, 'normal', null, null, true], ['echidna', 1, 'rare', 'S1', 'Goldi'], ['echidna', 2, 'epic', 'E3', 'Nachti'], ['echidna', 3, 'normal', null, 'Pieks']],
      birds: [['auk', 0, 'normal', null, null, true], ['duck', 0, 'normal', null, null], ['rail', 0, 'normal', null, null], ['duck', 1, 'normal', null, 'Flocke'], ['rail', 1, 'epic', 'E4', 'Ruß'],
        ['parrot', 2, 'epic', 'E2', 'Kiwi'], ['duck', 2, 'normal', null, 'Paddel'], ['auk', 3, 'epic', 'E4', 'Frost'], ['rail', 3, 'normal', null, 'Flitz']],
    };
    for (const [sp, stage, tier, variant, name, ready] of sets[params.get('nursery')] || sets.dodo) {
      const y = { ...mk(stage, tier, variant, name, ready), sp };
      placeYoung(y);
      n.young.push(y);
    }
  }
  coll.wissen = Math.max(coll.wissen, 200);
  saveNow();
}
