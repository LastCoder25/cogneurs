// ---------- Tournois et défis : blocs sous la liste d'adversaires ----------
const weekKey = () => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const nextWeekTxt = () => { const n = (8 - new Date().getDay()) % 7 || 7; return n === 1 ? 'demain' : `dans ${n} jours`; };
// Règle du jour du tournoi quotidien (la même pour tout le monde, tirée de la date)
const TRULES = [
  { k:'classic', n:'Classique', d:'les règles habituelles' },
  { k:'nue', n:'Mains nues', d:'aucune arme, tout le monde se bat à mains nues' },
  { k:'magie', n:'Magie interdite', d:'aucun sort, ultime ni bombe' },
  { k:'menag', n:'Ménagerie', d:'les animaux mordent 50 % plus fort' },
];
const dayRule = () => TRULES[hash('regle:' + today()) % TRULES.length];
// Un tournoi spécial par jour de la semaine (0 = lundi), joué seulement ce jour-là
const EVW = [
  { d:0, id:'melee', i:'⚔️', n:'Grande mêlée', u:'melee', team:5, desc:'5 contre 5 dans la même arène, 8 équipes : quarts, demies, finale.' },
  { d:1, id:'nue', i:'✊', n:'Coupe à mains nues', u:'hebdo', size:16, rule:'nue', desc:'16 cogneurs, aucune arme : poings, sorts et animaux.' },
  { d:2, id:'equipe', i:'🔗', n:'Tournoi relais', u:'equipe', team:3, desc:'8 équipes. Chaque rencontre se joue en relais : le gagnant reste en piste avec la vie qu’il lui reste (+10 % entre deux combats) et affronte le suivant.' },
  { d:3, id:'menag', i:'🐾', n:'Coupe de la ménagerie', u:'hebdo', size:16, rule:'menag', desc:'16 cogneurs, les animaux mordent 50 % plus fort.' },
  { d:4, id:'endur', i:'🔥', n:'Épreuve d’endurance', u:'endur', solo:true, desc:'Un cogneur enchaîne jusqu’à 10 adversaires de plus en plus forts, avec la vie qui lui reste (+30 % entre deux combats). Après chaque victoire : s’arrêter et garder son gain, ou continuer (une défaite en coûte la moitié). Une fois par semaine et par cogneur.' },
  { d:5, id:'grand', i:'👑', n:'Grand tournoi', u:'hebdo', size:32, desc:'32 cogneurs, des seizièmes à la finale. Le plus gros tableau.' },
  { d:6, id:'cat', i:'🏅', n:'Coupes par catégorie', u:'cat', size:16, desc:'16 cogneurs par catégorie : Espoirs (niv. 3 à 9), Confirmés (10 à 19), Élite (20 et plus). Un seul représentant de l’écurie par catégorie : choisis le meilleur.' },
];
// niveau minimum du cogneur pour s'inscrire (par épreuve)
const MINL = { jour:3, nue:5, menag:5, semaine:5, cat:3, grand:10, equipe:5, melee:10, endur:10, champ:15, boss:20 };
const minL = id => MINL[id] || 1, okL = (x, id) => x.lvl >= minL(id);
// paliers annoncés à la montée de niveau et sur la fiche
const LVSTEPS = () => [[3, [['🏆 Tournoi du jour', null], ['🏅 coupe des Espoirs', 'cat']]], [5, [['✊ 🐾 Coupes à 16', 'hebdo'], ['🔗 tournoi relais', 'equipe']]],
  [8, [['⚔️ Grande mêlée', 'melee'], ['🔥 épreuve d’endurance', 'endur']]], [10, [['👑 Grand tournoi à 32', 'hebdo'], ['🏅 coupe des Confirmés', 'cat']]],
  [15, [['👑 Championnat du mois', 'champ']]], [20, [['🧙 Défi du vieux maître', 'boss'], ['🏅 coupe Élite', 'cat']]]];
const unlLv = k => (UNL.find(u => u[1] === k) || [1])[0];
const stepTxt = items => items.map(x => x[0]).join(' · ');
const catOf = b => b.lvl >= 20 ? { k:'elite', n:'Élite', t:'Coupe Élite', lo:20, hi:99 } : b.lvl >= 10 ? { k:'conf', n:'Confirmés', t:'Coupe des Confirmés', lo:10, hi:19 } : { k:'esp', n:'Espoirs', t:'Coupe des Espoirs', lo:3, hi:9 };
// adversaires de la même catégorie, de 2 niveaux en dessous à 2 au-dessus
const catLv = b => { const c = catOf(b); return i => Math.min(c.hi, Math.max(c.lo, b.lvl - 2 + (i % 5))); };
// événements du mois
const monthKey = () => today().slice(0, 7);
const bossDay = () => dow() === 4 && new Date().getDate() <= 7;
const champDay = () => { const d = new Date(); d.setDate(d.getDate() + 1); return d.getDate() === 1; };
const MEV = [
  { id:'boss', i:'🧙', n:'Défi du vieux maître', u:'boss', when:'le 1ᵉʳ vendredi du mois', on:() => bossDay(), desc:'Un adversaire hors norme : un seul cogneur de l’écurie tente sa chance.' },
  { id:'champ', i:'👑', n:'Championnat du mois', u:'champ', size:64, when:'le dernier jour du mois', on:() => champDay(), desc:'64 cogneurs, des trente-deuxièmes à la finale. Un seul représentant par écurie ; le vainqueur garde un titre à son nom.' }];
const nextDate = id => { const d = new Date(); d.setHours(12, 0, 0, 0); for (let k = 0; k < 70; k++) { const x = new Date(d); x.setDate(d.getDate() + k); const dw = (x.getDay() + 6) % 7, nx = new Date(x); nx.setDate(x.getDate() + 1);
  if (id === 'boss' ? dw === 4 && x.getDate() <= 7 : nx.getDate() === 1) return x; } return d; };
