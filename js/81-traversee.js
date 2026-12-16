// ==== 16/12 : LA TRAVERSÉE (solo, 3 jours) — une carte à chemins qui se croisent, de zéro, avec reliques ====
// Un double de ton cogneur repart de zéro (stats de son niveau, aucune carte) et traverse 3 cartes, une par jour réel.
// Chaque carte : 7 étages, 4 chemins de départ qui se croisent, puis un gardien. Les PV ne remontent pas d'un combat à l'autre :
// il faut choisir sa route (combats, élites, coffres, rencontres, échoppe, bivouacs). Rien n'est perdu pour le vrai cogneur ;
// il gagne des éclats ✨ et, s'il arrive au bout, une pièce d'équipement épique (légendaire sans perdre de vie).
const TRV = { days:3, rows:7, cols:5, paths:4, cost:3, lives:3, gate:true, st0:3, // st0 : cartes au départ ; gate : un jour réel entre deux cartes
  w:{ f:46, e:22, x:14, c:10, s:8 }, // poids des cases (hors étages fixes : 1er = combat, 4e = coffre, 7e = bivouac)
  lv:[0.9, 0.95, 1], nc0:-1, ncr:0.3, ncd:2.8, ncx:2, ncb:3, lx:1.06, lb:1.1, // réglé au banc (16 courses par niveau, cartes au hasard, route simple) : 44/56/50/38 % de courses finies aux niv. 5/15/30/60 ; adversaires : niveau = niveau × lv[jour] (élite ×lx, gardien ×lb) ; cartes = nc0 + ncr·étage + ncd·jour (+ncx élite, +ncb gardien)
  ec:[13, 19], ecx:[30, 38], ecb:60, rest:0.35, boss:0.5, lose:0.4 }; // écus ; bivouac : +35 % PV ; après un gardien : +50 % des PV manquants ; défaite : on repart à 40 % PV
const TRVN = { f:['⚔️', 'Combat', '#d9a066'], x:['💀', 'Élite', '#ff6b5c'], t:['🎁', 'Coffre', '#f2b33d'], e:['❓', 'Rencontre', '#7fd3ff'], s:['🛒', 'Échoppe', '#5fd068'], c:['🔥', 'Bivouac', '#ff9a3c'], b:['👑', 'Gardien', '#c58bff'] };
const TRVD = [{ n:'La Lande', ic:'🌾', g:'Gardien de la Lande', bg:'#3a2c17' }, { n:'Les Gorges', ic:'⛰️', g:'Seigneur des Gorges', bg:'#2a2620' }, { n:'Le Pic', ic:'🏔️', g:'Maître du Pic', bg:'#1f2430' }];
/* RELIQUES : effets simples et lisibles ; les stats changent le double de la Traversée pour toute la course */
const TRVR = {
  coeur:{ ic:'🫀', n:'Cœur de chêne', d:'PV max +15 %.', st:{ hp:1.15 } },
  lame:{ ic:'🗡️', n:'Pierre à aiguiser', d:'Force +20 %.', st:{ str:1.2 } },
  grim:{ ic:'📘', n:'Grimoire usé', d:'Magie +20 %.', st:{ mag:1.2 } },
  plume:{ ic:'🪶', n:'Plume de vent', d:'Vitesse +20 %.', st:{ spd:1.2 } },
  trefle:{ ic:'🍀', n:'Trèfle du chemin', d:'Agilité +20 %.', st:{ agi:1.2 } },
  gourde:{ ic:'🍶', n:'Gourde du voyageur', d:'+8 % de PV après chaque victoire.' },
  bourse:{ ic:'👛', n:'Bourse brodée', d:'+40 % d’écus en combat.' },
  braise:{ ic:'🪵', n:'Braise éternelle', d:'Les bivouacs soignent 55 % au lieu de 35 %.' },
  orage:{ ic:'🌩️', n:'Pierre d’orage', d:'Chaque combat commence avec l’ultime chargé à moitié.' },
  tambour:{ ic:'🥁', n:'Tambour de guerre', d:'Une attaque d’arme sur 4 fait double dégâts.' },
  carte:{ ic:'🗺️', n:'Carte du cartographe', d:'4 cartes proposées au lieu de 3.' },
  masque:{ ic:'🎭', n:'Masque du revenant', d:'Ta prochaine défaite ne coûte pas de vie (une fois).' },
  phenix:{ ic:'🔆', n:'Plume de phénix', d:'Te donne le passif Phénix (sinon PV max +15 %).' },
};
const trvHas = k => !!(st.trv && st.trv.rel.includes(k));
/* ---------- carte d'un jour : chemins qui se croisent sans que deux liens se coupent ---------- */
function trvMap(sd, d){
  const R = seeded(hash(sd + ':tm' + d)), { rows:H, cols:W } = TRV, N = Array.from({ length:H }, () => Array(W).fill(null)), mk = (r, c) => N[r][c] ||= { t:'', nx:[], j:Math.round((R() - 0.5)*30)/100 };
  const st0 = [...Array(W).keys()]; for (let i = W - 1; i > 0; i--) { const k = Math.floor(R()*(i + 1)); [st0[i], st0[k]] = [st0[k], st0[i]]; }
  for (let p = 0; p < TRV.paths; p++) { let c = st0[p];
    for (let r = 0; r < H; r++) { const n = mk(r, c); if (r === H - 1) break;
      const ok = [c - 1, c, c + 1].filter(x => x >= 0 && x < W && !(x === c + 1 && N[r][c + 1] && N[r][c + 1].nx.includes(c)) && !(x === c - 1 && N[r][c - 1] && N[r][c - 1].nx.includes(c)));
      const x = ok[Math.floor(R()*ok.length)]; if (!n.nx.includes(x)) n.nx.push(x); c = x; } }
  const par = (r, c) => r ? N[r - 1].map((n, k) => n && n.nx.includes(c) ? k : -1).filter(k => k >= 0) : [];
  const wp = (ex) => { const ks = Object.keys(TRV.w).filter(k => !ex.has(k)); let s = ks.reduce((a, k) => a + TRV.w[k], 0)*R(); for (const k of ks) { s -= TRV.w[k]; if (s <= 0) return k; } return ks[0] || 'f'; };
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const n = N[r][c]; if (!n) continue;
    if (r === 0) { n.t = 'f'; continue; } if (r === 3) { n.t = 't'; continue; } if (r === H - 1) { n.t = 'c'; continue; }
    const ex = new Set(); if (r < 2) { ex.add('x'); ex.add('c'); } if (r === H - 2) ex.add('c'); if (r === 1) ex.add('s');
    for (const p of par(r, c)) { const pt = N[r - 1][p].t; if ('xcs'.includes(pt)) ex.add(pt); for (const sb of N[r - 1][p].nx) if (sb !== c && N[r][sb] && N[r][sb].t && 'xcse'.includes(N[r][sb].t)) ex.add(N[r][sb].t); } // pas deux élites / bivouacs / échoppes à la suite, frères de types différents
    n.t = wp(ex); }
  const all = []; for (let r = 1; r < H - 1; r++) for (let c = 0; c < W; c++) if (N[r][c] && r !== 3) all.push([r, c]);
  for (const t of ['s', 'x']) if (!all.some(([r, c]) => N[r][c].t === t)) { const cand = all.filter(([r, c]) => r >= 2 && 'fe'.includes(N[r][c].t)); if (cand.length) { const [r, c] = cand[Math.floor(R()*cand.length)]; N[r][c].t = t; } } // au moins une échoppe et une élite par jour
  return N;
}
/* ---------- adversaires ---------- */
const trvNc = (d, r, t) => Math.max(0, Math.round(TRV.nc0 + TRV.ncr*r + TRV.ncd*d + (t === 'x' ? TRV.ncx : t === 'b' ? TRV.ncb : 0)));
function trvFoe(T, d, r, c, t){ const L = Math.max(1, Math.round(T.c.lvl*TRV.lv[d]*(t === 'x' ? TRV.lx : t === 'b' ? TRV.lb : 1))), f = expFoe0(T.sd + ':t' + d + ':' + r + ':' + c, 1, 0, L, trvNc(d, r, t));
  if (t === 'b') f.name = TRVD[d].g; else if (t === 'x') f.name = 'Élite · ' + f.name; return f; }
