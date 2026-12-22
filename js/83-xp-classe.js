/* ---- 17/12 : XP DE CLASSE (maîtrise de classe, par COMPTE et par classe) ----
   st.xcx = { tank: xp, heal: xp, ... } : clés lues dans XCLS (toute nouvelle classe est prise en compte) ; le 🎲 Libre n'en gagne pas.
   Gains : Expédition (par vague gagnée + bonus si les 10 vagues tombent, palier en plus) et Traversée (par victoire, élite, jour franchi, réussite, rang en plus) ;
   mêmes gains en équipe, en duo et à deux avec un compagnon : chaque joueur compte chez lui (aucun réseau).
   Niveaux 1 à 10. Récompenses SANS puissance : titre (Tank apprenti → Maître tank), cadre de rang coloré, succès aux niv. 5 et 10. Tous les styles restent ouverts.
   Branché par enrobage des fonctions globales (trvEnd, twEnd, expSoloHtml, repair) et un observateur de la fenêtre (écran de classe, salon) : aucune modification de js/80-82. */
const XCX = { ew:10, eb:30, e0:5, xp:0.04, tv:8, te:8, td:25, tw:40, tr:0.05, n0:150, nk:30, max:10, cap:99999 };
/* courbe : passer du niv. n au niv. n+1 coûte n0 + nk·(n−1) XP → niv. 10 à 2 430 XP ≈ 30 expéditions (≈ 6,5 vagues, palier moyen) ou ≈ 10 Traversées réussies */
/* 17/12 : récompenses de maîtrise. (1) éclats ✨ à chaque niveau de classe gagné : XCX.sh × niveau atteint × (1 + niv. du cogneur/60), versés au(x) cogneur(s) qui jouent la classe ; (2) niveau 10 (Maître) : petit bonus de départ XCX.mb (+3 % PV, Force, Magie du double), seulement hors ligne (Traversée solo, expédition d'équipe 3v3/5v5) : en duo/en direct les deux jeux doivent rester identiques (twHash), aucun bonus n'y est appliqué */
XCX.sh = 10; XCX.mb = 1.03;
/* 21/12 : MAÎTRISE DE STYLE PAR COGNEUR (trajectoire C) — b.xsx = { 'classe:style': xp } ; niveaux 1 à XSX.max ; même XP que la classe gagnée avec ce style ; +XSX.b % PV/Force/Magie par niveau au-dessus du 1er, hors ligne seulement (comme la maîtrise de classe) */
const XSX = { max:5, n0:100, nk:50, b:0.01 };
const xsxKey = x => { const a = String(x || '').split(':'); return a[0] && a[1] && XCLS[a[0]] ? a[0] + ':' + a[1] : null; };
function xsxLv(xp){ xp = Math.max(0, +xp || 0); let n = 1, base = 0; while (n < XSX.max && xp >= base + XSX.n0 + XSX.nk*(n - 1)) { base += XSX.n0 + XSX.nk*(n - 1); n++; } const need = n < XSX.max ? XSX.n0 + XSX.nk*(n - 1) : 0; return { n, in:xp - base, need, p:need ? Math.min(1, (xp - base)/need) : 1 }; }
const xsxOf = (b, x) => { const k = xsxKey(x); return xsxLv(k && b && b.xsx ? b.xsx[k] : 0); };
const xcxMasterB = (c, x, b) => { try { const k = xcxKeyOf(x); if (k && c && xcxOf(k).n >= XCX.max) { for (const q of ['hp', 'str', 'mag']) if ((c[q] || 0) > 0) c[q] = Math.max(1, Math.round(c[q]*XCX.mb)); c.__xm = 1; }
  const sl = b && !(c && c.__xf) ? xsxOf(b, x).n - 1 : 0; /* 22/12 : sans style, seul le niveau de CLASSE compte */ if (c && sl > 0) { for (const q of ['hp', 'str', 'mag']) if ((c[q] || 0) > 0) c[q] = Math.max(1, Math.round(c[q]*(1 + XSX.b*sl))); c.__xsl = sl; } if (c && b && !c.__xf) c.__xsn = sl + 1; } catch (_) {} return c; };
