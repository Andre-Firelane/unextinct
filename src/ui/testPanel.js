// Test-Schalter zum Anklicken (nur für Andre, darf hässlich sein): öffnet sich nach „Test-Spiel“ im Hauptmenü.
// „Standard“ startet das Test-Spiel ohne Schalter wie bisher. „Mit Schaltern starten“ lädt die Seite neu mit ?test&… :
// ?test macht daraus ein Test-Spiel (nichts lesen, nichts speichern, src/store.js), die übrigen Schalter wirken wie immer.
// Neuer Schalter im Code? Hier in PARAMS eintragen.
import { BONI } from '../supply.js';

const MAPS = ['tutorial', 'mauritius', 'volcano', 'grassland', 'forest', 'river', 'madagascar', 'steppe', 'coast', 'valley', 'glacier', 'taiga', 'cave', 'outback', 'billabong', 'savanna', 'gorge', 'rainforest'];
// [Name, Beschreibung, Werte] – ohne Werte ist es ein reiner Schalter; Werte: Liste (Vorschläge) oder 'n' (Zahl) oder 'text'
const PARAMS = [
  ['— Wohin', ''],
  ['map', 'einzelne Testkarte (alle Arten der Karte), z. B. grassland-2', MAPS],
  ['scan', 'Arm-Scan bei neuen Arten auch zeigen, wenn er schon kam (Australien, Inseln, Eiszeit; z. B. mit map=outback)'],
  ['room', 'Zuflucht in diesem Abschnitt', ['ledge', 'cave', 'workshop', 'valley', 'observe', 'aquarium', 'snow', 'predators', 'outback', 'aukhall', 'nursery']],
  ['ark', 'gleich auf die Arche (mit geretteten Tieren)', ['deck', 'hold']],
  ['jump', 'nur den Zeitsprung ansehen', ['out', 'home']],
  ['transit', 'nur den Übergang von außen ansehen', ['undock', 'dock', 'lower']],
  ['valley', 'Heimkehr mit 3 neuen Tieren: Tafel, Freude, Bild vom Tal (ice: Eiszeit frei, roo: mit Känguru, croc: mit Landkrokodil, waran: mit Riesenwaran, horn: mit Hornschildkröte, thyl: mit Beutelwolf, igel: mit Ameisenigel, sittich: mit Paradiessittich, donner: mit Donnervogel)', ['', 'ice', 'roo', 'croc', 'waran', 'horn', 'thyl', 'igel', 'sittich', 'donner']],
  ['fly', 'Biom freigeschaltet und gleich dorthin aufbrechen (Zeitsprung, dann Lichtung wählen)', ['iceage', 'islands']],
  ['biome', 'dieses Biom gewählt (mit jump/transit: Eiszeit-Farben und Wintersachen)', ['islands', 'iceage']],
  ['nursery', 'Aufzuchtstation frei, je Stufe ein Dodo-Junges, 200 Wissen (big: dazu eins, das groß ist; birds: Vogeljunge; reptiles: Reptilienjunge; mammals: Säugerjunge; horn: Hornschildkröte; igel: Ameisenigel; sittich: Paradiessittich; donner: Donnervogel)', ['', 'big', 'birds', 'reptiles', 'mammals', 'horn', 'igel', 'sittich', 'donner']],
  ['nlv', 'Aufzuchtstation: Ausbaustufe (0: 2 Plätze, 1: 4, 2: 6 und großer Auslauf)', ['0', '1', '2']],
  ['— Lichtung', ''],
  ['only', 'nur diese Arten auf der Karte (mit Komma), z. B. pika', ['pika', 'duck', 'deer', 'smilodon', 'rhino', 'mammoth', 'auk', 'teratorn', 'kangaroo', 'quinkana', 'megalania', 'meiolania', 'thunderbird', 'echidna']],
  ['roo', 'Riesenkänguru hüpft von Anfang an hinter Ivy her; mit Wert zeigt es im Stehen diese Bewegung', ['', 'drink', 'alarm', 'run', 'browse', 'defend', 'tired', 'call', 'sleep', 'joy']],
  ['weather', 'Wetter (muss es auf der Karte geben)', ['sun', 'changeable', 'rain', 'fog', 'snow', 'night']],
  ['variant', 'jedes Tier bekommt diese Variante (ID aus art.json)', 'text'],
  ['finds', 'so viele Fundstellen', 'n'],
  ['loud', 'Lärm-Linie, als wäre es die N. Lichtung', 'n'],
  ['seatmonkey', 'Makak an jedem Lemur'],
  ['ice', 'zugefrorener See mit Löchern und Schollen auch ohne Labradorente (Schmelzwassertal)'],
  ['endling', 'Elefantenvogel auf jeder Lichtung (mit transit: schaut heraus)'],
  ['cave', 'Bärenhöhle (map=cave): dieser Gang ist offen, die anderen sperrt Geröll (sonst zufällig)', ['up', 'right', 'down']],
  ['bear', 'Bärenhöhle ohne Ankunft: find (Ivy in Raum 1), echo (Ivy am Anfang der Gänge, Teil 1 gleich aufnehmen) trap (Teil 1 fertig, Katze lauert, Fackel holen), saved (Junges folgt, vor der Halle mit den Fledermäusen) oder mom (Junges folgt, vor der Schlafkammer, Teil 1 fertig)', ['find', 'echo', 'trap', 'saved', 'mom']],
  ['clue', 'Endling-Hinweis schon bei der ersten Wahl bzw. auf der Testkarte'],
  ['— Durchlauf', ''],
  ['energy', 'Starttank', 'n'],
  ['maps', 'nur diese Kartentypen anbieten (mit Komma)', MAPS],
  ['clues', 'so viele Hinweise schon gefunden (3 = Endling-Karte)', ['1', '2', '3']],
  ['boni', 'Kapsel-Boni ab Start, z. B. lure2,sparks1', Object.keys(BONI).flatMap((b) => [b, b + '2'])],
  ['low', '(mit ark) Tank fast leer, Bernstein im Rucksack'],
  ['swap', 'Beuteblick (Säbelzahn-Bonus) auf Stufe 1–3', ['1', '2', '3']],
  ['hay', 'Wintervorrat (Pfeifhasen-Bonus) auf Stufe 1–3: jede 2. Lichtung +1, II jede +1, III jede +2', ['1', '2', '3']],
  ['wind', 'Rückenwind (Teratorn-Bonus) auf dieser Stufe', ['1', '2', '3']],
  ['noradio', 'Funksprüche ausblenden (Abläufe gehen trotzdem weiter)'],
  ['deep', 'Watfährte (Landkrokodil): Tiefwasser-Schatten, Ivy watet hinein; 3 = auch Tiefenfische', ['1', '2', '3']],
  ['donner', 'Lockruf (Donnervogel-Bonus): im Durchlauf jede zweite / jede Lichtung ein Tier mehr, 3 = öfter selten (mit ?alt: Donnerlauf)', ['1', '2', '3']],
  ['curl', 'Einigeln (Ameisenigel-Bonus): so viele aufgeschreckte Fänge je Lichtung zählen als sanft', ['1', '2', '3']],
  ['dry', 'Dürre-Stufe (Paradiessittich: hungriger, folgt der Körnerspur schneller; sonst Tiefe im Durchlauf)', ['0', '1', '2']],
  ['chirp', 'Gezwitscher (Sittich-Bonus): so viele zufällige Eigenschaften der Arche-Tiere auf höchster Stufe', ['1', '2', '3']],
  ['ride', 'Huckepack (Hornschildkröte): läuft hinten mit, laute Tiere reiten auf ihr; 1 halb so laut, 2 ein Viertel, 3 still', ['1', '2', '3']],
  ['scent', 'Witterung (Riesenwaran): Beute markiert, als erstes gefangen +2/+3/+4 (mit ?alt: seltene Tiere markiert)', ['1', '2', '3']],
  ['bait', 'Köderfische fürs Landkrokodil von Anfang an (Outback)', ['1', '3', '9']],
  ['young', 'Junges auf der Lichtung: 1–3 Beutel-Stufe, all = immer im Beutel, trail = immer hinter der Mutter', ['1', '2', '3', 'all', 'trail']],
  ['zug', 'Zugvogel (Enten-Bonus) auf Stufe 1–3: Kapseln öfter, II bis 3, III 1 aus 4', ['1', '2', '3']],
  ['crew', '(mit ark) Sitzplätze gebaut und besetzt, Tiere neu angekommen'],
  ['— Zuflucht und Sammlung', ''],
  ['demo', 'vorbereiteter Spielstand (je Art Tiere, Forscher, Rückkehr mit 5 Tieren)'],
  ['fill', 'je Art so viele Tiere (Standard 3), dazu Forscher', 'n'],
  ['gift', '8 geschenkte Tiere (normal, selten, episch)'],
  ['team', '4 Forscher dazu'],
  ['arrivals', 'alle Tiere gerade angekommen (Rückkehr-Übersicht)'],
  ['needs', 'Bedürfnisse und Erkenntnisse zurücksetzen'],
  ['names', 'je Art bekommt ein Tier einen Namen'],
  ['friend', 'benannte Tiere auf diese Freundschaftsstufe', ['1', '2', '3', '4', '5']],
  ['pens', 'alle Gehege auf diese Stufe', ['0', '1', '2']],
  ['eb', 'so viele Elefantenvogel-Junge, das letzte ist ein Ei', 'n'],
  ['cubs', 'so viele Junge der Höhlenbärin (Bärenhöhle in der Alk-Halle)', 'n'],
  ['hatch', 'Schlüpf-Event: Ei (falls keins) schlüpfbereit, Ankunft auf dem Felsvorsprung (mit eb=2: ein späteres Ei)'],
  ['dog', 'Robo-Hund gebaut und Begleiter'],
  ['magpie', 'Robo-Elster (wirft Futter ab) gebaut und Begleiter'],
  ['squirrel', 'Hover-Hörnchen (Hoverboard) gebaut und Begleiter'],
  ['sloth', 'Robo-Faultier (Siesta) gebaut und Begleiter'],
  ['wissen', 'so viel Wissen', 'n'],
  ['known', 'so viel gesammeltes Wissen (Biomwahl; 40 = Eiszeit frei)', 'n'],
  ['study', 'Forscher finden wieder Notizen'],
  ['fish', 'Aquarium mit Fischen füllen'],
  ['— Technik', ''],
  ['fps', 'Bildrate anzeigen'],
  ['res', 'Auflösung (0.5–3)', ['1', '1.5', '2', '3']],
  ['zoom', 'Zoom (Standard: PC und Tablet 0.85, Handy 1; 1 = alte Ansicht)', ['1', '0.7', '0.85', '0.8']],
  ['nomusic', 'ohne Musik'],
  ['lang', 'Sprache', ['de', 'en']],
];
const LAST = 'unextinct.testParams';   // zuletzt gewählte Schalter (nur dieser Browser)