/* ---------- état de la course (st.trv) ---------- */
const trvMax = T => Math.max(1, maxHp(T.c));
const trvRoster = T => st.roster.find(b => b && b.name === T.nm) || null;
const trvDayOpen = T => !TRV.gate || !T.dd || today() > T.dd;
function trvApplyRel(T, k){ const R = TRVR[k]; if (!R || T.rel.includes(k)) return; const m0 = trvMax(T); T.rel.push(k);
  if (k === 'phenix') { if (!T.c.sk.includes('phenix') && SK.phenix) { T.c.sk.push('phenix'); T.c.wp = {}; } else T.c.hp = Math.round(T.c.hp*1.15); }
  if (R.st) for (const q in R.st) if ((T.c[q] || 0) > 0) T.c[q] = Math.max(1, Math.round(T.c[q]*R.st[q]));
  if (k === 'tambour') T.c.trvT = 4; const m1 = trvMax(T); if (m1 > m0) T.hp += m1 - m0; T.hp = Math.min(T.hp, m1); }
const trvRelPick = (T, n = 1) => { const P = Object.keys(TRVR).filter(k => !T.rel.includes(k)); for (let i = P.length - 1; i > 0; i--) { const j = Math.floor(Math.random()*(i + 1)); [P[i], P[j]] = [P[j], P[i]]; } return P.slice(0, n); };
const trvOffs = T => { try { return (levelChoices(T.c, trvHas('carte') ? 4 : 3) || []).filter(x => x && !(typeof petFullFor === 'function' && petFullFor(T.c, x))); } catch (e) { console.warn('offres de Traversée', e); return []; } };
const trvCards = T => T.c.sk.filter(id => SK[id] && !SK[id].inn).length;
function trvStart(b){
  if (!b || busy) return; if ((b.fights || 0) < TRV.cost) { toast(`Il faut ${TRV.cost} jetons à ${b.name} pour partir.`); return; }
  b.fights -= TRV.cost; if (!b.ft) b.ft = Date.now(); const sd = fSeed(), c = expSeed(sd, ':tc', () => expBlank(b.name, b.look, b.lvl));
  st.trv = { v:1, sd, nm:b.name, c, hp:0, ec:0, rel:[], lv:TRV.lives, d:0, r:-1, col:-1, path:[], map:trvMap(sd, 0), ev:{ k:'start', n:TRV.st0 }, won:0, el:0, t0:Date.now(), dd:null, mx:0 };
  st.trv.hp = trvMax(st.trv); save(); trvResume();
}
function trvResume(){ const T = st.trv; if (!T) return; if (!trvRoster(T)) { trvEnd('gone'); return; } const ev = T.ev;
  if (ev && ev.k === 'start') return trvPickCard('🧭 Départ', `<b>${esc(T.c.name)}</b> repart de zéro : les stats de son niveau, sans carte ni équipement. Carte ${TRV.st0 - ev.n + 1}/${TRV.st0}.`, () => { ev.n--; if (ev.n <= 0) T.ev = null; save(); trvResume(); }, false);
  if (ev && ev.k === 'reward') return trvReward();
  if (ev && ev.k === 'event') return trvEvent();
  if (ev && ev.k === 'shop') return trvShop();
  if (ev && ev.k === 'camp') return trvCamp();
  if (ev && ev.k === 'chest') return trvChest();
  trvOpen();
}
/* ---------- écran de la carte ---------- */
function trvHead(T){ const mx = trvMax(T), p = Math.max(0, Math.min(1, T.hp/mx)), D = TRVD[T.d];
  return `<div class="trvh"><div class="trvt"><span class="trvd" aria-hidden="true">${D.ic}</span><span><b>Jour ${T.d + 1}/${TRV.days} · ${D.n}</b><small>${esc(T.c.name)} · niv. ${T.c.lvl} · ${trvCards(T)} cartes</small></span></div>
    <div class="trvst"><span class="trvhp" title="Points de vie"><i style="width:${Math.round(p*100)}%;background:${p > 0.5 ? 'var(--ok)' : p > 0.25 ? 'var(--gold)' : 'var(--hit)'}"></i><b>❤️ ${Math.round(T.hp)}/${mx}</b></span><span class="trvpl" title="Écus">🪙 ${T.ec}</span><span class="trvpl" title="Vies de Traversée">${'💗'.repeat(T.lv)}<span class="dim">${'·'.repeat(Math.max(0, TRV.lives - T.lv))}</span></span></div>
    ${T.rel.length ? `<div class="trvrel">${T.rel.map(k => `<button type="button" class="trvri" data-trr="${k}" aria-label="${esc(TRVR[k].n)}">${TRVR[k].ic}</button>`).join('')}</div><p class="trvtip small" hidden></p>` : ''}</div>`; }
