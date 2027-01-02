// ================== BRUTES ==================
// Tirage pondéré sur tout le catalogue (la catégorie pèse la somme de ses objets).
let RB = 0; // niveau du Reliquaire (Domaine) pendant le tirage des récompenses de niveau : plus de cartes rares
let WPF = null; const HEALK = /^(sp_pb_|ph_)/, HEALM = 1; const WPM = 1; /* D8 : cogneur dont on tire les cartes : les techniques/compétences martiales compatibles avec son arme pèsent ×4 (sinon 1 carte martiale pour 4-6 sorts) */
function wpick(minT = 0, race = 'humain'){
  const TP = (RB ? TIERP.map((v, i) => v*(1 + 0.3*RB*i)) : TIERP.slice()).map((v, i) => v*rarF(i));
  let t = 4, r = rnd()*TP.slice(minT).reduce((a, v) => a + v, 0);
  for (let i = minT; i < 5; i++) { r -= TP[i]; if (r <= 0) { t = i; break; } }
  { // une race ne tire que ses propres cartes et les cartes communes autorisées
    const P = racePool(race); let L = P.filter(k => rarOf(k) === t); for (let u = t; !L.length && u >= 0; u--) L = P.filter(k => rarOf(k) === u); if (!L.length) L = P;
    const WTNH = 0.05; /* 31/12 : poids des 45 techniques communes pour les races non humaines (à 1 elles prenaient ~40 % des offres et faisaient perdre 30 à 40 pts de victoires) */
    const wf = k => SK[k].w*(WPF && !WPF.__xp && typeof wlOn === 'function' && wlOn(WPF) && (WT[k] || MSKF[k]) && !actDormantW(WPF, k) ? WPM : 1);
    const wf2 = k => wf(k)*(race === 'humain' && HEALK.test(k) ? HEALM : 1)*(race !== 'humain' && WT[k] && !WT[k].race ? WTNH : 1); /* 31/12 : le pool humain est ~4× plus grand : les sorts et passifs de soutien y pèsent ×3 pour être proposés comme aux autres races */
    let q = rnd()*L.reduce((a, k) => a + wf2(k), 0); for (const k of L) { q -= wf2(k); if (q <= 0) return k; } return L[L.length - 1];
  }
  const L = IDS.filter(k => !SK[k].ult && rarOf(k) === t && (MON || !MSK.has(k))); let q = rnd()*TIERWS[MON ? 1 : 0][t];
  for (const k of L) { q -= SK[k].w; if (q <= 0) return k; } return L[L.length - 1];
}
let MKC = false; // vrai pendant la création d'un cogneur du joueur (pas de familier de départ)
function blocked(b, id){
  try { if (false && b.stp && !b.__xp && st.roster && st.roster.includes(b)) { const rq = reqOf(id, b); if (rq) { const T = reqStat(b); if (T) for (const k in rq) if ((T[k] || 0) < 0.6*rq[k]) return true; } } } catch (_) {} /* 30/12 (agents mage et guerrier) : une carte dont le prérequis est hors de portée (< 60 % de la stat exigée) n'est plus proposée : plus de sorts hybrides Force 70 pour un mage pur ni de sort rare verrouillé dès le niveau 2 */
  { const rq = typeof reqOf === 'function' ? reqOf(id, b) : null; if (rq && rq.str && ((RACES[raceOf(b)] || {}).no || []).includes('str')) return true; } /* 31/12 : une race sans Force (Esprit) ne se voit pas proposer de carte qui exige de la Force (hybrides, techniques, sorts martiaux) */
  if (FUSD[id] && FUSD[id].hy && (b.lvl || 1) < 5) return true; /* 31/12 : les sorts hybrides (Force ET Magie) n'apparaissent pas avant le niveau 5 */
  /* 31/12 : plus de filtre sur les cartes dormantes (décision du responsable : toutes les cartes tombent au hasard, on peut les stocker) */
  const v = SK[id];
  if (b.sk.includes(id)) return true;
  if (b.ar && b.ar.some(x => x.id === id)) return true; // déjà au râtelier
  if (!okRace(raceOf(b), id)) return true;
  if (isPet(id) && !DUNOK && MKC) return true; // pas de familier de départ pour tes cogneurs (ils viennent des récompenses de niveau)
  if (v.syn) return true; // cartes de meute : jamais proposées pour l'instant
  if (id === 'maitre' && !weaponsOf(b).length && !(b.ar && b.ar.length)) return true; /* « Fine lame » ne sert à rien sans arme : jamais proposée à un cogneur qui n'en porte (ni n'en garde) aucune */
  if (id === 'rafale' && !rafOk(b)) return true; // Rafale : armes légères seulement
  if (WT[id] && !wtHas(b, id) && !wlOn(b)) return true; // technique d'arme : seulement si le cogneur porte une arme de la famille (l'humain d'abord : les autres races ne les tirent pas)
  if (v.alias && b.sk.includes(v.alias)) return true;
  if (v.alias && b.sk.some(k => SK[k] && SK[k].alias === v.alias)) return true; // deux passifs au même effet (même nom) ne se cumulent pas : une seule carte, la rareté suit le butin
  if (b.sk.some(k => SK[k] && SK[k].alias === id)) return true;
  if (b.sk.some(k => SK[k] && SK[k].evo === id)) return true;
  if (v.n && !v.ult && b.sk.some(k => k !== id && SK[k] && SK[k].n === v.n && SK[k].k === v.k)) return true; /* 18/12 : une carte du même nom et du même type qu'une carte possédée (« Foudre » commune quand tu as la rare) n'est jamais proposée : la rareté se gagne par les cartes d'amélioration */
  if (hasHands(b) && handsOf(id) && handsUsed(b) + handsOf(id) > 2) return true; // deux mains : une arme à deux mains, ou deux armes à une main (le bouclier compte pour une)
  if (v.need && !b.sk.includes(v.need)) return true;
  if (BOOST.includes(id)) {
    const n = b.sk.filter(s => BOOST.includes(s)).length;
    if (n) return rnd() >= (n === 1 ? 0.05 : n === 2 ? 0.02 : 0.001);
  }
  return false;
}
// Allure tirée du nom (toujours la même pour un même nom) ; sex : 'f', 'm' ou rien (au hasard)
/* couleur sûre : #rgb ou #rrggbb (normalisée en #rrggbb), sinon valeur par défaut d */
const hexCol = (v, d) => { if (typeof v !== 'string') return d; const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v); if (!m) return d; const h = m[1].toLowerCase(); return '#' + (h.length === 3 ? h.replace(/./g, c => c + c) : h); };
const LOOKCOLS = ['skin', 'hair', 'cloth', 'pants'], LOOKCOLS2 = ['eye', 'brow', 'boots', 'belt', 'band'];
/* valide les couleurs d'un look (sauvegarde importée) : base invalide = look régénéré, optionnelle invalide = retirée */
function cleanLookCols(L, name){
  if (!L || typeof L !== 'object' || Array.isArray(L) || LOOKCOLS.some(k => !hexCol(L[k], null))) return lookFor(name);
  for (const k of LOOKCOLS) L[k] = hexCol(L[k]);
  for (const k of LOOKCOLS2) if (L[k] != null) { const c = hexCol(L[k], null); if (c) L[k] = c; else delete L[k]; }
  return L;
}
function lookFor(name, sex, seed, race){
  const key = seed || name; // l'apparence peut venir d'une graine propre, indépendante du nom
  const r = seeded(hash(key.toLowerCase()) % 2147483646 + 1), p = a => a[Math.floor(r()*a.length)];
  const L = { skin:p(SKINS), hair:p(HAIRS), cloth:p(CLOTH), pants:p(PANTS) }, sr = r(), br = r(), big = r(), fr0 = r();
  const fem = sex === 'f' ? true : sex === 'm' ? false : fr0 < 0.5;
  Object.assign(L, { fem, style:Math.floor(sr*(fem ? 6 : 8)), beard:!fem && br < 0.45, big:(fem ? 0.9 : 0.92) + big*0.22, d:dnaFor(key, fem) });
  if (race && race !== 'humain' && RACES[race]) { L.race = race; L.rv = hash('rv' + key.toLowerCase()) % (race === 'robot' ? 6 : 3);
    { const k2 = key.toLowerCase(), N = race === 'robot' ? 6 : 3, hs = HUES[race] || HUES.robot; // mélange : torse et tête d'un autre modèle, et une teinte différente par pièce (membres, torse, tête)
      L.rt = hash('rt' + k2) % N; L.rh = hash('rh' + k2) % N; L.hs = [hs[0][hash('h0' + k2) % hs[0].length], hs[1][hash('h1' + k2) % hs[1].length], hs[2][hash('h2' + k2) % hs[2].length]]; } L.big = 1; }
  return L;
}
function newFighter(name, sex, seed, race){
  const b = { name, lvl:1, xp:0, w:0, l:0, hp:60, str:4, agi:4, spd:4, mag:4, sk:[], look:lookFor(name, sex, seed, race) };
  const rc = (race && RACES[race]) || {}, no = rc.no || [], ks = ['str','agi','spd','mag'].filter(k => !no.includes(k));
  // statistiques de départ identiques pour tous (4 partout, 60 PV), ajustées par la race : seul le premier sort change d'un candidat à l'autre
  for (const q of ['str', 'agi', 'spd', 'mag']) { if (no.includes(q)) b[q] = 0; else if (rc.bon && rc.bon[q]) b[q] = Math.max(q === 'mag' ? 0 : 1, b[q] + rc.bon[q]); }
  { const rl = RL; RL = 1; try { b.sk.push(firstPerk(b)); } finally { RL = rl; } } // la rareté suit le niveau : les cartes de départ suivent la courbe du niveau 1 (ni épique ni légendaire)
  if (rc.arc) b.sk.unshift('e_orbe');
  return b;
}
const bkStart = b => { for (const id of b.sk) if (hasPot(id)) b.wp = Object.assign({}, b.wp, { [id]:0 }); return b; }; // 13/12 : la carte de départ d'un cogneur du joueur commence au niveau 0 (70 % de ses stats, 3 blocs à gagner) ; les rivaux gardent leurs cartes de départ à 100 %
function firstPerk(b){ const rc = raceOf(b), ex = rc !== 'humain' && rnd() < 0.6 ? RSKL.filter(k => SK[k].race === rc && !SK[k].ult && !isFus(k) && !SK[k].inn && rarOf(k) <= 1) : null; let id;
  const nw = k => MKC && WLOOT.on && rc === 'humain' && SK[k] && SK[k].dmg; /* étape 2 : le cogneur du joueur ne commence pas avec une arme (elle tombe à la 1re victoire) */
  if (ex) ex.splice(0, ex.length, ...ex.filter(k => !nw(k)));
  if (ex && ex.length) { let q = rnd()*ex.reduce((a, k) => a + SK[k].w, 0); id = ex[ex.length - 1]; for (const k of ex) { q -= SK[k].w; if (q <= 0) { id = k; break; } } if (!blocked(b, id)) return id; }
  let it = 0; do id = wpick(0, rc); while (++it < 300 && (blocked(b, id) || nw(id) || ((!isAct(id) || WT[id] || MSKF[id] || reqOf(id) || (FUSD[id] && FUSD[id].hy))))); /* 30/12 : valable pour toutes les races (l'orc pouvait démarrer avec un simple passif) ; 31/12 (test joueur) : la carte de départ d'un humain est toujours une ACTION (sinon 1er combat à mains nues) sans prérequis */ return id; }
