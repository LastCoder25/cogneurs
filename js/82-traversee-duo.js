// ==== 16/12 : LA TRAVERSÉE À DEUX (en direct) — une carte commune, deux joueurs en même temps, des MONSTRES ====
// Les deux jeux déroulent exactement la même partie (même graine) ; seuls les choix circulent (événement « tact »). Chaque choix est
// numéroté (i) et gardé dans un journal (st.tw.log) : une page rechargée rejoue le journal, demande au compagnon ce qui manque
// (« trej » → « tlog ») et reprend où elle en était. Compagnon silencieux 25 s : pause (10 min) ; ensuite, ou sur demande,
// un compagnon simulé joue à sa place jusqu'au bout.
// Carte : celle de la Traversée solo (3 jours, 7 étages, 4 chemins) ; la route se choisit chacun son tour (un étage sur deux).
// Combats : vous deux contre 2-4 petits monstres (⚔️), un champion avec un pouvoir (💀), ou le gardien en deux phases (👑).
// Monstres = cogneurs des autres races (squelettes, orcs, golems, esprits, automates), sans nouveau dessin.
const TWD = { rf:0.03, cur:null, ping:6000, gap:25000, pause:600000, lives:1 };
const TWM = { g:1.04, ga:0.2, cl:1, fh:{ 2:0.85, 3:0.7, 4:0.6 }, mh:0.6, f:{ 2:0.88, 3:0.78, 4:0.7 }, fc:{ 2:0, 3:-1, 4:-2 }, x:1.12, xc:3, xh:2.9, b:0.95, bc:-1, bh:0.6, m:0.8, mc:-2, p2:0.35, p2k:1.3, k0:0.68, kk:0.009, klo:0.7, khi:1.04, xhk:0.008, b0:0.7, bk:0.006, blo:0.72, bhi:1.25, h0:0.72, hk:0.011, hlo:0.7, hhi:1.7 }; // réglages des monstres (niveau, cartes, PV) — banc : bench/twsim.js
const TWMON = { squelette:['Squelette pillard', 'Os-sec', 'Crâne hurleur', 'Squelette errant'], orc:['Orc maraudeur', 'Brute des collines', 'Pillard orc', 'Cogneur orc'], golem:['Golem de mousse', 'Roc errant', 'Colosse de pierre', 'Tas de cailloux'], elem:['Feu follet', 'Esprit des brumes', 'Âme errante', 'Souffle glacé'], robot:['Automate rouillé', 'Sentinelle de cuivre', 'Rouage fou', 'Drone détraqué'] };
const TWBIO = [['squelette', 'orc', 'elem', 'robot'], ['golem', 'orc', 'squelette', 'robot'], ['elem', 'golem', 'robot']];
const TWPOW = [['rage', '🔥', 'Enragé'], ['vampire', '🩸', 'Vampire'], ['colosse', '🗿', 'Colosse'], ['pierre', '🪨', 'Cuirassé'], ['phenix', '🔆', 'Immortel'], ['contre', '🔁', 'Riposteur']].filter(p => SK[p[0]]);
const twName = (p, R) => p === R.me ? 'Toi' : R.pn;
/* ---------- monstres ---------- */
function twMob(tag, race, L, nc, nm){ return expSeed(tag, '', () => { const sx = Math.random() < 0.4 ? 'f' : 'm', f0 = newFighter(nm, sx, undefined, race), b = expBlank(nm, Object.assign({}, f0.look, { race }), L, 1), th = EXPTH[Math.floor(Math.random()*EXPTH.length)];
  b.__th = th.k; b.__fo = 2; for (let t = 0; t < nc; t++) { const of = expOffs(b); if (!of.length) break; expAp(b, expThPick(b, of, th)); } b.hp = Math.max(1, Math.round(b.hp*Math.max(TWM.hlo, Math.min(TWM.hhi, TWM.h0 + TWM.hk*L)))); return b; }); }
/* rang à deux : les modificateurs du solo, plus +TWD.rf de PV et de dégâts par rang (à deux, on soigne et on se couvre : le solo seul ne suffisait pas) ; 17/12 : rf 0,06 → 0,03 et monstres plus forts d'emblée (g, ga : +20 % au niv. 10 décroissant jusqu'au niv. 60 ; cl : +1 carte avant le niv. 25) — tank + soigneur, choix au hasard : rang 1 ≈ 80 %, rang 5 ≈ 55 %, rang 10 ≈ 15 % */
function twFoes(R, t, r, c, ph){ const rk = trvRkC(R.rk), F = twFoes0(R, t, r, c, ph, trvMods(rk)), k = 1 + TWD.rf*(rk - 1); F.forEach((m, j) => { trvFoeK(m, rk, t === 'b' && !j); trvMast(m, (R.P || []).map(x => x.c)); if (k !== 1) for (const q of ['hp', 'str', 'mag']) if ((m[q] || 0) > 0) m[q] = Math.max(1, Math.round(m[q]*k)); if (k !== 1 && m.hpNow) m.hpNow = Math.round(m.hpNow*k); }); return F; }
function twFoes0(R, t, r, c, ph, M){ const d = R.d, L = R.L, base = L*TRV.lv[d]*(TWM.g + TWM.ga*Math.max(0, 60 - L)/50)*Math.max(TWM.klo, Math.min(TWM.khi, TWM.k0 + TWM.kk*L)), nc = trvNc(d, Math.min(r, TRV.rows - 1), t === 'b' ? 'b' : t === 'x' ? 'x' : 'f') + M.nc + Math.round(TWM.cl*Math.max(0, 30 - L)/20) + (t === 'x' ? M.xnc : 0) + (t === 'b' ? M.bnc : 0), races = TWBIO[d % 3], tg = R.sd + ':tm' + d + ':' + r + ':' + c + (R.rk > 1 ? ':k' + R.rk : ''), Rn = seeded(hash(tg));
  const nmOf = (race, k) => { const N = TWMON[race]; return N[(Math.floor(Rn()*N.length) + k) % N.length]; }, rc = () => races[Math.floor(Rn()*races.length)];
  if (t === 'f') { const n = 2 + Math.floor(Rn()*Math.min(3, d + 2)), rr = rc(); return Array.from({ length:n }, (_, j) => twMob(tg + ':' + j, j && Rn() < 0.35 ? rc() : rr, Math.max(1, Math.round(base*TWM.f[n])), Math.max(0, nc + TWM.fc[n]), nmOf(rr, j))).map(m => { m.hp = Math.max(1, Math.round(m.hp*TWM.fh[n])); return m; }); }
  if (t === 'x') { const race = rc(), P = TWPOW[Math.floor(Rn()*TWPOW.length)], b = twMob(tg + ':x', race, Math.max(1, Math.round(base*TWM.x)), nc + TWM.xc, ''); b.name = `${P[1]} ${nmOf(race, 0)} ${P[2].toLowerCase()}`; if (!b.sk.includes(P[0])) b.sk.push(P[0]); b.hp = Math.round(b.hp*Math.max(1.3, TWM.xh - TWM.xhk*L)); b.__pow = P; bossDress(b, bossIdOf(tg + ':xb', 'x'), 'x', false); return [b]; }
  const race = races[0], boss = twMob(tg + ':b', race, Math.max(1, Math.round(base*TWM.b)), nc + TWM.bc, TRVD[d].g); boss.hp = Math.round(boss.hp*TWM.bh*Math.max(TWM.blo, Math.min(TWM.bhi, TWM.b0 + TWM.bk*L))); bossDress(boss, bossIdOf(R.sd + ':bd' + d, 'b'), 'b', false);
  if (ph === 2) { const e = Object.assign({}, boss, { name:TRVD[d].g + ' (enragé)', str:Math.round(boss.str*TWM.p2k), mag:Math.round(boss.mag*TWM.p2k) }); e.hpNow = Math.round(maxHp(boss)*TWM.p2); return [e]; }
  return [boss].concat([0, 1].map(j => twMob(tg + ':s' + j, races[1 + j], Math.max(1, Math.round(base*TWM.m)), Math.max(0, nc + TWM.mc), nmOf(races[1 + j], j))).map(m => { m.hp = Math.max(1, Math.round(m.hp*TWM.mh)); return m; })); }
/* ---------- état de la partie (rejoué depuis la graine et le journal) ---------- */
/* 17/12 : classes à deux : W.cls = [classe du joueur 0, du joueur 1] (« classe:style » ou « - » = Libre) ; absent = ancien format (ni classe ni carte de soutien) */
const twCl = (R, p) => R.W.cls ? R.W.cls[p] : undefined;
function twInit(W, opt = {}){ const S = [W.A, W.B].map(cleanFoe), P = S.map((x, p) => ({ c:expSeed(W.sd, ':twc' + p, () => { const c = TRVREAL.on ? trvReal(x, x.name) : expBlank(x.name, x.look, x.lvl), k = W.cls && W.cls[p]; if (trvCls(k)) xcApply(c, k); return c; }), hp:0, ec:0, rel:[] }));
  P.forEach(x => { x.hp = trvMax(x); });
  const rk = trvRkC(W.rk);
  return { W, sd:W.sd, me:W.me, pn:W.pn, P, rk, lvM:trvLives(rk), L:Math.round((S[0].lvl + S[1].lvl)/2), d:0, r:-1, col:-1, path:[], map:trvMap(W.sd, 0, rk), lv:trvLives(rk), won:0, el:0, i:0, hl:!!opt.hl, end:null, ho:{}, hs:{}, wait:null, seen:Date.now(), note:'' }; }
