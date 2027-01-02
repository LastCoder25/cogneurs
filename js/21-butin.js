// ---------- BUTIN APRÈS VICTOIRE ----------
// La montée de niveau donne des CAPACITÉS (sorts, passifs, techniques, familiers, évolutions, maîtrises). Le MATÉRIEL (armes, pièces d'équipement) tombe des victoires :
// il atterrit dans le coffre du cogneur (b.lt, 📦), sans aucune fenêtre ; on le trie quand on veut. Niveau d'objet = niveau de l'ADVERSAIRE vaincu ± 2 (1 ou 2 objets par adversaire) ; niveau requis = niveau d'objet − 2.
// COFFRE UNIQUE par cogneur (b.lt) : armes ET pièces, rien n'est partagé dans l'écurie. 200 objets : une vie de cogneur donne ~11 butins par niveau (mesuré), la capacité couvre ~18 niveaux sans recyclage et reste affichable sur téléphone (liste paginée).
// Plein : le butin attend dans une file b.lp (LOOTQ = 5 objets, enregistrée) et entre dès qu'une place se libère. File ET coffre pleins : AUCUN butin n'est tiré (donc rien n'est détruit) et le joueur est prévenu.
const LOOTCAP = 200, LOOTWARN = 0.8, LOOTQ = 5, LOOTMAX = 2000; // LOOTMAX : borne de sécurité au chargement (une migration peut dépasser LOOTCAP : on garde tout)
const LT = { two:0.25, w:0, v:0, vn:32, gm:0.5, grow:0.4, gmin:0, gdiv:14, gr0:0.55, gr1:30, sg:0.12, sb:1.5 }; // réglages mesurés : two = chance d'un 2ᵉ objet par adversaire (1 objet sinon), v = part d'évolution d'arme par objet, budget des pièces neuves (×GEARM pour les anciennes), croissance de stats par niveau
const lootBin = b => (b.lt ||= []), lootPend = b => (b.lp ||= []), lootN = b => (b.lt || []).length, lootNP = b => (b.lp || []).length;
const lootFull = b => lootN(b) >= LOOTCAP, lootWarn = b => lootN(b) >= Math.ceil(LOOTCAP*LOOTWARN);
const lootCanTake = b => lootN(b) < LOOTCAP || lootNP(b) < LOOTQ;
// range un objet : coffre s'il y a de la place, sinon file d'attente (jamais détruit). force = récompense choisie par le joueur (donjon, carte) : la file peut dépasser LOOTQ. Renvoie 'chest' | 'pend' | null
function lootPlace(b, d, force){ if (lootN(b) < LOOTCAP) { lootBin(b).push(d); return 'chest'; } if (force || lootNP(b) < LOOTQ) { lootPend(b).push(d); return 'pend'; } return null; }
// les objets en attente entrent dans le coffre dès qu'une place se libère (dans l'ordre d'arrivée)
function lootPump(b){ let n = 0; while (b.lp && b.lp.length && lootN(b) < LOOTCAP) { lootBin(b).push(b.lp.shift()); n++; } if (b.lp && !b.lp.length) delete b.lp; return n; }
const lootLocked = d => !!(d.t === 'w' ? d.e.lk : d.it.lk);
const lootLock = (d, on) => { const o = d.t === 'w' ? d.e : d.it; if (on) o.lk = 1; else delete o.lk; };
// Éclats de forge : selon la rareté (commune … légendaire, Set) et le niveau d'objet. Compteur par cogneur (b.sh), dépensé à la Forge de l’amitié (frgOpen).
const SHB = [1, 3, 8, 20, 50, 30], lootShards = d => Math.max(1, Math.round(SHB[Math.min(5, lootQ(d))]*(1 + lootLv(d)/20)));
function lootRecycle(b, ds){ let sh = 0, n = 0; const L = lootBin(b); for (const d of ds) { if (lootLocked(d)) continue; const i = L.indexOf(d); if (i < 0) continue; L.splice(i, 1); sh += lootShards(d); n++; } if (sh) st.sh = (st.sh || 0) + sh; lootPump(b); return { n, sh }; }
function lootRecyclePend(b, d){ const i = (b.lp || []).indexOf(d); if (i < 0 || lootLocked(d)) return { n:0, sh:0 }; b.lp.splice(i, 1); if (!b.lp.length) delete b.lp; const sh = lootShards(d); st.sh = (st.sh || 0) + sh; lootPump(b); return { n:1, sh }; }
const wBump = () => { const x = rnd(); return x < 0.1 ? -2 : x < 0.3 ? -1 : x < 0.7 ? 0 : x < 0.9 ? 1 : 2; }; // niveau d'objet : le plus souvent celui de l'ADVERSAIRE vaincu (40 %), sinon ±1 (40 %) ou ±2 (20 %)
/* 17/12 (responsable) : les PRIX d'événements sont des pièces d'ÉQUIPEMENT (remplaçables) : leur rareté suit la courbe d'un niveau VIRTUEL plus haut que celui du cogneur (le niveau d'objet ne change pas), avec un plancher par événement. Les cartes (armes, sorts, passifs, familiers) ne bénéficient d'aucun décalage. */
const prizeQ = (b, bonus, floor = 0) => Math.max(floor, lootRar(Math.max(1, Math.round((b.lvl || 1) + bonus))));
const lootRar = L => { const w = rarW(L).slice(); if (L < 6) w[3] = 0; if (L < 12) w[4] = 0; let r = rnd()*w.reduce((a, v) => a + v, 0), q = 0; for (; q < 4; q++) { r -= w[q]; if (r <= 0) break; } return q; }; // même courbe que les cartes
function weaponLoot(b, L){ // type d'arme UNIFORME parmi toutes les armes jouables par la race (le joueur range tout pour changer de build) ; aucun filtre « doublon » : une arme déjà portée ne bloque pas le butin
  if (!hasHands(b)) return null;
  const rc = raceOf(b); let roots = Object.keys(SK).filter(id => SK[id].dmg && !SK[id].evo && !SK[id].dup && !SK[id].race && !SK[id].dun && handsOf(id) > 0 && okRace(rc, id));
  if (!roots.length) roots = Object.keys(SK).filter(id => SK[id].dmg && !SK[id].evo && !SK[id].dup && SK[id].race === rc && !id.startsWith('x_') && !SK[id].dun && handsOf(id) > 0); // races sans arme humaine : leurs propres armes (13/12, rapport P1-1)
  if (!roots.length) return null;
  /* 31/12 : léger biais vers les familles dont le cogneur possède déjà des techniques / compétences (×1 à ×2,4) : un hybride ne laisse plus ses cartes martiales dormir faute d'arme de leur famille */
  let wts = roots.map(() => 1); /* 31/12 : plus de biais de profil (toutes les armes tombent au hasard) */
  let x = rnd()*wts.reduce((a, c) => a + c, 0), i = 0; for (; i < roots.length - 1; i++) { x -= wts[i]; if (x <= 0) break; }
  return { id:roots[i], q:lootRar(L), r:0.5, l:L, pu:0, u:Date.now() };
}
// Évolution d'arme tirée parmi celles des armes que le cogneur porte ou range (branches directes de l'arme de base ou d'une évolution déjà débloquée) ; rareté et niveau d'objet comme tout butin
function evoLoot(b, L){
  if (!hasHands(b) || b.lvl < EVOMIN) return null;
  /* Règle commune aux sorts et aux armes : une évolution ne tombe que d'une arme portée ENTIÈREMENT développée, et sa rareté ne dépasse pas celle de cette arme (arme commune maxée = évolutions communes ; pour une évolution rare, il faut maxer une arme rare). */
  const rc = raceOf(b), cap = new Map(); /* racine -> rareté max des évolutions */
  for (const k of b.sk) { if (!SK[k] || !SK[k].dmg || !(handsOf(wDup(k)) > 0) || !blkFull(b, k)) continue; const r = wRoot(k), q = SK[k].evo ? weQ(b, k) : wq(b, k); if (!cap.has(r) || cap.get(r) < q) cap.set(r, q); }
  if (!cap.size) return null;
  const par = new Map(), add = (id, q) => { if (!par.has(id) || par.get(id) < q) par.set(id, q); };
  for (const [r, q] of cap) add(r, q);
  for (const k of Object.keys(b.evu || {})) if (cap.has(wRoot(k))) add(k, cap.get(wRoot(k)));
  for (const k of b.sk) if (SK[k] && SK[k].evo && SK[k].dmg && cap.has(wRoot(k))) add(wDup(k), cap.get(wRoot(k)));
  const c = Object.keys(SK).filter(k => SK[k].evo && SK[k].dmg && !SK[k].dup && par.has(SK[k].evo) && (rc === 'humain' ? !SK[k].race : (!SK[k].race || SK[k].race === rc)));
  if (!c.length) return null; const id = c[Math.floor(rnd()*c.length)];
  return { id, q:Math.min(lootRar(L), par.get(SK[id].evo)), l:L };
}
/* 14/12 : évolution d'arme en CARTE (plus en butin) : seulement si une arme portée est entièrement développée ; rareté tirée selon le niveau, plafonnée par celle de l'arme ; niveau d'objet = niveau du cogneur */
const wevOffer = b => { if (rnd() < 0.5) return null; const e = evoLoot(b, Math.max(1, b.lvl || 1)); return e ? { t:'wev', id:e.id, q:e.q, l:e.l } : null; };
function evGain(b, e){ const was = evuOf(b, e.id), r = evUnlock(b, e.id, e.q, e.l); let act = false;
  if (r === 'new') { const par = SK[e.id].evo, rid = b.sk.includes(par) ? par : b.sk.includes(par + DUPW) ? par + DUPW : null; if (rid && b.lvl >= EVOMIN && !evWhy(b, e.id, rid)) act = !!evPlace(b, e.id, rid); } // une évolution toute neuve remplace la forme portée dont elle dérive (le niveau, l'XP et les maîtrises suivent)
  return { how:r, act, was }; }
const LOOTPIT = 10; /* 18/12 (conseil de gamers) : pitié silencieuse : après 10 pièces de butin sans rare ni mieux, la suivante est au moins rare (compteur b.pit) */
const gearLoot = (b, L) => { let q = gearRoll(L); if (b) { if (q >= 2) b.pit = 0; else if ((b.pit = (b.pit | 0) + 1) >= LOOTPIT) { q = 2; b.pit = 0; } } if (q === GSET && !gsetPool(Math.max(1, b.lvl || 1)).length) q = 2; /* 30/12 (agent guerrier) : un tirage de panoplie fait au niveau d'objet L mais construit au niveau du cogneur tombait sur une réserve vide et devenait une pièce LÉGENDAIRE dès le niveau 3 (1,3 % des pièces) : repli = rare */ return gearMake(b, q === GSET ? Math.max(1, b.lvl || 1) : L, q); };
// UN objet tombé d'un adversaire vaincu : niveau d'objet = niveau de l'ADVERSAIRE ± 2 (plus de lien avec le niveau du cogneur) ; ≈ 20 % arme (LT.w), le reste en pièces d'équipement (même tirage de rareté que les cartes).
// Le nombre d'objets par adversaire (1, ou 2 avec LT.two) est tiré par lootGive.
function lootDrop(b, foe, win, fw){
  if (!win || !b) return null;
  const L = Math.max(1, Math.min(Math.round((foe && foe.lvl) || b.lvl || 1) + wBump(), (b.lvl || 1) + 2)); /* 17/12 : jamais plus de 2 niveaux au-dessus du cogneur : niveau requis = niveau d’objet − 2, donc toujours équipable tout de suite */
  const x = rnd();
  const WH = WLOOT.on && hasHands(b), PW = WH ? WLOOT.w : LT.w, PV = WH ? WLOOT.v : LT.v;
  if (fw && WH) { const e = weaponLoot(b, L); if (e) return { t:'w', e }; }
  if (x < PW && !LT.nowpn) { const e = weaponLoot(b, L); if (e) return { t:'w', e }; }
  else if (x < PW + PV*Math.max(0.5, Math.min(1, LT.vn/xpNeed(Math.max(1, b.lvl || 1))))) { const e = evoLoot(b, L); if (e) return { t:'v', e }; } // évolution d'arme : ne va pas au coffre, elle se déverrouille (ou s'améliore) dans l'arbre 🧬
  return { t:'g', it:gearLoot(b, L) };
}
const lootQ = d => d.t === 'w' ? d.e.q : gQ(d.it), lootLv = d => d.t === 'w' ? (d.e.l || 1) : gearLv(d.it);
const lootReq = d => d.t === 'w' ? Math.max(1, wReq(d.e)) : (d.it.set ? GSETS[d.it.set].lv : Math.max(1, (d.it.l || 1) - 2));
const lootRank = d => lootQ(d)*1000 + lootLv(d);
const lootHd = d => d.t === 'w' && SK[d.e.id] && SK[d.e.id].dmg ? (SK[d.e.id].two ? '2 mains' : '1 main') : ''; // arme à une ou deux mains
const lootNm = d => d.t === 'w' ? wN(d.e.id, d.e.q) : gearName(d.it);
const lootRn = d => d.t === 'w' ? RAR[d.e.q].n.toLowerCase() : GRAR[gQ(d.it)].n.toLowerCase();
const lootCol = d => d.t === 'w' ? RAR[d.e.q].c : GRAR[gQ(d.it)].c;
const lootIc = d => d.t === 'w' ? (icoH(d.e.id) || '🗡️') : GTYPES[d.it.s][1];
const lootTxt = d => `${lootNm(d)} ${lootRn(d)} niv. ${lootLv(d)}`;
// valeur approchée d'une pièce pour CE cogneur (sans simulation : sert au tri automatique ; l'écran de tri affiche la vraie puissance ⚡)
function lootGv(b, it){ const sp = (RACES[raceOf(b)] || {}).sp === 'str', fa = sp ? null : stpAuto(b), w = sp ? { hp:0.6, str:1, agi:1, spd:1, mag:0.2 } : { hp:0.6, str:0.25 + 1.5*fa.str, mag:0.25 + 1.5*fa.mag, agi:0.25 + 1.5*(fa.agi || 0), spd:0.25 + 1.5*(fa.spd || 0) }, /* 02/01 (simulation n°7, 2 agents) : Agilité et Vitesse pèsent AUSSI selon le profil (un tank ne voit plus « ▲ Mieux » pour +11 Agilité) ; 31/12 : Force et Magie pèsent selon le profil du cogneur (des Brassards à Force ne sont plus « ▲ Mieux » pour un mage) */ g = gearPts(it, b); const L = b.lvl || 1, N = fmTyp(L); let v = 0; /* 01/01 (retour joueur : Force +5 et Vie −3 jugé « moins bien ») : chaque stat est jugée en % de la stat TYPIQUE du niveau (3 PV sur 65 pèsent peu face à +0,5 Force sur 6), puis pondérée par le profil */ for (const k in g) v += g[k]*(w[k] || 0)*N/Math.max(1, stpTyp(k, L)); return v*(it.set ? LT.sb + LT.sg*Math.min(5, gearOf(b).filter(x => x.set === it.set).length) : 1); }
/* 01/01 (agent mage) : avertissement quand la stat qui fait frapper l'arme est presque absente de ton build (un espon de Force pour un mage) */
function wWarn(b, id){ try { if (!b || !id || !SK[id] || !SK[id].dmg || !isWpn(id)) return ''; const k = wStatOf(id), fa = stpAuto(b), sh = fa[k] || 0; if (sh >= 0.13 || !hasHands(b) || !weaponsOf(b).length || weaponsOf(b).every(w => wStatOf(w) === k)) return ''; const NM = { str:'la Force', agi:'l’Agilité', spd:'la Vitesse', mag:'la Magie' }; return `<span class="ohd warnw" title="Cette arme frappe avec ${NM[k]}, que ton build n’utilise presque pas : elle sera peu efficace. Tes points de stats et tes cartes vont ailleurs.">⚠️ hors profil</span>`; } catch (_) { return ''; } }
/* 01/01 (agents) : RAISON du verdict de butin (info-bulle, au toucher) : les stats qui pèsent le plus, selon le profil du cogneur (Force/Magie suivent ses actions) */
function lootReason(b, d){ try { if (d.t !== 'g') return ''; const it = d.it, cur = (b.gear || {})[lootSlot(b, it)]; if (!cur) return ''; const sp = (RACES[raceOf(b)] || {}).sp === 'str', fa = sp ? null : stpAuto(b), w = sp ? { hp:0.6, str:1, agi:1, spd:1, mag:0.2 } : { hp:0.6, str:0.25 + 1.5*fa.str, mag:0.25 + 1.5*fa.mag, agi:0.7, spd:0.7 }, A = gearPts(it, b), C = gearPts(cur, b), L = b.lvl || 1, N = fmTyp(L), NM = { hp:'Vie', str:'Force', agi:'Agilité', spd:'Vitesse', mag:'Magie' };
  const rows = ['hp', 'str', 'agi', 'spd', 'mag'].map(k => [k, ((A[k] || 0) - (C[k] || 0))*(w[k] || 0)*N/Math.max(1, stpTyp(k, L)), (A[k] || 0) - (C[k] || 0)]).filter(r => Math.abs(r[2]) > 0.01);
  if (!rows.length) return 'Mêmes stats que ta pièce portée.'; rows.sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])); const top = rows[0], fm = k => k === 'str' || k === 'mag' ? ` (compte ${Math.round(w[k]*10)/10}× selon ton profil)` : '';
  return `Jugé selon ton profil : ${NM[top[0]]} ${top[2] > 0 ? '+' : ''}${sdv(top[0], top[2])}${fm(top[0])} pèse le plus${rows[1] ? ` ; ${NM[rows[1][0]]} ${rows[1][2] > 0 ? '+' : ''}${sdv(rows[1][0], rows[1][2])}${fm(rows[1][0])}` : ''}.`; } catch (_) { return ''; } }
