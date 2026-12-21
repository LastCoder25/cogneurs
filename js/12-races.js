const DUNGR = ' Double du niv. 30 au niv. 90.'; // passifs de donjon : bstSc (×1 au niv. 30 → ×2 au niv. 90), dit simplement (16/12 : « 1/60 par niveau » n'était pas clair)
// ---------- Races jouables : chacune a ses propres cartes, sans croisement avec les autres ----------
// imm : états auxquels la race est insensible ; ok : cartes communes que la race peut tirer (en plus de ses cartes exclusives).
const RACES = {
  humain:{ n:'Humain', i:'🧑', lvl:1, ready:true, d:'Polyvalent : toute la magie élémentaire et tous les animaux.', st:{}, good:['✨ Toute la magie : feu, givre, poison, tornade, météore…','🐾 Les animaux : chat, chien, loup, ours…','💚 Soins, vampirisme, renaissance du phénix'], bad:['Aucun bonus de départ'], t:[] },
  robot:{ n:'Robot', i:'🤖', lvl:10, ready:true, imm:['burn','tox'], bon:{ str:0, agi:1, mag:2 }, sw:{ mag:1.5, str:0.8 }, hpm:0.84, dm:0.9, d:'Mécanique et précis : électricité, missiles, blindage.',
    st:{ hp:[-0.42, '−16 %'] }, good:['🔮 Beaucoup de magie (énergie)','🔥 Insensible à la brûlure','☠️ Insensible au poison','⚡ Électricité : éclair, rayon laser, EMP, missiles','🛸 Des drones à la place des animaux','🔧 Des armes de robot'], bad:['💚 Ni soin ni vampirisme','❄️ Pas de givre, de feu, de poison ni de tornade'], t:[],
    ok:['eclair','bombe','u_titan','u_mur','u_meute'] },
  squelette:{ n:'Squelette', i:'💀', lvl:15, ready:true, imm:['tox'], bon:{ str:0, agi:1, mag:2 }, sw:{ mag:1.5, str:0.8 }, hpm:0.88, dm:0.85, d:'Revenant d’outre-tombe : malédictions, os et cris glaçants.',
    st:{ hp:[-0.3, '−12 %'] }, good:['🔮 Beaucoup de magie, peu de force','☠️ Insensible au poison','💀 Magie des morts : éclat spectral, malédiction, hurlement','🦴 Chien et chat de l’au-delà','⚰️ Renaît de ses os (carte Reconstitution)'], bad:['💚 Ni soin ni vampirisme','🔥 Pas de feu, de givre ni de tornade'], t:[],
    ok:['ombre','u_mur','u_meute'] },
  orc:{ n:'Orc', i:'👹', lvl:20, ready:true, bon:{ str:2, agi:-1, mag:-2 }, sw:{ str:1.3, mag:0.2, hp:1.2 }, sp:'str', spx:1.7, dm:0.84, d:'Brute des collines : force, rage et gros rochers.',
    st:{}, good:['💪 Très fort dès le départ','🪨 Jets de rochers, rugissements, marmites de gobelin','🐗 Loups, sangliers, ogre','🪓 Armes de brute'], bad:['🔮 Presque aucune magie : ses rochers et cris utilisent la Force','💚 Ni soin ni vampirisme','🔥 Pas de magie élémentaire (sauf bombes)'], t:[],
    ok:['bombe','u_titan','u_fureur','u_meute'] },
  elem:{ n:'Esprit', i:'🌀', lvl:30, ready:true, arc:true, no:['str'], bon:{ agi:0, spd:0, mag:2 }, sw:{ mag:1, str:0, agi:0.6, spd:0.6, hp:1 }, hpm:0.9, dm:0.66, d:'Pur esprit de magie : aucune force, mais une magie immense et une attaque d’énergie.',
    st:{ hp:[-0.76, '−38 %'], str:[-1, '0'], mag:[0.5, '+2'] }, good:['🔮 Toute sa puissance est dans la Magie','🌀 Orbe d’énergie : son attaque de base ne dépend que de la Magie','✨ Toute la magie élémentaire : feu, givre, éclair, poison, météore…','🕯️ Des esprits élémentaires comme compagnons'], bad:['💪 Aucune Force : pas d’armes de corps à corps ni de Force de taureau','🛡️ Très fragile : −38 % de vie'], t:[],
    ok:['feu','givre','eclair','poison','tornade','temps','meteore','bombe','pyro','phenix','u_jugement','u_pluie','u_zero','u_phenix','u_mur'] },
  golem:{ n:'Golem', i:'🗿', lvl:25, ready:true, imm:['tox'], bon:{ str:3, agi:-2, mag:-3 }, sw:{ str:1.3, hp:1.4, mag:0.2, agi:0.6 }, sp:'str', hpm:1.05, spm:0.7, dm:0.82, d:'Colosse de pierre : très résistant, lent, mais redoutable.',
    st:{ hp:[0.6, '+15 %'], spd:[-0.6, '−30 %'] }, good:['💪 Très fort, mais lent et peu agile','🛡️ Énorme réserve de vie','☠️ Insensible au poison','🌋 Éboulements, magma, lierre étouffant','🗿 Élémentaires de pierre, de mousse et de lave'], bad:['🔮 Quasiment aucune magie : ses techniques utilisent la Force','🐌 Lent','💚 Ni soin ni vampirisme','⚡ Pas de magie élémentaire classique'], t:[],
    ok:['u_titan','u_mur','u_meute'] },
};
const RCOMMON0 = new Set(Object.keys(SK).filter(k => SK[k].k === 'Booster').concat(['epee','dague','lance','trident','marteau','hache','hallebarde','shuriken','fleau','gourdin','bond','rafale','filet','pierre','acro','contre','premier','poingam','maitre','brise']));
const RCOMMON = new Set(Object.keys(SK).filter(k => SK[k].k === 'Booster').concat(['bond','rafale','filet'])); // les races n'ont plus d'armes ni de passifs génériques : elles ont les leurs
const RSP = [ // sorts et techniques exclusifs : même moteur que les fusions
  { id:'r_laser',   race:'robot', n:'Rayon laser',       ev:'bolt', fx:'fire', c:16, k:2.3, col:'#ff5a5a', w:9, ico:'🔴', d:'Un rayon rouge perfore l’adversaire : gros dégâts.' },
  { id:'r_emp',     race:'robot', n:'Impulsion EMP',     ev:'bomb', fx:'bolt', c:10, k:1.6, sn:0.3, jam:3, pets:[5, 9], col:'#7fe3ff', w:6, ico:'📡', d:'Une onde électromagnétique : 30 % de chance d’assommer, brouille ses sorts (recharge +3), et ses animaux encaissent.' },
  { id:'r_missile', race:'robot', n:'Salve de missiles', ev:'bomb', fx:'fire', c:17, k:2.15, bn:1, pets:[4, 8], col:'#ffb04a', w:3, ico:'🚀', d:'Une salve de missiles : dégâts, brûlure, et ses animaux sont malmenés.' },
];
RSP.push(
  { id:'h_trounoir',  race:'humain', n:'Trou noir',          ev:'meteor', fx:'bolt', c:31, k:4.3, sn:0.5, once:1, col:'#7a5cff', w:0.6, ico:'🕳️', d:'Un vide avale le champ de bataille : dégâts colossaux, 50 % de chance d’assommer. Une fois par combat.' },
  { id:'h_aurore',     race:'humain', n:'Lame de l’aurore',   ev:'bolt', fx:'fire', c:26, k:3.9, lh:0.5, col:'#ffe28a', w:0.8, ico:'🌅', d:'Un éclair d’aube : gros dégâts, et la moitié te revient en vie.' },
  { id:'h_chaine',     race:'humain', n:'Chaîne de glace',    ev:'ice', fx:'ice', c:17, k:2.9, fz:1, col:'#9fe3ff', w:1.6, ico:'⛓️', d:'Des chaînes de givre : dégâts, et l’adversaire est gelé.' },
  { id:'s_spectre',    race:'squelette', n:'Éclat spectral',     ev:'ice',  fx:'vamp', c:15, k:2.3, sn:0.25, col:'#c8b8ff', w:9, ico:'👻', d:'Un éclat de l’au-delà : dégâts, et 25 % de chance d’assommer.' },
  { id:'s_malediction',race:'squelette', n:'Malédiction',        ev:'bomb', fx:'tox',  c:10, k:1.7, tx:1, pets:[4, 8], col:'#9be15d', w:6, ico:'🪦', d:'Une malédiction empoisonne l’adversaire, et ses animaux souffrent.' },
  { id:'s_hurlement',  race:'squelette', n:'Hurlement des morts',ev:'bomb', fx:'ice',  c:10, k:1.6, fz:1, once:1, col:'#9fe3ff', w:3, ico:'😱', d:'Un hurlement d’effroi : l’adversaire est gelé. Une fois par combat.' },
  { id:'o_rocher',     race:'orc', n:'Rocher jeté',      ev:'meteor', c:20, k:3.0, sn:0.35, once:1, col:'#a07a4a', w:5, ico:'🪨', d:'Un énorme rocher s’abat : gros dégâts, 35 % de chance d’assommer. Une fois par combat.' },
  { id:'o_rugissement',race:'orc', n:'Rugissement',      ev:'bomb', fx:'bolt', c:10, k:1.5, sn:0.45, pets:[6, 10], col:'#ff9a5a', w:8, ico:'🗣️', d:'Un cri qui secoue le champ de bataille : 45 % de chance d’assommer, ses animaux fuient.' },
  { id:'o_marmite',    race:'orc', n:'Marmite du gobelin',ev:'bomb', fx:'gas',  c:12, k:1.9, tx:1, pets:[3, 6], col:'#9be15d', w:6, ico:'🍲', d:'Une potion douteuse : dégâts et poison.' },
  { id:'g_eboulement', race:'golem', n:'Éboulement',     ev:'meteor', c:22, k:3.2, sn:0.5, once:1, col:'#9a9a96', w:4, ico:'⛰️', d:'Un pan de montagne s’effondre : gros dégâts, 50 % de chance d’assommer. Une fois par combat.' },
  { id:'g_lierre',     race:'golem', n:'Lierre étouffant', ev:'tornado', fx:'tox', c:12, k:1.9, fz:1, col:'#5fa84a', w:8, ico:'🌿', d:'Des lianes entravent l’adversaire : il est immobilisé et perd son tour.' },
  { id:'e_nova',       race:'elem', n:'Nova arcanique', ev:'bolt', fx:'bolt', c:14, k:2.4, sn:0.2, col:'#d9b8ff', w:9, ico:'💫', d:'Une explosion de mana pur : gros dégâts, et 20 % de chance d’assommer.' },
  { id:'e_prisme',     race:'elem', n:'Prisme de givre', ev:'ice', fx:'ice', c:11, k:2.0, fz:1, col:'#9fe3ff', w:6, ico:'🔷', d:'Un prisme de cristal gèle l’adversaire : il perd son tour.' },
  { id:'e_braise',     race:'elem', n:'Braise vivante', ev:'fire', fx:'fire', c:13, k:2.3, bn:1, col:'#ff8a3c', w:8, ico:'🔥', d:'Une braise qui ne s’éteint pas : dégâts et brûlure.' },
  { id:'e_cataclysme', race:'elem', n:'Cataclysme', ev:'meteor', c:22, k:3.1, sn:0.35, once:1, col:'#ff6adf', w:4, ico:'☄️', d:'Un déchaînement d’énergie brute : gros dégâts, 35 % de chance d’assommer. Une fois par combat.' },
  { id:'g_magma',      race:'golem', n:'Jet de magma',     ev:'fire', fx:'fire', c:16, k:2.4, bn:1, col:'#ff7a1a', w:8, ico:'🌋', d:'De la lave en fusion : dégâts et brûlure.' },
);
const RPAS = [ // passifs : mêmes mécanismes que les passifs humains (alias), sous un autre nom
  { id:'r_blind',  race:'robot', up:[2, 3, 4], n:'Plaques',    w:10, c:'#9db3c7', ico:'🛡️', d:'Des plaques d’acier : chacune amortit 50 % d’un coup reçu, puis tombe. Une se remet toutes les 4 actions.' },
  { id:'r_surcad', race:'robot', up:[0.08, 0.1, 0.12], n:'Surchauffe',  w:8,  c:'#ff7a4a', ico:'🌡️', d:'Chaque action chauffe le châssis : dégâts en hausse. À la 5ᵉ, il surchauffe et perd un tour.' },
  { id:'r_analyse', race:'robot', up:[0.05, 0.06, 0.07], n:'Analyse',  w:10,  c:'#7fe3ff', ico:'🔍', d:'Chaque action affine ta visée sur la cible : dégâts en hausse, armes et sorts (5 fois au plus).' },
  { id:'r_cond', race:'robot', up:[0.15, 0.2, 0.25], n:'Condensateur', w:30, c:'#ffd34a', ico:'🔋', d:'Un condensateur surdimensionné : tes sorts frappent plus fort.' },
  { id:'r_cible', race:'robot', up:[0.6, 0.8, 1], n:'Visée d’achèvement', w:12, c:'#ff8a7a', ico:'🎯', d:'Le télémètre repère la faille : dégâts en hausse contre une cible sous 50 % de vie.' },
  { id:'s_rancune', race:'squelette', up:[0.35, 0.45, 0.55], n:'Rancœur', w:12, c:'#c8b8ff', ico:'💢', d:'Plus tu perds de vie, plus les morts frappent fort : dégâts en hausse avec les PV perdus.' },
  { id:'s_ossuaire', race:'squelette', up:[0.12, 0.16, 0.2], n:'Chœur des os', w:10, c:'#e8e0c8', ico:'🦴', d:'Chaque compagnon encore debout rend tes coups plus durs (3 au plus).' },
  { id:'s_miasme', race:'squelette', up:[0.5, 0.6, 0.7], n:'Miasme', w:10, c:'#9be15d', ico:'☣️', d:'Une odeur de tombe : à chaque action, une chance d’empoisonner l’adversaire.' },
  { id:'o_frenesie', race:'orc', up:[0.08, 0.1, 0.12], n:'Frénésie', w:12, c:'#ff7a4a', ico:'🩸', d:'Chaque coup reçu t’enrage : dégâts en hausse (5 coups au plus).' },
  { id:'o_hurle', race:'orc', up:[0.25, 0.3, 0.35], n:'Hurlement', w:10, c:'#ffb02e', ico:'📢', d:'À chaque action, une chance de terrifier l’adversaire : il subit plus de dégâts.' },
  { id:'o_fracas', race:'orc', up:[0.7, 0.8, 0.9], n:'Fracasseur', w:10, c:'#c58a4a', ico:'🔨', d:'Tes coups peuvent affaiblir l’adversaire : il frappe moins fort pendant 4 actions.' },
  { id:'g_strate', race:'golem', up:[0.09, 0.11, 0.13], n:'Strates', w:12, c:'#9a9a96', ico:'🪨', d:'Chaque coup reçu durcit la pierre : −dégâts subis qui s’empilent (5 coups au plus).' },
  { id:'g_secousse', race:'golem', up:[0.1, 0.12, 0.14], n:'Secousse', w:10, c:'#b08a5a', ico:'🌋', d:'À chaque action, le sol tremble : une chance d’étourdir l’adversaire.' },
  { id:'g_revanche', race:'golem', up:[0.15, 0.2, 0.25], n:'Revanche de pierre', w:12, c:'#c8b090', ico:'⛰️', d:'Obstiné : dégâts en hausse quand tu as moins de vie (en %) que l’adversaire.' },
  { id:'e_ether', race:'elem', up:[0.2, 0.25, 0.3], n:'Forme éthérée', w:12, c:'#b8e8ff', ico:'👻', d:'Tu deviens intangible : une chance de laisser passer un coup sans rien subir.' },
  { id:'e_flux', race:'elem', up:[0.06, 0.08, 0.1], n:'Flux', w:12, c:'#d9b8ff', ico:'🌀', d:'Chaque action nourrit ton flux : dégâts en hausse (5 au plus), qui retombent quand tu es touché.' },
  { id:'e_faille', race:'elem', up:[0.25, 0.3, 0.35], n:'Faille arcanique', w:10, c:'#9fe3ff', ico:'🔔', d:'Ta magie ouvre une brèche : une chance, à chaque action, de rendre l’adversaire vulnérable (+25 % de dégâts subis).' },
  { id:'r_surt', race:'robot', up:[2, 2.5, 3], n:'Surtension', w:10, c:'#7fe3ff', ico:'⚡', d:'Une décharge sur une cible immobilisée (étourdie, gelée ou prise au filet) : dégâts en hausse.' },
  { id:'r_gyro', race:'robot', up:[0.7, 0.85, 1], n:'Gyroscope', w:14, c:'#b8c7d6', ico:'🧭', d:'Stabilisé, le châssis frappe plus juste : dégâts en hausse tant que tu as plus de 80 % de vie.' },
  { id:'r_servo', race:'robot', up:[1, 2, 3], n:'Servomoteurs', w:12, c:'#b8c7d6', ico:'🦾', d:'Des articulations survitaminées : de l’Agilité et de la Vitesse en plus.' },
  { id:'r_para', race:'robot', up:[0.08, 0.1, 0.12], n:'Parasites', w:5, c:'#7fe3ff', ico:'📡', d:'Des interférences : à chaque action, une chance de faire perdre son tour à l’adversaire.' },
  { id:'r_nano', race:'robot', up:[0.05, 0.06, 0.07], n:'Nanobots',  w:30,  c:'#9be15d', ico:'🧬', d:'Sous la moitié de sa vie, des nanobots réparent le châssis à chaque tour.' },
  { id:'r_reboot', race:'robot', alias:'phenix', n:'Redémarrage', w:0.5,  c:'#7fe3ff', ico:'🔄', d:'Une fois par combat, redémarre avec 12 % de vie, mais étourdi un tour.' },
  { id:'s_armure',  race:'squelette', alias:'pierre', n:'Armure d’os',     w:10, c:'#e8e0c8', ico:'🦴', d:'Une carapace d’os : −17 % de dégâts sur tous les coups reçus.' },
  { id:'s_fureur',  race:'squelette', alias:'rage',   n:'Fureur macabre',  w:8,  c:'#c8b8ff', ico:'☠️', d:'Sous 40 % de vie, les morts se déchaînent : dégâts ×1,8.' },
  { id:'s_revient', race:'squelette', alias:'phenix', n:'Reconstitution',  w:0.5,  c:'#f1ead8', ico:'⚰️', d:'Une fois par combat, se reconstitue avec 12 % de vie, mais étourdi un tour.' },
  { id:'o_peau',    race:'orc', alias:'pierre', n:'Peau épaisse',     w:10, c:'#8fbf6a', ico:'🟢', d:'Cuir d’orc : −17 % de dégâts sur tous les coups reçus.' },
  { id:'o_fureur',  race:'orc', alias:'rage',   n:'Fureur d’orc',     w:8,  c:'#ff7a4a', ico:'😠', d:'Sous 40 % de vie, l’orc devient fou de rage : dégâts ×1,8.' },
  { id:'o_vengeance',race:'orc', alias:'contre', n:'Vengeance',        w:6,  c:'#ffb02e', ico:'💢', d:'Chaque coup reçu peut être renvoyé : 45 % de riposte.' },
  { id:'e_barriere', race:'elem', alias:'pierre', n:'Barrière de mana', w:10, c:'#8fb8ff', ico:'💠', d:'Un bouclier d’énergie : −17 % de dégâts sur tous les coups reçus.' },
  { id:'e_surcharge',race:'elem', alias:'rage',   n:'Surcharge arcanique', w:8, c:'#ff7ae0', ico:'⚡', d:'Sous 40 % de vie, la magie déborde : dégâts ×1,8.' },
  { id:'e_miroir',  race:'elem', alias:'contre', n:'Miroir de mana',  w:6,  c:'#c8f0ff', ico:'🪞', d:'Chaque coup reçu peut être renvoyé : 45 % de riposte.' },
  { id:'e_reforme', race:'elem', alias:'phenix', n:'Reformation',     w:0.5, c:'#d9b8ff', ico:'♻️', d:'Une fois par combat, se reforme avec 12 % de vie, mais étourdi un tour.' },
  { id:'r_pointes', race:'robot', alias:'epines', n:'Pointes d’acier', w:8, c:'#9bd36a', ico:'🌵', d:'Des pointes sortent du châssis : 50 % des coups de mêlée reçus sont renvoyés.' },
  { id:'s_cotes',   race:'squelette', alias:'epines', n:'Côtes acérées', w:8, c:'#9bd36a', ico:'🌵', d:'Des os en pointes : 50 % des coups de mêlée reçus sont renvoyés.' },
  { id:'o_herisse', race:'orc', alias:'epines', n:'Peau hérissée', w:8, c:'#9bd36a', ico:'🌵', d:'Des piques de cuir : 50 % des coups de mêlée reçus sont renvoyés.' },
  { id:'e_eclats',  race:'elem', alias:'epines', n:'Éclats de mana', w:8, c:'#9bd36a', ico:'🌵', d:'Des éclats d’énergie : 50 % des coups de mêlée reçus sont renvoyés.' },
  { id:'g_cristaux',race:'golem', alias:'epines', n:'Cristaux hérissés', w:8, c:'#9bd36a', ico:'🌵', d:'Des cristaux saillants : 50 % des coups de mêlée reçus sont renvoyés.' },
  { id:'g_granit',  race:'golem', alias:'pierre', n:'Peau de granit',  w:10, c:'#9a9a96', ico:'🪨', d:'Une écorce de granit : −17 % de dégâts sur tous les coups reçus.' },
  { id:'g_colere',  race:'golem', alias:'rage',   n:'Colère tellurique',w:8, c:'#ff7a1a', ico:'🌋', d:'Sous 40 % de vie, le golem se fissure et cogne plus fort : dégâts ×1,8.' },
  { id:'g_eclats',  race:'golem', alias:'contre', n:'Éclats de cristal',w:6, c:'#8fe0ff', ico:'💎', d:'Les coups reçus font jaillir des éclats : 45 % de riposte.' },
];
const RWP = [ // armes exclusives (mêmes propriétés que les armes communes)
  { id:'r_clef',   race:'robot', n:'Clé à molette',      w:40, c:'#c9d3dc', dmg:5, tempo:1, parry:0.1, ico:'🔧', d:'Solide et polyvalente : +10 % de chance de parer.' },
  { id:'r_scie',   race:'robot', n:'Scie circulaire',    w:14, c:'#c9d3dc', dmg:3, tempo:0.7, crit:0.1, ico:'🪚', d:'Tourne à toute vitesse : frappe très souvent, +10 % de critiques.' },
  { id:'r_pince',  race:'robot', n:'Pince hydraulique',  w:5,  c:'#ffb02e', dmg:8, tempo:1.15, stun:0.2, ico:'🦀', d:'Écrase : 20 % de chance d’étourdir.' },
  { id:'r_canon',  race:'robot', n:'Bras-canon',         w:3,  c:'#ff7a4a', dmg:6, tempo:1.1, reach:true, ico:'🔫', d:'Tire de loin : l’adversaire ne peut pas riposter.' },
  { id:'r_taser',  race:'robot', n:'Taser', w:12, c:'#7fe3ff', dmg:3, tempo:0.8, stun:0.3, ico:'⚡', d:'Décharge rapide : 30 % de chance d’étourdir.' },
  { id:'r_piqueur',race:'robot', n:'Marteau-piqueur', w:6, c:'#ffcf4a', dmg:7, tempo:1.05, pierce:true, ico:'🛠️', d:'Perce tout : ses coups ne peuvent pas être bloqués.' },
  { id:'s_femur',  race:'squelette', n:'Fémur',             w:40, c:'#f1ead8', dmg:4, tempo:0.85, parry:0.08, ico:'🦴', d:'Léger et rapide : +8 % de chance de parer.' },
  { id:'s_sabre',  race:'squelette', n:'Sabre d’abordage',  w:14, c:'#cfd8e0', dmg:5, tempo:0.9, crit:0.12, ico:'🏴‍☠️', d:'Une lame de pirate : +12 % de critiques.' },
  { id:'s_faux',   race:'squelette', n:'Faux',              w:5,  c:'#cfd8e0', dmg:9, tempo:1.2, pierce:true, ico:'🌾', d:'Fauche tout : ses coups ne peuvent pas être bloqués.' },
  { id:'s_crane',  race:'squelette', n:'Crâne maudit',      w:3,  c:'#c8b8ff', dmg:6, tempo:1.1, stun:0.25, ico:'💀', d:'25 % de chance d’étourdir.' },
  { id:'s_chaine', race:'squelette', n:'Chaîne d’ossements', w:8, c:'#e8e0c8', dmg:5, tempo:0.9, crit:0.15, ico:'⛓️', d:'Des vertèbres reliées en fouet : +15 % de critiques.' },
  { id:'o_massue', race:'orc', n:'Massue cloutée',    w:30, c:'#c58a4a', dmg:8, tempo:1.2, stun:0.12, ico:'🏏', d:'12 % de chance d’étourdir.' },
  { id:'o_machette',race:'orc', n:'Machette',         w:30, c:'#cfd8e0', dmg:4, tempo:0.8, crit:0.1, ico:'🔪', d:'Rapide : +10 % de critiques.' },
  { id:'o_hache',  race:'orc', n:'Grande hache',      w:4,  c:'#cfd8e0', dmg:11, tempo:1.25, ico:'🪓', d:'Des coups énormes.' },
  { id:'o_os',     race:'orc', n:'Os de géant',       w:5,  c:'#f1ead8', dmg:6, tempo:1.05, pierce:true, ico:'🍖', d:'Ses coups ne peuvent pas être bloqués.' },
  { id:'o_fouet', race:'orc', n:'Fouet de dompteur', w:8, c:'#c58a4a', dmg:5, tempo:0.85, stun:0.18, ico:'🪢', d:'Cingle et sonne : 18 % de chance d’étourdir.' },
  { id:'e_orbe',   race:'elem', n:'Orbe d’énergie',    w:60, c:'#d9b8ff', dmg:2, tempo:0.9, inn:1, ico:'🔮', d:'Son attaque de base : une boule d’énergie dont les dégâts dépendent de la Magie.' },
  { id:'e_baton',  race:'elem', n:'Bâton arcanique',   w:30, c:'#b99cff', dmg:3, tempo:0.9, crit:0.1, ico:'🪄', d:'Canalise la magie : +10 % de critiques.' },
  { id:'e_sceptre',race:'elem', n:'Sceptre de cristal',w:6,  c:'#8fe0ff', dmg:5, tempo:1.1, stun:0.2, ico:'💎', d:'20 % de chance d’étourdir.' },
  { id:'e_lame', race:'elem', n:'Lame de lumière', w:8, c:'#fff0a0', dmg:4, tempo:0.8, crit:0.15, ico:'🗡️', d:'Une lame d’énergie, vive : +15 % de critiques.' },
  { id:'r_aiguille', race:'robot', n:'Pistolet laser', w:8, c:'#7fe3ff', dmg:5, tempo:0.9, thr:true, gun:true, ico:'🔫', d:'Tire des traits laser de loin : pas de riposte possible.' },
  { id:'r_fusil', race:'robot', n:'Fusil laser', w:3, c:'#ff7a4a', dmg:9, tempo:1.15, thr:true, gun:true, two:true, ico:'🔫', d:'Fusil à deux mains : un faisceau laser puissant, pas de riposte possible.' },
  { shot:'bow', id:'s_arcos', race:'squelette', n:'Arc d’os', w:8, c:'#e8e0c8', dmg:5, tempo:0.9, thr:true, ico:'🏹', d:'Tire de loin : pas de riposte possible.' },
  { shot:'jav', id:'o_javelot', race:'orc', n:'Javelot', w:8, c:'#c58a4a', dmg:6, tempo:1, thr:true, ico:'🎯', d:'Se lance à distance : pas de riposte possible.' },
  { shot:'sling', id:'g_fronde', race:'golem', n:'Fronde de roc', w:8, c:'#9a9a96', dmg:6, tempo:1.05, thr:true, ico:'🪨', d:'Lance des pierres : pas de riposte possible.' },
  { shot:'trait', id:'e_trait', race:'elem', n:'Trait d’énergie', w:8, c:'#d9b8ff', dmg:4, tempo:0.85, thr:true, ico:'✨', d:'Un trait lancé de loin : pas de riposte possible.' },
  { id:'g_bloc',   race:'golem', n:'Bloc de pierre',  w:30, c:'#9a9a96', dmg:9, tempo:1.3, stun:0.15, ico:'🪨', d:'15 % de chance d’étourdir.' },
  { id:'g_pioche', race:'golem', n:'Pioche',          w:30, c:'#cfd8e0', dmg:6, tempo:1, ico:'⛏️', d:'Solide et régulière.' },
  { id:'g_tronc',  race:'golem', n:'Tronc d’arbre',   w:8,  c:'#8b5a2b', dmg:8, tempo:1.2, ico:'🌳', d:'Un arbre arraché : de gros coups.' },
  { id:'g_cristal',race:'golem', n:'Lame de cristal', w:3,  c:'#8fe0ff', dmg:5, tempo:0.9, crit:0.2, ico:'💎', d:'Tranchante : +20 % de critiques.' },
  { id:'g_maillet', race:'golem', n:'Maillet de roc', w:8, c:'#9a9a96', dmg:9, tempo:1.3, stun:0.2, ico:'🔨', d:'Lent et lourd : 20 % de chance d’étourdir.' },
];
for (const r of RWP) { SK[r.id] = { n:r.n, k:'Arme', w:r.w, c:r.c, dmg:r.dmg, tempo:r.tempo, race:r.race, d:r.d }; if (r.inn) SK[r.id].inn = true; if (r.two) SK[r.id].two = true; for (const q of ['crit','parry','stun','reach','pierce','thr','gun','shot']) if (r[q]) SK[r.id][q] = r[q]; ICO[r.id] = r.ico; }
for (const r of RWP.filter(x => !x.inn)) [['lourd', 'forme lourde', 1.9, 1, 0, 2, '🔨'], ['vif', 'forme vive', 1.2, 0.9, 0.06, 1, '⚡']].forEach(([k, nm, dm, tp, cr, rar]) => { // chaque arme de race a deux évolutions (une lourde, une vive)
  const id = `${r.id}_${k}`, o = { id, evo:r.id, n:`${r.n}, ${nm}`, rar, dmg:+(r.dmg*dm).toFixed(1), tempo:+(r.tempo*tp).toFixed(2), crit:(r.crit || 0) + cr || undefined, parry:r.parry, stun:k === 'lourd' ? Math.min(0.4, (r.stun || 0) + 0.08) : r.stun, pierce:r.pierce, reach:r.reach, thr:r.thr, gun:r.gun, shot:r.shot, two:SK[r.id].two, ico:r.ico };
  WEVO.push(o); SK[id] = { n:o.n, k:'Arme', w:0, rar, evo:r.id, race:r.race, c:'#e8d27a', dmg:o.dmg, tempo:o.tempo, crit:o.crit, parry:o.parry, stun:o.stun, pierce:o.pierce, reach:o.reach, thr:o.thr, gun:o.gun, shot:o.shot, two:o.two, d:`Évolution de ${r.n} (${k === 'lourd' ? 'bien plus de dégâts, 8 % d’étourdir en plus' : 'plus rapide, un peu plus de dégâts et de critiques'}).` }; ICO[id] = r.ico; });
