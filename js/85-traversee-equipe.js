/* 21/12 : TRAVERSÉE EN ÉQUIPE (3 ou 5 de tes cogneurs, hors ligne) — étape 1 de la fusion Expédition + Traversée (décision du responsable).
   Carte à chemins (trvMap, mêmes cases que la Traversée), monstres (twFoes0 de la Traversée à deux), combats de mêlée (simulateMelee), cartes de classe choisies par CHAQUE cogneur après chaque victoire.
   État séparé : st.trvT (jamais st.trv / st.tw). Éteint tant que TRVT.on est faux ; récompenses (éclats, XP de classe) = étape 2. */
const TRVT = { on:true, lives:1, m:{ 3:1.15, 5:4.0 }, days:3, st0:3, hl:0.35, rv:0.15, lose:0.3 };
const ttMax = (T, i) => Math.max(1, maxHp(T.cs[i]));
const ttView = T => ({ d:T.d, r:T.r, col:T.col, path:T.path, map:T.map, c:{ name:T.nm[0] }, pin:'👥' });
const ttR = T => ({ sd:T.sd, d:T.d, L:T.L, rk:T.rk });
/* monstres : ceux de la Traversée à deux, renforcés selon la taille de l'équipe (TRVT.m) */
function ttFoes(T, t, r, c, ph){ const F = twFoes(ttR(T), t, r, c, ph), k = TRVT.m[T.n] || 1; F.forEach(m => { for (const q of ['hp', 'str', 'mag']) if ((m[q] || 0) > 0) m[q] = Math.max(1, Math.round(m[q]*k)); if (m.hpNow) m.hpNow = Math.round(m.hpNow*k); }); return F; }
function ttHead(T){ const D = TRVD[T.d]; return `<div class="trvh"><div class="trvt"><span class="trvd" aria-hidden="true">${D.ic}</span><span><b>Jour ${T.d + 1}/${TRVT.days} · ${D.n}</b><small>👥 ${T.n} cogneurs · niv. ${T.L}</small></span></div>
  <div class="trvst tt tt${T.n}">${T.cs.map((c, i) => { const mx = ttMax(T, i), p = Math.max(0, Math.min(1, T.hp[i]/mx)); return `<span class="trvhp" title="${esc(c.name)}"><i style="width:${Math.round(p*100)}%;background:${p > 0.5 ? 'var(--ok)' : p > 0.25 ? 'var(--gold)' : 'var(--hit)'}"></i><b>${esc(c.name.slice(0, 8))} ${Math.round(T.hp[i])}</b></span>`; }).join('')}<span class="trvpl" title="Écus de l'équipe">🪙 ${T.ec | 0}</span><span class="trvpl" title="Vie de l'équipe">${'💗'.repeat(T.lv)}</span></div></div>`; }