// onDefault(): Test-Spiel ohne Schalter; onBack(): zurück ins Hauptmenü
export function openTestPanel(onDefault, onBack) {
  let last = {};
  try { last = JSON.parse(localStorage.getItem(LAST) || '{}'); } catch { /* egal */ }
  const el = document.createElement('div');
  el.id = 'testpanel';
  const rows = PARAMS.map(([k, about, vals]) => {
    if (k.startsWith('—')) return `<tr class="grp"><td colspan="3">${k.slice(2)}</td></tr>`;
    const on = k in last ? ' checked' : '';
    let input = '';
    if (vals) {
      const list = Array.isArray(vals) ? `<datalist id="tp-${k}">${vals.map((v) => `<option value="${v}">`).join('')}</datalist>` : '';
      input = `<input data-v="${k}" ${vals === 'n' ? 'type="number"' : ''} ${list ? `list="tp-${k}"` : ''} value="${last[k] ?? ''}" placeholder="${Array.isArray(vals) ? vals.slice(0, 4).join(' | ') : vals === 'n' ? 'Zahl' : ''}">${list}`;
    }
    return `<tr><td><label><input type="checkbox" data-k="${k}"${on}> <b>${k}</b></label></td><td>${input}</td><td>${about}</td></tr>`;
  }).join('');
  el.innerHTML = `<div class="tp-in"><h2>Test-Spiel</h2>
    <div class="tp-btns"><button data-act="default" class="go">Standard (ohne Schalter)</button><button data-act="start">Mit Schaltern starten</button>
    <button data-act="none">alle aus</button><button data-act="back">zurück</button></div>
    <div class="tp-url"></div>
    <table>${rows}</table></div>`;
  document.getElementById('ui').append(el);

  const chosen = () => {
    const out = {};
    for (const c of el.querySelectorAll('[data-k]')) {
      if (!c.checked) continue;
      const v = el.querySelector(`[data-v="${c.dataset.k}"]`);
      out[c.dataset.k] = v ? v.value.trim() : '';
    }
    return out;
  };
  const query = () => ['test', ...Object.entries(chosen()).map(([k, v]) => (v === '' ? k : `${k}=${encodeURIComponent(v).replace(/%2C/g, ',')}`))].join('&');
  const showUrl = () => { el.querySelector('.tp-url').textContent = '?' + query(); };
  // Wert eintippen hakt den Schalter an
  el.addEventListener('input', (e) => {
    const k = e.target.dataset.v;
    if (k) el.querySelector(`[data-k="${k}"]`).checked = e.target.value !== '';
    showUrl();
  });
  el.addEventListener('change', showUrl);
  // Tasten bleiben in der Tafel (Phaser und das Hauptmenü bekommen sie nicht)
  el.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') act('start');
    if (e.key === 'Escape') act('back');
  });
  el.addEventListener('keyup', (e) => e.stopPropagation());
  const act = (a) => {
    if (a === 'none') { el.querySelectorAll('[data-k]').forEach((c) => { c.checked = false; }); showUrl(); return; }
    if (a === 'start') {
      const c = chosen();
      try { localStorage.setItem(LAST, JSON.stringify(c)); } catch { /* egal */ }
      location.href = location.pathname + '?' + query();
      return;
    }
    el.remove();
    if (a === 'default') onDefault(); else onBack();
  };
  el.addEventListener('click', (e) => { const b = e.target.closest('button[data-act]'); if (b) act(b.dataset.act); });
  showUrl();
  el.querySelector('[data-act="start"]').focus();
}