const trvNext = T => T.r < 0 ? T.map[0].map((n, c) => n ? c : -1).filter(c => c >= 0) : T.r >= TRV.rows - 1 ? [] : T.map[T.r][T.col].nx.slice();
function trvMapHtml(T){ const { rows:H, cols:W } = TRV, RH = 64, top = 96, hgt = top + H*RH + 8, X = (c, j) => 7 + ((c + 0.5 + (j || 0)*0.8)/W)*86, Y = r => top + (H - 1 - r)*RH + RH/2, nx = new Set(trvNext(T)), bossAv = T.r === H - 1, vis = new Set(T.path.map(([r, c]) => r + ':' + c));
  let L = ''; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const n = T.map[r][c]; if (!n) continue; const x1 = X(c, n.j), y1 = Y(r);
    if (r === H - 1) L += `<line x1="${x1}" y1="${y1}" x2="50" y2="48" class="${vis.has(r + ':' + c) ? 'on' : ''}"/>`;
    else for (const k of n.nx) { const m = T.map[r + 1][k], on = vis.has(r + ':' + c) && vis.has((r + 1) + ':' + k); L += `<line x1="${x1}" y1="${y1}" x2="${X(k, m.j)}" y2="${Y(r + 1)}" class="${on ? 'on' : ''}"/>`; } }
  let B = ''; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const n = T.map[r][c]; if (!n) continue; const [ic, nm, col] = TRVN[n.t], here = T.r === r && T.col === c, av = (T.r + 1 === r && nx.has(c)) || (T.r < 0 && r === 0), cl = here ? 'here' : vis.has(r + ':' + c) ? 'vis' : av ? 'av' : r <= T.r ? 'past' : '';
    B += `<button type="button" class="trvn ${cl}" style="left:${X(c, n.j)}%;top:${Y(r)}px;--nc:${col}" ${av ? `data-trn="${r}:${c}"` : 'tabindex="-1" aria-disabled="true"'} aria-label="${nm}, étage ${r + 1}${av ? ' (accessible)' : ''}"><span aria-hidden="true">${ic}</span></button>`; }
  B += `<button type="button" class="trvn boss ${bossAv ? 'av' : ''}" style="left:50%;top:48px;--nc:${TRVN.b[2]}" ${bossAv ? 'data-trn="b"' : 'tabindex="-1" aria-disabled="true"'} aria-label="${esc(TRVD[T.d].g)}${bossAv ? ' (accessible)' : ''}"><span aria-hidden="true">👑</span><small>${esc(TRVD[T.d].g)}</small></button>`;
  return `<div class="trvmap" style="height:${hgt}px;--tbg:${TRVD[T.d].bg}"><svg class="trvl" viewBox="0 0 100 ${hgt}" preserveAspectRatio="none" aria-hidden="true">${L}</svg>${B}</div>`; }
