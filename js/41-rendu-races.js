// ---------- Dessin des races : pièces de rechange (jambe, bras, torse, tête) à la place du corps humain ----------
const ROB = [ // 3 modèles de robot : classique, ménager, combat
  { c:'#8fa4b8', d:'#6b7f93', boot:'#4a5663', lr:4, ar:4, tw:46, lw:18, aw:16, tr:14 },
  { c:'#f08a3c', d:'#c96a24', boot:'#7a3d12', lr:12, ar:12, tw:46, lw:20, aw:16, tr:22 },
  { c:'#4a5260', d:'#353b46', boot:'#22262d', lr:5, ar:5, tw:52, lw:22, aw:19, tr:14 },
  { c:'#d7e6f2', d:'#9fb6c8', boot:'#5b6f82', lr:9, ar:9, tw:40, lw:15, aw:14, tr:18 }, // éclaireur : fin, blanc
  { c:'#6d8f5a', d:'#4a6640', boot:'#2f3f2a', lr:3, ar:3, tw:56, lw:24, aw:21, tr:8 }, // blindé : large, vert militaire
  { c:'#e0b44a', d:'#b98a2a', boot:'#3a2a12', lr:8, ar:8, tw:48, lw:19, aw:16, tr:16 }, // doré : noble
  { c:'#b3202a', d:'#7e141c', boot:'#e0b44a', lr:7, ar:7, tw:50, lw:20, aw:18, tr:12 }, // armure rouge et or
];
const glowF = (c, b, fn) => { g.save(); g.shadowColor = c; g.shadowBlur = b; fn(); g.restore(); };
const RDRAW = {
  robot:{
    tw(L){ return ROB[L.rv || 0].tw; },
    leg(L, col, far){ const o = ROB[L.rv || 0], fc = c => { g.fillStyle = col(c); g.fill(); g.stroke(); };
      rr(-o.lw/2, 0, o.lw, 42, o.lr); fc(far ? o.d : o.c); rr(-o.lw/2 - 2, 31, o.lw + 12, 11, 4); fc(far ? shade(o.boot, -0.2) : o.boot); },
    arm(L, col, front, hb){ const o = ROB[L.rv || 0], aw = o.aw + hb*2, fc = c => { g.fillStyle = col(c); g.fill(); g.stroke(); };
      rr(-aw/2, -2, aw, 33, Math.min(o.ar, aw/2)); fc(front ? o.c : o.d); ell(0, 32, aw*0.62, aw*0.62); fc(front ? o.c : o.d);
      { const ac = { 2:'#ffb02e', 4:'#c9d36a', 5:'#2a2014', 6:'#e0b44a' }[L.rv]; if (ac) { g.fillStyle = col(ac); g.fillRect(-aw/2 + 1, 14, aw - 2, 4); } } },
    shoulder(L, col, x, front, hb){ const o = ROB[L.rv || 0]; ell(x, -92, 10 + hb, 10 + hb); g.fillStyle = col(front ? (L.rv === 1 ? '#7a7a85' : L.rv === 6 ? '#e0b44a' : '#5d6e7e') : shade(o.d, -0.1)); g.fill(); g.stroke(); },
    torso(L, col){ const o = ROB[L.rv || 0], v = L.rv || 0, fc = c => { g.fillStyle = col(c); g.fill(); g.stroke(); };
      g.save(); g.translate(8, 0); g.lineWidth = 3;
      rr(-o.tw/2, -112, o.tw, 70, o.tr); fc(o.c);
      if (v === 0) {
        rr(-14, -100, 28, 24, 4); fc('#33414f'); for (const [x, c] of [[-7, '#7dffb0'], [0, '#ffd45a'], [7, '#ff7a6a']]) { ell(x, -88, 3.4, 3.4); glowF(col(c), 8, () => fc(c)); }
        rr(-24, -56, 48, 8, 2); fc('#5d6e7e'); for (const x of [-16, 0, 16]) { ell(x, -52, 1.8, 1.8); fc('#cfd8e0'); }
      } else if (v === 1) {
        ell(0, -76, 19, 21); fc('#ffd9a8'); g.save(); g.lineWidth = 2; g.beginPath(); g.arc(0, -76, 11, 0, 6.3); g.stroke(); g.beginPath(); g.moveTo(0, -87); g.lineTo(0, -65); g.moveTo(-11, -76); g.lineTo(11, -76); g.stroke(); g.restore();
        rr(-22, -54, 44, 7, 3); fc('#e07a2c');
      } else if (v === 3) {
        ell(0, -80, 14, 14); fc('#2c3b49'); glowF(col('#4be3ff'), 14, () => { ell(0, -80, 7.5, 7.5); fc('#4be3ff'); }); ell(-2, -82, 2.2, 2.2); g.fillStyle = '#ffffff'; g.fill();
        rr(-20, -56, 40, 7, 3); fc('#9fb6c8'); for (const sd of [-1, 1]) { rr(sd*15 - 4, -108, 8, 12, 2); fc('#b8cad9'); }
      } else if (v === 4) {
        rr(-23, -106, 46, 17, 3); fc('#4a6640'); for (const x of [-17, 17]) { ell(x, -98, 2.2, 2.2); fc('#c9d36a'); }
        rr(-9, -85, 18, 18, 2); fc('#c9d36a'); g.save(); g.lineWidth = 2; g.beginPath(); g.moveTo(0, -82); g.lineTo(2.6, -77); g.lineTo(8, -77); g.lineTo(3.6, -73.5); g.lineTo(5.2, -68.5); g.lineTo(0, -71.5); g.lineTo(-5.2, -68.5); g.lineTo(-3.6, -73.5); g.lineTo(-8, -77); g.lineTo(-2.6, -77); g.closePath(); g.fillStyle = col('#4a6640'); g.fill(); g.restore();
        rr(-31, -57, 62, 10, 2); fc('#3a4a33');
      } else if (v === 6) {
        rr(-21, -106, 42, 44, 12); fc('#e0b44a'); ell(0, -84, 12.5, 12.5); fc('#dfe8f2'); ell(0, -84, 8.5, 8.5); fc('#2c3b49');
        glowF(col('#6fe8ff'), 18, () => { ell(0, -84, 6, 6); fc('#aef5ff'); }); rr(-27, -57, 54, 9, 3); fc('#e0b44a'); rr(-4, -57, 8, 9, 2); fc('#7e141c');
        for (const sd of [-1, 1]) { rr(sd*19 - 4, -109, 8, 10, 2); fc('#b3202a'); }
      } else if (v === 5) {
        g.beginPath(); g.moveTo(0, -106); g.lineTo(14, -84); g.lineTo(0, -62); g.lineTo(-14, -84); g.closePath(); fc('#2a2014');
        glowF(col('#ff4d7a'), 12, () => { ell(0, -84, 4.5, 4.5); fc('#ff4d7a'); }); rr(-25, -56, 50, 8, 3); fc('#2a2014'); for (const x of [-18, 0, 18]) { ell(x, -52, 2, 2); fc('#f6d36a'); }
      } else {
        rr(-17, -100, 34, 26, 4); fc('#262b33'); g.save(); g.lineWidth = 2; for (let y = -96; y < -76; y += 6) { g.beginPath(); g.moveTo(-13, y); g.lineTo(13, y); g.stroke(); } g.restore();
        glowF(col('#ff3b2f'), 14, () => { ell(0, -108, 4, 4); fc('#ff3b2f'); });
        g.save(); rr(-27, -56, 54, 9, 2); fc('#ffb02e'); rr(-27, -56, 54, 9, 2); g.clip(); g.fillStyle = col('#2b1a12'); for (let x = -32; x < 28; x += 12) { g.beginPath(); g.moveTo(x, -47); g.lineTo(x + 6, -56); g.lineTo(x + 12, -56); g.lineTo(x + 6, -47); g.fill(); } g.restore();
        for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd*24, -108); g.lineTo(sd*40, -121); g.lineTo(sd*36, -98); g.closePath(); fc('#6c7685'); }
      }
      g.restore(); },
    head(L, col, br){ const v = L.rv || 0, fc = c => { g.fillStyle = col(c); g.fill(); g.stroke(); };
      g.save(); g.translate(8, 14 + br*0.6); g.lineWidth = 3; g.lineJoin = 'round';
      if (v === 0) {
        rr(-3, -124, 6, 14, 2); fc('#5d6e7e');
        rr(-25, -168, 50, 46, 7); fc('#9db3c7'); rr(-13, -154, 32, 15, 6); fc('#17222c');
        glowF(col('#4be3ff'), 12, () => { rr(-10, -151, 26, 9, 4); g.fillStyle = col('#4be3ff'); g.fill(); }); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-6, -150, 9, 2.5);
        rr(-8, -132, 16, 5, 2); fc('#33414f');
        g.beginPath(); g.moveTo(0, -168); g.lineTo(0, -184); g.stroke(); ell(0, -187, 5, 5); glowF(col('#ff5a4a'), 10, () => fc('#ff5a4a'));
        for (const sd of [-1, 1]) { rr(sd*25 - (sd > 0 ? 0 : 6), -152, 6, 18, 3); fc('#6b7f93'); }
      } else if (v === 1) {
        rr(-3, -124, 6, 14, 2); fc('#7a7a85');
        ell(0, -144, 28, 26); fc('#c9d3dc'); ell(0, -146, 21, 17); fc('#17222c');
        for (const x of [-3, 14]) { ell(x, -146, x > 0 ? 8 : 6.5, 8); fc('#ffffff'); ell(x + 2.5, -145, 3.5, 3.5); g.fillStyle = '#17222c'; g.fill(); }
        g.beginPath(); g.moveTo(-2, -137); g.quadraticCurveTo(6, -132, 14, -137); g.lineWidth = 2.5; g.strokeStyle = col('#4be3ff'); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3;
        g.beginPath(); g.moveTo(0, -170); for (let i = 0; i < 5; i++) g.lineTo(i % 2 ? -4 : 4, -176 - i*4); g.stroke(); ell(0, -198, 5, 5); glowF(col('#ffe14a'), 10, () => fc('#ffe14a'));
        for (const sd of [-1, 1]) { rr(sd*28 - 4, -150, 8, 14, 3); fc('#e07a2c'); }
      } else if (v === 3) {
        rr(-5, -128, 10, 8, 2); fc('#9fb6c8'); ell(0, -148, 26, 24); fc('#e8f1f8'); ell(0, -148, 16, 15); fc('#17222c');
        glowF(col('#4be3ff'), 14, () => { ell(6, -148, 8.5, 8.5); g.fillStyle = col('#4be3ff'); g.fill(); }); ell(3.5, -151, 2.6, 2.6); g.fillStyle = '#ffffff'; g.fill();
        g.beginPath(); g.moveTo(0, -172); g.lineTo(0, -184); g.stroke(); g.beginPath(); g.arc(0, -188, 9, Math.PI, 0); g.closePath(); fc('#9fb6c8'); ell(0, -189, 2.5, 2.5); fc('#ff5a4a');
      } else if (v === 4) {
        rr(-10, -132, 20, 8, 2); fc('#2f3f2a'); rr(-28, -170, 56, 48, 10); fc('#6d8f5a'); rr(-5, -182, 10, 14, 3); fc('#4a6640');
        rr(-14, -153, 38, 13, 3); fc('#10140e'); glowF(col('#ffd45a'), 12, () => { rr(-10, -149, 30, 5, 2); g.fillStyle = col('#ffd45a'); g.fill(); });
        for (const sd of [-1, 1]) { ell(sd*23, -128, 3, 3); fc('#c9d36a'); }
      } else if (v === 6) {
        rr(-8, -130, 16, 8, 2); fc('#7e141c'); rr(-25, -172, 50, 48, 13); fc('#b3202a'); rr(-3, -178, 6, 10, 2); fc('#7e141c'); rr(-17, -162, 34, 40, 10); fc('#e0b44a');
        for (const sd of [-1, 1]) glowF(col('#e8fbff'), 12, () => { rr(sd > 0 ? 9 : -9, -150, 12, 5, 2); g.fillStyle = col('#e8fbff'); g.fill(); });
        g.save(); g.lineWidth = 2; g.beginPath(); g.moveTo(-2, -134); g.lineTo(14, -134); g.moveTo(1, -129); g.lineTo(11, -129); g.stroke(); g.restore();
      } else if (v === 5) {
        rr(-7, -130, 14, 8, 2); fc('#3a2a12'); rr(-22, -176, 44, 54, 14); fc('#e0b44a'); rr(-10, -158, 30, 24, 10); fc('#1a1410');
        for (const x of [-1, 13]) glowF(col('#7dffe1'), 10, () => { ell(x, -146, 3.6, 3.6); g.fillStyle = col('#7dffe1'); g.fill(); });
        g.beginPath(); g.moveTo(-16, -176); g.lineTo(-11, -192); g.lineTo(-4, -180); g.lineTo(0, -195); g.lineTo(4, -180); g.lineTo(11, -192); g.lineTo(16, -176); g.closePath(); fc('#f6d36a');
      } else {
        rr(-10, -132, 20, 8, 2); fc('#262b33');
        rr(-24, -170, 48, 44, 12); fc('#5d6675'); rr(-6, -182, 12, 14, 3); fc('#ff6a3c'); rr(-14, -156, 36, 18, 8); fc('#14171c');
        glowF(col('#ff3b2f'), 16, () => { ell(6, -147, 9, 9); g.fillStyle = col('#ff3b2f'); g.fill(); }); ell(4, -150, 3, 3); g.fillStyle = '#ffd0c8'; g.fill();
      }
      g.restore(); },
  },
};
// ---------- Costumes de la boutique : des silhouettes inspirées des grands films fantastiques (archétypes, sans reprendre de personnage précis) ----------
/* 17/12 : prix = objectif : ≈ 1,2× (1ᵉʳ costume) à 2× (2ᵉ) la Renommée cumulée qu'il fallait pour DÉBLOQUER la race (robot niv. 10 ≈ 6 000, squelette 15 ≈ 30 000, orc 20 ≈ 94 000, golem 25 ≈ 231 000, Esprit 30 ≈ 482 000) ; costume verrouillé tant que la race n'est pas débloquée ; humains : 3 costumes de 800 à 3 500 */
const COSTUMES = [ // k, race, nom, prix en Renommée, icône, champs appliqués au cogneur
  { k:'armure', race:'robot', n:'Armure rouge et or', p:12000, i:'🦾', f:{ rv:6, rt:6, rh:6, hs:[0, 0, 0] } },
  { k:'pirate', race:'humain', n:'Capitaine pirate', p:800, i:'🏴‍☠️', f:{ hair:'#1c120c', cloth:'#8a2323', pants:'#2a2018' } },
  { k:'magicien', race:'humain', n:'Magicien gris', p:1800, i:'🧙', f:{ hair:'#e9e6df', cloth:'#8d96a3', pants:'#5d6672', beard:true } },
  { k:'apprenti', race:'humain', n:'Apprenti sorcier', p:3500, i:'🪄', f:{ hair:'#1a1410', cloth:'#26324f', pants:'#1c2236' } },
  { k:'blanc', race:'robot', n:'Compagnon blanc', p:7000, i:'🤍', f:{ rv:3, rt:3, rh:3, hs:[0, 0, 0] } },
  { k:'spectre', race:'squelette', n:'Capitaine spectral', p:36000, i:'👻', f:{ hs:[0, 190, 170] } },
  { k:'chef', race:'orc', n:'Chef de guerre', p:113000, i:'⚔️', f:{ hs:[-14, 280, 0] } },
  { k:'mousse', race:'golem', n:'Colosse de mousse', p:277000, i:'🌿', f:{ rt:1, rh:2, hs:[0, 90, 90] } },
  { k:'genie', race:'elem', n:'Génie bleu', p:578000, i:'🧞', f:{ hs:[200, 200, 200] } },
];
/* 17/12 : classe thème (cl) et nouveaux costumes. cl : tank, heal, melee, dist, mage, pois, fun (cosmétique : aucun effet de jeu) */
const CSCL = { pirate:'melee', magicien:'mage', apprenti:'mage', armure:'melee', blanc:'heal', spectre:'mage', chef:'melee', mousse:'tank', genie:'mage' }, CSCLS = { tank:['🛡️', 'Tank'], heal:['💚', 'Soigneur'], melee:['⚔️', 'Mêlée'], dist:['🏹', 'Distance'], mage:['✨', 'Mage'], pois:['🧪', 'Poison'], fun:['🎭', 'Parodie'] };
COSTUMES.push(
  { k:'moine', race:'humain', n:'Moine guérisseur', cl:'heal', p:1200, i:'🙏', f:{ hair:'#6a4a2a', cloth:'#8b6b43', pants:'#8b6b43', beard:false } },
  { k:'cowboy', race:'humain', n:'Cowboy', cl:'dist', p:2600, i:'🤠', f:{ hair:'#4a2c14', cloth:'#e8dcc0', pants:'#3d4f7a', beard:false } },
  { k:'robin', race:'humain', n:'Archer des bois', cl:'dist', p:5000, i:'🏹', f:{ hair:'#6a3d1c', cloth:'#3f8f3d', pants:'#5b4a2a', beard:false } },
  { k:'viking', race:'humain', n:'Viking', cl:'melee', p:9000, i:'🪓', f:{ hair:'#c8782a', cloth:'#7a5230', pants:'#4a3a2a', beard:false } },
  { k:'samourai', race:'humain', n:'Samouraï', cl:'melee', p:16000, i:'🏯', f:{ hair:'#15110f', cloth:'#233a6e', pants:'#1c2a52', beard:false } },
  { k:'quichotte', race:'humain', n:'Chevalier à la bassine', cl:'tank', p:28000, i:'🛡️', f:{ hair:'#c9c3b5', cloth:'#8a95a4', pants:'#6a5a48', beard:false } },
  { k:'peste', race:'humain', n:'Docteur Peste', cl:'pois', p:55000, i:'🐦‍⬛', f:{ hair:'#1c1822', cloth:'#26222d', pants:'#1c1822', beard:false } },
  { k:'merlin', race:'humain', n:'Enchanteur étoilé', cl:'mage', p:120000, i:'🔮', f:{ hair:'#f1efe8', cloth:'#3d4bb0', pants:'#2c3680', beard:false } },
  { k:'hero', race:'humain', n:'Super-héros à cape', cl:'fun', p:400000, i:'🦸', f:{ hair:'#1c120c', cloth:'#2f6fe0', pants:'#1f55b8', beard:false } }
);
/* 19/12 : tenues FÉMININES (sx:'f') : archétypes originaux, aucun nom ni emblème protégé ; portées par les cogneuses seulement */
COSTUMES.push(
  { k:'f_justiciere', race:'humain', sx:'f', n:'Justicière masquée', cl:'fun', p:8000, i:'🦹‍♀️', f:{ hair:'#2a1a12', cloth:'#5a2a7a', pants:'#2a1c3a', beard:false } },
  { k:'f_felin', race:'humain', sx:'f', n:'Cambrioleuse féline', cl:'dist', p:18000, i:'🐈‍⬛', f:{ hair:'#15110f', cloth:'#1c1c24', pants:'#1c1c24', beard:false } },
  { k:'f_amazone', race:'humain', sx:'f', n:'Guerrière amazone', cl:'melee', p:42000, i:'🏺', f:{ hair:'#6a3d1c', cloth:'#b8742e', pants:'#8a4a20', beard:false } },
  { k:'f_sorciere', race:'humain', sx:'f', n:'Sorcière lunaire', cl:'mage', p:64000, i:'🌙', f:{ hair:'#d8d4e8', cloth:'#2a3a78', pants:'#1c2658', beard:false } },
  { k:'f_medecin', race:'humain', sx:'f', n:'Médecin de bataille', cl:'heal', p:5000, i:'⛑️', f:{ hair:'#8a3a1c', cloth:'#e9e6df', pants:'#6a7a58', beard:false } },
  { k:'f_archere', race:'humain', sx:'f', n:'Archère des neiges', cl:'dist', p:30000, i:'❄️', f:{ hair:'#e8d8b0', cloth:'#7a98b8', pants:'#4a5a78', beard:false } },
  { k:'f_chevaliere', race:'humain', sx:'f', n:'Chevalière d’argent', cl:'tank', p:22000, i:'🛡️', f:{ hair:'#8a5a2a', cloth:'#aab4c2', pants:'#5a6472', beard:false } },
  { k:'f_alchimiste', race:'humain', sx:'f', n:'Alchimiste', cl:'pois', p:48000, i:'⚗️', f:{ hair:'#2a5a3a', cloth:'#3a6a4a', pants:'#2a3a2a', beard:false } },
  { k:'f_exploratrice', race:'humain', sx:'f', n:'Exploratrice', cl:'fun', p:12000, i:'🧭', f:{ hair:'#4a2c14', cloth:'#c8a870', pants:'#6a5a3a', beard:false } }
);
const RBX = v => ({ rv:v, rt:v, rh:v, hs:[0, 0, 0] });
COSTUMES.push(
  { k:'r_infirmier', race:'robot', n:'Infirmier-robot', cl:'heal', p:9500, i:'🩺', f:RBX(3) },
  { k:'r_gladiateur', race:'robot', n:'Gladiateur-bot', cl:'melee', p:15000, i:'🏛️', f:RBX(2) },
  { k:'r_aspirateur', race:'robot', n:'Aspirateur blindé', cl:'tank', p:19000, i:'🌀', f:RBX(4) },
  { k:'r_cowboy', race:'robot', n:'Robot cowboy', cl:'dist', p:21000, i:'🤠', f:RBX(0) },
  { k:'r_savant', race:'robot', n:'Savant fou', cl:'mage', p:23000, i:'🧪', f:RBX(0) },
  { k:'r_chimiste', race:'robot', n:'Chimiste', cl:'pois', p:24000, i:'☣️', f:RBX(4) },
  { k:'r_cosmonaute', race:'robot', n:'Cosmonaute', cl:'fun', p:26000, i:'🚀', f:RBX(1) }
);
COSTUMES.push(
  { k:'sq_passeur', race:'squelette', n:'Passeur d’âmes', cl:'heal', p:44000, i:'🏮', f:RBX(0) },
  { k:'sq_chevalier', race:'squelette', n:'Chevalier de la Mort', cl:'tank', p:58000, i:'💀', f:RBX(0) },
  { k:'sq_mousquetaire', race:'squelette', n:'Mousquetaire squelette', cl:'melee', p:72000, i:'🪶', f:RBX(0) },
  { k:'sq_apothicaire', race:'squelette', n:'Apothicaire borgia', cl:'pois', p:88000, i:'⚗️', f:RBX(0) },
  { k:'sq_liche', race:'squelette', n:'Liche', cl:'mage', p:105000, i:'👑', f:RBX(0) },
  { k:'sq_mariachi', race:'squelette', n:'Mariachi des morts', cl:'dist', p:120000, i:'🎺', f:RBX(0) }
);
COSTUMES.push(
  { k:'or_chaman', race:'orc', n:'Chaman à plumes', cl:'heal', p:128000, i:'🪶', f:RBX(0) },
  { k:'or_gladiateur', race:'orc', n:'Gladiateur', cl:'tank', p:165000, i:'🏛️', f:RBX(0) },
  { k:'or_chasseur', race:'orc', n:'Chasseur de trolls', cl:'dist', p:205000, i:'🏹', f:RBX(0) },
  { k:'or_viking', race:'orc', n:'Orc viking', cl:'melee', p:255000, i:'🪓', f:RBX(0) },
  { k:'or_sumo', race:'orc', n:'Sumo', cl:'fun', p:320000, i:'🍙', f:RBX(0) },
  { k:'g_statue', race:'golem', n:'Statue grecque', cl:'tank', p:300000, i:'🏺', f:RBX(0) },
  { k:'g_druide', race:'golem', n:'Druide moussu', cl:'heal', p:350000, i:'🍄', f:RBX(1) },
  { k:'g_bucheron', race:'golem', n:'Bûcheron de roc', cl:'melee', p:410000, i:'🪓', f:RBX(0) },
  { k:'g_pierrier', race:'golem', n:'Pierrier', cl:'dist', p:480000, i:'🪨', f:RBX(0) },
  { k:'g_neige', race:'golem', n:'Bonhomme de neige', cl:'fun', p:590000, i:'⛄', f:RBX(0) },
  { k:'e_phare', race:'elem', n:'Phare vivant', cl:'tank', p:640000, i:'🗼', f:RBX(0) },
  { k:'e_fee', race:'elem', n:'Fée', cl:'heal', p:720000, i:'🧚', f:RBX(2) },
  { k:'e_brume', race:'elem', n:'Brume vivante', cl:'pois', p:820000, i:'☣️', f:{ rv:1, rt:1, rh:1, hs:[280, 280, 280] } },
  { k:'e_orage', race:'elem', n:'Génie de l’orage', cl:'mage', p:960000, i:'⛈️', f:RBX(2) }
);
for (const c of COSTUMES) { if (!c.cl) c.cl = CSCL[c.k] || 'fun'; }
const csFits = (c, fem) => !c.sx || !!fem; /* une tenue féminine n'est portée que par une cogneuse */
const costumeOf = L => L.cs || (L.old ? 'armure' : null);
const costumeWorn = (k, except) => st.roster.find(x => x !== except && costumeOf(x.look) === k); // un seul cogneur par costume
let mkCs = null;
function costumeNew(L, race, k){ const t = { look: L }; costumeApply(t, k); return L; }
const CSORD0 = ['tank', 'heal', 'melee', 'dist', 'mage', 'pois', 'fun'], csSort = L => L.slice().sort((a, b) => CSORD0.indexOf(a.cl) - CSORD0.indexOf(b.cl) || a.p - b.p);
const csChip = c => { const q = CSCLS[c.cl] || CSCLS.fun; return `<span class="cscl cl-${c.cl}">${q[0]} ${q[1]}</span>`; };
function csPick(){ /* costumes débloqués pour la race en cours de création, groupés par classe */
  const O = csSort(COSTUMES.filter(c => c.race === mkRace && csFits(c, mkSex() === 'f') && shop().own['s_' + c.k]));
  if (mkCs && !O.some(c => c.k === mkCs && !costumeWorn(c.k))) mkCs = null;
  if (!O.length) return '';
  return `<div class="cstm csf" role="group" aria-label="Costume">${O.map(c => { const w = costumeWorn(c.k); return `<button type="button" class="small csb" data-mkcs="${c.k}" aria-pressed="${mkCs === c.k}" ${w ? 'disabled' : ''}><span class="csbi">${c.i}</span><span class="csbt"><b>${esc(c.n)}</b>${w ? `<small>porté par ${esc(w.name)}</small>` : csChip(c)}</span></button>`; }).join('')}</div>`;
}
function costumeFiche(b){ /* choix du costume dans la fiche : costumes achetés pour la race du cogneur, groupés par classe */
  const cur = costumeOf(b.look), L = csSort(COSTUMES.filter(c => c.race === raceOf(b) && csFits(c, b.look && b.look.fem) && shop().own['s_' + c.k]));
  if (!L.length) return '';
  return `<div class="cstm csf">${L.map(c => { const w = cur !== c.k && costumeWorn(c.k, b); return `<button type="button" class="small csb" data-cs="${c.k}" aria-pressed="${cur === c.k}"><span class="csbi">${c.i}</span><span class="csbt"><b>${esc(c.n)}</b>${w ? '<small>porté par ' + esc(w.name) + '</small>' : csChip(c)}</span><span class="csba">${cur === c.k ? 'Retirer' : w ? 'Prendre' : 'Mettre'}</span></button>`; }).join('')}</div>`;
}
const CSXC = ['boots', 'belt', 'band']; /* 28/12 : bottes, ceinture et bandeau choisis à la création ne recolorent pas un costume humain (mémorisés dans old, rendus au retrait) */
function csDropCols(L){ if (!L.cs || L.race || !L.old) return; for (const f of CSXC) if (L[f] != null) { if (!(f in L.old)) L.old[f] = L[f]; delete L[f]; } }
function costumeApply(b, k){ // met (ou retire) un costume : l'apparence d'origine est mémorisée pour pouvoir la retrouver
  const L = b.look, C = COSTUMES.find(c => c.k === k); if (!C || C.race !== raceOf(b) || !csFits(C, b.look && b.look.fem)) return;
  const w0 = costumeWorn(k, b); if (w0 && L.cs !== k) costumeApply(w0, k); // transfert : le porteur actuel retrouve son apparence d'origine
  if (costumeWorn(k, b) && L.cs !== k) return;
  if (L.old && L.cs !== k) { for (const f of Object.keys(L.old)) { if (L.old[f] == null) delete L[f]; else L[f] = L.old[f]; } delete L.old; delete L.cs; } // d'un costume à l'autre : on repasse par l'apparence d'origine
  if (L.old) { for (const f of Object.keys(L.old)) { if (L.old[f] == null) delete L[f]; else L[f] = L.old[f]; } delete L.old; delete L.cs; }
  else { L.old = {}; for (const f of Object.keys(C.f)) L.old[f] = L[f] == null ? null : JSON.parse(JSON.stringify(L[f])); L.cs = k; Object.assign(L, JSON.parse(JSON.stringify(C.f))); csDropCols(L); }
  mixC.delete(L);
}
let CSFEM = false; /* 19/12 : pas de barbe de costume sur une femme */
function costumeHead(L, D, col){
  CSFEM = !!L.fem; const [cx, cy] = HEADS[D.head] || HEADS[0], k = L.cs; g.save(); g.lineJoin = 'round'; g.lineWidth = 2.6;
  const fill = (c) => { g.fillStyle = col(c); g.fill(); g.stroke(); };
  if (k === 'pirate') {
    headband(col('#b3202a'), cx/19.5, cy/19.5);
    g.beginPath(); ell(0, -cy + 2, 29, 7); fill('#2b1d14'); // bord du tricorne
    g.beginPath(); g.moveTo(-19, -cy + 3); g.quadraticCurveTo(-12, -cy - 20, 0, -cy - 14); g.quadraticCurveTo(12, -cy - 20, 19, -cy + 3); g.closePath(); fill('#35241a');
    g.lineWidth = 2; g.strokeStyle = col('#e0b44a'); g.beginPath(); g.moveTo(-26, -cy + 3); g.quadraticCurveTo(0, -cy + 12, 26, -cy + 3); g.stroke(); g.strokeStyle = INK;
    g.lineWidth = 2.4; ell(0, -cy - 6, 3.4, 3.4); fill('#e8e0c8');
  } else if (k === 'magicien') {
    g.beginPath(); ell(0, -cy + 3, 27, 6); fill('#6f7a88');
    g.beginPath(); g.moveTo(-16, -cy + 3); g.quadraticCurveTo(-9, -cy - 22, 8, -cy - 38); g.quadraticCurveTo(11, -cy - 18, 16, -cy + 3); g.closePath(); fill('#7c8794');
    g.beginPath(); g.moveTo(-15, -cy - 2); g.quadraticCurveTo(0, -cy + 3, 15, -cy - 2); g.lineTo(15.8, -cy - 6); g.quadraticCurveTo(0, -cy - 2, -15.8, -cy - 6); g.closePath(); fill('#4a5260');
  } else if (k === 'apprenti') {
    for (const x of [3, 15.5]) { g.beginPath(); g.arc(x, -2, 5.6, 0, Math.PI*2); g.lineWidth = 2.2; g.stroke(); }
    g.beginPath(); g.moveTo(8.6, -2.5); g.quadraticCurveTo(9.4, -4, 10, -2.5); g.stroke();
    g.lineWidth = 2; g.strokeStyle = col('#c0392b'); g.beginPath(); g.moveTo(9, -14); g.lineTo(7, -10); g.lineTo(10, -9); g.lineTo(8, -5); g.stroke(); g.strokeStyle = INK;
  } else if (CSH[k]) { g.lineWidth = 2.6; CSH[k](L, col, cx, cy); }
  g.restore();
}
function costumeBody(L, col){
  if (L.race && RDRAW[L.race]) { const R = CSR[L.cs]; if (R && R.body) { g.save(); g.translate(8, 0); g.lineJoin = 'round'; g.lineWidth = 3; R.body(L, col, csAn(L)); g.restore(); } return; }
  const k = L.cs; g.save(); g.lineJoin = 'round'; g.lineWidth = 2.4;
  const fill = c => { g.fillStyle = col(c); g.fill(); g.stroke(); };
  if (k === 'pirate') { rr(-22, -57, 44, 9, 3); fill('#c0392b'); g.beginPath(); g.moveTo(8, -50); g.lineTo(16, -34); g.lineTo(9, -36); g.lineTo(3, -48); g.closePath(); fill('#a82e22'); rr(-4, -58, 9, 11, 2); fill('#e0b44a'); }
  else if (k === 'magicien') { rr(-21, -55, 42, 6, 3); fill('#d8d3c4'); g.beginPath(); g.moveTo(2, -50); g.lineTo(4, -34); g.lineTo(-1, -36); g.lineTo(-2, -49); g.closePath(); fill('#d8d3c4'); }
  else if (k === 'apprenti') { rr(-15, -93, 30, 8, 3); fill('#b3202a'); for (const x of [-8, 0, 8]) { rr(x - 2, -93, 4, 8, 1); fill('#e0b44a'); } g.beginPath(); g.moveTo(8, -86); g.lineTo(11, -66); g.lineTo(4, -67); g.lineTo(3, -85); g.closePath(); fill('#b3202a'); }
  else if (CSB[k]) { g.lineWidth = 2.4; CSB[k](L, col); }
  g.restore();
}
/* ---------- 17/12 : costumes humains emblématiques (archétypes et parodies, aucun personnage protégé) ----------
   Têtes dessinées dans le repère de la tête (centre 0,0, haut = -cy) ; corps dans le repère du torse ; cape dessinée DERRIÈRE le personnage. */
