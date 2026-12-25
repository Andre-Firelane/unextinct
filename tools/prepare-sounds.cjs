// Bereitet die Geräusche aus "Sounds/" fürs Spiel auf (wie im Zoo-Spiel): schneidet den passenden Ausschnitt heraus,
// blendet sanft ein und aus, gleicht die Lautstärke an und speichert als MP3 in public/sounds/. Dauerschleifen
// (Hintergrund, Regen, Aufzug) bekommen eine Überblendung vom Ende in den Anfang, damit man die Naht nicht hört.
// Braucht ffmpeg. Aufruf: npm run sounds  (die Liste der Töne steht unten in SOUNDS, abgespielt über src/sound.js)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'public', 'sounds');
const RATE = 44100;

// Quelle, Ziel (ohne .mp3), Start, Länge (Sekunden), Spitzenpegel (0..1), weitere Angaben
// { loop: Überblendung in s, stereo, fadeIn, fadeOut, kbps, af: ffmpeg-Filter vor dem Schneiden (Zeiten gelten danach) }
const STEPS = (src, name, starts, len, peak = 0.8, o = {}) => starts.map((s, i) => [src, `${name}_${i + 1}`, s, len, peak, { fadeOut: 0.08, ...o }]);
const ES = (n) => `ES_${n} - Epidemic Sound.mp3`;
const SOUNDS = [
  // Schritte: je mehrere einzelne Schritte derselben Aufnahme, das Spiel wechselt ab (src/sound.js: step)
  ...STEPS('Footsteps Grass.mp3', 'step_grass', [0.72, 1.28, 1.82, 2.34, 5.0, 6.08], 0.3),          // Lichtungen draußen
  ...STEPS('Footsteps Wood.wav', 'step_wood', [6.1, 7.85, 8.47, 9.97, 10.65, 11.35], 0.26),          // Aufzug-Boden
  ...STEPS('Footsteps Hall.wav', 'step_hall', [0.54, 1.68, 2.76, 3.3], 0.34),                         // Gänge im Berg
  ...STEPS('Footsteps Loud.mp3', 'step_stone', [0.0, 0.98, 1.94, 2.9], 0.34),                         // Felsvorsprung
  // Mammut-Schritte: dieselben Stein-Schritte 0,6-mal so schnell (tiefer, langsamer) und ohne Höhen = dumpfes Stampfen
  ...STEPS('Footsteps Loud.mp3', 'step_mammoth', [0.0, 0.98, 1.94, 2.9].map((t) => t / 0.6), 0.55, 0.7,
    { af: 'asetrate=44100*0.6,aresample=44100,lowpass=f=420', fadeOut: 0.18 }),
  // Dodo: einzelne Rufe (beim Fangen und ab und zu aus der Gruppe)
  ['Dodo.mp3', 'dodo_1', 0.33, 0.5, 0.8],
  ['Dodo.mp3', 'dodo_2', 1.23, 0.5, 0.8],
  ['Dodo.mp3', 'dodo_3', 2.85, 0.68, 0.8],
  ['Dodo.mp3', 'dodo_4', 3.63, 1.25, 0.8],
  // weitere Tiere (beim Aufnehmen, Fangen, Erschrecken und ab und zu aus der Wildnis; Papagei und Nilpferd aus dem Zoo-Spiel)
  ['Turtle.mp3', 'tortoise_1', 0.3, 1.63, 0.8],
  ['Rail.wav', 'rail_1', 0.88, 0.55, 0.8],
  ['Rail.wav', 'rail_2', 1.48, 0.84, 0.8],
  ['Rail.wav', 'rail_3', 0, 0.35, 0.8],
  ['Grey headed Flying Fox Sounds The calls of flying foxes fruit bats.mp3', 'bat_1', 3.35, 0.95, 0.8],
  ['Grey headed Flying Fox Sounds The calls of flying foxes fruit bats.mp3', 'bat_2', 17.25, 0.65, 0.8],
  ['Grey headed Flying Fox Sounds The calls of flying foxes fruit bats.mp3', 'bat_3', 20.8, 0.65, 0.8],
  ['Grey headed Flying Fox Sounds The calls of flying foxes fruit bats.mp3', 'bat_4', 28.3, 0.5, 0.8],
  ['Indri Lemurs Calling in Madagascar.animals lemur madagascar wildlife.mp3', 'lemur_1', 0, 1.7, 0.8, { fadeOut: 0.3 }],
  ['Indri Lemurs Calling in Madagascar.animals lemur madagascar wildlife.mp3', 'lemur_2', 6.2, 1.5, 0.8, { fadeOut: 0.3 }],
  ['Indri Lemurs Calling in Madagascar.animals lemur madagascar wildlife.mp3', 'lemur_3', 14.45, 1.1, 0.8, { fadeOut: 0.3 }],
  ['Papagei.mp3', 'parrot_1', 1.08, 0.85, 0.8],
  ['Papagei.mp3', 'parrot_2', 2.38, 0.75, 0.8],
  ['Papagei.mp3', 'parrot_3', 4.63, 0.75, 0.8],
  ['Papagei.mp3', 'parrot_4', 5.98, 0.75, 0.8],
  ['Nilpferd.mp3', 'hippo_1', 1.0, 1.6, 0.8],
  // Elefantenvogel (Endling): die ersten beiden Schreie der Aufnahme
  ['Elefant Bird.mp3', 'ebird_1', 0, 2.4, 0.8, { fadeOut: 0.35 }],
  // Dingo-Heulen: das Wolfsheulen aus dem Zoo-Spiel (dort Andre: etwas zu doll), höher (kleineres Tier), kürzer, ohne die
  // tiefsten und schärfsten Töne, sanft ein- und ausgeblendet und leise (VOL.dingo)
  ['Wolf Howl.wav', 'dingo_1', 0.6, 3.0, 0.55, { af: 'asetrate=44100*1.22,aresample=44100,highpass=f=380,lowpass=f=3200', fadeIn: 0.35, fadeOut: 0.7 }],
  ['Wolf Howl.wav', 'dingo_2', 1.0, 2.4, 0.5, { af: 'asetrate=44100*1.32,aresample=44100,highpass=f=420,lowpass=f=3400', fadeIn: 0.3, fadeOut: 0.6 }],
  ['Elefant Bird.mp3', 'ebird_2', 2.95, 2.3, 0.8, { fadeOut: 0.35 }],
  ['Nilpferd.mp3', 'hippo_2', 11.8, 1.8, 0.8, { fadeOut: 0.3 }],
  // Mammut: der ganze Trompetenstoß (Alarm, Aufnehmen, Fangen) und ein kurzer Anfang (ab und zu aus der Herde)
  ['Mammut.mp3', 'mammoth_1', 0, 3.45, 0.8, { fadeOut: 0.45 }],
  ['Mammut.mp3', 'mammoth_2', 0, 1.5, 0.8, { fadeOut: 0.4 }],
  // aus dem Zoo-Spiel (11. Dezember 2026): Riesenalk ruft wie der Pinguin
  ['Pinguin.mp3', 'auk_1', 6.55, 1.0, 0.8, { fadeOut: 0.2 }],
  ['Pinguin.mp3', 'auk_2', 7.75, 0.7, 0.8, { fadeOut: 0.15 }],
  ['Pinguin.mp3', 'auk_3', 1.42, 0.5, 0.8, { fadeOut: 0.12 }],
  // aus dem Zoo-Spiel (11. Dezember 2026): Teratorn krächzt wie der Geier (zwei Krächzer und beide zusammen)
  ['Geier.wav', 'teratorn_1', 0, 0.42, 0.8, { fadeOut: 0.1 }],
  ['Geier.wav', 'teratorn_2', 0.96, 0.39, 0.8, { fadeOut: 0.1 }],
  ['Geier.wav', 'teratorn_3', 0, 1.35, 0.8, { fadeOut: 0.12 }],
  // Wollnashorn: das lange Schnauben und zwei kurze Schnaufer
  ['Rhino.mp3', 'rhino_1', 0.15, 1.5, 0.8, { fadeOut: 0.35 }],
  ['Rhino.mp3', 'rhino_2', 2.1, 0.6, 0.8, { fadeOut: 0.2 }],
  ['Rhino.mp3', 'rhino_3', 2.95, 0.7, 0.8, { fadeOut: 0.25 }],
  // Riesenhirsch: drei Röhrer (Rothirsch), das Spiel wechselt ab
  ['Red Stag Roar Sound.mp3', 'deer_1', 0.0, 1.25, 0.8, { fadeOut: 0.3 }],
  ['Red Stag Roar Sound.mp3', 'deer_2', 9.1, 1.65, 0.8, { fadeOut: 0.35 }],
  ['Red Stag Roar Sound.mp3', 'deer_3', 1.95, 0.95, 0.8, { fadeOut: 0.25 }],
  // Labradorente (Andre, Duck.mp3): dreimal Quak (Auffliegen), einzelne Quaks (Rufen, Alarm)
  ['Duck.mp3', 'duck_1', 0, 1.29, 0.8, { fadeOut: 0.12 }],
  ['Duck.mp3', 'duck_2', 0, 0.3, 0.8, { fadeOut: 0.06 }],
  ['Duck.mp3', 'duck_3', 0.56, 0.2, 0.8, { fadeOut: 0.06 }],
  // Riesenpfeifhase (Andre, Rabbit Whistle.mp3): einzelne Pfiffe (Warnpfiff, Rufen, Freude)
  ['Rabbit Whistle.mp3', 'pika_1', 0.14, 0.26, 0.8, { fadeOut: 0.05 }],
  ['Rabbit Whistle.mp3', 'pika_2', 2.39, 0.24, 0.8, { fadeOut: 0.05 }],
  ['Rabbit Whistle.mp3', 'pika_3', 5.35, 0.3, 0.8, { fadeOut: 0.06 }],
  // Angeln: Auswerfen (Schnur surrt) und Einholen (Rolle rattert, so lang wie REEL_T)
  ['Angelschnur.mp3', 'line_cast', 2.45, 1.05, 0.8, { fadeOut: 0.2 }],
  ['Angelschnur.mp3', 'line_reel', 0, 1.0, 0.8, { fadeOut: 0.2 }],
  // Tür zwischen den Abschnitten der Zuflucht; Erfolg: success_1 klein (Hinweis, Erkenntnis, seltener Fisch), success_2 groß (Tier gerettet, Freundschaft)
  ['Door open.mp3', 'door', 0, 1.0, 0.8, { fadeOut: 0.15 }],
  ['Success1.mp3', 'success_1', 0, 1.2, 0.8, { fadeOut: 0.4 }],
  ['Success2.mp3', 'success_2', 0, 1.6, 0.8, { fadeOut: 0.5 }],
  // Wasser (Zoo „Fisch“): Platscher beim Angeln (Pose fällt ins Wasser, Biss, Fisch springt zurück); splash_big = großer Platscher
  ['Fisch.mp3', 'splash_1', 1.15, 0.9, 0.8, { fadeOut: 0.3 }],
  ['Fisch.mp3', 'splash_2', 4.95, 0.7, 0.8, { fadeOut: 0.25 }],
  ['Fisch.mp3', 'splash_big', 9.5, 1.2, 0.8, { fadeOut: 0.4 }],
  // Schritte im Schnee (Zoo „Eis Schritte“), auf den Schneekacheln der Eiszeit
  ...STEPS('Eis Schritte.mp3', 'step_snow', [0.04, 0.8, 1.58, 2.34, 3.12, 4.64], 0.3),
  // Werkzeuge und Begleiter
  [ES('Tools, Hand, Shovel, Metal, Dig Dirt Soil'), 'dig', 0, 0.28, 0.7],                  // jeder Stich beim Graben
  [ES('Boats, Submarine, Radar Ping, Classic, Beep, Meme Redesign'), 'ping', 0, 1.7, 0.6, { fadeOut: 0.6 }],   // Rundflug des Robo-Papageis
  // Zeitsprung: die Arche kommt an (Anfang jeder Lichtung)
  [ES('Scifi, Spaceship, Spacecraft, Warping, Pass By'), 'warp', 1.9, 2.6, 0.75, { fadeIn: 0.1, fadeOut: 0.9 }],   // kurzes Anschwellen (0,8 s), dann der Höhepunkt
  // Arche wartet am Anleger der Zuflucht (leises Brummen, Dauerschleife)
  [ES('Motors, Turbine, Design, Blade, Propeller, Big, Medium Speed, Airy, Roomy'), 'amb_ark', 8, 40, 0.75, { loop: 3, stereo: true, kbps: 96 }],   // die langsame „Subby“-Aufnahme war fast nur Tiefbass (auf Tablet- und Laptop-Lautsprechern unhörbar)
  // Oberfläche
  [ES('User Interface, Click, UI Buttons, Bubbly, Select'), 'ui_tap', 0, 0.2, 0.7],          // Werkzeug, kleine Knöpfe
  [ES('User Interface, Click, UI Buttons, Bubbly, Option'), 'ui_open', 0, 0.26, 0.7],        // Gürtel / Tafel auf
  [ES('User Interface, Click, UI Buttons, Confirm, Option'), 'ui_pick', 0, 0.75, 0.75],      // Karte wählen
  [ES('User Interface, Click, UI Buttons, Confirm, Menu'), 'ui_go', 0, 0.6, 0.75],           // Aufbrechen, Bauen, Ja
  [ES('User Interface, Click, UI Buttons, Select, Previous'), 'ui_back', 0, 0.7, 0.7],       // Zurück, Nein, Schließen
  [ES('User Interface, Click, Pops, Glass, UI, Pops'), 'pop_1', 0, 0.12, 0.7],               // Funke im Tank
  [ES('User Interface, Click, Pops, Glass, UI, Pops'), 'pop_2', 0.58, 0.08, 0.7],            // Bernstein gefunden
  // Funk von Prof. Noah: Rauschen + kurzer verzerrter Sprechfetzen, wenn das Fenster hereinrutscht
  [ES('Voices, Futzed, Walkie Talkie, Police Radio, Garbled Message 02'), 'radio_1', 0.1, 0.85, 0.6, { fadeOut: 0.15 }],
  [ES('Voices, Futzed, Walkie Talkie, Police Radio, Garbled Message 04'), 'radio_2', 0.05, 0.95, 0.6, { fadeOut: 0.15 }],
  // Aufzug fährt (Dauerschleife, solange er sich bewegt)
  [ES('Mechanical, Pulley, Metal, Rotating, Wood Squeaks 01'), 'lift', 1.8, 9.0, 0.8, { loop: 0.6 }],
  // Versorgungskapsel: die Arche fliegt über die Lichtung, während die Kapsel herunterschwebt
  [ES('Motors, Turbine, Design, Blade, Propeller, Big, Medium Speed, Airy, Roomy'), 'ark', 10, 8, 0.8, { stereo: true, fadeIn: 1.5, fadeOut: 2.5 }],
  // Musik: das ganze Stück als Dauerschleife, das Ende blendet in den Anfang (welches wo läuft: src/sound.js musicFor)
  [ES('Tree Tops - Rocket Jr').replace(' - Epidemic Sound', ''), 'music_treetops', 0, 195, 0.8, { loop: 2, stereo: true, kbps: 112 }],
  // Zuflucht: „Refuge“ (Rocket Jr) ohne die zwei lauten Stellen 0:54–1:18 und 1:48–2:12 (Schnitt auf Taktgrenzen, mit
  // ffmpeg in „Sounds/Refuge ruhig.mp3“); Anfangsstille und Ausklang weggelassen
  ['Refuge ruhig.mp3', 'music_refuge', 2, 112, 0.8, { loop: 3, stereo: true, kbps: 112 }],
  // Eiszeit-Lichtungen: „Iceage“ (Rocket Jr) ganz, ohne den leisen Einstieg und das Verklingen
  ['Iceage.mp3', 'music_iceage', 1.5, 172, 0.8, { loop: 3, stereo: true, kbps: 112 }],
  // Hintergrund (Dauerschleifen, leise im Spiel)
  [ES('Wind, Gust, Strong Wind, Howling, Desert, Moon Valley Atacama, Chile'), 'amb_wind', 5, 50, 0.7, { loop: 3, stereo: true, kbps: 96 }],   // an Deck der Arche
  [ES('Birds, Tropical, Rainforest, Morning, Singing Birds, Ambience, Baratang Island 01'), 'amb_birds', 20, 60, 0.7, { loop: 3, stereo: true, kbps: 96 }],
  [ES('Rain, Vegetation, Moderate Intensity, Dripping On Leaves, Steady'), 'amb_rain', 20, 40, 0.7, { loop: 3, stereo: true, kbps: 96 }],
  // aus dem Zoo-Spiel: Eiszeit-Wind, Nacht (Grillen), Fluss, Aquarium (Riff, wie unter Wasser), Schneekanonen (Wasserfall-Rauschen)
  ['Eis Ambient.mp3', 'amb_ice', 0.1, 12.2, 0.7, { loop: 1.5, stereo: true, kbps: 96 }],
  ['Wald Nacht.mp3', 'amb_night', 600, 45, 0.7, { loop: 2, stereo: true, kbps: 96 }],
  ['Wald FLuss Ambient.mp3', 'amb_river', 0, 8.5, 0.7, { loop: 1.5, stereo: true, kbps: 96 }],
  ['Riff Ambient.mp3', 'amb_reef', 1, 20, 0.7, { loop: 1.5, stereo: true, kbps: 96 }],
  ['Wasserfall ambient.mp3', 'amb_cannon', 1, 40, 0.7, { loop: 2, stereo: true, kbps: 96 }],
];

