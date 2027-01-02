// ================== EN LIGNE : classement partagé et duels (Supabase) ==================
// La clé « publishable » est publique par conception ; les règles de la base limitent ce qu'elle permet.
const SB = { url:'https://bgkhrhwjjimfikaythts.supabase.co', key:'sb_publishable_-GPLPVhYwXXgvPpu1yB4sw_41y7CUre' };
let sbS = null; try { sbS = JSON.parse(localStorage.getItem('cogneurs-sb') || 'null'); } catch (_) {}
async function sbFetch(path, o = {}, token){
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 10000);
  try {
    const r = await fetch(SB.url + path, { ...o, signal:ac.signal, headers:{ apikey:SB.key, 'Content-Type':'application/json', ...(token ? { Authorization:'Bearer ' + token } : {}), ...(o.headers || {}) } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const t = await r.text(); return t ? JSON.parse(t) : null;
  } finally { clearTimeout(tm); }
}
async function sbSession(){
  const now = Date.now()/1000, keep = d => { sbS = { at:d.access_token, rt:d.refresh_token, exp:d.expires_at || now + 3000, uid:d.user.id }; try { localStorage.setItem('cogneurs-sb', JSON.stringify(sbS)); } catch (_) {} return sbS; };
  if (sbS && sbS.exp > now + 60) return sbS;
  if (sbS && sbS.rt) { try { return keep(await sbFetch('/auth/v1/token?grant_type=refresh_token', { method:'POST', body:JSON.stringify({ refresh_token:sbS.rt }) })); } catch (_) {} }
  return keep(await sbFetch('/auth/v1/signup', { method:'POST', body:'{}' })); // compte anonyme : aucun e-mail demandé
}
const snapOf = b => ({ name:b.name, lvl:b.lvl, hp:b.hp, str:b.str, agi:b.agi, spd:b.spd, mag:b.mag, sk:b.sk.slice(), lv:Object.assign({}, b.lv || {}), imb:JSON.parse(JSON.stringify(b.imb || {})), pimb:JSON.parse(JSON.stringify(b.pimb || {})), timb:JSON.parse(JSON.stringify(b.timb || {})), pevo:JSON.parse(JSON.stringify(b.pevo || {})), qevo:JSON.parse(JSON.stringify(b.qevo || {})), rk:cleanRk(b.rk), look:JSON.parse(JSON.stringify(b.look)), w:b.w, l:b.l, ...JSON.parse(JSON.stringify(Object.fromEntries(SNAPX.map(k => [k, b[k]]).filter(([, v]) => v != null)))) });
// 16/12 : le cogneur COMPLET part chez l'ami (équipement, raretés d'exemplaire, blocs de développement, évolutions d'armes) ; mesuré : sans ces champs, 24 combats sur 24 différaient (victoires 18 → 7 sur 24)
const SNAPX = ['wq', 'wl', 'wp', 'pq', 'sq', 'ssrc', 'wsp', 'wsl', 'wsx', 'wx', 'evu', 'we', 'pfu', 'gear', 'dboost', 'sa', 'pq', 'stp'];
const SNOK = k => typeof k === 'string' && /^[A-Za-z0-9_]{1,40}$/.test(k) && k !== '__proto__' && k !== 'constructor' && k !== 'prototype';
const snNum = (o, lo, hi) => { const r = {}; if (o && typeof o === 'object' && !Array.isArray(o)) for (const [k, v] of Object.entries(o)) { const x = +v; if (SNOK(k) && isFinite(x)) r[k] = Math.max(lo, Math.min(hi, x)); } return r; };
const snObj = (o, f) => { const r = {}; if (o && typeof o === 'object' && !Array.isArray(o)) for (const [k, v] of Object.entries(o)) if (SNOK(k) && v && typeof v === 'object') { const y = f(v); if (y) r[k] = y; } return r; };
const snGearIt = it => { if (!it || typeof it !== 'object' || !GTYPES[it.s]) return null; const r = { s:it.s };
  for (const [k, v] of Object.entries(it)) { if (k === 's' || !/^[a-z]{1,6}$/.test(k)) continue; if (typeof v === 'number' && isFinite(v)) r[k] = Math.max(-1e4, Math.min(1e4, v)); else if (typeof v === 'string' && /^[A-Za-z0-9_-]{1,24}$/.test(v)) r[k] = v; else if (typeof v === 'boolean') r[k] = v; }
  if (r.set && !GSETS[r.set]) delete r.set; r.q = Math.max(0, Math.min(9, Math.round(r.q || 0))); r.l = Math.max(1, Math.min(200, Math.round(r.l || 1)));
  if (it.g && typeof it.g === 'object') { r.g = {}; for (const st of ['hp', 'str', 'agi', 'spd', 'mag']) { const x = +it.g[st]; if (isFinite(x) && x) r.g[st] = Math.max(0, Math.min(2000, x)); } } return r; };
function cleanFull(c){ // champs complémentaires du cogneur complet, venus d'un autre joueur : nombres bornés, clés simples, pièces d'équipement connues
  const r = { wq:snNum(c.wq, 0, 5), wl:snNum(c.wl, 0, 200), wp:snNum(c.wp, 0, 9), pq:snNum(c.pq, 0, 5), sq:snNum(c.sq, 0, 5), dboost:snNum(c.dboost, 0, 4), ssrc:snNum(c.ssrc, 0, 5), wsp:snNum(c.wsp, 0, 9), wsl:snNum(c.wsl, 0, 200), wsx:snNum(c.wsx, 0, 1e6), wx:snNum(c.wx, 0, 1e6),
    evu:snObj(c.evu, v => ({ q:Math.max(0, Math.min(5, Math.round(+v.q || 0))), l:Math.max(1, Math.min(200, Math.round(+v.l || 1))) })), we:snObj(c.we, v => ({ q:Math.max(0, Math.min(5, Math.round(+v.q || 0))) })),
    pfu:Object.fromEntries(Object.entries(c.pfu && typeof c.pfu === 'object' ? c.pfu : {}).filter(([k, v]) => SNOK(k) && Array.isArray(v)).map(([k, v]) => [k, v.filter(SNOK).slice(0, 6)])), gear:{}, stp:(c.stp && typeof c.stp === 'object') ? Object.fromEntries(['hp', 'str', 'agi', 'spd', 'mag'].map(k => [k, Math.max(0, Math.min(500, Math.round(+c.stp[k] || 0)))])) : undefined, sa:Array.isArray(c.sa) ? c.sa.filter(SNOK).slice(0, 15) : undefined, pq:Array.isArray(c.pq) ? c.pq.filter(SNOK).slice(0, 12) : undefined };
  if (c.gear && typeof c.gear === 'object') for (const k of Object.keys(GSLOT)) { const it = snGearIt(c.gear[k]); if (it) r.gear[k] = it; }
  for (const k of SNAPX) if (c[k] == null) delete r[k]; return r;
}
// Une ligne de la base vient d'un autre joueur : on ne garde que des valeurs plausibles du bon type.
function cleanFoe(c){
  const n = (v, lo, hi, d = lo) => { v = Math.round(+v); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; }, col = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v : d;
  const L = c.look || {}, D = {}; for (const [k, v] of Object.entries(L.d || {})) if (typeof v === 'boolean') D[k] = v; else if (typeof v === 'number') D[k] = n(v, 0, 9);
  const lv = {}; for (const [k, v] of Object.entries(c.lv || {})) if (SK[k]) lv[k] = n(v, 1, 6);
  const cim = o => { const r = {}; for (const [k, v] of Object.entries(o && typeof o === 'object' ? o : {})) if (SK[k] && v && ELEM[v.e]) r[k] = { e:v.e, l:n(v.l, 1, 3), sl:n(v.sl, 1, 3) }; return r; };
  return { name:String(c.name || '?').replace(/[<>&"'`\\]/g, '').slice(0, 24), lvl:n(c.lvl, 1, 200), hp:n(c.hp, 1, 2000), str:n(c.str, 1, 400), agi:n(c.agi, 1, 400), spd:n(c.spd, 1, 400), mag:n(c.mag == null ? c.str : c.mag, 0, 400, 0), sk:(Array.isArray(c.sk) ? c.sk : []).filter(k => SK[k]).slice(0, 40), lv, imb:cim(c.imb), pimb:cim(c.pimb), timb:cleanTimb(c.timb), pevo:cleanPevo(c.pevo), qevo:cleanQevo(c.qevo), rk:cleanRk(c.rk),
    w:n(c.w, 0, 99999, 0), l:n(c.l, 0, 99999, 0), streak:0, rivals:[], ...cleanFull(c),
    look:Object.assign(RACES[L.race] && RACES[L.race].ready && L.race !== 'humain' ? { race:L.race, rv:n(L.rv, 0, 2, 0) } : {}, { skin:col(L.skin, '#c68650'), hair:col(L.hair, '#442211'), cloth:col(L.cloth, '#2e6fb3'), pants:col(L.pants, '#5b2b2b'), fem:!!L.fem, beard:!!L.beard, style:n(L.style, 0, 9), big:Math.max(0.8, Math.min(1.4, +L.big || 1)), d:D }) };
}
const foesOf = c => { const l = [c].concat(Array.isArray(c.team) ? c.team.slice(0, 9) : []), r = []; for (const x of l) { try { const f = cleanFoe(x || {}); if (f.sk.length) r.push(f); } catch (_) {} } return r; };
const PSEUDO_OK = /^[\p{L}\p{N} _.'-]{2,20}$/u;
const champOf = () => st.roster.reduce((a, x) => x.lvl > a.lvl ? x : a, st.roster[0]); // le champion publié est le cogneur le plus haut niveau, pas celui qui est affiché
// Pseudo demandé une seule fois, à la fin de l'accueil (avant la création du 1er cogneur) ; passable, et rejouable depuis 🌐
function openPseudoAsk(){
  if (st.online && st.online.pseudo) return; st.pseudoAsked = 1; save();
  const done = v => { if (v) { st.online = { pseudo:v }; save(); if (st.roster.length) onlinePublish().catch(() => {}); try { liveStart(); } catch (_) {} } closeOv(); refresh(); };
  openOv(`<div class="pseudoask"><div class="pa-ic" aria-hidden="true">🌐</div><h2 id="ovt" style="margin:0">Ton pseudo</h2><p class="pa-p">Les autres joueurs le verront au <b>classement en ligne</b> et pourront te défier.</p><form id="paf"><label class="sr" for="pai" style="position:absolute;left:-9999px">Pseudo</label><input id="pai" maxlength="20" minlength="2" autocomplete="off" placeholder="Ton pseudo" data-autofocus><button type="submit" class="go pa-go">C’est parti</button></form><p class="small dim" id="pae" role="alert"></p><button type="button" class="pa-skip" id="pas">Plus tard</button><p class="small dim pa-note">Publiés : ton pseudo et ton écurie (noms, niveaux, statistiques, apparence). Aucun e-mail n’est demandé. Tu pourras le choisir plus tard depuis 🌐.</p></div>`, { esc:() => done(null) });
  const f = ovc.querySelector('#paf'), inp = ovc.querySelector('#pai'); inp.focus();
  f.addEventListener('submit', ev => { ev.preventDefault(); const v = inp.value.trim().replace(/\s+/g, ' '); if (!PSEUDO_OK.test(v)) { ovc.querySelector('#pae').textContent = '2 à 20 caractères : lettres, chiffres, espace, . _ \' -'; return; } done(v); });
  ovc.querySelector('#pas').addEventListener('click', () => done(null));
}
async function onlinePublish(){
  const b = champOf(); if (!b || !st.online || !st.online.pseudo) return false;
  const S = await sbSession();
  await sbFetch('/rest/v1/ecuries', { method:'POST', headers:{ Prefer:'resolution=merge-duplicates,return=minimal' }, body:JSON.stringify({ user_id:S.uid, pseudo:st.online.pseudo, niveau:tLv(), renommee:Math.round(st.ren || 0), victoires:b.w, defaites:b.l, champion:Object.assign(snapOf(b), { pw:b.pwS && b.pwS.v > 0 ? b.pwS.v : undefined, team:st.roster.filter(x => x !== b).slice(0, 9).map(snapOf) }), updated_at:new Date().toISOString() }) }, S.at);
  return true;
}
let OFL = { per:'all', lv:'all', so:'ren' };
const OLV = { all:[0, 999, 'Tous'], a:[1, 9, '1-9'], b:[10, 19, '10-19'], c:[20, 29, '20-29'], d:[30, 39, '30-39'], e:[40, 999, '40+'] };
function olFilters(){
  const grp = (k, t, L) => `<div class="ofg" role="group" aria-label="${t}"><span class="ofl">${t}</span>${L.map(([v, n]) => `<button type="button" data-of="${k}:${v}" class="${OFL[k] === v ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  return `<div class="oflt">${grp('per', 'Période', [['all', 'Tout'], ['w', '7 jours']])}${grp('lv', 'Champion', Object.entries(OLV).map(([v, x]) => [v, x[2]]))}${grp('so', 'Tri', [['ren', 'Renommée'], ['lvl', 'Niveau'], ['win', 'Victoires']])}</div>`;
}
function olList(rows, li){
  const wk = Date.now() - 7 * 864e5, [lo, hi] = OLV[OFL.lv] || OLV.all, lv = r => +((r.champion || {}).lvl) || 0;
  const L = rows.filter(r => (OFL.per !== 'w' || Date.parse(r.updated_at) >= wk) && lv(r) >= lo && lv(r) <= hi);
  L.sort(OFL.so === 'lvl' ? (a, b) => lv(b) - lv(a) || b.renommee - a.renommee : OFL.so === 'win' ? (a, b) => b.victoires - a.victoires || b.renommee - a.renommee : (a, b) => b.renommee - a.renommee || b.niveau - a.niveau);
  const T = L.slice(0, 30);
  return T.length ? `<ol class="oll">${T.map(li).join('')}</ol>` : '<p class="dim">Personne ne correspond à ces filtres.</p>';
}
// ---------- Amis : on les ajoute par pseudo, on les attaque avec les 5 meilleurs de chaque écurie, l'historique est gardé ----------
const frKey = p => String(p).trim().toLowerCase(), top5 = L => L.slice().sort((a, b) => b.lvl - a.lvl || (b.xp || 0) - (a.xp || 0)).slice(0, 5);
const frHist = p => (st.friendHist && st.friendHist[frKey(p)]) || [];
async function friendFetch(p){
  const S = await sbSession(), r = await sbFetch('/rest/v1/ecuries?select=user_id,pseudo,niveau,champion,updated_at&pseudo=ilike.' + encodeURIComponent(String(p).trim()) + '&limit=10', {}, S.at);
  const R = (r || []).filter(x => frKey(x.pseudo) === frKey(p) && x.champion && Array.isArray(x.champion.sk) && x.champion.sk.length).sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)))[0];
  if (!R) return null; const T = top5(foesOf(R.champion)); return T.length ? { p:R.pseudo, u:R.user_id, niveau:+R.niveau || 1, T, at:R.updated_at } : null;
}
const FMODE = { solo:['🥊', 'Un contre un', 'Ton meilleur contre son meilleur : un seul combat.', '#c0392b'], relais:['🔗', 'Enchaînés', 'Les combats se suivent un par un : le gagnant reste en piste (avec sa vie, +10 %) jusqu’à sa défaite.', '#2e6fb3'], melee:['⚔️', 'Mêlée', 'Les dix cogneurs dans l’arène en même temps.', '#d9a227'], exp:['🧭', 'Expédition à deux', 'En direct : vos meilleurs cogneurs côte à côte contre 10 vagues ; entre deux vagues, chacun choisit une carte temporaire. Rapporte des éclats de forge.', '#2f9e6b'], trv:['🗺️', 'Traversée à deux', 'En direct : 3 cartes communes contre des monstres ; la route se choisit chacun son tour. Rapporte des éclats et un trophée.', '#8e5bd6'] };
const fmName = (m, n = 5) => m === 'trv' ? 'Traversée à deux' : m === 'exp' ? 'Expédition à deux' : m === 'solo' ? 'Un contre un' : m === 'relais' ? `${n} contre ${n} enchaînés` : `Mêlée ${n} contre ${n}`;
const frTime = t => t ? new Date(t).toLocaleDateString('fr-FR', { day:'numeric', month:'short' }) + ' ' + new Date(t).toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' }) : '';
async function duelRows(p){
  const S = await sbSession(), me = (st.online && st.online.pseudo) || '', q = x => encodeURIComponent('"' + String(x).replace(/"/g, '') + '"');
  return (await sbFetch(`/rest/v1/duels?select=id,created_at,from_pseudo,to_pseudo,mode,win,sd,sa,sb&or=(and(from_pseudo.eq.${q(me)},to_pseudo.eq.${q(p)}),and(from_pseudo.eq.${q(p)},to_pseudo.eq.${q(me)}))&order=created_at.desc&limit=40`, {}, S.at)) || [];
}
function duelMerge(p, remote){ // historique commun : lignes du serveur (les deux sens) + combats locaux pas encore (ou jamais) envoyés
  const me = frKey((st.online && st.online.pseudo) || ''), R = (remote || []).map(r => { const mine = frKey(r.from_pseudo) === me; return { by:mine ? 'me' : 'him', m:r.mode, w:mine ? !!r.win : !r.win, t:Date.parse(r.created_at) || 0, sd:+r.sd, A:r.sa, B:r.sb }; });
  const seen = new Set(R.map(x => x.sd)), L = frHist(p).filter(h => !seen.has(h.sd)).map(h => ({ by:'me', m:h.m, w:h.w, t:h.ts || 0, d:h.d, sd:h.sd, A:h.A, B:h.B }));
  return R.concat(L).sort((a, b) => b.t - a.t);
}
async function friendPlayers(){
  const S = await sbSession(), rows = await sbFetch('/rest/v1/ecuries?select=user_id,pseudo,niveau,champion,updated_at&order=pseudo.asc&limit=300', {}, S.at), best = new Map();
  for (const r of rows || []) { if (!r.champion || !Array.isArray(r.champion.sk) || !r.champion.sk.length) continue; const k = frKey(r.pseudo), o = best.get(k); if (!o || (o.user_id !== S.uid && r.user_id === S.uid) || String(r.updated_at) > String(o.updated_at)) best.set(k, r); }
  return [...best.values()].filter(r => r.user_id !== S.uid && frKey(r.pseudo) !== frKey(st.online && st.online.pseudo || '')).sort((a, b) => String(a.pseudo).localeCompare(String(b.pseudo), 'fr'));
}
const frPills = T => T.map(x => `<span class="rzp">${esc(x.name)} <b>${x.lvl}</b></span>`).join('');
// écran 1 : la liste des amis (on choisit d'abord l'ami)
function openFriends(back){
  if (!st.friends) st.friends = []; const q = s => ovc.querySelector(s);
  const draw = async () => {
    openOv(`<div class="row sp stk" style="gap:8px"><h2 id="ovt" style="margin:0">👥 Mes amis</h2><button type="button" id="fxb">← Retour</button></div><div class="ibody">
      <p class="small dim">Choisis un ami pour le défier (un contre un, 5 contre 5 enchaînés ou mêlée) et retrouver ton historique.</p><label class="fxlv"><input type="checkbox" id="fxla"${st.live === false ? '' : ' checked'}${st.online && st.online.pseudo ? '' : ' disabled'}> <span><b>📡 Recevoir les invitations en direct</b><small>${st.online && st.online.pseudo ? (LIVE.up ? '● Connecté : tes amis peuvent t’inviter tant que le jeu est ouvert.' : 'Hors ligne pour le moment.') : 'Publie ton écurie au classement pour être joignable.'}</small></span></label>
      <form id="fxf" class="row" style="gap:8px;flex-wrap:wrap"><label for="fxi" style="position:absolute;left:-9999px">Ajouter un joueur du classement</label><select id="fxi" style="flex:1 1 180px;min-height:44px;padding:0 10px;border-radius:10px;border:2px solid var(--line);background:var(--panel2);color:inherit;font:700 16px Nunito,sans-serif" disabled><option>Chargement du classement…</option></select><button type="submit" class="go" id="fxa" disabled>＋ Ajouter</button></form><p class="small" id="fxe" role="status"></p>
      <div id="fxl" class="fxl">${st.friends.length ? '<p class="dim small">Chargement…</p>' : '<p class="dim small">Aucun ami pour l’instant : choisis un joueur dans la liste ci-dessus (ou ★ dans le classement).</p>'}</div></div>`, { esc:back });
    q('#fxb').addEventListener('click', back);
    q('#fxla').addEventListener('change', e => { st.live = e.target.checked ? true : false; save(); if (st.live === false) liveStop(); else liveStart(); });
    friendPlayers().then(P => { const sel = q('#fxi'); if (!sel) return; const free = P.filter(r => !st.friends.some(f => frKey(f) === frKey(r.pseudo)));
      sel.innerHTML = free.length ? '<option value="">Ajouter un joueur du classement…</option>' + free.map(r => `<option value="${esc(r.pseudo)}">${esc(r.pseudo)} · niv. ${+(r.champion || {}).lvl || +r.niveau || 1}</option>`).join('') : `<option value="">${P.length ? 'Tous les joueurs sont déjà dans ta liste' : 'Aucun autre joueur au classement'}</option>`;
      sel.disabled = !free.length; q('#fxa').disabled = !free.length; }).catch(() => { const sel = q('#fxi'); if (sel) sel.innerHTML = '<option value="">Classement indisponible</option>'; });
    q('#fxf').addEventListener('submit', ev => { ev.preventDefault(); const v = q('#fxi').value; if (!v) { q('#fxe').textContent = 'Choisis d’abord un joueur dans la liste.'; return; } if (!st.friends.some(x => frKey(x) === frKey(v))) st.friends.push(v); save(); draw(); });
    if (!st.friends.length) return;
    const L = await Promise.all(st.friends.map(p => friendFetch(p).catch(() => undefined))); if (!q('#fxl')) return;
    q('#fxl').innerHTML = st.friends.map((p, i) => { const F = L[i], H = frHist(p), w = H.filter(h => h.w).length, top = F && F.T.length ? Math.max(...F.T.map(x => x.lvl)) : 0;
      return `<button type="button" class="frc2" data-fr="${i}"><span class="fra" aria-hidden="true">${esc(String(p).slice(0, 1).toUpperCase())}</span><span class="frn"><b>${esc(F ? F.p : p)}</b><small>${F ? `meilleur cogneur niv. ${top}` : F === null ? 'écurie introuvable' : 'réseau indisponible'}${H.length ? ` · ${w} V / ${H.length - w} D` : ''}</small></span><span class="frg" aria-hidden="true">›</span></button>`; }).join('');
    ovc.querySelectorAll('[data-fr]').forEach(bt => bt.addEventListener('click', () => openFriend(st.friends[+bt.dataset.fr], back)));
  };
  draw();
}
// écran 2 : un ami → formats de combat + historique commun
async function openFriend(p, back){
  if (p === LBOT.p) { closeOv(); try { openHome('donjons'); } catch (_) { refresh(); } return; }
  const mine = top5(st.roster), here = () => back();
  openOv(`<div class="row sp stk" style="gap:8px"><h2 id="ovt" style="margin:0">👤 ${esc(p)}</h2><button type="button" id="fxb">← Classement</button></div><div class="ibody"><p class="dim small">Chargement…</p></div>`, { esc:here });
  ovc.querySelector('#fxb').addEventListener('click', here);
  const [F, rem] = await Promise.all([friendFetch(p).catch(() => undefined), duelRows(p).then(r => r, () => null)]); if (!ovc.querySelector('#fxb')) return;
  if (Array.isArray(rem)) { const sent = new Set(rem.map(r => +r.sd)), miss = frHist(p).filter(h => h.sd && h.A && h.B && !sent.has(h.sd) && h.m); // combats jamais arrivés sur le serveur : on les renvoie
    if (miss.length) sbSession().then(S => Promise.all(miss.slice(0, 8).map(h => sbFetch('/rest/v1/duels', { method:'POST', headers:{ Prefer:'return=minimal' }, body:JSON.stringify({ from_pseudo:(st.online && st.online.pseudo) || '', to_pseudo:p, mode:h.m, win:!!h.w, sd:h.sd, sa:h.A, sb:h.B }) }, S.at)))).catch(() => {}); }
  const E = duelMerge(p, rem), w = E.filter(h => h.w).length, n = F ? Math.min(mine.length, F.T.length) : 0;
  const mo = ['solo', 'relais', 'melee', 'trv'].map(m => { const ok = F && (m === 'exp' || m === 'trv' ? !!(F.u && LIVE.up && mine.length && atkAny(m === 'trv' ? 't' : 'x') && (m !== 'trv' || !st.tw)) : m === 'solo' || (m === 'relais' ? n >= 2 : n >= 5)), [ic, , ds, ac] = FMODE[m];
    return `<button type="button" class="fmo" style="--ac:${ac}" data-fm="${m}" ${ok ? '' : 'disabled'}><span class="fmi" aria-hidden="true">${ic}</span><span class="fmt"><b>${fmName(m, Math.max(n, 2))}</b><small>${m === 'melee' && n < 5 ? 'Demande 5 cogneurs de chaque côté.' : (m === 'exp' || m === 'trv') && !(F && F.u && LIVE.up) ? 'En direct seulement : ton ami doit avoir le jeu ouvert (connexion en direct indisponible).' : (m === 'exp' || m === 'trv') && !atkAny(m === 'trv' ? 't' : 'x') ? atkNo(m === 'trv' ? 't' : 'x') : m === 'trv' && st.tw ? 'Une Traversée à deux est déjà en cours.' : m === 'exp' || m === 'trv' ? ds + ` · ${m === 'trv' ? '🗺️ Traversée' : '🧭 jeton d’expédition'} (${atkReady(m === 'trv' ? 't' : 'x').length}/${atkAll('x').length} prêts)` : ds}</small></span><span class="frg" aria-hidden="true">›</span></button>`; }).join('');
  const li = (h, j) => `<li class="fhi ${h.w ? 'win' : 'loss'}"><span class="fhm"><span class="rzp">${h.by === 'me' ? '🫵 Toi' : '👤 ' + esc(p)}</span><span class="rzp">${esc(h.m === 'solo' ? '🥊 Un contre un' : h.m === 'relais' ? '🔗 Enchaînés' : '⚔️ Mêlée')}</span><span class="rzp rzr ${h.w ? 'win' : 'loss'}">${h.w ? 'Victoire' : 'Défaite'}</span></span><span class="fhd">${h.by === 'me' ? 'Lancé par toi' : 'Lancé par ' + esc(p)}${h.t ? ' · ' + esc(frTime(h.t)) : h.d ? ' · ' + esc(h.d) : ''}</span>${h.sd && h.A && h.B ? `<button type="button" class="fhr" data-frrp="${j}">▶ Revoir</button>` : '<span class="small dim">non rejouable</span>'}</li>`;
  const sc = ovc.querySelector('.ibody');
  sc.innerHTML = F ? `<div class="fhero"><div class="fhl2"><span class="fhn">Ton équipe</span><div class="stdj">${frPills(mine)}</div></div><div class="fvs">VS</div><div class="fhl2"><span class="fhn">${esc(F.p)}</span><div class="stdj">${frPills(F.T)}</div></div></div>
    <h3 class="kd">Choisis un format</h3>${F.u ? `<label class="fxlv"><input type="checkbox" id="fxlv"${LIVE.up ? '' : ' disabled'}> <span><b>📡 En direct</b><small>${LIVE.up ? esc(F.p) + ' doit avoir le jeu ouvert : l’invitation arrive tout de suite et vous combattez ensemble, en même temps.' : 'Connexion en direct indisponible pour l’instant (réseau, ou invitations coupées).'}</small></span></label>` : ''}<div class="fmos">${mo}</div><p class="small dim" style="margin:6px 0 0">Défis amicaux : ni XP, ni jeton (l’expédition rapporte des éclats ✨). Tu affrontes l’équipe que ${esc(F.p)} a publiée au classement.</p>
    ${(() => { const X = (st.expH || []).filter(h => h.p === F.p); if (!X.length) return ''; const bw = Math.max(...X.map(h => h.w));
      return `<h3 class="kd">🧭 Expéditions ensemble <span class="small dim">record ${bw}/${EXPN} · ${X.length} partie${X.length > 1 ? 's' : ''}</span></h3><ul class="xhl">${X.slice(0, 5).map(h => `<li class="xhi${h.w === EXPN ? ' win' : ''}"><span class="xhw" aria-label="${h.w} vagues sur ${EXPN}"><b>${+h.w || 0}</b>/${EXPN}</span><span class="xhb" aria-hidden="true"><i style="width:${Math.round((+h.w || 0)/EXPN*100)}%"></i></span><span class="xhd">${esc(h.n)} · ${esc(frTime(h.t))}${h.sh ? ` · ✨ +${h.sh}` : ''}${h.g ? ' · 🎁' : ''}</span></li>`).join('')}</ul>`; })()}
    <h3 class="kd">📜 Historique <span class="small dim">${E.length ? `${w} V / ${E.length - w} D pour toi` : ''}</span></h3>
    ${E.length ? `<ul class="fhl">${E.slice(0, 30).map(li).join('')}</ul>` : '<p class="dim small">Aucun combat pour l’instant.</p>'}
    ${rem === null ? '<p class="small dim">⚠️ L’historique partagé (combats lancés par ton ami) n’est pas activé sur le serveur : seuls tes combats, enregistrés sur cet appareil, apparaissent.</p>' : ''}` : `<p class="dim">${F === null ? 'Écurie introuvable : ce joueur n’a pas (ou plus) publié son écurie au classement.' : 'Réseau indisponible. Réessaie plus tard.'}</p>`;
  sc.querySelectorAll('[data-fm]').forEach(bt => bt.addEventListener('click', () => { const lv = sc.querySelector('#fxlv'); if (bt.dataset.fm === 'exp' || bt.dataset.fm === 'trv') return liveInvite(F, bt.dataset.fm, back); if (lv && lv.checked) liveInvite(F, bt.dataset.fm, back); else friendDuel(bt.dataset.fm, F, back); }));
  sc.querySelectorAll('[data-frrp]').forEach(bt => bt.addEventListener('click', () => { const h = E[+bt.dataset.frrp]; friendDuel(h.m, { p:F ? F.p : p, T:[] }, back, { sd:h.sd, A:h.A, B:h.B, m:h.m, me:h.by === 'me' ? 0 : 1 }); }));
}
function frBar(A, B, nm){ // avancement des deux équipes : rond gris = en attente, vert = au combat, rouge = K.O.
  const host = cv.parentElement; if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  let el = host.querySelector('.frbar'); if (el) el.remove(); el = document.createElement('div'); el.className = 'frbar'; el.setAttribute('aria-label', 'Avancement des équipes');
  const side = (T, k, name) => `<div class="frs${k}"><b>${esc(name)}</b><span>${T.map((x, i) => `<i data-d="${k}${i}" title="${esc(x.name)}">${i + 1}</i>`).join('')}</span></div>`;
  el.innerHTML = side(A, 0, nm[0]) + side(B, 1, nm[1]); host.appendChild(el);
  return { set(ia, ib, da, db) { const mark = (k, cur, dead) => el.querySelectorAll(`[data-d^="${k}"]`).forEach((d, i) => { d.className = dead[i] ? 'ko' : i === cur ? 'on' : ''; d.textContent = dead[i] ? '✕' : i + 1; }); mark(0, ia, da); mark(1, ib, db); }, off() { el.remove(); } };
}
async function friendDuel(mode, F, back, rp){
  if (mode === 'exp' || mode === 'trv') { toast('Ce mode se joue en direct seulement.'); return; }
  if (busy) return; const mine = top5(st.roster), n = rp ? rp.A.length : mode === 'solo' ? 1 : Math.min(mine.length, F.T.length), sd = rp ? rp.sd : fSeed(), me = rp ? rp.me : 0;
  if (rp) mode = rp.m;
  const ord = (T, md) => md === 'melee' ? T.slice(0, n).sort((a, b) => maxHp(a) - maxHp(b)) : md === 'solo' ? T.slice(0, 1) : T.slice(0, n).sort((a, b) => a.lvl - b.lvl);
  const A = rp ? rp.A.map(cleanFoe) : ord(mine, mode).map(x => Object.assign({}, x)), B = rp ? rp.B.map(cleanFoe) : ord(F.T, mode).map(x => Object.assign({}, x)), nm = me === 0 ? ['Ton équipe', F.p] : [F.p, 'Ton équipe'], orig = Math.random, sA = A.map(snapOf), sB = B.map(snapOf);
  closeOv(); LOG = []; tab = 'combat'; special = null; busy = true; refresh(); busy = false; skipBtn.disabled = false; speed = baseSpeed; if (rp && rp.live) { liveSpd(true); skipBtn.disabled = true; }
  const manLive = !!(rp && rp.live && rp.man && rp.id && rp.other && mode === 'solo' && n === 1 && A[0].name !== B[0].name); /* 18/12 : duel manuel en direct (les deux joueurs choisissent leurs actions) */
  let winSide = 0, txt = '', bar = null; const col = sd2 => sd2 === me ? '#5fd068' : '#e24b3b';
  try {
    if (mode === 'melee') { Math.random = seeded(sd); let evs; try { evs = simulateMelee(A, B); } finally { Math.random = orig; } hint.textContent = `Mêlée : ${nm[0]} contre ${nm[1]}`; await meleeFight(A, B, evs, nm); crowd = null; idle(); winSide = evs.at(-1).win; const hp = evs.at(-1).hpa; txt = `Il restait ${hp.filter((h, i) => (winSide === 0 ? i < n : i >= n) && h > 0).length} combattant(s) debout.`; }
    else { const ha = A.map(maxHp), hb = B.map(maxHp), ua = A.map(() => 0), ub = B.map(() => 0), kills = [0, 0], da = A.map(() => false), db = B.map(() => false); if (n > 1) bar = frBar(A, B, nm); let ia = 0, ib = 0, kk = 0;
      while (ia < n && ib < n) { const SA = Object.assign({}, A[ia], { hpNow:ha[ia], ucNow:ua[ia] }), SB = Object.assign({}, B[ib], { hpNow:hb[ib], ucNow:ub[ib] }); let evs, ml = null; if (manLive) { ml = manDrvDuel(SA, SB, hash(sd + ':' + kk), manRem({ id:rp.id, f:'d' + kk, pn:F.p, me, other:rp.other, mine:e => e.a === me })); kk++; evs = ml.evs; } else { Math.random = seeded(hash(sd + ':' + (kk++))); try { evs = simulate(SA, SB); } finally { Math.random = orig; } }
        hint.textContent = `${A[ia].name} (${nm[0]}) contre ${B[ib].name} (${nm[1]})`; if (bar) bar.set(ia, ib, da, db); if (ml) evs = await fight(SA, SB, null, false, ml); else await fight(SA, SB, evs, true); const e = evs.at(-1);
        if (e.win === 0) { kills[0]++; db[ib] = true; ha[ia] = rlKeep(A[ia], e.hp[0]); ua[ia] = ucOf(e, 0); ib++; if (n > 1) banner(ib < n ? `${A[ia].name} reste en piste !` : 'Victoire !', col(0)); } else { kills[1]++; da[ia] = true; hb[ib] = rlKeep(B[ib], e.hp[1]); ub[ib] = ucOf(e, 1); ia++; if (n > 1) banner(ia < n ? `${B[ib].name} reste en piste !` : 'Victoire !', col(1)); }
        if (bar) bar.set(ia < n ? ia : -1, ib < n ? ib : -1, da, db); await wait(900); }
      winSide = ib >= n ? 0 : 1; txt = n > 1 ? `K.O. : ${nm[0]} ${kills[0]} · ${nm[1]} ${kills[1]}` : ''; }
  } catch (e) { console.warn('duel amis interrompu', e); } finally { Math.random = orig; if (bar) bar.off(); if (LIVEX) liveSpd(false); }
  speed = baseSpeed; skipBtn.disabled = true; busy = false; idle(); refresh();
  const won = winSide === me; let H = [];
  if (!rp || rp.live) { if (!st.friendHist) st.friendHist = {}; const k = frKey(F.p), t = Date.now(); st.friendHist[k] = [{ sd, A:sA, B:sB, ts:t, d:frTime(t), m:mode, w:won, n:txt, o:F.p }].concat(st.friendHist[k] || []).slice(0, 30).map((h, i) => i >= 8 ? { d:h.d, ts:h.ts, m:h.m, w:h.w, n:h.n, sd:h.sd, o:h.o } : h); save();
    if (!rp || me === 0) sbSession().then(S => sbFetch('/rest/v1/duels', { method:'POST', headers:{ Prefer:'return=minimal' }, body:JSON.stringify({ from_pseudo:(st.online && st.online.pseudo) || '', to_pseudo:F.p, mode, win:won, sd, sa:sA, sb:sB }) }, S.at)).catch(() => {}); }
  H = frHist(F.p); const wv = H.filter(h => h.w).length;
  openOv(`<h2 id="ovt" class="res ${won ? 'win' : 'loss'}">${won ? 'Victoire !' : 'Défaite…'}</h2><p>${rp && !rp.live ? '<span class="small dim">Combat revu · </span>' : rp ? '<span class="small dim">📡 En direct · </span>' : ''}<b>${esc(nm[winSide])}</b> l’emporte (${fmName(mode, n)}).</p><p class="small dim">${txt}${txt ? '<br>' : ''}Amical : aucun gain, aucune perte.${rp ? '' : `<br>Face à face (tes combats) : <b>${wv} V</b> / ${H.length - wv} D.`}</p><div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="go" id="fxn" data-autofocus>${rp ? 'Revoir encore' : 'Revanche'}</button><button type="button" id="fxq">← ${esc(F.p)}</button></div>`, { esc:() => closeOv() });
  ovc.querySelector('#fxq').addEventListener('click', () => openFriend(F.p, back));
  ovc.querySelector('#fxn').addEventListener('click', () => friendDuel(mode, F, back, rp));
}
async function openOnline(){
  if (busy && st.roster.length) return;
  const back = () => { if (st.roster.length) openHome(); else closeOv(); }, b = me();
  const frame = body => `<div class="row sp stk" style="gap:8px"><div class="row" style="gap:8px;align-items:center;flex-wrap:nowrap"><h2 id="ovt" style="margin:0">🌐 Classement en ligne</h2><button type="button" class="dinfo" id="dinfo" hidden aria-expanded="false" aria-controls="dinfop" aria-label="Infos sur ton écurie publiée" title="Infos sur ton écurie publiée" style="margin-left:0">i</button></div><button type="button" id="oback">← Retour</button></div><div class="ibody onl">${body}</div>`;
  const show = body => { openOv(frame(body), { esc:back }); ovc.classList.add('wide'); ovc.querySelector('#oback').addEventListener('click', back); };
  if (!b) { show('<p class="dim">Crée d’abord un cogneur pour entrer au classement.</p>'); return; }
  if (!st.online || !st.online.pseudo) {
    show(`<p>Choisis un pseudo : les autres joueurs le verront au classement.</p><form id="opf" class="row" style="gap:8px;flex-wrap:wrap"><label class="sr" for="opi" style="position:absolute;left:-9999px">Pseudo</label><input id="opi" maxlength="20" minlength="2" autocomplete="off" placeholder="Ton pseudo" data-autofocus style="flex:1 1 180px;min-height:44px;padding:0 12px;border-radius:10px;border:2px solid var(--line);background:#1a0f0a;color:var(--ink);font:700 16px Nunito,sans-serif"><button type="submit" class="go" style="min-height:44px;padding:0 18px">Entrer</button></form><p class="small dim" id="ope" role="alert"></p><p class="small dim">Seront publiés : ton pseudo et ton écurie (noms, niveaux, statistiques, compétences, apparence). Aucun e-mail n’est demandé.</p>`);
    const f = ovc.querySelector('#opf'), inp = ovc.querySelector('#opi'); inp.focus();
    f.addEventListener('submit', ev => { ev.preventDefault(); const v = inp.value.trim().replace(/\s+/g, ' '); if (!PSEUDO_OK.test(v)) { ovc.querySelector('#ope').textContent = '2 à 20 caractères : lettres, chiffres, espace, . _ \' -'; return; } st.online = { pseudo:v }; save(); try { liveStart(); } catch (_) {} openOnline(); });
    return;
  }
  show('<p class="dim">Connexion au classement…</p>');
  let rows = null, err = '';
  try {
    await onlinePublish();
    const S = await sbSession();
    rows = await sbFetch('/rest/v1/ecuries?select=user_id,pseudo,niveau,renommee,victoires,defaites,champion,updated_at&order=renommee.desc,niveau.desc&limit=120', {}, S.at);
    // écuries de test laissées par les essais : pseudo « Testeur » / « Moi » avec un bilan de jeu d'essai
    const FAKE = r => /^(testeur|moi)$/i.test(String(r.pseudo).trim()) && [[412, 188], [20, 10]].some(([v, d]) => +r.victoires === v && +r.defaites === d);
    rows = rows.filter(r => !FAKE(r) && r.champion && Array.isArray(r.champion.sk) && r.champion.sk.length);
    { // un même pseudo = une seule écurie : on garde la ligne de ta session, sinon la plus récente (les anciennes sessions restent en base)
      const best = new Map(); for (const r of rows) { const k = String(r.pseudo).trim().toLowerCase(), o = best.get(k); if (!o || (r.user_id === S.uid && o.user_id !== S.uid) || (o.user_id !== S.uid && String(r.updated_at) > String(o.updated_at))) best.set(k, r); }
      rows = rows.filter(r => best.get(String(r.pseudo).trim().toLowerCase()) === r).slice(0, 120); } rows._me = S.uid;
  } catch (e) { err = 'Classement indisponible pour le moment. Vérifie ta connexion et réessaie.'; }
  if (ovEl.hidden || !ovc.querySelector('.onl')) return; // fenêtre fermée entre-temps
  if (err) { ovc.querySelector('.onl').innerHTML = `<p role="alert">${err}</p><button type="button" id="onr">Réessayer</button>`; ovc.querySelector('#onr').addEventListener('click', openOnline); return; }
  const bindFo = () => ovc.querySelectorAll('[data-fo]').forEach(bt => bt.addEventListener('click', () => openFriend(bt.dataset.fo, openOnline)));
  const li = (r, k) => { const i = rows.indexOf(r), c = r.champion || {}, mine = r.user_id === rows._me;
    return `<li class="olr${mine ? ' me' : ''}"><span class="olk">${k + 1}</span><span class="olp"><b>${esc(r.pseudo)}</b><small>${esc(String(c.name || '?').slice(0, 24))}${Array.isArray(c.team) && c.team.length ? ` +${c.team.length}` : ''} · joueur niv. ${+r.niveau || 1} · ${+r.victoires || 0} V / ${+r.defaites || 0} D</small></span><span class="olzw">${+c.pw > 0 ? `<span class="olpw" title="Puissance du champion">⚡ ${Math.round(+c.pw)}</span>` : ''}<span class="olz" title="Renommée">${(+r.renommee || 0).toLocaleString('fr-FR')}</span></span>${mine ? '<span class="olm">toi</span>' : `<button type="button" data-fo="${esc(r.pseudo)}" aria-label="Défier ${esc(r.pseudo)}">⚔ Défier</button>`}</li>`; };
  ovc.querySelector('.onl').innerHTML = `<div class="dunintro" id="dinfop" hidden><span aria-hidden="true">🌐</span><div class="small" style="margin:0">Écurie publiée : <b>${esc(champOf().name)}</b> (niv. ${champOf().lvl}, champion)${st.roster.length > 1 ? ` + ${Math.min(9, st.roster.length - 1)} autre${st.roster.length > 2 ? 's' : ''}` : ''} sous le pseudo <b>${esc(st.online.pseudo)}</b>.<br>Elle se met à jour à chaque ouverture. Un duel est amical : ni XP, ni jeton.<br><button type="button" id="opn" class="lk" style="min-height:36px;padding:0">Changer de pseudo</button></div></div><button type="button" id="oin" class="fmo" style="--ac:#2e6fb3;margin:0 0 8px"><span class="fmi" aria-hidden="true">📜</span><span class="fmt"><b>Historique des attaques <span id="oinn"></span></b><small>Celles que tu as lancées et celles que tu as reçues</small></span><span class="frg" aria-hidden="true">›</span></button>${rows.length > 3 ? olFilters() : ''}<div id="oll">${rows.length ? olList(rows, li) : '<p class="dim">Personne au classement pour l’instant.</p>'}</div>`;
  ovc.querySelectorAll('[data-of]').forEach(bt => bt.addEventListener('click', () => { const [k, v] = bt.dataset.of.split(':'); OFL[k] = v; ovc.querySelector('#oll').innerHTML = olList(rows, li); ovc.querySelectorAll('[data-of^="' + k + ':"]').forEach(x => x.classList.toggle('on', x === bt)); bindFo(); }));
  bindFo();
  { const di = ovc.querySelector('#dinfo'); di.hidden = false; di.addEventListener('click', () => { const q = ovc.querySelector('#dinfop'); q.hidden = !q.hidden; di.setAttribute('aria-expanded', String(!q.hidden)); di.classList.toggle('on', !q.hidden); }); }
  ovc.querySelector('#opn').addEventListener('click', () => { st.online = null; save(); openOnline(); });
  ovc.querySelector('#oin').addEventListener('click', openInbox);
  sbSession().then(S => sbFetch(`/rest/v1/duels?select=created_at&to_pseudo=eq.${encodeURIComponent('"' + st.online.pseudo.replace(/"/g, '') + '"')}&created_at=gt.${encodeURIComponent(new Date(+(st.inboxSeen || 0)).toISOString())}&limit=50`, {}, S.at)).then(r => { const n = Array.isArray(r) ? r.length : 0, el = ovc.querySelector('#oinn'); if (el && n) el.innerHTML = `<span class="rzp">${n} nouveau${n > 1 ? 'x' : ''}</span>`; }).catch(() => {});
  ovc.querySelectorAll('[data-duel]').forEach(bt => bt.addEventListener('click', () => duelPick(rows[+bt.dataset.duel])));
}
async function openInbox(){
  const me0 = (st.online && st.online.pseudo) || '', back = openOnline, kme = frKey(me0), q = '"' + me0.replace(/"/g, '') + '"';
  openOv(`<div class="row sp stk" style="gap:8px"><h2 id="ovt" style="margin:0">📜 Historique des attaques</h2><button type="button" id="ixb">← Classement</button></div><div class="ibody"><p class="dim small">Chargement…</p></div>`, { esc:back });
  ovc.querySelector('#ixb').addEventListener('click', back);
  let rem = null; try { const S = await sbSession(); rem = await sbFetch(`/rest/v1/duels?select=id,created_at,from_pseudo,to_pseudo,mode,win,sd,sa,sb&or=(from_pseudo.eq.${encodeURIComponent(q)},to_pseudo.eq.${encodeURIComponent(q)})&order=created_at.desc&limit=100`, {}, S.at) || []; } catch (e) { rem = null; }
  if (!ovc.querySelector('#ixb')) return; const sc = ovc.querySelector('.ibody'), seen = +(st.inboxSeen || 0);
  let E = (rem || []).map(r => { const sent = frKey(r.from_pseudo) === kme; return { by:sent ? 'me' : 'him', o:sent ? r.to_pseudo : r.from_pseudo, m:r.mode, w:sent ? !!r.win : !r.win, t:Date.parse(r.created_at) || 0, sd:+r.sd, A:r.sa, B:r.sb }; });
  const have = new Set(E.map(x => x.sd)); // combats lancés d'ici et pas (encore) sur le serveur
  for (const k of Object.keys(st.friendHist || {})) for (const h of st.friendHist[k]) if (h.sd && !have.has(h.sd) && h.m) E.push({ by:'me', o:h.o || k, m:h.m, w:h.w, t:h.ts || 0, sd:h.sd, A:h.A, B:h.B });
  E.sort((a, b) => b.t - a.t);
  if (rem === null && !E.length) { sc.innerHTML = '<p class="dim">Historique indisponible (réseau, ou table des duels absente du serveur).</p>'; return; }
  const got = E.filter(x => x.by === 'him'); if (got.length) { st.inboxSeen = Math.max(...got.map(x => x.t)); save(); }
  const names = [...new Map(E.map(x => [frKey(x.o), x.o])).values()].sort((a, b) => a.localeCompare(b, 'fr'));
  const draw = () => { const f = sc.querySelector('#ixf').value, L = E.filter(x => f === '*' || frKey(x.o) === f), w = L.filter(x => x.w).length;
    sc.querySelector('#ixl').innerHTML = (L.length ? `<p class="small dim" style="margin:0 0 6px">${w} V / ${L.length - w} D pour toi (${L.filter(x => x.by === 'me').length} lancée${L.filter(x => x.by === 'me').length > 1 ? 's' : ''}, ${L.filter(x => x.by === 'him').length} reçue${L.filter(x => x.by === 'him').length > 1 ? 's' : ''}). Amical : rien n’est perdu.</p><ul class="fhl">${L.slice(0, 60).map((h, j) => `<li class="fhi ${h.w ? 'win' : 'loss'}"><span class="fhm"><span class="rzp">${h.by === 'me' ? '➡️ Envoyée' : '⬅️ Reçue'}</span><span class="rzp">👤 ${esc(h.o)}</span><span class="rzp">${h.m === 'solo' ? '🥊 Un contre un' : h.m === 'relais' ? '🔗 Enchaînés' : '⚔️ Mêlée'}</span><span class="rzp rzr ${h.w ? 'win' : 'loss'}">${h.w ? 'Victoire' : 'Défaite'}</span>${h.by === 'him' && h.t > seen ? '<span class="rzp">nouveau</span>' : ''}</span><span class="fhd">${h.by === 'me' ? 'Lancée par toi' : 'Lancée par ' + esc(h.o)}${h.t ? ' · ' + esc(frTime(h.t)) : ''}</span>${h.sd && Array.isArray(h.A) && Array.isArray(h.B) && h.A.length ? `<button type="button" class="fhr" data-ixrp="${E.indexOf(h)}">▶ Revoir</button>` : ''}<button type="button" class="fhr" data-ixfo="${esc(h.o)}">⚔ Défier</button></li>`).join('')}</ul>` : '<p class="dim">Aucune attaque pour l’instant.</p>');
    sc.querySelectorAll('[data-ixrp]').forEach(bt => bt.addEventListener('click', () => { const r = E[+bt.dataset.ixrp]; friendDuel(r.m, { p:r.o, T:[] }, openInbox, { sd:r.sd, A:r.A, B:r.B, m:r.m, me:r.by === 'me' ? 0 : 1 }); }));
    sc.querySelectorAll('[data-ixfo]').forEach(bt => bt.addEventListener('click', () => openFriend(bt.dataset.ixfo, openInbox))); };
  sc.innerHTML = `<label class="small" for="ixf" style="display:block;margin:0 0 4px">Joueur</label><select id="ixf" style="width:100%;min-height:44px;margin:0 0 10px;font:700 16px Nunito,sans-serif"><option value="*">Tous les joueurs (${E.length})</option>${names.map(n => `<option value="${esc(frKey(n))}">${esc(n)}</option>`).join('')}</select><div id="ixl"></div>${rem === null ? '<p class="small dim">⚠️ Serveur indisponible : seules tes attaques enregistrées sur cet appareil sont affichées.</p>' : ''}`;
  sc.querySelector('#ixf').addEventListener('change', draw); draw();
}
function duelPick(row){
  const foes = foesOf(row.champion || {}); if (!foes.length || !st.roster.length || busy) return;
  const opt = (l, f) => l.map((x, i) => `<option value="${i}"${f === i ? ' selected' : ''}>${esc(x.name)} · niv. ${x.lvl}</option>`).join('');
  openOv(`<h2 id="ovt">⚔ Défier ${esc(row.pseudo)}</h2><div class="ibody"><p class="small dim">Choisis qui se bat de chaque côté, ou laisse le hasard décider.</p>
    <label class="small" for="dmy">Ton cogneur</label><select id="dmy" style="width:100%;min-height:44px;margin:4px 0 10px;font:700 16px Nunito,sans-serif"><option value="r">🎲 Au hasard</option>${opt(st.roster, cur)}</select>
    <label class="small" for="dfo">Son cogneur</label><select id="dfo" style="width:100%;min-height:44px;margin:4px 0 10px;font:700 16px Nunito,sans-serif"><option value="r">🎲 Au hasard</option>${opt(foes, 0)}</select>
    <div id="dfp" class="small"></div><div class="row" style="gap:8px"><button type="button" class="go" id="dgo" data-autofocus>Lancer le duel</button><button type="button" id="dno">Retour</button></div></div>`, { esc:openOnline });
  const prev = () => { const m = ovc.querySelector('#dmy').value, f = ovc.querySelector('#dfo').value, mine = m === 'r' ? null : st.roster[+m], foe = f === 'r' ? null : foes[+f];
    const box = (t, x, vs) => x ? `<div class="box" style="margin:4px 0"><h3 style="margin:0 0 2px">${t} : ${esc(x.name)} <span class="dim small">niv. ${x.lvl}</span></h3>${statLine(x, vs)}<div class="chips rsk">${[...new Set(x.sk)].filter(id => SK[id]).map(id => chip(id, lvOf(x, id))).join('')}</div></div>` : '';
    ovc.querySelector('#dfp').innerHTML = box('Adversaire', foe, mine) || '<p class="dim small">Adversaire tiré au hasard : choisis-le pour voir ses stats et ses compétences.</p>'; if (mine) ovc.querySelector('#dfp').innerHTML += box('Toi', mine, null); };
  ovc.querySelector('#dmy').addEventListener('change', prev); ovc.querySelector('#dfo').addEventListener('change', prev); prev();
  ovc.querySelector('#dno').addEventListener('click', openOnline);
  ovc.querySelector('#dgo').addEventListener('click', ev => { ev.currentTarget.disabled = true; const m = ovc.querySelector('#dmy').value, f = ovc.querySelector('#dfo').value;
    duelOnline(row, m === 'r' ? Math.floor(Math.random() * st.roster.length) : +m, foes[f === 'r' ? Math.floor(Math.random() * foes.length) : +f]); });
}
async function duelOnline(row, idx, foe){
  if (busy || !foe || !st.roster[idx]) return; cur = idx; const b = me();
  closeOv(); LOG = []; tab = 'combat'; special = null; busy = true; refresh(); busy = false;
  skipBtn.disabled = false; hint.textContent = `${b.name} contre ${foe.name} (${row.pseudo})`; speed = baseSpeed;
  const evs = simulate(b, foe);
  try { await fight(b, foe, evs, true); } catch (e) { console.warn('duel interrompu', e); }
  speed = baseSpeed; skipBtn.disabled = true; refresh();
  const win = evs.at(-1).win === 0; hint.textContent = win ? 'Victoire' : 'Défaite';
  openOv(`<h2 id="ovt" class="res ${win ? 'win' : 'loss'}">${win ? 'Victoire !' : 'Défaite…'}</h2><p>${esc(b.name)} ${win ? 'bat' : 'perd contre'} <b>${esc(foe.name)}</b>, l’écurie de ${esc(row.pseudo)}.</p><p class="small dim">Duel amical : aucun gain, aucune perte.</p><div class="row" style="gap:8px"><button type="button" class="go" id="onb2" data-autofocus>Retour au classement</button><button type="button" id="onx">Fermer</button></div>`, { esc:() => closeOv() });
  ovc.querySelector('#onb2').addEventListener('click', openOnline); ovc.querySelector('#onx').addEventListener('click', () => closeOv());
}
addEventListener('storage', e => { if (e.key !== KEY || staleTab || e.newValue == null) return; staleTab = true; const d = document.createElement('div'); d.setAttribute('role', 'alertdialog'); d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(10,12,20,.94);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;font-size:17px'; d.innerHTML = '<div>La partie a été modifiée dans un autre onglet.<br>Recharge pour continuer sans perdre ta progression.</div><button style="min-height:48px;padding:0 24px;font-size:17px">Recharger</button>'; d.querySelector('button').onclick = () => location.reload(); document.body.appendChild(d); });
try { history.replaceState({ cg:0 }, ''); history.pushState({ cg:1 }, ''); } catch (_) {}
addEventListener('popstate', () => { // le geste « retour » ferme d'abord ce qui est ouvert, au lieu de quitter le jeu en plein combat
  const open = (!ovEl.hidden && !homeOpen) || busy || foesOpen || special || tab === 'fiche';
  if (!open) return;
  try { history.pushState({ cg:1 }, ''); } catch (_) {}
  if (!busy) document.dispatchEvent(new KeyboardEvent('keydown', { key:'Escape', bubbles:true, cancelable:true }));
});
addEventListener('hashchange', () => { if (!DEV()) { st.test = false; st.cards = 3; } syncM(); save(); refresh(); });
setInterval(() => {
  document.querySelectorAll('[data-mid]').forEach(el => { el.textContent = dur(midnightMs()); });
  if (busy) return;
  if (!st.roster.length) { if (refreshDay() && !bodyEl.querySelector('#nm')) refresh(); return; }
  const ch = tickFights(), d = refreshDay();
  if (ch || d) { save(); renderTop(); liveTitle(); if (special !== 'create') renderSide(); if (me() && !fs.length) idle(); else if (me() && me().fights) hint.textContent = 'Choisis un adversaire'; }
  else document.querySelectorAll('[data-cd]').forEach(el => { const b = st.roster[+el.dataset.cd]; if (b) el.textContent = dur(nextMs(b)); });
}, 20000);

// ---------- typographie française : espaces insécables (texte uniquement : ni attributs, ni champs, ni codes de sauvegarde) ----------
const NBSP = '\u00a0';
const typo = t => t.replace(/ ([:;!?»])/g, NBSP + '$1').replace(/« /g, '«' + NBSP).replace(/(\d) (%|h|min|PV|XP|pts|jetons?|combats?|tours?|niv\.)(?!\p{L})/gu, '$1' + NBSP + '$2').replace(/(\d\u00a0h) (\d)/g, '$1' + NBSP + '$2').replace(/\b(niv\.|Niv\.) (\d)/g, '$1' + NBSP + '$2');
const TYPO_SKIP = new Set(['TEXTAREA', 'INPUT', 'SCRIPT', 'STYLE', 'CODE', 'PRE', 'OPTION', 'TITLE']);
function typoNode(n){ const p = n.parentNode; if (!p || TYPO_SKIP.has(p.nodeName)) return; const t = n.nodeValue, u = typo(t); if (u !== t) n.nodeValue = u; }
function typoTree(r){ if (r.nodeType === 3) return typoNode(r); if (r.nodeType !== 1 || TYPO_SKIP.has(r.nodeName)) return; const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) typoNode(n); }
new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') typoNode(m.target); else m.addedNodes.forEach(typoTree); } }).observe(document.body, { childList:true, subtree:true, characterData:true });
typoTree(document.body);
new ResizeObserver(() => { const v = cv.parentElement; if (Math.abs(v.clientWidth - W) > 1 || Math.abs(v.clientHeight - H) > 1) resize(); }).observe(cv.parentElement);
// écran à densité différente (fenêtre déplacée, zoom) : la taille CSS ne change pas, le canvas doit être refait
{ let dq = null; const wd = () => { if (dq) dq.onchange = null; dq = matchMedia(`(resolution: ${devicePixelRatio}dppx)`); dq.onchange = () => { resize(); wd(); }; }; wd(); }
window.claude?.hot?.snapshot?.(() => st);
/* 23/12 : plus d'homonymes (retour : deux « Riposte ») — une carte d'archétype qui porte le nom d'une carte commune, ou d'une autre carte du même style, prend le nom de son style (« Peste noire · Malédictions », « Phylactère II ») ; ids inchangés, seul l'affichage change */
function archDedupe(){ try { const arch = new Set(), by = {}; for (const k in ARCH) for (const t of ARCH[k].cards) arch.add(t[0]);
  for (const id in SK) if (!arch.has(id) && SK[id] && SK[id].n) by[SK[id].n.trim().toLowerCase()] = 1;
  for (const k in ARCH) { const A = ARCH[k], seen = {};
    for (const t of A.cards) { const s = SK[t[0]]; if (!s || s.__dd) continue; s.__dd = 1; let n = s.n.trim(); const low = n.toLowerCase();
      if (by[low]) n = n + ' · ' + A.n; const l2 = n.toLowerCase(); if (seen[l2]) n = n + ' II'; seen[n.toLowerCase()] = 1; s.n = n; } } } catch (e) { console.warn('archDedupe', e); } }
function descExact(){ try { for (const id of Object.keys(RPX).concat(Object.keys(PVXT))) { const v = SK[id]; if (!v || v.alias) continue; const t = lvText0(id, 1); if (t && !/NaN|undefined/.test(t)) v.d = t.charAt(0).toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? '' : '.'); } } catch (_) {} try { for (const p of RPAS) { const v = SK[p.id]; if (!v || v.alias || RPX[p.id] || PVXT[p.id] || /[%×]/.test(v.d || '')) continue; const t = lvText0(p.id, 1); if (t && !/NaN|undefined/.test(t)) v.d = t.charAt(0).toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? '' : '.'); } } catch (_) {} } /* 28/12 : passifs de race sans chiffre dans leur texte (Surchauffe, Analyse, Servomoteurs…) : valeurs exactes au niv. 1 ; 23/12 : passifs à condition : SK.d = condition exacte au niv. 1 partout (fiche, info-bulle, Glossaire), plus seulement sur la carte */
/* 31/12 (responsable) : armes qui se manient À DEUX MAINS dans la réalité : fléau (boule au bout d'une chaîne), fronde (une main tient, l'autre arme), sarbacane (tube tenu à deux), kusarigama (faucille + chaîne) ; leurs évolutions aussi */
function reclassTwo(){ const R = new Set(['fleau', 'fronde', 'sarbacane', 'kusarigama']); for (const id in SK) { const v = SK[id]; if (!v || v.k !== 'Arme' || v.race) continue; let r = id; try { r = typeof wRoot === 'function' ? wRoot(id) : id; } catch (_) {} if (R.has(id) || R.has(v.evo) || R.has(r)) v.two = true; } }
/* 02/01 : les textes de ces tables (formes, maîtrises, évolutions) disaient « +1 Force » (échelle du moteur) : l'affichage est ×10 (« +10 Force ») comme la fiche */
(function x10Txt(){ const re = /([+−-])(\d+)(?= (?:Force|Agilité|Vitesse|Magie)\b)/g; const fix = o => { if (!o || typeof o !== 'object') return; for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'string') { if (re.test(v)) { re.lastIndex = 0; o[k] = v.replace(re, (m, sg, n) => sg + (+n*10)); } re.lastIndex = 0; } else fix(v); } }; try { [QEVO, WPROF, GRM, PFORM].forEach(fix); } catch (_) {} })();
function bootGame(){ archDedupe(); descExact(); reclassTwo(); applyWico(); window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {}); } /* 21/12 : appelé à la FIN du dernier script (js/85) : avant, start() tournait ici, au milieu de js/80, et une récompense de niveau en attente plantait (ultOk, XCLS… pas encore initialisés) : panneau vide */
setTimeout(sharedFightOpen, 900);
const nvAnn = () => { try { if (document.body.classList.contains('fighting') || document.body.classList.contains('foes') || !ovEl.hidden) { setTimeout(nvAnn, 4000); return; } if (st.roster && st.roster.some(b => raceOf(b) === 'humain') && !st.nvSys) { st.nvSys = 1; save(); toast('🆕 Humains : les armes tombent des combats, 11 cartes actives (sorts et compétences martiales mélangés), cartes qui montent de niveau. Voir Règles.'); } } catch (e) {} }; /* 31/12 : annonce retirée (elle recouvrait l'écran des nouveaux joueurs) */ /* 30/12 : annonce unique du nouveau système (test des combats de l’écurie) */
setTimeout(() => { if (st.online && st.online.pseudo && st.roster.length) onlinePublish().catch(() => {}); }, 4000);