const csFill = (col, c, st) => { g.fillStyle = col(c); g.fill(); if (st !== false) g.stroke(); };
const csPoly = (col, pts, c, st) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); csFill(col, c, st); };
const csShine = (x, y, rx, ry, a = 0.28) => { g.fillStyle = `rgba(255,255,255,${a})`; ell(x, y, rx, ry); g.fill(); };
const csStar = (x, y, r, c) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, q = i % 2 ? r*0.45 : r; g.lineTo(x + Math.cos(a)*q, y + Math.sin(a)*q); } g.closePath(); g.fillStyle = c; g.fill(); };
/* silhouette du buste : bord gauche / droit à la hauteur y (du col -101 aux cuisses -28) */
const csBL = y => -20 + 5*Math.min(1, (y + 101)/59), csBR = y => 32 - 13*Math.pow(Math.min(1, Math.max(0, (y + 101)/59)), 1.15);
const csBody = (col, y0, y1, c, ex = 1.5) => { g.beginPath(); g.moveTo(csBL(y0) - ex, y0); g.lineTo(csBR(y0) + ex, y0); for (let y = y0; y <= y1; y += 6) g.lineTo(csBR(y) + ex, y); g.lineTo(csBR(y1) + ex, y1); g.lineTo(csBL(y1) - ex, y1); for (let y = y1; y >= y0; y -= 6) g.lineTo(csBL(y) - ex, y); g.closePath(); csFill(col, c); };
const csBeard = (col, c, len, w) => { if (CSFEM) return; g.beginPath(); g.moveTo(-17, 2); g.quadraticCurveTo(-w, 14 + len*0.5, 2, 18 + len); g.quadraticCurveTo(w + 14, 14 + len*0.5, 19, 2); g.quadraticCurveTo(14, 11, 7, 10); g.quadraticCurveTo(0, 8, -8, 11); g.quadraticCurveTo(-14, 9, -17, 2); g.closePath(); csFill(col, c); };
const CSH = { /* têtes : (L, col, cx, cy) */
  quichotte(L, col, cx, cy){ /* bassine de barbier en laiton, moustache tombante */
    g.beginPath(); g.moveTo(-cx - 1, -cy + 8); g.bezierCurveTo(-cx - 2, -cy - 18, cx + 2, -cy - 18, cx + 1, -cy + 8); g.quadraticCurveTo(0, -cy + 14, -cx - 1, -cy + 8); g.closePath(); csFill(col, '#e0b84e');
    ell(0, -cy + 8, cx + 4, 5.2); csFill(col, '#b98a2a'); ell(5, -cy + 8.4, 7, 2.6); g.fillStyle = col('#3a2a12'); g.fill();
    csShine(-6, -cy - 4, 4, 8, 0.4); g.save(); g.lineWidth = 1.8; g.beginPath(); g.moveTo(-cx + 3, -cy + 3); g.bezierCurveTo(-8, -cy - 12, 8, -cy - 12, cx - 3, -cy + 3); g.stroke(); g.restore();
    rr(-1.5, -cy - 15, 3, 5, 1); csFill(col, '#b98a2a'); /* pied de la bassine */
    if (!CSFEM) {g.lineWidth = 2.6; g.strokeStyle = INK; g.fillStyle = col('#c9c3b5'); for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(8 + sd*2, 9); g.quadraticCurveTo(8 + sd*12, 7, 8 + sd*20, 15); g.quadraticCurveTo(8 + sd*11, 12, 8 + sd*2, 12.5); g.closePath(); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(-3, 19); g.quadraticCurveTo(8, 36, 19, 19); g.quadraticCurveTo(8, 25, -3, 19); g.closePath(); csFill(col, '#c9c3b5');  }},
  moine(L, col, cx, cy){ /* tonsure : crâne rasé, couronne de cheveux, bonnet de capuche plié sur la nuque */
    g.beginPath(); g.moveTo(-cx + 0.5, -2); g.bezierCurveTo(-cx - 1, -cy - 3, cx + 1, -cy - 3, cx - 0.5, -2); g.quadraticCurveTo(0, -cy + 7, -cx + 0.5, -2); g.closePath(); g.fillStyle = col(L.skin); g.fill();
    g.lineWidth = 2.2; g.beginPath(); g.moveTo(-cx + 0.8, -2); g.bezierCurveTo(-cx - 1, -cy - 3, cx + 1, -cy - 3, cx - 0.5, -2); g.stroke(); csShine(3, -cy + 1, 7, 3.5, 0.32);
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd*(cx - 1), -3); g.quadraticCurveTo(sd*(cx + 4), 4, sd*(cx - 2), 10); g.quadraticCurveTo(sd*(cx - 6), 2, sd*(cx - 7), -6); g.closePath(); csFill(col, '#6a4a2a'); }
    },
  samourai(L, col, cx, cy){ /* chignon, bandeau blanc au soleil rouge */
    g.beginPath(); g.moveTo(-9, -cy + 2); g.quadraticCurveTo(-18, -cy - 12, -4, -cy - 14); g.quadraticCurveTo(8, -cy - 13, 2, -cy + 2); g.closePath(); csFill(col, '#15110f'); csShine(-6, -cy - 9, 3, 1.8, 0.25);
    rr(-9, -cy - 1, 11, 5, 1.5); csFill(col, '#c0392b'); /* lien du chignon */
    g.beginPath(); g.moveTo(-cx - 1, -9); g.quadraticCurveTo(0, -19, cx + 1, -9); g.lineTo(cx + 1, -3.5); g.quadraticCurveTo(0, -12, -cx - 1, -3.5); g.closePath(); csFill(col, '#f4f1ea');
    g.fillStyle = col('#d0222c'); ell(5, -9.4, 3.2, 3.2); g.fill();
    for (const a of [0.5, 1.0]) { g.save(); g.translate(-cx - 0.5, -5); g.rotate(a); rr(-2.4, 0, 4.8, 15, 2); csFill(col, '#f4f1ea'); g.restore(); }
    g.lineWidth = 2.2; g.beginPath(); g.moveTo(-5, -14); g.quadraticCurveTo(-1, -17, 3, -13); g.stroke();
    g.fillStyle = col('#15110f'); g.beginPath(); g.moveTo(4, 12); g.quadraticCurveTo(10, 9, 18, 13); g.quadraticCurveTo(10, 11.5, 4, 14); g.closePath(); g.fill(); },
  viking(L, col, cx, cy){ /* casque rond à rivets, deux cornes d'ivoire, barbe tressée */
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd*(cx - 3), -cy + 7); g.bezierCurveTo(sd*(cx + 12), -cy + 8, sd*(cx + 14), -cy - 8, sd*(cx + 7), -cy - 20); g.bezierCurveTo(sd*(cx + 5), -cy - 8, sd*(cx + 1), -cy - 1, sd*(cx - 7), -cy + 1); g.closePath(); csFill(col, '#efe3c2'); g.save(); g.lineWidth = 1.6; g.beginPath(); g.moveTo(sd*(cx + 3), -cy + 2); g.lineTo(sd*(cx + 7), -cy + 4); g.moveTo(sd*(cx + 8), -cy - 5); g.lineTo(sd*(cx + 11), -cy - 2); g.stroke(); g.restore(); }
    g.beginPath(); g.moveTo(-cx - 1.5, -4); g.bezierCurveTo(-cx - 2, -cy - 13, cx + 2, -cy - 13, cx + 1.5, -4); g.closePath(); csFill(col, '#8e99a8'); csShine(-5, -cy - 3, 4, 7, 0.35);
    rr(-cx - 3, -10, cx*2 + 6, 6.5, 2.5); csFill(col, '#5d6674'); g.fillStyle = col('#e0b44a'); for (const x of [-12, -4, 4, 12]) { ell(x, -6.7, 1.5, 1.5); g.fill(); }
    rr(-1.5, -10, 3, 15, 1.5); csFill(col, '#5d6674'); /* nasal */
    if (!CSFEM) {for (const [x, c] of [[-9, '#c8782a'], [3, '#c8782a']]) { for (let i = 0; i < 4; i++) { ell(x + (i % 2 ? 1 : -1), 13 + i*7, 4.2, 4.6); csFill(col, i % 2 ? c : shade(c, -0.18)); } }
    rr(-10, 12, 26, 6, 3); csFill(col, '#c8782a');  }},
  robin(L, col, cx, cy){ /* chapeau vert pointu à plume rouge */
    g.beginPath(); g.moveTo(-cx - 2, -5); g.bezierCurveTo(-cx - 4, -cy - 4, -4, -cy - 12, 12, -cy - 16); g.quadraticCurveTo(30, -cy - 26, 33, -cy - 6); g.quadraticCurveTo(22, -cy - 12, cx + 1, -8); g.quadraticCurveTo(cx - 2, -13, 0, -11); g.quadraticCurveTo(-cx + 3, -9, -cx - 2, -5); g.closePath(); csFill(col, '#3f8f3d');
    csShine(-6, -cy - 4, 3.2, 7, 0.3);
    g.beginPath(); g.moveTo(-cx - 3, -3); g.quadraticCurveTo(0, -16, cx + 3, -8); g.lineTo(cx + 3, -3); g.quadraticCurveTo(0, -11, -cx - 3, 1); g.closePath(); csFill(col, '#2a6a2c');
    g.beginPath(); g.moveTo(-6, -cy + 3); g.bezierCurveTo(-18, -cy - 8, -22, -cy - 26, -6, -cy - 31); g.bezierCurveTo(-8, -cy - 22, -2, -cy - 12, 1, -cy + 1); g.closePath(); csFill(col, '#d6342c'); g.save(); g.lineWidth = 1.6; g.beginPath(); g.moveTo(-5, -cy + 1); g.quadraticCurveTo(-14, -cy - 14, -7, -cy - 27); g.stroke(); g.restore(); },
  cowboy(L, col, cx, cy){ /* chapeau à larges bords, bandana autour du cou */
    g.beginPath(); g.moveTo(-cx - 16, -cy - 1); g.quadraticCurveTo(-cx - 8, -cy + 9, 0, -cy + 7); g.quadraticCurveTo(cx + 8, -cy + 9, cx + 17, -cy - 1); g.quadraticCurveTo(cx + 6, -cy + 1, 0, -cy + 1); g.quadraticCurveTo(-cx - 6, -cy + 1, -cx - 16, -cy - 1); g.closePath(); csFill(col, '#d6a85c');
    g.beginPath(); g.moveTo(-14, -cy + 3); g.bezierCurveTo(-17, -cy - 12, -11, -cy - 17, -5, -cy - 14); g.quadraticCurveTo(0, -cy - 8, 5, -cy - 14); g.bezierCurveTo(11, -cy - 17, 17, -cy - 12, 14, -cy + 3); g.quadraticCurveTo(0, -cy + 8, -14, -cy + 3); g.closePath(); csFill(col, '#c99650');
    g.beginPath(); g.moveTo(-14.4, -cy + 0.5); g.quadraticCurveTo(0, -cy + 6, 14.4, -cy + 0.5); g.lineTo(14.7, -cy - 3); g.quadraticCurveTo(0, -cy + 2, -14.7, -cy - 3); g.closePath(); csFill(col, '#5b3a1a'); g.fillStyle = col('#e0b44a'); for (const x of [-8, 0, 8]) { ell(x, -cy + 1.3 + (x ? 0.2 : 0.6), 1.5, 1.5); g.fill(); }
    csShine(-8, -cy - 9, 2.2, 4, 0.3);
    g.fillStyle = col('#8a6a3a'); g.beginPath(); g.moveTo(3, 15); g.quadraticCurveTo(10, 10, 17, 14); g.quadraticCurveTo(10, 13, 3, 17); g.closePath(); g.fill(); g.lineWidth = 2.6; },
  merlin(L, col, cx, cy){ /* grand chapeau bleu nuit étoilé à pointe recourbée, longue barbe blanche */
    g.beginPath(); ell(0, -cy + 4, cx + 11, 6); csFill(col, '#34408f');
    g.beginPath(); g.moveTo(-17, -cy + 4); g.bezierCurveTo(-15, -cy - 22, 6, -cy - 30, 22, -cy - 36); g.bezierCurveTo(32, -cy - 40, 36, -cy - 30, 30, -cy - 26); g.bezierCurveTo(18, -cy - 28, 10, -cy - 12, 17, -cy + 4); g.closePath(); csFill(col, '#3d4bb0');
    csShine(-8, -cy - 8, 3, 9, 0.22); csStar(-4, -cy - 8, 4.2, col('#f4d35e')); csStar(8, -cy - 18, 3, col('#f4d35e')); g.fillStyle = col('#f4d35e'); g.beginPath(); g.arc(7, -cy - 3, 3.6, 0.6, 5.7); g.arc(8.4, -cy - 3, 2.6, 5.5, 0.8, true); g.fill();
    g.beginPath(); g.moveTo(-cx - 2, -cy + 4); g.quadraticCurveTo(0, -cy + 12, cx + 2, -cy + 4); g.lineTo(cx + 2, -cy + 1); g.quadraticCurveTo(0, -cy + 8, -cx - 2, -cy + 1); g.closePath(); csFill(col, '#f4d35e');
    csBeard(col, '#f1efe8', 40, 24); g.lineWidth = 2; g.beginPath(); g.moveTo(-2, 24); g.quadraticCurveTo(0, 36, -3, 46); g.moveTo(8, 26); g.quadraticCurveTo(9, 38, 6, 52); g.stroke(); g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(8, 10); g.quadraticCurveTo(19, 5, 29, 12); g.quadraticCurveTo(19, 13, 8, 15); g.closePath(); csFill(col, '#f1efe8'); },
  peste(L, col, cx, cy){ /* masque à long bec de cuir, lunettes rondes, chapeau noir à larges bords */
    g.beginPath(); g.moveTo(-cx + 1, -9); g.bezierCurveTo(-cx - 2, 8, -6, 21, 8, 21); g.bezierCurveTo(14, 21, 14, 13, cx + 1, 9); g.bezierCurveTo(cx + 4, -3, cx - 2, -12, 2, -13); g.closePath(); csFill(col, '#b99358');
    g.beginPath(); g.moveTo(10, -1); g.bezierCurveTo(24, 0, 40, 8, 50, 26); g.bezierCurveTo(34, 24, 22, 22, 10, 18); g.closePath(); csFill(col, '#cfab6c');
    g.save(); g.lineWidth = 1.8; g.beginPath(); g.moveTo(11, 8); g.bezierCurveTo(24, 10, 36, 16, 46, 24); g.stroke(); g.restore(); csShine(20, 8, 8, 2.2, 0.3);
    ell(32, 17, 1.8, 1.4); g.fillStyle = col('#3a2a12'); g.fill();
    for (const [x, y] of [[4, -4], [15, -4]]) { ell(x, y, 6, 6); csFill(col, '#5d4630'); ell(x, y, 3.9, 3.9); csFill(col, '#e8a43a'); csShine(x - 1.4, y - 1.6, 1.6, 1.2, 0.7); }
    g.beginPath(); ell(0, -cy + 5, cx + 15, 5.6); csFill(col, '#1f1a22'); rr(-15, -cy - 13, 30, 19, 5); csFill(col, '#2a2330'); rr(-15, -cy - 2, 30, 4.4, 1.5); csFill(col, '#8a6a3a'); csShine(-8, -cy - 8, 3, 3, 0.2); },
  f_justiciere(L, col, cx, cy){ /* masque noir qui couvre les yeux, deux petites cornes d'oreilles */
    g.beginPath(); g.moveTo(-cx + 1, -11); g.quadraticCurveTo(0, -16, cx + 2, -11); g.lineTo(cx + 3, 2); g.quadraticCurveTo(8, 5, 0, 1); g.quadraticCurveTo(-8, 5, -cx + 1, 2); g.closePath(); csFill(col, '#1c1424');
    for (const x of [5, 15]) { g.beginPath(); g.moveTo(x - 4.4, -6); g.quadraticCurveTo(x, -10, x + 4.6, -6); g.quadraticCurveTo(x, -1, x - 4.4, -6); g.closePath(); g.fillStyle = col('#ffffff'); g.fill(); ell(x + 1.3, -5.6, 1.9, 2); g.fillStyle = col(L.eye || INK); g.fill(); }
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd*(cx - 3), -cy + 5); g.lineTo(sd*(cx + 4), -cy - 9); g.lineTo(sd*(cx - 11), -cy + 1); g.closePath(); csFill(col, '#1c1424'); } },
  f_felin(L, col, cx, cy){ /* oreilles de chat, loup noir, petit museau */
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd*(cx - 2), -cy + 6); g.lineTo(sd*(cx - 4), -cy - 17); g.lineTo(sd*(cx - 17), -cy + 1); g.closePath(); csFill(col, '#1c1c24'); g.beginPath(); g.moveTo(sd*(cx - 5), -cy + 1); g.lineTo(sd*(cx - 6), -cy - 9); g.lineTo(sd*(cx - 12), -cy - 1); g.closePath(); g.fillStyle = col('#d8648a'); g.fill(); }
    g.beginPath(); g.moveTo(-cx + 1, -10); g.quadraticCurveTo(-8, -15, 0, -9); g.quadraticCurveTo(8, -15, cx - 1, -10); g.lineTo(cx - 1, -1); g.quadraticCurveTo(9, 3, 0, -2); g.quadraticCurveTo(-9, 3, -cx + 1, -1); g.closePath(); csFill(col, '#1c1c24');
    for (const x of [5, 15]) { g.beginPath(); g.moveTo(x - 4.4, -5.4); g.quadraticCurveTo(x, -9.5, x + 4.6, -5.4); g.quadraticCurveTo(x, -2.2, x - 4.4, -5.4); g.closePath(); g.fillStyle = col('#a8e060'); g.fill(); g.stroke(); rr(x + 0.4, -8.6, 1.8, 6.4, 0.9); g.fillStyle = INK; g.fill(); }
    g.beginPath(); g.moveTo(-2.4, 7); g.lineTo(2.4, 7); g.lineTo(0, 10); g.closePath(); g.fillStyle = col('#d8648a'); g.fill(); },
  f_amazone(L, col, cx, cy){ /* diadème doré, peinture de guerre */
    g.beginPath(); g.moveTo(-cx + 1, -cy + 9); g.quadraticCurveTo(0, -cy + 3, cx + 2, -cy + 9); g.lineTo(cx + 2, -cy + 13); g.quadraticCurveTo(0, -cy + 7, -cx + 1, -cy + 13); g.closePath(); csFill(col, '#e0b44a');
    g.beginPath(); g.moveTo(0, -cy - 2); g.lineTo(4.4, -cy + 7); g.lineTo(0, -cy + 10); g.lineTo(-4.4, -cy + 7); g.closePath(); csFill(col, '#d6342c');
    g.save(); g.lineWidth = 2.4; g.strokeStyle = col('#d6342c'); for (const dy of [0, 4]) { g.beginPath(); g.moveTo(cx - 17, 5 + dy); g.lineTo(cx - 11, 8 + dy); g.stroke(); } g.restore(); },
  f_sorciere(L, col, cx, cy){ /* chapeau pointu à large bord, croissant de lune */
    g.beginPath(); ell(0, -cy + 3, cx + 14, 5.4); csFill(col, '#1c2658');
    g.beginPath(); g.moveTo(-cx + 4, -cy + 3); g.quadraticCurveTo(-4, -cy - 12, -8, -cy - 32); g.quadraticCurveTo(6, -cy - 22, cx - 4, -cy + 3); g.closePath(); csFill(col, '#2a3a78');
    g.beginPath(); g.moveTo(-cx + 4, -cy + 1); g.quadraticCurveTo(0, -cy - 3, cx - 4, -cy + 1); g.lineTo(cx - 4, -cy + 5); g.quadraticCurveTo(0, -cy + 1, -cx + 4, -cy + 5); g.closePath(); csFill(col, '#e0b44a');
    g.beginPath(); g.arc(1, -cy - 14, 6, 0.5, 5.8); g.arc(3.4, -cy - 14, 4.6, 5.6, 0.7, true); g.closePath(); csFill(col, '#f4e9a8'); },
  f_medecin(L, col, cx, cy){ /* serre-tête blanc à croix rouge */
    g.beginPath(); g.moveTo(-cx + 1, -cy + 6); g.quadraticCurveTo(0, -cy - 4, cx + 2, -cy + 6); g.lineTo(cx + 2, -cy + 14); g.quadraticCurveTo(0, -cy + 6, -cx + 1, -cy + 14); g.closePath(); csFill(col, '#f4f1ea');
    g.fillStyle = col('#d6342c'); g.fillRect(-1.6, -cy + 1, 3.2, 10); g.fillRect(-5.2, -cy + 4.4, 10.4, 3.2); },
  f_archere(L, col, cx, cy){ /* bonnet fourré, mèche blonde */
    g.beginPath(); g.moveTo(-cx + 1, -cy + 8); g.quadraticCurveTo(-cx - 2, -cy - 14, 2, -cy - 14); g.quadraticCurveTo(cx + 4, -cy - 14, cx + 3, -cy + 8); g.closePath(); csFill(col, '#a8c4e0');
    rr(-cx - 1, -cy + 2, 2*cx + 5, 9, 4); csFill(col, '#f4f1ea'); ell(2, -cy - 16, 5, 5); csFill(col, '#f4f1ea'); },
  f_chevaliere(L, col, cx, cy){ /* casque ouvert à crête rouge */
    g.beginPath(); g.moveTo(-cx + 1, -cy + 9); g.quadraticCurveTo(-cx - 2, -cy - 14, 2, -cy - 15); g.quadraticCurveTo(cx + 4, -cy - 14, cx + 3, -cy + 9); g.closePath(); csFill(col, '#aab4c2');
    rr(-cx + 1, -cy + 3, 2*cx + 3, 6, 3); csFill(col, '#7a8494'); g.beginPath(); g.moveTo(-3, -cy - 14); g.quadraticCurveTo(4, -cy - 28, 14, -cy - 12); g.lineTo(6, -cy - 12); g.closePath(); csFill(col, '#d6342c'); },
  f_alchimiste(L, col, cx, cy){ /* lunettes de verre vert relevées sur le front */
    for (const x of [-7, 7]) { ell(x, -cy + 8, 7.5, 7.5); csFill(col, '#5d4630'); ell(x, -cy + 8, 5, 5); g.fillStyle = col('#8be0a8'); g.fill(); csShine(x - 1.6, -cy + 6.4, 1.8, 1.3, 0.8); }
    rr(-cx + 1, -cy + 12, 2*cx + 3, 3.4, 1.7); csFill(col, '#5d4630'); },
  f_exploratrice(L, col, cx, cy){ /* chapeau de brousse à large bord et ruban */
    g.beginPath(); ell(0, -cy + 3, cx + 13, 5); csFill(col, '#a88850');
    g.beginPath(); g.moveTo(-cx + 3, -cy + 3); g.quadraticCurveTo(-cx + 2, -cy - 16, 2, -cy - 16); g.quadraticCurveTo(cx - 1, -cy - 16, cx - 3, -cy + 3); g.closePath(); csFill(col, '#c8a870');
    rr(-cx + 3, -cy - 3, 2*cx - 5, 5, 2); csFill(col, '#6a3a1a'); },
  hero(L, col, cx, cy){ /* masque domino rouge, épi de cheveux */
    g.beginPath(); g.moveTo(-cx + 1, -9); g.quadraticCurveTo(-8, -13, 0, -9); g.quadraticCurveTo(8, -13, cx + 2, -9); g.lineTo(cx + 3, 1); g.quadraticCurveTo(8, 4, 0, 1); g.quadraticCurveTo(-8, 4, -cx + 1, 1); g.closePath(); csFill(col, '#d6342c');
    for (const x of [5, 15]) { ell(x, -4, x < 10 ? 3.9 : 4.7, 3.6); g.fillStyle = col('#ffffff'); g.fill(); ell(x + 1.4, -3.8, 2.1, 2.4); g.fillStyle = col(L.eye || INK); g.fill(); }
    for (const a of [0.5, 1.0]) { g.save(); g.translate(-cx - 0.5, -5); g.rotate(a); rr(-2.2, 0, 4.4, 13, 2); csFill(col, '#d6342c'); g.restore(); }
    g.beginPath(); g.moveTo(-8, -cy + 3); g.quadraticCurveTo(-12, -cy - 12, 0, -cy - 10); g.quadraticCurveTo(10, -cy - 17, 12, -cy + 2); g.quadraticCurveTo(0, -cy - 2, -8, -cy + 3); g.closePath(); csFill(col, shade(L.hair || '#1c120c', 0)); }
};
const CSB = { /* corps : (L, col) dans le repère du torse */
  quichotte(L, col){ csBody(col, -100, -44, '#8a95a4'); g.save(); g.lineWidth = 2; g.beginPath(); g.moveTo(6, -98); g.quadraticCurveTo(10, -70, 6, -46); g.stroke(); g.beginPath(); g.moveTo(-14, -78); g.quadraticCurveTo(6, -70, 26, -80); g.stroke(); g.restore();
    csShine(-8, -80, 4, 14, 0.3); g.fillStyle = col('#5d6674'); for (const [x, y] of [[-12, -90], [22, -92], [-13, -58], [17, -56], [4, -74]]) { ell(x, y, 1.9, 1.9); g.fill(); }
    g.fillStyle = col('#9a5a2a'); g.beginPath(); g.moveTo(-8, -66); g.quadraticCurveTo(-3, -72, 2, -64); g.quadraticCurveTo(-2, -58, -8, -66); g.fill(); /* tache de rouille */
    rr(-18, -50, 40, 7, 2.5); csFill(col, '#6a4a2a'); rr(-4, -52, 9, 11, 2); csFill(col, '#e0b44a');
    for (const [x, y] of [[-20, -96], [31, -97]]) { ell(x, y, 9, 8); csFill(col, '#a7b0be'); csShine(x - 2, y - 2, 3.5, 2.2, 0.4); } },
  moine(L, col){ csBody(col, -99, -28, '#8b6b43', 2.5); g.save(); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.moveTo(-6, -70); g.lineTo(-8, -30); g.moveTo(18, -68); g.lineTo(20, -30); g.stroke(); g.restore();
    g.beginPath(); g.moveTo(-17, -100); g.quadraticCurveTo(8, -88, 32, -100); g.lineTo(26, -88); g.quadraticCurveTo(8, -74, -13, -88); g.closePath(); csFill(col, '#e9dfc7'); /* capuche rabattue */
    rr(-18, -56, 40, 6, 3); csFill(col, '#e9dfc7'); g.beginPath(); g.moveTo(10, -53); g.quadraticCurveTo(8, -42, 12, -34); g.lineWidth = 3.4; g.strokeStyle = INK; g.stroke(); g.strokeStyle = col('#e9dfc7'); g.lineWidth = 1.8; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(-12, -92); g.quadraticCurveTo(7, -66, 24, -92); g.lineWidth = 2; g.strokeStyle = col('#3a2a18'); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.4;
    rr(3, -76, 9, 9, 2); csFill(col, '#4fb86a'); g.fillStyle = col('#f4ffe9'); g.fillRect(6.6, -74.5, 2.2, 6); g.fillRect(5, -72.6, 5.4, 2.2); },
  samourai(L, col){ csBody(col, -100, -44, '#233a6e'); g.save(); g.lineWidth = 2.4; for (const sd of [0, 1]) { g.beginPath(); g.moveTo(sd ? 22 : -13, -100); g.lineTo(5, -64); g.strokeStyle = INK; g.stroke(); } g.restore();
    g.beginPath(); g.moveTo(-13, -100); g.lineTo(5, -66); g.lineTo(22, -100); g.lineTo(16, -100); g.lineTo(5, -80); g.lineTo(-7, -100); g.closePath(); csFill(col, '#f4f1ea');
    for (const sd of [-1, 1]) { const x = sd < 0 ? -20 : 31, w = 15; g.beginPath(); g.moveTo(x - w/2, -104); g.lineTo(x + w/2, -104); g.lineTo(x + w/2 + 1, -84); g.lineTo(x - w/2 - 1, -84); g.closePath(); csFill(col, '#1c2a52'); g.fillStyle = col('#c0392b'); g.fillRect(x - w/2, -90, w, 2.6); g.fillRect(x - w/2, -96, w, 2.6); }
    g.beginPath(); g.moveTo(-18, -58); g.lineTo(22, -58); g.lineTo(23, -44); g.lineTo(-17, -44); g.closePath(); csFill(col, '#c0392b'); g.fillStyle = col('#e0b44a'); g.fillRect(-18, -54, 41, 2); g.fillRect(-4, -58, 9, 14); g.strokeRect(-4, -58, 9, 14); },
  viking(L, col){ csBody(col, -99, -44, '#7a5230'); g.fillStyle = col('#5b3a1a'); g.beginPath(); g.moveTo(7, -99); g.lineTo(8, -46); g.lineWidth = 3; g.stroke(); g.lineWidth = 2.4;
    g.fillStyle = col('#e0b44a'); for (const [x, y] of [[-10, -84], [-10, -70], [22, -84], [22, -70]]) { ell(x, y, 1.9, 1.9); g.fill(); }
    rr(-18, -54, 40, 8, 2.5); csFill(col, '#3a2414'); rr(-5, -55.5, 11, 11, 2.5); csFill(col, '#cd9a3a'); ell(0.5, -50, 2, 2); g.fillStyle = col('#3a2414'); g.fill();
    g.beginPath(); g.moveTo(-23, -100); for (let i = 0; i <= 10; i++) g.lineTo(-23 + i*6.1, -100 + (i % 2 ? 0 : 0)); for (let i = 10; i >= 0; i--) g.lineTo(-23 + i*6.1, -88 + (i % 2 ? 6 : -1)); g.closePath(); csFill(col, '#d8c8a6'); g.fillStyle = 'rgba(0,0,0,.16)'; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(-20 + i*6.1, -88); g.lineTo(-17 + i*6.1, -83); g.lineTo(-14 + i*6.1, -88); g.fill(); } },
  robin(L, col){ csBody(col, -100, -42, '#3f8f3d'); g.fillStyle = col('#2a6a2c'); g.beginPath(); g.moveTo(-14, -100); g.lineTo(5, -80); g.lineTo(24, -100); g.lineTo(18, -102); g.lineTo(5, -88); g.lineTo(-8, -102); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 1.6; g.strokeStyle = col('#e9dfc7'); g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(-1 + i*0.5, -92 + i*5); g.lineTo(11 - i*0.5, -92 + i*5); } g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.4;
    rr(-18, -56, 40, 8, 2.5); csFill(col, '#6a4222'); rr(-4, -57.5, 10, 11, 2); csFill(col, '#c9b06a'); g.beginPath(); g.moveTo(-17, -46); for (let i = 0; i <= 6; i++) g.lineTo(-17 + i*6.2, -46 + (i % 2 ? 9 : 3)); g.lineTo(21, -46); g.closePath(); csFill(col, '#2f7a31'); },
  cowboy(L, col){ csBody(col, -100, -44, '#e8dcc0'); g.beginPath(); g.moveTo(-18, -100); g.lineTo(-4, -100); g.lineTo(-2, -46); g.lineTo(-17, -46); g.closePath(); csFill(col, '#8a5a30'); g.beginPath(); g.moveTo(32, -100); g.lineTo(14, -100); g.lineTo(12, -46); g.lineTo(21, -46); g.closePath(); csFill(col, '#8a5a30');
    g.beginPath(); g.moveTo(-8, -102); g.lineTo(13, -102); g.lineTo(5, -78); g.closePath(); csFill(col, '#d6342c'); g.fillStyle = col('#f4e9e0'); for (const [x, y] of [[0, -98], [8, -98], [4, -90]]) { ell(x, y, 1.2, 1.2); g.fill(); }
    csStar(-12, -80, 6, col('#f4d35e')); g.lineWidth = 1.6; g.strokeStyle = INK; csStar(-12, -80, 6, col('#f4d35e')); g.stroke(); g.lineWidth = 2.4;
    rr(-18, -54, 40, 7, 2.5); csFill(col, '#4a2c14'); rr(-6, -56, 14, 11, 3); csFill(col, '#e0b44a'); csStar(1, -50.5, 3.2, col('#8a6a2a')); },
  merlin(L, col){ csBody(col, -100, -28, '#3d4bb0', 3); for (const [x, y, r] of [[-8, -86, 3], [14, -78, 2.6], [-2, -64, 3.2], [20, -62, 2.2], [-10, -44, 2.6], [12, -42, 3]]) csStar(x, y, r, col('#f4d35e'));
    g.beginPath(); g.moveTo(-17, -100); g.quadraticCurveTo(7, -88, 32, -100); g.lineTo(28, -92); g.quadraticCurveTo(7, -80, -14, -92); g.closePath(); csFill(col, '#2c3680'); rr(-18, -56, 41, 6, 3); csFill(col, '#f4d35e'); g.beginPath(); g.moveTo(14, -53); g.quadraticCurveTo(18, -40, 14, -29); g.lineWidth = 3.4; g.stroke(); g.strokeStyle = col('#f4d35e'); g.lineWidth = 1.8; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.4; },
  peste(L, col){ csBody(col, -102, -26, '#26222d', 3); g.save(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(7, -92); g.lineTo(8, -30); g.stroke(); g.restore(); g.fillStyle = col('#8a6a3a'); for (const y of [-84, -72, -60]) { ell(7.5, y, 2.1, 2.1); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(-22, -102); g.quadraticCurveTo(-26, -112, -14, -112); g.lineTo(28, -112); g.quadraticCurveTo(40, -108, 38, -96); g.lineTo(26, -92); g.lineTo(5, -80); g.lineTo(-12, -92); g.closePath(); csFill(col, '#1c1822'); /* haut col */
    g.beginPath(); g.moveTo(-22, -60); g.lineTo(26, -52); g.lineTo(24, -42); g.lineTo(-20, -48); g.closePath(); csFill(col, '#4a3a22'); rr(-2, -56, 10, 11, 2); csFill(col, '#b98a2a'); /* ceinture */
    rr(-20, -46, 16, 18, 4); csFill(col, '#6a4a2a'); g.fillStyle = col('#7fb86a'); for (const x of [-16, -11, -6]) { g.beginPath(); g.moveTo(x, -46); g.lineTo(x - 1, -53); g.lineTo(x + 2, -46); g.fill(); } /* bourse d'herbes */ },
  f_justiciere(L, col){ csBody(col, -100, -42, '#5a2a7a'); g.beginPath(); g.moveTo(-18, -100); g.lineTo(-2, -100); g.lineTo(-4, -82); g.lineTo(-17, -88); g.closePath(); g.fillStyle = col('#3d1c54'); g.fill();
    g.beginPath(); g.moveTo(5, -90); g.lineTo(13, -78); g.lineTo(5, -66); g.lineTo(-3, -78); g.closePath(); csFill(col, '#f4d35e'); g.beginPath(); g.moveTo(5, -84); g.lineTo(9, -78); g.lineTo(5, -72); g.lineTo(1, -78); g.closePath(); g.fillStyle = col('#5a2a7a'); g.fill();
    rr(-18, -56, 41, 7, 2.5); csFill(col, '#f4d35e'); rr(-4, -57, 11, 9, 2.5); csFill(col, '#1c1424'); },
  f_felin(L, col){ csBody(col, -100, -42, '#1c1c24'); g.save(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(5, -96); g.lineTo(6, -48); g.moveTo(-10, -92); g.quadraticCurveTo(-12, -70, -8, -50); g.stroke(); g.restore();
    g.beginPath(); g.moveTo(-18, -57); g.lineTo(23, -57); g.lineWidth = 3; g.strokeStyle = col('#e0b44a'); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.4; for (let i = 0; i < 6; i++) { ell(-14 + i*7.4, -52.5, 2.4, 2.4); csFill(col, '#e0b44a'); }
    g.beginPath(); g.moveTo(-6, -100); g.quadraticCurveTo(5, -92, 16, -100); g.lineTo(14, -92); g.quadraticCurveTo(5, -86, -4, -92); g.closePath(); csFill(col, '#d8648a'); },
  f_amazone(L, col){ csBody(col, -100, -44, '#b8742e'); g.beginPath(); g.moveTo(-13, -100); g.lineTo(5, -62); g.lineTo(24, -100); g.lineWidth = 3.2; g.stroke(); g.strokeStyle = col('#e0b44a'); g.lineWidth = 1.8; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.4;
    for (const sd of [-1, 1]) { const x = sd < 0 ? -20 : 31; rr(x - 8, -104, 16, 14, 5); csFill(col, '#e0b44a'); ell(x, -97, 2.4, 2.4); csFill(col, '#d6342c'); }
    rr(-18, -54, 41, 8, 2.5); csFill(col, '#6a3a18'); rr(-5, -56, 12, 12, 3); csFill(col, '#e0b44a');
    g.beginPath(); g.moveTo(-18, -46); for (let i = 0; i <= 6; i++) g.lineTo(-18 + i*6.8, -46 + (i % 2 ? 12 : 5)); g.lineTo(23, -46); g.closePath(); csFill(col, '#8a4a20'); },
  f_sorciere(L, col){ csBody(col, -100, -30, '#2a3a78', 3); for (const [x, y, r] of [[-8, -86, 2.6], [14, -74, 2.2], [-2, -58, 2.8], [18, -48, 2.2], [-10, -40, 2.2]]) csStar(x, y, r, col('#f4e9a8'));
    g.beginPath(); g.moveTo(-17, -100); g.quadraticCurveTo(8, -90, 32, -100); g.lineTo(28, -92); g.quadraticCurveTo(8, -82, -14, -92); g.closePath(); csFill(col, '#1c2658'); rr(-18, -58, 41, 6, 3); csFill(col, '#e0b44a'); },
  f_medecin(L, col){ csBody(col, -100, -42, '#e9e6df'); g.fillStyle = col('#d6342c'); g.fillRect(2, -90, 3.4, 13); g.fillRect(-2.5, -85, 12.4, 3.4);
    g.beginPath(); g.moveTo(-18, -62); g.lineTo(23, -54); g.lineTo(22, -44); g.lineTo(-17, -52); g.closePath(); csFill(col, '#6a7a58'); rr(-22, -48, 16, 18, 4); csFill(col, '#8a6a3a'); g.fillStyle = col('#f4f1ea'); g.fillRect(-17, -43, 6, 8); g.fillStyle = col('#d6342c'); g.fillRect(-15, -42, 2, 6); },
  f_archere(L, col){ csBody(col, -100, -44, '#7a98b8'); g.beginPath(); g.moveTo(-18, -100); g.lineTo(-4, -100); g.lineTo(-3, -84); g.lineTo(-17, -90); g.closePath(); csFill(col, '#f4f1ea'); g.beginPath(); g.moveTo(32, -100); g.lineTo(16, -100); g.lineTo(15, -84); g.lineTo(26, -90); g.closePath(); csFill(col, '#f4f1ea');
    g.lineWidth = 2; g.strokeStyle = col('#2a3a52'); g.beginPath(); g.moveTo(-10, -98); g.lineTo(22, -52); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.4; rr(-18, -56, 41, 8, 2.5); csFill(col, '#4a3a2a'); rr(-4, -57, 10, 10, 2); csFill(col, '#c9d8e8');
    g.beginPath(); g.moveTo(-17, -46); for (let i = 0; i <= 6; i++) g.lineTo(-17 + i*6.2, -46 + (i % 2 ? 8 : 3)); g.lineTo(21, -46); g.closePath(); csFill(col, '#f4f1ea'); },
  f_chevaliere(L, col){ csBody(col, -100, -42, '#aab4c2'); csShine(-8, -84, 4, 16, 0.35); g.lineWidth = 2; g.beginPath(); g.moveTo(5, -98); g.lineTo(6, -48); g.stroke(); g.lineWidth = 2.4;
    for (const [x, y] of [[-20, -97], [31, -98]]) { ell(x, y, 9.5, 8.5); csFill(col, '#c2cad6'); csShine(x - 2, y - 2, 3.5, 2.2, 0.4); }
    rr(-18, -56, 41, 8, 2.5); csFill(col, '#6a4a2a'); rr(-5, -57, 12, 11, 2.5); csFill(col, '#d6342c');
    g.beginPath(); g.moveTo(-18, -46); g.lineTo(23, -46); g.lineTo(21, -34); g.lineTo(-16, -34); g.closePath(); csFill(col, '#d6342c'); },
  f_alchimiste(L, col){ csBody(col, -100, -30, '#3a6a4a', 3); g.beginPath(); g.moveTo(-14, -96); g.lineTo(26, -96); g.lineTo(24, -42); g.lineTo(-12, -42); g.closePath(); csFill(col, '#e9e6df');
    for (const [x, y, c] of [[-4, -84, '#d6342c'], [8, -84, '#4fb86a'], [20, -84, '#6a8ae0']]) { rr(x - 3, y, 6.4, 11, 2); csFill(col, c); }
    rr(-18, -56, 41, 6, 3); csFill(col, '#5d4630'); rr(-22, -48, 14, 17, 4); csFill(col, '#8a6a3a'); },
  f_exploratrice(L, col){ csBody(col, -100, -44, '#c8a870'); g.lineWidth = 2; g.strokeStyle = col('#6a3a1a'); g.beginPath(); g.moveTo(-14, -98); g.lineTo(18, -54); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.4;
    rr(-8, -80, 11, 10, 2); csFill(col, '#a88850'); rr(12, -78, 10, 10, 2); csFill(col, '#a88850'); rr(-18, -56, 41, 8, 2.5); csFill(col, '#6a3a1a'); rr(-4, -57, 10, 10, 2); csFill(col, '#e0b44a');
    g.beginPath(); g.moveTo(-18, -46); g.lineTo(23, -46); g.lineTo(21, -32); g.lineTo(-16, -32); g.closePath(); csFill(col, '#a88850'); },
  hero(L, col){ csBody(col, -100, -42, '#2f6fe0'); g.beginPath(); g.moveTo(-18, -100); g.lineTo(-2, -100); g.lineTo(-4, -78); g.lineTo(-17, -86); g.closePath(); g.fillStyle = col('#1f55b8'); g.fill();
    ell(5, -76, 11, 11); csFill(col, '#f4d35e'); ell(5, -76, 8, 8); csFill(col, '#d6342c'); csStar(5, -76, 6.2, col('#f4d35e'));
    rr(-18, -56, 41, 7, 2.5); csFill(col, '#f4d35e'); rr(-4, -57, 11, 9, 2.5); csFill(col, '#d6342c'); }
};
const CSK = { /* cape : dessinée DERRIÈRE le personnage (avant les jambes et le bras arrière) */
  hero(L, col, sway){ g.beginPath(); g.moveTo(-14, -100); g.quadraticCurveTo(-34, -86, -50, -34); g.quadraticCurveTo(-44, -20, -34, -14); g.quadraticCurveTo(-24, -26, -16, -22); g.quadraticCurveTo(-8, -32, -2, -36); g.lineTo(8, -96); g.closePath(); csFill(col, '#d6342c'); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.moveTo(-14, -98); g.quadraticCurveTo(-30, -80, -42, -40); g.lineTo(-26, -60); g.closePath(); g.fill(); g.strokeStyle = col('#f4d35e'); g.lineWidth = 2; g.beginPath(); g.moveTo(-50, -34); g.quadraticCurveTo(-44, -20, -34, -14); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.4; },
  f_justiciere(L, col){ g.beginPath(); g.moveTo(-14, -100); g.quadraticCurveTo(-36, -84, -48, -32); g.quadraticCurveTo(-42, -18, -32, -14); g.quadraticCurveTo(-24, -26, -16, -22); g.quadraticCurveTo(-8, -32, -2, -36); g.lineTo(8, -96); g.closePath(); csFill(col, '#2a1040'); g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(-14, -98); g.quadraticCurveTo(-28, -80, -38, -40); g.lineTo(-24, -62); g.closePath(); g.fill(); },
  f_felin(L, col){ g.beginPath(); g.moveTo(-10, -60); g.quadraticCurveTo(-30, -56, -36, -74); g.quadraticCurveTo(-42, -92, -32, -100); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.strokeStyle = col('#1c1c24'); g.lineWidth = 2.8; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.4; },
  f_amazone(L, col){},
  f_sorciere(L, col){ g.beginPath(); g.moveTo(-14, -100); g.quadraticCurveTo(-34, -72, -36, -22); g.lineTo(-8, -26); g.lineTo(6, -96); g.closePath(); csFill(col, '#1c2658'); },
  f_medecin(L, col){}, f_archere(L, col){ g.beginPath(); g.moveTo(-14, -100); g.quadraticCurveTo(-30, -76, -32, -40); g.lineTo(-10, -42); g.lineTo(6, -96); g.closePath(); csFill(col, '#f4f1ea'); },
  f_chevaliere(L, col){ g.beginPath(); g.moveTo(-14, -100); g.quadraticCurveTo(-30, -76, -32, -34); g.lineTo(-10, -36); g.lineTo(6, -96); g.closePath(); csFill(col, '#a02a2a'); },
  f_alchimiste(L, col){}, f_exploratrice(L, col){ rr(-30, -92, 17, 24, 5); csFill(col, '#8a5a2a'); rr(-27, -96, 11, 6, 2); csFill(col, '#a88850'); },
  merlin(L, col){ g.beginPath(); g.moveTo(-14, -98); g.quadraticCurveTo(-26, -70, -30, -22); g.lineTo(-6, -22); g.lineTo(6, -94); g.closePath(); csFill(col, '#2c3680'); },
  peste(L, col){ g.beginPath(); g.moveTo(-14, -100); g.quadraticCurveTo(-34, -72, -36, -22); g.lineTo(-10, -26); g.lineTo(6, -96); g.closePath(); csFill(col, '#1c1822'); },
  samourai(L, col){}, viking(L, col){ g.beginPath(); g.moveTo(-14, -100); g.quadraticCurveTo(-34, -78, -38, -34); g.lineTo(-12, -40); g.lineTo(6, -96); g.closePath(); csFill(col, '#9a6a3c'); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(-30, -60); g.lineTo(-24, -50); g.lineTo(-33, -47); g.fill(); },
  robin(L, col){ g.beginPath(); g.moveTo(-14, -100); g.quadraticCurveTo(-32, -74, -34, -34); g.lineTo(-10, -36); g.lineTo(6, -96); g.closePath(); csFill(col, '#2a6a2c'); },
  cowboy(L, col){}, moine(L, col){}, quichotte(L, col){ g.beginPath(); g.moveTo(-14, -100); g.quadraticCurveTo(-30, -76, -32, -36); g.lineTo(-10, -38); g.lineTo(6, -96); g.closePath(); csFill(col, '#8a2a2a'); }
};
/* ---------- 17/12 : costumes des autres races : accessoires dessinés par-dessus les pièces de la race (variante de pièces fixée par le costume) ----------
   head : repère de la tête de la race (haut du crâne A.top, demi-largeur A.hw) ; body : repère du torse (centre x = 0, épaules y ≈ -112, taille y ≈ -42) ; back : derrière le personnage */
const CSAN = { robot:[{ hw:25, top:-168, mid:-146 }, { hw:28, top:-170, mid:-144 }, { hw:24, top:-170, mid:-148 }, { hw:26, top:-172, mid:-148 }, { hw:28, top:-170, mid:-146 }, { hw:22, top:-176, mid:-148 }, { hw:25, top:-172, mid:-148 }],
  squelette:[{ hw:23, top:-168, mid:-145 }], orc:[{ hw:25, top:-165, mid:-140 }, { hw:23, top:-161, mid:-139 }, { hw:28, top:-162, mid:-139 }], golem:[{ hw:26, top:-172, mid:-150 }], elem:[{ hw:25, top:-179, mid:-152 }] };
const csAn = L => { const A = CSAN[L.race]; return A[Math.min(A.length - 1, L.rh != null ? L.rh : (L.rv || 0))] || A[0]; };
const csRay = (x, y, n, r0, r1, a0, a1, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0)*(n > 1 ? i/(n - 1) : 0.5); g.moveTo(x + Math.cos(a)*r0, y + Math.sin(a)*r0); g.lineTo(x + Math.cos(a)*r1, y + Math.sin(a)*r1); } g.stroke(); g.strokeStyle = INK; };
const csCross = (x, y, s, c, col) => { g.fillStyle = col(c); g.beginPath(); const a = s/3, b = s; g.rect(x - a, y - b, a*2, b*2); g.rect(x - b, y - a, b*2, a*2); g.fill(); };
const csWide = (col, A, y, wid, c, c2, up) => { /* chapeau à bords : bord + calotte */
  g.beginPath(); g.moveTo(-wid, y - 1); g.quadraticCurveTo(-wid*0.5, y + 9, 0, y + 7); g.quadraticCurveTo(wid*0.5, y + 9, wid, y - 1); g.quadraticCurveTo(wid*0.5, y + 1, 0, y + 1); g.quadraticCurveTo(-wid*0.5, y + 1, -wid, y - 1); g.closePath(); csFill(col, c);
  g.beginPath(); g.moveTo(-A.hw + 5, y + 2); g.bezierCurveTo(-A.hw + 2, y - up*0.9, -A.hw + 6, y - up, -4, y - up + 3); g.quadraticCurveTo(0, y - up + 8, 4, y - up + 3); g.bezierCurveTo(A.hw - 6, y - up, A.hw - 2, y - up*0.9, A.hw - 5, y + 2); g.quadraticCurveTo(0, y + 7, -A.hw + 5, y + 2); g.closePath(); csFill(col, c2); };
