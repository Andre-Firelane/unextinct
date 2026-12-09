#!/bin/bash
# Robo-Hund: alle Bewegungen als PNG-Bögen rendern, dann die Vorschau-GIFs bauen (robo-dog-gifs.py).
cd "$(dirname "$0")"
CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
WIN=$(cygpath -w "$PWD")
URL=$(cygpath -m "$PWD")
shot() { "$CHROME" --headless=new --disable-gpu --hide-scrollbars --default-background-color=00000000 \
  --window-size="$2,$3" --screenshot="$WIN/$1.png" "file:///$URL/$1.svg" > /dev/null 2>&1; [ -f "$1.png" ] && echo "ok $1" || echo "FEHLT $1"; }
for spec in "idle 48" "walk 12" "trot 12" "sniff 24" "dig 24" "joy 24" "doze 48" "idleBack 48" "walkBack 12"; do
  set -- $spec
  read -r nm w h <<< "$(node render.cjs robo-dog "$1" "$2" 4)"
  shot "$nm" "$w" "$h"
done
python robo-dog-gifs.py