/* ---------- lancement ---------- */
function ttStart(n){
  if (busy || !TRVT.on) return; if (st.trvT) { ttResume(); return; } const P = expTeamOk(n).slice(0, n), back = () => { closeOv(); try { openHome('donjons'); } catch (_) { refresh(); } };
  if (P.length < n) { toast(`Il faut ${n} cogneurs avec un jeton 🧭 (${P.length} prêt${P.length > 1 ? 's' : ''}).`); return; }
  expClsPick(P, cls => ttBegin(P, cls), back);
}
function ttBegin(P, cls){
  if (!P.every(b => atkUse('x', b))) { toast('Un cogneur n’a plus de jeton 🧭.'); return; } /* 1 jeton d'expédition par cogneur engagé */
  const sd = fSeed(), n = P.length, ok = Array.isArray(cls) && cls.length === n && cls.every(xcV) && cls.some(k => XCLS[xcK(k)]) ? cls : null;
  const cs = P.map((b, i) => expSeed(sd, ':ttc' + i, () => expBlank(b.name, b.look, b.lvl)));
  if (ok) { cs.forEach((c, i) => { xcApply(c, ok[i]); if (typeof xcxMasterB === 'function') xcxMasterB(c, ok[i], P[i]); }); xcTeam(cs, ok); }
  const T = st.trvT = { v:1, sd, n, nm:P.map(b => b.name), cs, xcs:ok || [], hp:cs.map(c => Math.max(1, maxHp(c))), rel:[], ec:0, rk:1, lv:1, d:0, r:-1, col:-1, path:[], map:trvMap(sd, 0, 1), L:Math.round(P.reduce((a, b) => a + (b.lvl || 1), 0)/n), won:0, el:0, ev:{ k:'start', i:0, n:TRVT.st0 }, t0:Date.now() };
  save(); ttResume();
}
const ttBack = () => { closeOv(); try { openHome('donjons'); } catch (_) { refresh(); } };
/* choix d'une carte pour UN cogneur (offres reproductibles : tirées de la graine, un rechargement redonne les mêmes) */
async function ttPick(T, i, tag, k, ttl){ const c = T.cs[i], sup = T.xcs.length ? T.n : false, ev = T.ev;
  const offs = expSeed(T.sd, ':tto' + tag + ':' + i, () => { let L = []; try { L = expOffs(c, sup) || []; if (tag === 's' + TRVT.st0 && T.xcs[i] && T.xcs[i] !== '-' && typeof xcKeyIn === 'function') L = xcKeyIn(c, L, sup); } catch (e) { console.warn('offres d’équipe', e); } return L; });
  if (!offs.length) { if (ev) ev.i = i + 1; return; }
  const pr = expChoose(k, offs, c, '', null, '', TRVT.st0, ` <small class="xwho">${i + 1}/${T.n}</small>`); if (ttl) { const h = ovc.querySelector('#ovt'); if (h) h.textContent = ttl; } const v = await pr, x = offs[Math.max(0, Math.min(offs.length - 1, (v | 0) % 100))], rp = v >= 100 ? petsOf(c)[Math.floor(v/100) - 1] : null;
  if (x) expSeed(T.sd, ':tta' + tag + ':' + i, () => expAp(c, x, rp)); T.hp[i] = Math.min(T.hp[i], ttMax(T, i)); sfx('pick'); if (ev) ev.i = i + 1; /* progression sauvée AVEC le choix : un rechargement ne le reproposera pas */ save(); }
async function ttResume(){ const T = st.trvT; if (!T) return; if (!T.cs.every(c => c && c.name)) { st.trvT = null; save(); return; } const ev = T.ev;
  if (ev && ev.k === 'start') { for (; ev.n > 0; ev.n--, ev.i = 0) while (ev.i < T.n) await ttPick(T, ev.i, 's' + ev.n, 1 - ev.n); T.ev = null; save(); }
  else if (ev && ev.k === 'event') return ttEvent();
  else if (ev && ev.k === 'shop') return ttShop();
  else if (ev && ev.k === 'reward') { while (ev.i < (ev.lim == null ? T.n : ev.lim)) await ttPick(T, ev.i, ev.t === 'e' ? 'e' + T.path.length : 'r' + T.won, T.won, ev.t === 'b' ? '👑 Gardien vaincu !' : ev.t === 'x' ? '💀 Élite vaincue !' : ev.t === 'e' ? '❓ Rencontre' : '⚔️ Victoire !'); T.ev = null; save(); if (ev.t === 'b') return ttDayEnd(); }
  else if (T.pend && !ev) { const q = T.pend; return ttFight(T, q.t, q.r, q.c); } /* combat interrompu par un rechargement : il est relancé (pas de victoire gratuite) */
  ttOpen(); }
/* ---------- carte ---------- */
function ttOpen(){ const T = st.trvT; if (!T) return; openOv(`<div class="trvw"><h2 id="ovt" class="trvtt">🗺️ Traversée en équipe</h2>${ttHead(T)}<div class="trvsc">${trvMapHtml(ttView(T))}</div>${trvLegend()}<div class="row trvft"><button type="button" id="trvab" class="trvab">Abandonner</button><button type="button" class="go" id="trvx">← Retour</button></div></div>`, { esc:ttBack });
  trvDecor(ovc, ttView(T)); const sc = ovc.querySelector('.trvsc'), a = ovc.querySelector('.trvn.here') || ovc.querySelector('.trvn.av'); if (sc && a) requestAnimationFrame(() => { sc.scrollTop = Math.max(0, a.offsetTop - sc.clientHeight*0.6); });
  ovc.querySelectorAll('[data-trn]').forEach(bt => bt.addEventListener('click', () => { if (busy) return; const v = bt.dataset.trn; if (v === 'b') ttGo(TRV.rows, -1, 'b'); else { const [r, c] = v.split(':').map(Number); ttGo(r, c, T.map[r][c].t); } }));
  ovc.querySelector('#trvx').addEventListener('click', ttBack);
  const ab = ovc.querySelector('#trvab'); ab.addEventListener('click', () => { if (!ab.dataset.ok) { ab.dataset.ok = 1; ab.textContent = 'Confirmer l’abandon'; ab.classList.add('warn'); return; } ttEnd('quit'); }); }