// Statistiques : base + ce qu'ajoute (ou retire) chaque compétence
// ---------- Équipement de protection : casque, armure, jambières, bottes (jamais dessinés à l'écran) ----------
// Une pièce a un emplacement, une rareté (0 à 4), un niveau d'objet et 1 à 5 stats tirées au hasard (équipement v2 ; les anciennes pièces gardent leur « famille » rempart / brute / fuyard).
// Elle n'ajoute que des caractéristiques : le moteur de combat n'a donc rien à savoir de l'équipement.
// 8 emplacements : casque, armure, jambières, bottes, brassards, pendentif et deux bagues. Une pièce a un TYPE (it.s) ; les bagues vont dans l'un ou l'autre emplacement de bague.
const GTYPES = { head:['Casque', '⛑️'], chest:['Armure', '🦺'], legs:['Jambières', '👖'], feet:['Bottes', '🥾'], arms:['Brassards', '🧤'], neck:['Pendentif', '📿'], ring:['Bague', '💍'] };
const GSLOT = { head:GTYPES.head, chest:GTYPES.chest, legs:GTYPES.legs, feet:GTYPES.feet, arms:GTYPES.arms, neck:GTYPES.neck, ring1:['Bague 1', '💍'], ring2:['Bague 2', '💍'] };
const gtype = k => String(k).replace(/\d$/, '');
// noms des pièces selon la race du porteur (l'humain a les noms classiques)
const GRN = { robot:{ head:'Processeur', chest:'Châssis', legs:'Vérins', feet:'Propulseurs', arms:'Servo-bras', neck:'Noyau', ring:'Module' }, squelette:{ head:'Crâne orné', chest:'Cage thoracique', legs:'Tibias', feet:'Os de pied', arms:'Bras d’os', neck:'Amulette macabre', ring:'Anneau d’os' },
  orc:{ head:'Heaume', chest:'Cuirasse', legs:'Grèves', feet:'Bottes cloutées', arms:'Gantelets', neck:'Totem', ring:'Anneau de guerre' }, golem:{ head:'Crête de pierre', chest:'Carapace', legs:'Piliers', feet:'Socles', arms:'Poings de granit', neck:'Cristal', ring:'Rune' },
  elem:{ head:'Couronne', chest:'Tunique éthérée', legs:'Voiles', feet:'Sandales de brume', arms:'Manchettes', neck:'Orbe', ring:'Sceau' } };
const gtName = (t, race) => (race && GRN[race] && GRN[race][t]) || GTYPES[t][0];
const gearRace = () => { try { return st.roster && st.roster[cur] ? raceOf(st.roster[cur]) : 'humain'; } catch (_) { return 'humain'; } };
const GFAM = { rem:{ n:'de rempart', t:'défense', s:{ hp:0.5, str:0.3 } }, bru:{ n:'de brute', t:'attaque', s:{ str:0.5, mag:0.5 } }, fuy:{ n:'de fuyard', t:'agilité', s:{ agi:0.5, spd:0.5 } }, mix:{ n:'de conquérant', t:'équilibre', s:{ hp:0.35, str:0.25, agi:0.2, spd:0.2 } }, arc:{ n:'d’arcaniste', t:'magie', s:{ mag:0.6, hp:0.2, spd:0.2 } }, vit:{ n:'de coursier', t:'vitesse', s:{ spd:1 } } };
const GFAM3 = ['rem', 'bru', 'fuy'];
/* 31/12 : MATIÈRE d'une pièce ordinaire (it.f) : lourde « de brute » = Force, cuir « de fuyard » = Agilité OU Vitesse, robe « d'arcaniste » = Magie, renforcée « de rempart » = Vie ; elle oriente les stats PRINCIPALES (×3), les secondaires restent libres */
const GFAMP = { bru:{ str:1 }, fuy:{ agi:1 }, arc:{ mag:1 }, rem:{ hp:1 }, vit:{ spd:1 } }, GMAT = ['bru', 'fuy', 'vit', 'arc', 'rem']; /* 5 matières = 5 stats principales : brute (Force), fuyard (Agilité), coursier (Vitesse), arcaniste (Magie), rempart (Vie) */
// Raretés des pièces : commun à légendaire, plus la rareté « Set » (verte, comme dans les jeux de butin) : des pièces de panoplie, rares, dont les bonus s'additionnent quand on en porte 2, 3 ou 4 de la même panoplie.
const GRAR = RAR.concat([{ n:'Set', c:'#ff4fa3' }]), GSET = 5;
// 19 panoplies : 3 à 4 styles par palier de niveau (20, 40, 60, 80, 90). Chaque panoplie donne, à 2, 3 et 4 pièces, des pourcentages de statistiques
// et des effets de combat (w dégâts des armes, wc critique des armes, wt cadence des armes, s puissance des sorts, sd dégâts sur la durée, p familiers, dodge esquive, parry parade).
// Brute = dégâts, Défense = PV / parade / esquive, Arcane = sorts et familiers.
const GSTY = {
  bru:{ f:'bru', b:[{ str:.06, w:.04 }, { str:.12, w:.08, wc:.04 }, { str:.18, w:.12, wc:.08, wt:.05 }] },
  rem:{ f:'rem', b:[{ hp:.04, parry:.02 }, { hp:.08, agi:.04, parry:.04, dodge:.02 }, { hp:.12, agi:.05, parry:.05, dodge:.03 }] },
  omb:{ f:'fuy', b:[{ agi:.06, spd:.06, dodge:.02 }, { agi:.12, spd:.12, dodge:.04 }, { agi:.18, spd:.18, str:.06, dodge:.06 }] },
  arc:{ f:'arc', b:[{ mag:.09, s:.08 }, { mag:.18, s:.16, p:.08 }, { mag:.27, s:.24, p:.16, sd:.18 }] } };