const CSR = {
  r_infirmier: { head(L, col, A){ g.beginPath(); g.moveTo(-21, -158); g.lineTo(-18, -182); g.quadraticCurveTo(0, -189, 18, -182); g.lineTo(21, -158); g.quadraticCurveTo(0, -164, -21, -158); g.closePath(); csFill(col, '#f4f1ea'); csCross(0, -172, 5.4, '#d6342c', col); csShine(-9, -180, 4, 1.6, 0.5); },
    body(L, col){ g.beginPath(); g.moveTo(-14, -108); g.lineTo(14, -108); g.lineTo(16, -52); g.quadraticCurveTo(0, -46, -16, -52); g.closePath(); csFill(col, '#f4f1ea'); csCross(0, -84, 8.5, '#d6342c', col); g.lineWidth = 2; g.stroke();
      rr(-22, -90, 7, 22, 3); csFill(col, '#f4f1ea'); csCross(-18.5, -79, 3.4, '#d6342c', col); /* brassard */ } },
  r_gladiateur: { head(L, col, A){ g.beginPath(); g.moveTo(-27, -146); g.bezierCurveTo(-29, -176, 29, -176, 27, -146); g.lineTo(21, -152); g.quadraticCurveTo(0, -162, -21, -152); g.closePath(); csFill(col, '#c98a3a'); csShine(-12, -166, 3, 5, 0.4);
      rr(-3, -170, 6, 18, 2); csFill(col, '#8a5a24'); g.beginPath(); g.moveTo(-20, -168); for (let i = 0; i <= 8; i++) g.lineTo(-20 + i*5, -168 - 14 - (i % 2 ? 4 : 0) + Math.abs(i - 4)*2.2); g.lineTo(20, -168); g.quadraticCurveTo(0, -176, -20, -168); g.closePath(); csFill(col, '#c8332c'); },
    body(L, col){ g.beginPath(); g.moveTo(-26, -108); g.lineTo(26, -108); g.lineTo(21, -60); g.quadraticCurveTo(0, -52, -21, -60); g.closePath(); csFill(col, '#c98a3a'); g.lineWidth = 2; g.beginPath(); g.moveTo(0, -106); g.lineTo(0, -62); g.moveTo(-18, -92); g.quadraticCurveTo(-9, -84, 0, -90); g.moveTo(18, -92); g.quadraticCurveTo(9, -84, 0, -90); g.moveTo(-17, -76); g.quadraticCurveTo(-8, -68, 0, -74); g.moveTo(17, -76); g.quadraticCurveTo(8, -68, 0, -74); g.stroke(); csShine(-14, -96, 3, 10, 0.3);
      for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i*7 - 3.5, -54); g.lineTo(i*7 + 3.5, -54); g.lineTo(i*7 + 3, -30); g.lineTo(i*7 - 3, -30); g.closePath(); csFill(col, '#7a4a22'); } rr(-26, -58, 52, 7, 2.5); csFill(col, '#4a2c14'); rr(-5, -59, 10, 9, 2); csFill(col, '#e0b44a'); } },
  r_cowboy: { head(L, col, A){ csWide(col, A, -166, 40, '#d6a85c', '#c99650', 24); g.beginPath(); g.moveTo(-A.hw + 4, -168); g.quadraticCurveTo(0, -161, A.hw - 4, -168); g.lineTo(A.hw - 3.4, -173); g.quadraticCurveTo(0, -166, -A.hw + 3.4, -173); g.closePath(); csFill(col, '#5b3a1a'); g.fillStyle = col('#e0b44a'); for (const x of [-10, 0, 10]) { ell(x, -169, 1.7, 1.7); g.fill(); } csShine(-9, -181, 2.4, 5, 0.3); },
    body(L, col){ g.beginPath(); g.moveTo(-17, -110); g.lineTo(17, -110); g.lineTo(0, -80); g.closePath(); csFill(col, '#d6342c'); g.fillStyle = col('#f4e9e0'); for (const [x, y] of [[-6, -104], [6, -104], [0, -97]]) { ell(x, y, 1.3, 1.3); g.fill(); }
      csStar(-14, -78, 7, col('#f4d35e')); g.lineWidth = 1.6; csStar(-14, -78, 7, col('#f4d35e')); g.stroke(); g.lineWidth = 2.4; rr(-26, -57, 52, 8, 2.5); csFill(col, '#5b3a1a'); rr(-8, -59, 16, 12, 3); csFill(col, '#e0b44a'); csStar(0, -53, 3.6, col('#8a6a2a')); } },
  r_cosmonaute: { head(L, col, A){ g.beginPath(); g.ellipse(0, -146, 35, 34, 0, 0, 7); g.fillStyle = 'rgba(190,230,255,.18)'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.lineWidth = 1.8; g.strokeStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(0, -146, 31.5, 30.5, 0, 0, 7); g.stroke(); g.lineWidth = 3.2; g.strokeStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(0, -146, 25, 3.6, 4.5); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3;
      rr(-27, -125, 54, 10, 5); csFill(col, '#cfd6de'); g.fillStyle = col('#8f9aa6'); g.fillRect(-27, -121, 54, 2); },
    body(L, col){ rr(-19, -100, 38, 40, 8); csFill(col, '#e9edf2'); rr(-15, -96, 30, 22, 4); csFill(col, '#9aa3ad'); for (const [x, c] of [[-7, '#7dffb0'], [0, '#ffd45a'], [7, '#ff7a6a']]) { ell(x, -88, 2.6, 2.6); csFill(col, c); } rr(-13, -80, 26, 4, 2); csFill(col, '#5d6674'); ell(-20, -70, 5.5, 5.5); csFill(col, '#2f6fe0'); ell(20, -70, 5.5, 5.5); csFill(col, '#d6342c'); rr(-26, -54, 52, 8, 2); csFill(col, '#e9edf2'); },
    back(L, col){ rr(-40, -112, 26, 56, 7); csFill(col, '#9aa3ad'); rr(-36, -104, 18, 8, 3); csFill(col, '#5d6674'); g.beginPath(); g.moveTo(-18, -96); g.quadraticCurveTo(-8, -98, -6, -104); g.lineWidth = 3; g.stroke(); } },
  r_aspirateur: { head(L, col, A){ g.beginPath(); g.moveTo(0, -181); g.bezierCurveTo(4, -197, 42, -195, 38, -167); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); g.strokeStyle = col('#aeb7c2'); g.lineWidth = 7; g.stroke(); g.lineWidth = 1.6; g.strokeStyle = 'rgba(0,0,0,.4)'; g.setLineDash([2, 4]); g.stroke(); g.setLineDash([]); g.strokeStyle = INK; g.lineWidth = 3; rr(31, -170, 16, 12, 3); csFill(col, '#d6342c');
      rr(-29, -150, 6, 16, 3); csFill(col, '#d6342c'); rr(23, -150, 6, 16, 3); csFill(col, '#d6342c'); },
    body(L, col){ ell(0, -78, 21, 27); g.fillStyle = 'rgba(210,235,255,.22)'; g.fill(); g.lineWidth = 4; g.stroke(); g.lineWidth = 3; g.fillStyle = col('#c9c3b5'); for (const [x, y, r] of [[-6, -64, 6], [5, -58, 7], [-2, -52, 5], [9, -68, 4]]) { ell(x, y, r, r*0.8); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(0, -84, 12, 3.4, 5.4); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3;
      rr(-12, -112, 24, 8, 3); csFill(col, '#d6342c'); for (const sd of [-1, 1]) { ell(sd*28, -46, 13, 13); csFill(col, '#2b2b33'); ell(sd*28, -46, 5, 5); csFill(col, '#9aa3ad'); } },
    back(L, col){ g.beginPath(); g.moveTo(-14, -52); g.bezierCurveTo(-60, -50, -58, -22, -34, -16); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.strokeStyle = col('#2b2b33'); g.lineWidth = 3.4; g.stroke(); g.strokeStyle = INK; rr(-44, -22, 12, 12, 2); csFill(col, '#d6d0c0'); g.lineWidth = 3; } },
  r_savant: { head(L, col, A){ for (const [x, y, ex, ey] of [[-20, -160, -40, -174], [-12, -168, -26, -190], [0, -170, -2, -195], [12, -168, 24, -190], [20, -160, 40, -174], [-25, -150, -44, -154], [25, -150, 44, -154]]) { g.beginPath(); g.moveTo(x - 4, y + 3); g.quadraticCurveTo((x + ex)/2 - 6, (y + ey)/2, ex, ey); g.quadraticCurveTo((x + ex)/2 + 6, (y + ey)/2 + 4, x + 5, y + 3); g.closePath(); csFill(col, '#f1efe8'); }
      for (const x of [-10, 10]) { ell(x, -164, 8.5, 8.5); csFill(col, '#b98a2a'); ell(x, -164, 5.8, 5.8); csFill(col, '#bfe6ff'); csShine(x - 1.6, -166, 1.8, 1.4, 0.8); } g.lineWidth = 2.6; g.beginPath(); g.moveTo(-1.5, -164); g.lineTo(1.5, -164); g.stroke(); },
    body(L, col){ g.beginPath(); g.moveTo(-26, -110); g.lineTo(-4, -110); g.lineTo(0, -92); g.lineTo(4, -110); g.lineTo(26, -110); g.lineTo(28, -30); g.lineTo(-28, -30); g.closePath(); csFill(col, '#f1f4f7'); g.beginPath(); g.moveTo(-4, -110); g.lineTo(0, -92); g.lineTo(0, -34); g.lineWidth = 2; g.stroke(); g.lineWidth = 3;
      rr(8, -86, 14, 14, 2); csFill(col, '#e4e9ee'); rr(11, -91, 2.4, 9, 1); csFill(col, '#d6342c'); rr(15, -91, 2.4, 9, 1); csFill(col, '#2f6fe0'); g.fillStyle = col('#7fcf3a'); ell(-14, -68, 4.4, 3.6); g.fill(); ell(-9, -52, 3, 2.6); g.fill(); } },
  r_chimiste: { head(L, col, A){ g.beginPath(); g.moveTo(-17, -145); g.quadraticCurveTo(0, -139, 17, -145); g.lineTo(19, -128); g.quadraticCurveTo(0, -116, -19, -128); g.closePath(); csFill(col, '#2b2f26'); for (const x of [-15, 15]) { ell(x, -130, 9, 9); csFill(col, '#7a8a3a'); ell(x, -130, 5, 5); csFill(col, '#3f4a1c'); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 7, -130); g.lineTo(x + 7, -130); g.moveTo(x, -137); g.lineTo(x, -123); g.stroke(); g.lineWidth = 3; }
      g.beginPath(); g.moveTo(-27, -152); g.lineTo(27, -152); g.lineWidth = 4; g.strokeStyle = col('#2b2f26'); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; },
    body(L, col){ g.beginPath(); g.moveTo(-18, -110); g.lineTo(18, -110); g.lineTo(23, -38); g.lineTo(-23, -38); g.closePath(); csFill(col, '#e8c53a'); g.fillStyle = col('#8fc23a'); ell(-8, -70, 6, 4); g.fill(); ell(9, -52, 4, 5); g.fill(); ell(-3, -45, 3, 3); g.fill();
      ell(8, -92, 9, 9); csFill(col, '#2b2f26'); g.fillStyle = col('#e8c53a'); csStar(8, -92, 6, col('#e8c53a')); g.beginPath(); g.moveTo(-20, -104); g.lineTo(24, -58); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.lineWidth = 5; g.strokeStyle = col('#5a3a1a'); g.stroke(); g.strokeStyle = INK;
      for (const t of [0.25, 0.5, 0.75]) { const x = -20 + 44*t, y = -104 + 46*t; rr(x - 3.5, y - 6, 7, 13, 3); csFill(col, '#7fe05a'); } } },
};
const csRuff = (col, y, w, c) => { g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(-w + i*w/5, y + (i % 2 ? 7 : 0)); for (let i = 10; i >= 0; i--) g.lineTo(-w + i*w/5, y - 8 + (i % 2 ? 3 : 0)); g.closePath(); csFill(col, c); };
const csRag = (col, x0, x1, y0, yb, n, c) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); for (let i = 0; i <= n; i++) g.lineTo(x1 + (x0 - x1)*i/n, yb + (i % 2 ? -9 : 3 + (i % 3)*2)); g.closePath(); csFill(col, c); };
Object.assign(CSR, {
  sq_chevalier: { head(L, col){ g.save(); g.translate(0, 8); g.beginPath(); g.moveTo(-3, -174); g.bezierCurveTo(-10, -194, -34, -196, -42, -172); g.bezierCurveTo(-30, -180, -16, -178, -8, -170); g.closePath(); csFill(col, '#6b3a9c'); g.beginPath(); g.moveTo(0, -176); g.bezierCurveTo(-4, -200, -24, -204, -30, -186); g.bezierCurveTo(-18, -190, -8, -184, -2, -172); g.closePath(); csFill(col, '#8a52c4'); g.restore();
      rr(-25, -175, 50, 58, 15); csFill(col, '#3a404e'); g.fillStyle = 'rgba(255,255,255,.14)'; ell(-12, -160, 4, 10); g.fill(); rr(-21, -151, 42, 9, 3); csFill(col, '#0c0710'); for (const x of [-9, 9]) { g.save(); g.shadowColor = '#b05cff'; g.shadowBlur = 12; ell(x, -146.5, 3.6, 2.6); g.fillStyle = col('#c58cff'); g.fill(); g.restore(); }
      g.lineWidth = 2; g.beginPath(); g.moveTo(0, -175); g.lineTo(0, -151); g.moveTo(0, -142); g.lineTo(0, -118); g.stroke(); g.fillStyle = INK; for (const y of [-134, -128, -122]) { ell(9, y, 1.6, 1.6); g.fill(); ell(-9, y, 1.6, 1.6); g.fill(); } g.lineWidth = 3; },
    body(L, col){ rr(-24, -112, 48, 56, 8); csFill(col, '#3a404e'); g.lineWidth = 2; g.strokeStyle = col('#8a52c4'); g.beginPath(); g.moveTo(-22, -104); g.lineTo(22, -104); g.moveTo(-22, -62); g.lineTo(22, -62); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; ell(0, -84, 9, 10); csFill(col, '#f1ead8'); g.fillStyle = INK; ell(-3.4, -85, 2.2, 2.6); g.fill(); ell(3.4, -85, 2.2, 2.6); g.fill(); rr(-2, -79, 4, 4, 1); g.fill();
      for (const sd of [-1, 1]) { csPoly(col, [[sd*20, -116], [sd*40, -116], [sd*44, -98], [sd*22, -94]], '#4a5060'); for (const dx of [0.35, 0.68]) csPoly(col, [[sd*(20 + 20*dx) - 4, -116], [sd*(20 + 20*dx) + 4, -116], [sd*(20 + 20*dx), -128]], '#8a52c4'); }
      rr(-24, -60, 48, 8, 3); csFill(col, '#6b3a9c'); for (const x of [-18, -6, 6, 18]) { g.beginPath(); g.moveTo(x - 5, -52); g.lineTo(x + 5, -52); g.lineTo(x + 3, -38); g.lineTo(x - 3, -38); g.closePath(); csFill(col, '#3a404e'); } },
    back(L, col){ csRag(col, -22, 24, -108, -14, 6, '#4a2a6c'); } },
  sq_passeur: { head(L, col){ g.beginPath(); g.moveTo(-33, -116); g.quadraticCurveTo(-36, -180, 0, -186); g.quadraticCurveTo(36, -180, 33, -116); g.quadraticCurveTo(26, -126, 22, -140); g.quadraticCurveTo(0, -170, -22, -140); g.quadraticCurveTo(-26, -126, -33, -116); g.closePath(); csFill(col, '#4d7a84'); csShine(-24, -150, 3, 14, 0.2);
      g.lineWidth = 2; g.beginPath(); g.moveTo(-30, -126); g.quadraticCurveTo(-26, -150, -16, -160); g.strokeStyle = col('#a7d3d6'); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3;
      for (const x of [-9, 9]) { g.save(); g.shadowColor = '#6dffb0'; g.shadowBlur = 12; ell(x, -146, 3.6, 3.6); g.fillStyle = col('#6dffb0'); g.fill(); g.restore(); } },
    body(L, col){ g.beginPath(); g.moveTo(-26, -112); g.quadraticCurveTo(0, -122, 26, -112); g.lineTo(30, -88); g.quadraticCurveTo(0, -74, -28, -88); g.closePath(); csFill(col, '#4d7a84'); g.lineWidth = 2; g.strokeStyle = col('#a7d3d6'); g.beginPath(); g.moveTo(-26, -91); g.quadraticCurveTo(0, -77, 28, -91); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3;
      rr(-24, -58, 48, 7, 3); csFill(col, '#3a2a18'); g.lineWidth = 2; g.beginPath(); g.moveTo(16, -53); g.lineTo(16, -42); g.stroke(); g.lineWidth = 3; rr(9, -44, 15, 20, 3); csFill(col, '#6a5a3a'); g.save(); g.shadowColor = '#6dffb0'; g.shadowBlur = 14; rr(11.5, -41.5, 10, 14, 2); g.fillStyle = col('#9bffc8'); g.fill(); g.restore(); rr(13, -49, 11, 5, 2); csFill(col, '#6a5a3a'); },
    back(L, col){ csRag(col, -24, 26, -108, -16, 7, '#3b6068'); } },
  sq_mousquetaire: { head(L, col, A){ csWide(col, A, -164, 38, '#3157a8', '#2a4a92', 20); g.beginPath(); g.moveTo(-A.hw + 6, -167); g.quadraticCurveTo(0, -160, A.hw - 6, -167); g.lineTo(A.hw - 5, -171); g.quadraticCurveTo(0, -164, -A.hw + 5, -171); g.closePath(); csFill(col, '#e0b44a');
      g.beginPath(); g.moveTo(-10, -170); g.bezierCurveTo(-30, -190, -40, -168, -34, -146); g.bezierCurveTo(-32, -166, -22, -176, -8, -166); g.closePath(); csFill(col, '#f4f1ea'); g.lineWidth = 2; g.beginPath(); g.moveTo(-6, -168); g.bezierCurveTo(-24, -182, -34, -166, -31, -152); g.stroke(); g.lineWidth = 3;
      g.lineWidth = 3.4; g.beginPath(); g.moveTo(-1, -134); g.quadraticCurveTo(-9, -132, -15, -138); g.moveTo(1, -134); g.quadraticCurveTo(9, -132, 15, -138); g.stroke(); g.lineWidth = 3; },
    body(L, col){ rr(-23, -110, 46, 56, 8); csFill(col, '#2a4a92'); g.beginPath(); g.moveTo(-23, -108); g.lineTo(23, -66); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.lineWidth = 4.4; g.strokeStyle = col('#d6342c'); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; g.fillStyle = col('#e0b44a'); for (const [x, y] of [[-6, -98], [-6, -86], [-6, -74]]) { ell(x, y, 2, 2); g.fill(); }
      csRuff(col, -108, 26, '#f4f1ea'); rr(-24, -58, 48, 6, 3); csFill(col, '#6a4222'); },
    back(L, col){ g.beginPath(); g.moveTo(-14, -108); g.quadraticCurveTo(-36, -80, -34, -30); g.lineTo(-8, -34); g.lineTo(8, -104); g.closePath(); csFill(col, '#2a4a92'); } },
  sq_mariachi: { head(L, col, A){ for (const sd of [-1, 1]) { for (let i = 0; i < 6; i++) { const a = i*Math.PI/3; ell(sd*9 + Math.cos(a)*10.5, -146 + Math.sin(a)*10.5, 2.5, 2.5); csFill(col, ['#ff7aa8', '#ffd23f', '#ff9a3c'][i % 3]); } }
      csWide(col, A, -164, 52, '#e8d49a', '#d6bf7a', 24); g.beginPath(); g.moveTo(-A.hw + 4, -166); g.quadraticCurveTo(0, -159, A.hw - 4, -166); g.lineTo(A.hw - 3, -171); g.quadraticCurveTo(0, -164, -A.hw + 3, -171); g.closePath(); csFill(col, '#c8332c'); g.fillStyle = col('#2b2b33'); for (const x of [-14, -5, 5, 14]) { ell(x, -166.5, 1.8, 1.8); g.fill(); }
      g.lineWidth = 2; g.beginPath(); g.moveTo(-44, -166); g.quadraticCurveTo(-30, -162, -16, -163); g.moveTo(44, -166); g.quadraticCurveTo(30, -162, 16, -163); g.strokeStyle = col('#c8332c'); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; },
    body(L, col){ for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd*24, -112); g.lineTo(sd*6, -108); g.lineTo(sd*9, -66); g.lineTo(sd*25, -66); g.closePath(); csFill(col, '#1f1f28'); g.lineWidth = 2; g.strokeStyle = col('#e0e6ee'); g.beginPath(); g.moveTo(sd*6, -108); g.lineTo(sd*9, -66); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; g.fillStyle = col('#cfd6de'); for (const y of [-98, -86, -74]) { ell(sd*14, y, 2, 2); g.fill(); } }
      g.beginPath(); g.moveTo(0, -110); g.lineTo(-10, -118); g.lineTo(-10, -104); g.closePath(); csFill(col, '#d6342c'); g.beginPath(); g.moveTo(0, -110); g.lineTo(10, -118); g.lineTo(10, -104); g.closePath(); csFill(col, '#d6342c'); rr(-24, -62, 48, 8, 3); csFill(col, '#d6342c'); } },
  sq_liche: { head(L, col, A){ g.beginPath(); g.moveTo(-20, -164); g.lineTo(-22, -190); g.lineTo(-11, -176); g.lineTo(-5, -196); g.lineTo(0, -178); g.lineTo(5, -196); g.lineTo(11, -176); g.lineTo(22, -190); g.lineTo(20, -164); g.quadraticCurveTo(0, -158, -20, -164); g.closePath(); csFill(col, '#d6b04a'); for (const [x, y, c] of [[0, -168, '#59ffa0'], [-12, -167, '#59ffa0'], [12, -167, '#59ffa0']]) { g.save(); g.shadowColor = c; g.shadowBlur = 8; ell(x, y, 2.6, 2.6); g.fillStyle = col(c); g.fill(); g.restore(); }
      for (const x of [-9, 9]) { g.save(); g.shadowColor = '#59ffa0'; g.shadowBlur = 14; ell(x, -146, 4, 4.4); g.fillStyle = col('#59ffa0'); g.fill(); g.restore(); } },
    body(L, col){ g.beginPath(); g.moveTo(-26, -112); g.lineTo(26, -112); g.lineTo(30, -40); for (let i = 0; i <= 6; i++) g.lineTo(30 - i*10, -26 + (i % 2 ? -10 : 2)); g.closePath(); csFill(col, '#2a2236'); g.save(); g.shadowColor = '#59ffa0'; g.shadowBlur = 8; g.strokeStyle = col('#59ffa0'); g.lineWidth = 2; g.beginPath(); g.moveTo(-12, -96); g.lineTo(-6, -86); g.lineTo(-14, -78); g.moveTo(10, -98); g.lineTo(16, -88); g.lineTo(8, -78); g.moveTo(-4, -62); g.lineTo(4, -54); g.lineTo(-2, -44); g.stroke(); g.restore(); g.strokeStyle = INK; g.lineWidth = 3;
      g.beginPath(); g.moveTo(-26, -112); g.quadraticCurveTo(0, -102, 26, -112); g.lineTo(24, -100); g.quadraticCurveTo(0, -90, -24, -100); g.closePath(); csFill(col, '#6b3a9c'); },
    back(L, col){ csRag(col, -22, 24, -108, -10, 7, '#171220'); } },
  sq_apothicaire: { head(L, col, A){ g.beginPath(); ell(-1, -170, 30, 8); csFill(col, '#1f6a4a'); g.beginPath(); g.moveTo(-20, -168); g.bezierCurveTo(-20, -188, 20, -188, 20, -168); g.quadraticCurveTo(0, -162, -20, -168); g.closePath(); csFill(col, '#2a8a5f'); csShine(-8, -180, 5, 2.4, 0.3); rr(-20, -172, 40, 4.4, 2); csFill(col, '#e0b44a');
      g.beginPath(); g.moveTo(14, -176); g.bezierCurveTo(36, -200, 46, -178, 38, -158); g.bezierCurveTo(36, -176, 28, -184, 14, -170); g.closePath(); csFill(col, '#d6342c');
      g.lineWidth = 3; g.beginPath(); g.moveTo(-4, -128); g.quadraticCurveTo(0, -118, 4, -128); g.stroke(); },
    body(L, col){ rr(-24, -110, 48, 54, 9); csFill(col, '#7a1f2a'); g.lineWidth = 2; g.strokeStyle = col('#e0b44a'); g.beginPath(); g.moveTo(0, -108); g.lineTo(0, -58); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; g.fillStyle = col('#e0b44a'); for (const y of [-96, -84, -72]) { ell(0, y, 2.2, 2.2); g.fill(); } csRuff(col, -108, 26, '#f4f1ea');
      rr(-24, -58, 48, 7, 3); csFill(col, '#3a2414'); for (const [x, c] of [[-16, '#7fe05a'], [-6, '#c58cff'], [4, '#7fe05a']]) { rr(x - 3.5, -56, 7, 13, 3); csFill(col, c); rr(x - 2, -60, 4, 5, 1); csFill(col, '#8a5a2a'); } ell(18, -46, 8, 8); csFill(col, '#59ffa0'); rr(14, -58, 8, 6, 2); csFill(col, '#8a5a2a'); },
    back(L, col){ g.beginPath(); g.moveTo(-14, -108); g.quadraticCurveTo(-34, -80, -32, -34); g.lineTo(-8, -38); g.lineTo(8, -104); g.closePath(); csFill(col, '#1f6a4a'); } },
});
const csFeath = (col, x, y, n, len, a0, a1, cols) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0)*i/(n - 1), ex = x + Math.cos(a)*len, ey = y + Math.sin(a)*len, nx = -Math.sin(a)*5.4, ny = Math.cos(a)*5.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + ex)/2 + nx, (y + ey)/2 + ny, ex, ey); g.quadraticCurveTo((x + ex)/2 - nx, (y + ey)/2 - ny, x, y); g.closePath(); csFill(col, cols[i % cols.length]); } };
const csFur = (col, pts, c, n) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.lineTo(pts[1][0], pts[1][1]); for (let i = 0; i <= n; i++) { const t = i/n; g.lineTo(pts[1][0] + (pts[2][0] - pts[1][0])*t, pts[1][1] + (pts[2][1] - pts[1][1])*t + (i % 2 ? 7 : -1)); } g.closePath(); csFill(col, c); };
Object.assign(CSR, {
  or_gladiateur: { head(L, col){ g.beginPath(); g.moveTo(-26, -144); g.bezierCurveTo(-30, -182, 30, -182, 26, -144); g.lineTo(22, -150); g.quadraticCurveTo(0, -162, -22, -150); g.closePath(); csFill(col, '#c98a3a'); csShine(-12, -168, 3, 6, 0.4);
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd*26, -146); g.lineTo(sd*22, -124); g.lineTo(sd*18, -124); g.lineTo(sd*20, -148); g.closePath(); csFill(col, '#b2762e'); }
      rr(-3, -176, 6, 20, 2); csFill(col, '#8a5a24'); g.beginPath(); g.moveTo(-24, -170); for (let i = 0; i <= 8; i++) g.lineTo(-24 + i*6, -172 - 13 + Math.abs(i - 4)*2.6 - (i % 2 ? 3 : 0)); g.lineTo(24, -170); g.quadraticCurveTo(0, -178, -24, -170); g.closePath(); csFill(col, '#c8332c'); },
    body(L, col){ g.beginPath(); g.moveTo(-26, -110); g.lineTo(28, -110); g.lineTo(24, -62); g.quadraticCurveTo(0, -54, -22, -62); g.closePath(); csFill(col, '#c98a3a'); g.lineWidth = 2; g.beginPath(); g.moveTo(1, -108); g.lineTo(1, -62); g.moveTo(-20, -94); g.quadraticCurveTo(-8, -84, 1, -92); g.moveTo(22, -94); g.quadraticCurveTo(10, -84, 1, -92); g.moveTo(-18, -78); g.quadraticCurveTo(-8, -70, 1, -76); g.moveTo(20, -78); g.quadraticCurveTo(10, -70, 1, -76); g.stroke(); csShine(-14, -98, 3, 10, 0.3); g.lineWidth = 3;
      for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i*8 - 4 + 1, -56); g.lineTo(i*8 + 4 + 1, -56); g.lineTo(i*8 + 3 + 1, -32); g.lineTo(i*8 - 3 + 1, -32); g.closePath(); csFill(col, '#7a4a22'); } rr(-28, -60, 60, 8, 3); csFill(col, '#4a2c14'); rr(-4, -61, 10, 10, 2); csFill(col, '#e0b44a'); } },
  or_chaman: { head(L, col){ csFeath(col, 0, -160, 9, 36, -2.9, -0.24, ['#d6342c', '#f4b43a', '#2fa8a0', '#f4f1ea']); rr(-23, -162, 46, 8, 3); csFill(col, '#d8c8a6'); g.fillStyle = col('#2b2b33'); for (const x of [-14, -5, 5, 14]) { g.beginPath(); g.moveTo(x - 2, -161); g.lineTo(x + 2, -161); g.lineTo(x, -155); g.fill(); }
      g.lineWidth = 3.4; g.strokeStyle = col('#f4f1ea'); for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd*18, -141); g.lineTo(sd*13, -130); g.moveTo(sd*21, -138); g.lineTo(sd*17, -128); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 3; },
    body(L, col){ g.strokeStyle = col('#f4f1ea'); g.lineWidth = 3.4; g.beginPath(); g.moveTo(-14, -96); g.lineTo(-4, -82); g.moveTo(-2, -98); g.lineTo(8, -84); g.moveTo(10, -96); g.lineTo(20, -82); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3;
      g.beginPath(); g.moveTo(-26, -112); g.quadraticCurveTo(1, -78, 28, -112); g.lineWidth = 5; g.stroke(); g.strokeStyle = col('#8a6a3a'); g.lineWidth = 2.4; g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; for (const t of [0.2, 0.35, 0.5, 0.65, 0.8]) { const x = -26 + 54*t, y = -112 + 4*Math.sin(Math.PI*t)*0 + 32*Math.sin(Math.PI*t); g.beginPath(); g.moveTo(x - 3.2, y); g.lineTo(x + 3.2, y); g.lineTo(x, y + 12); g.closePath(); csFill(col, '#f4f1ea'); }
      csFur(col, [[-34, -118], [-34, -112], [36, -112]], '#8a5a30', 10); rr(-28, -60, 60, 9, 3); csFill(col, '#8a2f2f'); } },
  or_viking: { head(L, col){ for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd*22, -154); g.bezierCurveTo(sd*44, -152, sd*50, -170, sd*42, -190); g.bezierCurveTo(sd*38, -172, sd*30, -164, sd*18, -160); g.closePath(); csFill(col, '#efe3c2'); }
      g.beginPath(); g.moveTo(-26, -144); g.bezierCurveTo(-28, -198, 28, -198, 26, -144); g.lineTo(22, -148); g.quadraticCurveTo(0, -158, -22, -148); g.closePath(); csFill(col, '#8e99a8'); csShine(-10, -170, 4, 8, 0.35); rr(-27, -158, 54, 7, 3); csFill(col, '#5d6674'); g.fillStyle = col('#e0b44a'); for (const x of [-18, -9, 0, 9, 18]) { ell(x, -154.5, 1.7, 1.7); g.fill(); }
      for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { ell(sd*12, -116 + i*8, 3.6, 4.2); csFill(col, i % 2 ? '#a8582a' : '#c8782a'); } },
    body(L, col){ g.beginPath(); g.moveTo(-26, -110); g.lineTo(28, -110); g.lineTo(26, -60); g.lineTo(-24, -60); g.closePath(); csFill(col, '#7a5230'); g.lineWidth = 2; g.beginPath(); g.moveTo(1, -108); g.lineTo(1, -62); g.stroke(); g.lineWidth = 3; g.fillStyle = col('#e0b44a'); for (const [x, y] of [[-12, -96], [-12, -80], [14, -96], [14, -80]]) { ell(x, y, 2, 2); g.fill(); }
      csFur(col, [[-34, -122], [-34, -112], [36, -112]], '#d8c8a6', 10); rr(-28, -60, 60, 9, 3); csFill(col, '#3a2414'); rr(-5, -61, 11, 11, 2.5); csFill(col, '#cd9a3a'); } },
  or_chasseur: { head(L, col){ g.beginPath(); g.moveTo(-27, -140); g.bezierCurveTo(-32, -198, 32, -198, 27, -140); g.lineTo(22, -150); g.quadraticCurveTo(0, -160, -22, -150); g.closePath(); csFill(col, '#5b4a2a'); csShine(-12, -172, 3, 6, 0.2);
      g.beginPath(); g.moveTo(-26, -148); for (let i = 0; i <= 10; i++) g.lineTo(-26 + i*5.2, -148 + (i % 2 ? 5 : -1) + Math.abs(i - 5)*0.5); for (let i = 10; i >= 0; i--) g.lineTo(-26 + i*5.2, -156 + Math.abs(i - 5)*0.9); g.closePath(); csFill(col, '#e8e0cc');
      g.beginPath(); g.moveTo(8, -180); g.quadraticCurveTo(30, -198, 38, -172); g.quadraticCurveTo(24, -180, 10, -174); g.closePath(); csFill(col, '#2fa8a0'); },
    body(L, col){ g.beginPath(); g.moveTo(-26, -110); g.lineTo(-8, -110); g.lineTo(-6, -62); g.lineTo(-24, -62); g.closePath(); csFill(col, '#5b4a2a'); g.beginPath(); g.moveTo(28, -110); g.lineTo(12, -110); g.lineTo(12, -62); g.lineTo(26, -62); g.closePath(); csFill(col, '#5b4a2a');
      g.beginPath(); g.moveTo(-26, -108); g.lineTo(28, -58); g.lineWidth = 8; g.stroke(); g.lineWidth = 5; g.strokeStyle = col('#7a5230'); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; for (const t of [0.18, 0.38, 0.58, 0.78]) { const x = -26 + 54*t, y = -108 + 50*t; g.beginPath(); g.moveTo(x - 3.4, y + 2); g.lineTo(x + 3.4, y + 2); g.lineTo(x + 1, y + 15); g.lineTo(x - 1, y + 15); g.closePath(); csFill(col, '#f4f1ea'); }
      csFur(col, [[-34, -120], [-34, -112], [36, -112]], '#8a8070', 10); rr(-28, -60, 60, 8, 3); csFill(col, '#3a2414'); } },
  or_sumo: { head(L, col){ g.beginPath(); g.moveTo(-23, -146); g.bezierCurveTo(-26, -190, 26, -190, 23, -146); g.quadraticCurveTo(0, -158, -23, -146); g.closePath(); csFill(col, '#15110f'); csShine(-8, -166, 5, 2.4, 0.22); g.beginPath(); ell(9, -186, 8, 6); csFill(col, '#15110f'); rr(2, -183, 5, 7, 1.5); csFill(col, '#f4f1ea'); },
    body(L, col){ rr(-30, -62, 62, 18, 6); csFill(col, '#f4f1ea'); g.beginPath(); g.moveTo(-9, -46); g.lineTo(11, -46); g.lineTo(9, -22); g.lineTo(-7, -22); g.closePath(); csFill(col, '#e4e0d4'); g.lineWidth = 2; g.beginPath(); g.moveTo(-26, -57); g.lineTo(28, -57); g.stroke(); g.lineWidth = 3; ell(30, -54, 5, 5); csFill(col, '#f4f1ea'); g.fillStyle = col('#c8332c'); rr(-4, -90, 10, 3, 1); g.fill(); } },
});
Object.assign(CSR, {
  g_statue: { head(L, col){ for (let i = 0; i < 11; i++) { const a = Math.PI*(1.04 + 0.92*i/10), x = Math.cos(a)*27, y = -150 + Math.sin(a)*24; g.save(); g.translate(x, y); g.rotate(a + Math.PI/2 + (i % 2 ? 0.5 : -0.5)); ell(0, 0, 3.3, 7.5); csFill(col, i % 2 ? '#4f9a45' : '#3f8a38'); g.restore(); }
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd*25, -144); g.lineTo(sd*30, -128); g.lineTo(sd*26, -126); g.closePath(); csFill(col, '#e0b44a'); } },
    body(L, col){ g.beginPath(); g.moveTo(-32, -108); g.lineTo(-12, -118); g.lineTo(36, -62); g.lineTo(30, -40); g.lineTo(-28, -46); g.closePath(); csFill(col, '#f1ece0'); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.moveTo(-20, -100); g.lineTo(18, -52); g.moveTo(-26, -86); g.lineTo(8, -46); g.moveTo(-8, -108); g.lineTo(30, -64); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3;
      rr(-30, -64, 66, 7, 3); csFill(col, '#e0b44a'); g.beginPath(); g.moveTo(-32, -108); g.quadraticCurveTo(-34, -96, -26, -90); g.lineWidth = 4; g.strokeStyle = col('#e0b44a'); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; } },
  g_druide: { head(L, col){ g.save(); g.translate(0, 14); for (const sd of [-1, 1]) { g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.moveTo(sd*12, -170); g.quadraticCurveTo(sd*26, -186, sd*24, -204); g.moveTo(sd*21, -184); g.lineTo(sd*38, -190); g.moveTo(sd*25, -196); g.lineTo(sd*14, -208); g.stroke(); g.lineWidth = 3.4; g.strokeStyle = col('#8a6a44'); g.stroke(); ell(sd*38, -190, 3.4, 2.4); csFill(col, '#5fa84a'); ell(sd*14, -208, 3.4, 2.4); csFill(col, '#5fa84a'); } g.strokeStyle = INK; g.lineWidth = 3; g.restore();
      for (const [x, y, r] of [[-16, -124, 7], [-8, -116, 7], [0, -112, 8], [9, -116, 7], [17, -124, 7], [-2, -102, 6], [-12, -106, 5], [8, -104, 5]]) { ell(x, y, r, r*0.9); csFill(col, '#5fa84a'); } g.fillStyle = col('#3f7d2e'); ell(-3, -112, 3, 2.4); g.fill(); },
    body(L, col){ g.beginPath(); g.moveTo(-36, -100); g.quadraticCurveTo(-30, -118, -8, -118); g.lineTo(-4, -104); g.quadraticCurveTo(-16, -100, -26, -86); g.closePath(); csFill(col, '#5fa84a'); g.beginPath(); g.moveTo(40, -100); g.quadraticCurveTo(32, -118, 10, -118); g.lineTo(6, -104); g.quadraticCurveTo(18, -100, 28, -86); g.closePath(); csFill(col, '#4f9a45'); g.beginPath(); g.moveTo(-30, -104); g.bezierCurveTo(-4, -80, 14, -78, 34, -52); g.lineWidth = 5; g.stroke(); g.strokeStyle = col('#3f7d2e'); g.lineWidth = 2.4; g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; for (const [x, y] of [[-14, -90], [6, -76], [24, -62]]) { ell(x, y, 5, 3); csFill(col, '#5fa84a'); }
      for (const [x, y, r] of [[-30, -116, 7], [36, -112, 6]]) { g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.closePath(); csFill(col, '#d6342c'); g.fillStyle = col('#f4f1ea'); ell(x - 2, y - 3, 1.5, 1.5); g.fill(); ell(x + 2, y - 2, 1.2, 1.2); g.fill(); rr(x - 2, y, 4, 5, 1); csFill(col, '#e8dcc0'); } } },
  g_bucheron: { head(L, col){ g.beginPath(); g.moveTo(-27, -150); g.bezierCurveTo(-28, -192, 28, -192, 27, -150); g.quadraticCurveTo(0, -158, -27, -150); g.closePath(); csFill(col, '#2f4f9a'); rr(-28, -160, 56, 11, 4); csFill(col, '#26407e'); g.lineWidth = 1.6; for (const x of [-20, -12, -4, 4, 12, 20]) { g.beginPath(); g.moveTo(x, -159); g.lineTo(x, -150); g.stroke(); } g.lineWidth = 3; ell(0, -194, 6.5, 6); csFill(col, '#e8dcc0');
      g.beginPath(); g.moveTo(-26, -138); g.quadraticCurveTo(-30, -112, 0, -108); g.quadraticCurveTo(30, -112, 26, -138); g.quadraticCurveTo(14, -122, 0, -124); g.quadraticCurveTo(-14, -122, -26, -138); g.closePath(); csFill(col, '#5fa84a'); },
    body(L, col){ g.beginPath(); g.moveTo(-34, -106); g.lineTo(-20, -116); g.lineTo(26, -116); g.lineTo(38, -104); g.lineTo(32, -42); g.lineTo(-28, -42); g.closePath(); csFill(col, '#b3202a'); g.save(); g.clip(); g.fillStyle = 'rgba(30,20,28,.55)'; for (let x = -34; x < 40; x += 12) g.fillRect(x, -120, 5, 90); for (let y = -118; y < -40; y += 12) g.fillRect(-40, y, 90, 5); g.restore(); g.beginPath(); g.moveTo(-34, -106); g.lineTo(-20, -116); g.lineTo(26, -116); g.lineTo(38, -104); g.lineTo(32, -42); g.lineTo(-28, -42); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(-8, -116); g.lineTo(1, -96); g.lineTo(10, -116); g.closePath(); csFill(col, '#e8c8a0'); g.lineWidth = 2; g.beginPath(); g.moveTo(1, -96); g.lineTo(1, -44); g.stroke(); g.lineWidth = 3; for (const x of [-16, 18]) { g.beginPath(); g.moveTo(x - 3, -116); g.lineTo(x + 3, -116); g.lineTo(x + 3, -48); g.lineTo(x - 3, -48); g.closePath(); csFill(col, '#3a2414'); } rr(-30, -50, 64, 7, 2); csFill(col, '#3a2414'); } },
  g_pierrier: { head(L, col){ g.beginPath(); g.moveTo(-27, -148); g.bezierCurveTo(-30, -188, 30, -188, 27, -148); g.lineTo(23, -154); g.quadraticCurveTo(0, -160, -23, -154); g.closePath(); csFill(col, '#6a4a2a'); g.fillStyle = col('#c9b06a'); for (const x of [-18, -9, 0, 9, 18]) { ell(x, -158, 1.8, 1.8); g.fill(); } csShine(-10, -172, 3, 6, 0.25);
      g.beginPath(); g.moveTo(-6, -184); g.quadraticCurveTo(0, -196, 6, -184); g.lineWidth = 4; g.stroke(); g.lineWidth = 3; },
    body(L, col){ g.beginPath(); g.moveTo(-32, -108); g.lineTo(34, -52); g.lineWidth = 11; g.stroke(); g.lineWidth = 7; g.strokeStyle = col('#7a5230'); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; for (const t of [0.12, 0.27, 0.42, 0.57, 0.72, 0.87]) { const x = -32 + 66*t, y = -108 + 56*t; ell(x, y, 5.6, 5.2); csFill(col, ['#9a9a96', '#7d7d76', '#b0aea6'][Math.round(t*6) % 3]); }
      rr(-30, -58, 64, 8, 3); csFill(col, '#4a2c14'); ell(-22, -42, 9, 11); csFill(col, '#7a5230'); g.fillStyle = col('#9a9a96'); ell(-24, -46, 3, 3); g.fill(); ell(-19, -44, 3, 3); g.fill(); } },
  g_neige: { head(L, col){ ell(0, -149, 31, 29); csFill(col, '#f4f8fc'); g.fillStyle = 'rgba(120,160,210,.22)'; ell(-14, -142, 9, 18); g.fill(); csShine(12, -160, 7, 4, 0.7);
      for (const x of [2, 16]) { ell(x, -154, 3.4, 3.8); csFill(col, '#2b2b33'); } g.beginPath(); g.moveTo(12, -148); g.lineTo(38, -143); g.lineTo(12, -139); g.closePath(); csFill(col, '#f08a2c'); g.fillStyle = col('#2b2b33'); for (let i = 0; i < 5; i++) { const a = 0.4 + i*0.58; ell(8 + Math.cos(a)*10, -134 + Math.sin(a)*4, 1.8, 1.8); g.fill(); } /* 28/12 : visage tourné vers l'adversaire */
      rr(-26, -180, 52, 6, 3); csFill(col, '#1f1f28'); rr(-16, -204, 32, 26, 3); csFill(col, '#2b2b33'); rr(-16, -184, 32, 6, 1); csFill(col, '#c8332c');
      g.beginPath(); g.moveTo(-26, -122); g.quadraticCurveTo(0, -114, 26, -122); g.lineTo(26, -112); g.quadraticCurveTo(0, -104, -26, -112); g.closePath(); csFill(col, '#d6342c'); },
    body(L, col){ ell(1, -78, 39, 41); csFill(col, '#f4f8fc'); g.fillStyle = 'rgba(120,160,210,.2)'; ell(-14, -72, 11, 26); g.fill(); csShine(14, -96, 8, 5, 0.6); for (const y of [-92, -76, -60]) { ell(1, y, 3.4, 3.4); csFill(col, '#2b2b33'); }
      g.beginPath(); g.moveTo(-22, -112); g.lineTo(0, -102); g.lineTo(-8, -66); g.lineTo(-20, -74); g.closePath(); csFill(col, '#d6342c'); } },
});
Object.assign(CSR, {
  e_phare: { head(L, col){ g.save(); g.translate(0, 9); csRay(0, -190, 3, 14, 40, -0.28, 0.28, 'rgba(255,236,150,.85)', 3); csRay(0, -190, 3, 14, 40, Math.PI - 0.28, Math.PI + 0.28, 'rgba(255,236,150,.85)', 3);
      g.beginPath(); g.moveTo(-11, -177); g.lineTo(11, -177); g.lineTo(7, -190); g.lineTo(-7, -190); g.closePath(); csFill(col, '#f4f1ea'); g.save(); g.clip(); g.fillStyle = col('#d6342c'); g.fillRect(-12, -186, 24, 4.4); g.restore(); g.beginPath(); g.moveTo(-11, -177); g.lineTo(11, -177); g.lineTo(7, -190); g.lineTo(-7, -190); g.closePath(); g.stroke();
      rr(-9, -193, 18, 4, 1.5); csFill(col, '#3a3f4c'); g.save(); g.shadowColor = '#ffe070'; g.shadowBlur = 16; rr(-6, -200, 12, 8, 2); g.fillStyle = col('#fff2a0'); g.fill(); g.restore(); rr(-6, -200, 12, 8, 2); g.stroke(); g.beginPath(); g.moveTo(-9, -200); g.lineTo(0, -207); g.lineTo(9, -200); g.closePath(); csFill(col, '#d6342c'); g.restore(); },
    body(L, col){ g.save(); g.shadowColor = '#ffe070'; g.shadowBlur = 14; ell(0, -80, 14, 17); g.fillStyle = col('#fff6c0'); g.fill(); g.restore(); ell(0, -80, 14, 17); g.stroke(); for (const r of [4, 8]) { ell(0, -80, r*0.9, r*1.18); g.lineWidth = 1.6; g.stroke(); } g.lineWidth = 3; ell(0, -80, 2.4, 3); csFill(col, '#ffb02e'); } },
  e_fee: { head(L, col){ g.beginPath(); g.moveTo(-14, -171); g.lineTo(-10, -184); g.lineTo(-4, -174); g.lineTo(0, -188); g.lineTo(4, -174); g.lineTo(10, -184); g.lineTo(14, -171); g.quadraticCurveTo(0, -166, -14, -171); g.closePath(); csFill(col, '#f4d35e'); for (const [x, y] of [[0, -176], [-10, -173], [10, -173]]) { ell(x, y, 1.9, 1.9); csFill(col, '#ff7aa8'); } csStar(30, -176, 5, col('#fff2a0')); csStar(-30, -164, 3.6, col('#fff2a0')); },
    body(L, col){ g.fillStyle = 'rgba(255,255,255,.35)'; for (const [x, y, r] of [[-24, -96, 5], [28, -72, 4], [-18, -60, 3.5]]) { csStar(x, y, r, 'rgba(255,248,200,.9)'); } g.beginPath(); g.moveTo(-14, -108); g.quadraticCurveTo(0, -98, 14, -108); g.lineWidth = 3; g.strokeStyle = col('#f4d35e'); g.stroke(); g.strokeStyle = INK; },
    back(L, col){ g.save(); g.globalAlpha *= 0.9; for (const [x, y, rx, ry, rot, c] of [[-40, -122, 32, 14, -0.62, '#ffb8dc'], [-34, -68, 25, 11, 0.7, '#b8e0ff']]) { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); csFill(col, c); g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(rx, 0); g.lineTo(-rx*0.7, 0); g.moveTo(rx*0.4, 0); g.lineTo(-rx*0.2, -ry*0.7); g.moveTo(rx*0.4, 0); g.lineTo(-rx*0.2, ry*0.7); g.stroke(); csShine(-rx*0.3, -ry*0.4, rx*0.3, ry*0.2, 0.5); g.restore(); } g.restore(); } },
  e_orage: { head(L, col){ g.beginPath(); for (const [x, y, r] of [[-16, -176, 11], [-3, -184, 13], [13, -178, 12], [24, -170, 8], [-26, -168, 7]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.fillStyle = col('#4a4a5e'); g.fill(); g.stroke(); g.beginPath(); for (const [x, y, r] of [[-3, -184, 13], [-16, -176, 11], [13, -178, 12]]) { g.moveTo(x + r - 2, y); g.arc(x, y, r - 2, 0, 7); } g.fillStyle = col('#5e5e76'); g.fill(); csShine(-8, -190, 5, 2.4, 0.25);
      g.save(); g.shadowColor = '#ffe070'; g.shadowBlur = 12; g.beginPath(); g.moveTo(2, -170); g.lineTo(-5, -160); g.lineTo(1, -160); g.lineTo(-6, -148); g.lineTo(8, -162); g.lineTo(2, -162); g.lineTo(8, -170); g.closePath(); g.fillStyle = col('#ffe070'); g.fill(); g.restore(); g.lineWidth = 2; g.stroke(); g.lineWidth = 3; },
    body(L, col){ g.save(); g.shadowColor = '#ffe070'; g.shadowBlur = 10; g.beginPath(); g.moveTo(-22, -56); g.lineTo(-8, -64); g.lineTo(-12, -52); g.lineTo(2, -60); g.lineTo(-2, -48); g.lineTo(22, -58); g.lineWidth = 3.4; g.strokeStyle = col('#ffe070'); g.stroke(); g.restore(); g.strokeStyle = INK; g.lineWidth = 3; for (const sd of [-1, 1]) { ell(sd*24, -98, 5, 5); csFill(col, '#ffe070'); } } },
  e_brume: { head(L, col){ g.save(); g.globalAlpha *= 0.9; g.beginPath(); g.moveTo(-30, -120); g.quadraticCurveTo(-34, -186, 0, -192); g.quadraticCurveTo(34, -186, 30, -120); g.quadraticCurveTo(26, -132, 20, -146); g.quadraticCurveTo(0, -176, -20, -146); g.quadraticCurveTo(-26, -132, -30, -120); g.closePath(); csFill(col, '#3f7d4a'); g.restore();
      for (const [x, y, r] of [[-34, -164, 5], [30, -184, 4], [36, -150, 3.4], [-22, -190, 3]]) { ell(x, y, r, r); g.fillStyle = 'rgba(180,255,170,.45)'; g.fill(); g.lineWidth = 1.8; g.stroke(); g.lineWidth = 3; } g.fillStyle = col('#7fff6a'); for (const x of [3, 17]) { g.save(); g.shadowColor = '#7fff6a'; g.shadowBlur = 10; ell(x, -153, 4.2, 3.4); g.fill(); g.restore(); } },
    body(L, col){ for (const [x, y, r] of [[-12, -96, 7], [10, -84, 9], [-6, -66, 6], [16, -58, 5], [-16, -50, 4.4]]) { ell(x, y, r, r); g.fillStyle = 'rgba(190,255,160,.42)'; g.fill(); g.lineWidth = 2; g.stroke(); csShine(x - r*0.3, y - r*0.4, r*0.3, r*0.2, 0.7); } g.lineWidth = 3; } },
});
/* Filet rond lancé : le centre tombe sur la tête et la maille retombe tout autour (moitié arrière avant le corps, moitié avant après) */
function netDrape(s, k, front){
  const t = s.netT == null ? 1 : s.netT, e = 1 - Math.pow(1 - t, 3), x = s.x, yT = s.y - (s.jump || 0) - 172*k, yB = s.y - (s.jump || 0) - 3*k;
  const R = 60*k, H = yB - yT, ring = f => ({ y:yT + H*f*e, r:R*Math.pow(f, 0.42)*(0.5 + 0.5*e) });
  const F = [0, 0.07, 0.17, 0.3, 0.45, 0.6, 0.78, 1], M = 16, ry = 0.2;
  g.save(); g.globalAlpha = s.alpha*(front ? 1 : 0.6); g.lineCap = 'round';
  const [p0, p1] = front ? [0, Math.PI] : [Math.PI, 2*Math.PI];
  const NS = 24, pt = (ph, f) => { const q = ring(f); return [x + q.r*Math.cos(ph), q.y + q.r*ry*Math.sin(ph)]; };
  if (front) { /* voile léger : le filet pèse sur le cogneur */
    g.fillStyle = 'rgba(217,174,108,.16)'; g.beginPath(); const q1 = ring(1);
    for (let i = 0; i <= 24; i++) { const a = Math.PI*i/24, q = ring(1); i ? g.lineTo(x - q.r*Math.cos(a), q.y + q.r*ry*Math.sin(a)) : g.moveTo(x - q.r, q.y); }
    for (let j = F.length - 1; j >= 0; j--) { const q = ring(F[j]); g.lineTo(x + q.r, q.y); } for (let j = 0; j < F.length; j++) { const q = ring(F[j]); g.lineTo(x - q.r, q.y); } g.closePath(); g.fill();
  }
  /* mailles en losange : deux familles de fils qui se croisent en tournant autour du corps */
  const SUB = 14;
  for (const [col, w] of [['#4a3018', 2.6*k + 0.6], ['#d9ae6c', 1.2*k + 0.4]]) {
    g.strokeStyle = col; g.lineWidth = w;
    for (const dir of [1, -1]) for (let i = 0; i < NS/2; i++) {
      let prev = null; for (let u = 0; u <= SUB; u++) { const f = u/SUB, ph = i/(NS/2)*2*Math.PI + dir*f*1.3, c = pt(ph, f), fr = Math.sin(ph) >= 0;
        if (prev && prev.fr === fr && fr === front) { g.beginPath(); g.moveTo(prev.c[0], prev.c[1]); g.lineTo(c[0], c[1]); g.stroke(); } prev = { c, fr }; }
    }
  }
  if (front) { /* poids de plomb au bord + nœud au sommet */
    const q = ring(1); g.fillStyle = '#3a2814'; g.strokeStyle = '#1a1208'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, q.y, q.r, q.r*ry, 0, 0, Math.PI); g.strokeStyle = '#7a5528'; g.lineWidth = 2.4*k + 0.6; g.stroke(); g.strokeStyle = '#1a1208'; g.lineWidth = 1.2;
    for (let i = 0; i < M; i += 2) { const ph = i/M*2*Math.PI, sn = Math.sin(ph); if (sn < 0) continue; g.beginPath(); g.arc(x + q.r*Math.cos(ph), q.y + q.r*ry*sn + 2*k, 3.2*k + 0.6, 0, 6.3); g.fill(); g.stroke(); }
    g.fillStyle = '#8a6236'; g.strokeStyle = '#4a3018'; g.beginPath(); g.arc(x, yT + 1*k, 4*k + 1, 0, 6.3); g.fill(); g.stroke();
  }
  g.restore();
}
/* Teinte des races non humaines : look.tint = degrés de rotation de teinte. Les couleurs vives tournent ; les gris, blancs et noirs (os, métal, pierre) se colorent légèrement */
const tintC = new Map();
function tintFn(deg){
  let f = tintC.get(deg); if (f) return f; const memo = {};
  f = c => {
    if (typeof c !== 'string' || !/^#[0-9a-f]{6}$/i.test(c)) return c; if (memo[c]) return memo[c];
    const [r, g0, b] = hx(c).map(v => v/255), mx = Math.max(r, g0, b), mn = Math.min(r, g0, b), l = (mx + mn)/2, d = mx - mn;
    let h = 0, sat = d === 0 ? 0 : d/(1 - Math.abs(2*l - 1));
    if (d) { h = mx === r ? ((g0 - b)/d + 6) % 6 : mx === g0 ? (b - r)/d + 2 : (r - g0)/d + 4; h *= 60; }
    if (sat < 0.2) { h = deg; sat = Math.max(sat, 0.42*(1 - Math.abs(2*l - 1))); } else h = (h + deg) % 360;
    const k = n => { const a = sat*Math.min(l, 1 - l), t = (n + h/30) % 12; return l - a*Math.max(-1, Math.min(t - 3, 9 - t, 1)); };
    return memo[c] = '#' + [k(0), k(8), k(4)].map(v => Math.round(clamp(v, 0, 1)*255).toString(16).padStart(2, '0')).join('');
  };
  tintC.set(deg, f); return f;
}
function drawFighter(s, now){
  const f = s.f, L = f.look, k = s.k, D = dnaOf(f), fx = s.fx || (s.fx = skillFx(f));
  const zapOn = s.zap > 0.05 && ((now/45) | 0) % 2 === 0;
  const toxT = s.tox > 0 && now ? 0.24 + 0.1*Math.sin(now*0.006 + s.ph) : 0, burnT = s.burn > 0 && now ? 0.1 + 0.05*Math.sin(now*0.03 + s.ph) : 0;
  const tn = L.race && L.tint && !L.cs ? tintFn(L.tint) : null, /* 28/12 : un costume garde SES couleurs (la teinte choisie à la création ne s'y applique pas) */ col = c0 => { const c = tn ? tn(c0) : c0; return zapOn ? mix(c,'#e6f7ff',0.75) : s.flash > 0.02 ? mix(c,'#ffffff',Math.min(1,s.flash)) : s.frozen ? mix(c,'#a8e4ff',0.45) : toxT ? mix(c,s.bld ? '#c8323a' : '#7fcf3a',s.bld ? toxT*0.6 : toxT) : burnT ? mix(c,'#ff8a3c',burnT) : c; };
  const skin = col(L.skin), skinD = col(shade(L.skin,-0.2)), cloth = col(L.cloth), clothD = col(shade(L.cloth,-0.28)), RC = L.race && RDRAW[L.race];
  g.save();
  if (fs.length > 1 && (crowd ? s.side === 0 : isOwn(s))) { g.globalAlpha = s.alpha*0.55; g.strokeStyle = '#f2b33d'; g.lineWidth = 3; ell(s.x, s.y - 2*k, 46*k, 10*Math.min(1, k + 0.3)); g.stroke(); }
  if ((s.awall || s.afury) && !s.down) {
    if (s.awall) { g.globalAlpha = s.alpha*(0.8 + (now ? 0.15*Math.sin(now*0.006) : 0)); g.fillStyle = 'rgba(120,170,235,.3)'; g.strokeStyle = '#8fc0ff'; g.lineWidth = 6; ell(s.x, s.y - 84*k, 54*k, 96*k); g.fill(); g.stroke();
      g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.55)'; ell(s.x, s.y - 84*k, 46*k, 88*k); g.stroke(); }
    if (s.afury) { g.save(); g.globalCompositeOperation = 'lighter'; const fl = 0.95 + (now ? 0.2*Math.sin(now*0.02 + s.ph) + 0.1*Math.sin(now*0.053) : 0), gr = g.createRadialGradient(s.x, s.y - 80*k, 8*k, s.x, s.y - 80*k, 100*k);
      gr.addColorStop(0, `rgba(255,50,30,${fl})`); gr.addColorStop(0.6, `rgba(255,40,20,${fl*0.6})`); gr.addColorStop(1, 'rgba(255,40,20,0)'); g.globalAlpha = s.alpha; g.fillStyle = gr; ell(s.x, s.y - 80*k, 100*k, 110*k); g.fill(); g.restore(); }
  }
  if (f.__au && !s.down) { g.save(); g.globalCompositeOperation = 'lighter'; const bo = !!f.__hn, pu = 0.8 + (now ? 0.2*Math.sin(now*0.004 + s.ph) : 0), ar = (bo ? 120 : 80)*k, gr = g.createRadialGradient(s.x, s.y - 80*k, 6*k, s.x, s.y - 80*k, ar);
    gr.addColorStop(0, f.__au + (bo ? '66' : '3a')); gr.addColorStop(1, f.__au + '00'); g.globalAlpha = s.alpha*pu; g.fillStyle = gr; ell(s.x, s.y - 80*k, ar, ar*1.05); g.fill();
    g.strokeStyle = f.__au; g.lineWidth = bo ? 4 : 2.5; g.globalAlpha = s.alpha*0.7*pu; ell(s.x, s.y - 2*k, (bo ? 60 : 44)*k, 11*k); g.stroke(); g.restore(); }
  g.globalAlpha = s.alpha*0.32; g.fillStyle = '#000000';
  ell(s.x, s.y - 3*k + (s.down ? 3*k : 0), 32*k*(1 - Math.min(0.6, s.jump/250)) + Math.abs(s.down)*24*k, 7*k); g.fill();
  if (s.net) netDrape(s, k, false);
  g.globalAlpha = s.alpha;
  g.translate(s.x, s.y - s.jump); g.scale(s.dir*k, k);
  if (s.down) g.rotate(-s.down);
  g.rotate(s.lean*0.4); if (s.tw) g.transform(1, 0, -s.tw*0.32, 1, 0, 0); g.scale(1 + s.sq, 1 - s.sq); /* tw : torsion du buste (30/12, estoc/taille) */
  const br = Math.sin(now*0.004 + s.ph);
  const calm = now && !s.down && !s.jump && !s.frozen && !s.net && !s.stun && !s.moving, hop = calm ? Math.sin(now*0.0055 + s.ph) : 0, sway = calm ? Math.sin(now*0.0055 + s.ph + 0.8)*0.09 : 0;
  if (calm) { g.translate(0, -Math.abs(hop)*0.8); g.scale(1 + (1 - Math.abs(hop))*0.015, 1 - (1 - Math.abs(hop))*0.015); }
  g.lineWidth = 3; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round';
  const wk = Math.sin(s.walk)*0.6;
  const leg = (x, a, far) => {
    g.save(); g.translate(x, -44); g.rotate(a);
    if (RC) { RC.leg(L, col, far); g.restore(); return; }
    if (L.fem) {
      rr(-7.5,0,15,30,7); g.fillStyle = far ? skinD : skin; g.fill(); g.stroke();
      rr(-8.5,23,17,12,4); g.fillStyle = col(far ? shade(L.boots || '#4a2c1a', -0.5) : L.boots || '#4a2c1a'); g.fill(); g.stroke();
      rr(-9,29,23,11,5); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(255,220,170,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-6,27); g.lineTo(6,27); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3;
    } else {
    rr(-10,0,20,32,8); g.fillStyle = col(far ? shade(L.pants,-0.25) : L.pants); g.fill(); g.stroke();
    rr(-11,27,27,13,5); g.fillStyle = col(far ? shade(L.boots || '#3a2418', -0.5) : L.boots || '#3a2418'); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(-8,29,20,3);
    }
    if (fx.vif) { const w = 1 + 0.15*fx.vif; g.beginPath(); g.moveTo(-9,31); g.quadraticCurveTo(-13*w,17,-23*w,15); g.quadraticCurveTo(-18*w,22,-22*w,25); g.quadraticCurveTo(-15*w,28,-19*w,32); g.quadraticCurveTo(-13,35,-9,35); g.closePath(); g.fillStyle = far ? '#c9d6e3' : '#ffffff'; g.fill(); g.lineWidth = 2; g.stroke(); g.lineWidth = 3; }
    g.restore();
  };
  const isBowW = w => !!w && (w === 'arc' || (typeof wfam === 'function' && wfam(w) === 'arc'));
  const isFistW = w => !!w && /^(poingam|v_w_poing)/.test(w); /* armes de poing : posées sur le poing, dans le sens du bras */
  const lanceArt = w => !!w && !!SK[w] && typeof artOf === 'function' && artOf(w) === 'lance' && !/poing|cestus|arbal/i.test(SK[w].n || ''); /* arme dessinée en lance (Martinet, Épieu, Foreuse…) */
  const twoGrip = !!(s.weapon && SK[s.weapon] && hasHands(f) && !isBowW(s.weapon) && !isFistW(s.weapon) && SK[s.weapon].two /* 16/12 : une lance à une main se tient d'une main (plus de prise à deux mains) */); /* une arme à une main dessinée en lance se tient aussi à deux mains quand l'autre main est libre (ni seconde arme ni bouclier) */ /* arme à deux mains (sauf l'arc) : tenue par les deux poings */
  const wl = twoGrip ? s.weapon : '', fam2 = wl ? wfam(wl) : null, polearm = twoGrip && (fam2 === 'lance' || lanceArt(wl) || /^(hallebarde|v_w_halle|lance|v_w_lguerre|v_w_pique|trident|v_w_trid|baton|v_w_bo|v_w_guerre|s_faux|e_baton)/.test(wl)), midgrip = twoGrip && !polearm && (fam2 === 'marteau' && !/^(gourdin|v_w_massue)/.test(wl) || fam2 === 'hache'), sepT = polearm ? 34 : midgrip ? 20 : 12;
  /* long manche : mains très écartées ; manche moyen (marteau, hache) : écart moyen ; épées et massues : mains rapprochées */
   /* hampe longue (lance, hallebarde, bâton…) : les mains sont plus écartées, celle de devant (côté caméra) tient plus bas */
  /* 20/12 : ARMES À FEU (fusil, pistolet laser) : tenues le canon vers l'AVANT dans l'axe du bras (et non en travers comme une épée), bras levé au repos, main d'appui sous le canon */
  const gunHold = !!(s.weapon && SK[s.weapon] && SK[s.weapon].gun && hasHands(f)), gA = a => gunHold && a < 1.2 ? 1.2 + (a - 0.35)*0.25 : a, gunTwo = gunHold && !!SK[s.weapon].two;
  const arm = (x, a, front, st = 1) => {
    if (gunHold && front) a = gA(a);
    g.save(); g.translate(x, -92); g.rotate(-a); if (st !== 1) g.scale(1, st); ARMA = a;
    const wp = front ? s.weapon : s.weapon2; // main droite (devant) et main gauche (derrière) : les DEUX armes portées sont dessinées
    const shield = () => { if (!fx.bouclier || front || wp) return; s.shDrawn = true; s.shM = g.getTransform(); g.save(); g.translate(0, 34); g.rotate(a); s.shM = g.getTransform(); g.restore(); }; /* bouclier : tenu par la main de derrière (la main gauche) */
    if (wp && !isFistW(wp)) { g.save(); if (isBowW(wp)) g.translate(0, 3); else if (gunHold && front && SK[wp] && SK[wp].gun) { g.translate(0, 32); g.translate(0, -(gunTwo ? 34 : 14)); } else { g.translate(0, 32); g.rotate(-Math.PI/2); g.translate(0, -(twoGrip ? (polearm ? 10 : midgrip ? 17 : 23) : 29)); } /* le manche est perpendiculaire au bras, le poing le recouvre */ if (!front && !twoGrip && !RC) { s.w2M = g.getTransform(); s.w2F = null; } else { WFL = { s, k: front ? 'a' : 'b', now: now || 0 }; drawWeapon(wp, col); { const im = imbOf(f, wp); if (im && !isBowW(wp)) weaponElem(im.e, now || 0, s.ph || 0, wp, col, im.l); } WFL = null; } g.restore(); if (!front && s.w2M && !s.w2F) s.w2F = g.getTransform(); } /* 16/12 : arme de la main gauche redessinée DEVANT le torse (sinon cachée par le corps), voir plus bas */ /* arme de la main gauche : derrière le corps (entre le personnage et le décor), tenue parallèle à celle de la main droite */
    if (RC) { const hb = fx.hercule ? 1.5 + fx.hercule : 0; RC.arm(L, col, front, hb); if (wp && isFistW(wp)) { g.save(); g.translate(0, 3); drawWeapon(wp, col); g.restore(); } shield(); g.restore(); RC.shoulder(L, col, x, front, hb); return; }
    const hb = fx.hercule ? 1.5 + fx.hercule : 0, aw = (L.fem ? 7 : 10) + hb;
    rr(-aw,-2,aw*2,33,aw); g.fillStyle = front ? skin : skinD; g.fill(); g.stroke();
    if (hb) { g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 2; g.beginPath(); g.arc(-aw*0.15, 12, aw*0.7, -0.5, 1.1); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; }
    if (fx.pierre > 1) stone(-aw*0.3, 8, 3 + fx.pierre, col(front ? '#9a9387' : '#77716a'));
    if (D.wr) { rr(-aw - 1,18,aw*2 + 2,10,3); g.fillStyle = col(front ? '#6b4423' : '#4a2e17'); g.fill(); g.stroke(); g.fillStyle = col('#f2c14e'); for (const dx of [-aw*0.45, aw*0.45]) { ell(dx,23,1.5,1.5); g.fill(); } }
    else { rr(-aw - 0.5,20,aw*2 + 1,7,3); g.fillStyle = front ? cloth : clothD; g.fill(); g.stroke(); }
    const fr = (front && !wp ? 13 : 11) + (L.fem ? -1.5 : 1) + hb*0.6;
    if (fx.pyro && front) { g.save(); g.translate(0, 32); g.rotate(a); for (const [dx, h, p] of [[-fr*0.6,14,0],[0,20,1.3],[fr*0.6,14,2.6]]) flame(dx, -fr*0.3, fr*0.42, h + 4*fx.pyro, now*0.014 + s.ph + p); g.restore(); }
    ell(0, 32, fr, fr); g.fillStyle = fx.poings ? col(front ? '#a8b0ba' : '#7d858f') : front ? skin : skinD; g.fill(); g.stroke();
    if (front) { g.lineWidth = 1.8; g.strokeStyle = fx.poings ? INK : 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(fr*0.25, 32, fr*0.62, -1.1, 1.1); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3;
      if (fx.poings) { g.fillStyle = '#e8ecf0'; for (const da of [-0.6, 0, 0.6]) { ell(fr*0.25 + Math.cos(da)*fr*0.62, 32 + Math.sin(da)*fr*0.62, 1.6, 1.6); g.fill(); } } }
    if (wp && isFistW(wp)) { g.save(); g.translate(0, 3); drawWeapon(wp, col); g.restore(); } /* arme de poing : dessinée par-dessus le poing */
    shield();
    g.restore();
    const sr = (L.fem ? 9.5 : front ? 13 : 11) + hb*0.8;
    ell(x, -92, sr, sr); g.fillStyle = front ? skin : skinD; g.fill(); g.stroke();
    if (fx.pierre) stone(x - 2, -95, 4 + fx.pierre, col(front ? '#9a9387' : '#77716a'));
    if (front) { g.fillStyle = 'rgba(255,255,255,.22)'; ell(x + 2, -96, 5, 3.5); g.fill(); }
  };
  const SHA = 0.95*Math.max(0, 1 - Math.abs(s.armB - 0.2)/1.2); /* bouclier : le bras de derrière le tend devant lui */ s.shDrawn = false; s.w2Drawn = false; s.w2M = null; s.w2F = null; fxBack(s, fx, now, col);
  g.lineWidth = 3; g.strokeStyle = INK;
  if (L.cs && RC && CSR[L.cs] && CSR[L.cs].back) { g.save(); g.translate(8, br*0.8); g.lineWidth = 3; g.lineJoin = 'round'; CSR[L.cs].back(L, col, csAn(L)); g.restore(); }
  if (L.cs && !RC && CSK[L.cs]) { g.save(); g.translate(0, br*0.8); g.lineWidth = 2.4; CSK[L.cs](L, col, sway); g.restore(); } /* cape derrière le personnage */
  leg(-10, wk, true);
  const aBk = (s.weapon && SK[s.weapon] && SK[s.weapon].two ? s.arm - 0.12 : s.armB + (s.weapon2 ? (s.arm + W2OFF - s.armB)*Math.max(0, 1 - Math.abs(s.armB - 0.2)/1.2) : 0) + (fx.bouclier && !s.weapon2 ? SHA : 0)) - sway; /* bouclier : le bras de derrière s'écarte du corps, la main tient le bouclier bien visible */
  let bkHand = null; /* poing de la main de derrière sur le manche (arme à deux mains) : redessiné par-dessus l'arme, sinon la hampe passe devant et la main semble ne rien tenir */
  const tgOff = twoGrip ? 0.5*clamp(1 - Math.abs(s.arm - 0.35)/1.2, 0, 1) : 0; /* deux mains : les bras sont tendus vers l'avant, l'arme est tenue devant le corps */
  if (twoGrip) { /* le bras de derrière reste derrière le torse (un bras de chaque côté du corps) et vient chercher le manche */
    const af = gA(s.arm + sway + tgOff), bx = (L.fem ? 6 : 10) + (polearm ? 4 : 0), hx = 15 + 32*Math.sin(af), hy = -92 + 32*Math.cos(af), tx = gunTwo ? hx + 34*Math.sin(af) : hx + sepT*Math.cos(af), ty = gunTwo ? hy + 34*Math.cos(af) : hy - sepT*Math.sin(af), vx = tx - bx, vy = ty + 92;
    const ba = Math.atan2(vx, vy), bst = clamp(Math.hypot(vx, vy)/32, 0.85, polearm ? 1.6 : 1.4);
    arm(bx, ba, false, bst); bkHand = { x:bx + 32*bst*Math.sin(ba), y:-92 + 32*bst*Math.cos(ba) };
  } else arm((L.fem ? -15 : -10) + (s.weapon2 ? 9 : 0), aBk, false); // deux armes : la seconde arme (main gauche) est tenue en arrière, bien visible derrière le torse ; quand le bras frappe, il retrouve son geste normal
  leg(9, -wk, false);
  // torse
  g.save(); g.translate(0, br*0.8);
  if (RC) RC.torso(L, col); else {
  const P2 = new Path2D();
  if (L.fem) { P2.moveTo(-18,-42); P2.bezierCurveTo(-12,-54,-24,-80,-20,-98); P2.quadraticCurveTo(0,-106,19,-98); P2.bezierCurveTo(31,-91,31,-76,22,-70); P2.bezierCurveTo(14,-63,12,-52,18,-42); P2.quadraticCurveTo(0,-37,-18,-42); P2.closePath(); }
  else { P2.moveTo(-14,-42); P2.bezierCurveTo(-16,-62,-23,-88,-18,-101); P2.quadraticCurveTo(5,-114,31,-101); if (D.belly) P2.bezierCurveTo(40,-92,38,-62,19,-42); else P2.bezierCurveTo(40,-90,28,-64,16,-42); P2.quadraticCurveTo(0,-36,-15,-42); P2.closePath(); }
  g.fillStyle = skin; g.fill(P2);
  g.save(); g.clip(P2);
  if (L.fem) {
    g.fillStyle = D.top === 2 ? col('#aab2bb') : cloth; g.beginPath();
    if (D.top === 1) { g.moveTo(-34,-106); g.lineTo(-10,-102); g.lineTo(36,-80); } else { g.moveTo(-34,-88); g.lineTo(-12,-93); g.quadraticCurveTo(4,-80,14,-94); g.lineTo(36,-88); }
    g.lineTo(36,-66); g.quadraticCurveTo(0,-60,-34,-65); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(36,-66); g.quadraticCurveTo(0,-60,-34,-65); if (D.top === 1) { g.moveTo(-10,-102); g.lineTo(36,-80); } g.stroke();
    if (D.top === 2) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-34,-80,70,3); g.fillStyle = col('#f2c14e'); for (const x of [-14,-2,10,22]) { ell(x,-68,1.6,1.6); g.fill(); } }
    g.fillStyle = 'rgba(0,0,0,.2)'; ell(-20,-68,11,34); g.fill();
    g.fillStyle = 'rgba(255,255,255,.2)'; ell(20,-80,6,6); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(6,-60); g.lineTo(6,-54); g.stroke(); ell(8,-55.5,1.2,1.6); g.fillStyle = 'rgba(0,0,0,.3)'; g.fill(); g.strokeStyle = INK;
  } else {
  const t = D.top;
  if (t === 2) { // gilet ouvert
    g.fillStyle = cloth; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(-34,-112); g.lineTo(-8,-106); g.quadraticCurveTo(-3,-72,-9,-30); g.lineTo(-34,-30); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(52,-112); g.lineTo(24,-104); g.quadraticCurveTo(31,-72,27,-30); g.lineTo(52,-30); g.closePath(); g.fill(); g.stroke();
  } else if (t !== 1) {
    g.fillStyle = cloth; g.beginPath(); g.moveTo(-34,-86); g.lineTo(-13,-92); g.quadraticCurveTo(3,-76,15,-92); g.lineTo(34,-86); g.lineTo(52,-30); g.lineTo(-34,-30); g.closePath(); g.fill();
    if (t === 3) { g.fillStyle = clothD; for (let y = -72; y < -50; y += 10) g.fillRect(-34,y,90,4.5); }
  }
  g.fillStyle = 'rgba(0,0,0,.18)'; ell(-14,-68,6,32); g.fill();
  g.fillStyle = 'rgba(255,255,255,.18)'; ell(16,-76,8,12); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-8,-74); g.quadraticCurveTo(4,-66,12,-72); g.quadraticCurveTo(20,-66,30,-74); g.moveTo(11,-66); g.lineTo(11,-56);
  if (t === 1 || t === 2) { g.moveTo(5,-62); g.lineTo(17,-62); g.moveTo(6,-56); g.lineTo(17,-56); }
  g.stroke(); g.strokeStyle = INK;
  if (t === 1) { // torse nu, baudrier
    g.beginPath(); g.moveTo(-24,-106); g.lineTo(44,-44); g.lineWidth = 11; g.stroke(); g.strokeStyle = col('#7a4a20'); g.lineWidth = 7; g.stroke(); g.strokeStyle = INK;
    g.fillStyle = col('#f2c14e'); for (const u of [0.2,0.45,0.7]) { ell(-24 + 68*u, -106 + 62*u, 1.8, 1.8); g.fill(); }
  }
  g.fillStyle = col(t === 1 ? L.cloth : L.belt || '#5b3a1a'); g.fillRect(-34,-52,90,10);
  g.fillStyle = col('#f2c14e'); rr(6,-54,12,13,2); g.fill(); g.lineWidth = 2; g.stroke();
  }
  const vg = g.createLinearGradient(-26, 0, 40, 0); vg.addColorStop(0, 'rgba(40,15,5,.28)'); vg.addColorStop(0.45, 'rgba(0,0,0,0)'); vg.addColorStop(0.8, 'rgba(255,240,210,.12)'); vg.addColorStop(1, 'rgba(40,15,5,.12)');
  g.fillStyle = vg; g.fillRect(-40,-120,90,90);
  g.restore();
  g.lineWidth = 3; g.stroke(P2);
  if (L.fem) {
    // jupette de gladiatrice et ceinture fine
    g.beginPath(); g.moveTo(-19,-45); g.lineTo(19,-45); g.lineTo(25,-28); g.quadraticCurveTo(0,-23,-24,-28); g.closePath(); g.fillStyle = clothD; g.fill(); g.lineWidth = 2.5; g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2; g.beginPath(); for (const x of [-11,-2,7,15]) { g.moveTo(x,-44); g.lineTo(x*1.3,-25); } g.stroke(); g.strokeStyle = INK;
    g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(8,-44); g.lineTo(18,-44); g.lineTo(23,-28); g.lineTo(11,-25); g.closePath(); g.fill();
    rr(-20,-51,40,8,3); g.fillStyle = col(L.belt || '#5b3a1a'); g.fill(); g.lineWidth = 2.2; g.stroke();
    g.fillStyle = col('#f2c14e'); rr(6,-52,9,10,2); g.fill(); g.lineWidth = 2; g.stroke();
  }
  g.lineWidth = 2.5; g.beginPath(); if (L.fem) { if (D.top !== 1) { g.moveTo(-12,-93); g.quadraticCurveTo(4,-80,14,-94); } } else { g.moveTo(-13,-92); g.quadraticCurveTo(3,-76,15,-92); } g.stroke();
  }
  if (D.acc === 5 && !RC) piece('collier', 1, () => necklace(L.fem, col));
  if (L.cs) costumeBody(L, col);
  if (fx.potion) { const by = L.fem ? -50 : -52; rr(-27,by - 3,9,13,3); g.fillStyle = col('#4fd17a'); g.fill(); g.lineWidth = 2; g.stroke(); rr(-25,by - 7,5,5,1); g.fillStyle = col('#8a5a2b'); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-25.5,by - 1,2,6); }
  if (s.f && s.f.sk && s.f.sk.includes('arc')) { g.save(); g.translate(-24, -80); g.rotate(-0.4); g.lineWidth = 2;
    for (const [ax, ay] of [[-3, -12], [1, -15], [5, -11]]) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(ax, 2); g.lineTo(ax, ay); g.stroke(); g.strokeStyle = col('#ead9a8'); g.lineWidth = 2; g.stroke(); g.fillStyle = col('#d6453a'); g.fillRect(ax - 2.5, ay - 3, 5, 5); }
    rr(-8, 0, 16, 34, 5); g.fillStyle = col('#7a4a22'); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.fillStyle = col('#c58a4a'); g.fillRect(-8, 7, 16, 4); g.fillRect(-8, 24, 16, 4); g.restore(); }
  if (fx.bombe) { const by = L.fem ? -42 : -40; ell(-13,by,6.5,6.5); g.fillStyle = col('#2b2b33'); g.fill(); g.lineWidth = 2; g.stroke(); g.beginPath(); g.moveTo(-10,by - 6); g.quadraticCurveTo(-6,by - 12,-2,by - 10); g.stroke(); g.fillStyle = '#ffd23f'; ell(-2,by - 10,2,2); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; ell(-15,by - 2,1.8,1.4); g.fill(); }
  g.restore();
  // tête
  if (RC) RC.head(L, col, br);
  else { g.save(); g.translate(8, -122 + br*0.6); g.scale(1.18, 1.18);
  if (L.fem) femHead(L, D, s, col, skin, skinD, zapOn);
  else maleHead(L, D, s, col, skin, skinD, zapOn);
  headFx(fx, L);
  if (L.cs) costumeHead(L, D, col);
  g.restore(); }
  if (RC && L.cs && CSR[L.cs] && CSR[L.cs].head) { g.save(); g.translate(8, 14 + br*0.6); g.lineWidth = 3; g.lineJoin = 'round'; CSR[L.cs].head(L, col, csAn(L)); g.restore(); }
  if (f.__hn) { g.save(); g.translate(8, -150 + br*0.6); g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = INK; g.fillStyle = col(f.__hn);
    for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx*13, 8); g.quadraticCurveTo(sx*34, 4, sx*36, -26); g.quadraticCurveTo(sx*24, -8, sx*8, -6); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = col(f.__au || '#ff3030'); g.shadowColor = f.__au || '#f00'; g.shadowBlur = 8; for (const ex of [-4, 14]) { g.beginPath(); g.arc(ex, 28, 3.2, 0, 7); g.fill(); } g.restore(); }
  g.lineWidth = 3;
  if (s.w2M && s.weapon2) { const M = g.getTransform(); g.setTransform(s.w2M); WFL = { s, k: 'c', now: now || 0 }; drawWeapon(s.weapon2, col); { const im = imbOf(f, s.weapon2); if (im && !isBowW(s.weapon2)) weaponElem(im.e, now || 0, s.ph || 0, s.weapon2, col, im.l); } WFL = null; if (s.w2F) { g.setTransform(s.w2F); const fr = 11 + (L.fem ? -1.5 : 1) + (fx.hercule ? (1.5 + fx.hercule)*0.6 : 0); g.lineWidth = 3; g.strokeStyle = INK; ell(0, 32, fr, fr); g.fillStyle = fx.poings ? col('#7d858f') : skinD; g.fill(); g.stroke(); } g.setTransform(M); } /* 16/12 : seconde arme et son poing par-dessus le torse, sous le bras de devant */
  arm(15, s.arm + sway + tgOff, true);
  if (bkHand && !RC) { const fr = 11 + (L.fem ? -1.5 : 1) + (fx.hercule ? (1.5 + fx.hercule)*0.6 : 0); ell(bkHand.x, bkHand.y, fr, fr); g.fillStyle = fx.poings ? col('#7d858f') : skinD; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
  fxFront(s, fx, now);
  if (s.burn > 0 && now && !s.frozen) bodyFire(now, s.ph, s.burn, false);
  g.restore();
  if (s.burn > 0 && now && !s.frozen) { const fl = 0.75 + 0.15*Math.sin(now*0.02 + s.ph) + 0.1*Math.sin(now*0.047); g.save(); g.globalCompositeOperation = 'lighter';
    const gl = g.createRadialGradient(s.x, s.y - 70*k, 10, s.x, s.y - 70*k, 110*k); gl.addColorStop(0, `rgba(255,150,60,${0.32*fl})`); gl.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gl; ell(s.x, s.y - 70*k, 110*k, 110*k); g.fill();
    const gg = g.createRadialGradient(s.x, s.y + 2, 4, s.x, s.y + 2, 70*k); gg.addColorStop(0, `rgba(255,170,70,${0.4*fl})`); gg.addColorStop(1, 'rgba(255,80,0,0)'); g.fillStyle = gg; ell(s.x, s.y + 2, 70*k, 16*k); g.fill(); g.restore(); }
  if (s.frozen) iceGlacier(s, k, now);
  if (s.net) netDrape(s, k, true);
  if (s.stun) { for (let i = 0; i < 3; i++) { const a = now*0.006 + i*2.1; star(s.x + Math.cos(a)*22, s.y - 172*k + Math.sin(a)*6, 6); } }
}
// ---------- cogneur gelé : un petit glacier (éclats de cristal, socle d'iceberg, givre) ----------
const ICEB = [[-1.05, 0.95, -0.35, 15], [1.05, 0.88, 0.4, 14], [-0.72, 0.62, -0.2, 12], [0.74, 0.7, 0.25, 13], [-1.3, 0.42, -0.6, 10], [1.32, 0.4, 0.6, 10], [-0.3, 0.38, -0.12, 11], [0.32, 0.3, 0.1, 9], [0, 0.52, 0.02, 12]];
function iceGlacier(s, k, now){
  const q = s.fq || 0, w = 40*k*(1 + 0.05*q), h = 166*k*(0.8 + 0.1*q), y = s.y + 5, al = s.alpha, nC = Math.min(ICEB.length, 5 + q);
  g.save(); g.globalAlpha = al;
  const glow = g.createRadialGradient(s.x, s.y - h*0.45, 8, s.x, s.y - h*0.45, h*0.75); glow.addColorStop(0, 'rgba(190,235,255,.28)'); glow.addColorStop(1, 'rgba(120,200,255,0)');
  g.fillStyle = glow; ell(s.x, s.y - h*0.45, h*0.75, h*0.75); g.fill();
  // socle d'iceberg : bloc irrégulier à facettes
  const sock = [[-1.55, 0], [-1.35, -0.1], [-0.95, -0.06], [-0.6, -0.17], [-0.2, -0.1], [0.25, -0.2], [0.7, -0.09], [1.1, -0.15], [1.4, -0.05], [1.58, 0]];
  g.beginPath(); g.moveTo(s.x + sock[0][0]*w, y + 4*k); for (const [dx, dy] of sock) g.lineTo(s.x + dx*w, y + dy*h*0.3); g.lineTo(s.x + 1.5*w, y + 8*k); g.lineTo(s.x - 1.5*w, y + 8*k); g.closePath();
  const sg = g.createLinearGradient(s.x, y - 0.2*h*0.3, s.x, y + 8*k); sg.addColorStop(0, 'rgba(230,248,255,.85)'); sg.addColorStop(1, 'rgba(90,170,230,.8)');
  g.fillStyle = sg; g.fill(); g.strokeStyle = '#f2fcff'; g.lineWidth = 1.6; g.stroke();
  // éclats : chaque cristal = deux faces (claire à gauche, sombre à droite) + arête brillante
  for (const [dx, hf, lean, bwp] of ICEB.slice(0, nC)) {
    const bx = s.x + dx*w, bw = bwp*k*1.15, tx = bx + lean*w*0.9, ty = y - hf*h, my = y - hf*h*0.55, kx = lean*w*0.28;
    const front = Math.abs(dx) < 0.5;
    g.globalAlpha = al*(front ? 0.62 : 0.8);
    g.beginPath(); g.moveTo(bx - bw, y); g.lineTo(bx - bw - 3*k + kx, my); g.lineTo(tx, ty); g.lineTo(bx, y); g.closePath();
    const lg = g.createLinearGradient(bx - bw, ty, bx, y); lg.addColorStop(0, 'rgba(245,253,255,.95)'); lg.addColorStop(1, 'rgba(160,220,250,.7)'); g.fillStyle = lg; g.fill();
    g.beginPath(); g.moveTo(bx, y); g.lineTo(tx, ty); g.lineTo(bx + bw + 3*k + kx, my); g.lineTo(bx + bw, y); g.closePath();
    const dg = g.createLinearGradient(bx, ty, bx + bw, y); dg.addColorStop(0, 'rgba(150,212,248,.85)'); dg.addColorStop(1, 'rgba(50,125,205,.8)'); g.fillStyle = dg; g.fill();
    g.beginPath(); g.moveTo(bx - bw, y); g.lineTo(bx - bw - 3*k + kx, my); g.lineTo(tx, ty); g.lineTo(bx + bw + 3*k + kx, my); g.lineTo(bx + bw, y);
    g.strokeStyle = '#effbff'; g.lineWidth = 1.5; g.lineJoin = 'round'; g.stroke();
    g.beginPath(); g.moveTo(tx, ty); g.lineTo(bx, y); g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 1; g.stroke();
  }
  // givre sur le corps : voile bleuté + paillettes qui scintillent
  g.globalAlpha = al*0.22; g.fillStyle = '#bfe8ff'; g.beginPath(); g.moveTo(s.x - w*0.7, y); g.lineTo(s.x - w*0.6, s.y - h*0.75); g.lineTo(s.x - w*0.1, s.y - h*0.98); g.lineTo(s.x + w*0.55, s.y - h*0.8); g.lineTo(s.x + w*0.7, y); g.closePath(); g.fill();
  if (now && !reduce) for (let i = 0; i < 5 + q*3; i++) { const t = (now*0.0013 + s.ph + i*0.37) % 1, a = Math.sin(t*Math.PI); if (a < 0.2) continue; const px = s.x + Math.sin(i*2.7 + s.ph)*w*1.15, py = s.y - h*(0.08 + 0.85*((i*0.41 + s.ph) % 1));
    g.globalAlpha = al*a; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(px - 5*k, py); g.lineTo(px, py - 1.2*k); g.lineTo(px + 5*k, py); g.lineTo(px, py + 1.2*k); g.closePath(); g.fill(); g.beginPath(); g.moveTo(px, py - 5*k); g.lineTo(px + 1.2*k, py); g.lineTo(px, py + 5*k); g.lineTo(px - 1.2*k, py); g.closePath(); g.fill(); }
  g.restore();
}
// ---------- le cogneur vu de face (loge) : sans arme, poings sur les hanches ----------
function cap(x1, y1, x2, y2, w, fill){
  g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.strokeStyle = INK; g.lineWidth = w + 6; g.stroke(); g.strokeStyle = fill; g.lineWidth = w; g.stroke(); g.strokeStyle = INK; g.lineWidth = 3;
}
function maleHairF(st){
  if (st === 1) { g.beginPath(); g.moveTo(-19.5,-2); for (let i = 0; i < 7; i++) { const x = -17 + i*5.7; g.lineTo(x + 2.2, -29 - (i % 2 ? 0 : 5) + Math.abs(i - 3)*1.5); g.lineTo(x + 5, -16); } g.lineTo(19.5,-2); g.quadraticCurveTo(0,-14,-19.5,-2); g.closePath(); g.fill(); g.stroke(); }
  else if (st === 2 || st === 3 || st === 6) {
    if (st === 3) { ell(0,-24,7.5,7); g.fill(); g.stroke(); }
    g.beginPath(); g.arc(0,-1,20.5,Math.PI,Math.PI*2); g.quadraticCurveTo(12,-14,1,-10); g.quadraticCurveTo(-10,-15,-20.5,-1); g.closePath(); g.fill(); g.stroke();
    if (st === 6) { g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-3,-21); g.quadraticCurveTo(-4,-15,-2,-11); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; }
  }
  else if (st === 4) { for (const [x,y,r] of [[-17,-3,7],[17,-3,7],[-13,-13,8],[13,-13,8],[-5,-19,8],[5,-19,8]]) { ell(x,y,r,r); g.fill(); g.stroke(); } }
  else if (st === 5) {
    const hc = g.fillStyle; g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(0,-1,19.5,Math.PI,Math.PI*2); g.quadraticCurveTo(0,-12,-19.5,-1); g.fill(); g.fillStyle = hc;
    g.beginPath(); g.moveTo(-6,-13); g.lineTo(-8,-27); g.lineTo(-3,-24); g.lineTo(0,-36); g.lineTo(3,-24); g.lineTo(8,-27); g.lineTo(6,-13); g.quadraticCurveTo(0,-11,-6,-13); g.closePath(); g.fill(); g.stroke();
  }
  else if (st === 7) { g.beginPath(); for (let i = 0; i <= 14; i++) { const a = Math.PI*(0.96 + i*1.08/14), r = i % 2 ? 20 : 27; g.lineTo(Math.cos(a)*r, -1 + Math.sin(a)*r); } g.quadraticCurveTo(0,-12,-19.5,2); g.closePath(); g.fill(); g.stroke(); }
  else { g.fillStyle = 'rgba(255,255,255,.4)'; ell(-5,-12,6,3.5); g.fill(); }
}
function maleHeadF(L, D, skin, skinD){
  const [cx, cy, , jy, jrx, jry] = HEADS[D.head] || HEADS[0], sq = D.head === 1, hair = L.hair;
  const jaw = () => sq ? rr(-jrx, jy - jry, jrx*2, jry*2, 9) : ell(0, jy, jrx, jry);
  g.fillStyle = skinD; g.lineWidth = 3;
  for (const sx of [-1, 1]) { ell(sx*(cx + 1), 3, 5, 7); g.fill(); g.stroke(); }
  if (D.acc === 4) { g.lineWidth = 2; g.strokeStyle = '#f2c14e'; g.beginPath(); g.arc(-cx - 1, 11, 2.8, 0, Math.PI*2); g.stroke(); g.strokeStyle = INK; }
  g.lineWidth = 6.5; ell(0,0,cx,cy); g.stroke(); jaw(); g.stroke();
  g.fillStyle = skin; ell(0,0,cx,cy); g.fill(); jaw(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.1)'; ell(-cx*0.72,4,4.5,cy*0.55); g.fill();
  g.fillStyle = 'rgba(255,255,255,.13)'; ell(cx*0.42,-8,5,3.5); g.fill();
  if (D.frk) { g.fillStyle = 'rgba(140,70,40,.5)'; for (const [x,y] of [[-4,6],[4,6],[-7.5,5],[7.5,5],[-10,6.5],[10,6.5]]) { ell(x,y,0.95,0.95); g.fill(); } }
  g.save(); g.scale(cx/19.5, cy/19.5); g.lineWidth = 3; g.fillStyle = hair; maleHairF(L.style); g.restore();
  if (D.acc === 1) { g.fillStyle = L.band || L.cloth; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-cx - 0.5,-9); g.quadraticCurveTo(0,-17,cx + 0.5,-9); g.lineTo(cx + 0.5,-3.5); g.quadraticCurveTo(0,-11,-cx - 0.5,-3.5); g.closePath(); g.fill(); g.stroke();
    for (const a of [0.5, 0.95]) { g.save(); g.translate(cx, -6); g.rotate(-a); rr(-2.5,0,5,13,2); g.fill(); g.stroke(); g.restore(); } }
  if (!L.beard) { g.fillStyle = 'rgba(40,20,10,.14)'; ell(0, jy + 3, jrx - 3, jry*0.6); g.fill(); }
  else if (D.bt === 0) { g.fillStyle = hair; g.lineWidth = 3; g.beginPath(); g.moveTo(-cx + 1, 0); g.quadraticCurveTo(-jrx - 2, jy + jry + 10, 0, jy + jry + 11); g.quadraticCurveTo(jrx + 2, jy + jry + 10, cx - 1, 0); g.quadraticCurveTo(cx - 5, 9, 9, 10); g.quadraticCurveTo(0, 7, -9, 10); g.quadraticCurveTo(-cx + 5, 9, -cx + 1, 0); g.closePath(); g.fill(); g.stroke(); }
  else if (D.bt === 1) { g.fillStyle = hair; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-6,17); g.quadraticCurveTo(0,31,6,17); g.quadraticCurveTo(0,19.5,-6,17); g.closePath(); g.fill(); g.stroke(); }
  else if (D.bt === 3) { g.beginPath(); g.moveTo(-cx + 1, 2); g.quadraticCurveTo(0, jy + jry + 7, cx - 1, 2); g.lineWidth = 10; g.stroke(); g.strokeStyle = hair; g.lineWidth = 5.5; g.stroke(); g.strokeStyle = INK; }
  // yeux
  const E = [-7.5, 7.5], t = D.eye;
  if (t === 1) { for (const x of E) { g.fillStyle = L.eye || INK; ell(x,-3,2.4,2.8); g.fill(); g.fillStyle = '#ffffff'; ell(x + 0.8,-4,0.85,0.85); g.fill(); } }
  else { const big = t === 4 ? 1.3 : 1, pr = t === 4 ? 0.6 : 1;
    for (const x of E) { g.lineWidth = 1.8; g.fillStyle = '#ffffff'; ell(x,-3,4.2*big,5*big); g.fill(); g.stroke(); g.fillStyle = L.eye || INK; ell(x,-2.4,2.2*pr,2.6*pr); g.fill(); g.fillStyle = '#ffffff'; ell(x + 0.8,-3.4,0.8,0.8); g.fill();
      if (t === 2 || t === 3) { g.save(); ell(x,-3,4.2,5); g.clip(); g.fillStyle = skin; g.beginPath();
        if (t === 2) { g.rect(x - 5, -9, 10, 5.6); g.fill(); g.beginPath(); g.moveTo(x - 5, -3.4); g.lineTo(x + 5, -3.4); }
        else { const inr = x < 0 ? 1 : -1; g.moveTo(x - 5, -9); g.lineTo(x + 5, -9); g.lineTo(x + 5*inr, -3); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x - 5*inr, -8); g.lineTo(x + 5*inr, -3); }
        g.lineWidth = 2.4; g.stroke(); g.restore(); ell(x,-3,4.2,5); g.lineWidth = 1.8; g.stroke(); } } }
  if (D.acc === 2) { g.lineWidth = 2; g.beginPath(); g.moveTo(-cx, -10); g.lineTo(3, -6); g.moveTo(12, -6); g.lineTo(cx, -1); g.stroke(); g.fillStyle = INK; ell(7.5,-3,5.6,6); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; ell(9,-5,2,1.4); g.fill(); }
  // sourcils
  g.beginPath(); const bt = D.brow; if (L.brow) g.strokeStyle = L.brow;
  if (bt === 1) { g.lineWidth = 4.5; g.moveTo(-13,-11); g.quadraticCurveTo(0,-7,13,-11); }
  else if (bt === 2) { g.lineWidth = 5; for (const x of E) { g.moveTo(x - 5,-11); g.quadraticCurveTo(x,-15.5,x + 5,-12); } }
  else if (bt === 3) { g.lineWidth = 2.5; for (const x of E) { g.moveTo(x - 4.5,-11); g.lineTo(x + 4.5,-11.5); } }
  else { g.lineWidth = 4; g.moveTo(-13,-13); g.lineTo(-3.5,-9); g.moveTo(3.5,-9); g.lineTo(13,-13); }
  g.stroke(); g.strokeStyle = INK;
  // bouche
  const m = D.mouth;
  if (m === 1) { g.lineWidth = 2.2; g.beginPath(); g.moveTo(-6,13); g.quadraticCurveTo(0,15,6.5,10.5); g.stroke(); g.fillStyle = '#ffffff'; rr(0.5,12.2,3.4,3,1); g.fill(); g.lineWidth = 1.2; g.stroke(); }
  else if (m === 2) { g.lineWidth = 2.6; g.beginPath(); g.moveTo(-6,15.5); g.quadraticCurveTo(0,10,6,15.5); g.stroke(); }
  else if (m === 3) { rr(-6,10,12,7,3); g.fillStyle = '#7a2230'; g.fill(); g.lineWidth = 2; g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(-4.8,10.8,3.8,2.6); g.fillRect(1,10.8,3.8,2.6); }
  else { rr(-6,10.5,12,5.5,2); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 2; g.stroke(); g.beginPath(); g.moveTo(-6,13.2); g.lineTo(6,13.2); g.moveTo(0,10.5); g.lineTo(0,16); g.lineWidth = 1.2; g.stroke(); }
  if (L.beard && !L.fem && D.bt === 2) { g.fillStyle = hair; g.lineWidth = 2.2; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(0, 8.5); g.quadraticCurveTo(sx*6, 5.5, sx*12, 11); g.quadraticCurveTo(sx*6, 9.5, 0, 11); g.closePath(); g.fill(); g.stroke(); } }
  // nez
  g.fillStyle = skin; g.lineWidth = 2.3; const n = D.nose;
  if (n === 1) { ell(0,4,5.5,4.8); g.fill(); g.stroke(); g.fillStyle = 'rgba(0,0,0,.4)'; ell(-2,6,1.3,1); g.fill(); ell(2,6,1.3,1); g.fill(); }
  else if (n === 2 || n === 3) { g.beginPath(); g.moveTo(-0.5,-4); g.lineTo(-3.5,6); g.quadraticCurveTo(0,8.5,3.5,6); g.stroke(); }
  else if (n === 4) { ell(0,4,3,2.6); g.fill(); g.stroke(); }
  else { ell(0,4,4.2,3.8); g.fill(); g.stroke(); }
  if (n === 5) { g.save(); g.translate(0,2); g.rotate(-0.6); rr(-6,-1.8,12,3.6,1); g.fillStyle = '#f4ead2'; g.fill(); g.lineWidth = 1.5; g.stroke(); g.restore(); }
  if (n !== 2 && n !== 3) { g.fillStyle = 'rgba(255,255,255,.35)'; ell(-1,2.5,1.5,1); g.fill(); }
  if (D.acc === 3) { g.strokeStyle = 'rgba(150,40,50,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-14,-1); g.lineTo(-8,9); for (const u of [0.25,0.5,0.75]) { const x = -14 + 6*u, y = -1 + 10*u; g.moveTo(x - 2.2, y + 1.4); g.lineTo(x + 2.2, y - 1.4); } g.stroke(); g.strokeStyle = INK; }
}
function femHeadF(L, D, skin, skinD){
  const hair = L.hair, hairD = shade(L.hair, -0.25), st = L.style;
  // cheveux de derrière : on trace tous les contours, puis tous les remplissages (pas de traits à l'intérieur)
  const back = [() => ell(0,-2,22.5,22.5)];
  if (st === 0) back.push(() => rr(-26,-4,12,58,6), () => rr(14,-4,12,58,6));
  else if (st === 1) back.push(() => rr(-28,-4,15,42,8), () => rr(13,-4,15,42,8));
  else if (st === 2) back.push(() => ell(0,-25,10,9));
  else if (st === 4) back.push(() => ell(17,-24,6.5,12));
  else if (st !== 5) back.push(() => rr(-25,-4,11,27,6), () => rr(14,-4,11,27,6));
  g.fillStyle = hairD; g.lineWidth = 6; for (const f of back) { f(); g.stroke(); } for (const f of back) { f(); g.fill(); }
  if (st === 4) { g.fillStyle = L.cloth; ell(14,-15,4,4.5); g.fill(); g.lineWidth = 2; g.stroke(); }
  if (st === 5) { g.fillStyle = hairD; g.lineWidth = 2.5; for (let i = 0; i < 5; i++) { ell(-19 + i*0.6, 10 + i*8, 6.2 - i*0.5, 5.4); g.fill(); g.stroke(); } g.fillStyle = L.cloth; ell(-16.5,49,3.4,2.5); g.fill(); g.lineWidth = 2; g.stroke(); }
  // visage
  g.lineWidth = 6.5; ell(0,0,19,19); g.stroke(); ell(0,7,14,10.5); g.stroke();
  g.fillStyle = skin; ell(0,0,19,19); g.fill(); ell(0,7,14,10.5); g.fill();
  g.fillStyle = 'rgba(0,0,0,.08)'; ell(-12,4,5,10); g.fill();
  if (D.frk) { g.fillStyle = 'rgba(140,70,40,.5)'; for (const [x,y] of [[-4,6],[4,6],[-7.5,5],[7.5,5],[-10,6.5],[10,6.5]]) { ell(x,y,0.95,0.95); g.fill(); } }
  // cheveux de devant : calotte et frange balayée
  g.fillStyle = hair; g.lineWidth = 3; g.beginPath(); g.arc(0,-1,21.5,Math.PI*0.97,Math.PI*2.03);
  g.quadraticCurveTo(18,-5,11,-11); g.quadraticCurveTo(4,-5,-4,-10); g.quadraticCurveTo(-11,-5,-14,-9); g.quadraticCurveTo(-18,-2,-20.5,6); g.closePath(); g.fill(); g.stroke();
  if (st === 0 || st === 3) for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx*18,-6); g.quadraticCurveTo(sx*23,12,sx*16,st ? 21 : 27); g.quadraticCurveTo(sx*13,10,sx*15,-3); g.closePath(); g.fill(); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2.5; g.beginPath(); g.arc(0,-1,16,Math.PI*1.25,Math.PI*1.5); g.stroke(); g.strokeStyle = INK;
  if (st === 1) { g.fillStyle = L.cloth; ell(-15,-14,4,5); g.fill(); g.lineWidth = 2; g.stroke(); }
  if (D.acc === 1) { g.fillStyle = L.band || L.cloth; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-20,-9); g.quadraticCurveTo(0,-18,20,-9); g.lineTo(20.5,-4); g.quadraticCurveTo(0,-12.5,-20.5,-4); g.closePath(); g.fill(); g.stroke(); }
  // boucles d'oreilles
  g.lineWidth = 2; g.strokeStyle = '#f2c14e'; for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx*18.5,13,2.6,0,Math.PI*2); g.stroke(); } g.strokeStyle = INK;
  // yeux
  for (const x of [-7.5, 7.5]) {
    g.lineWidth = 1.6; g.fillStyle = '#ffffff'; ell(x,-2,4.6,5.6); g.fill(); g.stroke();
    g.fillStyle = L.eye || INK; ell(x,-1.5,2.6,3.1); g.fill(); g.fillStyle = '#ffffff'; ell(x + 0.9,-2.7,1,1); g.fill();
    g.lineWidth = 2.6; g.beginPath(); g.moveTo(x - 5,-4); g.quadraticCurveTo(x,-10,x + 5,-4); g.stroke();
    const o = x < 0 ? -1 : 1; g.lineWidth = 2; g.beginPath(); g.moveTo(x + o*4.6,-5); g.lineTo(x + o*7.4,-7.6); g.moveTo(x + o*3,-7.2); g.lineTo(x + o*5,-10); g.stroke();
    if (L.brow) g.strokeStyle = L.brow; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x - 4.5,-11.5); g.quadraticCurveTo(x,-15,x + 4.5,-12); g.stroke(); g.strokeStyle = INK;
  }
  if (D.acc === 2) { g.lineWidth = 2; g.beginPath(); g.moveTo(-19,-10); g.lineTo(3,-6); g.moveTo(12,-6); g.lineTo(19,-2); g.stroke(); g.fillStyle = INK; ell(7.5,-2,5.8,6.2); g.fill(); }
  // nez, joues, bouche
  g.lineWidth = 1.8; g.beginPath(); g.moveTo(-1,3); g.quadraticCurveTo(0.5,7,2.5,6); g.stroke();
  g.fillStyle = 'rgba(255,100,120,.35)'; for (const sx of [-1, 1]) { ell(sx*11,7,3.8,2.2); g.fill(); }
  const m = D.mouth % 3;
  if (m === 2) { g.beginPath(); g.moveTo(-6,11.5); g.quadraticCurveTo(0,12.5,6,11.5); g.quadraticCurveTo(0,20,-6,11.5); g.closePath(); g.fillStyle = '#7a2230'; g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-4.6,11.6,9.2,2.2); g.lineWidth = 1.8; g.stroke(); }
  else { g.beginPath(); g.moveTo(-5.5,12.5); g.quadraticCurveTo(-2,10.5,0,11.6); g.quadraticCurveTo(2,10.5,5.5,12.5); g.quadraticCurveTo(0,(m ? 17.5 : 16.5),-5.5,12.5); g.closePath(); g.fillStyle = '#e2557a'; g.fill(); g.lineWidth = 1.8; g.stroke();
    g.lineWidth = 1.2; g.beginPath(); g.moveTo(-4.5,12.8); g.quadraticCurveTo(0,13.8,4.5,12.8); g.stroke(); }
  if (D.acc === 3) { g.strokeStyle = 'rgba(150,40,50,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-14,-1); g.lineTo(-9,8); g.stroke(); g.strokeStyle = INK; }
}
function headFxF(fx){
  if (fx.laurel) { g.save(); g.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const a = Math.PI*(1.08 + i*0.105), x = Math.cos(a)*21, y = -2 + Math.sin(a)*21;
    for (const sd of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(a + Math.PI/2 + sd*0.6); ell(3.4,0,4.2,2.1); g.fillStyle = sd > 0 ? '#e8c35a' : '#f6d977'; g.fill(); g.stroke(); g.restore(); } } g.restore(); }
  if (fx.pierre) { stone(-12, 8, 3 + fx.pierre*0.6, '#9a9387'); if (fx.pierre > 2) stone(9, -15, 3.5, '#8a847a'); }
  if (fx.felin) { g.strokeStyle = 'rgba(40,20,20,.75)'; g.lineWidth = 2; g.beginPath(); for (const sx of [-1, 1]) for (const y of [4, 8]) { g.moveTo(sx*11, y - 1); g.lineTo(sx*18, y); } g.stroke(); g.strokeStyle = INK; }
  if (fx.rage) { g.strokeStyle = '#e23b3b'; g.lineWidth = 2.4; const cx = 11, cy = -13; for (let i = 0; i < 4; i++) { const a = i*Math.PI/2; g.beginPath(); g.arc(cx + Math.cos(a + Math.PI/4)*4.5, cy + Math.sin(a + Math.PI/4)*4.5, 2.6, a + Math.PI*0.75, a + Math.PI*1.75); g.stroke(); } g.strokeStyle = INK; }
}

