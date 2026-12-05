// Texte: Englisch zuerst, Deutsch als Übersetzung. Sprache nach Browser, ?lang=de|en erzwingt eine.
const q = new URLSearchParams(location.search).get('lang');
export const LANG = q === 'de' || q === 'en' ? q : (navigator.language || 'en').toLowerCase().startsWith('de') ? 'de' : 'en';
// Touch-Geräte bekommen andere Bedienhinweise (antippen statt Tasten)
const touch = () => document.body.classList.contains('touch') || matchMedia('(pointer: coarse)').matches;

const T = {
  intro: {
    en: ['Ivy! Two dodos, right next to you!', 'Go to one and tap it (or press E) to record its call.'],
    de: ['Ivy! Zwei Dodos, gleich neben dir!', 'Geh zu einem und tipp ihn an (oder drück E), um seinen Ruf aufzunehmen.'],
  },
  introBig: {
    en: ['Welcome to Mauritius, Ivy!', 'Three dodos and two giant tortoises live here. Find them all!'],
    de: ['Willkommen auf Mauritius, Ivy!', 'Hier leben drei Dodos und zwei Riesenschildkröten. Finde sie alle!'],
  },
  introGrassland: {
    en: ['Rodrigues, Ivy! Tall grass as far as the eye can see.', 'Dodos, tortoises, flying foxes and two red rails live here. Watch the grass!'],
    de: ['Rodrigues, Ivy! Hohes Gras, so weit das Auge reicht.', 'Hier leben Dodos, Schildkröten, Flughunde und zwei Rotrallen. Achte aufs Gras!'],
  },
  introVolcano: {
    en: ['Réunion, Ivy! A real volcano!', 'Giant tortoises, giant skinks and parrots live here. Keep away from the lava!'],
    de: ['Réunion, Ivy! Ein echter Vulkan!', 'Hier leben Riesenschildkröten, Riesenskinke und Papageien. Halt Abstand von der Lava!'],
  },
  introForest: {
    en: ['An ebony forest, Ivy. Dark and quiet.', 'Dodos, tortoises, two giant lemurs and a flock of parrots live here. Look up into the trees!'],
    de: ['Ein Ebenholzwald, Ivy. Dunkel und still.', 'Hier leben Dodos, Schildkröten, zwei Riesenlemuren und ein Papageienschwarm. Schau hoch in die Bäume!'],
  },
  introRiver: {
    en: ['A river, Ivy! It splits the island in two.', 'Cross on the fallen trunks or the flat rocks. Dodos, rails in the reeds, a pygmy hippo, a lemur and parrots live here.'],
    de: ['Ein Fluss, Ivy! Er teilt die Insel in zwei Hälften.', 'Hinüber kommst du über umgestürzte Stämme oder flache Felsen. Hier leben Dodos, Rallen im Schilf, ein Zwergflusspferd, ein Lemur und Papageien.'],
  },
  noisyLeaves: {
    en: ['Crunch! Dry leaves.', 'Animals hear you from far away on them. Go around, or use your quiet soles.'],
    de: ['Knack! Trockenes Laub.', 'Darauf hören dich die Tiere von Weitem. Geh außen herum oder nimm die Leise-Sohlen.'],
  },
  noisyGround: {
    en: ['Shh! The scree crunches.', 'Animals hear you from far away on it. Go around, or use your quiet soles.'],
    de: ['Psst! Das Geröll knirscht.', 'Darauf hören dich die Tiere von Weitem. Geh außen herum oder nimm die Leise-Sohlen.'],
  },
  batIntro: {
    en: ['Two flying foxes are asleep up in that palm.', 'Fruit wakes them. But while one envies the other, neither sits still.'],
    de: ['Da oben in der Palme schlafen zwei Flughunde.', 'Früchte wecken sie. Aber solange einer dem anderen das Futter neidet, hält keiner still.'],
  },
  batQuarrel: {
    en: ['Food envy! Now both are gone.', 'When the second one takes off, throw it its own fruit. Then you can catch them.'],
    de: ['Futterneid! Jetzt sind beide weg.', 'Wenn der zweite losfliegt, wirf ihm eine eigene Frucht hin. Dann kannst du sie fangen.'],
  },
  firstFlyingfox: {
    en: ['A small flying fox! Wonderful!', 'The other one flew off to find a new palm.'],
    de: ['Ein Kleiner Flughund! Wunderbar!', 'Der andere ist davongeflogen, zu einer neuen Palme.'],
  },
  firstFlyingfoxMore: {
    en: ['A small flying fox! Wonderful!', 'The other one flew off. Its call is recorded now.'],
    de: ['Ein Kleiner Flughund! Wunderbar!', 'Der andere ist davongeflogen. Sein Ruf ist jetzt gespeichert.'],
  },
  dodoAte: {
    en: ['Hey, the dodo ate it!', 'Dodos gobble up any fruit nearby. Better bring them along first.'],
    de: ['He, der Dodo hat es gefressen!', 'Dodos fressen jedes Futter in der Nähe. Hol sie besser zuerst.'],
  },
  monkeyStole: {
    en: ['Those cheeky monkeys!', 'Distract them with fruit, or wait until they move on. Then feed her and step back.'],
    de: ['Diese frechen Affen!', 'Lenk sie mit Futter ab oder warte, bis sie weiterziehen. Dann füttern und zurückgehen.'],
  },
  rain: {
    en: ['Rain! The animals hear much less now.', 'Noise only carries half as far. Many animals behave a little differently.'],
    de: ['Regen! Jetzt hören die Tiere viel weniger.', 'Krach reicht nur halb so weit. Viele Tiere verhalten sich etwas anders.'],
  },
  fog: {
    en: ['Fog, Ivy! You can hardly see a thing.', 'But the animals can\'t see you either. Listen for their calls.'],
    de: ['Nebel, Ivy! Man sieht kaum etwas.', 'Aber die Tiere sehen dich auch schlecht. Hör auf ihre Rufe.'],
  },
  sunOut: {
    en: ['The sun is out! Watch the warm rocks.', 'Skinks love to bask. Once they doze off, you can walk up.'],
    de: ['Die Sonne kommt raus! Achte auf die warmen Felsen.', 'Skinke sonnen sich gern. Wenn sie dösen, kannst du hin.'],
  },
  skinkFled: {
    en: ['Oops, too quick! Skinks are shy while they warm up.', 'Wait until it dozes, or take your quiet soles (Q) and step softly (E).'],
    de: ['Hoppla, zu schnell! Skinke sind scheu, solange sie sich aufwärmen.', 'Warte, bis er döst, oder nimm die Leise-Sohlen (Q) und tritt leise auf (E).'],
  },
  skinkFledTouch: {
    en: ['Oops, too quick! Skinks are shy while they warm up.', 'Wait until it dozes, or take your quiet soles and step softly.'],
    de: ['Hoppla, zu schnell! Skinke sind scheu, solange sie sich aufwärmen.', 'Warte, bis er döst, oder nimm die Leise-Sohlen und tritt leise auf.'],
  },
  railFled: {
    en: ['A red rail! Quick little thing.', 'It dashes from tuft to tuft. Chase it until it runs out of breath, or block its way.'],
    de: ['Eine Rotralle! Flinkes kleines Ding.', 'Sie flitzt von Grasfleck zu Grasfleck. Jag sie, bis sie außer Puste ist, oder versperr ihr den Weg.'],
  },
  batsMoved: {
    en: ['That racket woke the flying foxes!', 'They moved to another palm. Watch where they land.'],
    de: ['Der Krach hat die Flughunde geweckt!', 'Sie sind in eine andere Palme gezogen. Schau, wo sie landen.'],
  },
  railTired: {
    en: ['It\'s out of breath!', 'Now\'s your chance. Quick!'],
    de: ['Sie ist außer Puste!', 'Das ist deine Chance. Schnell!'],
  },
  railCornered: {
    en: ['Nowhere left to run!', 'Your animals are blocking its way. Now!'],
    de: ['Kein Fluchtweg mehr!', 'Deine Tiere versperren ihr den Weg. Jetzt!'],
  },
  railTrapped: {
    en: ['Nowhere left to run!', 'No hiding spot within reach. Now!'],
    de: ['Kein Fluchtweg mehr!', 'Kein Versteck in Reichweite. Jetzt!'],
  },
  parrotIntro: {
    en: ['Broad-billed parrots! Up in that tree.', 'Parrots love to copy calls. Play them a recorded call from another animal!'],
    de: ['Breitschnabelpapageien! Oben in dem Baum.', 'Papageien machen gern Rufe nach. Spiel ihnen einen gespeicherten Ruf einer anderen Art vor!'],
  },
  parrotIntroNoCall: {
    en: ['Broad-billed parrots! Up in that tree.', "They copy calls. You don't have one yet, so stand still under the tree. They're curious."],
    de: ['Breitschnabelpapageien! Oben in dem Baum.', 'Sie machen Rufe nach. Noch hast du keinen, also bleib still unter dem Baum stehen. Sie sind neugierig.'],
  },
  parrotDown: {
    en: ['One came down! Hear it copying?', 'Now it will let you record its call.'],
    de: ['Einer kommt herunter! Hörst du, wie er nachplappert?', 'Jetzt kannst du seinen Ruf aufnehmen.'],
  },
  parrotAlarm: {
    en: ['The parrots are raising the alarm!', 'All the shy animals around here are on guard now.'],
    de: ['Die Papageien schlagen Alarm!', 'Alle scheuen Tiere ringsum sind jetzt wachsam.'],
  },
  parrotLure: {
    en: ['Your parrot is copying a call!', 'Animals of that kind nearby come to see. Stand still, and it calls again after a while.'],
    de: ['Dein Papagei plappert einen Ruf nach!', 'Tiere dieser Art in der Nähe kommen schauen. Bleib stehen, dann ruft er nach einer Weile wieder.'],
  },
  firstParrot: {
    en: ['Got it! A broad-billed parrot!', 'Stand still with it, and it copies the call of the last animal you rescued. That lures others of that kind.'],
    de: ['Geschafft! Ein Breitschnabelpapagei!', 'Bleib mit ihm stehen, dann plappert er den Ruf des zuletzt geretteten Tiers. Das lockt andere dieser Art an.'],
  },
  firstParrotMore: {
    en: ['Got it! A broad-billed parrot!', 'The others flew to another tree. Its call is recorded: next time, just walk up when one sits low.'],
    de: ['Geschafft! Ein Breitschnabelpapagei!', 'Die anderen sind in einen anderen Baum geflogen. Sein Ruf ist gespeichert: Beim nächsten lauf einfach hin, wenn einer unten sitzt.'],
  },
  lemurIntro: {
    en: ['A giant lemur! Way up in that ebony tree.', "Up there, it's out of reach."],
    de: ['Ein Riesenlemur! Ganz oben in dem Ebenholzbaum.', 'Da oben kommst du nicht an ihn heran.'],
  },
  lemurDown: {
    en: ['The noise scared it down!', 'Down there it listens to every step. Sneak up with your quiet soles before it climbs back.'],
    de: ['Der Krach hat ihn heruntergescheucht!', 'Unten hört er jeden Schritt. Schleich dich mit den Leise-Sohlen an, bevor er wieder hinaufklettert.'],
  },
  lemurFled: {
    en: ['Too loud! Back up the tree.', "Take your quiet soles (Q) and step softly (E) once it's down."],
    de: ['Zu laut! Wieder oben im Baum.', 'Nimm die Leise-Sohlen (Q) und tritt leise auf (E), wenn er unten ist.'],
  },
  lemurBlocked: {
    en: ['A monkey is sitting in its spot!', "The lemur won't come down while it's there. Lure the monkey away with fruit, or wait until it leaves."],
    de: ['Da sitzt ein Affe auf seinem Platz!', 'Solange er dort ist, kommt der Lemur nicht herunter. Lock den Affen mit Futter weg oder warte, bis er geht.'],
  },
  firstLemur: {
    en: ['Got it! A giant lemur!', 'Lemurs this big lived on Madagascar a thousand years ago.'],
    de: ['Geschafft! Ein Riesenlemur!', 'So große Lemuren lebten vor tausend Jahren auf Madagaskar.'],
  },
  firstLemurMore: {
    en: ['Got it! A giant lemur!', 'Its call is recorded. Next time, just walk up while it sits low.'],
    de: ['Geschafft! Ein Riesenlemur!', 'Sein Ruf ist gespeichert. Beim nächsten lauf einfach hin, wenn er unten sitzt.'],
  },
  hippoIntro: {
    en: ['A pygmy hippo! Water, meadow, water: it always walks the same round.', "It hardly sees a thing, only movement. Stand still in its way and wait."],
    de: ['Ein Zwergflusspferd! Wasser, Weide, Wasser: Es läuft immer dieselbe Runde.', 'Es sieht kaum etwas, nur Bewegung. Stell dich still in seinen Weg und warte.'],
  },
  hippoSniff: {
    en: ['It bumped into you and is sniffing!', "Don't move. Now you can record it."],
    de: ['Es ist gegen dich gestoßen und schnuppert!', 'Nicht bewegen. Jetzt kannst du es aufnehmen.'],
  },
  hippoFled: {
    en: ['It saw you move! Splash, back into the water.', 'Stand still before it gets close. It comes out again soon.'],
    de: ['Es hat dich gesehen! Platsch, zurück ins Wasser.', 'Bleib stehen, bevor es nah ist. Es kommt bald wieder heraus.'],
  },
  railConfused: {
    en: ['The rail stopped at the trampled path!', "It doesn't dare to cross. Quick, now!"],
    de: ['Die Ralle ist an der Schneise stehen geblieben!', 'Sie traut sich nicht hinüber. Schnell, jetzt!'],
  },
  firstHippo: {
    en: ['Got it! A pygmy hippo!', 'Dwarf hippos lived on Madagascar until about a thousand years ago.'],
    de: ['Geschafft! Ein Zwergflusspferd!', 'Zwergflusspferde lebten bis vor etwa tausend Jahren auf Madagaskar.'],
  },
  firstHippoMore: {
    en: ['Got it! A pygmy hippo!', 'Its call is recorded. Next time, just stand in its way.'],
    de: ['Geschafft! Ein Zwergflusspferd!', 'Sein Ruf ist gespeichert. Beim nächsten stell dich einfach in seinen Weg.'],
  },
  firstRail: {
    en: ['Got it! A red rail!', 'Hardly anyone ever saw one. Sailors said they were impossible to catch.'],
    de: ['Geschafft! Eine Rotralle!', 'Kaum jemand hat je eine gesehen. Seefahrer sagten, man könne sie nicht fangen.'],
  },
  firstRailMore: {
    en: ['Got it! A red rail!', 'Its call is recorded. Next time, just walk up once it\'s tired.'],
    de: ['Geschafft! Eine Rotralle!', 'Ihr Ruf ist gespeichert. Beim nächsten lauf einfach hin, wenn sie müde ist.'],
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
    en: ['Splendid, Ivy! You rescued a dodo!', 'Dodos are the friendliest birds that ever waddled.'],
    de: ['Großartig, Ivy! Du hast einen Dodo gerettet!', 'Dodos sind die freundlichsten Vögel, die je gewatschelt sind.'],
  },
  // seltene und epische Varianten (Name kommt aus der Variante, z. B. „weißer Dodo“)
  // n: Name mit Artikel („ein weißer Dodo“, „eine uralte Riesin“), aus der Variante
  rareCaught: {
    en: (n) => [`Wait… ${n}? That's a rare one, Ivy!`],
    de: (n) => [`Moment… ${n}? Das ist eine Seltenheit, Ivy!`],
  },
  epicCaught: {
    en: (n) => [`${n[0].toUpperCase() + n.slice(1)}!! I've only ever read about those!`, 'Ivy, that is an incredibly rare find!'],
    de: (n) => [`${n[0].toUpperCase() + n.slice(1)}!! Davon habe ich bisher nur gelesen!`, 'Ivy, das ist ein unglaublich seltener Fund!'],
  },
  firstDodoMore: {
    en: ['Splendid, Ivy! You rescued a dodo!', 'Its call is recorded now. For the next dodo, just walk right up to it!'],
    de: ['Großartig, Ivy! Du hast einen Dodo gerettet!', 'Sein Ruf ist jetzt gespeichert. Zum nächsten Dodo läufst du einfach hin!'],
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
  name_flyingfox: { en: 'Small flying fox', de: 'Kleiner Flughund' },
  name_rail: { en: 'Red rail', de: 'Rotralle' },
  name_lemur: { en: 'Giant lemur', de: 'Riesenlemur' },
  name_hippo: { en: 'Pygmy hippo', de: 'Zwergflusspferd' },
  name_parrot: { en: 'Broad-billed parrot', de: 'Breitschnabelpapagei' },
  actRecord: { en: 'Record call', de: 'Ruf aufnehmen' },
  actPlay: { en: 'Play call', de: 'Ruf abspielen' },
  actPlayFor: { en: 'Play a call', de: 'Ruf vorspielen' },
  actNeedCall: { en: 'First record another animal', de: 'Erst anderes Tier aufnehmen' },
  actFood: { en: 'Put down fruit', de: 'Futter hinlegen' },
  actQuiet: { en: 'Step softly', de: 'Leise auftreten' },
  actQuietOn: { en: 'Sneaking…', de: 'Schleichen…' },
  actQuietWait: { en: 'Soles recharging', de: 'Sohlen laden' },
  tool_food: { en: 'Food bag', de: 'Futterbeutel' },
  tool_cloth: { en: 'Lure cloth', de: 'Locktuch' },
  tool_lantern: { en: 'Dream lantern', de: 'Traumlicht' },
  tool_soles: { en: 'Quiet soles', de: 'Leise-Sohlen' },
  tool_scanner: { en: 'Track scanner', de: 'Spurenscanner' },
  doneTitle: { en: 'Clearing complete', de: 'Lichtung geschafft' },
  // „3 dodos and 2 giant tortoises rescued“ aus den Anzahlen je Art
  doneLine: {
    en: (c) => `${list(c, PLURAL.en, 'and')} rescued`,
    de: (c) => `${list(c, PLURAL.de, 'und')} gerettet`,
  },
  again: { en: 'Play again', de: 'Nochmal spielen' },
  // Supply Drop (src/supply.js)
  dropIncoming: {
    en: ['Supply drop incoming!', 'I’m sending you something useful. Follow the smoke!'],
    de: ['Achtung, Versorgungskapsel!', 'Ich schicke dir etwas Nützliches. Folge dem Rauch!'],
  },
  dropTitle: { en: 'Supply drop', de: 'Versorgungskapsel' },
  dropPick: { en: 'Pick one. It lasts the whole expedition.', de: 'Nimm eins. Es hält die ganze Expedition.' },
  dropPickTouch: { en: 'Tap one. It lasts the whole expedition.', de: 'Tipp eins an. Es hält die ganze Expedition.' },
  reroll: { en: 'Reroll', de: 'Neu würfeln' },
  levelUp: { en: 'Level II', de: 'Stufe II' },
  // ---------- Durchlauf (src/expedition.js, src/ui/routePanel.js) ----------
  routeTitle: { en: (i) => `Clearing ${i}`, de: (i) => `Lichtung ${i}` },
  energyName: { en: 'Time energy', de: 'Zeitenergie' },
  recordLine: { en: (r) => `Record: clearing ${r}`, de: (r) => `Rekord: Lichtung ${r}` },
  tankJump: { en: (c) => `next jump ${c}`, de: (c) => `nächster Sprung ${c}` },
  spark_gentle: { en: 'gentle', de: 'sanft' },
  spark_complete: { en: 'all rescued', de: 'alle gerettet' },
  spark_rare: { en: 'rare', de: 'selten' },
  spark_epic: { en: 'epic', de: 'episch' },
  spark_amber: { en: 'amber', de: 'Bernstein' },
  spark_amberBig: { en: 'big amber', de: 'großer Bernstein' },
  spark_amberInsect: { en: 'amber with insect!', de: 'Bernstein mit Insekt!' },
  actDig: { en: 'Dig', de: 'Graben' },
  findIntro: { en: ['Something glints in that mound!', 'Dig it up with E.'], de: ['In dem Erdhügel glitzert etwas!', 'Grab es mit E aus.'] },
  findIntroTouch: { en: ['Something glints in that mound!', 'Walk over and dig it up.'], de: ['In dem Erdhügel glitzert etwas!', 'Geh hin und grab es aus.'] },
  findAmber: { en: ['Amber! That is stored time.', 'Straight into the tank with it!'], de: ['Bernstein! Darin steckt gespeicherte Zeit.', 'Ab damit in den Tank!'] },
  findInsect: { en: ['Amber with an insect inside!', 'That is a lot of time, Ivy!'], de: ['Bernstein mit einem Insekt darin!', 'Da steckt viel Zeit drin, Ivy!'] },
  sparkFirst: {
    en: ['A gentle catch! It never got scared.', 'That gives us time energy. More energy, more jumps!'],
    de: ['Sanft gefangen! Es hat sich kein bisschen erschreckt.', 'Das gibt Zeitenergie. Mehr Energie, mehr Sprünge!'],
  },
  routePick: { en: 'Pick a clearing. The other one is lost.', de: 'Wähl eine Lichtung. Die andere geht verloren.' },
  routePickTouch: { en: 'Tap a clearing. The other one is lost.', de: 'Tipp eine Lichtung an. Die andere geht verloren.' },
  routeSaved: { en: 'Rescued', de: 'Gerettet' },
  map_mauritius: { en: 'Beach & Lagoon', de: 'Traumstrand' },
  map_forest: { en: 'Ebony Forest', de: 'Ebenholzwald' },
  map_volcano: { en: 'Volcano', de: 'Vulkan' },
  map_grassland: { en: 'Tall Grass', de: 'Hochgras' },
  map_river: { en: 'River & Mangrove', de: 'Fluss & Mangrove' },
  weather_sun: { en: 'Sunny', de: 'Sonne' },
  weather_changeable: { en: 'Sun & clouds', de: 'Wechselhaft' },
  weather_rain: { en: 'Rain', de: 'Regen' },
  weather_fog: { en: 'Fog', de: 'Nebel' },
  rewardAnimals: { en: 'Guaranteed', de: 'Garantiert' },
  rewardRare: { en: 'Rare animal', de: 'Seltenes Tier' },
  rewardEpic: { en: 'Epic animal', de: 'Episches Tier' },
  rewardDrop: { en: 'Supply drop', de: 'Versorgungskapsel' },
  rewardDropText: { en: 'Pick 1 of 3 boni', de: '1 aus 3 Boni' },
  count: { en: (sp, n) => `${n} ${PLURAL.en[sp][n === 1 ? 0 : 1]}`, de: (sp, n) => `${n} ${PLURAL.de[sp][n === 1 ? 0 : 1]}` },
  // Begrüßung im Durchlauf: erste Zeile der Karte, dann die Tiere dieser Lichtung
  introRun: {
    en: (first, c) => [first, `${list(c, PLURAL.en, 'and')} live here. Find them all!`],
    de: (first, c) => [first, `Hier leben ${list(c, PLURAL.de, 'und')}. Finde sie alle!`],
  },
  introRunRare: {
    en: (tier) => (tier === 'epic' ? 'And my scanner shows something VERY rare!' : 'And my scanner shows something rare!'),
    de: (tier) => (tier === 'epic' ? 'Und mein Scanner zeigt etwas SEHR Seltenes!' : 'Und mein Scanner zeigt etwas Seltenes!'),
  },
  leaveTitle: { en: 'Head back up?', de: 'Wirklich zurückkehren?' },
  leaveText: { en: 'You haven’t caught all the animals yet.', de: 'Du hast noch nicht alle Tiere gefangen.' },
  leaveYes: { en: 'Go up', de: 'Hochfahren' },
  leaveNo: { en: 'Keep looking', de: 'Weiter suchen' },
  nextClearing: { en: 'Next clearing', de: 'Nächste Lichtung' },
  runDoneTitle: { en: 'The tank is empty', de: 'Der Tank ist leer' },
  runDoneLine: { en: (d, n) => `You reached clearing ${d} and rescued ${n} animals.`, de: (d, n) => `Du bist bis Lichtung ${d} gekommen und hast ${n} Tiere gerettet.` },
  newRecord: { en: 'New record!', de: 'Neuer Rekord!' },
  // ---------- Zuflucht und Crew (src/ui/refugePanel.js, src/collection.js) ----------
  toRefuge: { en: 'To the refuge', de: 'Zur Zuflucht' },
  refugeTitle: { en: 'Refuge', de: 'Zuflucht' },
  refugeLine: { en: 'Prof. EZ studies your animals. Their boni count on the next expedition.', de: 'Prof. EZ erforscht deine Tiere. Ihre Boni gelten auf der nächsten Expedition.' },
  researchPoints: { en: 'Research points', de: 'Forschungspunkte' },
  crewEmpty: { en: 'Tap an animal', de: 'Tipp ein Tier an' },
  depart: { en: 'Set off', de: 'Aufbrechen' },
  tierRare: { en: 'rare', de: 'selten' },
  tierEpic: { en: 'epic', de: 'episch' },
  sbLater: { en: 'Species bonus coming later', de: 'Arten-Bonus kommt später' },
  sb_tortoise: { en: 'Long-life core:', de: 'Langlebiger Zeitkern:' },
  sbText_tortoise: { en: (v) => `tank +${v}`, de: (v) => `Tank +${v}` },
  sb_skink: { en: 'Sun store:', de: 'Sonnenspeicher:' },
  sbText_skink: { en: (v) => `sunny clearing +${v}`, de: (v) => `Lichtung mit Sonne +${v}` },
  sb_dodo: { en: 'Keen beak:', de: 'Spürsinn:' },
  sbText_dodo: { en: (v) => `+${v.n} mound${v.n > 1 ? 's' : ''}${v.big ? ', more big amber' : ''}`, de: (v) => `+${v.n} Erdhügel${v.big ? ', öfter großer Bernstein' : ''}` },
  sb_rail: { en: 'Scout:', de: 'Späherin:' },
  sbText_rail: { en: (v) => (v.cards ? 'always 3 cards' : `+${v.dice} reroll${v.dice > 1 ? 's' : ''}`), de: (v) => (v.cards ? 'immer 3 Karten' : `+${v.dice} Würfel`) },
  sb_parrot: { en: 'Rarity seeker:', de: 'Seltenheitsfänger:' },
  sbText_parrot: { en: (v) => `+${Math.round(v * 100)} % rare animals`, de: (v) => `+${Math.round(v * 100)} % seltene Tiere` },
  tr_amberNose: { en: 'Amber nose', de: 'Bernsteinnase' },
  trText_amberNose: { en: (v) => `amber +${v}`, de: (v) => `Bernstein +${v}` },
  tr_insectLuck: { en: 'Lucky find', de: 'Glückspilz' },
  trText_insectLuck: { en: (v) => `insect amber ×${v}`, de: (v) => `Insekt im Bernstein ×${v}` },
  tr_gentle: { en: 'Gentle', de: 'Sanftmut' },
  trText_gentle: { en: (v) => (v === 1 ? 'every gentle catch +1' : 'every 2nd gentle catch +1'), de: (v) => (v === 1 ? 'jeder sanfte Fang +1' : 'jeder 2. sanfte Fang +1') },
  tr_thorough: { en: 'Thorough', de: 'Gründlich' },
  trText_thorough: { en: (v) => `all rescued +${v}`, de: (v) => `alle gerettet +${v}` },
  tr_radiant: { en: 'Radiant', de: 'Strahlend' },
  trText_radiant: { en: (v) => `rare +${v.rare}, epic +${v.epic}`, de: (v) => `selten +${v.rare}, episch +${v.epic}` },
  tr_weatherproof: { en: 'Weatherproof', de: 'Wetterfest' },
  trText_weatherproof: { en: (v) => `rain or fog +${v}`, de: (v) => `Regen oder Nebel +${v}` },
  sumTank: { en: (n) => `Tank ${n}`, de: (n) => `Tank ${n}` },
  sumSun: { en: (n) => `Sunny clearing: +${n}`, de: (n) => `Lichtung mit Sonne: +${n}` },
  sumWeather: { en: (n) => `Rain or fog: +${n}`, de: (n) => `Regen oder Nebel: +${n}` },
  sumMounds: { en: (n) => `+${n} mound${n > 1 ? 's' : ''} per clearing`, de: (n) => `+${n} Erdhügel je Lichtung` },
  sumBigAmber: { en: 'More big amber', de: 'Öfter großer Bernstein' },
  sumDice: { en: (n) => `+${n} reroll${n > 1 ? 's' : ''}`, de: (n) => `+${n} Würfel` },
  sumCards: { en: (n) => `${n} cards to pick from`, de: (n) => `${n} Karten zur Wahl` },
  sumLuck: { en: (n) => `+${n} % rare animals`, de: (n) => `+${n} % seltene Tiere` },
  sumAmber: { en: (n) => `Amber +${n}`, de: (n) => `Bernstein +${n}` },
  sumInsect: { en: (n) => `Insect amber ×${n}`, de: (n) => `Insekt im Bernstein ×${n}` },
  sumGentle: { en: (k) => (k === 1 ? 'Every gentle catch +1' : 'Every 2nd gentle catch +1'), de: (k) => (k === 1 ? 'Jeder sanfte Fang +1' : 'Jeder 2. sanfte Fang +1') },
  sumComplete: { en: (n) => `All rescued +${n}`, de: (n) => `Alle gerettet +${n}` },
  sumRadiant: { en: (r, e) => `Rare +${r}, epic +${e}`, de: (r, e) => `Selten +${r}, episch +${e}` },
  spark_sun: { en: 'sun store', de: 'Sonnenspeicher' },
  spark_weather: { en: 'weatherproof', de: 'wetterfest' },
  newRun: { en: 'New expedition', de: 'Neue Expedition' },
  bonus_swift: { en: 'Swift Shoes', de: 'Flinke Schuhe' },
  bonus_echo: { en: 'Echo', de: 'Echo' },
  bonus_food: { en: 'Food Bag Boost', de: 'Futterbeutel-Boost' },
  bonus_soles: { en: 'Quiet Soles Boost', de: 'Leise-Sohlen-Boost' },
  bonus_robo: { en: 'Parrot Boost', de: 'Papagei-Boost' },
  bonus_calm: { en: 'Calm Pulse', de: 'Ruhepuls' },
  bonusText_swift: {
    en: (v, lv) => (lv > 1 ? 'You walk even faster.' : 'You walk faster.'),
    de: (v, lv) => (lv > 1 ? 'Du läufst noch schneller.' : 'Du läufst schneller.'),
  },
  bonusText_echo: {
    en: (n) => (n > 1 ? 'Each rescue lures 2 more of its kind nearby.' : 'Each rescue lures 1 more of its kind nearby.'),
    de: (n) => (n > 1 ? 'Jede Rettung lockt 2 weitere ihrer Art in der Nähe an.' : 'Jede Rettung lockt 1 weiteres ihrer Art in der Nähe an.'),
  },
  bonusText_food: {
    en: (v) => `Fruit smells further. Up to ${v.fruit} at once.`,
    de: (v) => `Früchte duften weiter. Bis zu ${v.fruit} gleichzeitig.`,
  },
  bonusText_soles: {
    en: (v) => `Sneak for ${v.on} s, ready again after ${v.cd} s.`,
    de: (v) => `${v.on} s leise, nach ${v.cd} s wieder bereit.`,
  },
  bonusText_robo: {
    en: (v) => `Arrows for ${v.round} s, recharged in ${v.charge} s.`,
    de: (v) => `Pfeile ${v.round} s lang, nach ${v.charge} s wieder geladen.`,
  },
  bonusText_calm: {
    en: (v, lv) => (lv > 1 ? 'Startled animals calm down much faster.' : 'Startled animals calm down faster.'),
    de: (v, lv) => (lv > 1 ? 'Erschreckte Tiere beruhigen sich viel schneller.' : 'Erschreckte Tiere beruhigen sich schneller.'),
  },
};
const PLURAL = {
  en: { dodo: ['dodo', 'dodos'], tortoise: ['giant tortoise', 'giant tortoises'], skink: ['giant skink', 'giant skinks'],
    flyingfox: ['flying fox', 'flying foxes'], rail: ['red rail', 'red rails'], lemur: ['giant lemur', 'giant lemurs'], hippo: ['pygmy hippo', 'pygmy hippos'],
    parrot: ['broad-billed parrot', 'broad-billed parrots'] },
  de: { dodo: ['Dodo', 'Dodos'], tortoise: ['Riesenschildkröte', 'Riesenschildkröten'], skink: ['Riesenskink', 'Riesenskinke'],
    flyingfox: ['Flughund', 'Flughunde'], rail: ['Rotralle', 'Rotrallen'], lemur: ['Riesenlemur', 'Riesenlemuren'], hippo: ['Zwergflusspferd', 'Zwergflusspferde'],
    parrot: ['Breitschnabelpapagei', 'Breitschnabelpapageien'] },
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