const trvLegend = () => `<div class="trvleg">${'fxtescb'.split('').map(k => `<span style="--nc:${TRVN[k][2]}"><i aria-hidden="true">${TRVN[k][0]}</i>${TRVN[k][1]}</span>`).join('')}</div>`;
function trvOpen(){ const T = st.trv; if (!T) return; const open = trvDayOpen(T);
  openOv(`<div class="trvw"><h2 id="ovt" class="trvtt">🧭 La Traversée</h2>${trvHead(T)}${open ? '' : `<p class="trvwait">🌙 ${esc(T.c.name)} campe pour la nuit. <b>Le jour ${T.d + 1} s’ouvre demain.</b></p>`}<div class="trvsc">${trvMapHtml(T)}</div>${trvLegend()}
    <div class="row trvft"><button type="button" id="trvab" class="trvab">Abandonner</button><button type="button" class="go" id="trvx">← Retour</button></div></div>`, { esc:() => { closeOv(); try { openHome('donjons'); } catch (_) { refresh(); } } });
  trvRelBind(ovc);
  const sc = ovc.querySelector('.trvsc'), a = ovc.querySelector('.trvn.here') || ovc.querySelector('.trvn.av'); if (sc && a) requestAnimationFrame(() => { sc.scrollTop = Math.max(0, a.offsetTop - sc.clientHeight*0.6); });
  ovc.querySelectorAll('[data-trn]').forEach(bt => bt.addEventListener('click', () => { if (busy) return; if (!trvDayOpen(T)) { toast(`Le jour ${T.d + 1} s’ouvre demain.`); return; } const v = bt.dataset.trn; if (v === 'b') trvGo(TRV.rows, -1, 'b'); else { const [r, c] = v.split(':').map(Number); trvGo(r, c, T.map[r][c].t); } }));
  ovc.querySelector('#trvx').addEventListener('click', () => { closeOv(); try { openHome('donjons'); } catch (_) { refresh(); } });
  const ab = ovc.querySelector('#trvab'); ab.addEventListener('click', () => { if (!ab.dataset.ok) { ab.dataset.ok = 1; ab.textContent = 'Confirmer l’abandon'; ab.classList.add('warn'); return; } trvEnd('quit'); });
  if (a) a.focus({ preventScroll:true });
}
function trvRelBind(root){ root.querySelectorAll('[data-trr]').forEach(bt => bt.addEventListener('click', () => { const tip = root.querySelector('.trvtip'), R = TRVR[bt.dataset.trr], on = bt.classList.contains('on'); root.querySelectorAll('.trvri.on').forEach(x => x.classList.remove('on')); if (!tip) return; if (on) { tip.hidden = true; return; } bt.classList.add('on'); tip.innerHTML = `<b>${R.ic} ${esc(R.n)}</b> · ${esc(R.d)}`; tip.hidden = false; })); }
/* ---------- avancer sur une case ---------- */
function trvGo(r, c, t){ const T = st.trv; if (!trvPayOk(T)) return; if (r < TRV.rows) { T.r = r; T.col = c; T.path.push([r, c]); } save();
  if (t === 'f' || t === 'x' || t === 'b') return trvFight(t, r, c);
  T.ev = t === 't' ? { k:'chest' } : t === 'e' ? { k:'event', e:trvEvRoll(T) } : t === 's' ? { k:'shop' } : { k:'camp' }; save(); trvResume(); }
async function trvFight(t, r, c){ const T = st.trv, foe = trvFoe(T, T.d, Math.min(r, TRV.rows - 1), c, t);
  closeOv(); special = null; tab = 'combat'; tourOn = true; busy = true; refresh(); skipBtn.disabled = false; speed = baseSpeed;
  hint.textContent = `🧭 Traversée · ${TRVN[t][1]} : ${T.c.name} (${Math.round(T.hp)} PV) contre ${foe.name}, niveau ${foe.lvl}`; banner(t === 'b' ? TRVD[T.d].g : TRVN[t][0] + ' ' + TRVN[t][1], TRVN[t][2]);
  const A = Object.assign({}, T.c, { hpNow:T.hp, ucNow:trvHas('orage') ? Math.round(UCH.full/2) : 0 }); let evs;
  try { evs = await fight(A, foe); } catch (e) { console.warn('combat de Traversée', e); } finally { tourOn = false; busy = false; document.body.classList.remove('fighting'); skipBtn.disabled = true; speed = baseSpeed; }
  idle(); refresh(); const e = evs && evs.at(-1), win = !!e && e.win === 0, mx = trvMax(T);
  if (win) { T.hp = Math.max(1, Math.min(mx, Math.round(e.hp[0]))); if (trvHas('gourde')) T.hp = Math.min(mx, T.hp + Math.round(mx*0.08)); T.won++; if (t === 'x') T.el++;
    const g = t === 'b' ? TRV.ecb : ri(...(t === 'x' ? TRV.ecx : TRV.ec)), ec = Math.round(g*(trvHas('bourse') ? 1.4 : 1)); T.ec += ec;
    T.ev = { k:'reward', t, ec, rel:t === 'x' || t === 'b' ? trvRelPick(T, t === 'b' ? 3 : 1) : [], offs:null }; save(); await wait(500); trvReward(); return; }
  if (trvHas('masque')) { T.rel = T.rel.filter(k => k !== 'masque'); } else T.lv--;
  T.hp = Math.max(1, Math.round(mx*TRV.lose)); if (r < TRV.rows) { T.path.pop(); const p = T.path.at(-1); T.r = p ? p[0] : -1; T.col = p ? p[1] : -1; } save(); await wait(400);
  if (T.lv <= 0) { trvEnd('dead'); return; }
  openOv(`<div class="trvw"><h2 id="ovt" class="res loss">💔 Défaite</h2><p><b>${esc(foe.name)}</b> a eu raison de ${esc(T.c.name)}.</p><p class="small">${T.lv < TRV.lives || !trvHas('masque') ? `💗 Une vie de Traversée perdue : <b>${T.lv}</b> restante${T.lv > 1 ? 's' : ''}.` : '🎭 Le Masque du revenant se brise : aucune vie perdue.'} ${esc(T.c.name)} se relève à ${Math.round(TRV.lose*100)} % de ses PV et peut choisir une autre route.</p><div class="row tsticky"><button type="button" class="go" id="trvok">Voir la carte</button></div></div>`, { esc:() => trvOpen() });
  ovc.querySelector('#trvok').addEventListener('click', () => trvOpen()); ovc.querySelector('#trvok').focus(); }