const GSTYN = { bru:'Brute', rem:'Défense', omb:'Agilité', arc:'Arcane' };
const GEQB = [[1, 4, 60], [10, 4.5, 62], [20, 4.9, 65], [30, 5.7, 69], [40, 6.3, 73], [60, 23.7, 133], [90, 68.6, 284], [120, 100, 420]]; // stat de base typique d'un cogneur au niveau L : [niveau, force/agilité/vitesse/magie, PV] (mesuré sur les rivaux)
const gearBaseAt = (L, k) => { L = clamp(+L || 1, 1, 120); let i = 1; while (i < GEQB.length - 1 && GEQB[i][0] < L) i++; const a = GEQB[i - 1], c = GEQB[i], j = k === 'hp' ? 2 : 1; return a[j] + (c[j] - a[j])*(L - a[0])/(c[0] - a[0]); };
const GSW = 26; // poids du tirage « Set » avant le niveau d'objet 18 (petites panoplies : peu d'autres raretés à ce niveau)
let GSE = 26, GSBM = 0.5; // 19/12 : les petites panoplies tombent jusqu'au niveau d'objet GSE (exclu) ; entre GSB et GSE les grosses (niv. requis 20) tombent déjà en même temps (poids des petites ×GSBM) : on a le temps d'en réunir avant que les petites s'arrêtent
const GSB = 18; // niveau d'objet à partir duquel les grosses panoplies remplacent les petites (la 1re grosse a le niveau requis 20, à 2 près)
const GSETS = {}, GSM = 1.4, GSMS = { bru:1.2, rem:0.4, omb:0.8, arc:0.5 }; // GSM : les petits sets (niv. 5-25) pèsent un peu plus que leur formule brute, les valeurs entières y sont minuscules
[[20, [['gla', 'du Gladiateur', 'bru'], ['gar', 'du Garde', 'rem'], ['ade', 'de l’Adepte', 'arc'], ['fur', 'du Furtif', 'omb']]],
 [40, [['ber', 'du Berserker', 'bru'], ['bas', 'du Bastion', 'rem'], ['ora', 'de l’Oracle', 'arc'], ['rod', 'du Rôdeur', 'omb']]],
 [60, [['bou', 'du Bourreau', 'bru'], ['omb', 'de l’Ombre', 'omb'], ['sor', 'du Sorcier', 'arc'], ['sen', 'de la Sentinelle', 'rem']]],
 [80, [['con', 'du Conquérant', 'bru'], ['col', 'du Colosse', 'rem'], ['arh', 'de l’Archimage', 'arc'], ['spe', 'du Spectre', 'omb']]],
 [90, [['tit', 'du Titan', 'bru'], ['imm', 'de l’Immortel', 'rem'], ['cos', 'du Cosmos', 'arc']]]].forEach(([lv, L], ti) => L.forEach(([k, n, y]) => {
  const m = 1 + 0.12*ti, ST = ['hp', 'str', 'agi', 'spd', 'mag'];
  GSETS[k] = { n, f:GSTY[y].f, lv, sty:y, b:GSTY[y].b.map(o => Object.fromEntries(Object.entries(o).map(([q, v]) => [q, ST.includes(q) ? Math.max(1, Math.round(v*0.65*m*1.25*gearBaseAt(lv, q))) : Math.round(v*100*m)/100]))) }; /* bonus de stats d'une panoplie : points FIXES (« +5 Force ») calés sur la stat typique du niveau de la panoplie ; les effets de combat restent des fractions */
  { const t4 = GSETS[k].b[2], sc = f => Object.fromEntries(Object.entries(t4).map(([q, v]) => [q, ST.includes(q) ? Math.max(1, Math.round(v*f)) : Math.round(v*f*100)/100])); GSETS[k].b.push(sc(1.3), sc(1.6)); } // 6 pièces : ×1,3 le palier à 4 ; 8 pièces : ×1,6 (recalé 13/12, banc : équipement trop lourd à haut niveau)
}));
// 19/12 : PETITES PANOPLIES de début de jeu (4 pièces, paliers à 2/3/4) : 8 sets (2 par style) qui tombent du niveau 5 au niveau 17 (les grosses prennent le relais dès le niveau d'objet 18). Chaque set ne porte que 4 types de pièces (motifs de recouvrement ≥ 2 : deux petits sets se partagent au moins 2 types) et UNE SEULE petite panoplie peut dépasser 2 pièces à la fois (gsCap).
const GSMALL = [['sol', 'du Soldat', 'bru', ['head', 'legs', 'feet', 'arms']], ['pil', 'du Pillard', 'bru', ['head', 'legs', 'feet', 'arms']], ['vei', 'du Veilleur', 'rem', ['head', 'chest', 'legs', 'neck']], ['mil', 'du Milicien', 'rem', ['head', 'chest', 'legs', 'neck']],
  ['pis', 'du Pisteur', 'omb', ['head', 'feet', 'neck', 'ring']], ['mar', 'du Maraudeur', 'omb', ['head', 'feet', 'neck', 'ring']], ['app', 'de l’Apprenti', 'arc', ['legs', 'arms', 'neck', 'ring']], ['mys', 'du Mystique', 'arc', ['legs', 'arms', 'neck', 'ring']]];
GSMALL.forEach(([k, n, y, t]) => { const ST = ['hp', 'str', 'agi', 'spd', 'mag'], B = GSTY[y].b, mix = (a, c, x) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(c)])].map(q => [q, (a[q] || 0)*(1 - x) + (c[q] || 0)*x])), M = GSMS[y], sc = o => Object.fromEntries(Object.entries(o).map(([q, v]) => [q, ST.includes(q) ? Math.max(1, Math.round(v*0.65*1.25*GSM*M*gearBaseAt(12, q))) : Math.round(v*M*100)/100]));
  GSETS[k] = { k, n, f:GSTY[y].f, lv:5, sty:y, max:4, types:t, b:[sc(B[0]), sc(mix(B[0], B[1], 0.5)), sc(B[1])] }; if (y === 'omb') { GSETS[k].b.forEach(o => { delete o.spd; }); } }); // Agilité : pas de Vitesse dans les petits sets (trop forte avec des valeurs entières minuscules)