const fmtD = x => `${DAYN[(x.getDay() + 6) % 7]} ${x.getDate()} ${HMOIS[x.getMonth()]}`;
const DAYN = ['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'];
const dow = () => (new Date().getDay() + 6) % 7;
const evToday = () => EVW[dow()];
// déjà joué cette semaine ? (par cogneur pour les coupes, par écurie pour le reste)
// Équipes (relais, mêlée) : une inscription par semaine et par catégorie. 'humain' = équipe 100 % humaine (l'inscription d'origine), une catégorie par autre race pour les équipes 100 % de cette race, 'mixte' pour les équipes de races différentes
const teamCat = T => { const rs = [...new Set(T.map(raceOf))]; return rs.length === 1 ? rs[0] : 'mixte'; };
const catDone = (id, c) => { const wk = weekKey(); return c === 'humain' ? (id === 'equipe' ? st.eqWk === wk : !!(st.evW && st.evW.melee === wk)) : !!(st.evR && st.evR[id + ':' + c] === wk); };
const catMark = (id, c) => { const wk = weekKey(); if (c === 'humain') { if (id === 'equipe') st.eqWk = wk; else st.evW = Object.assign({}, st.evW, { melee:wk }); } else st.evR = Object.assign({}, st.evR, { [id + ':' + c]:wk }); };
const catName = c => c === 'mixte' ? 'équipe mixte' : c === 'humain' ? 'équipe d’humains' : `équipe de ${RACES[c].n.toLowerCase()}s`;
function teamCats(id){ // catégories jouables avec les cogneurs actuels
  const n = id === 'melee' ? 5 : relayN(), ok = st.roster.filter(x => !x.pending && okL(x, id)), cnt = {}; for (const x of ok) cnt[raceOf(x)] = (cnt[raceOf(x)] || 0) + 1;
  const out = Object.keys(cnt).filter(q => cnt[q] >= n); if (Object.keys(cnt).length > 1 && ok.length >= n) out.push('mixte'); return out;
}
function evDone(E, b){
  const wk = weekKey();
  if (E.id === 'equipe' || E.id === 'melee') { const L = teamCats(E.id); return L.length ? L.every(c => catDone(E.id, c)) : (E.id === 'equipe' ? st.eqWk === wk : !!(st.evW && st.evW.melee === wk)); }
  if (E.id === 'boss') return st.bossMo === monthKey();
  if (E.id === 'champ') return st.chMo === monthKey() || st.roster.some(x => x.chMo === monthKey());
  if (E.id === 'cat' && b) return st.roster.some(x => x.evW && x.evW.cat === wk && catOf(x).k === catOf(b).k);
  return !!b && ((b.evW && b.evW[E.id] === wk) || (E.id === 'semaine' && b.wkT === wk));
}
function ruled(f, r){
  const own = f.own || st.roster.includes(f);
  if (!r || r.k === 'classic') return own && !st.roster.includes(f) ? Object.assign({}, f, { own:true }) : f;
  const c = Object.assign({}, f, { own, sk:f.sk.filter(id => r.k === 'nue' ? !isWpn(id) : r.k === 'magie' ? SK[id].k !== 'Sort' && !SK[id].ult && id !== 'bombe' : true) });
  if (r.k === 'magie') { c.imb = null; c.pimb = null; }
  if (r.k === 'menag') c.petMul = 1.5;
  return c;
}
const fxLog = (e, d) => `${e.fz ? `, ${d} est gelé` : ''}${e.bn ? `, ${d} prend feu` : ''}${e.tx ? `, ${d} est empoisonné` : ''}${e.sn ? `, ${d} est assommé` : ''}`;
const tbTitle = k => 'Tombeur : ' + TWBOSS[(k - 1) % 10] + (k > 10 ? ' ' + ['', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][Math.min(9, Math.floor((k - 1)/10))] : '');
const LVT = [[100, 'Légende vivante'], [90, 'Champion'], [70, 'Grand maître'], [50, 'Maître'], [30, 'Vétéran']], lvTitle = h => { const L = Math.max(h.best || 0, h.lvl || 0), t = LVT.find(x => L >= x[0]); return t ? '🎖️ ' + t[1] : ''; };
const troTxt = h => [h.troC && h.troC.length ? `👑 champion${h.look && h.look.fem ? 'ne' : ''} ${h.troC.join(', ')}` : '', h.tro ? `🏆 ${h.tro} du jour` : '', h.troW ? `🥇 ${h.troW} de la semaine` : '', h.troE ? `🔗 ${h.troE} d’écurie` : '', h.tw && h.tw.best ? `🗼 Tour : étage ${h.tw.best}` : '', h.tw && h.tw.boss ? `🏅 ${tbTitle(h.tw.boss)}` : '', lvTitle(h)].filter(Boolean).join(' · ');
function friendHtml(){
  const can = !busy && me() && !me().pending;
  return `<details class="box"><summary>Défier le cogneur d’un ami</summary>
      <p class="small dim" style="margin:6px 0">Colle le code de son cogneur (Fiche › Plus › Partager). Exhibition, sans enjeu.</p>
      <textarea id="chal" placeholder="CGB1…" aria-label="Code du cogneur à défier"></textarea>
      <button type="button" id="chalgo" style="margin-top:6px" ${can ? '' : 'disabled'}>Lancer le défi</button><p class="small" id="chalm"></p></details>`;
}
// multiplicateur commun d'un tableau : 65 % d'après un cogneur de référence du même niveau, 35 % d'après le cogneur réel (comme l'arène)
function fieldMult(b, pr, p){ if (TFM.pure) return clamp(calibrate(b, pr, p).hp/pr.hp, TFM.lo, TFM.hi); const c = blendRival(calibrateRef(refMates(b.lvl, b.rc || 0), pr, p), calibrate(b, pr, p), calRamp(b)); return clamp(c.hp/pr.hp, TFM.lo, TFM.hi); }
const TFM = { lo:0.5, hi:4, L:5, pure:true, pr:0.8, pm:0.8, tm:true }; /* v1.528 : pure = tableau calibré sur le cogneur seul (tournoi du jour : champion 41/44/41/31/28 % aux niv. 10-90, contre 31-72 % avec le mélange de références) ; hi 1,9 → 4 */ /* v1.527 : tableau calibré dès le niv. 5 (avant 20 : niv. 10 champion 13 %) ; plancher 0,7 → 0,5 (niv. 90 : le multiplicateur butait sur 0,7) */
const teamMult = (team, foes, p) => { if (!TFM.tm) return fieldMult(team[0], foes[0], p); let s = 0; team.forEach((x, i) => { s += Math.log(fieldMult(x, foes[i % foes.length], p)); }); return Math.exp(s/team.length); }; /* v1.528 : équipe adverse recalée sur la moyenne (géométrique) de TOUTE l'équipe, pas seulement le 1er cogneur */
const scaleTeam = (T, m) => m === 1 ? T : T.map(t => Object.assign({}, t, { members:t.members.map(x => scaleRival(x, m)) }));
// Adversaires de tournoi calibrés sur la force réelle du cogneur (comme à l'arène) : p = chances visées par combat contre un adversaire type
// (un multiplicateur commun à tout le tableau : un champion fort n'écrase plus tout, un cogneur faible n'est pas écrasé)
function tourField(b, n = 8, tag = 'tournoi' + today(), lv = i => b.lvl + (i % 3 === 2 ? 1 : 0), p = 0.8){
  const out = [b], orig = Math.random, rs = [];
  try { for (let i = 0; i < n - 1; i++) { Math.random = seeded(hash(tag + ':' + b.lvl + ':' + i)); rs.push(makeRival(Math.max(1, lv(i)), rivalRace())); } }
  finally { Math.random = orig; }
  const m = p && b.lvl >= TFM.L ? fieldMult(b, rs[0], p) : 1;
  for (const r of rs) out.push(m === 1 ? r : scaleRival(r, m));
  return out;
}
// Tableau en cours : colonnes par tour, le cogneur du joueur en doré
let tourView = null;
function tourBox(){
  if (!tourOn || !tourView) return '';
  const V = tourView;
  if (V.endu) return enduBox(V);
  if (V.team) return `<div class="box"><h3>${esc(V.title)}</h3><ul class="ql">${V.matches.map(m => `<li class="tm"><span><b>${esc(m.a)}</b> contre <b>${esc(m.b)}</b> <span class="small dim">${m.other ? (m.res == null ? '' : `→ ${esc(m.res ? m.a : m.b)} passe en finale`) : m.res == null ? (m.duels.length ? 'en cours' : 'à venir') : m.res ? '✅ gagné' : '❌ perdu'}</span></span>
    ${m.duels.length ? `<span class="small dim">${m.duels.map(d => `${d[2] === true ? '✅' : d[2] === false ? '❌' : '⚔️'} ${esc(d[0])} / ${esc(d[1])}`).join(' · ')}</span>` : ''}</li>`).join('')}</ul></div>`;
  const R = V.rn.length, q0 = V.rounds[0] ? V.rounds[0].findIndex(m => m[0] === V.me || m[1] === V.me) : 0, q = R > 5 ? Math.max(0, Math.floor(q0/(V.rounds[0] ? V.rounds[0].length/4 : 1))) : 0, cell = x => x ? `<span class="bp${x === V.me ? ' me' : ''}"><span class="bn">${esc(x.name)}</span><i class="num">${x.lvl}</i></span>` : '<span class="bp dim">?</span>';
  const cols = V.rn.map((nm, r) => { let ms = V.rounds[r];
    if (!ms) { const prev = r && V.rounds[r - 1] ? V.rounds[r - 1].map(m => m[2]) : null; ms = Array.from({ length:2**(R - r - 1) }, (_, i) => [prev ? prev[2*i] : null, prev ? prev[2*i + 1] : null, null]); }
    if (R > 5 && r <= R - 3) { const n = ms.length/4; ms = ms.slice(q*n, q*n + n); } // à 64 : seulement le quart de tableau du joueur
    return `<div class="bcol"><span class="bh">${nm}</span>${ms.map(m => `<div class="bm">${[0, 1].map(q => m[q] ? cell(m[q]).replace('class="bp', `class="bp${m[2] ? (m[2] === m[q] ? ' w' : ' l') : ''}`) : cell(null)).join('')}</div>`).join('')}</div>`; }).join('');
  return `${relayBox(V)}<div class="box"><h3>${esc(V.title)}${V.rule && V.rule.k !== 'classic' ? ` <span class="small dim">· ${V.rule.n}</span>` : ''}</h3>${R > 5 ? '<p class="small dim">Ton quart du tableau, puis les demies et la finale.</p>' : ''}<div class="brk" style="--r:${R}">${cols}</div></div>`;
}
// Moteur commun : N cogneurs (8 ou 16), le joueur en position 0. Les autres matchs sont simulés avec des dés figés.
async function runBracket(o){
  const b = o.b, N = o.field.length, R = Math.round(Math.log2(N));
  const RN = (R > 5 ? ['32ᵉ','16ᵉ','8ᵉ','Quarts','Demies','Finale'] : ['','Seizièmes','Huitièmes','Quarts','Demies','Finale']).slice(6 - R), RL = ['Trente-deuxième de finale','Seizième de finale','Huitième de finale','Quart de finale','Demi-finale','Finale'].slice(6 - R);
  const duel0 = o.duel || ((x, y, k) => { const m = Math.random; Math.random = seeded(hash(o.key + k)); try { return simulate(ruled(x, o.rule), ruled(y, o.rule)).at(-1).win === 0 ? x : y; } finally { Math.random = m; } });
  const dm = new Map(), duel = (x, y, k) => { if (!dm.has(k)) dm.set(k, duel0(x, y, k)); return dm.get(k); };
  // 1) le résultat est tiré AVANT l'animation (o.settle l'enregistre) : recharger la page ne l'annule pas
  const pre = o.pre || (foe => { const A = ruled(b, o.rule), B = ruled(foe, o.rule), evs = simulate(A, B), win = evs.at(-1).win === 0; useXp(b, evs); fhAdd(b, { k:'t', t:o.title, l:b.lvl, o:foe.lvl, n:foe.name, w:win ? 1 : 0 }); if (!win) tourLoss = { A:JSON.parse(JSON.stringify(A)), B:JSON.parse(JSON.stringify(B)), evs, who:b.name }; return { win, anim:() => fight(A, B, evs, true) }; });
  const plan = [], log = [], beat = []; let al = o.field.slice(), rc = 0, ou = false;
  for (let r = 0; r < R; r++) {
    const ms = []; for (let i = 0; i < al.length; i += 2) ms.push([al[i], al[i + 1], null]);
    ms.forEach((m, i) => { if (m[0] !== b && m[1] !== b) m[2] = duel(m[0], m[1], r + ':' + i); });
    const mine = !ou && ms.find(m => m[0] === b || m[1] === b);
    if (mine) {
      const foe = mine[0] === b ? mine[1] : mine[0], p = pre(foe, r, RL[r]); plan[r] = p; mine[2] = p.win ? b : foe;
      log.push(`${RL[r]} contre ${esc(foe.name)} (niv. ${foe.lvl}) : ${p.win ? '<b class="win">gagné</b>' : '<b class="loss">perdu</b>'}`);
      if (p.win) { rc++; beat.push(foe); } else ou = true;
    }
    al = ms.map(m => m[2]);
  }
  const res = { reached:rc, champ:rc === R, winner:al[0], log, R, RL, beat };
  if (o.settle) o.settle(res);
  closeOv(); special = null; tab = 'combat'; tourOn = true; busy = true;
  const rounds = []; tourView = { title:o.title, rn:RN, rounds, me:b, rule:o.rule }; refresh();
  let alive = o.field.slice(), reached = 0, out = false;
  try { for (let r = 0; r < R; r++) {
    const ms = []; for (let i = 0; i < alive.length; i += 2) ms.push([alive[i], alive[i + 1], null]);
    rounds.push(ms);
    ms.forEach((m, i) => { if (m[0] !== b && m[1] !== b) m[2] = duel(m[0], m[1], r + ':' + i); });
    const mine = !out && ms.find(m => m[0] === b || m[1] === b);
    if (mine) {
      const foe = mine[0] === b ? mine[1] : mine[0]; renderSide();
      setStep(o.title, RN.map((n, k) => ({ n, s:k < r ? 'win' : k === r ? 'cur' : 'next' })), `${RL[r]} · ${r + 1}/${R}`);
      skipBtn.disabled = false; speed = baseSpeed; hint.textContent = `${o.title} · ${RL[r]} : ${b.name} contre ${foe.name}`; banner(RL[r], '#f2b33d');
      const P = plan[r]; await P.anim(); const win = P.win;
      mine[2] = win ? b : foe; renderSide();
      if (win) reached++; else out = true;
      setStep(o.title, RN.map((n, k) => ({ n, s:k < r || (k === r && win) ? 'win' : k === r ? 'loss' : 'next' })), win ? (r < R - 1 ? `${o.team ? 'Équipe qualifiée' : `Qualifié${b.look && b.look.fem ? 'e' : ''}`} : direction ${({ 'Seizième de finale':'les seizièmes de finale', 'Huitième de finale':'les huitièmes de finale', 'Quart de finale':'les quarts de finale', 'Demi-finale':'les demi-finales', 'Finale':'la finale' })[RL[r + 1]]}` : 'Tournoi remporté !') : `${o.team ? 'Équipe éliminée' : `Éliminé${b.look && b.look.fem ? 'e' : ''}`} en ${RL[r].toLowerCase()}`);
      if (win && r < R - 1) { banner(`En ${RN[r + 1].toLowerCase()} !`, '#5fd068'); await wait(900); }
      await wait(500);
    }
    alive = ms.map(m => m[2]);
  } } finally { tourOn = false; busy = false; document.body.classList.remove('fighting'); skipBtn.disabled = true; speed = baseSpeed; setStep(null); }
  return res;
}
// historique des tournois : une entrée par cogneur et par tournoi (40 dernières)
// historique de tous les combats (les plus récents d'abord) : niveaux, chance affichée, résultat, XP
const FHMAX = 300;
function fhAdd(x, o){ if (!x || !st.roster.includes(x)) return; x.fh = [Object.assign({ d:today() }, o), ...(x.fh || [])].slice(0, FHMAX); }
const fhDate = d => { const [, m, j] = d.split('-'); return `${+j} ${HMOIS[+m - 1]}`; };
function fhRow(h, b){
  const g = h.o - h.l, gt = g > 0 ? `+${g}` : g < 0 ? `${g}` : '=';
  const tag = h.k === 't' ? `<span class="fhk">🏆 ${esc(h.t || 'Tournoi')}</span>` : '';
  return `<li class="fhr ${h.w ? 'fw' : 'fl'}"><b class="fhres">${h.w ? 'V' : 'D'}</b><span class="fhm"><span><b>${esc(h.n || '?')}</b> niv. ${h.o} <span class="fhg">(${gt})</span></span><span class="small dim">${fhDate(h.d)} · ${gx(b, 'lui', 'elle')} niv. ${h.l}${h.k === 'a' ? ' · ⚡' : ''}${h.x ? ` · +${h.x} XP` : ''}</span></span>${tag}</li>`;
}
function fightLogHtml(b){
  const H = b.fh || [];
  if (!H.length) return `<div class="hist fhist"><h3>Historique des combats</h3><p class="small dim">Chaque combat s’inscrira ici : son niveau, celui de l’adversaire, la chance affichée et le résultat.</p></div>`;
  const pc = (w, n) => n ? Math.round(100*w/n) + ' %' : '–';
  const grp = [['Adversaire plus faible', h => h.o < h.l], ['Même niveau', h => h.o === h.l], ['Plus fort de 1', h => h.o === h.l + 1], ['Plus fort de 2 ou plus', h => h.o >= h.l + 2]]
    .map(([t, f]) => { const L = H.filter(f), w = L.filter(h => h.w).length; return L.length ? `<tr><td>${t}</td><td>${L.length}</td><td><b>${pc(w, L.length)}</b></td></tr>` : ''; }).join('');
  const C = H.filter(h => h.p != null), cw = C.filter(h => h.w).length, ce = C.reduce((a, h) => a + h.p/100, 0), d = cw - ce;
  const luck = '' && C.length >= 10 ? `<p class="small fhluck">Combats classés : <b>${cw} victoires</b> pour <b>${fr(ce, 1)}</b> attendues d’après les chances affichées : ${Math.abs(d) < Math.max(1.5, 0.08*C.length) ? gx(b, 'il', 'elle') + ' fait à peu près ce qu’on attend ' + gx(b, 'de lui', 'd’elle') + '.' : d > 0 ? `<b class="win">${gx(b, 'il', 'elle')} fait mieux que prévu</b> (+${fr(d, 1)}).` : `<b class="loss">${gx(b, 'il', 'elle')} fait moins bien que prévu</b> (−${fr(Math.abs(d), 1)}).`}</p>` : '';
  const T = H.filter(h => h.k === 't'), tw = T.filter(h => h.w).length;
  const last = H.slice(0, 12), rest = H.slice(12);
  return `<div class="hist fhist"><h3>Historique des combats <span class="dim small">${H.length}${H.length >= FHMAX ? ' derniers' : ''} combat${H.length > 1 ? 's' : ''} · ${pc(H.filter(h => h.w).length, H.length)} de victoires</span></h3>
    <table class="fht"><thead><tr><th>Contre un adversaire…</th><th>Combats</th><th>Victoires</th></tr></thead><tbody>${grp}${T.length ? `<tr><td>En tournoi</td><td>${T.length}</td><td><b>${pc(tw, T.length)}</b></td></tr>` : ''}</tbody></table>
    ${luck}
    <ul class="fhl">${last.map(h => fhRow(h, b)).join('')}</ul>${rest.length ? `<details><summary>Voir les ${rest.length} plus anciens</summary><ul class="fhl">${rest.map(h => fhRow(h, b)).join('')}</ul></details>` : ''}</div>`;
}
function histAdd(x, o){ x.tHist = [Object.assign({ d:today() }, o), ...(x.tHist || [])].slice(0, 40); }
const HMOIS = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const histDate = d => { const [y, m, j] = d.split('-').map(Number), dt = new Date(y, m - 1, j); return `${['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'][dt.getDay()]} ${j} ${HMOIS[m - 1]}`; };
const histRes = (x, h) => h.n != null ? `🔥 ${+h.n || 0} adversaire${h.n > 1 ? 's' : ''} battu${h.n > 1 ? 's' : ''}${h.w ? ' : épreuve réussie' : ''}` : h.w ? (h.boss ? '🏅 Victoire' : '🥇 Vainqueur') : h.boss ? 'Défaite' : `${gx(x, 'Éliminé', 'Éliminée')} en ${esc(h.r)}`;
function histList(x, h, who){
  const res = histRes(x, h), kind = h.n != null ? (h.w ? 'win' : 'end') : h.w ? 'win' : h.boss || /^(trente|seizi|huiti)/.test(h.r || '') ? 'loss' : 'mid';
  return `<li class="hst${h.w ? ' hw' : ''}"><span class="rzi" aria-hidden="true">${esc(h.i)}</span><span class="rzm"><b class="rzt">${esc(h.t)}${h.tm ? ' <small>(équipe)</small>' : ''}</b><span class="rzl"><span class="rzp">${histDate(h.d)}</span>${who ? `<span class="rzp rzw">${esc(x.name)}</span>` : ''}<span class="rzp rzr ${kind}">${res}</span></span></span></li>`; }