function ttGo(r, c, t){ const T = st.trvT; if (r < TRV.rows) { T.r = r; T.col = c; T.path.push([r, c]); } save();
  if (t === 'f' || t === 'x' || t === 'b') { T.pend = { t, r, c }; save(); return ttFight(T, t, r, c); }
  if (t === 'e') { T.ev = { k:'event', e:Math.floor(seeded(hash(T.sd + ':tte' + T.path.length))()*TRVE.length) }; save(); return ttResume(); }
  if (t === 's') { T.ev = { k:'shop' }; save(); return ttResume(); }
  if (t === 't') { /* coffre : une relique pour toute l'équipe */ const k = ttRelPick(T); if (k) ttRel(T, k); } else ttHeal(T, TRVT.hl); /* bivouac : soin d'équipe */
  save(); ttNote(T, t === 't' ? '🎁 Coffre' : '🔥 Bivouac', t === 't' ? 'L’équipe trouve une relique.' : `L’équipe récupère ${Math.round(TRVT.hl*100)} % de ses PV.`); }
function ttHeal(T, f){ T.cs.forEach((c, i) => { T.hp[i] = Math.min(ttMax(T, i), Math.round(T.hp[i] + ttMax(T, i)*f)); if (T.hp[i] <= 0) T.hp[i] = Math.round(ttMax(T, i)*TRVT.rv); }); }
const ttRelPick = T => { const P = Object.keys(TRVR).filter(k => !T.rel.includes(k)); return P.length ? P[Math.floor(seeded(hash(T.sd + ':ttr' + T.path.length))()*P.length)] : null; };
function ttRel(T, k){ if (!k || T.rel.includes(k)) return; T.rel.push(k); T.cs.forEach((c, i) => { const m = { c, hp:T.hp[i], rel:[] }; trvApplyRel(m, k); T.hp[i] = m.hp; }); }
function ttNote(T, ttl, txt){ openOv(`<div class="trvw"><h2 id="ovt" class="res win">${ttl}</h2>${ttHead(T)}<p>${txt}</p>${T.rel.length ? `<p class="small dim">${T.rel.map(k => TRVR[k].ic + ' ' + esc(TRVR[k].n)).join(' · ')}</p>` : ''}<div class="row tsticky"><button type="button" class="go" id="trvok">Voir la carte</button></div></div>`, { esc:ttOpen }); ovc.querySelector('#trvok').addEventListener('click', ttOpen); ovc.querySelector('#trvok').focus(); }
/* ---------- combat ---------- */
async function ttFight(T, t, r, c){ const orig = Math.random; let ok = true;
  for (const ph of t === 'b' ? [1, 2] : [1]) { const foes = ttFoes(T, t, r, c, ph), TA = T.cs.map((x, i) => Object.assign({}, x, { hpNow:T.hp[i], ucNow:T.rel.includes('orage') ? Math.round(UCH.full/2) : 0 }));
    const XO = xrOrder(TA), TS = XO.T, sdF = hash(T.sd + ':ttf' + T.d + ':' + r + ':' + c + ':' + ph + ':' + T.won + ':' + T.lv); let evs, mdr = null; /* étape 3 : combat MANUEL (st.man) : tu choisis l'action de chacun de tes cogneurs ; sinon auto */
    if (manOn()) { mdr = manDrvMelee(TS, foes, sdF, TS.map(x => x.name), null); evs = mdr.evs; } else { Math.random = seeded(sdF); try { evs = simulateMelee(TS, foes); } finally { Math.random = orig; } }
    closeOv(); tab = 'combat'; special = null; busy = true; refresh(); busy = false; skipBtn.disabled = false; speed = baseSpeed;
    const lab = t === 'b' ? (ph === 1 ? TRVD[T.d].g : '😡 Phase 2 : il se relève !') : t === 'x' ? `💀 ${foes[0].name}` : `⚔️ ${foes.length} monstres`; banner(lab, TRVN[t][2]); hint.textContent = `🗺️ Traversée en équipe · ${lab}`;
    crowdExp = 1; try { evs = await meleeFight(TS, foes, evs, ['Ton équipe', TRVN[t][0] + ' ' + (t === 'b' ? 'Gardien' : t === 'x' ? 'Élite' : 'Monstres')], mdr); } finally { crowdExp = 0; } crowd = null; idle(); refresh();
    const e = evs.at(-1); ok = e.win === 0 && !e.to; T.cs.forEach((x, i) => { T.hp[i] = Math.max(0, Math.min(ttMax(T, i), Math.round(e.hpa[XO.ix.indexOf(i)]))); });
    if (!ok) break; if (t === 'b' && ph === 1) { T.cs.forEach((x, i) => { if (T.hp[i] <= 0) T.hp[i] = Math.round(ttMax(T, i)*TRVT.rv); }); await wait(600); } }
  if (ok) { T.won++; if (t === 'x') T.el++; T.ec = (T.ec | 0) + Math.round((t === 'b' ? TRV.ecb : ri(...(t === 'x' ? TRV.ecx : TRV.ec)))*(1 + 0.25*(T.n - 1))*(typeof trvMods === 'function' ? trvMods(T.rk).ec : 1)); /* écus partagés de l'équipe */ T.cs.forEach((x, i) => { const mx = ttMax(T, i); if (T.hp[i] <= 0) T.hp[i] = Math.round(mx*TRVT.rv); if (T.rel.includes('gourde')) T.hp[i] = Math.min(mx, T.hp[i] + Math.round(mx*0.08)); });
    if (t === 'x' || t === 'b') { const k = ttRelPick(T); if (k) ttRel(T, k); } T.pend = null; T.ev = { k:'reward', t, i:0 }; save(); await wait(400); return ttResume(); }
  const mk = T.rel.indexOf('masque'); if (mk >= 0) T.rel.splice(mk, 1); else T.lv--;
  T.pend = null; T.cs.forEach((x, i) => { T.hp[i] = Math.max(1, Math.round(ttMax(T, i)*TRVT.lose)); }); if (r < TRV.rows) { T.path.pop(); const p = T.path.at(-1); T.r = p ? p[0] : -1; T.col = p ? p[1] : -1; } save(); await wait(400);
  if (T.lv <= 0) return ttEnd('dead');
  ttNote(T, '💔 Défaite', 'L’équipe se relève et peut choisir une autre route.'); }