/* choix d'une carte (départ, récompense, bivouac, rencontre) ; skip : bouton « Passer » */
function trvPickCard(title, sub, done, skip = true, offs){ const T = st.trv; offs = offs || (T.ev && T.ev.offs) || trvOffs(T); if (T.ev) { T.ev.offs = offs; save(); }
  if (!offs.length) { done(null); return; }
  openOv(`<div class="trvw"><h2 id="ovt">${title}</h2>${trvHead(T)}<p class="small dim" style="margin:6px 0 8px">${sub}</p><div class="lvx">${offs.map((o, j) => cardHtml(T.c, o, j).replace('data-o="', 'data-tro="')).join('')}</div>${skip ? '<div class="row tsticky"><button type="button" id="trvsk">Passer</button></div>' : ''}</div>`, { esc:() => {} });
  trvRelBind(ovc); ovc.querySelectorAll('[data-tro]').forEach(bt => bt.addEventListener('click', () => { const o = offs[+bt.dataset.tro]; if (T.ev) T.ev.offs = null; if (o) expAp(T.c, o); T.hp = Math.min(T.hp, trvMax(T)); sfx('pick'); save(); done(o); }));
  const sk = ovc.querySelector('#trvsk'); if (sk) sk.addEventListener('click', () => { if (T.ev) T.ev.offs = null; save(); done(null); });
  const f = ovc.querySelector('[data-tro]'); if (f) f.focus(); }
function trvReward(){ const T = st.trv, ev = T.ev;
  if (ev.rel && ev.rel.length && !ev.relDone) { const one = ev.rel.length === 1;
    openOv(`<div class="trvw"><h2 id="ovt" class="res win">${ev.t === 'b' ? '👑 Gardien vaincu !' : '💀 Élite vaincue !'}</h2>${trvHead(T)}<p class="small">🪙 +${ev.ec} écus. ${one ? 'Une relique t’attend :' : 'Choisis une relique :'}</p><div class="trvrl">${ev.rel.map((k, j) => `<button type="button" class="trvrc" data-trp="${j}"><span aria-hidden="true">${TRVR[k].ic}</span><b>${esc(TRVR[k].n)}</b><small>${esc(TRVR[k].d)}</small></button>`).join('')}</div></div>`, { esc:() => {} });
    trvRelBind(ovc); ovc.querySelectorAll('[data-trp]').forEach(bt => bt.addEventListener('click', () => { trvApplyRel(T, ev.rel[+bt.dataset.trp]); ev.relDone = 1; sfx('rare'); save(); trvReward(); })); ovc.querySelector('[data-trp]').focus(); return; }
  trvPickCard(ev.t === 'b' ? '👑 Gardien vaincu !' : ev.t === 'x' ? '💀 Élite vaincue !' : '⚔️ Victoire !', `${ev.rel && ev.rel.length ? '' : `🪙 +${ev.ec} écus. `}Choisis une carte pour <b>${esc(T.c.name)}</b>, ou passe.`, () => { T.ev = null; if (ev.t === 'b') return trvDayEnd(); save(); trvOpen(); });
}
function trvDayEnd(){ const T = st.trv, mx = trvMax(T); T.mx = Math.max(T.mx || 0, T.d + 1);
  if (T.d >= TRV.days - 1) { trvEnd('win'); return; }
  T.hp = Math.min(mx, Math.round(T.hp + (mx - T.hp)*TRV.boss)); T.d++; T.r = -1; T.col = -1; T.path = []; T.map = trvMap(T.sd, T.d); T.dd = today(); save();
  openOv(`<div class="trvw"><h2 id="ovt" class="res win">🌙 Fin du jour ${T.d}</h2>${trvHead(T)}<p>${esc(T.c.name)} soigne ses plaies au camp (+${Math.round(TRV.boss*100)} % des PV manquants).</p><p class="small dim">${TRV.gate ? `<b>Le jour ${T.d + 1} (${TRVD[T.d].ic} ${TRVD[T.d].n}) s’ouvre demain</b> : ${TRV.cost} jetons de ${esc(T.nm)} au départ.` : `En route vers ${TRVD[T.d].ic} ${TRVD[T.d].n} (${TRV.cost} jetons).`}</p><div class="row tsticky"><button type="button" class="go" id="trvok">Voir la carte</button></div></div>`, { esc:() => trvOpen() });
  ovc.querySelector('#trvok').addEventListener('click', () => trvOpen()); ovc.querySelector('#trvok').focus(); T.pay = 0; save(); }
/* jetons : chaque jour après le premier se paie au premier pas sur la carte */
const trvPayOk = T => { if (T.d === 0 || T.pay) return true; const b = trvRoster(T); if (!b || (b.fights || 0) < TRV.cost) { toast(`Il faut ${TRV.cost} jetons à ${T.nm} pour ce jour.`); return false; } b.fights -= TRV.cost; if (!b.ft) b.ft = Date.now(); T.pay = 1; save(); return true; };
/* ---------- coffre, bivouac, échoppe ---------- */
function trvChest(){ const T = st.trv, ev = T.ev; if (!ev.rel) { ev.rel = trvRelPick(T, 1); ev.ec = ev.rel.length ? 0 : 45; if (!ev.rel.length) T.ec += ev.ec; else trvApplyRel(T, ev.rel[0]); save(); }
  const k = ev.rel[0];
  openOv(`<div class="trvw"><h2 id="ovt">🎁 Coffre</h2>${trvHead(T)}${k ? `<div class="trvrl"><div class="trvrc got"><span aria-hidden="true">${TRVR[k].ic}</span><b>${esc(TRVR[k].n)}</b><small>${esc(TRVR[k].d)}</small></div></div>` : `<p>🪙 +${ev.ec} écus.</p>`}<div class="row tsticky"><button type="button" class="go" id="trvok">Continuer</button></div></div>`, { esc:() => {} });
  trvRelBind(ovc); ovc.querySelector('#trvok').addEventListener('click', () => { T.ev = null; save(); trvOpen(); }); ovc.querySelector('#trvok').focus(); sfx('rare'); }
