// ---------- Jouer tous les jetons : combats enchaînés sans animation, arrêt sur les décisions ----------
function apPick(b, mode){
  rivalsNow(b);
  const L = b.rivals.map((r, i) => { const e = estimate(b, r); return { i, p:e.p, ev:e.p*xpGain(b, r, true) + (1 - e.p)*xpGain(b, r, false) }; });
  const safe = mode === 'safe' || (retZ(b) && b.streak >= 2);
  const pool = safe ? L : L.filter(x => x.p >= 0.45);
  return (pool.length ? pool : L).sort((x, y) => safe ? y.p - x.p || y.ev - x.ev : y.ev - x.ev || y.p - x.p)[0].i;
}
// un combat de la série ⚡ : même déroulé qu'un combat normal (arène, animation, « Passer »), résultat sauvegardé avant l'animation
let apRun = false, apStopReq = false, apBack = null, apLast = null;
const apBlocked = x => retZ(x) && x.streak >= RETN - 1;
async function apAnim(b, i, label){
  rivalsNow(b);
  const foe = b.rivals[i], E0 = estimate(b, foe), tier = E0.t, lvl0 = b.lvl, streak0 = b.streak;
  cur = st.roster.indexOf(b); tab = 'combat'; special = null; toastEl.hidden = true; LOG = [];
  b.fights--; if (!b.ft) b.ft = Date.now(); b.last = null; b.sage = null; stat('fights'); stat('autoF'); tutoStep(2, 3); save();
  busy = true; refresh(); busy = false;
  skipBtn.disabled = false; hint.textContent = `${b.name} contre ${foe.name}`; speed = baseSpeed;
  setStep('⚡ Combats enchaînés', [{ n:label, s:'cur' }], `${b.name} contre ${foe.name}`);
  const snapA = JSON.parse(JSON.stringify(b)), snapB = JSON.parse(JSON.stringify(foe)), sd = fSeed(), evs = simSeed(b, foe, sd);
  b.inFight = { A:snapA, foe:snapB, evs, sd, tier, lvl0, streak0, p:E0.p, auto:1 }; save();
  await fight(b, foe, evs, true);
  busy = true; speed = baseSpeed; skipBtn.disabled = true;
  if (!st.roster.includes(b) || !b.inFight) return null;
  const r = resolveFight(b); save(); refresh();
  return r;
}
async function playAll(list, keep){
  if (busy) return; const mode = st.apMode || 'xp'; if (!keep) { apPicked.clear(); rtStat = null; LOOTSUM = new Map(); }
  list = list.filter(x => x.fights > 0 && !x.pending && !apBlocked(x)); apBack = null;
  if (!list.length) { apLast = { rec:new Map(), k:0 }; return apBilan(); }
  closeOv(); apRun = true; apStopReq = false; apSkipAll = false; apStopB.hidden = false; apStopB.disabled = false; apAllB.hidden = !unl('skip'); apAllB.disabled = false;
  const tot = list.reduce((n, x) => n + x.fights, 0); let k = 0; const rec = new Map(); let aborted = false;
  try { for (const b of list) {
    if (apStopReq || aborted) break;
    const R = { b, lvl0:b.lvl, w:0, l:0, xp:0, stop:'' }; rec.set(b, R);
    while (b.fights > 0 && !b.pending && st.roster.includes(b)) {
      if (retZ(b) && b.streak >= RETN - 1) { R.stop = `arrêt : ${b.streak} défaites d’affilée, à toi de choisir le prochain combat`; break; }
      const pi = apPick(b, mode);
      if (retZ(b) && b.streak >= 2 && estimate(b, b.rivals[pi]).t < 2) { R.stop = `arrêt : ${b.streak} défaites d’affilée et aucun adversaire plus faible que toi, à toi de choisir`; break; }
      if (apStopReq) { R.stop = 'arrêté par toi'; break; }
      const r = await apAnim(b, pi, `Combat ${k + 1}/${Math.max(tot, k + 1)}`); k++;
      if (!r) { aborted = true; break; }
      r.win ? R.w++ : R.l++; R.xp += r.gain; if (r.blk && r.blk.length) R.blk = (R.blk || []).concat(r.blk);
      if (r.retired) break;
      if (aCards() && b.pending) { R.auto = (R.auto || 0) + 1; autoPick(b); }
      if (!aSkip()) await wait(750);
    }
    if (b.pending && !R.stop) R.stop = 'niveau gagné : récompense à choisir';
    else if (R.auto && !R.stop) R.stop = '';
  } } catch (err) { console.error(err); aborted = true; }
  finally { apRun = false; apSkipAll = false; apStopB.hidden = true; apAllB.hidden = true; setStep(null); skipBtn.disabled = true; busy = false; save(); refresh(); idle(); }
  if (aborted) return;
  apLast = { rec, k }; apBilan();
}
function apBilan(){
  const { rec, k } = apLast, bl = st.roster.map((x, i) => [x, i]).filter(([x]) => x.fights > 0 && !x.pending && apBlocked(x));
  // une ligne par cogneur ; ses cartes choisies par l'auto sont repliées sous la ligne (toucher pour les lire)
  const cards = b => { const c = apPicked.get(b); return c && c.length ? c : null; };
  const li = (b, head, stop) => { const c = cards(b); return `<li>${c ? `<details class="apc"><summary>${head}</summary>🎁 ${c.map(esc).join(' · ')}</details>` : head}${stop ? `<br><span class="small dim">${stop}</span>` : ''}</li>`; };
  const rows = [...rec.values()].map(R => li(R.b, `<b>${esc(R.b.name)}</b> : ${R.w + R.l} combat${R.w + R.l > 1 ? 's' : ''} · ${R.w} V / ${R.l} D · +${R.xp} XP${R.b.lvl > R.lvl0 ? ` · <b class="win">niv. ${R.lvl0} → ${R.b.lvl}</b>` : ''}`, R.stop)).join('')
    + [...apPicked.keys()].filter(b => !rec.has(b) && st.roster.includes(b)).map(b => li(b, `<b>${esc(b.name)}</b> : niv. ${b.lvl}`, '')).join('');
  const pend = st.roster.map((x, i) => [x, i]).filter(([x]) => x.pending), more = st.roster.filter(x => x.fights > 0 && !x.pending && !apBlocked(x));
  const done = !more.length && !pend.length && !bl.length;
  const left = st.roster.reduce((n, x) => n + Math.max(0, x.fights | 0), 0); // jetons encore en poche (y compris ceux des cogneurs qui attendent leur carte)
  const ltR = LOOTSUM ? [...LOOTSUM.values()].reduce((a, R) => { for (const q in R) a[q] = (a[q] || 0) + R[q]; return a; }, {}) : {}, ltB = st.roster.map((x, i) => [x, i]).filter(([x]) => lootNP(x) > 0 || lootWarn(x));
  const fullB = st.roster.filter(x => !lootCanTake(x)), fullH = fullB.length ? `<p class="small lfullb" role="status">⛔ <b>Coffre plein</b> (${fullB.map(x => esc(x.name)).join(', ')}) : les prochains butins ne tombent plus.</p>` : '';
  const ltH = (ltR.n || ltR.rc || ltR.blocked || ltR.evn || ltR.evu || ltB.length) ? `<div class="box ltbil"><p class="small" style="margin:0 0 ${ltB.length ? 6 : 0}px"><b>📦 Butin</b>${ltR.n ? ` : ${ltR.n} objet${ltR.n > 1 ? 's' : ''}${ltR.equip ? ` · ${ltR.equip} équipé${ltR.equip > 1 ? 's' : ''} (meilleurs)` : ''}${ltR.chest ? ` · ${ltR.chest} au coffre` : ''}${ltR.pend ? ` · ⏳ ${ltR.pend} en attente (coffre plein)` : ''}` : ''}${ltR.rc ? `${ltR.n ? ' ·' : ' :'} ♻️ ${ltR.rc} recyclé${ltR.rc > 1 ? 's' : ''} (+${ltR.rcs || 0} ✨${ltR.arw ? `, dont ${ltR.arw} moins bon${ltR.arw > 1 ? 's' : ''} partout` : ''})` : ''}${ltR.evn || ltR.evu ? `${ltR.n ? ' ·' : ' :'} 🧬 ${(ltR.evn || 0) + (ltR.evu || 0)} évolution${(ltR.evn || 0) + (ltR.evu || 0) > 1 ? 's' : ''} d’arme (${ltR.evn || 0} débloquée${ltR.evn > 1 ? 's' : ''}, ${ltR.evu || 0} améliorée${ltR.evu > 1 ? 's' : ''})` : ''}${ltR.blocked ? `${ltR.n ? ' ·' : ' :'} ⛔ ${ltR.blocked} victoire${ltR.blocked > 1 ? 's' : ''} sans butin : coffre et file pleins` : ''}${!ltR.n && !ltR.rc && !ltR.blocked && !ltR.evn && !ltR.evu ? ' en attente' : ''}</p>${ltB.length ? `<div class="row" style="flex-wrap:wrap;gap:6px">${ltB.map(([x, i]) => `<button type="button" data-aplt="${i}">📦 Coffre ${de(x.name)}${esc(x.name)} (${lootN(x)}/${LOOTCAP})${lootNP(x) ? ' · ⏳ ' + lootNP(x) : ''}</button>`).join('')}</div>` : ''}</div>` : '';
  openOv(`<h2 id="ovt">${k ? `⚡ Bilan : ${k} combat${k > 1 ? 's' : ''}` : pend.length ? '🎁 Récompenses à choisir' : rtStat ? '🏆 Routine terminée' : '⚡ Rien à jouer automatiquement'}</h2>
    ${pend.length ? `${left ? `<p class="apst" role="status">⏳ ${left} jeton${left > 1 ? 's' : ''} restant${left > 1 ? 's' : ''} · choisis ta carte pour continuer<small>La série s’arrête à chaque niveau gagné : ${pend.length > 1 ? `${pend.length} cogneurs attendent` : 'un cogneur attend'} sa carte.</small></p>` : '<p class="small">🎁 Récompenses à choisir :</p>'}<div class="row" style="flex-wrap:wrap;gap:6px"><button type="button" class="go" id="apchain" data-autofocus>🎁 ${pend.length > 1 ? 'Tout choisir' : 'Choisir ma carte'}, puis ${more.length || pend.some(([x]) => x.fights > 0) ? `continuer${left ? ` (${left} jeton${left > 1 ? 's' : ''})` : ''}` : 'terminer'}</button>${pend.length > 1 ? pend.map(([x, i]) => `<button type="button" data-aplv="${i}">🎁 Choisir pour ${esc(x.name)}</button>`).join('') : ''}</div>` : ''}
    ${fullH}${rtStat && rtStat.n ? `<p class="small">🏆 Tournois : ${rtStat.n} joué${rtStat.n > 1 ? 's' : ''}, ${rtStat.w} victoire${rtStat.w > 1 ? 's' : ''}</p>` : ''}${rows ? `<ul class="fsum apr">${rows}</ul>` : ''}${blkStripHtml([...rec.values()].filter(R => R.blk && R.blk.length).map(R => ({ who:R.b.name, evs:R.blk })))}${ltH}${(q => q.ren + q.ach)(resEnd())}
    ${bl.length ? `<div class="warn"><p class="small"><b>⛔ À toi de choisir le combat</b> : ${bl.length > 1 ? 'ces cogneurs ont' : 'ce cogneur a'} ${RETN - 1} défaites d’affilée. Une de plus et c’est la retraite : choisis toi-même un adversaire Facile.</p><div class="row" style="flex-wrap:wrap;gap:6px">${bl.map(([x, i]) => `<button type="button" data-apsel="${i}">${esc(x.name)} → choisir son combat</button>`).join('')}</div></div>` : ''}
    ${done ? tomorrowHtml() : ''}${autoCardsBtn()}<div class="row stkb" style="flex-wrap:wrap;gap:6px">${more.length ? `<button type="button" id="apmore">⚡ Continuer (${more.reduce((n, x) => n + x.fights, 0)} jetons)</button>` : ''}<button type="button" ${pend.length || bl.length || more.length ? '' : 'class="go"'} id="apok"${pend.length ? '' : ' data-autofocus'}>Fermer</button></div>`, { esc:() => { closeOv(); apBack = null; idle(); refresh(); } });
  ovc.querySelectorAll('[data-aplv]').forEach(bt => bt.addEventListener('click', () => { closeOv(); apBack = () => { const left = st.roster.some(x => x.pending), more = st.roster.some(x => x.fights > 0 && !x.pending && !apBlocked(x)); if (!left && more) playAll(st.roster.slice(), true); else apBilan(); }; selectSlot(+bt.dataset.aplv); openLevel(); }));
  { const ch = ovc.querySelector('#apchain'); if (ch) ch.addEventListener('click', () => { // enchaîne les cartes de tous les cogneurs en attente, puis relance les jetons restants
    const next = () => { const i = st.roster.findIndex(x => x.pending); if (i < 0) { const more = st.roster.some(x => x.fights > 0 && !x.pending && !apBlocked(x)); if (more) playAll(st.roster.slice(), true); else apBilan(); return; } apBack = next; selectSlot(i); };
    closeOv(); next(); }); }
  ovc.querySelectorAll('[data-apsel]').forEach(bt => bt.addEventListener('click', () => { closeOv(); apBack = null; selectSlot(+bt.dataset.apsel); }));
  ovc.querySelectorAll('[data-aplt]').forEach(bt => bt.addEventListener('click', () => { const x = st.roster[+bt.dataset.aplt]; if (x) lootOpen(x, () => apBilan()); }));
  ovc.querySelector('#apok').addEventListener('click', () => { closeOv(); apBack = null; idle(); refresh(); }); bindAuto(ovc, apBilan);
  const mo = ovc.querySelector('#apmore'); if (mo) mo.addEventListener('click', () => playAll(st.roster.slice()));
}
let FSBACK = 0, DUNLIVE = 0; /* DUNLIVE : un donjon est en cours (combats, bilan, coffre) : la feuille des adversaires ne se rouvre pas par-dessus (19/12) */
let PENDK = 0; /* 19/12 : filet « écran figé » (après un grand donjon) : récompense de niveau en attente mais aucun écran ouvert, boutons d'attaque grisés → on rouvre le choix de carte tout seul */
setInterval(() => { try { const b0 = me(); if (b0 && b0.pending && !DUNLIVE && ovEl.hidden && !b0.inFight) { PENDK++; const soft = !busy && !hubS && !lootAfter && !apRun && !tourOn; if (PENDK >= (soft ? 4 : busy ? 25 : 10)) { PENDK = 0; busy = false; if (hubS && hubS.b !== b0) hubS = null; foesOpen = false; document.body.classList.remove('foes'); openLevel(); } } else PENDK = 0; } catch (e) { PENDK = 0; } }, 600);
function fsBackTry(){ try { if (FSBACK && Date.now() - FSBACK > 300 && !busy && !DUNLIVE && ovEl.hidden && !hubS && !lootAfter && !apRun) { const b = me(); FSBACK = 0; if (b && !b.inFight && !b.pending && tab === 'combat' && !special) { foesOpen = true; renderSide(); } } } catch (e) { FSBACK = 0; } } /* 29/12 : réouverture immédiate à la fermeture du bilan (avant : sondage toutes les 600 ms → la fiche du cogneur apparaissait un instant) */
setInterval(fsBackTry, 200);
async function startFight(i){
  if (busy) return;
  if (foesOpen) { FSBACK = Date.now(); foesOpen = false; document.body.classList.remove('foes'); } /* 17/12 : la feuille des adversaires (et sa page) se rouvre à la fin du combat */
  if (refreshDay()) refresh();
  const b = me(); if (!b) return; rivalsNow(b); const foe = b.rivals[i];
  if (!foe || b.fights <= 0 || b.pending) return;
  { const fr = raceOf(foe); if (fr !== 'humain' && !wd()['f_' + fr]) { wd()['f_' + fr] = 1; save(); if (!apRun) { busy = true; const go = await raceIntro(foe, fr); busy = false; if (!go) { refresh(); return; } } } }
  const E0 = estimate(b, foe), tier = E0.t, lvl0 = b.lvl, streak0 = b.streak;
  closeOv(); LOG = []; tab = 'combat'; special = null;
  b.fights--; if (!b.ft) b.ft = Date.now(); b.last = null; b.sage = null; stat('fights'); tutoStep(2, 3); save();
  busy = true; refresh(); busy = false;
  skipBtn.disabled = false; hint.textContent = `${b.name} contre ${foe.name}`; speed = baseSpeed;
  const snapA = JSON.parse(JSON.stringify(b)), snapB = JSON.parse(JSON.stringify(foe));
  // le résultat est calculé et sauvegardé AVANT l'animation : recharger la page ne l'annule pas
  const sd = fSeed(), man = false, drv = null; /* 22/12 : plus de mode manuel en duel normal (décision du responsable) */ void manDrvDuel; /* 22/12 : combat manuel aussi pour les combats à jetons de l'écurie */
  let evs = man ? [{ k:'end', win:1, hp:[0, 1], php:[0, 0], uc:[-1, -1] }] : simSeed(b, foe, sd); /* manuel : tant que le combat n'est pas fini, un rechargement compte comme une DÉFAITE (pas de rejeu du meilleur tirage) */
  b.inFight = { A:snapA, foe:snapB, evs, sd, tier, lvl0, streak0, p:E0.p, man:man ? 1 : 0 }; save();
  if (man) { const fe = await fight(b, foe, null, false, drv); if (b.inFight && Array.isArray(fe) && fe.length) { b.inFight.evs = fe; save(); } }
  else await fight(b, foe, evs, true);
  if (!st.roster.includes(b) || !b.inFight) { busy = false; skipBtn.disabled = true; return; } // partie remplacée pendant le combat
  speed = baseSpeed; skipBtn.disabled = true;
  const r = resolveFight(b);
  save(); refresh();
  showToast(r);
  if (r.retired) farewell();
}
// Applique le résultat d'un combat déjà simulé (fin d'animation, ou combat interrompu par un rechargement)
/* 02/01 (adrénaline, lot 3) : « moment fort » d'une victoire, lu dans les événements du combat (aucun calcul de plus) : victoire sur le fil, retournement, coup monstre, ultime décisif */
function keyHl(win){ try { if (!win || !KEYRES) return ''; const k = KEYRES, wn = k.full ? '<small class="keyw">⚠️ Stock de clés plein : les prochaines clés deviendront des ✨</small>' : ''; /* 02/01 : animation à la chute d'une clé + avertissement quand le stock est plein */
  if (k.got || k.sh) setTimeout(() => { try { sfx('rare'); uiBurst('#ffd24a', ['🔑', '✨', '🔑'], 14); } catch (_) {} }, 450);
  if (k.got) return `<div class="perfb hl keyf" role="status"><span class="perfi keyi" aria-hidden="true">🔑</span><span class="perft"><b>Clé du Grand donjon trouvée !</b><small>Ajoutée à ton stock${k.full ? ' (plein)' : ''}</small>${wn}</span></div>`;
  if (k.sh) return `<div class="perfb hl keyf" role="status"><span class="perfi keyi" aria-hidden="true">🔑</span><span class="perft"><b>Clé trouvée : stock plein</b><small>Convertie en +${k.sh} ✨</small></span></div>`;
  return k.full ? `<p class="stkl keyw" title="Ton stock de clés du Grand donjon est plein : une clé trouvée serait convertie en éclats">⚠️ Stock de clés plein : utilise-en une avant d’en trouver d’autres</p>` : `<p class="stkl" title="Une clé du Grand donjon tombe parfois après une victoire ; au plus tard toutes les ${KEYD.pity} victoires sans clé">🔑 Clé garantie dans ${Math.max(1, k.n)} victoire${k.n > 1 ? 's' : ''} au plus</p>`; } catch (_) { return ''; } }
function fightHl(win){ try { if (!win || !lastFight || !lastFight.evs) return ''; const ev = lastFight.evs; let mh = 1, mf = 1, minR = 1, best = 0, crits = 0, ult = false;
  for (const e of ev) { if (e.hp) { mh = Math.max(mh, e.hp[0] || 0); mf = Math.max(mf, e.hp[1] || 0); } }
  for (const e of ev) { if (e.hp && e.hp[0] > 0) minR = Math.min(minR, e.hp[0]/mh); if (e.a === 0 && e.k !== 'burn' && e.k !== 'tox') { const d = (e.h && e.h.dmg) || e.dmg || 0; best = Math.max(best, d); if ((e.h && e.h.crit) || e.crit) crits++; if (e.k === 'ult' || e.ux) ult = true; } }
  const end = ev.at(-1), fin = Math.max(1, Math.round((end.hp && end.hp[0]) || 1)), fr = fin/mh; best = Math.round(best);
  let ic = '', tt = '', sm = '';
  if (fr <= 0.2) { ic = '🔥'; tt = `Victoire sur le fil : ${fin} PV restants`; } else if (minR < 0.25) { ic = '💪'; tt = `Retournement : tombé à ${Math.round(minR*100)} % de PV, et gagné`; } else if (best >= 0.5*mf) { ic = '💥'; tt = `Coup monstre : ${best} dégâts d’un coup`; } else if (ult) { ic = '🌟'; tt = 'Ultime décisif'; }
  if (!tt) return ''; sm = `${best && ic !== '💥' ? 'Meilleur coup ' + best : ''}${crits ? ' · ' + crits + ' critique' + (crits > 1 ? 's' : '') : ''}`.replace(/^ · /, '');
  return `<div class="perfb hl" role="status"><span class="perfi" aria-hidden="true">${ic}</span><span class="perft"><b>${esc(tt)}</b>${sm ? `<small>${esc(sm)}</small>` : ''}</span></div>`; } catch (_) { return ''; } }
function resolveFight(b){
  const { A:snapA, foe, evs, tier, lvl0, streak0, p:pE, auto, sd } = b.inFight; b.inFight = null;
  const end = evs.at(-1), win = end.win === 0;
  lastFight = { A:snapA, B:foe, evs, who:b.name, sd };
  if (win) { b.w++; b.streak = 0; b.ws = (b.ws || 0) + 1; b.bws = Math.max(b.bws || 0, b.ws); stat('wins'); } else { b.l++; if (!foe.jure) b.streak++; b.ws = 0; } // une défaite contre le rival juré ne compte pas pour la retraite
  b.rec = ((b.rec || '') + (win ? 'V' : 'D')).slice(-10);
  const retired = !win && b.streak >= RETN && retZ(b);
  const saved = false; // plus de retraite forcée : la série de défaites n'a plus de conséquence
  let gain = 0, dbl = false, ups = 0, jr = null, blk = [], perfXp = 0;
  if (!retired) {
    const base = end.dbl || end.dr ? Math.ceil(xpGain(b, foe, true)/2) /* 27/12 : égalité à 0 PV = moitié de l'XP de victoire */ : xpGain(b, foe, win), perf = win && base > 0 && foe.lvl >= lvl0 && end.hp[0] >= eff(snapA).hp ? base : 0; // exploit : victoire SANS ÉGRATIGNURE contre un adversaire de ton niveau ou plus = XP DOUBLÉE (un cogneur qui ne perd pas un PV n'est pas à sa place : il monte plus vite) ; s'ajoute à la 1re victoire du jour (×3 au total, pas ×4)
    dbl = win && base > 0 && b.bonus !== today(); if (dbl) b.bonus = today(); perfXp = perf;
    if (base > 0) addRen(fightRen(lvl0, win, foe.lvl > lvl0), win ? 'victoire' : 'combat');
    gain = base + perfXp + (dbl ? base : 0); b.xp += gain; blk = gainUse(b, usageOf(evs, b)); // paliers franchis : affichés dans le bilan
    if (!b.stp && !b.__xp) b.stp = {}; /* 31/12 : un cogneur neuf n'a pas encore de répartition : sans cela stpMig (migration des anciens) plaçait d'office ses points du niveau 2 */
    while (b.lvl < LVMAX && b.xp >= xpNeed(b.lvl)) { b.xp -= xpNeed(b.lvl); b.lvl++; ups++; }
  if (b.lvl >= LVMAX) b.xp = 0;
    if (lvl0 < PROT && b.lvl >= PROT) b.streak = 0; // on entre dans la zone de retraite avec une série vierge
    b.best = Math.max(b.best, b.lvl); milestones(b);
    if (ups) { let e0 = null; try { e0 = eff(b); } catch (_) {} lvGrow(b, lvl0); try { const e1 = eff(b); b.lvGain = e0 ? ['hp', 'str', 'agi', 'spd', 'mag'].map(k => [k, k === 'hp' ? Math.round(e1.hp - e0.hp) : sdv(k, e1[k]) - sdv(k, e0[k])]).filter(x => x[1] > 0) : null; } catch (_) { b.lvGain = null; } if (b.stpa || apRun) stpAutoSpend(b); b.pending = levelChoices(b, st.cards); b.lvq = ups - 1; } // une récompense par niveau gagné ; les statistiques montent seules
    KEYRES = null; if (win && !foe.jure) keyDrop(b, foe);
    if (foe.champ && win) { b.chD = today(); delete b.chF; b.sv = 0; b.pit = Math.max(b.pit | 0, LOOTPIT - 1); st.chV = (st.chV || 0) + 1; } else if (win && !foe.champ) b.sv = (b.sv || 0) + 1;
    if (foe.jure && b.rj) {
      if (win) { b.rj.w++; jr = { win:1, ren:addRen(3*lvl0, `victoire sur ${foe.name}`), w:b.rj.w, n:foe.name };
        if (b.rj.w >= JURE_WINS) { jr.done = 1; jr.ren += addRen(10*lvl0, `${foe.name} est vaincu pour de bon`); b.pit = Math.max(b.pit | 0, LOOTPIT - 1); /* prime : une pièce rare ou mieux garantie + 2 objets (lootJack) */ b.rj = null; st.jv = (st.jv || 0) + 1; } }
      else { b.rj.l++; jr = { win:0, w:b.rj.w, l:b.rj.l, n:foe.name }; }
    }
    rivalsBg(b, () => rvDone(b));
  }
  for (const e of evs) if (e.k === 'combo' && e.a === 0) st.combos[e.n] = 1;
  const sum = fightSummary(evs, b, foe), mx0 = eff(snapA).hp;
  if (retired && xpGain(b, foe, false) > 0) addRen(fightRen(lvl0, false), 'combat');
  checkAch({ fight:true, b, win, foe, tier, lvl0, streak0, points:end.hp[0] > 0 && end.hp[1] > 0, clean:win && end.hp[0] >= mx0, edge:win && end.hp[0] > 0 && end.hp[0] < mx0*0.05 });
  if (!retired) questProgress({ fight:true, b, win, tier, points:end.hp[0] > 0 && end.hp[1] > 0, short:evs.filter(e => ((e.k === 'melee' || e.k === 'wt') && !e.follow) || SFXK[e.k] || e.k === 'smash' || e.k === 'shadow').length <= 8,
    combo:evs.some(e => e.k === 'combo' && e.a === 0), crits:evs.reduce((n, e) => n + (e.k === 'melee' && (e.a ?? 0) === 0 && e.hits ? e.hits.filter(h => h.crit).length : 0), 0) });
  fhAdd(b, { k:auto ? 'a' : 'c', l:lvl0, o:foe.lvl, n:foe.name, w:win ? 1 : 0, p:pE == null ? null : Math.round(100*pE), x:gain });
  let gift = false;
  if (retired) {
    stat('retires'); (st.stats.retLv ||= []).push(b.lvl); retire(b);
  }
  chapCheck();
  let loot = []; // butin : 1 ou 2 objets par victoire sur un adversaire pas trop faible (niveau d'objet = niveau de l'adversaire ± 2), rangés dans le coffre du cogneur
  let lootDue = null; // butin différé : un niveau gagné = d'abord le choix de la carte, ensuite seulement le butin (rien n'est équipé avant)
  if (!retired && win && foe.lvl >= lvl0 - 1) { if (b.pending && !lootAutoOn()) lootDue = foe; else { try { loot = lootGive(b, foe); } catch (err) { console.error(err); } } }
  return { win, tie:!win && !!(end && (end.dbl || end.dr)), gain, dbl, perf:perfXp, foe, ups, retired, saved, gift, b, sum, jr, loot, lootDue, blk, xp0:snapA.xp | 0, l0:snapA.lvl | 0 };
}
// adieu définitif : animation plein écran (touche pour passer), puis suppression
function farewellFx(b){
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'fwx'; d.setAttribute('role', 'status');
    d.innerHTML = `<canvas width="240" height="240"></canvas><div class="fwt"><b>Adieu, ${esc(b.name)}</b><span>${gx(b, 'Il', 'Elle')} quitte l’écurie pour toujours…</span></div>${Array.from({ length:36 }, () => `<i style="left:${Math.round(rnd()*100)}%;--w:${(0.4 + rnd()*2).toFixed(2)}s;--d:${(2 + rnd()*1.6).toFixed(2)}s;--x:${Math.round((rnd() - 0.5)*120)}px"></i>`).join('')}`;
    document.body.append(d); bigPortrait(d.querySelector('canvas'), b);
    let done = false; const end = () => { if (done) return; done = true; d.remove(); res(); };
    d.addEventListener('click', end); setTimeout(end, matchMedia('(prefers-reduced-motion:reduce)').matches ? 1500 : 3800);
  });
}

