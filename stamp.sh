#!/bin/bash
# incrémente la version (v1.NNN) : APP_VER (js/51), id="ver" (index.html), version.json, cache du service worker
set -e; cd "$(dirname "$0")"
cur=$(grep -o "APP_VER = { v:'v1\.[0-9]*'" js/51-version-ecrans.js | grep -o '1\.[0-9]*'); n=$(( ${cur#1.} + 1 )); new="1.$n"
b=$(TZ=Europe/Paris date '+%d/%m %H:%M')
sed -i "s#APP_VER = { v:'v$cur', b:'[^']*' }#APP_VER = { v:'v$new', b:'$b' }#" js/51-version-ecrans.js
sed -i "s/v$cur/v$new/g" index.html
printf '{"v":"v%s","b":"%s"}\n' "$new" "$b" > version.json
sed -i "s/cogneurs-v$cur/cogneurs-v$new/" sw.js
echo "v$new"