// Bonus d'effets de panoplie lus par le moteur (0 si aucun) : bst() pour w, wc, wt, s, sd, p ; esquive et parade directement
const gfx = (f, k) => { if (!f || !f.gear) return 0; let v = 0; for (const g of gearSets(f)) v += GSETS[g.k].b[g.tier - 1][k] || 0; return v*(1 + gMulS(f)); };
// panoplies qui peuvent tomber à un niveau donné : niveau requis atteint (à 2 près) et pas plus de 35 niveaux en dessous
const gsetPool = L => { const sm = Object.keys(GSETS).filter(k => GSETS[k].max === 4); if (L < GSB) return L >= 5 ? sm : [];  const lv = [...new Set(Object.values(GSETS).filter(g => !g.max && g.lv <= L + 2).map(g => g.lv))].sort((x, y) => y - x).slice(0, 2); const big = Object.keys(GSETS).filter(k => lv.includes(GSETS[k].lv)).sort((x, y) => GSETS[y].lv - GSETS[x].lv); return L < GSE ? big.concat(sm) : big; }; // les deux paliers les plus hauts accessibles (3 panoplies chacun) : on peut finir le précédent tout en visant le suivant
// affinité du cogneur avec un style de panoplie (0 à 1) : armes = Brute, sorts et familiers = Arcane, passifs défensifs = Défense
function gsAff(b){ const a = { bru:0, rem:0, arc:0 }; for (const id of b.sk || []) { const q = SK[id]; if (!q) continue; if (isPet(id) || q.k === 'Sort') a.arc++; else if (isWpn(id)) a.bru++; else if (['pierre', 'acro', 'bouclier', 'contre', 'regen', 'vampire'].includes(id)) a.rem++; } const t = a.bru + a.rem + a.arc || 1; return { bru:a.bru/t, rem:a.rem/t, arc:a.arc/t }; }
const gQ = it => it.q || 0;
const GSLW = { head:1, chest:1.4, legs:1.1, feet:0.9, arms:1, neck:0.8, ring:0.7 }, GKEY = { hp:'PV', str:'Force', agi:'Agilité', spd:'Vitesse', mag:'Magie' };
const GEARM = 2; // les cartes de statistiques pures ont disparu : les pièces des cogneurs de l'écurie (pas celles des adversaires) donnent plus
const gearBudOld = it => (it.rv ? 1 : it.m != null ? it.m : GEARM)*(0.8 + 0.04*(it.l || 1))*(1 + 0.3*(gQ(it) === GSET ? 3 : gQ(it)))*(GSLW[it.s] || 1);
const GSEC = [0, 0, 1, 2, 3]; // 1re statistique secondaire selon la rareté : aucune avant « rare », puis rare 1, épique 2, légendaire 3 (une panoplie compte comme épique) ; les autres secondaires (familles à 3 stats ou plus, panoplies) restent proportionnelles au budget
const gearBud = it => gearWorth(it); // valeur d'une pièce (sert au rangement et à gearPreview)
function gearStatsOld(it){ const o = {}, B = gearBudOld(it), F = GFAM[it.f] || GFAM.rem, ks = Object.keys(F.s).sort((a, c) => F.s[c] - F.s[a]), top = ks[0];
  if (it.m == null) { for (const k in F.s) { let v = Math.round(B*F.s[k]); if (k === top) v = Math.max(1, v); /* pièces d'avant la refonte : plancher de 1 sur toutes les caractéristiques */ v = Math.max(1, v); if (v > 0) o[k] = v*(k === 'hp' ? 6 : 1); } return o; }
  // pièces neuves : chaque palier de rareté ajoute au moins +1 à la caractéristique principale (à bas niveau, les arrondis donnaient les mêmes chiffres du commun au légendaire) ; la 1re secondaire a un plancher selon la rareté
  const lk = (0.8 + 0.075*(it.l || 1))/(0.8 + 0.04*(it.l || 1)), /* la courbe de niveau est plus raide que le budget de base : à haut niveau, le niveau d'objet se voit encore au-dessus des planchers de rareté */ qe = gQ(it) === GSET ? 3 : Math.min(4, gQ(it)), nat = q => Math.round(gearBudOld(Object.assign({}, it, { q }))*lk*F.s[top]);
  let P = Math.max(1, nat(0)); for (let q = 1; q <= qe; q++) P = Math.max(nat(q), P + 1);
  for (const k of ks) { let v = k === top ? P : k === ks[1] ? GSEC[qe] : Math.round(B*lk*F.s[k]); if (v > 0) o[k] = v*(k === 'hp' ? 6 : 1); } return o; }
// ---------- Équipement v2 (13/12) : stats principales / secondaires tirées au hasard, valeur qui monte avec la rareté ET le niveau d'objet ----------
// Rareté : commun 1 principale ; peu commun 1P+1S ; rare 1P+2S ; épique 2P+2S ; légendaire 3P+2S (une pièce de panoplie compte comme épique). Stats distinctes parmi PV, Force, Agilité, Vitesse, Magie.
// Valeur d'une stat = un POURCENTAGE de la stat de base du porteur (PV compris : plus d'unité ×6), tiré dans une fourchette qui monte avec la rareté (principale > secondaire) et avec le niveau d'objet (courbe S(L) : 1 au niveau 1, 2,8 au 90).
// Les pourcentages sont écrits dans la pièce (it.g, it.np) : elle ne se recalcule jamais. Ils s'ajoutent pour TOUT l'équipement puis le total est arrondi une seule fois (statParts) : arrondir pièce par pièce, avec un plancher de 1 par stat,
// donnait +1 partout sur des statistiques de base de 4 à 26 (équipement 2 à 3 fois trop lourd entre les niveaux 30 et 70). Garantie de bas niveau : toute stat présente sur une pièce portée rapporte au moins +1 au total.
// Les stats de base (hors cartes) ne montent pas avec les cartes multiplicatives : l'équipement ne s'emballe pas avec hercule, colosse, immortel…
const GST5 = ['hp', 'str', 'agi', 'spd', 'mag'], GSTR = [[1, 0], [1, 1], [1, 2], [2, 2], [3, 2]];
const GEQ = { fx:1, P:[[2, 4], [3, 6], [4, 7], [5, 9], [6, 10]], S:[null, [1, 3], [2, 4], [3, 5], [4, 6]], k:1, rv:1 }; // P / S : fourchettes en % à la référence du niveau 90 (S = 1) ; k : échelle globale ; rv : échelle des pièces de rivaux
const GEQS = [[1, 1], [20, 1.2], [40, 1.5], [60, 1.9], [70, 1.95], [80, 2.1], [90, 2.3], [120, 3.2]]; // courbe de niveau d'objet S(L), interpolée
const gearScale = L => { L = clamp(+L || 1, 1, 120); let i = 1; while (i < GEQS.length - 1 && GEQS[i][0] < L) i++; const a = GEQS[i - 1], c = GEQS[i]; return (a[1] + (c[1] - a[1])*(L - a[0])/(c[0] - a[0]))/2.8; };
const gearQi = it => gQ(it) === GSET ? 3 : Math.min(4, gQ(it));
// pourcentage d'une stat : u (0 à 1) = position dans la fourchette
const GEQK = { hp:1, o:1 }; // 14/12 : échelle des valeurs fixes (recalée au banc)
// 16/12 : multiplicateur d'échelle par niveau d'objet (les valeurs fixes pesaient +65-88 % de puissance au niv. 10 mais 4-16 % aux niv. 60-90) : agrandit les valeurs à partir du niv. 30, réglé au banc (bench/gw.js)
const GEQL = [[1, 1], [20, 1], [30, 1], [40, 1], [60, 1], [90, 1], [120, 1]], gearLvM = L => { L = clamp(+L || 1, 1, 120); let i = 1; while (i < GEQL.length - 1 && GEQL[i][0] < L) i++; const a = GEQL[i - 1], c = GEQL[i]; return a[1] + (c[1] - a[1])*(L - a[0])/(c[0] - a[0]); };
const gearVal = (s, prin, q, L, u, rv, k) => { const r = (prin ? GEQ.P : GEQ.S)[q] || GEQ.S[1], x = (r[0] + (r[1] - r[0])*u)*gearScale(L)*gearLvM(L)*(GSLW[s] || 1)*GEQ.k*(rv ? GEQ.rv : 1);
  if (GEQ.fx && k) { const y = x/100*gearBaseAt(L, k)*(k === 'hp' ? GEQK.hp : GEQK.o); const vr = (0.7 + 0.6*u)*(prin ? 1.2 : 0.85); /* 02/01 : le plancher ne rend plus toutes les stats égales (légendaire 21 ×5) : il varie avec le tirage et la place (principale / secondaire) */ return k === 'hp' ? Math.max(Math.round(10*0.3*(1 + 0.4*(q || 0))*(1 + (L || 1)/15)*vr), Math.round(y)) : Math.max(Math.round(3*(1 + 0.4*(q || 0))*(1 + (L || 1)/15)*vr)/10, Math.round(y*10)/10); } /* plancher 0,3 (commun) → 0,8 (légendaire) : à bas niveau la rareté se voit sur la valeur, plus seulement sur le nombre de stats (agent guerrier) */ /* valeur fixe en points (« +3 Force », « +12 PV ») */
  return Math.max(1, Math.round(x)); };
