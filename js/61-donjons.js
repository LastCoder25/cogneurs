// ================== GRAND DONJON : un seul donjon (ex-5 donjons + Abîme), 3 clés par cogneur (+1 / 8 h), 10 niveaux de donjon (cogneurs niv. 5 à 90), coffre de 3 cartes ==================
const DUNLV = [5, 10, 15, 20, 30, 40, 50, 60, 75, 90], DUNLU = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]; // niveau de cogneur requis pour chaque niveau de donjon
const DUNT = [[75,25,0,0,0],[45,40,15,0,0],[20,38,32,10,0],[8,25,40,24,3],[2,14,38,38,8],[0,6,30,45,19],[0,2,20,50,28],[0,0,10,50,40],[0,0,5,45,50],[0,0,0,40,60]], DUNU = [[75,25,0],[50,40,10],[25,50,25],[10,40,50],[0,25,75],[0,10,90],[0,5,95],[0,0,100],[0,0,100],[0,0,100]];
const DUNN = dk => 10, dunRooms = L => Math.min(7, L + 2), dunNums = dk => Array.from({ length:DUNN(dk) }, (_, i) => i + 1); // 10 niveaux de donjon (couvrent les niveaux de cogneur 1 à 100) ; 7 salles au maximum
const dunOk = id => !!SK[id] && !!SK[id].dun; // les donjons n'offrent que leurs cartes exclusives
const DUNCATS = [
  { k:'arme', ac:'#e07a5f', sh:'Passifs qui renforcent les armes', i:'🗡️', n:'Donjon des armes', d:'Des gardiens en armes. Butin : uniquement des passifs qui renforcent toutes tes armes (dégâts, critiques, cadence de frappe). Les armes viennent des victoires (butin) ; leurs niveaux, de l’usage.', f:id => SK[id].dun === 'arme' },
  { k:'comp', ac:'#f2b33d', sh:'Passif unique', i:'📜', n:'Donjon des compétences', d:'Des duellistes. Butin : un passif unique.', f:id => SK[id].dun === 'comp' },
  { k:'sort', ac:'#a78bfa', sh:'Passifs qui renforcent les sorts', i:'🔮', n:'Donjon des sorts', d:'Des mages. Butin : uniquement des passifs qui renforcent tous tes sorts (dégâts, brûlures et poisons, gel). Les sorts et leurs évolutions viennent des niveaux du cogneur.', f:id => SK[id].dun === 'sort' },
  { k:'bete', ac:'#6fbf6a', sh:'Animaux', i:'🐾', n:'Donjon des animaux', d:'Des dresseurs. Butin : uniquement des passifs qui renforcent tes animaux. Les animaux eux-mêmes viennent des niveaux du cogneur.', f:id => SK[id].dun === 'bete' },
  { k:'equip', ac:'#7fb0d8', sh:'Passifs qui renforcent l’équipement', i:'🛡️', n:'Donjon des équipements', d:'Des gardes en armure. Butin : uniquement des passifs qui renforcent tes pièces d’équipement et tes bonus de panoplie. Les pièces elles-mêmes viennent des victoires (butin).', f:id => SK[id].dun === 'equip' },
  { k:'ult', ac:'#ff7a2f', sh:'Le plus dur · un ultime', i:'🌋', n:'Abîme des ultimes', d:'Le plus dur. Un ultime propre à la classe de ton cogneur, de rareté variable. Il peut aussi faire monter ton ultime d’un niveau (3 max) : environ 1 coffre sur 12.', ult:true }
];
const DUNCAT = ['arme', 'comp', 'sort', 'bete', 'equip'], DUNCATD = Object.fromEntries(DUNCATS.map(d => [d.k, d]));
// 17/12 (responsable, option B) : UN SEUL Grand donjon (les 5 anciens donjons deviennent des catégories de cartes dans son coffre ; l'Abîme des ultimes est intégré : ultime rare dans le coffre, garanti après DUNPITY coffres)
const DUN = [{ k:'grand', ac:'#f2b33d', sh:'Cartes de donjon et ultimes', i:'🕳️', n:'Grand donjon', d:'Jusqu’à 3 clés par cogneur, 1 revient toutes les 24 h. Coffre : passifs d’armes, de compétences, de sorts, d’animaux, d’équipement… et, parfois, un ultime.', f:id => true, grand:true }];
const DBP = 0.4, DUNPUL = 0.10, DUNPITY = 10, DUNULV = 2; /* 19/12 : 0,055/20/3 → 0,10/10/2 : 1er ultime en moyenne ≈ niv. 16 (avant ≈ 25) */ // chance d'un ultime par coffre (niveau de donjon ≥ DUNULV), garanti au DUNPITY-ième coffre sans ultime

