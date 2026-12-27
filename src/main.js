import Phaser from 'phaser';
import { ClearingScene } from './scenes/ClearingScene.js';
import { RefugeScene } from './scenes/RefugeScene.js';
import { ArkScene } from './scenes/ArkScene.js';
import { JumpScene } from './scenes/JumpScene.js';
import { TransitScene } from './scenes/TransitScene.js';
import { ValleyScene } from './scenes/ValleyScene.js';
import { viewZoom } from './view.js';
import { TEST_MAP, pickIsle } from './maps.js';
import { startRun, exp, rollCards, startClearing } from './expedition.js';
import { coll, addAnimals, INVENTIONS, seat, built, BIOMES } from './collection.js';
import { loadSoundList, initUiSounds } from './sound.js';
import { openBiomes } from './ui/biomePanel.js';
import { setupTouch } from './ui/touch.js';
import { installLoader, loadPackList, fetchJson, LOADER } from './artPack.js';
import { setupBook } from './ui/book.js';
import { setupGameMenu } from './ui/gameMenu.js';
import { setupFps } from './ui/fps.js';
import { openMainMenu, wantsMenu } from './ui/mainMenu.js';
import { startLogoPet, startBarPet } from './ui/logoPet.js';

startLogoPet(document.getElementById('loading'));   // Tier auf dem Logo, solange geladen wird
startBarPet(document.getElementById('loading'));    // dasselbe Tier läuft auf dem Ladebalken mit

// Die SVG-Bögen werden in der Auflösung RES gerastert, Figuren dann mit 1/RES skaliert,
// damit sie bei der Kamera-Vergrößerung scharf bleiben.