/* 22/12 : traversée sans style (c.__xf) : la maîtrise de style est créditée au style DOMINANT du double (le plus de cartes possédées, égalité = ordre des styles, repli = style du kit de départ) */
const xcxDom = (x, c) => { try { return x; if (!c || !c.__xf || typeof xcStyles !== 'function') return x; const k = xcK(x), own = new Set([...(c.sk || []), ...(Array.isArray(c.xs) ? c.xs : [])]); let best = null, bn = 0; for (const S of xcStyles(k, raceOf(c))) { const pool = new Set([...(S.pf || []), ...(S.key ? [S.key] : []), ...(S.xs || XCSW[k] || [])]); let n = 0; for (const id of pool) if (own.has(id)) n++; if (n > bn) { bn = n; best = S; } } return best ? k + ':' + best.id : x; } catch (_) { return x; } };
const xcxShards = (R, bs, keys) => { const out = []; if (!R.length || !bs) return out; try { bs.forEach((b, i) => { const r = b && R.find(q => q.k === xcxKeyOf(keys[i])), sk = xsxKey(keys[i]); if (r && sk) { b.xsx = b.xsx && typeof b.xsx === 'object' ? b.xsx : {}; const a = xsxLv(b.xsx[sk]).n; b.xsx[sk] = Math.min(99999, (b.xsx[sk] || 0) + r.g); const z = xsxLv(b.xsx[sk]).n; if (z > a) r.xs = (r.xs || []).concat([{ b:b.name, k:sk, n:z, a }]); } }); save(); } catch (_) {} for (const r of R) { if (r.b.n <= r.a.n) continue; let t = 0; bs.forEach((b, i) => { if (!b || xcxKeyOf(keys[i]) !== r.k) return; let s = 0; for (let n = r.a.n + 1; n <= r.b.n; n++) s += Math.ceil(XCX.sh*n*(1 + (b.lvl || 1)/60)); if (s) { b.sh = (b.sh || 0) + s; t += s; } }); if (t) r.sh = t; } if (R.some(r => r.sh)) save(); return R; };
const xcxNeed = n => XCX.n0 + XCX.nk*(n - 1);
const xcxKeys = () => (typeof XCLS !== 'undefined' ? Object.keys(XCLS) : []);
function xcxLv(xp){ xp = Math.max(0, +xp || 0); let n = 1, base = 0; while (n < XCX.max && xp >= base + xcxNeed(n)) { base += xcxNeed(n); n++; }
  const need = n < XCX.max ? xcxNeed(n) : 0; return { n, in:xp - base, need, p:need ? Math.min(1, (xp - base)/need) : 1, xp }; }
