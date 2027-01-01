// ---------- Progression : Renommée, succès, Codex ----------
let progV = 'ren';
let pFrom = null;
function openProg(v){ if (busy && st.roster.length) return; if (v) progV = v; else if (progV === 'shop') progV = 'ren'; if (homeOpen) pFrom = subV() ? 'domaine' : homeView; else if (!ovEl.hidden) { /* déjà dans la progression : on garde l'origine */ } else pFrom = null; openOv(progHtml(), { esc:() => st.roster.length ? openHome(pFrom || undefined) : closeOv() }); ovc.classList.add('wide'); bindProg(); topLive(); }
function progHtml(){
  if (progV === 'shop') return `<div class="row hpg"><button type="button" id="pclose">${st.roster.length ? '← Retour' : 'Fermer'}</button><h2 id="ovt" style="margin:0">🛍️ Boutique</h2></div>${customHtml()}`;
  const seg = [['ren','Rang'],['chap','Chapitres'],['ach','Succès'],['codex','Glossaire'],['stats','Stats'],['pan','Panthéon'],['regles','Règles']].map(([k, n]) => `<button type="button" data-pv="${k}" aria-pressed="${progV === k}">${n}</button>`).join('');
  return `<div class="row hpg"><button type="button" id="pclose">${st.roster.length ? '← Retour' : 'Fermer'}</button><h2 id="ovt" style="margin:0">🎖️ Ton profil</h2></div>
    <div class="seg pseg" role="group" aria-label="Rubrique">${seg}</div>${progV === 'chap' ? chapPage() : progV === 'ach' ? achPage() : progV === 'codex' ? codexPage() : progV === 'stats' ? statsPage() : progV === 'pan' ? `<div class="ibody">${pantheonHtml()}</div>` : progV === 'regles' ? `<div class="ibody">${installHtml() + rulesHtml()}</div>` : renPage()}`;
}
function chapPage(){
  chapCheck(); const cur = CHAP.findIndex((c, i) => !(st.chap || {})[i]);
  return `<p class="small dim">Chaque chapitre terminé : Renommée + 2 points de Domaine.</p>` + CHAP.map((c, i) => {
    const ok = !!(st.chap || {})[i], lock = !ok && i !== cur;
    return `<div class="box chap${ok ? ' done' : ''}${lock ? ' lock' : ''}"><h3>${ok ? '✅' : lock ? '🔒' : '📖'} Chapitre ${i + 1} : ${esc(c.n)}</h3><p class="small dim">${esc(c.t)}${ok ? '' : ` · +${c.ren} Renommée`}</p>
      <ul class="rul small">${c.o.map(([t, f, g]) => { const v = Math.min(g, f()); return `<li class="${v >= g ? 'cok' : 'cno'}"><span class="cmk" aria-hidden="true">${v >= g ? '✔' : '○'}</span> ${esc(t)}${g > 1 ? ` <span class="dim">(${fr(v)} / ${fr(g)})</span>` : ''}</li>`; }).join('')}</ul></div>`; }).join('');
}
function renPage(){
  const L = renLv();
  return `<div class="rhead"><div class="rbig" aria-hidden="true">🎖️<b class="num">${L.n}</b></div><div style="flex:1;min-width:0">
      <b>${banEmo()}${esc(unl('titre') ? ecuTitle() : 'Entraîneur débutant')}</b> <span class="small dim">· niveau d’entraîneur ${L.n}</span>
      ${meter(L.into, L.need, 'var(--gold)')}<span class="small dim">${fr(L.into)} / ${fr(L.need)} Renommée pour le niveau ${L.n + 1}</span></div></div>
    ${(() => { const nx = UNL.find(u => !unl(u[1])); if (!nx) return ''; const all = UNL.filter(u => u[0] === nx[0]); let need = L.need - L.into; for (let k = L.n + 1; k < nx[0]; k++) need += RNEED(k);
      return `<div class="box nxun"><h3>🔓 Niveau ${nx[0]} · encore ${fr(need)} Renommée</h3><p>${all.map(u => `<b>${esc(u[2])}</b>`).join(' · ')}</p></div>`; })()}
    <details class="box rgain"><summary><b>Comment gagner de la Renommée</b></summary><ul class="rul small">
      <li>Combat classé : le niveau du cogneur s’il gagne (×1,5 contre plus fort), la moitié s’il perd. Adversaire trop faible : rien.</li>
      <li>Paliers de niveau 10, 20, 30, 40, 50 : 50, 150, 300, 500, 800.</li>
      <li>Succès : 25, 75 ou 200. Tournois : chaque tour gagné. Départ au Panthéon : 5 × le meilleur niveau.</li></ul></details>
    ${(() => { const li = ([lv, k, t, d]) => `<li class="${unl(k) ? 'on' : ''}"><details><summary><span class="ulv">${unl(k) ? '✅' : '🔒'} ${lv}</span><b>${esc(t)}</b></summary><p class="small dim">${esc(d)}</p></details></li>`, got = UNL.filter(u => unl(u[1])), nx0 = UNL.find(u => !unl(u[1])), todo = UNL.filter(u => !unl(u[1]) && !(nx0 && u[0] === nx0[0]));
      return `<div class="box"><h3>Ensuite <span class="small dim">· niveau d’entraîneur</span></h3>${todo.length ? `<ul class="unl">${todo.slice(0, 4).map(li).join('')}</ul>${todo.length > 4 ? `<details><summary class="small">Voir les ${todo.length - 4} suivants</summary><ul class="unl">${todo.slice(4).map(li).join('')}</ul></details>` : ''}` : '<p class="small dim">Tout est débloqué !</p>'}${got.length ? `<details><summary class="small">Déjà débloqué (${got.length})</summary><ul class="unl">${got.map(li).join('')}</ul></details>` : ''}</div>`; })()}`;
}
const SHOP = [ // [clé, nom, prix en Renommée, famille]
  ['a_desert', 'Canyon', 150, 'a'], ['a_foret', 'Clairière', 150, 'a'], ['a_port', 'Port au couchant', 200, 'a'], ['a_ruines', 'Ruines antiques', 250, 'a'], ['a_volcan', 'Volcan', 300, 'a'], ['a_crep', 'Crépuscule', 200, 'a'], ['a_nuit', 'Nuit étoilée', 400, 'a'], ['a_neige', 'Col enneigé', 400, 'a'],
  ['r_tente', 'Tente de campement', 100, 'r'], ['r_grange', 'Grange', 100, 'r'], ['r_taverne', 'Cave de taverne', 150, 'r'], ['r_cour', 'Cour d’entraînement', 150, 'r'], ['r_forge', 'Armurerie', 200, 'r']];