function trvCamp(){ const T = st.trv, mx = trvMax(T), h = Math.round(mx*(trvHas('braise') ? 0.55 : TRV.rest)), gain = Math.min(mx - Math.round(T.hp), h);
  openOv(`<div class="trvw"><h2 id="ovt">🔥 Bivouac</h2>${trvHead(T)}<p class="small dim">Une seule action avant de repartir.</p><div class="trvch"><button type="button" class="trvop" id="trvrest"><span aria-hidden="true">😴</span><b>Se reposer</b><small>❤️ +${gain} PV${gain < h ? ' (au maximum)' : ''}</small></button><button type="button" class="trvop" id="trvtrain"><span aria-hidden="true">🏋️</span><b>S’entraîner</b><small>🃏 Une carte parmi ${trvHas('carte') ? 4 : 3}</small></button></div></div>`, { esc:() => {} });
  trvRelBind(ovc); ovc.querySelector('#trvrest').addEventListener('click', () => { T.hp = Math.min(mx, T.hp + h); T.ev = null; sfx('pick'); save(); trvOpen(); });
  ovc.querySelector('#trvtrain').addEventListener('click', () => trvPickCard('🏋️ Entraînement', `Choisis une carte pour <b>${esc(T.c.name)}</b>.`, () => { T.ev = null; save(); trvOpen(); }, true));
  ovc.querySelector('#trvrest').focus(); }
const TRVP = { card:[40, 50, 65, 85, 110], rel:100, heal:35 }; // prix en écus (carte : selon sa rareté)
function trvShop(){ const T = st.trv, ev = T.ev; if (!ev.offs) { ev.offs = trvOffs(T).slice(0, 3); ev.rel = trvRelPick(T, 1); ev.sold = []; ev.healed = 0; save(); }
  const price = o => TRVP.card[Math.max(0, Math.min(4, cardInfo(o).r | 0))], can = p => T.ec >= p;
  openOv(`<div class="trvw"><h2 id="ovt">🛒 Échoppe</h2>${trvHead(T)}<p class="small dim">Achète ce que tu veux, autant que tes écus le permettent.</p><div class="lvx">${ev.offs.map((o, j) => ev.sold.includes(j) ? `<p class="trvsold">✔ ${esc(cardInfo(o).n)} : acheté</p>` : `<div class="trvbuy">${cardHtml(T.c, o, j).replace('data-o="', 'data-trb="')}<button type="button" class="trvbb${can(price(o)) ? '' : ' no'}" data-trb="${j}">${can(price(o)) ? 'Acheter' : 'Trop cher'} · 🪙 ${price(o)}</button></div>`).join('')}</div>
    <div class="trvch">${ev.rel[0] && !ev.sold.includes('r') ? `<button type="button" class="trvop" id="trvbr"${can(TRVP.rel) ? '' : ' disabled'}><span aria-hidden="true">${TRVR[ev.rel[0]].ic}</span><b>${esc(TRVR[ev.rel[0]].n)}</b><small>${esc(TRVR[ev.rel[0]].d)}</small><em>🪙 ${TRVP.rel}</em></button>` : ''}${ev.healed ? '' : `<button type="button" class="trvop" id="trvbh"${can(TRVP.heal) && T.hp < trvMax(T) ? '' : ' disabled'}><span aria-hidden="true">🧪</span><b>Potion</b><small>❤️ +30 % PV</small><em>🪙 ${TRVP.heal}</em></button>`}</div>
    <div class="row tsticky"><button type="button" class="go" id="trvok">Partir</button></div></div>`, { esc:() => {} });
  trvRelBind(ovc); const y = () => ovEl.scrollTop, again = () => { const s = y(); trvShop(); ovEl.scrollTop = s; };
  ovc.querySelectorAll('[data-trb]').forEach(bt => bt.addEventListener('click', () => { const j = +bt.dataset.trb, o = ev.offs[j], p = price(o); if (!can(p)) { toast(`Il manque ${p - T.ec} écus.`); return; } T.ec -= p; ev.sold.push(j); expAp(T.c, o); T.hp = Math.min(T.hp, trvMax(T)); sfx('pick'); save(); again(); }));
  { const b = ovc.querySelector('#trvbr'); if (b) b.addEventListener('click', () => { if (!can(TRVP.rel)) return; T.ec -= TRVP.rel; ev.sold.push('r'); trvApplyRel(T, ev.rel[0]); sfx('rare'); save(); again(); }); }
  { const b = ovc.querySelector('#trvbh'); if (b) b.addEventListener('click', () => { if (!can(TRVP.heal)) return; T.ec -= TRVP.heal; ev.healed = 1; T.hp = Math.min(trvMax(T), T.hp + Math.round(trvMax(T)*0.3)); sfx('pick'); save(); again(); }); }
  ovc.querySelector('#trvok').addEventListener('click', () => { T.ev = null; save(); trvOpen(); }); }
