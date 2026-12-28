/* 27/12 : VERSION SIMPLIFIÉE (test) — un cogneur niveau 0 contre un cogneur adverse, rien d'autre.
   Seulement des SORTS et des ARMES (tous ceux du jeu pour l'humain, avec leur rareté qui suit la courbe du niveau), ni évolution, ni familier, ni passif, aucune limite de cartes.
   À chaque action le cogneur tire UNE de ses cartes au hasard (VSIMP + vsMove, js/30), sans recharge. À chaque victoire : niveau +1 et une nouvelle carte ; une défaite renvoie à zéro (record gardé).
   État dans localStorage (clé cogneurs-vs) : n'entre jamais dans la sauvegarde du jeu. */
const VS = { K:'cogneurs-vs' }, VSTUN = { pp:10, rvp:0.3, wk:3.5 }; /* réglages mesurés (bench) : pp = un passif proposé tous les pp niveaux ; rvp = chance que le rival prenne un passif offert */
let VSP = null; const vsPool = () => VSP || (VSP = racePool('humain').filter(k => SK[k] && !SK[k].ult && ((SK[k].k === 'Sort' && (ACT.includes(k) || SPELL1.includes(k))) || (isWpn(k) && !isShield(k)) || (['Passif', 'Booster'].includes(SK[k].k) && !isPet(k) && !SK[k].syn && !/^(d_|g_|b_)/.test(k) && !isShield(k)))));
const vsSp = () => vsPool().filter(k => SK[k].k === 'Sort'), vsPa = () => vsPool().filter(k => SK[k].k !== 'Sort' && !isWpn(k)), vsWp = () => vsPool().filter(k => isWpn(k));
function vsLoad(){ try { const o = JSON.parse(localStorage.getItem(VS.K)); if (o && Number.isInteger(o.lvl) && Array.isArray(o.sk)) { const all = new Set(vsPool()); o.sk = o.sk.filter(k => all.has(k)); o.lvl = Math.max(0, Math.min(200, o.lvl)); return o; } } catch (_) {} return { lvl:0, sk:[], w:0, l:0, best:0 }; }
function vsSave(S){ try { localStorage.setItem(VS.K, JSON.stringify(S)); } catch (_) {} }
function vsFighter(name, seed, lvl, cards){
  const b = newFighter(name, 'm', String(seed), 'humain'); b.sk = cards.slice(); b.lvl = lvl + 1; // niveau d'affichage 0 = niveau moteur 1 ; aucune évolution, familier ni passif
  lvGrow(b, 1); return b;
}
function vsMove(a){ // une action = une carte tirée au hasard (sort ou arme), sans recharge ; une arme tirée frappe seule
  const cs = a.f.sk.filter(k => (SK[k] && !isWpn(k) && (ACT.includes(k) || SPELL1.includes(k))) || (isWpn(k) && !a.lost.has(k))); if (!cs.length) { a.vsw = null; return null; }
  const c = cs[Math.floor(rnd()*cs.length)]; if (isWpn(c)) { a.vsw = c; return null; } a.vsw = null; return c;
}
const vsMix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random()*(i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function vsDraw(lvl, kind, own){ // une carte au hasard : la rareté suit la courbe du niveau (comme les récompenses du jeu), puis un poids par carte
  const P = (kind === 'w' ? vsWp() : kind === 's' ? vsSp() : kind === 'p' ? vsPa() : vsPool()).filter(k => !own.includes(k) && !own.some(o => (SK[o].n === SK[k].n && SK[o].k === SK[k].k) || (SK[k].alias && (SK[o].alias === SK[k].alias || o === SK[k].alias))));
  if (!P.length) return null; /* 26/12 : pas de rareté : une seule version par carte (la plus commune) */ const mn = {}; for (const k of P) { const n = SK[k].n + '|' + SK[k].k; mn[n] = Math.min(mn[n] === undefined ? 9 : mn[n], rarOf(k)); } const L = P.filter(k => rarOf(k) === mn[SK[k].n + '|' + SK[k].k]);
  let q = Math.random()*L.reduce((x, k) => x + (SK[k].w || 1), 0); for (const k of L) { q -= SK[k].w || 1; if (q <= 0) return k; } return L[L.length - 1];
}
function vsOffer(S){ // 3 cartes : au départ trois sorts ; ensuite un sort, une arme et une carte libre
  const own = S.sk.slice(), o = []; const add = kind => { const k = vsDraw(S.lvl, kind, own.concat(o)); if (k) o.push(k); };
  if (!S.sk.length) { for (let i = 0; i < 3; i++) add('s'); return o; }
  add('s'); add('w'); if (!(VSTUN.pp > 1) || S.lvl % VSTUN.pp === 0) add('p'); while (o.length < 3) { const n = o.length; add('s'); if (o.length === n) break; } /* une catégorie épuisée (armes, passifs) est remplacée par des sorts : toujours 3 choix */ return vsMix(o); // un sort, une arme, un passif
}
function vsRvSync(S, n){ // le rival fait ses choix niveau par niveau, avec les mêmes offres que toi ; ses choix sont gardés (S.rv = cartes, S.rvo = offre de chaque niveau)
  S.rv = Array.isArray(S.rv) ? S.rv : []; S.rvo = Array.isArray(S.rvo) ? S.rvo : [];
  if (S.rvo.length !== S.rv.length) { S.rv = []; S.rvo = []; }
  while (S.rv.length < n) { const O = vsOffer({ lvl:S.rv.length, sk:S.rv }); if (!O.length) break; S.rvo.push(O); const pa = O.filter(k => !isWpn(k) && SK[k].k !== 'Sort'); /* le rival joue en joueur avisé : les passifs agissent à chaque combat sans prendre d'action (mesuré : un deck de passifs bat un rival aléatoire 59/60 au niv. 40) */ S.rv.push(pa.length && Math.random() < VSTUN.rvp ? pa[Math.floor(Math.random()*pa.length)] : O[Math.floor(Math.random()*O.length)]); }
  return S;
}
const vsRar = id => '';
const vsIco = id => (typeof ICO !== 'undefined' && ICO[id]) || (isWpn(id) ? '🗡️' : '✨');
const vsTag = id => !isWpn(id) && SK[id].k !== 'Sort' ? '🛡️ Passif · agit tout seul' : isWpn(id) ? `🗡️ Arme · ${SK[id].two ? '2 mains' : '1 main'}` : '✨ Sort';
function vsChips(S){ return S.sk.length ? S.sk.map(id => `<span class="vsch ${isWpn(id) ? 'w' : SK[id].k === 'Sort' ? 's' : 'p'}" title="${esc(SK[id].n)}" style="--rc:${'#8a93a6'}"><i aria-hidden="true">${vsIco(id)}</i>${esc(SK[id].n)}</span>`).join('') : '<span class="small dim">Aucune carte</span>'; }
function vsRvPick(S){ const i = S.rv.length - 1, O = S.rvo[i], k = S.rv[i]; if (!O || k == null) return '';
  return `<div class="vsrv"><b>🤖 Le rival choisit</b><div class="vsrvo">${O.map(id => `<span class="vsch ${id === k ? 'pk' : 'no'}" style="--rc:${'#8a93a6'}"><i aria-hidden="true">${vsIco(id)}</i>${esc(SK[id].n)}</span>`).join('')}</div></div>`; }
function vsBar(b, foe){ // pendant le combat : les cartes des deux cogneurs sous l'arène (les rangées du haut ne montrent ni armes ni passifs)
  vsBarOff(); const el = document.createElement('div'); el.id = 'vsbar';
  const row = (lab, f, cl) => `<div class="vsbr ${cl}"><b>${lab}</b>${f.sk.map(id => `<span class="vsbc" style="--rc:${'#8a93a6'}" title="${esc(SK[id].n)}"><i aria-hidden="true">${vsIco(id)}</i></span>`).join('')}</div>`;
  el.innerHTML = row('Toi', b, 'me'); /* 26/12 : plus de cartes du rival en combat */ document.body.appendChild(el);
  const place = () => { const q = document.getElementById('vsbar'); if (!q) return; const par = spdBtn.parentElement, top = Math.round(Math.max(spdBtn.getBoundingClientRect().bottom, par ? par.getBoundingClientRect().bottom : 0) + 6); q.style.top = top + 'px'; q.style.maxHeight = Math.max(60, innerHeight - top - 104) + 'px'; };
  place(); vsBarT = setInterval(place, 400); // la mise en page de l'arène bouge au départ du combat : on recale la barre
}
let vsBarT = 0; const vsBarOff = () => { clearInterval(vsBarT); const e = document.getElementById('vsbar'); if (e) e.remove(); };
function vsOpen(win){
  const S = vsLoad(), pick = S.sk.length < S.lvl + 1; vsRvSync(S, S.lvl + 1); vsSave(S);
  if (pick) {
    const O = vsOffer(S), first = !S.sk.length;
    openOv(`<h2 id="ovt"${win ? ' class="res win"' : ''}>${first ? '🧪 Choisis ton premier sort' : `${win ? 'Victoire ! ' : '🧪 '}Niveau ${S.lvl} : une nouvelle carte`}</h2>
      <div class="vsc3">${O.map(id => `<button type="button" class="vsc ${isWpn(id) ? 'w' : SK[id].k === 'Sort' ? 's' : 'p'}" data-vc="${id}"><span class="vsci" aria-hidden="true">${vsIco(id)}</span><span class="vsct"><b>${esc(SK[id].n)}</b><em>${vsTag(id)} ${vsRar(id)}</em><small>${esc(SK[id].d || '')}</small></span></button>`).join('')}</div>
      <p class="small dim vsnote">À chaque action, le cogneur tire une de ses cartes au hasard.</p>
      <div class="row"><button type="button" id="vsx">Fermer</button></div>`);
    ovc.querySelectorAll('[data-vc]').forEach(bt => bt.addEventListener('click', () => { const S2 = vsLoad(); S2.sk.push(bt.dataset.vc); vsSave(S2); closeOv(); vsOpen(); }));
  } else {
    openOv(`<h2 id="ovt">🧪 Version simplifiée</h2>
      <div class="vshd"><b>Niveau ${S.lvl}</b><span>🏆 Record : ${S.best || 0} combat${(S.best || 0) > 1 ? 's' : ''} gagné${(S.best || 0) > 1 ? 's' : ''} d’affilée</span></div>
      <p class="small dim">Un cogneur contre un cogneur. Des sorts, des armes et des passifs, sans rareté (pas de familier ni de carte de donjon). À chaque action, ton cogneur <b>tire un sort ou une arme au hasard</b> parmi les siens ; les passifs (rares : un tous les 10 niveaux) agissent tout seuls. Une défaite te renvoie à zéro.</p>
      <div class="vsdeck">${vsChips(S)}</div>
      <div class="row" style="gap:8px"><button type="button" class="go" id="vsgo" data-autofocus>⚔️ Combattre</button><button type="button" id="vsrs">↺ Recommencer</button><button type="button" id="vsx">Fermer</button></div>`);
    ovc.querySelector('#vsgo').addEventListener('click', vsFight);
    ovc.querySelector('#vsrs').addEventListener('click', e => askSure(e.currentTarget, 'Confirmer : tout effacer, record compris', () => { vsSave({ lvl:0, sk:[], w:0, l:0, best:0, rv:[], rvo:[] }); closeOv(); vsOpen(); }));
  }
  const x = ovc.querySelector('#vsx'); if (x) x.addEventListener('click', closeOv);
}
async function vsFight(){
  if (busy) return; const S = vsLoad(); closeOv();
  vsRvSync(S, S.sk.length); vsSave(S); const b = vsFighter('Toi', 101 + S.lvl, S.lvl, S.sk), rc = S.rv.slice(0, S.sk.length);
  const foe = vsFighter('Rival', Math.floor(Math.random()*1e6), S.lvl, rc); // même niveau, autant de cartes, choisies parmi les mêmes offres que toi
  let result = null; const cap = ACTCAP.on; ACTCAP.on = false; VSIMP = true;
  hint.textContent = `Version simplifiée : niveau ${S.lvl}`; skipBtn.disabled = false; speed = baseSpeed; // vitesse choisie par le joueur (bouton ×1/×2/×3), comme les autres combats
  try {
    VSIMP = true; const pr = fight(b, foe); VSIMP = false; /* même mise en scène et même vitesse que les autres combats (fight) : la simulation part en tête de fight, VSIMP n'a besoin d'être levé que là */
    const evs = await pr, last = evs && evs[evs.length - 1]; if (last && last.k === 'end') result = last.win === 0;
  } catch (err) { console.warn('version simple', err && err.stack); }
  finally { vsBarOff(); ACTCAP.on = cap; VSIMP = false; busy = false; document.body.classList.remove('fighting'); }
  idle(); refresh();
  if (result == null) return;
  const S2 = vsLoad(); const reached = S2.lvl; S2.best = Math.max(S2.best || 0, reached); if (result) { S2.w++; S2.lvl++; S2.best = Math.max(S2.best, S2.lvl); } else { S2.l++; S2.lvl = 0; S2.sk = []; S2.rv = []; S2.rvo = []; } vsSave(S2); // défaite = on repart de zéro (comme la Traversée)
  if (result) { vsOpen(true); return; } // victoire : on enchaîne directement sur le choix de la carte
  openOv(`<h2 id="ovt" class="res loss">Défaite…</h2><p class="small dim">Série de ${reached} victoire${reached > 1 ? 's' : ''}. 🏆 Record : ${S2.best}${reached >= S2.best && reached > 0 ? ' (nouveau !)' : ''}. Tu repars de zéro.</p><div class="row" style="gap:8px"><button type="button" class="go" id="vsn" data-autofocus>🔁 Repartir de zéro</button><button type="button" id="vsx">Fermer</button></div>`);
  ovc.querySelector('#vsn').addEventListener('click', () => { closeOv(); vsOpen(); }); ovc.querySelector('#vsx').addEventListener('click', closeOv);
}

/* ===== 28/12 : MANNEQUIN D'ENTRAÎNEMENT (fiche > cartes actives) : calcul pur, aucun jeton, aucune sauvegarde ===== */
const DUM = { acts: 20, runs: 8, duels: 40 };
function dummyFoe(b, hp){ const d = makeRival(b.lvl, 'humain'); d.sk = []; d.pets = []; d.gear = {}; d.hp = hp; d.str = 1; d.agi = 0; d.spd = 1; d.mag = 0; d.ul = null; return d; }
function dummyRun(b){ // un passage : dégâts par source sur les N premières actions du cogneur
  const evs = simulate(b, dummyFoe(b, 1e6)), src = {}; let acts = 0, dmg = 0;
  const add = (k, ic, dm, n = 1) => { const s = src[k] || (src[k] = { ic, dmg: 0, n: 0 }); s.dmg += dm; s.n += n; };
  const ACT = new Set(['melee', 'bolt', 'bomb', 'tornado', 'meteor', 'ult', 'rafale', 'wt', 'shuriken', 'shadow', 'bond', 'wd']);
  for (const e of evs) { if (e.k === 'end') break;
    if (e.a === 0 && !['pet', 'combo', 'react', 'burn', 'tox', 'petdot', 'second', 'potion', 'stunned'].includes(e.k)) { if (acts >= DUM.acts) break; acts++; }
    if (e.k === 'melee' && e.a === 0) { const dm = (e.hits || []).reduce((s, h) => s + (h.dmg || 0), 0), id = e.w || e.cw, nm = id && SK[id] ? SK[id].n : 'Coup d’arme'; add('w:' + (id || ''), (id && ICO[id]) || '🗡️', dm); dmg += dm; }
    else if (e.a === 0 && e.sp && e.dmg > 0) { const nm = e.fn || (SK[e.sp] && SK[e.sp].n) || e.sp; add('s:' + e.sp, (ICO[e.sp]) || '✨', e.dmg); src['s:' + e.sp].nm = nm; dmg += e.dmg; }
    else if (e.k === 'pet' && e.a === 0 && e.h && e.h.dmg) { add('p:' + e.pid, (ICO[e.pid]) || '🐾', e.h.dmg); src['p:' + e.pid].nm = (SK[e.pid] && SK[e.pid].n) || 'Familier'; dmg += e.h.dmg; }
    else if ((e.k === 'burn' || e.k === 'tox') && e.t === 1 && e.dmg) { add('d:' + e.k, e.k === 'burn' ? '🔥' : '☠️', e.dmg); src['d:' + e.k].nm = e.k === 'burn' ? 'Brûlure' : 'Poison / saignement'; dmg += e.dmg; }
    else if (e.k === 'react' && e.by === 0 && e.dmg) { add('r:' + (e.n || ''), '⚗️', e.dmg); src['r:' + (e.n || '')].nm = e.n || 'Réaction'; dmg += e.dmg; }
  }
  for (const k in src) if (!src[k].nm) { const id = k.slice(2); src[k].nm = (SK[id] && SK[id].n) || 'Coup d’arme'; }
  return { src, dmg, acts };
}
function dummyStats(b){ // moyenne sur DUM.runs passages
  const tot = {}; let dm = 0, ac = 0;
  for (let i = 0; i < DUM.runs; i++) { const r = dummyRun(b); dm += r.dmg; ac += r.acts; for (const k in r.src) { const t = tot[k] || (tot[k] = { ic: r.src[k].ic, nm: r.src[k].nm, dmg: 0, n: 0 }); t.dmg += r.src[k].dmg; t.n += r.src[k].n; } }
  const rows = Object.values(tot).map(t => ({ ic: t.ic, nm: t.nm, dmg: t.dmg / DUM.runs, n: t.n / DUM.runs })).sort((a, c) => c.dmg - a.dmg);
  return { rows, dmg: dm / DUM.runs, acts: ac / DUM.runs };
}
function dummyWin(b){ let w = 0; for (let i = 0; i < DUM.duels; i++) { const f = makeRival(b.lvl, raceOf(b)); const ev = simulate(b, f), end = ev[ev.length - 1]; if (end && end.win === 1 && !end.to) w++; } return Math.round(100 * w / DUM.duels); }
function dummyOpen(b){
  if (!b || busy) return;
  const save = { hpNow: b.hpNow, ucNow: b.ucNow }; b.hpNow = null;
  openOv(`<div class="row hpg"><button type="button" id="dmclose">← Retour</button><h2 id="ovt" style="margin:0">🎯 Mannequin</h2></div><div class="dmbody"><p class="dim small">Calcul…</p></div>`, { esc: () => closeOv() });
  ovc.querySelector('#dmclose').addEventListener('click', () => closeOv());
  setTimeout(() => { let r, w; try { r = dummyStats(b); w = dummyWin(b); } catch (err) { console.warn('mannequin', err); r = { rows: [], dmg: 0, acts: 1 }; w = 0; } b.hpNow = save.hpNow;
    const mx = Math.max(1, ...r.rows.map(x => x.dmg)), tot = Math.max(1, r.dmg), per = r.dmg / Math.max(1, r.acts);
    const rows = r.rows.map(x => `<div class="dmr"><i>${x.ic}</i><span class="dmn">${esc(x.nm)}</span><span class="dmb"><u style="width:${Math.max(3, Math.round(100 * x.dmg / mx))}%"></u></span><b>${Math.round(100 * x.dmg / tot)} %</b><em>${x.n.toFixed(1)}× · ⌀${x.n > 0.05 ? Math.round(x.dmg/x.n*10)/10 : 0}</em></div>`).join('');
    const bd = ovc.querySelector('.dmbody'); if (!bd) return;
    bd.innerHTML = `<div class="dmtop"><div><b>${Math.round(per * 10) / 10}</b><small>dégâts / action</small></div><div><b>${Math.round(r.dmg)}</b><small>sur ${DUM.acts} actions</small></div><div><b>${w} %</b><small>victoires vs un rival brut niv. ${b.lvl}</small></div></div><h3 class="skg">Qui fait les dégâts</h3>${rows || '<p class="dim small">Aucun dégât mesuré.</p>'}<p class="small dim dmfoot">Chaque ligne : part des dégâts, nombre de lancers et ⌀ dégâts par lancer. Mannequin sans défense, moyenne de ${DUM.runs} passages. Aucun jeton dépensé, rien n’est enregistré. Change tes cartes puis relance pour comparer.</p><button type="button" class="slg dmgo" id="dmagain">↻ Relancer</button>`;
    bd.querySelector('#dmagain').addEventListener('click', () => { closeOv(); dummyOpen(b); }); }, 60);
}
document.addEventListener('click', e => { const t = e.target.closest('[data-dummy]'); if (!t || busy) return; const b = me(); if (b) dummyOpen(b); });
