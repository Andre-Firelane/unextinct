#!/bin/bash
# Rendert alle Bögen für die Fang-Szene (Maßstab 2) und die großen Vorschauen der neuen Tier-Animationen (Maßstab 4).
cd "$(dirname "$0")"
CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
WIN=$(cygpath -w "$PWD")
URL=$(cygpath -m "$PWD")
one() {
  read -r nm w h <<< "$(node render.cjs "$1" "$2" "$3" "$4")"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --default-background-color=00000000 \
    --window-size="$w,$h" --screenshot="$WIN\\$nm.png" "file:///$URL/$nm.svg" > /dev/null 2>&1
  [ -f "$nm.png" ] && echo "ok $nm" || echo "FEHLT $nm"
}
for spec in "girl listen 48" "girl reach 24" "dodo call 24" "dodo joy 24" \
            "fx arcsBlue 12" "fx arcsTeal 12" "fx rings 12" "fx noteBlue 24" "fx noteTeal 24" "fx progress 25" \
            "fx liftBack 1" "fx liftFront 1" "fx liftShadow 1"; do
  one $spec 2
done
one dodo call 24 4
one dodo joy 24 4
one girl reach 24 4