/* 21/12 : trophée du gardien d'équipe (comme la Traversée solo) : un bienfait pour TOUTE l'équipe, avant de passer au jour suivant */
const TTB = [{ ic:'🫀', n:'Vigueur du gardien', d:'PV max +12 % pour toute l’équipe.', st:{ hp:1.12 } }, { ic:'⚔️', n:'Fureur du gardien', d:'Force et Magie +12 % pour toute l’équipe.', st:{ str:1.12, mag:1.12 } }];
function ttBoons(){ const T = st.trvT; if (!T) return;
  openOv(`<div class="trvw"><h2 id="ovt" class="res win">🏆 Gardien vaincu</h2><div class="trvrl trvrow">${TTB.map((B, j) => `<button type="button" class="trvrc" data-ttbn="${j}"><span aria-hidden="true">${B.ic}</span><b>${esc(B.n)}</b><small>${esc(B.d)}</small></button>`).join('')}</div></div>`, { esc:() => {} });
  ovc.querySelectorAll('[data-ttbn]').forEach(bt => bt.addEventListener('click', () => { const B = TTB[+bt.dataset.ttbn]; sfx('rare');
    T.cs.forEach((c, i) => { const m0 = ttMax(T, i); for (const q in B.st) if ((c[q] || 0) > 0) c[q] = Math.max(1, Math.round(c[q]*B.st[q])); const m1 = ttMax(T, i); if (m1 > m0) T.hp[i] += m1 - m0; T.hp[i] = Math.min(T.hp[i], m1); });
    T.bn = 1; save(); ttDayEnd(); }));
  const f = ovc.querySelector('[data-ttbn]'); if (f) f.focus({ preventScroll:true }); }