// ---------- Réincarnation : même cogneur (nom, apparence), retour au niveau 1, renforcé selon le niveau atteint ----------
const RMIN = 50, RDELAY = 7*864e5, sanLv = () => domLv('san'), rBonus = lvl => Math.round(lvl/8);
const fmx = v => String(v).replace('.', ',');
const xpmChip = b => `<span class="xpm" title="XP multipliée par ${fmx(rcXm(b))} (réincarnation) jusqu’à retrouver le niveau record de la vie précédente : ${lifeBest(b)}">⚡ XP ×${fmx(rcXm(b))}<small>jusqu’au niv. ${lifeBest(b)}</small></span>`;
const rcTag = b => b && b.rc ? `<span class="rcn" title="${b.rc} réincarnation${b.rc > 1 ? 's' : ''}">✦${b.rc}</span>` : '';
function rcWhy(b){
  if (b.lvl < RMIN) return `Niveau ${RMIN} requis`;
  const left = (b.rt || 0) + RDELAY - Date.now();
  if (!st.test && left > 0) { const d = Math.ceil(left/864e5); return `Encore ${d} jour${d > 1 ? 's' : ''} avant la prochaine`; }
  return '';
}
// cartes pouvant être gardées : ni familiers, ni ultimes, ni fusions, ni cartes liées à une autre
const rcCards = b => b.sk.filter(id => SK[id] && !isPet(id) && !SK[id].ult && !isFus(id) && !SK[id].need && !SK[id].inn && id !== 'e_orbe').sort((x, y) => rarOf(y) - rarOf(x) || lvOf(b, y) - lvOf(b, x));
function reincarnate(b, keep){
  const i = st.roster.indexOf(b); if (i < 0 || rcWhy(b)) return null;
  const S = sanLv(), lvl0 = b.lvl, B = rBonus(lvl0), race = raceOf(b), no = (RACES[race] || {}).no || []; let RT = 0; // RT : bonus cumulé de toutes les vies
  MKC = true; let f; try { f = bkStart(newFighter(b.name, b.look.fem ? 'f' : 'm', undefined, race)); } finally { MKC = false; }
  const card = S >= 1 && keep && keep.card && b.sk.includes(keep.card) ? keep.card : null, pet = S >= 4 && keep && keep.pet && b.sk.includes(keep.pet) ? keep.pet : null;
  const old = { lv:b.lv || {}, timb:b.timb || {}, qevo:b.qevo || {}, pevo:b.pevo || {}, pimb:b.pimb || {} };
  for (const id of petsOf(b)) if (id !== pet) petStash(b, id); // les autres familiers rejoignent le Chenil
  const nb = Object.assign({}, b, { lvl:1, xp:0, sk:f.sk.slice(), lv:{}, wl:undefined, wp:Object.assign({}, f.wp), wsp:undefined, wsl:undefined, wsx:undefined, wx:undefined, imb:{}, pimb:{}, timb:{}, pevo:{}, qevo:{}, rk:{}, ar:undefined, fus:undefined, evu:undefined, evp:undefined, we:undefined, gear:undefined, pending:null, lvq:0, rivals:null, ws:0, streak:0, noRg:0, hpNow:undefined, gf:undefined, tw:b.tw && b.tw.v ? Object.assign({}, b.tw, { lb:0, cp:0, lp:0 }) : b.tw, // la Tour repart de l'étage 1 à chaque vie (records, titres et Renommée déjà gagnée gardés)
    hp:f.hp + (RT = (b.rbon || 0) + B)*3, rbon:RT, hpb:undefined, xb:S >= 5 ? 1 : 0, rc:(b.rc || 0) + 1, rt:Date.now(), lives:[...(b.lives || []), { lvl:lvl0, date:today(), n:b.sk.length }] });
  for (const q of ['str', 'agi', 'spd']) nb[q] = no.includes(q) ? 0 : f[q] + RT;
  nb.mag = no.includes('mag') ? 0 : f.mag + RT;
  if (card && !nb.sk.includes(card)) {
    nb.sk.push(card); if (hasPot(card)) nb.wp[card] = 0;
    if (S >= 3) { if (old.timb[card] && old.timb[card].f) nb.timb[card] = { f:old.timb[card].f }; if (old.qevo[card] && old.qevo[card].f) nb.qevo[card] = { f:old.qevo[card].f }; }
  }
  if (pet && !nb.sk.includes(pet)) { nb.sk.push(pet); if (old.lv[pet] > 1) nb.lv[pet] = old.lv[pet]; if (b.wp && b.wp[pet] != null) nb.wp[pet] = b.wp[pet]; if (b.wx && b.wx[pet]) nb.wx = { [pet]:b.wx[pet] }; if (old.pevo[pet]) nb.pevo[pet] = old.pevo[pet]; if (old.pimb[pet]) nb.pimb[pet] = old.pimb[pet]; }
  if (!Object.keys(nb.lv).length) delete nb.lv; if (!Object.keys(nb.imb).length) delete nb.imb;
  delete nb.sa; delete nb.rmN; nb.stp = {}; delete nb.stpAu; delete nb.rsN; delete nb.vo; /* 31/12 : les points de stats repartent à zéro avec les niveaux */ /* 22/12 : cartes actives et compteur de retraits repartent à zéro */
  delete nb.rj; delete nb.rivals; // le rival juré d'une vie précédente ne suit pas (audit C6 : « niveau 53 » à 15)
  delete nb.lt; delete nb.lp; // décision D2 : le coffre (armes et pièces, verrouillés compris) et la file d'attente repartent à zéro avec le reste de l'équipement ; les éclats de forge (nb.sh) sont gardés : ils appartiennent à la lignée
  st.roster[i] = prep(nb); cur = i; special = null; tab = 'fiche'; save();
  return nb;
}
// fenêtre de choix avant la réincarnation : renvoie { card, pet } ou null (annulé)
function reincPanel(b){
  return new Promise(res => {
    const S = sanLv(), B = rBonus(b.lvl), cards = rcCards(b), pets = petsOf(b);
    let card = S >= 1 && cards.length ? cards[0] : null, pet = S >= 4 && pets.length ? pets[0] : null;
    const d = document.createElement('div'); d.className = 'rcx'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', `Réincarnation ${de(b.name)}${b.name}`);
    const draw = () => {
      const nG = Object.values(b.gear || {}).filter(g => g && typeof g === 'object').length, nC = lootCnt(b), tot = (b.rbon || 0) + B;
      d.innerHTML = `<div class="rcb"><h2 style="margin:0">✦ Réincarnation</h2>
        <p class="rcsub"><b>${esc(b.name)}</b> · niveau <b>${b.lvl}</b> <span aria-hidden="true">→</span> <b>1</b> · vie n°${(b.rc || 0) + 2}</p>
        <div class="rck"><h3>✔ Tu gardes</h3><ul>
          <li><b>+${B}</b> à chaque statistique et <b>+${B*3} PV</b>, pour toujours${b.rbon ? ` (total <b>+${tot}</b>)` : ''}</li>
          <li>Nom, apparence, victoires et trophées</li>
          <li>✨ Tes <b>éclats de forge</b>${st.sh ? ` (<b>${st.sh}</b>)` : ''} : réserve du joueur, ils restent</li>
          ${S >= 1 ? `<li>🏰 Sanctuaire : <b>${S >= 2 ? 'une carte au choix' : 'ta meilleure carte'}</b>${S >= 4 ? ' et un familier' : ''}${S >= 3 ? ', avec ses évolutions' : ''}</li>` : ''}
          <li class="rcxp">⚡ <b>XP ×${fmx(RCXM[Math.min((b.rc || 0) + 1, RCXM.length - 1)])}</b> à chaque victoire jusqu’au niveau ${Math.max(lifeBest(b), b.lvl)} (ton record) : tu remontes plus vite${(b.rc || 0) + 1 >= RCXM.length - 1 ? ' (maximum)' : ''}</li>
          ${S >= 5 ? '<li>🏰 Sanctuaire : <b>+50 % d’XP</b> jusqu’au niveau 20</li>' : ''}</ul></div>
        <div class="rcl"><h3>✖ Tu perds</h3><ul>
          <li>Cartes, armes et évolutions${S ? ' (sauf ce que garde le Sanctuaire)' : ''}</li>
          <li><b>Arbres d’évolution d’armes</b> : les évolutions débloquées${Object.keys(b.evu || {}).length ? ` (<b>${Object.keys(b.evu).length}</b>)` : ''} repartent de zéro</li>
          <li><b>${nG ? nG + ' pièce' + (nG > 1 ? 's' : '') + ' d’équipement portée' + (nG > 1 ? 's' : '') : 'Ses pièces d’équipement portées'}</b></li>
          <li><b>${nC ? 'Tout son coffre : ' + nC + ' objet' + (nC > 1 ? 's' : '') + ' (armes et pièces, même verrouillés)' : 'Son coffre (vide pour l’instant)'}</b>${lootNP(b) ? ' et le butin en attente' : ''}</li>
          <li>Familiers (ils rejoignent le Chenil)</li></ul>
          ${S ? '' : '<p class="small dim" style="margin:4px 0 0">Un <b>Sanctuaire</b> (Domaine) permet de garder une carte.</p>'}</div>
        <p class="small rcn">${b.lvl >= 50 ? 'Au-delà du niveau 50-60, <b>se réincarner est la voie normale</b> pour progresser.' : ''} ${rcWhy(b) ? '' : `Prochaine possible dans ${RDELAY/864e5} jours.`}</p>
        ${S >= 1 ? `<h3 style="margin:8px 0 4px">Carte gardée${S >= 2 ? ' (au choix)' : ''}</h3><div class="row" style="flex-wrap:wrap;gap:6px">${(S >= 2 ? cards.slice(0, 3) : cards.slice(0, 1)).map(id => `<button type="button" data-rk="${id}" aria-pressed="${card === id}" class="small${card === id ? ' on' : ''}">${ICO[id] || '🃏'} ${esc(SK[id].n)}</button>`).join('') || '<span class="small dim">aucune carte éligible</span>'}</div><p class="small dim" style="margin:4px 0 0">${S >= 3 ? 'Elle garde son premier rang d’évolution.' : 'Elle repart au niveau 1.'}</p>` : ''}
        ${S >= 4 && pets.length ? `<h3 style="margin:8px 0 4px">Familier gardé</h3><div class="row" style="flex-wrap:wrap;gap:6px">${pets.map(id => `<button type="button" data-rp="${id}" aria-pressed="${pet === id}" class="small${pet === id ? ' on' : ''}">${ICO[id] || '🐾'} ${esc(SK[id].n)} niv. ${lvOf(b, id)}</button>`).join('')}</div>` : ''}
        <div class="row" style="gap:8px;margin-top:12px"><button type="button" id="rcno">Annuler</button><button type="button" id="rcgo" class="rcgo" disabled>✦ Se réincarner</button></div></div>`;
      d.querySelectorAll('[data-rk]').forEach(x => x.addEventListener('click', () => { card = x.dataset.rk; draw(); }));
      d.querySelectorAll('[data-rp]').forEach(x => x.addEventListener('click', () => { pet = x.dataset.rp; draw(); }));
      d.querySelector('#rcno').addEventListener('click', () => { d.remove(); res(null); });
      const go = d.querySelector('#rcgo'); setTimeout(() => { go.disabled = false; }, 700);
      const nLk = (b.lt || []).filter(x => typeof lootLocked === 'function' && lootLocked(x)).length; let armed = false; // 21/12 : objets 🔒 perdus = 2ᵉ confirmation
      go.addEventListener('click', () => { if (go.disabled) return; if (nLk && !armed) { armed = true; go.textContent = `⚠️ Confirmer : perdre ${nLk} objet${nLk > 1 ? 's' : ''} 🔒`; go.style.background = '#a8321f'; return; } d.remove(); res({ card, pet }); });
    };
    draw(); document.body.append(d);
  });
}
// animation plein écran : la lumière enveloppe le cogneur, il s'efface, puis renaît plus petit (touche pour passer)
function rebirthFx(b, n){
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'rbx'; d.setAttribute('role', 'status');
    d.innerHTML = `<div class="rbxr"></div><div class="rbxr r2"></div><div class="rbxr r3"></div><canvas width="240" height="240"></canvas><div class="rbxt"><b class="t1">${esc(b.name)} quitte cette vie…</b><b class="t2">…et renaît ✦${n}</b></div>${Array.from({ length:30 }, () => `<i style="left:${Math.round(rnd()*100)}%;--w:${(rnd()*2.4).toFixed(2)}s;--d:${(1.8 + rnd()*1.6).toFixed(2)}s"></i>`).join('')}`;
    document.body.append(d); bigPortrait(d.querySelector('canvas'), b);
    let done = false; const end = () => { if (done) return; done = true; d.remove(); res(); };
    d.addEventListener('click', end); setTimeout(end, matchMedia('(prefers-reduced-motion:reduce)').matches ? 1500 : 5200);
  });
}
async function doReincarnate(b){
  if (busy || rcWhy(b)) return;
  if (b.pending && (!Array.isArray(b.pending) || b.pending.length)) { toast('Choisis d’abord ta récompense de niveau en attente.'); return; }
  const k = await reincPanel(b); if (!k) return;
  await rebirthFx(b, (b.rc || 0) + 1);
  const nb = reincarnate(b, k); if (!nb) return;
  chapCheck();
  refresh(); toast(`✦ ${nb.name} renaît (vie n°${nb.rc + 1}) : +${nb.rbon} à chaque statistique en tout.`);
}
// ---------- Apothéose : un cogneur de niveau 100 entre dans la légende ; ses vies deviennent des points de Paragon (arbre de l'écurie) ----------
const PAR = [
  { id:'ren', i:'👑', n:'Prestige', d:'+5 % de Renommée gagnée par rang', max:5, cost:[1, 2, 3, 4, 5] },
  { id:'xp', i:'📖', n:'Ferveur', d:'+1 XP par victoire pour les cogneurs sous le niveau 30', max:2, cost:[2, 4] },
  { id:'tw', i:'🗼', n:'Assaut', d:'+1 ascension de la Tour par semaine et par cogneur', max:2, cost:[3, 6] }
];
const parPts = b => 3 + 2*(b.rc || 0), parLeft = () => (st.par && st.par.pts) || 0;
const parBuy = id => { const d = PAR.find(x => x.id === id), r = parRk(id); if (!d || r >= d.max || parLeft() < d.cost[r]) return false; st.par.pts -= d.cost[r]; st.par.buy = Object.assign({}, st.par.buy, { [id]:r + 1 }); save(); return true; };
// il n'y a plus de coffre d'écurie : les pièces portées et le coffre d'un cogneur qui part (apothéose, départ, suppression) partent avec lui
function gearBack(b){ if (b) lootRetire(b); }
function apotheose(b){
  const i = st.roster.indexOf(b); if (i < 0 || b.lvl < LVMAX) return;
  const pts = parPts(b); st.par = Object.assign({ pts:0, buy:{}, n:0 }, st.par); st.par.pts += pts; st.par.n++;
  st.pantheon.unshift({ name:b.name, look:b.look, lvl:b.lvl, best:b.best, w:b.w, l:b.l, bws:b.bws || 0, tro:b.tro || 0, troW:b.troW || 0, troE:b.troE || 0, troC:b.troC || [], enduBest:b.enduBest || 0, sk:b.sk.slice(), lv:b.lv, hp:b.hp, str:b.str, agi:b.agi, spd:b.spd, mag:b.mag, date:today(), rc:b.rc || 0, leg:1, tw:b.tw });
  gearBack(b); st.roster.splice(i, 1); cur = 0; legSel = -1; legPicks = []; special = null; tab = 'combat';
  addRen(3000, `Apothéose ${de(b.name)}${b.name}`); stat('legends'); save(); refresh(); if (!st.roster.length) demoLoop();
  toast(`🌟 ${b.name} entre dans la légende : +${pts} point${pts > 1 ? 's' : ''} de Paragon.`);
  return pts;
}
const parHtml = () => !(st.par && (st.par.n || st.par.pts)) ? '' : `<div class="box"><h3 style="margin:0 0 4px">🌟 Paragon <span class="small dim">· ${st.par.n || 0} légende${st.par.n > 1 ? 's' : ''} · <b>${parLeft()}</b> point${parLeft() > 1 ? 's' : ''}</span></h3>${PAR.map(d => { const r = parRk(d.id), full = r >= d.max, c = full ? 0 : d.cost[r]; return `<div class="row sp" style="gap:8px;margin:6px 0"><span class="small"><b>${d.i} ${d.n}</b> ${'●'.repeat(r)}${'○'.repeat(d.max - r)}<br><span class="dim">${d.d}</span></span><button type="button" class="small" data-par="${d.id}"${full || parLeft() < c ? ' disabled' : ''}>${full ? 'Max' : `${c} pt${c > 1 ? 's' : ''}`}</button></div>`; }).join('')}</div>`;
// suppression volontaire (cogneur dans une impasse) : une trace au Panthéon, mais ni héritage ni Renommée ; la place est libérée
function deleteFighter(b){
  const i = st.roster.indexOf(b); if (i < 0) return;
  st.pantheon.unshift({ name:b.name, look:b.look, lvl:b.lvl, best:b.best, w:b.w, l:b.l, bws:b.bws || 0, tro:b.tro || 0, troW:b.troW || 0, troE:b.troE || 0, troC:b.troC || [], enduBest:b.enduBest || 0, sk:b.sk.slice(), lv:b.lv, hp:b.hp, str:b.str, agi:b.agi, spd:b.spd, mag:b.mag, date:today(), heir:b.heir, del:1 }); // trace au Panthéon, marquée « supprimé »
  gearBack(b); st.roster.splice(i, 1); cur = 0; legSel = -1; legPicks = []; special = null; tab = 'combat'; save(); refresh(); if (!st.roster.length) demoLoop();
}
function retire(b){
  st.pantheon.unshift({ name:b.name, look:b.look, lvl:b.lvl, best:b.best, w:b.w, l:b.l, bws:b.bws || 0, tro:b.tro || 0, troW:b.troW || 0, troE:b.troE || 0, troC:b.troC || [], enduBest:b.enduBest || 0, sk:b.sk.slice(), lv:b.lv, hp:b.hp, str:b.str, agi:b.agi, spd:b.spd, mag:b.mag, date:today(), heir:b.heir });
  const ri = st.roster.indexOf(b); if (ri >= 0) { lootRetire(b); st.roster.splice(ri, 1); } cur = 0; legSel = -1; legPicks = [];
  if (b.lvl >= 10) unlock('jub'); if (b.w >= 100) unlock('c100');
  addRen((b.best || b.lvl)*5, `départ ${de(b.name)}${b.name}`);
}
async function farewell(){
  const s = fs[0]; if (!s) return;
  await wait(300); banner('Adieux de ' + s.f.name, '#f2b33d');
  await anim(1400, u => { s.alpha = 1 - u; if (rnd() < 0.7) part({ x:s.x + (rnd()-0.5)*90, y:s.y - rnd()*40, vx:(rnd()-0.5)*0.6, vy:-1.5 - rnd()*1.5, size:3, max:1200, kind:'spark', drag:0.99 }); });
}
function wNote(b, o){
  if (hasHands(b)) { const hs = handsUsed(b), n = o && o.rep ? (SK[o.id] && SK[o.id].evo === o.rep ? `<b>Évolution ${esc(dDe(wN(o.rep, wq(b, o.rep))))}</b> : elle en garde le niveau, la qualité et l’imprégnation.` : `<b>Remplace ${esc(isWpn(o.rep) ? wN(o.rep, wq(b, o.rep)) : SK[o.rep].n)}</b> (niv. ${lvOf(b, o.rep)}) : elle part au râtelier (fiche, Compétences) et garde son niveau, sa qualité et son imprégnation (tu peux aussi ranger la nouvelle à sa place).${weaponsOf(b).filter(k => k !== o.rep).length ? ' Tu gardes : ' + weaponsOf(b).filter(k => k !== o.rep).map(k => esc(wN(k, wq(b, k)))).join(', ') + '.' : ''}`) : `Occupe ${handsOf(o.id) > 1 ? 'les deux mains' : 'une main'}.`;
    return `<span class="wn">${n} Tes mains : ${hs}/2 utilisées. ${handsOf(o.id) > 1 && isFist(o.id) ? 'Une paire de poings : les deux mains, deux coups' : handsOf(o.id) > 1 ? `Arme à deux mains : un seul coup, mais ×${W2KT} plus fort` : 'Deux armes à une main frappent toutes les deux, l’une après l’autre'}. Une arme à deux mains demande 6 niveaux avant d’évoluer (3 pour une main), mais ses bonus valent le double.</span>`; }
  const ws = weaponsOf(b);
  if (!ws.length) return `<span class="wn">Ta première arme : elle remplace les mains nues.</span>`;
  return `<span class="wn">S’ajoute à tes armes, rien n’est remplacé. À chaque attaque, ton cogneur en prend une au hasard. Bonus Arsenal : +1 dégât sur tous tes coups.</span>
    <span class="wn dim wnl">Tu as : ${ws.map(w => `${esc(wN(w, wq(b, w)))} (${wLine(w)})`).join(' · ')}</span><span class="wn dim wns">Tu as : ${ws.map(w => esc(SK[w].n)).join(', ')}</span>`;
}
// carte d'amélioration : niveau actuel → suivant, « MAX » en or si le niveau visé est le plafond de l'objet
function upChip(b, o){
  const x = o.st ? (isPet(o.id) ? (b.kn || []) : (b.ar || [])).find(y => y.id === o.id) : null, f = x ? stoFighter(x) : b;
  if (!f || !hasLv(o.id)) return '';
  const from = o.from || o.to - 1, g = Object.assign({}, f, { lv:Object.assign({}, f.lv, { [o.id]:o.to }), sk:f.sk.includes(o.id) ? f.sk : f.sk.concat(o.id) });
  return `<span class="ks"><span class="sr-only">niveau ${from} puis ${o.to}${lvFull(g, o.id) ? ', maximum' : ''}</span><span class="lva" aria-hidden="true">niv. ${from} →</span>${lvB(g, o.id, { q:1 })}</span>`;
}
const petFullFor = (b, o) => o.t === 'sk' && isPet(o.id) && st.roster.includes(b) && petsOf(b).length >= petCap(b);
/* Catégorie visuelle d'une carte de récompense : repérable d'un coup d'œil (étiquette + liseré de couleur) */
const OCAT = { cls:['🎓', 'Classe', '#c58aff'], sup:['🤝', 'Soutien', '#ff8fc8'], arme:['🗡️', 'Arme', '#f0a63a'], sort:['✨', 'Sort', '#5ab4ff'], tech:['⚔️', 'Technique', '#ff7f5f'], passif:['🛡️', 'Passif', '#5fd68f'], pet:['🐾', 'Familier', '#3fd0c4'], boost:['💪', 'Booster', '#e6c04a'], ult:['🌟', 'Ultime', '#ff5f95'], evo:['🧬', 'Évolution', '#c77dff'], mast:['🎖️', 'Maîtrise', '#ffd66b'], up:['⬆️', 'Amélioration', '#8fb0d8'], renf:['💠', 'Renfort', '#7fc8ff'], stat:['📊', 'Statistique', '#b9b3c4'], gear:['🧥', 'Équipement', '#9fb6cf'] };
function ocatOf(o){
  if (o.t === 'xs') return 'sup';
  if (o.t === 'gear') return 'gear'; if (o.t === 'st' || o.t === 'st2') return 'stat'; if (o.t === 'grk') return 'mast';
  if (o.t === 'qev' || o.t === 'pev' || o.t === 'tev' || o.t === 'wev') return 'evo'; if (o.t === 'wq' || o.t === 'sq' || o.t === 'pq' || o.t === 'pa' || o.t === 'up') return 'up';
  if (o.t === 'boost') return 'renf'; if (o.t === 'ult') return 'ult'; const v = o.id && SK[o.id]; if (!v) return 'stat';
  if (v.cls) return 'cls'; if (v.evo) return 'evo'; if (isPet(o.id)) return 'pet'; if (isWpn(o.id) || o.id === 'bouclier' || v.alias === 'bouclier') return 'arme'; if (v.ult) return 'ult';
  return v.k === 'Sort' ? 'sort' : v.k === 'Technique' ? 'tech' : v.k === 'Passif' ? 'passif' : v.k === 'Booster' ? 'boost' : v.k === 'Animal' ? 'pet' : 'stat'; }
