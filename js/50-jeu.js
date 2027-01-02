// ================== JEU ==================
const $ = q => document.querySelector(q);
const ovEl = $('#ov'), ovc = $('#ovc');
const hint = $('#hint'), skipBtn = $('#skip'), apStopB = $('#apstop'), apAllB = $('#apall'), stableEl = $('#stable'), tkEl = $('#tk'), tabsEl = $('#tabs'), bodyEl = $('#tabbody'), toastEl = $('#toast');
const FIGHTS = 10, MAXT = 2, KEY = 'cogneurs-v2', SLOTS = 10;
// REMISE À ZÉRO À DISTANCE : pour faire repartir tous les joueurs de zéro, augmente RESET_EPOCH de 1 puis publie. À sa prochaine ouverture sur cette version, chaque appareil dont la sauvegarde porte un numéro plus bas la met de côté (clé « -avant-reset ») et démarre une partie neuve ; les anciens codes de sauvegarde sont refusés. 0 = aucune remise à zéro.
const RESET_EPOCH = 1;
// Recharge des combats : un combat revient toutes les 2 heures (1 h 30 avec Régénération), jusqu'au maximum.
const regenH = b => (b.sk.includes('regen') ? UPG.regen[lvOf(b, 'regen') - 1] : 2)*(1 - 0.05*domLv('dor')); /* Dortoir : −5 % de délai par niveau */
function tickFights(now = Date.now()){
  let ch = false;
  for (const b of st.roster) {
    const mx = maxF(b), ms = regenH(b)*3600e3;
    if (b.noRg > now) { if (b.fights < mx && b.ft !== b.noRg - (b.ftp || 0)) { b.ft = b.noRg - (b.ftp || 0); ch = true; } continue; }
    if (b.noRg) { b.noRg = 0; b.ftp = 0; ch = true; }
    if (b.fights >= mx) { if (b.ft) { b.ft = null; ch = true; } continue; }
    if (!b.ft) { b.ft = now; ch = true; continue; }
    while (b.fights < mx && now - b.ft >= ms) { b.fights++; b.ft += ms; ch = true; }
    if (b.fights >= mx) b.ft = null;
  }
  return ch;
}
const nextMs = b => b.ft && b.fights < maxF(b) ? Math.max(0, b.ft + regenH(b)*3600e3 - Date.now()) : 0;
function dur(ms){ const m = Math.ceil(ms/60000), h = Math.floor(m/60); return h ? `${h}\u00a0h\u00a0${String(m % 60).padStart(2, '0')}` : `${m}\u00a0min`; }
// temps avant que tous les jetons de l'écurie soient pleins (le plafond reste FIGHTS + Régénération)
function fullMs(){ let m = 0; for (const b of st.roster) { const mx = maxF(b); if (b.fights < mx) m = Math.max(m, nextMs(b) + (mx - b.fights - 1)*regenH(b)*3600e3); } return m; }
function seasonLine(){
  if (!st.season) return ''; seasonRoll(); const SE = st.season, nxt = seat().find(t => SE.pts < t[0]), cur = seat().filter(t => SE.pts >= t[0]).pop(), endIn = Math.max(0, Math.ceil((new Date(new Date(SE.wk + 'T00:00').getTime() + 7 * 864e5) - Date.now()) / 864e5));
  return `<span class="tmrs" title="Les points de saison se gagnent en jouant ; la Renommée du palier est versée à la fin de la semaine.">🌟 Saison : <b>${SE.pts}</b> pts · ${nxt ? `prochain palier ${nxt[1]} à ${nxt[0]} pts` : `palier max (${cur[1]})`} · encore ${endIn} j</span>`;
}
function homeBand(){ const t = fullMs() ? tomorrowHtml() : '', se = seasonLine(); if (!t) return se ? `<p class="small tmr">${se}</p>` : ''; return se ? t.replace('</p>', `<br>${se}</p>`) : t; }
function tomorrowHtml(lean){
  const E = EVW[(dow() + 1) % 7], ms = fullMs(), ev = unl(E.u) ? `<b>${E.i} ${E.n}</b>` : '';
  const nx = st.roster.filter(b => b.fights < maxF(b)).map(nextMs).filter(v => v > 0), first = nx.length ? Math.min(...nx) : 0, none = st.roster.length && st.roster.every(b => b.fights <= 0);
  if (lean) return ev ? `<p class="small tmr">🌙 Demain : ${ev}</p>` : ''; /* fiche : le prochain jeton est déjà sur l'illustration (😴) ; on ne garde que le tournoi du lendemain */
  return `<p class="small tmr">🌙 ${none && first ? `Prochain jeton dans <b>${dur(first)}</b> · ` : ''}${ev ? `Demain : ${ev} · jetons` : 'Jetons'} pleins ${ms ? `dans <b>${dur(ms)}</b>` : 'maintenant'}</p>`;
}
const cdTxt = (b, i) => b.fights < maxF(b) ? `<span data-cd="${i}">${dur(nextMs(b))}</span>` : '';
// places par race : 5 au maximum ; les humains en ont 1 au départ, puis 2 et 3 dès le premier jour, 4 et 5 les jours suivants
const SLOTL = [[1, 1], [2, 2], [4, 3], [6, 4], [8, 5]];
// places par race : les humains gardent la progression ci-dessus ; chaque autre race a RQ places (une équipe complète), ouvertes une par une
// entre son déblocage et celui de la race suivante (la dernière place la veille du déblocage suivant)
const RQ = 5, rcLv = () => Object.values(RACES).filter(r => r.ready && r.lvl > 1).map(r => r.lvl).sort((a, b) => a - b);
function raceSlotsAt(k, L){
  if (k === 'humain') return SLOTL.filter(x => L >= x[0]).at(-1)[1];
  const r = RACES[k]; if (!r || !r.ready || L < r.lvl) return 0;
  const nx = rcLv().find(v => v > r.lvl), end = nx ? nx - 1 : r.lvl + 8; let n = 0;
  for (let j = 0; j < RQ; j++) if (L >= r.lvl + Math.round(j*(end - r.lvl)/(RQ - 1))) n++;
  return n;
}
const slotRaces = () => ['humain'].concat(RIVR());
const raceCount = k => st.roster.filter(x => raceOf(x) === k).length;
const raceSlots = k => st.test ? SLOTS : raceSlotsAt(k, tLv());
const raceFree = k => Math.max(0, raceSlots(k) - raceCount(k));
const slots = () => st.test ? SLOTS : slotRaces().reduce((a, k) => a + raceSlots(k), 0);
const freeSlots = () => st.test ? Math.max(0, SLOTS - st.roster.length) : slotRaces().reduce((a, k) => a + raceFree(k), 0);
const nextSlot = () => { const L = tLv(); let best = null; for (const k of Object.keys(RACES)) { if (!RACES[k].ready) continue; for (let v = L + 1; v <= L + 60; v++) if (raceSlotsAt(k, v) > raceSlotsAt(k, L)) { if (!best || v < best[0]) best = [v, k]; break; } } return best; };
const canCreate = () => freeSlots() > 0;
const canCreateRace = k => st.test ? st.roster.length < SLOTS : raceFree(k) > 0;
const rosTxt = () => st.roster.length > slots() ? `${st.roster.length} (${slots()} place${slots() > 1 ? "s" : ""})` : `${st.roster.length}/${slots()}`;
const maxF = b => FIGHTS + (b.sk.includes('regen') ? lvOf(b, 'regen') + 1 : 0);
/* 17/12 : JETONS D'ACTIVITÉ PAR COGNEUR (« chaque cogneur a son expérience de vie ») : 🧭 expédition (duo, équipe 3v3/5v5) et 🗺️ Traversée (seul, à deux), 1 chacun, 1 revient toutes les 8 h, 1 de plus achetable à la Forge (b.atk). Les donjons gardent leurs clés ; les défis entre amis restent gratuits. */
const ATK = { x:{ mx:1, bf:1, h:8, ic:'🧭', n:'expédition', l:'Jeton d’expédition' }, t:{ mx:1, bf:1, h:8, ic:'🗺️', n:'Traversée', l:'Jeton de Traversée' }, d:{ mx:3, bf:0, h:24, ic:'🔑', n:'Grand donjon', l:'Clé du Grand donjon' } };
function atk(k, b){ const D = ATK[k], now = Date.now(), ms = D.h*3600e3; if (!b.atk || typeof b.atk !== 'object') b.atk = {}; let o = b.atk[k];
  if (!o || typeof o !== 'object' || !Number.isFinite(o.n)) o = b.atk[k] = { n:k === 'd' ? 1 : D.mx, t:null }; /* 02/01 : un cogneur neuf part avec UNE clé de donjon (3/3 dès la création : « stock plein » à chaque bilan) */
  o.n = clamp(Math.floor(o.n), 0, D.mx + D.bf); if (o.t != null && (!Number.isFinite(o.t) || o.t > now)) o.t = now;
  if (o.n >= D.mx) { o.t = null; return o; } if (!o.t) o.t = now; while (o.n < D.mx && now - o.t >= ms) { o.n++; o.t += ms; } if (o.n >= D.mx) o.t = null; return o; }
/* 02/01 (idée du responsable) : CLÉS DU GRAND DONJON EN BUTIN : une victoire en combat à jetons peut faire tomber une clé (KEYD.p, KEYD.pr contre un adversaire « Risqué »), une clé garantie au plus tard toutes les KEYD.pity victoires sans clé (b.kp) ; stock plein (3) : la clé devient des éclats ✨ ; la recharge de 24 h reste (filet de sécurité) */
const KEYD = { on:true, p:0.10, pr:0.20, pity:12, sh:25 };
let KEYRES = null;
function keyDrop(b, foe){ KEYRES = null; try { if (!KEYD.on || !b || !st.roster.includes(b) || b.__xp) return null; b.kp = (b.kp | 0) + 1; if (foe && foe.champ) b.kp = KEYD.pity; /* le champion donne toujours une clé */ const pr = foe && foe.__p != null && foe.__p <= 0.35 ? KEYD.pr : KEYD.p; if (!(b.kp >= KEYD.pity || Math.random() < pr)) { KEYRES = { n:KEYD.pity - b.kp, full:atk('d', b).n >= ATK.d.mx }; return null; } b.kp = 0; const o = atk('d', b);
    if (o.n < ATK.d.mx) { o.n++; if (o.n >= ATK.d.mx) o.t = null; KEYRES = { got:1, n:KEYD.pity, full:o.n >= ATK.d.mx }; } else { const sh = Math.round(KEYD.sh*(1 + (b.lvl || 1)/15)); st.sh = (st.sh || 0) + sh; KEYRES = { sh, n:KEYD.pity, full:true }; } save(); return KEYRES; } catch (_) { return null; } }
const atkOk = b => !!b && !b.inDun && !b.pending;
const atkN = (k, b) => b ? (k === 't' ? 9 : atk(k, b).n) : 0; /* 18/12 : Traversées SANS limite (pas de jeton) */
const atkAll = k => st.roster.filter(atkOk), atkReady = k => atkAll(k).filter(b => atkN(k, b) > 0);
const atkAny = k => atkReady(k).length > 0;
const atkNext = (k, b) => { if (b) { const o = atk(k, b); return o.t ? Math.max(0, o.t + ATK[k].h*3600e3 - Date.now()) : 0; } const L = atkAll(k).filter(c => !atkN(k, c)).map(c => atkNext(k, c)); return L.length ? Math.min(...L) : 0; };
function atkUse(k, b, n = 1){ if (!b) return false; if (k === 't') return true; const o = atk(k, b); if (o.n < n) return false; o.n -= n; if (!o.t) o.t = Date.now(); save(); return true; }
const atkPill = (k, b) => { const D = ATK[k], nx = atkNext(k, b); if (b) { const n = atkN(k, b); return `<span class="atkp${n ? '' : ' none'}" title="${D.l} de ${esc(b.name)} : ${n} (${D.mx} + ${D.bf} achetable à la Forge), 1 revient toutes les ${D.h} h"><span aria-hidden="true">${D.ic}</span> <b>${n > D.mx ? n + ' ✨' : n + '/' + D.mx}</b> <small>${esc(b.name)}${nx ? ' · +1 dans ' + dur(nx) : ''}</small></span>`; }
  const A = atkAll(k), r = atkReady(k).length; return `<span class="atkp${r ? '' : ' none'}" title="${D.l} : un par cogneur, 1 revient toutes les ${D.h} h"><span aria-hidden="true">${D.ic}</span> <b>${r}/${A.length}</b> <small>cogneur${A.length > 1 ? 's' : ''} prêt${r > 1 ? 's' : ''}${!r && nx ? ' · +1 dans ' + dur(nx) : ''}</small></span>`; };