function lootSlot(b, it){ const ks = Object.keys(GSLOT).filter(k => gtype(k) === it.s), g = b.gear || {}; return ks.find(k => !g[k]) || ks.slice().sort((x, y) => lootGv(b, g[x]) - lootGv(b, g[y]))[0]; }
const lootOwns = (b, id) => b.sk.some(k => isWpn(k) && wRoot(k) === wRoot(id)) || (b.ar || []).some(x => wRoot(x.id) === wRoot(id));
// vrai si le butin améliore ce que porte le cogneur (pièce plus forte dans l'emplacement visé ; arme plus rare que celle de même type ; arme d'un nouveau type quand une main est libre)
function lootBetter(b, d){
  if (d.t === 'g') { const it = d.it; if (!gearOk(b, it)) return false; const cur = (b.gear || {})[lootSlot(b, it)]; return !cur || lootGv(b, it) > lootGv(b, cur)*1.04; }
  const e = d.e; if (SK[e.id].evo || !hasHands(b) || b.lvl < wReq(e)) return false;
  if (wlOn(b)) { try { if (wWarn(b, e.id)) return false; /* arme hors profil (stat que ton build n'utilise pas) : jamais « meilleure » ni équipée d'office */ const k = lootKit(b, d); return k.o == null || k.n > k.o*1.03; } catch (_) {} }
  if (wqTarget(b, { t:'wq', id:e.id, q:e.q, l:e.l })) return true;
  return !lootOwns(b, e.id) && fitsH(b, e.id);
}
// arme équipée : la même racine en rareté supérieure REMPLACE l'arme portée (niveau, XP, potentiel, évolution et maîtrises conservés) ; sinon une main libre
function lootEquipW(b, e){
  if (!hasHands(b) || b.lvl < wReq(e)) return false;
  if (wqTarget(b, { t:'wq', id:e.id, q:e.q })) return wqSwap(b, { t:'wq', id:e.id, q:e.q, r:e.r, l:e.l, lv:e.lv, wx:e.wx, pu:e.pu });
  const t = e.id, has = k => b.sk.includes(k) || (b.ar || []).some(x => x.id === k), id = !has(t) ? t : !has(t + DUPW) && SK[t + DUPW] ? t + DUPW : null;
  if (!id) return false; if (famClash(b, id)) { /* 31/12 : une arme à une main d'une AUTRE famille remplace les armes à une main déjà portées (elles vont au râtelier) */ for (const k of weaponsEq(b).filter(x => oneH(x) && wcls(x) && (wcls(x) !== wcls(id) || wStatOf(x) !== wStatOf(id)))) wStash(b, k); }
  if (!fitsH(b, id)) { const dl = wDispl(b, { id }); if (!dl.length) return false; for (const k of dl) wStash(b, k); }
  if (!fitsH(b, id)) return false;
  b.sk.push(id); b.wq = Object.assign({}, b.wq); b.wr = Object.assign({}, b.wr); b.wq[id] = e.q; b.wr[id] = e.r != null ? e.r : 0.5; wSetIl(b, id, e.l); b.lv = Object.assign({}, b.lv); if ((e.lv || 1) > 1) b.lv[id] = e.lv; else delete b.lv[id];
  if (e.wx) b.wx = Object.assign({}, b.wx, { [id]:e.wx }); b.wp = Object.assign({}, b.wp); if (e.pu != null) b.wp[id] = e.pu; else delete b.wp[id];
  return true;
}
// l'arme équipée la plus faible dont le départ libère assez de mains pour la nouvelle
/* 31/12 (agent hybride) : TOUTES les armes qui partent au râtelier si on équipe e : arme à deux mains = tout ce qui occupe une main (armes et bouclier) ; arme à une main d'une autre famille/stat = celles qui entrent en conflit ; sinon la plus faible */
function wDispl(b, e){ if (fitsH(b, e.id)) return []; if (handsOf(e.id) === 2) return weaponsEq(b).slice(); const cl = weaponsEq(b).filter(x => oneH(x) && wcls(x) && (wcls(x) !== wcls(e.id) || wStatOf(x) !== wStatOf(e.id))); if (cl.length) { const rest = weaponsEq(b).filter(x => !cl.includes(x)), c2 = handsUsed(b) - cl.reduce((n, k) => n + handsOf(k), 0) + handsOf(e.id); if (c2 <= 2) return cl; return cl.concat(rest.filter(oneH).sort((x, y) => wDm(x, wq(b, x), 0.5) - wDm(y, wq(b, y), 0.5)).slice(0, 1)); } const w = lootWeakW(b, e); return w ? [w] : []; }
function lootWeakW(b, e){ const c = weaponsEq(b).filter(w => fitsH(b, e.id, w)); return c.sort((x, y) => wDm(x, wq(b, x), 0.5) - wDm(y, wq(b, y), 0.5))[0] || (famClash(b, e.id) ? weaponsEq(b).filter(oneH).sort((x, y) => wDm(x, wq(b, x), 0.5) - wDm(y, wq(b, y), 0.5))[0] || null : null); }
// enregistre un butin : équipé tout de suite s'il est meilleur (modes automatiques), sinon dans le coffre ; coffre plein : en attente. Jamais jeté, jamais recyclé tout seul.
// emplacement encore vide pour cet objet ? (pièce : aucun objet porté de ce type ; arme : une main libre pour un type pas encore porté, niveau suffisant)
const lootFree = (b, d) => d.t === 'g' ? gearOk(b, d.it) && !(b.gear || {})[lootSlot(b, d.it)] : !!(hasHands(b) && !SK[d.e.id].evo && b.lvl >= wReq(d.e) && !lootOwns(b, d.e.id) && !wqTarget(b, { t:'wq', id:d.e.id, q:d.e.q, l:d.e.l }) && fitsH(b, d.e.id) && wFreeOk(b, d.e.id));
/* 31/12 (agents gamers) : une arme tombée n'est équipée d'office que si le cogneur n'en porte aucune, ou si c'est une arme à UNE main de la même famille que l'arme portée (plus d'espadon / trident auto-équipés par un mage) ; sinon elle va au coffre, au joueur de choisir */
const wFreeOk = (b, id) => { const ws = weaponsEq(b).filter(k => k !== 'bouclier'); if (!ws.length) return true; return oneH(id) && ws.every(k => oneH(k) && wcls(k) && wcls(k) === wcls(id)); };
// « mieux en tout point » : pièce dont CHAQUE statistique est au moins égale à celle d'une pièce portée du même type (et une plus haute), ou emplacement vide ; arme : rareté supérieure de la même ou main libre
// ★ = l'objet FAIT MONTER la puissance ⚡ du cogneur s'il l'équipe (mesure par simulation, différée et mise en cache comme le ⚡ des cartes)
const lootStarKnown = (b, d) => { const c = LPW.get(d); return !!(c && c.k === pwrKey(b) && c.v > 0); };
const STARC = new WeakMap(); let starTok = 0;
function lootDelta(b, d){ const c = LPW.get(d); if (c && c.k === pwrKey(b)) return c.v; const v = lootPwD(b, d); LPW.set(d, { k:pwrKey(b), v }); return v; }
// après l'affichage de la fiche : repère (au plus 8 candidats, les plus prometteurs) les pièces / armes du coffre qui font monter ⚡ et pose l'étoile sur leurs cases et leurs cartes
function starScan(root, b){ return; /* 18/12 : plus de ⚡ : pas d'étoile mesurée */
  const tok = ++starTok, bin = lootBin(b).slice(), cand = [];
  for (const d of bin) { if (d.t === 'g') { if (!gearOk(b, d.it)) continue; const ks = Object.keys(GSLOT).filter(k => gtype(k) === d.it.s); let best = 0; for (const k of ks) { const cur = (b.gear || {})[k]; best = Math.max(best, cur ? lootGv(b, d.it) - lootGv(b, cur) : 1e3); } if (best > 0) cand.push({ d, sc:best }); }
    else if (lootBetter(b, d)) cand.push({ d, sc:1e4 + lootRank(d) }); }
  cand.sort((p, q) => q.sc - p.sc); const cnt = {}, todo = cand.filter(c => { const k = c.d.t === 'g' ? c.d.it.s : 'w'; cnt[k] = (cnt[k] || 0) + 1; return cnt[k] <= 2; }).slice(0, 20) /* 2 meilleurs candidats PAR type d'emplacement (avant : 8 au total, les emplacements à gros inventaire n'étaient jamais examinés) */, keys = new Set(), set = (sel, on) => root.querySelectorAll(sel).forEach(el => { const has = el.querySelector(':scope > .mqst, :scope > .lcst'); if (on && !has) { if (el.classList.contains('lcd')) { const t = el.querySelector('.lti'); if (t && !t.querySelector('.lcst')) t.insertAdjacentHTML('beforeend', '<i class="lcst" title="Fait monter ta puissance">★</i>'); } else { el.insertAdjacentHTML('afterbegin', '<span class="mqst" aria-hidden="true">★</span>'); el.classList.add('bet'); } } });
  const slotsOf = d => { if (d.t === 'g') return Object.keys(GSLOT).filter(k => gtype(k) === d.it.s).map(k => 'g:' + k); const hi = weaponsEq(b), two = hi.find(k => handsOf(k) === 2), hs = handSlots(b), e = d.e, out = [];
    if (wqTarget(b, { t:'wq', id:e.id, q:e.q, l:e.l })) { if (two && wRoot(two) === wRoot(e.id)) out.push('h:0'); else hs.forEach((k, i) => { if (k && wRoot(k) === wRoot(e.id)) out.push('h:' + i); }); } else { if (two) return out; hs.forEach((k, i) => { if (!k) out.push('h:' + i); }); } return out; };
  const step = () => { if (tok !== starTok) return; const d0 = todo.shift(); if (!d0) { STARC.set(b, keys); return; } const d = d0.d;
    try { if (lootDelta(b, d) > LVQ) { for (const k of slotsOf(d)) { keys.add(k); set(`.mqs[data-eq="${k}"]`, true); } for (const el of root.querySelectorAll('.lcd[data-lc]')) { const x = LCM.get(+el.dataset.lc); if (x && x.d === d) set('.lcd[data-lc="' + el.dataset.lc + '"]', true); } } } catch (_) {}
    setTimeout(step, 30); };
  setTimeout(step, 400);
}
function lootDom(b, d){
  if (d.t === 'w') return lootBetter(b, d);
  const it = d.it; if (!gearOk(b, it)) return false; const g = gearPts(it, b), ks = Object.keys(GSLOT).filter(k => gtype(k) === it.s);
  return ks.some(k => { const cur = (b.gear || {})[k]; if (!cur) return true; const c = gearPts(cur, b), all = new Set([...Object.keys(g), ...Object.keys(c)]); let up = false; for (const q of all) { const x = g[q] || 0, y = c[q] || 0; if (x < y - 1e-9) return false; if (x > y + 1e-9) up = true; } return up; });
}
function lootStore(b, d, auto){
  const rec = { d, how:'chest', b };
  if (d.t === 'g' && !st.lhint && !b.lauto && ((st.lseen = (st.lseen | 0) + 1) >= 10) && (b.lt || []).length >= 120) { st.lhint = 1; setTimeout(() => { try { lootHintSnack(b); } catch (_) {} }, 2500); } /* 18/12 : astuce unique après le 3e butin (conseil UX) */
  if (d.t === 'v') { rec.how = 'ev'; rec.ev = evGain(b, d.e); return rec; } // évolution d'arme : jamais au coffre
  if ((d.t === 'g' || (d.t === 'w' && wlOn(b))) && !auto && lootFree(b, d) && lootEquipD(b, d, rec)) { rec.how = 'equip'; rec.free = 1; return rec; } /* 19/12 (responsable) : une pièce sur un emplacement VIDE est équipée d'office (carte « Auto-équipé », sans boutons) */
  if (auto && lootBetter(b, d) && lootEquipD(b, d, rec)) { rec.how = 'equip'; rec.bt = !!auto; return rec; } /* 16/12 (responsable) : hors mode auto, plus rien n'est équipé d'office, même sur un emplacement vide : le joueur équipe lui-même (découverte de l'inventaire) */ // l'équipement automatique passe avant le rangement ; même hors mode auto, un objet dont l'emplacement est VIDE est équipé d'office (rien à comparer : on peut toujours le ranger depuis la carte)
  rec.how = lootPlace(b, d, true); return rec;
}
function lootEquipD(b, d, rec){
  if (d.t === 'w') { const was = lootOwns(b, d.e.id); if (!lootEquipW(b, d.e)) return false; try { if (wlOn(b)) { const fm = wcls(d.e.id), ts = b.sk.filter(k => (WT[k] && WT[k].rar > WTU.rmax && wtFits(d.e.id, k)) || (MSKF[k] && MSKF[k].includes(fm))); if (ts.length) setTimeout(() => toast(`⚔️ ${esc(b.name)} : +${ts.length} technique${ts.length > 1 ? 's' : ''} (${ts.map(k => (WT[k] || SK[k]).n).join(', ')})`), 300); } } catch (_) {} if (rec) rec.note = was ? 'remplace l’arme portée' : ''; return true; }
  const r = lootEquipG(b, d.it); if (r && rec) rec.sw = r; return !!r;
}
// la pièce remplacée rejoint le coffre (ou la file d'attente s'il est plein) : elle n'est jamais détruite
function lootEquipG(b, it){ if (!gearOk(b, it)) return null; const k = lootSlot(b, it), old = (b.gear || {})[k]; (b.gear ||= {})[k] = it; if (old) lootPlace(b, { t:'g', it:old }, true); return { k, old:old || null }; }
// point d'entrée : le butin d'UN adversaire vaincu (foe) = 1 objet, ou 2 avec LT.two de chance ; chaque objet est tiré puis rangé. Renvoie la liste des enregistrements ([] si rien).
// how : 'equip' | 'chest' | 'pend' | 'ev' | 'blocked'. Coffre ET file pleins : aucun tirage (donc rien de détruit), un seul enregistrement 'blocked'.
let LOOTSUM = null; // pendant une série automatique (⚡ jetons, routine) : résumé pour le bilan
const lootAutoOn = b => apRun || routineOn || !!(b && b.lauto); /* b.lauto : « tri automatique » choisi pour ce cogneur */
/* objet nettement moins bon que ce que le cogneur porte déjà (le tri automatique le recycle ; jamais un objet de rareté épique ou plus, de panoplie, ou verrouillé) */
function lootWorse(b, d){
  if (d.t === 'v' || lootQ(d) >= 3 || lootLocked(d)) return false;
  if (d.t === 'g') { const it = d.it; if (it.set || it.fxe || !gearOk(b, it)) return false; const cur = (b.gear || {})[lootSlot(b, it)]; return !!cur && lootGv(b, it) <= lootGv(b, cur)*0.98; }
  const e = d.e; return lootOwns(b, e.id) && !wqTarget(b, { t:'wq', id:e.id, q:e.q, l:e.l }); /* arme du même type déjà portée, d'une rareté au moins égale */
}
/* 28/12 : option « recycler les pièces strictement moins bonnes » : MÊME emplacement, aucune stat au-dessus de la pièce portée (une stat absente de la portée compte pour trop), au moins une en dessous ; jamais une panoplie ni un objet verrouillé. Si une stat monte (même en perdant ailleurs), c'est un choix : on garde. */
function lootDominated(b, d){
  if (!d || d.t !== 'g' || lootLocked(d)) return false; const it = d.it; if (it.set || it.fxe || !gearOk(b, it)) return false; /* une pièce à effet unique n'est jamais recyclée d'office */
  const cur = (b.gear || {})[lootSlot(b, it)]; if (!cur || cur.set) return false;
  const A = gearStats(it), C = gearStats(cur); let lower = false;
  for (const k of ['hp', 'str', 'agi', 'spd', 'mag']) { const x = A[k] || 0, y = C[k] || 0; if (x > y) return false; if (x < y) lower = true; }
  return lower;
}
/* 17/12 : rythme du butin des combats à jetons selon le niveau du cogneur : 0,6 objet par victoire sous le niv. 20 (0 ou 1), montée jusqu'à 1,25 au niv. 30 (1, ou 2 avec LT.two) */
const lootMean = L => L < 20 ? 0.6 : L < 30 ? 0.6 + 0.065*(L - 20) : 1 + LT.two;
const lootCount = b => { const m = lootMean(b ? b.lvl : 99), f = Math.floor(m); return f + (rnd() < m - f ? 1 : 0); };
/* 28/12 (responsable) : cas RARES à plus de butin : une victoire a 4 % de chances de « butin exceptionnel » (+2 objets), 15 % contre un adversaire Risqué (≤ 35 % de chances) ; seulement les combats à jetons */
const LTJ = { p:0.04, pr:0.15, n:2, m:0.3, mx:4 };
const lootJack = foe => { if (foe && foe.champ) return 2; if (foe && foe.jure && (foe.jw | 0) + 1 >= JURE_WINS) return 2; /* 02/01 : prime de la 3e victoire sur le rival juré : 2 objets en plus */ if (!(rnd() < (foe && foe.__p != null && foe.__p <= 0.35 ? LTJ.pr : LTJ.p))) return 0; let n = LTJ.n; while (n < LTJ.mx && rnd() < LTJ.m) n++; return n; }; /* 31/12 : le butin exceptionnel donne 2 objets en plus, 3 avec 30 %, 4 avec 9 % (3 au plus de plus) */
const lootXW = b => (WLOOT.on && b && hasHands(b) && rnd() < WLOOT.x) ? 1 : 0; /* tirage d'arme séparé (indépendant de l'équipement) */
const lootCount2 = () => rnd() < LT.two ? 2 : 1; /* Tour, boss, expéditions : toujours 1 ou 2 */
function lootGive(b, foe, n, pre){
  const out = []; if (!b || !st.roster.includes(b)) return out;
  if (WLOOT.on && hasHands(b) && !b.fw) { b.fw = 1; /* 1re victoire : une arme aléatoire tombe toujours et le cogneur commence avec (sauf s'il en a déjà une) */
    if (hasHands(b) && !weaponsOf(b).length && !(b.ar || []).length) { const L = Math.max(1, Math.min(Math.round((foe && foe.lvl) || b.lvl || 1), (b.lvl || 1) + 2)), e = weaponLoot(b, L), d = e ? { t:'w', e } : null, rec = d ? { d, how:'equip', b, free:1, first:1 } : null; if (rec && lootEquipD(b, d, rec)) out.push(rec); } }
  const xw = n != null || pre ? 0 : lootXW(b); for (let i = 0, N = n != null ? n : pre ? pre.length : foe && foe.champ ? 1 : lootCount(b) + lootJack(foe) + xw; i < N; i++) {
    let rec;
    if (!lootCanTake(b)) rec = { d:null, how:'blocked', b }; // coffre ET file pleins : aucun tirage, aucun objet créé (donc rien de détruit) ; le joueur est prévenu
    else { const d = pre && pre[i] ? pre[i] : lootDrop(b, foe, true, xw && i >= N - xw); if (!d) continue; rec = lootStore(b, d, lootAutoOn(b));
      if (b.lauto && rec.how === 'equip' && rec.sw && rec.sw.old) { const od = lootBin(b).find(x => x.t === 'g' && x.it === rec.sw.old); if (od && !od.it.set && lootQ(od) < 3 && !lootLocked(od)) { const r0 = lootRecycle(b, [od]); if (r0.n) { if (LOOTSUM) { const R = LOOTSUM.get(b) || { n:0, equip:0, chest:0, pend:0, blocked:0, evn:0, evu:0, evs:0 }; R.rc = (R.rc || 0) + 1; R.rcs = (R.rcs || 0) + r0.sh; LOOTSUM.set(b, R); } } } } /* tri automatique : la pièce remplacée est recyclée */
      if (b.lauto && rec.how === 'chest' && lootWorse(b, d)) { const nm = lootNm(d), r = lootRecycle(b, [d]); if (r.n) { if (LOOTSUM) { const R = LOOTSUM.get(b) || { n:0, equip:0, chest:0, pend:0, blocked:0, evn:0, evu:0, evs:0 }; R.rc = (R.rc || 0) + 1; R.rcs = (R.rcs || 0) + r.sh; LOOTSUM.set(b, R); } else toast(`♻️ ${nm} recyclé · +${r.sh} ✨`); continue; } }
      if (st.arw && rec.how === 'chest' && lootDominated(b, d)) { const nm = lootNm(d), r = lootRecycle(b, [d]); if (r.n) { st.arwN = (st.arwN | 0) + 1; st.arwS = (st.arwS | 0) + (r.sh | 0); if (LOOTSUM) { const R = LOOTSUM.get(b) || { n:0, equip:0, chest:0, pend:0, blocked:0, evn:0, evu:0, evs:0 }; R.rc = (R.rc || 0) + 1; R.arw = (R.arw || 0) + 1; R.rcs = (R.rcs || 0) + r.sh; LOOTSUM.set(b, R); } else toast(`♻️ ${nm} : moins bon partout, recyclé · +${r.sh} ✨`); continue; } }
      if (st.arc && rec.how === 'chest' && d.t !== 'v' && lootQ(d) === 0 && !lootLocked(d)) { lootRecycle(b, [d]); continue; } } // option du joueur (jamais par défaut) : les objets COMMUNS qui iraient au coffre sont recyclés tout de suite (éclats)
    if (LOOTSUM) { const R = LOOTSUM.get(b) || { n:0, equip:0, chest:0, pend:0, blocked:0, evn:0, evu:0, evs:0 }; if (rec.how === 'ev') R[rec.ev.how === 'new' ? 'evn' : rec.ev.how === 'up' ? 'evu' : 'evs']++; else { if (rec.how !== 'blocked') R.n++; R[rec.how]++; } LOOTSUM.set(b, R); }
    out.push(rec); if (rec.how === 'blocked') break;
  }
  return out;
}
// ⚡ d'un butin : écart de puissance si on l'équipe (null si impossible). Mesuré par simulation, comme pour les cartes.
function lootPwD(b, d){
  const c0 = potClone(b), c1 = potClone(b);
  if (d.t === 'g') { if (!gearOk(b, d.it)) return null; c1.gear = Object.assign({}, b.gear, { [lootSlot(b, d.it)]:d.it }); }
  else { c1.name = b.name; const e = d.e; if (SK[e.id].evo) return null; const w = lootOwns(b, e.id) ? null : (!fitsH(b, e.id) ? lootWeakW(b, e) : null); if (w) wStash(c1, w); if (!lootEquipW(c1, e)) return null; }
  return power(c1) - power(c0);
}
const LPW = new WeakMap(); // ⚡ déjà calculé pour un objet (valable tant que le cogneur ne change pas) : évite de refaire des centaines de combats à chaque affichage
const lootPd = (b, d) => { const id = 'pd' + (pdN++); pdQ.push([id, b, d, 3]); if (!pdT) pdT = setTimeout(pdRun, 40); return `<span class="pwc wait" id="${id}" title="Effet sur ta puissance : calcul en cours">⚡ …</span>`; };
/* verdict de tête de carte : comparé à la pièce portée sur le même emplacement, à partir du ⚡ mesuré (lootPwD : panoplies comprises) ; |Δ⚡| ≤ LVQ = équivalent (bruit de mesure ±1–2) ; pièce non évaluable = aucun verdict */
const LVQ = 2;
/* 18/12 : plus de ⚡ sur le butin : le verdict vient des statistiques (valeur de la pièce, ou rareté/main libre pour une arme) */
function lootCheap(b, d){ try { if (d.t === 'g') { const cur = (b.gear || {})[lootSlot(b, d.it)]; if (!cur) return 5; const x = lootGv(b, d.it) - lootGv(b, cur); return x > 0.001 ? 5 : x < -0.001 ? -5 : 0; } if (wlOn(b) && !SK[d.e.id].evo) { const k = lootKit(b, d); if (k.o != null && k.o > 0) { const r = k.n/k.o; return r > 1.03 ? 5 : r < 0.97 ? -5 : 0; } } return lootBetter(b, d) ? 5 : -5; } catch (_) { return 0; } }
function lootVerdictKind(b, d){
  if (d.t === 'g') { if (!gearOk(b, d.it)) return null; return (b.gear || {})[lootSlot(b, d.it)] ? 'cmp' : 'new'; }
  const e = d.e; if (!d.e || SK[e.id].evo || !hasHands(b) || b.lvl < wReq(e)) return null;
  if (wqTarget(b, { t:'wq', id:e.id, q:e.q, l:e.l })) return 'cmp';
  return !lootOwns(b, e.id) && fitsH(b, e.id) ? 'new' : 'cmp';
}
/* 16/12 : objet sur un emplacement LIBRE dont le gain est sous le bruit du ⚡ (petites stats de début de partie) : « ⚡ ▲ Petit gain » au lieu de « Puissance identique » (il ajoute forcément ses stats) */
const lootPwH = (b, d, v) => { let k = null; try { k = lootVerdictKind(b, d); } catch (_) {} return k === 'new' && v != null && v <= LVQ ? `<span class="pwc up sm" title="Emplacement libre : ces stats s’ajoutent aux tiennes. Le gain est encore trop petit pour bouger ta puissance affichée.">⚡ ▲ Petit gain</span>` : pwCmp(powerShown(b), v); };
function lootVerdict(b, d, dl, id){
  let k = null; try { k = lootVerdictKind(b, d); } catch (_) { k = null; }
  if (!k) return '';
  const ia = id ? ` id="${id}"` : '', num = '' /* sous le bruit de mesure (±2) : pas de chiffre, il contredirait « Équivalent » */, rs = lootReason(b, d), tip = rs ? ` title="${esc(rs)}"` : '';
  if (k === 'new') return `<span class="lcvd nw"${ia}${tip}>✚ Nouvel<span class="lcwd"> emplacement</span>${num ? ' ' + num : ''} <em class="lcad">· équipe-le</em></span>`;
  if (d.t === 'w' && d.e && wWarn(b, d.e.id)) return `<span class="lcvd eq"${ia} title="${esc('La stat qui fait frapper cette arme est presque absente de ton build : elle serait peu efficace.')}">＝ Hors profil</span>`; /* 02/01 : une arme dont la stat n'est pas la tienne n'est plus « ▲ Mieux » */
  if (dl == null) return id ? `<span class="ltb"${ia} hidden></span>` : '';
  let dom = false; try { dom = Math.abs(dl) <= LVQ && lootDom(b, d); } catch (_) {} /* sous le bruit de mesure mais mieux en tout point (aucune stat en baisse) : ▲ Mieux */
  const c = dom ? 'up' : Math.abs(dl) <= LVQ ? 'eq' : dl > 0 ? 'up' : 'dn';
  return `<span class="lcvd ${c}"${ia}${tip}>${c === 'eq' ? '＝ Équivalent' : c === 'up' ? '▲ Mieux' : '▼ Moins bien'}${num ? ' ' + num : ''}${c === 'up' ? ' <em class="lcad">· équipe-le</em>' : c === 'dn' ? ' <em class="lcad">· garde la tienne</em>' : ''}</span>`;
}
const lootPwBadge = (d, pm, b, it) => b && it ? lootVerdict(b, it, d) : (d == null || !d ? '' : `<span class="ltb${d < 0 ? ' dn' : ''}${Math.abs(d) < PWF ? ' sm' : ''}">${d > 0 ? '▲ ⚡ +' : '▼ ⚡ −'}${Math.abs(d)}</span>`);
// ligne discrète de fin de combat (aucune fenêtre) : « 📦 Butin : Épée rare niv. 9 · ⚡ +6 »
let TOURLOOT = []; // butins gagnés pendant un tournoi, un donjon, un boss ou la Tour : cartes de butin de l'écran de fin
const lootFoe = (b, foe) => { try { const r = lootGive(b, foe, lootCount2()); TOURLOOT.push(...r); return r; } catch (err) { console.error(err); return []; } }; // un adversaire vaincu = un tirage (1 ou 2 objets)
const LOOT_DUN = false; /* 17/12 (responsable) : plus de butin d'équipement dans les donjons ni les tournois (donjon = la compétence à faire évoluer ; tournoi = Renommée, XP et trophée) ; combats à jetons, boss, Tour, expéditions : inchangés */
/* 17/12 (responsable) : tournois = UNE pièce d'équipement par cogneur et par tournoi, à son niveau, rareté fixée par le tournoi (Q) et le parcours : champion Q, demi-finaliste Q−1, éliminé plus tôt Q−2 (plancher commun ; épique dès le niv. 6, légendaire dès le niv. 12). Rien d'autre n'est tiré pendant le tournoi. */
const tourQ = (b, Q) => { let q = Q; if (q >= 4 && (b.lvl || 1) < 12) q = 3; if (q >= 3 && (b.lvl || 1) < 6) q = 2; return q; };
const lootBeat = (xs, res, Q) => { if (!Q) return; for (const x of [].concat(xs)) { try {
  if (!res.champ || !x || !st.roster.includes(x) || !lootCanTake(x)) continue; /* 17/12 : prix au champion seulement */
  const q = prizeQ(x, ({ 2:10, 3:10, 4:15 }[Q] || 0)*(res.champ ? 1 : res.reached >= 2 ? 0.5 : 0), res.champ ? Math.max(0, Q - 2) : 0), d = { t:'g', it:gearMake(x, Math.max(1, x.lvl || 1), q) };
  TOURLOOT.push(lootStore(x, d, lootAutoOn(x))); } catch (err) { console.error(err); } } };