const xcxOf = k => xcxLv(((st && st.xcx) || {})[k] || 0);
/* rangs (cosmétiques) : couleur du cadre et adjectif du titre */
const XCXT = [{ lv:1, a:'apprenti', c:'#8a6f55', n:'Apprenti' }, { lv:3, a:'confirmé', c:'#d08a4e', n:'Bronze' }, { lv:5, a:'vétéran', c:'#cfd8e3', n:'Argent' }, { lv:7, a:'expert', c:'#f2c14e', n:'Or' }, { lv:10, a:'', c:'#e8a6ff', n:'Maître' }];
const xcxTier = n => { let t = 0; XCXT.forEach((x, i) => { if (n >= x.lv) t = i; }); return t; };
/* nom porté dans le titre (singulier, sans « DPS ») ; repli : nom court de la classe */
const XCXN = { tank:'Tank', heal:'Soigneur', melee:'Guerrier', dist:'Tireur', mage:'Mage', pois:'Empoisonneur' };
const xcxNoun = k => XCXN[k] || (XCLS[k] && XCLS[k].s) || k;
const xcxTitle = (k, n) => { const t = XCXT[xcxTier(n)], s = xcxNoun(k); return t.a ? `${s} ${t.a}` : `Maître ${s.charAt(0).toLowerCase() + s.slice(1)}`; };
const xcxCol = k => { const C = XCLS[k]; return C && XROLE[C.r] ? XROLE[C.r][2] : '#f2b33d'; };
/* sauvegarde : seulement des classes connues, des nombres entiers bornés */
function xcxClean(x){ if (!x) return x; const v = x.xcx, o = {}; if (v && typeof v === 'object' && !Array.isArray(v)) for (const k of xcxKeys()) { const n = Math.round(+v[k]); if (Number.isFinite(n) && n > 0) o[k] = Math.min(XCX.cap, n); }
  if (Object.keys(o).length) x.xcx = o; else delete x.xcx; try { for (const b of (x.roster || [])) if (b && b.xsx !== undefined) { const v = b.xsx, w = {}; if (v && typeof v === 'object' && !Array.isArray(v)) for (const k of Object.keys(v)) if (xsxKey(k) && Number.isFinite(+v[k]) && +v[k] > 0) w[k] = Math.min(99999, Math.round(+v[k])); if (Object.keys(w).length) b.xsx = w; else delete b.xsx; } } catch (_) {} return x; }
try { xcxClean(st); } catch (e) { console.warn('XP de classe : nettoyage', e); }
{ const _rep = repair; repair = function(x){ return xcxClean(_rep(x)); }; }
/* gains : renvoie [{ k, g, a:avant, b:après }] (déjà ajoutés à st.xcx) */
function xcxGive(keys, g, keep){ g = Math.max(0, Math.round(g)); const out = []; if (!g && !keep) return out; st.xcx = st.xcx && typeof st.xcx === 'object' ? st.xcx : {};
  for (const k of [...new Set(keys)]) { if (!XCLS[k]) continue; const a = xcxLv(st.xcx[k] || 0); st.xcx[k] = Math.min(XCX.cap, (st.xcx[k] || 0) + g); out.push({ k, g, a, b:xcxLv(st.xcx[k]) }); }
  if (out.length && g) { try { checkAchX(); } catch (_) {} save(); } return out; }
const xcxKeyOf = x => typeof x === 'string' && x !== '-' && XCLS[xcK(x)] ? xcK(x) : null;
const xcxExpG = (won, xt) => Math.round((won > 0 ? won*XCX.ew : XCX.e0) + (won >= EXPN ? XCX.eb : 0))*(1 + XCX.xp*(xt || 0));
const XCXDAY = 500; /* plafond d'XP de classe par jour et par classe via les Traversées */
const xcxDayCap = (k, g) => { const t = today(); if (!st.xcxd || st.xcxd.d !== t) st.xcxd = { d:t }; const used = Math.max(0, st.xcxd[k] | 0), r = Math.max(0, Math.min(g, XCXDAY - used)); st.xcxd[k] = used + r; return r; };
const xcxTrvG = (won, el, days, win, rk) => (win || days >= 1 ? 1 : 0)*Math.round((won*XCX.tv + el*XCX.te + days*XCX.td + (win ? XCX.tw : 0))*(1 + XCX.tr*Math.max(0, (rk || 1) - 1)));
/* succès : niv. 5 et niv. 10 de chaque classe (ajoutés à la liste du jeu, comme les succès de la Traversée) */
for (const k of xcxKeys()) for (const [n, t] of [[5, 1], [10, 2]]) { const a = ['xc' + n + k, xcxTitle(k, n), `Atteindre la maîtrise ${n} en ${XCLS[k].s} (Expédition, Traversée)`, t, () => xcxOf(k).n >= n];
  if (typeof ACHX !== 'undefined' && !ACHX.some(x => x[0] === a[0])) ACHX.push(a); if (typeof ACH !== 'undefined' && !ACH.some(x => x[0] === a[0])) ACH.push(a.slice(0, 4)); }