const dunUsed = (b, dk) => !st.test && !atkN('d', b); // 1 clé par cogneur, qui revient en 24 h
const dunTop = (dk, b) => { let t = 0; for (let L = 1; L <= DUNN(dk); L++) if (b && b.lvl >= dunReq(dk, L)) t = L; return t; }; // plus haut niveau de donjon dont l'exigence de niveau est atteinte
const dunMax = (dk, b) => Math.min(DUNN(dk), Math.max(Math.max(0, Math.floor(+(b && b.dunP && b.dunP[dk.k]) || 0)) + 1, dunTop(dk, b))); // plus haut niveau ouvert : la progression (niveau gagné + 1, propre à chaque cogneur) OU le niveau du cogneur (le niveau d'un donjon dont il remplit l'exigence est ouvert d'emblée)
const dunOkL = (dk, b, L) => L <= dunMax(dk, b) && (st.test || b.lvl >= dunReq(dk, L));
const dunLvl = (dk, b) => { // niveau choisi (sinon le plus haut accessible)
  const sel = b && b.dunSel && b.dunSel[dk.k]; if (sel && dunOkL(dk, b, sel)) return sel;
  for (let L = dunMax(dk, b); L >= 1; L--) if (dunOkL(dk, b, L)) return L;
  return 1; // rien n'est jouable (niveau du cogneur trop bas) : on affiche le premier niveau et son exigence
};
const dunReq = (dk, L) => (dk.ult ? DUNLU : DUNLV)[L - 1];
// pourquoi un cogneur ne peut pas entrer aujourd'hui ('' = il peut)
function dunInfo(dk, b){
  const L = dunLvl(dk, b), fl = dunReq(dk, L);
  if (!unl('donjons')) return { L, why:'verrouillé' };
  if (dunUsed(b, dk)) return { L, why:'plus de clé' };
  if (b.pending) return { L, why:'récompense en attente' };
  if (b.lvl < fl && !st.test) return { L, why:`niv. ${fl} requis` };
  return { L, why:'' };
}
const dunFx = id => { const v = SK[id] || {}; return v.alias || v.eng || id; }, dunDn = id => ((SK[id] && SK[id].d) || '').replace(/\s*Récompense de maître\.?/, '').trim(); // deux cartes au même effet (même moteur ou même texte) ne sont jamais proposées ensemble
function dunDrawG(b, L, taken, cats){ // Grand donjon : une catégorie après l'autre jusqu'à trouver une carte
  let o = null; for (const c of cats) { o = dunDraw(b, DUNCATD[c], L, taken); if (o && o.t !== 'st') { o.cat = c; return o; } } return o || singleStat(b);
}
function dunDraw(b, dk, L, taken){
  if (dk.grand) return dunDrawG(b, L, taken, shuf(DUNCAT.slice()));
  const rc = raceOf(b); RB = st.roster.includes(b) ? domLv('rel') : 0; DUNOK = true;
  const sh = a => a.map((v, i) => v*(1 + 0.3*RB*i)), wr = ws => { let r = rnd()*ws.reduce((a, v) => a + v, 0); for (let i = 0; i < ws.length; i++) { r -= ws[i]; if (r <= 0) return i; } return ws.length - 1; };
  const wp = L => { let q = rnd()*L.reduce((a, k) => a + SK[k].w, 0); for (const k of L) { q -= SK[k].w; if (q <= 0) return k; } return L[L.length - 1]; };
  try {
    if (dk.ult) {
      const ul = b.sk.find(k => SK[k] && SK[k].ult), t = wr(sh(DUNT[L - 1])); // mêmes raretés que les autres donjons, mais un ultime propre à la classe du cogneur
      const pool = ULTIDS.filter(k => (SK[k].race || 'humain') === rc && !taken.has(k) && ![...taken].some(t => SK[t] && dunFx(t) === dunFx(k)) && (!SK[k].needPet || b.sk.some(isPet)) && !b.sk.includes(k) && ultOk(b, k)); // jamais un ultime déjà possédé : la montée de niveau a sa propre chance dans le coffre (dunChest)
      if (!pool.length) return singleStat(b);
      let id = null; for (const u of [t, ...[...Array(t).keys()].reverse(), ...[1, 2, 3, 4].filter(x => x > t)]) { const C = pool.filter(k => rarOf(k) === u); if (C.length) { id = C[(rnd()*C.length) | 0]; break; } }
      const lv = 1;
      return b.sk.includes(id) ? { t:'up', id, from:lvOf(b, id), to:lv } : ul ? { t:'ult', id, old:ul, lv } : { t:'sk', id, lv };
    }
    const hasC = dk.k === 'arme' ? b.sk.some(isWpn) : dk.k === 'sort' ? b.sk.some(k => SK[k] && (SK[k].k === 'Sort' || isFus(k))) : true;
    const pool0 = DUNIDS.filter(id => dunOk(id) && !isShield(id) && SK[id].dunR === rc && dk.f(id) && !taken.has(id) && ![...taken].some(t => SK[t] && (dunDn(t) === dunDn(id) || dunFx(t) === dunFx(id))) && !((dk.k === 'arme' || dk.k === 'sort' || dk.k === 'equip') && !SK[id].bst) && !blocked(b, id) && (dk.k === 'bete' ? !!SK[id].bst : !SK[id].bst || hasC)); const rec = new Set((b.dcent || []).map(dunFx)), pool1 = pool0.filter(id => !rec.has(dunFx(id))), pool = pool1.length >= 3 ? pool1 : pool0; let t = wr(sh(DUNT[L - 1])); while (t > 0 && !dunQok(b, t)) t--; /* pas de légendaire avant le niv. 30 */  /* 17/12 : pas les effets vus dans les derniers coffres (b.dcent) tant qu'il reste du choix */
    for (const u of [t, ...[...Array(t).keys()].reverse(), ...[1, 2, 3, 4].filter(x => x > t)]) { const C = pool.filter(id => rarOf(id) === u); if (C.length) return { t:'sk', id:wp(C) }; }
    return singleStat(b);
  } finally { RB = 0; DUNOK = false; }
}
const DUNP = { c0:.45, c1:.04, c2:.03, bf:.75, bc:.04, x:1, xb:[1, 1, 1, 2, 2, 2, 3, 3, 3, 3], reg:.3, sm:[.95, 1.02, 1.0, .79, .55, .30, .093, .07, .125, .074], lf:[1, 1, 1, 1, 1, .98, 1, .93, 1, .88], su:[1.12, 1.68, 1.68, 1.97, 2.22, .99, .84, .81, .63, .81], xl:5, gr:.65 }; // réglage de la difficulté
const dunFoeLv = (bl, k, n, L) => Math.max(1, Math.round(bl*(k === n - 1 ? Math.min(1, DUNP.bf + DUNP.bc*(L - 1)) : Math.min(.95, DUNP.c0 + DUNP.c1*k + DUNP.c2*(L - 1)))));
function dunFoe(dk, lvl, boss, L){
  const f = makeRival(lvl), take = (P, n) => { for (let i = 0; i < n && P.length; i++) { let q = rnd()*P.reduce((a, k) => a + SK[k].w, 0), j = 0; for (; j < P.length - 1; j++) { q -= SK[P[j]].w; if (q <= 0) break; } f.sk.push(P[j]); P.splice(j, 1); } };
  DUNOK = true; if (!dk.ult) take(DUNIDS.filter(id => dunOk(id) && SK[id].dunR === 'humain' && dk.f(id) && !SK[id].bst && !f.sk.includes(id) && !blocked(f, id)), boss ? DUNP.xb[L - 1] : L >= DUNP.xl ? DUNP.x : 0);
  if (boss && (dk.ult || L >= 4) && !f.sk.some(k => SK[k] && SK[k].ult)) take(ULTIDS.filter(k => okRace('humain', k) && !SK[k].ud && (!SK[k].needPet || f.sk.some(isPet)) && ultOk(f, k)), 1);
  DUNOK = false;
  if (f.lvl < 8) { const ok = id => !(SK[id] && SK[id].k === 'Sort' && FUSD[id] && rarOf(id) >= 2); if (f.sk.some(id => !ok(id))) { const keep = f.sk.filter(ok); if (keep.length) f.sk = keep; } } /* 02/01 (retour du responsable : « one-shot par le 1er adversaire niveau 2 » au niv. 5) : un sort RARE ou mieux à un adversaire de niveau < 8 tapait jusqu'à 53 % des PV d'un cogneur niv. 5 (critique : presque un coup fatal) ; ces sorts sont retirés des salles de bas niveau */
  const m = (dk.ult ? DUNP.su : DUNP.sm)[L - 1]; // réglé pour qu'un cogneur au niveau requis réussisse environ une fois sur deux
  return m !== 1 ? scaleRival(f, m) : f;
}
// le butin d'un donjon est un bonus : le suivant remplace le précédent (ou l'améliore)
const dunCanRep = (b, id) => !!id && b.sk.includes(id) && !b.sk.some(k => SK[k] && (SK[k].need === id || (isFus(k) && FUSD[k] && (FUSD[k].a === id || FUSD[k].b === id))));
// les adversaires du jour : toujours les mêmes pour un cogneur et un donjon donnés (l'estimation de risque porte donc sur eux)
function dunFoes(dk, b, L){
  const n = dunRooms(L), orig = Math.random;
  const fl0 = dunReq(dk, L), fl = b.lvl > fl0 ? Math.round(fl0 + (b.lvl - fl0)*DUNP.gr) : fl0; // la difficulté est celle du niveau requis (un cogneur de ce niveau a environ une chance sur deux) ; au-dessus, les salles se renforcent un peu pour garder un petit risque, sans effacer l'avantage du niveau ni de la construction
  let foes;
  try { Math.random = seeded(hash('dun' + dk.k + today() + ':' + b.name + ':' + fl)); const flv = Math.max(1, Math.round(fl*((DUNP.lf && DUNP.lf[L - 1]) || 1))); /* niveau des adversaires par niveau de donjon (réglage fin) */ foes = Array.from({ length:n }, (_, k) => dunFoe(dk, dunFoeLv(flv, k, n, L), k === n - 1, L)); } finally { Math.random = orig; }
  return foes;
}
// chances de réussir tout le donjon : on le rejoue en simulation, vie conservée d'une salle à l'autre
const DUNEST = new Map(), DUNESTN = 24, DUNOPEN = new Set(), DUNSELF = { i:-1 }; // DUNOPEN : donjons dépliés dans l'écran
function dunEst(dk, b, L){
  const key = JSON.stringify([today(), dk.k, L, b.name, b.lvl, b.sk, b.lv || 0, b.hp, b.str, b.agi, b.spd, b.mag, b.imb || 0, b.pimb || 0, b.fus || 0]);
  if (DUNEST.has(key)) return DUNEST.get(key);
  if (DUNEST.size > 200) DUNEST.clear();
  const foes = dunFoes(dk, b, L), mx = maxHp(b), orig = Math.random; let w = 0;
  try { for (let t = 0; t < DUNESTN; t++) { Math.random = seeded(hash('dest' + dk.k + b.name + ':' + t)); let hp = mx, ok = true;
    let uc0 = 0; for (const f of foes) { const e = simulate(Object.assign({}, b, { hpNow:hp, ucNow:uc0 }), f).at(-1); if (e.win !== 0) { ok = false; break; } uc0 = e.uc && e.uc[0] > 0 ? e.uc[0] : 0; hp = Math.max(1, Math.min(mx, Math.round(e.hp[0] + (DUNP.reg + 0.05*(st.roster.includes(b) ? domLv('inf') : 0))*mx))); }
    if (ok) w++; } } finally { Math.random = orig; }
  const p = w/DUNESTN, v = { p, t:p >= 0.8 ? 3 : p >= 0.55 ? 2 : p >= 0.3 ? 1 : 0, n:['Très risqué', 'Risqué', 'Serré', 'Favorable'][p >= 0.8 ? 3 : p >= 0.55 ? 2 : p >= 0.3 ? 1 : 0] };
  DUNEST.set(key, v); return v;
}
// puissance requise d'un donjon : celle de son gardien (le plus fort adversaire), à comparer à la puissance du cogneur ; calculée à la demande, une salle à la fois
const DPW = new Map(), dpKey = (dk, b, L) => JSON.stringify([today(), dk.k, L, b.name, b.lvl]);
function dunPowV(dk, b, L){ const key = dpKey(dk, b, L); if (!DPW.has(key)) { const foes = dunFoes(dk, b, L); DPW.set(key, power(foes[foes.length - 1])); } return DPW.get(key); }
const dpTag = (dk, x, i, L) => {
  const key = dpKey(dk, x, L), v = DPW.get(key);
  if (v == null) return `<span class="est e1 dpq" data-dpk="${dk.k}:${i}:${L}" title="Puissance du gardien du donjon : calcul en cours">⚡ …</span>`;
  const me = powerShown(x), c = me >= v*1.15 ? 2 : me >= v*0.9 ? 1 : 0;
  return `<span class="est e${c}" title="Puissance du gardien du donjon (la tienne : ${me}). Elle ne dit pas tout : les salles précédentes te fatiguent, et des compétences bien choisies peuvent renverser un combat.">⚡ gardien ${v}<span class="pvs"> · toi ${me}</span></span>`;
};
async function dpAsync(dk, b, L){ /* ⚡ du gardien et du cogneur sans bloquer l'écran (tranches de 10 ms) */
  const key = dpKey(dk, b, L);
  if (!DPW.has(key) || powerCached(b) == null) {
    if (typeof toast === 'function') try { toast('⚡ Évaluation du gardien…'); } catch (_) {}
    const g = (function* () { if (!DPW.has(key)) DPW.set(key, yield* powerG(dunFoes(dk, b, L).at(-1))); if (powerCached(b) == null) yield* powerG(b); })(); let r;
    do { const t0 = performance.now(); do { r = g.next(); } while (!r.done && performance.now() - t0 < 10); if (!r.done) await new Promise(res => setTimeout(res, 0)); } while (!r.done);
  }
  return [DPW.get(key), powerShown(b)];
}
let dpG = null; // 17/12 : calcul de ⚡ (gardien du donjon, puis toi) COOPÉRATIF : 2 à 6 s d'un bloc sur un seul calcul = l'écran se figeait à l'ouverture des donjons
function fillDp(){
  const el = document.querySelector('.dpq'); if (!el) { dpG = null; return; } const [k, i, L] = el.dataset.dpk.split(':'), dk = DUN.find(d => d.k === k), x = st.roster[+i];
  if (!dk || !x) { el.classList.remove('dpq'); return; }
  const key = dpKey(dk, x, +L);
  if (!DPW.has(key) || powerCached(x) == null) {
    if (!dpG || dpG.key !== key) { const foe = DPW.has(key) ? null : dunFoes(dk, x, +L).at(-1); dpG = { key, foe, g: (function* () { let v = DPW.get(key); if (foe) v = yield* powerG(foe); if (powerCached(x) == null) yield* powerG(x); return v; })() }; }
    const t0 = performance.now(); let r; do { r = dpG.g.next(); } while (!r.done && performance.now() - t0 < 10);
    if (!r.done) { setTimeout(fillDp, 0); return; }
    DPW.set(key, r.value); dpG = null;
  }
  el.outerHTML = dpTag(dk, x, +i, +L); setTimeout(fillDp, 20);
}
const dunEstTxt = v => `${v.n} · ${v.p >= 0.95 ? '≥ 95' : Math.round(v.p*100)} %`, dunEstCls = v => v.t >= 3 ? 'e2' : v.t === 2 ? 'e1' : 'e0';
// carte de donjon actuelle (qui sera remplacée ou améliorée) : effet et synergies avec le reste de ses cartes
function curBox(b, rep){
  if (!rep || !SK[rep]) return '';
  const b2 = Object.assign({}, b, { sk:b.sk.filter(x => x !== rep) }), L = lvOf(b, rep), lt = canUp(rep) ? lvText(rep, L) : '';
  const H = synHints(b2, { t:'sk', id:rep }, statParts(b2)).slice(0, 2);
  const R = RAR[rarOf(rep)];
  return `<div class="lvcur big" style="--rc:${R.c}"><span class="lvch">📌 Ta carte de donjon équipée</span><b class="lvcn" style="color:${R.c}">${ICO[rep] || '✨'} ${esc(SK[rep].n)}${L > 1 ? ` <span class="dim">niv. ${L}</span>` : ''}</b><span class="small lvce">${isWpn(rep) ? esc(wLine(rep)) + '. ' : ''}${esc(SK[rep].d)}${lt ? ` <b>${esc(lt)}.</b>` : ''}</span>${H.map(([c, t]) => `<span class="hn h-${c}">${c === 'warn' ? '⚠' : c === 'ok' ? '✔' : 'ℹ'} ${esc(t)}</span>`).join('')}${H.length ? '' : '<span class="hn h-info">ℹ Aucune synergie particulière</span>'}</div>`;
}
const DUNUP = 0.08; // chance qu’un coffre de l’Abîme propose de monter l’ultime déjà possédé
// Donjon des armes (humain) : le coffre propose de faire monter l'arme équipée. Une arme à deux mains gagne deux niveaux (elle en demande six), une arme à une main un niveau (elle en demande trois) : même progression par main.
const dunRepOf = (b, id) => { const c = id && SK[id] && SK[id].dun, cur = c && b.dunC && b.dunC[c]; return dunCanRep(b, cur) ? cur : null; };
/* 17/12 (retour du responsable) : une amélioration de rareté n'est PAS garantie : elle suit la rareté de la cible au niveau du cogneur, comme un tirage de carte (chance d'avoir au moins 1 carte de cette rareté parmi 3 tirages) ; niv. 12 : épique ≈ 13 %, légendaire ≈ 6 % ; niv. 30 : 26 % et 12 % */
const rarUpP = (b, q) => { const W = rarWc(b.lvl || 1), t = W.reduce((a, v) => a + v, 0), sh = W[Math.max(0, Math.min(4, q))]/t; return 1 - Math.pow(1 - sh, 3); };
const dunQok = (b, q) => !((q === 4 && (b.lvl || 1) < 30) || (q === 3 && (b.lvl || 1) < 6)); // carte (sans niveau d'objet) : légendaire dès le niv. 30, épique dès le 6 // la rareté suit le niveau du cogneur (épique dès le niv. 6, légendaire dès le niv. 12), comme partout
async function dunChest(b, dk, L){ const o = await dunChest0(b, dk, L); if (dk.grand) { try { await dunArmory(b, L); } catch (e) { console.error(e); } } return o; }
const DARM = { p:0.2, n:3 }; /* 31/12 : armurerie : après un Grand donjon réussi, 20 % de chances (31/12 : baissé de 40 %) de choisir une arme parmi 3 ; l'Esprit, sans mains, choisit une pièce d'équipement parmi 3 (tirées comme le butin) */
async function dunArmory(b, L){
  const NOH = !hasHands(b); /* Esprit : pas d'arme, il choisit une pièce d'équipement (même chance, même niveau d'objet) */
  if (!WLOOT.on || Math.random() >= DARM.p || !lootCanTake(b)) return;
  const lv = Math.max(1, Math.min((b.lvl || 1) + 2, Math.round((b.lvl || 1) + (L - 5)/2))), offs = []; for (let i = 0; i < DARM.n * 4 && offs.length < DARM.n; i++) { if (NOH) { offs.push({ _g:gearLoot(b, lv) }); continue; } const e = weaponLoot(b, lv); if (e && !offs.some(x => x.id === e.id)) offs.push(e); }
  if (!offs.length) return;
  return new Promise(res => {
    openOv(`<h2 id="ovt">${NOH ? '🧰' : '⚔️'} Armurerie</h2><p class="msg">Le donjon cache une armurerie : prends <b>une</b> ${NOH ? 'pièce d’équipement' : 'arme'} pour <strong>${esc(b.name)}</strong>.</p><div class="arml">${offs.map((e, i) => { const d = NOH ? { t:'g', it:e._g } : { t:'w', e }; return `<button type="button" class="armc" data-arm="${i}" style="--rc:${lootCol(d)}"><span class="arm1">${lootIc(d)}</span><span class="arm2"><b>${esc(lootNm(d))}</b><small>${esc(lootRn(d))} · niv. ${lootLv(d)}${lootHd(d) ? ' · ' + esc(lootHd(d)) : ''}</small><small>${NOH ? '' : wfChip(b, e.id)}</small></span></button>`; }).join('')}</div><div class="row"><button type="button" class="ghost" id="armnone">Aucune</button></div>`);
    ovc.querySelector('#armnone').addEventListener('click', () => { closeOv(); res(null); });
    ovc.querySelectorAll('[data-arm]').forEach(el => el.addEventListener('click', () => { const e = offs[+el.dataset.arm], d = NOH ? { t:'g', it:e._g } : { t:'w', e }, rec = lootStore(b, d, lootAutoOn(b)); save(); toast(`${NOH ? '🧰' : '⚔️'} ${lootNm(d)} ${rec.how === 'equip' ? 'équipé' : 'au coffre'}`); closeOv(); res(d); }));
  });
}
function dunChest0(b, dk, L){
  if (!dk.grand) return dunChestOld(b, dk, L);
  const taken = new Set(), offers = [], cats = shuf(DUNCAT.slice()), eq = b.sk.filter(id => SK[id] && DUNCAT.includes(SK[id].dun) && dunCanRep(b, id));
  for (let i = 0; i < 3; i++) { const o = dunDrawG(b, L, taken, cats.slice(i % 5).concat(cats.slice(0, i % 5))); if (o.id) taken.add(o.id); if (o.t === 'sk') o.dunNew = 1; offers.push(o); }
  const up = eq.filter(id => cardUp(id) && lvOf(b, id) < maxLv(id)); if (up.length && Math.random() < 0.3) offers[1] = { t:'up', id:up[(Math.random()*up.length) | 0], to:0 }, offers[1].to = lvOf(b, offers[1].id) + 1;
  const sqc = eq.filter(id => sqOf(b, id) < 4 && dunQok(b, sqOf(b, id) + 1)); // amélioration de rareté d'une carte de donjon équipée : toujours proposée, +1 seulement
  if (sqc.length) { const id = sqc[(Math.random()*sqc.length) | 0], c0 = sqOf(b, id); if (Math.random() < rarUpP(b, c0 + 1)) offers[2] = { t:'sq', id, q:c0 + 1, from:c0 }; }
  if (hasHands(b) && !wlOn(b) && Math.random() < 0.35) { const ws = weaponsOf(b).filter(k => !SK[k].race && wq(b, k) < 4 && dunQok(b, wq(b, k) + 1)), w = ws.length ? ws[(Math.random()*ws.length) | 0] : null; if (w && Math.random() < rarUpP(b, wq(b, w) + 1)) offers[0] = { t:'wq', id:w, q:wq(b, w) + 1, from:wq(b, w) }; }
  { const el = dbEligible(b); if (el.length && Math.random() < DBP) { /* renfort : le niveau du cogneur borne la rareté (comme partout), +1 seulement */ const id = el[(Math.random()*el.length) | 0], c0 = b.dboost && b.dboost[id] != null ? b.dboost[id] : -1, q = c0 + 1; if (dunQok(b, q) && Math.random() < rarUpP(b, q)) offers[1] = { t:'boost', id, q, from:c0 < 0 ? null : c0 }; } }
  if (L >= DUNULV && b.lvl >= DUNLU[0]) { b.dup = (b.dup || 0) + 1; if (Math.random() < DUNPUL || b.dup >= DUNPITY) { const u = dunDraw(b, DUNCATS.find(d => d.ult), L, taken); if (u && (u.t === 'ult' || u.t === 'sk' || u.t === 'up')) { offers[1] = u; b.dup = 0; } } }
  return dunChestUi(b, dk, L, offers, eq);
}
function dunChestOld(b, dk, L){
  const taken = new Set(), offers = [], cur = !dk.ult && b.dunC && b.dunC[dk.k], rep = dunCanRep(b, cur) ? cur : null;
  for (let i = 0; i < 3; i++) { let o = dunDraw(b, dk, L, taken); for (let k = 0; k < 6 && o.t === 'st' && offers.some(x => x.t === 'st' && x.s === o.s); k++) o = dunDraw(b, dk, L, taken); /* pas deux cartes de statistique identiques */ if (o.id) taken.add(o.id); if (rep && o.t === 'sk') o.rep = rep; offers.push(o); }
  if (rep && cardUp(rep) && lvOf(b, rep) < maxLv(rep) && Math.random() < 0.6) offers[1] = { t:'up', id:rep, to:lvOf(b, rep) + 1 };
  if (rep && !dk.ult && sqOf(b, rep) < 4) { /* 17/12 : rejouer un donjon améliore la carte de donjon équipée : toujours proposé (rareté +1, +2 possible dès le niveau 6 du donjon ; épique dès le niv. 6 du cogneur, légendaire dès le niv. 12) */
    const lv = b.lvl || 1, ok = q => !((q === 4 && lv < 12) || (q === 3 && lv < 6)), c0 = sqOf(b, rep); let q = Math.min(4, c0 + 1); /* 17/12 : seulement la rareté juste au-dessus */ while (q > c0 && !ok(q)) q--;
    if (q > c0) offers[2] = { t:'sq', id:rep, q, from:c0 }; }
  if (dk.k === 'arme' && hasHands(b) && !wlOn(b) && Math.random() < 0.5) { /* farm ciblé (14/12) : le Donjon des armes peut offrir l'amélioration de rareté d'une arme portée (une rareté au-dessus, deux au niveau 6+ du donjon) */
    const ws = weaponsOf(b).filter(k => !SK[k].race && wq(b, k) < 4), w = ws.length ? ws[Math.floor(Math.random()*ws.length)] : null;
    if (w) { let q = Math.min(4, wq(b, w) + 1); while (q > wq(b, w) + 1 && ((q === 4 && (b.lvl || 1) < 12) || (q === 3 && (b.lvl || 1) < 6))) q--; if (!((q === 4 && (b.lvl || 1) < 12) || (q === 3 && (b.lvl || 1) < 6)) && q > wq(b, w)) offers[0] = { t:'wq', id:w, q, from:wq(b, w) }; } }
  if (dk.k === 'arme' && hasHands(b) && !wlOn(b) && offers.every(o => o.t === 'st' || o.t === 'st2')) { /* plus aucun passif d'arme à gagner : plutôt que deux cartes de statistiques, on propose l'amélioration de rareté d'une arme portée */
    const ws = weaponsOf(b).filter(k => !SK[k].race && wq(b, k) < 4 && !((wq(b, k) + 1 === 4 && (b.lvl || 1) < 12) || (wq(b, k) + 1 === 3 && (b.lvl || 1) < 6))), w = ws.length ? ws[Math.floor(Math.random()*ws.length)] : null;
    if (w && Math.random() < rarUpP(b, wq(b, w) + 1)) offers[0] = { t:'wq', id:w, q:wq(b, w) + 1, from:wq(b, w) }; }
  if (dk.ult) { const ul = b.sk.find(k => SK[k] && SK[k].ult); if (ul && lvOf(b, ul) < 3 && Math.random() < DUNUP) offers[1] = { t:'up', id:ul, from:lvOf(b, ul), to:lvOf(b, ul) + 1 }; }
  return dunChestUi(b, dk, L, offers, rep ? [rep] : []);
}
// rappel sous une offre : la carte équipée qu'elle remplace (ou améliore)
function dcWas(b, o){
  const id = o.t === 'sk' && SK[o.id] && o.dunRep ? (b.dunC || {})[SK[o.id].dun] : (o.t === 'sq' || o.t === 'boost') ? o.id : null;
  if (!id || !SK[id]) return '';
  const R = RAR[rarOf(id)], q = o.t === 'sk' ? 'Tu as actuellement' : 'Carte concernée';
  return `<div class="dcwas" style="--rc:${R.c}"><span class="dcw1">↔ ${q}</span><b style="color:${R.c}">${ICO[id] || '✨'} ${esc(SK[id].n)}</b><span class="small dim">${esc(R.n || '')}</span></div>`;
}
function dunChestUi(b, dk, L, offers, eq){
  const rep = eq.length === 1 && !dk.grand ? eq[0] : null;
  b.dcent = (b.dcent || []).concat(offers.filter(o => o.t === 'sk' && o.id).map(o => o.id)).slice(-8);
  return new Promise(res => {
    openOv(`<h2 id="ovt">🎁 Coffre du niveau ${L}</h2><p class="msg">${dk.i} ${esc(dk.n)} terminé : choisis <b>une</b> carte pour <strong>${esc(b.name)}</strong>, ou aucune.${dk.grand ? '<br><span class="small dim">Cartes sans limite : elles s’ajoutent aux tiennes.</span>' : rep ? `<br><span class="small dim">Bonus de donjon : une nouvelle carte remplace ${esc(SK[rep].n)}, ou l’améliore.</span>` : ''}</p><div class="lvx dcx">${dk.grand ? (eq.length ? `<details class="lvdet" open><summary class="small dim">📌 Tes cartes de donjon équipées (${eq.length})</summary>${eq.map(id => curBox(b, id)).join('')}</details>` : '') : curBox(b, rep)}${statStrip0(b)}<details class="lvdet"${innerWidth > 700 ? ' open' : ''}><summary class="small dim">🃏 Mes cartes (${b.sk.filter(id => SK[id] && !SK[id].inn).length})</summary>${cardsBox(b)}</details>${offers.map((o, i) => cardHtml(b, o, i).replace('data-o="', 'data-dc="') + dcWas(b, o)).join('')}</div><div class="row" style="margin-top:10px"><button type="button" id="dcnone">✋ Ne rien prendre${rep ? ` (garder ${esc(SK[rep].n)})` : ''}</button></div>`, { esc:() => {} });
    { const els = [...ovc.querySelectorAll('[data-dc]')]; /* 01/01 : suspense du coffre : les cartes se dévoilent une à une (son et lueur selon la rareté) ; coupé par « effets simples » */
      if (!reduce && els.length) { els.forEach(e => { e.style.animation = 'none'; e.style.opacity = '0'; e.style.transform = 'scale(.85)'; e.style.pointerEvents = 'none'; });
        els.forEach((e, i) => setTimeout(() => { if (!e.isConnected) return; e.style.animation = ''; e.style.transition = 'opacity .3s, transform .3s'; e.style.opacity = ''; e.style.transform = ''; e.style.pointerEvents = ''; let q = 0; try { q = cardInfo(offers[i]).r | 0; } catch (_) {} try { sfx(q >= 3 ? 'rare' : 'pick'); if (q >= 4) uiBurst('#ffb02e', ['🌟', '✨'], 12); } catch (_) {} }, 350 + i*450)); } }
    ovc.querySelector('#dcnone').addEventListener('click', () => { fhAdd(b, { k:'t', t:'Coffre : rien pris', l:b.lvl, o:0, n:dk.n, w:1 }); save(); closeOv(); res(null); });
    ovc.querySelectorAll('[data-dc]').forEach(el => el.addEventListener('click', async () => { const o = offers[+el.dataset.dc]; if (o.t === 'sk' && isPet(o.id) && petsOf(b).length >= petCap(b)) { const out = await petPick(b, 'Plus de place : remplacer lequel ?', `${SK[o.id].n} arrive. Le familier remplacé part au Chenil, avec son niveau et ses évolutions.`, `Envoyer ${SK[o.id].n} au Chenil`, o.id, o.q); if (!out) return; if (out === '#store') { b.kn = (b.kn || []).filter(x => x.id !== o.id); b.kn.push({ id:o.id, lv:o.lv > 1 ? o.lv : 1, pq:o.q != null ? o.q : undefined, pu:0 }); if (b.kn.length > 12) b.kn.shift(); fhAdd(b, { k:'t', t:'Coffre : ' + cardInfo(o).n + ' (au Chenil)', l:b.lvl, o:0, n:dk.n, w:1 }); save(); closeOv(); res(o); return; } petStash(b, out); } apply(b, o); if (o.t === 'sk' && SK[o.id] && DUNCAT.includes(SK[o.id].dun)) { b.dunC = Object.assign({}, b.dunC); b.dunC[SK[o.id].dun] = o.id; } fhAdd(b, { k:'t', t:'Coffre : ' + cardInfo(o).n, l:b.lvl, o:0, n:dk.n, w:1 }); checkAch({ b }); save(); closeOv(); res(o); }));
  });
}
// « Tous les donjons » : enchaîne chaque donjon disponible pour chaque cogneur, au plus haut niveau permis par le niveau maximum choisi et la chance de réussite minimale
let dunChain = null;
const dunAllCfg = () => Object.assign({ max:10, pw:125 }, st.dunAll);
function dunAllPlan(cfg, exact){
  const plan = [], pwOk = (dk, x, L) => { if (!cfg.pw) return true; const k = dpKey(dk, x, L), v = DPW.has(k) ? DPW.get(k) : exact ? dunPowV(dk, x, L) : null; return v == null || v <= powerShown(x)*cfg.pw/100; }; // à l'affichage on n'utilise que les puissances déjà calculées ; au lancement on les calcule
  for (const dk of DUN) st.roster.forEach((x, i) => { if (dunInfo(dk, x).why) return;
    for (let L = Math.min(cfg.max, DUNN(dk), dunMax(dk, x)); L >= 1; L--) if (dunOkL(dk, x, L) && pwOk(dk, x, L)) { plan.push({ dk, i, L }); break; } });
  return plan;
}
const DUNALL_ON = false; /* « Tous les donjons » masqué pour le moment : passer à true pour le réafficher */
function dunAllHtml(){
  if (!unl('donjons') || !DUNALL_ON) return '';
  const c = dunAllCfg(), n = dunAllPlan(c).length, opt = (arr, v, f) => arr.map(a => `<option value="${a}"${a === v ? ' selected' : ''}>${f(a)}</option>`).join('');
  return `<div class="box dunall"><b>⚡ Tous les donjons</b><p class="small dim" style="margin:2px 0 6px">Joue d’un coup les donjons disponibles de tous tes cogneurs, chacun au plus haut niveau qui respecte tes réglages. Tu gardes le choix des cartes de chaque coffre.</p>
    <div class="row"><label class="small">Niveau de donjon max <select id="dalmax">${opt([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], Math.min(10, c.max), v => v === 10 ? '10 (le plus haut)' : v)}</select></label>
    </div>
    <label class="small">Puissance du gardien max <select id="dalpw">${opt([100, 125, 150, 0], c.pw, v => v ? '≤ ' + v + ' % de la tienne' : 'sans limite')}</select></label>
    <button type="button" class="go" id="dalgo"${n ? '' : ' disabled'}>${n ? `Enchaîner ${n} donjon${n > 1 ? 's' : ''}` : 'Aucun donjon ne correspond'}</button></div>`;
}
async function dunAllRun(){
  if (busy || dunChain) return; const cfg = dunAllCfg(), plan = dunAllPlan(cfg, true); if (!plan.length) return;
  dunChain = { res:[] }; dunY = ovEl.scrollTop; closeOv(); backTours = false;
  try {
    for (const q of plan) { const x = st.roster[q.i]; if (!x || x.pending || dunInfo(q.dk, x).why) continue;
      x.dunSel = Object.assign({}, x.dunSel); x.dunSel[q.dk.k] = q.L; selectSlot(q.i); if (busy || me() !== x) break;
      await playDungeon(q.dk).catch(err => { console.error(err); tourOn = false; busy = false; tourView = null; }); }
  } finally { const res = dunChain.res; dunChain = null; refresh(); idle();
    const w = res.filter(r => r.won).length;
    openOv(`<div class="row sp"><span class="res ${w === res.length ? 'win' : 'mid'}" id="ovt">⚡ Tous les donjons</span></div><p class="msg">${res.length ? `<b>${w}</b> réussi${w > 1 ? 's' : ''} sur ${res.length}.` : 'Aucun donjon joué.'}</p><ul class="fsum">${res.map(r => `<li>${r.won ? '✅' : '❌'} ${esc(r.who)} · ${r.dk.i} ${esc(r.dk.n)} niv. ${r.L}${r.card ? ` · 🎁 ${esc(r.card)}` : ''}</li>`).join('')}</ul>${lootStackHtml(res.flatMap(r => r.loot || []), { named:true })}<div class="row tsticky"><button class="go" type="button" id="dalend">Continuer</button></div>`, { esc:() => { closeOv(); openHome('donjons'); } });
    lootBind(ovc); ovc.querySelector('#dalend').addEventListener('click', () => { closeOv(); openHome('donjons'); ovEl.scrollTop = dunY; }); }
}
/* 22/12 : écran d'attente (génération des adversaires) : un voile avec anneau et message, affiché AVANT le calcul bloquant (on laisse le navigateur dessiner) */
async function waitVeil(msg){ let v = document.getElementById('wveil'); if (!v) { v = document.createElement('div'); v.id = 'wveil'; v.setAttribute('role', 'status'); v.innerHTML = '<div class="wvb"><i class="ldsp" aria-hidden="true"></i><b></b></div>'; document.body.appendChild(v); } v.querySelector('b').textContent = msg || 'Chargement…'; v.hidden = false; await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30))); }
function waitVeilOff(){ const v = document.getElementById('wveil'); if (v) v.hidden = true; }
async function playDungeon(dk){ DUNLIVE++; FSBACK = 0; try { return await playDungeon0(dk); } finally { DUNLIVE--; FSBACK = 0; } } /* 19/12 : après un donjon la feuille des adversaires se rouvrait (rappel d'un ancien combat lancé depuis elle) par-dessus le coffre, qui n'apparaissait plus */
async function playDungeon0(dk){
  const b = me(); if (!b || busy || b.pending) return;
  const I = dunInfo(dk, b); if (I.why) return;
  const L = I.L, n = dunRooms(L); if (!st.test) atkUse('d', b); b.inDun = { k:dk.k, L }; stat('dun'); save();
  await waitVeil('Préparation du donjon…'); let foes0; try { foes0 = dunFoes(dk, b, L); } finally { waitVeilOff(); } const foes = foes0, dd = clamp(2*dunReq(dk, L)/Math.max(1, b.lvl), 0.25, 1); // un donjon bien en dessous du niveau du cogneur rapporte moins d'XP et de Renommée (jusqu'à ÷4)
  closeOv(); special = null; tab = 'combat'; tourOn = true; busy = true;
  const mx = maxHp(b), log = []; let hp = mx, uc = 0, k = 0, xp = 0;
  tourView = { endu:{ k:0, hp, mx, best:0, foes, ttl:`${dk.i} ${dk.n} · niveau ${L}` } }; refresh();
  for (; k < n; k++) {
    const f = foes[k]; Object.assign(tourView.endu, { k, hp }); renderSide();
    setStep(dk.n, [{ n:k === n - 1 ? 'Gardien du donjon' : `Salle ${k + 1}/${n}`, s:'cur' }], `${hp}/${mx} PV`);
    skipBtn.disabled = false; speed = baseSpeed; hint.textContent = `${dk.n} : ${b.name} (${hp} PV) contre ${f.name}, niveau ${f.lvl}`; banner(k === n - 1 ? 'Gardien du donjon' : `Salle ${k + 1}`, '#ff9a3c');
    const A = Object.assign({}, b, { own:true, hpNow:hp, ucNow:uc }), evs = await fight(A, f), e = evs.at(-1), win = e.win === 0; useXp(b, evs);
    fhAdd(b, { k:'t', t:dk.n, l:b.lvl, o:f.lvl, n:f.name, w:win ? 1 : 0 }); if (!win) tourLoss = { A:JSON.parse(JSON.stringify(A)), B:JSON.parse(JSON.stringify(f)), evs, who:b.name };
    log.push(`${k === n - 1 ? 'Gardien' : 'Salle ' + (k + 1)} : ${esc(f.name)} (niv. ${f.lvl}) : ${win ? '<b class="win">battu</b>' : '<b class="loss">perdu</b>'}`);
    if (!win) break;
    if (LOOT_DUN) lootFoe(b, f);
    uc = e.uc && e.uc[0] > 0 ? e.uc[0] : 0; hp = Math.max(1, Math.min(mx, Math.round(e.hp[0] + (DUNP.reg + 0.05*(st.roster.includes(b) ? domLv('inf') : 0))*mx))); addRen(b.lvl*0.4*dd, 'donjon'); xp += dunXpRoom(b, f, k === n - 1); /* XP cumulée en décimal (arrondie une fois en fin de donjon) : elle suit le niveau de l'adversaire tué (plus celui du cogneur) ; le gardien compte double */ b.inDun.xp = xp; b.inDun.r = k + 1; save(); /* progression sauvegardée salle par salle : butin et XP déjà gagnés survivent à une page fermée */
    await wait(700);
  }
  delete b.inDun; const won = k >= n; tourOn = false; busy = false; tourView = null; document.body.classList.remove('fighting'); skipBtn.disabled = true; speed = baseSpeed; setStep(null);
  if (won) xp = Math.max(xp, b.lvl >= 20 ? 3 : 2); /* jamais moins qu'une victoire de combat à niveau égal */ xp = Math.round(xp); if (!won) xp = Math.round(xp*0.5);
  if (xp) { giveXp(b, xp); xp = giveXp.last; }
  if (won) { b.dunP = Object.assign({}, b.dunP); b.dunP[dk.k] = Math.max(b.dunP[dk.k] || 0, L); if (L >= 5) stat('dun5'); unlock('donjon'); checkAchX(); }
  // 16/12 : plus de gel des jetons après une défaite (Abîme des ultimes compris) : seule la clé est perdue
  histAdd(b, { t:dk.n + ' niv. ' + L, i:dk.i, w:won, n:k });
  save(); await wait(400);
  { const rooms = foes.map((f, q) => ({ n:f.name, lvl:f.lvl, boss:q === n - 1, st:q < k ? 'win' : q === k && !won ? 'loss' : 'todo' })), chips = [];
    if (won) { if (xp) chips.push(`✨ +${xp} XP`); { const gp = DPW.get(dpKey(dk, b, L)); if (gp != null) chips.push(`⚡ Gardien ${gp}`); } /* 17/12 : plus de calcul bloquant en fin de donjon (il se figeait après un gain de niveau) : la pastille n'apparaît que si le ⚡ est déjà connu */ chips.push(L < DUNN(dk) ? `🔓 Niveau ${L + 1}${dunReq(dk, L + 1) > b.lvl ? ` · dès le niv. ${dunReq(dk, L + 1)}` : ''}` : '👑 Niveau maximal'); }
    else { chips.push('🔑 Clé perdue'); if (xp) chips.push(`✨ +${xp} XP`); }
    let got = null;
    if (won) { b.dunRe = Object.assign({}, b.dunRe); b.dunRe[dk.k] = L; save(); const o = await dunChest(b, dk, L); b.dunRe = Object.assign({}, b.dunRe); delete b.dunRe[dk.k]; save(); got = o ? cardInfo(o).n : null; chips.push(o ? `🎁 ${esc(cardInfo(o).n)}` : '🎁 Aucune carte prise'); }
    if (dunChain) { const lt = TOURLOOT; TOURLOOT = []; dunChain.res.push({ who:b.name, dk, L, won, card:got, loot:lt }); hint.textContent = `${dk.i} ${dk.n} : ${b.name} ${won ? 'réussit' : 'échoue'} (niv. ${L})`; idle(); refresh(); return; }
    tourEnd(b, `${dk.i} ${dk.n} · niveau ${L}`, '', { champ:won, tone:won ? 'win' : 'loss', title:won ? 'Donjon réussi !' : 'Donjon perdu', log:[], dun:{ rooms, chips, who:b.name } }, false); }
}
// sanction d'une défaite : plus aucun jeton récupéré pendant 6 h (la minuterie en cours est gelée)
// XP d'un donjon : par salle gagnée, xpBase(niveau de l'adversaire) × DUNXC (gardien ×2) ; plancher de 1 par salle sous le niveau 15
const DUNXC = 0.02, dunXpRoom = (b, f, boss) => Math.max((b.lvl || 1) < 15 ? 1 : 0, xpBase(f.lvl)*DUNXC*(boss ? 2 : 1));
const DUNPEN = 6*3600e3;
function dunPenalty(b){ return; // 16/12 : sanction retirée (décision du responsable)
  const now = Date.now(), ms = regenH(b)*3600e3, actif = b.noRg > now;
  if (!actif) b.ftp = b.ft ? Math.min(ms, Math.max(0, now - b.ft)) : 0; // progression de la minuterie, gardée pendant le gel
  b.noRg = Math.max(actif ? b.noRg : 0, now + DUNPEN);
  if (b.fights < maxF(b)) b.ft = b.noRg - b.ftp;
}
/* 17/12 : ligne d'icônes de cogneurs (humains, puis autres races) ; attr = data-attribut du clic ; off(x) = grisé ; bub = contenu de la petite bulle du coin */
function cogPick(attr, sel, off, bub, tip){
  const pk = (x, i) => { const nk = off(x); return `<button type="button" class="dpk${i === sel ? ' on' : ''}${nk ? ' nk' : ''}" data-${attr}="${i}" aria-pressed="${i === sel}" title="${esc(x.name)}${nk ? ' : ' + tip : ''}"><canvas data-s="${i}" width="64" height="64" aria-hidden="true"></canvas><b>${esc(x.name)}</b><i class="dkb" aria-hidden="true">${bub}</i></button>`; };
  const hI = [], oI = []; st.roster.forEach((x, i) => (raceOf(x) === 'humain' ? hI : oI).push(i));
  return st.roster.length > 1 ? `<div class="dpick"><div class="dpr">${hI.map(i => pk(st.roster[i], i)).join('')}</div>${oI.length ? `<div class="dpr">${oI.map(i => pk(st.roster[i], i)).join('')}</div>` : ''}</div>` : '';
}
const TOURSEL = { i:-1 };
function dunHtml(){
  const now = Date.now(), pen = st.roster.filter(x => x.noRg > now); let hid = 0;
  return `<div class="dunintro" id="dinfop" hidden><span aria-hidden="true">🔑</span><p class="small" style="margin:0">1 clé = 1 donjon ; 3 clés au plus par cogneur, 1 revient en 24 h. Niveau au choix.<br><b>Défaite : clé perdue.</b></p></div>${dunAllHtml()}${pen.length ? `<p class="small" style="color:var(--gold)">⏳ ${pen.map(x => `${esc(x.name)} : jetons gelés encore ${dur(x.noRg - now)}`).join(' · ')}</p>` : ''}` + DUN.map(dk => {
    const free = st.roster.filter(x => !dunUsed(x, dk)).length;
    const rows = dunNums(dk).map(L => { const tbl = DUNT[L - 1], r = tbl.map((v, i) => v ? `<span style="color:${RAR[i].c}">${RAR[i].n.replace('Peu commun', 'Peu c.')}</span> ${v} %` : '').filter(Boolean).join(' · '); return `<li><b>Niv. ${L}</b> <span class="dim">(cogneur niv. ${dunReq(dk, L)}+ · ${dunRooms(L)} salles)</span><br>${r}</li>`; }).join('');
    /* 17/12 : UNE ligne d'icônes de cogneurs (humains, puis autres races) ; toucher un cogneur affiche SES salles seulement ; sans clé = grisé */
    let sel = DUNSELF.i; if (!st.roster[sel]) sel = st.roster.findIndex(x => !dunUsed(x, dk)); if (sel < 0) sel = Math.min(cur, st.roster.length - 1); if (sel < 0) sel = 0;
    const picker = cogPick('dpk', sel, x => dunUsed(x, dk), '🔑', 'plus de clé');
    const chips = st.roster.map((x, i) => { const I = dunInfo(dk, x); if (i !== sel || dunUsed(x, dk) || (dk.ult && !st.test && x.lvl < dunReq(dk, I.L))) return ''; const mx = dunMax(dk, x), nums = dunNums(dk).filter(L => dunOkL(dk, x, L) || L === I.L), nxt = dunNums(dk).find(L => !nums.includes(L)), pills = `<div class="dlv" role="group" aria-label="Niveau du donjon">${nums.map(L => { const ok = dunOkL(dk, x, L), why = ok ? '' : [L > mx ? `gagne d’abord le niveau ${L - 1} de ce donjon avec ${x.name}` : '', !st.test && x.lvl < dunReq(dk, L) ? `${x.name} doit être niveau ${dunReq(dk, L)} (il est niveau ${x.lvl})` : ''].filter(Boolean).join(' et '); return `<button type="button" class="dl${L === I.L ? ' on' : ''}${ok ? '' : ' lk'}" ${ok && !I.why ? `data-dun="${dk.k}:${i}:${L}"` : `data-dsel="${dk.k}:${i}:${L}"`}${ok ? '' : ` data-why="${esc(`🔒 Niveau ${L} : ${why}`)}" aria-disabled="true"`} title="${ok ? `Niveau ${L} : cogneur niv. ${dunReq(dk, L)} requis` : esc(`Niveau ${L} : ${why}`)}">${L}<i class="dq">${dunReq(dk, L)}+</i></button>`; }).join('')}</div>${nxt ? `<small class="dim dlnx">🔒 Niveau ${nxt} : ${x.lvl < dunReq(dk, nxt) ? `cogneur niv. ${dunReq(dk, nxt)}` : `gagne d’abord le niveau ${nxt - 1}`}</small>` : ''}`; return `<div class="dunf"><small class="dim dlhd">${I.why ? esc(I.why) : `${esc(x.name)} · touche un niveau pour entrer`}</small>${pills}</div>`; }).join('');
    const rec = st.roster.map((x, i) => x.dunRe && x.dunRe[dk.k] && !x.pending ? `<button type="button" class="tch" data-dre="${dk.k}:${i}"><b>🎁 ${esc(x.name)}</b><small>Choisir · niv. ${x.dunRe[dk.k]}</small></button>` : '').join('');
    const nIn = st.roster.filter(x => !dunInfo(dk, x).why).length, nRe = st.roster.filter(x => x.dunRe && x.dunRe[dk.k] && !x.pending).length, nAv = nIn + nRe;
    return `<details class="box dunbox${free || nAv ? '' : ' done'}" data-dk="${dk.k}" style="--ac:${dk.ac}"${DUNOPEN.has(dk.k) ? ' open' : ''}><summary><span class="dic" aria-hidden="true">${dk.i}</span><span class="dtx"><b>${esc(dk.n)}</b><small>${dk.sh} · 🔑 ${st.test ? '' : st.roster.reduce((n, x) => n + atkN('d', x), 0) + ' clé' + (st.roster.reduce((n, x) => n + atkN('d', x), 0) > 1 ? 's' : '') + ' · '}${nIn}/${st.roster.length} cogneur${st.roster.length > 1 ? 's' : ''}</small></span>${nAv ? `<span class="dnb" title="${nIn} cogneur${nIn > 1 ? 's' : ''} peu${nIn > 1 ? 'vent' : 't'} entrer, ${nRe} récompense${nRe > 1 ? 's' : ''} à choisir">${nAv}</span>` : ''}<span class="chev" aria-hidden="true">›</span></summary><p class="small">${esc(dk.d)}</p>
      ${rec ? `<p class="small" style="color:var(--gold)">🎁 Nouvelle récompense à choisir (sans clé).</p><div class="tchs">${rec}</div>` : ''}<details class="fdet"><summary>Raretés par niveau</summary><ul class="small rul2">${rows}</ul></details>${picker}<div class="atkr">${atkPill('d', st.roster[sel])}</div>${chips.trim() ? `<div class="tchs">${chips}</div>` : `<p class="small dim">🔑 Plus aucune clé : le prochain jeton revient dans ${dur(atkNext('d', null))}.</p>`}</details>`;
  }).join('') + (hid ? `<p class="small dim" id="dunhidn">${hid} donjon${hid > 1 ? 's' : ''} masqué${hid > 1 ? 's' : ''} : aucun cogneur disponible.</p>` : '');
}
// ---------- La Tour : 100 étages, l'adversaire de l'étage F est de niveau F (17/12, refonte décidée avec le responsable) ----------
// Mêmes réincarnations que ton cogneur (comme les rivaux de l'arène), PAS de calibrage : l'étage atteint mesure la force du build.
// Un boss garde chaque dixième étage = un PALIER : tu repars du dernier palier franchi (jamais en dessous). 1 ascension par cogneur et par jour,
// soin complet entre les étages. XP et Renommée seulement la 1re fois qu'un étage est franchi ; une pièce d'équipement à chaque palier (1re fois).
const TOWMIN = 50 /* boss du monde */, TOWLV = 5 /* niveau d'accès à la Tour */, TWMAX = 100, TWBOSS = ['Le Gardien', 'La Sentinelle', 'Le Bourreau', 'Le Colosse', 'L’Archimage', 'Le Seigneur des Cendres', 'La Reine Pâle', 'Le Titan', 'Le Dévoreur', 'L’Éternel'];
const TWQ = [0, 0, 0, 1, 1, 1, 2, 2, 2, 2]; // rareté MINIMALE de la pièce du palier 10, 20… 100 ; au-dessus, la courbe d'un niveau virtuel (niveau du cogneur + 4 par palier au-delà du 1er : prizeQ)
const twDone = x => x.twDay === weekKey() && (x.twN || 1) >= 1 + parRk('tw'), twBoss = F => F % 10 === 0;
const tzInit = x => { if (!x) return null; if (!x.tw || !x.tw.v) x.tw = { v:1, best:0, lb:0, cp:0, lp:0, runs:(x.tw && x.tw.runs) || 0, boss:(x.tw && x.tw.boss) || 0 }; return x.tw; }; // v1 (Tour infinie) : records remis à zéro, titres gardés
const twBest = x => (x.tw && x.tw.v && x.tw.best) || 0, tzStart = x => (tzInit(x).cp || 0) + 1;
const twRen = F => 2*F + (twBoss(F) ? 10*F : 0); // 1re fois seulement : ≈ 15 600 au total pour les 100 étages d’un cogneur
function towerFoe(b, F){
  const orig = Math.random, boss = twBoss(F); let m;
  try { Math.random = seeded(hash('tour' + b.name + ':' + F + ':' + (b.rc || 0)));
    m = makeRival(F, undefined, b.rc || 0);
    if (boss) { const k = TWBOSS[(F/10 - 1) % TWBOSS.length]; for (const q of ['bouclier', 'sang', 'rage', 'phenix'].slice(0, Math.min(4, 1 + Math.floor(F/30)))) if (!m.sk.includes(q)) m.sk.push(q); m.name = k; m.look = Object.assign(lookFor(k, 'm'), { hair:'#d8c8ff' }); }
    m.tw = F;
  } finally { Math.random = orig; }
  return m;
}
function twAsk(b, F, ren, xp, foe, gift){
  return new Promise(res => {
    openOv(`<div class="row sp"><span class="res win" id="ovt">Étage ${F} franchi !</span><span class="dim small">🗼 La Tour</span></div>
      <p class="msg"><strong>${esc(b.name)}</strong> a battu ${esc(foe.name)}${twBoss(F) ? ' <b>(boss)</b>' : ''}. ${ren || xp ? `<b>${ren ? '+' + ren + ' Renommée' : ''}${ren && xp ? ' · ' : ''}${xp ? '+' + xp + ' XP' : ''}</b>` : '<span class="dim">Étage déjà franchi : rien à gagner.</span>'}${gift ? `<br>🎁 <b>Palier ${F} :</b> une pièce ${esc(RAR[gift.q] ? RAR[gift.q].n.toLowerCase() : '')} au coffre.` : ''}${twBoss(F) ? `<br>🚩 Palier franchi : tu repartiras de l’étage ${F + 1}.` : ''}<br>Prochain étage : le ${F + 1}ᵉ${twBoss(F + 1) ? ' <b>(boss)</b>' : ''}.</p>
      <div class="row tsticky"><button class="go" type="button" id="twgo">⬆️ Monter à l’étage ${F + 1}</button><button type="button" id="twstop">🚪 S’arrêter ici</button></div>`, { esc:() => { closeOv(); res(false); } });
    ovc.querySelector('#twgo').addEventListener('click', () => { closeOv(); res(true); });
    ovc.querySelector('#twstop').addEventListener('click', () => { closeOv(); res(false); });
  });
}
/* 17/12 (retour joueur : niv. 17 arrivé à l'étage 30+) : un rival « brut » de niveau F est bien plus faible qu'un cogneur optimisé de niveau F ; chaque étage est donc recalé sur le cogneur (jamais plus faible que le rival brut) : chance visée 1,02 − 0,04·(F − niveau + 6) (plafond 0,95, plancher 0,08), boss ×0,85 ; étages ≤ niveau − 6 : brut. Résultat : on s’arrête vers niveau + 2 à + 5 selon le build. */
const twTarget = (b, F) => Math.max(0.08, Math.min(0.95, 1.02 - 0.04*(F - (b.lvl || 1) + 6))*(twBoss(F) ? 0.85 : 1));
async function twCal(b, foe, F){
  if (F <= (b.lvl || 1) - 6) return foe;
  const g = calibrateG(b, foe, twTarget(b, F)); let s;
  for (;;) { const t0 = performance.now(); do { s = g.next(); } while (!s.done && performance.now() - t0 < 10); if (s.done) break; await new Promise(r => setTimeout(r, 0)); }
  const c = s.value; if (!c || c.hp < foe.hp) return foe; /* jamais plus faible que le rival brut */
  c.name = foe.name; c.look = foe.look; c.tw = F; return c;
}
async function playTower(b){
  if (!b || busy || b.pending || b.lvl < TOWLV || twDone(b)) return;
  const T = tzInit(b), F0 = T.cp || 0;
  if (F0 >= TWMAX) { toast('🗼 Tu as déjà gravi la Tour en entier.'); return; }
  if (!lootCanTake(b)) { toast('🗼 Coffre plein : fais de la place avant de monter (un palier donne une pièce).'); return; }
  b.twN = (b.twDay === weekKey() ? (b.twN || 1) : 0) + 1; b.twDay = weekKey(); T.runs++; stat('tower'); save();
  closeOv(); special = null; tab = 'combat'; busy = true; refresh(); busy = false;
  let F = F0, xp = 0, ren = 0; const log = []; let lost = null, gifts = 0;
  for (;;) {
    F++; let foe = towerFoe(b, F); hint.textContent = `🗼 Étage ${F} : préparation…`; await waitVeil(`Étage ${F} : préparation…`); try { foe = await twCal(b, foe, F); } finally { waitVeilOff(); }
    skipBtn.disabled = false; speed = baseSpeed; hint.textContent = `🗼 Étage ${F} : ${b.name} contre ${foe.name}`; banner(twBoss(F) ? `Étage ${F} · ${foe.name}` : `Étage ${F}`, twBoss(F) ? '#ff5c7a' : '#8fd0ff');
    const quick = F <= b.lvl - 6 && !twBoss(F), /* étage très en dessous de ton niveau : résolu sans animation, sans question */ evs = quick ? simulate(ruled(b, null), foe) : await fight(ruled(b, null), foe), win = evs.at(-1).win === 0; useXp(b, evs);
    skipBtn.disabled = true; speed = baseSpeed;
    if (!win) { lost = foe; F--; break; }
    const newX = F > T.lb, newR = F > T.best, r = newR ? twRen(F) : 0, gx = 0; /* 18/12 : la Tour ne donne plus d'XP (Renommée, titres et pièces de palier seulement) */
    ren += r; xp += gx; if (r) addRen(r, 'la Tour'); T.lb = Math.max(T.lb, F); T.best = Math.max(T.best, F);
    log.push(`Étage ${F} : ${esc(foe.name)}${twBoss(F) ? ' (boss)' : ''} battu${newX ? '' : ' (déjà franchi)'}`);
    let gift = null;
    if (twBoss(F)) {
      T.cp = Math.max(T.cp, F);
      if (F > T.lp) { T.lp = F; try { const k = Math.min(9, F/10 - 1), q = prizeQ(b, 4*k, TWQ[k]), it = gearMake(b, Math.max(1, Math.min(F, (b.lvl || 1) + 2)), q); TOURLOOT.push(lootStore(b, { t:'g', it }, lootAutoOn(b))); gift = { q }; gifts++; log.push(`🎁 Palier ${F} : une pièce ${RAR[q].n.toLowerCase()}`); } catch (e) { console.warn('pièce de palier', e); } }
      if (T.boss < F/10) { T.boss = F/10; log.push(`Première victoire sur ${esc(foe.name)} : titre gravé`); toast(`🏅 ${b.name} : ${tbTitle(F/10)}`); }
    }
    save(); if (!quick) await wait(300);
    if (F >= TWMAX) { log.push('🏆 Sommet de la Tour atteint !'); break; }
    if (!quick && (newX || twBoss(F))) { /* 17/12 : on enchaîne jusqu'à la chute, sans question ; un petit bandeau rappelle le gain */ try { toast(`🗼 Étage ${F} franchi${r || gx ? ' · ' + (r ? '+' + r + ' Renommée' : '') + (r && gx ? ' · ' : '') + (gx ? '+' + gx + ' XP' : '') : ''}${gift ? ' · 🎁 pièce de palier' : ''}`); } catch (_) {} }
  }
  if (xp) { giveXp(b, xp); xp = giveXp.last; }
  if (lost) log.push(`Étage ${F + 1} : battu par ${esc(lost.name)}`);
  histAdd(b, { t:'La Tour', i:'🗼', n:F, w:false });
  await wait(300);
  const up = F > F0, nxt = (T.cp || 0) + 1;
  tourEnd(b, 'La Tour', up ? `<strong>${esc(b.name)}</strong> atteint l’<b>étage ${F}</b>${lost ? `, arrêté${b.look.fem ? 'e' : ''} par ${esc(lost.name)}` : ''}. Record : étage ${T.best}. <b>${ren ? '+' + ren + ' Renommée' : 'Rien de nouveau'}${xp ? `, +${xp} XP` : ''}</b>. Dans une semaine, départ à l’étage ${Math.min(nxt, TWMAX)}.` : `${esc(b.name)} chute dès l’étage ${F + 1}. Dans une semaine, départ à l’étage ${Math.min(nxt, TWMAX)}.`, { champ:up, title:up ? (lost ? `Étage ${F} atteint` : `Étage ${F}`) : 'Défaite', tone:up && !lost ? 'win' : 'loss', log });
}
// ---------- Boss du monde : un seul boss par semaine pour toute l'écurie, plus dur que ceux de la Tour ----------
const wbIdx = () => Math.abs(hash('wb' + weekKey())) % TWBOSS.length, wbDone = () => st.wbWk === weekKey();
function worldFoe(b){
  const orig = Math.random; let m;
  try { Math.random = seeded(hash('wb' + weekKey() + ':' + b.lvl)); const k = TWBOSS[wbIdx()];
    m = makeRival(b.lvl + 4); const rc = clamp((b.rc || 0) + 3, 3, 12), more = rc - (m.rc || 0);
    if (more > 0) { const T = more*rBonus(Math.max(55, b.lvl)), no = (RACES[raceOf(m)] || {}).no || []; for (const q of ['str', 'agi', 'spd', 'mag']) if (m[q] != null && !no.includes(q)) m[q] += T; m.hp += T*3; }
    for (const q of ['phenix', 'bouclier', 'sang', 'rage', 'givre']) if (!m.sk.includes(q)) m.sk.push(q);
    const nm = 'Boss du monde : ' + k; m.look = Object.assign(lookFor(k, 'm'), { hair:'#ff9a5c' });
    m = calibrate(b, m, 0.25); m.name = nm; m.rc = rc;
  } finally { Math.random = orig; }
  return m;
}
async function playWorld(b){
  if (!b || busy || b.pending || b.lvl < TOWMIN || wbDone()) return;
  const boss = worldFoe(b); st.wbWk = weekKey(); st.wbPend = b.name; stat('wboss'); save();
  closeOv(); special = null; tab = 'combat'; busy = true; refresh(); busy = false;
  skipBtn.disabled = false; speed = baseSpeed; hint.textContent = `🌍 ${b.name} contre ${boss.name}`; banner(boss.name, '#ff9a5c');
  const evs = await fight(ruled(b, null), boss), win = evs.at(-1).win === 0; useXp(b, evs);
  skipBtn.disabled = true; speed = baseSpeed;
  st.wbPend = null; const ren = addRen(b.lvl*(win ? 30 : 3), 'boss du monde'); let xp = 0, pt = 0;
  if (win) { xp = lvXp(b, 2); giveXp(b, xp); xp = giveXp.last; lootFoe(b, boss); b.wb = (b.wb || 0) + 1; st.stats.wbossW = (st.stats.wbossW || 0) + 1; st.par = Object.assign({ pts:0, buy:{}, n:0 }, st.par); st.par.pts++; pt = 1; unlock('boss'); }
  histAdd(b, { t:'Boss du monde', i:'🌍', boss:1, w:win });
  st.wbRes = win ? `${b.name} a terrassé ${boss.name} 🌍` : `${boss.name} a eu raison ${de(b.name)}${b.name}`; save();
  await wait(400);
  tourEnd(b, 'Boss du monde', win ? `<strong>${esc(b.name)}</strong> terrasse <b>${esc(boss.name)}</b> ! <b>+${ren} Renommée, +${xp} XP, +${pt} point de Paragon</b>.` : `${esc(boss.name)} résiste. <b>+${ren} Renommée</b> pour le courage. Un nouveau boss arrive la semaine prochaine.`, { champ:win, log:[`${esc(b.name)} contre ${esc(boss.name)} (niv. ${boss.lvl}) : ${win ? '<b class="win">gagné</b>' : '<b class="loss">perdu</b>'}`] });
}
let TOWER_HIDE = true; /* 22/12 : La Tour MASQUÉE (décision du responsable : peu de gains, pression hebdomadaire) ; remettre false pour la rouvrir */
function towerHtml(){
  if (TOWER_HIDE) return '';
  st.roster.forEach(tzInit);
  const nTw = st.roster.filter(x => x.lvl >= TOWLV && !twDone(x) && !x.pending && (x.tw.cp || 0) < TWMAX).length, hi = st.roster.some(x => x.lvl >= TOWLV), wbHi = st.roster.some(x => x.lvl >= TOWMIN), best = Math.max(0, ...st.roster.map(twBest));
  const rows = st.roster.map((x, i) => x.lvl < TOWLV ? '' : `<button type="button" class="tch" data-tw="${i}"${twDone(x) || x.pending || (x.tw.cp || 0) >= TWMAX ? ' disabled' : ''}><b>${esc(x.name)}</b><small>niv. ${x.lvl} · record ${twBest(x) ? 'étage ' + twBest(x) : '–'} · départ ${(x.tw.cp || 0) >= TWMAX ? 'terminée' : 'étage ' + tzStart(x)}${twDone(x) ? ' · déjà monté aujourd’hui' : x.pending ? ' · choisis ta carte' : ''}</small></button>`).join('');
  return `<details class="box dunbox${hi ? '' : ' lkt'}" data-dk="tour" style="--ac:#8fd0ff"${DUNOPEN.has('tour') ? ' open' : ''}><summary><span class="dic" aria-hidden="true">🗼</span><span class="dtx"><b>La Tour</b><small>${hi ? `100 étages · ${best ? 'record ' + best + ' · ' : ''}🗼 ${nTw}/${st.roster.length} cogneur${st.roster.length > 1 ? 's' : ''}` : 'Réservée aux cogneurs de niveau ' + TOWLV}</small></span>${hi ? (nTw ? `<span class="dnb" title="${nTw} cogneur${nTw > 1 ? 's' : ''} peu${nTw > 1 ? 'vent' : 't'} monter aujourd’hui">${nTw}</span>` : '') + '<span class="chev" aria-hidden="true">›</span>' : '<span class="dlk" role="img" aria-label="Verrouillée">🔒</span>'}</summary>
    ${hi ? fh('tour', '🗼', '<b>La Tour</b> : les étages s’enchaînent jusqu’à la chute. 👑 Boss tous les 10 = <b>palier</b> : tombé au 14, tu repars du 11. 🎁 Une pièce par palier.') : ''}${st.tips.f_tour ? '<p class="small dim" style="margin:6px 0">🗼 Étage = niveau de l’adversaire · 👑 boss tous les 10 étages = palier</p>' : ''}${hi ? `<div class="tchs">${rows}</div>` : ''}${wbHi ? `
    <p class="small dim" style="margin:10px 0 4px">🌍 <b>Boss du monde</b> de la semaine : <b>${esc(TWBOSS[wbIdx()])}</b>. 1 combat par semaine, très dur. Victoire : Renommée, XP, 1 point de Paragon.</p>
    <div class="tchs">${st.roster.map((x, i) => x.lvl < TOWMIN ? '' : `<button type="button" class="tch" data-wb="${i}"${wbDone() || x.pending ? ' disabled' : ''}><b>${esc(x.name)}</b><small>niv. ${x.lvl}${x.wb ? ' · ' + x.wb + ' boss terrassé' + (x.wb > 1 ? 's' : '') : ''}${wbDone() ? ' · déjà tenté' : ''}</small></button>`).join('')}</div>` : ''}</details>`;
}
// ---------- Championnat du mois : 64 cogneurs, le dernier jour du mois ----------
async function playChamp(){
  const E = MEV[1], b = me(), mo = monthKey();
  if (!b || busy || b.pending || !unl('champ') || !champDay() || evDone(MEV[1]) || !okL(b, 'champ')) return;
  const L = b.lvl; b.chMo = mo; st.chMo = mo; stat('champs'); save();
  const lab = HMOIS[new Date().getMonth()] + ' ' + new Date().getFullYear();
  let xp = 0;
  const res = await runBracket({ b, field:tourField(b, 64, 'champ' + mo, undefined, 0.78), rule:null, key:'ch' + mo + ':' + L, title:'Championnat du mois', settle:res => {
    addRen(4*L*res.reached, 'championnat du mois');
    histAdd(b, { t:'Championnat du mois', i:'👑', w:res.champ, r:res.champ ? null : res.RL[res.reached].toLowerCase() });
    if (res.champ) { b.troC = [...(b.troC || []), lab]; stat('tourW'); unlock('champm'); xp = lvXp(b, 1.2); giveXp(b, xp); xp = giveXp.last; }
    lootBeat(b, res, 4);
    st.champBest = { mo, name:b.name, reached:res.reached, R:res.R }; st.champRes = res.champ ? `${b.name} est ${gx(b, 'champion', 'championne')} du mois 👑` : `${b.name} a représenté l’écurie : ${res.RL[res.reached].toLowerCase()}`; save(); } });
  await wait(400);
  tourEnd(b, 'Championnat du mois', res.champ ? `<strong>${esc(b.name)}</strong> est ${gx(b, 'champion', 'championne')} de ${lab} ! Le titre est gravé dans sa fiche, et <b>+${xp} XP</b>.` : `<strong>${esc(b.name)}</strong> s’arrête en ${res.RL[res.reached].toLowerCase()}. Un seul cogneur par écurie et par mois : rendez-vous le mois prochain.`, res);
}
// ---------- Défi du vieux maître : un adversaire hors norme, calibré pour qu'on le batte une fois sur trois ----------
function makeBoss(b){
  const orig = Math.random; let m;
  try { Math.random = seeded(hash('maitre' + weekKey() + ':' + b.lvl));
    m = makeRival(b.lvl + 2);
    for (const k of ['phenix','bouclier','givre','sang']) if (!m.sk.includes(k)) m.sk.push(k);
    m.name = 'Le vieux maître'; m.look = Object.assign(lookFor('Vieux maître', 'm'), { hair:'#e8e0d0', beard:true });
    m = calibrate(b, m, 0.33); m.name = 'Le vieux maître';
  } finally { Math.random = orig; }
  return m;
}
async function playBoss(){
  const b = me(); if (!b || busy || b.pending || !unl('boss') || st.bossMo === monthKey() || !bossDay() || !okL(b, 'boss')) return;
  const L = b.lvl, boss = makeBoss(b); st.bossMo = monthKey(); stat('boss'); save();
  closeOv(); special = null; tab = 'combat'; busy = true; refresh(); busy = false;
  skipBtn.disabled = false; speed = baseSpeed; hint.textContent = `Défi du vieux maître : ${b.name} contre le maître (niv. ${boss.lvl})`; banner('Le vieux maître', '#c77dff');
  const evs = await fight(ruled(b, null), boss), win = evs.at(-1).win === 0; useXp(b, evs);
  skipBtn.disabled = true; speed = baseSpeed;
  addRen(L*(win ? 10 : 2), 'défi du vieux maître');
  let bxp = lvXp(b, 1); if (win) { giveXp(b, bxp); bxp = giveXp.last; unlock('boss'); lootFoe(b, boss); }
  histAdd(b, { t:'Défi du vieux maître', i:'🧙', boss:1, w:win });
  st.bossRes = win ? `${b.name} a battu le vieux maître 🧙` : `${b.name} s’est incliné${b.look.fem ? 'e' : ''} face au vieux maître`;
  await wait(400);
  tourEnd(b, 'Défi du vieux maître', win ? `<strong>${esc(b.name)}</strong> a battu le vieux maître ! « Tu n’as plus rien à apprendre de moi… ce mois-ci. » <b>+${bxp} XP</b>.` : `Le vieux maître range son bâton : « Reviens le mois prochain. »`, { champ:win, log:[`${esc(b.name)} contre le vieux maître (niv. ${boss.lvl}) : ${win ? '<b class="win">gagné</b>' : '<b class="loss">perdu</b>'}`] });
}
async function exhibition(foe){
  const b = me(); if (!b || busy || b.pending) return;
  closeOv(); special = null; tab = 'combat'; busy = true; refresh(); busy = false;
  skipBtn.disabled = false; hint.textContent = `Exhibition : ${b.name} contre ${foe.name}`; speed = baseSpeed; stat('exhibitions');
  const evs = await fight(b, foe), win = evs.at(-1).win === 0; useXp(b, evs);
  skipBtn.disabled = true; speed = baseSpeed; idle(); refresh();
  await wait(400);
  openOv(`<div class="row sp"><span class="res ${win ? 'win' : 'loss'}" id="ovt">${win ? 'Victoire !' : 'Défaite'}</span><span class="dim small">Exhibition</span></div>
    <p class="msg">${win ? `${esc(foe.name)} mord la poussière.` : `${esc(foe.name)} a eu le dessus.`} Aucun enjeu : ni XP, ni combat dépensé, ni défaite comptée.</p>${sumHtml(fightSummary(evs, b, foe))}
    <div class="row"><button class="go" type="button" id="tnext">Continuer</button></div>`, { esc:closeOv });
  ovc.querySelector('#tnext').addEventListener('click', closeOv);
}