const RPETS = [ // compagnons de race : mêmes rôles (Attaque, Défense, Soutien) que les animaux
  { id:'r_drone',    race:'robot', n:'Drone d’attaque', role:'A', w:18, c:'#7fe3ff', pet:{ hp:12, dmg:4, agi:6, spd:7 }, k:0.68, ico:'🛸', d:'Un petit drone armé qui tire sur l’adversaire.' },
  { id:'r_drone2',   race:'robot', n:'Drone lourd',     role:'A', w:3,  c:'#ff7a4a', pet:{ hp:24, dmg:7, agi:3, spd:5 }, k:0.84, ico:'🚁', d:'Un drone de combat à double canon.' },
  { id:'r_bouclier', race:'robot', n:'Drone bouclier',  role:'D', w:9,  c:'#8fc0ff', pet:{ hp:30, dmg:3, agi:2, spd:4 }, k:0.78, ico:'🔰', d:'Un disque blindé qui se met devant toi.' },
  { id:'r_leurre',   race:'robot', n:'Drone tactique',  role:'S', w:6,  c:'#f08a3c', pet:{ hp:10, dmg:2, agi:9, spd:7 }, k:0.62, ico:'🎯', d:'Un drone d’analyse : il affûte tes réglages.' },
  { id:'r_arai',    race:'robot', n:'Drone araignée',  role:'A', w:8,  c:'#9be15d', pet:{ hp:16, dmg:5, agi:8, spd:8 }, k:0.6, ico:'🕷️', d:'Un petit robot à huit pattes : rapide, il harcèle l’adversaire.' },
  { id:'r_char',     race:'robot', n:'Robot-char',      role:'D', w:2,  c:'#8a97a8', pet:{ hp:60, dmg:8, agi:1, spd:2 }, k:0.88, big:true, ico:'🛡️', d:'Un blindé miniature qui encaisse à ta place.' },
  { id:'s_chien',  race:'squelette', n:'Chien squelette', role:'A', w:18, c:'#efe8d4', pet:{ hp:13, dmg:4, agi:6, spd:6 }, k:0.52, t:'dog', cl:'#efe8d4', ico:'🦴', d:'Un chien d’os qui mord sans faim.' },
  { id:'s_chien2', race:'squelette', n:'Loup spectral',   role:'A', w:3,  c:'#c8b8ff', pet:{ hp:24, dmg:7, agi:8, spd:7 }, k:0.64, t:'wolf', cl:'#b8a8e8', ico:'🐺', d:'Un loup fantôme rapide et mordant.' },
  { id:'s_garde',  race:'squelette', n:'Sanglier d’os',   role:'D', w:9,  c:'#e8e0c8', pet:{ hp:32, dmg:4, agi:2, spd:3 }, k:0.8, t:'boar', cl:'#e8e0c8', ico:'⚰️', d:'Un sanglier de squelette qui encaisse.' },
  { id:'s_chat',   race:'squelette', n:'Chat spectral',   role:'S', w:6,  c:'#8a63c8', pet:{ hp:9, dmg:2, agi:10, spd:7 }, k:0.44, t:'cat', cl:'#5b3a8c', ico:'👻', d:'Un chat fantôme qui renforce ta force.' },
  { id:'s_corbeau', race:'squelette', n:'Corbeau des cryptes', role:'A', w:8, c:'#5a5a6a', pet:{ hp:14, dmg:5, agi:9, spd:8 }, k:0.58, t:'cat', cl:'#3a3a48', ico:'🐦‍⬛', d:'Un charognard spectral, vif et acharné.' },
  { id:'o_loup',   race:'orc', n:'Loup des collines', role:'A', w:12, c:'#9aa3ad', pet:{ hp:22, dmg:6, agi:7, spd:7 }, k:0.64, t:'wolf', cl:'#6b6f75', ico:'🐺', d:'Le compagnon des chevaucheurs.' },
  { id:'o_sanglier',race:'orc', n:'Sanglier de guerre',role:'D', w:5,  c:'#8a5a3c', pet:{ hp:44, dmg:7, agi:2, spd:3 }, k:0.82, t:'boar', ico:'🐗', d:'Il charge et encaisse à ta place.' },
  { id:'o_squig',  race:'orc', n:'Squig',             role:'S', w:6,  c:'#6a9a3a', pet:{ hp:12, dmg:3, agi:8, spd:6 }, k:0.46, t:'cat', cl:'#6a9a3a', ico:'👾', d:'Une boule verte à dents qui t’enrage.' },
  { id:'o_ogre',   race:'orc', n:'Ogre',              role:'D', w:0.4, c:'#5f7a4a', pet:{ hp:80, dmg:12, agi:2, spd:3 }, k:0.9, t:'bear', cl:'#5f7a4a', big:true, ico:'👹', d:'Un ogre énorme : il encaisse tout et frappe fort.' },
  { id:'o_warg', race:'orc', n:'Warg', role:'A', w:4, c:'#4a4a52', pet:{ hp:34, dmg:9, agi:6, spd:6 }, k:0.76, t:'wolf', cl:'#3a3a42', ico:'🐺', d:'Un loup géant, monture des chefs de guerre.' },
  { id:'e_feufollet', race:'elem', n:'Feu follet', role:'A', w:16, c:'#ff9a3c', pet:{ hp:11, dmg:4, agi:8, spd:7 }, k:0.5, t:'cat', cl:'#ff9a3c', ico:'🕯️', d:'Une flamme vivante qui harcèle l’adversaire.' },
  { id:'e_foudre',  race:'elem', n:'Loup de foudre',  role:'A', w:3,  c:'#d8c0ff', pet:{ hp:22, dmg:7, agi:8, spd:8 }, k:0.64, t:'wolf', cl:'#d8c0ff', ico:'⚡', d:'Un loup d’orage, rapide et mordant.' },
  { id:'e_ondine',  race:'elem', n:'Ondine',          role:'D', w:9,  c:'#4ea8ff', pet:{ hp:30, dmg:3, agi:2, spd:4 }, k:0.8, t:'boar', cl:'#4ea8ff', ico:'💧', d:'Une onde épaisse qui encaisse à ta place.' },
  { id:'e_sylphe',  race:'elem', n:'Sylphe',          role:'S', w:6,  c:'#c8f0ff', pet:{ hp:9, dmg:2, agi:10, spd:7 }, k:0.44, t:'deer', cl:'#c8f0ff', ico:'🍃', d:'Un souffle vivant qui renforce ta magie.' },
  { id:'e_luciole', race:'elem', n:'Luciole d’astre', role:'A', w:8, c:'#fff0a0', pet:{ hp:12, dmg:5, agi:9, spd:8 }, k:0.6, t:'cat', cl:'#ffe070', ico:'✨', d:'Une petite étoile vive qui harcèle l’adversaire.' },
  { id:'g_pierre', race:'golem', n:'Élémentaire de pierre', role:'A', w:12, c:'#9a9a96', pet:{ hp:20, dmg:5, agi:2, spd:3 }, k:0.7, t:'boar', cl:'#9a9a96', ico:'🗿', d:'Un caillou vivant qui cogne.' },
  { id:'g_lave',   race:'golem', n:'Chien de lave',     role:'A', w:5,  c:'#d0602a', pet:{ hp:18, dmg:6, agi:6, spd:6 }, k:0.55, t:'dog', cl:'#d0602a', ico:'🌋', d:'Un chien de magma, rapide et brûlant.' },
  { id:'g_cerf',   race:'golem', n:'Cerf de mousse',    role:'S', w:6,  c:'#6a8a4a', pet:{ hp:16, dmg:2, agi:7, spd:5 }, k:0.5, t:'deer', cl:'#6a8a4a', ico:'🦌', d:'Un cerf couvert de mousse qui te donne de la force.' },
  { id:'g_mur',    race:'golem', n:'Mur de roche',      role:'D', w:0.5, c:'#76766f', pet:{ hp:70, dmg:9, agi:1, spd:2 }, k:0.9, t:'bear', cl:'#76766f', big:true, ico:'⛰️', d:'Une masse de roche qui encaisse tout.' },
  { id:'g_gargouille', race:'golem', n:'Gargouille', role:'A', w:6, c:'#8a8a86', pet:{ hp:26, dmg:7, agi:4, spd:5 }, k:0.72, t:'cat', cl:'#6a6a66', ico:'🦇', d:'Une statue vivante qui fond sur l’adversaire.' },
];
// noms propres des formes évoluées des compagnons de race (Attaque : chass / harc · Défense : remp / belier · Soutien : soign / meneur), comme PFNAME des animaux ; sans effet sur l'équilibre
Object.assign(PFNAME, {
  r_drone:['Drone traqueur', 'Drone essaim'], r_drone2:['Drone cuirassé', 'Drone faucheur'], r_bouclier:['Drone rempart', 'Drone bélier'], r_leurre:['Drone médic', 'Drone chef d’escadre'], r_arai:['Araignée traqueuse', 'Araignée essaim'], r_char:['Char rempart', 'Char bélier'],
  s_corbeau:['Corbeau charognard', 'Corbeau des tombes'], o_warg:['Warg alpha', 'Warg sanguinaire'], g_gargouille:['Gargouille de garde', 'Gargouille de lave'], e_luciole:['Luciole radieuse', 'Luciole nova'],
  s_chien:['Molosse d’os', 'Lévrier d’os'], s_chien2:['Loup des tombes', 'Loup hurlant'], s_garde:['Sanglier d’os blindé', 'Sanglier broyeur'], s_chat:['Chat veilleur', 'Chat maudit'],
  o_loup:['Loup chasseur', 'Loup des steppes'], o_sanglier:['Sanglier cuirassé', 'Sanglier charognard'], o_squig:['Squig soigneur', 'Squig enragé'], o_ogre:['Ogre rempart', 'Ogre briseur'],
  e_feufollet:['Feu follet ardent', 'Feu follet vif'], e_foudre:['Loup d’orage', 'Loup d’éclairs'], e_ondine:['Ondine de brume', 'Ondine du torrent'], e_sylphe:['Sylphe guérisseur', 'Sylphe des vents'],
  g_pierre:['Éclat rageur', 'Éclat vif'], g_lave:['Chien de braise', 'Chien volcanique'], g_cerf:['Cerf guérisseur', 'Cerf meneur'], g_mur:['Muraille de roche', 'Mur éboulé']
});
const PBEH = { r_leurre:'biche', s_chat:'biche', o_squig:'biche', g_cerf:'biche', e_sylphe:'biche' }; // soutien qui se comporte comme la biche (bonus de force)
for (const r of RPETS) { SK[r.id] = { n:r.n, k:r.race === 'robot' ? 'Drone' : 'Compagnon', w:r.w, c:r.c, pet:r.pet, race:r.race, d:r.d }; PETROLE[r.id] = r.role; if (r.big) BIGP.add(r.id); UPG[r.id] = [1, 2, 3]; ICO[r.id] = r.ico; }
for (const r of RSP) {
  if (r.once) ONCE.push(r.id);
  SK[r.id] = { n:r.n, k:'Technique', w:r.w, c:r.col, race:r.race, d:r.d };
  FUSD[r.id] = r; UPG[r.id] = SPM; ICO[r.id] = r.ico; ACT.push(r.id); SPELL1.push(r.id); SQS.add(r.id); /* 19/12 (audit toutes races) : rareté par exemplaire aussi pour les sorts/techniques exclusifs de race */
}
// ultimes exclusifs de race : même mécanique qu'un ultime existant (eng), mais nom, couleur et puissance propres à la race
const RULT = [
  { id:'u_surcharge', race:'robot',     n:'Surcharge du réacteur', ico:'⚛️', eng:'u_jugement', c:'#7fe3ff', w:2, d:'Le réacteur explose en un arc électrique : gros dégâts et l’adversaire est étourdi.' },
  { id:'u_macabre',   race:'squelette', n:'Danse macabre',         ico:'☠️', eng:'u_sang',     c:'#c8b8ff', w:2, d:'Les os frappent à l’unisson : un coup immense qui te rend toute la vie qu’il inflige.' },
  { id:'u_waaagh',    race:'orc',       n:'WAAAGH !',              ico:'👹', eng:'u_fureur',   c:'#ff7a3c', w:2, d:'Le cri de guerre : 6 tours de dégâts +60 % et de vol de vie.' },
  { id:'u_seisme',    race:'golem',     n:'Séisme',                ico:'🌋', eng:'u_titan',    c:'#b08a5a', w:2, d:'Le sol se fend sous le poing du colosse : un coup colossal, jamais esquivé ni paré, toujours critique, étourdit souvent.' },
  { id:'u_supernova', race:'elem',      n:'Supernova',             ico:'💫', eng:'u_pluie',    c:'#ffd0ff', w:2, d:'L’esprit se consume en lumière : gros dégâts de magie et brûlure.' },
  { id:'u_blindage',  race:'robot',     n:'Blindage intégral',     ico:'🛡️', eng:'u_mur',      c:'#9fb4c8', w:2, d:'Les plaques se verrouillent : pendant 2 tours, tu subis 40 % de dégâts en moins.' },
  { id:'u_orbitale',  race:'robot',     n:'Salve orbitale',        ico:'🛰️', eng:'u_tempete',  c:'#7fd0ff', w:1.5, d:'Le satellite ouvre le feu : 4 tirs enchaînés à toute vitesse.' },
  { id:'u_linceul',   race:'squelette', n:'Linceul glacé',         ico:'🥶', eng:'u_zero',     c:'#a8e8ff', w:2, d:'Un froid de tombeau : dégâts de givre et l’adversaire est gelé.' },
  { id:'u_legion',    race:'squelette', n:'Légion d’os',           ico:'🦴', eng:'u_tempete',  c:'#e8e0c8', w:1.5, d:'Une armée d’os surgit du sol : 5 coups enchaînés à toute vitesse.' },
  { id:'u_charge',    race:'orc',       n:'Charge dévastatrice',   ico:'🐗', eng:'u_titan',    c:'#d9733c', w:2, d:'L’orc fonce tête baissée : un coup colossal, jamais esquivé ni paré, toujours critique, étourdit souvent.' },
  { id:'u_tourbillon',race:'orc',       n:'Hache tourbillon',      ico:'🪓', eng:'u_tempete',  c:'#c9c4b8', w:1.5, d:'Il tourne sur lui-même : 5 coups enchaînés à toute vitesse.' },
  { id:'u_granit',    race:'golem',     n:'Peau de granit',        ico:'🪨', eng:'u_mur',      c:'#9a9a96', w:2, d:'La pierre se durcit : pendant 2 tours, tu subis 40 % de dégâts en moins.' },
  { id:'u_eruption',  race:'golem',     n:'Éruption',              ico:'🌋', eng:'u_pluie',    c:'#ff8a3a', w:1.5, d:'Le magma jaillit du sol : gros dégâts et brûlure.' },
  { id:'u_ether',     race:'elem',      n:'Tempête d’éther',       ico:'🌩️', eng:'u_jugement', c:'#d0b8ff', w:2, d:'Un éclair pur : gros dégâts de magie et l’adversaire est étourdi.' },
  { id:'u_astral',    race:'elem',      n:'Zéro astral',           ico:'❄️', eng:'u_zero',     c:'#b8e8ff', w:1.5, d:'Le froid du vide : dégâts de givre et l’adversaire est gelé.' },
  { id:'u_stellaire', race:'elem',      n:'Renaissance stellaire', ico:'🌟', eng:'u_phenix',   c:'#ffe0a0', w:1.5, d:'L’esprit se régénère en lumière : tu te soignes de 14 % de ta vie et tu embrases l’adversaire.' }
];
for (const r of RULT) { SK[r.id] = { n:r.n, k:'Ultime', ult:true, w:r.w, c:r.c, race:r.race, eng:r.eng, d:r.d }; UPG[r.id] = [1, 1.25, 1.5]; ICO[r.id] = r.ico; ULTIDS.push(r.id); IDS.push(r.id); }
// ultimes de donjon supplémentaires : 2 par rareté et par classe (les ultimes existants complètent les rangs Rare, Épique et Légendaire). Même mécanique qu'un ultime de base (eng), puissance selon la rareté.
const ULTPM = [1.3, 1.4, 1.5, 1.6, 1.75]; // 16/12 : ultimes de l'Abîme jamais en dessous d'un ultime de base (avant : commun ×0,6, ⚡ −10 à −40 face à l'Éclair du jugement) // puissance par rareté (les ultimes d'origine restent à ×1)
const RULT2 = [
  // humain
  { id:'u_h_poing',   race:'humain', rar:0, n:'Coup franc',  ico:'💥', eng:'u_titan',    c:'#d8b88a', d:'Un grand coup de ton arme (ou de tes poings sans arme) : jamais esquivé ni paré, toujours critique, étourdit souvent.' },
  { id:'u_h_rafale',  race:'humain', rar:0, n:'Rafale de coups',      ico:'🥊', eng:'u_tempete',  c:'#c9d6e0', d:'5 coups enchaînés à toute vitesse.' },
  { id:'u_h_foudre',  race:'humain', rar:1, n:'Décharge d’énergie',   ico:'⚡', eng:'u_jugement', c:'#ffe98a', d:'Une décharge qui étourdit l’adversaire.' },
  { id:'u_h_braise',  race:'humain', rar:1, n:'Boule incandescente',  ico:'🔥', eng:'u_pluie',    c:'#ff9a5a', d:'Une masse de feu s’abat sur l’adversaire : dégâts et brûlure.' },
  { id:'u_h_apoc',    race:'humain', rar:4, n:'Apocalypse',           ico:'☄️', eng:'u_pluie',    c:'#ff5a2a', d:'Le ciel entier s’embrase : dégâts énormes et brûlure.' },
  // robot
  { id:'u_r_calib',   race:'robot', rar:0, n:'Tir de calibrage',      ico:'🔫', eng:'u_tempete',  c:'#b8c8d8', d:'4 tirs enchaînés à toute vitesse.' },
  { id:'u_r_sonde',   race:'robot', rar:0, n:'Choc de sonde',         ico:'🔩', eng:'u_titan',    c:'#a8b4c0', d:'Un impact mécanique : jamais esquivé ni paré, toujours critique, étourdit souvent.' },
  { id:'u_r_statique',race:'robot', rar:1, n:'Décharge statique',     ico:'🔌', eng:'u_jugement', c:'#9fe8ff', d:'Une décharge électrique qui étourdit l’adversaire.' },
  { id:'u_r_cryo',    race:'robot', rar:1, n:'Jet cryogénique',       ico:'🧊', eng:'u_zero',     c:'#9fdcff', d:'Un jet d’azote : dégâts de givre et l’adversaire est gelé.' },
  { id:'u_r_marteau', race:'robot', rar:2, n:'Marteau hydraulique',   ico:'🔨', eng:'u_titan',    c:'#8fa8c0', d:'Un coup écrasant : jamais esquivé ni paré, toujours critique, étourdit souvent.' },
  { id:'u_r_missile', race:'robot', rar:2, n:'Missiles à tête chercheuse', ico:'🚀', eng:'u_pluie', c:'#ff9a6a', d:'Une volée de missiles : dégâts et brûlure.' },
  { id:'u_r_armag',   race:'robot', rar:4, n:'Protocole Armageddon',  ico:'☢️', eng:'u_pluie',    c:'#ff5a3a', d:'Tous les systèmes d’armes tirent : dégâts énormes et brûlure.' },
  { id:'u_r_fusion',  race:'robot', rar:4, n:'Cœur de fusion',        ico:'🔆', eng:'u_phenix',   c:'#ffd27a', d:'Le réacteur te régénère largement et embrase l’adversaire.' },
  // squelette
  { id:'u_s_os',      race:'squelette', rar:0, n:'Coup d’os',         ico:'🦴', eng:'u_titan',    c:'#e8e0c8', d:'Un coup sec de tibia : jamais esquivé ni paré, toujours critique, étourdit souvent.' },
  { id:'u_s_cliquet', race:'squelette', rar:0, n:'Cliquetis furieux', ico:'💀', eng:'u_tempete',  c:'#d8d0b8', d:'5 coups d’os enchaînés à toute vitesse.' },
  { id:'u_s_froid',   race:'squelette', rar:1, n:'Froid d’outre-tombe', ico:'🥶', eng:'u_zero',   c:'#a8e0ff', d:'Un souffle glacé : dégâts de givre et l’adversaire est gelé.' },
  { id:'u_s_follet',  race:'squelette', rar:1, n:'Feu follet',        ico:'👻', eng:'u_pluie',    c:'#9fffd0', d:'Des flammes spectrales : dégâts et brûlure.' },
  { id:'u_s_faux',    race:'squelette', rar:2, n:'Faux du trépas',    ico:'⚰️', eng:'u_titan',    c:'#c8b8ff', d:'Un fauchage mortel : jamais esquivé ni paré, toujours critique, étourdit souvent.' },
  { id:'u_s_etreinte',race:'squelette', rar:2, n:'Étreinte spectrale',ico:'🫂', eng:'u_sang',     c:'#b8a0ff', d:'Un coup qui te rend toute la vie qu’il inflige.' },
  { id:'u_s_damnes',  race:'squelette', rar:4, n:'Appel des damnés',  ico:'👹', eng:'u_tempete',  c:'#b070ff', d:'Les damnés surgissent : 5 coups enchaînés d’une violence rare.' },
  { id:'u_s_resu',    race:'squelette', rar:4, n:'Résurrection impie',ico:'🕯️', eng:'u_phenix',   c:'#d8b0ff', d:'Les os se ressoudent : tu te soignes largement et tu embrases l’adversaire.' },
  // orc
  { id:'u_o_gourdin', race:'orc', rar:0, n:'Coup de gourdin',         ico:'🏏', eng:'u_titan',    c:'#c89a5a', d:'Un énorme coup de gourdin : jamais esquivé ni paré, toujours critique, étourdit souvent.' },
  { id:'u_o_jet',     race:'orc', rar:0, n:'Jets de haches',          ico:'🪓', eng:'u_tempete',  c:'#c0c0b0', d:'4 haches lancées à toute vitesse.' },
  { id:'u_o_bagarre', race:'orc', rar:1, n:'Bagarre de taverne',      ico:'🍺', eng:'u_tempete',  c:'#e0a050', d:'Tout le monde cogne : 5 coups enchaînés.' },
  { id:'u_o_totem',   race:'orc', rar:1, n:'Totem de braise',         ico:'🗿', eng:'u_pluie',    c:'#ff8a3a', d:'Le totem crache le feu : dégâts et brûlure.' },
  { id:'u_o_berserk', race:'orc', rar:2, n:'Berserk',                 ico:'😡', eng:'u_fureur',   c:'#ff4a3a', d:'6 tours : dégâts +60 % et vol de vie.' },
  { id:'u_o_boucliers',race:'orc',rar:2, n:'Mur de boucliers',        ico:'🛡️', eng:'u_mur',      c:'#b89a6a', d:'Le clan fait bloc : pendant 2 tours, tu subis 40 % de dégâts en moins.' },
  { id:'u_o_seigneur',race:'orc', rar:4, n:'Seigneur de guerre',      ico:'👑', eng:'u_titan',    c:'#ff7a3c', d:'Le coup du chef : jamais esquivé ni paré, toujours critique, étourdit souvent, et d’une puissance terrible.' },
  { id:'u_o_haches',  race:'orc', rar:4, n:'Tempête de haches',       ico:'⚔️', eng:'u_tempete',  c:'#ffb060', d:'Un ouragan de haches : 5 coups enchaînés, plus puissants.' },
  // golem
  { id:'u_g_poing',   race:'golem', rar:0, n:'Poing de pierre',       ico:'🪨', eng:'u_titan',    c:'#a89a8a', d:'Un coup de roc : jamais esquivé ni paré, toujours critique, étourdit souvent.' },
  { id:'u_g_eboulis', race:'golem', rar:0, n:'Éboulis',               ico:'⛰️', eng:'u_tempete',  c:'#9a948a', d:'Une pluie de cailloux : 5 coups enchaînés.' },
  { id:'u_g_lave',    race:'golem', rar:1, n:'Coulée de lave',        ico:'🌋', eng:'u_pluie',    c:'#ff8a4a', d:'La lave jaillit : dégâts et brûlure.' },
  { id:'u_g_gel',     race:'golem', rar:1, n:'Gel de roche',          ico:'🧊', eng:'u_zero',     c:'#a8d0e0', d:'La pierre givre : dégâts de froid et l’adversaire est gelé.' },
  { id:'u_g_cristal', race:'golem', rar:2, n:'Carapace de cristal',   ico:'💎', eng:'u_mur',      c:'#9fe0ff', d:'Une carapace de cristal : pendant 2 tours, tu subis 40 % de dégâts en moins.' },
  { id:'u_g_ecrase',  race:'golem', rar:2, n:'Écrasement',            ico:'🗻', eng:'u_sang',     c:'#8a7a6a', d:'Un coup écrasant qui te rend toute la vie qu’il inflige.' },
  { id:'u_g_montagne',race:'golem', rar:4, n:'Montagne vivante',      ico:'🏔️', eng:'u_mur',      c:'#b8b8b0', d:'Tu deviens montagne : pendant 2 à 3 tours, tu subis 40 % de dégâts en moins.' },
  { id:'u_g_cata',    race:'golem', rar:4, n:'Cataclysme tellurique', ico:'🌍', eng:'u_pluie',    c:'#ff6a2a', d:'La terre s’ouvre : dégâts énormes et brûlure.' },
  // élémentaire
  { id:'u_e_etincelle',race:'elem', rar:0, n:'Étincelle',             ico:'✨', eng:'u_jugement', c:'#fff0a0', d:'Une étincelle qui étourdit l’adversaire.' },
  { id:'u_e_souffle', race:'elem', rar:0, n:'Souffle glacé',          ico:'🌬️', eng:'u_zero',     c:'#c8ecff', d:'Un souffle de givre : l’adversaire est gelé.' },
  { id:'u_e_braise',  race:'elem', rar:1, n:'Braise astrale',         ico:'🔥', eng:'u_pluie',    c:'#ffb070', d:'Une braise venue des étoiles : dégâts et brûlure.' },
  { id:'u_e_lumiere', race:'elem', rar:1, n:'Lumière apaisante',      ico:'🌤️', eng:'u_phenix',   c:'#fff0c0', d:'Tu te soignes et tu embrases l’adversaire.' },
  { id:'u_e_globulaire',race:'elem',rar:2,n:'Foudre globulaire',      ico:'🔮', eng:'u_jugement', c:'#d8c0ff', d:'Une sphère de foudre qui étourdit l’adversaire.' },
  { id:'u_e_comete',  race:'elem', rar:2, n:'Comète',                 ico:'☄️', eng:'u_pluie',    c:'#ffc0a0', d:'Une comète s’écrase : dégâts et brûlure.' },
  { id:'u_e_bigbang', race:'elem', rar:4, n:'Big bang',               ico:'💥', eng:'u_pluie',    c:'#ffe0ff', d:'Tout commence par une explosion : dégâts énormes et brûlure.' },
  { id:'u_e_trou',    race:'elem', rar:4, n:'Trou noir',              ico:'🕳️', eng:'u_sang',     c:'#8a60d0', d:'Un coup qui aspire tout et te rend toute la vie qu’il inflige.' }
];
const ENGD = { u_titan:'jamais esquivé ni paré, toujours critique, étourdit souvent.', u_tempete:'5 coups enchaînés à toute vitesse.', u_jugement:'l’adversaire est étourdi.', u_pluie:'dégâts, brûlure, étourdit souvent.', u_zero:'dégâts de givre et l’adversaire est gelé.', u_phenix:'tu te soignes et tu embrases l’adversaire.', u_sang:'te rend toute la vie qu’il inflige.', u_mur:'pendant 2 tours, tu subis 40 % de dégâts en moins.', u_fureur:'6 tours : dégâts +60 % et vol de vie.' };
// [id, classe, rareté, nom, icône, mécanique, couleur, phrase d'ambiance]
const RULT3 = [
  ['u_h_uppercut','humain',0,'Uppercut','🤜','u_titan','#d8b88a','Un crochet venu du sol'], ['u_h_jab','humain',0,'Jabs éclairs','👊','u_tempete','#c9d6e0','Une grêle de petits coups secs'],
  ['u_h_nord','humain',1,'Gel du nord','❄️','u_zero','#b8e4ff','Le vent glacé des montagnes'], ['u_h_portee','humain',1,'Foudre portée','🌩️','u_jugement','#ffe98a','Un éclair qui tombe à ta main'],
  ['u_h_celeste','humain',4,'Jugement céleste','⚖️','u_jugement','#fff2a0','Le ciel rend sa sentence'], ['u_h_divine','humain',4,'Renaissance divine','🌅','u_phenix','#ffd890','Une lumière sacrée te relève'],
  ['u_r_verin','robot',0,'Coup de vérin','🦾','u_titan','#a8b4c0','Le piston part à pleine pression'], ['u_r_mitrail','robot',0,'Mitraillette légère','🔫','u_tempete','#b8c8d8','Le canon crache sans s’arrêter'],
  ['u_r_arc','robot',1,'Arc électrique','⚡','u_jugement','#9fe8ff','Un arc saute entre les contacts'], ['u_r_flamme','robot',1,'Lance-flammes','🔥','u_pluie','#ff9a5a','Le réservoir se vide d’un coup'],
  ['u_r_rail','robot',2,'Canon à rail','🛰️','u_titan','#8fa8c0','Un projectile à vitesse folle'], ['u_r_magnet','robot',2,'Bouclier magnétique','🧲','u_mur','#9fb4c8','Le champ se resserre autour de toi'],
  ['u_r_nano','robot',3,'Nanoréparation','🧬','u_phenix','#9fffd0','Des milliers de nanorobots à l’œuvre'],
  ['u_r_singu','robot',4,'Singularité','🌀','u_sang','#8a70e0','Un puits qui aspire tout'], ['u_r_over','robot',4,'Overdrive absolu','🔴','u_fureur','#ff4a4a','Tous les limiteurs sautent'],
  ['u_s_griffes','squelette',0,'Griffes d’os','🦴','u_tempete','#e0d8c0','Des phalanges qui lacèrent'], ['u_s_crane','squelette',0,'Crâne lancé','💀','u_titan','#d8d0b8','Un crâne en boulet de canon'],
  ['u_s_brume','squelette',1,'Brume funèbre','🌫️','u_zero','#b8e0f0','Un brouillard de tombeau'], ['u_s_maled','squelette',1,'Malédiction ardente','🕯️','u_pluie','#ffa060','Une flamme qui ne s’éteint pas'],
  ['u_s_lame','squelette',2,'Lame spectrale','🗡️','u_jugement','#c8b8ff','Une lame venue d’ailleurs'], ['u_s_vampi','squelette',2,'Vampirisme macabre','🧛','u_sang','#b070d0','La vie des vivants t’appelle'],
  ['u_s_banshee','squelette',3,'Cri de banshee','😱','u_jugement','#d0c8ff','Un hurlement à glacer les os'],
  ['u_s_liche','squelette',4,'Roi liche','👑','u_titan','#b8a0ff','Le coup d’un roi des morts'], ['u_s_tombes','squelette',4,'Pluie de tombes','🪦','u_pluie','#c090ff','Le cimetière s’abat du ciel'],
  ['u_o_botte','orc',0,'Coup de botte','🥾','u_titan','#c89a5a','Un coup de pied bien placé'], ['u_o_cailloux','orc',0,'Volée de cailloux','🪨','u_tempete','#b8a888','Tout ce qui traîne sert de projectile'],
  ['u_o_camp','orc',1,'Feu de camp','🏕️','u_pluie','#ff9a4a','Les braises volent dans tous les sens'], ['u_o_trophee','orc',1,'Trophée sanglant','🦷','u_sang','#d85a4a','Le butin se paie en vie'],
  ['u_o_sanglier','orc',2,'Charge de sanglier','🐗','u_titan','#d9733c','La monture fonce sans freiner'], ['u_o_hachefeu','orc',2,'Hache de feu','🪓','u_pluie','#ff7a3a','Une lame chauffée à blanc'],
  ['u_o_rugir','orc',3,'Rugissement de pierre','🗣️','u_jugement','#e0a060','Un cri à faire trembler les murs'],
  ['u_o_ancest','orc',4,'Fureur ancestrale','🔥','u_fureur','#ff5a3a','La rage de tous les ancêtres'], ['u_o_esprits','orc',4,'Colère des esprits','👁️','u_jugement','#ffb870','Les esprits de la steppe s’éveillent'],
  ['u_g_gravats','golem',0,'Gravats','🧱','u_tempete','#a89a8a','Une pluie de cailloux'], ['u_g_belier','golem',0,'Bélier de roche','🐏','u_titan','#9a8a7a','Une charge de pierre brute'],
  ['u_g_magma','golem',1,'Souffle de magma','🌋','u_pluie','#ff8a4a','Le cœur de la montagne s’ouvre'], ['u_g_mineral','golem',1,'Givre minéral','🧊','u_zero','#a8d0e0','Le froid gagne la roche'],
  ['u_g_granit','golem',2,'Mur de granit','🧱','u_mur','#b8b8b0','Un bloc dressé devant toi'], ['u_g_local','golem',2,'Séisme local','🫨','u_titan','#a8987a','Le sol s’ouvre sous ses pieds'],
  ['u_g_eclat','golem',3,'Éclat de cristal','💎','u_jugement','#b8e8ff','Un cristal qui éclate en lumière'],
  ['u_g_avalanche','golem',4,'Avalanche','🏔️','u_zero','#d8f0ff','Une montagne de neige et de pierre'], ['u_g_titan','golem',4,'Titan de pierre','🗿','u_titan','#c8b8a0','Le colosse se réveille'],
  ['u_e_brise','elem',0,'Brise','🍃','u_tempete','#c8f0d8','Des rafales rapides et tranchantes'], ['u_e_etardente','elem',0,'Étincelle ardente','🎇','u_pluie','#ffc890','Une gerbe d’étincelles brûlantes'],
  ['u_e_aube','elem',1,'Rayon d’aube','🌄','u_jugement','#ffe8a0','La lumière frappe d’un coup'], ['u_e_bruine','elem',1,'Bruine gelée','🌨️','u_zero','#d0ecff','Une pluie fine qui gèle tout'],
  ['u_e_aurore','elem',2,'Aurore','🌈','u_phenix','#ffd8f0','Une lumière qui soigne et qui brûle'], ['u_e_sable','elem',2,'Tempête de sable','🏜️','u_tempete','#e8d098','Le désert se lève'],
  ['u_e_collapse','elem',4,'Supernova effondrée','🌌','u_sang','#9a70e0','L’étoile s’éteint en t’offrant sa force'], ['u_e_eclipse','elem',4,'Éclipse','🌑','u_pluie','#c8a0ff','Le jour s’éteint, tout brûle']
];
for (const [id, race, rar, n, ico, eng, c, fl] of RULT3) RULT2.push({ id, race, rar, n, ico, eng, c, d:`${fl} : ${ENGD[eng]}` });
for (const r of RULT2) if (r.eng === 'u_pluie' && !/étourdi/.test(r.d)) r.d = r.d.replace(/\.$/, '') + ', étourdit souvent.'; // 16/12 : la pluie étourdit (ULTP.pst)
for (const r of RULT2) { SK[r.id] = { n:r.n, k:'Ultime', ult:true, ud:true, rar:r.rar, w:1, c:r.c, race:r.race, eng:r.eng, d:r.d }; UPG[r.id] = [1, 1.25, 1.5].map(x => +(x*ULTPM[r.rar]).toFixed(3)); ICO[r.id] = r.ico; ULTIDS.push(r.id); IDS.push(r.id); }
RPAS.push(
  { id:'s_fauche', race:'squelette', up:[0.35, 0.5, 0.65], n:'Faucheuse', w:10, c:'#c8b8ff', ico:'⚰️', d:'Elle achève : dégâts en hausse contre une cible sous 60 % de vie.' },
  { id:'s_pestil', race:'squelette', up:[0.25, 0.35, 0.45], n:'Pestilence', w:10, c:'#9be15d', ico:'🦠', d:'Les morts adorent les malades : dégâts en hausse contre une cible empoisonnée.' },
  { id:'s_osdur', race:'squelette', up:[0.2, 0.25, 0.3], n:'Os durs', w:10, c:'#e8e0c8', ico:'🛡️', d:'Tant que tes os tiennent (plus de 50 % de vie), tu subis moins de dégâts.' },
  { id:'s_danse', race:'squelette', up:[0.15, 0.2, 0.25], n:'Danse macabre', w:8, c:'#d8c8ff', ico:'💃', d:'Les trois premières actions sont les plus vives : dégâts en hausse.' },
  { id:'o_ecrase', race:'orc', up:[0.15, 0.2, 0.25], n:'Écrasement', w:10, c:'#9be15d', ico:'🦣', d:'Plus c’est gros, plus ça tombe : dégâts en hausse contre un adversaire plus costaud que toi.' },
  { id:'o_peau', race:'orc', up:[0.25, 0.3, 0.35], n:'Peau coriace', w:10, c:'#c8a070', ico:'🛡️', d:'Acculé, l’orc tient bon : moins de dégâts reçus sous 50 % de vie.' },
  { id:'o_charge', race:'orc', up:[0.4, 0.55, 0.7], n:'Charge sauvage', w:8, c:'#ff9a5a', ico:'🐗', d:'Ta toute première action est une charge : gros bonus de dégâts.' },
  { id:'o_massacre', race:'orc', up:[0.5, 0.7, 0.9], n:'Massacre', w:10, c:'#ff6a5a', ico:'🪓', d:'Il flaire le sang : dégâts en hausse contre une cible sous 40 % de vie.' },
  { id:'g_granit', race:'golem', up:[0.15, 0.18, 0.22], n:'Granit', w:10, c:'#b08a5a', ico:'🪨', d:'Du granit pur : tous les dégâts reçus sont réduits.' },
  { id:'g_inertie', race:'golem', up:[0.12, 0.16, 0.2], n:'Inertie', w:10, c:'#c8b090', ico:'⏳', d:'Lent à démarrer, impossible à arrêter : dégâts en hausse à partir de la 4ᵉ action.' },
  { id:'g_cristal', race:'golem', up:[0.2, 0.25, 0.3], n:'Éclat de cristal', w:10, c:'#9fe3ff', ico:'💎', d:'Cristal intact : dégâts en hausse tant que tu as plus de 60 % de vie.' },
  { id:'g_racine', race:'golem', up:[0.3, 0.35, 0.4], n:'Racines', w:8, c:'#7fbf6a', ico:'🌿', d:'Bien planté : moins de dégâts reçus au-dessus de 80 % de vie.' },
  { id:'e_reso', race:'elem', up:[0.2, 0.25, 0.3], n:'Résonance', w:10, c:'#d9b8ff', ico:'🔔', d:'Les éléments se répondent : dégâts en hausse contre une cible brûlée, gelée ou empoisonnée.' },
  { id:'e_halo', race:'elem', up:[0.25, 0.3, 0.35], n:'Halo', w:10, c:'#b8e8ff', ico:'🌟', d:'Blessé, l’esprit s’auréole : moins de dégâts reçus sous 50 % de vie.' },
  { id:'e_eclat', race:'elem', up:[0.25, 0.35, 0.45], n:'Premier éclat', w:8, c:'#ffe08a', ico:'✨', d:'Ton premier geste est un éclat pur : gros bonus de dégâts sur la 1ʳᵉ action.' },
  { id:'e_equi', race:'elem', up:[0.15, 0.2, 0.25], n:'Équilibre', w:10, c:'#9fe3ff', ico:'⚖️', d:'Tu rattrapes l’adversaire : dégâts en hausse quand il a plus de vie (en %) que toi.' },
);
for (const r of RPAS) { SK[r.id] = { n:r.n, k:'Passif', w:r.w, c:r.c, race:r.race, d:r.d }; if (r.alias) SK[r.id].alias = r.alias; UPG[r.id] = r.alias ? UPG[r.alias] : r.up; ICO[r.id] = r.ico; }
for (const r of RPAS) if (!r.alias) SQS.add(r.id); /* 18/12 : les passifs exclusifs de race ont une rareté PAR EXEMPLAIRE (b.sq), comme les sorts : offre tirée selon le niveau, cartes « amélioration de rareté » */
for (const r of FUSR) if (r.race) SK[r.id].race = r.race;
/* 20/12 : CARTES DE CLASSE SOLO (prototype Tank) : débloquées par le NIVEAU DE CLASSE du compte (expéditions / Traversée), proposées ensuite dans les montées de niveau des cogneurs de l'écurie (jamais aux adversaires), hors du tirage général (pas dans IDS). Rareté PAR EXEMPLAIRE (b.sq) : le niveau de classe plafonne la rareté proposable (CLSOLO.cap : [niveau de classe, rareté max]), la courbe du niveau du cogneur reste en plus. CLS_P = chance qu'une offre en contienne une. */
const CAPQ = [[5, 1], [7, 2], [9, 3], [10, 4]], CLSOLO = { posture:{ cls:'tank', lv:5, cap:CAPQ }, premsec:{ cls:'heal', lv:5, cap:CAPQ }, cmarque:{ cls:'melee', lv:5, cap:CAPQ }, repli:{ cls:'dist', lv:5, cap:CAPQ }, concentr:{ cls:'mage', lv:5, cap:CAPQ }, venin:{ cls:'pois', lv:5, cap:CAPQ } }, CLS_P = 0.3, ARCH_P = 0.6, POSTK = { n:2, t:3 }, CLSK = { mk:2, ven:0.25, cd:2, rd:0.08 }; /* CLSK : cartes de classe solo — Marque : 1 coup sur mk ; Venin : +ven de poison par application ; Concentration : chance sans recharge = cd × valeur */ /* Posture de défi : tous les n coups encaissés, l'attaquant frappe moins fort pendant t actions */
SK.posture = { n:'Posture de défi', k:'Passif', w:0, rar:0, c:'#f2b33d', cls:'tank', d:'Tous les 2 coups encaissés, l’adversaire hésite : il frappe moins fort pendant 3 actions. Classe Tank.' }; UPG.posture = [0.3, 0.35, 0.4]; ICO.posture = '🧱'; PASSK.posture = 'prob'; SQS.add('posture');
/* 20/12 : les 5 autres cartes de classe SOLO (une par classe), mêmes règles que Posture de défi */
const CLSD = [
  ['premsec', 'Premiers secours', '🩹', 'heal', [0.12, 0.16, 0.2], 'Sous 50 % de vie, tu te soignes et tu te libères des états néfastes. Recharge : 6 actions. Classe Soigneur.'],
  ['cmarque', 'Marque du chasseur', '📍', 'melee', [0.5, 0.6, 0.7], 'Un coup d’arme sur 2 marque la cible : elle subit plus de dégâts pendant 2 actions. Classe Mêlée.'],
  ['repli', 'Tir de repli', '💨', 'dist', [0.5, 0.65, 0.8], 'Tu esquives plus souvent, et ton prochain coup fait plus de dégâts après une esquive. Classe Distance.'],
  ['concentr', 'Concentration arcanique', '🧿', 'mage', [0.12, 0.16, 0.2], 'Tes sorts sont plus puissants, et parfois un sort lancé n’a pas de recharge. Classe Mage.'],
  ['venin', 'Venin cumulé', '🐍', 'pois', [0.4, 0.5, 0.6], 'Tes coups d’arme peuvent empoisonner, et chaque empoisonnement renforce le suivant (4 au plus). Classe Empoisonneur.']
];
for (const [id, n, ico, cls, up, d] of CLSD) { SK[id] = { n, k:'Passif', w:0, rar:0, c:'#f2b33d', cls, d }; UPG[id] = up; ICO[id] = ico; PASSK[id] = 'prob'; SQS.add(id); }