function ttDayEnd(){ const T = st.trvT; if (T.d >= TRVT.days - 1) return ttEnd('win'); if (!T.bn) return ttBoons(); T.bn = 0; T.d++; T.r = -1; T.col = -1; T.path = []; T.map = trvMap(T.sd, T.d, T.rk); ttHeal(T, 1); save(); ttOpen(); }
/* étape 2 : récompenses — éclats de forge par cogneur (formule de la Traversée solo, une fois par jour et par cogneur) et XP de classe (xcxTrvG) */
function ttRewards(T, why){ const days = why === 'win' ? TRVT.days : T.d, bs = T.nm.map(n => st.roster.find(b => b && b.name === n)), out = [];
  T.cs.forEach((c, i) => { const b = bs[i]; if (!b) return; const L = c.lvl || 1, farm = b.trvSd === today(), sh = farm || (why !== 'win' && days < 1) ? 0 : Math.round(((2 + L/15)*(T.won + 2*T.el) + 12*days*(1 + L/30))*(TRVT.sh || 1)); if (sh) { st.sh = (st.sh || 0) + sh; b.trvSd = today(); } let gift = null; if (why === 'win' && !farm && lootCanTake(b)) { try { const Lg = b.lvl || L, q = trvGiftQ(Lg, T.lv >= TRVT.lives, 1), it = gearMake(b, Lg, q), rs = lootStore(b, { t:'g', it }, false); gift = Object.assign({}, it, { __eq:!!(rs && rs.how === 'equip') }); } catch (e) { console.warn('trophée (équipe)', e); } } out.push({ n:b.name, sh, farm, gift }); });
  let R = []; try { const K = T.xcs.map(xcxKeyOf).filter(Boolean); if (K.length) { const G = xcxTrvG(T.won | 0, T.el | 0, days, why === 'win', 1), cnt = {}; K.forEach(k => { cnt[k] = (cnt[k] || 0) + 1; }); Object.keys(cnt).forEach(k => { R = R.concat(xcxGive([k], G*cnt[k]/K.length, true)); }); } /* 22/12 : l'XP de la Traversée est PARTAGÉE au prorata du nombre de cogneurs de chaque classe (3 classes = 1/3 chacune ; 2 tanks + 1 mage = 2/3 + 1/3) */ if (R.length) xcxShards(R, bs, T.xcs.map((x, i) => typeof xcxDom === 'function' ? xcxDom(x, T.cs[i]) : x)); } catch (e) { console.warn('XP de classe (équipe)', e); }
  return { out, R }; }
function ttEnd(why){ const T = st.trvT; if (!T) return; const RW = ttRewards(T, why); st.trvT = null; (st.trvTH ||= []).unshift({ t:Date.now(), n:T.nm, d:why === 'win' ? TRVT.days : T.d, w:T.won, ok:why === 'win' ? 1 : 0 }); st.trvTH.length = Math.min(st.trvTH.length, 20); save(); refresh();
  openOv(`<div class="trvw"><h2 id="ovt" class="res ${why === 'win' ? 'win' : 'loss'}">${why === 'win' ? '🏔️ Traversée réussie !' : why === 'dead' ? '💀 Fin de la Traversée' : '🏳️ Traversée abandonnée'}</h2><p>👥 ${T.nm.map(esc).join(', ')} : ${T.won} victoire${T.won > 1 ? 's' : ''}${T.el ? ` dont ${T.el} élite${T.el > 1 ? 's' : ''}` : ''}.</p>${RW.out.filter(o => o.sh).map(o => `<p>✨ <b>+${o.sh}</b> éclats de forge pour ${esc(o.n)}</p>`).join('')}${RW.out.filter(o => o.gift).map(o => `<p class="xgift" style="--rc:${GRAR[gQ(o.gift)].c}"><span aria-hidden="true">${GTYPES[o.gift.s][1]}</span> Trophée de ${esc(o.n)} : <b style="color:${GRAR[gQ(o.gift)].c}">${esc(gearName(o.gift))}</b> ${o.gift.__eq ? '(équipé)' : '(au coffre)'}</p>`).join('')}${RW.out.some(o => o.farm) ? '<p class="small dim">✨ Éclats : une fois par jour et par cogneur (l’XP de classe, elle, est gagnée à chaque partie).</p>' : ''}<div class="row tsticky"><button type="button" class="go" id="trvok">Continuer</button></div></div>`, { esc:ttBack }); ovc.querySelector('#trvok').addEventListener('click', ttBack); try { xcxShow(RW.R); } catch (_) {} }