/* ---------- affichage ---------- */
const xcxPip = (k, L) => `<span class="xcxpip t${xcxTier(L.n)}" aria-hidden="true">${L.n}</span><span class="xcxbar" aria-hidden="true"><i style="width:${Math.round(L.p*100)}%"></i></span>`;
const xcxSr = (k, L) => ` · maîtrise ${L.n}${L.need ? `, ${L.in} sur ${L.need} XP` : ' (maximum)'}`;
function xcxCard(k){ const C = XCLS[k], L = xcxOf(k), T = XCXT[xcxTier(L.n)], nx = XCXT.find(x => x.lv > L.n);
  return `<div class="xcxc t${xcxTier(L.n)}" style="--xr:${xcxCol(k)};--tc:${T.c}"><span class="xcxi" aria-hidden="true">${C.ic}</span><span class="xcxm"><b>${esc(xcxTitle(k, L.n))}</b><small>${esc(C.s)} · niv. <b>${L.n}</b>${L.n >= XCX.max ? ' · max' : ''}</small><span class="xcxg" role="img" aria-label="${L.need ? `${L.in} sur ${L.need} XP` : 'Maîtrise maximale'}"><i style="width:${Math.round(L.p*100)}%"></i></span><small class="xcxnx">${L.need ? `${L.in}/${L.need} XP${nx ? ` · niv. ${nx.lv} : ${nx.lv === 10 ? 'Maître' : 'rang ' + nx.n.toLowerCase()}` : ''}` : '🏅 Maîtrise complète'}</small></span></div>`; }
function xcxRecap(){ const K = xcxKeys(); if (!K.length) return ''; const tot = K.reduce((a, k) => a + xcxOf(k).n, 0);
  return `<details class="xcxbox"${XCXO.open ? ' open' : ''}><summary><span aria-hidden="true">🎖️</span><b>Maîtrises de classe</b><small>${tot}/${K.length*XCX.max}</small><span class="chev" aria-hidden="true">›</span></summary><p class="small dim">Joue une classe en Expédition ou en Traversée : titre, cadre de rang, succès aux niv. 5 et 10. Aucun bonus de puissance.</p><div class="xcxl">${K.map(xcxCard).join('')}</div></details>`; }