/* ---------- rencontres : deux choix, souvent un pari ---------- */
const trvHurt = (T, f) => { const m = trvMax(T); T.hp = Math.max(1, Math.round(T.hp - m*f)); }, trvHeal = (T, f) => { const m = trvMax(T); T.hp = Math.min(m, Math.round(T.hp + m*f)); };
const trvStat = (T, q, f) => { T.c[q] = Math.max(1, Math.round((T.c[q] || 1)*f)); T.hp = Math.min(T.hp, trvMax(T)); };
const TRVE = [
  { ic:'🌊', n:'Source trouble', d:'Une eau sombre jaillit d’un rocher.', o:[['Boire', '60 % : ❤️ +25 % · 40 % : ❤️ −10 %', T => Math.random() < 0.6 ? (trvHeal(T, 0.25), 'L’eau est pure : ❤️ +25 %.') : (trvHurt(T, 0.1), 'L’eau était croupie : ❤️ −10 %.')], ['Passer', 'Rien ne se passe.', () => 'Tu passes ton chemin.']] },
  { ic:'🧙', n:'Ermite des collines', d:'Un vieil homme propose de t’enseigner un tour.', o:[['Payer 30 écus', '🃏 Une carte parmi 3', T => T.ec >= 30 ? (T.ec -= 30, 'card') : 'Tu n’as pas assez d’écus.'], ['Repartir', '', () => 'L’ermite hausse les épaules.']] },
  { ic:'🗿', n:'Autel de pierre', d:'Une relique repose sur l’autel. Il réclame du sang.', o:[['Offrir du sang', '❤️ PV max −10 % · une relique', T => { trvStat(T, 'hp', 0.9); return 'rel'; }], ['Ignorer', '', () => 'Tu laisses l’autel en paix.']] },
  { ic:'🎲', n:'Joueur de dés', d:'« Double ou rien, voyageur ? »', o:[['Parier 25 écus', '50 % : 🪙 +60 · 50 % : perdu', T => T.ec < 25 ? 'Tu n’as pas assez d’écus.' : Math.random() < 0.5 ? (T.ec += 35, 'Gagné : 🪙 +60 (mise comprise).') : (T.ec -= 25, 'Perdu : 🪙 −25.')], ['Refuser', '', () => 'Le joueur ricane.']] },
  { ic:'🏚️', n:'Ruine effondrée', d:'Quelque chose brille sous les gravats.', o:[['Fouiller', '70 % : 🪙 +40 · 30 % : ❤️ −15 %', T => Math.random() < 0.7 ? (T.ec += 40, 'Une bourse oubliée : 🪙 +40.') : (trvHurt(T, 0.15), 'Un pan de mur s’écroule : ❤️ −15 %.')], ['Passer', '', () => 'Mieux vaut ne pas tenter le sort.']] },
  { ic:'🐺', n:'Loup blessé', d:'Un loup pris dans un piège gronde faiblement.', o:[['Le libérer', '❤️ −8 % · Force +10 %', T => { trvHurt(T, 0.08); trvStat(T, 'str', 1.1); return 'Il te mord, puis s’enfuit. Tu te sens plus fort : Force +10 %.'; }], ['Passer', '', () => 'Tu t’éloignes.']] },
  { ic:'📜', n:'Parchemin ancien', d:'Des runes qui piquent les yeux.', o:[['Le lire', 'Magie +15 % · ❤️ −8 %', T => { trvStat(T, 'mag', 1.15); trvHurt(T, 0.08); return 'Les runes brûlent ton esprit : Magie +15 %, ❤️ −8 %.'; }], ['Le vendre', '🪙 +30', T => { T.ec += 30; return 'Un colporteur te l’achète : 🪙 +30.'; }]] },
  { ic:'⛺', n:'Campement abandonné', d:'Un feu encore tiède, des sacs éventrés.', o:[['Se reposer', '❤️ +20 %', T => { trvHeal(T, 0.2); return 'Une courte sieste : ❤️ +20 %.'; }], ['Fouiller les sacs', '🪙 +25', T => { T.ec += 25; return 'Quelques pièces : 🪙 +25.'; }]] },
];
const trvEvRoll = T => Math.floor(Math.random()*TRVE.length);
function trvEvent(){ const T = st.trv, ev = T.ev, E = TRVE[ev.e] || TRVE[0];
  if (ev.res != null) { if (ev.res === 'card') return trvPickCard(`${E.ic} ${E.n}`, `Choisis une carte pour <b>${esc(T.c.name)}</b>.`, () => { T.ev = null; save(); trvOpen(); }, true);
    if (ev.res === 'rel') { const k = trvRelPick(T, 1)[0]; if (k) trvApplyRel(T, k); ev.res = k ? `L’autel te cède ${TRVR[k].ic} ${TRVR[k].n} : ${TRVR[k].d}` : 'L’autel est vide.'; save(); }
    openOv(`<div class="trvw"><h2 id="ovt">${E.ic} ${esc(E.n)}</h2>${trvHead(T)}<p class="trvres">${esc(ev.res)}</p><div class="row tsticky"><button type="button" class="go" id="trvok">Continuer</button></div></div>`, { esc:() => {} });
    trvRelBind(ovc); ovc.querySelector('#trvok').addEventListener('click', () => { T.ev = null; save(); trvOpen(); }); ovc.querySelector('#trvok').focus(); return; }
  openOv(`<div class="trvw"><h2 id="ovt">${E.ic} ${esc(E.n)}</h2>${trvHead(T)}<p class="trvevd">${esc(E.d)}</p><div class="trvch">${E.o.map(([l, h], j) => `<button type="button" class="trvop" data-tre="${j}"><b>${esc(l)}</b>${h ? `<small>${esc(h)}</small>` : ''}</button>`).join('')}</div></div>`, { esc:() => {} });
  trvRelBind(ovc); ovc.querySelectorAll('[data-tre]').forEach(bt => bt.addEventListener('click', () => { ev.res = E.o[+bt.dataset.tre][2](T); save(); sfx('pick'); trvEvent(); })); ovc.querySelector('[data-tre]').focus(); }