/* 21/12 : ARCHÉTYPES DE STYLE (refonte « un style = un ensemble de cartes qui jouent ensemble ») : ARCH[« classe:style »] = { race, n, d, cards:[[id, niveau de classe requis, niveau de style requis]], syn:[cartes déjà dans le jeu qui s'y emboîtent] }. Les cartes gardées ici ne tombent pas au tirage général : elles sont DÉBLOQUÉES par la Traversée (niveau de classe du compte, niveau de style du cogneur) puis proposées aux doubles de ce style (expOffs) et, une fois le niveau de classe atteint, aux cogneurs de l'écurie de la race (levelChoices). */
for (const [id, n, ico, up, d] of [['pv_dose', 'Double dose', '💉', [0.5, 0.6, 0.7], 'Chaque poison posé ajoute 2 marqueurs ☠️ au lieu d’un : le venin monte deux fois plus vite. Archétype Venin cumulatif.'], ['pv_conc', 'Toxines concentrées', '🧫', [0.22, 0.3, 0.38], 'Chaque marqueur ☠️ sur la cible renforce les dégâts de ton poison. Archétype Venin cumulatif.'], ['pv_goutte', 'Goutte à goutte', '💧', [3, 2, 2], 'Toutes les 3 actions de l’adversaire (puis 2 en montant de niveau), un marqueur ☠️ de plus : le poison s’empile tout seul. Archétype Venin cumulatif.'], ['pv_fest', 'Festin de venin', '🍷', [0.5, 0.7, 0.9], 'Tu récupères une part des dégâts de poison que tu infliges. Archétype Venin cumulatif.']]) { SK[id] = { n, k:'Passif', w:0, rar:({ pv_dose:1, pv_goutte:1, pv_conc:2, pv_fest:2 })[id], c:'#9be15d', arch:'pois:venin', d }; UPG[id] = up; ICO[id] = ico; /* rareté UNIQUE (décision du 21/12 : pas de déclinaison en 5 raretés pour les cartes d'archétype) */ }
for (const [id, n, ico, up, d, r] of [['pm_ranc', 'Rancune', '😈', [0.3, 0.4, 0.5], 'Tes coups font plus de dégâts aux cibles affaiblies ou marquées. Archétype Malédictions.', 1], ['pm_augure', 'Mauvais augure', '🐈\u200d⬛', [0.15, 0.2, 0.25], 'Les adversaires affaiblis ou marqués te font moins de dégâts. Archétype Malédictions.', 2]]) { SK[id] = { n, k:'Passif', w:0, rar:r, c:'#c28ae8', arch:'pois:maudit', d }; UPG[id] = up; ICO[id] = ico; }
for (const [id, n, ico, up, d, r, ar] of [['pv_sang', 'Sang vicié', '🩸', [0.1, 0.14, 0.18], 'Les adversaires empoisonnés te font moins de dégâts. Archétype Venin cumulatif.', 1, 'pois:venin'], ['pv_fragile', 'Cible fragilisée', '🎯', [0.25, 0.35, 0.45], 'Tes coups frappent plus fort une cible qui porte déjà 2 marqueurs ☠️. Archétype Venin cumulatif.', 1, 'pois:venin'], ['pv_acheve', 'Achèvement toxique', '⚰️', [0.3, 0.4, 0.5], 'Tu achèves plus vite une cible empoisonnée déjà affaiblie. Archétype Venin cumulatif.', 2, 'pois:venin'], ['pm_fardeau', 'Fardeau', '⛓️', [0.12, 0.16, 0.2], 'Un adversaire empoisonné ou brûlé te fait moins de dégâts. Archétype Malédictions.', 1, 'pois:maudit'], ['pm_vengeance', 'Vengeance maudite', '👿', [0.25, 0.35, 0.45], 'Plus tu es blessé, plus tes coups font mal. Archétype Malédictions.', 2, 'pois:maudit'], ['ph_sang', 'Chimie du désespoir', '🧬', [0.3, 0.4, 0.5], 'Blessé, tu frappes plus fort une cible empoisonnée. Archétype Alchimiste.', 2, 'pois:chimie']]) { SK[id] = { n, k:'Passif', w:0, rar:r, c:'#9be15d', arch:ar, d }; UPG[id] = up; ICO[id] = ico; }
for (const [id, n, ico, up, d, r, ar] of [["pv_tenace", "Venin tenace", "🧷", [0.2, 0.28, 0.36], "Tes coups frappent plus fort une cible qui porte 3 marqueurs ☠️ ou plus. Archétype Venin cumulatif.", 2, "pois:venin"], ["pv_accout", "Accoutumance", "💉", [0.1, 0.14, 0.18], "Tu subis moins de dégâts tant que tu es toi-même empoisonné. Archétype Venin cumulatif.", 1, "pois:venin"], ["pm_presage", "Funeste présage", "🔮", [0.2, 0.28, 0.36], "Tu frappes plus fort une cible déjà à moitié morte. Archétype Malédictions.", 1, "pois:maudit"], ["pm_haine", "Haine tenace", "💢", [0.3, 0.4, 0.5], "Gros bonus de dégâts contre une cible à la fois affaiblie et marquée. Archétype Malédictions.", 2, "pois:maudit"], ["ph_endurci", "Endurci", "🛡️", [0.1, 0.14, 0.18], "Tu encaisses mieux quand tu es sous la moitié de ta vie. Archétype Alchimiste.", 1, "pois:chimie"], ["ph_dosage", "Dosage précis", "⚖️", [0.25, 0.35, 0.45], "Frappe plus fort une cible empoisonnée tant que tu es en bonne santé. Archétype Alchimiste.", 1, "pois:chimie"], ["ph_labo", "Laboratoire", "🔬", [0.2, 0.28, 0.36], "Tes coups sont renforcés contre une cible empoisonnée ou brûlée. Archétype Alchimiste.", 1, "pois:chimie"]]) { SK[id] = { n, k:'Passif', w:0, rar:r, c:'#9be15d', arch:ar, d }; UPG[id] = up; ICO[id] = ico; }
for (const [id, n, ico, up, d, r, ar] of [["pf_tison", "Tison", "🔥", [0.2, 0.28, 0.36], "Tes coups frappent plus fort une cible qui brûle. Archétype Brasier.", 1, "mage:pyro"], ["pf_cendre", "Cendres chaudes", "🌫️", [0.1, 0.14, 0.18], "Un adversaire qui brûle te fait moins de dégâts. Archétype Brasier.", 1, "mage:pyro"], ["pf_combust", "Combustible", "🪵", [0.3, 0.4, 0.5], "Tu achèves plus vite une cible qui brûle déjà. Archétype Brasier.", 2, "mage:pyro"], ["pf_fureur", "Fureur ardente", "😡", [0.12, 0.16, 0.2], "Tes sorts frappent plus fort quand tu es en forme. Archétype Brasier.", 1, "mage:pyro"], ["pf_eclat", "Éclat de flamme", "🎇", [0.3, 0.4, 0.5], "Gros bonus contre une cible qui brûle et qui est affaiblie. Archétype Brasier.", 2, "mage:pyro"], ["pf_cuirasse", "Cuirasse de braise", "🛡️", [0.1, 0.14, 0.18], "Tu encaisses mieux quand tu es blessé. Archétype Brasier.", 1, "mage:pyro"], ["pc_froid", "Sang-froid", "🧊", [0.1, 0.14, 0.18], "Un adversaire gelé ou affaibli te fait moins de dégâts. Archétype Cryomancien.", 1, "mage:cryo"], ["pc_glacial", "Cœur glacial", "🥶", [0.3, 0.4, 0.5], "Tes coups frappent plus fort une cible gelée. Archétype Cryomancien.", 1, "mage:cryo"], ["pc_statique", "Statique", "⚡", [0.3, 0.4, 0.5], "Tes coups frappent plus fort une cible assommée. Archétype Cryomancien.", 1, "mage:cryo"], ["pc_givrure", "Givrure", "❄️", [0.15, 0.2, 0.25], "Tes coups frappent plus fort une cible affaiblie. Archétype Cryomancien.", 1, "mage:cryo"], ["pc_hiver", "Hiver éternel", "🌨️", [0.15, 0.2, 0.25], "Un adversaire gelé ou assommé te fait moins de dégâts. Archétype Cryomancien.", 2, "mage:cryo"], ["pc_orage", "Surcharge d’orage", "🌩️", [0.25, 0.33, 0.4], "Gros bonus contre une cible immobilisée. Archétype Cryomancien.", 2, "mage:cryo"], ["qa_focus", "Concentration", "🎯", [0.2, 0.28, 0.36], "Tes coups frappent plus fort une cible marquée. Archétype Arcaniste.", 1, "mage:arcan"], ["qa_ecran", "Écran de mana", "🔰", [0.1, 0.14, 0.18], "Un adversaire affaibli te fait moins de dégâts. Archétype Arcaniste.", 1, "mage:arcan"], ["qa_savoir", "Savoir interdit", "📖", [0.15, 0.2, 0.25], "Tu exploites tous les états de la cible. Archétype Arcaniste.", 1, "mage:arcan"], ["qa_sage", "Sagesse", "🦉", [0.08, 0.11, 0.14], "Tu devines les coups d’un adversaire en pleine forme. Archétype Arcaniste.", 1, "mage:arcan"], ["qa_boucle", "Boucle temporelle", "🔁", [0.2, 0.28, 0.36], "Plus tu es blessé, plus tes sorts frappent fort. Archétype Arcaniste.", 2, "mage:arcan"], ["qa_reserve", "Réservoir de mana", "🔋", [0.3, 0.4, 0.5], "Gros bonus contre une cible marquée et diminuée. Archétype Arcaniste.", 2, "mage:arcan"]]) { SK[id] = { n, k:'Passif', w:0, rar:r, c:'#e8a05a', arch:ar, d }; UPG[id] = up; ICO[id] = ico; }
const ARCH = { 'pois:venin':{ race:'humain', cls:'pois', n:'Venin cumulatif', d:'Empile des marqueurs ☠️ sur la cible, les amplifie, puis les fait exploser.', cards:[['sp_crachat', 1, 1], ['sp_nuee', 1, 1], ['sp_spores', 1, 1], ['pv_goutte', 1, 1], ['pv_dose', 1, 1], ['sp_vipere', 1, 1], ['sp_pic', 1, 1], ['pv_sang', 1, 1], ['sp_vivier', 1, 1], ['pv_conc', 1, 1], ['pv_fragile', 1, 1], ['sp_baiser', 1, 1], ['pv_accout', 1, 1], ['sp_catal', 1, 1], ['pv_acheve', 1, 1], ['pv_tenace', 1, 1], ['sp_septic', 1, 1], ['sp_crise', 1, 1], ['pv_fest', 1, 1], ['sp_reine', 1, 1]], syn:['poison', 'sp_dard', 'sp_toxine', 'sp_putref', 'venin', 'c_contagion', 'c_epuise'] }, 'pois:maudit':{ race:'humain', cls:'pois', n:'Malédictions', d:'Affaiblit et marque les adversaires : moins de dégâts reçus, plus de dégâts infligés.', cards:[['sp_hex', 1, 1], ['sp_marque', 1, 1], ['sp_decrep', 1, 1], ['pm_ranc', 1, 1], ['sp_lien', 1, 1], ['sp_silence', 1, 1], ['sp_croix', 1, 1], ['pm_augure', 1, 1], ['sp_peste', 1, 1], ['sp_fletri', 1, 1], ['pm_fardeau', 1, 1], ['sp_epuis', 1, 1], ['sp_hantise', 1, 1], ['sp_terreur', 1, 1], ['pm_presage', 1, 1], ['pm_vengeance', 1, 1], ['sp_sceau', 1, 1], ['pm_haine', 1, 1], ['sp_anatheme', 1, 1], ['sp_roi', 1, 1]], syn:['malediction', 'fleau', 'entrave', 'lenteur', 'poison', 'ombre'] }, 'pois:chimie':{ race:'humain', cls:'pois', n:'Alchimiste', d:'Poisons de zone, gaz et potions : soigne-toi avec le venin.', cards:[['sp_fiole', 1, 1], ['sp_filtre', 1, 1], ['sp_gaz', 1, 1], ['sp_elixir', 1, 1], ['sp_potion', 1, 1], ['sp_acide2', 1, 1], ['sp_brume', 1, 1], ['sp_cuve', 1, 1], ['sp_ether', 1, 1], ['ph_endurci', 1, 1], ['sp_bombe', 1, 1], ['sp_precipite', 1, 1], ['sp_panacee', 1, 1], ['ph_dosage', 1, 1], ['sp_fumi', 1, 1], ['ph_sang', 1, 1], ['ph_labo', 1, 1], ['sp_chaine2', 1, 1], ['sp_nitro', 1, 1], ['sp_grand', 1, 1]], syn:['poison', 'sp_toxine', 'sp_putref', 'bombe', 'c_contagion'] }, 'mage:pyro':{ race:'humain', cls:'mage', n:'Brasier', d:'Empile des marqueurs 🔥 sur la cible, jusqu’à l’Embrasement.', cards:[['sp_etincelle', 1, 1], ['sp_cendres', 1, 1], ['sp_attise', 1, 1], ['sp_gerbe', 1, 1], ['pf_tison', 1, 1], ['sp_four', 1, 1], ['sp_eruption', 1, 1], ['pf_cendre', 1, 1], ['sp_calcine', 1, 1], ['sp_brasero', 1, 1], ['pf_combust', 1, 1], ['sp_flambee', 1, 1], ['sp_mur', 1, 1], ['pf_fureur', 1, 1], ['sp_cautere', 1, 1], ['sp_souffle', 1, 1], ['pf_eclat', 1, 1], ['sp_infernal', 1, 1], ['pf_cuirasse', 1, 1], ['sp_soleil', 1, 1]], syn:['feu', 'pyro', 'sp_lance', 'sp_rideau', 'sp_deflag', 'meteore'] }, 'mage:cryo':{ race:'humain', cls:'mage', n:'Cryomancien', d:'Gèle, ralentit, puis brise : froid et foudre pour immobiliser.', cards:[['sp_givre', 1, 1], ['sp_flocon', 1, 1], ['sp_bise', 1, 1], ['sp_stalac', 1, 1], ['pc_glacial', 1, 1], ['sp_choc', 1, 1], ['sp_gelee', 1, 1], ['pc_froid', 1, 1], ['sp_brisgl', 1, 1], ['sp_blizz', 1, 1], ['pc_statique', 1, 1], ['sp_foudroie', 1, 1], ['sp_arcsgl', 1, 1], ['pc_givrure', 1, 1], ['sp_cristal', 1, 1], ['sp_tempo', 1, 1], ['pc_orage', 1, 1], ['sp_polaire', 1, 1], ['pc_hiver', 1, 1], ['sp_aurore', 1, 1]], syn:['givre', 'sp_pointe', 'sp_linceul', 'sp_eclatpol', 'sp_cage', 'sp_arc', 'sp_chaine', 'sp_orage'] }, 'mage:arcan':{ race:'humain', cls:'mage', n:'Arcaniste', d:'Marque, entrave et vole le temps : l’énergie pure au service du contrôle.', cards:[['sp_trait', 1, 1], ['sp_rayon', 1, 1], ['sp_siphon', 1, 1], ['sp_entrav', 1, 1], ['sp_marq', 1, 1], ['qa_focus', 1, 1], ['sp_onde', 1, 1], ['sp_stase', 1, 1], ['qa_ecran', 1, 1], ['sp_dissip', 1, 1], ['sp_runes', 1, 1], ['qa_savoir', 1, 1], ['sp_surch', 1, 1], ['qa_sage', 1, 1], ['sp_distord', 1, 1], ['sp_eclips2', 1, 1], ['qa_boucle', 1, 1], ['sp_singul', 1, 1], ['qa_reserve', 1, 1], ['sp_apogee', 1, 1]], syn:['arcane', 'sp_dard', 'drain', 'barriere', 'eclipse'] } };
for (const [id, n, ico, up, d, r, ar] of [["pt_pierre", "Bouclier épais", "🛡️", [0.08, 0.11, 0.14], "Ta garde absorbe les coups d’un adversaire en forme. Archétype Rempart.", 1, "tank:rempart"], ["pt_cuir", "Cuir tanné", "🧥", [0.12, 0.16, 0.2], "Tu encaisses mieux quand tu es blessé. Archétype Rempart.", 1, "tank:rempart"], ["pt_prov", "Aguerri", "😤", [0.12, 0.16, 0.2], "Un adversaire diminué te touche moins. Archétype Rempart.", 1, "tank:rempart"], ["pt_contre", "Rancune de fer", "⚔️", [0.12, 0.16, 0.2], "Tu frappes plus fort une cible en forme. Archétype Rempart.", 1, "tank:rempart"], ["pt_ferme", "Pied ferme", "🦶", [0.12, 0.16, 0.2], "Tu frappes plus fort en pleine forme. Archétype Rempart.", 1, "tank:rempart"], ["pt_dernier", "Dernier rempart", "🏰", [0.2, 0.26, 0.32], "Un dernier sursaut de défense. Archétype Rempart.", 2, "tank:rempart"], ["pl_masse", "Masse d’armes", "🏋️", [0.12, 0.16, 0.2], "Tu frappes plus fort une cible en forme. Archétype Garde lourde.", 1, "tank:lourd"], ["pl_armure", "Armure lourde", "🛡️", [0.1, 0.14, 0.18], "Une lourde armure contre un adversaire en forme. Archétype Garde lourde.", 1, "tank:lourd"], ["pl_marque", "Briseur de garde", "🔨", [0.2, 0.28, 0.36], "Tu frappes plus fort une cible marquée. Archétype Garde lourde.", 1, "tank:lourd"], ["pl_inertie", "Inertie", "⚓", [0.12, 0.16, 0.2], "Un adversaire diminué te touche moins. Archétype Garde lourde.", 1, "tank:lourd"], ["pl_resist", "Résistance", "🪨", [0.12, 0.16, 0.2], "Tu encaisses mieux quand tu es blessé. Archétype Garde lourde.", 1, "tank:lourd"], ["pl_ecras", "Écrasement", "💥", [0.3, 0.4, 0.5], "Gros bonus contre une cible marquée et affaiblie. Archétype Garde lourde.", 2, "tank:lourd"], ["pe_leger", "Pas léger", "🦶", [0.12, 0.16, 0.2], "Un adversaire affaibli te touche moins. Archétype Esquive.", 1, "tank:esq"], ["pe_oeil", "Œil de proie", "👁️", [0.2, 0.28, 0.36], "Tu frappes plus fort une cible marquée. Archétype Esquive.", 1, "tank:esq"], ["pe_vif", "Vif", "💨", [0.1, 0.14, 0.18], "Tu esquives les coups d’un adversaire en forme. Archétype Esquive.", 1, "tank:esq"], ["pe_acharn", "Contre-pied", "↩️", [0.2, 0.28, 0.36], "Tu achèves les cibles blessées. Archétype Esquive.", 1, "tank:esq"], ["pe_insaisi", "Insaisissable", "👤", [0.14, 0.18, 0.22], "Un adversaire diminué ne te touche presque plus. Archétype Esquive.", 2, "tank:esq"], ["pe_maitre", "Maître esquiveur", "🎓", [0.3, 0.4, 0.5], "Gros bonus contre une cible marquée et affaiblie. Archétype Esquive.", 2, "tank:esq"]]) { SK[id] = { n, k:'Passif', w:0, rar:r, c:'#e8a05a', arch:ar, d }; UPG[id] = up; ICO[id] = ico; }
Object.assign(ARCH, { 'tank:rempart':{ race:'humain', cls:'tank', n:'Rempart', d:'Bouclier levé : affaiblit, encaisse et se soigne en rendant les coups.', cards:[['sp_t_coup', 1, 1], ['sp_t_pare', 1, 1], ['sp_t_prov', 1, 1], ['sp_t_mur', 1, 1], ['sp_t_ancre', 1, 1], ['pt_pierre', 1, 1], ['pt_cuir', 1, 1], ['pt_prov', 1, 1], ['pt_contre', 1, 1], ['pt_ferme', 1, 1], ['sp_t_bouscul', 1, 1], ['sp_t_riposte', 1, 1], ['sp_t_ecrase', 1, 1], ['sp_t_stoic', 1, 1], ['sp_t_charge2', 1, 1], ['pt_dernier', 1, 1], ['sp_t_phalange', 1, 1], ['sp_t_inebr', 1, 1], ['sp_t_sentin', 1, 1], ['sp_t_citad', 1, 1]], syn:['pierre','contre','epines','provoc'] }, 'tank:lourd':{ race:'humain', cls:'tank', n:'Garde lourde', d:'L’espadon qui tient la ligne : fend la garde et ne recule pas.', cards:[['sp_t_taille', 1, 1], ['sp_t_balay', 1, 1], ['sp_t_fendre', 1, 1], ['sp_t_garde', 1, 1], ['pl_masse', 1, 1], ['pl_armure', 1, 1], ['pl_marque', 1, 1], ['pl_inertie', 1, 1], ['pl_resist', 1, 1], ['sp_t_poids', 1, 1], ['sp_t_meule', 1, 1], ['sp_t_encaisse', 1, 1], ['sp_t_ebranle', 1, 1], ['sp_t_cuirass', 1, 1], ['sp_t_rempar2', 1, 1], ['pl_ecras', 1, 1], ['sp_t_colosse', 1, 1], ['sp_t_mur2', 1, 1], ['sp_t_forteres', 1, 1], ['sp_t_guerre', 1, 1]], syn:['colosse','second','taillade','estoc'] }, 'tank:esq':{ race:'humain', cls:'tank', n:'Esquive', d:'Insaisissable : prive l’adversaire de ses tours et riposte.', cards:[['sp_t_pique', 1, 1], ['sp_t_elusif', 1, 1], ['sp_t_contre', 1, 1], ['sp_t_feinte2', 1, 1], ['sp_t_vent', 1, 1], ['pe_leger', 1, 1], ['pe_oeil', 1, 1], ['pe_vif', 1, 1], ['pe_acharn', 1, 1], ['sp_t_tourn', 1, 1], ['sp_t_ombre', 1, 1], ['sp_t_taillad', 1, 1], ['sp_t_balise', 1, 1], ['sp_t_lacer', 1, 1], ['pe_insaisi', 1, 1], ['pe_maitre', 1, 1], ['sp_t_fantome', 1, 1], ['sp_t_brume', 1, 1], ['sp_t_mirage', 1, 1], ['sp_t_spectre', 1, 1]], syn:['acro','epines','contre','dague'] } });
for (const [id, n, ico, up, d, r, ar] of [["pg_rage", "Rage froide", "😠", [0.2, 0.28, 0.36], "Plus tu es blessé, plus tu frappes fort. Archétype Fureur.", 1, "melee:brute"], ["pg_peau", "Cuir épais", "🛡️", [0.1, 0.14, 0.18], "Tu encaisses mieux quand tu es blessé. Archétype Fureur.", 1, "melee:brute"], ["pg_sang", "Soif de carnage", "🩸", [0.2, 0.28, 0.36], "Tu frappes plus fort une cible déjà marquée. Archétype Fureur.", 1, "melee:brute"], ["pg_ecrase", "Brute épaisse", "💪", [0.3, 0.4, 0.5], "Gros bonus contre une cible assommée. Archétype Fureur.", 2, "melee:brute"], ["pg_endur", "Dur à cuire", "🧱", [0.12, 0.16, 0.2], "Un adversaire diminué te fait moins mal. Archétype Fureur.", 1, "melee:brute"], ["pg_vorace", "Achèvement", "🦷", [0.25, 0.33, 0.4], "Tu achèves les cibles blessées. Archétype Fureur.", 2, "melee:brute"], ["pb_assomm", "Cogneur", "🔨", [0.25, 0.33, 0.4], "Tu frappes plus fort une cible assommée. Archétype Briseur.", 1, "melee:ecras"], ["pb_cogne", "Marteau-pilon", "🪨", [0.2, 0.28, 0.36], "Tu frappes plus fort une cible marquée. Archétype Briseur.", 1, "melee:ecras"], ["pb_fond", "Démolisseur", "💥", [0.35, 0.45, 0.55], "Énorme bonus sur une cible marquée et assommée. Archétype Briseur.", 2, "melee:ecras"], ["pb_masse", "Garde lourde", "🛡️", [0.12, 0.16, 0.2], "Un adversaire diminué te fait moins mal. Archétype Briseur.", 1, "melee:ecras"], ["pb_bastion", "Bastion de pierre", "🏰", [0.1, 0.14, 0.18], "Tu encaisses mieux quand tu es blessé. Archétype Briseur.", 1, "melee:ecras"], ["pb_lourd", "Poids lourd", "🏋️", [0.12, 0.16, 0.2], "Tu frappes plus fort en pleine forme. Archétype Briseur.", 1, "melee:ecras"], ["pd_agile", "Pas léger", "🦶", [0.12, 0.16, 0.2], "Un adversaire affaibli te touche moins. Archétype Duelliste.", 1, "melee:lames"], ["pd_precis", "Œil de lynx", "👁️", [0.2, 0.28, 0.36], "Tu frappes plus fort une cible marquée. Archétype Duelliste.", 1, "melee:lames"], ["pd_acharn", "Acharnement", "🔥", [0.2, 0.28, 0.36], "Tu poursuis les cibles blessées. Archétype Duelliste.", 1, "melee:lames"], ["pd_elan", "Élan de duelliste", "💨", [0.12, 0.16, 0.2], "Tu frappes plus fort en pleine forme. Archétype Duelliste.", 1, "melee:lames"], ["pd_garde", "Garde fermée", "🤺", [0.08, 0.11, 0.14], "Une bonne garde protège tant que tu es en forme. Archétype Duelliste.", 1, "melee:lames"], ["pd_maitre", "Maîtrise du fer", "🎓", [0.3, 0.4, 0.5], "Gros bonus contre une cible marquée et affaiblie. Archétype Duelliste.", 2, "melee:lames"]]) { SK[id] = { n, k:'Passif', w:0, rar:r, c:'#e8a05a', arch:ar, d }; UPG[id] = up; ICO[id] = ico; }
Object.assign(ARCH, { 'melee:brute':{ race:'humain', cls:'melee', n:'Fureur', d:'Pourfend, saigne et se soigne : plus tu es blessé, plus tu frappes fort.', cards:[['sp_m_entaille', 1, 1], ['sp_m_hurl', 1, 1], ['pg_rage', 1, 1], ['sp_m_saigner', 1, 1], ['sp_m_pourf', 1, 1], ['pg_peau', 1, 1], ['sp_m_ecorch', 1, 1], ['sp_m_tourb', 1, 1], ['pg_sang', 1, 1], ['sp_m_balafre', 1, 1], ['sp_m_crane', 1, 1], ['pg_endur', 1, 1], ['sp_m_rage', 1, 1], ['sp_m_charge', 1, 1], ['pg_ecrase', 1, 1], ['sp_m_boucher', 1, 1], ['sp_m_berserk', 1, 1], ['pg_vorace', 1, 1], ['sp_m_massacre', 1, 1], ['sp_m_titan', 1, 1]], syn:['hargne', 'rage', 'vampire', 'sang', 'fendre'] }, 'melee:ecras':{ race:'humain', cls:'melee', n:'Briseur', d:'Étourdit, fissure et écrase : le marteau qui fait plier.', cards:[['sp_m_coup', 1, 1], ['sp_m_fissure', 1, 1], ['pb_assomm', 1, 1], ['sp_m_secousse', 1, 1], ['sp_m_etourd', 1, 1], ['pb_cogne', 1, 1], ['sp_m_brise', 1, 1], ['sp_m_enclume', 1, 1], ['pb_masse', 1, 1], ['sp_m_seisme', 1, 1], ['sp_m_fracas', 1, 1], ['pb_lourd', 1, 1], ['sp_m_pilon', 1, 1], ['sp_m_demol', 1, 1], ['pb_bastion', 1, 1], ['sp_m_tonnerre', 1, 1], ['sp_m_chute', 1, 1], ['pb_fond', 1, 1], ['sp_m_ecrasm', 1, 1], ['sp_m_dieux', 1, 1]], syn:['fracas', 'briseos', 'stun', 'brise'] }, 'melee:lames':{ race:'humain', cls:'melee', n:'Duelliste', d:'Feintes, marques et bottes : prive l’adversaire de son jeu.', cards:[['sp_m_estoc', 1, 1], ['sp_m_fente', 1, 1], ['pd_precis', 1, 1], ['sp_m_feinte', 1, 1], ['sp_m_cisaille', 1, 1], ['pd_agile', 1, 1], ['sp_m_estafil', 1, 1], ['sp_m_pointe', 1, 1], ['pd_elan', 1, 1], ['sp_m_dansante', 1, 1], ['sp_m_parade', 1, 1], ['pd_acharn', 1, 1], ['sp_m_desarm', 1, 1], ['sp_m_double', 1, 1], ['pd_garde', 1, 1], ['sp_m_maitre', 1, 1], ['sp_m_ombre', 1, 1], ['pd_maitre', 1, 1], ['sp_m_tempete', 1, 1], ['sp_m_secrete', 1, 1]], syn:['taillade', 'aiguise', 'coupbas', 'acro', 'feinte'] } });
/* 21/12 : DÉBLOCAGE PAR NIVEAU DE CLASSE (modèle Slay the Spire : la moitié du pool dès le niveau 1 (30 sur 60), le reste réparti sur les niveaux 2 à 10) : l'ordre d'écriture des cartes = ordre de déblocage (base d'abord, pivots/signatures à la fin) ; niveau de style requis = 1 (niv. de classe 1-3), 2 (4-6), 3 (7-9), 4 (10) */
for (const k in ARCH) { const A = ARCH[k]; if (A.cls !== 'pois' && A.cls !== 'mage' && A.cls !== 'melee' && A.cls !== 'tank') continue; const n = A.cards.length, st = Math.ceil(n/2); A.cards.forEach((c, i) => { c[1] = i < st ? 1 : 2 + Math.floor((i - st)*9/Math.max(1, n - st)); c[2] = Math.min(4, 1 + Math.floor((c[1] - 1)/3)); }); }
SQS.delete('sp_nuee'); SQS.delete('sp_catal'); SQS.delete('sp_gerbe'); for (const i of ['sp_vivier', 'sp_baiser', 'sp_lien', 'sp_croix', 'sp_peste', 'sp_hantise', 'sp_sceau', 'sp_filtre', 'sp_acide2', 'sp_brume', 'sp_ether', 'sp_precipite', 'sp_panacee', 'sp_nitro']) SQS.delete(i); for (const i of ['sp_vipere','sp_reine','sp_epuis','sp_terreur','sp_cuve','sp_potion','sp_chaine2']) SQS.delete(i); for (const i of ['sp_fiole','sp_gaz','sp_elixir','sp_bombe','sp_fumi','sp_grand']) SQS.delete(i); for (const i of ['sp_hex','sp_marque','sp_decrep','sp_silence','sp_fletri','sp_anatheme','sp_roi']) SQS.delete(i); for (const i of ['sp_crachat','sp_spores','sp_pic','sp_crise','sp_septic']) SQS.delete(i); SQS.delete('sp_brasero'); for (const a of Object.values(ARCH)) for (const [id] of a.cards) if (SK[id]) SK[id].arch = Object.keys(ARCH).find(k => ARCH[k] === a);
const archOf = c => { const x = String((c && c.__xc) || '').split(':'); return ARCH[x[0] + ':' + x[1]] || null; };
const archUnl = (c, lc, ls) => (!c.__xl || c.__xl >= lc) && (!c.__xsn || c.__xsn >= ls);
/* 21/12 : cartes de classe SOLO de niveaux 3 et 8 (2 par classe, effets de dégâts/défense du moteur RPX) : proposées aux cogneurs de l'écurie comme les cartes de niveau 5 */
const CLS2 = [
  ['c_bastion', 'Bastion', '🏰', 'tank', 3, [0.18, 0.22, 0.26], 'Tant que tu tiens bon (plus de 60 % de vie), tu subis moins de dégâts. Classe Tank.'],
  ['c_murvivant', 'Mur vivant', '🧱', 'tank', 8, [0.35, 0.42, 0.5], 'Acculé, tu deviens un mur : beaucoup moins de dégâts reçus sous 40 % de vie. Classe Tank.'],
  ['c_lumiere', 'Lumière protectrice', '🌟', 'heal', 3, [0.22, 0.28, 0.34], 'Blessé, une lumière te protège : moins de dégâts reçus sous 50 % de vie. Classe Soigneur.'],
  ['c_chatiment', 'Châtiment', '⚖️', 'heal', 8, [0.3, 0.4, 0.5], 'Tu punis les adversaires en pleine forme : dégâts en hausse contre une cible au-dessus de 80 % de vie. Classe Soigneur.'],
  ['c_elan', 'Élan', '🏃', 'melee', 3, [0.15, 0.2, 0.25], 'Plus le combat dure, plus tu cognes : dégâts en hausse dès ta 3ᵉ action. Classe Mêlée.'],
  ['c_boucher', 'Boucher', '🔪', 'melee', 8, [0.3, 0.4, 0.5], 'Tu achèves les blessés : dégâts en hausse contre une cible sous 50 % de vie. Classe Mêlée.'],
  ['c_visee', 'Visée parfaite', '🎯', 'dist', 3, [0.4, 0.55, 0.7], 'Ton premier tir est parfaitement ajusté : gros bonus de dégâts. Classe Distance.'],
  ['c_recul', 'Garde à distance', '↔️', 'dist', 8, [0.3, 0.38, 0.45], 'Tu gardes l’ennemi loin au début : moins de dégâts reçus pendant tes 3 premières actions. Classe Distance.'],
  ['c_afflux', 'Afflux de mana', '🔷', 'mage', 3, [0.18, 0.24, 0.3], 'Tant que tu as plus de 70 % de vie, ta magie déborde : dégâts en hausse. Classe Mage.'],
  ['c_voile', 'Voile de mana', '🛡️', 'mage', 8, [0.22, 0.3, 0.38], 'Un voile de mana te protège au-dessus de 70 % de vie : moins de dégâts reçus. Classe Mage.'],
  ['c_contagion', 'Contagion', '🦠', 'pois', 3, [0.2, 0.28, 0.36], 'Tes coups sont plus durs contre un adversaire empoisonné. Classe Empoisonneur.'],
  ['c_epuise', 'Épuisement', '😮‍💨', 'pois', 8, [0.22, 0.3, 0.38], 'Un adversaire empoisonné frappe moins fort. Classe Empoisonneur.']
];
for (const [id, n, ico, cls, lv, up, d] of CLS2) { SK[id] = { n, k:'Passif', w:0, rar:0, c:'#f2b33d', cls, d }; UPG[id] = up; ICO[id] = ico; PASSK[id] = 'prob'; SQS.add(id); CLSOLO[id] = { cls, lv, cap:CAPQ }; }
const clsCap = id => { const c = CLSOLO[id]; if (!c) return 4; const n = typeof xcxOf === 'function' ? xcxOf(c.cls).n : 1; let q = 0; for (const [l, m] of c.cap) if (n >= l) q = m; return q; };
// ---------- Cartes exclusives des donjons : introuvables ailleurs, avec un bonus de caractéristiques en plus ----------
const STN = { str:'Force', agi:'Agilité', spd:'Vitesse', hp:'Vie', mag:'Magie' };
const DUNX = [
  // Donjon des armes
  { dk:'arme', kind:'w', id:'d_geolier',  n:'Épée du geôlier',        w:40,  col:'#c9d3dc', dmg:6,  tempo:1,    crit:0.06, parry:0.08, bon:{ str:1 }, ico:'🗡️', d:'Équilibrée : +6 % de critiques et +8 % de parade.' },
  { dk:'arme', kind:'w', id:'d_jumelles', n:'Dagues jumelles',        w:14,  col:'#c9d3dc', dmg:4,  tempo:0.7,  crit:0.12, stun:0.06,  bon:{ agi:2 }, ico:'⚔️', d:'Très rapides : +12 % de critiques, 6 % d’étourdir.' },
  { dk:'arme', kind:'w', id:'d_masse',    n:'Masse du bourreau',      w:12,  col:'#b8b0a8', dmg:9,  tempo:1.2,  stun:0.14, pierce:true, bon:{ str:2 }, ico:'🔨', d:'Gros coups impossibles à bloquer, 14 % d’étourdir.' },
  { dk:'arme', kind:'w', id:'d_pique',    n:'Pique de la garde',      w:5,   col:'#cfd8e0', dmg:8,  tempo:1,    reach:true, acc:0.1, crit:0.08, bon:{ spd:2 }, ico:'🔱', d:'Frappe de loin, dure à esquiver (−10 %), +8 % de critiques.' },
  { dk:'arme', kind:'w', id:'d_hache',    n:'Hache du seigneur-démon',w:1.5, col:'#ff7a4a', dmg:12, tempo:1.1,  crit:0.15, pierce:true, bon:{ str:3 }, ico:'🪓', d:'Énormes coups imparables, +15 % de critiques.' },
  { dk:'arme', kind:'w', id:'d_lame',     n:'Lame du roi déchu',      w:0.5, col:'#e8c35a', dmg:10, tempo:0.85, crit:0.2,  stun:0.12, parry:0.1, bon:{ str:2, agi:2 }, ico:'👑', d:'Rapide et royale : +20 % de critiques, 12 % d’étourdir, +10 % de parade.' },
  // Donjon des compétences
  { dk:'comp', kind:'c', id:'d_cotte',    n:'Cotte du geôlier',       w:40,  col:'#f2b33d', alias:'pierre',  bon:{ hp:8 },          ico:'🛡️', d:'Une lourde cotte de mailles : −17 % de dégâts sur tous les coups reçus.' },
  { dk:'comp', kind:'c', id:'d_pas',      n:'Pas feutrés',            w:30,  col:'#f2b33d', alias:'acro',    bon:{ agi:2 },         ico:'👣', d:'Tu glisses entre les coups : +15 % de chance d’esquiver.' },
  { dk:'comp', kind:'c', id:'d_fureur',   n:'Fureur du prisonnier',   w:14,  col:'#ff7a4a', alias:'rage',    bon:{ str:2 },         ico:'⛓️', d:'Sous 40 % de vie, la rage de la cellule explose : dégâts ×1,8.' },
  { dk:'comp', kind:'c', id:'d_garde',    n:'Garde de fer',           w:12,  col:'#f2b33d', alias:'contre',  bon:{ hp:5, str:1 },   ico:'🔗', d:'Chaque coup reçu peut être renvoyé : 45 % de riposte.' },
  { dk:'comp', kind:'c', id:'d_dragon',   n:'Sang de dragon',         w:5,   col:'#ff5a5a', alias:'vampire', bon:{ hp:8 },          ico:'🩸', d:'Tu récupères 30 % des dégâts que tu infliges.' },
  { dk:'comp', kind:'c', id:'d_survivant',n:'Souffle du survivant',   w:1.5, col:'#ffb020', alias:'phenix',  bon:{ hp:10 },         ico:'🕯️', d:'Une fois par combat, tu reviens avec 12 % de vie, mais étourdi un tour.' },
  { dk:'comp', kind:'c', id:'d_conquerant',n:'Marque du conquérant',  w:0.5, col:'#f2b33d', alias:'brise',   bon:{ str:2, spd:2 },  ico:'🏴', d:'Tes coups ne peuvent pas être bloqués, ignorent la Peau de pierre et font 12 % de dégâts en plus.' },
  // Donjon des sorts
  { dk:'sort', kind:'s', id:'d_flamme',   n:'Flamme des cachots',     w:40,  ev:'fire',   fx:'fire', c:13, k:2.3, bn:1,            col:'#ff8a3c', bon:{ mag:1 },          ico:'🔥', d:'Une flamme tenace : dégâts et brûlure.' },
  { dk:'sort', kind:'s', id:'d_givre',    n:'Givre des oubliettes',   w:14,  ev:'ice',    fx:'ice',  c:14, k:2.2, fz:1,            col:'#9fe3ff', bon:{ mag:2 },          ico:'🥶', d:'Le froid des cellules : dégâts, et l’adversaire est gelé.' },
  { dk:'sort', kind:'s', id:'d_venin',    n:'Venin du basilic',       w:12,  ev:'bomb',   fx:'tox',  c:12, k:2.1, tx:1, pets:[4, 8], col:'#9be15d', bon:{ hp:6 },       ico:'🐍', d:'Un crachat de venin : dégâts, poison, et ses animaux souffrent.' },
  { dk:'sort', kind:'s', id:'d_chaine',   n:'Chaîne d’éclairs',       w:5,   ev:'bolt',   fx:'bolt', c:15, k:2.5, sn:0.3,           col:'#ffe66b', bon:{ mag:3 },          ico:'⛓️', d:'Des éclairs enchaînés : gros dégâts, 30 % de chance d’assommer.' },
  { dk:'sort', kind:'s', id:'d_demon',    n:'Souffle du démon',       w:1.5, ev:'meteor', fx:'fire', c:24, k:3.3, bn:1, sn:0.3, once:1, col:'#ff4d2e', bon:{ mag:4 }, ico:'👿', d:'Un souffle infernal : énormes dégâts, brûlure, 30 % d’assommer. Une fois par combat.' },
  { dk:'sort', kind:'s', id:'d_liche',    n:'Sceau du roi liche',     w:0.5, ev:'bolt',   fx:'vamp', c:20, k:2.8, fz:1, lh:0.5, once:1, col:'#c8b8ff', bon:{ mag:3, hp:8 }, ico:'💀', d:'Un sceau mortel : gros dégâts, gel garanti, et tu récupères la moitié des dégâts en vie. Une fois par combat.' },
  // Donjon des animaux
  { dk:'bete', kind:'p', id:'d_molosse',  n:'Molosse des cachots',    w:40,  col:'#b08a5a', role:'A', pet:{ hp:16, dmg:5,  agi:5, spd:6 }, k:0.55, t:'dog',  cl:'#8a6a4a', bon:{ hp:4 },          ico:'🐕', d:'Un gros chien de garde qui mord fort.' },
  { dk:'bete', kind:'p', id:'d_chauve',   n:'Chauve-souris géante',   w:14,  col:'#8a63c8', role:'S', pet:{ hp:9,  dmg:2,  agi:10,spd:8 }, k:0.44, t:'cat',  cl:'#4a3a6a', bon:{ spd:2 }, beh:'biche', ico:'🦇', d:'Elle voltige autour de toi et renforce ta force.' },
  { dk:'bete', kind:'p', id:'d_gargouille',n:'Gargouille',            w:12,  col:'#9a9aa6', role:'D', pet:{ hp:34, dmg:4,  agi:2, spd:3 }, k:0.8,  t:'boar', cl:'#7a7a86', bon:{ hp:8 },          ico:'🗿', d:'Une statue vivante qui encaisse à ta place.' },
  { dk:'bete', kind:'p', id:'d_basilic',  n:'Basilic',                w:5,   col:'#6fbf6a', role:'A', pet:{ hp:22, dmg:8,  agi:6, spd:6 }, k:0.62, t:'wolf', cl:'#4a8a4a', bon:{ str:2 },         ico:'🦎', d:'Un reptile au regard mortel.' },
  { dk:'bete', kind:'p', id:'d_wyverne',  n:'Wyverne',                w:1.5, col:'#d0602a', role:'A', pet:{ hp:30, dmg:10, agi:7, spd:8 }, k:0.7,  t:'wolf', cl:'#a04a3a', bon:{ str:2, spd:1 },  ico:'🐲', d:'Un petit dragon rapide et brûlant.' },
  { dk:'bete', kind:'p', id:'d_cerbere',  n:'Cerbère',                w:0.5, col:'#7a5a5a', role:'D', pet:{ hp:70, dmg:11, agi:3, spd:4 }, k:0.9,  t:'bear', cl:'#3a2a2a', big:true, bon:{ hp:10, str:2 }, ico:'🐺', d:'Le gardien des enfers : il encaisse tout et mord comme trois.' },
];
// Cartes de donjon générées : 3 cartes par rareté, par catégorie et par race (les cartes écrites à la main ci-dessus sont celles de l’humain)
const DUNW = [[40, 34, 30, 32], [18, 14, 11, 12], [8, 5, 3.5, 4], [2.5, 1.6, 1.1, 1.2], [0.8, 0.5, 0.3, 0.4]]; // poids : la rareté est lue sur le poids
const DUNRC = {
  humain:    { ep:['de recrue', 'de vétéran', 'de capitaine', 'de champion', 'de légende'], col:'#c79a63',
    W:[['Glaive', 5, 1, { crit:.05, parry:.05 }], ['Poignard', 2.5, .75, { crit:.08 }], ['Bâton ferré', 3, .9, { parry:.12 }], ['Épieu', 5, 1, { reach:true }], ['Masse', 7, 1.15, { stun:.1 }], ['Cognée', 9, 1.15, { crit:.04 }], ['Martinet', 4, 1, { reach:true, crit:.08, two:true }], ['Chaîne lestée', 6, 1.05, { pierce:true }], ['Harpon', 6, 1, { reach:true, acc:.1 }]],
    S:[['Boule ardente', 'fire', 'fire', { bn:1 }], ['Éclat de givre', 'ice', 'ice', { fz:1 }], ['Nuage nocif', 'bomb', 'tox', { tx:1, pets:[4, 8] }], ['Foudre', 'bolt', 'bolt', { sn:.3 }], ['Tourbillon', 'tornado', 'bolt', { pets:[6, 10], sn:.25 }], ['Brasier', 'fire', 'fire', { bn:1, sn:.15 }]],
    P:{ A:[['Mâtin', 'dog'], ['Loup gris', 'wolf']], D:[['Bélier', 'goat'], ['Verrat', 'boar']], S:[['Matou', 'cat'], ['Faon', 'deer']] }, ic:{ A:'🐕', D:'🐗', S:'🐈' }, bw:['str', 'agi', 'spd'], bc:['hp', 'str', 'agi', 'spd'], bs:['mag', 'hp'], bp:['hp', 'str', 'spd'] },
  robot:     { ep:['de série', 'd’atelier', 'de combat', 'd’élite', 'du prototype'], col:'#7fe3ff',
    W:[['Scie', 3, .7, { crit:.1 }], ['Clé', 5, 1, { parry:.1 }], ['Pince', 8, 1.15, { stun:.18 }], ['Bras-canon', 6, 1.1, { reach:true }], ['Taser', 3, .85, { stun:.15, crit:.05 }], ['Foreuse', 7, 1.1, { pierce:true }], ['Lame vibrante', 5, .9, { crit:.12, acc:.05 }], ['Lance-rail', 7, 1.1, { reach:true, acc:.1 }], ['Pic hydraulique', 9, 1.2, { pierce:true, stun:.05 }]],
    S:[['Ciblage', 'bolt', 'fire', { vl:.35 }], ['Missile', 'bomb', 'fire', { bn:1, pets:[4, 8] }], ['Brouillage', 'bomb', 'bolt', { jam:3, pets:[5, 9] }], ['Arc électrique', 'bolt', 'bolt', { sn:.3 }], ['Plasma', 'bolt', 'fire', { vl:.3, bn:1 }], ['Salve couvrante', 'bomb', 'fire', { pl:2, pets:[4, 8] }]],
    P:{ A:[['Chien mécanique', 'dog'], ['Drone d’assaut', 'wolf']], D:[['Blindé', 'boar'], ['Drone bouclier', 'boar']], S:[['Drone tactique', 'cat'], ['Drone sonde', 'deer']] }, ic:{ A:'🤖', D:'🔰', S:'🎯' }, bw:['str', 'agi', 'mag'], bc:['hp', 'agi', 'mag', 'spd'], bs:['mag', 'hp'], bp:['hp', 'mag', 'spd'], noVamp:1 },
  squelette: { ep:['d’os', 'de crypte', 'de nécromant', 'de l’ossuaire', 'du roi mort'], col:'#e8e0c8',
    W:[['Fémur', 4, .85, { parry:.08 }], ['Sabre', 5, .9, { crit:.12 }], ['Faux', 9, 1.2, { pierce:true }], ['Crâne', 6, 1.1, { stun:.2 }], ['Dague d’os', 2.5, .75, { crit:.1 }], ['Lance d’os', 5, 1, { reach:true }], ['Chaîne', 5, 1, { reach:true, stun:.08 }], ['Hallebarde', 9, 1.15, { reach:true }], ['Épée rouillée', 6, 1, { crit:.06, parry:.06 }]],
    S:[['Éclat spectral', 'ice', 'vamp', { sn:.25 }], ['Malédiction', 'bomb', 'tox', { tx:1, pets:[4, 8] }], ['Hurlement', 'bomb', 'ice', { fz:1 }], ['Étreinte', 'ice', 'vamp', { fz:1 }], ['Peste', 'bomb', 'tox', { tx:1, sn:.2 }], ['Fantôme', 'ice', 'vamp', { sn:.3 }]],
    P:{ A:[['Chien d’os', 'dog'], ['Loup spectral', 'wolf']], D:[['Sanglier d’os', 'boar'], ['Ours d’os', 'bear']], S:[['Chat spectral', 'cat'], ['Chauve-souris', 'cat']] }, ic:{ A:'🦴', D:'⚰️', S:'👻' }, bw:['str', 'agi', 'mag'], bc:['hp', 'agi', 'mag', 'spd'], bs:['mag', 'hp'], bp:['hp', 'mag', 'spd'], noVamp:1 },
  orc:       { ep:['de gobelin', 'de brute', 'de chef', 'de seigneur de guerre', 'du Waaagh'], col:'#8fbf6a',
    W:[['Massue', 8, 1.2, { stun:.12 }], ['Machette', 4, .8, { crit:.1 }], ['Grande hache', 11, 1.25, {}], ['Os de géant', 6, 1.05, { pierce:true }], ['Tomahawk', 5, .9, { crit:.1, reach:true }], ['Gourdin', 7, 1.15, { stun:.1 }], ['Fouet à pointes', 4, 1, { reach:true, crit:.1 }], ['Fendoir', 9, 1.15, { crit:.08 }], ['Cognoir', 7, 1.1, { pierce:true, stun:.05 }]],
    S:[['Rocher', 'meteor', null, { sn:.35 }], ['Rugissement', 'bomb', 'bolt', { sn:.45, pets:[6, 10] }], ['Marmite', 'bomb', 'gas', { tx:1, pets:[3, 6] }], ['Jet de braise', 'fire', 'fire', { bn:1 }], ['Coup de tonnerre', 'bolt', 'bolt', { sn:.35 }], ['Piétinement', 'tornado', 'tox', { sn:.3, pets:[6, 10] }]],
    P:{ A:[['Loup', 'wolf'], ['Hyène', 'dog']], D:[['Sanglier', 'boar'], ['Ogre', 'bear']], S:[['Squig', 'cat'], ['Corbeau', 'cat']] }, ic:{ A:'🐺', D:'🐗', S:'👾' }, bw:['str', 'agi', 'spd'], bc:['hp', 'str', 'agi', 'spd'], bs:['str', 'hp'], bp:['hp', 'str', 'spd'], noVamp:1 },
  golem:     { ep:['de caillou', 'de granit', 'de cristal', 'de magma', 'du titan'], col:'#9a9a96',
    W:[['Bloc', 9, 1.3, { stun:.15 }], ['Pioche', 6, 1, {}], ['Tronc', 8, 1.2, {}], ['Lame', 5, .9, { crit:.2 }], ['Marteau-pilon', 10, 1.3, { stun:.2 }], ['Poing', 7, 1.1, { pierce:true }], ['Pic', 7, 1, { reach:true }], ['Maillet', 8, 1.2, { stun:.12, parry:.05 }], ['Éclat', 4, .8, { crit:.15 }]],
    S:[['Éboulement', 'meteor', null, { sn:.5 }], ['Lierre', 'tornado', 'tox', { fz:1 }], ['Magma', 'fire', 'fire', { bn:1 }], ['Séisme', 'meteor', null, { sn:.4 }], ['Éclats', 'tornado', 'ice', { fz:1, pets:[4, 8] }], ['Cendres', 'fire', 'fire', { bn:1, sn:.15 }]],
    P:{ A:[['Chien de lave', 'dog'], ['Caillou vivant', 'boar']], D:[['Mur de roche', 'bear'], ['Gardien de pierre', 'boar']], S:[['Cerf de mousse', 'deer'], ['Fée des lichens', 'cat']] }, ic:{ A:'🌋', D:'⛰️', S:'🦌' }, bw:['str', 'agi', 'spd'], bc:['hp', 'str', 'agi', 'spd'], bs:['str', 'hp'], bp:['hp', 'str', 'spd'], noVamp:1 },
  elem:      { ep:['de braise', 'de brume', 'd’orage', 'd’aurore', 'd’éther'], col:'#d9b8ff',
    W:[['Baguette', 2, .8, { crit:.1 }], ['Bâton arcanique', 3, .9, { crit:.1 }], ['Sceptre', 4, 1.1, { stun:.2 }], ['Orbe', 3, .9, { parry:.1 }], ['Fouet d’éclairs', 3, .9, { reach:true, crit:.1 }], ['Lance de lumière', 4, 1, { reach:true }], ['Rayon', 3, .85, { pierce:true }], ['Faux d’éther', 5, 1.1, { pierce:true, crit:.05 }], ['Éclat prismatique', 3, .8, { crit:.15, acc:.05 }]],
    S:[['Nova', 'bolt', 'bolt', { sn:.2 }], ['Prisme', 'ice', 'ice', { fz:1 }], ['Braise', 'fire', 'fire', { bn:1 }], ['Tempête', 'tornado', 'bolt', { sn:.3, pets:[5, 9] }], ['Poison astral', 'bomb', 'tox', { tx:1 }], ['Comète', 'meteor', null, { sn:.3 }]],
    P:{ A:[['Feu follet', 'cat'], ['Loup de foudre', 'wolf']], D:[['Ondine', 'boar'], ['Golem d’eau', 'bear']], S:[['Sylphe', 'deer'], ['Esprit follet', 'cat']] }, ic:{ A:'🕯️', D:'💧', S:'🍃' }, bw:['mag', 'agi', 'spd'], bc:['hp', 'mag', 'agi', 'spd'], bs:['mag', 'hp'], bp:['hp', 'mag', 'spd'], noVamp:1, noFist:1 }
};
const DUNPX = ['souffle', 'aiguise', 'hargne', 'pyro', 'vampire']; /* 17/12 : un passif de plus par rareté (variété du Donjon des compétences : 12 effets distincts → 17 chez l'humain) ; les anciens ids ne bougent pas */
const DUNPA = [['pierre', 'acro', 'bouclier'], ['contre', 'premier', 'rage'], ['vampire', 'maitre', 'pyro'], ['premier', 'second', 'sang'], ['phenix', 'brise', 'rage']]; // effets de passif par rareté
const DUNHN = { souffle:'Respiration des cachots', aiguise:'Regard du traqueur', hargne:'Hargne des profondeurs', pierre:'Peau de granit', acro:'Pas de l’ombre', bouclier:'Rempart des profondeurs', contre:'Riposte de l’arène', poings:'Poigne de fer', rage:'Furie des profondeurs', vampire:'Soif des abysses', maitre:'Lame du maître d’armes', pyro:'Cœur de brasier', premier:'Instinct du chasseur', second:'Souffle des catacombes', sang:'Frénésie sanglante', phenix:'Renaissance des cendres', brise:'Fracasse-garde' }; // 16/12 : passifs de donjon humains = noms EXCLUSIFS (avant : le nom du passif ordinaire, la carte semblait la même)
const DUNPN = { souffle:['Souffle', '🌬️'], aiguise:['Œil', '👁️'], hargne:['Hargne', '💪'], pierre:['Peau', '🛡️'], acro:['Esquive', '👣'], bouclier:['Garde', '🔰'], contre:['Riposte', '🔁'], poings:['Poigne', '👊'], rage:['Fureur', '😠'], vampire:['Soif', '🩸'], maitre:['Maîtrise', '🎯'], pyro:['Flamme', '🔥'], premier:['Initiative', '⚡'], second:['Résilience', '💚'], sang:['Frénésie', '💢'], phenix:['Renaissance', '🕯️'], brise:['Brise-garde', '🏴'] };
const pcs = v => Math.round(v*100) + ' %';
function dunGen(){
  const have = {}; for (const r of DUNX) { r.dr = r.dr || 'humain'; const k = r.dr + r.dk + (r.w >= 30 ? 0 : r.w >= 10 ? 1 : r.w >= 3 ? 2 : r.w >= 1 ? 3 : 4); have[k] = (have[k] || 0) + 1; }
  const out = [], T = [0, 1, 2, 3, 4], bnA = [1, 2, 2, 3, 4];
  const bon = (rc, pool, t, i) => { const o = {}, a = pool[(t + i) % pool.length], b = pool[(t + i + 1) % pool.length], m = x => x === 'hp' ? 4 : 1; o[a] = bnA[t]*m(a); if (t >= 2) o[b] = (o[b] || 0) + [0, 0, 1, 2, 2][t]*m(b); return o; };
  for (const race in DUNRC) {
    const R = DUNRC[race];
    for (const t of T) {
      const need = k => Math.max(0, 3 - (have[race + k + t] || 0)), ep = R.ep[t], nm = n => race === 'humain' ? n : `${n} ${ep}`; // humain : le nom seul (la rareté est dans la pastille, point 19)
      // armes
      for (let i = 0; i < need('arme'); i++) {
        const [n, d0, tp, fl] = R.W[(t*3 + i + (race === 'humain' ? 2 : 0)) % R.W.length], r = { dk:'arme', kind:'w', dr:race, id:`g_${race}_w${t}${i}`, n:nm(n), w:DUNW[t][i], col:R.col, dmg:Math.round(d0*(1 + 0.22*t)), tempo:tp, bon:bon(race, R.bw, t, i), ico:'🗡️' }, ds = [];
        for (const q in fl) { const v = fl[q]; if (v === true) r[q] = true; else r[q] = Math.min(0.45, +(v*(1 + 0.2*t)).toFixed(2)); }
        if (r.crit) ds.push(`+${pcs(r.crit)} de critiques`); if (r.parry) ds.push(`+${pcs(r.parry)} de parade`); if (r.stun) ds.push(`${pcs(r.stun)} d’étourdir`); if (r.pierce) ds.push('coups imparables'); if (r.reach) ds.push('frappe de loin'); if (r.two) ds.push('deux mains'); if (r.acc) ds.push(`adversaire ${pcs(r.acc)} moins à l’aise pour esquiver`);
        r.d = `+${r.dmg} dégâts, ${tempoW(tp)}${ds.length ? ' : ' + ds.join(', ') : ''}.`; r.ico = { '1.3': '🔨' }[tp] || (fl.reach ? '🔱' : fl.pierce ? '🪓' : fl.stun ? '🔨' : fl.crit ? '🗡️' : '⚔️'); out.push(r);
      }
      // passifs
      for (let i = 0, n0 = need('comp'); i < n0 + 1; i++) {
        let al = i < n0 ? DUNPA[t][(i + (race === 'humain' ? 1 : 0)) % 3] : DUNPX[t]; if (R.noVamp && al === 'vampire') al = 'acro'; if (R.noFist && (al === 'poings' || al === 'maitre')) al = 'premier';
        const [nn, ic] = DUNPN[al], r = { dk:'comp', kind:'c', dr:race, id:`g_${race}_c${t}${i}`, n:race === 'humain' ? (DUNHN[al] || SK[al].n) : `${nn} ${ep}`, w:DUNW[t][i], col:'#f2b33d', alias:al, bon:bon(race, R.bc, t, i), ico:ic, d:SK[al].d }; out.push(r);
      }
      // sorts
      for (let i = 0; i < need('sort'); i++) {
        const [nn, ev, fx, fl] = R.S[(t*3 + i + (race === 'humain' ? 1 : 0)) % R.S.length], met = ev === 'meteor', r = { dk:'sort', kind:'s', dr:race, id:`g_${race}_s${t}${i}`, n:nm(nn), w:DUNW[t][i], ev, c:Math.round(12 + 2.5*t + (met ? 8 : 0)), k:+(2.1 + 0.35*t + (met ? 0.9 : 0)).toFixed(2), col:R.col, bon:bon(race, R.bs, t, i), ico:{ fire:'🔥', ice:'❄️', bomb:'💣', bolt:'⚡', tornado:'🌪️', meteor:'☄️' }[ev] }, ds = [];
        if (fx) r.fx = fx; for (const q in fl) r[q] = q === 'sn' ? Math.min(0.6, +(fl[q] + 0.04*t).toFixed(2)) : fl[q]; if (met) r.once = 1; if (r.fz && t < 4) { r.fzp = [0.3, 0.4, 0.6, 0.8][t]; delete r.fz; } 
        if (r.vl) ds.push(`adversaire vulnérable (+${pcs(r.vl)} de dégâts reçus, 2 tours)`); if (r.jam) ds.push(`brouille ses sorts (recharge +${r.jam})`); if (r.pl) ds.push('+1 plaque'); if (r.bn) ds.push('brûlure'); if (r.fz) ds.push('gel garanti'); if (r.fzp) ds.push(`${pcs(r.fzp)} de gel`); if (r.tx) ds.push('poison'); if (r.sn) ds.push(`${pcs(r.sn)} d’assommer`); if (r.pets) ds.push('ses animaux souffrent');
        r.d = `${t >= 3 ? 'Gros' : t >= 1 ? 'Beaux' : 'Petits'} dégâts${ds.length ? ' : ' + ds.join(', ') : ''}.${r.once ? ' Une fois par combat.' : ''}`; out.push(r);
      }
      // compagnons : une attaque, une défense, un soutien
      for (let i = 0; i < need('bete'); i++) {
        const role = 'ADS'[i], [nn, tt] = R.P[role][t % 2], f = 1 + 0.42*t, g = 1 + 0.4*t, B = { A:[12, 4, 6, 6], D:[26, 3, 2, 3], S:[9, 2, 9, 7] }[role], pet = { hp:Math.round(B[0]*f), dmg:Math.round(B[1]*g), agi:Math.min(14, B[2] + (t >= 3 ? 1 : 0)), spd:Math.min(10, B[3] + (t >= 3 ? 1 : 0)) },
          r = { dk:'bete', kind:'p', dr:race, id:`g_${race}_p${t}${i}`, n:nm(nn), w:DUNW[t][i], col:R.col, role, pet, k:{ A:0.58, D:0.8, S:0.46 }[role], t:tt, cl:R.col, bon:bon(race, R.bp, t, i), ico:R.ic[role], d:`${{ A:'Il attaque l’adversaire', D:'Il encaisse des coups à ta place', S:'Il te soutient en combat' }[role]} (${pet.hp} PV).` };
        if (role === 'S') r.beh = 'biche'; if (role === 'D' && t >= 4) r.big = true; out.push(r);
      }
    }
  }
  DUNX.push(...out);
}
dunGen();