const XCXO = { open:false };
{ const _h = expSoloHtml; expSoloHtml = function(){ const h = _h.apply(this, arguments); try { return h.replace(/<\/details>\s*$/, xcxRecap() + '</details>'); } catch (e) { return h; } }; }
document.addEventListener('toggle', e => { const d = e.target; if (d && d.classList && d.classList.contains('xcxbox')) XCXO.open = d.open; }, true);
/* bloc de fin (Expédition, Traversée) : une ligne par classe jouée, barre qui se remplit */
function xcxEndHtml(R){ if (!R.length) return '';
  return `<div class="xcxend"><p class="xcxh small">🎖️ Maîtrise de classe</p>${R.map((r, i) => { const C = XCLS[r.k], up = r.b.n > r.a.n, T = XCXT[xcxTier(r.b.n)], nt = xcxTier(r.b.n) > xcxTier(r.a.n);
    return `<div class="xcxe${up ? ' up' : ''}" data-xcxe="${i}" style="--xr:${xcxCol(r.k)};--tc:${T.c}"><span class="xcxi" aria-hidden="true">${C.ic}</span><span class="xcxm"><span class="xcxl1"><b>${esc(C.s)}</b><span class="xcxgn${r.g ? '' : ' zero'}">+${r.g} XP</span><span class="xcxlv">niv. ${r.a.n}${up ? ` <i aria-hidden="true">→</i> <b>${r.b.n}</b>` : ''}</span></span><span class="xcxg" role="img" aria-label="${r.b.need ? `${r.b.in} sur ${r.b.need} XP` : 'Maîtrise maximale'}"><i style="width:${Math.round(r.a.p*100)}%"></i></span>${r.sh ? `<small class="xcxnt">✨ +${r.sh} éclats de forge (maîtrise)</small>` : ''}${(() => { const U = (typeof XCU !== 'undefined' && XCU[r.k]) || {}, N = Object.keys(U).filter(c => U[c] > r.a.n && U[c] <= r.b.n && XSUP[c]); return N.length ? `<small class="xcxnt">🔓 Nouvelles cartes de classe</small><span class="xcxun">${N.map((c, j) => `<span class="xcxuc" style="--j:${j}"><b aria-hidden="true">${XSUP[c].ic}</b><span><i>${esc(XSUP[c].n)}</i><small>${esc(typeof xsDesc === 'function' ? xsDesc(c, 2) : (XSUP[c].d || ''))}</small></span><em>NOUVEAU</em></span>`).join('')}</span>` : ''; })()}${(r.xs || []).map(q => { const U = (typeof XSU !== 'undefined' && XSU[q.k]) || {}, N = Object.keys(U).filter(c => U[c] > (q.a || 0) && U[c] <= q.n && XSUP[c]); return `<small class="xcxnt">🏅 ${esc(q.b)} · style niv. ${q.n}${N.length ? ' · 🔓 ' + N.map(c => esc(XSUP[c].n)).join(', ') : ''}</small>`; }).join('')}${nt ? `<small class="xcxnt">✨ Nouveau titre : <b>${esc(xcxTitle(r.k, r.b.n))}</b></small>` : up ? `<small class="xcxnt">⬆️ Maîtrise ${r.b.n}</small>` : ''}</span></div>`; }).join('')}</div>`; }
/* animation : la barre part de l'ancien niveau, se remplit (et repart de zéro à chaque niveau gagné) */
function xcxAnim(root, R){ R.forEach((r, i) => { const row = root.querySelector(`[data-xcxe="${i}"]`), bar = row && row.querySelector('.xcxg i'); if (!bar) return; const steps = [];
  for (let n = r.a.n; n < r.b.n; n++) steps.push(100, 0); steps.push(Math.round(r.b.p*100)); let j = 0;
  const go = () => { if (!bar.isConnected || j >= steps.length) { if (r.b.n > r.a.n && row.isConnected) row.classList.add('lit'); return; } const w = steps[j++]; if (w === 0) { bar.style.transition = 'none'; bar.style.width = '0%'; void bar.offsetWidth; bar.style.transition = ''; go(); return; } bar.style.width = w + '%'; setTimeout(go, 700); };
  setTimeout(go, 350 + i*200); }); }
function xcxShow(R){ if (!R.length || typeof ovc === 'undefined') return; const ok = ovc.querySelector('#xpok, #trvok'), row = ok && ok.closest('.row'); if (!row) return;
  const box = document.createElement('div'); let ach = ''; try { if (achNew.length) ach = achHtml(); } catch (_) {} box.innerHTML = xcxEndHtml(R) + (R.every(r => !r.g) ? '<p class="small dim xcxz">0 XP : finis le jour 1 (ou plafond du jour atteint).</p>' : '') + ach; while (box.firstChild) row.parentNode.insertBefore(box.firstChild, row); xcxAnim(ovc, R); }