const twHas = (x, k) => x.rel.includes(k);
const twHash = R => hash(JSON.stringify([R.rk, R.W.cls || 0, R.d, R.r, R.col, R.lv, R.P.map(x => [Math.round(x.hp), x.ec, x.rel.length, x.c.sk.map(k => typeof k === 'string' ? k : (k && k.id) || 0).join(','), (x.c.xs || []).join(','), x.rel.map(r => typeof r === 'string' ? r : (r && r.id) || 0).join(',')])]));
const twView = R => ({ sd:R.sd, rk:R.rk, d:R.d, r:R.r, col:R.col, path:R.path, map:R.map, c:R.P[R.me].c, pin:'👥' });
/* ---------- choix : moi (écran), le compagnon (message), ou le compagnon simulé ---------- */
function twBot(R, p, kind, data, i){ return expSeed(R.sd, ':twb' + i + ':' + p, () => { const x = R.P[p], rnd = () => Math.random(), mx = trvMax(x);
  if (kind === 'card') { const L = data.O[p] || []; if (!L.length) return -1; const j = Math.floor(rnd()*L.length); return xPetFull(x.c, L[j]) ? j + 100 : j; }
  if (kind === 'rel') return Math.floor(rnd()*data.length);
  if (kind === 'cell') return data[Math.floor(rnd()*data.length)];
  if (kind === 'event') return Math.floor(rnd()*2);
  if (kind === 'camp') return x.hp < mx*0.6 ? 0 : 1;
  if (kind === 'shop') { const cart = []; let ec = x.ec; const pH = trvPrice(R.rk, TRVP.heal); if (x.hp < mx*0.6 && ec >= pH) { cart.push('h'); ec -= pH; } (data.O[p] || []).forEach((o, j) => { const pr = trvPrice(R.rk, TRVP.card[Math.max(0, Math.min(4, cardInfo(o).r | 0))]); if (ec >= pr && rnd() < 0.5 && !xPetFull(x.c, o)) { cart.push('c' + j); ec -= pr; } }); return cart; }
  return 0; }); }
function twSet(R, i, p, v){ const L = R.W.log[i] || (R.W.log[i] = [null, null]); if (L[p] == null) { L[p] = v; if (!R.hl) save(); } return L[p]; }
async function twStep(R, who, kind, data, ui, wui){ // who : 'b' (les deux), ou 0 / 1 (un seul joueur choisit)
  if (R.desync) throw new Error('twdesync'); const i = R.i++, need = who === 'b' ? [0, 1] : [who], h = twHash(R), o = 1 - R.me; R.hs[i] = h;
  if (R.ho[i] != null && R.ho[i] !== h) throw new Error('twdesync');
  for (const p of need) if ((R.W.log[i] || [])[p] == null && (R.hl || (p !== R.me && R.W.bot))) { if (!R.hl && p !== R.me && !R.fastBot) await wait(450 + (i % 3)*250); twSet(R, i, p, twBot(R, p, kind, data, i)); }
  if (need.includes(R.me) && (R.W.log[i] || [])[R.me] == null) { const v = await ui(); twSet(R, i, R.me, v); twTell(R, 'tact', { i, c:v, h }); }
  if (need.includes(o) && (R.W.log[i] || [])[o] == null) await twWait(R, i, wui, kind, data);
  if (R.desync) throw new Error('twdesync');
  const V = R.W.log[i]; return who === 'b' ? V.slice() : V[who]; }
const twTell = (R, ev, m) => { if (R.hl || R.W.bot) return; liveTell(R.W.other, ev, Object.assign({ id:R.W.id }, m)); };
function twWait(R, i, wui, kind, data){ return new Promise(res => { R.wait = { i, res, wui, kind, data }; twWaitShow(R);
  const iv = setInterval(() => { if (!R.wait || R.wait.i !== i) return clearInterval(iv); twWaitShow(R, true); }, 1000); R.wait.iv = iv; }); }
function twWake(R){ const w = R.wait; if (!w) return; const L = R.W.log[w.i]; if (L && L[1 - R.me] != null) { clearInterval(w.iv); R.wait = null; w.res(); } }
function twWaitShow(R, tick){ const w = R.wait; if (!w) return; const gone = Date.now() - R.seen > TWD.gap, left = Math.max(0, TWD.pause - (Date.now() - R.seen - TWD.gap));
  if (gone && left <= 0) return twBotOn(R, 'Plus de nouvelles depuis 10 minutes : un compagnon simulé prend le relais.');
  if (!gone) { if (!tick || w.shown !== 'w') { w.shown = 'w'; (w.wui || (() => openOv(`<h2 id="ovt">⏳ ${esc(R.pn)} réfléchit…</h2><p class="small dim">Son choix arrive tout de suite.</p>`, { esc:() => {} })))(); } return; }
  const mm = Math.floor(left/60000), ss = String(Math.floor(left/1000) % 60).padStart(2, '0');
  if (tick && w.shown === 'p') { const el = ovc.querySelector('#twpt'); if (el) el.textContent = `${mm}:${ss}`; return; } w.shown = 'p';
  openOv(`<div class="twpz"><h2 id="ovt">⏸️ Partie en pause</h2><p><b>${esc(R.pn)}</b> ne répond plus (réseau ou jeu fermé). On l’attend : il peut recharger son jeu et reprendre la partie.</p><p class="twpc" aria-live="polite">⏱ <b id="twpt">${mm}:${ss}</b><small>puis un compagnon simulé prend sa place</small></p><div class="row lbbt"><button type="button" class="go" id="twbot">🤖 Continuer avec un compagnon simulé</button><button type="button" id="twq">Abandonner</button></div></div>`, { esc:() => {} });
  ovc.querySelector('#twbot').addEventListener('click', () => twBotOn(R, '')); ovc.querySelector('#twq').addEventListener('click', () => twQuit(R)); }
function twBotOn(R, msg){ if (R.W.bot) return; R.W.bot = 1; save(); if (msg) toast(msg); const w = R.wait; if (!w) return; const o = 1 - R.me; if ((R.W.log[w.i] || [])[o] == null) twSet(R, w.i, o, twBot(R, o, w.kind, w.data, w.i)); twWake(R); }
/* ---------- messages du compagnon ---------- */
function twRecv(ev, m){ const R = TWD.cur, W = st.tw; if (!W || m.id !== W.id) return; if (R) R.seen = Date.now();
  if (ev === 'tbye') { if (R && !W.bot) twBotOn(R, `${W.pn} a quitté la partie : un compagnon simulé prend sa place.`); else if (!R) { W.bot = 1; save(); } return; }
  if (W.bot) return; const o = 1 - W.me;
  if (ev === 'tact' && Number.isInteger(m.i) && m.i >= 0 && m.i < 2000) { const L = W.log[m.i] || (W.log[m.i] = [null, null]); if (L[o] == null) { L[o] = twClean(m.c); save(); } if (R && Number.isInteger(m.h)) { R.ho[m.i] = m.h; if (R.hs[m.i] != null && R.hs[m.i] !== m.h) R.desync = 1; } if (R) { twWake(R); if (R.wait) twWaitShow(R); } }
  else if (ev === 'tping') { if (R && R.wait) twWaitShow(R); const k = Number.isInteger(m.i) ? m.i : -1; if (R && k >= 0) { if (k < R.i - 1) twTell(R, 'tlog', { log:W.log }); else { const L = W.log[k]; if (L && L[W.me] != null) twTell(R, 'tact', { i:k, c:L[W.me] }); } } }
  else if (ev === 'trej') { if (R) twTell(R, 'tlog', { log:W.log }); else liveTell(W.other, 'tlog', { id:W.id, log:W.log }); }
  else if (ev === 'tlog' && m.log && typeof m.log === 'object') { for (const [k, v] of Object.entries(m.log)) { const i = +k; if (!Number.isInteger(i) || i < 0 || i > 2000 || !Array.isArray(v)) continue; const L = W.log[i] || (W.log[i] = [null, null]); if (L[o] == null && v[o] != null) L[o] = twClean(v[o]); } save(); if (R) twWake(R); } }