// ----- Squelette : os, orbites, côtes (3 modèles : classique, pirate, nécromancien)
const boneOf = L => L.rv === 2 ? '#d9d2c0' : '#f1ead8';
const polyF = (pts, c, st = true) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = c; g.fill(); if (st) g.stroke(); };
RDRAW.squelette = {
  tw(){ return 46; },
  leg(L, col, far){ const b = boneOf(L); g.fillStyle = col(far ? shade(b, -0.18) : b); rr(-5, 0, 10, 38, 5); g.fill(); g.stroke(); ell(-6, 2, 7, 7); g.fill(); g.stroke(); ell(6, 2, 7, 7); g.fill(); g.stroke(); rr(-12, 34, 24, 9, 4); g.fill(); g.stroke(); },
  arm(L, col, front, hb){ const b = boneOf(L); g.fillStyle = col(front ? b : shade(b, -0.18)); rr(-5 - hb, -2, 10 + hb*2, 32, 5); g.fill(); g.stroke(); ell(0, 32, 9 + hb, 9 + hb); g.fill(); g.stroke(); },
  shoulder(L, col, x, front, hb){ const b = boneOf(L); ell(x, -92, 8.5 + hb, 8.5 + hb); g.fillStyle = col(L.rv === 2 ? '#7a52b8' : front ? b : shade(b, -0.18)); g.fill(); g.stroke(); },
  torso(L, col){ const b = boneOf(L), v = L.rv || 0, fc = c => { g.fillStyle = col(c); g.fill(); g.stroke(); };
    g.save(); g.translate(8, 0); g.lineWidth = 3;
    if (v === 2) { polyF([[-30, -112], [30, -112], [40, -22], [-40, -22]], col('#5b3a8c')); g.save(); g.beginPath(); g.moveTo(-40, -26); g.lineTo(40, -26); g.lineWidth = 6; g.strokeStyle = col('#f2c14e'); g.stroke(); g.restore(); rr(-24, -112, 48, 10, 4); fc('#7a52b8'); }
    else { rr(-22, -112, 44, 70, 10); fc('#241a2b'); g.beginPath(); g.moveTo(0, -112); g.lineTo(0, -44); g.lineWidth = 6; g.strokeStyle = col(b); g.stroke(); g.lineWidth = 3; g.strokeStyle = INK;
      for (let i = 0; i < 4; i++) { const y = -102 + i*13, w = 20 - i*2; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(sd*w, y - 4, sd*w*0.9, y + 9); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.lineWidth = 3.4; g.strokeStyle = col(b); g.stroke(); } }
      g.lineWidth = 3; g.strokeStyle = INK; rr(-18, -50, 36, 10, 5); fc(b);
      if (v === 1) { rr(-24, -56, 48, 10, 3); fc('#7a3d12'); rr(-5, -58, 10, 14, 2); fc('#f2c14e'); } }
    g.restore(); },
  head(L, col, br){ const b = L.rv === 2 ? '#e6dfcc' : boneOf(L), v = L.rv || 0, fc = c => { g.fillStyle = col(c); g.fill(); g.stroke(); };
    g.save(); g.translate(8, 14 + br*0.6); g.lineWidth = 3; g.lineJoin = 'round';
    rr(-13, -127, 26, 14, 5); fc(b); g.save(); g.lineWidth = 2; for (const x of [-7, -2, 3, 8]) { g.beginPath(); g.moveTo(x, -127); g.lineTo(x, -114); g.stroke(); } g.restore();
    ell(0, -143, 23, 25); fc(b);
    for (const sd of [-1, 1]) { ell(5 + sd*8, -146, sd > 0 ? 7.5 : 6, 8.5); g.fillStyle = v === 2 ? '#0c0710' : '#17110c'; g.fill(); if (v === 2) { g.save(); g.shadowColor = '#59e0ff'; g.shadowBlur = 12; ell(5 + sd*8, -146, 3.4, 3.4); g.fillStyle = col('#59e0ff'); g.fill(); g.restore(); } }
    polyF([[7, -138], [3.6, -131], [10.4, -131]], '#17110c', false);
    if (v === 1) { ell(-3, -146, 10, 10); fc('#17110c'); g.beginPath(); g.moveTo(-9, -156); g.lineTo(18, -176); g.moveTo(-9, -136); g.lineTo(-22, -122); g.lineWidth = 2; g.stroke(); g.lineWidth = 3;
      g.beginPath(); g.moveTo(-24, -152); g.quadraticCurveTo(0, -182, 24, -152); g.lineTo(26, -160); g.quadraticCurveTo(0, -192, -26, -160); g.closePath(); fc('#d63a3a'); polyF([[22, -160], [38, -148], [30, -170]], col('#d63a3a')); polyF([[20, -158], [36, -166], [34, -140]], col('#b32a2a')); }
    if (v === 2) { g.beginPath(); g.moveTo(-32, -118); g.quadraticCurveTo(-34, -178, 0, -184); g.quadraticCurveTo(34, -178, 32, -118); g.quadraticCurveTo(26, -126, 22, -138); g.quadraticCurveTo(0, -172, -22, -138); g.quadraticCurveTo(-26, -126, -32, -118); fc('#5b3a8c'); }
    g.restore(); },
};
// ----- Orc : peau verte, défenses (orc, gobelin, brute)
const ORCP = [{ sk:'#6aa84f', d:'#4f8a3a', pants:'#5b3f26' }, { sk:'#9bcf62', d:'#7fb04c', pants:'#7a5a3a' }, { sk:'#51714a', d:'#3f5a3a', pants:'#3a3030' }];
RDRAW.orc = {
  tw(){ return 56; },
  leg(L, col, far){ const o = ORCP[L.rv || 0]; g.fillStyle = col(far ? shade(o.pants, -0.25) : o.pants); rr(-11, 0, 22, 42, 9); g.fill(); g.stroke(); g.fillStyle = col('#3a2418'); rr(-12, 34, 30, 11, 4); g.fill(); g.stroke(); },
  arm(L, col, front, hb){ const o = ORCP[L.rv || 0], w = 12 + hb; g.fillStyle = col(front ? o.sk : o.d); rr(-w, -2, w*2, 33, 11); g.fill(); g.stroke(); g.fillStyle = col('#6b4423'); rr(-w, 18, w*2, 9, 3); g.fill(); g.stroke(); g.fillStyle = col(front ? o.sk : o.d); ell(0, 32, 13 + hb, 13 + hb); g.fill(); g.stroke(); },
  shoulder(L, col, x, front, hb){ const o = ORCP[L.rv || 0]; ell(x, -92, 12 + hb, 12 + hb); g.fillStyle = col(front ? o.sk : o.d); g.fill(); g.stroke(); },
  torso(L, col){ const o = ORCP[L.rv || 0], v = L.rv || 0, fc = c => { g.fillStyle = col(c); g.fill(); g.stroke(); };
    g.save(); g.translate(8, 0); g.lineWidth = 3;
    rr(-30, -114, 62, 72, 20); fc(o.sk); g.fillStyle = 'rgba(0,0,0,.16)'; ell(-12, -76, 7, 26); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; ell(14, -86, 9, 12); g.fill();
    rr(-30, -58, 62, 16, 6); fc(v === 1 ? '#8a5a2e' : v === 2 ? '#22262d' : '#6b4423'); polyF([[-12, -44], [12, -44], [8, -22], [-8, -22]], col(v === 1 ? '#c9a23a' : v === 2 ? '#5a4a3a' : '#8a5a2e'));
    if (v === 2) { polyF([[-38, -108], [-30, -128], [-8, -114], [-12, -100]], col('#6b4423')); for (const [x, y] of [[-34, -122], [-24, -120], [-14, -112]]) polyF([[x - 3, y], [x + 3, y], [x, y - 11]], col('#cfd8e0')); }
    g.restore(); },
  head(L, col, br){ const o = ORCP[L.rv || 0], v = L.rv || 0, fc = c => { g.fillStyle = col(c); g.fill(); g.stroke(); };
    g.save(); g.translate(8, 14 + br*0.6); g.lineWidth = 3; g.lineJoin = 'round';
    if (v === 0) {
      for (const sd of [-1, 1]) polyF([[sd*22, -150], [sd*40, -158], [sd*24, -138]], col(o.sk));
      ell(0, -140, 25, 25); fc(o.sk); g.beginPath(); g.moveTo(0, -164); g.quadraticCurveTo(10, -176, 4, -184); g.lineWidth = 6; g.stroke(); g.lineWidth = 3;
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd*18, -158); g.lineTo(sd*4, -150); g.lineWidth = 4.5; g.stroke(); g.lineWidth = 3; ell(sd*9, -146, 4.6, 3.6); fc('#ffe14a'); ell(sd*9, -146, 1.6, 1.6); g.fillStyle = INK; g.fill(); }
      rr(-14, -134, 28, 12, 6); fc(o.d); polyF([[-9, -131], [-5, -131], [-7, -148]], '#fff6e0'); polyF([[5, -131], [9, -131], [7, -148]], '#fff6e0');
    } else if (v === 1) {
      for (const sd of [-1, 1]) { polyF([[sd*20, -148], [sd*58, -170], [sd*22, -134]], col(o.sk)); polyF([[sd*26, -148], [sd*46, -160], [sd*26, -140]], col('#e79a8a'), false); }
      ell(0, -139, 23, 22); fc(o.sk); polyF([[-20, -156], [0, -174], [20, -156], [14, -150], [-14, -150]], col('#b04a3a')); rr(-20, -158, 40, 6, 3); fc('#8a2f2f');
      for (const sd of [-1, 1]) { ell(sd*9, -142, 6.6, 6.6); fc('#ffffff'); ell(sd*9 + 1, -141, 3, 3); g.fillStyle = INK; g.fill(); }
      polyF([[-4, -140], [4, -140], [0, -126]], col('#86bd52')); g.beginPath(); g.moveTo(-12, -131); g.quadraticCurveTo(0, -120, 12, -131); g.lineWidth = 2.6; g.stroke(); g.lineWidth = 3;
    } else {
      for (const sd of [-1, 1]) polyF([[sd*24, -146], [sd*38, -150], [sd*26, -134]], col(o.sk));
      rr(-28, -162, 56, 46, 20); fc(o.sk); polyF([[-4, -162], [4, -162], [7, -190], [-7, -190]], col('#d63a3a')); polyF([[-12, -160], [-5, -160], [-8, -180]], col('#d63a3a')); polyF([[5, -160], [12, -160], [8, -180]], col('#d63a3a'));
      g.beginPath(); g.moveTo(-20, -154); g.lineTo(-6, -138); g.lineWidth = 2.4; g.strokeStyle = '#d9a0a0'; g.stroke(); g.strokeStyle = INK; g.lineWidth = 3;
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd*20, -153); g.lineTo(sd*4, -146); g.lineWidth = 5; g.stroke(); g.lineWidth = 3; ell(sd*10, -143, 4, 3.4); fc('#ff5a3a'); }
      rr(-20, -134, 40, 16, 8); fc(o.d); polyF([[-14, -132], [-8, -132], [-11, -154]], '#fff6e0'); polyF([[8, -132], [14, -132], [11, -154]], '#fff6e0');
    }
    g.restore(); },
};
// ----- Golem : pierre, mousse, lave
const GOLP = [{ c:'#9a9a96', d:'#76766f' }, { c:'#8a6a4a', d:'#6b4f35' }, { c:'#4a3a3a', d:'#352828' }];
const lavaGlow = (col, fn) => { g.save(); g.shadowColor = '#ff7a1a'; g.shadowBlur = 12; fn(); g.restore(); };
RDRAW.golem = {
  tw(){ return 64; },
  leg(L, col, far){ const o = GOLP[L.rv || 0], c = far ? o.d : o.c; g.fillStyle = col(c); rr(-14, 0, 28, 42, 6); g.fill(); g.stroke(); g.fillStyle = col(shade(c, -0.15)); rr(-17, 30, 34, 14, 4); g.fill(); g.stroke(); },
  arm(L, col, front, hb){ const o = GOLP[L.rv || 0], w = 14 + hb; g.fillStyle = col(front ? o.c : o.d); rr(-w, -2, w*2, 32, 8); g.fill(); g.stroke(); ell(0, 32, 14 + hb, 13 + hb); g.fill(); g.stroke(); if (L.rv === 1 && front) { ell(-4, 8, 8, 4); g.fillStyle = col('#5fa84a'); g.fill(); } },
  shoulder(L, col, x, front, hb){ const o = GOLP[L.rv || 0]; ell(x, -92, 14 + hb, 12 + hb); g.fillStyle = col(front ? o.c : o.d); g.fill(); g.stroke(); },
  torso(L, col){ const o = GOLP[L.rv || 0], v = L.rv || 0;
    g.save(); g.translate(8, 0); g.lineWidth = 3;
    polyF([[-30, -44], [-36, -100], [-22, -116], [22, -118], [38, -100], [32, -44]], col(o.c));
    g.save(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-10, -100); g.lineTo(-2, -88); g.lineTo(-12, -78); g.moveTo(14, -60); g.lineTo(8, -70); g.lineTo(18, -80); g.stroke(); g.restore();
    g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(-26, -108, 22, 5);
    if (v === 1) for (const [x, y, rx, ry] of [[-18, -108, 16, 6], [20, -110, 14, 5], [-6, -50, 12, 4]]) { ell(x, y, rx, ry); g.fillStyle = col('#5fa84a'); g.fill(); }
    if (v === 2) lavaGlow(col, () => { g.strokeStyle = '#ff9a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-14, -108); g.lineTo(-4, -92); g.lineTo(-16, -78); g.lineTo(-8, -62); g.moveTo(16, -104); g.lineTo(8, -88); g.lineTo(20, -74); g.stroke(); });
    g.restore(); },
  head(L, col, br){ const o = GOLP[L.rv || 0], v = L.rv || 0, fc = c => { g.fillStyle = col(c); g.fill(); g.stroke(); };
    g.save(); g.translate(8, 14 + br*0.6); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = INK;
    rr(-12, -134, 24, 8, 2); fc(v === 2 ? '#2b1f1f' : '#5d5d57');
    rr(-26, -172, 52, 46, 8); fc(v === 0 ? '#a9a9a3' : v === 1 ? '#9b7a56' : '#5a4646');
    if (v === 0) { g.fillStyle = col('#7d7d76'); rr(-24, -158, 48, 8, 2); g.fill(); for (const sd of [-1, 1]) lavaGlow(col, () => { rr(5 + sd*9 - 5, -150, 10, 9, 2); g.fillStyle = col('#ffb02e'); g.fill(); }); }
    if (v === 1) { ell(-14, -170, 14, 6); g.fillStyle = col('#5fa84a'); g.fill(); ell(8, -172, 10, 5); g.fill(); for (const sd of [-1, 1]) { ell(5 + sd*9, -146, 6, 6); fc('#fff6b0'); ell(5 + sd*9, -146, 2.5, 2.5); g.fillStyle = INK; g.fill(); }
      g.beginPath(); g.arc(6, -138, 8, 0.2, 2.9); g.lineWidth = 2.5; g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(4, -172); g.quadraticCurveTo(10, -184, 8, -194); g.strokeStyle = col('#3f7d2e'); g.stroke(); g.strokeStyle = INK;
      for (let i = 0; i < 5; i++) { const a = i*1.256; ell(8 + Math.cos(a)*7, -198 + Math.sin(a)*7, 4.6, 4.6); fc('#ff8ab8'); } ell(8, -198, 3.6, 3.6); fc('#ffe14a'); }
    if (v === 2) { for (const sd of [-1, 1]) lavaGlow(col, () => { ell(5 + sd*9, -146, 6, 5); g.fillStyle = col('#ffe14a'); g.fill(); });
      for (const [x, h, w] of [[-14, 18, 7], [0, 26, 9], [14, 16, 7]]) { g.save(); g.translate(x, -172); lavaGlow(col, () => { g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(-w*0.2, -h*0.5, 0, -h); g.quadraticCurveTo(w*0.4, -h*0.4, w, 0); g.closePath(); g.fillStyle = col('#ff9a2a'); g.fill(); }); g.restore(); } }
    g.restore(); },
};
Object.assign(RWDRAW, {
  s_femur(col){ rr(-3,14,6,62,3); g.fillStyle = col('#f1ead8'); g.fill(); g.stroke(); for (const y of [14, 76]) for (const dx of [-4, 4]) { ell(dx,y,5,5); g.fill(); g.stroke(); } },
  s_sabre(col){ rr(-2.5,22,5,12,2); g.fillStyle = col('#6b3f1f'); g.fill(); g.stroke(); rr(-10,32,20,5,2); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-4,37); g.quadraticCurveTo(-8,64,6,86); g.quadraticCurveTo(8,60,4,37); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke(); },
  s_faux(col){ rr(-2.5,-10,5,100,2); g.fillStyle = col('#7a5a3a'); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0,86); g.quadraticCurveTo(26,96,34,72); g.quadraticCurveTo(20,88,0,76); g.closePath(); g.fillStyle = col('#cfd6de'); g.fill(); g.stroke(); },
  s_crane(col){ rr(-2.5,14,5,50,2); g.fillStyle = col('#5b3a8c'); g.fill(); g.stroke(); ell(0,74,12,11); g.fillStyle = col('#f1ead8'); g.fill(); g.stroke(); for (const dx of [-4.5, 4.5]) { ell(dx,73,3.2,3.6); g.fillStyle = INK; g.fill(); } },
  o_massue(col){ rr(-3,16,6,50,3); g.fillStyle = col('#8b5a2b'); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-8,62); g.quadraticCurveTo(-16,84,0,96); g.quadraticCurveTo(16,84,8,62); g.closePath(); g.fillStyle = col('#a8743a'); g.fill(); g.stroke(); for (const [x, y] of [[-12,76],[12,76],[0,98],[-6,64],[6,64]]) { g.beginPath(); g.moveTo(x-2.5,y); g.lineTo(x*1.25,y+(y>90?6:2)); g.lineTo(x+2.5,y); g.fillStyle = col('#cfd6de'); g.fill(); g.stroke(); } },
  o_machette(col){ rr(-2.5,20,5,14,2); g.fillStyle = col('#5b3a1a'); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-5,34); g.lineTo(-5,70); g.quadraticCurveTo(-4,84,8,86); g.lineTo(6,34); g.closePath(); g.fillStyle = col('#cfd6de'); g.fill(); g.stroke(); },
  o_hache(col){ rr(-3,10,6,70,2); g.fillStyle = col('#6b4423'); g.fill(); g.stroke(); for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd*2,60); g.quadraticCurveTo(sd*34,48,sd*30,72); g.quadraticCurveTo(sd*34,92,sd*2,84); g.closePath(); g.fillStyle = col('#9aa3ad'); g.fill(); g.stroke(); } },
  o_os(col){ rr(-4,14,8,74,4); g.fillStyle = col('#f1ead8'); g.fill(); g.stroke(); for (const y of [14, 88]) for (const dx of [-6, 6]) { ell(dx,y,7,7); g.fill(); g.stroke(); } },
  s_chaine(col){ rr(-2.5,12,5,18,2); g.fillStyle = col('#5a4a3a'); g.fill(); g.stroke(); for (let i = 0; i < 5; i++) { ell(Math.sin(i*1.3)*4, 36 + i*10, 5.5, 4.5); g.fillStyle = col('#e8e0c8'); g.fill(); g.stroke(); } ell(0, 92, 9, 8); g.fillStyle = col('#f1ead8'); g.fill(); g.stroke(); g.fillStyle = 'rgba(40,30,40,.8)'; g.fillRect(-4,90,3,3); g.fillRect(1,90,3,3); },
  o_fouet(col){ rr(-3,10,6,34,2); g.fillStyle = col('#6b4423'); g.fill(); g.stroke(); g.save(); g.beginPath(); g.moveTo(0,44); g.bezierCurveTo(16,56,-14,70,12,84); g.quadraticCurveTo(18,92,6,98); g.lineWidth = 3.5; g.strokeStyle = col('#3a2a1a'); g.stroke(); g.restore(); polyF([[4,94],[10,102],[0,100]], col('#cfd6de')); },
  g_maillet(col){ rr(-3,14,6,52,2); g.fillStyle = col('#7a5a3a'); g.fill(); g.stroke(); polyF([[-18,62],[-20,86],[18,88],[20,64]], col('#9a9a96')); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-12,68,12,5); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(6,76,9,8); },
  e_lame(col){ rr(-2.5,14,5,14,2); g.fillStyle = col('#b99cff'); g.fill(); g.stroke(); rr(-9,28,18,4,2); g.fillStyle = col('#8fe0ff'); g.fill(); g.stroke(); g.save(); g.shadowColor = '#fff0a0'; g.shadowBlur = 12; polyF([[-4,32],[-5,70],[0,96],[5,70],[4,32]], col('#fff6c0')); g.restore(); },
  g_bloc(col){ rr(-3,16,6,40,3); g.fillStyle = col('#7a5a3a'); g.fill(); g.stroke(); polyF([[-18,56],[-22,76],[-8,92],[14,90],[22,72],[14,56]], col('#9a9a96')); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(-10,62,10,4); },
  g_pioche(col){ rr(-3,10,6,74,2); g.fillStyle = col('#8b5a2b'); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-26,80); g.quadraticCurveTo(0,100,26,80); g.quadraticCurveTo(0,92,-26,80); g.closePath(); g.fillStyle = col('#cfd6de'); g.fill(); g.stroke(); },
  g_tronc(col){ rr(-9,12,18,80,5); g.fillStyle = col('#8b5a2b'); g.fill(); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2; for (const y of [30, 52, 74]) { g.beginPath(); g.moveTo(-9,y); g.lineTo(-2,y+4); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 2.5; ell(0,92,9,3.5); g.fillStyle = col('#c9a06a'); g.fill(); g.stroke(); },
  g_cristal(col){ rr(-2.5,22,5,12,2); g.fillStyle = col('#4a4a52'); g.fill(); g.stroke(); rr(-9,32,18,5,2); g.fillStyle = col('#8fe0ff'); g.fill(); g.stroke(); polyF([[-5,37],[-7,70],[0,92],[7,70],[5,37]], col('#8fe0ff')); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-1,40); g.lineTo(-1,76); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
});
// Esprit (race purement magique) : corps d'énergie flottant, trois variantes (feu, givre, orage)
const ELP = [{ c:'#ff8a3c', d:'#c2491d', l:'#ffd08a', g:'#ff7a1a' }, { c:'#7fd3ff', d:'#3f86c8', l:'#e0f6ff', g:'#8fe0ff' }, { c:'#c8a0ff', d:'#7a4fc8', l:'#fff2a0', g:'#d9b8ff' }];
const elGlow = (o, fn, b = 14) => { g.save(); g.shadowColor = o.g; g.shadowBlur = b; fn(); g.restore(); };
RDRAW.elem = {
  tw(){ return 50; },
  leg(L, col, far){ const o = ELP[L.rv || 0]; g.save(); g.globalAlpha *= far ? 0.55 : 0.8; g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(-14, 26, far ? 2 : -2, far ? 34 : 46); g.quadraticCurveTo(12, 24, 12, 0); g.closePath(); g.fillStyle = col(far ? o.d : o.c); g.fill(); g.restore(); },
  arm(L, col, front, hb){ const o = ELP[L.rv || 0], w = 8 + hb; g.save(); g.globalAlpha *= front ? 0.95 : 0.7; rr(-w, -2, w*2, 28, w); g.fillStyle = col(front ? o.c : o.d); g.fill(); g.stroke(); g.restore(); elGlow(o, () => { ell(0, 30, 9 + hb, 9 + hb); g.fillStyle = col(o.l); g.fill(); g.stroke(); }, 10); },
  shoulder(L, col, x, front, hb){ const o = ELP[L.rv || 0]; elGlow(o, () => { ell(x, -92, 11 + hb, 11 + hb); g.fillStyle = col(front ? o.l : o.c); g.fill(); g.stroke(); }, 8); },
  torso(L, col){ const o = ELP[L.rv || 0], v = L.rv || 0;
    g.save(); g.translate(8, 0); g.lineWidth = 3;
    g.beginPath(); g.moveTo(-28, -104); g.quadraticCurveTo(-38, -76, -20, -44); g.lineTo(20, -44); g.quadraticCurveTo(38, -76, 28, -104); g.quadraticCurveTo(0, -120, -28, -104); g.closePath();
    const gr = g.createLinearGradient(0, -118, 0, -44); gr.addColorStop(0, col(o.l)); gr.addColorStop(0.45, col(o.c)); gr.addColorStop(1, col(o.d)); g.fillStyle = gr; g.fill(); g.stroke();
    elGlow(o, () => { ell(0, -80, 10, 13); g.fillStyle = col('#ffffff'); g.fill(); ell(0, -80, 6, 8); g.fillStyle = col(o.l); g.fill(); }, 16);
    g.save(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath();
    if (v === 0) { g.moveTo(-18, -60); g.quadraticCurveTo(-8, -72, -16, -88); g.moveTo(16, -58); g.quadraticCurveTo(8, -70, 18, -92); }
    else if (v === 1) { g.moveTo(-14, -100); g.lineTo(-6, -84); g.lineTo(-16, -72); g.moveTo(14, -100); g.lineTo(6, -84); g.lineTo(16, -70); }
    else { g.moveTo(-18, -96); g.lineTo(-8, -86); g.lineTo(-16, -78); g.lineTo(-6, -66); g.moveTo(18, -96); g.lineTo(8, -88); g.lineTo(16, -76); }
    g.stroke(); g.restore(); g.restore(); },
  head(L, col, br){ const o = ELP[L.rv || 0], v = L.rv || 0;
    g.save(); g.translate(8, 14 + br*0.6); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = INK;
    elGlow(o, () => { ell(0, -152, 25, 27); const gr = g.createRadialGradient(-6, -160, 4, 0, -152, 28); gr.addColorStop(0, col(o.l)); gr.addColorStop(1, col(o.c)); g.fillStyle = gr; g.fill(); g.stroke(); }, 14);
    if (v === 0) for (const [x, h, w] of [[-12, 18, 7], [0, 28, 9], [12, 16, 7]]) { g.save(); g.translate(x, -174); elGlow(o, () => { g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(-w*0.2, -h*0.5, 0, -h); g.quadraticCurveTo(w*0.4, -h*0.4, w, 0); g.closePath(); g.fillStyle = col('#ffb02e'); g.fill(); }, 10); g.restore(); }
    if (v === 1) for (const [x, h, w] of [[-14, 20, 5], [0, 30, 6], [14, 18, 5]]) { polyF([[x - w, -172], [x, -172 - h], [x + w, -172]], col(o.l)); }
    if (v === 2) { g.save(); g.strokeStyle = col('#fff2a0'); g.lineWidth = 3; g.beginPath(); g.moveTo(-6, -176); g.lineTo(2, -190); g.lineTo(-2, -192); g.lineTo(8, -208); g.stroke(); g.restore(); }
    for (const sd of [-1, 1]) elGlow(o, () => { rr(5 + sd*8 - (sd > 0 ? 5 : 4), -156, sd > 0 ? 10 : 8, 6, 3); g.fillStyle = col('#ffffff'); g.fill(); }, 8);
    g.restore(); },
};
Object.assign(RWDRAW, {
  e_orbe(col){ elGlow({ g:'#d9b8ff' }, () => { ell(0, 40, 13, 13); const gr = g.createRadialGradient(-4, 36, 2, 0, 40, 14); gr.addColorStop(0, col('#ffffff')); gr.addColorStop(1, col('#b99cff')); g.fillStyle = gr; g.fill(); g.stroke(); }, 18); },
  e_baton(col){ rr(-3,-6,6,90,3); g.fillStyle = col('#6b4a8c'); g.fill(); g.stroke(); elGlow({ g:'#b99cff' }, () => { ell(0, 88, 9, 9); g.fillStyle = col('#d9b8ff'); g.fill(); g.stroke(); }, 14); },
  e_sceptre(col){ rr(-2.5,14,5,56,2); g.fillStyle = col('#4a4a62'); g.fill(); g.stroke(); elGlow({ g:'#8fe0ff' }, () => { polyF([[-8,70],[0,60],[8,70],[5,92],[-5,92]], col('#8fe0ff')); }, 14); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-1,70); g.lineTo(-1,88); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
});
// Mélanges de pièces : torse et tête peuvent venir d'un autre modèle (L.rt, L.rh) et chaque groupe de pièces (membres, torse, tête) a sa propre teinte (L.hs)
const hueRot = (c, d) => { if (!d || typeof c !== 'string' || !/^#[0-9a-f]{6}$/i.test(c)) return c; const k = c + d; if (hueC[k]) return hueC[k];
  const [r, g1, b] = hx(c).map(v => v/255), mx = Math.max(r, g1, b), mn = Math.min(r, g1, b), l = (mx + mn)/2, dl = mx - mn;
  if (dl < 0.04) return hueC[k] = c; // gris, noir, blanc : pas de teinte
  const sa = l > 0.5 ? dl/(2 - mx - mn) : dl/(mx + mn); let h = mx === r ? ((g1 - b)/dl + (g1 < b ? 6 : 0)) : mx === g1 ? (b - r)/dl + 2 : (r - g1)/dl + 4; h = ((h*60 + d) % 360 + 360) % 360;
  const q = l < 0.5 ? l*(1 + sa) : l + sa - l*sa, p = 2*l - q, f = t => { t = (t + 360) % 360/360; return t < 1/6 ? p + (q - p)*6*t : t < 1/2 ? q : t < 2/3 ? p + (q - p)*(2/3 - t)*6 : p; }, x = v => Math.round(clamp(v, 0, 1)*255).toString(16).padStart(2, '0');
  return hueC[k] = '#' + x(f(h + 120)) + x(f(h)) + x(f(h - 120)); };
const hueC = {}, HUES = { // teintes possibles par groupe de pièces [membres, torse, tête] : larges pour robots et esprits, discrètes là où la couleur fait l'espèce
  robot:[[0, 0, 0, 40, 80, 120, 160, 200, 240, 280, 320], [0, 0, 40, 90, 150, 200, 260, 310], [0, 0, 60, 120, 180, 240, 300]],
  squelette:[[0, 0, 0, 30], [0, 0, 60, 120, 200, 280, 320], [0, 0, 90, 180, 270]],
  orc:[[-20, -10, 0, 0, 0, 12, 24], [0, 0, 40, 120, 200, 280, 320], [-20, -10, 0, 0, 12, 24]],
  golem:[[0, 0, -30, 30, 60], [0, 0, 60, 150, 210, 300], [0, 0, 30, 90, 180]],
  elem:[[0, 40, 80, 120, 160, 200, 240, 280, 320], [0, 60, 120, 180, 240, 300], [0, 90, 180, 270]] };
const wrapMix = L => { let w = mixC.get(L); if (!w) mixC.set(L, w = { t:L.rt != null ? Object.assign({}, L, { rv:L.rt }) : L, h:L.rh != null ? Object.assign({}, L, { rv:L.rh }) : L }); return w; }, mixC = new WeakMap();
for (const R of Object.values(RDRAW)) {
  const G = { leg:0, arm:0, shoulder:0, torso:1, head:2 }, tw0 = R.tw;
  R.tw = function(L){ return tw0.call(this, wrapMix(L).t); };
  for (const m of Object.keys(G)) { const f = R[m]; R[m] = function(L, col, ...a){ const d = L.hs ? L.hs[G[m]] : 0, c2 = d ? c => col(hueRot(c, d)) : col, L2 = m === 'torso' ? wrapMix(L).t : m === 'head' ? wrapMix(L).h : L; return f.call(this, L2, c2, ...a); }; }
}
// Vue de face (loge) d'une race : mêmes pièces, centrées
function drawRaceFront(L, br, fx){
  const RC = RDRAW[L.race], id = L.tint && !L.cs ? tintFn(L.tint) : c => c, hb = fx.hercule ? 1.5 + fx.hercule : 0, ax = RC.tw(L)/2 + 6 + hb;
  g.lineWidth = 3;
  for (const [x, far] of [[-11, true], [11, false]]) { g.save(); g.translate(x, -44); RC.leg(L, id, far); g.restore(); }
  for (const sd of [-1, 1]) { g.save(); g.translate(sd*ax, -92); RC.arm(L, id, sd > 0, hb); g.restore(); RC.shoulder(L, id, sd*ax, sd > 0, hb); }
  g.save(); g.translate(-8, br*0.8); RC.torso(L, id); g.restore();
  g.save(); g.translate(-8, 0); RC.head(L, id, br); g.restore();
}
function drawFront(s, now){
  const f = s.f, L = f.look, k = s.k, D = dnaOf(f), fx = s.fx || (s.fx = skillFx(f)), fem = L.fem;
  const skin = L.skin, skinD = shade(L.skin, -0.2), cloth = L.cloth, clothD = shade(L.cloth, -0.28);
  g.save();
  g.globalAlpha = s.alpha*0.32; g.fillStyle = '#000000'; ell(s.x, s.y + 3, 42*k, 9*k); g.fill(); g.globalAlpha = s.alpha;
  const br = now && !reduce ? Math.sin(now*0.003 + s.ph) : 0;
  g.translate(s.x, s.y); g.scale(k, k);
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 3;
  if (L.race && RDRAW[L.race]) { drawRaceFront(L, br, fx); g.restore(); return; }
  fxBack(s, fx, now, c => c);
  // jambes et bottes
  for (const sx of [-1, 1]) {
    const x = sx*(fem ? 9 : 11), xb = x + sx*2;
    if (fem) { cap(x, -42, xb, -14, 12, skin); g.fillStyle = L.boots || '#4a2c1a'; rr(xb - 8.5, -20, 17, 12, 4); g.fill(); g.stroke(); rr(xb - 10, -9, 20, 9, 4); g.fill(); g.stroke(); }
    else { cap(x, -42, xb, -14, 18, L.pants); g.fillStyle = L.boots || '#3a2418'; rr(xb - 12.5, -15, 25, 15, 5); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(xb - 9.5, -12.5, 19, 3); }
    if (fx.vif) { const w = 1 + 0.15*fx.vif; g.beginPath(); g.moveTo(xb + sx*9, -6); g.quadraticCurveTo(xb + sx*16*w, -16, xb + sx*22*w, -20); g.quadraticCurveTo(xb + sx*18*w, -10, xb + sx*21*w, -6); g.quadraticCurveTo(xb + sx*14, -2, xb + sx*9, -2); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 2; g.stroke(); g.lineWidth = 3; }
  }
  // torse
  g.save(); g.translate(0, br*0.8);
  const sw = fem ? 22 : 28, ww = fem ? 16 : D.belly ? 20 : 16, P2 = new Path2D();
  P2.moveTo(-ww,-42); P2.bezierCurveTo(-ww - (D.belly ? 4 : 2),-60,-sw - 2,-84,-sw,-97); P2.quadraticCurveTo(0,-106,sw,-97); P2.bezierCurveTo(sw + 2,-84,ww + (D.belly ? 4 : 2),-60,ww,-42); P2.quadraticCurveTo(0,-38,-ww,-42); P2.closePath();
  // cou
  g.fillStyle = skin; rr(-7.5,-114,15,20,5); g.fill(); g.stroke();
  g.fillStyle = skin; g.fill(P2);
  g.save(); g.clip(P2);
  const pecs = () => { g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-17,-80); g.quadraticCurveTo(-8,-72,0,-78); g.quadraticCurveTo(8,-72,17,-80); g.moveTo(0,-74); g.lineTo(0,-56); g.moveTo(-6,-64); g.lineTo(-1.5,-64); g.moveTo(1.5,-64); g.lineTo(6,-64); g.stroke(); g.strokeStyle = INK; };
  if (fem) {
    g.fillStyle = D.top === 2 ? '#aab2bb' : cloth; g.beginPath();
    if (D.top === 1) { g.moveTo(-40,-66); g.lineTo(-40,-84); g.lineTo(14,-104); g.lineTo(40,-104); g.lineTo(40,-66); }
    else { g.moveTo(-40,-66); g.lineTo(-40,-90); g.lineTo(-12,-92); g.quadraticCurveTo(0,-80,12,-92); g.lineTo(40,-90); g.lineTo(40,-66); }
    g.quadraticCurveTo(0,-60,-40,-66); g.closePath(); g.fill();
    g.lineWidth = 2.5; g.beginPath(); g.moveTo(40,-66); g.quadraticCurveTo(0,-60,-40,-66); if (D.top === 1) { g.moveTo(-40,-84); g.lineTo(14,-104); } else { g.moveTo(-12,-92); g.quadraticCurveTo(0,-80,12,-92); } g.stroke();
    if (D.top === 2) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-40,-80,80,3); g.fillStyle = '#f2c14e'; for (const x of [-12,-4,4,12]) { ell(x,-68,1.6,1.6); g.fill(); } }
    g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0,-58); g.lineTo(0,-52); g.stroke(); g.strokeStyle = INK;
  } else {
    const t = D.top;
    if (t === 2) { pecs(); g.fillStyle = cloth; g.lineWidth = 2.5; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx*40,-110); g.lineTo(sx*9,-104); g.quadraticCurveTo(sx*5,-72,sx*9,-30); g.lineTo(sx*40,-30); g.closePath(); g.fill(); g.stroke(); } }
    else if (t === 1) { pecs(); g.beginPath(); g.moveTo(-24,-104); g.lineTo(26,-42); g.lineWidth = 11; g.stroke(); g.strokeStyle = '#7a4a20'; g.lineWidth = 7; g.stroke(); g.strokeStyle = INK;
      g.fillStyle = '#f2c14e'; for (const u of [0.2,0.45,0.7]) { ell(-24 + 50*u, -104 + 62*u, 1.8, 1.8); g.fill(); } }
    else { g.fillStyle = cloth; g.beginPath(); g.moveTo(-40,-100); g.lineTo(-10,-102); g.lineTo(0,-88); g.lineTo(10,-102); g.lineTo(40,-100); g.lineTo(40,-30); g.lineTo(-40,-30); g.closePath(); g.fill();
      g.lineWidth = 2.5; g.beginPath(); g.moveTo(-10,-102); g.lineTo(0,-88); g.lineTo(10,-102); g.stroke();
      if (t === 3) { g.fillStyle = clothD; for (let y = -76; y < -52; y += 10) g.fillRect(-40,y,80,4.5); } }
    g.fillStyle = t === 1 ? cloth : L.belt || '#5b3a1a'; g.fillRect(-40,-52,80,10);
    g.fillStyle = '#f2c14e'; rr(-6,-54,12,13,2); g.fill(); g.lineWidth = 2; g.stroke();
  }
  const vg = g.createLinearGradient(-sw, 0, sw, 0); vg.addColorStop(0, 'rgba(40,15,5,.26)'); vg.addColorStop(0.3, 'rgba(0,0,0,0)'); vg.addColorStop(0.7, 'rgba(255,240,210,.1)'); vg.addColorStop(1, 'rgba(40,15,5,.22)');
  g.fillStyle = vg; g.fillRect(-45,-120,90,90);
  g.restore();
  g.lineWidth = 3; g.stroke(P2);
  if (fem) {
    g.beginPath(); g.moveTo(-17,-45); g.lineTo(17,-45); g.lineTo(24,-26); g.quadraticCurveTo(0,-21,-24,-26); g.closePath(); g.fillStyle = clothD; g.fill(); g.lineWidth = 2.5; g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2; g.beginPath(); for (const x of [-10,-3.5,3.5,10]) { g.moveTo(x,-44); g.lineTo(x*1.35,-24); } g.stroke(); g.strokeStyle = INK;
    rr(-18,-51,36,8,3); g.fillStyle = L.belt || '#5b3a1a'; g.fill(); g.lineWidth = 2.2; g.stroke();
    g.fillStyle = '#f2c14e'; rr(-4.5,-52,9,10,2); g.fill(); g.lineWidth = 2; g.stroke();
  }
  if (D.acc === 5) { g.strokeStyle = '#6b4423'; g.lineWidth = 2; g.beginPath(); g.moveTo(-9,-99); g.quadraticCurveTo(0,-82,9,-99); g.stroke(); g.strokeStyle = INK; g.fillStyle = '#f4ead2'; g.lineWidth = 1.5;
    for (const u of [0.25,0.5,0.75]) { const v = 1 - u, x = v*v*-9 + 2*v*u*0 + u*u*9, y = v*v*-99 + 2*v*u*-82 + u*u*-99; g.beginPath(); g.moveTo(x - 2.4, y); g.lineTo(x, y + 7); g.lineTo(x + 2.4, y); g.closePath(); g.fill(); g.stroke(); } }
  if (fx.potion) { rr(-17,-55,9,13,3); g.fillStyle = '#4fd17a'; g.fill(); g.lineWidth = 2; g.stroke(); rr(-15,-59,5,5,1); g.fillStyle = '#8a5a2b'; g.fill(); g.stroke(); }
  if (fx.bombe) { ell(14,-38,6.5,6.5); g.fillStyle = '#2b2b33'; g.fill(); g.lineWidth = 2; g.stroke(); g.beginPath(); g.moveTo(17,-44); g.quadraticCurveTo(21,-50,25,-48); g.stroke(); g.fillStyle = '#ffd23f'; ell(25,-48,2,2); g.fill(); }
  // bras : poings sur les hanches
  const hb = fx.hercule ? 1.5 + fx.hercule : 0, aw = (fem ? 13 : 18) + hb*2, fr = (fem ? 9.5 : 11.5) + hb*0.6;
  for (const sx of [-1, 1]) {
    const shx = sx*(sw - 3), shy = -93, elx = sx*(sw + 17), ely = -70, hx = sx*(ww + 3), hy = -50;
    cap(shx, shy, elx, ely, aw, skin);
    cap(elx, ely, hx + sx*4, hy - 3, aw - 3, skin);
    if (!fem && D.top !== 1 && D.top !== 2) cap(shx, shy, shx + (elx - shx)*0.35, shy + (ely - shy)*0.35, aw + 2, cloth);
    if (hb) { g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 2; g.beginPath(); g.arc(shx + (elx - shx)*0.55, shy + (ely - shy)*0.55, aw*0.32, -0.6, 0.9); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; }
    const bx = elx + (hx - elx)*0.62, by = ely + (hy - ely)*0.62, ex = elx + (hx - elx)*0.82, ey = ely + (hy - ely)*0.82;
    cap(bx, by, ex, ey, aw - 1, D.wr ? '#6b4423' : cloth);
    if (fx.pyro) for (const [dx, h, p] of [[-fr*0.6,14,0],[0,20,1.3],[fr*0.6,14,2.6]]) flame(hx + dx, hy - fr*0.4, fr*0.42, h + 4*fx.pyro, now*0.014 + s.ph + p + sx);
    ell(hx, hy, fr, fr); g.fillStyle = fx.poings ? '#a8b0ba' : skin; g.fill(); g.stroke();
    g.lineWidth = 1.8; g.strokeStyle = fx.poings ? INK : 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(hx - sx*fr*0.2, hy, fr*0.6, sx > 0 ? Math.PI*0.6 : -Math.PI*0.4, sx > 0 ? Math.PI*1.4 : Math.PI*0.4); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3;
    if (fx.pierre) stone(shx, shy - 2, 4 + fx.pierre, '#9a9387');
  }
  g.restore();
  // tête
  g.save(); g.translate(0, -124 + br*0.6); g.scale(1.18, 1.18);
  if (fem) femHeadF(L, D, skin, skinD); else maleHeadF(L, D, skin, skinD);
  headFxF(fx);
  g.restore();
  fxFront(s, fx, now, true);
  g.restore();
}
function star(x, y, r){
  g.fillStyle = '#ffe66b'; g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, q = i % 2 ? r*0.45 : r; g.lineTo(x + Math.cos(a)*q, y + Math.sin(a)*q); }
  g.closePath(); g.fill(); g.stroke();
}
function drawCircle(c, now){
  const u = c.life/c.max, a = u < 0.2 ? u/0.2 : u > 0.75 ? (1 - u)/0.25 : 1, r = Math.min(c.r, LW*0.3)*(0.7 + 0.3*Math.min(1, u*4)); /* 28/12 : cercle jamais plus large que l'arène */
  g.save(); g.translate(c.x, c.y); g.scale(1, 0.32); g.globalAlpha = a;
  g.strokeStyle = c.c; g.lineWidth = 5; ell(0,0,r,r); g.stroke();
  g.lineWidth = 2.5; ell(0,0,r*0.72,r*0.72); g.stroke();
  g.rotate(now*0.003);
  g.setLineDash([10,8]); ell(0,0,r*0.86,r*0.86); g.stroke(); g.setLineDash([]);
  g.fillStyle = c.c;
  for (let i = 0; i < 6; i++) { const t = i*Math.PI/3; g.save(); g.translate(Math.cos(t)*r*0.86, Math.sin(t)*r*0.86); g.rotate(t); g.fillRect(-5,-5,10,10); g.restore(); }
  const gl = g.createRadialGradient(0,0,0,0,0,r); gl.addColorStop(0, c.c + '66'); gl.addColorStop(1, c.c + '00');
  g.fillStyle = gl; ell(0,0,r,r); g.fill();
  g.restore();
}
// ---------- combattants à l'écran ----------
let fs = [];
// Mêlée : crowd contient les 10 combattants ; fs ne garde que l'attaquant et sa cible de l'action en cours
let crowd = null, crowdNames = ['', ''];
const MSLOT = [[0.06, -30], [0.14, 14], [0.22, -30], [0.30, 14], [0.38, -30]]; // couloir → [position x (fraction), profondeur]
function setCrowd(TA, TB, names){
  crowd = [...TA.map((f, j) => mkCrowd(f, 0, j)), ...TB.map((f, j) => mkCrowd(f, 1, j))]; crowdNames = names; SBF = 0.4;
  fs = [crowd[0], crowd[TA.length]]; waitF = null; layout(); renderBadges();
  try { cv.setAttribute('aria-label', `Mêlée : ${names[0]} contre ${names[1]}`); } catch (_) {}
}
function mkCrowd(f, side, lane){ const s = stateFor(f, side); s.k *= 0.5; s.pets = []; s.side = side; s.lane = lane; s.ko = false; return s; }
/* petites équipes (expédition solo / à deux, 1 ou 2 par camp) : cadrage proche du duel (persos plus grands, loin des bords) et familiers visibles */
let crowdExp = 0; // expédition : cadrage rapproché et familiers visibles jusqu’à 5 par camp
const MSMALL = { k:1.55, k3:1.3, k4:1.2, k5:1.12, s4:[[0.12, 22], [0.22, 6], [0.32, -10], [0.40, -26]], s5:[[0.11, 24], [0.19, 11], [0.27, -2], [0.35, -15], [0.40, -28]], s1:[[0.34, 0]], s2:[[0.37, -16], [0.23, 12]], s3:[[0.4, -24], [0.28, -2], [0.16, 20]] }; /* en escalier : plus on est loin du centre, plus on est au premier plan (dessiné par-dessus) → l'arme tenue vers l'avant passe DEVANT le coéquipier, au lieu d'être cachée par lui */
const crowdSmall = () => crowd && Math.max(crowd.filter(x => !x.side).length, crowd.filter(x => x.side).length) <= (crowdExp ? 5 : 3);
/* FORMATION (19/12) : ton équipe en petits effectifs se range par RÔLE en colonnes : tanks en première ligne (alignés verticalement, centrés), puis DPS au corps à corps, puis DPS à distance, puis mages / soigneurs / soutiens ; chaque colonne est centrée en hauteur */
const FCOL = { tank:0, melee:1, dist:2, pois:2, mage:3, heal:3 };
const formCol = f => { const k = f && f.__xc ? String(f.__xc).split(':')[0] : null; if (k && FCOL[k] != null) return FCOL[k]; const R = typeof xRoleOf === 'function' && f && f.sk ? xRoleOf(f) : null, r = R && R.r; return r === 'tank' ? 0 : r === 'dps' ? 1 : r ? 3 : 1; };
function formPos(n){ const M = {}, mine = crowd.filter(x => !x.side); if (mine.length < 2) return M; const cols = {}; for (const s of mine) (cols[formCol(s.f)] = cols[formCol(s.f)] || []).push(s);
  const used = Object.keys(cols).map(Number).sort((a, b) => a - b), nc = used.length, F = 0.4, B = n >= 5 ? 0.11 : 0.13;
  used.forEach((c, ci) => { const L = cols[c].sort((a, b) => a.lane - b.lane), m = L.length, gap = m > 1 ? Math.min(40, 68/(m - 1)) : 0, fx = nc === 1 ? 0.34 : F - (F - B)*ci/(nc - 1), zig = m === 1 && ci > 0 && nc > 2 ? (ci % 2 ? -17 : 17) : 0; /* colonne d'un seul cogneur derrière les tanks : décalée alternativement vers le haut / le bas pour que les noms ne se recouvrent pas */ L.forEach((s, j) => { M[s.lane] = [fx, -4 + (j - (m - 1)/2)*gap + 4*ci + zig]; }); });
  return M; }
