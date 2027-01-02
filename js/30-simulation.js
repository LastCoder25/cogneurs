// ================== SIMULATION ==================
// renfort apporté par un compagnon de soutien : nom du renfort et son effet (null si aucun à ce niveau)
function petBuffOf(x, p){
  const beh = PBEH[p.id] || p.id, T = [];
  let n = '';
  if (beh === 'biche' && p.lv >= 2) { const st = isArc(x.f) ? 'Magie' : 'Force'; T.push(`+${p.lv === 3 ? 2 : 1} ${st}`); if (p.lv === 3) T.push('+1 Agilité'); n = isArc(x.f) ? 'Souffle de magie' : 'Élan de vigueur'; }
  if (p.id === 'chat') { if (p.lv === 3) T.push('+1 Agilité'); if (p.lv >= 2) T.push(`soigne ${p.lv === 3 ? 5 : 3} % de ta vie à chaque coup porté`); if (T.length) n = 'Griffes de soutien'; }
  return T.length ? { n, t:T.join(' · ') } : null;
}
// Effets des techniques évoluées (E = outils du moteur en cours : burn, poison, hurt, addCh, base, pets)
function techApply(E, a, d, id, r, o, te){
  const af = te.af ? 1 : 0;
  if (te.f === 'sism' && d.hp > 0) { if (!r.stun && rnd() < 0.25 + 0.15*af) { d.stun = true; r.stun = true; } E.pets(3 + 3*af); }
  if (te.f === 'fant') a.ghost = 1 + af;
  if (te.e && d.hp > 0) {
    const l = 1 + (te.s ? 1 : 0) + (te.ap ? 1 : 0), s = te.s, m2 = 1 + 0.5*(l - 1); r.im = te.e;
    if (!(o.sureFx || rnd() < Math.min(0.9, IMBP[te.e][l - 1]*(o.burst ? 1.4/o.burst : 1) + 0.15 + (id === 'bond' ? 0.15 : 0) + (te.e === 'eclair' && s === 'b' ? 0.2 : 0)))) return;
    const bonus = v => { if (d.hp > 0) r.dmg = (r.dmg || 0) + E.hurt(d, v); };
    if (te.e === 'eclair' && cold(d) && E.react) E.react(a, d, 'eclair', (r.dmg || 0) + E.base()*0.6); // Conduction
    if (te.e === 'feu') { const was = d.burn > 0; E.burn(a, d, m2*(s === 'a' ? 1.6 : 1)); r.burn = true; if (s === 'b' && was) { bonus(E.base()*0.6); E.pets(3); } }
    else if (te.e === 'poison') { E.poison(a, d, m2*(s === 'a' ? 1.4 : s === 'b' ? 1.2 : 1)); r.tox = true; if (s === 'a') E.pets(4); if (s === 'b' && d.t != null) d.t += 0.12; }
    else if (te.e === 'givre') { const was = d.frozen; if (frz(d, a, E.react)) { r.frz = true; if (s === 'a') d.held = Math.max(d.held || 0, 1); } if (s === 'b') bonus(E.base()*(was ? 0.9 : 0.5)); }
    else { if (!r.stun && !cold(d)) { d.stun = true; r.stun = true; } if (s === 'a') { E.pets(5); bonus(E.base()*0.35); } if (s === 'b') E.addCh(a, UCH.crit); }
  }
}
function techApex(E, a, d, id, te, dmg){
  if (!te || !te.ap || d.hp <= 0) return;
  if (id === 'bond') { E.pets(7); E.hurt(d, E.base()*0.4); }
  else if (id === 'ombre') { if (d.hp < d.max*0.2 && (d.burn > 0 || d.tox > 0 || d.frozen || d.stun)) E.hurt(d, d.hp); }
  else if (id === 'bombe') { E.hurt(d, (dmg || 5)*0.6); E.pets(5); }
}
// ---------- Techniques d'arme : le coup de la main concernée, avec son effet (commun aux deux moteurs) ----------
const wtMod = (f, id) => { const T = WT[id], te = (f.timb && f.timb[id]) || {}, fm = te.f && T[te.f] ? T[te.f] : null, k = te.af ? 1.5 : 1; return { te, dm:fm && fm.dm ? 1 + (fm.dm - 1)*k : 1, ef:fm && fm.ef ? 1 + (fm.ef - 1)*k : 1 }; };
const wtReady = (a, d, id, pool) => pool.some(w => wtFits(w, id)) || (wlOn(a.f) && wfOwn(a.f, WCM[WT[id].fam])); // (arme au coffre/râtelier : réveil 31/12) une arme de la famille est en main (non volée)
// Cadence des techniques (v1.368) : elles ne se disputent plus le tirage d'action avec les sorts (où elles se diluaient à 1 sur N). À chaque tour où le cogneur frappe (seul ou avec un sort lancé en plus), s'il a une technique PRÊTE
// (arme de la famille en main, pas « une fois par combat » déjà jouée, recharge écoulée), le coup devient cette technique, puis elle recharge WTX.cd tours (tous les WTX.cd tours). old:1 = ancien tirage (pour les mesures).
const WTX = { cd:3, cdM:3, qM:0.8, old:0, a:0.6, b:0.0175, c:1, m:3, L1:30 }; const wtMf = f => 1 + (WTX.m - 1)*Math.min(1, Math.max(0, ((f && f.lvl) || 1) - 1)/(WTX.L1 - 1)); /* 31/12 (retour joueur : Repousse faisait ≈ 62 dégâts dès le début) : le ×3 des techniques monte avec le niveau, ×1 au niveau 1, ×3 au niveau 30 */ // a, b, c : la force du coup technique monte du niveau 1 (×0,6) au niveau 24 (×1) : sans cela, au niveau 10 (2–3 actions dans le deck) la technique valait +15 pts, au lieu de +8 aux niveaux 30 et 60
const wtQ = f => WTX.old ? 1 : Math.min(WTX.c, WTX.a + WTX.b*((f.lvl || 1) - 1));
const wtPick = (a, d, pool) => { const bw = BAG.on && BAG.w ? (a.bagW || (a.bagW = new Set())) : null; const rdy = () => a.f.sk.filter(s => WT[s] && !(WT[s].once && a.used.has(s)) && !(a.tcd && a.tcd[s] > 0) && wtReady(a, d, s, pool)); if (bw) { const R = rdy(); if (R.length && R.every(s => bw.has(s))) bw.clear(); } /* 02/01 : le sac des techniques se vide aussi ici (avant : seulement via turnPick, donc jamais si aucune compétence martiale) */ const L = rdy().filter(s => !(bw && bw.has(s))); const r = L.length ? L[L.length > 1 ? Math.floor(rnd()*L.length) : 0] : null; if (r && bw) bw.add(r); return r; };
const wtUsed = (a, id, cd) => { a.used.add(id); (a.tcd = a.tcd || {})[id] = cd || WTX.cd; };
const wtTick = a => { if (a.tcd) for (const k in a.tcd) if (a.tcd[k] > 0) a.tcd[k]--; };
// X : outils du moteur en cours { hit, poison, thru, U } ; renvoie [coup, coup d'apex ou null]
// 01/01 (demande du responsable) : une arme de MAGIE (bâton, baguette, orbe, sceptre) ne frappe jamais au corps à corps : son coup de base est un petit projectile élémentaire (couleur de l'enchantement sinon violet).
const MGEL = { feu:'#ff8a3c', givre:'#8fd8ff', foudre:'#ffe066', poison:'#9be34a' };
const mgHit = (a, w) => xcMagic(a.f) || !!(w && wStatOf(w) === 'mag');
const mgCol = (a, w) => { if (xcMagic(a.f)) return String(a.f.__xc).startsWith('pois') ? '#9be34a' : '#b58cff'; const im = a.f.imb && w && a.f.imb[w]; return (im && MGEL[im.e]) || '#b58cff'; };
function wtBlow(X, a, d, id, w){
  const T = WT[id], M = wtMod(a.f, id), fef = M.ef;
  const blow = cm => {
    let m = X.U(a, id)*M.dm*cm*wtQ(a.f)*(X.q || 1)*wtMf(a.f)*(1 + bst(a.f, 'wk'))*(WTU.on && w && wcls(w) !== WCM[T.fam] ? WTU.off : 1); /* m : multiplicateur global de la part propre de la technique (30/12) */ const o = { w2:true, tech:id }; let ex = false;
    if (T.ef === 'pierce') { o.pierce = true; o.cb = 0.25*fef; a.ig = true; }
    else if (T.ef === 'sure') { o.sure = true; o.cb = 0.3*fef; }
    else if (T.ef === 'exe') { if (d.hp < d.max*T.thr*fef) { m *= T.xm; ex = true; } }
    else if (T.ef === 'bas') { o.sure = true; if (imm(d) || d.frozen) { m *= 2*fef; ex = true; } }
    else if (T.ef === 'thru') a.ig = true;
    else if (T.ef === 'rage') m *= 1 + 0.9*fef*Math.max(0, 1 - a.hp/a.max); /* 30/12 : nouvelles techniques par famille */
    else if (T.ef === 'open') { if (d.hp >= d.max*0.8) { m *= T.xm; ex = true; } }
    else if (T.ef === 'pmax') m *= 1 + Math.min(0.7, 0.3*d.max/Math.max(1, a.max))*fef;
    else if (T.ef === 'stack') m *= 1 + 0.2*Math.min(4, a.wtc || 0)*fef;
    else if (T.ef === 'crit') o.cb = 0.8*fef;
    else if (T.ef === 'shatter') { if (d.arm > 0) { m *= 1 + 0.4*fef; d.arm = 0; ex = true; } }
    const r = X.hit(a, d, m, w, o); a.ig = false; if (ex) r.ex = true;
    if (r.r === 'hit' && d.hp > 0) for (const ef of (T.ef2 ? [T.ef, T.ef2] : [T.ef])) {
      if (ef === 'bleed') { if (!immun(d, 'tox')) { d.tox = Math.max(d.tox, 3); d.toxD = Math.max(d.toxD, Math.max(2, Math.round(r.dmg*0.3*fef*(X.dv || 1)))); r.tox = r.bleed = true; } }
      else if (ef === 'vuln') { d.vuln = 3; d.vulnV = Math.min(0.6, 0.25*fef); r.vuln = true; }
      else if (ef === 'pois') { if (!immun(d, 'tox')) { X.poison(a, d, 1); d.toxD = Math.max(d.toxD, Math.round(r.dmg*0.3*fef*(X.dv || 1))); r.tox = true; } }
      else if (ef === 'stun') { if (!d.stun && !cold(d) && rnd() < Math.min(0.9, 0.5*fef)) { d.stun = true; r.stun = true; } }
      else if (ef === 'weak') { d.wk2 = Math.max(0.5, 1 - 0.25*fef); d.wk2n = 4; r.wk = true; }
      else if (ef === 'ghost') { a.ghost = Math.min(2, (a.ghost || 0) + Math.round(fef)); r.gh = true; }
      else if (ef === 'thru') { r.al = X.thru(a, d, r.dmg*0.5*fef); r.thr2 = true; }
      else if (ef === 'drain') { const g = Math.round(r.dmg*0.45*fef); a.hp = Math.min(a.max, a.hp + g); r.lh = g; }
      else if (ef === 'delay') { if (d.t != null) d.t += 0.5*fef; r.dl = true; }
      else if (ef === 'knock') { d.held = Math.max(d.held, Math.min(2, Math.round(fef))); d.frozen = false; r.held = true; }
      else if (ef === 'guard') armAdd(a, a.max*0.1*fef);
    }
    if (T.ef === 'stack') a.wtc = r.r === 'hit' ? (a.wtc || 0) + 1 : 0;
    return r; };
  const r1 = blow(1); let r2 = null;
  if (M.te.ap && d.hp > 0 && a.hp > 0) r2 = blow(0.5);
  return [r1, r2];
}
const frz = (d, a, rx) => { if (d.fimm) return false; if (rx && a) rx(a, d, 'givre'); if (!d.frozen) d.cond = false; d.frozen = true; return true; }; // gel : refusé juste après un gel subi ; sur une cible qui brûle : Choc thermique
// Duel manuel (prototype) : MANU = { side, ch:[choix], pos, need } ; tuiles d'action du cogneur manuel
let MANU = null, VSIMP = false; // VSIMP : version simplifiée (js/86) : à chaque action, une carte (sort ou arme) tirée au hasard parmi celles du cogneur
/* sort/compétence de zone (touche aussi des voisins) : pas de choix de cible */
const manZone = s => s === 'meteore' || s === 'bombe' || s === 'tornade' || !!(typeof FUSD !== 'undefined' && FUSD[s] && FUSD[s].pets);
function manTiles(a, d, acts, pool){
  const T = [{ id:'atk', t:'atk', ok:true }], sk = a.f.sk;
  for (const s of sk) if (WT[s]) { const cd = (a.tcd && a.tcd[s]) || 0, once = WT[s].once && a.used.has(s), rd = wtReady(a, d, s, pool); T.push({ id:s, t:'wt', ok:!cd && !once && rd && acts.includes(s), cd, why:once ? 'déjà utilisé' : !rd ? 'arme requise' : '' }); }
  for (const s of sk) if (ACT.includes(s) && !WT[s]) { const cd = (a.scd && a.scd[s]) || 0, once = ONCE.includes(s) && a.used.has(s), blk = (s === 'chaparde' && !pool.length) || (s === 'filet' && (a.fcd > 0 || d.net > 0)); T.push({ id:s, t:'sp', z:manZone(s), ok:!cd && !once && !blk && acts.includes(s), cd, why:once ? 'déjà utilisé' : blk ? 'impossible' : '' }); }
  if (a.ul) T.push({ id:'ult', t:'ult', ok:a.uc >= UCH.full, pc:Math.min(100, Math.round(a.uc/UCH.full*100)), u:a.ul });
  return T;
}
function simulate(A, B){
  if (WLOOT.on) for (const x of [A, B]) if (x && !x.__wl && st.roster.includes(x)) Object.defineProperty(x, '__wl', { value:1, enumerable:true, writable:true, configurable:true });
  const F = [rAl(A), rAl(B)].map((f,i) => {
    const s = eff(f);
    return { f, s, i, gfe:fxeOf(f), hp:f.hpNow != null ? Math.max(1, Math.min(s.hp, Math.round(f.hpNow))) : s.hp, max:s.hp, burn:0, burnD:0, tox:0, toxD:0, frozen:false, stun:false, net:false, rise:false, reborn:false, potion:false,
      t:f.sk.includes('premier') ? -0.01*rnd() : rnd()*2/(s.spd+3), held:0, lost:new Set(), stolen:[], chg:false, weak:1, sec:false, seen:new Set(), rbq:RMX.on && raceOf(f) === 'robot' ? 0 : undefined, osq:RSK.on && raceOf(f) === 'squelette' ? 0 : undefined, orq:ROK.on && raceOf(f) === 'orc' ? 0 : undefined, esk:ESK.on && raceOf(f) === 'elem', gok:GOK.on && raceOf(f) === 'golem', used:new Set(), cur:pick(f.sk.filter(isWpn)) || null, tempo:1, ars:hasHands(f) ? 0 : Math.max(0, f.sk.filter(isWpn).length - 1),
      ul:ultOwn(f), uc:ultOwn(f) ? Math.max(0, Math.min(UCH.full, f.ucNow != null ? f.ucNow : UCH.start)) : 0, wall:0, fury:0, bs:f.__bs ? (BOSSD[f.__bs] || ELITED[f.__bs] || null) : null,
      pets:f.sk.filter(isPet).map(id => { const p = SK[id].pet, pbH = 1 + bstP(f, 'h'), pb = 1 + bstP(f, 'm'), ps = petShare(f, s, id), h0 = Math.round(petHp(f, id)*petMod(f, id).h) + ps.h, h = Math.round((pbH > 1 ? Math.max(h0 + 1, Math.round(h0*pbH)) : h0)*dbM(f, id)); return { id:SK[id].dup || id, uid:id, side:i, hp:h, max:h, dmg:petCmp(f, s, (p.dmg*(1 + 0.012*((f.lvl || 1) - 1))*petMod(f, id).d + ps.d)*pb)*dbM(f, id), agi:p.agi, spd:p.spd + petMod(f, id).spd + petSpdUp(s), lv:lvOf(f, id), t:rnd()*2/(p.spd+3), gb:petMod(f, id).gb, stun:petMod(f, id).stun, heal:petMod(f, id).heal, bleed:petMod(f, id).bleed, el:petMod(f, id).el, cur:petMod(f, id).cur, rep:petMod(f, id).rep }; }) };
  });
  const ev = [], snap = () => [F[0].hp, F[1].hp], psnap = () => F.map(x => x.pets.map(p => p.hp));
  let pend = [];
  const hsOf = x => { let h = x.__hs; if (!h) { h = new Set(x.f.sk); for (const k of x.f.sk) { const q = SK[k]; if (q && q.evo) h.add(q.evo); } x.__hs = h; } return h; }, has = (x,s) => hsOf(x).has(s), both = (x,a,b) => has(x,a) && has(x,b), U = (x,id) => { if (PASC.on) { const o = PASC.n[x.i] || (PASC.n[x.i] = {}); o[id] = (o[id] || 0) + 1; } return affU(x, id, upv(x.f, id)); }, all3 = (x,L) => L.every(k => has(x,k));
  const FORGE = ['marteau','hache','gourdin'], tri = x => { if (!all3(x, ['feu','givre','eclair'])) return 1; announce(x, 'Trinité élémentaire'); return 1.8; };
  const announce = (x,n) => { if (!x.seen.has(n)) { x.seen.add(n); pend.push({ k:'combo', a:x.i, n }); } };
  /* 18/12 robot : Plaques (une plaque amortit 60 % d'un coup), Analyse (critiques qui montent sur la même cible) */
  const platesF = (d, o) => { if (o.ult) return 1; if (d.pl === undefined) d.pl = has(d,'r_blind') ? Math.max(1, Math.round(U(d,'r_blind'))) : 0; if (d.pl > 0) { d.pl--; d.plN = 0; announce(d,'Plaque'); return RBK.pf; } return 1; };
  const stamp = e => { e.hp = snap(); if (RMX.on && (F[0].rbq != null || F[1].rbq != null)) e.rbq = F.map(x => x.rbq != null ? Math.round(x.rbq) : -1); if (RSK.on && (F[0].osq != null || F[1].osq != null)) e.osq = F.map(x => x.osq != null ? x.osq : -1); if (ESK.on && (F[0].esk || F[1].esk)) e.elk = F.map(x => x.esk ? (x.elks ? x.elks.size : 0) : null); if (ROK.on && (F[0].orq != null || F[1].orq != null)) e.orq = F.map(x => x.orq != null ? Math.round(ROK.k*100*Math.max(0, 1 - x.hp/x.max)) : -1); { const th = F.map(x => Math.round(thornV(x, has, U)*100)); if (th[0] > 0 || th[1] > 0) e.thp = th; } if (F[0].arm > 0 || F[1].arm > 0 || F[0].armS || F[1].armS) e.arm = F.map(x => Math.round(x.arm || 0)); e.php = psnap(); e.uc = F.map(x => x.ul ? Math.round(x.uc) : -1); e.fxs = F.map(x => [x.wall > 0 ? 1 : 0, x.fury > 0 ? 1 : 0]); { const cd = F.map(x => [...(x.scd ? Object.keys(x.scd).filter(k => x.scd[k] > 0).map(k => [k, x.scd[k]]) : []), ...(x.tcd ? Object.keys(x.tcd).filter(k => x.tcd[k] > 0).map(k => [k, x.tcd[k]]) : [])]); if (cd[0].length || cd[1].length) e.cd = cd; } { const us = F.map(x => [...x.used].filter(k => ONCE.includes(k) || (WT[k] && WT[k].once)).concat(x.potion ? ['potion'] : [])); if (us[0].length || us[1].length) e.us = us; } if (BAG.on) { const bg = F.map(x => [...(x.bag || []), ...(x.bagW || [])]); if (bg[0].length || bg[1].length) e.bg = bg; } ev.push(e); }; // cd : sorts en recharge [id, tours avant de pouvoir le relancer] (affichés dans le HUD)
  const addCh = (x, v) => { if (x.ul && !x.ucl && x.uc < UCH.full) x.uc = Math.min(UCH.full, x.uc + v*UCH.k*(1 + ((x.gfe && x.gfe.ult) || 0))); };
  const phHeal = (x, id) => { if (x.hp > 0 && x.hp < x.max && has(x, id)) { const g = Math.min(x.max - x.hp, Math.max(1, Math.round(x.max*U(x, id)))); x.hp += g; x.phg = (x.phg || 0) + g; } }; /* 31/12 : passifs de soin du pool de base ; le soin est annoncé au tour suivant (potion « régénération ») */
  for (const x of F) {
    if (both(x,'grizzly','colosse')) announce(x,'Force de la nature');
    if (both(x,'chat','acro')) { for (const p of x.pets) if (p.id === 'chat') p.agi += 8; announce(x,'Agilité féline'); }
    if (both(x,'chien','panthere')) { for (const p of x.pets) p.dmg *= 1.4; announce(x,'Meute'); }
    if (all3(x, ['chien','panthere','chat'])) { for (const p of x.pets) p.dmg *= 1.6; announce(x,'Horde'); }
    for (const p of x.pets) if (PETROLE[p.id] === 'A' && p.lv === 3) p.dmg *= 1.15;
    for (const p of x.pets) { // soutiens : bonus de statistiques pendant le combat
      if (p.id === 'chat' && p.lv === 3) x.s.agi += 1;
      if ((PBEH[p.id] || p.id) === 'biche' && p.lv >= 2) { x.s[isArc(x.f) ? 'mag' : 'str'] += p.lv === 3 ? 2 : 1; if (p.lv === 3) x.s.agi += 1; }
    }
    { const ld = x.pets.reduce((q, p) => Math.max(q, petMod(x.f, p.uid || p.id).lead), 0); if (ld) { x.s[isArc(x.f) ? 'mag' : 'str'] += Math.ceil(ld); x.s.agi += Math.ceil(ld); for (const p of x.pets) if (!petMod(x.f, p.id).lead) p.dmg *= 1 + 0.15*ld; } }
    for (const id of Object.keys(x.f.qevo || {})) { const q = hasQ(x.f.sk, id) && qe(x.f, id); if (q && q.st) for (const k of Object.keys(q.st)) x.s[k] += q.st[k]; }
    if (hasS(x.f.sk, 'r_servo')) { x.s.agi += upv(x.f, 'r_servo'); x.s.spd += upv(x.f, 'r_servo'); } // robot : Servomoteurs
    if (x.f.petMul) for (const p of x.pets) p.dmg *= x.f.petMul; // règle de tournoi « Ménagerie »
  }
  const wpool = x => x.f.sk.filter(w => isWpn(w) && !x.lost.has(w) && !(VSIMP && x.vsw && x.vsw !== w)).concat(x.stolen); /* version simplifiée : à une action d'arme, seule l'arme tirée frappe */
  // Second souffle : le soin s'applique au moment où son événement est montré (après le coup qui l'a déclenché)
  const flush = () => { for (const p of pend) { if (p.k === 'react' && p.dmg > 0) { const x = F[p.t]; p.dmg = x.hp > 0 ? hurt(x, p.dmg) : 0; } if (p.k === 'second') { const x = F[p.a]; if (x.hp <= 0) continue; x.hp = Math.min(x.max, x.hp + p.heal); } stamp(p); } pend = []; };
  const DV = ttkDiv(((A.lvl || 1) + (B.lvl || 1))/2);
  let ENRV = 1; const hurt = (d,v,c) => { v /= DV*(1/ENRV); if (VSIMP) v = Math.min(v, Math.max(1, d.max*0.4)); /* version simplifiée : aucun coup ne retire plus de 40 % de la vie max (cartes de classe très fortes dès le niv. 1) */ if (d.bs && d.bs.cap) v = Math.min(v, Math.max(1, d.max*d.bs.cap)); if (set4(d.f) === 'mil') v *= 0.92; if (d.wall > 0) v *= 0.6; if (c) { const t = v + (c.fr == null ? 0.5 : c.fr), q = Math.floor(t); c.fr = t - q; v = Math.max(1, q); } else v = Math.max(1, Math.round(v)); let ab = 0; if (d.arm > 0) { ab = Math.min(d.arm, v); d.arm -= ab; } d.hp = Math.max(0, d.hp - (v - ab)); if (d.hp > 0 && !d.s4 && d.hp < d.max*0.3 && set4(d.f) === 'vei') { d.s4 = 1; d.hp = Math.min(d.max, d.hp + Math.round(d.max*0.1)); try { announce(d, 'Second vent'); } catch (_) {} } if (!d.hp && !d.s8 && set8(d.f) === 'rem') { d.s8 = 1; d.hp = 1; try { announce(d, 'Dernier rempart'); } catch (_) {} } if (!d.hp && has(d,'phenix') && !d.reborn) d.rise = true;
    if (d.hp > 0 && d.gok && GOK.on && (d.arm || 0) < d.max*GOK.cap) { d.gk = (d.gk || 0) + d.max*GOK.g; const gn = Math.floor(d.gk); if (gn > 0) { d.gk -= gn; armAdd(d, Math.min(gn, Math.max(1, Math.floor(d.max*GOK.cap - (d.arm || 0))))); announce(d, 'Roche'); } }
    if (d.hp > 0 && d.osq != null && RSK.on) { d.osq++; if (d.osq >= RSK.n) { d.osq = 0; pend.push({ k:'second', a:d.i, heal:Math.round(d.max*RSK.heal), n:'Réassemblage' }); } }
    if (d.hp > 0 && !d.sec && has(d,'second') && d.hp < d.max*0.3) { d.sec = true; d.burn = 0; d.tox = 0; pend.push({ k:'second', a:d.i, heal:Math.round(d.max*U(d,'second')) }); }
    return v; };
  /* 20/12 boss / élites à mécanique (BOSSD, ELITED, js/11) : déclenchement toutes les N actions ou à un seuil de vie, effets annoncés par une bannière */
  const bossFx = (a, d, o) => { const nm = { enr:'Rage du ', heavy:'Coup écrasant', tox:'Venin ', wall:'Carapace', heal:'Régénération', call:'Appel des sbires', mark:'Proie marquée', stun:'Hurlement paralysant', drain:'Drain de vie' }[o.e];
    if (o.e === 'enr') { a.bk = 1 + (o.k - 1)*BOSSK.k; a.bkN = o.n; } else if (o.e === 'wall') a.wall = Math.max(a.wall || 0, o.n);
    else if (o.e === 'heal') a.hp = Math.min(a.max, a.hp + Math.round(a.max*o.p));
    else if (o.e === 'heavy' || o.e === 'drain') { const v = hurt(d, d.max*o.p*BOSSK.p*DV); if (o.e === 'drain') a.hp = Math.min(a.max, a.hp + Math.round(v*DV*0.6)); }
    else if (o.e === 'tox') { if (!immun(d, 'tox')) { d.toxD = Math.max(1, Math.round(d.max*o.p*BOSSK.p*DV)); d.tox = Math.max(d.tox || 0, o.n); d.pois = true; } }
    else if (o.e === 'stun') d.stun = true;
    else if (o.e === 'mark') { d.vuln = o.n; d.vulnV = o.k; }
    else if (o.e === 'call') for (const p of a.pets) { if (p.hp <= 0) { p.hp = Math.round(p.max*0.6); p.rev = 1; } else p.hp = Math.min(p.max, p.hp + Math.round(p.max*0.3)); }
    push({ k:'combo', a:a.i, n:(o.e === 'enr' ? nm + (a.bs.n || '').split(' ').pop() : o.e === 'tox' ? 'Venin' : nm) }); };
  const bossTick = (a, d) => { const bs = a.bs; if (!bs || a.hp <= 0 || d.hp <= 0) return; a.bn = (a.bn || 0) + 1; if (a.bkN > 0) a.bkN--; a.bd = a.bd || {};
    if (bs.bz) { a.bk = 1 + bs.bz*BOSSK.k*(1 - a.hp/a.max); a.bkN = 1; if (!a.bzS && a.hp < a.max*0.5) { a.bzS = 1; push({ k:'combo', a:a.i, n:'Fureur croissante' }); } }
    if (bs.se && a.bn > BOSSK.soft && !(a.bkN > 0)) { a.bk = 1 + BOSSK.sr*(a.bn - BOSSK.soft); a.bkN = 1; if (a.bn === BOSSK.soft + 1) push({ k:'combo', a:a.i, n:'Rage de fin de combat' }); } /* enrage doux : le boss tape de plus en plus fort après BOSSK.soft actions */
    bs.r.forEach(r => { if (r.every && a.bn % r.every === r.every - 1 && r.fx.some(o => o.e === 'heavy') && a.hp > 0 && d.hp > 0) push({ k:'combo', a:a.i, n:'⚠️ Il prépare un coup écrasant' }); }); /* télégraphie : le coup imparable est annoncé une action avant */
    bs.r.forEach((r, i) => { if (a.hp <= 0 || d.hp <= 0) return; const go = r.every ? a.bn % r.every === 0 : (!a.bd[i] && a.hp <= a.max*r.at/100); if (!go) return; if (!r.every) a.bd[i] = 1; for (const o of r.fx) bossFx(a, d, o); }); };
  const react = (a, d, el, ref) => { // réaction : l'élément d'a rencontre l'état que d porte déjà (l'effet tombe après l'événement qui l'a causé)
    if (a === d || d.hp <= 0) return; let k = null, v = 0;
    if (el === 'givre' && d.burn > 0) { k = 'shock'; v = d.burn*d.burnD*RXK.shock; d.burn = 0; d.burnD = 0; }
    else if (el === 'feu' && d.tox > 0 && d.pois) { k = 'gas'; d.pois = false; v = d.tox*d.toxD*RXK.gas; d.tox = 0; d.toxD = 0; }
    else if (el === 'eclair' && cold(d) && !d.cond) { k = 'cond'; d.cond = true; v = (ref || 0)*RXK.cond; }
    if (k) pend.push({ k:'react', by:a.i, t:d.i, rx:k, n:RXN[k], el, dmg:Math.max(1, Math.round(v)) });
  };
  const burn = (a,d,bm = 1) => { if (immun(d,'burn')) return; if (a !== d) react(a, d, 'feu'); let bd = Math.round((2 + Math.round(spw(a)*0.4))*bm*(a.ea || 1)*(1 + bst(a.f, 'sd'))); if (both(a,'feu','pyro')) { bd *= 2; announce(a,'Brasier'); } const E = a !== d && a.f.__emb; if (E && !d.__eini) { d.__eini = 1; d.stP = Math.min(EMBK.cap, E.n | 0); if (d.stP > 0) announce(a, '🔥 Braise ×' + d.stP); } const st = d.burn > 0 ? Math.min(MARK.cap, (d.stB || 0) + 1) : Math.min(MARK.cap, 1 + (d.stP || 0)); d.stP = 0; d.stB = st; if (E && !a.eg) { a.eg = 1; E.n = Math.min(EMBK.cap, (E.n | 0) + 1); } if (MARK.on) bd = Math.round(bd*(1 + MARK.b*(st - 1))); d.burnD = d.burn > 0 ? Math.min(bd*3, d.burnD + bd) : bd; d.burn = 3; if (MARK.on && st >= MARK.cap && a !== d && d.hp > 0) { d.stB = 0; if (E) E.n = 0; pend.push({ k:'react', by:a.i, t:d.i, rx:'shock', n:'Embrasement', el:'feu', dmg:Math.max(1, Math.round(d.burnD*d.burn*MARK.bx)) }); } else if (MARK.on && st >= 2) announce(a, '🔥 Brasier ×' + st); };
  const poison = (a,d,pm = 1) => { if (immun(d,'tox')) return; d.poo = a; if (has(a,'venin')) { pm *= 1 + CLSK.ven*(d.vn || 0); d.vn = Math.min(4, (d.vn || 0) + 1); } let bd = Math.round((2 + Math.round(spw(a)*0.35))*pm*(a.ea || 1)*(1 + bst(a.f, 'sd'))); let xt = 0; if (a !== d && imm(d) && d.hp > 0) { bd = Math.round(bd*RXK.tox); xt = RXK.toxT; pend.push({ k:'react', by:a.i, t:d.i, rx:'tox', n:RXN.tox, el:'poison', dmg:0 }); } // Intoxication : poison renforcé (et plus long) sur une cible immobile
    const sv = d.tox > 0 && d.pois ? Math.min(MARK.cap, (d.stV || 0) + (has(a, 'pv_dose') ? 2 : 1)) : 1; d.stV = sv; if (MARK.on) { bd = Math.round(bd*(1 + MARK.v*(sv - 1))); if (sv >= MARK.cap) { bd = Math.round(bd*MARK.vx/2); xt += 2; d.stV = 0; announce(a, '☠️ Virulence'); } else if (sv >= 2) announce(a, '☠️ Venin ×' + sv); } d.toxD = d.tox > 0 ? Math.min(bd*3, d.toxD + bd) : bd; d.tox = 4 + xt; d.pois = true; };
  const pdot = (d, kind) => { for (const p of d.pets) if (p.hp > 0) { if (kind === 'burn' && d.burn > 0) { p.bn = 3; p.bnD = Math.max(1, d.burnD); } else if (kind === 'tox' && d.tox > 0) { p.tx = Math.max(2, d.tox); p.txD = Math.max(1, d.toxD); p.bl = !d.pois; } } }; // zone : le feu / le poison / le saignement se propagent aux familiers adverses, et courent à LEUR tour (voir la boucle des animaux)
  const tfx = (a, d, w) => ({ burn, poison, hurt, addCh, react, base:() => base(a, w), pets:x => { for (const p of d.pets) if (p.hp > 0) p.hp = Math.max(0, p.hp - x); } });
  let ULX = null; // 17/12 : id de l'ultime en cours (les événements qu'il produit portent ux : animations spécifiques)
  /* 22/12 : passifs CONDITIONNELS actifs / inactifs à cet instant (colonne de passifs : gris = inactif, coloré = actif) */
  /* 22/12 (perf) : les passifs d'un cogneur ne changent pas pendant le combat : on filtre UNE fois ceux qu'il porte (has() sur toute la table RPX à chaque événement coûtait ≈ 70 % d'une simulation) */
  const PSF = ['rage', 'r_cible', 'r_gyro', 'g_revanche', 's_rancune', 'r_surt', 'r_surcad', 'r_analyse', 'e_flux', 'o_frenesie', 'g_strate', 's_ossuaire'];
  const pasState = (a, d) => { const on = [], off = [];
    let own = a.__pcs; if (!own) { own = a.__pcs = { f:new Set(PSF.filter(id => has(a, id))), x:Object.keys(RPX).filter(id => has(a, id)) }; }
    const put = (id, v) => { if (own.f.has(id)) (v ? on : off).push(id); };
    if (own.f.size) {
    put('rage', a.hp < a.max*((qe(a.f,'rage') || {}).thr || 0.4)); put('r_cible', d.hp < d.max*0.5); put('r_gyro', a.hp > a.max*0.8); put('g_revanche', a.hp/a.max < d.hp/d.max); put('s_rancune', a.hp < a.max*0.95);
    put('r_surt', !!(d.stun || d.frozen || d.net > 0)); put('r_surcad', (a.ht || 0) > 0); put('r_analyse', ((a.an && a.an[d.i]) || 0) > 0); put('e_flux', (a.fl || 0) > 0); put('o_frenesie', (a.oc || 0) > 0); put('g_strate', (a.gs || 0) > 0); put('s_ossuaire', ((a.pets || []).filter(p => p.hp === undefined || p.hp > 0)).length > 0);
    }
    try { for (const id of own.x) { const X = RPX[id]; (X.f(a, d, U(a, id)) !== 1 ? on : off).push(id); } } catch (er) {}
    return [on, off]; };
  const push = e => {
    if (F.length === 2 && !e.pi) { try { e.pi = [pasState(F[0], F[1]), pasState(F[1], F[0])]; } catch (er) {} }
    if (ULX && e.k !== 'ult') e.ux = ULX;
    if (e.q == null && !e.ux && (QSPK[e.k] || (e.k === 'wt' && e.tn)) && F[e.a]) { const q = sqOf(F[e.a].f, QSPK[e.k] || e.tn); if (q > 0) e.q = q; } /* 18/12 : rareté du sort, l'animation s'intensifie avec */
    if (e.a != null && F[e.a] && F[e.a].why && (QSPK[e.k] || e.fn)) { e.why = F[e.a].why; F[e.a].why = null; }
    stamp(e); flush();
    for (let guard = 0; guard < 4; guard++) {
      const x = F.find(y => y.rise); if (!x) break;
      x.rise = false; x.reborn = true; x.hp = Math.round(x.max*U(x,'phenix')); x.burn = 0; x.tox = 0; x.frozen = false; x.stun = true; x.net = 0; x.held = 0;
      const o = { k:'phoenix', a:x.i };
      if (both(x,'phenix','feu')) { const d = F[1 - x.i]; announce(x,'Renaissance ardente'); o.dmg = hurt(d, 6 + spw(x)); if (d.hp > 0) burn(x, d); o.ardent = true; }
      stamp(o); flush();
    }
  };
  const weapon = (x, fw) => { const ws = wpool(x); const w = fw !== undefined ? fw : !ws.length ? null : pick(ws); x.cur = w; x.tempo = w ? SK[w].tempo*(1 - bst(x.f, 'wt') - ((assoc(x.f) || {}).spd || 0)) : 1; return w; };
  const parry = d => gfx(d.f, 'parry') + (has(d,'bouclier') ? U(d,'bouclier') : 0) + (wpool(d).reduce((m, w) => Math.max(m, wxv(d.f, w, 'parry') + mfx(d.f, w, 'parry')), 0) + (wpool(d).length ? ((assoc(d.f) || {}).parry || 0) : 0)) + (wpool(d).includes('baton') && both(d,'baton','bouclier') ? 0.1 : 0);
  const mul = (a,d) => { let m = (a.rdm || (a.rdm = rdmOf(a.f)))*(a.rbx || 1)*(a.orq != null ? 1 + (a.f && a.f.__xp ? ROK.kt : ROK.k)*Math.max(0, 1 - a.hp/a.max) : 1)*(a.osq > 0 ? 1 + RSK.dm*a.osq : 1)*(a.nt === 1 && a.f && a.f.sk && a.f.sk.includes('premier') ? PREM.k : 1)*(a.ea || 1)*(a.bkN > 0 ? a.bk : 1)*(a.bs && a.f && BOSSD[a.f.__bs] ? BOSSK.dm : 1)*a.weak*(a.wk2n > 0 ? a.wk2 : 1)*(d.vuln > 0 ? 1 + d.vulnV : 1)*(a.rdm === undefined ? (a.rdm = 1 - (1 - ((RACES[raceOf(a.f)] || {}).dm || 1))*Math.min(1, (a.f.lvl || 1)/40)) : a.rdm); if (a.fury > 0) m *= 1 + ULTP.fm*U(a, a.ul); if (has(a,'rage') && a.hp < a.max*((qe(a.f,'rage') || {}).thr || 0.4)) m *= U(a,'rage'); if (has(d,'pierre') && !has(a,'brise') && !a.ig) m *= U(d,'pierre'); if (has(a,'brise')) m *= U(a,'brise'); if (has(a,'hargne')) m *= U(a,'hargne'); if (has(a,'r_surcad')) m *= 1 + U(a,'r_surcad')*(a.ht || 0); if (has(a,'r_analyse')) m *= 1 + U(a,'r_analyse')*((a.an && a.an[d.i]) || 0); if (has(a,'r_cible') && d.hp < d.max*0.5) m *= 1 + U(a,'r_cible'); if (has(a,'r_surt') && (d.stun || d.frozen || d.net > 0)) m *= 1 + U(a,'r_surt'); if (has(a,'s_rancune')) m *= 1 + U(a,'s_rancune')*(1 - Math.max(0, a.hp)/a.max); if (has(d,'g_strate')) m *= 1 - U(d,'g_strate')*(d.gs || 0); if (has(a,'g_revanche') && a.hp/a.max < d.hp/d.max) m *= 1 + U(a,'g_revanche'); if (has(a,'e_flux')) m *= 1 + U(a,'e_flux')*(a.fl || 0); if (has(a,'o_frenesie')) m *= 1 + U(a,'o_frenesie')*(a.oc || 0); if (has(a,'s_ossuaire')) m *= 1 + U(a,'s_ossuaire')*Math.min(3, ((a.pets || []).filter(p => p.hp === undefined || p.hp > 0)).length); if (has(a,'r_gyro') && a.hp > a.max*0.8) m *= 1 + U(a,'r_gyro'); m *= rpxMul(a, d, has, U); return Math.min(m, MULCAP); };
  const heal = (a,v) => {
    if ((!has(a,'vampire') && !(a.fury > 0)) || a.hp <= 0) return 0;
    let r = (has(a,'vampire') ? U(a,'vampire') : 0) + (a.fury > 0 ? 0.3 : 0); if (both(a,'vampire','rage') && a.hp < a.max*0.4) { r *= 2; announce(a,'Frénésie'); }
    const h = Math.min(a.max - a.hp, Math.round(v*r)); a.hp += h; return h;
  };
  const base = (a, w) => (3 + atwW(a, w)*1.2 + a.ars + (w ? wDmg(a.f, w)*fmOf(a, w)*(has(a,'maitre') ? U(a,'maitre') : 1) : 0))*hitLv(a.f.lvl)*(VSIMP ? VSTUN.wk : 1); /* 27/12 : version simplifiée : coup d'arme réglable (js/86) */
  function hit(a, d, m, w, o = {}){ /* 20/12 : ex = dégâts PRÉVUS (sans esquive, parade ni critique) pour l'icône d'intention au-dessus de la tête */
    let ex = 0; try { const kk = (o.w2 || (o.tech && TKW2.on)) && twoH(a.f, w) ? W2K : (w ? pairK(a.f, o) : 1); ex = Math.max(1, Math.round(base(a, w)*kk*m*mul(a, d)/DV)); } catch (_) {}
    const r0 = hit0(a, d, m, w, o); if (r0 && typeof r0 === 'object') r0.ex = ex; return r0; }
  function hit0(a, d, m, w, o = {}){
    if (a.dnc) { m *= 1 + a.dnc; a.dnc = 0; } if (w && a.mysq) { m *= 1.5; a.mysq = 0; }
    const W = w ? SK[w] : null, k2 = (o.w2 || (o.tech && TKW2.on)) && twoH(a.f, w) ? W2K : (w ? pairK(a.f, o) : 1); // arme à deux mains : le coup normal et les compétences de frappe qui le remplacent (Bond, Ombre, Rafale ; v1.502) frappent W2K fois plus fort (pas les ultimes)
    if (!o.sure) {
      const dodge = clamp(0.06 + (d.s.agi - a.s.agi)*0.025 + (has(d,'acro') ? U(d,'acro') : 0) + (has(d,'e_ether') ? U(d,'e_ether') : 0) + (has(d,'repli') ? CLSK.rd*2*U(d,'repli') : 0) + gfx(d.f, 'dodge') + ((d.gfe && d.gfe.esq) || 0) + (set8(d.f) === 'omb' ? 0.1 : 0) - ((w && SK[w].acc || 0) + (w ? mfx(a.f, w, 'acc') + 0.03*wlv(a.f, w) : 0)), 0.01, 0.45)*(WSTAT.on && w && wStatOf(w) === 'agi' ? 1 - WSTAT.pr : 1);
      if (d.ghost > 0) { d.ghost--; addCh(d, UCH.avoid); phHeal(d, 'ph_reconfort'); return { r:'dodge' }; }
      if (rnd() < dodge || (!d.mar && set4(d.f) === 'mar' && (d.mar = 1, rnd() < 0.5 && (announce(d, 'Pied léger'), true)))) { addCh(d, UCH.avoid); phHeal(d, 'ph_reconfort'); if (has(d,'repli')) d.dnc = Math.max(d.dnc || 0, 2*U(d,'repli')); if (d.gfe && d.gfe.elan) d.dnc = Math.max(d.dnc || 0, d.gfe.elan); if (set8(d.f) === 'omb') { d.dnc = Math.max(d.dnc || 0, 2); announce(d, 'Riposte fantôme'); } else if (set4(d.f) === 'pis') { d.dnc = Math.max(d.dnc || 0, 0.7); announce(d, 'Pas de côté'); } { const q = qe(d.f, 'acro'); if (q && q.dnc) d.dnc = q.dnc*qaf(d.f, 'acro'); } return { r:'dodge' }; }
      const gd = d.pets.find(q => q.hp > 0 && PETROLE[q.id] === 'D' && q.lv >= 2);
      if (gd && rnd() < (gd.lv === 3 ? 0.35 : 0.25) + (gd.gb || 0)) { { const gdv = Math.max(1, Math.round(base(a,w)*k2*(0.85 + rnd()*0.3)*m*mul(a,d)*(gd.lv === 3 ? 0.6 : 1))); gd.hp = Math.max(0, gd.hp - gdv); if (gd.rep) hurt(a, Math.max(1, Math.round(gdv*gd.rep))); } return { r:'block', guard:true }; }
      if (!(W && W.pierce) && !(w && mfx(a.f, w, 'pierce')) && !has(a,'brise') && !o.pierce && rnd() < parry(d)*(w && twoH(a.f, w) ? W2P : 1)) { if (d.cur && rnd() < mfx(d.f, d.cur, 'rip')) hurt(a, Math.max(1, Math.round(base(d, d.cur)*0.5))); { const q = qe(d.f, 'bouclier'); if (q && q.rip && d.cur !== 'baton' && rnd() < q.rip) hurt(a, Math.max(1, Math.round(base(d, null)*0.5))); } if (d.cur === 'baton' && both(d,'baton','bouclier')) announce(d,'Garde parfaite'); addCh(d, UCH.avoid); phHeal(d, 'ph_reconfort'); return { r:'block' }; }
    }
    let fc = o.crit; if (!fc && w) { const pf = mfx(a.f, w, 'perf'); if (pf && (a.pc = (a.pc || 0) + 1) % pf === 0) fc = true; } if (d.net > 0 && all3(a, ['filet','trident','bouclier'])) { fc = true; announce(a,'Rétiaire'); }
    const crit = fc || rnd() < Math.min(CRITCAP, (o.cb || 0) + ((a.gfe && a.gfe.crit) || 0) + 0.08 + critAg(a.s.agi)*(WSTAT.on && w && wStatOf(w) === 'agi' ? 1 + WSTAT.cr : 1) + (W && W.crit || 0) + (w ? bst(a.f, 'wc') : 0) + (w ? mfx(a.f, w, 'crit') + 0.06*wlv(a.f, w) : 0) + (has(a,'sang') ? 0.2 : 0) + (has(a,'aiguise') ? U(a,'aiguise') : 0));
    const dmg = hurt(d, platesF(d, o)*base(a, w)*k2*(0.85 + rnd()*0.3)*m*mul(a,d)*(crit ? 1.8 : 1)*(w && !o.ult && set8(a.f) === 'bru' && (a.b8 = (a.b8 || 0) + 1) % 3 === 0 ? (announce(a, 'Coup de grâce'), 2.5) : 1)*(w && !o.ult && set4(a.f) === 'pil' && d.hp < d.max*0.5 ? (announce(a, 'Pillage'), 1.25) : 1)*(w && !o.ult && set4(a.f) === 'sol' && (a.b4 = (a.b4 || 0) + 1) % 3 === 0 ? (announce(a, 'Coup appuyé'), 1.7) : 1)*(w && FORGE.includes(w) && all3(a, FORGE) ? 1.2 : 1)*(w && a.f.trvT && !o.ult && (a.tvc = (a.tvc || 0) + 1) % a.f.trvT === 0 ? 2 : 1)*imbM(a.f, w)*(1 + (w ? mfx(a.f, w, 'dm') + ((assoc(a.f) || {}).dm || 0) : 0)));
    const r = { r:'hit', dmg, crit };
    if (has(d,'e_flux') && dmg > 0) d.fl = Math.max(0, (d.fl || 0) - 2);
    if (has(d,'g_strate') && dmg > 0) d.gs = Math.min(5, (d.gs || 0) + 1);
    if (has(d,'o_frenesie') && dmg > 0) d.oc = Math.min(5, (d.oc || 0) + 1);
    if (has(a,'o_fracas') && !o.ult && dmg > 0 && d.hp > 0 && rnd() < U(a,'o_fracas')) { d.wk2 = 0.5; d.wk2n = 4; announce(a,'Fracasseur'); }
    if (has(a,'cmarque') && w && !o.ult && dmg > 0 && d.hp > 0 && (a.mk = (a.mk || 0) + 1) % CLSK.mk === 0) { d.vuln = Math.max(d.vuln || 0, 2); d.vulnV = Math.max(d.vulnV || 0, U(a,'cmarque')); announce(a,'Marque du chasseur'); }
    if (has(a,'venin') && w && !o.ult && dmg > 0 && d.hp > 0 && rnd() < U(a,'venin')) { poison(a, d, 1); announce(a,'Venin cumulé'); }
    if (has(d,'posture') && !o.ult && dmg > 0 && a.hp > 0 && (d.pq = (d.pq || 0) + 1) % POSTK.n === 0) { const nw = 1 - Math.min(0.6, U(d,'posture')); a.wk2 = a.wk2n > 0 ? Math.min(a.wk2, nw) : nw; a.wk2n = Math.max(a.wk2n || 0, POSTK.t); announce(d,'Posture de défi'); }
    { const tv = thornV(d, has, U); if (tv > 0 && !o.ult && !(W && W.thr) && dmg > 0 && a.hp > 0) { hurt(a, dmg*DV*tv); d.thr = (d.thr || 0) + dmg*tv; a.thH = 1; r.th = true; announce(d,'Épines'); } if (dmg > 0 && d.hp > 0) for (const id in ARMH) if (has(d,id)) armAdd(d, d.max*U(d,id)); }
    if (!o.ult) { if (crit) phHeal(a, 'ph_triomphe'); if (dmg > 0) phHeal(d, 'ph_encaisse'); addCh(a, crit ? UCH.crit : UCH.hit); d.ucl = 0; addCh(d, UCH.taken); }
    if (has(a,'pyro') && d.hp > 0 && rnd() < U(a,'pyro')) { burn(a,d,(qe(a.f,'pyro') || {}).bm || 1); r.burn = true; }
    let stc = (w ? wxv(a.f, w, 'stun') : 0) + (w ? mfx(a.f, w, 'stun') : 0);
    if (w === 'gourdin' && both(a,'gourdin','rage') && a.hp < a.max*0.4) { stc = 0.33; announce(a,'Colère du gourdin'); }
    if (w && FORGE.includes(w) && all3(a, FORGE)) { stc = Math.max(stc, 0.4); announce(a,'Forge du chaos'); }
    if (stc && d.hp > 0 && rnd() < stc) { d.stun = true; r.stun = true; }
    if (a.gfe && w && !o.ult && d.hp > 0) { if (a.gfe.stun && !d.stun && !cold(d) && rnd() < a.gfe.stun) { d.stun = true; r.stun = true; } if (a.gfe.dot && rnd() < a.gfe.dot) { if (rnd() < 0.5) burn(a, d); else poison(a, d); r.fxd = 1; } } /* 01/01 : effets uniques des pièces (pilote) */
    { const wk = w && !o.ult ? wStatOf(w) : null; if (wk && d.hp > 0 && rnd() < Math.min(IDP.cap[wk] || 0, (a.s[wk] || 0)*SDS*(IDP.k[wk] || 0))) { /* 31/12 : IDENTITÉ DE BUILD : l'arme tire un effet propre à sa stat (Force : choc ; Agilité : coup précis ; Vitesse : saignement ; Magie : brûlure ou givre) */
      if (wk === 'str') { if (!r.stun) { d.stun = true; r.stun = true; announce(a, 'Choc'); } } else if (wk === 'agi') { r.dmg += hurt(d, dmg*DV*IDP.ag); announce(a, 'Coup précis'); } else if (wk === 'spd') { if (!immun(d, 'tox')) { d.tox = Math.max(d.tox, 3); d.toxD = Math.max(d.toxD, Math.max(2, Math.round(dmg*0.3*DV))); r.tox = r.bleed = true; announce(a, 'Entaille'); } } else if (wk === 'mag') { if ((a.idm = !a.idm)) { burn(a, d); r.burn = true; announce(a, 'Braise'); } else if (frz(d, a, react)) { r.frz = true; announce(a, 'Givre'); } } } }
    if (w && d.hp > 0 && !immun(d, 'tox') && rnd() < mfx(a.f, w, 'bld')) { d.tox = Math.max(d.tox, 3); d.toxD = Math.max(d.toxD, Math.max(2, Math.round(dmg*0.3*DV))); r.tox = r.bleed = true; }
    { const im = imbOf(a.f, w); if (im && d.hp > 0) { r.im = im.e; const pr = imbPr(im)*(o.burst ? 1.4/o.burst : 1);
      if (rnd() < pr) { if (im.e === 'feu') { burn(a,d); r.burn = true; } else if (im.e === 'poison') { poison(a,d); r.tox = true; } else if (im.e === 'givre') { if (frz(d, a, react)) r.frz = true; } else { if (cold(d)) react(a, d, 'eclair', dmg); if (!r.stun && !cold(d)) { d.stun = true; r.stun = true; } } } } }
    { const te = o.tech && a.f.timb && a.f.timb[o.tech]; if (te && d.hp > 0) techApply(tfx(a,d,w), a, d, o.tech, r, o, te); }
    if (a.bombD > 0 && d.hp > 0) { r.dmg += hurt(d, a.bombD); a.bombD = 0; }
    r.heal = heal(a, dmg);
    if (crit && has(a,'sang') && a.hp > 0) { const v = Math.min(a.max - a.hp, Math.round(a.max*U(a,'sang'))); a.hp += v; r.heal += v; }
    return r;
  }
  function hitPet(a, p, w){
    if (rnd() < clamp(0.06 + (p.agi - a.s.agi)*0.025, 0.01, 0.45)) return { r:'dodge' };
    const crit = rnd() < 0.08 + critAg(a.s.agi) + (w ? wxv(a.f, w, 'crit') : 0) + (w ? bst(a.f, 'wc') : 0);
    const dmg = Math.max(1, Math.round(base(a, w)*(twoH(a.f, w) ? W2K : 1)*(0.85 + rnd()*0.3)*(crit ? 1.8 : 1)/DV));
    const real = Math.min(dmg, p.hp); p.hp = Math.max(0, p.hp - dmg);
    const r = { r:'hit', dmg, crit }; r.heal = heal(a, real); // le vol de vie marche aussi sur les animaux
    if (crit && has(a,'sang') && a.hp > 0) { const v = Math.min(a.max - a.hp, Math.round(a.max*U(a,'sang'))); a.hp += v; r.heal += v; }
    return r;
  }
  const ultGo = (a, d) => {
    const uid = a.ul, id = SK[uid].eng || uid, L = U(a, uid), Ld = L*ULTP.dm, O = { ult:true, sure:true };
    a.uc = 0; if (id === 'u_mur') a.wall = L > 1.4 ? 3 : 2; if (id === 'u_fureur') a.fury = ULTP.fd; push({ k:'ult', a:a.i, id:uid });
    if (id === 'u_titan') { const w = weapon(a), o = hit(a, d, 0.5*Ld, w, Object.assign({ crit:true }, O)); if (o.r === 'hit' && d.hp > 0 && rnd() < ULTP.tst) d.stun = true; push({ k:'smash', a:a.i, w, h:o }); }
    else if (id === 'u_tempete') { const w = weapon(a), hits = []; for (let i = 0; i < ULTP.tn && d.hp > 0; i++) hits.push(hit(a, d, ULTP.tk*Ld, w, { ult:true })); push({ k:'melee', a:a.i, w, hits, fast:true }); }
    else if (id === 'u_jugement') { const dmg = hurt(d, (3 + spw(a)*0.45 + d.max*0.2)*Ld*(0.9 + rnd()*0.2)*mul(a, d)); if (d.hp > 0) d.stun = true; push({ k:'bolt', a:a.i, dmg, sup:false, heal:0 }); }
    else if (id === 'u_pluie') { const dmg = hurt(d, (4 + spw(a)*0.65 + d.max*0.3)*Ld*(0.9 + rnd()*0.2)*mul(a, d)); if (d.hp > 0) { burn(a, d); if (rnd() < ULTP.pst) d.stun = true; } push({ k:'meteor', a:a.i, dmg, apo:false, heal:0 }); }
    else if (id === 'u_phenix') { const v = Math.min(a.max - a.hp, Math.round(a.max*0.14*L)); a.hp += v; push({ k:'potion', a:a.i, heal:v }); const dmg = hurt(d, (1 + spw(a)*0.2 + d.max*0.12)*Ld*(0.9 + rnd()*0.2)*mul(a, d)); if (d.hp > 0) burn(a, d); push({ k:'fire', a:a.i, dmg, thermal:false, heal:0 }); }
    else if (id === 'u_mur') { a.wall = L > 1.4 ? 3 : 2; }
    else if (id === 'u_meute') { for (let r = 0; r < 2; r++) for (const p of a.pets) { if (p.hp <= 0 || d.hp <= 0) continue; const h = { r:'hit', dmg:hurt(d, p.dmg*1.9*Ld*(0.85 + rnd()*0.3)*a.weak), crit:false }; push({ k:'pet', pid:p.uid || p.id, a:a.i, p:a.pets.indexOf(p), h }); } }
    else if (id === 'u_zero') { const dmg = hurt(d, (2 + spw(a)*0.2 + d.max*0.16)*Ld*(0.9 + rnd()*0.2)*mul(a, d)); if (d.hp > 0 && frz(d, a, react)) { d.held = L > 1.2 ? 1 : 0; } push({ k:'ice', a:a.i, dmg, freeze:!!d.frozen, heal:0 }); }
    else if (typeof ULW !== 'undefined' && ULW[id]) { const u = ULW[id], ws = wpool(a).filter(x => wcls(x) === u.fam), w = weapon(a, ws.length ? pick(ws) : undefined), hits = []; let tot = 0, ok = 0;
      for (let i = 0; i < u.n && d.hp > 0; i++) { if (u.acc && rnd() > u.acc) { hits.push({ r:'dodge' }); continue; } const o = hit(a, d, u.k*Ld, w, Object.assign({ ult:true }, u.sure ? { sure:true } : {}, u.crit ? { crit:true } : {})); hits.push(o); if (o.r === 'hit') { ok++; tot += o.dmg || 0; } }
      if (ok && d.hp > 0) for (const ef of u.ef) {
        if (ef === 'bleed') { if (!immun(d, 'tox')) { d.tox = Math.max(d.tox || 0, 3); d.toxD = Math.max(d.toxD || 0, Math.max(2, Math.round(tot*0.3))); } }
        else if (ef === 'pois') { if (!immun(d, 'tox')) poison(a, d, 1 + 0.15*ok); }
        else if (ef === 'vuln') { d.vuln = 3; d.vulnV = 0.3; }
        else if (ef === 'stun') { if (!d.stun && !cold(d) && rnd() < 0.8) d.stun = true; }
        else if (ef === 'weak') { d.wk2 = 0.7; d.wk2n = 4; }
        else if (ef === 'drain') { const g = Math.round(tot*0.4); a.hp = Math.min(a.max, a.hp + g); }
        else if (ef === 'delay') { if (d.t != null) d.t += 0.5; }
        else if (ef === 'knock') { d.held = Math.max(d.held || 0, 1); d.frozen = false; }
        else if (ef === 'brk') { d.arm = 0; d.vuln = Math.max(d.vuln || 0, 2); d.vulnV = Math.max(d.vulnV || 0, 0.2); } }
      push({ k:'melee', a:a.i, w, hits, fast:true, ux:uid }); }
    else if (id === 'u_fureur') { a.fury = ULTP.fd; }
    else if (id === 'u_sang') { const w = weapon(a), o = hit(a, d, ULTP.sk*Ld, w, Object.assign({}, O)); if (o.r === 'hit') { const g2 = Math.min(a.max - a.hp, o.dmg); a.hp += g2; o.heal = (o.heal || 0) + g2; } push({ k:'smash', a:a.i, w, h:o }); }
  };
  // soutiens : chaque compagnon qui apporte un bonus annonce son renfort au début du combat (animation avec pause)
  for (const x of F) x.pets.forEach((p, pi) => { const bf = petBuffOf(x, p); if (bf) stamp({ k:'petbuff', a:x.i, p:pi, id:p.id, n:bf.n, t:bf.t }); });
  for (let turn = 0; turn < ENRG.max; turn++) { ENRV = turn > ENRG.t0 ? 1 + ENRG.k*(turn - ENRG.t0) : 1;
    let act = null;
    for (const x of F) { if (!act || x.t < act.t) act = x; for (const p of x.pets) if (p.hp > 0 && p.t < act.t) act = p; }
    if (!act.f) {
      // un animal attaque
      const p = act, d = F[1 - p.side];
      p.t += 10/(p.spd + 3)*(0.9 + rnd()*0.2);
      { const pi = F[p.side].pets.indexOf(p); // brûlure / poison / saignement : à l'action du familier (pas à celle de son maître)
        if (p.bn > 0) { p.bn--; p.hp = Math.max(0, p.hp - p.bnD); push({ k:'petdot', a:p.side, p:pi, t:'burn', dmg:p.bnD, left:p.bn }); if (p.hp <= 0) continue; }
        if (p.tx > 0) { p.tx--; p.hp = Math.max(0, p.hp - p.txD); push({ k:'petdot', a:p.side, p:pi, t:'tox', bl:p.bl || undefined, dmg:p.txD, left:p.tx }); if (p.hp <= 0) continue; } }
      let h;
      if (rnd() < clamp(0.06 + (d.s.agi - p.agi)*0.025 + (has(d,'acro') ? U(d,'acro') : 0) + gfx(d.f, 'dodge'), 0.01, 0.45)) h = { r:'dodge' };
      else if (rnd() < parry(d)) h = { r:'block' };
      else h = { r:'hit', dmg:hurt(d, p.dmg*(p.cur && d.hp < d.max*0.25 ? 2 : 1)*pimbM(F[p.side].f, p.uid || p.id)*(0.85 + rnd()*0.3)*(has(d,'pierre') ? U(d,'pierre') : 1)*F[p.side].weak, p), crit:false };
      const ow = F[p.side];
      { const pi = (ow.f && ow.f.pimb && ow.f.pimb[p.uid || p.id]) || (p.el ? { e:p.el, l:1 } : null); if (pi && h.r === 'hit' && d.hp > 0) { h.im = pi.e; if (rnd() < Math.min(0.8, IMBP[pi.e][pi.l - 1] + 0.1)) { if (pi.e === 'feu') { burn(ow,d); h.burn = true; } else if (pi.e === 'poison') { poison(ow,d); h.tox = true; } else if (pi.e === 'givre') { if (frz(d, ow, react)) h.frz = true; } else { if (cold(d)) react(ow, d, 'eclair', h.dmg); if (!cold(d)) { d.stun = true; h.stun = true; } } } } }
      if (PETROLE[p.id] === 'A' && p.lv >= 2 && h.r === 'hit' && d.hp > 0) { d.tox = Math.max(d.tox, p.lv === 3 ? 3 : 2); d.toxD = Math.max(d.toxD, Math.max(2, Math.round(p.dmg*0.25))); h.tox = h.bleed = true; }
      if (h.r === 'hit' && d.hp > 0 && p.stun && !d.stun && rnd() < p.stun) { d.stun = true; h.stun = true; }
      if (h.r === 'hit' && p.heal && ow.hp > 0 && ow.hp < ow.max) { const v = Math.min(ow.max - ow.hp, Math.round(ow.max*p.heal)); if (v > 0) { ow.hp += v; h.pheal = (h.pheal || 0) + v; } }
      if (PETROLE[p.id] === 'A' && p.bleed && h.r === 'hit' && d.hp > 0) d.tox = Math.max(d.tox, Math.min(5, 4 + p.bleed));
      if (p.id === 'chat' && p.lv >= 2 && ow.hp > 0 && ow.hp < ow.max) { const v = Math.min(ow.max - ow.hp, Math.round(ow.max*(p.lv === 3 ? 0.05 : 0.03))); if (v > 0) { ow.hp += v; h.pheal = v; } }
      push({ k:'pet', pid:p.uid || p.id, a:p.side, p:F[p.side].pets.indexOf(p), h });
      /* 22/12 : les épines renvoient aussi les morsures des familiers (sur le familier qui frappe) */
      if (h.r === 'hit' && h.dmg > 0 && p.hp > 0) { const tv = thornV(d, has, U); if (tv > 0) { const tdm = Math.max(1, Math.round(h.dmg*tv)); p.hp = Math.max(0, p.hp - tdm); d.thr = (d.thr || 0) + h.dmg*tv; push({ k:'petdot', a:p.side, p:F[p.side].pets.indexOf(p), t:'tox', bl:1, th:1, dmg:tdm, left:0 }); } }
      if (!F[0].hp || !F[1].hp) break;
      continue;
    }
    const a = act, d = F[1 - a.i];
    if (has(d, 'pv_goutte') && !immun(a, 'tox')) { a.gtn = (a.gtn || 0) + 1; if (a.gtn >= U(d, 'pv_goutte')) { a.gtn = 0; poison(d, a, 1); announce(d, '☠️ Goutte à goutte'); } } /* archétype Venin : un marqueur toutes les N actions de l'adversaire */
    const cost = 10/(spdEff(a.s.spd, a.f.lvl) + 3) * (0.9 + rnd()*0.2); a.t += cost; a.tempo = 1; if (a.vuln > 0) a.vuln--; if (a.wk2n > 0) a.wk2n--;
    if (a.burn > 0) { a.burn--; push({ k:'burn', t:a.i, dmg:hurt(a, a.burnD), left:a.burn }); if (a.hp <= 0) break; }
    if (a.tox > 0) { const bl = !a.pois; a.tox--; if (!a.tox) a.pois = false; { const ow = a.poo, td = ow && has(ow, 'pv_conc') ? Math.round(a.toxD*(1 + U(ow, 'pv_conc')*(a.stV || 0))) : a.toxD, hv = hurt(a, td); if (ow && ow.hp > 0 && has(ow, 'pv_fest')) ow.hp = Math.min(ow.max, ow.hp + Math.round(hv*U(ow, 'pv_fest'))); push({ k:'tox', t:a.i, dmg:hv, left:a.tox, bl:bl || undefined }); }; /* 16/12 : bl = saignement (état « tox » sans poison) : affiché en rouge */ if (a.hp <= 0) break; }
    if (a.mg > 0) { a.mg--; push({ k:'burn', t:a.i, dmg:hurt(a, a.mgD), left:a.mg }); if (a.hp <= 0) break; }
    if (has(a,'g_secousse') && d.hp > 0 && !d.stun && rnd() < U(a,'g_secousse')) { d.stun = true; announce(a,'Secousse'); } /* golem */
    if (has(a,'premsec')) { if (a.pcd > 0) a.pcd--; else if (a.hp > 0 && a.hp < a.max*0.5) { const v = Math.max(1, Math.min(a.max - a.hp, Math.round(a.max*U(a,'premsec')))); a.hp += v; a.burn = 0; a.tox = 0; a.mg = 0; a.pcd = 6; push({ k:'potion', a:a.i, heal:v, src:'regen' }); announce(a,'Premiers secours'); } }
    if (has(a,'e_faille') && d.hp > 0 && rnd() < U(a,'e_faille')) { d.vuln = Math.max(d.vuln || 0, 2); d.vulnV = Math.max(d.vulnV || 0, 0.25); announce(a,'Faille'); } /* esprit */
    if (has(a,'o_hurle') && d.hp > 0 && rnd() < U(a,'o_hurle')) { d.vuln = Math.max(d.vuln || 0, 2); d.vulnV = Math.max(d.vulnV || 0, 0.3); announce(a,'Hurlement'); } /* orc */
    if (has(a,'s_miasme') && d.hp > 0 && rnd() < U(a,'s_miasme')) { poison(a, d, 2); announce(a,'Miasme'); } /* squelette : miasme de tombe */
    if (has(a,'e_flux')) a.fl = Math.min(5, (a.fl || 0) + 1);
    if (has(a,'r_analyse')) { a.an = a.an || {}; a.an[d.i] = Math.min(RBK.an, (a.an[d.i] || 0) + 1); } /* robot : chaque action affine la visée sur cette cible */
    if (has(a,'r_para') && d.hp > 0 && !d.stun && rnd() < U(a,'r_para')) { d.stun = true; announce(a,'Parasites'); } /* robot : interférences, l'adversaire perd son tour */
    if (has(a,'r_surcad')) { if ((a.ht || 0) >= RBK.heat) { a.ht = 0; a.stun = true; announce(a,'Surchauffe'); } else a.ht = (a.ht || 0) + 1; } /* robot : l'action chauffe le châssis, la 5ᵉ le fait surchauffer (tour perdu) */
    if (has(a,'r_blind') && a.pl !== undefined) { const mx = Math.round(U(a,'r_blind')); if (a.pl < mx && (a.plN = (a.plN || 0) + 1) >= RBK.regen) { a.pl++; a.plN = 0; } } /* une plaque se remet toutes les 4 actions */
    { const h0 = a.hp; const q = qe(a.f, 'pierre'); if (q && q.regen && a.hp > 0 && a.hp < a.max) a.hp = Math.min(a.max, a.hp + Math.round(a.max*q.regen*qaf(a.f, 'pierre'))); if (has(a,'souffle') && a.hp > 0 && a.hp < a.max) a.hp = Math.min(a.max, a.hp + Math.max(1, Math.round(a.max*U(a,'souffle')))); if (has(a,'ph_cicatri') && a.hp > 0 && a.hp < a.max*0.5) a.hp = Math.min(a.max, a.hp + Math.max(1, Math.round(a.max*U(a,'ph_cicatri')))); if (has(a,'r_nano') && a.hp > 0 && a.hp < a.max*0.5) a.hp = Math.min(a.max, a.hp + Math.max(1, Math.round(a.max*U(a,'r_nano')))); { const gh = a.hp - h0 + (a.phg || 0); a.phg = 0; if (gh > 0) push({ k:'potion', a:a.i, heal:gh, src:'regen' }); } } /* 17/12 : régénération passive annoncée */
    if (a.frozen) { a.frozen = false; a.fimm = true; push({ k:'frozen', t:a.i }); continue; } // immunité : pas regelé avant d’avoir agi
    if (a.tcn > 0) a.tcn--; /* Terrain connu : le compteur baisse à chaque action de son porteur */
    if (a.stun) { a.stun = false; a.sonne = true; for (const y of [d]) if (y && y.hp > 0 && has(y, 'dp_terrain')) y.tcn = 3; /* Terrain connu : tu as assommé ton adversaire, tu encaisses moins pendant 3 actions */ push({ k:'stunned', t:a.i }); continue; }
    if (a.net > 0) { a.net--; a.sonne = true; push({ k:'netted', t:a.i, left:a.net }); continue; }
    if (a.held > 0) { a.held--; a.sonne = true; push({ k:'held', t:a.i, left:a.held }); if (a.td > 0) { a.td--; push({ k:'tox', t:a.i, dmg:hurt(a, a.tdD), left:a.td }); if (a.hp <= 0) break; } continue; }
    a.fimm = false; a.sonne = false; a.ucl = 0;
    if (a.dis && a.dis.n-- <= 0) { a.lost.delete(a.dis.w); a.dis = null; } // Chapardage : l’arme revient à son propriétaire
    if (a.wall > 0) a.wall--; if (a.fury > 0) a.fury--;
    if (a.ul && a.uc >= UCH.full && d.hp > 0 && a.hp > 0 && !(MANU && (MANU.both || MANU.side === a.i))) { ULX = a.ul; ultGo(a, d); ULX = null; a.uc = 0; a.ucl = 1; if (!F[0].hp || !F[1].hp) break; if (d.hp <= 0 || a.hp <= 0) continue; }
    if (has(a,'potion') && !a.potion && a.hp < a.max*0.5) {
      a.potion = true; const v = Math.min(a.max - a.hp, Math.round(a.max*U(a,'potion'))); a.hp += v; a.burn = 0; a.tox = 0; a.pois = false; if (spHi(a, 'potion')) a.wall = Math.max(a.wall || 0, SPLP.pw);
      push({ k:'potion', a:a.i, heal:v }); // boire ne coûte plus le tour
    }
    if (a.bs) { bossTick(a, d); if (!F[0].hp || !F[1].hp) break; if (d.hp <= 0 || a.hp <= 0) continue; }
    if (RMX.on && raceOf(a.f) === 'robot') { a.rbq = Math.min(RMX.max, (a.rbq || 0) + RMX.gain); } a.rbx = a.elks ? 1 + ESK.per*a.elks.size : 1;
    a.nt = (a.nt || 0) + 1; wtTick(a); scdTick(a); if (a.fcd > 0) a.fcd--; // recharge du filet : pas relancé tant que l'adversaire est pris, ni juste après
    let acts = a.f.sk.filter(s => ACT.includes(s) && !(ONCE.includes(s) && a.used.has(s)) && !(s === 'chaparde' && !wpool(d).length) && !(s === 'filet' && (a.fcd > 0 || d.net > 0)) && !(WT[s] && (!WTX.old || !wtReady(a, d, s, wpool(a))))); acts = shuf(spSlotF(a, acts, U));
    let mc = null; // duel manuel : le choix du joueur remplace celui du moteur (rejoué à l'identique à chaque nouveau choix)
    if (MANU && (MANU.both || MANU.side === a.i)) {
      const c = MANU.ch[MANU.pos];
      if (c == null) { MANU.need = manTiles(a, d, acts, wpool(a)); const e = { k:'need', a:a.i, tiles:MANU.need }; stamp(e); ev.push(e); break; }
      MANU.pos++; mc = c;
      if (c === 'ult') { ULX = a.ul; ultGo(a, d); ULX = null; a.uc = 0; a.ucl = 1; if (!F[0].hp || !F[1].hp) break; continue; }
      /* 18/12 : coup d'arme avec des familiers adverses debout : on choisit l'adversaire ou l'un de ses familiers (réponse « t<i> » ou « p<indice> ») */
      a.mpt = null; const PL = c === 'atk' ? d.pets.filter(q => q.hp > 0) : [];
      if (PL.length) { const tc = MANU.ch[MANU.pos];
        if (tc == null) { MANU.need = []; const e = { k:'need', a:a.i, mv:c, tgt:[{ i:d.i, n:d.f.name, hp:Math.round(d.hp), mx:d.max, st:'' }, ...d.pets.map((q, qi) => q.hp > 0 ? { pet:1, pi:qi, i:-1, n:(SK[q.uid || q.id] || {}).n || 'Familier', hp:Math.round(q.hp), mx:Math.round(q.max || q.hp), st:'' } : null).filter(Boolean)], d:d.i }; stamp(e); ev.push(e); break; }
        MANU.pos++; if (/^p/.test(String(tc))) a.mpt = d.pets[+String(tc).slice(1)] || null; }
    }
    const rp = RXPREF && rxPick(d, acts), move = VSIMP ? vsMove(a) : mc ? (mc === 'atk' ? null : mc) : rp && rnd() < RXPREF ? (a.why = AIS.on ? aiCtx(a, d, rp)[1] : null, rp) : TURN.on ? turnPick(a, acts, U, d) : acts.find(s => rnd() < (a.used.has(s) ? 0.25 : 0.5)); if (mc && (SPELL1.includes(mc) || (ACT.includes(mc) && !WT[mc]))) (a.scd ||= {})[mc] = 1 + TURN.rest + ((sEv(mc) || FUSD[mc]) ? TURN.restE - TURN.rest : 0); /* duel manuel : Bond, Ombre, Filet… ont aussi une recharge */ if (move) { a.used.add(move); addCh(a, UCH.spell); } a.ea = move ? elAff(a.f, move) : 1;
    if (ESK.on && a.esk && move && (FUSD[move] || SPELL1.includes(move))) esCycle(a, move, announce);
    if (RMX.on && move && a.rbq >= RMX.thr && (FUSD[move] || SPELL1.includes(move))) { a.rbq -= RMX.thr; a.rbx = RMX.mul; announce(a, 'Surcharge'); }
    const tm0 = mc ? (WT[move] ? move : null) : !WTX.old && (!move || (SPELL1.includes(move) && !TURN.on)) ? wtPick(a, d, wpool(a)) : WT[move] ? move : null; // technique du tour (le coup)
    if (move === 'feu') {
      let v = (5 + spw(a)*0.9) * U(a,'feu') * spSetM(a,'feu') * (0.9 + rnd()*0.2) * mul(a,d) * tri(a); const th = d.frozen && both(a,'feu','givre');
      if (th) { v *= 2; d.frozen = false; announce(a,'Fonte'); }
      const dmg = hurt(d, v); if (d.hp > 0) burn(a, d, 1 + 0.25*(lvOf(a.f, 'feu') - 1));
      push({ k:'fire', a:a.i, dmg, thermal:th, heal:heal(a,dmg) });
    } else if (move === 'givre') {
      const dmg = hurt(d, (GIVP.a + spw(a)*GIVP.k) * U(a,'givre') * spSetM(a,'givre') * (0.9 + rnd()*0.2) * mul(a,d) * tri(a)); if (d.hp > 0) react(a, d, 'givre'); let fz = d.hp > 0 && rnd() < Math.min(0.95, FRZ[lvOf(a.f,'givre') - 1] + bst(a.f, 'sf')); if (fz && !frz(d, a, react)) fz = false;
      push({ k:'ice', a:a.i, dmg, freeze:fz, heal:heal(a,dmg) });
    } else if (move === 'eclair') {
      let v = (ECLP.a + spw(a)*ECLP.k) * U(a,'eclair') * spSetM(a,'eclair') * (0.9 + rnd()*0.2) * mul(a,d) * tri(a); const sup = cold(d) && !d.cond && both(a,'givre','eclair');
      if (sup) { v *= 2.5; d.frozen = false; d.cond = true; announce(a,'Supraconducteur'); pend.push({ k:'react', by:a.i, t:d.i, rx:'cond', n:'Supraconducteur', el:'eclair', dmg:0 }); } // Supraconducteur = la Conduction renforcée (×2,5, gel consommé)
      const cd = cold(d), dmg = hurt(d, v); if (cd && d.hp > 0) react(a, d, 'eclair', dmg); if (d.hp > 0 && !cd && rnd() < 0.15*(lvOf(a.f, 'eclair') - 1)) d.stun = true; push({ k:'bolt', a:a.i, dmg, sup, heal:heal(a,dmg) });
    } else if (move === 'poison') {
      const dmg = hurt(d, (3 + spw(a)*0.5) * U(a,'poison') * spSetM(a,'poison') * (0.9 + rnd()*0.2) * mul(a,d)); if (d.hp > 0) poison(a, d, 1 + 0.25*(lvOf(a.f, 'poison') - 1));
      push({ k:'toxic', a:a.i, dmg, heal:heal(a,dmg) });
    } else if (move === 'meteore') {
      let v = (12 + spw(a)*SPLP.mk) * U(a,'meteore') * (0.9 + rnd()*0.2) * mul(a,d); const apo = both(a,'feu','meteore');
      if (apo) { v *= 1.4; announce(a,'Apocalypse'); }
      const dmg = hurt(d, v); for (const p of d.pets) if (p.hp > 0) p.hp = Math.max(0, p.hp - ri(8, 12)); if (d.hp > 0) { burn(a, d, 1 + 0.25*(lvOf(a.f, 'meteore') - 1)); pdot(d, 'burn'); if (spHi(a, 'meteore')) { d.mg = SPLP.mn; d.mgD = Math.max(1, Math.round(d.max*SPLP.mg)); } if (apo) d.stun = true; }
      push({ k:'meteor', a:a.i, dmg, apo, heal:heal(a,dmg) });
    } else if (move === 'filet') {
      d.net = Math.max(1, Math.round(U(a,'filet'))); a.fcd = d.net + 3; const trap = both(a,'filet','bond'); if (trap) announce(a,'Piège');
      if (both(a,'filet','fouet')) { d.net++; announce(a,'Dompteur'); }
      if (all3(a, ['filet','trident','bouclier'])) d.net += 2;
      push({ k:'net', a:a.i });
      if (trap && d.hp > 0) { const w = weapon(a), o = hit(a, d, U(a,'bond'), w, { sure:true, crit:true }); push({ k:'smash', a:a.i, w, h:o }); }
    } else if (move === 'bombe') {
      const dmg = hurt(d, (9 + spw(a)*1.2) * U(a,'bombe') * (0.9 + rnd()*0.2) * mul(a,d)); const art = both(a,'bombe','pyro');
      if (art && d.hp > 0) { burn(a,d); announce(a,'Artificier'); }
      { const te = a.f.timb && a.f.timb.bombe; if (te && d.hp > 0) { const x = tfx(a,d); if (te.e) techApply(x, a, d, 'bombe', {}, { sureFx:true }, te); if (te.f === 'retard') a.bombD = dmg*(0.6 + 0.2*(te.af ? 1 : 0)); if (te.f === 'frag') x.pets(5 + 3*(te.af ? 1 : 0)); techApex(x, a, d, 'bombe', te, dmg); } }
      for (const p of d.pets) if (p.hp > 0) p.hp = Math.max(0, p.hp - ri(4,8)); if (art) pdot(d, 'burn');
      push({ k:'bomb', a:a.i, dmg, art, heal:heal(a,dmg) });
    } else if (move === 'ombre') {
      const to = a.f.timb && a.f.timb.ombre, w = weapon(a), o = hit(a, d, U(a,'ombre')*(all3(a, ['ombre','poison','dague']) ? 1.2 : 1), w, { sure:true, crit:true, tech:'ombre' });
      if (d.hp > 0 && both(a,'ombre','poison')) { poison(a,d); o.tox = true; announce(a,'Lame empoisonnée'); }
      push({ k:'shadow', a:a.i, w, h:o });
      if (to && to.f === 'double' && d.hp > 0 && a.hp > 0) { const o3 = hit(a, d, 0.7 + 0.15*(to.af ? 1 : 0), w, { sure:true, tech:'ombre' }); push({ k:'shadow', a:a.i, w, h:o3 }); }
      techApex(tfx(a,d,w), a, d, 'ombre', to);
      if (d.hp > 0 && a.hp > 0 && all3(a, ['ombre','poison','dague'])) { announce(a,'Ombre mortelle'); const o2 = hit(a, d, U(a,'ombre')*1.2, w, { sure:true, crit:true }); push({ k:'shadow', a:a.i, w, h:o2 }); }
    } else if (move === 'bond') {
      const w = weapon(a), tb = a.f.timb && a.f.timb.bond, pr = !!(tb && tb.f === 'prec'), o = hit(a, d, U(a,'bond')*(pr ? 1 + 0.15*(tb.af ? 1 : 0) : 1), w, { tech:'bond', crit:pr, sureFx:pr }); techApex(tfx(a,d,w), a, d, 'bond', tb);
      if (o.r === 'hit') armAdd(a, a.max*0.08); /* D7 : Bond écrasant donne 8 % de vie max en armure */
      if (o.r === 'hit' && both(a,'bond','marteau')) { d.stun = true; o.stun = true; announce(a,'Séisme'); }
      push({ k:'smash', a:a.i, w, h:o });
    } else if (FUSD[move]) {
      const F0 = FUSD[move], dmg = hurt(d, spExtra(a, F0, DV) + (F0.c + spwM(a, F0)*F0.k) * spx(a) * U(a,move) * elMul(F0, d) * elRamp(F0, a) * spSetM(a, move) * (F0.zn ? 1 + (F0.zk || 0.3) : 1) * (0.9 + rnd()*0.2) * mul(a,d) * (F0.ev === 'bolt' || F0.ev === 'fire' || F0.ev === 'ice' ? tri(a) : 1)), al = d.hp > 0;
      let fz = al && (!!F0.fz || (!!F0.fzp && rnd() < F0.fzp*(a.ea || 1)*efxM(a, F0))), sn = al && !!F0.sn && rnd() < F0.sn*(a.ea || 1)*efxM(a, F0), bn = al && !!F0.bn, tx = al && !!F0.tx;
      if (F0.det && al) { const dv = elDet(F0, d); if (dv > 0) pend.push({ k:'react', by:a.i, t:d.i, rx:F0.det === 'tox' ? 'gas' : 'shock', n:F0.dn || 'Détonation', el:F0.det === 'tox' ? 'poison' : 'feu', dmg:dv }); } const zp = al && cold(d) && elsOfId(move).has('eclair'); if (zp) react(a, d, 'eclair', dmg); if (fz && !frz(d, a, react)) fz = false; if (bn) for (let q = 0; q < (F0.bn2 || 1); q++) burn(a,d,F0.bm || 1); if (sn && !zp) d.stun = true; if (tx) for (let q = 0; q < (F0.tn || 1); q++) poison(a,d,F0.tm || 1); if (F0.cat && d.tox > 0 && d.pois) { d.stV = Math.min(MARK.cap, Math.max(1, d.stV || 0)*2); d.toxD = Math.round(d.toxD*1.4); announce(a, '☠️ Catalyseur ×' + d.stV); } if (F0.wt && d.hp > 0) { d.wk2 = Math.min(d.wk2n > 0 ? d.wk2 : 1, F0.wt[0]); d.wk2n = Math.max(d.wk2n || 0, F0.wt[1]); announce(a, F0.wn || 'Affaibli'); }
      if (F0.pets) for (const p of d.pets) if (p.hp > 0) p.hp = Math.max(0, p.hp - ri(F0.pets[0], F0.pets[1])); if (F0.pets) { if (bn) pdot(d, 'burn'); if (tx) pdot(d, 'tox'); }
      let hl = heal(a,dmg); if (has(a,'ph_siphon') && a.hp > 0 && a.hp < a.max && dmg > 0) { const v = Math.min(a.max - a.hp, Math.max(1, Math.round(dmg*U(a,'ph_siphon')))); a.hp += v; hl += v; } if (F0.lh && a.hp > 0) { const v = Math.min(a.max - a.hp, Math.round(dmg*F0.lh*efxM(a, F0))); a.hp += v; hl += v; }
      if (F0.vl && d.hp > 0) { d.vuln = Math.max(d.vuln || 0, 3); d.vulnV = Math.max(d.vulnV || 0, F0.vl); announce(a,'Ciblage'); } if (F0.jam && d.hp > 0) { for (const s of (d.f.sk || [])) if (ACT.includes(s) && !WT[s]) (d.scd ||= {})[s] = Math.max(d.scd[s] || 0, F0.jam + 1); announce(a,'Brouillage'); } if (F0.pl) { a.pl = Math.min(RBK.plMax, (a.pl === undefined ? (has(a,'r_blind') ? Math.round(U(a,'r_blind')) : 0) : a.pl) + F0.pl); announce(a,'Plaque'); } /* robot : sorts de Ciblage, Brouillage, plaques */
      { const sa = spAfter(a, F0); if (sa) announce(a, sa); }
      push({ k:F0.ev, sp:move, fx:F0.fx, fn:F0.n, ...(F0.ms || F0.hy ? { ms:1 } : {}), a:a.i, dmg, fz, sn, bn, tx, heal:hl });
      if (F0.hd && d.hp > 0) { d.held = Math.max(1, Math.round(F0.hd*SPM[lvOf(a.f, move) - 1])); d.frozen = false; push({ k:'timestop', a:a.i, n:d.held }); }
      if (F0.wk && d.hp > 0) { d.weak = Math.max(0.35, 1 - (1 - F0.wk)*SPM[lvOf(a.f, move) - 1]); push({ k:'shout', a:a.i, v:d.weak }); }
    } else if (move === 'tornade') {
      const dmg = hurt(d, (8 + spw(a)*1.15) * U(a,'tornade') * (0.9 + rnd()*0.2) * mul(a,d));
      for (const p of d.pets) if (p.hp > 0) p.hp = Math.max(0, p.hp - ri(6, 10));
      let bz = both(a,'tornade','givre') && d.hp > 0 && rnd() < 0.6; if (bz) { if (frz(d, a, react)) announce(a,'Blizzard'); else bz = false; }
      push({ k:'tornado', a:a.i, dmg, bz, heal:heal(a,dmg) });
    } else if (move === 'cri') {
      d.weak = U(a,'cri');
      push({ k:'shout', a:a.i, v:d.weak });
    } else if (move === 'temps') {
      d.held = Math.max(1, Math.round(U(a,'temps'))); d.frozen = false; if (spHi(a, 'temps')) { d.td = d.held; d.tdD = Math.max(1, Math.round(d.max*SPLP.td)); }
      push({ k:'timestop', a:a.i, n:d.held });
    } else if (move === 'chaparde') {
      const pool = wpool(d), sw = d.cur && pool.includes(d.cur) ? d.cur : pick(pool), pc = a.cur;
      d.lost.add(sw); d.dis = { w:sw, n:1 }; d.cur = null; a.cur = sw; a.tempo = SK[sw].tempo;
      const o = hit(a, d, CHAPF*U(a,'chaparde'), sw, { sure:true });
      let t = null; if (d.hp > 0 && a.hp > 0) { t = hit(a, d, CHAPF*U(a,'chaparde'), sw, { sure:true }); }
      a.cur = pc;
      push({ k:'steal', a:a.i, w:sw, h:o, t });
    } else if (move === 'rafale') {
      const n = U(a,'rafale') + (both(a,'rafale','dague') ? 2 : 0), w = both(a,'rafale','dague') ? 'dague' : weapon(a), hits = [];
      if (both(a,'rafale','dague')) announce(a,'Mille entailles');
      { const tr = a.f.timb && a.f.timb.rafale, af = tr && tr.af ? 1 : 0, w2 = !both(a,'rafale','dague') && w && wpool(a).length > 1 ? wpool(a).filter((x, j, A) => A.indexOf(x) === j).slice(0, 2) : [w], n2 = (w2.length > 1 ? 1 : 0) + (tr && tr.f === 'pluie' ? n + 2 + af : tr && tr.f === 'salve' ? Math.max(2, n - 1) : n), m = tr && tr.f === 'pluie' ? 0.4 : tr && tr.f === 'salve' ? 0.8 + 0.1*af : (w2.length > 1 ? 1.0 : 0.85)*rarRel(a.f, 'rafale');
        for (let i = 0; i < n2 && d.hp > 0; i++) hits.push(hit(a, d, m, w2[(w2.indexOf(w) + i) % w2.length] || w, { burst:n2, tech:'rafale', sureFx:!!(tr && tr.f === 'salve' && i === n2 - 1) }));
        if (tr && tr.ap && d.hp > 0) hits.push(hit(a, d, m, w, { burst:n2, tech:'rafale' })); }
      push({ k:'melee', a:a.i, w, hits, fast:true });
    }
    a.ea = 1;
    if ((!move || (SPELL1.includes(move) && !TURN.on) || WT[move]) && d.hp > 0 && a.hp > 0) {
      const kit = strikeKit(a.f, wpool(a)); let tsum = 0, ns = 0, prev = null;
      for (let si = 0; si < kit.length && d.hp > 0 && a.hp > 0; si++) { // deux armes à une main : main droite puis main gauche, chacune avec son tempo
        let w = weapon(a, kit[si]), charge = false;
        if (!si && !a.chg && both(a,'lance','premier') && wpool(a).includes('lance')) { a.chg = charge = true; w = a.cur = 'lance'; a.tempo = SK.lance.tempo; announce(a,'Charge'); }
        const W = w ? SK[w] : null, alive = d.pets.filter(p => p.hp > 0); tsum += a.tempo; ns++;
        let E;
        if (!charge && tm0 && (wtFits(w, tm0) || (wlOn(a.f) && !wpool(a).some(x => wtFits(x, tm0))))) { // technique d'arme : la main de la famille frappe en technique (l'autre main, d'une autre famille, frappe normalement)
          if (!WTX.old) { wtUsed(a, tm0); addCh(a, UCH.spell); }
          const rs = wtBlow({ hit, poison, U, dv:DV, thru:(a0, d0, v) => { for (const p of d0.pets) if (p.hp > 0) p.hp = Math.max(0, p.hp - Math.round(v)); } }, a, d, tm0, w);
          E = { k:'wt', a:a.i, w, tn:tm0, h:rs[0], h2:rs[1] || undefined, thr:!!(W && W.thr) };
        } else if (!charge && alive.length && (mc ? (a.mpt && a.mpt.hp > 0) : rnd() < 0.3)) {
          const p = mc ? a.mpt : pick(alive), o = hitPet(a, p, w);
          E = { k:'melee', a:a.i, w, hits:[o], tp:d.pets.indexOf(p), thr:!!(W && W.thr) };
        } else {
          const o = hit(a, d, 1, w, charge ? { crit:true, w2:true } : { w2:true }); let c = null, cw = null;
          if (o.r === 'hit' && d.hp > 0 && w && !(SK[w] && SK[w].thr) && has(a,'bouclier') && rnd() < BSHB.p) { /* coup de bouclier (14/12) : le bouclier frappe aussi, un peu de dégâts et une chance d'étourdir */ const bd = hurt(d, Math.max(1, base(a, w)*BSHB.dm*(0.85 + rnd()*0.3))); o.dmg += bd; o.bash = true; announce(a,'Coup de bouclier'); if (d.hp > 0 && !d.stun && !cold(d) && rnd() < BSHB.st + BSHB.su*U(a,'bouclier')) { d.stun = true; o.stun = true; } }
          const rm = rgMul(w, d.cur !== undefined ? d.cur : wpool(d)[0] || null);
          if (d.hp > 0 && rm > 0) {
            let go = false;
            if (o.r === 'hit' && has(d,'contre') && rnd() < U(d,'contre')*rm) go = true;
            if (o.r === 'block' && both(d,'bouclier','contre') && rnd() < Math.min(1, rm)) { go = true; announce(d,'Riposte parfaite'); }
            if (o.r === 'dodge' && both(d,'acro','contre') && rnd() < Math.min(1, rm)) { go = true; announce(d,'Danseur'); }
            if (go) { cw = weapon(d); c = hit(d, a, RIPK, cw, { w2:true }); }
          }
          E = { k:'melee', a:a.i, w, hits:[o], c, cw, thr:!!(W && W.thr) || mgHit(a, w), mg:mgHit(a, w) ? mgCol(a, w) : undefined }; /* Mage / Empoisonneur : trait de magie à la place du coup d'arme */
        }
        E.hand = si; if (si) { E.follow = true; if (prev) prev.more = true; }
        push(E); prev = E;
        if (WSTAT.on && E.k === 'melee' && !E.tp && E.tp !== 0 && E.hits && E.hits[0] && w && wStatOf(w) === 'spd' && d.hp > 0 && a.hp > 0 && rnd() < Math.min(WSTAT.dcm, a.s.spd*10*WSTAT.dc)) { /* 01/01 : arme de Vitesse : coup en plus à 50 % */
          const o2 = hit(a, d, 0.5, w, { w2:true }), E2 = { k:'melee', a:a.i, w, hits:[o2], thr:!!(W && W.thr), hand:si, follow:true }; E.more = true; push(E2); prev = E2; }
      }
      a.tempo = ns > 1 ? tsum*DUALK : tsum;
    }
    a.t += cost*(a.tempo - 1);
    if (!F[0].hp || !F[1].hp) break;
  }
  if (MANU && MANU.need) return ev;
  const pA = F[0].hp / F[0].max, pD = F[1].hp / F[1].max, drw = F[0].hp > 0 && F[1].hp > 0 && Math.abs(pA - pD) < ENRG.dr; /* temps écoulé : égalité si les % de PV sont à moins de 3 points */
  const win = F[0].hp <= 0 && F[1].hp <= 0 ? 1 : drw ? 1 : (pA > pD ? 0 : 1); /* 23/12 (audit) : double K.O. = défaite (comme en mêlée), plus une victoire */
  ev.push({ k:'end', win, hp:snap(), php:psnap(), uc:F.map(x => x.ul ? Math.round(x.uc) : -1), ...(F[0].hp && F[1].hp ? { to:1 } : {}), ...(drw ? { dr:1 } : {}), ...(F[0].hp <= 0 && F[1].hp <= 0 ? { dbl:1 } : {}) }); // to = fin au temps (21/12)
  return ev;
}
