# Unextinct – A Time Rescue Adventure

Eigenes Projekt, nie mit My Little Zoo oder My Little Fairy House mischen. Plan und Stand: `plan.md`.

## Starten
- `npm run dev` → http://localhost:5176 (baut vorher die Grafiken, `npm run art` allein geht auch)
- Grafiken entstehen nur aus Code: Figuren und Übungsinsel in `stil-tests/*.cjs`, große Insel in `maps/mauritius.cjs`; `tools/build-art.cjs` macht daraus `public/art/` (nicht im Git)
- Ohne `?map=` startet ein Durchlauf (so viele Lichtungen, wie die Zeitenergie reicht, türkise Kartenwahl davor; `src/expedition.js`, plan.md 4.1 und 3b.7). `?energy=20` setzt den Starttank, `?finds=3` die Zahl der Erdhügel. Gerettete Tiere werden gespeichert (Zuflucht-Tafel vor dem Durchlauf, `src/collection.js`): `?gift` schenkt 8 Tiere, `?wipe` vergisst sie. Mit `?map=…` spielt man eine einzelne Testkarte mit allen Arten wie bisher.
- Jeder Kartentyp hat 4 Inseln (Startwerte `SEEDS` in `maps/*.cjs`): `?map=river-3` spielt eine bestimmte, `?maps=grassland` beschränkt die Kartenwahl im Durchlauf.
- Testkarten: Strand-Insel mit `?map=mauritius`, Vulkan mit `?map=volcano`, Hochgras-Savanne (Rodrigues) mit `?map=grassland`, Ebenholzwald mit `?map=forest`, Fluss & Mangrove mit `?map=river`, die kleine Übungsinsel mit `?map=tutorial` (Einstellungen je Karte in `src/maps.js`; Inseln aus dem Baukasten `maps/island.cjs`)

## Testen: Bilder direkt aus dem Spiel
```
node tools/screenshot.cjs [--map tutorial] [--size pc|phone|tablet|1024x768] [--key d:800] [--key click@190,150] [--eval "js"] [--key shot:name.png] [--wait 1500] [--params variant=E1] [--out datei.png]
```
- Wartet, bis der Aufzug unten ist oder die Kartenwahl da ist (ohne `--map`: Durchlauf, mit `--key 1` die erste Karte wählen). Test-Port 5186; startet selbst einen Server, wenn keiner läuft. Bilder in `tools/shots/` (nicht im Git).
- Im Bash-Tool mit `dangerouslyDisableSandbox: true` aufrufen. Immer nur ein Lauf gleichzeitig.
- `--eval` läuft im Spiel (`__state` = Lichtungs-Szene); gibt es ein Promise zurück, wird gewartet. Ganzer Durchlauf zum Beispiel:
  `--eval "window.W=(c)=>new Promise(r=>{const i=setInterval(()=>{if(c()){clearInterval(i);r()}},50)})" --eval "__state.target={x:-100,y:318}" --eval "W(()=>__state.followers.length===1)" --key shot:eins.png`