// ================== AMIS EN DIRECT : invitation par canal temps réel (Supabase Realtime, diffusion) ==================
// Chaque joueur publié écoute un canal à son nom ; inviter un ami = lui écrire sur le sien. Rien n'est stocké. Le combat est le même des deux côtés (équipes + graine échangées), amical : ni XP, ni jeton.
const LIVE = { ws:null, up:false, ref:0, hb:0, joined:new Set(), pend:new Map(), tries:0, uid:'', rt:0, wait:null, inv:null, recent:[] };
const liveTopic = u => 'realtime:cogneurs-inv-' + String(u).replace(/[^0-9a-f-]/gi, '');
const liveOn = () => !!(st && st.online && st.online.pseudo) && st.live !== false;
const liveSend = (topic, event, payload) => { try { if (LIVE.ws && LIVE.ws.readyState === 1) { LIVE.ws.send(JSON.stringify({ topic, event, payload, ref:String(++LIVE.ref) })); return true; } } catch (_) {} return false; };
const liveJoin = topic => { if (LIVE.joined.has(topic)) return; LIVE.joined.add(topic); liveSend(topic, 'phx_join', { config:{ broadcast:{ self:false, ack:false }, presence:{ key:'' }, postgres_changes:[], private:false }, access_token:LIVE.at }); };
function liveTell(uid, event, payload){ // écrit sur le canal d'un autre joueur (on le rejoint d'abord)
  if (uid === LBOT.u) return botRecv(event, payload);
  const t = liveTopic(uid), go = () => liveSend(t, 'broadcast', { type:'broadcast', event, payload });
  if (LIVE.pend.has(t) === false && LIVE.joined.has(t) && LIVE.ready && LIVE.ready.has(t)) return go();
  (LIVE.pend.get(t) || LIVE.pend.set(t, []).get(t)).push(go); liveJoin(t); return true;
}
async function liveStart(){
  if (!liveOn() || LIVE.ws || typeof WebSocket === 'undefined') return; let S; try { S = await sbSession(); } catch (e) { LIVE.why = 'compte : ' + String((e && e.message) || e).slice(0, 60); return liveRetry(); }
  if (!liveOn() || LIVE.ws) return; let ws; try { ws = new WebSocket(SB.url.replace(/^https/, 'wss') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(SB.key) + '&vsn=1.0.0'); } catch (e) { LIVE.why = 'socket : ' + String((e && e.message) || e).slice(0, 60); return liveRetry(); }
  LIVE.ws = ws; LIVE.uid = S.uid; LIVE.at = S.at; LIVE.ready = new Set(); LIVE.joined = new Set(); LIVE.pend = new Map();
  const end = () => { if (LIVE.ws !== ws) return; clearInterval(LIVE.hb); LIVE.ws = null; LIVE.up = false; liveRetry(); };
  ws.onopen = () => { liveJoin(liveTopic(S.uid)); LIVE.hb = setInterval(() => liveSend('phoenix', 'heartbeat', {}), 25000); };
  ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (_) { return; } if (!m || typeof m !== 'object') return;
    if (m.event === 'phx_reply' && m.payload && m.payload.status && m.payload.status !== 'ok' && m.topic === liveTopic(S.uid)) { const r = m.payload.response || {}; LIVE.why = 'canal refusé : ' + String(r.reason || r.message || JSON.stringify(r)).slice(0, 80); }
    if (m.event === 'phx_reply' && m.payload && m.payload.status === 'ok' && m.topic) { if (m.topic === liveTopic(S.uid)) LIVE.why = ''; LIVE.ready.add(m.topic); if (m.topic === liveTopic(S.uid)) { LIVE.up = true; LIVE.tries = 0; } const q = LIVE.pend.get(m.topic); if (q) { LIVE.pend.delete(m.topic); q.forEach(f => f()); } return; }
    if (m.event === 'broadcast' && m.payload && typeof m.payload.event === 'string' && m.topic === liveTopic(S.uid)) { try { liveRecv(m.payload.event, m.payload.payload || {}); } catch (e) { console.warn('live', e); } } };
  ws.onclose = ev => { if (!LIVE.up && !LIVE.why) LIVE.why = 'connexion fermée (code ' + (ev && ev.code) + ')'; end(); }; ws.onerror = () => { if (!LIVE.why) LIVE.why = 'réseau bloqué ou serveur injoignable'; end(); };
}
function liveRetry(){ if (!liveOn()) return; clearTimeout(LIVE.rt); LIVE.rt = setTimeout(liveStart, Math.min(60000, 5000*Math.pow(2, Math.min(4, LIVE.tries++)))); }
function liveStop(){ clearTimeout(LIVE.rt); clearInterval(LIVE.hb); const w = LIVE.ws; LIVE.ws = null; LIVE.up = false; if (w) { try { w.close(); } catch (_) {} } }
const liveBack = () => { closeOv(); try { refresh(); } catch (_) {} };
const liveTeam = (mode, n, pk) => { const T = top5(st.roster); if (pk && (mode === 'solo' || mode === 'exp' || mode === 'trv') && st.roster.includes(pk)) return [snapOf(pk)]; return (mode === 'melee' ? T.slice(0, n).sort((a, b) => maxHp(a) - maxHp(b)) : mode === 'solo' || mode === 'exp' || mode === 'trv' ? T.slice(0, 1) : T.slice(0, n).sort((a, b) => a.lvl - b.lvl)).map(snapOf); };
const liveNeed = m => m === 'melee' ? 5 : m === 'relais' ? 2 : 1;
function liveBar(html, wire){ let el = document.getElementById('livebar'); if (!el) { el = document.createElement('div'); el.id = 'livebar'; el.setAttribute('role', 'alert'); document.body.appendChild(el); } el.innerHTML = html; el.hidden = false; if (wire) wire(el); }
const liveBarOff = () => { const el = document.getElementById('livebar'); if (el) el.hidden = true; };
// ---- côté invitant ----
// ---- SALON D'ATTENTE (15/12) : les deux joueurs voient leur cogneur et celui du compagnon ; un anneau tourne autour de celui qu'on attend ; quand il arrive, son portrait s'allume puis la partie se lance ----
// 15/12 : vitesse imposée en direct (les deux écrans au même rythme : ni ×1/×4 ni « Passer »)
const LIVEV = { s:2 }; let LIVEX = false;
function liveSpd(on){ LIVEX = !!on; if (on) { baseSpeed = LIVEV.s; speed = LIVEV.s; skipNow = false; spdBtn.textContent = '×' + LIVEV.s; spdBtn.classList.add('lk'); spdBtn.setAttribute('aria-label', `Vitesse des combats ×${LIVEV.s}, imposée en direct`); skipBtn.classList.add('lk'); } else applySpd(); }
// 15/12 : choix du cogneur engagé (duel 1 contre 1, expédition) ; le plus fort est proposé en premier
function livePick(mode, title, sub, cb, onCancel, op = {}){
  const tkp = mode === 'trv' ? 't' : mode === 'exp' ? 'x' : null, T = (op.pool || st.roster.filter(b => b && !b.inDun && (!tkp || atkN(tkp, b)))).slice().sort((a, b) => b.lvl - a.lvl || (b.w || 0) - (a.w || 0)); if (!T.length) { toast(atkNo(tkp)); return onCancel && onCancel(); } if (T.length < 2 && !op.pool) return cb(T[0]);
  const t5 = top5(st.roster)[0], best = op.star === false ? null : T.includes(t5) ? t5 : T[0], [ic] = op.ic ? [op.ic] : FMODE[mode] || ['📡'];
  openOv(`<div class="lpick"><h2 id="ovt" class="lbh"><span aria-hidden="true">${ic}</span> ${esc(title)}</h2><p class="lbsub small dim">${sub}</p>
    <div class="lpgrid">${T.map((b, i) => `<button type="button" class="lpc${b === best ? ' on' : ''}" data-lp="${i}" aria-label="${esc(b.name)}, niveau ${b.lvl}${b === best ? ', ton plus fort' : ''}">${b === best ? '<span class="lptag">★ Le plus fort</span>': ''}<canvas class="lpcv" width="96" height="108" aria-hidden="true"></canvas><b>${esc(b.name)}</b><small>${(RACES[b.race] || RACES.humain).i} niv. ${b.lvl}${op.sub && op.sub(b) ? ' · ' + op.sub(b) : ''}${mode === 'trv' || mode === 'exp' ? ' · <span class="lpsh" title="Tes éclats de forge">✨ ' + (st.sh || 0) + '</span>' : ''}</small></button>`).join('')}</div>
    <div class="row lbbt"><button type="button" id="lpx">Annuler</button></div></div>`, { esc:() => onCancel && onCancel() });
  ovc.querySelectorAll('.lpc').forEach(bt => { try { portrait(bt.querySelector('.lpcv'), T[+bt.dataset.lp], 0.5); } catch (_) {} bt.addEventListener('click', () => cb(T[+bt.dataset.lp])); });
  ovc.querySelector('#lpx').addEventListener('click', () => onCancel && onCancel()); (ovc.querySelector('.lpc.on') || ovc.querySelector('.lpc')).focus(); if (op.pool && !best) ovc.querySelector('.lpc').classList.add('on');
}
function liveLobby(o){ // o : { mode, me (cogneur), mn (nom de l'ami), mate (cogneur de l'ami, facultatif), st:'wait'|'join', secs, onCancel }
  const coop = o.mode === 'exp' || o.mode === 'trv', [ic] = FMODE[o.mode] || ['📡'], one = (b, nm, who, k) => `<div class="lbc ${k}">${k === 'mate' ? '<span class="lbspin" aria-hidden="true"></span><span class="lbok" aria-hidden="true">✓</span>' : ''}<canvas class="lbcv" width="132" height="150" aria-hidden="true"></canvas><b class="lbn">${esc(b ? b.name : nm)}</b><small class="lbw">${b ? 'niv. ' + b.lvl + ' · ' : ''}${esc(who)}</small>${k === 'mate' ? '<span class="lbt" aria-hidden="true"></span>' : ''}</div>`;
  openOv(`<div class="lobby" data-st="${o.st}"><h2 id="ovt" class="lbh"><span aria-hidden="true">${ic}</span> ${esc(fmName(o.mode, o.n || 1))}</h2><p class="lbsub small dim">📡 En direct avec <b>${esc(o.mn)}</b>${coop ? ' · coopération' : ' · amical'}</p>
    <div class="lbrow">${one(o.me, '', 'Toi', 'me')}<span class="lblk" aria-hidden="true">${coop ? '🤝' : 'VS'}</span>${one(o.mate, o.mn, o.mate ? o.mn : 'Ton ami', 'mate')}</div>
    <p class="lbst" role="status" aria-live="polite"><span class="lbtx"></span><span class="lbdots" aria-hidden="true"><i></i><i></i><i></i></span></p><p class="lbhint small dim"></p>
    <div class="row lbbt"><button type="button" id="lbx">Annuler</button></div></div>`, { esc:() => o.onCancel && o.onCancel() });
  const root = ovc.querySelector('.lobby'), cvs = root.querySelectorAll('.lbcv'); try { if (o.me) portrait(cvs[0], o.me, 0.62); if (o.mate) portrait(cvs[1], o.mate, 0.62); else cvs[1].replaceWith(Object.assign(document.createElement('span'), { className:'lbq', textContent:'?' })); } catch (_) {}
  let left = o.secs || 45, iv = 0; const tx = root.querySelector('.lbtx'), tt = root.querySelector('.lbt'), hi = root.querySelector('.lbhint'), bx = root.querySelector('#lbx');
  bx.addEventListener('click', () => { clearInterval(iv); o.onCancel && o.onCancel(); }); bx.focus();
  const tick = () => { tt.textContent = left > 0 && root.dataset.st === 'wait' ? '⏱ ' + left + ' s' : ''; };
  const api = { set(stt, msg, hint, secs){ if (!root.isConnected) return; root.dataset.st = stt; tx.textContent = msg; hi.textContent = hint || ''; if (secs != null) left = secs; tick(); if (stt === 'join' || stt === 'end') { clearInterval(iv); bx.textContent = stt === 'end' ? '← Retour' : 'Annuler'; bx.hidden = stt === 'join'; } },
    alive:() => root.isConnected,
    mate(b){ if (!b || !root.isConnected) return; const c = root.querySelector('.lbc.mate'); let cv = c.querySelector('.lbcv'); if (!cv) { cv = Object.assign(document.createElement('canvas'), { className:'lbcv', width:132, height:150 }); cv.setAttribute('aria-hidden', 'true'); c.querySelector('.lbq').replaceWith(cv); } try { portrait(cv, b, 0.62); } catch (_) {} c.querySelector('.lbn').textContent = b.name; c.querySelector('.lbw').textContent = 'niv. ' + b.lvl + ' · ' + o.mn; },
    close(){ clearInterval(iv); } };
  iv = setInterval(() => { if (!root.isConnected) return clearInterval(iv); if (left > 0) left--; tick(); }, 1000);
  return api;
}
const LBGO = 1300; // temps pendant lequel « X est là ! » s'affiche avant le lancement
function expTierPick(b, F, cb, onCancel){
  const R = st.expR || {}, sel = EXPT.reduce((a, lv, i) => expTOk(i, b, F.team) && (lv <= (b.lvl || 1) || !i) ? i : a, 0); // présélection : le palier ouvert « à ta mesure » le plus haut
  openOv(`<div class="xtp"><h2 id="ovt" class="lbh"><span aria-hidden="true">🧭</span> Choisis le palier</h2><p class="lbsub small dim">${F.team ? `<b>${F.team} contre ${F.team}</b> : ${F.names.map(esc).join(', ')} · 🧭 1 jeton d’aventure` : `${esc(b.name)} (niv. ${b.lvl}) ${F.solo ? `part <b>seul</b> · 🧭 1 jeton d’aventure` : `part avec <b>${esc(F.p)}</b>`}`} · adversaires plus forts à chaque vague, ${F.solo && !F.team ? 'gardien' : 'gardiens'} à la 10ᵉ</p>
    <div class="xtl">${EXPT.map((lv, i) => { const ok = expTOk(i, b, F.team), w = R[expRk(i, F.team)] || 0, gap = (b.lvl || 1) - lv, tag = !ok ? (expUnl(i, F.team) ? `🔒 niv. ${lv - 5}` : `🔒 Finis le palier ${i}`) : gap >= 10 ? 'Facile' : gap >= 0 ? 'À ta mesure' : 'Difficile';
      return `<button type="button" class="xtc${i === sel ? ' on' : ''}${w >= EXPN ? ' done' : ''}" data-xt="${i}"${ok ? '' : ' disabled'} aria-label="Palier ${i + 1}, niveau conseillé ${lv}${ok ? '' : ', verrouillé'}"><span class="xtn">${expIsAb(i) ? '🌀' : i + 1}</span><span class="xtt"><b>${expIsAb(i) ? 'Abîme' : 'Palier ' + (i + 1)}</b><small>Conseillé : niv. ${lv} · ✨ ${F.solo ? Math.ceil((2 + Math.floor(lv/15))*EXPS.sh) : 2 + Math.floor(lv/15)} / vague${expIsAb(i) ? ' ×1,5' : ''}</small>${w ? `<span class="xtb" aria-hidden="true"><i style="width:${Math.round(w/EXPN*100)}%"></i></span><small>Record ${w}/${EXPN}</small>` : ''}</span><span class="xtg ${!ok ? 'lk' : gap >= 10 ? 'ez' : gap >= 0 ? 'ok' : 'hd'}">${w >= EXPN ? '✓ ' : ''}${tag}</span></button>`; }).join('')}</div>
    <div class="row lbbt"><button type="button" id="xtx">Annuler</button></div></div>`, { esc:() => onCancel && onCancel() });
  ovc.querySelectorAll('[data-xt]').forEach(bt => bt.addEventListener('click', () => cb(+bt.dataset.xt))); ovc.querySelector('#xtx').addEventListener('click', () => onCancel && onCancel());
  const on = ovc.querySelector('.xtc.on'); if (on) { const l = ovc.querySelector('.xtl'); l.scrollTop = Math.max(0, on.offsetTop - l.offsetTop - l.clientHeight/2 + on.offsetHeight/2); on.focus({ preventScroll:true }); }
}
function liveInvite(F, mode, back, pk, xt, xc){ const nb = () => back && back.ds ? back() : openFriend(F.p, back);
  { const tk = mode === 'trv' ? 't' : mode === 'exp' ? 'x' : null; if (tk && (pk ? !atkN(tk, pk) : !atkAny(tk))) { toast(atkNo(tk, pk)); return; } }
  if (mode === 'trv' && (st.tw || TWD.cur)) { toast('Une Traversée à deux est déjà en cours : reprends-la d’abord.'); return; }
  if (mode === 'exp' && xt != null && !xc && liveUp(F) && F && F.u) { const b = pk || top5(st.roster)[0]; if (b) return expClsPick([b], c => liveInvite(F, mode, back, b, xt, c ? c[0] : '-'), nb, `Duo avec <b>${esc(F.p)}</b> : choisis ta classe (vos classes se complètent) ou 🎲 Libre.`); }
  if (mode === 'exp' && xt == null && liveUp(F) && F && F.u && (pk || st.roster.filter(b => !b.inDun).length <= 1)) { const b = pk || top5(st.roster)[0]; if (b) return expTierPick(b, F, t => liveInvite(F, mode, back, b, t), nb); }
  if (!pk && liveUp(F) && F && F.u && (mode === 'solo' || mode === 'exp' || mode === 'trv') && st.roster.filter(b => !b.inDun).length > 1) return livePick(mode, fmName(mode, 1), `Qui part avec <b>${esc(F.p)}</b> ?`, b => liveInvite(F, mode, back, b, xt), nb);
  if (mode === 'trv' && !xc && liveUp(F) && F && F.u && typeof trvCls === 'function') { const b = pk || top5(st.roster)[0]; if (b) return expClsPick([b], c => liveInvite(F, mode, back, b, xt, c ? c[0] : '-'), nb, `Traversée avec <b>${esc(F.p)}</b> : ta classe ou 🎲 Libre.`, st.trvXc ? [st.trvXc] : null); }
  if (!liveUp(F) || !F || !F.u || !FMODE[mode]) { const why = LIVE.why ? ` (${LIVE.why})` : ''; try { liveStart(); } catch (_) {} /* 18/12 : raison de la panne + nouvelle tentative de connexion (conseil UX) */ if (mode === 'exp' || mode === 'trv') { toast('📡 Pas de connexion en direct' + why + '. Reconnexion en cours : retouche l’ami dans quelques secondes.'); return; } toast('Connexion en direct indisponible' + why + ' : défi différé.'); return friendDuel(mode, F, back); }
  const nA = top5(st.roster).length; if (nA < liveNeed(mode)) { toast(`Il te faut ${liveNeed(mode)} cogneurs pour ce format.`); return; }
  if (LIVE.wait) clearTimeout(LIVE.wait.tm); const W = LIVE.wait = { id:Math.random().toString(36).slice(2, 12), mode, F, back, sd:fSeed(), pk, xt, xc, mn:(mode === 'exp' || mode === 'trv' || mode === 'solo') && manOn() ? 1 : 0, rk:mode === 'trv' && typeof twRkInv === 'function' ? twRkInv() : undefined };
  const stop = () => { if (LIVE.wait === W) { clearTimeout(W.tm); LIVE.wait = null; } };
  const meB = pk || top5(st.roster)[0], mateB = F.T && F.T[0] ? F.T[0] : null;
  const L = W.lb = liveLobby({ mode, n:Math.min(nA, 5), me:meB, mn:F.p, mate:mateB, st:'wait', secs:60, onCancel:() => { if (LIVE.wait === W) liveTell(F.u, 'cancel', { id:W.id }); stop(); nb(); } });
  L.set('wait', `En attente de ${F.p}`, 'Son jeu doit être ouvert : l’invitation y arrive tout de suite.');
  liveTell(F.u, 'invite', { id:W.id, v:APP_VER.v, from:(st.online && st.online.pseudo) || '', fu:LIVE.uid, mode, n:nA, sd:W.sd, pv:meB ? snapOf(meB) : null, xt, xc:xcV(xc) ? xc : undefined, mn:W.mn, rk:W.rk });
  W.tm = setTimeout(() => { if (LIVE.wait !== W) return; LIVE.wait = null; if (!L.alive()) return; L.set('end', `${F.p} n’a pas répondu.`, mode === 'exp' || mode === 'trv' ? 'Réessaie quand son jeu est ouvert.' : 'Tu peux lui lancer un défi différé à la place.');
    if (mode !== 'exp' && mode !== 'trv') { const d = Object.assign(document.createElement('button'), { type:'button', className:'go', textContent:'Défi différé' }); d.addEventListener('click', () => friendDuel(mode, F, back)); ovc.querySelector('.lbbt').prepend(d); } }, 60000);
}
// ---- réception ----
function liveRecv(ev, m){
  if (ev === 'mch') return manRecv(m || {});
  if (ev === 'tact' || ev === 'tping' || ev === 'trej' || ev === 'tlog' || ev === 'tbye') return twRecv(ev, m || {});
  const ok = x => typeof x === 'string' && x.length > 0 && x.length < 60;
  if (ev === 'invite') {
    if (!ok(m.id) || !ok(m.fu) || !FMODE[m.mode] || !PSEUDO_OK.test(String(m.from || '')) || !Number.isInteger(m.sd) || !Number.isInteger(m.n)) return;
    const now = Date.now(); LIVE.recent = LIVE.recent.filter(t => now - t < 60000); if (LIVE.recent.length >= 4) return; LIVE.recent.push(now); // anti-rafale
    const no = why => liveTell(m.fu, 'decline', { id:m.id, why });
    if (m.v !== APP_VER.v) return no('version');
    if (busy || LIVE.inv || !st.roster.length || (m.mode === 'trv' && (st.tw || TWD.cur))) return no('busy');
    if ((m.mode === 'exp' || m.mode === 'trv') && !atkAny(m.mode === 'trv' ? 't' : 'x')) return no('tk');
    const nB = top5(st.roster).length, n = m.mode === 'solo' || m.mode === 'exp' || m.mode === 'trv' ? 1 : Math.min(m.n, nB); if (n < liveNeed(m.mode)) return no('team');
    const I = LIVE.inv = { id:m.id, fu:m.fu, from:m.from, mode:m.mode, sd:m.sd, n, xt:Number.isInteger(m.xt) && EXPT[m.xt] ? m.xt : null, xcA:typeof m.xc === 'string' && m.xc.length < 40 && xcV(m.xc) ? m.xc : null, rk:Number.isInteger(m.rk) ? m.rk : null, mn:m.mn === 1 && (m.mode === 'exp' || m.mode === 'trv' || m.mode === 'solo') };
    I.tm = setTimeout(() => { if (LIVE.inv === I) { LIVE.inv = null; liveBarOff(); } }, 50000);
    try { sfx('rare'); } catch (_) {}
    liveBar(`<span class="lvtx"><span>📡 <b>${esc(m.from)}</b> t’invite</span><small>${esc(fmName(m.mode, n))}${I.mn ? ' · 🎮 manuel' : ''} · ${m.mode === 'trv' ? 'carte commune contre des monstres, rapporte des éclats ✨' : m.mode === 'exp' ? (I.xt != null ? `palier ${I.xt + 1} · niveau conseillé ${EXPT[I.xt]}` : 'coopération, rapporte des éclats ✨') : 'amical, sans XP'}</small></span><span class="lvbx"><button type="button" class="go" id="lva">Accepter</button><button type="button" id="lvr">Refuser</button></span>`, el => {
      const go = pk => { if (LIVE.inv !== I) return closeOv(); if ((I.mode === 'exp' || I.mode === 'trv') && I.xcA && !I.xc) return expClsPick([pk || top5(st.roster)[0]], c => { I.xc = c[0]; go(pk); }, () => { if (LIVE.inv === I) { LIVE.inv = null; clearTimeout(I.tm); liveTell(I.fu, 'decline', { id:I.id, why:'refus' }); } closeOv(); }, I.xcA === '-' ? `Ta classe pour ${I.mode === 'trv' ? 'la Traversée' : 'l’expédition'} avec <b>${esc(I.from)}</b>, qui part en 🎲 <b>Libre</b>.` : `Ta classe pour ${I.mode === 'trv' ? 'la Traversée' : 'l’expédition'} avec <b>${esc(I.from)}</b>, qui part en ${XCLS[xcK(I.xcA)].ic} <b>${XCLS[xcK(I.xcA)].s}</b>.`, [{ tank:'heal', heal:'tank', mage:'tank' }[xcK(I.xcA)] || 'heal']);
        clearTimeout(I.tm); I.pk = pk; I.B = liveTeam(I.mode, I.n, pk); const xm = I.xt != null ? Math.min(I.xt, expTMax(pk || top5(st.roster)[0])) : undefined; const rm = I.mode === 'trv' && typeof twRkMax === 'function' ? twRkMax() : undefined; liveTell(I.fu, 'accept', { id:I.id, n:I.n, B:I.B, xc:I.xc || undefined, xm, rm });
        let pv = null; try { pv = m.pv && typeof m.pv === 'object' ? cleanFoe(m.pv) : null; } catch (_) {}
        I.lb = liveLobby({ mode:I.mode, n:I.n, me:pk || top5(st.roster)[0], mn:I.from, mate:pv, st:'wait', secs:15, onCancel:() => { if (LIVE.inv === I) { LIVE.inv = null; clearTimeout(I.tm); liveTell(I.fu, 'decline', { id:I.id, why:'refus' }); } closeOv(); } });
        I.lb.set('wait', `Connexion avec ${I.from}`, 'La partie démarre dès que son jeu répond.');
        I.tm = setTimeout(() => { if (LIVE.inv !== I) return; LIVE.inv = null; if (I.lb.alive()) I.lb.set('end', 'Connexion perdue.', `${I.from} ne répond plus (réseau ou jeu fermé).`); }, 30000); };
      el.querySelector('#lva').addEventListener('click', () => { if (LIVE.inv !== I) return; liveBarOff(); if (I.n === 1 && st.roster.filter(b => !b.inDun).length > 1) livePick(I.mode, fmName(I.mode, 1), `Qui part avec <b>${esc(I.from)}</b> ?`, go, () => { if (LIVE.inv === I) { LIVE.inv = null; clearTimeout(I.tm); liveTell(I.fu, 'decline', { id:I.id, why:'refus' }); } closeOv(); }); else go(); });
      el.querySelector('#lvr').addEventListener('click', () => { if (LIVE.inv !== I) return; clearTimeout(I.tm); LIVE.inv = null; liveBarOff(); no('refus'); }); });
  } else if (ev === 'accept') {
    const W = LIVE.wait; if (!W || m.id !== W.id || !Array.isArray(m.B) || !Number.isInteger(m.n) || m.n < 1 || m.n > 5 || m.B.length !== m.n) return; LIVE.wait = null; clearTimeout(W.tm);
    const A = liveTeam(W.mode, m.n, W.pk); if (A.length !== m.n) return; const xl = W.xt != null && Number.isInteger(m.xm) && m.xm >= 0 && m.xm < W.xt; if (xl) W.xt = m.xm; const rkl = W.mode === 'trv' && typeof twRkGo === 'function' && twRkGo(W.rk, m.rm) < (W.rk || 1); if (W.mode === 'trv' && typeof twRkGo === 'function') W.rk = twRkGo(W.rk, m.rm); liveTell(W.F.u, 'go', { id:W.id, A, xt:W.xt, rk:W.rk }); { const gp = { id:W.id, A, xt:W.xt, rk:W.rk }, fu = W.F.u; clearTimeout(LIVE.goT); LIVE.goId = W.id; LIVE.goT = setTimeout(() => { if (LIVE.goId === gp.id) { try { liveTell(fu, 'go', gp); } catch (_) {} } }, 2500); } /* 21/12 : renvoi unique de `go` si l'ami n'a pas accusé réception */
    if (W.lb && W.lb.alive()) { try { W.lb.mate(cleanFoe(m.B[0])); } catch (_) {} W.lb.set('join', `${W.F.p} est là ! Lancement…`, xl ? `Palier ${W.xt + 1} : le plus haut que vous avez débloqué tous les deux.` : rkl ? `Rang ${W.rk} : le plus haut que vous avez débloqué tous les deux.` : ''); }
    setTimeout(() => { if (W.lb) W.lb.close(); if (W.mode === 'trv') return twStart({ id:W.id, sd:W.sd, A, B:m.B.slice(0, 1), me:0, other:W.F.u, pName:W.F.p, pk:W.pk, rk:W.rk, man:W.mn, cls:W.xc ? [W.xc, xcV(m.xc) ? m.xc : '-'] : undefined }); 
      friendDuel(W.mode, { p:W.F.p, T:[] }, W.back || liveBack, { sd:W.sd, A, B:m.B.slice(0, 5), m:W.mode, me:0, live:true, man:W.mn, id:W.id, other:W.F.u }); }, LBGO);
  } else if (ev === 'ack') {
    if (m.id === LIVE.goId) { clearTimeout(LIVE.goT); LIVE.goId = null; }
  } else if (ev === 'go') {
    const I = LIVE.inv; if (!I || m.id !== I.id || !Array.isArray(m.A) || m.A.length !== I.n || !I.B) return; try { liveTell(I.fu, 'ack', { id:I.id }); } catch (_) {} LIVE.inv = null; clearTimeout(I.tm); liveBarOff(); if (I.xt != null && Number.isInteger(m.xt) && m.xt >= 0 && m.xt <= I.xt) I.xt = m.xt;
    if (I.lb && I.lb.alive()) I.lb.set('join', `${I.from} est là ! Lancement…`, '');
    return setTimeout(() => { if (I.lb) I.lb.close(); if (I.mode === 'trv') return twStart({ id:I.id, sd:I.sd, A:m.A.slice(0, 1), B:I.B, me:1, other:I.fu, pName:I.from, pk:I.pk, man:I.mn, rk:typeof twRkGo === 'function' ? twRkGo(m.rk, twRkMax()) : undefined, cls:I.xcA ? [I.xcA, I.xc || '-'] : undefined }); 
    friendDuel(I.mode, { p:I.from, T:[] }, liveBack, { sd:I.sd, A:m.A.slice(0, 5), B:I.B, m:I.mode, me:1, live:true, man:I.mn, id:I.id, other:I.fu }); }, LBGO);
  } else if (ev === 'xpick') {
    const E = EXP.cur; if (!E || m.id !== E.id || !Number.isInteger(m.k) || m.k < -4 || m.k > EXPN) return; const v = { c:Number.isInteger(m.c) ? m.c : 0, sig:typeof m.sig === 'string' ? m.sig.slice(0, 300) : null }; E.picks[m.k] = v; if (E.wake && E.wk === m.k) E.wake(v);
  } else if (ev === 'cancel') {
    const I = LIVE.inv; if (!I || m.id !== I.id) return; LIVE.inv = null; clearTimeout(I.tm); liveBarOff(); if (I.lb && I.lb.alive()) I.lb.set('end', `${I.from} a annulé.`, '');
  } else if (ev === 'decline') {
    const W = LIVE.wait; if (!W || m.id !== W.id) return; LIVE.wait = null; clearTimeout(W.tm); const F = W.F, why = { version:'n’a pas la même version du jeu', busy:'est occupé', team:'n’a pas assez de cogneurs pour ce format', tk:'n’a plus de jeton de duo 🤝', refus:'a refusé' }[m.why] || 'est indisponible';
    if (W.lb && W.lb.alive()) { W.lb.set('end', `${F.p} ${why}.`, m.why === 'version' ? 'Rechargez tous les deux le jeu pour avoir la même version.' : ''); if (!(m.why === 'refus' || m.why === 'version' || W.mode === 'exp' || W.mode === 'trv')) { const d = Object.assign(document.createElement('button'), { type:'button', className:'go', textContent:'Défi différé' }); d.addEventListener('click', () => friendDuel(W.mode, F, W.back)); ovc.querySelector('.lbbt').prepend(d); } return; }
    openOv(`<h2 id="ovt">📡 ${esc(F.p)}</h2><p>${esc(F.p)} ${why}.</p><div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">${m.why === 'refus' || m.why === 'version' || W.mode === 'exp' || W.mode === 'trv' ? '' : '<button type="button" class="go" id="lvd">Défi différé</button>'}<button type="button" id="lvx">← Retour</button></div>`, { esc:() => openFriend(F.p, W.back) });
    ovc.querySelector('#lvx').addEventListener('click', () => openFriend(F.p, W.back)); const d = ovc.querySelector('#lvd'); if (d) d.addEventListener('click', () => friendDuel(W.mode, F, W.back));
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && liveOn() && !LIVE.ws) { LIVE.tries = 0; liveStart(); } });
setTimeout(() => { try { liveStart(); } catch (_) {} }, 4000);
// ---- EXPÉDITION À DEUX (coopération en direct, 15/12) : vos deux meilleurs cogneurs côte à côte contre 10 vagues de mêlée ; entre deux vagues, chacun choisit UNE carte temporaire (pour l'expédition seulement). Les deux jeux calculent la même chose (même graine) ; seul le choix de chacun circule (événement « xpick »), avec une empreinte du résultat pour détecter une désynchronisation. ----
const EXPN = 10, EXPPOOL = ['hercule', 'arcane', 'felin', 'vif', 'colosse', 'pierre', 'vampire', 'rage', 'hargne', 'souffle', 'aiguise', 'acro', 'contre', 'second', 'premier', 'phenix', 'sang', 'maitre', 'pyro', 'immortel']; // 16/12 : 21 cartes (avant 15 : réserve épuisée en fin d'expédition pour un cogneur riche en passifs)
const EXP = { cur:null };
// 15/12 : COMBO DE DUO, selon la famille dominante de chaque cogneur (specPts : armes / sorts / familiers, ≥ 45 % des points, sinon « polyvalent ») ; une carte offerte à chacun pour toute l'expédition
const EXPCB = { ww:['⚔️', 'Assaut croisé', 'Deux lames : +20 % de dégâts pour les deux.', 'hargne', 'hargne'], ss:['🔮', 'Cercle arcanique', 'Deux mages : Magie ×1,5 pour les deux.', 'arcane', 'arcane'], pp:['🐾', 'Grande meute', 'Deux dresseurs : Vitesse ×1,5, les familiers suivent.', 'vif', 'vif'],
  ws:['🛡️', 'Garde du mage', 'Le guerrier riposte, le mage encaisse mieux.', 'contre', 'pierre'], wp:['🏹', 'Chasse à deux', 'Critiques +20 % pour les deux.', 'aiguise', 'aiguise'], sp:['🌿', 'Esprits de la forêt', 'Chacun récupère 7 % de sa vie à chaque tour.', 'souffle', 'souffle'], x:['🤝', 'Esprit d’équipe', 'Chacun récupère 7 % de sa vie à chaque tour.', 'souffle', 'souffle'] };