const twClean = v => typeof v === 'number' && isFinite(v) ? Math.round(v) : typeof v === 'string' ? v.slice(0, 12) : Array.isArray(v) ? v.slice(0, 8).map(x => String(x).slice(0, 6)) : 0;
/* ---------- écrans ---------- */
function twHead(R){ const D = TRVD[R.d], row = p => { const x = R.P[p], mx = trvMax(x), q = Math.max(0, Math.min(1, x.hp/mx));
  return `<div class="twp${p === R.me ? ' me' : ''}"><span class="twn"><b>${esc(x.c.name)}</b><small>${p === R.me ? 'toi' : esc(R.pn)}${R.W.bot && p !== R.me ? ' 🤖' : ''}${R.W.cls ? ' · ' + twClIc(twCl(R, p)) : ''}</small></span><span class="trvhp" title="Points de vie"><i style="width:${Math.round(q*100)}%;background:${q > 0.5 ? 'var(--ok)' : q > 0.25 ? 'var(--gold)' : 'var(--hit)'}"></i><b>❤️ ${Math.round(x.hp)}/${mx}</b></span><span class="trvpl" title="Écus">🪙 ${x.ec}</span>${x.rel.length ? `<span class="twrl">${x.rel.map(k => `<button type="button" class="trvri sm" data-trr="${k}" aria-label="${esc(TRVR[k].n)}">${TRVR[k].ic}</button>`).join('')}</span>` : ''}</div>`; };
  return `<div class="trvh twh"><div class="trvt"><span class="trvd" aria-hidden="true">${D.ic}</span><span><b>Carte ${R.d + 1}/${TRV.days} · ${D.n}</b><small><span class="twlv" title="Vies du duo">${'💗'.repeat(R.lv)}<span class="dim">${'🤍'.repeat(Math.max(0, R.lvM - R.lv))}</span></span> · avec ${esc(R.pn)}</small></span>${trvRkPill(R.rk)}</div>${row(R.me)}${row(1 - R.me)}<div class="trvtip small" hidden></div></div>`; }
const twClIc = x => x === '-' ? '🎲 Libre' : trvCls(x) ? XCLS[xcK(x)].ic + ' ' + XCLS[xcK(x)].s : '';
const twChooser = R => (R.r + 1 + R.d) % 2; // la route : un étage sur deux, chacun son tour (le premier étage du jour 1 : celui qui a invité)
function twMapUi(R, mine){ return new Promise(res => { const ch = twChooser(R);
  openOv(`<div class="trvw"><h2 id="ovt" class="trvtt">👥 La Traversée à deux</h2>${twHead(R)}<p class="twturn ${mine ? 'me' : ''}">${mine ? '🧭 <b>À toi</b> de choisir la route' : `⏳ <b>${esc(R.pn)}</b> choisit la route…`}</p><div class="trvsc">${trvMapHtml(twView(R))}</div>${trvLegend()}
    <div class="row trvft"><button type="button" id="trvab" class="trvab">Abandonner</button><span class="small dim">${R.note ? esc(R.note) : `Étage suivant : ${ch === R.me ? 'toi' : esc(R.pn)}`}</span></div></div>`, { esc:() => {} });
  trvRelBind(ovc); trvDecor(ovc, twView(R)); R.note = '';
  const sc = ovc.querySelector('.trvsc'), a = ovc.querySelector('.trvn.here') || ovc.querySelector('.trvn.av'); if (sc && a) requestAnimationFrame(() => { sc.scrollTop = Math.max(0, a.offsetTop - sc.clientHeight*0.6); });
  ovc.querySelectorAll('[data-trn]').forEach(bt => { if (!mine) { bt.classList.add('lk'); bt.addEventListener('click', () => toast(`C’est à ${R.pn} de choisir cette fois.`)); return; } bt.addEventListener('click', () => res(bt.dataset.trn)); });
  const ab = ovc.querySelector('#trvab'); ab.addEventListener('click', () => { if (!ab.dataset.ok) { ab.dataset.ok = 1; ab.textContent = 'Confirmer l’abandon'; ab.classList.add('warn'); return; } twQuit(R); });
  if (mine && a) a.focus({ preventScroll:true }); }); }
function twCardUi(R, title, sub, offs, skip = true){ return new Promise(res => { const x = R.P[R.me];
  openOv(`<div class="trvw"><h2 id="ovt">${title}</h2>${twHead(R)}<p class="small dim" style="margin:6px 0 8px">${sub} <span class="twpar">${esc(R.pn)} choisit la sienne en même temps.</span></p><div class="lvx">${offs.map((o, j) => trvCardH(x.c, o, j)).join('')}</div>${skip ? '<div class="row tsticky"><button type="button" id="trvsk">Passer</button></div>' : ''}</div>`, { esc:() => {} });
  trvRelBind(ovc); ovc.querySelectorAll('[data-tro]').forEach(bt => bt.addEventListener('click', async () => { const j = +bt.dataset.tro, o = offs[j]; if (xPetFull(x.c, o)) { const rp = await xPetAsk(x.c, o); if (!rp) return; res(j + 100*(petsOf(x.c).indexOf(rp) + 1)); return; } sfx('pick'); res(j); }));
  const sk = ovc.querySelector('#trvsk'); if (sk) sk.addEventListener('click', () => res(-1)); const f = ovc.querySelector('[data-tro]'); if (f) f.focus(); }); }
/* 21/12 : trophée du gardien du duo : chacun choisit son bienfait (PV max ou Force/Magie +12 %), choix synchronisé comme les cartes */
function twBoonUi(R){ return new Promise(res => { const L = TRVB.slice(0, 2); openOv(`<div class="trvw"><h2 id="ovt" class="res win">🏆 Gardien vaincu</h2>${twHead(R)}<div class="trvrl trvrow">${L.map((B, j) => `<button type="button" class="trvrc" data-twb="${j}"><span aria-hidden="true">${B.ic}</span><b>${esc(B.n)}</b><small>${esc(B.d)}</small></button>`).join('')}</div></div>`, { esc:() => {} });
  ovc.querySelectorAll('[data-twb]').forEach(bt => bt.addEventListener('click', () => { sfx('rare'); res(+bt.dataset.twb); })); const f = ovc.querySelector('[data-twb]'); if (f) f.focus({ preventScroll:true }); }); }
async function twBoons(R){ const v = await twStep(R, 'b', 'boon', 0, () => twBoonUi(R), () => twInfo2(R, '🏆 Gardien vaincu'));
  [0, 1].forEach(p => { const B = TRVB[Math.max(0, Math.min(1, v[p] | 0))], x = R.P[p], c = x.c, m0 = trvMax(x); for (const q in B.st) if ((c[q] || 0) > 0) c[q] = Math.max(1, Math.round(c[q]*B.st[q])); const m1 = trvMax(x); if (m1 > m0) x.hp += m1 - m0; x.hp = Math.min(x.hp, m1); }); }
function twRelUi(R, title, sub, L){ return new Promise(res => { openOv(`<div class="trvw"><h2 id="ovt" class="res win">${title}</h2>${twHead(R)}<p class="small">${sub}</p><div class="trvrl">${L.map((k, j) => `<button type="button" class="trvrc" data-trp="${j}"><span aria-hidden="true">${TRVR[k].ic}</span><b>${esc(TRVR[k].n)}</b><small>${esc(TRVR[k].d)}</small></button>`).join('')}</div></div>`, { esc:() => {} });
  trvRelBind(ovc); ovc.querySelectorAll('[data-trp]').forEach(bt => bt.addEventListener('click', () => { sfx('rare'); res(+bt.dataset.trp); })); ovc.querySelector('[data-trp]').focus(); }); }
function twInfo(R, title, html, btn = 'Continuer'){ if (R.hl || R.fast) return Promise.resolve(); return new Promise(res => { openOv(`<div class="trvw"><h2 id="ovt">${title}</h2>${twHead(R)}${html}<div class="row tsticky"><button type="button" class="go" id="trvok">${btn}</button></div></div>`, { esc:() => {} }); trvRelBind(ovc); const b = ovc.querySelector('#trvok'); b.addEventListener('click', () => res()); b.focus(); }); }
/* ---------- déroulé d'une case ---------- */
/* offres : orientées par la classe (expOffs) ; avec les classes, une carte de soutien parmi les 3 (combats à deux : mêlée) ; key : carte clé du style à la 1re carte de départ */
const twOffs = (R, p, i, key, nosup) => expSeed(R.sd, ':two' + i + ':' + p, () => { const x = R.P[p]; try { if (!R.W.cls) return (levelChoices(x.c, twHas(x, 'carte') ? 4 : 3) || []).filter(o => trvPetOk(x.c, o)); const sup = nosup ? false : 2, L = trvOffsC(x.c, twHas(x, 'carte'), sup); return key ? trvKeyIn(x.c, L, sup) : L; } catch (e) { return []; } });
async function twCards(R, title, sub, only, noskip, OF){ const i0 = R.i, O = [0, 1].map(p => only && !only.includes(p) ? [] : OF ? OF(p, i0) : twOffs(R, p, i0));
  const v = await twStep(R, 'b', 'card', { O }, () => O[R.me].length ? twCardUi(R, title, sub, O[R.me], !noskip) : Promise.resolve(-1), () => twInfo2(R, title));
  [0, 1].forEach(p => { const c = v[p] | 0, L = O[p]; if (c < 0 || !L.length) return; const x = L[Math.max(0, Math.min(L.length - 1, c % 100))], rp = c >= 100 ? petsOf(R.P[p].c)[Math.floor(c/100) - 1] : null; expSeed(R.sd, ':twa' + i0 + ':' + p, () => expAp(R.P[p].c, x, rp)); R.P[p].hp = Math.min(R.P[p].hp, trvMax(R.P[p])); }); }