/* gain RÉEL d'une carte de statistique pour CE cogneur : total après − total avant (multiplicateurs de passifs, d'équipement et de panoplies compris), comme dans « Force 7 → 10 » ; v = gain de base de la carte */
function statGains(b, o){
  const ks = o.t === 'st' ? [o.s] : o.s, vs = o.t === 'st' ? [o.v] : o.v, c = Object.assign({}, b, { sk:b.sk.slice(), lv:Object.assign({}, b.lv || {}), gear:Object.assign({}, b.gear), ar:(b.ar || []).slice(), kn:(b.kn || []).slice() }), P0 = statParts(b); apply(c, o); const P1 = statParts(c);
  return ks.map((k, i) => ({ k, base:vs[i], real:P1[k].total - P0[k].total }));
}
/* nom d'un choix pour le journal : pour une carte de stat, le gain RÉEL (comme sur la carte) ; à appeler AVANT apply(b, o) */
function pickName(b, o){ try { if (o && (o.t === 'st' || o.t === 'st2')) return statGains(b, o).map(x => `+${sdv(x.k, x.real)} ${STATN[x.k]}`).join(' · '); } catch (e) {} return cardInfo(o).n; }
/* 02/01 (responsable) : ✔/✖ « adaptée à ton arme » et ★ CONSEILLÉE sur les cartes d'un choix de niveau. Critères VISIBLES, sans simulation : technique/compétence compatible avec l'arme portée (+2), sort dont l'élément est déjà dans ton deck (+1 par sort, 2 au plus) ; jamais sur une carte endormie ou verrouillée ; une seule carte, seulement si elle devance nettement les autres ; le tirage des offres reste aléatoire. */
const ADVI = { b:null, i:-1, why:'' };
function fitPill(b, o){ try { if (!o || o.t !== 'sk' || !o.id || !(WT[o.id] || MSKF[o.id]) || !st.roster.includes(b)) return ''; if (actDormantW(b, o.id)) return ''; return '<span class="ohd fitok" title="Cette technique se lance avec l’arme que tu portes">✔ Ton arme</span>'; } catch (_) { return ''; } }
/* 02/01 (simulation 11 + décision du responsable) : la ★ suit le STYLE RÉEL du cogneur : 'mag' (Magie ≫ stat de son arme), 'mar' (stat d'arme ≫ Magie), 'def' (beaucoup de points en Vie ou bouclier), sinon 'hyb' ; jamais sur une carte endormie ni sur une carte qui irait à l'inventaire faute de place (sauf si elle en remplacerait une nettement plus faible : non géré, pas de ★) ; la raison est écrite sur la pastille */
function advAxis(b){ try { const E = eff(b), w = weaponsOf(b).find(x => SK[x] && SK[x].dmg), wk = w ? (wStatOf(w) === 'mag' ? 'mag' : wStatOf(w)) : 'str', wv = wk === 'mag' ? E.mag : (E[wk] || E.str), m = E.mag; let fr = null; try { fr = stpFrac(b); } catch (_) {} const nd = b.sk.filter(k => { try { const r = startRole(k); return r && (r[1] === 'Défense' || r[1] === 'Survie') && !(WT[k] || MSKF[k] || FUSD[k]); } catch (_) { return false; } }).length; if ((fr && fr.hp >= 0.4) || b.sk.includes('bouclier') || nd >= 3) return 'def'; if (m > wv*1.25) return 'mag'; if (wv > m*1.25) return 'mar'; return 'hyb'; } catch (_) { return 'hyb'; } }
function advScore(b, o){ try { if (!o || o.t !== 'sk' || !o.id || !SK[o.id] || b.sk.includes(o.id)) return null; if (actDormant(b, o.id)) return { sc:-5, why:'' }; const ax = advAxis(b), act = typeof isAct === 'function' && isAct(o.id); if (act && actFull(b, o.id)) return { sc:-3, why:'' }; let sc = 0; const why = [];
    if (WT[o.id] || MSKF[o.id]) { if (ax === 'mar' || ax === 'hyb') { sc += 2; why.push('ton arme'); } }
    else if (FUSD[o.id] && actKind(o.id) === 's') { if (ax !== 'mar') { const e = spElOf(o.id); if (e) { const n = actEquipped(b).filter(k => k !== o.id && actKind(k) === 's' && spElOf(k) === e).length; if (n) { sc += Math.min(2, n); why.push('même élément ×' + n); } } } }
    else if (ax === 'def') { const r = startRole(o.id); if (r && (r[1] === 'Défense' || r[1] === 'Survie')) { sc += 2; why.push('défense'); } }
    return { sc, why:why.join(' · ') }; } catch (_) { return null; } }
function advSet(b){ ADVI.b = b; ADVI.i = -1; ADVI.why = ''; try { if (!st.roster.includes(b)) return; const P = b.pending || []; if (P.length < 2) return; const S = P.map(o => advScore(b, o)), v = S.map(x => x ? x.sc : -9), best = Math.max(...v); if (best < 2 || v.filter(x => x === best).length > 1) return; const k = v.indexOf(best); ADVI.i = k; ADVI.why = S[k].why; } catch (_) {} }
/* 19/12 : pastille « Dans ton style » = la carte renforce le style de combat actuel du cogneur (aiStyle, déduit de ses cartes) ; simple repère de cohérence, PAS un classement de puissance */
function styleFit(b, o, inner){
  try {
    if (!inner && b.pending && b.pending.length > 1 && b.pending.every(x => styleFit(b, x, 1))) return ''; /* 31/12 (test joueur) : la pastille ne s'affiche que si elle DÉPARTAGE les cartes (si les 3 sont « dans ton style », elle ne sert à rien) */
    if (o && o.t === 'sk' && o.id && typeof actDormantW === 'function' && actDormantW(b, o.id)) return ''; /* 02/01 : pas de « dans ton style » sur une technique endormie */
    const st = aiStyle(b); if (!st || !AIST[st]) return '';
    const ock = ocatOf(o), wpn = ock === 'arme' || o.t === 'wq' || o.t === 'wev' || !!(o.id && typeof WT !== 'undefined' && WT[o.id]);
    const sp = !wpn && o.t !== 'pet' && !isPet(o.id || '') && cardEls(o).length > 0, pa = !wpn && o.id && SK[o.id] && SK[o.id].k === 'Passif' && (synTags(o.id).length > 0 || descTags(o.id).length > 0);
    const ok = st === 'agr' ? wpn : st === 'tac' ? (sp || pa) : (cardEls(o).length > 0 || pa);
    if (!ok) return '';
    const A = AIST[st]; return `<span class="stl" title="Style de combat ${A.n} : ${esc(A.d)}">🧭 Dans ton style · ${A.n}</span>`;
  } catch (_) { return ''; }
}
/* 22/12 : plafond de cartes actives — dire où va la carte (équipée / inventaire), et pour une amélioration de rareté si la carte concernée est équipée ou en inventaire */
const STNm = { hp:'Vie', str:'Force', agi:'Agilité', spd:'Vitesse', mag:'Magie' };
function reqReach(b, id){ const q = reqInfo(b, id); if (!q || q.ok) return true; const p = stpPend(b); if (!p) return false; const ks = Object.keys(q.miss), tot = ks.reduce((n, k) => n + (q.miss[k][0] - q.miss[k][1]), 0), d = Object.assign({}, b.stp || {}); for (const k of ks) d[k] = (d[k] || 0) + Math.ceil(p*(q.miss[k][0] - q.miss[k][1])/Math.max(1, tot)); return reqAt(b, d, q.r); }
function reqPill(b, o){ try { if (!o || o.t !== 'sk' || !o.id || !st.roster.includes(b)) return ''; const q = reqInfo(b, o.id); if (!q) return ''; const txt = Object.keys(q.r).map(k => `${STNm[k]} ${sdv(k, q.r[k])}`).join(' + '), SIC = { hp:'❤️', str:'💪', agi:'🐱', spd:'💨', mag:'🔮' };
  if (q.ok) return Object.keys(q.r).map(k => `<span class="ohd oreq ok" title="Prérequis rempli : ${STNm[k]} ${sdv(k, q.r[k])} (total : points, équipement, boosters)"><i aria-hidden="true">${SIC[k]}</i> ${sdv(k, q.r[k])}</span>`).join('');
  const have = Object.keys(q.miss).map(k => `${STNm[k]} ${sdv(k, q.miss[k][1])}`).join(', '), pend = stpPend(b), reach = reqReach(b, o.id);
  return Object.keys(q.miss).map(k => `<span class="ohd oreq no" title="Prérequis : ${STNm[k]} ${sdv(k, q.r[k])} (tu as ${sdv(k, q.miss[k][1])}${reach && pend ? ' · atteignable avec tes ' + pend + ' points' : ''}). La carte reste en 🎒 inventaire, grisée, tant que tes stats totales (points, équipement, boosters) ne suffisent pas."><i aria-hidden="true">${SIC[k]}</i> <b>${sdv(k, q.miss[k][1])}</b>/${sdv(k, q.r[k])}</span>`).join('') + Object.keys(q.r).filter(k => !q.miss[k]).map(k => `<span class="ohd oreq ok" title="Prérequis rempli"><i aria-hidden="true">${SIC[k]}</i> ${sdv(k, q.r[k])}</span>`).join(''); } catch (_) { return ''; } }