/* 30/12 : Force et Magie s'excluent sur une pièce : une pièce qui a l'une n'a jamais l'autre (anciennes pièces gardées telles quelles) */
const GEQR = { on:true, f:[0.9, 1.1] };
const GFOF = { hp:'rem', str:'bru', agi:'fuy', spd:'vit', mag:'arc' };
function gearFill(it, b, rv){ // tire les stats d'une pièce neuve (b : porteur ; une race sans Force n'en reçoit pas)
  const q = gearQi(it), L = it.l || 1, no = (RACES[raceOf(b)] || {}).no || [], pool = GST5.filter(k => !no.includes(k)), fam = it.set ? (GSETS[it.set].f === 'bru' ? { str:1 } : GFAM[GSETS[it.set].f].s) : (GFAMP[it.f] || null), n = Math.min(GSTR[q][0] + GSTR[q][1], pool.length), g = {}, blk = new Set();
  for (let i = 0; i < n; i++) { const pr = i < GSTR[q][0]; let w = pool.map(k => (pr && blk.has(k)) ? 0 : fam && fam[k] ? 3 : 1); if (!w.some(v => v > 0)) w = pool.map(() => 1); if (i === 0 && !it.set && fam && pool.some(k => fam[k])) w = pool.map(k => fam[k] ? 1 : 0); /* 30/12 (agent robot) : la première stat principale d'une pièce suit TOUJOURS sa matière (une épique « de rempart » donnait Agilité/Vitesse/Magie) */ let r = rnd()*w.reduce((a, v) => a + v, 0), j = 0; for (; j < pool.length - 1; j++) { r -= w[j]; if (r <= 0) break; } const k = pool.splice(j, 1)[0]; if (pr) { if (k === 'str') blk.add('mag'); if (k === 'mag') blk.add('str'); } /* 31/12 : Force et Magie ne sont plus exclusives : en stat SECONDAIRE elles peuvent se cumuler (un guerrier qui lance des sorts) ; en principale, jamais les deux */ g[k] = gearVal(it.s, pr, q, L, rnd(), rv, k); }
  it.g = g; if (GEQ.fx) it.fx = 1; if (q >= 3 && !it.rv) { const pk = Object.keys(g).find(k => k === 'str' || k === 'mag' || k === 'agi'); if (pk) it.req = { [pk]:Math.max(2, Math.round((pk === 'mag' ? magTyp(L) : pk === 'agi' ? 0.8*fmTyp(L) : fmTyp(L))*GEQR.f[q - 3])) }; } /* 31/12 D4 : pièce épique/légendaire = prérequis sur sa stat principale offensive (Force, Magie ou Agilité) */ it.np = Math.min(GSTR[q][0], n); if (!it.set) it.f = GFOF[Object.keys(g)[0]] || 'rem'; return it;
}
// stat de base d'un porteur (PV et Force…, hors cartes) et points réels d'une pièce pour lui : pièce v2 = % de sa base ; ancienne pièce = points fixes
const gearBase = (b, k) => (k === 'mag' && b.mag == null ? b.str : b[k]) || 0;
const gearPts = (it, b) => { const g = gearStats(it), o = {}; for (const k in g) o[k] = it.g && !it.fx ? g[k]/100*gearBase(b, k) : g[k]; return o; };
const gearWorth = it => { const g = gearStats(it); let v = 0; for (const k in g) v += it.fx ? g[k]/(k === 'hp' ? 6 : 1) : it.g ? g[k]/(k === 'hp' ? 6 : 10) : g[k]/(k === 'hp' ? 6 : 1); return v; }; // ordre de grandeur indépendant du porteur (rangement)
// lignes d'affichage : principales d'abord ; fourchette possible [min, max] en % pour une pièce v2 (anciennes pièces : la plus forte compte comme principale, pas de fourchette)
function gearRows(it){ const g = gearStats(it), ks = Object.keys(g), np = it.g ? (it.np || 1) : 1, q = gearQi(it), L = it.l || 1;
  return ks.map((k, i) => ({ k, v:g[k], p:i < np, pc:!!it.g && !it.fx, r:it.g ? [gearVal(it.s, i < np, q, L, 0, it.rv, it.fx ? k : null), gearVal(it.s, i < np, q, L, 1, it.rv, it.fx ? k : null)] : null })); }
function gearStats(it){ return it.g || gearStatsOld(it); }
const gearName = (it, race) => `${gtName(it.s, race || gearRace())} ${it.set ? GSETS[it.set].n : GFAM[it.f].n}`;
const gearOf = b => b && b.gear ? Object.keys(GSLOT).map(k => b.gear[k]).filter(it => it && (it.rv || gearOk(b, it))) : [];

const gearOk = (b, it) => (!it.req || !b.stp || reqMeet(reqTotNG(b), it.req)) && (b.lvl || 1) >= (it.set ? GSETS[it.set].lv : Math.max(1, (it.l || 1) - 2));
const gearLv = it => it.set ? GSETS[it.set].lv : it.l;
// Bonus de panoplie : 2, 3, 4, puis 6 et 8 pièces de la même panoplie (en pourcentage des statistiques du cogneur)
const GBK = { hp:'PV', str:'Force', agi:'Agilité', spd:'Vitesse', mag:'Magie', w:'de dégâts des armes', wc:'de critique', wt:'de cadence des armes', s:'de puissance des sorts', sd:'de dégâts sur la durée', p:'de force des familiers', dodge:'d’esquive', parry:'de parade' };
const gsTxt = (o) => Object.keys(o).filter(k => ['hp', 'str', 'agi', 'spd', 'mag'].includes(k) || Math.round(o[k]*100) >= 1).map(k => ['hp', 'str', 'agi', 'spd', 'mag'].includes(k) ? `+${sdv(k, o[k])} ${GBK[k]}` : `+${Math.round(o[k]*100)} % ${GBK[k]}`).join(', ');
const GST = [2, 3, 4, 6, 8], GSS = [2, 3, 4], gsThr = G => G.max === 4 ? GSS : GST, gsTier = (G, n) => gsThr(G).filter(t => n >= t).length;
// une seule petite panoplie peut dépasser 2 pièces : c = pièces par set ; renvoie les pièces EFFECTIVES (la plus avancée garde tout, les autres petites : 2 au plus)
function gsCap(c){ const e = Object.assign({}, c), sm = k => GSETS[k] && GSETS[k].max === 4, bs = {}; for (const k in c) if (sm(k)) { const y = GSETS[k].sty; if (!bs[y] || c[k] > c[bs[y]] || (c[k] === c[bs[y]] && k < bs[y])) bs[y] = k; } for (const k in c) if (sm(k) && bs[GSETS[k].sty] !== k) e[k] = 0; /* deux petites panoplies du même style ne se cumulent pas : seule la plus avancée compte */ let top = null; for (const k in c) if (sm(k) && e[k] > 0 && (top === null || c[k] > c[top] || (c[k] === c[top] && k < top))) top = k; for (const k in c) if (sm(k) && k !== top) e[k] = Math.min(e[k], 2); return e; }
const gU = G => G.max === 4 ? GUS[G.k] : GU[G.sty]; // paliers de panoplie : 2, 3 et 4 pièces, puis deux gros paliers à 6 et 8
function gearSets(b){ const c = {}; for (const it of gearOf(b)) if (it.set) c[it.set] = (c[it.set] || 0) + 1; const e = gsCap(c); return Object.keys(c).map(k => ({ k, n:c[k], e:e[k], tier:gsTier(GSETS[k], e[k]) })).filter(x => x.tier > 0); }
// Effet UNIQUE du set complet (8 pièces d'une même panoplie) : un par style. bru = 1 coup d'arme sur 4 inflige ×2 ; rem = survit une fois par combat à un coup mortel (1 PV) ; omb = après une esquive, le prochain coup ×2 ; arc = 1 sort sur 4 sans recharge.
const GU = { bru:{ i:'💥', n:'Coup de grâce', d:'1 coup d’arme sur 3 inflige ×2,5' }, rem:{ i:'🛡️', n:'Dernier rempart', d:'survit une fois par combat à un coup mortel (1 PV)' }, omb:{ i:'🌀', n:'Riposte fantôme', d:'après une esquive, +10 % d’esquive ; après une esquive, ton prochain coup ×3' }, arc:{ i:'🔮', n:'Écho arcanique', d:'1 sort sur 4 sans recharge' } };
function set8(f){ if (!f || !f.gear) return ''; for (const g of gearSets(f)) if (g.tier >= 5) return GSETS[g.k].sty; return ''; }
// effet unique d'une PETITE panoplie complète (4 pièces) : renvoie le style, sinon ''
function set4(f){ if (!f || !f.gear) return ''; for (const g of gearSets(f)) if (GSETS[g.k].max === 4 && g.tier >= 3) return g.k; return ''; }
const GUS = { sol:{ i:'💢', n:'Coup appuyé', d:'1 coup d’arme sur 3 inflige ×1,7' }, pil:{ i:'🪓', n:'Pillage', d:'+25 % de dégâts d’arme contre une cible sous 50 % de vie' },
  vei:{ i:'🍃', n:'Second vent', d:'une fois par combat, sous 30 % de vie : +10 % de PV' }, mil:{ i:'🧱', n:'Garde serrée', d:'−8 % de tous les dégâts subis' },
  pis:{ i:'👣', n:'Pas de côté', d:'après une esquive, ton prochain coup ×1,7' }, mar:{ i:'🦶', n:'Pied léger', d:'le 1er coup reçu du combat a 1 chance sur 2 d’être esquivé d’office' },
  app:{ i:'✨', n:'Étincelle', d:'1 sort sur 5 sans recharge' }, mys:{ i:'🔮', n:'Sort et lame', d:'après un sort, ton prochain coup d’arme ×1,5' } };