const twInfo2 = (R, title) => openOv(`<div class="trvw"><h2 id="ovt">${title}</h2>${twHead(R)}<p class="twturn">⏳ <b>${esc(R.pn)}</b> choisit sa carte…</p></div>`, { esc:() => {} });
async function twRels(R, n, title){ const i0 = R.i, L = [0, 1].map(p => expSeed(R.sd, ':twr' + i0 + ':' + p, () => trvRelPick(R.P[p], n)));
  const v = n > 1 ? await twStep(R, 'b', 'rel', L[0], () => L[R.me].length ? twRelUi(R, title, 'Choisis une relique :', L[R.me]) : Promise.resolve(0), () => twInfo2(R, title)) : [0, 0];
  [0, 1].forEach(p => { const k = L[p][Math.max(0, Math.min(L[p].length - 1, v[p] | 0))]; if (k) trvApplyRel(R.P[p], k); });
  if (n === 1) await twInfo(R, title, `<div class="trvrl">${[0, 1].map(p => L[p][0] ? `<div class="trvrc got"><span aria-hidden="true">${TRVR[L[p][0]].ic}</span><b>${esc(TRVR[L[p][0]].n)}</b><small>${p === R.me ? 'pour toi' : 'pour ' + esc(R.pn)} · ${esc(TRVR[L[p][0]].d)}</small></div>` : '').join('')}</div>`); }
async function twFight(R, t, r, c){ const anim = !R.hl && !(R.W.log[R.i] && R.W.log[R.i].some(v => v != null)), orig = Math.random; let ok = false;
  for (const ph of t === 'b' ? [1, 2] : [1]) { const foes = twFoes(R, t, r, c, ph), TA = R.P.map(x => Object.assign({}, x.c, { hpNow:x.hp, ucNow:twHas(x, 'orage') ? Math.round(UCH.full/2) : 0 }));
    const XO = xrOrder(TA), TS = XO.T; const sdF = hash(R.sd + ':twf' + R.d + ':' + r + ':' + c + ':' + ph + ':' + R.lv), nmA = TS.map(x => x.name), mf = R.W.mf || (R.W.mf = {}), key = R.d + ':' + r + ':' + c + ':' + ph + ':' + R.lv, wm = !!R.W.man && !R.hl && !R.W.hlx && nmA[0] !== nmA[1], mkMe = R.P[R.me].c.name, wh = R.W.bot ? [mkMe] : nmA; let evs, mdr = null; /* 18/12 : combat MANUEL (les choix de chaque combat sont gardés dans W.mf : une reprise rejoue le même combat) */
    if (wm && mf[key] && !anim) { MANU = { who:new Set(wh), ch:mf[key].slice(), pos:0, need:null }; Math.random = seeded(sdF); try { evs = simulateMelee(TS, foes); } finally { Math.random = orig; MANU = null; } }
    else if (wm && anim) { const rm = R.W.bot ? null : manRem({ id:R.W.id, f:'t' + key, pn:R.pn, me:R.me, other:R.W.other, mine:e => !!TS[e.a] && TS[e.a].name === mkMe, ch0:mf[key], save:ch => { mf[key] = ch.slice(); save(); } }); mdr = manDrvMelee(TS, foes, sdF, wh, rm); evs = mdr.evs; }
    else { Math.random = seeded(sdF); try { evs = simulateMelee(TS, foes); } finally { Math.random = orig; } }
    if (anim) { closeOv(); tab = 'combat'; special = null; busy = true; refresh(); busy = false; skipBtn.disabled = true; speed = baseSpeed; liveSpd(!R.W.bot);
      const lab = t === 'b' ? (ph === 1 ? TRVD[R.d].g : '😡 Phase 2 : il se relève !') : t === 'x' ? `💀 ${foes[0].name}` : `⚔️ ${foes.length} monstres`; banner(lab, TRVN[t][2]); hint.textContent = `👥 Traversée à deux · ${lab}`;
      crowdExp = 1; try { evs = await meleeFight(TS, foes, evs, ['Votre duo', TRVN[t][0] + ' ' + (t === 'b' ? 'Gardien' : t === 'x' ? 'Élite' : 'Monstres')], mdr); if (mdr) { mf[key] = mdr.ch.slice(); save(); } } finally { crowdExp = 0; liveSpd(false); } crowd = null; idle(); }
    const e = evs.at(-1); ok = e.win === 0 && !e.to; /* fin au temps = pas une victoire (17/12) */ R.P.forEach((x, p) => { const mx = trvMax(x); x.hp = Math.max(0, Math.min(mx, Math.round(e.hpa[XO.ix.indexOf(p)]))); });
    if (!ok) break; if (t === 'b' && ph === 1) { R.P.forEach(x => { if (x.hp <= 0) x.hp = Math.round(trvMax(x)*0.15); }); if (anim) await wait(600); } }
  const fx = R.fx || (R.fx = {}), q = fx[t] || (fx[t] = [0, 0]); q[1]++; if (ok) q[0]++; return ok; }