function decode(file, ch, af) {
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', file, ...(af ? ['-af', af] : []), '-ac', String(ch), '-ar', String(RATE), '-f', 'f32le', '-'], { maxBuffer: 2e9 });
  return new Float32Array(b.buffer, b.byteOffset, b.length / 4);
}

function encode(samples, ch, file, kbps) {
  const buf = Buffer.from(samples.buffer, samples.byteOffset, samples.length * 4);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(RATE), '-ac', String(ch), '-i', '-',
    '-c:a', 'libmp3lame', '-b:a', `${kbps}k`, file], { input: buf });
}

const cache = {};
for (const [src, name, start, len, peak, o = {}] of SOUNDS) {
  const ch = o.stereo ? 2 : 1;
  const file = path.join(ROOT, 'Sounds', src);
  if (!fs.existsSync(file)) { console.warn(`fehlt: ${src}`); continue; }
  const ck = file + ch + (o.af || '');
  const all = cache[ck] || (cache[ck] = decode(file, ch, o.af));
  const s0 = Math.round(start * RATE), n = Math.round(len * RATE);
  const L = Math.round((o.loop || 0) * RATE);
  // Schleife: Ausschnitt plus Überblendlänge; das Ende wird über den Anfang geblendet
  let out = new Float32Array(n * ch);
  for (let i = 0; i < n * ch; i++) out[i] = all[s0 * ch + i] || 0;
  if (L) {
    for (let i = 0; i < L; i++) {
      const k = i / L;   // Anfang blendet ein, das Stück hinter dem Ende blendet aus
      for (let c = 0; c < ch; c++) {
        const tail = all[(s0 + n + i) * ch + c] || 0;
        out[i * ch + c] = out[i * ch + c] * Math.sqrt(k) + tail * Math.sqrt(1 - k);
      }
    }
  } else {
    const fi = Math.round((o.fadeIn ?? 0.004) * RATE), fo = Math.round((o.fadeOut ?? 0.05) * RATE);
    for (let i = 0; i < n; i++) {
      const g = Math.min(1, i / fi, (n - 1 - i) / fo);
      for (let c = 0; c < ch; c++) out[i * ch + c] *= Math.max(0, g);
    }
  }
  let max = 0;
  for (const v of out) max = Math.max(max, Math.abs(v));
  if (max > 0) { const g = peak / max; for (let i = 0; i < out.length; i++) out[i] *= g; }
  fs.mkdirSync(OUT, { recursive: true });
  const dest = path.join(OUT, `${name}.mp3`);
  encode(out, ch, dest, o.kbps || (ch === 2 ? 128 : 96));
  console.log(`${name}.mp3  ${len.toFixed(2)} s  ${(fs.statSync(dest).size / 1024).toFixed(0)} KB`);
}

// Liste für das Spiel (src/sound.js lädt sie)
const names = SOUNDS.map((s) => s[1]).filter((n) => fs.existsSync(path.join(OUT, `${n}.mp3`)));
fs.writeFileSync(path.join(OUT, 'sounds.json'), JSON.stringify(names));