function layoutCrowd(){ const sm = crowdSmall(), n = sm ? Math.max(crowd.filter(x => !x.side).length, crowd.filter(x => x.side).length) : 0, FP = sm ? formPos(n) : {};
  for (const s of crowd) { const [fx, dy] = sm ? (!s.side && FP[s.lane] ? FP[s.lane] : MSMALL['s' + n][s.lane]) : MSLOT[s.lane % 5]; s.home = LW*(s.side ? 1 - fx : fx); s.homeY = GY + dy; s.x = s.px = s.home; s.y = s.homeY;
    if (sm && !s.sm) { s.sm = 1; s.k *= n >= 3 ? MSMALL['k' + n] : MSMALL.k; s.pets = stateFor(s.f, s.side).pets; }
    if (sm) { const pk = n === 1 ? 1 : n === 2 ? 0.8 : n === 3 ? 0.65 : 0.5; let off = (n > 3 ? 34 : 52)*pk; for (const p of s.pets) { p.k = PETK[p.id]*pk; p.y = n === 1 ? s.homeY : n === 2 ? s.homeY + 6 : GY + 34 + 4*(s.lane % 2); /* 3 à 5 par camp : familiers au premier plan, sous les pieds de l'équipe (ils sont dessinés avant les cogneurs) */ off += BIGP.has(p.id) ? 14*pk : 0; p.x = p.hx = p.px = s.x - s.dir*off; off += (BIGP.has(p.id) ? 50 : p.id === 'chat' ? 26 : 32)*pk; } } } }