async function twNode(R, t, r, c){
  if (t === 'f' || t === 'x' || t === 'b') { const win = await twFight(R, t, r, c);
    if (!win) { const mk = R.P.find(x => twHas(x, 'masque')); if (mk) mk.rel = mk.rel.filter(k => k !== 'masque'); else R.lv--; R.P.forEach(x => { x.hp = Math.max(1, Math.round(trvMax(x)*TRV.lose)); });
      if (r < TRV.rows) { R.path.pop(); const p = R.path.at(-1); R.r = p ? p[0] : -1; R.col = p ? p[1] : -1; } if (R.lv <= 0) { R.end = 'dead'; return; }
      await twInfo(R, '💔 Défaite', `<p>Votre duo est tombé. ${mk ? '🎭 Le Masque du revenant se brise : aucune vie perdue.' : `💗 Une vie perdue : <b>${R.lv}</b> restante${R.lv > 1 ? 's' : ''}.`} Vous repartez à ${Math.round(TRV.lose*100)} % de vos PV.</p>`, 'Voir la carte'); return; }
    R.won++; if (t === 'x') R.el++; R.P.forEach(x => { const mx = trvMax(x); if (x.hp <= 0) x.hp = Math.round(mx*0.15); if (twHas(x, 'gourde')) x.hp = Math.min(mx, x.hp + Math.round(mx*0.08)); const g = t === 'b' ? TRV.ecb : expSeed(R.sd, ':twe' + R.i, () => ri(...(t === 'x' ? TRV.ecx : TRV.ec))); x.ec += Math.round(g*(twHas(x, 'bourse') ? 1.4 : 1)*trvMods(R.rk).ec); });
    const ttl = t === 'b' ? '👑 Gardien vaincu !' : t === 'x' ? '💀 Élite vaincue !' : '⚔️ Victoire !';
    if (t !== 'f') await twRels(R, t === 'b' ? 3 : 1, ttl);
    await twCards(R, ttl, 'Choisis une carte pour <b>' + esc(R.P[R.me].c.name) + '</b>, ou passe.');
    if (t === 'b' && R.d < TRV.days - 1) await twBoons(R);
    if (t === 'b') { if (R.d >= TRV.days - 1) { R.end = 'win'; return; } { const pb = trvBossSh(R.P[R.me].c.lvl, R.rk), W = R.W, bb = pb && !R.hl ? st.roster.find(x => x && x.name === W.nm) : null; /* prime de gardien (rangs 6+) : une seule fois par jour, même si la partie est rejouée à la reprise */ if (bb) { const pd = W.pd || (W.pd = {}); if (!pd[R.d]) { pd[R.d] = pb; st.sh = (st.sh || 0) + pb; save(); } } } const hk = trvMods(R.rk).heal; R.P.forEach(x => { const mx = trvMax(x); x.hp = mx; }); /* 17/12 : PV complets chaque matin */ R.d++; R.r = -1; R.col = -1; R.path = []; R.map = trvMap(R.sd, R.d, R.rk);
      { const pp = (R.W.pd || {})[R.d - 1] || (R.hl ? 0 : trvBossSh(R.P[R.me].c.lvl, R.rk)); await twInfo(R, `🌙 Carte ${R.d} terminée`, `<p>Le duo dort au camp : <b>PV au maximum</b> à la carte suivante. En route vers ${TRVD[R.d].ic} <b>${TRVD[R.d].n}</b>.</p>${pp ? `<p class="trvbs">✨ <b>+${pp}</b> éclats de forge : prime de gardien (rang ${trvRkC(R.rk)}).</p>` : ''}`, 'Voir la carte'); } }
    return; }
  if (t === 't') return twRels(R, 1, '🎁 Coffre');
  if (t === 'c') { const mx = p => trvMax(R.P[p]), h = p => Math.round(mx(p)*(twHas(R.P[p], 'braise') ? 0.55 : TRV.rest)*trvMods(R.rk).heal), me = R.me;
    const v = await twStep(R, 'b', 'camp', 0, () => new Promise(res => { openOv(`<div class="trvw"><h2 id="ovt">🔥 Bivouac</h2>${twHead(R)}<p class="small dim">Une seule action chacun avant de repartir.</p><div class="trvch"><button type="button" class="trvop" id="trvrest"><span aria-hidden="true">😴</span><b>Se reposer</b><small>❤️ +${Math.min(h(me), mx(me) - Math.round(R.P[me].hp))} PV</small></button><button type="button" class="trvop" id="trvtrain"><span aria-hidden="true">🏋️</span><b>S’entraîner</b><small>🃏 Une carte parmi ${twHas(R.P[me], 'carte') ? 4 : 3}</small></button></div></div>`, { esc:() => {} });
      ovc.querySelector('#trvrest').addEventListener('click', () => res(0)); ovc.querySelector('#trvtrain').addEventListener('click', () => res(1)); ovc.querySelector('#trvrest').focus(); }), () => twInfo2(R, '🔥 Bivouac'));
    [0, 1].forEach(p => { if (!v[p]) R.P[p].hp = Math.min(mx(p), R.P[p].hp + h(p)); }); const tr = [0, 1].filter(p => v[p] === 1);
    if (tr.length) await twCards(R, '🏋️ Entraînement', 'Choisis une carte pour <b>' + esc(R.P[R.me].c.name) + '</b>.', tr); return; }
  if (t === 'e') { const who = (R.r + R.d) % 2, E = TRVE[expSeed(R.sd, ':twv' + R.i, () => Math.floor(Math.random()*TRVE.length))], i0 = R.i;
    const k = await twStep(R, who, 'event', 0, () => new Promise(res => { openOv(`<div class="trvw"><h2 id="ovt">${E.ic} ${esc(E.n)}</h2>${twHead(R)}<p class="trvevd">${esc(E.d)}</p><p class="small dim">Ton choix vaut pour vous deux.</p><div class="trvch">${E.o.map(([l, hh], j) => `<button type="button" class="trvop" data-tre="${j}"><b>${esc(l)}</b>${hh ? `<small>${esc(hh)}</small>` : ''}</button>`).join('')}</div></div>`, { esc:() => {} });
      ovc.querySelectorAll('[data-tre]').forEach(bt => bt.addEventListener('click', () => { sfx('pick'); res(+bt.dataset.tre); })); ovc.querySelector('[data-tre]').focus(); }),
      () => openOv(`<div class="trvw"><h2 id="ovt">${E.ic} ${esc(E.n)}</h2>${twHead(R)}<p class="trvevd">${esc(E.d)}</p><p class="twturn">⏳ <b>${esc(R.pn)}</b> décide pour vous deux…</p></div>`, { esc:() => {} }));
    const O = E.o[Math.max(0, Math.min(E.o.length - 1, k | 0))], res = [0, 1].map(p => expSeed(R.sd, ':twx' + i0 + ':' + p, () => O[2](R.P[p])));
    const nm = p => p === R.me ? 'Toi' : esc(R.pn), txt = res.map((x, p) => x === 'card' ? `${nm(p)} : une carte à choisir.` : x === 'rel' ? `${nm(p)} : une relique.` : `${nm(p)} : ${esc(x)}`);
    await twInfo(R, `${E.ic} ${esc(E.n)}`, `<p class="small dim">${who === R.me ? 'Tu as choisi' : esc(R.pn) + ' a choisi'} : <b>${esc(O[0])}</b></p>${txt.map(x => `<p class="trvres">${x}</p>`).join('')}`);
    const cardP = [0, 1].filter(p => res[p] === 'card'), relP = [0, 1].filter(p => res[p] === 'rel');
    relP.forEach(p => { const k2 = expSeed(R.sd, ':twy' + i0 + ':' + p, () => trvRelPick(R.P[p], 1)[0]); if (k2) trvApplyRel(R.P[p], k2); });
    if (cardP.length) await twCards(R, `${E.ic} ${esc(E.n)}`, 'Choisis une carte pour <b>' + esc(R.P[R.me].c.name) + '</b>.', cardP); return; }
  if (t === 's') { const i0 = R.i, O = [0, 1].map(p => twOffs(R, p, i0, false, true).filter(o => o.t !== 'xs').slice(0, 3)), RL = [0, 1].map(p => expSeed(R.sd, ':twr' + i0 + ':' + p, () => trvRelPick(R.P[p], 1)));
    const v = await twStep(R, 'b', 'shop', { O }, () => twShopUi(R, O[R.me], RL[R.me]), () => twInfo2(R, '🛒 Échoppe'));
    [0, 1].forEach(p => { const x = R.P[p], cart = Array.isArray(v[p]) ? v[p] : []; const pH = trvPrice(R.rk, TRVP.heal), pR = trvPrice(R.rk, TRVP.rel), hP = 0.3*trvMods(R.rk).heal; for (const a of cart) { if (a === 'h') { if (x.ec >= pH) { x.ec -= pH; x.hp = Math.min(trvMax(x), x.hp + Math.round(trvMax(x)*hP)); } }
      else if (a === 'r') { if (RL[p][0] && x.ec >= pR) { x.ec -= pR; trvApplyRel(x, RL[p][0]); } }
      else if (/^c\d+$/.test(a)) { const c = +a.slice(1), o = O[p][c % 100]; if (!o) continue; const pr = trvPrice(R.rk, TRVP.card[Math.max(0, Math.min(4, cardInfo(o).r | 0))]); if (x.ec < pr) continue; x.ec -= pr; const rp = c >= 100 ? petsOf(x.c)[Math.floor(c/100) - 1] : null; expSeed(R.sd, ':twa' + i0 + ':' + p + a, () => expAp(x.c, o, rp)); x.hp = Math.min(x.hp, trvMax(x)); } } }); return; } }
function twShopUi(R, offs, rl){ return new Promise(res => { const x = R.P[R.me], cart = []; let ec = x.ec, hp = x.hp; const sold = new Set();
  const pRel = trvPrice(R.rk, TRVP.rel), pHeal = trvPrice(R.rk, TRVP.heal), hPot = Math.round(30*trvMods(R.rk).heal);
  const draw = () => { const price = o => trvPrice(R.rk, TRVP.card[Math.max(0, Math.min(4, cardInfo(o).r | 0))]), can = p => ec >= p, y = ovEl.scrollTop;
    openOv(`<div class="trvw"><h2 id="ovt">🛒 Échoppe</h2>${twHead(R)}<p class="small dim">Tes achats, avec tes écus : il te reste <b>🪙 ${ec}</b>. <span class="twpar">${esc(R.pn)} fait les siens en même temps.</span></p><div class="lvx">${offs.map((o, j) => sold.has(j) ? `<p class="trvsold">✔ ${esc(cardInfo(o).n)} : acheté</p>` : `<div class="trvbuy">${cardHtml(x.c, o, j).replace('data-o="', 'data-trb="')}<button type="button" class="trvbb${can(price(o)) ? '' : ' no'}" data-trb="${j}">${can(price(o)) ? 'Acheter' : 'Trop cher'} · 🪙 ${price(o)}</button></div>`).join('')}</div>
      <div class="trvch">${rl[0] && !sold.has('r') ? `<button type="button" class="trvop" id="trvbr"${can(pRel) ? '' : ' disabled'}><span aria-hidden="true">${TRVR[rl[0]].ic}</span><b>${esc(TRVR[rl[0]].n)}</b><small>${esc(TRVR[rl[0]].d)}</small><em>🪙 ${pRel}</em></button>` : ''}${sold.has('h') ? '' : `<button type="button" class="trvop" id="trvbh"${can(pHeal) && hp < trvMax(x) ? '' : ' disabled'}><span aria-hidden="true">🧪</span><b>Potion</b><small>❤️ +${hPot} % PV</small><em>🪙 ${pHeal}</em></button>`}</div>
      <div class="row tsticky"><button type="button" class="go" id="trvok">Partir${cart.length ? ` (${cart.length} achat${cart.length > 1 ? 's' : ''})` : ''}</button></div></div>`, { esc:() => {} }); ovEl.scrollTop = y;
    ovc.querySelectorAll('[data-trb]').forEach(bt => bt.addEventListener('click', async () => { const j = +bt.dataset.trb, o = offs[j], p = price(o); if (!can(p)) { toast(`Il manque ${p - ec} écus.`); return; } let k = j; if (xPetFull(x.c, o)) { const rp = await xPetAsk(x.c, o); if (!rp) return; k = j + 100*(petsOf(x.c).indexOf(rp) + 1); } ec -= p; sold.add(j); cart.push('c' + k); sfx('pick'); draw(); }));
    { const b = ovc.querySelector('#trvbr'); if (b) b.addEventListener('click', () => { if (!can(pRel)) return; ec -= pRel; sold.add('r'); cart.push('r'); sfx('rare'); draw(); }); }
    { const b = ovc.querySelector('#trvbh'); if (b) b.addEventListener('click', () => { if (!can(pHeal)) return; ec -= pHeal; sold.add('h'); hp = Math.min(trvMax(x), hp + Math.round(trvMax(x)*hPot/100)); cart.push('h'); sfx('pick'); draw(); }); }
    ovc.querySelector('#trvok').addEventListener('click', () => res(cart.slice())); };
  draw(); }); }