// Passifs de donjon qui renforcent toute une catégorie (armes, sorts, animaux) : 3 par rareté et par race, sans bonus de carte à eux seuls
const DUNBN = { arme:{ humain:['Maîtrise des armes', 'Aiguisage', 'Posture de duelliste'], robot:['Calibrage', 'Servomoteurs', 'Module de frappe'], squelette:['Os renforcés', 'Lame maudite', 'Danse macabre'], orc:['Rage guerrière', 'Cris de bataille', 'Brutalité'], golem:['Poings de pierre', 'Masse brute', 'Roc en fusion'], elem:['Lame d’éther', 'Frappe astrale', 'Aura tranchante'] },
  sort:{ humain:['Puissance arcanique', 'Concentration', 'Grimoire annoté'], robot:['Surcharge', 'Condensateur', 'Noyau plasma'], squelette:['Savoir interdit', 'Rituel noir', 'Murmures des morts'], orc:['Chamanisme', 'Totem de feu', 'Transe guerrière'], golem:['Veines de magma', 'Cœur de cristal', 'Écho de la roche'], elem:['Harmonie élémentaire', 'Canalisation', 'Résonance'] },
  equip:{ humain:['Forge du maître', 'Ajustage', 'Panoplie sur mesure'], robot:['Alliage renforcé', 'Soudure fine', 'Châssis modulaire'], squelette:['Os polis', 'Ossuaire parfait', 'Reliques assorties'], orc:['Forge de guerre', 'Rivets de fer noir', 'Butin de clan'], golem:['Pierre taillée', 'Veine de cristal', 'Assemblage de roc'], elem:['Tissage d’éther', 'Trame astrale', 'Harmonie des pièces'] },
  bete:{ humain:['Dressage', 'Collier clouté', 'Écuelle royale'], robot:['Batterie de secours', 'Blindage de drone', 'Laisse magnétique'], squelette:['Os à ronger', 'Meute d’outre-tombe', 'Sifflet d’ossuaire'], orc:['Ration de viande', 'Fouet de dompteur', 'Hurlement de meute'], golem:['Mousse nourrissante', 'Pierre de lien', 'Ancrage'], elem:['Souffle vital', 'Lien astral', 'Brume protectrice'] } };