/* 1/1 : nom de carte toujours lisible sur fond sombre (couleur éclaircie si elle est trop sombre : « Faon soigneur » brun sur bleu nuit) */
const readCol = hx => { const m = /^#([0-9a-f]{6})$/i.exec(hx || ''); if (!m) return hx; let [r, g, bl] = [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16)); const lum = (0.2126*r + 0.7152*g + 0.0722*bl)/255; if (lum >= 0.7) return hx; const t = Math.min(0.8, (0.7 - lum)/(1 - lum) + 0.08); const f = v => Math.round(v + (255 - v)*t); return '#' + [f(r), f(g), f(bl)].map(v => v.toString(16).padStart(2, '0')).join(''); };
function slotPill(b, o){ const r = reqPill(b, o); if (r.includes('oreq no')) { const w = (o && o.id && o.t === 'sk' && actDormantW(b, o.id)) ? slotPill0(b, o) : ''; return r + (w ? w.replace('🎒', '⚔️') : '') + '<span class="ohd osl inv" title="Dès que tes stats suffisent, la carte rejoint ta barre">🎒</span>'; } return r + slotPill0(b, o); }
function slotPill0(b, o){ try { if (o && o.id && o.t === 'sk' && actDormantW(b, o.id)) return '<span class="ohd fitno" title="Tu n’as pas d’arme de cette famille' + (MSKF[o.id] ? ' (' + mskNames(o.id) + ')' : '') + ' : la carte reste à l’inventaire (grisée) jusqu’à ce que tu en portes une. Il faut ' + (WT[o.id] && WCS[WT[o.id].fam] ? 'une ' + WCS[WT[o.id].fam] + (WTU.on && WT[o.id].rar > WTU.rmax ? ' ou une arme de ' + ({ str:'Force', agi:'Agilité', spd:'Vitesse' })[WTU.fs[WT[o.id].fam]] : '') : MSKF[o.id] ? 'une arme ' + MSKF[o.id].map(x => ({ lg:'légère', tr:'tranchante', co:'contondante', pe:'perforante', di:'à distance', sp:'souple' })[x] || x).join(' / ') : 'une arme') + '">✖ Pas ton arme · ' + (() => { const FI = { tr:'⚔️', lg:'🗡️', co:'🔨', pe:'🔱', di:'🏹', sp:'⛓️' }, fams = WT[o.id] ? [WT[o.id].fam] : (MSKF[o.id] || []); return '<span class="fwi">' + (fams.map(f => FI[f] || '⚔️').join('') || '⚔️') + '</span> <span class="fwn">' + (fams.map(f => ({ tr:'tranchante', lg:'légère', co:'contondante', pe:'perforante', di:'à distance', sp:'souple' })[f] || '').filter(Boolean).join(' / ') ? 'arme ' + fams.map(f => ({ tr:'tranchante', lg:'légère', co:'contondante', pe:'perforante', di:'à distance', sp:'souple' })[f] || '').filter(Boolean).join(' / ') : '') + '</span>'; })() + '</span>'; if (PCAP.on && b && st.roster.includes(b) && o && o.id && o.t === 'sk' && !o.rep && isPas(o.id) && !b.sk.includes(o.id)) { const n = pasEquipped(b).length; return n >= pasCap(b) ? `<span class="ohd osl inv" title="Tu portes déjà ${pasCap(b)} passifs : tu choisiras de remplacer l’un d’eux ou de mettre celui-ci en réserve">🛡️ Plein ${n}/${pasCap(b)} → ton choix</span>` : `<span class="ohd osl eq" title="Place libre : le passif sera équipé tout de suite">🛡️ <span class="pw">Équipé </span>${n + 1}/${pasCap(b)}</span>`; } if (!ACTCAP.on || !b || !st.roster.includes(b) || !o || !o.id || !isAct(o.id)) return ''; const sp1 = ACTCAP.split && !ACTCAP.pool, eq = sp1 ? actEquipped(b).filter(x => actKind(x) === actKind(o.id)) : actEquipped(b), N = sp1 ? actCapK(b, actKind(o.id)) : actCap(b); /* 31/12 : réserve commune de 11 : un seul compteur (avant /11 pour les sorts, /10 puis /9 pour les techniques) */
  if (o.t === 'sk' && !o.rep && !b.sk.includes(o.id)) return eq.length >= N ? `<span class="ohd osl inv" title="Tes ${N} emplacements de cartes actives sont pleins : la carte ira à l’inventaire (tu pourras l’équiper en rangeant une autre)">🃏 ${eq.length}/${N} ➜ 🎒</span>` : `<span class="ohd osl eq" title="Emplacement libre : la carte sera équipée">🃏 ${eq.length + 1}/${N}</span>`;
  if (['sq', 'up', 'pa'].includes(o.t) && b.sk.includes(o.id)) return eq.includes(o.id) ? `<span class="ohd osl eq" title="La carte à améliorer est équipée">✔ Équipée</span>` : `<span class="ohd osl inv" title="La carte à améliorer est dans ton inventaire (non équipée)">🎒 En inventaire</span>`; } catch (_) {} return ''; }

/* 23/12 : dégâts « base (+bonus) » sur les cartes de récompense : base = part fixe de la carte, bonus = part qui vient de ta Force / ta Magie (même formule que le combat, ÷ le facteur de durée des combats). Estimation au rang et à la rareté proposés. */
/* 02/01 (retour du responsable : 3 sorts de glace = 3 flocons) : petite pastille d'EFFET dans le coin de l'icône d'un sort (le 1er effet distinctif : usage unique, épines, armure, soin, tour perdu, étourdissement, zone, affaiblissement, poison, brûlure, gel) */
const EFB = [['once', '1️⃣', 'Une fois par combat'], ['th', '🌵', 'Épines'], ['ar', '🛡️', 'Armure'], ['lh', '💚', 'Vol de vie / soin'], ['hd', '⏳', 'Fait perdre un tour'], ['sn', '💫', 'Peut étourdir'], ['wt', '⬇️', 'Affaiblit'], ['zn', '👥', 'Toute l’équipe adverse'], ['tx', '☠️', 'Poison'], ['bn', '🔥', 'Brûlure'], ['fz', '🧊', 'Gel']];
function effBadge(id){ try { const f = FUSD[id]; if (!f) return ''; for (const [k, ic, t] of EFB) if (f[k]) { if (ICO[id] && ICO[id].includes(ic)) continue; return `<i class="oib" title="${t}">${ic}</i>`; } } catch (_) {} return ''; }
function dmgSplit(b, o){
  try {
    if (!(o.t === 'sk' || o.t === 'wev') || !o.id || !SK[o.id]) return null;
    const id = o.id, dv = ttkDiv((b && b.lvl) || 1), q = o.q; o.__ref = null;
    const c = Object.assign({}, b, { sk:b.sk.includes(id) ? b.sk : b.sk.concat(id), lv:Object.assign({}, b.lv, b.lv && b.lv[id] ? {} : { [id]:o.lv || 1 }), sq:q != null ? Object.assign({}, b.sq, { [id]:q }) : b.sq, wq:isWpn(id) && q != null ? Object.assign({}, b.wq, { [id]:q }) : b.wq });
    const E = eff(c), a = { f:c, s:E }, rd = v => Math.round(v*10)/10, f1 = v => fr(rd(v), 1);
    let base, bonus, stat;
    if (isPet(id) && o.t === 'sk') {
      const L = Math.max(1, o.lv || 1), q = petStats(c, id, L), tot = q.d0 + q.bd, k = tot > 0 ? q.dmg/tot/dv : 0;
      stat = q.mag ? 'Magie' : 'Force'; base = q.d0*k; bonus = q.bd*k;
    } else if (FUSD[id] && FUSD[id].c != null && FUSD[id].k != null) {
      const F0 = FUSD[id], m = spx(a)*upv(c, id)*(F0.zn ? 1 + (F0.zk || 0.3) : 1)*elRamp(F0, a)*spSetM(a, id)/dv; /* 31/12 : comme en combat (courbe de puissance par sort, panoplie de sorts) */
      const martial = !!F0.ms; stat = F0.hy ? (({ str:'Force', agi:'Agilité', spd:'Vitesse', mag:'Magie' }[msKey(c)] || 'Force') + ' et Magie') : martial ? ({ str:'Force', agi:'Agilité', spd:'Vitesse', mag:'Magie' }[msKey(c)] || 'Force') : ((RACES[raceOf(c)] || {}).sp === 'str' ? 'Force' : 'Magie');
      base = F0.c*m; bonus = spwM(a, F0)*F0.k*m;
    } else if ({ feu:[5, 0.9], givre:[GIVP.a, GIVP.k], eclair:[7, 1.1], poison:[3, 0.5], meteore:[12, 1.4], bombe:[9, 1.2] }[id]) {
      const [a0, k0] = { feu:[5, 0.9], givre:[GIVP.a, GIVP.k], eclair:[7, 1.1], poison:[3, 0.5], meteore:[12, 1.4], bombe:[9, 1.2] }[id], m = upv(c, id)/dv;
      stat = (RACES[raceOf(c)] || {}).sp === 'str' ? 'Force' : 'Magie'; base = a0*m; bonus = spwOf(c, E)*k0*m;
    } else if (isWpn(id) && SK[id].dmg) {
      const mt = (c.sk.includes('maitre') ? upv(c, 'maitre') : 1)*fmOf(a), k = (twoH(c, id) ? W2K : 1)*hitLv(c.lvl || 1)/dv, st = atwW(a, id);
      stat = STNm[wStatOf(id)] || 'Force'; base = (3 + wDmg(c, id)*mt)*k; bonus = (st*1.2 + arsenal(c))*k;
    } else if (WT[id]) {
      let fw = weaponsOf(c).filter(w => wtFits(w, id)), w = fw[0], ref = null; if (!w) { const fm = WCM[WT[id].fam] || WT[id].fam, rw = { tr:'epee', lg:'dague', co:'gourdin', pe:'lance', di:'arc', sp:'fleau' }[fm]; if (!rw || !SK[rw]) return null; c.sk = c.sk.concat(rw); c.wq = Object.assign({}, c.wq, { [rw]:0 }); w = rw; ref = SK[rw].n; } /* 02/01 (retour du responsable : techniques d'un trident sans dégâts chiffrés) : sans arme de sa famille la technique montre quand même ses dégâts, calculés avec une arme de référence commune, marqués « ~ » */
      const mt = (c.sk.includes('maitre') ? upv(c, 'maitre') : 1)*fmOf(a), k = (twoH(c, w) ? W2K : 1)*hitLv(c.lvl || 1)/dv*upv(c, id)*wtMod(c, id).dm*wtQ(c)*wtMf(c)*(1 + bst(c, 'wk')); /* 31/12 : facteur de Force, qualité et ×3 des techniques comme en combat */
      stat = STNm[wStatOf(w)] || 'Force'; base = (3 + wDmg(c, w)*mt)*k; bonus = (atwW(a, w)*1.2 + arsenal(c))*k; if (ref) { const r = { base:rd(base), bonus:rd(bonus), stat }; r.refW = ref; o.__ref = ref; }
    } else return null;
    if (!(base > 0)) return null;
    return { base:rd(base), bonus:rd(bonus), stat, h:`<span class="dmgp" title="${o.__ref ? `Tu n’as pas d’arme de cette famille : estimation avec une arme de référence (${o.__ref}). ` : ''}Dégâts d’un coup, estimés à ton niveau : la part fixe de la carte (${f1(base)}) et ce qu’y ajoute ta ${stat} (+${f1(bonus)}). Dégâts par coup à ton niveau, sans esquive ni critique ni bonus de ton build (passifs, spécialisation).">💥 ${o.__ref ? '~' : ''}<b>${f1(base)}</b>${bonus >= 0.05 ? ` <b class="dmx dmx-${({ Force:'f', Agilité:'a', Vitesse:'v', Magie:'m' })[stat] || 'h'}">(+${f1(bonus)} ${({ Force:'💪', Agilité:'🐱', Vitesse:'💨', Magie:'🔮', 'Force et Magie':'💪🔮' })[stat] || '🔮'})</b>` : ''}</span>` };
  } catch (_) { return null; }
}
function cardHtml(b, o, i){
  const c = cardInfo(o), cb = o.t === 'sk' ? comboFor(b, o.id) : [], R = c.r >= 0 ? RAR[c.r] : null, rx = rxFor(b, cardEls(o));
  if (o.t === 'st' || o.t === 'st2') { const g = statGains(b, o), dif = g.filter(x => sdv(x.k, x.real) !== sdv(x.k, x.base)); c.n = g.map(x => `+${sdv(x.k, x.real)} ${STATN[x.k]}`).join(' · '); c.d = ''; c.mxh = dif.map(x => `<span class="mxr" title="Gain de base ➜ gain réel (multiplicateurs de tes cartes)">${g.length > 1 ? `<small class="mxs">${STATN[x.k]}</small>` : ''}<i class="mxp av" style="--rc:#c9b08a">+${sdv(x.k, x.base)}</i><em aria-hidden="true">➜</em><i class="mxp ap" style="--rc:#d9a441">+${sdv(x.k, x.real)}</i></span>`).join(''); } /* le chiffre annoncé est le gain réel ; l'écart avec la base vient des multiplicateurs */
  if (c.d && (o.t === 'qev' || o.t === 'pev' || o.t === 'tev' || o.t === 'wev' || o.t === 'grk' || (o.t === 'sk' && SK[o.id] && SK[o.id].evo && !isWpn(o.id)))) { c.dpl = dPills(c.d); c.d = ''; }
  if (o.t === 'sk' && o.id && typeof RPX !== 'undefined' && (RPX[o.id] || (typeof PVXT !== 'undefined' && PVXT[o.id]))) { try { const t = lvText0(o.id, 1); if (t) c.d = t.charAt(0).toUpperCase() + t.slice(1) + '.'; } catch (_) {} } /* 21/12 : passifs à condition : la carte donne la condition exacte et la valeur (plus « Tu achèves les cibles blessées ») */
  if (o.t === 'sk' && o.id && o.q != null && typeof RPAS !== 'undefined' && RPAS.some(p => p.id === o.id) && typeof PASSK !== 'undefined' && PASSK[o.id] && UPG[o.id]) { try { const pc = v => `${fr(v*100)}\u00a0%`, u = rarK(UPG[o.id][0], PASSK[o.id], PQM[Math.min(4, Math.max(0, o.q))]), t = lvText0(o.id, 1, null, u); if (t) c.d = t.charAt(0).toUpperCase() + t.slice(1) + '.'; } catch (_) {} } /* 28/12 : passifs de race : la carte affiche la valeur de LA RARETÉ proposée */
  if (c.d && !c.dpl && o.t === 'sk' && SK[o.id] && !isWpn(o.id) && !SK[o.id].ult && String(c.d).length > 22) { c.dpl = dPills(c.d); c.d = ''; } /* 21/12 : sorts et passifs : effets en pastilles */
  if (o.t === 'up' && c.ua != null) { const em = x => esc(String(x).replace(/\.$/, '')).replace(/([+−×-]?\d[\d,.]*\s?(?:%|tours?|actions?|coups?|PV|fois)?)/g, '<b>$1</b>'); c.dpl = `<span class="dpx"><i class="dp dpa">${em(c.ua)}</i><i class="dp">${em(c.ub)}</i></span>`; if (c.d && c.d.length > 60) c.d = ''; } /* 21/12 : amélioration de niveau = pastilles avant / après, sans phrase */
  if (c.d) c.d = String(c.d).replace(/\s*(Archétype [^.]+|Signature légendaire)\.\s*$/g, '').trim();
  const petFull = petFullFor(b, o); // familier proposé alors que tous les emplacements sont pris : pas de ⚡ (il n'apporte rien tant qu'on n'en remplace pas un)
  const pd = petFull ? `<span class="pwb lim" title="Tous les emplacements de familier sont pris">🐾 Limite ${petsOf(b).length}/${petCap(b)}</span>` : '';
  const gw = '';
  const cnd = ''; // 18/12 : plus de calcul de puissance sur les cartes de récompense
  let ock = ocatOf(o), oc = OCAT[ock] || OCAT.stat;
  { const A = o.t === 'sk' && o.id && SK[o.id] && SK[o.id].arch && ARCH[SK[o.id].arch], X = A && XCLS[A.cls]; if (X) { ock = 'cls'; oc = [X.ic, X.s, OCAT.cls[2]]; } } /* 29/12 : une carte d'archétype (débloquée par la Traversée) porte la CLASSE sur son cadre (🧪 Poison, 🛡️ Tank…) à la place de « Sort/Passif » : on voit qu'elle vient de la Traversée */
  return `<div class="offer ocat-${ock} ${R ? 'rar' + c.r : 'stat'} ${cb.length ? 'has-combo' : ''}${(o.t === 'sk' && SK[o.id] && SK[o.id].evo) || o.t === 'qev' || o.t === 'pev' ? ' evo' : ''}" data-o="${i}" style="--cc:${oc[2]}${R ? `;--rc:${R.c}` : ''}"><span class="otop"><span class="ocat" aria-hidden="true"><i>${oc[0]}</i>${oc[1]}</span>${R ? `<span class="rb rbc">${R.n}</span>` : ''}${pd}</span><button type="button" class="ob">
    <span class="opill"><span class="oi" aria-hidden="true">${(() => { const si = { str:'💪', agi:'🐟', spd:'👟', hp:'❤️', mag:'🔮' }; return o.t === 'gear' ? '🛡️' : o.id ? (isWpn(o.id) ? (icoH(o.id) || '✨') : (ICO[o.id] || '✨') + effBadge(o.id)) : o.t === 'st2' ? o.s.map(q => si[q]).join('') : si[o.s] || '📊'; })()}</span><span class="ot"><b class="n" style="color:${readCol(c.c)}${c.n.length > 11 ? `;font-size:${c.n.length > 34 ? 11 : c.n.length > 28 ? 12 : c.n.length > 22 ? 13 : c.n.length > 17 ? 15 : 18}px` : ''}">${esc(c.n)}</b><span class="k"><span class="kt">${esc(c.k)}${c.sub ? ' · ' + esc(c.sub) : ''}</span>${o.t === 'up' ? upChip(b, o) : ''}</span></span></span>${c.d ? `<span class="d">${esc(c.d)}</span>` : ''}
    ${(() => { const pl = ((CLV.on && o.t === 'sk' && clvOk(o.id)) ? `<span class="ohd olv" title="Une carte monte de niveau au fil des combats : plus elle est rare, plus son niveau maximum est haut (${CLV.max.map((m, i) => RAR[i].n + ' ' + m).join(' · ')}).">⬆️ Niv. 1 → ${CLV.max[Math.min(4, o.q != null ? o.q : rarOf(o.id))]}</span>` : '') + (ADVI.b === b && ADVI.i === i ? `<span class="ohd cnsl" title="Conseillée pour ${esc(b.name)} : ${esc(ADVI.why)}. Ce n’est qu’un repère : à toi de choisir.">★ Conseillée${ADVI.why ? ' · ' + esc(ADVI.why) : ''}</span>` : '') + fitPill(b, o) + slotPill(b, o) + (() => { const d = dmgSplit(b, o); return d ? d.h : ''; })() + (o.t === 'sk' && handsOf(o.id) && o.id !== 'bouclier' ? `<span class="ohd" title="${handsOf(o.id) === 2 ? 'Arme à 2 mains' : 'Arme à 1 main'}">${handsOf(o.id) === 2 ? '✋✋' : '✋'}</span>` : '') + ((o.t === 'sk' || o.t === 'wq' || o.t === 'wev') && o.id !== 'bouclier' ? wsPill(o.id) : '') + (o.t === 'sk' && SK[o.id] && SK[o.id].zt ? `<span class="ohd ozt" title="${SK[o.id].zt === 'foes' ? 'Touche toute l’équipe adverse' : 'Touche une seule cible'}">${SK[o.id].zt === 'foes' ? '👥' : '🎯 1'}</span>` : ''); return pl ? `<div class="ohr">${pl}</div>` : ''; })()}<span class="evw">${c.mx ? mxHtml(c.mx) : ''}${c.mxh || ''}${c.dpl || ''}${cardEffect(b, o)}</span>${styleFit(b, o)}${petFull ? `<span class="plim">🐾 Pas de place : tu remplaceras un familier, ou celui-ci ira au Chenil.</span>` : ''}${gw}${cnd}${hintsHtml(o.rep && b.sk.includes(o.rep) ? Object.assign({}, b, { sk:b.sk.filter(x => x !== o.rep) }) : b, o)}${cb.map(x => `<span class="cb">Combo : ${esc(x.n)}</span>`).join('')}${rx.length ? `<span class="rxp" title="${esc(rx.map(x => `${RXE[x.own]} : ${RXN[x.k]} — ${RXD[x.k]}`).join(' / '))}">⚗️ ${[...new Set(rx.map(x => RXE[x.own]))].join(' ')}<small> réaction</small></span>` : ''}</button>${o.t === 'sk' && isWpn(o.id) ? `<details class="wdet"><summary>Détails</summary>${(b.lvl || 1) <= 5 ? wCardSheet(b, o, false) : ''}${wNote(b, o)}</details>` : o.t === 'sk' && o.id === 'bouclier' ? `<details class="wdet"><summary>Détails</summary><span class="wn">Il se tient dans une main et ne frappe pas seul : c’est ton arme qui frappe, et le bouclier peut ajouter un coup. Avec une arme à deux mains, il n’y a plus de place pour lui. Il gagne ses niveaux à chaque coup paré.</span></details>` : o.id && isPet(o.id) && (o.t === 'sk' || o.t === 'up') ? `<details class="wdet"><summary>Détails</summary><span class="wn">${petLine(b, o.id, petLvOf(b, o))}</span></details>` : ''}${o.t === 'sk' && spCd(o.id) ? `<span class="ocdb" title="Recharge : ${spCd(o.id)} tour${spCd(o.id) > 1 ? 's' : ''} avant de pouvoir relancer">⏳${spCd(o.id)}</span>` : ''}</div>`;
}
// fiche chiffrée d'une arme (dégâts, vitesse, critiques, parade, précision, portée, mains), comparée à l'arme remplacée quand il y en a une
// DPS : dégâts moyens par unité de temps avec cette arme, pour CE cogneur (force, critiques, bonus d'arme, maîtrise). Sans compter les esquives ni les parades de l'adversaire.
function wStrikeAvg(c, w){ // un coup moyen de l'arme w pour le cogneur c (critiques comprises, sans esquive ni parade) et son tempo
  const E = eff(c), v = SK[w], hit = (3 + (isArc(c) ? (E.mag || 0)*0.75 : E.str)*1.2 + arsenal(c) + wDmg(c, w)*(c.sk.includes('maitre') ? upv(c, 'maitre') : 1))*(twoH(c, w) ? W2K : 1)*hitLv(c.lvl || 1);
  const crit = Math.min(1, 0.08 + critAg(E.agi) + wxv(c, w, 'crit') + bst(c, 'wc') + mfx(c, w, 'crit') + 0.06*wlv(c, w));
  return { h:hit*(1 + 0.8*crit)*(1 + mfx(c, w, 'dm') + ((assoc(c) || {}).dm || 0))/ttkDiv(c.lvl || 1), t:v.tempo*(1 - bst(c, 'wt')) }; // dégâts réels en combat (÷ ttkDiv)
}
// DPS : dégâts moyens par unité de temps avec cette arme SEULE, pour CE cogneur (force, critiques, bonus d'arme, maîtrise ; une arme à deux mains frappe W2K fois plus fort). Sans compter les esquives ni les parades de l'adversaire.
function wDps(b, w, q, lv, il){
  const c = Object.assign({}, b, { sk:b.sk.includes(w) ? b.sk : b.sk.concat(w), wq:Object.assign({}, b.wq, { [w]:q }), lv:Object.assign({}, b.lv, { [w]:lv }) }); if (il != null) c.wl = Object.assign({}, b.wl, { [w]:il });
  const r = wStrikeAvg(c, w); return r.h/r.t;
}
// DPS d'un ensemble d'armes TENUES (c.sk) : une arme à deux mains, ou une arme à une main, frappe seule ; deux armes à une main frappent l'une après l'autre (les deux coups prennent DUALK × la somme des tempos)
function kitDps(c){
  const ws = strikeKit(c, weaponsOf(c).filter(k => SK[k].dmg)); if (!ws.length || ws[0] == null) return 0; let h = 0, t = 0; for (const w of ws) { const r = wStrikeAvg(c, w); h += r.h; t += r.t; }
  return h/(t*(ws.length > 1 ? DUALK : 1));
}
// le même cogneur après avoir pris l'arme x ({ id, wq, lv, wl… } ; rep : arme remplacée, sinon la plus faible qui libère assez de mains) : renvoie le clone, pour comparer le DPS de TOUTES ses armes
function kitWith(b, x, rep){
  const c = Object.assign({}, b, { sk:b.sk.slice() });
  for (const f of WARF) if (x[f] !== undefined) c[f] = Object.assign({}, b[f], { [x.id]:x[f] });
  if (x.wq !== undefined) c.wq = Object.assign({}, b.wq, { [x.id]:x.wq }); if (x.lv !== undefined) c.lv = Object.assign({}, b.lv, { [x.id]:x.lv }); if (x.wl !== undefined) c.wl = Object.assign({}, b.wl, { [x.id]:x.wl });
  if (rep && c.sk.includes(rep)) c.sk = c.sk.filter(k => k !== rep);
  if (!c.sk.includes(x.id)) { const need = handsOf(x.id); const hu = () => c.sk.reduce((n, k) => n + handsOf(k), 0); while (hasHands(c) && hu() + need > 2) { const wk = c.sk.filter(k => handsOf(k) > 0 && SK[k].dmg).sort((p, q) => wDm(p, wq(c, p), 0.5)*(SK[p].two ? 1.6 : 1) - wDm(q, wq(c, q), 0.5)*(SK[q].two ? 1.6 : 1))[0]; if (!wk) break; c.sk = c.sk.filter(k => k !== wk); } if (hasHands(c) && hu() + need > 2) return Object.assign({}, b, { sk:b.sk.slice() }); c.sk.push(x.id); }
  return c;
}
function wSheet(b, id, q, lv, ref, rq, rlv, lite){
  const g = (w, qq) => { const v = SK[w]; return { dmg:+(v.dmg*(WQM[qq] || 1)).toFixed(1), spd:+(1/v.tempo).toFixed(2), crit:Math.round((v.crit || 0)*100), parry:Math.round((v.parry || 0)*100), acc:Math.round((v.acc || 0)*100), rg:rgOf(w), hands:v.two ? 2 : 1 }; };
  const a = g(id, q), r = ref ? g(ref, rq) : null, dp = wDps(b, id, q, lv), rdp = ref ? wDps(b, ref, rq, rlv) : null, f1 = x => String(x).replace('.', ','), sg = n => (n > 0 ? '+' : n < 0 ? '−' : '') + f1(Math.abs(+n.toFixed(2)));
  const dl = (k, u = '') => r && a[k] !== r[k] ? ` <small class="${a[k] > r[k] ? 'up' : 'down'}">(${sg(a[k] - r[k])}${u})</small>` : '';
  let kd = dp, k0 = rdp; if (SK[id].dmg) { try { kd = kitDps(kitWith(b, { id, wq:q, lv }, ref)); k0 = kitDps(b); } catch (_) {} } // le DPS compte TOUTES les armes tenues (deux mains)
  const rows = [['💥', 'DPS', `<span title="Dégâts moyens par unité de temps de toutes tes armes (les deux mains) si tu la prends, avec tes statistiques (sans les esquives de l’adversaire)">${f1(kd.toFixed(1))}</span>` + (k0 != null && Math.abs(kd - k0) >= 0.05 ? ` <small class="${kd > k0 ? 'up' : 'down'}">(${sg(+(kd - k0).toFixed(1))})</small>` : '')], ['⚔️', 'Dégâts bruts', f1(a.dmg) + dl('dmg')], ['⚡', 'Vitesse', `×${f1(a.spd.toFixed(2))} · ${tempoW(SK[id].tempo)}` + dl('spd')]];
  if (lite) return `<span class="wst">${rows.slice(1).map(x => `<span class="wr"><span class="wi" aria-hidden="true">${x[0]}</span><span class="wl">${x[1]}</span><b>${x[2]}</b></span>`).join('')}</span>`;
  for (const [k, ic, n] of [['crit', '🎯', 'Critiques'], ['parry', '🛡️', 'Parade'], ['acc', '👁️', 'Précision']]) if (a[k] || (r && r[k])) rows.push([ic, n, `${a[k] ? '+' : ''}${a[k]} %` + dl(k, ' %')]);
  rows.push(['📏', 'Portée', RGN[a.rg] + (r && a.rg !== r.rg ? ` <small class="${a.rg > r.rg ? 'up' : 'down'}">(${a.rg > r.rg ? 'plus longue' : 'plus courte'})</small>` : '')], ['✋', 'Prise', a.hands === 2 ? `2 mains · un seul coup, <b>×${String(W2K).replace('.', ',')}</b> plus fort` : '1 main · avec une 2e arme, les deux frappent']);
  const v = SK[id], sp = []; if (v.stun) sp.push(`étourdit ${Math.round(v.stun*100)} %`); if (v.pierce) sp.push('coups imparables');
  if (sp.length) rows.push(['✨', 'Effet', sp.join(', ')]);
  return `<span class="wst">${rows.map(x => `<span class="wr"><span class="wi" aria-hidden="true">${x[0]}</span><span class="wl">${x[1]}</span><b>${x[2]}</b></span>`).join('')}</span>`;
}
// effet chiffré d'une carte sur les statistiques du cogneur (avant → après)
function wCardSheet(b, o, lite){ const rp = o.rep && isWpn(o.rep) && SK[o.rep] ? o.rep : null; return wSheet(b, o.id, o.q || (rp && SK[o.id].evo === rp ? wq(b, rp) : 0), o.lv || 1, rp, rp ? wq(b, rp) : 0, rp ? lvOf(b, rp) : 1, lite); }
const petLvOf = (b, o) => o.t === 'up' ? o.to : (o.lv || lvOf(b, o.id) || 1);
/* fiche chiffrée du bouclier (arme de parade) : toutes les valeurs viennent des constantes du combat (UPG, BSHB), au niveau du bouclier du cogneur */
function bshSheet(b, o){
  const lv = b.sk.includes('bouclier') ? lvOf(b, 'bouclier') : (o && o.lv) || 1, c = Object.assign({}, b, { sk:b.sk.includes('bouclier') ? b.sk : b.sk.concat('bouclier'), lv:Object.assign({}, b.lv, { bouclier:lv }) }), U = upv(c, 'bouclier'), p0 = x => Math.round(x*100) + '\u00a0%';
  const rows = [['🛡️', 'Parade', p0(U)], ['😵', 'Étourdit', p0(BSHB.st + BSHB.su*U)], ['💥', 'Coup de bouclier', `${p0(BSHB.p)} de chance quand tu frappes, +${p0(BSHB.dm)} de dégâts`, 2], ['✋', 'Prise', '1 main · bouclier', 1]];
  return `<span class="wst">${rows.map(x => `<span class="wr${x[3] ? ' wide' : ''}${x[3] === 2 ? ' wrap' : ''}"><span class="wi" aria-hidden="true">${x[0]}</span><span class="wl">${x[1]}</span><b>${x[2]}</b></span>`).join('')}</span>`;
}
function cardEffect(b, o){
  if (o.t === 'up' && isWpn(o.id) && SK[o.id]) { // amélioration d'arme : DPS et bonus de dégâts avant → après
    const sto = o.st ? stoOf(b, o.id) : null, q = o.q || 0, l0 = o.from || (sto ? sto.lv || 1 : lvOf(b, o.id)), f1 = x => String(+x.toFixed(1)).replace('.', ',');
    const c0 = Object.assign({}, b, { sk:b.sk.includes(o.id) ? b.sk : b.sk.concat(o.id), wq:Object.assign({}, b.wq, { [o.id]:q }), lv:Object.assign({}, b.lv, { [o.id]:l0 }) }), c1 = Object.assign({}, c0, { lv:Object.assign({}, c0.lv, { [o.id]:o.to }) });
    const kd = lv => { if (b.sk.includes(o.id)) { try { return kitDps(kitWith(b, { id:o.id, wq:q, lv })); } catch (_) {} } return wDps(b, o.id, q, lv); }, d0 = kd(l0), d1 = kd(o.to), g0 = wDmg(c0, o.id), g1 = wDmg(c1, o.id), row = (ic, n, a, z) => `<span class="wr"><span class="wi" aria-hidden="true">${ic}</span><span class="wl">${n}</span><b>${f1(a)} → <span class="${z > a ? 'up' : 'down'}">${f1(z)}</span></b></span>`;
    return `<span class="wst">${row('💥', 'DPS', d0, d1)}${row('⚔️', 'Bonus de dégâts', g0, g1)}</span>`;
  }
  if (o.t === 'sk' && isWpn(o.id) && SK[o.id]) { const rp = o.rep && isWpn(o.rep) && SK[o.rep] ? o.rep : null; return wCardSheet(b, o, (b.lvl || 1) <= 5); }
  if (o.t === 'sk' && o.id === 'bouclier') return bshSheet(b, o);
  if (o.id && isPet(o.id) && (o.t === 'sk' || o.t === 'up')) { const q = petStats(b, o.id, petLvOf(b, o)); return `<span class="eff">❤️ <b>${q.hp} PV</b> · ⚔️ <b>${fr(q.dmg)} dégâts</b></span>`; }
  let bb = b; try { const dp = stpPend(b); if (dp > 0) { const d0 = stpDist(b, dp), st2 = Object.assign({}, b.stp || {}); for (const k of STP.K) st2[k] = (st2[k] || 0) + (d0[k] || 0); bb = Object.assign({}, b, { stp:st2 }); } } catch (_) { bb = b; } /* 01/01 : les points en attente comptaient provisoirement selon les cartes : prendre une carte les redistribuait et affichait des « baisses » de stats (Force 106 → 104) ; on fige leur répartition avant de comparer */
  const c = Object.assign({}, bb, { sk:b.sk.slice(), lv:Object.assign({}, b.lv || {}), gear:Object.assign({}, b.gear), ar:(b.ar || []).slice(), kn:(b.kn || []).slice() }); // clone complet (équipement compris) : sinon les écarts affichés sont faux
  const P0 = statParts(bb); if (o.t === 'gear') gearPreview(c, o.it); else apply(c, o); const P1 = statParts(c);
  const d = ['hp','str','agi','spd','mag'].filter(k => P1[k].total !== P0[k].total).map(k => `${STATN[k]} ${sdv(k, P0[k].total)} → <b class="${P1[k].total > P0[k].total ? 'up' : 'down'}">${sdv(k, P1[k].total)}</b>`);
  return d.length ? `<span class="eff">${d.join(' · ')}</span>` : '';
}
// indices factuels sur une carte : ils éclairent le choix sans le faire à la place du joueur
const DEF = ['pierre','bouclier','acro','contre'];
// synergies : thèmes d'une carte (feu, givre, foudre, poison, critique, vol de vie, esquive)
const SYN = { feu:'🔥 feu', givre:'❄️ givre', foudre:'⚡ foudre', poison:'☠️ poison', crit:'critique', vol:'vol de vie', esquive:'esquive' };
function synTags(id){
  const v = SK[id]; if (!v) return []; const a = v.alias || id, r = FUSD[id] || FUSD[a], t = new Set();
  if (['feu', 'meteore', 'pyro'].includes(a)) t.add('feu'); if (a === 'givre') t.add('givre'); if (a === 'eclair') t.add('foudre'); if (a === 'poison') t.add('poison');
  if (a === 'vampire') t.add('vol'); if (['acro', 'felin'].includes(a)) t.add('esquive'); if (['sang', 'ombre'].includes(a)) t.add('crit');
  { const fxv = v.arch ? '' : null; if (r) { const fx = fxv === null ? r.fx : ''; if (r.bn || fx === 'fire') t.add('feu'); if (r.fz || fx === 'ice') t.add('givre'); if ((r.sn && !r.ms) || fx === 'bolt') t.add('foudre'); if (r.tx || fx === 'tox' || fx === 'gas') t.add('poison'); if (r.lh || fx === 'vamp') t.add('vol'); } } /* 21/12 : le décor (fx) d'une carte d'archétype ne dit pas son élément */
  if (v.crit >= 0.1) t.add('crit');
  return [...t];
}
/* passifs qui renforcent un élément (« sorts de givre », « brûlures et poisons »…) : le thème se lit dans le texte, pour dire au joueur s'il a un sort de cet élément */
function descTags(id){ const v = SK[id]; if (!v || !(v.k === 'Passif' || v.alias || v.bst || /^b_/.test(id)) || ['phenix', 'second'].includes(v.alias || id)) return []; const d = (v.d || '').toLowerCase(), t = [];
  if (/givre|geler|\bgel\b/.test(d)) t.push('givre'); if (/br[uû]lure|\bfeu\b|flamme/.test(d)) t.push('feu'); if (/poison/.test(d)) t.push('poison'); if (/foudre|[ée]clair/.test(d)) t.push('foudre'); return t; }
/* 22/12 : RÉCAPITULATIF DES CARTES du cogneur au choix d'une carte, regroupées par synergie (éléments, armes, familiers, défense, soutien…) : on voit d'un coup d'œil la direction prise */
const DKG = [['feu', '🔥', 'Feu'], ['givre', '❄️', 'Givre'], ['foudre', '⚡', 'Foudre'], ['poison', '☠️', 'Poison'], ['arme', '⚔️', 'Armes'], ['pet', '🐾', 'Familiers'], ['def', '🛡️', 'Défense'], ['crit', '🎯', 'Critique'], ['sout', '🤝', 'Soutien'], ['sort', '✨', 'Sorts'], ['aut', '🃏', 'Autres']];
function deckGroup(id){ const v = SK[id]; if (!v) return 'aut'; if (isWpn(id)) return 'arme'; if (isPet(id)) return 'pet'; const t = [...new Set([...synTags(id), ...descTags(id)])]; for (const g of ['feu', 'givre', 'foudre', 'poison']) if (t.includes(g)) return g; const a = v.alias || id, d = (v.d || '').toLowerCase();
  if (DEF.includes(a) || /dégâts subis|armure|épine|régén|vie max|pv max|bouclier|esquive|soigne|soin/.test(d) || t.includes('esquive') || t.includes('vol')) return 'def'; if (t.includes('crit') || /critique/.test(d)) return 'crit'; if (v.k === 'Sort' || v.dmg) return 'sort'; return 'aut'; }
function deckHtml(b){ try { if (!b || !b.sk) return ''; const G = {}; const add = (g, ic, n) => (G[g] = G[g] || []).push([ic, n]);
  for (const id of b.sk) { const v = SK[id]; if (!v || v.inn) continue; add(deckGroup(id), ICO[id] || ICO[v.dup] || '•', v.n); }
  for (const k of (b.xs || [])) if (XSUP[k]) add('sout', XSUP[k].ic, XSUP[k].n);
  const L = DKG.filter(([g]) => G[g]); if (!L.length) return ''; const top = L.slice().sort((a, c) => G[c[0]].length - G[a[0]].length).slice(0, 3);
  return `<details class="dkr"><summary title="Voir tes cartes"><span class="dkt">🃏 Tes cartes</span><span class="dks">${top.map(([g, ic]) => `<b>${ic} ${G[g].length}</b>`).join('')}</span></summary><div class="dkb">${L.map(([g, ic, n]) => `<div class="dkl"><span class="dkn">${ic} ${n} <small>${G[g].length}</small></span><span class="dki">${G[g].map(([i, nm]) => `<i title="${esc(nm)}" aria-label="${esc(nm)}" tabindex="0">${i}</i>`).join('')}</span></div>`).join('')}</div></details>`; } catch (e) { return ''; } }
function synHints(b, o, P){
  const id = o.id, v = SK[id], S = [], rc = RACES[raceOf(b)] || {};
  for (const tag of [...new Set([...synTags(id), ...descTags(id)])]) { const dOnly = !synTags(id).includes(tag), own = b.sk.filter(x => x !== id && synTags(x).includes(tag) && (!dOnly || (!SK[x].alias && !isWpn(x) && !isPet(x)))); if (dOnly) S.push(own.length ? ['ok', `Tu as un sort de ${SYN[tag]} : ${SK[own[0]].n}${own.length > 1 ? ` +${own.length - 1}` : ''}`] : ['warn', `Aucun sort de ${SYN[tag]}`]); else if (own.length) S.push(['ok', `Synergie ${SYN[tag]} : ${SK[own[0]].n}${own.length > 1 ? ` +${own.length - 1}` : ''}`]); else if (!SK[id].evo && ['feu', 'givre', 'foudre', 'poison'].includes(tag)) S.push(['info', `Pas encore de ${SYN[tag]} : pas de synergie`]); }
  if (v.bst) { const n = ['w', 'wc', 'wt', 'wk'].includes(v.bst.t) ? weaponsOf(b).length : ['ge', 'gs', 'gb'].includes(v.bst.t) ? gearOf(b).length : v.bst.t === 'p' ? b.sk.filter(isPet).length : b.sk.filter(k => SK[k] && (SK[k].k === 'Sort' || isFus(k))).length, nm = { w:['arme', 'armes'], s:['sort', 'sorts'], p:['animal', 'animaux'], g:['pièce équipée', 'pièces équipées'] }[v.bst.t[0]]; S.push(n ? ['ok', (n > 1 ? `Renforce ses ${n} ${nm[1]}` : `Renforce son ${nm[0]}`)] : ['warn', `${'wg'.includes(v.bst.t[0]) ? 'Aucune' : 'Aucun'} ${nm[0]} : sans effet`]); }
  const spell = v.k === 'Sort' || (FUSD[id] && !v.alias && v.k !== 'Passif'); let sk = spell ? (rc.sp === 'str' ? 'str' : 'mag') : isWpn(id) && !(rc.no || []).includes('str') ? 'str' : null;
  if (sk === 'mag' && FUSD[id] && FUSD[id].ms) sk = msKey(b);
  if (sk) { const mx = Math.max(P.str.total, P.agi.total, P.spd.total, P.mag.total) || 1, q = P[sk].total/mx; if (q >= 0.85) {} else if (q <= 0.55) S.push(['warn', `${sk === 'agi' ? 'Son' : 'Sa'} ${STATN[sk]} est faible : moins efficace`]); }
  return S;
}
function cardHints(b, o){
  const H = [], ok = t => H.push(['ok', t]), warn = t => H.push(['warn', t]), info = t => H.push(['info', t]);
  const P = statParts(b), main = ['str','agi','spd','mag'].sort((x, y) => P[y].total - P[x].total), ws = weaponsOf(b);
  const statOf = o.t === 'st' ? [o.s] : o.t === 'st2' ? o.s : o.t === 'sk' ? (SK[o.id].bon && DUNSB > 0 ? Object.keys(SK[o.id].bon) : ({ hercule:['str'], arcane:['mag'], felin:['agi'], vif:['spd'] })[o.id]) : null;
  if (statOf) for (const k of statOf.filter(k => k !== 'hp')) { if (k === main[0]) ok(`Renforce son point fort (${STATN[k]})`); else if (k === main[2]) info(`Relève son point faible (${STATN[k]})`); }
  if (o.t !== 'sk') return H.slice(0, 2);
  const id = o.id;
  if (id === 'maitre') ws.length ? ok(`Double le bonus de ses ${ws.length} arme${ws.length > 1 ? 's' : ''}`) : warn('Aucune arme pour l’instant : sans effet');
  if (isWpn(id) && ws.length) { const avg = ws.reduce((t, w) => t + wDmg(b, w), 0)/ws.length; if (SK[id].dmg < avg - 2) info(hasHands(b) || raceOf(b) === 'humain' ? `Plus faible que ses armes : elle sera prise 1 fois sur ${ws.length + 1}` : `Plus faible que ses armes (1 coup sur ${ws.length + 1}), mais +1 Arsenal sur tous ses coups`); else if (SK[id].dmg > avg + 2) ok('Plus forte que ses armes actuelles'); }
  if (DEF.includes(id) && !b.sk.some(x => DEF.includes(x))) ok('Sa première défense');
  if (id === 'regen') info('Pas plus forte en combat : plus de jetons par jour');
  if (isPet(id) && b.sk.filter(isPet).length >= 2) info(gx(b, 'Il', 'Elle') + ' a déjà ' + b.sk.filter(isPet).length + ' animaux');
  return [...synHints(b, o, P), ...H].slice(0, 2);
}
const hintsHtml = (b, o) => cardHints(b, o).map(([c, t]) => `<span class="hn h-${c}">${c === 'warn' ? '⚠' : c === 'ok' ? '✔' : 'ℹ'} ${esc(t)}</span>`).join('');
const sageHtml = () => '';
// copie d'un cogneur pour estimer son potentiel : tout ce que le simulateur lit (dont imprégnations et fusions)
const potClone = b => ({ dboost:Object.assign({}, b.dboost || {}), lvl:b.lvl, hp:b.hp, str:b.str, agi:b.agi, spd:b.spd, mag:b.mag, sk:b.sk.slice(), lv:Object.assign({}, b.lv || {}), imb:JSON.parse(JSON.stringify(b.imb || {})), wq:JSON.parse(JSON.stringify(b.wq || {})), wr:JSON.parse(JSON.stringify(b.wr || {})), wl:Object.assign({}, b.wl || {}), we:JSON.parse(JSON.stringify(b.we || {})), wsl:JSON.parse(JSON.stringify(b.wsl || {})), gear:b.gear, pq:JSON.parse(JSON.stringify(b.pq || {})), sq:JSON.parse(JSON.stringify(b.sq || {})), wp:JSON.parse(JSON.stringify(b.wp || {})), wsp:JSON.parse(JSON.stringify(b.wsp || {})), kn:JSON.parse(JSON.stringify(b.kn || [])), ar:JSON.parse(JSON.stringify(b.ar || [])), pimb:JSON.parse(JSON.stringify(b.pimb || {})), timb:JSON.parse(JSON.stringify(b.timb || {})), pevo:JSON.parse(JSON.stringify(b.pevo || {})), qevo:JSON.parse(JSON.stringify(b.qevo || {})), rk:cleanRk(b.rk), fus:JSON.parse(JSON.stringify(b.fus || {})), look:b.look, name:b.name });
// aperçu d'une carte d'équipement : la pièce est équipée sur la copie (dans l'emplacement libre, sinon à la place de la plus faible) ; on ne touche jamais au coffre réel
function gearPreview(c, it){ const ks = Object.keys(GSLOT).filter(k => gtype(k) === it.s); c.gear = Object.assign({}, c.gear); const k = ks.find(k => !c.gear[k]) || ks.slice().sort((a, z) => gearBud(c.gear[a]) - gearBud(c.gear[z]))[0]; if (k && (!c.gear[k] || gearBud(it) > gearBud(c.gear[k]))) c.gear[k] = it; return c; }
/* 16/12 : une AMÉLIORATION (rang, stat, rareté d'un sort/passif/familier/arme possédé) ne peut pas faire baisser la puissance : un écart négatif n'est que le bruit de la simulation → affiché ≥ 0 */
const IMPT = new Set(['up', 'st', 'st2', 'sq', 'pa', 'pq', 'boost']);
const isImp = (b, o) => !!o && (IMPT.has(o.t) || (o.t === 'wq' && !wqTarget(b, o)));
function cardPw(b, o){ const c = potClone(b); if (o.t === 'gear') gearPreview(c, o.it); else if (o.t === 'wq' && wqTarget(b, o)) wqSwap(c, o); else apply(c, o); const d = power(c) - power(potClone(b)); return isImp(b, o) ? Math.max(0, d) : d; }
// capacités qui MULTIPLIENT une stat : leur gain suit la stat (% de puissance à peu près constant), donc « investissement » ; les cartes de donjon en % idem
const MULTID = new Set(['hercule', 'arcane', 'felin', 'vif', 'colosse', 'gaillard', 'immortel', 'maitre']);
const isMult = o => !!o && (o.t === 'grk' || ((o.t === 'sk' || o.t === 'up') && !!o.id && !!SK[o.id] && !isWpn(o.id) && !isPet(o.id) && (MULTID.has(o.id) || !!SK[o.id].bst)));
// passif conditionnel (Pyromane…) : ce qui manque pour qu'il serve, avec le gain dans ce cas (« +8 ⚡ avec un sort de feu »)
const condOf = (b, o) => { if (!o || o.t !== 'sk' || !SK[o.id] || SK[o.id].k !== 'Passif') return null; const al = x => (SK[x] && SK[x].alias) || x, e = ELB[al(o.id)]; if (!e || !SK[e] || b.sk.some(x => x !== o.id && (ELB[al(x)] === e || synTags(x).includes(e === 'eclair' ? 'foudre' : e)))) return null; return e; };
const condHtml = (b, o) => { const e = condOf(b, o); if (!e) return ''; const c = potClone(b); c.sk.push(e); const d = power((() => { const x = potClone(c); apply(x, o); return x; })()) - power(c); return `<span class="rxp cnd" title="Gain de puissance si ${esc(b.name)} avait aussi ce sort (mesuré par simulation)">${ELEM[e].ic} Avec un sort de ${ELEM[e].n} : ${d > 0 ? '+' : d < 0 ? '−' : '±'}${Math.abs(d)} ⚡</span>`; };
function potDelta(b, o){
  const c = potClone(b);
  if (o.t === 'gear') gearPreview(c, o.it); else if (o.t === 'wq' && wqTarget(b, o)) wqSwap(c, o); else apply(c, o); const d = potential(c) - potential(b); return isImp(b, o) ? Math.max(0, d) : d; /* une amélioration ne peut pas faire baisser la puissance : un petit écart négatif n'est que le bruit des 500 combats simulés */
}
// Choix automatique : la carte qui fait le plus monter le potentiel (égalité : la première)
function autoPick(b){
  for (let n = 0; b.pending && n < 12; n++) {
    let bi = 0, bd = -1e9; b.pending.forEach((o, i) => { const d = petFullFor(b, o) ? -1e8 : potDelta(b, o); if (d > bd) { bd = d; bi = i; } });
    const o = b.pending[bi], lvq = b.lvq || 0;
    const snap = { hp:b.hp, str:b.str, agi:b.agi, spd:b.spd, mag:b.mag, sk:b.sk.slice(), lv:Object.assign({}, b.lv || {}), fights:b.fights, ar:JSON.stringify(b.ar || []), wq:JSON.stringify(b.wq || {}), imb:JSON.stringify(b.imb || {}) };
    const pn = pickName(b, o); apply(b, o); if (o.t === 'sk' && isPet(o.id) && st.roster.includes(b) && petsOf(b).length > petCap(b)) petStash(b, o.id); b.last = { n:pn, snap, pending:b.pending, sage:b.sage || null, lvq }; b.pending = null; b.sage = null;
    if (!apPicked.has(b)) apPicked.set(b, []); apPicked.get(b).push(b.last.n);
    if (lvq > 0) { b.lvq = lvq - 1; b.pending = levelChoices(b, st.cards); }
    checkAch({ b });
  }
  save();
}
const autoCardsBtn = () => '';
function bindAuto(){}
function consultSage(){
  const b = me(); if (!b || !b.pending || b.sage || (!st.test && st.sageDay === today())) return;
  const after = b.pending.map(o => { const c = potClone(b); if (o.t === 'gear') gearPreview(c, o.it); else apply(c, o); return potential(c); });
  b.sage = { now:potential(b), after }; st.sageDay = today(); stat('sage'); save();
  document.querySelectorAll('.lvx').forEach(x => { x.outerHTML = offersHtml(b); });
  bindOffers(document);
}
function bindOffers(root){ root.querySelectorAll('[data-o]:not([data-b])').forEach(btn => { btn.dataset.b = 1; btn.addEventListener('click', e => { if (e.target.closest('.wdet')) return; chooseOffer(+btn.dataset.o); }); });
  const h = root.querySelector('.p3hint'), L = root.querySelectorAll('.offer');
  if (h && L.length > 1 && window.IntersectionObserver) new IntersectionObserver(([e]) => { h.hidden = e.intersectionRatio > 0.97; }, { threshold:[0, 0.5, 0.98, 1] }).observe(L[L.length - 1]); }
const statStrip0 = b => { const e = eff(b), rc = RACES[raceOf(b)]; return `<div class="lvst" aria-label="Statistiques actuelles ${de(b.name)}${esc(b.name)}"><span class="lvn">${rc && raceOf(b) !== 'humain' ? rc.i + ' ' : ''}${esc(b.name)} niv. ${b.lvl}</span>${[['Vie', e.hp, 'hp'], ['Force', e.str, 'str'], ['Agilité', e.agi, 'agi'], ['Vitesse', e.spd, 'spd'], ['Magie', e.mag, 'mag']].map(([l, v, k]) => `<span class="lvc"><span>${l}</span><b>${sdv(k, v)}</b></span>`).join('')}</div>`; };
const KIC = { Sort:'✨', Technique:'🥋', Passif:'🛡️', Booster:'💪', Arme:'⚔️', Animal:'🐾', Ultime:'💥' };
const cardsBox = b => { const L = b.sk.filter(id => SK[id] && !SK[id].inn).sort((x, y) => (KORD.indexOf(kindShown(x)) + 99) % 99 - (KORD.indexOf(kindShown(y)) + 99) % 99), ks = [...new Set(L.map(id => kindShown(id)))], many = L.length > 10 && ks.length > 1; let last = '';
  const chips = many ? `<div class="cbf" role="group" aria-label="Filtrer les cartes"><button type="button" class="on" data-cf="">Tout <b>${L.length}</b></button>${ks.map(k => `<button type="button" data-cf="${k}">${KIC[k] || ''} ${KPL[k] || k} <b>${L.filter(id => kindShown(id) === k).length}</b></button>`).join('')}</div>` : '';
  return `${chips}<div class="lvic" aria-label="Ses cartes">${L.map(id => { const lv = lvOf(b, id), k = kindShown(id); let h = ''; if (many && k !== last) { if (last) h = '</span>'; last = k; h += `<span class="cgp" data-gk="${k}"><span class="cbg" title="${esc(KPL[k] || k)}" aria-label="${esc(KPL[k] || k)}">${KIC[k] || ''}</span>`; } return h + `<button type="button" class="ci" data-k="${k}" data-ci="${id}" data-cl="${lv}" aria-label="${esc(SK[id].n)}" title="${esc(SK[id].n)}" style="--rc:${RAR[rarOf(id)].c}"><span aria-hidden="true">${ICO[id] || '✨'}</span>${lv > 1 ? `<i>${lv}</i>` : ''}</button>`; }).join('')}${many ? '</span>' : ''}</div><p class="lvid small" hidden></p>`; };
document.addEventListener('click', e => { const c = e.target.closest && e.target.closest('[data-cf]'); if (!c) return; const w = c.closest('.cbf'), box = w && w.nextElementSibling, f = c.dataset.cf; if (!box) return;
  w.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === c));
  box.querySelectorAll('.ci').forEach(x => { x.hidden = !!f && x.dataset.k !== f; }); box.querySelectorAll('.cgp').forEach(x => { x.hidden = !!f && x.dataset.gk !== f; }); const d = box.nextElementSibling; if (d) d.hidden = true; box.querySelectorAll('.ci.on').forEach(x => x.classList.remove('on')); });