const expFam = f => { const p = specPts(f), t = p.w + p.s + p.p; if (!t) return 'x'; const k = ['w', 's', 'p'].sort((a, b) => p[b] - p[a])[0]; return p[k]/t >= 0.45 ? k : 'x'; };
function expCombo(T){ const a = expFam(T[0]), b = expFam(T[1]), ord = 'wsp', sw = ord.indexOf(a) > ord.indexOf(b), k = a === 'x' || b === 'x' ? 'x' : sw ? b + a : a + b, [ic, n, d, c0, c1] = EXPCB[k] || EXPCB.x, c = sw && k !== 'x' ? [c1, c0] : [c0, c1];
  return { k, ic, n, d, c:c.map((id, i) => SK[id] && !T[i].sk.includes(id) && !T[i].sk.some(x => SK[x] && SK[x].alias === id) ? id : null) }; }
const EXPC = { on:true, base:true }; // base : adversaires calibrés sur le duo SANS ses cartes temporaires (avant : avec → les cartes choisies ne servaient presque à rien)
const EXPK = { f:0.8 }; const expLv = (L, k) => Math.max(1, Math.round(L*EXPK.f)); // niveau de départ des adversaires, ajusté ensuite par calibrate (qui ne sait affaiblir que jusqu'à ×0,5)
const EXPP = { a:0.93, s:0.03, b:0.08 }; // chance (en un contre un) du cogneur face à chaque adversaire de la vague k : a − s·(k − 1) ; mêmes calculs des deux côtés (graine commune)
// 15/12 : PALIERS d'expédition (comme les donjons) : adversaires à niveau FIXE selon le palier et la vague (plus de calibrage sur le duo : la force du duo et ses cartes comptent vraiment)
const EXPT = [5, 10, 15, 20, 30, 40, 50, 60, 75, 90, 100], EXPF = { a:null, t:[0.9, 0.87, 0.85, 0.73, 0.78, 0.84, 0.76, 0.69, 0.63, 0.58, 0.55], s:0.03, g:0.08 }; // niveau conseillé ; niveau des adversaires = conseillé × (t[palier] + s·(k − 1)), gardiens + g ; t mesuré au banc (bench/exp.js, duo « hasard » au niveau conseillé, cartes au hasard) pour ≈ 50 % de réussite (les rivaux bruts sont relativement plus forts à haut niveau)
const expTLv = (xt, k) => Math.max(1, Math.round(EXPT[xt]*((EXPF.a != null ? EXPF.a : EXPF.t[xt]) + EXPF.s*(k - 1) + (k === EXPN ? EXPF.g : 0))));
const expRk = (xt, tm) => tm ? 't' + tm + ':' + xt : xt;
const expUnl = (xt, tm) => xt === 0 || ((st.expR || {})[expRk(xt - 1, tm)] || 0) >= EXPN; // paliers dans l'ordre : finir le précédent (10/10) ouvre le suivant
const expTLvOk = (xt, b) => !!b && (b.lvl || 1) >= EXPT[xt] - 5; // et 5 niveaux avant le niveau conseillé
const expTOk = (xt, b, tm) => expTLvOk(xt, b) && expUnl(xt, tm);
const expTMax = (b, tm) => EXPT.reduce((a, _, i) => expTOk(i, b, tm) ? i : a, 0);
function expFoes(sd, k, L, T, xt, nf = 2){ const o = Math.random; Math.random = seeded(hash(sd + ':xw' + k)); try { if (xt != null && EXPT[xt]) return Array.from({ length:nf }, () => makeRival(Math.max(1, Math.round(expTLv(xt, k)*(nf === 1 ? (Array.isArray(EXPS.lv) ? EXPS.lv[xt] : EXPS.lv) : 1))), 'humain')); return Array.from({ length:2 }, (_, j) => { const r = makeRival(expLv(L, k), 'humain'); return T ? calibrate(T[j % T.length], r, Math.max(0.2, EXPP.a - EXPP.s*(k - 1) - (k === EXPN ? EXPP.b : 0))) : r; }); } finally { Math.random = o; } }
function expOffers(sd, k, i, f){ const o = Math.random; Math.random = seeded(hash(sd + ':xo' + k + ':' + i)); try { const P = EXPPOOL.filter(id => SK[id] && !f.sk.includes(id) && !f.sk.some(x => SK[x] && SK[x].alias === id)); for (let j = P.length - 1; j > 0; j--) { const r = Math.floor(Math.random()*(j + 1)); [P[j], P[r]] = [P[r], P[j]]; } return P.slice(0, 3); } finally { Math.random = o; } }
const expSig = evs => { const e = evs.at(-1); return (e.win === 0 ? 'w' : 'l') + ':' + (e.hpa || []).map(h => Math.round(h)).join(','); };
function expWait(E, k, nmo){
  return new Promise(res => { if (E.picks[k]) return res(E.picks[k]); E.wk = k; let left = 90; const tick = () => { const el = ovc.querySelector('#xpw'); if (el) el.textContent = left + ' s'; };
    openOv(`<h2 id="ovt">🧭 ${k <= 0 ? 'Départ' : `Vague ${k}/${EXPN} gagnée`}</h2><p>En attente du choix de <b>${esc(nmo)}</b>… <span class="small dim" id="xpw">90 s</span></p>`, { esc:() => {} });
    const iv = setInterval(() => { left--; tick(); if (left <= 0) { clearInterval(iv); E.wake = null; res({ c:0, sig:null, late:true }); } }, 1000);
    E.wake = v => { clearInterval(iv); E.wake = null; res(v); }; });
}
// 17/12 : un cogneur 🎲 Libre dans une équipe à classes choisit d'abord son arme parmi 3 (la classe reçoit la sienne d'office), puis 3 cartes comme les autres
// h = 1 : 2e main (si la 1re arme est à une main) : 3 armes à une main ou un bouclier ; rien si les mains sont pleines
function expWOffs(c, h = 0){ if (h && handsUsed(c) !== 1) return []; const ok = id => SK[id] && !SK[id].evo && !SK[id].dun && !/^x_/.test(id) && !c.sk.includes(id) && !blocked(c, id) && (h ? handsOf(id) === 1 : isWpn(id) && !isShield(id));
  const W = racePool(raceOf(c)).filter(ok), L = []; if (h) { const sh = [raceOf(c) === 'humain' ? 'bouclier' : 'x_' + raceOf(c) + '_c00', 'bouclier'].find(id => SK[id] && isShield(id) && !c.sk.includes(id)); if (sh && !W.includes(sh)) W.push(sh); }
  if (!h && c.__xl) { const tk = P => { const Q = P.filter(id => !L.some(o => o.id === id)); if (Q.length) L.push({ t:'sk', id:Q[Math.floor(Math.random()*Q.length)] }); }; tk(W.filter(id => handsOf(id) === 2)); tk(W.filter(id => handsOf(id) === 1)); tk(W); return L; } /* 17/12 : 🎲 Libre d'une équipe à classes : parmi les 3 armes, au moins une à deux mains et une à une main (choix varié, toujours libre) ; ailleurs (Traversée…) inchangé */
  while (W.length && L.length < 3) L.push({ t:'sk', id:W.splice(Math.floor(Math.random()*W.length), 1)[0] }); return L; }