let DUNSB = 0, DUNSS = 0.4; // DUNSB : bonus de caractéristiques ; DUNSS : puissance des sorts de donjon // échelle des bonus de caractéristiques des cartes de donjon (équilibrage : ils faisaient trop gagner en combat normal)
const DUNKM = { s:2.5, p:2.5, ge:2.5, w:1, bw:1 }; /* 14/12 : passifs de sorts, d’animaux et d’équipement ×2,5 (ils valaient ~+2 au niveau légendaire contre +6 pour une compétence commune) */
const DUNBV = [0.03, 0.045, 0.065, 0.09, 0.125], DUNBI = { arme:['⚔️', 'w', 'bw'], sort:['🔮', 's', 'bs'], bete:['🐾', 'p', 'bp'], equip:['🛡️', 'ge', 'bw'] };
(function dunBst(){
  const bnA = [1, 2, 2, 3, 4];
  for (const race in DUNRC) { const R = DUNRC[race];
    for (const dk in DUNBI) { const [ic, bt, pk] = DUNBI[dk];
      for (let t = 0; t < 5; t++) for (let i = 0; i < 3; i++) {
        const pool = R[pk], a = pool[(t + i) % pool.length], b2 = pool[(t + i + 1) % pool.length], m = x => x === 'hp' ? 4 : 1, bon = {}; bon[a] = bnA[t]*m(a); if (t >= 2) bon[b2] = (bon[b2] || 0) + [0, 0, 1, 2, 2][t]*m(b2);
        const DUNK = new Proxy(DUNKM, { get: (o, k) => o[k] == null ? 1 : o[k] }); let v = +((DUNBV[t]*DUNK[bt])*(1 + 0.08*i)).toFixed(2), bh, bm, d, ef = bt;
        if (bt === 's' && i === 1) { ef = 'sd'; v = +((DUNBV[t]*DUNK[bt])*2).toFixed(2); } if (bt === 's' && i === 2) { ef = 'sf'; v = +((DUNBV[t]*DUNK[bt])*1.6).toFixed(2); } // sorts : dégâts / brûlures et poisons / gel
        if (bt === 'ge' && i === 1) { ef = 'gs'; v = +((DUNBV[t]*DUNK[bt])*2).toFixed(2); } if (bt === 'ge' && i === 2) { ef = 'gb'; v = +((DUNBV[t]*DUNK[bt])*0.7).toFixed(2); } // équipement : pièces / bonus de panoplie / un peu des deux
        if (bt === 'w' && i === 1) { ef = 'wc'; v = +(DUNBV[t]*DUNK[bt]).toFixed(2); } if (bt === 'w' && i === 2) { ef = 'wt'; v = +(DUNBV[t]*DUNK[bt]).toFixed(2); } // armes : dégâts / critiques / cadence
        if (bt === 'p') { // trois variantes qui diffèrent vraiment : équilibré (dégâts et PV), dégâts seuls (plus forts), PV seuls (plus forts)
          v = +(DUNBV[t]*DUNK[bt]).toFixed(3); [bh, bm] = [[1, 1], [0, 1.6], [1.6, 0]][i];
          d = i === 0 ? `Familiers : +${pcs(v)} de dégâts et de PV.` : i === 1 ? `Familiers : +${pcs(v*1.6)} de dégâts.` : `Familiers : +${pcs(v*1.6)} de PV.`; d += DUNGR;
        } else d = { w:`Armes : +${pcs(v)} de dégâts.`, wc:`Armes : +${pcs(v)} de critique.`, wt:`Armes : ${pcs(v)} plus rapides.`, sd:`Brûlures et poisons : +${pcs(v)} de dégâts.`, sf:`Sorts de givre : +${pcs(v)} de chance de geler.`, s:`Sorts : +${pcs(v)} de dégâts.`, ge:`Équipement : +${pcs(v*2)} de stats.`, gs:`Bonus de panoplie : +${pcs(v)}.`, gb:`Équipement : +${pcs(v*1.4)} de stats, panoplie +${pcs(v*0.7)}.` }[ef] + DUNGR;
        DUNX.push({ dk, kind:'b', dr:race, id:`b_${race}_${bt}${t}${i}`, n:race === 'humain' ? DUNBN[dk][race][i] : `${DUNBN[dk][race][i]} ${R.ep[t]}`, w:DUNW[t][i], col:'#f2b33d', bon, ico:{ wc:'🎯', wt:'⚡', sd:'☠️', sf:'❄️', gs:'🛡️', gb:'⚒️', ge:'🧰' }[ef] || ic, bt, ef, bv:v, bh, bm, d });
      } } }
})();