const fp = v => { v = Math.round(v*10)/10; return String(Math.abs(v) >= 10 ? Math.round(v) : v).replace('.', ','); }; // nombre court : un chiffre après la virgule sous 10
const gearTxt = it => { const r = gearRows(it), t = x => x.pc ? `+${x.v} % ${GKEY[x.k]}` : `+${sdv(x.k, x.v)} ${GKEY[x.k]}`, p = r.filter(x => x.p).map(t), q = r.filter(x => !x.p).map(t); return p.join(', ') + (q.length ? ' · ' + q.join(', ') : ''); };
// 18/12 : TABLEAU des stats, toujours 5 colonnes dans le même ordre (PV, Force, Agilité, Vitesse, Magie) : ligne 1 = la pièce (doré = principale, gris = secondaire, « · » = absente), ligne 2 = écart en points réels face à la pièce portée (▲ vert / ▼ rouge) quand il y a une pièce à comparer. Mêmes colonnes d'une carte à l'autre : tout est aligné.
const GTK = ['hp', 'str', 'agi', 'spd', 'mag'], GTL = { hp:'PV', str:'FOR', agi:'AGI', spd:'VIT', mag:'MAG' };
function gearChips(it, cmp, rng, b){ /* 02/01 : 3 LIGNES alignées (demande du responsable) : pièce portée / nouvelle pièce / écart (vert +, rouge −, rien si identique) ; mêmes 5 colonnes partout */
  const pt = x => x && b ? gearPts(x, b) : x ? gearStats(x) : null, a = pt(cmp), c = pt(it), has = !!a, val = (P, k) => { const n = sdv(k, P[k] || 0); return n > 0 ? `<i class="gtv">${n}</i>` : '<i class="gtv no">–</i>'; };
  const head = `<b class="gtl"></b>` + GTK.map(k => `<b class="gth" title="${GKEY[k]}">${GTL[k]}</b>`).join('');
  const rowA = has ? `<b class="gtl">Portée</b>` + GTK.map(k => val(a, k)).join('') : '';
  const rowC = `<b class="gtl${has ? ' nw' : ''}">${has ? 'Nouvelle' : 'Stats'}</b>` + GTK.map(k => val(c, k)).join('');
  let any = false; const rowD = has ? `<b class="gtl">Écart</b>` + GTK.map(k => { const x = sdv(k, c[k] || 0) - sdv(k, a[k] || 0); if (!x) return '<i class="gtd z"></i>'; any = true; return `<i class="gtd ${x > 0 ? 'up' : 'dn'}" title="${GKEY[k]} : ${x > 0 ? 'de plus' : 'de moins'} que la pièce portée">${x > 0 ? '+' : '−'}${Math.abs(x)}</i>`; }).join('') : '';
  /* 02/01 (responsable + 6 agents) : on ne garde que l'ÉCART quand il y a une pièce portée ; drapeaux effet spécial / panoplie sur la portée ET la nouvelle ; ligne « Toi » = tes vraies stats avant → après (passifs et paliers compris) */
  const fl = (x, lab) => { const o = []; if (x && x.fxe && FXE[x.fxe.k]) o.push(`✨ ${FXE[x.fxe.k].n}`); if (x && x.set && GSETS[x.set]) o.push(`🧩 ${GSETS[x.set].n}`); return o.length ? `<i class="gtf" title="${lab}">${lab} : ${o.join(' · ')}</i>` : ''; };
  const fls = has ? fl(cmp, 'Portée') + fl(it, 'Nouvelle') : fl(it, 'Cette pièce');
  let me = ''; try { if (b && has !== null && typeof lootSlot === 'function' && st.roster.includes(b) && !(b.gear && Object.values(b.gear).includes(it))) { const c2 = Object.assign(Object.create(Object.getPrototypeOf(b)), b, { gear:Object.assign({}, b.gear) }); c2.gear[lootSlot(b, it)] = it; const c1 = Object.assign(Object.create(Object.getPrototypeOf(b)), b, { gear:Object.assign({}, b.gear) }), /* 02/01 (simulation 11) : les deux côtés sont des clones, sinon les points non placés comptaient d'un seul côté (177 → 159 pour des bottes sans Vitesse) */ P0 = statParts(c1), P1 = statParts(c2), ch = GTK.filter(k => sdv(k, P1[k].total) !== sdv(k, P0[k].total)).map(k => `<i class="${P1[k].total > P0[k].total ? 'up' : 'dn'}">${GTE[k]}${sdv(k, P0[k].total)}<em>›</em><b>${sdv(k, P1[k].total)}</b></i>`); me = `<span class="gtme" title="Tes statistiques totales (passifs, paliers et équipement compris) si tu équipes cette pièce"><b>Toi</b>${ch.length ? ch.join('') : '<i>aucun changement de stats</i>'}</span>`; } } catch (_) {}
  return `<span class="gtab g3" role="table" aria-label="Statistiques : ${has ? 'écart avec la pièce portée' : 'la pièce'}">${head}${has ? (any ? rowD : '<b class="gtl">Écart</b><i class="gtd z" style="grid-column:2/-1;text-align:left;opacity:.8">identique</i>') : rowC}</span>${fls ? `<span class="gtfl">${fls}</span>` : ''}${me}${fxeHtml(it)}`; }