function crowdHud(){
  const z = Math.max(1, 12/(13*K)), fsz = 11*z, ny = 10 + 16*z;
  HUD_END = ny + 8;
  for (const side of [0, 1]) { const T = crowd.filter(x => x.side === side), up = T.filter(x => !x.ko).length;
    g.textAlign = side ? 'right' : 'left'; g.font = `${Math.round(16*z)}px "Luckiest Guy", Impact, sans-serif`; g.lineWidth = 4; g.strokeStyle = INK;
    const lab = `${crowdNames[side]}  ${'●'.repeat(up)}${'○'.repeat(T.length - up)}`, x = side ? LW - 12 : 12;
    g.strokeText(lab, x, ny); g.fillStyle = side ? '#fff1d6' : '#ffe2a0'; g.fillText(lab, x, ny); }
  g.textAlign = 'center';
  /* 28/12 : noms en équipe : chaque nom prend la 1re ligne (0, 12 ou 24 px au-dessus) où il ne recouvre pas son voisin de gauche (avant : une ligne sur deux, insuffisant quand 3 monstres sont tassés) */
  const NROW = new Map(), nS0 = Math.max(crowd.filter(x => !x.side).length, crowd.filter(x => x.side).length);
  if (innerWidth < 560 && crowdSmall() && nS0 >= 3) { const cut0 = nS0 <= 3 ? 9 : nS0 <= 4 ? 6 : 5; g.font = `800 ${Math.round(fsz*(nS0 <= 3 ? 1.25 : 1.05))}px Nunito, sans-serif`;
    const placed = []; for (const side of [0, 1]) for (const s of crowd.filter(x => x.side === side).sort((u, v) => u.x - v.x)) { const nm0 = s.f.name.length > cut0 ? s.f.name.slice(0, cut0 - 1) + '…' : s.f.name, w0 = g.measureText(nm0).width + 4, top0 = s.y + OY - s.jump - 170*s.k - 12; let r = 0;
      /* 28/12 : on teste le rectangle réel (x, y) : les monstres de tailles différentes ont des barres à des hauteurs différentes */
      while (r < 4 && placed.some(q => Math.abs(q.x - s.x) < (q.w + w0)/2 && Math.abs(q.y - (top0 - 3 - r*12)) < 11)) r++;
      placed.push({ x:s.x, y:top0 - 3 - r*12, w:w0 }); NROW.set(s, r); } }
  const NDRAW = [];
  for (const s of crowd) {
    const top = s.y + OY - s.jump - 170*s.k - 12, w = 46, x = s.x - w/2, h = 6*Math.min(z, 1.4);
    g.globalAlpha = s.ko ? 0.4 : 1;
    g.fillStyle = INK; g.fillRect(x - 1.5, top - 1.5, w + 3, h + 3);
    g.fillStyle = '#3a2a24'; g.fillRect(x, top, w, h);
    const r = clamp(s.shown/s.max, 0, 1); g.fillStyle = r > 0.5 ? '#5fd068' : r > 0.25 ? '#f2b33d' : '#e24b3b'; g.fillRect(x, top, w*r, h);
    if (s.ul && !s.ko) { s.ucs += (s.uc - s.ucs)*0.18; const ur = clamp(s.ucs/100, 0, 1), full = s.uc >= 100, ph = reduce ? 1 : 0.5 + 0.5*Math.sin(performance.now()*0.012), uh = Math.max(3, h*0.55), uy = top + h + 2;
      g.fillStyle = INK; g.fillRect(x - 1.5, uy - 1, w + 3, uh + 2); g.fillStyle = '#3a2a24'; g.fillRect(x, uy, w, uh); g.fillStyle = full ? mix('#ffd23f', '#ffffff', ph*0.6) : '#ffb020'; g.fillRect(x, uy, w*ur, uh);
      if (full) { g.save(); g.globalAlpha = 0.4 + 0.4*ph; g.strokeStyle = '#ffd23f'; g.lineWidth = 2; g.shadowColor = '#ffd23f'; g.shadowBlur = 8; g.strokeRect(x - 1, uy - 1, w + 2, uh + 2); g.restore(); } }
    /* 22/12 : pictogrammes d'états en mêlée : petite pastille sous la barre de vie (brûlure, poison/saignement, gel, filet, étourdissement) */
    if (!s.ko) { const stIc = []; if (s.burn > 0) stIc.push('🔥'); if (s.tox > 0) stIc.push(s.bld ? '🩸' : '☠️'); if (s.frozen) stIc.push('❄️'); if (s.net) stIc.push('🕸️'); if (s.held) stIc.push('⏳'); if (s.stun) stIc.push('💫');
      if (stIc.length) { const fs2 = Math.round(Math.max(10, 10*z)), gp = fs2 + 2, uy2 = top + h + (s.ul ? Math.max(3, h*0.55) + 5 : 3), tw2 = stIc.length*gp + 4, bx = s.x - tw2/2;
        g.save(); g.globalAlpha = 0.92; g.fillStyle = 'rgba(26,15,10,.85)'; g.beginPath(); g.roundRect ? g.roundRect(bx, uy2, tw2, fs2 + 4, 6) : g.rect(bx, uy2, tw2, fs2 + 4); g.fill();
        g.font = `${fs2}px sans-serif`; g.textBaseline = 'middle'; g.fillStyle = '#fff'; stIc.forEach((ic, i) => g.fillText(ic, bx + 2 + gp*(i + 0.5), uy2 + (fs2 + 4)/2 + 1)); g.restore(); } }
    const narrow = innerWidth < 560, num = crowd.filter(x => x.side === s.side).indexOf(s) + 1;
    /* 17/12 : petites équipes (expédition, Traversée : ≤ 5 par camp) = le nom du cogneur au-dessus de lui, plus le numéro */
    const sm = narrow && crowdSmall(), nS = Math.max(crowd.filter(x => !x.side).length, crowd.filter(x => x.side).length), cut = nS <= 3 ? 9 : nS <= 4 ? 6 : 5, nmL = s.f.name.length > cut ? s.f.name.slice(0, cut - 1) + '…' : s.f.name;
    g.font = `800 ${Math.round(sm ? fsz*(nS <= 3 ? 1.25 : 1.05) : narrow ? fsz*1.7 : fsz)}px Nunito, sans-serif`; g.lineWidth = 3; g.strokeStyle = INK;
    const nm = sm ? nmL : narrow ? String(num) : s.f.name.length > 9 ? s.f.name.slice(0, 8) + '…' : s.f.name;
    const nyo = sm && nS >= 3 ? (NROW.get(s) || 0)*12 : 0; /* 4-5 par camp : un nom sur deux monte d'une ligne, ils ne se recouvrent plus */
    if (sm) { const mates = crowd.filter(x => x.side === s.side && x !== s && (NROW.get(x) || 0) === (NROW.get(s) || 0)), dx = mates.length ? Math.min(...mates.map(x => Math.abs(x.x - s.x))) : 999, maxW = Math.max(28, dx*1.9 - 4), tw = g.measureText(nm).width; if (tw > maxW) g.font = g.font.replace(/(\d+)px/, (m, a) => Math.max(8, Math.floor(a*maxW/tw)) + 'px'); } /* 22/12 : le nom tient dans l'écart entre voisins (décalé un sur deux) */
    NDRAW.push({ nm, x:s.x, y:top - 3 - nyo, side:s.side, font:g.font, al:g.globalAlpha });
  }
  /* 28/12 : noms dessinés APRÈS toutes les barres de vie (une barre voisine ne les recouvre plus) */
  for (const d of NDRAW) { g.font = d.font; g.globalAlpha = d.al; g.lineWidth = 3; g.strokeStyle = INK; g.strokeText(d.nm, d.x, d.y); g.fillStyle = d.side ? '#fff1d6' : '#ffe2a0'; g.fillText(d.nm, d.x, d.y); }
  g.globalAlpha = 1; g.textAlign = 'left';
}
function stateFor(f, i){
  const m = maxHp(f), h0 = f.hpNow != null ? Math.max(1, Math.min(m, Math.round(f.hpNow))) : m;
  const fx = skillFx(f);
  return { f, fx, k:f.look.big*1.12*(f.look.fem ? 0.93 : 1.05)*(fx.colosse ? 1.05 + 0.04*fx.colosse : 1)*(fx.immortel ? 1.1 : 1)*(f.__sz || 1), zap:0, ul:ultOwn(f), uc:ultOwn(f) ? (f.ucNow != null ? f.ucNow : UCH.start) : 0, ucs:0, x:0, y:GY, dir:i ? -1 : 1, walk:0, arm:0.35, armB:0.2, lean:0, sq:0, flash:0, jump:0, alpha:1, down:0, ph:rnd()*6,
    weapon:handKit(f)[0], weapon2:handKit(f)[1], hp:h0, max:m, shown:h0, chip:h0, burn:0, tox:0, net:false, frozen:false, stun:false, cheer:false, px:0, moving:false,
    pets:f.sk.filter(isPet).map((uid, j) => { const id = SK[uid].dup || uid; return { id, uid, j, nick:petNick(f, uid) || petNick(f, id), side:i, isPet:true, k:PETK[id], cy:BIGP.has(id) ? 50 : 36, x:0, y:GY, hx:0, px:0, dir:i ? -1 : 1, walk:0, flash:0, sq:0, lean:0, jump:0, bite:0, alpha:1, down:0, dd:0, ph:rnd()*6, hp:petHp(f, uid), max:petHp(f, uid), dead:false }; }) };
}
function setFighters(A, B){ try { G.dark = 0; G.low = [0, 0]; G.hb = 0; } catch (_) {} for (let i = PROJ.length - 1; i >= 0; i--) if (PROJ[i].kind === 'wdrop') PROJ.splice(i, 1);
  if (typeof meleeOn !== 'undefined' && meleeOn) return; /* 17/12 : un idle() tardif ne doit jamais effacer la mêlée en cours (animation coupée, victoire sans mort) */
  crowd = null; SBF = 1;
  if (arguments.length === 1 && A && st.roster.includes(A)) { waitF = A; const sg = waitF ? [waitF.name, waitF.sk.join(','), JSON.stringify(waitF.lv || {}), waitF.lvl, Math.round(LW), Math.round(LH)].join('|') : '', ch = sg !== waitSig; waitSig = sg; if (!arenaFresh) { arenaFresh = true; rollArena(); } else if (ch) buildWait(); }
  try { cv.setAttribute('aria-label', (arguments.length === 1 && A && st.roster.includes(A) ? roomOf(A).n + ' : ' : 'Arène : ') + [...arguments].filter(Boolean).map(f => `${f.name}, niveau ${f.lvl}`).join(' contre ')); } catch (_) {} fs = [A, B].filter(Boolean).map(stateFor); layout(); renderBadges(); renderHeroPills(); }