const DUNIDS = DUNX.map(r => r.id);
/* 17/12 : l'effet exclusif des passifs du Donjon des compétences (×DUNXM) est appliqué DIRECTEMENT aux pourcentages affichés (pas aux seuils « sous 50 % de vie ») */
const dunXd = t => t.replace(/(sous |moins de |plus de |au-dessus de )?(\d+(?:,\d+)?)(\s?)%/gi, (m, pre, n, sp) => pre ? m : `${+(parseFloat(n.replace(',', '.'))*DUNXM).toFixed(1)}`.replace('.', ',') + sp + '%').replace(/×(\d+(?:,\d+)?)/g, (m, n) => '×' + `${+(1 + (parseFloat(n.replace(',', '.')) - 1)*DUNXM).toFixed(2)}`.replace('.', ','));
const bonTxt = (v, L) => Object.keys(v.bon).map(k => [Math.round(v.bon[k]*(1 + 0.5*((L || 1) - 1))*DUNSB), k]).filter(([n]) => n > 0).map(([n, k]) => `+${n} ${STN[k]}`).join(', '); // les bonus arrondis à 0 ne sont pas affichés
for (const r of DUNX) {
  const base = { n:r.n, w:r.w, c:r.col, dun:r.dk, dunR:r.dr, bon:r.bon, d:`🕳️ ${r.dk === 'comp' && r.alias ? dunXd(r.d) : r.d}${bonTxt({ bon:r.bon }, 1) ? ` Bonus : ${bonTxt({ bon:r.bon }, 1)}.` : ''}` };
  if (r.kind === 'b') { SK[r.id] = Object.assign(base, { k:'Passif', bst:{ t:r.ef || r.bt, v:r.bv, h:r.bh, m:r.bm } }); ICO[r.id] = r.ico; continue; }
  if (r.kind === 'w') { SK[r.id] = Object.assign(base, { k:'Arme', dmg:r.dmg, tempo:r.tempo }); for (const q of ['crit', 'parry', 'stun', 'reach', 'pierce', 'acc', 'two']) if (r[q]) SK[r.id][q] = r[q]; }
  else if (r.kind === 'c') { SK[r.id] = Object.assign(base, { k:'Passif', alias:r.alias }); UPG[r.id] = UPG[r.alias]; }
  else if (r.kind === 's') { SK[r.id] = Object.assign(base, { k:'Sort' }); r.c = Math.round(r.c*DUNSS); r.k = +(r.k*DUNSS).toFixed(2); if (r.once) ONCE.push(r.id); FUSD[r.id] = r; UPG[r.id] = SPM; ACT.push(r.id); SPELL1.push(r.id); }
  else { SK[r.id] = Object.assign(base, { k:'Compagnon', pet:r.pet }); PETROLE[r.id] = r.role; if (r.big) BIGP.add(r.id); if (r.beh) PBEH[r.id] = r.beh; UPG[r.id] = [1, 2, 3]; }
  ICO[r.id] = r.ico;
}
// ---------- Cartes de race pour les montées de niveau : 3 de plus par rareté, catégorie et race (indépendantes de celles des donjons) ----------
const RLEP = {
  humain:['de fer', 'd’acier', 'de mithril', 'd’orichalque', 'céleste'], robot:['en tôle', 'en titane', 'au plasma', 'au tungstène', 'quantique'],
  squelette:['de tibia', 'de sépulcre', 'de spectre', 'de liche', 'de l’abîme'], orc:['de bois', 'de fer noir', 'de sang', 'd’écrasecrâne', 'du fléau'],
  golem:['de terre', 'de basalte', 'd’obsidienne', 'd’émeraude', 'd’adamantium'], elem:['de souffle', 'de rosée', 'd’étincelle', 'de lune', 'd’infini']
};
const RGEN = [], HSS = [1.0, 0.8, 0.8, 0.8, 0.85]; // humain : échelle des dégâts de sort par rareté (mesuré : commun ≈ sort de base +3 pts, peu commun +12, rare +22…) ; autres races inchangées
for (const race in DUNRC) {
  const R = DUNRC[race], ep = RLEP[race], hm = race === 'humain', nm = (n, t) => hm ? n : `${n} ${ep[t]}`; // humain : nom seul, la rareté est dans la pastille (point 19)
  for (let t = 0; t < 5; t++) {
    for (let i = 0; i < 3; i++) {
      const w = DUNW[t][i], id = `x_${race}_`;
      { const [n, d0, tp, fl] = R.W[(t*3 + i + 4) % R.W.length], r = { kind:'w', id:`${id}w${t}${i}`, n:nm(n, t), w, dmg:Math.round(d0*(1 + 0.1*t)), tempo:tp }, ds = [];
        for (const q in fl) r[q] = fl[q] === true ? true : Math.min(0.4, +(fl[q]*(1 + 0.12*t)).toFixed(2));
        if (r.crit) ds.push(`+${pcs(r.crit)} de critiques`); if (r.parry) ds.push(`+${pcs(r.parry)} de parade`); if (r.stun) ds.push(`${pcs(r.stun)} d’étourdir`); if (r.pierce) ds.push('coups imparables'); if (r.reach) ds.push('frappe de loin'); if (r.two) ds.push('deux mains'); if (r.acc) ds.push(`adversaire ${pcs(r.acc)} moins à l’aise pour esquiver`);
        r.d = `+${r.dmg} dégâts, ${tempoW(tp)}${ds.length ? ' : ' + ds.join(', ') : ''}.`; r.ico = fl.reach ? '🔱' : fl.pierce ? '🪓' : fl.stun ? '🔨' : fl.crit ? '🗡️' : '⚔️'; RGEN.push(r); }
      { let al = DUNPA[t][(i + 2) % 3]; if ((R.noVamp && al === 'vampire') || (R.noFist && (al === 'poings' || al === 'maitre'))) al = ['bouclier', 'acro', 'pierre', 'premier', 'contre'].find(x => !DUNPA[t].includes(x) && !RGEN.some(q => q.kind === 'c' && q.race === undefined && q.id.startsWith(`x_${race}_c${t}`) && q.alias === x)) || 'pierre';
        const [nn, ic] = DUNPN[al]; RGEN.push({ kind:'c', id:`${id}c${t}${i}`, n:hm ? SK[al].n : `${nn} ${ep[t]}`, w, alias:al, ico:ic, d:SK[al].d }); }
      { const [nn, ev, fx, fl] = R.S[(t*3 + i + 3) % R.S.length], met = ev === 'meteor', r = { kind:'s', id:`${id}s${t}${i}`, n:nm(nn, t), w, ev, c:Math.round((11 + 2*t + (met ? 8 : 0))*(hm ? HSS[t] : 1)), k:+((1.9 + 0.3*t + (met ? 0.9 : 0))*(hm ? HSS[t] : 1)).toFixed(2), col:R.col, ico:{ fire:'🔥', ice:'❄️', bomb:'💣', bolt:'⚡', tornado:'🌪️', meteor:'☄️' }[ev] }, ds = [];
        if (fx) r.fx = fx; for (const q in fl) r[q] = q === 'sn' ? Math.min(0.6, +(fl[q] + 0.03*t).toFixed(2)) : fl[q]; if (met) r.once = 1; if (r.fz && t < 4) { r.fzp = [0.3, 0.4, 0.6, 0.8][t]; delete r.fz; } 
        if (r.vl) ds.push(`adversaire vulnérable (+${pcs(r.vl)} de dégâts reçus, 2 tours)`); if (r.jam) ds.push(`brouille ses sorts (recharge +${r.jam})`); if (r.pl) ds.push('+1 plaque'); if (r.bn) ds.push('brûlure'); if (r.fz) ds.push('gel garanti'); if (r.fzp) ds.push(`${pcs(r.fzp)} de gel`); if (r.tx) ds.push('poison'); if (r.sn) ds.push(`${pcs(r.sn)} d’assommer`); if (r.pets) ds.push('ses animaux souffrent');
        r.d = `${t >= 3 ? 'Gros' : t >= 1 ? 'Beaux' : 'Petits'} dégâts${ds.length ? ' : ' + ds.join(', ') : ''}.${r.once ? ' Une fois par combat.' : ''}`; RGEN.push(r); }
      { const role = 'ADS'[i], [nn, tt] = R.P[role][(t + 1) % 2], f = 1 + 0.38*t, g = 1 + 0.35*t, B = { A:[11, 4, 6, 6], D:[24, 3, 2, 3], S:[9, 2, 9, 7] }[role], pet = { hp:Math.round(B[0]*f), dmg:Math.round(B[1]*g), agi:Math.min(14, B[2] + (t >= 3 ? 1 : 0)), spd:Math.min(10, B[3] + (t >= 3 ? 1 : 0)) },
          r = { kind:'p', id:`${id}p${t}${i}`, n:nm(nn, t), w, role, pet, k:{ A:0.58, D:0.8, S:0.46 }[role], t:tt, cl:R.col, col:R.col, ico:R.ic[role], d:`${{ A:'Il attaque l’adversaire', D:'Il encaisse des coups à ta place', S:'Il te soutient en combat' }[role]} (${pet.hp} PV).` };
        if (role === 'S') r.beh = 'biche'; if (role === 'D' && t >= 4) r.big = true; RGEN.push(r); }
    }
  }
  for (const r of RGEN) r.race = r.race || (r.id.split('_')[1]);
}
for (const r of RGEN) {
  const base = { n:r.n, w:r.w, c:r.col || '#f2b33d', race:r.race, d:r.d };
  if (r.kind === 'w') { SK[r.id] = Object.assign(base, { k:'Arme', dmg:r.dmg, tempo:r.tempo }); for (const q of ['crit', 'parry', 'stun', 'reach', 'pierce', 'acc', 'two']) if (r[q]) SK[r.id][q] = r[q]; }
  else if (r.kind === 'c') { SK[r.id] = Object.assign(base, { k:'Passif', alias:r.alias }); UPG[r.id] = UPG[r.alias]; }
  else if (r.kind === 's') { SK[r.id] = Object.assign(base, { k:'Sort' }); if (r.once) ONCE.push(r.id); FUSD[r.id] = r; UPG[r.id] = SPM; ACT.push(r.id); SPELL1.push(r.id); }
  else { SK[r.id] = Object.assign(base, { k:r.race === 'robot' ? 'Drone' : r.race === 'humain' ? 'Animal' : 'Compagnon', pet:r.pet }); PETROLE[r.id] = r.role; if (r.big) BIGP.add(r.id); if (r.beh) PBEH[r.id] = r.beh; UPG[r.id] = [1, 2, 3]; }
  ICO[r.id] = r.ico;
}
/* 18/12 : le robot a ses propres passifs (Plaques, Surchauffe, Analyse, Nanobots) : ses 15 passifs générés (alias des passifs humains) ne sont plus proposés ; les cogneurs qui les portent les gardent (rareté figée) */
for (const r of RGEN) if (r.kind === 'c' && (r.race === 'robot' || r.race === 'squelette' || r.race === 'orc' || r.race === 'golem' || r.race === 'elem')) { SK[r.id].rar = rarOf(r.id); SK[r.id].w = 0; }
for (const id of Object.keys(SK)) if (/^[gx]_humain_w\d/.test(id)) { const v = SK[id]; v.wst = v.n; Object.defineProperty(v, 'n', { get(){ return `${this.wst} ${WQL[rarOf(id)]}`; }, enumerable:true, configurable:true }); } // armes générées de l'humain : « Cognée de base »… selon la rareté de la carte
// Évolutions des sorts de base de chaque race : même mécanique que l'humain (au niveau 3 du sort, deux branches qui remplacent le sort)
const REVOW = { robot:['turbo', 'oméga'], squelette:['funeste', 'macabre'], orc:['féroce', 'barbare'], golem:['titanesque', 'granitique'], elem:['prismatique', 'cosmique'] };
for (const race of Object.keys(REVOW)) for (let i = 0; i < 3; i++) {
  const bid = `x_${race}_s0${i}`, bs = FUSD[bid]; if (!bs || bs.once || !SK[bid]) continue;
  const m1 = { fire:{ bn:1, bm:2 }, gas:{ tx:1, tm:2 }, tox:{ tx:1, tm:2 }, bolt:{ sn:0.25 }, ice:{ fz:1 }, vamp:{ fz:1 } }[bs.fx] || { sn:0.2 }, t1 = m1.bn ? 'brûlure deux fois plus forte' : m1.tx ? 'poison deux fois plus virulent' : m1.fz ? 'gel garanti' : '25 % de chance d’assommer';
  const m2 = i % 2 ? { sn:0.35, lh:0.25 } : { sn:0.35, pets:[4, 8] }, t2 = i % 2 ? '35 % de chance d’assommer et 25 % des dégâts rendus en vie' : '35 % de chance d’assommer, et les animaux adverses sont touchés';
  [[1, REVOW[race][0], 1.35, 1.1, m1, `Plus de dégâts, ${t1}.`], [2, REVOW[race][1], 1.2, 1.05, m2, `Dégâts en hausse, ${t2}.`]].forEach(([rar, suf, cm, km, mod, txt], j) => {
    const r = Object.assign({}, bs, mod, { id:`${race}_ev${i}${j}`, evo:bid, race, n:`${bs.n} ${suf}`, rar, c:+(bs.c*cm).toFixed(1), k:+(bs.k*km).toFixed(2), w:0, d:`${txt}` }); delete r.once; delete r.kind; delete r.dk;
    EVOR.push(r);
    FUSD[r.id] = r; SK[r.id] = { n:r.n, k:'Sort', fus:true, evo:bid, race, rar, w:0, c:r.col, d:r.d }; UPG[r.id] = SPM; ICO[r.id] = r.ico; ACT.push(r.id); SPELL1.push(r.id); });
  EVOB.push(bid);
}
{ const NM = new Set(Object.keys(SK).filter(k => !SK[k].dun).map(k => SK[k].n)); for (const id of DUNIDS) { const v = SK[id]; if (v && NM.has(v.n)) v.n += ' des profondeurs'; } } // 16/12 : une carte de donjon ne porte jamais le nom d'une carte ordinaire (récompenses exclusives)
// 19/12 : SORTS D'ÉLÉMENT (13 cartes ; états et contrôle plutôt que dégâts bruts) — mêmes mécanismes que les fusions (FUSD) + drapeaux if/ifm (bonus si la cible porte l'état), det/detm (détonation), wt (affaiblit la cible : [multiplicateur, actions])
const ELS = [
  { id:'sp_lance',   n:'Lance ardente',      ev:'fire',  fx:'fire', c:8,  k:1.5, bn:1, bm:1.5, if:'burn', ifm:0.6, rar:1, w:14, col:'#ff7a2f', ico:'🔥', d:'Une lance de feu : brûlure renforcée, et +60 % de dégâts si l’adversaire brûle déjà.' },
  { id:'sp_rideau',  n:'Rideau de flammes',  ev:'fire',  fx:'fire', c:7,  k:1.3, bn:1, bm:2,   wt:[0.7, 3], wn:'Aveuglé', rar:2, w:8, col:'#ff9a3c', ico:'🧱', d:'Un mur de flammes : brûlure double, et l’adversaire frappe 30 % moins fort pendant 3 actions.' },
  { id:'sp_deflag',  n:'Déflagration',       ev:'bomb',  fx:'fire', c:6,  k:1.1, bn:1, bm:1.5, det:'burn', detm:2.2, dn:'Déflagration', pets:[4, 8], rar:3, w:3, col:'#ff5a1f', ico:'💥', d:'Fait exploser la brûlure en cours : ses dégâts restants tombent d’un coup (×2,2), puis rallume l’adversaire.' },
  { id:'sp_pointe',  n:'Pointe de glace',    ev:'ice',   fx:'ice',  c:6,  k:1.3, fzp:0.3, wt:[0.8, 3], wn:'Engourdi', rar:0, w:32, col:'#7fd3ff', ico:'🧊', d:'Un javelot de glace : 30 % de gel, et l’adversaire frappe 20 % moins fort pendant 3 actions.' },
  { id:'sp_linceul', n:'Linceul de givre',   ev:'ice',   fx:'ice',  c:6,  k:1.1, fzp:0.45, wt:[0.65, 4], wn:'Transi', rar:2, w:8, col:'#a8e8ff', ico:'🥶', d:'Un froid qui paralyse : 45 % de gel, et l’adversaire frappe 35 % moins fort pendant 4 actions.' },
  { id:'sp_eclatpol',n:'Éclat polaire',      ev:'bomb',  fx:'ice',  c:7,  k:1.3, fzp:0.35, if:'frz', ifm:1.2, rar:3, w:3, col:'#d8f4ff', ico:'💎', d:'Des éclats de glace : 35 % de gel, et plus de deux fois plus de dégâts sur un adversaire déjà gelé.' },
  { id:'sp_cage',    n:'Cage de glace',      ev:'ice',   fx:'ice',  c:7,  k:1,   hd:2, vl:0.35, once:1, el:'givre', rar:4, w:1.2, col:'#bfeaff', ico:'🏔️', d:'Une cage de glace : l’adversaire perd 2 tours et subit +35 % de dégâts. Une fois par combat.' },
  { id:'sp_arc',     n:'Arc électrique',     ev:'bolt',  fx:'bolt', c:7,  k:1.4, sn:0.28, rar:0, w:30, col:'#ffe66b', ico:'⚡', d:'Un arc de foudre : 28 % de chances d’assommer.' },
  { id:'sp_chaine',  n:'Chaîne d’éclairs',   ev:'bolt',  fx:'bolt', c:8,  k:1.5, sn:0.38, pets:[4, 8], if:'stun', ifm:0.5, rar:2, w:8, col:'#fff08a', ico:'⛓️', d:'La foudre saute aux animaux adverses : 38 % d’assommer, +50 % de dégâts sur un adversaire déjà assommé.' },
  { id:'sp_orage',   n:'Orage',              ev:'bolt',  fx:'bolt', c:7,  k:1.3, sn:0.45, vl:0.3, rar:3, w:3, col:'#c8b8ff', ico:'🌩️', d:'Un orage qui s’abat : 45 % d’assommer, et l’adversaire subit +30 % de dégâts (3 actions).' },
  { id:'sp_dard',    n:'Dard venimeux',      ev:'bomb',  fx:'tox',  c:5,  k:1.1, tx:1, tm:1.5, wt:[0.8, 3], wn:'Nauséeux', rar:0, w:28, col:'#9be15d', ico:'🦂', d:'Un dard : poison renforcé, et l’adversaire frappe 20 % moins fort pendant 3 actions.' },
  { id:'sp_toxine',  n:'Toxine mortelle',    ev:'bomb',  fx:'tox',  c:5,  k:1,   tx:1, tm:2, if:'tox', ifm:0.8, rar:2, w:8, col:'#7fc23a', ico:'🧪', d:'Un poison double, et +80 % de dégâts si l’adversaire est déjà empoisonné.' },
  { id:'sp_nuee',    n:'Nuée venimeuse',     ev:'bomb',  fx:'tox',  c:4,  k:0.9, tx:1, tn:2, tm:1.2, rar:1, w:0, col:'#8fd14f', ico:'🦟', d:'Une nuée de dards : le poison est posé deux fois, donc 2 marqueurs ☠️ d’un coup.' },
  { id:'sp_gerbe',    n:'Gerbe de braises',     ev:'bomb',  fx:'fire',  c:4,  k:0.9, bn:1, bn2:2, rar:1, w:0, col:'#ff8a3d', ico:'🔥', d:'Une gerbe de braises : la brûlure est posée deux fois, donc 2 marqueurs 🔥 d’un coup.' },
  { id:'sp_brasero',    n:'Brasero',     ev:'bomb',  fx:'fire',  c:5,  k:0.9, bn:1, bn2:3, rar:2, w:0, col:'#ff8a3d', ico:'🔥', d:'Un brasier : la brûlure est posée trois fois, 3 marqueurs 🔥 d’un coup (à 4 : Embrasement).' },
  { id:'sp_catal',   n:'Catalyseur',         ev:'bomb',  fx:'tox',  c:3,  k:0.7, cat:1, rar:3, w:0, col:'#b7ff5a', ico:'⚗️', d:'Double les marqueurs ☠️ de l’adversaire empoisonné et renforce son poison de 40 %.' },
  { id:'sp_crachat',  n:'Crachat acide',      ev:'bomb',  fx:'tox',  c:3,  k:0.7, tx:1, tm:1, rar:0, w:0, col:'#9bd84a', ico:'🤮', zt:'foe', d:'Un jet d’acide : pose un marqueur ☠️. Le sort de base du venin.' },
  { id:'sp_spores',   n:'Spores',             ev:'bomb',  fx:'tox',  c:4,  k:0.6, tx:1, tm:1, zn:1, zk:0.3, rar:1, w:0, col:'#7fb34a', ico:'🍄', zt:'foes', d:'Un nuage de spores : pose un marqueur ☠️ sur TOUS les adversaires.' },
  { id:'sp_pic',      n:'Pic de venin',       ev:'bomb',  fx:'tox',  c:3,  k:0.5, det:'tox', nc:1, detm:0.9, dn:'Pic de venin', rar:2, w:0, col:'#a8e05a', ico:'💚', zt:'foe', d:'Déclenche les marqueurs ☠️ sans les consommer : dégâts selon leur nombre.' },
  { id:'sp_crise',    n:'Crise',              ev:'bomb',  fx:'tox',  c:4,  k:0.8, det:'tox', detm:3.6, dn:'Crise', rar:3, w:0, col:'#5fae2a', ico:'💀', zt:'foe', d:'Consomme tous les marqueurs ☠️ : tout le poison restant tombe d’un coup, ×3,6. Carte pivot.' },
  { id:'sp_septic',   n:'Septicémie',         ev:'bomb',  fx:'tox',  c:5,  k:1,   tx:1, tm:1.5, if:'tox', ifm:1.4, rar:3, w:0, col:'#3f8f1a', ico:'🩸', zt:'foe', d:'Poison renforcé : +140 % de dégâts sur un adversaire déjà empoisonné. Carte pivot.' },
  { id:'sp_hex',      n:'Mauvais sort',       ev:'bomb',  fx:'tox',  c:3,  k:0.5, wt:[0.8, 3], wn:'Maudit', rar:0, w:0, col:'#b07ad8', ico:'🕯️', zt:'foe', d:'Un sort de base : l’adversaire frappe 20 % moins fort pendant 3 actions.' },
  { id:'sp_marque',   n:'Marque maudite',     ev:'bomb',  fx:'tox',  c:3,  k:0.5, vl:0.25, rar:1, w:0, col:'#c28ae8', ico:'🔖', zt:'foe', d:'Marque la cible : elle subit +25 % de dégâts pendant 3 actions.' },
  { id:'sp_decrep',   n:'Décrépitude',        ev:'bomb',  fx:'tox',  c:4,  k:0.5, wt:[0.75, 3], zn:1, wn:'Décrépit', rar:1, w:0, col:'#9a6cc4', ico:'🥀', zt:'foes', d:'Toute l’équipe adverse frappe 25 % moins fort pendant 3 actions.' },
  { id:'sp_silence',  n:'Silence maudit',     ev:'bomb',  fx:'tox',  c:4,  k:0.6, jam:2, rar:2, w:0, col:'#7e5fb0', ico:'🤐', zt:'foe', d:'Brouille les sorts de la cible : leur recharge s’allonge de 2 tours.' },
  { id:'sp_fletri',   n:'Flétrissure',        ev:'bomb',  fx:'tox',  c:4,  k:0.7, wt:[0.7, 3], tx:1, tm:1, wn:'Flétri', rar:2, w:0, col:'#8e5aa8', ico:'🍂', zt:'foe', d:'Affaiblit la cible (−30 % de dégâts, 3 actions) ET l’empoisonne.' },
  { id:'sp_anatheme', n:'Anathème',           ev:'bomb',  fx:'tox',  c:6,  k:0.7, vl:0.3, zn:1, rar:3, w:0, col:'#d28aff', ico:'📿', zt:'foes', d:'Toute l’équipe adverse subit +30 % de dégâts pendant 3 actions. Carte pivot.' },
  { id:'sp_roi',      n:'Malédiction du roi', ev:'bomb',  fx:'tox',  c:8,  k:1,   vl:0.4, wt:[0.6, 4], wn:'Maudit à mort', rar:4, w:0, col:'#e0a0ff', ico:'👑', zt:'foe', d:'La cible subit +40 % de dégâts ET frappe 40 % moins fort pendant 4 actions. Signature légendaire.' },
  { id:'sp_fiole',    n:'Fiole corrosive',    ev:'bomb',  fx:'tox',  c:4,  k:0.8, tx:1, tm:1, rar:0, w:0, col:'#6fd0a0', ico:'⚗️', zt:'foe', d:'Une fiole d’acide : dégâts et un marqueur ☠️. Le sort de base de l’alchimiste.' },
  { id:'sp_gaz',      n:'Gaz asphyxiant',     ev:'bomb',  fx:'tox',  c:5,  k:0.6, tx:1, tm:1, zn:1, zk:0.8, rar:1, w:0, col:'#8fd8a0', ico:'☁️', zt:'foes', d:'Un nuage de gaz : dégâts et poison sur TOUS les adversaires.' },
  { id:'sp_elixir',   n:'Élixir vital',       ev:'bomb',  fx:'tox',  c:4,  k:0.7, tx:1, tm:1, lh:0.6, rar:1, w:0, col:'#5fe0b0', ico:'🧴', zt:'foe', d:'Empoisonne la cible et te soigne de 60 % des dégâts infligés.' },
  { id:'sp_bombe',    n:'Bombe de peste',     ev:'bomb',  fx:'tox',  c:6,  k:1,   tx:1, tm:1.5, zn:1, zk:0.9, det:'tox', detm:1.2, dn:'Bombe de peste', rar:2, w:0, col:'#5cc27a', ico:'💣', zt:'foes', d:'Explose sur la cible (poison restant ×1,2) et empoisonne toute l’équipe adverse.' },
  { id:'sp_fumi',     n:'Fumigène toxique',   ev:'bomb',  fx:'tox',  c:5,  k:0.5, wt:[0.8, 3], zn:1, tx:1, tm:1, wn:'Aveuglé', rar:2, w:0, col:'#9ab8a0', ico:'🌫️', zt:'foes', d:'Un écran de fumée : toute l’équipe adverse frappe 20 % moins fort et s’empoisonne.' },
  { id:'sp_grand',    n:'Grand Œuvre',        ev:'bomb',  fx:'tox',  c:9,  k:1.3, tx:1, tm:2, tn:2, zn:1, zk:0.6, lh:0.5, rar:4, w:0, col:'#3fe0a0', ico:'🧪', zt:'foes', d:'Le chef-d’œuvre : double poison sur tous les adversaires et soin de 50 % des dégâts. Signature légendaire.' },
  { id:'sp_vivier', n:'Vivier', ev:'bomb', fx:'tox', c:4, k:0.7, tx:1, tm:1, tn:2, zn:1, zk:0.3, rar:2, w:0, col:'#8fd88a', ico:'🪱', zt:'foes', d:'Double poison sur TOUS les adversaires.' },
  { id:'sp_baiser', n:'Baiser mortel', ev:'bomb', fx:'tox', c:4, k:0.7, tx:1, tm:2, if:'tox', ifm:1, rar:2, w:0, col:'#8fd88a', ico:'💋', zt:'foe', d:'Poison double, et +100 % de dégâts sur une cible déjà empoisonnée.' },
  { id:'sp_lien', n:'Lien maudit', ev:'bomb', fx:'tox', c:4, k:0.7, wt:[0.75, 4], lh:0.4, rar:1, w:0, col:'#8fd88a', ico:'🪢', zt:'foe', d:'La cible frappe 25 % moins fort (4 actions) et tu te soignes de 40 % des dégâts.' },
  { id:'sp_croix', n:'Croix de malheur', ev:'bomb', fx:'tox', c:4, k:0.7, vl:0.35, wt:[0.85, 4], rar:2, w:0, col:'#8fd88a', ico:'✝️', zt:'foe', d:'La cible subit +35 % de dégâts et frappe 15 % moins fort pendant 4 actions.' },
  { id:'sp_peste', n:'Peste noire', ev:'bomb', fx:'tox', c:4, k:0.7, vl:0.2, tx:1, tm:1, zn:1, rar:2, w:0, col:'#8fd88a', ico:'🐀', zt:'foes', d:'Toute l’équipe adverse subit +20 % de dégâts et s’empoisonne.' },
  { id:'sp_hantise', n:'Hantise', ev:'bomb', fx:'tox', c:4, k:0.7, sn:0.5, zn:1, wt:[0.85, 3], rar:2, w:0, col:'#8fd88a', ico:'👻', zt:'foes', d:'50 % d’assommer chaque adversaire, qui frappe ensuite 15 % moins fort.' },
  { id:'sp_sceau', n:'Sceau d’impuissance', ev:'bomb', fx:'tox', c:4, k:0.7, jam:3, wt:[0.8, 3], rar:2, w:0, col:'#8fd88a', ico:'🔏', zt:'foe', d:'Les sorts de la cible reviennent 3 tours plus tard, et elle frappe 20 % moins fort.' },
  { id:'sp_filtre', n:'Filtre', ev:'bomb', fx:'tox', c:4, k:0.7, tx:1, tm:1, lh:0.5, rar:0, w:0, col:'#8fd88a', ico:'🥛', zt:'foe', d:'Un filtre : poison et soin de 50 % des dégâts. Sort de base de l’alchimiste.' },
  { id:'sp_acide2', n:'Acide concentré', ev:'bomb', fx:'tox', c:4, k:0.7, tx:1, tm:1, if:'tox', ifm:0.5, rar:1, w:0, col:'#8fd88a', ico:'🧪', zt:'foe', d:'Acide : dégâts, poison, et +50 % sur une cible déjà empoisonnée.' },
  { id:'sp_brume', n:'Brume corrosive', ev:'bomb', fx:'tox', c:4, k:0.7, wt:[0.85, 3], zn:1, zk:0.3, rar:1, w:0, col:'#8fd88a', ico:'🌁', zt:'foes', d:'Brume qui ronge : toute l’équipe adverse frappe 15 % moins fort.' },
  { id:'sp_ether', n:'Éther', ev:'bomb', fx:'tox', c:4, k:0.7, sn:0.6, tx:1, tm:1, rar:1, w:0, col:'#8fd88a', ico:'🫧', zt:'foe', d:'60 % d’assommer la cible, et elle s’empoisonne.' },
  { id:'sp_precipite', n:'Précipité', ev:'bomb', fx:'tox', c:4, k:0.7, det:'tox', nc:1, detm:1.2, tx:1, tm:1, zn:1, rar:2, w:0, col:'#8fd88a', ico:'⚗️', zt:'foes', d:'Déclenche les marqueurs de la cible sans les consommer et empoisonne tout le monde.' },
  { id:'sp_panacee', n:'Panacée', ev:'bomb', fx:'tox', c:4, k:0.7, tx:1, tm:1, lh:0.8, rar:2, w:0, col:'#8fd88a', ico:'💊', zt:'foe', d:'Poison, et tu te soignes de 80 % des dégâts infligés.' },
  { id:'sp_nitro', n:'Nitroglycérine', ev:'bomb', fx:'tox', c:9, k:1.4, zn:1, zk:0.8, rar:3, w:0, col:'#8fd88a', ico:'💥', zt:'foes', d:'Explosion de zone : gros dégâts à TOUS les adversaires. Carte pivot.' },
  { id:'sp_vipere',   n:'Vipère',             ev:'bomb',  fx:'tox',  c:4,  k:0.8, tx:1, tm:1, if:'tox', ifm:0.6, rar:1, w:0, col:'#7cc24a', ico:'🐍', zt:'foe', d:'Une morsure : poison, et +60 % de dégâts sur une cible déjà empoisonnée.' },
  { id:'sp_reine',    n:'Reine des serpents', ev:'bomb',  fx:'tox',  c:9,  k:1.2, tx:1, tm:1.5, tn:3, zn:1, zk:0.5, rar:4, w:0, col:'#4fb02a', ico:'👸', zt:'foes', d:'Une nuée de serpents : 3 poisons sur TOUS les adversaires. Signature légendaire.' },
  { id:'sp_epuis',    n:'Épuisement',         ev:'bomb',  fx:'tox',  c:4,  k:0.6, wt:[0.65, 3], vl:0.2, wn:'Épuisé', rar:2, w:0, col:'#a47ad0', ico:'😮‍💨', zt:'foe', d:'La cible frappe 35 % moins fort et subit +20 % de dégâts pendant 3 actions.' },
  { id:'sp_terreur',  n:'Terreur',            ev:'bomb',  fx:'tox',  c:5,  k:0.7, sn:0.5, wt:[0.8, 3], wn:'Terrorisé', rar:2, w:0, col:'#8e6cc8', ico:'😱', zt:'foe', d:'50 % de chances d’assommer la cible, qui frappe 20 % moins fort ensuite.' },
  { id:'sp_cuve',     n:'Cuve acide',         ev:'bomb',  fx:'tox',  c:6,  k:0.9, tx:1, tm:1, zn:1, zk:0.6, rar:2, w:0, col:'#6fd8a0', ico:'🫗', zt:'foes', d:'Renverse une cuve d’acide : gros dégâts et poison sur tous les adversaires.' },
  { id:'sp_potion',   n:'Potion de vitalité', ev:'bomb',  fx:'tox',  c:4,  k:0.6, lh:1.0, rar:1, w:0, col:'#5ff0b0', ico:'🍶', zt:'foe', d:'Tu te soignes de 100 % des dégâts infligés.' },
  { id:'sp_chaine2',  n:'Réaction en chaîne', ev:'bomb',  fx:'tox',  c:6,  k:0.9, tx:1, tm:1, zn:1, det:'tox', detm:2.2, dn:'Réaction en chaîne', rar:3, w:0, col:'#3fe08a', ico:'⛓️', zt:'foes', d:'Détone le poison de la cible (×2,2) et empoisonne toute l’équipe adverse. Carte pivot.' },
  { id:'sp_putref',  n:'Putréfaction',       ev:'bomb',  fx:'tox',  c:4,  k:0.9, tx:1, tm:1.5, det:'tox', detm:2.5, dn:'Putréfaction', rar:3, w:3, col:'#6f9a2a', ico:'☣️', d:'Fait éclater le poison en cours : ses dégâts restants tombent d’un coup (×2,5), puis réempoisonne.' },
  { id:'sp_etincelle', n:'Étincelle', ev:'fire', fx:'fire', c:4, k:0.8, bn:1, bm:1, rar:0, w:0, col:'#ff8a3d', ico:'✨', zt:'foe', d:'Une étincelle : petite brûlure. Sort de base du pyromane.' },
  { id:'sp_cendres', n:'Nuée de cendres', ev:'fire', fx:'fire', c:4, k:0.7, bn:1, zn:1, zk:0.3, rar:1, w:0, col:'#ff8a3d', ico:'🌫️', zt:'foes', d:'Des cendres brûlantes : brûlent TOUS les adversaires.' },
  { id:'sp_attise', n:'Attiser', ev:'fire', fx:'fire', c:5, k:1, bn:1, bm:1, if:'burn', ifm:0.8, rar:1, w:0, col:'#ff8a3d', ico:'🪵', zt:'foe', d:'Brûlure, et +80 % de dégâts sur une cible qui brûle déjà.' },
  { id:'sp_four', n:'Four', ev:'fire', fx:'fire', c:5, k:0.9, bn:1, bn2:2, zn:1, zk:0.4, rar:2, w:0, col:'#ff8a3d', ico:'🏭', zt:'foes', d:'Deux brûlures d’un coup sur TOUS les adversaires.' },
  { id:'sp_eruption', n:'Éruption', ev:'fire', fx:'fire', c:7, k:1.2, bn:1, bn2:2, rar:2, w:0, col:'#ff8a3d', ico:'🌋', zt:'foe', d:'Une éruption : deux marqueurs 🔥 d’un coup et de gros dégâts.' },
  { id:'sp_souffle', n:'Souffle de dragon', ev:'fire', fx:'fire', c:8, k:1.2, bn:1, bm:1.5, zn:1, zk:0.7, rar:3, w:0, col:'#ff8a3d', ico:'🐉', zt:'foes', d:'Un souffle de feu : brûlure renforcée et dégâts sur TOUS les adversaires.' },
  { id:'sp_calcine', n:'Calcination', ev:'fire', fx:'fire', c:5, k:0.9, bn:1, det:'burn', nc:1, detm:1.3, dn:'Calcination', rar:2, w:0, col:'#ff8a3d', ico:'♨️', zt:'foe', d:'Déclenche la brûlure de la cible SANS l’éteindre, puis la rallume.' },
  { id:'sp_infernal', n:'Brasier infernal', ev:'fire', fx:'fire', c:7, k:1, bn:1, bn2:2, zn:1, det:'burn', detm:2.4, dn:'Brasier infernal', rar:3, w:0, col:'#ff8a3d', ico:'🔥', zt:'foes', d:'Fait exploser les brûlures (×2,4) et rallume toute l’équipe adverse. Carte pivot.' },
  { id:'sp_flambee', n:'Flambée', ev:'fire', fx:'fire', c:6, k:1.3, if:'burn', ifm:1.0, rar:1, w:0, col:'#ff8a3d', ico:'🔆', zt:'foe', d:'+100 % de dégâts sur une cible qui brûle déjà.' },
  { id:'sp_mur', n:'Mur de braises', ev:'fire', fx:'fire', c:5, k:0.8, bn:1, zn:1, wt:[0.75, 3], rar:2, w:0, col:'#ff8a3d', ico:'🧱', zt:'foes', d:'Brûle TOUS les adversaires, qui frappent 25 % moins fort pendant 3 actions.' },
  { id:'sp_cautere', n:'Cautère', ev:'fire', fx:'fire', c:4, k:0.7, bn:1, bm:1, lh:0.4, rar:1, w:0, col:'#ff8a3d', ico:'🩹', zt:'foe', d:'Brûlure, et tu te soignes de 40 % des dégâts infligés.' },
  { id:'sp_soleil', n:'Soleil ardent', ev:'fire', fx:'fire', c:9, k:1.3, bn:1, bn2:3, zn:1, zk:0.6, det:'burn', nc:1, detm:1.2, dn:'Soleil ardent', rar:4, w:0, col:'#ff8a3d', ico:'☀️', zt:'foes', d:'Un second soleil : 3 marqueurs 🔥 sur TOUS les adversaires. Signature légendaire.' },
  { id:'sp_givre', n:'Givre', ev:'ice', fx:'ice', c:5, k:1, fzp:0.2, rar:0, w:0, col:'#8fd8ff', ico:'❄️', zt:'foe', d:'Un souffle de givre : 20 % de gel. Sort de base du cryomancien.' },
  { id:'sp_flocon', n:'Flocons', ev:'ice', fx:'ice', c:4, k:0.7, fzp:0.2, zn:1, zk:0.3, rar:1, w:0, col:'#8fd8ff', ico:'🌨️', zt:'foes', d:'Des flocons coupants : 20 % de gel sur TOUS les adversaires.' },
  { id:'sp_bise', n:'Bise mordante', ev:'ice', fx:'ice', c:5, k:1, fzp:0.25, wt:[0.8, 3], rar:1, w:0, col:'#8fd8ff', ico:'🌬️', zt:'foe', d:'25 % de gel, et la cible frappe 20 % moins fort pendant 3 actions.' },
  { id:'sp_stalac', n:'Stalactite', ev:'ice', fx:'ice', c:6, k:1.2, fzp:0.2, if:'frz', ifm:0.7, rar:1, w:0, col:'#8fd8ff', ico:'🧊', zt:'foe', d:'20 % de gel, et +70 % de dégâts sur une cible gelée.' },
  { id:'sp_blizz', n:'Blizzard', ev:'ice', fx:'ice', c:6, k:1, fzp:0.3, zn:1, zk:0.5, wt:[0.85, 3], rar:2, w:0, col:'#8fd8ff', ico:'🌪️', zt:'foes', d:'Tempête de glace : 30 % de gel et −15 % de dégâts sur TOUS les adversaires.' },
  { id:'sp_gelee', n:'Gelée', ev:'ice', fx:'ice', c:5, k:0.9, fzp:0.5, vl:0.15, rar:2, w:0, col:'#8fd8ff', ico:'🥶', zt:'foe', d:'50 % de gel, et la cible subit +15 % de dégâts.' },
  { id:'sp_brisgl', n:'Brise-glace', ev:'ice', fx:'ice', c:7, k:1.3, if:'frz', ifm:1.5, rar:2, w:0, col:'#8fd8ff', ico:'🔨', zt:'foe', d:'+150 % de dégâts sur une cible gelée.' },
  { id:'sp_choc', n:'Choc statique', ev:'bolt', fx:'bolt', c:6, k:1.2, sn:0.3, rar:1, w:0, col:'#ffe66b', ico:'⚡', zt:'foe', d:'30 % d’assommer.' },
  { id:'sp_foudroie', n:'Foudroiement', ev:'bolt', fx:'bolt', c:7, k:1.3, sn:0.4, if:'stun', ifm:0.6, rar:2, w:0, col:'#ffe66b', ico:'🌩️', zt:'foe', d:'40 % d’assommer, +60 % de dégâts sur une cible assommée.' },
  { id:'sp_arcsgl', n:'Arcs givrants', ev:'ice', fx:'ice', c:6, k:1.1, fzp:0.3, sn:0.25, rar:2, w:0, col:'#8fd8ff', ico:'💠', zt:'foe', d:'30 % de gel et 25 % d’assommer.' },
  { id:'sp_tempo', n:'Tempête', ev:'ice', fx:'ice', c:7, k:1, fzp:0.35, sn:0.3, zn:1, zk:0.5, rar:3, w:0, col:'#8fd8ff', ico:'🌀', zt:'foes', d:'35 % de gel et 30 % d’assommer TOUS les adversaires.' },
  { id:'sp_polaire', n:'Nuit polaire', ev:'ice', fx:'ice', c:8, k:1.3, fzp:0.5, if:'frz', ifm:2, rar:3, w:0, col:'#8fd8ff', ico:'🌌', zt:'foe', d:'50 % de gel, et +200 % de dégâts sur une cible gelée. Carte pivot.' },
  { id:'sp_cristal', n:'Cristallisation', ev:'ice', fx:'ice', c:6, k:1, hd:1, vl:0.25, rar:3, w:0, col:'#8fd8ff', ico:'🔷', zt:'foe', d:'La cible perd 1 tour et subit +25 % de dégâts.' },
  { id:'sp_aurore', n:'Aurore boréale', ev:'ice', fx:'ice', c:9, k:1.3, fzp:0.5, sn:0.4, vl:0.2, zn:1, zk:0.5, rar:4, w:0, col:'#8fd8ff', ico:'🌠', zt:'foes', d:'50 % de gel, 40 % d’assommer et +20 % de dégâts subis sur TOUS les adversaires. Signature légendaire.' },
  { id:'sp_trait', n:'Trait arcanique', ev:'bomb', fx:'bolt', c:6, k:1.2, rar:0, w:0, col:'#c58bff', ico:'🔮', zt:'foe', d:'Un trait de pure énergie. Sort de base de l’arcaniste.' },
  { id:'sp_rayon', n:'Rayon d’énergie', ev:'bomb', fx:'bolt', c:6, k:1.3, lh:0.2, rar:1, w:0, col:'#c58bff', ico:'🔦', zt:'foe', d:'Un rayon qui te rend 20 % des dégâts en vie.' },
  { id:'sp_siphon', n:'Siphon de mana', ev:'bomb', fx:'bolt', c:5, k:0.9, lh:0.6, rar:1, w:0, col:'#c58bff', ico:'🫗', zt:'foe', d:'Tu te soignes de 60 % des dégâts infligés.' },
  { id:'sp_entrav', n:'Entrave arcanique', ev:'bomb', fx:'bolt', c:4, k:0.7, jam:2, wt:[0.85, 3], rar:1, w:0, col:'#c58bff', ico:'⛓️', zt:'foe', d:'Les sorts de la cible reviennent 2 tours plus tard, et elle frappe 15 % moins fort.' },
  { id:'sp_marq', n:'Marque arcanique', ev:'bomb', fx:'bolt', c:4, k:0.8, vl:0.25, rar:1, w:0, col:'#c58bff', ico:'🎯', zt:'foe', d:'La cible subit +25 % de dégâts pendant 3 actions.' },
  { id:'sp_onde', n:'Onde de force', ev:'bomb', fx:'bolt', c:6, k:1, zn:1, zk:0.5, rar:2, w:0, col:'#c58bff', ico:'🌊', zt:'foes', d:'Une onde qui frappe TOUS les adversaires.' },
  { id:'sp_stase', n:'Stase', ev:'bomb', fx:'bolt', c:5, k:0.9, hd:1, rar:2, w:0, col:'#c58bff', ico:'⏳', zt:'foe', d:'La cible perd 1 tour.' },
  { id:'sp_dissip', n:'Dissipation', ev:'bomb', fx:'bolt', c:5, k:0.9, jam:3, vl:0.15, rar:2, w:0, col:'#c58bff', ico:'🌀', zt:'foe', d:'Les sorts de la cible reviennent 3 tours plus tard, et elle subit +15 % de dégâts.' },
  { id:'sp_surch', n:'Surcharge arcanique', ev:'bomb', fx:'bolt', c:9, k:1.5, rar:2, w:0, col:'#c58bff', ico:'💥', zt:'foe', d:'Un gros trait d’énergie brute.' },
  { id:'sp_runes', n:'Runes', ev:'bomb', fx:'bolt', c:5, k:0.8, vl:0.2, zn:1, rar:2, w:0, col:'#c58bff', ico:'🔣', zt:'foes', d:'Des runes sur TOUS les adversaires : +20 % de dégâts subis.' },
  { id:'sp_distord', n:'Distorsion temporelle', ev:'bomb', fx:'bolt', c:7, k:1, hd:2, once:1, rar:3, w:0, col:'#c58bff', ico:'🕰️', zt:'foe', d:'La cible perd 2 tours. Une fois par combat.' },
  { id:'sp_eclips2', n:'Éclipse arcanique', ev:'bomb', fx:'bolt', c:6, k:0.9, jam:2, wt:[0.7, 3], vl:0.2, zn:1, rar:3, w:0, col:'#c58bff', ico:'🌑', zt:'foes', d:'TOUS les adversaires : sorts brouillés 2 tours, −30 % de dégâts et +20 % subis.' },
  { id:'sp_singul', n:'Singularité', ev:'bomb', fx:'bolt', c:10, k:1.6, hd:1, rar:3, w:0, col:'#c58bff', ico:'🕳️', zt:'foe', d:'Un puits d’énergie : gros dégâts et la cible perd 1 tour. Carte pivot.' },
  { id:'sp_apogee', n:'Apogée arcanique', ev:'bomb', fx:'bolt', c:10, k:1.5, zn:1, zk:0.6, vl:0.3, jam:3, lh:0.3, rar:4, w:0, col:'#c58bff', ico:'🌟', zt:'foes', d:'Dégâts de zone, +30 % subis, sorts brouillés 3 tours, 30 % de vol de vie. Signature légendaire.' },
  { id:'sp_m_entaille', n:'Entaille', ev:'bomb', fx:'bolt', c:5, k:1.0, rar:0, w:0, ms:1, col:'#e86a4a', ico:'🪓', zt:'foe', d:'Une entaille en plein élan. Coup de base de la Brute.' },
  { id:'sp_m_hurl', n:'Hurlement de guerre', ev:'bomb', fx:'bolt', c:4, k:0.7, zn:1, zk:0.3, wt:[0.8, 3], rar:1, w:0, ms:1, col:'#e86a4a', ico:'📣', zt:'foes', d:'Tous les adversaires frappent 20 % moins fort pendant 3 actions.' },
  { id:'sp_m_saigner', n:'Saignée', ev:'bomb', fx:'bolt', c:5, k:1.0, lh:0.3, rar:1, w:0, ms:1, col:'#e86a4a', ico:'🩸', zt:'foe', d:'Tu te soignes de 30 % des dégâts infligés.' },
  { id:'sp_m_pourf', n:'Pourfendeur', ev:'bomb', fx:'bolt', c:6, k:1.1, vl:0.2, rar:1, w:0, ms:1, col:'#e86a4a', ico:'⚔️', zt:'foe', d:'La cible subit +20 % de dégâts pendant 3 actions.' },
  { id:'sp_m_tourb', n:'Tourbillon', ev:'bomb', fx:'bolt', c:5, k:0.9, zn:1, zk:0.5, rar:2, w:0, ms:1, col:'#e86a4a', ico:'🌀', zt:'foes', d:'Un tour sur soi : frappe TOUS les adversaires.' },
  { id:'sp_m_balafre', n:'Balafre', ev:'bomb', fx:'bolt', c:6, k:1.1, vl:0.25, lh:0.2, rar:2, w:0, ms:1, col:'#e86a4a', ico:'💢', zt:'foe', d:'La cible subit +25 % de dégâts et tu te soignes de 20 %.' },
  { id:'sp_m_crane', n:'Fracasse-crâne', ev:'bomb', fx:'bolt', c:7, k:1.2, sn:0.35, rar:2, w:0, ms:1, col:'#e86a4a', ico:'💀', zt:'foe', d:'35 % d’assommer.' },
  { id:'sp_m_rage', n:'Rage sanglante', ev:'bomb', fx:'bolt', c:8, k:1.3, lh:0.5, rar:2, w:0, ms:1, col:'#e86a4a', ico:'😡', zt:'foe', d:'Un coup furieux : tu te soignes de 50 % des dégâts.' },
  { id:'sp_m_charge', n:'Charge brutale', ev:'bomb', fx:'bolt', c:7, k:1.2, sn:0.3, vl:0.15, rar:2, w:0, ms:1, col:'#e86a4a', ico:'🐗', zt:'foe', d:'30 % d’assommer, et la cible subit +15 % de dégâts.' },
  { id:'sp_m_boucher', n:'Boucherie', ev:'bomb', fx:'bolt', c:7, k:1.0, zn:1, zk:0.6, lh:0.2, rar:3, w:0, ms:1, col:'#e86a4a', ico:'🔪', zt:'foes', d:'Frappe TOUS les adversaires et te soigne de 20 %.' },
  { id:'sp_m_berserk', n:'Berserk', ev:'bomb', fx:'bolt', c:9, k:1.5, lh:0.4, rar:3, w:0, ms:1, col:'#e86a4a', ico:'👹', zt:'foe', d:'Un coup démesuré : +40 % de vol de vie.' },
  { id:'sp_m_massacre', n:'Massacre', ev:'bomb', fx:'bolt', c:10, k:1.6, sn:0.3, if:'stun', ifm:1.5, rar:3, w:0, ms:1, col:'#e86a4a', ico:'☠️', zt:'foe', d:'+150 % de dégâts sur une cible assommée. Carte pivot.' },
  { id:'sp_m_ecorch', n:'Écorcheur', ev:'bomb', fx:'bolt', c:6, k:1.0, vl:0.3, rar:1, w:0, ms:1, col:'#e86a4a', ico:'🗡️', zt:'foe', d:'La cible subit +30 % de dégâts pendant 3 actions.' },
  { id:'sp_m_titan', n:'Fureur du titan', ev:'bomb', fx:'bolt', c:10, k:1.5, zn:1, zk:0.6, sn:0.4, vl:0.2, lh:0.3, rar:4, w:0, ms:1, col:'#e86a4a', ico:'🔱', zt:'foes', d:'Frappe TOUS les adversaires, 40 % d’assommer, +20 % subis, 30 % de vol de vie. Signature légendaire.' },
  { id:'sp_m_coup', n:'Coup de maillet', ev:'bomb', fx:'bolt', c:5, k:1.0, rar:0, w:0, ms:1, col:'#e86a4a', ico:'🔨', zt:'foe', d:'Un coup de maillet. Coup de base du Briseur.' },
  { id:'sp_m_fissure', n:'Fissure', ev:'bomb', fx:'bolt', c:5, k:0.9, vl:0.2, rar:1, w:0, ms:1, col:'#e86a4a', ico:'🪨', zt:'foe', d:'La cible subit +20 % de dégâts pendant 3 actions.' },
  { id:'sp_m_secousse', n:'Secousse', ev:'bomb', fx:'bolt', c:4, k:0.8, zn:1, zk:0.3, sn:0.2, rar:1, w:0, ms:1, col:'#e86a4a', ico:'🌍', zt:'foes', d:'Frappe TOUS les adversaires, 20 % d’assommer.' },
  { id:'sp_m_etourd', n:'Étourdir', ev:'bomb', fx:'bolt', c:6, k:1.1, sn:0.4, rar:1, w:0, ms:1, col:'#e86a4a', ico:'💫', zt:'foe', d:'40 % d’assommer.' },
  { id:'sp_m_brise', n:'Brise-garde', ev:'bomb', fx:'bolt', c:6, k:1.1, vl:0.3, wt:[0.85, 3], rar:2, w:0, ms:1, col:'#e86a4a', ico:'🛡️', zt:'foe', d:'+30 % de dégâts subis et −15 % de dégâts infligés par la cible.' },
  { id:'sp_m_enclume', n:'Enclume', ev:'bomb', fx:'bolt', c:9, k:1.6, if:'stun', ifm:0.8, rar:2, w:0, ms:1, col:'#e86a4a', ico:'⚒️', zt:'foe', d:'+80 % de dégâts sur une cible assommée.' },
  { id:'sp_m_seisme', n:'Séisme', ev:'bomb', fx:'bolt', c:6, k:1.0, zn:1, zk:0.5, sn:0.3, rar:2, w:0, ms:1, col:'#e86a4a', ico:'🌋', zt:'foes', d:'Frappe TOUS les adversaires, 30 % d’assommer.' },
  { id:'sp_m_fracas', n:'Fracas', ev:'bomb', fx:'bolt', c:7, k:1.2, hd:1, rar:2, w:0, ms:1, col:'#e86a4a', ico:'💥', zt:'foe', d:'La cible perd 1 tour.' },
  { id:'sp_m_pilon', n:'Pilon', ev:'bomb', fx:'bolt', c:10, k:1.5, vl:0.15, rar:2, w:0, ms:1, col:'#e86a4a', ico:'🧱', zt:'foe', d:'Un gros coup : +15 % de dégâts subis.' },
  { id:'sp_m_demol', n:'Démolition', ev:'bomb', fx:'bolt', c:9, k:1.4, vl:0.3, rar:2, w:0, ms:1, col:'#e86a4a', ico:'🏚️', zt:'foe', d:'+30 % de dégâts subis.' },
  { id:'sp_m_tonnerre', n:'Coup de tonnerre', ev:'bomb', fx:'bolt', c:7, k:1.1, zn:1, zk:0.5, sn:0.4, vl:0.2, rar:3, w:0, ms:1, col:'#e86a4a', ico:'⛈️', zt:'foes', d:'TOUS les adversaires : 40 % d’assommer et +20 % subis.' },
  { id:'sp_m_ecrasm', n:'Écrasement total', ev:'bomb', fx:'bolt', c:10, k:1.7, sn:0.35, if:'stun', ifm:1.5, rar:3, w:0, ms:1, col:'#e86a4a', ico:'🪓', zt:'foe', d:'+150 % de dégâts sur une cible assommée. Carte pivot.' },
  { id:'sp_m_chute', n:'Chute de pierre', ev:'bomb', fx:'bolt', c:8, k:1.3, hd:2, once:1, rar:3, w:0, ms:1, col:'#e86a4a', ico:'🗿', zt:'foe', d:'La cible perd 2 tours. Une fois par combat.' },
  { id:'sp_m_dieux', n:'Marteau des dieux', ev:'bomb', fx:'bolt', c:11, k:1.7, zn:1, zk:0.6, sn:0.5, vl:0.3, rar:4, w:0, ms:1, col:'#e86a4a', ico:'⚡', zt:'foes', d:'Frappe TOUS les adversaires : 50 % d’assommer, +30 % subis, ils perdent leur élan. Signature légendaire.' },
  { id:'sp_m_estoc', n:'Estoc', ev:'bomb', fx:'bolt', c:5, k:1.0, rar:0, w:0, ms:1, col:'#e86a4a', ico:'🤺', zt:'foe', d:'Une botte rapide. Coup de base du Duelliste.' },
  { id:'sp_m_fente', n:'Fente', ev:'bomb', fx:'bolt', c:5, k:1.0, vl:0.15, rar:1, w:0, ms:1, col:'#e86a4a', ico:'➡️', zt:'foe', d:'La cible subit +15 % de dégâts.' },
  { id:'sp_m_feinte', n:'Feinte', ev:'bomb', fx:'bolt', c:4, k:0.8, wt:[0.8, 3], rar:1, w:0, ms:1, col:'#e86a4a', ico:'🎭', zt:'foe', d:'La cible frappe 20 % moins fort pendant 3 actions.' },
  { id:'sp_m_cisaille', n:'Cisaille', ev:'bomb', fx:'bolt', c:5, k:0.9, zn:1, zk:0.4, rar:1, w:0, ms:1, col:'#e86a4a', ico:'✂️', zt:'foes', d:'Deux lames : frappe TOUS les adversaires.' },
  { id:'sp_m_pointe', n:'Pointe sanglante', ev:'bomb', fx:'bolt', c:6, k:1.1, vl:0.25, lh:0.2, rar:2, w:0, ms:1, col:'#e86a4a', ico:'🩸', zt:'foe', d:'+25 % de dégâts subis, et tu te soignes de 20 %.' },
  { id:'sp_m_dansante', n:'Danse des lames', ev:'bomb', fx:'bolt', c:8, k:1.3, rar:2, w:0, ms:1, col:'#e86a4a', ico:'💃', zt:'foe', d:'Une série rapide de coups.' },
  { id:'sp_m_desarm', n:'Désarmement', ev:'bomb', fx:'bolt', c:5, k:0.9, jam:2, wt:[0.7, 3], rar:2, w:0, ms:1, col:'#e86a4a', ico:'🪝', zt:'foe', d:'Les sorts de la cible reviennent 2 tours plus tard, −30 % de dégâts infligés.' },
  { id:'sp_m_double', n:'Double entaille', ev:'bomb', fx:'bolt', c:10, k:1.4, rar:2, w:0, ms:1, col:'#e86a4a', ico:'✖️', zt:'foe', d:'Deux lames, un coup : de gros dégâts.' },
  { id:'sp_m_estafil', n:'Estafilade', ev:'bomb', fx:'bolt', c:5, k:1.0, vl:0.25, rar:1, w:0, ms:1, col:'#e86a4a', ico:'🔪', zt:'foe', d:'La cible subit +25 % de dégâts.' },
  { id:'sp_m_parade', n:'Parade-riposte', ev:'bomb', fx:'bolt', c:6, k:1.0, lh:0.3, wt:[0.85, 3], rar:2, w:0, ms:1, col:'#e86a4a', ico:'🛡️', zt:'foe', d:'Tu te soignes de 30 % des dégâts, la cible frappe moins fort.' },
  { id:'sp_m_maitre', n:'Maître d’armes', ev:'bomb', fx:'bolt', c:8, k:1.2, hd:1, vl:0.3, rar:3, w:0, ms:1, col:'#e86a4a', ico:'🎓', zt:'foe', d:'La cible perd 1 tour et subit +30 % de dégâts. Carte pivot.' },
  { id:'sp_m_tempete', n:'Tempête d’acier', ev:'bomb', fx:'bolt', c:7, k:1.0, zn:1, zk:0.6, vl:0.15, wt:[0.8, 3], rar:3, w:0, ms:1, col:'#e86a4a', ico:'🌪️', zt:'foes', d:'Frappe TOUS les adversaires : +15 % subis, −20 % infligés.' },
  { id:'sp_m_ombre', n:'Pas d’ombre', ev:'bomb', fx:'bolt', c:7, k:1.2, hd:1, lh:0.2, rar:3, w:0, ms:1, col:'#e86a4a', ico:'🌑', zt:'foe', d:'La cible perd 1 tour, 20 % de vol de vie.' },
  { id:'sp_m_secrete', n:'Botte secrète', ev:'bomb', fx:'bolt', c:11, k:1.8, hd:1, vl:0.35, lh:0.3, rar:4, w:0, ms:1, col:'#e86a4a', ico:'🌟', zt:'foe', d:'La cible perd 1 tour, +35 % subis, 30 % de vol de vie. Signature légendaire.' },
  { id:'sp_t_coup', n:'Coup de bouclier', ev:'bomb', fx:'bolt', c:5, k:1.0, sn:0.15, rar:0, w:0, ms:1, col:'#e86a4a', ico:'🛡️', zt:'foe', d:'Un coup de bouclier : 15 % d’assommer. Coup de base du Rempart.' },
  { id:'sp_t_pare', n:'Parade-riposte', ev:'bomb', fx:'bolt', c:5, k:1.0, wt:[0.85, 3], rar:1, w:0, ms:1, col:'#e86a4a', ico:'🤺', zt:'foe', d:'La cible frappe 15 % moins fort pendant 3 actions.' },
  { id:'sp_t_prov', n:'Cri de défi', ev:'bomb', fx:'bolt', c:4, k:0.7, zn:1, zk:0.3, wt:[0.85, 3], rar:1, w:0, ms:1, col:'#e86a4a', ico:'📣', zt:'foes', d:'Tous les adversaires frappent 15 % moins fort pendant 3 actions.' },
  { id:'sp_t_mur', n:'Mur de boucliers', ev:'bomb', fx:'bolt', c:5, k:0.9, wt:[0.8, 3], lh:0.2, rar:1, w:0, ms:1, col:'#e86a4a', ico:'🧱', zt:'foe', d:'La cible frappe 20 % moins fort, et tu te soignes de 20 %.' },
  { id:'sp_t_bouscul', n:'Bousculade', ev:'bomb', fx:'bolt', c:6, k:1.0, zn:1, zk:0.5, sn:0.2, rar:2, w:0, ms:1, col:'#e86a4a', ico:'🐂', zt:'foes', d:'Frappe TOUS les adversaires, 20 % d’assommer.' },
  { id:'sp_t_riposte', n:'Riposte glorieuse', ev:'bomb', fx:'bolt', c:7, k:1.2, lh:0.35, wt:[0.8, 3], rar:2, w:0, ms:1, col:'#e86a4a', ico:'⚔️', zt:'foe', d:'Tu te soignes de 35 % des dégâts, la cible frappe 20 % moins fort.' },
  { id:'sp_t_ecrase', n:'Écrase-garde', ev:'bomb', fx:'bolt', c:6, k:1.1, vl:0.25, rar:2, w:0, ms:1, col:'#e86a4a', ico:'🔨', zt:'foe', d:'La cible subit +25 % de dégâts.' },
  { id:'sp_t_stoic', n:'Stoïcisme', ev:'bomb', fx:'bolt', c:5, k:0.9, lh:0.45, rar:2, w:0, ms:1, col:'#e86a4a', ico:'🗿', zt:'foe', d:'Tu te soignes de 45 % des dégâts infligés.' },
  { id:'sp_t_phalange', n:'Phalange', ev:'bomb', fx:'bolt', c:7, k:1.0, zn:1, zk:0.5, wt:[0.75, 3], lh:0.3, rar:3, w:0, ms:1, col:'#e86a4a', ico:'🔰', zt:'foes', d:'Frappe TOUS les adversaires : −25 % infligés, 30 % de vol de vie.' },
  { id:'sp_t_inebr', n:'Inébranlable', ev:'bomb', fx:'bolt', c:8, k:1.2, hd:1, lh:0.3, rar:3, w:0, ms:1, col:'#e86a4a', ico:'⛰️', zt:'foe', d:'La cible perd 1 tour, et tu te soignes de 30 %. Carte pivot.' },
  { id:'sp_t_ancre', n:'Ancrage', ev:'bomb', fx:'bolt', c:5, k:0.9, wt:[0.8, 3], lh:0.25, rar:1, w:0, ms:1, col:'#e86a4a', ico:'⚓', zt:'foe', d:'La cible frappe 20 % moins fort, tu te soignes de 25 %.' },
  { id:'sp_t_charge2', n:'Charge de bouclier', ev:'bomb', fx:'bolt', c:7, k:1.1, sn:0.3, vl:0.15, rar:2, w:0, ms:1, col:'#e86a4a', ico:'🐗', zt:'foe', d:'30 % d’assommer et +15 % de dégâts subis.' },
  { id:'sp_t_sentin', n:'Sentinelle', ev:'bomb', fx:'bolt', c:6, k:1.0, zn:1, zk:0.5, wt:[0.75, 3], rar:3, w:0, ms:1, col:'#e86a4a', ico:'🗼', zt:'foes', d:'Frappe TOUS les adversaires, −25 % infligés.' },
  { id:'sp_t_citad', n:'Citadelle', ev:'bomb', fx:'bolt', c:9, k:1.3, zn:1, zk:0.6, wt:[0.7, 3], vl:0.2, lh:0.4, rar:4, w:0, ms:1, col:'#e86a4a', ico:'🏰', zt:'foes', d:'Frappe TOUS les adversaires : −30 % infligés, +20 % subis, 40 % de vol de vie. Signature légendaire.' },
  { id:'sp_t_taille', n:'Taille lourde', ev:'bomb', fx:'bolt', c:6, k:1.1, rar:0, w:0, ms:1, col:'#e86a4a', ico:'⚔️', zt:'foe', d:'Un grand coup d’espadon. Coup de base de la Garde lourde.' },
  { id:'sp_t_balay', n:'Balayage', ev:'bomb', fx:'bolt', c:5, k:0.9, zn:1, zk:0.4, rar:1, w:0, ms:1, col:'#e86a4a', ico:'🌀', zt:'foes', d:'Frappe TOUS les adversaires.' },
  { id:'sp_t_fendre', n:'Fendre l’armure', ev:'bomb', fx:'bolt', c:6, k:1.1, vl:0.25, rar:1, w:0, ms:1, col:'#e86a4a', ico:'🪓', zt:'foe', d:'La cible subit +25 % de dégâts.' },
  { id:'sp_t_garde', n:'Garde haute', ev:'bomb', fx:'bolt', c:5, k:0.9, wt:[0.8, 3], lh:0.2, rar:1, w:0, ms:1, col:'#e86a4a', ico:'🤲', zt:'foe', d:'La cible frappe 20 % moins fort, tu te soignes de 20 %.' },
  { id:'sp_t_poids', n:'Poids du fer', ev:'bomb', fx:'bolt', c:7, k:1.2, sn:0.25, rar:2, w:0, ms:1, col:'#e86a4a', ico:'🏋️', zt:'foe', d:'25 % d’assommer.' },
  { id:'sp_t_meule', n:'Meule', ev:'bomb', fx:'bolt', c:6, k:1.0, zn:1, zk:0.5, wt:[0.85, 3], rar:2, w:0, ms:1, col:'#e86a4a', ico:'⚙️', zt:'foes', d:'Frappe TOUS les adversaires, −15 % infligés.' },
  { id:'sp_t_encaisse', n:'Rendre les coups', ev:'bomb', fx:'bolt', c:8, k:1.3, lh:0.35, rar:2, w:0, ms:1, col:'#e86a4a', ico:'🔁', zt:'foe', d:'Gros coup, tu te soignes de 35 %.' },
  { id:'sp_t_ebranle', n:'Ébranler', ev:'bomb', fx:'bolt', c:6, k:1.0, hd:1, rar:2, w:0, ms:1, col:'#e86a4a', ico:'💢', zt:'foe', d:'La cible perd 1 tour.' },
  { id:'sp_t_colosse', n:'Posture du colosse', ev:'bomb', fx:'bolt', c:9, k:1.4, vl:0.25, wt:[0.8, 3], lh:0.25, rar:3, w:0, ms:1, col:'#e86a4a', ico:'🦾', zt:'foe', d:'+25 % subis, −20 % infligés, 25 % de vol de vie. Carte pivot.' },
  { id:'sp_t_mur2', n:'Rempart vivant', ev:'bomb', fx:'bolt', c:7, k:1.1, zn:1, zk:0.5, lh:0.4, rar:3, w:0, ms:1, col:'#e86a4a', ico:'🧍', zt:'foes', d:'Frappe TOUS les adversaires, 40 % de vol de vie.' },
  { id:'sp_t_cuirass', n:'Charge cuirassée', ev:'bomb', fx:'bolt', c:7, k:1.2, sn:0.25, lh:0.2, rar:2, w:0, ms:1, col:'#e86a4a', ico:'🐘', zt:'foe', d:'25 % d’assommer, tu te soignes de 20 %.' },
  { id:'sp_t_rempar2', n:'Mur d’acier', ev:'bomb', fx:'bolt', c:6, k:1.0, zn:1, zk:0.5, wt:[0.8, 3], rar:2, w:0, ms:1, col:'#e86a4a', ico:'🧱', zt:'foes', d:'Frappe TOUS les adversaires, −20 % infligés.' },
  { id:'sp_t_forteres', n:'Forteresse', ev:'bomb', fx:'bolt', c:8, k:1.3, hd:1, vl:0.2, rar:3, w:0, ms:1, col:'#e86a4a', ico:'🏯', zt:'foe', d:'La cible perd 1 tour, +20 % de dégâts subis.' },
  { id:'sp_t_guerre', n:'Seigneur de guerre', ev:'bomb', fx:'bolt', c:10, k:1.5, zn:1, zk:0.6, sn:0.35, vl:0.25, lh:0.35, rar:4, w:0, ms:1, col:'#e86a4a', ico:'👑', zt:'foes', d:'Frappe TOUS les adversaires : 35 % d’assommer, +25 % subis, 35 % de vol de vie. Signature légendaire.' },
  { id:'sp_t_pique', n:'Piqûre', ev:'bomb', fx:'bolt', c:4, k:0.9, rar:0, w:0, ms:1, col:'#e86a4a', ico:'🗡️', zt:'foe', d:'Une piqûre rapide. Coup de base de l’Esquive.' },
  { id:'sp_t_elusif', n:'Pas esquivé', ev:'bomb', fx:'bolt', c:4, k:0.8, wt:[0.8, 3], rar:1, w:0, ms:1, col:'#e86a4a', ico:'💨', zt:'foe', d:'La cible frappe 20 % moins fort pendant 3 actions.' },
  { id:'sp_t_contre', n:'Contre-attaque', ev:'bomb', fx:'bolt', c:6, k:1.1, lh:0.3, rar:1, w:0, ms:1, col:'#e86a4a', ico:'↩️', zt:'foe', d:'Tu te soignes de 30 % des dégâts.' },
  { id:'sp_t_feinte2', n:'Feinte glissante', ev:'bomb', fx:'bolt', c:5, k:0.9, hd:1, rar:1, w:0, ms:1, col:'#e86a4a', ico:'🎭', zt:'foe', d:'La cible perd 1 tour.' },
  { id:'sp_t_tourn', n:'Valse des lames', ev:'bomb', fx:'bolt', c:6, k:1.0, zn:1, zk:0.5, wt:[0.85, 3], rar:2, w:0, ms:1, col:'#e86a4a', ico:'💃', zt:'foes', d:'Frappe TOUS les adversaires, −15 % infligés.' },
  { id:'sp_t_ombre', n:'Voile d’ombre', ev:'bomb', fx:'bolt', c:5, k:0.9, jam:2, wt:[0.75, 3], rar:2, w:0, ms:1, col:'#e86a4a', ico:'🌫️', zt:'foe', d:'Les sorts de la cible reviennent 2 tours plus tard, −25 % infligés.' },
  { id:'sp_t_taillad', n:'Taillade vive', ev:'bomb', fx:'bolt', c:7, k:1.2, vl:0.25, lh:0.25, rar:2, w:0, ms:1, col:'#e86a4a', ico:'🔪', zt:'foe', d:'+25 % de dégâts subis, 25 % de vol de vie.' },
  { id:'sp_t_balise', n:'Marque de proie', ev:'bomb', fx:'bolt', c:5, k:0.8, vl:0.3, rar:2, w:0, ms:1, col:'#e86a4a', ico:'🎯', zt:'foe', d:'La cible subit +30 % de dégâts.' },
  { id:'sp_t_fantome', n:'Danse fantôme', ev:'bomb', fx:'bolt', c:7, k:1.1, hd:1, wt:[0.8, 3], rar:3, w:0, ms:1, col:'#e86a4a', ico:'👻', zt:'foe', d:'La cible perd 1 tour, −20 % infligés. Carte pivot.' },
  { id:'sp_t_brume', n:'Brume de lames', ev:'bomb', fx:'bolt', c:7, k:1.0, zn:1, zk:0.6, lh:0.3, wt:[0.8, 3], rar:3, w:0, ms:1, col:'#e86a4a', ico:'🌪️', zt:'foes', d:'Frappe TOUS les adversaires, 30 % de vol de vie, −20 % infligés.' },
  { id:'sp_t_vent', n:'Coup de vent', ev:'bomb', fx:'bolt', c:5, k:0.9, hd:1, rar:1, w:0, ms:1, col:'#e86a4a', ico:'🍃', zt:'foe', d:'La cible perd 1 tour.' },
  { id:'sp_t_lacer', n:'Lacérer', ev:'bomb', fx:'bolt', c:6, k:1.0, vl:0.25, lh:0.2, rar:2, w:0, ms:1, col:'#e86a4a', ico:'🩸', zt:'foe', d:'+25 % subis, 20 % de vol de vie.' },
  { id:'sp_t_mirage', n:'Mirage', ev:'bomb', fx:'bolt', c:7, k:1.1, zn:1, zk:0.5, wt:[0.75, 3], lh:0.25, rar:3, w:0, ms:1, col:'#e86a4a', ico:'🪞', zt:'foes', d:'Frappe TOUS les adversaires, −25 % infligés, 25 % de vol de vie.' },
  { id:'sp_t_spectre', n:'Lame du spectre', ev:'bomb', fx:'bolt', c:10, k:1.6, hd:2, vl:0.3, lh:0.35, once:1, rar:4, w:0, ms:1, col:'#e86a4a', ico:'🌟', zt:'foe', d:'La cible perd 2 tours, +30 % subis, 35 % de vol de vie. Signature légendaire.' },
];
const ELSB = { sp_t_coup:3.2, sp_t_pare:3.2, sp_t_prov:3.2, sp_t_mur:3.2, sp_t_bouscul:3.2, sp_t_riposte:3.2, sp_t_ecrase:3.2, sp_t_stoic:3.2, sp_t_phalange:3.2, sp_t_inebr:3.2, sp_t_ancre:3.2, sp_t_charge2:3.2, sp_t_sentin:3.2, sp_t_citad:3.2, sp_t_taille:3.2, sp_t_balay:3.2, sp_t_fendre:3.2, sp_t_garde:3.2, sp_t_poids:3.2, sp_t_meule:3.2, sp_t_encaisse:3.2, sp_t_ebranle:3.2, sp_t_colosse:3.2, sp_t_mur2:3.2, sp_t_cuirass:3.2, sp_t_rempar2:3.2, sp_t_forteres:3.2, sp_t_guerre:3.2, sp_t_pique:4.8, sp_t_elusif:4.8, sp_t_contre:4.8, sp_t_feinte2:4.8, sp_t_tourn:4.8, sp_t_ombre:4.8, sp_t_taillad:4.8, sp_t_balise:4.8, sp_t_fantome:4.8, sp_t_brume:4.8, sp_t_vent:4.8, sp_t_lacer:4.8, sp_t_mirage:4.8, sp_t_spectre:4.8, sp_m_entaille:3.2, sp_m_hurl:3.2, sp_m_saigner:3.2, sp_m_pourf:3.2, sp_m_tourb:3.2, sp_m_balafre:3.2, sp_m_crane:3.2, sp_m_rage:3.2, sp_m_charge:3.2, sp_m_boucher:3.2, sp_m_berserk:3.2, sp_m_massacre:3.2, sp_m_ecorch:3.2, sp_m_titan:3.2, sp_m_coup:3.2, sp_m_fissure:3.2, sp_m_secousse:3.2, sp_m_etourd:3.2, sp_m_brise:3.2, sp_m_enclume:3.2, sp_m_seisme:3.2, sp_m_fracas:3.2, sp_m_pilon:3.2, sp_m_demol:3.2, sp_m_tonnerre:3.2, sp_m_ecrasm:3.2, sp_m_chute:3.2, sp_m_dieux:3.2, sp_m_estoc:3.2, sp_m_fente:3.2, sp_m_feinte:3.2, sp_m_cisaille:3.2, sp_m_pointe:3.2, sp_m_dansante:3.2, sp_m_desarm:3.2, sp_m_double:3.2, sp_m_estafil:3.2, sp_m_parade:3.2, sp_m_maitre:3.2, sp_m_tempete:3.2, sp_m_ombre:3.2, sp_m_secrete:3.2, sp_etincelle:6.0, sp_cendres:4.6, sp_attise:4.6, sp_four:4.6, sp_eruption:4.6, sp_calcine:7.5, sp_flambee:8.5, sp_mur:4.6, sp_cautere:7.5, sp_souffle:4.6, sp_infernal:4.6, sp_soleil:4.6, sp_givre:9.5, sp_flocon:9.5, sp_bise:7.0, sp_stalac:9.5, sp_choc:7.0, sp_gelee:7.0, sp_brisgl:7.0, sp_blizz:7.0, sp_foudroie:7.0, sp_arcsgl:7.0, sp_cristal:7.0, sp_tempo:7.0, sp_polaire:7.0, sp_aurore:7.0, sp_trait:3.6, sp_rayon:7.0, sp_siphon:3.6, sp_entrav:6.5, sp_marq:6.5, sp_onde:6.5, sp_stase:3.6, sp_dissip:3.6, sp_runes:6.5, sp_surch:7.0, sp_distord:3.6, sp_eclips2:3.6, sp_singul:3.6, sp_apogee:3.6, sp_arc:3.4, sp_dard:3, sp_chaine:3.4, sp_orage:3, sp_linceul:3.4, sp_toxine:2.6, sp_putref:8, sp_eclatpol:4.5, sp_rideau:3.2 }; for (const r of ELS) { const m = ELSB[r.id] || 2.2; r.c = Math.round(r.c*m); r.k = +(r.k*m).toFixed(2); } // mesuré (bench/posture.js, niv. 30) : à ×1 les sorts d'élément perdaient 0 à 6 pts ; ×2,2 → +6 à +15 (Pointe), +12 (Lance) en rareté haute
for (const r of ELS) { if (r.once) ONCE.push(r.id); SK[r.id] = { n:r.n, k:'Sort', w:r.w, rar:r.rar, c:r.col, d:r.d, zt:r.zt }; FUSD[r.id] = r; UPG[r.id] = SPM; ICO[r.id] = r.ico; ACT.push(r.id); SPELL1.push(r.id); SQS.add(r.id); IDS.push(r.id); }
for (let m = 0; m < 2; m++) for (let t = 0; t < 5; t++) TIERWS[m][t] = IDS.filter(k => !SK[k].ult && rarOf(k) === t && (m || !MSK.has(k))).reduce((a, k) => a + SK[k].w, 0); // le catalogue des tirages inclut les sorts d'élément
for (const k in ARCH) for (const [id] of ARCH[k].cards) if (SK[id]) SK[id].arch = k; for (const k of ['mage:pyro','mage:cryo','mage:arcan','melee:brute','melee:ecras','melee:lames','tank:rempart','tank:lourd','tank:esq']) for (const [id] of ARCH[k].cards) if (id.startsWith('sp_') && !['sp_etincelle','sp_givre','sp_trait','sp_m_entaille','sp_m_coup','sp_m_estoc','sp_t_coup','sp_t_taille','sp_t_pique'].includes(id)) SQS.delete(id); /* 21/12 : cartes d'archétype du Mage à rareté unique (sauf les 3 sorts de base) */ /* (les sorts d'élément existent seulement ici) */
RACES.elem.ok = [...(RACES.elem.ok || []), ...ELS.map(r => r.id)]; // l'Esprit manie tous les éléments
/* 19/12 (audit toutes races) : sorts d'élément propres à chaque race, selon son affinité (ELAF) */
const ELRC = { robot:['sp_arc','sp_chaine','sp_orage'], squelette:['sp_dard','sp_toxine','sp_putref','sp_pointe','sp_linceul'], orc:['sp_lance','sp_rideau','sp_deflag'], golem:['sp_lance','sp_deflag','sp_cage'] };
for (const rc in ELRC) if (RACES[rc]) RACES[rc].ok = [...(RACES[rc].ok || []), ...ELRC[rc]];
// affinités élémentaires affichées dans la fiche de race (effet : ELAF, js/11)
{ const T = { elem:['🌀 Éléments +20 % (foudre +25 %)', null], robot:[null, '🔌 Feu, givre et poison −15 %'], orc:[null, '🪓 Givre −20 %, foudre −15 %, poison −10 %'], golem:['🌋 Feu +10 %', '🗿 Foudre −20 %, givre −15 %, poison −10 %'], squelette:['☠️ Poison +20 %, givre +10 %', '🔥 Feu −20 %'] };
  for (const k in T) { const R = RACES[k]; if (!R) continue; if (T[k][0] && R.good) R.good.push(T[k][0]); if (T[k][1] && R.bad) R.bad.push(T[k][1]); } }