/* ---------- la partie ---------- */
async function twCore(R){
  if (R.W.cls) { const lib = [0, 1].filter(p => twCl(R, p) === '-'); /* 🎲 Libre : arme au choix, puis 2ᵉ main si elle tient d'une main */
    for (const h of [0, 1]) { const O = (p, i) => expSeed(R.sd, ':twwp' + h + ':' + p, () => expWOffs(R.P[p].c, h)), who = lib.filter(p => O(p, 0).length); if (!who.length) continue;
      await twCards(R, h ? '🧭 Départ · ta 2ᵉ main' : '🧭 Départ · choisis ton arme', h ? 'Ton arme tient d’une main : une 2ᵉ arme ou un bouclier.' : '🎲 Libre : choisis ton arme.', who, true, O); } }
  const n0 = trvSt0(R.rk); await twCards(R, '🧭 Départ', (TRVREAL.on ? 'Ton double garde ton équipement, sans tes cartes. Carte 1/' : 'Ton double repart de zéro. Carte 1/') + n0 + '.', null, true, R.W.cls ? (p, i) => twOffs(R, p, i, trvCls(twCl(R, p))) : null);
  for (let k = 1; k < n0; k++) await twCards(R, '🧭 Départ', `Carte ${k + 1}/${n0}.`);
  while (!R.end) { const ch = twChooser(R), H = TRV.rows, nx = R.r >= H - 1 ? ['b'] : trvNext(R).map(c => (R.r + 1) + ':' + c);
    const v = await twStep(R, ch, 'cell', nx, () => twMapUi(R, true), () => twMapUi(R, false)), s = String(v);
    const cell = nx.includes(s) ? s : nx[0]; if (cell === 'b') { R.note = ''; await twNode(R, 'b', H, -1); continue; }
    const [r, c] = cell.split(':').map(Number); R.r = r; R.col = c; R.path.push([r, c]); await twNode(R, R.map[r][c].t, r, c); }
  return R.end; }
async function twRun(W){ if (TWD.cur) return; const R = TWD.cur = twInit(W); let pg = 0; R.seen = Date.now();
  if (!W.bot) { pg = setInterval(() => { if (TWD.cur === R) twTell(R, 'tping', { i:R.i }); }, TWD.ping); if (W.rej) twTell(R, 'trej', { i:0 }); }
  let why = null; try { why = await twCore(R); } catch (e) { if (String(e && e.message) === 'twdesync' || R.desync) why = 'desync'; else { console.warn('Traversée à deux interrompue', e); why = 'err'; } }
  finally { clearInterval(pg); if (TWD.cur === R) TWD.cur = null; busy = false; liveSpd(false); }
  if (why === 'quit') return; twEnd(R, why); }
function twQuit(R){ if (!R || R.end) return; twTell(R, 'tbye', {}); R.end = 'quit'; const w = R.wait; if (w) { clearInterval(w.iv); R.wait = null; } TWD.cur = null; twEnd(R, 'quit'); }
function twEnd(R, why){ const W = st.tw; if (!W || W !== R.W) return; const b = st.roster.find(x => x && x.name === W.nm), days = why === 'win' ? TRV.days : R.d, L = R.P[R.me].c.lvl || 1;
  const pre = Object.values(W.pd || {}).reduce((a, v) => a + (v | 0), 0), rk = trvRkC(R.rk), farm = !!(b && b.trvSd === today()), sh = why === 'desync' || why === 'err' || farm || (why !== 'win' && days < 1) ? 0 : Math.round(((2 + L/15)*(R.won + 2*R.el) + 12*days*(1 + L/30))*trvShMul(rk)); let gift = null, unl = '';
  if (b && sh) st.sh = (st.sh || 0) + sh;
  if (why === 'win') unl = trvRkWin(rk); const rpz = why === 'win' ? trvRankPrime(b, rk) : 0;
  if (b && !farm && why !== 'desync' && why !== 'err' && (why === 'win' || days >= 1)) b.trvSd = today(); /* 21/12 (conseil de gamers) : même anti-farm quotidien qu'en solo */
  if (why === 'win' && b && !farm && lootCanTake(b)) { try { const Lg = b.lvl || 1, q = trvGiftQ(Lg, R.lv >= R.lvM, rk), it = gearMake(b, Lg, q); const rs = lootStore(b, { t:'g', it }, false); gift = Object.assign({}, it, { __eq:!!(rs && rs.how === 'equip') }); } catch (e) { console.warn('récompense de Traversée à deux', e); } }
  st.trvR = Math.max(st.trvR || 0, days); (st.trvH ||= []).unshift({ t:Date.now(), n:W.nm, d:days, w:R.won, ok:why === 'win' ? 1 : 0, sh, g:gift ? 1 : 0, p:W.pn, rk }); st.trvH.length = Math.min(st.trvH.length, 20);
  st.tw = null; save(); refresh();
  const ttl = why === 'win' ? '🏔️ Traversée réussie, à deux !' : why === 'dead' ? '💀 Fin de la Traversée' : why === 'quit' ? '🏳️ Traversée abandonnée' : why === 'desync' ? '⚠️ Partie interrompue' : '🧭 Traversée terminée';
  openOv(`<div class="trvw"><h2 id="ovt" class="res ${why === 'win' ? 'win' : 'loss'}">${ttl}</h2><p>👥 Avec <b>${esc(W.pn)}</b> : ${days}/${TRV.days} jour${days > 1 ? 's' : ''} · ${R.won} victoire${R.won > 1 ? 's' : ''}${R.el ? ` dont ${R.el} élite${R.el > 1 ? 's' : ''}` : ''}.</p>${why === 'desync' ? '<p class="small dim">Les deux jeux ont divergé (versions différentes ?) : la partie s’arrête.</p>' : ''}${sh && b ? `<p>✨ <b>+${sh}</b> éclats de forge pour ${esc(b.name)}${pre ? ` <small>(en plus : +${pre} de primes de gardien reçues en route)</small>` : ''}.</p>` : ''}${gift ? `<p class="xgift" style="--rc:${GRAR[gQ(gift)].c}"><span aria-hidden="true">${GTYPES[gift.s][1]}</span> Trophée : <b style="color:${GRAR[gQ(gift)].c}">${esc(gearName(gift))}</b> ${gift.__eq ? '(équipé)' : '(au coffre)'}</p>` : ''}${rpz ? `<p class="trvbs">🏅 <b>Rang ${rk} terminé pour la 1ʳᵉ fois</b> avec ${esc(b.name)} : ✨ +${rpz} éclats</p>` : ''}<p class="trkend">${trvRkPill(rk, 1)}${unl ? `<span>${unl}</span>` : ''}</p>${why === 'win' && typeof achHtml === 'function' ? achHtml() : ''}<div class="row tsticky"><button type="button" class="go" id="trvok">Continuer</button></div></div>`, { esc:() => { closeOv(); try { openHome('donjons'); } catch (_) { refresh(); } } });
  ovc.querySelector('#trvok').addEventListener('click', () => { closeOv(); try { openHome('donjons'); } catch (_) { refresh(); } }); ovc.querySelector('#trvok').focus(); if (why === 'win') { sfx('rare'); uiBurst('#ffb02e', ['🏔️', '✨', '🪙', '⭐', '🏆'], 22); }; }
/* 17/12 : rang de difficulté à deux — appelés par js/80 (invite / accept / go et ami de test) :
   l'invitant envoie son rang choisi (twRkInv), l'invité répond avec son plus haut rang ouvert (twRkMax),
   on joue le plus bas des deux (twRkGo), transmis dans « go » puis twStart({ rk }). */
const twRkInv = () => trvRkSelG(), twRkMax = () => trvRkTop();
const twRkGo = (...a) => Math.min(...a.map(x => Number.isInteger(x) ? trvRkC(x) : 1));
/* départ (après le salon d'attente), reprise */
function twStart(o){ if (st.tw || TWD.cur) return; const b = o.pk && st.roster.includes(o.pk) ? o.pk : top5(st.roster)[0];
  st.tw = { v:1, id:o.id, sd:o.sd, me:o.me, other:o.other, pn:o.pName, A:o.A[0], B:o.B[0], log:{}, bot:o.other === LBOT.u ? 1 : 0, man:o.man ? 1 : 0, mf:{}, nm:b ? b.name : '', t0:Date.now(), rk:trvRkC(o.rk), cls:Array.isArray(o.cls) && o.cls.length === 2 ? o.cls.map(x => typeof x === 'string' && x.length < 40 && (x === '-' || trvCls(x)) ? x : '-') : undefined };
  atkUse('t', b); save(); twRun(st.tw); }
function twResume(){ const W = st.tw; if (!W || TWD.cur || busy) return; if (!W.bot && !LIVE.up) { toast('Connexion en direct indisponible : réessaie dans un instant.'); return; } W.rej = 1; twRun(W); }
/* encart (dans La Traversée) */
function twHtml(){ const W = st.tw;
  if (W) return `<div class="twbox"><p class="small"><b>👥 Traversée à deux en cours</b> avec ${esc(W.pn)}${W.bot ? ' (compagnon simulé)' : ''}.</p><div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="go" id="twgo">▶ Reprendre</button><button type="button" id="twab">Abandonner</button></div></div>`;
  return ''; }