// ---------- icônes des compétences sous la barre de vie ----------
let W2OFF = 0.75; /* écart d'angle de la seconde arme */
const KORD = ['Arme','Animal','Sort','Technique','Passif','Booster'];
let _pb = null;
const SIDEC = ['#4fb3ff', '#ff6a55']; // couleur des annonces : bleu = côté du joueur, rouge = adversaire
const sideTag = (A, i, what) => A.f.own ? `TON ${what}` : i === 1 ? `${what} ADVERSE` : what;
function pbuffEl(){ if (!_pb) { _pb = document.createElement('div'); _pb.className = 'pbuff'; _pb.hidden = true; _pb.setAttribute('role', 'status'); cv.parentElement.appendChild(_pb); } return _pb; }
const btip = document.createElement('div'); btip.className = 'btip'; btip.hidden = true; cv.parentElement.appendChild(btip);
let btipT = 0;
cv.addEventListener('click', () => { btip.hidden = true; });
/* 16/12 : recharge des sorts SUR leurs icônes (au-dessus de chaque cogneur) : icône assombrie + nombre de tours avant de pouvoir le relancer */
function cdBadges(){ badgeBox.forEach((box, i) => { const s = fs[i], m = new Map((s && !crowd && s.cd) || []); box.querySelectorAll('.badge[data-k]').forEach(bt => { const k = bt.dataset.k, a = SK[k] && SK[k].alias, n = m.get(k) || (a ? m.get(a) : 0) || 0; let c = bt.querySelector('.bcd');
  bt.classList.toggle('bgu', bt.dataset.pre === '1' || !!(s && s.bg && !(s.us && s.us.includes(k)) && (s.bg.includes(k) || (a && s.bg.includes(a))))); bt.classList.toggle('usd', !!(s && s.us && (s.us.includes(k) || (a && s.us.includes(a))))); bt.classList.toggle('cdw', n > 0); if (n > 0) { if (!c) { c = document.createElement('i'); c.className = 'bcd'; c.setAttribute('aria-hidden', 'true'); bt.appendChild(c); } c.textContent = n; bt.dataset.cdn = n; } else { if (c) c.remove(); delete bt.dataset.cdn; } }); }); }