function offersHtml(b){ advSet(b); const C = b.pending.map((o,i) => cardHtml(b, o, i)); return `<div class="lvx">${statStrip0(b)}<details class="lvdet"${innerWidth > 700 ? ' open' : ''}><summary class="small dim">🃏 Mes cartes (${b.sk.filter(id => SK[id] && !SK[id].inn).length})</summary>${cardsBox(b)}</details>${C.some(c => c.includes('class="pdl')) ? '<p class="small dim pgl">⚡ = effet de la carte sur ta puissance.</p>' : ''}<div class="offers">${C.join('')}</div>${sageHtml(b)}</div>`; }
let ovEsc = null;
const BG = () => document.querySelectorAll('.top,.stage,.side');
let homeOpen = false;
function renderNav(){
  const nav = $('#bnav'); if (!nav) return;
  nav.hidden = !st.roster.length; const xb = $('#xbar'); if (xb) { xb.hidden = !st.roster.length || !ovEl.hidden; $('#xlist').disabled = !!busy; } if (nav.hidden) return;
  const act = ovEl.hidden ? 'game' : homeOpen ? (subV() ? 'domaine' : homeView) : '', off = busy || (!ovEl.hidden && !homeOpen && !lkModal), tf = toursBadge(), pend = st.roster.filter(x => x.pending).length;
  if (!st.seen) st.seen = Object.fromEntries(['domaine', 'donjons'].filter(k => unl(k)).map(k => [k, 1])); /* 18/12 : pastille « Nouveau » à la 1re apparition d'une entrée débloquée (anciens joueurs : déjà vue) */
  const nwb = k => unl(k) && !st.seen[k] ? '<span class="bc new" aria-label="nouveau">NEW</span>' : '';
  const I = [['ecurie', '🥊', 'Cogneurs', pend ? `<span class="bc gold" aria-label="${pend} récompense${pend > 1 ? 's' : ''} à choisir">🎁${pend}</span>` : ''], ['tours', '🏆', 'Tournois', tf ? `<span class="bc" aria-label="${tf} tournoi${tf > 1 ? 's' : ''} à jouer">${tf}</span>` : '']];
  if (unl('domaine')) I.push(['domaine', '🏰', 'Domaine', domCan() ? `<span class="bc gold" aria-label="${domPts()} point${domPts() > 1 ? 's' : ''} à dépenser">${domPts()}</span>` : nwb('domaine')]);
  else I.push(['domlock', '🔒', 'Domaine', '']);
  I.push(unl('donjons') ? ['donjons', '🧭', 'Aventures', (dunReN() || DUN.some(dk => st.roster.some(x => !dunInfo(dk, x).why))) ? '<span class="bc gold" aria-label="clés disponibles">🔑</span>' : nwb('donjons')] : ['donlock', '🔒', 'Aventures', '']);
  ovc.setAttribute('aria-modal', String(!homeOpen));
  const fk = document.activeElement && nav.contains(document.activeElement) ? document.activeElement.dataset.nav : null;
  nav.innerHTML = I.map(([k, i, n, b]) => `<button type="button" data-nav="${k}" ${/aria-label="([^"]+)"/.test(b) ? `aria-label="${n}, ${/aria-label="([^"]+)"/.exec(b)[1]}"` : ''} ${act === k || (act === 'game' && k === 'ecurie') ? 'aria-current="page"' : ''} ${off ? 'disabled' : ''}><span class="bi" aria-hidden="true">${i}</span>${n}${b}</button>`).join('');
  if (fk) { const nb = nav.querySelector(`[data-nav="${fk}"]`); if (nb && !nb.disabled) nb.focus({ preventScroll:true }); }
  nav.querySelectorAll('[data-nav]').forEach(bt => bt.addEventListener('click', () => {
    if (busy) return; if (!ovEl.hidden && !homeOpen) { if (!lkModal) return; closeOv(); } const k = bt.dataset.nav; tourQueue = []; routineOn = false; if (st.seen && st.seen[k] === undefined && (k === 'domaine' || k === 'donjons')) { st.seen[k] = 1; save(); }
    if (k === 'donlock') { const u = UNL.find(x => x[1] === 'donjons'); openOv(`<div class="row hpg"><button type="button" id="dlclose">← Retour</button><h2 id="ovt" style="margin:0">🔒 Donjons</h2></div><p>Les donjons se débloquent au <b>niveau d’entraîneur ${u[0]}</b> (tu es niveau ${tLv()}). ${esc(u[3])}</p>`, { esc:() => closeOv() }); ovc.querySelector('#dlclose').addEventListener('click', () => closeOv()); lkModal = true; renderNav(); return; }
    if (k === 'domlock') { const u = UNL.find(x => x[1] === 'domaine'); openOv(`<div class="row hpg"><button type="button" id="dlclose">← Retour</button><h2 id="ovt" style="margin:0">🔒 Domaine de l’écurie</h2></div><p>Le domaine se débloque au <b>niveau d’entraîneur ${u[0]}</b> (tu es niveau ${tLv()}). ${esc(u[3])}</p><p class="small dim">Ton niveau d’entraîneur monte en jouant : la jauge est en haut à droite.</p>`, { esc:() => closeOv() }); ovc.querySelector('#dlclose').addEventListener('click', () => closeOv()); lkModal = true; renderNav(); return; }
    if (st.tuto === 4) { st.tuto = 'done'; save(); coachMarks(); }
    if (k === 'game' && !homeOpen && tab === 'fiche') { tab = 'combat'; special = null; refresh(); return; }
    if (homeOpen && homeView === k) { if (k !== 'ecurie') showHome('ecurie'); return; }
    if (homeOpen) showHome(k); else openHome(k);
  }));
  coachMarks();
}
ovEl.addEventListener('mousedown', ev => { if (ev.target !== ovEl || !matchMedia('(hover:hover)').matches) return;
  if (ovc.querySelector('#tnext, [data-o]')) return; if (homeOpen) return; else if (ovEsc) ovEsc(); else closeOv(); });
function openOv(html, opts = {}){ homeOpen = false; if (foesOpen) { foesOpen = false; document.body.classList.remove('foes'); } /* 20/12 : la feuille des adversaires (z-index 60) cachait la fenêtre qui s'ouvre (récompense, coffre) : écran « bloqué » après un donjon */
  try { if (typeof pDockEnd === 'function' && !busy) pDockEnd(false); } catch (_) {} if (ovEl.hidden) ovOpener = document.activeElement; ovc.innerHTML = html; const sc0 = !ovEl.hidden && opts.keep ? ovEl.scrollTop : 0; ovEl.hidden = false; ovEl.scrollTop = sc0; ovEsc = opts.esc || null;
  BG().forEach(el => { el.inert = true; });
  bindOffers(ovc); renderNav();
  const f = ovc.querySelector('[data-autofocus]') || ovc.querySelector('.offers .ob') || [...ovc.querySelectorAll('button')].find(x => !x.closest('details:not([open])')); if (f) f.focus({ preventScroll:true });
}
let ovOpener = null, lkModal = false; // lkModal : fenêtre « verrouillé » ouverte, la barre du bas reste active et la ferme
function refocus(){ setTimeout(() => { if (!ovEl.hidden) return; const a = document.activeElement; if (a && a !== document.body) return;
  const t = ovOpener && ovOpener.isConnected && !ovOpener.closest('[inert]') && ovOpener.offsetParent ? ovOpener : document.querySelector('.rival button[data-f]:not([disabled]), #mkgo, #lvl, #ecu'); if (t) t.focus({ preventScroll:true }); }, 60); }
function closeOv(){ homeOpen = false; lkModal = false; ovEl.hidden = true; ovc.innerHTML = ''; ovc.classList.remove('wide'); ovEsc = null; BG().forEach(el => { el.inert = false; }); refocus(); renderNav(); worldSoon(); fsBackTry(); }
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('barop') && ovEl.hidden) { e.preventDefault(); setBarOp(false); document.getElementById('gear').focus({ preventScroll:true }); return; }
  if (e.key === 'Escape' && tab === 'fiche' && !special && !busy && ovEl.hidden && !foesOpen) { e.preventDefault(); tab = 'combat'; refresh(); const fb = document.getElementById('fbtn'); if (fb && !fb.hidden) fb.focus({ preventScroll:true }); return; }
  if (e.key === 'Escape' && foesOpen && ovEl.hidden) { e.preventDefault(); foesOpen = false; renderSide(); return; }
  if (e.key === 'Escape' && apRun && ovEl.hidden) { e.preventDefault(); apStopB.click(); return; }
  if (e.key === 'Escape' && ovEl.hidden && tab === 'combat' && !special && !busy && !foesOpen && !tutoOn() && st.roster.length && !(e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) { e.preventDefault(); openHome('ecurie'); return; }
  if (e.key === 'Escape' && !ovEl.hidden) { const t = ovc.querySelector('#tnext'); if (ovEsc) { e.preventDefault(); ovEsc(); } else if (t) { e.preventDefault(); t.click(); } return; }
  // raccourcis : 1 à 6 combattre, Espace passer (hors saisie et hors fenêtre)
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName)) return;
  const kk = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (!ovEl.hidden && /^[1-3]$/.test(kk) && !ovc.querySelector('#tnext')) { const o = ovc.querySelector(`[data-o="${+kk - 1}"]`); if (o) { e.preventDefault(); (o.querySelector('.ob') || o).click(); } return; }
  if (ovEl.hidden && /^[vmf]$/.test(kk)) { const bt = document.getElementById({ v:'spd', m:'snd', f:'fbtn' }[kk]); if (bt && !bt.hidden && bt.offsetParent && !bt.disabled) { e.preventDefault(); bt.click(); } return; }
  if (ovEl.hidden && /^[1-6]$/.test(e.key) && !busy && me()) { e.preventDefault(); startFight(+e.key - 1); }
  else if (e.key === ' ' && busy && !SKIP_OFF && !skipBtn.disabled) { e.preventDefault(); skipBtn.click(); }
});
function openLevel(){
  const b = me(); if (!b || !b.pending) return;
  levelFx();
  openOv(`<h2 id="ovt">${esc(b.name)} passe au niveau ${b.lvl} !</h2>${coachHtml('level')}
    ${cardsMsg(b) ? `<p class="msg dim lvlm">${cardsMsg(b)}</p>` : ''}${deckHtml(b)}${offersHtml(b)}${lvUnlHtml(b)}`, hubS && hubS.b === b ? { esc:hubShow } : {});
}
/* ---- écran de résultat à tuiles (hubS) ---- */
let hubS = null;
function hubFix(H){
  const b = H.b;
  if (H.due && !b.pending) { H.due = false; if (lootDueG && lootDueG.b === b) { const fo = lootDueG.foe; lootDueG = null; let L = []; try { L = lootGive(b, fo, null, H.pre); H.pre = null; } catch (err) { console.error(err); } save(); H.loot = lootStackHtml(L, {}) ? L : null; } }
}
function hubLootSum(H){
  const xs = (H.loot || []).filter(x => x && x.d && x.how !== 'ev' && x.how !== 'blocked'), c = k => xs.filter(x => x.how === k).length, ev = (H.loot || []).filter(x => x && x.how === 'ev').length;
  const p = []; if (c('equip')) p.push(`${c('equip')} équipé${c('equip') > 1 ? 's' : ''}`); if (c('chest')) p.push(`${c('chest')} au coffre`); if (c('pend')) p.push(`${c('pend')} en attente`); if (c('rec')) p.push(`${c('rec')} recyclé${c('rec') > 1 ? 's' : ''}`); if (ev) p.push(`${ev} évolution${ev > 1 ? 's' : ''}`);
  return p.join(' · ') || 'Vu';
}
/* fin de combat : renommée (bandeau compact) et vrais succès/défis séparés ; la renommée seule n'ouvre plus de page « Succès » */
function resEnd(){
  const rU = renUps.length, ren = renHtml(), ach = achHtml();
  if (rU && !ach) setTimeout(() => sfx('rare'), 300);
  return { ren:ren ? `<div class="rnb">${ren}</div>` : '', ach:ach ? `<div class="achb">${ach}</div>` : '' };
}
/* 01/01 (responsable) : teaser de rareté sur l'écran « Récompense · Butin · Stats » : meilleure rareté des cartes proposées et du butin (sans dire lesquelles : le joueur ouvre les tuiles pour voir) */
function hubRar(H, b){
  let lv = -1, lt = -1;
  try { for (const o of (b.pending || [])) if (o && ['sk', 'up', 'wq', 'wev', 'ult', 'tev', 'pev', 'qev', 'grk'].includes(o.t)) lv = Math.max(lv, cardInfo(o).r); } catch (_) {}
  try { const ds = H.loot ? H.loot.filter(x => x && x.d).map(x => x.d) : (H.pre || []); for (const d of ds) if (d && (d.t === 'g' || d.t === 'w')) lt = Math.max(lt, lootQ(d)); } catch (_) {}
  return { lv, lt };
}
function hubShow(){
  const H = hubS; if (!H || !st.roster.includes(H.b) || me() !== H.b) return;
  hubFix(H); /* butin sans décision (rien d'équipé d'office à arbitrer, aucune pièce meilleure au coffre) : validé tout seul */ if (H.loot && !H.lootDone && !H.due && H.b.lauto && !H.loot.some(x => x && x.d && ['chest', 'pend', 'box'].includes(x.how) && x.b && lootBetter(x.b, x.d))) H.lootDone = true;
  if (H.due && H.b.pending && !H.pre && lootDueG && lootDueG.b === H.b) { try { const xw = lootXW(H.b), n = lootCount(H.b) + lootJack(lootDueG.foe) + xw; H.pre = []; for (let i = 0; i < n; i++) { const d = lootDrop(H.b, lootDueG.foe, true, xw && i >= n - xw); if (d) H.pre.push(d); } } catch (e) { H.pre = null; } }
  const b = H.b, lvOn = !!H.ups, lvDone = !b.pending, lootOn = !!H.loot || H.due, lkd = !lvDone, lootDone = H.lootDone && !lkd && !!H.loot;
  if (H.stOn == null) H.stOn = stpPend(b) > 0; const stP = stpPend(b), stOn = H.stOn, stDone = stOn && !stP;
  const nL = H.loot ? H.loot.filter(x => x && x.d && x.how !== 'ev' && x.how !== 'blocked').length : 0;
  const rest = [lvOn && !lvDone ? 'ta récompense de niveau' : '', lootOn && !lootDone ? 'ton butin' : '', stOn && !stDone ? 'tes points de stats' : ''].filter(Boolean);
  const nx = !b.fights && !b.pending && !rest.length ? nextFree(b) : -1, main = b.fights ? 'Adversaire suivant' : 'Continuer';
  const names = H.cards.length ? H.cards : b.last && b.last.n ? [b.last.n] : [];
  const HR = hubRar(H, b), rvc = q => q >= 3 ? ' rv' + Math.min(4, q) : '';
  const lvT = !lvOn ? '' : lvDone ? `<button type="button" class="ftile done" id="tlv" disabled><span class="rti" aria-hidden="true">🎉</span><span class="rtt"><b>Récompense de niveau</b><small>${names.length ? esc(names.join(' · ')) : 'Choisie'}</small></span><span class="rtc" aria-hidden="true">✔</span></button>`
    : `<button type="button" class="ftile${rvc(HR.lv)}" id="tlv" data-autofocus><span class="rti" aria-hidden="true">🎉</span><span class="rtt"><b>Récompense de niveau</b><small>${H.ups > 1 ? `${H.ups} niveaux gagnés : ${H.ups} cartes à choisir` : `Niveau ${b.lvl} atteint${b.lvGain && b.lvGain.length ? ' · ' + b.lvGain.map(x => ({ hp:'❤️', str:'💪', agi:'🐱', spd:'💨', mag:'🔮' })[x[0]] + '+' + x[1]).join(' ') : ''} : choisis 1 carte`}</small></span><span class="rtc" aria-hidden="true">›</span></button>`;
  const lootT = !lootOn ? '' : lkd ? `<button type="button" class="ftile lock" id="tlt" disabled><span class="rti" aria-hidden="true">🎁</span><span class="rtt"><b>Butin</b><small>Choisis d’abord ta récompense</small></span><span class="rtc" aria-hidden="true">🔒</span></button>`
    : lootDone ? `<button type="button" class="ftile done" id="tlt"><span class="rti" aria-hidden="true">🎁</span><span class="rtt"><b>Butin</b><small>${esc(hubLootSum(H))} · revoir</small></span><span class="rtc" aria-hidden="true">✔</span></button>`
    : `<button type="button" class="ftile${rvc(HR.lt)}" id="tlt"${lvOn && !lvDone ? '' : ' data-autofocus'}><span class="rti" aria-hidden="true">🎁</span><span class="rtt"><b>Butin</b><small>${nL} objet${nL > 1 ? 's' : ''} : équiper, ranger ou recycler</small><small class="pitt" title="Après ${LOOTPIT} pièces sans rare, la suivante est au moins rare">🎯 Rare garanti dans ${Math.max(1, LOOTPIT - (b.pit | 0))} pièce${LOOTPIT - (b.pit | 0) > 1 ? 's' : ''} au plus</small></span><span class="rtc" aria-hidden="true">›</span></button>`;
  const stT = !stOn ? '' : stDone ? `<button type="button" class="ftile done" id="tst"><span class="rti" aria-hidden="true">📊</span><span class="rtt"><b>Points de stats</b><small>Répartis · revoir</small></span><span class="rtc" aria-hidden="true">✔</span></button>`
    : `<button type="button" class="ftile" id="tst"><span class="rti" aria-hidden="true">📊</span><span class="rtt"><b>Points de stats</b><small>${stP} point${stP > 1 ? 's' : ''} à répartir</small></span><span class="rtc" aria-hidden="true">›</span></button>`;
  const stA = (!stOn && STP.on && (b.lvl || 1) >= 2 && H.ups && st.roster.includes(b)) ? `<button type="button" class="ftile auto" id="tst"><span class="rti" aria-hidden="true">📊</span><span class="rtt"><b>Points de stats</b><small>${b.stpa ? '🤖 Auto : placés pour toi · toucher pour changer' : 'Rien à répartir · revoir'}</small></span><span class="rtc" aria-hidden="true">›</span></button>` : ''; /* 02/01 (demande du responsable) : la tuile reste TOUJOURS là sur l'écran de résultat, grisée quand l'Auto a tout placé, pour reprendre la main sans quitter l'écran */
  const btns = `<div class="row vbtns"><button class="go" type="button" id="tnext"${rest.length ? ' disabled' : ' data-autofocus'}${rest.length ? ' title="Termine d’abord : ' + esc(rest.join(' · ')) + '"' : ''}>${rest.length ? '🔒 ' : ''}${main}${rest.length ? '' : ' ›'}</button><button type="button" id="treplay">🔁 Revoir</button>${lastFight && lastFight.sd ? '<button type="button" id="tshare">🔗 Partager</button>' : ''}${nx >= 0 ? `<button type="button" id="tplay" class="vnext"><span>Jouer avec ${esc(st.roster[nx].name)}</span><small>⚔ ${st.roster[nx].fights}/${maxF(st.roster[nx])} combats</small></button>` : ''}</div>`;
  const openLv = () => { if (!b.pending) return; openOv(`<h2 class="lvh" id="ovt">${H.ups > 1 ? `+${H.ups} niveaux <small>${b.pending ? 'choisis ta carte' : ''}</small>` : `Niveau ${b.lvl} <small>choisis 1 carte sur ${b.pending.length}</small>`}</h2>${OFFJ.on && OFFJ.pity > 0 ? (() => { const left = Math.max(1, OFFJ.pity - (b.lvp || 0)); return `<p class="pityl" title="Une carte rare ou mieux est garantie au plus tard toutes les ${OFFJ.pity} offres de niveau">🎯 ${(b.pending || []).some(x => x && x.t === 'sk' && SK[x.id] && rarOf(x.id) >= 2) ? 'Carte rare dans cette offre' : `Rare garantie dans ${left} niveau${left > 1 ? 'x' : ''} au plus`}</p>`; })() : ''}${coachHtml('level')}
      ${hubTabsHtml('lv')}${stpStripHtml(b)}${cardsMsg(b) ? `<p class="msg dim" style="margin-top:-4px">${cardsMsg(b)}</p>` : ''}${offersHtml(b)}${lvUnlHtml(b)}${lootOn ? '<p class="small dim lvlm">🎁 Ton butin t’attend ensuite sur l’écran de résultat.</p>' : ''}`, { esc:hubShow });
    lootBind(ovc); hubTabsBind(ovc); };
  const openLt = () => { if (b.pending || !H.loot) return; openLootScreen(b, H.loot, () => { H.lootDone = true; hubShow(); }, { label:H.lootDone ? 'Fermer ›' : 'Valider ›', back:true, head:hubTabsHtml('lt') + stpStripHtml(b), bind:hubTabsBind }); };
  const openSt = () => openStatsScreen(b, hubShow); H.fn = { lv:openLv, lt:openLt, st:openSt };
  const go = () => { if (lvOn && !lvDone) return openLv(); if (lootOn && !lootDone && !lkd) return openLt(); if (stOn && !stDone) return openSt(); const t = ovc.querySelector('#tnext'); if (t && !t.disabled) t.click(); };
  let nEq = 0; try { nEq = lootBin(b).filter(d => lootBetter(b, d)).length; } catch (_) {} /* 02/01 (simulation 11, 5 agents sur 6) : des pièces meilleures dormaient au coffre, rien ne le disait */
  const eqB = nEq > 0 ? `<button type="button" class="ghost tleq" id="tleq">⚡ Équiper les ${nEq} meilleure${nEq > 1 ? 's' : ''} pièce${nEq > 1 ? 's' : ''} du coffre</button>` : '';
  openOv(`${H.top}<div class="ftiles">${lvT}${lootT}${stT}${stA}</div>${eqB}${H.renH}${H.bkH}${H.achH}${btns}`, { esc:go });
  { const top = Math.max(!lvDone && lvOn ? HR.lv : -1, !lootDone && !lkd && lootOn ? HR.lt : -1); /* teaser une seule fois par écran de résultat */
    if (top >= 3 && !H.tz) { H.tz = 1; const leg = top === 4, setT = top >= 5, t = document.createElement('div'); /* 02/01 : le teaser suit la rareté EXACTE (épique, légendaire, panoplie) : une pièce de panoplie n'est pas un légendaire */
      const both = !lvDone && lvOn && HR.lv >= 3 && !lootDone && !lkd && lootOn && HR.lt >= 3, w2 = both ? 'tes récompenses et ton butin' : (!lvDone && lvOn && HR.lv >= 3) ? 'tes récompenses' : 'ton butin';
      t.className = 'hubtz' + (leg ? ' leg' : setT ? ' setp' : ''); t.setAttribute('role', 'status'); t.innerHTML = `<b>${leg ? '🌟 Légendaire !' : setT ? '🧩 Panoplie !' : '💎 Épique !'}</b><span>Il y a ${leg ? 'du légendaire' : setT ? 'une pièce de panoplie' : 'de l’épique'} dans ${w2}</span>`; ovc.appendChild(t);
      t.addEventListener('click', () => t.remove()); setTimeout(() => { try { t.remove(); } catch (_) {} }, leg ? 2400 : 1800);
      try { if (!reduce) { sfx(leg ? 'rare' : 'pick'); if (leg) sfx('level'); const R = RAR[top]; screenFlash(R.c, leg ? 0.45 : 0.25); } } catch (_) {} } }
  if (!H.wsb && [3, 5, 10, 15, 20, 30, 50].includes(b.ws || 0) && lvDone !== undefined) { H.wsb = 1; try { if (!reduce) { sfx(b.ws >= 10 ? 'rare' : 'pick'); uiBurst('#ff8a3c', ['🔥', '✨'], b.ws >= 10 ? 16 : 8); } } catch (_) {} } /* série de victoires : petite gerbe aux paliers */
  if (H.bkH && !H.bks) { H.bks = 1; try { if (!reduce) sfx('pick'); } catch (_) {} } /* paliers de cartes franchis : petit son */
  const q = id => ovc.querySelector(id);
  if (q('#tleq')) q('#tleq').addEventListener('click', () => { const n = lootAutoEq(b); if (n) { try { checkAch({ b }); } catch (_) {} toast(`⚡ ${n} objet${n > 1 ? 's' : ''} équipé${n > 1 ? 's' : ''}`); } hubShow(); });
  if (q('#tlv') && !q('#tlv').disabled) q('#tlv').addEventListener('click', openLv);
  if (q('#tlt') && !q('#tlt').disabled) q('#tlt').addEventListener('click', openLt);
  if (q('#tst')) q('#tst').addEventListener('click', () => { H.stOn = true; openSt(); });
  q('#treplay').addEventListener('click', replayFight); const rsh = q('#tshare'); if (rsh) rsh.addEventListener('click', shareFight);
  const tp = q('#tplay'); if (tp) tp.addEventListener('click', () => { hubS = null; selectSlot(nx); });
  q('#tnext').addEventListener('click', () => {
    if (rest.length) return; hubS = null; closeOv(); tab = 'combat'; special = null;
    idle(); foesOpen = !!b.fights && !b.pending; refresh(); const rv = bodyEl.querySelector('.rival'); if (rv && matchMedia('(max-width:899px)').matches) rv.scrollIntoView({ behavior:'smooth', block:'center' });
  });
}
/* ---- 31/12 : POINTS DE STATS (2 par niveau) : écran de répartition + barre de navigation entre les trois choix d'un niveau (cartes, butin, stats) ---- */
const STPN = { hp:['❤️', 'Vie', 'Survie'], str:['💪', 'Force', 'Armes, techniques'], agi:['🐱', 'Agilité', 'Esquive, critiques'], spd:['💨', 'Vitesse', 'Plus d’actions'], mag:['🔮', 'Magie', 'Sorts'] };
const stpTot = (b, draft, frac) => { const c = Object.assign(Object.create(Object.getPrototypeOf(b)), b, { stp:draft }); const P = statParts(c), o = {}; for (const k of STP.K) o[k] = frac ? P[k].total - stpBonus(c, k) + stpRaw(c, k) : P[k].total; return o; };
const STPI = { hp:'Plus de PV : tu encaisses plus longtemps. Utile à tout le monde, vital pour un tank.', str:'Dégâts des armes, techniques et sorts martiaux ; armes de Force : chance de Choc (étourdit). Presque inutile pour un mage.', agi:'Esquive les coups et augmente les critiques ; armes d’Agilité : chance de coup précis (+50 % de dégâts).', spd:'Tu agis plus souvent ; armes de Vitesse : chance d’entaille (saignement).', mag:'Dégâts et effets de tes sorts (armure, gel, étourdissement) ; armes de Magie : brûlure ou givre sur le coup. Presque inutile pour un guerrier.' };
const stpAdvice = b => { const f = stpAuto(b), l = STP.K.map(k => [k, f[k] || 0]).filter(x => x[1] >= 0.1).sort((x, y) => y[1] - x[1]); return l.length ? l.map(x => `${STPN[x[0]][1]} ${Math.round(x[1]*10)*10} %`).join(' · ') : ''; };
function stpBreak(b, k, draft, tot){ /* 02/01 : d'où vient chaque stat : BASE (niveau, points, voies) · PASSIFS (boosters, cartes de donjon, maîtrises : calculés sur la base, pas sur l'équipement) · ÉQUIPEMENT (pièces, panoplies, armes) ; le prérequis d'une pièce se juge sur base + passifs, SANS équipement */
  try { const P = statParts(Object.assign(Object.create(Object.getPrototypeOf(b)), b, { stp:draft }))[k]; if (!P) return ''; let eq = 0, pa = 0, pl = 0; for (const x of P.parts) { if (/^(g:|w:)/.test(x.id)) eq += x.v; else if (x.id === 'pal') pl += x.v; else if (SK[x.id] && x.id !== raceOf(b)) pa += x.v; }
    const bs = tot - eq - pa - pl, f = v => sdv(k, v), seg = (lab, v, c, t) => `<i class="bd ${c}" title="${t}">${lab} <b>${v < 0 ? '' : ''}${f(v)}</b></i>`;
    return `<span class="stpbd">${seg('Base', bs, 'b', 'Niveau, points de stats, voies de niveau')}${pa ? seg('+ Passifs', pa, 'p', 'Boosters, cartes de donjon, maîtrises : calculés sur ta base (pas sur l’équipement)') : ''}${eq ? seg('+ Équip.', eq, 'e', 'Pièces d’équipement, panoplies et armes') : ''}${pl ? seg('+ Palier', pl, 'l', 'Bonus de palier de stat (25/50/100/150)') : ''}</span>`; } catch (_) { return ''; } }