let backTours = false, lvBack = false, tourLoss = null, tourQueue = [], routineOn = false, rtStat = null;
const apPicked = new Map(); // cartes choisies par l'auto pendant la série en cours (b.last est remis à null au combat suivant)
// file des tournois individuels du jour (du jour + coupe/événement du jour, hors catégorie et endurance)
function tourQueueAll(){
  const E = evToday(), cupOn = (!!E.size || !!E.solo) && unl(E.u), q = [];
  st.roster.forEach((x, i) => { if (x.pending) return; if (!tjDone(x) && okL(x, 'jour')) q.push(['jour', i]); if (cupOn && !E.solo && E.id !== 'cat' && !evDone(E, x) && okL(x, E.id)) q.push(['cup', i]); });
  return q;
}
const routineJetons = () => st.roster.filter(x => !x.pending && !apBlocked(x)).reduce((a, x) => a + x.fights, 0);
// « Routine du jour » : tous les tournois, puis tous les jetons de l'écurie
function runRoutine(){
  if (busy) return; const q = tourQueueAll();
  if (!q.length) return playAll(st.roster.slice());
  apPicked.clear(); rtStat = { n:0, w:0 }; LOOTSUM = new Map(); routineOn = true; tourQueue = q; runTourQueue();
}
// « Tout enchaîner » : les tournois individuels de tous les cogneurs, l'un après l'autre
function runTourQueue(){
  const q = tourQueue.shift(); if (!q) return;
  ovc.classList.remove('wide'); selectSlot(+q[1]);
  if (aCards() && me() && me().pending) autoPick(me());
  if (me() && me().pending && !busy) { tourQueue.unshift(q); lvBack = true; openLevel(); return; } // récompense en attente : on la choisit, puis la file reprend
  if (busy || !me() || me().pending) { tourQueue = []; routineOn = false; openHome('tours'); return; }
  backTours = true; (q[0] === 'cup' ? playCup(evToday().id) : playTournament()).catch(err => { console.error(err); tourQueue = []; routineOn = false; refresh(); });
}
// fin de donjon : une frise des salles et quelques pastilles, sans phrases
function dunEndHtml(d, won, lootH, nLoot){ /* la dernière « salle » de la frise est le butin : il est affiché dans le même cadre, juste dessous, pour qu'on ne passe pas à côté */
  const lr = lootH ? `<span class="dr loot win" role="listitem" title="Butin du donjon"><i>🎁</i><b>${nLoot > 1 ? nLoot : '✔'}</b></span>` : '';
  return `<div class="dend ${won ? 'win' : 'loss'}"><p class="dwho">${esc(d.who)}</p><div class="drooms" role="list">${d.rooms.map((r, q) => `<span class="dr ${r.st}${r.boss ? ' boss' : ''}" role="listitem" title="${esc(r.n)} · niv. ${r.lvl}"><i>${r.boss ? '👑' : q + 1}</i><b>${r.st === 'win' ? '✔' : r.st === 'loss' ? '✖' : ''}</b></span>`).join('')}${lr}</div>
    <div class="dchips">${d.chips.map(c => `<span class="dc">${c}</span>`).join('')}</div>${lootH ? `<div class="dloot">${lootH}</div>` : ''}</div>`;
}
function tourFrise(res){
  if (!res || !Number.isFinite(res.R) || !res.RL || res.R < 1 || res.R > 6) return '';
  const R = res.R, rn = (res.RL || []).slice(-R), tone = res.champ ? 'win' : res.reached === R - 1 ? 'mid' : 'loss';
  return `<div class="dend tend ${tone}"><div class="drooms" role="list">${Array.from({ length:R }, (_, q) => { const st = res.champ || q < res.reached ? 'win' : q === res.reached ? 'loss' : 'todo';
    return `<span class="dr ${st}${q === R - 1 ? ' boss' : ''}" role="listitem" title="${esc(rn[q] || '')}"><i>${q === R - 1 ? '🏆' : q + 1}</i><b>${st === 'win' ? '✔' : st === 'loss' ? '✖' : ''}</b></span>`; }).join('')}</div>
    <div class="dchips"><span class="dc">${res.champ ? '🥇 Vainqueur' : `Éliminé en ${esc((rn[res.reached] || '').toLowerCase())}`}</span><span class="dc">${R} tour${R > 1 ? 's' : ''}</span></div></div>`;
}
function tourEnd(b, head, msg, res, daily, team){
  const TL = TOURLOOT; TOURLOOT = []; const TB = TOURBLK; TOURBLK = [];
  const tl = !res.champ && tourLoss && !team ? tourLoss : null; tourLoss = null;
  if (routineOn && !team && rtStat) { rtStat.n++; if (res.champ) rtStat.w++; }
  if (daily) questProgress({ tour:true, b }); checkAch({ b }); save(); idle(); refresh();
  const next = () => { closeOv(); if (tourQueue.length && !team) { if (me() && me().pending && !aCards()) { lvBack = true; openLevel(); return; } /* récompense de niveau à choisir d'abord : la file reprend ensuite (avant, le cogneur suivant partait et la récompense restait « allumée ») */ runTourQueue(); return; } tourQueue = []; if (routineOn && !team) { routineOn = false; backTours = false; if (aCards()) st.roster.forEach(x => { if (x.pending) autoPick(x); }); playAll(st.roster.slice(), true); return; } if (me() && me().pending) { lvBack = backTours; backTours = false; openLevel(); } else if (backTours) { const bt = backTours; backTours = false; openHome(bt === 'dun' ? 'donjons' : 'tours'); if (bt === 'dun') ovEl.scrollTop = dunY; } };
  // en routine, une victoire sans décision à prendre (ni niveau à choisir, ni succès à lire) enchaîne seule ; défaite, finale perdue et niveau gagné gardent leur écran
  if (routineOn && !team && me() && (!me().pending || aCards()) && !achNew.length && !questNew.length && !renUps.length) { if (res.champ && !tl) { hint.textContent = `🏆 ${b.name} gagne : ${head.toLowerCase()}`; next(); return; } hint.textContent = `${b.name} s’arrête là : ${head.toLowerCase()}. Suite de la routine…`; setTimeout(() => { if (routineOn) next(); }, 1500); return; } // une défaite n'arrête plus la routine : elle passe au tournoi suivant, le bilan final récapitule tout
  const lootH = lootStackHtml(TL, { fold:true, named:!!team || new Set(TL.map(x => x.b)).size > 1 }) + blkStripHtml(TB), pgs0 = lootH; /* calculé avant la page : en donjon, le butin entre dans la frise */
  const rs = resEnd();
  const pgA = `<div class="row sp"><span class="res ${res.tone || (res.champ ? 'win' : res.R && res.reached === res.R - 1 ? 'mid' : 'loss')}" id="ovt">${res.title || (res.champ ? (team ? 'Victoire !' : gx(b, 'Champion !', 'Championne !')) : res.R && res.reached === res.R - 1 ? (team ? 'Finalistes' : gx(b, 'Finaliste', 'Finaliste')) : team ? 'Éliminés' : 'Tournoi terminé')}</span><span class="dim small">${head}</span></div>
    ${res.dun ? dunEndHtml(res.dun, res.champ, lootH, TL.length + (TB.length ? 0 : 0)) : `${tourFrise(res)}<p class="msg">${msg}</p>`}${res.dun ? '' : `${res.log.length ? `<details class="tlog"><summary>Détail des combats (${res.log.length})</summary><ul class="fsum">${res.log.map(l => `<li>${l}</li>`).join('')}</ul></details>` : ''}`}${tl ? `<details class="lvf"><summary><span>${res.dun ? 'Pourquoi ?' : `Pourquoi ${esc(tl.who)} a perdu`}</span></summary><div class="lvfb">${sumHtml(fightSummary(tl.evs, tl.A, tl.B))}</div></details>` : ''}${rs.ren}${rs.ach}`;
  const pgs = [pgA + (res.dun ? '' : lootH)];
  let pi = 0; const showPg = () => { const last = pi === pgs.length - 1, dots = pgs.length > 1 ? `<div class="pdots" aria-label="Écran ${pi + 1} sur ${pgs.length}">${pgs.map((_, q) => `<i${q === pi ? ' class="on"' : ''}></i>`).join('')}</div>` : '';
    openOv(`${pgs[pi]}${dots}${last ? `<div class="row tsticky"><button class="go" type="button" id="tnext">${tourQueue.length && !team ? `Suivant (${tourQueue.length} à suivre) ›` : 'Continuer'}</button>${tl ? '<button type="button" id="treplay">🔁 Revoir la défaite</button>' : ''}</div>` : '<div class="row tsticky pnav"><button class="go" type="button" id="pnext" data-autofocus>Suivant ›</button></div>'}`, { esc:() => ovc.querySelector(last ? '#tnext' : '#pnext').click() });
    lootBind(ovc); if (!last) { ovc.querySelector('#pnext').addEventListener('click', () => { pi++; showPg(); }); return; }
    if (tl) ovc.querySelector('#treplay').addEventListener('click', () => { lastFight = tl; backTours = false; replayFight(); });
    ovc.querySelector('#tnext').addEventListener('click', next); };
  showPg();
}
async function playTournament(){
  const b = me(); if (!b || busy || b.pending || tjDone(b) || !okL(b, 'jour')) return;
  const L = b.lvl, rule = dayRule();
  b.tjDay = today(); b.tjRes = null; st.tourDay = today(); stat('tours'); save();
  let xp = 0;
  const res = await runBracket({ b, field:tourField(b, 8, undefined, undefined, 0.92), rule, key:'tm' + today() + ':' + L + ':' + b.name, title:'Tournoi du jour', settle:res => {
    addRen(L*res.reached, 'tournoi du jour');
    histAdd(b, { t:'Tournoi du jour', i:'🏆', w:res.champ, r:res.champ ? null : res.RL[res.reached].toLowerCase() });
    if (res.champ) { b.tro = (b.tro || 0) + 1; stat('tourW'); unlock('tour'); xp = lvXp(b, 0.35); giveXp(b, xp); xp = giveXp.last; }
    lootBeat(b, res, 2);
    if (res.reached >= 2) unlock('fin');
    st.tourRes = { name:b.name, reached:res.reached, fem:!!b.look.fem }; b.tjRes = res.reached; questProgress({ tour:true, b }); save(); } });
  await wait(400);
  tourEnd(b, 'Tournoi du jour', res.champ ? `<strong>${esc(b.name)}</strong> remporte le tournoi du jour : un trophée de plus dans sa vitrine, et <b>+${xp} XP</b>.` : `<strong>${esc(b.name)}</strong> est ${gx(b, 'éliminé', 'éliminée')} en ${res.RL[res.reached].toLowerCase()}. Revanche demain, avec un nouveau tableau.`, res);
}
async function playCup(id){
  const E = EVW.find(x => x.id === id), b = me(), wk = weekKey();
  if (!E || !E.size || !b || busy || b.pending || !unl(E.u) || evToday() !== E || evDone(E, b) || !okL(b, id)) return;
  const L = b.lvl, T = id === 'cat' ? catOf(b).t : E.n; b.evW = Object.assign({}, b.evW, { [id]:wk }); if (id === 'semaine') b.wkT = wk; stat('weeklies'); save();
  const rule = E.rule ? TRULES.find(r => r.k === E.rule) : null;
  let xp = 0;
  const res = await runBracket({ b, field:id === 'cat' ? tourField(b, E.size, id + wk + catOf(b).k, catLv(b), 0.88) : tourField(b, E.size, id + wk, undefined, E.size >= 32 ? 0.8 : 0.88), rule, key:id + wk + ':' + L, title:T, settle:res => {
    addRen((E.size >= 32 ? 3 : 2)*L*res.reached, E.n.toLowerCase());
    histAdd(b, { t:T, i:E.i, w:res.champ, r:res.champ ? null : res.RL[res.reached].toLowerCase() });
    if (res.champ) { b.troW = (b.troW || 0) + 1; stat('tourW'); unlock(id === 'grand' ? 'grand' : 'hebdo'); xp = lvXp(b, E.size >= 32 ? 0.8 : 0.6); giveXp(b, xp); xp = giveXp.last; }
    lootBeat(b, res, (E.size >= 32 ? 4 : 3));
    st.cupBest = st.cupBest && st.cupBest.wk === wk ? st.cupBest : { wk };
    b.cupRes = { id, wk, reached:res.reached, R:res.R };
    const cb = st.cupBest[id]; if (!cb || res.reached > cb.reached) st.cupBest[id] = { name:b.name, reached:res.reached, R:res.R };
    if (id === 'semaine' && (!st.wkBest || st.wkBest.wk !== wk || res.reached > st.wkBest.reached)) st.wkBest = { wk, name:b.name, reached:res.reached };
    save(); } });
  await wait(400);
  tourEnd(b, T, res.champ ? `<strong>${esc(b.name)}</strong> remporte « ${T} » : médaille d’or, et <b>+${xp} XP</b>.` : `<strong>${esc(b.name)}</strong> s’arrête en ${res.RL[res.reached].toLowerCase()}. ${E.id === 'cat' ? `Un seul représentant par catégorie : la ${T.toLowerCase()} est jouée pour cette semaine.` : 'Chacun de tes cogneurs peut jouer sa propre coupe aujourd’hui.'}`, res);
}
const playWeekly = () => playCup('semaine');
// ---------- Tournoi d'écurie : 3 contre 3, chaque rencontre se joue en 3 duels (2 victoires suffisent) ----------
const TEAMN = ['Les Corbeaux','Les Forgerons','Les Sangliers','Les Tempêtes','Les Loups gris','Les Vipères','Les Taureaux','Les Lanternes'];
// choix d'équipe : % de victoires, 10 derniers combats, et les plus forts conseillés
const formHtml = b => { const r = b.rec || '';
  return r ? `<span class="frm" aria-label="10 derniers combats : ${r.split('').map(c => c === 'V' ? 'victoire' : 'défaite').join(', ')}">${r.split('').map(c => `<i class="${c === 'V' ? 'fv' : 'fd'}">${c}</i>`).join('')}</span>` : '<span class="frm none">historique dès le prochain combat</span>'; };
