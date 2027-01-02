// ==== 16/12 : LA TRAVERSÉE (solo, 3 jours) — une carte à chemins qui se croisent, de zéro, avec reliques ====
// Un double de ton cogneur repart de zéro (stats de son niveau, aucune carte) et traverse 3 cartes, une par jour réel.
// Chaque carte : 7 étages, 4 chemins de départ qui se croisent, puis un gardien. Les PV ne remontent pas d'un combat à l'autre :
// il faut choisir sa route (combats, élites, coffres, rencontres, échoppe, bivouacs). Rien n'est perdu pour le vrai cogneur ;
// il gagne des éclats ✨ et, s'il arrive au bout, une pièce d'équipement épique (légendaire sans perdre de vie).
const TRV = { xk:0.5, xo:1, days:3, rows:7, cols:5, paths:4, cost:1, lives:1, gate:false, st0:3, // st0 : cartes au départ ; gate : un jour réel entre deux cartes
  w:{ f:46, e:22, x:14, c:10, s:8 }, // poids des cases (hors étages fixes : 1er = combat, 4e = coffre, 7e = bivouac)
  lv:[0.9, 0.95, 1], nc0:0, ncr:0.3, ncd:2.8, ncx:1, ncb:1.5, lx:1, lb:1, // réglé au banc (16 courses par niveau, cartes au hasard, route simple) : 44/56/50/38 % de courses finies aux niv. 5/15/30/60 ; 17/12 : nc0 −1 → 0 (tout le monde part désormais armé : classe ou 🎲 Libre) ; adversaires : niveau = niveau × lv[jour] (élite ×lx, gardien ×lb) ; cartes = nc0 + ncr·étage + ncd·jour (+ncx élite, +ncb gardien)
  ec:[13, 19], ecx:[30, 38], ecb:60, rest:0.35, boss:0.5, lose:0.4 }; // écus ; bivouac : +35 % PV ; après un gardien : +50 % des PV manquants ; défaite : on repart à 40 % PV
const TRVN = { f:['⚔️', 'Combat', '#d9a066'], x:['💀', 'Élite', '#ff6b5c'], t:['🎁', 'Coffre', '#f2b33d'], e:['❓', 'Rencontre', '#7fd3ff'], s:['🛒', 'Échoppe', '#5fd068'], c:['🔥', 'Bivouac', '#ff9a3c'], b:['👑', 'Gardien', '#c58bff'] };
const TRVD = [{ n:'La Lande', ic:'🌾', g:'Gardien de la Lande', bg:'#3a2c17' }, { n:'Les Gorges', ic:'⛰️', g:'Seigneur des Gorges', bg:'#2a2620' }, { n:'Le Pic', ic:'🏔️', g:'Maître du Pic', bg:'#1f2430' }];
/* ---------- 17/12 : RANGS DE DIFFICULTÉ (1 à 10, façon « Ascension ») ----------
   Rang 1 = la Traversée classique ; chaque rang ajoute SON modificateur, cumulé avec ceux des rangs d'avant.
   Finir le rang N (gardien de la carte 3 battu) ouvre le rang N+1. Progression du compte, commune au solo et au duo :
   st.trvRk = plus haut rang ouvert, st.trvRw = plus haut rang terminé, st.trvSel = rang choisi au salon.
   À deux, on joue le plus haut rang ouvert par les deux joueurs (invite.rk → accept.rm → go.rk : twRkInv, twRkMax, twRkGo). */
const TRK = [
  { ic:'🧭', n:'Traversée classique', d:'Les règles de base, sans modificateur.' },
  { ic:'💪', n:'Monstres aguerris', d:'Adversaires : +8 % de PV et de dégâts.', k:{ f:0.08 } },
  { ic:'🪙', n:'Bourse légère', d:'Écus des combats et des coffres : −25 %. Adversaires +1 %.', k:{ ec:0.75, f:0.01 } },
  { ic:'💀', n:'Terres hostiles', d:'Bien plus d’élites sur la carte. Adversaires +1 %.', k:{ xw:14, f:0.01 } },
  { ic:'🔥', n:'Feux maigres', d:'Bivouacs, potions et camp du soir soignent un tiers de moins.', k:{ heal:0.67 } },
  { ic:'🛒', n:'Marchands avides', d:'Échoppe : prix +30 %. Adversaires +1 %.', k:{ pr:1.3, f:0.01 } },
  { ic:'🃏', n:'Champions rusés', d:'Élites : une carte de plus.', k:{ xnc:1 } },
  { ic:'👑', n:'Gardiens redoutés', d:'Gardiens : +15 % de PV et de dégâts.', k:{ bf:0.15 } },
  { ic:'🦴', n:'Monstres endurcis', d:'Adversaires : encore +8 % de PV et de dégâts.', k:{ f:0.08 } },
  { ic:'💔', n:'Mort subite', d:'Adversaires : +6 % de PV et de dégâts.', k:{ f:0.06 } },
];
const TRKN = TRK.length, TRKR = { sh:0.08 }; /* récompense : éclats ×(1 + 0,08 par rang au-dessus du 1er) ; pièce de fin : voir trvGiftQ */
const trvRkC = r => Math.max(1, Math.min(TRKN, Math.round(+r) || 1));
const trvRkTop = () => trvRkC(st.trvRk || 1); /* plus haut rang ouvert (compte) */
const trvRkSelG = () => Math.min(trvRkTop(), trvRkC(st.trvSel || trvRkTop()));
function trvMods(rk){ const M = { f:0, ec:1, xw:0, heal:1, nc:0, xnc:0, pr:1, bf:0, bnc:0, st0:0, lives:0 };
  for (let i = 1; i < trvRkC(rk); i++) { const k = TRK[i].k || {}; for (const q in k) { if (q === 'ec' || q === 'heal' || q === 'pr') M[q] *= k[q]; else M[q] += k[q]; } } return M; }
const trvRkOf = T => trvRkC(T && T.rk); /* anciennes courses sans rang : rang 1 */
const trvLives = rk => Math.max(1, TRV.lives + trvMods(rk).lives), trvSt0 = rk => Math.max(1, TRV.st0 + trvMods(rk).st0);
const trvPrice = (rk, p) => Math.round(p*trvMods(rk).pr);
/* durcit un adversaire selon le rang (PV, Force, Magie ; gardien en plus) — même calcul chez les deux joueurs */
/* 21/12 : la maîtrise de classe/style fait la force du run : classe et style bas niveau = monstres plus coriaces (début difficile), maîtrise haute = niveau normal */
const TRVM = { k:0.3, s:0.3 };
/* sorts du double : −30 % à maîtrise basse (classe 1, style 1), pleins à maîtrise haute */
function trvMs(f){ const xl = Math.max(1, Math.min(10, f.__xl || 1)), xs = Math.max(1, Math.min(5, f.__xsn || 1)), m = f.__xf ? (xl - 1)/9 : ((xl - 1)/9 + (xs - 1)/4)/2; return 1 - TRVM.s*(1 - m); }
var TRVRC = { robot:1.2, squelette:1.2, orc:1.15, golem:1.1, elem:1.25 }; /* 22/12 : parité des races en Traversée solo */
var TRVRX = { 'orc:dist':0.65, 'squelette:mage':0.85, 'golem:dist':0.8, 'elem:tank':0.85, 'elem:heal':1.3, 'robot:tank':1.2, 'robot:dist':1.1, 'squelette:tank':1.15 }; /* 22/12 : parité race × classe (niv. 25) */
var TRVRS = { 'golem:dist:piege':0.7, 'squelette:melee:lames':0.65, 'elem:tank:epines':1.15 }; /* 22/12 : styles restés faibles (niv. 25) */
var TRVC = { heal:0.45, tank:0.68, mage:0.58, melee:0.46, dist:0.56, pois:0.56 }; /* 31/12 : recalé après les points de stats (×0,8 partout, Tank ×0,85 de plus) */
function trvMast(f, c){ const cs = (Array.isArray(c) ? c : [c]).filter(x => x && x.__xc); if (!f || !cs.length) return f; const m = cs.reduce((a, x) => a + (x.__xf ? (Math.max(1, Math.min(10, x.__xl || 1)) - 1)/9 : ((Math.max(1, Math.min(10, x.__xl || 1)) - 1)/9 + (Math.max(1, Math.min(5, x.__xsn || 1)) - 1)/4)/2), 0)/cs.length, k = (1 + (cs.some(x => x.__rl) ? TRVREAL.mk : TRVM.k)*(1 - m))*(cs.some(x => x.__rl) ? trvRealK(cs[0].lvl || 1)*(TRVREAL.rc[raceOf(cs[0])] || 1) : 1)*(cs.length === 1 ? (TRVC[String(cs[0].__xc).split(':')[0]] || 1)*(TRVRC[raceOf(cs[0])] || 1)*(TRVRX[raceOf(cs[0]) + ':' + String(cs[0].__xc).split(':')[0]] || 1)*(TRVRS[raceOf(cs[0]) + ':' + String(cs[0].__xc)] || 1)*(1 + 0.3*Math.max(0, Math.min(1, (35 - (cs[0].lvl || 35))/20))) : 1); /* 31/12 : monstres jusqu'à +30 % sous le niveau 35 (la Traversée solo était trop facile au niv. 15 avec les points de stats) */ /* 22/12 : sans style, les classes n'ont plus le même poids : facteur par classe (solo) */ if (k === 1) return f;
  for (const q of ['hp', 'str', 'mag']) if ((f[q] || 0) > 0) f[q] = Math.max(1, Math.round(f[q]*k)); if (f.hpNow) f.hpNow = Math.round(f.hpNow*k); return f; }
function trvFoeK(f, rk, boss){ const M = trvMods(rk), k = (1 + M.f)*(boss ? 1 + M.bf : 1); if (k === 1 || !f) return f;
  for (const q of ['hp', 'str', 'mag']) if ((f[q] || 0) > 0) f[q] = Math.max(1, Math.round(f[q]*k)); if (f.hpNow) f.hpNow = Math.round(f.hpNow*k); return f; }
/* pièce de fin : épique (rare avant le niv. 6) ; légendaire dès le niv. 12 sans perdre de vie, ou à partir du rang 5 */
const trvGiftQ = (Lg, noLoss, rk) => prizeQ({ lvl:Lg }, 15 + (noLoss ? 10 : 0) + 2*(rk || 1), 2); // pièce de fin : rare au moins ; épique / légendaire selon la courbe d'un niveau virtuel (+15, +10 sans perdre de vie, +2 par rang)
/* 17/12 : prime de rang — 1re fois qu'un cogneur TERMINE un rang (par cogneur, b.trvRc = plus haut rang fini) : 14 × (1 + 0,5 × (rang − 1)) × (1 + niv./60) éclats ✨ ; distincte de la prime de gardien (rangs 6-10, versée à chaque gardien) */
const TRKR3 = { b:14, g:0.5 };
function trvRankPrime(b, rk){ rk = trvRkC(rk); if (!b || (b.trvRc | 0) >= rk) return 0; b.trvRc = rk; const v = Math.ceil(TRKR3.b*(1 + TRKR3.g*(rk - 1))*(1 + (b.lvl || 1)/60)); st.sh = (st.sh || 0) + v; return v; }
const trvShMul = rk => 1 + TRKR.sh*(trvRkC(rk) - 1);
/* 17/12 : prime de gardien — rangs 6 à 10 : chaque gardien battu AVANT la victoire finale (jours 1 et 2) verse tout de suite des éclats ✨ (même si la course échoue ensuite) : 6 × (1 + niv./30) × (rang − 5) ; rang 10 niv. 30 : 60 par gardien */
const TRKR2 = { b:6, from:6 };
const trvBossSh = (L, rk) => { rk = trvRkC(rk); return rk >= TRKR2.from ? Math.round(TRKR2.b*(1 + (L || 1)/30)*(rk - TRKR2.from + 1)) : 0; };
/* fin d'une course gagnée (solo ou duo) : rang suivant ouvert, succès ; renvoie le texte de déblocage */
function trvRkWin(rk){ rk = trvRkC(rk); const top0 = trvRkTop(); st.trvRw = Math.max(st.trvRw || 0, rk); st.trvRk = Math.max(top0, Math.min(TRKN, rk + 1));
  if (st.trvRk > top0) st.trvSel = st.trvRk; try { checkAchX(); } catch (_) {}
  return st.trvRk > top0 ? `🔓 <b>Rang ${st.trvRk} débloqué</b> : ${TRK[st.trvRk - 1].ic} ${esc(TRK[st.trvRk - 1].n)}.` : ''; }
/* succès : rangs 1, 3, 5, 8 et 10 terminés (déclarés ici, ajoutés à la liste du jeu) */
[[1, 'Traversée accomplie', 0], [3, 'Voyageur aguerri', 0], [5, 'Arpenteur des cimes', 1], [8, 'Traversée sans pitié', 1], [10, 'Légende de la Traversée', 2]].forEach(([r, n, t]) => {
  const a = ['trk' + r, n, `Terminer la Traversée au rang ${r} (seul ou à deux)`, t, () => (st.trvRw || 0) >= r];
  if (typeof ACHX !== 'undefined' && !ACHX.some(x => x[0] === a[0])) ACHX.push(a); if (typeof ACH !== 'undefined' && !ACH.some(x => x[0] === a[0])) ACH.push(a.slice(0, 4)); });
