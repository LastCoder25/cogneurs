#!/bin/bash
# mesure du pool de l'Empoisonneur : gain de victoires en AJOUTANT un style entier (cogneur « hasard », rivaux calibrés 50 %)
# usage : ./pool_pois.sh NIVEAU VIES   (référence = poison + Dard)
export NODE_PATH=$(npm root -g):$PWD/node_modules
node inj.js "$1" "$(cat /tmp/pool_ids.txt)" "${2:-16}" 1 /tmp/pool_$1.json "${3:-window.__CAL=1}"