function expChoose(k, offs, me, nmo, cb, note, st0 = EXP0.st, who = ''){
  return new Promise(res => { const dep = k <= 0, n0 = me.sk.filter(id => SK[id] && !SK[id].inn).length + (me.xs || []).length;
    const lx = dep && !me.__xc && EXP.cur && EXP.cur.mix ? 2 : 0, wpn = lx && k === 1 - st0, wp2 = lx && k === 2 - st0;
    openOv(`<h2 id="ovt">🧭 ${wpn ? 'Départ · choisis ton arme' : wp2 ? 'Départ · ta 2ᵉ main' : dep ? `Départ · carte ${k + st0 - lx}/${st0 - lx}` : `Vague ${k}/${EXPN} gagnée !`}${who}</h2><p class="small dim xin">${dep && k === 1 - st0 ? `<b>${esc(me.name)}</b> repart de zéro. ` : ''}<b>${esc(me.name)}</b> · ${n0} carte${n0 > 1 ? 's' : ''} · valable le temps de l’expédition${note ? ' · ' + note : ''}</p>${deckHtml(me)}<div class="xchips">${me.__xc ? `<span class="xch" title="${esc((xcSt(me.__xc, raceOf(me)) || XCLS[xcK(me.__xc)]).d)}">${xcTag(me.__xc, raceOf(me))}</span>` : ''}${xRoleChip(me)}${xStyChip(me)}${cb && cb.n ? `<span class="xch xcbc" title="${esc(cb.d)}">${cb.ic} ${esc(cb.n)}</span>` : ''}</div>${EXP.cur && EXP.cur.pan ? `<details class="xpdet"><summary class="small dim">🃏 Cartes du duo</summary><div class="xpan xpov">${EXP.cur.pan()}</div></details>` : ''}<div class="lvx">${n0 ? `<details class="lvdet"><summary class="small dim">🃏 Cartes de l’expédition (${n0})</summary>${cardsBox(me)}</details>` : ''}${offs.map((o, j) => o.t === 'xs' ? xsCardHtml(me, o, j) : cardHtml(me, o, j).replace('data-o="', 'data-xp="').replace('<span class="k">', '<span class="k">' + xRoleTag(xRole(o)))).join('')}</div>`, { esc:() => {} });
    { const xo = ovc.querySelector('.xpov'); if (xo && EXP.cur) { xo.__T = EXP.cur.T; xpBind(xo, EXP.cur.T); } }ovc.querySelectorAll('[data-xp]').forEach(bt => bt.addEventListener('click', async () => { const j = +bt.dataset.xp; if (xPetFull(me, offs[j])) { const r = await xPetAsk(me, offs[j]); if (!r) return; res(j + 100*(petsOf(me).indexOf(r) + 1)); return; } res(j); }));
    const f = ovc.querySelector('[data-xp]'); if (f) f.focus(); });
}
/* 16/12 : DUO — panneau des choix (en haut à gauche de l'arène pendant l'expédition, et en tête de l'écran de choix) : une ligne par joueur (classe ou initiale + nom), puis les icônes de toutes ses cartes depuis le départ ; toucher une icône ouvre son détail, la retoucher le ferme */
function xpIcs(c){ return [...c.sk.filter(id => SK[id] && !SK[id].inn).map(id => ['s', id, ICO[id] || '•']), ...(c.xs || []).filter(k => XSUP[k]).map(k => ['x', k, XSUP[k].ic])]; }
function xpRowsHtml(T, order, nm){ return order.map(i => { const c = T[i], C = c.__xc && XCLS[xcK(c.__xc)], L = xpIcs(c);
  return `<div class="xprow"><span class="xpwho" title="${esc(c.name)}"><i aria-hidden="true"${C ? ` style="--xr:${XROLE[C.r][2]}"` : ''}>${C ? C.ic : esc((c.name || '?').slice(0, 1).toUpperCase())}</i><b>${esc(nm[i] || c.name)}</b></span><span class="xpics">${L.length ? L.map(([t, id, ic]) => `<button type="button" class="xpi" data-xpi="${i}:${t}:${id}" aria-label="${esc(t === 's' ? SK[id].n : XSUP[id].n)}">${ic}</button>`).join('') : '<small class="dim">aucune carte</small>'}</span></div>`; }).join('') + '<div class="xptip" hidden></div>'; }
function xpTip(T, key){ const [i, t, id] = key.split(':'), c = T[+i]; if (!c) return '';
  if (t === 'x') { const v = XSUP[id]; return v ? `<b>${v.ic} ${esc(v.n)}</b> <small class="dim">${v.at ? 'Attaque' : v.b === 'malus' ? 'Malus' : v.b === 'buff' ? 'Bonus' : 'Soutien'} · expédition</small><p>${esc(xsDesc(id, 2))}</p>` : ''; }
  const v = SK[id]; if (!v) return ''; const R = RAR[rarOf(id)] || RAR[0]; return `<b style="color:${v.c || '#ffe9b8'}">${ICO[id] || ''} ${esc(v.n)}</b> <small style="color:${R.c}">${esc(v.k || '')} · ${R.n}</small><p>${isWpn(id) ? esc(wLine(id)) + '. ' : ''}${esc(v.d || '')}</p>`; }
function xpBind(root, T){ if (!root || root.__xpb) return; root.__xpb = 1; root.addEventListener('click', e => { const bt = e.target.closest('[data-xpi]'); if (!bt || !root.contains(bt)) return; e.stopPropagation(); const tip = root.querySelector('.xptip'); if (!tip) return; const k = bt.dataset.xpi, on = bt.classList.contains('on');
  root.querySelectorAll('.xpi.on').forEach(x => x.classList.remove('on')); if (on) { tip.hidden = true; return; } bt.classList.add('on'); tip.innerHTML = xpTip(root.__T || T, k); tip.hidden = false; }); }
function xpPanel(T, order, nm){ let el = document.getElementById('xpan'); if (!T) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'xpan'; el.className = 'xpan'; el.setAttribute('aria-label', 'Cartes du duo'); cv.parentElement.appendChild(el); }
  el.__T = T; const n = order.map(i => xpIcs(T[i]).length).join(' · '); el.classList.toggle('open', XPOPEN);
  el.innerHTML = `<button type="button" class="xptg" aria-expanded="${XPOPEN}"><span aria-hidden="true">🃏</span> <b>Cartes</b> <small>${n}</small><span class="xpch" aria-hidden="true">›</span></button><div class="xpbody"${XPOPEN ? '' : ' hidden'}>${xpRowsHtml(T, order, nm)}</div>`; xpBind(el, T);
  el.querySelector('.xptg').onclick = e => { e.stopPropagation(); XPOPEN = !XPOPEN; el.classList.toggle('open', XPOPEN); e.currentTarget.setAttribute('aria-expanded', XPOPEN); el.querySelector('.xpbody').hidden = !XPOPEN; }; }
let XPOPEN = false; // 16/12 : panneau des cartes du duo replié par défaut pendant le combat (toucher « 🃏 Cartes » pour l'ouvrir)
// 16/12 : l'expédition repart de ZÉRO — chaque cogneur y entre avec les seules stats de son niveau (aucune carte, aucun équipement) : EXP0.st cartes au départ, puis une par vague gagnée, tirées comme à la montée de niveau et entièrement développées. Rien n'en sort : c'est un terrain d'essai de builds.
const EXP0 = { st:3, fe:0, gk:2, c1:[-4, -3, -4, -1, 0, 0, 0, 0, 0, 0, 0], c2:[-3, -2, -2, -1, 0, 0, 0, 0, 0, 0, 0], l2:[0.39, 0.45, 0.54, 0.6, 0.73, 0.68, 0.73, 0.79, 0.79, 0.88, 0.96], l1:[0.3, 0.3, 0.3, 0.35, 0.53, 0.62, 0.7, 0.72, 0.74, 0.8, 0.84] }; /* 16/12 (adversaires à thème, autant de cartes que le joueur, k + 2 à la vague k, gardien + 2) : réglé au banc avec un joueur « optimisateur » (bench/exp0.js SMART=1, N=20-30, ±10) : réussite ≈ 40-65 % par palier, solo et duo ; c1/c2 = cartes en moins aux bas paliers (le niveau y pèse peu), l1/l2 = niveau des adversaires ÷ niveau conseillé */ /* 16/12 COOPÉRATION : duo recalé (×1,06 niveau, +2 cartes) avec cartes de soutien + cohésion + adversaires qui visent le plus blessé : sans soutien 0-10 % de réussite, en prenant les cartes de soutien (choix au hasard) 45-80 % */ /* 16/12 bonus/malus ACTIFS (durée + recharge) : duo −2 cartes, niveau ×0,93 ; foc 0,85, cohésion 7 % : avec soutien 44-81 %, sans 13-63 % */
const expSeed = (sd, tag, f) => { const o = Math.random; Math.random = seeded(hash(sd + tag)); try { return f(); } finally { Math.random = o; } };
/* 16/12 : doubles « depuis zéro » (expédition, Traversée) : sans leurs cartes de race, robots/squelettes/golems partaient en retard sur l'humain (duel à 4 cartes, niv. 15 : robot 30 %, squelette 37 %, golem 39 % contre 45 %) ; petit bonus de stats par race (monstres de la Traversée exclus : mob) */
const EXRL = { orc:1.6, elem:2.0 }; /* 20/12 : bonus de race ×2,5 au niv. ≤ 15, revenant à ×1 au niv. 40 */
const EXRH = { golem:1.03 }; /* 20/12 : bonus de race supplémentaire du golem, rampe linéaire du niv. 50 au niv. 75 (niv. 75 : 27 % contre 37 % pour l'humain) */
const EXRB = { robot:1.12, squelette:1.09, golem:1.12, elem:1.06, orc:1.0 }; /* 17/12 : orc ×0,94 (classes : 8,6-9,6 vagues aux paliers 40-75 → 7,5-8,7, N=32) */
function expBlank(name, look, L, mob){ const race = (look && look.race && RACES[look.race]) ? look.race : 'humain', b = newFighter(name, look && look.fem ? 'f' : 'm', undefined, race); if (look) b.look = JSON.parse(JSON.stringify(look)); b.sk = b.sk.filter(k => SK[k] && (SK[k].inn || k === 'e_orbe')); b.__xp = 1; b.lvl = Math.max(1, L | 0); lvGrow(b, 1); let rk = !mob && EXRB[race]; if (rk && EXRL[race]) rk = 1 + (rk - 1)*(1 + (EXRL[race] - 1)*Math.max(0, Math.min(1, (40 - b.lvl)/25))); if (rk && EXRH[race]) rk *= 1 + (EXRH[race] - 1)*Math.max(0, Math.min(1, (b.lvl - 50)/25)); if (rk) for (const q of ['hp', 'str', 'agi', 'spd', 'mag']) if ((b[q] || 0) > 0) b[q] = Math.max(1, Math.round(b[q]*rk)); b.wp = {}; return b; }
/* 20/12 : CARTES DE CLASSE plus exclusives — au moins XCEXC.n des 3 offres sont de la classe (avant : 1, 6 fois sur 10) */
const XCEXC = { n:2, p:0.9 };
/* 21/12 : cohérence des cartes COMMUNES avec la classe : m = corps à corps (Tank, Mêlée), d = distance, g = lanceurs de sorts (Mage, Soigneur, Empoisonneur) ; absent = pour tous */
const CGRP = { tank:'m', melee:'m', dist:'d', heal:'g', mage:'g', pois:'g' };
const CTAG = { tirappui:'d', tirpresse:'d', tircloue:'d', tirrythme:'d', tirchasse:'d', tirgrace:'d', piqure:'m', lamevenin:'m', revers:'m', fente:'m', taille:'m', masse:'m', pique:'m', vif:'d', claque:'m', lames:'m', cataclysme:'m', transperce:'m', etoiles:'d', serpent:'m', hampe:'m', perfor:'d', jambes:'d', fouettee:'m', lanierre:'m', maillons:'m', enroule:'m', saignee:'m', enchaine:'m', furie:'m', brisebouc:'m', ouverture:'d', barrage:'d', ecrase:'m', fracasse:'m', coeur:'m', vorace:'m', allonge:'m', empale:'m', bond:'m', rafale:'m', cri:'m', chaparde:'m', ombre:'m', coupbas:'m', feinte:'m', taillade:'m', estoc:'m', fendre:'m', bourreau:'m', fracas:'m', briseos:'m', percee:'m', repousse:'m', tirvise:'d', fleche:'d',
  feu:'g', givre:'g', eclair:'g', poison:'g', tornade:'g', temps:'g', meteore:'g', pyro:'g', arcane:'g',
  u_waaagh:'m', u_seisme:'m', u_blindage:'m', u_charge:'m', u_tourbillon:'m', u_granit:'m', u_h_poing:'m', u_h_rafale:'md', u_r_marteau:'m', u_s_os:'m', u_s_cliquet:'m', u_s_faux:'m', u_o_gourdin:'m', u_o_jet:'md', u_o_bagarre:'m', u_o_berserk:'m', u_o_boucliers:'m', u_o_seigneur:'m', u_o_haches:'md', u_g_poing:'m', u_g_eboulis:'m', u_g_ecrase:'m', u_g_montagne:'m', u_g_cristal:'m', u_g_cata:'m', u_r_calib:'md',
  u_supernova:'g', u_orbitale:'g', u_linceul:'g', u_eruption:'g', u_ether:'g', u_astral:'g', u_h_foudre:'g', u_h_braise:'g', u_h_apoc:'g', u_r_sonde:'g', u_r_statique:'g', u_r_cryo:'g', u_r_missile:'g', u_r_armag:'g', u_r_fusion:'g', u_s_froid:'g', u_s_follet:'g', u_s_etreinte:'g', u_s_damnes:'g', u_o_totem:'g', u_g_lave:'g', u_g_gel:'g',
  u_titan:'m', u_tempete:'md', u_w_lames:'m', u_w_ombres:'m', u_w_assassin:'m', u_w_volee:'d', u_w_trait:'d', u_w_pluiefl:'d', u_w_dragon:'m', u_w_moulinet:'m', u_w_seisme:'m', u_w_cognee:'m', u_w_percee:'m', u_w_javelots:'m', u_w_chaines:'m', u_w_etreinte:'m', u_mur:'m', u_fureur:'m', u_sang:'m', u_jugement:'g', u_pluie:'g', u_zero:'g',
  acro:'md', rage:'m', contre:'m', bouclier:'m', epines:'m', hargne:'md', aiguise:'md', vampire:'md', sang:'m', brise:'m', maitre:'m', hercule:'md', felin:'md' };