function lootRecLine(x, named){
  const nm0 = y => named ? esc(y.b.name) + ' · ' : '';
  const d = x.d, nm = named ? esc(x.b.name) + ' · ' : '', bi = st.roster.indexOf(x.b), open = `<button type="button" class="ltopen" data-loot="1" data-lb="${bi}">Ouvrir le coffre</button>`, N = lootN(x.b);
  if (x.how === 'blocked') return `<span class="ltl bad" style="--rc:#e06c5f"><span class="lti" aria-hidden="true">⛔</span><span class="ltt"><b>${nm}Coffre plein</b> : fais de la place pour reprendre du butin (${N} / ${LOOTCAP}, file d’attente ${lootNP(x.b)} / ${LOOTQ}). <span class="dim">Les prochains butins ne tombent plus.</span> ${open}</span></span>`;
  if (x.how === 'ev') { const e = x.d.e, g = x.ev, R = RAR[e.q], nm = wN(e.id, e.q), same = g.how === 'same', cur = evuOf(x.b, e.id);
    const t = g.how === 'new' ? `Évolution débloquée${g.act ? ' et activée' : ''}` : g.how === 'up' ? 'Évolution améliorée' : 'Évolution déjà débloquée à un niveau égal ou supérieur';
    return `<span class="ltl ev${same ? ' same' : ''}" style="--rc:${same ? '#8a7a6a' : R.c}"><span class="evrb">🧬 Évolution</span><span class="lti" aria-hidden="true">🧬</span><span class="ltt"><b>${nm0(x)}${t}</b> : <span style="color:${R.c}">${esc(nm)} ${R.n.toLowerCase()} niv. ${e.l}</span>${same && cur ? ` <span class="dim">· ta version : ${RAR[cur.q].n.toLowerCase()} niv. ${cur.l} · aucune place prise au coffre</span>` : g.how === 'up' && g.was ? ` <span class="dim">· avant : ${RAR[g.was.q].n.toLowerCase()} niv. ${g.was.l}</span>` : ' <span class="dim">· arbre 🧬 de l’arme</span>'}</span></span>`; }
  const how = { equip:'équipé', chest:'dans le coffre', pend:'en attente' }[x.how];
  const warn = x.how === 'pend' ? `<span class="ltw"><b>⏳ Butin en attente : ${esc(lootNm(d))}</b> — coffre plein (${N} / ${LOOTCAP}). ${open}</span>` : lootWarn(x.b) ? `<span class="ltw">📦 Coffre presque plein : ${N} / ${LOOTCAP}. ${open}</span>` : '';
  return `<span class="ltl${x.how === 'pend' ? ' pend' : ''}" style="--rc:${lootCol(d)}"><span class="lti" aria-hidden="true">${lootIc(d)}</span><span class="ltt"><b>${nm}Butin</b> : <span style="color:${lootCol(d)}">${esc(lootTxt(d))}</span> <span class="dim">· ${lootHd(d) ? lootHd(d) + ' · ' : ''}${how}</span>${x.how !== 'equip' && !chEvo(d) ? ' ' + lootPd(x.b, d) : ''}</span>${warn}</span>`;
}
// ---------- CARTE DE BUTIN (bilan de fin de combat, de tournoi, de donjon) ----------
// Chaque objet tombé est déjà DANS le coffre du cogneur (« Au coffre », par défaut) ; la carte permet de l'équiper tout de suite (l'ancienne pièce va au coffre) ou de le laisser au coffre. Rien ne bloque : on peut ignorer la carte.
// Une pile (plusieurs objets : 2 par adversaire au mieux, 3 salles d'un donjon, une équipe…) = cartes repliables, les meilleures ouvertes, les autres en lignes compactes.
const LCM = new Map(); let LCN = 0; // enregistrements affichés (par data-lc) : les boutons retrouvent leur objet
const lcReg = x => { if (!x.lc) { x.lc = ++LCN; } LCM.set(x.lc, x); if (LCM.size > 400) LCM.delete(LCM.keys().next().value); return x.lc; };
// peut-on équiper cet objet, et que remplace-t-il ? (texte court)
function lootEqInfo(b, d){
  if (d.t === 'g') { const it = d.it, cur = (b.gear || {})[lootSlot(b, it)], ok = gearOk(b, it);
    return { can:ok, sub:cur ? `↔ <span style="color:${GRAR[gQ(cur)].c}">${esc(gearName(cur))}</span> <span class="dim">niv. ${gearLv(cur)} · portée</span>` : '<span style="color:var(--ok,#7fd88a)">▲ Emplacement libre : ces stats s’ajoutent aux tiennes</span>' }; }
  const e = d.e, up = wqTarget(b, { t:'wq', id:e.id, q:e.q, l:e.l }), has = lootOwns(b, e.id), fits = fitsH(b, e.id), wl = !up && !has && !fits ? wDispl(b, e) : [], w = wl.length ? wl : null;
  return { can:hasHands(b) && b.lvl >= wReq(e) && !!(up || (!has && (fits || w))),
    sub:up ? `↔ ton ${esc(wN(up, wq(b, up)))} <span class="dim">(rareté supérieure)</span>` : has ? 'Même type déjà porté : garde-la au coffre' : w ? `↔ prend la place ${w.map(k => esc(dDe(k === 'bouclier' ? 'Bouclier' : wN(k, wq(b, k))))).join(' et ')} (au râtelier)` : fits ? 'Une main libre' : 'Mains pleines' };
}
// retire l'objet du coffre (ou de la file) : { from, i } pour le remettre à sa place si l'équipement échoue
function lootTake(b, d){ let L = lootBin(b), i = L.indexOf(d); if (i < 0) { L = b.lp || []; i = L.indexOf(d); } if (i < 0) return null; L.splice(i, 1); return { L, i }; }
function lootPutBack(b, d, t){ const L = t.L === b.lp ? lootPend(b) : lootBin(b); L.splice(Math.min(t.i, L.length), 0, d); }
// équipe un objet rangé (coffre ou file d'attente) : l'ancienne pièce / arme rejoint le coffre, jamais détruite ; false = impossible, rien ne bouge
function lootEquipBin(b, d, rec){
  const t = lootTake(b, d); if (!t) return false; let ok = false;
  if (d.t === 'g') ok = lootEquipD(b, d, rec);
  else { const e = d.e; if (!wqTarget(b, { t:'wq', id:e.id, q:e.q, l:e.l }) && !lootOwns(b, e.id) && !fitsH(b, e.id)) { for (const w of wDispl(b, e)) wStash(b, w); } ok = lootEquipW(b, e); if (ok) { try { if (wlOn(b)) { const fm = wcls(e.id), ts = b.sk.filter(k => (WT[k] && WT[k].rar > WTU.rmax && wtFits(e.id, k)) || (MSKF[k] && MSKF[k].includes(fm))); if (ts.length) setTimeout(() => toast(`⚔️ ${esc(b.name)} : +${ts.length} technique${ts.length > 1 ? 's' : ''} (${ts.map(k => (WT[k] || SK[k]).n).join(', ')})`), 300); } } catch (_) {} } }
  if (!ok) { lootPutBack(b, d, t); return false; }
  lootPump(b); return true;
}
// reprendre une pièce équipée depuis la carte : l'ancienne pièce revient en place, la nouvelle repart au coffre (une arme équipée ne se « déséquipe » pas d'un clic)
function lootUnequip(b, d, rec){
  if (rec.how !== 'equip' || d.t !== 'g' || !rec.sw || (b.gear || {})[rec.sw.k] !== d.it) return false;
  const old = rec.sw.old;
  if (old) { let L = lootBin(b), i = L.findIndex(x => x.t === 'g' && x.it === old); if (i < 0) { L = b.lp || []; i = L.findIndex(x => x.t === 'g' && x.it === old); } if (i < 0) return false; L.splice(i, 1); b.gear[rec.sw.k] = old; if (b.lp && !b.lp.length) delete b.lp; } else delete b.gear[rec.sw.k];
  rec.how = lootPlace(b, d, true); rec.sw = null; return true;
}
// ⚡ de la carte : calculé en différé (lootPd), comme au coffre ; en cache tant que le cogneur ne change pas
function lcPw(x){
  const b = x.b, d = x.d, cv = LPW.get(d), ca = cv && cv.k === pwrKey(b) ? cv : null;
  return { pw:'', badge:lootVerdict(b, d, lootCheap(b, d)) };
}
// corps d'une carte : emplacement remplacé, stats (▲ / ▼ face à la pièce portée), ⚡ (pw), boutons « Équiper » / « Au coffre »
function lcBody(x, pw){
  const b = x.b, d = x.d, eq = x.how === 'equip', ei = lootEqInfo(b, d), lock = b.lvl < lootReq(d), nm = esc(lootNm(d)), canBack = eq && d.t === 'g' && x.sw && !x.free;
  const chips = d.t === 'g' ? gearChips(d.it, eq ? null : (b.gear || {})[lootSlot(b, d.it)], 0, b) : lootStatChips(b, d);
  let scm = '', sbn = ''; if (d.t === 'g') { try { const sl0 = eq ? Object.keys(b.gear || {}).find(k => b.gear[k] === d.it) : lootSlot(b, d.it); if (sl0) sbn = setBanner(b, d.it, eq ? (x.sw && x.sw.old) : (b.gear || {})[sl0], sl0); } catch (_) {} } if (d.t === 'g' && d.it.set) { const sl = eq ? Object.keys(b.gear || {}).find(k => b.gear[k] === d.it) : lootSlot(b, d.it); if (sl) scm = setCmpHtml(b, d.it, eq ? (x.sw && x.sw.old) : (b.gear || {})[sl], sl); } else if (d.t === 'g' && !eq) { const sl = lootSlot(b, d.it), o = (b.gear || {})[sl]; if (o && o.set) scm = setCmpHtml(b, d.it, o, sl); }
  return `${sbn}<span class="small dim ltso">${eq ? (x.free ? '✚ Nouvel emplacement : pièce équipée automatiquement.' : x.sw && x.sw.old ? 'L’ancienne pièce est au coffre' : '') : ei.sub}</span><section class="lpn" style="--pc:#d9b45a"><h5 class="lph"><i aria-hidden="true">📊</i>Statistiques</h5>${chips}</section>${scm}<span class="ltpw">${pw || ''}</span>
    ${eq ? (canBack ? `<div class="lcbt" role="group" aria-label="Que faire de ${nm} ?"><button type="button" class="lcch back" data-lca="ch:${x.lc}">↩ Remettre au coffre</button>${x.sw.old && !lootLocked({ t:'g', it:x.sw.old }) ? `<button type="button" class="lcrc" data-lca="ro:${x.lc}" title="Recycler l’ancienne pièce en éclats de forge" aria-label="Recycler l’ancienne pièce : +${lootShards({ t:'g', it:x.sw.old })} éclats">♻️ Recycler l’ancienne · +${lootShards({ t:'g', it:x.sw.old })} ✨</button>` : ''}</div>` : '') : `<div class="lcbt${x.how === 'box' ? ' bx' : ''}" role="group" aria-label="Que faire de ${nm} ?"><button type="button" class="lceq${d.t === 'g' && ei.can && x.how !== 'box' && !(b.gear || {})[lootSlot(b, d.it)] ? ' lcmain' : ''}" data-lca="eq:${x.lc}" aria-pressed="false"${ei.can ? '' : ' disabled'}${!ei.can ? ` title="${esc(lootWhyG(b, d) || (lock ? 'Niveau ' + lootReq(d) + ' requis' : 'Impossible à équiper maintenant'))}"` : ''}>Équiper</button>${!ei.can && d.t === 'g' && lootWhyG(b, d) ? `<small class="eqwhy">🔒 ${esc(lootWhyG(b, d))}</small>` : ''}${d.t === 'g' && ei.can && x.how !== 'box' && (b.gear || {})[lootSlot(b, d.it)] && !lootLocked({ t:'g', it:(b.gear || {})[lootSlot(b, d.it)] }) ? `<button type="button" class="lceq lcer" data-lca="er:${x.lc}" title="Équiper cette pièce et recycler l’ancienne en éclats de forge" aria-label="Équiper et recycler l’ancienne pièce : +${lootShards({ t:'g', it:(b.gear || {})[lootSlot(b, d.it)] })} éclats">Équiper + ♻️ l’ancienne · +${lootShards({ t:'g', it:(b.gear || {})[lootSlot(b, d.it)] })} ✨</button>` : ''}${x.how === 'box' ? '' : `<button type="button" class="lcch" data-lca="ch:${x.lc}" aria-pressed="true">${x.how === 'pend' ? '⏳ En attente' : 'Au coffre'}</button>`}${lootLocked(d) ? '' : `<button type="button" class="lcrc" data-lca="rc:${x.lc}" title="Recycler en éclats de forge" aria-label="Recycler ${nm} : +${lootShards(d)} éclats">♻️ Recycler · +${lootShards(d)} ✨</button>`}</div>`}`;
}
/* verdict d'une pièce DÉJÀ équipée : face à l'ancienne pièce (⚡ connu si mesuré à l'équipement ; équipement automatique = forcément mieux) */
function lcEqVd(x){
  if (x.free) return '<span class="lcvd nw">✚ Auto-équipé</span>'; /* 29/12 : aussi pour une ARME équipée d'office (1re victoire) */
  if (x.d.t !== 'g' || !x.sw) return '';
  if (!x.sw.old) return '<span class="lcvd nw">✚ Nouvel<span class="lcwd"> emplacement</span></span>';
  const dl = x.dl; if (dl != null) { let dom = false; try { dom = Math.abs(dl) <= LVQ && lootDom(b, d); } catch (_) {} /* sous le bruit de mesure mais mieux en tout point (aucune stat en baisse) : ▲ Mieux */
  const c = dom ? 'up' : Math.abs(dl) <= LVQ ? 'eq' : dl > 0 ? 'up' : 'dn'; return `<span class="lcvd ${c}">${c === 'eq' ? '＝ Équivalent' : c === 'up' ? '▲ Mieux' : '▼ Moins bien'}</span>`; }
  return x.bt ? '<span class="lcvd up">▲ Mieux</span>' : '';
}
function lcCard(x, open){
  const b = x.b, d = x.d, col = lootCol(d), eq = x.how === 'equip', lock = b.lvl < lootReq(d), id = lcReg(x), w = open && !eq && !lock ? lcPw(x) : { pw:'', badge:'' };
  let rv = ''; if (!x.rv && !eq) { x.rv = 1; const q = lootQ(d); if (q >= 2) { rv = ' lcrv q' + (q >= 5 ? 3 : q) + (q >= 5 ? ' qset' : ''); if (q >= 3 && !reduce) setTimeout(() => { try { sfx(q === 4 ? 'rare' : 'pick'); if (q === 4) sfx('level'); } catch (_) {} }, 120); } } /* 01/01 : révélation de rareté (épique : lueur qui monte ; légendaire : lueur dorée + son), une seule fois par carte */
  x.pwOn = !!w.pw; const vd = eq ? lcEqVd(x) : lock ? '' : `<span class="lcpb">${w.badge || lootVerdict(b, d, null)}</span>`;
  return `<details class="lcd${rv}${eq ? ' eq' : ''}${x.how === 'pend' ? ' pend' : ''}${!eq && !lock && lootBetter(b, d) ? ' bet' : ''}" style="--rc:${col}" data-lc="${id}"${open ? ' open' : ''}><summary><span class="lti" aria-hidden="true">${lootIc(d)}${!eq && !lock && lootStarKnown(b, d) ? '<i class="lcst" title="Fait monter ta puissance">★</i>' : ''}</span><span class="lcn">${vd}<b style="color:${col}">${esc(lootNm(d))}</b><span class="chbd"><i class="chq" style="--qc:${col}">${esc(lootRN(d))}</i><i class="chl">niv. ${lootLv(d)}</i>${lootHd(d) ? `<i class="chl">✋ ${lootHd(d)}</i>` : ''}${d.t === 'w' ? wfChip(b, d.e.id) : ''}${lock ? `<i class="chl bad">niv. ${lootReq(d)} requis</i>` : ''}${eq ? '<i class="chl ok">✔ équipé</i>' : ''}</span></span><span class="lcv" aria-hidden="true">›</span></summary><div class="lcx">${lcBody(x, w.pw)}</div></details>`;
}
// la pile : groupée par cogneur quand il y en a plusieurs ; total ≤ 3 : tout ouvert ; sinon seules les 2 meilleures cartes sont ouvertes, le reste en lignes compactes (au-delà de 5 par cogneur : « voir les autres »)
function lootStackHtml(recs, o = {}){
  recs = (recs || []).filter(Boolean); if (!recs.length) return '';
  const items = recs.filter(x => x.d && x.how !== 'ev' && x.how !== 'blocked'), evs = recs.filter(x => x.how === 'ev'), bl = recs.filter(x => x.how === 'blocked');
  const by = new Map(); for (const x of items) { if (!by.has(x.b)) by.set(x.b, []); by.get(x.b).push(x); }
  const multi = by.size > 1 || !!o.named, nOpen = o.compact ? 0 : items.length, opens = new Set(items.slice().sort((p, q) => lootRank(q.d) - lootRank(p.d)).slice(0, nOpen));
  const blB = new Set(bl.map(x => x.b)), seenB = new Set();
  const grp = (b, xs) => { const bi = st.roster.indexOf(b), sorted = xs.slice().sort((p, q) => lootRank(q.d) - lootRank(p.d)), nb = x => o.fold && x.how === 'chest' && x.d && !lootBetter(b, x.d) && !lootLocked(x.d), head = o.compact ? sorted.slice(0, 5) : o.fold && sorted.some(x => !nb(x)) ? sorted.filter(x => !nb(x)) : sorted, more = o.compact ? sorted.slice(5) : o.fold && sorted.some(x => !nb(x)) ? sorted.filter(nb) : [], card = x => lcCard(x, opens.has(x));
    const warn = lootNP(b) ? `<div class="lcw pend"><span>⏳ ${lootNP(b)} en attente · coffre plein</span><button type="button" class="ltopen" data-loot="1" data-lb="${bi}">Ouvrir le coffre</button></div>` : lootWarn(b) ? `<div class="lcw"><span>📦 Coffre presque plein : ${lootN(b)} / ${LOOTCAP}</span><button type="button" class="ltopen" data-loot="1" data-lb="${bi}">Ouvrir le coffre</button></div>` : '';
    return `<div class="lcgp">${multi ? `<div class="lcg"><b>${esc(b.name)}</b><span>${xs.length} objet${xs.length > 1 ? 's' : ''} · 📦 ${lootN(b)}/${LOOTCAP}</span></div>` : ''}${head.map(card).join('')}${more.length ? `<details class="lcmore"><summary>${o.fold ? `${more.length} autre${more.length > 1 ? 's' : ''} : pas mieux pour ${esc(b.name)} (au coffre)` : `Voir les ${more.length} autres`}</summary>${more.map(card).join('')}</details>` : ''}${warn}</div>`; };
  const g = [...by].map(([b, xs]) => { seenB.add(b); return grp(b, xs); }).join('');
  const bk = bl.filter((x, i) => bl.findIndex(y => y.b === x.b) === i).map(x => lootRecLine(x, multi)).join('');
  const n = items.length, nEq = items.filter(x => x.how === 'equip').length;
  return `<section class="lcs" aria-label="Butin">${n ? `<div class="lch"><b>🎁 Butin</b><span>${n} objet${n > 1 ? 's' : ''}${o.compact ? '' : nEq === n ? (n > 1 ? ' · tous équipés' : ' · équipé') : nEq ? ` · ${nEq} équipé${nEq > 1 ? 's' : ''}` : ' · au coffre'}</span></div>` : ''}${g}${evs.map(x => lootRecLine(x, multi)).join('')}${bk}</section>`;
}
/* après un équipement / échange : les autres cartes du même écran se remettent à jour (une pièce remplacée repasse « au coffre » et reste actionnable ; une pièce reprise redevient « équipée ») et leur verdict est recalculé face à la pièce ACTUELLEMENT équipée */
function lcSync(b, ex){
  const gear = Object.values(b.gear || {}), inBin = it => lootBin(b).concat(b.lp || []).find(y => y.t === 'g' && y.it === it), seen = [];
  for (const [id, x] of LCM) { if (x === ex || x.b !== b || !x.d || x.d.t !== 'g' || !x.d.it || ['rec', 'ev', 'blocked'].includes(x.how)) continue;
    const on = gear.includes(x.d.it);
    if (x.how === 'equip' && !on) { const w = inBin(x.d.it); if (!w) continue; x.d = w; x.sw = null; x.how = lootBin(b).includes(w) ? 'chest' : 'pend'; seen.push(x); }
    else if (x.how !== 'equip' && on) { x.how = 'equip'; x.sw = null; seen.push(x); } }
  for (const [id, x] of LCM) { if (x === ex || x.b !== b || !x.d || ['rec', 'ev', 'blocked'].includes(x.how) || (x.how === 'equip' && !seen.includes(x))) continue;
    const el = document.querySelector(`.lcd[data-lc="${id}"]`); if (!el) continue; const op = el.open, tmp = document.createElement('div'); x.pwOn = false; tmp.innerHTML = lcCard(x, op); const nw = tmp.firstElementChild; el.replaceWith(nw); lootBind(nw); }
}
// boutons des cartes : « Équiper » (l'ancienne pièce va au coffre) / « Au coffre » ; ⚡ calculé à l'ouverture d'une carte repliée
/* 28/12 : nettoyage (fiche et coffre) : recycle les pièces du coffre strictement moins bonnes que la pièce portée ; 2 touches pour confirmer */
function invCleanClick(bt, after){
  const b = me(); if (!b || bt.disabled) return; const L = lootBin(b).filter(d => lootDominated(b, d)); if (!L.length) { toast('Rien à nettoyer.'); return; }
  if (bt.dataset.ok !== '1') { const h = bt.innerHTML; bt.dataset.ok = '1'; bt.innerHTML = `Confirmer : recycler ${L.length} pièce${L.length > 1 ? 's' : ''} · +${L.reduce((t, d) => t + lootShards(d), 0)} ✨`; bt.classList.add('conf'); setTimeout(() => { if (bt.isConnected) { bt.dataset.ok = ''; bt.innerHTML = h; bt.classList.remove('conf'); } }, 3500); return; }
  const r = lootRecycle(b, L); st.arwN = (st.arwN | 0) + r.n; st.arwS = (st.arwS | 0) + (r.sh | 0); save(); refresh(); toast(`🧹 ${r.n} pièce${r.n > 1 ? 's' : ''} moins bonne${r.n > 1 ? 's' : ''} recyclée${r.n > 1 ? 's' : ''} · +${r.sh} ✨`); if (after) after();
}
function lootBind(root){
  root.querySelectorAll('[data-invclean]').forEach(bt => bt.addEventListener('click', () => invCleanClick(bt)));
  [...(root.matches('.lcd') ? [root] : []), ...root.querySelectorAll('.lcd')].forEach(el => el.addEventListener('toggle', () => { const x = LCM.get(+el.dataset.lc); if (!el.open || !x || x.pwOn || x.how === 'equip' || x.b.lvl < lootReq(x.d)) return; x.pwOn = true; const w = lcPw(x), p = el.querySelector('.ltpw'), bb = el.querySelector('.lcpb'); if (p) p.innerHTML = w.pw; if (bb) bb.innerHTML = w.badge; }));
  root.querySelectorAll('[data-lca]').forEach(bt => bt.addEventListener('click', ev => { ev.preventDefault(); const [a, k] = bt.dataset.lca.split(':'), x = LCM.get(+k); if (!x || !st.roster.includes(x.b)) return; const b = x.b, d = x.d, el = bt.closest('.lcd');
    if (a === 'rc' && x.how !== 'equip') { if (lootLocked(d)) return; if (lootQ(d) >= 2 && bt.dataset.ok !== '1') { bt.dataset.ok = '1'; bt.innerHTML = `Confirmer · +${lootShards(d)} ✨`; setTimeout(() => { if (bt.isConnected) { bt.dataset.ok = ''; bt.innerHTML = `♻️ Recycler · +${lootShards(d)} ✨`; } }, 3000); return; }
      const r = x.how === 'pend' ? lootRecyclePend(b, d) : lootRecycle(b, [d]); if (!r.n) { toast('Impossible : l’objet a bougé.'); return; } x.how = 'rec'; const sc = scrollerOf(el), y = sc ? sc.scrollTop : 0; save(); refresh(); el.remove(); if (sc) sc.scrollTop = y; return; }
    if (a === 'ro' && x.how === 'equip' && x.sw && x.sw.old) { const L = lootBin(b).find(y => y.t === 'g' && y.it === x.sw.old), Pq = (b.lp || []).find(y => y.t === 'g' && y.it === x.sw.old), dd = L || Pq; if (!dd || lootLocked(dd)) { toast('Impossible : l’ancienne pièce a bougé.'); return; }
      const r = L ? lootRecycle(b, [dd]) : lootRecyclePend(b, dd); if (!r.n) { toast('Impossible : l’ancienne pièce a bougé.'); return; } x.sw = null; save(); refresh(); toast(`♻️ Ancienne pièce recyclée · +${r.sh} ✨`); }
    else if (a === 'er' && x.how !== 'equip' && x.sw && x.sw.old && gQ(x.sw.old) >= 2 && bt.dataset.ok !== '1') { /* 30/12 (agent guerrier) : recycler une pièce rare ou mieux demande une confirmation */ const old = bt.innerHTML; bt.dataset.ok = '1'; bt.innerHTML = `Confirmer : équiper + ♻️ ${esc(gearName(x.sw.old))} · +${lootShards({ t:'g', it:x.sw.old })} ✨`; setTimeout(() => { if (bt.isConnected) { bt.dataset.ok = ''; bt.innerHTML = old; } }, 3500); }
    else if ((a === 'eq' || a === 'er') && x.how !== 'equip') { const was = x.how; const c0 = LPW.get(d); x.dl = c0 && c0.k === pwrKey(b) ? c0.v : null; if (!lootEquipBin(b, d, x)) { toast('Impossible de l’équiper pour le moment.'); return; } x.how = 'equip'; checkAch({ b }); toast(`✅ ${lootNm(d)} équipé`);
      if (a === 'er' && x.sw && x.sw.old) { const L = lootBin(b).find(y => y.t === 'g' && y.it === x.sw.old), Pq = (b.lp || []).find(y => y.t === 'g' && y.it === x.sw.old), dd = L || Pq; if (dd && !lootLocked(dd)) { const r = L ? lootRecycle(b, [dd]) : lootRecyclePend(b, dd); if (r.n) { x.sw = null; toast(`✅ ${lootNm(d)} équipé · ♻️ ancienne recyclée · +${r.sh} ✨`); } } } }
    else if (a === 'ch' && x.how === 'equip') { if (!lootUnequip(b, d, x)) { toast('Impossible : l’ancienne pièce a bougé.'); return; } }
    else return;
    save(); refresh(); const tmp = document.createElement('div'); x.pwOn = false; tmp.innerHTML = lcCard(x, true); const nw = tmp.firstElementChild; el.replaceWith(nw); lootBind(nw); lcSync(b, x); const fb = nw.querySelector(a === 'eq' ? '.lcch' : '.lceq') || nw.querySelector('.lcch,.lceq'); if (fb) fb.focus({ preventScroll:true }); }));
}
// objets du coffre améliorant ce que porte le cogneur : équipés d'un coup (le remplacé revient au coffre)
const lootAutoEq = b => { let n = 0; for (const d of lootBin(b).slice()) if (lootBetter(b, d)) { const i = lootBin(b).indexOf(d); if (i < 0) continue; lootBin(b).splice(i, 1); if (lootEquipD(b, d)) n++; else lootBin(b).splice(i, 0, d); } lootPump(b); return n; };
// ---- croissance automatique : à chaque niveau gagné, les statistiques montent seules (plus de carte de statistique), selon le profil de la race ----
const growAmt = l => Math.max(LT.gmin, Math.round(l/LT.gdiv))*LT.grow*Math.min(1, LT.gr0 + (1 - LT.gr0)*Math.max(0, l - 10)/LT.gr1); // comme l'ancienne carte « +N » : +2 jusqu'au niveau 34, +4 au 56, +7 au 98
function lvGrow(b, from){
  if (!b || !(b.lvl > from)) return; if (st.roster && st.roster.includes(b)) for (const k of b.sk) if (handsOf(k) > 0 && SK[k].dmg && !(b.wl && b.wl[k] != null)) wSetIl(b, k, from); // une arme sans niveau d'objet (départ, ancienne sauvegarde) prend celui du cogneur avant la montée : elle ne suit plus
  const rc = RACES[raceOf(b)] || {}, w = Object.assign({ hp:1, str:1, agi:1, spd:1, mag:1 }, rc.sw || {}); for (const k of (rc.no || [])) w[k] = 0;
  const S = STATK.reduce((a, k) => a + (w[k] || 0), 0); if (!S) return; b.gf = b.gf || {}; if (b.mag == null) b.mag = b.str;
  for (let l = from + 1; l <= b.lvl; l++) { const pts = growAmt(l);
    for (const k of STATK) { if (!w[k]) continue; b.gf[k] = (b.gf[k] || 0) + pts*w[k]/S*(k === 'hp' ? 6 : 1); const dd = Math.floor(b.gf[k]); if (dd > 0) { b[k] = (b[k] || 0) + dd; b.gf[k] -= dd; } } }
}
// ---- coffre du cogneur (📦) : armes ET pièces. Filtres, tri, verrous, recyclage en éclats de forge, butin en attente. Aucune fenêtre n'oblige à l'ouvrir. ----
const lootCnt = b => lootN(b) + lootNP(b);
const lootSt = b => lootNP(b) ? 'pend' : lootFull(b) ? 'full' : lootWarn(b) ? 'warn' : '';
// bouton du coffre sur la fiche : toujours là, coloré quand il approche de la limite ou qu'un butin attend
const lootBtn = b => `<button type="button" class="btn-src ltbtn chbtn ${lootSt(b)}" data-loot="1" aria-label="Ouvrir le coffre : ${lootN(b)} objets sur ${LOOTCAP}${!lootCanTake(b) ? ', coffre plein : les prochains butins ne tombent plus' : lootNP(b) ? `, ${lootNP(b)} en attente` : lootWarn(b) ? ', presque plein' : ''}">📦 Coffre · <b>${lootN(b)} / ${LOOTCAP}</b>${!lootCanTake(b) ? ' · <span class="lfull">⛔ plein</span>' : lootNP(b) ? ` · ⏳ ${lootNP(b)} en attente` : lootWarn(b) ? ' · presque plein' : ''}</button>`;
// bandeau non bloquant en haut de l'arène : butin en attente (coffre plein) ou coffre qui approche de sa limite
const lootBanner = b => { if (!b || !st.roster.includes(b)) return ''; const bi = st.roster.indexOf(b);
  if (lootNP(b)) return `<button type="button" class="lpb pend" data-loot="1" data-lb="${bi}"><span class="lpi" aria-hidden="true">⏳</span><span class="lpt"><b>Butin en attente : ${esc(lootNm(b.lp[0]))}${lootNP(b) > 1 ? ` (+${lootNP(b) - 1})` : ''}</b><small>${lootNP(b) >= LOOTQ ? '⛔ Coffre et file pleins : les prochains butins ne tombent plus. ' : 'Coffre plein. '}<u>Ouvrir le coffre ›</u></small></span></button>`;
  if (lootWarn(b)) return `<button type="button" class="lpb warn" data-loot="1" data-lb="${bi}"><span class="lpi" aria-hidden="true">📦</span><span class="lpt"><b>Coffre presque plein : ${lootN(b)} / ${LOOTCAP}</b><small>Recycle ce qui ne te sert plus. <u>Ouvrir le coffre ›</u></small></span></button>`;
  return ''; };
const lootValid = d => !!d && ((d.t === 'g' && gearValid(d.it)) || (d.t === 'w' && !!d.e && typeof d.e.id === 'string' && !!SK[d.e.id] && ((SK[d.e.id].dmg && !SK[d.e.id].evo) || sEv(d.e.id)) && Number.isFinite(+d.e.q) && +d.e.q >= 0 && +d.e.q <= 4));
// le coffre part avec le cogneur (retraite, apothéose, suppression) : rien n'est partagé dans l'écurie
function lootRetire(b){ delete b.lt; delete b.lp; }
// DPS de toutes les armes tenues, avant / après avoir équipé ce butin (la paire compte : une arme à deux mains, deux armes à une main, arme + bouclier)
function lootKit(b, d){ const e = d.e, cw = b.sk.find(k => isWpn(k) && wRoot(k) === wRoot(e.id)); try { return { n:kitDps(kitWith(b, { id:e.id, wq:e.q, lv:e.lv || 1, wl:e.l }, cw)), o:kitDps(b) }; } catch (_) { return { n:wDps(b, e.id, e.q, e.lv || 1, e.l), o:null }; } }
function lootWhyG(b, d){ /* raison d'une pièce non équipable : niveau, puis prérequis de stat (texte court), sinon '' */
  try { if (!d || d.t !== 'g') return ''; const req = lootReq(d); if (b.lvl < req) return `Niveau ${req} requis (tu es niveau ${b.lvl})`; const it = d.it; if (it.req && b.stp && !reqMeet(reqTotNG(b), it.req)) { const T = reqTotNG(b), ks = Object.keys(it.req); return `Stat insuffisante : ${ks.map(k => `${GKEY[k]} ${sdv(k, it.req[k])} requis (tu as ${sdv(k, T[k] || 0)} hors équipement : il te manque ${sdv(k, it.req[k] - (T[k] || 0))})`).join(' + ')} · monte cette stat (points, cartes) pour l’équiper`; } } catch (_) {} return ''; }
function gearReqChip(b, it){ // D4 : prérequis de stat d'une pièce (✔ rempli / 🔒 manquant avec ce que tu as)
  try { if (!it || !it.req || !b.stp) return ''; const T = reqTotNG(b), ks = Object.keys(it.req), ok = reqMeet(T, it.req), txt = ks.map(k => `${GKEY[k]} ${sdv(k, it.req[k])}`).join(' + ');
    return `<span class="lts"><i class="greq ${ok ? 'ok' : 'no'}" title="Prérequis de stat (points + base, sans l’équipement) : une pièce non équipable reste au coffre">${ok ? '✔ Requiert ' : '🔒 Requiert '}${txt}${ok ? '' : ' (tu as ' + ks.map(k => sdv(k, T[k] || 0)).join(' + ')+' hors équipement' + ')'}</i></span>`; } catch (_) { return ''; } }