/* 27/12 : prix des costumes plafonnés à COSK niveaux d'entraîneur de Renommée (au niveau où ils tombent) : avant, les derniers coûtaient 8 à 10 niveaux (jusqu'à 20 pour les plus chers) alors que les premiers en coûtaient 3 */
const COSKP = 5, cosLvOf = pr => { let n = 1, t = pr; while (n < 99 && t >= RNEED(n)) { t -= RNEED(n); n++; } return n; };
COSTUMES.forEach(c => { c.p = Math.min(c.p, Math.round(COSKP*RNEED(cosLvOf(c.p))/100)*100); });
SHOP.push(...COSTUMES.map(c => ['s_' + c.k, `${RACES[c.race].i} ${c.n}`, c.p, 's']));
const shopCash = () => Math.max(0, Math.round((st.ren || 0) - (shop().spent || 0)));
function shopHtml(){
  const P = arenaPool(), fix = st.arena && P.includes(st.arena) ? st.arena : '', cash = shopCash(), own = shop().own;
  const prev = k => { const A = ARENA[k]; return A ? `background:linear-gradient(180deg,${A.sky[0]},${A.sky[1]} 55%,${A.sand ? A.sand[0] : A.sky[2]})` : ''; };
  const tile = ([k, n, price, f]) => { const have = own[k], lk = f === 'a' && ARENA[k.slice(2)] && ARENA[k.slice(2)].lock && !unl(ARENA[k.slice(2)].lock), ok = !lk && cash >= price;
    const sw = f === 'a' ? `<span class="shsw" style="${prev(k.slice(2))}"></span>` : `<span class="shsw shr">${({ tente:'⛺', grange:'🌾', taverne:'🍺', cour:'🏋️', forge:'⚒️', armure:'🤖' })[k.slice(2)] || '🏠'}</span>`;
    if (f === 's') { const C = COSTUMES.find(c => c.k === k.slice(2)), rl = C && !unl('race_' + C.race) && C.race !== 'humain'; return `<div class="shi${have ? ' own' : ''}${rl ? ' lkd' : ''}"><span class="shsw shr">${C ? C.i : '🎭'}</span><span class="shn">${n}</span>${have ? '<span class="shown">✓ Acheté</span>' : rl ? `<span class="shlk">🔒 Race : entraîneur niv. ${RACES[C.race].lvl}</span>` : `<button type="button" class="shb buy" data-buy="${k}" ${cash >= price ? '' : 'disabled'}>🎖️ ${fr(price)}</button>`}</div>`; }
    const act = have ? (f === 'a' ? `<button type="button" class="shb${fix === k.slice(2) ? ' on' : ''}" data-arena="${k.slice(2)}" aria-pressed="${fix === k.slice(2)}">${fix === k.slice(2) ? '✓ Fixé' : 'Fixer'}</button>` : '<span class="shown">✓ Acheté</span>')
      : lk ? `<span class="shlk">🔒 Entraîneur niv. ${UNL.find(u => u[1] === ARENA[k.slice(2)].lock)[0]}</span>` : `<button type="button" class="shb buy" data-buy="${k}" ${ok ? '' : 'disabled'}>🎖️ ${price}</button>`;
    return `<div class="shi${have ? ' own' : ''}">${sw}<span class="shn">${n}</span>${act}</div>`; };
  return `<div class="box shop"><div class="shcash"><b class="num">${cash.toLocaleString('fr-FR')}</b><span>Renommée dépensable<small>Dépenser ne baisse pas ton niveau d’entraîneur.</small></span></div>
    <h4 class="skg">Décors d’arène <span class="dim">${P.length}/${Object.keys(ARENA).length}</span></h4>
    <div class="arn" role="group" aria-label="Décor de l’arène"><button type="button" data-arena="" aria-pressed="${!fix}">🎲 Au hasard parmi mes décors</button></div>
    <div class="shg"><div class="shi own"><span class="shsw" style="${prev('base')}"></span><span class="shn">Arène de pierre</span><button type="button" class="shb${fix === 'base' ? ' on' : ''}" data-arena="base" aria-pressed="${fix === 'base'}">${fix === 'base' ? '✓ Fixé' : 'Fixer'}</button></div>${SHOP.filter(x => x[3] === 'a').map(tile).join('')}</div>
    <h4 class="skg">Salles d’attente <span class="dim">${roomPool().length}/${WROOM.length}</span></h4><p class="small dim" style="margin:0 0 6px">Chaque cogneur patiente dans l’une de tes salles, tirée au hasard.</p>
    <div class="shg"><div class="shi own"><span class="shsw shr">🪨</span><span class="shn">Vestiaire de pierre</span><span class="shown">✓ De base</span></div>${SHOP.filter(x => x[3] === 'r').map(tile).join('')}</div>
    <h4 class="skg">Costumes <span class="dim">${COSTUMES.filter(c => own['s_' + c.k]).length}/${COSTUMES.length}</span></h4><p class="small dim" style="margin:0 0 6px">Achète-les ici, mets-les depuis la fiche d’un cogneur de la bonne race. Purement esthétique.</p>
    ${fh('cost', '🎭', 'Un <b>costume</b> change l’allure d’un cogneur, sans bonus. Un seul porteur à la fois : « Prendre » le passe à un autre.')}${costumeShopHtml(cash, own)}</div>`;
}
/* 17/12 : boutique des costumes, par race puis par classe, avec aperçu dessiné (calcul différé : csPaint) */
const CSORD = ['tank', 'heal', 'melee', 'dist', 'mage', 'pois', 'fun'];
const csPill = c => { const q = CSCLS[c.cl] || CSCLS.fun; return `<span class="cscl cl-${c.cl}" title="Thème : ${q[1]}">${q[0]} ${q[1]}${c.sx ? ' · ♀' : ''}</span>`; };
function costumeShopHtml(cash, own){
  const races = Object.keys(RACES).filter(k => COSTUMES.some(c => c.race === k)).sort((a, b) => (RACES[a].lvl || 0) - (RACES[b].lvl || 0));
  return races.map(rk => { const R = RACES[rk], open = rk === 'humain' || unl('race_' + rk), L = COSTUMES.filter(c => c.race === rk).sort((a, b) => CSORD.indexOf(a.cl) - CSORD.indexOf(b.cl) || a.p - b.p), got = L.filter(c => own['s_' + c.k]).length, un = UNL.find(u => u[1] === 'race_' + rk);
    let body = '';
    for (const c of L) { const have = own['s_' + c.k];
      body += `<div class="csi cl-${c.cl}${have ? ' own' : ''}${open ? '' : ' lk'}"><canvas class="csp" width="176" height="224" data-csp="${c.k}" aria-hidden="true"></canvas><span class="shn">${esc(c.n)}</span>${csPill(c)}${have ? '<span class="shown">✓ Acheté</span>' : !open ? `<span class="shlk">🔒 Race niv. ${un ? un[0] : '?'}</span>` : `<button type="button" class="shb buy" data-buy="s_${c.k}" ${cash >= c.p ? '' : 'disabled'} aria-label="Acheter ${esc(c.n)} : ${fr(c.p)} Renommée">🎖️ ${fr(c.p)}</button>`}</div>`; }
    return `<details class="csr" ${open ? 'open' : ''}><summary><span class="csri">${R.i}</span><b>${R.n}</b><span class="small dim">${got}/${L.length}</span>${open ? '' : `<span class="shlk">🔒 Entraîneur niv. ${un ? un[0] : '?'}</span>`}</summary><div class="csg">${body}</div></details>`; }).join('');
}
const csStub = k => { const C = COSTUMES.find(c => c.k === k), L = lookFor('Aperçu', C.sx || 'm', 'csprev-' + C.race, C.race); L.cs = k; Object.assign(L, JSON.parse(JSON.stringify(C.f))); L.big = L.race ? 1 : 1; return { look:L, sk:[], hp:60, str:2, agi:2, spd:2 }; };
function csPaint(root){ /* aperçus des costumes visibles, quelques-uns par image pour ne pas figer l'ouverture */
  const todo = [...root.querySelectorAll('canvas[data-csp]')].filter(c => !c.dataset.done && c.closest('details[open]')); let i = 0;
  const step = () => { const t0 = performance.now(); while (i < todo.length && performance.now() - t0 < 12) { const c = todo[i++]; if (!c.isConnected) continue; c.dataset.done = 1; try { portrait(c, csStub(c.dataset.csp), 1.7); } catch (e) {} } if (i < todo.length) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
let shV = 'a'; // onglet de la boutique : a décors · r salles · c costumes · b bannière
function customHtml(){
  let h = '';
  { const full = shopHtml(), iA = full.indexOf('<h4 class="skg">Décors'), iR = full.indexOf('<h4 class="skg">Salles'), iC = full.indexOf('<h4 class="skg">Costumes'), end = full.lastIndexOf('</div>');
    const tabs = [['a', '🏞️', 'Décors'], ['r', '🏠', 'Salles'], ['c', '🎭', 'Costumes']]; if (unl('banniere')) tabs.push(['b', '🚩', 'Bannière']); if (!tabs.some(t => t[0] === shV)) shV = 'a';
    const bar = `<div class="seg shseg" role="group" aria-label="Catégorie d’achat">${tabs.map(([k, i, n]) => `<button type="button" data-shv="${k}" aria-pressed="${shV === k}"><span aria-hidden="true">${i}</span> ${n}</button>`).join('')}</div>`;
    h += full.slice(0, iA) + bar + (shV === 'a' ? full.slice(iA, iR) : shV === 'r' ? full.slice(iR, iC) : shV === 'c' ? full.slice(iC, end) : '') + '</div>'; }
  if (unl('banniere') && shV === 'b') { const B = st.ban || { c:-1, e:-1 };
    h += `<div class="box"><h3>Bannière de l’écurie</h3>
      <div class="bans" role="group" aria-label="Couleur">${BANC.map((c, i) => `<button type="button" class="banc" data-banc="${i}" aria-pressed="${B.c === i}" style="--bc:${c}" aria-label="Couleur ${i + 1}"></button>`).join('')}</div>
      <div class="bans" role="group" aria-label="Emblème">${BANE.map((e, i) => `<button type="button" class="bane" data-bane="${i}" aria-pressed="${B.e === i}">${e}</button>`).join('')}</div>
      ${st.ban ? '<button type="button" id="banoff" class="small" style="margin-top:6px">Retirer la bannière</button>' : ''}</div>`; }
  return h;
}
function achPage(){
  const got = ACH.filter(a => st.ach[a[0]]).length, byT = [0, 1, 2].map(t => ACH.filter(a => a[3] === t && st.ach[a[0]]).length + '/' + ACH.filter(a => a[3] === t).length);
  return `<p class="small dim">${got}/${ACH.length} succès · 🥉 ${byT[0]} · 🥈 ${byT[1]} · 🥇 ${byT[2]}</p>
    ${(() => { const card = ([k, n, d, t]) => `<div class="ach t${t}${st.ach[k] ? ' on' : ''}"><b>${st.ach[k] ? ACHI[t] : '🔒'} ${esc(n)}</b><span class="atier">${ACHT[t]} · +${ACHR[t]}</span><span class="ad">${esc(d)}</span></div>`, G = ACH.filter(a => st.ach[a[0]]), T = ACH.filter(a => !st.ach[a[0]]);
      return `${G.length ? `<div class="achs">${G.map(card).join('')}</div>` : ''}${T.length ? `<h3 class="kd">À obtenir <span class="small dim">${T.length}</span></h3><div class="achs">${T.slice(0, 8).map(card).join('')}</div>${T.length > 8 ? `<details><summary class="small">Voir les ${T.length - 8} autres</summary><div class="achs" style="margin-top:6px">${T.slice(8).map(card).join('')}</div></details>` : ''}` : ''}`; })()}`;
}
const cxUniverse = () => [...new Set([...IDS, ...RSKL, ...DUNIDS, ...Object.keys(SK).filter(id => id.startsWith('f_') || (!SK[id].dup && !id.endsWith(DUPW)))])].filter(id => SK[id] && !id.endsWith(DUPW)); /* tout le jeu, sauf les jumeaux « #2 » (évolutions de sorts et d'armes comprises) */
function cxAll(tile){
  const rn = k => k && RACES[k] ? `${RACES[k].i} ${RACES[k].n}` : 'Général', det = (ic, ttl, L, body, ac) => { const g = L.filter(id => st.got[id]).length; return `<details class="cxd" style="--ac:${ac}"><summary><span class="cxdi">${ic}</span><span class="cxdt"><b>${ttl}</b><small>${g} / ${L.length}</small></span><span class="cxdp">${Math.round(100 * g / (L.length || 1))} %</span></summary><div class="cxdb">${body}</div></details>`; };
  const D = DUNCATS.map(d => { const L = DUNX.filter(r => r.dk === d.k).map(r => r.id).filter(id => SK[id]), rs = [...new Set(L.map(id => DUNX.find(r => r.id === id).dr || ''))];
    return det(d.i, d.n, L, rs.map(r => { const M = L.filter(id => (DUNX.find(x => x.id === id).dr || '') === r); return `<h4 class="skg">${rn(r)} <span class="dim">${M.filter(id => st.got[id]).length}/${M.length}</span></h4><div class="cdx">${M.map(tile).join('')}</div>`; }).join(''), d.k === 'ult' ? '#e06a4a' : '#c9a227'); }).join('');
  const F = Object.keys(SK).filter(id => id.startsWith('f_'));
  return `<h3 class="kd">🕳️ Cartes de donjon <span class="small dim">${DUNIDS.filter(id => st.got[id]).length}/${DUNIDS.length}</span></h3>${D}${F.length ? `<h3 class="kd">🔥 Fusions et imprégnations <span class="small dim">${F.filter(id => st.got[id]).length}/${F.length}</span></h3><div class="cdx">${F.map(tile).join('')}</div>` : ''}`;
}
function statsPage(){
  const A = [...st.roster, ...st.pantheon], S = st.stats, g = k => S[k] || 0, W = A.reduce((t, b) => t + (b.w || 0), 0), L = A.reduce((t, b) => t + (b.l || 0), 0), N = W + L;
  const best = A.reduce((m, b) => Math.max(m, b.bws || b.ws || 0), 0), top = Math.max(0, ...A.map(b => Math.max(b.lvl || 0, st.pantheon.includes(b) ? b.best || 0 : 0))), U = cxUniverse(), got = U.filter(id => st.got[id]).length;
  const T = (ic, v, l, ac) => `<div class="sti" style="--ac:${ac}"><span class="stic">${ic}</span><b class="num">${v}</b><span class="stl">${l}</span></div>`;
  const rank = A.filter(b => (b.w || 0) + (b.l || 0) > 0).sort((a, b) => (b.w || 0) - (a.w || 0)).slice(0, 5);
  const rr = DUN.map(d => [d, dunBestAll(d.k)]);
  seasonRoll(); const SE = st.season, nxt = seat().find(t => SE.pts < t[0]), cur = seat().filter(t => SE.pts >= t[0]).pop(), tgt = nxt ? nxt[0] : seat().at(-1)[0], endIn = Math.max(0, Math.ceil((new Date(new Date(SE.wk + 'T00:00').getTime() + 7 * 864e5) - Date.now()) / 864e5));
  const seas = `<div class="sea"><div class="seah"><b>🌟 Saison de la semaine</b><span class="rzp">${endIn} j restant${endIn > 1 ? 's' : ''}</span></div><div class="seap"><span class="num">${SE.pts}</span> pts${cur ? ` · <b>${cur[1]}</b>` : ''}</div>${meter(Math.min(SE.pts, tgt), tgt, 'var(--gold)')}<div class="seat">${seat().map(t => `<span class="${SE.pts >= t[0] ? 'on' : ''}">${t[1]} <small>${t[0]} pts · +${t[2]}</small></span>`).join('')}</div><p class="small dim" style="margin:6px 0 0">+1 par victoire, +1 par donjon, +2 par défi du jour, +5 par tournoi gagné. La récompense en Renommée est versée à la fin de la semaine.</p>${st.seasonMsg ? `<p class="small" style="color:var(--gold)">${esc(st.seasonMsg)}</p>` : ''}</div>`;
  return `${seas}<div class="stg">${T('⚔️', N.toLocaleString('fr-FR'), 'combats joués', '#c0392b')}${T('🏅', N ? Math.round(100 * W / N) + ' %' : '–', 'de victoires', '#d9a227')}${T('🔥', best, 'meilleure série', '#e07b39')}${T('⭐', top || '–', 'niveau max atteint', '#3d8b40')}${T('🏆', g('tourW'), 'tournois gagnés', '#2e6fb3')}${T('🕳️', g('dun'), 'donjons tentés', '#8e44ad')}${T('📜', g('quests'), 'défis terminés', '#16717a')}${T('📚', Math.round(100 * got / U.length) + ' %', 'du Codex', '#b03a6f')}</div>
    <h3 class="kd">Meilleurs cogneurs <span class="small dim">victoires</span></h3>${rank.length ? `<ol class="strk">${rank.map((b, i) => `<li><span class="stn">${i + 1}</span><span class="stnm"><b>${esc(b.name)}</b><small>niv. ${st.pantheon.includes(b) ? b.best || b.lvl : b.lvl}${st.pantheon.includes(b) ? ' · retraité' : ''}</small></span><span class="stv">${b.w || 0} V <span class="dim">/ ${b.l || 0} D</span></span></li>`).join('')}</ol>` : '<p class="small dim">Aucun combat pour l’instant.</p>'}
    <h3 class="kd">Donjons <span class="small dim">meilleur niveau réussi</span></h3><div class="stdj">${rr.map(([d, v]) => `<span class="rzp">${d.i} ${d.k === 'ult' ? 'Abîme' : d.n.replace('Donjon des ', '')} <b>${v || '–'}</b></span>`).join('')}</div>
    <p class="small dim" style="margin-top:10px">Écurie : ${st.roster.length} cogneur${st.roster.length > 1 ? 's' : ''} actif${st.roster.length > 1 ? 's' : ''}, ${st.pantheon.length} souvenir${st.pantheon.length > 1 ? 's' : ''} au Panthéon. Combats revus : ${g('replays')}.</p>`;
}
const dunBestAll = k => Math.max(0, ...[...st.roster, ...st.pantheon].map(b => (b.dunP && b.dunP[k]) || 0));
/* ---------- Glossaire (14/12) : toutes les cartes du jeu, au niveau du compte ; allumées quand un cogneur les a prises ---------- */
const GL = { fam:'all', st:'all', rar:-1, race:'', q:'', n:120, sel:null };
const GLFAM = [['all', 'Tout'], ['arme', '🗡️ Armes'], ['evo', '🧬 Évolutions'], ['sort', '✨ Sorts'], ['tech', '⚔️ Techniques'], ['passif', '🛡️ Passifs'], ['pet', '🐾 Familiers'], ['ult', '🌟 Ultimes'], ['boost', '💪 Boosters'], ['race', '🧬 Cartes de race'], ['don', '🕳️ Donjons'], ['fus', '🔥 Fusions'], ['set', '🧥 Panoplies']];
function glFam(id){
  const v = SK[id]; if (DUNIDS.includes(id)) return 'don'; if (id.startsWith('f_')) return 'fus'; if (v.race) return 'race';
  if (v.evo) return isWpn(id) ? 'evo' : 'evo'; if (isWpn(id) || id === 'bouclier' || v.alias === 'bouclier') return 'arme'; if (isPet(id) || v.k === 'Animal' || v.k === 'Compagnon' || v.k === 'Drone') return 'pet';
  return { Sort:'sort', Technique:'tech', Passif:'passif', Booster:'boost', Ultime:'ult' }[v.k] || 'passif';
}
const glVar = id => { const f = glFam(id); return (f === 'arme' && id !== 'bouclier') || f === 'evo' || f === 'pet' || SQS.has(id); }; /* cartes qui existent en plusieurs raretés : 5 pastilles */
const glName = id => SK[id].alias && SK[SK[id].alias] && !isWpn(id) ? SK[id].n : SK[id].n;
function glItems(){
  const L = []; const q = GL.q.trim().toLowerCase();
  if (GL.fam !== 'set') for (const id of cxUniverse()) L.push({ id });
  if (GL.fam === 'all' || GL.fam === 'set') for (const k of Object.keys(GSETS)) L.push({ set:k });
  return L.filter(x => {
    const got = x.set ? !!(st.gotSet || {})[x.set] : !!st.got[x.id];
    if (GL.st === 'got' && !got) return false; if (GL.st === 'miss' && got) return false;
    if (x.set) { if (GL.fam !== 'all' && GL.fam !== 'set') return false; if (GL.rar >= 0 || GL.race) return false; return !q || (got && ('panoplie ' + GSETS[x.set].n).toLowerCase().includes(q)); }
    if (GL.fam !== 'all' && glFam(x.id) !== GL.fam) return false;
    if (GL.race && SK[x.id].race !== GL.race) return false;
    if (GL.rar >= 0) { const m = (st.gotQ || {})[x.id] | 0; if (glVar(x.id) ? !(((m >> GL.rar) & 1) || (!got && rarOf(x.id) === GL.rar)) : rarOf(x.id) !== GL.rar) return false; }
    if (q && !(got && SK[x.id].n.toLowerCase().includes(q))) return false;
    return true;
  });
}
function glTile(x){
  if (x.set) { const S = GSETS[x.set], ok = !!(st.gotSet || {})[x.set], sel = GL.sel === 's:' + x.set;
    return `<button type="button" class="cx gl${ok ? ' on' : ''}${sel ? ' sel' : ''}" data-gl="s:${x.set}" style="--rc:#c9a227"><span class="ci">${ok ? '🧥' : '?'}</span><span class="cn">${ok ? esc('Panoplie ' + S.n) : '???'}</span><span class="cr" style="color:#c9a227">${ok ? (S.max ? 'petite' : 'niv. ' + S.lv) : 'Panoplie'}</span></button>`; }
  const id = x.id, ok = !!st.got[id], R = RAR[rarOf(id)], m = (st.gotQ || {})[id] | 0, sel = GL.sel === id;
  const pips = glVar(id) ? `<span class="glp" aria-label="Raretés obtenues">${RAR.slice(0, 5).map((r, i) => `<i class="${(m >> i) & 1 ? 'on' : ''}" style="--pc:${r.c}"></i>`).join('')}</span>` : `<span class="cr" style="color:${R.c}">${R.n}</span>`;
  return `<button type="button" class="cx gl${ok ? ' on' : ''}${sel ? ' sel' : ''}" data-gl="${esc(id)}" style="--rc:${R.c}"><span class="ci">${ok ? (ICO[id] || '•') : '?'}</span><span class="cn">${ok ? esc(SK[id].n) : '???'}</span>${ok || !glVar(id) ? pips : `<span class="cr" style="color:${R.c}">${glFam(id) === 'race' && SK[id].race && RACES[SK[id].race] ? RACES[SK[id].race].i : ''}</span>`}</button>`;
}
function glDetail(){
  if (!GL.sel) return '';
  if (GL.sel.startsWith('s:')) { const k = GL.sel.slice(2), S = GSETS[k]; if (!S) return ''; const ok = !!(st.gotSet || {})[k];
    const own = ok ? (() => { const L = []; for (const c of st.roster) { const n = gearOf(c).filter(x => x.set === k).length, m = (c.lt || []).filter(d => d.t === 'g' && d.it.set === k).length; if (n + m) L.push(`${esc(c.name)} ${n ? n + ' portée' + (n > 1 ? 's' : '') : ''}${n && m ? ' + ' : ''}${m ? m + ' au coffre' : ''}`); } const r = (st.rel || []).filter(x => x.set === k).length; if (r) L.push(`🏺 Reliquaire ${r}`); return L.length ? `<p class="small" style="margin:4px 0 0">🧩 Pièces : ${L.join(' · ')}</p>` : `<p class="small dim" style="margin:4px 0 0">🧩 Aucune pièce en ta possession.</p>`; })() : '';
    return `<div class="gld"><b>${ok ? esc('Panoplie ' + S.n) : '???'}</b> <span class="dim small">${ok ? `style ${esc(String(S.sty || S.f || ''))} · ${S.max ? 'petite panoplie (butin niv. 5 à 25), bonus à 2, 3 et 4 pièces' : 'palier niveau ' + S.lv + ' · bonus à 2, 3, 4, 6 et 8 pièces'}` : 'Panoplie pas encore découverte : trouve une de ses pièces (rareté Set) dans le butin ou un donjon des équipements.'}</span>${own}</div>`; }
  const id = GL.sel, v = SK[id]; if (!v) return ''; const ok = !!st.got[id], R = RAR[rarOf(id)], m = (st.gotQ || {})[id] | 0, fam = ((GLFAM.find(f => f[0] === glFam(id)) || [0, ''])[1]).replace(/^\S+\s/, '');
  const src = DUNIDS.includes(id) ? 'Cartes de donjon' : id.startsWith('f_') ? 'Fusion ou imprégnation' : v.race && RACES[v.race] ? `Cartes de race : ${RACES[v.race].n}` : 'Récompense de niveau';
  return `<div class="gld" style="--rc:${R.c}"><b>${ok ? `${ICO[id] || ''} ${esc(v.n)}` : '???'}</b> <span class="dim small">${fam} · ${src}</span>${ok && typeof wsPill === 'function' ? ' ' + wsPill(id, 'ostat inl') : ''}<p class="small" style="margin:4px 0 0">${ok ? esc(v.d || '') : 'Pas encore obtenue : un de tes cogneurs doit la prendre.'}</p>${ok && CLV.on && clvOk(id) ? `<p class="small" style="margin:4px 0 0">⬆️ <b>Niveaux</b> : 1 à ${CLV.max[Math.min(4, rarOf(id))]} (selon la rareté de ta copie), XP à chaque combat où elle est équipée.</p>` : ''}${ok && WLOOT.on && ((typeof WT !== 'undefined' && WT[id]) || MSKF[id]) ? `<p class="small" style="margin:4px 0 0">🧰 <b>Arme requise</b> : ${esc((typeof WT !== 'undefined' && WT[id]) ? WTFS[WT[id].fam] : mskNames(id))}. Sans elle, la carte attend en 🎒 inventaire.</p>` : ''}${glVar(id) ? `<p class="small dim" style="margin:4px 0 0">Raretés obtenues : ${RAR.slice(0, 5).map((r, i) => `<span style="color:${(m >> i) & 1 ? r.c : 'var(--dim)'}">${(m >> i) & 1 ? '●' : '○'} ${r.n}</span>`).join(' · ')}</p>` : ''}</div>`;
}
function glossHtml(){
  const chip = (g, k, l, on, extra = '') => `<button type="button" class="glc${on ? ' on' : ''}" data-glf="${g}:${k}" aria-pressed="${on}"${extra}>${l}</button>`;
  const rc = RAR.slice(0, 5).map((r, i) => chip('rar', i, `<span style="color:${r.c}">●</span> ${r.n}`, GL.rar === i)).join('');
  const races = Object.entries(RACES).filter(([k, r]) => k !== 'humain' && r.ready).map(([k, r]) => `<option value="${k}"${GL.race === k ? ' selected' : ''}>${r.i} ${r.n}</option>`).join('');
  return `<div class="glb"><input type="search" id="glq" class="glq" placeholder="Chercher une carte obtenue…" value="${esc(GL.q)}" aria-label="Chercher dans le glossaire">
    <div class="glr" role="group" aria-label="Famille">${GLFAM.map(([k, l]) => chip('fam', k, l, GL.fam === k)).join('')}</div>
    <div class="glr" role="group" aria-label="Statut">${chip('st', 'all', 'Toutes', GL.st === 'all')}${chip('st', 'got', '✅ Obtenues', GL.st === 'got')}${chip('st', 'miss', '❔ Manquantes', GL.st === 'miss')}<select id="glrace" aria-label="Race" class="glsel"><option value="">Toutes races</option>${races}</select></div>
    <div class="glr" role="group" aria-label="Rareté">${chip('rar', -1, 'Toutes raretés', GL.rar === -1)}${rc}</div></div>
    <div id="glres">${glResults()}</div>`;
}
function glResults(){
  const L = glItems(), got = L.filter(x => x.set ? (st.gotSet || {})[x.set] : st.got[x.id]).length, shown = L.slice(0, GL.n);
  return `<p class="small dim glc2">${L.length} carte${L.length > 1 ? 's' : ''} · ${got} obtenue${got > 1 ? 's' : ''}${(() => { const f = GLCP.find(x => x[0] === GL.fam); if (!f) return ''; const p = glcFrac(f[0]), nx = GLCT.find(t => t > p); return ` · ${f[1]} ${Math.floor(p)} %${nx ? ` · prochain succès à ${nx} %` : ' · tout découvert'}`; })()}</p>${glDetail()}<div class="cdx">${shown.map(glTile).join('')}</div>${L.length > shown.length ? `<button type="button" id="glmore" class="small">Afficher ${Math.min(120, L.length - shown.length)} de plus (${L.length - shown.length} restantes)</button>` : ''}${L.length ? '' : '<p class="small dim">Aucune carte ne correspond à ces filtres.</p>'}`;
}
function bindGloss(root){
  const res = () => { const el = root.querySelector('#glres'); if (!el) return; el.innerHTML = glResults(); bindRes(); };
  const bindRes = () => {
    root.querySelectorAll('[data-gl]').forEach(b => b.addEventListener('click', () => { GL.sel = GL.sel === b.dataset.gl ? null : b.dataset.gl; res(); const d = root.querySelector('.gld'); if (d) d.scrollIntoView({ block:'nearest' }); }));
    const m = root.querySelector('#glmore'); if (m) m.addEventListener('click', () => { GL.n += 120; res(); });
  };
  const chips = () => root.querySelectorAll('.glc').forEach(b => b.classList.toggle('on', (() => { const [g, k] = b.dataset.glf.split(':'); return String(GL[g]) === k; })())), sync = () => root.querySelectorAll('.glc').forEach(b => b.setAttribute('aria-pressed', b.classList.contains('on')));
  root.querySelectorAll('.glc').forEach(b => b.addEventListener('click', () => { const [g, k] = b.dataset.glf.split(':'); GL[g] = g === 'rar' ? +k : k; GL.n = 120; GL.sel = null; chips(); sync(); res(); }));
  const q = root.querySelector('#glq'); if (q) q.addEventListener('input', () => { GL.q = q.value; GL.n = 120; GL.sel = null; res(); });
  const r = root.querySelector('#glrace'); if (r) r.addEventListener('change', () => { GL.race = r.value; GL.n = 120; GL.sel = null; res(); });
  bindRes();
}
/* 17/12 : Glossaire — classes d'expédition (styles, stats, cartes clés) et costumes (par race et par classe) */
const cxPct = o => Object.keys(XCSTN).filter(k => o[k] && Math.abs(o[k] - 1) >= 0.04).map(k => { const v = Math.round((o[k] - 1)*100); return `<span class="cxpc ${v > 0 ? 'up' : 'dn'}">${XCSTN[k]} ${v > 0 ? '+' : ''}${v} %</span>`; }).join('');
let CXRACE = 'humain';
/* 21/12 : Glossaire des classes pour TOUTES les races : une rangée de races, puis les classes/styles de la race choisie (xcStyles), cartes de style incluses (xsuTab) */
function cxClassesInner(){
  const race = CXRACE, wn = id => SK[id.replace('#2', '')] ? SK[id.replace('#2', '')].n : id, rs = ['humain', 'robot', 'squelette', 'orc', 'golem', 'elem'];
  const chips = `<div class="cxrc" role="group" aria-label="Race">${rs.filter(r => RACES[r]).map(r => `<button type="button" class="cxrb${r === race ? ' on' : ''}" data-cxrace="${r}" aria-pressed="${r === race}" title="${esc(RACES[r].n)}"><span aria-hidden="true">${RACES[r].i}</span><small>${esc(RACES[r].n)}</small></button>`).join('')}</div>`;
  const no = [];
  const body = Object.entries(XCLS).map(([k, c]) => { const R = XROLE[c.r] || [], S = xcStyles(k, race);
    if (!S.length) { no.push(c.ic + ' ' + c.n); return ''; }
    return `<details class="cxd" style="--ac:${R[2] || '#c58bff'}"><summary><span class="cxdi">${c.ic}</span><span class="cxdt"><b>${esc(c.n)}</b><small>${R[0] || ''} ${R[1] || ''} · ${S.length} style${S.length > 1 ? 's' : ''}</small></span><span class="chev" aria-hidden="true">›</span></summary>
      <p class="small" style="margin:6px 0">${esc(c.d)}</p><div class="cxpcs">${cxPct(c.st)}</div>
      <ul class="cbl">${S.map(y => `<li>🗡️ <b>${esc(y.n)}</b> · <span class="small dim">${y.w.map(wn).map(esc).join(' + ')}</span><br><span class="small dim">${esc(y.d)}${y.key && SK[y.key] ? ` · carte clé : <b>${esc(SK[y.key].n)}</b>` : y.key && XSUP[y.key] ? ` · carte clé : <b>${esc(XSUP[y.key].n)}</b>` : ''}</span>${cxArchHtml(k, y, race)}${cxUnlHtml(k, y, race)}</li>`).join('')}</ul>${cxSupHtml(k)}</details>`; }).join('');
  return chips + body + (no.length ? `<p class="small dim cxno">🔒 Pas pour cette race : ${no.join(' · ')}</p>` : ''); }
const cxClassesHtml = () => `<div class="cxcls">${cxClassesInner()}</div>`;
document.addEventListener('click', e => { const bt = e.target.closest && e.target.closest('[data-cxrace]'); if (!bt) return; CXRACE = bt.dataset.cxrace; const box = bt.closest('.cxcls'); if (box) box.innerHTML = cxClassesInner(); });
function cxArchHtml(k, y, race){ const A = typeof ARCH !== 'undefined' && archGet(race || 'humain', k, y.id); if (!A || A.race !== (race || 'humain')) return ''; const pills = A.cards.map(([id, lc, ls]) => `<span class="cxs${st.got && st.got[id] ? '' : ' nogot'}" title="${esc((SK[id] || {}).d || '')}"><span class="cxsi">${ICO[id] || '✨'}</span>${esc(SK[id].n)}${lc > 1 ? `<b title="Niveau de classe requis : ${lc}">🔒${lc}</b>` : ''}</span>`).join('') + (A.syn.some(id => SK[id]) ? '<small class="dim cxsl">Cartes déjà dans le jeu qui s’emboîtent :</small>' : '') + A.syn.filter(id => SK[id]).map(id => `<span class="cxs syn" title="Déjà dans le jeu : s’emboîte avec l’archétype"><span class="cxsi">${ICO[id] || '✨'}</span>${esc(SK[id].n)}</span>`).join(''); return `<details class="cxun cxarch" title="${esc(A.d)}"><summary>🧬 <b>${esc(A.n)}</b> <small class="dim">${A.cards.filter(([id]) => st.got && st.got[id]).length} / ${A.cards.length} obtenues · 🔒 = niv. requis</small></summary>${pills}</details>`; }
function cxUnlHtml(k, y, race){ if (typeof XFREE !== 'undefined' && XFREE) return ''; /* 22/12 : plus de niveau de style en Traversée */ const U = typeof xsuTab === 'function' && xsuTab(race)[k + ':' + y.id]; if (!U) return ''; return `<div class="cxun" title="Niveau de style (par cogneur) : débloque ces cartes de soutien pour ce style seulement">🏅 <small class=\"dim\">niv. de style</small> ${Object.keys(U).sort((a, b) => U[a] - U[b]).filter(id => XSUP[id]).map(id => `<span class="cxs" title="${esc(typeof xsDesc === 'function' ? xsDesc(id, 2) : (XSUP[id].d || ''))}"><span class="cxsi">${XSUP[id].ic}</span>${esc(XSUP[id].n)}<b>${U[id]}</b></span>`).join('')}</div>`; }
function cxSupHtml(k){ const L = (XCSW[k] || []).filter(id => XSUP[id]).sort((a, b) => ((XCU[k] || {})[a] || 1) - ((XCU[k] || {})[b] || 1)); if (!L.length) return '';
  return `<div class="small dim" style="margin:8px 0 4px">🃏 Cartes de soutien · niveau de classe requis</div><div class="cxsup">${L.map(id => `<span class="cxs" title="${esc(typeof xsDesc === 'function' ? xsDesc(id, 2) : (XSUP[id].d || ''))}"><span class="cxsi">${XSUP[id].ic}</span>${esc(XSUP[id].n)}<b>${(XCU[k] || {})[id] || 1}</b></span>`).join('')}</div>`; }
function cxCostumesHtml(){
  const own = (shop().own || {}), RN = { humain:'👤 Humain', robot:'🤖 Robot', squelette:'💀 Squelette', orc:'👹 Orc', golem:'🗿 Golem', elem:'✨ Esprit' };
  const CL = { tank:'🛡️', heal:'💚', melee:'⚔️', dist:'🏹', mage:'✨', pois:'🧪', fun:'🎭' };
  return Object.keys(RN).map(r => { const L = COSTUMES.filter(c => c.race === r); if (!L.length) return ''; const g = L.filter(c => own['s_' + c.k]).length;
    return `<details class="cxd" style="--ac:#e6b84a"><summary><span class="cxdi">${RN[r].split(' ')[0]}</span><span class="cxdt"><b>${RN[r].split(' ').slice(1).join(' ')}</b><small>${g} / ${L.length} costumes</small></span><span class="chev" aria-hidden="true">›</span></summary>
      <div class="cdx">${L.map(c => { const ok = !!own['s_' + c.k]; return `<div class="cx${ok ? ' on' : ''}" style="--rc:#e6b84a" title="${ok ? esc(c.n) : '???'}"><span class="ci">${ok ? c.i : '?'}</span><span class="cn">${ok ? esc(c.n) : '???'}</span><span class="cr" style="color:#e6b84a">${CL[c.cl] || ''} ${c.cl ? '' : 'Spécial'}</span></div>`; }).join('')}</div></details>`; }).join('');
}
function codexPage(){
  const n = IDS.filter(id => st.got[id]).length, c2 = COMBOS.filter(c => st.combos[c.n]).length, c3 = COMBOS3.filter(c => st.combos[c.n]).length;
  const tile = id => { const R = RAR[rarOf(id)], ok = !!st.got[id], lock = MSK.has(id) && !unl('maitre');
    return ok ? `<div class="cx on" style="--rc:${R.c}" title="${esc(SK[id].n)} · ${R.n}"><span class="ci">${ICO[id] || '•'}</span><span class="cn">${esc(SK[id].n)}</span><span class="cr" style="color:${R.c}">${R.n}</span></div>`
      : `<div class="cx" style="--rc:${R.c}"><span class="ci">${lock ? '🔒' : '?'}</span><span class="cn">${lock ? 'Maître' : '???'}</span><span class="cr" style="color:${R.c}">${R.n}</span></div>`; };
  const AL = cxUniverse(), na = AL.filter(id => st.got[id]).length, SETS = Object.keys(GSETS), ns = SETS.filter(k => (st.gotSet || {})[k]).length;
  return `
    <div class="cxhd"><div class="cxbig" style="--p:${Math.round(100 * na / AL.length)}%"><b class="num">${Math.round(100 * na / AL.length)} %</b><span>Collection complète</span></div><div class="cxst"><span><b class="num">${na}</b> / ${AL.length} cartes</span><span><b class="num">${ns}</b> / ${SETS.length} panoplies</span><span><b class="num">${AL.filter(id => st.got[id] && SK[id] && (rarOf(id) >= 3)).length}</b> épiques ou légendaires</span></div></div>${meter(na, AL.length, 'var(--gold)')}
    ${glossHtml()}
    <details class="cbd"><summary class="kd">Combos à 2 cartes <span class="small dim">${c2}/${COMBOS.length} déclenchés</span></summary>
    <ul class="cbl">${COMBOS.map(c => `<li class="${st.combos[c.n] ? 'on' : ''}">${st.combos[c.n] ? '✅' : '◻️'} <b>${esc(c.n)}</b> <span class="small dim">${esc(SK[c.a].n)} + ${esc(SK[c.b].n)}</span><br><span class="small dim">${esc(c.d)}</span></li>`).join('')}</ul></details>
    <details class="cbd"><summary class="kd">🎓 Classes <span class="small dim">${Object.keys(XCLS).length}</span></summary>${cxClassesHtml()}</details>
    <details class="cbd"><summary class="kd">🎭 Costumes <span class="small dim">${COSTUMES.filter(c => (shop().own || {})['s_' + c.k]).length}/${COSTUMES.length}</span></summary>${cxCostumesHtml()}</details>
    <details class="cbd"><summary class="kd">⚗️ Réactions élémentaires <span class="small dim">4</span></summary>
    <ul class="cbl">${['shock', 'gas', 'cond', 'tox'].map(k => `<li>${RXI[k]} <b>${esc(RXN[k])}</b> <span class="small dim">${esc(RXD[k])}</span></li>`).join('')}</ul></details>
    <h3 class="kd">Combos majeurs à 3 cartes <span class="small dim">${c3}/${COMBOS3.length} découverts</span></h3>
    ${c3 ? `<ul class="cbl">${COMBOS3.filter(c => st.combos[c.n]).map(c => `<li class="on">✨ <b>${esc(c.n)}</b> <span class="small dim">${c.s.map(k => esc(SK[k].n)).join(' + ')}</span><br><span class="small">${esc(c.d)}</span></li>`).join('')}</ul>` : ''}${c3 < COMBOS3.length ? `<p class="small dim cxm">${COMBOS3.length - c3} secret${COMBOS3.length - c3 > 1 ? 's' : ''} à découvrir</p>` : ''}`;
}
function bindProg(){
  if (progV === 'codex') bindGloss(ovc);
  ovc.querySelector('#pclose').addEventListener('click', () => st.roster.length && !busy ? openHome(pFrom || undefined) : closeOv());
  const re = () => { const y = ovEl.scrollTop; ovc.innerHTML = progHtml(); bindProg(); ovEl.scrollTop = y; };
  ovc.querySelectorAll('[data-pv]').forEach(b => b.addEventListener('click', () => { progV = b.dataset.pv; ovc.innerHTML = progHtml(); bindProg(); ovEl.scrollTop = 0; }));
  ovc.querySelectorAll('[data-buy]').forEach(b => b.addEventListener('click', () => { const it = SHOP.find(x => x[0] === b.dataset.buy); if (!it || shop().own[it[0]] || shopCash() < it[2]) return; { const C = it[3] === 's' && COSTUMES.find(c => 's_' + c.k === it[0]); if (C && C.race !== 'humain' && !unl('race_' + C.race)) return; } shop().own[it[0]] = 1; shop().spent = (shop().spent || 0) + it[2]; save(); sfx('pick'); re(); }));
  ovc.querySelectorAll('[data-arena]').forEach(b => b.addEventListener('click', () => { st.arena = b.dataset.arena || null; if (st.arena) arenaK = st.arena; save(); buildBg(); re(); }));
  ovc.querySelectorAll('[data-banc]').forEach(b => b.addEventListener('click', () => { st.ban = Object.assign({ c:0, e:0 }, st.ban || {}, { c:+b.dataset.banc }); save(); buildBg(); re(); }));
  ovc.querySelectorAll('[data-bane]').forEach(b => b.addEventListener('click', () => { st.ban = Object.assign({ c:0, e:0 }, st.ban || {}, { e:+b.dataset.bane }); save(); buildBg(); re(); }));
  ovc.querySelectorAll('[data-shv]').forEach(b => b.addEventListener('click', () => { shV = b.dataset.shv; const y = ovEl.scrollTop; ovc.innerHTML = progHtml(); bindProg(); ovEl.scrollTop = y; }));
  if (progV === 'pan' || progV === 'regles') { paint(ovc); bindSide(ovc); const b = ovc.querySelector('#pwab'); if (b) b.addEventListener('click', async () => { if (!installEv) return; installEv.prompt(); try { await installEv.userChoice; } catch (e) {} installEv = null; b.hidden = true; }); }
  if (progV === 'shop') { csPaint(ovc); ovc.querySelectorAll('details.csr').forEach(d => d.addEventListener('toggle', () => csPaint(ovc))); }
  const bo = ovc.querySelector('#banoff'); if (bo) bo.addEventListener('click', () => { st.ban = null; save(); buildBg(); re(); });
}
function openInfo(k){ if (busy && st.roster.length) return; openProg(k === 'pan' ? 'pan' : 'regles'); } /* 17/12 : Panthéon et Règles sont dans le profil (progression) */
// ——— tutoriel du premier lancement ———
// st.tuto : absent = jamais vu · 1 créer · 2 combattre · 3 jetons/XP · 4 accueil · 'done'
const WELC_ALL = () => [
  ['🥊', 'Bienvenue dans Les Cogneurs !', 'Tes cogneurs se battent <b>tout seuls</b>. Toi, tu fais les choix qui comptent.'],
  ['⚔️', 'Choisis tes adversaires', '⚡ = sa puissance face à la tienne : <b>vert</b> Favorable, <b>doré</b> Serré, <b>rouge</b> Risqué (avec ta chance de victoire).'],
  ['🥊', 'Ta liste de cogneurs', 'Touche un cogneur pour ouvrir sa fenêtre. <b>✕</b> la ferme. En bas : Cogneurs, Tournois, Domaine, Donjons.'],
  ['🃏', 'Monte de niveau', '1 niveau = <b>1 carte</b> au choix. <b>⚡ +N</b> = ce qu’elle t’apporte. Le butin 🎁 va au <b>coffre 📦</b>.'],
  ['🎟️', 'Des jetons', `<b>${FIGHTS} jetons</b> par cogneur, 1 revient toutes les 2 h. Plus de jetons ? Passe à un autre cogneur.`],
  !unl('auto5') ? ['🎖️', 'Niveau d’entraîneur', 'Il monte en jouant (🎖️ en haut) et débloque vitesses, automatismes et tournois.'] : ['⚡', 'Enchaîner les combats', '<b>Jouer les jetons</b> enchaîne les combats. <b>Prudent</b> : le plus facile. <b>Rentable</b> : le plus d’XP.'],
  ['⚔️', 'Le Rival juré', 'Un rival un peu plus fort apparaîtra (⚔️). Bats-le <b>3 fois</b>.'],
  ['🔍', 'La fiche', 'Stats, ⚡, <b>équipement</b>, armes, familiers : touche un emplacement pour le changer.'],
  ['🧭', 'Plus tard', '🏠 <b>Domaine</b>, 🕳️ <b>Grand donjon</b> (1 par jour), 🧭 <b>Traversée en équipe</b>, 🌐 <b>classement</b>. Détails : 🎖️ profil › Règles.'],
  ['🏆', 'Tournois', 'Un tournoi par semaine et par cogneur, le jour de sa race (🏆 en bas), gratuit. Perdre ne fait <b>jamais</b> disparaître un cogneur.'],
  ['✦', 'Réincarnation', 'Dès le niv. 50 : retour au niv. 1, renforcé, XP ×1,5 à ×3. Ensuite : Tour, boss du monde, Apothéose.']
];
// première ouverture : 1 écran (bienvenue + jetons) ; le reste se lit dans 🎖️ profil › Règles, ou en revoyant le tuto complet
const WELC = replay => { if (replay) return WELC_ALL(); const w = WELC_ALL()[0]; return [[w[0], w[1], w[2] + ' 🎟️ 1 combat = 1 jeton, il en revient 1 toutes les 2 h.']]; }; // 14/12 : un seul écran à la première ouverture (le coach contextuel explique le reste)
let welcI = 0;
function welcHtml(replay){
  const W = WELC(replay), [ic, t, d] = W[welcI], last = welcI === W.length - 1;
  return `<div class="welc"><div class="wtop"><button type="button" id="wskip" class="wsk">${replay ? 'Fermer' : 'Passer le tuto'}</button></div><div class="wic" aria-hidden="true">${ic}</div><h2 id="ovt">${t}</h2><p>${d}</p>
    ${W.length > 1 ? `<div class="wdots" aria-label="Page ${welcI + 1} sur ${W.length}">${W.map((_, j) => `<i class="${j === welcI ? 'on' : ''}"></i>`).join('')}</div>` : ''}
    <div class="row wnav">${welcI ? '<button type="button" id="wprev">← Retour</button>' : ''}
    <button type="button" class="go" id="wnext" data-autofocus>${last ? (replay ? 'C’est parti !' : 'Créer mon cogneur') : 'Suivant →'}</button></div></div>`;
}
function openWelcome(replay){
  welcI = 0;
  const end = skip => { closeOv(); if (!replay) { st.tuto = skip ? 'done' : 1; save(); refresh(); if (skip) lockToast(0, 'Tu peux revoir le tuto dans 🎖️ profil › Règles.', 1); } }; /* 23/12 : le pseudo en ligne n'est plus demandé avant le 1er combat (voir pseudoLater) */
  const bind = () => {
    ovc.querySelector('#wnext').addEventListener('click', () => { if (welcI >= WELC(replay).length - 1) return end(false); welcI++; ovc.innerHTML = welcHtml(replay); bind(); ovc.querySelector('#wnext').focus(); });
    const pv = ovc.querySelector('#wprev'); if (pv) pv.addEventListener('click', () => { welcI--; ovc.innerHTML = welcHtml(replay); bind(); });
    const sk = ovc.querySelector('#wskip'); if (sk) sk.addEventListener('click', () => { if (replay || sk.dataset.ok) return end(true); sk.dataset.ok = '1'; sk.textContent = 'Sans aide ? Retouche'; setTimeout(() => { try { delete sk.dataset.ok; sk.textContent = 'Passer le tuto'; } catch (e) {} }, 3500); }); /* 23/12 : confirmation (le coach contextuel disparaît avec le tuto) */
  };
  openOv(welcHtml(replay), { esc:() => end(!replay) }); bind();
}
const tutoOn = () => typeof st.tuto === 'number';
function coachHtml(where){
  if (st.tuto === 3 && (st.stats.fights || 0) >= 3) { st.tuto = 4; save(); }
  if (st.tuto && !st.test && !st.pseudoAsked && (st.stats.fights || 0) >= 3 && !(st.online && st.online.pseudo) && typeof openPseudoAsk === 'function' && ovEl && ovEl.hidden && !busy) { st.pseudoAsked = true; save(); { let n = 0; const tryAsk = () => { if (st.online && st.online.pseudo) return; if (ovEl && ovEl.hidden && !busy && !hubS && !document.body.classList.contains('fighting')) openPseudoAsk(); else if (n++ < 8) setTimeout(tryAsk, 2500); }; setTimeout(tryAsk, 1500); } /* 31/12 (test joueur) : le pseudo ne s'ouvre plus par-dessus le résultat d'un combat */ } // pseudoLater : après 3 combats
  if (st.tuto === 4) { const f = st.stats.fights || 0; if (st.t4n == null) { st.t4n = f; save(); } else if (f > st.t4n) { st.tuto = 'done'; save(); } } // l’étape 4/4 se clôt au combat suivant
  if (!tutoOn() || where === 'level') return '';
  const n = st.tuto, b = me(), X = t => `<span class="cxt">${t}</span>`, T = {
    1: where === 'create' && '🎲 Change l’apparence ou le nom si tu veux, puis touche <b>Créer</b>.',
    2: (where === 'combat' || where === 'sheet') && b && !busy && !b.pending && b.fights && (where === 'sheet' ? 'Choisis un <b>adversaire</b>' + X(' : vert = Favorable, rouge = Risqué. Puis <b>⚔️ Attaquer</b>.') : 'Touche <b>Combattre</b>' + X(', puis un adversaire (vert = Favorable, rouge = Risqué).')),
    3: where === 'level' ? 'Ton cogneur monte de niveau ! Choisis <b>une carte</b> : elle reste à lui (annulable une fois par jour).' : where === 'combat' && b && !busy && !b.pending && `Bien joué ! Ce combat a utilisé un <b>jeton ⚔</b>.` + X(` 1 revient toutes les ${regenH(b) === 2 ? '2 h' : '1 h 30'}. Chaque niveau = 1 carte.`),
    4: where === 'combat' && !busy && `Touche <b>✕ Fermer</b> en haut` + X(` pour revenir à ta <b>liste de cogneurs</b>.`)
  }[n];
  if (!T) return '';
  return `<div class="coach" role="note"><div class="row sp"><span class="cst">Tuto<span class="cxt"> · étape</span> ${n}/4</span>${where === 'level' ? '' : '<button type="button" class="cskip" data-tuto="skip">Passer<span class="cxt"> le tuto</span></button>'}</div><p>${T}</p>${n === 3 && where === 'combat' ? '<button type="button" class="go cnext" data-tuto="next">Compris →</button>' : ''}</div>`;
}
function coachMarks(){
  document.querySelectorAll('.tpulse').forEach(el => el.classList.remove('tpulse'));
  if (!tutoOn() || (busy && st.roster.length)) return;
  const sel = { 1:'#nm', 2:'#fsopen:not([disabled]), [data-f]:not([disabled])', 4:'#xlist' }[st.tuto];
  if (sel) document.querySelectorAll(sel).forEach(el => el.classList.add('tpulse'));
}
function tutoStep(from, to){ if (st.tuto === from) { st.tuto = to; if (to === 'done' || to === 3) st.tips.bat = 1; save(); } }
let dunY = 0;
function openHome(v){
  if (busy && st.roster.length) return;
  if (!v && st.roster.length && !busy) v = 'ecurie';
  if (!v || v === 'hub') { homeOpen = false; if (st.roster.length) { ovc.classList.remove('wide'); selectSlot(cur); } else closeOv(); renderNav(); return; }
  homeView = v;
  openOv(homeHtml(), { esc:() => {} }); homeOpen = true; ovc.classList.add('wide'); bindHome(); topLive(); renderNav();
  if (v === 'ecurie' && keepScroll) ovEl.scrollTop = ecuScroll; keepScroll = false;
}
function topLive(){ const t = document.querySelector('.top'); if (t) t.inert = false; }
function showHome(v){ if (v === 'hub') return openHome(); const y0 = homeView === v && homeOpen && !ovEl.hidden ? ovEl.scrollTop : 0; homeView = v; homeOpen = true; ovc.innerHTML = homeHtml(); ovEl.scrollTop = y0; bindHome(); renderNav(); const f = ovc.querySelector('#hback'); if (f) f.focus();
}
function bindHome(){
  paint(ovc);
  ovc.querySelectorAll('[data-play]').forEach(btn => btn.addEventListener('click', () => { if (homeView === 'ecurie') ecuScroll = ovEl.scrollTop; ovc.classList.remove('wide'); selectSlot(+btn.dataset.play); }));
  ovc.querySelectorAll('[data-rrace]').forEach(btn => btn.addEventListener('click', () => { rosRace = btn.dataset.rrace; ecuScroll = ovEl.scrollTop; showHome('ecurie'); ovEl.scrollTop = ecuScroll; }));
  ovc.querySelectorAll('[data-hnew]').forEach(btn => btn.addEventListener('click', () => { if (btn.dataset.hnew && raceOpen(btn.dataset.hnew)) mkRace = btn.dataset.hnew; ovc.classList.remove('wide'); closeOv(); special = 'create'; refresh(); }));
  const hb = ovc.querySelector('#hback'); if (hb) hb.addEventListener('click', () => (subV() ? showHome('domaine') : openHome('hub')));
  ovc.querySelectorAll('#rsel').forEach(bt => bt.addEventListener('change', () => { st.rsort = bt.value; save(); ecuScroll = ovEl.scrollTop; keepScroll = true; showHome('ecurie'); ovEl.scrollTop = ecuScroll; }));
  const rcm = ovc.querySelector('#rcmp'); if (rcm) rcm.addEventListener('click', () => { st.rcmp = !st.rcmp; save(); showHome('ecurie'); });
  const hr = ovc.querySelector('#hresume'); if (hr) hr.addEventListener('click', () => { ovc.classList.remove('wide'); selectSlot(cur); });
  bindAuto(ovc, () => showHome('ecurie')); const rt = ovc.querySelector('#routine'); if (rt) rt.addEventListener('click', () => { ovc.classList.remove('wide'); runRoutine(); });
  const apa = ovc.querySelector('#apall'); if (apa) apa.addEventListener('click', () => { ovc.classList.remove('wide'); playAll(st.roster.slice()); });
  ovc.querySelectorAll('[data-hub]').forEach(bt => bt.addEventListener('click', () => { const k = bt.dataset.hub;
    if (k === 'ecurie' || k === 'tours' || k === 'domaine') showHome(k);
    else if (k === 'prog') { ovc.classList.remove('wide'); openProg(); }
    else openInfo(k); }));
  ovc.querySelectorAll('[data-tlv]').forEach(bt => bt.addEventListener('click', () => { ovc.classList.remove('wide'); selectSlot(+bt.dataset.tlv); if (busy || !me() || !me().pending) return; lvBack = true; openLevel(); }));
  ovc.querySelectorAll('[data-tt]').forEach(bt => bt.addEventListener('click', () => { tourTab = bt.dataset.tt; ovc.querySelectorAll('[data-tt]').forEach(x => { const on = x === bt; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); }); ovc.querySelectorAll('[data-tp]').forEach(x => { x.hidden = x.dataset.tp !== tourTab; }); }));
  ovc.querySelectorAll('[data-dom]').forEach(bt => bt.addEventListener('click', () => { const k = bt.dataset.dom; if (k === 'san' && !unl('san') && !(st.dom && st.dom.san)) return; st.dom = st.dom || {}; const c = domCost((st.dom[k] || 0) + 1); if (domPts() < c || (st.dom[k] || 0) >= domMaxOf(DOM.find(x => x.k === k))) return; st.dom[k] = (st.dom[k] || 0) + 1; st.roster.forEach(x => { if (k === 'dor') x.fights = Math.min(maxF(x) + 1, x.fights + 1); }); save(); { const y = ovEl.scrollTop; showHome('domaine'); ovEl.scrollTop = y; } const f = ovc.querySelector(`[data-dom="${k}"]`) || ovc.querySelector('#hback'); if (f) f.focus(); }));
  ovc.querySelectorAll('[data-fsel]').forEach(bt => bt.addEventListener('click', () => { forgeSel = +bt.dataset.fsel; const y = ovEl.scrollTop; showHome('forge'); ovEl.scrollTop = y; }));
  { const dh = ovc.querySelector('#dunhide'); if (dh) dh.addEventListener('change', () => { st.dunHide = dh.checked; save(); const y = ovEl.scrollTop; showHome('donjons'); ovEl.scrollTop = y; }); }
  { const di = ovc.querySelector('#dinfo'); if (di) di.addEventListener('click', () => { const q = ovc.querySelector('#dinfop'); q.hidden = !q.hidden; di.setAttribute('aria-expanded', String(!q.hidden)); di.classList.toggle('on', !q.hidden); }); }
  ovc.querySelectorAll('[data-forge]').forEach(bt => bt.addEventListener('click', () => { forgeSel = null; showHome('forge'); }));
  { const fb = ovc.querySelector('#fback'); if (fb) fb.addEventListener('click', () => { forgeSel = null; const y = ovEl.scrollTop; showHome('forge'); ovEl.scrollTop = y; }); }
  ovc.querySelectorAll('[data-fu]').forEach(bt => bt.addEventListener('click', () => { if (busy) return; const [k, i, a, e] = bt.dataset.fu.split(':'), b = st.roster[+i]; if (!b) return; let ok = false;
    if (k === 'ss' || k === 'dss') { const r = FUSD[a]; if (!r) return; if (k === 'ss') { if (domLv('for') < forgeNeed(r.a, r.b)) return; ok = fuseDo(b, r); } else ok = defuseDo(b, r); }
    else if (k === 'wp' || k === 'an') { if (domLv('for') < forgeNeed(a, e)) return; ok = imbDo(b, k === 'wp' ? 'imb' : 'pimb', a, e); }
    else ok = unimbDo(b, k === 'dwp' ? 'imb' : 'pimb', a);
    if (ok) { sfx(k[0] === 'd' ? 'pick' : 'rare'); save(); { const y = ovEl.scrollTop; showHome('forge'); ovEl.scrollTop = y; } } }));
  { const r = ovc.querySelector('#domreset'); if (r) r.addEventListener('click', () => { if (domResetWait()) return; if (!r.dataset.ok) { r.dataset.ok = 1; r.classList.add('go'); r.textContent = 'Confirmer : prochaine reprise dans 24 h'; setTimeout(() => { if (r.isConnected) { delete r.dataset.ok; r.classList.remove('go'); r.textContent = '↺ Tout reprendre (gratuit)'; } }, 5000); return; } st.domRs = Date.now(); st.dom = {}; st.roster.forEach(x => { x.fights = Math.min(x.fights, maxF(x) + 1); }); save(); showHome('domaine'); }); }
  { const ta = ovc.querySelector('#tall'); if (ta) ta.addEventListener('click', () => { if (busy) return; apPicked.clear(); tourQueue = ta.dataset.q.split(',').map(z => z.split(':')); runTourQueue(); }); }
  ovc.querySelectorAll('[data-wb]').forEach(bt => bt.addEventListener('click', () => { if (busy) return; const x = st.roster[+bt.dataset.wb]; if (!x) return; askSure(bt, `Confirmer : ${x.name} affronte le boss, une seule tentative cette semaine`, () => { ovc.classList.remove('wide'); selectSlot(+bt.dataset.wb); playWorld(me()); }); }));
  { const xp = ovc.querySelector('#xmp'); if (xp) xp.addEventListener('click', () => { if (busy) return; ovc.classList.remove('wide'); mpSalon(); }); }
  { const xf = ovc.querySelector('#xdfr'); if (xf) xf.addEventListener('click', () => { if (typeof openFriends === 'function') openFriends(() => showHome('donjons')); }); }
  { const xv = ovc.querySelector('#xvs'); if (xv) xv.addEventListener('click', () => { if (busy) return; ovc.classList.remove('wide'); vsOpen(); }); }
  { const xm = ovc.querySelector('#xmdl'); if (xm) xm.addEventListener('click', () => { if (busy) return; const b = me(); if (!b) return; ovc.classList.remove('wide'); manDuel(b); }); }
  if (typeof trvBind === 'function') trvBind(ovc);
  ovc.querySelectorAll('[data-ttm]').forEach(bt => bt.addEventListener('click', () => { if (busy) return; ovc.classList.remove('wide'); ttStart(+bt.dataset.ttm); }));
  ovc.querySelectorAll('[data-tw]').forEach(bt => bt.addEventListener('click', () => { if (busy) return; const x = st.roster[+bt.dataset.tw]; if (!x) return; dunY = ovEl.scrollTop; ovc.classList.remove('wide'); selectSlot(+bt.dataset.tw); if (busy || !me()) return; if (!me().pending && me().lvl >= TOWLV && !twDone(me())) backTours = 'dun'; /* 19/12 : à la fin de l'ascension on revient à l'écran Aventures (pour enchaîner avec un autre cogneur), pas à la fiche */ playTower(me()).catch(err => { console.error(err); backTours = false; refresh(); }); }));
  ovc.querySelectorAll('.dunbox').forEach(d => d.addEventListener('toggle', () => { d.open ? DUNOPEN.add(d.dataset.dk) : DUNOPEN.delete(d.dataset.dk); }));
  { const mx = ovc.querySelector('#dalmax'), pw = ovc.querySelector('#dalpw'), go = ovc.querySelector('#dalgo');
    const chg = () => { st.dunAll = { max:+mx.value, pw:+pw.value }; save(); const y = ovEl.scrollTop; showHome('donjons'); ovEl.scrollTop = y; };
    if (ovc.querySelector('.dpq')) setTimeout(fillDp, 80);
    if (mx) mx.addEventListener('change', chg); if (pw) pw.addEventListener('change', chg); if (go) go.addEventListener('click', dunAllRun); }
  ovc.querySelectorAll('[data-tpk]').forEach(bt => bt.addEventListener('click', () => { TOURSEL.i = +bt.dataset.tpk; const y = ovEl.scrollTop; showHome('tours'); ovEl.scrollTop = y; }));
  ovc.querySelectorAll('[data-xpk],[data-tvk]').forEach(bt => bt.addEventListener('click', () => { const x = st.roster[+(bt.dataset.xpk || bt.dataset.tvk)]; if (!x) return; const k = bt.dataset.xpk != null ? 'x' : 't', n = atkN(k, x); toast(`${x.name} : ${n ? n + ' jeton' + (n > 1 ? 's' : '') + ' ' + (k === 'x' ? 'd’expédition' : 'de Traversée') : 'plus de jeton'}`); }));
  ovc.querySelectorAll('[data-dpk]').forEach(bt => bt.addEventListener('click', () => { DUNSELF.i = +bt.dataset.dpk; const y = ovEl.scrollTop; showHome('donjons'); ovEl.scrollTop = y; }));
  ovc.querySelectorAll('[data-dre]').forEach(bt => bt.addEventListener('click', async () => { if (busy) return; const [k, i] = bt.dataset.dre.split(':'), x = st.roster[+i], dk = DUN.find(d => d.k === k); if (!x || !dk || x.pending || !x.dunRe || !x.dunRe[k]) return; const L = x.dunRe[k]; ovc.classList.remove('wide'); await dunChest(x, dk, L); x.dunRe = Object.assign({}, x.dunRe); delete x.dunRe[k]; save(); refresh(); openHome('donjons'); }));
  ovc.querySelectorAll('[data-dsel]').forEach(bt => bt.addEventListener('click', () => { if (busy) return; if (bt.dataset.why) { lockToast(0, bt.dataset.why); return; } const [k, i, L] = bt.dataset.dsel.split(':'), x = st.roster[+i]; if (!x) return; x.dunSel = Object.assign({}, x.dunSel); x.dunSel[k] = +L; save(); const y = ovEl.scrollTop; showHome('donjons'); ovEl.scrollTop = y; }));
  ovc.querySelectorAll('[data-dun]').forEach(bt => bt.addEventListener('click', async () => { if (window.__dpw) return; const [k, i, Ls] = bt.dataset.dun.split(':'); if (Ls) { const xx = st.roster[+i]; if (xx) { xx.dunSel = Object.assign({}, xx.dunSel); xx.dunSel[k] = +Ls; save(); } } dunY = ovEl.scrollTop; ovc.classList.remove('wide'); selectSlot(+i); if (busy || !me() || me().pending) return; backTours = 'dun'; const dk = DUN.find(d => d.k === k), go = () => playDungeon(dk).catch(err => { console.error(err); tourOn = false; busy = false; tourView = null; refresh(); });
    const b = me(), I = dunInfo(dk, b); if (I.why) { backTours = false; return; }
    // un gardien plus puissant demande confirmation : une défaite coûte la clé 
    window.__dpw = 1; let gp, mp; try { [gp, mp] = await dpAsync(dk, b, I.L); } finally { window.__dpw = 0; } if (gp <= mp*1.1) { go(); return; } /* calcul coopératif : avant, 2 à 6 s de blocage ici */
    const out = () => { backTours = false; closeOv(); openHome('donjons'); ovEl.scrollTop = dunY; };
    openOv(`<h2 id="ovt">⚠️ Gardien plus puissant que toi</h2><p class="msg"><strong>${esc(b.name)}</strong> (niv. ${b.lvl}) affronte ${esc(dk.n)} niveau ${I.L} : ⚡ Gardien <b>${gp}</b> contre ⚡ <b>${mp}</b> pour ton cogneur.</p><p class="small">En cas de défaite : la clé du jour de ce cogneur est perdue.</p><div class="row"><button type="button" class="go" id="dyes">Tenter quand même</button><button type="button" id="dno2" data-autofocus>Renoncer</button></div>`, { esc:out });
    ovc.querySelector('#dno2').addEventListener('click', out); ovc.querySelector('#dyes').addEventListener('click', () => { closeOv(); go(); }); }));
  ovc.querySelectorAll('[data-tin]').forEach(bt => bt.addEventListener('click', () => { const [k, i] = bt.dataset.tin.split(':');
    if (k === 'equipe') { ovc.classList.remove('wide'); openTeam(); return; }
    if (k === 'melee') { ovc.classList.remove('wide'); openMelee(); return; }
    ovc.classList.remove('wide'); selectSlot(+i); if (busy || !me() || me().pending) return; backTours = true;
    if (k === 'cup') playCup(evToday().id); else ({ jour:playTournament, boss:playBoss, champ:playChamp })[k](); }));
}
function selectSlot(i){
  if (busy || !st.roster[i]) return; cur = i; toastEl.hidden = true; idle(); save();
  { const b = st.roster[i]; if (b.rvv !== RIV_VER && !rivalsBusy(b)) rivalsBg(b, () => rvDone(b)); } /* 17/12 : liste d'adversaires d'une ancienne forme : refaite une fois à la sélection */
  special = null; if (tab === 'journal' || !ovEl.hidden) tab = 'combat'; // depuis la liste des cogneurs : on revient à l'arène, pas à la fiche
  refresh(); closeOv(); if (me().pending) openLevel();
}
async function reveal(b, inh){
  setFighters(b); const s = fs[0]; s.jump = 320; hint.textContent = `Bienvenue à ${b.name}`;
  await tween(s, { jump:0 }, 420, 'in');
  s.sq = 0.25; tween(s, { sq:0 }, 300);
  ring(s.x, GY + 4, 160, '#ffe2b0', 9, 500); burst(s.x, GY, 40, 'dust', 6, 9, { ang:-Math.PI/2, spread:3, max:800, g:0.1 }); shake(0.8); stop(120);
  await wait(400);
  const k = topSk(b), rk = rarOf(k); banner(SK[k].n, rk >= 1 ? RAR[rk].c : SK[k].c);
  burst(s.x, s.y - 80, 40, 'spark', 7, 4, { max:700 });
  if (rk >= 2) { text(s.x, s.y - 200, RAR[rk].n + ' !', RAR[rk].c, 26, 1600); screenFlash(RAR[rk].c, 0.35); ring(s.x, GY, 200, RAR[rk].c, 9, 800); }
  setKit(s, b); s.cheer = true;
  await tween(s, { arm:-2.8 }, 220); await wait(900);
  if (inh) { banner('Héritage : ' + SK[inh].n, '#f2b33d'); screenFlash('#f2b33d', 0.25); ring(s.x, GY, 150, '#f2b33d', 8, 600); burst(s.x, s.y - 80, 50, 'spark', 7, 4, { max:800 }); await wait(1000); }
  await tween(s, { arm:0.35 }, 260); s.cheer = false; if (!busy) hint.textContent = 'Choisis un adversaire';
}
// « Revoir le combat » : on rejoue exactement les mêmes événements, sans aucun effet sur la partie
// ---------- partage d'un combat : graine + deux instantanés compacts dans un lien ----------
const fSeed = () => 1 + Math.floor(Math.random() * 2147483645);
function simSeed(A, B, sd){ const m = Math.random; Math.random = seeded(sd); try { return simulate(A, B); } finally { Math.random = m; } }
const shareUrl = lf => location.origin.replace(/^null$|^file:\/\/$/, '') + location.pathname + '#cb=' + b64e(JSON.stringify({ s:lf.sd, a:snapOf(lf.A), b:snapOf(lf.B), w:st.online && st.online.pseudo || '' }));
async function shareFight(){
  const lf = lastFight; if (!lf || !lf.sd) return; const url = shareUrl(lf), msg = `${lf.A.name} contre ${lf.B.name} : regarde ce combat !`;
  try { if (navigator.share) { await navigator.share({ title:'Les Cogneurs', text:msg, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); toast('Lien du combat copié'); } catch (_) { prompt('Copie ce lien :', url); }
}
function sharedFightOpen(){
  const m = /#cb=([A-Za-z0-9+/=]+)/.exec(location.hash); if (!m) return;
  try { const o = JSON.parse(b64d(m[1])), A = cleanFoe(o.a), B = cleanFoe(o.b); if (!A.sk.length || !B.sk.length || !(o.s > 0)) return;
    history.replaceState(null, '', location.pathname + location.search);
    openOv(`<h2 id="ovt">🥊 Combat partagé</h2><div class="ibody"><p><b>${esc(A.name)}</b> <span class="dim">niv. ${A.lvl}</span> contre <b>${esc(B.name)}</b> <span class="dim">niv. ${B.lvl}</span>${o.w ? `<br><span class="small dim">Envoyé par ${esc(String(o.w).slice(0, 20))}</span>` : ''}</p><p class="small dim">Un simple visionnage : aucun effet sur ta partie.</p><div class="row" style="gap:8px"><button type="button" class="go" id="scw" data-autofocus>▶ Regarder le combat</button><button type="button" id="scx">Fermer</button></div></div>`, { esc:() => closeOv() });
    ovc.querySelector('#scx').addEventListener('click', () => closeOv());
    ovc.querySelector('#scw').addEventListener('click', () => { lastFight = { A, B, evs:simSeed(A, B, o.s), who:'', sd:o.s }; replayFight(); });
  } catch (_) {}
}
let lastFight = null;
async function replayFight(){
  if (!lastFight || busy) return;
  closeOv(); stat('replays'); busy = true; refresh();
  skipBtn.disabled = false; hint.textContent = `Revoir : ${lastFight.A.name} contre ${lastFight.B.name}`; speed = baseSpeed;
  await fight(lastFight.A, lastFight.B, lastFight.evs);
  skipBtn.disabled = true; busy = false;
  if (st.roster.length) { idle(); refresh(); hubReopen(); } else { refresh(); demoLoop(); }
}

document.addEventListener('click', e => { const t = e.target.closest('[data-gotodom]'); if (!t || busy) return; if (homeOpen) showHome('domaine'); else openHome('domaine'); });

/* ---------- 18/12 (conseil de gamers) : paliers de complétion du Glossaire par famille (25/50/75/100 %) = succès (Renommée) ---------- */
const GLCP = [['arme', '🗡️', 'armes'], ['sort', '✨', 'sorts'], ['tech', '⚔️', 'techniques'], ['passif', '🛡️', 'passifs'], ['pet', '🐾', 'familiers'], ['evo', '🧬', 'évolutions']], GLCT = [25, 50, 75, 100];
let glcMemo = null;
function glcFrac(f){ const U = cxUniverse(); if (!glcMemo || glcMemo.n !== U.length || glcMemo.t !== Date.now() >> 10) glcMemo = { n:U.length, t:Date.now() >> 10, v:{} };
  if (!(f in glcMemo.v)) { const L = U.filter(id => glFam(id) === f), g = L.filter(id => st.got[id]).length; glcMemo.v[f] = L.length ? 100*g/L.length : 0; } return glcMemo.v[f]; }
for (const [f, ic, n] of GLCP) GLCT.forEach((t, i) => { const a = ['gc_' + f + t, `${ic} ${n[0].toUpperCase() + n.slice(1)} : ${t} %`, `Découvrir ${t} % des ${n} du Glossaire`, [0, 1, 1, 2][i], () => glcFrac(f) >= t];
  if (typeof ACHX !== 'undefined' && !ACHX.some(x => x[0] === a[0])) ACHX.push(a); if (typeof ACH !== 'undefined' && !ACH.some(x => x[0] === a[0])) ACH.push(a.slice(0, 4)); });