const RSKL = Object.keys(SK).filter(k => SK[k].race);
const topSk = b => b.sk.find(x => SK[x] && !SK[x].inn) || b.sk[0]; // première compétence « choisie » (l’Orbe d’énergie est innée)
const RACEOK = {}; for (const k in RACES) if (k !== 'humain') RACEOK[k] = new Set([...RCOMMON, ...(RACES[k].ok || [])]);
for (const k in RACES) if (RACES[k].sp === 'str') RACEOK[k].delete('arcane');
// races purement magiques : ni armes de corps à corps, ni Force de taureau
for (const k in RACES) if (RACES[k].arc) { RACEOK[k] = new Set([...RCOMMON0].filter(id => SK[id].k === 'Booster' || ['pierre','acro','contre','premier'].includes(id)).concat(RACES[k].ok || [])); RACEOK[k].delete('hercule'); }
const isArc = f => !!(RACES[raceOf(f)] || {}).arc;
const XCMB = { mage:0.85, pois:1.6, heal:0.4 }; // 18/12 : part de la Magie dans l'attaque de base magique (le soutien frappe bien moins fort que le Mage)
const xcMagic = f => !!(f && f.__xc && XCMB[String(f.__xc).split(':')[0]]); // classes Mage, Empoisonneur, Soigneur = attaque de base MAGIQUE (Magie, pas Force)
const atwOf = (f, e) => isArc(f) ? e.mag*0.75 : xcMagic(f) ? e.mag*XCMB[String(f.__xc).split(':')[0]] : e.str;
const atw = a => atwOf(a.f, a.s);
const raceOf = b => (b && ((b.look && b.look.race) || b.race)) || 'humain';
let DUNOK = false; // vrai seulement pendant un tirage de donjon
const okRace = (r, id) => { const v = SK[id]; if (!v) return false; if (v.cls) return true; if (v.dun) return DUNOK; if (v.race) return v.race === r; return r === 'humain' || (!!RACEOK[r] && RACEOK[r].has(id)); };
const RPC = {};
function racePool(race){ const key = race + (MON ? 'm' : ''); return RPC[key] || (RPC[key] = IDS.filter(k => !SK[k].ult && okRace(race, k) && (MON || !MSK.has(k))).concat(RSKL.filter(k => SK[k].race === race && !SK[k].ult && !SK[k].inn))); }
function racePChance(id){ const L = racePool(SK[id].race), t = rarOf(id); return TIERP[t]*SK[id].w/(L.filter(k => rarOf(k) === t).reduce((a, k) => a + SK[k].w, 0) || 1); }
const immun = (x, k) => { if (k === 'tox' && x.f && x.f.__fo) return false; /* monstres d'expédition/Traversée : le poison les atteint (sinon l'Empoisonneur est inutile) */ const r = RACES[raceOf(x.f)]; return !!(r && r.imm && r.imm.includes(k)); };
// Copie du combattant où chaque carte de race s'ajoute à son mécanisme d'origine (alias) : le moteur de combat ne voit que des cartes connues
const rAl = f => { if (hasHands(f) && f.sk.some(isShield) && handsUsed(f) > 2) f = fixHands(Object.assign({}, f, { sk:f.sk.slice() })); /* plus de deux mains (arme à deux mains, ou deux armes à une main, + bouclier) : pas de bouclier en combat (parade, coup de bouclier) */ if (!f.sk.some(k => SK[k] && SK[k].alias)) return f; const lv = Object.assign({}, f.lv || {}), sk = f.sk.slice(); for (const k of f.sk) { const a = SK[k] && SK[k].alias; if (a && !sk.includes(a)) { sk.push(a); if (lv[k]) lv[a] = lv[k]; } } return Object.assign({}, f, { sk, lv }); };
const KINDS = ['Sort','Technique','Passif','Booster','Arme','Animal','Ultime'];
const COMBOS = [
  { a:'givre', b:'eclair', n:'Supraconducteur', d:'L’éclair inflige ×2,5 à un adversaire gelé.' },
  { a:'feu', b:'givre', n:'Fonte', d:'Le feu sur un adversaire gelé fait fondre la glace : dégâts doublés.' },
  { a:'feu', b:'pyro', n:'Brasier', d:'Tes brûlures font deux fois plus mal.' },
  { a:'vampire', b:'rage', n:'Frénésie', d:'En rage, le vampirisme soigne deux fois plus.' },
  { a:'bouclier', b:'contre', n:'Riposte parfaite', d:'Chaque blocage déclenche une riposte.' },
  { a:'acro', b:'contre', n:'Danseur', d:'Chaque esquive déclenche une riposte.' },
  { a:'bond', b:'marteau', n:'Séisme', d:'Le bond écrasant étourdit l’adversaire.' },
  { a:'rafale', b:'dague', n:'Mille entailles', d:'La rafale frappe cinq fois au lieu de trois.' },
  { a:'feu', b:'meteore', n:'Apocalypse', d:'Le météore fait 40 % de dégâts en plus et étourdit.' },
  { a:'ombre', b:'poison', n:'Lame empoisonnée', d:'La frappe de l’ombre empoisonne.' },
  { a:'bombe', b:'pyro', n:'Artificier', d:'La bombe enflamme l’adversaire.' },
  { a:'filet', b:'bond', n:'Piège', d:'Après le filet, bond écrasant immédiat : critique garanti.' },
  { a:'phenix', b:'feu', n:'Renaissance ardente', d:'En renaissant, le phénix brûle l’adversaire.' },
  { a:'chien', b:'panthere', n:'Meute', d:'Le chien et le loup chassent ensemble : tes animaux mordent 40 % plus fort.' },
  { a:'chat', b:'acro', n:'Agilité féline', d:'Ton chat devient presque impossible à toucher.' },
  { a:'grizzly', b:'colosse', n:'Force de la nature', d:'Ton ours a 50 % de vie en plus.' },
  { a:'fouet', b:'filet', n:'Dompteur', d:'Un claquement de fouet : le filet immobilise un tour de plus.' },
  { a:'gourdin', b:'rage', n:'Colère du gourdin', d:'En rage, le gourdin étourdit une fois sur trois.' },
  { a:'baton', b:'bouclier', n:'Garde parfaite', d:'Bâton en main, +10 % de chance de parer.' },
  { a:'lance', b:'premier', n:'Charge', d:'Le premier coup du combat se fait à la lance : critique garanti.' },
  { a:'tornade', b:'givre', n:'Blizzard', d:'La tornade gèle aussi l’adversaire (60 %).' },
];
// Combos majeurs à 3 cartes : secrets, ils se dévoilent la première fois qu'un cogneur de l'écurie les déclenche
const COMBOS3 = [
  { s:['feu','givre','eclair'], n:'Trinité élémentaire', d:'Boule de feu, Souffle de givre et Éclair font 80 % de dégâts en plus.' },
  { s:['chien','panthere','chat'], n:'Horde', d:'Tes animaux ont 80 % de vie en plus et mordent 60 % plus fort.' },
  { s:['marteau','hache','gourdin'], n:'Forge du chaos', d:'Avec une arme lourde en main (marteau, hache, gourdin), chaque coup fait 20 % de dégâts en plus et a au moins 40 % de chance d’étourdir.' },
  { s:['ombre','poison','dague'], n:'Ombre mortelle', d:'La frappe de l’ombre frappe deux fois, et 20 % plus fort.' },
  { s:['filet','trident','bouclier'], n:'Rétiaire', d:'Le filet immobilise 2 tours de plus, et contre un adversaire pris dans le filet, chaque coup est critique.' },
];
const isMajor = n => COMBOS3.some(c => c.n === n);
const STATN = { str:'Force', agi:'Agilité', spd:'Vitesse', hp:'Vie', mag:'Magie' };
const STATK = ['str','agi','spd','hp','mag'];
const SKINS = ['#f2c9a0','#e0a878','#c68650','#9a6338','#6e4528','#f5d6b8'];
const HAIRS = ['#2b1d14','#5a3a1e','#a0522d','#d9a441','#e8e0d0','#b8342a','#3b3b46'];
const CLOTH = ['#c0392b','#2e6fb3','#3d8b40','#8e44ad','#d68910','#16717a','#b03a6f'];
const PANTS = ['#4a3426','#33415c','#3f3a2e','#5b2b2b','#2f4a3a'];
const SYL1 = ['Gro','Bal','Tor','Mak','Zul','Bru','Kra','Dor','Fen','Rok','Vil','Bar','Gna','Mor','Tag','Pil'];
const SYL2 = ['nak','tor','gus','mir','dek','bo','zar','lin','ok','rus','ouf','ac','ard','eux','ine'];
// Noms au hasard, accordés au personnage
const NM_A = ['Gro','Bal','Tor','Mak','Zul','Bru','Kra','Dor','Fen','Rok','Vil','Bar','Gna','Mor','Tag','Pil','Bou','Gar','Ska','Tro','Gru','Zor','Ram','Ost','Kor','Dra','Fla','Bri','Tam','Vor','Ruk','Bok'];
const NM_M = ['nak','tor','gus','dek','bo','zar','ok','rus','ouf','ard','ax','on','ul','rik','bert','mir','dan','ouk','ec','os'];
const NM_F = ['ina','ette','ia','ella','a','ise','ine','anna','ita','ola','ilde','ka','lyne','ie','ane','ora','essa','ya'];
const NM_T = { m:['le Terrible','la Masse','Poing-de-Fer','le Rugueux','Brise-Os','le Massif','Tête-Dure','le Cogneur','Gros-Bras','le Sanglier'],
  f:['la Terrible','la Furie','Poing-de-Fer','la Tigresse','Brise-Os','la Teigne','Tête-Dure','la Cogneuse','la Louve','la Tornade'] };