/* Traversée seule : T.xc ; à deux : W.cls[R.me] */
{ const _end = trvEnd; trvEnd = function(why){ const T = st.trv, b0 = T && trvRoster(T); const r = _end.apply(this, arguments);
  try { const k = T && why !== 'gone' && xcxKeyOf(T.xc); if (k) xcxShow(xcxShards(xcxGive([k], xcxDayCap(k, xcxTrvG(T.won | 0, T.el | 0, why === 'win' ? TRV.days : T.d | 0, why === 'win', T.rk)), true), [b0], [xcxDom(T.xc, T.c)])); } catch (e) { console.warn('XP de classe (Traversée)', e); } return r; }; }
{ const _end = twEnd; twEnd = function(R, why){ const W = st.tw, bd = W && st.roster.find(x => x && x.name === W.nm); const r = _end.apply(this, arguments);
  try { const k = W && R && W === R.W && why !== 'desync' && why !== 'err' && Array.isArray(W.cls) && xcxKeyOf(W.cls[R.me | 0]); if (k) xcxShow(xcxShards(xcxGive([k], xcxDayCap(k, xcxTrvG(R.won | 0, R.el | 0, why === 'win' ? TRV.days : R.d | 0, why === 'win', R.rk)), true), [bd], [xcxDom(W.cls[R.me | 0], R.P[R.me | 0] && R.P[R.me | 0].c)])); } catch (e) { console.warn('XP de classe (Traversée à deux)', e); } return r; }; }
/* écran de classe (expClsPick) et salon (duoSalon) : décorés après coup — pastille de niveau + barre sur chaque classe, titre et cadre de rang du cogneur */
function xcxDeco(){ if (typeof ovc === 'undefined' || !ovc) return;
  ovc.querySelectorAll('.xcrow:not([data-xcx])').forEach(row => { row.dataset.xcx = 1;
    row.querySelectorAll('.xcb[data-xk]').forEach(bt => { const k = bt.dataset.xk; if (!XCLS[k]) return; const L = xcxOf(k); bt.classList.add('xcxd'); bt.insertAdjacentHTML('beforeend', xcxPip(k, L)); bt.setAttribute('aria-label', `${XCLS[k].s}${xcxSr(k, L)}`); });
    const on = row.querySelector('.xcb.on[data-xk]'), k = on && on.dataset.xk, who = row.querySelector('.xcwho');
    if (k && XCLS[k] && who) { const L = xcxOf(k), t = xcxTier(L.n); row.classList.add('xcxr'); row.style.setProperty('--tc', XCXT[t].c); row.dataset.xct = t; who.insertAdjacentHTML('beforeend', `<span class="xcxt t${t}" style="--tc:${XCXT[t].c}">${XCLS[k].ic} ${esc(xcxTitle(k, L.n))}</span>`); } });
  ovc.querySelectorAll('.dsal .lbc.me:not([data-xcx])').forEach(c => { c.dataset.xcx = 1; const K = xcxKeys().filter(k => xcxOf(k).n > 1 || (st.xcx || {})[k]); const row = c.closest('.lbrow'); if (!row) return;
    const best = K.slice().sort((a, b) => ((st.xcx || {})[b] || 0) - ((st.xcx || {})[a] || 0))[0];
    if (best) { const t = xcxTier(xcxOf(best).n); c.classList.add('xcxr'); c.style.setProperty('--tc', XCXT[t].c); c.dataset.xct = t; }
    row.insertAdjacentHTML('afterend', `<div class="xcxs" role="list" aria-label="Maîtrises de classe">${xcxKeys().map(k => { const L = xcxOf(k); return `<span class="xcxsb t${xcxTier(L.n)}" role="listitem" style="--xr:${xcxCol(k)};--tc:${XCXT[xcxTier(L.n)].c}" title="${esc(xcxTitle(k, L.n))}" aria-label="${esc(XCLS[k].s)}${xcxSr(k, L)}"><i aria-hidden="true">${XCLS[k].ic}</i><b>${L.n}</b></span>`; }).join('')}</div>`); }); }
try { const el = document.getElementById('ovc'); if (el && typeof MutationObserver !== 'undefined') { let q = 0; new MutationObserver(() => { if (q) return; q = 1; Promise.resolve().then(() => { q = 0; try { xcxDeco(); } catch (e) { console.warn('XP de classe : affichage', e); } }); }).observe(el, { childList:true, subtree:true }); } } catch (_) {}