const cohOk = (c, id) => { const x = c && c.__xc; if (!x) return true; const g = CGRP[String(x).split(':')[0]], t = CTAG[(SK[id] && SK[id].alias) || id]; return !t || !g || t.includes(g); };
/* 21/12 : ultimes cohérents — classe : CGRP ; cogneur d'écurie sans classe : selon ses points d'armes ou de sorts (specPts) */
const ultOk = (b, id) => { try { if (typeof ULW !== 'undefined' && ULW[id] && !ulwHas(b, id)) return false; const t = CTAG[(SK[id] && SK[id].alias) || id]; if (!t) return true; let g = b && b.__xc ? CGRP[String(b.__xc).split(':')[0]] : null; if (!g && b && b.sk) { const p = specPts(b); g = p.w > p.s*1.3 ? 'm' : p.s > p.w*1.3 ? 'g' : null; } return !g || t.includes(g); } catch (e) { return true; } };
var ARCH_CP = 0.7, ARCH_OFF = true; // ARCH_OFF=false : ancien comportement (mesures) // chance qu'un emplacement d'offre soit une carte de l'archétype
const expOffs = (c, sup) => { try { const L = (levelChoices(c, 3) || []).filter(x => x && !(typeof petFullFor === 'function' && petFullFor(c, x)));
  const [XC, XS] = xcCS(c); { const fit = x => xcFit(XC, x, raceOf(c), XS), nw = (XS && XS.on) || XCEXC.n, hv = XC ? L.filter(fit).length : nw; if (XC && L.length && hv < nw && Math.random() < ((XS && XS.oc) || XCEXC.p)) { const K = JSON.stringify, ex = (levelChoices(c, 6 + 3*(nw - 1)) || []).filter(x => x && !(typeof petFullFor === 'function' && petFullFor(c, x)) && fit(x) && !L.some(y => K(y) === K(x))); for (let j = 0, q = 0; j < L.length && q < ex.length && L.filter(fit).length < nw; j++) if (!fit(L[j])) L[j] = ex[q++]; } } // classe : une carte de la classe parmi les 3, 6 fois sur 10
  if (L.length && !c.sk.some(id => SK[id] && SK[id].dmg) && !L.some(x => x && x.id && SK[x.id] && SK[x.id].dmg)) { const W = racePool(raceOf(c)).filter(id => SK[id].dmg && !SK[id].evo && !SK[id].dun && !/^x_/.test(id) && !blocked(c, id)); if (W.length) L[0] = { t:'sk', id:W[Math.floor(Math.random()*W.length)] }; } // 16/12 : un double sans arme (🎲 Libre, de zéro) se voit toujours proposer une arme de sa race
  /* 17/12 : avec une classe (ou des mains déjà pleines), plus de carte d'arme ; jamais de Chapardage (les monstres n'ont pas d'arme à voler) : remplacées par des cartes sans arme */
  { const bad = x => x && ((x.t === 'sk' && (x.id === 'chaparde' || (XC && isWpn(x.id) && !SK[x.id].evo))) || (XC && x.t === 'wn') || (x.t === 'sk' && SK[x.id] && SK[x.id].dup === 'chaparde')); if (L.some(bad)) { const K = JSON.stringify, ex = (levelChoices(c, 15) || []).filter(x => x && !bad(x) && !(typeof petFullFor === 'function' && petFullFor(c, x)) && !L.some(y => K(y) === K(x))); for (let j = 0; j < L.length; j++) if (bad(L[j])) { if (ex.length) L[j] = ex.shift(); else { L.splice(j, 1); j--; } } } }
  /* 23/12 : Traversée SANS STYLE : les cartes d'archétype dont le style utilise l'arme portée (arc → Tireur d'élite, boomerang → Harceleur…) sont 4 fois plus souvent tirées ; les autres styles restent possibles */
  const awPick = (c2, arr) => { try { if (!c2.__xf) return arr[Math.floor(Math.random()*arr.length)][0]; const ws = new Set(weaponsOf(c2).map(wRoot)), fit = new Set(xcStyles(xcK(c2.__xc), raceOf(c2)).filter(T => (T.w || []).some(w => ws.has(wRoot(w)))).map(T => T.id)); const wt = arr.map(([id]) => { const ak = SK[id] && SK[id].arch, sid = ak ? String(ak).split(':')[1] : null; return fit.size && sid ? (fit.has(sid) ? 6 : 0.2) : 1; }); /* 23/12 : l'arme de départ oriente fortement (archer : plus de shuriken du Piégeur) */ let r = Math.random()*wt.reduce((x, y) => x + y, 0); for (let i = 0; i < arr.length; i++) { r -= wt[i]; if (r <= 0) return arr[i][0]; } } catch (_) {} return arr[Math.floor(Math.random()*arr.length)][0]; };
  { const A = archOf(c); if (A && L.length > 1 && A.race === raceOf(c)) { const un = A.cards.filter(([id, lc, ls]) => SK[id] && !c.sk.includes(id) && archUnl(c, lc, ls) && !L.some(x => x && x.id === id)); for (const slot of (ARCH_OFF ? [0, 1, 2] : [1, 2])) { const un2 = un.filter(([id]) => !L.some(x => x && x.id === id)); if (un2.length && L.length > slot && (!L[slot] || L[slot].t === 'sk') && Math.random() < ARCH_CP) L[slot] = { t:'sk', id:awPick(c, un2) }; }
    /* 21/12 (retour du responsable : « trop de sorts communs, un empoisonneur ne doit pas voir Acrobate/Riposte/Épines ») : avec un archétype, une carte générale (sort, passif, booster, familier, technique) ne reste que si elle est dans les cartes favorites du style ; sinon elle cède la place à une carte de l'archétype encore disponible */
    const AK = Object.keys(ARCH).find(k => ARCH[k] === A), S1 = xcCS(c)[1], PF = c.__xf ? [].concat(...xcStyles(xcK(c.__xc), raceOf(c)).map(T => T.pf || [])) : ((S1 && S1.pf) || []), inA = id => A.merged ? !!(SK[id] && SK[id].arch && ARCH[SK[id].arch] && ARCH[SK[id].arch].cls === A.cls && ARCH[SK[id].arch].race === A.race) : SK[id].arch === AK, off = x => x && x.t === 'sk' && SK[x.id] && !inA(x.id) && !PF.includes(SK[x.id].alias || x.id) && !PF.includes(x.id) && !isWpn(x.id) && !(typeof WT !== 'undefined' && WT[x.id]) && ['Sort', 'Passif', 'Booster', 'Technique', 'Animal'].concat(isPet(x.id) ? [SK[x.id].k] : []).includes(SK[x.id].k); for (let s = 0; ARCH_OFF && s < L.length; s++) if (off(L[s]) || (L[s] && L[s].t === 'sk' && !cohOk(c, L[s].id))) { const un3 = un.filter(([id]) => !L.some(x => x && x.id === id)); if (un3.length) L[s] = { t:'sk', id:awPick(c, un3) }; } } } /* 21/12 : cartes de l'archétype du style, débloquées par les niveaux de classe et de style */
  if (sup && L.length) { const n = sup === true ? 2 : sup, left = xsFor(n).filter(k => !(c.xs || []).includes(k) && xsOk(c, k) && xcUnl(c, k) && (!XC || (XCSW[xcK(c.__xc)] || []).includes(k))); /* 18/12 : avec une classe, SEULES les cartes de soutien de son rôle (le DPS ne lance pas de buffs d'équipe) */ if (left.length) { const rs = (c.xs || []).map(k => XRS[k]).filter(Boolean), cf = XC ? left.filter(k => ((XS && XS.xs) || XC.xs).includes(k)) : c.__xm ? left.filter(k => !c.__xm.includes(XRS[k] || 'sup')) : [], fav = cf.length && Math.random() < (XC ? 0.75 : XLIB.p) ? cf : rs.length && Math.random() < 0.5 ? left.filter(k => rs.includes(XRS[k])) : [], P = fav.length ? fav : left; L[L.length - 1] = { t:'xs', id:P[Math.floor(Math.random()*P.length)], n }; } } // la moitié du temps, une carte du rôle déjà choisi (construire un tank, un soigneur…) // une carte de SOUTIEN parmi les 3 (duo), tant qu'il en reste
  /* 23/12 (retour du responsable : deux « Riposte » dans la même offre) : jamais deux cartes du même type et du même nom dans une offre ; une carte en trop est remplacée par une autre */
  { const nk = x => { const n = x && x.id && SK[x.id] ? SK[x.id].n : ''; return n ? (x.t || '') + '|' + n.trim().toLowerCase() : ''; }, seen = new Set(), keep = [];
    for (const x of L) { const k = nk(x); if (k && seen.has(k)) continue; if (k) seen.add(k); keep.push(x); }
    if (keep.length < L.length) { try { for (const x of (levelChoices(c, 3) || [])) { if (keep.length >= L.length) break; const k = nk(x); if (!x || (k && seen.has(k)) || keep.some(y => y && y.id === x.id)) continue; if (k) seen.add(k); keep.push(x); } } catch (e2) {} L.length = 0; L.push(...keep); } }
  return L; } catch (e) { console.warn('offres d’expédition', e); return []; } };
/* carte de soutien (duo) : même cadre que les cartes de niveau, catégorie « 🤝 Soutien » */
/* RÔLES (16/12) : chaque carte d'expédition porte un rôle lisible (tank, soigneur, DPS, mage, soutien) pour construire une équipe complémentaire ; le rôle d'un cogneur = le rôle le plus représenté dans ses cartes */
const XROLE = { tank:['🛡️', 'Tank', '#7fb2ff'], heal:['💚', 'Soigneur', '#5fd68f'], dps:['⚔️', 'DPS', '#ff8a5c'], mage:['✨', 'Mage', '#c58bff'], sup:['📯', 'Soutien', '#ffc94a'] };
/* 18/12 : cartes de soutien proposées PAR RÔLE de classe — tank : attirer les coups, réduire les dégâts adverses, un peu de régénération ; soigneur : soins et protections d'équipe ; DPS / mage : attaques ciblées ou de zone et marques, jamais de buffs d'équipe ni de soins */
const XCSW = { tank:['garde','provoc','defi','carapace','rempart','egide','rugir','couvert1','seisme','muraille','ferme','danse'], heal:['soin','sgroupe','purif','aura','renouv','protec','urgence','ferveur','lien','lumiere','eclatv','chant'], melee:['marque','elan','fissure','cassearm','brise','entaille','rompre','coupfatal','charge','estocade','furie'], dist:['pluie','traque','balle','tirmulti','machoires','celer','precis','volee','piege','faucon','couvert','harcele'], mage:['rappel', 'givrept','braise','brasier','detonation','nova','neant','entrave','foudre','drain','gel','barriere','surcharge','eclipse'], pois:['morsure','fleau','malediction','lenteur','beni','hymne','hate','ordre','ralli','miasme','fiole','oeilmal'] };
/* 18/12 (demande du responsable) : les NIVEAUX DE CLASSE (maîtrise, 1 à 10, par compte) débloquent les cartes de soutien/attaque de la classe : on part avec 1-2 cartes, les plus puissantes viennent avec les niveaux. XCU[classe][carte] = niveau de classe requis. Le niveau voyage dans la clé de classe (« tank:rempart:7 ») pour que les deux joueurs d'un duo tirent les mêmes offres. */
const XCU = { tank:{ carapace:1, defi:1, rugir:1, garde:3, couvert1:3, provoc:5, rempart:5, seisme:7, egide:7, muraille:8, ferme:6, danse:4 }, heal:{ soin:1, purif:1, renouv:1, protec:3, sgroupe:3, aura:5, urgence:5, ferveur:6, lumiere:7, lien:7, chant:8, eclatv:9 }, melee:{ marque:1, entaille:1, charge:1, elan:3, rompre:3, estocade:4, furie:6, cassearm:5, fissure:5, coupfatal:5, brise:7 }, dist:{ machoires:7, tirmulti:6, traque:1, volee:1, piege:1, celer:3, faucon:3, balle:5, precis:5, couvert:5, harcele:7, pluie:7 }, mage:{ rappel:6, brasier:3, detonation:6, givrept:7, braise:5, neant:1, foudre:1, gel:1, entrave:3, barriere:3, drain:5, surcharge:5, eclipse:7, nova:7 }, pois:{ oeilmal:8, morsure:5, fleau:1, malediction:1, miasme:1, fiole:4, lenteur:3, beni:3, hate:5, hymne:5, ordre:7, ralli:7 } };
/* 21/12 (demande du responsable) : le NIVEAU DE STYLE (b.xsx, 1 à 5, par cogneur, hors ligne) débloque des cartes PROPRES au style. XSU['classe:style'][carte] = niveau de style requis ; une carte listée dans un style n'est proposée qu'aux styles qui la listent (exclusive). Hors ligne seulement (c.__xsn posé par xcxMasterB) : en duo en direct rien n'est restreint (le niveau de style ne voyage pas). */
const XSU = { 'tank:rempart':{ muraille:2, rempart:3, egide:4 }, 'tank:lourd':{ ferme:2, seisme:3, egide:4 }, 'tank:epines':{ muraille:2, rempart:3, egide:4 }, 'tank:esq':{ danse:2, garde:3, egide:4 },
  'melee:brute':{ furie:2, cassearm:3, coupfatal:4 }, 'melee:ecras':{ cassearm:2, brise:3, fissure:4 }, 'melee:lames':{ estocade:2, rompre:3, coupfatal:4 },
  'dist:archer':{ balle:2, tirmulti:3, precis:4 }, 'dist:piege':{ faucon:2, couvert:3, celer:4 }, 'dist:lanceur':{ machoires:2, piege:3, harcele:4 },
  'heal:baton':{ chant:2, aura:3, lien:4 }, 'heal:lumiere':{ ferveur:2, renouv:3, protec:4 }, 'heal:gardien':{ lumiere:2, eclatv:3, urgence:4 },
  'mage:cryo':{ givrept:2, gel:3, entrave:4 }, 'mage:arcan':{ rappel:2, barriere:3, eclipse:4 }, 'mage:pyro':{ brasier:2, braise:3, detonation:4 },
  'pois:venin':{ morsure:2, fiole:3, miasme:4 }, 'pois:maudit':{ oeilmal:2, lenteur:3, fleau:4 } };
/* 21/12 : cartes de style des AUTRES RACES. XSUR[race]['classe:style'] = { carte:niveau de style } pour les styles propres à la race ; un style de race sans entrée reprend celui de l'humain portant le même id. Même règle d'exclusivité qu'en humain, calculée sur les styles de LA race. */
const XSUR = {
  robot:{ 'tank:armure':{ ferme:2, seisme:3, egide:4 }, 'tank:epines':{ muraille:2, rempart:3, egide:4 }, 'melee:choc':{ elan:2, charge:3, entaille:4 }, 'heal:blindeur':{ protec:2, renouv:3, lien:4 }, 'mage:canon':{ nova:2, neant:3, surcharge:4 }, 'tank:etau':{ ferme:2, seisme:3, egide:4 }, 'melee:broyeur':{ furie:2, cassearm:3, coupfatal:4 }, 'melee:lames':{ estocade:2, rompre:3, fissure:4 }, 'dist:canon':{ balle:2, tirmulti:3, precis:4 }, 'dist:tourelle':{ machoires:2, piege:3, harcele:4 }, 'heal:mecano':{ chant:2, aura:3, lien:4 }, 'heal:medic':{ lumiere:2, eclatv:3, urgence:4 }, 'mage:tesla':{ foudre:2, surcharge:3, nova:4 }, 'mage:batterie':{ rappel:2, barriere:3, eclipse:4 } },
  squelette:{ 'tank:armure':{ ferme:2, seisme:3, egide:4 }, 'tank:epines':{ muraille:2, rempart:3, egide:4 }, 'heal:ossuaire':{ protec:2, urgence:3, lien:4 }, 'mage:hante':{ barriere:2, entrave:3, gel:4 }, 'pois:faucheur':{ fleau:2, ordre:3, miasme:4 }, 'dist:lancier':{ balle:2, tirmulti:3, precis:4 }, 'heal:passeur':{ chant:2, aura:3, lien:4 }, 'heal:veilleur':{ lumiere:2, eclatv:3, urgence:4 }, 'mage:liche':{ drain:2, eclipse:3, nova:4 }, 'mage:faux':{ neant:2, gel:3, entrave:4 }, 'pois:peste':{ morsure:2, fiole:3, miasme:4 }, 'pois:necro':{ oeilmal:2, lenteur:3, fleau:4 } },
  orc:{ 'tank:armure':{ ferme:2, seisme:3, egide:4 }, 'tank:epines':{ muraille:2, rempart:3, egide:4 }, 'heal:totem':{ protec:2, urgence:3, lien:4 }, 'pois:lames':{ morsure:2, hate:3, fiole:4 }, 'dist:tomahawk':{ machoires:2, piege:3, harcele:4 }, 'heal:chaman':{ chant:2, aura:3, lien:4 }, 'heal:grand':{ lumiere:2, eclatv:3, urgence:4 }, 'pois:marmite':{ morsure:2, fiole:3, miasme:4 }, 'pois:chef':{ hymne:2, hate:3, ordre:4 } },
  golem:{ 'tank:armure':{ ferme:2, seisme:3, egide:4 }, 'tank:epines':{ muraille:2, rempart:3, egide:4 }, 'heal:mousse':{ protec:2, urgence:3, lien:4 }, 'dist:pic':{ machoires:2, piege:3, harcele:4 }, 'heal:druide':{ chant:2, aura:3, lien:4 }, 'heal:source':{ lumiere:2, eclatv:3, urgence:4 } },
  elem:{ 'tank:armure':{ ferme:2, seisme:3, egide:4 }, 'tank:epines':{ muraille:2, rempart:3, egide:4 }, 'heal:aurore':{ chant:2, urgence:3, lien:4 }, 'mage:vent':{ rappel:2, entrave:3, nova:4 }, 'pois:orage':{ morsure:2, lenteur:3, fiole:4 }, 'dist:trait':{ balle:2, tirmulti:3, precis:4 }, 'heal:source':{ chant:2, aura:3, lien:4 }, 'heal:gardien':{ lumiere:2, eclatv:3, urgence:4 }, 'mage:arcan':{ rappel:2, eclipse:3, nova:4 }, 'mage:prisme':{ barriere:2, drain:3, surcharge:4 }, 'pois:brume':{ morsure:2, fiole:3, miasme:4 }, 'pois:miasme':{ oeilmal:2, lenteur:3, fleau:4 } } };
const XSUC = {};
const xsuTab = race => { race = race || 'humain'; if (race === 'humain') return XSU; if (XSUC[race]) return XSUC[race]; const t = {}, R = XSUR[race] || {}; try { for (const cl of Object.keys(XSTY)) for (const S of xcStyles(cl, race)) { const k = cl + ':' + S.id, v = R[k] || XSU[k]; if (v) t[k] = v; } } catch (_) { return XSU; } return (XSUC[race] = t); };
const xsUnl = (c, k) => { const sn = c && c.__xsn; if (!sn) return true; const a = String(c.__xc || '').split(':'), cl = xcK(a[0]), key = cl + ':' + a[1], T = xsuTab(raceOf(c)); const own = Object.keys(T).filter(q => q.indexOf(cl + ':') === 0 && k in T[q]); if (!own.length) return true; return !!(T[key] && k in T[key] && sn >= T[key][k]); };
const xcUnl = (c, k) => { const lv = c && c.__xl, x = c && c.__xc, u = x && XCU[String(x).split(':')[0]]; return (!lv || !u || !(k in u) || lv >= u[k]) && xsUnl(c, k); }; /* listes DISJOINTES : une carte de soutien appartient à une seule classe */
const XRS = { garde:'tank', rempart:'tank', egide:'tank', provoc:'tank', defi:'tank', carapace:'tank', aura:'heal', renouv:'heal', soin:'heal', urgence:'heal', ferveur:'heal', sgroupe:'heal', purif:'heal', lien:'heal', marque:'dps', elan:'dps', hymne:'sup', hate:'sup', ralli:'sup', ordre:'sup', malediction:'sup', lenteur:'sup', brise:'sup', beni:'sup', bastion:'tank', fleau:'sup', protec:'heal', celer:'sup', entrave:'sup', fissure:'dps', pluie:'dps', traque:'dps', nova:'mage', neant:'mage' };
/* CLASSES D'EXPÉDITION (16/12) : avant de partir, chaque cogneur reçoit une classe : stats de départ (±20-35 %), kit de départ (2 cartes, à la place de la 1re carte de départ), offres orientées (une carte de la classe parmi les 3, 6 fois sur 10 ; cartes de soutien de la classe en priorité). La classe donne la base, les cartes l'affinent (rôles XROLE). c.__xc = clé de classe. */
Object.assign(XRS, { danse:'tank', ferme:'tank', muraille:'tank', oeilmal:'sup', chant:'heal', machoires:'dps', tirmulti:'dps', furie:'dps', fiole:'dps', eclatv:'heal', estocade:'dps', rappel:'sup', lumiere:'heal', morsure:'dps', givrept:'mage', braise:'mage', brasier:'mage', detonation:'mage', balle:'dps', cassearm:'dps', rugir:'tank', couvert1:'tank', seisme:'tank', entaille:'dps', rompre:'dps', coupfatal:'dps', charge:'dps', precis:'dps', volee:'dps', faucon:'sup', couvert:'sup', piege:'sup', harcele:'sup', foudre:'mage', drain:'mage', gel:'sup', barriere:'sup', surcharge:'sup', eclipse:'sup', miasme:'sup' });
const XCLS = {
  tank:{ ic:'🛡️', n:'Tank', s:'Tank', r:'tank', d:'Encaisse et attire les coups sur lui.', st:{ hp:1.4, str:0.9, agi:0.9, spd:0.9, mag:0.9 }, kit:['epee', 'bouclier'], xs:XCSW.tank, pf:['pierre', 'colosse', 'contre', 'souffle', 'second', 'phenix'], cat:['passif'] },
  heal:{ ic:'💚', n:'Soigneur', s:'Soigneur', r:'heal', d:'Soigne et protège ses alliés.', st:{ mag:1.4, spd:1.05, hp:0.9, str:0.7, agi:0.95 }, kit:['baton'], ks:'soin', xs:XCSW.heal, pf:['souffle', 'pierre'], cat:[] },
  melee:{ ic:'⚔️', n:'DPS corps à corps', s:'Mêlée', r:'dps', d:'Gros coups au contact.', st:{ str:1.35, hp:1.05, agi:0.9, mag:0.7 }, kit:['hache', 'hargne'], xs:XCSW.melee, pf:['hargne', 'rage', 'aiguise'], cat:['arme', 'tech'] },
  dist:{ ic:'🏹', n:'DPS distance', s:'Distance', r:'dps', d:'Frappe de loin, sans riposte possible.', st:{ agi:1.25, spd:1.2, hp:0.8, str:0.9, mag:0.85 }, kit:['arc', 'aiguise'], xs:XCSW.dist, pf:['aiguise', 'hargne'], cat:['arme', 'tech'] },
  mage:{ ic:'✨', n:'Mage', s:'Mage', r:'mage', d:'Sorts puissants, peu de vie.', st:{ mag:1.45, spd:1.05, hp:0.85, str:0.75, agi:0.9 }, kit:['feu'], ks:'nova', xs:XCSW.mage, pf:[], cat:['sort'] }, /* 17/12 (décision du responsable) : le Mage est recentré sur les DÉGÂTS ; les malus passent à l'Empoisonneur */
  pois:{ ic:'🧪', n:'Empoisonneur', s:'Poison', r:'sup', d:'Empoisonne et affaiblit l’ennemi, renforce ses alliés.', st:{ mag:1.3, agi:1.1, hp:0.9, str:0.75, spd:0.95 }, kit:['poison'], xs:XCSW.pois, pf:['poison', 'v_peste', 'v_toxine', 'v_fleau', 'f_tornpoison', 'f_foudretox', 'f_brume', 'ombre'], cat:[] },
};
/* stats de classe (16/12, demande du responsable) : MÊME BUDGET pour toutes les classes — la somme des écarts vaut 0 (ex. Tank PV +40 %, les 4 autres stats −10 %) ; chaque classe déplace le budget vers son rôle */
const XCDEF = { 1:['melee'], 2:['tank', 'heal'], 3:['tank', 'heal', 'melee'], 5:['tank', 'heal', 'melee', 'dist', 'mage'] };
const XCSTN = { hp:'PV', str:'Force', agi:'Agilité', spd:'Vitesse', mag:'Magie' };
/* 16/12 : classes pour TOUTES les races : kit de départ pris dans la race (épée robot = clé à molette, bouclier = variante de race…) ; null = combinaison sans contenu (grisée) ; XCRF : cartes de race qui comptent pour la classe (sorts « de race » = techniques magiques) */
const XCRK = { robot:{ tank:['r_clef', 'x_robot_c00'], esq:['r_scie', 'felin'], heal:['r_clef'], melee:['r_pince', 'r_surcad'], dist:['r_canon', 'r_laser'], mage:['eclair'] },
  squelette:{ tank:['s_femur', 'x_squelette_c00'], esq:['s_sabre', 'felin'], heal:['s_femur'], melee:['s_faux', 's_fureur'], dist:null, mage:['s_spectre'] },
  orc:{ tank:['o_massue', 'x_orc_c00'], esq:['o_machette', 'felin'], heal:['o_os'], melee:['o_hache', 'o_fureur'], dist:null, mage:null },
  golem:{ tank:['g_pioche', 'x_golem_c00'], esq:null, heal:['g_pioche'], melee:['g_bloc', 'g_colere'], dist:null, mage:null },
  elem:{ tank:['e_sceptre', 'x_elem_c00'], esq:['e_baton', 'acro'], heal:['e_baton'], melee:null, dist:null, mage:['feu'] } };
