#!/bin/bash
# Rendert alle Animationsbögen (Maßstab 4 für große GIFs, 2 für die Szene) als PNG mit durchsichtigem Hintergrund.
cd "$(dirname "$0")"
CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
WIN=$(cygpath -w "$PWD")
URL=$(cygpath -m "$PWD")
for spec in "dodo walk 12" "dodo idle 48" "dodo walkBack 12" "dodo idleBack 48" "girl walk 12" "girl idle 48" "girl walkBack 12" "girl idleBack 48"; do
  set -- $spec
  for S in 4 2; do
    read -r nm w h <<< "$(node render.cjs "$1" "$2" "$3" "$S")"
    "$CHROME" --headless=new --disable-gpu --hide-scrollbars --default-background-color=00000000 \
      --window-size="$w,$h" --screenshot="$WIN\\$nm.png" "file:///$URL/$nm.svg" > /dev/null 2>&1
    [ -f "$nm.png" ] && echo "ok $nm" || echo "FEHLT $nm"
  done
done
