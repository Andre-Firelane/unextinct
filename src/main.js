import Phaser from 'phaser';
import { ClearingScene } from './scenes/ClearingScene.js';
import { viewZoom } from './view.js';
import { TEST_MAP } from './maps.js';
import { openRoute } from './ui/routePanel.js';
import { startClearing } from './expedition.js';

// Die SVG-Bögen werden in der Auflösung RES gerastert, Figuren dann mit 1/RES skaliert,
// damit sie bei der Kamera-Vergrößerung scharf bleiben.

async function start() {
  const art = await (await fetch('art/art.json')).json();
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
  // ?map=… spielt eine einzelne Testkarte; sonst beginnt ein Durchlauf mit der Wahl der ersten Lichtung
  if (TEST_MAP) game.scene.add('clearing', ClearingScene, true);
  else {
    document.getElementById('loading').classList.add('gone');
    openRoute((card) => { startClearing(card); game.scene.add('clearing', ClearingScene, true, { card }); });
  }
  window.__game = game;
}
start();
