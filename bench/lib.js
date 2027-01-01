// Fonctions injectées dans la page du jeu
window.__B = (() => {
  const catOf = id => { if (!id || !SK[id]) return ''; if (isWpn(id) || (typeof WT !== 'undefined' && WT[id]) || wEv(id) || ['bond','ombre','filet','chaparde','rafale'].includes(id) || (FUSD[id] && FUSD[id].ms)) return 'armes'; /* D8 : cartes martiales (techniques, compétences, sorts martiaux) = côté armes */ if (isPet(id)) return 'familiers'; const k = SK[id].k; if (k === 'Sort' || sEv(id)) return 'sorts'; if (k === 'Passif' || k === 'Booster') return 'tank'; return 'autre'; };
  const DEEP = new Set(['up','grk','wq','sq','pa','pq','wev','pev','tev','qev','v']);
  const oCat = o => catOf(o.id) || (o.rep ? catOf(o.rep) : '');
  const isDeep = (b, o) => DEEP.has(o.t) || (o.t === 'sk' && SK[o.id] && (sEv(o.id) || wEv(o.id))); // v1.525 : une carte qui REMPLACE un objet (nouvelle arme à la place, mains pleines) n'est pas de la profondeur (elle repart au niveau 0)
  function choose(b, c, prof){
    { const ok = c.filter(o => !(typeof petFullFor === 'function' && petFullFor(b, o))); if (ok.length) c = ok; } // comme autoPick : jamais une carte de familier quand les places sont prises
    if (prof === 'hasard') return pick(c);
    const fam = /2$/.test(prof); if (fam) prof = prof.slice(0, -1); // « armes2 » : la famille d'abord, sinon des passifs (un joueur qui se spécialise sans s'éparpiller)
    const sc = o => { let s = rnd()*0.5; const k = oCat(o); if (fam && k === 'tank') s += 1.5;
      if (prof === 'concentre') { s += isDeep(b, o) ? 3 : 0; if (o.t === 'sk' && !isDeep(b,o) && b.sk.length > 6) s -= 1; }
      else { if (k === prof) s += 3; if (isDeep(b, o) && k === prof) s += 1;
        if (prof === 'armes' && o.t === 'sk' && isWpn(o.id) && !o.rep && handsUsed(b) >= 2) { const ws = weaponsEq(b); const mn = ws.length ? Math.min(...ws.map(w => wq(b, w))) : 0; if ((o.q || 0) <= mn) s -= 4; } // un joueur ne change pas d'arme pour une arme pas plus rare
        if (prof === 'armes' && o.t === 'sk' && o.rep && isWpn(o.id) && (o.q || 0) <= wq(b, o.rep)) s -= 4; }
      return s; };
    let bi = 0, bs = -1e9; c.forEach((o, i) => { const s = sc(o); if (s > bs) { bs = s; bi = i; } }); return c[bi];
  }
  function develop(b){ // un pas de développement par objet (usage en combat), probabilité p
    for (const id of b.sk) { if (!SK[id] || !hasPot(id)) continue; const u = potU(b, id); if (u == null) continue; if (rnd() < (window.__DEVP ?? 0.35)) { const s = stepNext(blkN(u), lvOf(b, id), maxLv(id)); if (s) { b.wp[id] = s.bk; b.lv = b.lv || {}; b.lv[id] = s.L; } } }
  }
  function player(L, prof){
    if (window.__CHE != null) { st.ren = 1e9; st.dom = Object.assign({}, st.dom, { che:window.__CHE }); } const sx = rnd() < 0.5 ? 'f' : 'm'; const b = newFighter('Test', sx, undefined, window.__RACE || 'humain'); st.roster.push(b);
    const giveW = Lw => { if (typeof WLOOT !== 'undefined' && WLOOT.on && !window.__NOWL && hasHands(b)) { /* 30/12 : les armes viennent du butin : le banc leur donne 1-2 armes tirées comme le butin (sinon tous les profils martiaux frappent à mains nues) */ for (let t = 0; t < 4; t++) { if (weaponsEq(b).length >= (prof === 'armes' || prof === 'armes2' ? 2 : 1)) break; const w = weaponLoot(b, Lw); if (!w || handsUsed(b) + handsOf(w.id) > 2) continue; b.sk.push(w.id); b.wq = Object.assign({}, b.wq, { [w.id]:w.q }); if (typeof wSetIl === 'function') wSetIl(b, w.id, Lw); } } };
    try { for (let l = 2; l <= L; l++) { b.lvl = l; if (l === 3) giveW(3); lvGrow(b, l - 1); develop(b); const c = levelChoices(b, 3); if (c && c.length) { const o = choose(b, c, prof); apply(b, o); if (o.t === 'sk' && isPet(o.id) && petsOf(b).length > petCap(b)) petStash(b, o.id); } }
      giveW(L);
      rivalGear(b); if (!window.__NODUN && typeof rivalDun === 'function') rivalDun(b); } finally { st.roster.splice(st.roster.indexOf(b), 1); }
    return b;
  }
  function fight(A, B){ const r = simulate(A, B); return r; }
  return { player, fight, catOf };
})();