function twBind(root){ const q = s => root.querySelector(s);
  { const b = q('#twgo'); if (b) b.addEventListener('click', () => twResume()); }
  { const b = q('#twab'); if (b) b.addEventListener('click', () => { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Confirmer l’abandon'; b.classList.add('warn'); return; } const W = st.tw; if (W && !W.bot) liveTell(W.other, 'tbye', { id:W.id }); st.tw = null; save(); try { openHome('donjons'); } catch (_) { refresh(); } }); }
  { const b = q('#twinv'); if (b) b.addEventListener('click', () => { if (busy) return; root.classList.remove('wide'); openFriends(() => openHome('donjons')); }); }
  { const b = q('#twbt'); if (b) b.addEventListener('click', () => { if (busy) return; root.classList.remove('wide'); liveInvite({ p:LBOT.p, u:LBOT.u, T:[] }, 'trv', () => { closeOv(); try { openHome('donjons'); } catch (_) {} }); }); } }
/* banc : une partie complète sans écran ni réseau (les deux joueurs choisissent au hasard) */
async function twSim(A, B, sd, rk, cls){ const W = { id:'sim', sd, me:0, other:'', pn:'Sim', A:snapOf(A), B:snapOf(B), log:{}, bot:1, nm:'', rk:trvRkC(rk), cls }, R = twInit(W, { hl:true }); let why; try { why = await twCore(R); } catch (e) { why = 'err:' + e.message; } return { why, d:R.d, won:R.won, el:R.el, lv:R.lv, fx:R.fx }; }
/* au lancement : une Traversée à deux en cours se propose tout de suite (sans aller la chercher dans les donjons) */
setTimeout(() => { try { const W = st.tw; if (!W || TWD.cur) return; liveBar(`<span class="lvtx"><span>👥 <b>Traversée à deux</b> en cours</span><small>avec ${esc(W.pn)}${W.bot ? ' (compagnon simulé)' : ' : reprends-la, ton ami te retrouve'}</small></span><span class="lvbx"><button type="button" class="go" id="twra">▶ Reprendre</button><button type="button" id="twrl">Plus tard</button></span>`, el => {
  el.querySelector('#twra').addEventListener('click', () => { liveBarOff(); twResume(); }); el.querySelector('#twrl').addEventListener('click', () => liveBarOff()); }); } catch (e) { console.warn('reprise de Traversée', e); } }, 4500);
/* ---------- 16/12 : SALON DES MODES À DEUX (Expédition à deux, Traversée) ----------
   Un seul écran : ton cogneur, une place « + Inviter un ami » ; sans ami, « Partir » lance quand même
   (Expédition : avec un compagnon simulé ; Traversée : seul). */
/* 17/12 : le coéquipier = deux choix égaux, visibles d'emblée : « ＋ Inviter un ami » (liste d'amis en direct) ou « 🤖 Jouer avec <LBOT.p> » (bot, toujours là, même hors connexion) ; Traversée : « Partir seul » en plus */
const DSAL = { trv:{ ic:'🗺️', n:'La Traversée', alone:() => `Pas d’ami dispo ? Pars avec ${LBOT.p}, ou seul.`, tk:'t', go:'Partir seul' } };
function duoSalon(mode, pk0){ if (busy) return; const D = DSAL[mode], P0 = st.roster.filter(b => b && !b.inDun && !b.pending), P = P0.filter(b => trvRaceOk(raceOf(b))); try { XCR = (P[0] && raceOf(P[0])) || 'humain'; } catch (_) {} if (!P.length && P0.length) { toast(`🔒 La Traversée de cette race s’ouvre au niveau d’entraîneur ${trvRaceLvl(raceOf(P0[0]))}.`); return; } if (!P.length) { toast('Aucun cogneur disponible.'); return; }
  let pk = pk0 && P.includes(pk0) ? pk0 : [top5(P)[0], ...P].find(b => b && atkN(D.tk, b)) || top5(P)[0] || P[0], open = false, rk = trvRkSelG(), rkOpen = false;
  const back = () => { closeOv(); try { openHome('donjons'); } catch (_) { refresh(); } }, reopen = () => duoSalon(mode, pk); reopen.ds = 1;
  const live = !!LIVE.up, fr = st.friends || [];
  const runOf = b => mode === 'trv' ? trvRuns().find(T => T.nm === b.name) : null;
  const draw = () => { const run = runOf(pk), dis = run ? ' disabled' : ''; openOv(`<div class="lobby dsal"><h2 id="ovt" class="lbh"><span aria-hidden="true">${D.ic}</span> ${D.n}</h2>${run ? `<div class="dsrun" role="alert"><span class="dsri" aria-hidden="true">⏸</span><span class="dsrt"><b>${esc(pk.name)} a déjà une Traversée en cours</b><small>Jour ${run.d + 1}/${TRV.days} · rang ${trvRkOf(run)} · ❤️ ${Math.round(run.hp)}/${trvMax(run)} · 💗 ${run.lv}</small></span><button type="button" class="go" id="dsres">▶ Reprendre</button></div><p class="small dim" style="margin:0 0 6px">Pour en lancer une nouvelle, choisis un autre cogneur (<b>Changer ›</b>) ou abandonne celle-ci depuis la carte.</p>` : ''}<p class="lbsub small dim">${mode === 'trv' ? 'Seul ou à deux : une carte, des chemins, un gardien par jour.' : 'De zéro, 10 vagues, 1 carte par vague.'}</p>
    <div class="lbrow"><div class="lbc me"><canvas class="lbcv" width="132" height="150" aria-hidden="true"></canvas><b class="lbn">${esc(pk.name)}</b><small class="lbw">niv. ${pk.lvl || 1} · Toi · <span class="lpsh" title="Tes éclats de forge">✨ ${st.sh || 0}</span></small>${P.length > 1 ? '<button type="button" class="dsch" id="dsch">Changer ›</button>' : ''}</div>
      <span class="lblk" aria-hidden="true">🤝</span>
      <div class="lbc mate dsopts"><button type="button" class="dsopt dsadd${open ? ' on' : ''}" id="dsadd" aria-expanded="${open}"${dis}><span class="dsplus" aria-hidden="true">＋</span><span class="dsot"><b>Inviter un ami</b><small>${live ? 'en direct' : 'connexion indisponible'}</small></span></button>
        <span class="dsor" aria-hidden="true">ou</span>
        <button type="button" class="dsopt dsbot" id="dsbot"${dis}><span class="dsbi" aria-hidden="true">🤖</span><span class="dsot"><b>Jouer avec ${esc(LBOT.p)}</b><small>toujours là</small></span></button></div></div>
    <div class="dsfr"${open ? '' : ' hidden'}>${!live ? '<p class="small dim">📡 Connexion en direct indisponible : tes amis ne peuvent pas te rejoindre pour l’instant.' + (LIVE.why ? ' <span class="dim">(' + esc(LIVE.why) + ')</span>' : '') + '</p><div class="row"><button type="button" data-lvre>↻ Réessayer</button></div>' : ''}
      <div class="dsfl">${fr.map((p, i) => `<button type="button" class="dsf" data-dsf="${i}"${live ? '' : ' disabled'}><span class="dsfi" aria-hidden="true">${esc(String(p).slice(0, 1).toUpperCase())}</span><b>${esc(p)}</b><span aria-hidden="true">›</span></button>`).join('')}
      ${fr.length ? '' : '<p class="small dim">Aucun ami pour l’instant.</p>'}</div>
      <button type="button" class="dsmg" id="dsmg">👥 ${fr.length ? 'Gérer mes amis' : 'Ajouter des amis'}</button></div>
    ${mode === 'trv' && !run ? trvRkPicker(rk, trvRkTop(), rkOpen) : ''}<p class="small dim dsal1">${D.alone()}</p>
    <div class="row lbbt"><button type="button" id="dsx">Retour</button>${D.go ? `<button type="button" class="go" id="dsgo"${atkN(D.tk, pk) && !run ? '' : ' disabled'}>${D.go}</button>` : ''}${atkPill(D.tk, pk)}</div>${atkN(D.tk, pk) ? '' : `<p class="small dim">${atkNo(D.tk, pk)}${P.some(b => atkN(D.tk, b)) ? ' Change de cogneur ›' : ''}</p>`}</div>`, { esc:back });
    const q = s => ovc.querySelector(s); try { portrait(q('.lbcv'), pk, 0.62); } catch (_) {} { const r = q('[data-lvre]'); if (r) r.addEventListener('click', () => { r.disabled = true; r.textContent = '⏳ Connexion…'; LIVE.tries = 0; try { liveStart(); } catch (_) {} setTimeout(draw, 3500); }); }
    q('#dsx').addEventListener('click', back); if (mode === 'trv') { const dt = ovc.querySelector('.trkbox'); if (dt) dt.addEventListener('toggle', () => { rkOpen = dt.open; }); } trvRkBind(ovc, r => { rk = r; rkOpen = true; const y = ovEl.scrollTop; draw(); ovEl.scrollTop = y; const t = ovc.querySelector(`[data-trks="${r}"]`); if (t) t.focus({ preventScroll:true }); });
    q('#dsadd').addEventListener('click', () => { open = !open; draw(); if (open) { const f = ovc.querySelector('.dsf'); if (f) f.focus({ preventScroll:true }); } });
    const ch = q('#dsch'); if (ch) ch.addEventListener('click', () => livePick(mode, 'Qui part ?', `${D.ic} ${D.n}`, b => { pk = b; draw(); }, () => draw(), { pool:P, ic:D.ic, sub:b => (runOf(b) ? '⏸ Traversée en cours (jour ' + (runOf(b).d + 1) + ')' : atkN(D.tk, b) ? '' : '⏳') }));
    q('#dsmg').addEventListener('click', () => openFriends(reopen));
    { const rs = q('#dsres'); if (rs) rs.addEventListener('click', () => { const T0 = runOf(pk); if (!T0) return; closeOv(); if (T0 === st.trv) trvResume(); else trvSwitch((st.trvP || []).indexOf(T0)); }); }
    const cls = (go0, rl) => { if (!atkN(D.tk, pk)) { toast(atkNo(D.tk, pk)); return; } return cls0(go0, rl); }, cls0 = (go, rl) => mode !== 'trv' || typeof expClsPick !== 'function' ? go() : expClsPick([pk], c => { const x = c ? c[0] : '-'; st.trvXc = x; save(); go(x); }, () => reopen(), (rl && TRVREAL.on ? `🗺️ Traversée · rang ${rk} : choisis une classe, ton cogneur garde ses armes.` : `🗺️ Traversée · rang ${rk} : une classe + ses armes, ou 🎲 Libre.`), st.trvXc ? [st.trvXc] : null, undefined, rl);
    q('#dsbot').addEventListener('click', () => cls(x => liveInvite({ p:LBOT.p, u:LBOT.u, T:[] }, mode, reopen, pk, undefined, x)));
    ovc.querySelectorAll('[data-dsf]').forEach(bt => bt.addEventListener('click', async () => { const p = fr[+bt.dataset.dsf]; bt.disabled = true; bt.querySelector('b').textContent = p + ' …';
      let F = null; try { F = await friendFetch(p); } catch (_) {} if (!F || !F.u) { toast(`${p} n’a pas encore d’écurie en ligne.`); bt.disabled = false; bt.querySelector('b').textContent = p; return; } cls(x => liveInvite(F, mode, reopen, pk, undefined, x)); }));
    { const g = q('#dsgo'); if (g) g.addEventListener('click', () => { if (atkN('t', pk) < TRV.cost) { toast(atkNo('t', pk)); return; } cls(x => trvStart(pk, rk, x), 1); }); }
    (q('#dsres') || q('#dsgo') || q('#dsbot')).focus({ preventScroll:true }); };
  draw(); }

/* ---------- 18/12 : 🤝 MULTIJOUEUR — un seul salon (tuile de l'écran Donjons) : ton cogneur, ton partenaire (ami en direct ou Boulon), puis l'activité à deux (expédition, Traversée, duel) et le mode Auto / Manuel ---------- */
const MPACT = [['trv', '🗺️', 'Traversée', '3 cartes à deux', 't'], ['solo', '🥊', 'Duel', 'Un contre un, sans XP', null]];
function mpHtml(){ return `<button type="button" class="box dunbox mptile" id="xmp" style="--ac:#4aa3e6"><span class="dic" aria-hidden="true">🤝</span><span class="dtx"><b>Multijoueur</b><small>Invite un ami : Traversée, duel</small></span><span class="chev" aria-hidden="true">›</span></button>`; }
function mpSalon(pk0, par0){ if (busy) return; const P = st.roster.filter(b => b && !b.inDun && !b.pending); if (!P.length) { toast('Aucun cogneur disponible.'); return; }
  let pk = pk0 && P.includes(pk0) ? pk0 : top5(P)[0] || P[0], par = par0 || null, open = false; const live = !!LIVE.up, fr = st.friends || [];
  const back = () => { closeOv(); try { openHome('donjons'); } catch (_) { refresh(); } }, reopen = () => mpSalon(pk, par); reopen.ds = 1;
  const draw = () => { const bot = par && par.u === LBOT.u;
    openOv(`<div class="lobby dsal mps"><h2 id="ovt" class="lbh"><span aria-hidden="true">🤝</span> Multijoueur</h2>
    <div class="lbrow"><div class="lbc me"><canvas class="lbcv" width="132" height="150" aria-hidden="true"></canvas><b class="lbn">${esc(pk.name)}</b><small class="lbw">niv. ${pk.lvl || 1} · Toi</small>${P.length > 1 ? '<button type="button" class="dsch" id="mpch">Changer ›</button>' : ''}</div>
      <span class="lblk" aria-hidden="true">🤝</span>
      <div class="lbc mate dsopts">${par ? `<div class="mppar${bot ? ' bot' : ''}"><span class="dsfi" aria-hidden="true">${bot ? '🤖' : esc(String(par.p).slice(0, 1).toUpperCase())}</span><b>${esc(par.p)}</b><small>${bot ? 'toujours là' : live ? 'en direct' : 'hors ligne'}</small><button type="button" class="dsch" id="mpun">Changer ›</button></div>`
        : `<button type="button" class="dsopt dsadd${open ? ' on' : ''}" id="mpadd" aria-expanded="${open}"><span class="dsplus" aria-hidden="true">＋</span><span class="dsot"><b>Inviter un ami</b><small>${live ? 'en direct' : 'connexion indisponible'}</small></span></button><span class="dsor" aria-hidden="true">ou</span><button type="button" class="dsopt dsbot" id="mpbot"><span class="dsbi" aria-hidden="true">🤖</span><span class="dsot"><b>${esc(LBOT.p)}</b><small>toujours là</small></span></button>`}</div></div>
    <div class="dsfr"${open && !par ? '' : ' hidden'}>${!live ? '<p class="small dim">📡 Connexion en direct indisponible.' + (LIVE.why ? ' <span class="dim">(' + esc(LIVE.why) + ')</span>' : '') + '</p><div class="row"><button type="button" data-lvre>↻ Réessayer</button></div>' : ''}<div class="dsfl">${fr.map((p, i) => `<button type="button" class="dsf" data-mpf="${i}"${live ? '' : ' disabled'}><span class="dsfi" aria-hidden="true">${esc(String(p).slice(0, 1).toUpperCase())}</span><b>${esc(p)}</b><span aria-hidden="true">›</span></button>`).join('')}${fr.length ? '' : '<p class="small dim">Aucun ami pour l’instant.</p>'}</div><button type="button" class="dsmg" id="mpmg">👥 ${fr.length ? 'Gérer mes amis' : 'Ajouter des amis'}</button></div>
    ${par ? `<div class="mpacts" role="group" aria-label="Activité">${MPACT.map(([k, ic, n, s, tk]) => { const dis = tk && !atkN(tk, pk) ? ' disabled' : ''; return `<button type="button" class="mpact" data-mpa="${k}"${dis}><span class="mpai" aria-hidden="true">${ic}</span><b>${n}</b><small>${dis ? '⏳ plus de jeton' : s}</small></button>`; }).join('')}</div>
      ${manToggleHtml()}<p class="small dim mpnote">${bot ? '🎮 Manuel : tu joues chaque action ; Boulon joue seul.' : '🎮 Manuel : vous jouez chacun votre cogneur, 45 s par action. Le choix de celui qui invite compte pour les deux.'}</p>` : '<p class="small dim mpnote">Choisis un partenaire, puis une activité.</p>'}
    <div class="row lbbt"><button type="button" id="mpx">Retour</button></div></div>`, { esc:back });
    const q = s => ovc.querySelector(s); try { portrait(q('.lbcv'), pk, 0.62); } catch (_) {} { const r = q('[data-lvre]'); if (r) r.addEventListener('click', () => { r.disabled = true; r.textContent = '⏳ Connexion…'; LIVE.tries = 0; try { liveStart(); } catch (_) {} setTimeout(draw, 3500); }); }
    q('#mpx').addEventListener('click', back); q('#mpmg') && q('#mpmg').addEventListener('click', () => openFriends(reopen));
    { const c = q('#mpch'); if (c) c.addEventListener('click', () => livePick('solo', 'Qui joue ?', '🤝 Multijoueur', b => { pk = b; draw(); }, () => draw(), { pool:P, ic:'🤝', sub:b => 'niv. ' + b.lvl })); }
    { const a = q('#mpadd'); if (a) a.addEventListener('click', () => { open = !open; draw(); }); const bb = q('#mpbot'); if (bb) bb.addEventListener('click', () => { par = { p:LBOT.p, u:LBOT.u, T:[] }; draw(); }); const u = q('#mpun'); if (u) u.addEventListener('click', () => { par = null; open = true; draw(); }); }
    ovc.querySelectorAll('[data-mpf]').forEach(bt => bt.addEventListener('click', async () => { const p = fr[+bt.dataset.mpf]; bt.disabled = true; bt.querySelector('b').textContent = p + ' …'; let F = null; try { F = await friendFetch(p); } catch (_) {} if (!F || !F.u) { toast(`${p} n’a pas encore d’écurie en ligne.`); bt.disabled = false; bt.querySelector('b').textContent = p; return; } par = F; draw(); }));
    ovc.querySelectorAll('[data-mpa]').forEach(bt => bt.addEventListener('click', () => { const k = bt.dataset.mpa, F = par, isBot = F.u === LBOT.u; if (!F) return;
      if (k === 'solo' && isBot) { closeOv(); return manDuel(pk); }
      if (k === 'trv' && typeof expClsPick === 'function') return expClsPick([pk], c => { const x = c ? c[0] : '-'; st.trvXc = x; save(); liveInvite(F, 'trv', reopen, pk, undefined, x); }, () => reopen(), '🗺️ Traversée à deux : une classe ou 🎲 Libre.', st.trvXc ? [st.trvXc] : null);
      liveInvite(F, k, reopen, pk); }));
    const f = q('.mpact:not([disabled])') || q('#mpbot') || q('#mpadd'); if (f) f.focus({ preventScroll:true }); };
  draw(); }