function stpMarg(b, draft, k){ // 31/12 : ce que rapporte le PROCHAIN point dans cette stat, en chiffres (stat gagnée + effet concret)
  try { const T0 = stpTot(b, draft, 1), d2 = Object.assign({}, draft, { [k]:(draft[k] || 0) + 1 }), T1 = stpTot(b, d2, 1), ds = T1[k] - T0[k], L = b.lvl || 1, dv = ttkDiv(L), f1 = v => String(Math.max(v > 0 ? 1 : 0, Math.round(v))); /* 31/12 : jamais de décimales à l'écran de stats */
    const c = Object.assign(Object.create(Object.getPrototypeOf(b)), b, { stp:draft }), E = eff(c), a = { f:c, s:E }; let fx = '';
    if (k === 'hp') fx = '';
    else if (k === 'str') { const w = weaponsOf(c).find(x => SK[x] && SK[x].dmg), ty = fmTyp(L), fm = x => Math.max(FMF.lo, Math.min(FMF.hi, x/ty)), wd = w ? wDmg(c, w) : 0, dd = (ds*1.2 + wd*(fm(E.str + ds) - fm(E.str)))*hitLv(L)/dv; fx = `≈ +${f1(dd)} dégâts par coup d’arme, techniques comprises`; } /* 31/12 : le calcul tient compte du facteur de Force des armes (avant : « +1 dégât », sous-estimé) */
    else if (k === 'mag') { const sp = actEquipped(c).filter(id => actKind(id) === 's' && FUSD[id]); if (!sp.length) fx = 'aucun sort équipé'; else { const kk = sp.reduce((n, id) => n + FUSD[id].k*upv(c, id)*elRamp(FUSD[id], a), 0)/sp.length, d = (spwOf(c, Object.assign({}, E, { mag:E.mag + ds })) - spwOf(c, E))*kk*spx(a)/dv; fx = `≈ +${f1(d)} dégâts par sort`; } }
    else if (k === 'agi') { const cr0 = critAg(E.agi)*100, dcr = (critAg(E.agi + ds) - critAg(E.agi))*100; fx = `esquive +${f1(ds*2.5)} % (6 % à égalité d’Agilité) · critique ${Math.round(cr0)} % (+${dcr >= 1.5 ? Math.round(dcr) : dcr.toFixed(1).replace('.', ',')})`; }
    else { const sp0 = spdEff(E.spd, L), sp1 = spdEff(E.spd + ds, L), T = fmTyp(L)*0.8 + 3, rel = Math.round(((sp0 + 3)/T - 1)*100), gain = Math.max(0, Math.round(((sp1 + 3)/(sp0 + 3) - 1)*1000)/10); fx = `actions : ${rel >= 0 ? '+' : ''}${rel} % vs Vitesse typique · ${gain > 0 ? '+' + String(gain).replace('.', ',') : '0'} % d’actions par point${E.spd > fmTyp(L)*0.8 ? ' (rendement décroissant)' : ''}`; }
    return `+1 pt = <b>+${sdv(k, ds) < 1 && ds > 0 ? 1 : sdv(k, ds)}</b>${fx ? ' · ' + fx : ''}${k !== 'hp' && SPAL.on && palNext(T0[k]*SDS) ? `<span class="stpnx"><br>🎯 palier ${palNext(T0[k]*SDS)[0]} : +${Math.round(palNext(T0[k]*SDS)[1]*100)} %</span>` : ''}`; } catch (_) { return ''; } }
