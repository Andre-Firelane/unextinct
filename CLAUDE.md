# Unextinct – A Time Rescue Adventure

Eigenes Projekt, nie mit My Little Zoo oder My Little Fairy House mischen. Plan und Stand: `plan.md`.

## Starten
- `npm run dev` → http://localhost:5176 (baut vorher die Grafiken, `npm run art` allein geht auch)
- Grafiken entstehen nur aus Code: Figuren und Übungsinsel in `stil-tests/*.cjs`, große Insel in `maps/mauritius.cjs`; `tools/build-art.cjs` macht daraus `public/art/` (nicht im Git)
- Ohne `?map=` startet ein Durchlauf (so viele Lichtungen, wie die Zeitenergie reicht, türkise Kartenwahl davor; `src/expedition.js`, plan.md 4.1 und 3b.7). `?energy=20` setzt den Starttank, `?finds=3` die Zahl der Erdhügel. Gerettete Tiere werden gespeichert (Zuflucht-Tafel vor dem Durchlauf, `src/collection.js`): `?gift` schenkt 8 Tiere, `?team` 4 Forscher, `?wipe` vergisst alles. Mit `?map=…` spielt man eine einzelne Testkarte mit allen Arten wie bisher.
- Zuflucht im Berg (`src/scenes/RefugeScene.js`, Bilder aus `stil-tests/zuflucht-berg.cjs` über `maps/refuge.cjs`): Wer gerettete Tiere hat, startet auf dem Felsvorsprung (im Spiel „Arche-Anleger“); am Holo-Globus in der Höhle plant man (E), im Landekreis auf dem Anleger bricht man auf (E, „Aufbrechen“), danach landet man wieder dort. Pinnwand in der Höhle: Bewerbungen. Deko-Leute: `workers` in den Abschnittsdaten, Figuren in `stil-tests/worker.cjs`. Forscher studieren an den `study`-Plätzen (Wissen, `src/ui/wissen.js`), Q baut Erfindungen (`src/ui/qPanel.js`, `INVENTIONS` in `src/collection.js`); `?wissen=50`, `?study`. `?dog`: Robo-Hund gebaut und als Begleiter gewählt (`src/robodog.js`, Bilder `stil-tests/robo-dog.cjs`). `?room=cave|workshop|ledge|valley|observe` startet in einem Abschnitt (mit `?gift` sind Tiere in den Gehegen). Abschnitte hängen über Türflächen zusammen (`doors`); nach Änderungen an den Bildern `npm run art`.
- Töne: Rohaufnahmen in `Sounds/`, `npm run sounds` (tools/prepare-sounds.cjs: Ausschnitte, Schleifen, Lautstärke) schreibt `public/sounds/`; abgespielt über `src/sound.js` (Lautstärken in `VOL`, Abwandlungen `_1`, `_2` …, Klicks der Oberfläche zentral in `initUiSounds`)
- Jeder Kartentyp hat 4 Inseln (Startwerte `SEEDS` in `maps/*.cjs`): `?map=river-3` spielt eine bestimmte, `?maps=grassland` beschränkt die Kartenwahl im Durchlauf.
- Testkarten: Strand-Insel mit `?map=mauritius`, Vulkan mit `?map=volcano`, Hochgras-Savanne (Rodrigues) mit `?map=grassland`, Ebenholzwald mit `?map=forest`, Fluss & Mangrove mit `?map=river`, die kleine Übungsinsel mit `?map=tutorial`, Eiszeit-Mammutsteppe (ohne Meer: Randgürtel + Nebel, `cfg.edge` im Baukasten, noch ohne Tiere) mit `?map=steppe`, Höhle der Endling-Bärin (eigene Karte `maps/cave.cjs`, Wände als Streifen, dunkel nach Tiefe) mit `?map=cave` (Einstellungen je Karte in `src/maps.js`; Inseln aus dem Baukasten `maps/island.cjs`)

## Grundregel: neue Test-Schalter
- Jeder neue Schalter für die Adresse (`?energy=20`, `?dog` …) kommt im selben Schritt auch ins Test-Spiel-Menü: Eintrag in `PARAMS` in `src/ui/testPanel.js` (Name, kurze Beschreibung, Werte), unter der passenden Gruppe.
- `tools/check-params.cjs` läuft vor `npm run dev` und warnt gelb, wenn ein Schalter aus `src/` dort fehlt. Schalter am besten so lesen: `new URLSearchParams(location.search).get('x')` / `.has('x')` (oder über eine Variable `params`/`q`), sonst findet die Prüfung ihn nicht.

## Hauptmenü
- Beim Start ohne Test-Schalter: Weiterspielen, Neues Spiel (mit Rückfrage, löscht den Stand) und Test-Spiel (immer von vorn, speichert nie; `src/ui/mainMenu.js`, Speicher-Schalter `src/store.js`). Jeder andere Schalter in der Adresse (außer `lang`, `res`, `fps`) startet direkt ohne Menü, `?direct` auch (nutzt `tools/screenshot.cjs`).

## Testen: Bilder direkt aus dem Spiel
```
node tools/screenshot.cjs [--map tutorial] [--size pc|phone|tablet|1024x768] [--key d:800] [--key click@190,150] [--eval "js"] [--key shot:name.png] [--wait 1500] [--params variant=E1] [--radio] [--out datei.png]
```
- Wartet, bis der Aufzug unten ist oder die Kartenwahl da ist (ohne `--map`: Durchlauf, mit `--key 1` die erste Karte wählen). Test-Port 5186; startet selbst einen Server, wenn keiner läuft. Bilder in `tools/shots/` (nicht im Git).
- Im Bash-Tool mit `dangerouslyDisableSandbox: true` aufrufen. Immer nur ein Lauf gleichzeitig.
- Funksprüche sind dabei ausgeblendet (`?noradio`, sie verdeckten die Bilder); `--radio` zeigt sie wieder.
- `--eval` läuft im Spiel (`__state` = Lichtungs-Szene, in der Zuflucht die Zuflucht-Szene: `__state.setTarget({x,y})` läuft hin, `__state.secId`, `phase` ist während des Ladens `load`); gibt es ein Promise zurück, wird gewartet. Ganzer Durchlauf zum Beispiel:
  `--eval "window.W=(c)=>new Promise(r=>{const i=setInterval(()=>{if(c()){clearInterval(i);r()}},50)})" --eval "__state.target={x:-100,y:318}" --eval "W(()=>__state.followers.length===1)" --key shot:eins.png`

## Neues Tier
Jede neue Art nach `checkliste-neues-tier.md` abarbeiten.