function wCmpHtml(b, d){ /* comparaison ligne à ligne de l'arme du butin avec l'arme portée : vert = mieux, rouge = moins bien, gris = identique */
  const e = d.e; if (!e || !SK[e.id] || !SK[e.id].dmg || SK[e.id].evo) return '';
  if (b.sk.includes(e.id) && (e.q || 0) === (wq(b, e.id) || 0) && (e.l || 1) === wIl(b, e.id)) return ''; /* c'est l'arme portée elle-même */
  const cw = b.sk.find(k => isWpn(k) && wRoot(k) === wRoot(e.id)) || weaponsEq(b).find(k => isWpn(k) && !isShield(k)); if (!cw) return '';
  const f1 = (x, n = 1) => String(+x.toFixed(n)).replace('.', ','), rows = [];
  const row = (lab, a, z, fa, fz, inv) => { const dd = z - a, cl = Math.abs(dd) < 1e-9 ? 'eq' : ((dd > 0) !== !!inv ? 'up' : 'dn'); rows.push(`<span class="wcr ${cl}"><span class="wcl">${lab}</span><span class="wca">${fa}</span><span class="wcx" aria-hidden="true">${cl === 'eq' ? '＝' : '→'}</span><b class="wcz">${fz}</b><span class="wcd">${cl === 'eq' ? '' : (dd > 0 ? '▲' : '▼')}</span></span>`); };
  const q0 = wq(b, cw) || 0, q1 = e.q || 0; row('Rareté', q0, q1, RAR[q0].n, RAR[q1].n); row('Niveau de drop', wIl(b, cw), e.l || 1, wIl(b, cw), e.l || 1);
  try { const kk = lootKit(b, d); if (kk.o != null) row('💥 DPS', kk.o, kk.n, Math.round(kk.o), Math.round(kk.n)); const c = kitWith(b, { id:e.id, wq:e.q, lv:e.lv || 1, wl:e.l }, cw), r = wStrikeAvg(c, e.id), r0 = wStrikeAvg(b, cw); if (r0 && Number.isFinite(r0.h) && Number.isFinite(r0.t)) { row('⚔️ Par coup', r0.h, r.h, f1(r0.h), f1(r.h)); row('⏱ Coups/s', 1/r0.t, 1/r.t, f1(1/r0.t, 2), f1(1/r.t, 2)); } } catch (_) {}
  const sa = wStatBon(cw, q0, wIl(b, cw)), sb = wStatBon(e.id, q1, e.l); for (const k of [...new Set([...Object.keys(sa), ...Object.keys(sb)])]) row(GKEY[k] || STATN[k] || k, sa[k] || 0, sb[k] || 0, sa[k] ? '+' + sdv(k, sa[k]) : '—', sb[k] ? '+' + sdv(k, sb[k]) : '—');
  return `<span class="wcmp" aria-label="Comparaison avec ton arme portée">${rows.join('')}</span>`;
}
function lootStatChips(b, d){
  if (d.t === 'w') { const e = d.e; const wsb = (WSB.on && SK[e.id].dmg && !SK[e.id].evo) ? Object.entries(wStatBon(e.id, e.q, e.l)).map(([k, v]) => `<i class="wsb" title="Bonus de stat de l’arme (rareté et niveau de drop)">+${sdv(k, v)} ${GKEY[k] || STATN[k]}</i>`).join('') : ''; if (!SK[e.id].dmg || SK[e.id].evo) return `<span class="lts"><i>${SK[e.id].dmg ? 'évolution d’arme' : 'évolution de sort'}</i></span>`;
    const kk = lootKit(b, d), n = kk.n, ex = wBon(b, e.id), isEq = b.sk.includes(e.id), o = isEq ? null : kk.o; /* 29/12 : arme déjà équipée (auto-équipée) : pas de comparaison avec elle-même */ // même écart ▲ / ▼ que le râtelier : DPS de toutes tes armes si tu l'équipes
    let hit = '', spd = ''; try { const cw = b.sk.find(k => isWpn(k) && wRoot(k) === wRoot(e.id)) || weaponsEq(b)[0], c = kitWith(b, { id:e.id, wq:e.q, lv:e.lv || 1, wl:e.l }, cw), r = wStrikeAvg(c, e.id), r0 = cw && SK[cw] ? wStrikeAvg(b, cw) : null, ok0 = !isEq && r0 && Number.isFinite(r0.h) && Number.isFinite(r0.t), f1 = (x, n = 1) => String(+x.toFixed(n)).replace('.', ','), dl1 = (d, n) => Math.abs(d) < Math.pow(10, -n)/2 ? '<i class="wdl eq">＝</i>' : `<i class="wdl ${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲ +' : '▼ −'}${f1(Math.abs(d), n)}</i>`;
      hit = `<span class="lpr" title="Dégâts moyens par coup (critiques comprises, sans esquive)">⚔️ <b>${f1(r.h)}</b> / coup${ok0 ? dl1(r.h - r0.h, 1) : ''}</span>`; spd = `<span class="lpr" title="Coups par seconde de jeu : plus c’est haut, plus l’arme frappe vite">⏱ <b>${f1(1/r.t, 2)}</b> /s${ok0 ? dl1(1/r.t - 1/r0.t, 2) : ''}</span>`; } catch (_) {}
    const cmp = wCmpHtml(b, d); if (cmp) return `<span class="lts">${wfPill(b, e.id)}${wWarn(b, e.id)}${cmp}${ex.slice(0, 2).map(t => `<i>${esc(t)}</i>`).join('')}</span>`;
    return `<span class="lts">${wfPill(b, e.id)}${wWarn(b, e.id)}<span class="lpr dpsc" title="DPS de toutes tes armes (les deux mains) si tu l’équipes ; la flèche compare avec ce que tu portes">💥 <b>${Math.round(n)}</b> DPS${o != null ? dlt(n - o) : ''}</span>${hit}${spd}${wsb}${ex.slice(0, 2).map(t => `<i>${esc(t)}</i>`).join('')}</span>`; }
  return gearReqChip(b, d.it) + gearChips(d.it, (b.gear || {})[lootSlot(b, d.it)], 0, b); // principales dorées, secondaires grises, ▲ / ▼ face à la pièce équipée du même emplacement
}
// ---- filtres et tri (état de la session, remis à zéro à chaque ouverture) ----
const CHS = { op:new Set(), fo:0, ax:0, q:-1, t:'all', lk:'all', lo:'', hi:'', so:'pw', st:'', n:20, cf:null };
const CHT = [['all', 'Tous les types'], ['w', '🗡️ Armes'], ['e', '🧬 Évolutions'], ['g', '🛡️ Pièces (toutes)'], ...Object.keys(GTYPES).map(k => ['g:' + k, GTYPES[k][1] + ' ' + GTYPES[k][0]])];
const CHSO = [['pw', '⚡ Meilleur pour ce cogneur'], ['dps', '💥 Armes : meilleur DPS'], ['set', '🧩 Panoplie (regrouper)'], ['rar', 'Rareté'], ['lvl', 'Niveau d’objet'], ...GST5.map(k => ['st:' + k, 'Valeur de ' + GKEY[k]])];
const CHSF = [['', 'Toutes les stats'], ...GST5.map(k => [k, 'a ' + GKEY[k]]), ...GST5.map(k => [k + '!', GKEY[k] + ' en principale'])]; // filtre par stat : présente (a Force) ou principale (Force en principale)
const chEvo = d => d.t === 'w' && !!SK[d.e.id].evo;
const lootRN = d => d.t === 'w' ? RAR[d.e.q].n : GRAR[gQ(d.it)].n;
function chMatch(d){
  if (CHS.q >= 0 && lootQ(d) !== CHS.q) return false;
  const t = CHS.t; if (t === 'w' && !(d.t === 'w' && !chEvo(d))) return false; if (t === 'e' && !chEvo(d)) return false; if (t === 'g' && d.t !== 'g') return false; if (t.startsWith('g:') && !(d.t === 'g' && d.it.s === t.slice(2))) return false;
  if (CHS.lk === 'on' && !lootLocked(d)) return false; if (CHS.lk === 'off' && lootLocked(d)) return false;
  if (CHS.ps) { if (d.t !== 'g' || !d.it.set) return false; const G = GSETS[d.it.set]; if (CHS.ps !== 'any' && CHS.ps !== d.it.set && CHS.ps !== 'y:' + G.sty) return false; }
  if (CHS.st) { if (d.t !== 'g') return false; const k = CHS.st.replace('!', ''), r = gearRows(d.it).find(x => x.k === k); if (!r || (CHS.st.endsWith('!') && !r.p)) return false; }
  const L = lootLv(d); if (CHS.lo !== '' && L < +CHS.lo) return false; if (CHS.hi !== '' && L > +CHS.hi) return false; return true;
}
const chActive = () => CHS.q >= 0 || CHS.t !== 'all' || CHS.lk !== 'all' || CHS.st !== '' || !!CHS.ps || CHS.lo !== '' || CHS.hi !== '';
// gain estimé SANS simulation (sert au tri) : écart relatif de valeur de la pièce, ou de DPS de l'arme, avec ce qu'elle remplacerait ; -9 = inutilisable pour l'instant. Le vrai ⚡ (simulé) s'affiche sur les cartes.
function lootEst(b, d){
  try {
    if (d.t === 'g') { if (!gearOk(b, d.it)) return -9; const cur = (b.gear || {})[lootSlot(b, d.it)], v = lootGv(b, d.it), c = cur ? lootGv(b, cur) : 0; return (v - c)/Math.max(1, c || v); }
    const e = d.e, W = SK[e.id]; if (W.evo || !W.dmg || !hasHands(b) || b.lvl < wReq(e)) return -9;
    const kk = lootKit(b, d), n = kk.n, o = kk.o || 0;
    return o ? (n - o)/o : (lootOwns(b, e.id) ? -0.5 : 0.3);
  } catch (_) { return -9; }
}
const chCompact = () => st.chv !== 'c'; // lot 4 : liste compacte par défaut ; st.chv = 'c' → cartes complètes (bascule mémorisée)
function chCard(b, d, key, mode, withPw){ // mode : 'c' (coffre) ou 'p' (en attente)
  const col = lootCol(d), req = lootReq(d), lock = b.lvl < req, better = mode === 'c' && lootBetter(b, d), g = d.t === 'g', whyG = lootWhyG(b, d), lk = lootLocked(d), evo = chEvo(d), sh = lootShards(d), N = lootN(b);
  const cv = LPW.get(d), ca = cv && cv.k === pwrKey(b) ? cv : null; let pw = '', badge = '';
  if (withPw && !lock && !evo) { badge = lootVerdict(b, d, lootCheap(b, d)); }
  let sub, eqb = '', setCh = '', setCmp = '';
  if (g && d.it.set) { const G = GSETS[d.it.set], sc = GSYC[G.sty], nW = gearOf(b).filter(x => x.set === d.it.set).length; setCh = `<i class="chset" style="--sc:${sc}" title="Panoplie ${esc(G.n)} · style ${GSTYN[G.sty]} : ${nW} pièce${nW > 1 ? 's' : ''} portée${nW > 1 ? 's' : ''} sur ${G.max || 8}">🧩 ${esc(G.n.replace(/^(du |de la |de l’|de )/, ''))} <b>${nW}/${G.max || 8}</b></i>`; }
  if (g) { const k = lootSlot(b, d.it), cur = (b.gear || {})[k]; setCmp = setCmpHtml(b, d.it, cur, k); sub = cur ? `Remplace : <span style="color:${GRAR[gQ(cur)].c}">${esc(gearName(cur))}</span> <span class="dim">${GRAR[gQ(cur)].n.toLowerCase()} · niv. ${gearLv(cur)}</span>` : 'Emplacement libre';
    if (mode === 'c') eqb = `<button type="button" class="${better ? 'go' : ''}" data-lq="eq:${key}"${whyG ? ` disabled title="Grisé : ${esc(whyG)}"` : ''}>${cur ? 'Échanger' : 'Équiper'}</button>${whyG ? `<small class="eqwhy">🔒 ${esc(whyG)}</small>` : ''}`; }
  else if (evo) { sub = SK[d.e.id].dmg ? 'Évolution d’arme : se place depuis l’arbre de l’arme (🧬 Source & évolutions)' : 'Évolution de sort : sert de source pour évoluer un sort (🧬 Forge)'; }
  else { const e = d.e, up = wqTarget(b, { t:'wq', id:e.id, q:e.q, l:e.l }), has = lootOwns(b, e.id), fits = fitsH(b, e.id), w = !up && !has && !fits ? lootWeakW(b, e) : null;
    sub = up ? `Remplace l’arme portée (${esc(wN(up, wq(b, up)))}, ${RAR[wq(b, up)].n.toLowerCase()}) : elle prend la place de l’ancienne et garde ses blocs, son niveau et son XP` : has ? (b.sk.some(k => isWpn(k) && wRoot(k) === wRoot(e.id)) ? 'Tu portes déjà une arme de ce type, au moins aussi bonne : garde celle-ci au coffre' : 'Une arme de ce type est au râtelier : équipe-la d’abord, ou garde celle-ci') : w ? `Mains pleines : prend la place ${esc(dDe(wN(w, wq(b, w))))} (qui va au râtelier)` : fits ? 'Une main est libre' : 'Mains pleines';
    const can = !lock && hasHands(b) && (up || (!has && (fits || w)));
    const why = can ? '' : lock ? `Niveau ${req} requis` : !hasHands(b) ? 'Ce cogneur n’a pas de mains' : has ? 'Tu as déjà cette arme ou mieux' : 'Mains pleines : aucune arme à remplacer';
    if (mode === 'c') eqb = `<button type="button" class="${better ? 'go' : ''}" data-lq="eq:${key}"${can ? '' : ` disabled title="Grisé : ${esc(why)}"`}>${up ? 'Remplacer' : w ? 'Prendre sa place' : 'Équiper'}</button>${can ? '' : `<small class="eqwhy">🔒 ${esc(why)}</small>`}`; }
  const rc = `<button type="button" class="chrc" data-lq="${mode === 'c' ? 'rc' : 'pr'}:${key}"${lk ? ' disabled title="Verrouillé : jamais recyclé"' : ''} aria-label="Recycler ${esc(lootNm(d))} : ${sh} éclats de forge"><span aria-hidden="true">♻️</span> <b>+${sh}</b> ✨</button>`;
  const rlb = (mode === 'c' || mode === 'p') && g && d.it.set ? `<button type="button" class="chrl" data-lq="rl:${mode === 'p' ? 'p' : ''}${key}" aria-label="Déposer ${esc(lootNm(d))} au Reliquaire partagé" title="Déposer au 🏺 Reliquaire : les autres cogneurs pourront le prendre">🏺</button>` : '';
  const lkb = `<button type="button" class="chlk${lk ? ' on' : ''}" data-lq="lk:${mode === 'c' ? key : 'p' + key}" aria-pressed="${lk}" aria-label="${lk ? 'Déverrouiller' : 'Verrouiller'} ${esc(lootNm(d))}" title="${lk ? 'Verrouillé : jamais recyclé. Toucher pour déverrouiller' : 'Verrouiller : ne sera jamais recyclé'}">${lk ? '🔒' : '🔓'}</button>`;
  const get = mode === 'p' ? `<button type="button" class="go" data-lq="pg:${key}"${N >= LOOTCAP ? ' disabled title="Libère une place"' : ''}>${N >= LOOTCAP ? 'Récupérer · coffre plein' : 'Récupérer'}</button>` : '';
  if (mode === 'c' && chCompact()) { /* lot 4 : mode liste compacte (une ligne par objet ; le détail se déplie au toucher). Mêmes boutons data-lq que la carte, jamais en double. */
    const can = !!eqb && !/ disabled/.test(eqb), main = (can ? eqb : rc).replace('>Prendre sa place<', '>Échanger<').replace(/^<button /, '<button title="Action rapide" '), rest = (can ? lkb + rc : lkb + eqb) + rlb;
    return `<details class="ltc ltk${g && d.it.set ? ' chsetc' : ''}${better ? ' bet' : ''}${lk ? ' chlkd' : ''}" style="--rc:${col}${g && d.it.set ? ';--sc:' + GSYC[GSETS[d.it.set].sty] : ''}" data-k="${key}"${CHS.op.has(d) ? ' open' : ''}><summary><span class="lti" aria-hidden="true">${lootIc(d)}</span>
      <span class="ltm"><b style="color:${col}">${esc(lootNm(d))}</b><span class="ltk2"><i class="chq" style="--qc:${col}">${esc(lootRN(d))} · niv. ${lootLv(d)}</i>${lock ? `<i class="chl bad">requis ${req}</i>` : ''}${lk ? '<i class="chl chlkb">🔒</i>' : ''}${setCh}${badge}</span></span><span class="ltkm">${main}</span><u class="ltkc" aria-hidden="true">›</u></summary>
      <div class="ltkb"><span class="small dim ltso">${sub}</span>${lootStatChips(b, d)}${setCmp}${pw ? `<span class="ltpw">${pw}</span>` : ''}<div class="lta">${rest}</div></div></details>`; }
  return `<div class="ltc${better ? ' bet' : ''}${lk ? ' chlkd' : ''}${g && d.it.set ? ' chsetc' : ''}" style="--rc:${col}${g && d.it.set ? ';--sc:' + GSYC[GSETS[d.it.set].sty] : ''}"><span class="lti" aria-hidden="true">${lootIc(d)}</span>
    <div class="ltm">${badge}<b style="color:${col}">${esc(lootNm(d))}</b><span class="chbd"><i class="chq" style="--qc:${col}">${esc(lootRN(d))}</i><i class="chl">niv. ${lootLv(d)}</i>${req > 1 && req >= b.lvl ? `<i class="chl${lock ? ' bad' : ''}">niv. ${req} requis</i>` : ''}${lk ? '<i class="chl chlkb">🔒 verrouillé</i>' : ''}</span>
    <span class="small dim ltso">${sub}</span>${setCh}${lootStatChips(b, d)}${setCmp}${pw ? `<span class="ltpw">${pw}</span>` : ''}</div>
    <div class="lta">${get}${eqb}${lkb}${rlb}${rc}</div></div>`;
}
function lootOpen(b, back, o = {}){
  if (!o.keep) { Object.assign(CHS, { op:new Set(), q:-1, t:o.type || 'all', lk:'all', st:'', ps:'', lo:'', hi:'', n:20, cf:null }); }
  lootPump(b);
  const L = lootBin(b), P = b.lp || [], bk = () => back ? back() : closeOv(), N = L.length, full = N >= LOOTCAP, warn = lootWarn(b), nm = esc(b.name);
  const est = new Map(); if (CHS.so === 'pw') for (const d of L) est.set(d, lootEst(b, d));
  const dpsM = new Map(); if (CHS.so === 'dps') for (const d of L) { let v = -1; if (d.t === 'w' && !SK[d.e.id].evo) { try { v = lootKit(b, d).n; } catch (_) { v = 0; } } dpsM.set(d, v); } /* tri par DPS de l'ensemble d'armes si on l'équipe ; pièces à la fin */
  const sv = CHS.so.startsWith('st:') ? CHS.so.slice(3) : null, svo = d => d.t === 'g' ? (gearPts(d.it, b)[sv] || 0) : -1; // tri par la valeur d'une stat : les pièces qui ne l'ont pas, puis les armes, à la fin
  const setO = d => d.t === 'g' && d.it.set ? Object.keys(GSETS).indexOf(d.it.set) : 99;
  const cmp = sv ? (x, y) => (svo(y) - svo(x)) || (lootRank(y) - lootRank(x)) : { set:(x, y) => (setO(x) - setO(y)) || (lootRank(y) - lootRank(x)), pw:(x, y) => (est.get(y) - est.get(x)) || (lootRank(y) - lootRank(x)), dps:(x, y) => (dpsM.get(y) - dpsM.get(x)) || (lootRank(y) - lootRank(x)), rar:(x, y) => lootRank(y) - lootRank(x), lvl:(x, y) => (lootLv(y) - lootLv(x)) || (lootQ(y) - lootQ(x)) }[CHS.so] || (() => 0);
  const view = L.map((d, i) => ({ d, i })).filter(x => chMatch(x.d)).sort((x, y) => cmp(x.d, y.d)), act = chActive();
  const nBet = L.filter(d => lootBetter(b, d)).length, nAll = L.filter(d => !lootLocked(d)).length, nFil = view.filter(x => !lootLocked(x.d)).length, domL = L.filter(d => lootDominated(b, d)), domSh = domL.reduce((t, d) => t + lootShards(d), 0), nLk = L.filter(lootLocked).length;
  const cnt = [0, 0, 0, 0, 0, 0]; for (const d of L) cnt[Math.min(5, lootQ(d))]++;
  const up = wUpgrades(b).length;
  const cfDs = CHS.cf ? (CHS.cf === 'all' ? L : view.map(x => x.d)).filter(d => !lootLocked(d)) : [], cfSh = cfDs.reduce((a, d) => a + lootShards(d), 0), cfHi = cfDs.filter(d => lootQ(d) >= 3 && lootQ(d) !== 5).length + cfDs.filter(d => lootQ(d) === 5).length, cfEv = cfDs.filter(chEvo).length, cfLk = (CHS.cf === 'all' ? L : view.map(x => x.d)).filter(lootLocked).length;
  const cf = CHS.cf ? `<div class="box chcf" role="alertdialog" aria-labelledby="chcft"><h3 id="chcft" style="margin:0 0 4px">♻️ ${CHS.cf === 'all' ? 'Tout recycler' : 'Recycler le filtre'}</h3>${cfDs.length ? `<p style="margin:0 0 6px"><b>${cfDs.length} objet${cfDs.length > 1 ? 's' : ''}</b> seront détruits. Tu gagnes <b class="chsx">✨ ${cfSh} éclat${cfSh > 1 ? 's' : ''} de forge</b>.</p>${cfHi || cfEv ? `<p class="small chwr" style="margin:0 0 6px">⚠️ ${[cfHi ? `dont ${cfHi} épique${cfHi > 1 ? 's' : ''}, légendaire${cfHi > 1 ? 's' : ''} ou de panoplie` : '', cfEv ? `${cfEv} évolution${cfEv > 1 ? 's' : ''} (utile${cfEv > 1 ? 's' : ''} pour évoluer)` : ''].filter(Boolean).join(' · ')}. Verrouille 🔒 ceux que tu veux garder.</p>` : ''}` : `<p style="margin:0 0 6px">Rien à recycler : ${cfLk ? 'tout est verrouillé' : 'aucun objet'}.</p>`}${cfLk ? `<p class="small dim" style="margin:0 0 6px">🔒 ${cfLk} objet${cfLk > 1 ? 's' : ''} verrouillé${cfLk > 1 ? 's' : ''} : gardé${cfLk > 1 ? 's' : ''}.</p>` : ''}<div class="row" style="gap:8px"><button type="button" id="chcfno">Annuler</button>${cfDs.length ? `<button type="button" id="chcfgo" class="danger">♻️ Recycler ${cfDs.length} · +${cfSh} ✨</button>` : ''}</div></div>` : '';
  const banner = full ? `<p class="chw full" role="alert"><b>⛔ Coffre plein.</b> Les nouveaux butins attendent en file (${P.length} / ${LOOTQ}) ; file pleine, plus rien ne tombe. Recycle pour faire de la place : rien n’est jamais jeté tout seul.</p>` : warn ? `<p class="chw warn" role="status"><b>⚠️ Coffre presque plein</b> (${N} / ${LOOTCAP}). À ${LOOTCAP}, le butin attend dans une file de ${LOOTQ}, puis s’arrête.</p>` : '';
  const pend = P.length ? `<div class="box chpend"><h3 style="margin:0 0 4px">⏳ Butin en attente <span class="dim small">${P.length} / ${LOOTQ}</span></h3><p class="small dim" style="margin:0 0 4px">${full ? 'Libère une place (recycle) : le premier entre tout seul. Tu peux aussi le recycler directement.' : 'Une place est libre : il entre dans le coffre.'}</p>${P.map((d, i) => chCard(b, d, i, 'p', false)).join('')}</div>` : '';
  const chips = [-1, 0, 1, 2, 3, 4, 5].map(q => `<button type="button" class="chc${CHS.q === q ? ' on' : ''}" data-chq="${q}" aria-pressed="${CHS.q === q}" style="--qc:${q < 0 ? 'var(--gold)' : GRAR[q].c}">${q < 0 ? 'Toutes' : GRAR[q].n}${q >= 0 ? ` <small>${cnt[q]}</small>` : ''}</button>`).join('');
  const sel = (id, lab, opts, v, wide) => `<label class="chf${wide ? ' chw2' : ''}"><span>${lab}</span><select id="${id}">${opts.map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const inChest = [...new Set(L.filter(d => d.t === 'g' && d.it.set).map(d => d.it.set))].sort((x, y) => Object.keys(GSETS).indexOf(x) - Object.keys(GSETS).indexOf(y)), psOpts = [['', 'Toutes les pièces'], ['any', '🧩 Toutes les panoplies'], ...Object.keys(GSTYN).map(y => ['y:' + y, '● Style ' + GSTYN[y]]), ...inChest.map(k => [k, '🧩 ' + GSETS[k].n + ' (' + GSTYN[GSETS[k].sty] + ')'])];
  const page = view.slice(0, CHS.n);
  openOv(`<div class="row hpg"><button type="button" id="ltback">← Retour</button><h2 id="ovt" style="margin:0">📦 Coffre de ${nm}</h2></div>
    <div class="box chs${full ? ' full' : warn ? ' warn' : ''}"><div class="chsh"><b class="chn">${N}<small> / ${LOOTCAP}</small></b><span class="chst">${full ? 'Plein' : warn ? 'Presque plein' : (LOOTCAP - N) + ' place' + (LOOTCAP - N > 1 ? 's' : '')}</span></div><span class="wjet chbar" aria-hidden="true"><i style="width:${Math.min(100, Math.round(N/LOOTCAP*100))}%;background:${full ? '#e06c5f' : warn ? '#e0a85f' : 'var(--gold)'}"></i><u></u></span>${banner}
      <div class="chfg"><span class="chsd" title="Tes éclats de forge (communs à tous tes cogneurs)"><span aria-hidden="true">✨</span> <b>${st.sh || 0}</b> éclat${(st.sh || 0) > 1 ? 's' : ''} de forge</span><button type="button" class="chhb" id="chhelp" aria-expanded="false" aria-controls="chnote" aria-label="Aide sur les éclats de forge">?</button><button type="button" class="chfrg" id="chfrg">⚒️ Forge</button><button type="button" class="chfrg chrel" id="chrel" title="Coffre partagé des pièces de panoplie">🏺 Reliquaire${(st.rel || []).length ? ` <b>${st.rel.length}</b>` : ''}</button></div>
      <p class="small dim chnote" id="chnote" hidden>✨ Pour la ⚒️ Forge (remonter, réorienter, rareté +1). Viennent du ♻️ recyclage et des 🗺️ Traversées. Réserve du joueur, commune à tous tes cogneurs ; gardée à la réincarnation (pas le coffre).</p></div>
    ${pend}
    <details class="box chfb"${CHS.fo || act ? ' open' : ''}><summary><b>🔎 Filtres et tri</b><span class="dim small">${view.length} objet${view.length > 1 ? 's' : ''}${act ? ' · filtres actifs' : ''}</span></summary><div class="chchips" role="group" aria-label="Filtrer par rareté">${chips}</div>
      <div class="chgrid">${sel('cht', 'Type', CHT, CHS.t)}${sel('chps', 'Panoplie', psOpts, CHS.ps || '')}${sel('chlk', 'Verrou', [['all', 'Tous'], ['on', '🔒 Verrouillés'], ['off', '🔓 Non verrouillés']], CHS.lk)}
        ${sel('chst', 'Stat', CHSF, CHS.st, 1)}${sel('chso', 'Trier par', CHSO, CHS.so, 1)}<label class="chf chlv"><span>Niveau d’objet</span><span class="chlr"><input id="chlo" type="number" inputmode="numeric" min="1" max="999" placeholder="min" value="${CHS.lo}" aria-label="Niveau d’objet minimum"><i aria-hidden="true">à</i><input id="chhi" type="number" inputmode="numeric" min="1" max="999" placeholder="max" value="${CHS.hi}" aria-label="Niveau d’objet maximum"></span></label></div>
      <p class="chlg dim"><i class="gp">principale</i> <i class="g2">secondaire</i> · <span class="up">▲</span>/<span class="dnx">▼</span> : écart avec la pièce équipée</p>
      <div class="chcount"><span><b>${view.length}</b> objet${view.length > 1 ? 's' : ''}${act ? ` sur ${N}` : ''}${nLk ? ` · 🔒 ${nLk}` : ''}</span>${act ? '<button type="button" id="chreset" class="chlink">Effacer les filtres</button>' : ''}</div></details>
    ${N || P.length ? `<div class="row ltbt"><button type="button" class="go" id="lteq"${nBet ? '' : ' disabled'}>⚡ Équiper les meilleurs${nBet ? ' (' + nBet + ')' : ''}</button>${up ? `<button type="button" id="chup">⬆️ Meilleures armes (${up})</button>` : ''}</div>` : ''}
    <details class="box chfb chax"${CHS.ax ? ' open' : ''}><summary><b>♻️ Recyclage et auto</b><span class="dim small">${b.lauto || st.arc || st.arw ? 'actif' : ''}</span></summary>${N || P.length ? `
      <div class="row ltbt chrcb"><button type="button" id="chrcf"${act && nFil ? '' : ' disabled'}>♻️ Recycler le filtre${act ? ' (' + nFil + ')' : ''}</button><button type="button" id="chrca"${nAll ? '' : ' disabled'}>♻️ Tout recycler (${nAll})</button></div>
      <div class="row ltbt chrcb"><button type="button" class="invclb" data-chclean="1"${domL.length ? '' : ' disabled'} title="Recycle les pièces du coffre moins bonnes sur TOUTES les stats que la pièce portée au même emplacement. Une stat meilleure = tu gardes. Jamais les panoplies ni les objets 🔒.">🧹 Nettoyer : retirer les moins bons${domL.length ? ` <b>(${domL.length} · +${domSh} ✨)</b>` : ''}</button></div>` : ''}
    <div class="row ltbt chtg"><button type="button" id="chauto" aria-pressed="${!!b.lauto}" title="Pour ${esc(b.name)} : équipe tout seul ce qui est mieux et recycle ce qui est moins bon (jamais les épiques et plus, les panoplies, ni les objets 🔒). Le reste va au coffre.">${b.lauto ? '✅' : '⬜'} 🤖 Tri auto</button><button type="button" id="charc" aria-pressed="${!!st.arc}" title="Les objets communs gagnés sont recyclés tout de suite en éclats (jamais les autres raretés)">${st.arc ? '✅' : '⬜'} ♻️ Auto communs</button><button type="button" id="charw" aria-pressed="${!!st.arw}" title="Une pièce du même emplacement qui est moins bonne sur TOUTES les stats que celle que tu portes est recyclée tout de suite. Si une stat est meilleure (même en perdant ailleurs), tu la gardes pour choisir. Jamais les panoplies ni les objets 🔒.">${st.arw ? '✅' : '⬜'} ♻️ Moins bons${st.arwN ? ` <span class="dim small">· ${st.arwN} recyclée${st.arwN > 1 ? 's' : ''} · +${st.arwS | 0} ✨</span>` : ''}</button></div></details>
    ${cf}
    ${page.length ? `<div class="chvw"><span class="small dim">Affichage</span><span class="chvs" role="group" aria-label="Affichage du coffre"><button type="button" data-chv="l" aria-pressed="${chCompact()}">☰ Liste</button><button type="button" data-chv="c" aria-pressed="${!chCompact()}">▦ Cartes</button></span></div>` : ''}
    ${page.length ? page.map(({ d, i }, n) => chCard(b, d, i, 'c', n < 10)).join('') + (view.length > page.length ? `<button type="button" class="ltbtn" id="chmore">Afficher ${Math.min(20, view.length - page.length)} de plus <span class="dim">(${view.length - page.length} restants)</span></button>` : '') + (page.length > 10 ? '<p class="small dim" style="text-align:center">⚡ exact calculé pour les 10 premiers objets affichés.</p>' : '') : `<div class="box chempty"><p style="margin:0 0 4px"><b>${N ? 'Aucun objet ne correspond aux filtres.' : 'Le coffre est vide.'}</b></p><p class="small dim" style="margin:0">${N ? 'Efface les filtres pour tout revoir.' : 'Chaque adversaire vaincu laisse 1 ou 2 objets : ils arrivent ici.'}</p></div>`}`, { esc:bk });
  ovc.querySelector('#ltback').addEventListener('click', bk);
  const again = (msg) => { save(); refresh(); const y = ovEl.scrollTop; lootOpen(b, back, { keep:true }); ovEl.scrollTop = y; if (msg) toast(msg); };
  ovc.querySelectorAll('[data-chq]').forEach(bt => bt.addEventListener('click', () => { CHS.q = +bt.dataset.chq; CHS.n = 20; CHS.cf = null; again(); }));
  for (const [id, k] of [['cht', 't'], ['chst', 'st'], ['chlk', 'lk'], ['chps', 'ps'], ['chso', 'so'], ['chlo', 'lo'], ['chhi', 'hi']]) { const el = ovc.querySelector('#' + id); if (el) el.addEventListener('change', () => { CHS[k] = el.value; CHS.n = 20; CHS.cf = null; again(); }); }
  const rs = ovc.querySelector('#chreset'); if (rs) rs.addEventListener('click', () => { Object.assign(CHS, { q:-1, t:'all', lk:'all', st:'', lo:'', hi:'', n:20, cf:null }); again(); });
  ovc.querySelectorAll('[data-chv]').forEach(bt => bt.addEventListener('click', () => { st.chv = bt.dataset.chv === 'c' ? 'c' : 'l'; again(); }));
  { const hb = ovc.querySelector('#chhelp'), hn = ovc.querySelector('#chnote'); if (hb && hn) hb.addEventListener('click', () => { hn.hidden = !hn.hidden; hb.setAttribute('aria-expanded', String(!hn.hidden)); }); }
  ovc.querySelectorAll('details.ltk').forEach(el => { el.addEventListener('toggle', () => { const d = L[+el.dataset.k]; if (d) el.open ? CHS.op.add(d) : CHS.op.delete(d); }); const sm = el.firstElementChild; sm.querySelectorAll('button').forEach(bt => bt.addEventListener('click', e => e.preventDefault())); });
  const mo = ovc.querySelector('#chmore'); if (mo) mo.addEventListener('click', () => { CHS.n += 20; again(); });
  const eq = ovc.querySelector('#lteq'); if (eq) eq.addEventListener('click', () => { const n = lootAutoEq(b); if (n) checkAch({ b }); again(n ? `⚡ ${n} objet${n > 1 ? 's' : ''} équipé${n > 1 ? 's' : ''}` : 'Rien à équiper'); });
  { const fb = ovc.querySelector('#chfrg'); if (fb) fb.addEventListener('click', () => frgOpen(b, () => lootOpen(b, back, { keep:true }))); }
  const upb = ovc.querySelector('#chup'); if (upb) upb.addEventListener('click', () => upgOpen(b, () => lootOpen(b, back, { keep:true })));
  { const ad = ovc.querySelector('details.chax'); if (ad) ad.addEventListener('toggle', () => { CHS.ax = ad.open ? 1 : 0; }); }
  { const fd = ovc.querySelector('details.chfb'); if (fd) fd.addEventListener('toggle', () => { CHS.fo = fd.open ? 1 : 0; }); }
  { const au = ovc.querySelector('#chauto'); if (au) au.addEventListener('click', () => { b.lauto = b.lauto ? 0 : 1; save(); again(b.lauto ? 'Tri automatique activé : mieux = équipé, moins bon = recyclé' : 'Tri automatique coupé'); }); }
  { const aw = ovc.querySelector('#charw'); if (aw) aw.addEventListener('click', () => { st.arw = st.arw ? 0 : 1; save(); again(st.arw ? 'Les pièces moins bonnes sur toutes les stats seront recyclées' : 'Recyclage des pièces moins bonnes coupé'); }); }
  { const ac = ovc.querySelector('#charc'); if (ac) ac.addEventListener('click', () => { st.arc = st.arc ? 0 : 1; again(st.arc ? 'Les communs seront recyclés automatiquement' : 'Recyclage automatique coupé'); }); }
  const f1 = ovc.querySelector('#chrcf'); if (f1) f1.addEventListener('click', () => { CHS.cf = 'filter'; again(); });
  { const cc = ovc.querySelector('[data-chclean]'); if (cc) cc.addEventListener('click', () => invCleanClick(cc, () => again())); }
  const f2 = ovc.querySelector('#chrca'); if (f2) f2.addEventListener('click', () => { CHS.cf = 'all'; again(); });
  if (CHS.cf) setTimeout(() => { const c = ovc.querySelector('.chcf'); if (c) { c.scrollIntoView({ block:'center' }); const nb = ovc.querySelector('#chcfno'); if (nb) nb.focus({ preventScroll:true }); } }, 60); /* QA-1 : la confirmation s'ouvrait hors écran */
  const no = ovc.querySelector('#chcfno'); if (no) no.addEventListener('click', () => { CHS.cf = null; again(); });
  const go = ovc.querySelector('#chcfgo'); if (go) go.addEventListener('click', () => { const r = lootRecycle(b, cfDs); CHS.cf = null; again(`♻️ ${r.n} objet${r.n > 1 ? 's' : ''} recyclé${r.n > 1 ? 's' : ''} · +${r.sh} ✨ éclats de forge`); });
  { const rb = ovc.querySelector('#chrel'); if (rb) rb.addEventListener('click', () => relOpen(b, () => lootOpen(b, back, { keep:true }))); }
  ovc.querySelectorAll('[data-lq]').forEach(bt => bt.addEventListener('click', () => { const [a, k] = bt.dataset.lq.split(':');
    if (a === 'rl') { const pp = k[0] === 'p', Q = pp ? P : L, d = Q[+(pp ? k.slice(1) : k)]; if (!d || d.t !== 'g' || !d.it.set) return; Q.splice(+(pp ? k.slice(1) : k), 1); (st.rel ||= []).push(d.it); if (pp && !Q.length) delete b.lp; lootPump(b); again(`🏺 ${lootNm(d)} déposé au Reliquaire`); return; }
    if (a === 'lk') { const d = k[0] === 'p' ? P[+k.slice(1)] : L[+k]; if (!d) return; lootLock(d, !lootLocked(d)); again(lootLocked(d) ? '🔒 Verrouillé : jamais recyclé' : '🔓 Déverrouillé'); return; }
    if (a === 'pg') { const d = P[+k]; if (!d || lootN(b) >= LOOTCAP) return; P.splice(+k, 1); lootBin(b).push(d); lootPump(b); again(`📦 ${lootNm(d)} entre dans le coffre`); return; }
    if (a === 'pr') { const d = P[+k]; if (!d) return; if (lootQ(d) >= 2 && bt.dataset.ok !== '1') { bt.dataset.ok = '1'; bt.innerHTML = `Confirmer · +${lootShards(d)} ✨`; setTimeout(() => { if (bt.isConnected) { bt.dataset.ok = ''; bt.innerHTML = `<span aria-hidden="true">♻️</span> <b>+${lootShards(d)}</b> ✨`; } }, 4000); return; } const r = lootRecyclePend(b, d); again(`♻️ ${lootNm(d)} recyclé · +${r.sh} ✨`); return; }
    const i = +k, d = L[i]; if (!d) return;
    if (a === 'rc') { if (lootLocked(d)) return; if (lootQ(d) >= 2 && bt.dataset.ok !== '1') { bt.dataset.ok = '1'; bt.innerHTML = `Confirmer · +${lootShards(d)} ✨`; setTimeout(() => { if (bt.isConnected) { bt.dataset.ok = ''; bt.innerHTML = `<span aria-hidden="true">♻️</span> <b>+${lootShards(d)}</b> ✨`; } }, 4000); return; } const r = lootRecycle(b, [d]); again(`♻️ ${lootNm(d)} recyclé · +${r.sh} ✨`); return; }
    if (a === 'eq') { L.splice(i, 1); let ok = false;
      if (d.t === 'g') ok = !!lootEquipG(b, d.it);
      else { const e = d.e; if (!wqTarget(b, { t:'wq', id:e.id, q:e.q, l:e.l }) && !lootOwns(b, e.id) && !fitsH(b, e.id)) { const w = lootWeakW(b, e); if (w) wStash(b, w); } ok = lootEquipW(b, e); }
      if (!ok) { L.splice(i, 0, d); toast('Impossible de l’équiper pour le moment.'); return; }
      lootPump(b); checkAch({ b }); again(`✅ ${lootTxt(d)} équipé`); } }));
}
// sauvegardes anciennes : une panoplie qui n'existe plus devient une pièce légendaire ordinaire
function gearClean(x){ if (x && x.set && !GSETS[x.set]) { delete x.set; x.q = 4; } return x; }
function statParts(b){
  const has = s => b.sk.includes(s), up = v => Math.max(v + 2, Math.ceil(v*1.5));
  const P = {}; for (const k of STATK) { const v = k === 'mag' && b.mag == null ? b.str : b[k]; P[k] = { base:v, total:v, parts:[] }; }
  const add = (k, id, v) => { if (v) { P[k].parts.push({ id, v }); P[k].total += v; } };
  if (typeof STP !== 'undefined' && STP.on) for (const k of STP.K) { const v = stpBonus(b, k); if (v) add(k, 'pts', v); } /* 30/12 : points de stats */
  if (!b.__xp && (b.lvl || 1) >= VOIE.L[0]) { const tot = {}; for (const L of VOIE.L) if ((b.lvl || 1) >= L) { const k = voieOf(b, L); tot[k] = (tot[k] || 0) + 1; } for (const k in tot) if (P[k]) { const v = P[k].total*VOIE.p*tot[k]; add(k, 'voie', k === 'hp' ? Math.round(v) : Math.round(v*10)/10); } } /* 02/01 : voies de niveau 5/10/15 */
  { const rc = RACES[raceOf(b)]; if (rc && rc.hpm) add('hp', raceOf(b), Math.round(P.hp.total*rc.hpm) - P.hp.total); if (rc && rc.spm) add('spd', raceOf(b), Math.round(P.spd.total*rc.spm) - P.spd.total); }
  const bl = id => lvOf(b, id), upL = (v, id) => v + Math.round((Math.max(v + 1 + bl(id), Math.ceil(v*UPG[id][bl(id) - 1])) - v)*rarM(id)); // +2 / ×1,5 au niveau 1, de plus en plus à chaque niveau
  if (has('pw_vigueur')) add('hp', 'pw_vigueur', Math.round(P.str.total*UPG.pw_vigueur[bl('pw_vigueur') - 1]*rarM('pw_vigueur')));
  if (has('hercule')) add('str', 'hercule', upL(P.str.total, 'hercule') - P.str.total);
  if (has('gaillard')) { const u = UPG.gaillard[bl('gaillard') - 1], hv = 1 + (u - 1)*0.55; add('str', 'gaillard', Math.round((Math.max(P.str.total + 1 + bl('gaillard'), Math.ceil(P.str.total*u)) - P.str.total)*rarM('gaillard'))); add('hp', 'gaillard', Math.round((Math.max(P.hp.total + 4 + 2*bl('gaillard'), Math.round(P.hp.total*hv)) - P.hp.total)*rarM('gaillard'))); }
  if (has('arcane')) add('mag', 'arcane', upL(P.mag.total, 'arcane') - P.mag.total);
  if (has('felin')) add('agi', 'felin', upL(P.agi.total, 'felin') - P.agi.total);
  if (has('vif')) add('spd', 'vif', upL(P.spd.total, 'vif') - P.spd.total);
  if (has('premier') && bl('premier') > 1) add('spd', 'premier', bl('premier') - 1);
  if (has('colosse')) add('hp', 'colosse', Math.round((Math.max(P.hp.total + 6 + 4*bl('colosse'), Math.round(P.hp.total*UPG.colosse[bl('colosse') - 1])) - P.hp.total)*rarM('colosse')));
  if (has('immortel')) {
    const Li = bl('immortel') - 1;
    add('hp', 'immortel', Math.round(P.hp.total*UPG.immortel[Li]) - P.hp.total);
    for (const [k, f] of [['str',0.9],['agi',0.9],['spd',0.7],['mag',0.9]]) add(k, 'immortel', Math.max(1, Math.round(P[k].total*(f + (k === 'spd' ? 0.05 : 0.03)*Li))) - P[k].total);
  }
  for (const id of b.sk) { const v = SK[id]; if (v && v.bon) { const m = (1 + 0.5*(bl(id) - 1))*DUNSB*rarRel(b, id); for (const k in v.bon) add(k, id, Math.round(v.bon[k]*m)); } } // cartes de donjon : bonus de caractéristiques
  if (b.rk) for (const id of b.sk) { const c = gCat(id), pk = c && gPicks(b, id); if (!pk) continue; if (c === 'w' && SK[id].prof) { for (let i = 0; i < pk.length; i++) { const e = wmEff(id, i, pk[i]); if (e && e.st) for (const k in e.st) add(k, id, Math.max(1, Math.round(e.st[k]*mastSc(b)*mqM(b, id)))); } continue; } const sc = mastSc(b)*mqM(b, id), q1 = Math.max(1, Math.round(sc)); for (const ch of pk) { if (ch === 'a') { if (c === 'p' || c === 'u') add('hp', id, Math.round(12*sc)); } else if (c === 's') { add('mag', id, q1); add('spd', id, q1); } else if (c === 'p') { add('str', id, q1); add('agi', id, q1); } else if (c === 'u') { add('str', id, q1); add('mag', id, q1); } else { add('str', id, q1); add('spd', id, q1); } } }
  { const cum = {}, prv = {}, T = 1 + gMulE(b); // équipement : anciennes pièces = points fixes ; pièces v2 = % de la stat de base du cogneur, cumulés sur tout l'équipement et arrondis sur la somme (jamais pièce par pièce), au moins +1 par stat présente
    for (const it of gearOf(b)) { gearClean(it); const g = gearStats(it);
      for (const k in g) { if (!P[k]) continue; if (!it.g || it.fx) { if (it.fx) { cum[k] = (cum[k] || 0) + g[k]*T; const r2 = k === 'hp' ? Math.round(cum[k]) : Math.round(cum[k]*10)/10; add(k, 'g:' + it.s, Math.round((r2 - (prv[k] || 0))*10)/10); prv[k] = r2; } else add(k, 'g:' + it.s, Math.round(g[k]*T)); continue; } cum[k] = (cum[k] || 0) + g[k]/100*P[k].base*T; const r = Math.max(cum[k] > 0 ? 1 : 0, Math.round(cum[k])); add(k, 'g:' + it.s, r - (prv[k] || 0)); prv[k] = r; } } }
  for (const g of gearSets(b)) { const o = GSETS[g.k].b[g.tier - 1]; for (const k in o) if (P[k]) add(k, 'g:set', Math.max(1, Math.round(o[k]*(1 + gMulS(b))))); }
  if (WSB.on && (!b.__xp || b.__rl)) for (const id of b.sk) { if (!isWpn(id) || isShield(id) || !SK[id].dmg) continue; const wb = wStatBon(id, wq(b, id), wIl(b, id)); for (const k in wb) if (P[k]) add(k, 'w:' + id, wb[k]); } /* 31/12 : stats des armes (butin) */
  if (SPAL.on && (!b.__xp || b.__rl)) for (const k of SPAL.K) { const f = palBonus(P[k].total*SDS); if (f > 0) add(k, 'pal', Math.round(P[k].total*f*10)/10); } /* 31/12 : paliers de stats (affichage ×10 : 25/50/100/150 → +5/+8/+12/+15 %) */
  return P;
}
function archBonus(b){ if (!b || b.__xc || !b.sk || typeof ARCH === 'undefined') return 0; let best = 0; for (const k in ARCH) { let n = 0; for (const [id] of ARCH[k].cards) if (b.sk.includes(id)) n++; if (n > best) best = n; } return best >= 5 ? 0.12 : best >= 3 ? 0.06 : 0; } /* 21/12 : bonus de synergie d'archétype pour les cogneurs sans classe (3 cartes du même archétype +6 %, 5 cartes +12 % PV/Force/Magie) */
function eff(b){ const P = statParts(b), m = 1 + archBonus(b); return { str:m > 1 ? Math.round(P.str.total*m) : P.str.total, agi:P.agi.total, spd:P.spd.total, hp:m > 1 ? Math.round(P.hp.total*m) : P.hp.total, mag:m > 1 ? Math.round(P.mag.total*m) : P.mag.total }; }
// puissance des sorts : la Magie, sauf pour les races physiques (orc, golem) dont les techniques utilisent la Force
const SPLV = 1.0; /* les sorts suivent le niveau : jusqu'à +100 % de puissance entre les niveaux 45 et 90 (au-delà, les coups d'arme équipée les écrasaient) */
const SPLK = { L0:45, L1:90, v:SPLV, h:1.3, cap:3.5 }; // h > 0 : les sorts suivent le coup d'arme (hitLv^h, plafond cap) au lieu de la rampe L0-L1 (avant v1.525 : un sort valait la moitié d'un coup d'arme au niv. 50) // rampe de SPLV (niveaux) ; v = SPLV (réglable)
const SPLO = { a:0.8, L1:40 }; /* D8 : sorts plus forts aux bas niveaux (×1,6 au niv. 1 → ×1 au niv. 30) : avec une arme dès la 1re victoire, un deck de sorts perdait 25-35 pts aux niv. 5-12 */
const spwOf = (f, e) => (1 + SPLO.a*Math.max(0, (SPLO.L1 - (f.lvl || 1))/(SPLO.L1 - 1)))*((RACES[raceOf(f)] || {}).sp === 'str' ? e.str : e.mag)*(1 + bst(f, 's'))*(f.__xc && typeof trvMs === 'function' ? trvMs(f) : 1)*(f.sk && f.sk.includes('r_cond') ? 1 + upv(f, 'r_cond') : 1)*(f.sk && f.sk.includes('concentr') ? 1 + upv(f, 'concentr') : 1)*(SPLK.h ? Math.min(SPLK.cap || 99, Math.pow(hitLv(f.lvl || 1), SPLK.h)) : 1 + SPLK.v*Math.max(0, Math.min(1, ((f.lvl || 1) - SPLK.L0)/(SPLK.L1 - SPLK.L0))));
const msWR0 = f => { /* 22/12 : sorts « martiaux » (ms) : leurs dégâts suivent l'ARME portée (la plus forte des armes, 2 mains ×W2K) par rapport à une épée commune neutre ; mains nues = ×0,5 */
  let r = 0.5; try { const ws = weaponsOf(f); if (ws.length) { let wd = 0; for (const w of ws) { const r0 = wRoot(w); wd = Math.max(wd, wDmg(f, w)*(SK[r0] && SK[r0].two && r0 !== 'poingam' ? W2K : 1)); } const ref = wDmg({ lvl:f.lvl, sk:[], wq:{}, lv:{}, wp:{} }, 'epee'); r = ref > 0 ? Math.max(0.5, Math.min(1.8, wd/ref)) : 1; } } catch (_) { r = 1; }
  return r; };
const msWR = f => { let k = ''; try { const ws = weaponsOf(f); for (const w of ws) k += w + ':' + ((f.wq && f.wq[w]) || 0) + ':' + ((f.wl && f.wl[w]) || 0) + ':' + ((f.wp && f.wp[w]) || 0) + ','; } catch (_) {} k += '|' + f.lvl; const c = f.__msc; if (c && c.k === k) return c.v; const v = msWR0(f); try { Object.defineProperty(f, '__msc', { value:{ k, v }, writable:true, enumerable:false, configurable:true }); } catch (_) {} return v; };
const spw = a => spwOf(a.f, a.s); const spwM = (a, F) => F && F.ms ? spwOf(a.f, Object.assign({}, a.s, { mag:msVal(a.s, a.f) }))*msWR(a.f) : F && F.hy ? spwOf(a.f, Object.assign({}, a.s, { mag:(msVal(a.s, a.f) + a.s.mag)/2*HY.k }))*Math.sqrt(msWR(a.f)) : spw(a); // sorts « martiaux » (ms) : puissance = Force seule (30/12)
const spx = a => { const r = RACES[raceOf(a.f)]; return r && r.spx ? 1 + (r.spx - 1)*Math.max(0, Math.min(1, ((a.f.lvl || 1) - 30)/30)) : 1; }; /* sorts de race : bonus de puissance qui monte du niveau 30 au niveau 60 (les races de mêlée voyaient leurs sorts décrocher) */
const maxHp = b => eff(b).hp;
// Au-delà du niveau 50 seulement : le coût monte doucement (×1,25 au niveau 60, ×2,25 au niveau 100). Avant : inchangé.
const xpBase = l => l <= 50 ? l + 2 : l + 2 + Math.round((l - 50)*(l + 2)/40);
// au-dessus du niveau 20, chaque niveau coûte de plus en plus cher (jusqu’à ×1,5 vers le niveau 27) ; compensé par ×1,5 d’XP de combat dès le niveau 20
const xpNeed = l => Math.round(xpBase(l)*(l <= 20 ? 1 : 1 + Math.min(0.5, (l - 20)*0.07)));
// XP selon l'écart de niveau : battre plus fort rapporte plus, taper sur plus faible ne rapporte presque rien
// Adversaires calibrés sur une courbe fixe par niveau : ils sont ajustés contre trois cogneurs de référence du même niveau,
// et non contre le cogneur du joueur. Un cogneur au-dessus de la moyenne gagne donc davantage, y compris contre les niveaux supérieurs.
const REFM = new Map();
function refMates(lvl, rc = 0){ // cogneurs de référence : MÊME nombre de vies que le cogneur (décision du 14/12 ; avant : vies au hasard dès le niv. 50 → rivaux bien trop forts pour une 1re vie)
  const key = lvl + ':' + rc; if (!REFM.has(key)) { const orig = Math.random, L = []; try { for (let i = 0; i < 3; i++) { Math.random = seeded(hash('refmate' + lvl + ':' + i)); L.push(makeRival(lvl, undefined, rc)); } } finally { Math.random = orig; } REFM.set(key, L); }
  return REFM.get(key);
}
function* calibrateRefG(refs, r, target){
  const q = function* (c) { let a = 0; for (const m of refs) a += yield* quickPG(m, c, 6); return a/refs.length; };
  let best = r, bd = Math.abs((yield* q(r)) - target), lo = 0.5, hi = CAL.refHi;
  for (let it = 0; it < (CAL.refHi > 2 ? 6 : 5) && bd > 0.08; it++) {
    const m = CAL.refHi > 2 ? Math.sqrt(lo*hi) : (lo + hi)/2, c = scaleRival(r, m), v = yield* q(c), d = Math.abs(v - target);
    if (d < bd) { bd = d; best = c; }
    if (v > target) lo = m; else hi = m;
  }
  return best;
}
const calibrateRef = (refs, r, target) => drive(calibrateRefG(refs, r, target));
// mélange : 65 % de la force « courbe de référence », 35 % de la force ajustée au cogneur (les faibles ne sont pas écrasés, les forts sont récompensés)
const calRamp = b => clamp((((b && b.lvl) || 1) - 10)/15, 0, 1); // les nouveaux réglages de difficulté montent progressivement du niveau 10 au niveau 25 (débutants inchangés)
function blendRival(a, c, rp = 1){
  const w = (x, y) => 0.35 + ((y > x ? CAL.wUp : CAL.wDn) - 0.35)*rp, mix = (x, y) => Math.exp((1 - w(x, y))*Math.log(x) + w(x, y)*Math.log(y));
  const r = JSON.parse(JSON.stringify(a)); for (const k of ['str','agi','spd']) r[k] = Math.max(1, Math.round(mix(a[k], c[k])));
  { const m = (o, v) => Math.max(0.5, o.mag == null ? o.str : o.mag); r.mag = Math.max(0, Math.round(mix(m(a), m(c)))); }
  r.hp = Math.max(20, Math.round(mix(a.hp, c.hp))); return r;
}
// XP selon l'écart de réincarnations : autant de vies que toi = XP normale ; chaque vie de plus = +1 XP, chaque vie de moins = −1 XP (jamais sous 0).
// En cas de défaite, seul un adversaire plus réincarné rapporte un petit plus (+1 XP par deux vies d'écart).
const rcGap = (b, foe) => (foe && foe.lvl >= 50) ? ((foe.rc || 0) - ((b && b.rc) || 0)) : 0; // l'écart de vies ne joue qu'à partir du niveau 50 (les adversaires ne sont réincarnés qu'alors)
const rcXp = (b, foe, win) => { const g = rcGap(b, foe); return win ? g : Math.max(0, Math.floor(g/2)); };
// XP CROISSANTE par réincarnation : tant que le cogneur n'a pas retrouvé le niveau de sa meilleure vie précédente, toute l'XP gagnée (combats, tournois, donjons, Tour, boss) est multipliée : ×1,5 à la 1re vie suivante, puis +0,5 par vie, plafonné à ×3 (4 réincarnations et plus). Les premières étapes sont triviales pour un réincarné : autant les traverser vite avant de retrouver de la difficulté (les rivaux portent le bonus des vies dès le niveau 30). Pas d'XP sur les duels de classement/amis (jamais d'XP).
const RCXM = [1, 1.5, 2, 2.5, 3];
const lifeBest = b => b && b.lives && b.lives.length ? Math.max(...b.lives.map(l => l.lvl || 0)) : 0;
const rcXm = b => { const rc = (b && b.rc) || 0; return rc > 0 && b.lvl < 100 && b.lvl < lifeBest(b) ? RCXM[Math.min(rc, RCXM.length - 1)] : 1; };
const xpMul = b => rcXm(b)*((b && b.xb && b.lvl <= 20) ? 1.5 : 1); // + Sanctuaire niv. 5 : +50 % jusqu'au niveau 20
const xpScaleC = l => Math.max(1, xpNeed(l)/54); /* 14/12 : l'XP de combat suit le coût du niveau (≈ 16-18 victoires par niveau dès le niveau 30 au lieu de 70-110 vers 80-100) ; la Salle d'entraînement (+1 de base) grossit avec */
const xpGain = (b, foe, win) => Math.round(xpGain0(b, foe, win)*xpMul(b)*(b && b.lvl >= 20 ? 1.5 : 1)*(b ? xpScaleC(b.lvl) : 1)); // 14/12 : XP de combat ×1,5 dès le niveau 20 (coût des niveaux aplati ×3 → ×1,5) // XP affichée et gagnée en combat classé
const xpGain0 = (b, foe, win) => xpGain00(b, foe, win)*(win && foe && foe.champ ? 2 : 1);
function xpGain00(b, foe, win){
  const d = foe.lvl - b.lvl, rx = rcXp(b, foe, win);
  if (win) { const g0 = d <= -2 ? 0 : d === -1 ? 1 : d === 0 ? 2 : d === 1 ? 3 : 4 + Math.round(Math.min(d - 2, 12)*(foe.__p > 0.5 ? Math.max(0, (1 - foe.__p)/0.5) : 1)), /* 17/12 (18/12 : le bonus d'écart de niveau fond avec la chance de victoire estimée : à 95 % il ne reste presque rien, un adversaire calibré facile ne rapporte pas gros) */ /* 17/12 : +1 XP par niveau d'écart au-delà de +2 (plafond +14) */ sl = st.roster.includes(b) ? domLv('sal') : 0, g = foe.__p != null && foe.__p <= 0.35 && g0 > 0 ? Math.max(g0 + 1, Math.round(g0*1.5)) : g0; /* 18/12 (décision du responsable) : adversaire « Risqué » (chance ≤ 35 %) = XP ×1,5 */
    return Math.max(0, g + rx + (g > 0 && b.lvl < 30 ? parRk('xp') : 0) + (g > 0 && sl && (sl >= 3 || (sl === 2 && d >= 0) || d >= 1) ? 1 : 0) + (sl >= 5 && d >= 1 ? 1 : 0)); }
  const sl = st.roster.includes(b) ? domLv('sal') : 0; return (d < 0 ? 0 : 1) + rx + (sl >= 4 && d >= 1 ? 1 : 0);
}
// Passage de niveau : une carte récompense tirée selon sa rareté (+1/+1 si déjà possédée)
// et une carte « +2 » sur une statistique. En mode 3 cartes : deux récompenses.
const statV = (s, v) => s === 'hp' ? v*6 : v;
function statPick(b, not){
  const w = Object.assign({ hp:1, str:1, agi:1, spd:1, mag:1 }, (b && (RACES[raceOf(b)] || {}).sw) || {}), ks = STATK.filter(k => k !== not && w[k] > 0);
  let q = rnd()*ks.reduce((a, k) => a + w[k], 0); for (const k of ks) { q -= w[k]; if (q <= 0) return k; } return ks[ks.length - 1];
}
function singleStat(b){ const s = statPick(b); return { t:'st', s, v:statV(s, Math.max(2, Math.round(((b && b.lvl) || 1)/14))) }; } // la carte de statistique grandit avec le niveau (+2 jusqu'au niveau 34, +4 au 56, +7 au 98)
function doubleStat(f){ const a = statPick(f), b = statPick(f, a); return { t:'st2', s:[a,b], v:[statV(a,1), statV(b,1)] }; }
/* variété : on retient les cartes proposées aux 3 derniers niveaux (b.rcent) et le tirage évite de les reproposer quand il a une autre option */
const tmpNo = x => x && (x.t === 'sk' || x.t === 'up') && SK[x.id] && (SK[x.id].alias || x.id) === 'regen'; // 16/12 : jetons : sans objet pour un double temporaire (expédition, Traversée)
const OFFJ = { on:true, min:2, pity:5 }; /* 02/01 : garantie de cartes jouables dans une offre (OFFJ.on=false = 100 % aléatoire) */
function levelChoices(b, n = 2, dep = 0){
  let o = levelChoices0(b, n, dep); if (b && b.__xp && Array.isArray(o) && o.some(tmpNo)) { const K = JSON.stringify; o = o.filter(x => !tmpNo(x)); for (const x of levelChoices0(b, n + 3, dep) || []) { if (o.length >= n) break; if (x && !tmpNo(x) && !o.some(y => K(y) === K(x))) o.push(x); } }
  if (!dep && Array.isArray(o) && o.filter(x => x && x.t === 'grk').length > 1) { /* 31/12 (agent joueur : 2 cartes « Maîtrise Stylet » sur 3) : une seule carte de maîtrise par offre */ const K = JSON.stringify; let seen = false; o = o.filter(x => !(x && x.t === 'grk') || !seen && (seen = true)); for (const x of levelChoices0(b, n + 4, dep) || []) { if (o.length >= n) break; if (x && x.t !== 'grk' && !o.some(y => K(y) === K(x))) o.push(x); } }
  if (false && !dep && b && st.roster.includes(b) && Array.isArray(o) && petsOf(b).length >= petCap(b) && o.some(x => x && x.t === 'sk' && isPet(x.id) && !b.sk.includes(x.id))) { /* 31/12 (agent joueur : 19 % de familiers alors que la limite est atteinte) : places pleines = ces cartes sortent bien moins souvent */ const K = JSON.stringify; o = o.filter(x => !(x && x.t === 'sk' && isPet(x.id) && !b.sk.includes(x.id)) || rnd() < 0.3); for (const x of levelChoices0(b, n + 5, dep) || []) { if (o.length >= n) break; if (x && !(x.t === 'sk' && isPet(x.id)) && !o.some(y => K(y) === K(x))) o.push(x); } }
  if (OFFJ.on && !dep && b && st.roster.includes(b) && Array.isArray(o) && o.length >= 3) { /* 02/01 (conseil n°6, accord du responsable) : au moins 2 cartes sur 3 sont JOUABLES tout de suite (arme de la famille en main, prérequis atteints) ; la 3e reste libre pour changer de voie */
    const dead = x => { try { return !!(x && x.t === 'sk' && SK[x.id] && actDormant(b, x.id)); } catch (_) { return false; } }, K = JSON.stringify;
    if (o.filter(x => !dead(x)).length < OFFJ.min) { const extra = (levelChoices0(b, n + 9, dep) || []).filter(x => x && !dead(x) && !o.some(y => K(y) === K(x))); let ix = o.length - 1; while (o.filter(x => !dead(x)).length < OFFJ.min && extra.length && ix >= 0) { if (dead(o[ix])) o[ix] = extra.shift(); ix--; } } }
  if (OFFJ.on && OFFJ.pity > 0 && !dep && b && st.roster.includes(b) && Array.isArray(o) && o.length >= 3) { /* 02/01 (idée du responsable) : une carte RARE ou mieux est garantie au plus tard toutes les OFFJ.pity offres de niveau (compteur b.lvp, remis à zéro dès qu'une offre en contient une) */
    const hi = x => { try { return !!(x && x.t === 'sk' && SK[x.id] && rarOf(x.id) >= 2); } catch (_) { return false; } };
    if (o.some(hi)) b.lvp = 0; else { b.lvp = (b.lvp || 0) + 1; if (b.lvp >= OFFJ.pity) { const K = JSON.stringify, dead = x => { try { return !!(x && x.t === 'sk' && SK[x.id] && actDormant(b, x.id)); } catch (_) { return false; } }, ex = (levelChoices0(b, n + 14, dep) || []).filter(x => hi(x) && !dead(x) && !o.some(y => K(y) === K(x))); if (ex.length) { let ix = o.length - 1; while (ix > 0 && !(o.filter(z => !dead(z)).length - (dead(o[ix]) ? 0 : 1) >= OFFJ.min - 0 || dead(o[ix]))) ix--; o[ix] = ex[0]; b.lvp = 0; } } } }
  if (!dep && b && st.roster.includes(b) && Array.isArray(o)) b.rcent = o.filter(x => x && x.t === 'sk' && SK[x.id]).map(x => x.id).concat(b.rcent || []).slice(0, 9);
  return o;
}
function levelChoices0(b, n = 2, dep = 0){
  const offFx = id => { const s = SK[id]; return s && s.n ? 'n:' + (s.k || '') + '|' + s.n : (s && s.alias) || id; }, out = [], seen = new Set(), rc = raceOf(b), RS = st.roster.includes(b) || !!(b && b.__xp); // RS : cogneur de l'écurie. Ses cartes = des CAPACITÉS (sorts, passifs, techniques, familiers, évolutions, maîtrises, améliorations) ; le matériel vient du butin, les statistiques de la croissance automatique
  let tries = 0;
  const WL = wlOn(b), wBan = id => RS && isWpn(id) && (WL || (b.ar || []).some(x => x.id === id) || rc !== 'humain' || rnd() > 0.5 || (b.lvl || 1) < 2); /* armes en cartes pour l'écurie (humain) : ~10 % des cartes ; jamais pour les races à armes propres */
  RB = st.roster.includes(b) ? domLv('rel') : 0; RL = Math.max(0, Math.round(b.lvl || 0)); // la rareté des cartes suit le niveau
  const isSt = RS ? (o => (o.t === 'sk' && !o.rep && !isPet(o.id) && !SK[o.id].ult) || (o.t === 'up' && !isPet(o.id))) : (o => o.t === 'st' || o.t === 'st2' || o.t === 'gear'); // cartes « remplaçables » (une carte de capacité banale pour l'écurie ; les cartes de statistiques pour les adversaires)
  const EV = [evoOffer(b), techOffer(b), petOffer(b), qOffer(b), RS && !wlOn(b) ? wevOffer(b) : null].filter(Boolean).flat(); // toutes les évolutions disponibles : chacune est une carte comme une autre
  { const GO = gOffer(b); // maîtrise disponible (niveaux 10, 30, 50, 70, 90) : le choix entre deux options remplace les cartes habituelles, une carte d'équipement ou de statistique reste proposée
    if (GO && !dep && rnd() < 0.4) { const ex = n >= 3 ? (RS ? levelChoices(b, 1, 1) : [singleStat(b)]) : []; RB = 0; RL = 0; return shuf(GO.concat(ex)).slice(0, Math.max(n, 3)); } }
  WPF = b;
  for (let i = 0; i < n; i++) {
    // chaque carte est tirée au hasard et indépendamment : statistique, évolution ou carte de la race (on peut avoir trois statistiques, ou deux évolutions)
    if (!RS && rnd() < 0.28) { out.push(rnd() < 0.3 ? doubleStat(b) : singleStat(b)); continue; } // les cogneurs de l'écurie n'ont ni carte de statistique ni carte d'équipement : leurs stats montent seules (lvGrow), leur matériel vient du butin
    if (EV.length && rnd() < 0.18) { const c = EV.splice(Math.floor(rnd()*EV.length), 1)[0]; if (!out.some(o => o.t === c.t && o.id === c.id && o.step === c.step && o.v === c.v)) { out.push(c); continue; } }
    let id = wpick(0, rc);
    for (let k = 0; k < 8 && (seen.has(offFx(id)) || (RS && (b.rcent || []).includes(id)) || (blocked(b, id) && !(b.sk.includes(id) && cardUp(id) && lvOf(b, id) < maxLv(id))) || wBan(id)); k++) id = wpick(0, rc); // on évite de proposer une carte inutilisable : on retire
    const pups = b.sk.filter(k => isPet(k) && lvOf(b, k) < MAXLV);
    const wups = []; // les armes montent par l'XP gagnée en combat, plus par cartes
    if (i === 0 && wups.length && b.lvl >= 3 && b.lvl % 5 !== 0 && b.lvl % 2 === 1) { const q = pick(wups), sto = b.sk.includes(q) ? null : stoOf(b, q), wql = sto ? (sto.wq || 0) : wq(b, q); if (rnd() < (SK[q].two ? 0.42 : 0.3)*(1 - 0.12*wql)) { seen.add(q); out.push(sto ? { t:'up', id:q, from:sto.lv || 1, to:(sto.lv || 1) + 1, st:1 } : { t:'up', id:q, to:lvOf(b, q) + 1 }); continue; } } // une amélioration d'arme au plus un niveau sur deux, plus rare pour une arme de belle qualité // armes : peu de cartes, qui montent régulièrement
    // plus de garantie « rare ou mieux » tous les 5 niveaux : tout est tiré au hasard
    if (!seen.has(offFx(id)) && !blocked(b, id) && !wBan(id)) { seen.add(offFx(id)); out.push({ t:'sk', id }); }
    else if (!seen.has(offFx(id)) && b.sk.includes(id) && cardUp(id) && !(isPet(id) && st.roster.includes(b)) && lvOf(b, id) < maxLv(id) && (rnd() < (lvOf(b, id) === 1 ? 0.6 : 0.35))) { seen.add(offFx(id)); out.push({ t:'up', id, to:lvOf(b, id) + 1 }); }
    else if (RS && tries++ < 80) i--; // nouvelle tentative : jamais de carte sans effet pour l'écurie
    else out.push(RS ? singleStat(b) : doubleStat(b)); // (dernier recours, pratiquement jamais atteint)
  }
  // humain aux mains pleines : de temps en temps, une autre arme qui REMPLACE une des siennes (elle part au râtelier, niveau gardé) : on peut changer d'arme si elle ne convient pas
  if (!WL && hasHands(b) && handsUsed(b) >= 1 && !out.some(o => o.t === 'sk' && isWpn(o.id)) && rnd() < (handsUsed(b) >= 2 ? 0.16 : 0.08)) {
    const ows = weaponsOf(b), oall = weaponsEq(b); if (ows.length) {
      const mn = Math.min(...ows.map(k => lvOf(b, k))), rep = pick(ows.filter(k => lvOf(b, k) === mn)), c = Object.assign({}, b, { sk:b.sk.filter(k => !oall.includes(k)) }); /* 19/12 : l'arme proposée peut AUSSI être à deux mains (elle remplace alors les deux armes) ou un bouclier : on la teste mains libres */
      let id = null; for (let k = 0; k < 30 && !id; k++) { const q = wpick(0, rc); if (isWpn(q) && !oall.includes(q) && (handsUsed(b) >= 2 || handsOf(q) === 2) && !seen.has(offFx(q)) && !blocked(c, q)) id = q; }
      const i = id ? out.findIndex(o => isSt(o)) : -1; if (i >= 0) { seen.add(offFx(id)); out[i] = { t:'sk', id, rep }; }
    }
  }
  if (st.roster.includes(b)) { /* 20/12 : cartes de CLASSE débloquées par le niveau de classe du compte (CLSOLO, js/12) : au plus une par offre, à la place d'une carte banale, rareté plafonnée par le niveau de classe */
    const cl = []; /* 21/12 : les 18 anciennes cartes CLSOLO ne sont plus proposées (remplacées par les cartes d'archétype de la race ; celles déjà possédées restent) */
    for (const A of Object.values(ARCH)) if (A.race === rc) for (const [id, lc] of A.cards) if (SK[id] && !b.sk.includes(id) && !seen.has(id) && !cl.includes(id) && trvRaceOk(rc) && xcxOfR(A.cls, rc).n >= lc) cl.push(id); /* 21/12 : cartes d'archétype débloquées par la Traversée, proposées à l'écurie (cogneurs sans classe) */
    const own = cl.filter(id => SK[id] && SK[id].arch && Object.keys(ARCH).some(k => ARCH[k].cards.some(([x]) => b.sk.includes(x) && SK[id].arch === k))); /* archétype déjà entamé : ses cartes reviennent plus souvent */
    if (cl.length && rnd() < CLS_P && !out.some(o => o.t === 'sk' && SK[o.id] && SK[o.id].cls)) { const id = pick(cl), i = out.findIndex(o => isSt(o)); if (i >= 0) out[i] = { t:'sk', id, q:wRoll(0, clsCap(id)) }; } }
  if (rc === 'humain') { // qualité des armes proposées (adversaires seulement : les armes de l'écurie viennent du butin) ; et parfois une arme déjà portée en meilleure qualité (niveaux et évolution conservés)
    const mn = 0;
    for (const o of out) if (o.t === 'sk' && isWpn(o.id) && !(o.rep && SK[o.id].evo === o.rep)) o.q = wRoll(SK[o.id].race ? Math.max(mn, rarOf(o.id)) : mn);
    const ows = weaponsOf(b).filter(k => !SK[k].race && wq(b, k) < 4);
    if (!WL && ows.length && rnd() < 0.14) { const w = pick(ows), q = wRoll(Math.max(wq(b, w) + 1, mn)), i = out.findIndex(o => isSt(o)), j = i >= 0 ? i : out.findIndex(o => o.t === 'sk' && !isWpn(o.id)); if (q > wq(b, w) && upOk(q) && !(q === 4 && RL < 12) && !(q === 3 && RL < 6) && j >= 0) out[j] = { t:'wq', id:w, q, from:wq(b, w) }; }
  }
  { /* rareté par exemplaire des sorts (toutes les races : les sorts et techniques communs à plusieurs races ont la même courbe) et techniques : tirée à l'offre (courbe du niveau du cogneur) ; parfois, un sort déjà possédé dans une rareté supérieure */
    for (const o of out) if (o.t === 'sk' && SQS.has(o.id) && o.q == null) o.q = RARU.on ? rarOf(o.id) : wRoll(rarOf(o.id)); /* jamais sous la rareté de la carte (Frappe de l’ombre = épique, pas commune) */
    /* candidats : sort actif (rareté libre) ; évolution maxée (jusqu'à la rareté du sort d'origine) ; sort d'ORIGINE d'une évolution (mémorisé : il monte pour permettre ensuite une évolution plus rare) */
    const cand = []; for (const k of b.sk) { if (SQS.has(k) && sqOf(b, k) < clsCap(k)) cand.push({ id:k, cur:sqOf(b, k), cap:clsCap(k) }); else if (sEv(k)) { if (blkFull(b, k) && sqOf(b, k) < srcQ(b, k)) cand.push({ id:k, cur:sqOf(b, k), cap:srcQ(b, k) }); if (srcQ(b, k) < 4) cand.push({ id:SK[k].evo, ev:k, dorm:true, cur:srcQ(b, k), cap:4 }); } }
    if (!RARU.on && cand.length && rnd() < 0.14) { const c = pick(cand), q = wRoll(c.cur + 1, c.cap), i = out.findIndex(o => isSt(o)); if (q > c.cur && q <= c.cap && upOk(q) && i >= 0) out[i] = c.dorm ? { t:'sq', id:c.id, ev:c.ev, dorm:true, q, from:c.cur } : { t:'sq', id:c.id, q, from:c.cur }; } }
  if (rnd() < 0.12) { /* passif possédé : le même passif dans une rareté supérieure le remplace (niveau, maîtrises et évolution gardés) */
    const own = b.sk.filter(k => SK[k] && SK[k].k === 'Passif' && !SK[k].dun), ps = pick(own.length ? own : [null]);
    if (ps) { const al = offFx(ps), cur = rarOf(ps), want = wRoll(cur + 1), W = Object.keys(SK).filter(x => SK[x].k === 'Passif' && !SK[x].dun && offFx(x) === al && rarOf(x) > cur && okRace(rc, x) && !b.sk.includes(x)), r2 = W.map(rarOf).filter(r => r >= want).sort()[0], V = W.filter(x => rarOf(x) === r2), i = out.findIndex(o => isSt(o));
      if (V.length && i >= 0 && upOk(want)) out[i] = { t:'pa', id:pick(V), old:ps }; } }
  { const fu = b.sk.filter(k => isFus(k) && lvOf(b, k) < MAXLV && !(CLV.on && clvOk(k))); if (fu.length && out.length && rnd() < 0.2) { const q = pick(fu); out[Math.floor(rnd()*out.length)] = { t:'up', id:q, to:lvOf(b, q) + 1 }; } }
  RB = 0;
  if (st.roster.includes(b) && petsOf(b).length < petCap(b) && rnd() < 0.8) { /* un 2e exemplaire d'un familier déjà possédé, s'il reste une place */ const have = k => b.sk.includes(k) || (b.kn || []).some(x => x.id === k), own = b.sk.concat((b.kn || []).map(x => x.id)).filter(k => isPet(k) && !SK[k].dup && SK[k + DUPW] && !have(k + DUPW)), i = out.findIndex(o => isSt(o));
    if (own.length && i >= 0 && !out.some(o => o.t === 'sk' && isPet(o.id))) out[i] = { t:'sk', id:pick(own) + DUPW }; }
  for (const o of out) if (o.t === 'sk' && isPet(o.id) && o.q == null) o.q = wRoll(Math.min(4, rarOf(o.id)), 4); /* variante de rareté du familier, tirée à l'offre */
  if (rnd() < 0.15) { const ps = b.sk.filter(isPet).concat((b.kn || []).map(x => x.id)), id = ps.length ? pick(ps) : null, q = id ? wRoll(1, 4) : 0, i = out.findIndex(o => isSt(o)); if (id && q > Math.max(1, pqCur(b, id)) && i >= 0 && !out.some(o => o.id === id)) out[i] = { t:'pq', id, q, from:pqCur(b, id), kn:b.sk.includes(id) ? 0 : 1 }; }
  for (const o of out) if (o.t === 'up' && isPet(o.id)) { const q = pqCur(b, o.id); if (q >= 0) o.q = Math.max(1, q); }
  for (const o of out) if (o.t === 'up' && isWpn(o.id)) o.q = o.st ? ((stoOf(b, o.id) || {}).wq || 0) : wq(b, o.id); // une amélioration garde la qualité de l'arme
  RL = 0;
  if (RS) { // filtre : pas d'amélioration sans effet visible ; on complète pour qu'il y ait toujours le nombre de cartes voulu
    for (let g = out.length - 1; g >= 0; g--) { const o = out[g]; if (o.t === 'up' && !o.st && lvText(o.id, o.to - 1) === lvText(o.id, o.to)) out.splice(g, 1); }
    for (let g = 0; out.length < n && g < 12 && dep < 4; g++) for (const o of levelChoices(b, 1, dep + 1)) if (!out.some(x => x.t === o.t && x.id === o.id && x.step === o.step && x.v === o.v) && out.length < n) out.push(o); }
  return shuf(out).slice(0, Math.max(n, 1)); /* jamais plus de cartes que demandé */
}
function apply(b, o){
  if (b.mag == null) b.mag = b.str;
  try { if (o.t === 'sk' && o.id && !isWpn(o.id)) { if (o.rep && Array.isArray(b.sa) && b.sa.includes(o.rep)) b.sa = b.sa.map(s => s === o.rep ? o.id : s); else if (!o.rep) actGain(b, o.id); } } catch (_) {} /* 22/12 : plafond de cartes actives */
  if (o.t === 'gear') { lootPlace(b, { t:'g', it:o.it }, true); return; } // jamais détruit : coffre, ou file d'attente si plein
  if (o.store && isWpn(o.id)) { b.ar = (b.ar || []).filter(x => x.id !== o.id); const e = { id:o.id }; if (o.q) e.wq = o.q; if (o.r != null) e.wr = o.r; b.ar.push(e); if (b.ar.length > 12) b.ar.shift(); return; } // arme rangée directement au râtelier
  if (o.rep && isWpn(o.rep) && !(SK[o.id] && SK[o.id].evo === o.rep)) wStash(b, o.rep); // l'arme remplacée part au râtelier
  if (o.rep && b.wr && b.wr[o.rep] != null) { b.wr = Object.assign({}, b.wr); if (SK[o.id] && SK[o.id].evo === o.rep) b.wr[o.id] = b.wr[o.rep]; delete b.wr[o.rep]; }
  if (o.rep && b.wl && b.wl[o.rep] != null) { b.wl = Object.assign({}, b.wl); if (SK[o.id] && SK[o.id].evo === o.rep) b.wl[o.id] = b.wl[o.rep]; delete b.wl[o.rep]; }
  if (o.rep && b.wq && b.wq[o.rep] != null) { b.wq = Object.assign({}, b.wq); if (SK[o.id] && SK[o.id].evo === o.rep) b.wq[o.id] = b.wq[o.rep]; delete b.wq[o.rep]; } // une évolution garde la qualité de son arme
  if (o.rep && sEv(o.id) && SK[o.id].evo === o.rep) { const q0 = sqOf(b, o.rep); b.ssrc = Object.assign({}, b.ssrc, { [o.rep]:q0 }); b.sq = Object.assign({}, b.sq, { [o.id]:q0 }); } /* l'évolution naît avec la rareté du sort ; le sort d'origine garde la sienne en mémoire */
  if (o.rep && b.sq && b.sq[o.rep] != null) { b.sq = Object.assign({}, b.sq); delete b.sq[o.rep]; }
  const evoKeep = o.rep && SK[o.id] && SK[o.id].evo === o.rep ? { lv:lvOf(b, o.rep), wx:(b.wx && b.wx[o.rep]) || 0, pu:potU(b, o.rep) } : null;
  if (o.rep) { if (b.imb && b.imb[o.rep] && SK[o.id] && SK[o.id].evo === o.rep) { b.imb = Object.assign({}, b.imb); b.imb[o.id] = b.imb[o.rep]; }
    b.sk = b.sk.filter(k => k !== o.rep); if (b.lv) delete b.lv[o.rep]; if (b.imb) delete b.imb[o.rep]; if (b.pimb) delete b.pimb[o.rep]; if (b.timb) delete b.timb[o.rep]; if (b.pevo) delete b.pevo[o.rep]; if (b.pq) { b.pq = Object.assign({}, b.pq); delete b.pq[o.rep]; } if (b.pfu) { b.pfu = Object.assign({}, b.pfu); delete b.pfu[o.rep]; } if (b.qevo) delete b.qevo[o.rep]; if (b.rk) delete b.rk[o.rep]; if (b.wx) { b.wx = Object.assign({}, b.wx); delete b.wx[o.rep]; } if (b.wp) { b.wp = Object.assign({}, b.wp); delete b.wp[o.rep]; } }
  if (o.t === 'pa') { const i = b.sk.indexOf(o.old); if (i < 0 || rarOf(o.id) <= rarOf(o.old) || b.sk.includes(o.id)) return; /* même passif, rareté supérieure : on garde niveau, maîtrises, évolution */
    b.sk = b.sk.slice(); b.sk[i] = o.id; for (const f of ['lv', 'rk', 'wx', 'wp', 'imb', 'pimb']) if (b[f] && b[f][o.old] !== undefined) { b[f] = Object.assign({}, b[f]); b[f][o.id] = b[f][o.old]; delete b[f][o.old]; } return; }
  if (o.t === 'boost') { if (b.sk.includes(o.id) && (b.dboost == null || b.dboost[o.id] == null || o.q > b.dboost[o.id])) b.dboost = Object.assign({}, b.dboost, { [o.id]:Math.max(0, Math.min(4, o.q)) }); return; } /* renfort de donjon : +1 rareté seulement */
  if (o.t === 'sq' && o.dorm) { if (o.ev && b.sk.includes(o.ev) && o.q > srcQ(b, o.ev)) b.ssrc = Object.assign({}, b.ssrc, { [o.id]:o.q }); return; } /* sort d'origine d'une évolution */
  if (o.t === 'sq') { if (b.sk.includes(o.id) && o.q > sqOf(b, o.id) && (!sEv(o.id) || o.q <= srcQ(b, o.id))) b.sq = Object.assign({}, b.sq, { [o.id]:o.q }); return; } /* rareté supérieure : jamais de baisse */
  if (o.t === 'pq' && o.mode === 'twin') { apply(b, { t:'sk', id:o.id + DUPW, q:o.q }); return; }
  if (o.t === 'pq' && o.mode === 'swap') { petStash(b, o.id); apply(b, { t:'sk', id:o.id, q:o.q }); return; }
  if (o.t === 'pq' && o.q <= Math.max(1, pqCur(b, o.id)) && (!o.mode || o.mode === 'up')) return; // jamais de baisse de rareté (offre ancienne ou réponse tardive)
  if (o.t === 'pq') { if (b.sk.includes(o.id)) { b.pq = Object.assign({}, b.pq, { [o.id]:o.q }); } else b.kn = (b.kn || []).map(x => x.id === o.id ? Object.assign({}, x, { pq:o.q }) : x); return; } /* rareté supérieure : écrase l'ancienne */
  if (o.t === 'wq') { if (wqSwap(b, o)) return; if (st.roster.includes(b)) { wpnPut(b, { id:wRoot(o.id), q:o.q, r:o.r != null ? o.r : 0.5, l:o.l != null ? o.l : (b.lvl || 1), u:Date.now() }); } return; }
  if (o.t === 'sk') { if (isWpn(o.id)) { b.wq = Object.assign({}, b.wq); if (o.q) b.wq[o.id] = o.q; else if (!(o.rep && SK[o.id].evo === o.rep)) delete b.wq[o.id]; if (o.r != null) { b.wr = Object.assign({}, b.wr); b.wr[o.id] = o.r; } else if (!(o.rep && SK[o.id].evo === o.rep) && b.wr) { b.wr = Object.assign({}, b.wr); delete b.wr[o.id]; } } if (isWpn(o.id) && !(o.rep && SK[o.id].evo === o.rep) && st.roster.includes(b) && !(b.wl && b.wl[o.id] != null)) wSetIl(b, o.id, o.l != null ? o.l : b.lvl); b.sk.push(o.id); if (SQS.has(o.id) && o.q != null) b.sq = Object.assign({}, b.sq, { [o.id]:o.q }); if (isPet(o.id) && o.q != null) b.pq = Object.assign({}, b.pq, { [o.id]:o.q }); if (o.id === 'regen' && b.fights != null) b.fights += 2; if (o.lv > 1) { b.lv = b.lv || {}; b.lv[o.id] = o.lv; } if (hasPot(o.id)) { b.wp = Object.assign({}, b.wp, { [o.id]:o.pu != null ? o.pu : (isPet(o.id) && st.roster.includes(b) && domLv('che') >= 2 ? 1 : 0) }); /* Chenil niv. 2 : un nouveau familier arrive avec le bloc 1 acquis (80 %) */ if (evoKeep && evoKeep.pu != null) b.wsp = Object.assign({}, b.wsp, { [o.id]:evoKeep.pu }); } if (evoKeep) { b.wsl = Object.assign({}, b.wsl, { [o.id]:evoKeep.lv }); b.wsx = Object.assign({}, b.wsx, { [o.id]:evoKeep.wx }); if (b.lv) { b.lv = Object.assign({}, b.lv); delete b.lv[o.id]; } } }
  else if (o.t === 'grk') { b.rk = Object.assign({}, b.rk); b.rk[o.id] = gPicks(b, o.id) + o.v; }
  else if (o.t === 'wev') { evGain(b, { id:o.id, q:o.q, l:o.l || b.lvl || 1 }); }
  else if (o.t === 'qev') { b.qevo = Object.assign({}, b.qevo); b.qevo[o.id] = Object.assign({}, b.qevo[o.id], { [o.step]:o.v }); }
  else if (o.t === 'pev') { if (o.step === 'f') b.pfu = Object.assign({}, b.pfu, { [o.id]:[...new Set([...pfUnl(b, o.id), o.v])] }); if (!o.alt) { b.pevo = Object.assign({}, b.pevo); b.pevo[o.id] = Object.assign({}, b.pevo[o.id], { [o.step]:o.v }); } }
  else if (o.t === 'tev') { b.timb = Object.assign({}, b.timb); b.timb[o.id] = Object.assign({}, b.timb[o.id], { [o.step]:o.v }); }
  else if (o.t === 'up' && o.st) { const k = isPet(o.id) ? 'kn' : 'ar'; b[k] = (b[k] || []).map(x => x.id === o.id ? Object.assign({}, x, { lv:o.to }) : x); } // l'arme ou le familier rangé monte de niveau sans être équipé
  else if (o.t === 'up') { b.lv = b.lv || {}; b.lv[o.id] = o.to; if (o.id === 'regen' && b.fights != null) b.fights += 1; }
  else if (o.t === 'ult') { const i = b.sk.indexOf(o.old); if (i >= 0) b.sk.splice(i, 1); if (b.lv) delete b.lv[o.old]; b.sk.push(o.id); if (o.lv > 1) { b.lv = b.lv || {}; b.lv[o.id] = o.lv; } }
  else if (o.t === 'st2') { b[o.s[0]] += o.v[0]; b[o.s[1]] += o.v[1]; }
  else b[o.s] += o.v;
}
const b_ok = (b, id) => b.sk.includes(id);
function cardInfo(o){
  if (o.t === 'gear') return { k:'Équipement', n:gearName(o.it), d:gearTxt(o.it) + ' · rejoint ton coffre', c:GRAR[gQ(o.it)].c, r:Math.min(4, gQ(o.it)) };
  if (o.t === 'sk') { const v = SK[o.id]; return { k:(o.rep ? `Remplace ${isWpn(o.rep) ? wN(o.rep) : SK[o.rep].n} · ` : '') + (isPet(o.id) ? `${kindShown(o.id)} · ${ROLEN[PETROLE[o.id]]}` : kindShown(o.id)), n:isWpn(o.id) ? wN(o.id, o.q != null ? o.q : null) : v.n, sub:isWpn(o.id) ? wQs(o.id, o.q != null ? o.q : rarOf(o.id)) : '', d:isWpn(o.id) ? (v.evo ? `Évolution ${dDe(SK[v.evo].n)}${WPN[v.prof] ? ' · style ' + WPN[v.prof] : ''}.` : v.d) : v.lv0 || o.lv ? `${isPet(o.id) ? v.d.replace(/\((\d+) PV\)/, '(base : $1 PV)') : v.d}${o.lv && !(v.ult && o.lv < 2) ? ` Puissance ${o.lv}/3 : ${lvText(o.id, o.lv)}.` : ''}` : v.d, c:v.c, r:v.ult ? rarOf(o.id) : (isPet(o.id) || isWpn(o.id)) ? (o.q != null ? o.q : rarOf(o.id)) : o.lv ? o.lv + 1 : Math.max(rarOf(o.id), o.q || 0) }; }
  if (o.t === 'pq') { const v = SK[o.id], f0 = Math.max(1, o.from); return { k:'Familier · rareté', n:v.n, d:o.kn ? '' : 'Au choix : améliorer, ajouter ou remplacer.', mx:{ a:f0, am:PQP[f0], b:o.q, bm:PQP[o.q], u:'stats' }, c:v.c, r:o.q }; }
  if (o.t === 'pa') { const v = SK[o.id], f0 = rarOf(o.old), f1 = rarOf(o.id); return { k:'Passif · rareté', n:v.n, d:'', mx:{ a:f0, am:PQM[f0], b:f1, bm:PQM[f1], u:'effet' }, c:v.c, r:f1, up:true }; }
  if (o.t === 'boost') { const v = SK[o.id]; return { k:`${kindShown(o.id)} · renfort`, n:'Renfort : ' + v.n, d:'', mx:{ a:o.from == null ? null : o.from, am:o.from == null ? 0 : dbPct(o.id, o.from), b:o.q, bm:dbPct(o.id, o.q), u:'renfort', pct:1 }, c:v.c, r:o.q, up:true }; }
  if (o.t === 'sq' && o.dorm) { const v = SK[o.id], w = SK[o.ev]; return { k:`${kindShown(o.id)} · rareté du sort d’origine`, n:v.n, d:`${v.n} (le sort dont vient ${w.n}) passe de ${RAR[o.from].n.toLowerCase()} à ${RAR[o.q].n.toLowerCase()} : ${w.n} pourra ensuite monter jusqu’à cette rareté.`, c:v.c, r:o.q, up:true }; }
  if (o.t === 'sq') { const v = SK[o.id]; return { k:`${kindShown(o.id)} · rareté`, n:v.n, d:'', mx:{ a:o.from, am:PQM[o.from], b:o.q, bm:PQM[o.q], u:'effet' }, c:v.c, r:o.q, up:true }; }
  if (o.t === 'wev') { const v = SK[o.id], par = SK[v.evo], U = evuOf(me(), o.id); return { k:'Arme · évolution', n:v.n, d:`Évolution ${par ? de(par.n) + par.n : 'de ton arme'} (${RAR[o.q].n.toLowerCase()}) : ${v.d.replace(/^Évolution de [^(]*\([^)]*\)\s*:?\s*/, '')}${U ? ` Déjà débloquée en ${RAR[U.q].n.toLowerCase()}.` : ''}`, c:v.c, r:o.q, up:true }; }
  if (o.t === 'wq') { const v = SK[o.id], bb = me(), cur = bb && bb.wq && bb.wq[o.id] != null ? bb.wq[o.id] : rarOf(o.id); return { k:'Arme', n:wN(o.id, o.q), d:'', mx:{ a:cur, am:WQM[cur] || 1, b:o.q, bm:WQM[o.q] || 1, u:'dégâts' }, c:v.c, r:o.q, up:true }; }
  if (o.t === 'grk') { const v = SK[o.id], m = grm(o.id, o.cat, o.ab - 2, o.v); const bb = me(), mm = bb && b_ok(bb, o.id) ? mqM(bb, o.id) : 1; return { k:`${kindShown(o.id)} · maîtrise ${ROM[o.ab]}`, n:`${v.n} · ${m[0]}`, d:m[1] + (mm !== 1 ? ` Rareté de l’objet : ×${String(mm).replace('.', ',')}.` : ''), c:v.c, r:o.ab <= 2 ? 2 : o.ab <= 4 ? 3 : 4, up:true }; }
  if (o.t === 'qev') { const v = SK[o.id]; if (o.step === 'f') return { k:`${kindShown(o.id)} · évolution`, n:QEVO[o.id][o.v].n, d:QEVO[o.id][o.v].d, c:v.c, r:2 }; return { k:`${kindShown(o.id)} · évolution`, n:`${qName(o.id, o.q)} · affinage`, d:'Les effets de la branche gagnent 50 % de puissance.', c:v.c, r:2, up:true }; }
  if (o.t === 'pev') { const v = SK[o.id], ro = PETROLE[o.id], F = PFORM[ro], pe = o.pe || {}, kk = `${kindShown(o.id)} · évolution`;
    if (o.step === 'f' && o.alt) return { k:kk, n:petName(o.id, { f:o.v }), d:`Débloque la forme ${F[o.v][0]} : ${F[o.v][1]} Tu pourras basculer entre tes formes depuis l’arbre d’évolution (aucun coût, rangs conservés).`, c:v.c, r:2 };
    if (o.step === 'f') return { k:kk, n:petName(o.id, { f:o.v }), d:`${F[o.v][0]} : ${F[o.v][1]}`, c:v.c, r:2 };
    if (o.step === 'af') return { k:kk, n:`${petName(o.id, pe)} · affinage`, d:'Les effets de la branche gagnent 50 % de puissance.', c:v.c, r:2, up:true };
    if (o.step === 'e') { const E = ELEM[o.v]; return { k:kk, n:`${petName(o.id, pe)} ${E.ic} ${E.n}`, d:`Ses coups portent l’élément ${E.n} : ${o.v === 'feu' ? 'brûlure' : o.v === 'poison' ? 'poison' : o.v === 'givre' ? 'gel' : 'étourdissement'}.`, c:E.c, r:2, up:true }; }
    if (o.step === 's') { const sg = PSIG[ro][o.v]; return { k:kk, n:`${petName(o.id, pe)} · ${sg[0]}`, d:`Signature : ${sg[1]}`, c:pe.e ? ELEM[pe.e].c : v.c, r:3, up:true }; }
    return { k:kk, n:`${petName(o.id, pe)} · ${PAPEX[ro][0]}`, d:`Apex : ${PAPEX[ro][1]}`, c:pe.e ? ELEM[pe.e].c : v.c, r:4, up:true }; }
  if (o.t === 'tev') { const v = SK[o.id], te = o.te || {}; let nm, d, r = 2; const kk = `${kindShown(o.id)} · évolution`;
    if (o.step === 'f') { nm = `${v.n} ${TFORM[o.id][o.v][0].toLowerCase()}`; d = TFORM[o.id][o.v][1]; r = 2; }
    else if (o.step === 'af') { nm = `${techName(o.id, te)} · affinage`; d = 'La forme gagne en puissance (plus de dégâts, de touches ou de portée).'; r = 2; }
    else if (o.step === 'e') { const E = ELEM[o.v]; nm = `${v.n} ${E.ic} ${E.n}`; d = `${v.n} prend l’élément ${E.n} : ${o.v === 'feu' ? 'brûlure' : o.v === 'poison' ? 'poison' : o.v === 'givre' ? 'gel' : 'étourdissement'} à l’usage.`; r = 2; }
    else if (o.step === 's') { const E = ELEM[te.e], sg = TSIG[te.e][o.v]; nm = `${v.n} ${E.ic} ${sg[0]}`; d = `Signature du ${E.n} : ${sg[1]}`; r = 3; }
    else { nm = `${techName(o.id, te)} · ${TAPEX[o.id][0]}`; d = `Apex : ${TAPEX[o.id][1]}`; r = 4; }
    return { k:kk, n:nm, d, c:te.e ? ELEM[te.e].c : v.c, r, up:o.step !== 'f' }; }
  if (o.t === 'up') { const v = SK[o.id]; return { k:`${isPet(o.id) ? kindShown(o.id) + ' · ' + ROLEN[PETROLE[o.id]] : kindShown(o.id)} · amélioration${o.st ? (isPet(o.id) ? ' · au Chenil' : ' · au râtelier') : ''}`, n:v.n, d:`${o.st ? (isPet(o.id) ? 'Rangé au Chenil : il monte de niveau sans être équipé. ' : 'Rangée au râtelier : elle monte de niveau sans être équipée. ') : ''}${o.st ? '' : ''}`, ua:lvText(o.id, o.from || o.to - 1), ub:lvText(o.id, o.to), c:v.c, r:v.ult ? rarOf(o.id) : isWpn(o.id) ? Math.max(rarOf(o.id), o.q || 0) : isPet(o.id) && o.q != null ? o.q : Math.min(4, rarOf(o.id)), up:true }; } // la rareté affichée est celle de la carte (elle ne change pas en montant de niveau) ; le niveau a son propre repère « niv. 1 → 2 »
  if (o.t === 'ult') { const v = SK[o.id]; return { k:'Ultime · remplacement', n:v.n, d:`Remplace ${SK[o.old].n}. ${v.d}${o.lv > 1 ? ` Puissance ${o.lv}/3.` : ''}`, c:v.c, r:rarOf(o.id) }; }
  if (o.t === 'st2') return { k:'Statistiques', n:`+${o.v[0]} ${STATN[o.s[0]]} · +${o.v[1]} ${STATN[o.s[1]]}`, d:'', c:'#fff1d6', r:-1 };
  return { k:'Statistique', n:o.n || `+${o.v} ${STATN[o.s]}`, d:o.d || '', c:'#fff1d6', r:-1 };
}
// la rareté d'un sort, d'un booster, d'un passif ou d'une technique renforce (ou affaiblit) son effet : on l'écrit sur la carte
{ const ci = cardInfo; cardInfo = o => { const r = ci(o); if (o && o.t === 'sk' && SK[o.id] && !isPet(o.id) && !isWpn(o.id) && !SK[o.id].ult) { const id = o.id, sc = DMGSP.has(id) || sEv(id) || (FUSD[id] && SK[id].k === 'Sort') || PASSK[id] || ['hercule', 'arcane', 'felin', 'vif', 'colosse'].includes(id), qq = SQS.has(id) && o.q != null ? o.q : rarOf(id), m = PQM[Math.min(4, Math.max(0, qq))]; if (SQS.has(id) && o.q != null) r.r = o.q; /* 18/12 : plus de « Rareté X : effet ×N » dans le texte (jargon) : la pastille de rareté suffit */; } return r; }; }
{ const ci = cardInfo; cardInfo = o => { const r = ci(o); if (o && o.t === 'sk' && WT[o.id]) r.k = (o.rep ? r.k.split(' · ')[0] + ' · ' : '') + `Technique · ${WTFS[WT[o.id].fam]}`; return r; }; } // technique d'arme : la carte dit à quelle arme elle sert
{ const ci = cardInfo; cardInfo = o => { const r = ci(o); if (o && o.t === 'sk' && SK[o.id] && handsOf(o.id)) r.k = (o.rep ? r.k.split(' · ')[0] + ' · ' : '') + (o.id === 'bouclier' ? 'Arme · bouclier · ' : 'Arme · ') + (handsOf(o.id) === 2 ? '2 mains' : '1 main'); return r; }; } // le bouclier est une arme (il occupe une main) ; chaque arme dit si elle se tient à une ou deux mains
{ const ci = cardInfo; cardInfo = o => { const r = ci(o); if (o && o.t === 'sk' && SK[o.id] && o.dunRep && SK[o.rep]) r.d = `↔ Remplace ${SK[o.rep].n}. ` + r.d; if (o && o.t === 'sk' && SK[o.id] && SK[o.id].dun && r.d) r.d = r.d.replace(/\s*Double du niv\. 30 au niv\. 90\.?/g, '').replace(/^[✚↔][^.]*\.\s*/, ''); return r; }; } // coffre de donjon : on dit si la carte remplace celle de sa catégorie ou occupe une case libre
function comboFor(b, id){ return COMBOS.filter(c => (c.a === id && hasS(b.sk, c.b)) || (c.b === id && hasS(b.sk, c.a))); }
function activeCombos(b){ return COMBOS.filter(c => hasS(b.sk, c.a) && hasS(b.sk, c.b)).concat(COMBOS3.filter(c => st.combos[c.n] && c.s.every(k => hasS(b.sk, k)))); }
/* 17/12 : un adversaire choisit ses cartes COMME UN JOUEUR qui joue bien (retour : un rival brut de niveau N valait ≈ la moitié d'un cogneur optimisé) : passifs et maîtrises d'abord, puis évolutions et améliorations, puis le reste ; tirage pondéré (pas de choix déterministe) */
const RIVP = { on:false, w:{ sk:1.5, grk:3.2, up:2, qev:2.6, pev:2.4, tev:2.4, sq:1.8, pa:2.2, pq:1.8, wq:1.6, wev:2, st:1, st2:1.1 }, pas:3.2 };
function rivalPickCard(b, c){
  const ws = c.map(o => { let w = RIVP.w[o.t] || 1; if (o.t === 'sk' && SK[o.id]) { const k = SK[o.id].k; if (k === 'Passif' || PASSK[o.id]) w = RIVP.pas; else if (isPet(o.id)) w = 1.8; else if (isWpn(o.id)) w = (SK[o.id].dmg || 0) > ((b.sk.filter(isWpn).map(x => SK[x].dmg || 0).sort((x, y) => y - x)[0]) || 0) ? 1.8 : 0.4; } return w*(1 + 0.15*(o.q || 0)); });
  let q = rnd()*ws.reduce((a, x) => a + x, 0); for (let i = 0; i < c.length; i++) { q -= ws[i]; if (q <= 0) return c[i]; } return c[0];
}
/* 17/12 : un adversaire est « un vrai cogneur » : rangs de maîtrise et évolutions (RIVD), renforts de donjon sur ses cartes et un 2ᵉ jeu de passifs de donjon (mesuré : ⚡ brut d'un rival niv. 12/24/40 = 135/250/437 → 157/311/488, au niveau d'un cogneur de banc « hasard » 167/285/494) */
const RIVB = { on:true };
function rivalBoost(b){
  if (b.lvl < 10) return; const q = Math.max(0, Math.min(4, Math.floor(b.lvl/15)) - 1);
  b.dboost = {}; for (const id of dbEligible(b)) b.dboost[id] = q;
  rivalDun(b);
}
/* 28/12 : RIVAUX À STYLE — un archétype de leur race (ARCH), choisi à leur création ; à chaque niveau, une carte du style (débloquée au niveau de classe MOYEN du compte, au moins 1) remplace la carte normale avec la chance RIVA.p */
const RIVA = { on:true, p:0.3, pj:0.65, all:false, next:false, adv:0.3, al:6 }; /* 29/12 : RIVAUX AVANCÉS — adv = part des rivaux qui jouent un style de leur race, avec des cartes de classe débloquées jusqu'à al niveaux AU-DESSUS du niveau moyen du compte (un autre joueur plus avancé dans la Traversée) */ /* 28/12 : seul le rival JURÉ joue un style (optimisé) ; les autres rivaux restent normaux */
function rivalArch(b){ if (!RIVA.on || typeof ARCH === 'undefined') return; const adv = !RIVA.all && !RIVA.next && RIVA.adv > 0 && rnd() < RIVA.adv; if (!(RIVA.all || RIVA.next || adv)) return; if (adv) { b.__adv = 1; b.__al = Math.round(rnd()*RIVA.al); } const rc = raceOf(b), K = Object.keys(ARCH).filter(k => ARCH[k].race === rc); if (K.length) b.ra = pick(K); }
function accLv(rc){ try { const cl = ['pois', 'mage', 'melee', 'tank', 'heal', 'dist'].map(k => xcxOfR(k, rc || 'humain').n); return Math.max(1, Math.round(cl.reduce((a, x) => a + x, 0)/cl.length)); } catch (_) { return 1; } }
function rivalArchCard(b){ const A = ARCH[b.ra]; if (!A || rnd() >= ((RIVA.all || b.__adv) ? RIVA.p : RIVA.pj)) return null; const L = accLv(b.race || raceOf(b)) + (b.__al || 0), seenN = new Set(b.sk.map(k => SK[k] && SK[k].n));
  const P = A.cards.filter(([id, lc]) => SK[id] && !b.sk.includes(id) && lc <= L && !seenN.has(SK[id].n) && !(SK[id].alias && b.sk.some(k => SK[k] && SK[k].alias === SK[id].alias))); if (!P.length) return null;
  const id = pick(P)[0]; return { t:'sk', id, q:SQS.has(id) ? (RARU.on ? rarOf(id) : wRoll(rarOf(id), typeof clsCap === 'function' ? clsCap(id) : 4)) : undefined }; }
function makeRival(lvl, race, prc){
  const sx = rnd() < 0.4 ? 'f' : 'm', b = newFighter(randName(sx, race).split(' ')[0], sx, undefined, race);
  rivalArch(b); // 28/12 : un rival joue un style de sa race (cartes de la Traversée débloquées selon le niveau de classe moyen du compte)
  for (let i = 1; i < lvl; i++) { b.lvl = i + 1; const c = levelChoices(b, 2); // le niveau atteint compte (paliers de 5, armes améliorables…), comme pour un cogneur du joueur
    { const ac = b.ra ? rivalArchCard(b) : null; apply(b, ac || (RIVP.on ? rivalPickCard(b, c) : c.find(o => o.t === 'sk') && rnd() < 0.7 ? c.find(o => o.t === 'sk') : pick(c))); } }
  if (lvl >= EVOMIN) for (const base of b.sk.filter(k => isWpn(k) && SK[k].dmg && !SK[k].evo)) { // les évolutions d'armes ne sont plus des cartes : on évolue les armes des rivaux comme avant (≈ 19 % des armes à 10, 28 % à 20, 32 % dès 30 ; une branche)
    if (rnd() >= Math.min(0.9, 0.3 + 0.0075*lvl)) continue; const c = WEVO.filter(r => r.evo === base && (raceOf(b) === 'humain' || SK[base].race === raceOf(b)));
    if (c.length) apply(b, { t:'sk', id:pick(c).id, rep:base }); }
  { const cap = lvl < 5 ? 0 : lvl < 15 ? 1 : lvl < 30 ? 2 : 3, ps = b.sk.filter(isPet); // comme pour le joueur : pas d'animal avant le donjon des animaux (niv. 5), puis une meute qui grandit lentement
    for (const id of ps.slice(cap)) { b.sk = b.sk.filter(k => k !== id); if (b.lv) delete b.lv[id]; } }
  if (lvl >= 10 && rnd() < 0.7*Math.min(1, (lvl - 10)/12) && !b.sk.some(k => SK[k] && SK[k].ult)) { const c = ULTIDS.filter(k => okRace(raceOf(b), k) && !SK[k].ud && (!SK[k].needPet || b.sk.some(isPet)) && (typeof ultOk !== 'function' || ultOk(b, k))); if (c.length) { let q = rnd()*c.reduce((a, k) => a + SK[k].w, 0), id = c[0]; for (const k of c) { q -= SK[k].w; if (q <= 0) { id = k; break; } } b.sk.push(id); } }
  b.lvl = lvl; rivalDepth(b); rivalGear(b); if (RIVB.on) rivalBoost(b); rivalReinc(b, prc);
  if (hasHands(b)) { /* 31/12 : MÊMES CONTRAINTES QUE LE JOUEUR : deux mains au plus, deux armes à une main de même famille ET même stat, le bouclier part avant l'arme */
    const ws = b.sk.filter(k => isWpn(k) && !isShield(k)).sort((a, c) => (wq(b, c) - wq(b, a)) || ((SK[c].dmg || 0) - (SK[a].dmg || 0))), keep = [];
    for (const k of ws) { const h = keep.reduce((n, x) => n + handsOf(x), 0) + handsOf(k), ok = h <= 2 && (!keep.length || (oneH(k) && keep.every(x => oneH(x) && wcls(x) === wcls(k) && wStatOf(x) === wStatOf(k)))); if (ok) keep.push(k); else { b.sk = b.sk.filter(x => x !== k); } }
    fixHands(b); }
  { const dl = domLv('che'), pc = dl >= 3 ? 3 : dl >= 1 ? 2 : 1, ps = b.sk.filter(isPet); for (const id of ps.slice(pc)) { b.sk = b.sk.filter(k => k !== id); if (b.lv) delete b.lv[id]; } } /* limite de familiers du joueur (Chenil du Domaine) */
  if (WLOOT.on && hasHands(b) && !weaponsEq(b).some(k => !isShield(k))) { /* 31/12 : un cogneur a TOUJOURS une arme (les rivaux aussi, dès le niveau 1) */ for (let t = 0; t < 6 && !weaponsEq(b).some(k => !isShield(k)); t++) { const e = weaponLoot(b, lvl); if (e) { b.lvl = Math.max(b.lvl || 1, lvl); lootEquipW(b, e); } } }
  { const ps = b.sk.filter(isPet); for (const id of ps.slice(3)) { b.sk = b.sk.filter(k => k !== id); if (b.lv) delete b.lv[id]; } } /* 19/12 : jamais plus de 3 familiers (un rival en avait jusqu'à 8 : approfondissement/renforts/réincarnations ajoutaient des familiers après le plafond) */
  return b;
}
/* APPROFONDISSEMENT des adversaires (15/12) : un joueur investit dans ses cartes (rangs de maîtrise aux niveaux 10/30/50/70/90, évolutions de sorts, techniques, familiers, passifs) ; les rivaux aussi, à un rythme moyen qui suit leur niveau (RIVD.k rangs par niveau, concentrés sur quelques cartes), sinon la profondeur du joueur n'est jamais mesurée contre un adversaire comparable. */
const RIVD = { on:true, k:1/6, ev:1/14 };
function rivalDepth(b){
  if (!RIVD.on) return; const L = b.lvl;
  let nr = Math.round(L*RIVD.k*(0.8 + rnd()*0.4)), guard = 0;
  while (nr > 0 && guard++ < 200) {
    const ids = b.sk.filter(id => { const c = gCat(id); if (!c) return false; const off = gOff(b, id); if (off == null) return false; const k = gPicks(b, id).length; return off + k < 5 && L >= GRT[off + k]; });
    if (!ids.length) break; ids.sort((x, y) => gPicks(b, y).length - gPicks(b, x).length); const id = rnd() < 0.7 ? ids[0] : pick(ids);
    b.rk = Object.assign({}, b.rk); b.rk[id] = gPicks(b, id) + (rnd() < 0.5 ? 'a' : 'b'); nr--; }
  let ne = Math.round(L*RIVD.ev*(0.8 + rnd()*0.4)); guard = 0;
  while (ne > 0 && guard++ < 60) {
    const sets = [techOffer(b), petOffer(b), qOffer(b)].filter(Boolean); if (!sets.length) break;
    try { apply(b, pick(pick(sets))); } catch (_) { break; } ne--; }
}
// les adversaires portent eux aussi de l'équipement (invisible), adapté à leur niveau : l'équipement du joueur est un atout, pas un déséquilibre
function rivalGear(b){
  const L = b.lvl, n = L < 4 ? 0 : L < 10 ? 2 : L < 20 ? 4 : L < 35 ? 6 : L < 60 ? 7 : 8; if (!n) return; /* 17/12 : équipé comme un joueur « normal » (un peu moins assidu) : 2 pièces dès le niv. 4, 4 vers 10, 6 vers 20, 7 vers 35, tout l'équipement vers 60 ; avant 0/3/5/6 */ // un peu plus de pièces et de rareté qu'avant : les paliers de rareté valent au moins +1, l'équipement du joueur pèse plus
  const q0 = L < 20 ? 1 : L < 40 ? 2 : L < 70 ? 3 : 3, sl = shuf(Object.keys(GSLOT)).slice(0, n), fam = GFAM3; b.gear = {};
  for (const s of sl) b.gear[s] = gearFill({ s:gtype(s), f:'rem', q:Math.max(0, q0 - (rnd() < 0.3 ? 1 : 0)), l:L, id:'r' + s, rv:1 }, b, true); // équipement v2 : mêmes règles que les pièces du joueur (échelle GEQ.rv)
  rivalDun(b);
}
/* 17/12 : passifs de donjon des adversaires : un joueur normal en a pris quelques-uns (1 vers le niv. 10, 2 vers 25, 3 vers 45, 4 vers 70) */
function rivalDun(b){
  const L = b.lvl, n = L < 10 ? 0 : L < 25 ? 1 : L < 45 ? 2 : L < 70 ? 3 : 4; if (!n || typeof DUNIDS === 'undefined') return; const r = raceOf(b);
  DUNOK = true;
  try { const P = DUNIDS.filter(id => dunOk(id) && SK[id].dunR === r && !SK[id].bst && !SK[id].ult && !b.sk.includes(id) && !blocked(b, id));
    for (let i = 0; i < n && P.length; i++) { let q = rnd()*P.reduce((a, k) => a + (SK[k].w || 1), 0), j = 0; for (; j < P.length - 1; j++) { q -= (SK[P[j]].w || 1); if (q <= 0) break; } b.sk.push(P[j]); P.splice(j, 1); } }
  finally { DUNOK = false; }
}
// À partir du niveau 50, on croise de plus en plus d'adversaires déjà réincarnés (statistiques renforcées, comme un cogneur du joueur) :
// les cogneurs de référence le sont aussi, donc tout le niveau de difficulté monte et la réincarnation devient la réponse.
const RVL = 30; // niveau dès lequel les rivaux d'un cogneur réincarné portent le bonus de leurs vies (avant : 50)
function rivalReinc(b, prc){
  if (prc != null) { // adversaire d'un cogneur précis (14/12, décision) : TOUJOURS le même nombre de vies que le cogneur, et le bonus des vies dès le niveau 1 (avant : une vie de moins avant 30, de plus après 50 : trop facile puis trop dur)
    const L = b.lvl, rc = prc; if (rc <= 0) return;
    const T = rc*rBonus(Math.max(55, L - 5)), no = (RACES[raceOf(b)] || {}).no || []; for (const q of ['str', 'agi', 'spd', 'mag']) if (b[q] != null && !no.includes(q)) b[q] += T; b.hp += T*3;
    b.rc = rc; return; }
  // nombre de vies : 1 vers le niveau 50, puis 2, 3, 4, 5 à mesure qu'on monte (±1 au hasard) ; chaque vie apporte son bonus, comme pour le joueur
  const L = b.lvl; if (L < 50 || rnd() >= clamp(0.5 + (L - 50)*0.05, 0.5, 1)) return;
  const rc = clamp(Math.round(1 + (L - 50)/8 + rnd()*2 - 1), 1, 5), T = rc*rBonus(Math.max(55, L - 5)), no = (RACES[raceOf(b)] || {}).no || [];
  for (const q of ['str', 'agi', 'spd', 'mag']) if (b[q] != null && !no.includes(q)) b[q] += T;
  b.hp += T*3; b.rc = rc;
}

for (const id of Object.keys(SK)) { const v = SK[id]; if (v.k === 'Arme' && v.dmg && v.race && v.race !== 'humain' && !(RACES[v.race] && RACES[v.race].arc) && v.dmg >= 9 && !v.evo) v.two = true; }
for (const id of Object.keys(SK)) { const v = SK[id]; if (v.k === 'Arme' && v.evo && v.race && v.race !== 'humain' && SK[v.evo] && SK[v.evo].two) v.two = true; } // les grosses armes de race se tiennent à deux mains

// ---- ⚒️ Forge de l'amitié (15/12) : dépense des éclats ✨ (recyclage, expéditions à deux) pour améliorer une pièce d'équipement ----
// Trois travaux : Remonter (niveau d'objet → niveau du cogneur, valeurs mises à l'échelle, jamais de baisse) ; Réorienter (la dernière stat devient celle choisie, valeur au milieu de sa fourchette ; « Polir » écarté : valeurs entières trop petites, fourchettes souvent réduites à un seul nombre) ;
// Rareté +1 (valeurs au moins au milieu de la nouvelle fourchette, + la stat que la rareté ajoute, tirée au hasard). Pièces v2 (valeurs fixes) seulement ; panoplies : remonter et polir, pas de rareté.
const FRG = { lv:1, ro:0.6, rq:1 }; // coûts relatifs (1 = éclats d'une pièce équivalente recyclée)
const FSI = { hp:'❤️', str:'💪', agi:'🐟', spd:'👟', mag:'🔮' };
const frgOk = it => !!(it && it.g && it.fx);
const frgBase = (it, L) => SHB[Math.min(5, gQ(it))]*(1 + L/20);
const frgKeys = it => { const ks = Object.keys(it.g); return ks; };
function frgPlan(b, it, kind){
  if (!frgOk(it)) return { no:'Ancienne pièce : la forge ne la connaît pas' };
  const q = gearQi(it), L = gearLv(it), np = it.np || 1, ks = frgKeys(it), g = Object.assign({}, it.g);
  if (kind === 'lv') { if (it.set) return { no:'Une pièce de panoplie garde son niveau' }; const L2 = Math.min(120, b.lvl || 1); if (L2 <= L) return { no:'Déjà au niveau de ' + b.name };
    let up = 0; for (const k of ks) { const f = x => gearScale(x)*gearBaseAt(x, k), v = Math.max(g[k], Math.round(g[k]*f(L2)/f(L))); if (v > g[k]) up++; g[k] = v; }
    if (!up) return { no:'Rien à gagner pour l’instant : réessaie quelques niveaux plus tard' };
    const wv = o => Object.keys(o).reduce((a, k) => a + o[k]/(k === 'hp' ? 6 : 1), 0), gain = (wv(g) - wv(it.g))/Math.max(0.5, wv(g)); /* coût ∝ gain relatif : une pièce recyclée équivalente par +50 % */
    return { cost:Math.max(1, Math.round(frgBase(it, L2)*FRG.lv*2*gain)), g, l:L2 }; }
  if (kind.startsWith('ro')) { const no = (RACES[raceOf(b)] || {}).no || [], last = ks[ks.length - 1], free = GST5.filter(k => !ks.includes(k) && !no.includes(k)), j = ks.length - 1; if (!free.length) return { no:'Toutes les stats sont déjà sur la pièce' };
    const to = kind.slice(3); if (to && !free.includes(to)) return { no:'?' }; const g2 = {}; for (const k of ks) if (k !== last) g2[k] = g[k]; if (to) g2[to] = gearVal(it.s, j < np, q, L, 0.5, it.rv, to);
    return { cost:Math.max(1, Math.round(frgBase(it, L)*FRG.ro)), last, free, g:g2, to }; }
  if (kind === 'rq') { if (it.set) return { no:'Une panoplie garde sa rareté' }; if (gQ(it) >= 4) return { no:'Déjà légendaire' };
    const q2 = gQ(it) + 1; if (q2 === 3 && (b.lvl || 1) < 6) return { no:'Épique : à partir du niveau 6' }; if (q2 === 4 && (b.lvl || 1) < 12) return { no:'Légendaire : à partir du niveau 12' };
    const [P, S] = GSTR[q2]; ks.forEach((k, i) => { g[k] = Math.max(g[k], gearVal(it.s, i < P, q2, L, 0.5, it.rv, k)); });
    const no = (RACES[raceOf(b)] || {}).no || [], free = GST5.filter(k => !ks.includes(k) && !no.includes(k)), add = Math.max(0, Math.min(P + S, ks.length + free.length) - ks.length);
    return { cost:Math.max(1, Math.round(SHB[q2]*(1 + L/20)*FRG.rq)), g, q:q2, np:P, add, free }; }
  if (kind === 'fx') { if (!FXE.on || it.set || gQ(it) < FXE.q0 || gQ(it) > 4) return { no:'Effet unique : pièces épiques et légendaires hors panoplie' }; const n = it.fxn || 0; if (n >= FXR.max) return { no:'Relances épuisées (' + FXR.max + ')' };
    return { cost:Math.max(1, Math.round(FXR.base*(1 + L/30)*Math.pow(FXR.mul, n))), n, has:!!it.fxe }; }
  return { no:'?' };
}
/* relance de l'effet unique (01/01) : tire un nouvel effet de la matière et une nouvelle valeur dans la plage ; prix qui monte à chaque relance (4 au plus par pièce) */
const FXR = { base:80, mul:1.6, max:4 };
function frgDo(b, it, kind){
  const p = frgPlan(b, it, kind); if (p.no || (kind.startsWith('ro') && !p.to) || (st.sh || 0) < p.cost) return null; st.sh -= p.cost; if (!st.sh) delete st.sh;
  if (kind === 'fx') { it.fxn = (it.fxn || 0) + 1; const old = it.fxe; delete it.fxe; fxeRoll(it, gearLv(it)); if (!it.fxe) it.fxe = old; }
  else if (kind === 'lv') { it.g = p.g; it.l = p.l; }
  else if (kind.startsWith('ro')) { if (!p.to) return null; it.g = p.g; if (!it.set) it.f = GFOF[Object.keys(it.g)[0]] || it.f; }
  else if (kind === 'rq') { const g = p.g, fr = p.free.slice(), ks = Object.keys(g); for (let i = 0; i < p.add && fr.length; i++) { const k = fr.splice(Math.floor(rnd()*fr.length), 1)[0], j = ks.length + i; { const ox = k === 'str' ? 'mag' : k === 'mag' ? 'str' : null, oi = ox ? fr.indexOf(ox) : -1; if (oi >= 0) fr.splice(oi, 1); } g[k] = gearVal(it.s, j < p.np, p.q, gearLv(it), rnd(), it.rv, k); } it.g = g; it.q = p.q; it.np = Math.min(p.np, Object.keys(g).length); }
  return p;
}
/* 30/12 (responsable) : une arme du butin n'a plus de niveau d'usage : rareté + niveau d'objet seulement, améliorables aux éclats comme l'équipement (remonter le niveau d'objet, rareté +1) */
function wfPlan(b, w, kind){
  if (!WLOOT.on || !wlOn(b) || !isWpn(w) || !b.sk.includes(w) || SK[w].evo) return { no:'?' };
  const q = wq(b, w), L = wIl(b, w);
  if (kind === 'lv') { const L2 = Math.min(120, b.lvl || 1); if (L2 <= L) return { no:'Déjà au niveau de ' + b.name };
    const gain = (wLs(L2)/(wLs(L)*wStale(b, w)) - 1); if (gain < 0.02) return { no:'Rien à gagner pour l’instant : réessaie quelques niveaux plus tard' };
    return { cost:Math.max(1, Math.round(SHB[Math.min(4, q)]*(1 + L2/20)*FRG.lv*2*Math.min(3, gain))), l:L2, from:L }; }
  if (kind === 'rq') { if (q >= 4) return { no:'Déjà légendaire' }; const q2 = q + 1; if (q2 === 3 && (b.lvl || 1) < 6) return { no:'Épique : à partir du niveau 6' }; if (q2 === 4 && (b.lvl || 1) < 12) return { no:'Légendaire : à partir du niveau 12' };
    return { cost:Math.max(1, Math.round(SHB[q2]*(1 + L/20)*FRG.rq)), q:q2, from:q }; }
  return { no:'?' };
}
function wfDo(b, w, kind){ const p = wfPlan(b, w, kind); if (p.no || (st.sh || 0) < p.cost) return null; st.sh -= p.cost; if (!st.sh) delete st.sh;
  if (kind === 'lv') wSetIl(b, w, p.l); else b.wq = Object.assign({}, b.wq, { [w]:p.q }); return p; }
const frgChips = (g, o, b) => Object.keys(g).map(k => { const d = o ? g[k] - (o[k] || 0) : 0, B = b ? gearBase(b, k) : 0, pc = B > 0 ? Math.round(100*g[k]/B) : 0; return `<span class="fgs${o && !o[k] ? ' nw' : d > 0 ? ' up' : ''}"${pc ? ` title="${pc} % de ta ${STATN[k]} de base"` : ''}><span aria-hidden="true">${FSI[k]}</span> +${sdv(k, g[k])}${pc ? `<small class="gpp">${pc} %</small>` : ''}${d > 0 && o[k] ? `<small class="fgup">▲${sdv(k, d)}</small>` : ''}<span class="sr"> ${STATN[k]}</span></span>`; }).join('');
// Enchantement d'arme (éclats ✨) : remplace l'imprégnation d'arme de la Forge des sorts. Rang 1 = élément au choix, rangs 2-3 = mêmes chances que l'ancienne imprégnation (IMBP), donc déjà équilibrés. x:1 = enchantement (ne rend aucun sort).
const ENC = { c:[60, 110, 180], ch:0.5, L:30 };
const encMul = b => 1 + (b.lvl || 1)/ENC.L;
const encCost = (b, l) => Math.round(ENC.c[l - 1]*encMul(b));
function encPlan(b, w, e){
  if (!isWpn(w) || !b.sk.includes(w)) return { no:'?' };
  const im = imbOf(b, w);
  if (im && !im.x) return { no:'Imprégnée à la Forge des sorts : défais-la là-bas pour l’enchanter ici', old:1 };
  if (!im) return e && ELEM[e] ? { cost:encCost(b, 1), l:1, e } : { no:'?' };
  if (e && e !== im.e) return ELEM[e] ? { cost:Math.round(encCost(b, 1)*ENC.ch), l:im.l, e, sw:1 } : { no:'?' };
  if (im.l >= 3) return { no:'Rang maximum' };
  return { cost:encCost(b, im.l + 1), l:im.l + 1, e:im.e, up:1 };
}
function encDo(b, w, e){
  const p = encPlan(b, w, e); if (p.no || (st.sh || 0) < p.cost) return null;
  st.sh -= p.cost; if (!st.sh) delete st.sh; b.imb = Object.assign({}, b.imb); b.imb[w] = { e:p.e, l:p.l, sl:1, x:1 }; return p;
}
const encUc = t => t ? t[0].toUpperCase() + t.slice(1) : t;
const encTxt = (e, l) => `${IMBTXT[e]} ${Math.round(IMBP[e][l - 1]*ENCK[l - 1]*100)} % des coups`;
const encRk = l => `<span class="encrk" aria-label="rang ${l} sur 3">${[1, 2, 3].map(i => `<i class="${i <= l ? 'on' : ''}"></i>`).join('')}</span>`;
// ---- 🎟️ 2ᵉ puits d'éclats (17/12) : acheter des jetons d'activité 🧭 / 🤝 avec les éclats du cogneur ----
// Prix = 1,2 × les éclats d'une expédition PARFAITE (10 vagues) à ce niveau : même une course réussie ne rembourse jamais le jeton (pas de boucle). 2 achats par jour et par type, le 2ᵉ ×1,8 ; tampon de +2 au-delà du maximum (3).
const ATB = { f:1.2, up:1.8, day:2, w:10 };
const atbBase = lv => Math.ceil(ATB.w*(2 + Math.floor(lv/15))*(1 + lv/60)*ATB.f);
function atbDay(b){ const d = today(); if (!b.atb || typeof b.atb !== 'object' || b.atb.d !== d) b.atb = { d, x:0, t:0 }; return b.atb; }
const atbKey = k => k;
function atbPlan(b, k){ const D = ATK[k], o = atbDay(b), n = o[atbKey(k)] || 0, have = atkN(k, b), L = (b && b.lvl) || 1;
  const cost = Math.round(atbBase(L)*Math.pow(ATB.up, n));
  if (n >= ATB.day) return { no:'Limite du jour atteinte : reviens demain', cost, n, have };
  if (have >= D.mx + D.bf) return { no:`Réserve pleine (${D.mx + D.bf})`, cost, n, have };
  return { cost, n, have, can:(st.sh || 0) >= cost }; }
function atbBuy(b, k){ const p = atbPlan(b, k); if (p.no || !p.can) return null; const o = atbDay(b), a = atk(k, b);
  st.sh -= p.cost; if (!st.sh) delete st.sh; o[atbKey(k)] = (o[atbKey(k)] || 0) + 1; a.n++; if (a.n >= ATK[k].mx) a.t = null; save(); return p; }
function atbHtml(b){ return ['x'].map(k => { const D = ATK[k], p = atbPlan(b, k), left = ATB.day - p.n, pips = Array.from({ length:ATB.day }, (_, i) => `<i class="${i < p.n ? 'on' : ''}"></i>`).join('');
  return `<div class="atbc${p.no ? ' off' : ''}"><span class="atbi" aria-hidden="true">${D.ic}</span><span class="fgt"><b>Jeton ${D.n === 'Traversée' ? 'de Traversée' : 'd’expédition'}</b><small>${p.have > D.mx ? `${p.have} en réserve (+${p.have - D.mx})` : `${p.have}/${D.mx} en réserve`}${p.no ? ' · ' + esc(p.no) : ` · ${left} achat${left > 1 ? 's' : ''} restant${left > 1 ? 's' : ''} aujourd’hui`}</small><span class="atbp" aria-hidden="true">${pips}</span></span>${p.no ? '' : `<button type="button" class="${p.can ? 'go' : ''}" data-atb="${k}"${p.can ? '' : ' disabled'} aria-label="Acheter un jeton ${D.n} pour ${p.cost} éclats">✨ ${p.cost}${p.can ? '' : `<small>il manque ${p.cost - (st.sh || 0)}</small>`}</button>`}</div>`; }).join(''); }
// ---- 🎨 Atelier de prestige (18/12) : 2ᵉ puits d'éclats, purement cosmétique. b.cos = { own:{id:1}, frame:id|null, title:id|null } ; achat unique par cogneur, éclats détruits, +15 % par achat successif. ----
const COSF = [['bronze', 'Bronze', '#cd7f32', 300], ['argent', 'Argent', '#cfd6dd', 600], ['or', 'Or', '#ffc93c', 1200], ['rubis', 'Rubis', '#e0314b', 2400], ['prisme', 'Prisme', '#b57bff', 4800]];
const COST = [['t_app', 'Apprenti brutal', 400], ['t_gueule', 'Gueule cassée', 500], ['t_poing', 'Poing d’acier', 650], ['t_terreur', 'Terreur du ring', 800], ['t_briseur', 'Briseur d’os', 1000], ['t_tete', 'Tête dure', 1250], ['t_pitie', 'Sans pitié', 1500], ['t_ecum', 'Écumeur d’arènes', 1800], ['t_maitre', 'Maître cogneur', 2100], ['t_legende', 'Légende vivante', 2400], ['t_fleau', 'Fléau des champions', 2700], ['t_roi', 'Roi de la baston', 3000]];
const COSK = { f:{ L:COSF.map(x => ({ id:'f_' + x[0], n:x[1], c:x[2], p:x[3] })) }, t:{ L:COST.map(x => ({ id:x[0], n:x[1], p:x[2] })) } }, COSALL = [...COSK.f.L, ...COSK.t.L], COSUP = 1.15;
const cosOf = b => (b && b.cos && typeof b.cos === 'object') ? b.cos : null;
const cosHas = (b, id) => !!(cosOf(b) && b.cos.own && b.cos.own[id]);
const cosN = b => cosOf(b) && b.cos.own ? Object.keys(b.cos.own).length : 0;
const cosPrice = (b, id) => { const d = COSALL.find(x => x.id === id); return d ? Math.round(d.p*(1 + ((b && b.lvl) || 1)/60)*Math.pow(COSUP, cosN(b))) : 0; };
function cosClean(c){ if (!c || typeof c !== 'object' || Array.isArray(c)) return undefined; const ok = new Set(COSALL.map(x => x.id)), own = {};
  if (c.own && typeof c.own === 'object') for (const k of Object.keys(c.own)) if (ok.has(k) && c.own[k]) own[k] = 1;
  const r = { own }; r.frame = typeof c.frame === 'string' && c.frame.startsWith('f_') && own[c.frame] ? c.frame : null; r.title = typeof c.title === 'string' && c.title.startsWith('t_') && own[c.title] ? c.title : null; return r; }
function cosBuy(b, id){ const d = COSALL.find(x => x.id === id); if (!d || cosHas(b, id)) return null; const p = cosPrice(b, id); if ((st.sh || 0) < p) return null;
  st.sh -= p; if (!st.sh) delete st.sh; b.cos = cosClean(b.cos) || { own:{}, frame:null, title:null }; b.cos.own[id] = 1; b.cos[id[0] === 'f' ? 'frame' : 'title'] = id; save(); return { cost:p, d }; }
function cosEq(b, id){ if (!cosHas(b, id)) return false; const k = id[0] === 'f' ? 'frame' : 'title'; b.cos[k] = b.cos[k] === id ? null : id; save(); return true; }
const cosFrame = b => { const c = cosOf(b); return c && c.frame ? COSK.f.L.find(x => x.id === c.frame) || null : null; };
const cosTitle = b => { const c = cosOf(b); return c && c.title ? COSK.t.L.find(x => x.id === c.title) || null : null; };
const cosFrCl = b => { const f = cosFrame(b); return f ? ' cfr ' + f.id : ''; };
function cosHtml(b){ const sh = st.sh || 0, c = cosOf(b) || {};
  const row = (d, kind) => { const own = cosHas(b, d.id), on = kind === 'f' ? c.frame === d.id : c.title === d.id, pr = cosPrice(b, d.id), can = sh >= pr;
    const pv = kind === 'f' ? `<span class="cpv cfr ${d.id}" aria-hidden="true"><i></i></span>` : `<span class="cpv ctt" aria-hidden="true">🏷️</span>`;
    const act = own ? `<button type="button" class="${on ? '' : 'go'}" data-ce="${d.id}" aria-pressed="${on}">${on ? 'Retirer' : 'Équiper'}</button>` : `<button type="button" class="${can ? 'go' : ''}" data-cb="${d.id}"${can ? '' : ' disabled'} aria-label="Acheter ${esc(d.n)} pour ${pr} éclats">✨ ${pr}</button>`;
    return `<div class="cos${on ? ' on' : ''}${own ? ' own' : ''}">${pv}<span class="cn"><b${kind === 'f' ? ` style="color:${d.c}"` : ''}>${esc(d.n)}</b>${own ? `<small>${on ? 'Équipé' : 'Possédé'}</small>` : can ? '' : `<small>Il manque ${pr - sh} ✨</small>`}</span>${act}</div>`; };
  const cat = (key, ic, nm, K, kind) => { const own = K.L.filter(d => cosHas(b, d.id)).length, eqd = K.L.find(d => kind === 'f' ? c.frame === d.id : c.title === d.id);
    return `<details class="atc" data-atc="${key}"${FGS['c' + key] != null ? (FGS['c' + key] ? ' open' : '') : (key === 'f' ? ' open' : '')}><summary><span aria-hidden="true">${ic}</span> <b>${nm}</b> <small>${own}/${K.L.length}${eqd ? ' · ' + esc(eqd.n) : ''}</small></summary><div class="cosl">${K.L.map(d => row(d, kind)).join('')}</div></details>`; };
  return `<details class="atel" id="atel"${FGS.at ? ' open' : ''}><summary><span aria-hidden="true">🎨</span> <b>Atelier</b> <small title="Pur style : les éclats dépensés sont détruits. Chaque achat renchérit le suivant de 15 %.">${cosN(b)}/${COSALL.length}</small></summary>
    ${cat('f', '🖼️', 'Cadres', COSK.f, 'f')}${cat('t', '🏷️', 'Titres', COSK.t, 't')}
    <p class="small dim cosn">Pur style, éclats détruits · +15 % par achat.</p></details>`; }
let FGS = { i:null };
function frgOpen(b, back){
  const rows = [...Object.keys(GSLOT).map(k => b.gear && b.gear[k]).filter(Boolean).map(it => ({ it, eq:1 })), ...lootBin(b).filter(d => d.t === 'g').map(d => ({ it:d.it, eq:0 })).sort((x, y) => gearWorth(y.it) - gearWorth(x.it))].filter(r => frgOk(r.it)).slice(0, 40);
  const sh = st.sh || 0, sel = rows.findIndex(r => r.it.id === FGS.i), again = msg => { frgOpen(b, back); if (msg) toast(msg); };
  const act = (it, kind, lbl, ic, txt) => { const p = frgPlan(b, it, kind); if (p.no) return `<div class="fga off"><span class="fgi" aria-hidden="true">${ic}</span><span class="fgt"><b>${lbl}</b><small>${esc(p.no)}</small></span></div>`;
    if (kind === 'ro') { const can = sh >= p.cost; return `<div class="fga ro"><span class="fgi" aria-hidden="true">${ic}</span><span class="fgt"><b>${lbl} · ✨ ${p.cost}</b><small>${FSI[p.last]} ${STATN[p.last]} devient :${can ? '' : ` (il manque ${p.cost - sh} ✨)`}</small><span class="fgro">${p.free.map(k => { const v = frgPlan(b, it, 'ro:' + k).g[k]; return `<button type="button" data-fg="ro:${k}"${can ? '' : ' disabled'} aria-label="Remplacer ${STATN[p.last]} par ${STATN[k]} (+${v}) pour ${p.cost} éclats"><span aria-hidden="true">${FSI[k]}</span> +${v}</button>`; }).join('')}</span></span></div>`; }
    const prev = kind === 'lv' ? `<span class="fgp">${frgChips(p.g, it.g, b)}</span><small>Niveau ${gearLv(it)} → ${p.l}</small>` : `<span class="fgp">${frgChips(p.g, it.g, b)}</span><small><span style="color:${GRAR[p.q].c}">${GRAR[p.q].n}</span>${p.add ? ` · +${p.add} stat au hasard` : ''}</small>`;
    const can = sh >= p.cost; return `<div class="fga"><span class="fgi" aria-hidden="true">${ic}</span><span class="fgt"><b>${lbl}</b>${prev}</span><button type="button" class="${can ? 'go' : ''}" data-fg="${kind}"${can ? '' : ' disabled'} aria-label="${lbl} pour ${p.cost} éclats">✨ ${p.cost}${can ? '' : `<small>il manque ${p.cost - sh}</small>`}</button></div>`; };
  const wps = (b.sk || []).filter(isWpn), wsel = FGS.w && wps.includes(FGS.w) ? FGS.w : null;
  const wcard = w => { const im = imbOf(b, w), on = w === wsel, q = wq(b, w), ec = im ? ELEM[im.e].c : RAR[q].c;
    const sub0 = im ? `<span style="color:${ELEM[im.e].c}">${ELEM[im.e].ic} ${encUc(ELEM[im.e].n)}</span> ${encRk(im.l)}${im.x ? '' : ' · Forge des sorts'}` : '<span class="dim">Sans élément</span>'; const sub = sub0 + ' ' + (typeof wsPill === 'function' ? wsPill(w, 'ostat inl') : '');
    let body = '';
    const wfa = (kind, lbl, ic, txt) => { const p = wfPlan(b, w, kind); if (p.no) return `<div class="fga off"><span class="fgi" aria-hidden="true">${ic}</span><span class="fgt"><b>${lbl}</b><small>${esc(p.no)}</small></span></div>`; const can = sh >= p.cost;
      return `<div class="fga"><span class="fgi" aria-hidden="true">${ic}</span><span class="fgt"><b>${lbl}</b><small>${kind === 'lv' ? `Niveau d’objet ${p.from} → ${p.l}` : `<span style="color:${RAR[p.q].c}">${RAR[p.q].n}</span> · ${wN(w, p.q)}`}</small></span><button type="button" class="${can ? 'go' : ''}" data-wf="${kind}"${can ? '' : ' disabled'} aria-label="${lbl} pour ${p.cost} éclats">✨ ${p.cost}${can ? '' : `<small>il manque ${p.cost - sh}</small>`}</button></div>`; };
    const wfb = on && WLOOT.on && wlOn(b) && !SK[w].evo ? wfa('lv', 'Remonter', '⬆️') + wfa('rq', 'Rareté +1', '🌟') : '';
    if (on) { const p0 = encPlan(b, w, im ? null : 'feu');
      if (p0.old) body = `<div class="fga off"><span class="fgi" aria-hidden="true">🔥</span><span class="fgt"><b>Imprégnée</b><small>${esc(p0.no)}</small></span></div>`;
      else if (!im) { const c = encCost(b, 1), can = sh >= c;
        body = `<div class="fga ro"><span class="fgi" aria-hidden="true">✨</span><span class="fgt"><b>Choisis un élément · ✨ ${c}</b><small>Effet visible sur l’arme + petite chance à chaque coup.${can ? '' : ` Il manque ${c - sh} ✨.`}</small></span><span class="encel">${Object.keys(ELEM).map(e => `<button type="button" class="${can ? 'go' : ''}" data-en="${e}" style="--ec:${ELEM[e].c}"${can ? '' : ' disabled'}><span aria-hidden="true">${ELEM[e].ic}</span>${encUc(ELEM[e].n)}<small>${encTxt(e, 1)}</small></button>`).join('')}</span></div>`; }
      else { const pu = encPlan(b, w), now = `<small>${encUc(encTxt(im.e, im.l))}</small>`;
        body = pu.no ? `<div class="fga off"><span class="fgi" aria-hidden="true">⬆️</span><span class="fgt"><b>${esc(pu.no)}</b>${now}</span></div>`
          : `<div class="fga"><span class="fgi" aria-hidden="true">⬆️</span><span class="fgt"><b>Rang ${pu.l}</b><small>${encUc(encTxt(im.e, pu.l))}</small></span><button type="button" class="${sh >= pu.cost ? 'go' : ''}" data-en="+"${sh >= pu.cost ? '' : ' disabled'} aria-label="Rang ${pu.l} pour ${pu.cost} éclats">✨ ${pu.cost}${sh >= pu.cost ? '' : `<small>il manque ${pu.cost - sh}</small>`}</button></div>`;
        const cs = Math.round(encCost(b, 1)*ENC.ch), can = sh >= cs;
        body += `<div class="fga ro"><span class="fgi" aria-hidden="true">🔄</span><span class="fgt"><b>Changer d’élément · ✨ ${cs}</b><small>Garde le rang ${im.l}.${can ? '' : ` Il manque ${cs - sh} ✨.`}</small></span><span class="encel">${Object.keys(ELEM).filter(e => e !== im.e).map(e => `<button type="button" class="${can ? 'go' : ''}" data-en="${e}" style="--ec:${ELEM[e].c}"${can ? '' : ' disabled'}><span aria-hidden="true">${ELEM[e].ic}</span>${encUc(ELEM[e].n)}<small>${encTxt(e, im.l)}</small></button>`).join('')}</span></div>`; } }
    return `<div class="fgc${on ? ' on' : ''}" style="--rc:${ec}"><button type="button" class="fgh" data-fw="${esc(w)}" aria-expanded="${on}"><span class="fgic" aria-hidden="true">${ICO[w] || '🗡️'}</span><span class="fgn"><b>${esc(wN(w, q))}</b><small>${sub}</small></span></button>${on ? `<div class="fgx">${wfb}${body}</div>` : ''}</div>`; };
  const fxa = it => { const p = frgPlan(b, it, 'fx'); if (p.no) return it.set || gQ(it) < FXE.q0 ? '' : `<div class="fga off"><span class="fgi" aria-hidden="true">🎲</span><span class="fgt"><b>Relancer l’effet</b><small>${esc(p.no)}</small></span></div>`; const can = sh >= p.cost;
    return `<div class="fga"><span class="fgi" aria-hidden="true">🎲</span><span class="fgt"><b>${p.has ? 'Relancer l’effet' : 'Donner un effet'}</b><small>${p.has ? 'Nouvel effet et nouvelle valeur au hasard · ' : ''}relance ${p.n + 1}/${FXR.max}</small>${fxeHtml(it)}</span><button type="button" class="${can ? 'go' : ''}" data-fg="fx"${can ? '' : ' disabled'} aria-label="Relancer l’effet pour ${p.cost} éclats">✨ ${p.cost}${can ? '' : `<small>il manque ${p.cost - sh}</small>`}</button></div>`; };
  const card = (r, i) => { const it = r.it, q = gQ(it), on = i === sel;
    return `<div class="fgc${on ? ' on' : ''}" style="--rc:${GRAR[q].c}"><button type="button" class="fgh" data-fi="${i}" aria-expanded="${on}"><span class="fgic" aria-hidden="true">${GTYPES[it.s][1]}</span><span class="fgn"><b>${esc(gearName(it))}</b><small><span style="color:${GRAR[q].c}">${GRAR[q].n}</span> · niv. ${gearLv(it)}${r.eq ? ' · <b class="fgeq">portée</b>' : ''}</small></span><span class="fgcs">${frgChips(it.g, null, b)}</span></button>${it.fxe ? `<div class="fgfx">${fxeHtml(it)}</div>` : ''}
      ${on ? `<div class="fgx">${act(it, 'lv', 'Remonter', '⬆️')}${act(it, 'ro', 'Réorienter', '🔄')}${act(it, 'rq', 'Rareté +1', '🌟')}${fxa(it)}</div>` : ''}</div>`; };
  openOv(`<div class="row hpg"><button type="button" id="fgback">← Retour</button><h2 id="ovt" style="margin:0">⚒️ Forge de l’amitié</h2></div>
    <div class="box fghd"><span class="fgsh"><span aria-hidden="true">✨</span> <b>${sh}</b> éclat${sh > 1 ? 's' : ''}</span><span class="small dim">à toi · gagnés au recyclage, en Traversée et aux niveaux de classe</span></div>
    ${fh('frg', '⚒️', '<b>Tes éclats ✨</b> servent ici : améliorer une pièce, enchanter une arme ou se faire beau (🎨 Atelier).')}
    ${wps.length ? `<h3 class="fgh3">🗡️ ${WLOOT.on ? 'Armes' : 'Enchanter une arme'}</h3><div class="fgl">${wps.map(wcard).join('')}</div><h3 class="fgh3">🧥 Équipement</h3>` : ''}
    ${rows.length ? `<p class="small dim fgintro">Choisis une pièce : remonte-la à ton niveau, change une stat, ou monte sa rareté.</p><div class="fgl">${rows.map(card).join('')}</div>` : `<div class="box"><p class="dim" style="margin:0">Aucune pièce à forger : équipe ou garde une pièce d’équipement au coffre.</p></div>`}
    ${cosHtml(b)}`, { esc:() => back && back() });
  const atl = ovc.querySelector('#atel'); if (atl) atl.addEventListener('toggle', e => { if (e.target === atl) FGS.at = atl.open; }); ovc.querySelectorAll('.atc').forEach(d => d.addEventListener('toggle', () => { FGS['c' + d.dataset.atc] = d.open; }));
  ovc.querySelectorAll('[data-cb]').forEach(bt => bt.addEventListener('click', () => { const r = cosBuy(b, bt.dataset.cb); if (!r) return; stat('forge'); refresh(); try { sfx('rare'); } catch (_) {} again(`🎨 ${r.d.n} acheté (−${r.cost} ✨) et équipé`); }));
  ovc.querySelectorAll('[data-ce]').forEach(bt => bt.addEventListener('click', () => { if (cosEq(b, bt.dataset.ce)) { refresh(); again(); } }));
  ovc.querySelector('#fgback').addEventListener('click', () => back && back());
  ovc.querySelectorAll('[data-atb]').forEach(bt => bt.addEventListener('click', () => { const k = bt.dataset.atb, p = atbBuy(b, k); if (!p) return; stat('forge'); save(); refresh(); try { sfx('rare'); } catch (_) {} again(`${ATK[k].ic} +1 jeton ${ATK[k].n} · −${p.cost} ✨`); }));
  ovc.querySelectorAll('[data-fw]').forEach(bt => bt.addEventListener('click', () => { const w = bt.dataset.fw; FGS.w = FGS.w === w ? null : w; FGS.i = null; again(); }));
  ovc.querySelectorAll('[data-wf]').forEach(bt => bt.addEventListener('click', () => { const w = wsel; if (!w) return; const k = bt.dataset.wf, p = wfDo(b, w, k); if (!p) return; stat('forge'); save(); refresh(); try { sfx('rare'); } catch (_) {} again(k === 'lv' ? `⬆️ ${wN(w, wq(b, w))} : niveau d’objet ${p.l}` : `🌟 ${wN(w, p.q)}`); }));
  ovc.querySelectorAll('[data-en]').forEach(bt => bt.addEventListener('click', () => { const w = wsel; if (!w) return; const k = bt.dataset.en, p = encDo(b, w, k === '+' ? null : k); if (!p) return;
    stat('forge'); save(); refresh(); try { sfx('rare'); } catch (_) {} again(`${ELEM[p.e].ic} ${wN(w, wq(b, w))} : ${p.up ? 'rang ' + p.l : p.sw ? ELEM[p.e].n : 'enchantée (' + ELEM[p.e].n + ')'}`); }));
  ovc.querySelectorAll('[data-fi]').forEach(bt => bt.addEventListener('click', () => { const r = rows[+bt.dataset.fi]; FGS.i = FGS.i === r.it.id ? null : r.it.id; FGS.w = null; again(); }));
  ovc.querySelectorAll('[data-fg]').forEach(bt => bt.addEventListener('click', () => { const r = rows[sel]; if (!r) return; const k = bt.dataset.fg, p = frgDo(b, r.it, k); if (!p) return;
    stat('forge'); save(); refresh(); try { sfx('rare'); uiBurst(k === 'rq' ? '#ffb02e' : '#ffd77a', ['🔨', '✨', '⚒️'], 12); } catch (_) {} again(k === 'fx' ? `🎲 ${gearName(r.it)} : ${FXE[r.it.fxe.k].n}` : k === 'lv' ? `⬆️ ${gearName(r.it)} : niveau ${r.it.l}` : k.startsWith('ro') ? `🔄 ${gearName(r.it)} : ${STATN[k.slice(3)]}` : `🌟 ${gearName(r.it)} : ${GRAR[r.it.q].n.toLowerCase()}`); }));
  const f = ovc.querySelector('.fgc.on [data-fg]:not([disabled]), .fgc.on [data-en]:not([disabled])') || ovc.querySelector('.fgc.on .fgh'); if (f) f.focus({ preventScroll:true });
}

// ---- 🏺 Reliquaire des panoplies : coffre PARTAGÉ de l'écurie, réservé aux pièces de set (st.rel). On déplace, on ne copie jamais : une pièce est dans un seul coffre ou au Reliquaire. Le tri auto et le recyclage n'y touchent pas. ----
function relOpen(b, back){
  const R = st.rel || [], full = lootN(b) >= LOOTCAP;
  const row = (it, i) => { const d = { t:'g', it }, G = GSETS[it.set], sc = GSYC[G.sty], req = lootReq(d), lock = b.lvl < req, col = lootCol(d);
    return `<div class="ltc chsetc" style="--rc:${col};--sc:${sc}"><span class="lti" aria-hidden="true">${lootIc(d)}</span><div class="ltm"><b style="color:${col}">${esc(lootNm(d))}</b><span class="chbd"><i class="chq" style="--qc:${col}">${esc(lootRN(d))}</i><i class="chl">niv. ${lootLv(d)}</i>${lock ? `<i class="chl bad">niv. ${req} requis</i>` : ''}</span><i class="chset" style="--sc:${sc}">🧩 ${esc(G.n.replace(/^(du |de la |de l’|de )/, ''))} · ${GSTYN[G.sty]}</i>${lootStatChips(b, d)}</div>
      <div class="lta"><button type="button" class="go" data-rl="${i}"${full ? ' disabled title="Coffre plein"' : ''}>Prendre pour ${esc(b.name)}</button></div></div>`; };
  openOv(`<div class="row hpg"><button type="button" id="rlback">← Retour</button><h2 id="ovt" style="margin:0">🏺 Reliquaire des panoplies</h2></div>
    <p class="small dim" style="margin:6px 0">Partagé par tous tes cogneurs. Une pièce déposée n’est plus dans aucun coffre : la prendre la met dans celui de <b>${esc(b.name)}</b>. Jamais recyclée ici.</p>
    ${R.length ? R.map(row).join('') : '<div class="box"><p class="dim" style="margin:0">Vide. Dans un coffre, touche 🏺 sur une pièce de panoplie pour la mettre ici.</p></div>'}`);
  const ovc = ovEl; ovc.querySelector('#rlback').addEventListener('click', () => back ? back() : closeOv());
  ovc.querySelectorAll('[data-rl]').forEach(bt => bt.addEventListener('click', () => { const i = +bt.dataset.rl, it = R[i]; if (!it || lootN(b) >= LOOTCAP) return; R.splice(i, 1); lootBin(b).push({ t:'g', it }); save(); refresh(); relOpen(b, back); toast(`📦 ${lootNm({ t:'g', it })} pris pour ${b.name}`); }));
}

/* ---------- 18/12 (conseil de gamers) : durée estimée jusqu'au prochain grand palier (niv. 50 puis 100), en jours à FIGHTS jetons par jour ; hypothèse : adversaires de ton niveau, 80 % de victoires ; sert à l'affichage « ≈ N j » seulement ---------- */
const ETAWIN = 0.8;
function etaTarget(b){ return b.lvl < 50 ? 50 : b.lvl < LVMAX ? LVMAX : 0; }
function etaDays(b){ const T = etaTarget(b); if (!T) return null; let xp = 0;
  for (let l = b.lvl; l < T; l++) { const c = Object.assign(Object.create(Object.getPrototypeOf(b)), b, { lvl:l }), g = xpGain(c, { lvl:l }, true)*ETAWIN + xpGain(c, { lvl:l }, false)*(1 - ETAWIN); if (g <= 0) return null; xp += (xpNeed(l) - (l === b.lvl ? (b.xp || 0) : 0))/g; }
  return { t:T, d:Math.max(1, Math.ceil(xp/FIGHTS)), n:Math.round(xp) }; }

/* 18/12 : astuce du Tri auto avec action en 1 tap (bandeau persistant, conseil UX) */
function lootHintSnack(b){ if (document.getElementById('lhsnk')) return; if (document.body.classList.contains('fighting') || document.body.classList.contains('foes') || (typeof ovEl !== 'undefined' && !ovEl.hidden)) { setTimeout(() => { try { lootHintSnack(b); } catch (_) {} }, 4000); return; } /* 31/12 : jamais par-dessus un combat ni la feuille des adversaires (agent B) */ const d = document.createElement('div'); d.id = 'lhsnk'; d.setAttribute('role', 'status');
  d.innerHTML = `<span class="lhs-t">💡&nbsp;<b>Trop de butin ?</b> Le Tri auto de ${esc(b.name)} équipe le mieux et recycle le reste.</span><span class="lhs-b"><button type="button" class="go" data-lh="on">🤖 Activer</button><button type="button" data-lh="no">Plus tard</button></span>`;
  d.addEventListener('click', e => { const k = e.target.closest('[data-lh]'); if (!k) return; if (k.dataset.lh === 'on') { b.lauto = true; try { save(); } catch (_) {} try { toast('🤖 Tri auto activé pour ' + b.name + ' (réglable dans le coffre).'); } catch (_) {} } d.remove(); });
  document.body.appendChild(d); }

/* 21/12 : améliorations de rareté en pastilles « avant → après » (moins de texte) */
function mxHtml(m){ const pl = (r, x, cl) => r == null ? '<i class="mxp new">Nouveau</i>' : `<i class="mxp ${cl}" style="--rc:${RAR[r].c}" title="${esc(RAR[r].n)}">${m.pct ? '+' + x + ' %' : '×' + String(x).replace('.', ',')}</i>`;
  return `<span class="mxr" title="Avant → après">${pl(m.a, m.am, 'av')}<em aria-hidden="true">➜</em>${pl(m.b, m.bm, 'ap')}</span>`; }

/* 21/12 : descriptions d'évolutions et de maîtrises en PASTILLES : la phrase est découpée en 2-4 clauses courtes, les nombres (+20 %, ×1,5, 3 tours) ressortent en gras ; texte complet en info-bulle */
function dPills(d){ if (!d) return ''; const t = String(d).replace(/\s+/g, ' ').replace(/^Évolution de [^:]*:\s*/, '').replace(/Tu te soignes de (\d+ ?%) des dégâts/g, '💚 Soin $1 des dégâts').replace(/l’adversaire est retardé et agit plus tard/g, '⏱️ retarde l’adversaire');
  const cl = t.split(/[.;]\s+|\s+[·—]\s+/).map(x => x.trim().replace(/[\s.;,:]+$/, '')).filter(x => x.length > 2).slice(0, 3);
  const em = x => esc(x).replace(/([+−×-]?\d[\d,.]*\s?(?:%|tours?|actions?|coups?|PV|fois)?)/g, '<b>$1</b>'), cut = x => x.length > 96 ? x.slice(0, 94).replace(/\s\S*$/, '') + '…' : x;
  return `<span class="dpx" title="${esc(d)}">${cl.map(x => `<i class="dp">${em(cut(x))}</i>`).join('')}</span>`; }
