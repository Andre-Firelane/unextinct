import Phaser from 'phaser';
import { ClearingScene } from './scenes/ClearingScene.js';
import { RefugeScene } from './scenes/RefugeScene.js';
import { ArkScene } from './scenes/ArkScene.js';
import { JumpScene } from './scenes/JumpScene.js';
import { viewZoom } from './view.js';
import { TEST_MAP } from './maps.js';
import { startRun, exp } from './expedition.js';
import { coll, addAnimals, INVENTIONS, seat, built } from './collection.js';
import { loadSoundList, initUiSounds } from './sound.js';

// Die SVG-Bögen werden in der Auflösung RES gerastert, Figuren dann mit 1/RES skaliert,
// damit sie bei der Kamera-Vergrößerung scharf bleiben.

async function start() {
  const art = await (await fetch('art/art.json')).json();
  await loadSoundList();
  initUiSounds();
  const RES = Math.min(3, Math.max(1, Math.ceil(viewZoom() * 2) / 2));
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#3A968F',
    scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
    render: { antialias: true },
    scene: [],
  });
  game.registry.set('art', art);
  game.registry.set('RES', RES);
  window.__game = game;
  // ?map=… spielt eine einzelne Testkarte; sonst beginnt ein Durchlauf mit der Wahl der ersten Lichtung
  if (TEST_MAP) game.scene.add('clearing', ClearingScene, true);
  else {
    document.getElementById('loading').classList.add('gone');
    // Aufbruch (Abflug in der Zuflucht, oder beim allerersten Mal gleich): Zeitsprung, dann an Deck der Arche; die erste
    // Lichtung wählt man an der Reling (die türkise Tafel beim Aufbruch gibt es nicht mehr, Andre 7. Dezember 2026)
    game.scene.add('clearing', ClearingScene, false);
    game.scene.add('refuge', RefugeScene, false);
    game.scene.add('ark', ArkScene, false);
    game.scene.add('jump', JumpScene, false);
    const depart = () => {
      game.scene.stop('refuge');
      startRun();
      game.scene.start('jump', { dir: 'out' });
    };
    game.registry.set('depart', depart);
    // mit geretteten Tieren in die begehbare Zuflucht (src/scenes/RefugeScene.js), ?room=cave usw. startet in einem Abschnitt
    const room = new URLSearchParams(location.search).get('room');
    // ?ark=hold oder ?ark=deck: gleich auf die Arche, mit ein paar geretteten Tieren (zum Testen; die letzten 3 kommen gerade an)
    const ark = new URLSearchParams(location.search).get('ark');
    // ?jump=out oder ?jump=home: nur den Zeitsprung ansehen (danach weiter wie im Spiel)
    const jump = new URLSearchParams(location.search).get('jump');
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
        coll.team.filter((r) => r.id !== 'ez' && !coll.seats.includes(r.id)).slice(0, 2).forEach((r) => seat(r.id, coll.seats.indexOf(null)));
        if (!coll.arrivals.length) addAnimals(exp.saved);
      }
      if (new URLSearchParams(location.search).has('low')) { exp.energy = 3; if (exp.amber < 4) exp.amber = 4; }   // &low: Tank reicht nicht, Bernstein im Rucksack
      game.scene.start('ark', { section: ark === 'deck' ? 'deck' : 'hold', arrive: ark !== 'deck', fresh: 3 });
    } else if (coll.animals.length || room) game.scene.start('refuge', { section: room || 'ledge', arrive: !room });
    else depart();
  }
  window.__game = game;
}
start();