// forme de la semaine (0 à 100) : efficacité à son niveau, 10 derniers combats, endurance et coupes de la semaine
function formScore(b){
  const r = b.rec || '', rec = r.length ? r.split('').filter(c => c === 'V').length/r.length : 0.5, wk = weekKey(), W = [];
  if (b.enduRes && b.enduRes.wk === wk) W.push(b.enduRes.n/ENDN);
  if (b.cupRes && b.cupRes.wk === wk) W.push(b.cupRes.reached/b.cupRes.R);
  const week = W.length ? Math.max(...W) : rec;
  return Math.round(0.5*potential(b) + 30*rec + 20*week);
}
function teamAdvice(n, id, race){
  const ok = st.roster.map((b, i) => i).filter(i => !st.roster[i].pending && okL(st.roster[i], id) && (!race || raceOf(st.roster[i]) === race)), n0 = b => (b.w || 0) + (b.l || 0), pct = b => n0(b) ? b.w/n0(b) : 0;
  const sc = i => { const b = st.roster[i]; return [formScore(b), pct(b), b.lvl]; };
  const S = new Map(ok.map(i => [i, sc(i)]));
  return ok.sort((x, y) => { const a = S.get(x), c = S.get(y); return c[0] - a[0] || c[1] - a[1] || c[2] - a[2]; }).slice(0, n);
}
function pickGridHtml(sel, n, id){
  const adv = teamAdvice(n, id), n0 = b => (b.w || 0) + (b.l || 0);
  const same = adv.length === sel.length && adv.every(i => sel.includes(i));
  const order = st.roster.map((b, i) => i).sort((x, y) => (adv.includes(y) - adv.includes(x)) || (adv.indexOf(x) - adv.indexOf(y)) || st.roster[y].lvl - st.roster[x].lvl);
  const mix = (() => { const T = sel.map(i => st.roster[i]), rs = [...new Set(T.map(raceOf))]; if (id === 'equipe') return rs.length > 1 ? `<p class="small tmmix">🧬 Équipe mixte : ${rs.map(q => `${RACES[q].i} ${RACES[q].n}`).join(' · ')}<br><span class="dim">Relais : pas de bonus d’équipe, les combats sont individuels.</span></p>` : '';
    if (id !== 'melee') return '';
    const sy = meleeSyn(T), all = [...new Set(['humain'].concat(RIVR()))].map(q => `${RACES[q].i} ${RACES[q].n} : +${Math.round(SYNV*100)} % ${SYNB[q][1]}`);
    return `<div class="tmsyn"><b>✨ Bonus d’équipe</b>${sy.lines.length ? `<ul>${sy.lines.map(l => `<li>${l}</li>`).join('')}</ul>` : '<p class="small dim">Aucun bonus : mets des races différentes pour en gagner.</p>'}<details><summary>Tous les bonus de race</summary><ul>${all.map(l => `<li>${l}</li>`).join('')}<li>🧬 Diversité : 2 races +2 %, 3 races +4 %, 4 races ou plus +6 % à tout</li></ul><p class="small dim">Chaque race compte une fois. Les équipes adverses ont les mêmes bonus.</p></details></div>`; })();
  const T0 = sel.map(i => st.roster[i]), cat0 = T0.length === n || (id === 'melee' && T0.length === 5) ? teamCat(T0) : null, rc = teamCats(id).filter(c => c !== 'mixte' && (c !== 'humain' || teamCats(id).length > 1));
  const catHtml = `<div class="tmcat">${cat0 ? `<p class="small">📋 Inscription : <b>${catName(cat0)}</b> ${catDone(id, cat0) ? '<span class="loss">· déjà jouée cette semaine</span>' : '<span class="win">· disponible</span>'}</p>` : ''}${rc.length ? `<div class="tmrc"><span class="small dim">Équipe d’une seule race :</span>${rc.map(c => `<button type="button" class="tmrb" data-trace="${c}" ${catDone(id, c) ? 'disabled' : ''}>${RACES[c].i} ${esc(RACES[c].n)}${catDone(id, c) ? ' ✓' : ''}</button>`).join('')}</div>` : ''}</div>`;
  return `${catHtml}${mix}<div class="advb"><span class="small"><b>⭐ Équipe en forme</b> déjà placée (les ${n} meilleurs de la semaine). Touche un cogneur pour l’échanger.</span>
      <button type="button" id="tmadv" ${adv.length < n || same ? 'disabled' : ''}>${same ? '✓ Équipe en forme choisie' : `⭐ Reprendre les ${n} en forme`}</button></div>
    <div class="tmg">${order.map(i => { const x = st.roster[i], a = adv.includes(i), k = n0(x);
      return `<button type="button" class="tmb${a ? ' adv' : ''}" data-tm="${i}" aria-pressed="${sel.includes(i)}" ${x.pending || !okL(x, id) ? 'disabled' : ''}>
        <span class="tmh"><b>${sel.includes(i) ? `${sel.indexOf(i) + 1}. ` : ''}${raceOf(x) !== 'humain' ? `<span class="tmr" title="${esc(RACES[raceOf(x)].n)}">${RACES[raceOf(x)].i}</span> ` : ''}${esc(x.name)}</b>${a ? '<span class="advs" title="En forme">⭐</span>' : ''}<span class="fsc" title="Forme de la semaine sur 100">${okL(x, id) && !x.pending ? formScore(x) : ''}</span></span>
        <span class="small dim">niv. ${x.lvl}${!okL(x, id) ? ` · 🔒 cogneur niv. ${minL(id)} requis` : x.pending ? ' · récompense en attente' : ` · ${k ? `<b class="tpc">${Math.round(100*x.w/k)} %</b><span class="pcl"> de victoires</span><span class="pcs"> vict.</span>` : 'aucun combat'}`}</span>
        ${formHtml(x)}</button>`; }).join('')}</div>`;
}
// mêlée : le plus résistant (plus de vie) au centre, en 5ᵉ position ; relais : le meilleur en dernier (capitaine)
const fmOrder = (idx, mode) => idx.slice().sort((x, y) => { const a = st.roster[x], c = st.roster[y], ea = eff(a), ec = eff(c); if (mode === 'atk') return (ea.str + ea.mag) - (ec.str + ec.mag); return (reachOf(c, ec) - reachOf(a, ea)) || (ea.hp - ec.hp); }); // du fond vers le centre
const advOrder = (idx, id) => id === 'melee' ? fmOrder(idx) : idx.slice().reverse();
// ---------- Tournoi relais : 8 équipes, chaque rencontre en relais (le gagnant reste en piste avec sa vie) ----------
const relayN = () => unl('relais5') ? 5 : 3, RLREG = 0.1;
const ucOf = (e, i) => e.uc && e.uc[i] > 0 ? e.uc[i] : 0; // barre d’ultime à la fin du combat (conservée par le combattant qui reste en piste)
const rlKeep = (f, hp) => Math.max(1, Math.min(maxHp(f), Math.round(hp + RLREG*maxHp(f))));
function relaySim(TA, TB, key){ // matchs entre adversaires : dés figés, sans animation
  const m = Math.random, ha = TA.map(maxHp), hb = TB.map(maxHp), ua = TA.map(() => 0), ub = TB.map(() => 0); let ia = 0, ib = 0, k = 0;
  try { while (ia < TA.length && ib < TB.length) { Math.random = seeded(hash(key + ':' + (k++)));
      const e = simulate(Object.assign({}, TA[ia], { hpNow:ha[ia], ucNow:ua[ia] }), Object.assign({}, TB[ib], { hpNow:hb[ib], ucNow:ub[ib] })).at(-1);
      if (e.win === 0) { ha[ia] = rlKeep(TA[ia], e.hp[0]); ua[ia] = ucOf(e, 0); ib++; } else { hb[ib] = rlKeep(TB[ib], e.hp[1]); ub[ib] = ucOf(e, 1); ia++; } } }
  finally { Math.random = m; }
  return ia < TA.length;
}
const relayBox = V => { const L = V.relay; if (!L) return '';
  const side = (T, foe) => `<div class="rlside${foe ? ' foe' : ''}"><b>${esc(T.name)}</b><span class="rlp">${T.m.map((x, i) => `<i class="${i < T.i ? 'out' : i === T.i ? 'cur' : ''}" title="${esc(x.name)}">${i + 1}</i>`).join('')}</span></div>`;
  return `<div class="box rlbox"><div class="rlrow">${side(L.A, 0)}<span class="rlvs">contre</span>${side(L.B, 1)}</div>${L.msg ? `<p class="small rlmsg">${L.msg}</p>` : ''}</div>`; };