/* affichage : pastille de rang, liste des modificateurs actifs */
const trvRkPill = (rk, tag) => tag ? `<span class="trkp"><span aria-hidden="true">🔥</span>Rang ${trvRkC(rk)}</span>` : `<button type="button" class="trkp" data-trk="${trvRkC(rk)}" aria-label="Rang ${trvRkC(rk)} : voir les modificateurs"><span aria-hidden="true">🔥</span>Rang ${trvRkC(rk)}</button>`;
const trvRkList = rk => { rk = trvRkC(rk); return rk === 1 ? `<p class="trkl0">${TRK[0].ic} ${esc(TRK[0].d)}</p>` : `<ul class="trkl">${TRK.slice(1, rk).map((m, i) => `<li><span aria-hidden="true">${m.ic}</span><span><b>${esc(m.n)}</b><small>${esc(m.d)}</small></span><em>${i + 2}</em></li>`).join('')}</ul>`; };
/* choix du rang (salon) : bandeau replié (rang choisi), puis 10 tuiles, 🔒 au-delà du plus haut rang ouvert */
function trvRkPicker(sel, top, open){ sel = Math.min(trvRkC(sel), top); const M = TRK[sel - 1], nb = sel - 1;
  return `<details class="trkbox"${open ? ' open' : ''}><summary class="trksel"><span class="trkic" aria-hidden="true">${M.ic}</span><span><b>🔥 Rang ${sel} · ${esc(M.n)}</b><small>${sel === 1 ? 'La Traversée telle quelle' : `${nb} modificateur${nb > 1 ? 's' : ''} · ✨ éclats ×${trvShMul(sel).toFixed(2).replace(/\.?0+$/, '').replace('.', ',')}${sel >= 5 ? ' · légendaire dès niv. 12' : ''}`}</small></span><span class="trkch">${top > 1 ? `${top}/${TRKN} <i aria-hidden="true">›</i>` : `<i aria-hidden="true">›</i>`}</span></summary>
    <div class="trkhd"><small>${top >= TRKN ? 'Tous les rangs sont ouverts.' : `Finis le rang ${top} pour ouvrir le ${top + 1}.`}</small></div>
    <div class="trkg" role="radiogroup" aria-label="Rang de difficulté">${TRK.map((m, i) => { const r = i + 1, lk = r > top, on = r === sel, dn = r <= (st.trvRw || 0);
      return `<button type="button" class="trkt${on ? ' on' : ''}${lk ? ' lk' : ''}${dn ? ' dn' : ''}" data-trks="${r}" role="radio" aria-checked="${on}" aria-label="Rang ${r}${lk ? ` (verrouillé : finis le rang ${r - 1})` : dn ? ' (terminé)' : ''}"><b>${lk ? '🔒' : r}</b><span aria-hidden="true">${lk ? r : m.ic}</span>${dn ? '<i aria-hidden="true">✓</i>' : ''}</button>`; }).join('')}</div>
    <p class="trklk small" hidden></p>${sel > 1 ? `<p class="trkst">Modificateurs actifs</p>${trvRkList(sel)}` : `<p class="trkl0">${TRK[0].ic} ${esc(TRK[0].d)}</p>`}</details>`; }
