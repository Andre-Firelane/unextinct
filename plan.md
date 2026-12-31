# Unextinct: Plan

Stand: 9. Dezember 2026. Laufender Plan; was gebaut ist, steht jeweils dabei. Überholtes ist entfernt (die alte Fassung steht im Git).
**Name: „Unextinct“**, Untertitel *„A Time Rescue Adventure“* (festgelegt am 1. Dezember 2026). Achtung: Auf Steam gibt es seit 2025 ein Dino-Survival-Spiel namens „UNEXTINCTION“ (anderes Genre). Vor dem Start noch Domain und Marken prüfen.
Eigenes Projekt, getrennt von My Little Zoo und My Little Fairy House.
**Englisch zuerst:** Namen und Texte werden auf Englisch entworfen, Deutsch folgt als Übersetzung.

![Stil-Test: Mauritius-Insel mit Dodos und der Forscherin](stil-tests/scene.png)

---

## 1. Die Idee in einem Satz

Eine kleine Forscherin reist mit dem Luftschiff eines verrückten Professors in die Vergangenheit, rettet ausgestorbene Tiere kurz bevor sie verschwinden und bringt sie in eine große Zuflucht in der Gegenwart. Ganz am Ende warten die Dinosaurier.

**Warum so und nicht wie im Zoo:** Tiere fangen und einsperren ist moralisch fragwürdig. Hier nimmt man keinem Tier die Freiheit, sondern holt es aus einer Welt, in der es sie bald nicht mehr gibt. Die Mechaniken (sammeln, Abwechslung, Freundschaft) bleiben, nur der Grund ist ein anderer.

**Die Regel des Professors:** Wir nehmen nur Tiere mit, die sowieso verschwinden würden. Deshalb landet man immer kurz vor dem Ende einer Art: im letzten Winter der Eiszeit, am Tag vor dem Meteor, als die ersten Segelschiffe nach Mauritius kommen.

---

## 2. Figuren und Welt

### Die Forscherin (Spielfigur)
- Kleines Mädchen, Kinderproportionen mit großem Kopf
- **Glatter Pferdeschwanz** mit Korallen-Haargummi (Zöpfe waren zu unruhig)
- **Fliegerbrille oben im Haar**: das Erkennungszeichen für Zeitreisen
- **Ockerfarbene Weste mit Taschen** über einem türkisen Shirt, kurze Hose, Stiefel
- **Rucksack mit Antenne und Leuchtkugel**: der Ruf-Rekorder des Professors (siehe 5.2)
- Keine Nase, schlichtes Gesicht mit Wimpernstrichen
- **Name: Ivy** (fest vergeben). Option für später: Name und Geschlecht frei wählbar, dafür gibt es schon den Jungen als zweite Figur (`stil-tests/sheet.png`).

![Figurenbogen](stil-tests/sheet.png)

### Der Professor
- **Name: Prof. Noah** (umbenannt von „Prof. EZ“, Andre, 7. Dezember 2026). Er heißt **immer „Prof. Noah“**, das „Prof.“ gehört fest dazu (auch auf dem Namensschild im Funkfenster und wenn Ivy ihn anspricht). Kurz genug für Fenster und Menüs. *Noah* passt zur Arche: er rettet die Tiere vor dem Verschwinden.
- Kauziger alter Mann mit weißen Haaren, immer etwas übermotiviert, brennt für alles, extrem optimistisch. Übernimmt nach und nach das Tutorial über eingespielte Funk-Dialoge.
- Verrückter Erfinder, Freund der Forscherin
- Steuert die Arche und funkt; in der Zuflucht steht er im Kommandostand der Höhle (vorerst nicht ansprechbar). Kein Forscher, trägt keine Tiere (3b.7). Die Ausrüstung baut Quinn (7.0).
- Aussehen: Halbglatze, weiße Büschel, runde Brille, Headset, großer Schnauzer über dem Mund. Bewusst nicht wie der Erfinder aus „Zurück in die Zukunft“.

### Funk mit dem Professor
- Der Professor sitzt in der Arche und spricht **über Funk** mit der Forscherin. Oben erscheint ein kleines Funkfenster mit seinem Porträt (Knistern, kurze Zeile), das Spiel läuft weiter.
- **Bei jedem ersten Fang einer Art** (nach dem Aufnahme-Ritual), z. B.: „Toll! Du hast einen Dodo gerettet! Dodos sind sehr zutraulich und freundlich.“ Bei weiteren Tieren derselben Art kein Funk, sonst nervt es.
- Ein Satz Lob, ein Satz Fakt. Kurz halten (Handy), die langen Texte gehören ins Tierbuch.
- Weitere Anlässe: Hinweis vor einer neuen Hürde, neue Gadgets.
- Die Forscherin hat einen **festen Namen: Ivy**. Der Professor spricht sie mit Namen an, das gibt den Figuren mehr Profil.

### Das Luftschiff (die Arche)
- **Name: „die Arche“** (englisch „the Ark“, Andre, 3. Dezember 2026). So heißt das Luftschiff im ganzen Spiel, auch Prof. Noah und Ivy nennen es so („Back to the Ark, Ivy!“). „Luftschiff“ beschreibt nur, was es ist.
- Ballon mit großer Gondel, Propellern und Antennen, aus Schrott und Erfindergeist gebaut
- Ist gleichzeitig **Zeitmaschine, Transportmittel und Hauptquartier** (Brücke mit Zeitkompass) (keine Werkstatt, die ist bei Quinn in der Zuflucht; kein Laderaum, die Tiere reisen bei den Forschern, 3b)
- **Zeitsprung:** Das Schiff fliegt in einen Wolkenwirbel, die Wolken wechseln die Farbe, und es taucht in der Palette der neuen Epoche wieder auf. Der Palettenwechsel *ist* der Zeitsprung.
- **Wächst sichtbar mit:** neue Gondeln, größerer Ballon, mehr Propeller. **Später (Andre, 7. Dezember 2026):** was genau man an ihr sieht, entscheiden wir, wenn das Aussehen steht.
- **Außenansicht als Weltenmenü:** Man steht an der Reling, unten liegen zwischen den Wolken die Lichtungen. Mit Antippen geht es hinunter.
- **Blick hinunter (Idee Andre, 3. Dezember 2026):** Die echte Karte der Lichtung, aus dem Spiel stark herausgezoomt (etwa 0,27 bis 0,36), wirkt von oben sehr stark als Hintergrund an Bord. Dazu Wolken, die davor vorbeiziehen, und am Rand vielleicht ein paar unbegehbare Deko-Felsen (Felsnadeln oder Nachbarinseln im Meer). Das geht ohne eigene Grafik, weil es dieselbe Karte ist, und man sieht vor der Wahl schon den Kartentyp. Test: `tools/screenshot.cjs --map forest --eval "const c=__state.cameras.main;c.stopFollow;c.setZoom(0.36);c.centerOn(0,1000);0"`.

- **Aussehen (entschieden, Andre, 7. Dezember 2026): A1 + A3** (`stil-tests/arche-varianten.cjs`, Bild `arche-varianten-Arche.png`; Entwürfe `arche-varianten.png`, `arche-varianten-A1-A2-A3-A4.png`). Ein echter **Holzrumpf wie Noahs Arche** mit Spitzdach-Deckhaus, Bullaugen und kleiner Brücke am Bug, darüber ein **geflickter Stoffballon** (Creme, Flicken in Koralle, Ocker und Türkis), Messingpropeller am Heck, Aufzug als Holzplattform mit Geländer unter dem Kiel. Dass sie eine Zeitmaschine ist, sieht man an **zwei goldenen Zeitringen um die Mitte des Ballons** und am **Zeitkern als goldener Armillarsphäre** (Ringe um eine leuchtende Kugel) auf dem Achterdeck. Vorn am Bug ein **Zifferblatt** (Zeitkompass). Gold bleibt der Energie vorbehalten.
- **An Bord zwischen den Lichtungen (entschieden, Andre, 7. Dezember 2026):**
  - Das Deck ist **einen Bildschirm groß** und frei begehbar. Nichts ist Pflicht; wer es eilig hat, geht direkt zur Reling. Etwa 20–40 Sekunden.
  - **Ankunft:** Der Aufzug kommt hoch, die Geretteten steigen aus und verteilen sich an Deck. **Neue Tiere kann man sofort einem Forscher an Bord geben**, sie wirken schon auf der nächsten Lichtung (Tiere als Items, 3b).
  - **Zeitkern:** Am Kern entscheidet man: Bernstein einwerfen (Energie jetzt) oder behalten (Vorrat zu Hause), siehe 3b.1b.
  - **Reling:** Wahl der nächsten Lichtung (Blick hinunter), Endling-Karte (4.8), Abbrechen.
  - **Prof. Noah ist an Bord** und kommentiert zwischendurch.
  - Streicheln, Füttern, Spielen gibt es nur in der Zuflucht, nicht an Bord.
  - **Später:** kleine Events und Dialoge an Bord.
- **Stil-Test Innen und Reling (7. Dezember 2026, Feedback offen):** `stil-tests/arche-innen.cjs` → `arche-unterdeck` (Bauch der Arche aus Holz, Tiere in Boxen, Sitzstange, Kletterpfosten, Wärmestein, in der Mitte die Luke, durch die der Aufzug hochkommt, Treppe aufs Deck), `arche-reling` (Deck mit Armillarsphäre, Prof. Noah am Zeitkompass, Ivy an der Reling, geschlossene Wolkendecke, Tafel mit 2 Karten), `arche-wolkenloch` (nach der Wahl brechen die Wolken auf, unten die echte Karte, Bildschirmfoto `arche-blick-forest.png`), `arche-zeitsprung` (die Arche bricht aus einem Wolkenwirbel in Violett, Türkis und Gold, unten „Mauritius 1681“).
  - **Feedback (Andre, 7. Dezember 2026):** Wolkenloch und Zeitsprung passen. **Im Unterdeck sitzen nur die seltensten Tiere** (seltene und epische Varianten), die übrigen sind unsichtbar; ein Durchgang „▸ Weitere Tiere“ im Hintergrund deutet einen Nebenraum mit weiteren Tieren an. **Das Deck darf nicht abgeschnitten sein und nicht leer wirken:** jetzt das ganze Schiff (Heck mit Fahne und Armillarsphäre, Forschertisch, Fässer und Kisten, Deckhaus mit Rettungsring, Luke mit Treppe ins Unterdeck, Fernrohr an der Reling, Brücke am Bug mit Steuerrad, Prof. Noah, Papagei auf der Reling, Zifferblatt am Bug).
  - **Zweite Runde (Andre, 7. Dezember 2026):** In den Nebenraum geht man nicht, die Andeutung reicht (man soll sich nur nicht fragen, wo die übrigen Tiere sind); keine Schilder am Durchgang und über den Boxen. **Die Reling gibt es nur nah wie im Spiel**, nicht von weit oben (`arche-reling`, `arche-wolkenloch` jetzt 800 × 450 Weltpixel): Seile laufen nur kurz aus dem Bild. **Luke, Zeitkern und Reling liegen nah beieinander**, das Deckhaus rückt nach hinten. Keine Pflanzen an Deck; dass dort Tiere herumlaufen, gefällt.
- **Im Spiel, Schritt 1 (gebaut 7. Dezember 2026:** `src/scenes/ArkScene.js` (baut auf der Zuflucht-Szene auf), Abschnitte aus `stil-tests/arche-innen.cjs` über `maps/ark.cjs` (`art.ark`, Bilder `ak-…`). Nach jeder Lichtung kommt der Aufzug durch die Luke ins Unterdeck hoch; seltene und epische Tiere ziehen in die Boxen (je Art eine, Flughunde an die Sitzstange), die übrigen gehen in den Nebenraum. Treppe aufs Deck: ein paar der übrigen Tiere laufen herum, die Crew arbeitet, Prof. Noah am Steuer, Tank oben rechts. Test: `?ark=hold` oder `?ark=deck`.
  - **Kartenwahl an der Reling (Andre, 7. Dezember 2026):** Oben öffnet sich ein Loch in den Wolken, unten liegen die Karten als Leiste mit Knopf „Hinfliegen“. Antippen wählt eine Karte, das Loch zeigt dann ihre Lichtung (vorerst vereinfacht: Insel in den Farben des Kartentyps, Wetter als Schleier); „Hinfliegen“ taucht ins Loch. „Zurück an Deck“ (Esc) schließt, die Karten bleiben dieselben.
  - **Wolkenloch zeigt die echte Insel** (Andre, 7. Dezember 2026): `tools/make-views.cjs` zeichnet beim Bauen jede Insel klein von oben (`public/art/view-<insel>.png`); die Insel wird an der Reling festgelegt (`card.isle`), die Lichtung lädt genau diese.
  - **Zeitkern gebaut (7. Dezember 2026):** E an der Armillarsphäre wirft je Druck 1 Bernstein ein (= 1 Energie), die zwei großen Ringe taumeln chaotisch um das Innere (Andre) und drehen kurz schneller. Reicht der Tank nicht, ist „Hinfliegen“ gesperrt und Prof. Noah sagt es an.
  - **Wolkendecke treibt** (Andre, 7. Dezember 2026): Die Wolken unter dem Schiff (eigene Ebene `clouds`) ziehen langsam hin und her; solange man durchs Wolkenloch schaut, bleiben sie stehen.
  - **Zeitsprung gebaut (Andre, 7. Dezember 2026):** `src/scenes/JumpScene.js`, etwa 8 Sekunden, Antippen oder Taste überspringt. Die Arche von der Seite (`public/art/ark-side.svg`, aus `stil-tests/arche-varianten.cjs`) gleitet gut 3 Sekunden langsam und leicht schaukelnd auf den Wolkenwirbel zu, dann saugt er sie in einer halben Sekunde beschleunigt hinein (Andre), sie dreht sich dabei mit, Lichtblitz, der Himmel wechselt die Farbe, damit man sichtbar woanders herauskommt (Andre): Gegenwart stahlgrau mit grauen Wolken, Mauritius kräftiges Türkis über warmem Pfirsich, cremige Wolken mit warmen Schatten und eine tiefe Sonne, sie bricht mit Fahrtstreifen heraus, unten links Ort und Zeit Buchstabe für Buchstabe. **Hin:** Aufbrechen → „Mauritius 1681“ (vorerst immer, Andre) → an Deck, Prof. Noah: „Geschafft, Ivy! An der Reling wählst du unsere erste Lichtung.“ Die türkise Kartentafel beim Aufbruch gibt es nicht mehr, die erste Lichtung wählt man an der Reling. **Zurück** (Heimfliegen, Tank leer): „Die Zuflucht · Gegenwart“ → Ankunft auf dem Felsvorsprung. Testen: `?jump=out`, `?jump=home`.
  - **Ankunft im Biom (Andre, 15. Dezember 2026, gebaut, nicht committet):** Beim Aufbruch kommt man nach dem Lichtblitz nicht mehr in denselben Himmel heraus, sondern sieht vorn groß das Biom mit einem Tier, wie bei der Biomwahl. Ort und Zeit sind schon da, bevor sich hinten im Himmel der Riss öffnet. Der Himmel hellt um den Riss stark auf, damit man ihn gut sieht. Das Tier reagiert, die Arche bricht mit Fahrtstreifen heraus und bleibt dann hinten im Himmel stehen (nicht aufs Tier zu, wirkte bedrohlich), das Tier zieht ab, der Riss schließt sich, dann weiß an Deck (gut 4,9 s nach dem Blitz). **Inseln (Aufbau A):** Dodo rechts pickt an einer Frucht, schaut hoch zum Riss (links oben), kreischt beim Durchbruch und rennt nach rechts aus dem Bild. **Eiszeit (Aufbau B):** Mammut ganz nah links, Blick nach rechts, grast, trompetet, wenn der Riss aufgeht, stemmt sich beim Durchbruch, dreht um und stapft nach links davon; Schnee fällt, Schrift unten rechts. Entwürfe und Spielbilder aus `stil-tests/ankunft.cjs` (Bögen `arrive-*` in eigener Nahaufnahme-Größe, werden geladen, während die Arche auf den Wirbel zufliegt). Heimfahrt unverändert. Testen: `?jump=out`, `?jump=out&biome=iceage`.
    - **Offen: Ton für das Aufreißen des Himmels** (Andre, 15. Dezember 2026). Wenn der Riss aufgeht, fehlt ein eigenes Geräusch (Reißen, Grollen, Aufziehen). Bis dahin gibt es nur den Ruf des Tiers und beim Durchbruch der Arche einen leisen `warp`.
  - **Übergänge von außen (Andre, 8. Dezember 2026, gebaut:** Damit klar wird, wie Zuflucht, Arche und Insel zusammenhängen, `src/scenes/TransitScene.js`, je etwa 6 Sekunden, Antippen überspringt. **Ablegen:** Aufbrechen → von der Seite der Berg mit dem Felsvorsprung (Gegenwart, grauer Himmel, Tal mit Habitaten unten), die Plattform zieht Ivy vom Landekreis hoch zum Rumpf, die Arche steigt und fliegt klein in die Ferne → Zeitsprung. **Anlegen:** nach dem Zeitsprung heim kommt die Arche aus der Ferne, hält neben dem Vorsprung, die Plattform senkt sich → in der Zuflucht senkt sie sich in der Nähe weiter (Ankunft). **Herablassen:** an der Reling „Hinfliegen“ → Kamera taucht ins Wolkenloch, dann von außen über Mauritius: Ivy wird auf der Plattform an vier Seilen vom Rumpf hinuntergelassen, durch das Wolkenmeer, unten liegt die gewählte Insel (dasselbe Vorschaubild wie im Wolkenloch) → Lichtung (Aufzug kommt herunter). Bilder `ark-hull.svg` (Rumpf ohne Aufzug und Ivy), `ark-lift.svg`, `ark-lift-ivy.svg` aus `tools/build-art.cjs`. Testen: `?transit=undock`, `?transit=dock`, `?transit=lower` (würfelt eine Karte wie an der Reling, danach die Lichtung).
  - **Deck länger (Andre, 7. Dezember 2026):** Das Heck ist 4 Felder länger, Deckhaus, Forschertisch und Fässer stehen weiter hinten; zwischen Deckhaus, Zeitkern und Luke ist jetzt Platz.
  - **Kartentisch (Andre, 7. Dezember 2026, gebaut):** An der vorderen Reling gegenüber vom Fernrohr steht die Crew um einen Kartentisch (Schild „Kartentisch“, E „Crew“). Er öffnet die Planungstafel für unterwegs: nur die Forscher an Bord (nicht tauschen), die Tiere dieses Durchlaufs (Schild „neu“) und was die Forscher schon tragen. Umstecken ist frei erlaubt. Die Boni gelten ab der nächsten Lichtung; **Tank (Schildkröte) und Würfel (Ralle) erst ab der nächsten Expedition** (sonst rein, kassieren, raus). Schon gewürfelte Karten an der Reling bleiben, mehr Karten oder Glück zählen ab der nächsten Wahl. Zugewiesene Tiere bleiben auch zu Hause beim Forscher; gibt man sie bei der Rückkehr ab, sind sie weg. Ausrufezeichen über dem Tisch, solange ein neues Tier noch zu einem Forscher passt; beim ersten Mal erklärt Prof. Noah den Tisch.
  - **Tank zu leer** (Andre, 7. Dezember 2026): Prof. Noah sagt es jedes Mal (beim Ankommen und beim Öffnen der Reling): weiter nur mit Bernstein im Zeitkern, sonst heimfliegen, die Tiere sind sicher. Der gesperrte Knopf heißt „Erst Bernstein einwerfen“. „Abbrechen“ heißt überall **„Heimfliegen“** (klingt nicht nach Verlieren; Neue sollen nicht denken, sie müssten immer Bernstein einwerfen).
  - **Noch offen:** weitere Kommentare von Prof. Noah.
- **Keine Bedrohung (Andre, 7. Dezember 2026):** kein Feuer, kein Zeitdruck. Wie viele Lichtungen ein Durchlauf hat, bestimmt **allein die Zeitenergie** (3b.1). Die nicht gewählte Lichtung fällt einfach aus der Wahl.

### Der Aufzug (kein Traktorstrahl)
- Ein Traktorstrahl würde zu viele Probleme lösen. Stattdessen lässt die Arche an Seilen eine **Plattform** herunter, eine große Holzgondel mit Geländer.
- Sie landet an einem **festen Landeplatz** auf der Lichtung. Man muss die Tiere dorthin führen.
- Der Aufzug selbst hat **keine Platzgrenze**, er ist nur das Transportmittel. Begrenzt sind nur die Forscherplätze (3b).
- Er landet beim Ankommen auf der Lichtung (man fährt mit ihm herunter) und bleibt unten, bis man selbst hochfährt.

### Die Lastenplattform für große Tiere (entschieden 11. Dezember 2026, Andre; gebaut 11. Dezember 2026, src/cargo.js)
- **Problem:** Große Tiere (Mammut, Wollnashorn, Riesenhirsch, später weitere) machen Spaß, aber in der Schlange hinter Ivy verdecken sie fast die ganze Sicht. So ist das Spiel kaum spielbar.
- **Lösung:** Große Tiere folgen nicht in der Schlange. Gleich nach dem Fang senkt sich **genau dort, wo sie gefangen wurden**, eine kleine runde Lastenplattform an vier Seilen aus der Wolkenlücke. Sie hat ein Geländer, und auf ihr liegt Futter, das zur Art passt (Gras für das Mammut, Weidenzweige für den Hirsch).
- **Nicht bedrohlich, keine Entführung:** Es gibt keinen Greifarm und keinen Strahl. Das Tier **steigt von selbst auf**, schnuppert am Futter, frisst ruhig und schwebt leicht schaukelnd nach oben. Kurz vor dem Ankommen schaut es einmal nach unten.
- **Begründung in der Welt:** Die Tiere sind zu schwer für den normalen Aufzug und müssen einzeln hoch. Man sieht das daran, dass eine eigene Plattform kommt. Es ist derselbe Mechanismus wie der Aufzug, der Ivy herunterlässt, nur in groß.
- **Ohne Zwischensequenz:** Man spielt weiter, die Plattform fährt nebenbei hoch. Das Tier zählt als gerettet, sobald es oben ist (kleiner Zähler im HUD, solange es unterwegs ist). Ivy muss nicht dabei sein.
- **Kleine Tiere bleiben, wie sie sind:** Sie folgen weiter in der Schlange und fahren zum Schluss gemeinsam mit Ivy hoch.
- **Folgen für andere Stellen:** Große Tiere sind nicht mehr Teil der lauten Schlange (3b.13) und ziehen keine Wege mehr hinter Ivy her. Was davon wegfällt, wird beim Bauen geprüft.
- **Gebaut:** Mammut, Wollnashorn, Riesenhirsch (`BIG` in src/cargo.js). Achteckige Holzplattform mit türkisem Rand, Geländer hinten, vorn offen (stil-tests/fx.cjs cargo*). Landet ein Stück von Ivy weg auf freiem Boden, nie auf anderen Tieren. Das Kalb fährt mit der Mutter. Das Tier zählt gleich beim Fang; Ivy fährt erst hoch, wenn keine Plattform mehr unterwegs ist. Funk beim ersten Mal (cargoFirst).
- **Verworfen:** ein Greifarm (wirkt wie Entführung) und eine Drohne, die das Tier zum Landeplatz führt (es liefe weiter über die Karte und verdeckte die Sicht, nur woanders).

---

## 3. Der große Kreislauf

```
Zuflucht (Gegenwart)          →  Expedition (Vergangenheit)       →  zurück in die Zuflucht
  Forscher studieren → Wissen      Lichtungen, bis der Tank leer ist     behalten (Wissen) oder abgeben
  Quinn baut mit Wissen                 Bernstein, sanfte Fänge = Energie     (Ansehen → Bewerbungen)
```

- **Zeitenergie** ist nur der Treibstoff eines Durchlaufs (3b.1). Der Tank lädt sich zu Hause voll.
- **Wissen** ist die Währung der Zuflucht: Quinn baut damit (7.0), und das insgesamt gesammelte Wissen schaltet neue Biome frei (6a).
- **Ziel ganz am Ende: die Kreidezeit mit den Dinosauriern.** Ein echtes, sichtbares Ziel von Anfang an.
- **Man muss regelmäßig zurück**, ohne dass es sich wie eine Strafe anfühlt: Die Energie reicht nur für einen Durchlauf, Ausbau und neue Forscher gibt es nur in der Gegenwart.

**Rhythmus:** Spannung draußen, Geborgenheit zu Hause.

---

## 3b. Motivationsschleife: Tiefe, Forscher und Tiere als Items (Stand 5. Dezember 2026)

**Das Problem (Andre):** Ein Roguelike ohne Herausforderung. Alles ist garantiert, man kann nicht scheitern, und ein seltenes Tier ist nur schön, es bringt nichts. Es fehlt der Moment „das Seltene will ich unbedingt haben“.

**Die Antwort:** Die Herausforderung heißt **„Wie tief komme ich?“**. Die Länge eines Durchlaufs hängt an der Zeitenergie. Gerettete Tiere bringen Energie und machen über die Forscher den nächsten Durchlauf länger. Tiefer gibt es bessere Belohnungen und seltenere Tiere.

```
Zuflucht: Forscher + Tiere ──► Wissen ──► Quinn (Tank, Begleiter, Gehege)
Arche: Forscher tragen Tiere ──► Boni im Durchlauf (Tank, Reling, Beute)
Durchlauf: jeder Sprung kostet Energie (2,5 × n bis Lichtung 4, danach steiler); Nachschub: Bernstein, sanfte Fänge, volle Lichtung, Seltenes
tiefer = seltenere Tiere, Hinweise zum Endling, Erfahrung für die Forscher
```

### 3b.1 Zeitenergie (entschieden)
- **Bernstein ist gespeicherte Zeit.**
- **Entschieden (5. Dezember 2026, Andre):** Die Tiere erzeugen keine Zeitenergie, und die Werkstatt wird nicht mit Zeitenergie bezahlt. Sonst wären normale Tiere nutzlos, sobald der Tank immer voll ist.
- **Zeitenergie ist nur der Treibstoff eines Runs:** Der Tank lädt sich zu Hause von selbst voll (der Zeitkern lädt ihn). Wie viel hineinpasst, bestimmt die **Tankgröße** (am Anfang 8). Jeder Sprung kostet Energie, tiefere mehr. Ist der Tank leer, fährt die Arche heim, alles Gerettete bleibt. **Kein Verlieren, nur unterschiedlich weit.** Die Tankgröße baut Quinn mit **Wissen** aus (7.0).
- **Damit es nicht ausrechenbar ist, verdient man im Durchlauf dazu (Andre).** Nichts auf der Lichtung kostet Energie (verworfen: Kosten für Rufen, Fangen, Aufschrecken, weil man dann Lichtungen nur noch überspringen würde). Quellen:
  - **Bernstein an Fundstellen** (7.2): klein, groß, selten mit Insekt (viel). Die Hauptquelle für Überraschungen.
  - **Sanfter Fang:** gefangen, ohne das Tier vorher aufzuschrecken, gibt einen kleinen Funken.
  - **Lichtung komplett:** alle Tiere gerettet.
  - **Seltenes oder episches Tier gerettet:** seine Resonanz kommt sofort.
- **Tiefe lohnt sich:** höhere Chance auf seltene und epische Tiere, Hinweise zum Endling (4.8); bessere Kapseln (4 statt 3 Karten) gibt jetzt der Arten-Bonus Zugvogel der Labradorente (6d). Erschwernis mit der Tiefe: die Schlange macht Lärm (entschieden, 3b.13). Am Ende „Tiefe 7 erreicht, Rekord 9“.

### 3b.1b Bernstein als eigene Währung (entschieden 7. Dezember 2026, Andre)
- **Bernstein ist gespeicherte Zeit, und man kann ihn aufheben.** Gefundener Bernstein geht nicht mehr sofort in den Tank, sondern in den Rucksack (Anzeige im Durchlauf neben dem Tank).
- **Im Durchlauf am Zeitkern** (Armillarsphäre an Deck, nah bei Luke und Reling): einwerfen, 1 Bernstein = 1 Energie, oder behalten. Das ist die Entscheidung: jetzt tiefer kommen oder für einen Super-Run sparen.
- **Werte wie bisher:** klein 1, groß 2, **mit Insekt 4 Bernstein** (vorerst; nichts Besonderes, nur mehr; kann später noch etwas Eigenes werden).
- **Zu Hause:** **Entschieden (Andre, 7. Dezember 2026): Der ganze Vorrat reist immer mit**, Rucksack und Vorrat sind dasselbe. Entschieden wird nur am Zeitkern; was man nicht einwirft, bleibt im Vorrat. Ein Super-Run entsteht, wenn man viel gespart hat und dann viel einwirft. Gespeichert wird sofort (`coll.amber`).
- **Nur Energie:** Bernstein kauft nichts anderes. Quinn bleibt beim Wissen, die Währungen bleiben getrennt.
- **Anzeigen:** im Durchlauf Tank und Bernstein, in der Zuflucht Wissen und Bernstein-Vorrat.
- **Höchstmenge 20 (entschieden 9. Dezember 2026, Andre: sonst sammelt man vor allem mit Boni ganz schön viel an).** Anzeige „x/20“ im Durchlauf und in der Zuflucht. Bei vollem Rucksack findet man weiter Bernstein, er geht aber gleich als Energie in den Tank (Funke „Rucksack voll: in den Tank“); Finden bleibt belohnend, nur das Horten über viele Durchläufe hört auf. Wer schon mehr hat, behält es, bis er es verbraucht. Später vielleicht: Quinn baut einen größeren Rucksack (20 → 30) für Wissen.
- **Idee für später (Andre, 7. Dezember 2026):** Im Labor der Zuflucht etwas mit Bernstein anstellen, z. B. aus dem Insekt im Bernstein urzeitliches Erbgut gewinnen und so Tiere ausbrüten, die man nicht retten kann (bis hin zu Dinos). Dann wäre Bernstein mit Insekt doch etwas Besonderes, und die Regel „nur Energie“ bekäme eine Ausnahme. Noch offen, passt zum Ziel Kreidezeit (3).
- Folgen für andere Stellen: Bernsteinnase und Glückspilz (3b.12) erhöhen weiter die Menge; „Ist der Tank leer, fährt die Arche heim“ gilt erst, wenn man auch keinen Bernstein mehr einwerfen will. Gebaut: Der Durchlauf endet erst, wenn Tank und Bernstein zusammen nicht für den nächsten Sprung reichen; sonst geht es auf die Arche, und wer nicht einwerfen will, bricht an der Reling ab.
### 3b.2 Boni müssen spürbar sein (entschieden)
Das Spiel ist ruhig und einfach. Zahlen auf der Lichtung (10 % schneller, 2 s länger) merkt man nicht. Deshalb wirken die Boni fast nur an drei Orten:

| Ort | Was der Bonus tut | Warum man ihn merkt |
|---|---|---|
| **Tank** | bringt Energie | Funke fliegt in die Tankanzeige, mit Bild von Tier oder Forscher |
| **Reling** | ändert die Wahl: dritte Karte, Nacht- und Flusslichtungen, Varianten sichtbar | man sieht Möglichkeiten, die man sonst nicht hätte |
| **Beute** | mehr Fundstellen, mehr Chance auf Seltenes | es liegt mehr auf der Karte |

- **Tankanzeige im HUD** mit Markierung „nächster Sprung“. Die Spannung im Durchlauf: „Schaffe ich noch einen Sprung?“
- Jeder Bonus zeigt sichtbar, wenn er auslöst (wie die Segen in Hades).
- **Wenige, kräftige Boni:** etwa 8 Arten-Boni und 10–12 Nebeneigenschaften.

### 3b.3 Faszination und Forscher (entschieden)
- Abgegebene Tiere machen die Zuflucht berühmt (**Ansehen**, 3b.10). An Schwellen kommt ein **Brief mit 3 Bewerbern**, man wählt einen. Die Forscher leben in der Zuflucht und kommentieren die Tiere (sie ersetzen die Besucher aus dem Zoo).
- **Die Forscher sind die Crew-Plätze.** Jeder hat eine **Seltenheit**, ein **Fachgebiet** und **Forschungspunkte**. Ihm ordnet man Tiere seines Fachgebiets zu, bis die Punkte verbraucht sind:

| Forscher | Punkte am Anfang | höchstens |
|---|---|---|
| normal | 2 | 4 |
| selten | 3 | 5 |
| episch | 4 | 6 |

Forscher steigen mit ihren Fahrten auf (3b.12 A1). Idee für später: eigene Eigenschaft je Forscher, Koryphäe mit 5 Punkten.

- Tiere kosten **1 / 2 / 3 Punkte** (normal, selten, episch).
- **Startteam:** 2 schwache Forscher leben von Anfang an in der Zuflucht, fahren aber nie mit (8c.1). Prof. Noah ist kein Forscher (3b.7).
- **Das erste epische Tier ist eine Weltsensation:** Nach der Rückkehr kommt garantiert ein Forscher seines Fachgebiets (im nächsten Brief). In diesem Brief sind alle Bewerber mindestens selten (blau, 3 Punkte), damit Farbe und Rauten zusammenpassen.
- **Plätze auf der Arche:** einer von Anfang an, jeder Endling schaltet einen weiteren frei (3b.12 A2).

### 3b.4 Fachgebiete (entschieden)
Jedes Fachgebiet steht für etwas, das lässt sich in einem Satz erklären („Die Reptilienforscherin bringt dich weiter, der Vogelkundler gibt dir mehr Auswahl“):

| Fachgebiet | Tiere | steht für |
|---|---|---|
| **Reptilien** | Riesenschildkröte, Riesenskink | Tiefe und Energie |
| **Vögel** | Dodo, Rotralle, Breitschnabelpapagei | Wahl und Funde |
| **Säugetiere** | Kleiner Flughund, Riesenlemur, Zwergflusspferd | Zugang und Platz |

- Bei neuen Arten auf eine gute Aufteilung achten. Reptilien haben bisher nur 2 Arten, die nächste Epoche sollte dort ausgleichen.
- **Bewerber nach Arten gewichtet** (Andre, 10. Dezember 2026): Das Fachgebiet eines zufälligen Bewerbers kommt so oft, wie es Arten dazu in den offenen Biomen gibt (Endlinge zählen nicht). Am Anfang (Inseln) also Reptilien 2 : Vögel 3 : Säugetiere 3, mit der Eiszeit 2 : 3 : 5. Australien soll später mehr Reptilien bringen (Megalania, Quinkana, Meiolania). Bewerber zu einem abgegebenen Tier haben immer dessen Fachgebiet.

### 3b.5 Die Tiere sind die Items (Bionik)
Ein Forscher **studiert** ein Tier, und Prof. Noah baut aus dem Gelernten ein Modul für den Durchlauf. So ist der Bonus glaubwürdig und nebenbei echtes Tierwissen.

**Starke Arten-Boni (entschieden, Andre fand alle gut):**

| Tier | Was man an ihm lernt | Arten-Bonus |
|---|---|---|
| Riesenschildkröte | wird über 150 Jahre alt | Langlebiger Zeitkern: +1 Sprung |
| Riesenskink | tankt Wärme in der Sonne | Solarsegel: Lichtungen mit Sonne geben Energie |
| Rotralle | flink, entdeckt alles zuerst | Späherin: dritte Karte an der Reling |
| Dodo | pickt Samen aus dem Boden | Spürsinn: eine Fundstelle mehr je Lichtung |
| Breitschnabelpapagei | ahmt Stimmen nach | mehr seltene Tiere (3b.9) |
| Zwergflusspferd | tritt Pfade und Rinnen durch Ufer und Sumpf | **Flusspfad:** Sprünge zu Fluss-Lichtungen kosten weniger (siehe unten) |
| Kleiner Flughund | fliegt nachts weit, findet Früchte am Geruch | **Nachtflug:** findet Hinweise auf den Endling (siehe unten) |
| Riesenlemur | markiert seine Wege mit Duft | **Duftmarke:** die Spur zum Endling bleibt warm (siehe unten) |

**Säugetiere (entschieden 5. Dezember 2026, Andre; Zahlen Schätzwerte):** Flughund und Lemur helfen bei der Spur zum Endling (4.8), das Flusspferd bei der Kartenwahl. Wer einen Endling jagen will, nimmt einen Säugetierforscher mit.

| Art | Bonus | I | II | III |
|---|---|---|---|---|
| Kleiner Flughund | **Nachtflug:** Hinweise finden | bei 20 % der Wahlen an der Reling haben beide Karten einen Hinweis | 35 % | der Durchlauf startet mit 1 Hinweis |
| Riesenlemur | **Duftmarke:** die Spur bleibt warm | mit leerem Tank bleibt die Hälfte der Hinweise für den nächsten Durchlauf | alle | alle und +1 |
| Zwergflusspferd | **Flusspfad:** günstiger an den Fluss | Sprung zu Fluss-Lichtungen −1 | −2 | −3 |

- **Gebaut 9. Dezember 2026:** Werte in `SPECIES_BONUS`, Wirkung in `crewBoni` (`clueBoth`, `clueStart`, `warmKeep`, `warmPlus`, `endJump`). Nachtflug III = 35 % **und** Start mit 1 Hinweis. Flusspfad: Fluss-Karten zeigen „Flusspfad: Sprung N“, „Hinfliegen“ prüft die Kosten je Karte (`costOf`), der Durchlauf ist erst vorbei, wenn auch ein Fluss-Sprung nicht mehr geht (`minCost`); reicht die Energie nur noch dafür, liegt sicher eine Fluss-Karte an der Reling (`rollCards`). Duftmarke: beim Heimflug ohne Endling (Tank leer, Heimfliegen, Abbruch) merkt sich `endRun` (JumpScene) die Hinweise, `startRun` legt sie dazu.
- **Flusspfad umgebaut (Andre, 9. Dezember 2026):** „Sprung zum Endling −2 / −4 / kostenlos“ war zu schwach (nach dem Endling verfällt übrige Energie ohnehin, hilft also nur, wenn es knapp ist; die Schildkröte gibt immer +2 / +4 / +6). Jetzt **jeder Sprung zu „Fluss & Mangrove“ −1 / −2 / −3**: wirkt in jedem Durchlauf und gibt der Kartenwahl einen Grund. Gehört damit nicht mehr zur Spur. Nur der Fluss, nicht der Traumstrand mit Lagune.
- **Ohne Lemur bleibt nichts (entschieden, Andre, 9. Dezember 2026):** ersetzt „ohne Lemur bleibt 1 Hinweis“. Lemur I: 1 bleibt, II: alle, III: alle +1 (höchstens 3). „Spur bleibt warm“ in 4.8 gibt es damit nur über den Lemur.
- Flughund III und Lemur III zusammen bringen schnell in jedem Durchlauf eine Endling-Karte. Gewollt (Ziel einer guten Crew); falls zu stark, Flughund III auf 50 % statt Start-Hinweis.

**Seltenheit bestimmt Stufe und Nebeneigenschaften (Andre):** Jedes Tier ist individuell wie ein Item im Rollenspiel.
- **normal:** Arten-Bonus Stufe I, 0–1 schwache Nebeneigenschaft
- **selten:** Stufe II, 2 Nebeneigenschaften
- **episch:** Stufe III, 3 Nebeneigenschaften, eine davon stark

**Nebeneigenschaften (gebaut, Werte in 3b.12 B2):** Bernsteinnase, Glückspilz, Sanftmut, Gründlich, Strahlend, Wetterfest. Ideen für später: Sonnenkind, Zutraulich (Freundschaft wächst schneller).

**Kein Aufaddieren (entschieden, vorerst):** Gleiche Arten-Boni zählen nur einmal, es gilt der stärkste. Später vielleicht ändern, je nachdem, ob es genug sinnvolle Boni gibt oder nur wenige, die man verbessern möchte.

### 3b.6 Jeder Fang zählt
Auch normale Tiere sind nicht unbrauchbar:
1. **Partner-Zufluchten (Andre: gut):** Tiere an Schutzgebiete in aller Welt abgeben. Das bringt **Ansehen**. Ansehen sorgt dafür, dass sich bessere Forscher bewerben, und hat vielleicht später weitere Effekte. Damit hat die Masse an normalen Tieren dauerhaft einen Nutzen.
2. **Am Anfang die Crew:** Sie kosten nur 1 Punkt, verschiedene normale Tiere füllen die ersten Forscher.
3. Ein normales Tier mit guter Nebeneigenschaft ist ein kleiner Glücksfund.
- Vorschlag für später: **Gruppenforschung** (der Bonus wird stärker, je mehr Artgenossen in der Zuflucht leben).
- **Entschieden (5. Dezember 2026, Andre): nur das Abgeben bringt Ansehen**, siehe 3b.10.

### 3b.7 Im Spiel: Schritt 1, Tank und Tiefe (5. Dezember 2026, Schätzwerte)
Reihenfolge der Schritte (mit Andre): 1 Tank und Tiefe → 2 Fundstellen und Bernstein → 3 Tiere als Items und Speichern (vorher Eigenschaften festlegen) → 4 Forscher und Crew. Die Säugetier-Boni sind gebaut (3b.5).
- **Kein festes Ende mehr:** Der Run startet mit **8 Zeitenergie**. Der Sprung zur n-ten Lichtung kostet **2,5 × n, gerundet** (3, 5, 8, 10), **ab Lichtung 5 immer steiler** (14, 18, 23, 29, 35, 41 …; 10. Dezember 2026, Andre: mit frühen Boni lief man sonst sehr tief und hatte fast 40 im Tank, gute Läufe enden jetzt bei 7–9), bezahlt bei der Wahl der Karte. Zuerst kostete er n, dann 1,5 × n; beides gab zu viel Energie (Andre schaffte mit 1,5 × n im ersten Anlauf 8 Lichtungen, ohne Bernstein zu suchen). **Ziel: etwa 4 Lichtungen zum Einstieg**, mehr erst mit besserer Ausrüstung (Forscher, Werkstatt). Belohnungen bleiben gleich. Reicht der Tank nicht für den nächsten Sprung, kommt die Schlusstafel „Der Tank ist leer“ mit erreichter Lichtung, Rekord und geretteten Tieren.
- **Nachschub auf der Lichtung:** sanfter Fang **+1** (das Tier wurde vorher nie aufgeschreckt), Lichtung komplett **+1** (beim Hochfahren), seltenes Tier **+1**, episches **+2** (war +3, 7. Dezember 2026 gesenkt).
- **Was als Aufschrecken zählt (`a.spooked`):** jede Reaktion auf Krach (außer den Lemur vom Baum zu holen, das ist seine Hürde), Skink flieht, Schildkröte zieht sich zurück, Lemur flüchtet zurück auf den Baum, Flusspferd erschrickt, Papageien-Alarm. Die Flucht der Ralle vor Ivy ist ihre Hürde und zählt nicht.
- **Rotes „!“ nur fürs Aufschrecken** (Andre, 10. Dezember 2026): Es erscheint genau in dem Moment, in dem ein Tier den sanften Fang verliert (`a.spooked` wird wahr, `markT`), sonst nie. Reaktionen ohne Folgen (Lemur weigert sich oder kommt herunter, Flughund-Zank, Mammut-Kreis, weggelocktes Mammut geht zurück) zeigen kein Zeichen; Panzer und Mammut-Kreis behalten nur ihren ablaufenden Ring.
- **Tiefe lohnt sich:** Die Chance auf seltene und epische Tiere steigt je Lichtung (Faktor, `variantOdds`; heute +8 %, 3b.12 A4).
- **Tank oben rechts** (`src/ui/tank.js`): Bernstein-Symbol, Zahl, Balken mit einem Strich je Einheit und einer Marke für den nächsten Sprung (grün: reicht, Koralle: reicht nicht). Funken steigen am Tier auf („+1 sanft“) und fliegen in den Tank. Beim ersten sanften Fang erklärt Prof. Noah es einmal. Derselbe Tank steht auf der Kartenwahl, daneben der Rekord.
- **Rekord** wird gespeichert.
- Rechnung (Kosten 2,5 × n, Start 8): Andres erster Lauf ergab etwa 7 Energie je Lichtung (fast alles sanft, ohne gezielte Bernsteinsuche); damit reicht es bis Lichtung 4. Etwa 4 je Lichtung (unsauber) reicht bis 3, etwa 9 (alles sanft und Bernstein) bis 5, mit Glück (epische Tiere, Bernstein mit Insekt) bis 6.
- **Keine Tank-Obergrenze (10. Dezember 2026, Andre):** Überlegt, eine Obergrenze (etwa 30, bei Quinn ausbaubar) mit Überlauf in den Rucksack einzubauen. Verworfen, weil der Rucksack mit Boni schnell bei 20 ist und Überschuss dann einfach verfallen würde (frustrierend). Erst die steileren Kosten ab Lichtung 5 ausprobieren.
- Testen: `?energy=20` setzt den Starttank. Werte in `src/expedition.js` (`START_ENERGY`, `jumpCost`, `GAIN`, `DEPTH_ODDS`).
- **Seltenes am Anfang seltener (Andre, 7. Dezember 2026):** Im ersten frischen Durchlauf kamen 1 episches und 6–7 seltene Tiere, zu viele. Jetzt steigt der Anteil über die ersten 5 Lichtungen an (`RAMP` in `src/expedition.js`): selten 3,75 / 6,75 / 9,75 / 12,75 / 15 %, episch 0 / 0 / 1 / 2 / 3 %, danach wie bisher +8 % je Lichtung. Die Karte „seltenes Tier“ gibt es erst ab der 2. Lichtung, als episches erst ab der 3.
- **Prof. Noah ist kein Forscher mehr (Andre, 7. Dezember 2026):** Er steuert die Arche und funkt, sitzt aber auf keinem Platz und trägt keine Tiere. Sonst war der erste eingestellte Forscher sinnlos (Noah belegte den einzigen Platz und war mit „Fachgebiet: alle“ und 5 Punkten stärker). Das Team startet leer; der erste Durchlauf ist nur Fangen, erst mit dem ersten Forscher wirken Tiere als Boni. Alte Spielstände: Noah verlässt Team und Platz, seine Tiere werden frei. Ohne Forscher holt Hilde die Tiere bei der Ankunft ab. Ansehen-Schwellen dafür höher: 12 / 18 / 26 / 36 / 50 (war 8 / 14 / 22 / 32 / 45), damit der erste Durchlauf meist genau einen Forscher bringt.

### 3b.8 Im Spiel: Schritt 2, Fundstellen und Bernstein (5. Dezember 2026, Schätzwerte)
- **0–3 Erdhügel je Lichtung** (Andre: mehr Zufall, auch mal keiner), nur im Durchlauf. Freie Stellen an Land, weg von Plattform, Tieren und voneinander, nicht im hohen Gras, für Ivy erreichbar (`placeFinds`).
- **Hinweis:** heller Erdhügel mit Kieseln, alle paar Sekunden glitzert es darin. Beim ersten Hügel in der Nähe sagt Prof. Noah: „In dem Erdhügel glitzert etwas!“
- **Graben:** Kontext-Aktion „Graben“ (E oder Knopf, Spaten-Symbol), etwa 2 Sekunden. Eigene Bewegung `girl-dig` (`dig` in `stil-tests/girl.cjs`, 24 Bilder = ein Stich): Ivy geht in die Hocke, beugt sich weit vor und sticht mit einer kleinen Handschaufel (Multi-Werkzeug von Prof. Noah) in den Hügel, hebt einen Erdbrocken heraus; der Futterbeutel verschwindet dabei aus der Hand. Erde fliegt. Danach bleibt ein Loch mit Aushub, der Fund steigt auf und fliegt als Funke in den Tank.
- **Gebaut ist bisher nur Bernstein:** klein +1 (70 %), groß +2 (25 %), mit Insekt +4 (5 %).
- **Dazu kommen Fossilien und Glitzerwürmer (entschieden 29. Dezember 2026, Andre; noch nicht gebaut).** Beide gibt es manchmal **zusätzlich** zum Bernstein, nie statt ihm, sonst fehlt Energie im Tank. Mehr kommt nicht in die Hügel:

  | Fund | Wofür | Wie oft (Schätzung) |
  |---|---|---|
  | Bernstein | Tank, tiefer reisen | jeder Hügel |
  | **Fossil** | Expeditionen mit Vanessa (7.0c) | offen, im Spiel einstellen |
  | **Glitzerwurm** | bessere Fische (5.7) | etwa jeder 5. Hügel |

  - **Fossilien gibt es in allen Biomen**, normal (zählt 1), selten blau (2), episch lila (5).
  - **Gezielte Fossiliensuche ist gewollt:** Wer Fossilien will, richtet Begleiter und Boni darauf aus. Der **Dodo** bringt mehr Hügel, der **Robo-Hund** buddelt an der versteckten Stelle oft ein Fossil aus (4.9), der **Glückspilz** macht blaue und lila Fossilien häufiger (Werte offen). Richtwert: gezielt etwa doppelt so schnell. Ohne Ausrichtung kommt man auch ans Ziel, nur langsamer.
  - **Reserve, erst wenn beim Testen zu wenig zusammenkommt:** ein Werkstatt-Gegenstand für mehr Fossilien, am besten sichtbar, z. B. ein Geologenhammer als Geschenk von Vanessa nach der ersten Expedition.
- Code: `src/finds.js`, Testen: `?finds=3` legt die Zahl fest.
- **Kein Absuchen (entschieden 5. Dezember 2026, Andre):** Wer nicht weiß, wie viele Hügel es gibt, läuft aus Unsicherheit die ganze Karte ab. Das macht keinen Spaß. Grundregel für alle Lichtungen: **Was man nicht sieht, gibt es nicht.** Nichts ist so versteckt, dass man es ohne Hilfsmittel suchen müsste.
  - **Zahl im HUD** gleich beim Ankommen, unter dem Tank: Erdhügel-Symbol mit „0 / 2“. Bei „0 / 0“ weiß man sofort, dass es nichts zu suchen gibt.
  - **Glitzern aus größerer Entfernung sichtbar**, damit man die Hügel meist nebenbei beim Tierefangen entdeckt.
  - **Pfeile nach dem letzten Tier:** Sind alle Tiere gerettet, zeigen Pfeile am Bildschirmrand auf die übrigen Hügel. Kein letzter Kontrollgang vor dem Abflug.
  - Der Dodo-Bonus erhöht die Zahl; sie steht dann ebenfalls im HUD. Die versteckte Stelle des Robo-Hunds (4.9) zählt nicht mit, sie ist ein Extra.

### 3b.9 Im Spiel: Schritt 3, Tiere als Items und Prof. Noah (5. Dezember 2026, Schätzwerte)
- **Speichern:** Jedes gerettete Tier kommt beim Abschluss der Lichtung in die Sammlung (`localStorage`, `src/collection.js`), mit Art, Variante, Stufe (normal, selten, episch) und ausgewürfelten Nebeneigenschaften.
- **Würfeln:** normal 50 % keine, 50 % eine schwache; selten 2 schwache; episch 3, davon eine stark; nie doppelt an einem Tier.
- **Startteam (ergänzt 9. Dezember 2026, 8c.1):** Von Anfang an leben **2 Forscher** in der Zuflucht (1–2 Punkte). Sie studieren die behaltenen Tiere und machen Wissen, gehören aber nie zur Crew und fahren nie mit. Weitere Crew-Mitglieder sind nur selbst eingestellte Bewerber (3b.10).
- **Arten-Boni (I / II / III):** Schildkröte Tank +2 / +4 / +6; Skink Lichtung mit Sonne beim Ankommen +1 / +2 / +3; Dodo +1 Erdhügel / +1 und großer Bernstein +15 Prozentpunkte / +2; Ralle +1 / +2 Würfel / immer 3 Karten; Papagei +3 / +5 / +8 % seltene Tiere (zu 4/5 selten, 1/5 episch). Säugetiere siehe 3b.5. Gleiche Art zählt nur einmal (der stärkste).
- **Nebeneigenschaften:** Stufen 1–3, siehe 3b.12 B.
- Der Papagei-Bonus „Karten zeigen versteckte seltene Tiere“ wurde verworfen (schwer zu erklären); stattdessen mehr Seltenes.
- Die Crew-Boni gelten fest für den ganzen Durchlauf (`exp.boni`). Die Funken zeigen die Summe (z. B. sanfter Fang mit Sanftmut +2); Skink und Wetterfest geben einen eigenen Funken beim Ankommen.
- Testen: `?gift` schenkt einmal 8 Tiere (3 normal, 3 selten, 2 episch), `?wipe` vergisst die Sammlung.

### 3b.10 Plan: Schritt 4, Partner-Zufluchten und Bewerbungen (entschieden 5. Dezember 2026, Andre)
- **Ergänzt 9. Dezember 2026:** Startteam aus 2 Forschern (nur Zuflucht, nie Crew) und der erste Brief sofort bei der ersten Abgabe, siehe 8c.1.
- **Geschichte:** Die Zuflucht liegt abgelegen und versteckt, damit die Tiere Ruhe haben. Die Welt erfährt nichts von ihnen. Erst wenn eine Partner-Zuflucht ein Tier zeigt (ein lebender Dodo in Mauritius), wird es zur Weltsensation, und Forscher wollen wissen, woher er kommt. **Deshalb bringt nur das Abgeben Ansehen**, nicht das Behalten. Einer der Bewerber hat sicher das Fachgebiet des abgegebenen Tiers (die Zeile „Hat dein Tier gesehen“ auf der Karte ist seit 25. Dezember 2026 raus, sie verwirrte nur).
- **Vorschlag:** Die erste Variante einer Art möchte in der Zuflucht bleiben (Sammlung), abgegeben werden vor allem doppelte.
- **Ansehen je Tier (Schätzwerte):** normal 1, selten 4, episch 10.
- **Schwellen steigen:** erster Brief bei 1 (8c.1), dann 12, 18, 26, 36, 50 … Die Pinnwand hängt in der Höhle und zeigt nur Bewerbungen (7.0).
- **Wahl 1 aus 3:** Jeder Brief bringt 3 Bewerber, man nimmt einen, die anderen sind weg. Ab und zu eine Überraschung (seltener Forscher mit 5 Punkten). Die Seltenheit der Bewerber steigt mit der Zahl der Briefe.
- **Forscher-Team:** Angenommene Forscher ziehen in die Zuflucht, das Team wächst. Die Zuflucht hat keine Grenze, die Arche begrenzte Plätze (3b.12 A2); vor jeder Expedition wählt man, wer mitfährt.
- Das erste epische Tier bringt weiterhin garantiert einen Forscher seines Fachgebiets mit mindestens 3 Punkten (3b.3).

### 3b.11 Offen
- Die Aufgaben der Tiere in der Zuflucht (Stationen) kommen später (Andre).
- Wie viel Energie je Seltenheit, Sprungkosten, Tankgröße: beim Bauen ausprobieren.

### 3b.12 Gegen das frühe Plateau (entschieden und eingebaut 7. Dezember 2026, Andre: A und B so)
**Im Code:** `src/collection.js` (`R_POINTS`, `R_MAX`, `XP_STEPS`, `gainXp`, `TRAITS`, `TRAIT_LV`, `rollTraits`, `isBest`), `src/expedition.js` (`DEPTH_ODDS`, `gainXp` in `finishClearing`), Anzeige in `src/ui/refugePanel.js` (Stufen-Rauten, „▲ Besser“, Erfahrung unter den Punkten), Aufstieg sagt Prof. Noah bei der Rückkehr an (`tellLevelUps` in `src/scenes/RefugeScene.js`). Die Bewerber im Brief nach dem ersten epischen Tier haben mindestens 3 Punkte, damit es zu ihnen passt.
**Beobachtung (Andre):** Nach 2–3 Durchläufen hat man genug epische Tiere, um sich voll auszurüsten. Danach spürt man kaum noch eine Verbesserung.

**Ursachen:**
1. Je Art zählt nur das beste Tier. Eine epische Schildkröte ist schon das Maximum.
2. Alle epischen Tiere sind fast gleich gut (3 Eigenschaften, eine stark, feste Werte). Ein zweites episches Tier derselben Art bringt nichts Neues.
3. Die Schleife verstärkt sich selbst: Epische Tiere bringen viel Wissen (6, im passenden Fachgebiet 12). Damit baut Quinn schnell Plätze und Zeitkern, man kommt tiefer, und dort wird Seltenes noch häufiger (+12 % je Lichtung, dazu der Papagei).

**Ziel:** Die Crew wird über etwa 15–20 Durchläufe spürbar besser, nicht über 3. Danach gibt es immer noch das bessere Exemplar zu finden.

#### A. Der Engpass sind die Forscher, nicht die Tiere
**A1. Forscher steigen mit ihren Fahrten auf.** Neue Forscher haben weniger Punkte als jetzt. Ein Forscher sammelt Erfahrung mit jeder Lichtung, auf der er mitfährt. An Schwellen bekommt er +1 Punkt. Bei der Rückkehr gibt es dann einen kleinen Moment: Der Forscher steht am Steg, „+1 Punkt“, und sein Bild bekommt einen Streifen mehr.

| Forscher | Punkte am Anfang (jetzt) | höchstens |
|---|---|---|
| normal | 2 (3) | 4 |
| selten | 3 (4) | 5 |
| episch | 4 (5) | 6 |

- Schwellen in Lichtungen (gezählt über alle Fahrten): **+1 nach 5, +1 nach 15, +1 nach 30** (gekappt beim Höchstwert).
- Folge: Ein episches Tier (3 Punkte) passt am Anfang nur zu einem seltenen oder epischen Forscher.
- Ein guter Forscher wird wertvoll, weil er Erfahrung hat. Es lohnt sich, ihn lange mitzunehmen.

**A2. Plätze auf der Arche teurer** (Wissen bei Quinn): 2. Platz 25 → **45**, 3. Platz 60 → **120**. Der Zeitkern bleibt (15 / 40). **Geändert (Andre, 8. Dezember 2026):** Quinn baut nur noch den 2. Platz (45), den 3. bringt das erste Endling-Ei. Höchstens 3 Plätze; wer den 3. bei Quinn schon gebaut hatte, bekommt die 120 Wissen zurück. **Geändert (Andre, 9. Dezember 2026):** Quinn baut **keine Plätze mehr**, sie sind zu mächtig und entwerteten die Endlinge. Einer von Anfang an, **jeder Endling schaltet einen weiteren frei** (Elefantenvogel den 2., der Eiszeit-Endling den 3.). Wer den 2. bei Quinn gebaut hatte, bekommt die 45 Wissen zurück. Auf der Tafel ist der nächste Platz gesperrt zu sehen („Ein Endling schaltet ihn frei“).

**A3. Stufe III flacher.** Die Stufen bleiben spürbar, aber Stufe III verdoppelt nicht mehr alles:

| Art | jetzt I / II / III | neu |
|---|---|---|
| Schildkröte (Tank) | +3 / +5 / +8 | +2 / +4 / +6 |
| Skink (Sonne) | +2 / +3 / +5 | +1 / +2 / +3 (seit 23. Dezember 2026 wieder +2 / +4 / +6: löst nur auf etwa 35 % der Lichtungen aus) |
| Papagei (mehr Seltenes) | +5 / +8 / +12 % | +3 / +5 / +8 % |
| Dodo, Ralle | bleiben (Hügel, Würfel, Karten sind ohnehin ganze Schritte) | |

**A4. Seltenes in der Tiefe langsamer:** +12 % je Lichtung → **+8 %**.

**A5. Überzählige epische Tiere haben einen Nutzen:** Sie werden abgegeben (Ansehen 10, 3b.10). Das bringt Briefe und damit bessere Forscher. Daran ändert sich nichts. Weil jetzt Forscher der Engpass sind, ist das Abgeben ein echter Weg nach vorn und kein Wegwerfen.

#### B. Seltenheit ist erst der Anfang: Qualität würfeln
**B1. Jede Nebeneigenschaft hat eine Stufe 1–3** statt schwach/stark. Auf der Karte stehen 1–3 Punkte neben dem Namen.

| Tier | Zahl der Eigenschaften | Stufe 1 / 2 / 3 |
|---|---|---|
| normal | 50 % keine, sonst 1 | 85 / 15 / 0 % |
| selten | 2 | 65 / 30 / 5 % |
| episch | 3, mindestens eine auf Stufe 2 | 45 / 40 / 15 % |

- Ungefähre Häufigkeit bei epischen Tieren: eine Stufe 3 in etwa jedem dritten (39 %), zwei in etwa jedem 16. (6 %), drei in etwa jedem 300. (0,3 %). Das „perfekte“ Tier bleibt ein seltener Glücksfund.
- Ein seltenes Tier mit einer Stufe 3 kann bei den Eigenschaften besser sein als ein schwaches episches. Das epische hat dafür den Arten-Bonus III.

**B2. Werte je Stufe:**

| Eigenschaft | Stufe 1 | Stufe 2 | Stufe 3 |
|---|---|---|---|
| Bernsteinnase | großer +1 | Bernstein +1 | +1, großer +2 |
| Glückspilz | Insekt ×3 | ×6 | ×10 |
| Sanftmut | jeder 3. sanfte Fang +1 | jeder 2. | jeder |
| Gründlich | alle gerettet +1 | +2 | +3 |
| Strahlend | episch +1 | selten +1, episch +1 | selten +1, episch +2 |
| Wetterfest | Regen, Nebel oder Schnee +2 | +3 | +5 (war +1 / +2 / +3, angehoben 23. Dezember 2026) |

- Eigenschaften zählen weiter zusammen (mehrere Tiere mit Bernsteinnase), **außer Strahlend** (nur die stärkste, seit 7. Dezember 2026), **Bernsteinnase** (nur die beste Stufe, seit 23. Dezember 2026: sie war bedingungslos und schlug sonst sogar Arten-Boni wie den Pika III; Glückspilz dafür von ×2/3/4 auf ×3/6/10, damit er im Schnitt etwa so viel bringt wie Gründlich) **und Sanftmut** (die beste Stufe zählt; zwei auf Stufe 1 = Stufe 2). Glückspilz soll später auch blaue und lila Fossilien häufiger machen (29. Dezember 2026, Andre, siehe 3b.8).

**B3. Vergleich sofort sichtbar:** Bei der Rückkehr (behalten oder abgeben) zeigt ein neues Tier ein grünes „▲ Besser“, wenn es besser ist als alle Tiere derselben Art, die man schon hat: höhere Seltenheit, oder gleiche Seltenheit und eine höhere Summe der Stufen. Beim ersten Tier einer Art erscheint es nicht. So merkt man auch im 15. Durchlauf: „Die hier ist besser als meine!“

**B4. Alte Spielstände:** schwach wird Stufe 1, stark wird Stufe 3. Forscher behalten ihre Punkte (A1 gilt nur für neue).

#### Grobe Rechnung (Schätzung)
- Durchlauf 1–3: ein Platz, der erste Forscher aus einem Brief.
- Mit dem ersten Endling-Ei der 2. Platz, Forscher auf 3–4 Punkten.
- Mit dem Eiszeit-Endling der 3. Platz.
- Ab etwa Durchlauf 15–20: die Crew ist breit aufgestellt. Danach geht es um Tiere mit Stufe 3 und um den Endling (4.8).

### 3b.12b Laufbahn der Forscher: Titel, Eigenschaft, Ruhestand (Andre, 23. Dezember 2026; gebaut am selben Tag, nicht committet)
**Gebaut:** `src/collection.js` (`CAREER`, `stageOf`, `PERKS`, `perkChoices`, `setPerk`, `costFor`, `fieldFits` mit Allrounder, `gainXp(depth)` mit `xpGain`, Tiefe und Lieblingstier, `retireDue` in `beginStay`, Schüler in `applicants`), `src/expedition.js` (`breathReady`, `canJump`, `leaveCards`, `useSecond`), `src/ui/routePanel.js` (Knopf „Zweite Chance“, Taste Z; „Einer geht noch!“), **Tafel nach der Expedition** `src/ui/careerPanel.js` (Andre: Erfahrungsbalken füllen sich sichtbar, Aufstiege springen auf, Eigenschaft wird dort gewählt, Pflicht vor „Weiter“; Antippen überspringt), Laufbahn-Balken 0–45 mit Marken und Titel-Schild in allen Forscher-Karten (`careerBar`, `xpHtml` in refugePanel.js), Ruheständler als eigene Gruppe auf der Pinnwand. Figuren: Kittel als eingefärbte Ebene `wcoat-<Bewegung>` (stil-tests/worker.cjs `coatMask` mit SVG-Filter `coatKey`, RefugeScene `coatLayer`), Ruheständler `r<Id>R` (Mantel, großer Sonnenhut, nur Laufen/Stehen/Fernglas), Porträts `rportraits` mit 5 Zeilen (Stufe 0–3, Ruhestand).
**Titel (geschlechtsneutral, statt Assistent/Forscher/Expertin):** Neuling, Spürnase, Profi, Koryphäe; Ruhestand.
**Gegen Überbevölkerung (Andre, 23. Dezember 2026, gebaut):** höchstens **6 aktive Forscher** (`TEAM_MAX`, ohne Startteam und Ruheständler; Anzeige „4 / 6“ an der Pinnwand). Ist das Team voll, fragt die Pinnwand beim Annehmen eines Bewerbers, wer dafür vorzeitig in den Ruhestand geht (`retireNow`, auch er bringt seinen Schüler). Höchstens **2 Ruheständler** wohnen in der Zuflucht (`RETIRED_MAX`); kommt ein dritter dazu, zieht der älteste als Berater an eine Partner-Zuflucht (`moveOut`, `coll.alumni`): keine Figur mehr, studiert nicht mehr, bleibt mit „Jetzt Berater in …“ in der Ahnengalerie der Pinnwand; die Tafel nach der Expedition sagt es an.
**Abweichung:** Ruheständler haben keinen festen Ehrenplatz, sie leben weiter in den Habitaten und schauen mit dem Fernglas zu (studieren also weiter wie bisher); ihre Erfolge (Lichtungen, tiefste, Liebling) stehen auf ihrer Karte an der Pinnwand.
**Warum:** Leveln mögen die Leute, aber die Boni sollen nicht stärker werden. Tiere werden **nicht** gelevelt: Sie sind Items, ihr Reiz ist das bessere Exemplar (3b.12 B3); ein hochgelevelter Altbestand würde jeden Neufund entwerten. Forscher findet man nicht, man behält sie, deshalb leveln sie. Mehr Wissen je Stufe wäre nur eine Zahl (verworfen). Der Ruhestand sorgt dafür, dass durchrotiert wird.

**Laufbahn** (Lichtungen über alle Fahrten, wie A1). **Seit 26. Dezember 2026 (3b.17):** Stufen nach Erfahrung (je Lichtung 1 / 2 / 3 nach Biom), Marken 5 / 25 / 60; nur der Ruhestand zählt weiter 45 Lichtungen. Die Tabelle zeigt den alten Stand:

| Lichtungen | Titel | Was passiert |
|---|---|---|
| 0 | Assistent | Start |
| 5 | Forscher | +1 Punkt (A1) |
| 15 | Expertin | **Eigenschaft wählen** (1 aus 2, unten) |
| 30 | Koryphäe | +1 Punkt (A1) |
| 45 | – | Ankündigung: „Das wird meine letzte Fahrt.“ |
| nach dieser Fahrt | im Ruhestand | verlässt die Crew, bleibt in der Zuflucht |

- Jede Stufe ist **am Aussehen sichtbar**. Der Aufstieg kommt bei der Rückkehr wie bisher (`tellLevelUps`).
- **Aussehen entschieden (Andre, 23. Dezember 2026): Entwurf A4** (stil-tests/forscher-stufen.cjs, `V2.A4`, Bild forscher-stufen-2.png). Kittelfarbe je Stufe: weiß → hellgrau (#E6E8E6) → taubenblau (#AFC0CC) → nachtblau (#3B4F63), dazu Abzeichen: Forscher Stifte in der Brusttasche, Expertin + Namensschild, Koryphäe + Brille und Rosette. **Keine Hüte** im Dienst. **Ruhestand: Sonnenhut und langer grüner Mantel** (#3F6E58) mit Halstuch, hebt sich klar von den Kitteln ab. In Spielgröße zählt vor allem die Kittelfarbe. Verworfen: Feldausrüstung, Fachgebiet-Farbe (grün/blau wie die Seltenheiten), Kleidung wechselt.
- Etwa 4–9 Lichtungen je Durchlauf: ein Forscher fährt etwa 7–10 Mal mit. Über 15–20 Durchläufe wechselt jeder Platz ein- bis zweimal.

**Forscher-Eigenschaften: Regeln (Andre: es gibt schon sehr viele Boni, nicht zu viel werden)**
- **Eine Eigenschaft je Forscher**, bei 15 Lichtungen, Wahl 1 aus 2, danach fest (nicht umwählbar, macht Forscher eigen).
- **Nur 4 neue Eigenschaften insgesamt:** eine für alle, eine je Fachgebiet. Wahl immer: die allgemeine oder die seines Fachgebiets.
- **Wirken nie auf der Lichtung** (dort wirken schon 25 Arten-Boni und 6 Nebeneigenschaften). Nur an Kartentisch (wer trägt was), Reling (Wahl) und Tafel „Tank leer“ (Tiefe).
- Höchstens einmal je Durchlauf oder dauerhaft, keine Prozente, ein Satz Erklärung. Gleiche Eigenschaften zählen nur einmal.

| Fachgebiet | Eigenschaft | Wirkung | Wo man sie merkt |
|---|---|---|---|
| alle | **Leichtes Gepäck** | Epische Tiere seines Fachgebiets kosten ihn 2 Punkte statt 3. | Kartentisch |
| Reptilien (Tiefe) | **Letzter Atem** | Einmal je Durchlauf: fehlen für den nächsten Sprung höchstens 3 Energie, springt die Arche trotzdem, danach ist der Tank leer. | statt „Tank leer“ sein Bild: „Einer geht noch!“ |
| Vögel (Wahl) | **Zweite Chance** | Einmal je Durchlauf: die nicht gewählte Karte der letzten Reling liegt an der nächsten noch einmal da (zusätzlich). Man entscheidet, wann. | Reling |
| Säugetiere (Platz) | **Allrounder** | Darf ein Tier aus einem fremden Fachgebiet tragen. | Kartentisch |

- Bewusst nicht: Arten-Stufen erhöhen (macht der Sittich), mehr Wissen, mehr Energie, mehr Seltenes, mehr Fundstellen (machen die Tiere), ein weiterer Würfel (macht die Ralle).

**Ruhestand**
- **Automatisch**, aber eine Fahrt vorher angekündigt (sonst behält jeder seinen besten Forscher und es wird nie rotiert). Abschiedsfahrt: er steht ein letztes Mal am Steg, Prof. Noah funkt dazu.
- **Schüler:** Im nächsten Brief steht sicher sein Schüler: gleiches Fachgebiet, gleiche Seltenheit, startet mit +1 Punkt. Die Eigenschaft wählt er bei 15 Lichtungen selbst. So fühlt sich Rotieren wie Belohnung an, nicht wie Verlust.
- **Ehrenplatz in der Zuflucht:** fester Ort (Bank, Veranda), kommentiert weiter die Tiere. Tafel mit gefahrenen Lichtungen, tiefster Lichtung und Lieblingstier (am längsten getragen). Mit der Zeit eine Ahnengalerie der Crew.
- Keine neuen Boni durch Ruheständler. Später vielleicht: Ruheständler übernehmen die Stationen (3b.11), erst wenn es sie gibt.
- Seine Tiere werden frei. Das Startteam (fährt nie mit) ist nicht betroffen.
- **Alte Spielstände:** bisherige Lichtungen zählen; wer schon über 45 hat, kündigt bei der nächsten Fahrt den Abschied an.

### 3b.13 Erschwernis in der Tiefe: Die Schlange macht Lärm (entschieden 7. Dezember 2026, Andre; eingebaut, Zahlen geschätzt)
**Warum so:** Erschwernisse können nur Zeitenergie kosten, und die kommt zu etwa drei Vierteln aus sanften Fängen. Mehr lauter Boden, mehr Alarmvögel oder kürzere Sohlen machen es nur zäher, denn Geduld löst sie. Zeitdruck (Störenfriede, die von selbst aufscheuchen) verstößt gegen die Grundregel. Mehr eigene Mechaniken je Karte sollen es auch nicht sein. Was bleibt, ist **eine Regel für alle Karten, die die Reihenfolge wichtig macht**: Warten hilft nicht, Nachdenken schon.
- **Laut in der Schlange:** Dodo, Schildkröte, Flusspferd, Papagei. **Scheu vor der Schlange:** Skink, Flughund, Ralle. Der Lemur ist weder noch (Krach holt ihn herunter, das ist seine Hürde).
- **Hörweite nach Tiefe:** Lichtung 1–2 still, 3–4 nur ganz nah (110 px, reicht beim Fangen mit einem lauten Tier direkt hinter Ivy), ab der 5. 150 px, +15 je Lichtung, +25 je weiterem lauten Tier, höchstens 280. Regen halbiert sie.
- **Kostet nur das „sanft“, nie das Tier:** Ein scheues Tier erschrickt höchstens einmal („!“, kein sanfter Fang, der Skink flieht einmal ins Loch), danach hat es sich an die Schlange gewöhnt. Ein Fehler in der Reihenfolge kostet also 1 Energie.
- **Die Leise-Sohlen wirken nur auf Ivy, nicht auf die Schlange** (sonst wartete man nur, bis sie wieder bereit sind).
- **Kein Zeitdruck:** Die Schlange wird im Stehen nicht leiser, scheucht aber auch nichts, solange man nicht hingeht.
- **Sichtbar (Andre: sonst passiert etwas und man weiß nicht warum):** kleine Zickzack-Kritzel links und rechts an jedem lauten Tier in der Schlange, im Takt der Schritte. 1–3 Striche je Seite zeigen, wie weit man sie hört. Ist ein scheues Tier nah (1,6 × Hörweite), werden sie warm-orange und deutlicher. Beim Erschrecken blitzen sie am Verursacher auf. Funk nur beim ersten Mal: „Zu laut! Die lauten Tiere hinter dir haben es erschreckt. Hol die leisen Tiere zuerst, die lauten zum Schluss.“
- **Die Herausforderung entsteht aus Gebautem:** Dodos fressen Futter (also früh holen), sind aber laut (also spät). Die Schildkröte beschäftigt den Makaken, ist aber laut.
- Code: `src/lineNoise.js`. Testen: `?loud=5` (als wäre es die 5. Lichtung, auch ohne Durchlauf).
- Verworfen: Makakenbande, Ratten, mehr Alarmvögel, knappe Früchte als Tiefen-Erschwernis (zu viele Einzelmechaniken), Crew-Boni abschalten (fühlt sich wie Strafe an), weniger Bernsteinhügel (wirkt im Durchlauf kaum).

---

### 3b.14 Pause für die Tiere und Abgeben, was ins Tal zieht (eingebaut 12. Dezember 2026, Andre: zum Testen)

Problem: Nach 3–4 Durchläufen hat man 2–3 epische Tiere, mehr braucht man für die wenigen Plätze nicht, und die Jagd nach besseren Tieren ist vorbei.

- **Pause statt Ruhestand (zum Testen):** Ein Tier fährt höchstens 2 Durchläufe hintereinander mit, danach ruht es 2 Durchläufe in der Zuflucht. Es wird bei der Rückkehr automatisch vom Forscher genommen; die Karte ist blass und zeigt „Ruht · noch N Durchläufe“. Während der 2. Fahrt zeigt der Forscher-Stempel „danach Pause“. Wer einen Durchlauf aussetzt, fängt wieder bei 0 an. So braucht man etwa doppelt so viele gute Tiere wie Plätze. Gilt für alle Tiere, auch benannte; der Freund als Passagier (Stufe 4) ist nicht betroffen. Zahlen: TRIPS_MAX / REST_RUNS in src/collection.js.
- **Verworfen fürs Erste:** Echter Ruhestand ins große Tal (mit Erbe/Jungtier, benannte Tiere als Mentoren). Kommt wieder auf den Tisch, falls die Pause nicht reicht.
- **Abgeben, was ins Tal zieht:** Der Knopf bei der Rückkehr gibt nicht mehr alle gewöhnlichen ab, sondern nur die gewöhnlichen, die im Gehege ihrer Art keinen Platz mehr hätten (Gehege zeigt 4/6/8, große Eiszeit-Tiere 2/3/4). Am Anfang füllt man so die Gehege, danach gehen die Doppelten weg. Solche Karten tragen den Zettel „Zieht ins Tal“ (auch seltene, die gibt der Knopf aber nicht ab).

### 3b.15 Anreise: weniger im Tank in späteren Biomen (eingebaut 12. Dezember 2026, Andre)
**Ersetzt 26. Dezember 2026 durch den Faktor auf jeden Sprung (3b.17); `TRAVEL` steht auf 0.**

Wer in die Eiszeit kommt, ist schon viel besser ausgestattet. Darum startet der Durchlauf mit weniger Zeitenergie im Tank, weil die Reise dorthin mehr verbraucht hat. Nach Freischalt-Reihenfolge, nicht nach Jahreszahl (der Beutelwolf 1936 passt sonst nicht): Inseln 0, Eiszeit −3, Australien −5, Kreidezeit −8 (Schätzwerte, `TRAVEL` in src/expedition.js). Die Tankgröße selbst bleibt gleich. Beim ersten Durchlauf in einem neuen Biom sagt Prof. Noah an der Arche einen Satz dazu („Die Reise so weit zurück hat mehr Zeitenergie gekostet, Ivy. Wir starten mit 3 weniger im Tank.“), danach nie wieder.

Damit sich die teurere Anreise trotzdem lohnt, kommen später Events und Aufträge, die gezielt Tiere aus bestimmten Biomen verlangen (Andre, 12. Dezember 2026). Bis dahin ziehen nur die neuen Arten.

### 3b.16 Sanft fangen bleibt wichtig: Energie umgeschichtet (entschieden und eingebaut 15. Dezember 2026, Andre)
- **Problem:** Mit Crew-Boni (Bernstein, Strahlend, Gründlich, Papagei) sank der Anteil sanfter Fänge an der Energie von etwa 55 % auf 20–35 %. Ein aufgeschrecktes Tier kostete nur 1 von etwa 25 Energie pro Lichtung, die einzige Schwierigkeit war so fast ausgehebelt.
- **Lösung: umschichten statt erhöhen.** Wer alles sanft fängt, bekommt etwa so viel wie vorher (spät etwa +2 pro Lichtung), die Sprungkosten bleiben. Wer aufschreckt, verliert deutlich mehr.

| Quelle | vorher | neu |
|---|---|---|
| sanfter Fang | +1 | +1 |
| Lichtung komplett | +1 | 0 (Gründlich und Durchbruch zählen weiter) |
| Lichtung komplett sanft | – | +1 (Lichtung 1–3), +2 (4–6), +3 (ab 7) |
| seltenes Tier | +1 | 0, sanft +1 |
| episches Tier | +2 | +1, sanft +2 |
| Strahlend | immer | nur bei sanftem Fang |

- Alles aufgeschreckt kostet so etwa 7–9 Energie pro Lichtung statt 5 (gut 1–2 Lichtungen weniger tief). Bernstein bleibt unverändert (Belohnung fürs Erkunden, hat mit Aufschrecken nichts zu tun).
- Code: GAIN und gentleAllGain in src/expedition.js, Funke „alle sanft!“ beim Abflug (ClearingScene). Erst testen, wie tief gute Läufe kommen; erst über Lichtung 9 die Kosten anheben.
- **Später besprechen:** Sanft-Serie (jeder sanfte Fang in Folge +1 mehr); Tiere, die nach zweimal Aufschrecken die Lichtung verlassen (verstößt gegen „man kann nicht scheitern“, wäre aber ein Hebel für tiefe Lichtungen, z. B. Australien).

### 3b.17 Biom-Stufen: jedes Biom ist ein Level höher (entschieden und eingebaut 26. Dezember 2026, Andre; Zahlen geschätzt)
**Problem (Andre):** Wer viele Insel-Durchläufe gemacht hat, kommt mit 2 starken Forschern und starken Inseltieren in die Eiszeit. Die Eiszeit war kaum teurer (nur −3 im Tank, das gleicht eine Schildkröte II schon aus), man war schnell am Powerlimit. Die Eiszeit soll sich wie ein Level höher anfühlen, und man soll die Insel-Boni **brauchen**, um sie zu schaffen. Beim Sprung nach Australien genauso.

1. **Größerer Zeitsprung kostet mehr Zeitenergie:** Jeder Sprung kostet im Biom das Vielfache: **Inseln ×1, Eiszeit ×1,4, Australien ×1,8, Kreidezeit ×2,2** (`BIOME_COST` in src/expedition.js). Ersetzt den festen Abzug bei der Anreise (3b.15, `TRAVEL` jetzt überall 0). Die Einnahmen bleiben gleich. Ein Faktor lässt sich nicht mit einem einzelnen Bonus wegkaufen und wirkt in der Tiefe am stärksten. Beim ersten Durchlauf im Biom funkt Prof. Noah einmal: „Je weiter zurück, desto mehr kostet jeder Sprung.“ (`travelMore`).
   - **Zielwert zum Einstellen:** Eine solide Insel-Crew (2 Plätze, Forscher mit 3–4 Punkten, seltene und epische Inseltiere) schafft in der Eiszeit etwa 4 Lichtungen, wie ein Neuling auf den Inseln. Eine voll ausgebaute Insel-Crew etwa 6. 8–9 erst mit Eiszeit-Tieren und dem 3. Platz. Australien entsprechend eine Stufe höher.
   - Einige Insel-Boni wirken in der Eiszeit ohnehin schwächer (Flusspfad braucht Fluss-Lichtungen, Skink braucht Sonne). Beim Einstellen beachten.
2. **Erschwernis in der Tiefe früher (offen):** Die Schlange könnte in späteren Biomen schon ab Lichtung 1 laut sein. Wird entschieden, wenn die Eiszeit im Detail umgebaut ist.
3. **Ein Biom öffnet sich mit dem Endling des vorigen** (Meilenstein statt Wissen-Schwelle): Eiszeit mit dem Elefantenvogel, Australien mit der Höhlenbärin, Kreidezeit mit der Diprotodon-Mutter (`after` in `BIOMES`, src/collection.js; offen, sobald das Junge in der Zuflucht lebt). Damit hat jeder beim Wechsel sicher den nächsten Platz auf der Arche. Gesperrte Karte in der Biomwahl: „Öffnet sich mit dem Elefantenvogel“.
   - **Übergang:** Solange der Endling davor noch nicht spielbar ist (Höhlenbärin im neuen Fangsystem, Diprotodon), gilt die alte Wissen-Schwelle (150 / 400) mit Balken. Einmal offen bleibt offen (`coll.opened`), auch für alte Spielstände, die ein Biom schon über Wissen offen hatten.
4. **Höhere Biome bringen mehr Erfahrung, die Laufbahn wird länger:** Erfahrung je Lichtung = Stufe des Bioms (**Inseln 1, Eiszeit 2, Australien 3**, `BIOME_XP`). Marken neu **Spürnase 5, Profi 25 (Eigenschaft), Koryphäe 60** (+1 Punkt bei 5 und 60; vorher 5 / 15 / 30). Der **Ruhestand zählt weiter Lichtungen** (45, `r.runs`), nicht Erfahrung. Folge: Nur auf den Inseln wird ein Forscher höchstens Profi; Koryphäe geht nur mit späteren Biomen (Eiszeit nach etwa 30 Lichtungen, Australien nach 20). Die Insel-Phase wird dadurch etwas langsamer als vorher, nicht schneller.
   - Anzeige: Balken 0–60 Erfahrung mit den drei Stufen, darunter „Fahrt 12 / 45 Lichtungen“; Tafel nach der Expedition zeigt „+2 Erfahrung“.
   - Alte Spielstände: Lichtungen werden zu `runs`, die Erfahrung wird umgerechnet (alt 5 / 15 / 30 → neu 5 / 25 / 60), niemand verliert seinen Titel.
- **Ersetzt** in 6a den Satz „keine zusätzliche Energie-Hürde für ältere Epochen“ (ohne überlieferte Begründung) und die Wissen-Schwellen; ersetzt den Tank-Abzug aus 3b.15.

## 4. Die Expedition (Roguelite)

### 4.1 Ablauf eines Durchlaufs
**Ablauf heute:** Aufbrechen am Abflug → Zeitsprung → an Deck → an der Reling 2 Karten (mit Ralle mehr), nur eine wird gespielt → Lichtung → mit dem Aufzug hoch an Deck → nächste Wahl, bis Tank und Bernstein nicht mehr reichen oder man heimfliegt. Nach drei Hinweisen liegt die Endling-Karte dabei (4.8). Verlieren kann man nicht.
- **Jede Karte zeigt:** Belohnung oben, darunter Kartentyp, Wetter und beide Arten mit Anzahl; ab der 2. Lichtung trägt eine Karte einen Hinweis.
- **Jede Lichtung hat 2 Arten mit zusammen 4–6 Tieren.** Höchstzahlen je Karte und Art in `HABITAT` (`src/maps.js`); Flughunde zählen je Paar, Papageien als ein Schwarm mit 2 zu fangen.
- **Belohnungen** (die 2 Karten haben immer verschiedene): **Wunsch-Art** (eine Art mit voller Zahl), **seltenes Tier** (ab der 2. Lichtung, in 20 % episch ab der 3.; die Variante sieht man erst auf der Lichtung), **Versorgungskapsel** (höchstens 2 je Durchlauf).
- Kartentypen wiederholen sich nicht direkt, die 2 Karten liegen möglichst auf verschiedenen Typen. Das Wetter wird je Karte gewürfelt.
- **Früher zurück:** Fehlen noch Tiere, fragt die Plattform einmal „Wirklich zurückkehren?“ (`src/ui/confirm.js`).
- Code: `src/expedition.js`, `src/ui/routePanel.js`, `clearingConfig` in `src/maps.js`.

**Kleinere Karten (4. Dezember 2026, Probe Hochgras):** Mit 4–6 Tieren waren die Karten zu groß und zu leer: viel Laufen, kaum Wechselwirkungen. Mehr Tiere sind keine Lösung (wiederholt sich, zu viele Tiere für die Zuflucht). Deshalb:
- **Etwa halbe Fläche:** Hochgras jetzt 40 statt 60 Kacheln (rund 680 statt 1300 Landkacheln), 3 kleine Plateaus, 3 Grasfelder, 1 Höhle, weniger Deko.
- **Plateaus haben einen Zweck (Andre):** Auf jedem kleinen Plateau wohnt oben ein Riesenskink (Spalte im warmen Kalk, Sonnenfelsen daneben). Schildkröten leben im Hochgras nur noch unten. Man muss also über die Rampe hinauf, und auf der kleinen Fläche ist Anschleichen wichtiger.
- **Vorrat an Plätzen statt fester Plätze:** Die Karte legt mehr mögliche Plätze an, als je gebraucht werden (Hochgras: 6 Dodos in 3 Grüppchen, 5 Schildkröten, 5 Rallen, 3 Skinke oben auf den Plateaus, 1 Lemur). Der Durchlauf wählt zufällig daraus (`placeAnimals` in `src/maps.js`). ~~Die erste Art an einem zufälligen Platz und die nächsten dazu, die zweite Art bevorzugt in der Nähe (unter 420), damit sich die Arten begegnen.~~ **Aufgehoben (Andre, 24. Dezember 2026):** Mit Sichtkegeln wurde es zu unübersichtlich, wenn Tiere dicht beieinander stehen. Jetzt keine Abstandsregeln mehr, weder nah noch weit: `randomPick` wählt die Plätze einfach zufällig aus dem Vorrat.
- **Alle Kartentypen klein, je 4 Inseln (4. Dezember 2026, Andre: „Mapgröße passt“):** Strand, Wald, Vulkan und Hochgras 40×40 Kacheln, Fluss 42×42 (rund 610–780 Landkacheln). Jede Kartendatei ist eine Bauanleitung mit Startwert (`make(seed)`, `SEEDS` in `maps/*.cjs`); `tools/build-art.cjs` baut je Typ 4 Inseln (`grassland`, `grassland-2` … `-4`). Die Startwerte sind so gewählt, dass die Größe passt und jede Insel einen vollen Vorrat hat. Beim Betreten nimmt die Lichtung eine Insel ihres Typs, die genug Plätze für die Tiere der Karte hat und im Durchlauf noch nicht dran war (`pickIsle` in `src/maps.js`). Testen: `?map=river-3`.
- **Vorräte je Typ:** Strand 6 Dodos, 3–5 Schildkröten (eine auf dem kleinen Plateau), 2–3 Rallen, Lemur-Hain, Lagune mit Flusspferd. Wald 6 Dodos (3 Paare), 5 Schildkröten, 3 Lemur-Bäume. Vulkan 3–5 Schildkröten, 5 Skinke, 3 Papageienbäume. Hochgras wie oben. Fluss 5–6 Dodos, 3 Rallen, Flusspferd, Lemur-Hain. Allgemein auffüllen: `extraSpots` im Baukasten (Dodos paarweise).
- Am Fluss sind die Rampen schmal (2 Kacheln), damit auf dem kleinen Plateau eine Wand für die Quelle bleibt.
- Plateau- und Rampen-Kacheln gibt es je Kartentyp nur einmal als Bildbogen (nicht je Insel).
- **Offen (Andre):** Weil die Tiere jetzt nah beieinander sind, findet man sie schnell; das entwertet den Robo-Papagei (Rundflug mit Pfeilen). Vorerst so lassen, weiter testen.
- Testen: `?maps=grassland` bietet im Durchlauf nur diese Karte an, `?map=grassland` spielt sie einzeln.

### 4.3 Was man vor der Wahl sieht
Über jeder Lichtung hängt ein Schild:
- **Art der Belohnung:** Wunsch-Art, seltenes Tier, Versorgungskapsel (4.1), dazu der Hinweis-Aufkleber (4.8)
- **Kartentyp, Wetter, Arten mit Anzahl**

Damit die Wahl knifflig ist, bieten die beiden Lichtungen **verschiedene Arten** von Belohnung, nicht einfach mehr oder weniger. Beispiele: drei Dodos *oder* ein Supply Drop; ein seltenes Tier *oder* ein Hinweis. Dazu kosten Fluss-Lichtungen mit dem Flusspferd weniger (3b.5).

**Neu würfeln:** Gefallen einem beide Lichtungen nicht, kann man sie neu würfeln. Das geht höchstens 2× pro Durchlauf, zusammen mit dem Neuwürfeln in der Kapsel (siehe 4.6).

### 4.4 Überraschungen
- **„?“-Lichtungen**: Belohnung unbekannt, für Neugierige
- **Verdeckte seltene Tiere**: Auf einer Lichtung ist mehr, als das Schild zeigt.
- **Drei Lichtungen zur Wahl**, von denen zwei verloren gehen: selten und besonders spannend
- Vorschlag: Am Anfang sieht man alles, Überraschungen kommen erst in späteren Epochen dazu.

### 4.6 Supply Drops und Boni
Stand 4. Dezember 2026, entschieden mit Andre.

**Zwei getrennte Pools** (im Zoo waren Camp-Karten und Kisten etwas doppelt):
- **An der Reling (Schild der Lichtung):** Tierarten, garantiert seltene Tiere, Ei, Endling-Spur und als eigene Belohnung **„Supply Drop“**.
- **In der Kapsel:** nur **Boni**, die **bis zum Ende des Durchlaufs** halten.
- Etwa **höchstens 2 Supply Drops pro Durchlauf**.
- **Am Ende des Durchlaufs sind die Boni weg, die Gadgets bleiben.** Dauerhafte Verbesserungen gibt es nur in der Werkstatt in der Gegenwart.

**Ablauf:** In der Kapsel wählt man **1 aus 3**. Prof. Noah wirft sie von der Arche ab, sie landet an einem kleinen Fallschirm mit Rauchfahne auf der Lichtung (gleich nach dem Ankommen, „Supply drop incoming!“; Andre, 4. Dezember 2026). Man läuft hin, und sie öffnet sich.

**Die Boni (entschieden):**

| Bonus | Wirkung |
|---|---|
| **Flinke Schuhe** | Ivy läuft schneller |
| **Echo** | ein abgespielter Ruf holt auch ein zweites Tier derselben Art in der Nähe (stark, eher selten) |
| **Werkzeug-Boost** (je Werkzeug eine eigene Karte) | das Werkzeug wirkt länger und ist schneller wieder bereit (z. B. Leise-Sohlen) bzw. wirkt stärker (Futterbeutel: Duft reicht weiter, mehr Früchte) |
| **Begleiter-Boost** | Fähigkeit des Begleiters hält länger, kürzer aufladen |
| **Köder** | auf jeder folgenden Lichtung mehr Tiere: Stufe I +1, Stufe II +2 (an Arten mit Platz auf der Karte, nie Papageien); sichtbar schon auf den Karten an der Reling, wirkt erst ab der nächsten Lichtung |
| ~~Ruhepuls~~ | aus der Kapsel gestrichen (zu schwach, Andre, 9. Dezember 2026); seit 11. Dezember 2026 Arten-Bonus des Riesenhirschs (6d.2). |
| **Funkenfang** (Vorschlag für den Namen, „Solarsegel“ heißt schon der Skink-Bonus) | gerettete Tiere bringen gleich Zeitenergie: Stufe I jedes 3. Tier +1, Stufe II jedes 2. Tier +1, zusätzlich zu sanftem Fang und Seltenheit |

**Regeln:**
- **Nur Boni, die im Durchlauf nützen (entschieden):** Werkzeug-Boost nur für freigeschaltete Werkzeuge, Begleiter-Boost nur für den gewählten Begleiter.
- **Doppelt = Stufe II (entschieden):** Bekommt man einen Bonus, den man schon hat, wird er stärker statt verschwendet. Weil es nur etwa 2 Kapseln pro Durchlauf gibt, wäre das reiner Zufall. Deshalb (entschieden): **Ab der zweiten Kapsel ist eine der 3 Karten immer die Stufe II eines Bonus, den man schon hat.** Die Wahl lautet also jedes Mal: ausbauen oder etwas Neues nehmen.
- **Neu würfeln (entschieden):** kostet nichts, aber **höchstens 2× pro Durchlauf**, gemeinsam für die Lichtungs-Wahl an der Reling und die Karten in der Kapsel. Die übrigen Würfe sieht man an der Reling und in der Kapsel (z. B. 2 kleine Würfel).
- Optional später: Werkstatt-Upgrade, das einen dritten Supply Drop pro Durchlauf möglich macht.

**Im Spiel (4. Dezember 2026, testweise):** Im Durchlauf kommt die Kapsel nur mit der Kapsel-Karte (siehe 4.1); auf den Testkarten (`?map=`) hat weiterhin jede Karte eine. 2,5 s nach dem Ankommen kommt der Funk (nach der Begrüßung), dann fällt sie (5 s, Fallschirm, weiße Rauchfahne, Schatten am Boden) an eine erreichbare Stelle (zum Testen nah vor der Plattform). Gelandet steigt Signalrauch auf, dazu gibt es einen Hinweis am Bildschirmrand. Dagegenlaufen öffnet sie: Der Deckel springt ab, das Spiel steht still, die Tafel zeigt 1 aus 3 (Antippen oder 1–3, Neuwürfeln mit R oder Knopf, 2 Würfel). Die gewählten Boni stehen unter der Tierliste. Drin sind 7 Boni: Flinke Schuhe, Echo, Futterbeutel-Boost, Leise-Sohlen-Boost, Papagei-Boost, Köder, Funkenfang (Ruhepuls am 11. Dezember 2026 gestrichen, jetzt Hirsch-Bonus). Seit 9. Dezember 2026 auch Köder (Reling-Karten zeigen die Extra-Tiere als türkises „+1“ an der Zahl) und Funkenfang (eigener Funke „Funkenfang“, gezählt werden die Rettungen ab dem Nehmen). Zum Testen: `?boni=lure2,sparks1`. Code: `src/supply.js` (Daten, Regeln), `src/supplyDrop.js` (Kapsel), `src/ui/supplyPanel.js` (Tafel, Leiste).
- Optional: tägliche Expedition mit festem Seed

### 4.8 Endlinge (Boss-Tiere) und die Spur
Entschieden und gebaut für den Elefantenvogel (Inseln). Weitere Endlinge sind Vorschläge.

**Die Idee:** Ein *Endling* ist das letzte Tier seiner Art (echter Fachbegriff; z. B. Martha, die letzte Wandertaube, 1914, und Benjamin, der letzte Beutelwolf, 1936). Er passt genau zur Regel des Professors. Ein Endling ist der Höhepunkt eines Durchlaufs: größer als normale Tiere (etwa 1,4-fach), mit eigenem Namen, eigener Tierbuch-Seite und **mehreren Phasen** wie ein Boss, aber ohne Kampf.

**Die Spur (entschieden: Hinweise vorher):** Der Endling kündigt sich auf den Lichtungen davor an.
- Auf einem Teil der Lichtungen liegt **ein Hinweis**. Das Schild über der Lichtung zeigt ihn als eigenes Symbol (Fußabdruck). Damit wird die Spur Teil der Roguelike-Wahl: die Lichtung mit dem Hinweis *oder* die mit der besseren Belohnung.
- **Gebaut:** Ab der 2. Lichtung trägt bei jeder Wahl genau eine Karte einen Hinweis (mit Flughund manchmal beide, 3b.5).
- **Arten von Hinweisen** (vorhandene Mechaniken, keine neuen Rätsel):
  - **Fußabdruck oder Fährte:** liegt sichtbar im Sand oder Gras.
  - **Fundstück:** Feder, Haarbüschel, Eierschale; man läuft darüber und hebt es auf, wie ein Tier ohne Hürde.
- **Hinweise muss man nicht suchen (entschieden 5. Dezember 2026, Andre):** Sonst sucht man jede Lichtung aus Angst ab, einen Hinweis zu übersehen (wie beim Bernstein, 3b.8). Die Entscheidung fällt an der Reling (Lichtung mit Fußabdruck oder die mit der besseren Belohnung), nicht beim Suchen.
  - Beim Ankommen meldet Prof. Noah den Hinweis: Funk von Prof. Noah („Something big passed through here!“) und ein türkiser Pfeil am Bildschirmrand, bis man ihn erreicht.
- **Was die Hinweise bewirken:**
  - **Ab 3 Hinweisen (entschieden 5. Dezember 2026, Andre)** liegt an der Reling zusätzlich die **Endling-Karte**: die Lichtung im Dunst. Die Kachel ist selbst eingefärbt und hebt sich von allen anderen Kacheln ab (entschieden). Sie bleibt ab dann bei jeder Wahl liegen.
  - **Der Spieler entscheidet, wann er den Endling holt.** Der Sprung kostet so viel wie ein normaler Sprung dieser Tiefe. Die Endling-Lichtung ist immer die **letzte**: Danach fährt die Arche heim, **übrige Energie im Tank verfällt (entschieden)**. Spannung: jetzt sicher zum Endling, oder noch eine Lichtung tiefer und hoffen, dass der Tank reicht?
  - Die Mindesttiefe ergibt sich aus den Hinweisen (etwa jede zweite Lichtung hat einen), eine feste Grenze braucht es nicht.
  - **Je tiefer man ihn holt, desto höher die Chance auf die seltene Variante** (Vorschlag).
  - **Spur bleibt warm:** nur mit dem Lemur (Duftmarke, 3b.5); ohne ihn beginnt jeder Durchlauf ohne Hinweise.
  - Ohne Spur gibt es keine Endling-Lichtung; der Durchlauf endet wie sonst mit leerem Tank.
  - **Jeder Hinweis zeigt mehr:** An der Reling liegt weit hinten eine Lichtung im Dunst. Mit jedem Hinweis wird ein Umriss darin klarer (erst „etwas Großes“, dann die Art, dann der Endling selbst). Prof. Noah rätselt mit („These footprints are HUGE!“).
  - **Der 3. Hinweis** erhöht die Chance auf die seltene Variante, und ein weißes Federchen verrät sie schon vorher.

**Hinweis untersuchen: Animation und Funk (Andre, 3. Dezember 2026; Ablauf ist Vorschlag):**
Jeder Hinweis bekommt einen kurzen, besonderen Moment (etwa 4 Sekunden, ohne Geschicklichkeit, ausgelöst mit E oder Antippen).
1. **Heranzoomen:** Die Kamera zoomt leicht heran, die Umgebung wird etwas gedämpft. Ivy geht in die Hocke und zieht die Fliegerbrille herunter.
2. **Untersuchen:**
   - **Lupe** bei Fundstücken (Feder, Eierschale): Ein runder Vergrößerungskreis zeigt das Fundstück groß und in mehr Einzelheiten. Er schwenkt einmal darüber, dann blitzt ein Detail auf (Farbe der Feder, Größe der Schale).
3. **Eintrag:** Der Hinweis fliegt als kleines Bild in die Zeile „Spur“ der Tank-Karte (gebaut).
4. **Funk mit Prof. Noah:** ein kurzer, aufgeregter Wechsel (2–3 Zeilen, Ivy antwortet in einer Bildblase). Die Spannung steigt von Hinweis zu Hinweis. Beispiel Elefantenvogel:
   - 1. Hinweis: *„Ivy! That footprint is bigger than your head!“* → Ivy hält ihren Stiefel daneben. → *„Whatever made this… we need to find it!“*
   - 2. Hinweis: *„A feather as long as your arm! It's heading inland!“*
   - 3. Hinweis: *„Oh my… there's only ONE left. The very last one.“* → kurze Stille im Funk → *„Let's bring it home.“*
   - Ist der Endling eine seltene Variante, verrät es der Funk beim passenden Hinweis: *„Wait… this feather is WHITE?!“*
- Ivy untersucht alle Hinweise mit der Lupe (einen Spurenscanner gibt es nicht).
- Beim allerersten Hinweis erklärt Prof. Noah zusätzlich in einem Satz, was ein Endling ist. Danach nur noch die kurzen Zeilen.
- Die Texte sind wie immer kurz (Handy). Jeder Endling hat eigene Zeilen, die im Tierbuch als seine Geschichte stehen bleiben.

**Die Phasen: Ruf in drei Teilen:**
- Der Ruf eines Endlings hat drei Teile. Der Aufnahme-Ring über ihm ist in 3 Abschnitte geteilt. Das ist die Phasenanzeige, ohne Lebenspunkte.
- **Jede Phase ist eine Hürde** (wie in 5.3b). Ist sie gelöst, ruft der Endling einen Teil, und ein Abschnitt füllt sich. Danach zieht er sichtbar an eine andere Stelle der Lichtung (Nest, Wasserstelle, offene Fläche).
- Sind alle drei Teile aufgenommen, bleibt der Endling draußen und gibt Ivy sein Ei mit (Umbau 8. Dezember 2026, unten).
- **Jede Phase braucht etwas anderes** (folgen, Ei schieben, Leise-Sohlen). Der Endling ist damit eine kleine Abschlussprüfung für das Biom.
- Ein aufgenommener Teil geht nie verloren (Regel aus 5.1). Ein Geduldsweg ohne Werkzeug ist schön, aber kein Muss (5.4).
- Die Endling-Lichtung ist von Hand gebaut (eine je Endling, nicht zufällig), mit wenigen oder keinen Nebentieren.

**Beispiele:**

| Biom | Endling | Hinweise vorher | Phase 1 | Phase 2 | Phase 3 |
|---|---|---|---|---|---|
| Inseln | **Elefantenvogel** (3 m groß, erster Endling) | riesiger Fußabdruck, Federn, Stück Eierschale, tiefes Dröhnen | Folgen: Kopf über dem Hochgras, nur beim Schrei herankommen | Ei zurück ins Nest bringen | Nacht, Leise-Sohlen: anschleichen, er findet Ivy am Geruch |
| Eiszeit | **die letzte Höhlenbärin** (entschieden 13. Dezember 2026, 6d.7) | Kratzspuren an der Felswand, Bärenhaar, Höhlenmalerei mit Bär | Das Junge flieht in die Höhle, eine Säbelzahnkatze schleicht hinterher. Eingang: dem Jungen folgen, Gang per Malerei wählen, Junges mit einer Fackel vor der Katze retten | Gänge: das Junge folgt Ivy, Fledermäuse erschrecken es | Schlafkammer: die Katze kommt zurück, die Bärin wacht auf und brüllt sie fort, dann vertraut sie Ivy das Junge an |
| Australien | **Diprotodon-Mutter** (größtes Beuteltier, entschieden 17. Dezember 2026, 6f.1) | offen | Junges aufheben, Mutter einholen, zurück in den Beutel (Ivy flutscht mit) | im Beutel: erste Dingo-Welle mit Ködern ablenken | zweite Dingo-Welle, Ankunft am Billabong |
| Kreidezeit | **Maiasaura-Mutter am Nest** (entschieden 29. Dezember 2026, 6g.11) | Nestmulde, Federn, Eierschale | Futter bringen, Vertrauen gewinnen | Eierdiebe vom Nest vertreiben | sie vertraut Ivy das letzte Ei an; Belohnung ein Ei (Prägung, 5.3), die Mutter bleibt zurück; Ende mit dem Einschlag siehe 6g.10 |

Beim Elefantenvogel gibt es zusätzlich das **Riesenei**: Damit kommen Endling und Prägung zusammen.

**Der Elefantenvogel im Detail (entschieden 5. Dezember 2026, Andre):**
- **Aussehen gewählt (7. Dezember 2026):** Variante **C, Helmvogel** (`stil-tests/elephantbird-varianten.png`): fast schwarzes Gefieder, blauer nackter Hals mit hellem Kragen, kleiner Helm, kurzer dunkler Schnabel, gelbes Auge; in Spielgröße etwa doppelt so groß wie Ivy. Verworfen: A Riesen-Strauß, B Kiwi-Riese, D Zottelberg.
- **Fakten, die wir nutzen:** Er konnte **nicht fliegen** (Laufvogel, nächster lebender Verwandter ist der Kiwi). Nach einer Studie von 2018 war er wahrscheinlich **nachtaktiv und fast blind** und verließ sich auf Geruch und Gehör. Sein Ei war das größte bekannte (etwa 10 Liter).
- **Eigene Karte, von Hand gebaut (Madagaskar):** ein Meer aus hohem Gras in der Mitte, Affenbrotbäume und Fruchtbäume am Rand, eine Nestmulde auf einer kleinen Anhöhe, eine Wasserstelle, kaum Nebentiere. Die Tageszeit läuft mit den Phasen (Andre, 8. Dezember 2026): Ankunft und Phase 1 hell, Phase 2 leichte Abendstimmung (das Licht ändert sich langsam), Phase 3 Nacht. Gleich bei der Ankunft funkt Prof. Noah: „It'll be dark soon. We need to hurry!“ (nur Stimmung, es gibt keine Uhr).
- **Ankunft:** Ivy fährt hinunter, ein riesiger Schatten zieht über sie (tiefe Morgensonne), sie dreht sich um und sieht nur noch Gras, das sich bewegt. Ein dumpfer Schritt. Prof. Noah leise: „…Ivy. Don't move.“
- **Phase 1, Folgen (hell):** Er geht durch das Hochgras, man sieht nur Kopf, Hals und seinen langen Schatten. Man folgt frischen Fußabdrücken und der platten Schneise. Ablauf wie gebaut (Schritt 3).
- **Umsetzung in Schritten (7. Dezember 2026):** 1 Vogel mit allen Bewegungen · 2 Madagaskar-Lichtung mit Hochgras und Ankunft · 3 Phase 1 Folgen · 4 Phase 2 Ei · 5 Phase 3 Nacht · 6 Fang (Ehrenplatz, 2. Forscherplatz, Ei in die Zuflucht) · 7 Spur (Hinweise auf normalen Lichtungen) · 8 Endling-Karte an der Reling. **Schritt 1 gebaut (7. Dezember 2026):** `stil-tests/elephantbird.cjs` (stehen, laufen, von hinten, rufen mit Kehlsack, fressen, trinken, nervös, schnuppern auf Ivys Höhe, hinsetzen/aufstehen, brüten, Ei anstupsen, Freude; Riesenei mit Rollbildern), zum Ansehen `?endling` auf jeder Lichtung (`src/endling.js`, Vorführ-Runde; still neben ihm stehen → er schnuppert).
  **Schritt 2 gebaut (7. Dezember 2026):** Karte `maps/madagascar.cjs` (eine Insel, von Hand angeordnet: Grasmeer in der Mitte, zwei kleinere Grasflecken, Anhöhe mit Nestmulde im Südosten, Wasserstelle im Nordosten, Tamarinden im Südwesten und Osten als Stationen, elf Affenbrotbäume am Rand, roter Lateritboden, keine Nebentiere), Objekte in `stil-tests/madagascar.cjs`. Sehr hohes Savannengras (100 statt 34 hoch); Büschel vor Ivy werden durchsichtig. Ankunft (nach Andres Rückmeldung wie im Kino aufgebaut, etwa 15 s, Ivy steht so lange still): kurze Stille nach dem Aufsetzen, dann ferne dumpfe Schritte (tiefer Stein-Schritt, werden lauter, das Gras im Bild zittert bei jedem Schritt, die Kamera wackelt nur ganz leicht und erst in der Nähe), dann kriecht sein langer Morgenschatten (immer nach rechts oben) von links ins Bild und über die Plattform, erst dann taucht er langsam im westlichen Grasfleck auf, Ivy dreht sich zu ihm. Der Funk „…Ivy. Don't move.“ kommt gleich mit dem ersten fernen Schritt, solange man sich wirklich nicht bewegen kann (Andre). Er bleibt gut 300 entfernt und biegt ins Grasmeer, danach ist Ivy frei und Prof. Noah funkt den Rest. Danach zieht er bis Phase 1 zwischen den Stationen hin und her (fressen, trinken, rufen), Schneise nur hinter ihm (90 s platt), Fußabdrücke (2 Minuten sichtbar). Ivy kommt nicht durch ihn hindurch. Keine Versorgungskapsel auf der Endling-Lichtung. Testen: `?map=madagascar`. Noch nicht: Tageszeit (kommt mit Phase 2/3), Antenne ragt aus dem Gras (der durchsichtige Kreis reicht bisher).
  **Schritt 3 gebaut (7. Dezember 2026), nach Andres Rückmeldung umgebaut (vorher war es nur Warten):** Phase 1 Folgen. Er zieht zwischen seinen Stationen umher (Tamarinde im Südwesten, Wasserstelle, Tamarinde im Osten; fressen, trinken). **Nicht zu nah:** Kommt Ivy näher als 180, bleibt er stehen und schaut sie böse an (neue Bewegung „glare“: Hals nach vorn gestreckt, böses Lid, Kehle gebläht, Stummelflügel abgespreizt, leises Grollen) und macht nicht weiter, bis sie zurückgeht (weiter als 220). Beim ersten Mal: „Too close! He doesn't like that. / Back off a little.“ **Der Schrei ist das Fenster:** Ab und zu, nicht vorhersehbar (alle 7–15 s), schreit er zweimal hintereinander (Sounds/Elefant Bird.mp3 → ebird_1/2, je 2,4 s, Fenster also knapp 5 s; nach Andres Test verlängert). Nur solange er schreit, darf Ivy an ihn heran (er wird dabei nicht böse): unter 165 erscheint „Ruf aufnehmen“, sie muss insgesamt 1,6 s mitschneiden. Hat sie einmal angefangen, schafft sie es auch: er schreit weiter, bis die Aufnahme fertig ist (nur weggehen bricht ab). Der Fortschritt bleibt, reicht ein Schrei nicht, geht es beim nächsten weiter. Hört er auf zu schreien und sie steht noch zu nah, wird er nach knapp 1 s böse. Beim ersten Schrei: „That's his call! / Only while he calls can you get close and record it.“ Aufnahme-Ring mit drei Abschnitten über seinem Rücken (erscheint, solange er schreit und Ivy in der Nähe ist), der erste füllt sich. Danach: „Part one of his call!“ und er geht nervös zur Anhöhe (Platzhalter bis Phase 2).
  **Schritt 4 gebaut (8. Dezember 2026):** Phase 2 das Ei. Nach dem ersten Teil („Look below the hill… his egg rolled out of the nest!“) liegt das Riesenei (1,5-mal so groß gezeichnet, sonst wirkt es wie ein Stein) westlich unter der Anhöhe im Gras; eine platte Spur führt von der Rampe hin, um das Ei ist das Gras platt. Das Licht wird langsam wärmer (leichte Abendstimmung). Ivy schiebt es, indem sie dagegenläuft (trifft sie es schräg, rollt es schräg weg; sie ist dabei langsamer, 0,55). Kanten, Bäume, Steine und der Vogel halten es auf, hinauf geht es nur über die Rampe im Süden. Wo es rollt, wird das Gras platt. Im Umkreis von 38 ums Nest rutscht es von selbst hinein („It's back in the nest! / Look, here he comes.“). Der Vogel wartet derweil nervös hinter dem Ei im Grasmeer (Kopf schaut heraus, ab und zu leises Dröhnen), kommt dann über die Rampe, stupst das Ei an, setzt sich darauf und ruft alle 3–5 s im Sitzen (neue Bewegung sitCall); beim Brüten wird er nicht böse, aufnehmen geht bis 230. Danach „Part two! / Let's wait until dark. He's calmer at night.“ (Platzhalter bis Phase 3: er brütet weiter). Nestmulde liegt flach am Boden (Ei und Vogel immer davor). Orte in maps/madagascar.cjs: egg, lane, watch, ramp.
  **Schritt 5 gebaut (8. Dezember 2026):** Phase 3 Nacht (Andre: nur mit Leise-Sohlen; aufnehmen mit E wie immer). Nach dem 2. Teil brütet er noch 4 s, dann steht er auf und geht über die Rampe durchs Grasmeer zur Wasserstelle, dabei wird es in 8 s Nacht (dunkelblaue Schicht, Abendlicht blendet aus). Hell sind nur ein weicher Lichtkreis um Ivy und schwaches Mondlicht mitten auf der Wasserstelle (Andre: um ihn herum darf es nicht hell sein, die Nacht ist sehr dunkel, 90 %). Er ist nachts nur ein dunkler Umriss mit zwei gelben Augen weit oben (nur gelb, kein Schein) (Andre: er soll nicht leuchten, auch nicht im Mondlicht); erst nah an Ivys Lichtkreis sieht man ihn richtig. Angekommen: „It's dark. He's gone to the waterhole.“ Er trinkt und lauscht. Läuft Ivy ohne Leise-Sohlen näher als 300, hört er sie: dröhnt und weicht ein Stück aus (bleibt sichtbar, geht nach 7 s zurück ans Wasser); beim ersten Mal „He can't see you, but he hears everything! / Use your quiet soles.“ Mit Sohlen leise heran („Now stand still…“), steht sie näher als 150 gut 1 s still, kommt er zu ihr, senkt den Kopf und schnuppert 3 s: „He smells his egg on your hands! / He knows you now.“ Danach ruft er alle 2,5–4 s, aufnehmen mit E (bis 230). Dritter Teil: Freude, „All three parts! / His whole call…“ (Platzhalter bis Schritt 6 Fang).
  **Nach Andres Test (8. Dezember 2026):** kein Mondlicht mehr, auch die Wasserstelle ist dunkel; Bäume bleiben von seinem Platz am Ufer weg. Augen: zwei gelbe Punkte ohne Schein, die genau mit dem Kopf gehen (Lage je Bild aus art.json, eyes, beim Bauen der Bilder gesammelt). Fühlt er sich gestört (hört Ivy), steht 3 s ein „!“ über ihm (wie bei den anderen Tieren). Das Grummeln ist sein eigener Ruf tiefer und leise (das stark verstimmte Nilpferd klang wie ein Störgeräusch). Anschleichen braucht jetzt eine Aktion: nah bei ihm (unter 150) erscheint die Aktionskarte „Hand hinhalten“ (E, eigenes Handsymbol); Ivy streckt die Hand aus, er kommt, senkt den Kopf und schnuppert; geht sie vorher weg, geht er zurück ans Wasser. Funk beim ersten Mal nah: „Now… hold out your hand.“
  Warnlaut nachts derselbe wie in Phase 1 (tiefes Grollen); Bäume halten mehr Abstand zur Wasserstelle.
  **Umbau: er bleibt draußen, nur sein Ei kommt mit (Andre, 8. Dezember 2026, ersetzt den Fang oben).** Logikloch: Ist der Letzte seiner Art in der Zuflucht, warum trifft man ihn draußen wieder? Und einen Endboss, den man nur einmal spielen kann, will Andre nicht (Roguelikes leben vom Wiederholen). Deshalb: **Man trifft immer denselben Vogel, er kommt nie mit.** Nach dem dritten Teil („All three parts! / Look, he's going back to his nest.“) geht er zu seinem Nest und stupst sein Ei zu Ivy hin („He's giving you his egg! / He stays here, the last of his kind. Let's take it home.“). Dann **ein Schnitt** (Andre: das Ei nicht bis zum Aufzug tragen): abblenden, Ivy und das Ei stehen schon auf der Plattform, aufblenden, es fährt hoch, und es geht gleich heim in die Zuflucht („Straight home with his egg!“), übrige Energie verfällt. Das Ei kommt ins Nest seines Geheges („giants“ im Tal) und schlüpft bei der nächsten Rückkehr zu einem Küken (Streifenküken). **Jede Endling-Jagd bringt ein Ei, Küken ohne Obergrenze.** Das erste Ei bringt den zusätzlichen Forscherplatz (insgesamt 4). Die Jagd ist vorerst immer gleich; seltene Endlinge oder andere Abläufe durch Wetter kommen später. **Weggefallen:** „We're gonna need a bigger deck“, der Kopf aus der Arche und die Neigung beim Anlegen (Code in `TransitScene.js` bleibt ungenutzt), der erwachsene Vogel in der Zuflucht, die Grenze von 4 Küken. **Idee für Säugetier-Endlinge (später):** Statt eines Eis vertraut er Ivy ein halbwüchsiges Junges an.
  **Schritt 7 gebaut (8. Dezember 2026): die Spur.** Drei Hinweise, immer in dieser Reihenfolge: **Feder** (lang, schwarz mit blauem Schimmer, steckt im Boden), **Fußabdruck** (drei Zehen, tief, Wasser darin), **Eierschale** (aufgebrochene Eihälfte mit Zickzack-Rand, Deckel daneben); Bilder aus `stil-tests/endling-hinweise.cjs` (Andre: so gut). Ab der 2. Lichtung trägt bei jeder Wahl genau eine Karte einen Hinweis (Aufkleber „Hinweis“ mit dem Bild des nächsten oben rechts an der Karte), bis alle 3 gefunden sind. Auf der Lichtung liegt er offen (ohne Robo-Hund nichts Vergrabenes), weiter weg vom Tor und nicht bei den Fundstellen, glitzert türkis; beim Ankommen funkt Prof. Noah (beim allerersten Mal: „Maybe an Endling, the last of its kind.“), ein Randpfeil mit seinem Bild zeigt hin. Nah dran: Aktionskarte „Untersuchen“ (E, Lupe), Ivy streckt die Hand aus, ein türkiser Lupenkreis wandert darüber (1,8 s), dann fliegt das Bild in die Spur-Anzeige und Prof. Noah funkt eine Zeile je Hinweis, nach dem dritten „The trail leads to Madagascar.“ **Anzeige:** im Tank-Kärtchen oben rechts unter dem Bernstein die Zeile „Spur“ mit 3 runden Feldern (gefunden: Bild mit türkisem Ring); sie erscheint auf der ersten Lichtung mit Hinweis und bleibt (auch an Deck). Tank und Heimfliegen stehen jetzt in einer Spalte, der Knopf rutscht mit, wenn der Tank wächst. Code: `src/clue.js`, `exp.clues`, `rollCards`. Testen: `?map=grassland&clue` (Hinweis und Tank auf der Testkarte), `&clues=2` (startet mit 2). **Schritt 8 gebaut (8. Dezember 2026): die Endling-Karte.** Sind alle 3 Hinweise gefunden, liegt an der Reling bei jeder Wahl zusätzlich die Endling-Karte (auch nach Neu würfeln; Taste 1–4): nachtblau mit türkisem Rand, der Umriss des Elefantenvogels mit türkisem Schein, „Endling · Der letzte Elefantenvogel“, „Madagaskar“ mit den 3 Hinweisen, „Letzte Lichtung, danach geht es heim“; im Wolkenloch Madagaskar von oben. Beim ersten Öffnen der Reling danach funkt Prof. Noah „Three clues, Ivy! The trail leads to Madagascar. / That's our last stop: after him we fly home. You choose when.“ Der Sprung kostet wie ein normaler. Auf der Lichtung keine Fundstellen und keine Kapsel; der Tank zeigt „Letzte Lichtung“ statt des nächsten Sprungs. Mit dem Ei geht es heim (Rückkehr-Tafel: Ei „Bleibt“), übrige Energie verfällt. Fährt man ohne Ei hoch, geht der Durchlauf weiter und die Karte bleibt liegen. Code: `endlingCard` in `src/expedition.js`, `routePanel.js`. Testen: `?ark=deck&clues=3`, dann an die Reling.
- **Hochgras (entschieden 7. Dezember 2026, Andre):** Das Gras ist etwa 1,5-mal so hoch wie Ivy (bis zum Rücken des Vogels), damit nur Kopf und Hals herausschauen. Damit Ivy nicht verschwindet: (1) Um Ivy ist ein Kreis, in dem das Gras durchsichtig wird oder sich zur Seite biegt (wie die Baumkronen), ihre Antenne schaut immer oben heraus. (2) Wo der Vogel geht, liegt das Gras flach: Die Schneise mit seinen Fußabdrücken ist die Spur, darin sieht man Ivy ganz. Die Hürde ist, ihn aus den Augen zu verlieren, nicht Ivy.
- **Phase 2, das Ei (Abendstimmung):** Ein Riesenei ist aus dem Nest den Hang hinunter ins Gras gerollt. Ivy **geht langsam mit dem Ei**: Läuft sie dagegen, rollt es vor ihr her, sie ist dabei etwas langsamer. Bleibt sie stehen, bleibt es liegen; es rollt nie von selbst weg und zerbricht nicht, Kanten halten es auf. Die Nestmulde ist ein Trichter, die letzten Schritte rutscht es von selbst hinein. Der Vogel steht nervös in der Nähe und dröhnt leise. Liegt das Ei im Nest, kommt er, stupst es an, setzt sich darauf und ruft den zweiten Teil. Das ist **die eine neue Aktion** dieses Endlings.
- **Phase 3, Nacht:** Die Karte wird dunkel. Hell ist nur der Lichtkreis um Ivys Antenne (kein Mondlicht). Vom Vogel sieht man zuerst seinen langen Schatten und **zwei Augen, die weit oben glänzen**. (Kein Umriss vor dem Mond: von oben sieht man den Mond nicht.)
  - **Ohne Leise-Sohlen** hört er jeden Schritt: hebt den Kopf, dröhnt, geht ein paar Schritte weg, bleibt aber sichtbar. Keine Strafe. Prof. Noah: „He can't see you, but he hears everything!“
  - **Mit Leise-Sohlen** hört er Ivy nicht. Sie bleibt in seiner Nähe still stehen; weil er fast nichts sieht, **findet er sie am Geruch**: Der riesige Kopf senkt sich und schnuppert an ihr. **Er riecht sein Ei an ihren Händen** (Phase 2), erkennt sie und ruft den letzten Teil.
- **So hängen die Phasen zusammen:** folgen, das Ei zurückbringen, deshalb vertraut er einem am Ende.

**Seltene Endlinge:** nur natürliche Farben (helles Gefieder, weiße Matriarchin). Ob es eine seltene Variante ist, sieht man erst beim Ankommen (Jubel von Prof. Noah) oder an einem besonderen Hinweis. Spätestens beim 6.–8. Mal kommt sie garantiert (gegen Frust). Noch nicht gebaut; „je tiefer, desto eher selten“ wäre der Weg dahin.

**Umbau aufs neue Fangsystem (Andre, 25. Dezember 2026, für alle Endlinge, zuerst der Elefantenvogel):** Bisher war die Jagd immer gleich schwer, man konnte nicht scheitern, und Boni brachten nichts. Neu:
- **Sinne wie die Lab-Tiere** (Verdachtsring, Sehkegel, Hörkreis, src/lab.js). Damit wirken dieselben Regler und Boni wie auf den Lichtungen.
- **Schwierigkeit nach Tiefe:** Nervosität, Ring-Tempo und Aufnahmereichweite folgen der Lichtung, auf der man ihn holt. Früh hin ist leicht, tiefer ist schwerer.
- **Belohnung nach Tiefe:** Je tiefer, desto höher die Chance auf ein seltenes (blau) oder episches (lila) Ei bzw. Junges, ein Küken in anderer, natürlicher Färbung. Die Entscheidung „jetzt holen oder tiefer?“ hat so einen zweiten Sinn.
- **Scheitern ohne Strafe: 3 Mal Geduld.** Beim Elefantenvogel 3 Federn: Ist sein Ring voll, erschrickt er, und eine Feder ist weg. Sind alle weg, verschwindet er im Grasmeer. Es gibt kein Ei, es geht heim, die geretteten Tiere bleiben. Optional bleibt ein Teil der Spur (Lemur-Bonus Duftmarke).
- **Jede Phase prüft eine Grundfertigkeit:**
  - **Phase 1 Folgen (Schleichen):** Er hat einen Sichtkegel und schaut sich um, aufgenommen wird beim Schrei. Hier helfen Tarnfarbe, Flinke Schuhe und Scanner-Verstärker.
  - **Phase 2 Ei (Futter):** Mit Früchten lockt man ihn vom Nest weg, während er frisst, bringt man das Ei zurück. Hier helfen Vielfraß, Tierradar und später Weitwurf und Weiche Landung.
  - **Phase 3 Nacht (Hören):** wie gehabt.
- **Später:** Wetter auf der Endling-Karte (Regen hilft, Nebel erschwert das Folgen), Stationen je Besuch woanders.
- **Seltene Küken gewählt** (Andre, 25. Dezember 2026, stil-tests/ebchick-selten.cjs, Muster per V.pattern in ebchick.cjs):
  - Selten (blau): **S1** Dunkelflaum mit Tupfen und **S2** Hellflaum mit Sprenkeln.
  - Episch (lila): **E2** Schwarzes Küken mit hellen Tupfen und **E3** Goldflaum mit braunem Sattel.
  - Das Ei speichert jetzt Seltenheit (tier) und Aussehen (look: dark, light, black, gold). Die Küken-Bilder in der Zuflucht fehlen noch.
- **Elefantenvogel gebaut** (25. Dezember 2026, nicht committet, nur mit ?neu bzw. ?lab, src/endling.js):
  - **Sinne:** Sichtkegel 340 (beim Schleichen mal Tarnfarbe, im hohen Gras halb so weit, Nebel und Nacht wie im Labor). Gehen hört er bis 260, Rennen weiter, Schleichen tagsüber gar nicht. Das rollende Ei hört er immer bis 240. Näher als 110 merkt er es immer.
  - **Ring:** Er füllt sich mit dem Ring-Tempo der Lichtung und leert sich mit der Nervosität.
  - **Hinschauen:** Beim Fressen, Trinken, Schreien und Brüten schaut er nicht. An den Stationen dreht er sich manchmal um, mit der Nervosität öfter.
  - **Federn:** Ist der Ring voll, ist eine Feder weg. Er starrt Ivy an, danach hat sie 4 s Ruhe. Nachts weicht er stattdessen aus. Ohne Federn verschwindet er, Abblenden, und es geht ohne Ei heim (endlingFail). Die 3 Federn stehen oben in der Mitte.
  - **Futter:** Er riecht Früchte bis 380 (im Regen weniger), geht hin und frisst 7 s (mal Vielfraß). Dabei sieht er nichts und hört nur 40 %. So lockt man ihn in Phase 2 vom Ei weg, Phase 1 geht es auch. Mit dem Tierradar zeigt ein Balken, wie lange er noch frisst.
  - **Nacht:** Schleichend hört er Ivy bis 70, gehend bis 320. Stillstehen hört er nicht.
  - **Aufnahme:** Die Reichweite folgt dem Regler der Lichtung und dem Scanner-Verstärker.
  - **Ei:** Selten mit 8 % je Lichtung Tiefe (höchstens 45 %), episch mit 3 % (höchstens 20 %). Test: ?neu&map=madagascar, dazu &eggtier=rare oder epic.

**In der Zuflucht:** Der Endling selbst bleibt draußen; sein Ei schlüpft im Gehege „giants“ an der Außenstation (7.0).

**Noch offen:**
- Wie viele Endlinge gibt es je Biom (einer oder mehrere im Wechsel)?
- Seltene Endlinge, andere Abläufe je Wetter.

### 4.9 Robo-Begleiter
Stand 3. Dezember 2026. Entschieden: kleine Roboter-Begleiter mit viel Persönlichkeit; **vor jedem Durchlauf wählt man genau einen** (kleine Entscheidung vor dem Run). Gebaut: Robo-Papagei und Robo-Hund mit Stufen bei Quinn.

**Abgrenzung zu den Werkzeugen:** Werkzeuge wirken am **Tier** (lösen die Hürde). Begleiter wirken auf die **Lichtung** (Überblick, Spuren, Wege). Ein Begleiter fängt nie ein Tier, erschreckt keins und ist nie ein Schlüssel, nur ein Bonus.

**Bedienung:** eigener Knopf neben dem Gürtel (Taste F). Danach lädt er sich wieder auf (Solarpaneel auf dem Rücken, füllt sich als Ring). Keine Ladungen, die man sich aufsparen muss.

**Wahl (entschieden):** **in der Zuflucht**, bevor man aufbricht (nicht an der Reling). Der gewählte Begleiter ist **für den ganzen Durchlauf fest**, unterwegs wird nicht gewechselt. Die Wahl gibt es erst nach der Einführung. Module aus „1 aus 3“ verbessern den gewählten Begleiter (länger, schneller aufgeladen). Neue Begleiter baut Quinn in der Werkstatt. Die Wahl erscheint erst, wenn man zwei Begleiter hat.

| Begleiter | Fähigkeit | Charme |
|---|---|---|
| **Robo-Papagei** (der erste) | **Rundflug:** steigt auf, 5 Sekunden lang zeigen Pfeile am Bildrand, wo die Tiere sind (mit Bild, wie im Zoo) | plappert aufgenommene Rufe blechern und schief nach, macht Prof. Noah nach („Nooooah!“) |
| **Robo-Hund** | **Spürnase:** Pfeile zu den Fundstellen, buddelt einmal je Lichtung Bernstein aus (siehe unten) | Antennenschwanz wedelt, schnüffelt an jedem Tier, das folgt, legt sich hin, wenn Ivy still steht; Vierbeiner-Test fürs Bein-Gerüst |
| Robo-Kolibri (später) | **Zwitschern:** neugierige Tiere in der Nähe drehen sich zu Ivy und kommen ein paar Schritte heran | – |
| Robo-Glühwürmchen (später) | **Leuchten:** großer heller Kreis bei Nacht und Nebel (größer als der Lichtkreis um Ivys Antenne) | – |

**Begleiter als langfristiges Ziel (Andre, 3. Dezember 2026; Ausgestaltung ist Vorschlag):** Begleiter freispielen und verbessern ist ein eigenes Ziel neben dem Sammeln der Tiere.
- **Neue Begleiter** baut Quinn mit Wissen (der Hund für 40). **Dauerhafte Stufen bei Quinn** sind gebaut (Tabelle beim Robo-Hund); Module aus „1 aus 3“ bleiben der Bonus für einen Durchlauf.
- **Jede Stufe sieht man am Roboter (Idee):** größerer Propeller, neue Nase, glänzendere Teile, wie die Arche, die sichtbar mitwächst.
- **Zierteile aus den Epochen** (zum Sammeln): Jeder Endling bringt ein Teil mit, das man einem Begleiter anstecken kann, z. B. ein Federbüschel vom Elefantenvogel für den Papagei oder ein Mammut-Haarbüschel als Hundeschwanz. Diese Teile sind nur zur Zierde, und an ihnen sieht man, wo man schon war.

**Robo-Hund (entschieden, Andre, 8. Dezember 2026; ersetzt die Zeile in der Tabelle oben):**
- **Bekommen:** Quinn baut ihn in der Werkstatt, **40 Wissen** (etwa nach 3 Durchläufen). Vor jedem Aufbruch wählt man Papagei oder Hund (siehe oben).
- **Spürnase (Taste F, wie der Rundflug):** Er schnüffelt, 5 s lang zeigen Pfeile am Bildrand zu allen noch nicht ausgegrabenen Fundstellen, Fundstellen im Bild leuchten kurz auf. Danach 30 s aufladen.
- **Buddeln, einmal je Lichtung:** Auf jeder Lichtung gibt es eine **versteckte Stelle**, die nur der Hund kennt; die Spürnase zeigt sie mit einem eigenen Pfeil (Pfote). Dort erscheint die Aktionskarte „Buddeln lassen“ (E), kein neuer Knopf. Der Hund gräbt, heraus kommt **immer kleiner Bernstein (+1)**. Begründung: Eine normale Fundstelle bringt im Schnitt etwa 1,4 Energie, mit der normalen Tabelle wäre der Hund fast ein Sprung mehr je Durchlauf und viel stärker als der Papagei (der keine Energie bringt). So sind es etwa +4 je Durchlauf. **Geplant (29. Dezember 2026, Andre):** Oft kommt zusätzlich ein **Fossil** heraus (3b.8), damit ist er der Begleiter für die Fossiliensuche. Die Energie bleibt gleich.
- **Keine Hinweise:** Der Hund hat mit der Spur zum Endling nichts zu tun.
- **Verhalten:** Er darf frei um Ivy herumlaufen (Ausnahme zur Regel oben): kleiner Umkreis, schnüffelt am Boden, bleibt stehen, hebt den Kopf, trabt zurück. Nie in der Schlange; folgen Tiere, bleibt er vor oder neben Ivy.
- **Stufen bei Quinn (Wissen, Preise etwa 20 / 35 / 55, Schätzwerte), gleich für beide Begleiter bis auf die letzte:**

| Stufe | Papagei | Hund |
|---|---|---|
| 1 | Aufladen 30 → 22 s | Aufladen 30 → 22 s |
| 2 | Pfeile 5 → 8 s | Pfeile 5 → 8 s |
| 3 | Aufladen 22 → 15 s | Buddeln mit der normalen Bernstein-Tabelle (auch groß und mit Insekt) |

  **Gebaut (Andre, 9. Dezember 2026):** Preise **20 / 35 / 100** (Stufe 3 bewusst teuer). Papagei Stufe 3 ist jetzt **„Radarauge“: zeigt alle Tiere immer**, kein Knopf, kein Aufladen (so stark wie das Buddeln des Hundes; sein Boost kommt dann nicht mehr aus der Kapsel). Stufe 1 und 2 wie in der Tabelle; mit Kapsel-Boost gilt jeweils der bessere Wert. In der Werkstatt steht je Begleiter nur die nächste Stufe, beim Hund erst, wenn er gebaut ist; Gebautes verschwindet. Code: `INVENTIONS`, `buddyLevel` in `src/collection.js`.

  Die Stufen sind dauerhaft und kleiner als der Boost aus der Versorgungskapsel, der für einen Durchlauf obendrauf kommt.
- **Aussehen:** 4 Entwürfe in `stil-tests/robo-dog-varianten.png` (`robo-dog-varianten.cjs`). **Gewählt (Andre, 8. Dezember 2026): C, der Bruder des Papageis** (creme mit Gürtel in Koralle, türkiser Kopf mit Drehknopf-Auge, kleine türkise Spitzohren, Schnauze mit Lüftungsschlitzen und Nase in Koralle, Solarpaneel auf dem Rücken, Antennenschwanz mit Lämpchen). **Bewegungen gezeichnet (8. Dezember 2026, noch nicht im Spiel):** stehen (48), laufen (12), traben (12, diagonale Paare), Spürnase (24, Nase am Boden, Zeiger kreist, Lämpchen blinkt), buddeln (24, Erde fliegt durch die Beine nach hinten; das Loch zeichnet das Spiel), Freude (24, Hüpfer), liegen/dösen (48), von hinten stehen (48) und laufen (12). `stil-tests/robo-dog.cjs`, rendern mit `stil-tests/robo-dog-anim.sh`, Vorschau `robo-hund-*-gross.gif` und `robo-hund-bewegungen.png`. Spielgröße etwa 1,2-mal die Zeichnung (Ivy bis knapp zum Knie bzw. zur Hüfte). **Im Spiel (8. Dezember 2026):** `src/robodog.js` (gleiche Schnittstelle wie der Papagei), Quinn baut ihn (40), Wahl des Begleiters am Holo-Globus und am Abflug (Zeile „Begleiter“, erst wenn der Hund gebaut ist; nicht auf der Übungsinsel). Er fährt neben Ivy auf der Plattform hinunter, läuft auf der Lichtung zu Plätzen vor oder neben ihr (nie bei den folgenden Tieren), schnüffelt oder schaut, trabt hinterher, döst, wenn sie lange steht, freut sich bei jedem Fang. Spürnase (F, Knopf mit Hundekopf): Pfeile zu den Hügeln und mit Pfote zur versteckten Stelle, Hügel glitzern auf; Pfotenspuren zeigen die Stelle danach. Dort „Buddeln lassen“ (E): er trabt hin, buddelt 2,4 s, kleiner Bernstein (+1), Freude. Erste Lichtung mit ihm: nach 6 s schnüffelt er einmal von selbst, Prof. Noah erklärt die Pfotenspuren. Testen: `?dog`.

**Robo-Katze (Idee, Andre, 9. Dezember 2026; noch nicht entschieden):** ein weiterer Begleiter, den man vor dem Aufbruch statt Papagei oder Hund wählt.
- **Fähigkeit: angeln lassen.** Man schickt die Katze los. Sie läuft zu einem Fischschatten (5.7), angelt selbst und schleppt den Fisch zu Ivy. Man bekommt Fische, ohne selbst zu angeln.
- Der Fang zählt wie ein eigener: gleiche Meldung, Eintrag ins Fischbuch, Wissen, seltene Fische kommen ins Aquarium.
- Noch offen: wie oft je Lichtung (Aufladen wie die anderen Begleiter oder einmal je Schatten), ob sie andere Fische bringt als Ivy (z. B. leichter seltene), Stufen bei Quinn, Aussehen (4 Entwürfe, Bruder von Papagei und Hund).

**Drei neue Begleiter fürs neue Fangsystem (Andre, 28. Dezember 2026; alle drei gebaut, nicht committet; Zahlen geschätzt):** je einer für die drei Spielstile (5.10b): Hörnchen = Tempo, Faultier = Schleichen, Elster = Futter. Papagei und Hund bleiben die Allrounder. Mit der Wahl vor dem Aufbruch legt man seinen Build fest. Reihenfolge (Vorschlag): Faultier, Elster, Hörnchen.
- **Robo-Faultier, „Siesta“** (ersetzt die Idee Ruhepuls-Begleiter; „Ruhepuls“ heißt schon der Hirsch-Bonus): hängt auf Ivys Rücken, gähnt auf Knopfdruck (F), alle Tiere der Lichtung gähnen mit.
  - Alle Tiere sind sofort wieder ruhig: Ring leer, nicht mehr aufgeregt, Alarmkreise weg. Auch „bemerkt“ und „aufgeschreckt“ werden zurückgesetzt, der Bonus für sanft und unbemerkt ist also gerettet.
  - Danach **Cooldown** (entschieden), 60 s (geschätzt), mit Faultier-Boost aus der Kapsel 36 / 24 s.
  - **Aussehen A** (Andre, 28. Dezember 2026; stil-tests/robo-sloth-varianten.png). Es **verlässt Ivys Rücken nie**: nur Wippen und Impuls (gähnt, Schallwellen), je von vorn und hinten (stil-tests/robo-sloth.cjs).
  - **Gebaut 28. Dezember 2026 (nicht committet), src/robosloth.js:** Eine Welle läuft von Ivy über die Lichtung, jedes wilde Tier wird ruhig, wenn sie es erreicht. Danach achten die Tiere 2 s nicht auf Ivy (sonst wäre „unbemerkt“ sofort wieder weg). Quinn baut es für 40 Wissen (wie den Hund), noch ohne Stufen. Tiere ohne neues Fangsystem (Australien, Ente): nur „aufgeschreckt“ wird zurückgesetzt. Test: `?sloth`.
  - Haken (Vorschlag): beruhigt auch das Wollnashorn, das man zum Aufnehmen aufgeregt braucht.
- **Robo-Elster, Futterabwurf** (Andre: Elstern lassen Nüsse aus großer Höhe fallen, um sie zu öffnen): wirft Futter leise und mit großer Reichweite irgendwo ab, auch auf Plateaus und ans andere Ufer.
  - **Kein eigener Vorrat, sondern Cooldown** (Andre, 28. Dezember 2026), 45 s (geschätzt), mit Elster-Boost aus der Kapsel 27 / 18 s. Je Einsatz wirft sie **2 Portionen kurz nacheinander ab, wie ein kleiner Bomber**: holt hinter Ivy Schwung, zieht über das Ziel, wirft ab, zieht hoch, Bogen zurück. Zielen: F halten und ziehen, zwei Kreise zeigen die Plätze.
  - **Aussehen B1** (Andre, 28. Dezember 2026: echte Elster mit Koralle-Gürtel, Drehknopf-Auge, Früchte in den Krallen; stil-tests/robo-magpie-varianten-B-B1-B2-B3.png, Bewegungen stil-tests/robo-magpie.cjs).
  - **Gebaut 28. Dezember 2026 (nicht committet), src/robomagpie.js:** Reichweite 420 (Ivys Wurf 160), kein Plopp (nur das Nashorn ärgert sich wie sonst über Gras in der Nähe). Ihre Portionen zählen nicht zur Höchstzahl der Früchte auf der Lichtung. Quinn: 40 Wissen, noch ohne Stufen. Test: `?magpie`.
  - **Mini-Fallschirm** (Andre, 29. Dezember 2026: damit man sieht, warum das Futter leise landet): Jede Portion fällt erst frei, kurz über dem Boden geht ein kleiner Schirm auf, sie schwebt pendelnd herunter; danach sinkt der Schirm zusammen und verblasst. Kein Plopp-Ton mehr, nur leises Stoffgeräusch.
  - Tierbonus-Idee „Weiche Landung“ überschneidet sich damit, „Weitwurf“ bleibt (Vorschlag).
- **Hover-Hörnchen** (Robo-Gleithörnchen): springt von der Schulter, spannt die Flughaut auf und verwandelt sich mit cooler Animation in ein Hoverboard.
  - **Aussehen C** (Andre, 28. Dezember 2026: Düsenflieger mit Fliegerbrille und Turbinen, aber mit größerem, buschigem Schwanz wie bei B, der im Fahrtwind flattert; B war zu echt; stil-tests/robo-squirrel-varianten.png, Bewegungen stil-tests/robo-squirrel.cjs, Ivys Pose `board` in girl.cjs).
  - **Gebaut 28. Dezember 2026 (nicht committet), src/robosquirrel.js:** F verwandelt es (1 s), dann 8 s Fahrt mit 165 px/s (Rennen 126; Andre: erst zu schnell und zu kurz) ohne Ausdauer und ganz lautlos, noch einmal F steigt früher ab. Grüner Balken unter dem Brett = Restzeit. Bäume, Felsen und große wilde Tiere halten auf, Kanten, Wasser (bis 3 Kacheln vom Land) und Lava nicht. Abgestiegen wird nur, wo Ivy auch zu Fuß hinkäme, sonst gleitet das Brett von selbst dorthin. Mitfahrer: das kleinste Tier unter Größe 70. **Für Schwung-Fänge (Andre):** Eine Aufnahme geht auf dem Brett und hält die Zeit an, die zweite beendet die Fahrt (Tiere kommen erst danach heraus). Fangen mit schon bekanntem Ruf hält die Zeit auch an und zählt nicht als Aufnahme. Gefangene springen gleich mit auf. An Futterstellen wird im Fahren nicht gepflückt. Während der Fahrt kein Futter, Schleichen, Rennen. Cooldown 45 s, mit Hörnchen-Boost 27 / 18 s. Quinn: 40 Wissen, noch ohne Stufen. Test: `?squirrel`.
  - Kurz (etwa 4 s) fast lautlos schnell fahren, auch über Kanten und Flüsse; danach aufladen. Tiere hören Ivy kaum, sehen sie aber. Über Wasser gleitet es immer bis ans Ufer (Vorschlag).
  - **Die Schlange springt mit aufs Brett (entschieden):** Gezeigt wird nur das kleinste Tier, alle anderen verschwinden so lange. Große Tiere (Flusspferd, Säbelzahnkatze, Hirsch, Nashorn, Mammut) sind nie zu sehen; sind nur solche dabei, fährt Ivy allein.
  - Vorschläge: Absteigen nur auf festem Boden, die Tiere ploppen nacheinander hinter Ivy heraus; bei der zweiten Aufnahme springt Ivy ab (siehe oben). Während der Fahrt macht die Schlange keinen Lärm.
- **Abgrenzung angepasst:** Diese Begleiter wirken auch auf Tiere. Es bleibt: nie der Schlüssel, immer nur ein Bonus, jede Art geht auch ohne.

**Individualisieren: Farben und Formen (Andre, 3. Dezember 2026; Ausgestaltung ist Vorschlag):**
- **Grundregel: Das Aussehen ändert nie die Fähigkeit.** Ein Robo-Vogel bleibt der „Rundflug“-Begleiter, egal welche Form er hat.
- **Farben:** Lackierungen für jeden Begleiter. Die Tiere haben nur natürliche Farben, die Roboter dürfen bunt sein (sie kommen aus der Gegenwart), aber in den Farben der Oberfläche (Türkis, Koralle, Ocker, Creme), damit sie zum Stil passen. Dazu Muster wie Streifen, Punkte oder Rost-Flecken.
- **Formen: Aus dem Papagei wird ein anderer Vogel.** Kopf, Schnabel, Flügel und Schwanz werden getauscht (das Teile-Gerüst macht das günstig). **Freigespielt durch gerettete Tiere:** Jede gerettete Vogelart schaltet eine Robo-Form frei, z. B. Robo-Wandertaube, Robo-Riesenalk, Robo-Haastadler, ein Robo-Dodo (fliegt mit einem Propeller auf dem Kopf, weil seine Flügel zu kurz sind). Säugetiere schalten Formen für den Hund frei (Robo-Beutelwolf mit Streifen, Robo-Quagga-Hund). So zahlt das Retten auch auf die Begleiter ein.
- **Wo:** in der Zuflucht (Werkstatt und bei der Wahl des Begleiters vor dem Aufbruch).
- **Folge für die Liste oben:** Der Robo-Kolibri wäre jetzt nur eine Form des Robo-Vogels. Der Begleiter mit „Zwitschern“ braucht also ein Tier, das kein Vogel ist (z. B. Robo-Grille oder Robo-Frosch).

**Persönlichkeit (wichtiger als die Funktion):**
- Spricht nur in Piepsern und kleinen Bildblasen mit Symbolen, ohne Text.
- Reagiert auf alles: Freude bei jedem Fang, Aufregung bei einem Hinweis (ist als Erster dort), Angst vor großen Tieren, Langeweile, wenn lange nichts passiert, schläft ein, wenn Ivy still steht.
- Ein bisschen kaputt (aus Schrott gebaut): eine lockere Schraube, ab und zu ein Wackelkontakt.
- **Folgt nicht frei hinterher (entschieden, Andre, 4. Dezember 2026):** Mit mehreren folgenden Tieren wird es sonst zu unruhig. Er ist nie in der Schlange. **Verhalten (entschieden): Mischung.** Er sitzt phasenweise auf Ivys Schulter und schwirrt zwischendurch ein Stück um sie herum. Ausgestaltung (Vorschlag), damit es ruhig bleibt: Schwirren nur in einem kleinen Kreis um Ivy (etwa eine Körperlänge), langsam schwebend am Propeller, nie hinter ihr über der Schlange; Phasen: meist Schulter (z. B. 15–25 s), dann ein kurzer Ausflug (4–8 s), dann zurück; je mehr Tiere folgen, desto seltener und kürzer die Ausflüge, beim Fangen, beim Ruf-Aufnehmen und beim Laufen mit vielen Tieren bleibt er sitzen; Rundflug (F) startet immer von der Schulter und endet dort; Reaktionen (Bildblasen, Freude) zeigt er auf der Schulter; steht Ivy lange still, schwirrt er öfter (Langeweile) und döst irgendwann auf der Schulter. Frühere Skizze mit drei Möglichkeiten: `stil-tests/robo-parrot-verhalten.png` (Rucksack, Sitzwarte, Aufzug).
- Aussehen: 4 Entwürfe in `stil-tests/robo-parrot-varianten.png` (A Blechdose, B Schrottvogel, C Mini-Heli, D Kofferradio). **Entschieden (4. Dezember 2026): C (Mini-Heli mit Propeller, schwebt ruhig) mit dem Drehknopf-Auge von D, ganz kleine Flügel (flatternde Flügel wären zu unruhig), Solarpaneel auf dem Körper statt daneben.** Gewählt: **E4** = zweifarbig, Kopf türkis mit Drehknopf-Auge, Körper creme mit Gürtel in Koralle, Solarpaneel flach auf dem Rücken, Stummelflügel darunter (E5, also E2 mit E4-Augen, wurde verworfen). Bild `stil-tests/robo-parrot-varianten-E5-E4.png`. **Bewegungen gezeichnet (4. Dezember 2026, noch nicht im Spiel):** sitzen (Propeller dreht langsam wie ein Windrad), schweben, abheben/landen, plappern, Freude, dösen, Umschauen beim Rundflug, dazu sitzen und schweben von hinten (`stil-tests/robo-parrot.cjs`, Vorschau `robo-papagei-*-gross.gif`, Szenen `robo-papagei-schulter-szene.gif` und `robo-papagei-laufen-szene.gif`, alles mit `stil-tests/robo-parrot-anim.sh`). Ivys Figur liefert je Bild den Schulterpunkt (`girl.HAND.shoulder`), damit er beim Laufen mitwippt. **Im Spiel (4. Dezember 2026, `src/robo.js`, Knopf `src/ui/companion.js`):** sitzt auf der Schulter (auch beim Hinunterfahren), Ausflüge alle 15–25 s für 4–8 s auf einer flachen Ellipse um Ivy (mit mehr folgenden Tieren seltener und kürzer, ab 3 Tieren beim Laufen gar nicht, nie bei Aufnehmen/Vorspielen/Fangen), steht sie still: öfter, nach 35 s döst er; nach jedem Fang Freude und er plappert den Ruf nach (Note der Art); 3,Knopf F (über dem Gürtel, Ladering 30 s) von Anfang an (Andre, 4. Dezember 2026); nur im Tutorial (Übungsinsel): hat man ihn bis zum ersten Fang nie losgeschickt, fliegt er 3,5 s danach einmal von selbst; Rundflug: steigt über Ivy, kreist, Pfeile mit Tierbild zu allen Tieren, die noch nicht folgen. Noch offen: Töne (Piepser, blechernes Nachplappern), Bildblasen, Angst vor großen Tieren.

**In der ersten Minute (Andre: das Coole muss sofort da sein, ohne zu überfordern):**
Grundsatz: **Alles Coole ist von Anfang an zu sehen, aber es gibt immer nur eine neue Sache zu tun.** Jeder neue Knopf erscheint erst in dem Moment, in dem man ihn braucht (wie schon der Gürtel bei der Schildkröte).
1. **Ab der ersten Sekunde ist der Papagei dabei,** aber nur als Charakter: Er sitzt auf Ivys Schulter, fährt mit dem Aufzug herunter, flattert auf, wenn sie losläuft, wundert sich über den Dodo. Es gibt noch keinen Knopf und keine Erklärung.
2. **Nach dem ersten Fang** plappert er den Dodo-Ruf blechern nach. Das ist der erste Lacher, und man versteht nebenbei, was der Rekorder getan hat.
3. **Erste Fähigkeit als Vorführung:** Wenn das nächste Tier außer Sicht ist („There are more animals on this island!“), fliegt der Papagei einmal **von selbst** hoch, und die Pfeile erscheinen. Erst danach taucht der Knopf auf und pulsiert. Zeigen statt erklären.
4. **Im Einführungs-Durchlauf ist nur der Papagei dabei (entschieden).** Der Hund kommt **nach der Einführung** dazu (Prof. Noah hat ihn in der Werkstatt gebaut, er wartet in der Zuflucht). Ab dann wählt man vor jedem Aufbruch in der Zuflucht. Die Wahl ist beim ersten Mal **nicht** auf den Hund voreingestellt (entschieden).
5. **Beim Hund gilt dasselbe Muster (entschieden):** erst nur da, dann setzt er sich einmal von selbst ein. In seinem ersten Durchlauf läuft er nur mit und schnüffelt herum. Gebaut: nach 6 s schnüffelt er einmal von selbst. Vorschlag: Auf seiner ersten Lichtung schlägt er einmal von selbst an, läuft zu seiner versteckten Stelle und buddelt, erst danach erscheint sein Knopf.

---

## 5. Auf der Lichtung

### 5.1 Grundsätze
- **Keine Geschicklichkeits- oder Timing-Aufgaben als Pflicht.** Mechaniken sind Wirkungen, wie im Zoo. Leichtes Timing mit Ansage ist als Abkürzung erlaubt (z. B. Makaken abpassen), es gibt immer einen Weg ohne (siehe 5.6).
- Kanten blockieren, man fällt nirgends hinein.
- Kern: **Ruf aufnehmen → Ruf abspielen → Tiere zum Aufzug führen**

### 5.2 Warum die Tiere folgen: der Ruf-Rekorder
- Die Antenne am Rucksack ist ein Lautsprecher. Der Professor hat ein Gerät gebaut, das die **Kontaktrufe** der Tiere abspielt. Das gibt es in der Natur wirklich: Herdentiere, Vögel und Jungtiere folgen dem Ruf ihrer Gruppe oder Mutter.
- **Ruf aufnehmen:** Vor dem ersten Locken muss man den Ruf einer Art aufnehmen. Dazu bleibt man eine Weile ruhig in der Nähe und beobachtet (wie das Streicheln im Zoo, ohne Geschicklichkeit).
- **Ruf abspielen:** Aus der Antenne kommen kleine farbige Schallbögen, die Tiere drehen die Köpfe und tippeln hinterher.
- **Sammeln:** Im Tierbuch gibt es eine Seite mit allen Rufen zum Anhören.
- **Herden:** Man lockt das Leittier, der Rest folgt. **Familien bleiben immer zusammen**, Junge werden nie von der Mutter getrennt.

### 5.3 Prägung bei Eiern und Babys
- Was frisch Geschlüpfte zuerst sehen, halten sie für ihre Mutter (echte Biologie, Konrad Lorenz und die Gänse).
- Wer ein Ei rettet und beim Schlüpfen dabei ist, hat einen Begleiter, der überallhin mitläuft.
- Besonders schön bei den Dinos: Man rettet ein Nest, und in der Zuflucht schlüpfen die Jungen. Das erklärt auch, warum die Dinos klein sind.

### 5.3b Hürde je Art, dann der universelle Fang
**Zwei Ebenen, nicht verwechseln:**
- **Die Hürde (Fangmechanik) ist je Art verschieden.** Sie entscheidet, *ob und wann* der Ruf wirkt: nahe genug herankommen (Riesenhirsch), erst wecken (Höhlenbär), erst finden (Rotralle), das Leittier statt des Jungen rufen (Mammut), Schwarm erst landen lassen (Wandertaube), nur nachts (Beutelwolf). Der Ruf ist der Schlüssel, die Hürde das Schloss.
- **Der Fang selbst ist bei (fast) jedem Tier gleich**, siehe unten. Er muss kurz sein, weil er sich oft wiederholt. Die Abwechslung kommt aus den Hürden und den Freudenreaktionen der Tiere.
- **Der Dodo hat bewusst keine Hürde.** Er ist das erste Tier und das Lerntier: neugierig, zutraulich, ohne Angst (historisch genau deshalb so leicht zu fangen). An ihm lernt man den reinen Ablauf.

**Das Aufnahme-Ritual (einmal pro Art):** Bevor man ein Tier einer Art zum ersten Mal fangen kann, muss man seinen Ruf aufnehmen. Ein kleines, ruhiges Ritual: stehen bleiben, lauschen, das Tier ruft mehrmals (Schallbögen in *seiner* Farbe), die Antenne leuchtet, ein Ring über dem Tier füllt sich, dann springt eine Note in der Farbe des Tiers über der Antenne auf („Ruf gespeichert“, landet im Tierbuch zum Anhören). Danach entfällt es für diese Art. **Gilt für den ganzen Durchlauf (Andre, 5. Dezember 2026):** Aufgenommene Rufe bleiben bis zum Ende des Durchlaufs (`exp.recorded`), ein neuer Durchlauf beginnt ohne Rufe. Was der Papagei zuletzt gehört hat, bleibt dagegen pro Lichtung: Hürde und Lockvogel brauchen erst einen Fang auf dieser Insel.
- Idee: Bei manchen Arten gehört der richtige Moment zum Aufnehmen schon zur Hürde (Vögel singen bei Sonnenaufgang, Wölfe heulen nachts, Herden rufen beim Sammeln).

**Der Fang (jedes Mal, ca. 2 Sekunden)** (Test mit Aufnahme-Ritual: `stil-tests/fang-szene.gif`):
1. **Ruf abspielen**: Sie streckt die Hand aus, türkise Wellen kommen aus der Antenne.
2. **Antwortruf statt Herz**: Das Tier antwortet in **Türkis** (ihre Gerätefarbe = „gleiche Wellenlänge“), eine türkise Doppelnote springt auf, dazu die **eigene Freudenreaktion** des Tiers (Dodo: Hüpfer mit Flügelflattern und zugekniffenen Augen).
3. **Klangband**: Solange ein Tier folgt, verbindet eine gepunktete türkise Spur die Antenne mit dem Tier, die Punkte wandern zum Tier. Zeigt im Spiel auf einen Blick, wer folgt.
4. **Aufzug**: Die Plattform steht seit dem Ankommen am Landeplatz. Zum Schluss führt man alle folgenden Tiere gemeinsam hinauf und fährt hoch.

### 5.4 Werkzeuge (Gadgets) des Professors (statt Lasso und Kescher)
Stand 3. Dezember 2026 (ersetzt die erste Gadget-Liste).

**Zwei Arten von Ausrüstung:**
- **Ruf-Rekorder:** steckt im Rucksack, ist immer dabei, kein Werkzeug in der Hand. Seine Aktionen (Ruf aufnehmen, Ruf abspielen) sind Kontext-Aktionen: nur, wenn ein Tier bereit ist, also seine Hürde gelöst ist.
- **Werkzeuge:** man hält genau eines in der Hand (sichtbar in der vorderen Hand; Leise-Sohlen trägt man an den Füßen). Sie lösen die **Hürde** einer Art.

**Regeln:**
- **Werkzeuge sind Prinzipien mit Schnittmengen**, möglichst keine Werkzeuge für nur ein Tier. Jedes wirkt bei mehreren Arten, viele Arten haben zwei Wege.
- **Kein Gürtel-Limit:** Alle freigeschalteten Werkzeuge sind immer dabei. Neue baut Quinn (auf einer Karte kann ein Werkzeug auch zum ersten Mal freigeschaltet werden, wie die Leise-Sohlen auf dem Vulkan). Eine Begrenzung mit Auswahl vor der Lichtung wurde verworfen: Sonst trifft man Tiere, die man nicht holen kann, oder es gibt nur noch passende Tiere, und das wird eintönig.
- **Weg ohne Werkzeug: schön, aber kein Muss** (geändert 3. Dezember 2026; vorher „jedes Tier auch ohne Werkzeug“, das galt schon beim Flughund nicht). Wichtig ist nur: **Kein Werkzeug dient nur einer einzigen Art.** Manche Tiere haben einen Geduldsweg (Schildkröte: still stehen; Skink: warten, bis er döst), andere brauchen ihr Werkzeug (Flughund: Futter; Lemur: Leise-Sohlen).
- **Falsches Werkzeug** wird nie bestraft, es gibt eine kleine Reaktion (später; z. B. die Schildkröte guckt das Tuch an und zieht sich trotzdem zurück) und das Tierbuch füllt sich.
- **Wählen** (ersetzt am 22. Dezember 2026, eigene Tasten, siehe unten): Werkzeuggürtel unten rechts (Q oder antippen, Zahlen 1–5), noch nicht freigeschaltete Werkzeuge ausgegraut mit Schloss. Beim ersten Tier, das ein Werkzeug braucht, erklärt Prof. Noah den Gürtel und der Knopf pulsiert.
- **Eine Aktionstaste (E):** Bereites Tier in der Nähe → Rekorder; sonst das Werkzeug in der Hand (z. B. „Futter hinlegen“). Die Karte unten rechts zeigt, was E gerade tut.
- **Inhalt passt zur Lichtung:** Der Futterbeutel ist ein Werkzeug; drin ist, was zur Karte passt (Mauritius Früchte und Blüten, Eiszeit Gras, Seekuh Tang).
- **Futterspur** entsteht von selbst: mehrere Portionen hintereinander, das Tier frisst eine nach der anderen. Keine Pflicht „mindestens zwei“; eine Frucht reicht, wenn sie in Riechweite liegt.
- Später: Module aus „1 aus 3“ verstärken Werkzeuge (Futter duftet weiter, Tuch lockt auch Vögel, …).

| Werkzeug | Prinzip | Inseln (Biom 1) | Später |
|---|---|---|---|
| **Futterbeutel** (gebaut) | Futter hinlegen, mehrere = Spur; Tier kommt und frisst, solange es frisst, ist es bereit | Riesenschildkröte, Flughund, Blautaube, Zwergflusspferd | Bison und Mammut (Spur), Seekuh (Tang), Moa, Elefantenvogel |
| **Leise-Sohlen** (gebaut) | scheue Tiere fliehen später bzw. gar nicht | Riesenskink (flieht nicht, wachsam schon fangbar), Schildkröte (zieht sich später zurück), Ibis, Lemur | Riesenhirsch, Moa, Quagga |
| **Locktuch / Lockfarben** | lockt neugierige Tiere auf Abstand aus dem Versteck (Rot und Gelb) | Purpurhuhn, (Rotralle) | Sittiche, gefiederte kleine Dinos |
| **Traumlicht** (Laterne) | weckt Schlafende sanft | Flughund (schläft tagsüber), Eule, Erdferkel | Riesenfaultier, Höhlenbär, Beutelwolf (tagsüber) |
| **Spurenscanner** | zeigt Versteckte und Fährten | Skink im Loch bei Wolken, Erdferkel | Beutelwolf, Höhlenlöwen-Junge, Nester mit Eiern |

**Stand 9. Dezember 2026 (Andre): Es bleibt bei zwei Werkzeugen, Futterbeutel und Leise-Sohlen.** Die anderen Zeilen der Tabelle sind nur noch Ideen; die Eiszeit kommt ohne sie aus (6d.1).
Idee: Die Wärmelampe der Eiszeit wird mit dem Traumlicht zu **einer Laterne** zusammengelegt (wärmt und weckt sanft).
**„Wecken“ ist fürs Riesenfaultier reserviert** (passte nicht zur Schildkröte).

**Stand 22. Dezember 2026 (Andre, entschieden): Kein Werkzeuggürtel mehr, jede Fähigkeit hat ihre eigene Taste.** Gebaut am 23. Dezember 2026 (src/ui/skills.js, Renn-Animation run/runBack in stil-tests/girl.cjs, Vorschau stil-tests/ivy-rennen.png): Rennen mit Ausdauer (Andre, 23. Dezember 2026, Genre-Standard): Shift halten (Touch: Knopf schaltet an, bis Ivy stehen bleibt), volle Ausdauer reicht 5 s, füllt sich in 8 s wieder, leer erst ab einem Drittel wieder; Balken unter Ivy, solange nicht voll, und am Knopf; Tempo ×1,75, Krach alle paar Schritte, die Schlange rennt mit; in der Zuflucht ohne Ausdauer (Shift an, Stehenbleiben beendet es). Schleichen ist ein Schalter ohne Dauer und Ladezeit (C oder Knopf), dafür langsam: Tempo ×0,6 mit eigener Animation sneak/sneakBack (geduckt, Zehenspitzen, Hände vor der Brust). Sohlen-Boost vorläufig = schneller schleichen. Offen: Boost-Karten überarbeiten (später), Wurfweite der Angel nach Andres Test eventuell kleiner. Ersetzt die Regeln „Wählen“ und „Eine Aktionstaste“ oben. Grund: Bei zwei Werkzeugen ist eine Leiste nur ein Umweg (Katta: Futter → Q → Sohlen → hin), und Spieler sind ungeduldig.
- **Schleichen** (statt Leise-Sohlen): eigene Taste und eigener Knopf. Ivy trägt dabei sichtbar die Filzschuhe. Langsam und leise, scheue Tiere fliehen später oder gar nicht (Wirkung wie bisher).
- **Rennen (neu):** eigene Taste und eigener Knopf, mit Ausdauerbalken. Nur, um Wege zu verkürzen: zu Fischstellen, zu den letzten Hügeln, zum letzten Tier am anderen Ende der Karte, durch die Zuflucht. **Rennen ist laut** und schreckt scheue Tiere auf, damit niemand auf die Idee kommt, Tiere im Rennen einzuholen (keine Jagd, kein Geschicklichkeitsspiel).
- **Schleichen und Rennen schließen sich aus:** Wer das eine startet, beendet das andere.
- **Futter:** eigene Taste und eigener Knopf. Was im Beutel ist, richtet sich weiter nach der Karte. In Australien ist der Krokodil-Köder (Fisch) einfach der Beutelinhalt, kein eigenes Werkzeug.
- **E bleibt die Kontext-Taste:** bereites Tier → Rekorder; Hügel → Graben; am Wasser → Angeln.
- **Tasten:** Shift = Rennen, C = Schleichen (beide entschieden), Q = Futter (Vorschlag; Q war die Gürtel-Taste und wird frei), F bleibt Begleiter, E/Leertaste = Aktion. Am Handy je ein Knopf neben dem Aktionsknopf (kein leichtes Antippen des Sticks, zu fummelig).
- **Neues kommt zuerst als Kontext an E.** Eine eigene Taste bekommt nur, was man überall und jederzeit braucht.
- Erklärung beim ersten Mal: Der Knopf pulsiert, wenn das erste Tier ihn braucht (statt Prof. Noahs Gürtel-Erklärung).
- Boost-Karten aus „1 aus 3“ bleiben (werden später überarbeitet): schneller schleichen, Futter duftet weiter, mehr Ausdauer beim Rennen.

**Wie das Ritual startet (Stand):** Beim ersten Tier einer Art bewusst mit der Aktionstaste oder Antippen (nur wenn das Tier bereit ist); ab dem zweiten Tier der Art genügt Dagegenlaufen. Offen bleibt, wie es bei schnellen Tieren und bei Tieren, die man mit Werkzeugen „von weitem“ holt, am besten startet; lösen, wenn wir an eine Grenze stoßen.

### 5.5 Verhaltenstypen (aus dem Zoo übernommen)
Jede Epoche mischt 4–6 Tiere mit **unterschiedlichen** Typen. Ein Tier pro Karte wäre zu eintönig.
- **Herde mit Nachzügler** (wie Schaf und Kuh)
- **Versteckt sich** (wie die Katze im Busch)
- **Nur in einer Zone zu holen** (wie der Frosch an Land)
- **Schläft** und muss geweckt werden
- **Schwarm**, den man mit Futter lenkt
- **Nachtaktiv**, nur zu bestimmten Zeiten
- **Nest mit Ei**, schlüpft in der Zuflucht
- **Elterntier passt auf**: Vertrauen gewinnen, dann folgt die ganze Familie

### 5.6 Wechselwirkungen, Störenfriede, Gelände und Wetter
Stand 3. Dezember 2026. **Ziel:** Nach dem 3. oder 4. Fang soll es nicht nur Einsammeln sein, auch für Erwachsene. Tiefe soll aus Abwechslung und Reihenfolge-Entscheidungen kommen, nicht aus Geschicklichkeit. Leichtes Timing mit Ansage ist als Abkürzung erlaubt (wie Löwe, Panda und Orang-Utan im Zoo; an deren Mini-Aufgaben dürfen wir uns bedienen).

**Regeln (damit es übersichtlich bleibt und die Arbeit pro Tier überschaubar):**
- Wechselwirkungen laufen über fünf gemeinsame Signale (6c). Jede Art legt fest, was sie sendet und worauf sie reagiert.
- **Wetter und Tageszeit sind nur Stellschrauben:** Sie entscheiden nie, ob ein Tier da ist, nur wie es sich verhält, wie lange eine Hürde dauert und wie viele es gibt (6c). Es gibt keinen eigenen Fangweg je Wetter.
- **Erst erleben, dann erklären:** Prof. Noah kündigt nichts vorher an. Die Wirkung zeigt sich selbst (Schallwelle, Futterblase, Symbol). Erst danach kommt höchstens ein Satz, und nur beim ersten Mal. Man wird nicht zugetextet.
- **Feste Maps:** Die Karten bleiben ein fester Pool (Insel-Baukasten). Pro Durchlauf werden nur Wetter, Tiere und Störenfriede ausgewürfelt. Das Gelände gehört fest zur Map. Jede Lichtung hat nur 2–3 dieser Merkmale, das Schild davor zeigt sie.
- Erst testen, ob es Spaß macht und übersichtlich bleibt, dann weitere Tiere so ausbauen.

**Fester Plan (als Erstes bauen und testen):**
1. **Makaken (Störenfriede, nicht zu fangen):** Sie wurden von Seefahrern auf Mauritius eingeschleppt und fraßen Dodo-Eier. Sie sitzen in bestimmten Bäumen und ziehen zwischen ihnen umher. Liegt Futter in ihrer Nähe, klettert einer herunter und schnappt es sich. Man kann sie mit einer Frucht an anderer Stelle ablenken oder den Moment abpassen, in dem sie weiterziehen (leichtes Timing mit Ansage). Das wirkt bei jedem Tier, das mit Futter gelockt wird, und lässt sich sofort auf der Strand-Map mit der Schildkröte testen. Gebraucht werden nur ein Bild und ein kleines Verhalten. Funk erst, nachdem zum ersten Mal Futter geklaut wurde („Those cheeky monkeys!“).
2. **Der Dodo klaut Futter:** Dodos sind neugierig und gefräßig. Liegt Futter in ihrer Nähe, laufen sie hin und fressen es, auch das für die Schildkröte. Ein folgender Dodo pickt Früchte auf dem Weg auf. Daraus lernt man nebenbei, dass es auf die Reihenfolge ankommt: erst die Dodos holen, dann füttern. Über dem Dodo erscheint dabei eine Futterblase, damit man sieht, warum er losläuft.

**Stand 3. Dezember 2026 (beide gebaut, Strand-Map):**
- **Dodo:** riecht Futter bis 125 (gleiche Höhe), Futterblase über dem Kopf, läuft hin und pickt (eigene Pick-Animation), nimmt auch die Frucht, zu der die Schildkröte gerade stapft; frisst die Schildkröte schon, lässt er sie liegen. Folgende Dodos lassen Futter in Ruhe (sie fraßen einem sonst das Futter für die anderen Tiere weg; entfernt am 3. Dezember 2026). Funk nach dem ersten Mal: „Dodos fressen jedes Futter in der Nähe. Hol sie besser zuerst.“
- **Makaken** (Entwurf A gewählt: graubraun, helles Gesicht, langer Schwanz, Backenbart; `stil-tests/macaque.cjs`, Entwürfe in `macaque-varianten.cjs`): je Schildkröte mit passenden Palmen ein Makak mit einer nahen (bis 210) und einer fernen Palme (370–600). Sitzt in der nahen Palme nur 8–12 s, in der fernen 25–30 s (wechselt oft: Timing), wird dann gut 2,5 s unruhig (auf allen vieren, wippt, reckt den Kopf zur anderen Palme: die Ansage), klettert hinunter und zieht um. Futter bis 230 um seine Palme (die ferne Palme ist weit genug weg, von dort sieht er das Futter bei der Schildkröte nicht): Futterblase, klettert hinunter, schnappt es (auch vor der Schildkröte weg), rennt mit der Frucht im Maul zurück und frisst sie 6 s oben in der Krone – solange klaut er nichts (Ablenkung). Funk nach dem ersten Klau: „Diese frechen Affen! Lenk sie mit Futter ab oder warte, bis sie weiterziehen. Dann füttern und zurückgehen.“ Lösung: Makak abpassen (oder mit einer ersten Frucht beschäftigen), Frucht bei der Schildkröte hinlegen, ein Stück zurückgehen; frisst sie schon, lässt er die Frucht liegen.

- **Kleiner Flughund** (Entwurf A gewählt: dunkle Flügel, goldbrauner Kragen, Fuchsgesicht; `stil-tests/flyingfox.cjs`, Entwürfe in `flyingfox-varianten.cjs`, Ansichten in `flyingfox-ansichten.cjs`): auf der Strand-Map 2 Paare in Palmen (nicht die der Makaken, gern etwa 260 von einer Makaken-Palme entfernt). Eine Frucht bis 200 um die Palme weckt den ersten (0,9 s schnuppern), er flattert hin und frisst 12 s, ist aber **erst fangbar, wenn der zweite abgelenkt ist** (frisst seine eigene Frucht oder ist satt); ohne Ablenken geht es also nie, auch nicht beim zweiten Paar mit gespeichertem Ruf. Gleich nach der Landung (0,6 s) wacht der zweite auf („!“): ein **Futterneider**, er fliegt in 3,4 s in hohem Bogen zum ersten. Früchte, die schon liegen, lassen ihn kalt; **eine frisch geworfene Frucht, solange er fliegt**, lenkt ihn um (bis 230 um ihn), dann fressen beide. Kommt er an: Zank 1,8 s (Kritzel, scheucht alles in Hörweite), beide fliegen zurück und bleiben 8 s in der Palme. Wer gefressen hat, ist 20 s satt. In der Schlange flattert er kurz und gleitet dann lange (kleinere Flügel, sonst zu unruhig). **Fängt man einen, fliegt der andere davon** (keine zweite Runde; im HUD zählt je Paar einer). Beide eines Paares bekommen dieselbe Variante (Farbe, Form, Seltenheit), sonst verpasste man eine. Makaken klauen auch Früchte, zu denen ein Flughund gerade fliegt. Funk: beim ersten Nahekommen „Da oben schlafen zwei Flughunde. Früchte wecken sie. Aber teilen mögen sie nicht!“, nach dem ersten Zank „Futterneid! … Wenn der zweite losfliegt, wirf ihm eine eigene Frucht hin.“

**Lose Ideensammlung (noch nicht entschieden):**

*Arten von Wirkungen,* damit nicht alles „A stört B“ ist: stören, klauen, helfen, mitnehmen, Kettenreaktion, was man in der Schlange hat, Gelände und Wetter (hilft der einen Art, erschwert es der anderen).

| Tier | Mögliche Wechselwirkung |
|---|---|
| Riesenschildkröte | **Mitnehmen:** Ein Skink sonnt sich auf ihrem Panzer. Lockt man sie vorsichtig weg, fährt er mit; zieht sie sich zurück, flitzt er davon. Oder **helfen:** Sie stampft Pfade durchs hohe Gras. |
| Riesenskink | **Gelände:** An dampfenden Spalten ist es immer warm, dort sonnt er sich auch bei Wolken. |
| Kleiner Flughund | **Helfen:** Mit dem Traumlicht geweckt, schüttelt er die Palmenkrone, Früchte fallen herunter, die man als freies Futter nehmen kann. Oder **stören:** Zwei Flughunde an einer Frucht zanken, das Gekreische scheucht alles in der Nähe. |
| Zwergflusspferd | **Wetter:** Bei Regen kommt es von selbst an Land. Oder **stören:** Taucht es erschreckt ab, gibt es eine Welle, die Tiere am Ufer aufschrecken. Oder **helfen:** Es trampelt Gassen durchs Schilf. |
| Breitschnabelpapagei | **Kettenreaktion:** Der Schwarm ist die Alarmanlage der Lichtung, er kreischt, wenn man in der Nähe rennt, und alle scheuen Tiere werden wachsam. **Schlange:** Ein gefangener Papagei ist ein Lockvogel und plappert den zuletzt gehörten Ruf (siehe 6c). |

*Weitere Störenfriede:* **Krabben am Strand** schleppen Früchte seitwärts davon; die Schildkröte trottet hinterher, mit etwas Geschick lässt man die Krabbe für sich arbeiten. Später **Ratten** von den Segelschiffen.

*Gelände:*
- **Hohes Gras:** Ivy ist versteckt, sieht aber selbst schlechter.
- **Lava-Geröll (gebaut, Vulkan-Map):** Geröll-Ringe um die Skink-Spalten und die Schildkröten, dazu ein paar Ascheflecken. Jeder Schritt darauf knirscht (alle 24 px, der erste sofort), außer die Leise-Sohlen sind aktiv (grün). Tiere in 190 px Hörweite schrecken auf: ein dösender Skink wird wachsam, ein wachsamer oder draußen sitzender flieht ins Loch und bleibt 12 s drin. Die Schildkröte zieht sich zurück und bleibt mindestens 8 s im Panzer; frisst sie gerade, stört es sie nicht. Dodos gibt es auf dem Vulkan nicht.
  - Sichtbarer Krach: nur Zickzack-Kritzel links und rechts der Füße, die leicht pulsieren (Ringe/Schockwellen wirkten wie ein Erdbeben, verworfen).
  - Aufgeschreckte Tiere bekommen ein rotes „!“ (1,6 s, beim Skink auch über dem Loch). Die Schildkröte im Panzer zeigt das „!“ dauerhaft, mit einem Ring, der abläuft, bis sie wieder herauskommt (Schreckzeit, danach die Ruhe, die sie mit Abstand braucht).
  - Beim ersten Mal ein Funkspruch (noisyGround).
- **Dampfspalten:** warm; regelmäßige Dampfwolken, in denen man sich anschleichen kann (Timing mit Ansage).
- **Ufer:** Futter treibt langsam ab.

*Wetter:*
- **Regen:** nasse Leise-Sohlen quietschen und wirken kürzer, Futter weicht auf, Papageien sitzen still (keine Alarmanlage), das Flusspferd kommt heraus.
- **Wind:** Futter duftet weiter in Windrichtung, aber Tiere in Windrichtung riechen Ivy. Die Windrichtung zeigen die Palmen und ein Fähnchen an der Antenne.
- **Nebel:** Scheue Tiere sehen einen spät, man sieht sie aber auch spät, und der Rundflug des Papageis reicht nicht so weit.
- **Nacht:** Flughund kommt von selbst, Dodos schlafen.

*Belohnung für Können (Idee):* Ein **sanfter Fang** (das Tier wurde nie aufgescheucht) bringt mehr Vertrauen in der Zuflucht und mehr Zeitenergie. Dazu vielleicht **Sterne pro Lichtung** (alle gerettet, keins aufgescheucht, Spur gefunden). Einen eigenen Schwierigkeitsmodus soll es nicht geben.

### 5.7 Angeln
Stand 3. Dezember 2026. Angeln gehört zu einem Cozy-Spiel dazu.

**Entschieden:**
- **Die Mechanik kommt fast 1 zu 1 aus dem Zoo** (docs/plan-angeln.md dort): Schatten im Wasser, kleine Fische oft als Schwarm, große Fische allein, groß oder klein verrät der Schatten (die Art nicht), Seltenheitstabelle (häufig / selten / sehr selten), keine Geschicklichkeit (die Pose zuckt, „!“, einige Sekunden Zeit, zu spät heißt nur: weg), kein Müll. Man kann überall angeln, wo Wasser ist. Ein Fisch-Pool je Biom oder Kartentyp.
- **Blasenangel statt Haken:** Prof. Noah hat sie gebaut. An der Pose hängt eine Köderkapsel; beißt ein Fisch, umhüllt ihn eine Wasserblase, Ivy holt die Blase ein.
- **Untersuchen und freilassen:** Häufige Fische sind heutige Arten. Ivy vermisst sie (Art, Größe, Rekord ins Fischbuch), dann platzt die Blase am Ufer und der Fisch schwimmt davon.
- **Ausgestorbene Fische nimmt man mit:** Seltene und sehr seltene Fische sind ausgestorbene oder urzeitliche Arten. Ihre Blase schwebt neben Ivy her und fährt mit dem Aufzug nach oben.
- **Mitgenommene Fische kommen ins Aquarium der Zuflucht**, ohne Grenze.
- **Fische sind endlich pro Durchlauf:** Sie kommen auf den Maps nicht nach. Jede Lichtung hat eine feste Zahl Fischschatten. Was darin schwimmt, wird beim Ankommen ausgewürfelt. Angeln ist damit eine kleine Wahl unter vielen, kein endloses Sammeln.
- **Fische bringen Wissen** (9. Dezember 2026): erster Fang einer Art +1, dazu selten +2, sehr selten +4. Gespeichert gleich beim Fang (wie Bernstein).
- **Angeln ist Nebensache** (9. Dezember 2026): Auf jeder Lichtung gibt es Fische, kein Fischsymbol bei der Kartenwahl. Der Schatten zeigt nur groß oder klein, **Art und Seltenheit werden erst beim Fang gewürfelt**. Eine Fangmeldung wie im Zoo zeigt Name, Bild, Größe und ein Schild mit der Seltenheit (Rahmen und Schein in grün / blau / lila), darunter kurz „Neue Art!“, „Neuer Rekord!“, „Ausgestorben! Kommt mit“ und das Wissen (`src/ui/fishToast.js`).
- **Blasenangel von Anfang an** (9. Dezember 2026), nicht erst bei Quinn.
- **Aquarium in der Zuflucht** (9. Dezember 2026): Am Aquarium öffnet man direkt das Fischbuch (Seite „Fische“). Ort (9. Dezember 2026): **eigener Raum an der Beobachtungshöhle** (Innen-Gehege), Tür in deren linker Wand. Form: Grotte hinter Glas, die ganze Rückwand ist eine Scheibe, vorne Steg, Bänke und das Fisch-Pult (E öffnet die Seite „Fische“). Entwürfe `stil-tests/zuflucht-berg.cjs aquarium` (A Meer | Fluss hell, B ein Becken, C wie A tiefblau mit Leuchtpflanzen): **gewählt C**, das Licht passt am besten in die Höhle. Im Becken schwimmen nur die mitgebrachten ausgestorbenen Fische, links Meer, rechts Fluss. **Gebaut** (9. Dezember 2026: Abschnitt `aquarium` in `stil-tests/zuflucht-berg.cjs` (Tür „Aquarium ▸“ vorne in der linken Wand des Habitats, neben dem Höhlengang), lebende Fische in `src/aquarium.js` (höchstens 16, jede Art reihum, die größten zuerst; schwimmen waagerecht hin und her, wechseln die Höhe, nahe an der Scheibe, damit man sie sieht), Pult = Stelle `fishbook` (E öffnet das Buch auf „Fische“). Ohne Fische bleibt das Becken leer. Test: `?room=aquarium&fish`. Belebt (Andre, 9. Dezember 2026: sah tot aus, nicht committet): Tang und Leuchtpflanzen sind eigene Bilder und schwingen um ihren Fuß (Fische schwimmen dazwischen), ab und zu steigt eine kleine Blasenkette vom Grund auf (src/aquarium.js).
- **Alle Fische entworfen** (9. Dezember 2026, `stil-tests/fische.cjs`, ein Entwurf je Fisch im Stil von Quastenflosser A, **abgenommen und eingebaut** 9. Dezember 2026: der Grafik-Bau macht daraus `art/fish-<id>.svg`, gezeigt in der Blase, in der Fangmeldung und im Fischbuch): Papageifisch (türkis, rosa Schuppenränder, Schnabel), Doktorfisch (puderblau, schwarzes Gesicht, gelbe Rückenflosse), Riffbarsch (gelber Rücken, fünf schwarze Streifen), Dapedium (fast rund, Rautenschuppen), Aal, Grundel (Augen oben), Urzeit-Lungenfisch (Paddelflossen, Speerschwanz), Panzerfisch (Knochenpanzer, Arme). Spielgröße: Quastenflosser ~ Ivys Größe, die anderen nach Wurzel der Länge (kleine nicht winzig).
- **Fischbuch = eigene Seite im Tierbuch** (Reiter „Fische“, 9. Dezember 2026): je Gewässer alle Arten, gefangene mit Bild, Seltenheit, Zahl und größtem Fisch, ausgestorbene mit der Zahl im Aquarium; ungefangene als Umriss.
- **Großes Aquarium in der Zuflucht** (9. Dezember 2026): Dort schwimmen die seltensten Fische, man sieht sie von der Seite (wie im Zoo-Spiel). Fische werden deshalb in der Seitenansicht gezeichnet.
- **Logik gebaut** (9. Dezember 2026, `src/fishing.js`, noch ohne Fisch-Grafiken und Angel-Pose): neues Werkzeug **Blasenangel** (`rod`) im Gürtel auf jeder Lichtung außer Übungsinsel und Endling-Lichtung. 3–5 Schatten je Lichtung, 2–3 Kacheln vor dem Ufer (am schmalen Fluss direkt am Ufer); groß = ein Fisch, klein = Schwarm aus 2–3 (im Bild); **je Schatten nur ein Fang** (Andre, 9. Dezember 2026: dreimal am selben Platz war zu viel), auch beim Schwarm, und nach „Weg!“ ist der Platz ebenfalls leer. Seltenheit 82 / 15 / 3 (sehr selten gibt es noch nicht, fällt auf selten zurück). Pool je Gewässer: Fluss (Kacheln mit Strömung) Aal, Grundel / Urzeit-Lungenfisch, sonst Meer und Lagune: Papageifisch, Doktorfisch, Riffbarsch / Quastenflosser. Seltene kleine Fische (9. Dezember 2026, Seltenheiten noch nicht fest, Andre): Meer Dapedium (Schuppenfisch der Jurazeit), Fluss Panzerfisch (Bothriolepis); so kann auch ein Schwarm einen seltenen bringen. Sehr selten: Kreissägenhai (Meer), Hyneria (Fluss). Ablauf: in Wurfweite (175) E = Auswerfen, Fisch schwimmt zur Pose (1,4–3,6 s), Pose zuckt mit „!“, 2,8 s Zeit für E = Einholen, sonst „Weg!“. Weggehen holt die Schnur ein (vor dem Biss ohne Verlust). Vermessen (Name und cm, „Neuer Rekord!“), häufige platzen am Ufer, mitgenommene **fliegen in ihrer Blase zur Arche hinauf** (kurz schweben, dann immer schneller senkrecht nach oben, kleiner werdend, mit Leuchtspur und Funken; Schatten am Boden schrumpft; 10. Dezember 2026) (Andre, 9. Dezember 2026; vorher schwebte eine Kette über Ivys Kopf und störte). Gespeichert beim Hochfahren: `coll.fish.book` (je Art Zahl und größter Fisch) und `coll.fish.tank` (mitgenommene, fürs Aquarium), dazu `exp.fish` für den Durchlauf. Noch offen: Fische schwimmen auf der Lichtung noch nicht (Standbilder).
- **Super seltene Fische: 2 je Biom** (Andre, 9. Dezember 2026), Stufe „Sehr selten“ (lila, +4 Wissen), je einer im Meer und einer im Fluss. Arten (Vorschlag, nur die Inseln gezeichnet):
  - Inseln: **Kreissägenhai** (Helicoprion, Meer, ~300 cm, Zahnspirale im Unterkiefer) und **Hyneria** (Fluss, ~250 cm, riesiger Quastenflosser-Räuber mit Fangzähnen). Entwürfe in `stil-tests/fische.cjs` (`node stil-tests/fische.cjs super` → `fische-super.png`, alle 8 gezeichnet). **Im Spiel** (9. Dezember 2026: Stufe „Sehr selten“ (3 %), nur aus großen Schatten (Schwärme bringen höchstens „Selten“), ausgestorben, kommen ins Aquarium. Im Aquarium gleiten Fische jetzt an Rückwand und Scheibe entlang, wenn sie anstoßen, damit auch große Platz haben.
  - Eiszeit: Säbelzahnlachs (Süßwasser), Megalodon-Jungtier (Meer).
- **Eiszeit-Fische festgelegt** (Andre, 11. Dezember 2026; Entwürfe `node stil-tests/fische.cjs eis` → `fische-eis.png`, abgenommen): eigene Pools `iceRiver` (Teich, See, Bäche, Gletschersee, Waldweiher) und `iceSea` (Meer der Felsküste), auf Eiszeit-Karten statt der Inselfische. Süßwasser: Seesaibling (häufig, groß), Äsche (häufig, Schwarm), Ur-Stör (selten, groß), Kilch (selten, Schwarm; Renke, seit ~1970 ausgestorben), Säbelzahnlachs (sehr selten). Meer: Kabeljau (häufig, groß), Hering (häufig, Schwarm), Seekatze/Chimäre (selten, groß), Eisfisch (selten, Schwarm; nicht ausgestorben, Spielspaß vor Genauigkeit), Megalodon-Jungtier (sehr selten). Kabeljau und Hering gehen an den Riesenalk. Im Fischbuch als „Eiszeit · Süßwasser“ und „Eiszeit · Meer“, im Aquarium Süßwasser rechts, Meer links. Eingebaut in `src/fishing.js` (nicht committet).
  - Australien: Dunkleosteus (Meer, Riesen-Panzerfisch), Gogonasus (Fluss).
  - Kreidezeit: Xiphactinus (Meer, Raubfisch mit Fangzähnen), Onchopristis (Fluss, Riesen-Sägerochen).
- **Ivys Angel-Pose** (9. Dezember 2026): 4 Entwürfe in `stil-tests/angel-pose.cjs`, **gewählt B „Lässig“** (eine Hand am Griff, Angel flach über dem Wasser, leicht zurückgelehnt, anderer Arm locker). Gebaut: Bögen `girl-fishCast` (14), `fishWait` (48), `fishBite` (12, Spitze ruckt nach unten), `fishReel` (24, Angel hochreißen), je auch `…Back` (Angel nach oben links); Angel mit türkisem Griff, Rolle, Blasenring vorn (`rod` in `stil-tests/girl.cjs`). Die Schnur setzt an der Spitze je Bild an (`tips` im Bogen).
- Erster Fisch: Quastenflosser, 4 Entwürfe in `stil-tests/fisch-varianten.cjs` (9. Dezember 2026), gewählt: **A Klassisch** (stahlblau, weiße Flecken, Lappenflossen, Schwanz mit drittem Lappen; erst D, dann doch A). Im Aquarium etwas kleiner als Ivy groß ist (Spielspaß vor Genauigkeit, echt wäre er fast 2 m lang).

- **Glitzerwurm: Köder aus den Erdhügeln** (entschieden 29. Dezember 2026, Andre; noch nicht gebaut). Er kriecht manchmal zusätzlich zum Bernstein aus einem Hügel (etwa jeder 5., 3b.8).
  - **Macht Fische besser, schaltet das Angeln nicht frei:** Die Blasenangel hat man von Anfang an. Außerdem braucht man fürs Landkrokodil gefangene Fische als Köder, ohne Wurm käme man dort sonst nicht weiter.
  - **Wirkung:** Der nächste Fang aus einem **großen Schatten** ist mindestens selten (blau), mit etwa 15 % statt 3 % sehr selten (lila). Schätzwerte.
  - **Kein neuer Knopf:** An großen Schatten hängt er automatisch an der Angel, an kleinen wird er nicht verbraucht. Seltene Schwarmfische (z. B. Dapedium) bleiben also normales Glück.
  - **Man behält Würmer über den Durchlauf hinaus.** Anzeige: kleiner Wurm mit Zahl an der Angel, sonst nirgends.
  - Hilft bei den seltenen Meeresfischen der Fisch-Sets und damit beim Taucherhelm.
- **Fisch-Sets bauen den Taucherhelm** (entschieden 21. Dezember 2026, Andre; noch nicht gebaut). Problem vorher: Die Fische landeten nur im abgetrennten Aquarium-Raum, das war zu wenig. Jetzt schalten sie neues Spiel frei:
  - **Ein Set je Biom:** alle häufigen und seltenen Meeresfische des Bioms gefangen (die sehr seltenen und die Tiefenfische zählen nicht, sie bleiben Extra). Inseln: Papageifisch, Doktorfisch, Riffbarsch, Dapedium, Quastenflosser. Eiszeit: Kabeljau, Hering, Seekatze, Eisfisch.
  - **Das Inseln-Set und das Eiszeit-Set bringen je ein Teil des Taucherhelms**, Prof. Noah baut ihn daraus (in der Vitrine der Werkstatt). Mit fertigem Helm erscheint in Australien die Tauchlichtung **Riff** bei der Kartenwahl (5.8). Australien kommt spät (150 Wissen), das Angeln hat so über viele Durchläufe ein Ziel.
  - **Im Fischbuch** zeigt jedes Biom einen Balken „Meer 3/5“ mit dem Helmteil am Ende, damit man das Ziel ohne Text sieht.
  - **Auch in der Biomwahl angeteast** (Andre, 21. Dezember 2026: sonst zu versteckt im Fischbuch; Form noch Vorschlag): Die Karten von Inseln und Eiszeit tragen unten ein kleines Abzeichen mit Fisch-Symbol, „3/5“ und dem Helmteil (grau, fertig leuchtend). Das Moodbild von Australien zeigt unten einen Schnitt unter die Wasserlinie: das Riff dunkel und verschwommen, davor der Helm als Umriss mit Schloss. Ist der Helm fertig, wird das Riff bunt.
  - Was das Set in Australien und der Kreidezeit bringt, ist offen (z. B. ein besonderer Köder oder der Fisch-Endling des Bioms).

**Vorschläge (noch offen):**
- Fisch-Beispiele (Spielspaß vor Genauigkeit):

| Biom / Gewässer | häufig (freilassen) | selten / sehr selten (mitnehmen) |
|---|---|---|
| Inseln, Lagune und Riff | Papageifisch, Doktorfisch, Riffbarsch | Quastenflosser (galt als ausgestorben, 1938 im Indischen Ozean wiederentdeckt) |
| Inseln, Fluss | Aal, Grundel | Urzeit-Lungenfisch |
| Eiszeit | Saibling, Äsche | Säbelzahnlachs (gab es wirklich, mit kleinen Hauern) |
| Kreidezeit | kleine Urfische | Xiphactinus-Junges, Ammonit als lustiger Beifang |
| Fluss Asien (später) | Karpfen | Schwertstör (ausgestorben 2019) |

- Später vielleicht **Fisch-Endlinge**, z. B. der letzte Schwertstör, mit mehreren Phasen beim Angeln.

### 5.8 Tauchlichtungen (Unterwasser)
Stand 3. Dezember 2026. Im Zoo war die Unterwasserwelt ein Höhepunkt.

**Entschieden:**
- **Nur eine Tauchlichtung im ganzen Spiel: das Riff in Australien** (Andre, 21. Dezember 2026; ersetzt „eine Tauchlichtung je Biom“, das war zu viel). Ein Kartentyp des Bioms Australien, erscheint bei der Kartenwahl erst mit fertigem Taucherhelm (Fisch-Sets, 5.7). Gegensatz zur Dürre: an Land rot und trocken, unter Wasser bunt und voller Leben.
  - **Inseln:** kein Tauchen, Angeln vom Ufer bleibt. **Eiszeit:** kein Tauchen (Eiswasser wirkt seltsam, unter Wasser grau); die Stellersche Seekuh frisst Tang an der Oberfläche und wird vom Ufer oder einer Eisscholle aus mit Tang gelockt, auf einer Küstenkarte. **Kreidezeit:** Urmeer als zweite Tauchlichtung erst entscheiden, wenn das Riff steht.
  - **Tiere im Riff (Vorschlag, offen):** Zeitriff nach dem Gogo-Riff (echtes versteinertes Urzeit-Riff in Westaustralien): Dunkleosteus und Gogonasus zwischen den Korallen, dazu Meeresschildkröte und Dugong-Mutter mit Kalb (mit Seegras locken). Spielspaß vor Genauigkeit.
- **Werkzeuge in Wasserform, gleiches Prinzip:** Unter Wasser gibt es keine neuen Werkzeuge. Jedes hat eine Wasserform mit derselben Wirkung, man muss nichts neu lernen.

| Werkzeug | Unter Wasser | Prinzip bleibt |
|---|---|---|
| Futterbeutel | Futterkapsel (Tang, Muscheln), sinkt langsam ab | locken, Spur |
| Leise-Sohlen | Leise-Flossen | scheue Tiere fliehen später |
| Ruf-Rekorder | Unterwasser-Mikrofon | Ruf aufnehmen und abspielen (Walgesänge, Robbenrufe) |

- **Strömungen** als eigene Mechanik nur unter Wasser: Sie tragen Ivy, Futterkapseln und Tiere in eine Richtung. Man kann sie nutzen (Futter zu einem Tier treiben lassen) oder muss sie umschwimmen. Gehört zu Gelände und Wetter (5.6).

**Vorschläge (noch offen):**
- **Ivy taucht** mit einem Taucherhelm von Prof. Noah (Glaskugel mit Schläuchen, aus Schrott gebaut). Sie schwimmt wie sie läuft, die Ränder blockieren.
- **Kein Luftvorrat:** Er wäre Zeitdruck (5.1).
- **Der Aufzug wird zur Tauchglocke:** Die Plattform sinkt als Glaskuppel an den Seilen unter Wasser, die Tiere schwimmen hinein, sie fährt hoch.
- **Begleiter** kommen mit: Der Robo-Vogel bekommt eine kleine Taucherglocke, sein Rundflug wird zur Schwimmrunde.
- Tiere (alte Liste aus der Zeit „eine Tauchlichtung je Biom“, nur noch Ideensammlung; gilt nur Australien-Riff, siehe oben):

| Biom | Tauchlichtung | Tiere |
|---|---|---|
| Inseln | Lagune und Riff | Mönchsrobbe, Riesen-Meeresschildkröte, Quastenflosser als besonderer Fisch |
| Eiszeit | Kelpwald im Beringmeer | Stellersche Seekuh (mit Tang locken), Japanischer Seelöwe, Riesenalk taucht |
| Südamerika | Küste | Meeresfaultier (Thalassocnus, tauchte wirklich im Meer) |
| Kreidezeit | Urmeer | Archelon-Junges (Riesenschildkröte), Plesiosaurier-Junges, Mosasaurus-Baby, Ammoniten |

- Die Stellersche Seekuh (riesig, wirklich ausgerottet) kommt ohne Tauchen, vom Ufer der Eiszeit aus (siehe oben).

### 5.9 Varianten, Charakter und lebendige Tiere
Stand 3. Dezember 2026. Varianten stärken den Sammeltrieb; anders als im Zoo sind wir durch die Teile-Grafik bei Farbe, Muster, Form und Größe frei.

**Varianten (entschieden):**
- **Feste, benannte Varianten in drei Stufen: häufig, selten, episch.** Im Tierbuch hat jede Variante einen leeren Umriss, den man füllt.
- **1–3 Varianten je Stufe (Andre, 4. Dezember 2026)**, je nachdem, was uns bei einer Art einfällt; keine feste Zahl. Ausgewürfelt wird zuerst die Stufe (Vorschlag: selten 15 %, episch 3 %), dann die Variante innerhalb der Stufe. So bleibt eine Stufe gleich selten, egal wie viele Varianten eine Art hat. Zwei Varianten derselben Stufe müssen sich in Spielgröße klar unterscheiden.
- **Dodo (gewählt 4. Dezember 2026, `stil-tests/dodo-varianten.cjs`):** selten **brauner Dodo** (S1, warmes Graubraun, sandfarbener Schwanz) und **gesprenkelter Dodo** (S2, helle Tupfen); episch **weißer Dodo** (E1, langer Federbusch, kleiner Schopf) und **Königs-Dodo** (E4, fast schwarz, weißer Busch und Schopf, 1,15-mal so groß). Verworfen: Rostschwanz (S3), Schopf-Dodo (E2), Riesen-Dodo (E3). Aussehen über `LOOK` in `dodo.cjs` (Farben, Schopf, Busch, Tupfen), vorn und hinten.
- **Riesenschildkröte (gewählt 4. Dezember 2026, `stil-tests/tortoise-varianten.cjs`):** selten **dunkle Schildkröte** (S1, fast schwarzer Panzer, dunklere Haut) und **Moos-Schildkröte** (S3, Moospolster oben); episch **uralte Riesin** (E3, 1,25-mal so groß, verwittert grau, Moos und Blümchen) und **Bernstein-Schildkröte** (E4, goldbraune Platten). Verworfen: Sandpanzer (S2), Sattelrücken (E1, in Spielgröße kaum zu sehen), Strahlen-Panzer (E2). `LOOK` in `tortoise.cjs`: Panzerfarben, Haut, Moos, Blümchen, Strahlen, Sattelrücken.
- **Riesenskink (gewählt 4. Dezember 2026, `stil-tests/skink-varianten-selten.cjs`):** selten **Oliv-Skink** (S1, olivgrünes Braun) und **gebänderter Skink** (S2, dunkle Querbänder statt Tupfen); episch **Rotkopf-Skink** (E2, leuchtend orangeroter Kopf auf dunklem Körper; Andre: Kontrast stärker) und **Streifen-Skink** (E4, dunkel mit hellen Längsstreifen und blauem Schwanz). Verworfen: dunkler Skink (S3), Blauzungen-Skink (E1), Riesen-Skink (E3). `LOOK` in `skink.cjs`: Farben, Kopf- und Schwanzfarbe, Querbänder, Streifen, Tupfen an/aus.
- **Rotralle (gewählt 4. Dezember 2026, `stil-tests/rail-varianten-selten.cjs`):** selten **Kastanien-Ralle** (S1, dunkles Kastanienrot, lange zurückgekämmte Haube) und **Halsband-Ralle** (S4, helles Halsband, lange Schwanzfeder); episch **Perl-Ralle** (E2, dunkelbraun mit weißen Tupfen) und **schwarze Ralle** (E4, fast schwarz, rote Augen und Beine, gelbgrüner Schnabel). **Andre: Seltene Varianten brauchen auch eine andere Gestalt (Haube, Schwanz …), nur Farbe ist zu wenig.** `LOOK` in `rail.cjs` baut auf Gestalt F auf: Farben, Tupfen, Haubenfarbe, Iris, Haube (`long`, `tuft`), Schwanz (`fan`, `long`), Halsband.
- **Kleiner Flughund (gewählt 4. Dezember 2026, `stil-tests/flyingfox-varianten-selten.cjs`):** selten **Langohr-Flughund** (S2, große Ohren, lange Schnauze, graubraun) und **Rotfuchs-Flughund** (S4, rotbraun, größere Ohren); episch **heller Flughund** (E3, cremefarbene Flügel, rosa Haut, große Augen) und **Riesen-Flughund** (E4, 1,3-mal so groß, fast schwarz, orange Mähne). Beide eines Paares bekommen dieselbe Variante. `LOOK` in `flyingfox.cjs` baut auf Gestalt A auf: Farben, Kopf, Augen, Schnauze, Ohren, Flügelgröße, dazu Mähne, Ohrbüschel, Kappe.
- **Riesenlemur (gewählt 4. Dezember 2026, `stil-tests/lemur-varianten-selten.cjs`):** selten **Halskrausen-Lemur** (S1, weiße Halskrause, bräunliches Grau) und **Pinselohr-Lemur** (S2, große dunkle Ohrpinsel, rotbraun); episch **Blauaugen-Lemur** (E1, fast schwarz, blaue Augen, Ohrpinsel, ungeringelter Schwanz) und **Gold-Lemur** (E3, goldgelb, orange Kappe, gold geringelter Schwanz). `LOOK` in `lemur.cjs` nutzt die Formteile der ersten Entwürfe (Ohren, Halskrause, Kappe, Maske, Ringe, Schwanzlänge, Fülle), dazu Größe und Farbe der Ohrpinsel.
- **Zwergflusspferd (gewählt 4. Dezember 2026, `stil-tests/hippo-varianten-selten.cjs`):** selten **Schiefer-Flusspferd** (S1, schiefergrau, Schnurrhaare, etwas länger) und **Schlamm-Flusspferd** (S2, braungrau mit Schlammspritzern); episch **rosa Flusspferd** (E1, ganz rosa, roter Schweiß) und **geschecktes Flusspferd** (E2, schiefergrau mit großen hellen Flecken). `LOOK` in `hippo.cjs`: Farben, Maße, Schlamm, dazu Ohrgröße, Hauer, Schnurrhaare, Pinselschwanz, Flecken, Schweiß.
- **Breitschnabelpapagei (gewählt 4. Dezember 2026, `stil-tests/parrot-varianten-selten.cjs`):** selten **Langschwanz-Papagei** (S2, sehr langer Schwanz, olivgrau) und **Bürstenkopf-Papagei** (S4, kurze Bürstenhaube, größerer Schnabel, hellgrauer Kopf); episch **grüner Papagei** (E2, grün, gelber Bauch, rote Haube) und **Weißkopf-Papagei** (E3, weißer Kopf und Haube, dunkler Körper). Im Schwarm würfelt jeder Vogel für sich. `LOOK` in `parrot.cjs`: Farben, Haube (Länge, Federzahl, Farbe), Schwanz, Schnabel, Kopf, Augenring, Gesicht, dazu Wangenfleck.
- **Im Spiel (4. Dezember 2026):** Varianten stehen als `RARE` im Figuren-Skript; `tools/build-art.cjs` baut je Variante eigene Bögen (`dodoE1-walk` …) und Bildchen (`icon-dodoE1`). Beim Erscheinen würfelt `rollVariant` (ClearingScene, `VARIANT_ODDS`: selten 15 %, episch 3 %), der Größenfaktor skaliert Bild und Kopfposition. Beim Fang meldet sich Prof. Noah („Moment… ein brauner Dodo? Der ist selten!“, episch: „Davon habe ich bisher nur gelesen!“). Zum Testen `?variant=E1` (oder `none`). Die Tierliste oben links zeigt bewusst **keine** Varianten (Andre, 4. Dezember 2026), nur die Art. Flughund-Paare bekommen dieselbe Variante, im Papageienschwarm würfelt jeder Vogel für sich. Anzeige im Tierbuch: siehe 7b.
- **Laden in Paketen (gebaut 27. Dezember 2026):** `npm run build` bündelt Bilder (je Tier und Variante, Figur, Karte) und kurze Töne zu Paketen in dist/packs (tools/pack-art.mjs, Regel src/packRule.js); src/artPack.js lädt sie, versucht hängende oder fehlende Dateien neu und zeigt bei Zeitsprung, Übergang und Tal einen Ladebalken. Waldkarte bei 600 ms Verzögerung: 50 s → 10 s. Beim Entwickeln (npm run dev) lädt alles einzeln. Atlanten (fertig gerasterte Bilder) erst kurz vor der Veröffentlichung.
- **Ladezeit (Problem, später lösen; Andre, 4. Dezember 2026):** Jede Variante hat eigene Bildbögen (alle Animationen), dadurch sind es jetzt 502 Bögen statt rund 200. `preload` in ClearingScene lädt und rastert beim Start **alle** Bögen aus `art.sheets`, auch die Varianten (und Arten), die auf der Lichtung gar nicht vorkommen. Auf dem Tablet kostet das Ladezeit und Grafikspeicher. Ideen: erst würfeln, dann nur die Bögen der gewürfelten Varianten und der Arten der Karte laden (Varianten vorab je Lichtung festlegen, z. B. in `init` oder im Expeditionsplan); oder Varianten nicht als eigene Bögen, sondern beim Laden aus dem Grundbogen umfärben (geht nur für reine Farbvarianten, nicht für Formteile).
- Unterscheiden dürfen sie sich in Farbe, Muster, Form (Teile tauschen: Federschopf, Schnabel, Hörner, Schwanz) und Größe. Nur natürliche Farben.
- **Seltene und epische Varianten sind zunächst gleich schwer zu fangen** wie die häufigen. Man sieht sie auf der Lichtung direkt an Farbe und Form.
- Idee für später: groß und klein als zweites Häkchen je Variante (wie bei den Fischen im Zoo).

**Charakter (entschieden):**
- Jedes Tier hat einen Charakter (z. B. verfressen, verspielt, verschlafen, neugierig, schreckhaft). **Er hat keine Wirkung beim Fangen.**
- Er zeigt sich nur im Verhalten: Er bestimmt die Mischung der Ruheanimationen (das verfressene Tier frisst öfter, das verspielte jagt die anderen). In der Zuflucht wirkt er wie im Zoo auf die Freundschaft.
- Er darf nicht von den eigentlichen Mechaniken ablenken (siehe die Regeln unten).
- Idee für später, falls sich das Fangen nach dem Testen zu flach anfühlt: kleine Fangwirkung je Charakter, mit Vor- und Nachteil (verfressen riecht Futter weiter, klaut es aber auch …).

**Lebendige Tiere, ohne abzulenken (entschieden):**
- **Nur das Bereit-Zeichen zählt.** Ob man ein Tier jetzt aufnehmen oder fangen kann, zeigt bei jeder Art dasselbe Zeichen: der pulsierende Aufnahme-Ring. Was das Tier sonst gerade tut, spielt keine Rolle.
- **Ruheanimationen (fressen, dösen, putzen, strecken, gähnen, spielen) ändern nie, ob man ein Tier fangen kann.** Ein Dodo, der sich hinlegt, ist genauso fangbar wie vorher.
- **Charakter-Animationen hören auf, wenn Ivy näher kommt (Andre):** Von weitem kann man das Verhalten beobachten; kommt Ivy näher, unterbricht das Tier, was es gerade tut, und schaut zu ihr. Beim Fangen spielt der Charakter dann keine Rolle mehr. Das Hinschauen zeigt nebenbei, dass das Tier einen bemerkt hat.
- **Hürden-Zustände werden davon nicht unterbrochen.** Der dösende Skink döst weiter, die fressende Schildkröte frisst weiter, wenn Ivy kommt, sonst würde das Näherkommen die Hürde kaputt machen. Hürden-Zustände haben eine eigene Haltung, die das Tier nur dann zeigt (z. B. der Skink flach mit seitlichen Beinen), und dazu den Ring.
- Folgende Tiere in der Schlange spielen keine Charakter-Animationen, höchstens kurz, wenn Ivy lange stehen bleibt.
- **Ein Satz Ruheanimationen pro Körperbau** (Vogel, Vierbeiner, Echse), den jede Art nutzt. Dadurch bleibt der Aufwand pro Tier klein.
- Gruppen spielen miteinander (Dodos jagen sich kurz, Junge bleiben bei der Mutter). Ruft man, hört das Spiel sofort auf.
- Nicht zu oft: Die meiste Zeit stehen und wandern die Tiere ruhig, sonst wird die Lichtung unruhig.

---

### 5.10 Drei Fangwege und das Labor (Idee 24. Dezember 2026, Andre; Schritt 1 gebaut, zum Testen)
**Problem (Andre):** Egal welche Boni man hat oder wofür man sich entschieden hat, man macht immer exakt die gleichen Abläufe. Jede Art hat genau eine Lösung (ihre Hürde), darum spielt sie sich in jedem Durchlauf gleich, und die Boni ändern nur Zahlen. Roguelike wird es erst, wenn es für ein Tier mehrere Herangehensweisen gibt und Boni verschiedene davon stärken.

**Die drei Wege** (die gibt es schon, aber jede Art hat nur einen):
- **Anschleichen:** selbst hingehen. Scheitert, wenn das Tier einen entdeckt (Augen, Ohren, Nase).
- **Anlocken:** das Tier kommt zu Ivy (Futter, Rufe, Angeln). Scheitert, wenn es das Interesse verliert, ein anderes Tier das Futter wegfrisst oder Ivy im Wind steht.
- **Ort vorbereiten:** das Tier läuft in etwas hinein (Schollen schieben, Sickerloch graben, am Weg warten, später eine sanfte Kastenfalle). Scheitert, wenn es falsch liegt oder das Tier Ivy beim Vorbereiten sieht.

**Jedes Tier = Profil + eine Eigenheit.** Profil: Sinne (Augen/Ohren/Nase), Rhythmus (wie oft und lange es aufschaut), Bewegung (steht, bummelt, feste Wege, versteckt), Folge beim Aufschrecken. Die Eigenheit verbiegt eine Regel (Dodo neugierig, Schildkröte Panzer, Ralle unsichtbar im Gras). Faustregel: je Art ein leichter, ein schwieriger und ein kaum gangbarer Weg, je Art anders verteilt; was leichter ist, hängt auch von der Lichtung ab (Wetter, Deckung, Tageszeit).

**Aufschrecken bleibt teuer, aber je Art anders** (Andre): Es kostet den sanften Fang und damit Energie, dazu Zeit und Ortswechsel, und es kann andere Tiere anstecken. Darum vorerst **kein** „nach 2× Aufschrecken ist das Tier weg“. Stärker ist, wenn die Folge zur Art gehört: die Schildkröte kostet nur Zeit, der Papagei alarmiert die halbe Lichtung. Ansteckung macht die Reihenfolge zur Entscheidung (Alarmanlagen wie Papagei, Pfeifhase, Ente zuerst holen?).

**Bestand (Vorschlag, ✓ leicht · ◐ schwer · ✗ kaum; fett = heute):**

| Art | Schleichen | Locken | Ort vorbereiten | Aufschrecken |
|---|---|---|---|---|
| Dodo | ✓ | **✓** | ✗ | flattert kurz weg, schnell wieder ruhig, Partner schaut auf |
| Schildkröte | **✓** | **◐** langsam | ✗ | Panzer: kein Ortswechsel, nur Zeit |
| Skink | **✓** bei Wolken | ◐ | ◐ Sonnenfelsen | in der Spalte, lange weg |
| Flughund | ◐ schlafend | **✓** | ✗ | Paar zieht in einen anderen Baum |
| Rotralle | ◐ hört alles | **◐** | ✓ Wechselweg | anderes Versteck, neu suchen |
| Lemur | **✓** letztes Stück | ◐ | **✓** Krach + Landeplatz | zurück in den Baum |
| Papagei | ✗ Wächter | **✓** Rufe | ✗ | Schwarm alarmiert alle |
| Flusspferd | ✗ | ◐ | **✓** am Weg stillstehen | taucht ab, woanders hoch |
| Mammut | ✗ | **✓** Spur | ◐ | Kreis, Herde eine Weile zu |
| Wollnashorn | ◐ | **✓** | ✗ | Sturm (selbst ein Weg: schnell, nicht sanft) |
| Riesenhirsch | **✓** | ◐ | ✗ | röhrt, alarmiert |
| Pfeifhase | ◐ | **✓** Heu | ◐ Bau | Pfiff alarmiert alle |
| Labradorente | ◐ | ✗ | **✓** Schollen | fliegt laut auf |
| Riesenalk | ◐ | **✓** Angeln | ✗ | ins Wasser, weg |
| Teratorn | ✗ | **✓** | ✗ | kreist lange |

Nur ein ✓ (hier fehlt die Wahl): Papagei, Teratorn, Ente, Alk, Mammut. Das Wollnashorn ist das Vorbild für Abwägungen (schnell gegen sanft). Boni sollen später Spielstile bauen (Schleicher, Locker, Fallensteller) statt Zahlen; die Lichtungs-Karte zeigt dann, welche Arten und welches Gelände kommen.

**Das Labor (`?lab`, `src/lab.js`):** eigene Testlichtung (Hochgras, ohne Makaken, Flughunde, Papageien, Arm-Scan), nur Dodo, Schildkröte und Ralle. Das normale Spiel bleibt unberührt: nur Tiere mit `a.lab` laufen über das Modul (Haken in `ClearingScene`: ready, scare, update, frame, Ring, Lockvogel aus). Anzeige oben links: Verdacht je Tier, Zustand, wie oft erschreckt, ob Ivy schleicht oder im hohen Gras steht. In kleinen Schritten:
1. **Anschleichen** (gebaut 24. Dezember 2026): Wachsamkeits-Rhythmus. Beschäftigt (fressen, geduckt) sieht das Tier nichts, nur die Ohren hören; wachsam (Kopf hoch) füllt jede Bewegung in Sichtweite den Verdacht (Ring mit Augen, nah schneller), Stillstehen leert ihn. Schleichen: Sichtweite ×0,6, Hörweite ×0,3; hohes Gras: Sichtweite ×0,5; Krach (Rennen, Geröll) +0,6 auf einmal. Ab der Hälfte etwa schaut es auf und bleibt wachsam. Voll = aufgeschreckt (sanfter Fang weg, rotes „!“), andere in der Nähe werden wachsam (0,75, nie voll: aufschrecken kann nur Ivy).
   - **Dodo:** sieht 190, hört 110, frisst 2,5–5 s, schaut 0,9–1,6 s (oft, kurz). Neugier: steht Ivy über 1 s still in der Nähe (280) und er ist ruhig, kommt er auf sie zu. Erschreckt: flattert 140–220 weg, beruhigt sich schnell, steckt im Umkreis 240 an.
   - **Schildkröte:** sieht 250, hört 80, frisst 6–10 s, schaut 2,8–4,2 s (selten, lange), Verdacht legt sich langsam. Erschreckt: Panzer 10 s (läuft nur, wenn Ivy weiter als 130 weg ist), kein Ortswechsel, steckt niemanden an.
   - **Ralle:** sieht 150, hört 300 (gehen ja, schleichen kaum), duckt sich 3–6 s im Gras, trippelt oder schaut 1–2 s. Erschreckt: rennt in einen anderen Grasfleck, 8 s kaum zu sehen, Warnruf steckt im Umkreis 400 an.
   - **Nachgeschärft (Andre, 24. Dezember 2026: „recht easy“):** Sieht ein wachsames Tier Ivy sich bewegen, **weicht es ein Stück zurück** (Dodo 45–75, Schildkröte 18–30, Ralle 40–70, weg von Ivy) und bleibt dort; frühestens nach 1,2 s wieder. Jeder kurze Fehler macht den Weg länger.
   - **Platzwechsel (Andre, 24. Dezember 2026):** Jedes Tier zieht nach einer Weile von selbst an einen neuen Platz, je Art verschieden oft: Ralle alle 18–30 s (180–400 weit, in einen anderen Grasfleck), Dodo alle 25–40 s (160–300), Schildkröte alle 45–70 s (90–160). Unterwegs ist es wachsam. Wer zu lange schleicht, fängt von vorn an; so zählt die Langsamkeit beim Schleichen. Kostet nichts außer Zeit, und nicht, wenn Ivy schon näher als 110 ist. Die Anzeige zeigt „zieht gleich um“ (6 s vorher) und „zieht um“.
   - **Aus der Nähe (Andre, 24. Dezember 2026: bei der Ralle konnte man daneben stehen bleiben und aufnehmen):** Wachsame Tiere sehen Ivy aus der Nähe auch im Stehen (Ralle 120, Schildkröte 90, Dodo 55; Schleichen ×0,8), der Verdacht steigt dann weiter (Ralle 0,8/s, Schildkröte 0,5, Dodo 0,3). Aufnehmen geht nur, solange der Verdacht unter „wachsam“ liegt: Man muss den Moment abpassen, in dem das Tier beschäftigt ist. Während der Aufnahme kein Auge.
   - **Ralle hört Schleichen kaum** (Andre, 24. Dezember 2026: „sie erschrickt immer, egal wann“): Ihre Hörweite beim Schleichen war größer als der Aufnahme-Abstand, auf dem letzten Stück füllte sich der Verdacht also immer. Jetzt eigener Faktor je Art (`sneakHear`): Ralle ×0,12 (Gehen hört sie weiter von weit her), Dodo und Schildkröte ×0,3. Der Weg zur Ralle: schleichen, solange sie geduckt ist, dann gleich aufnehmen.
   - **Schwerer** (Andre, 24. Dezember 2026: „sehr einfach, vielleicht wegen des hohen Grases“): im Labor schleicht Ivy langsamer (×0,42 statt ×0,6, `LAB_SNEAK`), hohes Gras deckt weniger (Sichtweite ×0,7 statt ×0,5).
   - **Kaum hohes Gras** (Andre, 24. Dezember 2026: wie fühlt sich Anschleichen ohne Deckung an?): im Labor nur noch ein Fleck von 3×3 Kacheln um jede Ralle (`labGrass` in src/lab.js); `?lab&grass` = volle Graskarte.
   - **Von vorn schwer, von hinten leicht** (Andre, 24. Dezember 2026): Sehen nur im Sichtkegel nach vorn (halber Winkel: Dodo 150°, Ralle 110°, Schildkröte 57°), dahinter nur ein Teil der Sichtweite (Dodo 0,6, Ralle 0,5, Schildkröte 0,2) und kein Nahbereich. Hören bleibt rundum; hört ein Tier Ivy hinter sich, dreht es sich nach 0,5 s zu ihr. Wachsam und ruhig schaut es sich um (dreht sich alle 1,2–2,6 s). Die Schildkröte wird so zum Rücken-Tier, der Dodo sieht fast rundum, der Ralle ist die Richtung fast egal. **Sichtkegel** am Boden, solange das Tier schaut (hell, orange, wenn es dich sieht; ein feiner Kreis zeigt, wie weit es nach hinten sieht), **K** schaltet ihn, `?lab&cone=0` aus. Die Pupille im blassen Auge zeigt die Blickrichtung.
   - **Icons, vier Stufen** (Andre, 24. Dezember 2026: man sah nicht, wann ein Tier hört, und „wachsam“ und „sieht dich“ waren zu ähnlich): **wachsam** = kleines, blasses Auge ohne Scheibe, die Pupille schaut sich um (bemerkt dich nicht); **hört dich** = gefülltes Ohr auf dunkler Scheibe, dazu Schallwellen auf deiner Seite (klingt 0,8 s nach); **sieht dich** = großes Auge auf dunkler Scheibe mit orangem Rand, Pupille fest auf dir (0,6 s nach); **beschäftigt, noch misstrauisch** = blasses geschlossenes Auge. Hört und sieht es dich zugleich: Auge plus Wellen. Der Bogen zeigt immer den Verdacht (hell, ab wachsam orange, voll rot). Beim Aufnehmen kein Symbol.
**Umdenken (Andre, 24. Dezember 2026):** Die Wege lassen sich nicht sauber trennen, gespielt wird eine Kombination: mit Futter dorthin locken, wo das Anschleichen leichter ist, dort Gelände nutzen (hohes Gras, Büsche und Felsen gegen die Sicht, weg vom lauten Boden). **Futter, Gelände und Schleichen sind Werkzeuge, kein Weg für sich.** Dazu hat jedes Tier neben Sinnen und Bewegung **eine Besonderheit und eventuell einen alternativen Fangweg**; die bisherigen Hürden werden diese Besonderheiten (Nashorn provozieren, Ameisenigel nur Termiten, Ente Schollen, Lemur Krach).
2. **Futter + Gelände** (gebaut 24. Dezember 2026, zusammen):
   - **Hinlegen und Werfen:** Q tippen legt vor die Füße (leise, genau). Q halten (über 0,22 s) zeigt einen Zielkreis, die Laufrichtungen schieben ihn (Ivy bleibt stehen, schaut zum Ziel), loslassen wirft (bis 300 weit, Bogen 0,55 s). Beides zählt als Bewegung (Sinne!). Der Wurf landet mit einem **Plopp**: Tiere, die ihn hören (80 % ihrer Hörweite), bekommen +0,45 Verdacht und schauen hin; landet er näher als 60, erschrickt das Tier. Der feine Kreis um das Ziel zeigt diese Grenze. **6 Portionen** je Lichtung (Zahl am Futterknopf).
   - **Fressarten:** Schildkröte frisst **an Ort und Stelle** (12 s, vertieft, schaut kaum; Kopf zum Futter, also Futter so legen, dass sie dir den Rücken zudreht). Dodo **verschlingt** (1 s, sucht gleich das nächste; schnappt anderen Tieren das Futter weg, solange sie noch unterwegs sind). Ralle holt Futter **nur, wenn Ivy über 200 weg ist**, und **schleppt** es ins nächste hohe Gras (mit vollem Schnabel halbe Sinne), frisst dort 6 s geduckt. Riechweite: Dodo 280, Ralle 240, Schildkröte 220. Fressend ist ein Tier aufnehmbar.
   - **Gelände:** Büsche, Felsen und Stämme (ab Größe 12, nicht Palmen) **versperren die Sicht ganz** (Sehen und Nahbereich, nicht Hören). Im Labor stehen um jedes Tier zwei zusätzliche Deckungen (Busch oder Kalkfels, `?lab&cover=0` ohne). Lauter Boden (Laub, Geröll) wirkt wie im Spiel. Die Anzeige zeigt „hinter Deckung“.
   - **Ralle nachgebessert** (Andre: „reagiert gar nicht auf Futter“): Abstand 140 statt 200, Riechweite 320 statt 240. Riecht sie Futter, traut sich aber nicht, zeigt eine kleine Frucht in einer hellen Blase über ihr das Zögern (Anzeige: „will Futter, du bist zu nah“).
   - **Gelände als Raster je Kachel** (Andre, 24. Dezember 2026; ersetzt die Kreis-Prüfung):
     | Gelände | begehbar | Sicht |
     |---|---|---|
     | hohes Gras | ja | wer drinsteht, wird nur auf 70 % der Sichtweite gesehen |
     | Felsen (auch Kalkfelsen, Stämme der Karte) | nein | dahinter ganz weg |
     | Gebüsch (im Labor auch die Büsche der Karte) | ja | am Rand wie hohes Gras, tiefer als 34 und dahinter unsichtbar; **raschelt** alle 34 Weg (Hörweite 260 gehend, 130 schleichend, +0,3 Verdacht, Busch wackelt) |
     - **Formen aus mehreren Kacheln** (Andre): 2er, 3er-Reihe, kleine Ecke aus 3, L aus 4, Quadrat, T; zufällig gedreht und gespiegelt. Im Labor bekommt jedes Tier in 2–5 Kacheln Abstand ein Felsstück, ein Gebüsch und einen Grasfleck (`?lab&cover=0` ohne).
     - **Sichtkegel optisch blockiert:** 30 Strahlen, jeder mit denselben Regeln wie das Spiel (`visible` in src/lab.js): hinter Felsen und tief im Gebüsch Schatten, über Gras und Gebüsch kürzer.
   - **Plätze einfach zufällig** (Andre): Regel „nah beieinander“ aufgehoben, auch keine „weit auseinander“-Regel; im Labor und im Durchlauf wählt `randomPick` (src/maps.js) zufällig aus dem Vorrat. Umziehen ohne Abstandsregel.
   - **Nervosität als Schwierigkeit** (Andre, 24. Dezember 2026): Anfangstiere sind ruhig, spätere Arten nervöser (öfter umschauen, kürzer fressen, öfter umziehen, schneller ausweichen). Dodo jetzt ruhig: frisst 5–9 s (statt 2,5–5), schaut 1,5–2,5 s, dreht sich nur alle 3–5 s, bummelt selten (15 %), zieht alle 45–70 s um, langsamer beim Bummeln (16), Ausweichen (45, 30–50 weit) und Flattern (90).
   - **Touch** (27. Dezember 2026): Futter-Knopf tippen legt hin; halten und in die Wurfrichtung ziehen zielt (oder mit dem Joystick), loslassen wirft. Knöpfe: Aktionskarte fest unten rechts, darüber am Rand Schleichen (unten) und Rennen (oben), daneben Futter und Begleiter. Regel (Andre): je wichtiger ein Knopf, desto näher an der Ecke.
   - Offen: Wind, eigene Futtersorten.
3. Danach: Besonderheit und alternativer Weg je Art, mehr Tiere ins Labor.
- Zahlen stehen oben in `P` in `src/lab.js`, zum Nachstellen nach Andres Test.

### 5.10b Inseltiere im neuen System (**Standard seit 26. Dezember 2026**)

> **Übernommen (Andre, 26. Dezember 2026):** Das neue Fangsystem ist das Standardsystem, ohne Schalter. `?alt` spielt zum Vergleich das alte, bis Eiszeit und Australien umgebaut sind, dann fliegt das alte raus. `?lab` ist nur noch die Testlichtung. Alles unten, was "nur mit ?neu" heißt, gilt jetzt immer.
> - Neues Verhalten haben nur Arten mit Profil in `P` (src/lab.js, `LAB_SPECIES`): die 8 Inseltiere. Die Tiere der Eiszeit und Australiens verhalten sich noch wie bisher; Energie, Kapsel, Boni und drei Fangstufen gelten aber überall.
> - **Nächste Schritte:** Australien umbauen, dann Eiszeit mit der Höhlenbärin (bis dahin keine Endling-Spur in der Eiszeit). Danach dieselbe Tabelle (A/B unten) für diese Arten.
> - Übungsinsel (`tutorial`): noch die alten Wege, wird später von Hand gemacht. Arm-Scans: nur noch für Arten ohne neues Profil (die alten erklären die alten Wege).
> - Texte (26. Dezember 2026): je Inseltier ein Einführungsfunk beim ersten Treffen (`neuIntro_*`, einmal überhaupt, src/lab.js intros; Flughund und Papagei haben ihre alten), Flughund-Sprüche (Zank = abgelenkt), Dodo/Ralle nach dem ersten Fang, Nacht beim Elefantenvogel (schleichen, Hand hinhalten).
Jedes Tier = gemeinsames System (Sinne, Rhythmus, Fressart, Nervosität) + **eine Besonderheit** (meist die bisherige Hürde) + eventuell **ein alternativer Weg**. Gespielt wird die Kombination aus Futter, Gelände und Schleichen. Dodo, Schildkröte und Ralle sind im Labor gebaut (Zahlen in `P`, src/lab.js), die übrigen sind Vorschläge.

**Nervosität** (Schwierigkeitsregler, 1 = sehr ruhig … 5 = sehr nervös): bestimmt, wie lange ein Tier frisst, wie oft es sich umschaut und umzieht, wie schnell der Verdacht steigt. Ruhige Arten zuerst; tiefere Lichtungen machen alle nervöser (Kurve offen, zum Testen `?lab&nerv=1.3`, Reichweiten bleiben gleich).

**A. Sinne und Rhythmus**

| Art | Nerv. | Augen (Sichtkegel, nach hinten) | Ohren | Nahbereich | Rhythmus |
|---|---|---|---|---|---|
| **Dodo** | 1 | mittel; fast rundum (150°), hinten 0,6 | schwach | klein | frisst lange (5–9 s), schaut kurz, dreht sich selten, zieht selten um |
| **Riesenschildkröte** | 2 | gut; schmal (57°), hinten fast blind (0,2) | schwach | mittel | frisst sehr lange (6–10 s), schaut selten, aber lange; zieht kaum um |
| **Zwergflusspferd** | 2 | kurzsichtig: sieht nur Bewegung, nur nah; nach vorn | mittel | sehr klein | feste Runde: Lagune → Ufer → Weide (grasen) → zurück |
| **Riesenskink** | 3 | gut; mittel breit | mittel | mittel | **wetterabhängig:** bei Sonne wachsam und flink, bei Wolken döst er lange (Augen zu) |
| **Riesenlemur** | 3 | oben im Baum rundum, unten wachsam | unten gut (hört Schritte) | mittel | sitzt oben; kommt nur auf den niedrigen Platz herunter, klettert nach ~10 s wieder hinauf |
| **Kleiner Flughund** | 3 | tagsüber schlafend: Augen zu; nachts gut | gut (im Schlaf zählt jedes Geräusch) | klein | Paar in einer Palme; schläft tagsüber, nachts unterwegs, zankt sich um Früchte |
| **Rotralle** | 4 | schwach (im Gras); mittel (110°), hinten 0,5 | **sehr gut**: Gehen weit, Schleichen kaum | groß | duckt sich kurz im Gras, trippelt, schaut; zieht oft um (18–30 s) |
| **Breitschnabelpapagei** | 4 | **sehr gut**: ein Wächter schaut immer (sein Kegel wandert) | gut | groß | Schwarm in einem Baum, einer wacht, die anderen dösen |

**B. Futter, Gelände, Aufschrecken, Besonderheit**

| Art | Futter (Fressart, Lust) | Gelände | Aufschrecken | Besonderheit | Alternativer Weg |
|---|---|---|---|---|---|
| **Dodo** | **verschlingt** (1 s), sucht gleich das nächste, schnappt anderen das Futter weg; Lust hoch | offen, Wiese | flattert ein Stück, schnell wieder ruhig; Dodos in der Nähe schauen auf | **Neugier:** steht Ivy still, kommt er näher; läuft auffälligen Ereignissen nach (Ralle rennt, Flusspferd platscht) | still stehen bleiben, er kommt von selbst |
| **Riesenschildkröte** | **frisst an Ort und Stelle** (12 s, vertieft), schaut zum Futter; langsam unterwegs; Lust mittel | offen, unten (nicht auf Plateaus) | **Panzer:** kein Ortswechsel, nur Zeit; steckt niemanden an | **Rücken-Tier:** Futter so legen, dass sie dir den Rücken zudreht | Papagei-Ruf holt sie aus dem Panzer |
| **Zwergflusspferd** | keins (sonst wäre der Hinterhalt überflüssig) | Lagune, hohes Gras (zieht Schneisen) | rennt zurück, platscht ins Wasser (**Krach**), 10 s unten | **Hinterhalt:** still auf seinem Weg stehen, es stupst Ivy an und ist bereit; Schneise verwirrt flüchtende Rallen | Papagei-Ruf lockt es aus dem Wasser |
| **Riesenskink** | kaum (Lust gering) | Plateau, Sonnenfelsen, Spalte | flitzt in die Spalte, lange weg | **Sonne und Wolken:** das Wetter entscheidet, wie schwer er ist | bei Wolken dösend einfach hingehen |
| **Riesenlemur** | Frucht am niedrigen Platz hält ihn länger unten (neu) | Bäume mit niedrigem Platz in Sichtweite | klettert zurück in den Baum, eine Weile scheu | **Krach holt ihn herunter**, zum Platz weg vom Krach | Papagei-Ruf holt ihn ohne Krach herunter |
| **Kleiner Flughund** | **Timing:** eine Frucht in Riechweite holt einen herunter; zwei Früchte vermeiden den Zank (neu: Zank = abgelenkt = Fenster) | Palmen | das Paar zieht in eine andere Palme | **Paar und Zank** | tagsüber schlafend anschleichen (jedes Geräusch zählt doppelt) |
| **Rotralle** | **schleppt weg** ins hohe Gras, nur wenn Ivy weit weg ist; mit vollem Schnabel halbe Sinne; Lust mittel | hohes Gras (Wechselwege zwischen Flecken) | rennt in einen anderen Grasfleck, kaum zu sehen; **Warnruf steckt alle weit herum an** | **Ohrentier:** nur schleichend; bleibt an einer frischen Flusspferd-Schneise verwirrt stehen | Futterweg abpassen oder am Grasfleck warten; Schneise |
| **Breitschnabelpapagei** | keins | Schwarmbaum, Ausweichbäume | **Kreischen = Krach**, alarmiert alle Tiere in der Nähe, Schwarm wechselt den Baum | **Rufe nachplappern:** plappert den zuletzt gehörten Ruf, holt damit andere Arten (Lockvogel in der Schlange) | 20 s still unter dem Baum stehen |

**Entschieden (Andre, 24. Dezember 2026):** Flughund-Zank bleibt so (Zank = abgelenkt = Fenster). Papagei-Wächter als wandernder Sichtkegel und Frucht am niedrigen Platz des Lemurs: gut, im Labor ausprobieren.
- **Flughund hängend aufnehmen (Vorschlag):** heute nur, wenn der Papagei-Lockruf ihn geweckt hat. Neu als alternativer Weg: schlafend sind die Augen zu, die Ohren hören doppelt; wer leise bis unter die Palme kommt, kann aufnehmen. Das Aufnehmen weckt den Partner, der in eine andere Palme fliegt (kein Aufschrecken, sanft bleibt). Den zweiten holt man mit Futter und Zank.
- Offen: Kurve der Nervosität nach Tiefe; danach dieselbe Tabelle für Eiszeit und Australien.

**Umsetzung Tier für Tier im Labor** (Andre, 24. Dezember 2026; Reihenfolge nach Karte: Skink, Lemur, Flughund auf dem Hochgras, dann Papagei und Flusspferd auf eigenen Karten):
- **Riesenskink (gebaut 24. Dezember 2026, `skink` in src/lab.js):** Labor-Wetter jetzt wechselhaft. **(Körperwärme am 27. Dezember 2026 wieder rausgenommen, Andre: verstand man nicht; er verhält sich immer wie halb aufgewärmt: döst etwa 4,5–7 s.)** Früher: **Wärme ist seine Nervosität:** steigt auf dem Felsen in der Sonne (ganz warm nach 25 s), sinkt sonst (12 s); Nervosität 0,55 (kalt) bis 1,5 (warm): kürzer dösen, öfter umschauen, Verdacht schneller. Bei Sonne kriecht er aus der Spalte auf den Felsen, wechselt dort zwischen Dösen (Augen zu, 6–10 s ÷ Nervosität) und Wachsam (züngelt, schaut sich um). Wolken: kriecht kalt und träge zurück (langsam, halbe Sinne, aufnehmbar: ein Fenster). Erschreckt: flitzt in die Spalte, 14–20 s drin. Nachgestellt (Andre: zu einfach): Dösen schrumpft mit der Wärme von 6–10 s (kalt) auf 3–4,5 s (warm; erst 1,2–2,2 s, Andre 27. Dezember 2026: kam man nicht heran), nie kürzer als 2,5 s, Wachsam-Phasen werden warm bis 2,2× länger. Labor-Steine höher (großer Kalkstein, kleiner obendrauf).
- **Labor nur ein Tier je Art** (Andre, 24. Dezember 2026: sonst zu voll); `?lab&only=lemur` für eine Art allein.
- **Riesenlemur (gebaut 24. Dezember 2026, `lemur` in src/lab.js):** oben im Baum nicht zu holen, sieht und hört dort nichts, was zählt. **Krach** in Hörweite (Rennen, lauter Boden, Plopp eines geworfenen Futters) holt ihn herunter auf den niedrigen Platz, der **vom Krach weg** liegt; Krach kostet aber bei den anderen Tieren Verdacht. Unten: wachsam (gute Ohren 220, schleichend 0,4; Augen 200, Kegel 92°, hinten 0,45) im Wechsel mit kurzem Putzen (1,5–3 s), nach 10 s klettert er in Ruhe wieder hinauf. **Frucht** im Umkreis 80 vom Platz: er holt sie und frisst 8 s vertieft (zählt nicht zu den 10 s) – also vorher leise ans richtige Platz legen, dann auf der anderen Seite Krach machen. Erschreckt: zurück in den Baum, 15 s scheu (Krach holt ihn nicht). Anzeige: „Krach holt ihn herunter“, „unten noch … s“, „scheu noch … s“. **Nachgestellt (25. Dezember 2026, Andre: reagierte nicht aufs Futter, Putzfenster zu kurz):** Liegt eine Frucht nah an einem Platz (130), wählt er bei Krach diesen Platz (sonst den vom Krach weg), holt die Frucht und frisst sie auf dem Platz (8 s, Augen halb zu, Hände am Maul: Fenster). Putzen 3,5–5,5 s, wachsam 2–3 s, unten 14 s. Neue Bewegungen `lemur-groom` (zieht den Schwanz nach vorn und leckt ihn, Augen zu) und `lemur-eat` in stil-tests/lemur.cjs. Dann (Andre: hört mich beim Schleichen, erschrickt sofort): schleichend hört er nur noch 0,2 der Hörweite (44), hearFill 0,5, Nahbereich 70. **Hörkreis** im Labor für alle Tiere (gestrichelt, blau, wenn es Ivy hört; mit K aus wie der Kegel).
- **Schleichen ist lautlos** (Andre, 25. Dezember 2026): sonst war Hören nur eine zweite Sicht durch Wände. Hören heißt jetzt: wie schnell traust du dich (Gehen schnell, aber hörbar). Schleichend bleiben nur Geräusche, die das Gelände zeigt: Rascheln im Gebüsch, lauter Boden, Plopp. **Ausnahme Ralle** (Ohrentier): hört Schleichen ganz nah (0,12 der Hörweite, kleiner als die Aufnahmeweite); bei ihr ist Stillstehen der Trick (Hinterhalt). Beim Schleichen verschwindet der Hörkreis bei allen außer ihr.
- **Nur die nächsten Kreise** (Andre, 25. Dezember 2026: viele Kreise nerven): Kegel und Hörkreis nur vom Tier, dessen Kreisrand Ivy am nächsten ist (innen zählt negativ). `?lab&cones=all` zeigt alle.
- **Fressbewegung Ralle** (`rail-eat`, stil-tests/rail.cjs, Andre 25. Dezember 2026: Fressen war nicht zu erkennen): halb geduckt, pickt dreimal schnell tief, dann Kopf hoch und schlucken, Schwanz zuckt. Im Labor beim Fressen im Gras statt `rail-hide`.
- **Dritter Schwierigkeitsregler: Aufnahmereichweite** (Andre, 25. Dezember 2026): Faktor auf die Reichweite je Art. Weiter = leichter (man muss nicht so nah heran), kürzer = die letzten Schritte werden heikel. Test `?lab&rec=0.7`. Grüner Kreis dafür wieder entfernt (Andre: zu viel). Zusammen: Nervosität (Rhythmus), Füll-Tempo (Reaktionszeit), Aufnahmereichweite (wie nah heran).
- **Zwergflusspferd (gebaut 25. Dezember 2026, `hippo` in src/lab.js, Test `?lab&map=river`):** feste Runde wie im Spiel (treibt 6–11 s, schwimmt zum Ufer, stapft zur Weide, grast 14 s, zurück). Kurzsichtig: sieht nur Bewegung (110, Kegel 63°, hinten 0,3), im Stehen nie (kein Nahbereich); hört Gehen (150), Schleichen nicht. Grasen = Kopf unten (3–5 s, Fenster) und Kopf hoch (1,5–2,5 s) im Wechsel. **Bereit nur beim Grasen und beim Schnuppern.** Hinterhalt: still auf seinem Weg stehen (vor ihm, Spur 26), es stößt an und schnuppert 8 s (bereit). Trampelt im hohen Gras alle 3 s hörbar (Krach für andere Tiere). Erschreckt: rennt ins Wasser, Platschen = Krach für alle, 12 s unten. Seine Weide behält im Labor das hohe Gras; keine Labor-Deckungen an seinem Weg. Flusskarte im Labor: je Art ein Tier.
- **Kleiner Flughund (gebaut 25. Dezember 2026, `flyingfox` in src/lab.js):** ein Paar im Labor (`?lab&only=flyingfox` allein). Futter, Neid, Zank, Flug und Umziehen wie im Spiel (`updateBat`), darüber die Labor-Sinne. **Hängend, schlafend:** Augen zu, aber im Schlaf zählt jedes Geräusch: hört auch Schleichen ganz nah (0,22 der Hörweite 200, wie die Ralle), Gehen weit. **Fressend:** schaut (Kegel 80°, Sicht 150). **Bereit:** (1) hängend und schlafend (Geduldsweg: lautlos unter die Palme), (2) im **Zank** (abgelenkt; im Labor 5 s statt 1,8), (3) fressend, wenn der andere abgelenkt ist (frisst seine eigene, satt oder fort). Der eigene Zank-Krach stört das Paar nicht. Erschreckt: hängend zieht das Paar in eine andere Palme, fressend fliegt er zurück und kommt 12 s nicht herunter. Nach dem Fang fliegt der andere davon (wie im Spiel). **Nachgestellt (Andre: zu einfach, zweite Frucht lohnte nicht):** hängend nicht mehr aufnehmbar (der Schlaf-Geduldsweg fällt weg, Hören im Schlaf bleibt: Erschrecken lässt das Paar umziehen). Zank nur noch 2,5 s (kurzes, lautes Fenster), beide fressen = 12 s ruhiges Fenster: die zweite Frucht im richtigen Moment ist der bessere Weg.
- **Breitschnabelpapagei (gebaut 25. Dezember 2026, `parrot` in src/lab.js, Test `?lab&map=forest`):** Schwarm (3) im Ebenholzbaum, Herunterholen, Plappern, Fang und Baumwechsel nach dem Fang wie im Spiel (`updateParrot`, `updateFlocks`). Neu: **ein Wächter** je Schwarm, die anderen dösen (keine Sinne). Sein **Kegel schwenkt frei** (dreht 1 rad/s zu einem neuen Ziel 0,8–2,2 rad weiter, hält 1,5–3,5 s; misstrauisch: dreht schnell zu Ivy; hört er sie hinter sich, dreht er sich um). Sieht weit (260), Kegel schmal (69°), hinten fast nichts (0,15), aus der Krone (der eigene Stamm verdeckt nichts), Nahbereich 70. **Wachwechsel** alle 14–22 s mit 1,5 s ohne Wächter (Fenster). Herunter wie im Spiel: Ruf vorspielen (E unter dem Baum) oder 20 s still unter dem Baum (Abstand 80–130 hält dich aus dem Nahbereich). Bereit: unten. **Verdacht voll:** alle kreischen (Krach 320 für alle ringsum), der Schwarm zieht in den Ausweichbaum weit weg von Ivy. Waldkarte im Labor: je Art ein Tier.
- **Weiche `?neu`: ganzer Durchlauf mit dem neuen System** (Andre, 25. Dezember 2026): normaler Durchlauf (Karten, Kapseln, Tank, seltene Tiere je Lichtung häufiger wie gehabt), aber die 8 Inseltiere fangen sich nach dem neuen System (Sinne, Ring, Futter mit Werfen, Gelände, Besonderheiten). **Ohne Boni der Crew** (`crewBoni(step, true)`), **ohne Endling** (keine Hinweise, keine Endling-Karte; Andre: noch gesondert besprechen), ohne Makaken, ohne Arm-Scans (erklären die alten Wege). **Schwierigkeit je Lichtung** (exp.step, 0 = erste): Nervosität 1 + 0,1·n (bis 1,6), Ring-Tempo 0,7 + 0,1·n (bis 1,3), Aufnahmereichweite 1 − 0,04·n (bis 0,75). Normale Tierzahlen und volles hohes Gras; Labor-Deckungen um die Tiere bleiben. Skink: ohne wechselhaftes Wetter (Regen, Nacht, Dauersonne) kommt er trotzdem heraus, warm wird er nur in der Sonne. Die Anzeige oben links gibt es nur im Labor (`?lab`).
- **Wetter im neuen System** (Andre, 25. Dezember 2026: alle drei; jedes Wetter verschiebt einen Sinn, dazu etwas Sichtbares):
  - **Regen = Ohren schlechter:** Hörkreise halb, kein Rascheln im Gebüsch, kein Plopp, Futter duftet nur 60 % so weit; Krach halb (wie bisher). **Pfützen platschen**, auch schleichend (alle 26 Weg, Hörweite 150 schleichend / 230 gehend, Verdacht +0,35); sie wachsen mit der Zeit.
  - **Nebel = Augen schlechter, Ohren besser:** Sicht 60 %, Hörkreis beim Gehen ×1,4 (Schleichen bleibt lautlos). Kegel und Symbole nur bis 250 um Ivy (sie sieht auch weniger).
  - **Nacht = Schlaf-Regel:** Dodo, Schildkröte, Ralle, Skink und Lemur schlafen statt beschäftigt zu sein (×1,8 so lange, „z“ über dem Kopf, Schildkröte im Panzer), Augen zu, hören aber auch Schleichen bis 45 (wie der Flughund am Tag). Sicht 0,8. Flughunde wach (wie im Spiel), Ralle ruft alle 7–13 s (Note, verrät ihren Platz), Papageien ohne Wächter (nur der Geduldsweg), Flusspferd grast und Lemur sitzt 1,5× so lange.
  - Test: `?lab&weather=rain|fog|night` (Hochgras: Regen und Nacht; Nebel auf `map=forest` oder `river`). Später: Wind (trägt Geruch und Geräusch in eine Richtung).
- **Grundfertigkeiten Futter und Schleichen, Boni der Inseltiere** (Andre, 25. Dezember 2026): Futter und Schleichen sind Grundfertigkeiten, Boni verbessern sie. Ideen Schleichen: später gesehen, schneller schleichen, Ring füllt langsamer, Verdacht legt sich schneller (Ruhepuls), leiser im Gelände, kleinerer Nahbereich. Ideen Futter: größerer Beutel, weiter werfen, riecht weiter, leiserer Aufprall, frisst länger, lockt mutiger. Grundwerte gesenkt: **4 Futter** je Lichtung (statt 6), **Wurfweite 160** (statt 300). Inseltiere bieten je einen Boost (nur mit `?lab`/`?neu`, sonst die alten Boni):
  - **Dodo → Vielfraß** (Andre: Menge allein ist lahm, mit einer zweiten Eigenschaft gut): +1/+2/+3 Futter je Lichtung, Tiere fressen 20/35/50 % länger (Dodo, Schildkröte, Ralle, Lemur; die Flughunde fressen noch nach den Spielregeln).
  - **Skink → Tarnfarbe:** beim Schleichen sehen dich die Tiere nur 50/42/35 % so weit (sonst 60 %).
  - **Flusspferd → Weicher Tritt** (Andre, 25. Dezember 2026: Flusspfad, also billigere Sprünge zu Fluss-Lichtungen, war zu schwach): Rascheln im Gebüsch und Platschen in Pfützen hört man nur 60/40/20 % so weit.
  - **Futter je Art eine eigene Rolle** (Andre: Ralle und Lemur reagierten kaum, man wartete lieber): Schildkröte festhalten, Dodo herlocken, **Ralle taub machen** (Futter im hohen Gras frisst sie gleich dort, ohne Wegtragen, und hört dabei nichts, auch Gehen, Krach, Rascheln, Plopp nicht; Augen zu wie geduckt: der schnelle Weg; Futter im Offenen trägt sie wie bisher ins Gras), **Lemur unten halten** (Futter, das bis 38 an einem seiner Plätze landet, liegt oben auf dem Platz, nur er kommt heran; bei Krach wählt er diesen Platz und frisst dort 8 s), Flughunde ablenken.
  - `?neu` (Andre, 25. Dezember 2026): Alle Crew-Boni wirken, Dodo, Skink und Flusspferd mit ihren Fang-Boni. Spur und Endling sind auf den Inseln an, in der Eiszeit noch aus, bis die Höhlenbärin umgebaut ist. Die Texte (Tierbuch-Tipps, Funk zu Leise-Sohlen) passen erst, wenn die Mechanik endgültig übernommen wird. Ruhepuls (Hirsch) und Einigeln (Ameisenigel) passen fast 1:1 als spätere Fang-Boni.
- **Karten an der Reling ohne Tieraufteilung** (Andre, 25. Dezember 2026, fürs ganze Spiel): unten nur noch Karte und Wetter. Garantiert-Karte: oben die Art mit Zahl, der Rest ist eine Überraschung; Kapsel: Tiere ganz unbekannt; Selten: oben die Art. Der Kartentyp verrät grob, welche Arten möglich sind. Nur ein Köder (Bonus) bleibt sichtbar (Art mit „+1“).
- **Zweiter Schwierigkeitsregler: Füll-Tempo des Rings** (Andre, 25. Dezember 2026): wie schnell sich der Verdacht beim Sehen, Hören und aus der Nähe füllt, also wie viel Zeit zum Reagieren bleibt. Anfangs langsam (0,7), auf tieferen Lichtungen schneller. Getrennt von der Nervosität (die regelt Rhythmus, Umschauen, Abklingen). Krach und Plopp bleiben ein Schub auf einmal. Test: `?lab&fill=1.2`. Augen gut (Kegel 86°, hinten 0,4), Ohren mittel. Kein Futter, kein Umziehen, kein Zurückweichen; keine Labor-Deckungen auf den Plateaus. Anzeige: „warm … %“ und Sonne/Wolken.

- **Versorgungskapsel im neuen System** (Andre, 25. Dezember 2026, nur mit `?lab`/`?neu`):
  - Raus: Echo, Futter-Boost und Leise-Sohlen-Boost. Futter und Schleichen verbessern die Tier-Boni.
  - Bleiben: Köder, Funkenfang und Begleiter-Boost.
  - Flinke Schuhe beschleunigen auch das Schleichen (Faktor aufs ganze Tempo, Schleichen also 0,50 bzw. 0,57).
  - Neu ist der **Scanner-Verstärker:** Aufnahmereichweite ×1,2 bzw. ×1,4. Er wirkt gegen den Regler, der sie mit jeder Lichtung kürzer macht.
  - Neu ist das **Tierradar** mit nur einer Stufe: ein Balken unter dem Tier, wie lange es noch frisst, sich putzt oder schläft. Er wird zum Ende orange. Für Flughunde und Papageien gibt es ihn noch nicht.
  - „Kreise aller Tiere“ ist kein Vorteil, das war absichtlich abgeschaltet.
  - Test: `?lab&boni=scan2,radar`.

- **Drei Stufen beim Fang** (Andre, 26. Dezember 2026, gebaut, nur mit `?neu`/`?lab`): **unbemerkt** (der Ring hat sich nie gefüllt, weil das Tier Ivy nie gesehen oder gehört hat), **sanft** (bemerkt, nie erschreckt) und **aufgeschreckt**.
  - **Was als bemerkt zählt:** Sehen, Hören, zu nah, Rascheln, Platschen, Krach. Das Plopp der Frucht zählt nicht. Hat ein Tier nur die Frucht gehört, zeigt es statt des Auges eine kleine Frucht im Kreis. Bei Papageien gilt: Bemerkt der Wächter Ivy, ist der ganze Schwarm bemerkt (`notice` in src/lab.js).
  - **Energie, sanft / unbemerkt:** Fang +1 / +2. Seltenes Tier extra 0 / +1 (war +1). Episches extra +1 / +2 (war +2). Lichtung alle sanft +1/+1/+2 (war +1/+2/+3), alle unbemerkt +2/+3/+4. Sanftmut: Ein unbemerkter Fang zählt doppelt.
  - **Sprungkosten** mit `?neu` × 1,2.
  - **Funken** unbemerkt in Nachtblau #2C3A44. Beim ersten unbemerkten Fang funkt Ivy einmal.
  - Der Elefantenvogel ist ausgenommen.

- **Aufgeregte Tiere** (Andre, 26. Dezember 2026, gebaut):
  - **Auslöser:** Hat ein Tier Ivy bemerkt und ist sein Ring über die Hälfte voll, ist es 22 s aufgeregt. Nach einem Schreck sind es 32 s.
  - **Wirkung:** Nervosität 1,5-fach, also kürzere Pausen, öfter umschauen, der Ring füllt sich schneller und leert sich langsamer.
  - **Erkennbar an** großen, aufgerissenen Augen über dem echten Auge (weiß, Pupille zu Ivy) und leichtem Zittern.
  - **Augenmarken:** In den Zeichnungen der 8 Inseltiere steckt eine unsichtbare Marke (`<circle class="eyeM" r="0">`). tools/build-art.cjs rechnet daraus je Bild `eyeM` [x, y, r] in art.json.
  - **Grundwert nach Tiefe gesenkt:** Nervosität +6 % je Lichtung, höchstens 1,4 (war +10 %, höchstens 1,6).
  - **Rest-Balken** (wie lange ein Tier noch frisst, sich putzt oder schläft) ist jetzt Standard. Die Kapsel-Karte Tierradar ist weg.
  - **Später:** Der Ruhepuls-Begleiter beruhigt aufgeregte Tiere.

- **Fallobst** (Andre, 26. Dezember 2026, gebaut): Ohne Futter gab es keinen Weg zu den Flughunden, mit leerem Beutel blieben sie oben. Jetzt fällt aus jeder Palme mit Flughunden eine reife Frucht (die erste nach 12–20 s, dann alle 30–45 s; erst 40–60 s, Andre: merkte man nicht). **Zank** 4,5 s geteilt durch die Nervosität der Lichtung (bis etwa 3,2 s), mit Rest-Balken (erst fest 2,5 s, Andre: zu kurz)., 10–45 vom Stamm. Das passiert nur, wenn dort im Umkreis von 200 keine Frucht liegt und höchstens 2 Früchte auf der Lichtung sind. Die Flughunde holen sie sich wie eine geworfene, andere Tiere können sie auch nehmen. Es gibt kein Plopp (src/lab.js fallCheck, Fallen in ClearingScene f.fallen).
- **Nachbesserungen 26. Dezember 2026** (gebaut, ?neu):
  - Futter auf anderer Höhe: Riecht ein Tier Futter, das es nicht geradeaus erreicht, sucht es einen Weg über eine Rampe. Der Weg darf höchstens doppelt so lang sein wie die Riechweite (lab.js pathTo, foodPath).
  - Hören: Tiere hören nur Schritte. Werfen und Hinlegen sind leise, nur der Plopp zählt. Vorher hörten die Flughunde jeden Wurf.
  - Nervöse Flughunde sind wach (Augen offen, große Augen sichtbar).
  - Erschreckt ein Tier, weil eine Frucht zu nah einschlägt: Frucht im Kreis mit rotem Ring und kleinem „!“ (drawPlopSpook).
  - Hinweis-Funksprüche: jeder Fund-Spruch nur einmal überhaupt, die Ansage beim Ankommen einmal pro Durchlauf.
  - Sanftmut: „unbemerkt zählt doppelt“. Strahlend: unbemerkt je +1 mehr.
  - Papageien nachts: „z“ über dem Schwarm. Steht Ivy still darunter, füllt sich ein Ring, ist er voll, kommt einer herunter (drawParrotNap).
  - Elefantenvogel Teil 2: Ivys Schritte sieht und hört er nur auf 60 % der Weite (das rollende Ei bleibt so laut). Auf dem Weg zur Frucht schaut er nicht.
  - Elefantenvogel Teil 3: bei Einbruch der Nacht Ring leer und 6 s Schonzeit. Ein gestrichelter Kreis (150) zeigt, wo „Hand hinhalten“ geht, drin wird er grün.
  - Skink-Tarnfarbe bleibt, wie sie ist.
- **Eiszeit im neuen System, Mammut zuerst** (Andre, 26. Dezember 2026, gebaut, Test `?map=steppe`): **Die Herde ist ein Wesen.**
  - Ein gemeinsamer Ring für die Herde (src/herd.js syncNeu: so wach wie das aufmerksamste Tier, nicht die Summe). Ring und Augen-Symbol nur über der Leitkuh.
  - **Feste Leitkuh** = die Mutter mit dem Kalb. Nur sie schaut: Kopf hoch beim Stehen und Bummeln (Kegel 92°, Sicht 260), beim Grasen nicht. Sie grast kürzer und schaut länger als die anderen und dreht sich beim Aufschauen oft um. Sie geht **nie dem Gras nach** und bleibt mit dem Kalb als Letzte übrig; allein frisst sie Gras wie bisher.
  - Die anderen grasen, hören Gehen (180) und spüren Ivy ganz nah (70), auch ohne Augen. Schleichen ist lautlos wie überall.
  - Ring halb voll: alle heben den Kopf, die Leitkuh schaut zu Ivy. Voll: **Kreis** wie bisher, die ganze Herde gilt als **aufgeschreckt** (Andre: erst testen). Nach dem Kreis bleibt der Ring halb voll.
  - **Allein** (mit Gras weggelockt oder an der Tränke) hat ein Mammut eigene Sinne und eigenen Ring; erschreckt lässt es das Gras liegen und eilt zur Herde. Bereit: frisst weit genug weg von den anderen, Ring unter der Hälfte. Rest-Balken zeigt, wie lange es noch frisst.
  - Der alte Kreis-Auslöser (150 um jedes Mammut) ist im neuen System aus; Krach der eigenen Herde (Trompeten, Trampeln) zählt nicht. Arm-Scan Mammut aus (erklärt den alten Weg). Kalb ohne eigene Sinne.
  - **Schwerer Weg: direkt aus der Herde** (Andre, 26. Dezember 2026: sobald eins weggelockt ist, war der Fang zu einfach und immer gleich, egal welcher Build). Ein Mammut in der ruhigen Herde, das grast oder Gras frisst (Kopf unten, steht still), ist bereit (auch ein mit Futter nur ein Stück weggelocktes: knifflig, nicht der leichte Weg; die Leitkuh erst, wenn sie allein übrig ist, dann auch beim Grasen ohne Futter), wenn der Herdenring unter der Hälfte ist; nie die Leitkuh. Während der Aufnahme (rund 5 s, nicht abbrechbar) füllt sich der Herdenring, **je näher an der Leitkuh, desto schneller** (Andre, 26. Dezember 2026: war immer leicht): bis 100 Abstand 0,38/s, ab 260 nur 0,05/s, dazwischen gleitend (mal Ring-Tempo). Keine Streuner (Andre: weg von der Leitkuh bringt man eins mit Futter, nicht zu leicht machen). **Nachgestellt (Andre: nah an der Herde unmöglich, Boni halfen nicht):** Abstand = Mittel aus Mammut–Leitkuh und Ivy–Leitkuh (110 … 280), schleichend × Sichtfaktor (0,6 normal, Tarnfarbe 0,5/0,42/0,35 → bis ×0,58), gehend ×1,3, verdeckt für die Leitkuh ×0,5; Scanner-Verstärker erlaubt Aufnahme von weiter weg. Ein Mammut auf dem Weg zum Futter schaut nach vorn (Kegel waagerecht in Laufrichtung, 140° breit: ein Schritt nach oben reichte sonst), Nahbereich 120 (Futter vor die Füße legen fiel sonst nicht auf). Leitkuh sieht jetzt 330 (war 260). Läuft er voll: Kreis, alle aufgeschreckt, das aufgenommene kommt trotzdem mit, zählt aber als aufgeschreckt. Ohne Futter machbar mit Tarnfarbe, Scanner-Verstärker (Aufnahme außerhalb der 70, ab denen grasende Kühe Ivy spüren), Flinke Schuhe, später Ruhepuls. Unbemerkt bleibt die Herde ruhig: gleich das nächste (Trampelpfad).
  - **Futter je Biom** (Andre, 29. Dezember 2026: Grasbüschel hoben sich kaum vom Boden ab, Futter soll nach Futter aussehen): Inseln Apfel, Eiszeit Rübe, Australien Beerenzweig; überall gleich (am Boden, im Wurf, Elster, Pflückstellen, Futterblase, Futter-Knopf, Plattform). `cfg.food` = beet / berry, src/food.js, Entwürfe stil-tests/futter-varianten.png. Der Pfeifhase sitzt weiter auf seinem Heu.
  - **Futterstellen** (Andre, 26. Dezember 2026, alle Karten mit Futterbeutel): 1–2 je Lichtung (Fruchthaufen bzw. Grasbüschel mit weichem, pulsierendem Ring), nicht beim Start, nicht bei Tieren, weit auseinander. Drüberlaufen: Ivy bleibt kurz stehen und pflückt (Greifbewegung, das Futter fliegt in die Hand, 0,5 s), dann ist der Beutel ganz voll und die Stelle weg (voller Beutel: bleibt liegen). Mammuts fressen je Büschel 5 s (das letzte 7 s, beides mal Vielfraß; der Futterweg ist damit bewusst boni-abhängig), Andre: das Fenster war etwas zu knapp. Einmal Funk „foodRefill“. src/lab.js addRefills/refillCheck.
  - **Große Tiere aufgeregt: grimmig statt zittrig** (Andre, 26. Dezember 2026, Entwurf stil-tests/mammoth-grimmig.png, Variante B): dunkle schräge Braue über dem Auge (die gezeichnete Braue wird in Fellfarbe übermalt) und Schnauben: alle 1,3–1,9 s eine Dampfwolke aus der Rüsselspitze. Marken eyeM (mit Fellfarbe data-c) und noseM in stil-tests/mammoth.cjs, tools/build-art.cjs; ClearingScene drawGrim, Arten in GRIM (bisher nur Mammut; später Wollnashorn, Riesenhirsch).

- **Trampelpfad neu** (Mammut, Andre 26. Dezember 2026, gebaut): je 3 / 2 / 1 gerettete Tiere einer Lichtung +1 Energie, **Junge zählen mit** (Mammut-Kalb, Känguru-Beutel). Funke „Trampelpfad“ (braun). Der alte Trampelpfad (Eiszeit-Sprünge billiger) gilt nur noch mit `?alt`.

- **Bonus blitzt auf** (Andre, 26. Dezember 2026: wie erklärt man, dass z. B. Tarnfarbe in der Herde hilft, ohne lange Texte?): Hat ein Bonus gerade den Unterschied gemacht, ploppt über Ivy kurz (1,1 s) ein rundes Symbol auf, je Bonus höchstens alle 6 s. Tarnfarbe (Skink): ein Tier hätte dich ohne den Bonus gesehen, oder du schleichst während einer Aufnahme in der Herde. Weicher Tritt (Flusspferd): ein Tier hätte Rascheln/Platschen ohne ihn gehört. Scanner-Verstärker (Kapsel-Symbol): Aufnahme, die ohne ihn zu weit gewesen wäre. Vielfraß (Dodo): ein Tier in deiner Nähe beginnt länger zu fressen. ClearingScene bonusPop/placePops, .bpop in style.css. Lange Erklärungen später nur im Crew-Bildschirm (Bonus antippen).

- **Riesenhirsch im neuen System** (Andre, 26. Dezember 2026, gebaut, Test `?map=valley&only=deer`): **Pirsch-Tier.** Sehr gute Augen (380, sieht auch beim Grasen; schleichend sieht er Ivy auf 0,78 statt 0,6 der Weite). **Kopf schwenkt wie beim Papagei-Wächter, aber nur der Kopf** (Andre: ohne Deckung zu leicht; dann: ganzes Tier drehen war zu unruhig, Kegel flackerte): Kegel 115°, hinten 0,3; der Blick wandert ruhig (1,1 rad/s): meist nach vorn (±50°, hält 1,4–3 s), zu 40 % bewusst zurück (120–155° zur Seite, hält 2–3,5 s; Andre: schaute sonst zu selten und zu kurz zurück), dahinter eine kleine tote Zone; zwei Hirsche einer Lichtung stehen so weit auseinander wie möglich (maps.js deerOf); misstrauisch, im Alarm und nach dem Röhren schnell (×3) zu Ivy, steht sie hinter ihm, dreht er einmal den Körper; beim Bummeln nach vorn (src/deer.js look). Kegelstrahlen auf festem Winkelraster gegen Flackern (gilt für alle Kegel) und Ohren (Gehen 300, Schleichen nah 75). Röhrt alle 4–7 s für 3,2 s: blind und taub, das Fenster zum Näherkommen; danach dreht er sich kurz zu Ivy (0,6 s Zeit zum Stehenbleiben). Von Deckung zu Deckung: Schmelzwassertal hat dafür 22 vereinzelte kleine Findlinge und Weiden auf der offenen Tundra (maps/valley.cjs, Andre 27. Dezember 2026); Weiden, kleine Weiden und Beerensträucher verdecken die Sicht (COVER_KINDS in src/lab.js). **Aufnahme:** normale Weite jederzeit, solange er Ivy nicht bemerkt; **nur während er röhrt aus 1,6-facher Weite** (erst doppelt, Andre: zu viel), dann zeigen feine Schallwellen aus dem Maul, dass Ivy nah genug ist (drawBellowWaves). Misstrauisch: starrt Ivy an, bis es sich legt. Ring voll: trabt davon, Geweih kann sich in Weiden verfangen (fangbar, aber aufgeschreckt). Aufgeregt: große Augen und Zittern (scheu; Augenmarke in stil-tests/deer.cjs). Futter lässt ihn kalt (Gegengewicht zum Mammut). Passt zum Schleicher-Build und Scanner-Verstärker. Eigener Bonus **Ruhepuls neu, gebaut** (27. Dezember 2026): der Wahrnehmungsring aller Tiere füllt sich ×0,85 / ×0,75 / ×0,65 so schnell (gilt für Sehen, Hören, Nahbereich, Herdenring, Elefantenvogel; Gegengewicht zur steigenden Schwierigkeit, hilft jedem Stil); Mammutkreis löst sich weiter ×1,5/2/3 schneller; Hirsch blitzt auf, wenn ein Ring ohne ihn schon voll wäre. Bisher hatte kein Bonus das.

- **Blick nicht nur schräg nach unten** (Andre, 27. Dezember 2026, alle Tiere ohne eigenen Schwenk-Kegel): laufend in Laufrichtung; stehend waagerecht zur Bildseite, je Umschauen zufällig bis 60° nach oben oder unten geneigt; misstrauisch zu Ivy hoch oder runter (src/lab.js facing, a.gaze).
- **Kopfdrehen statt Umdrehen** (Andre, 27. Dezember 2026): Tiere mit Hals schauen sich nur mit dem Kopf um, der Körper bleibt (wirkte sonst unruhig). Eigenes Bild mit zurückgedrehtem Kopf: Hirsch `deer-idleLook` (Kopf gespiegelt, Variante B aus stil-tests/deer-kopfdrehen.png; Kegel schwenkt frei, zeigt er mehr als 90° von der Körperrichtung weg, schaut er zurück), Dodo `dodo-idleLook` und Lemur `lemur-waryLook` (Kopf gespiegelt), Ralle `rail-idleLook` (nur der Schnabel zeigt zurück, Haube und Auge bleiben). Bei Dodo, Ralle, Lemur (HEAD_LOOK in src/lab.js) wechselt das Umschauen zwischen vorn und zurück (a.lookBack, der Kegel zeigt mit), statt den Körper zu spiegeln. Nicht bei Mammut und Schildkröte (kaum Hals).

- **Säbelzahnkatze im neuen System** (Andre, 27. Dezember 2026, gebaut, Test `?map=steppe&only=smilodon` oder `?map=taiga`): Tier und Störenfried zugleich.
  - Streift über die Karte, pirscht sich an Beute (Schneehühner, Mammut-Kalb, Hirsch) und lauert. Sehr wachsam unterwegs (Sicht 340, Kegel 115°, Schleichen hilft weniger: ×1,15; hört Schleichen nah). Döst sie auf dem Felsen: nur Ohren.
  - **Lauern = Fenster:** schmaler Kegel (46°) zur Beute; genau einmal, in der Mitte des Lauerns, schaut sie etwa 3 s über die Schulter nach hinten (Kegel normal breit; Ohr zuckt kurz, dann Kopf hoch über die Schulter: Bild lurkLook, Entwurf B in stil-tests/smilodon-kopfdrehen.png; Andre), sonst starr nach vorn. Rest-Balken zeigt, wie lange sie noch lauert (auch beim Dösen und Brüllen; Hirsch beim Röhren).
  - **Brüllen = Aufnahme:** Kommt Ivy unbemerkt (Ring unter der Hälfte) bis auf 0,9 der Aufnahmeweite, dreht sie sich um und brüllt 2,4 s: nur dann aufnehmen (unbemerkt, wenn sie Ivy vorher nie bemerkt hat). Verpasst: faucht und rennt zu einem anderen Felsen (aufgeschreckt). Ring voll: ebenso. Keine Schreckstarre. Passt zum Tempo-Bonus „Überraschungsangriff“ (vorgemerkt).
  - **Störenfried:** unterwegs werden Tiere bis 260 um sie aufgeregt, schauen zu ihr (ihr Kegel zeigt zur Katze, nicht zu Ivy: Chance von der anderen Seite) und ziehen zu 30 % um. **In Ivys Schlange** sehen Tiere in der Nähe das Raubtier: ihr Ring füllt sich (0,45/s), sie sind aufgeregt; die Katze also besser zuletzt holen.
  - **Schneehühner = Störenfriede/Fallen der Eiszeit** (Andre): im Schnee kaum zu sehen (blass, erst nah deutlich); wer hineintappt, scheucht sie auf: lautes Flattern = Krach bis 300 für alle ringsum (auch die Katze). Sie sind immer da, die Katze braucht Beute. Idee für später: weitere versteckte Fallen je Biom.
  - src/smilodon.js updateNeu/roar/hissNeu/disturb/lineNeu, P.smilodon in src/lab.js, recR in ClearingScene. Eigene Brüll- und Fauchtöne fehlen noch (Nashorn-Ton verstellt).

- **Wollnashorn im neuen System** (Andre, 27. Dezember 2026, gebaut, Test `?map=steppe&only=rhino`): **erst provozieren, dann aufnehmen.** Kurzsichtig (Sicht 170, Kegel 103°), hört gut (Gehen 260, Schleichen nicht). Ein ruhiges Nashorn ist nicht aufnehmbar, auch nicht direkt daneben.
  - **Aufgeregt (25 s):** scharrt mit bösem Blick (Bild scrape) und dreht sich dabei auf der Stelle zu immer neuen Richtungen (1,8 rad/s, hält 0,8–1,6 s; Kegel rotiert frei, auch nach oben und unten — Andre: von oben/unten kam man zu leicht ran), Kegel immer wach: anschleichen wird schwerer. Balken zeigt, wie lange es noch aufgeregt ist (das Fenster). Aufnehmen, solange es aufgeregt ist und der Ring unter der Hälfte liegt.
  - **Provozieren:** Gras in der Nähe (bis 220, ohne dass es Ivy bemerkt: unbemerkter Fang möglich), Säbelzahnkatze unterwegs, Trompeten der Herde und anderer fremder Krach, oder sich zeigen (Ring über die Hälfte: sanft). Zu nah geworfen (Plopp-Schreck) oder Ring voll: Ansage und **Ansturm** wie bisher; endet er in einer großen Wehe, steckt es fest = aufnehmbar (aufgeschreckt, zählt für Überraschungsangriff). Trompeten befreit es aus der Wehe.
  - **Dickschädel** (ersetzt Durchbruch, gilt nur noch mit ?alt): in der Wehe gefangen +1/+2/+3 (Funke, Nashorn blitzt auf); es zielt beim Ansturm genauer auf eine Wehe hinter Ivy. Tempo-Gruppe.

- **Riesenalk im neuen System** (Andre, 27. Dezember 2026, gebaut, Test `?map=coast`): Kolonie auf den Uferfelsen; erschrickt einer, schauen die anderen bis 260 um ihn auf (Ansteckung). Augen mittel (230, Kegel 115°), Ohren gut (220, Schleichen nicht). An Land wechselt er zwischen Umschauen (3,5–6 s; Blick schwenkt frei, 60 % landeinwärts — Andre: schauten nur zum Wasser) und Putzen (2–3,5 s, abgelenkt, grüner Balken; erst 4–7 s, Andre: zu lang und zu oft; vorerst Schüttel-Bild).
  - **Futter (Fisch):** Angeln lockt einen ins Wasser vor Ivy, zugeworfener Fisch. Er kommt nur heraus, wenn Ivy mindestens 150 vom Fisch weg ist (nach 5 s Warten genügen 100; sonst bleibt er sehnsüchtig im Wasser; erst 200, Andre: kam nie), frisst 3,5 s (mal Vielfraß, Balken) und ist nur dabei bereit; danach wieder ein wachsamer Alk (Andre: war zu leicht).
  - **Schleichen:** beim Putzen aufnehmen, solange sein Ring unter der Hälfte liegt; die anderen der Kolonie schauen umher.
  - **Tempo: Weg abschneiden:** erschreckt erstarrt er 1,2 s, dann watschelt er langsam (36) zur Wasserkante; steht Ivy auf seinem Weg (nah an der Linie zur Kante, bis 150 entfernt), sitzt er in der Falle (cornered, 5 s, flattert) = bereit, aufgeschreckt (zählt für Überraschungsangriff nur in der Starre). Danach findet er doch einen Weg.
  - Bonus Fischzug bleibt (belohnt Angeln). **Häufige (grüne) Fische** kommen beim Angeln direkt in den Futterbeutel (+1 Portion, nicht über das Maximum; voll: zurück ins Wasser; Andre 27. Dezember 2026, alle Biome außer Australien, dort wie bisher als Köder). Eigenes Putzbild fehlt noch.

- **Teratorn im neuen System** (Andre, 27. Dezember 2026, gebaut, Test `?map=steppe&only=teratorn` oder `?map=coast`): am Boden wachsam (Sicht 300, Kegel 138°), Fliegen/Kreisen/Landen wie bisher.
  - **Futter:** landet am Futter, wenn Ivy Abstand hält; frisst in Schüben (2–3 s Kopf unten = bereit, Balken), dazwischen reckt er 1–1,5 s den Kopf und schaut sich um (Blick schwenkt frei, auch nach hinten; nur der Kopf dreht sich, nach hinten über die Schulter: Bild teratorn-idleLook, Andre 28. Dezember 2026). Gesamtfressen 12–16 s mal Vielfraß.
  - **Sonnenbad:** ohne Futter landet er alle 50–70 s neben einem Findling (weg von Ivy) und breitet 8 s die Flügel aus (bereit, Balken), dann fliegt er auf.
  - **Startlauf:** erschreckt hüpft er 2 s schwerfällig weg (Schreckstarre, bereit, aufgeschreckt, Überraschungsangriff; Hetzjagd verlängert), dann hebt er ab.
  - Störenfried bleibt (kleine Tiere fliehen, Nashorn stürmt, Mammut klaut Futter). Bonus Rückenwind bleibt (Tempo).
- **Mehr Deckung auf allen Eiszeit-Karten** (Andre, 27. Dezember 2026): Steppe 20 (Findlinge, Weiden), Küste 14 (dunkle Felsen), Gletscherrand 14 (Findlinge), Nadelwald 18 (Beeren, Findlinge), je etwa 130 auseinander; Schmelzwassertal hatte schon 22. Inseln: Deckung um jedes Tier (Labor-Gelände). Australien folgt beim Umbau.

- **Mehr Arten je Karte** (Andre, 27. Dezember 2026: nur zwei Arten machen eine Karte eintönig): Küste jetzt Alk, Teratorn und **Labradorente** (kleiner zugefrorener Tümpel landeinwärts, maps/coast.cjs lagoon + iceLake; ohne Enten bleibt er offenes Wasser); Nadelwald jetzt Hirsch, Katze, Ente und **Riesenpfeifhase** (3 Baue im Geröll, maps/taiga.cjs). Idee für später: Stellersche Seekuh als eigenes Küstentier.

- **Riesenpfeifhase im neuen System** (Andre, 28. Dezember 2026, gebaut, Test `?map=glacier&only=pika` oder `?map=taiga`): klein und flink, Sicht 220 (Kegel 138°), Gehen hört er 200, Schleichen nur nah (40). Kein fester Pfiff aus der Nähe mehr, sein Ring entscheidet.
  - **Futter (Heuhaufen):** Gras in seine Nähe (riecht es bis 220 um sich oder den Bau, auch beim Knabbern; erst nur 85 am Bau, Andre: holte liegendes Gras nicht), er trägt 2 Portionen hinein; voll sitzt er zufrieden obendrauf, 6–8 s bereit (Balken), dann trägt er eine Portion hinein (Haufen wieder 1).
  - **Schleichen:** knabbert draußen 1,6–2,8 s mit Kopf unten = bereit (Balken); dazwischen schaut er sich um (Männchen).
  - **Tempo (Bau versperren):** erschreckt 0,7 s Starre, Pfiff (Krach 320 für alle, provoziert z. B. das Nashorn), flitzt zum Bau; steht Ivy am Eingang (42), sitzt er 4 s in der Falle = bereit (aufgeschreckt).
  - **Hamstervorrat** (ersetzt Wintervorrat, gilt nur noch mit ?alt): +1 / +2 / +2 Futterstellen je Lichtung, episch dazu Beutel +1. Futter-Gruppe.

- **Kontrast auf Schnee** (Andre, 28. Dezember 2026): auf Gletscherrand und Steppe (Schneeboden) und bei Schneefall sind Sichtkegel, Hörkreis, Wurfring, Futterstellen-Ring und die Schallwellen des Hirschs dunkel statt hell (src/lab.js snowy/ink); auf Schmelzwassertal, Nadelwald, Küste und den Inseln hell.

- **Labradorente im neuen System** (Andre, 28. Dezember 2026, gebaut, src/duckNeu.js; src/duck.js nur noch mit ?alt): **Eis, Löcher und Schollen sind weg** (wirkten konstruiert, passten an der Küste nicht). Offener Tümpel (Küste 22–47 Kacheln, unterschiedlich groß; Weiher im Nadelwald, See im Schmelzwassertal).
  - Schwimmt umher und schaut sich um (Sicht 240, Kegel 126°). **Gründelt** alle 3–6 s für 2,5–4 s (Bild duck-dive 12: Kopf unter Wasser, Schwanz hoch; Balken): blind und taub, **nicht aufnehmbar**, aber die Zeit, sich hinter einen Busch am Ufer zu stellen.
  - **Aufnehmen nur aus der Deckung:** Ente oben (schwimmt, frisst), Ivy für sie verdeckt (Fels, Weide, Beeren), Ring unter der Hälfte.
  - **Futter aufs Wasser** (Enten füttern; Futter an Land bis 110 vom Ufer: sie steigt aus, watschelt hin, frisst und watschelt zurück — Andre: an Land locken; an Land sieht sie Ivy ohne Deckung bis 300 sofort, rundum, und fliegt auf; auch schon liegendes; Futter geht vor dem Gründeln, Riechweite 400): sie schwimmt hin und frisst 5 s (mal Vielfraß, Balken) und schaut dabei umher. Aus dem Busch werfen und von dort aufnehmen.
  - **Gründelt am Ufer** (paddelt dafür an eine Uferstelle; nach dem Auftauchen hält sie 2–2,5 s inne = Aufnahmefenster, Balken) und **Schilf am Ufer**: rundum alle etwa 120 ein Fleck (erst 4, Andre: an seiner Kante war keins), bis 2 Kacheln tief direkt an der Uferkante, begehbar wie Gebüsch (verdeckt, raschelt; Bild: Büschel der Karte, größer; src/lab.js addReeds). Andre: kam sonst nicht heran.
  - Erschreckt: fliegt laut schnatternd auf (Krach 400 für alle), landet nach 14–20 s wieder. Mammut an der Tränke trinkt ohne Eis. Am Küstentümpel 5 Weiden am Ufer. **Bonus Lockente** (ersetzt Zugvogel, gilt nur noch mit ?alt; Zugvogel später für ein anderes Tier): Futter wird von allen Tieren ×1,3 / ×1,6 / ×2 so weit gerochen (Futter-Gruppe mit Vielfraß und Hamstervorrat).

- **Makaken wieder da** (Andre, 28. Dezember 2026): die Störenfriede der Inseln laufen auch im neuen System. Palmen-Makaken klauen Futter in der Nähe ihrer Palme (Lockente lässt sie es auch weiter riechen); der Platz-Makak hockt auf einem niedrigen Lemur-Platz: der Lemur nimmt bei Krach einen freien Platz, sind alle besetzt, bleibt er oben und schimpft (src/lab.js lemurDown).

- **Riesenkänguru im neuen System** (Andre, 29. Dezember 2026, gebaut, nicht committet, Test `?map=outback&only=kangaroo`; erstes Tier Australiens): kein Futter, **das gegrabene Loch ist sein Futter** (Ausnahme wie Hirsch, Skink, Flusspferd, Papagei). Sehr gute Ohren (Gehen 320), mittlere Augen (230, Kegel 126°).
  - **Wasser (Hauptweg):** riecht ein volles Loch bis 620 (mal Lockente), hüpft hin und trinkt 5 Schübe zu 3–4 s (mal Vielfraß; Kopf unten = bereit, Balken), dazwischen schaut es 1,5 s auf und dreht sich zu 40 % um. Ivy darf nah am Loch bleiben, wenn sie **versteckt** ist (im Salzbusch oder hinter einem Fels); offen erst ab 150. Still im Busch bleibt sie auch ganz nah unbemerkt.
  - **Kruste** knackt auch beim Schleichen (alle 34 Weg, bis 110 weit, +0,3 Verdacht; Gehen wie bisher 190). Weicher Tritt dämpft beides. Also am Rand graben, neben einem Busch.
  - **Schleichen:** knabbert im Schatten alle 5–8 s etwa 5 s an einem Zweig (bereit, Balken). Eukalyptusstämme verdecken die Sicht.
  - **Tempo:** Ring voll = trommelt 1,2 s (Schreckstarre, bereit; Krach bis 320), dann flieht es. Ring halb voll: richtet sich auf und starrt Ivy an (ersetzt die Drohgebärde). Fremder Krach lässt es nur aufschauen.
  - **Deckung im Outback** (maps/outback.cjs): 9 Stellen gleich hinter der Kruste, 2 je Schattenplatz, 8 verstreut; Salzbusch (`scrub`, begehbar, raschelt) und gestapelter Sandstein (`redstack`). Savanne und Schlucht haben noch keine neue Deckung.
  - Bonus Beutel bleibt (Herde). Idee für später: von Dingos gejagt ins Wasserloch (Bilder defend und tired gibt es schon).
  - Testkarte Outback steht dafür auf Känguru + Sittich (vorher Sittich + Donnervogel).
- **Landkrokodil im neuen System** (Andre, 29. Dezember 2026, gebaut, nicht committet, Test `?map=billabong&only=quinkana&bait=3`; `src/quinkana.js updateNeu`, Sinne `P.quinkana`): im Wasser nie aufnehmbar, der Blick schwenkt übers Ufer, hören kann es dort nichts; Ring voll = taucht 13–17 s ab (kostet nur Zeit, kein Aufschrecken). **Fisch** (ein Fang gibt 2 Köder statt 3: ein Versuch, eine Reserve): hinlegen oder werfen (Q halten), Ivy darf versteckt daneben bleiben. Frisst 3 s, döst 2 × 3,4 s, dazwischen schaut es 1,3 s auf (Andre: alle Phasen einen Tick kürzer); Fressen und Dösen sind die Fenster (Balken). **Schleichen:** alle 35–45 s sonnt es sich von selbst 8,5 s an Land, am liebsten nahe einer Deckung (Augen zu, hört noch). **Tempo:** Ring an Land voll = faucht 1,1 s (Starre, bereit), rennt ins Wasser, Platschen = Krach. Fremder Krach: schaut nur auf. Vielfraß: frisst und döst länger, Lockente: riecht den Fisch weiter, Weicher Tritt: Kruste leiser. Deckung auf dem Billabong wie im Outback (gemeinsam: `maps/cover.cjs`). `?alt` = altes Verhalten.
- **Riesenwaran im neuen System** (Andre, 29. Dezember 2026, gebaut, nicht committet, Test `?map=gorge&only=megalania`; `src/megalania.js updateNeu`, Sinne `P.megalania`): lauert flach, nicht aufnehmbar; sein Blick kreist langsam rundherum (0,6 rad/s, Andre: nicht nur nach vorn, sonst zu leicht), von vorn sieht er 240, hinten kaum. **Wohin das Futter fällt, entscheidet** (beim Zielen zeigt ein dünner Ring um ihn die Jagdweite 150): **nah** = er jagt die Dingos und hechelt danach 8 s (bereit, hört nur noch), kriecht dann zurück; die Dingos kommen nach 40 statt 75 s wieder. **Weiter weg, bis 340** = die Dingos fressen gleich dort 7 s, er belauert sie = bereit, der Blick kreist weiter; beliebig oft. **Tempo:** Ring voll = zischt 1,1 s (Starre, bereit), dann schnell zu einem anderen Lauerplatz. Fremder Krach: schaut nur auf. Vielfraß: Dingos fressen länger, Lockente: riechen Futter weiter, Weicher Tritt: Kruste leiser. Seine Büsche stehen jetzt zu beiden Seiten gleich (er dreht sich darin um). Deckung in der Felsschlucht (`maps/cover.cjs`). `?alt` = altes Verhalten.
- **Hornschildkröte im neuen System** (Andre, 29. Dezember 2026, gebaut, nicht committet, Test `?map=gorge&only=meiolania`; `src/meiolania.js updateNeu`, Sinne `P.meiolania`): pendelt wie bisher, schaut in Laufrichtung (250, Kopf unten zwei Drittel so weit); der Blick schwenkt dabei 110° zu jeder Seite, Kopf unten 77° (Andre: von unten lief man einfach hin), sicher ist nur hinter ihr, auch während der Aufnahme, hört die Kruste, flieht nie. **Hinterherschleichen:** an jedem Ende Kopf unten 4 s (bereit, Balken), dann dreht sie um. **Futter:** sie frisst in der Richtung, aus der sie kommt, 2 × 3,5 s, dazwischen schaut sie sich 1,2 s um; das Plopp erschreckt sie nur ganz nah. **Raubtier** nah: starrt es höchstens 6 s an (bereit), dann 12 s Pause. **Tempo:** Ring voll = holt 1,2 s mit der Keule aus (Starre, bereit), schlägt zu (Krach), passt 6 s auf Ivy auf (versteckt oder weit weg doppelt so schnell vorbei). Ring halb voll: bleibt stehen und scharrt. **Aufnehmen** dauert doppelt so lang (8,7 s); das Fenster läuft dabei nur mit 0,35 weiter, früh angefangen reicht es; sieht sie Ivy beim Umdrehen ohne Deckung, bricht es ab, der Fortschritt läuft in 40 s zurück; beim Fangen danach hält sie still. Deckung in der Savanne (`maps/cover.cjs`), im Regenwald verstecken die Farne. **Bonus Huckepack + Langer Atem:** Schwung hält 25 / 30 / 40 statt 20 s (`HORN_CHAIN`, Test `?ride=1/2/3`). `?alt` = altes Verhalten.

- **Donnervogel im neuen System** (Andre, 29. Dezember 2026, gebaut, nicht committet, Test `?map=billabong&only=thunderbird,echidna`; `src/thunderbird.js updateNeu`, Sinne `P.thunderbird`): sehr wachsam, **der Kopf dreht sich sichtbar mit dem Blick** (Bogen `turn`, 24 Bilder rundherum, auch von vorn und von hinten). Futter lässt ihn kalt, der Beuteruf ist sein Futter. **Beuteruf:** stampft zur Rufstelle, sucht 3 × 3,5 s mit dem Kopf am Boden (bereit, Balken), dazwischen schaut er sich 1,8 s über eine Schulter um; Vielfraß = sucht länger, Lockente = hört den Ruf weiter. **Anschleichen am Ufer:** hackt 3 s (bereit), schaut sich 3,4 s nach beiden Seiten um, stakst weiter; die Kruste macht es schwer. **Tempo:** Ring voll = dröhnt 1,2 s (Starre, bereit), rennt weg und lässt sich gleich wieder rufen. Sein Stampfen und Dröhnen lässt die anderen nur aufschauen. Uferstellen neu gesucht (am Billabong stand der erste oft im Wasser, auch früher schon). Testkarte Billabong: Ameisenigel dazu, damit es einen Beuteruf gibt. **Bonus Lockruf** statt Donnerlauf (siehe Kombos, Herde). `?alt` = altes Verhalten.

- **Ameisenigel im neuen System** (Andre, 29. Dezember 2026, gebaut, nicht committet, Test `?map=billabong&only=echidna`; `src/echidna.js updateNeu`, Sinne `P.echidna`): sieht schlecht (Kegel 220, geschlichen 130), hört Schritte rundherum (230): nur schleichen hilft. Unterwegs bleibt er stehen und schnuppert weit nach beiden Seiten, er dreht sich dabei mit dem Blick. **Termiten:** kleines Loch 2 × 3,5 s schlecken (bereit, Balken), weit offener Hügel 4 × 3,5 s mit halben Sinnen, dazwischen schnuppert er 1,5 s. **Ohne Hügel (neu):** kommt nach 11–18 s im Wasser von selbst ans Ufer und wühlt an 3 Stellen je 3 s (bereit); dort liegt die Kruste. **Tempo:** Ring voll = gräbt sich ein (1,2 s Starre, bereit), 6 s eingegraben (Ring), schaut sich beim Auftauchen um und macht weiter; zu nah am Eingegrabenen: flieht ins Wasser. **Partner Donnervogel (neu gebaut):** stampft er über einen Hügel, ist der weit offen. `?alt` = altes Verhalten.
- **Einigeln neu** (Andre, 29. Dezember 2026, Test `?curl=1/2/3`): die ersten 1 / 2 / 3 aufgeschreckten **Fänge** je Lichtung zählen als sanft (+1), nicht als unbemerkt (Andre: +2 wäre mit Schwung zu stark) und nicht für „alle sanft“ (`a.curled`). Verbraucht wird es erst beim Fang.

**Kombos bei den Boni** (Andre, 26. Dezember 2026: Kombos machen ein Roguelike aus; Boni sollen sich gegenseitig verstärken). Gruppen, an denen neue Boni ausgerichtet werden:
- **Herde (Masse):** Trampelpfad (Mammut: Energie je Tier) · Beutel (Känguru: kleine Tiere haben Junge, ein Tier mehr) · Köder (Kapsel: +1 Tier einer Art) · Kalb der Leitkuh. Gegengewicht: Gründlich (alle gerettet +n wird mit mehr Tieren schwerer). **Lockruf** (Donnervogel, gebaut 29. Dezember 2026, Test `?donner=1/2/3`): I jede zweite Lichtung ein Tier mehr, II jede, III jede und das angelockte ist zu 25 % selten; sind die Arten der Karte vollzählig, kommt ein Tier einer dritten Art des Gebiets (`addLure`, `callEvery`, `callRare`).
- **Schleicher (unbemerkt):** Tarnfarbe (Skink) · Weicher Tritt (Flusspferd) · Flinke Schuhe (Kapsel: auch schneller schleichen) → belohnt von Sanftmut (unbemerkt zählt doppelt) und Strahlend (unbemerkt +1). Später: Ruhepuls-Begleiter.
- **Futter:** Vielfraß (Dodo: mehr Futter, länger fressen) · noch frei: **Weitwurf** (Idee: Teratorn wirft Futter aus der Luft) und **Weiche Landung** (leiserer Plopp). Zusammen: aus sicherer Entfernung leise füttern.
- **Selten (Jäger):** Seltenheitsfänger (Papagei: mehr seltene) · **Witterung** (Riesenwaran, neu gebaut 29. Dezember 2026, Test `?scent=1/2/3`: er wählt je Lichtung eine Beute, das seltenste Tier, sonst ein zufälliges; Waran-Blase darüber, Pfeil am Bildrand; als erstes gefangen +2 / +3 / +4, ein anderes zuerst: Bonus weg, keine Strafe; seltene und epische Tiere bleiben auf allen Stufen markiert; alte Fassung nur noch mit ?alt; ClearingScene pickPrey/preyCaught) · Strahlend (geben mehr).
- **Tempo (dritter Spielstil, Andre 26. Dezember 2026):** Zeit darf nur belohnen, nie bestrafen; wer ruhig spielt, verliert nichts.
  - **Schwung (Kette), gebaut:** Fang innerhalb von 20 s nach dem letzten verlängert die Kette; je länger die Kette, desto mehr, aber bewusst klein (Boni bauen es aus): 2.–3. Tier +1, 4.–5. +2, ab dem 6. +3 (Funke „Schwung“, orange). Anzeige unter dem Tank: „Schwung ×n“ mit ablaufendem Balken. Läuft die Zeit ab, endet die Kette ohne Strafe. Jeder Fang zählt (auch aufgeschreckt). Passt zur Herde (mehr Tiere = längere Ketten). ClearingScene catchEnergy/updateChain, CHAIN_T.
  - **Überrumpeln (Idee):** Sprintet Ivy aus kurzer Entfernung auf ein Tier, das sie noch nicht bemerkt hat, erstarrt es kurz (etwa 1 s) statt zu fliehen; nah genug startet man in dem Moment die Aufnahme. Eigene Fangstufe „überrumpelt“: ohne Boni wie aufgeschreckt, mit Tempo-Boni lohnend.
  - **Schreckstarre, gebaut (27. Dezember 2026):** Erschrickt ein Tier (Ring voll), erstarrt es erst kurz, dann reagiert es (fliehen, Spalte, Baum …). In der Starre ist es bereit, der Fang zählt als aufgeschreckt. Dauer je Art geteilt durch die Nervosität der Lichtung (1 … 1,4): Dodo 1,4 s, Flusspferd 1,3, Lemur 1,0, Skink 0,85, Hirsch 0,85, Ralle 0,65 (Andre: erst zu knapp); keine Starre bei Schildkröte (Panzer), Papagei (Schwarm), Flughund und Mammut (Herde). src/lab.js FREEZE, spook/spookAct. Daraus wird später „überrumpelt“, wenn Tempo-Boni es belohnen.
  - **Tempo-Boni:** **Rotralle „Hetzjagd“, gebaut** (27. Dezember 2026): Schreckstarre ×1,3 / ×1,6 / ×2, blitzt auf, wenn ein Tier dadurch länger erstarrt; ersetzt Späherin (Würfel/Karten, gilt nur noch mit ?alt). **Säbelzahnkatze „Überraschungsangriff“, gebaut** (27. Dezember 2026): in der Schreckstarre gefangen +1/+2/+3 (Funke „Überraschung“, Katze blitzt auf); ersetzt Beuteblick (gilt nur noch mit ?alt). **Dritter Tempo-Bonus** in Australien (Idee: Känguru „Sprung“, Spurt ohne Ausdauer) oder als Kapsel-Karte (z. B. „Jagdfieber“: Schwung-Fenster länger). Rückenwind (Teratorn) und Flinke Schuhe (Kapsel) gehören schon dazu. Inselboni nach Gruppen: Schildkröte Zeitkern (alle), Skink Tarnfarbe + Flusspferd Weicher Tritt (Schleichen), Dodo Vielfraß (Futter), Papagei Seltenheitsfänger (Selten), Ralle Hetzjagd (Tempo), Flughund Nachtflug + Lemur Duftmarke (Endling-Spur).
  - Drei Stile mit eigenen Kombos: **Schleichen** (unbemerkt, sanft), **Futter** (locken, Herden trennen), **Tempo** (Kette, überrumpelt); sie mischen sich (z. B. mit Futter sammeln, dann zügig nacheinander holen).
- **Passt nicht mehr:** pauschale Biom-Boni ohne Zusammenspiel. Sie werden beim Umbau der jeweiligen Art einzeln durch Kombo-Boni ersetzt: Durchbruch (Wollnashorn: Eiszeit-Lichtung komplett +n), Donnerlauf (Donnervogel: Australien-Sprünge billiger; ersetzt durch Lockruf, 29. Dezember 2026). Flusspfad und alter Trampelpfad sind schon ersetzt.

**Ideen für später (Andre, 24. Dezember 2026):**
- **Steckbrief im Holo-Film** (Andre, 27. Dezember 2026): Die Holo-Filme der Tiere (Arm-Scan) zeigen drei Balken: **Sehen** (Reichweite/Kegel), **Hören** (auch Schleichen?) und **Scheu** (Schreckstarre: kurz = scheu). Werte aus P und FREEZE in src/lab.js, damit man vor dem Anschleichen weiß, worauf es ankommt. Gehört zu den neuen Arm-Scans für die umgebauten Arten (die alten erklären die alten Wege).
- **Ablenk-Begleiter zum Platzieren:** ein Begleiter (oder Gadget), den man an eine Stelle setzt; er lenkt Tiere in der Nähe ab (sie schauen zu ihm, Rücken zu Ivy).
- **Sichtschutz:** ein Begleiter oder Gadget, das Deckung bietet (tragbarer Sichtschutz, wie ein Busch zum Mitnehmen).
- **Ersetzt 28. Dezember 2026 durch das Robo-Faultier „Siesta“ (4.9):** **Ruhepuls-Begleiter** (ersetzt die Leise-Sohlen, Andre, 25. Dezember 2026): Seine Fähigkeit hat zwei Teile. Ivy geht kurz leise **im normalen Schritttempo** statt langsam zu schleichen, gut für kurze Zeitfenster wie eine Schau- oder Fresspause. Gleichzeitig sendet er einen Ruhepuls aus: Tiere in der Nähe werden ruhig, ihr Verdacht fällt auf 0, und sie sind eine Weile beschäftigt. Die Fähigkeit hat eine Ladezeit. Grundsatz: **Gadgets sind Begleiter**, es gibt keinen eigenen Knopf für die Sohlen. Daraus wird auch die alte Idee „Echo“: Nach einem Fang beruhigen sich die Tiere derselben Art.
- **Futter-Boni für Tiere aufheben** (nicht für die Kapsel):
  - **Weitwurf:** Wurfweite über die 160 hinaus.
  - **Weiche Landung:** Das Plopp ist leiser und hat einen kleineren Kreis.
  - Idee: Ein kleiner Vogel als Tierbonus wirft das Futter ab.

## 6. Epochen und Tiere

**Spielspaß vor Genauigkeit (Andre, 3. Dezember 2026):** Tiere müssen nicht historisch genau zu Ort und Zeit passen. Halbwegs passend reicht, wenn es dem Spiel hilft (z. B. Elefantenvogel aus Madagaskar im Insel-Biom). Nur Dinosaurier, Mammuts und Dodos kommen nie in dasselbe Biom.

Die Welten unterscheiden sich nach Ort *und* Zeit. Das Weltenmenü ist eine Zeitleiste mit Karte: links die Urzeit, rechts die jüngere Vergangenheit.

**Mauritius, um 1680 (Einführung)** – ausführlich im Biom „Inseln im Indischen Ozean“ (6b)
- Dodo: neugierig, folgt dem Ruf (gebaut)
- Mauritius-Riesenschildkröte: zieht sich in den Panzer zurück, Futter lockt sie heraus (gebaut)
- Rotralle: versteckt sich im hohen Gras (gebaut)
- Mauritius-Blautaube: sitzt im Baum, Futter lockt sie herunter
- Breitschnabelpapagei: Schwarm

**Eiszeit:** siehe 6d (Plan vom 9. Dezember 2026: Mammut, Wollnashorn, Höhlenbär, Riesenhirsch, Säbelzahnkatze, Teratorn, Höhlenlöwen-Junges, Riesenalk; Steppenbison gestrichen; Riesenbiber am 10. Dezember 2026 gegen den Teratorn getauscht; Höhlenbär und Höhlenlöwen-Junges am 11. Dezember 2026 gegen Riesenpfeifhase und Labradorente getauscht)

**Weitere Stationen**
- Nordatlantik, 1844: Riesenalk auf Felsen am Meer (nur an Land zu holen)
- Nordamerika, um 1900: Wandertaube (riesiger Schwarm), Carolinasittich
- Tasmanien, 1930: Beutelwolf (nachtaktiv, Spuren)
- Neuseeland: Moa (läuft schnell, scheu), Haastadler
- Madagaskar: Elefantenvogel (Riesenei), Riesenlemur
- Beringmeer, 1760: Stellersche Seekuh (im Flachwasser mit Tang locken)
- Südamerika, Eiszeit: Riesenfaultier, Glyptodon (kommen über das Fossillabor, 7.0c)
- Südafrika, 1880: Quagga

**Kreidezeit (Finale)**: gültige Artenliste vom 29. Dezember 2026 in 6g, hier die alten Ideen
- Protoceratops-Junge, Psittacosaurus
- Microraptor: gleitet von Baum zu Baum
- Flugsaurier-Küken
- Nest mit Dino-Eiern (Prägung)
- Kleine Velociraptoren: eigentlich so groß wie ein Truthahn und gefiedert, das überrascht Kinder

**Kolosse (Idee Andre, entschieden 13. Dezember 2026):** siehe 6e.

Nebenbei lernen Kinder, dass auch Menschen Tiere ausgerottet haben. Das ist sanft erzählt, aber ehrlich.

**Seltene Varianten** wie im Zoo: weißes Mammut, Dino mit bunten Federn und Ähnliches. Nur natürliche Farben.

---

## 6a. Reihenfolge der Biome und Freischalten (entschieden 8. Dezember 2026, Andre)

**Reihenfolge:** 1 Inseln (um 1680) → 2 **Eiszeit** (ca. 15.000 J.) → 3 **Australien / Tasmanien** (Megafauna 40.000 J. bis Beutelwolf 1936) → 4 Kreidezeit (66 Mio. J., Fernziel).
- **Eiszeit als zweites Biom:** Sie ist ein echtes Highlight und soll nicht zu spät kommen; dazu der stärkste Kontrast zu den Inseln (Weiß/Eisblau statt Türkis/Grün).
- **Optisch klar getrennt:** Inseln Türkis, sattes Grün, weißer Sand · Eiszeit Weiß, Eisblau, Steppengelb, flaches graues Licht · Australien rote Erde, Ocker, silbergrüner Eukalyptus, harte Sonne · Kreidezeit dunkle Farne, Vulkanrot, violetter Dunst.
- **Biom = Ort + Zeit.** Landschaften wie Wald, Berge, Wüste und Savanne werden Kartentypen innerhalb der Biome (Vorschlag, nicht entschieden): Eiszeit Mammutsteppe, Gletscher, Höhlenberg, Nadelwald · Australien Outback-Wüste, Eukalyptus-Savanne, Billabong, tasmanischer Regenwald · Kreidezeit Farnwald, Vulkanhang, Urküste.
- **Australien, Tiere:** entschieden 17. Dezember 2026, siehe 6f.
- **Verworfen als eigenes Biom:** Dschungel (zu nah an den Inseln), Asien (zu nah am Bambuswald im Zoo, wenige bekannte Arten), Wüste und Savanne (zu wenige ausgestorbene Arten). Südamerika in der Eiszeit (Riesenfaultier, Glyptodon, Terrorvogel) bleibt Kandidat für ein 5. Biom. (18. Dezember 2026: Südamerika wird stattdessen der Ort der Fossilsuche in der Jetztzeit, siehe 7.0c Fossillabor.)

**Freischalten durch gesammeltes Wissen:**
- Es zählt das **insgesamt je erforschte Wissen**, nicht der Kontostand. Wissen in der Quinn-Werkstatt auszugeben schadet nie.
- **Beim Aufbrechen wählt man immer das Biom**, auch wenn nur eins frei ist. So sieht man von Anfang an, dass es mehr gibt. Gesperrte Biome liegen im Nebel, mit der Silhouette ihres Endlings und dem Fortschritt (z. B. „Zeitkoordinaten berechnet: 340 / 500“).
- **Das 2. Biom (Eiszeit) kommt nach etwa 4 Durchläufen**, das 3. deutlich später, die Kreidezeit als echtes Fernziel. Die genauen Schwellen ergeben sich aus dem Wissen pro Durchlauf.
- ~~Nur diese eine Sperre: keine zusätzliche Energie-Hürde für ältere Epochen.~~ **Ersetzt 26. Dezember 2026 (3b.17):** Biome öffnen sich mit dem Endling des vorigen, und jeder Sprung kostet in älteren Epochen mehr (Faktor je Biom).

**Gebaut (8. Dezember 2026:** Biomwahl vor jedem Aufbruch (`src/ui/biomePanel.js`), auch beim allerersten Start. In der Zuflucht: Abflug → Tafel mit „Weiter“ → Biomwahl → grüner Knopf „Aufbrechen“ (rot sah aus wie Abbrechen, Andre). Moodbilder aus `stil-tests/biomwahl.cjs` (`art/biome-<id>.svg`, gesperrt `-locked`): frei mit Tier, gesperrt nur Landschaft mit Spur und großem Schloss dort, wo sonst das Tier steht (Umrisse verrieten zu viel, Andre). Gesammeltes Wissen in `coll.wissenTotal` (alte Spielstände: Kontostand + bei Quinn Ausgegebenes), Schwellen in `BIOMES` (`src/collection.js`): Eiszeit 40, Australien 150, Kreidezeit 400 (geschätzt, im Spiel einstellen). Freigeschaltet, aber noch nicht gebaut: Bild mit Tier und „Kommt bald“, nicht wählbar. Testen: `?known=55`.

---

## 6b. Biome und Kartentypen (Stand 3. Dezember 2026)

Wie im Zoo (Bambuswald mit Hochebene, Eiswelt mit Tundra) hat jedes Biom mehrere **Kartentypen** und **Wetter**. Es gibt Tiere, die auf fast jeder Karte vorkommen (Generalisten, damit jede Lichtung etwas Vertrautes hat), und Spezialisten, die nur auf einem Kartentyp oder bei bestimmtem Wetter zu finden sind. Bei der Wahl zwischen zwei Lichtungen sieht man Kartentyp und Wetter.

**Biom „Inseln im Indischen Ozean“** (Maskarenen: Mauritius, Réunion, Rodrigues, dazu Madagaskar). Die Maskarenen hatten verwandte Tierwelten (jede Insel eigene Riesenschildkröten, Papageien, Rallen, Tauben), deshalb sind Überschneidungen glaubwürdig. Säugetiere (außer Fledermäusen) kommen aus Madagaskar; sie starben vor etwa 500–1000 Jahren aus, für eine Zeitreise kein Problem.

| Kartentyp | Vorbild | Besonderheit |
|---|---|---|
| Traumstrand & Lagune | Mauritius | weißer Sand, Korallen, flache Lagune, Palmen |
| Ebenholzwald | Mauritius | dichte Bäume, Schatten, Wege und Lichtungen |
| Vulkan | Réunion (Piton de la Fournaise) | schwarze Lava, Asche, dampfende Spalten, Terrassen (Höhenstufe) |
| Fluss & Mangrove | Mauritius, Réunion, Madagaskar | Binnengewässer mit dem Kanu, kleine Inseln, Schilf |
| Hochgras & Kalkplateau | Rodrigues, Madagaskar | weite Graslandschaft, Felsplateaus, Höhlen |

Hohes Gras ist ein Gelände-Merkmal auf mehreren Kartentypen (viel auf dem Plateau, wenig im Wald).
**Wetter/Tageszeit:** Sonne (Echsen sonnen sich), Regen (Schnecken, Frösche; Vögel verstecken sich), Nebel (Wald, Vulkan; scheue Tiere näher), Nacht (Flughunde, Eulen, Erdferkel).

| Art | Strand | Wald | Vulkan | Fluss | Hochgras | Bedingung |
|---|---|---|---|---|---|---|
| Riesenschildkröte | ✓ | ✓ | ✓ | | ✓ | – |
| Dodo | ✓ | ✓ | | | ✓ | – |
| Zwergflusspferd (Madagaskar) | ✓ | | | ✓ | | – |
| Riesenlemur (Madagaskar) | | ✓ | | ✓ | | – |
| Madagaskar-Erdferkel | | | | | ✓ | nachts |
| Kleiner Flughund | ✓ | ✓ | | ✓ | ✓ | überall mit Palmen (nachts: offen) |
| Riesenskink | | | ✓ | | ✓ | nur bei Sonne (Hochgras: noch ohne Wetter, später) |
| Rotralle | | | | | ✓ | hohes Gras (vereinzelt auch auf anderen Karten mit Grasflecken möglich) |
| Breitschnabelpapagei | | ✓ | | ✓ | | – |
| Blautaube | | ✓ | ✓ | | | – |
| Réunion-Ibis | | | ✓ | ✓ | ✓ | – |
| Réunion-Purpurhuhn | | | | ✓ | | – |
| Maskarenen-Eule | | ✓ | | | ✓ | nachts |

Werkzeuge quer darüber: Futter (Schildkröte, Taube, Flughund, Flusspferd), Tuch (Papagei, Purpurhuhn), Traumlicht (Flughund, Eule, Erdferkel), Spurenscanner (Skink, Erdferkel), Leise-Sohlen (Ibis, Lemur).
Andere große Insel-Säugetiere (Karibische Mönchsrobbe, Falklandwolf, Beutelwolf) passen eher in eigene Biome („Karibik“, „Kühle Inseln“).

**Grundsatz (3. Dezember 2026): möglichst viele Kombinationen.** Das Spannende sind die Wechselwirkungen zwischen den Arten (Ralle scheucht Flughunde auf, Dodos laufen der Ralle hinterher …). Deshalb Arten möglichst nicht hart trennen: Bedingungen, die eine Art von ganzen Karten ausschließen (z. B. „nur nachts“), vermeiden. Bedingungen, die *innerhalb* einer Karte wechseln (Sonne und Wolken beim Skink), sind gut, weil die Art trotzdem mit den anderen zusammentrifft. Die Spalte „Bedingung“ unten ist deshalb vorläufig. Flughunde eher als Generalisten überall, wo Palmen stehen.
**Tageszeit und Wetter verändern, statt auszuschließen:** Nacht, Regen, Nebel oder Sonne entscheiden nicht, *ob* eine Art da ist, sondern verschieben leicht ihr Verhalten, ihre Fangmechanik, ihre Wechselwirkungen oder ihre Häufigkeit. Beispiel Flughunde: nachts aktiver, etwas mehr Paare, sie fliegen zwischen den Palmen umher, statt zu schlafen. Weitere Ideen (nicht entschieden): Dodos nachts schläfrig und weniger neugierig; Rallen bei Regen unruhiger (kürzere Pausen im Gras); Schildkröten bei Regen in Bewegung (grasen öfter); Skinks bleiben bei Wolken im Loch, aber an warmen Spalten draußen (siehe Wechselwirkungen).

**Regeln für Abwechslung:**
- Karten innerhalb eines Bioms sollen sich deutlich unterscheiden (Landschaft, Gelände, Wetter), wie Hochebene im Bambuswald oder Tundra in der Eiswelt im Zoo.
- Genug **Generalisten**, die auf vielen Kartentypen vorkommen (mit Überschneidungen), dazu **Spezialisten** für einen Kartentyp, ein Wetter oder die Nacht.
- Nicht zu vogellastig: auf jeder Karte möglichst verschiedene Tiergruppen (Säugetier, Reptil, Vogel) und verschiedene Verhaltenstypen (5.5). Ein größeres Säugetier pro Biom ist gewünscht (hier: Zwergflusspferd, Riesenlemur).
- Gelände-Merkmale wie hohes Gras oder Plateaus mit Rampen gibt es auf mehreren Kartentypen, in unterschiedlicher Menge.
- **Höhenstufen:** zurzeit eine niedrige Stufe; Plateaus geben Wegen und Tierplätzen Abwechslung (Schildkröte und Skink kommen nur über Rampen hinauf). Mehrere Stufen später (würden z. B. den Vulkankegel deutlich höher machen).

**Steckbriefe (Hürde, Werkzeug, Weg ohne Werkzeug):**

| Art | Gruppe | Hürde / Verhalten | Werkzeug | ohne Werkzeug | Stand |
|---|---|---|---|---|---|
| Dodo | Vogel | keine (Lerntier), neugierig, wandert um seinen Platz | – | – | gebaut |
| Riesenschildkröte | Reptil | zieht sich in den Panzer zurück, wenn man zu nah kommt; frisst = bereit; langsam, viele Laderaum-Plätze | Futterbeutel (Leise-Sohlen: später scheu) | ca. 15 s still in ihrer Nähe stehen, dann grast sie | gebaut (Strand, Vulkan) |
| Riesenskink | Reptil | wohnt in einer Felsspalte, nur bei Sonne auf seinem Sonnenfelsen; erst wachsam (flitzt ins Loch, wenn man zu nah kommt), dann döst er = bereit; bei Wolken zurück | Leise-Sohlen (flieht nicht, schon wachsam fangbar) | warten, bis er döst | gebaut (Vulkan) |
| Kleiner Flughund | Säugetier | hängt zu zweit kopfüber in einer Palme und schläft; Futterneid (siehe Wechselwirkungen) | Futterbeutel, mit Timing | – | gebaut (Strand); folgt fliegend über der Schlange |
| Zwergflusspferd (Madagaskar) | Säugetier | im Wasser, kommt nur ans Ufer, wenn … (offen) | Futterbeutel (Wasserpflanzen) | offen | geplant (Fluss, Lagune) |
| Riesenlemur (Madagaskar) | Säugetier | lebt in Bäumen, scheu | Leise-Sohlen | offen | geplant (Wald, Fluss) |
| Madagaskar-Erdferkel | Säugetier | gräbt nachts nach Insekten, tagsüber im Bau | Traumlicht, Spurenscanner | nachts | geplant (Hochgras) |
| Breitschnabelpapagei | Vogel | Schwarm in den Bäumen, plappert Rufe nach | Rekorder (fremder Ruf) oder Geduld | offen | geplant |
| Mauritius-Blautaube | Vogel | sitzt hoch im Baum | Futterbeutel lockt sie herunter | offen | geplant |
| Réunion-Ibis | Vogel | scheu, auf Hochebenen und im Sumpf | Leise-Sohlen | offen | geplant |
| Réunion-Purpurhuhn | Vogel | im Schilf versteckt | Locktuch | offen | geplant (Fluss) |
| Maskarenen-Eule | Vogel | nur nachts | Traumlicht | offen | geplant |

**Randpfeil zur Plattform (gebaut 3. Dezember 2026)**
Gebaut als `src/ui/edgeMarkers.js` (Zielliste `{ id, x, y, icon, state }`, Symbol `lift` in `src/ui/icons.js`, CSS `.edge-marker`), eingehängt in `ClearingScene.updateEdgeMarkers` (nur während des Spielens). Weicht Tierliste, Funk (samt Prof. Noahs Bild), Gürtel und Aktionskarte aus: nächster freier Platz darunter, darüber oder daneben. Pfeil dunkel mit hellem Rand (auf türkisem Gras sonst unsichtbar). Ursprüngliche Vorgaben:
Man muss immer wissen, wo die Plattform (Aufzug) ist, damit man sie am Ende nicht sucht.
- **Vorbild:** die Fallen-Hinweise im Zoo-Spiel (`Henrik Spiel/src/scenes/GardenScene.js`, `updateTrapMarkers`, etwa Zeile 7019; Abstand `MARKER_MARGIN = 34`; CSS-Klasse `.marker` mit gedrehtem `.pointer`). Übernehmen, nicht neu erfinden.
- **Prinzip:** Ein HTML-Element über dem Spiel. Ist die Plattform nicht im Bild, sitzt ein runder Hinweis am Bildschirmrand, genau auf der Linie von der Bildmitte zur Plattform, mit einem Pfeil, der zu ihr zeigt. Im Bild verschwindet er.
- **Aussehen:** im UI-Stil (helle Tafel, weicher Schatten); innen ein kleines Plattform-Symbol, kein Text.
- **Platz am Rand:** weicht den festen Anzeigen aus. Oben links steht die Tierliste, oben Prof. Noahs Funk, unten rechts Gürtel und Aktionskarte. Wie im Zoo rutscht er dort daneben oder darunter.
- **Zustand:** Solange noch Tiere fehlen, ist er ruhig und dezent. Sind alle da („alle gefangen“), wird er grün und pulsiert sanft, damit man den Rückweg sofort findet.
- **Später wiederverwenden:** Die Rundflug-Fähigkeit des Robo-Papageis (Pfeile zu den Tieren mit Tierbild) und der Spürhund nutzen denselben Baustein. Deshalb gleich als allgemeine Liste von Zielen bauen ({ id, x, y, icon, Zustand }), wie `markerTargets` im Zoo.

**Stand Hochgras (3. Dezember 2026):** Hohes Gras ist ein Gelände-Merkmal im Insel-Baukasten (`cfg.tallGrass` liefert Fleck-Mittelpunkte; eigener Zufall, damit bestehende Karten ihre Plätze behalten; kein Gras unter Tierplätzen und großen Objekten). Je Kachel ein Büschel (`stil-tests/tallgrass.cjs`, grün und strohgelb, 4 Formen), darunter dunklerer Grund. Im Spiel wiegt der Wind die Büschel leicht, wer hindurchläuft, lässt sie rascheln; Figuren verschwinden bis zur Hüfte darin. Neue Karte **Hochgras & Kalkplateau** (`maps/grassland.cjs`, `?map=grassland`, Rodrigues): trockene Savanne, 5 Felder aus je 3–5 Flecken (5–7 Kacheln auseinander, für die Sprints der Ralle) und einzelne Flecken, drei Kalkplateaus, zwei Kalkhügel mit Höhle, Schraubenbäume, Kalkfelsen, wenige Palmen. 2 Dodos, 2 Schildkröten; Plätze für 3 Rotrallen (`spots.rail`, je in einem großen Fleck). Auf der Strandkarte 4 kleine grüne Flecken.
**Rotralle: Aussehen gewählt (3. Dezember 2026):** Variante **F** in `stil-tests/rail.cjs` (B mit dem Sichelschnabel von A und der Haube von D: großer Kopf mit hellem Augenring, rund, rostrot, heller Hals). Haube und Schnabel schauen aus dem Gras heraus. Entwürfe: `rail-varianten.png`, `rail-varianten-E-F.png`.

**Rotralle gebaut (3. Dezember 2026):** Animationen in `stil-tests/rail.cjs` (Laufen mit Kopfnicken, Rennen, Ruhe mit Schwanzwippen und Picken, versteckt im Gras mit kurzem Spähen, Hecheln, Rufen, Freude; Rückansicht gespiegelt ohne Auge). Auf der Hochgras-Karte zwei Rallen. Verhalten (`updateRail`, `railEscape` in `ClearingScene.js`): sitzt geduckt im Fleck, ab und zu raschelt es um sie. Kommt Ivy näher als 92 (mit Leise-Sohlen 55 %), flitzt sie weg: 1–2 Teilstrecken im Zickzack über andere Flecken (je 110–300 weit, ohne Kehrtwende), jede weiter weg von Ivy, auf derselben Höhe, Weg frei von Ivy und folgenden Tieren. Jeder Sprint ist Krach (Kritzel, scheucht Schildkröte und Skink). Nach 2 Fluchten außer Puste: hechelt 8 Sekunden (die Zeit steht, solange man aufnimmt), dann erholt. Kein Fluchtweg: bleibt stehen und ist fangbar, bis sich einer auftut oder Ivy weggeht. Funk beim ersten Sprint, beim ersten Hecheln, beim ersten Einkesseln und beim ersten Fang.
**Wechselwirkungen der Ralle (3. Dezember 2026):** Rennt eine Ralle los, watscheln wilde Dodos in Sichtweite (230) ihr hinterher, bleiben vor dem Gras stehen und wundern sich (Blase mit Fragezeichen), danach bleiben sie dort. Ihr Sprint-Krach scheucht Schildkröte und Skink auf, und schlafende Flughunde ziehen als Paar in eine andere Palme (180–480 weit, nicht in die eines anderen Paares; frisst einer gerade, bleibt das Paar). Das Umziehen der Flughunde gilt für jeden Krach (auch Geröll und Zank anderer Flughunde). Die Ralle klaut **keine** Früchte (Andre: sonst zu viel Fruchtinteraktion).
Auf der Hochgras-Karte hängt ein Flughund-Paar in einer Küstenpalme in Hörweite einer Ralle (mit Rallen auf der Karte suchen sich Flughunde bevorzugt so eine Palme).
Offen: Die Tierliste oben links wird mit drei Arten so breit, dass Prof. Noahs Funkfenster sie teilweise verdeckt.

**Nächster Schritt:** siehe 6c (Zielbild mit acht Arten, Reihenfolge am Ende)

**Ursprünglicher Plan der Rotralle:**

**Vorschlag: ein Tier wie die Katze im Zoo, ohne Werkzeug**
Wunsch: rennt von Grasfleck zu Grasfleck, raschelt, man muss aufpassen, wohin es rennt; beim Jagen verschreckt man leicht andere Tiere.
- **Tier: Rotralle** (Mauritius, ausgestorben um 1693). Historisch genau das: flugunfähig, schnell, im Unterholz versteckt, wurde von Seefahrern gejagt. Gegen die Nähe zum Dodo: im 4-Varianten-Verfahren bewusst anders zeichnen (schlank, lange Beine, rostrot, langer gebogener Schnabel, wippender Schwanz). Kein Locktuch mehr nötig. Alternative als Säugetier für Madagaskar später: Riesenfossa (katzenartig).
- **Grundregel:** sitzt in einem Hochgras-Fleck (Schnabelspitze oder Schwanz schaut heraus, Gras wackelt ab und zu). Kommt man nah, flitzt sie zu einem benachbarten Fleck; das Gras raschelt sichtbar auf dem Weg (Kritzel wie beim Geröll, Halme wackeln), dort wackelt es nach. Fangbar, wenn sie **keinen freien Fluchtweg** hat (alle Nachbarflecken versperrt oder zu weit) oder nach 3 Sprints **außer Puste** ist (hechelt ein paar Sekunden).
- **Wechselwirkungen (Vorschläge):**
  - *Stören:* Jeder Sprint ist Krach. Tiere in Hörweite schrecken auf (Schildkröte in den Panzer, Skink ins Loch, Dodos stieben auseinander). Flüchtet sie in einen Fleck neben der Schildkröte, ist die erst einmal weg. Reihenfolge überlegen oder die Ralle von dort wegtreiben.
  - *Was man in der Schlange hat:* Ein Fluchtweg, an dem ein folgendes Tier steht, ist versperrt. Die Schlange wird zum Werkzeug, um sie in die Ecke zu treiben (Schildkröte als großer Sperrriegel).
  - *Kettenreaktion:* Neugierige Dodos watscheln der rennenden Ralle ein Stück hinterher und stehen dann woanders. (gebaut)
  - *Klauen:* gestrichen, zu viel Fruchtinteraktion.

**Reserve (für spätere Karten oder als Ersatz):**
- **Rodrigues-Solitär** (Verwandter des Dodos, Rodrigues), **Elefantenvogel** (Madagaskar, Riesenei → Prägung), **Maskarenen-Wasserhuhn**, **Rodrigues-Taggecko**, **Réunion-Star**.
- Andere große Insel-Säugetiere passen eher in eigene Biome: Karibische Mönchsrobbe („Karibik“, schöner Strand-Spezialist), Falklandwolf und Beutelwolf („Kühle Inseln“).

**Tiervarianten und seltene Varianten:** bewusst später (Regeln in 5.9). Sie wirken erst, wenn es mehr Arten und einen Ort zum Vergleichen gibt (Tierbuch, Zuflucht); vorher kommen neue Arten mit eigenem Terrain und neuen Werkzeugen.

**Reihenfolge:** zuerst der Vulkan als zweiter Kartentyp (schwarze Lava, Höhenstufe, erstes Wetter, Riesenskink als Spezialist bei Sonne, Schildkröte als Generalist).

**Stand Vulkan (3. Dezember 2026):** Kartentyp gebaut (`maps/volcano.cjs`, `?map=volcano`): schwarzer Sandstrand, Aschefelder, erkaltete Lavaströme (Basalt) strahlenförmig vom Kegel, Farnwiesen; Vulkankegel als Plateau mit glühendem Lavasee im Krater (nicht begehbar), eine Terrasse; Lavabrocken, Farne, abgestorbene Bäume, dampfende Fumarolen, wenige Palmen. Zwei Schildkröten (eine auf der Terrasse). Plätze für drei Riesenskinke sind schon angelegt. Alle großen Karten entstehen aus dem gemeinsamen Baukasten `maps/island.cjs` (Form, Farben, Plateaus, Lava, Objekte je Kartentyp).
**Riesenskink und Wetter (3. Dezember 2026):** Wetter „wechselhaft“ auf dem Vulkan: Sonne ist der Normalzustand (der bisherige Look), ab und zu ziehen Wolken auf (Bild kühler und gedämpfter, Wolkenschatten liegen fest auf der Karte und ziehen nur beim Wechsel mit dem Wind herein oder ab). Bricht die Sonne durch, fallen gut 3 Sekunden lang warme Lichtstrahlen schräg von oben links über die Karte und das Bild wird kurz golden; solange sie scheint, flimmert warme Luft über den Sonnenfelsen der Skinke; die Karte beginnt bewölkt. Riesenskink (`stil-tests/skink.cjs`, schräg von oben in der Bodenebene gezeichnet, dadurch Vorder- und Rückansicht im gleichen Winkel): wohnt in einer Felsspalte, kommt bei Sonne auf seinen Sonnenfelsen, ist erst wachsam (Vorderkörper hoch, züngelt), döst nach ein paar Sekunden (flach, Beine seitlich, Augen zu). Dösend lässt er sich aufnehmen und fangen; wachsam flitzt er zurück ins Loch, wenn man zu nah kommt. Leise-Sohlen (auf dem Vulkan freigeschaltet): er flieht nicht und ist schon wachsam fangbar; die Schildkröte zieht sich erst später zurück. Die Sohlen wirken nur, wenn man sie bewusst einsetzt: ausgewählt trägt sie die weichen Filzschuhe, die Aktionstaste (E/Antippen, „Leise auftreten“) aktiviert sie – 5 Sekunden leise, danach 15 Sekunden Aufladen. Der Zustand zeigt sich nur über Farbe, an Schuhen, Gürtel und Aktionskarte gleich: blau bereit, grün aktiv (leise), rot lädt; ein Ladebalken auf der Aktionskarte zeigt Wirkzeit (grün) und Aufladen (rot). Die Schuhe sind eine eigene, im Spiel eingefärbte Ebene über der Figur (girl-shoes-*, maskiert, damit das nahe Bein den hinteren Schuh verdeckt). Werkzeugwechsel beendet die Wirkung sofort. Bei Wolken kriecht er zurück. Funk: beim ersten Sonnenmoment, beim ersten Aufscheuchen (mit Hinweis auf die Sohlen, der Gürtel pulsiert), beim ersten Fang.
Offen: der Kegel ist wegen der einen Höhenstufe flach (eine zweite Stufe würde ihn deutlich mehr wie einen Vulkan wirken lassen).

## 6c. Zielbild: die ersten acht Arten (Plan vom 3. Dezember 2026)

**Ziel (Andre):** Erst eine runde Insel-Welt mit allen Wechselwirkungen bauen: zwischen den Arten, mit den Karten und mit Tageszeit und Wetter. Dazu die passenden Expeditionskarten. Erst danach kommen weitere Biome.
Gebaut sind 5 Arten: Dodo, Riesenschildkröte, Riesenskink, Kleiner Flughund und Rotralle, dazu die Makaken als Störenfriede (nicht zu fangen). Dazu kommen **3 Arten**: Riesenlemur, Breitschnabelpapagei und Zwergflusspferd. Außerdem **2 Karten**: Ebenholzwald und Fluss & Mangrove. Damit sind die 5 Kartentypen aus 6b vollständig.

**Warum diese drei:**
- **Ausgewogen:** 3 Vögel (Dodo, Ralle, Papagei), 3 Säugetiere (Flughund, Lemur, Flusspferd), 2 Reptilien (Schildkröte, Skink).
- **Neue Hürden ohne Doppelung:** Bisher gibt es keine Hürde (Dodo), Futter oder Geduld (Schildkröte), Anschleichen und Sonne (Skink), Futter mit Timing (Flughund) und Jagen (Ralle). Neu kommen dazu: Treiben mit Krach (Lemur), Rufe anderer Arten (Papagei) und Hinterhalt durch Stillstehen (Flusspferd).
- **Keine neue Fruchtinteraktion.** Alle drei hängen sich an das vorhandene Krach-System oder an die Rufe.
- **Zurückgestellt:** Erdferkel, Eule, Ibis, Blautaube und Purpurhuhn. Erdferkel und Eule wären reine Nacht-Arten und passen nicht zum Grundsatz aus 6b. Ibis und Taube haben keine Hürde, die es nicht schon gibt.

### Die drei neuen Arten

**Riesenlemur** (Madagaskar, Säugetier; Wald, Fluss). Groß, kuschelig, langsam. Er sitzt am Stamm hoch oben in einem Baum. Am Boden läuft er auf allen vieren, den Ringelschwanz im Bogen hoch (wie ein Katta; zuerst als Sifaka-Tanzsprung gebaut, Andre fand die hochgerissenen Arme komisch).
- **Entschieden (3. Dezember 2026):** Krach holt ihn herunter, die Richtung ist egal. Kein Treiben über mehrere Bäume (Andre: schwer vorzustellen).
- **Oben sicher:** Hoch im Baum ist er nicht zu holen. Normale Schritte stören ihn nicht, man kann unter ihm herumlaufen.
- **Krach holt ihn herunter:** Bei Krach in Hörweite klettert er herunter und läuft zum **nächsten niedrigen Platz**, der vom Krach weg liegt (Baumstumpf, umgestürzter Stamm, junger Baum). Jeder Lemur-Baum hat so einen Platz in Sichtweite (etwa 3–5 Kacheln), damit man sieht, wo er landen wird.
- **Unten wachsam:** Auf dem niedrigen Platz duckt er sich und schaut sich um. Er hört jetzt auch normale Schritte: Wer ohne Leise-Sohlen näher als etwa 90 kommt, schickt ihn zurück auf einen hohen Baum. **Mit Leise-Sohlen** bleibt er sitzen und ist bereit (wie der wachsame Skink). Nach etwa 10 s klettert er von selbst wieder hinauf.
- **Werkzeug:** Leise-Sohlen für das letzte Stück. Einen Weg ohne Werkzeug gibt es nicht (wie beim Flughund).
- **Wie man Krach macht: Krach ist ein Ort, kein Werkzeug.** Ein eigenes Krach-Werkzeug würde nur dem Lemur dienen. Deshalb:
  - **Laub und Zweige:** Rings um die Lemur-Bäume liegen Flecken mit trockenem Laub. Sie knacken wie das Geröll auf dem Vulkan, außer die Leise-Sohlen sind aktiv. Die Sohlen wirken beim Lemur also doppelt: aus zum Herunterholen, an zum Herankommen.
  - **Fremder Krach:** Ralle, Flughund-Zank, Papageien-Alarm und Flusspferd-Platscher holen ihn genauso herunter.
  - **Das Dilemma:** Derselbe Krach scheucht die anderen Tiere in Hörweite auf. Überall sonst gilt „Krach vermeiden“, beim Lemur ist er ausnahmsweise nützlich. Deshalb zählt die Reihenfolge.
- **Sonne:** Bricht die Sonne durch (das Wetter „wechselhaft“ gibt es schon), setzt er sich für ein paar Sekunden mit ausgebreiteten Armen auf eine sonnige Lichtung und ist dann bereit. Er ist nach Lichtungen mit Sonne verrückt. Das ist eine andere Sonnen-Reaktion als beim Skink.
- **In der Schlange:** Er läuft auf allen vieren hinterher.
- **Wo er lebt:** Hauptsächlich im Ebenholzwald und am Fluss. Wie beim hohen Gras gibt es außerdem **kleine Waldstücke auf anderen Karten** (ein paar Ebenholzbäume, ein niedriger Platz, etwas Laub), etwa am Strand oder im Hochgras, mit je einem Lemur. So trifft er auch auf Ralle, Flughunde und Makaken (Grundsatz „möglichst viele Kombinationen“).
- **Aussehen gewählt (3. Dezember 2026):** Variante **C, Katta-Riese** (`stil-tests/lemur.cjs`, Entwürfe `lemur-varianten.png`, gewählt `lemur-varianten-C.png`): grau, weißes Gesicht mit dunklen Augenflecken, große orange Augen, spitze Ohren, geringelter Schwanz, **ohne Mundlinie** (niedlicher). Sitzend etwa so groß wie Ivy. Andre: Das Spiel ist weniger niedlich als der Zoo, aber ein paar knuffige Tiere pro Biom braucht es.
- **Stand Ebenholzwald (3. Dezember 2026):** Kartentyp gebaut (`maps/forest.cjs`, `?map=forest`, Objekte in `stil-tests/forest.cjs`): dichter Wald aus Ebenholzbäumen (3 Formen, fast schwarzer Stamm, dunkle kantige Krone) auf dunklem Waldboden, helle Lichtungen mit Blumen und etwas hohem Gras, ein felsiger Hügel, Palmen an der Küste (Flughunde), Farne, Büsche, verstreut junge Bäume, Baumstümpfe und umgestürzte Stämme. Je Lemur (2 Plätze, `spots.lemur`) ein großer Ebenholzbaum mit zwei niedrigen Plätzen auf verschiedenen Seiten (Sitzhöhe je Art: Stumpf 16, Stamm 15, junger Baum 34) und einem Ring aus **Laub** drumherum (knackt wie Geröll, eigener Look: Blätter und Zweige, `screeLeaves`; Funk „Knack! Trockenes Laub.“). Tiere bisher: 2 Dodos, 2 Schildkröten (eine auf dem Hügel), 1 Flughund-Paar. - **Lemur animiert (3. Dezember 2026):** `stil-tests/lemur.cjs`, im Grafik-Bau als `lemur-*`. Sitzen (48, atmet, schaut sich um, Schwanzspitze zuckt) und Rückansicht; geduckt und wachsam auf dem niedrigen Platz (48, Kopf ruckt hin und her); am Stamm klammern (48, Stamm hinter dem Körper, Ursprung = Stammmitte); Klettern (12, rückwärts abgespielt hinunter); Laufen auf allen vieren im Kreuzgang (12, auch von hinten; ersetzt den Tanzsprung); Sonnenbad mit ausgebreiteten Armen, Augen zu (48); Rufen mit offenem Maul (24); Freude mit zwei Hüpfern (24). Vorschau: `lemur-bewegungen.png`, `lemur-*-gross.gif`. HUD-Bild: sitzend mit hoch aufgestelltem Ringelschwanz (Andre: der Schwanz ist das Erkennungszeichen und darf im Bild nicht fehlen).
- **Lemur im Spiel (3. Dezember 2026, Ebenholzwald):** `updateLemur` in `ClearingScene.js`. Klammert am Stamm seines Baums (oben, nicht zu holen, Schritte stören ihn nicht). Krach in Hörweite (Laub, jeder andere Krach) → klettert hinab und läuft zu dem seiner zwei niedrigen Plätze, der weiter vom Krach weg liegt, hüpft hinauf und sitzt geduckt (bereit). Bewegt man sich ohne aktive Leise-Sohlen näher als etwa 90 heran oder macht weiteren Krach, läuft er mit „!“ zurück und klettert hinauf; nach 10 s unten klettert er von selbst zurück (die Zeit steht während der Aufnahme). Funk: beim ersten Nahekommen („Way up in that ebony tree“), beim ersten Herunterkommen (Krach hat ihn heruntergescheucht, Leise-Sohlen), beim ersten Verscheuchen (Gürtel pulsiert), beim ersten Fang. In der Schlange läuft er hinterher. Rufe in Bernstein (`#D98A2B`).
- **Dabei mitgebaut:** Baumkronen werden durchsichtig, wenn Ivy oder ein Tier in ihrer Nähe dahinter steht (sonst verschwindet man im dichten Wald). Tierliste oben links in zwei Spalten (mit vier Arten verdeckte das Funkfenster die vierte). HUD-Bilder mit genauem Umriss, alle gleich groß (Andre: Größenverhältnisse egal); Flughund hängend.
- **Waldstücke auf anderen Karten (gebaut 2026-12-03):** Strand und Hochgras haben je ein kleines Ebenholz-Wäldchen mit einem Lemur: Lemur-Baum, zwei niedrige Plätze, bis zu 5 weitere Ebenholzbäume und ein Laubring (`grove` in maps/island.cjs, am Ende von populate, damit alle anderen Plätze bleiben). Im Hochgras liegt es auf einer freien Fläche ohne hohes Gras in der Nähe. Laub knackt auf jeder Karte (Bodenart je Kachel: 1 Geröll, 2 Laub). Der Vulkan hat dafür 3 kleine Flecken hohes Gras in den Farnwiesen.
- **Scheu und Platz-Affe (gebaut 2026-12-04):** Wurde er zurückgescheucht, bleibt er nach dem Hinaufklettern 6 s oben, auch bei Krach (`LEM_SHY`, sonst pendelt er nur). An etwa jedem dritten Lemur (Zufall 1/3 je Besuch, nur auf Karten mit Makaken, `?seatmonkey` erzwingt ihn) hockt ein **Makak auf einem der niedrigen Plätze**. Solange er dort sitzt (oder auf dem Rückweg nah ist), kommt der Lemur bei Krach nicht herunter: Er klettert ein Stück hinab, sieht den Affen, „!“, und klettert zurück. Funk beim ersten Mal: „Da sitzt ein Affe auf seinem Platz! … Lock den Affen mit Futter weg oder warte, bis er geht.“ Der Makak sitzt 20–30 s, wird unruhig (Ansage wie beim Palmenwechsel) und zieht zu einem Platz 380–520 weiter weg, nach 35–50 s kommt er wieder (nur, wenn der Lemur oben ist). Eine Frucht bis 230 um seinen Platz lockt ihn sofort weg: Er schnappt sie und frisst sie drüben, erst danach läuft die Wartezeit.
- **Größe (2026-12-03):** 25 % kleiner als zuerst (SIZE 0.9): größer als ein normaler Lemur, aber deutlich kleiner als die Forscherin. Bildzellen nach gemessenen Umrissen aller Bilder, nichts wird abgeschnitten.
- **Werkzeuge:** Futter und Leise-Sohlen gibt es jetzt auf jeder Karte (auch Strand und Hochgras), nicht mehr je Karte festgelegt.
- Noch offen beim Lemur: Sonnenbad (erst mit Wetter im Wald).

**Breitschnabelpapagei** (Mauritius, Vogel; Wald, Fluss, Vulkan). Ein Schwarm aus 3–4 Vögeln in einem Baum. Grau-blau, mit riesigem rotem Schnabel. Laut.
- **Hürde: Rufe nachplappern.** Spielt man unter dem Schwarmbaum mit dem Rekorder einen **gespeicherten Ruf einer anderen Art** ab, flattert einer neugierig auf einen tiefen Ast oder den Boden. Er plappert den Ruf nach (Note in der Farbe der anderen Art) und ist bereit. Wer schon andere Arten aufgenommen hat, holt ihn leichter. Das lohnt eine Reihenfolge-Entscheidung, ohne zu bestrafen.
- **Ohne Werkzeug:** etwa 20 s still unter dem Baum stehen. Dann kommt einer herunter.
- **Fängt man einen**, fliegt der Rest des Schwarms in einen anderen Baum. Man kann ihn dort erneut versuchen.
- **Entschieden (Andre, 4. Dezember 2026):**
  - **Welcher Ruf:** Es gibt keine Auswahl. Der Papagei plappert immer den Ruf, den er **zuletzt gehört hat**. Das ist der Ruf der zuletzt gefangenen Art, weil der Rekorder bei jedem Fang ihren Ruf abspielt. Man steuert ihn also über die Reihenfolge der Fänge. Kein neues Werkzeug: Der Rekorder ist das Fanggerät für alle Arten.
  - **Kreischen ist Krach, Nachplappern nicht.** Der Alarm des wilden Schwarms ist Krach. Das Nachplappern ist ein **Ruf** und scheucht nichts auf; es spricht nur Tiere der nachgeahmten Art an.
  - **Lockvogel in der Schlange:** Sobald man einen Papagei hat, plappert er den letzten Ruf, wenn Ivy etwa 3 s still steht, danach folgt eine feste Pause (Vorschlag 20 s). Es gibt keinen Knopf, E bleibt frei. **Die Anzahl der Papageien spielt keine Rolle:** Es bleibt bei einem Ruf im selben Abstand.
  - **Wilde Tiere der nachgeahmten Art in Hörweite reagieren auf ihren eigenen Ruf:**

    | Art | Reaktion |
    |---|---|
    | Dodo | kommt herbei (nur Charakter, er hat keine Hürde) |
    | Riesenschildkröte | kommt aus dem Panzer und läuft auf den Ruf zu |
    | Riesenskink | kommt aus dem Loch und ist kurz bereit |
    | Kleiner Flughund | wacht auf und ist bereit, ohne Futter |
    | Rotralle | streckt den Kopf aus dem Gras und flieht nicht |
    | Riesenlemur | klettert herunter, ohne Krach |
    | Zwergflusspferd | kommt neugierig aus dem Wasser |

  - **Optische Hinweise (Andre, 4. Dezember 2026):**
    - **Lockruf:** Der Papagei reckt den Kopf und plappert. Über ihm erscheint eine Note in der Farbe der nachgeahmten Art, dazu eine Ringwelle in derselben Farbe, die sich bis zur Hörweite ausbreitet und dort verblasst. So sieht man, welcher Ruf es ist und wie weit er reicht.
    - **Angelockte Tiere:** Jedes Tier, das reagiert, bekommt ein **Fragezeichen** über dem Kopf, solange es angelockt ist (so wie die neugierigen Dodos). Ist es dadurch bereit (Skink, Flughund), kommt danach der normale Bereit-Hinweis.
    - **Wartezeit:** Solange die Pause läuft, ruft der Papagei nicht. Einen eigenen Zähler gibt es nicht, erst wenn sich das im Test als nötig zeigt.
  - **Aussehen gewählt (4. Dezember 2026):** Variante **C, Punk-Haube** (`stil-tests/parrot.cjs`, Entwürfe `parrot-varianten.png`, kurze Hauben E/F in `parrot-varianten-C-E-F.png` verworfen): schiefergrau, helles Gesicht, gelbes Auge, großer roter Hakenschnabel, lange Haube. Andre: die lange Haube, weil sie Teil der Animation ist (aufgestellt beim Plappern und Kreischen). Etwa halb so groß wie Ivy.
  - **Animiert (4. Dezember 2026, noch nicht im Grafik-Bau; keine Vorschau-GIFs, Andre schaut im Spiel):** Sitzen auf dem Ast (48, legt den Kopf schief, Haube zuckt) und Rückansicht, Sitzen am Boden (48), Plappern (24, Haube hoch, Schnabel klappert), Kreischen/Alarm (24, Haube steil, Flügel halb offen), Fliegen (12, auch von hinten), Laufen (12, watschelt, auch von hinten), Freude (24, Hüpfer mit Flattern).
  - **Im Spiel (4. Dezember 2026, Ebenholzwald):** `setupParrots`/`updateParrot`/`updateFlocks`/`updateLure` in `ClearingScene.js`, `parrots: 1` in `src/maps.js`. Ein Schwarm aus 3 Vögeln in einem Ebenholzbaum (gewählt so, dass er etwa 320 von einem Lemurbaum steht: Laub-Krach dort erreicht den Schwarm), dazu 2 Ausweichbäume. 2 sind zu fangen; nach dem zweiten Fang fliegt der dritte davon (HUD 0/2). Unter dem Baum zeigt die Aktionskarte „Ruf vorspielen“ (Rekorder, letzter gehörter Ruf), dann landet einer vor dem Baum, plappert mit der Note der Art und ist bereit (12 s, dann wieder hinauf). Ohne Ruf: 20 s still unter dem Baum. Krach in Hörweite: Kreischen (lila Bögen, Papageienfarbe `#8E5BA6`), Runde um den Baum, Krach mit 320 Reichweite (Ralle flieht jetzt auch davor), höchstens alle 15 s. Gefangen fliegt er über der Schlange; Lockvogel nach 3 s Stillstand, Pause 20 s, Reichweite 300, Note über ihm und zwei Ringwellen in der Farbe der Art, angelockte Tiere mit Fragezeichen (Reaktionen wie in der Tabelle). **Papageien plappern nie Papageien nach** (sonst wäre der Lockvogel direkt nach seinem Fang nutzlos). **Vulkan (4. Dezember 2026):** drei große abgestorbene Bäume (snag ×1,8) auf der Asche, am Ende von populate in `maps/volcano.cjs` gesetzt (`spots.parrot`, erster = Schwarmbaum, 250–400 von einem Skink, nicht am Rand); die Papageien sitzen auf den Astspitzen. Noch offen: am Fluss.
  - **Warum:** Erst eine Art fangen, dann den Papagei, und mit ihm das zweite Tier dieser Art holen. Die Reihenfolge wird zur Planung. Der Preis dafür, ihn früh zu holen: Man muss am Schwarm vorbei, ohne den Alarm auszulösen.
  - **Gestrichen:** „Gefangene Papageien plappern, scheue Tiere bemerken Ivy 20 % früher“ (widerspricht dem Lockvogel). Ebenso die älteren Einträge mit Locktuch und Futterbeutel beim Papagei.

**Zwergflusspferd** (Madagaskar, Säugetier; Fluss, Strand-Lagune). Das große Säugetier des Bioms. Im Wasser sieht man nur Augen, Ohren und Nasenlöcher, dazu Blubberblasen.
- **Look (Andre, 3. Dezember 2026):** Entwurf **C** „knuffig“ (rosagrau, sehr rund, großer Kopf, kurze Beine), `stil-tests/hippo.cjs`, Entwürfe in `hippo-varianten.png`, Größenvergleich `hippo-groesse.png`. Größe ×1; dafür ist die Schildkröte 10 % kleiner geworden (`tortoise.cjs` SIZE 0.9, Spielwerte mitskaliert). Augen: **schweres Lid** als Normalzustand (kurzsichtig), **weit aufgerissen**, wenn es erschrickt.
- **Flusspferd animiert (3. Dezember 2026):** `stil-tests/hippo.cjs`, im Grafik-Bau als `hippo-*`. An Land: Stehen (48, atmet, Ohren zucken, blinzelt langsam), Laufen im Kreuzgang (12, auch von hinten: nur Hinterkopf und Ohren), Rennen mit angelegten Ohren und weiten Augen (12, auch von hinten), Grasen mit dem Maul im Gras (48), Schnuppern mit weiten Nasenlöchern, blinzelt kurz richtig auf (24), Erschrecken mit Hüpfer und aufgerissenen Augen (12), Rufen mit weit offenem Maul (24), Freude mit zwei schweren Hüpfern (24). Im Wasser (nur Ohren, Augen, Nase): Treiben mit Blasen (48), Schwimmen mit Bugwelle (24), Abtauchen mit Platscher (12). Vorschau: `hippo-bewegungen.png`, `hippo-*-gross.gif`.
- **Im Spiel (3. Dezember 2026, Strand-Karte):** `updateHippo` in `ClearingScene.js`. Runde: treibt in der Lagunenmitte (6–11 s), schwimmt zum Ufer, stapft auf gerader Linie zum nächsten Grasfleck (Weide), grast 11 s, stapft zurück, schwimmt zur Mitte. Sieht Bewegung nur bis 88 px; steht Ivy still auf seinem Weg (bis 26 px seitlich), stupst es sie an und schnuppert 8 s (bereit, Funkspruch beim ersten Mal); danach geht es 5 s lang an ihr vorbei. Bewegt sie sich nah, erschrickt es, rennt ins Wasser, platscht (Krach) und ist 10 s unter Wasser. Schneise: platte Kacheln 20 s (Gras flach und etwas breiter, richtet sich langsam auf), auch in der Schlange; Trampeln alle 3 s nur auf der eigenen Runde. Ralle: nur Trampeln und Platschen scheuchen sie (Ivys Schritte weiterhin nicht); trifft sie im Sprint eine platte Kachel, bleibt sie 7 s verwirrt stehen (bereit). Dodos in Sichtweite laufen ihm im Gänsemarsch nach; bleibt es stehen oder taucht ab, wundern sie sich (Fragezeichen). Getestet mit Bildern: Runde, Schneise, Anstupsen und Fang, Schlange, Erschrecken und Abtauchen, verwirrte Ralle.
- **Größenvarianten später:** Seltene Varianten können größer oder kleiner sein. Dafür besser ein Größenfaktor je Tier im Spiel (Bild skalieren und alle Spielwerte wie Kopf, Ring, Note, Berührung mitrechnen) statt eigener Bilder je Größe. Die Spielwerte je Art (SPECIES) sind jetzt noch feste Zahlen für die Grundgröße.
- **Gewohnheitstier:** Es geht immer dieselbe Runde: aus dem Wasser zur Weide, grasen, zurück ins Wasser. **Keine Suhle** (Andre, 3. Dezember 2026: der Gang durchs hohe Gras trägt das Tier, die Suhle bringt nichts dazu).
- **Schneise:** Wo es durchs hohe Gras (und Schilf) stapft, drückt es das Gras platt; die Schneise richtet sich nach etwa 20 s wieder auf. So sieht man seinen Weg, und der Hinterhalt im Gras ist lesbar. Auch **in der Schlange** zieht es eine Schneise hinter Ivy her.
- **Trampeln ist Krach (Andre, 3. Dezember 2026):** Auf seiner eigenen Runde knackt und raschelt es beim Schneiseziehen regelmäßig (etwa alle 3 s im hohen Gras). Darauf reagieren die anderen Tiere wie auf jeden Krach (Schildkröte in den Panzer, Skink ins Loch, Lemur kommt herunter, Flughunde ziehen um, Ralle flitzt los). **In der Schlange** hinter Ivy trampelt es **leise**.
- **Ralle und Schneise (Andre, 3. Dezember 2026):** Kommt eine flüchtende Ralle an eine frische Schneise, bleibt sie verwirrt am Rand stehen (Fragezeichen, etwa 5 s) und ist **bereit**. Danach dreht sie um und versteckt sich wieder. Das gibt zwei Wege:
  - *Von selbst:* Das wilde Flusspferd trampelt durch den Fleck, der Krach scheucht die Ralle auf, sie rennt in die Schneise und bleibt stehen. Man muss nur nah genug sein.
  - *Mit Absicht:* Hat man das Flusspferd schon in der Schlange, führt man es leise durchs Gras und schneidet der Ralle den Fluchtweg ab. Ein Grund, das Flusspferd zuerst zu holen.
- **Hürde: Hinterhalt.** Es ist kurzsichtig und sieht **nur Bewegung**, und das nur nah (etwa 70). Man stellt sich auf seinen Weg und bleibt stehen. Es stapft heran, stupst Ivy an, schnuppert (Fragezeichen) und ist bereit. Bewegt man sich, wenn es nah ist, erschrickt es: es rennt zurück, platscht ins Wasser (Krach) und bleibt 10 s unter Wasser. Weiter weg darf man sich zurechtstellen.
- **Kein Futter** (sonst wäre der Hinterhalt überflüssig).
- **In der Schlange:** langsam, braucht viele Laderaum-Plätze.
- **Gestrichen (Andre, 3. Dezember 2026):** Suhle mit Leise-Sohlen; Stau mit der Schildkröte auf dem Pfad (zu unwahrscheinlich, zu wenig Wert). Ersetzt: Statt „platte Flecken sind kein Versteck“ (die Ralle nähme einfach den nächsten Fleck) bleibt die Ralle an der Schneise verwirrt stehen.
- **Erste Umsetzung:** eine Lagune auf der Strand-Karte (Wasserfläche wie der Lavasee), Weidefleck mit hohem Gras dazwischen. Die Flusskarte kommt danach und nutzt dieselben Teile.

**Neugierige Dodos (Andre, 3. Dezember 2026: gibt ihnen viel Charakter, gern mehr davon).** Allgemeine Regel statt Sonderfälle: Passiert in Sichtweite etwas (ein anderes Tier bewegt sich auffällig oder macht Krach), watscheln wilde Dodos hin, bleiben auf Abstand stehen, wundern sich (Fragezeichen) und bleiben dort. Gebaut für die rennende Ralle. Weitere Anlässe:
- Flusspferd an Land: sie laufen ihm im Gänsemarsch hinterher, wie Entenküken (durch seine Schneise).
- Flusspferd platscht ab: sie stellen sich ans Ufer und schauen auf die Blasen.
- Lemur kommt herunter und sitzt auf dem niedrigen Platz: sie stellen sich davor und schauen ihn an.
- Flughund-Zank: sie stehen unter der Palme und schauen hoch.
- Makak klettert mit einer Frucht herunter: sie laufen hinterher (Futterneid).
- Skink auf dem Sonnenfelsen: ein Dodo pickt daneben im Boden herum (der Skink stört sich nicht).
Wirkung: meist nur Charakter; nebenbei landen Dodos woanders, manchmal näher bei Ivy, manchmal weiter weg.

### Die zwei neuen Karten

**Ebenholzwald** (Mauritius): dichte dunkle Bäume, Schatten (kühleres Licht), sonnige Lichtungen, junge Bäume, Baumstümpfe und umgestürzte Stämme (die niedrigen Plätze des Lemurs), trockenes Laub und Zweige (knackt wie Geröll), wenig hohes Gras. Wetter: Nebel, Regen, Nacht, wechselhaft (die Sonne fällt auf die Lichtungen).
**Fluss & Mangrove** (Mauritius, Madagaskar): Ein Fluss läuft vom Plateau zum Meer. Dazu Furten (flache Stellen zum Durchwaten), am Ufer **Schilf** (eine Abart des hohen Grases, Versteck für die Ralle), Mangroven an der Mündung, Schlammsuhlen und Trampelpfade. Das Kanu kommt erst später. Wetter: Regen, Nebel, Nacht.
**Stand Fluss (4. Dezember 2026):** Karte gebaut (`maps/river.cjs`, `?map=river`). Der Fluss entspringt am Fuß eines Plateaus und läuft in Schlingen quer über die Insel zum Meer (im Baukasten `maps/island.cjs` als `cfg.river`: Wasserkacheln wie die Lagune, eigener Zufall). Er teilt die Insel: hinüber kommt man über zwei natürliche Brücken (Andre, 4. Dezember 2026: statt Furten) – zwei umgestürzte Stämme nebeneinander und flache Felsplatten – oder oben um die Quelle herum. Unter den Brücken sieht man das Wasser fließen. Nach gut einem Drittel ein breites Becken, dort wohnt das Zwergflusspferd; ein Trampelpfad führt zu seiner Schilfweide. Schilf ist das hohe Gras dieser Karte (höher, blaugrün, mit Rohrkolben; `stil-tests/tallgrass.cjs` Farbe `reed`), in den größten Flecken sitzen die Rallen. Am Ufer ein feuchter, dunklerer Saum, zwei Schlammsuhlen, ein Saum aus Ebenholzbäumen (Papageien), ein Waldstück mit Lemur, Mangroven an der Mündung (`stil-tests/river.cjs`). Tiere: 2 Dodos, 1 Zwergflusspferd, 2 Rallen, 1 Lemur, Papageien, 1 Flughund-Paar, Makaken (Palme bei den Dodos). Wetter: Sonne (Voreinstellung zum Testen), Regen, Nebel.
**Strömung (4. Dezember 2026):** helle Streifen (und ein paar dunkle) ziehen flussabwärts; das Muster hängt am Weg ab der Quelle, so laufen sie von Kachel zu Kachel weiter. Schmale Stellen fließen schneller, das Becken langsam (`FLOW_SPEED`, Daten `flow` je Flusskachel aus `maps/island.cjs`).
**Quelle (4. Dezember 2026):** Der Fluss entspringt einem Felsspalt am Fuß der Plateauwand (immer an einer sichtbaren Wand, nicht an einer Rampe), mit Brocken davor und sprudelndem Schaum; an der Quelle ist er schmal. Die Stämme der Brücke zeigen nur vorn eine helle Schnittfläche.
Nacht: gebaut (siehe „Stand Nacht“ unten). Das Kanu kommt später (hat noch keine Funktion).

### Wer lebt wo (Zielbild)

| Art | Strand | Wald | Vulkan | Hochgras | Fluss |
|---|---|---|---|---|---|
| Dodo | ✓ | ✓ | | ✓ | ✓ |
| Riesenschildkröte | ✓ | ✓ | ✓ | ✓ | |
| Kleiner Flughund | ✓ | ✓ | ✓ | ✓ | ✓ |
| Riesenskink | | | ✓ | ✓ (warme Kalkfelsen) | |
| Rotralle | (kleine Grasflecken) | | | ✓ | ✓ (Schilf) |
| Riesenlemur | (kleines Waldstück) | ✓ | | (kleines Waldstück) | ✓ |
| Breitschnabelpapagei | | ✓ | ✓ | | ✓ |
| Zwergflusspferd | ✓ (Lagune) | | | | ✓ |
| Makaken (Störenfriede) | ✓ | ✓ | | | ✓ |

**Verteilung (Andre, 3. Dezember 2026):** Später gibt es keine feste Tierzahl je Karte. Die Karten sind nur Träger; welche Arten und wie viele, würfelt der Durchlauf aus wie die Expeditionen im Zoo-Spiel (Vorbild `docs/plan-eis-expedition.md` im Zoo-Repo: Regeln je Art mit `needs` = Kartenmerkmal, Tageszeit/Wetter, Anzahl; jede Karte würfelt ihr Wetter, eine Anker-Art kann es festlegen; im Camp Wahl aus Karten). **Zum Testen jetzt:** jede Art auf jeder gebauten Karte, auf der sie wohnen kann (Stand 3. Dezember 2026, Fluss fehlt noch):
- Strand: 3 Dodos, 2 Schildkröten, 2 Flughund-Paare, Makaken, 1 Lemur (Waldstück), 2 Rallen (in den kleinen Grasflecken).
- Wald: 2 Dodos, 2 Schildkröten, 1 Flughund-Paar, 2 Lemuren, Makaken (eine Palme am Rand der Lichtung mit der Schildkröte).
- Vulkan: 2 Schildkröten, 3 Skinke, 1 Flughund-Paar.
- Hochgras: 2 Dodos, 2 Schildkröten, 1 Flughund-Paar, 2 Rallen, 1 Lemur (Waldstück), 2 Skinke am Fuß der Kalkplateaus (Spalte und Sonnenplatte aus hellem Kalk; ohne Wetter liegt er immer draußen, „warm auch ohne Sonne“ kommt mit dem Wetter-Durchgang).
- Offen: Die Begrüßungen von Prof. Noah zählen noch feste Arten auf; mit der Würfel-Verteilung müssen sie allgemein werden oder aus der Tierliste entstehen.

Pro Lichtung werden 2 Arten mit zusammen 4–6 Tieren (siehe 4.1). Der Flughund ist der Generalist. Jede Karte hat mindestens zwei Arten, die man auch woanders trifft.

### Wechselwirkungen zwischen den Arten

Alles läuft über **fünf gemeinsame Signale**, nicht über Sonderregeln je Paar. Jede neue Art braucht nur festzulegen, was sie **sendet** und worauf sie **reagiert**.

| Signal | Wer sendet | Wer reagiert und wie |
|---|---|---|
| **Krach** | Ralle (Sprint), Flughunde (Zank), Papageien (Alarm), Flusspferd (Platscher), Ivy (Geröll, Laub) | Schildkröte: in den Panzer. Skink: ins Loch. Flughunde: ziehen um (gebaut). Lemur: läuft zum Platz weg vom Krach. Papageien: Alarm (siehe unten). Ralle: flitzt los, wenn sie nicht hechelt. Dodos: haben keine Angst, schauen nur hin. |
| **Neugier** | Ralle (Sprint), Flusspferd (Pfad) | Dodos watscheln der Ralle hinterher und wundern sich (gebaut). Hinter dem Flusspferd laufen sie im Gänsemarsch, wie Entenküken. |
| **Futter** | Ivy | Schildkröte, Flughunde, Dodos klauen, Makaken klauen (alles gebaut). **Keine neue Art kommt dazu.** |
| **Platz** | Flusspferd, Schildkröte, Lemur, folgende Tiere | Das Flusspferd drückt eine Schneise durchs hohe Gras und Schilf (auch in der Schlange, dort leise), sie richtet sich nach 20 s wieder auf. Eine flüchtende Ralle bleibt an einer frischen Schneise verwirrt stehen und ist bereit. Klettert der Lemur in eine Flughund-Palme, ziehen die Flughunde um. Folgende Tiere versperren Fluchtwege der Ralle (gebaut). |
| **Rufe** | Rekorder, Papagei | Ein wilder Papagei kommt herunter, wenn der Rekorder unter seinem Baum einen fremden Ruf abspielt (Hürde). Ein gefangener Papagei plappert den zuletzt gehörten Ruf, und wilde Tiere dieser Art reagieren darauf (Lockvogel-Tabelle beim Breitschnabelpapagei). Rufe sind kein Krach. |

**Kettenreaktion Papageien-Alarm:** Krach in ihrer Hörweite → der Schwarm kreischt und fliegt eine Runde → alle scheuen Tiere in großem Umkreis (~320) werden wachsam: Skink flieht, Schildkröte zieht sich zurück, Lemur und Ralle wechseln den Platz. Ein Verstärker, der die Reihenfolge wichtig macht. Holt man die Papageien zuerst, gibt es keinen Alarm mehr. Holt man sie zuletzt, muss man um sie herumschleichen.
**Schlange (geändert am 4. Dezember 2026):** Ein gefangener Papagei ist ein Lockvogel. Steht Ivy still, plappert er den zuletzt gehörten Ruf, und wilde Tiere dieser Art reagieren darauf (Tabelle beim Breitschnabelpapagei). Das ist kein Krach.
**Schutz gegen Endlosschleifen:** Ein Tier reagiert auf seinen eigenen Krach nicht, und jede Reaktion hat eine kurze Sperrzeit (z. B. Papageien-Alarm höchstens alle 15 s).

**Wechselwirkungen mit den Karten:** Geröll (Vulkan) und Laub (Wald) knacken. Hohes Gras und Schilf verstecken die Ralle und Ivy. Dampfspalten (Vulkan) und Kalkfelsen (Hochgras) sind warm, dort liegt der Skink auch ohne Sonne. Lichtungen im Wald fangen Sonne für den Lemur. Wasser verschluckt das Flusspferd. Plateaus erreicht man nur über Rampen.

### Tageszeit und Wetter

Pro Lichtung werden Tageszeit und Wetter ausgewürfelt (meist Tag, etwa jede vierte Lichtung Nacht), das Schild vor der Wahl zeigt beides. **Keine Art fehlt deswegen.** Es ändern sich nur Radien, Zeiten, Häufigkeit und kleine Verhaltensweisen.

**Für alle gleich:**

| | Wirkung auf alle | Aussehen |
|---|---|---|
| **Tag (Sonne / wechselhaft)** | Normalzustand (wechselhaft wie auf dem Vulkan gebaut) | wie jetzt |
| **Nacht** | Tiere bemerken Ivy später (Fluchtradien ×0,8). Rufe und Noten leuchten. Ivy sieht selbst nur nah: Tiere außerhalb des Lichtkreises nur als dunkle Umrisse. | dunkelblau, Lichtkreis um Ivys Antenne (wie in der Endling-Nacht, keine Laterne), Glühwürmchen |
| **Regen** | Krach reicht nur halb so weit (Regen übertönt ihn). Pfützen entstehen. | Regenschleier, dunkler Boden, Tropfenringe auf dem Wasser |
| **Nebel** | Tiere sehen Ivy spät (Fluchtradien ×0,7), hören aber normal (Leise-Sohlen bleiben wichtig). **Ivy sieht selbst wenig:** um sie herum klar, weiter weg dichter Nebel, Tiere dort nur als graue Umrisse oder gar nicht; Rufe und Geräusche helfen beim Suchen. | Nebelbänke, die langsam ziehen |

**Grundregel (Andre, 4. Dezember 2026): Regen = Tiere hören schlechter, Nebel = Tiere sehen schlechter.** Was übers Hören läuft (Krach, Schritte, Alarm), ändert sich im Nebel nicht; was übers Sehen läuft (Fluchtradien, Futter sehen), ändert sich im Regen nicht. Nicht jede Art muss sich bei jedem Wetter ändern.

**Je Art:**

| Art | Nacht | Regen | Nebel | Sonne / Wolken |
|---|---|---|---|---|
| Dodo | Schläft in Grüppchen unter Büschen. Ein schlafender Dodo wacht beim Anlaufen gähnend auf (1 s) und ist dann wie immer. Läuft der Ralle nicht hinterher. | Stellt sich zu anderen unter Palmen. Grüppchen sind leicht zu finden. | Wandert weiter umher und ruft ab und zu (Note verrät ihn). | – |
| Riesenschildkröte | Schläft im Panzer. Wacht nur auf, wenn Futter in ihrer Nähe liegt (kürzere Riechweite), der Geduldsweg dauert länger. | Kommt heraus und wandert zu Pfützen (nur Bewegung, Grasen im Regen ist **nicht** bereit). Zieht sich erst später zurück (kleinerer Radius, wie mit Leise-Sohlen), der Geduldsweg dauert etwa 8 s statt 15 s. | Zieht sich später zurück (sieht spät). | Döst bei Sonne im Schatten (wie jetzt). |
| Riesenskink | Sitzt an warmen Plätzen (Dampfspalte, Kalkfels) und döst gleich, ohne wachsame Phase. Er ist aber schwer zu sehen: erst, wenn Ivy nah genug ist, dass er im Lichtkreis ihrer Antenne liegt. | Statt der Sonne kündigt der Kopf an: Er schaut erst aus dem Loch, dann kommt er auf den Fels (auch an warmen Plätzen). Er döst nur kurz (etwa 8 s), kriecht zurück, und es dauert eine Weile bis zum nächsten Mal. Man muss also in der Nähe warten. (Regen gibt es nur im Hochgras, auf dem Vulkan nicht.) | **Liegt draußen, döst aber nicht** (zu kühl), bleibt die ganze Zeit wachsam. Ohne Sohlen flitzt er erst später ins Loch (×0,7), **mit Leise-Sohlen** ist er wachsam fangbar. Man sieht ihn auf dem Fels erst aus der Nähe. | gebaut |
| Kleiner Flughund | **Aktiv:** ein Paar mehr. Die Paare fliegen zwischen den Palmen umher und hängen nur kurz. Futter lockt beide sofort, ohne Weckzeit; man braucht zwei Früchte an verschiedenen Stellen, sonst gibt es Zank. Zieht bei Krach nicht um, er fliegt ohnehin. | Wickelt sich eng in die Flügel. Wacht nur von Futter auf, das nah liegt (kleinere Riechweite). Zieht bei Krach nicht um. | – (riecht Futter, der Geruch ändert sich im Nebel nicht) | – |
| Rotralle | Sitzt länger still (flieht erst bei 70) und ruft ab und zu aus dem Gras (Note zeigt, in welchem Fleck sie sitzt). | **Kurze Sprints (Andre, 4. Dezember 2026):** Sie läuft nicht gern im Regen. Weiterhin 2 Fluchten bis außer Puste, aber jede ist kürzer: nur 1 Teilstrecke statt 1–2, etwa 110–180 weit statt 110–300 (sie bleibt in benachbarten Flecken). Ihr Sprint scheucht weniger weit, weil Krach im Regen nur halb so weit reicht. | **Schwer zu finden (Andre, 4. Dezember 2026):** Man sieht sie schlechter (das Gras wackelt seltener, Schnabel und Schwanz schauen kaum heraus), und sie flieht erst, wenn man relativ nah ist (Radius kleiner als 92). Man muss mehr suchen. | – |
| Riesenlemur | Schläft hoch im Baum. Krach weckt ihn erst beim zweiten Mal. Unten ist er müde und bleibt länger sitzen (15 s statt 10 s). | Krach muss näher sein (Regen übertönt). Unten sitzt er kürzer, er will zurück ins Trockene (6 s statt 10 s). | Sieht Ivy von oben erst spät. Unten hört er Schritte wie sonst, die Sohlen braucht man weiter. | Bei Sonnenmoment: sonnt sich auf einer Lichtung, ist bereit. |
| Breitschnabelpapagei | Schläft. Es gibt keinen Alarm, dafür kommen sie auch nicht zum Nachplappern herunter, nur über den Geduldsweg. | Sitzt still und nass: kein Alarm, plappert aber gern (kommt schneller herunter). | Alarm wie sonst (Hören). Sie sehen Ivy schlecht: **zum Nachplappern muss man näher an den Baum** (Vorspiel-Abstand kleiner). | – |
| Zwergflusspferd | **Aktiv:** geht seinen Pfad öfter und weiter (Weide ist weiter weg), ist länger an Land. | Hürde bleibt der Hinterhalt (an Land nicht einfach so fangbar). Grast länger (etwa 25 s statt 11 s) und treibt kürzer im Wasser, man hat also mehr Gelegenheiten. Erschreckt flieht es weiterhin ins Wasser, taucht aber nur etwa 5 s statt 10 s ab. Pfützen auf dem Pfad sind nur Optik (später vielleicht: Platschen durch Pfützen ist Krach). | Sieht Bewegung noch später (50). | Bei Sonne bleibt es länger in der Suhle oder im Wasser. |
| Makaken | Schlafen zusammengekuschelt in einer Palme und klauen nichts. Die Nacht ist gut, um zu füttern. | Hocken unter Palmwedeln, klauen nur ganz nah (kleinerer Radius). | Sehen Futter spät (kleinerer Radius). | – |

**Offen (Nebel):** Ralle und Flusspferd leben am Strand und im Hochgras, dort gibt es keinen Nebel. Ihre Nebel-Einträge gelten erst mit der Flusskarte, oder das Hochgras bekommt auch Nebel.
**Wetter je Karte:** Strand: Sonne, Regen, Nacht. Wald: wechselhaft, Nebel, Regen, Nacht. Vulkan: wechselhaft, Nebel, Nacht. Hochgras: Sonne, wechselhaft, Regen, Nacht. Fluss: Regen, Nebel, Nacht.
**Werkzeuge bleiben bei 2:** Futterbeutel und Leise-Sohlen. **Spurenscanner und Laterne sind gestrichen** (Andre); nachts leuchtet nur der Lichtkreis um Ivys Antenne. Locktuch und Traumlicht sind nur noch Ideen (5.4).
**Wind** kommt später (Duft und Wittern), damit der erste Rundgang überschaubar bleibt.

**Stand Regen (4. Dezember 2026):** `src/weather.js` (Wetter je Karte `WEATHERS`, zum Testen `?weather=rain`, im Screenshot-Werkzeug `--weather rain`; noch kein Auswürfeln, das kommt mit den Durchläufen). Aussehen: kühler, dunkler Schleier, schräg fallende Tropfen (Wind von links), Spritzer an Land, Ringe auf dem Meer und in Pfützen; Pfützen an festen Plätzen auf ebenem Boden (nicht im hohen Gras), sie wachsen in etwa 28 s. Krach reicht nur halb so weit (`makeNoise`). Funk beim Start: „Regen! …“. Gebaut je Art (Werte als `*_RAIN_*` in `ClearingScene.js`): Schildkröte (Rückzug ×0,7, Geduld 8 s, stapft alle 18–30 s zu einer Pfütze), Skink (nach 9–16 s Pause schaut der Kopf 2 s aus dem Loch, dann wie sonst heraus, döst nur 8 s), Ralle (eine Teilstrecke bis 180), Flusspferd (grast 25 s, treibt 3–5 s, taucht erschreckt 5 s ab), Lemur (sitzt unten 6 s), Flughund (riecht Futter nur bis 110, zieht bei Krach nicht um), Makaken (klauen nur bis 120), Dodos (stellen sich zu zweit oder dritt unter eine Palme oder einen großen Baum in bis zu 420 Entfernung, nur auf freier gerader Linie; nach Gänsemarsch oder Neugier gehen sie zurück), Flughund (eigenes Bild `flyingfox-sleepRain`: schmaler gewickelt, ein Flügel als Kapuze über Hinterkopf und Ohren, Tropfen auf den Flügeln, einer fällt von der Flügelspitze), Papagei (Krach löst keinen Alarm aus, einer kommt schon nach 10 s Stillstehen herunter statt nach 20 s). **Ton** kommt später für das ganze Spiel.

**Stand Nebel (4. Dezember 2026):** `Fog` in `src/weather.js`, auf Wald und Vulkan (`?weather=fog`). Aussehen: um Ivy ein klares, flaches Oval (etwa 95 weit klar, ab 245 dicht, Deckkraft 0,88), dahinter heller grauer Nebel, Tiere dort nur als Umrisse; weiche Nebelbänke ziehen langsam nach rechts; keine Möwen, keine Wolkenschatten. Hinweise (Noten, „!“, Ringe) liegen über dem Nebel. Funk beim Start: „Nebel, Ivy! …“. Gebaut je Art (×0,7 = `FOG_SEE`): Schildkröte scheut später, Skink kommt heraus, döst nicht und flieht später (mit Leise-Sohlen fangbar), Ralle flieht später und raschelt seltener (5–9 s), Flusspferd sieht Bewegung erst ab 50, Papagei: Vorspielen nur bis 70 vom Baum, Makaken sehen Futter später, Dodos wandern weiter und rufen alle 6–11 s (Note über dem Nebel). Lemur: nichts zu ändern (sein Sehen zählt nur für den ersten Funkspruch), Flughund: keine Nebelwirkung.

**Stand Nacht (9. Dezember 2026:** Die Nacht ist ein eigenes Wetter (`night` in `WEATHERS`, auf allen fünf Karten, `?weather=night`). Im Durchlauf ist etwa jede vierte Karte eine Nacht (`NIGHT_CHANCE`), nie die erste Lichtung; die Karte zeigt einen Mond, das Loch an der Reling ist dunkelblau. Aussehen (`Night` in `src/weather.js`): dunkelblaue Schicht (Deckkraft 0,72), weicher Lichtkreis um Ivys Antenne (150), wilde Tiere außerhalb nur als dunkle Umrisse, Glühwürmchen; Noten, Rufe, „!“ und Blasen liegen darüber und leuchten; keine Möwen, Vogelgezwitscher leiser. Funk beim Start: „Nacht, Ivy! …“. Für alle: Fluchtradien ×0,8 (`NIGHT_SEE`). Schlafende Tiere zeigen ein stillstehendes Bild und kleine „z“ (noch keine eigenen Schlafbilder). Gebaut je Art (Werte `*_NIGHT_*` in `ClearingScene.js`):
- Dodo: schläft in Grüppchen unter Palmen und Bäumen, ruft nicht, frisst nicht; läuft Ivy heran (95), wacht er gähnend auf, dann wie immer. Läuft weder der Ralle noch dem Flusspferd hinterher, solange er schläft (der Ralle nachts gar nicht).
- Schildkröte: schläft im Panzer; nur Futter in ihrer Nähe weckt sie (Riechweite ×0,55), oder 25 s still bei ihr stehen (dann grast sie).
- Skink: kommt nach kurzer Pause heraus und döst gleich, ohne wachsame Phase; man sieht ihn nur im Lichtkreis.
- Flughund: wach (Bild „schnuppern“), ein Paar mehr (steht im Durchlauf schon auf der Karte), das Paar zieht alle 14–24 s in eine andere Palme; Futter lockt ohne Weckzeit, der zweite neidet sofort, eine zweite Frucht an anderer Stelle holt er sich selbst. Zieht bei Krach nicht um.
- Ralle: flieht erst bei 70, ruft alle 7–13 s aus dem Gras (Note über der Nacht).
- Lemur: schläft oben, erst der zweite Krach holt ihn herunter; unten sitzt er 15 s.
- Papageien: schlafen im Baum, kein Alarm, kein Vorspielen, nur der Geduldsweg (Erklärung dann ohne Vorspielen).
- Flusspferd: sieht Bewegung erst ab ×0,8, treibt nur 2–4 s, grast 20 s (öfter und länger an Land; die Weide liegt noch nicht weiter weg).
- Makaken: schlafen in ihren Palmen und klauen nichts; Platz-Makaken gibt es nachts nicht.
- Crew-Bonus Wetterfest gilt nur bei Regen oder Nebel, nicht nachts.

### Reihenfolge (Vorschlag)
1. **Ebenholzwald + Riesenlemur:** baut nur auf dem Krach-System auf und braucht kein neues Gelände außer Laub und niedrigen Plätzen.
2. **Breitschnabelpapagei** (Wald, Vulkan): Alarm und Nachplappern, macht das Krach-System zur Kettenreaktion.
3. **Fluss & Mangrove + Zwergflusspferd:** Der Fluss im Baukasten, Schilf und Trampelpfade sind der größte Umbau.
4. **Tageszeit und Wetter für alle:** Nacht (Lichtkreis um die Antenne), Regen, Nebel und die Tabelle oben. Das geht erst zuletzt, wenn alle acht Verhaltensweisen stehen.
6. **Testrunde:** Durchläufe mit ausgewürfelten Lichtungen. Wo ist es zu viel, wo zu wenig?

## 6d. Biom 2: Eiszeit (Plan vom 9. Dezember 2026, Andre)

Ersetzt die alte Eiszeit-Liste in 6. Farben: Weiß, Eisblau, Steppengelb, flaches graues Licht (6a). Noch nichts gebaut.

### 6d.1 Werkzeuge: Es bleibt bei zweien (entschieden)
- **Nur Futterbeutel und Leise-Sohlen.** Sie tragen schon die Inseln und reichen auch für die Eiszeit. Locktuch, Traumlicht/Laterne und Spurenscanner kommen vorerst nicht (in 5.4 nur noch Ideen); ob die Laterne in Australien kommt (Nacht, Schlafende), entscheiden wir dort.
- **Das Neue der Eiszeit ist das Gelände, nicht ein Werkzeug:** Spuren im Schnee zeigen von selbst, wohin ein Tier gelaufen ist (kein Scanner nötig), Eisschollen lassen sich schieben, Harsch knirscht.
- **Begleiter sind nie der Schlüssel:** Der Begleiter ist für den ganzen Durchlauf fest (4.9). Eine Art darf deshalb höchstens auf *beide* Begleiter gleich reagieren, und es braucht immer einen Weg ohne Begleiter.
- **Futter im Beutel passt zur Karte** (5.4): Gras (Steppe, Tal), Beeren (Wald), Gras (Gletscherrand, Vorschlag: der Hase braucht Gras), Fisch (Küste).

### 6d.2 Die acht Arten
Mammut ist Pflicht (zu ikonisch, Andre). Der Steppenbison ist gestrichen, weil er dasselbe täte wie das Mammut (Herde, Futterspur, Steppe). Viele Hürden sind aus dem Zoo übernommen (Quelle steht dabei), aber keine ist eine Kopie: Die Rentiere funktionieren nur, weil sie schneller sind als man selbst; das langsame Mammut bekommt deshalb nicht ihren Pfad (Andre). „Mit jedem Mal mutiger“ (Okapi) hat schon die Rotralle.

**Ausgewogenheit** (Andre, 10. Dezember 2026): Die Eiszeit hatte 7 Säugetiere, 1 Vogel und kein Reptil. Der **Riesenbiber ist gestrichen**, dafür kommt der **Teratorn** (riesiger Geier der Eiszeit, über 3 m Spannweite). Jetzt sind es 6 Säugetiere und 2 Vögel (Teratorn, Riesenalk). Reptilien passen in die Kälte nicht; die gleicht später Australien aus (Vorschlag: Megalania, Quinkana, Meiolania). Hürde des Teratorns noch offen (Idee: kreist über der Karte und landet nur, wo Futter liegt).

**Weniger Riesen** (Andre, 11. Dezember 2026): Mit Mammut, Wollnashorn, Riesenhirsch und Teratorn gibt es genug große Tiere, ein Höhlenbär wäre das vierte große Säugetier; das Höhlenlöwen-Junge ist zu nah an der Säbelzahnkatze. **Beide gestrichen**, dafür zwei kleine: **Riesenpfeifhase** (Ochotona whartoni) und **Labradorente** (ausgestorben erst um 1878, „Spaß vor Genauigkeit“). Jetzt 5 Säugetiere und 3 Vögel (Alk, Teratorn, Ente).

**Riesenpfeifhase: Fang „Heuhaufen“** (entschieden 11. Dezember 2026, Andre):
- Wohnt in einem Bau im Geröll, trägt Halme von der Wiese hinein und bleibt dann kurz drin.
- **Die Pause ist das Fenster:** Während er im Bau ist, legt Ivy schnell Gras (Futterbeutel) neben den Bau und geht wieder ein Stück zurück.
- Kommt er heraus und Ivy steht noch zu nah, **pfeift** er (Alarm, Ring). Sieht er das Gras, schleppt er es hinein.
- **2 Portionen**, dann ist der Haufen voll: Er sitzt zufrieden obendrauf = bereit.
- **Pfeifer:** Sein Pfiff ist ein Warnruf und alarmiert andere Tiere in der Nähe (eine neue Alarmanlage, wie die Papageien auf den Inseln).
- Karten: Gletscherrand (Moräne), Steppe.
- **Aussehen B** (Andre, 11. Dezember 2026, stil-tests/pika.cjs, Entwürfe hase-varianten.cjs): kugelrund, warmes Sandbraun, großer Kopf, große Augen und Ohren mit rosa Innenseite, etwa so groß wie ein Kaninchen (etwas größer als die Ente). **Varianten:** selten S3 Scheckhase (helle Flecken), S5 Steppenhase (blasses Sand, dunkle Ohrränder); episch E4 Polarlicht-Hase (Petrol, violette Ohren), E5 Schneeflocke (weiß, graue Tupfen). **Bewegungen** (Andre: passen; hase-bewegungen.png / hase-animation.html): idle, walk (hoppeln), carry (mit Heu), eat, enter (in den Bau), emerge (heraus), whistle (Warnpfiff), alert, joy, call, sleep.
- **Im Spiel** (gebaut 11. Dezember 2026, src/pika.js, ?map=steppe mit 2 Hasen; im Durchlauf Steppe bis 2): 3 Baue je Steppenkarte (spots.pika, kleines Geröllfeld aus Steinchen, Loch zeichnet das Spiel), Hasen möglichst weit weg von der Herde. Im Bau 5–8 s, dann heraus, schaut sich 1,1 s um; liegt Gras näher als 85 am Bau, holt er es und trägt es hinein, sonst knabbert er 55–100 vom Bau und trägt Halme heim. Steht Ivy beim Herauskommen näher als 120, oder bewegt sie sich, während er draußen ist, näher als 150 (Leise-Sohlen ×0,7): Warnpfiff (Krach 320 für alle Tiere), zurück in den Bau, Ring 6 s (Ruhepuls wirkt). Pfiff wegen Ivy = erschreckt: sanfter Fang weg, rotes „!“ (Andre, 11. Dezember 2026). 2 Portionen: Heuhaufen neben dem Bau voll, er sitzt obendrauf = bereit (bleibt, bis Ivy ihn holt). Mammuts können das Gras wegfressen. Werkzeug: Futter. Ton: eigener Pfiff (Rabbit Whistle.mp3, pika_1–3). Zum Testen ohne große Tiere: ?map=steppe&only=pika.
  - **Entschieden** (Andre, 11. Dezember 2026): Zuhause drinnen neben der Alk-Halle; Arten-Bonus **Wintervorrat** gebaut: beim Ankommen auf jeder zweiten Lichtung +1, selten auf jeder +1, episch auf jeder +2 (nicht auf der Endling-Lichtung; ?hay=1-3).
  - **Zuhause gebaut** (11. Dezember 2026): ebenerdig rechts in der Alk-Halle neben dem Becken (Andre: keine Extra-Räume), Geröll mit 3 Bauen, Heuhaufen, Grasstreifen, Glaswand mit Tür vorn, Holo-Säule; Spiel: Ivy legt Heu hin, er knabbert, trägt es weg, leiser Pfiff (stil-tests/zuflucht-berg.cjs alkhalle, Entwurf zuflucht-berg-alkhalle-pika.png; Entwurf eigene Geröllkammer verworfen).
  - **Offen:** Gletscherrand-Karte (Look C) gebaut, Teratorn gebaut (6d), nachts vorerst wie am Tag.

**Labradorente: Fang „Eisschollen schieben“** (entschieden 11. Dezember 2026, Andre; die Idee des gestrichenen Riesenbibers):
- Schwimmt in einem halb zugefrorenen See mit mehreren Eislöchern. Kommt Ivy nah, taucht sie ab und an einem anderen Loch wieder auf.
- Ivy schiebt Eisschollen auf die Löcher, bis nur eins offen ist, und wartet dort. Kein Reaktionstest.
- **Alarmanlage am Wasser:** Aufgescheucht fliegt sie laut schnatternd mit klatschenden Flügeln auf (Krach): Hirsch und Mammuts in der Nähe werden alarmiert.
- **Mammuts an der Tränke** (umgebaut 11. Dezember 2026, Andre: die ganze Herde am Ufer verdeckte den See): Die Herde bleibt auf ihrem Platz, nur ein Mammut geht allein ans Ufer, bleibt an Land und stößt mit dem Rüssel ein Loch ins Eis, dann zurück zur Herde. Reihenfolge-Frage: Ente vor der Tränke holen oder erst die Mammuts.
- In der Schlange **laut** (schnattert), scheucht den Hirsch.
- Karten: Schmelzwassertal (Seen gibt es schon), Küste, Wald (Vorschlag: zugefrorener Bach).
- **Aussehen D** (Andre, 11. Dezember 2026; stil-tests/duck.cjs, Entwürfe ente-varianten.png): cremeweißer Kopf mit hellen Wangen, dunkler Scheitelstreif und Halsring, schieferbrauner Körper, weiße Flügel mit dunklen Spitzen, oranger Schnabel mit dunklem Ansatz und dunkler Spitze, orange Füße, Augen mit Weiß. Bewusst wärmer als der schwarz-weiße Riesenalk.
- **Varianten** (Andre, 11. Dezember 2026; Entwürfe ente-varianten-selten.png): selten S3 Tupfen-Ente (helle Tupfen) und S5 Rostkopf-Ente (rostroter Kopf); episch E1 weiße Ente (rosa Schnabel und Füße) und E4 Sternen-Ente (nachtblau, weiße Tupfen), beide epischen mit dem kleinen Schopf am Hinterkopf (aus S4); RARE in duck.cjs.
- **Bewegungen** (Andre: passen, 11. Dezember 2026; stil-tests/duck.cjs, Kontaktbogen ente-bewegungen.png, Vorschau ente-animation.html): stehen, watscheln, schwimmen, abtauchen (kopfüber, Füße paddeln, Blasen), auftauchen (schießt hoch, schüttelt den Kopf, Tropfen), fliegen (Schleife, schnattert), auffliegen aus dem Wasser, landen auf dem Wasser, schlafen am Ufer (Kopf auf dem Rücken), rufen (zweimal Quak), freuen. Nur von vorn wie der Alk.
- **Im Spiel** (gebaut 11. Dezember 2026, src/duck.js, ?map=valley mit 2 Enten, im Durchlauf 1–2; ?ice zeigt Eis und Schollen auch ohne Ente): Der See des Schmelzwassertals ist zugefroren, sobald Enten da sind (sonst bleibt er offen wie bisher). Ivy läuft auf dem Eis (auch die Wegsuche), wilde Tiere nicht. 4 Löcher, 3 lose Schollen (je Loch bis auf eins). Schieben: Ivy läuft hinein, die Scholle rutscht mit; ist sie nah an einer Lochmitte (16), rutscht sie hinein und das Loch ist zu (Platscher). Das letzte offene Loch lässt sich nicht schließen. Auf dem See keine Fischschatten mehr.
  - Ente: schwimmt 5–8 s in ihrem Loch, taucht ab (2,4–3,6 s unter dem Eis = Zeit zum Laufen) und an einem offenen Loch wieder auf, nie an einem bei Ivy (150), solange es ein anderes gibt. Sieht sie Ivy sich bewegen (170, Sohlen ×0,7, Nebel/Nacht wie sonst), taucht sie gleich ab. Gibt es kein anderes Loch: Alarm (Ring 4,5 s, läuft ab, wenn Ivy steht; Ruhepuls wirkt), danach taucht sie bald ab. Weiter heran im Alarm (nach 0,8 s, unter 136): fliegt laut schnatternd auf (Krach 400: Hirsch, Mammuts), sanfter Fang weg, 14–20 s fort, landet dann in einem Loch weit weg von Ivy.
  - **Erst ab 2 zugeschobenen Löchern fangbar** (Andre, 11. Dezember 2026: man fing sie zu leicht einfach so): Vorher kommt sie nie bei Ivy (READY_R) hoch, sondern an einem anderen Loch (Funk „Zu viele Löcher“). Ab 2 zu meidet sie Ivys Loch nicht mehr: Wartet Ivy an einem offenen Loch, taucht sie dort vielleicht auf (bei 1 offenen sicher). Im Schwimmen schaut sie in Schwimmrichtung (zappelte vorher jedes Bild hin und her), im Alarm dreht sie sich nur, wenn Ivy klar links oder rechts ist.
  - Bereit: Taucht sie auf, während Ivy näher als 105 am Loch steht, sitzt sie in der Falle (bis zu 14 s, oder bis Ivy weggeht).
  - Tränke: alle 70–100 s (zuerst nach 45–70 s) geht das ruhige Mammut, das dem See am nächsten ist, allein an eine Uferkachel (eine Rüssellänge davor an Land, wie beim Gras); nach 1,6 s Rüssel im Eis rutscht die nächste Scholle aus ihrem Loch (sonst bricht ein neues auf), nach 4 s zurück zur Herde. Funkspruch einmal. Die Herde selbst zieht nicht mehr um.
  - Mammuts drehen sich nur noch, wenn es deutlich in die andere Richtung geht, und bummeln in der Herde bevorzugt in Blickrichtung (src/herd.js steady, strollGoal; Andre: sonst Gezappel).
  - Laut in der Schlange (lineNoise LOUD). Ton: Sounds/Duck.mp3 (duck_1 dreimal Quak beim Auffliegen, duck_2/3 einzeln). Werkzeug im Tierbuch: Leise-Sohlen.
  - **Zuflucht: Alk-Halle** (Andre, 11. Dezember 2026, gebaut): lebt mit den Riesenalken auf Sockel, Schollen und im Becken (src/aukHall.js), taucht hinter dem Unterwasserfenster (eigenes Bild `under`: flach, Schwimmfüße paddeln). Zweite Holo-Tafel rechts neben der des Alks (Alk 2,8, Ente 4,9). Spielen: Ivy ruft mit dem Rekorder, die Ente quakt zurück und freut sich.
  - **Arten-Bonus Zugvogel** (Andre, 11. Dezember 2026, Vorschlag A; gebaut): bessere Versorgungskapseln. I: liegt an der Reling keine Kapsel-Karte, wird in 35 % eine Karte zur Kapsel; II: dazu höchstens 3 Kapseln je Durchlauf statt 2; III: dazu in der Kapsel 1 aus 4 Karten (Tafel breiter, Taste 4). Verworfen: Heimweg (übrige Energie → Wissen), Gründeln (Bernstein im Uferschlamm, zu nah am Dodo). Test: ?zug=1/2/3.
  - **Offen:** Schlafen am Ufer bei Nacht (Eiszeit hat noch kein Nachtwetter).

**Riesenalk: Aussehen B** (Andre, 10. Dezember 2026: niedlich, als Kontrast zu den Riesen): rundlich, großer Kopf mit großen Augen, kurzer schwarzer Schnabel mit zwei weißen Rillen, weißer Fleck vor dem Auge (stil-tests/auk.cjs, Entwürfe auk-varianten.png). Varianten (Andre): selten S2 Schoko-Alk (dunkelbraun) und S5 Tupfen-Alk (helle Tupfen), episch E3 Goldbrust-Alk (goldgelbe Brust, roter Wangenfleck) und E4 Eis-Alk (hellblau, weißer Schopf); RARE in auk.cjs.

**Riesenalk: Fang** (entschieden 10. Dezember 2026, Andre: Variante A „Angeln lockt ihn an“, Wurf wie die Robbe im Zoo-Spiel):
- **Karte Felsküste** (Eiszeit, neu): Felsbänder am Meer, Eisschollen, eine Bucht der Alke. Die Alke (2–3) sitzen auf den Felsen am Wasser.
- **Scheu an Land:** Kommt Ivy zu nah, watscheln sie zum Rand und hüpfen ins Wasser (kostet den sanften Fang). Im Wasser schwimmen sie flink herum und sind nicht zu holen.
- **Angeln lockt sie an:** Angelt Ivy in der Bucht, taucht ein Alk in der Nähe auf, mit einer Fisch-Blase über dem Kopf (wie die Robbe im Zoo).
- **Keine eigenen Angelplätze:** die normalen Fischschatten (5.7), in der Bucht etwa einer mehr je Alk, damit es reicht (Fische sind je Lichtung endlich).
- **Nur häufige Fische gehen an den Alk:** Die werden sonst vermessen und freigelassen, es geht also nichts verloren. Wartet ein Alk, wirft Ivy ihn mit E zu statt freizulassen. Seltene Fische gehen wie immer ins Aquarium; der Alk schüttelt dann enttäuscht den Kopf.
- **Der Wurf** (wie die Robbe): hoher Bogen, der Fisch dreht sich im Flug, Ziel rastet ein (ungefähr in seine Richtung reicht), landet am Ufer vor dem Alk. Kein Geschick.
- **Bereit:** Der Alk hüpft heraus, watschelt zum Fisch, schluckt ihn und wackelt glücklich. Jetzt steht er an Land = bereit zum Aufnehmen.
- **Sanfter Fang:** Er wurde vorher nicht von Ivy ins Wasser gescheucht.
- **Fisch aus dem Futterbeutel mag er nicht:** nur frisch gefangenen (sonst wäre das Angeln überflüssig).
- **Bewegungen:** stehen, watscheln (auch von hinten), ins Wasser hüpfen, schwimmen, auftauchen mit Blase (betteln), schnappen und schlucken, freuen (wackeln, Flügelchen), Kopfschütteln, Rufen. Entwürfe in stil-tests/auk-bewegungen.cjs.

| Art | Größe | Hürde / Verhalten | Werkzeug | ohne Werkzeug | Vorbild im Zoo |
|---|---|---|---|---|---|
| **Mammut** | groß (3–4 Plätze) | Herde. Läuft Ivy hinein, bilden sie den **Kreis** (Stoßzähne nach außen, Junge in der Mitte, Trompeten): dann geht nichts. Eine Futterspur zieht eins aus der Herde; frisst es weit genug von den anderen entfernt, ist es bereit. Mit dem Rüssel greift es Gras schon aus Abstand, die Portionen dürfen weiter auseinanderliegen. **Familie:** Ist es eine Mutter, läuft ihr Junges hinterher und kommt mit (Bonus, kein Muss). | Futter (Gras) | offen | Wildschwein (Bache mit Frischlingen) |
| **Wollnashorn** | groß | Kommt man zu nah, senkt es den Kopf und scharrt (Ansage), dann stürmt es kurz los, an Ivy vorbei (nie umrennen), danach steht es schnaufend da = bereit. Mit Futter frisst es ruhig = bereit, ohne Sturm. Entscheidung: sanft mit Futter, oder schnell provozieren, aber der Sturm ist Krach (6d.3). | Futter (Gras) | provozieren, warten, bis es schnauft | – |
| **Riesenpfeifhase** | klein | Bau im Geröll, trägt Heu hinein. In der Pause im Bau Gras hinlegen und zurückgehen; 2 Portionen = Haufen voll = bereit. Zu nah, wenn er herauskommt: pfeift (Alarm für alle in der Nähe). | Futter (Gras) | – | – |
| **Labradorente** | klein | See mit Eislöchern; taucht ab und an einem anderen Loch auf. Schollen auf die Löcher schieben, bis eins offen ist, dort warten. | – | ja (das ist der Weg) | Schneehase (Bau mit Löchern) |

**Wollnashorn überarbeitet** (10. Dezember 2026, Andre: zu einfach, wenn es von selbst zu Ivy kommt; Füttern fällt weg, man soll den Ansturm spielen):
- **Kein Futter:** Gras lässt es links liegen. Der einzige Weg ist der Ansturm.
- **Kurze Reichweite:** scharrt ab etwa 160, stürmt erst unter etwa 110, rennt höchstens etwa 250 weit geradeaus an Ivy vorbei. Nie aus großer Entfernung.
- **Festgerannt:** Landet es in einer Schneewehe oder Zwergweide, steckt es etwa 8 s fest (zappelt, schnauft) = bereit. Kein Reaktionstest, genug Zeit.
- **Ins Leere:** bremst, dreht sich, schnaubt, ist nicht bereit und gereizt (scharrt beim nächsten Mal kürzer). Neu aufstellen.
- **In andere Tiere:** Sie stieben auseinander (kostet ihren sanften Fang). In die Mammutherde: Kreis und Trompeten, das macht das Nashorn wieder unruhig.
- **Sanfter Fang:** gleich der erste Ansturm landet in einer Wehe (Andre: sofort in den Schnee lotsen).
- **Harte Hindernisse** (Findling, Lärche, Randgürtel, Wasserkante): Es bremst kurz davor ab, wie ins Leere (nicht bereit, gereizt). Nie Aufprall, nie ins Wasser. Bereit macht nur Weiches (Wehe, Zwergweide).
- Kniff: sich so hinstellen, dass hinter Ivy eine Wehe liegt und keine Tiere in der Bahn stehen.

**Im Spiel** (10. Dezember 2026, src/rhino.js, Aussehen E, stil-tests/rhino.cjs):
- Mammutsteppe: Herde (2–3 Mammuts + Kalb) und 1–2 Wollnashörner, weit weg von Plattform und Herde; 20 Schneewehen auch im Inneren der Karte.
- Werte: scharrt unter 160 (1,8 s, gereizt 0,8 s), stürmt unter 110, rennt höchstens 250 (Tempo 210), zielt 20 seitlich an Ivy vorbei, und zwar auf die Seite, deren Bahn in eine Wehe führt. Festgerannt 8 s (läuft während der Aufnahme nicht ab). Danach 2,5 s kein neues Scharren.
- Am Ende des Ansturms Krach (190): eine Herde in der Nähe bildet den Kreis, ihr Trompeten macht ein festsitzendes Nashorn frei.
- Zuflucht: Schneegehege mit Mammut und Nashorn, eigene Holo-Tafel; Spielen = Schneeball rollen, es scharrt, trabt hinterher, schnaubt.
- Schneegehege neu (Andre, 10. Dezember 2026): keine offene runde Eislandschaft, sondern ein riesiger gekühlter Bereich, den man nie ganz sieht. Eine große Glas- oder Kuppelwand trennt den weißen Schnee vom grünen Inselboden. Entwürfe: stil-tests/schnee-wand.cjs (A gerade Glaswand, B Kuppelrand, C Knickwand mit Erker, D Wand mit Tor); Andre wählt C (Kuppel mit Bucht, stil-tests/schnee-bucht.cjs, sah komisch aus). Gebaut: grüner Inselstreifen vorne mit Weg, Palmen, Farnen; hohe Knickwand aus Glas; gläserner Erker (6,5 × 5 Kacheln, ohne Dach) ragt in den Schnee, darin die Holo-Tafeln; Gehege eckig um den Erker herum, wächst nach hinten. Kompakt: Tür zur Außenstation gleich links neben dem Erker (Andre: in der Zuflucht nie weit laufen, sonst Abkürzungen durch Türen).
- Ränder gefüllt (Andre: keine leeren Flächen): links hinten die Felsecke des Berges (hinter Erker und Pflegertor bleibt Schnee), vorn statt Schnittkante dichter Dschungel. In der Außenstation hängt am Anfang der linken Halle ein Wegweiser (Schneeflocke, Pfeil) zum Schneegehege.
- Für später: gekühlte Innenhallen (stil-tests/schnee-hallen.cjs, A Kühlhalle, C Kältekammern) als Gehege in der Höhle, für kleinere Eiszeit-Tiere.
- Riesenalk (Andre, 10. Dezember 2026): gutes Beispiel für so ein Innengehege mit Höhlenfelskante. Bis es gebaut ist, wohnt er vorläufig im Schneegehege (dritte Holo-Säule).
- **Alk-Halle: Aussehen C „Tauchfenster“** (Andre, 11. Dezember 2026; Entwürfe stil-tests/alk-halle.cjs, A Kühlhalle, B Felsbucht, C Tauchfenster, D Schollenbecken): kleine Kühlhalle in der Höhle (etwa 11 × 8 Kacheln), Rückwand Höhlenfels mit Eiszapfen, linke Wand Rippenblech, Kältedüse. Links ein erhöhter Felssockel mit Schneestufen (Alke sitzen oben), rechts ein tiefes Becken mit 2 größeren Eisschollen, auf denen Alke stehen (wie bei D). Vorn am Becken eine Unterwasserscheibe: man sieht die Alke tauchen, Fischschwarm, Blasen. Steg davor mit Holo-Säule.
- **Alk-Halle gebaut** (11. Dezember 2026, Abschnitt `aukhall`, stil-tests/zuflucht-berg.cjs `alkhalle`, Vorschau `node zuflucht-berg.cjs alk`, Test `?room=aukhall`): bereifte Tür in der rechten Höhlenwand (wo das Regal stand). Ivy kommt über Felsstufen und ein Glastor auf den Sockel (Andre: sonst keine Tierfreundschaft); Höhen über `heights` (Treppe als Rampe, Sockel 48), Ivy, Hilde und Forscher werden angehoben. Alke (src/aukHall.js): watscheln auf dem Sockel, hüpfen ins Becken, schwimmen, klettern auf die Schollen, tauchen ab und rudern hinter dem Unterwasserfenster (Bewegung `dive`). Wünsche nur an Land, dafür kommen sie an die Vorderkante. Spielen: Ivy wirft einen Fisch ins Becken, der Alk springt hinterher, taucht danach, hüpft zurück, schluckt und freut sich. Hilde füttert oben auf dem Sockel. Der Alk ist aus dem Schneegehege ausgezogen (Gehege `auks`, eigener Ausbau bei Quinn).
- **Raubtiergehege gebaut** (11. Dezember 2026, Abschnitt `predators`, stil-tests/zuflucht-berg.cjs `raubtier`, Entwürfe A–D mit `node zuflucht-berg.cjs raubtier`, Andre wählt C, Test `?room=predators`): zweiter Außenbereich rechts neben dem Schneegehege, Glasschleuse am Ende des Schneegehege-Wegs. Aufbau wie das Schneegehege (Grünstreifen, Knickwand, Erker mit Holo-Tafeln Säbelzahnkatze und Teratorn, Pflegertor). Im Gehege: großer Stufenfels mit knorrigem totem Baum obendrauf, ein weiterer toter Baum, zwei Sitzstangen aus Treibholz. Sitzplätze (`pen.perches`, mode `perch` in RefugeScene): Katzen laufen zum Fuß des Felsens und springen auf eine Stufe (dösen), Teratorne fliegen auf Äste und Stangen (stehen, schlafen, Flügel breit); nach 12–35 s wieder herunter. Tiere mit einem Wunsch kommen herunter, damit Ivy hinkommt (Andre). Hilde ruft nur Tiere am Boden. Grund (Andre): Schneegehege zu voll, Räuber und Beute getrennt. Schneegehege jetzt nur Mammut, Nashorn, Hirsch. Große Eiszeit-Gehege zeigen 2/3/4 Tiere je Art statt 4/6/8 (`penShow`), das Raubtiergehege übernimmt die Ausbaustufe des Schneegeheges.
- **Outback-Bereich (Australien) geplant** (18. Dezember 2026, Andre; noch nicht gebaut): bewusst anders als Höhlengehege, Glasgänge und Klimagehege. Ein Rundweg mit Abzweigungen durch flache rote Schluchten und über Brücken; die hohe Felswand steht immer nur auf der hinteren Seite (verdeckt den Weg nie), vorne höchstens eine kniehohe Stufe. Grundriss `stil-tests/outback-plan.cjs` (PNG), Schrägbild Kängurustück `node zuflucht-berg.cjs kaenguru` (kaenguru-stueck.png), frühere Entwürfe `outback` (A–D, Gehege mit Zaun) und `schlucht`. Gehege: ① Grasland (Riesenkänguru, Genyornis): Hochebene über Schlucht A (Tiere schauen herab) + begehbarer Teil ohne Zaun (Tiere queren den Weg), über eine Rampe verbunden; ② Termitenwiese auf der niedrigen Stufe (Riesenschnabeligel, Paradiessittich, Meiolania; Augenhöhe); ③ Billabong im tiefen Flussbett unter der Brücke (Quinkana, man schaut hinab); ④ Felsplateau über Schlucht B (Megalania); ⑤ kühle Farnschlucht mit Beobachtungshütte (Beutelwolf); ⑥ Endling-Wiese mit Forscherplattform (Diprotodon-Mutter und Junges). Raubtiere je für sich, durch Höhe getrennt. Zugänge für Ivy: Aufzug in der Felswand (①, ④), Treppe von Brücke/Plattform (③, ⑥), Tor in der Stufe (②) und an der Hütte (⑤); im begehbaren Teil ist sie schon drin. **Gehege flach** (Andre): nach hinten nur wenige Kacheln, dahinter ein Felsrücken; sonst sieht man bei wenigen Tieren selten eins. Lieblingsplätze (Schatten an der Kante, Tränke am Weg) liegen vorn. Schmaler Grat (Andre): sichtbar mit wenigen Tieren, nicht überfüllt mit vielen; Ausbau wächst zur Seite, `penShow` wie bei der Eiszeit. Zuerst nur das Kängurustück (Tür vom Tal, Schlucht A, Platz, ①); Rest mit den Arten.
- **Kängurustück gebaut** (18. Dezember 2026, nicht committet; Abschnitt `outback`, stil-tests/zuflucht-berg.cjs `kaenguru`, Vorschau `node zuflucht-berg.cjs kaenguru`, Test `?room=outback&fill=3`): Tür in der hinteren Scheibe der linken Halle im Tal gleich hinter dem Pavillon (Andre: nicht dicht an der Schneetür; Schnee-Wegweiser und Bank dafür weiter in die Halle), roter Erdweg dahinter. Schlucht A mit Steinplatten, Hochebene als flache, um H/32 verschobene Lauffläche (Höhe ist in der Schrägansicht nur eine Verschiebung), Felsbrücke und Stufe ② vorne (Ebene front), Platz mit Schattenbaum, Bank, Holo-Tafel, Weg hinauf in den begehbaren Teil ohne Zaun (Gehege `outback`, Ivy darf überall hinein, auch über die Rampe auf die Hochebene), Tränke am Weg, Felsrücken hinten. Holzrampe zur Brücke über ③ und Ende des Querwegs (Schlucht B) mit Seil zu. Lieblingsplätze `pen.favs` (70 % der Wege dorthin, zuerst freie), Futterstelle `pen.feed` für Gehege ohne Tor (Hilde füttert am Weg). 2/3/4 Kängurus je Ausbaustufe (BIG_PENS), Ausbau zur Seite. Spielen (Vorschlag): Ivy hält einen Zweig hoch, es kommt, kaut, freut sich. Der Aufzug aus dem Entwurf ist weggelassen (Ivy kommt über den begehbaren Teil auf die Hochebene). Artenbonus noch offen (mit Andre besprechen).
- **Arten-Bonus Beutel** (Känguru, entschieden 18. Dezember 2026, Andre; noch nicht gebaut): Richtung für Australien: wenige neue Zahlen-Boni, lieber Boni, die alte Biome anders spielen lassen oder eine neue Mechanik bringen. Beutel: Ist das Känguru dabei, hat auf einer Lichtung höchstens **ein** kleines Tier ein Junges dabei (Chance je Lichtung Vorschlag 25 / 40 / 60 %, Stufe I/II/III). Kleine Tiere = die Arten mit Jungen-Figur (`YOUNG_SP` in src/nursery.js: Dodo, Alk, Ente, Rotralle, Papagei, Riesenschildkröte, Skink, Lemur, Flughund, Pika; Flughund-Junges klammert sich an die Mutter). Das Junge läuft neben der Mutter und macht ihren Fang nicht schwerer. Wird die Mutter gefangen, wandert das Junge in Ivys Beutel und schaut heraus; es passt nur eins hinein, danach gibt es in diesem Durchlauf keine Jungen mehr. In der Zuflucht: freier Platz in der Aufzuchtstation → es zieht als **Baby** ein (überspringt Ei/Neugeboren), Seltenheit und Farben von der Mutter; kein Platz oder Station zu → wird ins Tal entlassen und ist weg (zählt „im Tal geboren“). **Aussehen D** (stil-tests/beutel-entwuerfe.cjs, beutel-entwuerfe.png): sandfarbener Plüschbeutel wie beim Känguru, heller Fellrand, Riemen über beide Schultern, von hinten unsichtbar. **Schritt 1 gebaut** (18. Dezember 2026, nicht committet): `SPECIES_BONUS.kangaroo` 25/40/60 %, `boni.young`, src/young.js (Würfeln beim Laden, Mutter zufällig unter den Tieren der Art, Junges mit Jungen-Figur und Farbe der Mutter trippelt schräg hinter ihr; ist sie oben oder schwimmt, sitzt es bei ihr; fliegt, hängt, klettert oder taucht sie, ist es versteckt; zählt nicht zu den Tieren der Lichtung). Test `?young=1-3`, `?young=all`. **Schritt 2 gebaut** (18. Dezember 2026, nicht committet): wird die Mutter gefangen, springt das Junge im Bogen in Ivys Beutel (0,75 s, wird dabei halb so groß), Plopp und Ivys Funk „Das Kleine ist in meinen Beutel gehüpft!“; `exp.pouch` { sp, variant, base } trägt es durch den Durchlauf (danach keine Jungen mehr). Beutel als zwei Ebenen über Ivy (girl.cjs `POUCH`/`pouchLayer`, Bögen `girlp-back-*`/`girlp-front-*` mit `belly`/`roll` je Bild, nur von vorn, gilt für alle Kleidungen), dazwischen das Junge (`babyIdle`, 0,5). **Umgebaut und Schritt 3 gebaut** (Andre, 18. Dezember 2026, nicht committet): Junge gibt es schon **ab der Aufzuchtstation**, nicht erst mit dem Känguru. Ohne Känguru: 10 % je Lichtung (`WILD_CHANCE`), die Mutter gefangen → das Junge läuft hinter ihr mit nach Hause (`exp.trail`, eins je Durchlauf; Funk einmal „Ihr Junges kommt mit!“). Känguru-Bonus: Chance 25/40/60 %, das Junge hüpft in den Beutel und ist **auf Ivy geprägt** (Ziehkind startet mit Freundschaft Stufe 2, eins hinter der Mutter bei 0); Beutel und eins hinter der Mutter können zusammen kommen. Zuflucht (`nurseryReturn(wild)`): **höchstens ein Junges je Rückkehr**, egal woher (das aus dem Beutel zuerst); bringt Ivy eins mit, gibt es keinen Nachwuchs aus den Gehegen. Es zieht gleich als Baby ein (Seltenheit nach der Variante der Mutter), Ivy gibt ihm beim ersten Ansprechen einen Namen. Kein Platz oder Station zu → ins Tal (`coll.bornFree`), Hilde: „Kein Platz in der Station: Das Junge von der Lichtung ist ins Tal gezogen.“ Test `?young=trail`.
- **Riesenhirsch: Aussehen** (Andre, 11. Dezember 2026; stil-tests/deer.cjs, Entwürfe deer-varianten.png, deer-geweih.png, deer-farbe.png): Körper A (schlank, lange Beine, Schulterbuckel), Geweih A4 „Krone“ (Schaufel steil nach oben, leicht gebogene Enden, dunkler Ansatz, helle Spitzen, Augsprosse), schlanker Hals mit dunklem, leicht zotteligem Brusthaar vorn, Fell F3 graubraun (anders als Mammut und Nashorn). Selten: S1 Goldhirsch (goldocker), S2 Tupfenhirsch (helle Tupfen); episch: E1 weißer Hirsch, E2 Schwarzhirsch (fast schwarz, goldenes, ein Drittel größeres Geweih). Bewegungen (Andre: super; deer-animation.html): stehen, laufen, wegtraben (auch von hinten), grasen, röhren (Dampfwolke), im Weidengebüsch festhängen, Freude. In tools/build-art.cjs eingetragen, im Spiel noch nicht.
- **Riesenhirsch: Fang „Ruf antworten“** (Andre, 11. Dezember 2026; wie der Polarwolf im Zoo, „Ochs am Berg“, aber ein einzelnes Tier): Er röhrt ab und zu (Kopf hoch, Augen zu, Dampfwolke): Dann darf Ivy sich bewegen. Hört er auf und schaut sich um, stillstehen. Wer sich in seiner Sichtweite bewegt, während er still ist, setzt ihn in Alarm (Kopf hoch, Geweih aufgestellt, stampft, Ring läuft ab; kostet nur Zeit, 6d.3). Bewegt sie sich im Alarm weiter, trabt er davon (sanfter Fang weg). Nah genug während des Röhrens = bereit. Leise-Sohlen: kleinere Sichtweite. Lebt in Wald und Tal (6d.4); erste Karte für ihn: Schmelzwassertal.
- **Riesenhirsch und Schmelzwassertal im Spiel** (gebaut 11. Dezember 2026, ?map=valley): Karte maps/valley.cjs (Look B2: Bach aus dem Nebel durch einen eckigen See mit Kiesring und wieder hinaus, Kiesufer, drei Furten aus Steinplatten, Weiden am Wasser, Wollgras, Blümchen, Findlinge als Dösplätze für später). Tiere: Mammutherde + 1–2 Riesenhirsche (HABITAT valley). Hirsch in src/deer.js: röhrt 3,2 s, dann 4–7 s still; Sichtweite 330 (Sohlen ×0,55); Alarm 5 s (Ring, läuft nur ab, wenn Ivy steht); trabt er davon und läuft durch eine Weide, verfängt sich das Geweih (6 s bereit, nicht mehr sanft). Trompeten und Nashorn-Krach alarmieren ihn; scheu vor der lauten Schlange. Ton: Rothirsch-Röhren (deer_1–3). Wohnt im Schneegehege (Holo-Tafel an der linken Erkerwand), Spielen = röhrt zurück. Arten-Bonus siehe unten (Ruhepuls).
- Arten-Bonus Durchbruch (Andre): Eiszeit-Lichtung komplett +1/+2/+3 Energie. Noch offen: eigener Ton (vorerst Flusspferd 5 Halbtöne tiefer).
- **Säbelzahnkatze: Aussehen C2** (Andre, 11. Dezember 2026; stil-tests/smilodon.cjs, Entwürfe smilodon-varianten.png, smilodon-varianten-C-C1-C2.png): kantig wie Mammut und Nashorn, ockerbraun, dunkle Streifen auf dem Rücken, helle Wangen, sehr lange Säbel, Kopf tief, hoher Buckel über den Schultern wie beim Wollnashorn, Rücken fällt stark zur Hüfte ab. Beim Fauchen klappt der Kiefer nur mäßig auf (40°). Selten (Andre, 11. Dezember 2026): S1 Rosettenkatze (Rosetten statt Streifen), S2 Graukatze (silbergrau, schwarze Streifen); episch: E1 weiß (hellblaue Augen), E2 schwarz (goldgelbe Augen); RARE in smilodon.cjs.
- **Säbelzahnkatze: neues Aussehen T1** (Andre, 17. Dezember 2026, ersetzt C2; Vorbild: Körperform von Diego aus Ice Age im Profil, nur die Form, Gesicht und Farben bleiben unsere): schlank und kantig, lange Beine (×1,3), tiefe Brust, hochgezogene Taille, kräftige Keule hinten, Rücken fast gerade (kein Buckel), Kopf vorn auf Schulterhöhe, langer Schwanz, der herabhängt und am Ende hochbiegt. Kopf: Gesicht nach unten lang (Stirn eingewölbt, fällt steil zur Nase ab, Schnauze und Säbel tief), Unterkiefer flach mit Kinn vorn, heller Backenbart nach hinten, keine Linie vom Auge zum Zahn. Lange Beine ducken sich beim Pirschen und Lauern tiefer (×1,6), beim Dösen liegt der Kopf höher, damit die Säbel nicht in den Felsen stechen. Entwürfe: `node stil-tests/smilodon-varianten.cjs C2,G1,G2` (G2 weich, verworfen), `G1,H1,H2` (Schnauze nach vorn lang, verworfen), `G1,T1,T2`. Seltene Varianten unverändert (Farben), Bildgrößen neu gemessen.
- **Säbelzahnkatze: Fang „Lauern“** (Andre, 11. Dezember 2026; Wind war zu schwer zu zeigen, nur Spuren folgen zu einfach):
  - Sie streift umher und döst zwischendurch auf Findlingen, schläft dabei aber leicht: Kommt Ivy nah, faucht sie (Alarm, Ring).
  - Ab und zu entdeckt sie Beute: Mammut-Kalb, Hirsch oder **Schneehühner** (kleiner Deko-Trupp auf jeder Eiszeit-Karte mit Katze, damit es immer Beute gibt; ohne eigenen Fang).
  - Dann **lauert** sie geduckt hinter Fels oder Gebüsch, Blick starr zur Beute, Schwanzspitze zuckt. Sie sieht nur nach **vorn**. Von **hinten** (der Seite weg von der Beute) kommt Ivy heran; nah genug = bereit. Mit zwei Blickrichtungen leicht zu lesen.
  - **Ohren hören nach hinten:** Ohne Leise-Sohlen hört sie Ivy ab etwa 120: ein Ohr dreht sich nach hinten (Warnung, stehen bleiben). Geht Ivy weiter, dreht sie sich um und faucht (Alarm). **Mit Leise-Sohlen** hört sie nichts. In Mammut-Spuren (festgetrampelt, still) geht es auch ohne Sohlen.
  - **Aufschrecken = Beute schreckt mit auf** (Andre): Faucht sie, stiebt die Beute auseinander (Mammuts bilden den Kreis).
  - **Wartet man zu lange,** springt sie los: Beute stiebt auseinander, die Katze trottet beleidigt zum nächsten Felsen; man wartet auf die nächste Lauerphase.
  - Vor ihr herlaufen = sie sieht Ivy: Alarm (kostet nur Zeit). Weiter heran im Alarm: sie flieht (sanfter Fang weg).
  - Die Regel „Raubtier: Leise-Sohlen helfen nicht“ (6d.3) betrifft die anderen Tiere, die die Katze wittern, nicht Ivy.
  - **Bewegungen:** stehen, laufen (auch von hinten), pirschen, lauern (geduckt, Schwanzspitze zuckt, Ohr dreht nach hinten), dösen (atmet, Ohr zuckt), aufspringen und fauchen, Sprung auf Beute, beleidigt wegtrotten, weglaufen (auch von hinten), Freude.
- **Säbelzahnkatze im Spiel** (gebaut 11. Dezember 2026, ?map=steppe und ?map=valley, je 1 Katze; im Durchlauf bis 2): src/smilodon.js. Döst auf einem Findling (catrock, 40 hoch; beim Anlegen der Lichtung der Findling, der mindestens 380 von allen anderen Tieren und anderen Katzen weg liegt, sonst der entfernteste, damit Herde und Katze nicht ineinanderlaufen), wacht unter 95 auf (Fauchen). Jagt dann die nächste erreichbare Beute (Schneehühner-Trupp, Mammut-Kalb, Riesenhirsch), pirscht (Tempo 30) zu einem Lauerplatz 190 vor der Beute auf begehbarem Boden mit freier Bahn (nie übers Eis), lauert 14–20 s, dann Sprung (Beute stiebt auseinander) und beleidigt zu einem anderen Felsen. Beim Lauern: vorn sieht sie Bewegung bis 280 und alles unter 110; hinten hört sie Schritte unter 120 (nicht mit Leise-Sohlen, nicht in Mammut-Spuren), Ohr dreht sich (0,5 s Gnade, 1,6 s stillstehen = weiter lauern). Fauchen: Ring 5 s (Ruhepuls wirkt), Beute bis 320 schreckt mit auf; näher als 170 bewegt = Flucht (sanfter Fang weg). Läuft sie offen herum (Streifen, beleidigt, Flucht), wittern Hirsch und Mammuts sie unter 220 und schrecken auf; beim Pirschen, Lauern und Dösen bemerken sie sie nicht (geduckt auf der Jagd, darum geht es ja). In Ivys Schlange läuft sie aufrecht neben ihr: Hirsch und Mammut-Herden unter 220 laufen sofort davon (kein sanfter Fang mehr). Wer die Katze zuerst holt, fängt auf der Lichtung also keine Beutetiere mehr; das ist gewollt (Andre, 11.12.). Keine Zwischenabgabe am Lift. Schneehühner (stil-tests/ptarmigan.cjs): ein Trupp (3–4) je Katze, fliegen vor Ivy (unter 60) und beim Sprung oder Fauchen auf und landen nur, wo eine Katze hinkommt. Ton vorerst Nashorn-Schnauben 7 Halbtöne höher (eigener Fauch-Ton fehlt). Zuflucht: Schneegehege, Holo-Tafel an der Erker-Rückwand (jetzt drei: Mammut 4,8, Nashorn 6,9, Katze 9,0), döst im Gehege, Spielen = Schneeball: lauert, springt, freut sich. **Arten-Bonus Beuteblick** (Andre, 11. Dezember 2026, Variante A): an der Reling eine Karte gegen eine neue tauschen, kostenlos, die anderen bleiben (anders als Neu würfeln: alle Karten, kostet einen Würfel). I: an jeder zweiten Reling, II: an jeder Reling, III: an jeder Reling und die neue Karte hat dieselbe Belohnung (episch bleibt episch). Tausch-Knopf mit Katzenbild unten an jeder Karte (T an der Reling für die ausgewählte), benutzt grau; Neu würfeln setzt ihn nicht zurück; ein Hinweis wandert auf die neue Karte mit, die Endling-Karte lässt sich nicht tauschen. Test: ?swap=1/2/3.
- **Arten-Bonus Ruhepuls** (Riesenhirsch, entschieden 11. Dezember 2026, Andre: nicht noch einmal „+n Energie“): Alarm-Ringe (Hirsch-Alarm, Mammut-Kreis, Nashorn-Gereiztheit) laufen ×1,5 / ×2 / ×3 schneller ab (Stufe I/II/III). Wirkt damit nur auf die Alarmbereitschaft der Eiszeit (6d.3). War vorher ein Kapsel-Bonus und ist dort gestrichen. `SPECIES_BONUS.deer`, `boni.calm`, `calmK` in ClearingScene.
- **Arten-Bonus Fischzug** (Riesenalk, entschieden 11. Dezember 2026, Andre): auf jeder Lichtung geben die ersten 1/2/3 gefangenen Fische je +1 Energie (Stufe I/II/III). Gilt in allen Biomen, nur wo geangelt werden kann; auch dem Alk zugeworfene Fische zählen. `SPECIES_BONUS.auk`, `boni.fishEnergy`, Wirkung in `onFish` (ClearingScene).
- **Teratorn: Aussehen A** (Andre, 11. Dezember 2026; stil-tests/teratorn.cjs, Entwürfe teratorn-varianten.png): naturnah wie ein Kondor, schwarzbraun, weiße Flügelbinde, weiße gezackte Halskrause, kahler graurosa Kopf mit kleinem Kamm, heller Hakenschnabel mit dunkler Spitze, fünf gespreizte Handschwingen („Finger“). 1,3-mal größer als echt (SIZE), damit er neben Ivy ein Riese ist. **Für die seltenen und epischen Varianten vorgemerkt** (Andre): Entwurf C (kantig, dunkelgrau, hoher Buckel, roter Kopf, gelbe Augen) und Entwurf D (dunkelbraun, rostrote Schultern, cremefarbene Krause, blassblauer Kopf mit rotem Hautlappen). **Selten/episch gewählt** (Andre, 11. Dezember 2026; teratorn-selten.png): S1 Felsgeier (Entwurf C, auch kantige Form), S2 Rostgeier (Entwurf D); episch E1 Schneegeier (fast weiß, rosa Kopf, hellblaue Augen), E2 Goldkopfgeier (schwarz, goldene Binde, Krause und Kopf, rote Augen); RARE in teratorn.cjs. Noch offen: Arten-Bonus.
- **Teratorn: Fang „Landet am Futter“** (Andre, 11. Dezember 2026): Er kreist hoch über der Lichtung und ist dort nicht zu holen (man sieht ihn von oben und seinen Schatten am Boden). Legt Ivy Futter aus, kreist er tiefer und landet daneben; solange er frisst, ist er zu holen. Kommt man ihm von vorn oder von der Seite zu nah: Alarm (Flügel breit, faucht, Ring), weiter heran: er fliegt auf (sanfter Fang weg). Von hinten (45°-Kegel) sieht er Ivy nie, Anschleichen klappt bis zum Fang (Andre, 11. Dezember 2026); Krach hört er weiterhin. **Kleine Tiere fürchten ihn** (Andre): Riesenpfeifhase, Labradorente, Riesenalk und Schneehühner erschrecken, wenn er in ihrer Nähe tief kreist oder landet. Futter also nicht zu nah an kleine Tiere legen, sonst lockt man ihn dorthin und verscheucht sie. **Wollnashörner mögen ihn nicht** (Andre, 11. Dezember 2026): Landet er in der Nähe eines Nashorns, scharrt es und stürmt auf ihn los; der Teratorn fliegt auf (kein sanfter Fang verloren, nur Zeit; der Ansturm macht wie immer Krach und alarmiert Hirsch und Mammuts). Futter also auch nicht neben Nashorn-Plätze legen. Gezielt nutzen kann man das vorerst nicht (Andre, 11. Dezember 2026). **In der Luft seitlich** (Andre, 11. Dezember 2026, Test stil-tests/teratorn-flugtest.png: Draufsicht A, gekippte Draufsicht B, seitlich C/D): wie alle anderen Tiere nur Blick nach links oder rechts (gespiegelt), Kreisen als flaches Oval, an den Wendepunkten klappt er um. Der Schatten am Boden ist der Draufsicht-Umriss, flach ins Iso-Raster gelegt, und dreht sich mit der Flugrichtung. Vorschlag: In Ivys Schlange fliegt er tief hinter ihr her (keine Ansicht von hinten nötig) und macht kleine Tiere in der Nähe unruhig.
- **Teratorn im Spiel** (gebaut 11. Dezember 2026, ?map=steppe&only=teratorn, auch ?map=coast und ?map=glacier, je 1 Teratorn; im Durchlauf bis 2 in Steppe, Küste und Gletscherrand): src/teratorn.js. Kreist hoch (Schatten dreht mit), Futter aus dem Futterbeutel lockt ihn (wie immer, jedes Futter): er kreist tiefer und landet auf der Ivy abgewandten Seite, frisst 12–16 s (bereit), ruht kurz und steigt wieder. Von vorn heran, während Ivy läuft: Alarm (Flügel breit, Ring 5 s); weiter heran: fliegt auf, sanfter Fang weg. Tief kreisend oder gelandet erschreckt er Pfeifhasen, Enten, Alke und Schneehühner im Umkreis; landet er nahe einem Wollnashorn, scharrt es und stürmt auf ihn los (rhino.js startScrape mit Ziel), er fliegt auf. In der Schlange fliegt er tief hinter Ivy. Zuhause im Schneegehege mit Holo-Tafel; Spielen: Ivy nimmt auf, er ruft zurück und breitet die Flügel. Ton: der Geier aus dem Zoo-Spiel (Sounds/Geier.wav, teratorn_1–3).
- **Arten-Bonus Rückenwind** (Teratorn, entschieden 11. Dezember 2026, Andre): Ivy läuft auf den Lichtungen 6 / 10 / 15 % schneller (Stufe I/II/III), zählt zusammen mit dem Kapsel-Bonus. Test ?wind=1-3.
- Nebenbei behoben: auf Gletscherrand und Taiga fehlten im Durchlauf Enten, Pfeifhasen und Katzen (Karten ohne Herde riefen deren Platzierung nicht auf).
- **Teratorn in der Schlange** (Andre, 11. Dezember 2026): hüpft am Boden hinter Ivy her statt zu fliegen (Animation hop: halb offene, am Handgelenk nach unten abgeknickte Flügel, schwere Schritte, ab und zu ein längerer Sprung ohne Flügelschlag; Schalter FOLLOW_HOP in src/teratorn.js). Nur in der Schlange, im Gehege läuft er normal.
- **Teratorn bei Nacht** (Andre, 11. Dezember 2026): vorerst wie am Tag. Idee für später: schläft auf einem Baum oder Felsen und startet erst, wenn man Futter hinwirft (Schlaf-Animation sleep ist schon gezeichnet).
- Nashorn-Ansturm gegen den Teratorn gezielt nutzen: vorerst nicht (Andre, 11. Dezember 2026).
- **Mammuts nehmen dem Teratorn das Futter weg** (Andre, 11. Dezember 2026; gebaut): Mammuts riechen Futter (210) auch, wenn der Teratorn es schon für sich hat (herd.js smell), und gehen hin. Kreist er noch oder gleitet, gibt er auf und steigt; frisst er schon, fliegt er auf, sobald das Mammut 150 nah ist (kein sanfter Fang verloren, Funk terMammoth). Zeit: Mammut 34 pro Sekunde, also aus der Riechweite in höchstens etwa 6 s am Futter; der Teratorn braucht nach dem Hinwerfen etwa 5 s bis zum Landen und frisst 12–16 s. Das Mammut kommt also immer rechtzeitig: Futter für den Geier weit weg von der Herde legen.


**Ansturm überarbeitet** (Andre, 10. Dezember 2026: man musste zu nah heran; beim Festrennen erschien ein neuer Haufen, auch an Büschen):
- **Früher wütend:** scharrt schon ab etwa 270. Einmal wütend, stürmt es immer los: Das Scharren (2,8 s, gereizt 2 s) ist die Zeit, sich richtig hinzustellen. Dann rennt es in Richtung Ivy, knapp an ihr vorbei und bis 170 hinter sie (höchstens 520).
- **Große Schneehaufen** (bigdrift, stil-tests/eis-steppe.cjs): Jeder Nashornplatz der Mammutsteppe hat 2–3 davon in 150–220 Abstand. Nur darin rennt es sich fest; kleine Wehen (nur noch 10 im Inneren, Schmuck) und Zwergweiden halten es nicht auf.
- Liegt ein großer Haufen direkt hinter Ivy (bis 150, ungefähr in der Bahn), zielt es genau darauf und bleibt auf dessen Fußlinie stehen, immer **vor** dem Haufen (Andre). Nur der Kopf steckt in einem Schneeklumpen (im Feststeck-Bild), beim Aufprall stiebt Schnee weg.

<!-- 6d.3 bis 6d.7 am 11. Dezember 2026 wiederhergestellt (waren beim Eiszeit-Commit efda666 verloren gegangen) -->
### 6d.3 Wechselwirkungen (entschieden)
Läuft über die fünf Signale (6c) und **ein neues: Raubtier.**
- **Raubtier:** Die Säbelzahnkatze (wild auf der Pirsch oder in der Schlange) wird gesehen und gerochen, nicht gehört. Leise-Sohlen helfen nicht, nur Abstand. Das macht die Reihenfolge spannend: zuerst geholt, scheucht sie in der Schlange alle Beutetiere; zuletzt geholt, pirscht sie auf der Lichtung herum.

**Alarmbereitschaft statt Flucht (Andre):** In der Eiszeit erschrecken Tiere in zwei Stufen.
1. **Ruhig:** die Hürde gilt wie sonst.
2. **Alarmbereit:** ein Auslöser (Tabelle unten) setzt das Tier in seine Alarm-Pose. Solange ist es nicht zu holen; ein Ring läuft ab wie bei der Schildkröte im Panzer, danach beruhigt es sich. **Das kostet nur Zeit, nicht den sanften Fang.**
3. **Flucht:** Erst wer einem alarmbereiten Tier trotzdem zu nahe kommt, verscheucht es (Wollnashorn: stürmt los). Erst das kostet den sanften Fang.

So sieht man den Fehler kommen, bevor er etwas kostet.

**Auch auf den Inseln (Andre, 19. Dezember 2026, gebaut, nicht committet):** Gerade im ersten Biom soll man den Fehler kommen sehen. Schonzeit nach dem Alarm 0,7 s (`ISL_GRACE`), danach zählt nur noch, wer näher kommt oder weiter Krach macht. Hat sich ein Tier beruhigt, merkt es sich Ivys Abstand (`okD`): erst ein Schritt näher heran löst wieder Alarm aus.
- **Schildkröte:** zu nah oder Krach: hört auf, Hals lang, faucht kurz (`tortoise-alarm`, Ring 2,5 s). Weiter heran oder noch mal Krach: Panzer (sanfter Fang weg). Danach macht sie weiter, wo sie war (auch auf dem Weg zum Futter).
- **Flusspferd:** sieht Bewegung: Ohren hoch, zucken, schnaubt (`hippo-alarm`, Ring 2,5 s). Weiter heran: erschrickt und rennt ins Wasser. Die Dodos im Gänsemarsch warten so lange.
- **Papageien:** erster Krach: ein Wächter plustert sich auf und späht (`parrot-guard`, Ring 4 s). Noch mal Krach, solange er wacht: alle kreischen (wie bisher, auch der Krach für die Tiere ringsum).
- **Skink:** durch Krach aus dem Dösen geweckt kostet nicht mehr den sanften Fang; erst wenn sich Ivy danach in seiner Nähe bewegt, flitzt er weg.
- Funk beim ersten Mal: `tortoiseAlarm`, `hippoAlarm`, `parrotGuard`.

| Art | Alarm-Pose |
|---|---|
| Mammut | Kreis: Stoßzähne nach außen, Junge in der Mitte, trompetet |
| Wollnashorn | Kopf gesenkt, scharrt; kommt man näher, stürmt es |
| Riesenhirsch | Kopf hoch, Geweih aufgestellt, stampft |
| Teratorn | breitet die Flügel aus, faucht (Schnabel auf); kleine Tiere fürchten ihn |
| Riesenalk | Kolonie rückt zusammen, alle schauen zur Gefahr: jetzt sind alle Wächter, von hinten geht es nicht mehr |
| Riesenpfeifhase | richtet sich am Bau auf, pfeift (warnt alle in der Nähe) |
| Labradorente | taucht ab und bleibt unter dem Eis; zu nah: fliegt laut schnatternd auf |
| Säbelzahnkatze | Ohren angelegt, faucht |

**Wer wen alarmiert:**

| Auslöser | Signal | Wer reagiert |
|---|---|---|
| Wollnashorn stürmt (auch provoziert) | Krach + Schneewolke | Riesenhirsch, Mammuts (Kreis) |
| Mammuts bilden den Kreis | Trompeten = Krach, große Reichweite | Wollnashorn (scharrt, stürmt bei Nähe), Riesenhirsch, alle anderen in Reichweite. Die Mammuts sind die **Alarmanlage der Steppe** (wie die Papageien auf den Inseln). Nashorn und Mammut schaukeln sich gegenseitig hoch; die Sperrzeit (6c) verhindert die Endlosschleife. |
| Säbelzahnkatze in der Nähe | Raubtier | Riesenhirsch, Riesenalke, Mammuts (Kreis) |
| Riesenpfeifhase pfeift | Warnruf | alle Tiere in der Nähe |
| Labradorente fliegt auf | Krach (Schnattern, Flügelklatschen) | Riesenhirsch, Mammuts (Kreis): die **Alarmanlage am Wasser** |
| Mammuts an der Tränke | treten Löcher ins Ufereis | Labradorente hat wieder mehr Auswege: Ente vor der Tränke holen oder erst die Mammuts |

**Tiere helfen (nicht alles ist Stören):**
- **Mammut-Pfade:** Harsch knirscht wie das Geröll auf dem Vulkan. Wo die Herde gelaufen ist, ist er festgetrampelt und still: In Mammut-Spuren schleicht Ivy auch ohne Sohlen.
- ~~Biber-Damm~~ (Riesenbiber gestrichen, 10. Dezember 2026).

**In der Schlange (3b.13):** laut: Mammut, Wollnashorn, Riesenalk (gackert), Labradorente (schnattert, scheucht den Hirsch). Scheu: Riesenhirsch. Eigene Rolle: Säbelzahnkatze (Raubtier).

### 6d.4 Kartentypen (Vorschlag, 5 wie die Inseln)

| Kartentyp | Landschaft | Gelände-Merkmale |
|---|---|---|
| **Mammutsteppe** | weite steppengelbe Ebene, Schneeflecken, Findlinge, Zwergweiden, Mammut-Trampelpfade | Harsch (knirscht), stille Mammut-Pfade, Felsspalten in Findlingsgruppen |
| **Nadelwald & Bach** (Taiga) | Lärchen und Fichten, Lichtungen, zugefrorener Bach mit Eislöchern, Beerensträucher | Eislöcher und Schollen (Ente), Schnee unter Bäumen (Spuren) |
| **Gletscherrand** (statt Höhlenberg, Andre, 11. Dezember 2026: ohne Höhlenbär keine Höhlen nötig, und keine Karte war wirklich eisig) | Gletscherzunge als eckige Eiswand hinten (Kartenrand), Moränen-Geröll davor, Schmelzwasserbach aus einem Eistor, Schneewehen, Findlinge, Spalten | Moräne mit Pfeifhasen-Bauen, Wehen fürs Wollnashorn, Spalten im Boden als Kanten, Bach zum Angeln |
| **Gletscherküste** | blauweiße Gletscherzunge, Kiesstrand, Vogelfelsen, Eisschollen im Meer, Bachmündung | Vogelfelsen mit Wächter-Kolonie, knirschender Kies, Eislöcher an der Mündung |
| **Schmelzwassertal** | breites Tal mit verzweigten Bächen, Kiesbänken, Wollgras, kleinen Seen, Nebel am Morgen | viele flache Bäche und Eislöcher, Harsch auf den Bänken, Mammut-Tränken |

**Wer lebt wo** (je Lichtung werden wie auf den Inseln 2 Arten mit 4–6 Tieren ausgewürfelt, 4.1; Stand 11. Dezember 2026: Riesenbiber gegen Teratorn getauscht, die Küste ist als Felsküste gebaut, Riesenhirsch in Wald und Tal bestätigt, Andre; Höhlenbär und Löwen-Junges gegen Pfeifhase und Ente getauscht):

| Art | Steppe (gebaut) | Wald | Gletscherrand | Küste (gebaut) | Tal (gebaut) |
|---|---|---|---|---|---|
| Mammut | ✓ (im Spiel) | | | | ✓ |
| Wollnashorn | ✓ (im Spiel) | | ✓ | ✓ | |
| Riesenhirsch | | ✓ | | | ✓ |
| Säbelzahnkatze | ✓ | ✓ | ✓ | | ✓ |
| Teratorn | ✓ | | ✓ | ✓ | |
| Riesenpfeifhase | ✓ | | ✓ | | |
| Labradorente | | ✓ (Vorschlag) | | ✓ | ✓ |
| Riesenalk | | | | ✓ (im Spiel) | |

Je Karte 3–5 Arten, jede Art außer dem Alk auf mindestens 2 Karten. Der Alk ist der Spezialist der Küste. **Nächste Karte: Schmelzwassertal** (Andre, 11. Dezember 2026): Mammut wohnt schon dort (sofort Überschneidung), Weidengebüsch an den Bächen passt zum Riesenhirsch, Schmelzwasserseen zum Angeln.

**Schmelzwassertal: Aussehen B2** (Andre, 11. Dezember 2026; stil-tests/eis-tal.cjs, Entwürfe A Kiesbänke, B Grünes Tal, C Morgennebel, D Herbst; D war am schönsten, aber über alle Karten zu viel Ocker): olivgrüne Tundra mit Blümchen und Wollgras, Schneeflecken, dunkelblaue geschwungene Bäche mit Kiesufer (Andre: gut so), graugrüne Weidengebüsche an den Ufern, Findlinge. **Seen eckig** (Andre: runde Seen beißen sich mit der eckigen Grafik): Treppenkante entlang der Kacheln, ganze Kacheln Wasser mit tiefer Mitte, ein Kachelring Kies drumherum (B2, besser als das Vieleck B1). Bäche fließen sichtbar bis ins Wasser des Sees (über den Kiesring). Vorschau: `node stil-tests/eis-tal.cjs B2`.

**Gletscherrand: Aussehen C** (Andre, 11. Dezember 2026; stil-tests/eis-gletscher.cjs, Entwürfe A Blaues Eis, B Moräne und Flechten, C Weißes Schneefeld, D Alpenglühen): fast alles weiß mit bläulichen Schatten, hellblaue eckige Gletscherwand mit Bändern, graue Moräne, türkiser Bach, dunkle Spalten auch im Boden. Bewohner: Wollnashorn, Säbelzahnkatze, Teratorn, Riesenpfeifhase. Achtung: die weißen Schneewehen müssen sich vom Boden noch besser abheben (Schatten, Kante). Vorschau: `node stil-tests/eis-gletscher.cjs C`.
**Gebaut** (11. Dezember 2026, maps/glacier.cjs, ?map=glacier, 4 Varianten): Gletscherwand aus Eisblöcken (prop-icewall, 4 Bilder: drei Höhen und eins mit Spalte) im Randgürtel links oder rechts (je Variante), vorn niedriger, hinten höher; Moräne als graue Kacheln mit Geröll davor; Schmelzwassersee mit Eissaum und Schollen vor dem Eis (Angeln); Findlinge (Katze), Nashorn-Plätze mit großen Schneehaufen, 2–4 Pfeifhasen-Baue in der Moräne; an den anderen Seiten Findlinge, Wehen, Nebel, keine Bäume. Im Durchlauf: Wollnashorn bis 2, Säbelzahnkatze bis 2, Pfeifhase bis 3. **Fertig gemacht** (11. Dezember 2026): Aus einem Eistor (hoher Eisblock mit Höhlenöffnung und Eiszapfen, prop-icegate; die Blöcke davor fehlen, damit man es sieht) kommt ein Schmelzwasserbach, fließt in den See und auf einer anderen Seite in den Nebel hinaus (wie im Tal, Furten aus Steinplatten). Radius 15,5 (mit Bach so groß wie die Inseln). Wetter: Sonne, Schneefall, Nacht. Offen: Teratorn.

Tageszeit und Wetter: siehe 6d.5.

### 6d.5 Wetter und Tageszeit (entschieden 9. Dezember 2026, Andre)
**Kein Regen in der Eiszeit, dafür Schnee.** Wie überall: Wetter verändert nur Verhalten, Radien und Zeiten, es entscheidet nie, ob ein Tier da ist (5.6).

| Wetter | Karten | Allgemein |
|---|---|---|
| **Klar** (normal) | alle | wie gewohnt |
| **Schneefall** | Steppe, Wald, Gletscherrand, Tal | **leiser:** Krach reicht halb so weit (wie Regen auf den Inseln); **Neuschnee deckt den Harsch zu**, er knirscht nicht mehr; **Futter duftet weniger weit** (eingeschneit); Spuren verwehen, nur frische sind zu sehen |
| **Nebel** | Tal, Küste, Wald | wie auf den Inseln: Tiere nur als Umrisse, scheue sehen Ivy später |
| **Klarer Frost** | Steppe, Küste, Gletscherrand | **lauter:** Krach reicht weiter, Harsch knirscht lauter; **Atemwolken** steigen über Tieren hinter Felsen auf und verraten sie |
| **Nacht** (Polarlicht) | alle | Licht nur um Ivy; Beutetiere ruhiger, Raubtiere aktiver |

| Art | Schneefall | Nebel | Klarer Frost | Nacht |
|---|---|---|---|---|
| **Mammut** | Gras knapp: Futter lockt schneller aus der Herde; Herde dicht, Rücken zum Wind | eins trompetet alle paar Sekunden (so findet man sie) | hört Ivy früher, Kreis kommt schneller | schläft im Stehen, Kreis und Futterspur wirken langsamer |
| **Wollnashorn** | Tiefschnee bremst: stürmt kürzer, Krach reicht weniger weit | sieht Ivy spät, stürmt aus kürzerem Abstand, Ansage kürzer | scharrt länger, Ansage deutlicher | döst, Ansage länger |
| **Riesenhirsch** | sieht im Schneetreiben schlecht, flieht später | flieht später | hört alles, flieht früher (Sohlen wichtiger) | kommt zum Grasen ins Offene |
| **Säbelzahnkatze** | **schwerer:** Spuren verwehen, nur das letzte Stück ist frisch; döst dafür länger | pirscht näher, Raubtier-Reichweite kleiner | Atemwolke verrät den Felsen | **schwerer:** pirscht zwischen den Felsen statt zu dösen; Spuren immer frisch |
| **Riesenpfeifhase** | bleibt länger im Bau (längere Pause) | sieht Ivy später | hört den Harsch, pfeift früher | schläft im Bau, nur in der Dämmerung draußen (Vorschlag) |
| **Labradorente** | **leichter:** Löcher frieren von selbst zu | – | Löcher frieren zu, aber sie hackt neue auf | sitzt schlafend am Ufer |
| **Riesenalk** | Kolonie rückt zusammen, Wächter schaut in den Wind und dreht sich seltener | Wächter sieht nur nah | hört den Kies weiter | Wächter döst ab und zu ein (Augen zu = sicheres Fenster) |

**Stand Nacht** (gebaut 11. Dezember 2026, ?weather=night): auf allen Eiszeit-Karten möglich (wie auf den Inseln etwa jede vierte Lichtung, nie die erste). Dunkel mit Lichtkreis um die Antenne, Nebelrand mit abgedunkelt; statt Glühwürmchen ein weiches grünes Polarlicht, das langsam über den Schnee wandert (vorgemaltes Bild, src/weather.js). Eigener Funkspruch (nightIce). Mammut: schläft im Stehen (z), merkt Ivy später (×0,8), steht länger still. Wollnashorn: Ansage ×1,5. Säbelzahnkatze: döst kaum (×0,4), jagt also mehr. Pfeifhase: länger im Bau (×1,6). Alle: sehen Ivy später (NIGHT_SEE). Riesenhirsch: zieht zum Grasen weit ins Offene (Umkreis ×3, weg von den Weiden), grast länger. Labradorente: klettert zwischendurch aufs Eis und schläft am Lochrand (z, 12–18 s, alle 8–14 s Schwimmen); schlafend merkt sie Ivy erst halb so weit, Krach oder Bewegung in der Nähe weckt sie, dann taucht sie ab: Zeit zum Schollen-Schieben. Riesenalk: döst an Land (z), weicht erst bei ×0,75 Abstand aus; Angeln weckt ihn (einen Wächter gibt es im gebauten Fang nicht). Mammut-Kreis (×0,6) und Weg zum Futter (×0,7) sind nachts langsamer.

**Stand Schneefall** (gebaut 11. Dezember 2026, ?weather=snow): auf Steppe, Tal und Gletscherrand (Wald fehlt noch); im Durchlauf so oft wie Sonne (wie Regen auf den Inseln), Karte mit Schneewolke, Loch an der Reling hell verschleiert. Aussehen (`Snow` in `src/weather.js`): langsam schaukelnde Flocken, dünner heller Schleier, leichte Wolkenschatten. Funkspruch beim ersten Mal (snow). Für alle: Krach halb so weit (wie Regen), Geröll knirscht nicht (Neuschnee), Ivys Fußstapfen verwehen schneller (×0,35), Futter duftet weniger weit (×0,7, SNOW_SMELL), Wetterfest-Bonus zählt auch. Mammut: Herde steht dichter (Umkreis ×0,55), eilt schneller zum Gras (×1,35). Wollnashorn: Ansturm kürzer (Nachlauf ×0,4) und langsamer (×0,8). Riesenhirsch: sieht schlechter (×0,7), flieht also später. Säbelzahnkatze: döst länger (×1,6); verwehende Katzenspuren gibt es nicht, weil sie im gebauten Fang keine Spuren hat. Pfeifhase: länger im Bau (×1,6). Labradorente: alle 22–32 s (erstes Mal nach 12–18 s) friert ein offenes Loch von selbst zu, nie das letzte und nie eins mit Ente (zählt wie zugeschoben; ein Mammut an der Tränke tritt es wieder auf; Funk duckFreeze). Riesenalk: Küste hat keinen Schneefall.

**Nadelwald gebaut** (11. Dezember 2026, Look C „Dunkle Taiga“, Andre; Entwürfe stil-tests/eis-wald.cjs A Verschneit, B Lärchengold, C Dunkle Taiga, D Birken): maps/taiga.cjs, ?map=taiga, 4 Varianten. Moosboden mit wenigen Schneeflecken, 11 Fichtenwäldchen mit Lichtungen dazwischen, Schnee unter den Wäldchen (Spuren), Beerensträucher (der Riesenhirsch verfängt sich darin wie in den Weiden), umgestürzte Stämme, bemooste Findlinge (Dösplätze der Katze). Statt eines zugefrorenen Bachs (Entwurf) wie im Tal ein Bach durch einen eckigen Waldweiher: der Weiher ist das Eis mit den Löchern (die Enten brauchen einen See). Rand: dichter Fichtenwald, Nebel. Tiere: 2 Riesenhirsche, 2 Labradorenten, 1 Säbelzahnkatze (HABITAT taiga). Wetter: Sonne, Schneefall, Nebel, Nacht.

**Kartengröße** (Andre, 11. Dezember 2026: der Gletscherrand wirkte kleiner als die Inseln): Die Inselkarten haben im Mittel etwa 680 Landkacheln, Gletscherrand (560–670), Tal (500–630) und Wald waren kleiner. Radius jetzt Gletscherrand 15, Tal 16, Wald 16,5 (alle Varianten 590–730).

**Stand Nebel** (gebaut 11. Dezember 2026, ?weather=fog): im Tal und an der Küste (Wald fehlt noch), derselbe Nebel wie auf den Inseln (um Ivy klar, weiter weg dicht, Tiere nur als Umrisse) und derselbe Funkspruch. Für alle: sehen Ivy später (FOG_SEE ×0,7; Mammut-Kreis, Hirsch, Pfeifhase, Ente, Alk, Säbelzahnkatze nach vorn). Mammut: trompetet alle 6–10 s (so findet man die Herde). Wollnashorn: scharrt erst näher (×0,7) und die Ansage ist kürzer (×0,7). Säbelzahnkatze: lauert näher an der Beute (×0,7), Beute wittert sie erst näher (×0,7).

**Klarer Frost: vorerst weggelassen** (Andre, 11. Dezember 2026): Die Tiere sind ohnehin nicht versteckt, die Atemwolken hätten nichts zu verraten.

**Charakter:** Schneefall ist das gemütliche Wetter (leise, weich, mehrere Arten leichter; schwerer nur Säbelzahnkatze und Futter). Klarer Frost ist das Gegenstück (laut, alle hören gut, dafür verraten Atemwolken die Verstecke). Die Nacht dreht die Raubtier-Seite um (Beute ruhig, Säbelzahnkatze wach).

**Aussehen:** Schneefall mit Flocken und einer dünnen weißen Schicht auf Tieren und Felsen; Frost mit hartem Licht, glitzernden Eiskristallen und Atemwolken bei allen Tieren; Nacht mit grünem Polarlicht am Himmel.

### 6d.6 Winterkleidung (entschieden 9. Dezember 2026, Andre; gebaut: Ivy Entwurf B2, Crew und Noah)
**Ivy und die Crew tragen in der Eiszeit dicke Winterkleidung.**
- **Wann:** auf allen Eiszeit-Lichtungen und an Bord der Arche während eines Eiszeit-Durchlaufs (Forscher an Deck, am Kartentisch, beim Ankommen). In der Zuflucht (Gegenwart) normale Kleidung; Prof. Noah bleibt dort und zieht sich nicht um.
- **Ivy bleibt erkennbar** (Vorschlag): Parka in Ocker statt der Weste (gleiche Farbe), Kapuze mit Fellrand oder Strickmütze, der Pferdeschwanz mit Korallen-Gummi schaut heraus, **Fliegerbrille** oben auf Mütze oder Kapuze, türkiser Schal (statt des türkisen Shirts), gefütterte Schneestiefel, Fäustlinge. Der **Rucksack mit Antenne** sitzt über dem Parka. Werkzeuge bleiben sichtbar (Futterbeutel in der Hand, Leise-Sohlen als Filzschuhe über den Stiefeln).
- **Crew:** jeder Forscher-Look (rA–rF, `src/looks.js`) bekommt eine Winterfassung in seiner Hauptfarbe (Parka/Mantel, Mütze, Schal), damit man ihn wiedererkennt. Auch die Porträts bekommen eine Winterfassung.
- **Vorgehen:** erst 4 Entwürfe für Ivy als Bild, Andre wählt; dann Bewegungen (Stehen, Laufen, alle Richtungen); dann die Crew.

### 6d.7 Endling: die letzte Höhlenbärin (entschieden 13. Dezember 2026, Andre; noch nicht gebaut)
Ersetzt das letzte Mammut als Eiszeit-Endling (Vorschlag unten, vielleicht später als zweiter Endling im Wechsel). Verworfen: Mammut-Matriarchin als Koloss (das Mammut ist schon das Kerntier der Eiszeit, ein größeres überrascht kaum).
- **Warum der Bär trotz „Weniger Riesen“ (6d.2):** Als normale Art bleibt er gestrichen. Endlinge zählen nicht als Art; er kommt nur als Einzelne zurück.
- **Eine kleine Höhlenexpedition in drei Räumen**, je Phase ein Raum, dazwischen ein Schnitt mit Abblenden. Die Höhle ist der Kontrast zu den offenen, hellen Eiszeit-Karten: eng, dunkel, nur Ivys Lichtkreis (wie die Nacht, 6c).
- **Hinweise vorher:** Kratzspuren an einer Felswand, ein Büschel Bärenhaar, eine **Höhlenmalerei mit einem Bären** (erzählt ohne Dialog, dass hier Menschen waren). Robo-Hund (optional): schnüffelt in der Höhle an Abzweigungen den richtigen Gang.
- **Ankunft:** Bergflanke am Gletscherrand, ein Schneesturm zieht auf. Riesige Kratzspuren am Höhleneingang. Prof. Noah: „Something big lives in there.“
- **Phase 1, Eingang (Dämmerlicht):** Die Bärin trottet vor dem Sturm in die Höhle. Ivy folgt den Tatzen im Schnee, dann im Schlamm. Ihr Brummen hallt aus der Tiefe (nur Stimmung, verrät den Gang nicht); den richtigen Gang zeigt das Merkspiel mit der Malerei (unten). Gesperrte Gänge enden an Geröll, man geht ohne Strafe zurück. Teil 1 nimmt Ivy beim Echo auf.
- **Phase 2, Gänge (dunkel):** Das Junge (ein Jährling vom letzten Jahr) ist vom Sturm aufgewacht und kann nicht wieder einschlafen. Es tapst unruhig herum und fiept in einer Nebenkammer. Es läuft Ivy hinterher, sie bringt es zur Mutter (wie das Ei beim Elefantenvogel). Die Mutter ruft Teil 2.
- **Phase 3, Schlafkammer = erster Koloss (6e):** Die Bärin liegt riesig in fester Pose zum Winterschlaf und atmet langsam. Ivy schleicht mit Leise-Sohlen heran und hält die Hand hin. Die Bärin brummt im Halbschlaf Teil 3.
- **Warum sie Ivy das Junge überlässt (Idee Andre):** Das Junge wird immer wieder wach und findet keinen Schlaf mehr. Die Mutter muss durchschlafen, sonst reichen ihre Reserven nicht durch den Winter, und ein waches Junge würde allein hinaus in die Kälte laufen. Also schiebt sie es mit der Schnauze zu Ivy. Phase 2 erklärt damit Phase 3. Dann Schnitt, ab nach Hause (wie beim Ei, 4.8).
- **In der Zuflucht:** Das Junge schläft endlich ein, z. B. beim Ankommen im Schneegehege, eingerollt (kleiner rührender Moment). Jede Jagd bringt ein Junges (wie die Eier).
- **Biologie (Spaß vor Genauigkeit):** Echt ist: Bären sind im Winterschlaf leichter zu wecken als z. B. Murmeltiere, jedes Aufwachen kostet viel Fettreserve, und Jährlinge überwintern oft noch mit der Mutter in der Höhle. Dass ein Junges danach nicht wieder einschlafen kann, ist nicht belegt, passt aber gut.
- **Größter Aufwand:** Höhlen-Optik (Boden, Wände, Eiszapfen, Malerei) als eigene Karte wie Madagaskar, Bärin und Junges mit allen Bewegungen, die feste Koloss-Pose in der Schlafkammer.
- **Aussehen Bärin gewählt (13. Dezember 2026):** A2, naturnah dunkelbraun mit steiler Stirn, gedrungen wie ein großer Grizzly (kürzerer Rumpf, hoher runder Schulterbuckel, schlanke Beine, hoher Bauch), als Endling 1,3-fach (`stil-tests/bear.cjs`, Blatt `bear-varianten.cjs`). Junges mit großem Kopf und großen Augen. Maul nur leicht offen, kurzer Unterkiefer, das Junge ohne Zähne.
- **Bewegungen abgenommen und in build-art (13. Dezember 2026):** Bärin idle, idleBack, walk, walkBack (Passgang), sniff (Kopf am Boden), call (Brummen), sleep (Koloss, atmet), sleepCall (Teil 3 im Halbschlaf), nudge (schiebt das Junge zu); Junges cubIdle, cubIdleBack, cubWalk, cubWalkBack, cubWhimper (fiept), cubJoy (hüpft), cubSleep. Vorschau `stil-tests/bear-animation.html`. Kein Hinlegen: Ivy kommt erst nach dem Schnitt in die Schlafkammer, da schläft sie schon.
- **Aussehen Höhle gewählt (13. Dezember 2026):** C2, dunkler kantiger Fels mit Facetten (passt zu den Eiszeit-Tieren), dazu Wurzeln, die von den Wandkanten hängen; Pfützen, Moos am Eingang, Knochen, rote Malerei (Mammut, Bär, Hirsch, Hände), Kratzspuren der Bärin, Schnee und Tageslicht am Eingang (`stil-tests/hoehle.cjs`, PICK). Wände als Blöcke: hinten hoch (Platz für die Malerei), vorn nur ein niedriger Rand, tiefer Fels einfach dunkel. Im Spiel dunkel wie die Nacht, nur Ivys Lichtkreis und Tageslicht am Eingang.
- **Neues Konzept (Andre, 16. Dezember 2026; ersetzt die Phasen oben und die gebauten Schritte 3–5):** Setting und Look der Höhle bleiben. Das alte Gameplay war zu dünn (Phase 1 und 2 nur laufen, Phase 3 wie schon oft), und die Bärin, die eigentlich schläft, sah man am Anfang. Jetzt geht es darum, **das Junge vor einer Säbelzahnkatze zu retten** und zur Mutter zurückzubringen; die Mutter sieht man erst in ihrer Kammer.
  - **Ankunft:** Ivy steht still. Das Junge tapst verloren durch den Sturm und flüchtet in die Höhle. Noah: „Oh nein, das Junge ist aufgewacht, es sollte doch bei seiner Mutter schlafen …“ Dann schleicht eine Säbelzahnkatze geduckt hinterher (Bilder gibt es schon, 6d.2), Ivy: „Da ist noch etwas …!“
  - **Phase 1, das Junge finden:** wie gebaut, nur folgt man den kleinen weißen Tatzen des Jungen. Merkspiel an der Gabelung bleibt. In den dunklen Gängen sieht man ab und zu zwei leuchtende Augen (die Katze ist schon da). **Teil 1:** Das Junge fiept, aus der Tiefe antwortet das Brummen der schlafenden Mutter; Ivy nimmt es an einer Stelle auf, wo es laut hallt. Am Ende sitzt das Junge in der Nebenkammer in der Falle, die Katze lauert davor.
  - **Fackel:** Noah: „Katzen fürchten Feuer!“ Kein Bastelsystem: In der Nähe eine alte Feuerstelle der Höhlenmenschen (passt zu den Malereien), dort zündet Ivy mit E eine Fackel an. Die Flamme sitzt in ihrer Hand wie der Futterbeutel (keine neuen Bögen für Ivy). Die Fackel vertreibt die Katze, wenn Ivy auf sie zugeht (sie faucht und flieht), und macht Ivys Lichtkreis größer. Nach der Rettung vertraut das Junge Ivy und **folgt ihr**.
  - **Phase 2, zur Mutter (folgen + Fledermäuse statt treiben, Andre):** Fledermäuse hängen an der Decke (sichtbar, z. B. in der Halle mit der Säule). Läuft Ivy ohne Leise-Sohlen darunter durch, fliegt der Schwarm auf, das Junge erschrickt und rennt ein Stück weg oder versteckt sich; Ivy holt es wieder. Drumherum, mit Sohlen drunter durch oder schnell: man muss überlegen.
  - **Phase 3, Höhepunkt in der Schlafkammer:** Erst hier sieht man die Bärin, riesig in ihrer Schlafpose. Das Junge kuschelt sich an sie, sie brummt im Schlaf (**Teil 2**). Die Fackel geht aus (sie brennt nur eine Weile), die Augen kommen zurück, die Katze schleicht heran. Die Bärin wacht auf, erhebt sich und **brüllt** (**Teil 3**), die Katze flieht. Sie legt sich wieder hin und schiebt Ivy das Junge zu (hier ist es nicht sicher, und sie muss durchschlafen); Ivy füttert es einmal, es folgt ihr, Schnitt, heim. Teil 2 und 3 liegen nah beieinander, fühlen sich aber verschieden an (Brummen gegen Brüllen; Andre: erst einmal so).
  - **Die Katze droht nur (Andre):** keine Strafe, verlieren kann man nicht. Sie erwischt das Junge nie; sie lauert, faucht, kommt näher, das Junge duckt sich ängstlich.
  - **Neue Bilder:** Bärin aufstehen, brüllen, wieder hinlegen; Junges ängstlich geduckt (zittert); Fledermäuse (klein, als Schwarm, an der Decke hängend und fliegend); Feuerstelle und Flamme. Katze und Ivy brauchen nichts Neues.
  - **Was vom Gebauten bleibt:** Karte, Merkspiel, Sturm, Dunkelheit, Tatzenspur (jetzt die des Jungen), Junges folgen, Füttern und Heimweg, Szene mit Kamera (`camFocus`). Wegfällt: die Bärin bei Ankunft und in Phase 1/2, das Treiben, Anschleichen und Hand hinhalten (Pose `offer` bleibt im Vorrat).
  - **Fledermäuse gewählt (Andre, 16. Dezember 2026):** Entwurf A, naturnah: braunes Fell, dunkle Flughäute, spitze Ohren, kleine Augen, **ohne Leuchtaugen** (die leuchtenden Augen im Dunkeln bleiben der Katze vorbehalten; Fledermäuse sieht man nur im Lichtkreis, mit der Fackel besser). `stil-tests/cavebat.cjs`, Entwürfe `cavebat-varianten.cjs`. Bewegungen hangIdle (48, pendelt), wake (12, zittert, lässt los, dreht sich im Fallen, breitet die Flügel), flyLoop (8); Vorschau `stil-tests/cavebat-animation.html`.
  - **Brüllen gewählt (Andre, 16. Dezember 2026): R2, aufgerichtet auf den Hinterbeinen** (`stil-tests/bear-roar-varianten.cjs`; verworfen R1 auf allen vieren, R3 nur Kopf hoch aus dem Liegen). Neue Bewegungen in `stil-tests/bear.cjs` (Vorschau `bear-animation.html`): wake (24, hebt im Liegen den Kopf, Augen gehen auf), rise (24, aus der Hocke hoch), rear (48: steigt auf, brüllt mit zitterndem Kopf und Krallen in der Luft, fällt zurück auf alle viere), lieDown (24, sinkt in die Hocke, rollt sich ein; Ende = sleep). Noch nicht in build-art (erst nach Abnahme).
  - **Junges geduckt (Entwurf, 16. Dezember 2026):** cubCower (24) in `stil-tests/bear.cjs`: duckt sich tief, Kopf eingezogen, große ängstliche Augen (Pupille oben, Braue innen hoch), zittert, wimmert ab und zu. Fackel und Feuerstelle: 4 Entwürfe in `stil-tests/torch-varianten.png` (A Ast mit Fellwickel, B Knochenfackel, C Kienspan-Bündel, D Birkenrinde), Feuerstelle für alle gleich (Steinring, Asche, Knochen, letzte Glut, 2 angelehnte Fackeln). **Gewählt (Andre, 16. Dezember 2026): A, Ast mit Fellwickel.** Schritt A damit fertig: in build-art sind bear wake/rise/rear/lieDown/cubCower, cavebat hangIdle/wake/flyLoop, prop-torch (12, Flackern), prop-torchoff, prop-hearth, prop-hearthlit (12) (nicht committet).
  - **Schritt B gebaut (16. Dezember 2026, nicht committet), `src/caveBear.js`:** Die Bärin schläft von Anfang an in der Mulde. Ankunft (gut 15 s, Ivy steht still): Das Junge tapst von links durch den Sturm, bleibt verloren vor Ivy stehen, fiept, schaut sich um (Noah: „Oh nein, das Junge ist aufgewacht …“), rennt in die Höhle und durch den offenen Gang in seine Kammer; kleine Tatzen im Schnee, drinnen weiß, nach 300 px abgetreten (verrät den Gang nicht). Sobald es im Höhlenmund ist, schleicht die Säbelzahnkatze (stalk) hinterher (Ivy: „Da ist noch etwas …!“, Noah: „…Ivy. Nicht bewegen.“); ist sie drin, darf Ivy laufen (Noah: „Eine Säbelzahnkatze! … Folg seinen Tatzen, Ivy. Schnell!“). Phase 1: Merkspiel und Geröll wie gehabt; in den dunklen Gängen leuchten ab und zu zwei Augen auf (6–11 s, 210–320 px vor Ivy, blinzeln, erlöschen, wenn sie hingeht; Ivy einmal: „Da hinten … zwei Augen!“). Das Junge sitzt geduckt (cubCower) in der Nebenkammer, die Katze lauert im Zugang (im Dunkeln nur ihre Augen), faucht, wenn Ivy nah kommt, und lässt sie nicht vorbei. Teil 1: gleich hinter der Abzweigung hallt es (blaue Hallringe am Boden): Das Junge fiept, 0,9 s später antwortet das Brummen der Mutter aus der Tiefe (zweimal = Fenster), Ivy nimmt es dort auf. Danach Modus 'trap' (Noah: „Der erste Teil ihres Rufs!“, Ivy: „Die Katze lässt das Kleine nicht raus!“), weiter mit Schritt C. Teile der alten Phase 3 (Szene mit Kamera, Schlafkammer, Füttern, Folgen) ruhen im Code bis Schritt E. Test: `?map=cave&bear=find` (ohne Ankunft) oder `bear=echo` (Ivy an der Abzweigung). **Nachbesserung (Andre, 16. Dezember 2026):** Tiere langsamer und kürzere Wege (beide tauchen rechts unterhalb von Ivy aus dem Schneetreiben auf, zwischen Aufzug und Höhlenmund, statt von links über das ganze Bild zu laufen; das Junge tapst und rennt gemächlich, die Katze startet 1,6 s nachdem es losrennt und schleicht langsam in den Höhlenmund). Die Katze ist beim Aufnehmen nicht zu sehen: Die hallende Stelle liegt jetzt am Anfang der Gänge, die Katze ist bis dahin nur als Augen im Dunkeln da; erst nach Teil 1 schleicht sie aus der Tiefe der Gänge zur Kammer und legt sich davor auf die Lauer (Ivy: „Da! Die Katze schleicht zum Kleinen!“). Katze erst 6,5 s nach dem Losrennen des Jungen (Andre: nicht direkt dahinter). Augen im Dunkeln alle 5–9 s überall in den Gängen außer nah an der hallenden Stelle (vorher sperrte der Hallbereich fast alle Gänge). Der Aufnahme-Ring bleibt stehen, sobald man das Brummen einmal gehört hat (pulsiert nur beim Brummen). Kein Funk mehr an der Gabelung (Andre: darauf kommt der Spieler selbst), beim Geröll nur noch Ivys „Geröll! Dieser Gang ist verschüttet.“
  - **Schritt C gebaut (17. Dezember 2026, nicht committet):** Vorher noch: Katze 4,5 s nach dem Jungen; nach Teil 1 erst 1,6 s Stille, dann schleicht sie von ganz hinten aus den Gängen (gangs[7]) langsam zur Kammer (Andre: kam zu schnell). Alte Feuerstelle der Höhlenmenschen in der Nische mit den Knochen (`spots.cave.hearth`, Bilder prop-hearth / prop-hearthlit mit nur noch einer angelehnten Fackel); ihre letzte Glut glimmt im Dunkeln. Liegt die Katze auf der Lauer, funkt Noah: „Katzen fürchten Feuer. In dieser Höhle haben früher Menschen gewohnt … vielleicht gibt es irgendwo eine alte Feuerstelle.“ An der Feuerstelle E (Aktionskarte „Fackel anzünden“, eigenes Symbol): Feuer brennt, Ivy hält die Fackel in der vorderen Hand, vom Körper weg geneigt (sonst verschwindet die Flamme vor dem orangen Anorak), der Futterbeutel ist solange weg. Lichtkreis 1,55-mal so groß, warmes Licht (additives Orange) und leichtes Flackern (src/weather.js, `torchLight()`). Geht schon vor Teil 1. Mit Fackel 250 nah an die lauernde Katze: Sie faucht noch einmal und rennt tief in die Gänge (Ivy: „Sie rennt weg!“, Noah: „Das Kleine vertraut dir jetzt. Bring es zu seiner Mutter!“). Das Junge freut sich kurz und folgt Ivy über ihre Spur (wie die Tiere in der Schlange). Test: `?map=cave&bear=trap`. **Nachbesserung (Andre, 17. Dezember 2026):** Noah sagt nur noch „Durchsuche die Höhle. Vielleicht findest du etwas, um sie zu verjagen.“; erst an der Feuerstelle (230 nah) Ivy: „Eine alte Feuerstelle … und da lehnen Fackeln!“, Noah: „Katzen fürchten Feuer. Zünd eine an!“. Flackern viel subtiler. Nach der Flucht der Katze bleibt das Junge geduckt in der Kammer (Noah: „Das Kleine zittert noch. Geh zu ihm.“); erst wenn Ivy die Kammer betritt, freut es sich und folgt ihr. **Weniger Funk (Andre: kamen zu langsam, man war ihnen voraus):** nur noch je eine Zeile: Noah „Durchsuche die Höhle. Vielleicht findest du etwas, um sie zu verjagen.“, Ivy an der Feuerstelle „Eine alte Feuerstelle … mit Fackeln!“, Ivy „Sie rennt weg!“, Noah in der Kammer „Es vertraut dir. Bring es zu seiner Mutter!“; weggefallen: Fauchen-Funk, „Die Fackel brennt“. Folgen ohne Zappeln: Abstand zwischen Losgehen und Stehenbleiben, dreht sich im Stehen nur, wenn Ivy deutlich auf der anderen Seite ist, rutscht an Wänden entlang.
  - **Schritt D gebaut (17. Dezember 2026, nicht committet), `src/caveBats.js`:** Zwei Gruppen mit je 5–6 Fledermäusen hängen an der Decke (90–105 px über dem Boden, Kot am Boden verrät die Stelle, nur im Lichtkreis zu sehen): in der Halle über dem Durchgang nördlich der Felssäule (südlich außen herum ist frei) und über dem engen Gang danach (dort nur mit Leise-Sohlen). Läuft Ivy ohne Leise-Sohlen darunter (Abstand 62 am Boden), zittern sie, lassen los und flattern auseinander (Fledermaus-Töne), nach 13 s hängen sie wieder. Folgt das Junge und ist nah genug, erschrickt es und rennt 150–250 px auf Ivys Spur zurück, duckt sich und fiept, bis Ivy es holt (80 nah), dann folgt es wieder. Funk je einmal: Ivy „Da oben hängen Fledermäuse … ganz viele.“, Noah „Die Fledermäuse haben das Kleine erschreckt! Hol es zurück.“ Test: `?map=cave&bear=saved`. **Nachbesserung (Andre, 17. Dezember 2026):** Durchkommen nur mit Leise-Sohlen: dritte Gruppe über dem Durchgang südlich der Säule (kein Weg außen herum); das erschrockene Junge rennt auf Ivys Spur zurück, bis es deutlich hinter den Fledermäusen ist (nur solange der Weg frei ist, sonst duckt es sich, wo es ist); die Fledermäuse hängen schon nach 4,5 s wieder, also scheucht man sie ohne Sohlen beim nächsten Versuch wieder auf. Abholen: einfach hingehen. **Zwei Schwärme mit Rastplatz (Andre, 17. Dezember 2026):** Ablauf: Sohlen an → durch Schwarm 1 (Halle, beide Durchgänge an der Säule) → hinter der Halle kurz warten, bis die Sohlen aufgeladen sind → mit Sohlen durch Schwarm 2. Dafür ist die Schlafkammer 400 px weiter nach rechts gerückt (`maps/cave.cjs`: ROOMS.sleep, Mulde, Knochen, Stalagmiten, Pfützen; Gänge mit 4 neuen Punkten bis 1200), Schwarm 2 hängt im neuen langen Gang (gangs[10]); 5 s Sohlen reichen nicht für beide. Erschrickt das Junge bei Schwarm 2, rennt es nur bis zum Rastplatz gleich hinter der Halle (`bats.safe`, zwischen gangs[6] und [7]), nicht wieder unter Schwarm 1. Getestet: mit Sohlen durch Schwarm 1 ohne Aufschrecken, Schwarm 2 schreckt nach Ablauf auf, das Junge duckt sich am Rastplatz. **Nachbesserung (Andre, 17. Dezember 2026: Start zu nah, Junges im Dauerschreck, untere Gruppe unnötig):** Die dritte Gruppe südlich der Säule ist weg; stattdessen ist die Felssäule größer (`PILLAR` in `maps/cave.cjs`, Radius 96) und schließt den Weg südlich ganz, es bleibt nur der Durchgang nördlich unter Schwarm 1. Erschrickt das Junge bei Schwarm 1, rennt es zurück bis an den Gangpunkt vor der Halle (gangs[1]) und wartet dort, man muss ein paar Schritte zurück. Nach dem Abholen ist es 3 s lang ruhig (`CALM_T`) und erschrickt in der Zeit nicht wieder (vorher erschrak es gleich wieder). Klemmt das Junge an einer Ecke, probiert es gedrehte Richtungen (`cubStep`). Test `?bear=saved` startet jetzt an gangs[1], weiter weg von den Fledermäusen. Getestet: ohne Sohlen schreckt Schwarm 1, mit einmal Sohlen kommt man durch Schwarm 1 und Schwarm 2 schreckt (Junges duckt sich am Rastplatz), mit Sohlen, Warten und nochmal Sohlen kommt man durch beide. **Nachbesserung 2 (Andre, 17. Dezember 2026: Schwarm 1 zu nah an der Kammer, beim zweiten Mal rannte das Junge nicht weg):** Die Kammer des Jungen liegt jetzt am ersten Gangknick (`ROOMS.cub` P(160,-245), Zugang von gangs[1]), gut 400 px vor Schwarm 1; Katze lauert und flieht über gangs[1]. Das Junge erschrickt auch, wenn es an Fledermäuse herankommt, die noch fliegen oder gerade zurückkehren (`BAT_NEAR` 100): wer es abholt und gleich weiterläuft, kommt nicht mehr durch, man wartet, bis sie wieder hängen, und geht mit Sohlen. Fluchtweg nicht mehr über Ivys Spur (brach an Wänden früh ab), sondern über die Gangpunkte bis zum Rastplatz (`safe.seg`); Rastplatz 1 kurz hinter der Abzweigung zur Kammer. Getestet: Aufschrecken, Abholen, sofort weiter → erschrickt erneut und rennt zum Rastplatz; Sohlen zweimal → durch beide; Sohlen einmal → Schwarm 2 schreckt, Junges am Rastplatz 2. **Nachbesserung 3 (Andre, 17. Dezember 2026: das Junge rannte an eine Kante und zappelte):** Das Junge lief immer in gerader Linie aufs Ziel und rutschte an Wänden entlang; an Kanten wechselte es dabei jedes Bild die Richtung. Jetzt sucht es, sobald es anstößt, einen Weg um die Wand herum (Breitensuche auf 10-px-Gitter, `findRoute`) und läuft ihn ab; ohne Weg bleibt es ruhig stehen. Getestet: aus der Kammer zu Ivy im Gang, um die Säule herum, zurück in die Kammer, jeweils ohne Zappeln.
  - **Endling-Lichtungen ohne Begleiter und ohne Pfeil zur Plattform (Andre, 17. Dezember 2026, nicht committet):** kein Robo-Papagei oder -Hund, kein F-Knopf (Platzhalter `NO_ROBO` in `ClearingScene.js`), kein Randpfeil zum Aufzug.
  - **Schritt E gebaut (17. Dezember 2026, nicht committet), Phase 3 in `src/caveBear.js` (`startP3`, `updateP3`, `cubP3`):** Kommt Ivy mit dem folgenden Jungen in die Schlafkammer (Junges 430 nah an der Mulde), rennt es zur Mutter, hüpft vor Freude und kuschelt sich an (`cubSleep` vor ihrem Kopf). Ivy: „Da ist sie … riesig!“, Noah: „Hör mal, sie brummt im Schlaf. Nimm es auf!“ Sie brummt alle 2,5–4 s (sleepCall), Aufnahme bis 250 nah = **Teil 2**. Danach geht die Fackel aus (Ivy hält den erloschenen Stab `prop-torchoff`, Licht wird klein; „Der zweite Teil!“ / „Oh nein … meine Fackel geht aus!“). 2,6 s später schleicht die Katze aus dem Gang herein (im Dunkeln nur die Augen) und lauert zwischen Eingang und Jungem; das Junge wacht auf, duckt sich, fiept („Die Augen … sie ist zurück!“). 1,6 s später weckt das Fiepen die Mutter: wake → rise → rear (aufgerichtet brüllen; Flusspferd und Nashorn tief gestimmt, eigener Ton später), dazwischen 1,3 s Pause, so oft, bis Ivy aufnimmt (während der Aufnahme hält sie das Brüllen); die Katze weicht bei jedem Brüller ein Stück zurück. Brüllend ist die Bärin auch außerhalb von Ivys Licht zu sehen. **Teil 3** aufgenommen: die Katze flieht („Der letzte Teil ihres Rufs!“ / „Die Katze rennt weg!“), die Mutter legt sich hin (lieDown), schläft kurz, schiebt das Junge zu (nudge): „Sie schiebt mir ihr Junges zu!“ / „Hier ist es nicht sicher, und sie muss den Winter durchschlafen. Kümmere dich um das Kleine!“ Ivy legt Futter hin, das Junge frisst, folgt (Wegsuche wie in Phase 2), nach 3,2 s Schnitt, Ivy und Junges auf der Plattform, heim. Test `?map=cave&bear=mom` (vor der Schlafkammer, Junges folgt). Getestet: ganzer Ablauf in Spielzeit bis zum Schnitt, gut 30 s ab Ankunft in der Kammer. Noch offen: Spur und Endling-Karte, Junges in der Zuflucht (schläft eingerollt ein), eigene Töne.
  - **Spur und Endling-Karte in der Eiszeit gebaut (17. Dezember 2026, nicht committet):** Die Spur gibt es jetzt auch in der Eiszeit, gleiche Regeln wie auf den Inseln (ab der 2. Wahl eine Karte mit Hinweis, nach 3 Hinweisen die Endling-Karte an der Reling, danach heim). Hinweise der Bärin, immer in dieser Reihenfolge (`stil-tests/baer-hinweise.cjs`, Entwurf zum Abnehmen `baer-hinweise.png`): **Kratzspuren** (Felsblock mit Schneekappe, vier tiefe Furchen, Haare darin), **Haarbüschel** (dunkelbraun, an einem kahlen Zweig im Schnee), **bemalter Stein** (Platte mit rotem Bären und einer Hand: hier waren Menschen). Funk beim Finden: „Kratzspuren … mitten im Fels!“, „Fell! Dick und braun.“, „Jemand hat einen Bären auf den Stein gemalt!“ / Noah „Die Menschen der Eiszeit kannten sie. Ihre Höhle muss in der Nähe sein.“ Endling-Karte „Die letzte Höhlenbärin“, Bärenhöhle (Umriss der Bärin, `icon-bear`). Code: `CLUE_SETS` und `cluesNow(biome)` in `src/clue.js` (Lichtung nimmt die Spur ihres Bioms, Reling und Tank die des gewählten), `endlingCard()` je Biom, eigene Texte `clueAllBear`, `arkEndlingBear`, `endlingCardNameBear`. Test: `?ark=deck&clues=3&biome=iceage`, Hinweis auf einer Testkarte `?map=steppe&clue`. Noch offen: Junges in der Zuflucht (Gehege, Tierbuch-Eintrag, +1 Platz), bis dahin wird es nicht gespeichert; Duftmarke (Lemur) hebt Hinweise auch über den Biomwechsel auf.
  - **Fackellicht (Andre, 16. Dezember 2026):** warm (orange-gelb statt neutral) und leicht flackernd (Radius und Helligkeit zittern unregelmäßig).
  - **Bauschritte neu:** A Bilder (Bärin aufstehen/brüllen/hinlegen, Junges geduckt, Fledermäuse, Feuerstelle und Fackel; Entwürfe zum Auswählen) · B Ankunft (Junges und Katze laufen hinein) und Phase 1 (Tatzen des Jungen, Augen im Dunkeln, Teil 1 am Hall, Junges in der Falle) · C Fackel (Feuerstelle, größerer Lichtkreis, Katze vertreiben, Junges folgt) · D Phase 2 Fledermäuse · E Phase 3 (Kuscheln + Teil 2, Fackel aus, Katze kommt zurück, Bärin brüllt + Teil 3, Übergabe, heim) · dann wie bisher Spur und Endling-Karte, Junges in der Zuflucht, eigene Töne (Brummen, Brüllen, Fiepen).
- **Bauschritte (alt, vor dem neuen Konzept):** 1 Bärin und Junges mit allen Bewegungen (erledigt) · 2 Höhlenkarte mit drei Räumen (Eingang, Gänge, Schlafkammer) und Ankunft am Höhleneingang · 3 Phase 1 Eingang (folgen, Echo aufnehmen) · 4 Phase 2 Gänge (waches Junges folgt Ivy zur Mutter) · 5 Phase 3 Schlafkammer (Koloss, Hand hinhalten, Teil 3, sie schiebt das Junge zu, Schnitt, heim) · 6 Spur (Kratzspuren, Bärenhaar, Höhlenmalerei) und Endling-Karte an der Reling · 7 Junges in der Zuflucht (schläft im Schneegehege ein) · 8 eigener Ton fürs Brummen.
- **Schritt 2 gebaut (13. Dezember 2026, nicht committet):** Höhlenkarte `maps/cave.cjs` (`?map=cave`), von Hand angelegt, nicht aus dem Insel-Baukasten. Von links nach rechts: Bergflanke mit dem Aufzug, ringsum Felsen mit Schnee obendrauf (Andre: nicht abgeschnitten); Tatzenspur der Bärin, in der Höhle weiße Tatzen (Restschnee von draußen) → Höhlenmund mit riesigen Kratzspuren → **Raum 1 Eingang** (Moos, Tageslicht; drei gewundene Gänge nach rechts, alle führen zu den Gängen. **Je Durchlauf sperren zwei Geröllwände** in der Mitte zweier Gänge, offen ist ein zufälliger (Andre: nur geradeaus wäre zu einfach, so weiß man auch beim zweiten Mal nicht, welcher Weg der richtige ist). Von der Gabelung aus liegen die Wände im Dunkeln; `?cave=up|right|down` zum Testen, `plugs` in der Karte, `branches[].ok` setzt die Szene) → **Raum 2 Gänge** (gewunden, Nebenkammer des Jungen oben, Nische mit Knochen unten) → **Raum 3 Schlafkammer** (Mulde der Bärin, Malerei an der Rückwand: Mammut, Bär, Hirsch, Hände; Kratzspuren). Alles zusammenhängend begehbar, die Schnitte der Phasen setzen Ivy an `spots.cave.start`. Felswände als Bildstreifen je Diagonale mit eigener Tiefe (`walls`), Stalagmiten, Knochen, Schneewehen als Objekte. Dunkelheit wie die Nacht, aber nach Tiefe: draußen hell, im Eingang Dämmerlicht, ab den Gängen dunkel (`spots.cave.light`, src/weather.js `Night`). Ivy in Winterkleidung, Eiszeit-Musik. Plätze für die nächsten Schritte in `spots.cave` (Gabelung und Gänge mit `ok`, Gänge-Weg, Nebenkammer, Mulde, Weg der Bärin bei der Ankunft). Noch ohne Bärin; Schneesturm draußen kommt mit Schritt 3.
- **Merkspiel an der Gabelung (Idee Andre, gebaut 13. Dezember 2026, nicht committet):** Draußen an der Felswand neben dem Höhlenmund eine Malerei: Bär mit einem Zeichen darüber (drei Punkte, zwei Punkte, Ring oder Zickzack, je Durchlauf zufällig). An jedem der drei Gangeingänge steht ein bemalter Stein mit einem sehr ähnlichen Bild; nur der am offenen Gang zeigt genau dasselbe Zeichen. Steine statt Wandmalerei, weil die Wände an der Gabelung nur niedrige Ränder sind. **Entschieden (Andre, 13. Dezember 2026):** Den Weg zeigt nur die Malerei. Das Brummen der Bärin bleibt als Stimmung, hallt aber unbestimmt aus der Tiefe und verrät den Gang nicht.
- **Schritt 3 gebaut (15. Dezember 2026, nicht committet):** Phase 1 in `src/caveBear.js` (gleiche Schnittstelle wie der Elefantenvogel, `MAPS.cave.endling = 'bear'`). Ankunft: Die Bärin schnuppert draußen im Schnee vor dem Höhlenmund, Ivy steht still („Nicht bewegen“), die Bärin brummt einmal und trottet in die Höhle, durch den offenen Gang bis an den Anfang der Gänge (außer Sicht); dann funkt Noah „Sie ist vor dem Sturm in die Höhle geflüchtet“. Draußen Schneesturm (src/weather.js `Snow` mit Stärke nach Ort, im Höhlenmund flaut er ab). Unterwegs hallt ihr Brummen aus der Tiefe (mit Echo, ohne Richtung). Funk an der Gabelung („Welcher Stein sieht genauso aus wie die Malerei draußen?“) und an einer Geröllwand („Zurück zu den Steinen“), je einmal. Am Ende des offenen Gangs wartet sie; ist Ivy nah, brummt sie immer wieder, solange sie brummt, nimmt Ivy mit E auf (Ring mit drei Teilen wie beim Elefantenvogel). Danach trottet sie durch die Gänge in die Schlafkammer und schläft (Platzhalter bis Schritt 4/5). Brummen vorerst ein tief gestimmtes Flusspferd mit Hall (eigener Ton: Schritt 8).
- **Nachbesserung 15. Dezember 2026 (Andre):** Höhle viel dunkler (ab dem Eingang, an der Gabelung fast schwarz bis auf Ivys Lichtkreis); die Sperren waren zu leicht zu sehen: jetzt eine Engstelle im Gang, dort nur 1–2 Felsbrocken, die aussehen wie gewöhnliche Wand (dunkle Oberseite, keine hellen Steine). Drinnen eilt die Bärin schneller als Ivy weiter, damit man nicht sieht, in welchen Gang sie geht.
- **Phase 2 und 3 festgelegt (Andre, 15. Dezember 2026):** Damit es nicht wie das Ei wird, schiebt man das Junge nicht. Es ist scheu: Kommt Ivy nah, hüpft es ein kurzes Stück weg, und zwar in die Richtung, in die Ivy sich ihm genähert hat (es weicht vor ihr aus). So treibt Ivy es **die ganze Strecke** von der Nebenkammer bis zur Mutter. **Übergabe in Phase 3:** Hat die Bärin das Junge zu Ivy geschoben, füttert Ivy es einmal, danach folgt es ihr (dann Schnitt, heim). **Schritt 4 gebaut (15. Dezember 2026, nicht committet):** Nach Teil 1 eilt die Bärin ans Ende der Gänge und wartet dort unruhig (schaut zurück, schnuppert, ihr Brummen hallt). Das Junge sitzt in der Nebenkammer und fiept (Ton vorerst ein tiefer gestimmter Pfeifhase); kommt Ivy in die Nähe, funkt Noah „Es ist scheu, treib es zu seiner Mutter“. Es hüpft nur auf den Mittellinien von Nebenkammer und Gängen (Graph), an Abzweigen in die Richtung, die am besten von Ivy wegführt; sitzt es an einem Wegende fest, huscht es an ihr vorbei. Bei der Mutter freut es sich, sie brummt wieder, Ivy nimmt Teil 2 auf. Dann Schnitt (abblenden): Bärin und Junges schlafen in der Mulde, Ivy steht am Eingang der Schlafkammer (`spots.cave.start.sleep`). Test: `?map=cave&bear=cub` (gleich Phase 2). Für „Hand hinhalten“ in Phase 3 bekommt Ivy eine eigene Animation (Winterkleidung). Wenn in Phase 3 etwas schiefgeht (ohne Sohlen oder zu schnell), windet sich die Bärin im Schlaf und brummt ein wenig, und es erscheint der weiße Ring, den aufmerksame Tiere schon haben. Verlieren kann man dabei nicht.
- **Schritt 5 gebaut (15. Dezember 2026, nicht committet):** Nach dem Schnitt funkt Noah „Pst, sie schläft tief. Schleich dich mit den Leise-Sohlen an und halt ihr die Hand hin.“ Ohne Leise-Sohlen hört die Bärin Ivys Schritte (bis ~330 Bildpunkte): Sie windet sich im Schlaf, brummt leise, darüber läuft der weiße Aufmerksamkeits-Ring ab (5 s, dieselbe Zeichnung wie bei den Tieren, `drawAlertRing`), solange geht nichts. Leise und nah: Aktionskarte „Hand hinhalten“, Ivy geht in die Hocke und streckt die Hand vor (neue Pose `offer`, 48 Bilder, ab Bild 16 Schleife, in Winterkleidung). Nach gut 2 s brummt sie im Halbschlaf (sleepCall), Ivy nimmt Teil 3 auf. Dann schiebt sie das Junge mit der Schnauze zu (nudge), es tapst zu Ivy und fiept; Ivy legt Futter hin (auf der Höhlenkarte Beeren statt Gras), es frisst, folgt ihr ein paar Sekunden, dann Schnitt: Ivy und das Junge auf dem Aufzug, heim. Das Junge wird erst mit Schritt 7 in der Zuflucht gespeichert. Test: `?map=cave&bear=sleep`.
- **Nachbesserung Phase 2 und 3 (Andre, 15. Dezember 2026):** Kein Schnitt mehr zwischen Phase 2 und 3 (Ivy wurde versetzt): Nach Teil 2 gehen Mutter und Junges voraus in die Mulde und legen sich hin, sobald Ivy außerhalb ihres Lichtkreises ist (kein Hinlegen-Bild). Phase 2 war zu einfach (nur ein enger Gang): **Halle mit Felssäule** mitten in den Gängen (Vorschlag D, Andre). Das Junge weicht jetzt frei auf dem Boden aus statt auf festen Linien, von allen Richtungen nah an „weg von Ivy“ die, auf der es am weitesten kommt; so läuft es um die Säule herum und gerät auch in Nische und Nebenkammer (Sackgasse: es huscht an Ivy vorbei). Richtung Gabelung läuft es nicht zurück. Verworfen: Erschrecken ohne Leise-Sohlen (versteht man nicht), allein gelassen zurücklaufen (passiert kaum).
- **Szene nach Teil 2 (Andre, 15. Dezember 2026: der Übergang kam zu schnell):** Ivy steht still, die Kamera schwenkt sanft zu den beiden Bären (`camFocus`), die Höhle bleibt dunkel, nur die Bären sind etwas heller (`nightFx.soft`). Das Junge hüpft vor Freude, dann gehen beide gemächlich zur Mulde; kurz abblenden (kein Hinlegen-Bild), man sieht sie 4 s schlafen, dann schwenkt die Kamera zurück zu Ivy und es geht weiter. Das Junge rennt in Phase 2 etwas langsamer davon.
- **Tatzenspur (Andre, 15. Dezember 2026):** Die Tatzen sind nicht mehr ins Kartenbild gemalt, die Bärin hinterlässt sie beim Laufen (draußen grau-blau in den Schnee gedrückt, in der Höhle weißer Restschnee, der etwa 340 Bildpunkte hinter dem Höhlenmund aufhört, lange vor der Gabelung). Sie halten mehrere Minuten (Ivys eigene Stapfen verdrängen sie nicht).
- **Umbau aufs neue Fangsystem (Andre, 25. Dezember 2026, gebaut 28. Dezember 2026, siehe „Gebaut“ unten):** Mit dauerhaft lautlosem Schleichen und ohne Leise-Sohlen-Knopf ist die Fledermaus-Phase leer (vorher: Sohlen, warten bis aufgeladen, Sohlen). Die Katze droht nur, scheitern kann man nicht, Boni wirken nicht. Kein Begleiter auf Endling-Lichtungen. Neu: **Das Junge ist das Problem, nicht Ivy.**
  - **Fledermäuse mit echten Sinnen** (Hörkreis, Verdachtsring, Schlaf-Rhythmus): Sie dösen (großer Hörkreis) und schlafen fest (kleiner) im Wechsel. Ivy hören sie schleichend nicht, **das Junge tapst aber laut**. Durch geht es nur im festen Schlaf: warten, Fenster einschätzen, dann mit dem Jungen hindurch. Das Tierradar zeigt, wie lange sie noch fest schlafen.
  - **Junges mit Futter beruhigen:** Nach einem Schreck duckt es sich, mit einer Frucht kommt es schneller wieder mit, ohne muss man warten. Vielfraß: mehr Futter, frisst länger, bleibt länger ruhig.
  - **Katze mit Sichtkegel:** Ohne Fackel pirscht sie dem Jungen nach (Augen im Dunkeln). Sieht sie es, setzt sie zum Sprung an, und Ivy muss rechtzeitig mit der Fackel dazwischen. Tarnfarbe (bemerkt euch später) und Flinke Schuhe helfen.
  - **Scheitern: 3 Pfoten Vertrauen** (wie die 3 Federn): Ein Fledermaus-Schreck oder ein Katzensprung kostet eine. Sind alle weg, flieht das Junge tief in die Höhle zur Mutter. Kein Junges, heim, keine Strafe.
  - **Schwierigkeit nach Tiefe:** kürzere Schlaf-Fenster, kürzere Fackel, die Katze pirscht schneller. Tiefer heißt auch mehr Chance auf ein seltenes Junges.
  - **Bleibt:** Ankunft, Merkspiel, Feuerstelle und Fackel, Teil 1 am Hall, die Szene in der Schlafkammer.
  - **Gebaut (28. Dezember 2026, zum Testen):** Fledermausgruppen wechseln zwischen Dösen (3–5 s, Hörkreis 62) und festem Schlaf (5–8 s geteilt durch die Nervosität, Hörkreis 18). Am Boden ein gestrichelter Hörkreis (weiß dösend, blau im festen Schlaf), im festen Schlaf darüber ein grüner Balken, wie lange noch. Gehendes Ivy oder das laufende Junge im Hörkreis wecken sie (caveBats.js). Nach einem Schreck duckt sich das Junge 6 s (grüner Balken), eine geworfene Frucht in 80 Nähe frisst es (1,5 s × Vielfraß), dann kommt es sofort mit und bleibt doppelt so lange ruhig. Die Katze kommt in Teil 2 nach 22–34 s (schneller nach Tiefe) von hinten aus den Gängen, pirscht dem folgenden Jungen nach (46 × Nervosität), setzt in 95 Nähe 1,2 s zum Sprung an. Fackel-Ivy in der Nähe vertreibt sie, sonst springt sie: eine Pfote weg, das Junge rennt zurück. 3 Pfoten oben in der Mitte (Fußspur-Symbol). Sind alle weg: Funkspruch, dann endlingFail(). Noch nicht gebaut: Sichtkegel der Katze, kürzere Fackel nach Tiefe, Tarnfarbe-Wirkung.
  - **Katzengang (Andre, 29. Dezember 2026, gebaut zum Testen):** Längerer zweiter Teil mit der Katze, bevor man die Fackel hat. Die Kammer des Jungen liegt jetzt am Ende eines langen, gewundenen Gangs nach Norden (maps/cave.cjs toCub, Kammer P(250, -775)), die Feuerstelle in einer Nische gleich an seinem Anfang (die alte Nische an der Halle ist weg). Drei Nischen seitlich im Gang mit dunklem Boden sind Verstecke. Ablauf: Teil 1 am Hall, dann holt Ivy das Junge aus der Kammer (Funk „Jetzt hol das Kleine“). Folgt es, kommt die Katze nach 2,5 s in den Gang und läuft Streife zwischen vier Lauerplätzen (lauert 3,5–5,5 s, dreht dabei den Kopf, lurkLook). Ihr Sichtkegel (330 weit, ±0,6, Tarnfarbe ×0,8) liegt über der Dunkelheit. Sieht sie das Junge (nicht in Nische oder Kammer, freie Linie), füllt sich in 0,9 s ein oranger Verdachtsbalken (Ruhepuls langsamer), dann pirscht sie (78), setzt in 95 Nähe 1,2 s zum Sprung an: eine Pfote weg, das Junge rennt in seine Kammer. Versteckt es sich während der Pirsch, gibt sie auf. Futter in der Höhle ist Trockenfisch (fx-fishFood, Knopf-Symbol foodFish): Geworfen in 520 Nähe geht die Katze hin und frisst 6 s × Vielfraß (grüner Balken, schaut nicht). An der Feuerstelle (Fackel erst, wenn das Junge folgt) zündet Ivy die Fackel an, die Katze greift sofort an (95), die Fackel in 250 Nähe vertreibt sie aus dem Gang. Danach wie bisher (Fledermäuse, Rückkehr der Katze, Schlafkammer). Test: ?map=cave&test&bear=trap (Ivy mit dem Jungen in der Kammer).
  - **Katzengang leichter (Andre, 29. Dezember 2026):** Katze langsamer (Streife 32, Pirsch 58, Angriff 80 statt 42/78/95), Sichtweite 290 statt 330. Steht Ivy in einer Nische, hüpft das Junge sofort dicht neben sie hinein und duckt sich (blieb sonst draußen stehen und wurde erwischt).
  - **Katze hört Ivy (Andre, 29. Dezember 2026):** Geht Ivy nicht schleichend in einem kleinen Hörkreis (170 × Weicher Tritt) um die Katze, horcht sie 1,6 s auf (lurkEar) und schaut zu Ivy: der Kegel schwenkt zu ihr, oft aufs Junge hinter ihr. Keine Strafe, nur der Blick. Hörkreis gestrichelt, nur wenn Ivy nah ist (orange, wenn gehört). Damit wirken alle Schleich-Boni: Weicher Tritt (Hörkreis), Tarnfarbe (Kegel ×0,8), Ruhepuls (Verdacht langsamer); dazu Vielfraß (mehr Fisch, Katze frisst länger).
  - **Katze weiter oben, Kegel an Wänden (Andre, 29. Dezember 2026):** Die Katze taucht 2,5 s nach dem Abholen bei 55 % der Ganglänge aus dem Dunkeln auf (zwischen zweiter und dritter Nische) und lauert zuerst 5,5–7,5 s mit Blick Richtung Kammer: wer direkt losläuft, muss schon in die erste Nische. Der Sichtkegel wird als 23 Strahlen bis zur ersten Höhlenwand gezeichnet (vorher ein voller Fächer durch die Wände; gesehen wurde schon vorher nur mit freier Linie).
  - **Hören neu (Andre, 29. Dezember 2026):** Kleiner Hörkreis half nicht (man lief einfach von Nische zu Nische). Jetzt hört die Katze Ivys normale Schritte fast im ganzen Gang (650 × Weicher Tritt), spitzt 0,5 s die Ohren (lurkEar) und kommt dann zügig (52, Streife 32) zur gehörten Stelle, Blick voraus; dort lauert sie 3–4,5 s und schaut sich um. Man muss also meist schleichen. Hörkreis orange gestrichelt, nur solange sie hört; Funk beim ersten Mal.
  - **Zurück (Andre, 29. Dezember 2026):** Die Katze kommt wieder von hinten (vom Gangeingang zum ersten Lauerplatz), der Hörkreis wird nicht mehr gezeichnet (störte); man merkt das Hören an den gespitzten Ohren und daran, dass sie herkommt.
  - **Fair statt plötzlich (Andre, 29. Dezember 2026):** Die Katze drehte sich mitten im Gang plötzlich um (zufälliger nächster Lauerplatz, und im gewundenen Gang sprang ihre Stelle beim Neusuchen). Jetzt merkt sie sich ihre Stelle im Gang (k.u), läuft die Lauerplätze der Reihe nach hin und her und schaut beim Ankommen in Laufrichtung. Vor jeder Drehung (Blick zurück zur Hälfte, Umkehr am Ende) spitzt sie 1 s die Ohren (lurkEar) und ihr Kegel blinkt orange. Sicherer Ort: die Kammer des Jungen und 260 Gang davor; dort hört sie Ivy nicht (420 um die Kammer), geht nie hin, das Junge gilt dort als versteckt, ein Sprung bricht ab, wenn es sich gerade noch rettet.
  - **Start und Augen (Andre, 29. Dezember 2026):** Ganz von hinten schaffte man es gehend bis in die zweite Nische: Die Katze taucht jetzt bei 32 % der Ganglänge aus dem Dunkeln auf und schleicht zum zweiten Lauerplatz. Leuchtaugen saßen auf der Nase (feste Stelle für alle Bilder): smilodon.cjs setzt jetzt eine Augenmarke (eyeM), die Augen sitzen je Bild auf dem Auge (auch beim Schleichen und Kopfdrehen), das zweite etwas dahinter.
  - **Bärentatzen (Andre, 29. Dezember 2026):** Die 3 Vertrauens-Pfoten oben waren Vogelfüße (icon-clue-footprint); jetzt eigenes Symbol icon-bearpaw.svg (tools/build-art.cjs): breiter Ballen, fünf Zehen im Bogen, kurze dunkle Krallen.
  - **Freigeschaltet (Andre, 29. Dezember 2026):** Die Höhlenbärin war im neuen Fangsystem gesperrt: keine Spur und keine Endling-Karte in der Eiszeit (expedition.js noEndling), endlingPlayable nur mit ?alt. Beides aufgehoben. Australien öffnet sich damit wie geplant erst mit dem Bärenjungen in der Zuflucht (vorher übergangsweise ab 150 Wissen; wer es so schon offen hat, behält es, coll.opened).
- **Risiko:** Folgen, zurückbringen, anschleichen ist dasselbe Muster wie beim Elefantenvogel (vertraut, für Kinder gut). Falls mehr Abwechslung gewünscht: eine Phase anders, z. B. mit einem Eisspiegel Licht in einen Gang lenken.

**Früherer Vorschlag: das letzte Mammut** (vielleicht später als zweiter Eiszeit-Endling im Wechsel)
Ersetzte die Mammut-Matriarchin in 4.8 (deren Herde haben jetzt die normalen Mammuts).
- **Geschichte:** Die letzten Mammuts lebten auf der **Wrangelinsel** im Nordpolarmeer, noch etwa 4000 Jahre nach der Eiszeit, als in Ägypten schon die Pyramiden standen.
- **Allein statt Herde:** Normale Mammuts trifft man immer in der Gruppe; das letzte ist eine alte Kuh, die allein über die Insel zieht. Gerade der Unterschied zur Herde macht es besonders.
- **Aussehen:** sehr alt, graubraun bis silbrig, riesige eingerollte Stoßzähne, einer abgebrochen. Nicht weiß (das bleibt die seltene Variante der normalen Mammuts).
- **Karte:** eigene Karte wie Madagaskar beim Elefantenvogel: kahle Tundra-Insel, Treibeis, Spätsommer, Nebel.
- **Phasen (Idee):** 1 folgen: Sie zieht zu Orten ihrer früheren Herde (alte Knochen, Kratzspuren) und bleibt dort stehen. 2 Vertrauen: Sie trompetet, niemand antwortet; Ivy antwortet mit dem Rekorder, sie wendet sich ihr zu. 3 Sie bleibt selbst draußen (wie der Elefantenvogel) und gibt Ivy etwas mit (ein letztes Junges oder ein Haarbüschel).

<!-- Abschnitte 7, 7b, 8b, 8c, 9 und 10 am 11. Dezember 2026 aus b6eee1f wiederhergestellt (beim Eiszeit-Commit efda666 verloren gegangen) -->
## 6e. Kolosse: Riesen nur in festen Posen (Idee Andre, entschieden 13. Dezember 2026; noch nicht gebaut)
**Problem:** Riesenschlangen und große Dinos sind zu groß oder bewegen sich zu wild, um frei herumzulaufen wie die anderen Tiere. **Ein Mammut ist das absolute Maximum** für frei laufende Tiere.
**Lösung:** Solche Tiere sieht man **nie ganz** oder nur in **festen Posen an einem festen Platz**. Sie gehen nirgendwo anders hin.
- **Auf der Lichtung:** Das Tier hat einen festen Platz mit fest gebauter Bewegung (Schleife). Dort fängt man es, ähnlich wie die Phasen eines Endlings (4.8). Nach dem Fang spielt eine **feste Transport-Szene** (z. B. auf der Lastenplattform, src/cargo.js).
- **In der Zuflucht:** wieder ein fester Platz mit fester Bewegung, Bedürfnis-Blasen am Kopf.
- **Titanoboa (entschieden):** liegt an einer festen Stelle, etwa um einen umgestürzten Baum oder in einer Flussbiegung geschlungen. Man sieht nur Schlingen und den Kopf, der sich hebt, züngelt und senkt; der Rest verschwindet im Wasser oder Dickicht. Fang am Platz, dann Transport-Szene, im Gehege ein warmer Tümpel mit Baum als fester Platz.
  - **Fang (entschieden):** ohne Geschick, in Phasen wie beim Endling. Erst ist sie misstrauisch und hebt drohend den Kopf. Ivy beruhigt sie mit dem Ruf-Rekorder (5.2), Schritt für Schritt senkt sie den Kopf, bis sie ruhig liegt. Wie viele Schritte und was zwischen ihnen passiert, ist noch offen.
  - **Transport (entschieden):** feste Szene, die Schlange liegt zusammengerollt auf der Lastenplattform (src/cargo.js).
  - **Gehege:** Bedürfnis-Blasen erscheinen am Kopf.
- **Dinos in der Kreidezeit (entschieden; Vorschlag zu bewegten Kolossen auf festen Bahnen in 6g.5):** Brachiosaurus nur als Hälse und Köpfe, die aus einer Schlucht ragen, oder ein Kopf, der sich von der Seite ins Bild senkt. Weitere Möglichkeiten: nur stampfende Füße, ein Schatten, der übers Bild zieht. Kleine Dinos (Truthahn-Größe) laufen weiter frei wie alle anderen Tiere. So hat die Kreidezeit beides: Kolosse als Kulisse und Begegnung, kleine Tiere zum Fangen.
- **Vorteil:** kein Wegfinden und keine Zusammenstöße für Riesen, und die Tiere dürfen größer als der Bildschirm wirken.

## 6f. Biom 3: Australien (Arten entschieden 17. Dezember 2026, Andre; noch nichts gebaut)
Farben, Zeit und Kartentypen stehen in 6a. Wie auf den Inseln und in der Eiszeit: **8 Arten und 1 Endling.**

| Gruppe | Arten |
|---|---|
| **Säugetiere** | Beutelwolf, Riesenkänguru, Riesenschnabeligel (Megalibgwilia) |
| **Vögel** | Genyornis (Riesenvogel), Paradiessittich |
| **Reptilien** | Megalania (Riesenwaran), Quinkana (Landkrokodil), Meiolania (Hornschildkröte) |
| **Endling** | Diprotodon-Mutter (6f.1) |

- **Ausgleich:** Australien bringt die Reptilien, die in der Eiszeit fehlen (3b.4). Jetzt 3 Säugetiere, 2 Vögel, 3 Reptilien.
- **Beutelwolf:** ein normales Tier, kein Endling (nicht episch genug, Andre).
- **Beutellöwe (Thylacoleo) gestrichen:** zu nah an der Säbelzahnkatze.
- **Paradiessittich** (ausgestorben um 1927): das kleine Tier neben vielen großen (wie Pfeifhase und Ente in der Eiszeit). Türkis, rot und braun, brütet in Termitenhügeln.
- **Die drei Reptilien klar getrennt:** Megalania jagt, Quinkana lauert, Meiolania verteidigt sich mit ihrem Panzer.

**Bausteine jeder Art (Vorschlag 17. Dezember 2026):** Nicht jede Art braucht eine Wechselwirkung mit jeder anderen (28 Paare, aber nur 2 Arten pro Lichtung). Wie in der Eiszeit (6d.3) laufen sie über Signale (Krach, Warnruf, Raubtier). Jede Art hat: 1. ein Verhalten am Wasserloch (Pflicht), 2. eine Alarm-Pose und ein Signal (alarmbereit kostet nur Zeit, erst Flucht den sanften Fang), 3. eine Reaktion auf beide Störenfriede (Kakadu-Alarm wirkt auf alle gleich, Dingos je Art anders), 4. ein bis zwei gezielte Partner, eher Helfen als Stören.

**Grundregel Fairness (entschieden 17. Dezember 2026, Andre):** Was Tiere von selbst tun, kostet **nie** den sanften Fang. Aufgeschreckt wird ein Tier nur durch etwas, das Ivy ausgelöst hat. Raubtiere, die von selbst unterwegs sind, halten kleine Tiere nur auf Abstand (sie kommen nicht ans Wasser), ohne sie aufzuschrecken. Beispiele: Dingos jagen das Känguru von selbst → zählt nicht als aufgeschreckt; die Jagd des Riesenwarans löst Ivy mit der Futterspur aus → was dabei aufschreckt, geht auf Ivys Konto.

**Fang-Kategorien im Blick behalten (Andre, 17. Dezember 2026):** Es gibt schon viele **Fenster-Tiere** (nur heran, solange es abgelenkt ist: Riesenhirsch, Säbelzahnkatze, Riesenpfeifhase, Skink, Flughund, Elefantenvogel). Weitere Kategorien: Locken mit Futter (Schildkröte, Mammut, Teratorn, Riesenalk), Umgebung verändern (Labradorente, Wollnashorn), Gewöhnen/Geduld (Rotralle, Dodo). Australien soll eher Umgebung verändern und neue Kategorien bringen, keine weiteren Fenster-Tiere.

**Riesenkänguru (Procoptodon): Fang „Ivy gräbt eine Tränke“** (entschieden 17. Dezember 2026, Andre; Kategorie: Ort schaffen):
- Gut 2 m groß, kurzes, fast affenartiges Gesicht, frisst Laub (zieht Äste mit den Armen herunter).
- **Aussehen (gewählt 18. Dezember 2026, Andre): Entwurf A** (rotbraun, schlank, kurzes flaches Gesicht), aber **ohne die hellen Streifen an der Schnauze** (sahen aus wie ein Trucker-Bart). Entwürfe `stil-tests/kangaroo-varianten.png`, Zeichnung `stil-tests/kangaroo.cjs`.
- **Größe 1,0 statt echter 2 m (Andre, 18. Dezember 2026, zum Ausprobieren):** Kopf über Ivy, schmal. So kommt es **nicht auf die Lastenplattform, sondern hüpft in der Schlange hinterher** (Spaß vor Genauigkeit; Vergleich `stil-tests/kangaroo-groesse.png`). **Alle Bewegungen gezeichnet (18. Dezember 2026, noch ohne Fang):** stehen, hüpfen, freuen, trinken (Kopf an der Tränke, schaut zwischendurch auf), Alarm (aufgerichtet, Brust breit, trommelt zweimal, Staub), flüchten (große flache Sätze, `RUN_TRAVEL` 84), Laub fressen (zieht Eukalyptus-Ast herunter, kaut), sich wehren (aufgerichtet, schlägt mit den Armen; das Wasser bis zur Brust zeichnet später das Spiel), nass und erschöpft (hechelt, Tropfen), Ruf, schlafen (liegt lang). Ansehen: `?roo=alarm` usw., das Test-Känguru zeigt sie im Stehen. **Varianten (gewählt 18. Dezember 2026, Andre; Kandidaten `stil-tests/kangaroo-varianten-selten.png`, gewählte `kangaroo-varianten-gewaehlt.png`):** selten **Schwarzschwanz** (S3, sandfarben, schwarze Schwanz- und Ohrspitzen, längerer Schwanz) und **Rotnacken** (S4, grau, rostroter Nacken); episch **schwarzes Känguru** (E2, fast schwarz, silbrige Brust, 1,12-mal so groß) und **Gelbfuß** (E3, grau, orangegelbe Unterschenkel, Füße und Unterarme, geringelter Schwanz, große Augen mit dunkler Maske wie Entwurf D). Verworfen: Grau-Riese, Bänder-Känguru, Langohr, weißes Känguru, Sternen-Känguru, Riesenbock (zu groß für die Schlange). `RARE` in `kangaroo.cjs`; das Test-Känguru würfelt mit, `?roo&variant=E3`. **Hüpfen ohne Rutschen (Andre, 18. Dezember 2026):** Die Sätze laufen nach Zeit, vorwärts geht es nur in der Luft, Sprungweite beim Abstoßen nach Abstand (höchstens 58), zwischen den Sätzen kurze Pausen; der Kopf nickt leicht mit, beim Landen kurz runter (`rooHop` in ClearingScene.js). **Wie echte Kängurus (Andre, 18. Dezember 2026):** beim Hüpfen fast waagerecht, Kopf, Rücken und Schwanz in einer Linie, Beine in der Luft nach hinten gestreckt, Fuß fast waagerecht (Spitze nicht nach hinten oben), Arme hängen gerade nach unten; nur im Stehen aufrecht. Absprung aus der Hocke auf den Zehenspitzen (Ferse hoch, Hüfte streckt sich), in der Luft Beine gestreckt, höhere Sätze (26 statt 16). **Zehen mit eigenem Gelenk** vorn am langen Mittelfuß: beim Hüpfen berühren nur die Zehen den Boden (Ferse bleibt oben, landet und springt auf den Zehenspitzen), in der Luft hängt der Mittelfuß schräg nach vorn unten und die Zehen knicken nach vorn ab; im Stehen liegt der ganze Fuß flach; Test `?roo`: ein Känguru hüpft auf jeder Lichtung von Anfang an hinter Ivy her (zählt nicht, wird nicht gerettet).
- **Am Wasserloch:** scheu, trinkt **nie am vollen Wasserloch**, steht durstig abseits im Schatten.
- **Graben (die eine neue Aktion Australiens):** Ivy gräbt nahe am Wasserloch ein Loch, bis Wasser hineinsickert (Grab-Pose gibt es schon; echte Kängurus graben solche Löcher auch). Das Känguru riecht das Wasser und kommt hüpfend trinken. Solange es trinkt, ist es bereit.
  - **Gebaut (18. Dezember 2026, `src/seeps.js`), korrigiert (Andre): Graben überall nahe am Wasser, nicht im Bachbett.** Das Bachbett gehört zur Quelle (6f.0, Wasserloch vergrößern), nicht zum Känguru. Neues Werkzeug **Handschaufel** im Gürtel (nur Australien, Ivy trägt sie sichtbar in der Hand; sonst würde E überall am Wasser graben statt Futter hinlegen). Mit ihr in der Hand gräbt E ein Loch vor Ivy, wenn die Stelle 2–4 Kacheln vom Ufer liegt (erst 2–8, Andre: dann war fast die ganze Karte Kruste) (`spots.dig.tiles`, nicht der Schlamm direkt am Wasser) und kein anderes Loch näher als 70 ist; sonst zeigt der Knopf „Zu weit vom Wasser“. Ivy gräbt 2,4 s (girl-dig, rote Erde und Kiesel fliegen), dann gluckert es, und in 3,5 s sickert Wasser hinein. Ein volles Loch ist eine Tränke (`seeps.full()`), für das Känguru als Nächstes. Funk beim ersten Mal nah am Wasser: „Der Boden am Wasserloch ist feucht. Grab mit der Handschaufel ein Loch, dann sickert Wasser hinein.“ (Gürtel blinkt), beim ersten vollen Loch „Wasser! Das riechen durstige Tiere.“ Bachbett mit Geröll nur noch auf jeder dritten Karte.
- **Das Rätsel ist der Ort, nicht Timing:** weit genug weg von Gedränge, Raubtieren und Dingos, sonst traut es sich nicht hin.
- **Dingos riechen das Wasser auch** (Idee Andre) und huschen zu den gegrabenen Löchern. Sind sie zuerst da, traut sich das Känguru nicht hin; kommen sie, während es trinkt, jagen sie es weg. Ivy kann sie mit Futter aus dem Beutel woanders hinlocken, abseits ihres Streifgebiets graben oder abwarten, bis sie weiterziehen (kostet nur Zeit).
- **Fang gebaut (18. Dezember 2026, `src/kangaroo.js`, Testkarte `?map=outback`, 2 Kängurus):** Es steht im Schatten unter einem großen Eukalyptus (`spots.shade`), meist ruhig, alle 9 s zieht es kurz einen Zweig herunter und kaut. Ans Wasserloch geht es nie. Alle 3–5 s schaut es nach einem vollen Sickerloch in Riechweite (750); ist dort Ruhe (Ivy weiter als 150, kein anderes wildes Tier näher als 170, kein anderes Tier trinkt dort), hüpft es hin (Sätze ohne Rutschen wie in der Schlange). Ein näheres durstiges Känguru hat Vortritt, ein Loch reicht für eins. Wird es unterwegs unruhig, bleibt es stehen und wartet, nach 10 s gibt es auf. Am Loch trinkt es 40 s, Kopf im Wasser: **bereit** (aufnehmen, dann holen); danach 50 s satt im Schatten. Kommt Ivy laut (ohne Leise-Sohlen) in Bewegung näher als 120, im Schatten oder unterwegs (mit Leise-Sohlen erst 45), oder Krach beim Trinken: Alarm (trommelt), flieht in den Schatten, erschreckt (sanfter Fang weg). **Erst Drohgebärde (Andre, 18. Dezember 2026: „jetzt erschreckt es sofort“):** Kommt Ivy laut näher als 120, richtet es sich auf, trommelt einmal und schaut sie an (Ring mit Augen läuft ab, Funk von Ivy: „Es richtet sich auf und trommelt. Eine Warnung! Ich bleibe stehen …“). Bleibt sie 3 s stehen (oder geht weg), beruhigt es sich und macht weiter (im Schatten oder auf dem Weg zum Loch). Kommt sie nach 0,7 s noch näher, flieht es und ist erschreckt; weggehen beruhigt es (schneller, sobald sie weit genug weg ist). Steht Ivy am Schattenplatz, hüpft es ein Stück (170) von ihr weg und kommt erst zurück, wenn sie weg ist (Andre: „ich kann einfach ran und es passiert nichts“). Beim Trinken stört Nähe nicht, aber die ganze Grabzone (Ring 2–4 Kacheln ums Wasserloch) ist helle **Trockenkruste** mit Rissen (Andre: „der trockene Boden muss noch laut werden“): sie knackt wie Geröll (Bodenart 3), das trinkende Känguru hört Ivy kommen und flieht. Heran also nur mit Leise-Sohlen. Funk beim ersten Mal: „Krrk! Die trockene Kruste knackt.“ Die Kruste zeigt zugleich, wo man graben kann. Ivy funkt in Australien mit Strohhut, Hemd und Halstuch (`ivys`). Funk: „Ein Riesenkänguru! Es hat Durst. Aber ans Wasserloch geht es nie, dort ist zu viel los.“; steht Ivy am Loch: „Es riecht das Wasser, aber ich stehe direkt daneben. Geh ein Stück weg vom Loch.“ Ruf: vorerst der des Riesenhirschs, tiefer. **Noch offen:** Gehege in der Zuflucht, Tierbuch-Texte, Bonus, Einsatz im Durchlauf (HABITAT), Austrocknen der Löcher, Dingos.
- **Gegrabene Löcher für alle (entschieden 18. Dezember 2026, Andre):** Jedes durstige Tier kann ein Sickerloch nutzen, nicht nur das Känguru. Graben ist die eine neue Aktion Australiens und hat drei Zwecke:
  1. **Gedränge auflösen:** Ein Loch abseits zieht ein Tier vom Wasserloch weg, dort ist es allein und leichter zu holen. Die Reihenfolge-Frage am Wasser wird so zur Frage, wo Ivy gräbt.
  2. **Ablenken:** Ein Loch am anderen Ende der Karte lockt die Dingos dorthin, das Wasserloch ist eine Weile frei (zweiter Weg neben Futter).
  3. **Sicherer Ort:** Liegt das Krokodil im Wasserloch oder streift ein Raubtier herum, trinken die Tiere nur noch an Löchern.
  - **Grenzen:** Ein Loch reicht für **ein Tier auf einmal** und **trocknet nach einer Weile wieder aus** (Dauer noch offen). So löst man nicht alles, indem man überall gräbt.
  - Beim Känguru ist das Loch der einzige Weg (es trinkt nie am vollen Wasserloch), bei den anderen eine Möglichkeit unter mehreren.
- **Verbindung zur Quelle:** Ist die Quelle freigeräumt (6f.0), führt das Bachbett Wasser, und das Känguru braucht kein gegrabenes Loch mehr. Mit Graben legt Ivy wohl auch die Quelle frei; später können andere Arten die Löcher nutzen.
- **Alarm-Pose:** richtet sich ganz hoch auf, macht die Brust breit, **trommelt mit dem Hinterfuß** (Krach, alarmiert alle in der Nähe). Zu nah: flieht in großen Sätzen.
- **Dingos jagen es:** Es flüchtet ins Wasser, steht dort bis zur Brust und wehrt sich (echtes Verhalten). Danach steht es nass und erschöpft am Ufer und ist leichter zu holen. Zählt nicht als aufgeschreckt (Grundregel Fairness).
- **Kakadus:** Schreien sie, trommelt es und gibt den Alarm weiter.
- **Partner (Vorschlag):** Lauert die Quinkana im Wasser, trinkt das Känguru nur am Bachbett. Holt Ivy zuerst die Quinkana, kommt es wieder ans Ufer.

**Landkrokodil (Quinkana): Fang „Der Wächter am Wasser“** (entschieden 17. Dezember 2026, Andre; Kategorie: Tier versetzen, neu):
- **Das Raubtier am Wasserloch, deshalb ein Schlüsseltier.** Es liegt im flachen Wasser, nur Augen und Rücken schauen heraus. Solange es dort liegt, trauen sich die anderen nicht ans Ufer (Signal Raubtier).
- **Köder (Idee Andre):** Ivy legt einen Fisch an Land (z. B. geangelt). Das Krokodil riecht ihn, steigt aus dem Wasser und läuft hin (Quinkana war ein Landjäger). Wo der Fisch liegt, bestimmt Ivy, und damit, welche Uferseite frei wird.
- **Der Haken (Andre): Es bleibt nicht ewig.** Es frisst, döst kurz und kriecht zurück ins Wasser; ein Ring zeigt die Zeit. In diesem Fenster kommen die anderen Tiere ans Wasser und Ivy holt sie.
- **Kein Scheitern:** Kommt es zurück, legt Ivy einen neuen Fisch. Das kostet nur Zeit und Fische, nie den sanften Fang.
- **Selbst holen:** Nach 2–3 Fischen ist es satt, sonnt sich mit offenem Maul am Ufer und döst = bereit.
- **Reihenfolge:** zuerst geholt → Wasser frei, aber in der Schlange erschreckt es alle anderen (wie die Säbelzahnkatze); zuletzt geholt → vorher mit Ködern umsetzen.
- **Dingos klauen den Köder**, wenn sie in der Nähe sind: aufpassen, wo der Fisch liegt.
- **Angeln wird wichtig:** In Australien sind Fische auch Köder, nicht nur Wissen.
- **Verbindung Känguru:** Liegt das Krokodil im Wasserloch, ist eine gegrabene Tränke im Bachbett oft der einzige sichere Ort zum Trinken.
- **Gebaut (19. Dezember 2026, noch nicht committet):** Aussehen D (dünne Schnauze, Größe 1,5), seltene Varianten S2 Dunkel-Krokodil und S5 Schiefer-Krokodil, epische E1 Albino und E3 Nacht-Krokodil (Andre). Verhalten in src/quinkana.js: lauert im Wasserloch (spots.water), riecht einen Köderfisch an Land (620 px), steht Ivy nicht daneben, schwimmt es hin, kriecht ganz heraus, frisst (3,5 s), döst 16 s mit Ring, kriecht zurück; nach 2 Fischen sonnt es sich mit offenem Maul = bereit. Laut und in Bewegung nah heran (an Land): faucht (Aufmerksamkeits-Ring), weiter näher: flieht ins Wasser (erschreckt). Dingos stehlen den Fisch, solange es ihn noch nicht frisst. In der Schlange erschreckt es Kängurus. Test: ?map=outback&bait=3.
- **Angeln in Australien an (Andre, 19. Dezember 2026):** nur im Wasserloch, Pool „outback“: Barramundi, Regenbogenfisch (häufig), Saratoga, Gogonasus (selten), Dunkleosteus-Jungtier (sehr selten); stil-tests/fische.cjs aus. Jeder häufige Fang wird ein Köderfisch (seltene und sehr seltene behält Ivy, wie beim Riesenalk; Andre) (Werkzeug „bait“ im Gürtel mit Anzahl, höchstens 2 liegen). **Köderzeit** (Andre, 20. Dezember 2026: im Wasserloch war meist nur ein Fisch, ein seltener taugt nicht als Köder): solange ein Landkrokodil wild auf der Lichtung ist, sind alle Fische häufig und **ein Fang gibt 3 Köder** (das Krokodil braucht 2, einer Reserve gegen Dingos; `BAIT_PER_FISH`). Nur als Notlösung (Dingos haben alles geklaut): kein Köder bei Ivy, keiner an Land und kein Schatten mehr im Wasserloch → nach 20 s kommt einer nach (`RESPAWN_T` in src/fishing.js). Danach gelten wieder die normalen Regeln (endlich, mit Seltenheit). Tiefwasser-Schatten der Watfährte bleiben unverändert.
- **Gehege (gebaut 19. Dezember 2026):** Billabong ③ im Outback-Abschnitt: eine Grube mit einem Bach, der in eine Höhle in der Felswand fließt, mit Sandbank und Seilgeländer am Weg. Ivy und Hilde kommen über die Böschung links hinunter; Hilde füttert vorn im Bachbett. Das Krokodil treibt im Becken und schwimmt im ganzen Bach (water.wade); an Land sonnt es sich. Spielen: Ivy wirft ihm einen Fisch zu.
- **Arten-Bonus Watfährte** (Andre, 19. Dezember 2026, gebaut): wirkt aufs Angeln in allen Biomen. Mit dem Landkrokodil in der Crew gibt es je Lichtung 1 / 2 / 2 dunkle Tiefwasser-Schatten weit draußen (3–7 Kacheln vom Ufer, src/fishing.js deepPlaces). Ivy wirft am Ufer davor aus und watet dabei von selbst ein Stück hinein: ein Wasserring an den Beinen, die hintere Hälfte hinter ihr. Weggehen lässt sie erst zurückwaten. In Tiefwasser-Schatten beißen öfter seltene Fische (50/38/12 statt 82/15/3). Auf Stufe III beißt dort in 30 % der Tiefenfisch des Gewässers: Riemenfisch (Meer), Arapaima (Fluss), Riesenhuchen (Eiszeit-Süßwasser), Grönlandhai (Eiszeit-Meer), Riesenzackenbarsch (Outback); alle episch, Entwurf stil-tests/fische-tief.png (`node fische.cjs tief`). Test `?deep=1-3`.
- **Dingos riechen weniger weit** (Andre, 19. Dezember 2026): Futter 240 statt 420, volle Löcher 320 statt 560, gemessen am Boden (y doppelt).
- **Tal (gebaut 19. Dezember 2026):** Neue Krokodile laufen wie alle anderen aus dem Tor. Die im Tal wohnen, treiben am Bach-Platz mitten im Bach (immer der letzte Bach-Platz, den ersten am Ufer behält das Flusspferd) und schwimmen dort nur kurze Stücke (float/swim). Test `?valley=croc`.
- **Kängurus und Krokodil, Krach** (Andre, 19. Dezember 2026):
  - Liegt das Krokodil im Wasser (lauern, schwimmen), hält es kein Känguru vom Loch ab; an Land nur in 110 statt 170 Abstand. Läuft es hinter Ivy her, erschrecken Kängurus in 115 statt 190.
  - Krach (Kruste, Rufe) beim Hinhüpfen, Warten oder Trinken löst zuerst die Drohgebärde aus. Wieder Krach nach 0,7 s, oder Ivy kommt näher: das Känguru flieht. Steht Ivy 3 s still, trinkt es weiter, wo es war.
- **Fertig (19. Dezember 2026):** Spielen im Billabong (Fisch zuwerfen) geprüft. Hilde füttert links vom Bach, weil der Bach die Grube teilt und die Böschung links herunterkommt. Im Outback-Wasserloch werden die Tiefwasser-Schatten zuerst verteilt.

**Beutelwolf: Fang „Der stille Verfolger“** (entschieden 17. Dezember 2026, Andre; Kategorie: Führen, neu):
- **Echt:** Einzelgänger, selten zu zweit, nachtaktiv und scheu; reißt das Maul fast 80 Grad weit auf (Gähn-Drohung); folgte Menschen angeblich in Abstand (alte Berichte aus Tasmanien); gestreifter hinterer Rücken.
- **Versteck:** Tagsüber ruht er in einer Felsspalte oder im dichten Gebüsch. Kommt Ivy in die Nähe, schaut er heraus und **folgt ihr in Abstand** (etwa 4–5 Felder).
- **Führen:** Er läuft hinter Ivy her und bleibt stehen, wenn sie stehen bleibt. Läuft Ivy auf ihn zu, weicht er zurück; zu nah: alarmbereit (Gähn-Drohung). Funktioniert mit 2 Blickrichtungen, es zählt nur, ob Ivy auf ihn zu- oder wegläuft.
- **Ablegen (wie beim Krokodil, Idee Andre):** Bleibt Ivy eine Weile stehen, legt er sich in seinem Abstand hin oder trinkt. Dort bleibt er, bis ihm langweilig wird, dann trottet er zurück ins Versteck. So bestimmt Ivy, wo am Wasserloch er liegt.
- **Warum versetzen:** Für kleine Tiere (Sittich, Ameisenigel) ist er ein Raubtier: Liegt er an einem Ufer, ist das andere frei. Er selbst meidet Krokodil und Dingos: Ivy muss ihn an ihnen vorbeiführen, sonst verschwindet er ins Versteck.
- **Fangen:** Solange er folgt, wächst sein **Vertrauen**, der Abstand wird kleiner, bis er zu Ivy kommt und an ihrer Hand schnuppert = bereit.
  - Vertrauen kostet: knirschender Boden, Kakadu-Alarm und **laute Tiere in Ivys Schlange** (Krokodil, trommelndes Känguru): dann traut er sich nicht. Darum eher früh holen oder nur mit leiser Schlange (Reihenfolge-Rätsel).
- **Nacht:** mutiger, folgt dichter und kommt auch ohne Versteck von selbst heraus.
- **Zu zweit (selten):** Beide folgen, der zweite ist vorsichtiger.
- **Bild:** Ein Tier, das Ivy wie ein Schatten folgt, ohne Klangband und mit Abstand, klar anders als ein gefangenes Tier.
- **Gebaut (21. Dezember 2026, Lichtung):** Aussehen E (Andre: Farbe von A, Gesicht von D, Streifen von B; Maul mit Gelenk am Mundwinkel und Zunge auf dem Unterkiefer, danach auch bei Dingo, Säbelzahnkatze und Höhlenbär so), Größe 0,9; selten S1 Rotfuchs, S2 Silber, episch E1 Albino, E2 Schwarz (`stil-tests/thylacine*.cjs`). Verhalten `src/thylacine.js`: Versteck zwischen zwei roten Felsen mit Spinifex im Busch; schaut heraus (300, nachts 520), folgt in Abstand 200 → 70 mit Vertrauen (16 s folgen, nachts 10 s, kleinerer Abstand); weicht zurück, wenn Ivy auf ihn zuläuft; zu nah: Gähn-Drohung mit Ring, weiter auf ihn zu → flieht ins Versteck (erschreckt); Ivy steht 3,5 s: er legt sich hin, nach 22 s trottet er zurück; Krach kostet 0,3 Vertrauen; laute Tiere in der Schlange (auch Krokodil, Waran): bleibt weiter weg, kein Vertrauen; Dingos, Krokodil an Land, jagender Waran: zurück ins Versteck ohne Erschrecken; volles Vertrauen: kommt vor Ivys Hand und schnuppert = bereit. Ruf geliehen (Hirsch, höher). Danach: Aussehen G (Knopfaugen wie beim Känguru), Unterkiefer läuft zum Gelenk hin aus; kein Zittern mehr beim Folgen (gehen/stehen/zurück mit Schwelle, Drehen erst ab 14 px); zwei Beutelwölfe können folgen (nur einer schnuppert, der zweite scheuer). Testkarte Outback: Kängurus + zwei Beutelwölfe.
- **Gehege (21. Dezember 2026):** ⑤ Farnschlucht (`stil-tests/zuflucht-berg.cjs`, `VIEW=farn`): kühle, abgesenkte Schlucht vor dem Querweg rechts vom Billabong (Tiefe 72), Moosboden, Baumfarne, Wasserfall mit Becken und Bach, hohler Stamm als Versteck, Nebel; hinten am Rand die Beobachtungshütte (halbhohe Brüstung mit Fenster), daneben Tor und Steintreppe hinunter; Holo-Tafel längs rechts neben der Hütte (Tafel am Billabong auch gedreht). `PENS.ferns`, Spielen wie beim Waran (Ball).
- **Arten-Bonus Vertrauter (Andre, 21. Dezember 2026):** 50/75/100 % Chance je Lichtung, dass ein friedliches Tier gleich zu Ivy kommt und sich wie ein Beutelwolf verhält (folgen, Vertrauen, Gähn-Drohung mit den Bildern seiner Art, schnuppern = bereit); sein Versteck ist der Platz, an dem es stand. Nur Arten ohne Paar- oder Gruppen-Mechanik: Dodo, Riesenschildkröte, Ralle, Wollnashorn, Riesenhirsch, Pfeifhase, Känguru, Hornschildkröte (nicht Flughund, Mammut, Baum- und Wassertiere). `src/thylacine.js` (fam), Test `?fam=all`. Tal: läuft auf der Wiese mit (Tempo 24, `?valley=thyl`). Offen: Raubtier für Sittich und Ameisenigel.
- **Arm-Scan Beutelwolf (21. Dezember 2026):** Fakt „Ein Raubtier mit Beutel und Streifen.“, Ausgestorben „Menschen jagten ihn. Der letzte starb 1936.“ Filme: ruht zwischen roten Felsen / läufst du auf ihn zu, droht er (Gähn-Drohung, Kreuz) / Ivy geht weiter, er folgt in Abstand, sie bleibt stehen, er legt sich, dann kommt er näher und schnuppert an ihrer Hand, Ruf aufnehmen. Ersetzt die Funk-Vorstellung `thyIntro`.
- **Junges (Andre, 21. Dezember 2026, Entwurf B aus `stil-tests/thylacinebaby-entwuerfe.cjs`):** rund, sehr großer Kopf, ganz kurze Schnauze, Knopfaugen ohne Braue, Ohr ein Stück weiter vorn, 4 breite Streifen, kurzer Schwanz. Figur in `stil-tests/saeugerjunge.cjs` (neu: feste Werte babySet/teenSet; in thylacine.cjs die Einstellungen snout, tailK, earDx, noBrow, bei den Erwachsenen aus). Kein Ei (neugeboren im Nestkörbchen), Seitenansicht; auf der Lichtung läuft es hinter der Mutter mit, im Versteck ist es nicht zu sehen. Test `?nursery=thyl`.

**Riesenwaran (Megalania): Fang „Die Dingo-Jagd“** (entschieden 17. Dezember 2026, Andre; Kategorie: Tier gegen Tier, neu):
- **Ganz an die Dingos geknüpft (Andre):** Auf Lichtungen mit dem Waran gibt es **immer Dingos**; die Störenfriede sind dort fest Dingos, keine Kakadus.
- **Gegenstück zum Krokodil:** Das Krokodil liegt im Wasser, der Waran lauert an Land.
- **Lauerplatz:** im Schatten oder hohen Gras an einem Weg zum Wasser, fast unsichtbar, verraten durch die **züngelnde Zunge**. Für mittelgroße Tiere (Känguru, Donnervogel, Beutelwolf) ein Raubtier: Den Weg an ihm nimmt niemand.
- **Ivy holt die Dingos zu ihm:** Futterspur (bekannte Mechanik, mehrere Futter = Spur) von den Dingos zum Lauerplatz. Die Dingos fressen sich die Spur entlang bis zum Waran.
- **Die Jagd:** Er bricht hervor und jagt die Dingos quer über die Karte; sie entkommen (kindgerecht, niemand wird gefressen).
- **Danach erschöpft** (echt: Warane sprinten nur kurz und brauchen lange Pause): liegt hechelnd mit offenem Maul da = bereit. **Kein Zeitfenster:** Er bleibt liegen, bis Ivy kommt; nur Krach (knirschender Boden, trommelndes Känguru) weckt ihn, dann kriecht er zurück auf den Lauerplatz und alles beginnt von vorn.
- **Drei Zustände:**

  | Zustand | Ivy kommt näher |
  |---|---|
  | **Lauert** | zu nah: Alarm (Kehle aufgebläht, hoch auf den Beinen, zischt), kostet nur Zeit; noch näher: Flucht (Schwanzpeitschen, kriecht zu einem anderen Lauerplatz), kostet den sanften Fang |
  | **Jagt die Dingos** | beachtet Ivy nicht |
  | **Erschöpft** | kein Alarm, Ivy kann direkt hin; nur Krach weckt ihn |

  Ihn direkt anzugehen bringt nichts, der Weg führt immer über die Dingos.
- **Gewinn für die anderen:** Verjagte Dingos bleiben lange weg. Danach ist die Känguru-Tränke sicher, Krokodil-Köder werden nicht geklaut, der Beutelwolf traut sich. Den Waran früh zu nutzen macht die ganze Lichtung leichter.
- **Gebaut (19. Dezember 2026):** Aussehen D Koloss (Größe 1,9), selten S1 Tupfen-Waran und S2 Felsen-Waran (blau), episch E2 Gold-Waran und E3 Glut-Waran (lila); Figur `stil-tests/megalania.cjs`, Vorschau `megalania-animation.html`. Verhalten `src/megalania.js`: Lauerplätze im Busch (280–640 von der Mitte des Wasserlochs, 150 rundum kein Wasser, nicht am Aufzug); angelockte Dingos (zum Futter unterwegs, mit Beute) lösen die Jagd auf 150 aus, streifende erst auf 60; Jagd 3,2 s, dann hechelt er (bereit). Verjagte Dingos (`scatter` in `src/dingo.js`) fliehen weit weg und meiden ihn 75 s: kein Futter, kein Wasser. Zischen auf 130 (Leise-Sohlen 50), weiter auf ihn zu → anderer Lauerplatz. Krach weckt den Erschöpften → zurück zum Lauerplatz. In der Schlange erschreckt er Kängurus (115). Ruf: Flusspferd +600 Cent. Tal: Wiese, `?valley=waran`. Arten-Bonus **Witterung** (Andre, 19. Dezember 2026): Auf jeder Lichtung schwebt über seltenen Tieren eine blaue Raute, ab II auch über epischen (lila), III zeigt ein Pfeil am Bildrand zu denen außer Sicht; Test `?scent=1-3`. Gehege ④ **Waranfelsen** (`monitors`, nach dem Lageplan `stil-tests/outback-plan.png`): Der Querweg läuft als Schlucht B weiter bis vor einen hohen Felsblock; links davon sitzt ein Felsplateau (2 Kacheln hoch) als Stufe in der Felswand, mit Sonnenstein, Platte an der Kante (er schaut herab), Eukalyptus und Spinifex. Eine Treppe mit Tor (für Menschen hoch genug) führt vor der Plateauwand entlang hinauf und endet in einem Absatz, der mit ganzer Breite an die Kante stößt (statt des Aufzugs „A“ im Plan); die Holo-Tafel steht hinter dem Weg am Fuß der Wand rechts neben dem Absatz. Der Felsblock rechts liegt in der sortierten Ebene und verdeckt die Warane. Verjagte Dingos tragen eine Blase mit dem Waran, solange sie fernbleiben (kein Futter, kein Wasser). Vorerst ohne Krokodil im Outback, ohne Baby, Ruf geliehen (Andre). Beim Warten auf Hilde hüpfen große Echsen nicht (`calm` in `SPX`, auch das Krokodil). Hilde füttert oben neben der Rampe. Spielen: Ball rollen, er rennt hinterher. Auf der Lichtung ist das Krokodil im Outback zum Testen ausgeschaltet (`src/maps.js`, „ZUM TESTEN“).
- **In der Schlange:** Raubtier wie das Krokodil, erschreckt die mittelgroßen Tiere.
- **Nacht:** kalt und träge, kürzere Jagd, schneller erschöpft.

**Donnervogel (Genyornis): Fang „Der Ruf der Beute“** (entschieden 17. Dezember 2026, Andre; Kategorie: mit fremdem Ruf locken, Jäger-Variante des Papageis):
- **Spaß vor Genauigkeit:** Der echte Genyornis fraß wohl Pflanzen; im Spiel ein Allesfresser, der auch kleine Tiere jagt.
- **Nicht der eigene Ruf** (Andre): Den will man ja erst aufnehmen. Stattdessen der Ruf einer Beute.
- **Am Wasserloch:** stakst am Ufer entlang und hackt im Schlamm nach Fröschen und Käfern; ständig in Bewegung, wachsam, nicht zu holen. Kleine Tiere halten Abstand und kommen nicht ans Wasser, solange er dort ist (nicht aufgeschreckt, Grundregel).
- **Lockruf:** Ivy spielt mit dem Rekorder den Ruf eines kleinen Tiers, das sie im Durchlauf schon aufgenommen hat (Paradiessittich, Ameisenigel). Er stampft zur Quelle des Rufs und sucht dort den Boden ab: **solange er sucht, ist er bereit.**
- **Manipulation** (wie Krokodil und Beutelwolf): Wo Ivy ruft, bestimmt, wohin er läuft. So holt sie ihn vom Ufer weg, das Wasser wird frei für die kleinen Tiere.
- **Der Haken:** Gelockt stampft er laut (Krach) und schreckt auf, woran er vorbeiläuft. Das geht auf Ivys Konto: Sie muss überlegen, von wo sie ruft. **Von selbst** läuft er leise und schreckt niemanden auf.
- **Echte Beute geht vor:** nur während er einem Ruf folgt. Kommt er dabei an einem echten Sittich oder Ameisenigel vorbei, jagt er lieber den (flieht, auf Ivys Konto). Von sich aus jagt er nicht.
- **Ohne gespeicherten Ruf** (es muss immer einen Weg geben): Der Sittich-Schwarm ruft ab und zu von selbst; dann geht er leise unter den Schwarmbaum und sucht dort. Dauert länger, geht aber.
- **Alarm-Pose:** streckt den Hals, plustert sich, **tiefes Dröhnen** (Krach mit großer Reichweite); zu nah: rennt in großen Schritten davon.
- **Über Lichtungen hinweg:** Wer früher im Durchlauf einen Sittich oder Ameisenigel aufgenommen hat, holt ihn leichter (ähnlich dem Papagei).
- **Aussehen A2** (gewählt 22. Dezember 2026, Andre; Entwürfe `stil-tests/thunderbird-varianten.cjs`): A naturnah (graubraun, heller Hals, hoher hornfarbener Schnabel, graue Stampfbeine mit Hufkrallen) mit dem Knopfauge von B. Größe 1,0: Kopf gut eine Handbreit über Ivy. Figur und Bewegungen in `stil-tests/thunderbird.cjs` (idle, walk leise, stomp gelockt laut, run, search = bereit, peck im Uferschlamm, drink, alarm mit Kehlsack, call, joy, sleep sitzend), in `tools/build-art.cjs` eingetragen. Seltene/epische (`thunderbird-varianten-selten.cjs`, gewählt 22. Dezember 2026): S1 Weißhals, S4 Sandvogel (blau), E1 Gewittervogel (schiefergrau, weißer Halsstreifen, Schopf, gelber Schnabel), E5 Feuervogel (rostrot, oranger Hals, schwarze Maske, schwarze Augen: die hellen sah man nicht, Andre 22. Dezember 2026) (lila); `RARE` in der Figur. 
- **Lichtung gebaut (22. Dezember 2026, noch nicht committet):** `src/thunderbird.js`. Zwei Donnervögel staksen je auf einem Bogen aus 4 Uferstellen am Wasserloch, hacken im Schlamm, trinken ab und zu. Solange er nicht weggerannt ist, gilt er für Sittiche und Ameisenigel als Raubtier (`danger` in `src/parakeet.js` und `src/echidna.js`). **Lockruf:** In Hörweite (430) zeigt die Karte „Ruf vorspielen“ (Rekorder; zuletzt gehörter Ruf, wenn Sittich oder Ameisenigel, sonst irgendeiner davon), ohne passenden Ruf grau „Erst kleines Tier aufnehmen“. Er stampft laut zur Rufstelle (Krach alle 0,55 s, Reichweite 150, auf Ivys Konto), hält 64 davor und sucht 14 s den Boden ab = bereit; danach leise zurück ans Ufer. Echte Beute am Weg (Sittich am Boden, Ameisenigel draußen, näher als 110): Er jagt die (Sittich-Schwarm flieht pfeifend, Igel gräbt sich ein, beides erschreckt) und sucht dort. **Ohne Ruf:** alle 45–70 s pfeift der Sittich-Schwarm am Nest, ein Vogel geht leise dorthin und sucht. **Kein Weg über bloßes Warten** (Andre, 22. Dezember 2026; der Vorschlag „ohne Sittiche geht er selbst suchen“ ist gestrichen): Der Donnervogel kommt nur auf Lichtungen mit Sittichen oder Ameisenigeln vor (deren Ruf holt Ivy sich dort) oder auf Lichtungen, vor denen Ivy im Durchlauf schon einen solchen Ruf hat. Gilt für die Kartenwahl, sobald das Outback im Durchlauf Arten verteilt. **Alarm:** Ivy in Bewegung näher als 220 (Leise-Sohlen 120): Hals hoch, plustert, Dröhnen einmal (Krach 340), Ring; still stehen 2,6 s beruhigt; in Bewegung näher als 130: rennt 520 weit davon (erschreckt), nach 14 s leise zurück. Testkarte Outback gerade mit Sittich-Schwarm + 2 Donnervögeln. Geprüft mit `tools/screenshot.cjs`: Locken, Stampfen, Suchen, Aufnehmen, Fang, Folgen, Alarm, Flucht. Danach gebaut (siehe unten): Arm-Scan, Tierbuch/Sammlung, Zuflucht, Tal, Junge.
- **Entschieden (22. Dezember 2026, Andre):** Arten-Bonus **Donnerlauf**: jeder Sprung zu einer Australien-Lichtung 1 / 2 / 3 Energie billiger (wie Flusspfad und Trampelpfad). **Junge:** ja, Ei am warmen Brutplatz, Küken, halbwüchsig; Aussehen **D Gesprenkelt** (sandfarben mit dunklen Tupfen, heller Hals, gesprenkeltes Ei; Entwürfe `stil-tests/thunderbirdbaby-entwuerfe.cjs`, Küken = Eltern-Figur mit großem Kopf, kurzem Hals und Schnabel, Größe 0,42, halbwüchsig 0,7 halb zur Mutter). **Ruf:** Aufnahme des Elefantenvogels, deutlich tiefer. **Spielen:** Beuteruf-Suche (Ivy spielt am Rekorder einen Beuteruf, er stampft zur Stelle, sucht im Gras, Freude). **Gehege:** Grasland ① mit Riesenkänguru und Sittichen.
- **Rest gebaut (22. Dezember 2026, noch nicht committet):** **Sammlung:** Bonus Donnerlauf (`ausJump`, `?donner=1/2/3`), Tierbuch (`fact_`, `ins_`, `sb_`), Namen Donner/Stampfi/Rumms. **Ruf:** `ebird` 700 Cent tiefer (Alarm-Dröhnen 900). **Arm-Scan:** `TB` in `stil-tests/arm-scan-animation.cjs` (1: hackt am Wasserloch, Sittich bleibt weg; 2: Ivy kommt nah, Dröhnen, er rennt; 3: Ruf vorspielen, er stampft herbei, sucht, aufnehmen), `scan-thunderbird.json`. **Zuflucht:** Kängurugehege ① (`pens.outback.sp`), Holo-Tafel auf dem freigehaltenen Platz (19,0 / 3,4); in `RefugeScene.js` pickt er (extra `peck`), trinkt, sucht, ruft; Spielen = Beuteruf-Suche (Ivy spielt den Sittich-Ruf, er stampft zu ihr: `walkTo(…, 'stomp')`, sucht, ruft, Freude). Tal: Tempo 20, `?valley=donner`. **Junge:** `stil-tests/thunderbirdbaby.cjs` (Entwurf D; seltene Eltern: Farben zu 60 % ins Küken, Kamm und Maske kommen mit; halbwüchsig halb zur Mutter ohne Tupfen), `YOUNG_SP.thunderbird` (Ei, nur Seitenansicht, folgt seitlich), `?nursery=donner`. Geprüft mit `tools/screenshot.cjs`: Aufzuchtstation, Spielen im Gehege, Heimkehr-Tafel, Tal.

**Paradiessittich: Fang „Die Samenspur“** (entschieden 17. Dezember 2026, Andre; Kategorie: Locken, in Australien die einzige Art so):
- **Echt:** fraß am Boden Grassamen, brütete in Termitenhügeln (grub eine Höhle hinein), um 1927 ausgestorben, u. a. durch Dürren, die das Gras vertrockneten (Stoff fürs Tierbuch).
- **Schwarm:** 3–4 Vögel, wie bei den Papageien der Inseln holt man 2. Zuhause: ein Termitenhügel mit Loch, auf dem sie oft sitzen.
- **Am Wasserloch:** trinken zusammen an einer flachen Uferstelle, nur wenn kein Raubtier in der Nähe ist. Liegen Donnervogel oder Beutelwolf am Ufer, bleiben sie auf ihrem Hügel.
- **Fang:** Ivy streut **Körner als Spur** (Futterbeutel). Der Schwarm hüpft pickend die Spur entlang, am Ende fressen sie in Ruhe = bereit.
- **Das Rätsel ist das Ende der Spur:** weit weg von Raubtieren; Ivy muss selbst hin zum Streuen, und auf dem knirschenden Riss-Ring hört der Schwarm sie. **Dingos klauen auch die Körnerspur**, also auch hier auf sie achten.
- **Sie warten, bis Ivy weggeht** (22. Dezember 2026, Andre: „sie sind sofort zu meinem Futter geflogen und erschrocken, weil ich noch daneben stand“): Steht Ivy noch am ersten Korn (bzw. am nächsten der Spur), bleiben sie auf dem Hügel (bzw. picken weiter), bis sie weg ist (`WAIT_K` in `src/parakeet.js`). Bleibt sie über 3 Sekunden stehen, kommt der Funkspruch `pkWait`.
- **Dürre:** In der Glut-Stufe wächst kaum Gras, der Schwarm ist hungriger und folgt der Spur schneller.
- **Alarm-Pose:** Der Schwarm erstarrt, dann fliegt er pfeifend auf seinen Hügel. Das Pfeifen ist ein **Warnruf nur für kleine Tiere** (der Ameisenigel gräbt sich ein).
- **Partner:** Donnervogel (der Sittich-Ruf ist sein Lockruf; ruft der Schwarm von selbst, geht er leise unter den Baum), Hornschildkröte (bricht nur Hügel mit Körnern auf, nie die der Sittiche).
- **Junge: ja** (21. Dezember 2026, Andre: „sittich soll auch später tierkinder bekommen“): beim Bau Ei am warmen Brutplatz, Küken und halbwüchsig, `YOUNG_SP` in `src/nursery.js` (Vorbild Papagei in `stil-tests/vogeljunge.cjs`).
- **Aussehen gewählt: Entwurf A naturnah** (21. Dezember 2026, Andre): rote Stirn, schwarze Kappe, türkises Gesicht und Brust, brauner Rücken, roter Schulterfleck und Bauch, blauer Bürzel, langer blaugrauer Schwanz. Figur `stil-tests/parakeet.cjs` (seitlich, Kopf links, Kürzel `parakeet`), Entwürfe A–D `stil-tests/parakeet-varianten.png`. **Größe 1,6** (etwa bis Ivys Knie, größer als echt; `parakeet-groesse.png`, Andre hat nichts anderes gesagt). **Varianten (gewählt 21. Dezember 2026, Andre):** selten **S1 Goldbrust-Sittich** (gelbes Gesicht und Brust) und **S4 Sandsittich** (blasser Rücken, cremefarbene Brust); episch **E3 Nachtsittich** (tiefblau, goldene Schulter und Bauch) und **E4 Regenbogen-Sittich** (grüner Rücken, gelbes Gesicht, orange Bauch, blauer Schwanz); `RARE` in `parakeet.cjs`, Kandidaten `parakeet-varianten-selten.png`. **Bewegungen** (Vorschau `stil-tests/parakeet-animation.html`): stehen (legt den Kopf schief), laufen (trippelt), Körner picken (eat), trinken, Alarm (erstarrt schlank und aufrecht), fliegen, Ruf (zwei Pfiffe), Freude (zwei Hüpfer mit Flattern), schlafen (aufgeplustert).
- **Größe geändert auf 1,2** (21. Dezember 2026): 1,6 war im Spiel neben dem Termitenhügel zu groß (lange Schwänze verdeckten den Hügel). Zwei sitzen auf dem Hügel (Spitze, Nebenhügel), zwei unten daneben.
- **Lichtung gebaut (21. Dezember 2026, noch nicht committet):** `src/parakeet.js`. Schwarm aus 4 auf einem Termitenhügel als Nest (mittelweit vom Wasser; diesen Hügel macht niemand auf, `p.nest`, src/echidna.js lässt ihn aus). Zwei sitzen oben, zwei daneben; einer pickt ab und zu neben dem Nest, alle fliegen alle 28–46 s trinken (nicht, wenn ein Raubtier am Ufer ist). Körner (Futterbeutel) höchstens 240 vom Nest locken den Schwarm hin, von dort trippelt er zum nächsten Korn (höchstens 210 weiter). Am Ende der Spur, mindestens 320 vom Nest: fressen in Ruhe 16 s = bereit (Ivys Schritte stören dann nicht, nur Krach); näher am Nest nur kurz, dann heim (Funk „So nah am Hügel bleiben sie wachsam“). Alarm: Ivy in Bewegung näher als 170 (mit Leise-Sohlen 90) oder Krach: der Schwarm erstarrt (Ring, kostet nur Zeit); näher als 110 oder noch mal Krach: pfeifend aufs Nest (erschreckt), der Pfiff lässt Ameisenigel in der Nähe sich eingraben. Raubtiere oder Dingos an Korn oder Ufer: still zurück aufs Nest. Nach 2 Fängen fliegt der Rest davon. Gerettete fliegen niedrig hinter Ivy her. Ruf = Papageienruf hoch (`CALL_DETUNE` 900). Testkarte Outback gerade mit Sittich-Schwarm + 1 Ameisenigel (`src/maps.js`). Geprüft mit `tools/screenshot.cjs`: Spur mit 3 Körnern bis zum Ende, Aufnehmen, Fang, Folgen. Dürre-Stufe (22. Dezember 2026, gebaut): Stufe = Tiefe im Durchlauf (`exp.step`, höchstens 2, Test `?dry=0/1/2`); hungriger: bemerkt das erste Korn bis 15 / 30 % weiter vom Nest, pickt an Zwischenkörnern 30 / 55 % kürzer, trippelt 25 / 50 % schneller. Donnervogel-Partner gebaut (22. Dezember 2026, `src/thunderbird.js`).
- **Arm-Scan (21. Dezember 2026, gebaut, nicht committet):** Fakt „Ein bunter Sittich, der in Termitenhügeln brütete.“, Ausgestorben „Dürren ließen sein Gras vertrocknen.“ Filme: Schwarm auf dem Termitenhügel, einer pickt Grassamen / kommst du nah, erstarren sie, dann fliegen sie pfeifend auf den Hügel (Kreuz) / Körnerspur weg vom Hügel streuen, weggehen, der Schwarm trippelt von Korn zu Korn, am Ende Ruf aufnehmen (`PK` in `stil-tests/arm-scan-animation.cjs`, Vorschau `node arm-scan-animation.cjs parakeet`). Ersetzt den Funkspruch `pkIntro`. Dazu `name_parakeet` und die Mehrzahl.
- **Arten-Bonus Gezwitscher** (Idee Andre, 21. Dezember 2026, geändert am selben Tag; gebaut am selben Tag, noch nicht committet): Die Sittiche sitzen auf dem Deck der Arche und trällern, die Crew freut sich und ist motivierter. Stufe I/II/III: **1 / 2 / 3 zufällige Eigenschaften von Tieren, die auf dieser Reise studiert werden, laufen auf der höchsten Stufe**; das kann eine Haupt- oder eine Nebenfähigkeit sein. In der Übersicht sind diese Boni extra farbig markiert („Sittich-Boost“). Umsetzung: `chirp()` in `src/collection.js` (`SPECIES_BONUS.parakeet = [1, 2, 3]`). Kandidaten sind die Arten-Boni der Crew-Arten unter episch und die Nebeneigenschaften unter Stufe 3 (der Sittich selbst nicht). **Vor jeder Lichtung neu gewürfelt** (Andre, 23. Dezember 2026): fester Zufall aus Reisezähler `coll.runN` (+1 nach jeder Reise), Lichtung `exp.step` und den Kandidaten; `finishClearing` ruft `refreshBoni()`, das `crewBoni(exp.step)` neu rechnet (Tank und Würfel bleiben). Vor der Reise (Zuflucht) zeigen die Karten noch keine Markierung, die Zusammenfassung sagt „Sittich-Boost: n zufällige Fähigkeiten je Lichtung auf höchster Stufe“; an Bord der Arche (Kartentisch) zeigen die Karten das türkise Feld „♪ Sittich-Boost“ für die nächste Lichtung. Beim Ankommen auf der Lichtung Funk „♪ Sittich-Boost: Bernsteinnase, …“ (`tellChirp` in `ClearingScene.js`, Text `chirpArrive`). Test: `?chirp=1/2/3`. Sammlung: Fachgebiet Vögel, Australien, Tierbuch, Werkzeuge Futterbeutel + Leise-Sohlen, Namen, Wissen (`fact_parakeet`, `ins_parakeet_*`).
- **Zuflucht (22. Dezember 2026, gebaut, nicht committet; Andre: „mach den Vogel fertig, ich teste später“):** wohnt bei den Kängurus im großen offenen **Kängurugehege ①** (`PENS.outback`; Andre: dort ist viel mehr Platz, die Termitenwiese ② war schon recht voll). Dafür stehen dort 3 Termitenhügel (`PK_MOUNDS`: 2 auf der Hochebene, 1 im begehbaren Teil). Sitzplätze oben auf den Hügeln, bei den großen auch auf dem Höcker daneben, und auf dem Fels der Hochebene (6, `pen.perches`); er fliegt hinauf, sitzt, ruft oder schläft dort und kommt mit einem Wunsch herunter (wie der Teratorn). Am Boden trippelt er, pickt (beim Füttern durch Hilde), trinkt. Holo-Tafel und Studienplatz rechts neben dem Ameisenigel vor der Hochebene (10.2, 0.3). Spielen: rollender Ball wie beim Ameisenigel. Tal: fliegt ins Tal und kreist über seinem Platz (`FLY`), Test `?valley=sittich`.
- **Junge (22. Dezember 2026, gebaut):** kleines rundes weißes Ei am warmen Brutplatz, Küken mit hellgrauem Flaum und Hakenschnabel (seltene Eltern färben Flaum und Bauch), halbwüchsig die Eltern-Figur kleiner (0,75) im matten Jugendkleid mit kurzem Schwanz (`stil-tests/vogeljunge.cjs`, `parakeetbaby`). Auf der Lichtung trippelt ein Junges hinter der Mutter. Test `?nursery=sittich`.

**Ameisenigel (Riesenschnabeligel, Megalibgwilia): Fang „Der Schnorchler“** (entschieden 17. Dezember 2026, Andre, zum Ausprobieren; Kategorie: Ort schaffen, mit Partnern):
- **Echt:** überhitzt sehr leicht (ab etwa 33 °C), schwimmt gut (Schnauze als Schnorchel), gräbt sich bei Gefahr senkrecht ein, frisst Termiten mit langer, klebriger Zunge.
- **Am Wasserloch:** kühlt sich in der Hitze im flachen Wasser ab, nur die Schnauze schaut heraus. Im Wasser nicht zu holen.
- **Ausflüge:** abgekühlt, watschelt er zu einem **aufgebrochenen Termitenhügel** und schleckt Termiten = bereit, danach zurück ins Wasser. **Je heißer die Dürre-Stufe, desto kürzer die Ausflüge.**
- **Wer bricht den Hügel auf:**
  - **Ivy gräbt selbst** (der Weg, den es immer gibt, nur an leeren Hügeln): kleines Loch, wenig Duft. Der Igel kommt nur, wenn der Hügel **nah am Wasser** liegt, zögerlich mit Pausen, frisst kurz.
  - **Ein großes Tier, das Ivy über den Hügel lockt, bricht ihn weit auf** (Termiten wimmeln, Duft reicht bis ins Wasser): Der Igel kommt **zielstrebig und schnell**, auch von weit her und in der Glut-Stufe, frisst lange und ganz vertieft (gräbt sich bei kleinem Krach nicht ein).

  | Partner | so bricht er den Hügel auf |
  |---|---|
  | Hornschildkröte | Körner auf den Hügel: frisst und wühlt ihn mit den Hörnern auf; steht dabei mit dem Rücken zu Ivy, beide am selben Hügel holbar |
  | Krokodil | Fisch auf den Hügel: kriecht schwer darüber und drückt ihn ein |
  | Donnervogel | Ivy ruft von hinter dem Hügel: stampft darüber und tritt ihn auf |
  | Riesenwaran | Futterspur für die Dingos führt über den Hügel: bricht bei der Jagd hindurch |
  | Dingos | Körner auf den Hügel: scharren danach und öffnen ihn **halb**; bis sie weg sind, traut sich der Igel nicht hin |
  | Känguru, Beutelwolf, Sittich | zu leicht, öffnen nichts |

- **Von selbst bricht kein Tier einen Hügel auf**, nur wenn Ivy es auslöst.
- **Zum Ausprobieren (Andre):** Manche Tiere will man eigentlich nicht weit vom Wasser weglocken. Darum auf den Karten auch Termitenhügel in Wassernähe einplanen und im Spiel prüfen, ob die Partner-Wege sich lohnen.
- **Raubtiere:** Für Donnervogel und Beutelwolf ist er Beute: Ist einer am Hügel, geht er nicht hin (nicht aufgeschreckt).
- **Dingos kommen, während er frisst:** Er gräbt sich ein, wartet und frisst dann weiter. Zählt nicht als aufgeschreckt (Grundregel Fairness).
- **Alarm-Pose:** gräbt sich senkrecht ein, nur ein Stachelfleck bleibt (kostet nur Zeit). Zu nah: watschelt zurück ins Wasser und taucht ab.
- **Warnruf des Sittichs:** Er gräbt sich ein (zählt nur, wenn Ivy den Alarm ausgelöst hat).
- **Aussehen gewählt: Entwurf D Stachelkugel** (21. Dezember 2026, Andre: fast kugelrund, dichte lange Stacheln, graues Fell, kurze Stupsschnauze). **Varianten (gewählt 21. Dezember 2026, Andre):** selten **S1 Goldstachel** (braunes Fell, goldgelbe Stacheln) und **S2 Rotfell-Igel** (rostrot, sandfarbene Stacheln); episch **E3 Nachtigel** (tiefblau, goldene Stachelspitzen) und **E4 Riesenigel** (1,2-mal so groß, sehr lange Stacheln); `RARE` in `echidna.cjs`, Kandidaten `stil-tests/echidna-varianten-selten.png`. **Bewegungen** (Vorschau `stil-tests/echidna-animation.html`): stehen (schnuppert), watscheln (kippt hin und her), Termiten schlecken (Zunge schnellt zweimal heraus), schnorcheln (schräg im Wasser, nasse Stacheln angelegt, Ringe um die Schnauzenspitze), eingraben (einmal; rückwärts = wieder heraus), eingegraben (Stachelfleck zittert), Alarm (Stacheln hoch, zittert), Freude (zwei Hüpfer), Ruf (Schnauze hoch, schnaubt), schlafen. Entwürfe A–D: `stil-tests/echidna-varianten.png`, Zeichnung `stil-tests/echidna.cjs` (seitlich, Kopf links; Posen stehen, watscheln, Termiten schlecken mit Zunge, schnorcheln, eingraben, Freude). Größe im Entwurf 2,0 (Rücken etwa auf Ivys Kniehöhe).
- **Gebaut (21. Dezember 2026, noch nicht committet):** Bewegungen stehen, laufen, lecken, schwimmen (nur Schnauze und Rücken über Wasser), eingraben/auftauchen, versteckt (Stachelfleck), Alarm, Freude, Ruf, schlafen. Verhalten `src/echidna.js`: liegt im Wasserloch, kühlt 7–11 s, geht dann zum nächsten offenen Hügel (Landweg vom Ufer höchstens 300), kleines Loch nur zögerlich mit Schnupper-Pausen und kurz (7 s), großes Loch zielstrebig und lange (22 s, vertieft: kleiner Krach stört nicht), danach zurück ins Wasser. Ivy gräbt mit der Schaufel (Aktion „Hügel aufgraben“, nur geschlossene Hügel am Boden). Partner: Hornschildkröte und Krokodil öffnen groß, Dingos halb (er wartet, bis sie weg sind), jagender Waran bricht Hügel auf. Sieht er Ivy beim Hingehen oder hört Krach: gräbt sich ein (kostet nur Zeit); bewegt sie sich beim Auftauchen zu nah: flieht ins Wasser (aufgeschreckt). Karte: 2 zusätzliche Hügel nah am Wasserloch (`maps/outback.cjs`, ganz hinten erzeugt, der Rest der Karte bleibt gleich). Offenes Hügel-Bild `termiteopen` (`stil-tests/australien.cjs` moundOpen). Gehege ② Termitenwiese mit Holo und Lernposten, Tal `?valley=igel`, Ruf = tiefer Pfeifhasen-Pfiff. Test: Outback-Karte hat gerade 2 Ameisenigel + 1 Hornschildkröte (`src/maps.js`). Arm-Scan (Holofilm, 21. Dezember 2026): abkühlen im Wasser und Termiten lecken / zu nah: gräbt sich ein / Loch in einen Hügel graben, weggehen, beim Lecken den Ruf aufnehmen (`ECH` in `stil-tests/arm-scan-animation.cjs`); die Stachel-Sätze stehen nur einmal in den defs, die Bilder verweisen darauf (Andre: 7,5 → 3,0 MB, `useSpines` in echidna.cjs). Offen: Ausflugslänge je Dürre-Stufe, Partner-Wege Krokodil/Dingo/Waran im Spiel prüfen.
- **Hügel am Weg der Hornschildkröte** (Andre, 21. Dezember 2026): Auf der Karte lag kein Hügel in ihrer Riechweite (200 vom Weg, nächster 363), der Partner-Weg ging nie auf. Jetzt steht hinter dem Busch am Ende ihres Pendelwegs immer ein Termitenhügel (`mound` in `src/meiolania.js`, mit Kollision, zählt für die Ameisenigel mit). Körner darauf: sie frisst mit dem Rücken zu Ivy und bricht ihn weit auf.
- **Arten-Bonus Einigeln** (Andre, 21. Dezember 2026, gebaut, nicht committet): auf jeder Lichtung kosten die ersten 1 / 2 / 3 Male Aufschrecken nicht den sanften Fang (Stufe I/II/III). Das Tier reagiert trotzdem wie immer (flieht, gräbt sich ein: kostet Zeit), nur der sanfte Fang bleibt. Statt des roten „!“ kommt dieselbe Plakette in Igel-Grau mit einer Stachelkugel (`fx-curl`, `stil-tests/fx.cjs`) und ein tiefer Plopp; beim allerersten Mal funkt Ivy „Puh, eingeigelt!“. Eine Stelle für alle Arten: ClearingScene nimmt `a.spooked` zurück, bevor das „!“ kommt (`curlLeft`). Verworfen: dass das Tier gar nicht flieht (müsste in jeder Art einzeln gebaut werden). `SPECIES_BONUS.echidna`, `boni.curl`, Test `?curl=1-3`. Andere Vorschläge waren Spürnase (Fundstellen zeigen Inhalt), Schnorchel (Ivy watet durch flaches Wasser), Hitzeschild (Dürre eine Stufe weniger).
- **Junge (21. Dezember 2026, Andre: „igel braucht auch tierkinder“):** legt ein Ei wie die Reptilien (echt: Kloakentier), kleines ledriges Ei am warmen Brutplatz; Baby (Puggle) fast kahl, rosig-grau, großer Kopf, Stummelstacheln; halbwüchsig grau mit kürzeren Stacheln; seltene Eltern vererben ihre Farben. `echidnababy` in `stil-tests/reptiljunge.cjs`, `YOUNG_SP.echidna` in `src/nursery.js`. Auf der Lichtung trippelt es hinter der Mutter; schwimmt, gräbt oder versteckt sie sich, steckt es in ihrem Beutel (unsichtbar, `trail.tuck`).

**Hornschildkröte (Meiolania): Fang „Die Pendlerin“** (entschieden 17. Dezember 2026, Andre; Kategorie: Richtung, mit Twist):
- **Aussehen:** anders als die Riesenschildkröte der Inseln: Hörner wie ein Rind, Keulenschwanz mit Stacheln, flacher breiter Panzer. Den Kopf kann sie **nicht** einziehen (echt: die Hörner passten nicht in den Panzer). Sie versteckt sich nie, sie stellt sich.
- **Aussehen gewählt (19. Dezember 2026, Andre): Entwurf C** (freundlich: großer Kopf, runde Augen, kurze Hörnchen, sandgelber Panzer mit Ringen). Entwürfe `stil-tests/meiolania-varianten.png`, Zeichnung `stil-tests/meiolania.cjs` (seitlich wie Waran und Krokodil, Kopf links). **Größe 1,45** (Andre: etwas kleiner als der Entwurf 1,6; Panzer knapp unter Ivys Hüfte), läuft in der Schlange mit.
- **Checkliste (19. Dezember 2026, Andre):** Wird der Fang unterbrochen, läuft die Leiste langsam zurück (nicht ganz weg). Junge ja (Schlüpfling und halbwüchsig, Brutplatz warm). Spielen: Ivy rollt eine Melone hin, sie stupst sie mit den Hörnchen zurück. Gehege ② Termitenwiese. Arten-Bonus legen wir fest, wenn wir dort sind. Seltene Kandidaten `stil-tests/meiolania-varianten-selten.png`.
- **Varianten (gewählt 19. Dezember 2026, Andre):** selten **S2 Rotpanzer** (rostrot, ockerne Kerne) und **S5 Höcker-Schildkröte** (grau, Höcker auf den Platten); episch **E2 Opal** (perlweiß, türkis-lila Kerne) und **E5 Glut-Panzer** (schwarz, glutrote Kerne). `RARE` in `meiolania.cjs`.
- **Gebaut (19. Dezember 2026, noch nicht committet):** Bewegungen stehen, laufen, fressen, trinken, Alarm (scharrt), Keulenschlag, starren, Freude, Ruf, schlafen (Kopf bleibt draußen). Verhalten `src/meiolania.js`: Pendelweg 130 waagerecht vom Ufer (trinkt) zu einem Spinifex-Busch (frisst), 3–5 s an jedem Ende, dann umdrehen. Sie sieht Ivy nur vor sich: in Bewegung bis 250, still erst ab 95. Gesehen: Alarm mit Ring (Ivy steht 3 s still → weiter); kommt Ivy weiter näher: Keulenschlag, Krach 260 (erschreckt alles in der Nähe, sie selbst ist dann erschreckt), sie flieht nie. Krach auf der Kruste: sie dreht sich zum Geräusch um. Aufnehmen und Fangen laufen halb so schnell (`slow` in SPECIES); sieht sie Ivy dabei, bricht es ab, der Aufnahme-Ring läuft langsam zurück (voll in 14 s). Krokodil an Land, jagender Waran oder Dingos in 240: sie starrt sie an und dreht sich nicht um. Futter in 200 um ihren Weg: sie frisst es 25 s mit dem Rücken zu allem. Ruf: Schildkröte −400 Cent. **Böse gucken beim Sich-Stellen** (Andre, 19. Dezember 2026, damit man es erkennt): bei Alarm, Starren und Keulenschlag halbes Lid und dicke dunkle Braue, die zur Schnauze abfällt (Neigung gleicht die Kopfdrehung aus); Vergleich `stil-tests/meiolania-boese.png`. **Testkarte Outback zeigt zum Testen nur 2 Arten (Andre):** Hornschildkröte (2) + Krokodil; Känguru und Waran auskommentiert (`src/maps.js`). **Gehege ② Termitenwiese gebaut** (19. Dezember 2026, noch nicht committet; `stil-tests/zuflucht-berg.cjs` Stück kaenguru, Kamera `VIEW=termiten`): die niedrige Stufe links vom Platz (Oberfläche jetzt Hintergrund, Pflanzen und 4 Termitenhügel als Raum-Dinge, damit die Tiere richtig davor und dahinter stehen), Tränke vorn links, Tor neben dem Brückenfuß, Infotafel; Gehege `room: true`, Ivys Weg hinten auf dem Pfad. Spielen: Ivy rollt eine Melone hin, sie stupst sie zurück, dann Freude. Tal: Wiese, langsam (10). `?valley=horn` gibt eine Schildkröte. **Junge gebaut** (19. Dezember 2026, noch nicht committet; `stil-tests/reptiljunge.cjs`, Vergleich `stil-tests/meiolania-junge.png`): kugelrundes Ei am warmen Brutplatz; Schlüpfling (0,34) mit großem Kopf, kurzem hohem Panzer, Hornknubbeln und Mini-Keule; halbwüchsig (0,62) mit halben Hörnern und kleiner Keule; seltene Eltern geben ihr Aussehen weiter. Nur Seitenansicht (von hinten gespiegelt). Auf der Lichtung läuft ein Junges hinter ihrem Schwanz (`trail` in YOUNG_SP). Test: `?room=nursery&nursery=horn`. **Arten-Bonus Huckepack** (Andre, 19. Dezember 2026, gebaut, noch nicht committet): Ist eine Hornschildkröte in der Crew, läuft sie auf jeder Lichtung (nicht Übungsinsel und Endling-Lichtung) am Ende der Schlange mit (die beste der Crew mit ihrem Aussehen; zählt nicht als Fang, kommt nicht mit an Bord). Laute Tiere (Dodo, Riesenschildkröte, Ente, Zwergflusspferd; **nicht der Papagei**, der ist in der Schlange nützlich; die großen fahren ohnehin auf der Lastenplattform) laufen nach dem Fang nach hinten zu ihr und hüpfen auf ihren Panzer, alle übereinander (Turm). Oben sind sie nur noch halb so weit zu hören (I), ein Viertel (II) oder gar nicht mehr (III) (`SPECIES_BONUS.meiolania` 0,5 / 0,25 / 0, `src/lineNoise.js`, ClearingScene `rideStep`/`seatRiders`). Test `?ride=1-3` (z. B. `?map=mauritius&ride=2&loud=5`).
- **Richtung ist nicht ganz neu** (Teratorn, Säbelzahnkatze: von hinten). **Der Twist** (wie das Erdmännchen im Zoo, aber mit nur 2 Blickrichtungen): Sie **pendelt** auf einem kurzen Weg (2–3 Felder) zwischen Wasser und einem Busch, an dem sie frisst, und **dreht am Ende um**, alle 4–6 s. Ihre Laufrichtung ist ihre Blickrichtung. Wer nur hinterherläuft, wird fast immer gesehen.
- **Der Fang dauert bei ihr länger** (Idee Andre; sonst ca. 2 s, bei ihr etwa doppelt so lang), und sie kann sich **währenddessen umdrehen und den Fang unterbrechen**. Dann ist sie alarmbereit (kostet nur Zeit). Gilt auch für das Aufnahme-Ritual. Ob der Fortschritt beim Unterbrechen ganz verloren geht oder nur langsam zurückläuft, im Spiel ausprobieren.
- **Lauter Boden:** Ihr Weg führt über den knirschenden Riss-Ring am Ufer (6f.0). Sie hört Schritte darauf und dreht sofort um; ohne Leise-Sohlen geht es dort kaum.
- **Die klugen Wege machen es leicht:**
  - **Krokodil-Köder:** Kommt ein Raubtier in ihre Nähe, bleibt sie stehen und dreht ihm die Hörner zu, dann rührt sie sich nicht mehr. Lockt Ivy das Krokodil mit einem Fisch vor sie, schaut sie starr dorthin, und der Fang läuft in Ruhe. Der Köder ist so ein Werkzeug für zwei Tiere.
  - **Futter:** Liegt Futter am Ende ihres Wegs, bleibt sie dort stehen und frisst mit dem Rücken zu Ivy, solange es reicht. Ivy muss vorher am anderen Ende versteckt sein (Boab, Felsen).
- **Alarm-Pose:** dreht Ivy die Hörner zu und scharrt. Zu nah: schlägt mit dem Keulenschwanz auf den Boden (Krach, alarmiert alle in der Nähe).
- **Wechselwirkung:** Sie bricht Termitenhügel **nur auf, wenn Ivy Körner darauf gestreut hat** (nie von selbst, nie die Hügel der Sittiche; Grundregel Fairness). Partner des Ameisenigels, siehe dort.
- **Bärenhöhle in der Zuflucht (gebaut 17. Dezember 2026, Andre: Variante A Felsgrotte mit Überhang):** vorn links in der Alk-Halle, gegenüber vom Alk-Sockel. Die Halle ist dafür vorn 7,2 Felder tiefer, die Höhle 5,8 × 7,2 Felder (Platz für mehrere Junge, jede weitere Rettung bringt eins). Fels an der Hallenwand, Felsdach mit Lampe, zwei Strohnester; Glas zum Gang, gelbe Pflegertür rechts vorn, Holotafel `bearcub` daneben. Gehege `bearcave` mit `room: true` (liegt vor dem Gang: Junge, Scheiben und Ivy werden im Raum sortiert). Neue Art `bearcub` (Bilder aus bear.cjs cub*), Höhlenbärin in `ENDLINGS` (3. Platz auf der Arche, Funk `bearArrived`), Tierbuch mit Eiszeit-Hinweisen und „Junge heimgebracht“. Test: `?room=aukhall&cubs=2`. Das Junge rollt sich regelmäßig zum Schlafen ein (12–25 s), kein eigenes Ankommen (Andre).

### 6f.0 Das Besondere: Dürre, alles dreht sich ums Wasserloch (entschieden 17. Dezember 2026, Andre; Einzelheiten noch Vorschlag)
Auf den Inseln und in der Eiszeit sind die Tiere über die Karte verteilt. In Australien gibt es wenig Wasser, und **alle Tiere kommen am Wasserloch (Billabong) zusammen**.
- **Gedränge am Wasser:** Auf engem Raum stört jeder Fang die anderen, und die **Reihenfolge wird zum Rätsel** (ohne Geschick). Ein Tageslauf auf jeder Lichtung (morgens verstreut, mittags am Wasser) ist **gestrichen** (Andre, 17. Dezember 2026): Die Dürre-Stufen steuern das Gedränge schon.
- **Wasserloch vergrößern (Idee Andre, 17. Dezember 2026; die eine neue Aktion des Bioms):** Auf **manchen** Karten (nicht immer) gibt es einen Weg, mehr Wasser ans Loch zu bringen. Man muss ihn auf der Karte suchen. Ist das Wasserloch größer, ist das Gedränge kleiner und die Tiere sind ruhiger: Sanfte Fänge werden leichter.
  - Vorschlag: Ein ausgetrocknetes Bachbett führt vom Wasserloch weg. Wer ihm folgt, findet die Ursache, z. B. Geröll oder einen umgestürzten Baum, der eine Quelle oder einen Bach staut. Ivy räumt ihn weg (wie die Eisschollen schieben: Laufen, kein Geschick), dann läuft das Wasser hörbar das Bett entlang, und das Loch wächst.
  - Das Bachbett ist der Hinweis: Man sucht nicht blind (Grundsatz: nichts muss man blind absuchen).
  - **Häufigkeit (entschieden, Andre):** etwa jede dritte Lichtung, nicht auf der Karte an der Reling angezeigt, eine kleine Überraschung.
- **Dürre wächst im Durchlauf (entschieden, Andre):** Je tiefer die Lichtung, desto weniger Wasserstellen und desto dichter das Gedränge. Die Karten an der Reling zeigen mit einem Symbol, wie viel Wasser eine Lichtung hat (kleine Wahl vor der Lichtung).
- **Lauter Boden (entschieden, Andre):** Der Ring mit Trockenrissen ums Wasserloch knirscht (aufgeplatzte Schlammkruste), außer mit Leise-Sohlen. Wer ans Wasser will, muss darüber. Je tiefer die Lichtung (Dürre), desto breiter der Ring; ist die Quelle freigeräumt, wird die Kruste zu weichem, stillem Schlamm. Vorschlag: abgeschälte Eukalyptusrinde raschelt wie das Laub auf den Inseln.
- **Keine zweite Ressource:** Die Hitze kostet nichts extra (kein Kühlwasser für die Arche), sie wirkt nur über die Lichtungen.
- **Es bleibt bei höchstens 2 fangbaren Arten pro Lichtung** (Karten, Planung, Tablet-Leistung). Die Paare bekommen gezielte Wechselwirkungen am Wasser (z. B. Känguru + Quinkana, Sittich + Meiolania).
- **Dazu je Lichtung 1 Art Störenfriede** (nicht zu fangen, wie die Makaken auf den Inseln; beide leben heute noch), je nach Kartentyp:
  - **Kakadu-Schwarm:** sitzt in den Bäumen am Ufer, aufgescheucht fliegt er kreischend auf und alarmiert alles am Wasser. Eine Alarmanlage als Schwarm, an dem man vorbeischleichen muss.
  - **Dingos:** streunen, klauen Futter aus Ivys Spur und jagen kleinere Tiere vom Wasser weg. Ivy kann das nutzen: Ein weggetriebenes Tier ist plötzlich allein.
    - **Aussehen gewählt (18. Dezember 2026, Andre): F** (`stil-tests/dingo.cjs`, Blatt `dingo-varianten-E-F-G-H.png`): eckige Form wie Säbelzahn (Entwurf C), rotgelbe Farbe mit weißen Socken, Brust und Schwanzspitze (Entwurf A), etwas größere Ohren, leichter dunkler Sattel, helles Auge mit Rand. Klein: Schulter unter Ivys Hüfte (SIZE 0,85). Bewegungen (gut, Andre): stehen, traben, schnüffeln, fressen, Futter tragen, trinken, Galopp, heulen, aufmerken; von hinten stehen, traben, Galopp (`stil-tests/dingo-animation.html`).
    - **Verhalten gebaut (18. Dezember 2026, `src/dingo.js`, Outback-Testkarte mit 2 Dingos):** Das Rudel streunt (trabt zu einem Ziel 260–520 weit, bleibt 3–7 s, schnüffelt), das erste führt, die anderen folgen versetzt. Futter in 420 Reichweite: im Galopp hin (1,5-faches Ivy-Tempo, sieht nach Stehlen aus), aufnehmen, ein kurzes Stück (90–150, von Ivy weg) wegtragen und dort fressen (Andre) (Funk „Die Dingos haben das Futter gefressen. Futter lockt sie …“), so lockt Ivy sie weg. Ein volles Loch in 560: hin und 5 s trinken, danach 45 s Ruhe an diesem Loch. Dingos in der Nähe eines Lochs: kein Känguru geht hin. Trinkt dort gerade eins, jagen sie es 2,6 s (es flieht in den Schatten, **nicht** erschreckt, 15 s satt), Funk „Die Dingos haben das Känguru vom Wasser gejagt! Lock sie vorher mit Futter woanders hin.“ Ivy näher als 85: das Rudel zieht weiter. Beim ersten Sehen: „Dingos! Die streunen hier überall herum …“. Nachgebessert (Andre): langsamer (streunen mit halbem Ivy-Tempo, jagen schnell), unterwegs bleibt jeder alle 3–7 s stehen und schnüffelt; jeder mit eigenem Takt (Schrittphase, Tempo ±10 %, Bildversatz), nicht mehr synchron; laufen nur über begehbares Land (vorher übers Wasser). Noch offen: eigener Ruf (Heulen), Heulen und Aufmerken im Spiel nutzen.
- **Verbindung zum Endling:** Die Flucht im Beutel endet am Billabong (6f.1).
- **Futter: genau 2 Sorten** (entschieden 17. Dezember 2026, Andre; wie in der Eiszeit): 1. **Futterbeutel = Körner** auf allen trockenen Karten (Sittich, Hornschildkröte, Dingos, Waran-Spur), im Regenwald Beeren; 2. **Fisch nur vom Angeln**, nur als Köder fürs Krokodil. Dingos fressen alles, was im Beutel ist.
- **Kein Wetter wie auf den Inseln (entschieden, Andre):** Regen und die anderen Wetterlagen fallen in Australien weg. An ihre Stelle tritt die **Trockenheit in etwa 3 Stufen**, die im Durchlauf zunimmt (Stufe auf der Karte an der Reling als Wasser-Symbol). Vorschlag:
  1. **Trocken:** Wasser reichlich, schmaler Riss-Ring (erste Lichtungen).
  2. **Dürre:** Wasser kleiner, breiterer Riss-Ring, erste Pfützen weg (mittlere Lichtungen).
  3. **Glut:** nur noch Reste, sehr breiter Riss-Ring, Hitzeflimmern, ausgeblichen wie Look C (tiefe Lichtungen).
  - **Nacht bleibt** (entschieden, Andre): wie auf den Inseln etwa jede 4. Karte, nie die erste. Passt zum nachtaktiven Beutelwolf.

### 6f.3 Kartentypen (entschieden 17. Dezember 2026, Andre)
Damit nicht jede Karte ein Wasserloch in der Mitte ist, hat jeder Kartentyp eine eigene Form des Wassers. Die Regel „alle zieht es ans Wasser“ bleibt. Die Lage wechselt außerdem je nach Seed.

| Kartentyp | Wasser | spielt sich so |
|---|---|---|
| **Outback** (Look C/D) | ein kleines Wasserloch, nicht immer in der Mitte (auch am Rand, an einer Felswand) | klassisches Gedränge an einem Ort |
| **Billabong** | langer, gebogener Altarm (U-Form) mit Binsen und Bäumen | viel Ufer, Tiere verteilen sich; das Krokodil bewacht nur einen Abschnitt, seine Lage macht viel aus |
| **Eukalyptus-Savanne** (Ocker) | mehrere kleine Pfützen, verstreut | Dürre wirkt am stärksten: Pfützen trocknen nacheinander aus; man wählt, an welcher man arbeitet |
| **Felsschlucht** (Look D) | Felsbecken in Stufen übereinander, Wasser tröpfelt herunter | enge Durchgänge, Blickrichtung zählt (Hornschildkröte); die Quelle liegt oben in der Schlucht |
| **Tasmanischer Regenwald** | ein Bach, genug Wasser, **keine Dürre** | grün, Farne, Nebel; knapp ist hier nicht das Wasser, sondern die Sicht (Farne verdecken Tiere); Heimat vor allem des Beutelwolfs |

- Die Dürre wirkt je Karte anders: Wasserloch schrumpft, Pfützen verschwinden, der Altarm zerfällt in Teile; im Regenwald gar nicht.
- Reihenfolge zum Bauen (Vorschlag): zuerst Outback + Billabong, dann Savanne und Schlucht, Regenwald zuletzt.
- **Outback gebaut (18. Dezember 2026, Testkarte `?map=outback`, noch nicht im Durchlauf):** maps/outback.cjs, Bilder in stil-tests/outback.cjs (Look D Roter Sandstein, ohne Abendlicht). Eckiges Wasserloch aus Kacheln (nicht immer in der Mitte), dunkler Schlammring mit Binsen, heller Ring mit Trockenrissen; trockenes Bachbett (2 Kacheln breit, eckig, Kiesel) führt vom Ufer weg, auf jeder zweiten Karte Geröll am Ende (gestaute Quelle, `spots.spring`). Eukalypten (viele am Wasser), Grasbäume, 1–2 Boabs, Termitenhügel, Sandsteinbrocken, Spinifex, Totholz; Randgürtel aus Fels, Spinifex und Bäumen im roten Dunst. Plätze: `spots.bed` (zum Graben), `spots.shade` (Schatten unter großen Eukalypten weit weg vom Wasser, fürs Känguru), `spots.water`. Karten haben jetzt ein Biom (`biome: 'australia'`): Rand-Karten zählen nur ohne dieses Biom als Eiszeit (Winterkleidung, Eiswind, Eiszeit-Musik, Polarlicht). Kein Angeln in Australien (noch keine Fische), Wetter nur Sonne.
- **Billabong gebaut (23. Dezember 2026, Testkarte `?map=billabong`, noch nicht im Durchlauf):** maps/billabong.cjs, Look D, dieselben Bilder wie das Outback (keine neuen Zeichnungen). Altarm als Kreisbogen (~230°, 3 Kacheln breit, Treppenkante), Öffnung je Karte in eine andere Richtung; von 24 Versuchen gewinnt der, der am wenigsten vom Inselrand abgeschnitten wird. Viele Binsen, Eukalypten dicht am Ufer, Totholz am Wasser, ein dunklerer Streifen Schwemmland mit Gras, außen Spinifex; Rand aus niedrigeren Felsen mit mehr Bäumen. Trockenkruste nur 1 Kachel breit (viel Wasser). Kein Bachbett, keine Quelle. Plätze: `spots.waters` (3 Stellen im Wasser: Arm, Scheitel, Arm), `spots.water` = Scheitel, `spots.dig`, `spots.shade`. Angeln im ganzen Altarm (src/fishing.js nimmt alle `spots.waters`). Zum Testen: Landkrokodil im ersten Arm (bewacht nur diesen Abschnitt) + 2 Donnervögel; keine Störenfriede (Kakadus später). Kartenname und Funk bei der Ankunft (`introBillabong`), dazu der fehlende Kartenname fürs Outback.
- **Eukalyptus-Savanne gebaut (23. Dezember 2026, Testkarte `?map=savanna`, noch nicht im Durchlauf):** maps/savanna.cjs, Boden in Look B (nur Ocker), Bilder wie im Outback (noch in Look D gezeichnet; ockerfarbene Fassungen später, falls nötig). 4 eckige Pfützen (7×5, 5×5, 5×3, 3×3 Kacheln) weit verstreut, nicht an der Plattform; je ein dunkler Schlammring, 1 Kachel Trockenkruste, ein grasiger Ring. Viele Eukalypten locker verteilt, 1 Boab, Grasbäume, 6 Termitenhügel, viel niedriges Gras (Büschel, **kein hohes Gras**: das hätte die Versteck-Wirkung, die für Australien nicht geplant ist), Spinifex; Rand aus lockeren Bäumen, Felsstufen und einzelnen Türmen. Plätze: `spots.waters` (Mitte jeder Pfütze, die größte zuerst, für „Pfützen trocknen nacheinander aus“), `spots.water` = größte, `spots.pools` (Kacheln je Pfütze), `spots.dig`, `spots.shade`. Zum Testen: 2 Riesenkängurus + Sittich-Schwarm, 2 Dingos.
- **Felsschlucht gebaut (23. Dezember 2026, Testkarte `?map=gorge`, noch nicht im Durchlauf):** maps/gorge.cjs, Look D, Bilder wie im Outback. Die Schlucht läuft auf dem Bildschirm von oben nach unten (Plattform am Eingang), links und rechts hohe Felsrücken (Plateaus, je höchstens 3 Rampen; neue Baukasten-Einstellung `plateauMerge` in maps/island.cjs: überlappende Kreise zählen als ein Rücken, sonst rissen Löcher hinein; alle anderen Karten unverändert). Auf dem Boden eine Kette aus 2–4 Felsbecken, zum Ende hin kleiner, die Quelle (Geröll, `spots.spring`) am Ende der Schlucht. Zwischen den Becken Felsturm/Wand an einer und Felsstufe an der anderen Seite: enge Durchgänge. Oben auf den Rücken Türme, Grasbäume, Termitenhügel, Spinifex. Wasser kann nicht auf den Plateaus liegen (Baukasten), darum sind die „Stufen“ nur der Boden zwischen den Becken; Wasser, das herunterrinnt, wäre ein eigenes Bild (später). Zum Testen: Hornschildkröte + Riesenwaran, 2 Dingos.
- **Nachgebessert (23. Dezember 2026, Andre):** Alle Australien-Karten waren kleiner als die Inseln (Radius 14,5, 500–620 Landkacheln); jetzt Radius 16 wie die Eiszeit-Karten (etwa 600–850 Kacheln plus Wasser), eine zu kleine Regenwald-Variante ersetzt. Fische lagen in der Savanne auf dem Randgürtel (der zählt nicht als Land): Angeln in Australien jetzt nur auf echten Wasserkacheln. Schlucht: statt durchgehender Felsrücken einzelne kleinere Felsklötze mit Lücken (Dingo blieb in einer Felsecke zappelnd hängen); Dingos laufen wie der Donnervogel einen Umweg, wenn die gerade Linie versperrt ist.
- **Umgebaut (23. Dezember 2026, Andre):** Felsschlucht ohne Felsrücken (die vielen Plateaus waren ungünstig, der Felsrand der Karte reicht; alte Fassung mit `GORGE_RIDGES=1` beim Bauen). Billabong: der Altarm liegt jetzt als 3 Kacheln breites Band direkt am Felsrand, rund drei Viertel herum, die Lücke oben am Aufzug; man kann nicht mehr außen herum laufen, die Mitte ist frei wie auf einer Insel (neue Baukasten-Einstellung `lagoonMinCd` in maps/island.cjs), Radius 17 (620–670 Landkacheln).
- **Weitere Nachbesserungen (23. Dezember 2026, Andre):** Dingos springen über Stufen und Felskanten (kurzer Bogen, `JUMP_T`/`JUMP_H` in src/dingo.js), sie blieben sonst in Felsecken hängen. Regenwald: Farne weicher, Entwurf A aus `stil-tests/regenwald-farne.png` (breite, weiche Wedel mit heller Mittelrippe; `node stil-tests/regenwald.cjs farne`). Weiße Streifen am Wasser behoben (auch Schmelzwassertal und Nadelwald): Randgürtel-Kacheln und Kacheln an Furten bekommen zum Wasser hin eine Uferkante (das Wasser liegt 10 px tiefer); Nebelstücke stoßen genau aneinander statt sich zu überlappen (der halb durchsichtige Nebel gab dort einen hellen Strich).
- **Tasmanischer Regenwald gebaut (23. Dezember 2026, Testkarte `?map=rainforest`, erster Entwurf):** maps/rainforest.cjs, Aufbau wie das Schmelzwassertal: Bach aus dem Nebel durch einen kleinen Tümpel, 2 Furten aus Steinplatten, Kiesufer. Neue Bilder `stil-tests/regenwald.cjs` (Vorschau regenwald.png): Südbuche und Baumfarn (Kronen wiegen), Bodenfarn (kein Hindernis), bemooster Fels und Stamm; Waldboden mit Moosflecken, Laub und Pilzen. Keine Kruste, nichts zum Graben, Wetter Sonne oder Nebel (`?weather=fog`). Dass Farne Tiere verdecken, kommt später. Beutelwolf-Versteck und Hornschildkröten-Busch nehmen dort Farne und bemooste Felsen, die Hornschildkröte setzt keinen Termitenhügel. Zum Testen: 2 Beutelwölfe + Hornschildkröte.
- **Donnervogel läuft nicht mehr übers Wasser (23. Dezember 2026, Andre):** Wilde Tiere laufen sonst geradeaus zum Ziel (nur Stufen halten sie auf). Der Donnervogel flieht jetzt zu einem Ziel mit freiem Weg und läuft auf allen Wegen um Wasser herum (Wegsuche wie Ivy, `ClearingScene.findPath`). Andere Arten können am Billabong dasselbe Problem haben, prüfen.
- **Rand felsig statt Wald (Andre, 18. Dezember 2026):** Randgürtel aus großen Sandsteinblöcken (Felswände, Felstürme, niedrige Felsstufen; stil-tests/outback.cjs `block`/`crag`, Vorschau outback-felsen.png), dazwischen Spinifex und Brocken, nur selten ein Eukalyptus oder Termitenhügel.
- **Ivy in Australien: Entwurf D (Andre, 18. Dezember 2026):** breiter Strohhut mit korallfarbenem Band, helles Hemd, türkises Halstuch, keine Fliegerbrille (Entwürfe stil-tests/ivy-sommer.png). Bögen girls-* (girl.cjs SUMMER, SUMMER_PICK), auf Karten mit `biome: 'australia'`.
- **Wiegende Kronen (18. Dezember 2026, Andre: „toll“, überall):** Bäume aus zwei Bildern, Stamm (prop-<Art>) und Krone (prop-<Art>c, Ursprung = Astansatz); das Spiel dreht nur die Krone um ±1–2° (langsames Schwingen + Böen, die über die Karte ziehen), nur die sichtbaren, kein zusätzliches Bild je Bewegung. In der Zeichnung trennt die Marke `<!--crown-->` Stamm und Krone; tools/build-art.cjs `SWAY` (Drehpunkte je Bild) macht daraus beide Bögen. Eingebaut: Eukalyptus, Ebenholz, Affenbrotbaum, Tamarinde, Mangrove, Schraubenbaum, Lärche (Steppe), Fichte (Nadelwald); Stärke je Art in ClearingScene `SWAY_AMP` (Nadelbäume steifer). Die Kronen werden auch durchsichtig, wenn jemand dahinter steht. Palmen bleiben bei ihren 24 Bildern.
- **Outback-Bäume kräftiger (Andre, 18. Dezember 2026):** Eukalyptus-Stamm lachsfarben, Laub grüner, Boab warm graubraun (nur im Outback; australien.png bleibt).
- **Staubteufel (18. Dezember 2026):** auf Australien-Karten alle 16–34 s ein Wirbel in Sichtweite (höchstens 2), zieht 8–13 s langsam über die Ebene, wächst beim Entstehen, verpufft am Wasser und am Rand. Nur Stimmung, keine Wirkung auf Tiere. Bild fx-dustdevil (12, stil-tests/outback.cjs dustDevil).

### 6f.2 Look (entschieden 17. Dezember 2026, Andre; zweiter Entwurf stil-tests/australien.cjs → australien.png)
- **Farben:** C (Mittagshitze, ausgeblichen) und D (roter Sandstein, Abendlicht) dürfen beide für Karten verwendet werden. **Nicht mischen** (kein Gras mit roten Flecken durcheinander); die Eukalyptus-Savanne (B) nur in Ocker.
- **Wasserloch:** Treppenkante entlang der Kacheln (eckig wie der See im Schmelzwassertal), dunkler Schlammring mit Binsen, außen ein heller Ring mit Trockenrissen (zeigt die Dürre; je trockener die Lichtung, desto breiter könnte er werden).
- **Eukalyptus:** weißer Stamm (Geisterbaum), gegabelt, eckige silbergrüne Laubbüschel mit Lücken.
- **Grasbaum:** schwarzer, verkohlter Stamm, grüner Schopf aus dünnen Halmen, darunter ein Rock aus trockenen Halmen, meist ein langer heller Blütenspeer.
- **Boab (Flaschenbaum):** grauer, bauchiger Stamm, kurze dicke Äste, kleine lockere Krone mit Laub. Sparsam setzen, 1–2 pro Karte als Blickfang.
- **Felsen:** klein, flach, oben abgeflacht (roter Sandstein mit Schichtlinien), in allen Looks.
- **Dazu:** Termitenhügel (hoher kantiger Kegel mit Nebenspitze), Spinifex-Bulte, ausgeblichenes Totholz.
- **Geröll am Ende des Bachbetts:** Steinhaufen mit Ast, dahinter ein feuchter Fleck (die gestaute Quelle, 6f.0).
- **Offen: Bachbett** sieht als weiches Band seltsam aus, **muss eckig werden** (wie die Treppenkante am Wasserloch). Machen wir später.
- Kakteen gibt es nicht (wachsen von Natur aus nur in Amerika). Palmfarn als mögliche weitere Pflanze (Regenwald, Billabong), noch nicht gezeichnet.
- Australische Tiere sind im Entwurf noch nicht drin.

### 6f.1 Endling: die Diprotodon-Mutter (entschieden 17. Dezember 2026, Andre; Ablauf 21. Dezember 2026; noch nicht gebaut)
- **Warum:** größtes Beuteltier, das je lebte (so groß wie ein Nashorn), und der Beutel ist typisch Australien. Das Känguru bleibt ein normales Tier. Der Diprotodon wechselt dafür von den normalen Arten zum Endling, sein Platz geht an den **Riesenschnabeligel**.
- **Muster der Endlinge:** Ei (Elefantenvogel), Junges (Höhlenbärin), Beuteljunges (Diprotodon).
- **Hinweise:** offen.
- **Aussehen der Mutter: Entwürfe A–D** (24. Dezember 2026, `stil-tests/diprotodon-varianten.png`, `node stil-tests/diprotodon-varianten.cjs`, Figur `stil-tests/diprotodon.cjs`): A naturnah graubraun, B knuffig (großer Kopf, große Augen, rosa Nase), C Outback-Rot mit dunklem Sattel, D Riesenwombat (dunkel, zottig, eckige Nase). Je stehen, gehen, brummen, Junges schaut hinten aus dem Beutel; Größe: gut einen Kopf höher als Ivy, mehr als doppelt so lang (Nashorngröße). Andre wählt, dann Junges, Bewegungen und Beutel mit Ivy.
- **Ablauf (entschieden 21. Dezember 2026, Andre):**
  1. **Ankunft:** Ivy sieht die Mutter vorbeiziehen und staunt (wie beim Elefantenvogel).
  2. Aus dem Beutel fällt ein Junges. Es läuft verzweifelt hinter der Mutter her, ist aber zu langsam.
  3. **Phase 1, Einholen:** Ivy nimmt das Junge mit, holt die Mutter ein und will es unbemerkt im Gehen zurück in den Beutel stecken. Das Junge plumpst hinein, die Mutter brummt zufrieden: **Teil 1**. Dabei flutscht Ivy aus Versehen mit hinein, kopfüber, ihre Füße schauen heraus.
  4. Der Beutel ist **nach hinten offen** (wie beim Wombat, dem heutigen Verwandten). Ivy dreht sich um, ihr Kopf und das Köpfchen des Jungen schauen nebeneinander nach hinten heraus. **Ivy ist der Rückspiegel:** Hinten taucht eine **Dingo-Bande** auf, die Mutter rennt schneller.
  5. **Phase 2, erste Dingo-Welle:** Ivy wirft Köder hinten aus dem Beutel (Köder kennt man vom Angeln). Die Mutter schnaubt laut und rennt weiter: **Teil 2**.
  6. **Phase 3, zweite Dingo-Welle:** wieder mit Ködern. Ist die Bande weg, erreicht die Mutter den Billabong und brummt tief und erleichtert: **Teil 3**.
  7. **Belohnung:** Die Mutter bemerkt Ivy im Beutel, schnuppert an ihr und überlässt ihr das Junge. Schnitt, ab nach Hause.
- **Kein Geschick, kein Scheitern:** Die Dingos rücken in Stufen näher. Ist einer nah genug, wirft Ivy einen Köder, egal in welchem Moment, und er bleibt daran hängen. Wer spät wirft, lässt sie nur aufholen, die Flucht dauert dann länger. Keine Weggabelungen, kein Buschfeuer.
- **Rufaufnahme:** Teil 2 und 3 nimmt Ivy aus dem Beutel auf (gedämpft, Herzschlag im Hintergrund). Der Ring mit den 3 Abschnitten bleibt über der Mutter sichtbar.
- **Dingos:** in Wirklichkeit erst viel später in Australien, passt aber (Spaß vor Genauigkeit); sie sind im Biom ohnehin als Störenfriede eingeplant.

### 6f.4 Checkliste: Australien spielbar machen (Stand 23. Dezember 2026)
Alle 8 Arten sind gebaut, aber nur auf der Testkarte `?map=outback`. Im Durchlauf kommt Australien noch nicht vor: Das Outback steht nicht in `HABITAT` (src/maps.js), und `BIOMES` (src/collection.js) hat für Australien kein `built: true`.

**1. Karten (das größte Stück, 6f.3)**
- [x] Billabong: langer, gebogener Altarm, das Krokodil bewacht einen Abschnitt (Karte gebaut 23. Dezember 2026, Testkarte; Arten und Kakadus offen)
- [x] Eukalyptus-Savanne (Ocker): mehrere kleine Pfützen, die nacheinander austrocknen (Karte gebaut 23. Dezember 2026, Testkarte; Austrocknen kommt mit den Dürre-Stufen)
- [x] Felsschlucht: Felsbecken in Stufen, die Quelle liegt oben (Karte gebaut 23. Dezember 2026, Testkarte)
- [x] Tasmanischer Regenwald: Bach, keine Dürre, Farne verdecken die Sicht (Heimat des Beutelwolfs) (Karte gebaut 23. Dezember 2026, Testkarte; Farne verdecken noch nicht)
- [ ] Outback fertigmachen: Bachbett eckig statt weich (6f.2)
- [x] Wer lebt wo: je Kartentyp festlegen, welche Arten vorkommen (höchstens 2 fangbare Arten pro Lichtung, Waran immer mit Dingos). **Vorschlag eingebaut 23. Dezember 2026** (`HABITAT` in src/maps.js, Zahl = höchstens so viele):

  | Karte | Arten |
  |---|---|
  | Outback | Känguru 3, Krokodil 1, Donnervogel 2, Ameisenigel 3, Waran 1, Sittich-Schwarm |
  | Billabong | Krokodil 1, Donnervogel 2, Ameisenigel 3, Hornschildkröte 3 |
  | Eukalyptus-Savanne | Känguru 3, Sittich-Schwarm, Hornschildkröte 3, Ameisenigel 3 |
  | Felsschlucht | Hornschildkröte 3, Waran 1, Känguru 3, Beutelwolf 1 |
  | Regenwald | Beutelwolf 2, Hornschildkröte 3 |

  Regeln: **Donnervogel nur zusammen mit Sittich oder Ameisenigel** (sein Lockruf ist der Ruf eines kleinen Tiers; `NEEDS` in src/expedition.js), **außer Ivy hat einen der beiden Rufe im Durchlauf schon aufgenommen**, dann kommt er auch mit anderen Arten. Waran bringt immer 2 Dingos mit. Sittiche nur als ganzer Schwarm (3–4). Känguru nur, wo es genug Schattenplätze gibt (`pickIsle`). Wie überall 4–6 Tiere je Lichtung; weil Krokodil und Waran einzeln kommen, dürfen ihre Partner bis zu 3 sein.

**2. Ins Spiel einbinden**
- [x] Kartentypen in `HABITAT` und `MAP_BIOME` eintragen, damit sie im Durchlauf an der Reling auftauchen (23. Dezember 2026; im Durchlauf stellt `ausAnimals` in src/maps.js die Tiere hin: Kängurus in den Schatten, Krokodil an den ersten Wasserabschnitt, alle anderen suchen sich ihren Platz selbst)
- [x] Australien in `BIOMES` als spielbar markieren (heute „bald“), Freischalten bei 150 Wissen prüfen (23. Dezember 2026 `built: true`; Nacht und im Regenwald Nebel als Wetter in src/weather.js)
- [ ] Anreise kostet 5 Energie (`TRAVEL`): im Spiel ausprobieren

**3. Dürre-Stufen (6f.0)**, bisher ist nur die knirschende Trockenkruste gebaut
- [x] Je tiefer die Lichtung, desto trockener: Trocken → Dürre → Glut (gebaut 23. Dezember 2026, `src/drought.js`: Lichtung 1 trocken, 2–3 Dürre, ab 4 Glut, je Karte zu 35 % eine Stufe milder, so wird die Wahl an der Reling eine kleine Entscheidung; `?dry=0/1/2` zum Testen)
- [x] Je Stufe: Wasser kleiner, Riss-Ring breiter; bei Glut Hitzeflimmern und ausgeblichene Farben (Look C). Gebaut: Der Boden bleibt gebacken, ausgetrocknetes Wasser legt sich zur Laufzeit als rissiger Schlamm darüber (auf Bodenhöhe, mit Uferstufe zum übrigen Wasser), ist Land und knirscht wie die Kruste, man kann darin graben; ein Ring trocknet nur, wenn danach noch mindestens 6 Kacheln bzw. 30 % Wasser bleiben (Platz für Tiere im Wasser). Glut: heller, warmer Schleier, der sanft pulsiert, und mehr als doppelt so oft Staubteufel; Dürre: ein Hauch davon. Kein echtes Flimmern (Shader wäre zu teuer fürs Tablet). Funk beim ersten Mal Dürre bzw. Glut. Sittich-Schwarm (schon vorher) und Ameisenigel (kürzere Ausflüge: 100/80/60 %) richten sich nach der Stufe
- [x] Wasser-Symbol auf den Karten an der Reling: **Sonnen statt Tropfen** (Andre: Tropfen sehen nach Regen aus): 1/2/3 kräftige Sonnen mit Wort Trocken/Dürre/Glut statt des Wetters (Nacht zeigt zusätzlich den Mond); das Vorschaubild im Loch wird bei Dürre/Glut heller
- [x] Wirkung je Kartentyp: Outback: Wasserloch schrumpft Ring um Ring. Billabong: Lücke im Altarm (Dürre 1, Glut 2 Lücken, 3 Teile). Savanne: je Stufe trocknet die kleinste Pfütze ganz aus (mindestens 2 bleiben), bei Glut schrumpfen die übrigen. Schlucht: großes Becken schrumpft, bei Glut ist das kleinste weg. Regenwald: keine Dürre
- [x] Nacht etwa jede 4. Karte, nie die erste (wichtig für den Beutelwolf): läuft wie auf den Inseln (`WEATHERS` in src/weather.js); ob alle Australien-Arten nachts gut aussehen und sich sinnvoll verhalten, im Spiel prüfen

**4. Quelle freiräumen (die eine neue Aktion des Bioms, 6f.0)** — **auf Eis (Andre, 23. Dezember 2026):** erst die Karten mit Dürre-Stufen eine Weile spielen, dann entscheiden, ob es das braucht
- [ ] Bachbett und Geröll (`spots.spring`) sind schon zu sehen. Es fehlt: Geröll wegräumen → Wasser läuft hörbar das Bachbett entlang → Wasserloch wächst, Kruste wird zu leisem Schlamm, Tiere werden ruhiger

**5. Störenfriede**
- [x] Dingos: eigenes Heulen fehlt, Heulen und Aufmerken sind im Spiel noch nicht genutzt. **Gebaut 23. Dezember 2026** (`src/dingo.js`): Rastend heult das Rudel alle 32–55 s (nachts 14–24 s), einer nach dem anderen (0,7 s versetzt), weit zu hören (1300, leiser mit Abstand): so weiß man, wo es ist; Funk beim ersten Mal, wenn Ivy sie nicht sieht. Ton: Wolfsheulen aus dem Zoo-Spiel (`Sounds/Wolf Howl.wav`), höher gestimmt, kürzer, ohne tiefste/schärfste Töne, leise (`dingo_1/2`, VOL 0,3). Aufmerken: Kommt Ivy näher als 160, heben alle den Kopf und schauen zu ihr (Vorwarnung); geht sie wieder (über 185), machen sie weiter; erst unter 85 zieht das Rudel weiter (wie vorher)
- [x] Kakadu-Schwarm: **Verhalten gebaut 23. Dezember 2026** (Andre: selbstständig fertig machen, Aussehen am Ende wählen), `src/cockatoo.js`, auf Billabong (3 Schwärme) und Regenwald (2), Dingos auf den anderen Karten. Je 3 Vögel in einem Baum am Wasser (Eukalyptus/Südbuche, nur auf begehbarem Land). Ivy in Bewegung näher als 230: einer stellt die Haube auf und späht (Vorwarnung, kostet nur Zeit); bleibt sie stehen oder geht weg, beruhigt er sich. Näher als 150 oder länger als 2,2 s im Warnkreis herumlaufen: der Schwarm fliegt kreischend auf (Papageienruf tiefer), das ist Krach (560) für alle Tiere am Wasser, dann kreisen sie und landen in einem anderen Uferbaum weg von Ivy, 18 s Ruhe. Krach nah am Baum (Kruste, Rennen) löst sofort aus. Leise-Sohlen: Abstände ×0,57, Nebel ×0,7, nachts schlafen sie. Funk beim ersten Sehen und beim ersten Alarm. Ameisenigel und Beutelwolf reagieren über den Krach wie auf anderen Lärm (keine eigene Regel).
  - **Aussehen A Gelbhaubenkakadu** (gewählt 23. Dezember 2026, Andre; Entwürfe `stil-tests/kakadu-varianten.png`: A naturnah, B knuffig, C Rosakakadu, D Rabenkakadu). Bewegungen in `stil-tests/kakadu.cjs` (sit 48, wary 12 Haube hoch und bleibt, screech 24 kreischend auffliegen, fly 12, sleep 48), Bögen `cockatoo-*`; im Spiel 0,8-fach (neben der Krone sonst zu groß), sitzen oben in der Krone, der Späher schaut zu Ivy.
  - **Vorschlag (23. Dezember 2026, noch nicht entschieden):** Kakadus behalten, aber schlicht wie die Makaken: sitzen in ein paar Uferbäumen, wer zu nah kommt, löst sie aus, sie fliegen kreischend auf und alarmieren alles am Wasser. Weiter gilt: je Lichtung nur eine Art Störenfriede. Damit gibt es Futter-Karten (Dingos ablenken) und Schleich-Karten (am Schwarm vorbei). Weil Kakadus und knirschende Kruste beide „leise ans Wasser“ bedeuten: Kakadus auf Billabong und Regenwald, Dingos auf Outback, Savanne und Schlucht.

**6. Endling: Diprotodon-Mutter (6f.1)**
- [ ] Hinweise für die Spur (3 eigene wie bei der Höhlenbärin), noch offen
- [ ] Mutter und Junges zeichnen und bewegen, Flucht im Beutel mit zwei Dingo-Wellen und Ködern
- [ ] Gehege in der Zuflucht, Bonus (z. B. 4. Platz auf der Arche?), Tierbuch

**7. Rundherum**
- [ ] Musik für Australien (bisher läuft die Insel-Musik)
- [ ] Arche, Absprung und Zwischensequenzen im Sommer-Look (die Eiszeit hat dort Wintersachen, für Australien gibt es noch nichts; Ivy mit Strohhut nur auf der Lichtung)
- [ ] Funk-Sätze beim ersten Besuch (Dürre, Quelle)
- [ ] Kompletter Testlauf: Zahlen einstellen, Tablet-Leistung prüfen

**Reihenfolge (Vorschlag):** zuerst 2 (das Outback allein im Durchlauf spielbar), dann Dürre-Stufen und Quelle, dann Billabong mit Kakadus, danach die übrigen Karten, zuletzt der Endling.

## 6g. Biom 4: Kreidezeit (Brainstorming 29. Dezember 2026, Andre; noch nichts gebaut)
Farben und Kartentypen stehen in 6a. Das Biom soll sich schon vom Setting her von den anderen unterscheiden: **Ivy ist hier die Kleine.**

### 6g.1 Was man mitnimmt (entschieden)
Nach Größe aufgeteilt:
- **Kleine Dinos** (bis etwa Schaf-Größe): normal fangen, der Hauptteil.
- **Große Dinos:** nur ein Ei mitnehmen, seltener und besonders. Es wird in der Zuflucht ausgebrütet (Prägung, 5.3).
- **Kolosse:** nur vor Ort mit dem Arm-Scan studieren, sie sind spektakuläre, bewegte Kulisse.
- **Babys bleiben Babys**, sie sind im Verhältnis schon groß genug. Vorschlag: Ein Triceratops-Baby schlüpft klein und wächst höchstens bis Nashorn-Größe.

### 6g.2 Arten (entschieden)
| Dino | Weg | Das Besondere |
|---|---|---|
| **Microraptor** | fangen | gleitet von Baum zu Baum |
| **Velociraptor** (truthahngroß, gefiedert) | fangen | Rudel, das Ivy selbst verfolgt (6g.4) |
| **Protoceratops** | fangen | kleine Herde, stellt sich schützend zusammen |
| **Pachycephalosaurus** (jung) | fangen | rammt alles mit dem Kopf, auch die Prallblase |
| **Flugsaurier-Küken** | fangen | übt an der Klippe das Fliegen |
| **Psittacosaurus** | fangen | klein und friedlich, Papageienschnabel, Borsten am Schwanz; der knuffige Gegenpol zum Raptoren-Rudel |
| **Triceratops** | Ei | Mutter bewacht das Nest und ist die Hürde |
| **Ankylosaurus** | Ei | Schwanzkeule schlägt die Prallblase wie einen Golfball |
| **T-Rex, Brachiosaurus** | Scan | Kolosse, die die Lichtung verändern |

Das sind 8 Arten für die Zuflucht wie in den anderen Biomen, dazu der Endling (Maiasaura-Mutter, 6g.11).

### 6g.3 Sicherheit: die Prallblase (entschieden)
Kommt ein Raubdino zu nah, bläst sich um Ivy automatisch eine große, durchsichtige Kugel auf. Der Dino rutscht ab und rollt oder kickt sie über die Lichtung. Das macht den bedrohlichen Moment witzig. Kein Tod, kein Extraknopf. Ausgelöst wird sie von Ivys Schutzanzug (6g.7).
- **Preis (Vorschlag):** Zeitenergie weg, die kleinen Dinos sind aufgeschreckt, Ivy landet woanders.
- **Jeder reagiert anders (Vorschlag):** T-Rex kickt sie quer über die Lichtung · Raptoren springen drauf, rutschen ab und rollen sie zu mehreren · Triceratops-Mutter schiebt sie mit den Hörnern vom Nest weg · ein neugieriges Jungtier will nur damit spielen.
- **Natürlich vorher von Profis getestet.** Text vor dem Abflug (Vorschlag): Noah: „Von drei Profis getestet! Zwei empfehlen sie weiter.“ Ivy: „Und der dritte?“ Noah: „Der rollt noch.“

**Der dritte Tester (Idee Andre):** Bei der Ankunft am Landeplatz sieht man im Hintergrund, wie ein Velociraptor einen Wissenschaftler in der Prallblase durch die Gegend rollt. Es bleibt **unkommentiert**: kein Funk, keine Sprechblase, kein Ausrufezeichen. Reine Kulisse, nicht anklickbar. Zusammen mit Noahs Spruch ein Witz in zwei Teilen, und die Szene erklärt die Blase ohne Text.
- Vorschläge: Der Wissenschaftler hat sich damit abgefunden (verschränkte Arme oder kopfüber Notizen). Beim ersten Besuch immer, danach selten und jedes Mal anders: Raptor schläft auf der Blase, während er liest · drei Raptoren schieben in die Gegenrichtung · der T-Rex kickt ihn weit hinten über den Horizont. Lebt das Raptoren-Rudel in der Zuflucht, steht er eines Tages wacklig in der Haupthalle, auch das ohne Kommentar.

### 6g.4 Das Raptoren-Rudel (Rudelfang entschieden, Ablauf Vorschlag)
Ein echter Krimi, nichts für schwache Nerven: **Nicht Ivy schleicht sich an, sondern das Rudel.** 3 Raptoren, nur auf tieferen Lichtungen.
1. **Spur:** Farne rascheln, kurz schaut ein Federschopf heraus. Sie haben Ivy längst gesehen.
2. **Ablenkung:** Einer stellt sich offen hin und schaut sie an, die anderen beiden schleichen von den Seiten an. Man erkennt sie nur an wackelnden Farnen.
3. **Kernregel: Hinschauen hält sie auf.** Schaut Ivy zu einem Schleicher, erstarrt er ertappt, die anderen rücken weiter vor. Alle drei hat sie nie gleichzeitig im Blick.
4. **Fang:** Ausgelegtes Futter lockt sie aus der Deckung. Sind alle drei draußen, streiten sie sich darum: Zeitfenster mit grünem Balken. Das ganze Rudel auf einmal, ein gemeinsamer Ring wie bei den Mammuts.
- **Wenn es schiefgeht:** Alle drei springen, die Prallblase geht auf, sie rollen Ivy davon. Danach beginnt das Rudel von vorn, etwas vorsichtiger.
- **Ton:** Kommen sie näher, wird die Umgebung leiser und man hört Klackern aus ihrer Richtung. Die wackelnden Farne müssen auch ganz ohne Ton genügen.
- **Zuflucht:** Sie schleichen sich zu dritt an Prof. Noah an, er merkt es nie.

### 6g.5 Stimmung und Kolosse (Vorschlag)
- **Kolosse wirken auf den Fang:** Stampft einer vorbei, übertönt er Ivys Schritte, ein Zeitfenster zum Anschleichen. Kommt der T-Rex, erstarren alle Tiere, auch Ivy sollte stillstehen.
- **Bewegung:** Sie ziehen auf festen Bahnen durchs Bild, laufen aber nie frei herum (für die Herde im Tal der Riesen entschieden, 6g.6). Das lockert die Regel „nur feste Posen an einem festen Platz“ aus 6e für die Kreidezeit.
- **Asteroid am Himmel:** Je tiefer der Durchlauf, desto größer steht er da. Zeigt ohne Text, warum die Tiere gerettet werden müssen.

### 6g.6 Karten und Kulissen (29. Dezember 2026, Andre)
Grundidee (entschieden): Riesen sieht man **nie ganz**, nur Hälse und Köpfe oder nur Beine. Dadurch wirken sie noch größer.

**1. Wipfelpfad (Idee Andre):** Schlucht oder verschlungene Baumwipfelpfade. Brachiosaurus-Hälse und -Köpfe schauen heraus und fressen gemütlich Blätter.
- Vorschläge: Ivy läuft über dicke Äste und umgestürzte Riesenstämme, darunter Dunst · die Köpfe fressen ihr das Laub weg, in dem sie sich versteckt · ein Kopf hebt sie wie ein Aufzug zum nächsten Ast · Microraptoren gleiten zwischen den Bäumen und landen auf den Hälsen.

**2. Tal der Riesen (Idee Andre):** Eine Herde stampft durch die Karte, Ivy läuft zwischen den Beinen hindurch.
- **Dauernd da, dafür sehr langsam (entschieden).** Sie bleiben auch mal 1–2 Minuten an großen Bäumen stehen und fressen. Keine Wellen.
- **Optik geprüft (Andre: „fantastisch“), Größe und Farbe der Beine passen.** Vorschau `stil-tests/brachio-schritt.mp4` (Skript `brachio-schritt.cjs`, Standbilder `brachio-beine.cjs`), Regenwald als Platzhalter, noch nicht im Spiel. Werte daraus:
  - Beine live als Flächen gezeichnet statt als Bildstreifen (spart Grafikspeicher), Knie knickt, Körper nur als Schatten am Boden. Er verbindet die vier Beine zu einem Tier.
  - Jedes Bein macht alle 8 s einen Schritt (Weite 170), immer nur ein Fuß in der Luft: alle 2 s ein Tritt. Dabei Staub und ein flacher Fußabdruck.
  - Kommt ein Bein vor Ivy, wird es weich durchsichtig (0,42).
  - **Bodenbeben bei jedem Tritt (gewünscht):** Effekt wie beim Mammut (`src/herd.js`), Stärke 0,0009 / 220 ms (Mammut 0,00027 / 130 ms). Stärke von Andre noch nicht ausdrücklich bestätigt.
  - **Bäume in der Nähe verlieren bei jedem Tritt ein paar Blätter (gewünscht):** Krone zittert, 6–8 Blätter schaukeln herunter und bleiben liegen.
- Vorschläge:
  - *Stehen und Fressen:* Beine sind feste Deckung, von oben regnet es Blätter und Zweige, das lockt Protoceratops und Psittacosaurus an.
  - *Weiterziehen:* ein tiefer Ruf kündigt es an, die Deckung wandert, die Kleinen trippeln mit, Tritte übertönen Ivys Schritte.
  - Höchstens zwei Riesen je Karte, weit auseinander (einer füllt fast das Bild) und versetzt, damit nie alles zugleich steht oder läuft. Auch die Herde sind Brachiosaurier: oben fressen sie Ivy die Deckung weg, unten lassen sie Futter fallen.
  - Steht Ivy unter einem Fuß (Schatten warnt), flutscht die Prallblase wie ein Stück Seife heraus.
  - Je näher ein Riese an einem Baum auftritt, desto mehr Blätter fallen: So kündigt er sich an, bevor die Beine im Bild sind.
  - Läuft Ivy hinter dem Tier nach oben, verschwinden die Beine oben im Dunst, der Bauch ist nie zu sehen. Eine schwingende Schwanzspitze bringt Leben ins Stehen.
- Noch zu tun: Ton (tiefes Wummern), Reaktion der Tiere, Ausweichen, Prüfung auf Tablet und Handy.

**3. bis 5. (Vorschläge):**
- **Farnwald:** Raptoren und T-Rex, mannshohe Farne, violetter Dunst. Pfützen zittern, bevor der T-Rex kommt. Ein moosiger Hügel atmet: ein schlafender Dino.
- **Vulkanhang:** Nester von Triceratops und Ankylosaurus in warmer Asche. Dampf zischt regelmäßig aus dem Boden und gibt kurz Sichtschutz.
- **Urküste:** Klippen mit Flugübungen der Flugsaurier-Küken, weit draußen springt ab und zu ein Mosasaurus.
- Pachycephalosaurus und Psittacosaurus leben auf mehreren Karten, damit sich die Arten mischen.

### 6g.7 Ivys Schutzanzug (entschieden 29. Dezember 2026, Andre)
Keine Zeit mehr für legere Kleidung, hier wird es ernster: Ivy trägt einen eng anliegenden, funktionalen Sci-Fi-Anzug. **Er löst die Prallblase aus.**
- **Gewählt: D** aus `stil-tests/ivy-kreide.png`: Türkis mit hellen Schutzplatten, Visier statt Fliegerbrille, leuchtender Kern auf der Brust, Korallen-Gürtel, Knieschützer, feste Stiefel. Pferdeschwanz, Rucksack und Antenne bleiben.
- **Stand:** `SUIT_LOOKS`/`SUIT_PICK` in `stil-tests/ivy-anzug.cjs`, eingehängt in `girl.cjs` über `WINTER.look`. Rückansicht und Bewegungen sind als erster Entwurf gezeichnet (`ivy-kreide-bewegungen.png`), von Andre noch nicht angesehen; **die Animationen kommen später** (Andre). Noch nicht im Spiel, nur im Vorschauvideo.
- **Vorschlag:** Der Kern leuchtet ruhig türkis, pulsiert schneller, wenn ein Raubdino näher kommt, und blitzt auf, wenn die Blase herausspringt. In Spielgröße ist er klein, das Pulsieren muss also deutlich größer leuchten.

### 6g.8 Der erste Besuch: inszeniertes Mini-Tutorial (Idee Andre, 29. Dezember 2026)
Beim allerersten Besuch läuft man erstmal nur ein bisschen herum und staunt, dann wird Ivy von einem Dino weggekickt. Danach geht es zurück auf die Arche zur Lagebesprechung. Erst dann beginnt der erste richtige Durchlauf.

**Ablauf (Vorschlag):**
1. **Ankunft:** Hinten rollt der Wissenschaftler mit dem Velociraptor vorbei, unkommentiert (6g.3).
2. **Staunen:** Tal der Riesen, eigene feste Karte. Nichts zu fangen, keine Aufgabe, keine Werkzeugknöpfe, nur laufen. Zwischen den Beinen hindurch, Blätter fallen, kleine Dinos trippeln vorbei.
3. **Auslöser (entschieden):** ein glitzernder Fund an einer festen Stelle, keine feste Zeit. So staunt jeder, so lange er mag, und läuft selbst in die Falle. Vorschlag: am anderen Ende des Tals, von Weitem zu sehen. **Stille:** Die kleinen Dinos erstarren und rennen weg, Pfützen zittern, der Kern am Anzug pulsiert.
4. **Kick:** Der T-Rex schnappt zu, die Blase springt auf, er rutscht ab und kickt sie. Ivy fliegt über die Karte und rollt kurz neben dem Wissenschaftler her. Beide schauen sich an, keiner sagt etwas.
5. **Rückweg:** Die Blase rollt genau auf die Aufzug-Plattform und platzt, der Aufzug fährt hoch.
6. **Lagebesprechung an Bord:** kurz, höchstens 3–4 Sätze. Was wir fangen, dass große Dinos nur als Ei mitkommen, was die Blase kostet. Danach die normale Vorbereitung und Aufbruch.
- Kostet nichts (keine Zeitenergie, kein Durchlauf verbraucht), kein Scheitern möglich, etwa 60–90 Sekunden, kommt nur einmal und lässt sich überspringen.
- Der T-Rex ist nur in festen, gebauten Bewegungen zu sehen (Fuß, Kopf), wie in 6e.
- Noah verrät vorher nicht, was der Anzug kann, nur den Spruch mit den drei Profis.

**Der Fund (Vorschlag):** ein großer Bernstein (Gold steht nur für Bernstein und Energie). Ivy hebt ihn auf, ein riesiger Schatten fällt über sie, sie dreht sich um, der Kern blitzt, der T-Rex schnappt zu. Sie hält ihn beim Rollen fest und darf ihn behalten. In der Lagebesprechung liegt er auf dem Tisch, mit einem Insekt darin: stiller Hinweis auf die Bernstein-Idee fürs Labor (3b.1b).

### 6g.9 Filmanspielungen (gewünscht 29. Dezember 2026, Andre; Sammlung, am Ende wird ausgewählt)
Andre mag kleine Anspielungen auf Filme. Hier bieten sich Jurassic Park und Zurück in die Zukunft an.

**Ideen von Andre:**
- **Zwei NPCs unterhalten sich im Hintergrund:** „Hast du schon gehört, dass Prof. Noah plant, aus der Zuflucht einen Dinosaurier-Freizeitpark zu machen?“ – „Das halte ich für eine schlechte Idee. Ich habe mal so eine Dokumentation gesehen, wo das gar nicht gut ausging.“
- **Funkspruch von Noah:** „Beeil dich, Ivy, wir müssen zurück in die Zukunft!“

**Vorschläge, Jurassic Park:**
- Zitternde Pfützen, bevor der T-Rex kommt (6g.6), Bernstein mit Insekt (6g.8), Ablenkungsmanöver der Raptoren (6g.4): steckt schon drin.
- Lagebesprechung: Ein Wasserglas zittert im Takt der Schritte, alle schauen hin, dann redet Noah weiter.
- Die rollende Blase spiegelt, darin wird der T-Rex immer größer.
- Noah hat nach dem ersten Besuch plötzlich einen Gehstock mit Bernsteinknauf.
- In der Zuflucht steht das Raptoren-Gehege morgens offen, einer hat die Türklinke entdeckt.

**Vorschläge, Zurück in die Zukunft:**
- **Zwei-Kiefern-Tal:** Am Landeplatz stehen zwei Kiefern, so heißt er auch auf Noahs Karte. Beim Kick rollt Ivy eine um, ab dann heißt er überall „Eine-Kiefer-Tal“, ohne Kommentar.
- Beim Zeitsprung in die Kreidezeit springt die Anzeige kurz auf 88.
- Nach diesem Sprung hinterlässt die Arche zwei brennende Streifen in den Wolken.
- Eine Uhr in Noahs Werkstatt ist um 10:04 Uhr stehen geblieben.

**Regeln (Vorschlag):** nie erklären, der Moment muss auch ohne Filmkenntnis funktionieren · höchstens 2–3 pro Szene, beim ersten Besuch nur Pfützen, Bernstein und Kiefern · nur Anspielungen: keine Logos, Figuren, Originalmusik oder längeren Zitate; Filmtitel nur als normaler Teil eines Satzes wie in Noahs Funkspruch.

### 6g.10 Das Ende: der Einschlag (Idee Andre, 29. Dezember 2026)
Die Kreidezeit endet auf einer eher **melancholischen Note**. Am Ende des Endlings steht Ivy auf einer Art Klippe und sieht den Meteoriteneinschlag. Danach geht sie auf die Plattform und flüchtet. Man konnte natürlich nicht alle retten, Noah und Ivy sind bedrückt.

**Entschieden (Andre):** Ivy rettet **nur das Ei**, die Dino-Mutter bleibt zurück. Die Mutter vertraut ihr das Ei selbst an, Ivy nimmt es ihr nicht weg (6g.11).

**Ausgestaltung (Vorschlag):**
1. **Klippe:** Ivy hat das Ei im Arm. Unten im Tal zieht die Herde der Riesen, ganz klein und zum ersten Mal vollständig zu sehen. Musik und Umgebung verstummen.
2. **Einschlag:** weit weg am Horizont, ein lautloser Lichtblitz. Der Knall kommt erst viel später. Kein Tier wird beim Sterben gezeigt.
3. **Der Spieler geht selbst zur Plattform.** Kein Zeitdruck, keine Anzeige. Im Hochfahren wird das Tal kleiner, dann schließt sich der Staub.
4. **An Bord:** kaum Worte. Ivy: „Wir konnten nicht alle retten.“ Noah: „Nein.“ Lange Pause, er legt eine Decke um das Ei.
5. **Zuflucht:** Das Ei schlüpft. Danach landet ein Spatz auf dem Geländer, das Dino-Baby schaut ihn neugierig an. Vögel sind die Nachfahren der Dinosaurier: Ein paar haben es auch ohne uns geschafft.
- **Ton:** ab der Klippe keine Witze, keine Filmanspielungen, keine Prallblase, kein rollender Wissenschaftler.
- **Verbindung:** Hier kann Noah auf Vanessas offene Frage nach den Tieren zurückkommen, die nicht durch Menschen ausgestorben sind (8e.6).
- Weitere Durchläufe danach spielen in der Zeit vor dem Einschlag.

### 6g.11 Endling: die Maiasaura-Mutter (entschieden 29. Dezember 2026, Andre; noch nicht gebaut)
**Maiasaura** bedeutet „gute Mutter-Echse“ (mit Nestern und Jungen gefunden). Friedlicher Pflanzenfresser, etwa so groß wie das Mammut, läuft also frei herum. Lebte einige Millionen Jahre vor dem Einschlag, Spielspaß geht vor Genauigkeit (6).

**Ablauf bis zur Klippe:**
1. **Die Spur:** Nestmulde, Feder, Eierschale (4.8). Alle Nester, die man findet, sind verlassen. Nur eine Mutter ist geblieben.
2. **Vertrauen:** Sie schiebt Ivy anfangs sanft vom Nest weg. Ivy bringt ihr Futter, denn sie frisst nicht mehr, weil sie das Nest nicht verlassen will.
3. **Beschützen:** Eierdiebe schleichen sich an, Ivy vertreibt sie. Die Mutter sieht das.
4. **Anvertrauen:** Der Himmel wird hell, die Erde zittert. Die Mutter schaut lange zum Himmel, dann schiebt sie Ivy das letzte Ei mit der Schnauze zu.
5. **Klippe:** Ivy geht mit dem Ei hinauf. Unten legt sich die Mutter wieder an ihr Nest. Weiter mit dem Einschlag (6g.10).

**In der Zuflucht:** Das Baby schläft immer in genau der Haltung, in der seine Mutter am Nest lag. Ohne Erklärung.

### 6g.12 Offen
- Endling im Einzelnen: welche Eierdiebe, wie Ivy sie vertreibt, Karte mit Nest und Klippe, Arten-Bonus des Maiasaura-Babys
- Fang der übrigen Arten im neuen System (5.10b)

## 7. Die Zuflucht (Gegenwart)

**Grundsatz (Andre, 6. Dezember 2026):** Das meiste spielt sich **in der Welt** ab, nicht in Menüs und Tafeln. Die Zuflucht ist lebendig: Forscher arbeiten, Tiere tun etwas. Es gibt einen echten Grund, die Habitate zu besuchen und mit den Tieren etwas zu machen (streicheln, füttern, spielen).

Zeitenergie ist nur noch Treibstoff (3b.1), Baumaterial ist gestrichen, Besucher passen nicht zur versteckten Zuflucht (3b.10), die Forscher ersetzen sie.

### 7.0 Aufbau und Leben (Stand 6. Dezember 2026)

**Aufbau (entschieden, Andre):**
- **Im Zentrum das Hauptgebäude.** Daran die **Ablegestelle** (hier setzt der Aufzug der Arche auf) und eine große **Werkstatt mit Labor**.
- **Drumherum die Habitate der Tiere**, im Kreis um das Zentrum.
- **Prof. Noah** hält sich in der Zuflucht auf, meist in der Werkstatt.
- **Vereinzelt laufen Forscher herum**, die meiste Zeit in den Habitaten.

**Zwei Bilder zur Wahl (Stil-Tests 6. Dezember 2026):**
- **Station im Freien:** drei kleine Gebäude (Hauptgebäude, Labor, Werkstatt) mit Platz und Speichen-Wegen (`stil-tests/zuflucht.cjs`, Varianten A–C).
- **Station im Berg (Andre):** Die Zuflucht ist ein geheimer Forschungskomplex **im Inneren eines Berges**. Alle Räume sind innen, von außen sieht man nichts. Zur Ablegestelle geht man hinaus auf einen **Felsvorsprung**, einen natürlichen Balkon an der Klippe. Die Habitate liegen **draußen im Tal**. Teilweise sind sie riesige Gehege, umgeben von viel Glas. **Glaskorridore** führen durch die Habitate, mit Plätzen zum Sitzen und Beobachten, und **Tore** führen in die großen Gehege. Futuristisch, aber sehr grün und versteckt (`stil-tests/zuflucht-berg.cjs`).
  - **Feedback zum ersten Stil-Test (Andre):** Die Richtung stimmt. **Vorne die Höhle**, wo man Prof. Noah antrifft: dunkler und geheimnisvoller, Höhle gepaart mit Sci-Fi-Einrichtung (Richtung Bat-Höhle), keine helle Krankenstation. **Werkstatt und Labor deutlich größer**, gern nur ein Ausschnitt des Raums sichtbar; im Eingangsbereich steht Quinn. Außen passt die Aufteilung, die Felswand soll schöner werden. **Das Tal der Habitate ist nicht offen**, sondern total verwachsen und verwinkelt, keine große Wiese.
  - **Zweite Runde (Andre, 6. Dezember 2026):** Genau so vorgestellt. Statt der Pinnwand in der Werkstatt eine **Vitrine in Felsnischen**: gebaute Erfindungen leuchten, offene zeigen einen gestrichelten Umriss mit „?“. **Aufenthaltsbereich im Glaskorridor** gefällt; die Korridore sind **breite, hohe Glashallen mit großen Scheiben**, keine engen Röhren (`zuflucht-berg-korridor`). Dazu kommt ein **größerer Innenraum im Stil der Höhle**, der hinter einer großen Glasscheibe in ein **Habitat mit mehreren Gehegen** übergeht. Das Habitat liegt halb noch in der Höhle und öffnet sich hinten ins Tageslicht. Drinnen stehen die Forscher und beobachten (`zuflucht-berg-habitat`: Flughunde in der dunklen Höhle, Lemuren im Übergang, Flusspferde und Schildkröten im Licht).
  - **Dritte Runde (Andre, 6. Dezember 2026):** Beide Bilder passen, die Optik ist so richtig. Die **Gehege in der Höhle dürfen größer** werden als im Bild. **Holo-Tafel für jede Tierart:** durchsichtiger Bildschirm mit dem Tier darauf, entweder auf einer Säule oder an der Wand. Daran wird man später interagieren, zum Beispiel ein Tier benennen (noch nicht festgelegt).
- **Gebaut (6. Dezember 2026:** Die Zuflucht ist begehbar, fünf Abschnitte mit Türen dazwischen: **Felsvorsprung** (Landefläche der Arche, Abflug → Aufbruch, Aufzug ins Tal), **Höhle** (Kommandostand mit Prof. Noah, Holo-Globus zum Planen, Pinnwand, unterirdischer See), **Werkstatt** (Quinn), **Habitat** (halb in der Höhle, Glaswand, Forscher beobachten) und **Tal** (zwei Glashallen, Pavillon, Außengehege).
  - **Tiere (Andre):** Nilpferde **draußen** im Tal mit großem Teich und Schlammrand; Dodos und Rallen auf der Lichtung im Tal; **Kattas** und Papageien im Wald hinter der rechten Glashalle. **Drinnen** im Habitat: Flughunde (Ast zum Schlafen), Skinke (warme Steine, Wärmelampen), Schildkröten (Schlammsuhle), alle etwas kleiner.
  - **Holo-Tafel je Art:** an jedem Gehege, solange die Art fehlt, mit Fragezeichen. Benennen und andere Aktionen daran folgen später.
  - **Vierte Runde (Andre, 6. Dezember 2026), umgesetzt:** Holo-Globus statt Arche über dem Holo-Tisch; kein Lichtschein am Boden unter den Bildschirmen; eigene Erwachsenen-Figuren ohne Nase, ohne Rucksack, Antenne und Fliegerbrille (das ist Ivys Ausrüstung), Prof. Noah wie im Funkbild (Halbglatze, weiße Büschel, runde Brille, Headset, großer Schnauzer über dem Mund); Regale mit Tiefe; Werkstatt-Wand nur Deko (Baupläne, Werkzeugwand, Pinnwand), **Erfindungen und Upgrades im Menü bei Quinn**; Infosäule im Tal entfernt; **Schleusentüren** an den Übergängen (Hälften fahren zur Seite, wenn Ivy kommt) mit **Schild** zum Ziel wie im Zoo-Spiel, der Höhlendurchgang zum Felsvorsprung bleibt offen; **Gehege begehbar** über Glastore (Lichtung, Flusspferde, Wald, Flughunde, Skinke, Schildkröten), drinnen läuft Ivy hinter dem Glas; Namen über Leuten, die man ansprechen kann (vorerst nur Quinn).
  - **Pinnwand in der Höhle (Andre, neu 7. Dezember 2026):** große Pinnwand an der linken Höhlenwand, sie zeigt **nur Bewerbungen** und ist nie leer. Keine Postkarten mehr (wurden nicht verstanden, „Neu bei uns“ hätte jeder auf die eigene Zuflucht bezogen).
    - Offene Briefe bleiben hängen, bis man einen Bewerber nimmt; man muss nicht sofort wählen. Kommt der nächste Brief, hängt er daneben, aus jedem nimmt man einen.
    - Darunter der nächste Brief als 3 leere Karten mit Fragezeichen: „Nächste Bewerbungen: 7 / 22 Ansehen“. Ersetzt den Balken.
    - Die Wand in der Höhle zeigt dasselbe (ältester Brief mit Streifen in Seltenheitsfarbe, darunter der nächste oder leere Karten), der Umschlag entfällt.
    - Tafel „Pinnwand“ (E): links die Bewerbungen, rechts alle Forscher der Zuflucht (Marke „Auf der Arche“). Kein Aufbruch von hier.
    - Dank fürs Abgeben in Worten, dort, wo man abgibt: auf der Rückkehr-Tafel unter dem Knopf „Neues Zuhause in Neuseeland“, an der Holo-Tafel als Meldung „Dodo hat ein neues Zuhause in Japan · Ansehen +1“.
  - **Tafeln neu geordnet (Andre, 7. Dezember 2026):**
    - **Zuflucht ohne Grenze an Forschern**, nur die **Arche hat begrenzte Plätze**. Forscher wählt man beim Planen: Klick auf einen freien Platz → Liste der Forscher, die noch nicht an Bord sind; ein besetzter Platz lässt sich tauschen oder räumen. Tiere zieht man auf die Forscher.
    - **Planen am Holo-Globus** in der Höhle (Tafel „Expedition“ ohne Aufbruch, Hinweis „Aufbrechen am Abflug draußen“). **Aufbrechen nur draußen am Abflug** = der Landekreis auf dem Felsvorsprung (Andre): dieselbe Tafel, dort mit „Aufbrechen“.
    - **Rückkehr von einer Expedition:** zuerst die Tafel „Zurück von der Expedition“ mit allen neuen Tieren, je Tier „Behalten“ oder „Abgeben +Ansehen“ (Vorgabe: behalten), dazu „Alle normalen abgeben“ und „Alle behalten“. Hier gibt man die meisten Tiere ab.
    - **Einzelne Tiere später abgeben** an der **Holo-Tafel** ihrer Art (E: „Tiere ansehen“): alle Tiere der Art, je eins abgeben; seltene und epische mit Rückfrage.
  - **Arche-Anleger (Andre, 7. Dezember 2026):** Der Felsvorsprung heißt im Spiel „Arche-Anleger“ (en „Ark dock“), damit klar ist, dass hier das Luftschiff anlegt.
  - **Alles ist beschriftet (Andre):** jedes Ding, mit dem man etwas tun kann, und jede Tafel trägt ein Schild oder eine Überschrift (Türen mit Ziel, Leute zum Ansprechen mit Namen, Holo-Globus, Abflug, Pinnwand). **Ausnahme Holo-Tafeln:** davon stehen zu viele in einem Raum, die Schilder würden alles zudecken; dort reicht der Aktionsknopf.
  - **Zwei Arten von Beschriftung (Andre, 7. Dezember 2026):** (1) **Zum Benutzen**: helles Schild, davor die Taste **E** (auf Touch ohne Taste): Holo-Globus, Abflug, Pinnwand, „Quinn · Erfindungen“ (bei Leuten steht die Aufgabe dabei, sonst liest sich „E Q“ wie zwei Tasten). Türen behalten ihr dunkles Schild mit ▸. (2) **Nur Namen**: Schrift mit dunklem Rand, ohne Kasten, folgt der Figur, nicht antippbar: über eingestellten Forschern („Dr. Tanaka“) und über benannten Tieren (Feld `name` am Tier, kommt mit dem Benennen in Schritt 4). Testen: `?names` gibt jedem zweiten Tier einen Namen.
  - **Leute in der Zuflucht (Andre, später):** Wer angesprochen werden kann, hat den Namen über dem Kopf (vorerst nur Quinn). **Prof. Noah ist vorerst nicht ansprechbar** (Andre, 7. Dezember 2026): erstmal keine Story-Dialoge und keine Dialoge, die wenig bringen; später spricht er Ivy oft von sich aus an. Alle anderen gehen einer Arbeit nach: **Deko-Leute** machen einfache Routinen in ihren Räumen; **eingestellte Forscher** laufen umher, erforschen die Tiere und erzeugen Wissen (siehe Forscher-Szenen oben).
  - **Deko-Leute gebaut (7. Dezember 2026:** bewegliche Erwachsene (stil-tests/worker.cjs: Laufen von vorn und hinten, Ruhe, Schrauben, Werkbank, ins Regal greifen, Kiste tragen, Tablet), je Aussehen nur die nötigen Bögen (`w<Aussehen>-<Bewegung>`). Abläufe stehen in den Abschnittsdaten (`workers`: hinlaufen mit Wegsuche, dann eine Weile arbeiten, in Schleife). Steht Ivy im Weg, warten sie kurz und gehen dann an ihr vorbei. Nicht ansprechbar, ohne Namen.
    - **Werkstatt (3):** Mechanikerin (Overall petrol, Dutt) schraubt am Robo-Hund, holt Teile aus dem Regal und trägt sie als Kiste zurück; Mechaniker (Overall rostbraun, Brille) arbeitet an beiden Werkbänken und schaut dem 3D-Drucker zu; Technikerin (Kittel) mit Tablet an der Testkammer, an der Pinnwand und am Roboterarm. Quinn bleibt an seinem Ausgabetisch stehen.
    - **Arche-Anleger (1):** Arche-Crew (Overall dunkelblau, Warnweste, graue Haare) tippt am Pult und prüft den Landekreis von zwei Seiten mit dem Tablet.
    - **Habitate bleiben vorerst leer** (Andre): dort laufen später nur die eingestellten Forscher und die Tierpflegerin herum. Die stehenden Forscher-Figuren im Tal und im Habitat sind noch Platzhalter.
  - **Leben in der Zuflucht, Reihenfolge (Andre, 7. Dezember 2026):** 1. Forscher studieren → Wissen, 2. Quinn und die ersten Erfindungen (zusammen mit 1, damit Wissen gleich etwas wert ist), 3. Tierpflegerin mit Futtereimer, 4. Ivy mit den Tieren (streicheln, füttern, spielen, Bedürfnisse, Freundschaft, Entdeckungen, Benennen), 5. Ankunftsszene am Aufzug, 6. Events und „Komm schnell!“.
  - **Schritt 1+2 gebaut (7. Dezember 2026:**
    - **Forscher in den Habitaten:** jeder eingestellte Forscher (nicht Prof. Noah) lebt im Tal oder im Habitat in der Höhle, dort, wo die meisten Tiere seines Fachgebiets sind (sonst abwechselnd). Sechs Aussehen im Kittel (stil-tests/worker.cjs `rA`–`rF`, nach der id). Sie gehen zu einem Platz neben einer Holo-Tafel (`study` in den Abschnittsdaten, zwei je Art), schauen durchs Glas und studieren: Notizbuch, Kamera mit Blitz oder Fernglas, ein paar Sekunden, dann weiter. Lieber zu Arten, die noch Wissen bringen; nicht zwei am selben Platz. Die stehenden Platzhalter-Figuren im Tal und im Habitat sind entfernt.
    - **Wissen:** Anzeige oben rechts wie der Tank, beschriftet. Nach dem Studieren fliegt ein Zettel „+3 Wissen“ vom Forscher in die Anzeige. Fester Vorrat je Rückkehr wie geplant (jedes Tier einmal: normal 1, selten 3, episch 6; Fachgebiet passt doppelt). Was beim Aufbruch übrig ist, kommt bei der nächsten Rückkehr als ein Zettel dazu. Glückliches Tier +1 kommt mit der Tierpflegerin.
    - **Quinn:** E vor seinem Ausgabetisch („Erfindungen“) öffnet „Quinns Werkstatt“: Zeitkern (Tank +2, 15), zweiter Platz auf der Arche (25), Zeitkern II (Tank +2, 40, nach dem ersten), dritter Platz (60, nach dem zweiten). Karten zeigen Wirkung, Preis, Zustand (gebaut, zuerst …, zu wenig Wissen). Robo-Hund und weitere folgen, wenn es sie gibt. **Stand 8. Dezember 2026:** 2. Platz 45, kein 3. Platz mehr bei Quinn (kommt mit dem Endling-Ei), Robo-Hund 40, Begleiter-Stufen (4.9).
    - **Plätze auf der Arche:** einer von Anfang an (Prof. Noah), die anderen beiden gesperrt mit Hinweis „Quinn kann ihn in der Werkstatt bauen“.
    - Testen: `?wissen=50` setzt das Wissen, `?study` füllt den Vorrat neu.
  - **Platzhalter:** Die Arche schwebt noch nicht über der Landefläche; die Holo-Tafeln können noch nicht benennen; zwischen zwei Lichtungen geht es später auf die Arche über dem Biom (noch nicht gebaut), in die Zuflucht nur zwischen Durchläufen; Quinn (hieß bis 29. Dezember 2026 nur „Q“).

**Vorschläge zum Aufbau:**
- Wege wie **Speichen** vom Zentrum in jedes Habitat, dazu ein Rundweg außen. Kurze Wege, man ist von der Mitte aus schnell überall.
- **Aufteilung der Habitate: offen (Andre).** Je Lebensraum (Biom aus 6b: Inselwald, Fluss und Sumpf, Strand) ergibt Sinn, aber auch Häuser für Gruppen: eine **große Voliere für alle Vögel**, ein **Affenhaus**. Vorschlag zum Abwägen: eine Mischung, offene Biom-Habitate für Bodentiere, dazu Häuser je Tiergruppe, die passen zu den Fachgebieten (Vögel in der Voliere, dort arbeitet der Vogelkundler). Spätere Epochen bekommen neue Habitate am äußeren Ring, der Ring wächst sichtbar mit.
- Habitate ohne enge Zäune: natürliche Grenzen (Bach, Felsen, Hecke) wie im Wildpark des Zoos.
- **Ankunft der Geretteten:** Der Aufzug setzt an der Ablegestelle auf, die neuen Tiere steigen aus und laufen selbst in ihr Habitat. Ein Forscher läuft schon mit dem Notizbuch hinterher. Das ist der schöne Moment jeder Rückkehr.
- **Entschieden (Andre, 6. Dezember 2026): eine echte Forschungsstation**, nicht aus Holzteilen zusammengebaut. Wissenschaftler in Kitteln, ein Labor, eine Hightech-Werkstatt. Darf etwas rustikal wirken (benutzt, Pflanzen, Natursteinsockel), ist aber gepflegt, keine Bruchbude. Gewächshaus-Kuppel, Funkmast und Rohre zur Werkstatt passen weiter, damit Arche und Zuflucht zusammengehören.

**Wissen (entschieden, Andre): die zweite Ressource**
- Die Forscher **studieren die Tiere** in den Habitaten: machen Notizen, fotografieren, beobachten mit dem Fernglas. Dabei entsteht **Wissen**, so wie im Zoo die Besucher Herzen bringen.
- Mehr Tiere, seltenere Tiere und mehr Forscher bringen mehr Wissen. So haben auch alle Forscher, die man einstellt, einen Sinn, nicht nur die drei auf der Arche.
- **Wissen bezahlt die Erfindungen in der Werkstatt** (siehe unten). Damit ist die offene Frage aus 3b.1 beantwortet.
- **Wissen baut sich langsam auf (entschieden, Andre, 8. Dezember 2026).** Vorher kamen nach zwei Durchläufen rund 85–120 Wissen zusammen, die Preise wirkten dagegen lächerlich. Neu:
  - Die Forscher studieren, **während Ivy unterwegs ist**. Bei der Rückkehr bringt jeder Forscher sein Ergebnis mit (ein Zettel je Forscher fliegt in die Anzeige): höchstens **6 Tiere je Forscher**, normal 1, selten 3, episch 6, im eigenen Fachgebiet doppelt. Studiert werden die Tiere, die vor dieser Rückkehr schon in der Zuflucht waren. Ob man bleibt oder sofort losfliegt, ändert daran nichts.
  - **Ohne Forscher kein Studien-Wissen**, es wird nichts übertragen (der Notizbuch-Stapel ist weg).
  - In der Zuflucht findet jeder Forscher sichtbar **höchstens 2 Notizen je Aufenthalt** (+1, gefütterte Art +2). Danach studiert er weiter, ohne Zettel.
  - Wünsche der Tiere: +1, die Erkenntnis beim ersten Mal **+1 statt +3**.
  - Schätzung nach zwei Durchläufen: ohne Forscher etwa 35, mit einem Forscher etwa 55. Die Preise bleiben.
  - Dem Spieler wird die Rechnung nicht erklärt. Er sieht nur: Forscher bringen bei der Rückkehr Wissen, Tiere verwöhnen bringt ein bisschen.
- **Baumaterial ist gestrichen** (davon gibt es in der Gegenwart genug).

**Wuselfaktor (Andre, 6. Dezember 2026):** Wie im Zoo, wo es befriedigend ist, den Besuchern beim Schlendern zuzusehen und wie sie die Tiere toll finden. Wer durch die Zuflucht läuft und Zeit dort verbringt, sieht **gelegentlich eine kleine Szene zwischen Forscher und Tier**, und die Szene bringt idealerweise etwas. Aber ohne Uhr und ohne Warten.

**Szenen mit festem Vorrat je Rückkehr (entschieden, Andre, 6. Dezember 2026)**
- **Szenen statt Zahlen:** Studieren ist immer eine kleine sichtbare Szene von ein paar Sekunden, mit Reaktion des Forschers (staunen, lachen, eifrig kritzeln, Fotoblitz). Danach fliegt ein Notizzettel zum Labor, „+3 Wissen“.
- Beispiele (lustig, damit man gern hinsieht):

| Art | Szene |
|---|---|
| Riesenschildkröte | Forscher misst den Panzer mit dem Maßband, die Schildkröte läuft los, er stolpert hinterher |
| Dodo | klaut den Bleistift und läuft weg, Forscher lacht und holt einen neuen |
| Breitschnabelpapagei | ahmt das Klicken der Kamera nach, der Forscher sucht verwirrt seine Kamera |
| Riesenlemur | nimmt dem Forscher den Hut ab und setzt ihn sich auf |
| Zwergflusspferd | taucht vor dem Forscher auf und spritzt ihn nass, das Notizbuch tropft |
| Riesenskink | legt sich zum Sonnen auf das offene Notizbuch |
| Rotralle | rennt dem Forscher zwischen den Beinen durch, er dreht sich im Kreis |
| Kleiner Flughund | hängt kopfüber am Fernglas-Riemen |

  Seltene und epische Varianten haben eine eigene Szene. Dazu ein paar ohne Tier: Forscher zeigen einander Fotos, diskutieren vor einem Habitat, tragen Kisten ins Labor.
- **Fester Vorrat:** Nach jeder Expedition kann **jedes Tier einmal Wissen bringen** (normal 1, selten 3, episch 6; Fachgebiet passt doppelt; glückliches Tier +1). Diese Szenen laufen live ab, wenn man da ist. Bricht man vorher auf, wird der Rest bei der nächsten Rückkehr gutgeschrieben (ein Notizbuch-Stapel im Labor). **Zusehen ist schön, aber nie Pflicht.**
- Ist der Vorrat aufgebraucht, wuseln die Forscher weiter (Szenen ohne Zettel), die Zuflucht bleibt lebendig.
- **Später, mit dem Event-System (siehe unten): „Komm schnell!“** Ein paar Mal je Rückkehr (Schätzwert 2–3) wird eine Szene zu einem besonderen Moment: Der Forscher winkt Ivy heran (Ausrufezeichen über dem Kopf, Pfeil am Rand, wenn weit weg). Kommt Ivy rechtzeitig (etwa 30 Sekunden, großzügig), sieht sie etwas Seltenes, und es gibt einen Extra-Schub Wissen. Verpasst man ihn, ist nichts verloren, der normale Zettel kommt trotzdem. Die Zahl ist begrenzt, also lohnt langes Herumstehen nicht.
- So belohnt Zeit in der Zuflucht etwas, ohne dass man warten muss: Wer gleich weiterwill, bekommt fast alles; wer herumläuft, sieht die Szenen und holt die Extra-Momente.

**Die Tierpflegerin (entschieden, Andre, 6. Dezember 2026):** Wie im Zoo läuft eine Tierpflegerin mit Futtereimer durch die Habitate und füttert. **Die Tiere flippen aus, wenn sie sie schon von Weitem sehen:** laufen zum Zaun oder zu ihr hin, hüpfen, rufen, drängeln (Dodos watscheln im Pulk, der Papagei kreischt, das Flusspferd reißt das Maul auf). Reines Leben in der Welt, wie `KeeperFeeder` im Zoo. Vorschläge: Sie ruft benannte Tiere beim Namen; gefütterte Tiere sind danach glücklich (beim Studieren +1). Eine Figur, kein NPC zum Ansprechen (keine Menüs), Name und Aussehen offen.
- **Gebaut (7. Dezember 2026:** Aussehen **Entwurf D** (Andre): ältere Frau, grauer Dutt, Brille, blauer Overall, grüne Schürze, Futtereimer (`stil-tests/pflegerin-varianten.cjs`, Look `keeper` in `stil-tests/worker.cjs`). Name vorläufig **Hilde** (`keeperName`), steht klein über ihr. Runde (`setupKeeper`/`planKeeper` in `RefugeScene`): in Tal und Habitat an jedes Gehege mit geretteten Tieren an die Glaswand (gleiche Plätze wie die Forscher, nie wo einer steht), wirft Futter im Bogen hinüber (`feedBack`), dann durch die Tür ins andere Habitat (25–45 s nicht zu sehen). Beim Betreten ist sie mal mitten in der Runde, mal weg. Die Tiere der Art laufen (Papageien fliegen) ans Glas, sobald sie losgeht, und hüpfen dort, bis gefüttert ist; danach fressen sie. Gefütterte Arten sind in diesem Besuch glücklich: **+1 Wissen** beim Studieren (`markFed` in `collection.js`). Flughunde schlafen weiter. **Rufen:** Beim Füttern ruft sie die benannten Tiere des Geheges (höchstens 2) in einer kleinen Sprechblase („Juno, Fern! Futter!“); ohne Namen ruft sie nicht. **Geändert (Andre, 7. Dezember 2026):** Hilde wirft nicht mehr von außen, sie geht durchs Glastor **ins Gehege** (ein paar Schritte hinter dem Tor, `feedPoint`) und füttert mitten unter den Tieren; die Futterstücke landen rings um sie. Die Tiere des Geheges laufen (Papageien fliegen) schon zu dieser Stelle, **sobald sie losgeht**, und warten im Kreis um sie. Ein Gehege mit zwei Arten (Lichtung, Wald) füttert sie auf einmal. Die Glastore gehen für sie auf.
- **Gehege und Ausbau (entschieden und gebaut 7. Dezember 2026, Andre:** Man behält **beliebig viele** Tiere, es gibt keine Zwangsabgabe. Jedes Gehege zeigt je Art nur die **besten** (benannt, episch, selten, Variante, dann die ältesten; `shownOf` in `collection.js`): erst **4**, Quinn baut jedes Gehege zweimal aus (**6** für 8 Wissen, **8** für 20). In Quinns Werkstatt gibt es dafür die Reihe „Gehege“ (eine Karte je Gehege mit geretteten Tieren). **Im Tal wächst das Gehege sichtbar:** Lichtung, Flusspferd-Teich und Wald werden größer, der Dschungel dazwischen weicht (Pflanzen mit `cond.below`, heller Boden der Lichtung mit `cond.min`, Umriss je Stufe `polys`). **In der Höhle** füllen die Gehege schon den Raum, dort kommt Einrichtung dazu (Skinke: Wärmestein und Lampe, Flughunde: Leuchtpilze und Tropfsteine, Schildkröten: zweite Suhle, Palme, Farne). In der Arten-Tafel stehen die Tiere im Gehege zuerst, die übrigen mit „Nicht im Gehege“, dazu „6 von 9 sind im Gehege zu sehen. Quinn kann es ausbauen.“ Testen: `?pens=2` (alle Gehege auf Stufe 2), `?fill=9` (9 Tiere je Art).
  - **Ausbau bei Quinn erstmal ausgeblendet** (Andre, 28. Dezember 2026: unklar, ob er nötig ist; `SHOW_PENS` in src/ui/qPanel.js). Schon gebaute Stufen wirken weiter. Dafür dort die drei neuen Begleiter (je 40 Wissen), Zeitkern I und II nebeneinander.
- **Wo die übrigen Tiere wohnen (Setting, Andre 8. Dezember 2026, ändert keine Mechanik):** Die Zuflucht ist eigentlich ein **riesiges, verstecktes Tal**, ein Schutzgebiet wie das Naturreservat im Zoo-Spiel. Dort leben alle geretteten Tiere frei. Was man begehbar sieht, ist nur der **Forschungskomplex** am Rand. In dessen Gehegen sind nur die Tiere, die **gerade untersucht** werden, und das sind immer die seltensten und die benannten (genau die Auswahl von `shownOf`). Alle anderen sind nicht „weg“ oder „eingelagert“, sondern leben draußen im großen Tal. Das betrifft nur die Texte: „Nicht im Gehege“ wird zu so etwas wie „Lebt draußen im Tal“, der Ausbau bei Quinn heißt eher „mehr Platz zum Forschen“. **Umgesetzt (Andre, 8. Dezember 2026:** Der begehbare Abschnitt heißt jetzt **„Außenstation“** (en „Field Station“), „Tal“ meint nur noch das große Schutzgebiet. Texte in `text.js`: `room_valley` (Schleusenschild), `endlingHome` („eigenes Gehege an der Außenstation“), `hiddenLine` („6 von 9 werden gerade erforscht. Quinn kann mehr Platz schaffen.“), `notShown` („Lebt draußen im Tal“). Im Code heißt der Abschnitt weiter `valley`.
- **Bedürfnisse (entschieden und gebaut 7. Dezember 2026, Andre:** Ab und zu wünscht sich ein sichtbares Tier etwas, als Blase über ihm (Herz = streicheln, bunte Futterstücke = füttern), höchstens eins je Gehege, nicht bei schlafenden Flughunden, im Wasser oder während Hilde füttert. Das Tier bleibt dann stehen. Ivy geht ins Gehege, E („Streicheln“/„Füttern“): sie greift hin, das Tier hüpft, Herzen steigen auf (beim Füttern fliegen Stücke hinüber, es frisst). **+1 Wissen**; beim ersten Mal je Art und Bedürfnis eine **Erkenntnis** (+3 mehr, Zettel oben „Neue Erkenntnis: Dodos lassen sich gern am Hals kraulen.“, auf der Holo-Tafel abgehakt). Jedes Tier höchstens **einmal je Rückkehr** (`needLeft`), ein Wunsch vergeht nach einer Minute ohne Folgen. **Danach fragt Ivy am Tier „Ein neuer Freund! Namen geben?“** (Andre: so lernt man das Benennen kennen, wie im Zoo durch die Blasen), E öffnet das Namensfeld direkt am Tier, „Später“ fragt in dieser Rückkehr nicht wieder; nur solange die Art noch keinen Namen hat. Code: `updateNeeds`/`doNeed`/`askName` in `RefugeScene`, `fulfillNeed` in `collection.js`. Testen: `?needs` (alle Tiere dürfen wieder, Erkenntnisse zurückgesetzt). Vielleicht schaltet später die letzte Erkenntnis einer Art etwas für die Expedition frei.
- **Spielen (entschieden und gebaut 7. Dezember 2026, Andre:** dritte Blase (blauer Ball), E „Spielen“. Je Art ein eigenes kleines Spiel aus vorhandenen Bewegungen, Spielzeug wird im Spiel gezeichnet: **Dodo** watschelt einer gerollten Frucht nach und pickt sie auf; **Ralle** spielt Fangen (rennt im Bogen um Ivy, hechelt); **Schildkröte** Verstecken (in den Panzer, Ivy klopft zweimal, sie schaut heraus); **Skink** jagt einen Lichtfleck vom Spiegel und springt darauf; **Lemur** Sonnentanz (macht Ivy nach, hüpft um sie herum); **Flusspferd** holt einen Ball aus dem Teich (taucht ab, kommt mit dem Ball auf dem Kopf hoch; nur mit Teich im Gehege); **Papagei** pfeift Ivys Rekorder-Melodie nach (Noten). Flughunde spielen nicht (schlafen). Danach wie bei den anderen Bedürfnissen: Freude (eigene Bewegung), +1 Wissen, erste Erkenntnis, Namensfrage. Holo-Tafel: drei Erkenntnisse je Art. Code: `playWith` in `RefugeScene`.
- **Ankunft (gebaut 7. Dezember 2026:** Zurück von einer Expedition senkt sich die Plattform der Arche mit Ivy und den geretteten Tieren auf den Landekreis des Felsvorsprungs (die Tiere im Kreis um Ivy; Flughunde flattern, Papageien sitzen). Ein Forscher aus dem Team kommt aus der Tür zum Tal und stellt sich vor den Kreis. Die Tiere hüpfen und schauen sich um, dann kommt die Rückkehr-Tafel (behalten oder abgeben). Danach laufen die **behaltenen** Tiere hintereinander durch die Tür zum Tal (sie geht für sie auf), der Forscher hinterher; die **abgegebenen** fahren mit der Plattform wieder hinauf zur Arche (auf dem Weg zur Partner-Zuflucht). Ivy kann sich erst nach der Tafel bewegen. Code: `setupArrival`/`arrivalGo`/`updateArrival` in `RefugeScene`. Offen: die Tiere tauchen im Tal und im Habitat gleich im Gehege auf (kein Weg durch die Abschnitte).
- **Benennen (vorgezogen aus Schritt 4, gebaut 7. Dezember 2026, Andre):** kostenlos, aber **nur ein Tier je Art** trägt einen Namen. In der Tafel der Holo-Tafel (Tiere einer Art) hat jedes Tier „Benennen“; ist eins benannt, hat nur dieses „Umbenennen“ (leer lassen = Name weg). Höchstens 12 Zeichen. Der Name steht auf der Tierkarte („Pip · Dodo“) und klein über dem Tier. `nameAnimal`/`namedOf` in `collection.js`; Test: `?names` (je Art das erste Tier).

**Später: Tiere benennen (Andre, 6. Dezember 2026)**
- Benennen hängt an der **Freundschaft**: Erst wenn man mit einem Tier befreundet ist, darf man ihm einen Namen geben.
- Wie im Zoo **nur ein Tier je Art**. Der Name ist damit etwas Besonderes, und dieses eine Tier ist „dein“ Dodo.
- Die Stufe, ab der man benennen darf, ist noch offen.

**Freundschaftsstufen des benannten Tiers (entschieden 9. Dezember 2026, gebaut 9. Dezember 2026**
- Nur das benannte Tier einer Art levelt. Freundschaft wächst über die Bedürfnis-Blasen (streicheln, füttern, spielen); da jedes Tier nur einmal je Rückkehr einen Wunsch hat, wächst sie mit den Durchläufen, kein Warten, kein Grinden.
- **Keine Seltenheit erhöhen, kein Neuwürfeln** der Eigenschaften: das würde die Jagd nach besseren Tieren entwerten („▲ Besser“, das perfekte Tier als seltener Glücksfund, 3b.12).
- Stufen (Vorschlag):
  1. Benennen (wie jetzt)
  2. Begrüßung: betritt Ivy den Abschnitt, läuft das Tier ans Glas, hüpft, ruft
  3. Folgt Ivy im Gehege, solange sie drin ist (wie die Prägung beim Küken)
  4. **Darf mit auf die Arche:** vor dem Abflug wählt man **einen** Freund als Passagier, er läuft auf dem Deck herum und folgt Ivy (kleine Wahl vor dem Lauf)
  5. Als Passagier ist **eine seiner Nebeneigenschaften für den Durchlauf eine Stufe stärker** (höchstens Stufe 3)
- **Stufe sichtbar als kleine Herzen am Namen (entschieden, Andre, 9. Dezember 2026), wie im Zoo:** Das Namensschild über dem Tier zeigt „Pip ♥♥“, ein Herz je Stufe. Ebenso auf der Tierkarte (Holo-Tafel, Arche) neben dem Namen. Im Zoo (`levelHearts` in `src/world/friends.js`) wird das Schild ab Stufe 3 golden und der beste Freund bekommt einen Stern statt Herzen; ob das hier auch so kommt (z. B. goldenes Schild ab Stufe 4 = Arche-Passagier), ist offen.
- **Wechsel des Namens auf ein anderes Tier derselben Art (entschieden, Andre, 9. Dezember 2026): Variante A**, das neue Tier fängt bei Stufe 1 an. Echte Abwägung („alter Dodo auf Stufe 5 oder der neue epische?“), der Name bedeutet etwas.
- **Gebaut (9. Dezember 2026):** Freundschaft steht am Tier (`bond`, 1 je erfülltem Wunsch des benannten Tiers), Stufen ab **2 / 5 / 9 / 14** erfüllten Wünschen (`FRIEND_STEPS`, Schätzwerte; ein Wunsch je Tier und Rückkehr, der benannte Freund bekommt die Blase öfter, 60 %). Name entfernen löscht die Freundschaft. Schild über dem Tier „Pip ♥♥“ (Herzen koralle), **ab Stufe 4 golden** (Andre), Herzen auch auf der Tierkarte, auf der Holo-Tafel „noch N Wünsche bis zur nächsten Stufe“. Aufstieg: Herzen und Zettel oben („Pip · Freunde Stufe 3“ + was neu ist). Stufe 2: 0,9 s nach dem Betreten läuft der Freund zu Ivy bis ans Glas (Papagei fliegt), hüpft, Herzen, ruft. Stufe 3: folgt Ivy, solange sie in seinem Gehege ist. Stufe 4: **Passagier-Wahl in der Biomwahl** (Leiste unten links, „Keiner“ möglich, bleibt gewählt), an Deck folgt er Ivy (Flughunde nicht an Deck). Stufe 5: als Passagier ist seine stärkste Nebeneigenschaft unter Stufe 3 eine Stufe stärker; trägt ihn ein Forscher, wird sie dort stärker, sonst bringt er nur diese eine mit (kein Arten-Bonus). Code: `friendLevel`/`passenger`/`boostTrait` in `collection.js`, `friendTag`/`updateFriend`/`friendUp` in `RefugeScene`, `passHtml` in `src/ui/biomePanel.js`. Test: `?names&friend=4` (alle benannten auf Stufe 4).
- Hinweis: Gold ist sonst nur Bernstein und Energie vorbehalten; das goldene Freundesschild ist die bewusste Ausnahme (Andre, 9. Dezember 2026).

**Später: Events zwischen den Durchläufen (Andre, 6. Dezember 2026, erst wenn das Grundgerüst steht)**
- Wie in Hades: **Jeder Besuch in der Zuflucht ist etwas anders.** Zwischen den Runs laufen kleine Events ab oder es gibt kleine Mini-Aufgaben, die unter bestimmten Bedingungen auslösen (z. B. erstes episches Tier, neue Art eingezogen, Endling gefangen, Freundschaftsstufe erreicht, bestimmter Forscher im Team).
- Dazu gehört „Komm schnell!“ (oben): ein Forscher winkt Ivy zu einem besonderen Moment.
- **Erstes Event: das Küken schlüpft (entschieden und gebaut 9. Dezember 2026, Andre).** Nur beim **allerersten Elefantenvogel-Ei**. Nach der Landung, wenn die Tafeln zu sind, kommt ein Forscher aus der Tür zum Tal angerannt: „Kommen Sie schnell, Ivy! Das müssen Sie sehen!“ Er geht voraus ins Tal und wartet mit „!“, wenn Ivy zurückbleibt; **Ivy läuft selbst** (kein Schnitt). Am Nest stehen schon **alle Forscher** links vom Nest (die Seite zum Tor bleibt frei, niemand verdeckt das Ei). Kommt Ivy nah, wackelt das Ei dreimal, reißt und platzt; die Forscher fotografieren und machen Notizen, dann hüpfen sie vor Freude, **jeder bringt Wissen** (+2, Fachgebiet Vögel +4, Schätzwerte). **Prägung:** Das Küken sieht Ivy zuerst, hüpft vom Hügel, läuft zu ihr, Herzen, Frage nach dem Namen, dann folgt es ihr etwa 9 Sekunden im Gehege. Danach gehen die Forscher wieder an ihre Arbeit. **Jedes weitere Ei:** Prof. Noah funkt bei der Landung „Das Elefantenvogel-Ei wackelt! / Schnell, zum Nest im Tal.“, es schlüpft, wenn Ivy ans Nest kommt (ohne Forscher, ohne Wissen, mit Prägung). Eier schlüpfen nie mehr unbemerkt: sie sind bei der Rückkehr nur „so weit“ und warten auf Ivy. Code: `RefugeScene.js` (setupHatch, callGuide, updateGuide, hatch, followIvy), `collection.js` (readyEggs, hatchEgg). Testen: `?transit=dock&eb=1&hatch&team` (Landung mit Bote), `?room=valley&eb=1&hatch&team` (gleich am Nest), `?eb=2&hatch` (ein weiteres Ei).

- Die Forscher auf der Arche zählen in der Zuflucht genauso mit.

**Vorschlag: der Grund, mit den Tieren etwas zu machen: Entdeckungen**
- Jede Art hat **3 Entdeckungen**, eine je Handlung: **streicheln, füttern, spielen**. Sie passieren nur, wenn Ivy das selbst mit einem Tier macht. Ein Forscher in der Nähe ruft „Hast du das gesehen?!“ und macht ein Foto. Dafür gibt es einen **großen Schub Wissen** (Schätzwert 10, Fachgebiet passt: 20).
- **Freundschaft öffnet die Entdeckungen nacheinander:** Stufe 1 die beim Streicheln, Stufe 2 beim Füttern, Stufe 3 beim Spielen. Freundschaft wächst durch dieselben Handlungen (wie im Zoo). Die Nebeneigenschaft *Zutraulich* bekommt damit einen echten Sinn.
- **Bedürfnis-Blasen wie im Zoo:** Ab und zu wünscht sich ein Tier etwas (Streicheln, Futter, Spielzeug). Erfüllt man es, ist es glücklich (mehr Wissen beim Studieren, siehe oben) und die Freundschaft wächst.
- Seltene und epische Varianten haben **eine Entdeckung mehr** (besonderes Verhalten, passt zu ihrem Charakter aus 5.9).
- Beispiele (Spielspaß vor Genauigkeit):

| Art | streicheln | füttern | spielen |
|---|---|---|---|
| Riesenschildkröte | reckt den Hals lang, damit man ihn krault | frisst eine ganze Frucht auf einmal | schiebt den Ball mit dem Panzer |
| Dodo | plustert sich auf, schläft im Stehen ein | schluckt einen Kieselstein mit (Magenstein) | jagt einer Feder hinterher |
| Breitschnabelpapagei | putzt Ivy die Haare | knackt eine harte Nuss mit dem Riesenschnabel | ahmt den Ruf-Rekorder nach |
| Riesenlemur | lehnt sich an Ivy | frisst nur die Blätter, nicht die Frucht | springt seitwärts mit hochgehaltenen Armen |
| Zwergflusspferd | schwitzt rötlich (eigene Sonnencreme) | gähnt riesig, zeigt die Zähne | wälzt sich im Schlamm |

- Bedienung wie auf den Lichtungen: Kontext-Aktion (E oder Knopf) am Tier, kein Geschick, keine Zeitgrenze.
- **Lieblingsding als Entdeckung:** Die erste Entdeckung einer Art verrät auch ihr Lieblingsding (7.1), es ist ab dann zum Aufstellen freigeschaltet. So kommt die Deko ohne Baumaterial in die Zuflucht.

**Werkstatt und Labor (entschieden, Andre):**
- Man **sieht die Forscher arbeiten**: an Werkbänken schrauben, löten, am Mikroskop sitzen, ein Prototyp qualmt kurz.
- **Ein Ansprechpartner wie Q aus James Bond**: Über ihn schaltet man neue Erfindungen frei.

**Vorschläge zur Werkstatt:**
- Der Ansprechpartner ist **eine eigene Figur, nicht Prof. Noah (entschieden, Andre).** Prof. Noah erfindet die großen Dinge (Arche, Zeitkern) und fährt mit; Quinn bleibt zu Hause und baut die Ausrüstung. Vorschlag: trocken und genau, stolz auf seine Geräte, „Bitte nicht anfassen.“ Beim Vorführen geht ab und zu etwas Kleines schief. Name und Aussehen noch offen.
- **Freischalten in der Welt statt im Menü:** Die nächsten 2–3 Erfindungen stehen als **Prototypen auf einem Tisch** in der Werkstatt, unter einem Tuch oder halb fertig. Ivy geht hin, der Ansprechpartner erklärt sie in einer Bildblase mit Preis in Wissen, Kontext-Aktion „Bauen“. Danach führt er sie kurz vor, und sie steht fertig an der Wand. **Fertige Erfindungen hängen sichtbar in der Werkstatt** (wie die Trophäen im Haupthaus des Zoos).
- Was man mit Wissen freischaltet:
  - **Zeitkern:** größerer Tank (3b.1)
  - **2. und 3. Forscherplatz auf der Arche** (Vorschlag statt Endling, 3b.11)
  - **Robo-Begleiter** (Hund und weitere, 4.9) und ihre Verbesserungen
  - **Gadgets** dauerhaft besser (5.4), Laderaum, Aufzug
  - **Stationen** der Zuflucht (Kinderstube zuerst, 7.1)
- Preise steigen (Schätzwerte 15, 25, 40, 60 …).

**Was aus der Zuflucht-Tafel wird (Vorschlag):** Die Zuordnung der Tiere zu den Forschern (Ziehen, Punkte) bleibt eine Tafel, sie ist zu genau für die Welt. Man öffnet sie aber an einem **Planungstisch an der Ablegestelle**. Die Pinnwand hängt im Hauptgebäude, abgegeben wird über eine Transportkiste an der Ablegestelle. Die Forscher, die mitfahren, stehen beim Aufbruch am Aufzug.

**Ankunft und Abreise: Außenansicht mit Ort und Zeit (entschieden, Andre):**
- Immer wenn man in der Zuflucht ankommt oder mit der Arche verreist, gibt es zuerst eine **kurze Außenansicht**. Unten erscheinen Buchstaben nacheinander wie im Film mit mehreren Zeitebenen: **„Present Day“** in der Zuflucht, sonst das Jahr der Epoche.
- **Immer Ort und Zeit (entschieden, Andre):** „Mauritius, 1681“. In der Zuflucht „Gegenwart“ (englisch „Present Day“). Vorschlag für den Ort der Zuflucht, da sie geheim ist (3b.10): „Die Zuflucht“ (englisch „The Refuge“) oder ein Deckname. Vorschlag: zwei Zeilen, klein der Ort, groß die Zeit. Etwa 2,5 Sekunden, Antippen überspringt.
- **Abreise:** Zuflucht von außen, die Arche hebt ab, Wolkenwirbel mit Palettenwechsel (Zeitsprung, 2), Außenansicht der Insel mit Ort und Jahr, dann die Reling.
- **Rückkehr:** Wolkenwirbel, Zuflucht von außen mit Ort und „Gegenwart“, der Aufzug senkt sich zur Ablegestelle, die Geretteten steigen aus.
- Nur beim Wechsel der Zeit, nicht zwischen den Lichtungen eines Durchlaufs.

**Reihenfolge (Vorschlag):**
1. Außenansicht mit Ort und Zeit (klein, wirkt sofort).
2. Begehbare Zuflucht: Zentrum, Ablegestelle, 2–3 Habitate, die Tiere aus der Sammlung leben darin.
3. Forscher laufen und studieren, Wissen-Anzeige.
4. Werkstatt mit dem Ansprechpartner und den ersten Erfindungen (Tank, 2. Platz, Robo-Hund).
5. Tierpflegerin, die füttert.
6. Streicheln, füttern, spielen, Bedürfnisse, Entdeckungen.
7. Später: Events und Mini-Aufgaben zwischen den Durchläufen (mit „Komm schnell!“). Das erste ist gebaut: das Küken schlüpft (9. Dezember 2026, siehe oben).

### 7.0b Freundschaftsstufen (gewünscht 9. Dezember 2026, Andre; noch nicht gebaut)
- Tiere in der Zuflucht bekommen **Freundschaftsstufen nach dem Vorbild von My Little Zoo** (dort: Punkte durch Streicheln und Füttern, Pause zwischen den Besuchen, Fortschrittsbalken am Namensschild, Stufen 1–4 mit bestem Freund; Desktop/Henrik Spiel/docs/plan-freundschaft.md).
- Freundschaft wächst durch das, was Ivy mit den Tieren schon tut: streicheln, füttern, spielen, Bedürfnis-Blasen erfüllen.
- **Was die Stufen bringen, ist noch offen.** Ideen aus diesem Plan, nicht entschieden: Entdeckungen nacheinander öffnen (7.0), Benennen erst ab einer Stufe, *Zutraulich* lässt Freundschaft schneller wachsen (3b.3), Events „Freundschaftsstufe erreicht“ (7.0).

### 7.0c Räume mit eigener Mechanik: Wissen dauerhaft ausgeben (entschieden 11. Dezember 2026, Andre; noch nicht gebaut)
**Problem:** Nach ein paar Durchläufen hat man Wissen im Überfluss, denn die Werkstatt von Quinn ist irgendwann leer gekauft. **Keine weiteren Boni oder Vorteile** (Andre: davon gibt es schon viele, die Mechanik gibt nicht mehr her). Stattdessen: **Räume der Zuflucht mit eigenen kleinen Tätigkeiten abseits der Expeditionen.** Jeder Raum kostet Wissen zum Freischalten und danach bei jeder Tätigkeit wieder, so wird Wissen dauerhaft ausgegeben.

Reihenfolge: **1. Aufzuchtstation**, 2. Fossillabor (ersetzt die Präparationswerkstatt), 3. Gewächshaus. Später vielleicht eine Krankenstation (geschwächte Tiere über 2–3 Rückkehren gesund pflegen).

**1. Aufzuchtstation (ersetzt die „Kinderstube“ aus 7.1; Mechanik genau festgelegt 12. Dezember 2026, Andre)**
- **Freischalten:** geschlossene Tür in der Höhle mit Preisschild, E: **60 Wissen**, Stufe 1 mit **2 Plätzen**. Erst danach gibt es Nachwuchs (vorher verpasst man nichts). Ausbau bei Quinn (Karte in der Werkstatt, sobald die Station offen ist): **4 Plätze** 80 Wissen → **6 Plätze + größerer Auslauf** 120 Wissen. Brutplätze und Babyboxen kommen sichtbar dazu, der Zaun des Auslaufs rückt nach vorn (kein Kälte-Brutkasten mehr, siehe „Gleiche Stufen für alle“).
- **Nachwuchs:** Bei **jeder Rückkehr mit freiem Platz** bekommt ein glückliches Tier, das man behalten hat, ein Junges (höchstens eins je Rückkehr; die Menge steuert der Spieler über die Plätze). Es liegt gleich in der Station (Ei bzw. neugeborener Säuger an einem Brutplatz); Ivy muss es nicht aus dem Gehege holen, und niemand holt Ivy ab (Andre, 12. Dezember 2026: sonst doppelt mit Hildes Satz). Hildes einer Satz nach der Rückkehr sagt auch neuen Nachwuchs an. **Die Seltenheit und die Farben erbt es von den Eltern.**
- **Gleiche Stufen für alle, jede Stufe mit eigenen Plätzen (Andre, 13. Dezember 2026):** Jedes Junge macht dieselben Stufen durch. Säugern fehlt nur das Ei, dafür sind sie in Stufe 0 **neugeboren**: Sie liegen eingerollt und schlafend in einem Nestkörbchen am Brutplatz. Ihre Pflegen sind Wärmen, Zudecken und Herzschlag. Ist es so weit, **macht es die Augen auf** („Die Augen sind auf!“, Hilde: „Das Kleine macht gleich die Augen auf!“) und zieht in die Babybox. Säuger sind damit nicht mehr eine Expedition schneller. **Eine neue Stufe geht nur, wenn dort ein Platz frei ist.** Jeder Bereich (Brutplätze, Babyboxen, Auslauf) hat so viele Plätze, wie die Station Junge aufnimmt (2, 4, 6), also ist immer Platz frei, und warten muss nie jemand. **Der Brutplatz hat kein festes Aussehen:** Leer ist die Lampe aus. Mit einem Jungen passt er sich an: warmes Licht für normale Eier, kaltes Blau mit Raureif für Eiszeit-Eier (Riesenalk, Labradorente), warmes Licht mit Nestkörbchen für neugeborene Säuger. Die Anzeige vorn füllt sich mit den Pflegen. Es gibt keinen festen Kälte-Brutkasten.
- **Name gleich am Anfang:** Beim Schlüpfen bzw. wenn das Neugeborene die Augen aufmacht, fragt das Spiel nach dem Namen. Ziehkinder zählen **nicht** zur Regel „ein Name je Art“.
- **Hilde sagt Bescheid (Andre, 12. Dezember 2026, ersetzt „Hilde holt Ivy“):** Kein Holen mit „!“ nach jeder Rückkehr, das bleibt für echte Events. Ist in der Station etwas passiert, sagt Hilde **einen Satz** als Sprechblase, sobald Ivy nach der Landung zum ersten Mal in ihre Nähe kommt: „Ivy, schau in die Station! Ich glaube, das Ei schlüpft gleich!“, „Krümel ist ganz schön gewachsen!“, „Wir haben Nachwuchs: ein Dodo-Ei!“ (Vorrang in dieser Reihenfolge). Trifft Ivy sie 90 s lang nicht, kommt der Satz als kleiner Zettel oben. Ist nichts passiert, sagt sie nichts. Betritt Ivy die Station vorher, entfällt der Satz.
- **Kurzer Moment, dann ein Schnitt:** Ivy geht ins Gehege, E: Sie kniet sich hin, streichelt das Junge oder hält die Hände über das Ei (ein paar Sekunden). Dann **Schnitt (Abblenden, wie beim Endling)**: Ivy steht mit dem Ei oder dem Jungen in der Aufzuchtstation. Ivy trägt nichts herum, also gibt es auch kein Problem, wenn man danach auf Expedition geht.
- **Ivy kommt nicht:** Bricht man vorher auf, bringt Hilde das Junge selbst in die Station. Es geht nichts verloren, man verpasst nur den Moment.
- **Station voll:** Dann bekommen die Tiere keinen Nachwuchs, bis ein Platz frei ist. Es stapelt sich nichts.
- **Aufzucht in 4 Stufen, jede Pflege kostet Wissen:** Ivy geht an den Platz, E: **3 Symbole mit Preis** (die Pflegen der aktuellen Stufe).

  | Stufe | Pflege 1 | Pflege 2 | Pflege 3 | Preis je Pflege |
  |---|---|---|---|---|
  | Ei | wärmen (Lampe) | wenden | horchen | 3 |
  | Baby | Fläschchen | kuscheln | schlafen legen | 5 |
  | Halbwüchsig | spielen | putzen | Auslauf | 7 |
  | Fast erwachsen | Futter suchen | Ausflug | Familie riechen (am Tor) | 10 |

  - Jede Pflege ist eine kurze Szene (ein paar Sekunden) und füllt **ein Drittel** des Wachstumsbalkens.
  - **Wachsen über die Expedition (Andre, 12. Dezember 2026, ersetzt Tempo A):** Jede der 3 Pflegen einmal je Stufe. Beim Pflegen gibt es sofort Rückmeldung (Herzen, Freude, Ei wackelt), und der Balken füllt sich gleich. Ist er voll (golden), wächst es **nicht sofort**: „Rundum versorgt! Auf deiner nächsten Reise wächst es“ (beim Ei „schlüpft es“). Während der nächsten Expedition wird es „so weit“; bei der Rückkehr sagt Hilde Bescheid (siehe oben). Das Schlüpfen oder Wachsen spielt erst, **wenn Ivy hinkommt und E drückt** („Schlüpfen sehen“ / „Ansehen“), bis dahin funkelt es ab und zu golden, ein schlüpfbereites Ei wackelt oft. Verpassen kann man nichts. So wächst es höchstens **eine Stufe je Rückkehr**, vom Ei bis groß mindestens 4 Rückkehren.
  - Kosten je Junges: normal **75**, selten (×1,5) **~110**, episch (×2) **150 Wissen**. Mit 6 Plätzen bis zu ~100 Wissen je Rückkehr.
- **Wenn man nichts macht, passiert nichts Schlimmes:** Das Junge bleibt in seiner Stufe, stirbt nicht, wird nicht krank, ist nicht traurig. Hilde füttert es sichtbar, es wächst aber nicht von allein. Einzige Folge: Die Plätze bleiben voll, also kommt kein neuer Nachwuchs. Erinnerung (Andre, 13. Dezember 2026, statt einer Fläschchen-Blase, die man nur in der Station sähe): Ist nach einer Rückkehr nichts passiert, warten aber Junge auf Pflege oder aufs Gehege, sagt Hilde jede zweite solche Rückkehr „Die Kleinen in der Station warten auf dich.“ (niedrigster Vorrang, `remind` aus `nurseryReturn`).
- **Ziehkinder behält man (Andre: nach dem Großziehen will man es behalten, „einfach weg“ ist unbefriedigend):**
  - Auf Ivy geprägt: Die Freundschaft startet bei **Stufe 2 von 5** und wächst normal weiter. Kleines Ei-Zeichen am Namen. Es läuft zu Ivy, wenn sie ins Gehege kommt.
  - Ist es groß, bringt Ivy es **ins Gehege seiner Art** (kleine Szene wie die Ankunft). Ziehkinder werden im Gehege **immer gezeigt**, egal wie selten (vor den besten 4/6/8 der Art). Sind es mehr Ziehkinder als Platz, zeigt das Gehege nur so viele, wie hineinpassen.
  - Die Forscher studieren Ziehkinder wie andere behaltene Tiere (kleiner Rückfluss, weit unter den Pflegekosten). Kein Expeditions-Bonus.
- **Ins Tal entlassen (freiwillig):** Über die Holo-Tafel kann man ein Ziehkind jederzeit ins große Tal entlassen (ValleyScene): Es läuft zur Herde seiner Art und schaut sich noch einmal um. Im Tierbuch zählt je Art „im Tal geboren“. Ab und zu kommt ein entlassenes Tier mit eigenem Nachwuchs ans Tor zurück (Event).
- Das Endling-Ei bleibt, wie es ist (Gehege „giants“, 4.8).
- **Aussehen: Entwurf A „Brutlabor“ (Andre, 12. Dezember 2026, stil-tests/aufzucht.cjs):** heller Laborraum in der Höhle, Brutkästen an der Rückwand (seit 13. Dezember 2026 ohne festen Kälte-Brutkasten, siehe oben), Babyboxen mit Glas, Stroh und Decken in einer Reihe, eingezäunter Auslauf rechts direkt vor dem Taltor, Tafel mit den 4 Stufen als Bilder. Junge sollen eigene, extra niedliche Figuren bekommen (für die meisten Arten). Eigene Figur nur für Baby und halbwüchsig; fast erwachsen = normale Figur etwas kleiner (85 %). Dodo (Andre, 12. Dezember 2026, stil-tests/dodobaby-varianten.cjs): Baby = Entwurf A (Flaumkugel), halbwüchsig = Entwurf C gestreckt (längere Beine, kleinerer Kopf, Flaum schon dunkler; TEEN in dodobaby-varianten.cjs, untere Reihe in dodobaby-reihe.png). **Bewegungen gebaut (12. Dezember 2026, Andre: passt):** stil-tests/dodobaby.cjs, Baby: stehen, laufen, freuen, schlafen; halbwüchsig: stehen, laufen, freuen, fressen; Stehen und Laufen auch von hinten (Vorschau dodobaby-animation.html). Seltene Eltern vererben ihre Farben (gleiche Ids wie beim Dodo: S1, S2, E1, E4; Flaum aus den Elternfarben abgeleitet, Sprenkel, Schopf und großer Schwanz gehen mit; dodobaby-selten.png). Bögen in tools/build-art.cjs (dodobaby-…, etwa 1 MB je Farbe, Flaumränder als gemeinsame Formen).
- **Im Spiel gebaut (12. Dezember 2026, nicht committet), Schritt 1:** Raum als Abschnitt `nursery` (stil-tests/aufzucht.cjs `section()`, Entwurf A ohne Glas an den Babyboxen), Tür in der Höhle in der Lücke zwischen Durchgang und Beobachtungshöhle (Andre), verschlossen mit Schloss bis zum Freischalten (E an der Tür, Rückfrage, 60 Wissen). Daten und Regeln in src/nursery.js, Raum und Pflege-Fenster in src/nurseryRoom.js: Nachwuchs bei jeder Rückkehr mit freiem Platz (2 Plätze), vorerst nur Dodos (einzige Art mit Jungen-Figur), Ei im Brutkasten, Baby in der Babybox, halbwüchsig und fast erwachsen im Auslauf; E am Jungen öffnet 3 Pflegen mit Preis (Taste 1–3), Balken mit 3 Feldern und 4 Stufenpunkten; Schlüpfen mit Schalen und Namensfrage; groß: „Ins Gehege“ (Abblenden, Ziehkind mit Freundschaft Stufe 2, im Gehege immer gezeigt, zählt nicht zur Namensregel). Hilde läuft im Raum herum. Test: ?test&room=nursery&nursery (=big: dazu ein großes). **Umbau 12. Dezember 2026:** Wachsen über die Expedition und Hildes Satz (siehe oben; `ready` am Jungen, `nurseryReturn` gibt `{ young, ready }`, `NEWS`/`tellNews` in RefugeScene; im Test `?nursery` ist das Ei schlüpfbereit). **Junge der kleinen Arten (Andre, 12. Dezember 2026: „passen alle“):** Entwürfe in `stil-tests/jungtiere-entwuerfe.cjs` für Riesenalk, Labradorente, Ralle, Papagei (Ei, Flaumküken wie Dodo-Baby A, halbwüchsig als Mini-Eltern im **Jugendkleid**: Farben etwa halb zwischen Küken und Eltern, Alk ohne Schnabelrillen, Ralle zottig, Papagei-Schnabel rosa-rot), Katta-Riese, Flughund, Pfeifhase (kein Ei; großer Kopf, große Augen, kurze Schnauze), Riesenschildkröte (kugelrundes Ei, Schlüpfling wie die Eltern in klein), Riesenskink (Schlüpfling mit hellen Jugendstreifen). Nicht in der Station: Zwergflusspferd, Teratorn und die großen Eiszeit-Tiere. **Vögel eingebaut (12. Dezember 2026):** `stil-tests/vogeljunge.cjs` (Bögen aukbaby, duckbaby, railbaby, parrotbaby: Ei, Küken vorn und hinten, halbwüchsig mit den Bewegungen der Eltern im Jugendkleid; Alk und Ente von hinten = gespiegeltes Vorderbild; seltene Eltern: Küken übernehmen 60 % der Farbänderung), `YOUNG_SP`/`adultAnim` in src/nursery.js, Test `?test&room=nursery&nursery=birds`. **Reptilien eingebaut (13. Dezember 2026):** `stil-tests/reptiljunge.cjs` (Bögen tortoisebaby, skinkbaby: Bewegungen der Eltern verkleinert, Schildkröte schläft eingezogen, Skink-Junge mit hellen Streifen; seltene Eltern geben ihr Aussehen ganz weiter), Test `?nursery=reptiles`. **Säuger eingebaut (13. Dezember 2026):** `stil-tests/saeugerjunge.cjs` (Bögen lemurbaby, flyingfoxbaby, pikababy; kein Ei, das Junge liegt gleich in der Babybox; großer Kopf, große Augen; Flughund am Boden sitzend, krabbelt mit kleinen Hüpfern, fast erwachsen bleibt er sitzen; Flughund und Pfeifhase von hinten = gespiegeltes Vorderbild), Test `?nursery=mammals`. Damit haben alle kleinen Arten Junge. **Erstes Junges beim Freischalten (Andre, 12. Dezember 2026):** sonst wäre die Station bis zur nächsten Expedition leer; Zettel „Ein erstes Dodo-Ei wartet schon!“. **Tür und Schilder (Andre, 12. Dezember 2026):** Der See in der Höhle ist kleiner, die Tür steht groß an der Rückwand dahinter (Ecke links vom Bildschirm). E an der verschlossenen Tür öffnet eine Tafel mit Bild (Ei, Baby, halbwüchsig; `public/art/card-nursery.svg` aus build-art), kurzer Erklärung, „Freischalten · 60“ und „Später“. Über **allen** Türen der Zuflucht hängt jetzt ein Symbolschild (Schraubenschlüssel Werkstatt, Tatze Habitat, Baum Außenstation, Ei Aufzuchtstation, Schneeflocke Schneegehege, Eisberg Eisgehege, Fisch Aquarium, Krallen Raubtiergehege, Luftschiff Arche-Anleger, Globus Höhle; `doorSign` in stil-tests/zuflucht-berg.cjs), die Schrift „Raum ▸“ steht darüber. **Nur kleine Tiere (Andre, 12. Dezember 2026):** Große Tiere passen nicht in die Station. Vorerst nur kleine Arten. Später können Junge großer Arten (Hirschkalb, Säbelzahn-Junges) Stufen überspringen: Sie sind etwa so groß wie ein erwachsener Dodo und kommen gleich in den Auslauf, ohne Ei und Babybox. **Gleiche Stufen und mitwachsende Plätze gebaut (13. Dezember 2026, nicht committet):** Säuger starten neugeboren im Nestkörbchen (Pflegen Wärmen, Zudecken, Herzschlag; `careList`/`isEgg` in src/nursery.js), der Brutplatz wird im Spiel angemalt (`drawSlot` in src/nurseryRoom.js: Lampe, Licht warm oder kalt, Raureif, Körbchen, Anzeige). Raum mit 6 Brutplätzen und 6 Babyboxen, je nach Ausbaustufe sichtbar (`cond.nl`/`cond.nlb` in stil-tests/aufzucht.cjs, `showSprite` in RefugeScene), Ausbaustufe 2 mit größerem Auslauf (`yardBig`, Zaun vorn bei 8,0, Gras dazu). Ausbau als Erfindungen `nursery1` (80) und `nursery2` (120) in Quinns Werkstatt, erst wenn die Station offen ist. Alte Spielstände: `fixSlots` rückt Junge auf vorhandene Plätze. Test `?nlv=0–2` (Ausbaustufe), `?nursery=mammals` mit zwei Neugeborenen, `=birds` mit kaltem Enten-Ei. **Ei-Zeichen und Entlassen gebaut (13. Dezember 2026, nicht committet):** Ziehkinder haben ein kleines Ei vor dem Namen (Schild im Gehege, `friendTag(…, raised)`; Karte auf der Holo-Tafel). Auf der Holo-Tafel hat jedes Ziehkind den Knopf „Ins Tal entlassen“: Rückfrage („lebt dann frei im großen Tal und kommt nicht mehr in die Zuflucht“), dann verschwindet es aus dem Gehege, das Bild vom weiten Tal zeigt es aus dem Tor laufen (ValleyScene), Zettel „… lebt jetzt frei im Tal“. Es verlässt die Sammlung (`releaseAnimal`), kein Ansehen, im Tierbuch je Art „N im Tal geboren“ (`coll.bornFree`). Rückkehr mit eigenem Nachwuchs (Event) noch nicht. **Noch offen:** Jungen-Figuren für weitere Arten, Hilde füttert sichtbar, später Junge großer Arten (Stufen überspringen).

**2. Fossillabor (Idee 13. Dezember 2026, umgebaut 18. Dezember 2026, Andre; noch nicht gebaut; ersetzt die alte „Präparationswerkstatt“)** **Umgebaut 29. Dezember 2026, Andre: Fossilien aus den Erdhügeln schalten die Expeditionen frei, eine Expedition je Tier.**
**Wozu:** Tiere ins Spiel holen, die wir unbedingt haben wollen, die aber in keins der Biome passen (allen voran das **Megatherium**, Riesenfaultier). Ein vollständiges Skelett verrät, wo und wann man das Tier findet. Dazu ein Sammelziel, das über viele Durchläufe trägt.

**Der Ablauf (entschieden 18. Dezember 2026, Schritt 1 neu 29. Dezember 2026, Andre):** 1. **Fossilien sammeln** in den Erdhügeln aller Biome (3b.8) → 2. genug Fossilien + Wissen: **Expedition mit Vanessa** in der Jetztzeit, dort liegt das Skelett → 3. **Fossillabor** in der Zuflucht (Skelett zusammensetzen) → 4. **Zeitreisejagd** an Ort und Zeit des Tiers.

**Fossilien als neutrale Währung (entschieden 29. Dezember 2026, Andre)**
- **In den Erdhügeln liegen kleine Leitfossilien** (Ammoniten, Trilobiten, Muscheln, Zähne), keine Knochen eines bestimmten Tiers. So etwas findet man fast überall, und Forscher bestimmen damit wirklich das Alter von Gesteinsschichten. Vanessa vergleicht die Funde und weiß dann, wo sie graben muss (ein Satz von ihr reicht).
- **Damit sind beide alten Probleme gelöst:** Kein Megatherium-Knochen liegt auf Mauritius oder in Australien, und niemand muss ein Biom spielen, das er nicht mag. Die großen Knochen selbst findet man nur auf den Expeditionen, in Südamerika.
- **Der erste Fund ist garantiert**, etwa ab dem 3. Durchlauf (vorher gibt es keine Fossilien). Er bringt Vanessa in die Haupthalle und schaltet die Glyptodon-Expedition gratis frei.
- **Auswahl bei Vanessa:** 2–3 dunkle, geheimnisvolle **Silhouetten** mit „???“ und Preis. Welches Tier es ist, erfährt man erst beim Ausgraben. Ausnahme ist die erste Expedition.
- **Je größer das Tier, desto teurer** (grobe Schätzung). Ziel: ohne gezielte Suche etwa alle 3–4 Durchläufe eine neue Expedition.

  | Tier | Fossilien | Wissen |
  |---|---|---|
  | Glyptodon | erster Fund | gratis |
  | Macrauchenia | 5 | 30 |
  | Titanoboa | 10 | 60 |
  | Megatherium | 15 | 80 |

- **Auch danach bleiben Fossilien wertvoll:** Vor einer Zeitreisejagd kann man ein paar abgeben, dann ist die Chance auf eine seltene oder epische Farbe höher (Werte offen).

**Dr. Vanessa Day, die Paläontologin (entschieden 18. Dezember 2026; voller Name 29. Dezember 2026, Andre; vorher Mc Daryn)**
- Neuer NPC. **Mit dem ersten Fossilienfund (etwa ab dem 3. Durchlauf) steht sie in der Haupthalle** der Zuflucht. **Bei ihr startet man alle Expeditionen** (entschieden).
- Sie erklärt die Mechaniken der Fossilsuche und begleitet Ivy. Vor Ort baut sie ein **kleines Camp** auf (Zelt, Tisch mit Karten und Werkzeug). **Sie bleibt im Camp**, Ivy zieht allein los.
- Wie alle NPCs: erklärt nur Mechaniken, keine Story-Dialoge (Designwerte).
- **Aussehen: Entwurf A** (gewählt 18. Dezember 2026, Andre: „genau so habe ich sie mir vorgestellt“; stil-tests/vanessa-varianten.cjs): Feldforscherin mit hellem Sonnenhut (braunes Band), roten Haaren mit Pferdeschwanz, sandfarbenem Hemd, olivgrüner Weste mit Taschen, olivgrüner Hose, braunen Stiefeln, Geologenhammer in der Hand. Gebaut wie die Leute der Zuflucht (worker.cjs).
- **Funk bei den Expeditionen: Vanessa** (Andre). Bei der Fossilsuche funkt sie statt Prof. Noah (Hinweise zur Karte, „Da vorn muss es sein!“). Braucht ein eigenes Funk-Porträt im Stil von Noah und Ivy (Entwürfe offen).
- **Vanessa ist Ivys kleines Vorbild** (Andre). Das merkt man in Ivys Funk-Zeilen (@-Zeilen, siehe „Funk mit dem Professor“): Sie will es Vanessa recht machen, ist stolz über ein Lob, macht ihr etwas nach. Weiter nur einzelne Zeilen, keine Dialoge.
- **Ivy trägt bei den Expeditionen später auch einen Hut** (Andre), wie Vanessa: eine eigene Expeditions-Ausstattung wie die Winterkleidung (6d.6). Entwürfe offen.

**Das erste Tier: ein geschenkter Durchgang (entschieden 18. Dezember 2026)**
- **Das erste Tier ist das Glyptodon** (Riesengürteltier, mittleres Set). Das Megatherium bleibt das große Ziel, auf das man hinarbeitet.
- Die **erste Expedition ist kostenlos** und bringt **alle Knochen** des Glyptodons auf einmal. Das gilt jetzt auch für alle weiteren Tiere: eine Expedition, ein ganzes Skelett (29. Dezember 2026, Andre).
- Zurück in der Zuflucht ist das **Labor schon offen**: Vanessa hat es eingerichtet. Kein Preisschild an der Tür (die alten 60 Wissen fallen weg).
- Skelett fertig → Prof. Noah funkt (eine Zeile): Ort und Zeit sind gefunden. Die **erste Zeitreisejagd ist gratis**.
- So erlebt man den ganzen Ablauf einmal am Stück, ohne dass eine Rechnung den großen Moment verdirbt.

**Wissen ausgeben (entschieden 18. Dezember 2026, ersetzt den Vorschlag vom 13. Dezember):** Bezahlt wird beim Losfliegen, nicht im Labor.
- **Jede weitere Expedition:** Fossilien + Wissen, je nach Größe des Tiers (Tabelle oben).
- **Jede weitere Zeitreisejagd:** etwa 30–60 Wissen (großes Tier mehr). Beliebig oft wiederholbar, also das dauerhafte Ausgeben, das 7.0c sucht.
- **Knochen einsetzen kostet nichts** (für jedes Antippen zu zahlen, fühlt sich an wie Maut). **Labor kostet nichts.**

**1. Fossilsuche (Jetztzeit)**
- **Nebenaktivität, kein zweites Hauptspiel:** keine Roguelike-Mechaniken, kein Zufall, kein Fangen, keine Kisten, keine Wahl zwischen Lichtungen. Eine Expedition dauert etwa **3–5 Minuten** und bringt **das ganze Skelett**. Nur Mechaniken, die es schon gibt (Furten, Höhenstufen, Graben).
- **Eine Expedition je Tier, man spielt sie nur einmal** (29. Dezember 2026, Andre; ersetzt 10–15 Ausflüge mit je 2–3 Teilen). Den dauerhaften Wiederspielwert haben die Fossilien in den Hügeln und die Zeitreisejagd.
- **Schlauchlevel, handgebaut (29. Dezember 2026, Andre; ersetzt die offenen Karten mit wechselnden Fundstellen):** ein geführter Weg mit festen Fundstellen, jede Expedition mit eigenem Ort und eigenem großen Moment. Orte: **Pampa** (Glyptodon, Riesenfaultier; dort hat Darwin solche Knochen gefunden), **Kohlegrube** (Titanoboa; das echte Fossil stammt aus einer Kohlegrube in Kolumbien), **Flussufer am Gebirge** (Macrauchenia).
  - **Landmarken** der Jetztzeit, die es auf Zeitreisekarten nie gibt (altes Windrad an einer Viehtränke, Weidezaun), führen den Blick.
  - **An der Fundstelle** ragt ein Stück Knochen aus dem Boden und glitzert wie ein Erdhügel.
  - **Hilfe in Stufen:** Nach etwa einer Minute ohne Fortschritt funkt Vanessa einen Tipp.
  - **Offen:** ob die gezeichnete Karte (Camp, Landmarken, Kreuze) bleibt. Im Schlauch ist sie nicht mehr nötig, um den Weg zu finden.
  - **Robo-Hund (Andre):** ist dabei, wenn er gewählt ist, bringt aber **keinen Vorteil** (keine Pfeile, kein Aufspüren). Er hilft beim Graben, das passt einfach. Ohne Hund gräbt Ivy allein, gleich schnell.
  - **Ausgraben** wie beim Erdhügel: kurz und automatisch. Die Teile fliegen nicht in den Tank, sondern erscheinen am Rand im Umriss des Sets („2 / 6“).
- **Keine Zeitenergie:** Die Fossilsuche ist eine normale Luftfahrt ohne Zeitsprung, also kein Tank und kein Bernstein. Bezahlt wird mit Fossilien und Wissen (siehe oben).
- **In der Jetztzeit leben die kleinen Verwandten** (Faultiere, Gürteltiere, Lamas): nur zum Anschauen, nicht fangbar. Man sieht das kleine Tier von heute und jagt danach seinen riesigen Vorfahren.
- **Gestrichen (29. Dezember 2026, Andre):** „gut erhaltene“ blaue und lila Knochen und doppelte Teile. Die Seltenheit steckt jetzt in den Fossilien der Erdhügel, und die bessere Farbchance kauft man mit Fossilien.

**2. Fossillabor (Zuflucht)**
- **Im Labor:** Ivy setzt die gefundenen Teile ans Skelett, Teile antippen, sie rasten von selbst ein (kein Puzzle, kein Zeitdruck, kein Geschick). Je Set ein Umriss an der Wand oder auf dem Tisch, gefundene Knochen leuchten darin auf. Im **Tierbuch gibt es einen Reiter Fossilien** mit der Sammlung (Sets als Umrisse, gefundene Teile gefüllt). Umrisse von Tieren, deren Expedition noch aussteht, bleiben „???“ (29. Dezember 2026, Andre).
- **Skelett vollständig:** Prof. Noah funkt (eine Zeile, kein Dialog), etwa „Ivy! Jetzt wissen wir, wo und wann wir das Glyptodon finden und retten können!“ Das fertige Skelett bleibt als Ausstellungsstück im Labor stehen.
- **Aussehen (entschieden, Richtung):** wie ein kleines **Museum**: hohe Schränke mit vielen Schubladen, in die die Fossilien einsortiert sind, ein Bücherregal, Sockel mit Glaskästen darüber für die Ausstellungsstücke, die fertigen Skelette frei stehend. Entwürfe als stil-tests, Andre wählt.

**3. Zeitreisejagd (entschieden 18. Dezember 2026)**
- Bei der Abflug-Planung (Biom-Panel, 6a) eine eigene Karte **Sonderziel**: eine einzelne Lichtung, kein ganzer Durchlauf. Man kann immer wieder hinfliegen, jeder Ausflug bringt ein Tier. Verlieren kann man nicht.
- **Ein gemeinsames Ziel, das sich füllt:** Glyptodon, Macrauchenia und Riesenfaultier lebten zur selben Zeit am selben Ort. Daher **ein Ziel „Pampa, vor 15.000 Jahren“** statt eines je Tier. Am Anfang lebt dort nur das Glyptodon, mit jedem fertigen Skelett kommt ein Tier dazu, das Riesenfaultier beherrscht am Ende die Karte. Umrisse von Tieren, die man noch nicht hat, sieht man im Hintergrund. Weniger Aufwand als drei einzelne Sonderziele.
- **Titanoboa** (60 Mio. Jahre, Kolumbien) bekommt ein **eigenes Ziel**, als Koloss mit festem Platz (6e).
- **Kleine und mittlere Tiere: kleine inszenierte Rettung** statt verzahnter Fangmechanik (Andre). Das Tier steckt in einer Lage, Ivy hilft ihm heraus, ohne Geschick, mit Mechaniken, die es schon gibt. Ideen fürs Glyptodon: Ein Säbelzahntiger (gab es auch in Südamerika, Figur aus der Eiszeit) schleicht herum, das Glyptodon duckt sich in den Panzer; Ivy lockt die Katze mit Futter weg, dann kommt es heraus. Oder: Es steckt im Schlamm fest, Ivy legt einen Weg aus Ästen.
- **Große Tiere: wie eine Endling-Karte**, in Phasen (4.8); Titanoboa als Koloss (6e).
- **Wiederkommen lohnt sich wegen der Farben:** jedes Mal Chance auf eine seltene (blau) oder epische (lila) Variante, wie überall im Spiel. Wer vorher Fossilien abgibt, erhöht diese Chance (29. Dezember 2026, Andre).

**Wo man was startet (entschieden 18. Dezember 2026, Andre)**
- **Felsvorsprung = Vergangenheit:** Die Biomwahl (6a, `src/ui/biomePanel.js`) zeigt die Biome und zusätzlich die **freigeschalteten Einzel-Zeitreisen** (Sonderziele wie „Pampa · vor 15.000 Jahren“). Beides sind Zeitreisen, keine Reiter nötig.
- **Vanessa = Gegenwart:** Die **Expeditionen** (Fossilsuche, je Karte) gibt es **nur bei ihr**, nicht in der Biomwahl. Vanessa antippen → Expedition wählen → direkt Ablegen, sie kommt mit (kein Umweg über den Felsvorsprung).
- Der Ort sagt also schon, welche Art Reise es ist. Damit man die Expeditionen nicht vergisst: **Ausrufezeichen über Vanessa**, wenn es bei ihr etwas Neues gibt (genug Fossilien und Wissen für eine Expedition).

**Die erste Expedition: Ablauf (entschieden 18. Dezember 2026, Andre: „alle vier so“)** **Seit 29. Dezember 2026 ein Schlauchlevel:** Die drei Fundstellen und ihre Funde bleiben, Sackgassen und Kartenlesen unten sind überholt und werden beim Entwurf der Pampa-Karte angepasst.
Etwa 5 Minuten Expedition plus 1 Minute Labor. Steigert sich: Stelle 1 sieht man vom Camp, für Stelle 2 braucht man die Karte, Stelle 3 liegt weit weg und hat eine Sackgasse. Ab der zweiten Expedition ist alles offen.
0. **Vanessa taucht auf** (Ereignis der Heimkehr mit dem ersten Fossil, höchstens eins je Heimkehr, 8d.2): Sie steht in der Haupthalle neben dem Holo-Globus, vor ihr auf einer Kiste ein großer, seltsamer Knochen, Ausrufezeichen über ihr. Antippen → eine Zeile („In Südamerika liegen Knochen, die niemand kennt. Kommst du mit?“) und ein grüner Knopf „Expedition starten (gratis)“. Man kann auch später zu ihr gehen.
1. **Hinflug ohne Zeitsprung:** Ablegen wie gewohnt, Vanessa steht mit auf der Plattform. Kein Wolkenwirbel, die Arche fliegt normal durch die Wolken.
2. **Ankunft: Totale vom Camp** (statt des Bildes mit dem Tier vorn): Zelt, Tisch, Kisten, die Arche hängt darüber, Vanessa winkt, die Pampa reicht weit in die Ferne. Unten Buchstabe für Buchstabe „Pampa, Argentinien · Heute“. Ruhig, ohne Effekt. Danach setzt die Plattform Ivy und Vanessa ab, Vanessa gibt Ivy die **gezeichnete Karte** (einziges neues Bedienelement: Knopf/Taste für die Karte, leuchtet beim ersten Mal). Darauf 3 Kreuze in Kreisen.
3. **Fundstelle 1, graben lernen (ca. 30 s):** vom Camp aus zu sehen, neben einem großen, auffälligen Felsen (auch auf der Karte). Fund: **Vorderbein und Hinterbein** (2 / 6). Ein Gürteltier von heute wuselt vorbei, Vanessa funkt: „Sein Urahn war so groß wie ein Auto!“
4. **Fundstelle 2, Karte lesen (ca. 60–90 s):** vom Camp nicht zu sehen; auf der Karte Flussbiegung und toter Baum. Hindernis: der Fluss, man muss die Furt finden. Fund: **Becken und Schwanzpanzer** (4 / 6). Ivy funkt stolz, Vanessa lobt.
5. **Fundstelle 3, der große Fund (ca. 60–90 s):** oben an einem Hang (Rampe, Höhenstufe), auf dem Weg eine Sackgasse. Fund: **Schädel**, beim Weitergraben kommt der **ganze Panzer** heraus, eine riesige Kuppel (Höhepunkt). Zu schwer zum Tragen: die **Lastenplattform** (src/cargo.js) holt ihn hoch (6 / 6). Vanessa funkt: Jetzt kann man das Tier zusammensetzen.
6. **Rückflug:** zurück zum Camp, Vanessa packt zusammen, hoch, heim ohne Zeitsprung.
7. **Labor:** Vanessa führt Ivy hin (wie neue Orte eingeführt werden, 8d.2), die Tür ist offen. Knochen antippen, sie rasten ein, der Panzer zuletzt. Prof. Noah funkt: Ort und Zeit sind gefunden. Die Einzel-Zeitreise **„Pampa · vor 15.000 Jahren“** steht **gleich als nächster Abflug** bereit (gratis), solange die Spannung da ist.

**Die Sets**
- **Größe des Sets = Größe des Tiers:**

  | Set | Teile (Schätzung) | Tiere (Ideen) | Zeitreisejagd |
  |---|---|---|---|
  | klein | 4–5 | Macrauchenia, Riesenpinguin | inszenierte Rettung |
  | mittel | 6–8 | Glyptodon (Riesengürteltier), Terrorvogel | inszenierte Rettung |
  | groß | 10–12 | **Megatherium**, **Titanoboa**, Chalicotherium, Sivatherium | wie ein Endling, in Phasen (4.8); Titanoboa als Koloss (6e) |

- **Die ersten 4 Sets (entschieden 13. Dezember 2026; Andre: Schlange statt Terrorvogel, zu viele Vögel):** **Glyptodon** (mittel, das erste, 18. Dezember; **6 Teile:** Vorderbein, Hinterbein, Becken, Schwanzpanzer, Schädel, Panzer), Macrauchenia (klein), **Titanoboa** (groß), **Megatherium** (groß).
- **Abgrenzung:** keine Dinos und nichts, was in ein geplantes Biom gehört (Kreidezeit, Australien), sonst nimmt das Labor den Biomen das Besondere.
- **Wo die Tiere leben (entschieden):** teils mit in passenden bestehenden Gehegen, teils in eigenen Gehegen (vor allem die großen).

- **Noch offen:** Aussehen der Einzel-Zeitreisen in der Biomwahl und der Expeditionswahl bei Vanessa, die Pampa-Karte (Entwurf), Vanessas Funk-Porträt, Ivys Expeditions-Hut, welches Tier in welches Gehege, wie oft Fossilien in den Hügeln liegen, die Rettungs-Szene für die Macrauchenia, genaue Preise in Fossilien und Wissen (im Spiel einstellen).

**3. Gewächshaus (Vorschlag)**
- Samen von Urzeitpflanzen findet man auf den Lichtungen. Ivy pflanzt sie in Klimabeete (tropisch, Steppe, Moor), ein Beet kostet Wissen. Die Pflanzen wachsen über mehrere Rückkehren und blühen (manche nur nachts). **Vorschlag (29. Dezember 2026):** Samen kommen von Pflanzen auf der Lichtung statt aus den Erdhügeln, dort liegen schon Bernstein, Fossilien und Glitzerwürmer.
- Die Ernte geht in die Aufzuchtstation (Lieblingsfutter) oder wird zum Lieblingsding in den Gehegen (7.1). Keine Boni für die Expedition.

### 7.1 Gestalten (Stand 3. Dezember 2026)
Die Zuflucht ist auch ein Ort, an dem man sich kreativ ausleben kann.

**Entschieden:**
- **Schön von Anfang an, gestalten statt bauen müssen:** Das Tal ist fertig gestaltet (Wege, Bach, Bäume, die Arche darüber). Man ergänzt nur. Deko gibt es nur in der Palette des jeweiligen Epochen-Gebiets, alles rastet ein, Wege bleiben frei, man kann es nicht hässlich machen. Platzieren wie im Zoo (frei verschieben, auf dem Tablet ziehen, lange drücken).
- **Die Tiere benutzen die Deko:** Jede Art hat ein **Lieblingsding** (Skink: Sonnenstein, Schildkröte: Schlammloch, Dodos: Nestmulde, verspielte Tiere: umgestürzter Baumstamm). Steht es im Gebiet, sind die Tiere glücklicher und bringen mehr Wissen. Alles andere ist reine Zierde. Die Tiere zeigen dort ihre Ruheanimationen (5.9).
- **Stationen mit einer echten Aufgabe**, je 3 sichtbare Ausbaustufen. **Als erste kommt die Kinderstube** (Eier schlüpfen, Prägung, Jungtiere wachsen auf; passt zum Riesenei des ersten Endlings).
- Keine Besucher, die Zuflucht ist geheim; die Forscher beleben sie (7.0).

**Weitere Stationen (Vorschlag):**

| Station | Aufgabe | Verbindung |
|---|---|---|
| Aufzuchtstation (zuerst, ausgearbeitet in 7.0c) | Eier schlüpfen, Prägung, Jungtiere | Riesenei, Dino-Nester (5.3) |
| Labor | Bernstein mit Insekt: Erbgut (Idee) | 3b.1b |
| Gewächshaus / Beete | Urzeitpflanzen wachsen (siehe 7.2) | Futterbeutel (5.4) |
| Aquarium (gebaut) | geangelte Fische | 5.7 |

Daraus entsteht der Kreislauf: Was man auf Reisen findet, baut die Zuflucht aus, und die Zuflucht macht die nächste Reise besser.

- **Ivys Baumhaus** (Vorschlag, wie das Haupthaus im Zoo): Vitrinen für Erinnerungsstücke der Endlinge, Fundstücke und Zierteile der Begleiter.
- **Entschieden (6. Dezember 2026, Andre):** Stationen und Erfindungen kosten Wissen, Baumaterial gibt es nicht. Deko kostet nichts, die Lieblingsdinge werden durch Entdeckungen freigeschaltet (7.0).

### 7.2 Was es auf den Lichtungen außer Tieren gibt (Stand 3. Dezember 2026)
Die Lichtungen sollen mehr bieten als Tiere und Endling-Hinweise.

**Fundstellen (entschieden, Andres Idee):** Funde liegen nicht einfach herum. Man sieht eine Stelle mit einem leichten Hinweis, geht hin, holt sein Werkzeug heraus und sieht erst danach, was man gefunden hat. Mit Seltenheitstabelle, wie beim Angeln.
- Vorschlag Bedienung: eine **Kontext-Aktion** (E) wie beim Ruf-Rekorder; Ivy zieht ein kleines Multi-Werkzeug von Prof. Noah aus dem Rucksack (Schaufel, Meißel, Spaten in einem). Kein Werkzeug im Gürtel, keine Geschicklichkeit, etwa 2 Sekunden, dann der Fund mit kurzer Enthüllung.
- Vorschlag Hinweis: ab und zu ein kleines Glitzern oder eine Staubwolke über der Stelle.
- Vorschlag Arten von Fundstellen (je Biom passend):

| Fundstelle | Aktion | häufig | selten | episch |
|---|---|---|---|---|
| Erdhügel | buddeln | Bernstein (gebaut); dazu manchmal Fossil oder Glitzerwurm (3b.8) | blaues Fossil | lila Fossil |
| Felsader | abbauen | Basalt, Korallenkalk | Bernstein | Bernstein mit Insekt |
| Sandstelle am Strand | buddeln | Muscheln, Treibholz | Samen | Fundstück aus der Geschichte |
| Pflanzenstelle | ausgraben | Ableger | seltener Ableger | Urzeitpflanze |

- Pro Lichtung nur wenige Fundstellen (etwa 3–5), sie kommen nicht nach. Das Schild der Lichtung zeigt grob, was es dort gibt.
- **Fundstücke aus der Geschichte** (Vorschlag): Logbuchseite über Dodos, verlorener Kompass eines Seefahrers. Sie kommen in Ivys Baumhaus (keine Geschichte im Tierbuch, 7b) und erzählen die Geschichte sanft weiter.

**Baumaterial gestrichen (6. Dezember 2026, Andre).** Fundstellen bringen Bernstein, später vielleicht Samen und Fundstücke.

**Urzeitpflanzen, schlank (entschieden):**
- Samen und Ableger aus Fundstellen, in der Zuflucht ins Beet oder Gewächshaus pflanzen.
- **Sie wachsen pro Expedition, nicht nach echter Zeit.** Kein Gießen, keine Uhren, nichts geht ein.
- Ausgewachsen sind sie Deko und liefern besseres Futter für den Futterbeutel.
- Beispiele: Dodobaum (Tambalacoque; keimt erst, wenn Dodos in der Zuflucht leben, nach der alten Geschichte, dass die Samen durch einen Dodo müssen), Ginkgo und Wollemie (lebende Fossilien), Baumfarne, Palmfarne.

**Kisten als Versorgungsabwurf (entschieden):** Statt Kisten wie im Zoo wirft Prof. Noah von der Arche eine **Versorgungskapsel** ab (Supply Drop). Darin ist die Wahl „1 aus 3“ für Boni, denn das sind Science-Fiction-Boni, keine Piratenschätze. Man bekommt sie als Belohnung einer Lichtung (Symbol auf dem Schild), höchstens eine pro Lichtung, etwa 2 pro Durchlauf. Inhalt und Regeln siehe 4.6.

**Verworfen:** Fossilien in den Fundstellen der Lichtungen, aus denen ein Skelett als Deko wird (hier holt man die Tiere lebend). **Später anders gelöst (18. Dezember 2026):** Das Skelett ist der Weg zum lebenden Tier (7.0c Fossillabor). **Seit 29. Dezember 2026** liegen in den Erdhügeln neutrale Fossilien, die Vanessas Expeditionen freischalten; die Knochen selbst findet man nur dort.

---

## 7b. Das Tierbuch (entschieden 9. Dezember 2026, Andre; gebaut 9. Dezember 2026

**Im Spiel:** `src/ui/book.js` (Knopf unten links neben dem Vollbild-Knopf, Taste I, die laufenden Szenen pausieren), Daten in `coll.book` (`src/collection.js`: `bookFound`, `bookCall`, `bookTool`, `bookClue`; `syncBook` zählt beim Laden mindestens die vorhandenen Tiere, auch die der Test-Schalter). Gesehen = Art im Bild und näher als 420 px; ein Werkzeug gilt als ausprobiert, wenn beim Benutzen eine wilde Tierart näher als 320 px ist; was wirkt, steht in `TOOL_WORKS` (wie in ClearingScene programmiert: Futter bei Dodo, Schildkröte, Flughund; Sohlen bei Schildkröte, Skink, Ralle, Lemur; Papagei und Zwergflusspferd keins). Je Art 5 Varianten (normal, 2 selten, 2 episch), Vollständigkeit 9 Punkte. Rote Punkte am Knopf und an den Reitern, „Neu“ an den Karten. Endling-Seite: Bild als Schatten bis zum ersten Ei, die 3 Hinweise mit ihrer Funkzeile, Eier heimgebracht, Ruf, Fakt.

Vorbild ist das Tierbuch im Zoo (Reiter, Karten je Art, Neues leuchtet und steht vorne, Filter). Der Unterschied: In Unextinct kann man **unendlich viele Tiere** haben. Darum zeigt das Tierbuch **die Sammlung und wie vollständig sie ist**, keine Liste einzelner Tiere. Einzelne Tiere (ansehen, benennen, abgeben) gibt es nur an der Holo-Tafel ihrer Art.

**Öffnen:** ein Tierbuch-Knopf **überall** (Lichtung, Arche, Zuflucht), dazu die Taste I wie im Zoo.

**Reiter:**
1. **Arten:** eine Karte je Art, Filter nach Biom. Oben die Summe: „7 von 8 Arten · 18 von 24 Varianten · 1 von 1 Endling“.
2. **Rufe:** alle aufgenommenen Rufe zum Anhören (5.2). Ein einmal aufgenommener Ruf bleibt im Buch, auch wenn er im nächsten Durchlauf neu aufgenommen werden muss.
3. **Endlinge:** eine Seite je Endling, solange er fehlt nur der Umriss. Darauf die 3 Hinweise als Bilder, seine Funkzeilen, die Variante und die Stufe der Erinnerungsstücke (4.8).

**Die Karte einer Art:**
- Bild, Name, Biom. Noch nicht gefundene Arten als Schatten mit „?“.
- **Zahlen nur zusammengefasst:** gerettet insgesamt und je Variante (×19, ×4, –).
- **Varianten** als 3 Umrisse in den Raritätsfarben (grün, blau, lila), gefüllt ab dem ersten Fang (5.9).
- **Ruf:** „anhören“, sobald einmal aufgenommen.
- **Wirkt:** die Werkzeuge und Lockmittel, die bei dieser Art wirken. Sie erscheinen erst, wenn man sie an der Art ausprobiert hat, auch das falsche Werkzeug füllt das Buch (5.4).
- **Name** des benannten Tiers (es gibt nur eins je Art, 7.0).
- **Fakt:** ein echter Fakt in ein paar Sätzen (die langen Texte, die beim Fang im Funk keinen Platz haben, Abschnitt 2).
- **Vollständigkeit** als Punkte oben rechts (z. B. 4/5): Art gefunden, Ruf aufgenommen, jede Variante einmal, alle wirksamen Werkzeuge entdeckt. **Die Zahl der Tiere zählt nicht mit**, sonst wird eine Art nie fertig. Ist eine Art vollständig, bekommt die Karte einen grünen Rahmen.

**Bewusst nicht im Tierbuch:**
- keine Liste einzelner Tiere (Holo-Tafel)
- keine Fotos (auch nicht von Entdeckungen oder „Komm schnell!“)
- keine Geschichte (Zeitungsseiten, Fundstücke, Zeichnungen des Professors)
- keine Statistik (abgegebene Tiere, Ansehen, Wissen), keine Aufgaben, keine Trophäen

---

## 8b. Lehren aus My Little Zoo (Stand 9. Dezember 2026)

My Little Zoo lief auf CrazyGames. Der volle Release wurde wegen schwacher Kennzahlen abgelehnt, das Spiel ist damit abgeschlossen. Ausgewertet wurden ca. 150 Spielrunden vom 8. und 9. Dezember 2026 (alle auf Englisch).

### 8b.1 Was die Daten gezeigt haben

| Gruppe | ca. Runden | Deutung |
|---|---|---|
| Nie angekommen (keine Ladezeit gemeldet) | ~27 | unbekannt: Werbung abgebrochen, Tab abgestürzt oder Meldung verloren |
| Absturz beim Laden (Out of memory) | ~23 | nur 5–6 Personen, die es jeweils 2–7 Mal versucht haben: die Motiviertesten |
| Laden ohne Fehler abgebrochen | ~5 | nach 3–15 s ungeduldig |
| Geladen, „0 s“ gespielt | ~25 | unklar, oft wohl verlorene Schlussmeldung (siehe 8b.2) |
| 1–3 min an der ersten Aufgabe, nichts gefangen | ~10 | **festgehangen**, nicht gelangweilt |
| erste Aufgabe geschafft, bei der zweiten ausgestiegen | ~10 | dasselbe Muster, schwächer |
| erste Aufgaben geschafft | ~35–40 | spielen 4–115 min, werden Fans |

**Daraus:**
- Der Knick lag an **klar benennbaren Stellen**: Technik (Speicher), Laden, und die ersten beiden Fang-Aufgaben. Der Eindruck „zu simpel“ wird von den Daten eher nicht gestützt, „hängt fest“ dagegen schon. Die ausweichende Ziege als erste Aufgabe hat vermutlich Spieler gekostet.
- Abstürze trafen schwache Android-Geräte (Mali-G57/G71, PowerVR GE8320, Adreno 610; 2–4 GB), ein Intel HD 400 mit Firefox und ein iPad. Fehler fast immer `getImageData` „Out of memory“ beim Auspacken großer Bilder.
- Ladezeit meist 3–10 s, aber Ausreißer mit 89, 187 und 509 s.
- Kategorie „Simulation“ hat vermutlich falsche Erwartungen geweckt (Bauen und Verwalten statt Figur, die läuft). Beweisbar war das nicht.

### 8b.2 Messfehler, die wir nicht wiederholen
- Die Spieldauer ging nur alle 2 Minuten raus und beim Schließen per `sendBeacon`. Im CrazyGames-iframe kommt die Schlussmeldung oft nicht an. Darum standen Spieler, die bis zu 2 Minuten gespielt haben, mit „0 s“ in der Liste.
- Zwischen Start und fertigem Laden wurde nichts gemeldet. Wer während der Werbung oder beim Laden ging, war nicht von einem Absturz zu unterscheiden.
- Es fehlte „hat der Spieler überhaupt etwas angefasst?“. Ohne das war unklar, ob jemand nie gespielt oder gespielt und aufgegeben hat.
- Auf Tablets wurden manche Runden doppelt gestartet (zwei Starts in derselben Minute).
- Gerät und Grafikchip nur bei Fehlern. Für Ruckeln gab es keine Daten.

### 8b.3 Messen von Anfang an (Pflicht vor jeder Veröffentlichung)
Ohne Cookies, mit zufälliger Kennung pro Runde, wie im Zoo.
1. **Trichter mit Zeitstempel:** Seite offen → SDK bereit → Werbung Start/Ende → jede Ladephase → erstes Bild → **erste Eingabe** → erste Bewegung → erstes Tier gesehen → erstes Tier gerettet → erste Lichtung geschafft → erster Lauf zu Ende → Zuflucht betreten.
2. **Am Anfang oft melden:** bei 5, 15, 30, 60 und 90 s, danach jede Minute, jeweils mit aktuellem Schritt. Ladephasen sofort melden.
3. **Festhängen erkennen:** Zeit pro Einstiegsschritt, Fehlversuche (Tier verscheucht, Ruf misslungen), ob ein Hinweis kam.
4. **Technik bei jeder Runde:** Grafikchip, `deviceMemory`, `MAX_TEXTURE_SIZE`, Browser, Bildschirmgröße und Auflösung (RES), FPS-Verteilung statt Durchschnitt, Zahl langer Frames (>100 ms), WebGL-Kontextverlust.
5. **Fehler:** `onerror` und `unhandledrejection` mit Ladephase bzw. Szene; Wiederholungsversuche desselben Geräts erkennbar machen.
6. **Doppelte Starts** verhindern (eine Runde pro Seitenaufruf).
7. Eine Übersichtsliste wie im Zoo, dazu eine **Trichter-Ansicht** (wie viele erreichen welchen Schritt).

### 8b.4 Technik: schwache Geräte
- **Speicherbudget von Anfang an:** große Atlanten und gebackene Zwischensequenzen (`src/bake.js`) sind das größte Risiko.
- **Stufe für schwache Geräte** beim Start nach `deviceMemory` und GPU wählen (kleinere Bilder, RES niedriger, weniger Gebackenes). Kein `getImageData` auf großen Bildern.
- Fällt etwas aus: herunterstufen und neu versuchen statt Fehlertafel.
- **Testgerät:** ein billiges Android-Handy mit 2–3 GB (ca. 60 €). Diese Abstürze lassen sich am PC nicht nachstellen.
- Erstes Bild in wenigen Sekunden, Rest nachladen (aber ohne Ruckeln, siehe Zoo: Welten erst beim Betreten).

### 8b.5 Die erste Minute
Unextinct muss sich noch mehr erst entfalten als der Zoo. Die Systeme müssen in der ersten Minute nicht erklärt werden. Der Spieler soll nur spüren: **„Das ist cool“** und **„Da kommt noch viel mehr“**.
- **Der erste Erfolg kann nicht scheitern:** erstes Tier beim ersten Versuch, innerhalb von ~20 s. Schwierigkeit erst ab dem zweiten oder dritten Tier.
- **Spektakel zuerst:** Arche, Zeitsprung, Landung, ein ausgestorbenes Tier, Rettung. Braucht keine Erklärung.
- **Tiefe zeigen statt erklären:** Nach der ersten Lichtung kurz andeuten, was kommt (Silhouette eines Endlings, gesperrte Biome, die Zuflucht im Berg). Dann wirkt der einfache Start wie ein Anfang und nicht wie das ganze Spiel.
- Eine neue Handlung nach der anderen (siehe Designwerte).
- **Der erste Lauf endet nach ~5–8 Minuten** mit Belohnung und offenem Faden, nicht mitten in der Einführung.
- Texte zuerst für Englisch schreiben und prüfen: Das ist die Fassung, die fast alle sehen.

### 8b.6 Kategorie und Auftritt im Portal
- **Hauptkategorie Adventure** (Figur läuft, erkundet). Nicht Simulation.
- Beschreibung in einem Satz, z. B. *„A cozy animal-rescue adventure with roguelite expeditions through time.“*
- Tags: Animals, Collecting, Exploration, Roguelite (vor dem Einreichen gegen die aktuelle Liste von CrazyGames prüfen).
- **Titelbild und Video zeigen das spätere Spiel** (Arche, Zeitsprung, Endling, Zuflucht), damit die Erwartung schon vor dem Klick stimmt.

---

## 8c. Tutorial: der erste Lauf (Plan vom 9. Dezember 2026, Andre: „ganz gut“)

Erst das Staunen, dann eine Handlung nach der anderen, jedes System erst, wenn man es braucht. Der erste Lauf ist das Tutorial und endet nach ca. 6–8 Minuten in der Zuflucht. Jede Phase ist ein eigener Messpunkt im Trichter (8b.3).

1. **Kaltstart (0–10 s):** Logo mit Tier, „Play“. Die Arche bricht aus dem Zeitwirbel über der Insel, Ivy wird herabgelassen. Kein Text.
2. **Erste Rettung, garantiert (10–40 s):** Gleich nach der Landung funkt Prof. Noah einmal: **„Der Zeitsprung hat geklappt, Ivy! Jetzt kann es losgehen.“** (damit klar ist, dass das eine Zeitreise war). Ein Dodo steht direkt neben dem Landeplatz. Nur zwei Dinge lernen: laufen und Ruf aufnehmen (Knopf leuchtet). Er folgt sofort, Aufzug, hoch, Funken in den Tank. Scheitern unmöglich.
3. **Rest der ersten Lichtung (1–3 min):** Jedes weitere Tier bringt genau eine neue Sache (etwas scheues Tier: langsam nähern; glitzernder Erdhügel: graben, Bernstein). Hilfe in Stufen, wenn man ~20 s festhängt: erst pulsierender Hinweis, dann kommt das Tier selbst näher.
4. **Reling und erste Wahl (3–5 min):** Zwei feste Karten, beide gut. Erst jetzt rückt der Tank ins Bild (Sprung kostet Energie). Zweite, kleine Lichtung.
5. **Heimkehr als Höhepunkt (5–7 min):** Tank bewusst leer (Tank im ersten Lauf knapp). Zeitsprung zurück, „Present Day“, der Berg öffnet sich, Plattform senkt sich, die Tiere ziehen ein. Nebenbei sichtbar, was kommt: gesperrte Türen, dunkle Biome am Holo-Globus, Umriss des Elefantenvogels.
6. **Eine Sache in der Zuflucht (7–8 min):** Ein Forscher des Startteams studiert ein Tier → Wissen → erste Erfindung von Quinn (z. B. größerer Tank): „Beim nächsten Mal kommst du weiter.“ Der Felsvorsprung leuchtet. Tutorial vorbei, wenn der Spieler den zweiten Lauf selbst startet.
7. **Danach Lauf für Lauf:** Lauf 2 die erste Hinweis-Karte (Spur); Begleiterwahl, Biom-Wahl (nach Wissen), Partner-Zufluchten nach und nach; nach drei Hinweisen der Endling als erster großer Meilenstein.

**Durchgehend:** keine Texttafeln, Funk nur als Bildblasen (bis auf den einen Satz in 2). „Neues Spiel“ startet das Tutorial immer, wer schon gespielt hat, kann es überspringen.

### 8c.1 Startteam und erster Brief (entschieden 9. Dezember 2026, Andre)
Problem: Neue Spieler behalten ihre Tiere (die ersten sind alle neu). Kämen Forscher nur übers Abgeben (3b.10), startet der Kreislauf nicht: keine Forscher in der Zuflucht, kein Wissen, keine Atmosphäre.
- **Startteam: 2 Forscher** aus Noahs altem Team leben schon beim ersten Ankommen in der Zuflucht (zusammen mit Hilde). Nicht erzählt, sie sind einfach da und arbeiten.
- Sie studieren die **behaltenen** Tiere und machen Wissen, ganz ohne Abgeben. Schwach (1–2 Punkte), damit Bewerber ein Ziel bleiben.
- **Nur Zuflucht, keine Crew:** Das Startteam fährt nie mit. Auf der Arche sitzen nur selbst eingestellte Forscher (aus Briefen).
- **Abgeben erst einführen, wenn es nichts kostet:** Nach Lauf 2–3 (doppelte normale Tiere) markiert die Rückkehr-Tafel einmalig „Doppelte abgeben“.
- **Die erste Abgabe bringt sofort den ersten Brief**, egal wie viel Ansehen. Dazu die Zeitungsseite „Lebender Dodo in Mauritius!“ (die Weltsensation aus 3b.10), dann hängt der Brief an der Pinnwand. Ab dem zweiten Brief gelten die normalen, steigenden Schwellen.
- Die Pinnwand zeigt von Anfang an den nächsten Brief als leere Karten, beim ersten „0 / 1“.
- „Nur Abgeben bringt Ansehen“ bleibt unverändert.
- **Im Spiel (9. Dezember 2026:** Startteam Dr. Brandt (Vögel, 1 Punkt) und Dr. Lindqvist (Reptilien, 2 Punkte), `home` in `src/collection.js`. Sie studieren je Rückkehr höchstens 2 × Punkte Tiere (andere 6) und finden Notizen wie alle; auf den Tafeln „Bleibt in der Zuflucht“, in der Platzwahl der Arche fehlen sie. Alte Spielstände bekommen das Startteam dazu. Erster Brief: Schwelle 1 (danach 12 / 18 / …; wer schon Briefe hatte, behält seine Schwellen). Zeitungsseite `src/ui/news.js` vor der Pinnwand. „Doppelte abgeben“: ab der 2. Rückkehr, solange noch kein Brief kam, einmalig; doppelte normale Tiere tragen „Doppelt“, ihr Abgeben-Knopf pulsiert (`dupHint`).

---

## 8d. Inszenierung und Ereignisse (entschieden 10. Dezember 2026, Andre)

Ziel: Die Zuflucht muss sofort als riesiges, verstecktes Tal wirken, in dem die Tiere frei und glücklich leben, nicht als Forschungsstation, die Tiere entführt und untersucht.

### 8d.1 Das Tal zeigen
- **Kein Tal-Bild ganz am Anfang:** Am Anfang hat man noch kein Tier gerettet, ein volles Tal würde nicht passen.
- **Großer Moment nach dem ersten Lauf (B):** Die ersten Geretteten fahren hoch, das Bild öffnet sich weit, das Tal ist zu sehen und die eigenen Tiere laufen ins Gras hinaus.
- **Freigabe nach jeder Rückkehr:** Die bisherige Ankunftsszene (behaltene Tiere werden zur Tür nach innen geführt) wird umgebaut: Die Tiere rennen fröhlich ins Tal. Nach jeder Heimkehr gibt es ein kurzes Bild (etwa 2 s, überspringbar), in dem ein neues Tier ins weite Tal läuft.
  - **Gebaut (11. Dezember 2026):** Nach der Tafel fahren die abgegebenen Tiere hoch, die behaltenen springen gut eine Sekunde vor Freude (Herzen) und rennen hüpfend zur Tür; es holt sie kein Forscher mehr ab (Andre). Dann blendet das Tal-Bild ein (`src/scenes/ValleyScene.js`, etwa 5 s, Antippen oder Taste überspringt): die Neuen (höchstens 3) laufen mit Herzen aus dem Tor ins Gras, Eiszeit-Arten aus dem Tor im Schnee. Dort leben die geretteten Tiere der Sammlung (je Art höchstens 3, zusammen höchstens 20) auf festen Plätzen ihrer Zone: Tropen (Lemur, Papagei, Flughund, Skink), Wiese, Bach (Flusspferd), Schnee. Pinnwand und Ansagen kommen danach.
  - **Bild (Andre, 11. Dezember 2026):** Entwurf D aus `stil-tests/tal-panorama.cjs` (Schrägsicht von oben wie im Spiel): Tropen links, Wiese mit Bach vom Wasserfall in der Mitte, Schnee hinten rechts hinter einer hohen Glas-Knickwand wie im Schneegehege. Ist die Eiszeit noch nicht frei, ist die Glaswand bereift und niemand dahinter. Alle Tiere im selben Maßstab wie im Spiel, der Neuankömmling ist nicht größer (Andre). Vor den Plätzen der Tiere stehen keine Bäume. Bilder `art/valley.svg`, `valley-glass.svg`, `valley-frost.svg` aus `tools/build-art.cjs`. Testen: `?valley` (Heimkehr mit 3 neuen Tieren), `?valley=ice` (Eiszeit frei, ein Mammut kommt neu).
- **Hauptmenü mit lebendem Tal (C):** Hinter dem Hauptmenü ist das Tal als Panorama zu sehen, darin laufen genau die Tiere herum, die man schon gerettet hat. Die Zuflucht wächst sichtbar mit.
- **Gehege umdeuten:** Die Gehege vorn sind eine „Eingewöhnung“ für Neuankömmlinge (mit offenem Tor zum Tal im Hintergrund) und keine Käfige.
- **Wörter:** In den Spieltexten kein „untersuchen“, „Proben“ oder „Station“, sondern „beobachten“, „Zuflucht“ und „Pfleger“.

### 8d.2 Neue Mechaniken über Forscher-Ereignisse
- Neue Mechaniken werden als Ereignis bei der Heimkehr eingeführt (Muster wie beim Schlüpfen des ersten Eis): Ein Forscher holt Ivy ab und führt sie zum neuen Ort.
- **Hologramm statt Erklärtext:** Der Forscher drückt auf einen Projektor, eine Holo-Ivy (Ivys vorhandene Bewegungen, bläulich, Streifen, leichtes Flackern) führt die Mechanik vor. Keine neuen Bewegungen für den Forscher nötig. Höchstens ein Tastensymbol (z. B. E) blinkt.
- **Sofort selbst ausprobieren:** Gleich danach macht man es selbst, der erste Versuch gelingt sicher, das Ergebnis ist sofort zu sehen (beim Fischen: der Fisch schwimmt ins Aquarium).
- **Höchstens ein Ereignis pro Heimkehr**, mit Esc / Antippen überspringbar.
- **Folge für Gebautes:** Die Angel gibt es nicht mehr von Anfang an, sondern erst mit dem Aquarium-Ereignis.

### 8d.3 Reihenfolge der Ereignisse (Vorschlag)
| Wann | Ereignis |
|---|---|
| nach Lauf 1 | Ankunft, die ersten Tiere laufen ins Tal (8d.1) |
| nach Lauf 2 | Aquarium öffnet, Fischen (Holo-Vorführung am Ufer) |
| erste Abgabe | Pinnwand, erster Brief, Crew wählen |
| erstes Wissen | Werkstatt, erste Erfindung |
| erstes Ei | Schlüpfen (gebaut) |
| Eiszeit frei | Schneegehege wird geöffnet |

### 8d.4 Die Bedrohung als Setting (entschieden 10. Dezember 2026, Andre)
Anlass: „Warum nehmen wir die Tiere mit? Die sehen doch glücklich aus.“ Die Bedrohung ist nur Setting, keine Spielmechanik, kein Zeitdruck.
- **Holo-Film auf dem großen Bildschirm hinter Prof. Noah (Brücke der Arche):** Läuft dort in Dauerschleife (6–8 s, ohne Text; **kein Holo-Stil**, ein normaler Film in den Farben des Spiels auf dem großen Bildschirm, Andre 11. Dezember 2026; Entwurf Inseln: `stil-tests/film-inseln.cjs` → `film-inseln.html`, Schlüsselbilder `film-inseln.png`; **gebaut 11. Dezember 2026**: läuft in der Haupthalle der Zuflucht auf einem Riesen-Bildschirm hinter Prof. Noah statt der runden Bildschirmwand, Podest schmaler, damit Ivy näher herantreten kann; Kamera schaut beim Näherkommen etwas nach oben; Ablauf Schiff → Ratten über das Tau → Ratten fallen über das Nest her, Dodos rennen weg → leeres Nest mit Feder; danach Hoffnungs-Ende mit je einer kurzen Einstellung pro geretteter Inselart (max. 4) im Tal; `src/film.js`, Teile aus `film-inseln.cjs` per build-art; kommt Ivy nah heran, sagt Noah einmal je Besuch der Halle in einer Sprechblase über dem Kopf (kein Funkspruch): „Ivy, wir können diese Tiere retten! Ist das nicht fantastisch?“), immer der Film des gerade gewählten Bioms. Man muss ihn nicht auslösen, man sieht ihn beim Vorbeilaufen. Der Holo-Globus zeigt keinen eigenen Film (nur ein Ort). Nie wird ein Tier beim Sterben gezeigt, leere Plätze erzählen genug. Im Tierbuch später erneut ansehbar.
  - **Ende wächst mit dem Fortschritt:** Anfangs endet der Film mit dem leeren Platz (z. B. leeres Nest). Ist die erste Art des Bioms gerettet, schließt die Schleife mit einem kurzen Bild dieser Art im Tal, mit jeder geretteten Art kommt ein hoffnungsvolles Bild dazu. So zeigt der Bildschirm Bedrohung und eigenen Erfolg zugleich, damit die Dauerschleife nicht nur traurig ist.
  - **Noahs Kommentar:** Beim ersten Vorbeilaufen je Biom eine kurze Blase (kein Gespräch, Noah bleibt nicht ansprechbar), englisch wie seine Funksprüche, z. B. „Terrible… We have to save them!“. Nach der ersten geretteten Art des Bioms einmal etwas Fröhliches.
  - **Inseln:** Ein Segelschiff legt an, Ratten huschen über das Tau an Land, danach ein leeres Nest. Die Titelkarte „Mauritius 1681“ passt dazu (um diese Zeit wurde der Dodo zum letzten Mal gesehen).
  - **Eiszeit:** Der Schnee weicht zurück, die Steppe taut, die Mammut-Herde wird kleiner. Kein Wort „Erderwärmung“ (das Ende der Eiszeit war natürlich).
- **Bezug auf den Lichtungen (Andre):**
  - **Inseln:** Auf jeder Inselkarte huschen 2–3 Ratten herum. Nur Kulisse, nicht spielrelevant: nicht fangbar, reagieren nicht auf den Rekorder, huschen vor Ivy weg ins Gebüsch, tun den Tieren nichts.
  - **Eiszeit:** Die schneefreien Flächen gibt es schon. Sie sollen genau so aussehen wie die Flächen im Film, wenn der Schnee zurückgeht (gleicher Boden, gleiche Kante), dann erkennt man sie wieder.

### 8d.5 Holo-Hilfe beim Fangen (entschieden 10. Dezember 2026, Andre)
- Dieselben kleinen Holo-Filme (Holo-Ivy aus 8d.2 plus Tierbewegungen, 4–6 s, ohne Text) zeigen je Art, wie der Fang klappt.
- **Im Tierbuch:** jede Art mit ihrem Holo-Film.
- **Auf der Lichtung nur bei Bedarf:** Nach zwei Fehlversuchen bei einer Art (z. B. Tier vertrieben, verfehlt) projiziert der Robo-Papagei mit seinem Drehknopf-Auge den Film einmal neben Ivy. Das Spiel läuft weiter, kein neuer Knopf, höchstens einmal je Art und Lauf. Wer es gleich schafft, sieht die Hilfe nie.
- Filme vorab als Bildfolgen erzeugen (wie die gebackenen Zwischenszenen, `src/bake.js`).
- **Reihenfolge (Andre):** zuerst die Inselarten, die man in den ersten Läufen trifft, weil die Hilfe vor allem für neue Spieler ist. Die schweren späten Arten (Nashorn, Mammut, Elefantenvogel) kommen danach.
- **Erweiterung: Arm-Scan bei neuen Arten (Andre, 19. Dezember 2026), wie die Lexikon-Einblendungen in Tier-Anime:**
  - **Wann:** beim Ankommen auf einer Lichtung, auf der eine Art lebt, die man noch nie getroffen hat. Nur **einmal je Art für immer**, nicht in jedem Lauf. Mehrere neue Arten auf einer Lichtung kommen nacheinander. Es gibt keinen Scanstrahl aufs Tier, Ivy macht den Scan einfach bei der Ankunft.
  - **Ablauf (Andre, 20. Dezember 2026):** Ivy kommt wie immer von der Plattform, bleibt stehen und schaut auf ihren Unterarm (neue Pose C: Arm nach vorn wie beim Uhr-Ablesen, Blick auf die Hand). Über dem Handgelenk öffnet sich eine kleine Holotafel in Spielgröße. Dann wechselt das Bild in die Nahaufnahme der Holotafel (kurzer Zoom auf die Tafel, etwa 0,3 s, oder harter Schnitt; beim Bauen ausprobieren). Am Ende zurück: die kleine Tafel schließt sich, Ivy senkt den Arm, man spielt weiter. Gesteuert werden kann erst danach.
  - **Bild:** Nahaufnahme von Ivys Unterarm mit einem Armgerät, darüber schwebt ein Holo-Bildschirm (bläulich, Streifen, leichtes Flackern wie die Holo-Ivy aus 8d.2). Die Lichtung ist dahinter abgedunkelt zu sehen. Das Spiel pausiert, kein Tier läuft weg.
  - **Aufbau des Bildschirms (Andre, 19. Dezember 2026):** Ein fester Kopf zeigt die ganze Zeit **das Tier** (Bild, Name; **keine Seltenheit**, Andre 20. Dezember 2026: der Scan erklärt die Art, nicht dieses eine Tier, eine Farbe wäre irreführend) und **einen kurzen Fakt** (eine Zeile, höchstens etwa 50 Zeichen, z. B. „Dodos konnten nicht fliegen, hatten aber keine Feinde.“). Der Fakt steht auch auf der Tierbuch-Karte.
  - **Zweite Zeile „Ausgestorben:“ (Andre, 20. Dezember 2026; Kinder fragen, warum die Tiere ausgestorben sind):** unter dem Fakt eine Zeile, warum die Art ausgestorben ist, kindgerecht und höchstens etwa 50 Zeichen, z. B. Riesenkänguru „Es wurde trockener, und Menschen jagten es.“, Dodo „Seefahrer brachten Ratten mit, die fraßen die Eier.“ Ehrlich, wo die Forschung unsicher ist („Vermutlich …“). Nie grausam, passend zu den Bedrohungs-Filmen in 8d.4. Steht auch auf der Tierbuch-Karte. Je Art also zwei Texte: Fakt und Grund.
  - **Darunter der Film, nur Erklärung,** drei Schritte, die von selbst weiterlaufen: (1) **wie es sich verhält** (z. B. Dodo: Futterblase, läuft zum Futter), (2) **was im Weg ist** (die Hürde dieser Art), (3) **so fängt man es** (Holo-Ivy führt es vor, die passende Taste blinkt). Ein Schritt darf zwei kurze Teile haben (Krokodil: Fisch → frisst → zweiter Fisch → sonnt sich, E). Der Film läuft als Schleife, bis man tippt.
  - **Satz im Film (Andre, 20. Dezember 2026):** Jeder der drei Schritte hat oben im Filmbereich einen kurzen Satz, der Buchstabe für Buchstabe erscheint (wie die Funksprüche), weiß, links oben. Die Figuren spielen dabei schon. Kurz und direkt, z. B. Känguru: „Steht im Schatten und frisst Laub.“ / „Ans Wasserloch geht es nie.“ / „Grab ein Loch und geh weg. Dann trinkt es.“ Der nächste Schritt kommt erst, wenn der Satz fertig ist und kurz stand. Je Art also drei Sätze, dazu Fakt und Grund.
  - **Wie viel Wechselwirkung:** Der Film zeigt nur die Hürde dieses Tiers und ihre Lösung (Känguru: geht nie ans Wasserloch, Ivy gräbt abseits ein Loch und geht weg, es hüpft hin und trinkt). Zusätzliche Wechselwirkungen (Dingos klauen Köder, Krokodil erschreckt in der Schlange, Gedränge am Wasser) entdeckt man beim Spielen.
  - **Zwei neue Arten auf einer Lichtung:** in derselben Szene nacheinander, oben zwei Reiter mit den Tierbildchen, eine beliebige Taste oder Antippen springt zur nächsten Art, bei der letzten schließt sie. **Zuerst die Art, von der die andere abhängt** (erst Krokodil, dann Känguru).
  - **Schließen (Andre, 20. Dezember 2026):** Nach dem Kopf laufen die drei Filme in **Dauerschleife** (der Kopf bleibt stehen). **Eine beliebige Taste** oder Antippen schließt die Szene, nicht nur Esc; der Bildschirm zieht sich ins Gerät zurück. Hinweis unten rechts: „Weiter mit beliebiger Taste“.
  - **Später wieder ansehen:** im Tierbuch (dieselben Filme). Die Papagei-Hilfe nach zwei Fehlversuchen bleibt als Erinnerung. Abschalten in den Einstellungen nur, falls nötig (da jede Art nur einmal kommt).
  - **Nur Querformat:** Das Spiel läuft nur quer, die Nahaufnahme ist nur dafür gebaut.
  - **Entwurf:** `stil-tests/arm-scan.cjs` → `arm-scan.png` (noch der alte Aufbau: Tier als erster Schritt, ohne Fakt). Zweiter Entwurf am Riesenkänguru (20. Dezember 2026): `stil-tests/arm-scan-kaenguru.cjs` → `arm-scan-pose.png` (Pose A–D: Ivy schaut auf den Unterarm, kleine Tafel öffnet sich neben der Hand) und `arm-scan-kaenguru.png` (neuer Aufbau mit Kopf und Film). **Pose gewählt: C** (Andre, 20. Dezember 2026): Arm nach vorn wie beim Uhr-Ablesen, kleine Tafel rechts neben der Hand.
  - **Nahaufnahme Känguru animiert (20. Dezember 2026, Vorschau):** `stil-tests/arm-scan-animation.cjs` → `arm-scan-animation.html` (Leertaste Pause, Pfeil rechts = nächster Schritt, Regler). Nur die Nahaufnahme, etwa 21 s. **Nacheinander, nicht gleichzeitig (Andre, 20. Dezember 2026):** erst der Kopf (Name erscheint, dann tippen Fakt und „Ausgestorben“ Buchstabe für Buchstabe, Filmbereich leer), danach beginnen die Filme. **Satz und Figuren überlagern sich nie:** oben im Filmbereich ein Streifen nur für den Satz, Figuren und Taste E darunter; dafür ist der Arm weiter unten im Bild und der Bildschirm höher. Bildschirm wächst aus dem Gerät 0,4 s, Kopf etwa 6 s, Film 1 3,5 s, Film 2 3 s, Film 3 10 s (Ivy kommt, gräbt, geht weg; Känguru hüpft in 3 Sätzen heran und trinkt; Ivy kommt zurück, bleibt etwas entfernt stehen und nimmt den Ruf auf, Ruf-Wellen vom Känguru zu ihr, E pulsiert über ihr; Satz „… Dann trinkt es. Nimm seinen Ruf auf.“; Andre: nur E reicht nicht, man muss das Aufnehmen sehen), Bildschirm zieht sich zurück. Satz mit 26 Buchstaben je Sekunde. Figuren 12 Bilder je Sekunde, Tippen flüssig.
  - **Ivy schaut auf den Arm: im Spiel, keine eigene Szene (Andre, 20. Dezember 2026):** Die echte Ivy auf der echten Lichtung bleibt nach der Ankunft stehen, nimmt Pose C ein, die kleine Tafel öffnet sich, dann Zoom in die Nahaufnahme. Danach zurück zur echten Ivy, Tafel zu, Arm runter. Gehört in den Spielcode (ClearingScene).
  - **Im Spiel gebaut, Känguru (20. Dezember 2026, nicht committet):** `src/armScan.js`. Sobald Ivy von der Plattform herunter ist (kein Funk, keine Aufnahme), hebt sie den Arm (neuer Bogen `girl*-scan`, 12 Bilder, Pose C mit Armgerät, `scan()` in stil-tests/girl.cjs), über dem Handgelenk geht die kleine Tafel auf (Phaser-Grafik), die Kamera zoomt 2,6-fach darauf, dann liegt die Nahaufnahme als Bild über dem Spiel (DOM, abgedunkelt). **Hinter dem Holo-Bildschirm** liegt nicht das Spielbild, sondern die gezeichnete Seitenansicht der Art (Outback mit Eukalyptus, Wasserloch und Känguru, abgedunkelt; füllt den ganzen Bildschirm, Bildschirm und Arm immer ganz zu sehen). Ivy selbst ist dahinter nie zu sehen (Andre: es ist ihr eigener Blick). **Zeitpunkt (Andre, 20. Dezember 2026):** erst wenn Ivy von der Plattform heruntergeht. Steht ein Scan an, geht sie nach dem Öffnen der Rampe von selbst ein paar Schritte durchs Tor von der Plattform (`setTarget` beim Wechsel zu 'play'), der Scan kommt also ohne Eingabe. Bis dahin und während des Scans wartet jeder Funk (`holdRadio` in src/ui/radio.js), danach kommt zuerst die Begrüßung, dann was gewartet hat (z. B. Krokodil). Der Funkspruch beim ersten Känguru (`rooIntro`) entfällt nach dem Scan. Die Tiere warten so lange. Bild-Daten `public/art/scan-kangaroo.json` aus `tools/build-scan.cjs` (läuft mit build-art), Texte Deutsch/Englisch in src/text.js (`scanFact_*`, `scanWhy_*`, `scanSteps_*`); der Zeitplan des Kopfs richtet sich nach der Länge der Texte. Einmal je Art für immer (`scan-kangaroo` in src/told.js), `?scan` zeigt ihn trotzdem. Testkarte `?map=outback` dafür auf Känguru + Krokodil umgestellt (vorher Hornschildkröte + Krokodil). Nebenbei: Ivys Ärmel mit Griff (Angeln) in Australien jetzt im hellen Hemd statt türkis.
  - **Landkrokodil, zwei Arten nacheinander (20. Dezember 2026, nicht committet):** `stil-tests/arm-scan-animation.cjs` hat jetzt je Art einen Eintrag in `SPECS` (Vorschau `node arm-scan-animation.cjs quinkana` → `arm-scan-animation-quinkana.html`), `tools/build-scan.cjs` baut `scan-<art>.json` für alle. Krokodil: Fakt „Lief auf langen Beinen und jagte an Land.“, Ausgestorben „Seine großen Beutetiere verschwanden.“ Filme: lauert im Wasserloch (dunkles Wasser, damit Augen und Rücken zu sehen sind) / im Wasser kommst du nicht heran (Kreuz) / Fisch hinlegen und weggehen, es kommt heraus und frisst, nach 2 Fischen sonnt es sich, Ivy nimmt den Ruf auf (E). Satz mit zwei Zeilen (`\n`). Leben beide Arten auf der Lichtung, kommen beide Scans in einer Szene: zuerst Krokodil, beliebige Taste → Blitz, Bildschirm des Kängurus wächst aus dem Gerät, nächste Taste schließt. Die Reiter mit den Tierbildchen oben sind noch nicht gebaut. Die Funk-Vorstellung des Krokodils (`crocIntro`) entfällt nach dem Scan wie beim Känguru (Andre). Ivy geht ihre Schritte von der Plattform erst zu Ende, dann kommt der Scan. Checkliste neues Tier hat zwei Punkte zum Arm-Scan.
  - **Alle Arten in Etappen (Andre, 20. Dezember 2026):** ① Australien (Riesenwaran, Hornschildkröte), ② Inseln (Dodo, Riesenschildkröte, Skink, Ralle, Papagei, Flughund, Lemur, Flusspferd), ③ Eiszeit (Mammut, Nashorn, Riesenalk, Riesenhirsch, Säbelzahnkatze, Labradorente, Pfeifhase, Teratorn, Höhlenbär; Ivy in Winterkleidung, auch der Ärmel in der Nahaufnahme). Reihenfolge in `SPECIES` (src/armScan.js): Krokodil, Waran, Hornschildkröte, Känguru.
  - **Etappe ① gebaut (20. Dezember 2026, nicht committet):** Riesenwaran: „Länger als ein Auto, der größte Waran aller Zeiten.“ / „Seine großen Beutetiere verschwanden.“; Filme: lauert im Busch / direkt hin → zischt (Kreuz) / Ivy legt Futter von den Dingos zu ihm, zwei Dingos fressen sich heran, er bricht hervor und jagt sie, liegt erschöpft hechelnd da, Ivy nimmt den Ruf auf. Hornschildkröte: „Hatte Hörner und einen Schwanz mit Stacheln.“ / „Menschen kamen auf ihre Inseln und jagten sie.“; Filme: pendelt zwischen Wasser und Busch / läuft sie auf dich zu, sieht sie dich (scharrt, Kreuz) / still stehen, solange sie schaut; dreht sie sich weg, hinterher und den Ruf aufnehmen. Ihre Funk-Vorstellungen (`monIntro`, `hornIntro`) entfallen nach dem Scan. Laufen werden nach Weg berechnet (`gait`, Füße rutschen nicht).
  - **Etappe ② Inseln gebaut (20. Dezember 2026, nicht committet):** Dodo, Riesenschildkröte, Riesenskink, Rotralle, Riesenlemur, Zwergflusspferd, Breitschnabelpapagei, Kleiner Flughund in `SPECS`. Ivy in ihrer normalen Kleidung (`look: 'island'`), in der Nahaufnahme der türkise Ärmel; Kulisse Strand mit Palmen (`islandBg`). Filme kurz: Dodo ohne Hürde (neugierig / keine Angst / hingehen und aufnehmen), Schildkröte (grast / zu nah → Kopf ein / Futter hinlegen, zurücktreten, sie frisst), Skink (bei Sonne auf dem Felsen / zu schnell → ins Loch / warten, bis er döst), Ralle (von Grasfleck zu Grasfleck / nah → rennt weiter / jagen, bis sie außer Puste ist), Lemur (oben am Stamm / da oben nicht / Krach übers Laub holt ihn herunter, dann leise anschleichen), Flusspferd (Runde Wasser–Weide / Bewegung → ins Wasser / still auf seinem Weg stehen, es schnuppert), Papagei (Schwarm oben / hinauf nicht / fremden Ruf vorspielen, einer kommt und plappert nach), Flughund (kopfüber in der Palme / eine Frucht für zwei → Streit / jedem eine eigene Frucht). Ausgestorben-Zeilen höchstens etwa 43 Zeichen (sonst über den Rand), Sätze im Film bis drei Zeilen. Reihenfolge: Dodo, Flusspferd, Ralle, Schildkröte, Skink, Flughund, Lemur, Papagei (Dodos fressen Futter, Flusspferd scheucht die Ralle, Papagei braucht fremde Rufe). Funk-Vorstellungen entfallen bei Flusspferd, Lemur, Flughund und Ralle (`railFled`); beim Papagei bleibt sie (hängt davon ab, ob Ivy schon einen fremden Ruf hat). **Nicht auf der Übungsinsel** (Andre: die wird später ganz von Hand gemacht). Höchstens 2 Arten je Lichtung, also höchstens 2 Scans nacheinander (Andre; die Inselkarten in src/maps.js haben zum Testen noch alle Arten).
  - **Etappe ③ Eiszeit gebaut (20. Dezember 2026, nicht committet):** Mammut, Wollnashorn, Riesenhirsch, Säbelzahnkatze, Riesenalk, Labradorente, Riesenpfeifhase, Teratorn in `SPECS` (ohne Höhlenbär: Endling mit eigener Ankunft). Ivy im Wintermantel B2 (`look: 'winter'`), in der Nahaufnahme langer orangefarbener Mantelärmel mit Fellsaum und türkisem Fäustling (`arm(…, W)`); Kulisse Schneesteppe mit Bergen und Tannen (`iceBg`). Filme: Mammut (Herde / zu nah → Kreis, Stoßzähne nach außen / Grasspur weg von der Herde, eins folgt und frisst weit weg), Nashorn (Futter egal / nah → scharrt und stürmt / vor einen Schneehaufen stellen, es rennt vorbei hinein und steckt fest), Hirsch (röhrt ab und zu / Bewegung, wenn er still ist → trabt weg / nur gehen, während er röhrt), Säbelzahnkatze (döst auf dem Felsen / nah → faucht / warten, bis sie lauert, von hinten anschleichen), Riesenalk (an Land scheu / nah → hüpft ins Wasser / angeln, er bettelt mit Fischblase, Fisch zuwerfen, er watschelt heraus und schluckt), Ente (taucht unter dem Eis zum nächsten Loch / hin → taucht woanders auf / Scholle aufs Loch schieben, am letzten offenen warten), Pfeifhase (trägt Gras in den Bau / zu nah → pfeift / Gras neben den Bau, zurückgehen, zweimal, dann sitzt er auf dem Heu), Teratorn (kreist hoch oben / nicht erreichbar / Futter hinlegen, weggehen, er landet, von hinten aufnehmen). Alle acht Funk-Vorstellungen entfallen nach dem Scan (`told` = Artname). Mammut-Daten 6 MB (drei Tiere je Bild), die anderen 1,5–2,4 MB.
- **Warte-Blasen: warum ein Tier nicht kommt (Andre, 19. Dezember 2026, noch nicht gebaut):** Der Film erklärt die Regel einmal, das Spiel zeigt im Moment die aktuelle Ursache. Will ein Tier irgendwohin (trinken, fressen, zum Köder), wartet aber, weil etwas im Weg ist, erscheint über ihm eine kleine Blase mit dem Grund: **Ivys Gesicht** = du bist zu nah; **Tierbildchen** = dieses Tier ist im Weg (schon am Loch, Krokodil im Wasser, Raubtier in der Nähe). So versteht man es auch ohne Film. Für alle Arten mit Bedingungen, zuerst Känguru (wartet unterwegs bis 10 s, `src/kangaroo.js`), dann die übrigen Arten am Wasserloch.

### 8d.6 Die Dodos als Gremlins (Idee Andre, 31. Dezember 2026; noch nicht gebaut)
**Idee (Andre):** Gerettete Tiere, hauptsächlich Dodos, laufen in der Zuflucht teilweise frei herum, als Kulisse. Sie benehmen sich wie Gremlins und treiben im Hintergrund Schabernack. **Niemand kommentiert das je**: kein Funk, kein Gespräch, kein Schild, kein Aktionsknopf. Von Anfang an dabei, ab der ersten Heimkehr. Passt zum Prolog: Noah wollte „erstmal bei den Dodos anfangen“ (8c.0), weil sie die Harmlosen sind.

**Die Haupthalle ist der Mittelpunkt (entschieden, Andre):** Hier spielen die meisten Gespräche und Ereignisse zwischen den Läufen. Nach jedem Lauf muss man einmal hinein, wie in Hades. Vom Arche-Anleger führt nur ein Weg weiter, und zwar in die Halle.
- **Aufteilung und Türen der Zuflucht werden später ohnehin noch einmal überarbeitet (Andre).** Bis dahin nichts umbauen. Dann beachten:
  - Vom Anleger führt heute auch eine Tür direkt ins Tal. Vorschlag: nur noch Tiertor für die Neuankömmlinge (8d.1).
  - Am Landekreis kann man heute sofort wieder losfliegen. Vorschlag: Abflug erst, wenn man in der Halle war; solange entlädt die Crew die Arche.
  - Der Eingang vom Anleger und die Tür Richtung Tal liegen in der Halle fast nebeneinander, man huscht nur durch. Vorschlag: weiter auseinander.
  - Der Stromkasten muss vom Eingang aus gut zu sehen sein.
  - Das Küken-Ereignis (7.0) führt heute vom Anleger direkt ins Tal, der Weg ginge dann durch die Halle.

**Reihenfolge (Andre, 31. Dezember 2026):** Der große Streich ist beim ersten Besuch vielleicht noch zu viel, man muss die Zuflucht erst kennenlernen. Deshalb beim ersten Mal eher der Aktenschrank. Vorschlag für den Stromkasten: frühestens ab der 4. Heimkehr und nur, wenn sonst kein Ereignis ansteht (8d.3). Dann kennt man die Halle hell und merkt, was fehlt.

**Streich 1: der Aktenschrank (Andre), erster Besuch in der Halle.** Der Schrank steht neben dem großen Bildschirm, damit man ihn **im Hintergrund sieht, während man mit Noah spricht**. Ein Dodo sitzt oben auf dem Schrank und wirft nach und nach die Akten hinaus. **Nur ein recht kleines Chaos** (Andre; ein erster Entwurf mit riesigem Papierhaufen war zu doll). Standbild: `stil-tests/aktenschrank.cjs` → `aktenschrank-halle.png`, `aktenschrank-dodo.png`.
- Vorschläge: Mappe aus der Schublade ziehen, kurz anschauen, fallen lassen, Pause von einigen Sekunden, nächste. Höchstens etwa 8 Blätter am Boden.
- Noah dreht sich nie um. Läuft als Schleife im Hintergrund, ohne Pointe, die man verpassen kann.
- Beim nächsten Besuch ist aufgeräumt.

**Streich 2: der Stromkasten (Andre), erst später.** Standbild: `stil-tests/notlicht.cjs` → `notlicht-halle.png`, `notlicht-dodo.png` (Kasten an der linken Wand ist nur für das Bild gewählt).
1. Ein Dodo hackt im Stromverteilerkasten herum.
2. Alles wird dunkel, die rötliche Notbeleuchtung geht an. Der Dodo fühlt sich ertappt und bleibt mit aufgerissenen Augen erstarrt stehen. **Auch der große Monitor geht aus, und aus dem Kasten fliegen leicht Funken (Andre).** (Vorschlag: erst, wenn Ivy ein paar Schritte in der Halle ist; er starrt sie an.)
3. Ein Techniker kommt schnell und repariert den Kasten.
4. Ist er weg, hackt der Dodo wieder im Kasten. (Vorschlag: Er schaut dem Techniker nach, dann zu Ivy, dann langsam weiter. Noch passiert nichts.)
5. **Pointe:** Beim Verlassen des Raums sieht man ganz kurz, wie die Notbeleuchtung wieder angeht. Nur in diesem Raum, nur für einen Moment (Vorschlag: etwa 1 s, dann blendet das Bild ab).

**Regeln (Vorschlag):**
- Man kann die ganze Zeit laufen und alles benutzen. Wer vorher geht, verpasst die Pointe, der Streich kommt dann später noch einmal.
- Notlicht ruhig: kein Blinken, keine Sirene.
- Höchstens ein großer Streich je Heimkehr, nicht jedes Mal, nie zweimal gleich.
- Kleine Streiche dürfen hinter Gesprächen laufen. Große (Stromausfall) nie gleichzeitig mit einem Gespräch oder Ereignis.
- Spuren bleiben: beim nächsten Besuch Klebeband am Kasten, dann ein Schloss, irgendwann sitzt ein Dodo daneben und hat den Schlüssel im Schnabel.
- Nur Dodos, andere Arten höchstens als seltener Gast.
- Neugierig statt böse: Nichts, was dem Spieler gehört, geht kaputt.

## 8e. Gespräche in der Zuflucht und an Bord (Idee 28. Dezember 2026, Andre; für später, nicht gebaut)

**Idee (Andre):** Kurze Gespräche zwischen den Läufen geben den Figuren mehr Profil, Vorbild Hades. **Keine Beziehungswerte**, keine Geschenke. Auf den Lichtungen bleibt der Funk auf dem Mindesten. Gesprochen wird **von Angesicht zu Angesicht** in der Zuflucht und an Deck, nicht über Funk. Die Figuren haben regelmäßig Neues zu sagen: fortlaufende Gespräche, dazu Reaktionen auf große Ereignisse. Lockert die Regel „keine Story-Dialoge“ (7. Dezember 2026) und macht Prof. Noah ansprechbar.

### 8e.1 Beziehungen
**Namen (entschieden 29. Dezember 2026, Andre):** Q heißt jetzt **Quinn**, die Paläontologin mit vollem Namen **Dr. Vanessa Day** (kurz Vanessa).

Von Andre:
- **Prof. Noah → Ivy:** hält sehr große Stücke auf sie, treibt sie an, will, dass sie sich selbst übertrifft, und sorgt sich zugleich um sie.
- **Ivy → Prof. Noah:** ignoriert es gern, wenn er zur Vorsicht mahnt.
- **Ivy → Vanessa:** himmelt sie an, ihr großes Vorbild, hin und weg, mit ihr zu arbeiten.
- **Vanessa → Prof. Noah:** skeptisch. Sie macht lieber bodenständige Arbeit und hält Zeitreisen für gefährlich.

Vorschläge (offen):
- **Prof. Noah → Vanessa:** möchte sie unbedingt überzeugen und übertreibt dabei.
- **Vanessa → Ivy:** mag sie sehr, will aber kein Vorbild für Leichtsinn sein. Sie nimmt Ivys Fragen ernst.
- **Quinn → Prof. Noah:** repariert, was Noah erfindet. Trocken, genau, heimlich beeindruckt.
- **Quinn → Ivy:** jammert über jede Schramme an seinen Geräten und baut ihr trotzdem das nächste.
- **Quinn ↔ Vanessa:** verstehen sich sofort, beide gründlich. Noah fühlt sich überstimmt.
- **Hilde (Tierpflegerin):** kennt jedes Tier beim Namen, erdet alle anderen. Ihr sind Theorien egal, Hauptsache, die Tiere fressen.

**Prof. Noahs Antrieb (entschieden 28. Dezember 2026, Andre):** Er ist kauzig, neugierig und optimistisch, will die Welt verbessern und **liebt Tiere, das ist sein Hauptantrieb**. Keine traurige Vorgeschichte, kein Geheimnis.

**Warum geht Ivy allein auf die Lichtungen? (entschieden 28. Dezember 2026, Andre)**
- **Eine Gruppe verscheucht die Tiere, Ivy nicht.** Sie ist klein, leise und geduldig. Das passt zum Spiel: Schleichen, sanfter Fang, und schon die eigene Schlange macht Lärm (3b.13).
- **Das Team ist trotzdem dabei:** Die Forscher warten oben auf der Arche und kümmern sich um die Geretteten, Noah ist am Funk, die Plattform immer bereit.
- **Der erste Versuch:** Vor Ivy ging das ganze Team hinunter. Sechs Forscher, elf Koffer, null Tiere (Running Gag, siehe 8e.2b).
- **Vanessa** hält es für falsch, ein Kind allein zu schicken, und muss zugeben, dass es bei Ivy klappt. Sie selbst arbeitet mit Knochen: Die laufen nicht weg.
- **Verworfen:** „Die Zeitenergie reicht nur für eine Person“ (die Forscher fliegen ja mit) und „Ivy ist auserwählt“ (zu groß für die Geschichte).

### 8e.2 Handlungsbögen (Vorschlag)
Jeder Bogen hat 4–6 kurze Gespräche und ein Ende, am Fortschritt im Spiel aufgehängt:
- **Vanessa und die Zeitreise:** Skepsis → Streit mit Noah → sie setzt das erste Skelett zusammen → **sie steht vor dem lebenden Glyptodon**, dessen Knochen sie ausgegraben hat. Danach ist sie nicht bekehrt, aber sie versteht, warum Noah es tut.
- **Ivy und die Vorsicht:** Ivy überhört Noahs Mahnungen, bis er nach einem Endling einmal wirklich Angst um sie hatte. Er lernt, ihr zu vertrauen, sie lernt, Bescheid zu sagen.

### 8e.2b Running Gags (gewünscht 28. Dezember 2026, Andre)
**Der erste Versuch** (entschieden):
- **Prof. Noah war unten einfach nur schlecht:** viel zu laut und tollpatschig. Er selbst fand, es lief eigentlich ganz gut.
- **Das Team schiebt sich gegenseitig die Schuld zu.** Jeder erzählt die Geschichte anders, und immer war es ein anderer: der Koffer, das Niesen, der Falsche am Seil.
- Mit jeder Fassung kommt eine Kleinigkeit dazu, die nicht zu den anderen passt. Was wirklich geschah, wird nie ganz aufgelöst.

**Vanessa kommt nicht mit** (Andre, 29. Dezember 2026): Ivy und Prof. Noah versuchen immer mal wieder, sie zu einer Zeitreise zu überreden. Sie lehnt jedes Mal dankend ab.

**Weitere (Vorschläge):**
- **Noah will wieder mit hinunter:** Er hat jedes Mal einen neuen Plan, wie er diesmal ganz leise ist. Alle sagen gleichzeitig Nein.
- **Quinns Schadensliste:** Er führt Buch über jede Schramme an seinen Geräten. Die Liste wird immer länger, die meisten Einträge sind von Noah.
- **Vanessas Knochen laufen nicht weg:** ihr Standardsatz, bis einmal ein Tier mit einem Knochen davonläuft.

**Regeln:** Ein Gag kommt höchstens alle paar Läufe und nie zweimal gleich, jedes Mal mit einer neuen Wendung. Man versteht ihn auch, wenn man die früheren Gespräche übersprungen hat.

### 8e.2c Stichwortgeber (Idee 28. Dezember 2026, Andre)
Für Gespräche können **zusätzliche Teammitglieder** auftauchen. Sie haben kein eigenes Profil und sind nur dafür da, mit den Hauptfiguren zu reden.

Umsetzung (Vorschlag):
- **Kein Name, kein Porträt, nicht ansprechbar.** Ihre Gespräche laufen als Sprechblasen über den Köpfen, Ivy hört im Vorbeigehen zu (8e.4, Belauschen).
- **Sie stehen schon da, wenn man den Raum betritt**, und gehen danach wieder an eine Arbeit oder durch eine Tür. Niemand erscheint oder verschwindet vor Ivys Augen.
- **Aussehen aus dem Vorhandenen:** die Figuren der Deko-Leute (7.0) mit anderen Haaren und Farben. Wo schon Deko-Leute arbeiten (Werkstatt), übernehmen sie die Rolle.
- **Die Pointe gehört der Hauptfigur:** Der Stichwortgeber fragt, staunt oder widerspricht. Ausnahme ist der erste Versuch (8e.2b), da beschuldigen sie sich auch untereinander.
- Höchstens eine solche Szene je Heimkehr, 1–2 Stichwortgeber. Sie zählt zur Grenze von 2 Figuren je Heimkehr (8e.4).

### 8e.3 System (Vorschlag): Vorrat statt Dialogbaum
Kein verzweigter Baum und keine Antwortauswahl (ohne Beziehungswerte ändert sie nichts). Stattdessen eine Liste kurzer Gespräche. Jedes hat Figur, Ort, Bedingung (z. B. erstes Mammut, Endling gerettet, 5. Lauf), optional einen Vorgänger und einen Rang. Nach jedem Lauf wird je Figur das passende mit dem höchsten Rang gewählt:
1. **Großes Ereignis** (Endling, neues Biom, erstes episches Tier, erstes Baby, Skelett fertig). Verfällt, wenn es nicht mehr aktuell ist, damit niemand über Altes redet.
2. **Nächster Teil eines Handlungsbogens**, höchstens einer je Heimkehr.
3. **Kleines** (Tiere des letzten Laufs, Wetter, Alltag).

Jedes Gespräch kommt nur einmal (Merken wie in `src/told.js`). Ist der Vorrat leer, gibt es kein Zeichen über dem Kopf und kein Gespräch, keine wiederholten Floskeln.

### 8e.4 Regeln
- **Immer freiwillig:** Ansprechsymbol über dem Kopf, wenn es Neues gibt (siehe unten). Kein Gespräch hält auf, keines enthält etwas, das man zum Spielen wissen muss.
- **Kurz:** 3–6 Zeilen, je höchstens zwei kurze Sätze, weiter mit Antippen, jederzeit ganz überspringbar.
- **Menge:** höchstens 2 Figuren je Heimkehr, an Deck höchstens eine kurze Szene je Lauf (2–3 Zeilen, nur Prof. Noah, Vanessa bei ihren Expeditionen).
- **Nützliches geht vor:** Bei Quinn und Vanessa kommt das Neue einmal vor dem Menü, danach öffnet E sofort das Menü.
- **Belauschen:** Manche Gespräche führen zwei andere (Noah und Vanessa streiten am Holo-Globus). Ivy hört beim Vorbeigehen zu, als Sprechblasen über den Köpfen. Zeigt Beziehungen am besten und unterbricht nichts.
- **Kein Funkfenster:** eigenes Gesprächsfenster unten mit Porträts ohne Hand am Ohr und ohne Knistern. Neue Porträts für Ivy, Noah, Vanessa, Quinn (je 2–3 Mienen).

**Ansprechsymbol (gewünscht 28. Dezember 2026, Andre):** Zeigt, dass eine Figur etwas zu sagen hat. **Kein Ausrufezeichen**, denn es ist nicht wichtig. Vorschlag, Aussehen offen:
- **Kleine cremefarbene Sprechblase mit drei Punkten**, die ruhig nacheinander aufleuchten. Kein Hüpfen, kein Blinken, kein Pfeil am Bildschirmrand.
- **Abgrenzung:** Ausrufezeichen = etwas Neues zu tun (Kartentisch, neue Expedition bei Vanessa), Punkte-Blase = möchte plaudern. Trifft beides zu, sieht man nur das Ausrufezeichen, das Gespräch kommt dann trotzdem vor dem Menü.
- **Aus der Nähe** erscheint wie gewohnt E (Touch: Aktionsknopf). Nach dem Gespräch verschwindet die Blase bis zum nächsten neuen.
- **Nur bei Hauptfiguren**, nie bei Stichwortgebern (8e.2c).

**Beispiel (Vanessa, nach einem Endling):**
> **Vanessa:** Du warst allein da unten. Mit DEM Tier.
> **Ivy:** Prof. Noah war doch am Funk!
> **Vanessa:** Am Funk. Sehr beruhigend.
> **Ivy:** … Willst du die Feder sehen?
> **Vanessa:** … Zeig her.

### 8e.5 Umfang und Reihenfolge
- **Textmenge ist kein Engpass (Andre, 28. Dezember 2026):** Claude schreibt die Texte. Gleich zu Beginn ein großer Vorrat, etwa 100 Gespräche (Englisch und Deutsch) mit Prof. Noah, Vanessa, Quinn und Hilde und allen Bögen, damit lange nichts ausgeht. Die Grenzen je Heimkehr (8e.4) bleiben.
- **Vorher ein Stimmenblatt:** je Figur Sprechweise, Lieblingsthemen, was sie nie sagen würde, und 5 Beispielzeilen, die Andre freigibt. Sonst klingen bei so viel Text alle gleich.
- **Erst nach** Vanessa und den Fossil-Expeditionen (7.0c), sonst fehlt der wichtigste Gegenpol. Die Technik lässt sich vorher mit 5–6 Gesprächen von Noah und Quinn testen.
- **Messen:** wie viele Gespräche geöffnet und wie viele übersprungen werden. Danach nachschreiben, was gut ankommt.
- **Offen:** ob die eingestellten Forscher einzelne Zeilen je Eigenschaft bekommen.

### 8e.6 Sammlung: Ideen und Gesprächsschnipsel (Andre, laufend)
Hier kommt alles hinein, was Andre zwischendurch einfällt. Seine Zeilen bleiben im Kern so, wie er sie schreibt.

**Gott spielen** (29. Dezember 2026, relativ ernst, Vanessa und Prof. Noah):
> **Vanessa:** Wenn Sie die Tiere aus der Vergangenheit holen, spielen Sie Gott.
> **Prof. Noah:** Wir spielen schon seit tausend Jahren Gott, indem wir diesen armen Tieren ihre Lebensgrundlage nehmen. Jetzt haben wir die Chance, das rückgängig zu machen.
> **Vanessa:** Und was ist mit den Tieren, die nicht durch Menschen ausgestorben sind?
> **Prof. Noah:** …

- Darauf weiß Noah keine gute Antwort. Das Gespräch endet dort, ohne Pointe und ohne Auflösung.
- Vorschlag, wann: nach den ersten Eiszeit-Tieren, wenn beide sich schon kennen.
- Vorschlag, viel später: Noah kommt von sich aus darauf zurück. „Ich habe über Ihre Frage nachgedacht. Ich habe immer noch keine gute Antwort. Ich hab sie einfach gern.“ Passt zu seinem Hauptantrieb (8e.1).
- **Dinosaurier-Freizeitpark** (zwei NPCs im Hintergrund, Andre, 29. Dezember 2026): Wortlaut in 6g.9.

## 9. Grafikstil

**Ziel:** eigenständig, stimmig, nicht nach KI aussehend.

**Regeln:**
- **Flache, kantige Formen**, keine Umrisslinien
- **Keine Verläufe, kein Korn**
- Pro Fläche **ein Licht- und ein Schattenton**, Licht immer von oben links
- **Feste Palette je Epoche** aus 4–6 Farben. Beim Zeitsprung wechselt die ganze Welt die Farbe.
  - Mauritius: Türkis, Sand, Koralle, Ocker, Tinte (dazu Taubenblau für die Dodos)
  - Eiszeit (Idee): Eisblau, Creme, Rostbraun
  - Kreidezeit (Idee): Farngrün, Ocker, Vulkanrot
- Typische Merkmale der Tiere übertreiben (beim Dodo: Hakenschnabel, nackte Gesichtshaut, Stummelflügel, Federbüschel). Feine Details weglassen, damit sie in Spielgröße lesbar bleiben.
- Schatten als flache Ellipse unter jeder Figur

**Technik:**
- Alles wird als **Vektorgrafik aus Code** gebaut (SVG-Formen in Skripten), ohne Bildgenerator.
- Tiere bestehen aus **Teilen** (Körper, Kopf, Beine, Schwanz). Ein Skript bewegt die Teile und rendert daraus automatisch die Bildstreifen (laufen, stehen, fressen, schlafen). Das ersetzt gemalte Einzelbilder und Videos und ist viel weniger Aufwand als die Animationen im Zoo.
- **Bein-Gerüst** (`stil-tests/rig.cjs`):
  - Zwei Knochen mit fester Länge, das Gelenk wird berechnet (inverse Kinematik). Beine werden nie länger oder kürzer.
  - Knickrichtung einstellbar: nach hinten bei Vögeln und Hinterbeinen, nach vorn bei Vorderbeinen.
  - Fuß steht fest, solange er trägt (60 % des Schritts), dann schwingt er im Bogen nach vorn. Das Lauftempo im Spiel passt zur Schrittlänge, die Füße rutschen nicht.
  - Hinteres Bein nur leicht höher und dunkler. Zu viel Versatz lässt es vom Körper verdeckt und zu kurz wirken.
  - Pro Tier nur Werte einstellen: Hüftpunkte, Knochenlängen, Knickrichtung, Schrittlänge, Fußform.
- Laufzyklus mit 12 Bildern. Dazu Watscheln, Kopfnicken und nachschwingende Teile (Schwanz, Flügel, Pferdeschwanz).
- Forscherin läuft mit demselben Gerüst (Knie nach vorn), Arme gegengleich, Pferdeschwanz und Antenne schwingen nach (`stil-tests/girl.cjs`, `forscherin-mit-dodo-szene.gif`).
- **Aufbau pro Figur:** eine Pose-Funktion mit allen Stellschrauben (Atmung, Kopf, Augen/Blinzeln, Schwanz, Arme, Füße), dazu Abläufe wie `walk` und `idle`, die diese Pose steuern (`dodo.cjs`, `girl.cjs`). Neue Abläufe (fressen, schlafen, freuen) sind nur weitere Funktionen.
- **Ruheanimationen** (48 Bilder, nahtlose Schleife): Forscherin atmet, verlagert das Gewicht, blinzelt, schaut kurz zur Seite, Antenne leuchtet; Dodo legt den Kopf schief, nickt zum Boden, blinzelt, schüttelt das Büschel (`ruhe-szene.gif`).
- **Regel Schrägansicht:** Was hinten ist, gehört hinter den Körper (hinterer Arm, hintere Beine). Die Reihenfolge der Teile ist wichtiger als der Ausschlag, sonst wirkt es wie ein Hampelmann.
- **Ufer:** Schaumkante = Umriss der Insel auf Wasserhöhe, leicht vergrößert, unter Klippen und Land gezeichnet (geschlossener Ring, nichts ragt aufs Land). Kacheln mit dünnem Rand in eigener Farbe gegen Haarlinien.
- Vorschau-GIFs immer mit einer gemeinsamen Palette ohne Dithering, sonst flackern Farben und kleine Teile.
- **Umgebung lebt mit:** Palmen wiegen sich im Wind (Stamm biegt sich, Krone neigt sich, jeder Wedel leicht versetzt, jede Palme mit eigener Phase). Im Spiel besser zur Laufzeit als Drehung der Teile statt als Bildstreifen. Weitere Ideen: Büsche rascheln beim Durchlaufen, Grasbüschel biegen sich, Wellen und Schaum, Wolkenschatten. Immer dezent, auf Tablet-Leistung achten.
- Pro Figur zwei Ansichten (schräg von vorn, schräg von hinten), die anderen Richtungen gespiegelt. Forscherin: vorn = nach unten rechts, hinten = nach oben links. Dodo: vorn = nach unten links, hinten = nach oben rechts. Beim Spiegeln wechseln Rucksack-Antenne und Pferdeschwanz die Seite (wie im Zoo üblich).
- Kleine Bewegungen machen Figuren lebendig: wippender Pferdeschwanz, watschelnder Dodo
- **Vorder- und Rückansicht im gleichen Winkel** (Stand 3. Dezember 2026): isometrisch heißt schräg von vorn bzw. schräg von hinten, nicht reines Profil vorn und frontal von hinten. Rückansicht des Dodos: Körper von hinten (keine Bauchfläche), Fersen zum Betrachter, Kopf weggedreht (nur Hinterkopf und Schnabelspitze), Schwanzbüschel hinten zum Betrachter. Schildkröte von hinten: Kopf klein und höher, schaut rechts oben aus dem Panzer. Die Rückansicht der Forscherin bleibt wie sie ist (der Umbau wirkte schlechter).
- **Echsen schräg von oben:** Körper in der Bodenebene der Iso-Ansicht gebaut (wie die Kacheln), dadurch passen Vorder- und Rückansicht automatisch. Genug Höhe und sichtbare Flanke, sonst wirkt das Tier platt.
- **Figurengröße:** Figuren und Tiere im Spiel auf 80 % (`CS`), Raster und Umgebung unverändert.
- **Laufen:** feste Schrittfolge (Forscherin 1,9 Zyklen/s) statt streng nach Strecke; bei kurzen Kinderbeinen gäbe das Trippelschritte, die Füße gleiten dafür ein wenig. Schildkröte: begrenzte Schrittfolge, damit sie beim Folgen nicht strampelt. Beim Folgen laufen alle gleich schnell.
- **Werkzeug in der Hand:** Position der vorderen Hand wird je Bild beim Bau gemerkt; die Hand liegt sichtbar über der Schnur des Beutels.

**Stil-Tests** (im Ordner `stil-tests/`):
- `dodo.png`: erster Einzel-Dodo
- `scene.png`: isometrische Insel in echter Spielgröße (1280×720, Zoom 2)
- `sheet.png`: Figuren groß und in Spielgröße
- Skripte: `chars.cjs` (Standfiguren), `scene.cjs` (Insel, `WIND=0..1` für Palmen), `rig.cjs`, `dodo.cjs`, `girl.cjs`, `render.cjs` + `render-all.sh` (Bildbögen), `anim-gifs.py` + `gifsave.py` (Vorschau-GIFs). Rendern mit Chrome headless:
  `chrome --headless=new --window-size=1280,720 --screenshot=scene.png scene.svg`

---

**Oberfläche (eigener Stil, nicht generisch):**
- Fenster aus **zwei leicht schiefen Kästen**: vorne Creme, dahinter ein versetzter, anders gekippter Schattenkasten in Dunkeltürkis (wie ein verrutschter Druck).
- Porträts in eigenem kleinen schiefen Rahmen mit dunklem Schatten, Namensschild als schräg aufgeklebtes Korallen-Etikett („Prof. Noah“).
- Kantige, schlichte Schrift (Modell: Bahnschrift; im Spiel eine freie Schrift wie *Barlow*).
- Funkfenster rutscht von oben herein und wippt nach, Text tippt sich, Funk-Zeichen pulsiert beim Sprechen (`stil-tests/funk-prof-ez.gif`).
- **Prof. Noah spricht ohne Mund:** Der dicke Schnauzer wippt pro Silbe, die Brauen tanzen, der Kopf nickt leicht; danach blinzelt er.
- Dieser Kasten-Stil soll später auch für Menüs, Schilder und Knöpfe gelten.

## 10. Technik und Wiederverwendung

- **Isometrisch wie My Little Zoo** (Raster 64×32, Bildstreifen pro Tier, Ansicht etwa 360 Weltpixel hoch), damit möglichst viel Code wiederverwendet werden kann
- **Wiederverwendbar aus dem Zoo:** Raster und Kamera, Fang-Verhalten (Herden, Verstecke, Zonen), Freundschaft, Bedürfnisse, Pfleger, Wünsche, Tierbuch, Speichern, Atlas-Bau, Expeditions-System mit „1 aus 3“, Oberfläche, Portal-Build
- **Neu:** alle Grafiken, Geschichte, Ansicht der Arche, Ruf-Rekorder, Aufzug, Zuflucht
- **Eigenes Repo**, Dateien nie mit Zoo oder Fairy House mischen
- Wie im Zoo: Texte kurz halten (Handy), Bildblasen statt Text wo möglich, Spieler mit „du“ ansprechen

---