const GTE = { hp:'❤️', str:'💪', agi:'🐱', spd:'💨', mag:'🔮' };
const gearHtml = it => `<span style="color:${GRAR[gQ(it)].c}"><b>${GTYPES[it.s][1]} ${esc(gearName(it))}</b></span> <span class="dim small">${esc(GRAR[gQ(it)].n)} · niv. ${it.set ? 'requis ' : ''}${gearLv(it)} · ${gearTxt(it)}</span>${it.set ? gsBlock(it) : ''}`;
const gearHead = (it, b, full) => `<span style="color:${GRAR[gQ(it)].c}"><b>${GTYPES[it.s][1]} ${esc(gearName(it))}</b></span> <span class="dim small">${esc(GRAR[gQ(it)].n)} · niv. ${it.set ? 'requis ' : ''}${gearLv(it)}</span>${it.set ? gsBlock(it, b, full) : ''}`;
const GSYC = { bru:'#ff6a3d', rem:'#8f9bff', omb:'#22d3ee', arc:'#e879f9' };
function gsBlock(it, b, full){ const G = GSETS[it.set], bb = b || st.roster[cur], cc = {}; for (const x of (bb ? gearOf(bb) : [])) if (x.set) cc[x.set] = (cc[x.set] || 0) + 1; const n = cc[it.set] || 0, ne = gsCap(cc)[it.set] || 0, c = GSYC[G.sty], T = gsThr(G), mx = G.max || 8, t = gsTier(G, ne), capd = ne < n;
  const li = q => `<li class="${ne >= T[q] ? 'on' : q === t ? 'nx' : ''}"><span class="gsn">${T[q]}</span><span class="gsx">${gsTxt(G.b[q]).split(', ').map(x => `<i>${x}</i>`).join('')}${q === t && ne < T[q] ? `<em class="gsm">encore ${T[q] - ne}</em>` : ''}</span></li>`;
  const all = `<ul class="gst">${G.b.map((o, q) => li(q)).join('')}</ul>`;
  return `<div class="gset" style="--gc:${c}"><div class="gsh"><b>🛡️ Panoplie ${esc(G.n)}</b><span class="gsy">${n} / ${mx} pièces · ${G.max ? 'Petite · ' : ''}${GSTYN[G.sty]}</span></div>${capd ? `<div class="gsw small" style="color:#ffcf6a">⚠ Une seule petite panoplie complète à la fois : celle-ci est limitée à 2 pièces.</div>` : ''}${full ? `<div class="gsw small">${t ? `✔ Bonus actifs avec ${ne} pièces : <b>${esc(gsTxt(G.b[t - 1]))}</b>` : 'Aucun bonus actif (2 pièces nécessaires).'}</div>${all}` : `<ul class="gst">${[t - 1, t].filter(q => q >= 0 && q < G.b.length).map(li).join('')}</ul>`}<div class="gsu" style="opacity:${ne >= mx ? 1 : .75}">${gU(G).i} <b>Set complet (${mx}) : ${gU(G).n}</b> · ${gU(G).d}</div>${full ? '' : `<details class="gsall"><summary>Tous les paliers</summary>${all}</details>`}</div>`; }
// 18/12 : bonus de panoplie d'un équipement donné (pièces dont le niveau requis est atteint) : { o : bonus cumulés par clé, c : pièces par set, u : styles à effet unique }
function setBon(b, gear){ const c = {}; for (const k of Object.keys(GSLOT)) { const it = gear[k]; if (it && it.set && (it.rv || gearOk(b, it))) c[it.set] = (c[it.set] || 0) + 1; } const o = {}, u = [], e = gsCap(c); for (const s in c) { const G = GSETS[s], t = gsTier(G, e[s]); if (t > 0) { for (const q in G.b[t - 1]) o[q] = (o[q] || 0) + G.b[t - 1][q]; if (t >= gsThr(G).length) u.push(s); } } return { o, c, e, u }; }
// comparaison de panoplie : équiper `it` à la place de `old` (null = emplacement libre) ; renvoie '' si aucune panoplie n'est concernée ; A = avant, B = après (tableaux d'équipement complets)
/* bandeau lisible tout en haut de la carte de butin : la pièce est-elle de panoplie, remplace-t-elle une pièce de panoplie ? */
function setBanner(b, it, old, slot){
  if (!b || !it || !(it.set || (old && old.set))) return '';
  const g0 = Object.assign({}, b.gear || {}); if (old) g0[slot] = old; else delete g0[slot]; const g1 = Object.assign({}, g0); g1[slot] = it;
  const A = setBon(b, g0), B = setBon(b, g1), nm = k => GSETS[k].n, mx = k => GSETS[k].max || 8, out = [];
  if (it.set) { const k = it.set, a = A.c[k] || 0, c = B.c[k] || 0; out.push(`<div class="sbn on" style="--gc:${GSYC[GSETS[k].sty]}"><i aria-hidden="true">🧩</i><span><b>PIÈCE DE PANOPLIE</b>${esc(nm(k))} · <em>${a} → ${c} / ${mx(k)}</em> pièces${c > a ? ' <u>+1</u>' : ''}</span></div>`); }
  if (old && old.set && old.set !== it.set) { const k = old.set, a = A.c[k] || 0, c = B.c[k] || 0; out.push(`<div class="sbn off"><i aria-hidden="true">⚠️</i><span><b>REMPLACE UNE PIÈCE DE PANOPLIE</b>${esc(nm(k))} · <em>${a} → ${c} / ${mx(k)}</em> pièces <u>−1</u></span></div>`); }
  return out.join('');
}
function setCmpHtml(b, it, old, slot){
  if (!b || !it || !((it.set) || (old && old.set))) return '';
  const g0 = Object.assign({}, b.gear || {}); if (old) g0[slot] = old; else delete g0[slot]; const g1 = Object.assign({}, g0); g1[slot] = it; // état sans / avec la pièce
  const A = setBon(b, g0), B = setBon(b, g1), ids = [...new Set([it.set, old && old.set].filter(Boolean))];
  const U = k => k === 'hp' ? 'PV' : (GBK[k] || k), fx = k => !['hp', 'str', 'agi', 'spd', 'mag'].includes(k);
  const lines = ids.map(sid => { const G = GSETS[sid], a = A.c[sid] || 0, c = B.c[sid] || 0, ae = A.e[sid] || 0, ce = B.e[sid] || 0, ta = gsTier(G, ae), tb = gsTier(G, ce), col = GSYC[G.sty], mx = G.max || 8;
    const act = (n, t) => t ? `<b>${n}</b> pièce${n > 1 ? 's' : ''} : ${esc(gsTxt(G.b[t - 1]))}` : `<b>${n}</b> pièce${n > 1 ? 's' : ''} : aucun bonus`, lim = ce < c ? ' <span style="color:#ffcf6a">⚠ limité à 2 (une seule petite panoplie complète)</span>' : '';
    const none = !ta && !tb; return `<div class="scl" style="--gc:${col}"><div class="scn">🧩 ${esc(G.n)} <em>${a} → ${c} / ${mx}</em></div>${none ? '' : `<div class="small dim">Avant : ${act(a, ta)}</div><div class="small ${c !== a ? '' : 'dim'}">Après : ${act(ce, tb)}${lim}${tb === gsThr(G).length ? ` · ${gU(G).i} ${gU(G).n}` : ''}</div>`}</div>`; }).join('');
  const ks = [...new Set([...Object.keys(A.o), ...Object.keys(B.o)])], dif = ks.map(k => [k, (B.o[k] || 0) - (A.o[k] || 0)]).filter(([k, d]) => Math.abs(d) > 1e-9);
  const chip = ([k, d]) => { const v = fx(k) ? Math.round(Math.abs(d)*100) + ' %' : fp(Math.abs(d)); return `<i class="${d > 0 ? 'up' : 'dn'}"><b>${d > 0 ? '▲ +' : '▼ −'}${v}</b> ${U(k)}</i>`; };
  const uq = (B.u.length > A.u.length ? `<i class="up"><b>▲ Effet unique</b> ${B.u.map(y => gU(GSETS[y]).n).join(', ')}</i>` : A.u.length > B.u.length ? `<i class="dn"><b>▼ Effet unique perdu</b> ${A.u.map(y => gU(GSETS[y]).n).join(', ')}</i>` : '');
  // total : pièce + panoplie, sur les 5 statistiques
  const pa = old ? gearPts(old, b) : {}, pb = gearPts(it, b), tot = ['hp', 'str', 'agi', 'spd', 'mag'].map(k => [k, (pb[k] || 0) - (pa[k] || 0) + ((B.o[k] || 0) - (A.o[k] || 0))]).filter(([k, d]) => Math.round(Math.abs(d)*10) > 0);
  const pn = (ic, t, body, c) => `<section class="lpn" style="--pc:${c}"><h5 class="lph"><i aria-hidden="true">${ic}</i>${t}</h5>${body}</section>`;
  const bil = `${dif.length || uq ? `<span class="lts gcs">${dif.map(chip).join('')}${uq}</span>` : ''}${tot.length || !(dif.length || uq) ? `<span class="lts gcs">${tot.length ? tot.map(chip).join('') : '<i class="g2">Aucune différence</i>'}</span>` : ''}`;
  return `<div class="scmp">${pn('🧩', ids.length > 1 ? 'Panoplies' : 'Panoplie', lines, '#e0b84a')}${dif.length || uq ? pn('🎯', 'Bilan', bil, '#7dd3a0') : ''}</div>`; }
