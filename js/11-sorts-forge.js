// ---------- Forge des sorts : des cartes fusionnent, cogneur par cogneur ----------
// Sort + sort : une nouvelle carte (ajoutée au catalogue après le calcul des tirages : jamais proposée comme récompense).
// Arme + sort élémentaire : l'arme garde son nom et gagne un effet (b.imb). Animal + sort élémentaire : idem (b.pimb).
// Le niveau de Forge exigé suit la rareté de la carte la plus rare des deux.
const FUSR = [
  { id:'f_tornfeu',    a:'tornade', b:'feu',     n:'Tornade de feu',   ev:'tornado', fx:'fire', c:24, k:3.32,  bn:1, pets:[6, 10], col:'#ff8a3c', d:'Un entonnoir de flammes frappe l’adversaire, l’enflamme et malmène ses animaux.' },
  { id:'f_tornglace',  a:'tornade', b:'givre',   n:'Tornade de givre', ev:'tornado', fx:'ice',  c:21, k:2.98,  fz:1, pets:[6, 10], col:'#9fe3ff', d:'Un tourbillon glacial : l’adversaire est gelé et perd son tour.' },
  { id:'f_tornpoison', a:'tornade', b:'poison',  n:'Nuée toxique',     ev:'tornado', fx:'tox',  c:21, k:2.8,  tx:1, pets:[8, 12], col:'#9be15d', d:'Une tornade de gaz verdâtre : empoisonne l’adversaire et fait souffrir ses animaux.' },
  { id:'f_tempete',    a:'tornade', b:'eclair',  n:'Tempête',          ev:'tornado', fx:'bolt', c:28, k:3.5,  sn:0.4, pets:[6, 10], col:'#c8b6ff', d:'Une tornade chargée d’éclairs : 40 % de chance d’assommer l’adversaire.' },
  { id:'f_foudreglace',a:'eclair',  b:'givre',   n:'Foudre glacée',    ev:'bolt',    fx:'ice',  c:21, k:3.06, fz:1, col:'#a8e8ff', d:'Un éclair givrant : gros dégâts et gel garanti.' },
  { id:'f_foudretox',  a:'eclair',  b:'poison',  n:'Foudre toxique',   ev:'bolt',    fx:'tox',  c:19, k:2.8,  tx:1, sn:0.35, col:'#d4f06a', d:'La foudre empoisonne l’adversaire et l’assomme une fois sur trois.' },
  { id:'f_gaz',        a:'poison',  b:'feu',     n:'Gaz explosif',     ev:'bomb',    fx:'gas',  c:23, k:3.2, tx:1, bn:1, pets:[4, 8], col:'#c8e86a', d:'Une explosion de gaz : dégâts, poison et brûlure à la fois.' },
  { id:'f_bombeglace', a:'bombe',   b:'givre',   n:'Bombe cryogénique',ev:'bomb',    fx:'ice',  c:23, k:2.8,  fz:1, pets:[4, 8], col:'#9fe3ff', d:'Une bombe qui explose en éclats de glace : l’adversaire est gelé.' },
  { id:'f_bombeimp',   a:'bombe',   b:'eclair',  n:'Bombe à impulsion',ev:'bomb',    fx:'bolt', c:24, k:2.98,  sn:0.6, pets:[4, 8], col:'#ffe66b', d:'Une bombe électrique : 60 % de chance d’assommer l’adversaire.' },
  { id:'f_brume',      a:'poison',  b:'givre',   n:'Brume glaciale',   ev:'ice',     fx:'tox',  c:21, k:2.9,  fz:1, tx:1, col:'#a8e8d0', d:'Une brume qui gèle et empoisonne.' },
  { id:'f_cometeglace',a:'meteore', b:'givre',   n:'Comète de glace',  ev:'meteor',  fx:'ice',  c:32, k:4.2,  fz:1, once:1, col:'#9fe3ff', d:'Une comète glacée s’écrase : énormes dégâts et gel garanti. Une fois par combat.' },
  { id:'f_cometeorage',a:'meteore', b:'eclair',  n:'Comète orageuse',  ev:'meteor',  fx:'bolt', c:32, k:4.2,  sn:0.7, once:1, col:'#ffe66b', d:'Un météore électrique : 70 % de chance d’assommer. Une fois par combat.' },
  { id:'f_feuvamp',    a:'vampire', b:'feu',     n:'Feu vampirique',   ev:'fire',    fx:'vamp', c:21, k:3.2,  bn:1, lh:0.5, col:'#ff6a8a', d:'Une boule de feu qui brûle et te rend la moitié des dégâts en vie.' },
  { id:'f_givrevamp',  a:'vampire', b:'givre',   n:'Baiser glacé',     ev:'ice',     fx:'vamp', c:21, k:2.9,  fz:1, lh:0.5, col:'#c8b8ff', d:'Un souffle glacé qui gèle et te rend la moitié des dégâts en vie.' },
  { id:'f_plasma',     race:'robot', a:'r_laser', b:'eclair', n:'Canon à plasma', ev:'bolt', fx:'fire', c:24, k:3.2, sn:0.3, col:'#ff7a4a', d:'Le rayon laser chargé d’électricité : très gros dégâts, et 30 % de chance d’assommer.' },
  { id:'f_bombemp',    race:'robot', a:'r_emp',   b:'bombe',  n:'Bombe à EMP',    ev:'bomb', fx:'bolt', c:18, k:2.4, sn:0.8, pets:[6, 10], col:'#7fe3ff', d:'Une bombe qui grille l’électronique : 80 % de chance d’assommer, animaux malmenés.' },
  { id:'f_peste',      race:'squelette', a:'s_spectre', b:'s_malediction', n:'Peste noire', ev:'bomb', fx:'tox', c:20, k:2.7, tx:1, sn:0.3, pets:[5, 9], col:'#9be15d', d:'Une vague de peste : dégâts, poison, et 30 % de chance d’assommer.' },
  { id:'f_effroi',     race:'squelette', a:'s_hurlement', b:'s_spectre', n:'Cri du revenant', ev:'ice', fx:'vamp', c:18, k:2.5, fz:1, col:'#c8b8ff', d:'Un cri d’outre-tombe : gros dégâts et gel garanti.' },
  { id:'f_avalanche',  race:'orc', a:'o_rocher', b:'o_rugissement', n:'Avalanche', ev:'meteor', c:26, k:3.6, sn:0.6, once:1, col:'#a07a4a', d:'Une avalanche de rochers : énormes dégâts, 60 % de chance d’assommer. Une fois par combat.' },
  { id:'f_gazorc',     race:'orc', a:'o_marmite', b:'o_rugissement', n:'Gaz de guerre', ev:'bomb', fx:'gas', c:18, k:2.5, tx:1, sn:0.5, pets:[4, 8], col:'#c8e86a', d:'Un nuage nauséabond : poison et 50 % de chance d’assommer.' },
  { id:'f_eruption',   race:'golem', a:'g_eboulement', b:'g_magma', n:'Éruption', ev:'meteor', fx:'fire', c:28, k:3.8, bn:1, once:1, col:'#ff7a1a', d:'Le sol explose : énormes dégâts et brûlure. Une fois par combat.' },
  { id:'f_zenith',     race:'elem', a:'e_nova', b:'e_cataclysme', n:'Zénith', ev:'bolt', fx:'bolt', c:24, k:3.3, sn:0.3, col:'#e0c0ff', d:'Toute la magie à la fois : très gros dégâts, et 30 % de chance d’assommer.' },
  { id:'f_cristal',    race:'elem', a:'e_prisme', b:'e_braise', n:'Cristal ardent', ev:'ice', fx:'fire', c:20, k:2.8, bn:1, fz:1, col:'#ffb8a0', d:'Un cristal brûlant : dégâts, brûlure, et l’adversaire est gelé.' },
  { id:'f_racines',    race:'golem', a:'g_lierre', b:'g_eboulement', n:'Racines de roc', ev:'tornado', fx:'tox', c:20, k:2.8, fz:1, sn:0.3, col:'#7fa05a', d:'Des racines de pierre emprisonnent l’adversaire : gel garanti, 30 % d’assommer.' },
];
const FUSBOOST = 2.6; for (const r of FUSR) { r.c = Math.round(r.c*FUSBOOST); r.k = +(r.k*FUSBOOST).toFixed(2); } // une fusion coûte deux sorts au maximum : elle frappe bien plus fort que chacun
const FUSD = Object.fromEntries(FUSR.map(r => [r.id, r]));
const FUSSK = Object.fromEntries(FUSR.map(r => [r.id, { n:r.n, k:'Sort', fus:true, w:0, c:r.col, d:r.d }]));
Object.assign(SK, FUSSK); for (const id in FUSSK) UPG[id] = SPM;
Object.assign(ICO, { f_tornfeu:'🌪️', f_tornglace:'🌨️', f_tornpoison:'💨', f_tempete:'⛈️', f_foudreglace:'🧊', f_foudretox:'☣️', f_gaz:'💣', f_bombeglace:'🧊', f_bombeimp:'⚡', f_brume:'🌫️', f_cometeglace:'☄️', f_cometeorage:'🌩️', f_feuvamp:'🩸', f_givrevamp:'🧛', f_plasma:'🔆', f_bombemp:'📡', f_peste:'🤢', f_effroi:'👻', f_avalanche:'🏔️', f_gazorc:'☁️', f_eruption:'🌋', f_racines:'🌿' });
const isFus = id => !!(SK[id] && SK[id].fus);
// éléments qui peuvent imprégner une arme ou un animal
const ELEM = { feu:{ ic:'🔥', n:'feu', c:'#ff7a2f' }, givre:{ ic:'❄️', n:'givre', c:'#7fd3ff' }, eclair:{ ic:'⚡', n:'foudre', c:'#ffe66b' }, poison:{ ic:'☠️', n:'poison', c:'#9be15d' } };
const IMBP = { feu:[0.4, 0.5, 0.6], givre:[0.3, 0.38, 0.46], eclair:[0.3, 0.38, 0.46], poison:[0.5, 0.6, 0.7] };
// ---------- Réactions élémentaires : un élément appliqué sur un état déjà présent le consomme pour un effet ----------
// Givre ▸ brûlure : Choc thermique · Feu ▸ poison : Explosion de gaz · Foudre ▸ gel : Conduction · Poison ▸ étourdissement : Intoxication
const RXK = { shock:1.5, gas:1.3, cond:1.6, tox:2, toxT:0 }; let RXPREF = 0.9; // coefficients (mesurés au banc) ; RXPREF : chance de lancer en priorité le sort qui réagit à l'état de la cible
// 19/12 : ÉLÉMENTS PLUS MARQUANTS — affinités de race (multiplient dégâts et chances de contrôle des sorts de l'élément) et aides des nouveaux sorts d'élément
const ELAF = { elem:{ feu:1.2, givre:1.2, eclair:1.25, poison:1.15 }, robot:{ feu:0.85, givre:0.85, eclair:1, poison:0.85 }, orc:{ feu:1, givre:0.8, eclair:0.85, poison:0.9 }, golem:{ feu:1.1, givre:0.85, eclair:0.8, poison:0.9 }, squelette:{ feu:0.8, givre:1.1, eclair:0.9, poison:1.2 } };
const elAff = (f, id) => { const t = ELAF[(f && ((f.look && f.look.race) || f.race)) || 'humain']; if (!t) return 1; const S = [...elsOfId(id)]; return S.length ? S.reduce((s, e) => s + (t[e] || 1), 0)/S.length : 1; };
const ELRAMP = { sp_arc:[0.74,1.0,1.0,1.0], sp_bfoudre:[0.53,0.61,0.61,0.61], sp_bisec:[0.66,0.9,0.9,0.9], sp_braise:[1.0,0.83,0.83,0.83], sp_colere:[0.32,0.15,0.15,0.15], sp_eclatpol:[0.9,0.61,0.61,0.61], sp_fourche:[0.66,0.63,0.63,0.63], sp_gelprof:[0.83,0.71,0.71,0.71], sp_hydre:[0.43,0.34,0.34,0.22], sp_l2_cendre:[1.0,0.79,0.79,0.79], sp_l2_cyclone:[0.38,0.33,0.33,0.21], sp_l2_divine:[0.34,0.33,0.33,0.21], sp_l2_fouet:[0.44,0.46,0.24,0.24], sp_l2_givram:[0.73,0.6,0.6,0.6], sp_l2_hiver:[0.84,0.61,0.61,0.61], sp_l2_lbraise:[0.73,0.9,0.9,0.9], sp_l2_lgivre:[0.46,0.71,0.71,0.71], sp_l2_merfeu:[0.25,0.17,0.17,0.11], sp_l2_nuage:[0.78,0.9,0.9,0.9], sp_l2_ombre:[0.4,0.4,0.21,0.14], sp_l2_primor:[0.41,0.39,0.39,0.26], sp_l2_reine:[0.32,0.21,0.21,0.14], sp_l2_relais:[0.73,0.9,0.9,0.9], sp_l2_seve:[0.6,0.71,0.71,0.55], sp_l2_sourd:[0.67,0.46,0.46,0.46], sp_lave:[0.82,0.9,0.9,0.9], sp_lent:[0.78,0.71,0.71,0.71], sp_miasme2:[0.64,0.36,0.36,0.23], sp_pluief:[0.6,0.28,0.28,0.28], sp_putref:[0.84,0.61,0.61,0.4], sp_rafale:[0.58,0.61,0.61,0.61], sp_rampant:[0.69,0.49,0.47,0.47], sp_soleil2:[0.27,0.55,0.55,0.26], sp_tempgl:[0.58,0.61,0.61,0.61] }; // 29/12 : facteur de dégâts [niv. 1, 30, 60, 90+] des sorts trop forts (valeurs fixes cohérentes : un sort ne retire jamais bien plus que la vie d'un adversaire de son niveau ; cibles niv. 1 : commun 26 % … légendaire 80 % ; niv. 30/60 : 30/50/70/90/110 %) ; montée progressive entre les paliers
const elRamp = (F0, a) => { const r = ELRAMP[F0.id]; if (!r) return 1; const L = (a.f && a.f.lvl) || 1; if (L >= 90) return r[3]; if (L >= 60) return r[2] + (r[3] - r[2])*(L - 60)/30; if (L >= 30) return r[1] + (r[2] - r[1])*(L - 30)/30; return r[0] + (r[1] - r[0])*Math.pow(Math.max(0, L - 1)/29, 1.5); };
const elMul = (F0, d) => F0.if && ({ burn:d.burn > 0, tox:d.tox > 0, frz:!!d.frozen, stun:!!d.stun })[F0.if] ? 1 + (F0.ifm || 0.5) : 1; // bonus si la cible porte déjà l'état
/* 30/12 : PANOPLIES DE SORTS — 2 sorts ou plus du même élément ÉQUIPÉS : +SPSET.per de dégâts par sort en plus du 1er, sur tous les sorts de cet élément */
/* 30/12 : UNE RARETÉ PAR CARTE (décision du 29/12) : un sort est proposé à SA rareté (celle de la carte), plus de tirage de rareté par exemplaire ni de cartes « amélioration de rareté » de sort ; les cogneurs existants gardent leurs raretés (b.sq) */
const RARU = { on:true };
/* 30/12 : COMPTEUR D'EFFETS DES PASSIFS (mesure seulement, éteint) : PASC.n[camp][id] = nombre de fois où la valeur du passif a été lue par le moteur (= effet évalué) ; PCAP.on = true pour compter */
const PASC = { on:false, n:{} };
const SPSET = { on:true, per:0.05, names:{ fire:'Feu', ice:'Givre', bolt:'Foudre', tox:'Poison' }, ico:{ fire:'🔥', ice:'❄️', bolt:'⚡', tox:'☠️' } };
const spElOf = id => { const F = typeof FUSD !== 'undefined' ? FUSD[id] : null; if (F && SPSET.names[F.fx]) return F.fx; return id === 'feu' ? 'fire' : id === 'givre' ? 'ice' : id === 'eclair' ? 'bolt' : id === 'poison' ? 'tox' : null; };
const spSetCount = f => { const o = { fire:0, ice:0, bolt:0, tox:0 }; for (const id of actEquipped(f)) { const v = SK[id]; if (!v || v.k !== 'Sort' && !SPELL1.includes(id)) continue; const e = spElOf(id); if (e) o[e]++; } return o; };
const spSetM = (a, id) => { if (!SPSET.on) return 1; const e = spElOf(id); if (!e) return 1; if (!a.spN) a.spN = spSetCount(a.f); const n = a.spN[e]; return n >= 2 ? 1 + SPSET.per*(n - 1) : 1; };
const elDet = (F0, d) => { let v = 0; if (F0.det === 'tox' && d.tox > 0) { v = F0.nc ? (d.stV || 1)*d.toxD*(F0.detm || 1.5) : d.tox*d.toxD*(F0.detm || 1.5); if (!F0.nc) { d.tox = 0; d.toxD = 0; d.pois = false; } } else if (F0.det === 'burn' && d.burn > 0) { v = d.burn*d.burnD*(F0.detm || 1.5); d.burn = 0; d.burnD = 0; } return Math.round(v); }; // détonation : l'état s'éteint, ses dégâts restants tombent d'un coup
const RXN = { shock:'Choc thermique', gas:'Explosion de gaz', cond:'Conduction', tox:'Intoxication' };
const RXI = { shock:'🌡️', gas:'💥', cond:'⚡', tox:'☣️', x_pluie:'🏹', x_nova:'🌠', x_traque:'🎯', x_neant:'💫' };
const RXD = { shock:'givre ▸ brûlure : la brûlure s’éteint et ses dégâts restants tombent d’un coup (×1,5)', gas:'feu ▸ poison : le poison s’éteint et ses dégâts restants explosent (×1,3)', cond:'foudre ▸ gel : gros dégâts en plus (+160 % du coup), le gel est consommé et ne s’allonge pas', tox:'poison ▸ cible immobile (étourdie, empêtrée, figée) : le poison est doublé' };
const RXP = { 'feu|poison':'gas', 'feu|givre':'shock', 'eclair|givre':'cond', 'eclair|poison':'tox' }; // paires qui réagissent
// « cold » : gelé, ou dégelé qui n'a pas encore repris la main (fenêtre de la Conduction) ; « imm » : immobilisé (étourdi, empêtré, figé), y compris le tour déjà perdu (fenêtre de l'Intoxication)
const cold = d => !!(d.frozen || d.fimm), imm = d => !!(d.stun || d.net > 0 || d.held > 0 || d.sonne);
const RXE = { feu:'Feu', givre:'Givre', eclair:'Foudre', poison:'Poison' };
const ELB = { feu:'feu', givre:'givre', eclair:'eclair', poison:'poison', meteore:'feu', pyro:'feu', fleche:'poison' };
const ELC = {};
// éléments portés par une carte (sort, passif, fusion, évolution de sort)
function elsOfId(id){
  if (ELC[id]) return ELC[id];
  const r = typeof FUSD !== 'undefined' && FUSD[id], S = new Set();
  if (r) { if (r.el) S.add(r.el); for (const k of [r.a, r.b, r.evo]) if (k === 'feu' || k === 'givre' || k === 'eclair' || k === 'poison') S.add(k);
    if (r.bn) S.add('feu'); if (r.tx) S.add('poison'); if (r.fz || r.fzp) S.add('givre'); if (r.sn && (r.ev === 'bolt' || r.fx === 'bolt')) S.add('eclair'); }
  else if (ELB[id]) S.add(ELB[id]);
  return ELC[id] = S;
}
// éléments qu'un cogneur possède (cartes, imprégnations d'armes et de familiers, techniques)
function ownEls(b){
  const S = new Set(); if (!b) return S;
  for (const k of b.sk || []) for (const e of elsOfId(k)) S.add(e);
  for (const o of [b.imb, b.pimb]) if (o) for (const k in o) if (o[k] && o[k].e) S.add(o[k].e);
  if (b.timb) for (const k in b.timb) if (b.timb[k] && b.timb[k].e) S.add(b.timb[k].e);
  if (b.pevo) for (const k in b.pevo) if (b.pevo[k] && b.pevo[k].e) S.add(b.pevo[k].e);
  return S;
}
// sort qui réagit à l'état de la cible (parmi ceux que le cogneur peut lancer), ou null
function rxPick(d, acts){
  const W = []; if (d.burn > 0) W.push('givre'); if (d.tox > 0 && d.pois) W.push('feu'); if (cold(d) && !d.cond) W.push('eclair'); if (imm(d)) W.push('poison');
  for (const el of W) { const s = acts.find(k => elsOfId(k).has(el)); if (s) return s; }
  return null;
}
// réactions possibles entre les éléments d'une carte et ceux déjà possédés : [{ own:'poison', k:'gas' }] (2 au plus)
function rxFor(b, els){
  const own = ownEls(b), out = [];
  for (const e of els) for (const o of own) if (o !== e) { const k = RXP[e + '|' + o] || RXP[o + '|' + e]; if (k && !out.some(x => x.k === k)) out.push({ own:o, k }); }
  return out.slice(0, 2);
}
// éléments portés par une carte de récompense (o)
function cardEls(o){
  if (!o) return [];
  if ((o.t === 'tev' || o.t === 'pev') && o.step === 'e' && o.v) return [o.v];
  if ((o.t === 'tev' || o.t === 'pev') && o.step === 's' && o.te && o.te.e) return [o.te.e];
  if ((o.t === 'tev' || o.t === 'pev') && o.step === 's' && o.pe && o.pe.e) return [o.pe.e];
  if ((o.t === 'sk' || o.t === 'up' || o.t === 'qev') && o.id && SK[o.id] && !isPet(o.id) && !isWpn(o.id)) return [...elsOfId(o.id)];
  return [];
}
const IMBTXT = { feu:'brûle', givre:'gèle', eclair:'assomme', poison:'empoisonne' };
const imbOf = (f, w) => (w && f.imb && f.imb[w]) || null;
const ENCD = 0.04, ENCK = [0.5, 0.7, 0.9]; // enchantement d'arme aux éclats (x:1) : chance = IMBP × ENCK[rang] (gain pur, sans sort sacrifié : effet volontairement petit)
const imbPr = im => IMBP[im.e][im.l - 1]*(im.x ? ENCK[im.l - 1] : 1);
const PIMEL = { feu:1.6, givre:.6, poison:.7, eclair:.5 }; // mêlée : l'animal imprégné agit par le maître ; chance = IMBP × ce facteur (équilibré à ±3 pts du sort gardé)
const imbM = (f, w) => { const i = imbOf(f, w); return i ? (i.x ? 1 + ENCD*i.l : 1.25 + 0.1*i.l) : 1; }; // enchantement (x) : pas de bonus de dégâts, seulement la chance d’effet
const pimbM = (f, id, l) => { const i = l ? { l } : f && f.pimb && f.pimb[id]; return i ? 1.5 + 0.2*i.l : 1; };
const imbBonus = (l, pet) => Math.round((pet ? 0.5 + 0.2*l : 0.25 + 0.1*l)*100);
const forgeNeed = (...ids) => Math.max(1, Math.min(4, Math.max(...ids.map(rarOf))));
for (const k of ULTIDS) UPG[k] = [1, 1.25, 1.5]; // puissance de l’ultime
const UCH = { k:0.55, hit:22, crit:30, spell:25, taken:17, avoid:8, full:100, start:0 }; /* 17/12 : barre ~1,8× plus lente (ultime plus rare) */ /* v1.350 : les combats 1 contre 1 finissent en 3-4 actions ; avec l'ancien rythme (22/32/26/15/9, départ 30) l'ultime partait 0,06 à 0,2 fois par combat et rapportait ~+1 point ; mesuré : 0,5 fois par combat, +5 points */ // remplissage de la barre d’ultime // niveaux d’animaux : l’effet est codé dans simulate
const FRZ = [0.6, 0.7, 0.8], MAXLV = 3;
const canUp = id => !!UPG[id] || isWpn(id);
const maxLv = id => MAXLV; // 19/12 : 3 niveaux pour toutes les armes (le nombre de niveaux ne dépend plus de la rareté ni des deux mains)
// bonus de critiques de l'Agilité : linéaire jusqu'à 30 %, puis moitié moins vite (évite de saturer à 100 % vers 77 d'Agilité)
const CRITCAP = 0.45; /* 02/01 : plafond de la chance de critique (un passif ne doit plus la porter à 60 %+) */
const critAg = a => { const v = a*0.012; return v <= 0.3 ? v : 0.3 + (a - 25)*0.004; };
const wlv = (f, w) => { const L = SK[w] && isWpn(w) ? (wEv(w) ? (wSrcLv(f, w) - 1)*wSc(f, w, true) + (lvOf(f, w) - 1)*wSc(f, w, false) : (lvOf(f, w) - 1)*wSc(f, w, false)) : wTot(f, w) - 1; return L + (f.rk && f.rk[w] && !SK[w].prof ? 0.35*mqM(f, w)*gCount(f, w, 'a') : 0); }; // 6 niveaux pour 3 : chaque niveau pèse 0,4 (même total au maximum)
const hasHands = b => { const r = RACES[raceOf(b)]; return !(r && r.arc); }; // toutes les races ont deux mains, sauf l'élémentaire (pas de corps à corps)
const isShield = id => id === 'bouclier' || !!(SK[id] && SK[id].alias === 'bouclier'); // 16/12 : les variantes de bouclier (races, cartes générées) tiennent aussi une main
const fixHands = b => { if (!b || !Array.isArray(b.sk) || !hasHands(b)) return b; while (handsUsed(b) > 2) { const i = b.sk.findIndex(isShield); if (i < 0) break; b.sk.splice(i, 1); } return b; }; // jamais plus de deux mains (ex. lance à deux mains + bouclier) : le bouclier part
const handsOf = id => isShield(id) ? 1 : isWpn(id) ? (SK[id].two ? 2 : 1) : 0, handsUsed = b => b.sk.reduce((n, k) => n + handsOf(k), 0);
/* 31/12 : deux armes à UNE main doivent être de la MÊME famille (tranchante, contondante…) : sinon les techniques et compétences martiales (liées à la famille) deviennent ingérables ; le bouclier va avec tout */
const oneH = id => isWpn(id) && !isShield(id) && handsOf(id) === 1, famClash = (b, id, skip) => { if (!oneH(id)) return false; const f = typeof wcls === 'function' ? wcls(id) : null; if (!f) return false; const st = typeof wStatOf === 'function' ? wStatOf(id) : null; return b.sk.some(k => k !== skip && k !== id && oneH(k) && ((wcls(k) || f) !== f || (st && typeof wStatOf === 'function' && wStatOf(k) !== st))); }, fitsH = (b, id, skip) => handsUsed(b) - (skip ? handsOf(skip) : 0) + handsOf(id) <= 2 && !famClash(b, id, skip);
// Point 13 : deux mains = deux armes qui frappent. Arme à deux mains : un seul coup, mais W2K fois plus fort (tout le coup, Force comprise). Deux armes à une main : les DEUX frappent, l'une après l'autre (main droite puis main gauche),
// chacune avec son tempo ; les deux coups ensemble prennent DUALK fois la somme des tempos (on enchaîne plus vite que deux attaques séparées). Une arme à une main (avec ou sans bouclier) : un seul coup.
const W2P = 0.75, W2K = 1.4, DUALK = 0.6, BSHB = { p:0.30, dm:0.18, st:0.12, su:0.3 }; /* coup de bouclier : 30 % des attaques d’un cogneur à bouclier, 18 % des dégâts de l’arme en plus, étourdissement 12 % + 30 % du blocage */
const W2KT = String(W2K).replace('.', ',');
const PAIRK = 1.1; /* 19/12 : bonus de paire (+10 % de dégâts d'arme) : deux armes à une main, ou une arme + un bouclier (les deux mains remplies, aucune arme à deux mains) : compense les deux cartes qu'il faut pour égaler une arme à deux mains */
const pairOn = f => hasHands(f) && handsUsed(f) === 2 && !weaponsOf(f).some(k => SK[k].two) && weaponsOf(f).some(k => SK[k].dmg);
const FREEK = 1.25; /* 31/12 : bonus de « main libre » : une arme à UNE main portée seule (aucun bouclier, aucune seconde arme) frappe +25 % : elle ne profite ni de la paire ni du ×1,4 des deux mains */
const freeOn = f => hasHands(f) && handsUsed(f) === 1 && !weaponsOf(f).some(k => SK[k].two) && weaponsOf(f).filter(k => SK[k].dmg).length === 1;
const pairK = (f, o) => o && o.ult ? 1 : (pairOn(f) ? PAIRK : (freeOn(f) ? FREEK : 1));
// la règle des deux mains, expliquée pour le cogneur b (aides, fiche) ; k = 'txt' (phrase) ou 'tag' (étiquette courte)
function handRule(b){
  if (!hasHands(b)) return ''; const ws = weaponsOf(b).filter(k => SK[k].dmg), sh = b.sk.includes('bouclier'); if (!ws.length) return '';
  if (ws.some(isFist)) return `<b>Deux poings</b> : la paire occupe les deux mains, chaque poing frappe à son tour.`;
  if (ws.some(k => SK[k].two)) return `<b>Deux mains</b> : une seule arme, donc un seul coup par attaque, mais <b>×${W2KT}</b> plus fort.`;
  if (ws.length >= 2) return `<b>Deux armes</b> : elles frappent toutes les deux, l’une après l’autre (main droite, puis main gauche), chacune avec sa vitesse et ses effets ; <b>+10 %</b> de dégâts avec les deux mains pleines.`;
  if (sh) return `<b>Arme + bouclier</b> : seule l’arme frappe (un seul coup, <b>+10 %</b>) ; le bouclier pare.`;
  return `<b>Une arme</b> : un seul coup par attaque. Une 2<sup>e</sup> arme, ou un bouclier, irait dans l’autre main.`;
}
const isFist = w => !!w && !!SK[w] && wRoot(w) === 'poingam'; /* 23/12 : le poing américain est une arme à UNE main, mais la carte équipe les DEUX mains (une paire de poings : deux coups, un par main) */
const twoH = (f, w) => !!w && !!SK[w] && !!SK[w].two && !isFist(w) && hasHands(f);
// armes qui frappent pendant une attaque normale (ordre = main droite, main gauche), parmi les armes disponibles `pool` ; une race sans mains garde le tirage d'avant
const strikeKit = (f, pool) => { if (!pool.length) return [null]; if (!hasHands(f)) return [pick(pool)]; const t = pool.find(w => SK[w] && SK[w].two); if (t) return isFist(t) ? [t, t] : [t]; return pool.slice(0, 2); };
// armes affichées sur le cogneur : [main droite, main gauche]
const setKit = (s, f) => { const k = handKit(f || s.f); s.weapon = k[0]; s.weapon2 = k[1]; }; // arme(s) visible(s) du sprite : [main droite, main gauche]
const handKit = f => { const ws = weaponsOf(f); if (!ws.length) return [null, null]; if (!hasHands(f)) return [bestW(f), null]; const t = ws.find(w => SK[w].two); return t ? [t, isFist(t) ? t : null] : [ws[0], ws[1] || null]; };
const lvOf = (b, id) => (CLV.on && clv2(id) && b && b.sk) ? (() => { const p = lvPos(b, id); return p < 1/3 ? 1 : p < 2/3 ? 2 : 3; })() : (WLOOT.on && SK[id] && isWpn(id) && wlOn(b)) ? 3 : (b.lv && b.lv[id]) || 1; /* 30/12 : armes du butin = rareté + niveau d'objet seulement, plus de niveau d'usage : toujours à leur plein développement */
// Passifs : évolution latérale (un effet en plus plutôt qu'une valeur brute). b.qevo[id] = { f, af }.
const QEVO = {
  pierre:{ fer:{ n:'Peau de fer', d:'Dégâts subis encore réduits, mais −1 Vitesse.', v:(v, af) => v*(af ? 0.89 : 0.92), st:{ spd:-1 } }, ecorce:{ n:'Écorce', d:'Un peu moins de protection, mais régénère 2 % de PV à chaque action.', v:(v, af) => v + (af ? 0.06 : 0.07), regen:0.02 } },
  acro:{ danseur:{ n:'Danseur', d:'Après une esquive, ton coup suivant frappe 30 % plus fort.', v:v => v, dnc:0.3 }, funambule:{ n:'Funambule', d:'+5 % d’esquive.', v:(v, af) => v + (af ? 0.07 : 0.05) } },
  rage:{ froide:{ n:'Fureur froide', d:'Se déclenche plus tôt (sous 50 % de vie), un peu moins fort.', v:(v, af) => 1 + (v - 1)*(af ? 0.9 : 0.8), thr:0.5 }, berserk:{ n:'Berserk', d:'Se déclenche sous 25 % de vie, bien plus fort.', v:(v, af) => 1 + (v - 1)*(af ? 1.45 : 1.3), thr:0.25 } },
  bouclier:{ pavois:{ n:'Pavois', d:'+5 % de blocage, mais −1 Vitesse.', v:(v, af) => v + (af ? 0.07 : 0.05), st:{ spd:-1 } }, ronde:{ n:'Rondache', d:'Blocage un peu plus faible ; un coup bloqué peut déclencher une riposte (40 %).', v:(v, af) => v - (af ? 0.03 : 0.05), rip:0.4 } },
  vampire:{ sangsue:{ n:'Sangsue', d:'Vol de vie accru (+8 %).', v:(v, af) => v + (af ? 0.11 : 0.08) }, calice:{ n:'Calice', d:'Vol de vie réduit, mais +1 Force.', v:(v, af) => v*(af ? 0.85 : 0.8), st:{ str:1 } } },
  contre:{ vengeur:{ n:'Vengeur', d:'Riposte plus souvent (+10 %), mais −1 Agilité.', v:(v, af) => v + (af ? 0.13 : 0.1), st:{ agi:-1 } }, parade:{ n:'Contre-attaque', d:'Riposte plus rarement, mais +1 Force et +1 Agilité.', v:(v, af) => v*(af ? 0.85 : 0.8), st:{ str:1, agi:1 } } },
  phenix:{ cendres:{ n:'Cendres', d:'Renaît avec plus de vie (+10 %).', v:(v, af) => v + (af ? 0.12 : 0.1) }, flamme:{ n:'Flamme vive', d:'Renaît avec moins de vie (−5 %), mais +1 Force et +1 Magie.', v:(v, af) => v - 0.05, st:{ str:1, mag:1 } } },
  pyro:{ incendiaire:{ n:'Incendiaire', d:'Enflamme plus souvent (+10 %).', v:(v, af) => v + (af ? 0.13 : 0.1) }, braise:{ n:'Braise', d:'Enflamme un peu moins souvent, mais la brûlure est 50 % plus forte.', v:(v, af) => v - 0.05, bm:1.5 } } };