const atkNo = (k, b) => { const nx = atkNext(k, b); return b ? `${esc(b.name)} n’a plus de ${ATK[k].ic} jeton de ${ATK[k].n} : le prochain revient dans ${dur(nx)}.` : `Plus de ${ATK[k].ic} jeton de ${ATK[k].n} : un cogneur en retrouve un dans ${dur(nx)}.`; };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const fresh = () => ({ v:2, bkv:1, epoch:RESET_EPOCH, day:today(), tickets:2, cards:3, test:false, lifo:true, roster:[], pantheon:[], legacy:[], stats:{}, tips:{}, ach:{}, combos:{}, got:{}, ren:null, cur:0 });
let st = fresh(), cur = 0, busy = false, demo = 0, baseSpeed = 2.5, tab = 'combat', special = null, LOG = [], tourOn = false;
const TABS = [['combat','Arène'],['fiche','Fiche']];
const PROT = 5; // pas de retraite avant ce niveau
const RETN = 4; // défaites d'affilée qui envoient à la retraite
const retZ = b => false; // la retraite forcée n'existe plus : on se réincarne (ou on supprime son cogneur)
const DEV = () => /^#dev$/i.test(location.hash); // mode développeur : combats, maître et annulation illimités
const gx = (f, m, w) => f && f.look && f.look.fem ? w : m;
const SEAP = { wins:1, tourW:5, dun:1, quests:2 }, SEAB = [[40, '🥉 Bronze', 50], [100, '🥈 Argent', 150], [180, '🥇 Or', 400]]; // points de saison PAR COGNEUR de l'écurie, paliers (points, nom, Renommée)
const seat = () => { const n = Math.max(1, st.roster.length), k = Math.max(1, tLv()**2/10); return SEAB.map(t => [t[0]*n, t[1], Math.round(t[2]*k)]); }; // seuils proportionnels à l'écurie, récompense proportionnelle au niveau d'entraîneur
const wkKey = (d = new Date()) => { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate()); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
function seasonRoll(){ // nouvelle semaine : on verse la récompense du palier atteint et on repart de zéro
  const w = wkKey(); if (!st.season) { st.season = { wk:w, pts:0, hist:[] }; return; } if (st.season.wk === w) return;
  const S = st.season, tier = seat().filter(t => S.pts >= t[0]).pop();
  if (tier) { addRen(tier[2], 'saison ' + tier[1]); S.hist = [{ wk:S.wk, pts:S.pts, t:tier[1], r:tier[2] }].concat(S.hist || []).slice(0, 8); st.seasonMsg = `Saison terminée : ${tier[1]} (${S.pts} pts) · +${tier[2]} Renommée`; }
  else if (S.pts) { S.hist = [{ wk:S.wk, pts:S.pts, t:'', r:0 }].concat(S.hist || []).slice(0, 8); st.seasonMsg = `Saison terminée avec ${S.pts} pts : le palier Bronze demande ${seat()[0][0]} pts.`; }
  st.season = { wk:w, pts:0, hist:S.hist || [] }; if (st.seasonMsg) setTimeout(() => toast(st.seasonMsg), 1200);
}
const stat = (k, v = 1) => { st.stats[k] = (st.stats[k] || 0) + v; if (SEAP[k] && st.season) st.season.pts += SEAP[k] * v; chapCheck(); };
// ---------- Chapitres de carrière : des objectifs par paliers, avec une récompense à chaque chapitre ----------
const bestLvl = () => Math.max(1, ...st.roster.map(x => Math.max(x.best || 0, x.lvl || 0)), ...st.pantheon.map(x => Math.max(x.best || 0, x.lvl || 0)));
const CHAP = [
  { n:'Premiers pas', t:'Tu montes ton écurie.', ren:100, o:[['Un cogneur de niveau 5', () => bestLvl(), 5], ['Gagner 20 combats', () => st.stats.wins || 0, 20], ['Jouer un tournoi', () => st.stats.tours || 0, 1]] },
  { n:'Le circuit', t:'Les tournois t’ouvrent leurs portes.', ren:300, o:[['Un cogneur de niveau 10', () => bestLvl(), 10], ['Gagner un tournoi', () => st.stats.tourW || 0, 1], ['Vaincre un rival juré', () => st.jv || 0, 1]] },
  { n:'Les lauriers', t:'Ton nom commence à circuler.', ren:600, o:[['3 cogneurs passés niveau 10', () => st.stats.n10 || 0, 3], ['Gagner 150 combats', () => st.stats.wins || 0, 150], ['Gagner 5 tournois', () => st.stats.tourW || 0, 5]] },
  { n:'La grande écurie', t:'On vient de loin pour t’affronter.', ren:1200, o:[['Un cogneur de niveau 25', () => bestLvl(), 25], ['Vaincre 3 rivaux jurés', () => st.jv || 0, 3], ['15 succès débloqués', () => Object.keys(st.ach || {}).length, 15]] },
  { n:'Légende', t:'L’écurie entre dans l’histoire.', ren:2500, o:[['Un cogneur de niveau 40', () => bestLvl(), 40], ['Vaincre 6 rivaux jurés', () => st.jv || 0, 6], ['Champion du mois ou vainqueur du vieux maître', () => (st.stats.champs || 0) + (st.stats.boss || 0), 1]] },
  { n:'Au-delà des murs', t:'Tes cogneurs renaissent plus forts.', ren:4000, o:[['Un cogneur de niveau 50', () => bestLvl(), 50], ['Une réincarnation', () => Math.max(0, ...st.roster.map(x => x.rc || 0), ...st.pantheon.map(x => x.rc || 0)), 1], ['Atteindre l’étage 5 de la Tour', () => Math.max(0, ...st.roster.map(twBest), ...st.pantheon.map(twBest)), 5]] },
  { n:'Les tombeurs', t:'Les géants tombent devant ton écurie.', ren:8000, o:[['Terrasser un boss du monde', () => st.roster.reduce((a, x) => a + (x.wb || 0), 0) + (st.stats.wbossW || 0), 1], ['Vaincre le premier boss de la Tour', () => Math.max(0, ...st.roster.map(x => (x.tw && x.tw.boss) || 0), ...st.pantheon.map(x => (x.tw && x.tw.boss) || 0)), 1], ['Un cogneur de niveau 75', () => bestLvl(), 75]] },
  { n:'Le panthéon vivant', t:'Un cogneur quitte l’arène en légende.', ren:15000, o:[['Un cogneur de niveau 100', () => bestLvl(), 100], ['Une Apothéose', () => (st.par && st.par.n) || 0, 1], ['Atteindre l’étage 10 de la Tour', () => Math.max(0, ...st.roster.map(twBest), ...st.pantheon.map(twBest)), 10]] },
];
const chapDone = () => Object.keys(st.chap || {}).length;
let chapBusy = false;
function chapCheck(){
  if (chapBusy || !st || !st.roster) return; chapBusy = true;
  try { CHAP.forEach((c, i) => { if (!(st.chap || {})[i] && c.o.every(([, cur, g]) => cur() >= g)) { (st.chap ||= {})[i] = today(); addRen(c.ren, `chapitre ${c.n}`); achNew.push(`📖 Chapitre terminé : ${c.n} (+${c.ren} Renommée, +2 points de Domaine)`); } }); }
  finally { chapBusy = false; }
}
// ---------- Renommée : le niveau de l'entraîneur (le joueur) ----------
// Chaque combat rapporte selon le NIVEAU du cogneur qui combat : supprimer et recréer des débutants ne paie pas.
const RNEED = n => Math.round(20*n + 2.5*n**3); // Renommée pour passer du niveau n au niveau n + 1 (plus de cogneurs = plus de Renommée : la courbe monte vite)
const RNEED1 = n => 40*n + 4*n*n; // ancienne courbe
// conversion d'une Renommée de l'ancienne courbe : même niveau, même avancement dans le niveau
const renConv = t => { let n = 1; while (n < 99 && t >= RNEED1(n)) { t -= RNEED1(n); n++; } let v = 0; for (let k = 1; k < n; k++) v += RNEED(k); return Math.round(v + t/RNEED1(n)*RNEED(n)); };
function renLv(t = st.ren || 0){ let n = 1; while (n < 99 && t >= RNEED(n)) { t -= RNEED(n); n++; } return { n, into:Math.floor(t), need:RNEED(n) }; }
const tLv = () => renLv().n;
const UNL = [ // [niveau d'entraîneur, clé, nom, effet]
  [2, 'titre', 'Titre d’écurie', 'Ton écurie porte un titre, qui grandit avec ton niveau.'],
  [4, 'nuit', 'Arène de nuit', 'Un décor de plus pour l’arène.'],
  [3, 'spd3', 'Vitesse ×3', 'Le bouton de vitesse passe à ×3.'],
  [3, 'skip', 'Bouton « Passer »', 'Saute le combat en cours et affiche le résultat.'],
  [5, 'auto5', 'Jouer les jetons', 'Un tap enchaîne tous les combats d’un cogneur, et « Tout enchaîner » les tournois.'],
  [7, 'routine', 'Routine du jour', 'Jetons d’un côté, tournois de toute l’écurie de l’autre (en auto, après tes jetons).'],
  [3, 'cat', 'Coupes par catégorie', 'Le dimanche : Espoirs, Confirmés ou Élite, chaque cogneur dans sa catégorie.'],
  [5, 'hebdo', 'Coupes de la semaine', 'Mardi, jeudi et samedi : des coupes à 16 ou 32 cogneurs, une inscription par cogneur.'],
  [5, 'domaine', 'Domaine de l’écurie', 'Dépense tes points de Domaine dans 8 bâtiments : salle, dortoir, chenil, forge des sorts, reliquaire, infirmerie, salle des trophées et sanctuaire.'],
  [6, 'equipe', 'Tournoi relais', 'Le mercredi, engage 3 cogneurs (niveau 5 ou plus) dans un tournoi en relais.'],
  [6, 'banniere', 'Bannière d’écurie', 'Choisis la couleur et l’emblème de ton écurie : ils flottent dans l’arène.'],
  [7, 'maitre', 'Récompenses de maître', '4 nouvelles compétences entrent dans les tirages.'],
  [1, 'donjons', 'Aventures', 'Le Grand donjon : 1 donjon par jour et par cogneur. À la fin, un coffre de 3 cartes : passifs d’armes, de compétences, de sorts, d’animaux, d’équipement, et parfois un ultime.'],
  [12, 'relais5', 'Relais à 5', 'Le tournoi relais du mercredi passe à 5 contre 5.'],
  [12, 'rr2', 'Plus d’adversaires', '« Autres adversaires » utilisable 2 fois par jour.'],
  [15, 'neige', 'Arène enneigée et lauriers', 'Un décor de plus, et une couronne de lauriers pour tes cogneurs de niveau 20 ou plus.'],
  [15, 'champ', 'Championnat du mois', 'Le dernier jour du mois : 64 cogneurs, un titre de champion.'],
  [15, 'san', 'Sanctuaire', 'Le bâtiment du Domaine lié à la réincarnation (possible dès le niveau 50 d’un cogneur) : il permet de garder des cartes d’une vie à l’autre.'],
  [18, 'forge', 'Forge des sorts', 'Le bâtiment du Domaine qui permet les fusions de sorts (dès le niveau 60 d’un cogneur) et les imprégnations.'],
  [20, 'boss', 'Défi du vieux maître', 'Le premier vendredi du mois, affronte le vieux maître en personne.'],
  [24, 'dom4', 'Domaine : bâtiments niveau 4', 'Les bâtiments du Domaine peuvent monter jusqu’au niveau 4 (4 points).'],
  [30, 'dom5', 'Domaine : bâtiments niveau 5', 'Les bâtiments du Domaine peuvent monter jusqu’au niveau 5 (5 points).'],
  [35, 'legende', 'Écurie de légende vivante', 'Un titre à part.'],
];
for (const [L, n] of SLOTL.slice(1)) UNL.push([L, 'place' + n, `${n}ᵉ emplacement de cogneur`, `Tu peux avoir ${n} cogneurs humains en même temps (5 au maximum par race).`]);
for (const [k, r] of Object.entries(RACES)) if (k !== 'humain' && r.ready) UNL.push([r.lvl, 'race_' + k, `Race : ${r.n}`, `${r.i} Nouvelle race : ${r.d.replace(/\.?$/, '.')} Cartes et sorts propres.`]);
UNL.sort((a, b) => a[0] - b[0]);
const nOk = id => st.roster.filter(x => !x.pending && okL(x, id)).length;
// ---------- Domaine de l'écurie : des bâtiments achetés avec des points d'entraîneur (1 par niveau à partir du 5) ----------
const DOM = [
  { k:'sal', ac:'#ff8a3c', i:'🏋️', n:'Salle d’entraînement', d:['Une victoire contre un cogneur plus fort rapporte +1 d’XP de base, qui grandit avec ton niveau.', 'Une victoire contre un cogneur de ton niveau ou plus fort rapporte +1 d’XP de base, qui grandit avec ton niveau.', 'Toute victoire qui rapporte de l’XP en donne +1 d’XP de base, qui grandit avec ton niveau.', 'Une défaite contre un cogneur plus fort rapporte aussi +1 d’XP de base, qui grandit avec ton niveau.', 'Une victoire contre un cogneur plus fort rapporte +2 d’XP de base, qui grandit avec ton niveau.'] },
  { k:'dor', ac:'#7fb2ff', i:'🛏️', n:'Dortoir', d:[1, 2, 3, 4, 5].map(n => `Les jetons reviennent ${5*n} % plus vite (${dur(2*3600e3*(1 - 0.05*n))} au lieu de 2 h) : plus de combats pour tous tes cogneurs.`) },
  { k:'for', ac:'#ff5a3c', i:'🔥', n:'Forge des sorts', d:['Fusions de sorts communs et peu communs (feu, givre, éclair, poison…) et imprégnation des animaux.', 'Débloque aussi les fusions de sorts rares : tornade, bombe…', 'Débloque aussi les fusions de sorts épiques : météore…', 'Débloque aussi les fusions de sorts légendaires.', 'Les fusions gagnent un niveau de plus et les animaux imprégnés montent d’un niveau.'] },
  { k:'rel', ac:'#b57bff', i:'💎', n:'Reliquaire', d:[1, 2, 3, 4, 5].map(n => `Les récompenses de niveau sont plus souvent rares : peu communes +${30*n} %, rares +${60*n} %, épiques +${90*n} %, légendaires +${120*n} % de chances (la courbe de ton niveau reste la limite).`) },
  { k:'che', ac:'#5fd068', i:'🐾', n:'Chenil', d:['Un 2e familier actif ; les familiers mis de côté gardent leurs évolutions.', 'Les nouveaux familiers arrivent au niveau 3 (au lieu de 2).', 'Un 3e familier actif.', 'Tes familiers ont +10 % de PV et de dégâts.', 'Tes familiers ont +20 % de PV et de dégâts.'] },
  { k:'arc', ac:'#7fd0ff', i:'🃏', n:'Bibliothèque', d:[1, 2, 3, 4, 5].map(n => `+${n} emplacement${n > 1 ? 's' : ''} de cartes actives (${ACTCAP.pn + n} au lieu de ${ACTCAP.pn}) pour tous tes cogneurs.`) },
  { k:'vtu', ac:'#ffb347', i:'🛡️', n:'Salle des vertus', mx:3, d:[1, 2, 3].map(n => `+${n} passif${n > 1 ? 's' : ''} porté${n > 1 ? 's' : ''} en même temps (${PCAP.n + n} au lieu de ${PCAP.n}) pour tous tes cogneurs.`) },
  { k:'inf', ac:'#ff7a9a', i:'🩹', n:'Infirmerie', d:['Dans les donjons, tu récupères +5 % de PV entre deux salles.', '+10 % de PV entre deux salles.', '+15 % de PV entre deux salles.', '+20 % de PV entre deux salles.', '+25 % de PV entre deux salles.'] },
  { k:'tro', ac:'#e8c14a', i:'🏆', n:'Salle des trophées', d:['+6 % de Renommée gagnée.', '+12 % de Renommée gagnée.', '+18 % de Renommée gagnée.', '+24 % de Renommée gagnée.', '+30 % de Renommée gagnée.'] },
  { k:'san', ac:'#9ad7ff', i:'✨', n:'Sanctuaire', d:['À la réincarnation, ton cogneur garde 1 carte (la plus rare).', 'Tu choisis la carte gardée parmi les 3 plus rares.', 'La carte gardée conserve son premier rang d’évolution.', 'Ton familier principal garde son niveau et ses rangs d’évolution.', '+50 % d’XP jusqu’au niveau 20 de la nouvelle vie.'] },
];
const domCost = n => n; // niveau n : n points (1, 2, 3…)
const domMax = () => unl('dom5') ? 5 : unl('dom4') ? 4 : 3; // tous les bâtiments ont le même nombre de niveaux (5)
const domMaxOf = d => Math.min(d.mx || 5, domMax());
const domLv = k => (unl('domaine') && st.dom && st.dom[k]) || 0;
const DOMCD = 24*3600*1000; // délai entre deux « tout reprendre » : on ne jongle pas avec les points d'un bâtiment à l'autre
const domResetWait = () => { const left = (st.domRs || 0) + DOMCD - Date.now(); if (st.test || left <= 0) return ''; const m = Math.ceil(left/60000); return m >= 60 ? `${Math.floor(m/60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`; };
const domSpent = () => DOM.reduce((a, d) => { let c = 0; for (let n = 1; n <= ((st.dom && st.dom[d.k]) || 0); n++) c += domCost(n); return a + c; }, 0);
const domTot = () => Math.max(0, tLv() - 4) + 2*chapDone();
const domPts = () => domTot() - domSpent();
const domCan = () => domPts() > 0 && DOM.some(d => { const l = (st.dom && st.dom[d.k]) || 0; return l < domMaxOf(d) && domPts() >= domCost(l + 1); });
const domWpick = (test, minT, race) => { for (let i = 0; i < 40; i++) { const id = wpick(minT, race); if (test(id)) return id; } return null; };
// garde-fou : un mode d'équipe ne se débloque jamais avant d'avoir assez de places (taille de l'équipe + 2 de marge)
for (const [k, n] of [['equipe', 3], ['relais5', 5]]) { const L = UNL.find(u => u[1] === k)[0], pl = SLOTL.filter(x => L >= x[0]).at(-1)[1]; if (pl < n) console.warn(`places insuffisantes pour ${k} au niveau ${L} : ${pl}`); }
const unl = k => { const u = UNL.find(x => x[1] === k); return !!u && (!!st.test || tLv() >= u[0]); };
/* 30/12 : TRAVERSÉE PAR RACE, EN DÉCALÉ (décision du responsable) : l'humain traverse dès le niv. d'entraîneur 5 ; chaque autre race ouvre sa Traversée quand la race SUIVANTE se débloque (robot au niv. d'entraîneur 15, squelette 20, orc 25, golem 30, Esprit 35). Sans Traversée ouverte pour sa race, un cogneur ne reçoit pas de cartes de classe. */
const TRVRL = { humain:5, robot:15, squelette:20, orc:25, golem:30, elem:35 };
const trvRaceLvl = rc => rc && TRVRL[rc] ? TRVRL[rc] : 1;
const trvRaceOk = rc => !rc || !!st.test || tLv() >= trvRaceLvl(rc);
// ---------- Mondes : chaque race débloquée devient aussi une race d'adversaires ----------
const RIVR = () => Object.keys(RACES).filter(k => k !== 'humain' && RACES[k].ready && unl('race_' + k)).sort((a, b) => RACES[a].lvl - RACES[b].lvl);
const WCOL = { robot:'#6fd3ff', squelette:'#c8b8ff', orc:'#8fd16a', golem:'#d9a566', elem:'#b48aff' };
const wd = () => st.wd || (st.wd = {});
function rivalRace(){ const L = RIVR(); return L.length && rnd() < Math.min(0.5, 0.2 + 0.05*L.length) ? pick(L) : undefined; } // 25 % avec une race, jusqu'à 45 % avec cinq
const rcName = (k, pl) => RACES[k].n + (pl ? 's' : '');
function raceIntro(foe, k){ // première rencontre avec un adversaire d'une race : ce qui le distingue
  return new Promise(res => { const R = RACES[k]; let done = false, c = WCOL[k] || '#f2b33d'; const fin = v => { if (done) return; done = true; closeOv(); res(v); };
    openOv(`<div class="rintro" style="--wc:${c}"><span class="rik">NOUVEAU PEUPLE</span><div class="rii" aria-hidden="true">${R.i}</div><h2 id="ovt">Premier ${esc(R.n)} !</h2>
      <p class="msg"><b>${esc(foe.name)}</b> est un ${esc(R.n)}. ${esc(R.d)}</p>
      <ul class="rul">${(R.good || []).slice(0, 3).map(x => `<li>${esc(x)}</li>`).join('')}</ul>${(R.bad || []).length ? `<p class="small dim rbad">Point faible : ${esc(R.bad[0].replace(/^\S+\s/, ''))}</p>` : ''}
      <div class="row vbtns"><button class="go" type="button" id="rgo" data-autofocus>⚔ Combattre</button><button type="button" id="rno">Plus tard</button></div></div>`, { esc:() => fin(false) });
    ovc.querySelector('#rgo').addEventListener('click', () => fin(true)); ovc.querySelector('#rno').addEventListener('click', () => fin(false)); });
}
let worldOn = false, wTm = 0;
function worldSoon(){ if (!wTm) wTm = setTimeout(() => { wTm = 0; worldCheck(); }, 900); }
function worldCheck(){
  if (worldOn || busy || tourOn || !ovEl.hidden || special || st.test || !st.roster.length) return;
  const un = RIVR().filter(k => !wd()['w_' + k]); if (!un.length) return;
  const k = un.at(-1); for (const q of un) wd()['w_' + q] = 1; save(); worldIntro(k);
}
function worldIntro(k){ // grande animation : un nouveau monde s'ouvre
  worldOn = true; const R = RACES[k], c = WCOL[k] || '#f2b33d', el = document.createElement('div'); el.className = 'world'; el.style.setProperty('--wc', c);
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', `Nouveau monde : ${R.n}`);
  el.innerHTML = `<div class="wrays" aria-hidden="true"></div>${Array.from({ length:16 }, (_, i) => `<i class="wsp" aria-hidden="true" style="left:${(i*37 + 11) % 100}%;animation-delay:${(i*0.23) % 2.4}s;font-size:${10 + (i*7) % 14}px">✦</i>`).join('')}
    <div class="wbox"><span class="wk">UN NOUVEAU MONDE S’OUVRE</span><div class="wi" aria-hidden="true">${R.i}</div><h2 class="wn">${esc(R.n)}</h2><p class="wd">${esc(R.d)}</p>
    <ul class="wl"><li>🧬 Nouvelle race à la création d’un cogneur</li><li>⚔️ Des ${esc(rcName(k, 1))} dans tes combats</li>${(R.good || [])[3] || (R.good || [])[0] ? `<li>${esc((R.good[3] || R.good[0]))}</li>` : ''}</ul>
    <button type="button" class="go wgo">Découvrir</button></div>`;
  document.body.appendChild(el); BG().forEach(x => { x.inert = true; }); sfx('rare'); setTimeout(() => sfx('level'), 450);
  const close = () => { if (!el.isConnected) return; BG().forEach(x => { x.inert = !ovEl.hidden; }); el.classList.add('out'); document.removeEventListener('keydown', onk, true); setTimeout(() => { el.remove(); worldOn = false; refresh(); }, 350); };
  const onk = e => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); close(); } };
  document.addEventListener('keydown', onk, true); const bt = el.querySelector('.wgo'); bt.addEventListener('click', close); bt.focus({ preventScroll:true });
}
// réglages « automatiques » : sans effet tant que la fonction n'est pas débloquée
let apSkipAll = false; // « Passer la série » : les combats restants se jouent sans animation
const aSkip = () => apSkipAll && !(typeof LIVEX !== 'undefined' && LIVEX), aCards = () => false; // options retirées : plus de saut complet ni de choix automatique
// vitesse choisie (×1 / ×2 / ×4), plafonnée par le niveau d'entraîneur
const spdMax = () => unl('spd3') ? 3 : 2; // ×2 dès le départ, ×3 au plafond (22/12 : plus de ×4)
const spdVal = () => Math.min(spdMax(), [1, 2, 3].includes(st.spd) ? st.spd : st.spd > 3 ? 3 : 1);
const lockBtn = (k, lbl) => { const L = unlLv(k); return `<button type="button" class="lkb" data-lk="${L}" aria-label="${lbl}, se débloque au niveau ${L} d’entraîneur">🔒 ${lbl} · niv. ${L}</button>`; };
const TITLES = [[1, 'Écurie de quartier'], [4, 'Écurie qui monte'], [6, 'Écurie réputée'], [9, 'Grande écurie'], [12, 'Écurie d’élite'], [16, 'Écurie de légende'], [20, 'Écurie mythique'], [26, 'Écurie immortelle'], [35, 'Écurie de légende vivante']];
const ecuTitle = (n = tLv()) => TITLES.filter(t => n >= t[0]).at(-1)[1];
const MILE = [[10, 50], [20, 150], [30, 300], [40, 500], [50, 800], [60, 1000], [80, 1500], [100, 2500]];
const parRk = id => (st.par && st.par.buy && st.par.buy[id]) || 0;
let renLog = [], renUps = [];
let MON_INIT = false;
/* 28/12 : au 1er appel (chargement) MON valait « faux » : tout joueur ayant le déblocage « maître » voyait la puissance sauvegardée de CHAQUE cogneur effacée à chaque ouverture du jeu (⚡ recalculé 2-13 s, estimations des adversaires impossibles) */
function syncM(){ const m = unl('maitre'); if (!MON_INIT) { MON_INIT = true; MON = m; return; } if (m !== MON) { MON = m; POT.clear(); REF.clear(); EST.clear(); for (const x of st.roster || []) delete x.pwS; } }
function addRen(v, why){
  v = Math.round(v*(1 + 0.06*domLv('tro') + 0.05*parRk('ren'))); if (!(v > 0)) return 0;
  const n0 = tLv(); st.ren = (st.ren || 0) + v; renLog.push([v, why]);
  for (let n = n0 + 1, n1 = tLv(); n <= n1; n++) renUps.push(n);
  syncM(); return v;
}
// victoire : le niveau du cogneur (×1,5 contre plus fort) ; défaite : la moitié
const fightRen = (lvl, win, stronger) => Math.round((win ? lvl : Math.ceil(lvl/2))*(win && stronger ? 1.5 : 1));
function milestones(b){ queueMicrotask(chapCheck); for (const [L, v] of MILE) if (b.lvl >= L && (b.rm || 0) < L) { b.rm = L; addRen(v, `${b.name} atteint le niveau ${L}`); if (L === 10) stat('n10'); } }
// Gain d'XP hors combat classé (tournois, vieux maître)
// XP de tournoi : une part de ce qu'il faut pour le prochain niveau (un trophée garde sa valeur à tout niveau)
const lvXp = (b, f) => Math.max(1, Math.round(xpBase(b.lvl)*f)); // les récompenses d'XP (tournois, donjons) restent calées sur l'ancien coût : elles pèsent donc moins quand le niveau coûte plus
const LVMAX = 100; // plafond de niveau d'un cogneur
function giveXp(b, n){
  if (b.lvl >= LVMAX) { b.xp = 0; giveXp.last = 0; return 0; }
  n = Math.round(n*xpMul(b)); giveXp.last = n; // XP croissante par réincarnation et Sanctuaire ; giveXp.last = XP réellement gagnée (pour l'affichage)
  b.xp += n; let ups = 0; const lv0 = b.lvl;
  while (b.lvl < LVMAX && b.xp >= xpNeed(b.lvl)) { b.xp -= xpNeed(b.lvl); b.lvl++; ups++; }
  if (b.lvl >= LVMAX) b.xp = 0;
  if (ups && b.lvl >= 3 && !st.mhint && st.roster.includes(b) && typeof toast === 'function') { st.mhint = 1; setTimeout(() => { try { toast('🎮 Envie de jouer toi-même ? Donjons › 🥊 Duels : combat manuel contre Boulon (sans jeton).'); } catch (_) {} }, 3500); } /* 18/12 : invitation UNIQUE au mode manuel (conseil de gamers) */
  if (ups) {
    lvGrow(b, lv0); if (b.stpa) stpAutoSpend(b);
    if (b.lvl >= PROT && b.lvl - ups < PROT) b.streak = 0;
    b.best = Math.max(b.best || 1, b.lvl); milestones(b);
    if (b.pending) b.lvq = (b.lvq || 0) + ups; else { b.pending = levelChoices(b, st.cards); b.lvq = ups - 1; }
    rivalsBg(b, () => rvDone(b));
  }
  return ups;
}
// Parties déjà commencées : on crédite ce qui a déjà été joué (estimation prudente)
function renMigrate(){ renMigrate0(); if (st.rc !== 2) { st.ren = renConv(st.ren || 0); st.rc = 2; } }
function renMigrate0(){
  if (st.ren != null) return;
  let t = 0, n10 = 0;
  for (const b of [...st.roster, ...st.pantheon]) {
    const best = Math.max(b.best || 1, b.lvl || 1);
    for (let l = 1; l < best; l++) t += Math.round(l*(l + 2)/2);
    for (const [L, v] of MILE) if (best >= L) { t += v; b.rm = L; }
    if (best >= 10) n10++;
  }
  for (const h of st.pantheon) t += Math.max(h.best || 1, h.lvl || 1)*5;
  for (const k of Object.keys(st.ach)) { const a = ACH.find(x => x[0] === k); if (a) t += ACHR[a[3]]; }
  for (const b of [...st.roster, ...st.pantheon]) for (const id of b.sk || []) if (SK[id] && !st.got[id]) st.got[id] = b.date || today();
  for (const l of st.legacy) for (const id of l.sk || []) if (SK[id] && !st.got[id]) st.got[id] = today();
  for (const b of [...st.roster, ...st.pantheon]) { try { cxScan(b); } catch (_) {} } /* Glossaire : raretés et panoplies déjà obtenues (rattrapage des anciennes parties) */
  st.ren = t; st.stats.n10 = Math.max(st.stats.n10 || 0, n10);
}
const midnightMs = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d; };
// pas d'adversaire à 2 niveaux de moins : il ne rapporterait aucune XP
// Adversaires calibrés sur la force réelle du cogneur : quelle que soit sa construction, il garde un mélange
// Facile / Serré / Risqué (chances du joueur). Le niveau des adversaires (donc l'XP) ne change pas : seules leurs statistiques
// sont ajustées (de ×0,5 à ×1,8, pour qu'un cogneur très fort retrouve de vrais « Risqué » ; un cogneur faible n'est pas étouffé).
const RIV_CAP = [0, 0, 1, 2, 4, 6, 8, 10, 12]; /* niveaux au-dessus du tien, par rang */
const RIV_VER = 9; /* change quand la liste d'adversaires change de forme : les listes enregistrées sont refaites une fois */
/* 17/12 : liste CENTRÉE SUR LA PUISSANCE ⚡ : 9 adversaires de ⚡ = ton ⚡ × ratio (de plus faible à plus fort). Un adversaire « typique » de niveau L vaut ≈ 10·L ⚡ (la puissance est définie ainsi), donc son niveau = ⚡ visée ÷ (10·RIV_K) : plus de calibrage par simulation, la liste apparaît tout de suite ; les pastilles se remplissent ensuite en arrière-plan. */
const RIV_PR = [0.81, 0.86, 0.93, 0.89, 0.99, 1.03, 1.08, 1.08, 1.35]; /* 28/12 : rapport MESURÉ ⚡ adversaire / ⚡ du cogneur par rang (3 cogneurs niv. 12/30/60 ; juré = rang 3) : sert à l'estimation « ≈ N » sans simulation */
const RIV_R = [0.55, 0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.9], RIV_P = [0.95, 0.88, 0.78, 0.66, 0.5, 0.4, 0.3, 0.2, 0.12], RIV_K = 1.05, RIV_MAXL = 150, RIV_LV = RIV_R;
/* 17/12 : calculs lourds (adversaires) en GÉNÉRATEURS : `drive` les exécute d'un trait (même résultat qu'avant), `rivalsBg` les découpe en tranches de 10 ms pour ne plus figer l'écran */
const drive = g => { let s; while (!(s = g.next()).done); return s.value; };
function* quickPG(b, r, n){
  let w = 0;
  for (let k = 0; k < n; k++) { const orig = Math.random; try { Math.random = seeded(hash('q' + r.name + ':' + r.hp + ':' + k)); if (simulate(b, r).at(-1).win === 0) w++; } finally { Math.random = orig; } yield; }
  return w/n;
}
const quickP = (b, r, n) => drive(quickPG(b, r, n));
function scaleRival(base, m){
  const r = JSON.parse(JSON.stringify(base));
  for (const k of ['str','agi','spd']) r[k] = Math.max(1, Math.round(base[k]*m));
  r.mag = Math.max(0, Math.round((base.mag == null ? base.str : base.mag)*m));
  r.hp = Math.max(20, Math.round(base.hp*m)); return r;
}
const CAL = { lo:0.2, hi:16, it:7, tol:0.1, wUp:0.6, wDn:0.6, refHi:16, refD:0.55, refS:0.3, rL0:70, rL1:90 }; /* v1.525 : écart supplémentaire refS du niv. 70 au 90 (le niv. 90 montait à 82 % de victoires) */ /* v1.524 : références à la même vie que le cogneur (refMates), écart 0,55 constant, plafond ×16 : moyenne ≈ 55-57 % du niv. 10 au 70 pour un cogneur ordinaire équipé (74 % au niv. 90, cogneur plus équipé que les références) */ // calibrage des rivaux : plafond de l'échelle (hi), itérations, part de la force « sur mesure » dans le mélange (wUp : quand le cogneur dépasse la courbe de référence, wDn : quand il est en dessous) ; refHi : plafond de l'échelle de la courbe de référence ; refD : on vise refD chances de moins contre les cogneurs de référence (refS s'y ajoute linéairement du niveau 40 au niveau 70) : la courbe monte, les rivaux ne sont plus inférieurs aux cogneurs ordinaires. Mesuré : cogneur moyen ≈ 57 % de victoires, optimisé 65 à 73 %, du niveau 30 au 90
function* calibrateG(b, r, target){
  let best = r, bd = Math.abs((yield* quickPG(b, r, 16)) - target), lo = CAL.lo, hi = CAL.hi;
  for (let it = 0; it < CAL.it && bd > CAL.tol; it++) {
    const m = CAL.hi > 2 ? Math.sqrt(lo*hi) : (lo + hi)/2, c = scaleRival(r, m), q = yield* quickPG(b, c, 16), d = Math.abs(q - target);
    if (d < bd) { bd = d; best = c; }
    if (q > target) lo = m; else hi = m;
  }
  return best;
}
const calibrate = (b, r, target) => drive(calibrateG(b, r, target));
const RIV_JURE = 0.6; // chances visées contre le rival juré (jamais une victoire acquise)
const JURE_WINS = 3; // victoires pour le vaincre pour de bon
function jureFor(b){
  if (!b.rj || !b.rj.f) { RIVA.next = true; try { b.rj = { f:makeRival(b.lvl + 1, undefined, b.rc || 0), w:0, l:0 }; } finally { RIVA.next = false; } }
  const f = b.rj.f;
  while (f.lvl < b.lvl + 1) { f.lvl++; const c = levelChoices(f, 2), sk = c.filter(o => o.t === 'sk' || o.t === 'up'), ac = f.ra ? rivalArchCard(f) : null; if (ac) { apply(f, ac); continue; } apply(f, sk.length && rnd() < 0.7 ? pick(sk) : pick(c)); }
  f.hpNow = undefined;
  return Object.assign(JSON.parse(JSON.stringify(f)), { jure:1, jw:b.rj.w, jl:b.rj.l });
}
/* 02/01 : CHAMPION NOMMÉ : après 4 victoires d'affilée, un champion (niveau +2, un trait annoncé) se présente dans la liste, une fois par jour ; le battre = XP ×2 et 2 objets de butin en plus */
const CHAMP = { on:true, ws:4, sv:8, lv:2, T:[{ id:'rempart', n:'Le Rempart', d:'+40 % de Vie', k:'hp', m:1.4 }, { id:'eclair', n:'L’Éclair', d:'+35 % de Vitesse', k:'spd', m:1.35 }, { id:'brute', n:'La Brute', d:'+35 % de Force', k:'str', m:1.35 }, { id:'sorcier', n:'Le Sorcier', d:'+35 % de Magie', k:'mag', m:1.35 }, { id:'ombre', n:'L’Ombre', d:'+45 % d’Agilité', k:'agi', m:1.45 }] };
const champElig = b => !!(CHAMP.on && b && st.roster.includes(b) && b.lvl >= 5 && (((b.ws || 0) >= CHAMP.ws && b.chD !== today()) || (b.sv || 0) >= CHAMP.sv)); /* 02/01 (adrénaline, lot 2) : le champion est aussi un DUEL À ENJEU toutes les CHAMP.sv victoires (b.sv), sans limite quotidienne ; gagner = XP ×2, +2 objets et une pièce rare ou mieux */
function champFor(b){
  if (!b.chF || b.chF.d !== today() || (b.chF.f.lvl | 0) < b.lvl + CHAMP.lv - 1) { /* 02/01 : champion périmé après une montée de niveau (« XP ×2 » annoncé, +0 XP donné) : refait à ton niveau */ const t = CHAMP.T[Math.abs([...(b.name + today())].reduce((a, c) => a*31 + c.charCodeAt(0) | 0, 7)) % CHAMP.T.length], f = makeRival(b.lvl + CHAMP.lv, undefined, b.rc || 0); f[t.k] = Math.max(1, Math.round((f[t.k] == null ? 1 : f[t.k])*t.m)); b.chF = { d:today(), f, t:{ n:t.n, d:t.d, id:t.id } }; }
  return Object.assign(JSON.parse(JSON.stringify(b.chF.f)), { champ:b.chF.t });
}
// « Qui envoyer ? » : le style de l'adversaire et ce qui change par rapport à ton cogneur
/* Style = ce qui pèse le plus dans ses dégâts, mesuré par simulation (5 combats contre les rivaux de référence, mêmes dés) : armes, familiers ou sorts (magie + brûlure/poison/réactions).
   Le nombre de cartes ne départage plus à haut niveau. Seuils calés pour que les 4 styles existent à chaque niveau ; aucun ne dépasse son seuil → « Équilibré ». */