const XCRF = { robot:{ mage:['r_laser', 'r_emp', 'r_missile'], dist:['r_laser', 'r_missile'], tank:['r_bouclier'] }, squelette:{ mage:['s_spectre', 's_malediction', 's_hurlement', 'ombre'] }, elem:{ mage:['e_nova', 'e_prisme', 'e_braise', 'e_cataclysme'], tank:['e_ondine'] }, orc:{ tank:['o_sanglier', 'o_ogre'], melee:['o_rugissement', 'o_rocher'] }, golem:{ tank:['g_mur'], melee:['g_eboulement', 'g_magma'] } };
/* STYLES D'ARMES (17/12, décision du responsable) : une classe = un rôle (6 classes, Empoisonneur ajouté le 17/12) ; chaque classe propose 2-3 STYLES : armes de départ (les deux mains remplies), profil de stats (budget égal) et orientation des cartes (pf : passifs/techniques du style, key : carte clé proposée dans la 1re récompense, jamais offerte d'office). Plus de kit de cartes gratuit. Humain d'abord ; autres races : un style par kit de race (rk) complété à 2 mains (fill : sh bouclier de race, w 2e arme à une main). Clé de classe transmise : « classe:style » (ex. tank:rempart). */
const XSTY = {
  tank:[{ id:'rempart', n:'Rempart', d:'Bouclier levé : encaisse et attire les coups.', w:['epee', 'bouclier'], st:{ hp:1.4, str:0.9, agi:0.9, spd:0.9, mag:0.9 }, pf:['pierre', 'colosse', 'contre', 'taillade', 'estoc'], key:'provoc', rk:'tank', fill:'sh' },
    { id:'lourd', n:'Armure', d:'Empile l’armure, puis la retourne en dégâts.', w:['epee', 'bouclier'], st:{ hp:1.35, str:1.0, agi:0.85, spd:0.85, mag:0.95 }, pf:['pierre', 'colosse', 'second', 'souffle'], key:'provoc' },
    { id:'epines', n:'Épines', d:'Renvoie les coups : plus on te frappe, plus ça fait mal.', w:['fleau', 'bouclier'], st:{ hp:1.3, str:1.05, agi:0.85, spd:0.85, mag:0.95 }, pf:['epines', 'contre', 'pierre', 'colosse'], key:'provoc' },
    { id:'esq', n:'Esquive', d:'Deux dagues : attire les coups, les esquive, riposte.', w:['dague', 'dague#2'], st:{ agi:1.3, spd:1.05, hp:1.1, str:0.9, mag:0.65 }, dg:0.2, pf:['acro', 'pierre', 'epines', 'contre', 'souffle'], xs:['provoc', 'defi', 'garde', 'carapace', 'egide'], key:'defi', rk:'esq', fill:'w' }],
  melee:[{ id:'brute', n:'Brute', d:'Hache à deux mains : de gros coups.', w:['hache'], st:{ str:1.35, hp:1.05, agi:0.9, mag:0.7 }, pf:['hargne', 'rage', 'fendre', 'bourreau', 'vampire'], key:'hargne', rk:'melee', fill:'w' },
    { id:'ecras', n:'Écrasement', d:'Marteau : frappe lourd et étourdit.', w:['marteau'], st:{ str:1.25, hp:1.15, agi:0.85, spd:0.95, mag:0.8 }, pf:['rage', 'hargne', 'fracas', 'briseos', 'vampire'], key:'hargne' },
    { id:'lames', n:'Deux lames', d:'Épée et dague : deux coups par tour.', w:['epee', 'dague'], st:{ str:1.25, spd:1.15, hp:0.9, mag:0.7 }, pf:['hargne', 'aiguise', 'taillade', 'coupbas', 'acro'], key:'hargne' }],
  dist:[{ id:'archer', n:'Archer', d:'Arc : frappe de loin, sans riposte.', w:['arc'], st:{ agi:1.25, spd:1.2, hp:0.8, str:0.9, mag:0.85 }, pf:['aiguise', 'hargne', 'tirvise', 'fleche', 'acro'], key:'tirvise', rk:'dist', fill:'sh' },
    { id:'lanceur', n:'Lanceur', d:'Boomerang et bouclier : de loin, bien protégé.', w:['boomerang', 'bouclier'], st:{ spd:1.25, hp:1.1, agi:1.05, str:0.8, mag:0.8 }, pf:['aiguise', 'hargne', 'pierre'], key:'aiguise' },
    { id:'piege', n:'Piégeur', d:'Shurikens et pièges : immobilise puis écrase.', w:['shuriken'], st:{ agi:1.2, spd:1.15, hp:0.9, str:0.85, mag:0.9 }, pf:['aiguise', 'acro', 'epines'], key:'aiguise' }],
  heal:[{ id:'baton', n:'Bâton', d:'Bâton à deux mains : soigne fort.', w:['baton'], st:{ mag:1.4, spd:1.05, hp:0.9, str:0.7, agi:0.95 }, pf:['souffle'], key:'soin' },
    { id:'gardien', n:'Gardien', nr:'Gardien', d:'Fléau et bouclier : soigne et tient debout.', w:['fleau', 'bouclier'], st:{ mag:1.25, hp:1.15, str:0.75, agi:0.85 }, pf:['souffle', 'pierre'], key:'soin', rk:'heal', fill:'sh' },
    { id:'lumiere', n:'Lumière', d:'Bâton de lumière : frappe, marque et soigne.', w:['baton'], st:{ mag:1.4, spd:1.05, hp:0.9, str:0.7, agi:0.95 }, pf:['souffle', 'arcane', 'vampire'], key:'soin' }],
  mage:[{ id:'pyro', n:'Pyromane', d:'Bâton et flammes : brûlures, marqueurs 🔥, embrasement.', w:['baton'], st:{ mag:1.4, spd:1, hp:1, str:0.7, agi:0.9 }, pf:['feu', 'sp_lance', 'sp_rideau', 'sp_deflag', 'pyro', 'meteore', 'bombe'], xs:['braise', 'brasier', 'detonation', 'surcharge', 'drain', 'entrave', 'barriere'], key:'feu', ex:true, oc:1, on:2 },
    { id:'cryo', n:'Cryomancien', d:'Bâton, givre et foudre : gèle, assomme, puis brise.', w:['baton'], st:{ mag:1.35, spd:1.05, hp:1, str:0.7, agi:0.9 }, pf:['givre', 'sp_pointe', 'sp_linceul', 'sp_eclatpol', 'sp_cage', 'sp_arc', 'sp_chaine', 'sp_orage'], xs:['givrept', 'gel', 'entrave', 'nova', 'foudre'], key:'sp_pointe', ex:true, oc:1, on:2 },
    { id:'arcan', n:'Arcaniste', d:'Dague et bouclier : marque, entrave et vole le temps.', w:['dague', 'bouclier'], st:{ mag:1.3, hp:1.1, str:0.75, agi:0.85 }, pf:['pierre', 'arcane'], xs:['rappel', 'barriere', 'drain', 'surcharge', 'eclipse'], key:'sp_arc', ex:true, oc:0.6, on:2, rk:'mage', fill:'sh' }],
  /* 17/12 : EMPOISONNEUR (rôle Soutien) — poison + malus sur l'ennemi + bonus d'équipe ; styles sans kit de race (rk) : humain seulement pour l'instant */
  pois:[{ id:'venin', n:'Venin', d:'Dague et bouclier : poison, frappes de l’ombre, malédictions.', w:['dague', 'bouclier'], st:{ mag:1.25, agi:1.1, hp:1.05, spd:0.9, str:0.7 }, pf:['poison', 'ombre', 'coupbas'], xs:['fleau', 'malediction', 'brise', 'entrave', 'lenteur'], key:'poison' },
    { id:'maudit', n:'Malédictions', d:'Fléau et bouclier : affaiblit toute l’équipe adverse et tient debout.', w:['fleau', 'bouclier'], st:{ mag:1.35, spd:1.05, hp:0.9, str:0.75, agi:0.95 }, pf:['poison'], xs:['malediction', 'brise', 'lenteur', 'fleau', 'entrave'], key:'malediction' },
    { id:'chimie', n:'Alchimiste', d:'Bâton et fioles : gaz, bombes et potions de zone.', w:['baton'], st:{ mag:1.3, hp:1, agi:1, spd:0.95, str:0.75 }, pf:['poison', 'bombe', 'sp_fiole', 'sp_gaz', 'sp_bombe'], xs:['fleau', 'malediction', 'brise', 'entrave', 'lenteur'], key:'sp_fiole' }] };
const xcK = x => { const k = String(x || '').split(':')[0]; return k === 'esq' ? 'tank' : k; }; // « esq » (ancienne classe) = style Esquive du Tank
const xcShield = race => race === 'humain' ? 'bouclier' : 'x_' + race + '_c00';
function xcRaceW(kit, race, fill){ const P = racePool(race), w = (kit || []).filter(id => SK[id] && (isWpn(id) || isShield(id))); let h = w.reduce((n, id) => n + handsOf(id), 0);
  if (!h) { const a = P.find(id => SK[id] && isWpn(id) && !isShield(id) && handsOf(id) === 1 && !SK[id].evo && !SK[id].dun && !/^x_/.test(id)); if (a) { w.push(a); h = 1; } }
  if (h === 1) { const o = fill === 'w' ? P.find(id => SK[id] && isWpn(id) && !isShield(id) && handsOf(id) === 1 && !w.includes(id) && !SK[id].evo && !SK[id].dun && !/^x_/.test(id)) : null, sh = xcShield(race); if (o) w.push(o); else if (SK[sh]) w.push(sh); }
  return w; }
/* 17/12 : à bas niveau, les stats sont de petits entiers : Agilité ×1,35 ne fait gagner qu'1 point (≈ +2,5 % d'esquive) au niv. 15, contre ≈ +20 % au niv. 75. Le style Esquive reçoit donc une esquive propre (dg) pleine jusqu'au niv. L0, nulle à partir de L1 (champ __xd, lu seulement par la mêlée d'expédition) */
const XDG = { L0:20, L1:60 };
/* 17/12 : 🎲 LIBRE dans une équipe à classes — sans classe, ses cartes de soutien étaient tirées sans tenir compte de l'équipe (avec un soigneur : Purification, Soin… en double, personne pour encaisser). Orientation LÉGÈRE (XLIB.p) : ses cartes de soutien penchent vers les rôles que ses coéquipiers n'ont pas (c.__xm = rôles des classes de l'équipe, posé par xcTeam). Stats d'origine et choix libres inchangés. */
const XLIB = { p:0.8 };
function xcTeam(T, cls){ if (!Array.isArray(cls)) return; T.forEach((c, i) => { if (cls[i] !== '-') return; c.__xl = 1; const m = [...new Set(T.map((x, j) => j !== i && XCLS[xcK(cls[j])] ? XCLS[xcK(cls[j])].r : null).filter(Boolean))]; if (m.length) c.__xm = m; }); }
const XSTYC = {};
function xcStyles(k, race){ race = race || 'humain'; k = xcK(k); const ck = k + '|' + race; if (XSTYC[ck]) return XSTYC[ck]; const L = XSTY[k] || [];
  const R = race === 'humain' ? L : L.filter(S => S.rk && XCRK[race] && XCRK[race][S.rk]).map(S => { const kit = XCRK[race][S.rk], nw = kit.filter(id => SK[id] && !isWpn(id) && !isShield(id)); return Object.assign({}, S, { n:S.nr || S.n, w:xcRaceW(kit, race, S.fill), key:nw[0] || S.key, d:S.d }); });
  return (XSTYC[ck] = R.filter(S => S.w.every(id => SK[id]))); }
/* STYLES D'ARMES ET CARTES DE CLASSE DES AUTRES RACES (proposition du 17/12) — même format que XSTY (humain) ; à injecter tel quel (après js/80).
   Styles : les deux mains remplies (2 mains, 2 armes à 1 main, ou arme + bouclier de race x_<race>_c00) ; soigneur / mage / empoisonneur jamais 2 armes.
   Stats : somme des écarts à 1 = 0. Une stat que la race n'utilise pas n'est PAS mise en jeu (Magie de l'orc et du golem, quasi nulle ; Force de l'Esprit, nulle) : sinon la baisser serait gratuit.
   Esprit (pas de mains, l'Orbe frappe avec la Magie) : ses armes ne pèsent presque rien → chaque style de l'Esprit donne en plus UNE technique de race (sa « vraie arme ») ; sans elle, toutes ses classes tombaient à 3-5 vagues sur 10.
   pf : passifs (par ALIAS : pierre, rage, contre, phenix… attrapent toutes les variantes de race, x_<race>_c.. compris), boosters, techniques/sorts DE LA RACE. key : carte clé de la race quand elle existe (sinon carte de soutien générique).
   Classes grisées (aucun contenu) : Distance squelette/orc/golem/Esprit (aucune arme de jet de base ; voir XSTYR_XD plus bas), Mage orc/golem (aucun sort), Mêlée Esprit (pas de corps à corps),
   Esquive golem et Esprit (mesurée injouable pour l'Esprit : 4 vagues), Empoisonneur robot/golem (aucun poison de race). */
var XSTYR = {
  robot:{
    tank:[{ id:'rempart', n:'Blindé', d:'Clé et plaque de tôle : encaisse et attire les coups.', w:['r_clef', 'x_robot_c00'], st:{ hp:1.4, str:0.9, agi:0.9, spd:0.9, mag:0.9 }, pf:['pierre', 'colosse', 'immortel', 'phenix'], key:'provoc' },
      { id:'etau', n:'Étau', d:'Pince et plaque : serre, étourdit, tient le choc.', w:['r_pince', 'x_robot_c00'], st:{ hp:1.3, str:1.1, agi:0.85, spd:0.85, mag:0.9 }, pf:['pierre', 'colosse', 'rage', 'hercule'], key:'provoc' },
      { id:'esq', n:'Turbine', d:'Scie et clé : tourne trop vite pour être touché.', w:['r_scie', 'r_clef'], st:{ agi:1.3, spd:1.05, hp:1.1, str:0.9, mag:0.65 }, dg:0.2, pf:['acro', 'felin', 'vif', 'contre', 'rafale'], xs:['provoc', 'defi', 'marque', 'elan', 'entrave'], key:'defi' },
      { id:'armure', n:'Cuirassé', d:'Plaques rivetées : l’armure se change en coups.', w:['r_pince', 'x_robot_c00'], st:{ hp:1.35, str:1.0, agi:0.85, spd:0.85, mag:0.95 }, pf:['pierre', 'colosse', 'immortel', 'phenix'], key:'provoc' },
      { id:'epines', n:'Hérissé', d:'Pointes et lames : qui frappe se blesse.', w:['r_scie', 'x_robot_c00'], st:{ hp:1.3, str:1.05, agi:0.85, spd:0.85, mag:0.95 }, pf:['epines', 'contre', 'pierre', 'colosse'], key:'provoc' }],
    melee:[{ id:'broyeur', n:'Broyeur', d:'Pince et clé : écrase et étourdit.', w:['r_pince', 'r_clef'], st:{ str:1.3, hp:1.1, agi:0.9, spd:0.95, mag:0.75 }, pf:['rage', 'hercule', 'brise', 'bond'], key:'r_surcad' },
      { id:'lames', n:'Déchiqueteuse', d:'Scie et pince : deux coups par tour.', w:['r_scie', 'r_pince'], st:{ str:1.25, spd:1.15, hp:0.9, mag:0.7 }, pf:['rage', 'hercule', 'sang', 'rafale'], key:'r_surcad' },
      { id:'choc', n:'Électrochoc', d:'Taser et marteau-piqueur : décharges, perce-armure, étourdit.', w:['r_taser', 'r_piqueur'], st:{ str:1.2, spd:1.2, agi:1.0, hp:0.85, mag:0.75 }, pf:['rage', 'hercule', 'brise', 'bond'], key:'r_surcad' }],
    dist:[{ id:'canon', n:'Canonnier', d:'Bras-canon et plaque : tire de loin, bien protégé.', w:['r_canon', 'x_robot_c00'], st:{ agi:1.15, spd:1.2, hp:1.05, str:0.8, mag:0.8 }, pf:['felin', 'vif', 'premier', 'r_missile', 'r_laser'], key:'r_missile' },
      { id:'tourelle', n:'Tourelle', d:'Canon et scie : tire, puis découpe qui approche.', w:['r_canon', 'r_scie'], st:{ agi:1.25, spd:1.2, hp:0.8, str:0.9, mag:0.85 }, pf:['felin', 'vif', 'premier', 'r_laser', 'r_missile'], key:'r_laser' }],
    heal:[{ id:'mecano', n:'Mécano', d:'Clé et plaque : répare l’équipe et tient debout.', w:['r_clef', 'x_robot_c00'], st:{ mag:1.3, hp:1.1, str:0.75, agi:0.85 }, pf:['pierre', 'arcane', 'second'], key:'soin' },
      { id:'medic', n:'Unité médicale', d:'Pince et plaque : soigne fort, peu de blindage.', w:['r_pince', 'x_robot_c00'], st:{ mag:1.4, spd:1.05, hp:0.9, str:0.7, agi:0.95 }, pf:['arcane', 'vif', 'second'], key:'soin' },
      { id:'blindeur', n:'Bouclier médical', d:'Champ de force : soigne en encaissant, protège l’équipe.', w:['r_clef', 'x_robot_c00'], st:{ hp:1.3, mag:1.15, str:0.7, agi:0.75 }, pf:['pierre', 'r_blind', 'second', 'phenix'], key:'soin' }],
    mage:[{ id:'tesla', n:'Bobine Tesla', d:'Clé et plaque : décharges, et de quoi tenir.', w:['r_clef', 'x_robot_c00'], st:{ mag:1.3, hp:1.1, str:0.75, agi:0.85 }, pf:['arcane', 'pierre', 'eclair', 'r_emp'], key:'r_laser', oc:0.6, on:2 },
      { id:'batterie', n:'Batterie', d:'Canon et plaque : sorts et tirs de loin.', w:['r_canon', 'x_robot_c00'], st:{ mag:1.45, spd:1.05, hp:0.85, str:0.75, agi:0.9 }, pf:['arcane', 'eclair', 'r_missile'], key:'eclair', oc:1, on:2 },
      { id:'canon', n:'Artillerie', d:'Canons à énergie : gros tirs, étourdissement, portée.', w:['r_clef', 'x_robot_c00'], st:{ mag:1.4, spd:0.9, hp:1.0, str:0.7, agi:0.8 }, pf:['arcane', 'pierre', 'eclair', 'r_missile'], key:'r_laser', oc:0.6, on:2 }],
    pois:null },
  squelette:{
    tank:[{ id:'rempart', n:'Ossuaire', d:'Fémur et garde de tibia : encaisse et attire les coups.', w:['s_femur', 'x_squelette_c00'], st:{ hp:1.4, str:0.9, agi:0.9, spd:0.9, mag:0.9 }, pf:['pierre', 'colosse', 'phenix', 'immortel'], key:'provoc' },
      { id:'lourd', n:'Faucheur', d:'Une grande faux : encaisse et fauche tout.', w:['s_faux'], st:{ hp:1.25, str:1.15, agi:0.85, spd:0.85, mag:0.9 }, pf:['colosse', 'phenix', 'pierre', 'rage'], key:'provoc' },
      { id:'esq', n:'Pirate', d:'Sabre et fémur : attire les coups, les esquive, riposte.', w:['s_sabre', 's_femur'], st:{ agi:1.3, spd:1.05, hp:1.1, str:0.9, mag:0.65 }, dg:0.2, pf:['acro', 'felin', 'vif', 'contre', 'ombre'], xs:['provoc', 'defi', 'marque', 'elan', 'entrave'], key:'defi' },
      { id:'armure', n:'Carapace d’os', d:'Os épais : l’armure devient une arme.', w:['s_femur', 'x_squelette_c00'], st:{ hp:1.35, str:1.0, agi:0.85, spd:0.85, mag:0.95 }, pf:['pierre', 'colosse', 'phenix', 'immortel'], key:'provoc' },
      { id:'epines', n:'Cage thoracique', d:'Côtes acérées : chaque coup reçu se paie.', w:['s_sabre', 'x_squelette_c00'], st:{ hp:1.3, str:1.05, agi:0.85, spd:0.85, mag:0.95 }, pf:['epines', 'contre', 'pierre', 'colosse'], key:'provoc' }],
    melee:[{ id:'brute', n:'Moissonneur', d:'Faux à deux mains : fauche, rien ne la bloque.', w:['s_faux'], st:{ str:1.35, hp:1.05, agi:0.9, mag:0.7 }, pf:['rage', 'hercule', 'sang', 'ombre'], key:'s_fureur' },
      { id:'ecras', n:'Cogne-crâne', d:'Crâne maudit et fémur : assomme à tour de bras.', w:['s_crane', 's_femur'], st:{ str:1.25, hp:1.15, agi:0.85, spd:0.95, mag:0.8 }, pf:['rage', 'hercule', 'bond'], key:'s_fureur' },
      { id:'lames', n:'Corsaire', d:'Sabre et crâne : deux coups par tour.', w:['s_sabre', 's_crane'], st:{ str:1.25, spd:1.15, hp:0.9, mag:0.7 }, pf:['rage', 'sang', 'ombre', 'hercule'], key:'ombre' }],
    heal:[{ id:'passeur', n:'Passeur', d:'Faux à deux mains : ramène les alliés du bord.', w:['s_faux'], st:{ mag:1.4, spd:1.05, hp:0.9, str:0.7, agi:0.95 }, pf:['phenix', 'arcane', 'second'], key:'soin' },
      { id:'veilleur', n:'Veilleur des tombes', d:'Fémur et garde : soigne et tient debout.', w:['s_femur', 'x_squelette_c00'], st:{ mag:1.25, hp:1.15, str:0.75, agi:0.85 }, pf:['pierre', 'phenix', 'arcane'], key:'soin' },
      { id:'ossuaire', n:'Gardien du charnier', d:'Os dressés : soigne en encaissant, relève les siens.', w:['s_femur', 'x_squelette_c00'], st:{ hp:1.25, mag:1.2, str:0.7, agi:0.85 }, pf:['pierre', 's_armure', 'second', 'phenix'], key:'soin' }],
    mage:[{ id:'liche', n:'Liche', d:'Crâne maudit et garde : sorts d’outre-tombe, et de quoi tenir.', w:['s_crane', 'x_squelette_c00'], st:{ mag:1.3, hp:1.1, str:0.75, agi:0.85 }, pf:['arcane', 'pierre', 's_hurlement'], key:'s_spectre', oc:0.6, on:2 },
      { id:'faux', n:'Faux des âmes', d:'Faux à deux mains : sorts puissants, peu de vie.', w:['s_faux'], st:{ mag:1.45, spd:1.05, hp:0.85, str:0.75, agi:0.9 }, pf:['arcane', 's_spectre', 's_hurlement'], key:'s_spectre', oc:1, on:2 },
      { id:'hante', n:'Hanteur', d:'Malédictions spectrales : affaiblit, hante, étourdit.', w:['s_crane', 'x_squelette_c00'], st:{ mag:1.4, agi:1.05, hp:0.95, str:0.7, spd:0.85 }, pf:['arcane', 's_hurlement', 'pierre', 'ombre'], key:'s_spectre', oc:0.6, on:2 }],
    pois:[{ id:'peste', n:'Pestiféré', d:'Crâne maudit et garde : peste, malédictions.', w:['s_crane', 'x_squelette_c00'], st:{ mag:1.25, agi:1.15, hp:1, str:0.8, spd:0.8 }, pf:['s_malediction', 'x_squelette_s01', 'x_squelette_s11', 'x_squelette_s21', 'x_squelette_s31', 'x_squelette_s41', 'f_peste', 'ombre', 'pierre'], xs:['fleau', 'malediction', 'brise', 'entrave', 'lenteur'], key:'s_malediction' },
      { id:'necro', n:'Nécromant', d:'Faux à deux mains : affaiblit toute l’équipe adverse.', w:['s_faux'], st:{ mag:1.35, spd:1.05, hp:0.9, str:0.75, agi:0.95 }, pf:['s_malediction', 'x_squelette_s01', 'x_squelette_s21', 'x_squelette_s41', 'f_peste'], xs:['malediction', 'brise', 'lenteur', 'fleau', 'entrave'], key:'malediction' },
      { id:'faucheur', n:'Faucheur de peste', d:'Faux empoisonnée : fauche, assomme, propage la peste.', w:['s_faux'], st:{ mag:1.2, str:1.1, hp:0.95, agi:0.85, spd:0.8 }, pf:['s_malediction', 'poison', 'pierre', 'vampire'], xs:['fleau', 'malediction', 'brise', 'entrave', 'lenteur'], key:'s_malediction' }],
    dist:null },
  orc:{
    tank:[{ id:'rempart', n:'Pavois', d:'Massue et garde de bois : encaisse et attire les coups.', w:['o_massue', 'x_orc_c00'], st:{ hp:1.4, str:0.85, agi:0.85, spd:0.9 }, pf:['pierre', 'contre', 'colosse', 'immortel'], key:'provoc' },
      { id:'lourd', n:'Mur de muscles', d:'Grande hache : encaisse et rend les coups.', w:['o_hache'], st:{ hp:1.25, str:1.15, agi:0.8, spd:0.8 }, pf:['colosse', 'contre', 'pierre', 'rage'], key:'provoc' },
      { id:'esq', n:'Chapardeur', d:'Machette et os : attire les coups, les esquive, riposte.', w:['o_machette', 'o_os'], st:{ agi:1.3, spd:1.0, hp:1.0, str:0.7 }, dg:0.2, pf:['acro', 'felin', 'vif', 'contre'], xs:['provoc', 'defi', 'marque', 'elan', 'entrave'], key:'defi' },
      { id:'armure', n:'Cuirassier', d:'Peaux épaisses et plaques : tenir, puis écraser.', w:['o_massue', 'x_orc_c00'], st:{ hp:1.35, str:1.0, agi:0.85, spd:0.85, mag:0.95 }, pf:['pierre', 'colosse', 'contre', 'immortel'], key:'provoc' },
      { id:'epines', n:'Hérisseur', d:'Piques et crocs : on ne frappe pas un orc sans saigner.', w:['o_machette', 'x_orc_c00'], st:{ hp:1.3, str:1.05, agi:0.85, spd:0.85, mag:0.95 }, pf:['epines', 'contre', 'pierre', 'colosse'], key:'provoc' }],
    melee:[{ id:'brute', n:'Massacreur', d:'Grande hache : des coups énormes.', w:['o_hache'], st:{ str:1.35, hp:1.0, agi:0.8, spd:0.85 }, pf:['rage', 'hercule', 'sang', 'o_rugissement'], key:'o_fureur' },
      { id:'ecras', n:'Cogneur', d:'Massue et os : frappe lourd et assomme.', w:['o_massue', 'o_os'], st:{ str:1.25, hp:1.15, agi:0.75, spd:0.85 }, pf:['rage', 'hercule', 'brise', 'o_rocher'], key:'o_fureur' },
      { id:'lames', n:'Taillandier', d:'Machette et massue : deux coups par tour.', w:['o_machette', 'o_massue'], st:{ str:1.25, spd:1.15, hp:0.8, agi:0.8 }, pf:['rage', 'hercule', 'sang', 'rafale'], key:'o_fureur' }],
    heal:[{ id:'chaman', n:'Chaman', d:'Os de géant et garde : soigne et tient debout.', w:['o_os', 'x_orc_c00'], st:{ hp:1.2, spd:1.2, str:0.8, agi:0.8 }, pf:['pierre', 'contre', 'second'], key:'soin' },
      { id:'grand', n:'Grand chaman', d:'Grande hache : soigne fort, frappe encore.', w:['o_hache'], st:{ spd:1.25, str:1.05, hp:0.95, agi:0.75 }, pf:['vif', 'colosse', 'second'], key:'soin' },
      { id:'totem', n:'Gardien des totems', d:'Totems de pierre : soigne en encaissant, protège la horde.', w:['o_os', 'x_orc_c00'], st:{ hp:1.3, str:0.9, spd:1.0, agi:0.75 }, pf:['o_peau', 'pierre', 'phenix', 'epines'], key:'soin' }],
    pois:[{ id:'marmite', n:'Marmiton', d:'Os de géant et garde : marmites et gaz de guerre.', w:['o_os', 'x_orc_c00'], st:{ str:1.2, agi:1.1, spd:0.85, hp:0.85 }, pf:['o_marmite', 'x_orc_s12', 'x_orc_s32', 'f_gazorc', 'bombe', 'pierre'], xs:['fleau', 'malediction', 'brise', 'entrave', 'lenteur'], key:'o_marmite' },
      { id:'chef', n:'Chef de horde', d:'Massue et garde : galvanise la horde.', w:['o_massue', 'x_orc_c00'], st:{ hp:1.15, str:1.1, agi:0.85, spd:0.9 }, pf:['o_marmite', 'x_orc_s12', 'o_rugissement', 'pierre'], xs:['hymne', 'beni', 'hate', 'brise', 'malediction'], key:'hymne' },
      { id:'lames', n:'Lame empoisonnée', d:'Machette enduite : frappes rapides, poison vif.', w:['o_machette', 'o_os'], st:{ str:1.1, agi:1.2, spd:0.9, hp:0.8 }, pf:['o_marmite', 'poison', 'felin', 'vampire'], xs:['fleau', 'malediction', 'brise', 'entrave', 'lenteur'], key:'o_marmite' }],
    dist:null, mage:null },
  golem:{
    tank:[{ id:'rempart', n:'Muraille', d:'Pioche et garde de terre : encaisse et attire les coups.', w:['g_pioche', 'x_golem_c00'], st:{ hp:1.4, str:0.85, agi:0.85, spd:0.9 }, pf:['pierre', 'contre', 'colosse', 'immortel'], key:'provoc' },
      { id:'lourd', n:'Menhir', d:'Bloc de pierre : encaisse et assomme.', w:['g_bloc'], st:{ hp:1.25, str:1.15, agi:0.8, spd:0.8 }, pf:['colosse', 'pierre', 'contre', 'rage'], key:'provoc' },
      { id:'armure', n:'Granit', d:'Roche épaisse : l’armure s’écrase sur l’ennemi.', w:['g_pioche', 'x_golem_c00'], st:{ hp:1.35, str:1.0, agi:0.85, spd:0.85, mag:0.95 }, pf:['pierre', 'colosse', 'contre', 'immortel'], key:'provoc' },
      { id:'epines', n:'Cactus de pierre', d:'Éclats de roc : chaque coup reçu éclate en pointes.', w:['g_bloc'], st:{ hp:1.3, str:1.05, agi:0.85, spd:0.85, mag:0.95 }, pf:['epines', 'contre', 'pierre', 'colosse'], key:'provoc' }],
    melee:[{ id:'brute', n:'Éboulis', d:'Bloc de pierre : frappe lourd et assomme.', w:['g_bloc'], st:{ str:1.35, hp:1.0, agi:0.8, spd:0.85 }, pf:['rage', 'hercule', 'brise', 'g_eboulement'], key:'g_colere' },
      { id:'ecras', n:'Bûcheron', d:'Tronc et pioche : de gros coups, sans relâche.', w:['g_tronc', 'g_pioche'], st:{ str:1.25, hp:1.15, agi:0.75, spd:0.85 }, pf:['rage', 'hercule', 'g_magma'], key:'g_colere' },
      { id:'lames', n:'Cristaux', d:'Lame de cristal et pioche : deux coups, critiques.', w:['g_cristal', 'g_pioche'], st:{ str:1.25, spd:1.15, hp:0.8, agi:0.8 }, pf:['rage', 'sang', 'contre', 'hercule'], key:'g_colere' }],
    heal:[{ id:'druide', n:'Druide de cristal', d:'Lame de cristal et garde de terre : soigne et frappe juste.', w:['g_cristal', 'x_golem_c00'], st:{ spd:1.2, str:1.1, hp:0.9, agi:0.8 }, pf:['pierre', 'second', 'g_lierre'], key:'soin' },
      { id:'source', n:'Source', d:'Bloc de pierre : soigne fort, encaisse un peu.', w:['g_bloc'], st:{ spd:1.25, hp:1.1, str:0.85, agi:0.8 }, pf:['colosse', 'second', 'g_lierre'], key:'soin' },
      { id:'mousse', n:'Gardien de mousse', d:'Pierre vivante : soigne en encaissant, repousse en lentement.', w:['g_pioche', 'x_golem_c00'], st:{ hp:1.3, spd:1.0, str:1.0, agi:0.7 }, pf:['pierre', 'g_lierre', 'second', 'phenix'], key:'soin' }],
    dist:null, mage:null, pois:null },
  elem:{
    tank:[{ id:'rempart', n:'Égide', d:'Sceptre, garde de souffle et Prisme de givre : encaisse et gèle.', w:['e_sceptre', 'x_elem_c00', 'e_prisme'], st:{ hp:1.3, mag:1.1, agi:0.8, spd:0.8 }, pf:['pierre', 'contre', 'phenix', 'colosse'], key:'provoc' },
      { id:'esq', n:'Brise', d:'Bâton, garde et Braise vivante : esquive, glisse, riposte.', w:['e_baton', 'x_elem_c00', 'e_braise'], st:{ agi:1.2, spd:1.05, hp:1.0, mag:0.9 }, dg:0.2, pf:['acro', 'felin', 'vif', 'contre'], xs:['provoc', 'defi', 'marque', 'elan', 'entrave'], key:'defi' },
      { id:'lourd', n:'Cristal vivant', d:'Sceptre et Prisme de givre : serre, gèle, tient le choc.', w:['e_sceptre', 'e_prisme'], st:{ hp:1.25, mag:1.1, agi:0.75, spd:0.8 }, pf:['colosse', 'pierre', 'contre', 'phenix'], key:'provoc' },
      { id:'armure', n:'Cristallisé', d:'Cristal épais : l’armure devient lumière.', w:['e_sceptre', 'x_elem_c00'], st:{ hp:1.35, mag:1.05, agi:0.8, spd:0.8 }, pf:['pierre', 'colosse', 'contre', 'phenix'], key:'provoc' },
      { id:'epines', n:'Éclats', d:'Aiguilles de lumière : toucher, c’est se blesser.', w:['e_baton', 'x_elem_c00'], st:{ hp:1.3, mag:1.1, agi:0.8, spd:0.8 }, pf:['epines', 'contre', 'pierre', 'colosse'], key:'provoc' }],
    heal:[{ id:'source', n:'Source vive', d:'Bâton, garde et Braise vivante : soigne fort.', w:['e_baton', 'x_elem_c00', 'e_braise'], st:{ mag:1.3, hp:1.1, agi:0.6 }, pf:['arcane', 'phenix', 'second'], key:'soin' },
      { id:'gardien', n:'Gardien de cristal', d:'Sceptre, garde et Prisme de givre : soigne et tient.', w:['e_sceptre', 'x_elem_c00', 'e_prisme'], st:{ hp:1.25, mag:1.15, agi:0.6 }, pf:['pierre', 'phenix', 'second'], key:'soin' },
      { id:'aurore', n:'Aurore', d:'Lumière douce : soigne en encaissant, protège d’un halo.', w:['e_baton', 'x_elem_c00', 'e_braise'], st:{ mag:1.25, hp:1.15, agi:0.6 }, pf:['arcane', 'phenix', 'second', 'e_reforme'], key:'soin' }],
    mage:[{ id:'arcan', n:'Arcaniste', d:'Bâton, garde et Braise vivante : sorts puissants.', w:['e_baton', 'x_elem_c00', 'e_braise'], st:{ mag:1.45, hp:0.95, agi:0.6 }, pf:['arcane', 'pyro', 'e_cataclysme'], key:'e_nova', oc:1, on:2 },
      { id:'prisme', n:'Prisme', d:'Sceptre, garde et Prisme de givre : sorts, et de quoi tenir.', w:['e_sceptre', 'x_elem_c00', 'e_prisme'], st:{ mag:1.3, hp:1.1, agi:0.6 }, pf:['arcane', 'pierre', 'givre', 'e_cataclysme'], key:'e_nova', oc:0.6, on:2 },
      { id:'vent', n:'Danseur d’astres', d:'Étincelles et vitesse : esquive, frappe par surprise, éclairs.', w:['e_baton', 'x_elem_c00', 'e_braise'], st:{ mag:1.35, agi:0.9, hp:0.9 }, pf:['arcane', 'acro', 'eclair', 'e_nova'], key:'e_nova', oc:0.6, on:2 }],
    pois:[{ id:'brume', n:'Brume', d:'Sceptre, garde et Poison astral : empoisonne et affaiblit.', w:['e_sceptre', 'x_elem_c00', 'x_elem_s01'], st:{ mag:1.25, hp:1.1, agi:0.65 }, pf:['poison', 'x_elem_s21', 'x_elem_s41', 'arcane'], xs:['fleau', 'malediction', 'brise', 'entrave', 'lenteur'], key:'poison' },
      { id:'miasme', n:'Miasme', d:'Bâton, garde et Poison astral : affaiblit toute l’équipe adverse.', w:['e_baton', 'x_elem_c00', 'x_elem_s01'], st:{ mag:1.35, hp:1.0, agi:0.65 }, pf:['poison', 'x_elem_s21', 'arcane'], xs:['malediction', 'brise', 'lenteur', 'fleau', 'entrave'], key:'malediction' },
      { id:'orage', n:'Orage toxique', d:'Nuages chargés : poison et étourdissement.', w:['e_sceptre', 'x_elem_c00', 'x_elem_s01'], st:{ mag:1.25, hp:1.05, agi:0.7 }, pf:['poison', 'x_elem_s21', 'arcane', 'eclair'], xs:['fleau', 'malediction', 'brise', 'entrave', 'lenteur'], key:'poison' }],
    melee:null, dist:null } };