const qe = (f, id) => { const q = f.qevo && f.qevo[id]; return q && QEVO[id] && QEVO[id][q.f] ? QEVO[id][q.f] : null; };
const qaf = (f, id) => (f.qevo && f.qevo[id] && f.qevo[id].af) ? 1.5 : 1;
const cleanQevo = (o, sk) => { const r = {}; if (!o || typeof o !== 'object') return r; for (const id of Object.keys(QEVO)) { const v = o[id]; if (!v || (sk && !hasQ(sk, id)) || !QEVO[id][v.f]) continue; r[id] = v.af ? { f:v.f, af:1 } : { f:v.f }; } return r; };
const qName = (id, q) => q && QEVO[id] && QEVO[id][q.f] ? `${QEVO[id][q.f].n}${q.af ? ' II' : ''}` : SK[id].n;
const hasQ = (sk, id) => sk.includes(id) || sk.some(k => SK[k] && SK[k].alias === id); // un passif de race (alias) porte l'évolution de son passif d'origine (parité des races)
const qOffer = b => { if (b.lvl < EVOMIN) return null; for (const id of Object.keys(QEVO)) { if (!hasQ(b.sk, id)) continue; const q = b.qevo && b.qevo[id];
  if (!q) { const cid = b.sk.includes(id) ? id : b.sk.find(k => SK[k] && SK[k].alias === id); if (cid && !blkFull(b, cid)) continue; /* première évolution : passif au niveau max */ return Object.keys(QEVO[id]).map(v => ({ t:'qev', id, step:'f', v })); } if (!q.af && b.lvl >= 30) return [{ t:'qev', id, step:'af', v:1, q }]; } return null; };
// Rangs de maîtrise : tous les sorts, techniques, passifs, boosters et armes continuent de progresser jusqu'au niveau 90.
// Rang n au palier GRT[n-1] ; les évolutions spécialisées comptent comme les premiers rangs. b.rk[id] = 'ab…' (un choix par rang).
const GRT = [10, 30, 50, 70, 90]; // paliers ronds, espacés comme la progression : plus longs à atteindre à mesure qu'on monte
const GRM = { s:{ a:['Puissance', 'Dégâts +12 %.'], b:['Concentration', '+1 Magie et +1 Vitesse (plus avec le niveau du cogneur).'] },
  p:{ a:['Robustesse', '+12 PV (plus avec le niveau du cogneur).'], b:['Aplomb', '+1 Force et +1 Agilité (plus avec le niveau du cogneur).'] },
  w:{ a:['Maîtrise', 'L’arme frappe plus fort (≈ +10 % de dégâts).'], b:['Prise ferme', '+1 Force et +1 Vitesse (plus avec le niveau du cogneur).'] },
  u:{ a:['Endurance', '+12 PV (plus avec le niveau du cogneur).'], b:['Fureur', '+1 Force et +1 Magie (plus avec le niveau du cogneur).'] } };
/* Maîtrises : leur valeur suit la rareté de l'objet qui les porte (courbe douce, ×1 au commun : personne ne perd rien) */
const MQM = [1, 1.06, 1.12, 1.2, 1.3];
const mqM = (b, id) => MQM[Math.min(4, Math.max(0, isWpn(id) ? (SK[id].evo ? weQ(b, id) : wq(b, id)) : rdOf(b, id)))];
const mastSc = b => 1 + Math.max(0, ((b && b.lvl) || 1) - 30)/30; // les bonus fixes de maîtrise grandissent après le niveau 30 : ×2 au niveau 60, ×3,3 au 100
const gCat = id => { const v = SK[id]; if (!v || v.pet || v.syn || !(UPG[id] || isWpn(id)) || TECHEV.includes(id) || PETROLE[id]) return null; if (v.ult) return UPG[id] ? 'u' : null; if (isWpn(id)) return 'w'; if (v.k === 'Sort' || v.k === 'Technique') return 's'; if (v.k === 'Passif' || v.k === 'Booster') return 'p'; return null; };
const gOff = (b, id) => { if (EVOB.includes(id) || WEVO.some(r => r.evo === id) && !SK[id].evo) return null; if (QEVO[id]) return b.qevo && b.qevo[id] && b.qevo[id].af ? 2 : null; return SK[id].evo ? 1 : 0; };
const gPicks = (b, id) => (b.rk && typeof b.rk[id] === 'string' && b.rk[id]) || '';
const gCount = (b, id, c) => gPicks(b, id).split(c).length - 1;
const WPN = { tranch:'tranchant', garde:'garde', lourd:'lourd', dist:'distance', vif:'vif' };
// Maîtrise des formes d'armes : 4 rangs (niveaux de cogneur 30, 50, 70, 90), deux choix par rang. Effets cumulés lus par mfx().
const WPROF = {
  tranch:[ [{ n:'Affûtage', d:'+6 % de critiques.', crit:0.06 }, { n:'Saignée', d:'25 % de chance de faire saigner.', bld:0.25 }],
    [{ n:'Enchaînement', d:'+1 Vitesse.', st:{ spd:1 } }, { n:'Fil parfait', d:'+6 % de critiques.', crit:0.06 }],
    [{ n:'Saignée profonde', d:'+25 % de chance de faire saigner.', bld:0.25 }, { n:'Précision', d:'Plus dur à esquiver (+8 %).', acc:0.08 }],
    [{ n:'Coup parfait', d:'Un coup sur 5 est un critique garanti.', perf:5 }, { n:'Maître lame', d:'Dégâts +15 %.', dm:0.15 }] ],
  garde:[ [{ n:'Parade ferme', d:'+6 % de parade.', parry:0.06 }, { n:'Pointe vive', d:'+6 % de précision et +4 % de critiques.', acc:0.06, crit:0.04 }],
    [{ n:'Riposte', d:'25 % de riposter après une parade.', rip:0.25 }, { n:'Pas léger', d:'+1 Agilité.', st:{ agi:1 } }],
    [{ n:'Garde haute', d:'+6 % de parade.', parry:0.06 }, { n:'Contre-attaque', d:'+20 % de chance de riposter.', rip:0.2 }],
    [{ n:'Contre parfait', d:'+15 % de riposte et +5 % de parade.', rip:0.15, parry:0.05 }, { n:'Coup parfait', d:'Un coup sur 6 est un critique garanti.', perf:6 }] ],
  lourd:[ [{ n:'Poids', d:'Dégâts +8 %.', dm:0.08 }, { n:'Impact', d:'+5 % de chance d’étourdir.', stun:0.05 }],
    [{ n:'Bras de fer', d:'+1 Force.', st:{ str:1 } }, { n:'Choc', d:'+5 % de chance d’étourdir.', stun:0.05 }],
    [{ n:'Fracture', d:'20 % de chance de faire saigner.', bld:0.2 }, { n:'Brise-garde', d:'Coups imparables (ni parade ni bouclier) et dégâts +5 %.', pierce:1, dm:0.05 }],
    [{ n:'Séisme', d:'+8 % d’étourdir et dégâts +8 %.', stun:0.08, dm:0.08 }, { n:'Coup parfait', d:'Un coup sur 6 est un critique garanti.', perf:6 }] ],
  dist:[ [{ n:'Visée', d:'Plus dur à esquiver (+6 %).', acc:0.06 }, { n:'Tir précis', d:'+5 % de critiques.', crit:0.05 }],
    [{ n:'Œil de lynx', d:'+1 Agilité.', st:{ agi:1 } }, { n:'Cadence', d:'+1 Vitesse.', st:{ spd:1 } }],
    [{ n:'Pointe barbelée', d:'20 % de chance de faire saigner.', bld:0.2 }, { n:'Tir perçant', d:'Coups imparables et dégâts +5 %.', pierce:1, dm:0.05 }],
    [{ n:'Coup parfait', d:'Un coup sur 5 est un critique garanti.', perf:5 }, { n:'Tireur d’élite', d:'+8 % de critiques et +6 % de précision.', crit:0.08, acc:0.06 }] ],
  vif:[ [{ n:'Dextérité', d:'+1 Vitesse.', st:{ spd:1 } }, { n:'Lames aiguës', d:'+6 % de critiques.', crit:0.06 }],
    [{ n:'Entailles', d:'25 % de chance de faire saigner.', bld:0.25 }, { n:'Esquive', d:'+1 Agilité.', st:{ agi:1 } }],
    [{ n:'Furie', d:'+1 Vitesse et +4 % de critiques.', st:{ spd:1 }, crit:0.04 }, { n:'Coupures', d:'+20 % de saignement et +6 % de précision.', bld:0.2, acc:0.06 }],
    [{ n:'Danse mortelle', d:'Un coup sur 5 est un critique garanti.', perf:5 }, { n:'Mille coupures', d:'+25 % de saignement et dégâts +10 %.', bld:0.25, dm:0.1 }] ] };
/* PALIERS RENFORCÉS (15/12) : les rangs de maîtrise valaient quelques % (+6 % de critiques, +12 % de dégâts) : trop peu face à une carte neuve. MFXK multiplie les bonus en % des rangs d'arme (texte compris) ; GRK.s = bonus de dégâts d'un rang « Puissance » de sort / technique (avant 0,12). */
const MFXK = 1, GRK = { s:0.12 };
const wmScaled = new Map();
const wmEff = (id, i, c) => { const p = SK[id] && SK[id].prof, t = p && WPROF[p]; const e = t && t[i] ? t[i][c === 'a' ? 0 : 1] : null; if (!e) return null; if (MFXK === 1) return e;
  let r = wmScaled.get(e); if (!r) { r = Object.assign({}, e); for (const k of ['crit', 'bld', 'stun', 'parry', 'acc', 'rip', 'dm']) if (r[k]) r[k] = Math.round(r[k]*MFXK*1000)/1000; r.d = e.d.replace(/(\d+) %/g, (m, n) => Math.round(+n*MFXK) + ' %'); wmScaled.set(e, r); } return r; };
const mfx = (f, w, k) => { if (!f.rk || !f.rk[w] || !SK[w].prof) return 0; const pk = gPicks(f, w); let v = 0; for (let i = 0; i < pk.length; i++) { const e = wmEff(w, i, pk[i]); if (e && e[k]) v += e[k]; } return v; };
const grm = (id, cat, i, c) => { const e = cat === 'w' && wmEff(id, i, c); return e ? [e.n, e.d] : GRM[cat][c]; };
const gOffer = b => { if (b.lvl < EVOMIN) return null;
  const el = []; for (const id of b.sk) { const c = gCat(id); if (!c || !blkFull(b, id)) continue; const off = gOff(b, id); if (off == null) continue; const n = gPicks(b, id).length, ab = off + n; if (ab >= 5 || b.lvl < GRT[ab]) continue; el.push([id, c, ab]); }
  if (!el.length) return null; const el2 = el.length > 1 && el.some(x => x[0] !== b.gl) ? el.filter(x => x[0] !== b.gl) : el; const [id, c, ab] = el2[Math.floor(rnd()*el2.length)]; b.gl = id; /* 31/12 : jamais deux fois de suite la même carte de maîtrise quand il y en a d'autres */ return ['a', 'b'].map(v => ({ t:'grk', id, v, ab:ab + 1, cat:c })); };
