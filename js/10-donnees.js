const de = n => /^[aeiouyhàâäéèêëîïôöùûüœæ]/i.test(String(n || '')) ? 'd’' : 'de '; /* élision : « d’Octoon », « de Ruka » */
// ================== DONNÉES ==================
// Rareté : chaque récompense a un poids (w), équilibrage propre au jeu. Plus il est petit, plus elle est rare.
const RAR = [
  { n:'Commun', c:'#c9bcc4' },
  { n:'Peu commun', c:'#5fd068' },
  { n:'Rare', c:'#4ea8ff' },
  { n:'Épique', c:'#c77dff' },
  { n:'Légendaire', c:'#ffb020' },
];
// Point 20 : nom d'ARME selon sa rareté (qualité) ; sans accord de genre. Les armes à nom propre (évolutions, armes uniques) gardent leur nom.
const WQL = ['de base', 'de bonne facture', 'de maître', 'de champion', 'des dieux'];
const wDyn = id => { const r = SK[id] && SK[id].dup || id; return !!SK[r] && SK[r].k === 'Arme' && !SK[r].evo && (!SK[r].race || SK[r].race === 'humain') && (/^[a-z]+$/.test(r) || /^[gx]_humain_w\d/.test(r)); }; // armes de base et armes générées de l'humain
const wN = (id, q) => { const v = SK[id]; if (!v) return ''; const r = v.dup || id; if (!wDyn(r)) return v.n.replace(' (2)', ''); const st = SK[r].wst || SK[r].n; if (q == null) q = /^[gx]_/.test(r) ? rarOf(r) : null; return q == null ? st : `${st} ${WQL[Math.max(0, Math.min(4, q | 0))]}`; };
const dDe = n => /^[AEIOUÉÈÊÀÂHaeiouéèêàâh]/.test(n) ? 'd’' + n : 'de ' + n; // élision : « d’Espadon », « de Cognée »
const wQs = (id, q) => { const v = SK[id]; return v && !wDyn(v.dup || id) && v.evo && q != null ? WQL[Math.max(0, Math.min(4, q | 0))] : ''; }; // sous-titre des évolutions : le nom d'évolution prime, la rareté suit
const rarOf = id => { if (SK[id].rar != null) return SK[id].rar; const w = SK[id].w; return w >= 30 ? 0 : w >= 10 ? 1 : w >= 3 ? 2 : w >= 1 ? 3 : 4; };
const SK = {
  // Sorts
  feu:     { n:'Boule de feu', k:'Sort', w:32, c:'#ff7a2f', d:'Lance une boule de feu qui enflamme l’adversaire pendant 3 tours. Les brûlures s’additionnent (jusqu’à ×3).' },
  givre:   { n:'Souffle de givre', k:'Sort', w:28, c:'#7fd3ff', d:'Projette des éclats de glace. 60 % de chance de geler : l’adversaire perd son tour.' },
  eclair:  { n:'Éclair', k:'Sort', w:30, c:'#ffe66b', d:'La foudre tombe sur l’adversaire. Gros dégâts.' },
  poison:  { n:'Nuage toxique', k:'Sort', w:13, c:'#9be15d', d:'Un nuage vert empoisonne l’adversaire pendant 4 tours. Les poisons s’additionnent (jusqu’à ×3).' },
  tornade: { n:'Tornade', k:'Sort', w:6, c:'#cfe8ef', d:'Un tourbillon frappe l’adversaire et malmène ses animaux.' },
  temps:   { n:'Arrêt du temps', k:'Sort', w:2.5, c:'#9fb8ff', d:'Une fois par combat, fige l’adversaire 2 à 3 tours. Épique et plus : le temps le ronge (7 % de sa vie par tour).' },
  meteore: { n:'Météore', k:'Sort', w:3, c:'#ff4d2e', d:'Une fois par combat, un rocher en feu : énormes dégâts, brûlure. Épique et plus : magma pendant 3 tours.' },
  // Techniques
  bond:    { n:'Bond écrasant', k:'Technique', w:22, c:'#ff8a8a', d:'Saute très haut et retombe sur l’adversaire : dégâts ×2,6 et 8 % de ta vie en armure.' },
  rafale:  { n:'Rafale', k:'Technique', w:19, c:'#ff8a8a', d:'Enchaîne trois coups rapides. Armes légères seulement (une main, ou Poing américain). Avec deux armes, un coup de plus : elles frappent chacune leur tour.' },
  filet:   { n:'Filet', k:'Technique', w:8, c:'#e0b27a', d:'Lance un filet : l’adversaire passe 2 tours (3 au niveau 3).' },
  potion:  { n:'Potion', k:'Technique', w:9, c:'#7dff9a', d:'Une fois par combat, sous 50 % de vie : rend 50 % de vie (80 % au niv. 3), purge brûlure et poison, sans perdre son tour. Épique+ : bouclier 3 tours.' },
  bombe:   { n:'Bombe', k:'Technique', w:7, c:'#ff8a8a', d:'Lance une bombe : dégâts impossibles à bloquer, qui touchent aussi les animaux.' },
  cri:     { n:'Cri de guerre', k:'Technique', w:12, c:'#ff8a8a', d:'Une fois par combat, pousse un cri terrible : l’adversaire et ses animaux frappent 30 % moins fort jusqu’à la fin du combat. Récompense de maître.' },
  chaparde:{ n:'Chapardage', k:'Technique', w:4, c:'#e0b27a', d:'Une fois par combat, arrache l’arme de l’adversaire, l’en frappe, puis la lui jette : deux coups imparables. Il la récupère ensuite.' },
  ombre:   { n:'Frappe de l’ombre', k:'Technique', w:2, c:'#b07dff', d:'Disparaît et surgit dans le dos de l’adversaire : coup critique garanti, impossible à esquiver.' },
  // Passifs
  pierre:  { n:'Peau de pierre', k:'Passif', w:28, c:'#f2b33d', d:'Tu subis 17 % de dégâts en moins.' },
  acro:    { n:'Acrobate', k:'Passif', w:18, c:'#f2b33d', d:'+30 % de chance d’esquiver.' },
  rage:    { n:'Rage', k:'Passif', w:13, c:'#f2b33d', d:'+80 % de dégâts quand il te reste moins de 40 % de vie.' },
  contre:  { n:'Riposte', k:'Passif', w:12, c:'#f2b33d', d:'80 % de chance de riposter quand on te frappe.' },
  bouclier:{ n:'Bouclier', k:'Passif', w:11, c:'#f2b33d', d:'Pare des coups (−25 % de dégâts reçus d’une arme à 2 mains). Un coup de bouclier peut suivre le tien : dégâts, étourdit.' },
  epines:  { n:'Épines', k:'Passif', w:14, rar:1, c:'#9bd36a', d:'Renvoie 50 % des dégâts de chaque coup reçu au corps à corps.' },
  hargne:  { n:'Hargne', k:'Passif', w:18, rar:0, c:'#f2b33d', d:'+20 % de dégâts sur tous tes coups.' },
  ph_cicatri: { n:'Cicatrisation', k:'Passif', w:16, rar:0, c:'#f2b33d', d:'Sous 50 % de vie, tu récupères 10 % de ta vie à chaque tour.' },
  ph_reconfort:{ n:'Réconfort', k:'Passif', w:14, rar:1, c:'#7dff9a', d:'Chaque fois que tu esquives ou pares un coup, tu récupères 25 % de ta vie.' },
  ph_encaisse: { n:'Encaissement', k:'Passif', w:12, rar:1, c:'#e8a05a', d:'Chaque coup encaissé te rend 8 % de ta vie maximale.' },
  ph_siphon: { n:'Siphon', k:'Passif', w:10, rar:2, c:'#7fe0b0', d:'Tes sorts te rendent 15 % des dégâts qu’ils infligent, en vie.' },
  ph_triomphe: { n:'Ivresse du triomphe', k:'Passif', w:8, rar:2, c:'#ff9ab0', d:'Chaque coup critique te rend 30 % de ta vie.' },
  souffle: { n:'Bon souffle', k:'Passif', w:16, rar:0, c:'#f2b33d', d:'Tu récupères 7 % de ta vie maximale à chaque tour.' },
  aiguise: { n:'Œil aiguisé', k:'Passif', w:16, rar:0, c:'#f2b33d', d:'+50 % de chance de coup critique.' },
  vampire: { n:'Vampirisme', k:'Passif', w:8, c:'#f2b33d', d:'Tu récupères 25 % des dégâts que tu infliges.' },
  maitre:  { n:'Fine lame', k:'Passif', w:9, c:'#f2b33d', d:'Le bonus de dégâts des armes augmente fortement (×2,6 au niveau 1, jusqu’à ×3,8).' },
  regen:   { n:'Régénération', k:'Passif', w:2.5, c:'#7dff9a', d:'Réserve de 12 jetons au lieu de 10, et un jeton revient toutes les 1 h 30 au lieu de 2 h : 16 combats par jour au lieu de 12.' },
  premier: { n:'Coup d’avance', k:'Passif', w:7, c:'#f2b33d', d:'Ouvre toujours le combat : son premier coup part avant celui de l’adversaire.' },
  pyro:    { n:'Pyromane', k:'Passif', w:5, c:'#f2b33d', d:'Tes coups au corps à corps enflamment l’adversaire plus d’une fois sur trois.' },
  sang:    { n:'Soif de sang', k:'Passif', w:4, c:'#ff5a5a', d:'+20 % de chance de coup critique, et chaque critique te soigne de 30 % de ta vie. Récompense de maître.' },
  second:  { n:'Second souffle', k:'Passif', w:3.5, c:'#7dff9a', d:'Une fois par combat, sous 30 % de vie : +20 % de vie, purge brûlure et poison. Récompense de maître.' },
  brise:   { n:'Brise-garde', k:'Passif', w:1.3, c:'#f2b33d', d:'Tes coups ne peuvent pas être bloqués, ignorent la Peau de pierre et font 3 % de dégâts en plus. Récompense de maître.' },
  phenix:  { n:'Phénix', k:'Passif', w:0.35, c:'#ffb020', d:'Une fois par combat, renaît de ses cendres avec 12 % de vie, mais étourdi un tour.' },
  // Boosters (très courants, mais on en cumule difficilement plusieurs)
  hercule: { n:'Force de taureau', k:'Booster', w:55, c:'#ff5a5a', d:'Force ×1,7 (au moins +2).' },
  arcane:  { n:'Savoir arcanique', k:'Booster', w:55, c:'#b57bff', d:'Magie ×1,5 (au moins +2). Les sorts, brûlures et poisons en profitent.' },
  felin:   { n:'Souplesse d’anguille', k:'Booster', w:50, c:'#7fd3ff', d:'Agilité ×1,5 (au moins +2).' },
  vif:     { n:'Pieds légers', k:'Booster', w:50, c:'#ffe66b', d:'Vitesse ×1,5 (au moins +2).' },
  gaillard:{ n:'Gaillard', k:'Booster', w:40, c:'#e8a05a', d:'Force ×1,35 (au moins +2) et Vie ×1,2 (au moins +6).' },
  colosse: { n:'Colosse', k:'Booster', w:45, c:'#5fd068', d:'Vie ×1,33 (au moins +10).' },
  immortel:{ n:'Tête de mule', k:'Booster', w:0.2, c:'#ffb020', d:'Vie ×2,2, mais vitesse −30 % et force, agilité −10 %.' },
  // Armes
  epee:    { n:'Épée', k:'Arme', w:90, c:'#d8dde6', dmg:8, tempo:1, crit:0.05, d:'Équilibrée : +5 % de critiques.' },
  dague:   { n:'Dague', k:'Arme', rg:1, w:75, c:'#d8dde6', dmg:4, tempo:0.75, d:'Frappe très souvent. Indispensable aux rafales.' },
  baton:   { n:'Bâton', k:'Arme', two:true, w:65, c:'#d8dde6', dmg:3.5, tempo:0.9, parry:0.12, d:'Deux mains : arme de Magie, pas de corps à corps : son coup de base lance un petit projectile élémentaire (+12 % de parade).' },
  lance:   { n:'Lance', k:'Arme', two:true, w:45, c:'#d8dde6', dmg:6, tempo:1.4, reach:true, d:'Frappe de loin, sans riposte. Deux mains : un seul coup, ×1,8.' },
  gourdin: { n:'Gourdin', k:'Arme', two:true, w:20, c:'#d8dde6', dmg:8, tempo:1.05, stun:0.1, d:'Deux mains : un seul coup, mais ×1,8 plus fort, et 10 % de chance d’étourdir.' },
  fleau:   { n:'Fléau', k:'Arme', w:15, c:'#d8dde6', dmg:7.5, tempo:1.1, pierce:true, d:'La boule hérissée passe par-dessus les boucliers : ses coups ne peuvent pas être bloqués.' },
  boomerang:{ n:'Boomerang', k:'Arme', w:12, c:'#d8dde6', dmg:7, tempo:0.9, thr:true, d:'Se lance à distance et revient : pas de riposte possible.' },
  trident: { n:'Trident', k:'Arme', two:true, w:12, c:'#d8dde6', dmg:6, tempo:1, reach:true, acc:0.1, d:'Frappe de loin, et ses coups sont plus durs à esquiver (−10 %). Deux mains : un seul coup, ×1,8 plus fort.' },
  shuriken:{ n:'Shuriken', k:'Arme', w:9, c:'#d8dde6', dmg:5, tempo:0.85, thr:true, d:'Se lance à distance : pas de riposte possible.' },
  marteau: { n:'Marteau', k:'Arme', two:true, w:6, c:'#d8dde6', dmg:7.5, tempo:1.1, stun:0.1, d:'Deux mains : un seul coup, mais ×1,8 plus fort, et 10 % de chance d’étourdir.' },
  hache:   { n:'Hache', k:'Arme', two:true, w:4, c:'#d8dde6', dmg:7, tempo:1.05, d:'Énormes coups : à deux mains, un seul coup mais ×1,8 plus fort.' },
  poingam: { n:'Poing américain', k:'Arme', two:true, rg:1, w:14, c:'#d8dde6', dmg:5, tempo:0.9, crit:0.04, d:'Une paire de poings ferrés : la carte équipe les deux mains (pas de mélange avec une autre arme) et chaque poing frappe à son tour. Compatible avec la Rafale. +4 % de critiques.' },
  fouet:   { n:'Fouet', k:'Arme', w:2.5, c:'#d8dde6', dmg:7, tempo:1, reach:true, crit:0.1, d:'Claque de loin, +10 % de critiques.' },
  hallebarde:{ n:'Hallebarde', k:'Arme', two:true, w:1.5, c:'#d8dde6', dmg:10, tempo:1.2, reach:true, d:'Frappe de loin, coups dévastateurs : à deux mains, un seul coup mais ×1,8 plus fort.' },
  espadon: { n:'Espadon', k:'Arme', two:true, w:14, c:'#d8dde6', dmg:9, tempo:1.2, crit:0.05, d:'Une immense lame à deux mains : un seul coup, mais ×1,8 plus fort, et +5 % de critiques. Occupe les deux mains.' },
  arc:     { n:'Arc', k:'Arme', two:true, w:22, c:'#d8dde6', dmg:7, tempo:1.05, thr:true, crit:0.06, d:'Tire de loin : pas de riposte possible, +6 % de critiques. Occupe les deux mains : un seul tir, ×1,8 plus fort.' },
  /* 30/12 : armes neuves pour égaliser les familles (5/6 par famille) ; famille dans WCX */
  cimeterre:{ n:'Cimeterre', k:'Arme', w:8, c:'#d8dde6', dmg:8.5, tempo:1, crit:0.07, d:'Lame courbe : +7 % de critiques.' },
  serpe:   { n:'Serpe', k:'Arme', w:8, c:'#d8dde6', dmg:6.5, tempo:0.85, crit:0.1, d:'Courte et rapide : +10 % de critiques.' },
  pertuisane:{ n:'Pertuisane', k:'Arme', two:true, w:6, c:'#d8dde6', dmg:9, tempo:1.3, reach:true, crit:0.05, d:'Frappe de loin, sans riposte. Deux mains : un seul coup, ×1,8 plus fort, +5 % de critiques.' },
  sagaie:  { n:'Sagaie', k:'Arme', w:8, c:'#d8dde6', dmg:5.5, tempo:0.95, reach:true, d:'Frappe de loin, sans riposte, d’une seule main.' },
  esponton:{ n:'Esponton', k:'Arme', two:true, w:6, c:'#d8dde6', dmg:8, tempo:1.1, reach:true, acc:0.08, d:'Frappe de loin, plus dur à esquiver (−8 %). Deux mains : un seul coup, ×1,8 plus fort.' },
  /* 31/12 : lames légères (famille lg, stat Vitesse) et armes à UNE main manquantes : masse d'armes (contondante, Force), javeline (perforante, Force), baguette (Magie, souple/spéciale) */
  stylet:  { n:'Stylet', k:'Arme', w:8, c:'#d8dde6', dmg:3.5, tempo:0.7, crit:0.12, d:'Fine et très rapide : +12 % de critiques.' },
  kriss:   { n:'Kriss', k:'Arme', w:6, c:'#d8dde6', dmg:4.5, tempo:0.8, crit:0.08, d:'Lame ondulée : +8 % de critiques.' },
  massarm: { n:'Masse d’armes', k:'Arme', w:8, c:'#d8dde6', dmg:6.5, tempo:1.1, stun:0.1, d:'Une main : 10 % de chances d’étourdir.' },
  javeline:{ n:'Javeline', k:'Arme', w:8, c:'#d8dde6', dmg:6, tempo:1, d:'Courte lance d’une main : coup net et solide.' },
  baguette:{ n:'Baguette', k:'Arme', w:8, c:'#d8dde6', dmg:2.5, tempo:0.9, d:'Une main : arme de Magie, son coup de base lance un petit projectile élémentaire ; laisse la main libre pour un bouclier.' },
  fronde:  { n:'Fronde', k:'Arme', w:8, c:'#d8dde6', dmg:4.5, tempo:0.8, thr:true, d:'Lance des pierres de loin : pas de riposte possible.' },
  sarbacane:{ n:'Sarbacane', k:'Arme', w:8, c:'#d8dde6', dmg:3.5, tempo:0.7, thr:true, crit:0.15, d:'Fléchettes de loin, +15 % de critiques : pas de riposte.' },
  couteaux:{ n:'Couteaux de lancer', k:'Arme', w:8, c:'#d8dde6', dmg:5.5, tempo:0.85, thr:true, crit:0.05, d:'Se lancent à distance, +5 % de critiques : pas de riposte.' },
  nunchaku:{ n:'Nunchaku', k:'Arme', w:8, c:'#d8dde6', dmg:6, tempo:0.8, crit:0.08, d:'Deux bâtons liés, vifs : +8 % de critiques.' },
  kusarigama:{ n:'Kusarigama', k:'Arme', w:6, c:'#d8dde6', dmg:7, tempo:1, reach:true, pierce:true, d:'Faucille à chaîne : frappe de loin et passe par-dessus les boucliers.' },
  cravache:{ n:'Cravache', k:'Arme', w:8, c:'#d8dde6', dmg:4, tempo:0.65, crit:0.15, d:'Cingle très vite : +15 % de critiques.' },
  lasso:   { n:'Chaîne à crochets', k:'Arme', w:6, c:'#d8dde6', dmg:7, tempo:0.75, reach:true, acc:0.1, d:'Une chaîne lestée d’un grappin à trois crochets : frappe de loin et déchire.' },
  poele:   { n:'Cloche de vache', k:'Arme', w:0.5, c:'#e8c35a', dmg:5, tempo:1.1, stun:0.3, d:'30 % de chance d’étourdir. DONG.' },
  poireau: { n:'Poulet en caoutchouc', k:'Arme', w:0.5, c:'#ffd84a', dmg:2, tempo:0.8, crit:0.4, d:'+40 % de critiques. COUIC !' },
  // Animaux
  chat:    { n:'Chat', k:'Animal', w:32, c:'#e0a050', pet:{ hp:8, dmg:2, agi:9, spd:7 }, d:'Un chat de gouttière, vif et griffu.' },
  biche:   { n:'Biche', k:'Animal', w:3, c:'#c79a63', pet:{ hp:16, dmg:2, agi:7, spd:5 }, d:'Une biche gracieuse qui veille sur toi.' },
  u_titan:   { n:'Frappe du titan', k:'Ultime', ult:true, w:3, c:'#ffb36b', d:'Un coup colossal : il ne peut être ni esquivé ni paré, et il est toujours critique, étourdit souvent.' },
  u_tempete: { n:'Tempête d’armes', k:'Ultime', ult:true, w:3, c:'#9fd8ff', d:'5 coups enchaînés à toute vitesse.' },
  u_jugement:{ n:'Éclair du jugement', k:'Ultime', ult:true, w:1.2, c:'#ffe66b', d:'Un éclair dévastateur qui étourdit l’adversaire.' },
  u_pluie:   { n:'Pluie de météores', k:'Ultime', ult:true, w:1.2, c:'#ff8a4a', d:'Le ciel s’abat sur l’adversaire : gros dégâts, brûlure, étourdit souvent.' },
  u_phenix:  { n:'Souffle du phénix', k:'Ultime', ult:true, w:1.2, c:'#ff7a3c', d:'Tu te soignes de 14 % de ta vie et tu embrases l’adversaire.' },
  u_mur:     { n:'Mur de fer', k:'Ultime', ult:true, w:3, c:'#b8c4d2', d:'Pendant 2 tours, tu subis 40 % de dégâts en moins.' },
  syn2:      { n:'Lien de meute', k:'Animal', w:2, rar:3, syn:2, c:'#5fd068', d:'Avec 2 familiers ou plus : chaque familier gagne +12 % de PV et de dégâts par autre familier actif (jusqu’à +24 %).' },
  syn3:      { n:'Hurlement du chef', k:'Animal', w:0.5, rar:4, syn:3, c:'#f2b33d', d:'Avec 3 familiers actifs : tous tes familiers gagnent +25 % de PV et de dégâts.' },
  u_meute:   { n:'Charge de la meute', k:'Ultime', ult:true, w:1.2, c:'#d79a5a', needPet:true, d:'Tous tes animaux attaquent deux fois de suite.' },
  u_zero:    { n:'Zéro absolu', k:'Ultime', ult:true, w:1.2, c:'#7fd3ff', d:'Dégâts de givre : l’adversaire est gelé (et figé plus longtemps aux niveaux supérieurs).' },
  u_fureur:  { n:'Fureur sanguinaire', k:'Ultime', ult:true, w:3, c:'#ff5a5a', d:'6 tours : dégâts +60 % et 30 % de vol de vie.' },
  u_sang:    { n:'Marée de sang', k:'Ultime', ult:true, w:0.4, c:'#d4304a', d:'Un coup immense qui te rend toute la vie qu’il inflige.' },
  chien:   { n:'Chien', k:'Animal', w:18, c:'#d79a5a', pet:{ hp:14, dmg:3, agi:5, spd:5 }, d:'Un chien fidèle qui mord tes adversaires.' },
  chien2:  { n:'Bouc', k:'Animal', w:9, c:'#d7c9a5', pet:{ hp:22, dmg:4, agi:3, spd:4 }, d:'Un bouc têtu qui charge à coups de cornes.' },
  chien3:  { n:'Renard', k:'Animal', w:4, c:'#e08a3c', pet:{ hp:12, dmg:4, agi:11, spd:8 }, d:'Un renard rusé, très dur à toucher.' },
  panthere:{ n:'Loup', k:'Animal', w:1.2, c:'#9aa3ad', pet:{ hp:24, dmg:6, agi:8, spd:7 }, d:'Un loup rapide et mordant.' },
  ours:    { n:'Sanglier', k:'Animal', w:1, c:'#8a5a3c', pet:{ hp:46, dmg:8, agi:2, spd:3 }, d:'Un sanglier massif qui encaisse et renverse.' },
  grizzly: { n:'Ours', k:'Animal', w:0.4, c:'#6b4a32', pet:{ hp:80, dmg:12, agi:2, spd:3 }, d:'Un ours énorme : il encaisse tout et frappe comme un mur.' },
};
Object.setPrototypeOf(SK, null); // « constructor », « __proto__ » ne sont pas des compétences
// ---------- Techniques d'arme (humain) : une famille de techniques par type d'arme ----------
// Proposées au niveau seulement si le cogneur porte (équipée) une arme de la famille ; actives en combat seulement tant qu'une telle arme est en main (non volée).
// Même modèle que bond / ombre : rangs 1 à 3 (UPG), blocs de +10 % (DMGSP), XP d'usage (USE_IDS), évolutions (TECHEV : forme 10, affinage 30, élément 50, signature 70, apex 90).
// ef : effet principal (bleed saignement · pierce ignore la garde · vuln armure fendue · exe exécution · sure imparable · pois poison · stun étourdissement · weak affaiblit · bas coup bas · ghost esquive · thru traverse · knock repousse)
// fa / fb : les deux formes du rang 1 (dm = dégâts du coup, ef = force de l'effet principal) ; ap : apex (un second coup à moitié de puissance).
const WTFAM = { epee:'epee', espadon:'epee', d_geolier:'epee', d_lame:'epee', hache:'hache', hallebarde:'hache', d_hache:'hache', arc:'arc', marteau:'marteau', gourdin:'marteau', d_masse:'marteau', dague:'dague', d_jumelles:'dague', lance:'lance', trident:'lance', d_pique:'lance' };
const WTGEN = { 'Glaive':'epee', 'Poignard':'dague', 'Épieu':'lance', 'Harpon':'lance', 'Masse':'marteau', 'Cognée':'hache' }; // armes générées de l'humain (butin, donjons) : rattachées à leur type d'après leur nom
/* 30/12 : FAMILLES D'ARMES (5) — tr tranchantes, co contondantes, pe perforantes (hast), di à distance, sp souples et spéciales. Les techniques d'arme, les compétences martiales et le niveau d'arme (maîtrise) s'appliquent à la FAMILLE, plus à une arme précise ; WT[id].fam (épée, hache…) reste la « sous-famille » d'origine, rattachée à sa famille par WCM. */
const WCS = { lg:'lame légère', tr:'arme tranchante', co:'arme contondante', pe:'arme perforante', di:'arme à distance', sp:'arme souple ou spéciale' }, WCN = { lg:'une lame légère', tr:'une arme tranchante', co:'une arme contondante', pe:'une arme perforante', di:'une arme à distance', sp:'une arme souple ou spéciale' }, WCP = { lg:'lames légères', tr:'tranchantes', co:'contondantes', pe:'perforantes', di:'à distance', sp:'souples et spéciales' }, WCI = { lg:'🗡️', tr:'⚔️', co:'🔨', pe:'🔱', di:'🏹', sp:'⛓️' };
const WCM = { lg:'lg', epee:'tr', dague:'lg', hache:'tr', marteau:'co', lance:'pe', arc:'di', tr:'tr', co:'co', pe:'pe', di:'di', sp:'sp' }; /* sous-famille ou famille -> famille (WT[id].fam est désormais une famille) */
const WTFN = Object.assign({}, WCN), WTFS = Object.assign({}, WCS); for (const k in WCM) { WTFN[k] = WCN[WCM[k]]; WTFS[k] = WCS[WCM[k]]; }
const WTAP = 'Un second coup suit, à moitié de puissance, avec le même effet.';
const WT = {
  taillade:{ fam:'tr', n:'Taillade', ico:'🔪', c:'#f0a0a0', w:34, rar:1, u:[1.1, 1.3, 1.5], ef:'bleed', d:'Large entaille : le coup fait saigner l’adversaire pendant 3 tours.', lv:'saignement',
    fa:{ n:'profonde', t:'Le saignement est 70 % plus fort.', ef:1.7 }, fb:{ n:'éclair', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Entaille jumelle' },
  estoc:{ fam:'pe', n:'Estoc', ico:'🤺', c:'#c8d4e8', w:15, rar:2, u:[1.15, 1.35, 1.55], ef:'pierce', ef2:'bleed', d:'Pointe tendue : le coup ignore parade, blocage et Peau de pierre, et crit bien plus souvent (+25 %). Fait aussi saigner.', lv:'ignore la garde',
    fa:{ n:'perforant', t:'Critiques bien plus fréquents (+40 %).', ef:1.6 }, fb:{ n:'fulgurant', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Estoc jumeau' },
  fendre:{ fam:'co', n:'Fendre', ico:'🪓', c:'#ffb070', w:34, rar:1, u:[1.9, 2.2, 2.5], ef:'vuln', ef2:'guard', d:'Coup brutal : l’armure de l’adversaire se fend, il subit +25 % de dégâts pendant 2 tours. Tu gagnes aussi de l’armure (10 % de ta vie max).', lv:'armure fendue',
    fa:{ n:'écrasant', t:'Armure fendue : +40 % de dégâts subis.', ef:1.6 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Fente jumelle' },
  bourreau:{ fam:'tr', n:'Bourreau', ico:'⚰️', c:'#d86a5a', w:15, rar:2, u:[1.5, 1.75, 2], ef:'exe', thr:0.6, xm:2.2, ef2:'drain', d:'Coup d’exécution : dégâts ×2,2 sur un adversaire sous 60 % de vie. Tu te soignes de 45 % des dégâts.', lv:'×2,2 sous 60 % de vie',
    fa:{ n:'implacable', t:'Dégâts du coup +25 %.', dm:1.25 }, fb:{ n:'précoce', t:'Frappe dès 75 % de vie adverse.', ef:1.25 }, ap:'Second verdict' },
  tirvise:{ fam:'di', n:'Tir visé', ico:'🎯', c:'#9fe0a8', w:34, rar:1, u:[1.4, 1.65, 1.9], ef:'sure', d:'Projectile visé : impossible à esquiver ou parer, et +30 % de chance de critique.', lv:'imparable',
    fa:{ n:'précis', t:'Critiques bien plus fréquents (+45 %).', ef:1.5 }, fb:{ n:'puissant', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Seconde flèche' },
  fleche:{ fam:'di', n:'Projectile empoisonnée', ico:'🐍', c:'#9be15d', w:15, rar:2, u:[1.2, 1.4, 1.6], ef:'pois', d:'Projectile enduit : le coup empoisonne l’adversaire pendant 4 tours.', lv:'poison',
    fa:{ n:'virulente', t:'Poison 60 % plus fort.', ef:1.6 }, fb:{ n:'lourde', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Flèche jumelle' },
  fracas:{ fam:'co', n:'Fracas', ico:'🔨', c:'#ffd070', w:34, rar:1, u:[1.35, 1.6, 1.85], ef:'stun', d:'Coup fracassant : 50 % de chance d’étourdir l’adversaire.', lv:'50 % d’étourdir',
    fa:{ n:'assommant', t:'Étourdit 70 % du temps.', ef:1.4 }, fb:{ n:'monumental', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Fracas en écho' },
  briseos:{ fam:'co', n:'Brise-os', ico:'🦴', c:'#e8e0c0', w:15, rar:2, u:[1.15, 1.35, 1.55], ef:'weak', ef2:'guard', d:'Coup sur les membres : l’adversaire frappe 25 % moins fort pendant 3 tours. Tu gagnes aussi de l’armure.', lv:'frappe moins fort',
    fa:{ n:'cruel', t:'L’adversaire frappe 40 % moins fort.', ef:1.6 }, fb:{ n:'brutal', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Second os brisé' },
  coupbas:{ fam:'lg', n:'Coup bas', ico:'🥷', c:'#c0a0f0', w:34, rar:1, u:[1.5, 1.75, 2], ef:'bas', d:'Coup en traître : imparable, et ×2 sur un adversaire étourdi, gelé, entravé ou figé.', lv:'×2 si immobilisé',
    fa:{ n:'vicieux', t:'×2,6 sur un adversaire immobilisé.', ef:1.3 }, fb:{ n:'vif', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Coup bas jumeau' },
  feinte:{ fam:'lg', n:'Feinte', ico:'🎭', c:'#a0d0f0', w:15, rar:2, u:[0.9, 1.1, 1.3], ef:'ghost', d:'Fausse ouverture : le coup porte, et le prochain coup adverse est esquivé.', lv:'esquive le coup suivant',
    fa:{ n:'double', t:'Esquive les deux prochains coups.', ef:2 }, fb:{ n:'vive', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Feinte jumelle' },
  percee:{ fam:'pe', n:'Percée', ico:'🔱', c:'#a8e0d0', w:34, rar:1, u:[1.85, 2.1, 2.35], ef:'thru', ef2:'guard', d:'La lance traverse la cible : ignore la Peau de pierre et blesse aussi ses animaux (ou un 2ᵉ adversaire en mêlée). Tu gagnes aussi de l’armure.', lv:'traverse',
    fa:{ n:'profonde', t:'Ce qui est derrière subit presque tout le coup.', ef:1.6 }, fb:{ n:'lourde', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Percée jumelle' },
  repousse:{ fam:'pe', n:'Repousse', ico:'🦶', c:'#f0d890', w:15, rar:2, u:[1, 1.2, 1.4], ef:'knock', once:1, d:'Une fois par combat : un coup de lance repousse l’adversaire, qui perd son prochain tour.', lv:'perd un tour',
    fa:{ n:'violente', t:'L’adversaire perd 2 tours.', ef:2 }, fb:{ n:'cinglante', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Repousse jumelle' },
  saignee:{ fam:'lg', n:'Saignée', ico:'🩸', c:'#e06a7a', w:12, rar:2, u:[1.25, 1.45, 1.65], ef:'drain', d:'Lame vorace : le coup te rend 45 % des dégâts infligés en vie.', lv:'te soigne',
    fa:{ n:'vorace', t:'Tu récupères 70 % des dégâts.', ef:1.5 }, fb:{ n:'précise', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Saignée jumelle' },
  enchaine:{ fam:'tr', n:'Enchaînement', ico:'⚔️', c:'#d8c8a0', w:8, rar:3, u:[1.1, 1.3, 1.5], ef:'stack', ef2:'guard', d:'Chaque coup réussi à la suite renforce le suivant : +20 % par enchaînement (4 au plus). Tu gagnes aussi de l’armure.', lv:'monte à chaque coup',
    fa:{ n:'fluide', t:'Chaque enchaînement donne +30 %.', ef:1.5 }, fb:{ n:'vif', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Enchaînement jumeau' },
  furie:{ fam:'co', n:'Furie', ico:'😡', c:'#ff8a6a', w:12, rar:2, u:[1.6, 1.85, 2.1], ef:'rage', ef2:'drain', d:'Plus tu es blessé, plus le coup est fort : jusqu’à +90 % quand tu es à bout. Tu te soignes de 45 % des dégâts.', lv:'plus fort si blessé',
    fa:{ n:'enragée', t:'Jusqu’à +135 % à bout de vie.', ef:1.5 }, fb:{ n:'lourde', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Furie jumelle' },
  brisebouc:{ fam:'co', n:'Brise-bouclier', ico:'🛡️', c:'#c0c8d8', w:8, rar:3, u:[1.5, 1.75, 2], ef:'shatter', d:'Fracasse l’armure de l’adversaire : elle disparaît, et le coup fait +40 % s’il en avait.', lv:'détruit l’armure',
    fa:{ n:'démolisseur', t:'+60 % si l’armure est détruite.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Second fracas' },
  ouverture:{ fam:'di', n:'Tir d’ouverture', ico:'🏹', c:'#bfe8a0', w:12, rar:2, u:[1.3, 1.55, 1.8], ef:'open', xm:1.9, ef2:'bleed', d:'Premier projectile : ×1,9 sur un adversaire à plus de 80 % de vie. Fait aussi saigner.', lv:'×1,9 en début de combat',
    fa:{ n:'mortelle', t:'Frappe dès 70 % de vie adverse.', ef:1.5 }, fb:{ n:'puissant', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Seconde ouverture' },
  barrage:{ fam:'di', n:'Tir de barrage', ico:'🌧️', c:'#a0d0c0', w:8, rar:3, u:[1.1, 1.3, 1.5], ef:'delay', d:'Volée serrée : l’adversaire est retardé et agit plus tard.', lv:'retarde l’adversaire',
    fa:{ n:'dense', t:'Retard 50 % plus long.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Second barrage' },
  ecrase:{ fam:'co', n:'Écrase-crâne', ico:'💀', c:'#e8d090', w:12, rar:2, u:[1.3, 1.55, 1.8], ef:'pmax', d:'Coup de masse : jusqu’à +70 % de dégâts contre un adversaire plus solide que toi.', lv:'vs plus solide que toi',
    fa:{ n:'titanesque', t:'Jusqu’à +100 %.', ef:1.5 }, fb:{ n:'monumental', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Second écrasement' },
  fracasse:{ fam:'sp', n:'Chaîne brise-garde', ico:'🔨', c:'#c8b090', w:8, rar:3, u:[1.4, 1.65, 1.9], ef:'shatter', d:'Brise l’armure de l’adversaire : elle disparaît, +40 % de dégâts s’il en avait.', lv:'détruit l’armure',
    fa:{ n:'broyeur', t:'+60 % si l’armure est détruite.', ef:1.5 }, fb:{ n:'brutal', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Second fracas' },
  coeur:{ fam:'lg', n:'Coup au cœur', ico:'❤️‍🔥', c:'#f0a0c0', w:12, rar:2, u:[1.4, 1.65, 1.9], ef:'crit', d:'Lame au cœur : +80 % de chance de critique sur ce coup.', lv:'critique quasi sûr',
    fa:{ n:'chirurgical', t:'+120 % de critique.', ef:1.5 }, fb:{ n:'vif', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Second coup au cœur' },
  vorace:{ fam:'sp', n:'Lien vorace', ico:'🩸', c:'#d890d8', w:8, rar:3, u:[1.1, 1.3, 1.5], ef:'drain', d:'Une arme qui boit : le coup te rend 45 % des dégâts infligés en vie.', lv:'te soigne',
    fa:{ n:'goulue', t:'Tu récupères 70 % des dégâts.', ef:1.5 }, fb:{ n:'vive', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Seconde morsure' },
  allonge:{ fam:'pe', n:'Pointe d’allonge', ico:'📏', c:'#b0e0d8', w:12, rar:2, u:[1.7, 1.95, 2.2], ef:'delay', d:'Tenue à distance : l’adversaire est retardé et agit plus tard.', lv:'retarde l’adversaire',
    fa:{ n:'longue', t:'Retard 50 % plus long.', ef:1.5 }, fb:{ n:'lourde', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Seconde allonge' },
  empale:{ fam:'pe', n:'Empalement', ico:'🍢', c:'#e0c090', w:8, rar:3, u:[1.6, 1.85, 2.1], ef:'pmax', d:'Embroche : jusqu’à +70 % de dégâts contre un adversaire plus solide que toi.', lv:'vs plus solide que toi',
    fa:{ n:'profond', t:'Jusqu’à +100 %.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Second empalement' },
  hampe:{ fam:'pe', n:'Coup de hampe', ico:'🪓', c:'#ffd070', w:12, rar:2, u:[1.35, 1.6, 1.85], ef:'stun', d:'Revers de hampe : le coup peut étourdir l’adversaire.', lv:'étourdit parfois',
    fa:{ n:'assommant', t:'Étourdit 70 % du temps.', ef:1.4 }, fb:{ n:'monumental', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Second revers' },

  perfor:{ fam:'di', n:'Tir perforant', ico:'🎯', c:'#c8d4e8', w:12, rar:2, u:[1.15, 1.35, 1.55], ef:'pierce', d:'Trait puissant : le coup ignore parade, blocage et Peau de pierre.', lv:'ignore les défenses',
    fa:{ n:'perforant', t:'Critiques bien plus fréquents (+40 %).', ef:1.6 }, fb:{ n:'fulgurant', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Second trait' },

  jambes:{ fam:'di', n:'Tir aux jambes', ico:'🦵', c:'#e8e0c0', w:12, rar:2, u:[1.15, 1.35, 1.55], ef:'weak', d:'Tir sur les membres : l’adversaire frappe moins fort pendant 3 tours.', lv:'frappe moins fort',
    fa:{ n:'cruel', t:'L’adversaire frappe 40 % moins fort.', ef:1.6 }, fb:{ n:'brutal', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Seconde flèche' },

  fouettee:{ fam:'sp', n:'Fouettée', ico:'➰', c:'#f0a0a0', w:30, rar:1, u:[1.1, 1.3, 1.5], ef:'bleed', d:'Lanière cinglante : le coup fait saigner l’adversaire pendant 3 tours.', lv:'fait saigner',
    fa:{ n:'profonde', t:'Le saignement est 70 % plus fort.', ef:1.7 }, fb:{ n:'éclair', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Seconde fouettée' },

  lanierre:{ fam:'sp', n:'Lanière entravante', ico:'🪢', c:'#b0e0d8', w:12, rar:2, u:[1.7, 1.95, 2.2], ef:'delay', ef2:'drain', d:'Enroulée autour de lui : l’adversaire est retardé et agit plus tard. Tu te soignes de 45 % des dégâts.', lv:'retarde l’adversaire',
    fa:{ n:'longue', t:'Retard 50 % plus long.', ef:1.5 }, fb:{ n:'lourde', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Seconde lanière' },

  maillons:{ fam:'sp', n:'Rafale de maillons', ico:'⛓️', c:'#d8c8a0', w:8, rar:3, u:[1.1, 1.3, 1.5], ef:'stack', ef2:'guard', d:'Chaque coup réussi à la suite renforce le suivant : +20 % par enchaînement. Tu gagnes aussi de l’armure.', lv:'enchaîne les coups',
    fa:{ n:'fluide', t:'Chaque enchaînement donne +30 %.', ef:1.5 }, fb:{ n:'vif', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Seconde rafale' },

  enroule:{ fam:'sp', n:'Enroulement', ico:'🌀', c:'#e8e0c0', w:12, rar:2, u:[1.15, 1.35, 1.55], ef:'weak', d:'Enroulé autour des membres : l’adversaire frappe moins fort pendant 3 tours.', lv:'frappe moins fort',
    fa:{ n:'cruel', t:'L’adversaire frappe 40 % moins fort.', ef:1.6 }, fb:{ n:'brutal', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Second enroulement' },
  piqure:{ fam:'lg', n:'Piqûre', ico:'📍', c:'#f0c0c0', w:40, rar:0, u:[1.8, 2.05, 2.3], ef:'plain', d:'Coup vif et précis : simple, sans effet, mais il frappe fort.', lv:'dégâts bruts',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Piqûre jumelle' },
  lamevenin:{ fam:'lg', n:'Lame empoisonnée', ico:'☠️', c:'#9be15d', w:8, rar:3, u:[1.4, 1.65, 1.9], ef:'pois', ef2:'bleed', d:'Le coup empoisonne et fait saigner l’adversaire.', lv:'poison et saignement',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Lame empoisonnée jumelle' },
  revers:{ fam:'tr', n:'Taille de revers', ico:'↩️', c:'#f0b0a0', w:34, rar:1, u:[1.5, 1.75, 2], ef:'crit', d:'Coup en revers : +80 % de chance de critique sur ce coup.', lv:'critique quasi sûr',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Taille de revers jumelle' },
  fente:{ fam:'tr', n:'Fente', ico:'🤺', c:'#e0c0a0', w:12, rar:2, u:[1.3, 1.5, 1.7], ef:'bleed', ef2:'drain', d:'Le coup fait saigner et te rend une part des dégâts en vie.', lv:'saigne et te soigne',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Fente jumelle' },
  taille:{ fam:'tr', n:'Taille franche', ico:'🗡️', c:'#f0c0a0', w:40, rar:0, u:[1.7, 1.95, 2.2], ef:'plain', d:'Coup net et large : simple, sans effet, mais il frappe fort.', lv:'dégâts bruts',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Taille franche jumeau' },

  masse:{ fam:'co', n:'Coup de masse', ico:'🔨', c:'#d0c0a0', w:40, rar:0, u:[1.45, 1.7, 1.95], ef:'guard', d:'Coup lourd : tu gagnes de l’armure (10 % de ta vie max).', lv:'te donne de l’armure',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Coup de masse jumeau' },

  pique:{ fam:'pe', n:'Piqué', ico:'📍', c:'#a8d8c8', w:40, rar:0, u:[1.7, 1.95, 2.2], ef:'plain', d:'Coup de pointe franc : simple, sans effet, mais il frappe fort.', lv:'dégâts bruts',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Piqué jumeau' },

  tirvif:{ fam:'di', n:'Tir rapide', ico:'⚡', c:'#bfe8a0', w:40, rar:0, u:[1.7, 1.95, 2.2], ef:'plain', d:'Projectile lancé sans attendre : simple, sans effet, mais il frappe fort.', lv:'dégâts bruts',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Tir rapide jumeau' },
  tirappui:{ fam:'di', n:'Tir d’appui', ico:'🏹', c:'#c8e8a8', w:36, rar:0, u:[1.5, 1.75, 2], ef:'bleed', d:'Projectile de couverture : le coup fait saigner l’adversaire pendant 3 tours.', lv:'saignement',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Flèche jumelle' },
  tirpresse:{ fam:'di', n:'Tir pressé', ico:'💨', c:'#d0f0b0', w:30, rar:1, u:[1.3, 1.55, 1.8], ef:'crit', d:'Tir sans viser : chance de critique très élevée (+80 %).', lv:'critique quasi sûr',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Second tir' },
  tircloue:{ fam:'di', n:'Tir cloueur', ico:'📌', c:'#b8d0e0', w:22, rar:1, u:[1.2, 1.4, 1.6], ef:'vuln', ef2:'delay', d:'Projectile qui cloue : l’armure se fend (+25 % de dégâts subis) et l’adversaire est retardé.', lv:'armure fendue, retarde',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Seconde flèche' },
  tirrythme:{ fam:'di', n:'Tir en rythme', ico:'🥁', c:'#a8e0c0', w:14, rar:2, u:[1.2, 1.45, 1.7], ef:'stack', ef2:'guard', d:'Chaque tir réussi à la suite ajoute +20 % (4 au plus). Donne aussi de l’armure.', lv:'cumul de tirs',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Tir en rythme jumeau' },
  tirchasse:{ fam:'di', n:'Tir du chasseur', ico:'🦌', c:'#d8c898', w:12, rar:2, u:[1.3, 1.55, 1.8], ef:'pmax', ef2:'bleed', d:'Gros gibier : jusqu’à +70 % contre un adversaire plus solide que toi. Fait saigner.', lv:'bonus contre plus solide',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Seconde flèche' },
  tirgrace:{ fam:'di', n:'Tir de grâce', ico:'☠️', c:'#e0a0a0', w:6, rar:3, u:[1.4, 1.7, 2], ef:'exe', ef2:'pois', thr:0.5, xm:2.4, d:'Tir d’exécution : ×2,4 sur un adversaire sous 50 % de vie, et il est empoisonné.', lv:'×2,4 sous 50 % de vie',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Second verdict' },

  claque:{ fam:'sp', n:'Claque de lanière', ico:'💥', c:'#e0b0a0', w:40, rar:0, u:[1.6, 1.85, 2.1], ef:'plain', d:'Coup sec de la lanière : simple, sans effet, mais il frappe fort.', lv:'dégâts bruts',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Claque de lanière jumeau' },

  lames:{ fam:'lg', n:'Danse des lames', ico:'🌪️', c:'#ff9aa8', w:3, rar:4, u:[2.1, 2.4, 2.7], ef:'bleed', ef2:'drain', d:'Le coup fait saigner et te rend la moitié des dégâts infligés en vie.', lv:'saigne et te soigne',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Danse des lames jumeau' },

  cataclysme:{ fam:'co', n:'Cataclysme', ico:'🌋', c:'#ffb060', w:3, rar:4, u:[2.2, 2.5, 2.8], ef:'stun', ef2:'vuln', d:'Coup écrasant : 50 % d’étourdir ET l’armure fendue (+25 % de dégâts subis).', lv:'étourdit et fend l’armure',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Cataclysme jumeau' },

  transperce:{ fam:'pe', n:'Transperce-monde', ico:'🌠', c:'#9fe8e0', w:3, rar:4, u:[2.1, 2.4, 2.7], ef:'pierce', ef2:'delay', d:'Pointe qui ignore toute défense et retarde l’adversaire.', lv:'ignore tout, retarde',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Transperce-monde jumeau' },

  etoiles:{ fam:'di', n:'Averse stellaire', ico:'☄️', c:'#d0e8ff', w:3, rar:4, u:[2.1, 2.4, 2.7], ef:'sure', ef2:'pois', d:'Volée imparable (critique +30 %) qui empoisonne l’adversaire.', lv:'imparable, empoisonne',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Pluie d’étoiles jumeau' },

  serpent:{ fam:'sp', n:'Étreinte du serpent', ico:'🐍', c:'#c8e090', w:3, rar:4, u:[2, 2.3, 2.6], ef:'delay', ef2:'weak', d:'La lanière enserre : l’adversaire est retardé et frappe moins fort.', lv:'retarde, affaiblit',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Étreinte du serpent jumeau' },

  /* 31/12 : techniques propres aux races à mains (robot, squelette, orc, golem), même moteur par famille d'arme */
  r_boulon:{ fam:'co', race:'robot', n:'Coup de boulon', ico:'🔩', c:'#c0c8d8', w:34, rar:1, u:[1.5, 1.75, 2], ef:'shatter', d:'Boulon en pleine garde : l’armure de l’adversaire disparaît, +40 % de dégâts s’il en avait.', lv:'détruit l’armure',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Coup de boulon jumeau' },
  r_decharge:{ fam:'pe', race:'robot', n:'Décharge', ico:'⚡', c:'#9fd0ff', w:12, rar:2, u:[1.3, 1.55, 1.8], ef:'stun', d:'Pointe sous tension : le coup peut étourdir l’adversaire.', lv:'étourdit parfois',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Décharge jumeau' },
  r_calibre:{ fam:'di', race:'robot', n:'Tir calibré', ico:'📡', c:'#a0e0e0', w:12, rar:2, u:[1.3, 1.55, 1.8], ef:'open', ef2:'guard', xm:1.9, d:'Premier tir calibré : ×1,9 sur un adversaire à plus de 80 % de vie. Tu gagnes de l’armure.', lv:'×1,9 en début de combat',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Tir calibré jumeau' },
  r_surtension:{ fam:'tr', race:'robot', n:'Lame surchargée', ico:'🔥', c:'#ffb070', w:8, rar:3, u:[1.6, 1.85, 2.1], ef:'crit', ef2:'bleed', d:'Lame portée au rouge : +80 % de chance de critique, et le coup fait saigner.', lv:'critique et saignement',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Lame surchargée jumeau' },
  s_osbrise:{ fam:'co', race:'squelette', n:'Os brisés', ico:'🦴', c:'#e8e0c0', w:34, rar:1, u:[1.3, 1.55, 1.8], ef:'weak', ef2:'guard', d:'Coup sur les membres : l’adversaire frappe 25 % moins fort pendant 3 tours. Tu gagnes de l’armure.', lv:'frappe moins fort',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Os brisés jumeau' },
  s_fauchem:{ fam:'tr', race:'squelette', n:'Fauche macabre', ico:'⚰️', c:'#c8b8e0', w:12, rar:2, u:[1.5, 1.75, 2], ef:'exe', ef2:'drain', thr:0.6, xm:2.2, d:'Coup d’exécution : dégâts ×2,2 sur un adversaire sous 60 % de vie. Tu te soignes de 45 % des dégâts.', lv:'×2,2 sous 60 % de vie',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Fauche macabre jumeau' },
  s_etreinte:{ fam:'sp', race:'squelette', n:'Étreinte d’os', ico:'🕸️', c:'#d8d0b8', w:12, rar:2, u:[1.2, 1.4, 1.6], ef:'delay', ef2:'weak', d:'Chaîne d’os : l’adversaire est retardé et frappe moins fort.', lv:'retarde, affaiblit',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Étreinte d’os jumeau' },
  s_trait:{ fam:'di', race:'squelette', n:'Trait d’outre-tombe', ico:'🏹', c:'#a0e8b0', w:8, rar:3, u:[1.3, 1.55, 1.8], ef:'pois', ef2:'bleed', d:'Projectile d’os maudit : le coup empoisonne et fait saigner.', lv:'poison et saignement',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Trait d’outre-tombe jumeau' },
  o_hachee:{ fam:'tr', race:'orc', n:'Hachée sauvage', ico:'🪓', c:'#ff9a6a', w:34, rar:1, u:[1.5, 1.75, 2], ef:'rage', d:'Plus tu es blessé, plus le coup est fort : jusqu’à +90 % quand tu es à bout.', lv:'plus fort si blessé',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Hachée sauvage jumeau' },
  o_chargem:{ fam:'co', race:'orc', n:'Charge brutale', ico:'🐗', c:'#e0b070', w:12, rar:2, u:[1.4, 1.65, 1.9], ef:'pmax', ef2:'guard', d:'Tu te jettes sur plus fort que toi : jusqu’à +70 % de dégâts contre un adversaire plus solide. Tu gagnes de l’armure.', lv:'vs plus solide que toi',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Charge brutale jumeau' },
  o_crane:{ fam:'co', race:'orc', n:'Fendeur de crânes', ico:'💥', c:'#ffb060', w:12, rar:2, u:[1.6, 1.85, 2.1], ef:'stun', ef2:'vuln', d:'Coup à fendre un casque : étourdit parfois et fend l’armure (+25 % de dégâts subis).', lv:'étourdit, fend l’armure',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Fendeur de crânes jumeau' },
  o_cri:{ fam:'pe', race:'orc', n:'Pointe de guerre', ico:'🔱', c:'#a8d8a0', w:8, rar:3, u:[1.6, 1.85, 2.1], ef:'delay', ef2:'drain', d:'Une pointe plantée au bon endroit : l’adversaire est retardé et tu te soignes de 45 % des dégâts.', lv:'retarde, te soigne',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Pointe de guerre jumeau' },
  g_poing:{ fam:'co', race:'golem', n:'Poing de roche', ico:'🪨', c:'#c8b8a0', w:34, rar:1, u:[1.5, 1.75, 2], ef:'stun', d:'Coup de pierre : 50 % de chance d’étourdir l’adversaire.', lv:'50 % d’étourdir',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Poing de roche jumeau' },
  g_telluri:{ fam:'co', race:'golem', n:'Écrasement tellurique', ico:'🌋', c:'#d8a070', w:12, rar:2, u:[1.6, 1.85, 2.1], ef:'vuln', ef2:'guard', d:'Le sol tremble : l’armure de l’adversaire se fend (+25 % de dégâts subis) et tu gagnes de l’armure.', lv:'armure fendue',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Écrasement tellurique jumeau' },
  g_jet:{ fam:'di', race:'golem', n:'Jet de roc', ico:'🪨', c:'#d0c8b0', w:12, rar:2, u:[1.4, 1.65, 1.9], ef:'sure', d:'Rocher lancé : impossible à esquiver ou parer, et +30 % de critique.', lv:'imparable',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Jet de roc jumeau' },
  g_tranche:{ fam:'tr', race:'golem', n:'Tranche-granit', ico:'⛏️', c:'#b0c0c8', w:8, rar:3, u:[1.5, 1.75, 2], ef:'shatter', ef2:'bleed', d:'Brise l’armure de l’adversaire (+40 % s’il en avait) et le fait saigner.', lv:'détruit l’armure',
    fa:{ n:'renforcé', t:'Effet 50 % plus fort.', ef:1.5 }, fb:{ n:'lourd', t:'Dégâts du coup +25 %.', dm:1.25 }, ap:'Tranche-granit jumeau' },

};for (const id in WT) { const T = WT[id]; SK[id] = Object.assign({ n:T.n, k:'Technique', w:T.w, rar:T.rar, c:T.c, d:T.d, wt:true }, T.race ? { race:T.race } : {}); }
const wfam = id => { const r = typeof wRoot === 'function' ? wRoot(id) : id, v = SK[r]; return WTFAM[r] || (v && v.wst && WTGEN[v.wst]) || null; }; // famille d'une arme (épée, hache, arc, marteau, dague, lance) ou null
const wfOwn = (b, fm) => false; /* 31/12 (retour joueur) : une technique ne se réveille PLUS par une arme du coffre/râtelier : seule l'arme en main compte (ancien corps ci-dessous, désactivé) */
const wfOwnOld = (b, fm) => { try { if ((b.ar || []).some(x => wcls(x.id) === fm)) return true; return (b.lt || []).some(d => d && d.t === 'w' && d.e && wcls(d.e.id) === fm); } catch (_) { return false; } }; /* 31/12 : une arme de la famille au coffre ou au râtelier réveille aussi ses cartes */
/* 02/01 (demande du joueur : trop de techniques endormies) : une technique marche avec une arme de SA famille, OU de la même STAT (Force : tranchantes/contondantes/perforantes ; Agilité : distance ; Vitesse : lames légères/souples), OU si elle est commune/peu commune (rar <= 1 : universelle). Mesuré : 17 % -> 39 % des techniques jouables (rmax 0 : seulement les communes ; rmax 1 donnait 51 % mais armes2 +20 pts) en moyenne. WTU.on=false = ancien comportement. */
const WTU = { on:true, rmax:-1, off:0.8, fs:{ tr:'str', co:'str', pe:'str', di:'agi', lg:'spd', sp:'spd' } };
const wtFits = (w, id) => { const T = WT[id]; if (!T || !w) return false; const f = WCM[T.fam]; if (wcls(w) === f) return true; if (!WTU.on) return false; if (T.rar <= WTU.rmax) return true; let s = null; try { s = wStatOf(w); } catch (_) {} return !!s && s === WTU.fs[f]; };
const wtHas = (b, id) => !!WT[id] && (b.sk.some(k => isWpn(k) && wtFits(k, id)) || wfOwn(b, WCM[WT[id].fam])); // le cogneur porte-t-il une arme de la famille ?
const ICO = { cri:'📣', sang:'🩸', second:'🌬️', brise:'💥', feu:'🔥', givre:'❄️', eclair:'⚡', poison:'☠️', meteore:'☄️', tornade:'🌪️', temps:'🕰️', chaparde:'🧤', bond:'🦘', rafale:'💨', filet:'🕸️', potion:'🧪', bombe:'💣', ombre:'🌑',
  pierre:'🪨', epines:'🌵', hargne:'💢', souffle:'🌬️', ph_cicatri:'🩹', ph_reconfort:'💞', ph_encaisse:'🧱', ph_siphon:'🧛', ph_triomphe:'🎉', aiguise:'🎯', acro:'🤸', rage:'😡', contre:'↩️', bouclier:'🛡️', vampire:'🧛', poingam:'🥊', maitre:'🎖️', premier:'🥇', regen:'💚', pyro:'🧨', phenix:'🐦',
  hercule:'💪', arcane:'🔮', felin:'🐟', vif:'👟', colosse:'❤️', gaillard:'🦬', immortel:'🫏',
  epee:'🗡️', dague:'🔪', baton:'🪵', lance:'📌', trident:'🔱', shuriken:'✴️', marteau:'🔨', hache:'🪓', fouet:'➰', hallebarde:'⚔️', poele:'🔔', poireau:'🐔', gourdin:'🏏', fleau:'⛓️', boomerang:'🪃', chat:'🐈', grizzly:'🐻',
  biche:'🦌', syn2:'🐺', syn3:'🌕', u_titan:'💥', u_tempete:'🌀', u_jugement:'⚡', u_pluie:'☄️', u_phenix:'🔥', u_mur:'🧱', u_meute:'🐾', u_zero:'🧊', u_fureur:'😤', u_sang:'🩸', chien:'🐕', chien2:'🐐', chien3:'🦊', panthere:'🐺', ours:'🐗' };
for (const id in WT) ICO[id] = WT[id].ico;
Object.assign(SK, {
  pw_acharne: { n:'Acharné', k:'Passif', w:16, rar:0, c:'#e8a05a', d:'Guerrier : +% de dégâts tant que tu as plus de 70 % de vie.' },
  pw_cuir: { n:'Cuir de guerrier', k:'Passif', w:16, rar:0, c:'#e8a05a', d:'Guerrier : −% de dégâts reçus tant que tu as plus de 50 % de vie.' },
  pw_fendeur: { n:'Chasseur de blessés', k:'Passif', w:12, rar:1, c:'#e8a05a', d:'Guerrier : +% de dégâts contre une cible sous 80 % de vie.' },
  pw_geants: { n:'Chasseur de géants', k:'Passif', w:12, rar:1, c:'#e8a05a', d:'Guerrier : +% de dégâts contre un adversaire plus solide que toi.' },
  pw_sang: { n:'Sang-froid', k:'Passif', w:8, rar:2, c:'#e8a05a', d:'Guerrier : −% de dégâts reçus sous 50 % de vie.' },
  pw_colosse: { n:'Colosse des champs', k:'Passif', w:5, rar:3, c:'#e8a05a', d:'Guerrier : +% de dégâts contre un adversaire moins solide que toi.' },
  pw_vigueur: { n:'Vigueur du guerrier', k:'Passif', w:12, rar:1, c:'#e8a05a', d:'Tous les 10 points de Force affichés te donnent +4 PV de plus (la Force elle-même ne change pas).' },
});
ICO.pw_acharne = '💢'; ICO.pw_cuir = '🛡️'; ICO.pw_fendeur = '🩸'; ICO.pw_geants = '🗿'; ICO.pw_sang = '🧊'; ICO.pw_colosse = '🦍'; ICO.pw_vigueur = '❤️‍🔥'; 
/* 30/12 (responsable) : ULTIMES PAR ARME : 2-3 ultimes par famille d'arme (humain), dormants sans arme de la famille ; jamais de coup unique fatal : de grosses séries, des états, du contrôle. n = coups, k = part du coup d'arme par coup (×puissance de l'ultime), acc = chance de toucher (moins précis), sure = ni esquive ni parade, crit = critique garanti, ef = effets (saignement, poison, vulnérabilité, étourdit, affaiblit, vol de vie, retarde, immobilise, armure brisée). */
const ULW = {
  u_w_lames:   { fam:'lg', n:8, k:0.2,  acc:0.75, ef:['bleed'],         n_:'Pluie de lames',         ic:'🗡️', c:'#c8d0e8', d:'8 coups de dague d’affilée, un peu moins précis, qui font saigner.' },
  u_w_ombres:  { fam:'lg', n:4, k:0.32, sure:1,   ef:['drain'],         n_:'Danse d’ombres',         ic:'🌑', c:'#8a7fd0', d:'4 coups impossibles à esquiver, qui te rendent une partie des dégâts.' },
  u_w_assassin:{ fam:'lg', n:1, k:0.95, sure:1, crit:1, ef:['vuln'],     n_:'Coup d’assassin',        ic:'🔪', c:'#d04a6a', d:'Un coup critique dans l’angle mort : l’adversaire subit ensuite plus de dégâts.' },
  u_w_volee:   { fam:'di', n:7, k:0.19, acc:0.75, ef:['pois'],          n_:'Volée d’éclats',         ic:'✴️', c:'#7fe0a0', d:'7 projectiles lancés d’un coup, moins précis, empoisonnés.' },
  u_w_trait:   { fam:'di', n:1, k:0.9,  sure:1, crit:1, ef:['brk', 'delay'], n_:'Trait perforant',       ic:'🏹', c:'#ffd27f', d:'Un tir parfait : il brise l’armure et retarde l’adversaire.' },
  u_w_pluiefl: { fam:'di', n:6, k:0.22, acc:0.8,  ef:['weak'],          n_:'Averse de traits',       ic:'🌧️', c:'#9fd8ff', d:'6 tirs en rafale qui affaiblissent l’adversaire.' },
  u_w_dragon:  { fam:'tr', n:1, k:0.85, sure:1, crit:1, ef:['bleed'],    n_:'Taillade du dragon',     ic:'🐉', c:'#ff8a4a', d:'Une taillade colossale et toujours critique, qui laisse une grosse hémorragie.' },
  u_w_moulinet:{ fam:'tr', n:3, k:0.4,  sure:1,   ef:['vuln'],          n_:'Moulinet d’acier',       ic:'🌀', c:'#b8c4d2', d:'3 grands coups sûrs qui rendent l’adversaire vulnérable.' },
  u_w_seisme:  { fam:'co', n:1, k:0.75, sure:1,   ef:['stun', 'brk'],   n_:'Écrasement sismique',    ic:'🌋', c:'#b08a5a', d:'Un coup d’une violence rare : étourdit très souvent et brise l’armure.' },
  u_w_cognee:  { fam:'co', n:4, k:0.3,  acc:0.85, ef:['weak'],          n_:'Pilonnage',              ic:'🔨', c:'#e8c070', d:'4 coups lourds qui affaiblissent l’adversaire.' },
  u_w_percee:  { fam:'pe', n:1, k:0.85, sure:1,   ef:['delay', 'bleed'], n_:'Percée fatale',         ic:'🔱', c:'#9fd8ff', d:'Une estocade impossible à parer : l’adversaire est retardé et saigne.' },
  u_w_javelots:{ fam:'pe', n:4, k:0.3,  acc:0.8,  ef:['bleed'],         n_:'Salve de javelots',      ic:'🎯', c:'#e8a05a', d:'4 lances d’affilée, un peu moins précises, qui font saigner.' },
  u_w_chaines: { fam:'sp', n:5, k:0.26, acc:0.85, ef:['weak'],          n_:'Tempête de chaînes',     ic:'⛓️', c:'#c0c8e0', d:'5 coups de fouet ou de chaîne qui affaiblissent l’adversaire.' },
  u_w_etreinte:{ fam:'sp', n:2, k:0.4,  sure:1,   ef:['knock', 'drain'], n_:'Étreinte des anneaux',  ic:'🐍', c:'#78c878', d:'2 constrictions : l’adversaire est entravé et tu récupères de la vie.' }
};
for (const [id, v] of Object.entries(ULW)) { SK[id] = { n:v.n_, k:'Ultime', ult:true, uw:1, w:2.4, c:v.c, d:v.d }; ICO[id] = v.ic; }
const IDS = Object.keys(SK), ULTIDS = IDS.filter(k => SK[k].ult), TOTALW = IDS.reduce((a,k) => a + SK[k].w, 0);
// Chance d'une rareté à chaque tirage (puis, dans la rareté, selon le poids de chaque objet)
const TIERP = [0.56, 0.27, 0.13, 0.03, 0.01];
// Courbe de rareté selon le niveau (la même pour l'équipement, les cartes, les armes et les familiers) : le niveau 1 voit surtout du commun ; le commun disparaît vers le niveau 50, le peu commun s'amenuise, le rare, l'épique et le légendaire gagnent du poids
const rarW = L => [100*Math.max(0, 1 - L/50), 40*Math.max(0.1, 1 - L/80), 14*(1 + L/40), 4*(1 + L/20), 1.5*(1 + L/15)];
let RL = 0; // niveau du cogneur pendant un tirage (0 = pas de courbe : donjons, boutique…)
/* 17/12 (responsable) : une CARTE (arme, sort, passif, familier) n'a pas de niveau d'objet : une légendaire obtenue tôt ne se remplace jamais jusqu'au niveau 100. Épique : très rare vers 6-15 puis monte jusqu'au niveau 42 ; légendaire : aucune avant le niveau 30, puis monte jusqu'au niveau 73 (les pièces d'équipement, remplaçables, gardent leurs seuils 6 / 12). */
const rarRamp = (i, L) => i === 4 ? Math.max(0, Math.min(1, (L - 28)/45)) : i === 3 ? (L < 6 ? 0 : Math.min(1, 0.15 + (L - 6)/36)) : 1;
const rarWc = L => rarW(L).map((v, i) => v*rarRamp(i, L)); // poids de rareté d'une carte au niveau L
const rarF = i => RL ? rarW(RL)[i]/rarW(0)[i]*rarRamp(i, RL) : 1;
// Récompenses de maître : n'entrent dans les tirages qu'à partir du niveau d'entraîneur 7
const MSK = new Set(['cri','sang','second','brise']);
let MON = false;
const TIERWS = [false, true].map(m => [0, 1, 2, 3, 4].map(t => IDS.filter(k => !SK[k].ult && rarOf(k) === t && (m || !MSK.has(k))).reduce((a, k) => a + SK[k].w, 0)));
const pChance = id => SK[id].race ? racePChance(id) : TIERP[rarOf(id)]*SK[id].w/TIERWS[MON ? 1 : 0][rarOf(id)];
const BIGP = new Set(['ours', 'grizzly']);
const petHp = (f, id) => Math.round(SK[id].pet.hp*(id === 'grizzly' && f.sk.includes('colosse') ? 1.5 : 1)*(['chien','panthere','chat'].every(k => f.sk.includes(k)) ? 1.8 : 1));
// Les familiers suivent le cogneur : une part de ses PV et de son coup de base, d’autant plus grande que le familier est rare (et qu’il a d’étoiles)
/* 16/12 : les dégâts d'un familier suivent aussi l'arme de son maître (moyenne des armes en main, PSW.k) : sinon, à haut niveau, un coup de familier ne pèse presque rien face au coup du maître */
const PSW = { k:1 }; const petWpn = f => { try { const ws = weaponsEq(f).filter(k => SK[k] && SK[k].dmg); return ws.length ? ws.reduce((a, w) => a + wDmg(f, w), 0)/ws.length : 0; } catch (_) { return 0; } };
const PSH = { h:[0.03, 0.06, 0.10, 0.15, 0.22], d:[0.09, 0.15, 0.24, 0.36, 0.54], st:[1, 1.25, 1.5] }; // d ×3 le 16/12 (un familier pesait 2 à 9 % des dégâts du joueur)
const petMag = f => raceOf(f) === 'elem' || raceOf(f) === 'robot'; // esprits et robots : leurs compagnons tirent (magie, lasers, missiles), donc ils suivent la Magie du cogneur
const petAtw = (f, e) => petMag(f) ? e.mag : atwOf(f, e);
const PROLE = { A:{ h:0.6, d:1.5 }, D:{ h:1.6, d:0.5 }, S:{ h:0.8, d:0.7 } }; // attaque : fragile mais mord fort ; défense : encaisse mais frappe peu ; soutien : entre les deux
// Familiers : évolutions par rôle. b.pevo[id] = { f, af } ; le familier garde son niveau 3 et son nom, qui se précise.
const PFORM = { A:{ chass:['Chasseur', 'Mord plus fort (+20 % de dégâts).'], harc:['Harceleur', 'Plus vif (+2 Vitesse) mais mord moins fort (−15 %), avec des saignements plus durables.'] },
  D:{ remp:['Rempart', 'Plus résistant (+25 % de PV) et intercepte davantage de coups (+10 %).'], belier:['Bélier', 'Frappe bien plus fort (+60 %) et étourdit parfois (15 %).'] },
  S:{ soign:['Soigneur', 'Te soigne de 4 % de tes PV à chaque coup qu’il porte.'], meneur:['Meneur', '+1 Force (ou Magie) et +1 Agilité pour toi, et les autres animaux mordent 15 % plus fort.'] } };
const PFNAME = { chien:['Molosse', 'Lévrier'], chien3:['Renard argenté', 'Renard rusé'], panthere:['Panthère noire', 'Panthère rôdeuse'], chien2:['Bouquetin', 'Bouc bélier'], ours:['Ours des cavernes', 'Ours enragé'], grizzly:['Grizzly colossal', 'Grizzly furieux'], chat:['Chat de temple', 'Lynx'], biche:['Biche blanche', 'Cerf royal'] };
const petForms = id => PFORM[PETROLE[id]] || null;
const PSIG = { A:{ a:['Curée', 'Dégâts doublés sur une cible sous 25 % de vie.'], b:['Traque', '+15 % de dégâts et saignements plus longs.'] },
  D:{ a:['Mur', 'Intercepte encore 15 % de coups en plus.'], b:['Représailles', 'Renvoie 30 % des dégâts interceptés.'] },
  S:{ a:['Lien vital', 'Les soins du familier sont doublés (pour un Meneur, qui soigne peu, l’effet est faible : préfère Ralliement).'], b:['Ralliement', 'Les autres animaux mordent plus fort (+30 % pour un Soigneur ; s’ajoute aux +15 % du Meneur).'] } };
const PAPEX = { A:['Prédateur', '+25 % de dégâts, morsure toujours saignante.'], D:['Colosse ancien', '+20 % de PV et +10 % d’interception (plafond 50 %).'], S:['Esprit gardien', 'Soins et renforts ×1,5.'] };
const PSTEP = [['f', 10], ['af', 30], ['e', 50], ['s', 70], ['ap', 90]], ROM = ['', 'I', 'II', 'III', 'IV', 'V'];
const petName = (id, pe) => { if (!pe || !pe.f) return SK[id].n; const F = petForms(id), ks = F ? Object.keys(F) : [], i = ks.indexOf(pe.f), rk = PSTEP.filter(([k]) => pe[k]).length; return `${(PFNAME[id] && PFNAME[id][i]) || SK[id].n + ' ' + (F && F[pe.f] ? F[pe.f][0].toLowerCase() : '')}${rk > 1 ? ' ' + ROM[rk] : ''}${pe.e ? ' ' + ELEM[pe.e].ic : ''}`; };
/* 17/12 : surnom d'un familier (par cogneur, clé = id du familier) */
const petNick = (b, id) => { const n = b && b.pnm && b.pnm[id]; return typeof n === 'string' ? n.replace(/[<>&"`]/g, '').trim().slice(0, 14) : ''; };
const cleanPevo = (o, sk) => { const r = {}; if (!o || typeof o !== 'object') return r; for (const id of Object.keys(o)) { const v = o[id]; if (!SK[id] || !SK[id].pet || (sk && !sk.includes(id)) || !v || !petForms(id) || !petForms(id)[v.f]) continue; const t = { f:v.f }; if (v.af) t.af = 1; if (v.e && Object.hasOwn(ELEM, v.e)) { t.e = v.e; if (v.s === 'a' || v.s === 'b') t.s = v.s; } if (v.ap) t.ap = 1; r[id] = t; } return r; };
const PQM = [0.85, 1, 1.2, 1.45, 1.7], PQP = [0.8, 1, 1.35, 1.85, 2.5], PLM = [1, 1.4, 1.9], /* familiers : la rareté (PQP) et le niveau (PLM) multiplient PV et dégâts du compagnon ; mesuré au banc */ pqOf = (f, id) => (f.pq && f.pq[id] != null) ? f.pq[id] : -1;
const pqCur = (f, id) => { if (f.sk.includes(id)) return pqOf(f, id); const x = (f.kn || []).find(k => k.id === id); return x && x.pq != null ? x.pq : -1; }; // rareté actuelle du familier, équipé ou au Chenil (une carte de rareté ne doit jamais la faire baisser)
const petMod = (f, id) => { const m = petMod0(f, id), p = potOf(f, id)*(PQP[pqOf(f, id)] || 1)*(CLV.on && clv2(id) ? lerp3(PLM, lvPos(f, id)) : (PLM[Math.min(2, Math.max(0, lvOf(f, id) - 1))] || 1)); if (p !== 1) { m.h *= p; m.d *= p; } return m; };
const petMod0 = (f, id) => { const pe = f.pevo && f.pevo[id], m = { h:1, d:1, spd:0, gb:0, stun:0, heal:0, lead:0, bleed:0, el:null, cur:false, rep:0 }; if (!pe || !pe.f) return m; const a = pe.af ? 1.5 : 1, ro = PETROLE[id];
  if (pe.f === 'chass') m.d = 1 + 0.2*a; else if (pe.f === 'harc') { m.d = 0.85 + (pe.af ? 0.1 : 0); m.spd = 2*a; m.bleed = 1 + (pe.af ? 1 : 0); }
  else if (pe.f === 'remp') { m.h = 1 + 0.25*a; m.gb = 0.1*a; } else if (pe.f === 'belier') { m.d = 1 + 0.6*a; m.stun = 0.15*a; }
  else if (pe.f === 'soign') m.heal = 0.04*a; else m.lead = a;
  if (pe.e) m.el = pe.e;
  if (pe.s === 'a') { if (ro === 'A') m.cur = true; else if (ro === 'D') m.gb += 0.15; else m.heal = (m.heal || 0.03)*2; }
  if (pe.s === 'b') { if (ro === 'A') { m.d *= 1.15; m.bleed += 1; } else if (ro === 'D') m.rep = 0.3; else m.lead = Math.max(m.lead, 1) + 0.5; }
  if (pe.ap) { if (ro === 'A') { m.d *= 1.25; m.bleed = Math.max(m.bleed, 1); } else if (ro === 'D') { m.h *= 1.2; m.gb += 0.1; } else { m.heal *= 1.5; m.lead *= 1.5; } }
  m.gb = Math.min(0.5, m.gb); return m; };
const pfUnl = (b, id) => { const pe = b.pevo && b.pevo[id], F = petForms(id) || {}; return [...new Set([pe && pe.f, ...((b.pfu && b.pfu[id]) || [])])].filter(k => k && F[k]); }; // formes débloquées : on peut basculer de l'une à l'autre
const petOffer = b => { if (b.lvl < EVOMIN) return null; for (const id of b.sk) { if (!isPet(id) || !petForms(id)) continue; const pe = (b.pevo && b.pevo[id]) || null;
  if (pe && pe.f) { const oth = Object.keys(petForms(id)).filter(v => !pfUnl(b, id).includes(v)); if (oth.length && rnd() < 0.35) return [{ t:'pev', id, step:'f', v:oth[0], alt:1 }]; }
  if (!pe) { if (!blkFull(b, id)) continue; /* première forme : familier entièrement développé */ return Object.keys(petForms(id)).map(v => ({ t:'pev', id, step:'f', v })); } const step = PSTEP.find(([k]) => !pe[k] && (k !== 's' || pe.e) && (k !== 'ap' || pe.s)); if (!step || b.lvl < step[1]) continue; const k = step[0], T = Object.assign({}, pe);
  if (k === 'af') return [{ t:'pev', id, step:k, v:1, pe:T }];
  if (k === 'e') { const EL = EVOB.filter(e => ELEM[e]) /* seuls les vrais éléments, pas les sorts de race */, own = EL.filter(e => b.sk.includes(e) || b.sk.some(q => SK[q] && SK[q].evo === e)), pool = own.length >= 2 ? own : EL; return shuf(pool).slice(0, 2).map(v => ({ t:'pev', id, step:k, v, pe:T })); }
  if (k === 's') return ['a', 'b'].map(v => ({ t:'pev', id, step:k, v, pe:T })); return [{ t:'pev', id, step:k, v:1, pe:T }]; } return null; };
// ---------- Familiers : emplacements (Chenil), réserve, remplacement ----------
const petCap = b => { const L = st.roster && st.roster.includes(b) ? domLv('che') : 3; return L >= 3 ? 3 : L >= 1 ? 2 : 1; };
const petsOf = b => b.sk.filter(isPet);
const petStart = b => (st.roster && st.roster.includes(b) && domLv('che') >= 2) ? 3 : 2; // niveau d'arrivée d'un nouveau familier : le Chenil aide à rattraper
function petStash(b, id){ if (!b.sk.includes(id)) return; b.kn = (b.kn || []).filter(x => x.id !== id); b.kn.push({ id, lv:lvOf(b, id), pevo:b.pevo && b.pevo[id], pimb:b.pimb && b.pimb[id], pq:b.pq && b.pq[id], pu:b.wp && b.wp[id], pfu:b.pfu && b.pfu[id] }); if (b.kn.length > 40) b.kn.shift();
  b.sk = b.sk.filter(k => k !== id); for (const f of ['lv', 'pevo', 'pimb', 'pq', 'wp', 'pfu']) if (b[f] && b[f][id] !== undefined) { b[f] = Object.assign({}, b[f]); delete b[f][id]; } }
function petRestore(b, i){ const p = (b.kn || [])[i]; if (!p) return; b.kn = b.kn.filter((_, j) => j !== i); b.sk.push(p.id);
  if (p.lv > 1) { b.lv = Object.assign({}, b.lv); b.lv[p.id] = p.lv; } if (p.pevo) { b.pevo = Object.assign({}, b.pevo); b.pevo[p.id] = p.pevo; } if (p.pimb) { b.pimb = Object.assign({}, b.pimb); b.pimb[p.id] = p.pimb; } if (p.pq != null) { b.pq = Object.assign({}, b.pq); b.pq[p.id] = p.pq; } if (p.pu != null) { b.wp = Object.assign({}, b.wp); b.wp[p.id] = p.pu; } if (p.pfu) { b.pfu = Object.assign({}, b.pfu); b.pfu[p.id] = p.pfu; } }
function petSync(b){ if (!b || !st.roster || !st.roster.includes(b)) return; const cap = petCap(b), ps = petsOf(b); while (ps.length > cap) petStash(b, ps.pop()); } // trop de familiers (Chenil réduit, ancienne sauvegarde) : les derniers arrivés passent au Chenil
// Râtelier : les armes d'un humain mises de côté (par un remplacement ou à la main) gardent niveau, qualité et imprégnation ; on les rééquipe depuis les Compétences
const WARF = ['lv', 'wq', 'wl', 'wr', 'we', 'wx', 'wsl', 'wsx', 'wp', 'wsp', 'imb', 'timb', 'qevo', 'rk', 'pevo'], weaponsEq = b => b.sk.filter(k => handsOf(k) > 0); // armes et bouclier : tout ce qui occupe une main
const handSlots = b => { const hi = weaponsEq(b), ws = hi.filter(k => k !== 'bouclier'); return [ws[0] || null, ws[1] || (hi.includes('bouclier') ? 'bouclier' : null)]; }; // [main droite (frappe en premier), main gauche (2e arme ou bouclier)]
function wStash(b, id){ if (!b.sk.includes(id) || !handsOf(id) || !hasHands(b)) return; const e = { id };
  for (const f of WARF) if (b[f] && b[f][id] !== undefined) { e[f] = JSON.parse(JSON.stringify(b[f][id])); b[f] = Object.assign({}, b[f]); delete b[f][id]; }
  b.sk = b.sk.filter(k => k !== id); b.ar = (b.ar || []).filter(x => x.id !== id); if (WLOOT.on && wlOn(b) && lootBin(b).length < LOOTCAP) { lootBin(b).push({ t:'w', e }); return; } /* armes en butin : l'arme remplacée va au COFFRE (visible, recyclable), plus au râtelier */ b.ar.push(e); if (b.ar.length > 40) b.ar.shift(); }
// 31/12 : un cogneur à mains porte TOUJOURS au moins une arme (bouclier exclu) : on ne la range pas à la main, on la remplace
function wLastGuard(b, id){ if (!hasHands(b) || isShield(id)) return false; const ws = weaponsEq(b).filter(k => !isShield(k)); if (ws.length > 1 || !ws.includes(id)) return false; toast('Garde au moins une arme : équipe-en une autre pour remplacer celle-ci.'); return true; }
function wRestore(b, i){ const e = (b.ar || [])[i]; if (!e) return; b.ar = b.ar.filter((_, j) => j !== i); if (!b.ar.length) delete b.ar; b.sk.push(e.id);
  for (const f of WARF) if (e[f] !== undefined) { b[f] = Object.assign({}, b[f]); b[f][e.id] = e[f]; } }
const cleanAr = (a, sk) => Array.isArray(a) ? a.filter(x => x && typeof x.id === 'string' && handsOf(x.id) > 0 && !(sk && sk.includes(x.id))).slice(0, 40).map(x => { const o = { id:x.id }; if (Number.isFinite(x.lv) && x.lv > 1) o.lv = clamp(Math.round(x.lv), 1, isWpn(x.id) ? 10 : maxLv(x.id)); if (Number.isFinite(x.wq) && x.wq > 0) o.wq = clamp(Math.round(x.wq), 0, 4); if (Number.isFinite(x.wr)) o.wr = clamp(x.wr, 0, 1); if (Number.isFinite(x.wl) && x.wl >= 1) o.wl = clamp(Math.round(x.wl), 1, 999); for (const f of ['imb', 'timb', 'qevo', 'rk', 'pevo', 'we']) if (x[f] && typeof x[f] === 'object') o[f] = x[f]; for (const f of ['wx', 'wsl', 'wsx']) if (Number.isFinite(x[f]) && x[f] > 0) o[f] = Math.round(x[f]); return o; }) : [];
const stoOf = (b, id) => (b.ar && b.ar.find(x => x.id === id)) || (b.kn && b.kn.find(x => x.id === id)) || null; // arme au râtelier ou familier au Chenil : ils montent de niveau sans être équipés
const cleanKn = (a, sk) => Array.isArray(a) ? a.filter(x => x && isPet(x.id) && !(sk && sk.includes(x.id))).slice(0, 40).map(x => { const o = { id:x.id, lv:clamp(Math.round(x.lv) || 1, 1, 3) }; if (x.pevo) { const c = cleanPevo({ [x.id]:x.pevo }); if (c[x.id]) o.pevo = c[x.id]; } if (x.pimb && x.pimb.e && Object.hasOwn(ELEM, x.pimb.e)) o.pimb = { e:x.pimb.e, l:clamp(Math.round(x.pimb.l) || 1, 1, 3), sl:clamp(Math.round(x.pimb.sl) || 1, 1, 3) }; if (Array.isArray(x.pfu)) { const fu = x.pfu.filter(k => petForms(x.id) && petForms(x.id)[k]); if (fu.length) o.pfu = fu; } if (Number.isFinite(+x.pq) && x.pq >= 0 && x.pq <= 4) o.pq = Math.round(x.pq); if (Number.isFinite(+x.pu) && x.pu >= 0) o.pu = Math.min(999, Math.round(x.pu)); return o; }) : [];
// choisir quel familier actif remplacer (ou mettre de côté) : renvoie son id ou null
function petPick(b, titre, note, storeLbl, nid, nq){
  return new Promise(res => {
    const box = document.createElement('div'); box.className = 'box petpick' + (nid ? ' xpc' : ''); box.style.cssText = 'margin:10px 0';
    let body;
    if (nid) { // comparatif chiffré : le nouveau en tête, puis chaque familier en place avec PV / dégâts / vitesse / rôle et l'écart si on le remplace
      const bn = nq != null && nq >= 0 ? Object.assign({}, b, { pq:Object.assign({}, b.pq, { [nid]:nq }) }) : b, S = (id, L, bb) => { const q = petStats(bb || b, id, L); return { hp:q.hp, dmg:q.dmg, spd:q.spd }; }, nw = S(nid, 1, bn), rq = (id, q) => { const r = RAR[Math.max(0, Math.min(4, q != null && q >= 0 ? q : rarOf(id)))]; return `<em class="xpc-r" style="color:${r.c};border-color:${r.c}99">${r.n}</em>`; };
      const card = (id, q, L, pe, rr, bb) => `<span class="xpc-ic" aria-hidden="true">${ICO[id] || '🐾'}</span><span class="xpc-n"><b>${esc(petName(id, pe))}</b>${rr}<small>niv. ${L}${PETROLE[id] ? ' · ' + ROLEN[PETROLE[id]] : ''}${pe && pe.f ? ' · 🧬 évolué' : ''}</small></span><span class="xpc-st"><span>❤️ <b>${q.hp}</b></span><span>⚔️ <b>${fr(q.dmg, 1)}</b></span><span>👟 ${petSpdWord(q.spd)}</span></span><span class="xpc-k">✨ ${petSkills(bb || b, id, L).slice(0, -1).join(' · ')}</span>`;
      const dl = (v, ic, f = x => x) => { const r = Math.round(v*10)/10; return r ? `<i class="${r > 0 ? 'up' : 'dn'}">${ic} ${r > 0 ? '+' : '−'}${f(Math.abs(r))}</i>` : `<i class="eq">${ic} =</i>`; };
      body = `<div class="xpc-new">${card(nid, nw, 1, null, rq(nid, nq), bn)}<span class="xpc-tag">Nouveau</span></div>${petsOf(b).map(id => { const L = lvOf(b, id), q = S(id, L); return `<button type="button" class="xpc-row" data-po="${esc(id)}">${card(id, q, L, b.pevo && b.pevo[id], rq(id, pqOf(b, id)))}<span class="xpc-d"><small>Le remplacer :</small>${dl(nw.hp - q.hp, '❤️')}${dl(nw.dmg - q.dmg, '⚔️', v => fr(v, 1))}${nw.spd !== q.spd ? `<i class="${nw.spd > q.spd ? 'up' : 'dn'}">👟 ${nw.spd > q.spd ? 'plus vif' : 'plus lent'}</i>` : ''}</span></button>`; }).join('')}<div class="row" style="flex-wrap:wrap;gap:8px">${storeLbl ? `<button type="button" data-po="#store">${esc(storeLbl)}</button>` : ''}<button type="button" data-po="">Annuler</button></div>`;
    } else body = `<div class="row" style="flex-wrap:wrap;gap:8px">${petsOf(b).map(id => `<button type="button" data-po="${id}">${ICO[id] || '🐾'} ${esc(petName(id, b.pevo && b.pevo[id]))} · niv. ${lvOf(b, id)}</button>`).join('')}${storeLbl ? `<button type="button" data-po="#store">${esc(storeLbl)}</button>` : ''}<button type="button" data-po="">Annuler</button></div>`;
    box.innerHTML = `<h3 style="margin:0 0 4px">🐾 ${esc(titre)}</h3><p class="small dim" style="margin:0 0 8px">${esc(note)}${nid ? ' Écarts = nouveau − ancien.' : ''}</p>${body}`;
    ovc.appendChild(box); box.scrollIntoView({ block:'nearest' });
    box.querySelectorAll('[data-po]').forEach(bt => bt.addEventListener('click', () => { box.remove(); res(bt.dataset.po || null); }));
  });
}
function petPanel(b){
  const cap = petCap(b), ps = petsOf(b), kn = b.kn || [];
  const row = (id, lv, pe, act) => `<div class="row" style="gap:8px;margin:4px 0;flex-wrap:wrap;align-items:center"><span aria-hidden="true">${ICO[id] || '🐾'}</span><b>${esc(petName(id, pe))}</b>${lv}<span class="dim small">${esc(ROLEN[PETROLE[id]] || '')}</span>${act}</div>`;
  return `<div class="box" id="petpanel" style="margin-top:12px"><h3 style="margin:0 0 4px">🐾 Familiers <span class="dim small">${ps.length}/${cap} actif${cap > 1 ? 's' : ''}</span></h3>
    ${ps.map(id => row(id, lvB(b, id), b.pevo && b.pevo[id], `<button type="button" data-pst="${id}">Mettre au Chenil</button>`)).join('') || '<p class="small dim" style="margin:0">Aucun familier actif. Ils viennent des récompenses de niveau.</p>'}
    ${kn.length ? `<h4 class="skg" style="margin-top:8px">Au Chenil <span class="dim">${kn.length}</span></h4>${kn.map((x, i) => row(x.id, lvBs(x), x.pevo, `<button type="button" data-pre="${i}">${ps.length < cap ? 'Activer' : 'Échanger'}</button>`)).join('')}` : ''}
    <p class="small dim" style="margin:6px 0 0">Emplacements : 1, +1 au niveau 1 du Chenil, +1 au niveau 3. Un familier mis de côté garde son niveau et ses évolutions.</p></div>`;
}
function petPanelBind(b, again){
  ovc.querySelectorAll('[data-pst]').forEach(bt => bt.addEventListener('click', () => { petStash(b, bt.dataset.pst); save(); again(); }));
  ovc.querySelectorAll('[data-pre]').forEach(bt => bt.addEventListener('click', async () => { const i = +bt.dataset.pre, id = (b.kn || [])[i] && b.kn[i].id; if (!id) return; if (petsOf(b).length >= petCap(b)) { const out = await petPick(b, 'Échanger avec quel familier ?', 'Le familier choisi part au Chenil, avec son niveau et ses évolutions.'); if (!out) return; petStash(b, out); } petRestore(b, b.kn.findIndex(x => x.id === id)); save(); again(); }));
}
function weaponPanel(b){
  if (!hasHands(b)) return '';
  const eq = weaponsEq(b), ar = b.ar || [], hs = handsUsed(b), qn = q => (RAR[q || 0] || RAR[0]).n;
  const row = (id, lvx, q, act) => `<div class="row" style="gap:8px;margin:4px 0;flex-wrap:wrap;align-items:center"><span aria-hidden="true">${ICO[id] || '🗡️'}</span><b>${esc(wN(id, q || 0))}</b>${lvx}<span class="dim small">${esc(qn(q))}${wQs(id, q || 0) ? ' · ' + esc(wQs(id, q || 0)) : ''} · ${handsOf(id) > 1 ? '2 mains' : '1 main'}</span>${act}</div>`;
  return `<div class="box" id="wpanel" style="margin-top:12px"><h3 style="margin:0 0 4px">🗡️ Armes <span class="dim small">mains ${hs}/2</span></h3>${wUpgrades(b).length ? `<button type="button" class="btn-src" data-wup="1" style="width:100%;margin:6px 0;border-color:var(--gold);color:var(--gold)">⬆️ Meilleure pièce au coffre (${wUpgrades(b).length})</button>` : ''}
    ${eq.map(id => row(id, lvB(b, id), wq(b, id), `<button type="button" data-wst="${id}">Ranger</button>`)).join('') || '<p class="small dim" style="margin:0">Aucune arme en main : il se bat à mains nues.</p>'}
    ${ar.length ? `<h4 class="skg" style="margin-top:8px">Au râtelier <span class="dim">${ar.length}</span></h4>${ar.map((x, i) => row(x.id, lvBs(x), x.wq, `<button type="button" data-wre="${i}">${hs + handsOf(x.id) <= 2 ? 'Équiper' : 'Échanger'}</button>`)).join('')}` : ''}
    <p class="small dim" style="margin:6px 0 0">✋✋ Une arme à 2 mains (1 coup ×${W2KT}) ou 2 armes à 1 main (2 coups). Mains pleines : +10 % de dégâts. 🛡️ Le bouclier prend une main : il pare. Une arme rangée garde son niveau.</p></div>`;
}
// ---- Armes à jet variable : coffre partagé et remplacement de la « source » ----
const wRoot = id => { let n = 0; while (SK[id] && SK[id].evo && SK[SK[id].evo] && n++ < 5) id = SK[id].evo; return SK[id] && SK[id].dup || id; };
const wDup = id => (SK[id] && SK[id].dup) || id;
// ÉVOLUTIONS D'ARMES : plus des objets du coffre mais un CODEX par vie. b.evu[id] = { q: rareté, l: niveau d'objet } = la meilleure version débloquée de l'évolution ; b.evp[id] = { lv, wx, pu } = niveau et XP gardés quand elle est désactivée. Réincarnation : les deux sont vidés.
const evuOf = (b, id) => (b && b.evu && b.evu[wDup(id)]) || null;
function evUnlock(b, id, q, l){ // 'new' | 'up' (rareté OU niveau d'objet supérieur) | 'same' (déjà débloquée à un niveau égal ou supérieur : rien ne change)
  const k = wDup(id), cur = evuOf(b, k); if (cur && q <= cur.q && l <= cur.l) return 'same';
  const n = { q:Math.max(q, cur ? cur.q : 0), l:Math.max(l, cur ? cur.l : 1) }; b.evu = Object.assign({}, b.evu, { [k]:n });
  for (const a of b.sk) if (SK[a] && SK[a].evo && SK[a].dmg && wDup(a) === k) { b.we = Object.assign({}, b.we, { [a]:Object.assign({}, b.we && b.we[a], { q:n.q }) }); wSetIl(b, a, Math.max(n.l, wIl(b, a))); } // la branche déjà portée monte avec elle
  return cur ? 'up' : 'new'; }
/* Activation d'une évolution sur l'arme `id` (base, ou forme évoluée portée) : l'arme de base doit être entièrement développée et d'une rareté au moins égale à celle de l'évolution. Renvoie '' si possible, sinon la raison. */
function evWhy(b, k, id){ const U = evuOf(b, k); if (!U) return 'Non débloquée'; const ev = !!(SK[id] && SK[id].evo), base = ev ? wSrcFull(b, id) : blkFull(b, id), q = wq(b, id);
  if (!base) return 'Arme à maxer'; if (q < U.q) return 'Arme moins rare'; return ''; }
function evPlace(b, k, rid){ // active l'évolution k à la place de la forme portée rid (niveau, XP et rodage retrouvés si elle avait été désactivée) ; renvoie l'id porté
  const U = evuOf(b, k), pk = (b.evp && b.evp[wDup(k)]) || {}; if (!U || !SK[k] || !rid) return null;
  const fid = rid.endsWith(DUPW) ? k + DUPW : k; if (!SK[fid]) return null;
  apply(b, { t:'sk', id:fid, rep:rid }); b.we = Object.assign({}, b.we, { [fid]:{ q:U.q } }); wSetIl(b, fid, Math.max(U.l, wIl(b, fid)));
  b.lv = Object.assign({}, b.lv); if ((pk.lv || 1) > 1) b.lv[fid] = pk.lv; else delete b.lv[fid]; b.wx = Object.assign({}, b.wx, { [fid]:pk.wx || 0 }); b.wp = Object.assign({}, b.wp); if (pk.pu != null) b.wp[fid] = pk.pu; else delete b.wp[fid];
  if (b.evp) { b.evp = Object.assign({}, b.evp); delete b.evp[wDup(k)]; if (!Object.keys(b.evp).length) delete b.evp; }
  return fid; }
// Niveau d'arme : l'arme gagne de l'XP à chaque combat où elle est équipée ; 3 niveaux pour toutes les armes ; plus la rareté est haute, plus l’XP par niveau est élevée
const WMAXQ = [2, 3, 4, 5, 5];
const sEv = id => !!(SK[id] && SK[id].evo && FUSD[id] && EVOB.includes(SK[id].evo)); // évolution d'un sort (même arbre que les armes)
const wEv = id => !!(SK[id] && SK[id].evo && (SK[id].dmg || sEv(id)));
/* 19/12 : TOUTES les armes ont 3 niveaux (= les 3 blocs), une ou deux mains, quelle que soit la rareté. La rareté change les dégâts par niveau (wSc : ancien plafond conservé comme échelle, le total au niveau 3 est celui de l'ancien niveau maximum) et l'XP demandée (XPQ : de plus en plus d'XP par niveau quand la rareté monte). */
const XPQ = [0.4, 0.8, 1.4, 2.2, 3.2];
const wN0 = (b, id, src) => { const v = SK[id]; if (v.race) { const q = Math.min(4, Math.max(rarOf(id), wq(b, id))); return WMAXQ[q]*(v.two ? 2 : 1); } return WMAXQ[Math.min(4, src || !wEv(id) ? wq(b, id) : weQ(b, id))]*(v.two ? 2 : 1); }; // ancien plafond de niveau selon la rareté (sert d'échelle de dégâts)
const wSc = (b, id, src) => (wN0(b, id, src) - 1)/2*(SK[id].two ? 0.4 : 1); // gain de « niveau d'arme » par niveau : × le nombre de niveaux franchis (0 à 2)
const wSrcMax = (b, id) => MAXLV;
const wEvoMax = (b, id) => { const v = SK[id]; if (!isWpn(id)) return Math.max(MAXLV, lvOf(b, id)); if (v.race) return Math.max(maxLv(id), lvOf(b, id)); return Math.max(MAXLV, lvOf(b, id)); };
const wSrcLv = (b, id) => wEv(id) ? ((WLOOT.on && wlOn(b)) ? 3 : null) ??  ((b.wsl && b.wsl[id]) || wSrcMax(b, id)) : lvOf(b, id); // une évolution déjà portée sans niveau de source enregistré : source considérée au maximum
const wSrcXp = (b, id) => wEv(id) ? ((b.wsx && b.wsx[id]) || 0) : ((b.wx && b.wx[id]) || 0);
const wSrcM = (b, id) => Math.max(wSrcMax(b, id), wSrcLv(b, id));
const wSrcFull = (b, id) => !stepNext(hasPot(id) ? blkN(potSrcU(b, id)) : BK, wSrcLv(b, id), wSrcM(b, id)); // tout acquis : 3 blocs et niveau d'effet au plafond
const wMax = (b, id) => { if (!isWpn(id)) return maxLv(id); return wEv(id) ? wEvoMax(b, id) : Math.max(wSrcMax(b, id), lvOf(b, id)); };
const wFull = (b, id) => wEv(id) ? (wSrcFull(b, id) && !stepNext(hasPot(id) ? blkN(potU(b, id)) : BK, lvOf(b, id), wEvoMax(b, id))) : !stepNext(hasPot(id) ? blkN(potU(b, id)) : BK, lvOf(b, id), wMax(b, id));
const blkFull = (b, id) => (isWpn(id) || wEv(id)) ? wFull(b, id) : !stepNext(hasPot(id) ? blkN(potU(b, id)) : BK, lvOf(b, id), maxLv(id)); // objet entièrement développé (blocs et niveaux)
const blkEvo = (b, id) => hasPot(id) && !isWpn(id) && !wEv(id) ? blkN(potU(b, id)) >= 2 : blkFull(b, id); /* éligibilité d'un SORT à l'évolution : 2 blocs acquis suffisent (le sort continue ensuite de monter) ; armes, sorts sans blocs (temps, cri) et le reste : blkFull inchangé */
const wTot = (b, id) => wEv(id) ? (wSrcLv(b, id) - 1) + lvOf(b, id) : lvOf(b, id); // niveaux cumulés de la source et de l'évolution
const mxl = (b, id) => isWpn(id) ? wMax(b, id) : maxLv(id);
const wxOf = (b, id) => (b && b.wx && b.wx[id]) || 0;
// XP à l'usage : chaque coup d'arme, sort lancé ou coup paré par le bouclier fait avancer la barre de l'objet concerné
const SPK = { fire:'feu', ice:'givre', bolt:'eclair', toxic:'poison', meteor:'meteore', bomb:'bombe', tornado:'tornade', timestop:'temps', shout:'cri', net:'filet', shadow:'ombre', potion:'potion' };
function usageOf(evs, b, side = 0, own = false){ // {id: nombre d'usages} d'après le déroulé du combat
  const u = {}, add = (id, n = 1) => { if (id) u[id] = (u[id] || 0) + n; };
  for (const e of evs) {
    if (e.a === side) { if (e.k === 'melee' || e.k === 'smash') add(e.w); else if (e.k === 'wt') { add(e.w); add(e.tn); } else if (e.k === 'pet' && e.pid) add(e.pid); else if (e.sp && (sEv(e.sp) || rSp(e.sp))) add(e.sp); else if (SPK[e.k] && !e.sp) add(SPK[e.k]); }
    else if (!own && e.k === 'melee' && e.hits && e.hits[0] && e.hits[0].r === 'block') add('bouclier');
    if (!own && e.k === 'melee' && e.a !== side && e.c && e.cw) add(e.cw);
  }
  return u;
}
const USEXP = id => 1; // 1 XP par usage ; ce sont les barres qui diffèrent : une arme frappe environ 3 à 4 fois par combat, un sort 1 à 2 fois, un bouclier para environ 1 fois
const xpMax = (b, id) => isWpn(id) ? wMax(b, id) : maxLv(id);
// BLOCS (13/12) : le niveau et le potentiel ne font plus qu'une seule progression. Un objet neuf est au niveau 0 = 70 % de ses stats ; il a 3 blocs de +10 % (80, 90, 100 %).
// Chaque bloc est une barre d'XP d'usage ; une fois pleine, +10 % de stats d'un coup. Le bloc 1 ne donne QUE les +10 % ; les blocs 2 et 3 donnent aussi l'effet de niveau 2 et 3 (tableaux UPG, SPM, FRZ…).
// Les armes de rareté haute ont ensuite quelques niveaux d'arme de plus (+2 dégâts chacun) : de simples paliers après le bloc 3.
// b.wp[id] = blocs acquis 0..3 (absent = 3 : objet entièrement développé, anciennes sauvegardes) ; b.wsp[id] = idem pour la source d'une lignée ; b.lv[id] = niveau d'effet (1..M) ; b.wx[id] = XP du palier en cours.
const BK = 3, BKP = 0.1;
const DMGSP = new Set(['feu', 'givre', 'eclair', 'poison', 'meteore', 'bombe', 'tornade', 'ombre', ...Object.keys(WT)]); // les techniques d'arme ont des blocs comme la Frappe de l'ombre
const rSp = id => { const v = SK[id]; return !!(v && FUSD[id] && UPG[id] && (v.k === 'Sort' || v.k === 'Technique') && !v.evo && !v.ult); }; // 14/12 : fusions, sorts et techniques de race sans évolution : blocs et XP d'usage comme les sorts de base (parité)
const hasPot = id => (isWpn(id) && id !== 'bouclier') || DMGSP.has(id) || sEv(id) || rSp(id) || isPet(id);
const potOn = id => hasPot(id) && !(CLV.on && clv2(id));
const blkN = u => u == null ? BK : Math.max(0, Math.min(BK, Math.round(+u) || 0)); // nombre de blocs acquis (absent = 3)
const potF = (u, id) => u == null ? 1 : 0.7 + BKP*blkN(u);
const potU = (b, id) => (WLOOT.on && SK[id] && isWpn(id) && wlOn(b)) ? BK : b && b.wp && b.wp[id] != null ? b.wp[id] : null;
const potOf = (b, id) => potOn(id) ? potF(potU(b, id), id) : 1;
const potSrcU = (b, id) => wEv(id) ? ((WLOOT.on && wlOn(b)) ? BK : b && b.wsp && b.wsp[id] != null ? b.wsp[id] : null) : potU(b, id);
const potDmg = (b, id) => wEv(id) ? (potF(potSrcU(b, id), id) + potOf(b, id))/2 : potOf(b, id);
const potPct = (u, id) => Math.round(potF(u, id)*100);
const xpNeedU = (b, id, L = lvOf(b, id)) => Math.round((isWpn(id) ? 70*XPQ[Math.min(4, Math.max(0, wEv(id) ? weQ(b, id) : wq(b, id)))] : isPet(id) ? 30 : id === 'bouclier' ? 25 : 30)*L*(hasPot(id) ? 0.75 : 1)); // 13/12 : blocs ≈ aussi rapides que l’ancien rodage (210 / 90 / 100 usages en tout)
// palier suivant d'un objet à l'état (bk blocs, niveau d'effet L, plafond M) : un bloc de plus ; à partir du bloc 2 le niveau d'effet monte aussi ; bloc 3 atteint : seuls restent les niveaux d'arme
const stepNext = (bk, L, M) => { if (bk >= BK && L >= M) return null; const nb = Math.min(BK, bk + 1); return { bk:nb, L:(nb >= 2 || bk >= BK) && L < M ? L + 1 : L }; };
function gainUse(b, uses){ const clu = []; if (CLV.on && b && st.roster.includes(b)) { try { for (const u of clGain(b, uses)) clu.push({ id:u.id, cl:1, from:u.from, L:u.to, M:clMax(b, u.id), mx:clMul(b, u.id), bk:3 }); } catch (_) {} } /* niveaux de cartes actives : modèle à part (XP par combat), les blocs ne bougent plus pour ces cartes */ // renvoie les paliers franchis [{id, bk, L, du, lup, src}] ; dans une lignée d'arme, la source et l'évolution active gagnent chacune de l'XP
  if (b && st.roster.includes(b)) { try { for (const u of wmGain(b, uses)) clu.push({ id:u.id, cl:1, from:u.from, L:u.to, M:wmMax(b, u.id), mx:wmMul(b, u.id), bk:3 }); } catch (_) {} } /* 30/12 : niveaux d'armes par type (maîtrise) */
  const ups = clu.slice();
  const run = (id, bk, L, x, M, src) => { for (let g = 0; g < 40; g++) { const nx = stepNext(bk, L, M); if (!nx) { x = 0; break; } const nd = xpNeedU(b, id, L); if (x < nd) break; x -= nd; ups.push({ id, src, bk:nx.bk, L:nx.L, du:nx.bk > bk, lup:nx.L > L }); bk = nx.bk; L = nx.L; } return [bk, L, x]; };
  for (const id of Object.keys(uses)) { if (!b.sk.includes(id) || !SK[id] || !canUp(id) || (WLOOT.on && isWpn(id) && wlOn(b)) || (CLV.on && clvOk(id) && !isWpn(id))) continue; /* armes du butin : pas d'XP */
    const add = uses[id]*USEXP(id), pot = hasPot(id);
    if (wEv(id)) {
      const sM = wSrcM(b, id), sbk = pot ? blkN(potSrcU(b, id)) : BK;
      if (stepNext(sbk, wSrcLv(b, id), sM)) { const [k, L, x] = run(id, sbk, wSrcLv(b, id), wSrcXp(b, id) + add, sM, true); b.wsl = Object.assign({}, b.wsl, { [id]:L }); b.wsx = Object.assign({}, b.wsx, { [id]:x }); if (pot) b.wsp = Object.assign({}, b.wsp, { [id]:k }); }
      const eM = xpMax(b, id), ebk = pot ? blkN(potU(b, id)) : BK;
      if (stepNext(ebk, lvOf(b, id), eM)) { const [k, L, x] = run(id, ebk, lvOf(b, id), wxOf(b, id) + add, eM, false); b.lv = Object.assign({}, b.lv, { [id]:L }); b.wx = Object.assign({}, b.wx, { [id]:x }); if (pot) b.wp = Object.assign({}, b.wp, { [id]:k }); }
      continue; }
    const M = xpMax(b, id), bk0 = pot ? blkN(potU(b, id)) : BK;
    const [k, L, x] = run(id, bk0, lvOf(b, id), wxOf(b, id) + add, M, false); b.lv = Object.assign({}, b.lv, { [id]:L }); b.wx = Object.assign({}, b.wx, { [id]:x }); if (pot && (b.wp && b.wp[id] != null || k !== bk0)) b.wp = Object.assign({}, b.wp, { [id]:k }); }
  return ups;
}
// état d'un objet (ou de la source d'une lignée) : { bk, L, M, X, N, nx } ; nx = palier suivant (null = tout est acquis)
function blkState(b, id, src){ const pot = hasPot(id), bk = pot ? blkN(src ? potSrcU(b, id) : potU(b, id)) : BK, L = src ? wSrcLv(b, id) : lvOf(b, id), M = src ? wSrcM(b, id) : (isWpn(id) ? wMax(b, id) : maxLv(id)), X = src ? wSrcXp(b, id) : wxOf(b, id), nx = stepNext(bk, L, M); return { bk, L, M, X, N:nx ? xpNeedU(b, id, L) : 0, nx, pot }; }
// ce qu'apporte le palier suivant, en une phrase
function stepGain(b, id, src){ const s = blkState(b, id, src); if (!s.nx) return ''; const o = [];
  if (s.nx.bk > s.bk) o.push(`+10 % de stats (${70 + 10*s.nx.bk} %)`); if (s.nx.L > s.L) o.push(isWpn(id) ? `plus de dégâts (niveau ${s.nx.L})` : `effet de niveau ${s.nx.L}`); const d = src ? '' : stepNums(b, id, s); return o.join(' et ') + (d ? ` : ${d}` : ''); }
/* gain CHIFFRÉ du palier suivant (15/12) : mêmes calculs que la fiche de l'objet (skCalc), sur une copie du cogneur avec le palier acquis ; seules les lignes qui changent, 2 au plus */
function stepNums(b, id, s){ try { if (typeof skCalc !== 'function' || !s || !s.nx) return ''; const c = Object.assign({}, b, { lv:Object.assign({}, b.lv, { [id]:s.nx.L }) }); if (s.pot) c.wp = Object.assign({}, b.wp, { [id]:s.nx.bk });
  const A = skCalc(b, id), B = skCalc(c, id), out = []; for (let i = 0; i < Math.min(A.length, B.length) && out.length < 2; i++) if (A[i][0] === B[i][0] && A[i][2] !== B[i][2] && /\d/.test(A[i][2])) { const x = String(A[i][2]).replace(/^≈\s*/, ''), y = String(B[i][2]).replace(/^≈\s*/, ''), u = (x.match(/[^\d\s,.%]+.*$/) || [''])[0]; out.push(`${A[i][0]} ${u && y.endsWith(u) ? x.slice(0, -u.length).trim() : x} → ${y}`); } return out.join(', '); } catch (_) { return ''; } }
const blkMsg = e => [e.du ? '+10 % de stats' : '', e.lup ? 'niveau ' + e.L : ''].filter(Boolean).join(' · ');
let TOURBLK = []; // paliers franchis pendant un tournoi, un donjon, un boss ou la Tour : affichés sur l'écran de fin existant (par cogneur)
function useXp(b, evs){ // donjons, Tour, boss, tournois : les coups et sorts du combat font aussi progresser les objets
  try { if (!b || !st.roster.includes(b) || !Array.isArray(evs)) return; const wu = gainUse(b, usageOf(evs, b)); if (wu.length) { TOURBLK.push({ who:b.name, evs:wu }); if (TOURBLK.length > 60) TOURBLK.shift(); } save(); checkAch({ b }); } catch (_) {}
}
// mêlée d'équipe (tournoi de l'écurie, pas les duels du classement ni entre amis) : chaque membre fait progresser ses armes et ses sorts selon ce qu'il a joué
function useXpTeam(team, evs){ try { team.forEach((x, i) => { if (!x || !st.roster.includes(x)) return; const wu = gainUse(x, usageOf(evs, x, i, true)); if (wu.length) { TOURBLK.push({ who:x.name, evs:wu }); if (TOURBLK.length > 60) TOURBLK.shift(); } }); save(); } catch (_) {} }
const blkWord = (id, n = 2) => { const w = isWpn(id) ? (id === 'bouclier' ? 'parade' : 'coup') : WT[id] ? 'usage' : isPet(id) ? 'attaque' : 'lancer'; return w + (n > 1 ? 's' : ''); };
// niveau affiché : blocs acquis (0 à 3), puis niveaux d'arme au-delà ; max = 3 ou plafond d'arme
const blkLv = s => s.bk + Math.max(0, s.L - 3), blkLvMax = s => Math.max(3, s.M), itLv = (lv, pu) => blkN(pu) + Math.max(0, (lv || 1) - 3); // itLv : niveau affiché d'un objet rangé
// fiche d'objet : 3 carrés (80 / 90 / 100 %), niveaux d'arme éventuels, palier suivant
function blkRow(b, id, o = {}){
  if ((isWpn(id) || wEv(id)) && WLOOT.on && b && wlOn(b)) return ''; // armes du butin : plus de blocs ni de paliers
  const s = blkState(b, id, !!o.src), N = s.nx ? s.N : 0, p = s.nx ? Math.round(100*Math.min(1, s.X/N)) : 0, curI = s.nx && s.nx.bk > s.bk ? s.bk : -1, pct = 70 + 10*s.bk;
  const sub = ['bloc 1', 'bloc 2 · niv. 2', 'bloc 3 · niv. 3'];
  const sq = [0, 1, 2].map(i => `<span class="bkb${i < s.bk ? ' done' : ''}${i === curI ? ' cur' : ''}"${i === curI ? ` style="--p:${p}%"` : ''} aria-label="Bloc ${i + 1} : ${80 + 10*i} % des stats${i < s.bk ? ', acquis' : i === curI ? `, en cours, ${s.X} sur ${N}` : ', à venir'}"><i>${80 + 10*i} %</i><s>${sub[i]}</s></span>`).join('');
  const ex = Math.max(0, s.M - 3), exCur = s.nx && s.nx.bk === s.bk && s.L >= 3 ? s.L - 3 : -1;
  const xs = ex ? `<div class="bkx" aria-label="Niveaux d'arme au-delà du bloc 3 : ${Math.max(0, s.L - 3)} sur ${ex}"><span class="bkl">Niv. 4 à ${s.M}</span>${Array.from({ length:ex }, (_, i) => `<u class="${i < s.L - 3 ? 'done' : ''}"${i === exCur ? ` style="--p:${p}%"` : ''}></u>`).join('')}<span>+${SK[id].two ? '0,8' : '2'} dégâts chacun</span></div>` : '';
  const g = s.nx ? stepGain(b, id, !!o.src) : '';
  const bar = s.nx && curI < 0 && !(ex && s.L >= 3) ? `<span class="wjet"><i style="width:${p}%;background:var(--gold)"></i></span>` : '';
  return `<div class="bkw"><div class="bkt"><span>${o.lab || 'Niveau'}</span><b${s.nx ? '' : ' class="max"'}>${s.nx ? `niveau ${blkLv(s)}/${blkLvMax(s)} · ${pct} % des stats` : '★ niveau max · 100 %'}</b></div><div class="bks">${sq}</div>${xs}${bar}${s.nx ? `<p class="bkn">Prochain palier : <b>${g}</b> · ${s.X}/${N} ${blkWord(id)} <span class="dim">(chaque ${blkWord(id, 1)} = 1 XP)</span></p>` : ''}</div>`;
}
// mini version pour les nœuds d'un arbre
const blkMini = s => `<span class="wtl">${s.nx ? 'niv. ' + blkLv(s) + '/' + blkLvMax(s) : 'niv. max'}</span><span class="bkm" aria-hidden="true">${[0, 1, 2].map(i => `<i class="${i < s.bk ? 'done' : ''}"${s.nx && s.nx.bk > s.bk && i === s.bk ? ` style="--p:${Math.round(100*Math.min(1, s.X/s.N))}%"` : ''}></i>`).join('')}</span>`;
// bilans de fin : toutes les cartes qui ont franchi un palier, côte à côte ; groups = [{ who, evs }]
function blkCards(evs){ const m = new Map(); for (const e of evs) { if (e.cl) { const k = 'c:' + e.id, a = m.get(k) || { id:e.id, cl:true, from:e.from, n:0, lup:false, L:e.L, bk:3 }; a.L = e.L; a.M = e.M; a.mx = e.mx; m.set(k, a); continue; } const k = (e.src ? 's:' : '') + e.id, a = m.get(k) || { id:e.id, src:e.src, n:0, lup:false, L:1, bk:0 }; if (e.du) a.n++; if (e.lup) a.lup = true; a.L = e.L; a.bk = e.bk; m.set(k, a); } return [...m.values()]; }
function blkStripHtml(groups){
  const cs = []; for (const g of groups || []) for (const a of blkCards(g.evs || [])) cs.push(Object.assign(a, { who:g.who }));
  if (!cs.length) return '';
  const many = new Set(cs.map(c => c.who)).size > 1, nb = cs.reduce((n, c) => n + c.n, 0);
  return `<div class="bkstrip" role="group" aria-label="Paliers franchis pendant le combat"><div class="bkh2"><b>⬆️ Paliers franchis</b><span>${nb ? `${nb} bloc${nb > 1 ? 's' : ''} de +10 %` : cs.some(c => c.cl) ? 'niveaux de cartes' : 'niveaux d’arme'}</span></div><div class="bkcards">${cs.map(c => {
    if (c.cl) return `<div class="bkcd bkcl">${many && c.who ? `<span class="bkw0">${esc(c.who)}</span>` : ''}<span class="bkring bkrl pop" style="background:conic-gradient(from 0deg,#f2b33d 0 ${Math.round(360*Math.max(0, c.from)/c.M)}deg,#fff0b0 ${Math.round(360*Math.max(0, c.from)/c.M)}deg ${Math.round(360*c.L/c.M)}deg,rgba(255,255,255,.16) ${Math.round(360*c.L/c.M)}deg 360deg)" aria-hidden="true"><span>${ICO[c.id] || '✨'}</span></span><b class="bkn1" title="${esc(SK[c.id].n)}">${esc(SK[c.id].n.replace(' (2)', ''))}</b><span class="bkp">niv. ${c.L}${c.L >= c.M ? ' MAX' : ''}</span><span class="bks2">${c.from < c.L - 1 ? `${c.from} → ${c.L} · ` : ''}×${c.mx.toFixed(2).replace('.', ',')} d’effet</span></div>`;
    const root = c.src && wRoot(c.id) !== c.id ? wRoot(c.id) : c.id, nm = SK[root].n.replace(' (2)', ''), pct = 70 + 10*c.bk, col = k => c.bk > k ? (k === c.bk - 1 && c.n ? '#ffe28a' : '#f2b33d') : 'rgba(255,255,255,.14)';
    return `<div class="bkcd">${many && c.who ? `<span class="bkw0">${esc(c.who)}</span>` : ''}<span class="bkring${c.n ? ' pop' : ''}" style="--c1:${col(0)};--c2:${col(1)};--c3:${col(2)}" aria-hidden="true"><span>${ICO[root] || ICO[c.id] || '✨'}</span></span><b class="bkn1" title="${esc(SK[root].n)}">${esc(nm)}</b>${c.n ? `<span class="bkp">+${10*c.n} %</span>` : ''}${c.lup ? `<span class="bkl">niveau ${c.L}</span>` : ''}<span class="bks2">${pct} % des stats</span></div>`; }).join('')}</div></div>`;
}
const USE_IDS = new Set(['feu', 'givre', 'eclair', 'poison', 'meteore', 'bombe', 'tornade', 'temps', 'cri', 'filet', 'ombre', 'bouclier', ...Object.keys(WT)]);
const cardUp = id => canUp(id) && !isWpn(id) && !isPet(id) && !USE_IDS.has(id) && !sEv(id) && !rSp(id) && !(CLV.on && clvOk(id)); // sous CLV les cartes actives montent par XP de combat : plus de carte « +1 niveau » ; armes, sorts lancés et bouclier montent à l'usage, plus par carte
// Évolutions d'arme : chaque évolution porte sa propre qualité (rareté) et son jet, qui font varier ses bonus (critiques, parade, étourdissement)
const EVQM = [0.8, 1, 1.2, 1.45, 1.7], EVQT = [0.92, 1, 1.1, 1.22, 1.4];
/* Évolution portée : plafonnée par le développement de la copie de base (une copie plus rare, moins avancée, fait baisser l'évolution jusqu'à 70 %) */
const evCap = (f, id) => { if (!wEv(id) || wSrcFull(f, id)) return 1; const lf = Math.min(1, wSrcLv(f, id)/Math.max(1, wSrcMax(f, id))), bf = hasPot(id) && potSrcU(f, id) != null ? blkN(potSrcU(f, id))/BK : lf; return 0.7 + 0.3*(lf + bf)/2; };
const evMul = (f, id) => { const e = SK[id] && SK[id].evo && f && f.we && f.we[id]; return e ? (EVQM[e.q] || 1)*potOf(f, id)*evCap(f, id) : 1; };
const wxv = (f, w, k) => (SK[w][k] || 0)*evMul(f, w);
const weQ = (b, id) => (b && b.we && b.we[id] && b.we[id].q != null) ? b.we[id].q : 1, weR = (b, id) => (b && b.we && b.we[id] && b.we[id].r != null) ? b.we[id].r : 0.5;
const wFlav = id => { const v = SK[id] || {}; return v.stun ? '#ff7a5c' : v.crit ? '#c77dff' : v.parry ? '#4ea8ff' : (v.reach || v.pierce) ? '#5fd068' : '#e8d27a'; };
const wBon = (b, id) => { const v = SK[id], m = evMul(b, id), pc = x => String(Math.round(x*m*1000)/10).replace('.', ','), o = []; if (v.crit) o.push(`critiques +${pc(v.crit)} %`); if (v.parry) o.push(`parade +${pc(v.parry)} %`); if (v.stun) o.push(`étourdit ${pc(v.stun)} %`); if (v.pierce) o.push('coups imparables'); if (v.reach) o.push('frappe de loin'); if (v.thr) o.push('se lance'); return o; };
// Un SEUL coffre par cogneur (b.lt) pour les armes ET les pièces. wch(b) n'en est qu'une vue « armes » (les écrans d'arme gardent leurs indices) : push/splice écrivent dans le coffre.
const wch = b => { const L = lootBin(b), A = L.filter(d => d.t === 'w').map(d => d.e);
  Object.defineProperties(A, {
    push:{ value:(...xs) => { for (const x of xs) lootPlace(b, { t:'w', e:x }, true); return Array.prototype.push.apply(A, xs); } },
    splice:{ value:(i, n = 1) => { const ws = L.filter(d => d.t === 'w'), out = []; for (let k = 0; k < n; k++) { const d = ws[i + k]; if (d) { L.splice(L.indexOf(d), 1); out.push(d.e); } } lootPump(b); return out; } } });
  return A; };
function wpnPut(b, it){ return lootPlace(b, { t:'w', e:it }, true) === 'chest'; }
function wpnBank(b, id){ // la source actuelle (avec son niveau et son XP) part au coffre du cogneur quand un exemplaire la remplace
  if (!st.roster.includes(b) || !b.sk.includes(id)) return;
  const L = wch(b); L.push({ id:wRoot(id), q:wq(b, id), r:0.5, l:wIl(b, id), lv:wSrcLv(b, id), wx:wSrcXp(b, id), pu:potSrcU(b, id), u:Date.now() });
}
// arme équipée (forme de base) pouvant être remplacée par un exemplaire de meilleure qualité ; renvoie son id
// niveau d'objet d'une arme portée (b.wl[id]) : manquant = suit le niveau du cogneur (adversaires, anciennes sauvegardes jusqu'à la prochaine montée de niveau) ; qualité × niveau d'objet = « grade » de l'arme
/* 30/12 ÉTAPE 2 « armes dans le butin » (interrupteur, ÉTEINT) : on = une arme du butin garde son NIVEAU D'OBJET (b.wl, comme une pièce d'équipement : niveau de drop = adversaire ±2) ; les dégâts suivent wLs(niveau d'objet) et la péremption wStale ; les cartes d'arme (nouvelle arme, amélioration de rareté, évolution) ne sont plus offertes aux cogneurs de l'écurie ; évolutions d'arme et armes tombent en butin ; une arme aléatoire tombe à la 1re victoire. Les armes déjà portées sont remises au niveau du cogneur une seule fois (b.wlm). */
const WLOOT = { on:true, w:0.08, v:0.012, x:0.14 }; /* 31/12 : w = part d'armes dans le tirage commun (avant 0,2) ; x = chance PAR VICTOIRE d'un tirage d'arme SÉPARÉ en plus (ne prend pas la place de l'équipement) */
/* étape 3 (suite) : compétences martiales par FAMILLE d'armes (humain d'abord) : sans arme d'une de ces familles en main, la carte est dormante */
const MSKF = { bond:['tr', 'co', 'pe', 'sp'], ombre:['tr', 'lg', 'di'], filet:['di', 'pe', 'sp'], chaparde:['lg', 'sp'] }; /* familles d'armes (WCM) */
const RWFAM = { r_clef:'marteau', r_scie:'hache', r_pince:'marteau', r_canon:'marteau', r_taser:'dague', r_piqueur:'lance', r_aiguille:'arc', r_fusil:'arc', s_femur:'marteau', s_sabre:'epee', s_faux:'hache', s_crane:'marteau', s_arcos:'arc', o_massue:'marteau', o_machette:'epee', o_hache:'hache', o_os:'marteau', o_javelot:'lance', g_fronde:'arc', g_bloc:'marteau', g_pioche:'hache', g_tronc:'marteau', g_maillet:'marteau', e_lame:'epee', e_trait:'arc' }; /* armes de race : famille pour les compétences martiales (SEULEMENT la logique de cartes ; le dessin garde wfam). Chaîne, fouet, orbe, sceptre, bâton : sans famille */
const wfamL = id => { const f = wfam(id); if (f) return f; const r = typeof wRoot === 'function' ? wRoot(id) : id; return RWFAM[r] || null; };
const WCX = { stylet:'lg', kriss:'lg', massarm:'co', javeline:'pe', baguette:'sp', cimeterre:'tr', serpe:'tr', pertuisane:'pe', sagaie:'pe', esponton:'pe', fronde:'di', sarbacane:'di', couteaux:'di', nunchaku:'sp', kusarigama:'sp', cravache:'sp', lasso:'sp', hallebarde:'pe', r_taser:'pe', baton:'co', poingam:'co', poele:'co', poireau:'co', fleau:'sp', fouet:'sp', boomerang:'di', shuriken:'di', s_chaine:'sp', o_fouet:'sp', e_orbe:'sp', e_baton:'sp', e_sceptre:'sp' }; /* exceptions : armes sans type ou dont la famille diffère de leur sous-famille */
const WCRE = [[/chaîne|fouet|martinet|orbe|sceptre|baguette|éclat prism|rayon|bâton arc/i, 'sp'], [/\barc\b|fronde|pistolet|fusil|trait/i, 'di'], [/dague|poignard|épée|sabre|machette|glaive|tomahawk|fendoir|cognée|hache|faux|scie|pioche|\blame|taser/i, 'tr'], [/lance|\bpic\b|épieu|harpon|hallebarde|foreuse|javelot|piqueur|rail/i, 'pe'], [/gourdin|massue|marteau|poing|maillet|bloc|fémur|crâne|os de|pilon|cognoir|clé|pince|canon|tronc|masse|bâton|cloche|poulet|éclat/i, 'co']];
const WCC = new Map();
function wcls(id){ let c = WCC.get(id); if (c !== undefined) return c; const r = typeof wRoot === 'function' ? wRoot(id) : id; c = WCX[r] || WCM[wfamL(r)] || null; if (!c && SK[r] && SK[r].n) { const e = WCRE.find(x => x[0].test(SK[r].n)); c = e ? e[1] : null; } WCC.set(id, c); return c; } /* famille d'une arme (tr/co/pe/di/sp) ; null pour le bouclier */
const mskOk = (f, id) => !MSKF[id] || (f.sk || []).some(k => isWpn(k) && MSKF[id].includes(wcls(k))) || MSKF[id].some(fm => wfOwn(f, fm));
/* 30/12 : ICÔNES UNIQUES PAR ARME (une emoji par arme autant que possible ; les formes « lourde / vive » d'une arme de race gardent l'icône de leur arme) */
const WICO = { stylet:'🧷', kriss:'📎', massarm:'✒️', javeline:'🥢', baguette:'🎋', epee:'🗡️', dague:'🔪', hache:'🪓', espadon:'⚔️', v_w_vive:'🌊', v_w_duel:'🤺', v_w_katana:'🌙', v_w_batarde:'🗝️', v_w_assassin:'🥷', v_w_jumelles:'✂️', v_w_kris:'🐍', v_w_main:'🧤', v_w_hguerre:'⚒️', v_w_barbare:'🐗', v_w_hlancer:'🥏', v_w_hmain:'🔖', v_w_espa1:'🛡️', v_w_espa2:'🏔️', v_w_espa3:'🦁', v_w_espa4:'🔥', r_scie:'🪚', s_sabre:'🏴‍☠️', s_faux:'🌾', o_machette:'🌿', o_hache:'🦷', e_lame:'🌟', cimeterre:'🌛', serpe:'🍃',
  baton:'🪵', gourdin:'🏏', marteau:'🔨', poingam:'🥊', poele:'🔔', poireau:'🐔', v_w_moine:'🥢', v_w_guerre:'🎍', v_w_bo:'🎋', v_w_jo:'🥖', v_w_massue:'🏑', v_w_matraque:'🔩', v_w_masse:'⚙️', v_w_cassetete:'🪨', v_w_marteau1:'🥁', v_w_marteau2:'🧰', v_w_marteau3:'🏓', v_w_marteau4:'⛏️', v_w_poing1:'🦾', v_w_poing2:'🐾', v_w_poing3:'🥋', v_w_poing4:'🔗', v_w_cloche1:'🛎️', v_w_cloche2:'🎺', v_w_cloche3:'🔕', v_w_cloche4:'🪘', v_w_poulet1:'🦃', v_w_poulet2:'🦅', v_w_poulet3:'🦆', v_w_poulet4:'🧨', r_clef:'🔧', r_pince:'🦀', r_canon:'🔫', s_femur:'🦴', s_crane:'💀', o_massue:'🌵', o_os:'🍖',
  lance:'📌', trident:'🔱', hallebarde:'🪝', v_w_pique:'🍢', v_w_lguerre:'📏', v_w_javelot:'🏇', v_w_lcourte:'📍', v_w_trid1:'🌊', v_w_trid2:'👑', v_w_trid3:'🦈', v_w_trid4:'🍴', v_w_halle1:'🪞', v_w_halle2:'🏰', v_w_halle3:'🦂', v_w_halle4:'🌿', r_taser:'⚡', r_piqueur:'🛠️', o_javelot:'🎯', pertuisane:'🗜️', sagaie:'🪶', esponton:'🪛',
  arc:'🏹', boomerang:'🪃', shuriken:'✴️', v_w_arc1:'🎣', v_w_arc2:'🥍', v_w_arc3:'🪁', v_w_arc4:'🎳', v_w_boom1:'🦷', v_w_boom2:'💿', v_w_boom3:'🧲', v_w_boom4:'🦌', v_w_shur1:'⭐', v_w_shur2:'💫', v_w_shur3:'🌀', v_w_shur4:'🪡', s_arcos:'🏺', r_aiguille:'🔦', r_fusil:'🔭', e_trait:'✨', fronde:'🪀', sarbacane:'💨', couteaux:'🍽️',
  fleau:'⛓️', fouet:'➰', v_w_fleau1:'🌐', v_w_fleau2:'☄️', v_w_fleau3:'🪢', v_w_fleau4:'💣', v_w_fouet1:'🌟', v_w_fouet2:'🐯', v_w_fouet3:'🧵', v_w_fouet4:'🎀', s_chaine:'🕸️', o_fouet:'🐻', e_orbe:'🔮', e_baton:'🪄', e_sceptre:'💎', nunchaku:'🥡', kusarigama:'🦆', cravache:'🏇', lasso:'🤠' };
WICO.kusarigama = '🌘'; WICO.v_w_trid1 = '🐙'; WICO.o_hache = '👹'; WICO.cravache = '🐴'; WICO.lasso = '⚓'; WICO.v_w_pique = '🍢'; WICO.v_w_javelot = '🎽'; WICO.v_w_fouet1 = '🌠'; WICO.v_w_halle4 = '🌱';
function applyWico(){ for (const id of Object.keys(WICO)) { if (!SK[id]) continue; ICO[id] = WICO[id]; if (SK[id + '#2']) ICO[id + '#2'] = WICO[id]; } for (const id of Object.keys(SK)) { const v = SK[id]; if (!v.dmg || ICO[id] && WICO[id]) continue; if (/ \(2\)$/.test(v.n) && SK[id.replace(/#2$/, '')] && WICO[id.replace(/#2$/, '')]) ICO[id] = WICO[id.replace(/#2$/, '')]; } }
/* 30/12 : FAMILLE D'UNE ARME ET COMPÉTENCES ASSOCIÉES (butin, inventaire, mannequin) */
const wfSkills = (b, id) => { const c = wcls(id); return c ? (b.sk || []).filter(k => (WT[k] && wtFits(id, k)) || (MSKF[k] && MSKF[k].includes(c))) : []; };
const WSI={str:['💪','Force'],agi:['🐱','Agilité'],spd:['💨','Vitesse'],mag:['🔮','Magie']};
const wsTag = id => { if(!id||!SK[id]||!SK[id].dmg||SK[id].evo&&false) return ''; let k='str'; try{ k=wStatOf(id); }catch(_){} const v=WSI[k]||WSI.str; return `<i class="wsp wsp-${k}" title="Cette arme (et ses techniques) est boostée par ta ${v[1]}">${v[0]} ${v[1]}</i>`; };
const wsPill = (id, cls) => { if (!id || !SK[id] || !SK[id].dmg || !isWpn(id)) return ''; let k = 'str'; try { k = wStatOf(id); } catch (_) {} const v = WSI[k] || WSI.str; return `<span class="ohd ${cls || 'ostat'}" title="Cette arme, ses techniques et ses compétences sont alimentées par ta stat ${v[1]}">${v[0]} ${v[1]}</span>`; }; /* 01/01 : stat qui alimente l'arme, partout où on voit son détail */
const wfChip = (b, id) => { const c = wcls(id); if (!c || !SK[id] || !SK[id].dmg || SK[id].evo) return ''; const n = wfSkills(b, id).length; return `<i class="chl wfch${n ? ' on' : ''}" title="Famille ${esc(WCS[c])} · ${n} compétence${n > 1 ? 's' : ''} de cette famille">${WCI[c]} ${({ lg:'Légère', tr:'Tranch.', co:'Contond.', pe:'Perfor.', di:'Distance', sp:'Souple' })[c]}${n ? ` · 🧰${n}` : ''}</i>${wsTag(id)}`; };
const wfPill = (b, id) => { const c = wcls(id); if (!c || !SK[id] || !SK[id].dmg || SK[id].evo) return ''; const n = wfSkills(b, id).length, bi = st.roster.indexOf(b);
  return `<button type="button" class="wfp${n ? '' : ' none'}" data-wfk="${esc(id)}" data-wfb="${bi}" aria-label="Famille ${esc(WCS[c])}, ${n} compétence${n > 1 ? 's' : ''} pour cette famille" title="Famille : ${esc(WCS[c])} · ${n} compétence${n > 1 ? 's' : ''} de cette famille — toucher pour les voir"><span class="wfc">${WCI[c]} ${esc(({ lg:'Lame légère', tr:'Tranchante', co:'Contondante', pe:'Perforante', di:'À distance', sp:'Souple' })[c])}</span><b class="wfn">🧰 ${n}</b></button>${wsTag(id)}`; };
function wfSheet(b, id){ const c = wcls(id); if (!c) return; document.querySelectorAll('.wfs').forEach(x => x.remove()); const L = wfSkills(b, id), eq = new Set(actEquipped(b)), eqw = b.sk.some(k => isWpn(k) && wcls(k) === c);
  const row = k => { const v = SK[k], on = eq.has(k), dm = !!(typeof actDormant === 'function' && actDormant(b, k)); return `<li class="wfr${on ? ' on' : ''}"><span class="wfi" aria-hidden="true">${ICO[k] || '✨'}</span><span class="wfm"><b>${esc(v.n)}</b><small>${esc(v.k === 'Technique' ? 'Technique' : 'Compétence')}${WT[k] ? ' · ' + esc(WT[k].lv || '') : ''}</small></span><span class="wfs2">${on ? '🃏 équipée' : dm ? '🔒 arme absente' : '🎒 inventaire'}</span></li>`; };
  const d = document.createElement('div'); d.className = 'wfs'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Compétences de la famille ' + WCS[c]);
  d.innerHTML = `<div class="wfsb"></div><div class="wfsc"><button type="button" class="wfx" aria-label="Fermer">✕</button><h4>${WCI[c]} ${esc(SK[id].n)} <small>· ${esc(WCP[c])}</small></h4><p class="small dim">${wsPill(id, 'ostat inl')} ${L.length ? `Tu as <b>${L.length}</b> carte${L.length > 1 ? 's' : ''} pour cette famille${eqw ? '' : ' : elles se réveillent dès que tu équipes une arme ' + esc(WCP[c])}.` : `Aucune compétence ni technique pour les armes ${esc(WCP[c])} : elles apparaîtront dans tes récompenses.`}</p>${L.length ? `<ul class="wfl">${L.map(row).join('')}</ul>` : ''}</div>`;
  document.body.appendChild(d); const kill = () => d.remove(); d.querySelector('.wfx').onclick = kill; d.querySelector('.wfsb').onclick = kill; }
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-wfk]'); if (!t) return; ev.preventDefault(); ev.stopPropagation(); const b = st.roster[+t.dataset.wfb] || me(); if (b) wfSheet(b, t.dataset.wfk); }, true);
const mskNames = id => (MSKF[id] || []).map(x => WTFS[x]).join(', ');
const actDormant = (f, id) => !reqOk(f, id) || actDormantW(f, id);
const actDormantW = (f, id) => !!(wlOn(f) && ((typeof WT !== 'undefined' && WT[id] && !wtHas(f, id)) || (MSKF[id] && !mskOk(f, id)))); /* étape 3 : technique d'arme sans arme de sa famille en main = dormante (inventaire, hors barre) */
const wlOn = b => !!(WLOOT.on && b && hasHands(b) && (b.__wl || b.__xp || (typeof st !== 'undefined' && st.roster && st.roster.includes(b)))); // __wl : posé par simulate sur le cogneur de l'écurie avant le clonage (rAl)
const wIl = (b, w) => { if (wlOn(b)) { if (!b.wlm) { b.wlm = 1; b.wl = Object.assign({}, b.wl); for (const k of (b.sk || [])) if (SK[k] && SK[k].dmg) b.wl[k] = b.lvl || 1; for (const e of (b.ar || [])) if (e && SK[e.id] && SK[e.id].dmg && e.wl == null) e.wl = b.lvl || 1; } if (b.wl && b.wl[w] != null) return b.wl[w]; } return (b && b.lvl) || 1; }; /* 14/12 : le niveau d'objet des armes ne compte plus (la rareté seule) : l'arme suit le niveau du cogneur, plus d'arme « périmée » */
const wSetIl = (b, id, l) => { b.wl = Object.assign({}, b.wl); if (Number.isFinite(l) && l >= 1) b.wl[id] = Math.round(l); else delete b.wl[id]; };
const wGr = (q, l) => WQM[q || 0]*wLs(l || 1);
const wqTarget = (b, o) => { if (!o || o.t !== 'wq') return null; const id = b.sk.find(k => isWpn(k) && wRoot(k) === wRoot(o.id)); return id && wGr(o.q, o.l != null ? o.l : b.lvl) > wGr(wq(b, id), wIl(b, id)) + 1e-9 ? id : null; };
// meilleure qualité de l'arme équipée : elle prend la place de l'ancienne (rien au coffre). Niveau, blocs, XP d'usage, évolution, rangs et imprégnation sont CONSERVÉS : seules la qualité, le niveau d'objet et le jet changent (donc les dégâts de base)
function wqSwap(b, o){ const id = wqTarget(b, o); if (!id) return false; b.wq = Object.assign({}, b.wq, { [id]:o.q }); wSetIl(b, id, o.l != null ? o.l : b.lvl); if (o.r != null) b.wr = Object.assign({}, b.wr, { [id]:o.r });
  const ev = wEv(id), cl = ev ? wSrcLv(b, id) : lvOf(b, id); // la pièce du coffre est plus avancée que l'arme portée : on prend sa progression, sinon on garde celle de l'arme portée
  if ((o.lv || 1) > cl) { const stp = (f, v) => { b[f] = Object.assign({}, b[f]); if (v != null && (f !== 'lv' || v > 1)) b[f][id] = v; else delete b[f][id]; }; if (ev) { stp('wsl', o.lv); stp('wsx', o.wx || 0); stp('wsp', o.pu); } else { stp('lv', o.lv); stp('wx', o.wx || 0); stp('wp', o.pu); } }
  return true; }
const wReq = e => e && e.l ? Math.max(1, e.l - 2) : 0, // niveau requis = niveau d'objet − 2 (comme l'équipement)
   wReqTag = (b, e) => { const n = wReq(e); return n > 1 && n >= b.lvl ? `<span class="wreq${b.lvl < n ? ' bad' : ''}">niv. ${n} requis</span>` : ''; };
const wJet = r => Math.round(r*100), wJetCol = r => r >= 0.8 ? '#ffb020' : r >= 0.5 ? '#5fd068' : r >= 0.25 ? '#c9bcc4' : '#e07a7a';
function wJetBar(r){ return ''; }

// 17/12 renfort de donjon : pastille posée juste à côté de la carte source (arbres d'armes et de familiers, fiche d'une compétence)
const dbPill = (b, id) => { if (!b || !b.dboost || b.dboost[id] == null) return ''; const q = b.dboost[id], R = RAR[q]; return `<span class="dbr" style="--rc:${R.c}" title="Renfort de donjon (${R.n}) : l’effet de cette carte monte de ${dbPct(id, q)} %"><span class="dbi" aria-hidden="true">⚙️</span><span class="dbt"><b>Renfort</b><small>${R.n} · +${dbPct(id, q)} %</small></span></span>`; };
function spellSource(b, id, back, sel){
  const root = wRoot(id), ev = wEv(id), RB = RAR[rarOf(root)], bank = wch(b).map((e, i) => ({ e, i }));
  const kids = Object.keys(SK).filter(k => SK[k].evo === root && sEv(k));
  const sL = ev ? wSrcLv(b, id) : lvOf(b, id), sM = MAXLV, sX = ev ? wSrcXp(b, id) : wxOf(b, id), eL = ev ? lvOf(b, id) : 0, eM = MAXLV, eX = ev ? wxOf(b, id) : 0;
  const srcOn = sL < sM, evoOn = ev && eL < eM;
  const bar = (L, M, X, N, on) => L >= M ? `<span class="wjet"><i style="width:100%;background:var(--gold)"></i></span>` : `<span class="wjet"><i style="width:${Math.min(100, Math.round(((L - 1 + X/N)/(M - 1 || 1))*100))}%;background:${on ? 'var(--gold)' : '#8a7a6a'}"></i></span>`;
  const nlv = (L, M, X, N, on) => `<span class="wtl">${L >= M ? 'niv. max' : 'niv. ' + L + '/' + M}</span>${bar(L, M, X, N, on)}`;
  const nodeSq = (k, o) => `<div class="wtq${o.on ? ' on' : ''}${o.lock ? ' lock' : ''}${o.unl ? ' unl' : ''}${o.full ? ' full' : ''}${o.pick && o.pick === sel ? ' wsel' : ''}"${o.pick ? ` data-wsel="${o.pick}" role="button" tabindex="0"` : ''} style="--lc:${SK[k].c};--rc:${o.rc}" title="${esc(SK[k].n)}"><div class="wtb"><span class="wti" aria-hidden="true">${ICO[k] || '✨'}</span>${o.full ? '<span class="wtst">★</span>' : ''}</div><b class="wtn2">${esc(SK[k].n)}</b><span class="wts" style="color:${o.on ? o.rc : 'inherit'}">${o.sub}</span>${o.lv || ''}</div>`;
  const cur = ev ? id : '';
  let tree = `<div class="wtr root">${nodeSq(root, { on:true, rc:RB.c, sub:esc(RB.n), full:!blkState(b, id, true).nx, lv:blkMini(blkState(b, id, true)) })}</div><div class="wtstem" style="--lc:${ev ? 'var(--gold)' : '#6b5a4a'}"></div><div class="wtr n${kids.length}">${kids.map(k => { const nb = bank.filter(x => x.e.id === k).length;
    return k === cur ? nodeSq(k, { pick:k, on:true, rc:RAR[SK[k].rar].c, sub:esc(RAR[SK[k].rar].n), full:!blkState(b, id, false).nx, lv:blkMini(blkState(b, id, false)) })
      : nodeSq(k, { pick:k, on:false, lock:!nb, unl:!!nb, rc:'#8a7a6a', sub:nb ? `<span style="color:var(--gold)">débloquée${nb > 1 ? ' ×' + nb : ''}</span>` : 'verrouillée' }); }).join('')}</div>`;
  const rootDesc = SK[root].d || '';
  let selBox = `<div class="box"><p class="small dim" style="margin:0">Touche une évolution de l’arbre pour la voir, l’activer ou la désactiver.</p></div>`;
  if (sel && kids.includes(sel)) { const k = sel, isOn = cur === k, mine = bank.filter(x => x.e.id === k).sort((x, y) => (y.e.lv || 1) - (x.e.lv || 1) || (y.e.wx || 0) - (x.e.wx || 0));
    const rows = mine.map(({ e, i }) => `<div class="wbk" style="--rc:${RAR[SK[k].rar].c}"><span class="wbi" aria-hidden="true">${ICO[k] || '✨'}</span><div class="wbm"><b>${esc(SK[k].n)}</b><span class="small dim">niv. ${itLv(e.lv, e.pu)}/3${e.wx ? ' (+XP)' : ''}</span></div><button type="button" data-spg="${i}:${esc(k)}"${b.lvl < EVOMIN ? ' disabled' : ''}>${isOn ? 'Remplacer' : 'Activer'}</button></div>`).join('');
    selBox = `<div class="box wevb" style="--rc:${isOn ? RAR[SK[k].rar].c : '#8a7a6a'}"><h3 style="margin:0 0 4px">${ICO[k] || ''} ${esc(SK[k].n)} <span class="wsr" style="color:${isOn ? RAR[SK[k].rar].c : 'inherit'}">${isOn ? 'activée' : (mine.length ? 'désactivée' : 'verrouillée')}</span></h3><p class="small dim" style="margin:0 0 6px">${esc(FUSD[k].d || '')}</p>
      ${isOn ? blkRow(b, id, { lab:'Cette évolution' }) + `<button type="button" class="wunb" data-spun="1">⏻ Désactiver</button>` : ''}
      ${b.lvl < EVOMIN ? `<p class="small" style="margin:8px 0 0;color:#e0a85f">Les évolutions s’activent à partir du niveau ${EVOMIN} du cogneur.</p>` : ''}
      <h4 class="skg" style="margin:10px 0 2px">${isOn ? 'Autres exemplaires au coffre' : 'Exemplaires au coffre'} <span class="dim">${mine.length}</span></h4>${rows || '<p class="small dim" style="margin:0">Aucun exemplaire : l’évolution s’obtient par une carte de récompense à la montée de niveau, dès le niveau 5 du cogneur.</p>'}</div>`; }
  openOv(`<div class="row hpg"><button type="button" id="wsback">← Retour</button><h2 id="ovt" style="margin:0">🧬 ${esc(SK[root].n)}</h2></div>
    <div class="box wsbox${!blkState(b, id, true).nx ? ' wmax' : ''}" style="--rc:${RB.c}"><div class="wsx" style="--rc:${RB.c}"><span class="wsi" aria-hidden="true">${ICO[root] || '✨'}</span><div class="wsm"><b>${esc(SK[root].n)}</b><span class="wsr" style="color:${RB.c}">${esc(RB.n)}</span></div></div>${blkRow(b, id, { src:true, lab:'Sort de base' })}<p class="small dim" style="margin:6px 0 0">Chaque nœud actif qui n’est pas au maximum gagne 1 XP à chaque lancer.</p></div>
    <div class="box"><h3 style="margin:0 0 8px">Arbre des évolutions</h3><p class="small dim" style="margin:0 0 8px">Touche une évolution. <b style="color:var(--gold)">Allumée</b> = active · <b>contour doré</b> = au coffre · <b>grisée</b> = à trouver · ★ = niveau max.</p><div class="wtree">${tree}</div></div>
    ${selBox}
    <div class="box"><div class="row" style="justify-content:space-between"><span class="small dim">Coffre de ce cogneur.</span><button type="button" id="wschest" class="btn-src">📦 ${lootN(b)}/${LOOTCAP}${lootNP(b) ? ' ⏳' + lootNP(b) : ''}</button></div></div>`, { esc:() => back() });
  if (sel) { const pn = ovc.querySelector('.wevb'); if (pn && pn.scrollIntoView) pn.scrollIntoView({ block:'nearest' }); }
  ovc.querySelector('#wsback').addEventListener('click', () => back());
  ovc.querySelector('#wschest').addEventListener('click', () => lootOpen(b, () => spellSource(b, id, back, sel), { type:'w' }));
  ovc.querySelectorAll('[data-wsel]').forEach(n => { const go = () => spellSource(b, id, back, n.dataset.wsel === sel ? '' : n.dataset.wsel); n.addEventListener('click', go); n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
  const again = (msg, nid, ns) => { save(); refresh(); spellSource(b, nid || id, back, ns === undefined ? sel : ns); if (msg) toast(msg); };
  const unplug = fid => { const rid = SK[fid].evo; if (!SK[rid]) return null;
    wch(b).push({ id:fid, q:SK[fid].rar, r:0.5, lv:lvOf(b, fid), wx:wxOf(b, fid), pu:potU(b, fid), u:Date.now() });
    const i = b.sk.indexOf(fid), sl = wSrcLv(b, fid), sx = wSrcXp(b, fid), sp = potSrcU(b, fid), rk0 = b.rk && b.rk[fid], im0 = b.imb && b.imb[fid];
    b.sk = b.sk.slice(); b.sk[i] = rid;
    for (const f of ['lv', 'wx', 'wsl', 'wsx', 'wp', 'wsp', 'rk', 'imb']) if (b[f] && b[f][fid] !== undefined) { b[f] = Object.assign({}, b[f]); delete b[f][fid]; }
    b.lv = Object.assign({}, b.lv); if (sl > 1) b.lv[rid] = sl; else delete b.lv[rid]; b.wx = Object.assign({}, b.wx, { [rid]:sx }); if (sp != null) b.wp = Object.assign({}, b.wp, { [rid]:sp });
    if (rk0) b.rk = Object.assign({}, b.rk, { [rid]:rk0 }); if (im0) b.imb = Object.assign({}, b.imb, { [rid]:im0 });
    return rid; };
  ovc.querySelectorAll('[data-spg]').forEach(bt => bt.addEventListener('click', () => { const [i0, k] = bt.dataset.spg.split(':'), i = +i0, e = wch(b)[i]; if (!e || e.id !== k || b.lvl < EVOMIN) return;
    wch(b).splice(i, 1); let rid = id; if (ev) { rid = unplug(id); if (!rid) return; }
    apply(b, { t:'sk', id:k, rep:rid }); b.lv = Object.assign({}, b.lv); if ((e.lv || 1) > 1) b.lv[k] = e.lv; else delete b.lv[k]; b.wx = Object.assign({}, b.wx, { [k]:e.wx || 0 }); b.wp = Object.assign({}, b.wp); if (e.pu != null) b.wp[k] = e.pu; else delete b.wp[k];
    again(`🧬 ${SK[k].n} activée`, k, k); }));
  ovc.querySelectorAll('[data-spun]').forEach(bt => bt.addEventListener('click', () => { if (!ev) return; const rid = unplug(id); if (!rid) return; again(`⏻ ${SK[id].n} désactivée : elle est au coffre avec son niveau`, rid, id); }));
}
function weaponSource(b, id, back, sel){
  const root = wRoot(id), ev = wEv(id), R = RAR[wq(b, id)], cur = wBase(b, id), bank = wch(b).map((e, i) => ({ e, i }));
  const kids = p => Object.keys(SK).filter(k => SK[k].evo === p && SK[k].dmg && !SK[k].dup);
  const chain = []; for (let k = id; k && wDup(k) !== root; k = SK[k].evo) chain.unshift(k);
  const worn = chain.map(wDup);
  const sL = wSrcLv(b, id), sM = wSrcM(b, id), sX = wSrcXp(b, id), eL = ev ? lvOf(b, id) : 0, eM = ev ? wEvoMax(b, id) : 0, eX = ev ? wxOf(b, id) : 0;
  const srcOn = sL < sM, evoOn = ev && eL < eM; // tous les nœuds actifs non pleins s'entraînent
  const bar = (L, M, X, N, on) => L >= M ? `<span class="wjet"><i style="width:100%;background:var(--gold)"></i></span>` : `<span class="wjet"><i style="width:${Math.min(100, Math.round(((L - 1 + X/N)/(M - 1 || 1))*100))}%;background:${on ? 'var(--gold)' : '#8a7a6a'}"></i></span>`;
  const nodeSq = (k, o) => `<div class="wtq${o.on ? ' on' : ''}${o.lock ? ' lock' : ''}${o.unl ? ' unl' : ''}${o.full ? ' full' : ''}${o.pick && o.pick === sel ? ' wsel' : ''}"${o.pick ? ` data-wsel="${o.pick}" role="button" tabindex="0"` : ''} style="--lc:${wFlav(k)};--rc:${o.rc}" title="${esc(SK[k].n)}"><div class="wtb"><span class="wti" aria-hidden="true">${ICO[k] || '🗡️'}</span>${o.full ? '<span class="wtst">★</span>' : ''}</div><b class="wtn2">${esc(SK[k].n.replace(' (2)', ''))}</b><span class="wts" style="color:${o.on ? o.rc : 'inherit'}">${o.sub}</span>${o.lv || ''}</div>`;
  const lvl = (ids, par) => `<div class="wtstem" style="--lc:${par ? 'var(--gold)' : '#6b5a4a'}"></div><div class="wtr n${ids.length}">${ids.join('')}</div>`;
  const nlv = (L, M, X, N, on) => `<span class="wtl">${L >= M ? 'niv. max' : 'niv. ' + L + '/' + M}</span>${bar(L, M, X, N, on)}`;
  let tree = `<div class="wtr root">${nodeSq(root, { on:true, rc:R.c, sub:esc(R.n), full:!blkState(b, id, true).nx, lv:blkMini(blkState(b, id, true)) })}${dbPill(b, id)}</div>`;
  let par = root, d = 0;
  while (d < 4) { const ks = kids(par); if (!ks.length) break; const pick = worn[d];
    tree += lvl(ks.map(k => { const U = evuOf(b, k);
      return k === pick ? nodeSq(k, { pick:k, on:true, rc:RAR[weQ(b, chain[d])].c, sub:`${esc(RAR[weQ(b, chain[d])].n)} · niv.\u00a0${wIl(b, id)}`, full:!blkState(b, id, false).nx, lv:blkMini(blkState(b, id, false)) })
        : nodeSq(k, { pick:k, on:false, lock:!U, unl:!!U, rc:U ? RAR[U.q].c : '#8a7a6a', sub:U ? `<span style="color:${RAR[U.q].c}">${esc(RAR[U.q].n)} · niv.\u00a0${U.l}</span>` : 'verrouillée' }); }), !!pick);
    if (!pick) break; par = pick; d++; }
  const xr = b.rk && b.rk[id] ? gPicks(b, id).length : 0;
  const baseBk = bank.filter(x => !SK[x.e.id].evo && x.e.id === root).sort((x, y) => wDm(root, y.e.q, y.e.r) - wDm(root, x.e.q, x.e.r)).map(({ e, i }) => { const dd = Math.round((wDm(id, e.q, 0.5) - cur)/Math.max(1, cur)*100), RR = RAR[e.q];
    return `<div class="wbk" style="--rc:${RR.c}"><span class="wbi" aria-hidden="true">${ICO[root] || '🗡️'}</span><div class="wbm"><b style="color:${RR.c}">${esc(RR.n)}</b><span class="dim small">${(WLOOT.on && wlOn(b)) ? 'niv. d’objet ' + (e.wl || b.lvl) : 'niv. ' + itLv(e.lv, e.pu) + (e.wx ? ' (+XP)' : '')}</span>${wReqTag(b, e)}</div><span class="wbd ${dd > 0 ? 'up' : dd < 0 ? 'dn' : ''}">${dd > 0 ? '▲ +' : dd < 0 ? '▼ ' : '= '}${dd} %</span><button type="button" data-wrep="${i}"${b.lvl < wReq(e) ? ' disabled' : ''}>Remplacer</button></div>`; }).join('');
  const par0 = wDup(ev ? SK[id].evo : id), bonOf = (g, e) => { const m = EVQM[e.q] || 1, pc = x => String(Math.round(x*m*1000)/10).replace('.', ','); return [SK[g].crit ? `critiques +${pc(SK[g].crit)} %` : '', SK[g].parry ? `parade +${pc(SK[g].parry)} %` : '', SK[g].stun ? `étourdit ${pc(SK[g].stun)} %` : '', SK[g].pierce ? 'coups imparables' : '', SK[g].reach ? 'frappe de loin' : ''].filter(Boolean); };
  let selBox = `<div class="box"><p class="small dim" style="margin:0">Touche une évolution de l’arbre pour la voir, l’activer ou la désactiver.</p></div>`;
  if (sel && SK[sel] && SK[sel].evo === par0) { const k = sel, isOn = ev && wDup(id) === k, U = evuOf(b, k), pk = (b.evp && b.evp[k]) || {};
    const RU = U ? RAR[U.q] : null, bo = U ? bonOf(k, { q:U.q }) : [], dd = U && !isOn ? Math.round(((EVQM[U.q] || 1) - (EVQM[ev ? weQ(b, id) : 1] || 1))/(EVQM[ev ? weQ(b, id) : 1] || 1)*100) : null;
    const row = U && !isOn ? `<div class="wbk" style="--rc:${RU.c}"><span class="wbi" aria-hidden="true">${ICO[k] || '🗡️'}</span><div class="wbm"><b style="color:${RU.c}">${esc(RU.n)}</b><span class="dim small">obj. ${U.l} ${(WLOOT.on && wlOn(b)) ? '' : ' · niv. ' + itLv(pk.lv, pk.pu) + '/' + Math.max(3, WMAXQ[Math.min(4, U.q)]*(SK[k].two ? 2 : 1)) + (pk.wx ? ' (+XP)' : '')}${dd == null || !ev ? '' : ` · <span style="color:${dd > 0 ? '#7dff9a' : dd < 0 ? '#ff8a7a' : 'inherit'}">${dd > 0 ? '▲ +' : dd < 0 ? '▼ ' : '= '}${dd} %</span>`}</span></div><button type="button" data-wgr="${esc(k)}"${b.lvl < EVOMIN || evWhy(b, k, id) ? ' disabled' : ''}>${evWhy(b, k, id) || (ev ? 'Remplacer' : 'Activer')}</button></div>` : '';
    const RE = isOn ? RAR[weQ(b, id)] : null, bons = isOn ? wBon(b, id) : [];
    selBox = `<div class="box wevb" style="--rc:${RE ? RE.c : RU ? RU.c : '#8a7a6a'}"><h3 style="margin:0 0 4px">${ICO[k] || ''} ${esc(SK[k].n.replace(' (2)', ''))} ${isOn ? `<span class="wsr" style="color:${RE.c}">${esc(RE.n)} · activée</span>` : `<span class="wsr" style="color:${RU ? RU.c : 'inherit'}">${U ? 'débloquée' : 'verrouillée'}</span>`}</h3><p class="small dim" style="margin:0 0 6px">${esc(SK[k].d || '')}</p>${bons.length ? `<p class="small" style="margin:0 0 6px">${bons.map(x => `<span class="wbon">${esc(x)}</span>`).join(' ')}</p>` : ''}
      ${U ? `<p class="small" style="margin:0 0 6px">Meilleure version débloquée : <b style="color:${RU.c}">${esc(RU.n)}</b>, niveau d’objet <b>${U.l}</b>. Elle s’améliore quand tu choisis une carte d’évolution plus rare.</p>` : ''}
      ${isOn ? blkRow(b, id, { lab:'Cette évolution' }) + `<button type="button" class="wunb" data-wun="1">⏻ Désactiver</button>` : ''}
      ${b.lvl < EVOMIN ? `<p class="small" style="margin:8px 0 0;color:#e0a85f">Les évolutions s’activent à partir du niveau ${EVOMIN} du cogneur.</p>` : ''}${row}${U ? '' : '<p class="small dim" style="margin:6px 0 0">Pas encore débloquée : les évolutions d’armes arrivent par les cartes de niveau, quand une arme portée est entièrement développée.</p>'}</div>`; }
  openOv(`<div class="row hpg"><button type="button" id="wsback">← Retour</button><h2 id="ovt" style="margin:0">🧬 Source</h2></div>
    <div class="box wsbox${!blkState(b, id, true).nx ? ' wmax' : ''}" style="--rc:${R.c}"><div class="wsx" style="--rc:${R.c}"><span class="wsi" aria-hidden="true">${ICO[root] || '🗡️'}</span><div class="wsm"><b>${esc(wN(root, wq(b, id)))}</b><span class="wsr" style="color:${R.c}">${esc(R.n)}</span>${wsTag(root)}</div><div class="wsd"><b>${Math.round(cur*10)/10}</b><span class="small dim">dégâts</span></div></div>${blkRow(b, id, { src:true, lab:'Source' })}${(WLOOT.on && wlOn(b)) ? `<p class="small dim" style="margin:6px 0 0">Une arme n’a pas de niveau : ses dégâts dépendent de sa rareté et de son niveau de drop. Ta <b>maîtrise</b> de la famille d’armes la renforce.</p>` : `<details class="small dim" style="margin:6px 0 0"><summary style="cursor:pointer;min-height:32px">ℹ️ Comment l’arme monte</summary><p style="margin:4px 0 0">Chaque nœud actif gagne 1 XP par coup porté. 3 niveaux pour toutes les armes ; plus la rareté est haute, plus chaque niveau demande d’XP.</p></details>`}</div>
    <div class="box"><h3 style="margin:0 0 8px">Arbre des évolutions${xr ? ` <span class="dim small">✦${xr} maîtrise${xr > 1 ? 's' : ''}</span>` : ''}</h3><p class="small dim" style="margin:0 0 8px">Touche une évolution. <b style="color:var(--gold)">Allumée</b> = active · <b>contour de rareté</b> = débloquée (rareté et niveau d’objet) · <b>grisée</b> = à trouver · ★ = niveau max.</p><div class="wtree">${tree}</div></div>
    ${selBox}<div class="box"><div class="row" style="justify-content:space-between"><h3 style="margin:0 0 6px">Sources au coffre <span class="dim small">${esc(SK[root].n)}</span></h3><button type="button" id="wschest" class="btn-src">📦 ${lootN(b)}/${LOOTCAP}${lootNP(b) ? ' ⏳' + lootNP(b) : ''}</button></div>${baseBk || `<p class="small dim" style="margin:0">Aucun exemplaire de ce type.</p>`}</div>`, { esc:() => back() });
  if (sel) { const pn = ovc.querySelector('.wevb'); if (pn && pn.scrollIntoView) pn.scrollIntoView({ block:'nearest' }); }
  ovc.querySelector('#wsback').addEventListener('click', () => back());
  const again = (msg, nid, ns) => { save(); refresh(); weaponSource(b, nid || id, back, ns === undefined ? sel : ns); if (msg) toast(msg); };
  ovc.querySelector('#wschest').addEventListener('click', () => lootOpen(b, () => weaponSource(b, id, back, sel), { type:'w' }));
  ovc.querySelectorAll('[data-wsel]').forEach(n => { const go = () => weaponSource(b, id, back, n.dataset.wsel === sel ? '' : n.dataset.wsel); n.addEventListener('click', go); n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
  ovc.querySelectorAll('[data-wrep]').forEach(bt => bt.addEventListener('click', () => { const i = +bt.dataset.wrep, e = wch(b)[i]; if (!e || e.id !== root || b.lvl < wReq(e)) return;
    wch(b).splice(i, 1); const oq0 = wq(b, id); if (e.q <= oq0) wpnBank(b, id); /* une source plus rare écrase l'ancienne */ b.wq = Object.assign({}, b.wq, { [id]:e.q }); wSetIl(b, id, e.l);
    if (ev) { b.wsl = Object.assign({}, b.wsl, { [id]:e.lv || 1 }); b.wsx = Object.assign({}, b.wsx, { [id]:e.wx || 0 }); b.wsp = Object.assign({}, b.wsp); if (e.pu != null) b.wsp[id] = e.pu; else delete b.wsp[id]; }
    else { b.lv = Object.assign({}, b.lv); if ((e.lv || 1) > 1) b.lv[id] = e.lv; else delete b.lv[id]; b.wx = Object.assign({}, b.wx, { [id]:e.wx || 0 }); b.wp = Object.assign({}, b.wp); if (e.pu != null) b.wp[id] = e.pu; else delete b.wp[id]; }
    again(`🧬 ${SK[id].n} remplacée : ${RAR[e.q].n}${e.q <= oq0 ? '. L’ancienne est au coffre' : ' (l’ancienne est écrasée)'}`); }));
  // désactive l'évolution portée par `fid` : elle reste débloquée (codex), son niveau et son XP sont gardés ; l'arme retrouve sa forme de base
  const unplug = fid => { const rid = SK[fid].evo; if (!SK[rid]) return null;
    b.evp = Object.assign({}, b.evp, { [wDup(fid)]:{ lv:lvOf(b, fid), wx:wxOf(b, fid), pu:potU(b, fid) } });
    const wl0 = b.wl && b.wl[fid], i = b.sk.indexOf(fid), sl = wSrcLv(b, fid), sx = wSrcXp(b, fid), sp = potSrcU(b, fid), q0 = wq(b, fid), rk0 = b.rk && b.rk[fid], im0 = b.imb && b.imb[fid];
    b.sk = b.sk.slice(); b.sk[i] = rid;
    for (const f of ['lv', 'wx', 'wsl', 'wsx', 'wp', 'wsp', 'wq', 'wl', 'we', 'rk', 'imb']) if (b[f] && b[f][fid] !== undefined) { b[f] = Object.assign({}, b[f]); delete b[f][fid]; }
    b.wq = Object.assign({}, b.wq, { [rid]:q0 }); if (wl0 != null) wSetIl(b, rid, wl0); b.lv = Object.assign({}, b.lv); if (sl > 1) b.lv[rid] = sl; else delete b.lv[rid]; b.wx = Object.assign({}, b.wx, { [rid]:sx }); if (sp != null) b.wp = Object.assign({}, b.wp, { [rid]:sp });
    if (rk0) b.rk = Object.assign({}, b.rk, { [rid]:rk0 }); if (im0) b.imb = Object.assign({}, b.imb, { [rid]:im0 });
    return rid; };
  ovc.querySelectorAll('[data-wgr]').forEach(bt => bt.addEventListener('click', () => { const k = bt.dataset.wgr; if (!evuOf(b, k) || b.lvl < EVOMIN || evWhy(b, k, id)) return;
    let rid = id; if (ev) { rid = unplug(id); if (!rid) return; }
    const fid = evPlace(b, k, rid); if (!fid) return;
    again(`🌱 ${SK[fid].n} activée (${RAR[weQ(b, fid)].n})`, fid, k); }));
  ovc.querySelectorAll('[data-wun]').forEach(bt => bt.addEventListener('click', () => { if (!ev) return; const rid = unplug(id); if (!rid) return;
    again(`⏻ ${SK[id].n} désactivée : elle reste débloquée, avec son niveau`, rid, wDup(id)); }));
}
function weaponPick(b, titre, opts){
  return new Promise(res => {
    const box = document.createElement('div'); box.className = 'box petpick'; box.style.cssText = 'margin:10px 0';
    box.innerHTML = `<h3 style="margin:0 0 4px">🗡️ ${esc(titre)}</h3><div class="row" style="flex-wrap:wrap;gap:8px">${opts.map((o, i) => `<button type="button" data-wo="${i}">${o.map(id => esc(SK[id].n) + ' niv. ' + lvOf(b, id)).join(' + ')}</button>`).join('')}<button type="button" data-wo="">Annuler</button></div>`;
    ovc.appendChild(box); box.scrollIntoView({ block:'nearest' });
    box.querySelectorAll('[data-wo]').forEach(bt => bt.addEventListener('click', () => { box.remove(); res(bt.dataset.wo === '' ? null : opts[+bt.dataset.wo]); }));
  });
}
// Meilleures armes au coffre : une pièce de plus haute rareté que celle qui est portée (arme ou évolution) peut la remplacer ; l'ancienne est écrasée
function wUpgrades(b){
  const out = [], eq = weaponsEq(b).filter(id => SK[id].dmg), L = wch(b);
  for (const id of eq) { const ev = wEv(id);
    L.forEach((e, i) => { if (b.lvl < wReq(e)) return;
      if (!SK[e.id].evo && e.id === wRoot(id) && wGr(e.q, e.l != null ? e.l : b.lvl) > wGr(wq(b, id), wIl(b, id)) + 1e-9) out.push({ i, e, id, kind:'src' });
      }); }
  const byId = new Map(); L.forEach((e, i) => { if (!byId.has(e.id)) byId.set(e.id, []); byId.get(e.id).push({ e, i }); });
  for (const arr of byId.values()) { if (arr.length < 2) continue; const hi = arr.reduce((m, x) => x.e.q > m.e.q ? x : m, arr[0]); for (const lo of arr) if (lo.e.q < hi.e.q && !lo.e.lk) out.push({ i:lo.i, hi:hi.i, e:hi.e, lo:lo.e, id:lo.e.id, kind:'dup' }); }
  const best = new Map(); for (const u of out) if (u.kind === 'dup') best.set('dup' + u.i, u); for (const u of out) if (u.kind !== 'dup') { { const k = u.id + u.kind; if (!best.has(k) || u.e.q > best.get(k).e.q) best.set(k, u); } }
  return [...best.values()];
}
function upgOpen(b, back){
  const U = wUpgrades(b), bk = () => back ? back() : closeOv();
  const dupRow = u => { const { e, lo } = u, RN = RAR[e.q], RO = RAR[lo.q], nm = wN(e.id, e.q);
    return `<div class="box" style="border-color:${RN.c}"><h3 style="margin:0 0 6px">${ICO[e.id] || '🗡️'} ${esc(nm)} <span class="dim small">en double au coffre</span></h3>
      <div class="row" style="gap:8px;align-items:stretch"><div class="wbk" style="flex:1;--rc:${RO.c};margin:0"><div class="wbm"><span class="small dim">La plus faible</span><b style="color:${RO.c}">${esc(RO.n)}</b><span class="small dim">niv. ${itLv(lo.lv, lo.pu)} · ${potPct(lo.pu, lo.id)} % des stats</span></div></div><span aria-hidden="true" style="align-self:center">→</span><div class="wbk" style="flex:1;--rc:${RN.c};margin:0"><div class="wbm"><span class="small dim">La meilleure</span><b style="color:${RN.c}">${esc(RN.n)}</b><span class="small dim">niv. ${itLv(e.lv, e.pu)} · ${potPct(e.pu, e.id)} % des stats</span></div></div></div>
      <p class="small" style="margin:8px 0 6px;color:#e0a85f">La plus faible est supprimée, avec son niveau et son XP.</p><button type="button" class="wunb" data-udup="${u.i}">🗑 Supprimer la plus faible</button></div>`; };
  const row = u => { if (u.kind === 'dup') return dupRow(u); const { e, id, kind } = u, RN = RAR[e.q], oq = kind === 'src' ? wq(b, id) : weQ(b, id), RO = RAR[oq], oL = kind === 'src' ? wSrcLv(b, id) : lvOf(b, id), oP = kind === 'src' ? potSrcU(b, id) : potU(b, id), nm = SK[kind === 'src' ? wRoot(id) : id].n.replace(' (2)', '');
    return `<div class="box" style="--rc:${RN.c};border-color:${RN.c}"><h3 style="margin:0 0 6px">${ICO[kind === 'src' ? wRoot(id) : id] || '🗡️'} ${esc(nm)} <span class="dim small">${kind === 'src' ? 'arme' : 'évolution'}</span></h3>
      <div class="row" style="gap:8px;align-items:stretch"><div class="wbk" style="flex:1;--rc:${RO.c};margin:0"><div class="wbm"><span class="small dim">Portée</span><b style="color:${RO.c}">${esc(RO.n)}</b><span class="small dim">niv. ${itLv(oL, oP)} · ${potPct(oP, id)} % des stats</span></div></div><span aria-hidden="true" style="align-self:center">→</span><div class="wbk" style="flex:1;--rc:${RN.c};margin:0"><div class="wbm"><span class="small dim">Au coffre</span><b style="color:${RN.c}">${esc(RN.n)}</b><span class="small dim">niv. ${itLv(e.lv, e.pu)} · ${potPct(e.pu, e.id)} % des stats</span></div></div></div>
      <p class="small" style="margin:8px 0 6px;color:#e0a85f">Qualité supérieure : tu gardes les blocs, le niveau et l’XP de l’arme portée (sauf si cette pièce est plus avancée).</p><button type="button" class="wunb" data-upg="${u.i}:${esc(id)}:${kind}">⬆️ Remplacer</button></div>`; };
  openOv(`<div class="row hpg"><button type="button" id="ugback">← Retour</button><h2 id="ovt" style="margin:0">⬆️ Meilleures pièces</h2></div>${U.length ? `<p class="small dim">Pièces plus rares que celles que ${esc(b.name)} porte, ou en double dans son coffre.</p>` + U.map(row).join('') : '<p class="small dim">Aucune pièce du coffre n’est meilleure que ce que ce cogneur porte.</p>'}`, { esc:bk });
  ovc.querySelector('#ugback').addEventListener('click', bk);
  ovc.querySelectorAll('[data-udup]').forEach(bt => bt.addEventListener('click', () => { const i = +bt.dataset.udup, u = wUpgrades(b).find(x => x.kind === 'dup' && x.i === i); if (!u) return; wch(b).splice(i, 1); save(); refresh(); upgOpen(b, back); toast('🗑 La pièce la plus faible est supprimée'); }));
  ovc.querySelectorAll('[data-upg]').forEach(bt => bt.addEventListener('click', () => { const [i0, id, kind] = bt.dataset.upg.split(':'), i = +i0, e = wch(b)[i]; if (!e || !b.sk.includes(id)) return;
    const u = wUpgrades(b).find(x => x.i === i && x.id === id && x.kind === kind); if (!u) return;
    wch(b).splice(i, 1);
    const stp = (f, v) => { b[f] = Object.assign({}, b[f]); if (v != null && (f !== 'lv' || v > 1)) b[f][id] = v; else delete b[f][id]; };
    // rareté supérieure : on ne perd jamais niveau, XP ni potentiel. Si la pièce du coffre est plus avancée (niveau plus haut), on prend ses valeurs ; sinon on garde celles de l'arme portée
    if (kind === 'src') { const ev = wEv(id), cl = ev ? wSrcLv(b, id) : lvOf(b, id), keep = (e.lv || 1) <= cl; b.wq = Object.assign({}, b.wq, { [id]:e.q }); wSetIl(b, id, e.l); if (!keep) { if (ev) { stp('wsl', e.lv || 1); stp('wsx', e.wx || 0); stp('wsp', e.pu); } else { stp('lv', e.lv || 1); stp('wx', e.wx || 0); stp('wp', e.pu); } } }
    else { const keep = (e.lv || 1) <= lvOf(b, id); b.we = Object.assign({}, b.we, { [id]:{ q:e.q } }); if (!keep) { stp('lv', e.lv || 1); stp('wx', e.wx || 0); stp('wp', e.pu); } }
    save(); refresh(); upgOpen(b, back); toast(`⬆️ ${SK[kind === 'src' ? wRoot(id) : id].n} remplacée par une pièce ${RAR[e.q].n.toLowerCase()}`); }));
}
function weaponPanelBind(b, again){
  ovc.querySelectorAll('[data-wup]').forEach(bt => bt.addEventListener('click', () => upgOpen(b, again)));
  ovc.querySelectorAll('[data-wst]').forEach(bt => bt.addEventListener('click', () => { if (busy) return; if (wLastGuard(b, bt.dataset.wst)) return; wStash(b, bt.dataset.wst); save(); again(); }));
  ovc.querySelectorAll('[data-wre]').forEach(bt => bt.addEventListener('click', async () => { if (busy) return; const i = +bt.dataset.wre, e = (b.ar || [])[i]; if (!e) return; const need = handsOf(e.id), eq = weaponsEq(b);
    if (handsUsed(b) + need > 2) {
      let opts = eq.filter(w => handsUsed(b) - handsOf(w) + need <= 2).map(w => [w]);
      if (!opts.length) for (let a = 0; a < eq.length; a++) for (let c = a + 1; c < eq.length; c++) if (handsUsed(b) - handsOf(eq[a]) - handsOf(eq[c]) + need <= 2) opts.push([eq[a], eq[c]]);
      if (!opts.length) { showSW('Pas assez de mains : retire d’abord le bouclier.'); return; }
      const out = await weaponPick(b, `${wN(e.id, e.q)} prend la place de…`, opts); if (!out) return; out.forEach(w => wStash(b, w));
    }
    wRestore(b, b.ar.findIndex(x => x.id === e.id)); save(); again(); }));
}
// ---- Emplacements d'équipement sur la fiche : mannequin façon Diablo 4 (centre : casque, armure, jambières, bottes ; droite : pendentif, 2 bagues ; gauche : brassards, mains) ----
const MQART = { head:'<path d="M13 40C13 20 21 9 32 9s19 11 19 31v10H40V42H24v8H13z" style="fill:var(--a);stroke:var(--c)" stroke-width="2" stroke-linejoin="round"/><path d="M32 3l4 8h-8z" style="fill:var(--b)"/><path d="M32 11v24" style="stroke:var(--b)" stroke-width="2.5" fill="none"/><rect x="20" y="30" width="24" height="6" rx="3" style="fill:var(--c)"/><path d="M17 24c2-8 7-12 15-12" style="stroke:var(--h)" stroke-width="2" fill="none" stroke-linecap="round"/>',
  chest:'<path d="M15 12l11-4c1 5 3 8 6 8s5-3 6-8l11 4 5 14-8 5v22H18V31l-8-5z" style="fill:var(--a);stroke:var(--c)" stroke-width="2" stroke-linejoin="round"/><path d="M32 16v36" style="stroke:var(--b)" stroke-width="2.5"/><rect x="18" y="42" width="28" height="5" style="fill:var(--b)"/><path d="M22 26c3 2 7 3 10 3s7-1 10-3" style="stroke:var(--h)" stroke-width="2" fill="none" stroke-linecap="round"/>',
  legs:'<path d="M17 7h30l3 15-7 36h-9l-2-26-2 26h-9l-7-36z" style="fill:var(--a);stroke:var(--c)" stroke-width="2" stroke-linejoin="round"/><rect x="17" y="7" width="30" height="7" style="fill:var(--b)"/><path d="M32 14v14" style="stroke:var(--c)" stroke-width="2"/><ellipse cx="22" cy="34" rx="5" ry="4" style="fill:var(--b)"/><ellipse cx="42" cy="34" rx="5" ry="4" style="fill:var(--b)"/>',
  feet:'<path d="M21 7h17v24c0 4 8 6 14 12 4 4 4 11 2 14H17c-2 0 0-5 2-8z" style="fill:var(--a);stroke:var(--c)" stroke-width="2" stroke-linejoin="round"/><rect x="21" y="7" width="17" height="8" style="fill:var(--b)"/><path d="M18 54h35" style="stroke:var(--c)" stroke-width="3"/><path d="M26 22v14" style="stroke:var(--h)" stroke-width="2" stroke-linecap="round"/>',
  arms:'<path d="M20 8h24l3 34-7 12H24L17 42z" style="fill:var(--a);stroke:var(--c)" stroke-width="2" stroke-linejoin="round"/><path d="M19 22h26M18 34h28" style="stroke:var(--b)" stroke-width="4"/><circle cx="25" cy="48" r="2" style="fill:var(--b)"/><circle cx="39" cy="48" r="2" style="fill:var(--b)"/><path d="M26 10v8" style="stroke:var(--h)" stroke-width="2" stroke-linecap="round"/>',
  neck:'<path d="M12 6c2 24 10 34 20 34S50 30 52 6" style="stroke:var(--b)" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M32 34l10 11-10 15-10-15z" style="fill:var(--a);stroke:var(--c)" stroke-width="2" stroke-linejoin="round"/><path d="M32 39l5 6-5 8-5-8z" style="fill:var(--b)"/>',
  ring:'<ellipse cx="32" cy="40" rx="15" ry="17" fill="none" style="stroke:var(--c)" stroke-width="9"/><ellipse cx="32" cy="40" rx="15" ry="17" fill="none" style="stroke:var(--a)" stroke-width="6"/><path d="M32 4l9 10-9 11-9-11z" style="fill:var(--b);stroke:var(--c)" stroke-width="2" stroke-linejoin="round"/><path d="M32 8l4 6-4 5-4-5z" style="fill:var(--h)"/>',
  sword:'<g transform="rotate(45 32 32) scale(.92) translate(2.5 2.5)"><path d="M32 1l6 8v30H26V9z" style="fill:var(--a);stroke:var(--c)" stroke-width="2" stroke-linejoin="round"/><path d="M32 6v32" style="stroke:var(--h)" stroke-width="2"/><rect x="17" y="39" width="30" height="6" rx="3" style="fill:var(--b);stroke:var(--c)" stroke-width="2"/><rect x="29" y="45" width="6" height="11" style="fill:var(--c)"/><circle cx="32" cy="59" r="3.5" style="fill:var(--b)"/></g>',
  paw:'<ellipse cx="32" cy="42" rx="13" ry="11" style="fill:var(--a);stroke:var(--c)" stroke-width="2"/><ellipse cx="16" cy="26" rx="5" ry="7" style="fill:var(--a);stroke:var(--c)" stroke-width="2"/><ellipse cx="28" cy="15" rx="5" ry="7" style="fill:var(--a);stroke:var(--c)" stroke-width="2"/><ellipse cx="40" cy="15" rx="5" ry="7" style="fill:var(--a);stroke:var(--c)" stroke-width="2"/><ellipse cx="52" cy="26" rx="5" ry="7" style="fill:var(--a);stroke:var(--c)" stroke-width="2"/>',
  sword2:'<g transform="rotate(-45 32 32) scale(.92) translate(2.5 2.5)"><path d="M32 1l6 8v30H26V9z" style="fill:var(--a);stroke:var(--c)" stroke-width="2" stroke-linejoin="round"/><path d="M32 6v32" style="stroke:var(--h)" stroke-width="2"/><rect x="17" y="39" width="30" height="6" rx="3" style="fill:var(--b);stroke:var(--c)" stroke-width="2"/><rect x="29" y="45" width="6" height="11" style="fill:var(--c)"/><circle cx="32" cy="59" r="3.5" style="fill:var(--b)"/></g>' };
const mqSvg = k => `<svg class="mqa" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${MQART[k]}</svg>`;
// Inventaire de la fiche : les objets NON équipés (le coffre du cogneur), les meilleurs d'abord ; chaque carte s'ouvre pour Équiper / Recycler (mêmes cartes que le bilan de combat)
const INVN = 12;
function invHtml(b){
  const bin = lootBin(b); if (!bin.length) return '';
  const sc = d => (d.t === 'w' ? 2e6 : 0) + (lootBetter(b, d) ? 1e6 : 0) + lootRank(d), /* 29/12 : les armes du coffre sont toujours listées en premier (une arme au mauvais rang tombait dans « + N autres ») */ L = bin.slice().sort((p, q) => (p.t === 'w' && q.t === 'w' ? (['tr','lg','co','pe','di','sp'].indexOf(wcls(p.e.id)) + 9) % 9 - (['tr','lg','co','pe','di','sp'].indexOf(wcls(q.e.id)) + 9) % 9 : 0) || sc(q) - sc(p)), nb = L.filter(d => lootBetter(b, d)).length, wr = bin.filter(d => lootDominated(b, d)), wsh = wr.reduce((t, d) => t + lootShards(d), 0);
  return `<details class="invx" open><summary><span>🎒 Inventaire</span><span class="invn">${bin.length} objet${bin.length > 1 ? 's' : ''}${nb ? ` · <b class="invb">★ ${nb} mieux</b>` : ''}</span></summary>${wr.length ? `<div class="invcl"><button type="button" class="invclb" data-invclean="1" title="Recycle les pièces du coffre qui sont moins bonnes sur TOUTES les stats que la pièce portée au même emplacement. Une stat meilleure = tu gardes. Jamais les panoplies ni les objets 🔒.">🧹 Nettoyer : retirer les moins bons<b>(${wr.length} · +${wsh} ✨)</b></button></div>` : ''}<section class="lcs">${(() => { let lf = ''; return L.slice(0, INVN).map(d => { let h = ''; if (d.t === 'w') { const f = wcls(d.e.id) || 'x', lbl = f === 'x' ? '⚔️ Armes' : ((IGFAM[f] || '⚔️') + ' ' + WCS[f][0].toUpperCase() + WCS[f].slice(1)); if (lbl !== lf) { lf = lbl; h = `<div class="igh"><b>${lbl}</b></div>`; } } else if (lf !== '·') { lf = '·'; h = '<div class="igh"><b>🧥 Équipement</b></div>'; } return h + lcCard({ b, d, how:'box' }, false); }).join(''); })()}${L.length > INVN ? `<p class="small dim invm">+ ${L.length - INVN} autre${L.length - INVN > 1 ? 's' : ''} dans le coffre (filtres, tri, recyclage groupé)</p>` : ''}</section></details>`;
}
function equipHtml(b){
  const hum = hasHands(b), hi = weaponsEq(b), ps = petsOf(b), cap = petCap(b), ar = b.ar || [], kn = b.kn || [], rc = raceOf(b);
  const esc2 = s => esc(String(s));
  // ★ : le coffre du cogneur contient mieux pour cet emplacement (pièce plus forte ; arme de rareté supérieure ou main libre, selon la règle du butin)
  const bin = lootBin(b), bw = hum ? bin.filter(d => d.t === 'w' && lootBetter(b, d)) : [];
  const upW = new Set(bw.filter(d => wqTarget(b, { t:'wq', id:d.e.id, q:d.e.q, l:d.e.l })).map(d => wRoot(d.e.id))), freeW = bw.some(d => !wqTarget(b, { t:'wq', id:d.e.id, q:d.e.q, l:d.e.l }));
  const gBetter = k => false; // l'étoile du mannequin est posée après coup par starScan (⚡ mesuré)
  // une case : key = data-eq ; lbl = nom court de l'emplacement ; nm = nom de la pièce ; art = dessin (SVG) de l'emplacement vide ; fill = contenu d'une pièce équipée
  const cell = (key, lbl, nm, art, o = {}) => { const on = nm != null;
    return `<button type="button" class="eqs mqs${on ? ' on' : ' empty'}${o.tall ? ' tall' : ''}${o.lock ? ' lk' : ''}${o.star ? ' bet' : ''}" data-eq="${key}" style="${on ? `--rc:${o.rc}` : ''}" aria-label="${esc2(lbl)} : ${on ? esc2(nm) : 'vide'}${o.star ? ' · mieux disponible au coffre' : ''}" title="${(on ? esc2(nm) : esc2(lbl)) + (o.star ? ' · ★ mieux au coffre' : '')}">${o.star ? '<span class="mqst" aria-hidden="true">★</span>' : ''}<span class="eql">${esc2(lbl.replace(/^Jambières/, 'Jambes'))}</span>${on ? `<span class="eqi" aria-hidden="true">${o.ic}</span>${o.il != null ? `<span class="mqil" aria-hidden="true">${o.il}</span>` : ''}<span class="eqv">${o.bd || ''}</span>` : `${mqSvg(art)}<span class="mqp" aria-hidden="true">＋</span>`}</button>`; };
  const wcell = (key, lbl, id, art, tall, star) => { if (!id) return cell(key, lbl, null, art, { tall, star });
    const q = isWpn(id) ? wq(b, id) : -1, R = RAR[q >= 0 ? q : Math.max(0, rarOf(id))] || RAR[0], nm = isWpn(id) ? wN(id, q) : SK[id].n;
    return cell(key, lbl, nm, art, { tall, star, rc:R.c, ic:(isWpn(id) ? icoH(id) : ICO[id]) || '•', il:isWpn(id) ? wIl(b, id) : null, bd:(hasLv(id) ? lvB(b, id, { c:1 }) : '') + (isWpn(id) && wcls(id) && !SK[id].evo ? `<span class="wfn mini" title="${wfSkills(b, id).length} compétence(s) pour la famille de cette arme">🧰${wfSkills(b, id).length}</span>` : '') + (isWpn(id) && SK[id].dmg ? `<span class="wfn mini wsm" title="Boostée par ta ${(WSI[wStatOf(id)] || WSI.str)[1]}">${(WSI[wStatOf(id)] || WSI.str)[0]}</span>` : '') }); };
  const gcell = k => { const it = b.gear && b.gear[k], lab = gtName(gtype(k), rc) + (/\d$/.test(k) ? ' ' + k.slice(-1) : ''), t = gtype(k), art = t === 'ring' ? 'ring' : t;
    if (!it) return cell('g:' + k, lab, null, art, { star:gBetter(k) });
    const ok = gearOk(b, it), nm = gearName(it, rc);
    return cell('g:' + k, lab, nm, art, { star:gBetter(k), rc:GRAR[gQ(it)].c, ic:mqSvg(art), il:gearLv(it), lock:!ok, bd:ok ? '' : '🔒 niv. ' + (it.set ? GSETS[it.set].lv : Math.max(1, (it.l || 1) - 2)) }); };
  let L = gcell('arms');
  if (hum) { const two = hi.find(k => handsOf(k) === 2), hs = handSlots(b);
    const sw = id => false;
    L += two ? wcell('h:0', 'Deux mains', two, 'sword', true, sw(two)) : wcell('h:0', 'Main droite', hs[0], 'sword', false, sw(hs[0])) + wcell('h:1', 'Main gauche', hs[1], 'sword2', false, sw(hs[1])); }
  const C = ['head', 'chest', 'legs', 'feet'].map(gcell).join(''), R = ['neck', 'ring1', 'ring2'].map(gcell).join('');
  let pets = ''; for (let i = 0; i < cap; i++) pets += wcell('p:' + i, cap > 1 ? 'Familier ' + (i + 1) : 'Familier', ps[i], 'paw');
  const sets = gearSets(b).map(g => `<span class="small mqset">🛡️ Panoplie ${esc(GSETS[g.k].n)} (${g.n} pièces${g.e < g.n ? ', limitée à 2 : une seule petite panoplie complète' : ''}) : ${gsTxt(GSETS[g.k].b[g.tier - 1])}${gsThr(GSETS[g.k])[g.tier] ? ` <span class="dim">· à ${gsThr(GSETS[g.k])[g.tier]} : ${gsTxt(GSETS[g.k].b[g.tier])}</span>` : ''}</span>`).join('');
  const nstore = ar.length + kn.length;
  return `<div class="eqbox" id="eqbox"><div class="mqw"><div class="mq"><div class="mqc mql">${L}</div><div class="mqc mqm">${C}</div><div class="mqc mqr">${R}</div></div>${pets ? `<div class="mqf">${pets}</div>` : ''}</div>${sets}<p class="small dim" style="margin:4px 0 0">Touche un emplacement pour changer d’équipement${nstore ? ` · ${nstore} en réserve` : ''}.${hum && handRule(b) ? ` ✋ ${handRule(b)}` : ''}${hum && assoc(b) ? ` <b>Association :</b> ${assoc(b).txt.join(' ; ')}.` : ''}</p>${invHtml(b)}${lootBtn(b)}</div>`;
}
function gearOpen(b, slot){
  const cur = b.gear && b.gear[slot], pool = lootBin(b).filter(d => d.t === 'g' && d.it.s === gtype(slot)).map(d => d.it).sort((a, c) => (c.q - a.q) || (c.l - a.l)), sum = it => { const g = it ? gearStats(it) : {}; return g; };
  const cmp = it => { const a = sum(cur), c = sum(it), ks = [...new Set([...Object.keys(a), ...Object.keys(c)])]; return ks.map(k => { const d = (c[k] || 0) - (a[k] || 0); return `<span class="small" style="color:${d > 0 ? '#7dff9a' : d < 0 ? '#ff8a8a' : 'inherit'}">${GKEY[k]} ${d > 0 ? '+' : ''}${sdv(k, d)}</span>`; }).join(' · '); };
  openOv(`<div class="row hpg"><button type="button" id="eqclose">← Retour</button><h2 id="ovt" style="margin:0">${GSLOT[slot][1]} ${gtName(gtype(slot), raceOf(b))}${/\d$/.test(slot) ? ' ' + slot.slice(-1) : ''}</h2></div>
    <div class="box" style="margin-top:10px"><h3 style="margin:0 0 4px">${cur ? 'Équipé' : 'Vide'}</h3>${cur ? `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><div class="gpc">${gearHead(cur, b, true)}${gearChips(cur, null, 1, b)}</div><button type="button" id="equn">Ranger au coffre</button>${cur.set ? '<button type="button" id="equrl">🏺 Au Reliquaire</button>' : ''}</div>` : ''}</div>
    <div class="box" style="margin-top:10px"><h3 style="margin:0 0 4px">Coffre ${de(b.name)}${esc(b.name)} <span class="dim small">${lootN(b)} / ${LOOTCAP}</span></h3><p class="small dim" style="margin:0 0 6px">Pièces perdues à la réincarnation.</p>${pool.map((x, j) => `<div class="gpc" style="margin:8px 0">${gearHead(x, b)}${gearOk(b, x) ? `${gearChips(x, cur, 1, b)}${setCmpHtml(b, x, cur, slot)}<div class="row" style="gap:8px;align-items:center;margin-top:4px">${gearPd(b, slot, x)} <button type="button" data-geq="${j}">${cur ? 'Échanger' : 'Équiper'}</button>${x.lk ? '<span class="small dim" title="Verrouillée : jamais recyclée">🔒</span>' : `<button type="button" class="grc" data-grc="${j}" aria-label="Recycler cette pièce : ${lootShards({ t:'g', it:x })} éclats de forge" title="Recycler : +${lootShards({ t:'g', it:x })} ✨">♻️ Recycler</button>`}</div>` : `${gearChips(x, null, 1, b)}<span class="small dim">🔒 niveau ${x.set ? GSETS[x.set].lv : Math.max(1, x.l - 2)} requis</span>`}</div>`).join('') || '<p class="small dim" style="margin:0">Aucune pièce de ce type.</p>'}</div>`);
  ovc.querySelector('#eqclose').addEventListener('click', () => closeOv());
  const done = () => { save(); closeOv(); refresh(); };
  const ur = ovc.querySelector('#equrl'); if (ur) ur.addEventListener('click', () => { (st.rel ||= []).push(cur); delete b.gear[slot]; if (!Object.keys(b.gear).length) delete b.gear; toast('🏺 Déposé au Reliquaire'); done(); });
  const un = ovc.querySelector('#equn'); if (un) un.addEventListener('click', () => { lootPlace(b, { t:'g', it:cur }, true); delete b.gear[slot]; if (!Object.keys(b.gear).length) delete b.gear; done(); });
  ovc.querySelectorAll('[data-grc]').forEach(bt => bt.addEventListener('click', () => { const it = pool[+bt.dataset.grc]; if (!it || it.lk) return; const d = lootBin(b).find(q => q.t === 'g' && q.it === it); if (!d) return; const r = lootRecycle(b, [d]); save(); toast(`♻️ ${r.n} recyclé${r.n > 1 ? 's' : ''} · +${r.sh} ✨`); gearOpen(b, slot); }));
  ovc.querySelectorAll('[data-geq]').forEach(bt => bt.addEventListener('click', () => { const it = pool[+bt.dataset.geq]; if (!it || !gearOk(b, it)) return; const L = lootBin(b), j = L.findIndex(d => d.t === 'g' && d.it === it); if (j < 0) return; L.splice(j, 1); if (cur) lootPlace(b, { t:'g', it:cur }, true); (b.gear ||= {})[slot] = it; lootPump(b); done(); }));
}
// Arbre d'évolution d'un familier : le familier, ses deux formes (une seule est choisie, dès le niveau 5 du cogneur), puis les rangs qui s'ajoutent à la forme
function petTree(b, id, back, sel){
  const base = SK[id].dup || id, F = petForms(id), ks = F ? Object.keys(F) : [], pe = (b.pevo && b.pevo[id]) || {}, q = pqOf(b, id), RQ = RAR[q >= 0 ? q : Math.max(1, rarOf(id))], L = lvOf(b, id), X = wxOf(b, id), N = xpNeedU(b, id, L);
  const bar = (p, on) => `<span class="wjet"><i style="width:${Math.max(0, Math.min(100, Math.round(p*100)))}%;background:${on ? 'var(--gold)' : '#8a7a6a'}"></i></span>`;
  const node = (o) => `<div class="wtq${o.on ? ' on' : ''}${o.lock ? ' lock' : ''}${o.unl ? ' unl' : ''}${o.full ? ' full' : ''}${o.pick && o.pick === sel ? ' wsel' : ''}"${o.pick ? ` data-ptsel="${o.pick}" role="button" tabindex="0"` : ''} style="--lc:${SK[base].c};--rc:${o.rc}"><div class="wtb"><span class="wti" aria-hidden="true">${ICO[base] || '🐾'}</span>${o.full ? '<span class="wtst">★</span>' : ''}</div><b class="wtn2">${esc(o.n)}</b><span class="wts" style="color:${o.on ? o.rc : 'inherit'}">${o.sub}</span>${o.lv || ''}</div>`;
  const kids = ks.map((k, i) => { const on = pe.f === k, nm = (PFNAME[base] && PFNAME[base][i]) || F[k][0];
    const un = pfUnl(b, id).includes(k); return node({ pick:k, n:nm, on, lock:!on && !un, unl:!on && un, rc:on ? RQ.c : '#8a7a6a', sub:on ? 'active' : un ? '<span style="color:var(--gold)">débloquée</span>' : pe.f ? 'verrouillée' : 'au niv. ' + EVOMIN }); });
  const tree = `<div class="wtr root">${node({ n:SK[id].n, on:true, rc:RQ.c, sub:esc(q >= 0 ? RQ.n : 'Familier') + (q >= 0 ? ' · ×' + String(PQP[q]).replace('.', ',') : ''), full:blkFull(b, id), lv:blkMini(blkState(b, id, false)) })}${dbPill(b, id)}</div><div class="wtstem" style="--lc:${pe.f ? 'var(--gold)' : '#6b5a4a'}"></div><div class="wtr n${kids.length}">${kids.join('')}</div>`;
  const ro = PETROLE[id], steps = PSTEP.slice(1).map(([k, lv]) => { const got = !!pe[k], nm = k === 'af' ? 'Affinage' : k === 'e' ? 'Élément' : k === 's' ? 'Signature' : 'Apex', d = k === 'af' ? 'Renforce l’effet de la forme (×1,5).' : k === 'e' ? 'Infuse les coups d’un élément.' : k === 's' ? (PSIG[ro] ? PSIG[ro].a[0] + ' ou ' + PSIG[ro].b[0] : '') : (PAPEX[ro] ? PAPEX[ro][0] + ' : ' + PAPEX[ro][1] : '');
    return `<div class="wbk" style="--rc:${got ? RQ.c : '#8a7a6a'};${got ? '' : 'opacity:.7'}"><span class="wbi" aria-hidden="true">${got ? '✅' : '🔒'}</span><div class="wbm"><b>${nm}</b><span class="small dim">${got ? 'obtenu' : 'niveau ' + lv + ' du cogneur'} · ${esc(d)}</span></div></div>`; }).join('');
  let selBox = `<div class="box"><p class="small dim" style="margin:0">Touche une forme pour son effet. 1ʳᵉ forme : carte d’évolution (dès le niv. ${EVOMIN}). Les deux débloquées : change librement, rangs gardés.</p></div>`;
  if (sel && F && F[sel]) selBox = `<div class="box wevb" style="--rc:${pe.f === sel ? RQ.c : '#8a7a6a'}"><h3 style="margin:0 0 4px">${esc((PFNAME[base] && PFNAME[base][ks.indexOf(sel)]) || F[sel][0])} <span class="wsr">${pe.f === sel ? 'active' : pfUnl(b, id).includes(sel) ? 'débloquée' : pe.f ? 'verrouillée' : 'disponible'}</span></h3><p class="small" style="margin:0">${esc(F[sel][1])}</p>${pe.f && pe.f !== sel && pfUnl(b, id).includes(sel) ? `<button type="button" class="wunb" data-ptact="${sel}" style="margin-top:8px">Activer cette forme</button>` : ''}${pe.f && pe.f !== sel && !pfUnl(b, id).includes(sel) ? '<p class="small dim" style="margin:6px 0 0">Pas encore débloquée : elle peut tomber en récompense (carte d’évolution) quand ce familier est au niveau max.</p>' : ''}</div>`;
  openOv(`<div class="row hpg"><button type="button" id="ptback">← Retour</button><h2 id="ovt" style="margin:0">🧬 ${esc(petNick(b, id) || SK[id].n)}</h2></div>
    <form class="pnmf" id="pnmf"><label for="pnmi">🏷️ Nom du familier</label><input id="pnmi" type="text" maxlength="14" placeholder="${esc(SK[id].n)}" value="${esc(petNick(b, id))}" autocomplete="off" enterkeyhint="done"><button type="submit" class="go">OK</button></form>
    <div class="box wsbox${blkFull(b, id) ? ' wmax' : ''}" style="--rc:${RQ.c}">${blkRow(b, id, { lab:'Niveau' })}</div>
    <div class="wtree">${tree}</div>${selBox}<h4 class="skg" style="margin:10px 0 2px">Rangs de la forme</h4>${steps}`);
  ovc.querySelectorAll('[data-ptact]').forEach(el => el.addEventListener('click', () => { b.pfu = Object.assign({}, b.pfu, { [id]:[...new Set([...pfUnl(b, id), el.dataset.ptact])] }); /* l'ancienne forme reste débloquée */ b.pevo = Object.assign({}, b.pevo); b.pevo[id] = Object.assign({}, b.pevo[id], { f:el.dataset.ptact }); save(); petTree(b, id, back, el.dataset.ptact); }));
  ovc.querySelector('#ptback').addEventListener('click', () => back ? back() : closeOv());
  ovc.querySelector('#pnmf').addEventListener('submit', e => { e.preventDefault(); const v = ovc.querySelector('#pnmi').value.replace(/[<>&"`]/g, '').trim().slice(0, 14); b.pnm = Object.assign({}, b.pnm); if (v) b.pnm[id] = v; else delete b.pnm[id]; save(); try { toast(v ? `🐾 ${v} !` : 'Nom retiré.'); } catch (_) {} petTree(b, id, back, sel); });
  ovc.querySelectorAll('[data-ptsel]').forEach(el => { const go = () => petTree(b, id, back, el.dataset.ptsel); el.addEventListener('click', go); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
}
// DPS d'une arme rangée (entrée du râtelier) pour ce cogneur : niveau, évolution et jet compris
function wDpsX(b, x){ const c = Object.assign({}, b); for (const f of WARF) if (x[f] !== undefined) c[f] = Object.assign({}, b[f], { [x.id]:x[f] }); return wDps(c, x.id, x.wq || 0, x.lv || 1, x.wl); }
// DPS d'un familier (actif, ou rangé au Chenil : x) pour ce cogneur
function petDpsOf(b, id, x, out){ let c = b, L = lvOf(b, id);
  if (x) { L = x.lv || 1; c = Object.assign({}, b, { sk:b.sk.filter(k => k !== out).concat(id) }); for (const [f, v] of [['lv', x.lv], ['pevo', x.pevo], ['pimb', x.pimb], ['pq', x.pq], ['wp', x.pu], ['pfu', x.pfu]]) if (v !== undefined) c[f] = Object.assign({}, b[f], { [id]:v }); }
  const q = petStats(c, id, L); return q.dmg/(10/(q.spd + 3)); }
// ligne compacte d'un objet (~56 px) : icône, nom + pastille de niveau, rareté en couleur, DPS en gras, écart (▲ / ▼) avec ce qu'il remplace, bouton
const dlt = d => Math.abs(d) < 0.5 ? '<i class="wdl eq">＝</i>' : `<i class="wdl ${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲ +' : '▼ −'}${Math.round(Math.abs(d))}</i>`;
function wlRow(o){ const d = o.ref != null && o.dps != null ? o.dps - o.ref : null;
  return `<div class="wl2${o.best ? ' best' : ''}" style="--rc:${o.col}"><span class="wl2i" aria-hidden="true">${o.ic}</span>
    <div class="wl2m"><span class="wl2n"><b>${esc(o.n)}</b>${o.lv || ''}</span><span class="wl2s"><b style="color:${o.col}">${esc(o.rn)}</b>${o.meta ? ` · ${o.meta}` : ''}</span>${o.note ? `<span class="wl2t">${o.note}</span>` : ''}</div>
    <div class="wl2d">${o.dps != null ? `<span class="wl2v"><b>${Math.round(o.dps)}</b><small>DPS</small></span>` : ''}${d != null ? dlt(d) : ''}</div><div class="wl2a">${o.act || ''}</div></div>`; }
function equipOpen(b, key){
  if (key.startsWith('g:')) return gearOpen(b, key.slice(2));
  const [k, n] = key.split(':'), i = +n, hand = k === 'h', hi = weaponsEq(b), ps = petsOf(b);
  const cur = hand ? handSlots(b)[i] : ps[i], lst = hand ? (b.ar || []) : (b.kn || []);
  const title = hand ? (hi.some(x => handsOf(x) === 2) ? 'Deux mains' : i ? 'Main gauche' : 'Main droite') : 'Familier';
  // lignes compactes : nom, rareté en couleur, DPS en gras, écart avec ce que l'objet remplace (▲ / ▼), bouton ; triées par DPS
  const dpsOf = id => hand ? (SK[id].dmg ? wDps(b, id, wq(b, id), lvOf(b, id)) : null) : petDpsOf(b, id);
  const dpsX = x => hand ? (SK[x.id].dmg ? wDpsX(b, x) : null) : petDpsOf(b, x.id, x, cur);
  const mean = a => { const v = a.filter(n => n != null && isFinite(n)); return v.length ? v.reduce((t, n) => t + n, 0)/v.length : null; };
  const repl = x => { const rest = hi.filter(w => w !== cur), need = handsOf(x.id); let used = rest.reduce((t, w) => t + handsOf(w), 0); const ex = []; for (const w of rest) if (used + need > 2) { ex.push(w); used -= handsOf(w); } return (cur ? [cur] : []).concat(ex); };
  // ▲ ▼ : écart de DPS de TOUTES tes armes (les deux mains comptent) si tu prends cette arme à la place de celle de la main touchée
  const kdOf = x => { try { return kitDps(kitWith(b, x, cur)) - kitDps(b); } catch (_) { return null; } };
  const refFor = (x, d) => { if (!hand) return cur ? dpsOf(cur) : null; const k = d == null ? null : kdOf(x); return k == null ? null : d - k; };
  const mk = (id, lvHtml, q, pevo, dps, ref, act, extra) => { const R = RAR[q >= 0 ? q : Math.max(0, rarOf(id))] || RAR[0];
    return wlRow(Object.assign({ ic:(hand ? icoH(id) : ICO[id]) || (hand ? '🗡️' : '🐾'), n:hand ? wN(id, q >= 0 ? q : null) : (petNick(b, id) || petName(id, pevo)), col:R.c, rn:R.n, lv:lvHtml,
      meta:hand ? (handsOf(id) > 1 ? '2\u00a0mains · ' : '') + (SK[id] && SK[id].dmg ? (WSI[wStatOf(id)] || WSI.str).join('\u00a0') + ' · ' : '') + (wQs(id, q) ? wQs(id, q) + ' · ' : '') + 'obj.\u00a0' + wIl(b, id) : (esc(ROLEN[PETROLE[id]] || '') + (q >= 0 ? ' · ×' + String(PQP[q]).replace('.', ',') : '')), dps, ref, act }, extra || {})); };
  const nmW = w => esc(wN(w, wq(b, w)));
  const lstRows = lst.map((x, j) => ({ x, j, d:dpsX(x) })).sort((p, q) => (q.d == null ? -1 : q.d) - (p.d == null ? -1 : p.d));
  const listHtml = lstRows.map(({ x, j, d }, n) => { const g = hand ? repl(x) : [], ref = refFor(x, d), ex = g.length > (cur ? 1 : 0);
    return mk(x.id, lvBs(x), hand ? x.wq || 0 : (x.pq != null ? x.pq : -1), x.pevo, d, ref, `<button type="button" class="wl2b" data-eqs="${j}">Équiper</button>`,
      { ...(hand ? { meta:(handsOf(x.id) > 1 ? '2\u00a0mains · ' : '') + (wQs(x.id, x.wq || 0) ? wQs(x.id, x.wq || 0) + ' · ' : '') + 'obj.\u00a0' + (x.wl != null ? x.wl : b.lvl) } : {}), best:n === 0 && d != null && ref != null && d - ref >= 1, note:ex ? `Remplace <b>${g.map(nmW).join('</b> et <b>')}</b>` : '' }); }).join('');
  const bankList = hand && !cur ? wch(b).map((e, i) => ({ e, i, d:SK[e.id].dmg ? wDps(b, e.id, e.q, e.lv || 1, e.l) : null })).filter(x => !SK[x.e.id].evo && okRace(raceOf(b), x.e.id)).sort((p, q) => (q.d == null ? -1 : q.d) - (p.d == null ? -1 : p.d)) : [];
  const bankBox = `<div class="box wlb" style="margin-top:10px"><h3 style="margin:0 0 4px">Armes du coffre <span class="dim small">${bankList.length}</span> <button type="button" id="eqchest" class="btn-src" style="float:right">📦 Gérer ${lootN(b)}/${LOOTCAP}${lootNP(b) ? ' ⏳' + lootNP(b) : ''}</button></h3>${bankList.map(({ e, i, d }, n) => { const fit = handsUsed(b) + handsOf(e.id) <= 2 && b.lvl >= wReq(e), tag = wReqTag(b, e);
    const bref = d != null && fit ? refFor({ id:e.id, wq:e.q, lv:e.lv || 1, wl:e.l }, d) : null;
    return mk(e.id, lvBs(e), e.q, null, d, bref, `<button type="button" class="wl2b" data-eqb="${i}"${fit ? '' : ' disabled title="Mains pleines ou niveau insuffisant"'}>Équiper</button>`, { best:n === 0 && d != null && bref != null && d - bref >= 1, note:tag || (fit ? '' : 'Mains pleines') }); }).join('') || '<p class="small dim" style="margin:0">Aucune arme au coffre.</p>'}<p class="small dim" style="margin:6px 0 0">Tu peux porter deux armes du même type : la seconde est un exemplaire à part, avec son niveau et ses évolutions.</p></div>`;
  const legend = lst.length && lstRows.some(r => r.d != null) ? `<p class="small dim wl2lg">Triées par DPS${cur ? (hand ? ` · ▲ ▼ : écart de DPS de toutes tes armes (les deux mains) si tu la prends à la place ${dDe(nmW(cur))}` : ` · ▲ ▼ : écart avec ${esc(petName(cur, b.pevo && b.pevo[cur]))}`) : (hand && hi.some(w => SK[w].dmg) ? ' · ▲ ▼ : écart de DPS de toutes tes armes' : '')}</p>` : '';
  openOv(`<div class="row hpg"><button type="button" id="eqclose">← Retour</button><h2 id="ovt" style="margin:0">${hand ? '🗡️' : '🐾'} ${esc(title)}</h2></div>
    ${hand && wUpgrades(b).length ? `<button type="button" id="equpg" class="btn-src" style="width:100%;margin-top:10px;border-color:var(--gold);color:var(--gold)">⬆️ Meilleure pièce au coffre (${wUpgrades(b).length})</button>` : ''}
    <div class="box wlb" style="margin-top:10px"><h3 style="margin:0 0 4px">Équipé</h3>${cur ? mk(cur, lvB(b, cur), hand ? wq(b, cur) : pqOf(b, cur), b.pevo && b.pevo[cur], dpsOf(cur), null, '<button type="button" class="wl2b" id="equn">Ranger</button>') + ((hand && SK[cur].dmg) || (!hand && petForms(cur)) ? `<div class="wl2x">${hand && SK[cur].dmg ? '<button type="button" id="eqsrc" class="btn-src">🧬 Source & évolutions</button>' : ''}${!hand && petForms(cur) ? '<button type="button" id="eqpt" class="btn-src">🧬 Arbre d’évolution</button>' : ''}</div>` : '') : '<p class="small dim" style="margin:0">Emplacement vide.</p>'}</div>
    <div class="box wlb" style="margin-top:10px"><h3 style="margin:0 0 4px">${hand ? 'Au râtelier' : 'Au Chenil'} <span class="dim small">${lst.length}</span></h3>${legend}${listHtml || `<p class="small dim" style="margin:0">${hand ? 'Rien en réserve. Une arme remplacée par une récompense arrive ici.' : 'Aucun familier en réserve.'}</p>`}</div>${hand && !cur ? bankBox : ''}`, { esc:() => closeOv() });
  ovc.querySelector('#eqclose').addEventListener('click', () => closeOv());
  const done = () => { save(); closeOv(); refresh(); };
  const eug = ovc.querySelector('#equpg'); if (eug) eug.addEventListener('click', () => upgOpen(b, () => equipOpen(b, key)));
  const ech = ovc.querySelector('#eqchest'); if (ech) ech.addEventListener('click', () => lootOpen(b, () => equipOpen(b, key), { type:'w' }));
  ovc.querySelectorAll('[data-eqb]').forEach(bt => bt.addEventListener('click', () => { const i = +bt.dataset.eqb, e = wch(b)[i]; if (!e || b.lvl < wReq(e)) return;
    const t = e.id, has = k => b.sk.includes(k) || (b.ar || []).some(x => x.id === k), id = !has(t) ? t : !has(t + DUPW) && SK[t + DUPW] ? t + DUPW : null;
    if (!id) { toast('Tu portes déjà deux exemplaires de ce type (mains ou râtelier).'); return; } if (handsUsed(b) + handsOf(id) > 2) { toast('Pas assez de mains libres.'); return; }
    wch(b).splice(i, 1); b.sk.push(id); b.wq = Object.assign({}, b.wq); b.wr = Object.assign({}, b.wr); b.wq[id] = e.q; b.wr[id] = e.r; wSetIl(b, id, e.l); b.lv = Object.assign({}, b.lv); if ((e.lv || 1) > 1) b.lv[id] = e.lv; else delete b.lv[id]; if (e.wx) b.wx = Object.assign({}, b.wx, { [id]:e.wx }); b.wp = Object.assign({}, b.wp); if (e.pu != null) b.wp[id] = e.pu; else delete b.wp[id];
    done(); toast(`🗡️ ${SK[id].n} équipée (${RAR[e.q].n})`); }));
  const pt = ovc.querySelector('#eqpt'); if (pt) pt.addEventListener('click', () => petTree(b, cur, () => equipOpen(b, key)));
  const sr = ovc.querySelector('#eqsrc'); if (sr) sr.addEventListener('click', () => weaponSource(b, cur, () => equipOpen(b, key)));
  const un = ovc.querySelector('#equn'); if (un) un.addEventListener('click', () => { if (hand) { if (wLastGuard(b, cur)) return; wStash(b, cur); } else petStash(b, cur); done(); });
  ovc.querySelectorAll('[data-eqs]').forEach(bt => bt.addEventListener('click', () => { const j = +bt.dataset.eqs, e = lst[j]; if (!e) return;
    if (hand) { const pos = cur ? b.sk.indexOf(cur) : -1, need = handsOf(e.id);
      if (cur) wStash(b, cur);
      for (const w of weaponsEq(b)) if (handsUsed(b) + need > 2) wStash(b, w); // une arme à deux mains libère l'autre main
      wRestore(b, b.ar.findIndex(x => x.id === e.id));
      if (pos >= 0 && pos < b.sk.length - 1) { b.sk = b.sk.filter(q => q !== e.id); b.sk.splice(pos, 0, e.id); } }
    else { if (cur) petStash(b, cur); petRestore(b, b.kn.findIndex(x => x.id === e.id)); }
    done(); }));
}
document.addEventListener('click', ev => { const t = ev.target.closest('[data-eq]'); if (!t || busy) return; const b = me(); if (b) equipOpen(b, t.dataset.eq); });
document.addEventListener('click', ev => { const t = ev.target.closest('[data-loot]'); if (!t || busy) return; const b = (t.dataset.lb != null && st.roster[+t.dataset.lb]) || me(); if (b) lootOpen(b, () => { closeOv(); refresh(); }); });
const PSHIFT = { on:1 }; // la rareté de l'exemplaire (carte de rareté) décale la ligne de rareté du tableau PSH : un chien rare a la part d'un animal épique
const petShare = (f, e, id, L) => { const r = clamp(rarOf(id) + (PSHIFT.on && pqOf(f, id) >= 0 ? pqOf(f, id) - 1 : 0), 0, 4), m = PSH.st[Math.min(2, (L || lvOf(f, id)) - 1)] || 1, ro = PROLE[PETROLE[id]] || PROLE.A; const pm = petMod(f, id), cb = 1 + 0.1*Math.max(0, Math.min(2, ((st.roster && st.roster.includes(f)) ? domLv('che') : 0) - 3))
  const np = petsOf(f).length, sy = (f.sk.includes('syn2') && np >= 2 ? 1 + 0.12*(np - 1) : 1)*(f.sk.includes('syn3') && np >= 3 ? 1.25 : 1); const lg = Math.max(0, (f.lvl || 1) - 30); return { h:Math.round(e.hp*PSH.h[r]*m*ro.h*pm.h*cb*sy*(1 + 0.02*lg)), d:(3 + petAtw(f, e)*1.2 + (PSW.k && !petMag(f) ? PSW.k*petWpn(f) : 0))*PSH.d[r]*m*ro.d*pm.d*cb*sy*(1 + 0.04*lg), ph:+(PSH.h[r]*m*ro.h*pm.h*cb*sy*100).toFixed(1), pd:+(PSH.d[r]*m*ro.d*pm.d*cb*sy*100).toFixed(1) }; };
// vitesse des familiers : elle suit la Vitesse du cogneur au-delà de 20 (sinon ils n'agissent presque plus aux hauts niveaux)
const PSPD = { k:0.5, s:0 }; /* 16/12 : la vitesse d'un familier suit celle de son maître (avant : seulement au-delà de 20, ×0,9 : le loup agissait 1 fois par combat) */ const petSpdUp = e => Math.max(0, Math.round(PSPD.k*((e && e.spd || 0) - PSPD.s)));
// statistiques réelles d’un familier pour un cogneur donné, avec le détail du calcul (affichées sur les cartes et la fiche)
// 15/12 (v1.503) : les multiplicateurs des familiers s'empilaient (rareté et niveau comptés deux fois, évolutions, bonus de familiers) : à haut niveau un familier frappait 3 à 9 fois plus fort que son maître et les combats se jouaient en 2-3 actions. Les dégâts sont ramenés à une part du coup du maître (ref), compressée : ref × k × (brut/ref)^e.
const PCMP = { on:true, k:0.7, e:0.5, kM:3, eM:0.9, L0:8, L1:30 }, petRef = (b, e) => Math.max(1, (3 + atwOf(b, e)*1.2 + petWpn(b))*hitLv(b.lvl || 1)), petCmp = (b, e, raw) => { if (!PCMP.on) return raw; const ref = petRef(b, e), t = Math.max(0, Math.min(1, ((b.lvl || 1) - PCMP.L0)/(PCMP.L1 - PCMP.L0))); /* 31/12 : le familier suit mieux les niveaux (mesuré : +5 au niv. 12 mais ≈ 0 au niv. 30 à k 0,7) : k et exposant montent du niv. 8 au niv. 30 */ return ref*(PCMP.k + (PCMP.kM - PCMP.k)*t)*Math.pow(Math.max(0, raw)/ref, PCMP.e + (PCMP.eM - PCMP.e)*t); };
function petStats(b, id, L){
  const p = SK[id].pet, e = eff(b), ps = petShare(b, e, id, L), pbH = 1 + bstP(b, 'h'), pb = 1 + bstP(b, 'm'), pm = petMod(b, id), h0 = Math.round(petHp(b, id)*pm.h);
  const dbm = dbM(b, id), hp = Math.round((pbH > 1 ? Math.max(h0 + ps.h, Math.round((h0 + ps.h)*pbH)) : h0 + ps.h)*dbm), d0 = p.dmg*(1 + 0.012*((b.lvl || 1) - 1))*pm.d;
  const dmg = petCmp(b, e, (d0 + ps.d)*pb)*dbm;
  return { rk:Math.round(100*dmg/petRef(b, e)), spd:p.spd + pm.spd + petSpdUp(e), hp, dmg:Math.round(dmg*10)/10, h0, d0:Math.round(d0*10)/10, ph:ps.ph, pd:ps.pd, bh:ps.h, bd:Math.round(ps.d*10)/10, mag:petMag(b), boost:pbH > 1 || pb > 1 };
}
// fiche chiffrée d'un familier : vitesse (comme une arme), agilité, DPS, et ses compétences selon son niveau
const petSpdWord = sp => { const iv = 10/(sp + 3); return iv <= 0.85 ? 'très rapide' : iv < 1.05 ? 'rapide' : iv < 1.35 ? 'normale' : iv < 1.7 ? 'lente' : 'très lente'; };
function petSkills(b, id, L){
  const beh = PBEH[id] || id, ro = PETROLE[id], T = []; L = L || 1;
  if (ro === 'D') T.push(L >= 2 ? `intercepte <b>${L === 3 ? 35 : 25} %</b> des coups visés sur toi` : `intercepte des coups visés sur toi dès le niveau ${tierLv(b, id, 2)}`);
  if (ro === 'A') T.push(L >= 3 ? '<b>+15 %</b> de dégâts' : `+15 % de dégâts dès le niveau ${tierLv(b, id, 3)}`);
  if (beh === 'biche') T.push(L >= 2 ? `<b>+${L === 3 ? 20 : 10} ${isArc(b) ? 'Magie' : 'Force'}</b> pour toi${L === 3 ? ' et +10 Agilité' : ''}` : `+10 ${isArc(b) ? 'Magie' : 'Force'} pour toi dès le niveau ${tierLv(b, id, 2)}`);
  if (id === 'chat') T.push(L >= 2 ? `soigne <b>${L === 3 ? 5 : 3} %</b> de ta vie à chaque coup porté${L === 3 ? ', +10 Agilité pour toi' : ''}` : `soigne un peu à chaque coup dès le niveau ${tierLv(b, id, 2)}`);
  if (id === 'chien' || id === 'panthere') T.push('synergie : chien + loup = <b>meute</b> (+40 % de dégâts)');
  return T.concat([`<span class="dim">évolutions : 2 formes dès le niveau de familier ${tierLv(b, id, 3)} et le niveau de cogneur 10, puis 4 rangs de maîtrise</span>`]);
}
function petSheet(b, id, L, q){
  const p = SK[id].pet, sp = q.spd, iv = 10/(sp + 3), dps = Math.round(q.dmg/(PCMP.on ? ttkDiv(b.lvl || 1) : 1)/iv*10)/10;
  return `<span class="pst">⏱️ Vitesse <b>${sp}</b> <span class="dim">(${petSpdWord(sp)})</span> · 💥 <b>≈ ${fr(dps)} DPS</b> · 🎯 Agilité <b>${p.agi}</b> <span class="dim">(esquive)</span><br>✨ ${petSkills(b, id, L).join(' · ')}</span><br>`;
}
function petLine(b, id, L){
  const q = petStats(b, id, L), role = ROLEN[PETROLE[id]] || '';
  return `<span class="pst">❤️ <b>${q.hp} PV</b> <span class="dim">(${q.h0} + ${fr(q.ph)} % de tes PV)</span> · ⚔️ <b>${fr(PCMP.on ? q.dmg/ttkDiv(b.lvl || 1) : q.dmg)} dégâts</b> <span class="dim">(${PCMP.on ? `≈ ${q.rk} % de ton coup d’arme` : `${fr(q.d0)} + ${fr(q.pd)} % ${q.mag ? 'de ta magie' : PSW.k ? 'de ton coup d’arme' : 'de ton coup de base'}`})</span>${q.boost ? ' <span class="dim">+ tes cartes de renfort</span>' : ''}<br>${petSheet(b, id, L, q)}<span class="dim small">${esc(role)} : suit ton niveau ; la part dépend de la rareté, du rôle et des étoiles.</span></span>`;
}
const ulwHas = (f, k) => { const v = ULW[k]; if (!v) return true; try { return weaponsOf(f).some(w => (typeof wcls === 'function' ? wcls(w) : null) === v.fam); } catch (e) { return false; } };
const ultOwn = f => { const u = f.sk.find(k => SK[k] && SK[k].ult && ulwHas(f, k)); return u && SK[u].needPet && !f.sk.some(isPet) ? null : (u || null); }; /* Charge de la meute sans familier : pas d’ultime (rien à lancer) */
const isPet = id => !!(SK[id] && SK[id].pet), isWpn = id => !!(SK[id] && SK[id].dmg), kindShown = id => id === 'bouclier' || (SK[id] && SK[id].alias === 'bouclier') ? 'Arme' : SK[id].k; /* affichage seulement : le bouclier est une arme (il occupe une main, pare, donne un coup de bouclier) mais SK.bouclier.k reste « Passif » pour la mécanique */
const tempoW = t => t <= 0.8 ? 'très rapide' : t < 1 ? 'rapide' : t === 1 ? 'normale' : t <= 1.15 ? 'un peu lente' : t <= 1.35 ? 'lente' : 'très lente';
// Portée : 1 courte (dagues, mains nues), 2 normale, 3 longue (lances, fouets), 4 distance (armes de jet, arcs). Une arme de portée plus longue que celle de l'adversaire l'empêche de riposter ; plus courte, elle lui laisse plus de chances.
const rgOf = w => !w || !SK[w] ? 1 : SK[w].rg || (SK[w].thr ? 4 : SK[w].reach ? 3 : 2), RGN = ['', 'courte', 'normale', 'longue', 'distance'];
const rgMul = (wa, wd) => { const d = rgOf(wa) - rgOf(wd); return d >= 2 ? 0 : d === 1 ? 0.4 : d === 0 ? 1 : d === -1 ? 1.3 : 1.6; };
// Associations d'armes (humain, une main chacune) : deux armes à une main frappent toutes les deux (+6 % de dégâts si elles ont le même style) ; une arme à une main + le bouclier gagnent 8 % de parade.
const ASSOC_M = new WeakMap();
function assoc(f){
  if (!f || !f.sk || !hasHands(f)) return null;
  const m = ASSOC_M.get(f.sk); if (m && m.n === f.sk.length && m.k === f.sk.join()) return m.v;
  const ws = f.sk.filter(k => isWpn(k) && !SK[k].two), sh = f.sk.includes('bouclier'); let spd = 0, parry = 0, dm = 0, txt = [];
  if (ws.length >= 2) { const p = SK[ws[0]].prof; if (p && ws.every(k => SK[k].prof === p)) { dm = 0.06; txt.push(`même style (${WPN[p]}) : +6 % de dégâts`); } }
  else if (ws.length === 1 && sh) { parry = 0.08; txt.push('arme + bouclier : +8 % de parade'); }
  const v = spd || parry || dm ? { spd, parry, dm, txt } : null; ASSOC_M.set(f.sk, { n:f.sk.length, k:f.sk.join(), v }); return v;
}
const wLine = (id, q = 0) => `+${String(+(SK[id].dmg*([1, 1.2, 1.4, 1.65, 1.9][q] || 1)).toFixed(1)).replace('.', ',')} dégâts, vitesse ${tempoW(SK[id].tempo)}`;
const weaponsOf = b => b.sk.filter(isWpn);
/* 22/12 : la Rafale (série de coups) n'est possible qu'avec des armes LÉGÈRES : une main (ou le Poing américain, paire d'armes identiques), dégâts de base ≤ 8 et tempo ≤ 1,05 ; une arme à une main lourde (fléau, massue…) ou à deux mains l'exclut */
const wLight = w => { const r = wRoot(w), s = SK[r]; return !!s && (!s.two || r === 'poingam') && (s.dmg || 0) <= 8 && (s.tempo || 1) <= 1.05; };
const rafOk = b => { const ws = weaponsOf(b); return ws.length > 0 && ws.every(wLight); };
const bestW = b => weaponsOf(b).sort((x, y) => SK[y].dmg/SK[y].tempo - SK[x].dmg/SK[x].tempo)[0] || null;
const arsenal = b => hasHands(b) ? 0 : Math.max(0, weaponsOf(b).length - 1); // plus de bonus Arsenal pour l'humain : une arme par main, ou une arme à deux mains
const BOOST = ['hercule','arcane','felin','vif','colosse','immortel','gaillard'];
// Niveaux de compétence (1 à 3) : valeur principale à chaque niveau
const SPM = [1, 1.25, 1.5];
const UPG = { feu:SPM, givre:SPM, eclair:SPM, poison:SPM, meteore:SPM, bombe:SPM, tornade:SPM, temps:[2, 3, 3], chaparde:[1.6, 1.9, 2.2],
  bond:[2.6, 3, 3.4], rafale:[3, 4, 5], filet:[1.6, 2, 2.5], potion:[0.5, 0.65, 0.8], ombre:[1.7, 2, 2.3],
  pierre:[0.83, 0.79, 0.73], acro:[0.3, 0.4, 0.5], rage:[1.8, 2.1, 2.4], contre:[0.8, 0.9, 1], bouclier:[0.22, 0.32, 0.4],
  epines:[0.5, 0.6, 0.7], hargne:[1.2, 1.28, 1.36], souffle:[0.07, 0.09, 0.11], ph_cicatri:[0.1, 0.13, 0.16], ph_siphon:[0.15, 0.22, 0.3], ph_reconfort:[0.25, 0.3, 0.35], ph_encaisse:[0.08, 0.1, 0.12], ph_triomphe:[0.3, 0.38, 0.45], aiguise:[0.5, 0.6, 0.7],
  vampire:[0.25, 0.33, 0.41], pyro:[1, 1.25, 1.5], phenix:[0.12, 0.15, 0.18],
  cri:[0.7, 0.62, 0.55], sang:[0.3, 0.38, 0.46], second:[0.2, 0.27, 0.35], brise:[1.03, 1.07, 1.1] };
const PETROLE = { chien:'A', chien3:'A', panthere:'A', chien2:'D', ours:'D', grizzly:'D', chat:'S', biche:'S' };
const ROLEN = { A:'Attaque', D:'Défense', S:'Soutien' };
for (const k in PETROLE) UPG[k] = [1, 2, 3];
Object.assign(UPG, { pw_acharne:[0.3, 0.38, 0.46], pw_cuir:[0.15, 0.19, 0.23], pw_fendeur:[0.3, 0.38, 0.46], pw_geants:[0.35, 0.45, 0.55], pw_sang:[0.3, 0.38, 0.46], pw_colosse:[0.4, 0.5, 0.6], pw_vigueur:[4, 5, 6], hercule:[1.7, 1.9, 2.1], arcane:[1.5, 1.65, 1.8], felin:[1.5, 1.65, 1.8], vif:[1.5, 1.65, 1.8], colosse:[1.33, 1.43, 1.53], gaillard:[1.35, 1.5, 1.65], immortel:[2.2, 2.5, 2.8], maitre:[2.6, 3.2, 3.8], regen:[1.5, 1.25, 1], premier:[1, 2, 3] }); // niveaux des boosters et passifs de base
for (const id in WT) UPG[id] = WT[id].u; // techniques d'arme : puissance du coup aux rangs 1 à 3