/* ---------- rencontres ❓ et échoppe 🛒 (mêmes événements que la Traversée solo ; effets appliqués à TOUTE l'équipe, écus partagés) ---------- */
function ttEvRun(T, f){ /* l'événement solo est joué sur un cogneur-témoin ; ses variations (PV en %, stats en %, écus) sont reportées sur chaque cogneur */
  const S = { c:Object.assign({}, T.cs[0]), hp:T.hp[0], ec:T.ec | 0 }, m0 = Math.max(1, maxHp(S.c)), f0 = S.hp/m0, o = { hp:S.c.hp, str:S.c.str, mag:S.c.mag }; const r = f(S);
  const f1 = S.hp/Math.max(1, maxHp(S.c)), d = f1 - f0;
  T.cs.forEach((c, i) => { for (const q of ['hp', 'str', 'mag']) if (o[q] && S.c[q] !== o[q]) c[q] = Math.max(1, Math.round((c[q] || 1)*S.c[q]/o[q])); const mx = ttMax(T, i); T.hp[i] = Math.max(1, Math.min(mx, Math.round(T.hp[i] + d*mx))); });
  T.ec = Math.max(0, S.ec); return r; }
function ttEvent(){ const T = st.trvT, ev = T.ev, E = TRVE[ev.e] || TRVE[0];
  if (ev.res != null) {
    if (ev.res === 'card') { const i = Math.floor(seeded(hash(T.sd + ':ttec' + T.path.length))()*T.n); T.ev = { k:'reward', t:'e', i, lim:i + 1 }; save(); return ttResume(); }
    if (ev.res === 'rel') { const k = ttRelPick(T); if (k) ttRel(T, k); ev.res = k ? `L’autel offre ${TRVR[k].ic} ${TRVR[k].n} à toute l’équipe : ${TRVR[k].d}` : 'L’autel est vide.'; save(); }
    openOv(`<div class="trvw"><h2 id="ovt">${E.ic} ${esc(E.n)}</h2><p class="trvres">${esc(ev.res)}</p><div class="row tsticky"><button type="button" class="go" id="trvok">Continuer</button></div></div>`, { esc:() => {} });
    ovc.querySelector('#trvok').addEventListener('click', () => { T.ev = null; save(); ttOpen(); }); ovc.querySelector('#trvok').focus(); return; }
  openOv(`<div class="trvw"><h2 id="ovt">${E.ic} ${esc(E.n)}</h2>${ttHead(T)}<p class="trvevd">${esc(E.d)}</p><p class="small dim" style="margin:0 0 6px">${({ p:'🎁 Deux gains : un seul choix', n:'⚠️ Le moindre mal : tu dois choisir', g:'🎲 Pari : à toi de tenter ta chance', c:'🪙 Sortie payante : PV ou écus' })[E.t] || ''}</p><div class="trvch">${E.o.map(([l, h], j) => `<button type="button" class="trvop" data-tre="${j}"><b>${esc(l)}</b>${h ? `<small>${esc(h)}</small>` : ''}</button>`).join('')}</div></div>`, { esc:() => {} });
  ovc.querySelectorAll('[data-tre]').forEach(bt => bt.addEventListener('click', () => { ev.res = ttEvRun(T, E.o[+bt.dataset.tre][2]); save(); sfx('pick'); ttEvent(); })); ovc.querySelector('[data-tre]').focus(); }