const cleanRk = (o, sk) => { const r = {}; if (!o || typeof o !== 'object') return r; for (const id of Object.keys(o)) { const v = o[id]; if (typeof v === 'string' && /^[ab]{1,5}$/.test(v) && (!sk || sk.includes(id))) r[id] = v; } return r; };
// Rareté d'une carte (sorts, boosters) : même multiplicateur que celui des familiers. Les fusions de sorts (sans rareté propre) ne sont pas concernées : elles ont leur propre bonus.
const rarM = id => (SK[id] && SK[id].fus && SK[id].rar == null) ? 1 : PQM[Math.min(4, Math.max(0, rarOf(id)))];
// passifs et techniques : la rareté renforce l'effet (réduction de dégâts, bonus de dégâts, chances et fractions) avec le même multiplicateur ; les effets en nombres de coups, de tours ou de jetons ne bougent pas
/* 21/12 : PASSIFS EXCLUSIFS SUPPLÉMENTAIRES des races (squelette, orc, golem, Esprit) : un facteur sur les dégâts, côté attaquant (k:'a') ou côté défenseur (k:'d'). f(porteur, autre, valeur) ; lus dans mul() des deux moteurs. */
/* 22/12 : ARMURE et ÉPINES (Tank). Armure = réserve de points absorbés AVANT les PV (plafond 80 % des PV max) ; Épines = part des dégâts reçus renvoyée à l'attaquant (passif Épines + passifs THP + épines gagnées pendant le combat : x.thx, plafond THK.cap). Champs de sort : ar (armure gagnée, % PV max), af (dégâts + armure × af), ac (part d'armure consommée), th (épines gagnées), ts (dégâts + dégâts renvoyés accumulés × ts). */
const ARK = { cap:0.8 }, THK = { cap:1.2 };
const armAdd = (x, v) => { x.arm = Math.min(x.max*ARK.cap, (x.arm || 0) + Math.round(v)); x.armS = 1; };
const THP = { px_barbe:1, px_aigu:1 }, ARMH = { pa_riv:1, px_renv:1 };
const thornV = (d, has, U) => { let v = has(d,'epines') ? U(d,'epines') : 0; for (const id in THP) if (has(d,id)) v += U(d,id); return v + (d.thx || 0); };
/* 30/12 : EFFICACITÉ DES EFFETS SELON LA STAT (plan audit11) : les effets d'un sort (chance d'étourdir/de geler, armure, vol de vie) × stat du lanceur ÷ stat typique du niveau (Magie ; Force pour les sorts martiaux `ms` et les races dont les sorts suivent la Force), bornée. EFX.on=false = ancien calcul. */
const EFX = { on:true, lo:0.6, hi:1.4, tab:[[1,4],[5,4.6],[10,6.3],[30,11.4],[60,40],[90,70],[150,100]] };
const magTyp = L => { const t = EFX.tab; L = L || 1; if (L <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (L <= t[i][0]) return t[i-1][1] + (t[i][1] - t[i-1][1])*(L - t[i-1][0])/(t[i][0] - t[i-1][0]); return t[t.length-1][1]; };
const HY = { k:2.8 }; /* sorts HYBRIDES (Force et Magie) : puissance = moyenne des deux × HYK, effets selon la moyenne */
const msKey = f => { try { const w0 = WSTAT.on ? weaponsOf(f).find(x => SK[x] && SK[x].dmg) : null; return w0 ? wStatOf(w0) : 'str'; } catch (e) { return 'str'; } }; /* 31/12 : stat d'un sort martial (ms) = celle de l'arme portée (Force, Agilité, Vitesse ou Magie) */
const msVal = (s, f) => { const k = msKey(f); return (k === 'agi' || k === 'spd') ? s[k]*1.25 : s[k]; };
const efxM = (a, F) => { if (!EFX.on || !a || !a.f || !a.s) return 1; const L = a.f.lvl || 1; if (F && F.hy) return Math.max(EFX.lo, Math.min(EFX.hi, (msVal(a.s, a.f)/fmTyp(L) + a.s.mag/magTyp(L))/2)); const str = (F && F.ms) || ((RACES[raceOf(a.f)] || {}).sp === 'str'), r = str ? ((F && F.ms) ? msVal(a.s, a.f) : a.s.str)/fmTyp(L) : a.s.mag/magTyp(L); return Math.max(EFX.lo, Math.min(EFX.hi, r)); };
/* 30/12 : AFFINITÉ DES PASSIFS À LA STAT (plan audit11) : un passif orienté guerrier (régénération, vampirisme, épines, riposte, peau de pierre) vaut plus avec de la Force, un passif orienté mage (puissance des sorts) plus avec de la Magie : valeur × stat ÷ stat typique du niveau, bornée (PAFF.lo/hi). 'add' = bonus (valeur × k), 'red' = facteur de réduction (1 − (1 − v) × k). PAFF.on=false = ancien calcul. */
const PAFF = { on:true, lo:0.6, hi:1.4, t:{ souffle:['F','add'], vampire:['F','add'], epines:['F','add'], contre:['F','add'], pierre:['F','red'], concentr:['M','add'], pyro:['M','add'] } };
const affU = (x, id, v) => { if (!PAFF.on) return v; const t = PAFF.t[id]; if (!t || !x || !x.s || !x.f) return v; const L = x.f.lvl || 1, noF = ((RACES[raceOf(x.f)] || {}).no || []).includes('str'), k = Math.max(PAFF.lo, Math.min(PAFF.hi, t[0] === 'F' && !noF ? x.s.str/fmTyp(L) : x.s.mag/magTyp(L))); return t[1] === 'red' ? 1 - (1 - v)*k : v*k; };
/* 30/12 : POINTS DE STATS (plan audit11) : STP.per points par niveau (au-dessus du niveau 1) à répartir entre PV, Force, Agilité, Vitesse, Magie. La valeur est RELATIVE à la stat typique du niveau : tous les points dans une stat = +STP.cap × stat typique (b.stp = répartition manuelle ; sans elle, répartition AUTOMATIQUE selon les cartes équipées : armes → Force, sorts → Magie, familiers/défaut → PV). Pas pour les doubles de Traversée (__xp). STP.on=false = ancien calcul. */
const STP = { on:true, per:5, cap:1.5, ck:{ hp:0.7 }, e:0.75, t0:30, hpTab:[[1,60],[10,65],[30,76],[60,141],[90,200],[150,280]], K:['hp','str','agi','spd','mag'] };
const stpTyp = (k, L) => { if (k === 'str') return fmTyp(L); if (k === 'mag') return magTyp(L); if (k === 'hp') { const t = STP.hpTab; L = L || 1; if (L <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (L <= t[i][0]) return t[i-1][1] + (t[i][1] - t[i-1][1])*(L - t[i-1][0])/(t[i][0] - t[i-1][0]); return t[t.length-1][1]; } return fmTyp(L); }; /* 30/12 (agent archer) : Agilité et Vitesse valent autant qu'un point de Force (avant 0,8 : un archer plafonnait à +1 par point) */
const stpTotal = b => Math.max(0, ((b && b.lvl) || 1) - 1)*STP.per;
const stpSpent = b => { let n = 0; if (b && b.stp) for (const k of STP.K) n += Math.max(0, b.stp[k] || 0); return n; };
/* 02/01 : VOIES DE NIVEAU : aux niveaux 5, 10 et 15 le cogneur choisit une stat qui gagne +8 % ; choix LIBRE et modifiable à volonté (b.vo = { 5:'str', … }) ; sans choix, la stat principale de son style (stpFrac) */
const VOIE = { L:[5, 10, 15], p:0.08, K:['hp', 'str', 'agi', 'spd', 'mag'] };
const voieOf = (b, L) => { const v = b.vo && b.vo[L]; if (VOIE.K.includes(v)) return v; let best = 'hp', bv = -1; try { const f = stpFrac(b); for (const k of VOIE.K) if ((f[k] || 0) > bv) { bv = f[k] || 0; best = k; } } catch (_) {} return best; };
const stpAuto = b => { const key = (b.sk ? b.sk.length : 0) + ':' + (b.sa ? b.sa.length : 0) + ':' + (b.lvl || 1), c = b.__stpk; if (c && c.k === key) return c.v; let s = 0, m = 0, pt = 0; /* 31/12 (test joueur) : le conseil / Auto se fondent sur les ACTIONS équipées (sorts, techniques) et non sur l'arme : un mage 100 % sorts ne reçoit plus « Force 60 % » ; Agilité et Vitesse ont toujours leur part */ try { for (const id of actEquipped(b)) { if (actKind(id) === 's' && !(FUSD[id] && FUSD[id].ms)) s++; else m++; } if (weaponsOf(b).length) m += 1.5; pt = (b.sk || []).filter(isPet).length; } catch (_) {} const T = s + m, ph = Math.min(0.2, pt*0.07), main = 0.6 - ph, v = { hp:0.2 + ph, spd:0.12, agi:0.08, str:T ? main*m/T : main/2, mag:T ? main*s/T : main/2 }; if (WSTAT.on) { try { const w0 = weaponsOf(b).find(x => SK[x] && SK[x].dmg), k0 = w0 ? wStatOf(w0) : 'str'; if (k0 !== 'str') { v[k0] += v.str; v.str = 0; } } catch (_) {} } /* 31/12 : la part « martiale » des points suit la stat de l'arme principale (arc → Agilité, dague → Vitesse, bâton → Magie) */ { const rc = RACES[raceOf(b)] || {}; if (rc.sp === 'str') { v.str += v.mag; v.mag = 0; } if ((rc.no || []).includes('str')) { v.mag += v.str; v.str = 0; } } /* orc/golem : leurs sorts suivent la Force ; Esprit : pas de Force */ try { Object.defineProperty(b, '__stpk', { value:{ k:key, v }, writable:true, enumerable:false, configurable:true }); } catch (_) {} return v; };
const stpFrac = b => { if (!b.stp && !b.__xp && st.roster && st.roster.includes(b)) stpMig(b); if (b.stp) { const T = Math.max(STP.t0, stpTotal(b)), o = {}; /* 01/01 (retour joueur : « j'étais à 120 en vie, je monte d'un niveau et je tombe à 116 ») : les points PAS ENCORE PLACÉS comptent provisoirement au PRORATA de tes points déjà placés, ou selon Auto si rien n’est placé (sinon chaque nouveau niveau dilue les points déjà placés tant qu'on ne place pas les nouveaux) */ let v = null; const pe = stpPend(b); if (pe > 0) { const key = (b.lvl || 1) + ':' + pe + ':' + STP.K.map(k => b.stp[k] || 0).join(',') + ':' + (b.sk ? b.sk.length : 0) + ':' + (b.sa ? b.sa.length : 0), c = b.__stpv; if (c && c.k === key) v = c.v; else { const sp = stpSpent(b); if (sp > 0) { v = {}; for (const k of STP.K) v[k] = pe*Math.max(0, b.stp[k] || 0)/sp; } else v = stpDist(b, pe); b.__stpv = { k:key, v }; } } for (const k of STP.K) o[k] = (Math.max(0, b.stp[k] || 0) + (v ? v[k] : 0))/T; return o; } return stpAuto(b); }; /* t0 : aux tout premiers niveaux (2 points seulement) les points ne valent pas « toute la stat » */
/* 31/12 : les points sont CONCRETS pour tout cogneur de l'écurie (b.stp = { hp, str, agi, spd, mag }) ; les points non dépensés (b.stp absent des rivaux) restent « à répartir » et ne donnent rien tant qu'ils ne sont pas placés. b.stpa = répartition automatique à chaque niveau (préférence du joueur). */
const stpPend = b => (b && !b.__xp && st.roster && st.roster.includes(b) && (b.stp || (stpMig(b), b.stp))) ? Math.max(0, stpTotal(b) - stpSpent(b)) : 0;
const stpDist = (b, n) => { const f = stpAuto(b), out = { hp:0, str:0, agi:0, spd:0, mag:0 }, cur = Object.assign({}, b.stp || {}), tot = stpSpent(b) + n; for (let i = 0; i < n; i++) { let best = null, bd = -1e9; for (const k of STP.K) { const d = (f[k] || 0)*tot - ((cur[k] || 0) + out[k]); if (d > bd) { bd = d; best = k; } } out[best]++; } return out; };
const stpAutoSpend = b => { const n = stpPend(b); if (!n) return 0; const d = stpDist(b, n); b.stp = b.stp || {}; b.stpAu = b.stpAu || {}; for (const k of STP.K) { b.stp[k] = (b.stp[k] || 0) + d[k]; b.stpAu[k] = (b.stpAu[k] || 0) + d[k]; } return n; };
/* 01/01 (responsable) : reprendre la main après l'Auto : les points placés AUTOMATIQUEMENT (b.stpAu) se reprennent gratuitement pour les replacer soi-même (l'Auto est coupé) ; les points placés à la main ne bougent pas */
const stpAutoBack = b => { const au = b.stpAu; if (!au || !b.stp) return 0; let n = 0; for (const k of STP.K) { const t = Math.min(au[k] || 0, b.stp[k] || 0); if (t > 0) { b.stp[k] -= t; n += t; if (!b.stp[k]) delete b.stp[k]; } } delete b.stpAu; b.stpa = 0; return n; };
const stpMig = b => { if (!b || b.stp || !b.lvl || b.lvl < 2) { if (b && !b.stp) b.stp = {}; return; } const n = stpTotal(b); b.stp = {}; const d = stpDist(b, n); for (const k of STP.K) b.stp[k] = d[k]; };
/* 31/12 : PRÉREQUIS DE STATS (SK[id].req = { str:6 } = au moins 6 points placés en Force ; gear : it.req) et REMISE À ZÉRO des points contre des éclats ✨ (coût qui monte à chaque remise ; remise à zéro de la vie à la réincarnation). Une carte dont le prérequis n'est plus rempli devient DORMANTE (hors barre, en inventaire ; passifs : sans effet), une pièce équipée retourne au coffre. */
/* 31/12 : GARDE-FOU DES DUELS : après ENRG.t0 actions les dégâts montent de ENRG.k par action (fin garantie) ; à ENRG.max actions le plus haut % de PV gagne, et un écart < ENRG.dr = ÉGALITÉ (défaite sans pénalité, moitié d'XP, comme un double K.O.) */
const ENRG = { t0:40, k:0.08, max:100, dr:0.03 };
const STPR = { base:60, k:0.5, l:15 };
const REQD = [0, 0, 5, 8, 14]; /* D5 : rare 5 (léger), épique 8, légendaire 14 ; toutes les races (stat = Force pour les sorts martiaux et les races à sorts de Force, sinon Magie) */
const REQD0 = [0, 0, 0, 8, 14]; /* prérequis par défaut des sorts humains épiques (8) et légendaires (14) : Magie, ou Force pour les sorts martiaux */
const reqOf0 = id => { const v = SK[id]; if (!v) return null; if (v.req) return v.req; if (v.__rq !== undefined) return v.__rq; let r = null; const F = FUSD[id]; if (F && !v.ult && !v.dun && !F.hy) { const q = rarOf(id), hu = (v.race || 'humain') === 'humain'; if (q >= (hu ? 2 : 3) && v.w > 0) r = F.ms || (RACES[v.race || 'humain'] || {}).sp === 'str' ? { str:REQD[q] } : { mag:REQD[q] }; } if (!r && !F && typeof WT !== 'undefined' && (WT[id] || (typeof MSKF !== 'undefined' && MSKF[id])) && !v.ult && v.w > 0) { const q = rarOf(id); if (q >= 2) { const fs = WT[id] && WT[id].fam, sk = WSTAT.on ? (fs === 'di' ? 'agi' : fs === 'sp' ? 'spd' : 'str') : 'str'; r = { [sk]:sk === 'str' ? REQD[q] : Math.max(2, Math.round(REQD[q]*0.8)) }; } } /* 31/12 : techniques d'arme rares et plus : prérequis de Force comme les sorts (Magie) */ Object.defineProperty(v, '__rq', { value:r, writable:true, enumerable:false, configurable:true }); return r; };
/* 30/12 (agent orcs/golem) : les sorts d'élément « humains » exigent de la Magie, mais ceux d'une race à sorts de Force (orc, golem) font des dégâts de Force : pour ces porteurs l'exigence de Magie devient une exigence de Force */
/* 02/01 (idée du responsable) : PRÉREQUIS LÉGERS SUR CERTAINS PASSIFS selon leur effet : esquive/critique → Agilité, régénération/soin → Vie ; relatifs à la stat typique du niveau du cogneur (un build qui n'y a rien mis doit investir un peu) ; PPRQ.on=false les retire */
const PPRQ = { on:true, f:{ acro:['agi', 0.8], e_ether:['agi', 0.8], aiguise:['agi', 0.8], souffle:['hp', 1.6], ph_cicatri:['hp', 1.6], regen:['hp', 1.6], ph_reconfort:['agi', 0.8] } };
const reqOf = (id, b) => { let r = reqOf0(id); if (!r && PPRQ.on && b && PPRQ.f[id]) { const [k, fr] = PPRQ.f[id], L = b.lvl || 1; return { [k]: Math.round(stpTyp(k, L)*fr*10)/10 }; } if (!r || !b) return r; if (r.str && r.mag && FUSD[id] && FUSD[id].hy) { const k = msKey(b); if (k !== 'str') { const o = { mag:r.mag }; if (k === 'mag') return o; o[k] = Math.max(2, Math.round(r.str*0.8)); return o; } } const rc = RACES[raceOf(b)]; if (rc && rc.sp === 'str' && r.mag && !r.str) { const o = {}; for (const k in r) o[k === 'mag' ? 'str' : k] = r[k]; return o; } return r; };
const reqTot = (f, stp) => { const c = stp ? Object.assign(Object.create(Object.getPrototypeOf(f)), f, { stp }) : f; const P = statParts(c), o = {}; for (const k of STP.K) o[k] = P[k].total; return o; };
const reqStat = f => { const key = (f.stp ? STP.K.map(x => f.stp[x] || 0).join(',') : '') + '|' + f.sk.length + '|' + (f.lvl || 1) + '|' + (f.gear ? Object.keys(f.gear).map(g => f.gear[g] ? f.gear[g].l + ':' + f.gear[g].q : '').join('') : '') + '|' + f.str + ',' + f.mag + ',' + f.hp; let c = f.__rqc; if (!c || c.k !== key) { c = { k:key, v:null }; try { Object.defineProperty(f, '__rqc', { value:c, writable:true, enumerable:false, configurable:true }); } catch (_) {} } if (!c.v) { if (c.g) return null; c.g = 1; try { c.v = reqTot(f); } finally { c.g = 0; } } return c.v; }; /* garde de ré-entrance : le calcul des stats peut lui-même interroger les cartes actives */
const reqMeet = (T, r) => { if (!r) return true; for (const k in r) if ((T[k] || 0) < r[k]) return false; return true; };
const reqOk = (f, id) => { const r = reqOf(id, f); if (!r || !f.stp) return true; const T = reqStat(f); return !T || reqMeet(T, r); };
const reqTotNG = b => { const c = Object.assign(Object.create(Object.getPrototypeOf(b)), b, { gear:{} }); return reqTot(c); }; /* stats SANS l'équipement (prérequis d'une pièce : elle ne peut pas se prêter ses propres stats) */
const reqAt = (b, stp, r) => !r || reqMeet(reqTot(b, stp), r); /* prérequis rempli avec CES points (stat totale : points + équipement + boosters) */
const reqInfo = (b, id, stp) => { const r = reqOf(id, b); if (!r) return null; const T = reqTot(b, stp || b.stp), miss = {}; let ok = true; for (const k in r) { if ((T[k] || 0) < r[k]) { ok = false; miss[k] = [r[k], T[k] || 0]; } } return { r, ok, miss }; };
const stpResetCost = b => Math.round(STPR.base*(1 + ((b && b.lvl) || 1)/STPR.l)*(1 + STPR.k*(b.rsN || 0)));
function stpApplyReq(b, old){ // appelé après tout changement de points : liste ce qui vient d'être désactivé
  const off = [], offG = [];
  for (const id of b.sk) { const r = reqOf(id, b); if (r && reqAt(b, old, r) && !reqAt(b, b.stp, r)) off.push(id); }
  if (b.gear) for (const k of Object.keys(b.gear)) { const it = b.gear[k]; if (it && it.req && reqAt(b, old, it.req) && !reqAt(b, b.stp, it.req)) { delete b.gear[k]; try { lootPlace(b, { t:'g', it }, 'chest'); } catch (_) { (b.loot = b.loot || []).push({ t:'g', it }); } offG.push(it); } }
  return { off, offG };
}
function stpReset(b){ const c = stpResetCost(b); if (!st.roster.includes(b) || (st.sh || 0) < c || !stpSpent(b)) return null; st.sh -= c; if (!st.sh) delete st.sh; const old = Object.assign({}, b.stp); b.stp = {}; delete b.stpAu; b.rsN = (b.rsN || 0) + 1; return Object.assign({ cost:c }, stpApplyReq(b, old)); }
const stpRaw = (b, k) => { if (!STP.on || !b || (b.lvl || 1) < 2) return 0; /* 31/12 : les doubles de Traversée reçoivent eux aussi la répartition automatique (les monstres, eux, en bénéficient) */ const f = stpFrac(b)[k] || 0, pts = f*Math.max(STP.t0, stpTotal(b)), T = Math.max(STP.t0, STP.per*((b.lvl || 1) - 1)); return pts > 0 ? stpTyp(k, b.lvl)*STP.cap*(STP.ck[k] || 1)*Math.min(1, pts/T) : 0; }; /* 31/12 : valeur LINÉAIRE (1 point = toujours le même gain dans la stat, retour du responsable) ; la répartition reste utile via les paliers de stats */
const SDS = 10, sdv = (k, v) => k === 'hp' ? Math.round(v) : Math.round(v*SDS); /* 31/12 : AFFICHAGE ×10 des stats Force/Agilité/Vitesse/Magie (le moteur garde l'échelle d'origine, résolution 0,1) */
/* 31/12 : STATS DES ARMES (butin, humains) : une arme donne une stat PRINCIPALE (celle de sa famille : wStatOf) selon sa rareté et son niveau de drop, plus des secondaires (0/1/1/2/2) ; aucune part d'aléa : tout dépend du type, de la rareté et du niveau ; une arme à deux mains vaut ×1,6 */
/* 31/12 : RÉGLAGE DE PARITÉ DES RACES : multiplicateur global de dégâts par race (mesuré contre des rivaux humains, bench/t_race.js) ; les doubles de Traversée et les monstres gardent 1 */
const RDM = { humain:1, robot:0.9, squelette:0.78, orc:1.05, golem:1.05, elem:0.76 }, RDL = { orc:0.9, golem:0.9 }, rdmOf = f => { if (!f || f.__xp || f.__fo) return 1; const r = raceOf(f), v = RDM[r] || 1, lo = RDL[r]; if (lo == null) return v; const t = Math.max(0, Math.min(1, ((f.lvl || 1) - 12)/18)); return lo + (v - lo)*t; }; /* 31/12 : orc et golem trop forts aux niv. 10-15 (victoires 60-84 % contre 32-56 % pour l'humain) : facteur 0,9 jusqu'au niv. 12, 1,05 dès le niv. 30 */
const IDP = { on:true, k:{ str:0.0006, agi:0.0006, spd:0.0007, mag:0.0005 }, cap:{ str:0.12, agi:0.12, spd:0.15, mag:0.10 }, ag:0.5 }; /* identité de build : probabilité = stat affichée × k, plafonnée */
const WSB = { on:true, p:[0.04, 0.07, 0.10, 0.13, 0.18], n:[0, 1, 1, 2, 2], two:1.6, sec:0.5 };
const wStatBon = (id, q, L) => { const o = {}; if (!SK[id] || !SK[id].dmg) return o; q = Math.max(0, Math.min(4, q | 0)); const pk = wStatOf(id), m = (SK[id].two ? WSB.two : 1)*WSB.p[q], val = (k, x) => k === 'hp' ? Math.max(2, Math.round(gearBaseAt(L, 'hp')*x)) : Math.max(0.3, Math.round(gearBaseAt(L, k)*x*10)/10);
  o[pk] = val(pk, m); const pool = STP.K.filter(k => k !== pk).map(k => [hash(id + ':' + q + ':' + k), k]).sort((a, b) => a[0] - b[0]).map(x => x[1]); for (let i = 0; i < WSB.n[q]; i++) o[pool[i]] = val(pool[i], m*WSB.sec); return o; };
const SPAL = { on:true, K:['str','agi','spd','mag'], T:[[150, 0.15], [100, 0.12], [50, 0.08], [25, 0.05]] }, palBonus = v => { for (const [t, f] of SPAL.T) if (v >= t) return f; return 0; }, palNext = v => { for (let i = SPAL.T.length - 1; i >= 0; i--) if (v < SPAL.T[i][0]) return SPAL.T[i]; return null; }; /* paliers de stats : bonus sur la stat totale (affichage ×10) */
const stpBonus = (b, k) => k === 'hp' ? Math.round(stpRaw(b, k)) : Math.round(stpRaw(b, k)*10)/10; /* 31/12 : résolution 0,1 pour Force/Agilité/Vitesse/Magie (affichage ×10) */
const spExtra = (a, F, DV) => (F.af ? (a.arm || 0)*F.af*DV : 0) + (F.ts ? (a.thr || 0)*F.ts*DV : 0);
const spAfter = (a, F) => { let t = ''; if (F.ac && a.arm > 0) a.arm *= (1 - F.ac); if (F.ts && a.thr) a.thr *= 0.5; if (F.ar) { armAdd(a, a.max*F.ar*efxM(a, F)); t = '🛡️ Armure'; } if (F.th) { a.thx = Math.min(THK.cap, (a.thx || 0) + F.th); t = t ? t + ' + épines' : '🌵 Épines'; } return t; };
const RPX = {
  pw_acharne:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts tant que tu as plus de 70 % de vie` },
  pw_cuir:{ k:'d', f:(d, a, u) => d.hp > d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que tu as plus de 50 % de vie` },
  pw_fendeur:{ k:'a', f:(a, d, u) => d.hp < d.max*0.8 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 80 % de vie` },
  pw_geants:{ k:'a', f:(a, d, u) => d.max > a.max ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre un adversaire plus solide que toi` },
  pw_sang:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pw_colosse:{ k:'a', f:(a, d, u) => d.max < a.max ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre un adversaire moins solide que toi` },
  pa_cuiras:{ k:'d', f:(d, a, u) => d.arm > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que tu as de l’armure` },
  pa_surplus:{ k:'a', f:(a, d, u) => a.arm > a.max*0.2 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand ton armure dépasse 20 % de tes PV max` },
  pa_vengeur:{ k:'a', f:(a, d, u) => (a.armS && !(a.arm > 0)) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand ton armure est brisée` },
  pa_fer:{ k:'d', f:(d, a, u) => d.arm > d.max*0.3 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que ton armure dépasse 30 % de tes PV max` },
  px_ecorce:{ k:'d', f:(d, a, u) => 1 - u, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus` },
  px_rancune:{ k:'a', f:(a, d, u) => a.thr > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts une fois que tes épines ont frappé` },
  px_hargne:{ k:'a', f:(a, d, u) => a.hp < a.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts sous 50 % de vie` },
  px_piege:{ k:'d', f:(d, a, u) => a.thH ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire déjà blessé par tes épines` },
  pv_tenace:{ k:'a', f:(a, d, u) => (d.stV || 0) >= 3 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible portant au moins 3 marqueurs ☠️` },
  pv_accout:{ k:'d', f:(d, a, u) => d.tox > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que tu es toi-même empoisonné` },
  pm_presage:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pm_haine:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible à la fois affaiblie ET marquée` },
  ph_endurci:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  ph_dosage:{ k:'a', f:(a, d, u) => d.tox > 0 && a.hp > a.max*0.6 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible empoisonnée quand tu as plus de 60 % de vie` },
  ph_labo:{ k:'a', f:(a, d, u) => (d.tox > 0 || d.burn > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible empoisonnée ou brûlée` },
  pv_sang:{ k:'d', f:(d, a, u) => a.tox > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire empoisonné` },
  pv_fragile:{ k:'a', f:(a, d, u) => (d.stV || 0) >= 2 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible portant au moins 2 marqueurs ☠️` },
  pv_acheve:{ k:'a', f:(a, d, u) => d.tox > 0 && d.hp < d.max*0.4 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible empoisonnée sous 40 % de vie` },
  pm_fardeau:{ k:'d', f:(d, a, u) => (a.tox > 0 || a.burn > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire empoisonné ou brûlé` },
  pm_vengeance:{ k:'a', f:(a, d, u) => a.hp < a.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu es sous 50 % de vie` },
  ph_sang:{ k:'a', f:(a, d, u) => a.hp < a.max*0.6 && d.tox > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible empoisonnée quand tu es sous 60 % de vie` },
  peltarmu_0:{ k:'d', f:(d, a, u) => d.arm > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que tu as de l’armure` },
  peltarmu_1:{ k:'a', f:(a, d, u) => a.arm > a.max*0.2 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts avec plus de 20 % d’armure` },
  peltarmu_2:{ k:'d', f:(d, a, u) => d.arm > d.max*0.3 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus avec plus de 30 % d’armure` },
  peltarmu_3:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  peltarmu_4:{ k:'a', f:(a, d, u) => (a.armS && !(a.arm > 0)) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand ton armure est brisée` },
  peltepin_0:{ k:'a', f:(a, d, u) => a.thr > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts une fois que tes épines ont blessé` },
  peltepin_1:{ k:'d', f:(d, a, u) => a.thH ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire piqué` },
  peltepin_2:{ k:'d', f:(d, a, u) => d.arm > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que tu as de l’armure` },
  peltepin_3:{ k:'a', f:(a, d, u) => a.hp < a.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts sous 50 % de vie` },
  peltepin_4:{ k:'d', f:(d, a, u) => d.thr > 0 && d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie tant que tes épines sont actives` },
  pgotarmu_0:{ k:'d', f:(d, a, u) => d.arm > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que tu as de l’armure` },
  pgotarmu_1:{ k:'a', f:(a, d, u) => a.arm > a.max*0.2 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts avec plus de 20 % d’armure` },
  pgotarmu_2:{ k:'d', f:(d, a, u) => d.arm > d.max*0.3 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus avec plus de 30 % d’armure` },
  pgotarmu_3:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pgotarmu_4:{ k:'a', f:(a, d, u) => (a.armS && !(a.arm > 0)) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand ton armure est brisée` },
  pgotepin_0:{ k:'a', f:(a, d, u) => a.thr > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts une fois que tes épines ont blessé` },
  pgotepin_1:{ k:'d', f:(d, a, u) => a.thH ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire piqué` },
  pgotepin_2:{ k:'d', f:(d, a, u) => d.arm > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que tu as de l’armure` },
  pgotepin_3:{ k:'a', f:(a, d, u) => a.hp < a.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts sous 50 % de vie` },
  pgotepin_4:{ k:'d', f:(d, a, u) => d.hp < d.max*0.2 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 20 % de vie` },
  portarmu_0:{ k:'d', f:(d, a, u) => d.arm > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que tu as de l’armure` },
  portarmu_1:{ k:'a', f:(a, d, u) => a.arm > a.max*0.2 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts avec plus de 20 % d’armure` },
  portarmu_2:{ k:'d', f:(d, a, u) => d.arm > d.max*0.3 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus avec plus de 30 % d’armure` },
  portarmu_3:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  portarmu_4:{ k:'a', f:(a, d, u) => (a.armS && !(a.arm > 0)) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand ton armure est brisée` },
  portepin_0:{ k:'a', f:(a, d, u) => a.thr > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts une fois que tes épines ont blessé` },
  portepin_1:{ k:'d', f:(d, a, u) => a.thH ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire piqué` },
  portepin_2:{ k:'d', f:(d, a, u) => d.arm > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que tu as de l’armure` },
  portepin_3:{ k:'a', f:(a, d, u) => a.hp < a.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts sous 50 % de vie` },
  portepin_4:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 && a.hp > d.hp ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie face à un adversaire plus vaillant` },
  psqtarmu_0:{ k:'d', f:(d, a, u) => d.arm > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que tu as de l’armure` },
  psqtarmu_1:{ k:'a', f:(a, d, u) => a.arm > a.max*0.2 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts avec plus de 20 % d’armure` },
  psqtarmu_2:{ k:'d', f:(d, a, u) => d.arm > d.max*0.3 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus avec plus de 30 % d’armure` },
  psqtarmu_3:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  psqtarmu_4:{ k:'a', f:(a, d, u) => (a.armS && !(a.arm > 0)) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand ton armure est brisée` },
  psqtepin_0:{ k:'a', f:(a, d, u) => a.thr > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts une fois que tes épines ont blessé` },
  psqtepin_1:{ k:'d', f:(d, a, u) => a.thH ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire piqué` },
  psqtepin_2:{ k:'d', f:(d, a, u) => d.arm > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que tu as de l’armure` },
  psqtepin_3:{ k:'a', f:(a, d, u) => a.hp < a.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts sous 50 % de vie` },
  psqtepin_4:{ k:'d', f:(d, a, u) => d.hp < d.max*0.3 && d.thr > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 30 % de vie tant que tes épines sont actives` },
  protarmu_0:{ k:'d', f:(d, a, u) => d.arm > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que tu as de l’armure` },
  protarmu_1:{ k:'a', f:(a, d, u) => a.arm > a.max*0.2 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts avec plus de 20 % d’armure` },
  protarmu_2:{ k:'d', f:(d, a, u) => d.arm > d.max*0.3 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus avec plus de 30 % d’armure` },
  protarmu_3:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  protarmu_4:{ k:'a', f:(a, d, u) => (a.armS && !(a.arm > 0)) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand ton armure est brisée` },
  protepin_0:{ k:'a', f:(a, d, u) => a.thr > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts une fois que tes épines ont blessé` },
  protepin_1:{ k:'d', f:(d, a, u) => a.thH ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire piqué` },
  protepin_2:{ k:'d', f:(d, a, u) => d.arm > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que tu as de l’armure` },
  protepin_3:{ k:'a', f:(a, d, u) => a.hp < a.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts sous 50 % de vie` },
  protepin_4:{ k:'d', f:(d, a, u) => d.hp < d.max*0.3 && a.thH ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 30 % de vie d’un adversaire déjà piqué` },
  promchoc_0:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  promchoc_1:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire assommé ou marqué` },
  promchoc_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  promchoc_3:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire en forme` },
  promchoc_4:{ k:'a', f:(a, d, u) => d.vuln > 0 && d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée sous 50 % de vie` },
  prohblin_0:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire en forme` },
  prohblin_1:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  prohblin_2:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  prohblin_3:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  prohblin_4:{ k:'a', f:(a, d, u) => d.vuln > 0 && d.burn > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible à la fois marquée ET brûlée` },
  promcano_0:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  promcano_1:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  promcano_2:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire en forme` },
  promcano_3:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  promcano_4:{ k:'a', f:(a, d, u) => d.vuln > 0 && d.hp < d.max*0.3 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée sous 30 % de vie` },
  psqhossu_0:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire en forme` },
  psqhossu_1:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  psqhossu_2:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  psqhossu_3:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  psqhossu_4:{ k:'a', f:(a, d, u) => d.vuln > 0 && a.hp < a.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée quand tu es sous 50 % de vie` },
  psqmhant_0:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  psqmhant_1:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  psqmhant_2:{ k:'a', f:(a, d, u) => d.wk2n > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible affaiblie` },
  psqmhant_3:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  psqmhant_4:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  psqpfauc_0:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  psqpfauc_1:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  psqpfauc_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  psqpfauc_3:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  psqpfauc_4:{ k:'a', f:(a, d, u) => d.vuln > 0 && d.tox > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible à la fois marquée ET empoisonnée` },
  porhtote_0:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire en forme` },
  porhtote_1:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  porhtote_2:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  porhtote_3:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  porhtote_4:{ k:'a', f:(a, d, u) => d.vuln > 0 && a.hp < d.hp ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée qui a plus de vie que toi` },
  porplame_0:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  porplame_1:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  porplame_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  porplame_3:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire en forme` },
  porplame_4:{ k:'a', f:(a, d, u) => d.wk2n > 0 && d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible affaiblie sous 50 % de vie` },
  pgohmous_0:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire en forme` },
  pgohmous_1:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pgohmous_2:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pgohmous_3:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pgohmous_4:{ k:'a', f:(a, d, u) => d.vuln > 0 && a.arm > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée tant que tu as de l’armure` },
  pelhauro_0:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire en forme` },
  pelhauro_1:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pelhauro_2:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pelhauro_3:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pelhauro_4:{ k:'a', f:(a, d, u) => d.vuln > 0 && a.hp >= a.max*0.9 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée quand tu as au moins 90 % de vie` },
  pelmvent_0:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pelmvent_1:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire en forme` },
  pelmvent_2:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  pelmvent_3:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  pelmvent_4:{ k:'a', f:(a, d, u) => d.vuln > 0 && d.hp > d.max*0.8 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée encore en pleine forme (plus de 80 %)` },
  pelporag_0:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  pelporag_1:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pelporag_2:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire en forme` },
  pelporag_3:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pelporag_4:{ k:'a', f:(a, d, u) => d.tox > 0 && d.wk2n > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible à la fois empoisonnée ET affaiblie` },
  psqdlanc_0:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  psqdlanc_1:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  psqdlanc_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  psqdlanc_3:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire en forme` },
  psqdlanc_4:{ k:'a', f:(a, d, u) => d.hp < d.max*0.25 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 25 % de vie` },
  psqdpieg_0:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  psqdpieg_1:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  psqdpieg_2:{ k:'a', f:(a, d, u) => d.wk2n > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible affaiblie` },
  psqdpieg_3:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  psqdpieg_4:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pordlanc_0:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pordlanc_1:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  pordlanc_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pordlanc_3:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pordlanc_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.stun) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET assommée` },
  pordpieg_0:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pordpieg_1:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  pordpieg_2:{ k:'a', f:(a, d, u) => d.wk2n > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible affaiblie` },
  pordpieg_3:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  pordpieg_4:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pgodlanc_0:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pgodlanc_1:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  pgodlanc_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pgodlanc_3:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pgodlanc_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.stun) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET assommée` },
  pgodpieg_0:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire en forme` },
  pgodpieg_1:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pgodpieg_2:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pgodpieg_3:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pgodpieg_4:{ k:'a', f:(a, d, u) => d.vuln > 0 && d.hp < d.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée sous 70 % de vie` },
  peldlanc_0:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  peldlanc_1:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  peldlanc_2:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire en forme` },
  peldlanc_3:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  peldlanc_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.stun) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET assommée` },
  peldpieg_0:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  peldpieg_1:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  peldpieg_2:{ k:'a', f:(a, d, u) => d.wk2n > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible affaiblie` },
  peldpieg_3:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  peldpieg_4:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  peltesq_0:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  peltesq_1:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire en forme` },
  peltesq_2:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  peltesq_3:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  peltesq_4:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  peltlour_0:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  peltlour_1:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire assommé ou marqué` },
  peltlour_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  peltlour_3:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire en forme` },
  peltlour_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  pgotremp_0:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pgotremp_1:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pgotremp_2:{ k:'d', f:(d, a, u) => d.hp < d.max*0.25 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 25 % de vie` },
  pgotremp_3:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pgotremp_4:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pgotlour_0:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  pgotlour_1:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire assommé ou marqué` },
  pgotlour_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pgotlour_3:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pgotlour_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  pgombrut_0:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pgombrut_1:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  pgombrut_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pgombrut_3:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pgombrut_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  pgomecra_0:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pgomecra_1:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  pgomecra_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pgomecra_3:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pgomecra_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.stun) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET assommée` },
  pgomlame_0:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  pgomlame_1:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire assommé ou marqué` },
  pgomlame_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pgomlame_3:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pgomlame_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  pgohdrui_0:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pgohdrui_1:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pgohdrui_2:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pgohdrui_3:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pgohdrui_4:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  pgohsour_0:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pgohsour_1:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pgohsour_2:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  pgohsour_3:{ k:'d', f:(d, a, u) => d.hp < d.max*0.35 && (a.tox > 0 || a.burn > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 35 % de vie d’un adversaire empoisonné ou brûlé` },
  pgohsour_4:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pgodpic_0:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pgodpic_1:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pgodpic_2:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pgodpic_3:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pgodpic_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  peltremp_0:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  peltremp_1:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  peltremp_2:{ k:'d', f:(d, a, u) => d.hp >= d.max*0.9 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que tu as au moins 90 % de vie` },
  peltremp_3:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  peltremp_4:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pelhsour_0:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pelhsour_1:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pelhsour_2:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pelhsour_3:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pelhsour_4:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  pelhgard_0:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pelhgard_1:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pelhgard_2:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  pelhgard_3:{ k:'d', f:(d, a, u) => a.hp < a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire sous 50 % de vie` },
  pelhgard_4:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pelmarca_0:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  pelmarca_1:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pelmarca_2:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pelmarca_3:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pelmarca_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.stun) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET assommée` },
  pelmpris_0:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pelmpris_1:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  pelmpris_2:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  pelmpris_3:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pelmpris_4:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  pelpbrum_0:{ k:'a', f:(a, d, u) => d.tox > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible empoisonnée` },
  pelpbrum_1:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pelpbrum_2:{ k:'d', f:(d, a, u) => a.tox > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire empoisonné` },
  pelpbrum_3:{ k:'a', f:(a, d, u) => (d.tox > 0 && d.vuln > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible empoisonnée ET marquée` },
  pelpbrum_4:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pelpmias_0:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pelpmias_1:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  pelpmias_2:{ k:'a', f:(a, d, u) => d.wk2n > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible affaiblie` },
  pelpmias_3:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  pelpmias_4:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  peldtrai_0:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  peldtrai_1:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  peldtrai_2:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  peldtrai_3:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  peldtrai_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  psqdlanc_0:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  psqdlanc_1:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  psqdlanc_2:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  psqdlanc_3:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  psqdlanc_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  portremp_0:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  portremp_1:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  portremp_2:{ k:'d', f:(d, a, u) => d.hp < d.max*0.45 && a.hp > a.max*0.7 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 45 % de vie face à un adversaire en forme` },
  portremp_3:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  portremp_4:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  portlour_0:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  portlour_1:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire assommé ou marqué` },
  portlour_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  portlour_3:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  portlour_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  portesq_0:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  portesq_1:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  portesq_2:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  portesq_3:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  portesq_4:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pormbrut_0:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pormbrut_1:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  pormbrut_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pormbrut_3:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pormbrut_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  pormecra_0:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pormecra_1:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  pormecra_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pormecra_3:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pormecra_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.stun) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET assommée` },
  pormlame_0:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  pormlame_1:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire assommé ou marqué` },
  pormlame_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pormlame_3:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pormlame_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  porhcham_0:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  porhcham_1:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  porhcham_2:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  porhcham_3:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  porhcham_4:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  porhgran_0:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  porhgran_1:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  porhgran_2:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  porhgran_3:{ k:'d', f:(d, a, u) => d.hp < d.max*0.15 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 15 % de vie` },
  porhgran_4:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  porpmarm_0:{ k:'a', f:(a, d, u) => d.tox > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible empoisonnée` },
  porpmarm_1:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  porpmarm_2:{ k:'d', f:(d, a, u) => a.tox > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire empoisonné` },
  porpmarm_3:{ k:'a', f:(a, d, u) => (d.tox > 0 && d.vuln > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible empoisonnée ET marquée` },
  porpmarm_4:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  porpchef_0:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  porpchef_1:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  porpchef_2:{ k:'a', f:(a, d, u) => d.wk2n > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible affaiblie` },
  porpchef_3:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  porpchef_4:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pordtoma_0:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pordtoma_1:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pordtoma_2:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pordtoma_3:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pordtoma_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  psqtremp_0:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  psqtremp_1:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  psqtremp_2:{ k:'d', f:(d, a, u) => d.hp < d.max*0.3 && a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 30 % de vie d’un adversaire affaibli` },
  psqtremp_3:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  psqtremp_4:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  psqtlour_0:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  psqtlour_1:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire assommé ou marqué` },
  psqtlour_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  psqtlour_3:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  psqtlour_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  psqtesq_0:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  psqtesq_1:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  psqtesq_2:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  psqtesq_3:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  psqtesq_4:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  psqmbrut_0:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  psqmbrut_1:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  psqmbrut_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  psqmbrut_3:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  psqmbrut_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  psqmecra_0:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  psqmecra_1:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  psqmecra_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  psqmecra_3:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  psqmecra_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.stun) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET assommée` },
  psqmlame_0:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  psqmlame_1:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire assommé ou marqué` },
  psqmlame_2:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  psqmlame_3:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  psqmlame_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  psqhpass_0:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  psqhpass_1:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  psqhpass_2:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  psqhpass_3:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  psqhpass_4:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  psqhveil_0:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  psqhveil_1:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  psqhveil_2:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  psqhveil_3:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  psqhveil_4:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  psqmlich_0:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  psqmlich_1:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  psqmlich_2:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  psqmlich_3:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  psqmlich_4:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.stun) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET assommée` },
  psqmfaux_0:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  psqmfaux_1:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  psqmfaux_2:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  psqmfaux_3:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  psqmfaux_4:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  psqppest_0:{ k:'a', f:(a, d, u) => d.tox > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible empoisonnée` },
  psqppest_1:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  psqppest_2:{ k:'d', f:(d, a, u) => a.tox > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire empoisonné` },
  psqppest_3:{ k:'a', f:(a, d, u) => (d.tox > 0 && d.vuln > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible empoisonnée ET marquée` },
  psqppest_4:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  psqpnecr_0:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  psqpnecr_1:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  psqpnecr_2:{ k:'a', f:(a, d, u) => d.wk2n > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible affaiblie` },
  psqpnecr_3:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  psqpnecr_4:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pr_cond:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  pr_bobine:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pr_isol:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pr_ionis:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pr_arcstat:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.stun) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET assommée` },
  pr_cellule:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pr_charge:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  pr_regul:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  pr_overc:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pr_noyau:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  pr_dep:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pr_precis:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pr_pieces:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pr_diagn:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pr_maint:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  pr_soin:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pr_nano2:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pr_sterile:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  pr_urg:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pr_scanner:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pr_vise:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pr_calib:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pr_dist:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pr_achev:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pr_chaine:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  pr_cadence:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  pr_blind2:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pr_repere:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pr_couvert:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  pr_defaut:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  pr_masse:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pr_choc:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  pr_fissure:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pr_chassis:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pr_demolis:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.stun) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET assommée` },
  pr_affut:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pr_haute:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  pr_entaille:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pr_carter:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pr_vorace:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  pr_tole:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pr_reparat:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pr_dernier:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 && d.arm > d.max*0.1 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie avec plus de 10 % d’armure` },
  pr_cible:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pr_marque:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pr_serre:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  pr_blocage:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire assommé ou marqué` },
  pr_pression:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pr_encaisse:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pr_broyeur:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  pr_turbine:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pr_evite:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pr_calc:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  pr_insais:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  pr_oeil:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  da_oeil:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  da_calme:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  da_distance:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  da_acheve:{ k:'a', f:(a, d, u) => d.hp < d.max*0.4 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 40 % de vie` },
  da_couvert:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  da_verrou:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.stun) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET assommée` },
  dl_vif:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  dl_agace:{ k:'a', f:(a, d, u) => d.wk2n > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible affaiblie` },
  dl_souple:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  dl_elan:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  dl_fuyant:{ k:'d', f:(d, a, u) => (a.stun || a.wk2n > 0 || a.vuln > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  dl_harcel:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  dp_amorce:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  dp_proie:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  dp_terrain:{ k:'d', f:(d, a, u) => d.tcn > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus pendant 3 actions après avoir assommé l’adversaire` },
  dp_patient:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  dp_camou:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  dp_final:{ k:'a', f:(a, d, u) => (d.stun && d.hp < d.max*0.5) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée sous 50 % de vie` },
  hv_sain:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  hv_instinct:{ k:'a', f:(a, d, u) => a.hp < a.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu es sous 50 % de vie` },
  hv_serein:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  hv_pousse:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  hv_racine:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  hv_ultime:{ k:'d', f:(d, a, u) => d.hp < d.max*0.25 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 25 % de vie` },
  hg_foi:{ k:'d', f:(d, a, u) => (a.wk2n > 0 || a.stun) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli ou assommé` },
  hg_ferme:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  hg_pierre:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  hg_vigil:{ k:'a', f:(a, d, u) => d.wk2n > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible affaiblie` },
  hg_rempart:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  hg_sacre:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  hl_lumi:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  hl_chaleur:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  hl_clair:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  hl_ombre:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  hl_aura:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  hl_zenith:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  pt_pierre:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pt_cuir:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pt_prov:{ k:'d', f:(d, a, u) => (a.wk2n > 0 || a.stun) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli ou assommé` },
  pt_contre:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pt_ferme:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  pt_dernier:{ k:'d', f:(d, a, u) => d.hp < d.max*0.3 && d.arm > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 30 % de vie tant que tu as de l’armure` },
  pl_masse:{ k:'a', f:(a, d, u) => d.hp > d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible en forme` },
  pl_armure:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pl_marque:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pl_inertie:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire assommé ou marqué` },
  pl_resist:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pl_ecras:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  pe_leger:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  pe_oeil:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pe_vif:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  pe_acharn:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pe_insaisi:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0 || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire diminué` },
  pe_maitre:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  pg_rage:{ k:'a', f:(a, d, u) => a.hp < a.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu es sous 50 % de vie` },
  pg_peau:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pg_sang:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pg_ecrase:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  pg_endur:{ k:'d', f:(d, a, u) => (a.stun || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire assommé ou affaibli` },
  pg_vorace:{ k:'a', f:(a, d, u) => d.hp < d.max*0.4 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 40 % de vie` },
  pb_assomm:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  pb_cogne:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pb_fond:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.stun) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET assommée` },
  pb_masse:{ k:'d', f:(d, a, u) => (a.stun || a.vuln > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire assommé ou marqué` },
  pb_bastion:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pb_lourd:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  pd_agile:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  pd_precis:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  pd_acharn:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  pd_elan:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  pd_garde:{ k:'d', f:(d, a, u) => d.hp > d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que tu as plus de 50 % de vie` },
  pd_maitre:{ k:'a', f:(a, d, u) => (d.vuln > 0 && d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET affaiblie` },
  pf_tison:{ k:'a', f:(a, d, u) => d.burn > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible qui brûle` },
  pf_cendre:{ k:'d', f:(d, a, u) => a.burn > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire qui brûle` },
  pf_combust:{ k:'a', f:(a, d, u) => d.burn > 0 && d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible qui brûle sous 50 % de vie` },
  pf_fureur:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu as plus de 70 % de vie` },
  pn_acharn:{ k:'a', f:(a, d, u) => d.hp < d.max*0.6 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 60 % de vie` },
  pn_sereni:{ k:'d', f:(d, a, u) => d.hp > d.max*0.6 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus tant que tu as plus de 60 % de vie` },
  pf_eclat:{ k:'a', f:(a, d, u) => d.burn > 0 && (d.vuln > 0 || d.wk2n > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible qui brûle ET affaiblie ou marquée` },
  pf_cuirasse:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  pc_froid:{ k:'d', f:(d, a, u) => (a.frozen || a.wk2n > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire gelé ou affaibli` },
  pc_glacial:{ k:'a', f:(a, d, u) => d.frozen ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible gelée` },
  pc_statique:{ k:'a', f:(a, d, u) => d.stun ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible assommée` },
  pc_givrure:{ k:'a', f:(a, d, u) => d.wk2n > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible affaiblie` },
  pc_hiver:{ k:'d', f:(d, a, u) => (a.frozen || a.stun) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire gelé ou assommé` },
  pc_orage:{ k:'a', f:(a, d, u) => (d.frozen || d.stun) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible gelée ou assommée` },
  qa_focus:{ k:'a', f:(a, d, u) => d.vuln > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée` },
  qa_ecran:{ k:'d', f:(d, a, u) => a.wk2n > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli` },
  qa_savoir:{ k:'a', f:(a, d, u) => (d.burn > 0 || d.frozen || d.tox > 0 || d.stun) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible brûlée, gelée, empoisonnée ou assommée` },
  qa_sage:{ k:'d', f:(d, a, u) => a.hp > a.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire au-dessus de 50 % de vie` },
  qa_boucle:{ k:'a', f:(a, d, u) => a.hp < a.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand tu es sous 50 % de vie` },
  qa_reserve:{ k:'a', f:(a, d, u) => d.vuln > 0 && (d.wk2n > 0 || d.burn > 0 || d.frozen) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible marquée ET en mauvais état` },
  pm_ranc:{ k:'a', f:(a, d, u) => (d.wk2n > 0 || d.vuln > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible affaiblie ou marquée` },
  pm_augure:{ k:'d', f:(d, a, u) => (a.wk2n > 0 || a.vuln > 0) ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus d’un adversaire affaibli ou marqué` },
  s_fauche:{ k:'a', f:(a, d, u) => d.hp < d.max*0.6 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 60 % de vie` },
  s_pestil:{ k:'a', f:(a, d, u) => d.tox > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible empoisonnée` },
  s_osdur:{ k:'d', f:(d, a, u) => d.hp > d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus au-dessus de 50 % de vie` },
  s_danse:{ k:'a', f:(a, d, u) => (a.nt || 0) <= 3 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts pendant tes 3 premières actions` },
  o_ecrase:{ k:'a', f:(a, d, u) => d.max > a.max ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre un adversaire plus costaud que toi` },
  o_peau:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  o_charge:{ k:'a', f:(a, d, u) => a.nt === 1 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts sur ta toute première action` },
  o_massacre:{ k:'a', f:(a, d, u) => d.hp < d.max*0.4 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 40 % de vie` },
  g_granit:{ k:'d', f:(d, a, u) => 1 - u, lab:'Défense', t:(u, pc) => `−${pc(u)} de tous les dégâts reçus` },
  g_inertie:{ k:'a', f:(a, d, u) => (a.nt || 0) >= 4 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} à partir de ta 4ᵉ action` },
  g_cristal:{ k:'a', f:(a, d, u) => a.hp > a.max*0.6 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts tant que tu as plus de 60 % de vie` },
  g_racine:{ k:'d', f:(d, a, u) => d.hp > d.max*0.8 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus au-dessus de 80 % de vie` },
  e_reso:{ k:'a', f:(a, d, u) => (d.tox > 0 || d.burn > 0 || d.frozen > 0) ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible brûlée, gelée ou empoisonnée` },
  e_halo:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  e_eclat:{ k:'a', f:(a, d, u) => a.nt === 1 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts sur ta toute première action` },
  e_equi:{ k:'a', f:(a, d, u) => d.hp/d.max > a.hp/a.max ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts quand l’adversaire a plus de vie (en %) que toi` },
  /* 21/12 : cartes de classe SOLO supplémentaires (niv. 3 et 8 de classe du compte) */
  c_bastion:{ k:'d', f:(d, a, u) => d.hp > d.max*0.6 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus au-dessus de 60 % de vie` },
  c_murvivant:{ k:'d', f:(d, a, u) => d.hp < d.max*0.4 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 40 % de vie` },
  c_lumiere:{ k:'d', f:(d, a, u) => d.hp < d.max*0.5 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus sous 50 % de vie` },
  c_chatiment:{ k:'a', f:(a, d, u) => d.hp > d.max*0.8 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible au-dessus de 80 % de vie` },
  c_elan:{ k:'a', f:(a, d, u) => (a.nt || 0) >= 3 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} à partir de ta 3ᵉ action` },
  c_boucher:{ k:'a', f:(a, d, u) => d.hp < d.max*0.5 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible sous 50 % de vie` },
  c_visee:{ k:'a', f:(a, d, u) => a.nt === 1 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts sur ta toute première action` },
  c_recul:{ k:'d', f:(d, a, u) => (d.nt || 0) <= 3 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus pendant tes 3 premières actions` },
  c_afflux:{ k:'a', f:(a, d, u) => a.hp > a.max*0.7 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts tant que tu as plus de 70 % de vie` },
  c_voile:{ k:'d', f:(d, a, u) => d.hp > d.max*0.7 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} de dégâts reçus au-dessus de 70 % de vie` },
  c_contagion:{ k:'a', f:(a, d, u) => d.tox > 0 ? 1 + u : 1, lab:'Dégâts', t:(u, pc) => `+${pc(u)} de dégâts contre une cible empoisonnée` },
  c_epuise:{ k:'d', f:(d, a, u) => a.tox > 0 ? 1 - u : 1, lab:'Défense', t:(u, pc) => `−${pc(u)} des dégâts d’un adversaire empoisonné` } };
const rpxOwn = (x, has) => x.__rx || (x.__rx = Object.keys(RPX).filter(id => has(x, id))); /* perf : passifs RPX possédés, calculés UNE fois par combattant */
const rpxMul = (a, d, has, U) => { let m = 1; for (const id of rpxOwn(a, has)) { const X = RPX[id]; if (X.k === 'a') m *= X.f(a, d, U(a, id)); } for (const id of rpxOwn(d, has)) { const X = RPX[id]; if (X.k !== 'a') m *= X.f(d, a, U(d, id)); } return Math.max(0.35, m); };
/* 21/12 : ARCHÉTYPE « VENIN CUMULATIF » (pilote de la refonte des styles) : passifs qui empilent (Double dose) , amplifient (Toxines concentrées) et récupèrent (Festin de venin) ; lus dans poison() et dans le tick de poison des deux moteurs */
const PVXT = { pa_riv:(u, pc) => `gagne ${pc(u)} de tes PV max en armure à chaque coup reçu`, px_renv:(u, pc) => `gagne ${pc(u)} de tes PV max en armure à chaque coup reçu`, px_barbe:(u, pc) => `renvoie ${pc(u)} des dégâts reçus (cumulable avec Épines)`, px_aigu:(u, pc) => `renvoie ${pc(u)} des dégâts reçus (cumulable)`, pv_goutte:(u, pc) => `+1 marqueur ☠️ sur l’adversaire toutes les ${u} actions de celui-ci`, pv_dose:(u, pc) => 'chaque poison posé ajoute 2 marqueurs ☠️ au lieu d’un', pv_conc:(u, pc) => `+${pc(u)} de dégâts de poison par marqueur ☠️ sur la cible`, pv_fest:(u, pc) => `tu récupères ${pc(u)} des dégâts de poison que tu infliges` };
const PASSK = { pv_conc:'prob', pv_fest:'prob', s_fauche:'prob', s_pestil:'prob', s_osdur:'prob', s_danse:'prob', o_ecrase:'prob', o_peau:'prob', o_charge:'prob', o_massacre:'prob', g_granit:'prob', g_inertie:'prob', g_cristal:'prob', g_racine:'prob', e_reso:'prob', e_halo:'prob', e_eclat:'prob', e_equi:'prob', s_rancune:'prob', s_ossuaire:'prob', s_miasme:'prob', o_frenesie:'prob', g_strate:'prob', e_ether:'prob', e_flux:'prob', e_faille:'prob', g_secousse:'prob', g_revanche:'prob', o_hurle:'prob', o_fracas:'prob', r_surt:'prob', r_gyro:'prob', epines:'prob', pierre:'red', hargne:'plus', souffle:'prob', aiguise:'prob', cri:'red', rage:'plus', maitre:'plus', brise:'plus', bond:'plus', ombre:'plus', chaparde:'plus', second:'prob', acro:'prob', sang:'prob', phenix:'prob', contre:'prob', bouclier:'prob', vampire:'prob', pyro:'prob', potion:'prob', r_surcad:'prob', r_analyse:'prob', r_cible:'prob', r_nano:'prob', r_cond:'prob', r_para:'prob' };
const rarK = (v, k, m) => k === 'red' ? Math.max(0.2, 1 - (1 - v)*m) : k === 'plus' ? 1 + (v - 1)*m : Math.min(0.9, v*m);
// rareté du passif PORTÉ : un passif d'alias (ex. une version légendaire de « Brise-garde ») garde sa propre rareté (avant : la rareté de la carte de base, donc les 5 raretés d'un même passif étaient identiques : audit C4)
/* Rareté PAR EXEMPLAIRE des sorts et techniques (comme les armes et les familiers) : b.sq[id] = 0..4 ; absent = rareté d'origine de la carte (les anciens cogneurs ne changent pas). Les évolutions héritent de celle du sort source. */
const SQS = new Set(['feu', 'givre', 'eclair', 'poison', 'meteore', 'bombe', 'tornade', 'ombre', 'temps', 'cri', 'bond', 'chaparde', 'rafale', ...Object.keys(WT)]); /* les techniques d'arme ont aussi une rareté par exemplaire */
const QSPK = { fire:'feu', ice:'givre', bolt:'eclair', toxic:'poison', meteor:'meteore', bomb:'bombe', tornado:'tornade', shadow:'ombre', timestop:'temps', shout:'cri', smash:'bond' }; /* événement de sort → id (rareté d'animation) */
const sqOf = (b, id) => { const q = b && b.sq && b.sq[id]; return q != null ? q : rarOf(id); };
/* Rareté du sort D'ORIGINE d'une évolution (conservée en mémoire quand le sort évolue : b.ssrc[sortOrigine]) : une évolution ne peut pas dépasser cette rareté. Absent (anciennes sauvegardes) = rareté actuelle de l'évolution. */
const srcQ = (b, id) => { const e = SK[id] && SK[id].evo; return b && b.ssrc && e && b.ssrc[e] != null ? b.ssrc[e] : sqOf(b, id); };
const rdOf = (b, id) => b && (SQS.has(id) || sEv(id)) ? sqOf(b, id) : rarOf(id); /* rareté à afficher */
/* Rafale : la rareté joue relativement à la rareté d'origine de la carte (elle n'avait aucun effet de rareté avant : rien ne change sans rareté tirée) */
const rarRel = (f, id) => PQM[Math.min(4, Math.max(0, sqOf(f, id)))]/PQM[Math.min(4, Math.max(0, rarOf(id)))];
const rarMq = (b, id) => (SK[id] && SK[id].fus && SK[id].rar == null) ? 1 : WT[id] ? Math.sqrt(PQM[Math.min(4, Math.max(0, sqOf(b, id)))]) : PQM[Math.min(4, Math.max(0, sqOf(b, id)))]; /* techniques d'arme : courbe adoucie (mesuré : ×0,85→×1,7 donnait +14,5 pts niv. 30 contre +7,5 pour une arme) */
const DUNXM = 1.2; // 16/12 : un passif du Donjon des compétences est une version EXCLUSIVE du passif : effet ×1,2
// 17/12 RENFORTS de donjon : un renfort améliore une carte DÉJÀ équipée (passif, arme, familier) de +5/10/15/20/25 % de son effet selon sa rareté (b.dboost[id] = 0..4). Autre couche que la maîtrise (rk), les blocs et la rareté de l'exemplaire : elles se cumulent.
const dbPct = (id, q) => Math.round(DBQ[q]*(SK[id] && SK[id].pet ? DBPET : 1)*100), DBQ = [0.05, 0.10, 0.15, 0.20, 0.25], DBPET = 1.6, dbM = (b, id) => b && b.dboost && b.dboost[id] != null ? 1 + DBQ[Math.min(4, Math.max(0, b.dboost[id]))]*(SK[id] && SK[id].pet ? DBPET : 1) : 1; // animal : un renfort pèse 1,6× (mesuré +2,6 pts à +25 % contre +5 pour une arme : un animal n'est qu'une part du combat)
const dbKind = (b, id) => !SK[id] || SK[id].dun || SK[id].inn ? '' : isWpn(id) ? 'arme' : isPet(id) ? 'animal' : (PASSK[id] || (SK[id].alias && PASSK[SK[id].alias])) && SK[id].k === 'Passif' ? 'passif' : '';
const dbEligible = b => b.sk.filter(id => dbKind(b, id) && (b.dboost && b.dboost[id] != null ? b.dboost[id] < 4 : true));
const rarMb = (b, id) => { let best = null; for (const k of b.sk) if (k === id || (SK[k] && SK[k].alias === id)) if (best == null || sqOf(b, k) > sqOf(b, best)) best = k; return rarMq(b, best || id)*(best && SK[best] && SK[best].dun === 'comp' ? DUNXM : 1)*dbM(b, best || id); };
/* sx (16/12) : part du bonus de spécialisation des sorts appliquée à TOUS les dégâts du sort (et pas seulement à la Magie) ; pleine jusqu'au niveau sxL0, nulle au niveau sxL1 (la Magie a alors assez grandi) */
const spSx = b => SPEC.sx*Math.max(0, Math.min(1, (SPEC.sxL1 - ((b && b.lvl) || 1))/(SPEC.sxL1 - SPEC.sxL0)));
/* 30/12 (responsable) : NIVEAUX DES CARTES ACTIVES (sorts, techniques d'arme, compétences martiales) : un niveau 1..max, le max dépend de la RARETÉ (CLV.max) ; chaque niveau apporte un vrai gain (courbe linéaire de CLV.s0 au niveau 1 à CLV.e0 + CLV.de×rareté au max) ; l'XP vient de chaque combat où la carte est équipée (+ un bonus par lancer). Interrupteur CLV.on (ÉTEINT : modèle des blocs inchangé). Niveau enregistré : b.cl[id], XP : b.cx[id] ; absent = niveau selon celui du cogneur (rivaux, doubles, anciens cogneurs). */
const CLV = { on:true, max:[20, 30, 40, 50, 60], s0:0.8, g:0.06, lv:2, xb:1, xu:0.3, n0:6, n1:1.5 };
const clvOk0 = id => !!(UPG[id] && (DMGSP.has(id) || sEv(id) || rSp(id) || (typeof WT !== 'undefined' && WT[id]) || id === 'bond' || id === 'filet' || id === 'chaparde' || id === 'ombre' || id === 'rafale' || (FUSD[id] && SK[id] && SK[id].k === 'Sort')));

/* 30/12 (responsable) : « tout a des niveaux selon la rareté » : passifs, boosters, familiers et ultimes suivent le même modèle (niveau 1..max selon la rareté de l'exemplaire, XP à chaque combat, effet continu entre le palier bas et le palier haut de l'ancien tableau) ; clv2 = ces cartes. lvPos = position 0..1 du niveau entre 1 et le max. */
const CL2M = {}; const clv2 = id => { let v = CL2M[id]; if (v === undefined) { v = CL2M[id] = !!(SK[id] && UPG[id] && !clvOk0(id) && !isWpn(id) && id !== 'bouclier' && !(SK[id].alias === 'bouclier')); } return v; };
const clvOk = id => clvOk0(id) || clv2(id);
const clR = (b, id) => isPet(id) ? (pqOf(b, id) >= 0 ? pqOf(b, id) : rarOf(id)) : sqOf(b, id);
const lvPos = (b, id) => { const M = clMax(b, id); return M <= 1 ? 1 : (clOf(b, id) - 1)/(M - 1); };
const lerp3 = (a, p) => { if (!a || typeof a[0] !== 'number') return a ? a[0] : 1; const x = p*2, i = Math.min(1, Math.floor(x)), t = x - i; return a[i] + (a[i + 1] - a[i])*t; };
const tierLv = (b, id, t) => { const M = clMax(b, id); return Math.max(2, Math.ceil(1 + (M - 1)*(t - 1)/3)); };
const clMax = (b, id) => CLV.max[Math.min(4, Math.max(0, clR(b, id)))];
const clDef = (b, id) => Math.min(clMax(b, id), 1 + Math.floor((((b && b.lvl) || 1) - 1)/CLV.lv));
const clOf = (b, id) => Math.max(1, Math.min(clMax(b, id), (b.cl && b.cl[id]) || clDef(b, id)));
const clNeed = L => Math.round(CLV.n0 + CLV.n1*L);
const clMul = (b, id) => clv2(id) ? (lerp3(UPG[id], lvPos(b, id))/(UPG[id][0] || 1)) : (CLV.s0 + CLV.g*(clOf(b, id) - 1))*((UPG[id] && UPG[id][2] ? UPG[id][2] : 1.5)/1.5); /* échelle propre à chaque carte (Bond ×1,47, Filet ×1,67…) : le niveau max de l'ancien modèle = 1,5 */ /* gain LINÉAIRE par niveau, indépendant du max : une rareté haute va plus loin (max plus haut) */
function clGain(b, uses){ const out = []; if (!b || !b.sk) return out; const eq = new Set(typeof actEquipped === 'function' ? actEquipped(b) : []);
  for (const id of b.sk) { const own2 = clv2(id); if (!clvOk(id) || !(own2 || eq.has(id) || (uses && uses[id]))) continue; const M = clMax(b, id); let L = clOf(b, id); if (L >= M) continue; let x = ((b.cx && b.cx[id]) || 0) + ((own2 || eq.has(id)) ? CLV.xb : 0) + CLV.xu*((uses && uses[id]) || 0), L0 = L;
    while (L < M && x >= clNeed(L)) { x -= clNeed(L); L++; } b.cl = Object.assign({}, b.cl, { [id]:L }); b.cx = Object.assign({}, b.cx); if (L >= M) delete b.cx[id]; else b.cx[id] = Math.round(x*100)/100; if (L > L0) out.push({ id, from:L0, to:L }); }
  return out; }
const upv = (b, id) => { const v = (CLV.on && clv2(id)) ? lerp3(UPG[id], lvPos(b, id)) : (CLV.on && clvOk(id)) ? clMul(b, id) : UPG[id][lvOf(b, id) - 1], q = b.qevo && b.qevo[id] && QEVO[id] && QEVO[id][b.qevo[id].f], r0 = q ? q.v(v, b.qevo[id].af) : v, r = PASSK[id] ? rarK(r0, PASSK[id], rarMb(b, id)) : r0; const m = b.rk && b.rk[id] && gCat(id) === 's' ? 1 + GRK.s*mqM(b, id)*gCount(b, id, 'a') : 1; return id === 'cri' ? 1 - (1 - r)*m : r*m*((DMGSP.has(id) || sEv(id) || rSp(id)) && !(CLV.on && clvOk(id)) ? potOf(b, id) : 1)*((DMGSP.has(id) || sEv(id) || (FUSD[id] && SK[id].k === 'Sort')) ? rarMq(b, id)*(SPEC.sx ? 1 + spSx(b)*specB(b, 's') : 1) : 1); }; // le cri est un multiplicateur de dégâts subis : le rang renforce la réduction
const gMulE = f => { let v = 0; for (const k of f.sk) { const q = SK[k]; if (q && q.bst) { if (q.bst.t === 'ge') v += q.bst.v*rarRel(f, k)*2; else if (q.bst.t === 'gb') v += q.bst.v*rarRel(f, k)*1.4; } } return v*bstSc(f); }, gMulS = f => { let v = 0; for (const k of f.sk) { const q = SK[k]; if (q && q.bst) { if (q.bst.t === 'gs') v += q.bst.v*rarRel(f, k); else if (q.bst.t === 'gb') v += q.bst.v*rarRel(f, k)*0.7; } } return v*bstSc(f); }; // passifs du donjon des équipements : pièces / panoplies
const bstSc = f => 1 + Math.max(0, (f.lvl || 0) - 30)/60; // les passifs de donjon gagnent 1/60 par niveau au-delà de 30 (×2 au niveau 90)
const SPLP = { td:0.07, mg:0.045, mn:3, mk:2.2, pw:3, hi:3 }; /* td : dégradation temporelle (part des PV max perdue par tour figé) ; mg/mn : flaque de magma du Météore (part des PV max, tours) ; mk : coefficient de magie du Météore ; pw : tours de bouclier de la Potion */
const spHi = (a, id) => !!a.f && sqOf(a.f, id) >= SPLP.hi; /* renforts (dégradation du Temps, magma du Météore, bouclier de la Potion) : seulement aux hautes raretés (épique et plus) */
const GIVP = { a:3, k:0.6 }; const ECLP = { a:17, k:3.2 }; /* Éclair : base et coefficient de magie (recalés 14/12) */
const ULTP = { dm:1.9, pst:0.5, tst:0.6, tn:5, tk:0.36, sk:0.9, fd:6, fm:0.6 }; /* 14/12 : ultimes « frappe » remis à niveau (étourdissement du titan, 5 coups de tempête, coup de sang plus fort, fureur plus longue) */
const FUSP = { s:0.25 }; /* 14/12 : chaque fusion de sorts en place donne aussi un bonus permanent aux dégâts de TOUS les sorts (elle coûte deux sorts au maximum et un tour d'incantation) */
const nFus = f => f.fus ? Object.keys(f.fus).filter(k => f.sk.includes(k)).length : 0;
/* SPÉCIALISATION (15/12) : un cogneur qui investit surtout dans UNE famille (armes + techniques d'arme, sorts + évolutions, familiers) gagne un bonus de dégâts sur cette famille. Parts calculées sur des points d'investissement (nombre de cartes + niveaux + raretés) ; en dessous de SPEC.t de la part totale : rien (un cogneur « au hasard » n'a rien) ; à 100 % : +SPEC.k. Monte avec le niveau jusqu'à SPEC.L. */
const SPEC = { ks:1, dw:0, t:0.45, k:0.9, r:0, n0:2, cap:0.45, L:20, on:true, sb:0, sx:1, sxL0:30, sxL1:90, pb:1.2, wb:0, ww:4, sa:4 }; /* 15/12 (v1.504) : sb 0,6 → 0 (avec hitLv, un sort valait 1,2 à 2,6 coups d'arme) et ww 4 (une arme compte 4 fois dans la spécialisation : on n'en porte que deux) ; mesuré : chaque spécialiste ≥ éparpillé aux niv. 30-90 */  /* sb : +80 % de dégâts pour tous les sorts (mesuré niv. 70 : un sort frappait ~34 contre ~62 pour un coup d'arme : ajouter des sorts remplaçait de meilleurs coups) ; pb : +40 % pour les familiers */ /* r : +3 % par point d'investissement au-delà de n0 (plafond cap) = chaque carte / niveau / rareté de la famille compte ; k : bonus de concentration (part de la famille au-delà de t) */
function specPts(f){ const p = { w:0, s:0, p:0 }, D = SPEC.dw || 0; const eqS = ACTCAP.on ? (f.spA || new Set(actEquipped(f))) : null; /* 27/12 : une carte en INVENTAIRE ne compte pas dans la spécialisation */ for (const id of f.sk) { const q = SK[id]; if (!q || q.dun || q.bst || q.ult) continue; if (eqS && isAct(id) && !eqS.has(id)) continue; const L = lvOf(f, id), rk = D*gPicks(f, id).length; /* profondeur (16/12) : rangs de maîtrise, évolutions et formes comptent aussi (D par rang / évolution) */
    if (isWpn(id)) p.w += (SPEC.ww || 1)*(1 + 0.5*(L - 1) + 0.5*wq(f, id)) + rk + (wEv(id) ? 2*D : 0); else if (WT[id] || q.k === 'Technique' && ['bond', 'rafale', 'ombre', 'chaparde', 'filet'].includes(id)) p.w += 1 + rk + D*Object.keys((f.timb && f.timb[id]) || {}).length; else if (isPet(id)) p.p += 1 + 0.5*(L - 1) + rk + D*Math.max(0, pqCur(f, id) - 1) + D*Object.keys((f.pevo && f.pevo[id]) || {}).length; else if (q.k === 'Sort' || isFus(id) || sEv(id)) p.s += 1 + 0.5*(L - 1) + 0.5*Math.max(0, sqOf(f, id) - rarOf(id)) + rk + (sEv(id) ? 2*D : 0); }
  return p; }
const specB = (f, t) => { if (!SPEC.on || !f || !f.sk) return 0; const p = specPts(f), tot = p.w + p.s + p.p - (t !== 's' ? Math.min(p.s, SPEC.sa || 0) : 0); if (tot < 2) return 0; /* sorts d'appoint (v1.526) : les SPEC.sa premiers points de sorts ne diluent pas la prime des armes / familiers */ const lv = Math.min(1, (f.lvl || 1)/SPEC.L);
  return lv*(t === 's' ? SPEC.ks : 1)*(Math.min(SPEC.cap, SPEC.r*Math.max(0, p[t] - SPEC.n0)) + SPEC.k*Math.max(0, (p[t]/tot - SPEC.t)/(1 - SPEC.t))); }; /* ks : part du bonus de spécialisation appliquée aux SORTS (30/12, mesures) */
/* TOUR EN DEUX BRANCHES (15/12) : au début du tour, tirage Magie / Martial (chance de magie = Magie ÷ (Magie + Force), bornée ; 50 % pour les races dont les sorts suivent la Force). Magie : UN sort prêt, tiré au prorata de (puissance)^pw, À LA PLACE du coup d'arme ; il passe en recharge (TURN.rest tours de repos, +1 pour une évolution / fusion). Martial : technique ou compétence d'arme, sinon coup d'arme normal. Un petit sort lancé = un coup d'arme perdu. */
/* 16/12 : Coup d'avance et Phénix pesaient +8 à +19 pts de victoires (niv. 50-90) contre ≤ +8 pour les autres cartes : le premier tour du porteur de Coup d'avance fait PREM.k de ses dégâts ; Phénix renaît avec moins de vie (UPG). */
const PREM = { k:1 }; const TKW2 = { on:true }; // compétences de frappe avec une arme à deux mains : ×W2K comme le coup normal qu'elles remplacent // mesuré avec TTK : 0,6 rendait la carte négative (−8 à +4 pts) ; 1 = +2 à +10, dans la norme
/* DURÉE DES COMBATS (16/12) : les dégâts grandissaient bien plus vite que les PV (coup médian contre PV : 4-5 coups pour tuer au niv. 10, 0,6 à 1,2 au niv. 90 : combats joués en un coup, d'où la domination de « agir en premier » et « deuxième vie »). Tous les dégâts d'un combat sont divisés par ttkDiv(niveau moyen des combattants) : 1 jusqu'au niv. 10, puis courbe en carré. TTK.on = false rétablit l'ancien calcul. */
/* COUP D'ARME QUI SUIT LE NIVEAU (16/12) : mesuré, une action magique faisait 3 à 7 fois un coup d'arme (profil hasard, niv. 30 → 90 ; jusqu'à ×50 pour un mage) : les sorts grandissent avec la Magie et le niveau (SPLV), le coup d'arme presque pas. Le coup (Force + arme) est multiplié par hitLv(niveau du cogneur). */
const WHL = { on:true, k:0.09, L0:10 }; /* 28/12 : k 0,05 → 0,09 (le coup d'arme pèse enfin : 15 contre 40 par sort au niv. 26-40) */
/* 30/12 : FORCE = ARME (décision du responsable) : les dégâts de l'arme (donc des techniques et compétences martiales, qui partent du coup d'arme) sont amplifiés par la Force du cogneur rapportée à la Force TYPIQUE de son niveau (mesure bench/t_fm.js, profil mixte, équipement compris), bornée. Sans effet pour les arcs (Magie) et les classes à attaque magique. FMF.on=false rétablit l'ancien calcul. */
const FMF = { on:true, lo:0.5, hi:1.6, tab:[[1,4],[5,5],[10,6],[30,9],[60,22],[90,32],[150,45]] };
const fmTyp = L => { const t = FMF.tab; L = L || 1; if (L <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (L <= t[i][0]) return t[i-1][1] + (t[i][1] - t[i-1][1])*(L - t[i-1][0])/(t[i][0] - t[i-1][0]); return t[t.length-1][1]; };
const fmOf = (a, w) => { if (!FMF.on) return 1; if (WSTAT.on && w && wStatOf(w) === 'spd') return 1; const f = a.f; if (!f || isArc(f) || xcMagic(f)) return 1; const sk = WSTAT.on && w ? wStatOf(w) : 'str', ty = sk === 'str' ? fmTyp(f.lvl) : sk === 'mag' ? magTyp(f.lvl)/WSTAT.k.mag : fmTyp(f.lvl)*0.8*WSTAT.k[sk], r = (a.s && a.s[sk] != null ? a.s[sk] : 0)/ty; return Math.max(FMF.lo, Math.min(FMF.hi, r)); };
const hitLv = L => WHL.on ? 1 + WHL.k*Math.max(0, (L || 1) - WHL.L0) : 1;
const TTK = { on:true, b:1, t:[[1, 2.55], [5, 2.3], [10, 3.6], [20, 8.5], [30, 15], [40, 17.5], [45, 19.5], [50, 28], [60, 42], [70, 54], [90, 62], [150, 76]] }; // v1.525 : recalé quand les sorts ont suivi le coup d'arme (SPLK.h) ; 15/12 (v1.503) : diviseur de tous les dégâts selon le niveau moyen des combattants, en table (mesuré : ≈ 5 actions du joueur par combat ; avant, avec hitLv, 1 à 2 actions)
const ttkDiv = L => { if (!TTK.on) return 1; const T = TTK.t; L = L || 1; if (L <= T[0][0]) return TTK.b*T[0][1]; for (let i = 1; i < T.length; i++) if (L <= T[i][0]) { const [x0, y0] = T[i - 1], [x1, y1] = T[i]; return TTK.b*(y0 + (y1 - y0)*(L - x0)/(x1 - x0)); } return TTK.b*T.at(-1)[1]; };
/* 31/12 : recharge 2 tours pour tout sort normal (avant : les ~800 sorts du pool, tous dans FUSD, avaient 3 tours alors que Feu/Éclair… en avaient 2) ; 3 pour évolutions, fusions et sorts qui font perdre un tour */ const HDCD = 3; const SCDX = {}; const spCd = id => { if (TCD[id]) return TCD[id]; if (typeof WT !== 'undefined' && WT[id] && typeof WTX !== 'undefined') return WTX.cd; if (typeof SPELL1 === 'undefined' || !SPELL1.includes(id)) return 0; let c = 1 + TURN.rest + ((sEv(id) || isFus(id)) ? TURN.restE - TURN.rest : 0) + (SCDX[id] || 0); if (FUSD[id] && FUSD[id].hd) c = Math.max(c, HDCD); if (FUSD[id] && FUSD[id].jam) c = Math.max(c, FUSD[id].jam + 2); return c; }; /* 22/12 : recharge (en tours) d'un sort, affichée sur les cartes */ /* recharge supplémentaire par sort (réglage/mesure) */
const BAG = { on:true, pw:-1, w:true, wa:true }; /* 28/12 : SAC DE SORTS — chaque cogneur tire ses sorts au hasard SANS REMISE : un sort joué ne revient qu'une fois tous les autres joués (puis le sac est rempli à nouveau) ; pw = exposant de puissance dans le tirage (1,5 = presque au hasard) ; un sort prêt mais déjà joué n'est pas relancé : le tour va à l'arme/technique */
const TURN = { fl:0.15, on:true, lo:0.25, hi:0.75, pw:8, rest:1, restE:2, iv:0.15, dw:0.5, lo2:0.1, hi2:0.9, val:0, xm:0.95 }; /* val (v1.525) : la chance de la branche magie suit la VALEUR des deux actions (meilleur sort prêt vs coup d'arme estimé), exposant val ; 0 = ancien rapport Magie ÷ (Magie + Force). Mesuré avant : un cogneur ordinaire choisissait la magie 60-86 % du temps aux niv. 50-90 alors qu'elle valait 0,6 coup d'arme */
/* EMPLACEMENTS DE SORTS (v1.525, décision du responsable) : au plus spSlots(f) sorts ACTIFS en combat ; les autres restent en réserve (f.sk), échangeables dans la fiche (f.sa = sorts choisis, dans l'ordre). Sans choix : les plus forts. Pour que la profondeur (rang, rareté, évolution d'UN sort) compte. */
const SPS = { on:false, base:4, l1:30, l2:60 }; /* mesuré (deep.js, 15/12) : aucun gain de valeur pour rang/rareté/évolution de sort, même à 3 emplacements et rangs ×2,2 → désactivé */
const spSlots = f => SPS.base + ((f.lvl || 1) >= SPS.l1 ? 1 : 0) + ((f.lvl || 1) >= SPS.l2 ? 1 : 0);
const spOwned = f => (f.sk || []).filter(s => SPELL1.includes(s));
function spActive(f, val){ const all = spOwned(f), N = spSlots(f); if (!SPS.on || all.length <= N) return all;
  const ch = (Array.isArray(f.sa) ? f.sa : []).filter((s, i, A) => all.includes(s) && A.indexOf(s) === i).slice(0, N); if (ch.length >= N) return ch;
  const rest = all.filter(s => !ch.includes(s)).map(s => [s, val ? val(s) : 0]).sort((x, y) => y[1] - x[1]).map(x => x[0]); return ch.concat(rest.slice(0, N - ch.length)); }
const spVal = (f, U, a) => s => { try { const c = spCoef(s), sw = a ? spw(a) : 0; return (c[0] + sw*c[1])*((U && a ? U(a, s) : 1) || 1); } catch (_) { return 0; } };
function spSlotF(a, acts, U){ if (!ACTCAP.on) return acts; if (!a.spA) a.spA = new Set(actEquipped(a.f)); return acts.filter(s => !isAct(s) || a.spA.has(s)); }
/* 22/12 (décision du responsable) : PLAFOND DE CARTES ACTIVES — sorts, compétences, techniques (tout ce qui est lancé ; pas l'ultime, la Potion (réaction une fois par combat), les passifs, armes, familiers). ACTCAP.base cartes équipées (+1 par niveau du bâtiment « Bibliothèque » du Domaine pour les cogneurs de l'écurie), le reste en INVENTAIRE (reste dans f.sk, ne se lance pas). f.sa = liste ÉQUIPÉE explicite (cogneurs de l'écurie, dès qu'on range/équipe ou que le plafond est atteint) ; sans f.sa : tout si ≤ plafond, sinon les plus fortes (rivaux, doubles). Plancher : on ne peut pas ranger sous actFloor. */
const ACTCAP = { on:true, base:10, fl:4, flMax:8, split:true, spN:7, mtN:4, pool:true, pn:11, mn:3 }; /* 30/12 : pool = RÉSERVE COMMUNE de pn emplacements (+ Bibliothèque), n'importe quel mélange sorts/martiales ; chaque côté laisse mn emplacements à l'autre s'il en possède assez */ /* 29/12 étape 1 : split=true → 5 sorts (SPELL1) + 3 compétences martiales/techniques, plafonds séparés (interrupteur, éteint par défaut) */
/* 31/12 (décision du responsable) : PLAFOND DE PASSIFS (comme les cartes actives) : au-delà de PCAP.n passifs/boosters, les moins forts sont en INVENTAIRE (sans effet en combat). f.pq = liste choisie (optionnelle), sinon les plus rares/hauts niveaux. Ni armes, ni familiers, ni ultime, ni cartes de donjon, ni doubles de Traversée. */
const PCAP = { on:true, n:8 };
const pasCap = f => PCAP.n + ((typeof st !== 'undefined' && st.roster && st.roster.includes(f) && typeof domLv === 'function') ? domLv('vtu') : 0); /* Salle des vertus (Domaine) : +1 à +3 passifs */
const isPas = id => { const v = SK[id]; return !!(v && (v.k === 'Passif' || v.k === 'Booster') && !v.inn && !v.dun && !/^(d_|g_|b_)/.test(id)); };
const pasOwned = f => [...new Set((f.sk || []).filter(isPas))];
const pasVal = f => id => rarOf(id)*4 + ((typeof lvOf === 'function' ? lvOf(f, id) : 1) || 1) + ((f.rk && f.rk[id]) ? 2 : 0);
function pasEquipped(f){ const all = pasOwned(f), N = pasCap(f); if (!PCAP.on || f.__xp || all.length <= N) return all; const v = pasVal(f), pq = Array.isArray(f.pq) ? f.pq.filter((x, i, A) => all.includes(x) && A.indexOf(x) === i).slice(0, N) : []; const out = pq.slice(); for (const x of all.filter(y => !out.includes(y)).sort((x, y) => v(y) - v(x))) { if (out.length >= N) break; out.push(x); } return out; }
const actKind = id => SPELL1.includes(id) ? 's' : 'm';
const isAct = id => { const v = SK[id]; if (!v || v.inn || v.k === 'Ultime' || id === 'potion') return false; return SPELL1.includes(id) || ACT.includes(id) || v.k === 'Technique' || !!(typeof WT !== 'undefined' && WT[id]); };
const actDom = f => ((typeof st !== 'undefined' && st.roster && st.roster.includes(f) && typeof domLv === 'function') ? domLv('arc') : 0);
const actOwnK = (f, k) => actOwned(f).filter(id => actKind(id) === k && !(typeof actDormant === 'function' && actDormant(f, id))).length;
const actCapK = (f, k) => ACTCAP.split ? (ACTCAP.pool ? actCap(f) - Math.min(ACTCAP.mn, actOwnK(f, k === 's' ? 'm' : 's')) : (k === 's' ? ACTCAP.spN + actDom(f) : ACTCAP.mtN)) : actCap(f);
const actCanSwap = (f, out, inn) => { const eq = actEquipped(f).filter(x => x !== out).concat(inn ? [inn] : []); return eq.length <= actCap(f) && ['s', 'm'].every(k => eq.filter(x => actKind(x) === k).length <= actCapK(f, k)); };
const actCap = f => ACTCAP.split ? (ACTCAP.pool ? ACTCAP.pn : ACTCAP.spN + ACTCAP.mtN) + actDom(f) : ACTCAP.base + ((typeof st !== 'undefined' && st.roster && st.roster.includes(f) && typeof domLv === 'function') ? domLv('arc') : 0);
const actFloor = f => Math.min(actCap(f), actOwned(f).filter(id => !(typeof actDormant === 'function' && actDormant(f, id))).length); /* 29/12 (décision du responsable) : la barre est TOUJOURS pleine (min(emplacements, cartes actives possédées éveillées)) : on échange une carte, on ne la range plus sans la remplacer */
const actOwned = f => [...new Set((f.sk || []).filter(isAct))];
const actVal = f => id => { try { const c = spCoef(id); return (c[0] || 0) + (f.mag || f.str || 0)*(c[1] || 0) + rarOf(id)*0.01; } catch (_) { return 0; } };
function actEqSplit(f, all, val){ const v = val || actVal(f); let base = Array.isArray(f.sa) ? f.sa.filter((s, i, A) => all.includes(s) && A.indexOf(s) === i) : all.slice().sort((x, y) => v(y) - v(x)); const n = { s:0, m:0 }, T = actCap(f); let tot = 0; if (!ACTCAP.pool) return base.filter(s => { const k = actKind(s); if (tot >= T || n[k] >= actCapK(f, k)) return false; n[k]++; tot++; return true; });
  const out = base.slice(0, T), v2 = val || actVal(f); if (out.length < T) for (const x of all.filter(y => !out.includes(y)).sort((x, y) => v2(y) - v2(x))) { if (out.length >= T) break; out.push(x); } /* barre toujours pleine */ /* réserve commune : n'importe quel mélange, mais au moins mn cartes de chaque côté si le cogneur en possède assez (les meilleures de ce côté remplacent les dernières de l'autre) */
  for (const k of ['s', 'm']) { const need = Math.min(ACTCAP.mn, all.filter(x => actKind(x) === k).length); let have = out.filter(x => actKind(x) === k).length; if (have >= need) continue; const cand = all.filter(x => actKind(x) === k && !out.includes(x)).sort((x, y) => v2(y) - v2(x)); while (have < need && cand.length) { let j = out.length - 1; while (j >= 0 && actKind(out[j]) === k) j--; if (j < 0 && out.length >= T) break; const c = cand.shift(); if (out.length < T) out.push(c); else out[j] = c; have++; } }
  return out; }
const actFull = (f, id) => ACTCAP.split ? (actEquipped(f).filter(s => actKind(s) === actKind(id)).length >= actCapK(f, actKind(id)) || (ACTCAP.pool && actEquipped(f).length >= actCap(f))) : actEquipped(f).length >= actCap(f);
function actEquipped(f, val){ const all = actOwned(f).filter(s => !actDormant(f, s)), N = actCap(f); if (!ACTCAP.on) return all; if (ACTCAP.split) return actEqSplit(f, all, val); if (Array.isArray(f.sa)) return f.sa.filter((s, i, A) => all.includes(s) && A.indexOf(s) === i).slice(0, N); if (all.length <= N) return all; const v = val || actVal(f); return all.map(s => [s, v(s)]).sort((x, y) => y[1] - x[1]).slice(0, N).map(x => x[0]); }
/* une carte active gagnée : emplacement libre = équipée d'office, sinon inventaire (cogneurs de l'écurie) */
function actGain(f, id){ try { if (!ACTCAP.on || !isAct(id) || actDormant(f, id) || !(st.roster && st.roster.includes(f))) return; if (ACTCAP.split) { const own = actOwned(f).filter(s => s !== id), cur = (Array.isArray(f.sa) ? f.sa.filter(s => own.includes(s)) : actEqSplit(f, own)); const k = actKind(id); if (!cur.includes(id) && cur.filter(s => actKind(s) === k).length < actCapK(f, k) && (!ACTCAP.pool || cur.length < actCap(f))) cur.push(id); f.sa = cur; return; } const N = actCap(f), own = actOwned(f).filter(s => s !== id); if (Array.isArray(f.sa)) { if (!f.sa.includes(id) && f.sa.filter(s => own.includes(s)).length < N) f.sa = f.sa.filter(s => own.includes(s)).concat([id]); } else if (own.length >= N) f.sa = actEquipped(f, null); } catch (_) {} }
/* 22/12 : RETRAIT DE CARTE aux éclats ✨ (cartes qui ne sont PAS actives : passifs, boosters ; ni armes, familiers, ultime, cartes de donjon) : prix = RMV.base × (1 + RMV.k × retraits déjà faits par ce cogneur) × (1 + niveau/60) × (1 + RMV.r × rareté + RMV.l × niveau de la carte) ; le compteur repart à zéro à la réincarnation */
const RMV = { base:40, k:0.5, r:0.35, l:0.2 };
function rmOk(f, id){ const v = SK[id]; return !!(v && st.roster.includes(f) && f.sk.includes(id) && !isAct(id) && !isWpn(id) && !isPet(id) && !v.inn && !v.dun && !/^(d_|g_|b_)/.test(id) && v.k !== 'Ultime' && v.k !== 'Animal' && v.k !== 'Compagnon' && v.k !== 'Drone' && id !== 'potion'); }
function rmCost(f, id){ const lv = (typeof lvOf === 'function' ? lvOf(f, id) : 1) || 1; return Math.max(10, Math.round(RMV.base*(1 + RMV.k*(f.rmN || 0))*(1 + (f.lvl || 1)/60)*(1 + RMV.r*rarOf(id) + RMV.l*(lv - 1)))); }
function rmDo(f, id){ if (!rmOk(f, id)) return null; const c = rmCost(f, id); if ((st.sh || 0) < c) return null; st.sh -= c; if (!st.sh) delete st.sh; f.rmN = (f.rmN || 0) + 1; f.sk = f.sk.filter(k => k !== id); for (const m of ['lv', 'rk', 'wx', 'wp', 'imb', 'pimb', 'timb', 'pevo', 'sq', 'dboost', 'ssrc']) if (f[m] && f[m][id] !== undefined) { f[m] = Object.assign({}, f[m]); delete f[m][id]; } return c; }
function actState(f, id){ if (!isAct(id) || !f) return ''; return actEquipped(f).includes(id) ? 'eq' : 'inv'; }
function turnV(a, acts, U){ try { const f = a.f, spl = acts.filter(s => SPELL1.includes(s)); if (!spl.length) return null; const sw = spw(a); let n2 = 0, n3 = 0; for (const s of spl) { const c = spCoef(s), v = Math.max(1, (c[0] + sw*c[1])*(U(a, s) || 1)), q = Math.pow(v, TURN.pw); n2 += q; n3 += q*v; } const vm = n3/n2; /* valeur ATTENDUE du sort lancé (tirage ∝ puissance^pw), pas le meilleur */
  const kd = ttkDiv(f.lvl || 1), ws = handKit(f).filter(Boolean).filter(w => SK[w] && SK[w].dmg); let vw = 0; for (const w of ws) vw += wStrikeAvg(f, w).h*kd*(ws.length > 1 ? DUALK : 1); if (!vw) vw = (3 + (a.s.str || 0)*1.2)*hitLv(f.lvl || 1);
  if (!(vm > 0) || !(vw > 0)) return null; const x = Math.pow(vm, TURN.val), y = Math.pow(vw, TURN.val); return Math.min(TURN.hi, Math.max(TURN.lo, x/(x + y))); } catch (_) { return null; } }
const spCoef = s => s === 'feu' ? [5, 0.9] : s === 'givre' ? [GIVP.a, GIVP.k] : s === 'eclair' ? [ECLP.a, ECLP.k] : s === 'poison' ? [3, 0.5] : s === 'meteore' ? [12, SPLP.mk] : s === 'bombe' ? [9, 1.2] : FUSD[s] ? [FUSD[s].c, FUSD[s].k] : (SK[s] && SK[s].evo && FUSD[s]) ? [FUSD[s].c, FUSD[s].k] : [6, 0.8];
/* INVESTISSEMENT (16/12) : la branche magie sort plus souvent quand le cogneur a investi dans ses sorts plutôt que dans ses armes/techniques (points de spécialisation avec profondeur : cartes, niveaux, raretés, rangs, évolutions) ; x = (sorts − armes)/(sorts + armes), de −1 à +1 ; chance décalée de TURN.iv·x, bornée [TURN.lo2, TURN.hi2]. Calculée une fois par combat. */
function turnPm(a, pm){ if (!TURN.iv || !a.f || !a.f.sk) return pm; const dw = SPEC.dw, ww = SPEC.ww, xm = /^(mage|heal|pois)\b/.test(a.f.__xc || ''); SPEC.dw = TURN.dw; if (xm) SPEC.ww = 1; let p; try { p = specPts(a.f); } finally { SPEC.dw = dw; SPEC.ww = ww; } /* 17/12 : en expédition, l'arme d'un Mage / Soigneur (bâton…) ne l'éloigne pas de la magie (compte ×1 au lieu de ×4) */ const t = p.s + p.w; if (t < 1) return pm; const x = (p.s - p.w)/t; return Math.min(TURN.hi2, Math.max(TURN.lo2, pm + TURN.iv*x)); }
/* 18/12 : mécaniques exclusives du robot (Plaques, Surchauffe, Analyse, Nanobots, sorts de Ciblage / Brouillage / plaques) */
/* 23/12 : MÉCANIQUE DE RACE — ROBOT « Batterie » : le châssis se charge à chaque action ; à 50 %, le prochain SORT est surchargé (puissance ×1,7) et vide 50 % de la batterie. Tous les styles du robot en profitent ; RMX.on=false l'éteint (mesures). */
/* 23/12 : MÉCANIQUE DE RACE — SQUELETTE « Ossements » : chaque coup encaissé ramasse un os (max 5) ; chaque os = +RSK.dm de dégâts ; au 5ᵉ, « Réassemblage » : soigne RSK.heal de la vie max et remet les os à 0. RSK.on=false l'éteint. */
const RSK = { on:true, n:5, dm:0.01, heal:0.04 };
/* 23/12 : MÉCANIQUE DE RACE — ORC « Sang chaud » : plus l'orc a perdu de vie, plus il frappe fort (dégâts × (1 + ROK.k × part de vie perdue)) ; visible en pastille « 💢+N % ». ROK.on=false l'éteint. */
const ROK = { on:true, k:0.3, kt:1.0 };
/* 23/12 : MÉCANIQUE DE RACE — GOLEM « Roche » : chaque coup encaissé fait pousser de l'ARMURE (GOK.g de la vie max, plafond GOK.cap) ; elle absorbe ensuite les dégâts et nourrit les sorts à armure. Visible par la barre et la pastille 🛡️ existantes. GOK.on=false l'éteint. */
const GOK = { on:true, g:0.005, cap:0.12 };
/* 23/12 : MÉCANIQUE DE RACE — ESPRIT « Cycle élémentaire » : chaque élément DIFFÉRENT lancé dans le combat (feu, givre, foudre, poison) ajoute ESK.per (5 %) de dégâts à toutes tes actions suivantes (jusqu'à 4 éléments). ESK.on=false l'éteint. */
const ESK = { on:true, per:0.05, pt:0.2 };
const ESI = { feu:'🔥', givre:'❄️', eclair:'⚡', poison:'☠️' };
function esCycle(a, move, ann){ const E = [...elsOfId(move)][0]; if (!E) return; if (!a.elks) a.elks = new Set(); if (!a.elks.has(E)) { a.elks.add(E); ann(a, 'Résonance'); } a.rbx = 1 + (a.f && a.f.__xp ? ESK.pt : ESK.per)*a.elks.size; }
const RMX = { on:true, gain:50, max:100, thr:50, mul:1.2 };
const RBK = { pf:0.5, regen:4, heat:5, an:5, plMax:4 };
const TCD = { bond:3, ombre:3, rafale:3, filet:4, chaparde:4, potion:4 }; /* 22/12 : TOUTE carte active a une recharge (seule l'attaque de base n'en a pas) */ /* 18/12 : recharge (en tours) des compétences martiales qui remplaçaient le coup à chaque tour : Bond écrasant = 3 tours */
const scdTick = a => { if (a.scd) for (const k in a.scd) if (a.scd[k] > 0) a.scd[k]--; };
/* 19/12 : IA DE COMBAT, ÉTAPE 2 — le choix du sort suit un SCORE : puissance^pw × contexte de la cible (aiCtx). Pas de doublon d'état (déjà en feu / gelé / empoisonné), réaction recherchée (givre sur brûlure, feu sur gaz, foudre sur gelé, poison sur cible immobile), achever la cible blessée. Le motif (a.why) est écrit dans l'événement du sort (e.why) et affiché en combat. AIS.on = false : ancien tirage. */
const AIS = { on:true, dup:0.35, rx:2, fin:0.3, finHp:0.3 };
/* 19/12 : IA DE COMBAT, ÉTAPE 3 — STYLE du cogneur, déduit AUTOMATIQUEMENT de ses cartes (pas de choix du joueur) : 🧪 Tacticien (sorts de 2 éléments ou plus : cherche les réactions, évite les doublons d'état), ⚔️ Agressif (surtout des armes : achève plus tôt, tire sur ce qui frappe fort), 🎯 Opportuniste (le reste : frappe quand la cible est déjà en feu / empoisonnée / gelée). Réglages dans AIST ; AIS.st = false : pas de style. */
const AIST = { tac:{ n:'Tacticien', i:'🧪', rx:1.5, dup:0.7, d:'Cherche les réactions entre éléments et évite de répéter un état déjà en place.' }, agr:{ n:'Agressif', i:'⚔️', fin:1.5, finHp:0.4, d:'Achève sa cible plus tôt et tire sur ce qui frappe fort.' }, opp:{ n:'Opportuniste', i:'🎯', ex:1.4, d:'Frappe quand la cible est déjà en feu, empoisonnée ou gelée.' } };
function aiStyle(f){
  if (!f || !f.sk) return 'opp';
  const el = new Set(); let ne = 0; for (const id of f.sk) { if (SK[id] && SPELL1.includes(id)) { const E = elsOfId(id); if (E.size) ne++; for (const e of E) el.add(e); } }
  let p; try { p = specPts(f); } catch (_) { return 'opp'; }
  const t = p.w + p.s + p.p || 1;
  if (el.size >= 4 || (el.size >= 2 && ne >= 4 && p.s/t >= 0.5)) return "tac";
  return p.w/t >= 0.62 ? "agr" : "opp";
}
function aiCtx(a, d, s){
  if (!d) return [1, ''];
  const E = elsOfId(s); let m = 1, why = '';
  const ST = AIS.st !== false && a && a.f ? AIST[a.ast || (a.ast = aiStyle(a.f))] : null, rxK = AIS.rx*((ST && ST.rx) || 1), dupK = AIS.dup*((ST && ST.dup) || 1), finK = (ST && ST.finHp) || AIS.finHp;
  const no = (t, k) => { m *= k; if (!why || k > 1) why = t; };
  if (E.has('feu') && d.burn > 0 && !(d.tox > 0 && d.pois)) no('déjà en feu', dupK);
  if (E.has('givre')) { if (d.burn > 0) no('choc thermique', rxK); else if (d.frozen) no('déjà gelée', dupK); }
  if (E.has('poison')) { if (imm(d)) no('intoxication', rxK); else if (d.tox > 0) no('déjà empoisonnée', dupK); }
  if (E.has('eclair') && cold(d) && !d.cond) no('conduction', rxK);
  if (E.has('feu') && d.tox > 0 && d.pois) no('explosion de gaz', rxK);
  if (d.max && d.hp < d.max*finK && m >= 1) { why = why || 'on achève'; m *= 1; }
  if (ST && ST.ex && m >= 1 && (d.burn > 0 || d.tox > 0 || d.frozen)) { m *= ST.ex; why = why || 'cible affaiblie'; }
  return [m, why];
}
function turnPick(a, acts, U, d){
  let sp = acts.filter(s => SPELL1.includes(s) && !(a.scd && a.scd[s] > 0)); const hs = d && !(d.held > 0) && !d.stun ? sp.filter(s => FUSD[s] && FUSD[s].hd) : []; if (hs.length) sp = hs; /* 22/12 : un sort « la cible perd un tour » prêt est lancé SYSTÉMATIQUEMENT (tout bénéfice) tant que la cible n'est pas déjà figée */
  if (BAG.on) { const all = acts.filter(s => SPELL1.includes(s)), bg = a.bag || (a.bag = new Set()); if (all.length && all.every(s => bg.has(s))) bg.clear(); if (!hs.length) sp = sp.filter(s => !bg.has(s)); }
  let mt = acts.filter(s => !SPELL1.includes(s) && !(a.scd && a.scd[s] > 0) && !(s === 'rafale' && !rafOk(a.f)));
  if (BAG.on && BAG.w) { /* 28/12 : 2e sac = côté arme (compétences martiales + techniques d'arme) ; le coup normal reste hors sac. Le sac se vide quand toutes les cartes PRÊTES ont été jouées. */
    const bw = a.bagW || (a.bagW = new Set()); let tr = []; try { tr = a.f.sk.filter(s => WT[s] && !(WT[s].once && a.used.has(s)) && !(a.tcd && a.tcd[s] > 0) && wtReady(a, d, s, wpool(a))); } catch (_) {}
    const rd = mt.concat(tr); if (rd.length && rd.every(s => bw.has(s))) bw.clear(); mt = mt.filter(s => !bw.has(s)); }
  const st = a.s || {}, spStr = (RACES[raceOf(a.f)] || {}).sp === 'str', m = st.mag || 0, f = st.str || 0, pm = a.tpm != null ? a.tpm : (a.tpm = turnPm(a, (TURN.val ? turnV(a, acts, U) : null) ?? (spStr ? 0.5 : Math.min(TURN.hi, Math.max(TURN.lo, m/Math.max(1, m + f))))));
  if (sp.length && (hs.length || rnd() < (TURN.xm && typeof xcMagic === 'function' && xcMagic(a.f) ? Math.max(pm, TURN.xm) : pm))) { /* 23/12 : un Mage / Soigneur / Empoisonneur lance son sort prêt en priorité (plancher TURN.xm), le coup de base ne sert que quand rien n'est prêt */
    const sw = spw(a), cx = AIS.on && d ? sp.map(s => aiCtx(a, d, s)) : null, fin = !!(cx && d.max && d.hp < d.max*((AIST[a.ast] && AIST[a.ast].finHp) || AIS.finHp)), w = sp.map((s, i) => { const c = spCoef(s); let v = Math.max(1, (c[0] + sw*c[1])*(U(a, s) || 1)); if (fin) v = Math.pow(v, 1 + AIS.fin*((AIST[a.ast] && AIST[a.ast].fin) || 1)); return Math.pow(v, BAG.on ? BAG.pw : TURN.pw)*(cx ? cx[i][0] : 1); }).map((x, _, A) => TURN.fl && !BAG.on ? Math.max(x, TURN.fl*Math.max(...A)) : x); /* 27/12 : plancher TURN.fl = part minimale du poids du meilleur sort pour tout sort prêt (les sorts faibles servent un peu) ; 0 = ancien comportement */ let t = rnd()*w.reduce((x, y) => x + y, 0), j = 0; while (j < sp.length - 1 && (t -= w[j]) > 0) j++;
    const s = sp[j]; if (BAG.on) (a.bag || (a.bag = new Set())).add(s); a.why = cx ? (cx[j][1] || (fin ? 'on achève' : '')) : null; if (typeof set4 === 'function' && set4(a.f) === 'mys') a.mysq = 1; (a.scd ||= {})[s] = ((typeof set8 === 'function' && set8(a.f) === 'arc' && rnd() < 0.25) || (typeof set4 === 'function' && set4(a.f) === 'app' && rnd() < 0.2) || (hasS(a.f.sk, 'concentr') && rnd() < CLSK.cd*upv(a.f, 'concentr'))) ? 0 : 1 + TURN.rest + ((sEv(s) || isFus(s)) ? TURN.restE - TURN.rest : 0) + (SCDX[s] || 0); if (FUSD[s] && FUSD[s].hd) a.scd[s] = Math.max(a.scd[s], HDCD); /* recharge de 3 tours pour tout sort qui fait perdre un tour */ if (FUSD[s] && FUSD[s].jam) a.scd[s] = Math.max(a.scd[s], FUSD[s].jam + 2); /* 19/12 : un sort qui brouille les sorts adverses (jam tours) ne revient qu'après jam + 2 tours : avant, sa recharge (2) était plus courte que le brouillage (3) et le robot verrouillait les sorts adverses en permanence */ return s;
  }
  const okm = mt.filter(s => (BAG.wa || rnd() < (a.used.has(s) ? 0.25 : 0.5))), mv = (BAG.on && BAG.w ? okm[okm.length > 1 ? Math.floor(rnd()*okm.length) : 0] : okm[0]) || null; if (mv && BAG.on && BAG.w) a.bagW.add(mv); if (mv && TCD[mv]) (a.scd ||= {})[mv] = TCD[mv]; return mv;
}
const bst = (f, t) => { let v = 0; for (const k of f.sk) { const q = SK[k]; if (q && q.bst && q.bst.t === t) v += q.bst.v*rarRel(f, k); } return v*bstSc(f) + gfx(f, t) + (FUSP[t] ? FUSP[t]*nFus(f) : 0) + (t === 'w' ? specB(f, t) : t === 's' ? specB(f, t)*(1 - SPEC.sx) : 0) + (t === 's' ? SPEC.sb : t === 'w' ? SPEC.wb : 0); };
const bstP = (f, key) => { let v = 0; for (const k of f.sk) { const q = SK[k]; if (q && q.bst && q.bst.t === 'p') v += q.bst.v*rarRel(f, k)*(q.bst[key] != null ? q.bst[key] : 1); } return v*bstSc(f) + gfx(f, 'p') + (key === 'm' ? specB(f, 'p') + SPEC.pb : key === 'h' ? specB(f, 'p')*0.5 : 0); }; // animaux : h = part des PV, m = part des dégâts (selon la variante) // passifs de donjon qui renforcent une catégorie : w armes, s sorts, p animaux
// Qualité d'une arme (humain) : une même arme existe en plusieurs raretés, aux dégâts de base différents. Les niveaux et l'évolution sont indépendants : changer de qualité ne remplace que les stats de base.
const WQM = [1, 1.12, 1.25, 1.4, 1.55], WQT = [1, 1.05, 1.1, 1.17, 1.25], /* la rareté de l'arme agit aussi sur le total (pas seulement sur sa base) : sinon elle se noie dans les niveaux */ wq = (b, w) => (b && b.wq && b.wq[w]) || 0, wrOf = (b, w) => (b && b.wr && Number.isFinite(b.wr[w])) ? b.wr[w] : 0.5, wrMul = r => 1, wDm = (w, q, r) => SK[w].dmg*WQM[q || 0]*wrMul(r == null ? 0.5 : r), wBase = (b, w) => { const f = potDmg(b, w), x = wDm(w, wq(b, w), wrOf(b, w))*f; return f < 1 ? Math.round(x) : x; }; // le jet (0 à 1) fait varier les dégâts de base de ±8 % ; il suit l'arme à travers ses niveaux et ses évolutions
const wRoll = (min = 0, max = 4) => { const W = [0.58, 0.26, 0.11, 0.04, 0.01].map((v, i) => v*rarF(i)); let t = 0; for (let i = min; i <= max; i++) t += W[i]; let r = rnd()*t; for (let i = min; i <= max; i++) { r -= W[i]; if (r <= 0) return i; } return min; };
const upOk = q => { if (q <= 0) return true; const W = i => [0.58, 0.26, 0.11, 0.04, 0.01][i]*rarF(i), a = W(q), c = W(q - 1); return a > 0.0005 && rnd() < Math.min(1, a/Math.max(c, 1e-9)); }; /* 18/12 : une carte d'amélioration de rareté suit la courbe de drop du niveau (pas de légendaire avant le ~29, épique rare à bas niveau) */
const wMid = (b, w) => SK[w].two && lvOf(b, w) >= 3 ? Math.round(wBase(b, w)*0.5) : 0; // arme à deux mains : étape intermédiaire au niveau 3 (la moitié de l'évolution), l'évolution complète au niveau 6
const WSA = { a:0.5, L0:30 }; // le bonus d'arme grandit avec le niveau du cogneur (sinon, à haut niveau, seule la vitesse compte et les armes lourdes sont désavantagées)
const wLs = L => 1 - WSA.a + WSA.a*Math.min(L || 1, 150)/WSA.L0;
const WST = { k:0.05, free:2, min:0.25 }; // arme périmée : chaque niveau d'objet sous celui du cogneur (au-delà de 2) retire ~5 % de dégâts (20 niveaux d'écart : ×0,41 ; plancher ×0,25). Mesuré : ~-10 points de victoires en duel à rival identique, niveaux 30 et 60
const wStale = (b, w) => Math.max(WST.min, Math.exp(-WST.k*Math.max(0, ((b && b.lvl) || 1) - wIl(b, w) - WST.free)));
/* 30/12 : NIVEAU D'ARME PAR TYPE (racine de la lignée : « épée », « hache »…) ET PAR COGNEUR (WMS ; humains, avec WLOOT). Les dégâts d'une arme se placent dans une PLAGE : niveau 1 de maîtrise = WMS.f0 (55 %) de la valeur « pleine », plafond de la RARETÉ de l'arme portée (CLV.max : 20/30/40/50/60) = 100 %, interpolation linéaire. Le niveau est au COGNEUR (b.wm[racine]), pas à l'objet : changer d'arme du même type le garde ; une arme plus rare relève le plafond (la fraction baisse, mais la valeur pleine de l'arme est plus haute). XP : 1 par combat où une arme du type est portée + WMS.xu par coup (même barème de seuils que les cartes actives, clNeed). Niveau de départ = celui d'une carte active du même cogneur (clDef). */
const WMS = { on:true, f0:0.55, xu:0.15 };
const wmOn = b => !!(WMS.on && CLV.on && WLOOT.on && b && !b.__xp && wlOn(b)); /* hors doubles de Traversée (niveaux par défaut, calibrage déjà mesuré) */
const wmQ = (b, w) => (SK[w] && SK[w].evo && SK[w].dmg) ? weQ(b, w) : wq(b, w);
const wmMax = (b, w) => CLV.max[Math.min(4, Math.max(0, wmQ(b, w)))];
const wmKey = w => wcls(w);
const wmLv = (b, w) => { const s = b.wm && b.wm[wmKey(w)]; return Math.max(1, Math.min(wmMax(b, w), Math.round(s != null ? s : 1 + Math.floor(((b.lvl || 1) - 1)/CLV.lv)))); };
const wmMul = (b, w) => { if (!wmOn(b) || !wmKey(w)) return 1; const M = wmMax(b, w); return WMS.f0 + (1 - WMS.f0)*(M > 1 ? (wmLv(b, w) - 1)/(M - 1) : 1); };
function wmGain(b, uses){ const out = []; if (!wmOn(b) || !b.sk) return out; const g = {};
  for (const id of b.sk) if (SK[id] && SK[id].dmg && isWpn(id) && id !== 'bouclier' && wmKey(id)) { const r = wmKey(id), o = g[r] || (g[r] = { w:id, u:0 }); if (wmMax(b, id) > wmMax(b, o.w)) o.w = id; o.u += (uses && uses[id]) || 0; }
  for (const r of Object.keys(g)) { const w = g[r].w, M = wmMax(b, w); let L = wmLv(b, w); if (L >= M) { if (b.wmx && b.wmx[r]) { b.wmx = Object.assign({}, b.wmx); delete b.wmx[r]; } continue; }
    const L0 = L; let x = ((b.wmx && b.wmx[r]) || 0) + CLV.xb + WMS.xu*g[r].u; while (L < M && x >= clNeed(L)) { x -= clNeed(L); L++; }
    b.wm = Object.assign({}, b.wm, { [r]:L }); b.wmx = Object.assign({}, b.wmx); if (L >= M) delete b.wmx[r]; else b.wmx[r] = Math.round(x*100)/100; if (L > L0) out.push({ id:w, from:L0, to:L }); }
  return out; }
const wDmg = (b, w) => wmMul(b, w)*(wBase(b, w) + wMid(b, w) + 3.5*wlv(b, w) + (SK[w].two && lvOf(b, w) >= 3 ? 3 : 0) + Math.floor((b.lvl || 1)/8))*(1 + bst(b, 'w'))*wLs(wIl(b, w))*WQT[wq(b, w)]*dbM(b, w)*wStale(b, w)*(SK[w].evo && SK[w].dmg ? EVQT[weQ(b, w)] : 1); // une évolution d'arme compte aussi sa propre rareté (1 = peu commune = ×1 : inchangé pour les anciennes) // + 1 dégât tous les 8 niveaux du cogneur ; le bonus d'arme suit le NIVEAU D'OBJET de l'arme (pas celui du cogneur)
// Pastille de niveau unique (remplace les étoiles) : « niv. N », ou « MAX » en or quand l'objet est réellement au plafond (maxLv, wMax/wEvoMax, évolutions)
const hasLv = id => !!SK[id] && (canUp(id) || isPet(id));
const lvFull = (b, id) => hasLv(id) && blkFull(b, id);
function stoFighter(x){ const o = { sk:[x.id] }; for (const f of WARF) if (x[f] !== undefined) o[f] = { [x.id]:x[f] }; if (x.lv > 1) o.lv = { [x.id]:x.lv }; if (x.pq != null) o.pq = { [x.id]:x.pq }; if (x.pu != null && x.wp === undefined) o.wp = { [x.id]:x.pu }; if (x.wq === undefined && x.q != null) o.wq = { [x.id]:x.q }; return o; } // un objet rangé (râtelier, Chenil) vu comme un cogneur qui le porte
function lvB(b, id, o = {}){
  if (b && wmOn(b) && SK[id] && SK[id].dmg && isWpn(id) && id !== 'bouclier' && wmKey(id)) { /* niveau d'arme par type (maîtrise) */
    const L = wmLv(b, id), M = wmMax(b, id), r = wmKey(id), x = (b.wmx && b.wmx[r]) || 0, nd = clNeed(L), full = L >= M, tt = `maîtrise des armes ${WCP[r]} ${WCI[r]} · dégâts ×${fr(wmMul(b, id), 2)} de la valeur pleine${full ? ' · niveau maximum de cette rareté' : ` · ${Math.round(x)}/${nd} XP de carte (≠ XP du cogneur) vers le niveau ${L + 1}`}`;
    if (full) return `<span class="lvb mx${o.c ? ' c' : ''}" title="Niveau ${L} sur ${M} : au maximum · ${tt}">${o.q ? '' : `<span class="sr-only">niveau ${L} sur ${M}, </span>`}<i aria-hidden="true">${o.c ? L : 'niv. ' + L}</i><b>MAX</b></span>`;
    return `<span class="lvb${o.c ? ' c' : ''}" title="Niveau ${L} sur ${M} · ${tt}">${o.q ? '' : `<span class="sr-only">niveau ${L} sur ${M}, ${tt}</span>`}<span aria-hidden="true">niv. ${L}<small class="lvm">/${M}</small></span></span>`; }
  if (b && CLV.on && clvOk(id)) { /* niveaux de cartes actives : niveau / max selon la rareté, effet et XP en info-bulle */
    const L = clOf(b, id), M = clMax(b, id), x = (b.cx && b.cx[id]) || 0, nd = clNeed(L), full = L >= M, tt = `Effet à ${Math.round(clMul(b, id)*100)} % de la valeur de base${full ? ' · niveau maximum de cette rareté' : ` · ${Math.round(x)}/${nd} XP de carte (≠ XP du cogneur) vers le niveau ${L + 1}`}`;
    if (full) return `<span class="lvb mx${o.c ? ' c' : ''}" title="Niveau ${L} sur ${M} : au maximum · ${tt}">${o.q ? '' : `<span class="sr-only">niveau ${L} sur ${M}, </span>`}<i aria-hidden="true">${o.c ? L : 'niv. ' + L}</i><b>MAX</b></span>`;
    return `<span class="lvb${o.c ? ' c' : ''}" title="Niveau ${L} sur ${M} · ${tt}">${o.q ? '' : `<span class="sr-only">niveau ${L} sur ${M}, ${tt}</span>`}<span aria-hidden="true">niv. ${L}<small class="lvm">/${M}</small></span></span>`; }
  if (!b || !hasLv(id)) return '';
  const full = lvFull(b, id), S = hasPot(id) ? blkState(b, id, false) : null, L = S ? blkLv(S) : lvOf(b, id), M = S ? blkLvMax(S) : mxl(b, id);
  const tt = S ? `${70 + 10*S.bk} % des stats` : '';
  if (full) return `<span class="lvb mx${o.c ? ' c' : ''}" title="Niveau ${L} : au maximum${tt ? ' · ' + tt : ''}">${o.q ? '' : `<span class="sr-only">niveau ${L}, </span>`}<i aria-hidden="true">${o.c ? L : 'niv. ' + L}</i><b>MAX</b></span>`;
  return `<span class="lvb${o.c ? ' c' : ''}" title="Niveau ${L} sur ${M}${tt ? ' · ' + tt : ''}">${o.q ? '' : `<span class="sr-only">niveau ${L} sur ${M}${tt ? ', ' + tt : ''}</span>`}<span aria-hidden="true">niv. ${L}</span></span>`;
}
const lvBs = x => lvB(stoFighter(x), x.id); // pastille d'un objet rangé
// Effet d'une compétence à un niveau donné, en une phrase courte
function lvText(id, L, b){
  let t = lvText0(id, L, b); const v = SK[id];
  if (!t && v && UPG[id] && (v.k === 'Sort' || v.k === 'Technique')) { const u = UPG[id][L - 1]; t = u === 1 ? 'puissance de base' : `puissance ×${fr(u, 2)}`; } // sorts de race et sorts de départ : un texte clair plutôt qu'une ligne vide
  if (!v || !v.bon) return t;
  const u = UPG[id] ? UPG[id][L - 1] : 1, base = t || (FUSD[id] ? (u === 1 ? 'dégâts de base' : `dégâts ×${fr(u, 2)}`) : '');
  { const bt = bonTxt(v, L); return (base ? base + (bt ? ' · ' : '') : '') + bt; }
}
function lvText0(id, L, b, uo){
  if (SK[id] && SK[id].alias) id = SK[id].alias;
  const u = uo != null ? uo : UPG[id] ? UPG[id][L - 1] : 0, pc = v => `${fr(v*100)}\u00a0%`;
  if (RPX[id]) return RPX[id].t(u, pc);
  if (PVXT[id]) return PVXT[id](u, pc);
  if (isWpn(id)) { const q = b ? wSc(b, id, false) : (SK[id].two ? 0.6 : 1.5), n = x => fr(+(x*q).toFixed(1), 1); const mid = SK[id].two && L >= 3 ? Math.round(SK[id].dmg*0.5) : 0; return `+${fr(+(SK[id].dmg + mid + 2*(L - 1)*q).toFixed(1), 1)} dégâts par coup${L > 1 ? `, +${n(6*(L - 1))}\u00a0% de critique, +${n(3*(L - 1))}\u00a0% de précision` : ''}`; }
  if (WT[id]) return `coup ×${fr(u, 2)}, ${WT[id].lv}`;
  if (isFus(id)) return u === 1 ? 'dégâts de base' : `dégâts ×${fr(u, 2)}`;
  if (SK[id] && SK[id].ult) return `puissance ×${fr(u, 2)}`;
  if (PETROLE[id]) {
    const r = PETROLE[id];
    if (L === 1) return r === 'S' ? 'compagnon discret' : 'attaque de base';
    if (r === 'A') return L === 2 ? 'ses morsures font saigner' : 'saignement plus long, dégâts ×1,15';
    if (r === 'D') return L === 2 ? 'prend 25\u00a0% des coups à ta place' : 'prend 35\u00a0% des coups, dégâts réduits de 40\u00a0%';
    if (id === 'chat') return L === 2 ? 'te soigne de 3\u00a0% à chaque action' : 'te soigne de 5\u00a0% et +1 agilité';
    return L === 2 ? '+1 force en combat' : '+2 force et +1 agilité en combat';
  }
  switch (id) {
    case 'givre': return `${u === 1 ? 'dégâts de base' : `dégâts ×${fr(u, 2)}`}, ${pc(FRZ[L - 1])} de gel`;
    case 'feu': case 'meteore': case 'poison': return `${u === 1 ? 'dégâts de base' : `dégâts ×${fr(u, 2)}`}${L > 1 ? `, ${id === 'poison' ? 'poison' : 'brûlure'} +${25*(L - 1)}\u00a0%` : ''}`;
    case 'eclair': return `${u === 1 ? 'dégâts de base' : `dégâts ×${fr(u, 2)}`}${L > 1 ? `, ${15*(L - 1)}\u00a0% d’étourdir` : ''}`;
    case 'bombe': case 'tornade': return u === 1 ? 'dégâts de base' : `dégâts ×${fr(u, 2)}`;
    case 'hercule': case 'arcane': case 'felin': case 'vif': return `${{ hercule:'Force', arcane:'Magie', felin:'Agilité', vif:'Vitesse' }[id]} ×${fr(u, 2)} (au moins +${L + 1})`;
    case 'gaillard': return `Force ×${fr(u, 2)} (au moins +${L + 1}), Vie ×${fr(1 + (u - 1)*0.55, 2)} (au moins +${4 + 2*L})`;
    case 'colosse': return `Vie ×${fr(u, 2)} (au moins +${6 + 4*L})`;
    case 'immortel': return `Vie ×${fr(u, 2)}, vitesse −${Math.round(30 - 5*(L - 1))}\u00a0%, force et agilité −${10 - 3*(L - 1)}\u00a0%`;
    case 'maitre': return `le bonus de dégâts des armes est ×${fr(u, 2)}`;
    case 'regen': return `${L + 7} jetons, un jeton toutes les ${fr(u, 2)}\u00a0h`;
    case 'premier': return L === 1 ? 'ouvre toujours le combat' : `ouvre toujours le combat, +${L - 1} vitesse`;
    case 'temps': return `l’adversaire perd ${u} tours`;
    case 'chaparde': return `2 coups imparables à ×${fr(u*CHAPF, 2)} chacun`;
    case 'bond': return `coup ×${fr(u, 2)}`;
    case 'rafale': return `${u} coups`;
    case 'filet': return `l’adversaire perd ${u} tour${u > 1 ? 's' : ''}`;
    case 'potion': return `rend ${pc(u)} de la vie`;
    case 'ombre': return `coup ×${fr(u, 2)}, critique garanti`;
    case 'pierre': return `−${pc(1 - u)} de dégâts subis`;
    case 'acro': return `+${pc(u)} d’esquive`;
    case 'hargne': return `dégâts ×${fr(u, 2)}`;
    case 'epines': return `${pc(u)} des dégâts renvoyés`;
    case 'premsec': return `${pc(u)} de vie rendue sous 50 % (recharge 6 actions)`;
    case 'cmarque': return `cible marquée : +${pc(u)} de dégâts (2 actions), 1 coup sur 3`;
    case 'repli': return `+${pc(CLSK.rd*2*u)} d’esquive, dégâts ×${fr(1 + 2*u, 2)} au coup qui suit une esquive`;
    case 'concentr': return `+${pc(u)} de puissance des sorts, ${pc(Math.min(1, CLSK.cd*u))} de chances de lancer sans recharge`;
    case 'venin': return `${pc(u)} de chances d’empoisonner par coup, +${pc(CLSK.ven)} par application (4 au plus)`;
    case 'posture': return `−${pc(u)} de dégâts de l’adversaire (3 actions, tous les 2 coups reçus)`;
    case 'r_blind': return `${u} plaques (50 % d’un coup chacune)`;
    case 'r_surcad': return `+${pc(u)} de dégâts à chaque action ; la 5ᵉ action le fait surchauffer : 1 tour perdu, chaleur remise à 0`;
    case 's_rancune': return `+${pc(u)} de dégâts à 0 % de vie (selon les PV perdus)`;
    case 's_ossuaire': return `+${pc(u)} de dégâts par compagnon debout`;
    case 'e_ether': return `${pc(u)} de chances de laisser passer un coup`;
    case 'e_flux': return `+${pc(u)} de dégâts par action (5 au plus), −2 quand tu es touché`;
    case 'e_faille': return `${pc(u)} de chances de rendre l’adversaire vulnérable (+25 %)`;
    case 'g_strate': return `−${pc(u)} de dégâts subis par coup reçu (5 au plus)`;
    case 'g_secousse': return `${pc(u)} de chances d’étourdir à chaque action`;
    case 'g_revanche': return `+${pc(u)} de dégâts quand tu as moins de vie que lui`;
    case 'o_frenesie': return `+${pc(u)} de dégâts par coup reçu (5 au plus)`;
    case 'o_hurle': return `${pc(u)} de chances de terrifier à chaque action`;
    case 'o_fracas': return `${pc(u)} de chances d’affaiblir sur un coup`;
    case 's_miasme': return `${pc(u)} de chances d’empoisonner à chaque action`;
    case 'r_surt': return `+${pc(u)} de dégâts contre une cible immobilisée`;
    case 'r_gyro': return `+${pc(u)} de dégâts au-dessus de 80 % de vie`;
    case 'r_cible': return `+${pc(u)} de dégâts contre une cible sous 50 % de vie`;
    case 'r_analyse': return `+${pc(u)} de dégâts par action sur la même cible (5 au plus)`;
    case 'r_cond': return `+${pc(u)} de puissance des sorts`;
    case 'r_servo': return `+${u} Agilité et Vitesse`;
    case 'r_para': return `${pc(u)} par action de lui faire perdre son tour`;
    case 'r_nano': return `${pc(u)} de vie par tour sous 50 %`;
    case 'pw_vigueur': return `+${fr(u, 1)} PV par 10 points de Force`;
    case 'souffle': return `${pc(u)} de vie par tour`;
    case 'ph_cicatri': return `${pc(u)} de vie par tour sous 50 % de vie`;
    case 'ph_reconfort': return `${pc(u)} de vie à chaque esquive ou parade`;
    case 'ph_encaisse': return `${pc(u)} de vie à chaque coup encaissé`;
    case 'ph_siphon': return `${pc(u)} des dégâts de tes sorts rendus en vie`;
    case 'ph_triomphe': return `${pc(u)} de vie à chaque critique`;
    case 'aiguise': return `+${pc(u)} de critiques`;
    case 'rage': return `dégâts ×${fr(u, 2)} sous 50 % de vie`;
    case 'contre': return `${pc(u)} de riposte`;
    case 'bouclier': return `${pc(u)} de blocage`;
    case 'vampire': return `${pc(u)} de vol de vie`;
    case 'pyro': return `${pc(u)} d’enflammer`;
    case 'phenix': return `renaît avec ${pc(u)} de vie, étourdi un tour`;
    case 'cri': return `l’adversaire frappe ${pc(1 - u)} moins fort`;
    case 'sang': return `+12 % de critiques, +${pc(u)} de vie à chaque critique`;
    case 'second': return `+${pc(u)} de vie sous 30 %`;
    case 'brise': return `dégâts ×${fr(u, 2)}, imparable`;
  }
  return '';
}
const SPELL1 = ['feu','givre','eclair','poison','meteore','bombe','tornade','temps','cri', ...FUSR.map(r => r.id)]; // lancés en plus du coup normal (les techniques d'arme passent par la boucle des armes : la main de la famille frappe en technique, l'autre en coup normal)
const CHAPF = 0.58; // Chapardage : coefficient de chacun des deux coups = CHAPF × niveau de puissance (×0,6 / ×0,7 / ×0,8 de base, avant rareté)
const ACT = ['feu','givre','eclair','poison','meteore','bond','rafale','filet','bombe','ombre','tornade','temps','chaparde','cri', ...Object.keys(WT)], ONCE = ['meteore','temps','chaparde','cri', ...Object.keys(WT).filter(k => WT[k].once)];
for (const r of FUSR) { ACT.push(r.id); if (r.once) ONCE.push(r.id); }
// ---------- Évolutions de sorts (humain) : un sort niveau 3 peut évoluer en l'une de deux branches ----------
// L'évolution remplace la carte de base (elle repart au niveau 1) et peut elle-même monter. Mêmes mécanismes que les fusions (FUSD).
const EVOR = [
  { id:'v_fournaise', evo:'feu',    n:'Fournaise',        rar:1, ev:'fire',  fx:'fire', c:6,   k:1.1,  bn:1, bm:2,   col:'#ff6a2f', ico:'🌋', d:'Un brasier plus dense : dégâts en hausse et brûlure deux fois plus forte.' },
  { id:'v_nova',      evo:'feu',    n:'Nova solaire',     rar:2, ev:'bomb',  fx:'fire', c:5.5, k:1,    bn:1, sn:0.25, pets:[4, 8], col:'#ffb02e', ico:'🌞', d:'Une explosion de lumière : brûle, 25 % de chance d’assommer, et malmène les animaux.' },
  { id:'v_glacier',   evo:'givre',  n:'Lance de glace',   rar:1, ev:'ice',   fx:'vamp', c:5.5, k:1,    fz:1, col:'#9fe3ff', ico:'🧊', d:'Un javelot de glace : gel garanti à chaque coup.' },
  { id:'v_eclats',    evo:'givre',  n:'Éclats de givre',  rar:2, ev:'bomb',  fx:'vamp', c:7.5, k:1.3,  fzp:0.5, pets:[3, 6], col:'#7fd3ff', ico:'❄️', d:'Une gerbe d’éclats : gros dégâts, 50 % de chance de geler, et les animaux ne sont pas épargnés.' },
  { id:'v_chaine',    evo:'eclair', n:'Foudre en chaîne', rar:1, ev:'bolt',  fx:'bolt', c:10.5, k:1.6, sn:0.2, col:'#fff08a', ico:'⚡', d:'La foudre rebondit : gros dégâts et 20 % de chance d’assommer.' },
  { id:'v_orage',     evo:'eclair', n:'Orage',            rar:2, ev:'bolt',  fx:'fire', c:9,   k:1.4,  sn:0.45, pets:[4, 7], col:'#ffe66b', ico:'⛈️', d:'Un orage s’abat : 45 % de chance d’assommer, et les animaux sont touchés.' },
  { id:'v_peste',     evo:'poison', n:'Peste verte',      rar:1, ev:'bomb',  fx:'tox',  c:4.8, k:0.8,  tx:1, tm:2, pets:[3, 6], col:'#8fd14a', ico:'🦠', d:'Un poison deux fois plus virulent, qui blesse aussi les animaux adverses.' },
  { id:'v_venin',     evo:'poison', n:'Venin vampire',    rar:2, ev:'bomb',  fx:'vamp', c:6,   k:1,    tx:1, tm:1.5, lh:0.3, col:'#b06aff', ico:'🧪', d:'Un venin qui nourrit : poison, et tu récupères 30 % des dégâts en vie.' },
  { id:'v_lave',      evo:'feu',    n:'Coulée de lave',   rar:1, ev:'fire',  fx:'fire', c:7,   k:1.4,  bn:1, bm:1.3, col:'#ff8a3c', ico:'♨️', d:'Une lave en fusion : très gros impact, et une brûlure plus forte qu’à l’ordinaire.' },
  { id:'v_ames',      evo:'feu',    n:'Brasier des âmes', rar:2, ev:'fire',  fx:'vamp', c:5.5, k:1,    bn:1, bm:1.6, lh:0.3, col:'#ff5a7a', ico:'🕯️', d:'Un feu qui se nourrit : brûlure plus forte, et tu récupères 30 % des dégâts en vie.' },
  { id:'v_gelure',    evo:'givre',  n:'Gelure profonde',  rar:1, ev:'ice',   fx:'vamp', c:8,   k:1.4,  fzp:0.4, col:'#b8ecff', ico:'🥶', d:'Un froid qui mord : gros dégâts, 40 % de chance de geler.' },
  { id:'v_hiver',     evo:'givre',  n:'Hiver éternel',    rar:2, ev:'bomb',  fx:'vamp', c:4.5, k:0.9,  fz:1, pets:[4, 8], col:'#d8f4ff', ico:'☃️', d:'Un hiver sans fin : gel garanti, et les animaux adverses sont blessés avec lui.' },
  { id:'v_foudroi',   evo:'eclair', n:'Coup de foudre',  rar:1, ev:'bolt',  fx:'bolt', c:14,  k:2.1,  col:'#fff5b0', ico:'🌩️', d:'Un coup de foudre pur : les plus gros dégâts, sans autre effet.' },
  { id:'v_courant',   evo:'eclair', n:'Courant vital',    rar:2, ev:'bolt',  fx:'vamp', c:9,   k:1.3,  sn:0.25, lh:0.3, col:'#b6ff9a', ico:'🔋', d:'Une décharge qui t’alimente : 25 % de chance d’assommer, et 30 % des dégâts rendus en vie.' },
  { id:'v_toxine',    evo:'poison', n:'Toxine éclair',rar:1, ev:'bomb',  fx:'tox',  c:7,   k:1.1,  tx:1, tm:1.5, sn:0.25, col:'#a6e04a', ico:'💉', d:'Un poison qui paralyse : gros dégâts, poison renforcé et 25 % de chance d’assommer.' },
  { id:'v_fleau',     evo:'poison', n:'Fléau noir',       rar:2, ev:'bomb',  fx:'tox',  c:3.5, k:0.6,  tx:1, tm:3, col:'#5f7a2a', ico:'💀', d:'Un poison trois fois plus virulent : peu d’impact, mais une mort lente.' },
  { id:'v_asteroide', evo:'meteore',n:'Astéroïde',        rar:1, ev:'meteor',fx:'fire', c:14,  k:1.7,  bn:1, bm:2, once:1, col:'#ff6a3a', ico:'🪨', d:'Un astéroïde incandescent : énormes dégâts et brûlure deux fois plus forte. Une fois par combat.' },
  { id:'v_titan',     evo:'meteore',n:'Impact titan',rar:2, ev:'meteor',fx:'fire', c:13,  k:1.6,  sn:0.6, once:1, col:'#b08a5a', ico:'🏔️', d:'Un bloc de roche colossal : énormes dégâts et 60 % de chance d’assommer. Une fois par combat.' },
  { id:'v_etoiles',   evo:'meteore',n:'Pluie d’étoiles',  rar:1, ev:'meteor',fx:'fire', c:12,  k:1.5,  bn:1, bm:1.5, pets:[6, 10], once:1, col:'#ffd27a', ico:'🌠', d:'Une averse d’étoiles filantes : dégâts, brûlure, et les animaux sont écrasés. Une fois par combat.' },
  { id:'v_noir',      evo:'meteore',n:'Météore noir',     rar:2, ev:'meteor',fx:'tox',  c:13,  k:1.6,  bn:1, bm:1.5, tx:1, tm:1.5, once:1, col:'#7a4aa8', ico:'🌑', d:'Un astre maudit : énormes dégâts, brûlure et poison à la fois. Une fois par combat.' },
  { id:'v_cyclone',   evo:'tornade',n:'Cyclone',          rar:1, ev:'tornado',fx:'fire',c:10,  k:1.4,  pets:[6, 10], col:'#9fd8e8', ico:'🌀', d:'Un cyclone plus vaste : dégâts en hausse, et les animaux sont balayés.' },
  { id:'v_ouragan',   evo:'tornade',n:'Ouragan',          rar:2, ev:'tornado',fx:'bolt',c:9,   k:1.3,  sn:0.4, pets:[6, 10], col:'#c8b6ff', ico:'🌬️', d:'Un ouragan qui fracasse : 40 % de chance d’assommer, et les animaux sont balayés.' },
  { id:'v_trombe',    evo:'tornade',n:'Trombe glacée',    rar:1, ev:'tornado',fx:'ice', c:8,   k:1.2,  fzp:0.5, pets:[6, 10], col:'#9fe3ff', ico:'🌨️', d:'Un tourbillon de glace : 50 % de chance de geler, et les animaux sont balayés.' },
  { id:'v_sang',      evo:'tornade',n:'Vortex sanglant',rar:2, ev:'tornado',fx:'vamp',c:8, k:1.2,  lh:0.35, pets:[6, 10], col:'#ff6a8a', ico:'🩸', d:'Un tourbillon qui boit : tu récupères 35 % des dégâts en vie, et les animaux souffrent.' },
  { id:'v_t_faille',  evo:'temps',  n:'Faille temporelle',rar:1, ev:'bolt',  fx:'bolt', c:8,   k:1.1,  hd:2.4, once:1, col:'#a8c0ff', ico:'🕳️', d:'Le temps se fend : dégâts, et l’adversaire passe 2 tours (4 au niveau 3). Une fois par combat.' },
  { id:'v_t_stase',   evo:'temps',  n:'Stase absolue',    rar:2, ev:'ice',   fx:'ice',  c:3,   k:0.4,  hd:3, once:1, col:'#d0e0ff', ico:'⏳', d:'Le temps s’arrête plus longtemps : 3 tours (5 au niveau 3), et de petits dégâts. Une fois par combat.' },
  { id:'v_t_boucle',  evo:'temps',  n:'Boucle temporelle',rar:1, ev:'bolt',  fx:'vamp', c:7,   k:1,    hd:2, lh:0.5, once:1, col:'#b8f0d0', ico:'♾️', d:'Le temps se rejoue : l’adversaire passe 2 tours, et tu récupères la moitié des dégâts en vie. Une fois par combat.' },
  { id:'v_t_entropie',evo:'temps',  n:'Entropie',         rar:2, ev:'bomb',  fx:'tox',  c:6,   k:0.9,  hd:2.2, bn:1, bm:1.5, tx:1, tm:1.5, once:1, col:'#c8a0ff', ico:'🥀', d:'Tout se défait : l’adversaire passe 2 tours, brûle et s’empoisonne. Une fois par combat.' },
  { id:'v_c_sonique', evo:'cri',    n:'Cri sonique',      rar:1, ev:'bomb',  fx:'bolt', c:6,   k:0.9,  wk:0.7, once:1, col:'#ffb06a', ico:'📢', d:'Un cri qui blesse : dégâts, et l’adversaire frappe 30 % moins fort (jusqu’à 45 % au niveau 3). Une fois par combat.' },
  { id:'v_c_terreur', evo:'cri',    n:'Cri de terreur',rar:2, ev:'bomb', fx:'bolt', c:2.5, k:0.3,  wk:0.58, once:1, col:'#d08aff', ico:'😱', d:'Un hurlement glaçant : l’adversaire frappe 42 % moins fort (jusqu’à 63 % au niveau 3). Une fois par combat.' },
  { id:'v_c_choc',    evo:'cri',    n:'Onde de choc',     rar:1, ev:'bomb',  fx:'fire', c:5,   k:0.8,  wk:0.78, sn:0.5, pets:[3, 6], once:1, col:'#ffd27a', ico:'🔊', d:'Une onde qui sonne : 50 % de chance d’assommer, 22 % de dégâts adverses en moins (jusqu’à 33 % au niveau 3), animaux touchés. Une fois par combat.' },
  { id:'v_c_ralliement',evo:'cri',  n:'Cri de ralliement',rar:2, ev:'bomb', fx:'vamp', c:3,   k:0.5,  wk:0.75, lh:0.6, once:1, col:'#7dff9a', ico:'🚩', d:'Un cri qui ragaillardit : l’adversaire frappe 25 % moins fort (jusqu’à 38 % au niveau 3), et tu reprends des forces. Une fois par combat.' },
];
// recalage après mesure au banc (victoires à 50 % contre rivaux, mêmes graines que les évolutions d'armes) : une évolution de sort doit valoir à peu près une évolution d'arme (+5 à +8 points de victoires), un sort n'étant lancé qu'un tour sur deux
for (const [pre, m] of [['v_t_', 8], ['v_c_ralli', 8], ['v_c_', 5.5], ['v_gelure', 4.5], ['v_', 3]]) for (const r of EVOR) if (!r.recal && r.id.startsWith(pre)) { r.recal = 1; const f = 1.2*m*(r.once && pre === 'v_' ? 3.5/3 : 1); r.c = +(r.c*f).toFixed(1); r.k = +(r.k*f).toFixed(2); }
const EVOB = ['feu', 'givre', 'eclair', 'poison', 'meteore', 'tornade', 'temps', 'cri'], EVOMIN = 5; // sorts qui évoluent ; niveau de cogneur requis pour le premier rang
for (const r of EVOR) { if (r.once) ONCE.push(r.id); FUSD[r.id] = r; SK[r.id] = { n:r.n, k:'Sort', fus:true, evo:r.evo, rar:r.rar, w:0, c:r.col, d:r.d }; UPG[r.id] = SPM; ICO[r.id] = r.ico; ACT.push(r.id); SPELL1.push(r.id); }
// Évolutions d'armes (rang 1). Une évolution à deux mains vaut deux fois celle d'une arme à une main.
const WEVO = [
  { id:'v_w_vive', evo:'epee', n:'Sabre', rar:1, dmg:19, tempo:0.95, crit:0.06, prof:'tranch', ico:'🗡️' },
  { id:'v_w_duel', evo:'epee', n:'Rapière', rar:2, dmg:6, tempo:0.7, parry:0.08, acc:0.1, prof:'garde', ico:'⚔️' },
  { id:'v_w_katana', evo:'epee', n:'Katana', rar:2, dmg:14, tempo:0.9, crit:0.2, prof:'tranch', ico:'⚔️' },
  { id:'v_w_batarde', evo:'epee', n:'Épée bâtarde', rar:2, dmg:22, tempo:1.3, stun:0.08, prof:'lourd', ico:'⚔️' },
  { id:'v_w_assassin', evo:'dague', n:'Lame d’assassin', rar:1, dmg:4, tempo:0.7, crit:0.25, rg:1, prof:'vif', ico:'🗡️' },
  { id:'v_w_jumelles', evo:'dague', n:'Dagues jumelles', rar:2, dmg:4, tempo:0.5, rg:1, prof:'vif', ico:'🔪' },
  { id:'v_w_kris', evo:'dague', n:'Kris', rar:1, dmg:6, tempo:0.75, crit:0.08, acc:0.15, rg:1, prof:'tranch', ico:'🗡️' },
  { id:'v_w_main', evo:'dague', n:'Main gauche', rar:1, dmg:4, tempo:0.7, parry:0.18, rg:1, prof:'garde', ico:'🗡️' },
  { id:'v_w_moine', evo:'baton', n:'Bâton de moine', rar:1, dmg:8, tempo:0.9, parry:0.25, prof:'garde', ico:'🥢' },
  { id:'v_w_guerre', evo:'baton', n:'Bâton de guerre', rar:2, dmg:14, tempo:1.15, parry:0.08, stun:0.12, two:true, prof:'lourd', ico:'🥢' },
  { id:'v_w_bo', evo:'baton', n:'Bō long', rar:1, dmg:21, tempo:1.0, reach:true, acc:0.1, two:true, prof:'dist', ico:'🥢' },
  { id:'v_w_jo', evo:'baton', n:'Jō', rar:1, dmg:6, tempo:0.65, crit:0.06, prof:'vif', ico:'🥢' },
  { id:'v_w_massue', evo:'gourdin', n:'Massue', rar:2, dmg:15, tempo:1.35, stun:0.2, two:true, prof:'lourd', ico:'🔨' },
  { id:'v_w_matraque', evo:'gourdin', n:'Matraque cloutée', rar:2, dmg:18, tempo:1.0, stun:0.1, crit:0.06, prof:'lourd', ico:'🔨' },
  { id:'v_w_masse', evo:'gourdin', n:'Masse d’armes', rar:2, dmg:14, tempo:1.05, parry:0.12, stun:0.06, prof:'garde', ico:'🔨' },
  { id:'v_w_cassetete', evo:'gourdin', n:'Casse-tête', rar:1, dmg:6, tempo:0.75, crit:0.1, prof:'vif', ico:'🔨' },
  { id:'v_w_hguerre', evo:'hache', n:'Hache de guerre', rar:2, dmg:14, tempo:1.15, crit:0.08, two:true, prof:'lourd', ico:'🪓' },
  { id:'v_w_barbare', evo:'hache', n:'Hache barbare', rar:3, dmg:17, tempo:1.3, pierce:true, two:true, prof:'lourd', ico:'🪓' },
  { id:'v_w_hlancer', evo:'hache', n:'Hache de lancer', rar:1, dmg:16, tempo:0.9, thr:true, prof:'dist', ico:'🪓' },
  { id:'v_w_hmain', evo:'hache', n:'Hachette de combat', rar:1, dmg:12, tempo:0.85, crit:0.08, prof:'tranch', ico:'🪓' },
  { id:'v_w_pique', evo:'lance', n:'Pique', rar:1, dmg:11, tempo:0.9, reach:true, two:true, prof:'dist', ico:'🔱' },
  { id:'v_w_lguerre', evo:'lance', n:'Lance de guerre', rar:2, dmg:15, tempo:1.2, reach:true, acc:0.12, stun:0.06, two:true, prof:'lourd', ico:'🔱' },
  { id:'v_w_javelot', evo:'lance', n:'Javelot', rar:1, dmg:14, tempo:0.85, thr:true, acc:0.08, prof:'dist', ico:'🔱' },
  { id:'v_w_lcourte', evo:'lance', n:'Lance courte', rar:1, dmg:17, tempo:0.95, reach:true, parry:0.1, prof:'garde', ico:'🔱' },
  { id:'v_w_fleau1', evo:'fleau', n:'Fléau d’armes', rar:1, dmg:22, tempo:1.0, pierce:true, crit:0.06, prof:'tranch', ico:'⛓️' },
  { id:'v_w_fleau2', evo:'fleau', n:'Étoile du matin', rar:2, dmg:20, tempo:1.15, pierce:true, stun:0.12, prof:'lourd', ico:'⛓️' },
  { id:'v_w_fleau3', evo:'fleau', n:'Fléau léger', rar:1, dmg:7, tempo:0.7, pierce:true, prof:'vif', ico:'⛓️' },
  { id:'v_w_fleau4', evo:'fleau', n:'Fléau de bataille', rar:2, dmg:25, tempo:1.4, pierce:true, stun:0.06, prof:'lourd', ico:'⛓️' },
  { id:'v_w_boom1', evo:'boomerang', n:'Boomerang d’os', rar:1, dmg:6, tempo:0.75, thr:true, crit:0.1, prof:'vif', ico:'🪃' },
  { id:'v_w_boom2', evo:'boomerang', n:'Chakram', rar:2, dmg:17, tempo:0.9, thr:true, pierce:true, prof:'dist', ico:'🪃' },
  { id:'v_w_boom3', evo:'boomerang', n:'Boomerang lourd', rar:2, dmg:21, tempo:1.2, thr:true, stun:0.12, prof:'lourd', ico:'🪃' },
  { id:'v_w_boom4', evo:'boomerang', n:'Boomerang de chasse', rar:1, dmg:9, tempo:0.8, thr:true, acc:0.18, prof:'dist', ico:'🪃' },
  { id:'v_w_trid1', evo:'trident', n:'Trident de mer', rar:1, dmg:12, tempo:0.95, reach:true, acc:0.18, two:true, prof:'dist', ico:'🔱' },
  { id:'v_w_trid2', evo:'trident', n:'Trident du roi', rar:2, dmg:15, tempo:1.2, reach:true, acc:0.1, stun:0.1, two:true, prof:'lourd', ico:'🔱' },
  { id:'v_w_trid3', evo:'trident', n:'Trident court', rar:1, dmg:7, tempo:0.75, reach:true, acc:0.1, prof:'vif', ico:'🔱' },
  { id:'v_w_trid4', evo:'trident', n:'Fourche de guerre', rar:1, dmg:15, tempo:0.95, reach:true, parry:0.1, prof:'garde', ico:'🔱' },
  { id:'v_w_shur1', evo:'shuriken', n:'Étoile ninja', rar:1, dmg:5, tempo:0.7, thr:true, crit:0.14, prof:'vif', ico:'✴️' },
  { id:'v_w_shur2', evo:'shuriken', n:'Kunai étourdissant', rar:2, dmg:7, tempo:0.85, thr:true, stun:0.18, prof:'dist', ico:'🗡️' },
  { id:'v_w_shur3', evo:'shuriken', n:'Shuriken lourd', rar:2, dmg:24, tempo:1.1, thr:true, prof:'lourd', ico:'✴️' },
  { id:'v_w_shur4', evo:'shuriken', n:'Kunaï', rar:1, dmg:6, tempo:0.6, thr:true, acc:0.12, prof:'vif', ico:'🗡️' },
  { id:'v_w_marteau1', evo:'marteau', n:'Maillet de guerre', rar:1, dmg:17, tempo:1.1, stun:0.22, two:true, prof:'lourd', ico:'🔨' },
  { id:'v_w_marteau2', evo:'marteau', n:'Marteau de forge', rar:2, dmg:22, tempo:1.4, stun:0.18, pierce:true, two:true, prof:'lourd', ico:'🔨' },
  { id:'v_w_marteau3', evo:'marteau', n:'Marteau de lancer', rar:1, dmg:17, tempo:0.95, thr:true, stun:0.12, prof:'dist', ico:'🔨' },
  { id:'v_w_marteau4', evo:'marteau', n:'Pic de guerre', rar:2, dmg:12, tempo:0.85, pierce:true, crit:0.1, prof:'tranch', ico:'⛏️' },
  { id:'v_w_fouet1', evo:'fouet', n:'Fouet à pointes', rar:1, dmg:16, tempo:0.95, reach:true, crit:0.18, prof:'vif', ico:'➰' },
  { id:'v_w_fouet2', evo:'fouet', n:'Fouet de dompteur', rar:2, dmg:17, tempo:0.9, reach:true, acc:0.18, prof:'dist', ico:'➰' },
  { id:'v_w_fouet3', evo:'fouet', n:'Fouet-chaîne', rar:2, dmg:19, tempo:1.2, reach:true, stun:0.12, prof:'lourd', ico:'⛓️' },
  { id:'v_w_fouet4', evo:'fouet', n:'Fouet à lanières', rar:1, dmg:6, tempo:0.65, reach:true, crit:0.06, prof:'tranch', ico:'➰' },
  { id:'v_w_halle1', evo:'hallebarde', n:'Voulge', rar:1, dmg:14, tempo:1.2, reach:true, crit:0.08, two:true, prof:'lourd', ico:'🪓' },
  { id:'v_w_halle2', evo:'hallebarde', n:'Hallebarde royale', rar:2, dmg:17, tempo:1.4, reach:true, pierce:true, two:true, prof:'lourd', ico:'🪓' },
  { id:'v_w_halle3', evo:'hallebarde', n:'Guisarme', rar:2, dmg:11, tempo:1.0, reach:true, crit:0.15, two:true, prof:'tranch', ico:'🪓' },
  { id:'v_w_halle4', evo:'hallebarde', n:'Fauchard', rar:2, dmg:6, tempo:0.85, reach:true, parry:0.12, two:true, prof:'garde', ico:'🪓' },
  { id:'v_w_poing1', evo:'poingam', n:'Gantelet de fer', rar:2, dmg:11, tempo:1.2, stun:0.14, rg:1, two:true, prof:'lourd', ico:'🥊' },
  { id:'v_w_poing2', evo:'poingam', n:'Griffes', rar:1, dmg:3.5, tempo:0.65, crit:0.12, rg:1, two:true, prof:'vif', ico:'🥊' },
  { id:'v_w_poing3', evo:'poingam', n:'Gants de boxe', rar:1, dmg:7.5, tempo:0.9, parry:0.14, rg:1, two:true, prof:'garde', ico:'🥊' },
  { id:'v_w_poing4', evo:'poingam', n:'Cestus à lames', rar:2, dmg:6.5, tempo:0.9, crit:0.08, pierce:true, rg:1, two:true, prof:'tranch', ico:'🥊' },
  { id:'v_w_espa1', evo:'espadon', n:'Zweihänder', rar:1, dmg:14, tempo:1.1, crit:0.1, two:true, prof:'tranch', ico:'⚔️' },
  { id:'v_w_espa2', evo:'espadon', n:'Lame des géants', rar:2, dmg:14, tempo:1.4, stun:0.14, two:true, prof:'lourd', ico:'⚔️' },
  { id:'v_w_espa3', evo:'espadon', n:'Claymore', rar:2, dmg:10, tempo:1.0, parry:0.15, two:true, prof:'garde', ico:'⚔️' },
  { id:'v_w_espa4', evo:'espadon', n:'Flamberge', rar:2, dmg:5, tempo:0.8, crit:0.14, two:true, prof:'vif', ico:'⚔️' },
  { id:'v_w_arc1', evo:'arc', n:'Arc long', rar:2, dmg:14, tempo:1.3, thr:true, crit:0.08, two:true, prof:'dist', ico:'🏹' },
  { id:'v_w_arc2', evo:'arc', n:'Arc court', rar:1, dmg:4, tempo:0.75, thr:true, crit:0.06, two:true, prof:'vif', ico:'🏹' },
  { id:'v_w_arc3', evo:'arc', n:'Arc composite', rar:2, dmg:16, tempo:1.0, thr:true, acc:0.15, two:true, prof:'dist', ico:'🏹' },
  { id:'v_w_arc4', evo:'arc', n:'Arbalète', rar:2, dmg:17, tempo:1.4, thr:true, pierce:true, two:true, prof:'lourd', ico:'🏹' },

  { id:'v_w_cloche1', evo:'poele', n:'Grosse cloche', rar:1, dmg:15, tempo:1.2, stun:0.3, prof:'lourd', ico:'🔔' },
  { id:'v_w_cloche2', evo:'poele', n:'Cloche de concours', rar:2, dmg:12, tempo:0.95, stun:0.32, parry:0.08, prof:'garde', ico:'🔔' },
  { id:'v_w_cloche3', evo:'poele', n:'Clochette', rar:1, dmg:4, tempo:0.8, stun:0.2, prof:'vif', ico:'🔔' },
  { id:'v_w_cloche4', evo:'poele', n:'Gong de guerre', rar:2, dmg:14, tempo:1.4, stun:0.4, prof:'lourd', ico:'🔔' },
  { id:'v_w_poulet1', evo:'poireau', n:'Poulet géant', rar:1, dmg:10, tempo:0.95, prof:'lourd', ico:'🐔' },
  { id:'v_w_poulet2', evo:'poireau', n:'Poulet de combat', rar:1, dmg:5, tempo:0.6, crit:0.08, prof:'vif', ico:'🐔' },
  { id:'v_w_poulet3', evo:'poireau', n:'Canard en plastique', rar:2, dmg:5, tempo:0.8, parry:0.12, prof:'garde', ico:'🦆' },
  { id:'v_w_poulet4', evo:'poireau', n:'Poulet kamikaze', rar:2, dmg:9, tempo:0.8, crit:0.1, prof:'tranch', ico:'🐔' },
];
// recalage après audit : formes d'armes régulièrement moins bonnes que l'arme de base (mesures en duels), dégâts relevés
for (const [id, m] of Object.entries({ v_w_guerre:1.35, v_w_fouet3:1.3, v_w_fouet1:1.15, v_w_arc4:1.25, v_w_arc1:1.15, v_w_trid4:1.12, v_w_fleau4:1.25, v_w_boom3:1.3 })) { const r = WEVO.find(x => x.id === id); if (r) r.dmg = Math.round(r.dmg*m); }
const LOURDT = 0.78; // v1.350 : armes « lourdes » (1,1 à 1,4 de rythme) à la traîne de 6 à 12 points en duel à build égal ; mesuré : les dégâts n'y changent presque rien (x5 : +3 points), le rythme oui (x0,78 : à ±3 des autres familles)
for (const r of WEVO) if (r.prof === 'lourd') r.tempo = +(r.tempo*LOURDT).toFixed(2);
for (const k of ['marteau', 'gourdin', 'fleau', 'hache', 'espadon', 'hallebarde', 'poele']) if (SK[k] && SK[k].tempo > 1) SK[k].tempo = +(1 + (SK[k].tempo - 1)*0.4).toFixed(2); // les armes de base lentes (marteau, fléau, gourdin, hache, espadon, hallebarde, cloche) : rythme rapproché de 1
for (const r of WEVO) { const pc = x => Math.round(x*100) + '\u00a0%', ds = []; if (r.crit) ds.push(`+${pc(r.crit)} de critiques`); if (r.parry) ds.push(`+${pc(r.parry)} de parade`); if (r.stun) ds.push(`${pc(r.stun)} d’étourdir`); if (r.pierce) ds.push('coups imparables'); if (r.thr) ds.push('se lance : pas de riposte'); if (r.reach) ds.push('frappe de loin'); if (r.acc) ds.push('plus dur à esquiver');
  SK[r.id] = { n:r.n, k:'Arme', w:0, rar:r.rar, evo:r.evo, c:'#e8d27a', dmg:r.dmg, tempo:r.tempo, crit:r.crit, parry:r.parry, stun:r.stun, pierce:r.pierce, reach:r.reach, acc:r.acc, thr:r.thr, two:r.two, prof:r.prof, rg:r.rg, d:`Évolution ${de(SK[r.evo].n)}${SK[r.evo].n} (style ${WPN[r.prof]})${ds.length ? ' : ' + ds.join(', ') : ''}.` }; ICO[r.id] = r.ico; }
Object.assign(ICO, { espadon:'⚔️', arc:'🏹' });
const hasS = (sk, id) => sk.includes(id) || sk.some(k => SK[k] && SK[k].evo === id); // une évolution compte comme son sort d'origine pour les combos
const evoOffer = b => { // les deux branches du premier sort de base arrivé au niveau 3 (null si aucun)
  if (b.lvl < EVOMIN) return null;
  const bases = EVOB.filter(k => b.sk.includes(k) && blkEvo(b, k)); /* évolutions proposées dès que le sort a ses 2 premiers blocs (blkEvo) ; sans blocs (temps, cri) : entièrement développé */ // les évolutions d'ARMES ne sont plus des cartes : elles tombent du butin (🧬 déverrouillage dans l'arbre)
  const out = []; for (const base of bases) for (const r of EVOR) if (r.evo === base) out.push({ t:'sk', id:r.id, rep:base }); return out.length ? out : null; // plus de niveau max exigé : chaque évolution est une carte comme une autre
};
// Techniques (bond, rafale, ombre, bombe) : 5 rangs. 1 forme (2 branches) · 2 affinage · 3 élément · 4 signature de l'élément (2 par élément) · 5 apex.
// b.timb[id] = { f, af, e, s, ap }. La technique garde son nom.
const TECHEV = ['bond', 'rafale', 'ombre', 'bombe'], TSTEP = [['f', 10], ['af', 30], ['e', 50], ['s', 70], ['ap', 90]];
const TFORM = {
  bond:{ sism:['Sismique', 'Touche aussi les animaux adverses et étourdit parfois.'], prec:['Précis', 'Critique garanti, et l’effet élémentaire est assuré.'] },
  rafale:{ pluie:['Pluie', 'Plus de coups, mais plus faibles.'], salve:['Salve lourde', 'Moins de coups, plus forts ; le dernier porte toujours l’élément.'] },
  ombre:{ double:['Double ombre', 'Une seconde frappe suit la première.'], fant:['Ombre fantôme', 'Les prochains coups adverses sont esquivés.'] },
  bombe:{ frag:['Fragmentation', 'Les animaux adverses subissent de lourds dégâts de zone.'], retard:['Retardement', 'Une charge explose au prochain coup porté.'] } };
const TSIG = {
  feu:{ a:['Brasier', 'Brûlures bien plus fortes.'], b:['Explosion', 'Une cible déjà en feu subit un coup bonus et le feu gagne les animaux.'] },
  givre:{ a:['Glace profonde', 'Le gel dure plus longtemps.'], b:['Brisure', 'Dégâts bonus à chaque gel, doublés sur une cible déjà gelée.'] },
  eclair:{ a:['Chaîne', 'L’éclair rebondit sur les animaux et la cible.'], b:['Surcharge', 'Étourdit plus souvent et recharge l’ultime.'] },
  poison:{ a:['Contagion', 'Poison bien plus virulent, qui gagne les animaux.'], b:['Toxine', 'Poison qui ralentit la cible.'] } };
const TAPEX = { bond:['Onde de choc', 'Chaque bond frappe aussi tout le camp adverse.'], rafale:['Écho', 'La rafale compte un coup de plus, gratuit.'], ombre:['Coup de grâce', 'Achève une cible sous 20 % de vie qui subit un état.'], bombe:['Double explosion', 'La bombe explose une seconde fois, en zone.'] };
for (const id in WT) { const T = WT[id]; TECHEV.push(id); TFORM[id] = { fa:[T.fa.n, T.fa.t], fb:[T.fb.n, T.fb.t] }; TAPEX[id] = [T.ap, WTAP]; } // techniques d'arme : mêmes 5 rangs que bond / ombre
const tsteps = id => ({ f:'forme', af:'affinage', e:'élément', s:'signature', ap:'apex' });
const techName = (id, te) => { if (!te) return SK[id].n; const E = te.e && ELEM[te.e]; return `${SK[id].n}${te.f ? ' ' + TFORM[id][te.f][0].toLowerCase() : ''}${E ? ' ' + E.ic : ''}${te.s ? ' ' + TSIG[te.e][te.s][0] : ''}${te.ap ? ' ✦' : ''}`; };
const cleanTimb = (o, sk) => { const r = {}; if (!o || typeof o !== 'object') return r; for (const id of TECHEV) { const v = o[id]; if (!v || typeof v !== 'object' || (sk && !sk.includes(id))) continue; const t = {};
  if (v.f && TFORM[id][v.f]) t.f = v.f; if (v.af) t.af = 1; if (v.e && Object.hasOwn(ELEM, v.e)) { t.e = v.e; if (v.s === 'a' || v.s === 'b') t.s = v.s; } if (v.ap) t.ap = 1; if (Object.keys(t).length) r[id] = t; } return r; };
const techOffer = b => {
  if (b.lvl < EVOMIN) return null;
  for (const id of TECHEV) {
    if (!b.sk.includes(id) || (WT[id] && !wtHas(b, id))) continue; // technique d'arme : son arme doit être en main pour la faire évoluer
    const te = (b.timb && b.timb[id]) || {};
    const step = TSTEP.find(([k, lv]) => !te[k] && (k !== 's' || te.e) && (k !== 'ap' || te.s));
    if (!step || b.lvl < step[1]) continue;
    const k = step[0], T = Object.assign({}, te);
    if (k === 'f' && !blkFull(b, id)) continue; /* première forme : technique au niveau max */
    if (k === 'f') return Object.keys(TFORM[id]).map(v => ({ t:'tev', id, step:k, v, te:T }));
    if (k === 'e') { const EL = EVOB.filter(e => ELEM[e]) /* seuls les vrais éléments, pas les sorts de race */, own = EL.filter(e => b.sk.includes(e) || b.sk.some(q => SK[q] && SK[q].evo === e)), pool = own.length >= 2 ? own : EL; return shuf(pool).slice(0, 2).map(v => ({ t:'tev', id, step:k, v, te:T })); }
    if (k === 's') return ['a', 'b'].map(v => ({ t:'tev', id, step:k, v, te:T }));
    return [{ t:'tev', id, step:k, v:1, te:T }];
  }
  return null;
};
let RIPK = 0.8; // coup de riposte (part d'un coup normal)

/* 20/12 BOSS ET ÉLITES À MÉCANIQUE (Traversée solo) : 8 gardiens uniques (nom fixe, même dessin), 4 mécaniques d'élite.
   Chaque entrée : n = nom, h = indice affiché, hp = multiplicateur de PV, r = règles { every:N (toutes les N actions du boss), at:% de vie (une seule fois), fx:[effets] }.
   Effets : enr {n,k} enragé n actions (dégâts ×k) · heavy {p} coup imparable (p × PV max de la cible) · tox {p,n} poison · stun · wall {n} carapace (−40 %) · heal {p} · call (rappelle ses sbires) · mark {n,k} cible vulnérable · drain {p} vole de la vie · fear (la cible perd son tour de sort) */
const BOSSD = {
  /* chaque boss a SA mécanique : bz = fureur qui monte quand il perd de la vie ; cap = plafond de dégâts par coup ; se = enrage doux ; l’appel de sbires, le poison, le drain, la marque, les coups annoncés et les phases ne sont chacun qu’à UN boss */
  b_rage:   { n:'Gorgrim l’Enragé',   ic:'🔥', h:'Plus il est blessé, plus il frappe fort',          hp:1.5, bz:1.2, r:[] },
  b_sbires: { n:'Maître des meutes',  ic:'🐺', h:'Rappelle ses sbires et les soigne',               hp:1.4, pets:2, r:[{ every:5, fx:[{ e:'call' }] }, { at:40, fx:[{ e:'call' }, { e:'call' }] }] },
  b_venin:  { n:'Reine des vipères',  ic:'🐍', h:'Poison de plus en plus virulent',                 hp:1.4, r:[{ every:4, fx:[{ e:'tox', p:0.035, n:5 }] }, { at:60, fx:[{ e:'tox', p:0.05, n:6 }] }, { at:30, fx:[{ e:'tox', p:0.07, n:8 }] }] },
  b_roc:    { n:'Colosse de pierre',  ic:'🗿', h:'Aucun coup ne lui prend plus de 12 % de sa vie',  hp:1.8, cap:0.12, se:1, r:[{ every:7, fx:[{ e:'wall', n:3 }] }] },
  b_ombre:  { n:'Spectre du glas',    ic:'👻', h:'Marque sa proie, l’étourdit, la fauche',           hp:1.3, r:[{ every:5, fx:[{ e:'mark', n:4, k:0.45 }] }, { every:8, fx:[{ e:'stun' }] }] },
  b_foudre: { n:'Tyran de l’orage',   ic:'⚡', h:'Gros coups imparables, toujours annoncés',        hp:1.45, r:[{ every:5, fx:[{ e:'heavy', p:0.16 }] }, { at:50, fx:[{ e:'heavy', p:0.2 }] }] },
  b_vampire:{ n:'Comte sanguinaire',  ic:'🦇', h:'Draine ta vie pour se soigner',                   hp:1.45, r:[{ every:4, fx:[{ e:'drain', p:0.08 }] }, { at:50, fx:[{ e:'heal', p:0.15 }] }] },
  b_mur:    { n:'Seigneur de guerre', ic:'⚔️', h:'Deux phases : à mi-vie il appelle ses troupes et se déchaîne', hp:1.6, pets:1, r:[{ at:50, fx:[{ e:'call' }, { e:'wall', n:3 }, { e:'enr', n:14, k:1.6 }] }] }
}, BOSSL = Object.keys(BOSSD);
const ELITED = {
  x_rage:  { n:'Féroce',     ic:'💢', h:'Enragé sous 50 % de vie',      hp:1.15, r:[{ at:50, fx:[{ e:'enr', n:8, k:1.4 }] }] },
  x_cuir:  { n:'Cuirassé',   ic:'🛡️', h:'Carapace périodique',          hp:1.2,  r:[{ every:6, fx:[{ e:'wall', n:2 }] }] },
  x_venin: { n:'Venimeux',   ic:'☠️', h:'Empoisonne périodiquement',    hp:1.15, r:[{ every:5, fx:[{ e:'tox', p:0.025, n:4 }] }] },
  x_brute: { n:'Brutal',     ic:'💥', h:'Coup imparable toutes les 6 actions', hp:1.15, r:[{ every:6, fx:[{ e:'heavy', p:0.12 }] }] }
}, ELITEL = Object.keys(ELITED);

/* aspect : sz = taille, tint = teinte du monstre (degrés), au = aura, hn = cornes ; les boss ont un autre dessin que les monstres ordinaires, les élites sont plus imposants */
const BOSSV = {
  b_rage:{ sz:1.35, tint:0, au:'#ff5a2a', hn:'#7a1f12' }, b_sbires:{ sz:1.32, tint:90, au:'#8fd14a', hn:'#4d5a2a' }, b_venin:{ sz:1.32, tint:130, au:'#4fe08d', hn:'#1f6b3d' },
  b_roc:{ sz:1.45, tint:35, au:'#c8b79c', hn:'#6b5a46' }, b_ombre:{ sz:1.35, tint:255, au:'#a58bff', hn:'#3b2a7a' }, b_foudre:{ sz:1.35, tint:190, au:'#62d6ff', hn:'#235f8a' },
  b_vampire:{ sz:1.35, tint:335, au:'#e8336f', hn:'#6b1030' }, b_mur:{ sz:1.4, tint:20, au:'#f2b33d', hn:'#7a5410' },
  x_rage:{ sz:1.12, au:'#ff7a4a' }, x_cuir:{ sz:1.13, au:'#9fb4c8' }, x_venin:{ sz:1.1, au:'#7fdc6a' }, x_brute:{ sz:1.14, au:'#e0a040' }
};
const BOSSK = { dm:0.5, hp:1.0, p:0.4, k:0.5, soft:44, sr:0.04, tm:0.5 }; /* tm : atténuation des pouvoirs en équipe (mêlée : Traversée à deux, expéditions) */ /* réglage global : PV, coups imparables/poison, force des enragements */

/* 20/12 : ESQUIVE selon l'Agilité. DODGE.on = false : ancienne formule (différence d'entiers × 0,025, bruit aux bas niveaux, écart plat). true : le RAPPORT des Agilités (ln), indépendant du niveau : un style d'esquive (Agilité ×1,3) compte autant à 10 qu'à 80 ; plafond de bonus ±DODGE.cap. À mesurer au banc (bench/agi.js, inj.js) avant activation. */
/* 20/12 : MARQUEURS À EMPILER — chaque brûlure/poison appliqué sur une cible déjà atteinte ajoute un marqueur (🔥 brasier, ☠️ venin) : +b par marqueur sur les dégâts de l'état ; au plafond, brasier = embrasement (dégâts restants ×bx d'un coup), venin = virulence (+2 tours, ×vx). Éteint : MARK.on=false. */
const EMBK = { cap:2 }; /* 20/12 : braise persistante : le Pyromane de Traversée garde n marqueurs 🔥 d'un combat à l'autre (+1 par combat où il brûle, remis à 0 à l'Embrasement), posés d'emblée sur le premier adversaire qu'il brûle */
const MARK = { on:true, cap:4, b:0.2, bx:1.2, v:0.2, vx:2 };
const DODGE = { on:false, k:0.2, cap:0.3 };
const dodgeAg = (dA, aA) => DODGE.on ? Math.max(-DODGE.cap, Math.min(DODGE.cap, DODGE.k*Math.log((dA + 1)/(aA + 1)))) : (dA - aA)*0.025;

/* 20/12 : bonus de STYLE d'expédition (moteur de mêlée) : nombre de cartes du style = pf + carte clé + cartes de soutien de la classe, possédées par le cogneur */
const SSB = { on:true, t:[3, 5, 7], v:[0.10, 0.20, 0.32] };
function styleCount(f){ if (!f || !f.__xc || typeof XSTY === 'undefined') return 0; const [k, sid] = String(f.__xc).split(':'), own = new Set([...(f.sk || []), ...(Array.isArray(f.xs) ? f.xs : [])]), cnt = S => { const pool = new Set([...(S.pf || []), ...(S.key ? [S.key] : []), ...((S.xs || XCSW[k] || []))]); let n = 0; for (const id of pool) if (own.has(id)) n++; return n; }; if (f.__xf) return Math.max(0, ...(XSTY[k] || []).map(cnt)); /* 22/12 : sans style, le style dominant (le plus de cartes) compte */ const S = (XSTY[k] || []).find(y => y.id === sid); return S ? cnt(S) : 0; }
function styleBonus(f){ const n = styleCount(f); let b = 0; for (let i = 0; i < SSB.t.length; i++) if (n >= SSB.t[i]) b = SSB.v[i]; return b; }

/* 23/12 (audit min-max) : plafond du produit de multiplicateurs de dégâts offensifs (mécaniques de race, passifs, boss) : au-delà de ×6 un build bien monté cassait le combat. */
const MULCAP = 6;