// butin : une pièce de temps en temps après une victoire, niveau de l'adversaire, rareté qui monte avec le niveau ; elle rejoint le coffre du cogneur
// Tirage par poids, comme dans la plupart des jeux de butin : commun 100, peu commun 40, rare 14, épique 4, légendaire 1,5, Set 2,5 (≈ 2 à 5 % des pièces) ; le niveau favorise un peu les raretés hautes.
// Pour le Set, la panoplie déjà la plus avancée (équipée ou au coffre) est favorisée une fois sur deux, pour qu'on puisse la compléter.
function gearRoll(L, lvBoost = 0){
  const w0 = rarW(L), m = 1 + lvBoost, W = [w0[0], w0[1], w0[2]*m, L < 6 ? 0 : w0[3]*m, L < 12 ? 0 : w0[4]*m, gsetPool(L).length && !LT.noset ? (L < GSE ? GSW : 14) : 0]; /* pas d'épique avant le niveau 6 ni de légendaire avant le 12 */ let r = rnd()*W.reduce((a, v) => a + v, 0), q = 0;
  for (; q < W.length - 1; q++) { r -= W[q]; if (r <= 0) break; } return q;
}
/* 01/01 : EFFETS UNIQUES SUR PIÈCES (pilote, demande du responsable ; avis de 2 experts). Une pièce ÉPIQUE ou LÉGENDAIRE (hors panoplie) porte un effet tiré selon sa matière ; sa valeur est tirée dans une plage qui monte avec le niveau d'objet (plages voisines qui se chevauchent) et qui est un peu biaisée vers le bas ; le cumul de toutes les pièces est plafonné par effet. FXE.on=false éteint tout. */
const FXE = { on:true, q0:3, leg:1.25, bias:1.25,
  esq:{ n:'Esquive', ico:'💨', t:v => `+${fxp(v)} % d’esquive`, a:[0.02, 0.04], b:[0.10, 0.18], cap:0.18, m:['fuy', 'vit', 'rem', 'arc'] },
  crit:{ n:'Critique', ico:'🎯', t:v => `+${fxp(v)} % de critique`, a:[0.03, 0.05], b:[0.10, 0.20], cap:0.30, m:['fuy', 'vit'] },
  ult:{ n:'Ultime', ico:'🌟', t:v => `Ultime chargé ${fxp(v)} % plus vite`, a:[0.08, 0.15], b:[0.25, 0.50], cap:0.5, m:['arc', 'vit', 'bru'] },
  stun:{ n:'Choc', ico:'💫', t:v => `+${fxp(v)} % de chance d’étourdir (coups d’arme)`, a:[0.02, 0.04], b:[0.06, 0.12], cap:0.15, m:['bru', 'rem'] },
  dot:{ n:'Braise et venin', ico:'🔥', t:v => `${fxp(v)} % de chance d’ajouter brûlure ou poison (coups d’arme)`, a:[0.08, 0.15], b:[0.20, 0.40], cap:0.4, m:['bru', 'fuy'] },
  elan:{ n:'Élan', ico:'⚡', t:v => `Après une esquive, ton prochain coup fait +${fxp(v)} %`, a:[0.15, 0.30], b:[0.50, 0.90], cap:0.9, max:1, m:['bru', 'fuy', 'vit'] } };
const fxp = v => String(Math.round(v*1000)/10).replace('.', ',');
function fxeRoll(it, L){ if (!FXE.on || it.set || it.q < FXE.q0 || it.q > 4) return; const ks = Object.keys(FXE).filter(k => FXE[k] && FXE[k].m && FXE[k].m.includes(it.f)); if (!ks.length) return;
  const k = pick(ks), E = FXE[k], t = Math.min(1, Math.max(0, (L - 1)/99)), m = it.q === 4 ? FXE.leg : 1, lo = (E.a[0] + (E.b[0] - E.a[0])*t)*m, hi = (E.a[1] + (E.b[1] - E.a[1])*t)*m, u = Math.pow(rnd(), FXE.bias);
  it.fxe = { k, v:Math.round((lo + (hi - lo)*u)*200)/200, lo:Math.round(lo*200)/200, hi:Math.round(hi*200)/200 }; }
// cumul des effets des pièces portées (plafonné par effet) ; calculé une fois par combattant
function fxeOf(f){ const o = {}; if (!FXE.on || !f || !f.gear) return o; for (const it of gearOf(f)) { const e = it.fxe; if (!e || !FXE[e.k]) continue; o[e.k] = FXE[e.k].max ? Math.max(o[e.k] || 0, e.v) : (o[e.k] || 0) + e.v; } for (const k in o) o[k] = Math.min(FXE[k].cap, o[k]); return o; }
const fxeHtml = it => { const e = it && it.fxe; if (!e || !FXE[e.k]) return ''; const E = FXE[e.k], pc = e.hi > e.lo ? Math.round(100*(e.v - e.lo)/(e.hi - e.lo)) : 100; return `<span class="fxe" title="${E.n} : valeur ${fxp(e.v)} % dans la plage de cette pièce ${fxp(e.lo)}–${fxp(e.hi)} %"><span class="fxi" aria-hidden="true">${E.ico}</span><span class="fxt">${E.t(e.v)}</span><span class="fxg" aria-hidden="true"><i style="width:${pc}%"></i></span></span>`; };
function gearMake(b, L, q){
  const it = { s:pick(Object.keys(GTYPES)), f:pick(GMAT), q, l:L, id:Date.now().toString(36) + Math.floor(rnd()*1e5).toString(36) }; // stats tirées par gearFill (équipement v2) ; les pièces d'avant n'ont pas de it.g et gardent leurs anciennes stats
  if (q === GSET) { const ks = gsetPool(L); if (!ks.length) it.q = 4; else {
    const have = {}; for (const x of [...gearOf(b), ...(b.lt || []), ...(b.lp || [])].map(y => y.it || y).filter(y => y && y.s)) if (x.set) (have[x.set] ||= new Set()).add(x.s);
    const best = ks.slice().sort((a, c) => ((have[c] || []).size || 0) - ((have[a] || []).size || 0))[0];
    const af = gsAff(b), sw = k => { const y = GSETS[k].sty === 'omb' ? 'rem' : GSETS[k].sty; return (0.4 + 2*af[y])*(GSETS[k].lv === GSETS[ks[0]].lv ? 1.4 : 1)*(GSETS[k].max && L >= GSB ? GSBM : 1); }; let rr = rnd()*ks.reduce((t, k) => t + sw(k), 0), pk = ks[ks.length - 1]; for (const k of ks) { rr -= sw(k); if (rr <= 0) { pk = k; break; } }
    it.set = (have[best] && (have[best].size || 0) >= 2 && rnd() < 0.5) ? best : pk; it.f = GSETS[it.set].f; const G = GSETS[it.set]; it.l = G.max ? Math.max(G.lv, L) : G.lv;
    const own = G.types || Object.keys(GTYPES), miss = own.filter(k => !(have[it.set] && have[it.set].has(k))); it.s = (miss.length && rnd() < 0.75) ? pick(miss) : pick(own); } }
  const out = gearFill(it, b); fxeRoll(out, L); return out;
}