function ttShop(){ const T = st.trvT, ev = T.ev, sup = T.xcs.length ? T.n : false;
  if (!ev.offs) { ev.offs = [0, 1, 2].map(j => { const i = j % T.n; return expSeed(T.sd, ':tts' + T.path.length + ':' + j, () => { let L = []; try { L = expOffs(T.cs[i], sup) || []; } catch (e) { console.warn('échoppe d’équipe', e); } return L.length ? { i, o:L[0] } : null; }); }).filter(Boolean); ev.rel = ttRelPick(T); ev.sold = []; ev.healed = 0; save(); }
  const price = o => trvPrice(T.rk, TRVP.card[Math.max(0, Math.min(4, cardInfo(o).r | 0))]), can = p => (T.ec | 0) >= p, pRel = trvPrice(T.rk, TRVP.rel*1.5), pHeal = trvPrice(T.rk, TRVP.heal*1.5);
  openOv(`<div class="trvw"><h2 id="ovt">🛒 Échoppe</h2>${ttHead(T)}<div class="lvx">${ev.offs.map((x, j) => ev.sold.includes(j) ? `<p class="trvsold">✔ ${esc(cardInfo(x.o).n)} : acheté</p>` : `<div class="trvbuy"><b class="ttwho">👤 Pour ${esc(T.cs[x.i].name)}</b>${cardHtml(T.cs[x.i], x.o, j).replace('data-o="', 'data-trb="')}<button type="button" class="trvbb${can(price(x.o)) ? '' : ' no'}" data-trb="${j}">${can(price(x.o)) ? 'Acheter' : 'Trop cher'} · 🪙 ${price(x.o)}</button></div>`).join('')}</div>
    <div class="trvch">${ev.rel && !ev.sold.includes('r') ? `<button type="button" class="trvop" id="trvbr"${can(pRel) ? '' : ' disabled'}><span aria-hidden="true">${TRVR[ev.rel].ic}</span><b>${esc(TRVR[ev.rel].n)}</b><small>${esc(TRVR[ev.rel].d)}</small><em>🪙 ${pRel}</em></button>` : ''}${ev.healed ? '' : `<button type="button" class="trvop" id="trvbh"${can(pHeal) ? '' : ' disabled'}><span aria-hidden="true">🧪</span><b>Potion d’équipe</b><small>❤️ +30 % PV à chacun</small><em>🪙 ${pHeal}</em></button>`}</div>
    <div class="ttgap" aria-hidden="true"></div><div class="row tsticky"><button type="button" class="go" id="trvok">Partir</button></div></div>`, { esc:() => {} });
  const y = () => ovEl.scrollTop, again = () => { const s0 = y(); ttShop(); ovEl.scrollTop = s0; };
  ovc.querySelectorAll('[data-trb]').forEach(bt => bt.addEventListener('click', async () => { const j = +bt.dataset.trb, x = ev.offs[j], p = price(x.o), c = T.cs[x.i]; if (!can(p)) { toast(`Il manque ${p - (T.ec | 0)} écus.`); return; } let rp = null; if (typeof xPetFull === 'function' && xPetFull(c, x.o)) { rp = await xPetAsk(c, x.o); if (!rp) return; } T.ec -= p; ev.sold.push(j); expSeed(T.sd, ':ttsb' + T.path.length + ':' + j, () => expAp(c, x.o, rp)); T.hp[x.i] = Math.min(T.hp[x.i], ttMax(T, x.i)); sfx('pick'); save(); again(); }));
  { const b = ovc.querySelector('#trvbr'); if (b) b.addEventListener('click', () => { if (!can(pRel)) return; T.ec -= pRel; ev.sold.push('r'); ttRel(T, ev.rel); sfx('rare'); save(); again(); }); }
  { const b = ovc.querySelector('#trvbh'); if (b) b.addEventListener('click', () => { if (!can(pHeal)) return; T.ec -= pHeal; ev.healed = 1; ttHeal(T, 0.3); sfx('pick'); save(); again(); }); }
  ovc.querySelector('#trvok').addEventListener('click', () => { T.ev = null; save(); ttOpen(); }); }
bootGame();