function trvRkBind(root, onPick){ root.querySelectorAll('[data-trks]').forEach(bt => bt.addEventListener('click', () => { const r = +bt.dataset.trks, top = trvRkTop();
  if (r > top) { const p = root.querySelector('.trklk'); if (p) { p.textContent = r === top + 1 ? `🔒 Finis la Traversée au rang ${top} pour ouvrir le rang ${r}.` : `🔒 Rang ${r} : les rangs s’ouvrent dans l’ordre (prochain : le ${top + 1}).`; p.hidden = false; } return; }
  st.trvSel = r; save(); onPick(r); })); }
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
function trvMap(sd, d, rk){ const Wt = Object.assign({}, TRV.w), xw = trvMods(rk).xw; if (xw) { Wt.x += xw; Wt.f = Math.max(10, Wt.f - xw); } /* rang « Terres hostiles » : des combats deviennent des élites */
  const R = seeded(hash(sd + ':tm' + d)), { rows:H, cols:W } = TRV, N = Array.from({ length:H }, () => Array(W).fill(null)), mk = (r, c) => N[r][c] ||= { t:'', nx:[], j:Math.round((R() - 0.5)*30)/100 };
  const st0 = [...Array(W).keys()]; for (let i = W - 1; i > 0; i--) { const k = Math.floor(R()*(i + 1)); [st0[i], st0[k]] = [st0[k], st0[i]]; }
  for (let p = 0; p < TRV.paths; p++) { let c = st0[p];
    for (let r = 0; r < H; r++) { const n = mk(r, c); if (r === H - 1) break;
      const ok = [c - 1, c, c + 1].filter(x => x >= 0 && x < W && !(x === c + 1 && N[r][c + 1] && N[r][c + 1].nx.includes(c)) && !(x === c - 1 && N[r][c - 1] && N[r][c - 1].nx.includes(c)));
      const x = ok[Math.floor(R()*ok.length)]; if (!n.nx.includes(x)) n.nx.push(x); c = x; } }
  const par = (r, c) => r ? N[r - 1].map((n, k) => n && n.nx.includes(c) ? k : -1).filter(k => k >= 0) : [];
  const wp = (ex) => { const ks = Object.keys(Wt).filter(k => !ex.has(k)); let s = ks.reduce((a, k) => a + Wt[k], 0)*R(); for (const k of ks) { s -= Wt[k]; if (s <= 0) return k; } return ks[0] || 'f'; };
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
function trvFoe(T, d, r, c, t){ const rk = trvRkOf(T), M = trvMods(rk), L = Math.max(1, Math.round(T.c.lvl*TRV.lv[d]*(t === 'x' ? TRV.lx : t === 'b' ? TRV.lb : 1))), f = expFoe0(T.sd + ':t' + d + ':' + r + ':' + c + (rk > 1 ? ':k' + rk : ''), 1, 0, L, trvNc(d, r, t) + M.nc + (t === 'x' ? M.xnc : 0) + (t === 'b' ? M.bnc : 0), d, 1);
  trvFoeK(f, rk, t === 'b'); trvMast(f, T.c); if (d === 0 && r === 0 && t !== 'b' && t !== 'x') for (const q of ['hp', 'str', 'mag']) if ((f[q] || 0) > 0) f[q] = Math.max(1, Math.round(f[q]*0.7)); /* 1er combat de la Traversée : −30 % (retour des agents : mort au 1er combat) */ if (t === 'b' || t === 'x') trvBoss(f, T, d, r, c, t); return f; }
/* 20/12 : boss et élites à mécanique — choisi de façon reproductible (graine de la course, jour, case) ; mêmes dessin et nom à chaque fois */
const trvBossId = (T, d, r, c, t) => { let h = 7; for (const ch of T.sd + ':' + d + ':' + r + ':' + c + t) h = (h*31 + ch.charCodeAt(0)) >>> 0; return t === 'b' ? BOSSL[(h + d) % BOSSL.length] : ELITEL[h % ELITEL.length]; };
/* 20/12 : habillage commun (Traversée solo, à deux, expéditions) : mécanique (__bs), nom, taille, teinte, aura ; hpMul = false pour les modes en équipe (PV déjà réglés) */
function bossDress(f, id, t, hpMul){ const D = t === 'b' ? BOSSD[id] : ELITED[id]; if (!D) return f; f.__bs = id; f.__bi = [D.ic, D.n, D.h]; { const V = BOSSV[id]; if (V) { f.__sz = V.sz; f.__au = V.au; f.__hn = V.hn || null; if (V.tint != null && t === 'b') f.look = Object.assign({}, f.look, { tint:V.tint }); } }
  if (hpMul !== false) { const m = D.hp*BOSSK.hp; f.hp = Math.max(1, Math.round(f.hp*m)); if (f.hpNow) f.hpNow = Math.round(f.hpNow*m); }
  if (D.pets) for (const pid of ['chien', 'panthere'].slice(0, D.pets)) if (SK[pid] && !f.sk.includes(pid)) f.sk.push(pid);
  f.name = t === 'b' ? D.n : D.n + ' · ' + f.name.replace(/^(Élite|Chef) · /, ''); return f; }
const bossIdOf = (seed, t) => { let h = 7; for (const ch of String(seed)) h = (h*31 + ch.charCodeAt(0)) >>> 0; return t === 'b' ? BOSSL[h % BOSSL.length] : ELITEL[h % ELITEL.length]; };
function trvBoss(f, T, d, r, c, t){ return bossDress(f, trvBossId(T, d, r, c, t), t); }
/* ---------- état de la course (st.trv) ---------- */
const trvMax = T => Math.max(1, maxHp(T.c));
const trvRuns = () => [st.trv].concat(st.trvP || []).filter(Boolean); /* toutes les Traversées en cours (une par cogneur) */
function trvSwitch(i){ const P = st.trvP || []; const T = P[i]; if (!T || busy) return; P.splice(i, 1); if (st.trv) P.push(st.trv); st.trv = T; save(); trvResume(); }
/* courses fantômes (cogneur disparu ou 3 jours déjà finis) : retirées avant tout test « déjà en cours » */
function trvPurge(){ const ok = T => T && T.nm && T.d < TRV.days && st.roster.some(b => b && b.name === T.nm); if (st.trv && !ok(st.trv)) st.trv = null; if (st.trvP) st.trvP = st.trvP.filter(ok); }
const trvRoster = T => st.roster.find(b => b && b.name === T.nm) || null;
const trvDayOpen = T => !TRV.gate || !T.dd || today() > T.dd;
function trvApplyRel(T, k){ const R = TRVR[k]; if (!R || T.rel.includes(k)) return; const m0 = trvMax(T); T.rel.push(k);
  if (k === 'phenix') { if (!T.c.sk.includes('phenix') && SK.phenix) { T.c.sk.push('phenix'); T.c.wp = {}; } else T.c.hp = Math.round(T.c.hp*1.15); }
  if (R.st) for (const q in R.st) if ((T.c[q] || 0) > 0) T.c[q] = Math.max(1, Math.round(T.c[q]*R.st[q]));
  if (k === 'tambour') T.c.trvT = 4; const m1 = trvMax(T); if (m1 > m0) T.hp += m1 - m0; T.hp = Math.min(T.hp, m1); }
/* 23/12 : tirages de la Traversée REPRODUCTIBLES par case (graine + position + rang d'appel) : recharger la page ne permet plus de retirer un pari. Compteur hors sauvegarde (variables de module). */
let TRVRK = '', TRVRN = 0; const trvR = T => { const k = T.sd + ':' + T.d + ':' + T.r + ':' + T.col; if (TRVRK !== k) { TRVRK = k; TRVRN = 0; } TRVRN++; const g = seeded(hash(k + ':' + TRVRN)); g(); return g(); };
const trvRelPick = (T, n = 1) => { const P = Object.keys(TRVR).filter(k => !T.rel.includes(k)); for (let i = P.length - 1; i > 0; i--) { const j = Math.floor(trvR(T)*(i + 1)); [P[i], P[j]] = [P[j], P[i]]; } return P.slice(0, n); };
/* 17/12 : CLASSES / LIBRE (comme l'expédition) : offres orientées par la classe (expOffs, js/80) ; en solo, pas de carte de soutien
   (XSUP : faites pour la mêlée d'équipe, le duel solo ne les lit pas) ; une 4e carte avec la Carte du cartographe */
const trvPetOk = (c, x) => x && !(typeof petFullFor === 'function' && petFullFor(c, x));
function trvOffsC(c, four, sup){ const L = (typeof expOffs === 'function' ? expOffs(c, sup) : (levelChoices(c, 3) || []).filter(x => trvPetOk(c, x))) || [];
  if (four && L.length) { const K = JSON.stringify; let ex = []; /* 21/12 : la 4ᵉ carte passe par les MÊMES filtres de classe (expOffs) : avant, levelChoices brut = sorts de feu/givre chez un Tank */ if (typeof expOffs === 'function') { for (let t = 0; t < 4 && !ex.length; t++) ex = (expOffs(c, false) || []).filter(x => trvPetOk(c, x) && !L.some(y => K(y) === K(x))); } else ex = (levelChoices(c, 6) || []).filter(x => trvPetOk(c, x) && !L.some(y => K(y) === K(x))); if (ex.length) L.push(ex[0]); } return L; }
/* solo : l'orientation des offres par la classe ne joue qu'une fois sur quatre (TRV.xo) : avec des PV qui ne remontent pas, les passifs défensifs du Tank (Peau de pierre, Colosse) écrasaient tout, et le Mage croulait sous les sorts */
const trvOffs = T => { try { const c = T.c, x = c.__xc; if (x && trvR(T) >= TRV.xo) { c.__xc = undefined; try { return trvOffsC(c, trvHas('carte'), false); } finally { c.__xc = x; } } return trvOffsC(c, trvHas('carte'), false); } catch (e) { console.warn('offres de Traversée', e); return []; } };
/* carte clé du style, proposée dans la 1re carte de départ ; en solo, une carte de soutien est remplacée par son équivalent de duel */
const TRVKS = { soin:'potion', sgroupe:'potion', provoc:'contre', defi:'acro', hymne:'hargne', beni:'hargne', malediction:'poison', nova:'feu', neant:'ombre' };
function trvKeyIn(c, L, sup){ if (sup) return typeof xcKeyIn === 'function' ? xcKeyIn(c, L, sup) : L; const S = typeof xcCS === 'function' ? xcCS(c)[1] : null; let K = S && S.key; if (!K || !L.length) return L; if (XSUP[K]) K = TRVKS[K];
  if (!K || !SK[K] || c.sk.includes(K) || L.some(o => o && o.id === K)) return L; let ok = true; try { ok = !blocked(c, K); } catch (_) {} if (ok) L[0] = { t:'sk', id:K }; return L; }
const trvClsTag = (x, race) => !x ? '' : x === '-' ? '<span class="xrole xcls trvcl" style="--xr:#e6b84a">🎲 Libre</span>' : typeof xcTag === 'function' ? xcTag(x, race).replace('class="xrole xcls"', 'class="xrole xcls trvcl"') : '';
/* en solo, le profil de stats du style compte à moitié (TRV.xk) : les PV qui ne remontent pas d'un combat à l'autre rendaient le Tank (PV +40 %) écrasant (96 % de courses finies contre 67 % en Libre, niv. 15) */
/* 31/12 : PROTOTYPE (éteint) : la Traversée solo se joue avec le VRAI cogneur (stats, points, équipement, armes) sans ses cartes de sort/passif/familier ; la classe ne change ni ses stats ni ses armes ; aucun calibrage sur l'équipement (un cogneur nu échoue : voulu) */
const TRVREAL = { on:true, rc:{ squelette:2, orc:3, golem:1.6, elem:2.6 }, mk:0.3, t:[[15, 2], [30, 2], [40, 3], [60, 5], [90, 3]], drop:['rivals', 'lt', 'ar', 'lp', 'pending', 'last', 'rj', 'hpNow', 'sa', 'pq', 'sq', 'cl', 'cx', 'ssrc', 'lives', 'tw', 'atk', 'rvs', 'trvRc'] };
const trvRealK = L => { const T = TRVREAL.t; if (L <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (L <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1])*(L - T[i - 1][0])/(T[i][0] - T[i - 1][0]); return T.at(-1)[1]; }; /* facteur de difficulté des monstres selon le niveau (mesuré : mêlée équipée ≈ 45 %) */
function trvReal(b, name){ const c = JSON.parse(JSON.stringify(b)); for (const k of TRVREAL.drop) delete c[k]; c.name = name || b.name; c.sk = c.sk.filter(k => SK[k] && (SK[k].inn || k === 'e_orbe' || isWpn(k))); c.__xp = 1; c.__rl = 1; return c; }
function trvXc(c, x, k = TRV.xk){ const q0 = {}; for (const q of ['hp', 'str', 'agi', 'spd', 'mag']) q0[q] = c[q]; const sk0 = c.__rl ? c.sk.slice() : null, wp0 = c.__rl ? c.wp : null; xcApply(c, x); if (c.__rl) { for (const q in q0) c[q] = q0[q]; c.sk = sk0; c.wp = wp0; return c; } if (k !== 1) for (const q in q0) if ((q0[q] || 0) > 0) c[q] = Math.max(1, Math.round(q0[q] + (c[q] - q0[q])*k)); return c; }
const trvCls = x => typeof XCLS !== 'undefined' && x && x !== '-' && !!XCLS[xcK(x)];
/* une carte (de niveau ou de soutien) prête à être cliquée : data-tro */
const trvCardH = (c, o, j) => o && o.t === 'xs' && typeof xsCardHtml === 'function' ? xsCardHtml(c, o, j).replace('data-xp="', 'data-tro="') : cardHtml(c, o, j).replace('data-o="', 'data-tro="');
const trvCards = T => T.c.sk.filter(id => SK[id] && !SK[id].inn).length;
function trvStart(b, rk, xc){
  if (!b || busy) return; if (!trvRaceOk(raceOf(b))) { toast(`🔒 La Traversée de cette race s’ouvre au niveau d’entraîneur ${trvRaceLvl(raceOf(b))}.`); return; } trvPurge(); { const T0 = trvRuns().find(T => T.nm === b.name); if (T0) { toast(b.name + ' avait une Traversée en cours : on la reprend.'); if (T0 === st.trv) trvResume(); else trvSwitch((st.trvP || []).indexOf(T0)); return; } } rk = Math.min(trvRkTop(), trvRkC(rk || trvRkSelG())); if (!atkUse('t', b, TRV.cost)) { toast(atkNo('t', b)); return; }
  if (st.trv) { (st.trvP ||= []).push(st.trv); st.trv = null; } /* 17/12 : une Traversée par cogneur : l'en-cours est mise de côté */
  const sd = fSeed(), c = expSeed(sd, ':tc', () => TRVREAL.on ? trvReal(b) : expBlank(b.name, b.look, b.lvl)), cl = trvCls(xc); if (/^mage:pyro/.test(String(xc || ''))) c.__emb = { n:0 }; /* 20/12 : braise persistante (Pyromane) */ if (cl) { trvXc(c, xc); if (typeof xcxMasterB === 'function') xcxMasterB(c, xc, b); }
  st.trv = { v:1, sd, nm:b.name, c, hp:0, ec:0, rel:[], rk, xc:cl ? xcN(xc, raceOf(c)) : xc === '-' ? '-' : undefined, lv:trvLives(rk), d:0, r:-1, col:-1, path:[], map:trvMap(sd, 0, rk), ev:xc === '-' && !TRVREAL.on ? { k:'wpn', h:0 } : { k:'start', n:trvSt0(rk) }, won:0, el:0, t0:Date.now(), dd:null, mx:0 };
  st.trv.hp = trvMax(st.trv); save(); trvResume();
}
function trvResume(){ const T = st.trv; if (!T) return; if (!trvRoster(T)) { trvEnd('gone'); return; } const ev = T.ev;
  if (ev && ev.k === 'wpn') { const nx = () => { T.ev = ev.h === 0 && handsUsed(T.c) === 1 ? { k:'wpn', h:1 } : { k:'start', n:trvSt0(T.rk) }; save(); trvResume(); }, O = ev.offs || expWOffs(T.c, ev.h); if (!O.length) return nx();
    return trvPickCard(ev.h ? '🧭 Départ · ta 2ᵉ main' : '🧭 Départ · choisis ton arme', ev.h ? `Ton arme tient d’une main : une 2ᵉ arme ou un bouclier pour <b>${esc(T.c.name)}</b>.` : `🎲 Libre : <b>${esc(T.c.name)}</b> garde ses stats d’origine et choisit son arme.`, nx, false, O); }
  if (ev && ev.k === 'start' && !ev.offs && ev.n === trvSt0(T.rk) && T.xc && T.xc !== '-') { ev.offs = trvKeyIn(T.c, trvOffs(T), false); save(); }
  if (ev && ev.k === 'start') return trvPickCard('🧭 Départ', `${(() => { try { const c = T.c, m = c.__xf ? (Math.max(1, Math.min(10, c.__xl || 1)) - 1)/9 : ((Math.max(1, Math.min(10, c.__xl || 1)) - 1)/9 + (Math.max(1, Math.min(5, c.__xsn || 1)) - 1)/4)/2, pc = Math.round(100*(c.__rl ? TRVREAL.mk : TRVM.k)*(1 - m)); return pc >= 8 ? `<span class="trvwarn">⚠️ Maîtrise de classe basse : monstres <b>+${pc} %</b>. Ils s’affaiblissent à mesure que ta classe monte.</span><br>` : ''; } catch (_) { return ''; } })()}<b>${esc(T.c.name)}</b> ${TRVREAL.on ? 'garde ses stats, son équipement et ses armes, mais <b>sans tes cartes</b> (sorts, passifs, familiers) : il les gagne en route.' : 'repart de zéro : les stats de son niveau, sans carte ni équipement.'} Carte ${trvSt0(T.rk) - ev.n + 1}/${trvSt0(T.rk)}.`, () => { ev.n--; if (ev.n <= 0) T.ev = null; save(); trvResume(); }, false);
  if (ev && ev.k === 'reward') return trvReward();
  if (ev && ev.k === 'event') return trvEvent();
  if (ev && ev.k === 'shop') return trvShop();
  if (ev && ev.k === 'camp') return trvCamp();
  if (ev && ev.k === 'chest') return trvChest();
  trvOpen();
}
/* ---------- écran de la carte ---------- */
function trvHead(T){ const mx = trvMax(T), p = Math.max(0, Math.min(1, T.hp/mx)), D = TRVD[T.d];
  return `<div class="trvh"><div class="trvt"><span class="trvd" aria-hidden="true">${D.ic}</span><span><b>Carte ${T.d + 1}/${TRV.days} · ${D.n}</b><small>${esc(T.c.name)} · niv. ${T.c.lvl} · ${trvCards(T)} cartes</small>${trvClsTag(T.xc, raceOf(T.c))}</span></div>
    <div class="trvst"><span class="trvhp" title="Points de vie"><i style="width:${Math.round(p*100)}%;background:${p > 0.5 ? 'var(--ok)' : p > 0.25 ? 'var(--gold)' : 'var(--hit)'}"></i><b>❤️ ${Math.round(T.hp)}/${mx}</b></span><span class="trvpl" title="Écus">🪙 ${T.ec}</span><span class="trvpl" title="Vies de Traversée">${'💗'.repeat(T.lv)}<span class="dim">${'·'.repeat(Math.max(0, trvLives(T.rk) - T.lv))}</span></span>${trvRkPill(T.rk)}</div>
    ${T.rel.length ? `<div class="trvrel">${T.rel.map(k => `<button type="button" class="trvri" data-trr="${k}" aria-label="${esc(TRVR[k].n)}">${TRVR[k].ic}</button>`).join('')}</div>` : ''}<div class="trvtip small" hidden></div></div>`; }
const trvNext = T => T.r < 0 ? T.map[0].map((n, c) => n ? c : -1).filter(c => c >= 0) : T.r >= TRV.rows - 1 ? [] : T.map[T.r][T.col].nx.slice();
/* ---------- carte : paysage dessiné par jour, chemins courbes, médaillons ---------- */
const TRVG = { RH:88, top:132, bot:78, span:91, jx:0.3, st:9 };
const TRVBI = [ // palettes : la Lande (dorée), les Gorges (ocre), le Pic (enneigé)
  { sky:['#2a1c34', '#5b3a3a', '#8a6334'], far:['#4b3448', '#3b2a3a'], hill:['#7a6530', '#6a5626', '#5a481f', '#4a3b19', '#3c3015'], gr:'#a08c44', tr:['#4f6a2b', '#5f7e33', '#3b5020'], wa:'#3f7486', wl:'#a6d6df', rk:'#7c705c', fog:'#ffe2a0', lair:'#24161c' },
  { sky:['#22141a', '#4e2a22', '#7a4628'], far:['#5a3426', '#43271d'], hill:['#8a5636', '#7a4a2e', '#683f27', '#563320', '#45291a'], gr:'#a07a48', tr:['#6a5a2c', '#7c6a34', '#4e4220'], wa:'#3a6a78', wl:'#94c8d6', rk:'#9a7656', fog:'#ffc49a', lair:'#1e1012' },
  { sky:['#0f1626', '#1f2c46', '#3a4c6c'], far:['#5a6e8e', '#44577a'], hill:['#5a6f8c', '#4c607c', '#41536d', '#36465e', '#2b394f'], gr:'#9fb3cc', tr:['#24433f', '#2f554f', '#1a322f'], wa:'#7fb0d8', wl:'#e6f4ff', rk:'#96a4b8', fog:'#d8ebff', lair:'#121a2a', snow:1 }];
const trvXp = (c, j) => (100 - TRVG.span)/2 + ((c + 0.5 + (j || 0)*TRVG.jx)/TRV.cols)*TRVG.span;
const trvYp = (r, c, j) => TRVG.top + (TRV.rows - 1 - r)*TRVG.RH + TRVG.RH/2 + (c % 2 ? TRVG.st : -TRVG.st) + (j || 0)*16;
const trvHgt = () => TRVG.top + TRV.rows*TRVG.RH + TRVG.bot;
const TRVBY = 60; // gardien
const trvPoly = (n, R, r, rot = -Math.PI/2) => { const p = []; for (let i = 0; i < n*(r ? 2 : 1); i++) { const a = rot + i*Math.PI/(r ? n : n/2), q = r && i % 2 ? r : R; p.push(`${(30 + Math.cos(a)*q).toFixed(1)},${(30 + Math.sin(a)*q).toFixed(1)}`); } return `M${p.join('L')}Z`; };
const TRVSH = { f:'M30 3a27 27 0 1 0 .01 0Z', x:trvPoly(12, 29.5, 23), t:'M13 5h34a8 8 0 0 1 8 8v34a8 8 0 0 1-8 8H13a8 8 0 0 1-8-8V13a8 8 0 0 1 8-8Z', e:'M30 1.5 58.5 30 30 58.5 1.5 30Z', s:trvPoly(6, 29), c:'M30 2C38 13 55 22 55 37a25 21 0 0 1-50 0C5 22 22 13 30 2Z', b:trvPoly(16, 29.5, 25) };
const trvFrame = t => { const d = TRVSH[t] || TRVSH.f, sc = k => `transform="translate(30 30) scale(${k}) translate(-30 -30)"`;
  return `<svg class="trvf" viewBox="-3 -3 66 68" aria-hidden="true"><path d="${d}" transform="translate(0 3)" fill="#000" opacity=".45"/><path d="${d}" fill="#140b07" stroke="#140b07" stroke-width="4" stroke-linejoin="round"/><path class="rg" d="${d}"/><path d="${d}" ${sc(0.97)} fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/><path class="in" d="${d}" ${sc(0.76)}/><path d="${d}" ${sc(0.76)} fill="none" stroke="#000" stroke-opacity=".5" stroke-width="2"/><ellipse cx="30" cy="19" rx="13" ry="6" fill="#fff" opacity=".13"/></svg>`; };
function trvMapHtml(T){ const { rows:H, cols:W } = TRV, hgt = trvHgt(), nx = new Set(trvNext(T)), bossAv = T.r === H - 1, vis = new Set(T.path.map(([r, c]) => r + ':' + c)), ini = T.pin || esc((T.c.name || '?').trim().charAt(0).toUpperCase());
  let B = ''; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const n = T.map[r][c]; if (!n) continue; const [ic, nm, col] = TRVN[n.t], here = T.r === r && T.col === c, av = (T.r + 1 === r && nx.has(c)) || (T.r < 0 && r === 0), cl = here ? 'here' : vis.has(r + ':' + c) ? 'vis' : av ? 'av' : r <= T.r ? 'past' : '';
    B += `<button type="button" class="trvn t-${n.t} ${cl}" style="left:${trvXp(c, n.j).toFixed(2)}%;top:${trvYp(r, c, n.j).toFixed(1)}px;--nc:${col}" ${av ? `data-trn="${r}:${c}"` : 'tabindex="-1" aria-disabled="true"'} aria-label="${nm}, étage ${r + 1}${here ? ' (tu es ici)' : av ? ' (accessible)' : ''}">${trvFrame(n.t)}<span class="ti" aria-hidden="true">${ic}</span>${here ? `<i class="trvme" aria-hidden="true">${ini}</i>` : ''}</button>`; }
  B += `<button type="button" class="trvn boss t-b ${bossAv ? 'av' : ''}" style="left:50%;top:${TRVBY}px;--nc:${TRVN.b[2]}" ${bossAv ? 'data-trn="b"' : 'tabindex="-1" aria-disabled="true"'} aria-label="${esc(TRVD[T.d].g)}${bossAv ? ' (accessible)' : ''}">${trvFrame('b')}<span class="ti" aria-hidden="true">👑</span><small>${esc(TRVD[T.d].g)}</small></button>`;
  B += `<div class="trvcamp" style="top:${hgt - 40}px" aria-hidden="true"><small>Départ</small>${T.r < 0 ? `<i class="trvme">${ini}</i>` : ''}</div>`;
  return `<div class="trvmap" data-bi="${T.d % 3}" style="height:${hgt}px"><svg class="trvdec" aria-hidden="true" preserveAspectRatio="none"></svg>${B}</div>`; }
