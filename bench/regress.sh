#!/bin/bash
# suite de régression : lance chaque test, affiche OK/ÉCHEC (0 erreur JS attendue). usage : bench/regress.sh [rapide|complet]
cd "$(dirname "$0")/.."; export NODE_PATH=$(npm root -g):$PWD/../node_modules; M=${1:-rapide}
T=("t_boot.js /tmp/rg 326" "t_rvsort.js" "t_xsur.js" "t_key1.js" "t_vs.js 390" "t_act.js /tmp/rg 326" "t_wloot.js" "t_wfam3.js" "t_startw.js" "t_stp.js 326 /tmp/rgs" "t_stpreset.js" "t_hybrid.js" "t_manuel.js" "t_invclean.js" "t_forge.js" "q_ach.js")
[ "$M" = complet ] && T+=("t_stab.js" "t_ttm.js /tmp/rgt 3 390" "t_trv.js /tmp/rgv 326" "t_wmig.js" "t_wrace.js" "t_newgame.js" "t_mskf.js" "t_glfam.js" "t_gex.js" "t_wtanim.js" "t_ultanim.js")
ok=0; ko=0; for t in "${T[@]}"; do r=$(timeout 200 node bench/$t 2>&1 | tail -4); if echo "$r" | grep -E "\[\]\s*$" | grep -qv "^$"; then ok=$((ok+1)); echo "OK     $t"; else ko=$((ko+1)); echo "ÉCHEC  $t"; echo "$r" | cut -c1-240; fi; done
echo "== $ok OK, $ko échec(s)"; rm -rf bench/3 bench/390 bench/326 bench/360 bench/undefined