/* OPTION (désactivée) : Distance pour squelette / orc / golem avec l'arme de jet générée COMMUNE de la race (x_<race>_w.., rareté 0) — à décider : la consigne excluait les variantes x_ comme armes de départ.
   Note : les cartes de soutien Pluie de flèches / Tir du traqueur exigent une arme « thr » (xsOk) ; aucune arme de race (Bras-canon compris) n'est « thr » : ces deux cartes restent hors de portée des races. */
var XSTYR_XD = true; /* 17/12 : validé par le responsable */
var XSTYRX = {
  squelette:[{ id:'lancier', n:'Archer d’os', d:'Arc d’os et garde : frappe de loin.', w:['s_arcos', 'x_squelette_c00'], st:{ agi:1.15, spd:1.2, hp:1.05, str:0.8, mag:0.8 }, pf:['felin', 'vif', 'premier', 's_spectre'], key:'s_spectre' },
    { id:'lanceur', n:'Chasseur de tombes', d:'Arc d’os et fémur : tire, puis finit au corps à corps.', w:['s_arcos', 's_femur'], st:{ agi:1.1, spd:1.15, str:1.0, hp:0.95, mag:0.7 }, pf:['felin', 'vif', 'premier', 'sang'], key:'s_spectre' },
    { id:'piege', n:'Spectre des os', d:'Arc d’os et crâne maudit : marque et affaiblit de loin.', w:['s_arcos', 's_crane'], st:{ agi:1.15, spd:1.1, mag:1.0, hp:0.9, str:0.7 }, pf:['s_malediction', 'vif', 'premier', 'felin'], key:'s_malediction' }],
  orc:[{ id:'tomahawk', n:'Lanceur de javelots', d:'Javelot et garde : de loin, bien protégé.', w:['o_javelot', 'x_orc_c00'], st:{ spd:1.1, agi:1.05, hp:1.05, str:0.95 }, pf:['felin', 'vif', 'premier', 'o_rocher'], key:'o_rocher' },
    { id:'lanceur', n:'Chasseur de trophées', d:'Javelot et os de géant : assomme de loin et de près.', w:['o_javelot', 'o_os'], st:{ str:1.1, spd:1.05, agi:1.0, hp:1.0 }, pf:['felin', 'vif', 'rage', 'o_rocher'], key:'o_rocher' },
    { id:'piege', n:'Harceleur de la horde', d:'Javelot et massue : cris, marques, aucun répit.', w:['o_javelot', 'o_massue'], st:{ spd:1.15, agi:1.05, str:1.0, hp:0.9 }, pf:['o_rugissement', 'vif', 'premier', 'felin'], key:'o_rugissement' }],
  elem:[{ id:'trait', n:'Archer astral', d:'Trait d’énergie et garde : frappe de loin.', w:['e_trait', 'x_elem_c00', 'e_prisme'], st:{ spd:1.2, agi:1.15, hp:1.0, mag:0.9 }, pf:['felin', 'vif', 'premier', 'e_braise'], key:'e_braise' },
    { id:'lanceur', n:'Comète', d:'Trait d’énergie et Braise vivante : décharges et vitesse.', w:['e_trait', 'e_braise'], st:{ spd:1.25, agi:1.1, mag:1.0, hp:0.9 }, pf:['felin', 'vif', 'e_braise', 'premier'], key:'e_braise' },
    { id:'piege', n:'Étoile glacée', d:'Trait d’énergie et Prisme de givre : ralentit et marque.', w:['e_trait', 'e_prisme'], st:{ spd:1.15, agi:1.1, mag:1.1, hp:0.9 }, pf:['e_prisme', 'vif', 'premier', 'felin'], key:'e_prisme' }],
  golem:[{ id:'pic', n:'Frondeur', d:'Fronde de roc et garde : frappe de loin.', w:['g_fronde', 'x_golem_c00'], st:{ spd:1.2, agi:1.15, hp:1.0, str:0.65 }, pf:['felin', 'vif', 'premier', 'g_magma'], key:'g_magma' },
    { id:'lanceur', n:'Tailleur de pierre', d:'Fronde et pioche : des éclats qui assomment.', w:['g_fronde', 'g_pioche'], st:{ str:1.0, spd:1.1, agi:1.0, hp:1.0 }, pf:['felin', 'vif', 'premier', 'g_magma'], key:'g_magma' },
    { id:'piege', n:'Sentinelle de roc', d:'Fronde et bloc de pierre : tire de loin, ne bouge pas.', w:['g_fronde', 'g_bloc'], st:{ hp:1.2, spd:1.0, agi:0.9, str:0.9 }, pf:['pierre', 'felin', 'vif', 'premier'], key:'g_magma' }] };
if (XSTYR_XD) for (const r in XSTYRX) XSTYR[r].dist = XSTYRX[r];
/* CARTES DE CLASSE DE LA RACE (XCRF, lu par xcFit) : comptent pour la classe en plus des pf du style. Compagnons de race par rôle (Défense → Tank, Soutien → Soigneur), armes de jet de race → Distance, techniques de race → Mêlée/Mage, poisons de race → Empoisonneur. */
(function(){ const pets = (r, role) => racePool(r).filter(id => SK[id] && !SK[id].dun && PETROLE[id] === role), reach = r => racePool(r).filter(id => SK[id] && !SK[id].dun && isWpn(id) && (SK[id].reach || SK[id].thr));
  const T = { robot:{ tank:pets('robot', 'D').concat('r_blind'), heal:pets('robot', 'S'), melee:['r_surcad', 'bond', 'rafale'], dist:reach('robot').concat('r_laser', 'r_missile'), mage:['r_laser', 'r_emp', 'r_missile', 'eclair'] },
    squelette:{ tank:pets('squelette', 'D').concat('s_armure', 's_revient'), heal:pets('squelette', 'S').concat('s_revient'), melee:['s_fureur', 'ombre', 'bond'], dist:reach('squelette'), mage:['s_spectre', 's_malediction', 's_hurlement', 'ombre'], pois:['s_malediction', 'x_squelette_s01', 'x_squelette_s11', 'x_squelette_s21', 'x_squelette_s31', 'x_squelette_s41', 'f_peste'] },
    orc:{ tank:pets('orc', 'D').concat('o_peau', 'o_vengeance'), heal:pets('orc', 'S'), melee:['o_fureur', 'o_rugissement', 'o_rocher', 'bond'], dist:reach('orc'), pois:['o_marmite', 'x_orc_s12', 'x_orc_s32', 'f_gazorc'] },
    golem:{ tank:pets('golem', 'D').concat('g_granit', 'g_eclats'), heal:pets('golem', 'S').concat('g_lierre'), melee:['g_colere', 'g_eboulement', 'g_magma', 'bond'], dist:reach('golem') },
    elem:{ tank:pets('elem', 'D').concat('e_barriere', 'e_miroir'), heal:pets('elem', 'S').concat('e_reforme'), mage:['e_nova', 'e_prisme', 'e_braise', 'e_cataclysme'], pois:['poison', 'x_elem_s01', 'x_elem_s21', 'x_elem_s41'] } };
  for (const r in T) { XCRF[r] = XCRF[r] || {}; for (const k in T[r]) XCRF[r][k] = [...new Set((XCRF[r][k] || []).concat(T[r][k]))].filter(id => SK[id]); } })();
/* HABILLAGE DE RACE DES CARTES DE SOUTIEN (affichage seulement, effets identiques) — table prête, NON branchée : xsNmR(k, race) rend { n, ic } ; à utiliser là où XSUP[k].n / .ic sont affichés si on le décide. */
var XSUPR = {
  robot:{ provoc:['Sirène d’alerte', '🚨'], defi:['Verrouillage de cible', '🎯'], soin:['Réparation d’urgence', '🔧'], sgroupe:['Nanorobots', '🦠'], rempart:['Champ de force', '🔰'], hymne:['Surrégime', '⚙️'], malediction:['Brouillage', '📡'], lenteur:['Rouille', '🐌'], nova:['Décharge EMP', '⚡'] },
  squelette:{ provoc:['Glas funèbre', '🔔'], defi:['Regard du revenant', '💀'], soin:['Os ressoudés', '🦴'], sgroupe:['Rite des tombes', '⚰️'], rempart:['Mur d’ossements', '🦴'], hymne:['Danse macabre', '☠️'], malediction:['Malédiction des morts', '🕯️'], lenteur:['Froid du tombeau', '🥶'] },
  orc:{ provoc:['Cri de défi', '🗣️'], defi:['Duel de clan', '🪓'], soin:['Bandage de chaman', '🩹'], sgroupe:['Grog de la horde', '🍺'], rempart:['Mur de boucliers', '🛡️'], hymne:['WAAAGH !', '👹'], malediction:['Totem maudit', '🗿'], lenteur:['Boue des marais', '🐌'] },
  golem:{ provoc:['Grondement', '⛰️'], defi:['Poing levé', '✊'], soin:['Mousse cicatrisante', '🌿'], sgroupe:['Source souterraine', '💧'], rempart:['Mur de roche', '🪨'], hymne:['Tremblement', '🌋'], malediction:['Poussière', '🌫️'], lenteur:['Sables mouvants', '⏳'] },
  elem:{ provoc:['Phare astral', '🌟'], defi:['Œil de l’orage', '🌀'], soin:['Flux de mana', '💠'], sgroupe:['Pluie d’étoiles', '✨'], rempart:['Voile de brume', '🌫️'], hymne:['Harmonie', '🎶'], malediction:['Éclipse', '🌑'], lenteur:['Gel du temps', '❄️'] } };
var xsNmR = (k, race) => { const x = XSUPR[race] && XSUPR[race][k], b = XSUP[k] || {}; return x ? { n:x[0], ic:x[1] } : { n:b.n, ic:b.ic }; };
/* xcStyles : XSTY pour l'humain, XSTYR pour les autres races (classe absente ou null = grisée ; classe « pois » lue dynamiquement : sans XCLS.pois elle n'apparaît simplement pas) */
xcStyles = function(k, race){ race = race || 'humain'; k = xcK(k); const ck = k + '|' + race; if (XSTYC[ck]) return XSTYC[ck];
  const L = !XCLS[k] ? [] : race === 'humain' ? (XSTY[k] || []) : ((XSTYR[race] && XSTYR[race][k]) || []);
  return (XSTYC[ck] = L.filter(S => S.w.every(id => SK[id]))); };
for (const k in XSTYC) delete XSTYC[k];
/* 17/12 : icônes des armes de tir/jet générées des races (elles héritaient toutes du trident) */
for (const id in SK) if (/^x_/.test(id) && SK[id].reach && isWpn(id)) { const n = SK[id].n || '', ic = /canon|rail/i.test(n) ? '🔫' : /tomahawk/i.test(n) ? '🪓' : /lance d’os/i.test(n) ? '🦴' : /^pic /i.test(n) ? '⛰️' : ''; if (ic) ICO[id] = ic; }
const xcSt = (x, race) => { const L = xcStyles(x, race), sid = String(x || '').split(':')[1] || (String(x) === 'esq' ? 'esq' : ''); return L.find(S => S.id === sid) || L[0] || null; };
const xcV = x => x === '-' || !!XCLS[xcK(x)];
const xcN = (x, race) => { if (x === '-') return '-'; const S = xcSt(x, race); return S ? xcK(x) + ':' + S.id : xcK(x); };
const xcKitOf = (C, race) => { const k = Object.keys(XCLS).find(x => XCLS[x] === C), m = XCRK[race]; return !m ? C.kit : m[k] || null; };
const xcPair = (a, b) => (XCLS[xcK(a)] || XCLS[xcK(b)]) && xcV(a) && xcV(b) ? [a, b] : null; // duo : au moins une classe, l'autre peut être « Libre »
const xcOk = (race, k) => !!XCLS[xcK(k)] && xcStyles(k, race).length > 0;
const RACEPL = { humain:'humains', robot:'robots', squelette:'squelettes', orc:'orcs', golem:'golems', elem:'esprits' };
function xcApply(c, x){ const k = xcK(x), C = XCLS[k], S = C && xcSt(x, raceOf(c)); if (!C || !S) return c; c.__xc = k + ':' + S.id; { const lv = Math.round(+String(x).split(':')[2]); if (lv >= 1 && lv <= 10) c.__xl = lv; else delete c.__xl; const sv = Math.round(+String(x).split(':')[3]); if (sv >= 1 && sv <= 5 && !XFREE) c.__xsn = sv; else delete c.__xsn; /* 21/12 : le niveau de STYLE voyage aussi (duo en direct : mêmes cartes débloquées des deux côtés) */ }
  if (XFREE) c.__xf = 1; else delete c.__xf; const ST = XFREE ? xcAvgSt(k, raceOf(c)) : S.st;
  for (const q in ST) if ((c[q] || 0) > 0) c[q] = Math.max(1, Math.round(c[q]*ST[q]));
  for (const id of S.w) if (SK[id] && !c.sk.includes(id)) c.sk.push(id); // les armes du style seulement (17/12 : plus de carte offerte)
  if (S.dg) c.__xd = +(S.dg*Math.min(1, Math.max(0, (XDG.L1 - (c.lvl || 1))/(XDG.L1 - XDG.L0)))).toFixed(3); /* style Esquive : esquive de style aux bas niveaux, qui s'efface quand l'Agilité (×1,35) suffit (voir XDG) */
  c.wp = {}; return c; }
const xcCS = c => { const x = c && c.__xc; return x ? [XCLS[xcK(x)], xcSt(x, raceOf(c))] : [null, null]; };
// carte clé du style, proposée (pas offerte) dans la 1re récompense de départ
function xcKeyIn(c, L, sup){ const [, S] = xcCS(c); if (c && c.__xf) return L; if (!S || !S.key || !L.length) return L; const K = S.key;
  if (L.some(o => o && o.id === K)) return L; let o = null;
  if (XSUP[K]) { if (sup && !(c.xs || []).includes(K) && xsOk(c, K)) o = { t:'xs', id:K, n:sup === true ? 2 : sup }; }
  else if (SK[K] && !c.sk.includes(K)) { let ok = true; try { ok = !blocked(c, K); } catch (_) {} if (ok) o = { t:'sk', id:K }; }
  if (o) L[0] = o; return L; }
const xcFit = (C, o, race, S) => { if (!o || o.t === 'xs') return false; const id = o.id || o.rep, k = Object.keys(XCLS).find(x => XCLS[x] === C), rf = race && XCRF[race] && XCRF[race][k]; if (id && rf && rf.includes(id)) return true; const pf = S && S.pf ? S.pf : C.pf, b = id && ((SK[id] && (SK[id].alias || SK[id].dup)) || id); if (S && S.ex) return !!(id && (pf.includes(b) || pf.includes(id))); /* 20/12 : style EXCLUSIF : seules ses cartes comptent */ return C.cat.includes(ocatOf(o)) || (id && (pf.includes(b) || pf.includes(id))) || xRole(o) === C.r; };
const xcTag = (x, race) => { const C = XCLS[xcK(x)], S = C && xcSt(x, race); return C ? `<span class="xrole xcls" style="--xr:${XROLE[C.r][2]}">${C.ic} ${C.s}${S ? ' · ' + esc(S.n) : ''}</span>` : ''; };
const xcAvgSt = (k, race) => { const L = xcStyles(k, race), o = {}; for (const S of L) for (const q in S.st) o[q] = (o[q] || 0) + S.st[q]; for (const q in o) o[q] = +(o[q]/Math.max(1, L.length)).toFixed(3); return o; };
const xcStats = C => Object.keys(C.st).filter(q => C.st[q] !== 1).map(q => `<span class="xcst ${C.st[q] >= 1 ? 'up' : 'dn'}">${XCSTN[q]} ${C.st[q] >= 1 ? '+' : '−'}${Math.round(Math.abs(C.st[q] - 1)*100)} %</span>`).join('');
const xcKit = S => S.w.filter(id => SK[id]).map(id => `<span class="xckt"><i aria-hidden="true">${ICO[id] || ICO[SK[id].dup] || '🃏'}</i>${esc(SK[id].n.replace(/ \(2\)$/, ''))}</span>`).join('');
const xcKeyN = S => { const K = S && S.key; return !K ? '' : XSUP[K] ? `${XSUP[K].ic} ${XSUP[K].n}` : SK[K] ? `${ICO[K] || '🃏'} ${SK[K].n}` : ''; };
/* choix des classes : une ligne par cogneur, 6 classes ; composition libre (suggestion par défaut) */
/* 18/12 : prochaine carte de classe à débloquer (niveau de classe du compte) */
const xsuNext = (key, n, race) => { try { const U = xsuTab(race)[xsxKey(key)]; if (!U) return ''; const nx = Math.min(...Object.values(U).filter(v => v > n)); if (!isFinite(nx)) return `<p class="xcnx xsxn small"><b>🔓 Cartes du style : toutes débloquées</b></p>`; return `<p class="xcnx xsxn small"><b>🔓 Niv. ${nx} de style</b>${Object.keys(U).filter(id => U[id] === nx && XSUP[id]).map(id => `<i>${esc(XSUP[id].n)}</i>`).join('')}</p>`; } catch (_) { return ''; } };
const xsxLine = (b, key) => { try { const L = xsxOf(b, key); return `<p class="xsxl small" title="Maîtrise du style pour ${esc(b.name)} : +${Math.round(XSX.b*100)} % PV/Force/Magie par niveau au-dessus du 1er (hors ligne)"><b>🏅 Style niv. ${L.n}/${XSX.max}</b><span class="xsxb"><i style="width:${Math.round(L.p*100)}%"></i></span>${L.n > 1 ? `<span class="dim">+${L.n - 1} %</span>` : ''}</p>${xsuNext(key, L.n, raceOf(b))}`; } catch (_) { return ''; } };
function xcNextHtml(k){ return xcCapHtml(k) + xcNextHtml0(k); }
function xcCapHtml(k){ try { const rk = typeof trvRkSelG === 'function' ? trvRkSelG() : 1, L = xcxRkCap(rk), n = xcxOf(k).n || 1; if (L >= XCX.max) return ''; return n >= L ? `<p class="xcnx xccap small"><b>📈 Rang ${rk} : niveau de classe plafonné à ${L}</b><i>monte de rang pour progresser</i></p>` : `<p class="xcnx xccap small"><b>📈 Rang ${rk} : jusqu’au niv. ${L}</b><i>niv. ${n} aujourd’hui</i></p>`; } catch (_) { return ''; } }
function xcNextHtml0(k){ try { const U = XCU[k]; if (!U || typeof xcxOf !== 'function') return ''; const lv = xcxOf(k).n || 1, nx = Math.min(...Object.values(U).filter(v => v > lv)); if (!isFinite(nx)) return `<p class="xcnx small"><b>🔓 Tout est débloqué</b></p>`; const nm = Object.keys(U).filter(id => U[id] === nx).map(id => `<i>${esc((XSUP[id] && XSUP[id].n) || id)}</i>`).join(''); return `<p class="xcnx small"><b>🔓 Niv. ${nx} de classe</b>${nm}</p>`; } catch (_) { return ''; } }
/* 31/12 : classe CONSEILLÉE pour un cogneur (stat de son arme, répartition de ses points, sorts de poison/magie, familiers) */
function xcRec(b){ const r = raceOf(b), ok = q => !!XCLS[q] && xcOk(r, q); let sc = { melee:0, tank:0, heal:0, dist:0, mage:0, pois:0 };
  try { const f = (typeof stpFrac === 'function' ? stpFrac(b) : {}) || {}, hp = f.hp || 0;
    const ws = (typeof weaponsEq === 'function' ? weaponsEq(b) : []).filter(w => SK[w] && SK[w].dmg), ks = ws.map(w => wStatOf(w));
    const kn = k => ks.filter(x => x === k).length;
    const wm = ws.length ? 0.35 : 1; /* 02/01 : avec une arme, la Magie des points pèse moins que la stat de l'arme */ sc.melee += kn('str')*2 + kn('spd')*2.2 + (f.str || 0)*3 + (f.spd || 0)*2; sc.tank += (f.str || 0)*1.5 + hp*4 + ((b.sk || []).includes('bouclier') ? 2 : 0) + (b.sk || []).filter(k => SK[k] && SK[k].alias === 'epines').length;
    sc.dist += kn('agi')*4 + (f.agi || 0)*3; sc.mage += kn('mag')*2.5 + (f.mag || 0)*3*wm; sc.heal += hp*1.5 + (f.mag || 0)*1.5*wm;
    const sp = (b.sk || []).filter(k => SK[k] && !isWpn(k) && !isPet(k) && typeof actKind === 'function' && isAct(k) && actKind(k) === 's'), po = sp.filter(k => { try { return spElOf(k) === 'tox'; } catch (_) { return false; } }).length;
    sc.pois += po*1.6; sc.mage += ((sp.length - po)*0.8 + po*0.4)*(ws.length ? 0.6 : 1); if (!ws.length) sc.mage += 1;
  } catch (_) {}
  return Object.keys(sc).filter(ok).sort((a, c) => sc[c] - sc[a])[0] || 'melee'; }