/* décor : dessiné après l'ouverture, à la largeur réelle (pas de déformation) ; tirages propres (jamais Math.random) */
function trvDecSvg(T, w){ const H = TRV.rows, W = TRV.cols, h = trvHgt(), P = TRVBI[T.d % 3], R = seeded(hash(T.sd + ':dec' + T.d)), rn = (a, b) => a + (b - a)*R(), f = v => v.toFixed(1);
  const nodes = []; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const n = T.map[r][c]; if (n) nodes.push({ r, c, n, x:trvXp(c, n.j)/100*w, y:trvYp(r, c, n.j) }); }
  const at = (r, c) => nodes.find(o => o.r === r && o.c === c), bx = w/2, cy = h - 40, vis = new Set(T.path.map(([r, c]) => r + ':' + c)), nxs = new Set(trvNext(T));
  // segments (pour les chemins et pour écarter le décor)
  const segs = []; for (const o of nodes) { if (o.r === H - 1) segs.push([o, { x:bx, y:TRVBY }, vis.has(o.r + ':' + o.c) ? 'on' : T.r === H - 1 && T.r === o.r && T.col === o.c ? 'nx' : '']);
    else for (const k of o.n.nx) { const m = at(o.r + 1, k), on = vis.has(o.r + ':' + o.c) && vis.has(m.r + ':' + m.c), nx = T.r === o.r && T.col === o.c && nxs.has(k); segs.push([o, m, on ? 'on' : nx ? 'nx' : '']); } }
  for (const o of nodes) if (o.r === 0) segs.push([{ x:bx, y:cy }, o, vis.has('0:' + o.c) ? 'on' : T.r < 0 ? 'nx' : 'st']);
  const curve = (a, b) => { const m = (a.y - b.y)*0.5; return `M${f(a.x)} ${f(a.y)}C${f(a.x)} ${f(a.y - m)} ${f(b.x)} ${f(b.y + m)} ${f(b.x)} ${f(b.y)}`; };
  const dseg = (px, py, a, b) => { const vx = b.x - a.x, vy = b.y - a.y, L = vx*vx + vy*vy || 1, t = Math.max(0, Math.min(1, ((px - a.x)*vx + (py - a.y)*vy)/L)); return Math.hypot(px - a.x - t*vx, py - a.y - t*vy); };
  const free = (x, y, rn0) => x > 6 && x < w - 6 && nodes.every(o => Math.hypot(o.x - x, o.y - y) > 34 + rn0) && Math.hypot(bx - x, TRVBY - y) > 60 + rn0 && Math.hypot(bx - x, cy - y) > 44 && segs.every(([a, b]) => dseg(x, y, a, b) > 13 + rn0*0.5);
  let s = `<defs><linearGradient id="trvSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[0]}"/><stop offset="${f(70/h)}" stop-color="${P.sky[1]}"/><stop offset="${f(125/h)}" stop-color="${P.sky[2]}"/><stop offset="${f(150/h)}" stop-color="${P.hill[0]}"/><stop offset="1" stop-color="${P.hill[4]}"/></linearGradient>
    <radialGradient id="trvVig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>
    <radialGradient id="trvGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${P.fog}" stop-opacity=".45"/><stop offset="1" stop-color="${P.fog}" stop-opacity="0"/></radialGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#trvSky)"/>`;
  // astre + nuages
  s += `<circle cx="${f(w*0.82)}" cy="34" r="46" fill="url(#trvGlow)"/><circle cx="${f(w*0.82)}" cy="34" r="${P.snow ? 9 : 12}" fill="${P.snow ? '#eef4ff' : '#ffe6a8'}" opacity=".85"/>`;
  for (let i = 0; i < 4; i++) { const x = rn(0, w), y = rn(14, 70), k = rn(0.7, 1.3); s += `<g opacity="${f(rn(0.06, 0.13))}" fill="#fff"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(30*k)}" ry="${f(7*k)}"/><ellipse cx="${f(x + 14*k)}" cy="${f(y - 5*k)}" rx="${f(16*k)}" ry="${f(7*k)}"/></g>`; }
  // chaînes lointaines
  const ridge = (y0, amp, n, col, snow) => { let d = `M0 ${h}L0 ${f(y0)}`, pk = []; for (let i = 0; i <= n; i++) { const x = w*i/n, y = y0 - (i % 2 ? rn(amp*0.5, amp) : rn(0, amp*0.3)); d += `L${f(x)} ${f(y)}`; if (i % 2) pk.push([x, y]); } d += `L${w} ${h}Z`; let o = `<path d="${d}" fill="${col}"/>`;
    if (snow) for (const [x, y] of pk) o += `<path d="M${f(x)} ${f(y)}l${f(-amp*0.18)} ${f(amp*0.22)}l${f(amp*0.08)} -3l${f(amp*0.1)} 4l${f(amp*0.1)} -4l${f(amp*0.08)} ${f(amp*0.2)}Z" fill="#eef5ff" opacity=".85"/>`; return o; };
  s += ridge(112, T.d === 0 ? 26 : 54, T.d === 0 ? 8 : 10, P.far[0], P.snow) + ridge(126, T.d === 0 ? 18 : 34, 12, P.far[1], P.snow);
  // repaire du gardien, derrière le médaillon
  const L = P.lair, win = '#ffcf6a'; let lair = '';
  if (T.d % 3 === 0) lair = `<rect x="-30" y="-36" width="60" height="44" fill="${L}"/><rect x="-46" y="-58" width="18" height="66" fill="${L}"/><rect x="28" y="-58" width="18" height="66" fill="${L}"/><path d="M-49-58 -37-80 -25-58ZM25-58 37-80 49-58Z" fill="${L}"/><path d="M-30-36v-6h7v6h6v-6h7v6h6v-6h7v6h6v-6h7v6h6v-6h7v6" fill="${L}"/><path d="M-10 8v-16a10 10 0 0 1 20 0v16Z" fill="#0b0608"/><rect x="-40" y="-44" width="5" height="8" rx="2.5" fill="${win}"/><rect x="35" y="-44" width="5" height="8" rx="2.5" fill="${win}"/><path d="M37-80v-12l10 4-10 4" fill="#c58bff"/>`;
  else if (T.d % 3 === 1) lair = `<path d="M-78 10-70-40-58-62-40-70-30-50-26 10ZM78 10 70-36 60-64 42-72 30-52 26 10Z" fill="${L}"/><path d="M-30-50Q0-86 30-52L26 10H-26Z" fill="${L}"/><path d="M-16 10V-14a16 16 0 0 1 32 0V10Z" fill="#090405"/><circle cx="-24" cy="-12" r="3.5" fill="${win}"/><circle cx="24" cy="-12" r="3.5" fill="${win}"/><path d="M-24-20q-4 6 0 8 4-2 0-8M24-20q-4 6 0 8 4-2 0-8" fill="#ff9a3c"/>`;
  else lair = `<path d="M-90 12-30-56-14-46 0-70 14-46 30-56 90 12Z" fill="${L}"/><path d="M-14-46 0-70 14-46 6-50 0-44-6-50Z" fill="#eef5ff" opacity=".9"/><rect x="-6" y="-88" width="12" height="26" fill="${L}"/><path d="M-10-88 0-102 10-88Z" fill="${L}"/><rect x="-2" y="-82" width="4" height="7" rx="2" fill="#9fe0ff"/>`;
  s += `<g transform="translate(${f(bx)} ${TRVBY + 34})" opacity=".92">${lair}</g>`;
  // brume sous le repaire
  s += `<ellipse cx="${f(bx)}" cy="${TRVBY + 46}" rx="${f(w*0.55)}" ry="16" fill="${P.fog}" opacity=".08"/>`;
  // collines en couches (de loin à près)
  const band = (y0, amp, col, op) => { const n = 5, p = []; for (let i = 0; i <= n; i++) p.push([w*i/n, y0 + rn(-amp, amp)]); let d = `M0 ${h}L${f(p[0][0])} ${f(p[0][1])}`; for (let i = 1; i < p.length; i++) { const mx = (p[i - 1][0] + p[i][0])/2, my = (p[i - 1][1] + p[i][1])/2; d += `Q${f(p[i - 1][0])} ${f(p[i - 1][1])} ${f(mx)} ${f(my)}`; } d += `L${w} ${f(p[n][1])}L${w} ${h}Z`; return `<path d="${d}" fill="${col}" opacity="${op}"/>`; };
  for (let i = 0, y = 150; y < h - 60; i++, y += rn(120, 170)) s += band(y, 22, P.hill[Math.min(4, i + 1)], 0.9);
  // falaises des Gorges
  if (T.d % 3 === 1) for (const sd of [0, 1]) { let d = sd ? `M${w} 130` : 'M0 130', y = 130; while (y < h) { y += rn(30, 60); const x = rn(w*0.02, w*0.075); d += `L${f(sd ? w - x : x)} ${f(Math.min(h, y))}`; } d += sd ? `L${w} ${h}Z` : `L0 ${h}Z`; s += `<path d="${d}" fill="${P.rk}" opacity=".55"/><path d="${d}" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/>`; }
  // rivière (Lande, Gorges) ou lacs gelés (Pic)
  if (!P.snow) { const ph = rn(0, 6), side = R() < 0.5 ? 0.16 : 0.84; let d = ''; for (let y = 140; y <= h + 10; y += 14) { const x = w*(side + 0.08*Math.sin(y/70 + ph)); d += (d ? 'L' : 'M') + f(x) + ' ' + f(y); }
    s += `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${P.wa}" stroke-width="11" stroke-linecap="round" opacity=".9"/><path d="${d}" fill="none" stroke="${P.wl}" stroke-width="1.6" stroke-dasharray="6 14" opacity=".55"/>`; }
  else for (let i = 0, k = 0; i < 40 && k < 3; i++) { const x = rn(w*0.1, w*0.9), y = rn(200, h - 90), rx = rn(22, 34); if (!free(x, y, rx*0.6)) continue; k++; s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(rx*0.38)}" fill="${P.wa}" opacity=".55"/><ellipse cx="${f(x - rx*0.2)}" cy="${f(y - 2)}" rx="${f(rx*0.5)}" ry="${f(rx*0.12)}" fill="${P.wl}" opacity=".5"/>`; }
  // éléments de décor, du fond vers l'avant
  const props = []; const tries = Math.round(w*h/900);
  for (let i = 0; i < tries && props.length < w*h/3200; i++) { const x = rn(0, w), y = rn(150, h - 14), k = rn(0.75, 1.25); if (free(x, y, 10*k)) props.push([x, y, k, R()]); }
  props.sort((a, b) => a[1] - b[1]);
  const tree = (k, q) => P.snow ? `<ellipse cy="1" rx="${f(9*k)}" ry="${f(2.6*k)}" fill="#000" opacity=".25"/><rect x="-1.4" y="-6" width="2.8" height="7" fill="#2a1a10"/><path d="M0 ${f(-28*k)} ${f(-7*k)} ${f(-14*k)}H${f(7*k)}ZM0 ${f(-22*k)} ${f(-9*k)} ${f(-6*k)}H${f(9*k)}Z" fill="${P.tr[q < 0.5 ? 0 : 1]}"/><path d="M0 ${f(-28*k)} ${f(-3.5*k)} ${f(-21*k)}H${f(3.5*k)}Z" fill="#eef5ff" opacity=".9"/><path d="M${f(-9*k)} ${f(-6*k)}H${f(9*k)}L${f(6*k)} ${f(-9*k)}H${f(-6*k)}Z" fill="#eef5ff" opacity=".7"/>`
      : `<ellipse cy="1" rx="${f(10*k)}" ry="${f(3*k)}" fill="#000" opacity=".25"/><rect x="-1.5" y="${f(-9*k)}" width="3" height="${f(10*k)}" fill="#3a2614"/><circle cy="${f(-15*k)}" r="${f(8.5*k)}" fill="${P.tr[2]}"/><circle cx="${f(-4.5*k)}" cy="${f(-12*k)}" r="${f(6*k)}" fill="${P.tr[0]}"/><circle cx="${f(4.5*k)}" cy="${f(-13*k)}" r="${f(6.5*k)}" fill="${P.tr[1]}"/><circle cx="${f(-2*k)}" cy="${f(-19*k)}" r="${f(3.5*k)}" fill="#fff" opacity=".14"/>`;
  const rock = (k) => `<ellipse cy="1" rx="${f(9*k)}" ry="${f(2.4*k)}" fill="#000" opacity=".25"/><path d="M${f(-8*k)} 0 ${f(-6*k)} ${f(-7*k)} ${f(-1*k)} ${f(-10*k)} ${f(6*k)} ${f(-7*k)} ${f(8*k)} 0Z" fill="${P.rk}"/><path d="M${f(-6*k)} ${f(-7*k)} ${f(-1*k)} ${f(-10*k)} ${f(3*k)} ${f(-8*k)} ${f(-2*k)} ${f(-6*k)}Z" fill="#fff" opacity="${P.snow ? '.7' : '.18'}"/>`;
  const tuft = (k) => `<path d="M${f(-4*k)} 0q1-5-1-8M0 0q0-6 1-10M${f(4*k)} 0q-1-5 1-7" stroke="${P.gr}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".8"/>`;
  const dead = (k) => `<path d="M0 0V${f(-16*k)}M0 ${f(-9*k)}l${f(-6*k)} ${f(-6*k)}M0 ${f(-12*k)}l${f(5*k)} ${f(-5*k)}" stroke="#3a2418" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const stones = (k) => `<rect x="${f(-7*k)}" y="${f(-13*k)}" width="${f(5*k)}" height="${f(13*k)}" rx="2" fill="${P.rk}"/><rect x="${f(2*k)}" y="${f(-10*k)}" width="${f(5*k)}" height="${f(10*k)}" rx="2" fill="${P.rk}" opacity=".85"/>`;
  const flowers = () => { let o = ''; for (let i = 0; i < 4; i++) o += `<circle cx="${f(rn(-6, 6))}" cy="${f(rn(-4, 0))}" r="1.3" fill="${['#ffd86b', '#ff9ac1', '#f4f1e8', '#c9a2ff'][i]}"/>`; return o; };
  for (const [x, y, k, q] of props) { const kind = T.d % 3 === 0 ? (q < 0.42 ? tree : q < 0.7 ? tuft : q < 0.85 ? flowers : q < 0.93 ? rock : stones) : T.d % 3 === 1 ? (q < 0.4 ? rock : q < 0.6 ? dead : q < 0.85 ? tuft : tree) : (q < 0.55 ? tree : q < 0.85 ? rock : tuft);
    s += `<g transform="translate(${f(x)} ${f(y)})">${kind(k, q)}</g>`; }
  // brume
  for (let i = 0; i < 3; i++) s += `<ellipse cx="${f(rn(0, w))}" cy="${f(rn(220, h - 60))}" rx="${f(rn(w*0.35, w*0.6))}" ry="${f(rn(10, 18))}" fill="${P.fog}" opacity=".06"/>`;
  // camp de départ
  s += `<g transform="translate(${f(bx)} ${cy})"><ellipse cy="10" rx="34" ry="7" fill="#000" opacity=".3"/><path d="M-26 8-10-16 6 8Z" fill="#b9874f"/><path d="M-10-16-4 8H6Z" fill="#8a5f34"/><path d="M-12 8-10-4-8 8Z" fill="#2a1a10"/><circle cx="18" cy="6" r="9" fill="#ff9a3c" opacity=".18"/><path d="M14 8q4-12 4-6 2-6 4 6Z" fill="#ff9a3c"/><path d="M16 8q2-7 2-3 1-3 2 3Z" fill="#ffe08a"/></g>`;
  // chemins : sous-trait, pointillés, parcouru en or, prochaines étapes animées
  let pu = '', po = ''; for (const [a, b, k] of segs) { const d = curve(a, b); pu += `<path d="${d}"/>`; po += `<path d="${d}" class="${k}"/>`; }
  s += `<g class="trvpu">${pu}</g><g class="trvpo">${po}</g>`;
  // cadre de carte
  s += `<rect width="${w}" height="${h}" fill="url(#trvVig)"/><rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="10" fill="none" stroke="#f1d9a0" stroke-opacity=".28" stroke-width="1.4"/><rect x="8" y="8" width="${w - 16}" height="${h - 16}" rx="7" fill="none" stroke="#f1d9a0" stroke-opacity=".14" stroke-dasharray="2 5"/>`;
  // rose des vents
  s += `<g transform="translate(${w - 30} ${h - 30})" opacity=".55"><circle r="13" fill="none" stroke="#f1d9a0" stroke-width="1"/><path d="M0-17 3-3 0 0-3-3ZM0 17-3 3 0 0 3 3Z" fill="#f1d9a0"/><path d="M-17 0-3 3 0 0-3-3ZM17 0 3-3 0 0 3 3Z" fill="#f1d9a0" opacity=".6"/><text y="-20" text-anchor="middle" font-size="8" font-weight="800" fill="#f1d9a0">N</text></g>`;
  if (P.snow) { let sn = ''; for (let i = 0; i < Math.round(w*h/2600); i++) sn += `<circle cx="${f(rn(0, w))}" cy="${f(rn(0, h))}" r="${f(rn(0.6, 1.8))}"/>`; s += `<g class="trvsn" fill="#fff" opacity=".55">${sn}</g>`; }
  return s; }
function trvDecor(root, T){ const m = root.querySelector('.trvmap'), sv = m && m.querySelector('.trvdec'); if (!sv) return;
  const draw = () => { const w = Math.round(m.clientWidth); if (!w || w === m._w) return; m._w = w; sv.setAttribute('viewBox', `0 0 ${w} ${trvHgt()}`); sv.innerHTML = trvDecSvg(T, w); };
  draw(); if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (!m.isConnected) { ro.disconnect(); return; } draw(); }); ro.observe(m); } }
const trvLegend = () => `<div class="trvleg">${'fxtescb'.split('').map(k => `<span style="--nc:${TRVN[k][2]}"><i aria-hidden="true">${TRVN[k][0]}</i>${TRVN[k][1]}</span>`).join('')}</div>`;
function trvOpen(){ const T = st.trv; if (!T) return; const open = trvDayOpen(T);
  openOv(`<div class="trvw"><h2 id="ovt" class="trvtt">🧭 La Traversée</h2>${trvHead(T)}${open ? '' : `<p class="trvwait">🌙 ${esc(T.c.name)} campe pour la nuit. <b>La carte ${T.d + 1} s’ouvre demain.</b></p>`}<div class="trvsc">${trvMapHtml(T)}</div>${trvLegend()}
    <div class="row trvft"><button type="button" id="trvab" class="trvab">Abandonner</button><button type="button" class="go" id="trvx">← Retour</button></div></div>`, { esc:() => { closeOv(); try { openHome('donjons'); } catch (_) { refresh(); } } });
  trvRelBind(ovc); trvDecor(ovc, T);
  const sc = ovc.querySelector('.trvsc'), a = ovc.querySelector('.trvn.here') || ovc.querySelector('.trvn.av'); if (sc && a) requestAnimationFrame(() => { sc.scrollTop = Math.max(0, a.offsetTop - sc.clientHeight*0.6); });
  ovc.querySelectorAll('[data-trn]').forEach(bt => bt.addEventListener('click', () => { if (busy) return; if (!trvDayOpen(T)) { toast(`La carte ${T.d + 1} s’ouvre demain.`); return; } const v = bt.dataset.trn; if (v === 'b') trvGo(TRV.rows, -1, 'b'); else { const [r, c] = v.split(':').map(Number); trvGo(r, c, T.map[r][c].t); } }));
  ovc.querySelector('#trvx').addEventListener('click', () => { closeOv(); try { openHome('donjons'); } catch (_) { refresh(); } });
  const ab = ovc.querySelector('#trvab'); ab.addEventListener('click', () => { if (!ab.dataset.ok) { ab.dataset.ok = 1; ab.textContent = 'Confirmer l’abandon'; ab.classList.add('warn'); return; } trvEnd('quit'); });
  if (a) a.focus({ preventScroll:true });
}
function trvRelBind(root){ const tipOf = bt => { const tip = root.querySelector('.trvtip'), on = bt.classList.contains('on'); root.querySelectorAll('.trvri.on, .trkp.on').forEach(x => x.classList.remove('on')); if (!tip) return null; if (on) { tip.hidden = true; return null; } bt.classList.add('on'); tip.hidden = false; return tip; };
  root.querySelectorAll('[data-trr]').forEach(bt => bt.addEventListener('click', () => { const tip = tipOf(bt), R = TRVR[bt.dataset.trr]; if (tip) tip.innerHTML = `<b>${R.ic} ${esc(R.n)}</b> · ${esc(R.d)}`; }));
  root.querySelectorAll('.trvh [data-trk]').forEach(bt => bt.addEventListener('click', () => { const tip = tipOf(bt), r = +bt.dataset.trk; if (tip) tip.innerHTML = `<b>🔥 Rang ${r} · ${esc(TRK[r - 1].n)}</b>${trvRkList(r)}`; })); }
/* ---------- avancer sur une case ---------- */
function trvGo(r, c, t){ const T = st.trv; if (!trvPayOk(T)) return; if (r < TRV.rows) { T.r = r; T.col = c; T.path.push([r, c]); } save();
  if (t === 'f' || t === 'x' || t === 'b') return trvFight(t, r, c);
  T.ev = t === 't' ? { k:'chest' } : t === 'e' ? { k:'event', e:trvEvRoll(T) } : t === 's' ? { k:'shop' } : { k:'camp' }; save(); trvResume(); }
async function trvFight(t, r, c){ const T = st.trv, foe = trvFoe(T, T.d, Math.min(r, TRV.rows - 1), c, t);
  closeOv(); special = null; tab = 'combat'; tourOn = true; busy = true; refresh(); skipBtn.disabled = false; speed = baseSpeed;
  hint.textContent = `🧭 Traversée · ${TRVN[t][1]} : ${T.c.name} (${Math.round(T.hp)} PV) contre ${foe.name}, niveau ${foe.lvl}`; banner(foe.__bi ? foe.__bi[0] + ' ' + foe.name : TRVN[t][0] + ' ' + TRVN[t][1], TRVN[t][2]); if (foe.__bi) toast(foe.__bi[0] + ' ' + foe.__bi[1] + ' : ' + foe.__bi[2]);
  const hp0 = T.hp/Math.max(1, trvMax(T)), A = Object.assign({}, T.c, { hpNow:T.hp, ucNow:trvHas('orage') ? Math.round(UCH.full/2) : 0 }); let evs;
  try { evs = await fight(A, foe, null, false, manOn() ? manDrvDuel(A, foe) : null); } catch (e) { console.warn('combat de Traversée', e); } finally { tourOn = false; busy = false; document.body.classList.remove('fighting'); skipBtn.disabled = true; speed = baseSpeed; }
  idle(); refresh(); const e = evs && evs.at(-1), win = !!e && e.win === 0 && !e.to, mx = trvMax(T);
  if (win) { T.hp = Math.max(1, Math.min(mx, Math.round(e.hp[0]))); if (trvHas('gourde')) T.hp = Math.min(mx, T.hp + Math.round(mx*0.08)); T.won++; if (t === 'x') T.el++;
    const g = t === 'b' ? TRV.ecb : ri(...(t === 'x' ? TRV.ecx : TRV.ec)), ec = Math.round(g*(trvHas('bourse') ? 1.4 : 1)*trvMods(T.rk).ec); T.ec += ec;
    T.ev = { k:'reward', t, ec, rel:t === 'x' || t === 'b' ? trvRelPick(T, t === 'b' ? 3 : 1) : [], offs:null }; save(); await wait(500); trvReward(); return; }
  if (trvHas('masque')) { T.rel = T.rel.filter(k => k !== 'masque'); } else T.lv--;
  T.hp = Math.max(1, Math.round(mx*TRV.lose)); if (r < TRV.rows) { T.path.pop(); const p = T.path.at(-1); T.r = p ? p[0] : -1; T.col = p ? p[1] : -1; } save(); await wait(400);
  if (T.lv <= 0) { T.kb = { n:foe.name, t, h:hp0, d:T.d }; trvEnd('dead'); return; }
  openOv(`<div class="trvw"><h2 id="ovt" class="res loss">💔 Défaite</h2><p><b>${esc(foe.name)}</b> a eu raison de ${esc(T.c.name)}.</p><p class="small">${T.lv < trvLives(T.rk) || !trvHas('masque') ? `💗 Une vie de Traversée perdue : <b>${T.lv}</b> restante${T.lv > 1 ? 's' : ''}.` : '🎭 Le Masque du revenant se brise : aucune vie perdue.'} ${esc(T.c.name)} se relève à ${Math.round(TRV.lose*100)} % de ses PV et peut choisir une autre route.</p><div class="row tsticky"><button type="button" class="go" id="trvok">Voir la carte</button></div></div>`, { esc:() => trvOpen() });
  ovc.querySelector('#trvok').addEventListener('click', () => trvOpen()); ovc.querySelector('#trvok').focus(); }
/* choix d'une carte (départ, récompense, bivouac, rencontre) ; skip : bouton « Passer » */
function trvPickCard(title, sub, done, skip = true, offs){ const T = st.trv; offs = offs || (T.ev && T.ev.offs) || trvOffs(T); if (T.ev) { T.ev.offs = offs; save(); }
  if (!offs.length) { done(null); return; }
  openOv(`<div class="trvw"><h2 id="ovt">${title}</h2>${trvHead(T)}<p class="small dim" style="margin:6px 0 8px">${sub}</p>${deckHtml(T.c)}<div class="lvx">${offs.map((o, j) => trvCardH(T.c, o, j)).join('')}</div>${skip ? '<div class="row tsticky"><button type="button" id="trvsk">Passer</button></div>' : ''}</div>`, { esc:() => {} });
  trvRelBind(ovc); ovc.querySelectorAll('[data-tro]').forEach(bt => bt.addEventListener('click', async () => { const o = offs[+bt.dataset.tro]; let rp = null; if (xPetFull(T.c, o)) { rp = await xPetAsk(T.c, o); if (!rp) return; } if (T.ev) T.ev.offs = null; if (o) expAp(T.c, o, rp); T.hp = Math.min(T.hp, trvMax(T)); sfx('pick'); save(); done(o); }));
  const sk = ovc.querySelector('#trvsk'); if (sk) sk.addEventListener('click', () => { if (T.ev) T.ev.offs = null; save(); done(null); });
  const f = ovc.querySelector('[data-tro]'); if (f) f.focus(); }
const lkHide = () => { try { const t = document.getElementById('lktoast'); if (t) { t.hidden = true; clearTimeout(lkT); } } catch (_) {} }; /* 01/01 (agent) : l'annonce du boss/de l'élite restait par-dessus l'écran « vaincu » et le bilan */
function trvReward(){ lkHide(); const T = st.trv, ev = T.ev;
  if ((ev.t === 'b' || ev.t === 'x') && !ev.bz) { ev.bz = 1; try { sfx('rare'); uiBurst(ev.t === 'b' ? '#ff5d6c' : '#b06bff', ev.t === 'b' ? ['👑', '💥', '✨'] : ['💀', '✨'], ev.t === 'b' ? 18 : 10); } catch (_) {} } /* 01/01 : boss/élite vaincu */
  if (ev.t === 'b' && T.d >= TRV.days - 1) { T.ev = null; save(); trvDayEnd(); return; } /* 19/12 : gardien du dernier jour battu = Traversée terminée : plus de relique ni de carte à choisir */
  if (ev.rel && ev.rel.length && !ev.relDone) { const one = ev.rel.length === 1;
    openOv(`<div class="trvw"><h2 id="ovt" class="res win">${ev.t === 'b' ? '👑 Gardien vaincu !' : '💀 Élite vaincue !'}</h2>${trvHead(T)}<p class="small">🪙 +${ev.ec} écus. ${one ? 'Une relique t’attend :' : 'Choisis une relique :'}</p><div class="trvrl">${ev.rel.map((k, j) => `<button type="button" class="trvrc" data-trp="${j}"><span aria-hidden="true">${TRVR[k].ic}</span><b>${esc(TRVR[k].n)}</b><small>${esc(TRVR[k].d)}</small></button>`).join('')}</div></div>`, { esc:() => {} });
    trvRelBind(ovc); ovc.querySelectorAll('[data-trp]').forEach(bt => bt.addEventListener('click', () => { trvApplyRel(T, ev.rel[+bt.dataset.trp]); ev.relDone = 1; sfx('rare'); save(); trvReward(); })); ovc.querySelector('[data-trp]').focus(); return; }
  trvPickCard(ev.t === 'b' ? '👑 Gardien vaincu !' : ev.t === 'x' ? '💀 Élite vaincue !' : '⚔️ Victoire !', `${ev.rel && ev.rel.length ? '' : `🪙 +${ev.ec} écus. `}Choisis une carte pour <b>${esc(T.c.name)}</b>, ou passe.`, () => { T.ev = null; if (ev.t === 'b') return trvBoons(trvDayEnd); save(); trvOpen(); });
}
/* 21/12 : TROPHÉE DU GARDIEN (façon Slay the Spire : le boss d'un acte donne un vrai choix) : après la relique et la carte, UN bienfait parmi trois, pour toute la suite de la Traversée. */
const TRVB = [{ k:'vig', ic:'🫀', n:'Vigueur du gardien', d:'PV max +12 %.', st:{ hp:1.12 } }, { k:'fur', ic:'⚔️', n:'Fureur du gardien', d:'Force et Magie +12 %.', st:{ str:1.12, mag:1.12 } }, { k:'car', ic:'💎', n:'Carte du gardien', d:'Choisis parmi 3 cartes de haute rareté.' }];
function trvBoons(next){ const T = st.trv; if (!T) return next();
  openOv(`<div class="trvw"><h2 id="ovt" class="res win">🏆 Gardien vaincu</h2>${trvHead(T)}<div class="trvrl trvrow">${TRVB.map((B, j) => `<button type="button" class="trvrc" data-trbn="${j}"><span aria-hidden="true">${B.ic}</span><b>${esc(B.n)}</b><small>${esc(B.d)}</small></button>`).join('')}</div></div>`, { esc:() => {} });
  ovc.querySelectorAll('[data-trbn]').forEach(bt => bt.addEventListener('click', () => { const B = TRVB[+bt.dataset.trbn]; sfx('rare');
    if (B.st) { const m0 = trvMax(T); for (const q in B.st) if ((T.c[q] || 0) > 0) T.c[q] = Math.max(1, Math.round(T.c[q]*B.st[q])); const m1 = trvMax(T); if (m1 > m0) T.hp += m1 - m0; T.hp = Math.min(T.hp, m1); save(); next(); return; }
    const offs = trvOffsC(T.c, true).slice().sort((a, b) => (cardInfo(b).r | 0) - (cardInfo(a).r | 0)).slice(0, 3); trvPickCard('💎 Carte du gardien', `Choisis une carte pour <b>${esc(T.c.name)}</b>.`, () => { save(); next(); }, false, offs); }));
  const f = ovc.querySelector('[data-trbn]'); if (f) f.focus({ preventScroll:true }); }
function trvDayEnd(){ const T = st.trv, mx = trvMax(T); T.mx = Math.max(T.mx || 0, T.d + 1);
  if (T.d >= TRV.days - 1) { trvEnd('win'); return; }
  const bb0 = trvRoster(T), pb = bb0 && (bb0.trvSd === today() || (bb0.bossSd && bb0.bossSd.d === today() && bb0.bossSd.n >= 3)) ? 0 : trvBossSh(T.c.lvl, T.rk), bb = pb ? bb0 : null; if (bb) { /* 23/12 : prime plafonnée à 3 gardiens par jour et par cogneur, posée DÈS le paiement (avant : seulement en fin de partie) */ bb.bossSd = (bb.bossSd && bb.bossSd.d === today()) ? { d:today(), n:bb.bossSd.n + 1 } : { d:today(), n:1 }; st.sh = (st.sh || 0) + pb; T.shE = (T.shE || 0) + pb; }
  T.hp = mx; /* 17/12 : repart avec tous ses PV chaque matin */ T.d++; T.r = -1; T.col = -1; T.path = []; T.map = trvMap(T.sd, T.d, T.rk); T.dd = today(); save();
  openOv(`<div class="trvw"><h2 id="ovt" class="res win">🌙 Carte ${T.d} terminée</h2>${trvHead(T)}<p>${esc(T.c.name)} dort au camp : <b>PV au maximum</b> à la carte suivante.</p>${pb && bb ? `<p class="trvbs">✨ <b>+${pb}</b> éclats de forge : prime de gardien (rang ${trvRkC(T.rk)}).</p>` : ''}<p class="small dim">${TRV.gate ? `<b>Le jour ${T.d + 1} (${TRVD[T.d].ic} ${TRVD[T.d].n}) s’ouvre demain</b> : 🧭 1 jeton d’aventure au départ.` : `En route vers ${TRVD[T.d].ic} ${TRVD[T.d].n} (🧭 1 jeton d’aventure).`}</p><div class="row tsticky"><button type="button" class="go" id="trvok">Voir la carte</button></div></div>`, { esc:() => trvOpen() });
  ovc.querySelector('#trvok').addEventListener('click', () => trvOpen()); ovc.querySelector('#trvok').focus(); T.pay = 0; save(); }
/* jetons : chaque jour après le premier se paie au premier pas sur la carte */
const trvPayOk = T => { if (T.d === 0 || T.pay) return true; const pb = st.roster.find(x => x && x.name === T.nm); if (!atkUse('t', pb, TRV.cost)) { toast(pb ? atkNo('t', pb) : 'Cogneur introuvable.'); return false; } T.pay = 1; save(); return true; };
/* ---------- coffre, bivouac, échoppe ---------- */
function trvChest(){ const T = st.trv, ev = T.ev; if (!ev.rel) { ev.rel = trvRelPick(T, 1); ev.ec = ev.rel.length ? 0 : Math.round(45*trvMods(T.rk).ec); if (!ev.rel.length) T.ec += ev.ec; else trvApplyRel(T, ev.rel[0]); save(); }
  const k = ev.rel[0];
  openOv(`<div class="trvw"><h2 id="ovt">🎁 Coffre</h2>${trvHead(T)}${k ? `<div class="trvrl"><div class="trvrc got"><span aria-hidden="true">${TRVR[k].ic}</span><b>${esc(TRVR[k].n)}</b><small>${esc(TRVR[k].d)}</small></div></div>` : `<p>🪙 +${ev.ec} écus.</p>`}<div class="row tsticky"><button type="button" class="go" id="trvok">Continuer</button></div></div>`, { esc:() => {} });
  trvRelBind(ovc); ovc.querySelector('#trvok').addEventListener('click', () => { T.ev = null; save(); trvOpen(); }); ovc.querySelector('#trvok').focus(); sfx('rare'); }
function trvCamp(){ const T = st.trv, mx = trvMax(T), h = Math.round(mx*(trvHas('braise') ? 0.55 : TRV.rest)*trvMods(T.rk).heal), gain = Math.min(mx - Math.round(T.hp), h);
  openOv(`<div class="trvw"><h2 id="ovt">🔥 Bivouac</h2>${trvHead(T)}<p class="small dim">Une seule action avant de repartir.</p><div class="trvch"><button type="button" class="trvop" id="trvrest"><span aria-hidden="true">😴</span><b>Se reposer</b><small>❤️ +${gain} PV${gain < h ? ' (au maximum)' : ''}</small></button><button type="button" class="trvop" id="trvtrain"><span aria-hidden="true">🏋️</span><b>S’entraîner</b><small>🃏 Une carte parmi ${trvHas('carte') ? 4 : 3}</small></button></div></div>`, { esc:() => {} });
  trvRelBind(ovc); ovc.querySelector('#trvrest').addEventListener('click', () => { T.hp = Math.min(mx, T.hp + h); T.ev = null; sfx('pick'); save(); trvOpen(); });
  ovc.querySelector('#trvtrain').addEventListener('click', () => trvPickCard('🏋️ Entraînement', `Choisis une carte pour <b>${esc(T.c.name)}</b>.`, () => { T.ev = null; save(); trvOpen(); }, true));
  ovc.querySelector('#trvrest').focus(); }
const TRVP = { card:[40, 50, 65, 85, 110], rel:100, heal:35 }; // prix en écus (carte : selon sa rareté)
function trvShop(){ const T = st.trv, ev = T.ev; if (!ev.offs) { ev.offs = trvOffs(T).slice(0, 3); ev.rel = trvRelPick(T, 1); ev.sold = []; ev.healed = 0; save(); }
  const price = o => trvPrice(T.rk, TRVP.card[Math.max(0, Math.min(4, cardInfo(o).r | 0))]), can = p => T.ec >= p, pRel = trvPrice(T.rk, TRVP.rel), pHeal = trvPrice(T.rk, TRVP.heal), hPot = Math.round(30*trvMods(T.rk).heal);
  openOv(`<div class="trvw"><h2 id="ovt">🛒 Échoppe</h2>${trvHead(T)}<p class="small dim">Achète ce que tu veux, autant que tes écus le permettent.</p><div class="lvx">${ev.offs.map((o, j) => ev.sold.includes(j) ? `<p class="trvsold">✔ ${esc(cardInfo(o).n)} : acheté</p>` : `<div class="trvbuy">${cardHtml(T.c, o, j).replace('data-o="', 'data-trb="')}<button type="button" class="trvbb${can(price(o)) ? '' : ' no'}" data-trb="${j}">${can(price(o)) ? 'Acheter' : 'Trop cher'} · 🪙 ${price(o)}</button></div>`).join('')}</div>
    <div class="trvch">${ev.rel[0] && !ev.sold.includes('r') ? `<button type="button" class="trvop" id="trvbr"${can(pRel) ? '' : ' disabled'}><span aria-hidden="true">${TRVR[ev.rel[0]].ic}</span><b>${esc(TRVR[ev.rel[0]].n)}</b><small>${esc(TRVR[ev.rel[0]].d)}</small><em>🪙 ${pRel}</em></button>` : ''}${ev.healed ? '' : `<button type="button" class="trvop" id="trvbh"${can(pHeal) && T.hp < trvMax(T) ? '' : ' disabled'}><span aria-hidden="true">🧪</span><b>Potion</b><small>❤️ +${hPot} % PV</small><em>🪙 ${pHeal}</em></button>`}</div>
    <div class="row tsticky"><button type="button" class="go" id="trvok">Partir</button></div></div>`, { esc:() => {} });
  trvRelBind(ovc); const y = () => ovEl.scrollTop, again = () => { const s = y(); trvShop(); ovEl.scrollTop = s; };
  ovc.querySelectorAll('[data-trb]').forEach(bt => bt.addEventListener('click', async () => { const j = +bt.dataset.trb, o = ev.offs[j], p = price(o); if (!can(p)) { toast(`Il manque ${p - T.ec} écus.`); return; } let rp = null; if (xPetFull(T.c, o)) { rp = await xPetAsk(T.c, o); if (!rp) return; } T.ec -= p; ev.sold.push(j); expAp(T.c, o, rp); T.hp = Math.min(T.hp, trvMax(T)); sfx('pick'); save(); again(); }));
  { const b = ovc.querySelector('#trvbr'); if (b) b.addEventListener('click', () => { if (!can(pRel)) return; T.ec -= pRel; ev.sold.push('r'); trvApplyRel(T, ev.rel[0]); sfx('rare'); save(); again(); }); }
  { const b = ovc.querySelector('#trvbh'); if (b) b.addEventListener('click', () => { if (!can(pHeal)) return; T.ec -= pHeal; ev.healed = 1; T.hp = Math.min(trvMax(T), T.hp + Math.round(trvMax(T)*hPot/100)); sfx('pick'); save(); again(); }); }
  ovc.querySelector('#trvok').addEventListener('click', () => { T.ev = null; save(); trvOpen(); }); }
/* ---------- rencontres : deux choix, souvent un pari ---------- */
const trvHurt = (T, f) => { const m = trvMax(T); T.hp = Math.max(1, Math.round(T.hp - m*f)); }, trvHeal = (T, f) => { const m = trvMax(T); T.hp = Math.min(m, Math.round(T.hp + m*f)); };
const trvStat = (T, q, f) => { T.c[q] = Math.max(1, Math.round((T.c[q] || 1)*f)); T.hp = Math.min(T.hp, trvMax(T)); };
/* 20/12 : rencontres ❓ SANS ÉCHAPPATOIRE — chaque choix a un effet : deux gains, deux pertes (le moindre mal), un pari à valider, ou une sortie payante (PV ou écus). Types : p = deux positifs, n = deux négatifs, g = pari, c = payer pour éviter */
const trvPay = (T, n) => { if (T.ec >= n) { T.ec -= n; return true; } return false; };
const TRVE = [
  { t:'g', ic:'🌊', n:'Source trouble', d:'Une eau sombre jaillit d’un rocher. Tu as soif.', o:[['Boire', '60 % : ❤️ +25 % · 40 % : ❤️ −10 %', T => trvR(T) < 0.6 ? (trvHeal(T, 0.25), 'L’eau est pure : ❤️ +25 %.') : (trvHurt(T, 0.1), 'L’eau était croupie : ❤️ −10 %.')], ['Remplir la gourde et partir', '❤️ −5 % · 🪙 +20 (revente)', T => { trvHurt(T, 0.05); T.ec += 20; return 'La marche te coûte des forces : ❤️ −5 %, 🪙 +20.'; }]] },
  { t:'p', ic:'🧙', n:'Ermite des collines', d:'Un vieil homme t’offre une faveur, une seule.', o:[['Un tour de combat', '🃏 Une carte parmi 3', () => 'card'], ['Sa bénédiction', '❤️ +20 % · Force +5 %', T => { trvHeal(T, 0.2); trvStat(T, 'str', 1.05); return 'Il pose la main sur ton front : ❤️ +20 %, Force +5 %.'; }]] },
  { t:'n', ic:'🗿', n:'Autel de pierre', d:'Une relique repose sur l’autel. Il réclame son tribut.', o:[['Offrir du sang', '❤️ PV max −10 % · une relique', T => { trvStat(T, 'hp', 0.9); return 'rel'; }], ['Offrir de l’or', '🪙 −60 (ou ❤️ −15 % si tu n’as pas assez) · une relique', T => { if (!trvPay(T, 60)) trvHurt(T, 0.15); return 'rel'; }]] },
  { t:'g', ic:'🎲', n:'Joueur de dés', d:'« Double ou rien, voyageur ? » Il bloque le sentier.', o:[['Miser 25 écus', '50 % : 🪙 +60 · 50 % : mise perdue (et ❤️ −5 %)', T => { if (!trvPay(T, 25)) { trvHurt(T, 0.1); return 'Sans mise, il te bouscule : ❤️ −10 %.'; } if (trvR(T) < 0.5) { T.ec += 60; return 'Gagné : 🪙 +60.'; } trvHurt(T, 0.05); return 'Perdu : 🪙 −25, ❤️ −5 %.'; }], ['Le défier au bras de fer', '50 % : 🪙 +40 · 50 % : ❤️ −12 %', T => { if (trvR(T) < 0.5) { T.ec += 40; return 'Tu gagnes : 🪙 +40.'; } trvHurt(T, 0.12); return 'Il est plus fort : ❤️ −12 %.'; }]] },
  { t:'g', ic:'🏚️', n:'Ruine effondrée', d:'Quelque chose brille sous les gravats. Impossible de faire le tour.', o:[['Fouiller', '70 % : 🪙 +40 · 30 % : ❤️ −15 %', T => trvR(T) < 0.7 ? (T.ec += 40, 'Une bourse oubliée : 🪙 +40.') : (trvHurt(T, 0.15), 'Un pan de mur s’écroule : ❤️ −15 %.')], ['Traverser en courant', '❤️ −6 %', T => { trvHurt(T, 0.06); return 'Tu passes de justesse : ❤️ −6 %.'; }]] },
  { t:'p', ic:'🐺', n:'Loup blessé', d:'Un loup pris dans un piège gronde faiblement.', o:[['Le libérer', '❤️ −8 % · Force +10 %', T => { trvHurt(T, 0.08); trvStat(T, 'str', 1.1); return 'Il te mord, puis s’enfuit. Force +10 %, ❤️ −8 %.'; }], ['Le soigner', '🪙 −15 · ❤️ +15 %', T => { if (trvPay(T, 15)) { trvHeal(T, 0.15); return 'Il te lèche la main : ❤️ +15 %.'; } trvHeal(T, 0.05); return 'Faute d’écus, un simple bandage : ❤️ +5 %.'; }]] },
  { t:'n', ic:'📜', n:'Parchemin ancien', d:'Des runes qui piquent les yeux, et qui ne te lâchent plus.', o:[['Le lire', 'Magie +15 % · ❤️ −8 %', T => { trvStat(T, 'mag', 1.15); trvHurt(T, 0.08); return 'Les runes brûlent ton esprit : Magie +15 %, ❤️ −8 %.'; }], ['Le brûler', '❤️ −4 % · 🪙 +10 (cendres rares)', T => { trvHurt(T, 0.04); T.ec += 10; return 'La fumée pique : ❤️ −4 %, 🪙 +10.'; }]] },
  { t:'p', ic:'⛺', n:'Campement abandonné', d:'Un feu encore tiède, des sacs éventrés.', o:[['Se reposer', '❤️ +20 %', T => { trvHeal(T, 0.2); return 'Une courte sieste : ❤️ +20 %.'; }], ['Fouiller les sacs', '🪙 +35', T => { T.ec += 35; return 'Quelques pièces : 🪙 +35.'; }]] },
  { t:'c', ic:'🧌', n:'Péage du troll', d:'Un troll bloque le pont. « Paye, ou passe par moi. »', o:[['Payer 40 écus', '🪙 −40', T => trvPay(T, 40) ? 'Il grogne et s’efface : 🪙 −40.' : (trvHurt(T, 0.2), 'Pas assez d’écus : il te frappe, ❤️ −20 %.')], ['Forcer le passage', '❤️ −18 %', T => { trvHurt(T, 0.18); return 'Tu le contournes à coups de poing : ❤️ −18 %.'; }]] },
  { t:'c', ic:'🩸', n:'Marais de sangsues', d:'Le chemin traverse un marais grouillant.', o:[['Le traverser', '❤️ −14 %', T => { trvHurt(T, 0.14); return 'Les sangsues se gorgent : ❤️ −14 %.'; }], ['Payer un guide', '🪙 −35', T => trvPay(T, 35) ? 'Le guide connaît un gué : 🪙 −35.' : (trvHurt(T, 0.2), 'Sans écus, tu t’embourbes : ❤️ −20 %.')]] },
  { t:'g', ic:'🍄', n:'Champignons luisants', d:'Ils sentent bon. Ils sont peut-être toxiques.', o:[['Les manger', '50 % : ❤️ +30 % et Force +5 % · 50 % : ❤️ −15 %', T => trvR(T) < 0.5 ? (trvHeal(T, 0.3), trvStat(T, 'str', 1.05), 'Un festin : ❤️ +30 %, Force +5 %.') : (trvHurt(T, 0.15), 'Intoxication : ❤️ −15 %.')], ['Les cueillir pour les vendre', '60 % : 🪙 +45 · 40 % : ❤️ −8 %', T => trvR(T) < 0.6 ? (T.ec += 45, 'Un herboriste les achète : 🪙 +45.') : (trvHurt(T, 0.08), 'Les spores te rendent malade : ❤️ −8 %.')]] },
  { t:'n', ic:'🕯️', n:'Pacte du chandelier', d:'« Une flamme contre un souvenir… » La voix n’attend pas de refus.', o:[['Céder la moitié de tes écus', '🪙 −50 % · ❤️ +30 %', T => { T.ec = Math.floor(T.ec/2); trvHeal(T, 0.3); return 'La flamme te réchauffe : ❤️ +30 %, 🪙 réduits de moitié.'; }], ['Céder de ta force', 'PV max −8 % · 🃏 une carte', T => { trvStat(T, 'hp', 0.92); return 'card'; }]] },
  { t:'p', ic:'⛲', n:'Fontaine aux vœux', d:'Quelques pièces brillent au fond. Fais un vœu.', o:[['Vœu de santé', '❤️ +25 %', T => { trvHeal(T, 0.25); return 'Ton vœu est exaucé : ❤️ +25 %.'; }], ['Vœu de richesse', '🪙 +50', T => { T.ec += 50; return 'Des pièces apparaissent : 🪙 +50.'; }]] },
  { t:'g', ic:'🃏', n:'Marchand de cartes', d:'« Une carte, un seul tirage. Choisis ton camp. »', o:[['Tirer en confiance', '40 % : 🃏 une carte · 60 % : 🪙 +20', T => trvR(T) < 0.4 ? 'card' : (T.ec += 20, 'Il te rend la monnaie : 🪙 +20.')], ['Tirer à la dure', '30 % : une relique · 70 % : ❤️ −10 %', T => trvR(T) < 0.3 ? 'rel' : (trvHurt(T, 0.1), 'Tu t’es fait plumer : ❤️ −10 %.')]] },
  { t:'n', ic:'🐍', n:'Nid de vipères', d:'Tu as marché dessus. Elles sont nombreuses.', o:[['Les écraser', '❤️ −12 % · Force +5 %', T => { trvHurt(T, 0.12); trvStat(T, 'str', 1.05); return 'Chaque morsure t’endurcit : ❤️ −12 %, Force +5 %.'; }], ['Fuir en lâchant ton or', '🪙 −30 (sinon ❤️ −15 %)', T => { if (!trvPay(T, 30)) trvHurt(T, 0.15); return 'Tu t’échappes, plus léger.'; }]] },
  { t:'p', ic:'🛡️', n:'Armurier errant', d:'Il travaille sa forge au bord de la route.', o:[['Faire aiguiser ton arme', '🪙 −20 · Force +8 %', T => trvPay(T, 20) ? (trvStat(T, 'str', 1.08), 'Une lame affûtée : Force +8 %.') : (trvStat(T, 'str', 1.03), 'Faute d’écus, un coup de pierre : Force +3 %.')], ['Renforcer ton armure', '🪙 −20 · PV max +8 %', T => trvPay(T, 20) ? (trvStat(T, 'hp', 1.08), 'Une armure plus solide : PV max +8 %.') : (trvStat(T, 'hp', 1.03), 'Faute d’écus, quelques rivets : PV max +3 %.')]] },
];
const trvEvRoll = T => Math.floor(trvR(T)*TRVE.length);
function trvEvent(){ const T = st.trv, ev = T.ev, E = TRVE[ev.e] || TRVE[0];
  if (ev.res != null) { if (ev.res === 'card') return trvPickCard(`${E.ic} ${E.n}`, `Choisis une carte pour <b>${esc(T.c.name)}</b>.`, () => { T.ev = null; save(); trvOpen(); }, true);
    if (ev.res === 'rel') { const k = trvRelPick(T, 1)[0]; if (k) trvApplyRel(T, k); ev.res = k ? `L’autel te cède ${TRVR[k].ic} ${TRVR[k].n} : ${TRVR[k].d}` : 'L’autel est vide.'; save(); }
    openOv(`<div class="trvw"><h2 id="ovt">${E.ic} ${esc(E.n)}</h2>${trvHead(T)}<p class="trvres">${esc(ev.res)}</p><div class="row tsticky"><button type="button" class="go" id="trvok">Continuer</button></div></div>`, { esc:() => {} });
    trvRelBind(ovc); ovc.querySelector('#trvok').addEventListener('click', () => { T.ev = null; save(); trvOpen(); }); ovc.querySelector('#trvok').focus(); return; }
  openOv(`<div class="trvw"><h2 id="ovt">${E.ic} ${esc(E.n)}</h2>${trvHead(T)}<p class="trvevd">${esc(E.d)}</p><p class="small dim" style="margin:0 0 6px">${({ p:'🎁 Deux gains : un seul choix', n:'⚠️ Le moindre mal : tu dois choisir', g:'🎲 Pari : à toi de tenter ta chance', c:'🪙 Sortie payante : PV ou écus' })[E.t] || ''}</p><div class="trvch">${E.o.map(([l, h], j) => { const pm = /Payer (\d+) écus/.exec(l), poor = pm && (T.ec | 0) < +pm[1]; return `<button type="button" class="trvop${poor ? ' poor' : ''}" data-tre="${j}"><b>${esc(l)}</b>${h ? `<small>${esc(h)}</small>` : ''}${poor ? `<small class="trvpoor">⚠️ Il te manque ${+pm[1] - (T.ec | 0)} 🪙 : tu seras frappé à la place</small>` : ''}</button>`; }).join('')}</div></div>`, { esc:() => {} });
  trvRelBind(ovc); ovc.querySelectorAll('[data-tre]').forEach(bt => bt.addEventListener('click', () => { ev.res = E.o[+bt.dataset.tre][2](T); save(); sfx('pick'); trvEvent(); })); ovc.querySelector('[data-tre]').focus(); }
/* ---------- fin de course : récompenses du vrai cogneur ---------- */
/* 02/01 : écran de mort : cause, astuce liée à la cause, éclats */
function trvDeathHtml(T, days, sh){ const k = T.kb, tn = TRVN[k.t] || TRVN.f; let tip;
  if (k.h < 0.5) tip = 'Tu es entré dans ce combat avec moins de la moitié de tes PV : passe par un 🔥 bivouac ou une 🛒 échoppe (potion) avant un élite ou un gardien.';
  else if (k.t === 'b') tip = 'Le gardien a un pouvoir propre (annoncé en début de combat) : garde de l’armure ou des soins, et une carte de contrôle pour lui voler des tours.';
  else if (k.t === 'x') tip = 'Les élites frappent plus fort : prends des cartes défensives (armure, soin, épines) avant de les affronter, ou évite-les si tu es faible.';
  else tip = k.h >= 0.9 ? 'Tu étais à pleine forme : ce monstre était simplement plus fort que toi. Les cartes que tu gagnes et ta maîtrise de classe rendent les débuts plus faciles.' : 'Même un combat ordinaire peut tuer si les PV s’usent : regarde ta barre de vie et soigne-toi aux bivouacs.';
  const cl = String((T.c && T.c.__xc) || '').split(':')[0], CT = { tank:'Tank : cumule armure, épines et provocation, puis laisse-les user l’adversaire.', heal:'Soigneur : soigne avant que la vie passe sous 50 % et garde un sort de dégâts pour finir le combat.', melee:'Mêlée : frappe fort mais tombe vite : ajoute du vol de vie ou de l’armure.', dist:'Distance : garde tes distances : étourdis ou ralentis l’ennemi, tes PV sont bas.', mage:'Mage : fragile, enchaîne tes sorts puissants tôt et ajoute une armure.', pois:'Empoisonneur : le poison est lent : prends de l’armure et des malédictions pour tenir.' };
  if (CT[cl]) tip += ' <br>🎓 ' + CT[cl];
  return `<div class="trvdeath"><p>☠️ Tombé face à <b>${esc(k.n)}</b> (${tn[0]} ${tn[1]}, carte ${(k.d || 0) + 1})</p><p class="small">💡 ${tip}</p>${sh ? '' : `<p class="small dim">✨ Aucun éclat cette fois${days < 1 ? ' : il faut finir au moins une carte' : ''}. L’XP de classe des combats gagnés est conservée.</p>`}</div>`; }
function trvEnd(why){ const T = st.trv; if (!T) return; const b = trvRoster(T), days = why === 'win' ? TRV.days : T.d, L = T.c.lvl || 1;
  const rk = trvRkOf(T), farm = !!(b && b.trvSd === today()), sh = why === 'gone' || farm || (why !== 'win' && days < 1) ? 0 : Math.round(((2 + L/15)*(T.won + 2*T.el) + 12*days*(1 + L/30))*trvShMul(rk)); let gift = null, unl = '';
  if (b && sh) st.sh = (st.sh || 0) + sh;
  if (why === 'win') unl = trvRkWin(rk); const rpz = why === 'win' ? trvRankPrime(b, rk) : 0;
  if (b && why !== 'gone' && !farm && (why === 'win' || days >= 1)) b.trvSd = today(); /* 18/12 : une mort ou un abandon AVANT la fin du 1er jour ne brûle plus la récompense du jour (conseil de gamers) */
  if (why === 'win' && b && !farm && lootCanTake(b)) { try { const Lg = b.lvl || 1, q = trvGiftQ(Lg, T.lv >= trvLives(rk), rk), it = gearMake(b, Lg, q); const rs = lootStore(b, { t:'g', it }, false); gift = Object.assign({}, it, { __eq:!!(rs && rs.how === 'equip') }); } catch (e) { console.warn('récompense de Traversée', e); } }
  let gift2 = null; if (why === 'win' && gift && b && lootCanTake(b)) { try { const it2 = gearMake(b, b.lvl || 1, Math.max(2, gQ(gift) - 1)); const rs2 = lootStore(b, { t:'g', it:it2 }, false); gift2 = Object.assign({}, it2, { __eq:!!(rs2 && rs2.how === 'equip') }); } catch (e) { console.warn('bonus de Traversée', e); } } /* 21/12 : finir les 3 cartes = une 2ᵉ pièce */
  st.trvR = Math.max(st.trvR || 0, days); (st.trvH ||= []).unshift({ t:Date.now(), n:T.nm, d:days, w:T.won, ok:why === 'win' ? 1 : 0, sh, g:gift ? 1 : 0, rk }); st.trvH.length = Math.min(st.trvH.length, 20);
  st.trv = null; save(); refresh();
  const ttl = why === 'win' ? '🏔️ Traversée réussie !' : why === 'dead' ? '💀 Fin de la Traversée' : why === 'quit' ? '🏳️ Traversée abandonnée' : '🧭 Traversée terminée';
  lkHide(); openOv(`<div class="trvw"><h2 id="ovt" class="res ${why === 'win' ? 'win' : 'loss'}">${ttl}</h2><p>${why === 'gone' ? 'Le cogneur de cette Traversée n’est plus dans ton écurie.' : `<b>${esc(T.c.name)}</b> : ${days}/${TRV.days} jour${days > 1 ? 's' : ''} · ${T.won} victoire${T.won > 1 ? 's' : ''}${T.el ? ` dont ${T.el} élite${T.el > 1 ? 's' : ''}` : ''}.`}</p>${sh && b ? `<p>✨ <b>+${sh}</b> éclats de forge pour ${esc(b.name)}${T.shE ? ` <small>(en plus : +${T.shE} de primes de gardien reçues en route)</small>` : ''}.</p>` : T.shE && b ? `<p>✨ <b>+${T.shE}</b> éclats de forge (primes de gardien) pour ${esc(b.name)}.</p>` : ''}${why === 'dead' && T.kb ? trvDeathHtml(T, days, sh) : ''}${farm && why !== 'gone' ? '<p class="small dim">✨ Éclats et trophée : une fois par jour et par cogneur. L’XP de classe, elle, est gagnée à chaque partie.</p>' : ''}${gift2 ? `<p class="xgift" style="--rc:${GRAR[gQ(gift2)].c}"><span aria-hidden="true">${GTYPES[gift2.s][1]}</span> 🏆 Bonus des trois cartes : <b style="color:${GRAR[gQ(gift2)].c}">${esc(gearName(gift2))}</b> ${gift2.__eq ? '(équipé)' : '(au coffre)'}</p>` : ''}${gift ? `<p class="xgift" style="--rc:${GRAR[gQ(gift)].c}"><span aria-hidden="true">${GTYPES[gift.s][1]}</span> Trophée : <b style="color:${GRAR[gQ(gift)].c}">${esc(gearName(gift))}</b> ${gift.__eq ? '(équipé)' : '(au coffre)'}</p>` : ''}${why === 'gone' ? '' : `${rpz ? `<p class="trvbs">🏅 <b>Rang ${rk} terminé pour la 1ʳᵉ fois</b> avec ${esc(b.name)} : ✨ +${rpz} éclats</p>` : ''}<p class="trkend">${trvRkPill(rk, 1)}${unl ? `<span>${unl}</span>` : ''}</p>`}${why === 'win' && typeof achHtml === 'function' ? achHtml() : ''}<p class="small dim">Record : ${st.trvR}/${TRV.days} jours · rang le plus haut terminé : ${st.trvRw || '—'}.</p><div class="row tsticky"><button type="button" class="go" id="trvok">Continuer</button></div></div>`, { esc:() => { closeOv(); try { openHome('donjons'); } catch (_) {} } });
  ovc.querySelector('#trvok').addEventListener('click', () => { closeOv(); try { openHome('donjons'); } catch (_) { refresh(); } }); ovc.querySelector('#trvok').focus(); if (why === 'win') { sfx('rare'); uiBurst('#ffb02e', ['🏔️', '✨', '🪙', '⭐', '🏆'], 22); } }
/* ---------- encart dans l'écran Donjons ---------- */
function trvHtml(){ trvPurge(); const T = st.trv;
  const sum = T ? `Carte ${T.d + 1}/${TRV.days} · rang ${trvRkOf(T)} · ${esc(T.nm)} · ❤️ ${Math.round(T.hp)}/${trvMax(T)}` : `3 cartes à la suite · 🔥 rang ${trvRkTop()}/${TRKN} ouvert`;
  const P = st.roster.filter(b => b && !b.inDun), ok = atkAny('t');
  return `<details class="box dunbox" data-dk="trv" style="--ac:#c58bff"${DUNOPEN.has('trv') ? ' open' : ''}><summary><span class="dic" aria-hidden="true">🗺️</span><span class="dtx"><b>La Traversée</b><small>${sum}</small></span>${T && trvDayOpen(T) ? '<span class="dnb">!</span>' : ''}<span class="chev" aria-hidden="true">›</span></summary>
    <div class="trvin"><span>🌱 De zéro</span><span>🗺️ Choisis ta route</span><span>❤️ PV pleins chaque matin</span><span>🏺 Reliques</span><span>👑 Un gardien par jour</span></div>
    ${manToggleHtml()}
    ${T ? `<div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="go" id="trvgo">${trvDayOpen(T) ? '🗺️ Reprendre' : '🌙 Voir la carte'}</button>${atkAny('t') ? '<button type="button" id="trvnew">➕ Autre cogneur</button>' : ''}</div>${trvDayOpen(T) ? '' : `<p class="small dim" style="margin:6px 0 0">La carte ${T.d + 1} s’ouvre demain.</p>`}`
      : `<p class="small dim" style="margin:6px 0">${TRVREAL.on ? 'Ton double garde ton équipement et tes armes, sans tes cartes' : 'Ton double repart de zéro'}, seul ou avec un ami. 🏆 ✨ éclats et pièce au bout.</p><div class="row atkrow"><button type="button" class="go" id="trvgo"${P.length ? '' : ' disabled'}>${st.roster.some(b => b && trvRaceOk(raceOf(b))) ? '🗺️ Préparer la Traversée' : '🔒 Traversée · entraîneur niv. ' + Math.min(...st.roster.filter(Boolean).map(x => trvRaceLvl(raceOf(x))), 99)}</button></div>`}${(st.trvP || []).length ? `<div class="trvpk"><small class="dim">En pause (une Traversée par cogneur)</small>${st.trvP.map((q, i) => `<button type="button" class="trvpb" data-trvp="${i}">🗺️ ${esc(q.nm)} <small>· jour ${q.d + 1}/${TRV.days} · ❤️ ${Math.round(q.hp)}/${trvMax(q)}</small></button>`).join('')}</div>` : ''}${typeof twHtml === 'function' ? twHtml() : ''}</details>`; }
function trvBind(root){ if (typeof twBind === 'function') twBind(root); const bt = root.querySelector('#trvgo'); if (!bt) { root.querySelectorAll('[data-trvp]').forEach(x => x.addEventListener('click', () => trvSwitch(+x.dataset.trvp))); return; } bt.addEventListener('click', () => { if (busy) return; root.classList.remove('wide');
  if (st.trv) { trvResume(); return; } duoSalon('trv'); }); const nw = root.querySelector('#trvnew'); if (nw) nw.addEventListener('click', () => { if (busy) return; root.classList.remove('wide'); duoSalon('trv'); }); root.querySelectorAll('[data-trvp]').forEach(x => x.addEventListener('click', () => trvSwitch(+x.dataset.trvp))); }