// Liste noire minimale (générateur et codes d'amis)
const BAD = ['rambo','paki','nazi','pute','con ','bite','merd','fuck','shit','nigg','fag','pd ','encul','salop','batar','cul '];
const badName = n => { const x = (n || '').toLowerCase() + ' '; return BAD.some(w => x.includes(w)); };
// noms propres à chaque race (robots : désignations techniques ; squelettes : os et tombes ; orcs : sons rauques ; golems : roches ; esprits : souffles)
const RACENM = {
  robot:{ a:['Ax','Byte','Cyber','Dyna','Ferro','Giga','Hexa','Ion','Kilo','Lumi','Méca','Nano','Octo','Proto','Quanta','Servo','Techno','Volt','Zéta','Chrono','Turbo','Opti'], b:['tron','bot','ix','oïd','on','or','ex','is','us','max','core','nox'], num:true },
  squelette:{ a:['Os','Skel','Crâne','Tibi','Fémur','Mort','Spec','Nécro','Grim','Cryp','Tomb','Rat','Osse','Pâle'], b:['mor','ton','ax','us','ior','ule','ald','imus','ard','eus','tos'], t:['le Livide','Sans-Chair','l’Ossu','Tombe-Nuit','le Décharné','le Cliquetant'] },
  orc:{ a:['Gro','Thra','Mo','Ur','Gru','Zu','Ra','Du','Kra','Sna','Gho','Ug','Bo'], b:['k','sh','dush','gok','mash','zog','nak','uk','ug','ash'], bf:['ga','sha','ra','uka','za','nakha'], t:['Brise-Crâne','le Vert','Croc-Sanglant','Gueule-d’Ours','Fend-Tout'] },
  golem:{ a:['Gra','Pier','Roc','Basal','Gran','Ardo','Mont','Cail','Sile','Marbro','Schis','Lava'], b:['nit','ron','dor','lithe','rock','os','mur','on','ite','ax'], t:['de Pierre','le Taciturne','Mousse-Dure','l’Ancien','le Stoïque'] },
  elem:{ a:['Ael','Ser','Lum','Zeph','Ond','Ign','Aur','Sil','Nym','Eth','Orn','Vel'], b:['ia','ys','is','ael','ine','ora','ion','eth','ura','ene'], t:['du Vent','des Brumes','l’Éclat','la Lueur'] },
};
function raceName(race, sx){
  const R = RACENM[race]; let n = pick(R.a) + pick(race === 'orc' && sx === 'f' ? R.bf : R.b);
  if (R.num && rnd() < 0.5) n += '-' + (rnd() < 0.3 ? pick(['Alpha', 'Beta', 'Delta', 'Sigma', 'Omega']) : ri(1, 99));
  else if (R.t && rnd() < 0.3) { const t = n + ' ' + pick(R.t); if (t.length <= 16) n = t; }
  return badName(n) ? raceName(race, sx) : n;
}
function randName(sex, race){
  const sx = sex || (rnd() < 0.5 ? 'f' : 'm');
  if (race && RACENM[race]) return raceName(race, sx);
  let n = pick(NM_A) + pick(sx === 'f' ? NM_F : NM_M);
  if (rnd() < 0.35) { const t = n + ' ' + pick(NM_T[sx]); if (t.length <= 14) n = t; }
  return badName(n) ? randName(sx) : n;
}

const rnd = () => Math.random(), ri = (a,b) => a + Math.floor(rnd()*(b-a+1)), pick = a => a[Math.floor(rnd()*a.length)];
// mélange uniforme et reproductible (une clé aléatoire par élément, tri cohérent). L'ancien « sort(() => rnd() - 0.5) » n'est pas reproductible : V8 change le nombre d'appels du comparateur une fois la fonction optimisée, donc un même tirage seedé donnait un autre résultat au bout de quelques secondes (adversaires de référence, ⚡, aperçus de cartes).
const shuf = a => a.map(x => [rnd(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
function hash(s){ let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function seeded(seed){ let a = seed || 1; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fr = (v, d = 0) => v.toLocaleString('fr-FR', { maximumFractionDigits:d });
function chance(id){ return `1 chance sur ${fr(Math.max(2, Math.round(1/pChance(id))))}`; }