function openTeam(){
  if (busy || !unl('equipe') || evDone(EVW.find(x => x.id === 'equipe')) || evToday().id !== 'equipe') return;
  const n = relayN(), sel = advOrder(teamAdvice(n, 'equipe'), 'equipe');
  const draw = () => {
    openOv(`<div class="row hpg"><button type="button" id="tmx">✕ Annuler</button><h2 id="ovt" style="margin:0">🔗 Ton équipe de relais</h2></div>
      <p class="small dim" title="Le gagnant reste en piste avec sa vie (+10 %) contre le suivant.">Ordre de passage : le premier ouvre, le dernier est capitaine. Sans jeton ni défaite.</p>
      <div class="row tmgr"><button class="go" type="button" id="tmgo" ${sel.length === n && !catDone('equipe', teamCat(sel.map(i => st.roster[i]))) ? '' : 'disabled'}>Lancer le relais (${sel.length}/${n})</button></div>
      ${pickGridHtml(sel, n, 'equipe')}`, { esc:closeOv });
    ovc.querySelectorAll('[data-tm]').forEach(bt => bt.addEventListener('click', () => { const i = +bt.dataset.tm, y = ovEl.scrollTop; if (sel.includes(i)) sel.splice(sel.indexOf(i), 1); else { sel.push(i); if (sel.length > n) sel.shift(); } draw(); ovEl.scrollTop = y; }));
    ovc.querySelector('#tmx').addEventListener('click', closeOv);
    ovc.querySelector('#tmgo').addEventListener('click', () => { if (sel.length === n) playRelay(sel.map(i => st.roster[i])); });
    ovc.querySelector('#tmadv').addEventListener('click', () => { sel.splice(0, sel.length, ...advOrder(teamAdvice(n, 'equipe'), 'equipe')); draw(); });
    ovc.querySelectorAll('[data-trace]').forEach(bt => bt.addEventListener('click', () => { sel.splice(0, sel.length, ...advOrder(teamAdvice(n, 'equipe', bt.dataset.trace), 'equipe')); draw(); }));
  };
  draw();
}
// Relais : la rencontre est jouée (et ses effets enregistrés) d'abord, puis rejouée à l'écran
function relayPre(team, foes, foeName){
  const n = team.length, ha = team.map(maxHp), hb = foes.map(maxHp), ua = team.map(() => 0), ub = foes.map(() => 0), kills = team.map(() => 0), steps = []; let ia = 0, ib = 0;
  while (ia < n && ib < n) {
    const a = team[ia], f = foes[ib], A = Object.assign({}, a, { own:true, hpNow:ha[ia], ucNow:ua[ia] }), B = Object.assign({}, f, { hpNow:hb[ib], ucNow:ub[ib] });
    const S = { ia, ib, A, B, msg:`<b>${esc(a.name)}</b> (${ha[ia]}/${maxHp(a)} PV) contre <b>${esc(f.name)}</b> (${hb[ib]}/${maxHp(f)} PV)`, hint:`Relais contre ${foeName} : ${a.name} contre ${f.name}`, left:`Restants : toi ${n - ia} · eux ${n - ib}`, bn:null };
    S.evs = simulate(A, B); useXp(a, S.evs); const e = S.evs.at(-1); // armes et sorts de chaque relayeur gagnent de l'XP selon leurs coups
    if (e.win === 0) { kills[ia]++; ha[ia] = rlKeep(a, e.hp[0]); ua[ia] = ucOf(e, 0); ib++; giveXp(a, lvXp(a, 0.08)); addRen(a.lvl*0.5, 'tournoi relais');
      if (ib < n) S.bn = [kills[ia] >= 2 ? `${a.name} enchaîne : ${kills[ia]}ᵉ victoire !` : `${a.name} reste en piste !`, '#5fd068']; }
    else { hb[ib] = rlKeep(f, e.hp[1]); ub[ib] = ucOf(e, 1); ia++; if (ia < n) S.bn = [`Au tour de ${team[ia].name} !`, '#f2b33d']; }
    steps.push(S);
  }
  team.forEach((x, j) => { x.rlBest = Math.max(x.rlBest || 0, kills[j]); if (kills[j] >= n) unlock('solo'); });
  return { win:ib >= n, kills, steps, ia, ib };
}
async function relayAnim(team, foes, foeName, P, step){
  const n = team.length, L = tourView.relay = { A:{ name:'Ton écurie', m:team, i:0 }, B:{ name:foeName, m:foes, i:0 }, msg:'' };
  for (const S of P.steps) {
    L.A.i = S.ia; L.B.i = S.ib; L.msg = S.msg; renderSide(); hint.textContent = S.hint; if (step) step(S.left);
    await fight(S.A, S.B, S.evs, true); if (S.bn) banner(S.bn[0], S.bn[1]); await wait(900);
  }
  L.A.i = P.ia; L.B.i = P.ib; L.msg = P.ib >= n ? '<b class="win">Rencontre gagnée</b>' : '<b class="loss">Rencontre perdue</b>'; renderSide();
}
async function playRelay(team){
  const wk = weekKey(), n = relayN();
  if (busy || catDone('equipe', teamCat(team)) || evToday().id !== 'equipe' || team.length !== n || team.some(x => x.pending || !okL(x, 'equipe'))) return;
  catMark('equipe', teamCat(team)); stat('teams'); save();
  const lv = team.map(x => x.lvl), orig = Math.random, me1 = { name:'Ton écurie', lvl:Math.round(lv.reduce((p, q) => p + q, 0)/n), members:team, isTeam:true }, field = [me1];
  try { Math.random = seeded(hash('relais' + wk + ':' + lv.join('-')));
    const names = TEAMN.slice().sort(() => rnd() - 0.5);
    for (let t = 0; t < 7; t++) { const m = lv.map(l => makeRival(Math.max(1, l + (t % 3 === 2 ? 1 : 0)), rivalRace())); field.push({ name:names[t], lvl:Math.round(m.reduce((p, x) => p + x.lvl, 0)/n), members:m, isTeam:true }); }
  } finally { Math.random = orig; }
  { const avg = me1.lvl; if (avg >= TFM.L) { const m = teamMult(team, field[1].members, TFM.pr); field.splice(1, 7, ...scaleTeam(field.slice(1), m)); } }
  let best = [null, 0];
  const res = await runBracket({ b:me1, field, rule:null, key:'rl' + wk, title:'Tournoi relais', team:true,
    duel:(x, y, k) => relaySim(x.members, y.members, 'rl' + wk + k) ? x : y,
    pre:(foe, rr, lab) => { const RN = ['Quarts','Demies','Finale'], P = relayPre(team, foe.members, foe.name); P.kills.forEach((k, j) => { if (k > best[1]) best = [team[j], k]; });
      return { win:P.win, anim:async () => { await relayAnim(team, foe.members, foe.name, P, t => setStep('Tournoi relais', RN.map((nm, k) => ({ n:nm, s:k < rr ? 'win' : k === rr ? 'cur' : 'next' })), `${lab} · ${t}`)); await wait(600); tourView.relay = null; idle(); } }; },
    settle:res => {
      if (res.champ) { for (const x of team) { x.troE = (x.troE || 0) + 1; giveXp(x, lvXp(x, 0.4)); } stat('tourW'); unlock('equipe'); }
      lootBeat(team, res, 3);
      for (const x of team) histAdd(x, { t:'Tournoi relais', i:'🔗', tm:1, w:res.champ, r:res.champ ? null : res.RL[res.reached].toLowerCase() });
      st.eqRes = res.champ ? `victoire avec ${team.map(x => x.name).join(', ')} 🔗` : `éliminés en ${res.RL[res.reached].toLowerCase()}`; save(); } });
  const bs = best[0] ? ` Meilleure série : <strong>${esc(best[0].name)}</strong>, ${best[1]} adversaire${best[1] > 1 ? 's' : ''} éliminé${best[1] > 1 ? 's' : ''} d’affilée.` : '';
  await wait(400);
  tourEnd(team[0], 'Tournoi relais', (res.champ ? `Ton écurie remporte le tournoi relais : <b>un bonus d’XP</b> (40 % d’un niveau) pour ${team.map(x => `<strong>${esc(x.name)}</strong>`).join(', ')}, en plus d’un peu d’XP par adversaire éliminé.` : `Ton équipe s’arrête en ${res.RL[res.reached].toLowerCase()}. Chaque adversaire éliminé a rapporté un peu d’XP.`) + bs, res, false, true);
}
// ---------- Grande mêlée : 8 équipes de 5, tableau quarts / demies / finale, chaque rencontre en 5 contre 5 ----------
// aperçu de la formation : les deux derniers de l'ordre forment la première ligne, les trois autres l'arrière
function fmHtml(sel){
  if (sel.length < 2) return '';
  const T = sel.map(i => st.roster[i]), fr = T.slice(-2).reverse(), bk = T.slice(0, -2), tag = b => `<span class="small" style="white-space:nowrap">${reachOf(b) ? '🏹' : '🗡️'} ${esc(b.name)}</span>`;
  return `<div class="box" style="margin:8px 0"><b>🧭 Formation</b><p class="small" style="margin:4px 0 2px"><b>Première ligne (au centre)</b> : ${fr.map(tag).join(' · ')}</p><p class="small" style="margin:2px 0">Arrière : ${bk.length ? bk.map(tag).join(' · ') : '—'}</p><p class="small dim" style="margin:2px 0 6px">🏹 atteint toute l’équipe adverse · 🗡️ mêlée : vise surtout la première ligne ennemie</p><div class="row" style="gap:6px;flex-wrap:wrap"><button type="button" data-fm="adv">🛡️ Conseillée</button><button type="button" data-fm="atk">⚔️ Offensive</button><button type="button" data-fm="rev">↔️ Inverser</button></div></div>`;
}
function openMelee(){
  if (busy || !unl('melee') || evToday().id !== 'melee' || evDone(EVW.find(x => x.id === 'melee'))) return;
  const sel = advOrder(teamAdvice(5, 'melee'), 'melee');
  const draw = () => {
    openOv(`<div class="row hpg"><button type="button" id="tmx">✕ Annuler</button><h2 id="ovt" style="margin:0">⚔️ Ton équipe de mêlée</h2></div>
      <p class="small dim" title="Les animaux restent à la loge.">🛡️ Les 2 derniers sont en 1ʳᵉ ligne et prennent ~75 % des coups : mets-y les plus solides. Sans jeton ni défaite.</p>
      ${fmHtml(sel)}
      <div class="row tmgr"><button class="go" type="button" id="tmgo" ${sel.length === 5 && !catDone('melee', teamCat(sel.map(i => st.roster[i]))) ? '' : 'disabled'}>Lancer la mêlée (${sel.length}/5)</button></div>
      ${pickGridHtml(sel, 5, 'melee')}`, { esc:closeOv });
    ovc.querySelectorAll('[data-tm]').forEach(bt => bt.addEventListener('click', () => { const i = +bt.dataset.tm, y = ovEl.scrollTop; if (sel.includes(i)) sel.splice(sel.indexOf(i), 1); else { sel.push(i); if (sel.length > 5) sel.shift(); } draw(); ovEl.scrollTop = y; }));
    ovc.querySelectorAll('[data-fm]').forEach(bt => bt.addEventListener('click', () => { const y = ovEl.scrollTop, m = bt.dataset.fm, o = m === 'rev' ? sel.slice().reverse() : fmOrder(sel, m); sel.splice(0, sel.length, ...o); draw(); ovEl.scrollTop = y; }));
    ovc.querySelector('#tmx').addEventListener('click', closeOv);
    ovc.querySelector('#tmgo').addEventListener('click', () => { if (sel.length === 5) playMeleeCup(sel.map(i => st.roster[i])); });
    ovc.querySelector('#tmadv').addEventListener('click', () => { sel.splice(0, sel.length, ...advOrder(teamAdvice(5, 'melee'), 'melee')); draw(); });
    ovc.querySelectorAll('[data-trace]').forEach(bt => bt.addEventListener('click', () => { sel.splice(0, sel.length, ...advOrder(teamAdvice(5, 'melee', bt.dataset.trace), 'melee')); draw(); }));
  };
  draw();
}
async function playMeleeCup(team){
  const wk = weekKey(); if (busy || !unl('melee') || evToday().id !== 'melee' || catDone('melee', teamCat(team)) || team.length !== 5 || team.some(x => x.pending || !okL(x, 'melee'))) return;
  catMark('melee', teamCat(team)); stat('melees'); save();
  const lv = team.map(x => x.lvl), avg = Math.round(lv.reduce((p, q) => p + q, 0)/5), orig = Math.random;
  const me1 = { name:'Ton écurie', lvl:avg, members:team, isTeam:true }, field = [me1];
  try { Math.random = seeded(hash('melee' + wk + ':' + lv.join('-')));
    const names = TEAMN.slice().sort(() => rnd() - 0.5);
    for (let t = 0; t < 7; t++) { const m = lv.map(l => makeRival(Math.max(1, l + (t % 3 === 2 ? 1 : 0)), rivalRace())).sort((p, q) => eff(p).hp - eff(q).hp); field.push({ name:names[t], lvl:Math.round(m.reduce((p, x) => p + x.lvl, 0)/5), members:m, isTeam:true }); }
  } finally { Math.random = orig; }
  if (avg >= TFM.L) { const m = teamMult(team, field[1].members, TFM.pm); field.splice(1, 7, ...scaleTeam(field.slice(1), m)); }
  let ren = 0;
  const res = await runBracket({ b:me1, field, rule:null, key:'ml' + wk, title:'Grande mêlée', team:true,
    duel:(x, y, k) => { const m = Math.random; Math.random = seeded(hash('ml' + wk + k)); try { return simulateMelee(x.members, y.members).at(-1).win === 0 ? x : y; } finally { Math.random = m; } },
    pre:(foe, r, lab) => {
      const snap = team.map(x => Object.assign({}, x)), evs = simulateMelee(team, foe.members), win = evs.at(-1).win === 0; useXpTeam(team, evs);
      if (win) { const up = team.filter((x, i) => evs.at(-1).hpa[i] > 0); for (const x of up) giveXp(x, lvXp(x, 0.08)); ren += addRen(Math.round(team.reduce((p, x) => p + x.lvl, 0)*0.6), 'grande mêlée'); }
      return { win, anim:async () => { hint.textContent = `Grande mêlée · ${lab} : ton écurie contre ${foe.name} (leur première ligne : ${foe.members.slice(-2).reverse().map(x => x.name).join(', ')})`; await meleeFight(snap, foe.members, evs, ['Ton écurie', foe.name]); crowd = null; idle(); } }; },
    settle:res => {
      if (res.champ) { for (const x of team) { x.troM = (x.troM || 0) + 1; giveXp(x, lvXp(x, 0.4)); } stat('tourW'); unlock('melee'); }
      lootBeat(team, res, 3);
      for (const x of team) histAdd(x, { t:'Grande mêlée', i:'⚔️', tm:1, w:res.champ, r:res.champ ? null : res.RL[res.reached].toLowerCase() });
      st.meleeRes = res.champ ? `victoire avec ${team.map(x => x.name).join(', ')} ⚔️` : `éliminés en ${res.RL[res.reached].toLowerCase()}`; save(); } });
  await wait(400);
  tourEnd(team[0], 'Grande mêlée', res.champ ? `Ton écurie remporte la grande mêlée : <b>un bonus d’XP</b> (40 % d’un niveau) pour ${team.map(x => `<strong>${esc(x.name)}</strong>`).join(', ')}, en plus d’un peu d’XP par manche gagnée pour ceux restés debout.` : `Ton équipe s’arrête en ${res.RL[res.reached].toLowerCase()}. Les cogneurs restés debout lors des manches gagnées ont pris un peu d’XP. Prochaine mêlée lundi prochain.`, res, false, true);
}
// ---------- Épreuve d'endurance : jusqu'à 10 adversaires de plus en plus forts, la vie est conservée (+15 %) ----------
const ENDN = 10, ENDREG = 0.3;
// niveaux des adversaires : de « niv. − écart » à « niv. + 1 », écart = 6 ou 35 % du niveau
const enduLv = (L, k) => { const g = Math.max(6, Math.round(0.35*L)); return Math.max(1, Math.round(L - g + k*(g + 1)/(ENDN - 1))); };
const enduTxt = x => x.enduRes && x.enduRes.wk === weekKey() ? `${x.enduRes.n}/${ENDN}${x.enduRes.n >= ENDN ? ' 🔥' : ''}` : 'fait';
async function playEndurance(){
  const E = EVW.find(x => x.id === 'endur'), b = me(), wk = weekKey();
  if (!b || busy || b.pending || !unl('endur') || evToday() !== E || evDone(E, b) || !okL(b, 'endur')) return;
  b.evW = Object.assign({}, b.evW, { endur:wk }); stat('endur'); save();
  const orig = Math.random; let foes = [];
  try { Math.random = seeded(hash('endu' + wk + ':' + b.lvl + ':' + b.name)); foes = Array.from({ length:ENDN }, (_, k) => makeRival(enduLv(b.lvl, k), rivalRace())); } finally { Math.random = orig; }
  if (b.lvl >= TFM.L) { const mid = foes[Math.floor(ENDN/2)], m = clamp(calibrate(b, mid, 0.85).hp/mid.hp, TFM.lo, TFM.hi); foes = foes.map(f => scaleRival(f, m)); } /* v1.528 : calibré sur le cogneur seul (avant : mélange avec les références, borné à ×1,9 : 5,3 à 9,3 adversaires battus selon le niveau ; maintenant 4 à 7) */
  closeOv(); special = null; tab = 'combat'; tourOn = true; busy = true;
  const mx = maxHp(b), best0 = b.enduBest || 0, log = []; let hp = mx, uc = 0, k = 0, stop = false;
  tourView = { endu:{ k:0, hp, mx, best:best0, foes } }; refresh();
  for (; k < ENDN; k++) {
    const f = foes[k]; Object.assign(tourView.endu, { k, hp }); renderSide();
    setStep('Épreuve d’endurance', [{ n:`Adversaire ${k + 1}/${ENDN}`, s:'cur' }], `${hp}/${mx} PV · record ${best0}`);
    skipBtn.disabled = false; speed = baseSpeed; hint.textContent = `Endurance : ${b.name} (${hp} PV) contre ${f.name}, niveau ${f.lvl}`; banner(`Adversaire ${k + 1}`, '#ff9a3c');
    const A = Object.assign({}, b, { own:true, hpNow:hp, ucNow:uc }), evs = await fight(A, f), e = evs.at(-1), win = e.win === 0; useXp(b, evs); fhAdd(b, { k:'t', t:'Épreuve d’endurance', l:b.lvl, o:f.lvl, n:f.name, w:win ? 1 : 0 }); if (!win) tourLoss = { A:JSON.parse(JSON.stringify(A)), B:JSON.parse(JSON.stringify(f)), evs, who:b.name };
    log.push(`Adversaire ${k + 1} : ${esc(f.name)} (niv. ${f.lvl}) : ${win ? '<b class="win">battu</b>' : '<b class="loss">perdu</b>'}`);
    if (!win) break;
    uc = ucOf(e, 0); hp = Math.max(1, Math.min(mx, Math.round(e.hp[0] + ENDREG*mx))); addRen(b.lvl*0.5, 'épreuve d’endurance');
    if (k + 1 === best0 + 1 && best0) banner('Nouveau record !', '#5fd068');
    await wait(700);
    if (k + 1 < ENDN) {
      const f2 = foes[k + 1], t2 = await powerAsync(f2), xs = lvXp(b, 0.07*(k + 1));
      const go = await new Promise(res => {
        openOv(`<h2 id="ovt">🔥 ${k + 1} adversaire${k ? 's' : ''} battu${k ? 's' : ''}</h2>
          <p class="msg"><strong>${esc(b.name)}</strong> a <b>${hp}/${mx} PV</b>. Prochain : ${esc(f2.name)}, niveau ${f2.lvl} <span class="dim">(⚡ ${t2})</span>.</p>
          <p class="small">S’arrêter maintenant : tu gardes <b>+${xs} XP</b>. Sinon le combat suivant démarre tout seul dans 3 s : plus d’XP à chaque victoire, mais une défaite n’en laisse que la moitié.</p>
          <div class="row"><button type="button" class="go" id="encont" data-autofocus>▶ Continuer</button><button type="button" id="enstop">✋ S’arrêter et encaisser</button></div>`, { esc:() => { closeOv(); res(false); } });
        /* 18/12 : les combats s'enchaînent tout seuls : compte à rebours de 3 s, « S'arrêter » reste possible */
        let n3 = 3, tm = 0; const eb = ovc.querySelector('#encont'), fin = v => { clearInterval(tm); closeOv(); res(v); };
        eb.textContent = `▶ Continuer (${n3})`; tm = setInterval(() => { if (!document.body.contains(eb)) { clearInterval(tm); return; } if (--n3 <= 0) fin(true); else eb.textContent = `▶ Continuer (${n3})`; }, 1000);
        eb.addEventListener('click', () => fin(true));
        ovc.querySelector('#enstop').addEventListener('click', () => fin(false));
      });
      if (!go) { k++; stop = true; log.push(`${esc(b.name)} s’arrête et encaisse.`); break; }
    }
  }
  const n = k, lost = !stop && n < ENDN; tourOn = false; busy = false; tourView = null; document.body.classList.remove('fighting'); skipBtn.disabled = true; speed = baseSpeed; setStep(null);
  let xp = n ? Math.max(1, Math.round(lvXp(b, 0.07*n + (n >= ENDN ? 0.3 : 0))*(lost ? 0.5 : 1))) : 0; if (xp) { giveXp(b, xp); xp = giveXp.last; }
  b.enduBest = Math.max(best0, n); b.enduRes = { wk, n }; if (n >= ENDN) { unlock('endu'); stat('tourW'); }
  histAdd(b, { t:'Épreuve d’endurance', i:'🔥', w:n >= ENDN, n });
  await wait(400);
  tourEnd(b, 'Épreuve d’endurance', `<strong>${esc(b.name)}</strong> ${n >= ENDN ? `a battu les ${ENDN} adversaires : épreuve réussie !` : stop ? `s’arrête après ${n} victoire${n > 1 ? 's' : ''} et encaisse tout son gain.` : `tient ${n} combat${n > 1 ? 's' : ''} avant de tomber${n ? ' : la moitié de l’XP est perdue' : ''}.`}${n > best0 ? ` <b>${best0 ? `Nouveau record</b> (ancien : ${best0}).` : 'Premier record</b>.'}` : ` Record : ${best0}.`}${xp ? ` <b>+${xp} XP</b>.` : ''}`, { champ:n >= ENDN, log, title:n >= ENDN ? 'Épreuve réussie !' : n > best0 ? 'Nouveau record !' : 'Épreuve terminée', tone:n >= ENDN || n > best0 ? 'win' : 'mid' });
}
const enduBox = V => { const E = V.endu; return `<div class="box rlbox"><h3>${E.ttl || '🔥 Épreuve d’endurance'}</h3><div class="enl">${E.foes.map((f, j) => `<i class="${j < E.k ? 'out' : j === E.k ? 'cur' : ''}" title="${esc(f.name)}, niveau ${f.lvl}">${j + 1}</i>`).join('')}</div>
  <p class="small rlmsg">Vie : <b>${E.hp}/${E.mx}</b>${E.ttl ? '' : ` · record : ${E.best}`}</p></div>`; };

