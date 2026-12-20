# Checkliste: neues Tier

Für jede neue Art von oben nach unten abarbeiten. `<art>` = Kürzel im Code (z. B. `kangaroo`).
Was für eine Art nicht passt (z. B. keine Jungen-Figur bei großen Tieren), kurz mit Grund abhaken.

## 1. Idee (mit Andre)
- [ ] Art, Biom, Fachgebiet (Reptilien, Vögel, Säugetiere) und Gehege festlegen. Regeln: Spaß vor Genauigkeit, keine Dinos, Mammuts und Dodos in einem Biom
- [ ] Fang-Mechanik: eine Hürde, höchstens eine neue Handlung, keine Geschicklichkeit. Fairness: was das Tier von selbst tut, kostet nie den sanften Fang
- [ ] Eintrag in plan.md (Abschnitt des Bioms), Entscheidungen mit Datum

## 2. Aussehen (Entwürfe, Andre wählt)
- [ ] 4 Standbild-Varianten: `stil-tests/<art>-varianten.cjs`
- [ ] Größe neben Ivy und Nachbartieren: `stil-tests/<art>-groesse.cjs`
- [ ] Figur und Bewegungen: `stil-tests/<art>.cjs` (idle, walk, joy, call, eat, sleep, eigene), Vorschau `<art>-animation.cjs`
- [ ] Seltene (blau) und epische (lila) Varianten: `<art>-varianten-selten.cjs`, dann `RARE` in der Figur
- [ ] In `tools/build-art.cjs`: `figs`, `ANIMS` (Bildzahlen); `TRAVEL` passt zur Schrittweite (Füße rutschen nicht)
- [ ] Symbol `art/icon-<art>.svg` und `ICON_BOX` in `tools/build-art.cjs` und in `stil-tests/zuflucht-berg.cjs` (Holo-Tafel, dort auch `FIGS`); Umriss von `idle(0)` mit `tools/measure-svg.cjs` messen
- [ ] `npm run art`

## 3. Lichtung
- [ ] Verhalten in `src/<art>.js`, in `ClearingScene.js` einbinden (`SPECIES`, Startplätze, `update`, `draw`, `caught`; groß: `BIG` mit Lastenplattform)
- [ ] Karten in `src/maps.js` (Biom-Karten, Anzahl je Karte), Testkarte `?map=`
- [ ] Ruf: `ANIMAL_SOUND`, `CALL_DETUNE` in `src/sound.js`
- [ ] Funk in `src/text.js`: Vorstellung, `first<Art>`, `first<Art>More`, Hinweise zur Hürde (kurz, Handy)
- [ ] Arm-Scan (Holo-Video beim ersten Treffen, plan.md 8d.5): `SPECS.<art>` in `stil-tests/arm-scan-animation.cjs` mit Kopf-Bildchen, Hintergrund (Seitenansicht mit der Art) und drei Filmen: Verhalten, Hürde (nur die dieser Art), Fang (Ivy kommt und nimmt mit Taste E den Ruf auf); Satzteile mit Beginn, `\n` für die zweite Zeile, Text und Figuren dürfen sich nicht überlagern. Vorschau `node arm-scan-animation.cjs <art>`
- [ ] Arm-Scan im Spiel: Texte `scanFact_<art>`, `scanWhy_<art>` (Grund fürs Aussterben, kindgerecht), `scanSteps_<art>` in `src/text.js`; Art in `SPECIES` in `src/armScan.js` (Arten, von denen andere abhängen, zuerst), `TOLD`, wenn der Scan einen Funkspruch ersetzt; `npm run art` (baut `scan-<art>.json`); Test `?scan`
- [ ] Bewegungen nicht in Zeitlupe (Tempo und Bildwechsel passen zusammen), Alarm-Ring, falls es warnt

## 4. Sammlung
- [ ] `src/collection.js`: `FIELD`, `SPECIES_BIOME`, `BOOK_SPECIES`, `TOOL_WORKS`, `SPECIES_NAMES`, `PENS`, Liste für `?fill`
- [ ] Texte: `name_<art>`, Mehrzahl (Liste der Artnamen), `fact_<art>`, `ins_<art>_pet`, `ins_<art>_feed`, `ins_<art>_play`
- [ ] Arten-Bonus: Wert in `SPECIES_BONUS`, Wirkung in `crewBoni` und im Spiel, Test-Schalter, `sb_<art>` und `sbText_<art>`

## 5. Zuflucht
- [ ] Gehege als Abschnitt in `stil-tests/zuflucht-berg.cjs` (kompakt, kurze Wege, Tür mit Schild, Holo, Studienplatz, Lieblingsplätze, Futterplatz)
- [ ] `room_<id>`, `pen_<id>`, Raumliste im Test-Panel, Boden-Ton in `soundsHere`
- [ ] `RefugeScene.js`: `SPX` (Tempo, Extra-Bewegung), `ANIMS`, Spielen-Szene (`playWith`), Füttern durch den Pfleger
- [ ] Gehege-Ausbau (`BIG_PENS`, wie viele Tiere sichtbar)
- [ ] Heimkehr: Freude, Lauf zur Tür, Bild vom Tal (`ValleyScene.js`: `SPEED`, Zone), Test `?valley`
- [ ] Freundschaft: benennen, streicheln, füttern, spielen (Wünsche-Blasen)
- [ ] Kleine Art: Jungen-Figur (Baby, halbwüchsig) und `YOUNG_SP` in `src/nursery.js` (Aufzuchtstation, Junge auf der Lichtung)
- [ ] Vogel: Robo-Form des Papageis?

## 6. Abschluss
- [ ] Neue Test-Schalter in `PARAMS` (`src/ui/testPanel.js`)
- [ ] `npm run art`, Bilder mit `tools/screenshot.cjs` prüfen (Lichtung, Gehege, Tal)
- [ ] plan.md auf Stand bringen
- [ ] Erst auf „GO“ committen und pushen