function stpStripHtml(b){ return ''; /* 31/12 : plus de résumé de stats sur les écrans de cartes et de butin (retour du responsable) */ // résumé des stats actuelles, en tête des écrans de cartes et de butin
  const T = stpTot(b, b.stp || {}), p = stpPend(b);
  return `<div class="stpstrip" role="note" aria-label="Statistiques de ${esc(b.name)}">${STP.K.map(k => `<span class="stpc"><i aria-hidden="true">${STPN[k][0]}</i><b>${sdv(k, T[k])}</b></span>`).join('')}</div>`;
}
function hubTabsHtml(cur){
  const H = hubS; if (!H) return ''; const b = H.b, lvOn = !!H.ups, lootOn = !!H.loot || H.due, stOn = !!H.stOn, p = stpPend(b);
  const t = (id, ic, nm, on, s2) => on ? `<button type="button" class="hbt${cur === id ? ' cur' : ''}${s2 === 'done' ? ' done' : ''}${s2 === 'lock' ? ' lock' : ''}" data-ht="${id}" aria-pressed="${cur === id}"><i aria-hidden="true">${ic}</i><span>${nm}</span><em aria-hidden="true">${s2 === 'done' ? '✔' : s2 === 'lock' ? '🔒' : s2 || ''}</em></button>` : '';
  return `<nav class="hubtabs" aria-label="Choix du niveau">${t('lv', '🎉', 'Cartes', lvOn, !b.pending ? 'done' : '')}${t('lt', '🎁', 'Butin', lootOn, b.pending ? 'lock' : H.lootDone ? 'done' : '')}${t('st', '📊', 'Stats', stOn, !p ? 'done' : '+' + p)}</nav>`;
}
function hubTabsBind(root){
  const H = hubS; if (!H || !H.fn) return;
  root.querySelectorAll('[data-ht]').forEach(bt => bt.addEventListener('click', () => { const id = bt.dataset.ht, b = H.b;
    if (id === 'lv') { if (!b.pending) return toast('Tes cartes sont déjà choisies.'); return H.fn.lv(); }
    if (id === 'lt') { if (b.pending) return toast('🔒 Choisis d’abord ta carte : le butin se compare à ton équipement final.'); return H.fn.lt(); }
    return H.fn.st(); }));
}
function openStatsScreen(b, done){
  const base = Object.assign({}, b.stp || {}), draft = Object.assign({ hp:0, str:0, agi:0, spd:0, mag:0 }, base), pend0 = stpPend(b);
  const left = () => pend0 - STP.K.reduce((n, k) => n + (draft[k] - (base[k] || 0)), 0);
  const H = hubS && hubS.b === b ? hubS : null, offers = H && b.pending ? b.pending.filter(o => o && o.t === 'sk' && SK[o.id]) : [];
  const render = () => {
    const T0 = stpTot(b, base, 1), T1 = stpTot(b, draft, 1), L = left();
    const rows = STP.K.filter(k => !(k === 'str' && ((RACES[raceOf(b)] || {}).no || []).includes('str'))).map(k => { const d = draft[k] - (base[k] || 0), dv = Math.round(T1[k]) - Math.round(T0[k]);
      return `<div class="stpr" data-k="${k}"><span class="stpn"><i aria-hidden="true">${STPN[k][0]} <u>${STPN[k][1]}</u></i><small>${stpMarg(b, draft, k) || STPN[k][2]}${stpBreak(b, k, draft, T1[k])}${(() => { try { const nm = (statParts(b)[k].parts || []).filter(p => p.v > 0 && SK[p.id] && (SK[p.id].k === 'Booster' || SK[p.id].k === 'Passif')).map(p => esc(SK[p.id].n)); return nm.length ? `<span class="stpamp" title="Ces cartes augmentent cette stat : tes points en profitent">🌱 Amplifiée par ${nm.slice(0, 3).join(', ')}${nm.length > 3 ? ' +' + (nm.length - 3) : ''}</span>` : ''; } catch (_) { return ''; } })()}</small></span><span class="stpv"><b>${sdv(k, T1[k])}</b>${sdv(k, T1[k]) - sdv(k, T0[k]) ? `<em>${dv > 0 ? '+' : ''}${sdv(k, T1[k]) - sdv(k, T0[k])}</em>` : ''}${k !== 'hp' && SPAL.on && palBonus(T1[k]*SDS) > palBonus(T0[k]*SDS) ? `<small class="stpp">🎯 palier ${(SPAL.T.find(x => T1[k]*SDS >= x[0]) || [])[0]} : +${Math.round(palBonus(T1[k]*SDS)*100)} % inclus</small>` : ''}</span><span class="stpb"><button type="button" class="stpm" data-sm="${k}" aria-label="Retirer un point de ${STPN[k][1]}"${d <= 0 ? ' disabled' : ''}>−</button><b class="stpq${draft[k] > 0 ? ' has' : ''}" title="Points placés dans cette stat">+${draft[k]}</b><button type="button" class="stpa" data-sp="${k}" aria-label="Ajouter un point à ${STPN[k][1]}"${L <= 0 ? ' disabled' : ''}>+</button></span></div>`; }).join('');
    const chip = o => { const ic = (typeof ICO !== 'undefined' && ICO[o.id]) || '✨', r = reqOf(o.id, b); if (!r) return `<span class="stprc" title="${esc(SK[o.id].n)}"><i>${ic}</i><b>${esc(SK[o.id].n)}</b></span>`; const ok = reqAt(b, draft, r); return `<span class="stprc ${ok ? 'ok' : 'no'}" title="${esc(SK[o.id].n)}"><i>${ic}</i><b>${esc(SK[o.id].n)}</b><em>${Object.keys(r).map(k => STNm[k] + ' ' + r[k]).join(' + ')} ${ok ? '✔' : '🔒'}</em></span>`; };
    const voies = `<div class="voie"><b>🧭 Voies de niveau</b><small>+8 % à la stat choisie · libre et gratuit</small>${VOIE.L.map(L => { if ((b.lvl || 1) < L) return `<div class="voie-r lock"><span>🔒 Niveau ${L}</span></div>`; const cur = voieOf(b, L), expl = b.vo && b.vo[L]; return `<div class="voie-r"><span>Niv.${L}</span>${VOIE.K.filter(k => !(k === 'str' && ((RACES[raceOf(b)] || {}).no || []).includes('str'))).map(k => `<button type="button" class="voie-c${k === cur ? ' on' : ''}" data-vo="${L}:${k}" aria-pressed="${k === cur}" aria-label="${STPN[k][1]} au niveau ${L}">${STPN[k][0]}</button>`).join('')}${expl ? '' : '<em>auto</em>'}</div>`; }).join('')}</div>`;
    const noStr = ((RACES[raceOf(b)] || {}).no || []).includes('str'), PRE = STP.K.filter(k => !(k === 'str' && noStr));
    const lostC = (() => { try { return actEquipped(b).filter(id => { const r = reqOf(id, b); return r && !reqAt(b, draft, r); }); } catch (_) { return []; } })();
    const pres = `<div class="voie pre"><b>🎯 Préréglage de build</b><small>${VOIE.L.filter(L => (b.lvl || 1) >= L).length ? `Voies (${VOIE.L.filter(L => (b.lvl || 1) >= L).length} × +8 %)${L > 0 ? ' + ' : ' · '}` : ''}${L > 0 ? `${L} pt${L > 1 ? 's' : ''} restant${L > 1 ? 's' : ''} : 60 % vers la stat choisie` : 'aucun point restant'}</small><div class="pre-r">${PRE.map(k => `<button type="button" class="voie-c pre-c" data-pre="${k}" aria-label="Build ${STPN[k][1]}" title="Build ${STPN[k][1]} : voies et points restants vers cette stat">${STPN[k][0]}<span class="pre-l">${STPN[k][1]}</span></button>`).join('')}</div>${lostC.length ? `<p class="pre-w">⚠️ Il manque des stats pour : ${lostC.slice(0, 3).map(i => esc(SK[i].n)).join(', ')}${lostC.length > 3 ? ` +${lostC.length - 3}` : ''} (endormies)</p>` : ''}</div>`;
    const rec = H ? `<div class="stprec">${offers.length ? `<span>🎉 Cartes proposées :</span><div class="stprcs">${offers.map(chip).join('')}</div>` : `<span>🎉 Cartes déjà choisies</span>`}${H.loot || H.due ? `<span>🎁 Butin ${b.pending ? 'après ta carte (les pièces peuvent aussi donner des stats)' : 'prêt'}</span>` : ''}</div>` : '';
    openOv(`<h2 id="ovt">📊 Points de stats ${de(b.name)}${esc(b.name)}</h2>${H ? hubTabsHtml('st') : ''}${rec}
      <p class="stpl ${L > 0 ? 'on' : 'ok'}" role="status">${L > 0 ? `<b>${L}</b> point${L > 1 ? 's' : ''} à répartir` : '✔ Tous les points sont placés'}</p>
      <p class="stpadv">💡 <b>Conseil pour ton jeu :</b> ${stpAdvice(b)}. <span class="stpadv2"> Tout mettre dans une seule stat rapporte moins : répartis.</span></p><div class="stprows">${rows}</div><details class="stpopt"${window.__stpo ? ' open' : ''}><summary>🎯 Préréglages et 🧭 voies de niveau</summary>${pres}${voies}</details><details class="stpinfo"><summary>ℹ️ À quoi sert chaque stat ?</summary><ul>${STP.K.map(k => `<li>${STPN[k][0]} <b>${STPN[k][1]}</b> : ${STPI[k]}</li>`).join('')}</ul></details><div class="stpspace" aria-hidden="true"></div>
      ${b.stpAu && STP.K.some(k => b.stpAu[k] > 0) ? `<button type="button" class="stprs stpab" id="stpab" title="Reprend les points que l’Auto a placés et coupe l’Auto : tu les replaces toi-même. Gratuit.">↩️ Reprendre la main : rendre les points placés par l’Auto <b>gratuit</b></button>` : ''}
      ${stpSpent(b) && (st.sh || 0) < stpResetCost(b) ? `<p class="stpnote">🔄 Tout réinitialiser : ${stpResetCost(b)} ✨ (il manque ${stpResetCost(b) - (st.sh || 0)})</p>` : ''}${stpSpent(b) && (st.sh || 0) >= stpResetCost(b) ? `<button type="button" class="stprs" id="stprs" title="Reprendre tous tes points pour les placer autrement (les cartes dont le prérequis n’est plus rempli seront désactivées)">🔄 Tout réinitialiser <b>${stpResetCost(b)} ✨</b></button>` : ''}<label class="stpauto" title="Les points non placés ne donnent rien"><input type="checkbox" id="stpa"${b.stpa ? ' checked' : ''}> <span>Auto à chaque niveau</span></label>
      <div class="row vbtns stpbtns"><button type="button" id="stpau">✨ Auto</button><button type="button" id="stpre" aria-label="Annuler"${L === pend0 ? ' disabled' : ''}>↺</button><button class="go" type="button" id="stpok" data-autofocus>${L > 0 ? 'Valider' : 'Valider ›'}</button></div>`, { keep:true, esc:() => { closeOv(); if (done) done(); } });
    if (H) hubTabsBind(ovc);
    ovc.querySelectorAll('.stpopt').forEach(d => d.addEventListener('toggle', () => { window.__stpo = d.open; }));
    ovc.querySelectorAll('[data-pre]').forEach(bt => bt.addEventListener('click', () => { const f = bt.dataset.pre; b.vo = b.vo || {}; for (const L of VOIE.L) if ((b.lvl || 1) >= L) b.vo[L] = f; for (const k of STP.K) draft[k] = base[k] || 0; const w = {}; for (const k of PRE) w[k] = k === f ? 0.6 : 0.4/Math.max(1, PRE.length - 1); const got = {}; PRE.forEach(k => got[k] = 0); for (let i = 0; i < pend0; i++) { let bk = PRE[0], bd = -1e9; for (const k of PRE) { const d = w[k]*pend0 - got[k]; if (d > bd) { bd = d; bk = k; } } got[bk]++; draft[bk]++; } save(); render(); }));
    ovc.querySelectorAll('[data-vo]').forEach(bt => bt.addEventListener('click', () => { const [L, k] = bt.dataset.vo.split(':'); b.vo = b.vo || {}; b.vo[+L] = k; save(); render(); }));
    ovc.querySelectorAll('[data-sp]').forEach(bt => bt.addEventListener('click', () => { if (left() > 0) { draft[bt.dataset.sp]++; render(); } }));
    ovc.querySelectorAll('[data-sm]').forEach(bt => bt.addEventListener('click', () => { const k = bt.dataset.sm; if (draft[k] > (base[k] || 0)) { draft[k]--; render(); } }));
    ovc.querySelector('#stpau').addEventListener('click', () => { const n = left(); if (n > 0) { const c = Object.assign(Object.create(Object.getPrototypeOf(b)), b, { stp:Object.assign({}, draft) }); const d = stpDist(c, n); for (const k of STP.K) draft[k] += d[k]; } render(); });
    ovc.querySelector('#stpre').addEventListener('click', () => { for (const k of STP.K) draft[k] = base[k] || 0; render(); });
    { const ab = ovc.querySelector('#stpab'); if (ab) ab.addEventListener('click', () => { const old = Object.assign({}, b.stp), n = stpAutoBack(b); if (!n) return; try { stpApplyReq(b, old); } catch (_) {} save(); refresh(); closeOv(); toast(`↩️ ${n} point${n > 1 ? 's' : ''} repris : replace-les à ta façon (Auto coupé)`); openStatsScreen(b, done); }); }
    const rs = ovc.querySelector('#stprs'); if (rs) rs.addEventListener('click', () => { if (!rs.dataset.c) { rs.dataset.c = 1; rs.innerHTML = `⚠️ Confirmer : −${stpResetCost(b)} ✨, tous tes points sont repris`; setTimeout(() => { if (rs.isConnected && rs.dataset.c) { delete rs.dataset.c; render(); } }, 3500); return; }
      const r = stpReset(b); if (!r) { toast('Impossible : il manque des éclats.'); return; } save(); closeOv(); toast(`🔄 Points repris (−${r.cost} ✨)${r.off.length || r.offG.length ? ` · ⚠️ désactivé${r.off.length + r.offG.length > 1 ? 's' : ''} : ${r.off.map(i => SK[i].n).concat(r.offG.map(g => 'équipement')).join(', ')}` : ''}`); openStatsScreen(b, done); });
    ovc.querySelector('#stpa').addEventListener('change', e => { b.stpa = e.target.checked ? 1 : 0; save(); });
    ovc.querySelector('#stpok').addEventListener('click', ev => { const rest = left(); if (rest > 0 && !ev.currentTarget.dataset.cf) { /* 01/01 (retour joueur : « 21 points à assigner, je croyais les avoir placés ») : valider avec des points restants les GARDE pour plus tard ; on demande une confirmation en 2 touches */ const bt = ev.currentTarget; bt.dataset.cf = '1'; bt.textContent = 'Garder ' + rest + ' pt' + (rest > 1 ? 's' : '') + ' pour plus tard ?'; bt.style.background = '#c0392b'; setTimeout(() => { if (bt.isConnected) { delete bt.dataset.cf; bt.textContent = 'Valider'; bt.style.background = ''; } }, 4000); return; } const old = Object.assign({}, b.stp); b.stp = Object.assign({}, draft); if (b.stpa) stpAutoSpend(b); const q = stpApplyReq(b, old); if (q.off.length || q.offG.length) toast('⚠️ Prérequis perdu : ' + q.off.map(i => SK[i].n).concat(q.offG.map(() => 'une pièce d’équipement')).join(', ')); save(); try { if (typeof checkAch === 'function') checkAch({ b }); } catch (_) {} closeOv(); if (done) done(); });
  };
  render();
}

function hubSoon(b){ let tries = 0; const go = () => { if (!hubS || hubS.b !== b) return; if (!busy && ovEl.hidden) hubShow(); else if (++tries < 40) setTimeout(go, 400); }; setTimeout(go, 650); }
function hubReopen(){ if (hubS && ovEl.hidden && !busy) hubShow(); }
function xpBarAnim(tries){ const el = (typeof ovc !== 'undefined' ? ovc : document).querySelector('.xpb[data-xa]'); if (!el) { if ((tries | 0) < 12) setTimeout(() => xpBarAnim((tries | 0) + 1), 250); return; }
  const bar = el.querySelector('i'), steps = el.dataset.xa.split(',').map(Number); el.removeAttribute('data-xa'); let j = 0;
  const go = () => { if (!bar.isConnected || j >= steps.length) return; const w = steps[j++]; if (w === 0) { bar.style.transition = 'none'; bar.style.width = '0%'; void bar.offsetWidth; bar.style.transition = ''; go(); return; } bar.style.transition = 'width .8s ease-out'; bar.style.width = w + '%'; setTimeout(go, 850); };
  go(); }
async function showToast(r){
  hubS = null; lootAfter = null; lootAfterB = null; lootDueG = r.lootDue ? { b:r.b, foe:r.lootDue } : null;
  const { win, tie, gain, dbl, foe, ups, retired, saved, gift, b, sum, jr } = r;
  hint.textContent = retired ? 'Adieux' : win ? 'Victoire' : 'Défaite';
  busy = true; // pas de nouvelle action (combat, tournoi) avant l'affichage du résultat
  try { await wait(retired ? 1700 : skipNow || speed >= 4 ? 150 : 500); } finally { busy = false; }
  let msg;
  if (retired) msg = `${RETN} défaites d’affilée : <strong>${esc(b.name)}</strong> raccroche les gants et entre au Panthéon.<span class="career">Carrière : niveau ${b.lvl} · ${b.w} victoire${b.w > 1 ? 's' : ''} pour ${b.l} défaite${b.l > 1 ? 's' : ''}${b.bws ? ` · meilleure série ${b.bws}` : ''}${b.tro ? ` · ${b.tro} trophée${b.tro > 1 ? 's' : ''} 🏆` : ''}</span> Ton prochain cogneur pourra hériter d’une de ses compétences.`;
  else if (win) msg = '';
  else msg = `${saved ? ` <strong style="color:var(--gold)">${RETN} défaites d’affilée, mais ${esc(b.name)} ${b.lvl >= 50 ? 'trouve la montagne bien raide : la <b>réincarnation</b> est la voie pour repartir plus fort' : `est ${gx(b, 'protégé', 'protégée')} avant le niveau ${PROT}`} : la série repart à zéro.</strong>` : b.streak === RETN - 1 && retZ(b) ? ' <strong style="color:var(--hit)">Troisième défaite d’affilée : la prochaine sera la dernière.</strong>' : ''}`;
  if (jr) msg += jr.win ? ` <strong style="color:var(--gold)">⚔️ Rival juré : ${jr.done ? `${esc(jr.n)} est vaincu pour de bon ! 🎁 Prime : 2 objets en plus dont une pièce rare ou mieux.` : `manche ${jr.w} sur ${JURE_WINS}.`} +${jr.ren} Renommée.</strong>` : ` <strong>⚔️ ${esc(jr.n)} mène la rivalité ${jr.l} à ${jr.w}. Revanche quand tu veux.</strong>`;
  if (!win && !retired) { try { const pf = (typeof powerCached === 'function' ? powerCached(foe) : null) ?? foe.pwc, pm = powerShown(b); /* 28/12 : plus d'attente du calcul de ⚡ (plusieurs secondes) avant d'afficher le bilan : seulement les valeurs déjà connues */ if (pf != null && pm != null && pf > pm*1.3) msg += ` <strong>Il était nettement plus fort (⚡${pf} contre ⚡${pm}) : vise un adversaire plus faible.</strong>`; } catch (_) {} }
  if (!retired && !gain) msg += ' Adversaire trop faible : pas d’XP.';
  if (!retired) { const l0 = r.l0 || (b.lvl - (ups || 0)), x0 = Math.max(0, Math.min(r.xp0 || 0, xpNeed(l0) - 1)), pc = (x, l) => Math.max(0, Math.min(100, Math.round(100*x/xpNeed(l)))), st0 = pc(x0, l0), steps = []; for (let n = 0; n < (ups || 0); n++) steps.push(100, 0); steps.push(Math.max(3, pc(b.xp, b.lvl)));
    msg += `<span class="xpb" data-xa="${steps.join(',')}" role="img" aria-label="${gain ? '+' + gain + ' XP. ' : 'Aucune XP. '}Encore ${xpNeed(b.lvl) - b.xp} XP avant le niveau ${b.lvl + 1}"><i style="width:${Math.max(3, st0)}%"></i></span><span class="xpl"><b>Niveau ${b.lvl}</b> · ${gain ? `<b class="xpg">+${gain} XP</b> · ` : ''}encore ${xpNeed(b.lvl) - b.xp} XP pour le ${b.lvl + 1}</span>`; setTimeout(xpBarAnim, 450); }
  const top = `<div class="row sp rtop"><span class="res ${win ? 'win' : 'loss'}" id="ovt">${retired ? 'Adieux' : win ? 'Victoire !' : tie ? 'Égalité' : ups ? 'Défaite, mais niveau gagné !' : 'Défaite'}</span>${retired ? '' : `<span class="num dim">+${gain} XP${dbl ? ' · 1ʳᵉ victoire ×2' : ''}${b.rc && lifeBest(b) && b.lvl - (ups || 0) < lifeBest(b) ? ` · ✦ ×${fmx(RCXM[Math.min(b.rc, RCXM.length - 1)])}` : ''}</span>`}</div><p class="msg">${msg}</p>${win && r.foe && r.foe.champ ? `<div class="perfb" role="status"><span class="perfi" aria-hidden="true">👑</span><span class="perft"><b>Champion vaincu !</b><small>${esc(r.foe.champ.n)} · +2 objets de butin</small></span><span class="perfx">×2<small>XP</small></span></div>` : ''}${fightHl(win)}${keyHl(win)}${r.perf ? `<div class="perfb" role="status"><span class="perfi" aria-hidden="true">✨</span><span class="perft"><b>Sans une égratignure !</b><small>XP de combat doublée</small></span><span class="perfx">×2<small>+${r.perf} XP</small></span></div>` : ''}${win && (b.ws || 0) >= 3 ? `<div class="wstk${b.ws >= 10 ? ' big' : ''}" role="status"><span aria-hidden="true">🔥</span> <b>${b.ws}</b> victoires d’affilée</div>` : ''}`, bkH = blkStripHtml([{ evs:r.blk || [] }]), head = () => top + lootStackHtml(r.loot) + bkH + achHtml() + `<details class="lvf"><summary><span>Détail du combat</span></summary><div class="lvfb">${sumHtml(sum)}</div></details>`;
  /* écran de résultat à tuiles : 🎉 Récompense de niveau, puis 🎁 Butin (verrouillé tant que la carte n'est pas choisie) ; chaque tuile ouvre son écran puis revient ici */
  const lootR = !retired && lootStackHtml(r.loot, {}) ? r.loot : null;
  if (!retired && (ups || lootR || lootDueG)) {
    if (ups) levelFx();
    const re = resEnd();
    hubS = { b, ups, top, bkH, renH:re.ren, achH:re.ach, loot:lootR, due:!!lootDueG, lootDone:false, cards:[], r };
    hubShow();
    return;
  }
  const nx = !retired && !b.fights ? nextFree(b) : -1;
  const main = retired ? (st.roster.length ? 'Retour à l’écurie' : canCreate() ? 'Créer un nouveau cogneur' : 'Voir le Panthéon') : b.fights ? 'Adversaire suivant' : 'Continuer';
  const lootH = lootStackHtml(r.loot), re = resEnd();
  /* un seul écran : résultat, renommée (bandeau), butin, succès/défis éventuels ; les boutons d'action y sont toujours */
  const pages = [top + re.ren + bkH + lootH + re.ach];
  const endBtns = `<div class="row vbtns pnav"><button class="go" type="button" id="tnext" data-autofocus>${main}</button><button type="button" id="treplay">🔁 Revoir</button>${lastFight && lastFight.sd ? '<button type="button" id="tshare">🔗 Partager</button>' : ''}${nx >= 0 ? `<button type="button" id="tplay" class="vnext"><span>Jouer avec ${esc(st.roster[nx].name)}</span><small>⚔ ${st.roster[nx].fights}/${maxF(st.roster[nx])} combats</small></button>` : ''}</div>`;
  const bindEnd = () => {
    ovc.querySelector('#tnext').addEventListener('click', () => {
      closeOv(); tab = 'combat'; special = null;
      if (retired) { if (st.roster.length) { idle(); refresh(); openHome(); } else { if (canCreate()) special = 'create'; refresh(); demoLoop(); if (!canCreate()) openInfo('pan'); } }
      else { idle(); foesOpen = !!b.fights && !b.pending; refresh(); const r = bodyEl.querySelector('.rival'); if (r && matchMedia('(max-width:899px)').matches) r.scrollIntoView({ behavior:'smooth', block:'center' }); }
    });
    const tp = ovc.querySelector('#tplay'); if (tp) tp.addEventListener('click', () => selectSlot(nx));
    const rp = ovc.querySelector('#treplay'); if (rp) rp.addEventListener('click', replayFight); const rsh = ovc.querySelector('#tshare'); if (rsh) rsh.addEventListener('click', shareFight);
  };
  let pi = 0; const showPg = () => { const last = pi === pages.length - 1, dots = pages.length > 1 ? `<div class="pdots" aria-label="Écran ${pi + 1} sur ${pages.length}">${pages.map((_, k) => `<i${k === pi ? ' class="on"' : ''}></i>`).join('')}</div>` : '';
    openOv(`${pages[pi]}${dots}${last ? endBtns : '<div class="row vbtns pnav"><button class="go" type="button" id="pnext" data-autofocus>Suivant ›</button></div>'}`, { esc:() => ovc.querySelector(last ? '#tnext' : '#pnext').click() });
    lootBind(ovc); if (last) bindEnd(); else ovc.querySelector('#pnext').addEventListener('click', () => { pi++; showPg(); }); };
  showPg();
}
function levelFx(){
  const s = fs[0]; if (!s) return; sfx('level');
  burst(s.x, s.y - 80, 50, 'spark', 7, 4, { max:800 }); ring(s.x, GY, 150, '#f2b33d', 8, 600); banner('Niveau ' + me().lvl);
  hint.textContent = 'Niveau supérieur : choisis une carte';
  const top = Math.max(-1, ...(me().pending || []).map(o => o.t === 'sk' || o.t === 'up' || o.t === 'wq' || o.t === 'wev' || o.t === 'ult' || o.t === 'tev' || o.t === 'pev' || o.t === 'qev' || o.t === 'grk' ? cardInfo(o).r : -1));
  if (top >= 2) { sfx('rare');
    const R = RAR[top]; setTimeout(() => banner(top === 4 ? 'Carte légendaire !' : top === 3 ? 'Carte épique !' : 'Carte rare !', R.c), 700);
    screenFlash(R.c, top === 4 ? 0.55 : 0.3); shake(top === 4 ? 0.8 : 0.4);
    ring(s.x, GY, 220, R.c, 10, 900); burst(s.x, s.y - 90, top === 4 ? 90 : 50, 'spark', 9, 5, { max:1100 });
    if (top === 4) burst(s.x, s.y - 120, 60, 'conf', 7, 1, { up:3, g:0.15, max:1800, drag:0.97 });
  }
}
// Filet de sécurité : annuler sa dernière récompense, une fois par jour et par cogneur, avant le combat suivant
function undoChoice(){
  const b = me(); if (!b || !b.last || busy || (!st.test && b.undoDay === today())) return;
  Object.assign(b, { hp:b.last.snap.hp, str:b.last.snap.str, agi:b.last.snap.agi, spd:b.last.snap.spd, mag:b.last.snap.mag, sk:b.last.snap.sk, lv:b.last.snap.lv, fights:Math.max(0, b.fights - (b.sk.includes('regen') && !b.last.snap.sk.includes('regen') ? 2 : 0)) });
  { const sn = b.last.snap; if (sn.ar != null) { b.ar = JSON.parse(sn.ar); if (!b.ar.length) delete b.ar; b.wq = JSON.parse(sn.wq); b.imb = JSON.parse(sn.imb); if (!Object.keys(b.imb).length) delete b.imb; } }
  b.pending = b.last.pending; b.sage = b.last.sage; b.lvq = b.last.lvq || 0; b.last = null; b.undoDay = today(); stat('undo'); save();
  idle(); refresh(); openLevel();
}
document.addEventListener('click', e => { { const le = e.target.closest('[data-lookedit]'); if (le) { if (busy) { toast('Apparence : après le combat'); return; } openLookEdit(me()); return; } } { const cb = e.target.closest('[data-cs]'); if (cb) { const b = me(); if (b && shop().own['s_' + cb.dataset.cs]) { costumeApply(b, cb.dataset.cs); save(); refresh(); } } } if (e.target.closest('[data-cs]')) { } else if (e.target.closest('#sage')) consultSage(); else if (e.target.closest('#undo')) undoChoice();
  const rm = e.target.closest('[data-rem]'); if (rm) { const k = rm.closest('.rival').querySelector('.rsk'); if (k) { k.hidden = !k.hidden; rm.setAttribute('aria-expanded', String(!k.hidden)); fitRem(); } } });
