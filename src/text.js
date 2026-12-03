// Texte: Englisch zuerst, Deutsch als Übersetzung. Sprache nach Browser, ?lang=de|en erzwingt eine.
const q = new URLSearchParams(location.search).get('lang');
export const LANG = q === 'de' || q === 'en' ? q : (navigator.language || 'en').toLowerCase().startsWith('de') ? 'de' : 'en';
// Touch-Geräte bekommen andere Bedienhinweise (antippen statt Tasten)
const touch = () => document.body.classList.contains('touch') || matchMedia('(pointer: coarse)').matches;

const T = {
  intro: {
    en: ['Helena! Two dodos, right next to you!', 'Go to one and tap it (or press E) to record its call.'],
    de: ['Helena! Zwei Dodos, gleich neben dir!', 'Geh zu einem und tipp ihn an (oder drück E), um seinen Ruf aufzunehmen.'],
  },
  introBig: {
    en: ['Welcome to Mauritius, Helena!', 'Three dodos and two giant tortoises live here. Find them all!'],
    de: ['Willkommen auf Mauritius, Helena!', 'Hier leben drei Dodos und zwei Riesenschildkröten. Finde sie alle!'],
  },
  introVolcano: {
    en: ['Réunion, Helena! A real volcano!', 'Giant tortoises and giant skinks live here. Keep away from the lava!'],
    de: ['Réunion, Helena! Ein echter Vulkan!', 'Hier leben Riesenschildkröten und Riesenskinke. Halt Abstand von der Lava!'],
  },
  sunOut: {
    en: ['The sun is out! Watch the warm rocks.', 'Skinks love to bask. Once they doze off, you can walk up.'],
    de: ['Die Sonne kommt raus! Achte auf die warmen Felsen.', 'Skinke sonnen sich gern. Wenn sie dösen, kannst du hin.'],
  },
  skinkFled: {
    en: ['Oops, too quick! Skinks are shy while they warm up.', 'Wait until it dozes, or put on your quiet soles (Q).'],
    de: ['Hoppla, zu schnell! Skinke sind scheu, solange sie sich aufwärmen.', 'Warte, bis er döst, oder zieh die Leise-Sohlen an (Q).'],
  },
  skinkFledTouch: {
    en: ['Oops, too quick! Skinks are shy while they warm up.', 'Wait until it dozes, or put on your quiet soles.'],
    de: ['Hoppla, zu schnell! Skinke sind scheu, solange sie sich aufwärmen.', 'Warte, bis er döst, oder zieh die Leise-Sohlen an.'],
  },
  firstSkink: {
    en: ['Wonderful! A giant skink!', 'They nap in the sun and hide when clouds come.'],
    de: ['Wunderbar! Ein Riesenskink!', 'Sie dösen in der Sonne und verstecken sich, wenn Wolken kommen.'],
  },
  firstSkinkMore: {
    en: ['Wonderful! A giant skink!', 'Its call is recorded. Next time, just walk up while one dozes.'],
    de: ['Wunderbar! Ein Riesenskink!', 'Sein Ruf ist gespeichert. Beim nächsten lauf einfach hin, wenn er döst.'],
  },
  firstDodo: {
    en: ['Splendid, Helena! You rescued a dodo!', 'Dodos are the friendliest birds that ever waddled.'],
    de: ['Großartig, Helena! Du hast einen Dodo gerettet!', 'Dodos sind die freundlichsten Vögel, die je gewatschelt sind.'],
  },
  firstDodoMore: {
    en: ['Splendid, Helena! You rescued a dodo!', 'Its call is recorded now. For the next dodo, just walk right up to it!'],
    de: ['Großartig, Helena! Du hast einen Dodo gerettet!', 'Sein Ruf ist jetzt gespeichert. Zum nächsten Dodo läufst du einfach hin!'],
  },
  tortoiseIntro: {
    en: ['A giant tortoise! She is very shy.', 'Open your tool belt (Q) and take the food bag.'],
    de: ['Eine Riesenschildkröte! Sie ist sehr scheu.', 'Öffne deinen Werkzeuggürtel (Q) und nimm den Futterbeutel.'],
  },
  tortoiseIntroTouch: {
    en: ['A giant tortoise! She is very shy.', 'Tap your tool belt and take the food bag.'],
    de: ['Eine Riesenschildkröte! Sie ist sehr scheu.', 'Tipp auf deinen Werkzeuggürtel und nimm den Futterbeutel.'],
  },
  foodHint: {
    en: ['Lay a fruit near her, then step back.', 'While she eats, she will not hide.'],
    de: ['Leg ihr eine Frucht hin und geh ein Stück zurück.', 'Solange sie frisst, versteckt sie sich nicht.'],
  },
  firstTortoise: {
    en: ['Marvellous! A Mauritius giant tortoise!', 'Giant tortoises can live for more than 150 years.'],
    de: ['Fabelhaft! Eine Mauritius-Riesenschildkröte!', 'Riesenschildkröten können über 150 Jahre alt werden.'],
  },
  firstTortoiseMore: {
    en: ['Marvellous! A Mauritius giant tortoise!', 'Her call is recorded. Next time, just walk up while she eats.'],
    de: ['Fabelhaft! Eine Mauritius-Riesenschildkröte!', 'Ihr Ruf ist gespeichert. Beim nächsten Mal lauf einfach hin, während sie frisst.'],
  },
  allCaught: {
    en: ['Everyone is with you!', 'Now lead them onto the platform.'],
    de: ['Alle folgen dir!', 'Jetzt führ sie auf die Plattform.'],
  },
  oneMore: {
    en: ['Wait! Someone is still down there.', 'Bring everyone along!'],
    de: ['Moment! Da unten ist noch jemand.', 'Nimm alle mit!'],
  },
  aboard: {
    en: (n) => ['Welcome aboard, everyone!', `${n} animals rescued. Marvellous!`],
    de: (n) => ['Willkommen an Bord, alle zusammen!', `${n} Tiere gerettet. Wunderbar!`],
  },
  name_dodo: { en: 'Dodo', de: 'Dodo' },
  name_tortoise: { en: 'Giant tortoise', de: 'Riesenschildkröte' },
  name_skink: { en: 'Giant skink', de: 'Riesenskink' },
  actRecord: { en: 'Record call', de: 'Ruf aufnehmen' },
  actPlay: { en: 'Play call', de: 'Ruf abspielen' },
  actFood: { en: 'Put down fruit', de: 'Futter hinlegen' },
  tool_food: { en: 'Food bag', de: 'Futterbeutel' },
  tool_cloth: { en: 'Lure cloth', de: 'Locktuch' },
  tool_lantern: { en: 'Dream lantern', de: 'Traumlicht' },
  tool_soles: { en: 'Quiet soles', de: 'Leise-Sohlen' },
  tool_scanner: { en: 'Track scanner', de: 'Spurenscanner' },
  doneTitle: { en: 'Clearing complete', de: 'Lichtung geschafft' },
  // „3 dodos and 2 giant tortoises rescued“ aus den Anzahlen je Art
  doneLine: {
    en: (c) => `${list(c, { dodo: ['dodo', 'dodos'], tortoise: ['giant tortoise', 'giant tortoises'], skink: ['giant skink', 'giant skinks'] }, 'and')} rescued`,
    de: (c) => `${list(c, { dodo: ['Dodo', 'Dodos'], tortoise: ['Riesenschildkröte', 'Riesenschildkröten'], skink: ['Riesenskink', 'Riesenskinke'] }, 'und')} gerettet`,
  },
  again: { en: 'Play again', de: 'Nochmal spielen' },
};
function list(counts, names, and) {
  const parts = Object.entries(counts).map(([sp, n]) => `${n} ${names[sp][n === 1 ? 0 : 1]}`);
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} ${and} ${parts[parts.length - 1]}` : parts[0];
}
// Gibt es eine eigene Touch-Fassung (Schlüssel + "Touch"), wird sie auf Touch-Geräten genommen.
// Texte mit Werten (z. B. Anzahlen) sind Funktionen: t('aboard', 5)
export const t = (key, ...args) => {
  const v = (touch() && T[key + 'Touch'] ? T[key + 'Touch'] : T[key])[LANG];
  return typeof v === 'function' ? v(...args) : v;
};