const pcolBox = [0, 1].map(() => { const d = document.createElement('div'); d.className = 'pcol'; d.hidden = true; cv.parentElement.appendChild(d); return d; }); /* 22/12 : colonne des passifs de combat, au bord de l'arène derrière chaque cogneur */
const badgeBox = [0, 1].map(() => { const d = document.createElement('div'); d.className = 'badges'; cv.parentElement.appendChild(d); return d; });
/* 26/12 : en duel, les passifs sortent de l'arène : bandeau sous l'arène (un encadré par camp), pour ne plus couvrir les familiers au sol ni en l'air */
const pStrip = document.createElement('div'); pStrip.className = 'pstrip'; pStrip.hidden = true;
/* 26/12 : panneaux de cartes actives / passifs repliés par défaut en duel ; deux boutons sous l'arène les ouvrent */
const PTOG = { a: true, p: true, s: !(window.innerWidth <= 360) }; /* 01/01 (demande du responsable) : cartes actives, passifs et statistiques AFFICHÉS par défaut en duel (on peut les replier) */
const ptog = document.createElement('div'); ptog.className = 'ptog'; ptog.hidden = true;
ptog.innerHTML = '<button type="button" class="ptb" data-pt="a" aria-expanded="false">🃏 Actives <i>▾</i></button><button type="button" class="ptb" data-pt="p" aria-expanded="false">🛡️ Passifs <i>▾</i></button><button type="button" class="ptb ptbs" data-pt="s" aria-expanded="false" aria-label="Statistiques des cogneurs">📊 <i>▾</i></button>';
ptog.addEventListener('click', ev => { const b = ev.target.closest('.ptb'); if (!b) return; PTOG[b.dataset.pt] = !PTOG[b.dataset.pt]; renderBadges(); if (typeof cdBadges === 'function') cdBadges(); });
function ptogSync(on){ ptog.hidden = !on; if (!on) return; ptog.querySelectorAll('.ptb').forEach(b => { const o = PTOG[b.dataset.pt]; b.classList.toggle('open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); b.querySelector('i').textContent = o ? '▴' : '▾'; }); }
function pDockPlace(){ const v = cv.parentElement; if (!v) return false; if (ptog.parentElement !== v) v.appendChild(ptog); if (pStrip.parentElement !== v) v.appendChild(pStrip); return true; } /* 26/12 : boutons et bandeau de passifs DANS l'arène (le bas de l'écran était hors de vue sur téléphone) */
function pDockSet(pc, i, n){ if (!pDockPlace()) return; if (pc.parentElement !== pStrip) pStrip.insertBefore(pc, i ? null : pStrip.firstChild); pc.classList.add('dock'); pc.style.top = pc.style.left = pc.style.right = ''; pc.style.gridTemplateRows = ''; pc.style.direction = 'ltr'; const halfW = Math.max(120, (pStrip.clientWidth || 360)/2 - 18); const sz = halfW >= 150 ? 22 : 19; pc.style.setProperty('--bs', sz + 'px'); pc.style.justifyContent = i ? 'flex-end' : 'flex-start'; pc.dataset.top = 0; }
function pDockEnd(on){ if (!on) { pcolBox.forEach((pc, i) => { if (pc.parentElement === pStrip) { cv.parentElement.appendChild(pc); } pc.classList.remove('dock'); }); pStrip.hidden = true; ptogSync(false); return; } pDockPlace(); ptogSync(true); pStrip.hidden = pcolBox.every(x => x.hidden); }
/* 27/12 : cadre des cartes actives / passifs qui ÉPOUSE les tuiles (L si la 2e rangée est incomplète) : union des tuiles élargies, tracée en SVG (halo translucide + liseré = union élargie moins union) */
let HUGN = 0;
function hugFrame(el, pad = 4, rad = 8){
  if (!el || el.hidden) return; const E = el.getBoundingClientRect(); let sv = el.querySelector(':scope > svg.hug');
  const R = [...el.children].filter(c => c.tagName !== 'svg' && !c.hidden).map(c => c.getBoundingClientRect()).filter(r => r.width > 0 && r.height > 0);
  if (!R.length || E.width <= 0) { if (sv) sv.remove(); el.classList.remove('hugged'); return; }
  if (!sv) { sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'hug'); sv.setAttribute('aria-hidden', 'true'); el.insertBefore(sv, el.firstChild); }
  el.classList.add('hugged'); const ox = E.left + el.clientLeft, oy = E.top + el.clientTop, id = sv.dataset.m || (sv.dataset.m = 'hg' + (++HUGN)), sw = 1.5;
  const rc = (r, g) => `<rect x="${(r.left - ox - g).toFixed(1)}" y="${(r.top - oy - g).toFixed(1)}" width="${(r.width + 2*g).toFixed(1)}" height="${(r.height + 2*g).toFixed(1)}" rx="${rad + g - pad}"/>`;
  sv.innerHTML = `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-40" y="-40" width="${(E.width + 80).toFixed(0)}" height="${(E.height + 80).toFixed(0)}"><g fill="#fff">${R.map(r => rc(r, pad + sw)).join('')}</g><g fill="#000">${R.map(r => rc(r, pad)).join('')}</g></mask><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#8a5a22"/></linearGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,226,160,.16)"/><stop offset="1" stop-color="rgba(20,12,28,.34)"/></linearGradient></defs><g fill="url(#${id}f)">${R.map(r => rc(r, pad)).join('')}</g><rect x="-40" y="-40" width="${(E.width + 80).toFixed(0)}" height="${(E.height + 80).toFixed(0)}" fill="url(#${id}g)" mask="url(#${id})"/>`;
}
const hugAll = () => { document.querySelectorAll('.badges.pnl, .pcol.dock').forEach(e => hugFrame(e)); };
let hugT = 0; const hugSoon = () => { hugAll(); cancelAnimationFrame(hugT); hugT = requestAnimationFrame(hugAll); };
window.addEventListener('resize', () => requestAnimationFrame(hugAll));
const lvShow = (f, k) => { try { if (isWpn(k) && typeof wmOn === 'function' && wmOn(f) && wmKey(k)) { const M = wmMax(f, k), L = wmLv(f, k); return { L, M, full:L >= M, wp:1 }; } if (CLV.on && typeof clvOk === 'function' && clvOk(k)) { const M = clMax(f, k), L = clOf(f, k); return { L, M, full:L >= M }; } } catch (_) {} return { L:lvOf(f, k), M:3, full:lvFull(f, k), old:1 }; }; /* 02/01 : niveau affiché = niveau RÉEL (maîtrise d'arme de la famille, niveau de carte) et non l'ancien palier 1-3 */
function renderBadges(){
  if (typeof renderHeroPills === 'function') renderHeroPills();
  if (crowd) { badgeBox.forEach(x => { x.hidden = true; }); pcolBox.forEach(x => { x.hidden = true; }); pDockEnd(false); return; }
  const bw = Math.min(230, LW*0.38);
  badgeBox.forEach((box, i) => {
    const s = fs[i];
    if (!s) { box.hidden = true; pcolBox[i].hidden = true; return; } /* 22/12 : la colonne de passifs d'un ancien duel ne reste plus affichée (fiche : « Rage » fantôme) */
    const KO2 = ['Sort', 'Technique', ...KORD.filter(x => x !== 'Sort' && x !== 'Technique')]; let ids = [...new Set(s.f.sk)].filter(k => SK[k]).sort((a, b) => KO2.indexOf(kindShown(a)) - KO2.indexOf(kindShown(b))); /* 16/12 : sorts et techniques d'abord (recharge visible), puis le reste */ if (busy && typeof ACTCAP !== 'undefined' && ACTCAP.on) { const eqs = new Set(actEquipped(s.f)); ids = ids.filter(k => !isAct(k) || eqs.has(k)); } /* 22/12 : en combat, seules les cartes actives ÉQUIPÉES (l'inventaire ne se lance pas) */
    const rest0 = []; if (busy) { const isSp = k => /^(Sort|Technique)$/.test(kindShown(k)), keep = ids.some(isSp) ? isSp : k => kindShown(k) !== 'Arme'; for (let j = ids.length - 1; j >= 0; j--) if (!keep(ids[j])) { const [x] = ids.splice(j, 1); if (kindShown(x) !== 'Arme') rest0.unshift(x); } } /* en combat, jamais les armes (elles se voient en main) */ /* 16/12 : pendant un combat, seuls les sorts et techniques (ceux qui ont une recharge) restent dans la rangée ; le reste passe dans « +N » */
    const colIds = busy ? rest0.filter(k => !isPet(k) && kindShown(k) !== 'Ultime') : []; if (busy) rest0.length = 0; /* passifs → colonne ; familiers/ultime se voient déjà */
    box.hidden = !ids.length && !colIds.length;
    if (busy && fs.length > 1 && !PTOG.a) box.hidden = true; /* duel : cartes actives repliées par défaut */
    let w = fs.length === 1 ? Math.min(LW*0.5, bw*1.4) : busy ? Math.min(LW*0.46, 260) : bw, left = fs.length > 1 ? (i ? LW/2 + 5 : LW/2 - w - 5) : (i ? LW - w - 14 : 14); /* 26/12 : en duel, les cartes des deux camps se rejoignent au centre */
    // une seule rangée : on rétrécit les badges, puis on regroupe le reste dans « +N »
    const W = w*K, gap = 5; let bs = Math.round(clamp(34*K, 24, 40)), fit = Math.floor((W + gap)/(bs + gap));
    const minB = LW*K > 700 ? 30 : 26;
    let rows = 1; if (ids.length > fit) { bs = Math.max(minB, Math.floor((W + gap)/ids.length - gap)); fit = Math.floor((W + gap)/(bs + gap)); if (busy && ids.length > fit) { rows = 2; const per = Math.ceil((ids.length + (rest0.length ? 1 : 0))/2), b0 = Math.round(clamp(34*K, 24, 40)); bs = Math.min(b0, Math.max(22, Math.floor((W + gap)/per - gap))); fit = 2*Math.floor((W + gap)/(bs + gap)); } } /* 22/12 : jusqu'à 2 rangées en combat : toutes les cartes actives (≤ 10) et leur recharge restent visibles */
    const DUELB = fs.length > 1 && busy; /* 26/12 : duel, les deux camps identiques : 2 rangées de 5, même taille, collées au bord (joueur à gauche, adversaire à droite) */
    if (DUELB) { const g5 = 5, bsC = Math.round(clamp(Math.floor(((LW/2 - 24)*K + g5)/5 - g5), 22, 40)); bs = bsC; rows = ids.length > 5 ? 2 : 1; fit = rows*5; w = (5*bsC + 4*g5)/K; left = i ? LW - w - 10 : 10; /* 28/12 : camps séparés, ≥ 28 px d'écart au centre */ }
    const extra = (ids.length > fit - (rest0.length ? 1 : 0) ? ids.splice(fit - 1) : []).concat(rest0);
    const spK = k => /^(Sort|Technique)$/.test(kindShown(k)), gS = k => SPELL1.includes(k); if (busy) ids.sort((x, y) => (gS(y) ? 1 : 0) - (gS(x) ? 1 : 0)); /* 28/12 : deux sacs affichés séparément : sorts puis côté arme (compétences martiales + techniques) */ const nS = ids.filter(gS).length, nW = ids.length - nS, SPLIT = DUELB && nS > 0 && nW > 0 && Math.ceil(nS/5) + Math.ceil(nW/5) <= 3; if (SPLIT) { rows = Math.ceil(nS/5) + Math.ceil(nW/5); fit = rows*5; } box.innerHTML = ids.map((k, j) => { const R = RAR[rarOf(k)]; return `${SPLIT && j && gS(ids[j - 1]) && !gS(k) ? '<i class="bbrk"></i>' : ''}<button type="button" class="badge${busy ? (gS(k) ? ' gs' : ' gw') : ''}${j && spK(ids[j - 1]) && !spK(k) ? ' bgap' : ''}" data-k="${k}" style="--rc:${R.c}" title="${esc(SK[k].n)} (${kindShown(k)}, ${R.n}) : ${esc(SK[k].d)}" aria-label="${esc(SK[k].n)}${hasLv(k) ? (lvFull(s.f, k) ? ', niveau maximum' : ', niveau ' + lvOf(s.f, k)) : ''}"><span class="bic">${ICO[k] || '•'}</span>${(hasLv(k) || isWpn(k)) ? (() => { const z = lvShow(s.f, k); return z.full ? `<i class="blv mx" aria-hidden="true">${bs >= 30 ? 'MAX' : (rows > 1 ? '' : '★') + z.L}</i>` : `<i class="blv" aria-hidden="true">${z.L}</i>`; })() : ''}</button>`; }).join('');
    if (extra.length) box.insertAdjacentHTML('beforeend', `<button type="button" class="badge more" style="--rc:var(--line)" title="${extra.map(k => esc(SK[k].n)).join(', ')}" aria-label="${extra.length} autres compétences">+${extra.length}</button>`);
    box.style.setProperty('--bs', bs + 'px'); box.style.flexWrap = rows > 1 ? 'wrap' : 'nowrap'; box.style.rowGap = rows > 1 ? '9px' : ''; box.classList.toggle('rows2', rows > 1); box.classList.toggle('pnl', DUELB);
    box.style.left = (left*K) + 'px'; box.style.width = (w*K) + 'px'; { const G2 = hudGeom(isOwn(s) && Number.isFinite(s.f.xp), !!s.ul), Gend = DUELB ? Math.max(...fs.map(q => q ? hudGeom(isOwn(q) && Number.isFinite(q.f.xp), !!q.ul).end : 0)) : G2.end; /* 27/12 : en duel les deux encadrés au même niveau (un ultime ou l'XP décale la ligne d'état d'un seul côté) */ box.style.top = (Gend*K + (DUELB ? 9 : 0)) + 'px'; /* 26/12 : l'encadré arrondi (inset −6 px) recouvrait la ligne de statuts */ HUD_END = Math.max(i ? HUD_END : 0, G2.end + bs/K + (rows - 1)*(bs + 11)/K); }
    box.style.justifyContent = DUELB ? (i ? 'flex-end' : 'flex-start') : fs.length > 1 ? (i ? 'flex-start' : 'flex-end') : (i ? 'flex-end' : 'flex-start');
    const mb = box.querySelector('.badge.more');
    if (mb) mb.addEventListener('click', ev => { ev.stopPropagation(); if (!busy) skillsAll(s.f); });
    const bindTip = bt => bt.addEventListener('click', () => {
      const k = bt.dataset.k, v = SK[k];
      if (!btip.hidden && btip.dataset.k === i + ':' + k) { btip.hidden = true; btip.dataset.k = ''; clearTimeout(btipT); return; } /* 16/12 : retoucher l'icône referme l'info-bulle */
      btip.dataset.k = i + ':' + k;
      const R = RAR[rarOf(k)];
      const lv = lvOf(s.f, k);
      btip.innerHTML = `<strong style="color:${v.c}">${ICO[k] || ''} ${esc(v.n)}${(hasLv(k) || isWpn(k)) ? (() => { const z = lvShow(s.f, k); return ` niv. ${z.L}${z.M && !z.old ? '/' + z.M : ''}${z.full ? ' · MAX' : ''}`; })() : ''}</strong> <span class="bt-r" style="color:${R.c}">${kindShown(k)} · ${R.n}</span><br>${isWpn(k) ? wLine(k) + '. ' : ''}${esc(v.d)}${lv > 1 && lvShow(s.f, k).old ? ` <strong>Niveau ${lv} : ${lvText(k, lv)}.</strong>` : ''}`;
      btip.style.top = (box.offsetTop + box.offsetHeight + 6) + 'px';
      btip.hidden = false; clearTimeout(btipT); btipT = setTimeout(() => { btip.hidden = true; }, 6000);
    });
    box.querySelectorAll('.badge:not(.more)').forEach(bindTip);
    { const pc = pcolBox[i]; pc.hidden = !colIds.length || (DUELB && !PTOG.p); if (colIds.length) {
      const sz0 = Math.max(DUELB ? 17 : 22, Math.round(bs*(DUELB ? 0.74 : 0.95))), topPx = (box.hidden ? 0 : Math.max(parseFloat(box.style.top) + rows*bs + (rows - 1)*9 + 10, box.offsetTop + box.offsetHeight + 12));
      /* 26/12 : 2 colonnes de 10 passifs : les icônes rétrécissent (min 15 px) pour que 10 rangées tiennent */
      const avail = cv.clientHeight*0.74 - topPx - 6, rowsN = Math.min(10, Math.max(1, Math.ceil(colIds.length/2))), sz = Math.max(15, Math.min(sz0, Math.floor(avail/rowsN) - 4)), cap = Math.max(2, Math.min(10, Math.floor(avail/(sz + 4))));
      const cap2 = DUELB ? 20 : cap*2;
      const shown = colIds.length > cap2 ? colIds.slice(0, cap2 - 1) : colIds, hid = colIds.slice(shown.length);
      pc.style.setProperty('--bs', sz + 'px'); pc.style.gridTemplateRows = 'repeat(' + Math.min(cap, Math.max(1, Math.ceil((shown.length + (hid.length ? 1 : 0))/2))) + ', auto)'; pc.style.direction = i ? 'rtl' : 'ltr'; pc.classList.toggle('pnl', DUELB); pc.style.top = topPx + 'px'; pc.dataset.top = topPx; pc.style.left = i ? 'auto' : '10px'; pc.style.right = i ? '10px' : 'auto';
      pc.innerHTML = shown.map(k => { const R = RAR[rarOf(k)]; return `<button type="button" class="badge pcb" data-k="${k}" style="--rc:${R.c}" title="${esc(SK[k].n)} (${kindShown(k)}, ${R.n}) : ${esc(SK[k].d)}" aria-label="${esc(SK[k].n)}"><span class="bic">${ICO[k] || '•'}</span></button>`; }).join('') + (hid.length ? `<button type="button" class="badge more pcb" style="--rc:var(--line)" title="${hid.map(k => esc(SK[k].n)).join(', ')}" aria-label="${hid.length} autres passifs">+${hid.length}</button>` : '');
      if (DUELB) pDockSet(pc, i, shown.length); else { if (pc.parentElement === pStrip) cv.parentElement.appendChild(pc); pc.classList.remove('dock'); }
      pc.querySelectorAll('.badge:not(.more)').forEach(bindTip); const pm = pc.querySelector('.badge.more'); if (pm) pm.addEventListener('click', ev => { ev.stopPropagation(); }); } }
  });
  const dockOn = fs.length > 1 && busy; pDockEnd(dockOn);
  if (!dockOn) { const t = Math.max(...pcolBox.filter(x => !x.hidden).map(x => +x.dataset.top || 0), 0) + 4; if (t > 4) pcolBox.forEach(x => { if (!x.hidden) x.style.top = t + 'px'; }); } /* colonnes alignées */
  if (typeof cdBadges === 'function') cdBadges(); /* 28/12 : les classes de sac/recharge survivent à un redessin */
  statPanel(dockOn);
  hugSoon();
}
/* 01/01 (demande du responsable) : ENCART DES STATISTIQUES des deux cogneurs pendant le duel (bouton 📊 de l'arène, replié par défaut) : Vie, Force, Agilité, Vitesse, Magie (échelle ×10 comme la fiche) */
const stpan = document.createElement('div'); stpan.className = 'stpan'; stpan.hidden = true;
function statPanel(on){ const v = cv.parentElement; if (!v) return; if (stpan.parentElement !== v) v.appendChild(stpan); if (!on || !PTOG.s || fs.length < 2) { stpan.hidden = true; return; }
  const col = s => { let e = null; try { e = s && s.f ? eff(s.f) : null; } catch (_) {} if (!e) return '<div class="sc"></div>'; const row = (ic, k) => '<span class="sp s-' + k + '"><i aria-hidden="true">' + ic + '</i><b>' + (k === 'hp' ? Math.round(e.hp) : sdv(k, e[k])) + '</b></span>'; return '<div class="sc"><h4>' + String(s.f.name || '').slice(0, 12) + '</h4><div class="spw">' + row('❤️', 'hp') + (((RACES[raceOf(s.f)] || {}).no || []).includes('str') ? '' : row('💪', 'str')) + row('🐱', 'agi') + row('💨', 'spd') + row('🔮', 'mag') + '</div></div>'; };
  stpan.innerHTML = col(fs[0]) + col(fs[1]); stpan.hidden = false; const place = () => { const ph = pStrip && !pStrip.hidden && PTOG.p ? pStrip.offsetHeight : 0, th = ptog.offsetHeight || 34; stpan.style.bottom = (6 + th + 6 + ph + (ph ? 6 : 0)) + 'px'; }; place(); requestAnimationFrame(place); }
// pastilles d'état de ce cogneur, en haut à droite de l'encart : jetons (ou repos, ou récompense) et tournoi de la semaine
const hpills = document.createElement('div'); hpills.className = 'hpills'; hpills.hidden = true; cv.parentElement.appendChild(hpills);
function renderHeroPills(){
  const b = me(), on = !!b && fs.length === 1 && isOwn(fs[0]) && !crowd && !busy && !tourOn && !tutoOn() && !special;
  if (!on) { hpills.hidden = true; return; }
  const mf = maxF(b), cd = b.fights < mf ? dur(nextMs(b)) : '', cs = cd ? `<span data-cd="${cur}">${cd}</span>` : '';
  const P = b.pending ? ['gift', '🎁', 'Récompense de niveau en attente', 'Récompense de niveau à choisir']
    : !b.fights ? ['rest', `😴 <small>${cs}</small>`, `Au repos : plus de jeton, prochain dans ${cd}`, `Prochain jeton dans ${cd}`]
    : ['ok', `⚔ <b>${b.fights}<span class="mxf">/${mf}</span></b> <small>jetons</small>`, `Jetons : ${b.fights} sur ${mf}${cd ? `, prochain dans ${cd}` : ''}`, cd ? `Prochain jeton dans ${cd}` : 'Jetons au complet'];
  const todo = !b.pending && tourQueueAll().some(q => q[1] === cur), did = !b.pending && !todo && okL(b, 'jour') && tjDone(b);
  hpills.innerHTML = `<button type="button" class="hp ${P[0]}" data-hp="${esc(P[3])}" aria-label="${esc(P[2])}"><span class="hpi">${P[1]}</span></button>`
    + (lootCnt(b) ? `<button type="button" class="hp lt${lootNP(b) ? ' pend' : lootFull(b) ? ' full' : lootWarn(b) ? ' warn' : ''}" data-hp="loot" aria-label="Coffre : ${lootN(b)} objet${lootN(b) > 1 ? 's' : ''} sur ${LOOTCAP}${lootNP(b) ? `. Butin en attente : ${esc(lootNm(b.lp[0]))}. Ouvrir le coffre` : lootWarn(b) ? ' (presque plein)' : ''}"><span class="hpi">📦<b>${lootN(b)}</b>${lootNP(b) ? '<i class="hpw" aria-hidden="true">⏳</i>' : lootWarn(b) ? '<i class="hpw" aria-hidden="true">!</i>' : ''}</span></button>` : '')
    + `<button type="button" class="hp fg" data-hp="forge" aria-label="${st.sh || 0} éclats de forge. Ouvrir la Forge"><span class="hpi">✨<b>${(st.sh || 0) >= 10000 ? Math.round(st.sh/1000) + 'k' : (st.sh || 0) >= 1000 ? (st.sh/1000).toFixed(1).replace('.0', '') + 'k' : (st.sh || 0)}</b></span></button>`
    + (todo || did ? `<button type="button" class="hp tr ${todo ? 'todo' : 'did'}" data-hp="tours" aria-label="Tournoi de la semaine : ${todo ? 'à jouer' : 'déjà joué'}. Ouvrir les tournois"><span class="hpi">🏆${did ? '<i aria-hidden="true">✓</i>' : ''}</span></button>` : '');
  hpills.hidden = false;
}
hpills.addEventListener('click', ev => {
  const t = ev.target.closest('.hp'); if (!t) return; ev.stopPropagation();
  if (t.dataset.hp === 'tours') { if (!busy) openHome('tours'); return; }
  if (t.dataset.hp === 'forge') { const b = me(); if (b && !busy) frgOpen(b, () => { closeOv(); refresh(); }); return; }
  if (t.dataset.hp === 'loot') { const b = me(); if (b && !busy) lootOpen(b, () => { closeOv(); refresh(); }); return; }
  if (!btip.hidden && btip.dataset.k === 'hp:' + t.dataset.hp) { btip.hidden = true; btip.dataset.k = ''; clearTimeout(btipT); return; } btip.dataset.k = 'hp:' + t.dataset.hp; btip.textContent = t.dataset.hp; btip.style.top = (hpills.offsetTop + hpills.offsetHeight + 4) + 'px'; btip.hidden = false; clearTimeout(btipT); btipT = setTimeout(() => { btip.hidden = true; }, 3500);
});
function layout(){
  if (crowd) { layoutCrowd(); return; }
  if (fs.length === 1 && isOwn(fs[0])) { const s = fs[0];
    setKit(s); s.pets.forEach(p => { p.y = GY; p.sq = 0; p.sleep = false; }); }
  fs.forEach((s,i) => {
    s.x = fs.length === 1 ? Math.max(LW*0.5, 14 + Math.min(LW*0.5, Math.min(230, LW*0.38)*1.4) + 70) : (i ? LW*0.73 : LW*0.27); s.px = s.x;
    if (fs.length === 2) { /* 17/12 : duel : les familiers au PREMIER PLAN, au pied du cogneur, alignés le long de son profil : 1er devant lui, 2e devant le 1er, 3e derrière le 1er */
      const DY = [14, 28, 2, 40]; s.pets.forEach((p, j) => { if (W < 360) p.k = PETK[p.id]*0.85; /* 28/12 : écran étroit, familiers plus petits (ils masquaient le cogneur) */ p.x = p.hx = p.px = s.x + s.dir*(BIGP.has(p.id) ? 40 : 34); p.y = Math.min(LH - 6, GY + (DY[j] != null ? DY[j] : 4 + 10*j)); p.hy = p.y; }); dronesPlace(s); return; }
    let off = 58; for (const p of s.pets) { off += BIGP.has(p.id) ? 14 : 0; p.x = p.hx = p.px = s.x - s.dir*off; off += BIGP.has(p.id) ? 50 : p.id === 'chat' ? 26 : 32; }
    dronesPlace(s);
  });
}
/* 19/12 : les DRONES volent : au-dessus de la tête, derrière le cogneur (1er en haut à gauche, 2e au-dessus et un peu plus haut, 3e en haut à droite) */
function dronesPlace(s){ let j = 0; for (const p of s.pets) { p.air = 0; if (!droneKind(p.id) && !isFlier(p.id)) continue;
  const bx = j === 0 ? -44 : j === 1 ? -6 : 38, up = Math.max(0, 132*s.k - 44*p.k + (j === 1 ? 20*s.k : 0)); j++;
  p.x = p.hx = p.px = s.x + s.dir*bx*s.k; p.y = p.hy = GY; p.air = droneKind(p.id) === 'k' ? 18*s.k : droneKind(p.id) === 'w' ? 40*s.k : up + 58*s.k; } /* 19/12 : familiers de robot plus HAUT (drones +84 : au-dessus de la tête, plus superposés, araignée 40, char 18) */ }
const homeX = i => i ? LW*0.73 : LW*0.27;

function updateFighters(dt, now){
  for (const s of (crowd || fs)) for (const p of (s.pets || [])) { const dx = Math.abs(p.x - p.px); if (dx > 0.05 && !p.jump) p.walk += dx*0.16; else p.walk *= 0.85; p.px = p.x; }
  for (const s of (crowd || fs)) {
    if (s.tox > 0 && !s.bld && rnd() < dt*0.02) part({ x:s.x + (rnd()-0.5)*40*s.k, y:s.y - 30 - rnd()*90, vx:(rnd()-0.5)*0.4, vy:-0.6 - rnd()*0.6, size:3 + rnd()*3, max:700, kind:'tox' });
    const dx = Math.abs(s.x - s.px); if (dx > 0.05 && !s.jump) s.walk += dx*0.11; else s.walk *= 0.85; s.px = s.x;
    if (!crowd && !reduce) hpTrack(s);
    if (s.hfx && s.hfx.loss) s.chip = s.shown;
    else { s.shown += (s.hp - s.shown)*Math.min(1, dt*0.02);
      if (s.chip > s.shown) s.chip -= dt*0.03*(s.max/60); else s.chip = s.shown; }
    const q = (reduce ? 0.4 : 1), fx = s.fx || {};
    if (s.burn > 0 && !s.frozen) { if (rnd() < dt*0.05*q) part({ x:s.x + (rnd()-0.5)*44*s.k, y:s.y - 10 - rnd()*100*s.k, vx:(rnd()-0.5)*0.5, vy:-1 - rnd()*1.3, size:4 + rnd()*5, max:380 + rnd()*200, kind:'fire', drag:0.97 });
      if (rnd() < dt*0.012*q) part({ x:s.x + (rnd()-0.5)*30*s.k, y:s.y - 120*s.k - rnd()*30, vx:(rnd()-0.5)*0.4, vy:-0.6 - rnd()*0.5, size:6 + rnd()*6, max:1300, kind:'smoke', drag:0.99 });
      if (rnd() < dt*0.016*q) part({ x:s.x + (rnd()-0.5)*40*s.k, y:s.y - 20 - rnd()*90*s.k, vx:(rnd()-0.5)*1.4, vy:-1.2 - rnd()*1.5, max:900 + rnd()*500, kind:'ember', drag:0.985 }); }
    if (s.tox > 0 && rnd() < dt*0.008*q) part({ x:s.x + (rnd()-0.5)*30*s.k, y:s.y - 40*s.k - rnd()*60*s.k, vx:(rnd()-0.5)*0.3, vy:0.5, size:2.2 + rnd()*1.6, max:1400, kind:'drip', g:0.12, drag:0.99 });
    if (s.frozen && rnd() < dt*0.01*q) part({ x:s.x + (rnd()-0.5)*80*s.k, y:s.y - rnd()*160*s.k, vx:(rnd()-0.5)*0.2, vy:0.15 + rnd()*0.3, size:2 + rnd()*2, max:900, kind:'frost', drag:0.99 });
    if (!s.down && s.alpha > 0.5) {
      if (fx.feu && rnd() < dt*0.005*fx.feu*q) part({ x:s.x + (rnd()-0.5)*60*s.k, y:s.y - 6 - rnd()*14, vx:(rnd()-0.5)*0.8, vy:-1 - rnd()*1.2, max:1000 + rnd()*600, kind:'ember', drag:0.985 });
      if (fx.givre && rnd() < dt*0.004*fx.givre*q) part({ x:s.x + (rnd()-0.5)*90*s.k, y:s.y - 160*s.k - rnd()*30, vx:(rnd()-0.5)*0.3, vy:0.35 + rnd()*0.3, size:1.8 + rnd()*1.6, max:2200, kind:'snow', drag:1 });
      if (fx.eclair && rnd() < dt*0.003*fx.eclair*q) { const a = rnd()*6.28; part({ x:s.x + Math.cos(a)*40*s.k, y:s.y - 80*s.k + Math.sin(a)*60*s.k, vx:(rnd()-0.5)*4, vy:(rnd()-0.5)*4, size:3, max:220, kind:'elec' }); }
      if (fx.poison && rnd() < dt*0.002*fx.poison*q) part({ x:s.x + (rnd()-0.5)*50*s.k, y:s.y - 4, vx:(rnd()-0.5)*0.2, vy:-0.25 - rnd()*0.3, size:3 + rnd()*3, max:1600, kind:'tox', drag:0.995 }); }
  }
}