const STYC = new WeakMap(), STYS = [['⚔️ Guerrier', 0.66], ['🐾 Dresseur', 0.2], ['🔮 Mage', 0.4]];
function* dmgSharesG(r){
  let ph = 0, pt = 0, mg = 0;
  for (let i = 0; i < 5; i++) { const orig = Math.random; let evs; try { Math.random = seeded(hash('sty' + i)); evs = simulate(r, refRival(i, r.lvl)); } finally { Math.random = orig; }
    for (const e of evs) { const n = e.dmg;
      if (e.k === 'melee' || e.k === 'smash' || e.k === 'shadow' || e.k === 'steal') { if (e.a === 0) for (const h of (e.hits || (e.h ? [e.h] : []))) ph += (h && h.dmg) || 0; }
      else if (e.k === 'pet') { if (e.a === 0 && e.h) pt += e.h.dmg || 0; }
      else if (e.k === 'burn' || e.k === 'tox') { if (e.t === 1) mg += n || 0; }
      else if (e.k === 'react') { if (e.by === 0) mg += n || 0; }
      else if (typeof n === 'number' && e.a === 0) mg += n; }
    yield; }
  const T = ph + pt + mg || 1; return [ph/T, pt/T, mg/T];
}
/* 30/12 (4 agents : « Mage · … » pour 9 adversaires sur 9) : le style se lit sur les CARTES du rival (pas de simulation) : Dresseur (3 familiers ou plus), Guerrier (plus d'actions martiales que de sorts), spécialiste d'un élément (Pyromane, Cryomancien, Tempête, Empoisonneur) ou Mage */
function foeKindFine(r){ const ids = (r.sk || []).filter(id => id !== 'potion' && isAct(id)); let sp = 0, ma = 0; const el = {}; for (const id of ids) { if (actKind(id) === 's') { sp++; const e = spElOf(id); if (e) el[e] = (el[e] || 0) + 1; } else ma++; } { const np = (r.sk || []).filter(isPet).length; if (np >= 3 && np*2 >= sp + ma) return '🐾 Dresseur'; } const ws = (r.sk || []).filter(id => isWpn(id) && !isShield(id)); let wk = 'str'; if (ws.length) { wk = wStatOf(ws[0]); if (wk !== 'mag') ma += ws.length*1.5; else sp += ws.length; } if (!sp && !ma) return null; if (ma > sp) return wk === 'agi' ? '🏹 Tireur' : wk === 'spd' ? '🗡️ Lame vive' : '⚔️ Guerrier'; if (ma >= sp*0.6 && ma >= 3) return '⚔️🔮 Hybride'; const top = Object.entries(el).sort((a, b) => b[1] - a[1])[0]; if (top && top[1] >= Math.max(2, sp*0.3)) return `${SPSET.ico[top[0]]} ${({ fire:'Pyromane', ice:'Cryomancien', bolt:'Tempête', tox:'Empoisonneur' })[top[0]]}`; return '🔮 Mage'; }
function* foeKindG(r){
  let k = STYC.get(r);
  if (!k) { try { k = foeKindFine(r); } catch (_) { k = null; } if (k) STYC.set(r, k); }
  if (!k) { let q = [0, 0, 0]; try { q = (yield* dmgSharesG(r)).map((x, j) => x/STYS[j][1]); } catch (e) { q = [1, 0, 0]; } const mx = Math.max(...q); k = mx < 1 ? '⚖️ Équilibré' : STYS[q.indexOf(mx)][0]; STYC.set(r, k); }
  return k;
}
const foeKind = r => drive(foeKindG(r));
/* 18/12 : le style d'un adversaire (≈ 90 simulations) n'est plus calculé à l'affichage de la liste (gel sur téléphone) : valeur en cache, sinon « … » et calcul en tâche de fond par tranches de 10 ms, puis la liste se redessine */
const BGQ = []; let bgRun = false, bgG = null;
const BGFAIL = new Set(); /* 19/12 : une clé dont le calcul a échoué n'est plus redemandée (sinon renderSide → bgAdd → échec → renderSide : boucle, écran figé) */
function bgAdd(key, mk){ if (BGFAIL.has(key) || BGQ.some(x => x.key === key)) return; BGQ.push({ key, mk }); if (!bgRun) { bgRun = true; setTimeout(bgStep, 30); } }
function bgStep(){
  const it = BGQ[0]; if (!it) { bgRun = false; try { if (typeof renderSide === 'function' && !busy && !(typeof rivalsBusy === 'function' && typeof me === 'function' && me() && rivalsBusy(me()))) renderSide(); else if (busy) setTimeout(() => { try { if (!busy && !bgRun) renderSide(); } catch (_) {} }, 1500); } catch (_) {} return; }
  if (!bgG) bgG = it.mk();
  const t0 = performance.now(); let s;
  try { do { s = bgG.next(); } while (!s.done && performance.now() - t0 < 10); } catch (e) { s = { done:true }; BGFAIL.add(it.key); }
  if (s.done) { BGQ.shift(); bgG = null; }
  setTimeout(bgStep, 0);
}
function foeKindC(r){ const k = STYC.get(r); if (k) return k; bgAdd(r, () => foeKindG(r)); return '…'; }
// stats d'un adversaire d'un coup d'œil : rouge = plus fort que ton cogneur, vert = plus faible
function statLine(r, b){
  const E = eff(r), M = b ? eff(b) : null;
  return `<div class="rst" aria-hidden="true">${[['hp', '❤️'], ['str', '💪'], ['agi', '🐟'], ['spd', '👟'], ['mag', '🔮']].map(([k, i]) => { const v = Math.round(E[k] || 0), m = M ? M[k] || 0 : 0; return `<span class="${!M ? '' : v > m*1.1 + 1 ? 'hi' : v < m*0.9 - 1 ? 'lo' : ''}" title="${STATN[k]}${M ? ` : toi ${Math.round(m)}` : ''}">${i} ${v}</span>`; }).join('')}</div>`;
}
function matchNote(b, r){
  const A = eff(b), B = eff(r), T = [['spd', 'plus rapide', 'plus lent'], ['agi', 'plus agile', 'moins agile'], ['str', 'plus de Force', 'moins de Force'], ['mag', 'plus de Magie', 'moins de Magie'], ['hp', 'plus résistant', 'plus fragile']];
  let best = null, bd = 0;
  for (const [k, up, dn] of T) { const d = (B[k] - A[k])/Math.max(1, A[k]); if (Math.abs(d) > Math.abs(bd)) { bd = d; best = d > 0 ? up : dn; } }
  if (Math.abs(bd) >= 0.12) return (bd > 0 ? 'plus fort que toi en ' : 'plus faible que toi en ') + ({ 'plus rapide':'Vitesse', 'plus lent':'Vitesse', 'plus agile':'Agilité', 'moins agile':'Agilité', 'plus de Force':'Force', 'moins de Force':'Force', 'plus de Magie':'Magie', 'moins de Magie':'Magie', 'plus résistant':'Vie', 'plus fragile':'Vie' }[best] || best); /* court, sans contradiction avec le style : « Mage · faible en Force » */ /* 31/12 (test joueur) : « Mage · plus de Force que toi » se contredisait : on dit si c'est un atout ou une faiblesse */
  const pr = powerCached(r), t = pr == null ? 1 : pwTier(powerShown(b), pr); /* même seuil que la pastille de risque : pas de « à ta mesure » à côté de « Risqué » ou de « Sûr » */
  return t === 0 ? 'un peu plus fort que toi' : t === 2 ? 'un peu plus faible que toi' : 'à ta mesure';
}
// couleur du niveau d'un adversaire selon l'écart avec le cogneur : vert = plus faible, or = égal, orange puis rouge = plus fort
const lvCl = d => d <= -2 ? 'lw2' : d === -1 ? 'lw1' : d === 0 ? 'l0' : d === 1 ? 'ls1' : 'ls2';
const lvTt = (d, l) => `Niveau ${l} : ${d === 0 ? 'le tien' : d > 0 ? `${d} niveau${d > 1 ? 'x' : ''} de plus que toi` : `${-d} niveau${-d > 1 ? 'x' : ''} de moins que toi`}`;
function* rivalsG(b, warm){
  const nw = RIVR().at(-1), fi = nw && !wd()['f_' + nw] ? 1 : -1, L = [];
  const P = powerCached(b) != null ? powerShown(b) : (yield* powerG(b), powerShown(b)); // ton ⚡ (déjà connu dans la plupart des cas)
  for (let i = 0; i < RIV_R.length; i++) {
    // niveau de départ d'après le ⚡ visé, puis QUELQUES combats courts pour trouver le niveau dont la chance de victoire vaut la cible (le NIVEAU change, pas les statistiques : à chance égale, l'adversaire est plus haut que toi si ton build est fort)
    const race = i === fi ? nw : rivalRace(), mk = lv => { const o = Math.random; Math.random = seeded(hash('rv' + b.name + ':' + i + ':' + (b.rc || 0))); try { return makeRival(lv, race, b.rc || 0); } finally { Math.random = o; } };
    let g = clamp(Math.round(P*RIV_R[i]/(10*RIV_K)), 1, RIV_MAXL), lo = Math.max(1, Math.floor(g*0.35)), hi = Math.min(RIV_MAXL, Math.ceil(g*2.8)), best = null, bd = 9;
    for (let it = 0; it < 5 && bd > 0.1; it++) { const lv = it ? clamp(Math.round(Math.sqrt(lo*hi)), 1, RIV_MAXL) : g, r = mk(lv), q = yield* quickPG(b, r, 12), d = Math.abs(q - RIV_P[i]); if (d < bd) { bd = d; best = r; } if (q > RIV_P[i]) lo = Math.max(lo, lv + 1); else hi = Math.min(hi, lv - 1); if (lo > hi) break; }
    if (best && best.lvl < b.lvl - 1) best = mk(Math.max(1, b.lvl - 1)); /* 18/12 : jamais plus de 1 niveau sous le tien (0 XP au-delà) : on reste à niv−1 et ce sont les stats qui sont calibrées */
    { const cp = b.lvl + Math.round(RIV_CAP[i]*(1 + b.lvl/100)); if (best && best.lvl > cp) best = mk(cp); } /* 29/12 : plafond de niveau par rang (un build fort ne vise plus niv. +34) */
    { const fl = i < 3 ? b.lvl + (i === 2 ? 1 : 0) : 0; if (fl && best && best.lvl !== fl && b.lvl > 2) best = mk(fl), best.__fl = 1; } /* 18/12 : toujours des adversaires de TON niveau (puis +1) : un build fort voyait toute la liste plus haut ; ce sont les stats qui sont calibrées */
    if (best && b.lvl <= 2 && i < 2) best = yield* calibrateG(b, best, RIV_P[i]);
    else if (best && i < 3 && best.lvl <= b.lvl + 1) { const q0 = yield* quickPG(b, best, 12); if (q0 < RIV_P[i] - 0.2) best = yield* calibrateG(b, best, RIV_P[i]); } /* filet : un cogneur FAIBLE garde des rivaux de son niveau abordables (affaiblis seulement si la chance brute est très sous la cible) */ /* 29/12 : plus de stats gonflées pour les rivaux de la liste (décision du responsable) : seuls les tout premiers combats restent calibrés ; la difficulté vient du NIVEAU */
    // // tout premiers combats : les deux premiers adversaires sont de vrais favoris (le niveau 1 est le plancher, ils ne peuvent pas descendre plus bas)
    L.push(best || mk(g)); }
  if (b.lvl >= 5 && st.roster.includes(b)) L[3] = jureFor(b); /* 28/12 : plus de stats gonflées : le juré garde ses propres stats (cartes, équipement, passifs de donjon) */ void RIV_JURE; // le rival juré : même nom, mêmes compétences, statistiques ajustées (cible « Équilibré »)
  if (champElig(b)) L[4] = champFor(b);
  return L;
}
function rivalsFor(b){ const L = drive(rivalsG(b)); if (st.roster.includes(b)) b.rvv = RIV_VER; return L; }
/* liste d'adversaires calculée EN TÂCHE DE FOND (tranches de 10 ms) : l'ancienne liste reste en place jusqu'à la fin, `rivalsBusy` sert à afficher un voile ; `done` est rappelé à la fin */
const RVBG = new WeakMap(), rivalsBusy = b => RVBG.has(b);
/* 27/12 : LISTE PROVISOIRE instantanée (demande : « on attend que tous les adversaires soient calculés ») : sans liste valide, 9 adversaires aux niveaux tirés autour du tien (aucune simulation), affichés tout de suite ; le calcul calibré les remplace en tâche de fond (b.rvDraft = 1 tant que c'est provisoire) */
const RIV_DRAFT = [0, 0, 1, 1, 2, 3, 4, 6, 9];
function rivalsDraft(b){ const nw = RIVR().at(-1), fi = nw && !wd()['f_' + nw] ? 1 : -1; return RIV_R.map((_, i) => { const race = i === fi ? nw : rivalRace(), o = Math.random; Math.random = seeded(hash('rvd' + b.name + ':' + i + ':' + (b.rc || 0))); try { return makeRival(clamp((b.lvl || 1) + (RIV_DRAFT[i] || 0), 1, RIV_MAXL), race, b.rc || 0); } finally { Math.random = o; } }); }
/* 27/12 : la liste n'est refaite que si ton cogneur a CHANGÉ (niveau, cartes, équipement, paliers : pwrKey, + rival juré) ; avant elle était recalculée de zéro (≈ 7-9 s de simulations) après CHAQUE combat, même sans rien de nouveau */
const rvSig = b => { try { return pwrKey(b) + '|' + (b.rc || 0) + '|' + (b.rj ? b.rj.w + ':' + b.rj.l + ':' + (b.rj.f && b.rj.f.lvl) : '') + '|' + RIVR().length + '|' + (champElig(b) ? 'C' : ''); } catch (_) { return null; } };
function rivalsBg(b, done){
  const sg = rvSig(b);
  if (sg && b.rvs === sg && rivalsOk(b) && !b.rvDraft && b.rvv === RIV_VER) { if (done) done(); return; }
  if (rivalsOk(b) && st.roster.includes(b) && b.rivals.filter(r => (r.lvl || 1) >= (b.lvl || 1)).length < 6) { try { b.rivals = rivalsDraft(b); b.rvDraft = 1; } catch (_) {} } /* 02/01 (retour du responsable : « je ne gagne qu'1 XP par adversaire ») : l'ancienne liste gardée pendant le recalcul est PÉRIMÉE après une montée de niveau (adversaires sous ton niveau : 0-1 XP) ; on la remplace tout de suite par une liste provisoire à ton niveau */
  if (rivalsOk(b) && st.roster.includes(b) && champElig(b) && !b.rivals.some(r => r && r.champ)) { try { b.rivals[4] = champFor(b); } catch (_) {} } /* 02/01 (simulation n°7 : champion jamais vu) : il prend sa place TOUT DE SUITE dans la liste en cours (avant : seulement après le recalcul complet de 7-13 s) */
  if (!rivalsOk(b) && st.roster.includes(b)) { try { b.rivals = rivalsDraft(b); b.rvDraft = 1; } catch (_) {} }
  const tok = {}, g = rivalsG(b, true); RVBG.set(b, tok);
  const step = () => { if (RVBG.get(b) !== tok) return;
    const t0 = performance.now(); let s;
    try { do { s = g.next(); } while (!s.done && performance.now() - t0 < 10); }
    catch (e) { console.error(e); RVBG.delete(b); try { if (!rivalsOk(b)) b.rivals = rivalsFor(b); } catch (_) {} if (done) done(); return; }
    if (s.done) { RVBG.delete(b); if (st.roster.includes(b)) { b.rivals = s.value; b.rvv = RIV_VER; b.rvs = rvSig(b); delete b.rvDraft; } if (done) done(); return; }
    setTimeout(step, 0); };
  setTimeout(step, 0);
}
/* liste prête : on redessine l'écran des adversaires si c'est ce cogneur qui est à l'écran */
const rvDone = b => { try { if (typeof me === 'function' && me() === b && typeof renderSide === 'function' && !busy) renderSide(); } catch (_) {} };
const rivalsOk = b => b.rivals && b.rivals.length >= RIV_R.length && b.rivals.every(r => r && r.sk);
function rivalsNow(b){ if (rivalsBusy(b) && !rivalsOk(b)) { RVBG.delete(b); b.rivals = rivalsFor(b); } } /* 19/12 : si l'ancienne liste est valide on la garde (le calcul en tâche de fond continue) : le calcul d'un trait gelait l'écran 1 à 5 s (jusqu'à 19 s mesurées à CPU ×4) */ /* un mode automatique a besoin de la liste tout de suite : calcul d'un trait */
// Évolutions d'armes : un objet resté dans un coffre (ancienne sauvegarde) est déverrouillé dans l'arbre à sa rareté et son niveau d'objet, sans perte ; les évolutions déjà portées sont inscrites au codex. Appelé à chaque chargement.
function evMigrate(b){
  const okK = k => SK[k] && SK[k].evo && SK[k].dmg && !SK[k].dup;
  if (b.evu) { const x = {}; if (typeof b.evu === 'object' && !Array.isArray(b.evu)) for (const k of Object.keys(b.evu)) { const v = b.evu[k]; if (okK(k) && v && Number.isFinite(+v.q) && Number.isFinite(+v.l)) x[k] = { q:clamp(Math.round(+v.q), 0, 4), l:clamp(Math.round(+v.l), 1, 999) }; } if (Object.keys(x).length) b.evu = x; else delete b.evu; }
  if (b.evp) { const x = {}; if (typeof b.evp === 'object' && !Array.isArray(b.evp)) for (const k of Object.keys(b.evp)) { const v = b.evp[k]; if (okK(k) && v && typeof v === 'object') x[k] = { lv:clamp(Math.round(+v.lv) || 1, 1, 99), wx:Math.max(0, Math.round(+v.wx) || 0), pu:Number.isFinite(+v.pu) && v.pu != null ? +v.pu : undefined }; } if (Object.keys(x).length) b.evp = x; else delete b.evp; }
  for (const k of ['lt', 'lp']) if (Array.isArray(b[k])) b[k] = b[k].filter(d => { if (!d || d.t !== 'w' || !d.e || !okK(wDup(d.e.id))) return true; const e = d.e, key = wDup(e.id);
    evUnlock(b, key, clamp(Math.round(+e.q) || 1, 0, 4), Math.max(1, Math.round(+e.l) || b.lvl || 1));
    if ((e.lv || 1) > 1 || e.wx || e.pu != null) { const cur = (b.evp && b.evp[key]) || {}; if (!((cur.lv || 1) >= (e.lv || 1))) b.evp = Object.assign({}, b.evp, { [key]:{ lv:e.lv || 1, wx:e.wx || 0, pu:e.pu } }); }
    return false; });
  if (b.sk) for (const a of b.sk) if (okK(wDup(a))) evUnlock(b, a, weQ(b, a), wIl(b, a));
}
function prep(b){
  if (isArc(b) && !b.sk.includes('e_orbe')) b.sk.unshift('e_orbe');
  if (b.noRg != null && !Number.isFinite(b.noRg)) b.noRg = 0;
  if (b.noRg) { if (b.noRg > Date.now() && b.fights < maxF(b)) b.ft = Date.now() - (b.ftp || 0); b.noRg = 0; b.ftp = 0; } // 16/12 : gel des jetons de l'Abîme supprimé : les gels en cours sont levés (la minuterie reprend où elle était)
  b.mag ??= eff(b).str; b.fights ??= maxF(b); b.streak ??= 0; b.best ??= b.lvl; b.pending ??= null; b.bonus ??= ''; b.heir ??= null; b.lvq ??= 0;
  if (b.pending && (!Array.isArray(b.pending) || !b.pending.length)) b.pending = null; /* QA-2 : une liste vide bloquait le cogneur à vie */
  if (Array.isArray(b.pending)) for (const o of b.pending) if (o && o.t === 'sk' && typeof SQS !== 'undefined' && SK[o.id] && SQS.has(o.id) && o.q != null && o.q < rarOf(o.id)) o.q = rarOf(o.id); /* offres déjà tirées avant v1.478 : jamais sous la rareté de la carte */
  b.xp = Math.round(b.xp*100)/100; b.lvq = clamp(Math.round(+b.lvq || 0), 0, 100); /* QA-3 : XP à 2 décimales (le butin de donjon est décimal), file de montées bornée */
  if (b.inDun && typeof b.inDun === 'object') { b.inDun.xp = clamp(Math.round(+b.inDun.xp || 0), 0, 1e6); b.inDun.r = clamp(Math.round(+b.inDun.r || 0), 0, 99); }
  evMigrate(b);
  for (const k of ['lt', 'lp']) if (b[k] != null) { b[k] = Array.isArray(b[k]) ? b[k].filter(lootValid).slice(0, LOOTMAX) : []; for (const d of b[k]) if (d.t === 'g') gearClean(d.it); if (!b[k].length) delete b[k]; }
  if (b.sh != null) { const v = Number.isFinite(+b.sh) ? clamp(Math.round(+b.sh), 0, 1e9) : 0; st.sh = clamp((st.sh || 0) + v, 0, 1e9); delete b.sh; } /* 27/12 : les éclats de forge sont une réserve du JOUEUR (st.sh) ; ceux des cogneurs y sont versés */
  if (b.cos != null) { b.cos = cosClean(b.cos); if (!b.cos || !Object.keys(b.cos.own).length) delete b.cos; }
  if (b.lp) lootPump(b); // un objet en attente entre dès qu'il y a de la place
  if (b.gf != null && (typeof b.gf !== 'object' || Array.isArray(b.gf))) delete b.gf;
  // sauvegardes d'avant la refonte : des cartes d'arme, d'équipement ou de statistique en attente sont retirées et retirées au sort (plus de telles cartes pour l'écurie)
  { const oldCard = o => o.t === 'st' || o.t === 'st2' || o.t === 'gear'; /* 14/12 : les cartes d'arme (nouvelle arme, rareté) reviennent pour l'écurie : on ne les retire plus */
    if (b.pending && b.pending.length > Math.max(3, st.cards || 3) && !b.pending.some(o => o && o.t === 'grk')) b.pending = b.pending.slice(0, Math.max(3, st.cards || 3));
    if (wlOn(b) && st.roster.includes(b) && Array.isArray(b.pending) && b.pending.some(o => o && (o.t === 'wq' || o.t === 'wev' || (o.t === 'sk' && SK[o.id] && isWpn(o.id))))) { b.pending = levelChoices(b, st.cards); b.sage = null; } /* armes en butin : une récompense de niveau en attente avec une carte d'arme est retirée au sort (plus de telles cartes) */
    if (b.pending && (!b.pending.every(o => o && (o.t === 'st' || o.t === 'st2' || o.t === 'gear' || SK[o.id])) || (st.roster.includes(b) && b.pending.some(oldCard)))) { b.pending = levelChoices(b, st.cards); b.sage = null; } }
  if (Number.isFinite(b.fights)) b.fights = clamp(Math.floor(b.fights), 0, maxF(b) + 1); else b.fights = maxF(b);
  if (b.ft != null && (!Number.isFinite(b.ft) || b.ft > Date.now() + regenH(b)*3600e3)) b.ft = Date.now();
  if (!b.rivals || b.rivals.length < RIV_R.length || b.rivals.some(r => !r || !r.sk)) b.rivals = rivalsFor(b);
  return b;
}
// MIGRATION v1.360 : le potentiel (usages cumulés) devient des blocs (0..3) ; niveau et XP en cours restent. On arrondit TOUJOURS au bloc supérieur : aucune stat n'est perdue (au pire quelques % de bonus).
// Absent = objet entièrement développé : inchangé. Le niveau d'effet (b.lv) n'est jamais touché : un objet déjà au niveau 3 n'attend plus qu'un bloc, un objet au niveau 1 gardera son niveau 1 jusqu'au prochain palier.
const blkOld = (id, u) => { if (u == null || !Number.isFinite(+u)) return undefined; const need = isWpn(id) ? 200 : isPet(id) ? 100 : 60; return +u <= 0 ? 0 : Math.min(BK, Math.ceil(3*Math.min(1, +u/need) - 1e-9)); };
function blkMig(x){
  if (x.bkv) return x;
  const map = (o, bad) => { if (!o || typeof o !== 'object' || Array.isArray(o)) return o; const r = {}; for (const k of Object.keys(o)) { const v = blkOld(k, o[k]); if (v !== undefined) r[k] = v; } return r; };
  const fix = f => { if (!f || typeof f !== 'object') return; let n = 0;
    for (const k of ['wp', 'wsp']) if (f[k]) { f[k] = map(f[k]); n++; }
    if (Array.isArray(f.kn)) for (const p of f.kn) if (p && p.pu != null) { const v = blkOld(p.id, p.pu); if (v === undefined) delete p.pu; else p.pu = v; }
    for (const k of ['lt', 'lp']) if (Array.isArray(f[k])) for (const d of f[k]) if (d && d.t === 'w' && d.e && d.e.pu != null) { const v = blkOld(d.e.id, d.e.pu); if (v === undefined) delete d.e.pu; else d.e.pu = v; }
    if (f.evp && typeof f.evp === 'object') for (const k of Object.keys(f.evp)) { const e = f.evp[k]; if (e && e.pu != null) { const v = blkOld(k, e.pu); if (v === undefined) delete e.pu; else e.pu = v; } }
    if (f.inFight && f.inFight.A) fix(f.inFight.A); };
  for (const f of x.roster || []) fix(f);
  x.bkv = 1; return x;
}
/* MIGRATION 19/12 : toutes les armes passent à 3 niveaux. Un niveau ancien n (sur N0 selon la rareté) devient ceil((n-1)/(N0-1)*2)+1 : les dégâts ne baissent jamais (le total au niveau 3 = l'ancien maximum, wSc) ; deux mains : l'étape intermédiaire (+50 % de la base) étant acquise dès le niveau 3, tout niveau ancien >= 3 devient 3. Le niveau n'est jamais sous le nombre de blocs acquis. L'XP du palier en cours est bornée. */
const wlvNew = (n, N0, two, bk) => { n = Math.max(1, Math.round(+n) || 1); let m = two ? (n >= 3 ? 3 : n) : (N0 <= 1 ? 1 : Math.min(3, Math.ceil((n - 1)/(N0 - 1)*2 - 1e-9) + 1)); return Math.max(m, Math.min(3, bk >= 2 ? bk : 1)); };
function wlvMig(x){
  if (x.nlv) return x;
  const fix = f => { if (!f || typeof f !== 'object') return; const w = f.sk || [];
    const N0 = (id, q) => SK[id].race ? (SK[id].two ? 6 : 3) : WMAXQ[Math.min(4, Math.max(0, q | 0))]*(SK[id].two ? 2 : 1);
    for (const id of w) { if (!SK[id] || !isWpn(id) || id === 'bouclier') continue;
      const ev = wEv(id), qS = f.wq && f.wq[id] != null ? f.wq[id] : (SK[id].rar || 0), qE = f.we && f.we[id] && f.we[id].q != null ? f.we[id].q : 1;
      const bk = f.wp && f.wp[id] != null ? Math.min(3, Math.round(+f.wp[id]) || 0) : 3, bks = f.wsp && f.wsp[id] != null ? Math.min(3, Math.round(+f.wsp[id]) || 0) : 3;
      if (f.lv && f.lv[id] != null) f.lv[id] = wlvNew(f.lv[id], N0(id, ev ? qE : qS), !!SK[id].two, bk);
      if (ev && f.wsl && f.wsl[id] != null) f.wsl[id] = wlvNew(f.wsl[id], N0(id, qS), !!SK[id].two, bks);
      for (const k of ['wx', 'wsx']) if (f[k] && f[k][id] != null && !(f[k][id] < 400)) f[k][id] = 399; }
    if (Array.isArray(f.ar)) for (const a of f.ar) if (a && a.id && SK[a.id] && isWpn(a.id) && a.lv != null) a.lv = wlvNew(a.lv, N0(a.id, a.wq != null ? a.wq : (a.q != null ? a.q : (SK[a.id].rar || 0))), !!SK[a.id].two, a.wp != null ? a.wp : (a.pu != null ? a.pu : 3));
    if (f.inFight && f.inFight.A) fix(f.inFight.A); };
  for (const f of x.roster || []) fix(f);
  x.nlv = 1; return x;
}
// Réparation d'une sauvegarde incomplète : on garde ce qui est lisible, on complète le reste
const gearValid = g => { if (!(!!g && typeof g === 'object' && typeof g.s === 'string' && !!GTYPES[g.s] && Number.isFinite(+g.q) && Number.isFinite(+g.l))) return false; if (g.g != null) { const o = g.g; if (typeof o !== 'object' || Array.isArray(o) || !Object.keys(o).length || !Object.keys(o).every(k => GST5.includes(k) && Number.isFinite(+o[k]) && o[k] >= 1 && o[k] <= (g.fx ? 5000 : 100))) delete g.g, delete g.np, delete g.fx; else g.np = clamp(Math.round(+g.np) || 1, 1, Object.keys(o).length); } return true; }; // pièce v2 : stats écrites dans la pièce (it.g) ; invalides, elles retombent sur l'ancien calcul
function repair(x){
  for (const k of ['roster','pantheon','legacy']) if (!Array.isArray(x[k])) x[k] = [];
  for (const k of ['stats','tips','ach','combos','got']) if (!x[k] || typeof x[k] !== 'object' || Array.isArray(x[k])) x[k] = {};
  if (x.ren != null && !(Number.isFinite(x.ren) && x.ren >= 0)) x.ren = null;
  x.roster = x.roster.filter(b => b && typeof b.name === 'string' && b.name.trim()).slice(0, 60);
  x.roster.forEach(b => { const n = b.name.replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); if (n && n !== b.name) b.name = n; }); /* 23/12 (audit) : nom importé nettoyé (plus de HTML dans un code de sauvegarde piégé) */
  for (const b of x.roster) {
    if (b.vo && typeof b.vo === 'object') { const o = {}; for (const L of [5, 10, 15]) if (['hp', 'str', 'agi', 'spd', 'mag'].includes(b.vo[L])) o[L] = b.vo[L]; b.vo = o; } else delete b.vo; /* 02/01 : voies de niveau */
    if (b.stp && typeof b.stp === 'object') { const T = Math.max(0, ((+b.lvl || 1) - 1)*STP.per); /* 01/01 : BUG (retour joueur : les points validés reviennent « à répartir » au rechargement) : la borne était restée à 2 points par niveau alors qu'il y en a 5 : toute répartition complète était jugée trop grande et EFFACÉE au chargement */ let n = 0; for (const k of ['hp', 'str', 'agi', 'spd', 'mag']) { b.stp[k] = Math.max(0, Math.min(T, Math.round(+b.stp[k] || 0))); n += b.stp[k]; } if (n > T) b.stp = {}; } else if (b.stp) delete b.stp; /* 31/12 : points de stats validés */
    delete b.__wl; /* marqueur de simulation (armes en butin) : jamais conservé */
    { const fist = Array.isArray(b.sk) && b.sk.includes('poings'); b.sk = Array.isArray(b.sk) ? [...new Set(b.sk.filter(id => SK[id]))] : []; if (fist && !b.sk.some(k => SK[k].k === 'Arme')) b.sk.push('poingam'); if (b.lv) delete b.lv.poings; } if (!b.sk.length) b.sk.push('epee');
    for (const [k, v] of [['lvl',1],['xp',0],['w',0],['l',0],['hp',60],['str',4],['agi',4],['spd',4]]) if (!Number.isFinite(b[k])) b[k] = v;
    b.lvl = clamp(Math.floor(b.lvl), 1, 999); b.xp = clamp(b.xp, 0, 1e6); for (const k of ['hp','agi','spd']) b[k] = clamp(Math.round(b[k]), 1, 9999); b.str = clamp(Math.round(b.str), 0, 9999); b.mag = clamp(Math.round(Number.isFinite(b.mag) ? b.mag : (Array.isArray(b.sk) ? eff(b).str : b.str)), 0, 9999);
    b.look = cleanLookCols(b.look, b.name); try { csDropCols(b.look); } catch (_) {}
    if (b.look.tint != null && !(Number.isFinite(+b.look.tint) && +b.look.tint > 0 && +b.look.tint < 360 && b.look.race)) delete b.look.tint; else if (b.look.tint != null) b.look.tint = Math.round(+b.look.tint);
    if (b.look.race && !(RACES[b.look.race] && RACES[b.look.race].ready)) { delete b.look.race; delete b.look.rv; } else if (b.look.race) b.look.rv = clamp(Math.round(+b.look.rv || 0), 0, 2);
    if (!b.lv || typeof b.lv !== 'object' || Array.isArray(b.lv)) b.lv = {};
    for (const k of Object.keys(b.lv)) { const n = Math.round(Number(b.lv[k])); if (!b.sk.includes(k) || !(n > 1)) delete b.lv[k]; else b.lv[k] = Math.min(isWpn(k) ? 10 : 3, n); }
    b.timb = cleanTimb(b.timb, b.sk); b.pevo = cleanPevo(b.pevo, b.sk); b.qevo = cleanQevo(b.qevo, b.sk); for (const fk of ['wx', 'wsl', 'wsx']) if (b[fk]) { const x2 = {}; for (const k of Object.keys(b[fk])) if (b.sk.includes(k) && Number(b[fk][k]) > 0) x2[k] = Math.round(b[fk][k]); if (Object.keys(x2).length) b[fk] = x2; else delete b[fk]; }
    if (b.pfu) { const x2 = {}; if (typeof b.pfu === 'object' && !Array.isArray(b.pfu)) for (const k of Object.keys(b.pfu)) if (b.sk.includes(k) && isPet(k) && Array.isArray(b.pfu[k])) { const fu = b.pfu[k].filter(v => petForms(k) && petForms(k)[v]); if (fu.length) x2[k] = fu; } if (Object.keys(x2).length) b.pfu = x2; else delete b.pfu; }
    if (b.dboost) { const x4 = {}; if (typeof b.dboost === 'object' && !Array.isArray(b.dboost)) for (const k of Object.keys(b.dboost)) if (b.sk.includes(k) && Number.isFinite(+b.dboost[k]) && b.dboost[k] >= 0 && b.dboost[k] <= 4) x4[k] = Math.round(b.dboost[k]); if (Object.keys(x4).length) b.dboost = x4; else delete b.dboost; }
    if (b.sq) { const x3 = {}; if (typeof b.sq === 'object' && !Array.isArray(b.sq)) for (const k of Object.keys(b.sq)) if (b.sk.includes(k) && SQS.has(k) || b.sk.includes(k) && sEv(k)) if (Number.isFinite(+b.sq[k]) && b.sq[k] >= 0 && b.sq[k] <= 4) x3[k] = Math.round(b.sq[k]); if (Object.keys(x3).length) b.sq = x3; else delete b.sq; }
    if (b.ssrc) { const x4 = {}; if (typeof b.ssrc === 'object' && !Array.isArray(b.ssrc)) for (const k of Object.keys(b.ssrc)) if (b.sk.some(e => SK[e] && SK[e].evo === k && sEv(e)) && Number.isFinite(+b.ssrc[k]) && b.ssrc[k] >= 0 && b.ssrc[k] <= 4) x4[k] = Math.round(b.ssrc[k]); if (Object.keys(x4).length) b.ssrc = x4; else delete b.ssrc; }
    if (b.pq) { const x2 = {}; if (typeof b.pq === 'object' && !Array.isArray(b.pq)) for (const k of Object.keys(b.pq)) if (b.sk.includes(k) && isPet(k) && Number.isFinite(+b.pq[k]) && b.pq[k] >= 0 && b.pq[k] <= 4) x2[k] = Math.round(b.pq[k]); if (Object.keys(x2).length) b.pq = x2; else delete b.pq; }
    if (b.wl) { const x2 = {}; if (typeof b.wl === 'object' && !Array.isArray(b.wl)) for (const k of Object.keys(b.wl)) if (b.sk.includes(k) && isWpn(k) && Number(b.wl[k]) >= 1) x2[k] = Math.min(999, Math.round(b.wl[k])); if (Object.keys(x2).length) b.wl = x2; else delete b.wl; } // niveau d'objet des armes portées : manquant = suit le niveau du cogneur jusqu'à sa prochaine montée de niveau (aucune perte pour les anciennes sauvegardes)
    for (const fk of ['wp', 'wsp']) if (b[fk]) { const x2 = {}; if (typeof b[fk] === 'object' && !Array.isArray(b[fk])) for (const k of Object.keys(b[fk])) if (b.sk.includes(k) && Number(b[fk][k]) >= 0) x2[k] = Math.min(999, Math.round(b[fk][k])); if (Object.keys(x2).length) b[fk] = x2; else delete b[fk]; }
    if (b.we) { const w2 = {}; for (const k of Object.keys(b.we)) { const e = b.we[k]; if (b.sk.includes(k) && SK[k] && SK[k].evo && e && Number.isFinite(e.q)) w2[k] = { q:clamp(Math.round(e.q), 0, 4), r:clamp(Number.isFinite(e.r) ? e.r : 0.5, 0, 1) }; } b.we = Object.keys(w2).length ? w2 : undefined; if (!b.we) delete b.we; } b.rk = cleanRk(b.rk, b.sk); b.kn = cleanKn(b.kn, b.sk); if (b.ar != null) { b.ar = hasHands(b) ? cleanAr(b.ar, b.sk).filter(x => okRace(raceOf(b), x.id) || SK[x.id].dun) : []; if (!b.ar.length) delete b.ar; }
    if (hasHands(b)) for (let g = 0; g < 20 && handsUsed(b) > 2; g++) { const w = weaponsEq(b).sort((x, y) => lvOf(b, x) - lvOf(b, y) || handsOf(x) - handsOf(y))[0]; if (!w) break; wStash(b, w); } // ancienne sauvegarde : trop d'armes pour deux mains, les moins hautes vont au râtelier
    for (const f of ['imb', 'pimb']) { if (!b[f] || typeof b[f] !== 'object') { delete b[f]; continue; } for (const k of Object.keys(b[f])) { const v = b[f][k]; if (!b.sk.includes(k) || !v || !Object.hasOwn(ELEM, v.e)) delete b[f][k]; else { v.l = clamp(Math.round(v.l) || 1, 1, 3); v.sl = clamp(Math.round(v.sl) || 1, 1, 3); } } }
    if (b.fus && typeof b.fus !== 'object') delete b.fus;
    if (b.rec != null && typeof b.rec !== 'string') b.rec = '';
    for (const k of ['hist','fh','tHist','troC']) if (b[k] != null) b[k] = Array.isArray(b[k]) ? b[k].filter(e => k === 'troC' ? e != null : e && typeof e === 'object') : [];
    if (b.lives != null && !Array.isArray(b.lives)) delete b.lives; else if (b.lives && b.lives.length > 40) b.lives = b.lives.slice(-40);
    if (b.gear != null) { if (typeof b.gear !== 'object' || Array.isArray(b.gear)) b.gear = {}; for (const k of Object.keys(b.gear)) { const g = b.gear[k]; if (!GSLOT[k] || !gearValid(g) || gtype(k) !== g.s) delete b.gear[k]; } }
    if (b.rivals != null && (!Array.isArray(b.rivals) || b.rivals.some(r => !r || typeof r !== 'object' || !r.look || !Array.isArray(r.sk)))) delete b.rivals;
    if (b.rivals) for (const r of b.rivals) { r.look = cleanLookCols(r.look, String(r.name || 'x')); fixHands(r); } // 16/12 : rivaux déjà tirés avec une arme à deux mains ET un bouclier (variantes non comptées) : le bouclier est retiré
  }
  x.gear = Array.isArray(x.gear) ? x.gear.filter(gearValid) : [];
  const wClean = (a, n) => Array.isArray(a) ? a.filter(w => w && typeof w.id === 'string' && SK[w.id] && (SK[w.id].dmg || sEv(w.id)) && Number.isFinite(+w.q)).map(w => ({ id:w.id, q:clamp(Math.round(w.q), 0, 4), r:0.5, l:Number.isFinite(+w.l) ? clamp(Math.round(+w.l), 1, 999) : undefined, lv:Number.isFinite(+w.lv) ? clamp(Math.round(+w.lv), 1, 10) : undefined, wx:Number.isFinite(+w.wx) ? Math.max(0, Math.round(+w.wx)) : undefined, pu:Number.isFinite(+w.pu) ? clamp(Math.round(+w.pu), 0, 999) : undefined, lk:w.lk ? 1 : undefined, u:w.u || '' })).slice(0, n) : [];
  // MIGRATION v1.351 : UN coffre par cogneur (b.lt, armes ET pièces). Sac (b.lt), coffre d'armes (wch), armes en attente (wpd) fusionnent ; le coffre d'équipement de l'écurie (x.gear), le reliquaire/coffre commun d'armes (x.wpn, x.wpnPend) vont au PREMIER cogneur. Rien n'est perdu : la capacité n'est pas appliquée à la migration.
  x.wpn = wClean([...(Array.isArray(x.wpn) ? x.wpn : []), ...(Array.isArray(x.wpnPend) ? x.wpnPend : [])], 5000); delete x.wpnPend; delete x.lootAuto;
  for (const f of x.roster) {
    const keep = Array.isArray(f.lt) ? f.lt.filter(d => d && ((d.t === 'g' && gearValid(d.it)) || (d.t === 'w' && d.e))).map(d => d.t === 'w' ? { t:'w', e:wClean([d.e], 1)[0] } : d).filter(d => d.t === 'g' || d.e) : [];
    const W = a => wClean(a, 5000).map(e => ({ t:'w', e }));
    f.lt = [...keep, ...W(f.wch), ...W(f.wpd)]; delete f.wch; delete f.wpd; if (!f.lt.length) delete f.lt;
  }
  if (x.roster.length && ((x.gear && x.gear.length) || x.wpn.length)) { const f = x.roster[0]; f.lt = [...(f.lt || []), ...x.wpn.map(e => ({ t:'w', e })), ...x.gear.map(it => ({ t:'g', it:gearClean(it) }))]; x.gear = []; x.wpn = []; }
  if (x.roster.length) { delete x.gear; delete x.wpn; }
  x.pantheon = x.pantheon.filter(h => h && typeof h.name === 'string' && Array.isArray(h.sk)).slice(-300);
  for (const h of x.pantheon) h.look = cleanLookCols(h.look, h.name);
  for (const h of x.pantheon) { h.date = typeof h.date === 'string' ? h.date : today(); h.best ??= h.lvl || 1; h.w ??= 0; h.l ??= 0; h.sk = h.sk.filter(id => SK[id]); }
  x.legacy = []; // héritage supprimé
  x.tickets = Number.isFinite(x.tickets) ? clamp(Math.floor(x.tickets), 0, MAXT) : 1;
  if (typeof x.day !== 'string') x.day = today();
  if (x.cards !== 3) x.cards = 2;
  blkMig(x);
  wlvMig(x);
  clvMig(x);
  if (WLOOT.on) for (const f of x.roster || []) { try { if (f.ar && f.ar.length && hasHands(f)) { f.lt = Array.isArray(f.lt) ? f.lt : []; const rest = []; for (const e of f.ar) { if (e && SK[e.id] && f.lt.length < LOOTCAP) f.lt.push({ t:'w', e }); else rest.push(e); } if (rest.length) f.ar = rest; else delete f.ar; } } catch (_) {} } /* armes en butin : le râtelier rejoint le coffre (inventaire visible, recyclable) */
  return x;
}
/* 30/12 MIGRATION des niveaux de cartes actives (CLV, éteint tant que CLV.on est faux : au 1er chargement après l'allumage). Une carte avec blocs/niveau d'effet de l'ancien modèle (effet = UPG[niveau] × (0,7 + 0,1×blocs)) reçoit le PLUS PETIT niveau de carte dont l'effet est au moins égal : aucune baisse ; jamais sous le niveau « par défaut » du cogneur ; borné par le max de sa rareté. L'XP en cours est remise à 0. Données invalides de b.cl / b.cx nettoyées à chaque chargement. */
function clvMig(x){
  if (typeof CLV === 'undefined' || !CLV.on) return x;
  const fix = f => { if (!f || typeof f !== 'object' || !Array.isArray(f.sk)) return;
    const clean = o => { const r = {}; if (o && typeof o === 'object' && !Array.isArray(o)) for (const k of Object.keys(o)) if (SK[k] && Number.isFinite(+o[k]) && +o[k] >= 0) r[k] = Math.min(999, +o[k]); return r; };
    f.cl = clean(f.cl); f.cx = clean(f.cx);
    { const cw = o => { const r = {}; if (o && typeof o === 'object' && !Array.isArray(o)) for (const k of Object.keys(o)) if (SK[k] && Number.isFinite(+o[k]) && +o[k] >= 0) r[k] = Math.min(999, +o[k]); return r; }; const cf = o => { const r = {}; if (o && typeof o === 'object' && !Array.isArray(o)) for (const k of Object.keys(o)) { const c = WCS[k] ? k : (SK[k] ? wcls(k) : null); if (c && Number.isFinite(+o[k]) && +o[k] >= 0) r[c] = Math.max(r[c] || 0, Math.min(999, +o[k])); } return r; }; f.wm = cf(f.wm); f.wmx = cf(f.wmx); } /* niveaux d'armes par type (30/12) */
    if (!x.clm) for (const id of f.sk) { if (!clvOk(id) || f.cl[id]) continue;
      const bk = f.wp && f.wp[id] != null ? Math.max(0, Math.min(BK, Math.round(+f.wp[id]) || 0)) : BK, L0 = Math.max(1, Math.min(UPG[id].length, Math.round(+(f.lv && f.lv[id]) || 1)));
      const old = UPG[id][L0 - 1]*(0.7 + 0.1*bk), per = (UPG[id][2] || 1.5)/1.5, M = clMax(f, id);
      let L = 1; while (L < M && (CLV.s0 + CLV.g*(L - 1))*per < old - 1e-9) L++;
      f.cl[id] = Math.max(L, clDef(f, id)); delete f.cx[id]; }
    if (f.inFight && f.inFight.A) fix(f.inFight.A); };
  for (const f of x.roster || []) fix(f);
  x.clm = 1; return x;
}
let saveFail = false, loadWarn = '';
const hasBak = () => { try { return !!localStorage.getItem(KEY + '-bak'); } catch (_) { return false; } };
// Confirmation d'une action définitive : le bouton devient « Annuler », la confirmation apparaît plus bas, inactive ~0,7 s, annulée seule après 5 s
function askSure(btn, label, run){
  if (btn._ask) return btn._ask();
  const t0 = btn.textContent, cf = document.createElement('button'); cf.type = 'button'; cf.className = 'danger sure'; cf.textContent = label; cf.disabled = true;
  const T1 = setTimeout(() => { cf.disabled = false; }, 700), off = () => { clearTimeout(T1); clearTimeout(T2); cf.remove(); btn.textContent = t0; btn._ask = null; }, T2 = setTimeout(off, 5000);
  btn._ask = off; cf.addEventListener('click', () => { if (cf.disabled) return; off(); run(); });
  btn.textContent = 'Annuler'; btn.after(cf);
}
