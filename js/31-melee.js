// ---------- Mêlée : 5 contre 5 dans la même arène ----------
// Mêmes formules que le duel (dégâts, esquive, parade, critiques, sorts, états) ; chaque cogneur vise un ennemi au hasard,
// de préférence un proche (même couloir). Les animaux restent à la loge. Sorts de zone : tornade, bombe et météore touchent aussi des voisins.
// Événements : a = combattant global qui agit, d = sa cible, t = victime (brûlure, poison…), hpa = PV de tous après l'événement.
// ---------- Synergies de mêlée : chaque race présente donne un petit bonus à toute l'équipe, plus un bonus de diversité (les deux camps en profitent) ----------
const SYNB = { humain:['spd', 'Vitesse'], golem:['hp', 'PV'], orc:['str', 'Force'], robot:['mag', 'Magie'], squelette:['agi', 'Agilité'], elem:['mag', 'Magie'] }, SYNV = 0.05, SYND = [0, 0, 0.02, 0.04, 0.06, 0.06];
function meleeSyn(T){ // T : liste de cogneurs ; renvoie les bonus (multiplicateurs par statistique) et leur description
  const rs = [...new Set(T.map(raceOf))], m = { hp:1, str:1, agi:1, spd:1, mag:1 }, lines = [], dv = SYND[Math.min(5, rs.length)] || 0;
  for (const q of rs) { const b = SYNB[q]; if (!b) continue; m[b[0]] += SYNV; lines.push(`${RACES[q].i} ${RACES[q].n} : +${Math.round(SYNV*100)} % ${b[1]}`); }
  if (dv) { for (const k in m) m[k] += dv; lines.push(`🧬 Diversité (${rs.length} races) : +${Math.round(dv*100)} % à tout`); }
  return { m, lines };
}
// un combattant « à portée » (arme à distance, longue arme, magie, race sans mains) atteint toute l'équipe adverse, même derrière la première ligne
const reachOf = (f, s) => { s = s || eff(f); return !hasHands(f) || f.sk.filter(isWpn).some(k => SK[k].prof === 'dist' || SK[k].reach) || (s.mag > s.str*1.25); };
/* CARTES DE SOUTIEN (16/12, expédition à deux seulement) : tirées dans les offres d'expédition (b.xs, liste d'ids), jamais ailleurs. Effets sur l'ALLIÉ (l'autre cogneur du même camp). */
const XSUP = {
  // soins (à ton tour, quand un allié en a besoin)
  soin:{ n:'Soin du compagnon', ic:'💚', r:1, tg:1, d:'Quand un allié passe sous 55 % de vie, tu le soignes de 35 % de sa vie. Recharge 2 tours.' },
  sgroupe:{ n:'Soin de groupe', ic:'💖', r:2, tg:'all', d:'Quand un allié passe sous 60 % de vie, tu soignes toute l’équipe de {g} chacun. Recharge 3 tours.' },
  purif:{ n:'Purification', ic:'🌿', r:1, tg:1, d:'Un allié brûle, est empoisonné, gelé, étourdi ou pris au filet : tu le libères et le soignes de 10 %. Recharge 2 tours.' },
  rempart:{ n:'Rempart', ic:'🛡️', r:1, tg:1, d:'Quand un allié passe sous 65 % de vie : −40 % de dégâts subis pendant 3 tours. Recharge 3 tours.' },
  urgence:{ n:'Soin d’urgence', ic:'🚑', r:1, tg:1, d:'Quand un allié passe sous 40 % de vie, tu le soignes de 55 % de sa vie. Recharge 4 tours.' },
  ferveur:{ n:'Ferveur', ic:'🙏', r:2, tg:'all', d:'Quand un allié passe sous 50 % de vie, toute l’équipe est soignée de 15 % et libérée des états. Recharge 5 tours.' },
  renouv:{ n:'Renouveau', ic:'🌱', r:1, tg:1, d:'Quand un allié passe sous 75 % de vie, il récupère 12 % de sa vie à chacun de ses 3 prochains tours. Recharge 3 tours.' },
  aura:{ n:'Aura apaisante', ic:'🌸', r:2, tg:'all', d:'Quand un allié passe sous 75 % de vie, toute l’équipe récupère {h} de vie à chacun de ses 3 prochains tours. Recharge 5 tours.' },
  // provocation (tank : attirer les coups)
  provoc:{ n:'Provocation', ic:'📢', r:2, tg:'all', d:'Tu provoques toute l’équipe adverse : elle ne vise que toi pendant 2 tours, et tu subis −20 % de dégâts pendant ce temps. Recharge 5 tours.' },
  defi:{ n:'Défi', ic:'🤺', r:1, tg:1, d:'L’adversaire le plus dangereux ne vise que toi pendant 3 tours et inflige −15 % de dégâts. Recharge 5 tours.' },
  carapace:{ n:'Carapace', ic:'🐢', r:1, tg:1, d:'Tu es fait pour encaisser : +15 % de vie et −15 % de dégâts subis. Parfait avec Provocation ou Défi.' },
  // bonus (à ton tour, durée puis recharge)
  beni:{ n:'Bénédiction', ic:'🙏', r:2, tg:1, b:'buff', fx:'out', sg:1, d:'Ton allié le plus offensif inflige +{s} de dégâts pendant 3 tours. Recharge 4 tours.' },
  hymne:{ n:'Hymne guerrier', ic:'🎺', r:1, tg:'all', b:'buff', fx:'out', sg:1, d:'Toute ton équipe inflige +{a} de dégâts pendant 3 tours. Recharge 5 tours.' },
  egide:{ n:'Égide', ic:'🔰', r:1, tg:'all', b:'buff', fx:'in', sg:-1, d:'Toute ton équipe subit −{a} de dégâts pendant 3 tours. Recharge 5 tours.' },
  hate:{ n:'Hâte', ic:'💨', r:1, tg:'all', b:'buff', fx:'spd', sg:1, d:'Toute ton équipe gagne +{a} de Vitesse pendant 3 tours. Recharge 5 tours.' },
  // malus (à ton tour, durée puis recharge)
  fleau:{ n:'Fléau', ic:'☠️', r:2, tg:1, b:'malus', fx:'out', sg:-1, d:'L’adversaire le plus dangereux inflige −{s} de dégâts pendant 3 tours. Recharge 4 tours.' },
  malediction:{ n:'Malédiction', ic:'🕯️', r:1, tg:'all', b:'malus', fx:'out', sg:-1, d:'Toute l’équipe adverse inflige −{a} de dégâts pendant 3 tours. Recharge 5 tours.' },
  lenteur:{ n:'Lenteur', ic:'🐌', r:1, tg:'all', b:'malus', fx:'spd', sg:-1, d:'Toute l’équipe adverse perd {a} de Vitesse pendant 3 tours. Recharge 5 tours.' },
  brise:{ n:'Brise-armure', ic:'🔨', r:2, tg:'all', b:'malus', fx:'in', sg:1, d:'Toute l’équipe adverse subit +{a} de dégâts pendant 3 tours. Recharge 5 tours.' },
  // 16/12 : versions CIBLÉES des bonus et malus de zone (chaque effet existe en zone et sur une cible)
  protec:{ n:'Protection', ic:'🫧', r:1, tg:1, b:'buff', fx:'in', sg:-1, who:'hurt', k:0.5, d:'Ton allié le plus blessé subit −{s} de dégâts pendant 3 tours. Recharge 4 tours.' },
  celer:{ n:'Célérité', ic:'🪶', r:1, tg:1, b:'buff', fx:'spd', sg:1, k:0.6, d:'Ton allié le plus offensif gagne +{s} de Vitesse pendant 3 tours. Recharge 4 tours.' },
  entrave:{ n:'Entrave', ic:'⛓️', r:1, tg:1, b:'malus', fx:'spd', sg:-1, d:'L’adversaire le plus dangereux perd {s} de Vitesse pendant 3 tours. Recharge 4 tours.' },
  chant:{ n:'Chant sacré', ic:'🕊️', r:2, tg:'all', b:'buff', fx:'out', sg:1, k:0.55, stk:3, cdx:2, d:'Toute ton équipe inflige +{a} de dégâts ; les chants se CUMULENT (3 fois au plus, 3 tours chacun). Recharge 2 tours.' },
  oeilmal:{ n:'Mauvais œil', ic:'🧿', r:2, tg:1, b:'malus', fx:'out', sg:-1, k:0.45, stk:3, cdx:2, d:'L’adversaire le plus dangereux inflige −{s} de dégâts ; les malédictions se CUMULENT (3 fois au plus, 3 tours chacun). Recharge 2 tours.' },
  muraille:{ n:'Muraille', ic:'🧱', r:3, tg:'all', d:'Quand deux alliés ou plus passent sous 80 % de vie, toute l’équipe est protégée par un rempart pendant 2 tours. Recharge 5 tours.' },
  ferme:{ n:'Aura de fer', ic:'⛓️', r:2, tg:1, d:'Quand tu passes sous 60 % de vie, tu te soignes de 20 % de ta vie et tu gagnes un rempart d’un tour. Recharge 5 tours.' },
  danse:{ n:'Pas de danse', ic:'💃', r:2, tg:1, d:'Quand tu passes sous 85 % de vie, tu subis −22 % de dégâts et tu gagnes de la Vitesse pendant 3 tours. Recharge 5 tours.' },
  cassearm:{ n:'Casse-armure', ic:'⛏️', r:1, tg:1, b:'malus', fx:'in', sg:1, k:0.3, stk:3, cdx:2, d:'L’adversaire le plus dangereux subit +{s} de dégâts, qui se CUMULENT (3 fois au plus, 3 tours chacun). Recharge 2 tours.' },
  fissure:{ n:'Fissure', ic:'🪓', r:1, tg:1, b:'malus', fx:'in', sg:1, who:'hurt', d:'L’adversaire le plus blessé subit +{s} de dégâts pendant 3 tours. Recharge 4 tours.' },
  // 16/12 : ATTAQUES d'expédition, en zone ou sur une cible : personne n'est à l'abri (elles passent la provocation et le garde du corps)
  pluie:{ n:'Pluie de flèches', ic:'🏹', r:1, wn:'thr', tg:'all', at:'z', el:'feu', d:'Toute l’équipe adverse perd {z} de sa vie maximale, même derrière un tank. Recharge 5 tours.' },
  nova:{ n:'Nova arcanique', ic:'🌠', r:2, tg:'all', at:'z', el:'eclair', sl:1, d:'Toute l’équipe adverse perd {z} de sa vie maximale et perd 15 % de Vitesse pendant 3 tours. Recharge 5 tours.' },
  traque:{ n:'Tir du traqueur', ic:'🎯', r:1, wn:'thr', tg:1, at:'w', el:'feu', d:'L’adversaire le plus blessé, où qu’il soit, perd {u} de sa vie maximale (ni provocation ni garde du corps ne le protègent). Recharge 4 tours.' },
  neant:{ n:'Trait du néant', ic:'💫', r:2, tg:1, at:'p', el:'eclair', d:'L’adversaire le plus dangereux, où qu’il soit, perd {u} de sa vie maximale. Recharge 4 tours.' },
  // réactions (automatiques, sans prendre ton tour)
  garde:{ n:'Garde du corps', ic:'🫸', r:2, tg:1, d:'La moitié des coups qui visent un allié te visent à sa place, et tu encaisses −20 % de dégâts.' },
  lien:{ n:'Lien vital', ic:'💞', r:3, tg:1, d:'Une fois par combat, quand un allié tombe, tu lui donnes la moitié de ta vie pour le relever.' },
  marque:{ n:'Marque du chasseur', ic:'🎯', r:2, tg:1, d:'Tes coups marquent la cible : elle subit +35 % de dégâts (de toute l’équipe) pendant 2 tours.' },
  elan:{ n:'Élan partagé', ic:'⚡', r:2, tg:1, d:'Chacun de tes coups critiques fait rejouer plus tôt l’allié le plus blessé.' },
  ordre:{ n:'Ordre de bataille', ic:'🚩', r:2, tg:'all', m:[3, 5], d:'Ton équipe concentre ses coups : la moitié de ses attaques visent l’adversaire le plus blessé.' },
};
/* heal/grp : soins ; bv : force d'un bonus/malus SUR UNE CIBLE (+40 %) ; sur une équipe de n : bv × (1 + grp·(n − 1)) ÷ n par personne ; bd : durée (tours de la cible) ; bc/bc1 : recharge (équipe / une cible) */
/* 18/12 : 20 cartes de soutien/attaque de plus pour les paliers de maîtrise de classe (XCU, js/80) : mêmes mécanismes que les cartes existantes (bonus/malus, attaques), ak = multiplicateur de dégâts d'une attaque */
Object.assign(XSUP, {
  rugir:{ n:'Rugissement', ic:'🦁', r:1, tg:'all', b:'malus', fx:'out', sg:-1, k:0.8, d:'Toute l’équipe adverse inflige −{a} de dégâts pendant 3 tours. Recharge 5 tours.' },
  couvert1:{ n:'Couverture', ic:'🪖', r:1, tg:1, b:'buff', fx:'in', sg:-1, who:'hurt', k:0.9, d:'Ton allié le plus blessé subit −{s} de dégâts pendant 3 tours. Recharge 4 tours.' },
  seisme:{ n:'Séisme', ic:'🌋', r:2, tg:'all', at:'z', el:'feu', sl:1, ak:0.7, d:'Toute l’équipe adverse perd {z} de sa vie maximale et 15 % de Vitesse. Recharge 5 tours.' },
  entaille:{ n:'Entaille', ic:'🗡️', r:1, tg:1, b:'malus', fx:'out', sg:-1, k:1.2, d:'L’adversaire le plus dangereux inflige −{s} de dégâts pendant 3 tours. Recharge 4 tours.' },
  rompre:{ n:'Rompre la garde', ic:'💢', r:1, tg:1, b:'malus', fx:'in', sg:1, k:1.2, d:'L’adversaire le plus dangereux subit +{s} de dégâts pendant 3 tours. Recharge 4 tours.' },
  coupfatal:{ n:'Coup fatal', ic:'💥', r:2, tg:1, at:'w', el:'feu', ak:1.5, d:'L’adversaire le plus blessé perd {u} de sa vie maximale. Recharge 4 tours.' },
  charge:{ n:'Charge', ic:'🐗', r:2, tg:1, at:'p', el:'feu', ak:1.2, d:'L’adversaire le plus dangereux perd {u} de sa vie maximale. Recharge 4 tours.' },
  precis:{ n:'Tir précis', ic:'🎯', r:2, wn:'thr', tg:1, at:'p', el:'feu', ak:1.3, d:'L’adversaire le plus dangereux perd {u} de sa vie maximale. Recharge 4 tours.' },
  balle:{ n:'Balle perforante', ic:'🔩', r:2, wn:'thr', tg:1, at:'p', el:'feu', ak:1.1, pr:1, d:'L’adversaire le plus dangereux perd {u} de sa vie maximale ; la balle traverse les protections (rempart, bonus de défense) et les efface. Recharge 4 tours.' },
  volee:{ n:'Volée', ic:'🏹', r:1, wn:'thr', tg:'all', at:'z', el:'feu', ak:0.75, d:'Toute l’équipe adverse perd {z} de sa vie maximale. Recharge 5 tours.' },
  piege:{ n:'Piège', ic:'🪤', r:1, tg:'all', b:'malus', fx:'spd', sg:-1, d:'Toute l’équipe adverse perd {a} de Vitesse pendant 3 tours. Recharge 5 tours.' },
  faucon:{ n:'Œil de faucon', ic:'🦅', r:1, tg:1, b:'buff', fx:'out', sg:1, d:'Ton allié le plus offensif inflige +{s} de dégâts pendant 3 tours. Recharge 4 tours.' },
  couvert:{ n:'Tir de couverture', ic:'🛡️', r:1, tg:'all', b:'buff', fx:'in', sg:-1, k:0.6, d:'Toute ton équipe subit −{a} de dégâts pendant 3 tours. Recharge 5 tours.' },
  harcele:{ n:'Harcèlement', ic:'🌀', r:1, tg:1, b:'malus', fx:'out', sg:-1, d:'L’adversaire le plus dangereux inflige −{s} de dégâts pendant 3 tours. Recharge 4 tours.' },
  foudre:{ n:'Foudre en chaîne', ic:'⛓️', r:2, tg:'all', at:'z', el:'eclair', ak:0.9, d:'Toute l’équipe adverse perd {z} de sa vie maximale. Recharge 5 tours.' },
  drain:{ n:'Drain d’âme', ic:'👻', r:2, tg:1, at:'w', el:'eclair', ak:1.2, d:'L’adversaire le plus blessé perd {u} de sa vie maximale. Recharge 4 tours.' },
  gel:{ n:'Gel', ic:'❄️', r:1, tg:'all', b:'malus', fx:'spd', sg:-1, k:1.2, d:'Toute l’équipe adverse perd {a} de Vitesse pendant 3 tours. Recharge 5 tours.' },
  barriere:{ n:'Barrière arcanique', ic:'🔮', r:1, tg:1, b:'buff', fx:'in', sg:-1, who:'hurt', k:1.2, d:'Ton allié le plus blessé subit −{s} de dégâts pendant 3 tours. Recharge 4 tours.' },
  surcharge:{ n:'Surcharge', ic:'🔋', r:1, tg:1, b:'buff', fx:'out', sg:1, k:1.2, d:'Ton allié le plus offensif inflige +{s} de dégâts pendant 3 tours. Recharge 4 tours.' },
  eclipse:{ n:'Éclipse', ic:'🌑', r:1, tg:'all', b:'malus', fx:'out', sg:-1, d:'Toute l’équipe adverse inflige −{a} de dégâts pendant 3 tours. Recharge 5 tours.' },
  givrept:{ n:'Pointe de givre', ic:'🧊', r:2, tg:1, at:'p', el:'givre', ak:0.6, fz:1, d:'La cible la plus dangereuse perd {z} de sa vie maximale et est gelée (elle perd son prochain tour). Recharge 4 tours.' },
  morsure:{ n:'Morsure venimeuse', ic:'🐍', r:2, tg:1, at:'p', el:'poison', ak:0.6, pn:2, d:'La cible la plus dangereuse perd {z} de sa vie maximale et reçoit 2 marqueurs ☠️ de venin (à 4 : virulence). Recharge 4 tours.' },
  tirmulti:{ n:'Tir multiple', ic:'🎯', r:2, wn:'thr', tg:1, nt:3, at:'p', ak:0.4, d:'Une flèche sur chacun des 3 adversaires les plus dangereux ({z} de leur vie max chacun). Recharge 4 tours.' },
  machoires:{ n:'Pièges à mâchoires', ic:'🪤', r:2, wn:'thr', tg:'all', at:'z', ak:0.3, sl:1, d:'Toute l’équipe adverse perd {z} de sa vie max et est ralentie (−15 % de Vitesse, 3 tours). Recharge 5 tours.' },
  furie:{ n:'Furie sanglante', ic:'🩸', r:2, tg:1, at:'p', ak:0.5, ls:2.2, d:'Frappe la cible la plus dangereuse ({z} de sa vie max), jusqu’à ×3,2 selon TES vies perdues. Recharge 4 tours.' },
  estocade:{ n:'Estocade', ic:'🤺', r:2, tg:1, at:'p', ak:0.6, cr:0.4, cm:2.2, d:'Frappe la cible la plus dangereuse ({z} de sa vie max) : 40 % de chances de critique (×2,2). Recharge 4 tours.' },
  eclatv:{ n:'Éclat vengeur', ic:'🔆', r:2, tg:1, at:'p', ak:0.5, lm:2.5, d:'Frappe la cible la plus dangereuse ({z} de sa vie max), jusqu’à ×3,5 selon les vies perdues de ton équipe. Recharge 4 tours.' },
  fiole:{ n:'Fiole d’alchimiste', ic:'⚗️', r:2, tg:1, at:'p', el:'poison', ak:0.45, pn:1, hl:0.12, d:'Une fiole éclate sur la cible la plus dangereuse ({z} de sa vie max, 1 marqueur ☠️) et son vent guérisseur soigne l’allié le plus blessé de 12 %. Recharge 4 tours.' },
  lumiere:{ n:'Lumière sacrée', ic:'☀️', r:2, tg:1, at:'p', ak:0.5, hl:0.15, d:'Un rayon frappe la cible la plus dangereuse ({z} de sa vie max) et soigne l’allié le plus blessé de 15 % de sa vie. Recharge 4 tours.' },
  rappel:{ n:'Rappel arcanique', ic:'🌀', r:2, tg:'all', d:'Quand au moins deux alliés ont des cartes en recharge, toutes les recharges de l’équipe baissent de 2 tours. Recharge 5 tours.' },
  brasier:{ n:'Mur de flammes', ic:'🔥', r:2, tg:'all', at:'z', el:'feu', ak:0.3, bn:1, d:'Toute l’équipe adverse perd {z} de sa vie max et reçoit 1 marqueur 🔥 de brasier. Recharge 5 tours.' },
  detonation:{ n:'Détonation', ic:'💥', r:2, tg:1, at:'p', el:'feu', ak:0.5, dt:0.7, d:'La cible la plus dangereuse perd {z} de sa vie max, +70 % par marqueur 🔥 qu’elle porte (les marqueurs sont consommés). Recharge 4 tours.' },
  braise:{ n:'Cuve de braise', ic:'🌋', r:2, tg:1, at:'p', el:'feu', ak:0.7, bn:2, d:'La cible la plus dangereuse perd {z} de sa vie maximale et reçoit 2 marqueurs 🔥 de brasier (à 4 : embrasement). Recharge 4 tours.' },
  miasme:{ n:'Miasme', ic:'☣️', r:2, tg:'all', at:'z', el:'poison', ak:0.7, d:'Toute l’équipe adverse perd {z} de sa vie maximale. Recharge 5 tours.' },
});
const XSK = { heal:0.35, hpH:0.55, cdH:2, hpW:0.65, wall:3, cdW:3, cdP:2, pH:0.1, guard:0.5, gW:0.8, link:0.5, mark:0.35, markN:2, elan:0.8, coh:0.07, foc:0.85, foc2:0.6, grp:0.15, bv:0.55, bd:3, bc:5, bc1:4, cdG:3, gT:0.6, ord:0.5, bb:1.6, hot:0.12, hotT:3, hotH:0.75, cdR:3, cdA:5, tnA:2, tnA_in:-0.2, cdTA:5, tn1:3, tn1_out:-0.15, cdT1:5, tnH:0.35, cara:0.85, caraH:1.15, cohC:3, div:0.08, hf:0.15, hfm:0.35, atk:0.08, cdZ:5, cdU:4 };
const MPET = { on:true, every:3, s:0.6 }; /* 17/12 : familiers acteurs en mêlée (every = un coup tous les N actions du maître, s = part des familiers non attaquants) */
const xsGrp = (b, n) => b*(1 + XSK.grp*(Math.max(1, n || 1) - 1))/Math.max(1, n || 1); // effet de groupe PAR PERSONNE (plus fort sur 1 cible que sur 5)
const xsDesc = (k, n) => { n = Math.max(2, n || 2); const p = x => Math.round(100*x) + ' %'; const bm = (XSUP[k].b === 'buff' ? XSK.bb : 1)*(XSUP[k].k || 1); return XSUP[k].d.replace('{a}', p(xsGrp(XSK.bv, n)*bm)).replace('{s}', p(XSK.bv*bm)).replace('{g}', p(xsGrp(XSK.heal, n))).replace('{h}', p(xsGrp(XSK.hot, n))).replace('{z}', p(xsGrp(XSK.atk, n)*(XSUP[k].ak || 1))).replace('{u}', p(XSK.atk*(XSUP[k].ak || 1))) + (XSUP[k].wn ? ' Avec une arme à distance seulement (arc, boomerang…).' : ''); }; // texte adapté au mode (taille d'équipe)
const xsOk = (c, k) => !XSUP[k] || !XSUP[k].wn || (c.sk || []).some(w => SK[w] && isWpn(w) && (SK[w].thr || (SK[w].reach && SK[w].race && SK[w].race !== 'humain' && /canon|rail|tomahawk|lance d’os|^pic /i.test(SK[w].n)))); /* 17/12 : armes de tir/jet des autres races (Bras-canon, Lance-rail, Tomahawk, Lance d’os, Pic de terre) = armes à distance ; pas les fouets ni les hallebardes */ // 16/12 : cartes liées à une arme (Pluie de flèches, Tir du traqueur : arme à distance) proposées seulement si le cogneur la porte
const xsFor = n => Object.keys(XSUP).filter(k => !XSUP[k].m || XSUP[k].m.includes(n)); // cartes de soutien proposées dans ce mode ; coh : COHÉSION = +7 % de Force, Magie et PV à toute l'équipe par carte de soutien ; foc : chance qu'un adversaire d'expédition vise le plus blessé
/* mêlée manuelle : MANU = { who:Set des cogneurs (objets f) pilotés, ch, pos, need } ; a.f est le cogneur après rAl : on compare par nom */
let MXF = false; /* vrai pendant qu'une carte de soutien est lancée à la main (pas de seuil de déclenchement) */
const manXsTiles = a => { const T = []; for (const k of a.xs) { const v = XSUP[k]; if (!v) continue; if (!(['soin','sgroupe','purif','rempart','renouv','aura','urgence','ferveur','rappel','provoc','defi','muraille','ferme','danse'].includes(k) || v.at || v.fx)) continue; const cd = a.xcd[k] || 0; T.push({ id:'x:' + k, t:'xs', k, ok:!cd, cd, why:'' }); } if (a.f.sk.includes('potion')) T.push({ id:'x:potion', t:'xs', k:'potion', ok:!a.potion, cd:0, why:a.potion ? 'déjà utilisée' : '' }); return T; };
const mcOn = a => !!(MANU && MANU.who && a.side === 0 && MANU.who.has(a.f.name));
function simulateMelee(TA, TB){
  const SA = meleeSyn(TA).m, SB = meleeSyn(TB).m;
  TA = TA.map(rAl); TB = TB.map(rAl);
  const F = [];
  [TA, TB].forEach((T, side) => T.forEach((f, lane) => { const s = eff(f);
    F.push({ f, s, side, lane, i:F.length, hp:f.hpNow != null ? Math.max(1, Math.min(s.hp, Math.round(f.hpNow))) : s.hp, max:s.hp, burn:0, burnD:0, tox:0, toxD:0, frozen:false, stun:false, net:0, rise:false, reborn:false, potion:false,
      t:f.sk.includes('premier') ? -0.01*rnd() : rnd()*2/(s.spd + 3), held:0, lost:new Set(), stolen:[], chg:false, weak:1, sec:false, seen:new Set(), rbq:RMX.on && raceOf(f) === 'robot' ? 0 : undefined, osq:RSK.on && raceOf(f) === 'squelette' ? 0 : undefined, orq:ROK.on && raceOf(f) === 'orc' ? 0 : undefined, esk:ESK.on && raceOf(f) === 'elem', gok:GOK.on && raceOf(f) === 'golem', used:new Set(),
      cur:pick(f.sk.filter(isWpn)) || null, tempo:1, ars:hasHands(f) ? 0 : Math.max(0, f.sk.filter(isWpn).length - 1),
      ul:ultOwn(f), uc:ultOwn(f) ? Math.max(0, Math.min(UCH.full, f.ucNow != null ? f.ucNow : UCH.start)) : 0, wall:0, fury:0, xs:new Set((Array.isArray(f.xs) ? f.xs : []).filter(k => XSUP[k])), xcd:{}, bs:f.__bs ? (BOSSD[f.__bs] || ELITED[f.__bs] || null) : null }); }));
  for (const x of F) { const m = x.side ? SB : SA; x.s = Object.assign({}, x.s); for (const k in m) if (m[k] !== 1) x.s[k] *= m[k]; x.hp = x.max = x.s.hp; }
  /* 20/12 : BONUS DE STYLE — 3 / 5 / 7 cartes du style (cartes favorites pf + carte clé + cartes de soutien de la classe) = +Force/Magie/PV (SSB) */
  if (SSB.on && typeof XSTY !== 'undefined') for (const x of F) { const sb = styleBonus(x.f); if (sb > 0) { const m = 1 + sb; x.s.str *= m; x.s.mag *= m; x.s.hp *= m; x.hp = x.max = Math.round(x.s.hp); x.sbn = sb; } }
  /* classes d'expédition : cohésion plafonnée (cohC cartes de soutien) + bonus de DIVERSITÉ par classe différente (div) */
  { for (const side of [0, 1]) { let n = F.filter(x => x.side === side).reduce((p, x) => p + x.xs.size, 0); const cs = new Set(F.filter(x => x.side === side && x.f.__xc).map(x => String(x.f.__xc).split(':')[0])); if (cs.size) n = Math.min(n, XSK.cohC); const dv = cs.size > 1 ? XSK.div*(cs.size - 1) : 0; if (n || dv) for (const x of F) if (x.side === side) { const m = 1 + XSK.coh*n + dv; x.s.str *= m; x.s.mag *= m; x.s.hp *= m; x.hp = x.max = Math.round(x.s.hp); } }
    for (const x of F) if (x.xs.has('carapace')) { x.s.hp *= XSK.caraH; x.hp = x.max = Math.round(x.s.hp); } }
  const hfat = y => { const m = Math.max(XSK.hfm, 1 - XSK.hf*(y.hr || 0)); y.hr = (y.hr || 0) + 1; return m; }; // FATIGUE DES SOINS (16/12) : chaque soin de soutien reçu affaiblit les suivants sur la même cible (−15 %, plancher 35 %) : plusieurs soigneurs ne rendent plus une équipe immortelle
  const xcnt = (side, k) => F.filter(x => x.side === side && x.xs.has(k)).length, fxM = (x, k) => { let m = 1; for (const e of x.fx) if (e.k === k) m *= Math.max(0.2, 1 + e.v); return m; }; // bonus/malus actifs (durée)
  for (const x of F) x.fx = [];
  let cA = null; // combattant qui agit (ses bonus de dégâts s'appliquent à ses coups)
  // Mêlée : pas d'animaux sur le terrain, leurs rôles passent en effets sur le maître
  for (const x of F) {
    x.pl = { A:0, D:0, chat:0, biche:0, ad:0 };
    x.mp = x.f.sk.filter(isPet).map((uid, j) => { const id = SK[uid].dup || uid, r = PETROLE[id]; return { uid, j, d:petCmp(x.f, x.s, (SK[uid].pet.dmg*(1 + 0.012*((x.f.lvl || 1) - 1)) + petShare(x.f, x.s, uid).d)*(1 + bstP(x.f, 'm')))*dbM(x.f, uid)*(r === 'A' ? 1 : MPET.s) }; });
    for (const id of x.f.sk) if (isPet(id)) { const L = lvOf(x.f, id), r = PETROLE[id]; if (r === 'A') { x.pl.A = Math.max(x.pl.A, L); x.pl.ad = Math.max(x.pl.ad, petCmp(x.f, x.s, (SK[id].pet.dmg*(1 + 0.012*((x.f.lvl || 1) - 1)) + petShare(x.f, x.s, id).d)*(1 + bstP(x.f, 'm')))*dbM(x.f, id)); } else if (r === 'D') x.pl.D = Math.max(x.pl.D, L); else x.pl[PBEH[id] || id] = L; { const pi = x.f.pimb && x.f.pimb[id]; if (pi && (!x.pl.pi || pi.l > x.pl.pi.l)) x.pl.pi = { e:pi.e, l:pi.l, d:Math.max(3, SK[id].pet.dmg*(1 + 0.012*((x.f.lvl || 1) - 1))) }; } }
    if (x.pl.chat === 3) x.s.agi += 1;
    for (const id of Object.keys(x.f.qevo || {})) { const q = hasQ(x.f.sk, id) && qe(x.f, id); if (q && q.st) for (const k of Object.keys(q.st)) x.s[k] += q.st[k]; }
    if (hasS(x.f.sk, 'r_servo')) { x.s.agi += upv(x.f, 'r_servo'); x.s.spd += upv(x.f, 'r_servo'); } // robot : Servomoteurs
    if (x.pl.biche >= 2) { x.s[isArc(x.f) ? 'mag' : 'str'] += x.pl.biche === 3 ? 2 : 1; if (x.pl.biche === 3) x.s.agi += 1; }
  }
  const ev = []; let pend = [];
  const hsOf = x => { let h = x.__hs; if (!h) { h = new Set(x.f.sk); for (const k of x.f.sk) { const q = SK[k]; if (q && q.evo) h.add(q.evo); } x.__hs = h; } return h; }, has = (x,s) => hsOf(x).has(s), both = (x,a,b) => has(x,a) && has(x,b), U = (x,id) => { if (PASC.on) { const o = PASC.n[x.i] || (PASC.n[x.i] = {}); o[id] = (o[id] || 0) + 1; } return affU(x, id, upv(x.f, id)); }, all3 = (x,L) => L.every(k => has(x,k));
  const alive = side => F.filter(x => x.side === side && x.hp > 0), ally = x => F.filter(y => y !== x && y.side === x.side && y.hp > 0).reduce((p, q) => !p || q.hp/q.max < p.hp/p.max ? q : p, null); // l'allié le plus blessé
  const FORGE = ['marteau','hache','gourdin'], tri = x => { if (!all3(x, ['feu','givre','eclair'])) return 1; announce(x, 'Trinité élémentaire'); return 1.8; };
  const announce = (x,n) => { if (!x.seen.has(n)) { x.seen.add(n); pend.push({ k:'combo', a:x.i, n }); } };
  /* 18/12 robot : Plaques (une plaque amortit 60 % d'un coup), Analyse (critiques qui montent sur la même cible) */
  const platesF = (d, o) => { if (o.ult) return 1; if (d.pl === undefined) d.pl = has(d,'r_blind') ? Math.max(1, Math.round(U(d,'r_blind'))) : 0; if (d.pl > 0) { d.pl--; d.plN = 0; announce(d,'Plaque'); return RBK.pf; } return 1; };
  const stamp = e => { e.hpa = F.map(x => x.hp); e.uca = F.map(x => x.ul ? Math.round(x.uc) : -1); e.fxm = F.map(x => [x.wall > 0 ? 1 : 0, x.fury > 0 ? 1 : 0]); ev.push(e); };
  const addCh = (x, v) => { if (x.ul && !x.ucl && x.uc < UCH.full) x.uc = Math.min(UCH.full, x.uc + v*UCH.k); };
  const phHeal = (x, id) => { if (x.hp > 0 && x.hp < x.max && has(x, id)) { const g = Math.min(x.max - x.hp, Math.max(1, Math.round(x.max*U(x, id)))); x.hp += g; x.phg = (x.phg || 0) + g; } }; /* 31/12 : passifs de soin du pool de base ; le soin est annoncé au tour suivant (potion « régénération ») */
  const wpool = x => x.f.sk.filter(w => isWpn(w) && !x.lost.has(w)).concat(x.stolen);
  const flush = () => { for (const p of pend) { if (p.k === 'react' && p.dmg > 0) { const x = F[p.t]; p.dmg = x.hp > 0 ? hurt(x, p.dmg) : 0; } if (p.k === 'second') { const x = F[p.a]; if (x.hp <= 0) continue; x.hp = Math.min(x.max, x.hp + p.heal); } stamp(p); } pend = []; };
  const DV = ttkDiv(TA.concat(TB).reduce((x, f) => x + ((f && f.lvl) || 1), 0)/Math.max(1, TA.length + TB.length));
  const hurt = (d,v) => { v /= DV; if (d.bs && d.bs.cap) v = Math.min(v, Math.max(1, d.max*d.bs.cap)); if (set4(d.f) === 'mil') v *= 0.92; if (cA && cA.side !== d.side && cA.fx.length) v *= fxM(cA, 'out'); if (d.fx.length) v *= fxM(d, 'in'); if (d.wall > 0) v *= 0.6; if (d.xs.size && d.xs.has('garde')) v *= XSK.gW; if (d.xs.size && d.xs.has('carapace')) v *= XSK.cara; v = Math.max(1, Math.round(v)); let ab = 0; if (d.arm > 0) { ab = Math.min(d.arm, v); d.arm -= ab; } d.hp = Math.max(0, d.hp - (v - ab)); if (d.hp > 0 && !d.s4 && d.hp < d.max*0.3 && set4(d.f) === 'vei') { d.s4 = 1; d.hp = Math.min(d.max, d.hp + Math.round(d.max*0.1)); try { announce(d, 'Second vent'); } catch (_) {} } if (!d.hp && !d.s8 && set8(d.f) === 'rem') { d.s8 = 1; d.hp = 1; try { announce(d, 'Dernier rempart'); } catch (_) {} }
    if (!d.hp && !d.lk) { const gl = F.find(y => y !== d && y.side === d.side && y.hp > 1 && y.xs.has('lien')); if (gl) { d.lk = 1; const lv = Math.max(1, Math.round(gl.hp*XSK.link)); gl.hp -= lv; d.hp = lv; pend.push({ k:'combo', a:gl.i, n:'💞 Lien vital' }); } }
    if (!d.hp && has(d,'phenix') && !d.reborn) d.rise = true;
    if (d.hp > 0 && d.gok && GOK.on && (d.arm || 0) < d.max*GOK.cap) { d.gk = (d.gk || 0) + d.max*GOK.g; const gn = Math.floor(d.gk); if (gn > 0) { d.gk -= gn; armAdd(d, Math.min(gn, Math.max(1, Math.floor(d.max*GOK.cap - (d.arm || 0))))); announce(d, 'Roche'); } }
    if (d.hp > 0 && d.osq != null && RSK.on) { d.osq++; if (d.osq >= RSK.n) { d.osq = 0; pend.push({ k:'second', a:d.i, heal:Math.round(d.max*RSK.heal), n:'Réassemblage' }); } }
    if (d.hp > 0 && !d.sec && has(d,'second') && d.hp < d.max*0.3) { d.sec = true; d.burn = 0; d.tox = 0; pend.push({ k:'second', a:d.i, heal:Math.round(d.max*U(d,'second')) }); }
    return v; };
  /* 20/12 : boss et élites à mécanique en mêlée (Traversée à deux, expéditions) — mêmes règles qu'en duel (BOSSD/ELITED, js/11) ; l'appel de sbires devient un ralliement (soin et dégâts de toute l'équipe du boss) */
  const bossFx = (a, d, o) => { const nm = { enr:'Rage du ', heavy:'Coup écrasant', tox:'Venin ', wall:'Carapace', heal:'Régénération', call:'Ralliement des troupes', mark:'Proie marquée', stun:'Hurlement paralysant', drain:'Drain de vie' }[o.e];
    if (o.e === 'enr') { a.bk = 1 + (o.k - 1)*BOSSK.k*BOSSK.tm; a.bkN = o.n; } else if (o.e === 'wall') a.wall = Math.max(a.wall || 0, o.n);
    else if (o.e === 'heal') a.hp = Math.min(a.max, a.hp + Math.round(a.max*o.p));
    else if (o.e === 'heavy' || o.e === 'drain') { const v = hurt(d, d.max*o.p*BOSSK.p*BOSSK.tm*DV); if (o.e === 'drain') a.hp = Math.min(a.max, a.hp + Math.round(v*DV*0.6)); }
    else if (o.e === 'tox') { if (!immun(d, 'tox')) { d.toxD = Math.max(d.toxD || 0, Math.max(1, Math.round(d.max*o.p*BOSSK.p*BOSSK.tm*DV))); d.tox = Math.max(d.tox || 0, o.n); d.pois = true; } }
    else if (o.e === 'stun') d.stun = true;
    else if (o.e === 'mark') { d.vuln = o.n; d.vulnV = o.k; }
    else if (o.e === 'call') for (const y of F) if (y.side === a.side && y.hp > 0) { y.hp = Math.min(y.max, y.hp + Math.round(y.max*0.15)); y.fx = y.fx.filter(e => e.s !== 'call'); y.fx.push({ k:'out', v:1.25, t:3, s:'call' }); }
    push({ k:'combo', a:a.i, n:(o.e === 'enr' ? nm + (a.bs.n || '').split(' ').pop() : o.e === 'tox' ? 'Venin' : nm) }); };
  const bossTick = (a, d) => { const bs = a.bs; if (!bs || a.hp <= 0 || d.hp <= 0) return; a.bn = (a.bn || 0) + 1; if (a.bkN > 0) a.bkN--; a.bd = a.bd || {};
    if (bs.bz) { a.bk = 1 + bs.bz*BOSSK.k*BOSSK.tm*(1 - a.hp/a.max); a.bkN = 1; if (!a.bzS && a.hp < a.max*0.5) { a.bzS = 1; push({ k:'combo', a:a.i, n:'Fureur croissante' }); } }
    if (bs.se && a.bn > BOSSK.soft && !(a.bkN > 0)) { a.bk = 1 + BOSSK.sr*(a.bn - BOSSK.soft); a.bkN = 1; }
    bs.r.forEach(r => { if (r.every && a.bn % r.every === r.every - 1 && r.fx.some(o => o.e === 'heavy') && a.hp > 0 && d.hp > 0) push({ k:'combo', a:a.i, n:'⚠️ Il prépare un coup écrasant' }); });
    bs.r.forEach((r, i) => { if (a.hp <= 0 || d.hp <= 0) return; const go = r.every ? a.bn % r.every === 0 : (!a.bd[i] && a.hp <= a.max*r.at/100); if (!go) return; if (!r.every) a.bd[i] = 1; for (const o of r.fx) bossFx(a, d, o); }); };
  const react = (a, d, el, ref) => { // réaction : l'élément d'a rencontre l'état que d porte déjà (l'effet tombe après l'événement qui l'a causé)
    if (a === d || d.hp <= 0) return; let k = null, v = 0;
    if (el === 'givre' && d.burn > 0) { k = 'shock'; v = d.burn*d.burnD*RXK.shock; d.burn = 0; d.burnD = 0; }
    else if (el === 'feu' && d.tox > 0 && d.pois) { k = 'gas'; d.pois = false; v = d.tox*d.toxD*RXK.gas; d.tox = 0; d.toxD = 0; }
    else if (el === 'eclair' && cold(d) && !d.cond) { k = 'cond'; d.cond = true; v = (ref || 0)*RXK.cond; }
    if (k) { const ow = k === 'shock' ? d.bBy : k === 'gas' ? d.tBy : null, ally = ow != null && ow !== a.i && F[ow] && F[ow].side === a.side; pend.push({ k:'react', by:a.i, t:d.i, rx:k, n:RXN[k], el, dmg:Math.max(1, Math.round(v)), ally:ally ? 1 : 0 }); } /* 19/12 : ally = la réaction combine l'état posé par un ALLIÉ (combo d'équipe) */
  };
  const burn = (a,d,bm = 1) => { if (immun(d,'burn')) return; if (a !== d) react(a, d, 'feu'); let bd = Math.round((2 + Math.round(spw(a)*0.4))*bm*(a.ea || 1)*(1 + bst(a.f, 'sd'))); if (both(a,'feu','pyro')) { bd *= 2; announce(a,'Brasier'); } const st = d.burn > 0 ? Math.min(MARK.cap, (d.stB || 0) + 1) : 1; d.stB = st; if (MARK.on) bd = Math.round(bd*(1 + MARK.b*(st - 1))); d.burnD = d.burn > 0 ? Math.min(bd*3, d.burnD + bd) : bd; d.burn = 3; if (MARK.on && st >= MARK.cap && a !== d && d.hp > 0) { d.stB = 0; pend.push({ k:'react', by:a.i, t:d.i, rx:'shock', n:'Embrasement', el:'feu', dmg:Math.max(1, Math.round(d.burnD*d.burn*MARK.bx)) }); } else if (MARK.on && st >= 2) announce(a, '🔥 Brasier ×' + st); d.bBy = a.i; };
  const poison = (a,d,pm = 1) => { if (immun(d,'tox')) return; d.poo = a; if (has(a,'venin')) { pm *= 1 + CLSK.ven*(d.vn || 0); d.vn = Math.min(4, (d.vn || 0) + 1); } let bd = Math.round((2 + Math.round(spw(a)*0.35))*pm*(a.ea || 1)*(1 + bst(a.f, 'sd'))); let xt = 0; if (a !== d && imm(d) && d.hp > 0) { bd = Math.round(bd*RXK.tox); xt = RXK.toxT; pend.push({ k:'react', by:a.i, t:d.i, rx:'tox', n:RXN.tox, el:'poison', dmg:0 }); } // Intoxication : poison renforcé (et plus long) sur une cible immobile
    const sv = d.tox > 0 && d.pois ? Math.min(MARK.cap, (d.stV || 0) + (has(a, 'pv_dose') ? 2 : 1)) : 1; d.stV = sv; if (MARK.on) { bd = Math.round(bd*(1 + MARK.v*(sv - 1))); if (sv >= MARK.cap) { bd = Math.round(bd*MARK.vx/2); xt += 2; d.stV = 0; announce(a, '☠️ Virulence'); } else if (sv >= 2) announce(a, '☠️ Venin ×' + sv); } d.toxD = d.tox > 0 ? Math.min(bd*3, d.toxD + bd) : bd; d.tox = 4 + xt; d.pois = true; d.tBy = a.i; };
  const tfx = (a, d, w) => ({ burn, poison, hurt, addCh, react, base:() => base(a, w), pets:x => { splash(a, d, 2, 0.6, x*1.5); } });
  // cible : au hasard parmi les ennemis debout, pondéré par la proximité de couloir
  // Formation : les deux derniers de l'ordre (couloirs 3 et 4, au centre) forment la première ligne ; les trois autres sont à l'arrière.
  // Un combattant de mêlée vise la première ligne dans 75 % des cas tant qu'elle tient ; l'arme à distance, la magie ou une longue arme (lance, fouet) atteignent tout le monde.
  const reach = a => { if (a.rch == null) a.rch = reachOf(a.f, a.s); return a.rch; };
  const target = a => { if (a.tnt) { if (a.tnt.by.hp > 0) return a.tnt.by; a.tnt = null; } const d = target0(a); if (d) { const g = F.find(y => y !== d && y.side === d.side && y.hp > 0 && y.xs.has('garde')); if (g && rnd() < XSK.guard) return g; } return d; };
  const target0 = a => { if ((a.f.__fo && rnd() < (a.f.__fo === 2 ? XSK.foc2 : XSK.foc)) || (xcnt(a.side, 'ordre') && rnd() < XSK.ord)) { const E = alive(1 - a.side); if (E.length) return E.reduce((p, q) => q.hp/q.max < p.hp/p.max ? q : p); } let E = alive(1 - a.side); if (!E.length) return null; if (!reach(a)) { const fr = E.filter(d => d.lane >= 3); if (fr.length && fr.length < E.length && rnd() < 0.75) E = fr; } const w = E.map(d => 1/(1 + Math.abs(d.lane - a.lane))**2), tot = w.reduce((p, q) => p + q, 0);
    let r = rnd()*tot; for (let j = 0; j < E.length; j++) { r -= w[j]; if (r <= 0) return E[j]; } return E.at(-1); };
  const near = (d, n) => alive(d.side).filter(x => x !== d).sort((p, q) => Math.abs(p.lane - d.lane) - Math.abs(q.lane - d.lane) || rnd() - 0.5).slice(0, n);
  let ULX = null; // 17/12 : id de l'ultime en cours (les événements qu'il produit portent ux : animations spécifiques)
  const push = e => {
    if (ULX && e.k !== 'ult') e.ux = ULX;
    if (e.q == null && !e.ux && (QSPK[e.k] || (e.k === 'wt' && e.tn)) && F[e.a]) { const q = sqOf(F[e.a].f, QSPK[e.k] || e.tn); if (q > 0) e.q = q; }
    if (e.a != null && F[e.a] && F[e.a].why && (QSPK[e.k] || e.fn)) { e.why = F[e.a].why; F[e.a].why = null; }
    stamp(e); flush();
    for (let guard = 0; guard < 6; guard++) {
      const x = F.find(y => y.rise); if (!x) break;
      x.rise = false; x.reborn = true; x.hp = Math.round(x.max*U(x,'phenix')); x.burn = 0; x.tox = 0; x.frozen = false; x.stun = true; x.net = 0; x.held = 0;
      const o = { k:'phoenix', a:x.i };
      if (both(x,'phenix','feu')) { const d = target(x); if (d) { announce(x,'Renaissance ardente'); o.d = d.i; o.dmg = hurt(d, 6 + spw(x)); if (d.hp > 0) burn(x, d); o.ardent = true; } }
      stamp(o); flush();
    }
  };
  const weapon = (x, fw) => { const ws = wpool(x); const w = fw !== undefined ? fw : !ws.length ? null : pick(ws); x.cur = w; x.tempo = w ? SK[w].tempo*(1 - bst(x.f, 'wt') - ((assoc(x.f) || {}).spd || 0)) : 1; return w; };
  const parry = d => gfx(d.f, 'parry') + (has(d,'bouclier') ? U(d,'bouclier') : 0) + (wpool(d).reduce((m, w) => Math.max(m, wxv(d.f, w, 'parry') + mfx(d.f, w, 'parry')), 0) + (wpool(d).length ? ((assoc(d.f) || {}).parry || 0) : 0)) + (wpool(d).includes('baton') && both(d,'baton','bouclier') ? 0.1 : 0);
  const mul = (a,d) => { let m = (a.rdm || (a.rdm = rdmOf(a.f)))*(a.rbx || 1)*(a.orq != null ? 1 + (a.f && a.f.__xp ? ROK.kt : ROK.k)*Math.max(0, 1 - a.hp/a.max) : 1)*(a.osq > 0 ? 1 + RSK.dm*a.osq : 1)*(a.nt === 1 && a.f && a.f.sk && a.f.sk.includes('premier') ? PREM.k : 1)*(a.ea || 1)*(a.bkN > 0 ? a.bk : 1)*a.weak*(a.wk2n > 0 ? a.wk2 : 1)*(d.vuln > 0 ? 1 + d.vulnV : 1)*(a.rdm === undefined ? (a.rdm = 1 - (1 - ((RACES[raceOf(a.f)] || {}).dm || 1))*Math.min(1, (a.f.lvl || 1)/40)) : a.rdm); if (a.fury > 0) m *= 1 + ULTP.fm*U(a, a.ul); if (has(a,'rage') && a.hp < a.max*((qe(a.f,'rage') || {}).thr || 0.4)) m *= U(a,'rage'); if (has(d,'pierre') && !has(a,'brise') && !a.ig) m *= U(d,'pierre'); if (has(a,'brise')) m *= U(a,'brise'); if (has(a,'hargne')) m *= U(a,'hargne'); if (has(a,'r_surcad')) m *= 1 + U(a,'r_surcad')*(a.ht || 0); if (has(a,'r_analyse')) m *= 1 + U(a,'r_analyse')*((a.an && a.an[d.i]) || 0); if (has(a,'r_cible') && d.hp < d.max*0.5) m *= 1 + U(a,'r_cible'); if (has(a,'r_surt') && (d.stun || d.frozen || d.net > 0)) m *= 1 + U(a,'r_surt'); if (has(a,'s_rancune')) m *= 1 + U(a,'s_rancune')*(1 - Math.max(0, a.hp)/a.max); if (has(d,'g_strate')) m *= 1 - U(d,'g_strate')*(d.gs || 0); if (has(a,'g_revanche') && a.hp/a.max < d.hp/d.max) m *= 1 + U(a,'g_revanche'); if (has(a,'e_flux')) m *= 1 + U(a,'e_flux')*(a.fl || 0); if (has(a,'o_frenesie')) m *= 1 + U(a,'o_frenesie')*(a.oc || 0); if (has(a,'s_ossuaire')) m *= 1 + U(a,'s_ossuaire')*Math.min(3, ((a.mp || []).filter(p => p.hp === undefined || p.hp > 0)).length); if (has(a,'r_gyro') && a.hp > a.max*0.8) m *= 1 + U(a,'r_gyro'); m *= rpxMul(a, d, has, U); return Math.min(m, MULCAP); };
  const heal = (a,v) => {
    if ((!has(a,'vampire') && !(a.fury > 0)) || a.hp <= 0) return 0;
    let r = (has(a,'vampire') ? U(a,'vampire') : 0) + (a.fury > 0 ? 0.3 : 0); if (both(a,'vampire','rage') && a.hp < a.max*0.4) { r *= 2; announce(a,'Frénésie'); }
    const h = Math.min(a.max - a.hp, Math.round(v*r)); a.hp += h; return h;
  };
  const base = (a, w) => (3 + atwW(a, w)*1.2 + a.ars + (w ? wDmg(a.f, w)*fmOf(a, w)*(has(a,'maitre') ? U(a,'maitre') : 1) : 0))*hitLv(a.f.lvl);
  function hit(a, d, m, w, o = {}){
    if (a.dnc) { m *= 1 + a.dnc; a.dnc = 0; } if (w && a.mysq) { m *= 1.5; a.mysq = 0; }
    const W = w ? SK[w] : null, k2 = (o.w2 || (o.tech && TKW2.on)) && twoH(a.f, w) ? W2K : (w ? pairK(a.f, o) : 1); // arme à deux mains : le coup normal et les compétences de frappe qui le remplacent (Bond, Ombre, Rafale ; v1.502) frappent W2K fois plus fort (pas les ultimes)
    if (!o.sure) {
      const dodge = clamp(0.06 + dodgeAg(d.s.agi, a.s.agi) + (has(d,'acro') ? U(d,'acro') : 0) + (has(d,'e_ether') ? U(d,'e_ether') : 0) + (has(d,'repli') ? CLSK.rd*2*U(d,'repli') : 0) + gfx(d.f, 'dodge') + (set8(d.f) === 'omb' ? 0.1 : 0) + (d.f.__xd || 0) - ((w && SK[w].acc || 0) + (w ? mfx(a.f, w, 'acc') + 0.03*wlv(a.f, w) : 0)), 0.01, 0.45);
      if (d.ghost > 0) { d.ghost--; addCh(d, UCH.avoid); phHeal(d, 'ph_reconfort'); return { r:'dodge' }; }
      if (rnd() < dodge || (!d.mar && set4(d.f) === 'mar' && (d.mar = 1, rnd() < 0.5 && (announce(d, 'Pied léger'), true)))) { addCh(d, UCH.avoid); phHeal(d, 'ph_reconfort'); if (has(d,'repli')) d.dnc = Math.max(d.dnc || 0, 2*U(d,'repli')); if (set8(d.f) === 'omb') { d.dnc = Math.max(d.dnc || 0, 2); announce(d, 'Riposte fantôme'); } else if (set4(d.f) === 'pis') { d.dnc = Math.max(d.dnc || 0, 0.7); announce(d, 'Pas de côté'); } { const q = qe(d.f, 'acro'); if (q && q.dnc) d.dnc = q.dnc*qaf(d.f, 'acro'); } return { r:'dodge' }; }
      if (d.pl.D >= 2 && rnd() < (d.pl.D === 3 ? 0.2 : 0.14)) { addCh(d, UCH.avoid); phHeal(d, 'ph_reconfort'); return { r:'block', guard:true }; }
      if (!(W && W.pierce) && !(w && mfx(a.f, w, 'pierce')) && !has(a,'brise') && !o.pierce && rnd() < parry(d)) { if (d.cur && rnd() < mfx(d.f, d.cur, 'rip')) hurt(a, Math.max(1, Math.round(base(d, d.cur)*0.5))); { const q = qe(d.f, 'bouclier'); if (q && q.rip && d.cur !== 'baton' && rnd() < q.rip) hurt(a, Math.max(1, Math.round(base(d, null)*0.5))); } if (d.cur === 'baton' && both(d,'baton','bouclier')) announce(d,'Garde parfaite'); addCh(d, UCH.avoid); phHeal(d, 'ph_reconfort'); return { r:'block' }; }
    }
    let fc = o.crit; if (!fc && w) { const pf = mfx(a.f, w, 'perf'); if (pf && (a.pc = (a.pc || 0) + 1) % pf === 0) fc = true; } if (d.net > 0 && all3(a, ['filet','trident','bouclier'])) { fc = true; announce(a,'Rétiaire'); }
    const crit = fc || rnd() < (o.cb || 0) + 0.08 + critAg(a.s.agi) + (W && W.crit || 0) + (w ? bst(a.f, 'wc') : 0) + (w ? mfx(a.f, w, 'crit') + 0.06*wlv(a.f, w) : 0) + (has(a,'sang') ? 0.2 : 0) + (has(a,'aiguise') ? U(a,'aiguise') : 0);
    const dmg = hurt(d, platesF(d, o)*base(a, w)*k2*(0.85 + rnd()*0.3)*m*mul(a,d)*(crit ? 1.8 : 1)*(w && !o.ult && set8(a.f) === 'bru' && (a.b8 = (a.b8 || 0) + 1) % 3 === 0 ? (announce(a, 'Coup de grâce'), 2.5) : 1)*(w && !o.ult && set4(a.f) === 'pil' && d.hp < d.max*0.5 ? (announce(a, 'Pillage'), 1.25) : 1)*(w && !o.ult && set4(a.f) === 'sol' && (a.b4 = (a.b4 || 0) + 1) % 3 === 0 ? (announce(a, 'Coup appuyé'), 1.7) : 1)*(w && a.f.trvT && !o.ult && (a.tvc = (a.tvc || 0) + 1) % a.f.trvT === 0 ? 2 : 1)*(w && FORGE.includes(w) && all3(a, FORGE) ? 1.2 : 1)*imbM(a.f, w)*(1 + (w ? mfx(a.f, w, 'dm') + ((assoc(a.f) || {}).dm || 0) : 0)));
    const r = { r:'hit', dmg, crit };
    if (has(d,'e_flux') && dmg > 0) d.fl = Math.max(0, (d.fl || 0) - 2);
    if (has(d,'g_strate') && dmg > 0) d.gs = Math.min(5, (d.gs || 0) + 1);
    if (has(d,'o_frenesie') && dmg > 0) d.oc = Math.min(5, (d.oc || 0) + 1);
    if (has(a,'o_fracas') && !o.ult && dmg > 0 && d.hp > 0 && rnd() < U(a,'o_fracas')) { d.wk2 = 0.5; d.wk2n = 4; announce(a,'Fracasseur'); }
    if (has(a,'cmarque') && w && !o.ult && dmg > 0 && d.hp > 0 && (a.mk = (a.mk || 0) + 1) % CLSK.mk === 0) { d.vuln = Math.max(d.vuln || 0, 2); d.vulnV = Math.max(d.vulnV || 0, U(a,'cmarque')); announce(a,'Marque du chasseur'); }
    if (has(a,'venin') && w && !o.ult && dmg > 0 && d.hp > 0 && rnd() < U(a,'venin')) { poison(a, d, 1); announce(a,'Venin cumulé'); }
    if (has(d,'posture') && !o.ult && dmg > 0 && a.hp > 0 && (d.pq = (d.pq || 0) + 1) % POSTK.n === 0) { const nw = 1 - Math.min(0.6, U(d,'posture')); a.wk2 = a.wk2n > 0 ? Math.min(a.wk2, nw) : nw; a.wk2n = Math.max(a.wk2n || 0, POSTK.t); announce(d,'Posture de défi'); }
    { const tv = thornV(d, has, U); if (tv > 0 && !o.ult && !(W && W.thr) && dmg > 0 && a.hp > 0) { hurt(a, dmg*DV*tv); d.thr = (d.thr || 0) + dmg*tv; a.thH = 1; r.th = true; announce(d,'Épines'); } if (dmg > 0 && d.hp > 0) for (const id in ARMH) if (has(d,id)) armAdd(d, d.max*U(d,id)); }
    if (!o.ult) { if (crit) phHeal(a, 'ph_triomphe'); if (dmg > 0) phHeal(d, 'ph_encaisse'); addCh(a, crit ? UCH.crit : UCH.hit); d.ucl = 0; addCh(d, UCH.taken); }
    if (has(a,'pyro') && d.hp > 0 && rnd() < U(a,'pyro')) { burn(a,d,(qe(a.f,'pyro') || {}).bm || 1); r.burn = true; }
    let stc = (w ? wxv(a.f, w, 'stun') : 0) + (w ? mfx(a.f, w, 'stun') : 0);
    if (w === 'gourdin' && both(a,'gourdin','rage') && a.hp < a.max*0.4) { stc = 0.33; announce(a,'Colère du gourdin'); }
    if (w && FORGE.includes(w) && all3(a, FORGE)) { stc = Math.max(stc, 0.4); announce(a,'Forge du chaos'); }
    if (stc && d.hp > 0 && rnd() < stc) { d.stun = true; r.stun = true; }
    { const wk = IDP.on && w && !o.ult ? wStatOf(w) : null; if (wk && d.hp > 0 && rnd() < Math.min(IDP.cap[wk] || 0, (a.s[wk] || 0)*SDS*(IDP.k[wk] || 0))) { /* 31/12 : IDENTITÉ DE BUILD : l'arme tire un effet propre à sa stat (Force : choc ; Agilité : coup précis ; Vitesse : saignement ; Magie : brûlure ou givre) */
      if (wk === 'str') { if (!r.stun) { d.stun = true; r.stun = true; announce(a, 'Choc'); } } else if (wk === 'agi') { r.dmg += hurt(d, dmg*DV*IDP.ag); announce(a, 'Coup précis'); } else if (wk === 'spd') { if (!immun(d, 'tox')) { d.tox = Math.max(d.tox, 3); d.toxD = Math.max(d.toxD, Math.max(2, Math.round(dmg*0.3*DV))); r.tox = r.bleed = true; announce(a, 'Entaille'); } } else if (wk === 'mag') { if ((a.idm = !a.idm)) { burn(a, d); r.burn = true; announce(a, 'Braise'); } else if (frz(d, a, react)) { r.frz = true; announce(a, 'Givre'); } } } }
    if (w && d.hp > 0 && !immun(d, 'tox') && rnd() < mfx(a.f, w, 'bld')) { d.tox = Math.max(d.tox, 3); d.toxD = Math.max(d.toxD, Math.max(2, Math.round(dmg*0.3*DV))); r.tox = r.bleed = true; }
    { const im = imbOf(a.f, w); if (im && d.hp > 0) { r.im = im.e; const pr = imbPr(im)*(o.burst ? 1.4/o.burst : 1);
      if (rnd() < pr) { if (im.e === 'feu') { burn(a,d); r.burn = true; } else if (im.e === 'poison') { poison(a,d); r.tox = true; } else if (im.e === 'givre') { if (frz(d, a, react)) r.frz = true; } else { if (cold(d)) react(a, d, 'eclair', dmg); if (!r.stun && !cold(d)) { d.stun = true; r.stun = true; } } } } }
    { const pi = a.pl.pi; if (pi && d.hp > 0 && rnd() < IMBP[pi.e][pi.l - 1]*PIMEL[pi.e]) { r.im = pi.e; r.dmg += hurt(d, pi.d*pimbM(a.f, null, pi.l)*0.5*(0.85 + rnd()*0.3)); if (d.hp > 0) { if (pi.e === 'feu') { burn(a,d); r.burn = true; } else if (pi.e === 'poison') { poison(a,d); r.tox = true; } else if (pi.e === 'givre') { if (frz(d, a, react)) r.frz = true; } else { if (cold(d)) react(a, d, 'eclair', r.dmg); if (!r.stun && !cold(d)) { d.stun = true; r.stun = true; } } } } }
    { const te = o.tech && a.f.timb && a.f.timb[o.tech]; if (te && d.hp > 0) techApply(tfx(a,d,w), a, d, o.tech, r, o, te); }
    if (a.bombD > 0 && d.hp > 0) { r.dmg += hurt(d, a.bombD); a.bombD = 0; }
    r.heal = heal(a, dmg);
    if (a.xs.size) { if (a.xs.has('marque') && d.hp > 0) { d.vuln = Math.max(d.vuln || 0, XSK.markN); d.vulnV = Math.max(d.vulnV || 0, XSK.mark); } if (crit && a.xs.has('elan')) { const al = ally(a); if (al) al.t -= XSK.elan*10/(al.s.spd + 3); } }
    if (a.pl.A >= 2 && d.hp > 0) { d.tox = Math.max(d.tox, a.pl.A === 3 ? 3 : 2); d.toxD = Math.max(d.toxD, Math.max(2, Math.round(a.pl.ad*0.25))); r.tox = r.bleed = true; }
    if (a.pl.chat >= 2 && a.hp > 0 && a.hp < a.max) { const v = Math.min(a.max - a.hp, Math.round(a.max*(a.pl.chat === 3 ? 0.05 : 0.03))); a.hp += v; r.heal += v; }
    if (crit && has(a,'sang') && a.hp > 0) { const v = Math.min(a.max - a.hp, Math.round(a.max*U(a,'sang'))); a.hp += v; r.heal += v; }
    return r;
  }
  // éclaboussures d'un sort de zone sur les voisins de la cible
  const splash = (a, d, n, k, v0) => near(d, n).map(x => [x.i, hurt(x, v0*k*(0.9 + rnd()*0.2)*mul(a, x))]);
  const over = () => !alive(0).length || !alive(1).length;
  const ultGo = (a, d) => {
    const uid = a.ul, id = SK[uid].eng || uid, L = U(a, uid), Ld = L*ULTP.dm, O = { ult:true, sure:true };
    a.uc = 0; if (id === 'u_mur') a.wall = L > 1.4 ? 3 : 2; if (id === 'u_fureur') a.fury = ULTP.fd; push({ k:'ult', a:a.i, id:uid });
    if (id === 'u_titan') { const w = weapon(a), o = hit(a, d, 0.5*Ld, w, Object.assign({ crit:true }, O)); if (o.r === 'hit' && d.hp > 0 && rnd() < ULTP.tst) d.stun = true; push({ k:'smash', a:a.i, d:d.i, w, h:o }); }
    else if (id === 'u_tempete') { const w = weapon(a), hits = []; for (let i = 0; i < ULTP.tn && d.hp > 0; i++) hits.push(hit(a, d, ULTP.tk*Ld, w, { ult:true })); push({ k:'melee', a:a.i, d:d.i, w, hits, fast:true }); }
    else if (id === 'u_jugement') { const dmg = hurt(d, (3 + spw(a)*0.45 + d.max*0.2)*Ld*(0.9 + rnd()*0.2)*mul(a, d)); if (d.hp > 0) d.stun = true; push({ k:'bolt', a:a.i, d:d.i, dmg, sup:false, heal:0 }); }
    else if (id === 'u_pluie') { const dmg = hurt(d, (4 + spw(a)*0.65 + d.max*0.3)*Ld*(0.9 + rnd()*0.2)*mul(a, d)); if (d.hp > 0) { burn(a, d); if (rnd() < ULTP.pst) d.stun = true; } const also = splash(a, d, 2, 0.5, (4 + spw(a)*0.55)*L); push({ k:'meteor', a:a.i, d:d.i, dmg, apo:false, heal:0, also }); }
    else if (id === 'u_phenix') { const v = Math.min(a.max - a.hp, Math.round(a.max*0.14*L)); a.hp += v; push({ k:'potion', a:a.i, heal:v }); const dmg = hurt(d, (1 + spw(a)*0.2 + d.max*0.12)*Ld*(0.9 + rnd()*0.2)*mul(a, d)); if (d.hp > 0) burn(a, d); push({ k:'fire', a:a.i, d:d.i, dmg, thermal:false, heal:0 }); }
    else if (id === 'u_mur') { a.wall = L > 1.4 ? 3 : 2; }
    else if (id === 'u_meute') { const w = null, hits = []; for (let i = 0; i < 3 && d.hp > 0; i++) hits.push({ r:'hit', dmg:hurt(d, Math.max(a.pl.ad, 3 + a.s.str*0.3)*1.1*L*(0.85 + rnd()*0.3)*a.weak), crit:false }); push({ k:'melee', a:a.i, d:d.i, w, hits, fast:true }); }
    else if (id === 'u_zero') { const dmg = hurt(d, (2 + spw(a)*0.2 + d.max*0.16)*Ld*(0.9 + rnd()*0.2)*mul(a, d)); if (d.hp > 0 && frz(d, a, react)) { d.held = L > 1.2 ? 1 : 0; } push({ k:'ice', a:a.i, d:d.i, dmg, freeze:!!d.frozen, heal:0 }); }
    else if (typeof ULW !== 'undefined' && ULW[id]) { const u = ULW[id], ws = wpool(a).filter(x => wcls(x) === u.fam), w = weapon(a, ws.length ? pick(ws) : undefined), hits = []; let tot = 0, ok = 0;
      for (let i = 0; i < u.n && d.hp > 0; i++) { if (u.acc && rnd() > u.acc) { hits.push({ r:'dodge' }); continue; } const o = hit(a, d, u.k*Ld, w, Object.assign({ ult:true }, u.sure ? { sure:true } : {}, u.crit ? { crit:true } : {})); hits.push(o); if (o.r === 'hit') { ok++; tot += o.dmg || 0; } }
      if (ok && d.hp > 0) for (const ef of u.ef) {
        if (ef === 'bleed') { if (!immun(d, 'tox')) { d.tox = Math.max(d.tox || 0, 3); d.toxD = Math.max(d.toxD || 0, Math.max(2, Math.round(tot*0.3))); } }
        else if (ef === 'pois') { if (!immun(d, 'tox')) poison(a, d, 1 + 0.15*ok); }
        else if (ef === 'vuln') { d.vuln = 3; d.vulnV = 0.3; }
        else if (ef === 'stun') { if (!d.stun && !cold(d) && rnd() < 0.8) d.stun = true; }
        else if (ef === 'weak') { d.wk2 = 0.7; d.wk2n = 4; }
        else if (ef === 'drain') { const g = Math.round(tot*0.4); a.hp = Math.min(a.max, a.hp + g); }
        else if (ef === 'delay') { if (d.t != null) d.t += 0.5; }
        else if (ef === 'knock') { d.held = Math.max(d.held || 0, 1); d.frozen = false; }
        else if (ef === 'brk') { d.arm = 0; d.vuln = Math.max(d.vuln || 0, 2); d.vulnV = Math.max(d.vulnV || 0, 0.2); } }
      push({ k:'melee', a:a.i, d:d.i, w, hits, fast:true, ux:uid }); }
    else if (id === 'u_fureur') { a.fury = ULTP.fd; }
    else if (id === 'u_sang') { const w = weapon(a), o = hit(a, d, ULTP.sk*Ld, w, Object.assign({}, O)); if (o.r === 'hit') { const g2 = Math.min(a.max - a.hp, o.dmg); a.hp += g2; o.heal = (o.heal || 0) + g2; } push({ k:'smash', a:a.i, d:d.i, w, h:o }); }
  };
  for (let turn = 0; turn < 600 && !over(); turn++) {
    let a = null; for (const x of F) if (x.hp > 0 && (!a || x.t < a.t)) a = x;
    cA = a; if (a.fx.length) a.fx = a.fx.filter(e => e.t-- > 0); if (a.tnt && a.tnt.t-- <= 0) a.tnt = null; // provocation : tours restants
    if (a.hot && a.hot.t-- > 0 && a.hp > 0) { const v = Math.min(a.max - a.hp, a.hot.v); if (v > 0) { a.hp += v; push({ k:'potion', a:a.i, heal:v, src:'hot' }); } } else if (a.hot && a.hot.t <= 0) a.hot = null; const cost = 10/(a.s.spd*(a.fx.length ? fxM(a, 'spd') : 1) + 3) * (0.9 + rnd()*0.2); a.t += cost; a.tempo = 1; if (a.vuln > 0) a.vuln--; if (a.wk2n > 0) a.wk2n--;
    for (const x of F) if (x.hp > 0 && x.side !== a.side && has(x, 'pv_goutte') && !immun(a, 'tox')) { const k = 'gt' + x.i; a[k] = (a[k] || 0) + 1; if (a[k] >= U(x, 'pv_goutte')) { a[k] = 0; poison(x, a, 1); announce(x, '☠️ Goutte à goutte'); } }
    if (a.burn > 0) { a.burn--; push({ k:'burn', t:a.i, dmg:hurt(a, a.burnD), left:a.burn }); if (a.hp <= 0) continue; }
    if (a.tox > 0) { const bl = !a.pois; a.tox--; if (!a.tox) a.pois = false; { const ow = a.poo, td = ow && has(ow, 'pv_conc') ? Math.round(a.toxD*(1 + U(ow, 'pv_conc')*(a.stV || 0))) : a.toxD, hv = hurt(a, td); if (ow && ow.hp > 0 && has(ow, 'pv_fest')) ow.hp = Math.min(ow.max, ow.hp + Math.round(hv*U(ow, 'pv_fest'))); push({ k:'tox', t:a.i, dmg:hv, left:a.tox, bl:bl || undefined }); }; /* 16/12 : bl = saignement (état « tox » sans poison) : affiché en rouge */ if (a.hp <= 0) continue; }
    if (a.mg > 0) { a.mg--; push({ k:'burn', t:a.i, dmg:hurt(a, a.mgD), left:a.mg }); if (a.hp <= 0) continue; }
    const dT = target0(a); /* 19/12 : cible pour les passifs de race ci-dessous (d n'existe qu'après, zone morte temporelle : plantage avec des monstres squelette/orc/golem/esprit) */
    if (has(a,'g_secousse') && dT && dT.hp > 0 && !dT.stun && rnd() < U(a,'g_secousse')) { dT.stun = true; announce(a,'Secousse'); } /* golem */
    if (has(a,'premsec')) { if (a.pcd > 0) a.pcd--; else if (a.hp > 0 && a.hp < a.max*0.5) { const v = Math.max(1, Math.min(a.max - a.hp, Math.round(a.max*U(a,'premsec')))); a.hp += v; a.burn = 0; a.tox = 0; a.mg = 0; a.pcd = 6; push({ k:'potion', a:a.i, heal:v, src:'regen' }); announce(a,'Premiers secours'); } }
    if (has(a,'e_faille') && dT && dT.hp > 0 && rnd() < U(a,'e_faille')) { dT.vuln = Math.max(dT.vuln || 0, 2); dT.vulnV = Math.max(dT.vulnV || 0, 0.25); announce(a,'Faille'); } /* esprit */
    if (has(a,'o_hurle') && dT && dT.hp > 0 && rnd() < U(a,'o_hurle')) { dT.vuln = Math.max(dT.vuln || 0, 2); dT.vulnV = Math.max(dT.vulnV || 0, 0.3); announce(a,'Hurlement'); } /* orc */
    if (has(a,'s_miasme') && dT && dT.hp > 0 && rnd() < U(a,'s_miasme')) { poison(a, dT, 2); announce(a,'Miasme'); } /* squelette : miasme de tombe */
    if (has(a,'e_flux')) a.fl = Math.min(5, (a.fl || 0) + 1);
    if (has(a,'r_analyse') && dT) { a.an = a.an || {}; a.an[dT.i] = Math.min(RBK.an, (a.an[dT.i] || 0) + 1); } /* robot : chaque action affine la visée sur cette cible */
    if (has(a,'r_para') && dT && dT.hp > 0 && !dT.stun && rnd() < U(a,'r_para')) { dT.stun = true; announce(a,'Parasites'); } /* robot : interférences, l'adversaire perd son tour */
    if (has(a,'r_surcad')) { if ((a.ht || 0) >= RBK.heat) { a.ht = 0; a.stun = true; announce(a,'Surchauffe'); } else a.ht = (a.ht || 0) + 1; } /* robot : l'action chauffe le châssis, la 5ᵉ le fait surchauffer (tour perdu) */
    if (has(a,'r_blind') && a.pl !== undefined) { const mx = Math.round(U(a,'r_blind')); if (a.pl < mx && (a.plN = (a.plN || 0) + 1) >= RBK.regen) { a.pl++; a.plN = 0; } } /* une plaque se remet toutes les 4 actions */
    { const h0 = a.hp; const q = qe(a.f, 'pierre'); if (q && q.regen && a.hp > 0 && a.hp < a.max) a.hp = Math.min(a.max, a.hp + Math.round(a.max*q.regen*qaf(a.f, 'pierre'))); if (has(a,'souffle') && a.hp > 0 && a.hp < a.max) a.hp = Math.min(a.max, a.hp + Math.max(1, Math.round(a.max*U(a,'souffle')))); if (has(a,'ph_cicatri') && a.hp > 0 && a.hp < a.max*0.5) a.hp = Math.min(a.max, a.hp + Math.max(1, Math.round(a.max*U(a,'ph_cicatri')))); if (has(a,'r_nano') && a.hp > 0 && a.hp < a.max*0.5) a.hp = Math.min(a.max, a.hp + Math.max(1, Math.round(a.max*U(a,'r_nano')))); { const gh = a.hp - h0 + (a.phg || 0); a.phg = 0; if (gh > 0) push({ k:'potion', a:a.i, heal:gh, src:'regen' }); } } /* 17/12 : la régénération passive (Peau de pierre évoluée, Bon souffle) est maintenant annoncée (avant : PV qui montaient sans rien à l'écran) */
    if (a.frozen) { a.frozen = false; a.fimm = true; push({ k:'frozen', t:a.i }); continue; } // immunité : pas regelé avant d’avoir agi
    if (a.tcn > 0) a.tcn--; /* Terrain connu : le compteur baisse à chaque action de son porteur */
    if (a.stun) { a.stun = false; a.sonne = true; for (const y of alive(1 - a.side)) if (y && y.hp > 0 && has(y, 'dp_terrain')) y.tcn = 3; /* Terrain connu : tu as assommé ton adversaire, tu encaisses moins pendant 3 actions */ push({ k:'stunned', t:a.i }); continue; }
    if (a.net > 0) { a.net--; a.sonne = true; push({ k:'netted', t:a.i, left:a.net }); continue; }
    if (a.held > 0) { a.held--; a.sonne = true; push({ k:'held', t:a.i, left:a.held }); if (a.td > 0) { a.td--; push({ k:'tox', t:a.i, dmg:hurt(a, a.tdD), left:a.td }); if (a.hp <= 0) continue; } continue; }
    a.fimm = false; a.sonne = false; a.ucl = 0;
    if (a.dis && a.dis.n-- <= 0) { a.lost.delete(a.dis.w); a.dis = null; } // Chapardage : l’arme revient à son propriétaire
    if (a.wall > 0) a.wall--; if (a.fury > 0) a.fury--;
    if (a.ul && a.uc >= UCH.full && alive(1 - a.side).length && !mcOn(a)) { const du = target(a); if (du) { ULX = a.ul; ultGo(a, du); ULX = null; a.uc = 0; a.ucl = 1; if (over()) break; if (a.hp <= 0) continue; } }
    if (has(a,'potion') && !a.potion && a.hp < a.max*0.5 && !mcOn(a)) { a.potion = true; const v = Math.min(a.max - a.hp, Math.round(a.max*U(a,'potion'))); a.hp += v; a.burn = 0; a.tox = 0; a.pois = false; if (spHi(a, 'potion')) a.wall = Math.max(a.wall || 0, SPLP.pw); push({ k:'potion', a:a.i, heal:v }); }
    /* 18/12 : cogneur PILOTÉ — ses cartes de soutien (soins, bonus, provocation…) ne partent plus toutes seules : ce sont des tuiles (« x:<carte> », « x:potion »). Choisie ici, la carte est lancée sans condition de seuil (MXF) */
    let xsSave = null, xsForce = false;
    if (mcOn(a)) { for (const k in a.xcd) if (a.xcd[k] > 0) a.xcd[k]--; const c0 = MANU.ch[MANU.pos];
      if (c0 != null && /^x:/.test(String(c0))) { MANU.pos++; const k = String(c0).slice(2);
        if (k === 'potion') { if (has(a,'potion') && !a.potion) { a.potion = true; const v = Math.min(a.max - a.hp, Math.round(a.max*U(a,'potion'))); a.hp += v; a.burn = 0; a.tox = 0; a.pois = false; if (spHi(a, 'potion')) a.wall = Math.max(a.wall || 0, SPLP.pw); push({ k:'potion', a:a.i, heal:v }); continue; } }
        else if (a.xs.has(k)) { xsSave = a.xs; a.xs = new Set([k]); xsForce = true; MXF = true; } } }
    if (a.xs.size && (!mcOn(a) || xsForce)) { if (!xsForce) for (const k in a.xcd) if (a.xcd[k] > 0) a.xcd[k]--; const al = ally(a); let did = false;
      if (!did && a.xs.has('danse') && !(a.xcd.danse > 0) && a.hp < a.max && (MXF || a.hp < a.max*0.85)) { a.fx = a.fx.filter(e => e.s !== 'danse'); a.fx.push({ k:'in', v:-0.22, t:XSK.bd, s:'danse' }); a.fx.push({ k:'spd', v:0.2, t:XSK.bd, s:'danse' }); a.xcd.danse = 5; push({ k:'combo', a:a.i, n:'💃 Pas de danse' }); did = true; }
      if (!did && a.xs.has('ferme') && !(a.xcd.ferme > 0) && a.hp < a.max && (MXF || a.hp < a.max*0.6)) { const v = Math.min(a.max - a.hp, Math.round(a.max*0.2*hfat(a))); a.hp += v; a.wall = Math.max(a.wall || 0, 1); a.xcd.ferme = 5; push({ k:'combo', a:a.i, n:'⛓️ Aura de fer' }); push({ k:'potion', by:a.i, xs:'ferme', a:a.i, heal:v }); did = true; }
      if (al) {
        if (!did && a.xs.has('sgroupe') && !(a.xcd.sgroupe > 0) && (MXF || al.hp < al.max*XSK.gT)) { a.xcd.sgroupe = XSK.cdG; push({ k:'combo', a:a.i, n:'💖 Soin de groupe' }); for (const y of F) if (y.side === a.side && y.hp > 0 && y.hp < y.max) { const v = Math.min(y.max - y.hp, Math.round(y.max*xsGrp(XSK.heal, alive(a.side).length)*hfat(y))); y.hp += v; push({ k:'potion', by:a.i, xs:'sgroupe', a:y.i, heal:v }); } did = true; }
        if (!did && a.xs.has('purif') && !(a.xcd.purif > 0) && (MXF || al.burn > 0 || al.tox > 0 || al.frozen || al.stun || al.net > 0 || al.held > 0)) { al.burn = 0; al.tox = 0; al.pois = false; al.frozen = false; al.stun = false; al.net = 0; al.held = 0; const ph = Math.min(al.max - al.hp, Math.round(al.max*XSK.pH*hfat(al))); al.hp += ph; a.xcd.purif = XSK.cdP; push({ k:'combo', a:a.i, n:'🌿 Purification' }); push({ k:'potion', by:a.i, xs:'purif', a:al.i, heal:ph }); did = true; }
        if (!did && a.xs.has('urgence') && !(a.xcd.urgence > 0) && (MXF || al.hp < al.max*0.4)) { const v = Math.min(al.max - al.hp, Math.round(al.max*0.55*hfat(al))); al.hp += v; a.xcd.urgence = 4; push({ k:'combo', a:a.i, n:'🚑 Soin d’urgence' }); push({ k:'potion', by:a.i, xs:'urgence', a:al.i, heal:v }); did = true; }
        if (!did && a.xs.has('rappel') && !(a.xcd.rappel > 0) && (MXF || F.filter(y => y.side === a.side && y.hp > 0 && Object.values(y.xcd || {}).some(c => c > 1)).length >= 2)) { a.xcd.rappel = 5; push({ k:'combo', a:a.i, n:'🌀 Rappel arcanique' }); for (const y of F) if (y.side === a.side && y.hp > 0 && y.xcd) for (const k in y.xcd) if (k !== 'rappel' && y.xcd[k] > 0) y.xcd[k] = Math.max(0, y.xcd[k] - 2); { const T = F.filter(y => y.side === a.side && y.hp > 0); push({ k:'xfx', a:a.i, d:T[0].i, id:'rappel', tg:T.map(y => y.i) }); } did = true; }
        if (!did && a.xs.has('ferveur') && !(a.xcd.ferveur > 0) && (MXF || al.hp < al.max*0.5)) { a.xcd.ferveur = 5; push({ k:'combo', a:a.i, n:'🙏 Ferveur' }); for (const y of F) if (y.side === a.side && y.hp > 0) { y.burn = 0; y.tox = 0; y.pois = false; y.frozen = false; y.stun = false; y.net = 0; y.held = 0; const v = Math.min(y.max - y.hp, Math.round(y.max*0.15*hfat(y))); y.hp += v; if (v > 0) push({ k:'potion', by:a.i, xs:'ferveur', a:y.i, heal:v }); } did = true; }
        if (!did && a.xs.has('soin') && !(a.xcd.soin > 0) && (MXF || al.hp < al.max*XSK.hpH)) { const v = Math.min(al.max - al.hp, Math.round(al.max*XSK.heal*hfat(al))); al.hp += v; a.xcd.soin = XSK.cdH; push({ k:'combo', a:a.i, n:'💚 Soin du compagnon' }); push({ k:'potion', by:a.i, xs:'soin', a:al.i, heal:v }); did = true; }
        if (!did && a.xs.has('aura') && !(a.xcd.aura > 0) && (MXF || al.hp < al.max*XSK.hotH)) { const T = F.filter(y => y.side === a.side && y.hp > 0); for (const y of T) y.hot = { v:Math.max(1, Math.round(y.max*xsGrp(XSK.hot, T.length)*hfat(y))), t:XSK.hotT }; a.xcd.aura = XSK.cdA; push({ k:'combo', a:a.i, n:'🌸 Aura apaisante' }); did = true; }
        if (!did && a.xs.has('renouv') && !(a.xcd.renouv > 0) && (MXF || al.hp < al.max*XSK.hotH) && !(al.hot && al.hot.t > 0)) { al.hot = { v:Math.max(1, Math.round(al.max*XSK.hot*hfat(al))), t:XSK.hotT }; a.xcd.renouv = XSK.cdR; push({ k:'combo', a:a.i, n:'🌱 Renouveau' }); did = true; }
      }
      if (!did && (MXF || a.hp > a.max*XSK.tnH)) { const E = alive(1 - a.side);
        if (E.length && a.xs.has('provoc') && !(a.xcd.provoc > 0) && E.some(y => !(y.tnt && y.tnt.by === a))) { for (const y of E) y.tnt = { by:a, t:XSK.tnA }; a.fx = a.fx.filter(e => e.s !== 'provoc'); a.fx.push({ k:'in', v:XSK.tnA_in, t:XSK.tnA, s:'provoc' }); a.xcd.provoc = XSK.cdTA; push({ k:'xfx', a:a.i, d:E[0].i, id:'provoc', tg:E.map(y => y.i) }); did = true; }
        else if (E.length && a.xs.has('defi') && !(a.xcd.defi > 0)) { const y = E.reduce((p, q) => q.s.str + q.s.mag > p.s.str + p.s.mag ? q : p); if (!(y.tnt && y.tnt.by === a)) { y.tnt = { by:a, t:XSK.tn1 }; y.fx = y.fx.filter(e => e.s !== 'defi'); y.fx.push({ k:'out', v:XSK.tn1_out, t:XSK.tn1, s:'defi' }); a.xcd.defi = XSK.cdT1; push({ k:'xfx', a:a.i, d:y.i, id:'defi', tg:[y.i] }); did = true; } } }
      if (!did) for (const k of a.xs) { const v = XSUP[k]; if (!v || !v.at || a.xcd[k] > 0) continue; const E = alive(1 - a.side); if (!E.length) break; // attaques d'expédition (zone / cible)
        const tg = v.nt ? E.slice().sort((p, q) => (q.s.str + q.s.mag) - (p.s.str + p.s.mag)).slice(0, v.nt) : v.tg === 1 ? [v.at === 'w' ? E.reduce((p, q) => q.hp/q.max < p.hp/p.max ? q : p) : E.reduce((p, q) => q.s.str + q.s.mag > p.s.str + p.s.mag ? q : p)] : E, pc = (v.tg === 1 ? XSK.atk : xsGrp(XSK.atk, E.length))*(v.ak || 1);
        a.xcd[k] = v.tg === 1 ? XSK.cdU : XSK.cdZ; const hits = []; for (const y of tg) { if (v.pr) { y.wall = 0; y.fx = y.fx.filter(e => !(e.k === 'in' && e.v < 0)); } hits.push([y.i, y.hp > 0 ? hurt(y, Math.max(1, Math.round(y.max*pc*DV*(v.cr && rnd() < v.cr ? v.cm : 1)*(v.dt ? 1 + v.dt*(y.stB || 0) : 1)*(v.ls ? 1 + v.ls*(1 - a.hp/a.max) : 1)*(v.lm ? 1 + v.lm*(alive(a.side).reduce((t, q) => t + (1 - q.hp/q.max), 0)/Math.max(1, alive(a.side).length)) : 1)))) : 0]); if (v.dt) y.stB = 0; if (v.bn && y.hp > 0) for (let q = 0; q < v.bn; q++) burn(a, y); if (v.fz && y.hp > 0) frz(y, a, react); if (v.pn && y.hp > 0) for (let q = 0; q < v.pn; q++) poison(a, y); if (v.hl) { const W = alive(a.side).reduce((p, q) => q.hp/q.max < p.hp/p.max ? q : p); if (W && W.hp < W.max) { const hv = Math.min(W.max - W.hp, Math.round(W.max*v.hl*hfat(W))); W.hp += hv; push({ k:'potion', by:a.i, xs:'urgence', a:W.i, heal:hv }); } } if (v.sl) { y.fx = y.fx.filter(e => e.s !== k); y.fx.push({ k:'spd', v:-0.15, t:XSK.bd, s:k }); } } push({ k:'xatk', a:a.i, d:tg[0].i, id:k, hits }); did = true; break; } // animation dédiée (js/43 xsPlay)
      if (al) {
        if (!did) for (const k of a.xs) { const v = XSUP[k]; if (!v || !v.fx || a.xcd[k] > 0) continue; const own = v.b === 'buff', P = own ? F.filter(y => y.side === a.side && y.hp > 0) : alive(1 - a.side), pw = y => y.s.str + y.s.mag;
          let tg = v.tg === 1 ? (own ? P.filter(y => y !== a) : P) : P; if (!tg.length) continue; if (v.tg === 1) tg = [v.who === 'hurt' ? tg.reduce((p, q) => q.hp/q.max < p.hp/p.max ? q : p) : tg.reduce((p, q) => pw(q) > pw(p) ? q : p)];
          if (v.stk ? tg.every(y => y.fx.filter(e => e.s === k).length >= v.stk) : tg.every(y => y.fx.some(e => e.s === k))) continue; const val = v.sg*(v.tg === 1 ? XSK.bv : xsGrp(XSK.bv, P.length))*(own ? XSK.bb : 1)*(v.k || 1);
          for (const y of tg) { if (!v.stk) y.fx = y.fx.filter(e => e.s !== k); y.fx.push({ k:v.fx, v:val, t:XSK.bd, s:k }); } a.xcd[k] = v.cdx || (v.tg === 1 ? XSK.bc1 : XSK.bc); push({ k:'xfx', a:a.i, d:tg[0].i, id:k, tg:tg.map(y => y.i) }); did = true; break; }
        if (!did && a.xs.has('muraille') && !(a.xcd.muraille > 0)) { const W = alive(a.side); if (MXF || W.filter(y => y.hp < y.max*0.8).length >= 2) { for (const y of W) y.wall = Math.max(y.wall || 0, 2); a.xcd.muraille = 5; push({ k:'combo', a:a.i, n:'🧱 Muraille' }); did = true; } }
        if (!did && a.xs.has('rempart') && !(a.xcd.rempart > 0) && !(al.wall > 0) && (MXF || al.hp < al.max*XSK.hpW)) { al.wall = XSK.wall; a.xcd.rempart = XSK.cdW; push({ k:'combo', a:a.i, n:'🛡️ Rempart partagé' }); did = true; }
      }
      if (xsForce) { a.xs = xsSave; MXF = false; if (!did) MANU.pos--, MANU.ch.splice(MANU.pos, 1, 'atk'), MANU.pos++; }
      if (did) continue; }
    let d = target(a); if (!d) break;
    if (a.bs) { bossTick(a, d); if (over()) break; if (a.hp <= 0 || d.hp <= 0) continue; }
    if (RMX.on && raceOf(a.f) === 'robot') { a.rbq = Math.min(RMX.max, (a.rbq || 0) + RMX.gain); } a.rbx = a.elks ? 1 + ESK.per*a.elks.size : 1;
    a.nt = (a.nt || 0) + 1; wtTick(a); scdTick(a); if (a.fcd > 0) a.fcd--; // recharge du filet : pas relancé tant que l'adversaire est pris, ni juste après
    let acts = a.f.sk.filter(s => ACT.includes(s) && !(ONCE.includes(s) && a.used.has(s)) && !(s === 'chaparde' && !wpool(d).length) && !(s === 'filet' && (a.fcd > 0 || d.net > 0)) && !(WT[s] && (!WTX.old || !wtReady(a, d, s, wpool(a))))); acts = shuf(spSlotF(a, acts, U));
    let mc = null; /* mêlée manuelle : le choix du joueur remplace celui du moteur (rejoué à l'identique à chaque nouveau choix) */
    if (mcOn(a)) { const c = MANU.ch[MANU.pos];
      if (c == null) { MANU.need = manTiles(a, d, acts, wpool(a)).concat(manXsTiles(a)); const e = { k:'need', a:a.i, d:d.i, tiles:MANU.need }; stamp(e); ev.push(e); break; }
      MANU.pos++; mc = c; if (c === 'ult') { ULX = a.ul; ultGo(a, d); ULX = null; a.uc = 0; a.ucl = 1; if (over()) break; continue; }
      /* 18/12 : choix de la CIBLE pour une attaque ciblée (pas de zone, pas d'ultime) quand plusieurs adversaires sont debout */
      if (!manZone(c)) { const E = alive(1 - a.side); if (E.length > 1) { const tc = MANU.ch[MANU.pos];
        if (tc == null) { MANU.need = []; const e = { k:'need', a:a.i, d:d.i, mv:c, tgt:E.map(x => ({ i:x.i, n:x.f.name, hp:Math.round(x.hp), mx:x.max, st:(x.stun ? 'étourdi' : x.frozen ? 'gelé' : x.burn > 0 ? 'brûle' : x.tox > 0 ? 'empoisonné' : '') })) }; stamp(e); ev.push(e); break; }
        MANU.pos++; const t = F[+String(tc).slice(1)]; if (t && t.hp > 0 && t.side !== a.side) d = t; } } }
    const rp = RXPREF && rxPick(d, acts), move = mc ? (mc === 'atk' ? null : mc) : rp && rnd() < RXPREF ? (a.why = AIS.on ? aiCtx(a, d, rp)[1] : null, rp) : TURN.on ? turnPick(a, acts, U, d) : acts.find(s => rnd() < (a.used.has(s) ? 0.25 : 0.5)); if (mc && (SPELL1.includes(mc) || (ACT.includes(mc) && !WT[mc]))) (a.scd ||= {})[mc] = 1 + TURN.rest + ((sEv(mc) || FUSD[mc]) ? TURN.restE - TURN.rest : 0); if (move) a.used.add(move); a.ea = move ? elAff(a.f, move) : 1;
    if (ESK.on && a.esk && move && (FUSD[move] || SPELL1.includes(move))) esCycle(a, move, announce);
    if (RMX.on && move && a.rbq >= RMX.thr && (FUSD[move] || SPELL1.includes(move))) { a.rbq -= RMX.thr; a.rbx = RMX.mul; announce(a, 'Surcharge'); }
    const tm0 = mc ? (WT[move] ? move : null) : !WTX.old && (!move || (SPELL1.includes(move) && !TURN.on)) ? wtPick(a, d, wpool(a)) : WT[move] ? move : null; // technique du tour (le coup)
    const E = { a:a.i, d:d.i };
    if (move === 'feu') {
      let v = (5 + spw(a)*0.9) * U(a,'feu') * (0.9 + rnd()*0.2) * mul(a,d) * tri(a); const th = d.frozen && both(a,'feu','givre');
      if (th) { v *= 2; d.frozen = false; announce(a,'Fonte'); }
      const dmg = hurt(d, v); if (d.hp > 0) burn(a, d, 1 + 0.25*(lvOf(a.f, 'feu') - 1));
      push({ ...E, k:'fire', dmg, thermal:th, heal:heal(a,dmg) });
    } else if (move === 'givre') {
      const dmg = hurt(d, (GIVP.a + spw(a)*GIVP.k) * U(a,'givre') * (0.9 + rnd()*0.2) * mul(a,d) * tri(a)); if (d.hp > 0) react(a, d, 'givre'); let fz = d.hp > 0 && rnd() < Math.min(0.95, FRZ[lvOf(a.f,'givre') - 1] + bst(a.f, 'sf')); if (fz && !frz(d, a, react)) fz = false;
      push({ ...E, k:'ice', dmg, freeze:fz, heal:heal(a,dmg) });
    } else if (move === 'eclair') {
      let v = (ECLP.a + spw(a)*ECLP.k) * U(a,'eclair') * (0.9 + rnd()*0.2) * mul(a,d) * tri(a); const sup = cold(d) && !d.cond && both(a,'givre','eclair');
      if (sup) { v *= 2.5; d.frozen = false; d.cond = true; announce(a,'Supraconducteur'); pend.push({ k:'react', by:a.i, t:d.i, rx:'cond', n:'Supraconducteur', el:'eclair', dmg:0 }); } // Supraconducteur = la Conduction renforcée (×2,5, gel consommé)
      const cd = cold(d), dmg = hurt(d, v); if (cd && d.hp > 0) react(a, d, 'eclair', dmg); if (d.hp > 0 && !cd && rnd() < 0.15*(lvOf(a.f, 'eclair') - 1)) d.stun = true; push({ ...E, k:'bolt', dmg, sup, heal:heal(a,dmg) });
    } else if (move === 'poison') {
      const dmg = hurt(d, (3 + spw(a)*0.5) * U(a,'poison') * (0.9 + rnd()*0.2) * mul(a,d)); if (d.hp > 0) poison(a, d, 1 + 0.25*(lvOf(a.f, 'poison') - 1));
      push({ ...E, k:'toxic', dmg, heal:heal(a,dmg) });
    } else if (move === 'meteore') {
      const v0 = (12 + spw(a)*SPLP.mk) * U(a,'meteore'); let v = v0 * (0.9 + rnd()*0.2) * mul(a,d); const apo = both(a,'feu','meteore');
      if (apo) { v *= 1.4; announce(a,'Apocalypse'); }
      const dmg = hurt(d, v); if (d.hp > 0) { burn(a, d, 1 + 0.25*(lvOf(a.f, 'meteore') - 1)); if (spHi(a, 'meteore')) { d.mg = SPLP.mn; d.mgD = Math.max(1, Math.round(d.max*SPLP.mg)); } if (apo) d.stun = true; }
      const also = splash(a, d, 1, 0.4, v0);
      push({ ...E, k:'meteor', dmg, apo, heal:heal(a,dmg), also });
    } else if (move === 'filet') {
      d.net = Math.max(1, Math.round(U(a,'filet'))); a.fcd = d.net + 3; const trap = both(a,'filet','bond'); if (trap) announce(a,'Piège');
      if (both(a,'filet','fouet')) { d.net++; announce(a,'Dompteur'); }
      if (all3(a, ['filet','trident','bouclier'])) d.net += 2;
      push({ ...E, k:'net' });
      if (trap && d.hp > 0) { const w = weapon(a), o = hit(a, d, U(a,'bond'), w, { sure:true, crit:true }); push({ ...E, k:'smash', w, h:o }); }
    } else if (move === 'bombe') {
      const v0 = (9 + spw(a)*1.2) * U(a,'bombe'), dmg = hurt(d, v0 * (0.9 + rnd()*0.2) * mul(a,d)); const art = both(a,'bombe','pyro');
      if (art && d.hp > 0) { burn(a,d); announce(a,'Artificier'); }
      { const te = a.f.timb && a.f.timb.bombe; if (te && d.hp > 0) { const x = tfx(a,d); if (te.e) techApply(x, a, d, 'bombe', {}, { sureFx:true }, te); if (te.f === 'retard') a.bombD = dmg*(0.6 + 0.2*(te.af ? 1 : 0)); if (te.f === 'frag') x.pets(5 + 3*(te.af ? 1 : 0)); techApex(x, a, d, 'bombe', te, dmg); } }
      const also = splash(a, d, 2, 0.5, v0);
      push({ ...E, k:'bomb', dmg, art, heal:heal(a,dmg), also });
    } else if (move === 'ombre') {
      const to = a.f.timb && a.f.timb.ombre, w = weapon(a), o = hit(a, d, U(a,'ombre')*(all3(a, ['ombre','poison','dague']) ? 1.2 : 1), w, { sure:true, crit:true, tech:'ombre' });
      if (d.hp > 0 && both(a,'ombre','poison')) { poison(a,d); o.tox = true; announce(a,'Lame empoisonnée'); }
      push({ ...E, k:'shadow', w, h:o });
      if (to && to.f === 'double' && d.hp > 0 && a.hp > 0) { const o3 = hit(a, d, 0.7 + 0.15*(to.af ? 1 : 0), w, { sure:true, tech:'ombre' }); push({ ...E, k:'shadow', w, h:o3 }); }
      techApex(tfx(a,d,w), a, d, 'ombre', to);
      if (d.hp > 0 && a.hp > 0 && all3(a, ['ombre','poison','dague'])) { announce(a,'Ombre mortelle'); const o2 = hit(a, d, U(a,'ombre')*1.2, w, { sure:true, crit:true }); push({ ...E, k:'shadow', w, h:o2 }); }
    } else if (move === 'bond') {
      const w = weapon(a), tb = a.f.timb && a.f.timb.bond, pr = !!(tb && tb.f === 'prec'), o = hit(a, d, U(a,'bond')*(pr ? 1 + 0.15*(tb.af ? 1 : 0) : 1), w, { tech:'bond', crit:pr, sureFx:pr }); techApex(tfx(a,d,w), a, d, 'bond', tb);
      if (o.r === 'hit' && both(a,'bond','marteau')) { d.stun = true; o.stun = true; announce(a,'Séisme'); }
      push({ ...E, k:'smash', w, h:o });
    } else if (FUSD[move]) {
      const F0 = FUSD[move], v0 = (F0.c + spwM(a, F0)*F0.k) * spx(a) * U(a,move) * elMul(F0, d) * elRamp(F0, a) * spSetM(a, move), dmg = hurt(d, spExtra(a, F0, DV) + v0 * (0.9 + rnd()*0.2) * mul(a,d) * (F0.ev === 'bolt' || F0.ev === 'fire' || F0.ev === 'ice' ? tri(a) : 1)), al = d.hp > 0;
      let fz = al && (!!F0.fz || (!!F0.fzp && rnd() < F0.fzp*(a.ea || 1)*efxM(a, F0))), sn = al && !!F0.sn && rnd() < F0.sn*(a.ea || 1)*efxM(a, F0), bn = al && !!F0.bn, tx = al && !!F0.tx;
      if (F0.det && al) { const dv = elDet(F0, d); if (dv > 0) pend.push({ k:'react', by:a.i, t:d.i, rx:F0.det === 'tox' ? 'gas' : 'shock', n:F0.dn || 'Détonation', el:F0.det === 'tox' ? 'poison' : 'feu', dmg:dv }); } const zp = al && cold(d) && elsOfId(move).has('eclair'); if (zp) react(a, d, 'eclair', dmg); if (fz && !frz(d, a, react)) fz = false; if (bn) for (let q = 0; q < (F0.bn2 || 1); q++) burn(a,d,F0.bm || 1); if (sn && !zp) d.stun = true; if (tx) for (let q = 0; q < (F0.tn || 1); q++) poison(a,d,F0.tm || 1); if (F0.zn) for (const x of F) if (x.side !== a.side && x !== d && x.hp > 0) { if (tx) for (let q = 0; q < (F0.tn || 1); q++) poison(a,x,F0.tm || 1); if (bn) burn(a,x,F0.bm || 1); if (F0.zk) hurt(x, v0*F0.zk*(0.9 + rnd()*0.2)*mul(a,x)); if (F0.wt) { x.wk2 = Math.min(x.wk2n > 0 ? x.wk2 : 1, F0.wt[0]); x.wk2n = Math.max(x.wk2n || 0, F0.wt[1]); } if (F0.vl) { x.vuln = Math.max(x.vuln || 0, 3); x.vulnV = Math.max(x.vulnV || 0, F0.vl); } if (F0.sn && rnd() < F0.sn*(a.ea || 1)) x.stun = true; } if (F0.cat && d.tox > 0 && d.pois) { d.stV = Math.min(MARK.cap, Math.max(1, d.stV || 0)*2); d.toxD = Math.round(d.toxD*1.4); announce(a, '☠️ Catalyseur ×' + d.stV); } if (F0.wt && d.hp > 0) { d.wk2 = Math.min(d.wk2n > 0 ? d.wk2 : 1, F0.wt[0]); d.wk2n = Math.max(d.wk2n || 0, F0.wt[1]); announce(a, F0.wn || 'Affaibli'); }
      const also = F0.pets ? splash(a, d, 2, 0.5, v0) : undefined;
      let hl = heal(a,dmg); if (has(a,'ph_siphon') && a.hp > 0 && a.hp < a.max && dmg > 0) { const v = Math.min(a.max - a.hp, Math.max(1, Math.round(dmg*U(a,'ph_siphon')))); a.hp += v; hl += v; } if (F0.lh && a.hp > 0) { const v = Math.min(a.max - a.hp, Math.round(dmg*F0.lh*efxM(a, F0))); a.hp += v; hl += v; }
      if (F0.vl && d.hp > 0) { d.vuln = Math.max(d.vuln || 0, 3); d.vulnV = Math.max(d.vulnV || 0, F0.vl); announce(a,'Ciblage'); } if (F0.jam && d.hp > 0) { for (const s of (d.f.sk || [])) if (ACT.includes(s) && !WT[s]) (d.scd ||= {})[s] = Math.max(d.scd[s] || 0, F0.jam + 1); announce(a,'Brouillage'); } if (F0.pl) { a.pl = Math.min(RBK.plMax, (a.pl === undefined ? (has(a,'r_blind') ? Math.round(U(a,'r_blind')) : 0) : a.pl) + F0.pl); announce(a,'Plaque'); } /* robot : sorts de Ciblage, Brouillage, plaques */
      { const sa = spAfter(a, F0); if (sa) announce(a, sa); }
      push({ ...E, k:F0.ev, sp:move, fx:F0.fx, fn:F0.n, dmg, fz, sn, bn, tx, heal:hl, also });
      if (F0.hd && d.hp > 0) { d.held = Math.max(1, Math.round(F0.hd*SPM[lvOf(a.f, move) - 1])); d.frozen = false; push({ ...E, k:'timestop', n:d.held }); }
      if (F0.wk && d.hp > 0) { d.weak = Math.max(0.35, 1 - (1 - F0.wk)*SPM[lvOf(a.f, move) - 1]); push({ ...E, k:'shout', v:d.weak }); }
    } else if (move === 'tornade') {
      const v0 = (8 + spw(a)*1.15) * U(a,'tornade'), dmg = hurt(d, v0 * (0.9 + rnd()*0.2) * mul(a,d));
      let bz = both(a,'tornade','givre') && d.hp > 0 && rnd() < 0.6; if (bz) { if (frz(d, a, react)) announce(a,'Blizzard'); else bz = false; }
      const also = splash(a, d, 2, 0.5, v0);
      push({ ...E, k:'tornado', dmg, bz, heal:heal(a,dmg), also });
    } else if (move === 'cri') {
      d.weak = U(a,'cri'); push({ ...E, k:'shout', v:d.weak });
    } else if (move === 'temps') {
      d.held = Math.max(1, Math.round(U(a,'temps'))); d.frozen = false; if (spHi(a, 'temps')) { d.td = d.held; d.tdD = Math.max(1, Math.round(d.max*SPLP.td)); } push({ ...E, k:'timestop', n:d.held });
    } else if (move === 'chaparde') {
      const pool = wpool(d), sw = d.cur && pool.includes(d.cur) ? d.cur : pick(pool), pc = a.cur;
      d.lost.add(sw); d.dis = { w:sw, n:1 }; d.cur = null; a.cur = sw; a.tempo = SK[sw].tempo;
      const o = hit(a, d, CHAPF*U(a,'chaparde'), sw, { sure:true });
      let t = null; if (d.hp > 0 && a.hp > 0) { t = hit(a, d, CHAPF*U(a,'chaparde'), sw, { sure:true }); }
      a.cur = pc;
      push({ ...E, k:'steal', w:sw, h:o, t });
    } else if (move === 'rafale') {
      const n = U(a,'rafale') + (both(a,'rafale','dague') ? 2 : 0), w = both(a,'rafale','dague') ? 'dague' : weapon(a), hits = [];
      if (both(a,'rafale','dague')) announce(a,'Mille entailles');
      { const tr = a.f.timb && a.f.timb.rafale, af = tr && tr.af ? 1 : 0, w2 = !both(a,'rafale','dague') && w && wpool(a).length > 1 ? wpool(a).filter((x, j, A) => A.indexOf(x) === j).slice(0, 2) : [w], n2 = (w2.length > 1 ? 1 : 0) + (tr && tr.f === 'pluie' ? n + 2 + af : tr && tr.f === 'salve' ? Math.max(2, n - 1) : n), m = tr && tr.f === 'pluie' ? 0.4 : tr && tr.f === 'salve' ? 0.8 + 0.1*af : (w2.length > 1 ? 0.72 : 0.55)*rarRel(a.f, 'rafale');
        for (let i = 0; i < n2 && d.hp > 0; i++) hits.push(hit(a, d, m, w2[(w2.indexOf(w) + i) % w2.length] || w, { burst:n2, tech:'rafale', sureFx:!!(tr && tr.f === 'salve' && i === n2 - 1) }));
        if (tr && tr.ap && d.hp > 0) hits.push(hit(a, d, m, w, { burst:n2, tech:'rafale' })); }
      push({ ...E, k:'melee', w, hits, fast:true });
    }
    a.ea = 1;
    if ((!move || (SPELL1.includes(move) && !TURN.on) || WT[move]) && d.hp > 0 && a.hp > 0) {
      const kit = strikeKit(a.f, wpool(a)); let tsum = 0, ns = 0, prev = null;
      for (let si = 0; si < kit.length && d.hp > 0 && a.hp > 0; si++) { // deux armes à une main : main droite puis main gauche, chacune avec son tempo
        let w = weapon(a, kit[si]), charge = false;
        if (!si && !a.chg && both(a,'lance','premier') && wpool(a).includes('lance')) { a.chg = charge = true; w = a.cur = 'lance'; a.tempo = SK.lance.tempo; announce(a,'Charge'); }
        const W = w ? SK[w] : null; tsum += a.tempo; ns++;
        if (!charge && tm0 && (wcls(w) === WCM[WT[tm0].fam] || (wlOn(a.f) && !wpool(a).some(x => wcls(x) === WCM[WT[tm0].fam])))) { // technique d'arme : la main de la famille frappe en technique
          if (!WTX.old) wtUsed(a, tm0, WTX.cdM);
          const rs = wtBlow({ hit, poison, U, dv:DV, q:WTX.old ? 1 : WTX.qM, thru:(a0, d0, v) => splash(a0, d0, 1, 0.6, v) }, a, d, tm0, w), Ev = { ...E, k:'wt', w, tn:tm0, h:rs[0], h2:rs[1] || undefined, thr:!!(W && W.thr), hand:si, also:rs[0].al }; if (si) { Ev.follow = true; if (prev) prev.more = true; }
          push(Ev); prev = Ev; continue; }
        const o = hit(a, d, 1, w, charge ? { crit:true, w2:true } : { w2:true }); let c = null, cw = null;
          if (o.r === 'hit' && d.hp > 0 && w && !(SK[w] && SK[w].thr) && has(a,'bouclier') && rnd() < BSHB.p) { /* coup de bouclier (14/12) : le bouclier frappe aussi, un peu de dégâts et une chance d'étourdir */ const bd = hurt(d, Math.max(1, base(a, w)*BSHB.dm*(0.85 + rnd()*0.3))); o.dmg += bd; o.bash = true; announce(a,'Coup de bouclier'); if (d.hp > 0 && !d.stun && !cold(d) && rnd() < BSHB.st + BSHB.su*U(a,'bouclier')) { d.stun = true; o.stun = true; } }
        const rm = rgMul(w, d.cur !== undefined ? d.cur : wpool(d)[0] || null);
        if (d.hp > 0 && rm > 0) {
          let go = false;
          if (o.r === 'hit' && has(d,'contre') && rnd() < U(d,'contre')*rm) go = true;
          if (o.r === 'block' && both(d,'bouclier','contre') && rnd() < Math.min(1, rm)) { go = true; announce(d,'Riposte parfaite'); }
          if (o.r === 'dodge' && both(d,'acro','contre') && rnd() < Math.min(1, rm)) { go = true; announce(d,'Danseur'); }
          if (go) { cw = weapon(d); c = hit(d, a, 0.8, cw, { w2:true }); }
        }
        const Ev = { ...E, k:'melee', w, hits:[o], c, cw, thr:!!(W && W.thr) || xcMagic(a.f), mg:xcMagic(a.f) ? (String(a.f.__xc).startsWith('pois') ? '#9be34a' : '#b58cff') : undefined, hand:si }; if (si) { Ev.follow = true; if (prev) prev.more = true; }
        push(Ev); prev = Ev;
      }
      a.tempo = ns > 1 ? tsum*DUALK : tsum;
    }
    /* 17/12 : les familiers AGISSENT en mêlée : après l'action de son maître, chaque familier mord (cible vivante la plus blessée ou la cible du maître) ; en plus de l'aura (poison, garde, soutien) déjà portée par le maître */
    if (MPET.on && a.hp > 0 && a.mp.length && (a.nt % MPET.every === 0)) for (const mp of a.mp) { const dd = d.hp > 0 ? d : target(a); if (!dd || a.hp <= 0) break; let h;
      if (rnd() < clamp(0.08 + (dd.s.agi - a.s.agi*0.5)*0.015, 0.03, 0.4)) h = { r:'dodge' }; else h = { r:'hit', dmg:hurt(dd, mp.d*(0.85 + rnd()*0.3)), crit:false };
      push({ k:'pet', pid:mp.uid, a:a.i, d:dd.i, p:mp.j, h });
      if (h.r === 'hit' && h.dmg > 0 && a.hp > 0) { const tv = thornV(dd, has, U); if (tv > 0) { hurt(a, h.dmg*tv); dd.thr = (dd.thr || 0) + h.dmg*tv; } } /* 22/12 : épines sur la morsure du familier (en mêlée le familier n'a pas de PV : le maître encaisse) */
      if (over()) break; }
    a.t += cost*(a.tempo - 1);
  }
  if (MANU && MANU.need) return ev;
  const ratio = side => F.filter(x => x.side === side).reduce((p, x) => p + x.hp/x.max, 0);
  const win = !alive(1).length && !alive(0).length ? 1 : !alive(1).length ? 0 : !alive(0).length ? 1 : ratio(0) >= ratio(1) ? 0 : 1;
  ev.push({ k:'end', win, hpa:F.map(x => x.hp), to:!!(alive(0).length && alive(1).length) });
  return ev;
}