/* ---------- fin de course : récompenses du vrai cogneur ---------- */
function trvEnd(why){ const T = st.trv; if (!T) return; const b = trvRoster(T), days = why === 'win' ? TRV.days : T.d, L = T.c.lvl || 1;
  const sh = why === 'gone' ? 0 : Math.round((2 + L/15)*(T.won + 2*T.el) + 12*days*(1 + L/30)); let gift = null;
  if (b && sh) b.sh = (b.sh || 0) + sh;
  if (why === 'win' && b && lootCanTake(b)) { try { const Lg = b.lvl || 1, q = Lg < 6 ? 2 : T.lv >= TRV.lives && Lg >= 12 ? 4 : 3, it = gearMake(b, Lg, q); const rs = lootStore(b, { t:'g', it }, false); gift = Object.assign({}, it, { __eq:!!(rs && rs.how === 'equip') }); } catch (e) { console.warn('récompense de Traversée', e); } }
  st.trvR = Math.max(st.trvR || 0, days); (st.trvH ||= []).unshift({ t:Date.now(), n:T.nm, d:days, w:T.won, ok:why === 'win' ? 1 : 0, sh, g:gift ? 1 : 0 }); st.trvH.length = Math.min(st.trvH.length, 20);
  st.trv = null; save(); refresh();
  const ttl = why === 'win' ? '🏔️ Traversée réussie !' : why === 'dead' ? '💀 Fin de la Traversée' : why === 'quit' ? '🏳️ Traversée abandonnée' : '🧭 Traversée terminée';
  openOv(`<div class="trvw"><h2 id="ovt" class="res ${why === 'win' ? 'win' : 'loss'}">${ttl}</h2><p>${why === 'gone' ? 'Le cogneur de cette Traversée n’est plus dans ton écurie.' : `<b>${esc(T.c.name)}</b> : ${days}/${TRV.days} jour${days > 1 ? 's' : ''} · ${T.won} victoire${T.won > 1 ? 's' : ''}${T.el ? ` dont ${T.el} élite${T.el > 1 ? 's' : ''}` : ''}.`}</p>${sh && b ? `<p>✨ <b>+${sh}</b> éclats de forge pour ${esc(b.name)}.</p>` : ''}${gift ? `<p class="xgift" style="--rc:${GRAR[gQ(gift)].c}"><span aria-hidden="true">${GTYPES[gift.s][1]}</span> Trophée : <b style="color:${GRAR[gQ(gift)].c}">${esc(gearName(gift))}</b> ${gift.__eq ? '(équipé)' : '(au coffre)'}</p>` : ''}<p class="small dim">Record : ${st.trvR}/${TRV.days} jours.</p><div class="row tsticky"><button type="button" class="go" id="trvok">Continuer</button></div></div>`, { esc:() => { closeOv(); try { openHome('donjons'); } catch (_) {} } });
  ovc.querySelector('#trvok').addEventListener('click', () => { closeOv(); try { openHome('donjons'); } catch (_) { refresh(); } }); ovc.querySelector('#trvok').focus(); if (why === 'win') sfx('rare'); }
/* ---------- encart dans l'écran Donjons ---------- */
function trvHtml(){ const T = st.trv;
  const sum = T ? `Jour ${T.d + 1}/${TRV.days} · ${esc(T.nm)} · ❤️ ${Math.round(T.hp)}/${trvMax(T)}` : `3 jours · 1 carte par jour${st.trvR ? ' · record ' + st.trvR + '/' + TRV.days : ''}`;
  const P = st.roster.filter(b => b && !b.inDun && (b.fights || 0) >= TRV.cost);
  return `<details class="box dunbox" data-dk="trv" style="--ac:#c58bff"${DUNOPEN.has('trv') || T ? ' open' : ''}><summary><span class="dic" aria-hidden="true">🗺️</span><span class="dtx"><b>La Traversée</b><small>${sum}</small></span>${T && trvDayOpen(T) ? '<span class="dnb">!</span>' : ''}<span class="chev" aria-hidden="true">›</span></summary>
    <div class="trvin"><span>🌱 De zéro</span><span>🗺️ Choisis ta route</span><span>❤️ PV qui ne remontent pas</span><span>🏺 Reliques</span><span>👑 Un gardien par jour</span></div>
    ${T ? `<div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="go" id="trvgo">${trvDayOpen(T) ? '🗺️ Reprendre' : '🌙 Voir la carte'}</button></div>${trvDayOpen(T) ? '' : `<p class="small dim" style="margin:6px 0 0">Le jour ${T.d + 1} s’ouvre demain.</p>`}`
      : `<p class="small dim" style="margin:6px 0">Un double de ton cogneur part de zéro. 🎟️ ${TRV.cost} jetons par jour. 🏆 ✨ éclats, pièce épique au bout.</p><div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="go" id="trvgo"${P.length ? '' : ' disabled'}>🧭 Partir</button></div>${P.length ? '' : `<p class="small dim" style="margin:6px 0 0">Il faut un cogneur avec ${TRV.cost} jetons.</p>`}`}</details>`; }
function trvBind(root){ const bt = root.querySelector('#trvgo'); if (!bt) return; bt.addEventListener('click', () => { if (busy) return; root.classList.remove('wide');
  if (st.trv) { trvResume(); return; } const P = st.roster.filter(b => b && !b.inDun && (b.fights || 0) >= TRV.cost); if (!P.length) return;
  livePick('exp', 'Qui part en Traversée ?', `Un double de ton cogneur, de zéro, à son niveau. 🎟️ ${TRV.cost} jetons.`, b => trvStart(b), () => { closeOv(); try { openHome('donjons'); } catch (_) {} }, { pool:P, ic:'🗺️', sub:b => '🎟️ ' + (b.fights || 0) }); }); }