function expClsPick(P, cb, onCancel, sub, def, alt, real){
  const RL = !!(real && typeof TRVREAL !== 'undefined' && TRVREAL.on); /* 31/12 : Traversée avec le cogneur réel : il garde ses armes, pas de choix d'arme */
  try { XCR = (P && P[0] && raceOf(P[0])) || 'humain'; } catch (_) {} /* 30/12 : XP de classe de la RACE du cogneur */
  const n = P.length, REC = P.map(b => { try { return xcRec(b); } catch (_) { return null; } }), sel = P.map((b, i) => { const r = raceOf(b), k0 = (def && xcV(def[i]) ? def[i] : (n === 1 && REC[i] ? REC[i] : (XCDEF[n] || XCDEF[5])[i % 5])) || 'melee'; return k0 === '-' ? '-' : xcOk(r, k0) ? xcN(k0, r) : xcN(['melee', 'tank', 'heal', 'dist', 'mage'].find(k => xcOk(r, k)) || 'heal', r); });
  /* 17/12 (demande du responsable) : plusieurs cogneurs peuvent prendre la même classe, mais jamais le même style (un Tank Rempart + un Tank Esquive : oui ; deux Tanks Rempart : non) */
  const nk = (x, i) => { if (!x || x === '-') return '-'; const S = xcSt(x, raceOf(P[i])); return xcK(x) + ':' + (S ? S.id : ''); };
  const tkBy = (key, i) => sel.findIndex((x, j) => j !== i && nk(x, j) === key);
  const freeSt = (k, i) => { const S = xcStyles(k, raceOf(P[i])).find(T => tkBy(xcK(k) + ':' + T.id, i) < 0); return S ? xcK(k) + ':' + S.id : null; };
  sel.forEach((x, i) => { if (x === '-' || tkBy(nk(x, i), i) < 0 || tkBy(nk(x, i), i) > i) return; const k = xcK(x), f = freeSt(k, i) || ['melee', 'tank', 'heal', 'dist', 'mage', 'pois'].map(q => XCLS[q] && xcOk(raceOf(P[i]), q) && freeSt(q, i)).find(Boolean); sel[i] = f || '-'; });
  const tile = (S, k, on, rc, i) => { const tb = on ? -1 : tkBy(xcK(k) + ':' + S.id, i); return `<button type="button" class="xsty${on ? ' on' : ''}${tb >= 0 ? ' tk' : ''}"${tb >= 0 ? ` disabled aria-disabled="true" title="Déjà pris par ${esc(P[tb].name)}"` : ` data-xs="${S.id}"`} role="radio" aria-checked="${on}" aria-label="${esc(S.n)} : ${esc(S.w.map(id => SK[id].n.replace(/ \(2\)$/, '')).join(' et '))}${tb >= 0 ? ` (déjà pris par ${esc(P[tb].name)})` : ''}" style="--xr:${XROLE[XCLS[k].r][2]}"><span class="xsw" aria-hidden="true">${S.w.map(id => `<i>${ICO[id] || ICO[SK[id].dup] || '🗡️'}</i>`).join('')}</span><b>${esc(XFREE ? S.w.map(id => SK[id].n.replace(/ \(2\)$/, '')).join(' + ') : S.n)}</b>${XFREE ? '' : `<small>${tb >= 0 ? `🔒 Pris par ${esc(P[tb].name)}` : esc(S.w.map(id => SK[id].n.replace(/ \(2\)$/, '')).join(' + '))}</small>`}</button>`; };
  const row = (b, i) => { const rc = raceOf(b), k = sel[i] === '-' ? null : xcK(sel[i]), C = k && XCLS[k], S = C && xcSt(sel[i], rc), SL = C ? xcStyles(k, rc) : [];
    return `<div class="xcrow" data-xr="${i}"><div class="xcwho"><b>${esc(b.name)}</b><small>niv. ${b.lvl || 1}</small></div><div class="xcg" role="radiogroup" aria-label="Classe de ${esc(b.name)}">${Object.keys(XCLS).map(q => xcOk(rc, q) && (q === k || freeSt(q, i)) ? `<button type="button" class="xcb${q === k ? ' on' : ''}" data-xk="${q}" role="radio" aria-checked="${q === k}" style="--xr:${XROLE[XCLS[q].r][2]}"><i aria-hidden="true">${XCLS[q].ic}</i><span>${XCLS[q].s}</span>${REC[i] === q ? '<em class="xrec" title="Conseillée pour ce cogneur (ses armes et ses points)">★</em>' : ''}</button>` : `<button type="button" class="xcb off" disabled aria-disabled="true" title="${xcOk(rc, q) ? `Tous les styles de ${XCLS[q].s} sont déjà pris` : `Pas de ${XCLS[q].s} chez les ${RACEPL[rc] || rc}`}" style="--xr:${XROLE[XCLS[q].r][2]}"><i aria-hidden="true">${XCLS[q].ic}</i><span>${XCLS[q].s}</span><em aria-hidden="true">🔒</em></button>`).join('')}<button type="button" class="xcb xclib${sel[i] === '-' ? ' on' : ''}" data-xk="-" role="radio" aria-checked="${sel[i] === '-'}" style="--xr:#e6b84a"><i aria-hidden="true">🎲</i><span>Libre</span></button></div>
    ${REC[i] && XCLS[REC[i]] ? `<p class="xrecl small"><span class="xrecs">★ Conseillée</span> ${XCLS[REC[i]].ic} ${XCLS[REC[i]].n} <span class="dim">· d’après ses armes et ses points</span></p>` : ''}
    ${C ? `<p class="xcsh small"><b style="color:${XROLE[C.r][2]}">${C.ic} ${C.n}</b>${RL ? ' · ' + esc(b.name) + ' garde ses stats et ses armes' : ' · choisis tes armes de départ'}</p>${RL ? '' : fh('xsty', '🧬', '<b>Tous les styles</b> de la classe te seront proposés · 🎯 1 cible · 👥 équipe')}<div class="xstl" ${RL ? 'hidden ' : ''}role="radiogroup" aria-label="Style de ${esc(b.name)}" style="--n:${SL.length}">${(XFREE ? SL.filter((T, j) => SL.findIndex(U => U.w.join() === T.w.join()) === j || T === S) : SL).map(T => tile(T, k, T === S || (XFREE && S && T.w.join() === S.w.join()), rc, i)).join('')}</div>
      <div class="xcd">${xcNextHtml(k)}${!XFREE && typeof xsxOf === 'function' ? xsxLine(b, k + ':' + S.id) : ''}<p class="small">${RL ? 'Il repart sans ses cartes : tes choix décideront.' : XFREE ? 'Aucun style au départ : tes cartes décideront.' : esc(S.d)}</p><div class="xcl">${RL ? '' : xcStats(XFREE ? { st: xcAvgSt(k, rc) } : S)}</div>${!XFREE && xcKeyN(S) ? `<p class="xckey small"><span class="dim">1ʳᵉ récompense, au choix :</span> ${esc(xcKeyN(S))}</p>` : ''}</div>`
      : `<div class="xcd"><p class="small"><b style="color:var(--gold)">🎲 Libre</b> · Tes stats d’origine, ton arme au choix parmi 3 (une 2ᵉ si elle tient d’une main), puis les mêmes récompenses que les classes.</p></div>`}</div>`; };
  const comp = () => { const m = {}; sel.forEach(x => { const k = x === '-' ? '-' : xcK(x); m[k] = (m[k] || 0) + 1; }); return Object.keys(m).map(k => `${XCLS[k] ? XCLS[k].ic : '🎲'} ${m[k]}`).join(' · '); };
  const draw = () => { openOv(`<h2 id="ovt">🧭 Compose ${n > 1 ? 'ton équipe' : 'ta classe'}</h2><p class="small dim" style="margin:0 0 8px">${sub || (RL ? 'Classe = rôle · ton cogneur garde ses armes et son équipement.' : 'Classe = rôle · armes de départ au choix · le style vient de tes cartes.')}</p><div class="xcls-l">${P.map(row).join('')}</div><div class="row lbbt xcft"><span class="small xccomp"${n > 1 ? '' : ' hidden'}>${comp()}</span><button type="button" id="xcx">Annuler</button>${alt ? `<button type="button" id="xcalt">${alt}</button>` : ''}<button type="button" class="go" id="xcgo">${alt ? 'Avec classe' : 'Partir'}</button></div>`, { esc:() => onCancel && onCancel() });
    const redo = (r, i, fs) => { const t = document.createElement('div'); t.innerHTML = row(P[i], i); const nr = t.firstElementChild; r.replaceWith(nr); bind(nr); ovc.querySelectorAll('.xcrow').forEach(o => { const j = +o.dataset.xr; if (j === i) return; const u = document.createElement('div'); u.innerHTML = row(P[j], j); const w = u.firstElementChild; o.replaceWith(w); bind(w); }); ovc.querySelector('.xccomp').innerHTML = comp(); const f = nr.querySelector(fs); if (f) f.focus({ preventScroll:true }); };
    const bind = r => { const i = +r.dataset.xr, rc = raceOf(P[i]);
      r.querySelectorAll('[data-xk]').forEach(bt => bt.addEventListener('click', () => { const q = bt.dataset.xk; if (q !== '-' && xcK(sel[i]) === q) return; sel[i] = q === '-' ? '-' : freeSt(q, i) || xcN(q, rc); redo(r, i, '.xcb.on'); }));
      r.querySelectorAll('[data-xs]').forEach(bt => bt.addEventListener('click', () => { sel[i] = xcK(sel[i]) + ':' + bt.dataset.xs; redo(r, i, '.xsty.on'); })); };
    ovc.querySelectorAll('.xcrow').forEach(bind);
    ovc.querySelector('#xcx').addEventListener('click', () => onCancel && onCancel()); ovc.querySelector('#xcgo').addEventListener('click', () => cb(sel.map((x, i) => x === '-' || typeof xcxOf !== 'function' ? x : String(x).split(':').slice(0, 2).join(':') + ':' + xcxOf(xcK(x)).n + ((typeof xsxOf === 'function' && xsxKey(x)) ? ':' + xsxOf(P[i], x).n : '')))); const al = ovc.querySelector('#xcalt'); if (al) al.addEventListener('click', () => cb(null)); };
  draw();
}
const XTANK = new Set(['pierre', 'colosse', 'bouclier', 'riposte', 'second', 'phenix', 'acro', 'immortel', 'souffle', 'tetu', 'cri', 'vampire', 'potion']);
const XHEAL = new Set(); // « Soigneur » = soigner les AUTRES (cartes de soutien) ; vampirisme / potion (soins sur soi) comptent pour le tank
function xRoleId(id){ const v = SK[id]; if (!v) return null; const a = v.alias || v.dup || id, base = v.evo ? (SK[v.evo] ? v.evo : a) : a;
  if (XTANK.has(a) || XTANK.has(base) || (isPet(base) && PETROLE[base] === 'D')) return 'tank'; if (XHEAL.has(a) || XHEAL.has(base)) return 'heal'; const c = ocatOf({ t:'sk', id:base }); return c === 'sort' ? 'mage' : c === 'passif' || c === 'boost' ? (v.bst && v.bst.t === 's' ? 'mage' : 'dps') : 'dps'; }
function xRole(o){ if (!o) return null; if (o.t === 'xs') return XRS[o.id] || 'sup'; if (o.t === 'st') return o.s === 'hp' ? 'tank' : o.s === 'mag' ? 'mage' : 'dps'; if (o.t === 'st2') return o.s.includes('hp') ? 'tank' : o.s.includes('mag') ? 'mage' : 'dps'; const id = o.id || o.rep; return id ? xRoleId(id) : null; }
const xRoleTag = r => r && XROLE[r] ? `<span class="xrole" style="--xr:${XROLE[r][2]}">${XROLE[r][0]} ${XROLE[r][1]}</span>` : '';
/* 17/12 : placement par rôle (tank devant, puis DPS, soutien, soigneur, mage derrière). Renvoie { T:équipe ordonnée, ix:ix[j] = indice d'origine du j-ᵉ placé }.
   Jusqu'à 3 par camp : couloir 0 = le plus proche de l'ennemi ; à 4-5, la première ligne du moteur = couloirs 3-4 (donc on place le tank en DERNIER du tableau) */
const XFRONT = { tank:0, dps:1, sup:2, heal:3, mage:4 };
function xrOrder(T){ const rk = c => { const C = c.__xc && XCLS[xcK(c.__xc)], r = C ? C.r : (xRoleOf(c) || {}).r; return XFRONT[r] != null ? XFRONT[r] : 1; };
  const ix = T.map((_, i) => i).sort((a, b) => rk(T[a]) - rk(T[b]) || a - b); if (T.length >= 4) ix.reverse(); return { T:ix.map(i => T[i]), ix }; }
function xRoleOf(c){ const n = {}; for (const id of c.sk) { if (!SK[id] || SK[id].inn) continue; const r = xRoleId(id); if (r) n[r] = (n[r] || 0) + 1; } for (const k of (c.xs || [])) { const r = XRS[k] || 'sup'; n[r] = (n[r] || 0) + 1; }
  const k = Object.keys(n).sort((a, b) => n[b] - n[a]); return k.length ? { r:k[0], n } : null; }
function xRoleChip(c){ const R = xRoleOf(c); if (!R) return ''; return `<span class="xch" title="Rôle actuel selon tes cartes">${xRoleTag(R.r)} <span class="dim">${Object.keys(R.n).sort((a, b) => R.n[b] - R.n[a]).map(k => XROLE[k][0] + R.n[k]).join(' ')}</span></span>`; }
function xStyChip(c){ if (!c || !c.__xc || typeof styleCount !== 'function' || !SSB.on) return ''; const n = styleCount(c), b = styleBonus(c), i = SSB.t.findIndex(t => n < t), nx = i < 0 ? null : SSB.t[i] - n;
  return `<span class="xch xsb${b ? ' on' : ''}" title="Cartes de ton style : ${n}. À ${SSB.t.join(' / ')} cartes : +${SSB.v.map(v => Math.round(v*100)).join(' / +')} % de stats.">🏅 ${n}${b ? ' · +' + Math.round(b*100) + ' %' : ''}${nx ? ' <span class="dim">· encore ' + nx + ' → +' + Math.round(SSB.v[i]*100) + ' %</span>' : ''}</span>`; }
function xRoleLine(c){ const R = xRoleOf(c); if (!R) return `<p class="xrl small dim">Rôle : à construire. Chaque carte affiche le rôle qu’elle renforce.</p>`;
  return `<p class="xrl small">Rôle actuel : ${xRoleTag(R.r)} <span class="dim">${Object.keys(R.n).sort((a, b) => R.n[b] - R.n[a]).map(k => XROLE[k][0] + ' ' + R.n[k]).join(' · ')}</span></p>`; }
function xsCardHtml(b, o, j){ const v = XSUP[o.id], R = RAR[v.r], oc = OCAT.sup, tm = (o.n || 2) > 2, kt = v.at ? 'Attaque' : v.b === 'malus' ? 'Malus' : v.b === 'buff' ? 'Bonus' : 'Soutien', foe = v.at || v.b === 'malus';
  return `<div class="offer ocat-sup rar${v.r}" data-xp="${j}" style="--cc:${oc[2]};--rc:${R.c}"><span class="otop"><span class="ocat" aria-hidden="true"><i>${oc[0]}</i>${oc[1]}</span><span class="rb rbc">${R.n}</span><span class="pwb xsb">${v.tg === 1 ? '🎯 1 cible' : foe ? '💥 Zone' : '👥 Équipe'}</span></span><button type="button" class="ob">
    <span class="opill"><span class="oi" aria-hidden="true">${v.ic}</span><span class="ot"><b class="n" style="color:${oc[2]}${v.n.length > 17 ? ';font-size:15px' : ''}">${esc(v.n)}</b><span class="k">${xRoleTag(xRole(o))}<span class="kt">${kt} · expédition</span></span></span></span><span class="d">${esc(xsDesc(o.id, o.n))}</span><span class="xsn">${v.tg === 1 ? '🎯 Une seule cible : effet fort.' : `${foe ? '💥 Toute l’équipe adverse' : '👥 Toute ton équipe'} : effet partagé (plus faible par personne).`} 🤝 Cohésion : +${Math.round(XSK.coh*100)} % de Force, Magie et PV ${tm ? 'à toute l’équipe' : 'à vous deux'} par carte de soutien (${XSK.cohC} au plus), +${Math.round(XSK.div*100)} % par classe différente.</span></button></div>`; }

/* 16/12 : 3 familiers au plus en expédition/Traversée ; un 4e en remplace un, au choix du joueur (rp), sinon le plus ancien */
const XPETMX = 3, xPetFull = (c, x) => !!x && x.t === 'sk' && isPet(x.id) && !c.sk.includes(x.id) && petsOf(c).length >= XPETMX;
function xPetOut(c, rp){ const ps = petsOf(c), id = rp && ps.includes(rp) ? rp : ps[0]; if (!id) return; c.sk = c.sk.filter(k => k !== id); for (const f of ['lv', 'pevo', 'pimb', 'pq', 'wp']) if (c[f] && c[f][id] !== undefined) { c[f] = Object.assign({}, c[f]); delete c[f][id]; } }
/* comparatif : le nouveau familier en tête, puis chaque familier en place avec PV / dégâts / vitesse / rôle et l'écart si on le remplace */
function xPetAsk(c, x){ ovc.querySelectorAll('.petpick').forEach(e => e.remove());
  return new Promise(res => { const S = (id, L) => { const q = petStats(c, id, L); return { hp:q.hp, dmg:q.dmg, spd:q.spd }; }, nw = S(x.id, 1);
    const card = (id, q, L, pe) => `<span class="xpc-ic" aria-hidden="true">${ICO[id] || '🐾'}</span><span class="xpc-n"><b>${esc(petName(id, pe))}</b><small>niv. ${L}${PETROLE[id] ? ' · ' + ROLEN[PETROLE[id]] : ''}${pe && pe.f ? ' · 🧬 évolué' : ''}</small></span><span class="xpc-st"><span>❤️ <b>${q.hp}</b></span><span>⚔️ <b>${fr(q.dmg, 1)}</b></span><span>👟 ${petSpdWord(q.spd)}</span></span>`;
    const dl = (v, ic, f = x => x) => { const r = Math.round(v*10)/10; return r ? `<i class="${r > 0 ? 'up' : 'dn'}">${ic} ${r > 0 ? '+' : '−'}${f(Math.abs(r))}</i>` : `<i class="eq">${ic} =</i>`; };
    const box = document.createElement('div'); box.className = 'box petpick xpc';
    box.innerHTML = `<h3>🐾 ${esc(SK[x.id].n)} arrive : qui lui laisse sa place ?</h3><p class="small dim">${XPETMX} familiers au plus. Celui que tu choisis quitte l’aventure. Écarts = nouveau − ancien.</p>
      <div class="xpc-new">${card(x.id, nw, 1, null)}<span class="xpc-tag">Nouveau</span></div>
      ${petsOf(c).map(id => { const L = lvOf(c, id), q = S(id, L); return `<button type="button" class="xpc-row" data-po="${esc(id)}">${card(id, q, L, c.pevo && c.pevo[id])}<span class="xpc-d"><small>Le remplacer :</small>${dl(nw.hp - q.hp, '❤️')}${dl(nw.dmg - q.dmg, '⚔️', v => fr(v, 1))}${nw.spd !== q.spd ? `<i class="${nw.spd > q.spd ? 'up' : 'dn'}">👟 ${nw.spd > q.spd ? 'plus vif' : 'plus lent'}</i>` : ''}</span></button>`; }).join('')}
      <div class="row"><button type="button" data-po="">↩ Choisir une autre carte</button></div>`;
    ovc.appendChild(box); box.scrollIntoView({ block:'nearest' });
    box.querySelectorAll('[data-po]').forEach(bt => bt.addEventListener('click', () => { box.remove(); res(bt.dataset.po || null); }));
    const f = box.querySelector('.xpc-row'); if (f) f.focus({ preventScroll:true }); }); }
const expAp = (c, x, rp) => { if (xPetFull(c, x)) xPetOut(c, rp); if (x && x.t === 'xs') { if (XSUP[x.id] && !(c.xs || []).includes(x.id)) c.xs = (c.xs || []).concat(x.id); return; } try { apply(c, x); } catch (e) { console.warn('carte d’expédition', e); } c.wp = {}; c.pending = null; };
/* ÉQUIPE (16/12) : expédition à 3 ou 5 de TES cogneurs (hors ligne), partis de zéro : 1 carte chacun au départ puis 1 par vague (parmi 3, dont une de soutien/bonus/malus) ; adversaires : autant d'adversaires, k cartes à la vague k + c3/c5, niveau = conseillé × l3/l5 */
const EXPTM = { st:{ 1:EXP0.st, 2:EXP0.st, 3:1, 5:1 }, cost:1 };
EXP0.c3 = [-2, -2, -1, -1, -1, -1, -1, -1, -1, -1, -1]; EXP0.l3 = [0.39, 0.47, 0.58, 0.63, 0.84, 0.8, 0.84, 0.91, 0.92, 0.96, 0.98];
EXP0.xcc = { 2:3, 3:4, 5:5 }; EXP0.xct = { 2:0.7, 3:0.4, 5:0.7 }; // classes : cartes en plus aux adversaires selon la taille d'équipe, + xct par palier (kit de 2 cartes, stats de classe, diversité) ; ancien : +5 cartes aux adversaires (kit de 2 cartes + stats de classe)
EXP0.c5 = [0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0]; EXP0.l5 = [0.4, 0.64, 0.68, 0.76, 0.76, 0.86, 0.93, 0.95, 0.94, 0.96, 0.98]; // réglé au banc (choix au hasard, N=12-16, ±12) : avec soutien ≈ 40-90 %, sans soutien 0-25 % (5 contre 5) / 6-69 % (3 contre 3)
const expSt = nf => EXPTM.st[nf] || EXP0.st;
const expNc = (k, xt, nf, cl) => Math.max(0, expSt(nf) + (cl ? (EXP0.xcc[nf] || 4) + Math.round((xt || 0)*(EXP0.xct[nf] || 0.4)) : 0) + (k - 1) + EXP0.fe + ((xt != null && (EXP0['c' + nf] || EXP0.c2)[xt]) || 0) + (k === EXPN ? EXP0.gk : 0));
const expFLv = (xt, L, nf) => Math.max(1, Math.round((xt != null && EXPT[xt] ? EXPT[xt]*((EXP0['l' + nf] || EXP0.l2)[xt] || 1) : L)));
/* ADVERSAIRES À THÈME (16/12) : chaque adversaire d'expédition suit un thème (armes, sorts, familiers, passifs) et choisit ses cartes en conséquence, avec autant de cartes que le joueur ; plus de tirage au hasard. b.__fo : il vise souvent le plus blessé (XSK.foc). */
const EXPTH = [{ k:'arme', n:'Bretteur', ic:'⚔️', c:['arme', 'tech'] }, { k:'sort', n:'Mage', ic:'✨', c:['sort'] }, { k:'pet', n:'Dresseur', ic:'🐾', c:['pet'] }, { k:'pas', n:'Colosse', ic:'🛡️', c:['passif', 'boost'] }];
const expTh = (sd, k, j) => { const r = seeded(hash(sd + ':xth' + k)), a = Math.floor(r()*EXPTH.length), b = (a + 1 + Math.floor(r()*(EXPTH.length - 1))) % EXPTH.length; return EXPTH[j === 0 ? a : j === 1 ? b : (a + j) % EXPTH.length]; };
const expThPick = (b, of, th) => { let bo = of[0], bs = -1e9; for (const o of of) { const c = ocatOf(o), base = o.id || o.rep; let v = Math.random()*0.5;
  if (th.c.includes(c)) v += 3; else if ((c === 'evo' || c === 'up' || c === 'mast') && base && SK[base] && th.c.includes(ocatOf({ t:'sk', id:base }))) v += 3.5; else if (c === 'evo' || c === 'up' || c === 'mast') v += 1; else if (c === 'passif' || c === 'boost') v += 1.2;
  if (petFullFor(b, o) || (isPet(o.id || '') && petsOf(b).length >= petCap(b))) v -= 5; if (v > bs) { bs = v; bo = o; } } return bo; };
/* 19/12 : adversaires d'expédition et de Traversée solo = MONSTRES (races des biomes TWBIO/TWMON de la Traversée à deux), plus des cogneurs humains. Le calibrage (cartes, niveau, thèmes) est inchangé ; pas de bonus de race joueur (mob). bi = biome (jour de la Traversée, ou palier d'expédition). */
function expFoe0(sd, k, j, L, nc, bi, nf){ return expSeed(sd, ':xe' + k + ':' + j, () => { const th = expTh(sd, k, j), rs = TWBIO[(bi == null ? k : bi) % 3], race = rs[(j + k) % rs.length], N = TWMON[race], nm = (k === EXPN ? 'Chef · ' : '') + N[(j + k*2) % N.length], f0 = newFighter(nm, Math.random() < 0.4 ? 'f' : 'm', undefined, race), b = expBlank(nm, Object.assign({}, f0.look, { race }), L, 1);
  b.__th = th.k; b.__fo = 1; for (let t = 0; t < nc; t++) { const of = expOffs(b); if (!of.length) break; expAp(b, expThPick(b, of, th)); } b.hp = Math.max(1, Math.round(b.hp*EXMH(L, nf))); if (k === EXPN) bossDress(b, bossIdOf(sd + ':xch', 'b'), 'b', false); return b; }); }
const EXMK = { k:1.5, s:0.65 }, EXMT = { 3:0.57, 4:0.5, 5:0.4 }, EXMH = (L, nf) => Math.max(0.7, Math.min(1.7, 0.72 + 0.011*L))*EXMK.k*(nf === 1 ? EXMK.s*(1 - 0.5*Math.max(0, Math.min(1, (L - 15)/25))) : 1)*(EXMT[nf] ? 1 - (1 - EXMT[nf])*Math.max(0, Math.min(1, (L - 25)/25)) : 1); // PV des monstres d'expédition (calibrage à refaire au banc)
const xtBonus = (xt, b) => Math.ceil(20*(1 + xt*0.6)*(1 + ((b && b.lvl) || 1)/60));
/* 17/12 : « Abîme » = palier 11 (niv. 100, après le palier 90). Éclats ×1,5 par vague ; la 1re réussite paie la prime de palier, chaque réussite suivante une prime d'Abîme croissante (0,3 × prime, +20 % par réussite déjà faite, plafond +200 %) ; st.expAb = nombre de réussites */
const EXPAB = { i:10, sh:1.5, p:0.3, g:0.2, gm:10 };
const expIsAb = xt => xt === EXPAB.i;
const xtAbyss = (b, n) => Math.ceil(EXPAB.p*xtBonus(EXPAB.i, b)*(1 + EXPAB.g*Math.min(EXPAB.gm, n | 0))); // prime de 1re réussite d'un palier (éclats)
// ---- 15/12 : EXPÉDITION SOLO — mêmes paliers, deux de tes cogneurs côte à côte (ou un compagnon d'armes s'il n'y en a pas d'autre) ; hors ligne ; 2 jetons par cogneur engagé ; éclats ×0,5 (l'expédition entre amis reste plus rentable) ----
const EXPS = { cost:2, sh:0.5, lv:[0.84, 0.86, 0.84, 0.95, 1, 1, 1, 1.03, 1.04, 1.07] }; // lv : facteur de niveau de l'adversaire par palier en solo (1 contre 1 ; bench/exp1.js : réussite 35-58 %)
const expTeamOk = n => st.roster.filter(b => !b.inDun && !b.pending && atkN('x', b)).sort((a, b) => (b.lvl || 1) - (a.lvl || 1));
let TT_HIDE = true; /* 22/12 : Traversée à 3/5 cogneurs MASQUÉE (décision du responsable) ; remettre false pour la rouvrir ; une partie déjà en cours reste reprenable */
function expSoloHtml(){ if (TT_HIDE && !st.trvT) return ''; // encart « Expédition » de l'écran Donjons : à DEUX seulement (16/12 : plus de solo)
  const R = st.expR || {}, top = Object.keys(R).filter(k => R[k] >= EXPN && /^\d+$/.test(k)).map(Number), done = top.length ? Math.max(...top) + 1 : 0;
  return `<details class="box dunbox" data-dk="xsolo" style="--ac:#2f9e6b"${DUNOPEN.has('xsolo') ? ' open' : ''}><summary><span class="dic" aria-hidden="true">🧭</span><span class="dtx"><b>Traversée en équipe</b><small>3 ou 5 cogneurs · 3 cartes</small></span></summary>
    ${fh('man', '🎮', '<b>Combats manuels</b> : touche 🤖 pour passer en 🎮 et choisis toi-même chaque action (et la cible en équipe).')}${manToggleHtml()}<p class="small dim" style="margin:2px 0 6px">🎮 Manuel : tu pilotes chacun de tes cogneurs.</p>
    <p class="small dim" style="margin:10px 0 6px"><b>🗺️ Traversée en équipe</b> : 3 ou 5 de tes cogneurs, de zéro, chacun sa <b>classe</b> (variée = plus fort), sur la carte de la Traversée. 🃏 1 carte chacun par combat gagné. 🧭 1 jeton par cogneur engagé.</p>
    <div class="row atkrow">${[3, 5].map(n => `<button type="button" class="xstm" data-ttm="${n}"${expTeamOk(n).length >= n || st.trvT ? '' : ' disabled'}>🗺️ ${n} contre ${n}${st.trvT && st.trvT.n === n ? ' · reprendre' : ''}</button>`).join('')}${atkPill('x')}</div>${st.trvT ? '' : !atkAny('x') ? `<p class="small dim" style="margin:6px 0 0">${atkNo('x')}</p>` : [3, 5].some(n => expTeamOk(n).length < n) ? `<p class="small dim" style="margin:6px 0 0">Il faut ${expTeamOk(3).length < 3 ? '3' : '5'} cogneurs.</p>` : ''}</details>`;
}

// ---- 16/12 : AMI DE TEST (🤖) — un partenaire simulé dans le jeu même, pour essayer l'expédition à deux sans ami connecté : il accepte l'invitation, rejoint le salon et choisit ses cartes tout seul. Aucun réseau : ses messages passent directement par liveRecv. ----
const LBOT = { u:'bot-ami-de-test', p:'Boulon', d:[1400, 900] }; // d : délais de réponse (invitation, choix de carte), en ms
const liveUp = F => LIVE.up || !!(F && F.u === LBOT.u);
function botRecv(ev, m){
  if (!m || typeof m !== 'object') return true; const later = (ms, f) => setTimeout(() => { try { f(); } catch (e) { console.warn('ami de test', e); } }, ms);
  if (ev === 'invite') later(LBOT.d[0], () => { const L = Math.max(1, (m.pv && m.pv.lvl) || 1), r = cleanFoe(expSeed(m.sd, ':bot', () => makeRival(L, 'humain'))); r.name = LBOT.p; const xc = xcV(m.xc) ? ({ tank:'heal', heal:'tank' }[xcK(m.xc)] || ['tank', 'heal'][hash(String(m.sd)) % 2]) : undefined; liveRecv('accept', { id:m.id, n:1, B:[snapOf(r)], xc, rm:Number.isInteger(m.rk) ? m.rk : undefined }); });
  else if (ev === 'xpick') later(LBOT.d[1] + Math.floor(Math.random()*900), () => liveRecv('xpick', { id:m.id, k:m.k, c:Math.floor(Math.random()*3), sig:m.sig }));
  return true;
}