function lastHtml(b){
  if (!b.last || b.pending) return '';
  const L = b.last, can = st.test || b.undoDay !== today();
  return `<div class="lastc"><span>Dernier choix : <b>${esc(L.n)}</b></span>
    ${can ? `<button type="button" id="undo">↩ Annuler ce choix</button>` : `<span class="small dim">Annulation déjà utilisée aujourd’hui</span>`}</div>`;
}
let choosing = false, lootAfter = null, lootAfterB = null, lootDueG = null; // butin d'un niveau gagné : affiché sur un 2e écran APRÈS le choix de la carte
function openLootScreen(b, loot, cb, o = {}){
  openOv(`<h2 id="ovt">🎁 Butin ${de(b.name)}${esc(b.name)}</h2>${o.head || ''}${lootStackHtml(loot, { fold:true })}<div class="row" style="justify-content:space-between;align-items:center;gap:8px;margin-top:10px"><button type="button" id="lauto" class="ltbt" aria-pressed="${!!b.lauto}" title="Tri auto pour ${esc(b.name)} : équipe ce qui est mieux, recycle ce qui est moins bon (jamais épique et plus, panoplie, ni 🔒)">${b.lauto ? '✅' : '🤖'} Tri auto</button><button class="go" type="button" id="lnext" data-autofocus>${o.label || 'Continuer'}</button></div>`, o.back ? { esc:() => ovc.querySelector('#lnext').click() } : {});
  lootBind(ovc); if (o.bind) o.bind(ovc); ovc.querySelector('#lnext').addEventListener('click', () => { closeOv(); cb(); });
  if (ovc.querySelector('.lcd')) { let ub = 0; ovc.addEventListener('click', e => { if (e.target.closest('[data-lca]')) ub = 1; }, true); /* 19/12 : fermeture automatique seulement si c'est TOI qui as vidé la liste (recyclage à la main) ; un tri automatique qui vide l'écran le laissait apparaître puis disparaître */ const ob = new MutationObserver(() => { if (!ovc.isConnected || !ovc.querySelector('#lnext')) { ob.disconnect(); return; } if (!ovc.querySelector('.lcd') && ub) { ob.disconnect(); const n = ovc.isConnected && ovc.querySelector('#lnext'); if (n && !ovc.querySelector('.lcd')) n.click(); } /* 19/12 : fermeture immédiate (l'écran vide restait 450 ms) */ }); ob.observe(ovc, { childList:true, subtree:true }); } // 19/12 : tout recyclé = plus rien à voir : la fenêtre se referme toute seule (plus de « Continuer » à cliquer)
  { const au = ovc.querySelector('#lauto'); au.addEventListener('click', () => { b.lauto = b.lauto ? 0 : 1; save(); au.setAttribute('aria-pressed', !!b.lauto); au.textContent = (b.lauto ? '✅' : '🤖') + ' Tri auto'; toast(b.lauto ? 'Tri auto : les prochains butins moins bons seront recyclés' : 'Tri auto coupé'); }); }
}
// arme qui ne tient pas dans les mains : remplacer l'une des siennes (elle part au râtelier) ou ranger directement la nouvelle
function weaponAsk(b, o){
  return new Promise(res => {
    const need = handsOf(o.id), eq = weaponsEq(b), hs = handsUsed(b); let opts = eq.filter(w => hs - handsOf(w) + need <= 2).map(w => [w]);
    if (!opts.length) for (let a = 0; a < eq.length; a++) for (let c = a + 1; c < eq.length; c++) if (hs - handsOf(eq[a]) - handsOf(eq[c]) + need <= 2) opts.push([eq[a], eq[c]]);
    opts.sort((x, y) => (y[0] === o.rep) - (x[0] === o.rep));
    const box = document.createElement('div'); box.className = 'box petpick'; box.style.cssText = 'margin:10px 0';
    box.innerHTML = `<h3 style="margin:0 0 4px">🗡️ ${esc(SK[o.id].n)} : que faire ?</h3><p class="small dim" style="margin:0 0 8px">Tes mains sont pleines. L’arme mise de côté garde son niveau, sa qualité et son imprégnation.</p><div class="row" style="flex-wrap:wrap;gap:8px">${opts.map((x, j) => `<button type="button" data-wo="${j}">Remplacer ${x.map(id => esc(SK[id].n) + ' niv. ' + lvOf(b, id)).join(' + ')}</button>`).join('')}<button type="button" data-wo="s">Ranger ${esc(SK[o.id].n)} au râtelier</button><button type="button" data-wo="">Annuler</button></div>`;
    ovc.appendChild(box); box.scrollIntoView({ block:'nearest' });
    box.querySelectorAll('[data-wo]').forEach(bt => bt.addEventListener('click', () => { box.remove(); res(bt.dataset.wo === '' ? null : bt.dataset.wo === 's' ? 'store' : opts[+bt.dataset.wo]); }));
  });
}
function pqAsk(b, o){
  return new Promise(res => {
    const nm = SK[o.id].n, tw = o.id + DUPW, canTwin = !o.id.endsWith(DUPW) && !!SK[tw] && !b.sk.includes(tw) && !(b.kn || []).some(x => x.id === tw) && petsOf(b).length < petCap(b), nl = nm.toLowerCase(), box = document.createElement('div'); box.className = 'box petpick'; box.style.cssText = 'margin:10px 0';
    box.innerHTML = `<h3 style="margin:0 0 4px">🐾 ${esc(nm)} ${esc(RAR[o.q].n.toLowerCase())} : que faire ?</h3><p class="small dim" style="margin:0 0 8px">Tu as déjà un ${esc(nl)} ${esc(RAR[Math.max(1, pqOf(b, o.id))].n.toLowerCase())}.</p><div class="col" style="display:flex;flex-direction:column;gap:8px"><button type="button" class="go" data-p="up">⬆️ Améliorer mon ${esc(nl)}<br><small>Il passe ${esc(RAR[o.q].n.toLowerCase())} et garde son niveau.</small></button>${canTwin ? `<button type="button" data-p="twin">➕ Avoir deux ${esc(nl)}s<br><small>Le nouveau arrive en 2e familier, niveau 1.</small></button>` : ''}<button type="button" data-p="swap">📦 Remplacer mon ${esc(nl)}<br><small>L’ancien part au Chenil avec son niveau ; le nouveau repart au niveau 1.</small></button><button type="button" data-p="">Annuler</button></div>`;
    ovc.appendChild(box); box.scrollIntoView({ block:'nearest' });
    box.querySelectorAll('[data-p]').forEach(bt => bt.addEventListener('click', () => { box.remove(); res(bt.dataset.p || null); }));
  });
}
function actAsk(b, o){ // 27/12 : emplacements pleins → FEUILLE du bas (fond assombri) : la nouvelle carte, remplacer une carte équipée (grille d'icônes) ou la ranger à l'inventaire, ou annuler
  return new Promise(res => {
    const PAS = isPas(o.id), eqAll = PAS ? pasEquipped(b) : actEquipped(b), eq = PAS ? eqAll : ACTCAP.split ? eqAll.filter(x => ACTCAP.pool ? actCanSwap(b, x, o.id) : actKind(x) === actKind(o.id)) : eqAll, cap = PAS ? pasCap(b) : ACTCAP.split ? (ACTCAP.pool ? actCap(b) : actCapK(b, actKind(o.id))) : actCap(b), ov = document.createElement('div'); ov.className = 'actsheet';
    const rc = id => { try { return RAR[Math.max(0, Math.min(4, rdOf(b, id) | 0))].c; } catch (_) { return '#888'; } };
    const ic = id => (typeof ICO !== 'undefined' && ICO[id]) || (SK[id] && SK[id].i) || '✨';
    const q = Math.max(0, Math.min(4, o.q | 0)), C = RAR[q] || RAR[0];
    const info = (id, oo) => { if (PAS) { const r = Math.max(0, Math.min(4, (oo && oo.q != null ? oo.q : rdOf(b, id)) | 0)); let lv = ''; try { if (!(oo && oo.t)) lv = clvOk && CLV.on ? `<span class="ohd">niv. ${clOf(b, id)}</span>` : ''; } catch (_) {} return `<div class="aih"><b>${esc(pickLabel(b, id))}</b><span class="aiq" style="color:${(RAR[r] || RAR[0]).c}">${esc((RAR[r] || RAR[0]).n)}</span></div><div class="aip">${lv}</div><p class="aid">${esc((SK[id] && SK[id].d) || '')}</p>`; } let dm = ''; try { const d = dmgSplit(b, oo && oo.t ? oo : { t:'sk', id }); if (d) dm = d.h; } catch (_) {} let cd = ''; try { const c = spCd(id); if (c) cd = `<span class="ohd">⏳ <span class="pw">Recharge </span>${c}</span>`; } catch (_) {} const r = Math.max(0, Math.min(4, (oo && oo.q != null ? oo.q : rdOf(b, id)) | 0));
      return `<div class="aih"><b>${esc(pickLabel(b, id))}</b><span class="aiq" style="color:${(RAR[r] || RAR[0]).c}">${esc((RAR[r] || RAR[0]).n)}</span></div><div class="aip">${dm}${cd}</div><p class="aid">${esc((SK[id] && SK[id].d) || '')}</p>`; };
    ov.innerHTML = `<div class="actsh" role="dialog" aria-modal="true" aria-label="Emplacements de cartes pleins">
      <div class="acth"><span class="acti" style="--rc:${C.c}">${ic(o.id)}</span><div class="actt"><b>${esc(SK[o.id].n)}</b><small>${esc(C.n)} · nouvelle carte</small></div><button type="button" class="actx" data-ar="#no" aria-label="Annuler">✕</button></div>
      <div class="actinfo new">${info(o.id, o)}</div>
      <p class="actp"><b>${PAS ? `Tu portes déjà tes ${cap} passifs.` : `Tes ${cap} emplacements sont pleins.`}</b> Choisis :</p>
      <div class="actst">① Remplacer ${PAS ? 'un passif équipé' : 'une carte'} <small>(touche-le pour voir son effet)</small></div>
      <div class="actgrid">${eq.map(id => `<button type="button" data-sel="${esc(id)}" class="actb" style="--rc:${rc(id)}"><span class="aci">${ic(id)}</span><span class="acn">${esc(pickLabel(b, id))}</span></button>`).join('')}</div>
      <div class="actinfo cur" id="actcur"><span class="dim small">Touche une de tes cartes pour voir ce qu’elle fait avant de la remplacer.</span></div>
      <button type="button" class="actrep" id="actrep" data-ar="" disabled>⇄ Remplacer</button>
      <div class="actst">② Ou la garder pour plus tard</div>
      <button type="button" class="actinv" data-ar="#inv">${PAS ? '🎒 Mettre en réserve' : '🎒 Envoyer à l’inventaire'}<small>${PAS ? 'En réserve : sans effet, mais gardé. Tu pourras l’équiper depuis la fiche' : 'Tu pourras l’équiper depuis la fiche'}</small></button>
      <button type="button" class="actno" data-ar="#no">← Choisir une autre carte</button></div>`;
    document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('on'));
    const done = v => { ov.classList.remove('on'); setTimeout(() => ov.remove(), 180); res(v === '#no' ? null : v); };
    ov.querySelectorAll('[data-ar]').forEach(bt => bt.addEventListener('click', () => { if (bt.dataset.ar) done(bt.dataset.ar); }));
    const rep = ov.querySelector('#actrep'), cur = ov.querySelector('#actcur');
    ov.querySelectorAll('[data-sel]').forEach(bt => bt.addEventListener('click', () => { ov.querySelectorAll('[data-sel]').forEach(x => x.classList.toggle('sel', x === bt)); const id = bt.dataset.sel; cur.innerHTML = info(id); rep.disabled = false; rep.dataset.ar = id; rep.innerHTML = `⇄ Remplacer <b>${esc(pickLabel(b, id))}</b> par <b>${esc(SK[o.id].n)}</b>`; cur.scrollIntoView({ block:'nearest' }); }));
    ov.addEventListener('click', ev => { if (ev.target === ov) done('#no'); });
    const first = ov.querySelector('.actinv'); if (first) first.focus({ preventScroll:true });
  });
}
function pickLabel(b, id){ try { return SK[id].n; } catch (_) { return id; } }
async function chooseOffer(i){
  const b = me(); if (!b || !b.pending || choosing) return; let o = b.pending[i], extra = null;
  if (o.t === 'sk' && isWpn(o.id) && o.rep && isWpn(o.rep) && hasHands(b) && !(SK[o.id] && SK[o.id].evo === o.rep) && !ovEl.hidden) {
    choosing = true; let ans; try { ans = await weaponAsk(b, o); } finally { choosing = false; }
    if (!ans || !b.pending) return;
    if (ans === 'store') o = Object.assign({}, o, { rep:undefined, store:true }); else { o = Object.assign({}, o, { rep:ans[0] }); extra = ans[1] || null; }
  }
  if (o.t === 'pq' && b.sk.includes(o.id) && st.roster.includes(b) && !ovEl.hidden) {
    choosing = true; let ans; try { ans = await pqAsk(b, o); } finally { choosing = false; }
    if (!ans || !b.pending) return; o = Object.assign({}, o, { mode:ans });
  }
  let actSet = null; // cartes actives pleines : remplacer ou inventaire
  if (o.t === 'sk' && o.id && !o.rep && !isWpn(o.id) && ACTCAP.on && isAct(o.id) && st.roster.includes(b) && !ovEl.hidden && !b.sk.includes(o.id) && actFull(b, o.id)) {
    choosing = true; let ans; try { ans = await actAsk(b, o); } finally { choosing = false; }
    if (!ans || !b.pending) return;
    actSet = { eq:actEquipped(b).slice(), rm:ans === '#inv' ? null : ans };
  }
  let pasSet = null; // 31/12 : passifs au plafond : remplacer un passif équipé ou mettre le nouveau en réserve
  if (o.t === 'sk' && o.id && !o.rep && isPas(o.id) && PCAP.on && st.roster.includes(b) && !ovEl.hidden && !b.sk.includes(o.id) && pasEquipped(b).length >= pasCap(b)) {
    choosing = true; let ans; try { ans = await actAsk(b, o); } finally { choosing = false; }
    if (!ans || !b.pending) return;
    pasSet = { eq:pasEquipped(b).slice(), rm:ans === '#inv' ? null : ans };
  }
  let petPut = null; // familier reçu alors que les emplacements sont pleins : l'ancien part au Chenil (niveau et évolutions gardés), ou le nouveau y va directement
  if (petFullFor(b, o) && !ovEl.hidden) {
    choosing = true; let out; try { out = await petPick(b, 'Limite de familiers atteinte', `${petsOf(b).length} / ${petCap(b)} emplacements. Choisis le familier qui part au Chenil (il garde son niveau et ses évolutions) pour faire place à ${SK[o.id].n}, ou envoie ${SK[o.id].n} directement au Chenil.`, `📦 ${SK[o.id].n} va au Chenil`, o.id, o.q); } finally { choosing = false; }
    if (!out || !b.pending) return;
    if (out === '#store') petPut = 'new'; else petStash(b, out);
  }
  if (!extra && hasHands(b) && o.t === 'sk' && o.rep && handsOf(o.id) && !(SK[o.id] && SK[o.id].evo === o.rep) && handsUsed(b) - handsOf(o.rep) + handsOf(o.id) > 2) { /* 19/12 : arme à deux mains qui remplace : l'autre main (arme ou bouclier) part aussi au râtelier */
    const w = weaponsEq(b).find(k => k !== o.rep); if (w) extra = w; }
  if (!extra && hasHands(b) && o.t === 'sk' && handsOf(o.id) && !o.rep && !o.store && handsUsed(b) + handsOf(o.id) > 2) { /* mains pleines au moment du choix (butin équipé entre-temps) : l'arme la plus faible part au râtelier */
    const need = handsOf(o.id), w = weaponsEq(b).filter(k => k !== 'bouclier' && handsUsed(b) - handsOf(k) + need <= 2).sort((x, y) => wDm(x, wq(b, x), 0.5) - wDm(y, wq(b, y), 0.5))[0];
    if (w) { extra = w; toast(`🗃️ ${SK[w].n} passe au râtelier (mains pleines).`); } }
  if (extra) wStash(b, extra);
  const snap = { hp:b.hp, str:b.str, agi:b.agi, spd:b.spd, mag:b.mag, sk:b.sk.slice(), lv:Object.assign({}, b.lv || {}), fights:b.fights, ar:JSON.stringify(b.ar || []), wq:JSON.stringify(b.wq || {}), imb:JSON.stringify(b.imb || {}) }, lvq = b.lvq || 0;
  const pn = pickName(b, o); apply(b, o); if (pasSet) b.pq = pasSet.rm ? pasSet.eq.filter(s => s !== pasSet.rm).concat([o.id]) : pasSet.eq; if (actSet) b.sa = actSet.rm ? actSet.eq.filter(s => s !== actSet.rm).concat([o.id]) : actSet.eq; if (petPut === 'new' || (isPet(o.id) && st.roster.includes(b) && petsOf(b).length > petCap(b))) petStash(b, o.id); b.last = { n:pn, snap, pending:b.pending, sage:b.sage || null, lvq }; b.pending = null; b.sage = null;
  if (lvq > 0) { b.lvq = lvq - 1; b.pending = levelChoices(b, st.cards); } // récompense du niveau suivant
  checkAch({ b }); save(); closeOv();
  special = null; tab = 'combat'; idle(); refresh();
  const s2 = fs[0]; setKit(s2, b);
  const cb = o.t === 'sk' ? comboFor(b, o.id) : [];
  const ci = cardInfo(o); if (hubS && hubS.b === b) hubS.cards.push(ci.n);
  banner(cb.length ? cb[0].n + ' !' : ci.n, cb.length ? '#f2b33d' : ci.r >= 1 ? RAR[ci.r].c : '#fff1d6');
  burst(s2.x, s2.y - 80, cb.length ? 60 : 30, 'spark', 7, 4, { max:800 }); if (cb.length) { screenFlash('#f2b33d', 0.3); shake(0.5); }
  achBanner();
  const follow = () => {
    if (b.pending) setTimeout(() => { if (!busy && me() === b && b.pending && ovEl.hidden) openLevel(); }, 1100);
    else if (apBack) { const f = apBack; apBack = null; setTimeout(() => { if (!busy && ovEl.hidden) f(); }, 900); }
    else if (lvBack && typeof tourQueue !== 'undefined' && tourQueue.length) { lvBack = false; setTimeout(() => { if (!busy && ovEl.hidden) runTourQueue(); }, 900); }
    else if (lvBack) { const lb = lvBack; lvBack = false; setTimeout(() => { if (!busy && ovEl.hidden) openHome(lb === 'dun' ? 'donjons' : 'tours'); if (lb === 'dun') ovEl.scrollTop = dunY; }, 1100); }
    else if (matchMedia('(max-width:899px)').matches) { const r = bodyEl.querySelector('.rival'); if (r) r.scrollIntoView({ block:'center' }); }
  };
  if (hubS && hubS.b === b && !b.pending && !apBack && !lvBack) { hubSoon(b); return; }
  if (lootDueG && lootDueG.b === b && !b.pending) { const fo = lootDueG.foe; lootDueG = null; let L = []; try { L = lootGive(b, fo, null, hubS && hubS.b === b && hubS.pre || null); if (hubS) hubS.pre = null; } catch (err) { console.error(err); } save(); if (lootStackHtml(L, {})) { lootAfter = L; lootAfterB = b; } }
  if (lootAfter && lootAfterB === b && !b.pending) { const L = lootAfter; lootAfter = null; lootAfterB = null; let tries = 0; const go = () => { if (!busy && ovEl.hidden) openLootScreen(b, L, follow); else if (++tries > 40) follow(); else setTimeout(go, 400); }; setTimeout(go, 650); /* une autre fenêtre (nouvelle race, succès…) peut s'ouvrir d'abord : on attend qu'elle se ferme */ } else follow();
}

function start(data){
  const saved = data && data.roster ? data : load();
  if (saved && saved.roster) { try { st = repair(Object.assign(fresh(), saved, { bkv:saved.bkv || 0 })); } catch (err) { // sauvegarde inutilisable malgré la réparation : on la met de côté et on repart d'une partie neuve plutôt que d'afficher un écran mort
    console.error(err); try { localStorage.setItem(KEY + '-abimee', JSON.stringify(saved)); } catch (_) {} st = fresh(); loadWarn = 'Ta sauvegarde n’a pas pu être lue : elle a été mise de côté et une partie neuve démarre. Tu peux importer un code de sauvegarde dans l’onglet Règles.'; } }
  if (!DEV()) { st.test = false; st.cards = 3; }
  if (!st.lifo) { st.legacy.reverse(); st.lifo = true; } // l'héritage propose d'abord la retraite la plus récente
  renMigrate(); dunMigrate(); remRestore(); st.roster.forEach(prep); syncM(); sndUi(); fxUi();
  if (st.tuto == null && (st.roster.length || st.pantheon.length || st.stats.fights)) st.tuto = 'done';
  // combats interrompus (page fermée ou rechargée pendant l'animation) : on applique le résultat déjà tiré
  const cut = [];
  for (const b of st.roster.slice()) if (b.inFight && Array.isArray(b.inFight.evs) && b.inFight.foe) { try { const r = resolveFight(b); cut.push(`${b.name} : ${r.retired ? 'défaite, et départ à la retraite' : r.win ? 'victoire' : 'défaite'} contre ${r.foe.name}`); } catch (e) { b.inFight = null; } } else if (b.inFight) b.inFight = null;
  if (st.wbPend) { const x = st.roster.find(q => q.name === st.wbPend); st.wbPend = null; if (x) { const ren = addRen(x.lvl*3, 'boss du monde'); histAdd(x, { t:'Boss du monde', i:'🌍', boss:1, w:false }); st.wbRes = `${x.name} a fui le boss du monde`; cut.push(`${x.name} : boss du monde interrompu, compté comme une défaite (+${ren} Renommée)`); } }
  for (const b of st.roster) if (b.tjDay === today() && b.tjRes == null && b.tjCut !== today()) { b.tjCut = today(); cut.push(`${b.name} : tournoi interrompu, le résultat est compté`); }
  for (const b of st.roster) if (b.inDun) { const dk = DUN.find(d => d.k === b.inDun.k), r = b.inDun.r || 0, xq = Math.round((b.inDun.xp || 0)*0.5); delete b.inDun; if (dk && dk.ult) dunPenalty(b); if (xq) { try { giveXp(b, xq); } catch (e) { /* XP perdue plutôt qu'un chargement cassé */ } } cut.push(`${b.name} : donjon interrompu, compté comme une défaite (clé perdue)${r ? ` · ${r} salle${r > 1 ? 's' : ''} déjà franchie${r > 1 ? 's' : ''} : butin${xq ? ' et ' + xq + ' XP' : ''} gardé${xq ? 's' : ''}` : ''}`); }
  if (cut.length) { stat('cutFights'); save(); loadWarn = (loadWarn ? loadWarn + ' ' : '') + 'Combat interrompu, résultat compté : ' + cut.join(' · ') + '.'; }
  cur = Number.isInteger(st.cur) && st.cur >= 0 && st.cur < st.roster.length ? st.cur : 0;
  stat('sessions'); if (st.stats.lastDay !== today()) { st.stats.lastDay = today(); stat('days'); }
  refreshDay();
  resize();
  requestAnimationFrame(frame);

  if (st.roster.length) {
    idle(); special = null; refresh();
    const b = me();
    if (me().pending) selectSlot(cur); // une récompense en attente s'ouvre d'elle-même
    else if (st.tuto === 'done') openHome('ecurie'); // sinon : la vue d'ensemble de l'écurie, pas la fiche d'un cogneur
  }
  else { refresh(); demoLoop(); if (st.tuto == null) openWelcome(false); }
  save();
  if (loadWarn) showSW(loadWarn);
  if (location.protocol !== 'file:') setTimeout(() => checkUpdate().then(r => { if (r.ok && r.newer) { markUpd(true); showUpdBanner(r.remote); } }), 2500);
}

// PC : survol (ou focus) d'un adversaire = liste lisible de ses compétences
{ const tip = document.createElement('div'); tip.className = 'rtip'; tip.hidden = true; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); let cur = null;
  const hide = () => { tip.hidden = true; cur = null; };
  const show = r => { const b = me(), f = b && b.rivals && b.rivals[+r.dataset.rv]; if (!f || cur === r) return; cur = r;
    const ks = f.sk.filter(k => SK[k]).sort((a, c) => rarOf(c) - rarOf(a));
    tip.innerHTML = `<b>${esc(f.name)}</b> <span class="dim">niv. ${f.lvl}</span><ul>${ks.map(k => `<li style="--c:${SK[k].c}"><i></i>${esc(SK[k].n)}${lvOf(f, k) > 1 ? ` <em>niv. ${lvOf(f, k)}</em>` : ''}</li>`).join('')}</ul>`;
    tip.hidden = false; const rc = r.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    tip.style.left = Math.max(8, rc.left - tw - 10) + 'px'; tip.style.top = Math.max(8, Math.min(innerHeight - th - 8, rc.top + rc.height/2 - th/2)) + 'px'; };
  if (matchMedia('(hover:hover) and (pointer:fine) and (min-width:900px)').matches) {
    document.addEventListener('mouseover', ev => { const r = ev.target.closest && ev.target.closest('.rival[data-rv]'); if (r && !busy) show(r); else if (!r) hide(); });
    document.addEventListener('focusin', ev => { const r = ev.target.closest && ev.target.closest('.rival[data-rv]'); if (r && !busy) show(r); else hide(); });
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') hide(); }); document.addEventListener('mousedown', hide);
  } }


/* 17/12 : une carte (récompense de niveau, butin, coffre) n'est AFFICHÉE que quand tous ses calculs de ⚡ sont finis : jusque-là un voile « Calcul en cours » la remplace (voile levé au bout de 25 s au pire) */
(function(){
  const VEIL = false, SEL = '.offer, details.ltc, div.ltc, details.lcd, .rvlist', mk = c => { const o = document.createElement('span'); o.className = 'ldo'; o.setAttribute('role', 'status'); o.innerHTML = '<i class="ldsp" aria-hidden="true"></i><b>' + (c.classList.contains('rvlist') ? '<span class="ldt">Calcul des adversaires…</span>' : 'Calcul de la puissance…') + '</b>'; return o; };
  setInterval(() => {
    if (document.hidden || !VEIL) return; // 17/12 : voile retiré (cartes et liste affichées tout de suite, ⚡ et % en spinner)
    for (const c of document.querySelectorAll(SEL)) {
      if (c.dataset.ldx) continue;
      const w = c.querySelector(c.classList.contains('rvlist') ? '.pwq, .rkq[hidden], .wait' : '.wait');
      if (w && c.classList.contains('rvlist')) { const tot = c.querySelectorAll('.rival').length, left = c.querySelectorAll('.pwq, .rkq[hidden]').length, t = c.querySelector(':scope > .ldo .ldt'); if (t && tot) t.textContent = 'Calcul des adversaires… ' + Math.max(0, tot - Math.min(tot, left)) + '/' + tot; }
      if (w) { if (!c.classList.contains('ld')) { c.classList.add('ld'); c.__ld = Date.now(); c.appendChild(mk(c)); } else if (Date.now() - c.__ld > 25000) { c.dataset.ldx = 1; c.classList.remove('ld'); const o = c.querySelector(':scope > .ldo'); if (o) o.remove(); } }
      else if (c.classList.contains('ld')) { c.classList.remove('ld'); const o = c.querySelector(':scope > .ldo'); if (o) o.remove(); }
    }
  }, 120);
})();