// ---------- actions ----------
function idle(){ const b = me(); if (!b) return; setFighters(b); hint.textContent = b.fights ? 'Choisis un adversaire' : ''; renderHeroPills(); }
// ---------- accueil : tous les cogneurs ----------
// ---------- accueil : tuiles d'accès (cogneurs, tournois, progression, panthéon, règles) ----------
let homeView = 'hub', ecuScroll = 0, keepScroll = false;
function evPlayable(E){
  const ok = st.roster.filter(x => !x.pending && okL(x, E.id));
  if (E.id === 'aucun' || !unl(E.u) || (MEV.includes(E) ? !E.on() : evToday() !== E)) return false;
  if (E.id === 'equipe') return !evDone(E) && ok.length >= relayN();
  if (E.id === 'melee') return !evDone(E) && ok.length >= 5;
  if (E.id === 'boss') return !evDone(E) && ok.length > 0;
  return ok.some(x => !evDone(E, x));
}
/* 22/12 : le tournoi « du jour » est HEBDOMADAIRE : un jour de la semaine par race (0 = lundi) ; tjDone = « rien à jouer maintenant » (déjà joué cette semaine OU ce n'est pas le jour de la race) */
const TJRD = { humain:0, robot:1, squelette:2, orc:3, golem:4, elem:5 };
const tjRaceDay = x => { const d = TJRD[raceOf(x)]; return d == null ? 0 : d; };
const tjWkOf = d => { const [y, m, j] = String(d).split('-').map(Number), t = new Date(y, m - 1, j, 12); t.setDate(t.getDate() - (t.getDay() + 6) % 7); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`; };
const tjPlayed = x => x.tjWk === weekKey() || (!x.tjWk && !!x.tjDay && tjWkOf(x.tjDay) === weekKey()); /* anciennes sauvegardes : tjDay de la semaine en cours = déjà joué */
const tjDone = x => tjPlayed(x) || dow() !== tjRaceDay(x);
const tjTxt = x => { if (!tjPlayed(x)) return `jour de la race : ${DAYN[tjRaceDay(x)]}`; const r = x.tjRes; return r == null ? 'déjà joué' : r === 3 ? 'vainqueur 🏆' : ['quart de finale','demi-finale','finale'][r]; };
const evCount = (E, ok) => { if (!unl(E.u)) return 0; const L = ok.filter(x => !evDone(E, x) && okL(x, E.id)); return E.id === 'cat' ? new Set(L.map(x => catOf(x).k)).size : L.length; };
// compteur unique : « à la chaîne » = ce que « Tout enchaîner » et la Routine jouent ; « à la main » = le reste (catégories, équipes, événements)
function tourSplit(){ const n = tourQueueAll().length; return { n, man:Math.max(0, toursFree() - n) }; }
const toursBadge = () => { const t = tourSplit(); return t.n || t.man; };
function toursFree(){ const E = evToday(), ok = st.roster.filter(x => !x.pending); return ok.filter(x => !tjDone(x) && okL(x, 'jour')).length + (E.size || E.solo ? evCount(E, ok) : evPlayable(E) ? 1 : 0)
  + (evPlayable(MEV[0]) ? 1 : 0) + (evPlayable(MEV[1]) ? 1 : 0); }
// banderole de l'Accueil : l'épreuve spéciale du jour (et l'événement du mois), hors tournoi de la semaine
const EVTAG = { melee:'5 contre 5, 8 équipes', nue:'16 cogneurs, sans armes', equipe:'tournoi par équipe en relais', menag:'les animaux mordent plus fort', grand:'32 cogneurs, le plus gros tableau', cat:'une coupe par catégorie de niveau', boss:'un adversaire hors norme', champ:'64 cogneurs, un titre à gagner' };
function evBanner(){
  const L = [...MEV.filter(M => M.on()).map(M => [M, true]), [evToday(), false]].filter(([E]) => E.id !== 'aucun' && unl(E.u));
  return L.map(([E, mo]) => {
    const done = evDone(E) || ((E.size || E.solo) && !evPlayable(E) && st.roster.some(x => evDone(E, x))), ok = evPlayable(E);
    const need = !done && !ok && (E.team || E.id === 'equipe') ? ` · il faut ${E.id === 'melee' ? 5 : relayN()} cogneurs niv. ${minL(E.id)} ou plus` : '';
    return `<button type="button" class="evban${mo ? ' mo' : ''}${done ? ' done' : ''}" data-hub="tours"><span class="ebi" aria-hidden="true">${E.i}</span>
      <span class="ebt"><small>${done ? '✓ Joué' : mo ? 'Événement du mois' : 'Aujourd’hui seulement'}</small><b>${E.n}</b><span>${EVTAG[E.id] || ''}${need}</span></span>
      ${done ? '' : `<span class="ebgo">${ok ? 'Jouer' : 'Voir'} ›</span>`}</button>`; }).join('');
}
/* premiers points de Domaine : tant que rien n'est construit, on envoie le joueur directement au Domaine */
const domFirst = () => unl('domaine') && domPts() > 0 && domSpent() === 0;
const domNudge = () => domFirst() ? `<button type="button" class="domnudge" data-gotodom><span class="dni" aria-hidden="true">🏰</span><span class="dnt"><b>${domPts()} point${domPts() > 1 ? 's' : ''} de Domaine à dépenser</b><small>Améliore ton écurie : on te conseille la Salle d’entraînement et le Chenil.</small></span><span class="dnc" aria-hidden="true">›</span></button>` : '';
function hubHtml(){
  const n = toursBadge(), R = renLv();
  const fr = st.roster.reduce((a, b) => a + (b.fights || 0), 0);
  const T = [['ecurie','🥊','Mes cogneurs',`⚔ ${fr} jeton${fr > 1 ? 's' : ''}`,0,`Écurie : ${rosTxt()}`],['tours','🏆','Tournois', n ? `${n} à jouer` : 'à jour', n,'Tournois et calendrier']].concat(unl('domaine') ? [['domaine','🏰','Domaine', domPts() ? `${domPts()} point${domPts() > 1 ? 's' : ''}` : 'à jour', domCan() ? 1 : 0, 'Bâtiments de l’écurie']] : []);
  return `${domNudge()}${evBanner()}<nav class="hub big" aria-label="Accueil">${T.map(([k, i, t, sub, bad, d]) => `<button type="button" class="hubt" data-hub="${k}"><span class="hi" aria-hidden="true">${i}</span><b>${t}</b><small>${sub}</small><span class="hd">${d}</span>${bad ? `<i class="hbad">${bad}</i>` : ''}</button>`).join('')}</nav>`;
}
function domHtml(){
  const pts = domPts(), tot = domTot();
  return `<div class="dunintro" id="dinfop" hidden><span aria-hidden="true">🏰</span><p class="small" style="margin:0">+1 point par niveau d’entraîneur (dès 5), +2 par chapitre. Niveau N = N points. <b>♻️ Tout reprendre : gratuit, 1 fois / 24 h.</b></p></div>
    ${domFirst() ? '<p class="domtip" role="note"><b>Pour tes premiers points :</b> la <b>🏋️ Salle d’entraînement</b> (plus d’XP à chaque victoire, donc des niveaux plus vite) puis le <b>🐾 Chenil</b> (un 2ᵉ familier actif). Le 🛏️ Dortoir réduit le délai des jetons.</p>' : ''}
    <div class="dompts"><span class="dpn">${pts}</span><span class="dpl">point${pts > 1 ? 's' : ''} de Domaine<small>${tot - pts} dépensé${tot - pts > 1 ? 's' : ''} sur ${tot}</small></span></div>
    <div class="domg">${DOM.map(d => { const L = (st.dom && st.dom[d.k]) || 0, c = L < domMaxOf(d) ? domCost(L + 1) : 0;
      const mx = domMaxOf(d), full = L >= mx;
      return `<div class="domc${L ? ' has' : ''}" style="--ac:${d.ac}"><div class="dhd"><span class="dic" aria-hidden="true">${d.i}</span><div class="dtx"><b>${d.n}</b>${domFirst() && (d.k === 'che' || d.k === 'sal') ? '<span class="domrec">★ Conseillé</span>' : ''}<span class="dseg" role="img" aria-label="niveau ${L} sur ${mx}">${Array.from({ length: mx }, (_, j) => `<i${j < L ? ' class="on"' : ''}></i>`).join('')}</span></div><span class="dlv">${L ? `niv. ${L}` : 'à construire'}</span></div>
        ${L ? `<p class="dcur small"><b>Actuel</b> ${d.d[L - 1]}</p>` : ''}
        ${!full ? `<p class="dnx small"><span class="dar">${L ? '▲ Suivant' : 'Effet'}</span> ${d.d[L]}</p>${d.k === 'for' && !L && !unl('forge') ? lockBtn('forge', 'Forge des sorts') : d.k === 'san' && !L && !unl('san') ? lockBtn('san', 'Sanctuaire') : `<button type="button" class="${pts >= c ? 'go' : ''}" data-dom="${d.k}" ${pts >= c ? '' : 'disabled'}>${L ? 'Améliorer' : 'Construire'} · ${c} pt${c > 1 ? "s" : ""}</button>`}` : (!d.mx && L < 5 && !unl(L === 3 ? 'dom4' : 'dom5') ? `<p class="small win">✔ Maximum pour l’instant : niveau ${L + 1} à l’entraîneur niv. ${L === 3 ? 24 : 30}</p>` : '<p class="small win">✔ Niveau maximum</p>')}${d.k === 'for' && (L || st.roster.some(x => Object.keys(x.fus || {}).length || Object.keys(x.imb || {}).length || Object.keys(x.pimb || {}).length)) ? (() => { const F = st.roster.map(x => [x.name, fuseOpts(x).can.length]).filter(z => z[1]), n = F.reduce((t, z) => t + z[1], 0); return `<button type="button" class="go" data-forge="1" style="margin-top:8px;width:100%">🔥 Ouvrir la forge${n ? ` <span class="fbadge" aria-label="${n} fusion${n > 1 ? 's' : ''} possible${n > 1 ? 's' : ''}">${n}</span>` : ''}</button>${n ? `<p class="small dim fbl" style="margin:4px 0 0">${n} fusion${n > 1 ? 's' : ''} possible${n > 1 ? 's' : ''} : ${F.slice().sort((p, q) => q[1] - p[1]).slice(0, 4).map(z => `${esc(z[0])} <b>${z[1]}</b>`).join(' · ')}${F.length > 4 ? ` · +${F.length - 4} autre${F.length > 5 ? 's' : ''}` : ''}</p>` : ''}`; })() : ''}</div>`; }).join('')}</div>
    ${domSpent() ? (() => { const w = domResetWait(); return `<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:8px"><button type="button" id="domreset" ${w ? 'disabled' : ''}>${w ? `↺ Reprise possible dans ${w}` : '↺ Tout reprendre (gratuit)'}</button>${w ? '' : '<span class="small dim">Une fois toutes les 24 h.</span>'}</div>`; })() : ''}`;
}
const FUSON = true, FUSLV = 60; // fusion de sorts : à partir du niveau 60 du cogneur, avec deux sorts au niveau maximum et déjà évolués ; le sort fusionné a son propre arbre de rangs
// le sort réellement possédé pour une base : la base elle-même, ou son évolution ; une base qui peut évoluer doit l'avoir fait pour fusionner
const fusSrc = (b, base) => { const ev = b.sk.find(k => SK[k] && SK[k].evo === base && !isWpn(k)); if (ev) return ev; return b.sk.includes(base) && !EVOB.includes(base) ? base : null; };
const fusReady = (b, base) => { const id = fusSrc(b, base); return !!id && lvOf(b, id) >= maxLv(id) && blkFull(b, id) && !dunBonus(b).has(id) && !dunBonus(b).has(base); };
const fusWhy = (b, r) => !fusSrc(b, r.a) || !fusSrc(b, r.b) ? 'il manque un des deux sorts (ou il doit d’abord évoluer)' : !fusReady(b, r.a) || !fusReady(b, r.b) ? 'les deux sorts doivent être au niveau maximum' : '';
function fuseDo(b, r){
  if (!FUSON || (b.lvl || 1) < FUSLV || b.sk.includes(r.id) || fusWhy(b, r)) return false;
  const sa = fusSrc(b, r.a), sb = fusSrc(b, r.b), la = lvOf(b, sa), lb = lvOf(b, sb);
  b.sk = b.sk.filter(k => k !== sa && k !== sb); b.lv = b.lv || {}; delete b.lv[sa]; delete b.lv[sb]; if (b.rk) { b.rk = Object.assign({}, b.rk); delete b.rk[sa]; delete b.rk[sb]; }
  b.sk.push(r.id); b.lv[r.id] = MAXLV; b.fus = b.fus || {}; b.fus[r.id] = { la, lb, sa, sb }; return true;
}
function defuseDo(b, r){
  if (!b.sk.includes(r.id)) return false;
  const f = (b.fus && b.fus[r.id]) || { la:1, lb:1 }; b.sk = b.sk.filter(k => k !== r.id); b.lv = b.lv || {}; delete b.lv[r.id];
  for (const [k, L] of [[f.sa || r.a, f.la], [f.sb || r.b, f.lb]]) { if (!b.sk.includes(k)) b.sk.push(k); if (L > 1) b.lv[k] = Math.max(b.lv[k] || 1, L); }
  if (b.fus) delete b.fus[r.id]; return true;
}
// imprégnation : une arme (kind 'imb') ou un animal (kind 'pimb') absorbe un sort élémentaire
function imbDo(b, kind, tgt, e){
  if (kind === 'imb') return false; // armes : enchantement aux éclats (encDo, js/21)
  if (dunBonus(b).has(tgt) || dunBonus(b).has(e)) return false;
  if (!b.sk.includes(tgt) || !b.sk.includes(e) || !ELEM[e] || (b[kind] && b[kind][tgt])) return false;
  const sl = lvOf(b, e), l = domLv('for') >= 5 ? Math.min(MAXLV, sl + 1) : sl;
  b.sk = b.sk.filter(k => k !== e); b.lv = b.lv || {}; delete b.lv[e]; b[kind] = b[kind] || {}; b[kind][tgt] = { e, l, sl }; return true;
}
function unimbDo(b, kind, tgt){
  const im = b[kind] && b[kind][tgt]; if (!im || im.x) return false;
  delete b[kind][tgt]; if (!b.sk.includes(im.e)) b.sk.push(im.e); b.lv = b.lv || {}; if (im.sl > 1) b.lv[im.e] = Math.max(b.lv[im.e] || 1, im.sl); return true;
}
let forgeSel = null;
const subV = () => homeView === 'forge';
const imbTxt = (e, l, pet) => `${IMBTXT[e]} ${Math.round(Math.min(0.8, IMBP[e][l - 1] + (pet ? 0.1 : 0)) * 100)} % des ${pet ? 'morsures' : 'coups'}, et +${imbBonus(l, pet)} % de dégâts`;
// toutes les fusions d'un cogneur : possibles (niveau de forge suffisant), verrouillées, déjà faites
// les cartes bonus de donjon (remplaçables) ne se fusionnent pas et ne s'imprègnent pas
const dunBonus = b => new Set(Object.values(b.dunC || {}).concat(b.sk.filter(id => SK[id] && DUNCAT.includes(SK[id].dun))));
// Les donjons ont changé : les anciennes cartes de donjon (cartes communes) sont retirées, et le cogneur peut choisir à nouveau une récompense exclusive par donjon déjà réussi
function dunMigrate(){
  for (const b of st.roster) {
    if ((b.dunMg || 0) >= 7) continue;
    if ((b.dunMg || 0) >= 6) { // version 7 (Grand donjon, 17/12) : les 5 donjons et l'Abîme deviennent un seul donjon ; progression = la meilleure ; coffres en attente fusionnés ; cartes de donjon équipées gardées (par catégorie)
      b.dunMg = 7; const mx = o => Math.max(0, ...DUNCAT.concat('ult').map(k => +(o && o[k]) || 0)); b.dunP = { grand:Math.min(10, Math.max(+(b.dunP && b.dunP.grand) || 0, mx(b.dunP))) }; b.dunSel = { grand:Math.min(10, mx(b.dunSel)) || undefined }; if (!b.dunSel.grand) b.dunSel = {};
      const r = mx(b.dunRe); b.dunRe = r ? { grand:Math.min(10, r) } : {}; b.dunK = {}; if (b.inDun) b.inDun.k = 'grand'; if (b.dunC) { b.dunC = Object.assign({}, b.dunC); delete b.dunC.ult; } continue; }
    if ((b.dunMg || 0) >= 5) { // version 6 (Abîme des ultimes refondu) : ultimes retirés, clé et progression de l’Abîme remises à zéro
      b.dunMg = 7; b.sk = b.sk.filter(x => !(SK[x] && SK[x].ult)); if (b.lv) for (const k of Object.keys(b.lv)) if (SK[k] && SK[k].ult) delete b.lv[k];
      for (const o of ['dunP', 'dunSel', 'dunK', 'dunRe']) if (b[o]) { b[o] = Object.assign({}, b[o]); delete b[o].ult; }
      if (!b.sk.length) b.sk.push('epee'); continue; }
    if ((b.dunMg || 0) < 3) { b.dunMg = 3; // version 3 (passifs de catégorie) : toutes les cartes de donjon déjà choisies sont retirées, pour rechoisir
    const dc = Object.assign({}, b.dunC);
    for (const k of Object.keys(b.dunP || {})) {
      if (k === 'ult' || !(b.dunP[k] > 0)) continue;
      const id = dc[k];
      if (id && SK[id] && dunCanRep(b, id)) { b.sk = b.sk.filter(x => x !== id); if (b.lv) delete b.lv[id]; if (b.imb) delete b.imb[id]; if (b.pimb) delete b.pimb[id]; }
      delete dc[k]; b.dunRe = Object.assign({}, b.dunRe); b.dunRe[k] = Math.max(b.dunRe[k] || 0, b.dunP[k]);
    }
    b.dunC = dc; if (!b.sk.length) b.sk.push('epee'); }
    // version 5 (difficulté recalée, niveaux 6 à 8) : clés rendues, récompenses de donjon retirées (et coffres gratuits en attente), progression remise au niveau 1 de chaque donjon
    b.dunMg = 7; b.dunP = {}; b.dunSel = {};
    for (const k of Object.keys(b.dunC || {})) { const id = b.dunC[k]; if (id && SK[id] && dunCanRep(b, id)) { b.sk = b.sk.filter(x => x !== id); if (b.lv) delete b.lv[id]; if (b.imb) delete b.imb[id]; if (b.pimb) delete b.pimb[id]; } }
    b.dunC = {}; b.dunRe = {}; b.dunK = {}; if (b.noRg > Date.now()) b.noRg = 0; if (!b.sk.length) b.sk.push('epee');
  }
}
const dunReN = () => st.roster.reduce((n, x) => n + Object.keys(x.dunRe || {}).length, 0);
function fuseOpts(b){
  const FL = domLv('for'), o = { can:[], lock:[], has:[], wait:[] }, bn = dunBonus(b);
  const put = (need, it) => (need <= FL ? o.can : o.lock).push(Object.assign({ need }, it));
  o.bonus = [];
  for (const r of FUSR) { if (b.sk.includes(r.id)) o.has.push({ t:'ss', r }); else if (FUSON && fusSrc(b, r.a) && fusSrc(b, r.b)) { if (bn.has(r.a) || bn.has(r.b) || bn.has(fusSrc(b, r.a)) || bn.has(fusSrc(b, r.b))) o.bonus.push(r); else if (fusWhy(b, r) || (b.lvl || 1) < FUSLV) o.wait.push({ r, why:(b.lvl || 1) < FUSLV ? `niveau ${FUSLV} du cogneur requis` : fusWhy(b, r) }); else put(forgeNeed(r.a, r.b), { t:'ss', r }); } }
  for (const [kind, tl, f] of [['imb', 'wp', isWpn], ['pimb', 'an', isPet]]) for (const w of b.sk.filter(f)) {
    const im = b[kind] && b[kind][w]; if (im) { if (!im.x) o.has.push({ t:tl, kind, w, im }); continue; } // enchantement (x) : géré à la Forge de l'amitié
    if (kind === 'imb') continue; // les armes ne s'imprègnent plus ici : enchantement aux éclats ✨ (Forge de l'amitié)
    if (!bn.has(w)) for (const e of Object.keys(ELEM)) if (b.sk.includes(e) && !bn.has(e)) put(forgeNeed(w, e), { t:tl, kind, w, e });
  }
  return o;
}
// gain de potentiel d'une fusion / imprégnation : on l'applique à une copie du cogneur
function fusePot(b, x){
  const c = potClone(b);
  if (!(x.t === 'ss' ? fuseDo(c, x.r) : imbDo(c, x.t === 'wp' ? 'imb' : 'pimb', x.w, x.e))) return null;
  return power(c) - power(potClone(b));
}
// le gain de potentiel (150 combats simulés par ligne) est calculé en différé, une ligne à la fois : la page s'affiche tout de suite
const pdQ = []; let pdN = 0, pdT = 0;
const pdCompute = t => { const el = document.getElementById(t[0]); if (!el) return null; return el.outerHTML = t[3] === 3 ? (d => { const bb = document.getElementById(t[0] + 'b'); LPW.set(t[2], { k:pwrKey(t[1]), v:d }); { const cd = el.closest && el.closest('.lcd'), ti = cd && cd.querySelector('.lti'); if (d > LVQ && ti && !ti.querySelector('.lcst')) ti.insertAdjacentHTML('beforeend', '<i class="lcst" title="Fait monter ta puissance">★</i>'); } if (bb) bb.outerHTML = lootVerdict(t[1], t[2], d); return lootPwH(t[1], t[2], d); })(lootPwD(t[1], t[2])) : t[3] === 2 ? pwCmp(powerShown(t[1]), gearPwD(t[1], t[2].slot, t[2].it)) : t[3] === 4 ? condHtml(t[1], t[2]) : t[3] ? (d => pwBadge(d, powerShown(t[1]), isMult(t[2])))(cardPw(t[1], t[2])) : fusePdNow(t[1], t[2]); };
let pdG = null; // calcul de puissance en cours (générateur) : { g, b }
const pdRun = () => { pdT = 0;
  if (pdG) { const t0 = performance.now(); try { let r; do { r = pdG.g.next(); } while (!r.done && performance.now() - t0 < 10); if (!r.done) { pdT = setTimeout(pdRun, 0); return; } } catch (e) { console.warn('puissance', e); } pdG = null; }
  const t = pdQ.shift(); if (!t) return;
  if (!document.getElementById(t[0])) { if (pdQ.length) pdT = setTimeout(pdRun, 0); return; }
  PWQ++; try { pdCompute(t); } catch (e) { if (e instanceof PwNeed) { pdQ.unshift(t); pdG = { g:powerG(e.b), b:e.b }; } else console.warn('puissance différée', e); } finally { PWQ--; try { adviseOffers(); } catch (_) {} }
  if (pdQ.length || pdG) pdT = setTimeout(pdRun, 0); };
const fusePd = (b, x) => { const id = 'pd' + (pdN++); pdQ.push([id, b, x]); if (!pdT) pdT = setTimeout(pdRun, 40); return `<span class="pdl wait" id="${id}">⚡ Puissance : calcul…</span>`; };
// ⚡ de gain : affiché dès ±1 ; |⚡| < PWF = « faible » (pastille discrète) car la mesure par simulation bouge de ±1–2. Pour les capacités qui MULTIPLIENT une stat (hercule, arcane, maîtrises…), le gain est donné en % de la puissance actuelle (indépendant du niveau) puis le ⚡ à l'instant T : « +8 % (+26 ⚡) ».
const PWF = 4;
const pwPct = (d, pm) => { const p = pm > 0 ? Math.round(Math.abs(d)/pm*100) : 0; return p < 1 ? '<1 %' : p > 100 ? '>100 %' : p + ' %'; };
const pwTip = (d, pm, mult) => `${mult ? 'Gain d’aujourd’hui en % de ta puissance, puis en ⚡ (il change quand tu montes de niveau). ' : ''}${d > 0 ? '+' : '−'}${Math.abs(d)} ⚡ = ${pm > 0 ? pwPct(d, pm).replace('<1 %', 'moins de 1 %').replace('>100 %', 'plus de 100 %') + ' de ta puissance' : 'effet sur la puissance'} (mesuré par simulation, ±1–2). ${Math.abs(d) < PWF ? 'Gain faible : proche du bruit de mesure. ' : ''}⚡ est une puissance, pas une chance de victoire.`;
const pwHtml = (d, pm) => d == null ? '' : d === 0 || (d < 0 && -d < PWF) ? `<span class="pdl" title="Variation de la puissance du cogneur (mesurée par simulation, à quelques points près)">＝ ⚡ Puissance inchangée</span>` : `<span class="pdl ${d > 0 ? 'up' : 'down'}${Math.abs(d) < PWF ? ' sm' : ''}" title="${esc(pwTip(d, pm))}">${d > 0 ? '▲' : '▼'} ⚡ <span class="pwn">Puissance </span>${d > 0 ? '+' : '−'}${Math.abs(d)}${Math.abs(d) < PWF ? ' <i>faible</i>' : ''}</span>`;
const pwBadge = (d, pm, mult) => d == null ? '' : d <= 0 && -d < PWF ? `<span class="pwb eq sm" data-d="0" title="Effet trop petit pour être mesuré à ce niveau (la simulation varie de quelques points)">⚡ ≈ 0</span>` : `<span data-d="${d}" class="pwb ${d > 0 ? 'up' : d < 0 ? 'down' : 'eq'}${Math.abs(d) < PWF ? ' sm' : ''}${mult ? ' mu' : ''}" title="${esc(pwTip(d, pm, mult))}">${mult && pm > 0 && d ? `${(p => p[0] === '>' ? '> ' + (d > 0 ? '+' : '−') + '100 %' : (d > 0 ? '+' : '−') + p)(pwPct(d, pm))} <small>(${d > 0 ? '+' : '−'}${Math.abs(d)} ⚡)</small>` : `⚡ ${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)}`}${Math.abs(d) < PWF ? ' <i>faible</i>' : ''}</span>`;
const fusePdNow = (b, x) => pwHtml(fusePot(b, x), powerShown(b));
// échange d'équipement : ⚡ avant → après (« ≈ » et pas de flèche sous ±4), calculé en différé comme les autres
const gearPwD = (b, slot, it) => { const c0 = potClone(b), c1 = potClone(b); c1.gear = Object.assign({}, b.gear, { [slot]:it }); return power(c1) - power(c0); };
const pwCmp = (a, d) => d == null ? '' : !d || Math.abs(d) <= LVQ ? `<span class="pwc eq" title="Effet sur la puissance (mesuré par simulation, à quelques points près) : ta puissance reste à ${a}">⚡ Puissance identique</span>` : `<span class="pwc ${d > 0 ? 'up' : 'down'}${Math.abs(d) < PWF ? ' sm' : ''}" title="${esc(pwTip(d, a))}">⚡ ${a} → ${a + d} <b>${d > 0 ? '▲ +' : '▼ −'}${Math.abs(d)}</b>${Math.abs(d) < PWF ? ' <i>faible</i>' : ''}</span>`;
const gearPd = (b, slot, it) => { const id = 'pd' + (pdN++); pdQ.push([id, b, { slot, it }, 2]); if (!pdT) pdT = setTimeout(pdRun, 40); return `<span class="pwc wait" id="${id}" title="Effet sur ta puissance : calcul en cours">⚡ …</span>`; };
function forgeLine(x, i, locked){
  const b = st.roster[i], FL = domLv('for');
  if (x.t === 'ss') { const r = x.r, sa = fusSrc(b, r.a) || r.a, sb = fusSrc(b, r.b) || r.b, st0 = MAXLV;
    return `<div class="fl"><span class="fln">${ICO[r.id]} <b>${esc(r.n)}</b> <small class="dim">${SK[sa].n} ${lvOf(b, sa)} + ${SK[sb].n} ${lvOf(b, sb)}${locked ? '' : ` → niv. ${st0}`}</small><small class="fld">${esc(r.d)}</small></span>${locked ? `<span class="small dim">🔒 forge niv. ${x.need}${x.need === 4 ? ' (entraîneur niv. 24)' : x.need === 5 ? ' (entraîneur niv. 30)' : ''}</span>` : `<span class="flr">${fusePd(b, x)}<button type="button" class="go" data-fu="ss:${i}:${r.id}">Fusionner</button></span>`}</div>`; }
  const wp = x.t === 'wp', sl = lvOf(b, x.e), l0 = FL >= 5 ? Math.min(MAXLV, sl + 1) : sl;
  return `<div class="fl"><span class="fln">${ICO[x.w] || '•'} <b>${esc(SK[x.w].n)} + ${ELEM[x.e].n} ${ELEM[x.e].ic}</b> <small class="dim">${wp ? 'l’arme' : 'l’animal'} ${wp ? '' : ''}${locked ? '' : `· niv. ${l0}`}</small><small class="fld">${wp ? 'Cette arme' : 'Cet animal'} ${imbTxt(x.e, l0, !wp)}. Le sort ${esc(SK[x.e].n)} est absorbé.</small></span>${locked ? `<span class="small dim">🔒 forge niv. ${x.need}${x.need === 4 ? ' (entraîneur niv. 24)' : x.need === 5 ? ' (entraîneur niv. 30)' : ''}</span>` : `<span class="flr">${fusePd(b, x)}<button type="button" class="go" data-fu="${wp ? 'wp' : 'an'}:${i}:${x.w}:${x.e}">Imprégner</button></span>`}</div>`;
}
function forgeHtml(){
  const FL = domLv('for'); if (!FL && !st.roster.some(x => Object.keys(x.fus || {}).length || Object.keys(x.imb || {}).length || Object.keys(x.pimb || {}).length)) return `<div class="box" style="margin-top:10px"><p class="small dim">🔥 <b>Forge des sorts</b> : construis-la pour fusionner les cartes de chaque cogneur : deux sorts en un, ou un animal imprégné d’un élément. (Les armes s’enchantent aux éclats ✨, Forge de l’amitié.)</p></div>`;
  const head = `<h3>🔥 Forge des sorts <span class="small dim">niveau ${FL}</span></h3>`;
  if (forgeSel == null || !st.roster[forgeSel]) { forgeSel = null;
    const tiles = st.roster.map((x, i) => { const o = fuseOpts(x); if (!o.can.length && !o.has.length && !o.lock.length && !o.bonus.length) return '';
      return `<button type="button" class="ftile${o.can.length ? ' avail' : ''}" data-fsel="${i}"><b>${esc(x.name)}</b><small>niv. ${x.lvl}</small><span>${o.can.length ? `${o.can.length} fusion${o.can.length > 1 ? 's' : ''} possible${o.can.length > 1 ? 's' : ''}` : o.lock.length ? `🔒 ${o.lock.length} verrouillée${o.lock.length > 1 ? 's' : ''} (forge plus haute)` : o.bonus.length ? '🕳️ sorts bonus de donjon' : 'rien de nouveau'}</span>${o.has.length ? `<i>🔥 ${o.has.length} en place</i>` : ''}${o.lock.length && o.can.length ? `<em>🔒 ${o.lock.length}</em>` : ''}${o.bonus.length ? `<em title="Bloquées : un des deux sorts est un bonus de donjon">🕳️ ${o.bonus.length}</em>` : ''}</button>`; }).join('');
    return `<div class="box" style="margin-top:10px">${head}<p class="small dim">Touche un cogneur pour voir ses fusions. Forge plus haute = cartes plus rares. Défusionner est gratuit.</p>${tiles.replace(/<[^>]*>/g, '') ? `<div class="ftiles">${tiles}</div>` : '<p class="small dim"><b>Aucune fusion possible pour l’instant.</b> Les cogneurs qui auront les bonnes cartes apparaîtront ici.</p>'}</div>`; }
  const i = forgeSel, x = st.roster[i], o = fuseOpts(x);
  const has = o.has.map(h => h.t === 'ss'
    ? `<div class="fl"><span class="fln">${ICO[h.r.id]} <b>${esc(h.r.n)}</b> <small class="dim">niv. ${lvOf(x, h.r.id)}</small></span><button type="button" data-fu="dss:${i}:${h.r.id}">Défusionner</button></div>`
    : `<div class="fl"><span class="fln">${ICO[h.w] || '•'} <b>${esc(SK[h.w].n)} ${ELEM[h.im.e].ic}</b> <small class="dim">niv. ${h.im.l} · ${imbTxt(h.im.e, h.im.l, h.t === 'an')}</small></span><button type="button" data-fu="d${h.t}:${i}:${h.w}">Défusionner</button></div>`).join('');
  const grp = (t, ic, L) => L.length ? `<h4 class="skg">${ic} ${t}</h4>${L.map(z => forgeLine(z, i, false)).join('')}` : '';
  return `<div class="box" style="margin-top:10px"><div class="row" style="gap:8px;align-items:center"><button type="button" id="fback">← Forge</button><b style="font-size:17px">${esc(x.name)}</b> <span class="small dim">niv. ${x.lvl} · forge niv. ${FL}</span></div>
    ${(() => { const bn = [...dunBonus(x)].filter(k => x.sk.includes(k) && SK[k]); return bn.length ? `<p class="small dim">🕳️ Bonus de donjon (non fusionnables) : ${bn.map(k => esc(SK[k].n)).join(', ')}</p>` : ''; })()}
    ${o.has.length ? `<h4 class="skg">✔ En place</h4>${has}` : ''}
    ${grp('Sort + sort', '✨', o.can.filter(z => z.t === 'ss'))}<details class="fdet"><summary>✨ Fusion de sorts : conditions</summary><p class="small dim" style="margin:4px 0">Dès le niveau ${FUSLV} du cogneur, avec deux sorts au niveau maximum et déjà évolués.${o.wait.length ? ` En attente : ${o.wait.slice(0, 4).map(z => `${esc(z.r.n)} (${z.why})`).join(' ; ')}.` : ''}</p></details>${grp('Arme + élément', '⚔️', o.can.filter(z => z.t === 'wp'))}${grp('Animal + élément', '🐾', o.can.filter(z => z.t === 'an'))}
    ${o.bonus.length ? `<p class="small dim">🕳️ ${o.bonus.length} fusion${o.bonus.length > 1 ? 's' : ''} impossible${o.bonus.length > 1 ? 's' : ''} : ${o.bonus.map(r => esc(r.n)).join(', ')} (un des deux sorts est un bonus de donjon, qui ne se fusionne pas).</p>` : ''}
    ${!o.can.length && !o.has.length ? '<p class="small dim">Aucune fusion possible avec ses cartes pour l’instant. Il lui faut par exemple un sort élémentaire (feu, givre, éclair, poison) avec une arme, un animal ou un autre sort.</p>' : ''}
    ${o.lock.length ? `<details class="fdet"><summary>🔒 ${o.lock.length} verrouillée${o.lock.length > 1 ? 's' : ''} (niveau de forge)</summary>${o.lock.map(z => forgeLine(z, i, true)).join('')}</details>` : ''}</div>`;
}
// La remise a été supprimée : les cartes qui y étaient rangées retournent chez leur cogneur
function remRestore(){
  if (st.dom && st.dom.rem != null) delete st.dom.rem; // points de la remise : rendus (le total dépensé ne compte plus que les bâtiments existants)
  for (const b of st.roster) { if (!b.rem) continue;
    for (const r of b.rem) { if (!r || !SK[r.id] || b.sk.includes(r.id)) continue; b.sk.push(r.id); if (r.lv > 1) { b.lv = b.lv || {}; b.lv[r.id] = r.lv; } for (const k of ['fus', 'imb', 'pimb']) if (r[k]) { b[k] = b[k] || {}; b[k][r.id] = r[k]; } }
    delete b.rem; }
}
function toursHtml(){
  const R = dayRule(), RS = st.roster.map((x, i) => [x, i]), D = dow(), E = evToday(), cupOn0 = (!!E.size || !!E.solo) && unl(E.u);
  let tsel = TOURSEL.i; if (!st.roster[tsel]) tsel = st.roster.findIndex(x => !x.pending && ((okL(x, 'jour') && !tjDone(x)) || (cupOn0 && okL(x, E.id) && !evDone(E, x)))); if (tsel < 0) tsel = Math.min(cur, st.roster.length - 1); if (tsel < 0) tsel = 0;
  const chips = (kind, okF) => `<div class="tchs">${RS.filter(r => r[1] === tsel).map(([x, i]) => { const why = x.pending ? 'récompense en attente' : okF(x); return `<button type="button" class="tch" data-tin="${kind}:${i}" ${why ? `disabled title="${esc(why)}"` : ''}><b>${esc(x.name)}</b><small>${why ? esc(why) : 'niv. ' + x.lvl}</small></button>`; }).join('')}</div>`;
  let h = '', hm = '', hr = '', hs = '', infoH = '';
  // tournois individuels : une ligne par cogneur, ce qui est fait et ce qui reste, lancement direct
  const cupOn = (!!E.size || !!E.solo) && unl(E.u), ck = E.size ? 'cup' : 'endu', RW = ['Seizièmes','Huitièmes','Quarts','Demies','Finale'];
  const cupTxt = x => { if (E.id === 'cat' && !(x.evW && x.evW.cat === weekKey())) { const rp = st.roster.find(y => y.evW && y.evW.cat === weekKey() && catOf(y).k === catOf(x).k); return rp ? `${catOf(x).n} pris par ${rp.name}` : 'fait'; } const c = x.cupRes; if (!c || c.id !== E.id || c.wk !== weekKey()) return 'fait'; return c.reached === c.R ? 'vainqueur 🥇' : RW.slice(5 - c.R)[c.reached].toLowerCase(); };
  const cell = (kind, i, x, done, txt) => !okL(x, kind === 'jour' ? 'jour' : E.id) ? `<span class="tres lock" title="Accessible à partir du niveau ${minL(kind === 'jour' ? 'jour' : E.id)}">🔒 cogneur niv. ${minL(kind === 'jour' ? 'jour' : E.id)}</span>` : x.pending ? `<button type="button" class="tres wait" data-tlv="${i}">🎁 Choisir sa récompense</button>` : done ? (/ pris par /.test(txt) ? `<span class="tres lock" title="Une seule inscription par catégorie et par semaine">🔒 ${esc(txt)}</span>` : `<span class="tres ok">✓ ${esc(txt)}</span>`) : `<button type="button" class="go tgo" data-tin="${kind}:${i}" aria-label="Lancer ${kind === 'jour' ? 'le tournoi de la semaine' : esc(E.n)} avec ${esc(x.name)}">${kind === 'jour' ? '🏆 Du jour' : `${E.i} ${E.solo ? 'Endurance' : E.id === 'cat' ? 'Catégorie' : { grand:'Grand', nue:'Mains nues', melee:'Mêlée', equipe:'Relais', menag:'Ménagerie' }[E.id] || esc(E.n.replace(/^Coupe\s+(?:à |de |des |du |d’)?/i, '').replace(/^(?:la |le |les |l’)/i, '').replace(/^./, c => c.toUpperCase()))}`}</button>`;
  { const nJ = st.roster.filter(tjDone).length, nC = cupOn ? st.roster.filter(x => evDone(E, x)).length : 0, cols = cupOn ? 2 : 1;
    const rowOf = ([x, i]) => `<div class="trow sc${cols}"><span class="tnm"><b>${esc(x.name)}</b><small>niv. ${x.lvl}${cupOn && E.id === 'cat' && okL(x, 'cat') ? ` · ${catOf(x).n}` : ''}${cupOn && E.solo && x.enduBest ? ` · record ${x.enduBest}` : ''}</small></span>${cell('jour', i, x, tjDone(x), tjTxt(x))}${cupOn ? cell(ck, i, x, evDone(E, x), cupTxt(x)) : ''}</div>`;
    const todo = x => !x.pending ? ((okL(x, 'jour') && !tjDone(x)) || (cupOn && okL(x, E.id) && !evDone(E, x))) : true;
    const rA = RS.filter(r => todo(r[0])), rB = RS.filter(r => !todo(r[0]));
    const wr = L => `<div class="trows c${cols}">${L.map(rowOf).join('')}</div>`, rows = wr(RS.filter(r => r[1] === tsel));
    infoH = `<div class="tinfo" role="note"><p class="trule"><span>Règle de la semaine</span><b>${R.n}</b></p><div class="tgn"><span><b>🏆 Hebdo</b> ✨ 15×niv. · 🥇 +140 % XP</span>${cupOn && E.size ? `<span><b>${E.i} ${E.id === 'cat' ? 'Catégorie' : E.id === 'grand' ? 'Grand' : 'Coupe'}</b> ✨ par tour · 🥇 +${E.size >= 32 ? 80 : 60} % XP</span>` : ''}</div><details class="fdet"><summary>ℹ️ Détails</summary><p class="small dim" style="margin:4px 0">✨ Renommée à chaque tour gagné. 🥇 XP (part d’un niveau) au vainqueur. 📦 Un tirage de butin par adversaire battu.${cupOn ? `<br>${E.i} ${E.n} : ${E.desc}${E.id === 'cat' ? ' Un seul cogneur par catégorie.' : ''}` : ''}</p></details></div>`;
    hs = `<div class="tcard solo">${(() => { const q = tourQueueAll();
        return q.length >= 2 ? `<div class="tall">${unl('auto5') ? `<button type="button" class="go" id="tall" data-q="${q.map(z => z.join(':')).join(',')}">▶ Tout enchaîner (${q.length})</button>` : lockBtn('auto5', 'Tout enchaîner')}${autoSkipBtn()}</div>` : ''; })()}${rows}</div>`; }
  { const lk = !unl(E.u), lv = (UNL.find(u => u[1] === E.u) || [0])[0];
    let body;
    if (lk) body = `<p class="small">🔒 Se débloque au niveau ${lv} d’entraîneur.</p>`;
    else if (E.id === 'equipe') body = evDone(E) ? `<p class="small">Cette semaine : ${esc(st.eqRes || 'joué')}.</p>` : `<button type="button" class="go" data-tin="equipe:0" ${evPlayable(E) ? '' : 'disabled'}>Former l’équipe de ${relayN()}</button>${evPlayable(E) ? '' : `<p class="small dim">Il faut ${relayN()} cogneurs de niveau ${minL('equipe')} ou plus, sans récompense en attente : tu en as ${nOk('equipe')}.</p>`}`;
    else if (E.id === 'melee') body = evDone(E) ? `<p class="small">Cette semaine : ${esc(st.meleeRes || 'jouée')}.</p>` : `<button type="button" class="go" data-tin="melee:0" ${evPlayable(E) ? '' : 'disabled'}>Former l’équipe de 5</button>${evPlayable(E) ? '' : `<p class="small dim">Il faut 5 cogneurs de niveau ${minL('melee')} ou plus, sans récompense en attente : tu en as ${nOk('melee')}.</p>`}`;
    else if (E.id === 'boss') body = evDone(E) ? `<p class="small">${esc(st.bossRes || 'Joué')}.</p>` : `<p class="small tlab">Qui l’affronte ? <span class="dim">(niveau ${minL('boss')} ou plus)</span></p>${chips('boss', x => okL(x, 'boss') ? '' : `🔒 niv. ${minL('boss')}`)}`;
    else { const cb = st.cupBest && st.cupBest.wk === weekKey() && st.cupBest[E.id], RW = ['Seizième de finale','Huitième de finale','Quart de finale','Demi-finale','Finale'];
      body = `${cb ? `<p class="small">Meilleur de ton écurie : ${esc(cb.name)}, ${cb.reached === cb.R ? 'vainqueur 🥇' : RW.slice(5 - cb.R)[cb.reached].toLowerCase()}.</p>` : ''}<p class="small tlab">Qui inscrire ? <span class="dim">(une fois par cogneur)</span></p>${chips('cup', x => !okL(x, E.id) ? `🔒 niv. ${minL(E.id)}` : evDone(E, x) ? 'déjà joué' : '')}`; }
    if (E.id !== 'aucun' && !((E.size || E.solo) && !lk)) { const c = `<div class="tcard today${lk ? ' lock' : ''}"><h3>${E.i} ${E.n} <span class="tday">aujourd’hui, ${DAYN[D]}</span></h3><details class="fdet"><summary>ℹ️ Règle du tournoi</summary><p class="small dim">${E.desc}</p></details>${body}</div>`; h = lk ? h + c : c + h; } }
  { const mo = MEV.map(M => { const lk = !unl(M.u), lv = (UNL.find(u => u[1] === M.u) || [0])[0], on = M.on(), nd = nextDate(M.id);
      let body;
      if (lk) body = `<span class="small dim">🔒 entraîneur niv. ${lv}</span>`;
      else if (!on) body = `<span class="small">Prochain : <b>${fmtD(nd)}</b></span>`;
      else if (M.id === 'boss') body = evDone(M) ? `<span class="small">${esc(st.bossRes || 'Joué ce mois-ci')}.</span>` : `<p class="small tlab">Aujourd’hui ! Qui l’affronte ? <span class="dim">(niveau ${minL('boss')} ou plus)</span></p>${chips('boss', x => okL(x, 'boss') ? '' : `🔒 niv. ${minL('boss')}`)}`;
      else body = evDone(M) ? `<span class="small">${esc(st.champRes || 'Joué ce mois-ci')}.</span>` : `<p class="small tlab">Aujourd’hui ! Qui représente l’écurie ? <span class="dim">(un seul cogneur, niveau ${minL('champ')} ou plus : choisis bien)</span></p>${chips('champ', x => !okL(x, 'champ') ? `🔒 niv. ${minL('champ')}` : '')}`;
      return `<div class="mev${on && !lk ? ' on' : ''}${lk ? ' lk' : ''}"><div class="mh"><span class="mic" aria-hidden="true">${M.i}</span><div class="mt"><b>${M.n}</b><span class="mwh">${M.when}</span></div></div><p class="small dim">${M.desc}</p>${body}</div>`; }).join('');
    hm = `<div class="tcard month"><h3>📆 Chaque mois</h3>${mo}</div>`; }
  { const raw = st.roster.flatMap(x => (x.tHist || []).map(h => [x, h])).sort((a, b) => b[1].d < a[1].d ? -1 : b[1].d > a[1].d ? 1 : 0), seenT = new Map(), all = [];
    // épreuve d'équipe : une seule ligne, avec les noms de l'équipe
    for (const [x, hh] of raw) { if (!hh.tm) { all.push([x, hh]); continue; } const k = hh.d + '|' + hh.t, g = seenT.get(k);
      if (g) { g[0].name += ', ' + x.name; continue; } const row = [{ name:x.name, look:x.look }, hh]; seenT.set(k, row); all.push(row); }
    all.splice(12);
    hr = `<div class="tcard"><h3>📜 Derniers résultats</h3>${all.length ? `<ul class="hsl">${all.map(([x, hh]) => histList(x, hh, true)).join('')}</ul><p class="small dim">L’historique complet de chaque cogneur est dans sa fiche.</p>` : '<p class="small dim">Aucun tournoi joué pour l’instant.</p>'}</div>`; }
  const tom = EVW[(D + 1) % 7];
  const plan = `<section class="wkp" aria-label="Planning des tournois de la semaine"><div class="wkh"><h3>📅 Planning de la semaine</h3></div>
    <ol class="wkd">${EVW.map(x => { const lk = !unl(x.u), lv = (UNL.find(u => u[1] === x.u) || [0])[0], now = x.d === D, done = now && !lk && !evPlayable(x);
      const stt = lk ? `🔒 niv. ${lv}` : now ? (done ? '✓ joué' : 'aujourd’hui') : x.d === (D + 1) % 7 ? 'demain' : x.d < D ? 'passé' : 'à venir', sh = lk ? '🔒' : now ? (done ? '✓' : 'auj.') : x.d === (D + 1) % 7 ? 'dem.' : '';
      return `<li class="${now ? 'now' : ''}${x.d < D ? ' past' : ''}${lk ? ' lk' : ''}" title="${DAYN[x.d]} : ${x.n}${lk ? ` (se débloque au niveau ${lv})` : ''}"><span class="wd">${DAYN[x.d].slice(0, 3)}.</span><span class="wi" aria-hidden="true">${x.i}</span><span class="wn">${x.n}</span><span class="ws"><span class="wl">${stt}</span><span class="wsh">${sh}</span></span></li>`; }).join('')}</ol>
    <p class="small wkm">📆 Chaque mois : ${MEV.map(M => `${M.i} ${M.n} <b>${M.on() ? 'aujourd’hui' : fmtD(nextDate(M.id))}</b>`).join(' · ')}</p></section>`;
  const sp = tourSplit(), nRes = all0 => all0, nextM = MEV.filter(M => unl(M.u)).map(M => M.on() ? null : nextDate(M.id)), anyOn = MEV.some(M => unl(M.u) && M.on());
  const nm = nextM.filter(Boolean).sort((a, b) => a - b)[0], pd = st.roster.filter(x => x.pending).length;
  const TT = [['jour', E.i, 'Aujourd’hui', pd ? `🎁 ${pd} à choisir` : sp.n ? `${sp.n} à jouer` : (st.roster.some(x => x.lvl >= 5) ? 'tout est fait ✓' : '🔒 dès le niv. 5'), sp.n + pd],
    ['sem', '📅', 'Semaine', `${DAYN[(D + 1) % 7].slice(0, 3)}. : ${EVW[(D + 1) % 7].i}`, 0],
    ['mois', '📆', 'Chaque mois', anyOn ? 'aujourd’hui !' : nm ? `${nm.getDate()} ${HMOIS[nm.getMonth()]}` : '—', anyOn ? 1 : 0],
    ['res', '📜', 'Résultats', st.roster.some(x => (x.tHist || []).length) ? 'derniers' : 'aucun', 0]];
  if (!TT.some(t => t[0] === tourTab)) tourTab = 'jour';
  const tpick = cogPick('tpk', tsel, x => { const z = RS.find(r => r[0] === x); return x.pending ? false : !((okL(x, 'jour') && !tjDone(x)) || (cupOn0 && okL(x, E.id) && !evDone(E, x))); }, '🏆', 'rien à jouer');
  const panel = (k, body) => `<div class="tpanel" data-tp="${k}" role="tabpanel"${tourTab === k ? '' : ' hidden'}>${body}</div>`;
  return `<div class="ttabs" role="tablist" aria-label="Sections des tournois">${TT.map(([k, ic, n, sub, c]) => `<button type="button" role="tab" class="ttab${tourTab === k ? ' on' : ''}" data-tt="${k}" aria-selected="${tourTab === k}"><span class="tti" aria-hidden="true">${ic}</span><b>${n}</b><small>${sub}</small>${c ? `<i class="ttb" aria-hidden="true">${c}</i>` : ''}</button>`).join('')}</div>
    ${panel('jour', `${infoH}${tpick}<div class="tcards tsolo">${hs}</div><div class="tcards">${h}</div>`)}${panel('sem', plan)}${panel('mois', `${tpick}<div class="tcards">${hm}</div>`)}${panel('res', `<div class="tcards">${hr}</div>`)}`;
}
let tourTab = 'jour';
function homeHtml(){
  if (homeView === 'hub') { const b = st.roster[cur];
    return `<h2 id="ovt" style="margin:0">${banEmo()}Accueil${unl('titre') ? `<span class="etit">${esc(ecuTitle())}</span>` : ''}</h2>${hubHtml()}
      ${b ? `<div class="hres"><button type="button" id="hresume">▶ Reprendre avec <b>${esc(b.name)}</b> <span class="dim small">niv. ${b.lvl} · ⚔ ${b.fights}/${maxF(b)}</span></button></div>` : ''}`; }
  const top = (t, sub = '') => `<div class="row hpg">${subV() ? '<button type="button" id="hback">← Domaine</button>' : (homeView === 'donjons' || homeView === 'tours' || homeView === 'domaine') ? '<button type="button" id="hback">← Retour</button>' : ''}<h2 id="ovt" style="margin:0">${t}${sub}</h2>${homeView === 'donjons' ? '<button type="button" class="dinfo" id="dinfo" aria-expanded="false" aria-controls="dinfop" aria-label="Règles des donjons" title="1 clé par cogneur, donjon et jour. Niveau au choix. Défaite : clé perdue.">i</button>' : homeView === 'domaine' ? '<button type="button" class="dinfo" id="dinfo" aria-expanded="false" aria-controls="dinfop" aria-label="Comment marche le Domaine" title="1 point par niveau d’entraîneur à partir du niveau 5, +2 par chapitre terminé. Niveau N d’un bâtiment : N + 1 points. Tout reprendre est gratuit.">i</button>' : ''}</div>`;
  if (homeView === 'tours') return top('🏆 Tournois') + fh('tours', '🏆', 'Un tournoi par semaine et par cogneur, le jour de sa race.') + toursHtml();
  if (homeView === 'domaine') return top('🏰 Domaine') + fh('dom', '🏰', 'Dépense tes <b>points de Domaine</b> : les bonus valent pour <b>tous</b> tes cogneurs.') + domHtml();
  if (homeView === 'donjons') { const sec = (ic, t, s) => `<h3 class="asec"><span aria-hidden="true">${ic}</span><b>${t}</b><small>${s}</small></h3>`;
    return top('🧭 Aventures') + sec('🕳️', 'Donjon', '3 clés au plus par cogneur · cartes sans limite') + dunHtml() + sec('🧭', 'Aventures', 'ton cogneur, sans ses cartes') + (typeof trvHtml === 'function' ? trvHtml() : '') + expSoloHtml() + towerHtml() + sec('🤝', 'À plusieurs', 'amis, Boulon, duels') + (typeof mpHtml === 'function' ? mpHtml() : '') + (typeof duelsHtml === 'function' ? duelsHtml() : ''); }
  if (homeView === 'forge') return (forgeSel != null && st.roster[forgeSel] ? top('🔥 Forge des sorts').replace(/<button type="button" id="hback">[^<]*<\/button>/, '') : top('🔥 Forge des sorts')) + forgeHtml();
  const seL = st.roster.length ? seasonLine() : '', seBtn = seL ? '<button type="button" class="dinfo" id="dinfo" aria-expanded="false" aria-controls="dinfop" aria-label="Saison de la semaine" title="Saison de la semaine">i</button>' : ''; /* la saison tient dans une bulle d'info au bout de la ligne de titre (plus d'encart) */
  return top('🥊 Mes cogneurs', ` <span class="dim small">${rosTxt()}</span>`).replace(/<\/div>$/, seBtn + '</div>') + `${seL ? `<div class="dunintro" id="dinfop" hidden><p class="small" style="margin:0">${seL}</p></div>` : ''}
    ${(() => { const n = routineJetons(), tq = tourQueueAll(), q = tq.length; if (n <= 1 && !q) return '';
      /* jetons (on choisit ses adversaires, ou « tout jouer ») et tournois (en auto, à lancer APRÈS les jetons) sont deux actions séparées */
      return `${autoSkipBtn() || autoCardsBtn() ? `<div class="autor">${autoSkipBtn()}${autoCardsBtn()}</div>` : ''}${n > 1 ? `<div class="apl">${unl('auto5') ? `<button type="button" class="ghostb" id="apall">⚡ Jouer tous les jetons (${n})<small>jusqu’au prochain niveau de chaque cogneur</small></button>` : lockBtn('auto5', 'Jouer tous les jetons')}</div>` : ''}${q ? (unl('auto5') ? `<button type="button" class="go routine" id="tall" data-q="${tq.map(z => z.join(':')).join(',')}">🏆 Enchaîner les tournois (${q})<small>en auto, après tes jetons · s’arrête à chaque niveau gagné</small></button>` : `<div class="lkr">${lockBtn('auto5', 'Enchaîner les tournois')}</div>`) : ''}`; })()}
    ${tilesHtml()}`;
}
const POT = new Map();
// Potentiel : 500 combats simulés contre un groupe fixe de 50 adversaires de référence (les mêmes d'un niveau à l'autre, qui progressent
// comme un vrai cogneur) et avec les mêmes tirages de dés : une variation vient de la construction, pas du hasard.
const REF = new Map();
function refRival(i, lvl){
  const k = i + ':' + lvl;
  if (!REF.has(k)) { const orig = Math.random; Math.random = seeded(hash('reference' + i)); try { const r = makeRival(lvl); r.sk = r.sk.filter(x => !WT[x]); REF.set(k, r); } finally { Math.random = orig; } } // références SANS technique d'arme : l'échelle de ⚡ ne dépend pas de la cadence des techniques (le gain d'une technique se mesure contre ces mêmes références)
  return REF.get(k);
}
// Puissance : « niveau de référence équivalent » × 10. On cherche à quel niveau un adversaire de référence (les mêmes que pour le Potentiel)
// est battu une fois sur deux : un cogneur de puissance 340 tient tête à des cogneurs de référence de niveau 34. Mesuré par simulation (mêmes dés à chaque calcul),
// donc il tient compte de tout (statistiques, cartes, armes, familiers, combos) et se compare directement d'un cogneur à l'autre, adversaires compris.
const PWR = new Map(); let PW_REF = 12, PW_DRAW = 8, PW_CO = 4, PW_PTS = 5; // let : réglables au banc (bench/pwprec.js)
/* 17/12 : le calcul de ⚡ (≈ 1 500 combats simulés : 1 à 3 s sur PC, bien plus sur téléphone) est COOPÉRATIF : générateur qui rend la main toutes les ~8 ms (PWY), piloté par pdRun pour les affichages différés (butin, cartes) → la page ne se fige plus ; power() synchrone (tournois, création…) le mène jusqu'au bout. Mêmes graines, mêmes résultats. */
let PWQ = 0; const PWY = 8; class PwNeed { constructor(b){ this.b = b; } }
function* pwrRateG(b, L, D = PW_DRAW){
  let w = 0, t0 = performance.now();
  for (let i = 0; i < PW_REF; i++) { const r = refRival(i, L); for (let k = 0; k < D; k++) { const o0 = Math.random; Math.random = seeded(hash('pw' + i + ':' + k)); try { if (simulate(b, r).at(-1).win === 0) w++; } finally { Math.random = o0; } }
    if (performance.now() - t0 > PWY) { yield 0; t0 = performance.now(); } }
  return w/(PW_REF*D);
}
const pwrKey = b => JSON.stringify([raceOf(b), b.lvl, b.sk, b.lv || 0, b.hp, b.str, b.agi, b.spd, b.mag, b.imb || 0, b.pimb || 0, b.fus || 0, b.wq || 0, b.wl || 0, b.wr || 0, b.we || 0, b.sq || 0, b.dboost || 0, b.wsl || 0, b.rk || 0, b.qevo || 0, b.pevo || 0, b.timb || 0, b.pq || 0, b.wp || 0, b.wsp || 0, b.kn || 0, b.rv || 0, b.gear ? Object.values(b.gear).filter(Boolean).map(x => [x.s, x.q, x.l, x.f, x.set, x.m, x.g]) : 0]);
const powerCached = b => PWR.get(pwrKey(b));
/* 17/12 : calcul de puissance EN ARRIÈRE-PLAN (tranches de 10 ms, un cogneur à la fois) : fiche, tuiles, adversaires ne se figent plus 2 à 6 s après un niveau / une carte */
function pwUi(b){ if (powerCached(b) != null) return powerShown(b); pwBg(b, () => { if (me() === b) document.querySelectorAll('.fbv,.mpv').forEach(e => { e.textContent = powerShown(b); }); fillPw(); }); return b.pwS ? b.pwS.v : '…'; } /* affichage : valeur connue, sinon la dernière + mise à jour en arrière-plan */
const PWBQ = []; let PWBT = 0, PWBG = null;
function pwBg(b, cb){ if (powerCached(b) != null) { try { cb(); } catch (_) {} return; } PWBQ.push([b, cb]); if (!PWBT) PWBT = setTimeout(pwBgRun, 0); }
function pwBgRun(){ PWBT = 0; const t = PWBQ[0]; if (!t) return;
  if (!PWBG) { if (powerCached(t[0]) != null) { PWBQ.shift(); try { t[1](); } catch (_) {} PWBT = setTimeout(pwBgRun, 0); return; } PWBG = powerG(t[0]); }
  const t0 = performance.now(); let r; try { do { r = PWBG.next(); } while (!r.done && performance.now() - t0 < 10); } catch (err) { console.warn('puissance', err); r = { done:true }; } /* 17/12 : une erreur de calcul ne doit plus bloquer toute la file (seul le 1er cogneur se chargeait) */
  if (r.done) { PWBG = null; PWBQ.shift(); try { t[1](); } catch (_) {} }
  PWBT = setTimeout(pwBgRun, 0); }
// Estimateur STABLE (v1.368) : 1) recherche grossière du niveau où il gagne une fois sur deux (7 tirages par rival) ; 2) taux de victoires sur 7 niveaux voisins (mêmes dés, 14 tirages par rival) et DROITE de régression
// victoires/niveau ; 3) puissance = niveau où la droite vaut 50 %. La pente est lissée sur les 7 niveaux et bornée (courbe plate : un seul combat de plus ou de moins ne fait plus sauter la puissance de 20–40 ⚡).
// Deux cogneurs presque identiques partagent les mêmes niveaux et les mêmes dés : l'écart de ⚡ reste proportionnel à l'écart de victoires.
function* powerG(b){
  const key = pwrKey(b);
  if (PWR.has(key)) return PWR.get(key);
  let lo = 1, hi = Math.max(8, Math.ceil(b.lvl*3) + 5); // plus grand niveau où il gagne au moins une fois sur deux (grossier)
  if ((yield* pwrRateG(b, 1, PW_CO)) < 0.5) { PWR.set(key, 10); return 10; }
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if ((yield* pwrRateG(b, m, PW_CO)) >= 0.5) lo = m; else hi = m; }
  const q = Math.max(1, Math.round(lo*0.08)), c = Math.max(1, Math.round(lo/q)*q), d = Math.max(1, Math.round(lo*0.08)), Ls = [];
  for (let j = -(PW_PTS >> 1); j <= PW_PTS >> 1; j++) { const l = c + j*d; if (l >= 1 && !Ls.includes(l)) Ls.push(l); }
  const R = []; for (const l of Ls) R.push(yield* pwrRateG(b, l)); const xm = Ls.reduce((a, x) => a + x, 0)/Ls.length, rm = R.reduce((a, x) => a + x, 0)/R.length;
  let sxy = 0, sxx = 0; Ls.forEach((x, i) => { sxy += (x - xm)*(R[i] - rm); sxx += (x - xm)*(x - xm); });
  const s = Math.max(sxx > 0 ? -sxy/sxx : 0, 0.5/c); // victoires perdues par niveau (≥ 0,5/c : plancher des courbes plates)
  const v = Math.max(10, Math.round(10*Math.max(1, xm + (rm - 0.5)/s)));
  if (PWR.size > 2000) PWR.clear(); PWR.set(key, v); return v;
}
function power(b){
  const key = pwrKey(b);
  if (PWR.has(key)) return PWR.get(key);
  if (PWQ) throw new PwNeed(b); // calcul différé en cours : on réclame la valeur, pdRun la calcule par tranches puis rejoue la tâche
  const g = powerG(b); let r; while (!(r = g.next()).done); return r.value;
}
async function powerAsync(b){ /* ⚡ sans bloquer l'écran (tranches de 10 ms) */
  if (powerCached(b) == null) { const g = powerG(b); let r; do { const t0 = performance.now(); do { r = g.next(); } while (!r.done && performance.now() - t0 < 10); if (!r.done) await new Promise(res => setTimeout(res, 0)); } while (!r.done); }
  return power(b);
}
// puissance AFFICHÉE du joueur : elle ne baisse pas quand le cogneur s'est renforcé (niveau, cartes, améliorations, statistiques) ; la mesure par simulation peut varier de quelques points, on garde la meilleure valeur tant que l'investissement augmente
const invOf = b => Math.round(b.lvl*100 + Object.values(b.lv || {}).reduce((a, v) => a + (+v || 0), 0)*10 + b.sk.length*10 + (b.hp || 0)/3 + (b.str || 0) + (b.agi || 0) + (b.spd || 0) + (b.mag || 0) + Object.values(b.wq || {}).reduce((a, v) => a + (+v || 0), 0)*5);
// k = clé de puissance au moment du calcul : même état = même valeur affichée (avant, le garde-fou ne tenait qu'un appel : 625 puis 623 sans rien changer)
function powerShown(b){
  const k = hash(pwrKey(b)), p = b.pwS;
  if (p && p.k === k && p.rc === (b.rc || 0)) { power(b); return p.v; }
  const raw = power(b), inv = invOf(b);
  const v = p && p.rc === (b.rc || 0) && inv > p.inv ? Math.max(raw, p.v) : raw;
  if (!p || p.v !== v || p.inv !== inv || p.rc !== (b.rc || 0) || p.k !== k) b.pwS = { v, inv, rc:b.rc || 0, k };
  return v;
}
function potential(b){
  const key = JSON.stringify([raceOf(b), b.lvl, b.sk, b.lv || 0, b.hp, b.str, b.agi, b.spd, b.mag, b.imb || 0, b.pimb || 0, b.fus || 0]);
  if (POT.has(key)) return POT.get(key);
  const orig = Math.random; let w = 0;
  try { for (let i = 0; i < 50; i++) { const r = refRival(i, Math.max(1, b.lvl - 1 + (i % 3))); for (let k = 0; k < 10; k++) { Math.random = seeded(hash('duel' + i + ':' + k)); if (simulate(b, r).at(-1).win === 0) w++; } } }
  finally { Math.random = orig; }
  const v = Math.round(w/500*100); POT.set(key, v); return v;
}
// « Surclasse son niveau » : victoires attendues contre des adversaires de référence deux niveaux au-dessus
const OVR = new Map();
function overRate(b){
  const key = JSON.stringify([raceOf(b), b.lvl, b.sk, b.lv || 0, b.hp, b.str, b.agi, b.spd, b.mag, b.imb || 0, b.pimb || 0, b.fus || 0]);
  if (OVR.has(key)) return OVR.get(key);
  if (OVR.size > 300) OVR.clear();
  const orig = Math.random; let w = 0;
  try { for (let i = 0; i < 30; i++) { const r = refRival(i, b.lvl + 2); for (let k = 0; k < 2; k++) { Math.random = seeded(hash('over' + i + ':' + k)); if (simulate(b, r).at(-1).win === 0) w++; } } }
  finally { Math.random = orig; }
  const v = w/60; OVR.set(key, v); return v;
}
// étiquette de puissance d'un adversaire : sa puissance, l'écart avec la tienne, et une couleur (vert : plus faible de 18 % ou plus, bleu : proche, orange : plus fort de 8 % ou plus)
/* 17/12 : seuils recalés sur la mesure (le combat est très tranché : rapport ⚡ 1,1 → 80-95 % de victoires, 1,03 → 65 %, 0,94 → 0 %) ; avant −18 % / +8 % */
const pwTier = (pm, pr) => { const d = (pr - pm)/Math.max(pm, 1); return d <= -0.11 ? 2 : d >= 0.03 ? 0 : 1; };
const pwTag = (b, r, i) => { let pr = powerCached(r);
  if (pr == null && r.pwc && r.pwc.k === hash(pwrKey(r))) { PWR.set(pwrKey(r), r.pwc.v); pr = r.pwc.v; } /* 28/12 : ⚡ d'un adversaire gardé avec lui (sauvegardé) : plus de recalcul d'une session à l'autre */
  const pm0 = powerCached(b) != null ? powerShown(b) : (b.pwS && b.pwS.v) || null; /* 28/12 : ton ⚡ sauvegardé (b.pwS) suffit pour afficher tout de suite, sans attendre son recalcul après un rechargement */
  if (pr != null && powerCached(b) == null && pm0) return `<span class="est e${pwTier(pm0, pr)}" title="Puissance de l’adversaire (la tienne : ${pm0}).">⚡ ${pr}</span>`;
  if (pr == null && pm0 && RIV_R[i] != null) { const pm = pm0; let es = Math.round(pm*(RIV_PR[i] != null ? RIV_PR[i] : RIV_R[i])); { const cp = r.__p; if (typeof cp === 'number') { if (cp <= 0.35 && es < pm*1.03) es = Math.round(pm*1.05); else if (cp >= 0.8 && es > pm*0.89) es = Math.round(pm*0.87); } } /* 31/12 : la fourchette ne contredit plus le verdict simulé (Risqué ⇒ au moins égale à toi, Favorable ⇒ plus faible) */ return `<span class="est e${pwTier(pm, es)} pwq" data-pwi="${i}" title="Estimation d’après ton ⚡ et le rang de cet adversaire (± 15 %)">⚡ ${(() => { const lo = Math.floor(es*0.87/5)*5, hi = Math.ceil(es*1.13/5)*5; return lo >= hi ? '≈ ' + Math.round(es) : lo + '–' + hi; })()}</span>`; } /* estimation (fourchette ±13 %) immédiate d'après le rang visé, remplacée par la mesure */
  if (pr == null || powerCached(b) == null) return `<span class="est e1 pwq" data-pwi="${i}" title="Puissance de l’adversaire : calcul en cours">⚡ …</span>`; const pm = powerShown(b); const d = pr - pm; return `<span class="est e${pwTier(pm, pr)}" title="Puissance de l’adversaire (la tienne : ${pm}). Plus elle est haute, plus il est fort.">⚡ ${pr}</span>`; };
function fillPw(){ /* 28/12 : plus de mesure automatique du ⚡ des adversaires (4 à 20 s chacun) ; on remplace seulement les « … » par l'estimation « ≈ N » dès que TON ⚡ est connu */
  const b = me(); if (!b || !b.rivals) return;
  document.querySelectorAll('.pwq').forEach(el => { const i = +el.dataset.pwi, r = b.rivals[i]; if (!r) return; const t = pwTag(b, r, i); if (t.indexOf('…') < 0) el.outerHTML = t; }); }
const potCol = v => v >= 75 ? '#ffb020' : v >= 60 ? '#5fd068' : v >= 45 ? '#4ea8ff' : '#cfb898';
const fullTxt = () => { const nx = nextSlot(), ov = st.roster.length > slots(); return `${ov ? `Tu as plus de cogneurs que tes ${slots()} places actuelles : tu les gardes tous. ` : ''}${nx ? `${ov ? 'Tu pourras en créer un nouveau' : 'Prochaine place'} (${esc(RACES[nx[1]].n)}) au <b>niveau d’entraîneur ${nx[0]}</b>. ` : ''}Un cogneur ne quitte l’écurie que si tu le supprimes ; à partir du niveau 50, il peut aussi se réincarner.`; };
// ⚡ de chaque cogneur sur sa tuile : valeur déjà connue tout de suite, sinon calcul différé (un cogneur à la fois, sans bloquer l'affichage) ; le tri par puissance se réordonne une fois les calculs finis
const pwOrd = b => powerCached(b) != null ? powerShown(b) : (b.pwS ? b.pwS.v : -1);
function pwTile(b, i){
  const c = powerCached(b) != null; if (c) powerShown(b);
  const v = c ? b.pwS.v : b.pwS ? b.pwS.v : null; if (!c) tpwKick();
  return `<span class="est e3 tpw${c ? '' : ' q'}" data-pw="${i}" title="Puissance : niveau de référence équivalent × 10, mesuré par simulation${c ? '' : ' (mise à jour en cours)'}">⚡ ${v != null ? v : '…'}</span>`;
}
let tpwT = 0;
const tpwKick = () => { if (!tpwT) tpwT = setTimeout(tpwRun, 60); };
function tpwRun(){
  tpwT = 0; const el = document.querySelector('.tpw.q');
  if (!el) { if (homeOpen && homeView === 'ecurie') { const cur0 = [...document.querySelectorAll('.htile[data-play]')].map(x => x.dataset.play).join(), want = [...tilesHtml().matchAll(/data-play="(\d+)"/g)].map(m => m[1]).join(); if (cur0 !== want) { const y = ovEl.scrollTop; showHome('ecurie'); ovEl.scrollTop = y; } } return; }
  let any = false; for (const e2 of document.querySelectorAll('.tpw.q')) { const i = +e2.dataset.pw, b = st.roster[i]; if (!b) { e2.classList.remove('q'); any = true; continue; }
    if (powerCached(b) != null) { powerShown(b); e2.outerHTML = pwTile(b, i); any = true; } else if (!b.__pq || !PWBQ.some(z => z[0] === b)) { b.__pq = 1; pwBg(b, () => { b.__pq = 0; tpwKick(); }); } }
  if (any) tpwKick();
}
let rosRace = null;
function tilesHtml(){
  const can = canCreate();
  const R = st.roster, n = b => (b.w || 0) + (b.l || 0), pct = b => n(b) ? b.w / n(b) : -1;
  // Tri : % de victoires, puis nombre de combats, puis niveau ; les cogneurs sans combat à la fin
  const base = (x, y) => pct(R[y]) - pct(R[x]) || n(R[y]) - n(R[x]) || R[y].lvl - R[x].lvl || R[y].xp - R[x].xp, rs = 'pow'; /* 20/12 : toujours classés par puissance (plus de tris ni de vue en liste) */
  const keyf = { pct: base, lvl: (x, y) => R[y].lvl - R[x].lvl || base(x, y), jet: (x, y) => R[y].fights - R[x].fights || base(x, y), nom: (x, y) => R[x].name.localeCompare(R[y].name, 'fr') || base(x, y), gift: (x, y) => (!!R[y].pending - !!R[x].pending) || base(x, y), pow: (x, y) => pwOrd(R[y]) - pwOrd(R[x]) || base(x, y) }[rs] || base;
  if (!rosRace || !RACES[rosRace]) rosRace = (st.roster[cur] && raceOf(st.roster[cur])) || 'humain';
  const RL = Object.entries(RACES).filter(([k, r]) => r.ready), rk = rosRace, rOpen = raceOpen(rk);
  const rrow = `<div class="rsel rrow" role="group" aria-label="Race des cogneurs">${RL.map(([k, r]) => { const ok = raceOpen(k); return `<button type="button" class="rtile${ok ? '' : ' lk'}${k === rk ? ' on' : ''}" data-rrace="${k}"  title="${r.n}" aria-pressed="${k === rk}" aria-label="${r.n}${ok ? '' : ` : verrouillé, niveau d’entraîneur ${r.lvl}`}"><span class="ri" aria-hidden="true">${r.i}</span><span class="rn">${r.n}</span><span class="rl">${ok ? `${raceCount(k)}/${raceSlots(k)}` : `🔒${r.lvl}`}</span></button>`; }).join('')}</div>`;
  const slotLv = j => { for (let L = 1; L <= 150; L++) if (raceSlotsAt(rk, L) > j) return L; return null; };
  const nOwn = raceCount(rk), nSl = raceSlots(rk), NS = rk === 'humain' ? SLOTL.length : RQ, lockT = !rOpen ? `<p class="small dim rrlk">🔒 Cette race se débloque au niveau d’entraîneur <b>${RACES[rk].lvl}</b>.</p>` : '';
  const order = R.map((b, i) => i).filter(i => raceOf(R[i]) === rk).sort(keyf);
  return rrow + lockT + `<div class="htiles">` + order.map(i => {
    const b = st.roster[i];
    const [cls, txt] = b.pending ? ['gift', 'Récompense'] : b.fights ? ['ok', ''] : ['rest', `Repos ${dur(nextMs(b))}`], short = cls === 'rest' ? `⏳ ${cdTxt(b, i)}` : txt;
    return `<button type="button" class="htile${b.pending ? ' gift' : b.fights ? ' avail' : ' rest'}" data-play="${i}" aria-label="${esc(b.name)}, niveau ${b.lvl}, ${txt || 'disponible'},${lootNP(b) ? ' butin en attente (coffre plein),' : lootWarn(b) ? ' coffre presque plein,' : ''} ${b.fights} jeton${b.fights > 1 ? 's' : ''} restant${b.fights > 1 ? 's' : ''}">
      <span class="tpt"><canvas data-home="${i}" width="240" height="240" class="${cosFrCl(b).trim()}"></canvas><span class="tlvb">niv. ${b.lvl}</span>${b.pending ? '<span class="tgf" aria-hidden="true">🎁</span>' : ''}${lootNP(b) || lootWarn(b) ? `<span class="tgl ${lootNP(b) ? 'pend' : lootFull(b) ? 'full' : 'warn'}" aria-hidden="true"><i>${lootNP(b) ? '⏳' : '📦'}</i>${lootNP(b) ? lootNP(b) : lootN(b)}</span>` : ''}</span>
      <span class="txb" aria-hidden="true"><i style="width:${Math.min(100, Math.round(100 * (b.xp || 0) / xpNeed(b.lvl)))}%"></i></span>
      <span class="tn" title="${esc(b.name)}">${esc(b.name)}${rcTag(b)}</span>${cosTitle(b) ? `<span class="ttl">${esc(cosTitle(b).n)}</span>` : ''}<span class="tl"><span class="tjt" aria-hidden="true">${Array.from({ length: maxF(b) }, (_, j) => `<i${j < b.fights ? ' class="on"' : ''}></i>`).join('')}</span>⚔ <span class="num">${b.fights}/${maxF(b)}</span>${pwTile(b, i)}</span>${i === cur && b.fights && b.fights < maxF(b) ? `<span class="tnx">⏳ <span class="tnl">+1 dans </span>${cdTxt(b, i)}</span>` : ''}
      ${txt ? `<span class="tst ${cls}"${cls === 'rest' ? ` title="Prochain combat dans ${dur(nextMs(b))}"` : ''}>${cls === 'rest' ? '' : '<i></i>'}${short}</span>` : ''}</button>`;
  }).join('') + (rOpen ? Array.from({ length:Math.max(0, NS - Math.max(nOwn, 0)) }, (_, q) => { const j = nOwn + q; return j < nSl ? (j - nOwn < 3 ? `<button type="button" class="htile new" data-hnew="${rk}"><span class="plus">+</span><span class="tl">Nouveau cogneur</span></button>` : '') : `<div class="htile lockd" role="img" aria-label="Place verrouillée : niveau d’entraîneur ${slotLv(j) || '?'}"><span class="plus">🔒</span><span class="tl">Entraîneur<br><b>niv. ${slotLv(j) || '?'}</b></span></div>`; }).join('') : '') + '</div>';
}