async function start() {
  installLoader();   // Bilder in Paketen, hängende Dateien neu versuchen (src/artPack.js)
  const packList = loadPackList();
  const art = await fetchJson('art/art.json');
  await packList;
  await loadSoundList();
  initUiSounds();
  // Tablet und Handy (Finger-Bedienung): höchstens 1,5, sonst ruckelt es (bei 2,5 auf Andres Tablet, 8. Dezember 2026);
  // ?res=… legt die Auflösung zum Testen fest
  const resQ = Number(new URLSearchParams(location.search).get('res'));
  const autoRes = Math.min(matchMedia('(pointer: coarse)').matches ? 1.5 : 3, Math.max(1, Math.ceil(viewZoom() * 2) / 2));
  const RES = resQ >= 0.5 && resQ <= 3 ? resQ : autoRes;
  // Sicherheitsnetz: ein Fehler im update einer Szene hielt sonst die ganze Spielschleife an (Bild steht, Ton läuft weiter).
  // Jetzt wird er einmal gemeldet und das Spiel läuft weiter.
  const seen = new Set(), step = Phaser.Scenes.Systems.prototype.step;
  Phaser.Scenes.Systems.prototype.step = function (time, delta) {
    try { step.call(this, time, delta); } catch (e) {
      const k = `${this.settings.key}: ${e && e.message}`;
      if (!seen.has(k)) { seen.add(k); console.error('[update]', k, e); }
    }
  };
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#3A968F',
    scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
    render: { antialias: true },
    loader: LOADER,
    scene: [],
  });
  game.registry.set('art', art);
  game.registry.set('RES', RES);
  window.__game = game;
  setupTouch(game);
  setupGameMenu();   // Spielmenü: Knopf unten links und Taste P (Weiterspielen, Speichern, Hauptmenü)
  setupBook();   // Tierbuch: Knopf unten links und Taste I, überall (plan.md 7b)
  if (new URLSearchParams(location.search).has('fps')) setupFps(game, RES);
  // ?map=… spielt eine einzelne Testkarte; sonst beginnt ein Durchlauf mit der Wahl der ersten Lichtung
  // Testkarte: die übrigen Szenen trotzdem anmelden (nach dem Endling geht es von dort direkt in die Zuflucht)
  if (TEST_MAP) {
    game.scene.add('clearing', ClearingScene, true);
    for (const [k, S] of [['refuge', RefugeScene], ['ark', ArkScene], ['jump', JumpScene], ['transit', TransitScene], ['valley', ValleyScene]]) game.scene.add(k, S, false);
    game.registry.set('depart', () => { game.scene.stop('refuge'); startRun(); game.scene.start('transit', { mode: 'undock', next: ['jump', { dir: 'out' }] }); });
  } else {
    document.getElementById('loading').classList.add('gone');
    // Aufbruch (Abflug in der Zuflucht, oder beim allerersten Mal gleich): Zeitsprung, dann an Deck der Arche; die erste
    // Lichtung wählt man an der Reling (die türkise Tafel beim Aufbruch gibt es nicht mehr, Andre 7. Dezember 2026)
    game.scene.add('clearing', ClearingScene, false);
    game.scene.add('refuge', RefugeScene, false);
    game.scene.add('ark', ArkScene, false);
    game.scene.add('jump', JumpScene, false);
    game.scene.add('transit', TransitScene, false);
    game.scene.add('valley', ValleyScene, false);   // kurzes Bild vom Tal nach der Heimkehr, über der Zuflucht
    const depart = () => {
      game.scene.stop('refuge');
      startRun();
      // erst von außen: die Arche holt Ivy am Felsvorsprung ab und legt ab, dann der Zeitsprung
      game.scene.start('transit', { mode: 'undock', next: ['jump', { dir: 'out' }] });
    };
    game.registry.set('depart', depart);
    // mit geretteten Tieren in die begehbare Zuflucht (src/scenes/RefugeScene.js), ?room=cave usw. startet in einem Abschnitt
    const room = new URLSearchParams(location.search).get('room');
    // &fish: das Aquarium mit ein paar ausgestorbenen Fischen füllen (zum Testen, plan.md 5.7)
    if (new URLSearchParams(location.search).has('fish') && !coll.fish.tank.length) coll.fish.tank.push({ id: 'coelacanth', cm: 170 }, { id: 'coelacanth', cm: 130 }, { id: 'dapedium', cm: 34 }, { id: 'dapedium', cm: 28 }, { id: 'dapedium', cm: 22 }, { id: 'lungfish', cm: 120 }, { id: 'bothriolepis', cm: 30 }, { id: 'bothriolepis', cm: 24 }, { id: 'helicoprion', cm: 310 }, { id: 'hyneria', cm: 260 }, { id: 'sturgeon', cm: 160 }, { id: 'kilch', cm: 26 }, { id: 'saberSalmon', cm: 240 }, { id: 'chimaera', cm: 100 }, { id: 'icefish', cm: 35 }, { id: 'megalodon', cm: 300 });
    // ?ark=hold oder ?ark=deck: gleich auf die Arche, mit ein paar geretteten Tieren (zum Testen; die letzten 3 kommen gerade an)
    const ark = new URLSearchParams(location.search).get('ark');
    // ?jump=out oder ?jump=home: nur den Zeitsprung ansehen (danach weiter wie im Spiel)
    const jump = new URLSearchParams(location.search).get('jump');
    // ?transit=undock, dock oder lower: nur den Übergang von außen ansehen (danach weiter wie im Spiel)
    const transit = new URLSearchParams(location.search).get('transit');
    // ?biome=iceage: dieses Biom gewählt (zum Ansehen der Zwischensequenzen, auch wenn es noch nicht spielbar ist)
    const biomeP = new URLSearchParams(location.search).get('biome');
    if (biomeP) coll.biome = biomeP;
    // ?fly=iceage: das Biom ist freigeschaltet (gesammeltes Wissen mindestens bis zu seiner Schwelle, bleibt es also auch nach
    // der Heimkehr) und es geht gleich los (Zeitsprung, dann an der Reling die erste Lichtung wählen), ohne Zuflucht und
    // Biomwahl; zusammen mit ?test ein frisches Test-Spiel direkt in der Eiszeit
    const fly = new URLSearchParams(location.search).get('fly');
    if (fly) {
      const b = BIOMES.find((x) => x.id === fly);
      if (b) { coll.wissenTotal = Math.max(coll.wissenTotal, b.need); if (b.after && !coll.opened.includes(b.id)) coll.opened.push(b.id); }   // offen wie nach dem Endling (plan.md 3b.17)
      coll.biome = fly; startRun(); game.scene.start('jump', { dir: 'out' });
    } else
    if (transit) {
      startRun();
      if (transit === 'lower') {   // wie an der Reling: eine Karte wählen, hinunter, dann auf die Insel
        const card = rollCards()[0];
        card.isle = pickIsle(art.maps, card, exp.isles);
        startClearing(card);
        game.scene.start('transit', { mode: 'lower', isle: card.isle, next: ['clearing', { card }] });
      } else {
        const next = transit === 'dock' ? ['refuge', { section: 'ledge', arrive: true }] : ['jump', { dir: 'out' }];
        const endling = new URLSearchParams(location.search).has('endling') ? 'elephantbird' : null;   // &endling: Elefantenvogel schaut heraus
        game.scene.start('transit', { mode: transit, next, endling });
      }
    } else
    if (jump) { startRun(); game.scene.start('jump', { dir: jump }); } else
    if (ark) {
      startRun();
      const rare = (sp, tier) => Object.keys(art.variants[sp] || {}).find((k) => art.variants[sp][k].tier === tier);
      exp.saved = [{ sp: 'dodo', variant: rare('dodo', 'epic'), tier: 'epic' }, { sp: 'hippo', variant: rare('hippo', 'rare'), tier: 'rare' },
        { sp: 'dodo' }, { sp: 'lemur' }, { sp: 'tortoise' }, { sp: 'parrot' },
        { sp: 'rail', variant: rare('rail', 'rare'), tier: 'rare' }, { sp: 'flyingfox', variant: rare('flyingfox', 'epic'), tier: 'epic' }, { sp: 'dodo' }];
      exp.step = 1;
      // &crew: beide Plätze gebaut und mit Forschern besetzt (mit ?team), die geretteten Tiere als neu angekommen (Kartentisch testen)
      if (new URLSearchParams(location.search).has('crew')) {
        for (const v of INVENTIONS) if (v.seat && !built(v.id)) coll.built.push(v.id);
        coll.team.filter((r) => r.id !== 'ez' && !r.home && !coll.seats.includes(r.id)).slice(0, 2).forEach((r) => seat(r.id, coll.seats.indexOf(null)));
        if (!coll.arrivals.length) addAnimals(exp.saved);
      }
      if (new URLSearchParams(location.search).has('low')) { exp.energy = 3; if (exp.amber < 4) exp.amber = 4; }   // &low: Tank reicht nicht, Bernstein im Rucksack
      game.scene.start('ark', { section: ark === 'deck' ? 'deck' : 'hold', arrive: ark !== 'deck', fresh: 3 });
    } else {
      // mit geretteten Tieren in die Zuflucht, sonst (allererster Start) gleich die Biomwahl (plan.md 6a)
      const go = () => {
        // Weiterspielen ist keine Heimkehr: kein Wissen aus der Abwesenheit, keine neuen Wünsche, Eier schlüpfen nicht
        // (vorher zählte jedes Laden als Rückkehr von der Expedition, Andre 9. Dezember 2026)
        // ?hatch: gerade mit der Arche gelandet, damit das Schlüpfen losgeht (wie nach einer Expedition)
        // ?valley: Heimkehr mit 3 neuen Tieren (Tafel, Freude, Bild vom Tal, plan.md 8d.1); ohne Sammlung kommen ein paar
        // Bewohner dazu. ?valley=ice: Eiszeit frei (klare Glaswand, Mammut und Nashorn im Schnee)
        const valley = new URLSearchParams(location.search).get('valley');
        if (valley !== null && !room) {
          if (valley === 'ice') { coll.wissenTotal = Math.max(coll.wissenTotal, 40); if (!coll.opened.includes('iceage')) coll.opened.push('iceage'); }
          if (!coll.animals.length) {
            addAnimals(['dodo', 'dodo', 'tortoise', 'hippo', 'lemur', 'parrot', 'rail', 'mammoth', 'mammoth', 'rhino', ...(valley === 'croc' ? ['quinkana'] : [])].map((sp) => ({ sp })));   // croc: auch eins als Bewohner im Bach
            coll.arrivals.length = 0;
          }
          addAnimals([{ sp: 'dodo' }, { sp: 'lemur' }, { sp: valley === 'ice' ? 'mammoth' : valley === 'roo' ? 'kangaroo' : valley === 'croc' ? 'quinkana' : valley === 'waran' ? 'megalania' : valley === 'horn' ? 'meiolania' : valley === 'thyl' ? 'thylacine' : valley === 'igel' ? 'echidna' : valley === 'sittich' ? 'parakeet' : valley === 'donner' ? 'thunderbird' : 'tortoise' }]);   // ?valley=roo: mit Känguru, croc: mit Landkrokodil, waran: mit Riesenwaran
          game.scene.start('refuge', { section: 'ledge', arrive: true });
        } else
        if (new URLSearchParams(location.search).has('hatch') && !room) game.scene.start('refuge', { section: 'ledge', arrive: true });
        else if (coll.animals.length || room) game.scene.start('refuge', { section: room || 'ledge' });
        else openBiomes(depart);
      };
      // Hauptmenü (Weiterspielen, Neues Spiel, Test-Spiel); Test-Schalter in der Adresse starten direkt
      if (wantsMenu()) openMainMenu(go); else go();
    }
  }
  window.__game = game;
}
start();
