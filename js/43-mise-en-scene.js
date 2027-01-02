// ================== MISE EN SCÈNE ==================
const chest = s => s.y - (s.cy ?? 76)*s.k;
const handOf = s => ({ x:s.x + s.dir*46*s.k, y:s.y - 92*s.k });
/* 16/12 : animations des cartes d'expédition (attaques de zone / ciblées, bonus et malus sur chaque cible) */
const XSCOL = { pluie:'#ffb347', traque:'#ffd36b', nova:'#8fdcff', neant:'#c58bff', provoc:'#ff6b6b', defi:'#ff8a5c' };
const XSLB = { out:['⚔️', 'dégâts'], in:['🛡️', 'défense'], spd:['💨', 'vitesse'] };
/* 20/12 : ANIMATIONS DES CARTES DE SOUTIEN — chaque carte a son motif, sa couleur et ses icônes (avant : une seule animation générique, seule la couleur changeait). Motifs : rise (monte), fall (tombe), beam (colonne de lumière), dome (bouclier), streak (traînées de vitesse), slash (entailles), crack (fissure), chain (chaînes), ink (nuée sombre), shock (onde), orbit (runes qui tournent), spark (étincelles) */
const XSAN = {
  soin:{ p:['rise'], gl:['💚', '➕'], c:'#7dff9a', n:9 }, sgroupe:{ p:['rise', 'shock'], gl:['💖', '➕'], c:'#ff9ac8', n:10 }, purif:{ p:['fall', 'orbit'], gl:['🌿', '✨'], c:'#9be8a0', n:9 },
  rappel:{ p:['orbit', 'rise'], gl:['🌀', '⏳'], c:'#b48cff', n:9, fl:'#e6d8ff' },
  danse:{ p:['orbit', 'rise'], gl:['💃', '💨'], c:'#9fe3c8', n:9, sh:0.15 }, ferme:{ p:['dome', 'rise'], gl:['⛓️', '💚'], c:'#b9c6d6', n:8, sh:0.2, fl:'#e8f0ff' }, urgence:{ p:['beam', 'rise'], gl:['➕', '✨'], c:'#ffe27a', n:8, sh:0.25, fl:'#fff3b0' }, ferveur:{ p:['beam', 'orbit'], gl:['🕊️', '✨'], c:'#fff0a8', n:9, fl:'#fff8d0' },
  renouv:{ p:['rise'], gl:['🍃', '🌱'], c:'#6fd06f', n:7, slow:1 }, aura:{ p:['rise', 'shock'], gl:['🌸', '✿'], c:'#ffb3d1', n:10, slow:1 },
  muraille:{ p:['dome', 'crack', 'orbit'], gl:['🧱', '🛡️'], c:'#a9b9cc', e:'🧱', sh:0.3, n:9 }, rempart:{ p:['dome', 'crack'], gl:['🛡️'], c:'#9fb4c8', e:'🛡️', sh:0.25 }, carapace:{ p:['dome'], gl:['🐢'], c:'#c8a96a', e:'🐢' }, egide:{ p:['dome', 'orbit'], gl:['🔰', '✨'], c:'#ffd24a', e:'🔰' },
  protec:{ p:['dome'], gl:['🫧'], c:'#9be0ff', e:'🫧', n:8 }, couvert1:{ p:['dome'], gl:['🪖'], c:'#8fae7a', e:'🪖' }, couvert:{ p:['dome', 'streak'], gl:['🛡️'], c:'#d9b36b', e:'🛡️' },
  barriere:{ p:['dome', 'orbit'], gl:['🔮', '✦'], c:'#b58bff', e:'🔮' },
  chant:{ p:['rise', 'orbit'], gl:['🕊️', '✨'], c:'#fff0b0', n:9 }, beni:{ p:['beam', 'rise'], gl:['✨', '🙏'], c:'#ffd36b', n:7 }, hymne:{ p:['rise', 'orbit'], gl:['🎵', '🎶'], c:'#ffcf6b', n:10 }, hate:{ p:['streak'], gl:['💨'], c:'#bfe9ff', n:9 },
  celer:{ p:['streak', 'rise'], gl:['🪶', '💨'], c:'#e8f6ff', n:9 }, faucon:{ p:['rise', 'shock'], gl:['🦅', '👁️'], c:'#ffe08a', n:5 }, surcharge:{ p:['spark', 'orbit'], gl:['🔋', '⚡'], c:'#ffe85a', n:9 },
  oeilmal:{ p:['ink', 'orbit'], gl:['🧿', '🕯️'], c:'#9a5cff', n:8 }, fleau:{ p:['ink'], gl:['☠️', '💀'], c:'#78c24a', n:8 }, malediction:{ p:['ink', 'orbit'], gl:['🕯️', '👁️'], c:'#a06cff', n:8 }, eclipse:{ p:['ink', 'dome'], gl:['🌑'], c:'#4a3a7a', e:'🌑', n:7, fl:'#1a1030' },
  lenteur:{ p:['fall', 'shock'], gl:['🐌', '💤'], c:'#7fb6ff', n:5, slow:1 }, entrave:{ p:['chain'], gl:['⛓️'], c:'#b0b8c8', n:7 }, piege:{ p:['chain', 'crack'], gl:['🪤', '⛓️'], c:'#c9a36b', n:5 },
  gel:{ p:['crack', 'fall'], gl:['❄️', '🧊'], c:'#bfeaff', n:9 }, balle:{ p:['streak', 'crack'], gl:['🔩', '💥'], c:'#ffd27a', n:5, sh:0.3 }, cassearm:{ p:['crack', 'slash'], gl:['⛏️', '💥'], c:'#ffb36b', n:6, sh:0.35 }, brise:{ p:['crack'], gl:['🔨', '💥'], c:'#ff9a5c', n:6, sh:0.4 }, fissure:{ p:['crack'], gl:['🪓', '🪨'], c:'#d9b06c', n:6, sh:0.4 },
  rompre:{ p:['crack', 'slash'], gl:['💢', '🛡️'], c:'#ff6b8a', n:5, sh:0.3 }, entaille:{ p:['slash'], gl:['🗡️'], c:'#ff6b6b', n:4 }, harcele:{ p:['slash', 'orbit'], gl:['🌀', '🗡️'], c:'#a8d8ff', n:4 },
  rugir:{ p:['shock', 'streak'], gl:['🦁', '💢'], c:'#ff9a3c', n:6, sh:0.5 }, provoc:{ p:['shock'], gl:['📢', '💢'], c:'#ff6b6b', n:5 }, defi:{ p:['shock', 'slash'], gl:['🤺', '⚔️'], c:'#ff8a5c', n:5 }
};
const XSSF = { rise:'heal', beam:'heal', dome:'heal', orbit:'heal', fall:'tox', ink:'tox', crack:'hit', slash:'hit', chain:'hit', shock:'hit', streak:'throw', spark:'bolt' };
async function xsStyle(id, A, tg, foe){ const S = XSAN[id]; if (!S) return false; const gl = i => S.gl[i % S.gl.length], n = S.n || 8;
  try { sfx(XSSF[S.p[0]] || (foe ? 'tox' : 'heal')); } catch (_) {} if (S.fl) screenFlash(S.fl, 0.28); if (S.sh) shake(S.sh);
  tg.forEach((T, j) => { const x = T.x, y = chest(T), k = T.k; T.flash = 0.45; tween(T, { flash:0 }, 380);
    for (const pt of S.p) {
      if (pt === 'rise') { for (let i = 0; i < n; i++) part({ x:x + (rnd() - 0.5)*54*k, y:y + 50*k + rnd()*30, vx:(rnd() - 0.5)*0.5, vy:-(S.slow ? 0.8 : 1.5) - rnd()*0.9, g:-0.004, drag:0.99, size:6 + rnd()*3, max:(S.slow ? 1500 : 1000)*(0.7 + rnd()*0.5), kind:'glyph', t:gl(i) }); ring(x, y, 62*k, S.c, 4, 480); }
      else if (pt === 'fall') { for (let i = 0; i < n; i++) part({ x:x + (rnd() - 0.5)*70*k, y:y - 150*k - rnd()*50, vx:(rnd() - 0.5)*0.6, vy:S.slow ? 0.7 : 1.5 + rnd(), g:0.01, drag:0.995, size:6 + rnd()*3, max:1100, kind:'glyph', t:gl(i) }); ring(x, y + 30*k, 54*k, S.c, 3, 420); }
      else if (pt === 'beam') { for (let i = 0; i < 16; i++) part({ x:x + (rnd() - 0.5)*16, y:y - 330 + i*22, vx:0, vy:0.2, drag:1, size:5 + rnd()*3, max:520 + i*20, kind:'glyph', t:gl(i), a:0.9 }); ring(x, y + 40*k, 70*k, S.c, 6, 520); burst(x, y, 14, 'heal', 2.5, 4, { up:1.4, max:700, jx:30, jy:30 }); }
      else if (pt === 'dome') { for (let q = 0; q < 3; q++) ring(x, y, (46 + q*16)*k, q === 1 ? '#ffffff' : S.c, 6 - q*1.5, 520 + q*130); if (S.e) text(x, y - 96*k, S.e, S.c, 34, 1000); for (let i = 0; i < 8; i++) part({ x:x + Math.cos(i*0.785)*50*k, y:y + Math.sin(i*0.785)*60*k, vx:0, vy:-0.2, drag:1, size:5, max:700, kind:'glyph', t:gl(i), a:0.8 }); }
      else if (pt === 'streak') { for (let i = 0; i < n; i++) part({ x:x - A.dir*40*k, y:y + (rnd() - 0.5)*100*k, vx:A.dir*(5 + rnd()*4), vy:0, drag:0.96, size:6 + rnd()*3, max:520, kind:'glyph', t:gl(i) }); burst(x, y, 10, 'spark', 7, 3, { ang:A.dir > 0 ? 0 : Math.PI, spread:0.4, max:300 }); }
      else if (pt === 'slash') { for (let q = 0; q < 3; q++) burst(x + (q - 1)*16*k, y + (q - 1)*14*k, 8, 'spark', 8, 3.4, { ang:Math.PI*(q % 2 ? 0.2 : 0.8), spread:0.25, max:320 }); ring(x, y, 50*k, S.c, 3, 280); text(x, y - 80*k, gl(0), S.c, 28, 700); }
      else if (pt === 'crack') { burst(x, y + 54*k, 16, 'dust', 4, 6, { ang:-Math.PI/2, spread:3, max:520 }); burst(x, y, 12, 'shard', 5, 4, { max:600 }); for (let i = 0; i < 5; i++) part({ x:x + (i - 2)*14*k, y:y + 56*k, vx:0, vy:-1 - rnd(), g:0.04, size:5, max:600, kind:'glyph', t:gl(i) }); ring(x, y + 56*k, 70*k, S.c, 5, 420); }
      else if (pt === 'chain') { for (let i = 0; i < 6; i++) part({ x:x + (rnd() - 0.5)*30*k, y:y - 200 + i*18, vy:2.5, g:0.03, drag:1, size:7, max:520, kind:'glyph', t:gl(0) }); ring(x, y, 48*k, S.c, 4, 360); ring(x, y, 34*k, '#ffffff', 2, 300); }
      else if (pt === 'ink') { burst(x, y + 10, 18, 'smoke', 3, 7, { up:0.4, max:800 }); for (let i = 0; i < n; i++) part({ x:x + (rnd() - 0.5)*80*k, y:y - 180*k - rnd()*60, vx:(rnd() - 0.5)*0.8, vy:1.2 + rnd(), g:0.012, size:6 + rnd()*3, max:1100, kind:'glyph', t:gl(i) }); ring(x, y, 58*k, S.c, 4, 520); }
      else if (pt === 'shock') { for (let q = 0; q < 3; q++) ring(x, y + 30*k, (70 + q*38)*k, q ? '#ffffff' : S.c, 7 - q*2, 480 + q*140); if (j === 0) ring(A.x, chest(A), 90, S.c, 6, 520); }
      else if (pt === 'orbit') { for (let i = 0; i < 6; i++) { const a0 = i*1.047; part({ x:x + Math.cos(a0)*52*k, y:y + Math.sin(a0)*60*k, vx:-Math.sin(a0)*2.2, vy:Math.cos(a0)*2.2*0.9, drag:0.985, size:5.5, max:900, kind:'glyph', t:gl(i + 1) }); } }
      else if (pt === 'spark') { burst(x, y, 24, 'elec', 7, 4, { max:520 }); BOLTS.push({ x, y, life:0, max:300 }); }
    }
    text(x, y - (88 + (j % 2)*22)*k, tg.length > 2 ? S.gl[0] : S.gl[0] + ' ' + (XSUP[id] ? XSUP[id].n : ''), S.c, tg.length > 2 ? 22 : 15, 1100); });
  await wait(620); return true; }
/* 20/12 : attaques de soutien de classe, une animation chacune (Séisme, Coup fatal, Charge, Tir précis, Volée, Foudre en chaîne, Drain d’âme, Miasme) */
async function xsAtk(e, A, tg, col){ const id = e.id, hd = handOf(A);
  if (id === 'seisme') { try { sfx('rock'); } catch (_) { try { sfx('hit'); } catch (_) {} } tween(A, { y:A.y - 0 }, 10); shake(0.9); for (let q = 0; q < 3; q++) ring(A.x, A.y, 160 + q*140, q ? '#e8d3a8' : col, 9 - q*2, 600 + q*140); await wait(260); for (const T of tg) { burst(T.x, T.y - 4, 20, 'dust', 6, 8, { ang:-Math.PI/2, spread:2.6, max:700 }); burst(T.x, T.y, 10, 'shard', 5, 5, { max:700 }); ring(T.x, T.y, 80*T.k, '#c8a46a', 6, 480); } screenFlash('#c8a46a', 0.18); await wait(120); }
  else if (id === 'coupfatal') { const T = tg[0]; await tween(A, { arm:-2.6, lean:-0.3 }, 200); try { sfx('crit'); } catch (_) {} for (const sg of [1, -1]) for (let i = 0; i < 7; i++) burst(T.x + (i - 3)*13, chest(T) + sg*(i - 3)*13, 5, 'spark', 8, 4, { ang:sg > 0 ? Math.PI*0.25 : Math.PI*0.75, spread:0.2, max:360 }); screenFlash('#ffffff', 0.4); text(T.x, chest(T) - 110*T.k, '✖', '#ff4a4a', 54, 800); shake(0.9); await tween(A, { arm:0.35, lean:0 }, 200); }
  else if (id === 'charge') { const T = tg[0], x0 = A.x; await tween(A, { x:T.x - A.dir*52 }, 240, 'in'); burst(x0, A.y, 10, 'dust', 5, 6, { max:500 }); ring(T.x, chest(T), 70, col, 6, 360); shake(0.7); await tween(A, { x:x0 }, 320, 'io'); }
  else if (id === 'precis' || id === 'balle' || id === 'volee' || id === 'tirmulti') { const n = id === 'volee' ? 5 : id === 'tirmulti' ? tg.length*2 : 1, T = tg[0]; try { sfx('throw'); } catch (_) {}
    for (let q = 0; q < n; q++) { const T2 = tg[q % tg.length], p = { kind:'arrow', x:hd.x, y:hd.y - q*3, dir:A.dir, ang:Math.atan2(chest(T2) - hd.y, Math.abs(T2.x - hd.x) || 1), fx:'spark' }; PROJ.push(p); tween(p, { x:T2.x, y:chest(T2) + (q - 2)*6 }, 300 + q*30, 'out').then(() => { PROJ.splice(PROJ.indexOf(p), 1); burst(p.x, p.y, 4, 'spark', 4, 3, { max:260 }); }); await wait(id === 'volee' || id === 'tirmulti' ? 90 : 0); }
    if (id === 'precis' || id === 'balle') { ring(T.x, chest(T), 40, '#ffe08a', 3, 400); ring(T.x, chest(T), 22, '#ff5a5a', 3, 400); text(T.x, chest(T) - 90*T.k, '🎯', '#ffe08a', 34, 700); } await wait(360); }
  else if (id === 'foudre') { try { sfx('bolt'); } catch (_) {} if (!(FLSH.f++ % 3)) screenFlash('#fff3a0', 0.25); /* 31/12 : l'éclair plein écran 1 fois sur 3 seulement (répétitif) */ let prev = { x:hd.x, y:hd.y }; for (const T of tg) { const c = chest(T); for (let q = 0; q <= 14; q++) { const u = q/14; burst(prev.x + (T.x - prev.x)*u + (rnd() - 0.5)*18, prev.y + (c - prev.y)*u + (rnd() - 0.5)*22, 2, 'elec', 4, 3, { max:260 }); } BOLTS.push({ x:T.x, y:c, life:0, max:320 }); ring(T.x, c, 60*T.k, '#ffe85a', 4, 340); prev = { x:T.x, y:c }; await wait(140); } }
  else if (id === 'drain') { try { sfx('tox'); } catch (_) {} for (const T of tg) { const c = chest(T); for (let q = 0; q < 10; q++) { const dx = A.x - T.x, dy = chest(A) - c; part({ x:T.x + (rnd() - 0.5)*30, y:c + (rnd() - 0.5)*40, vx:dx/700*(2 + rnd()), vy:dy/700*(2 + rnd()), drag:1, size:6 + rnd()*3, max:700 + rnd()*200, kind:'glyph', t:q % 3 ? '🩸' : '👻' }); } ring(T.x, c, 64*T.k, '#c58bff', 4, 420); } await wait(700); burst(A.x, chest(A), 14, 'heal', 2.5, 4, { up:1, max:700 }); ring(A.x, chest(A), 70, '#7be08a', 5, 450); }
  else if (id === 'givrept') { try { sfx('ice'); } catch (_) {} for (const T of tg) { const c = chest(T); burst(T.x, c, 24, 'ice', 2.8, 6, { up:1, max:1000, jx:30, jy:30 }); for (let q = 0; q < 5; q++) part({ x:T.x + (rnd() - 0.5)*60, y:c - 110 - rnd()*40, vy:1.4, g:0.01, size:7, max:900, kind:'glyph', t:q % 2 ? '❄️' : '🧊' }); ring(T.x, c, 72*T.k, '#9fe3ff', 5, 520); } await wait(500); }
  else if (id === 'fiole') { try { sfx('tox'); } catch (_) {} for (const T of tg) { const c = chest(T); burst(T.x, c, 20, 'tox', 2.4, 6, { up:1.1, max:900, jx:30, jy:30 }); for (let q = 0; q < 4; q++) part({ x:T.x + (rnd() - 0.5)*54, y:c - 120 - rnd()*30, vy:1.4, g:0.02, size:8, max:800, kind:'glyph', t:q % 2 ? '⚗️' : '💚' }); ring(T.x, c, 64*T.k, '#9be26a', 5, 480); } await wait(480); }
  else if (id === 'morsure') { try { sfx('tox'); } catch (_) {} for (const T of tg) { const c = chest(T); burst(T.x, c, 22, 'tox', 2.6, 7, { up:0.6, max:1000, jx:34, jy:34 }); for (let q = 0; q < 4; q++) part({ x:T.x + (rnd() - 0.5)*60, y:c - 110 - rnd()*40, vy:1.2, g:0.01, size:7, max:900, kind:'glyph', t:q % 2 ? '☠️' : '🐍' }); ring(T.x, c, 70*T.k, '#7fcf3a', 5, 520); } await wait(500); }
  else if (id === 'machoires') { try { sfx('hit'); } catch (_) {} for (const T of tg) { for (let q = 0; q < 3; q++) part({ x:T.x + (q - 1)*22, y:T.y - 150, vy:3.2, g:0.08, size:13, max:560, kind:'glyph', t:'🪤' }); } await wait(300); for (const T of tg) { burst(T.x, T.y - 4, 16, 'dust', 5, 6, { ang:-Math.PI/2, spread:2.2, max:520 }); burst(T.x, T.y, 8, 'shard', 4, 4, { max:520 }); ring(T.x, T.y, 70*T.k, col, 6, 420); } shake(0.4); await wait(360); }
  else if (id === 'furie') { try { sfx('hit'); } catch (_) {} for (const T of tg) { const c = chest(T); burst(T.x, c, 26, 'blood', 3, 7, { up:0.8, max:800, jx:32, jy:30 }); for (let q = 0; q < 4; q++) part({ x:T.x + (rnd() - 0.5)*56, y:c - 120, vy:2.2, g:0.04, size:9, max:600, kind:'glyph', t:q % 2 ? '🩸' : '💢' }); ring(T.x, c, 76*T.k, '#e0363c', 6, 440); } await wait(440); }
  else if (id === 'estocade') { try { sfx('hit'); } catch (_) {} for (const T of tg) { const c = chest(T); burst(T.x, c, 18, 'shard', 3, 6, { up:0.6, max:700, jx:30, jy:26 }); part({ x:T.x, y:c, vx:0, vy:0, size:46, max:260, kind:'glyph', t:'✖️' }); ring(T.x, c, 60*T.k, '#e6f1ff', 4, 360); } await wait(380); }
  else if (id === 'eclatv') { try { sfx('heal'); } catch (_) {} for (const T of tg) { const c = chest(T); burst(T.x, c, 26, 'spark', 3, 7, { up:0.9, max:700, jx:34, jy:30 }); for (let q = 0; q < 4; q++) part({ x:T.x + (rnd() - 0.5)*60, y:c - 150, vy:3.4, g:0.05, size:9, max:420, kind:'glyph', t:'🔆' }); ring(T.x, c, 84*T.k, '#fff3a8', 6, 420); } await wait(420); }
  else if (id === 'lumiere') { try { sfx('heal'); } catch (_) {} for (const T of tg) { const c = chest(T); burst(T.x, c, 22, 'spark', 2.6, 6, { up:1.4, max:900, jx:30, jy:34 }); for (let q = 0; q < 5; q++) part({ x:T.x + (rnd() - 0.5)*50, y:c - 130 - rnd()*40, vy:1.6, g:0.01, size:7, max:800, kind:'glyph', t:q % 2 ? '☀️' : '✨' }); ring(T.x, c, 70*T.k, '#ffe27a', 5, 480); } await wait(480); }
  else if (id === 'braise' || id === 'brasier' || id === 'detonation') { try { sfx('fire'); } catch (_) {} for (const T of tg) { const c = chest(T); burst(T.x, c, 26, 'fire', 2.8, 7, { up:1.2, max:1000, jx:36, jy:30 }); burst(T.x, c + 10, 10, 'smoke', 2, 8, { max:900 }); for (let q = 0; q < 5; q++) part({ x:T.x + (rnd() - 0.5)*60, y:c - 100 - rnd()*40, vy:1.4, g:0.01, size:7, max:900, kind:'glyph', t:q % 2 ? '🔥' : '🌋' }); ring(T.x, c, 74*T.k, '#ff7a2f', 5, 520); } await wait(500); }
  else if (id === 'miasme') { try { sfx('tox'); } catch (_) {} for (const T of tg) { burst(T.x, chest(T), 22, 'tox', 2.6, 7, { up:0.5, max:1000, jx:40, jy:40 }); burst(T.x, chest(T) + 10, 10, 'smoke', 2, 8, { max:900 }); for (let q = 0; q < 4; q++) part({ x:T.x + (rnd() - 0.5)*60, y:chest(T) - 120 - rnd()*40, vy:1.2, g:0.01, size:6, max:900, kind:'glyph', t:'☣️' }); ring(T.x, chest(T), 70*T.k, '#7fcf3a', 5, 520); } await wait(500); }
}
async function xsPlay(e){
  const C = crowd, A = C[e.a], v = XSUP[e.id] || {}, atk = e.k === 'xatk', foe = atk || v.b === 'malus' || e.id === 'provoc' || e.id === 'defi';
  const col = XSCOL[e.id] || (foe ? '#ff7a7a' : '#7be08a'), tg = (atk ? e.hits.map(h => h[0]) : e.tg || []).map(i => C[i]).filter(Boolean);
  if (!A || !tg.length) return;
  // incantation : nom de la carte au-dessus du lanceur, cercle et étincelles
  text(A.x, chest(A) - 100*A.k, `${v.ic || ''} ${v.n || ''}`, col, 19, 1300); ring(A.x, chest(A), 80, col, 5, 450); burst(A.x, chest(A), 18, 'spark', 5, 4, { max:500 });
  A.flash = 0.7; tween(A, { flash:0 }, 320); tween(A, { arm:-2.2 }, 140).then(() => tween(A, { arm:0.35 }, 260)); await wait(280);
  if (atk) {
    const dm = new Map(e.hits);
    if (e.id === 'pluie') { // une volée de flèches tombe du ciel sur CHAQUE adversaire
      try { sfx('throw'); } catch (_) {} const fl = [];
      tg.forEach((T, j) => { for (let q = 0; q < 4; q++) { const p = { kind:'arrow', x:T.x + (q - 1.5)*16*T.k, y:chest(T) - 360 - q*40 - j*20, dir:A.dir, ang:Math.PI/2, fx:'spark' }; PROJ.push(p); fl.push(tween(p, { y:chest(T) - 10 + q*6 }, 380 + q*70 + j*40, 'in').then(() => { PROJ.splice(PROJ.indexOf(p), 1); burst(p.x, p.y, 6, 'dust', 3, 4, { max:300 }); })); } });
      await Promise.all(fl);
    } else if (e.id === 'nova') { // onde d'énergie qui part du lanceur et balaie tout le camp adverse
      try { sfx('bolt'); } catch (_) {} if (!(FLSH.f++ % 3)) screenFlash('#8fdcff', 0.3); shake(0.4);
      for (let q = 0; q < 3; q++) ring(A.x, chest(A), 520 + q*90, q ? '#ffffff' : col, 10 - q*3, 650 + q*120);
      burst(A.x, chest(A), 40, 'elec', 9, 4, { max:700 }); await wait(300);
      for (const T of tg) { BOLTS.push({ x:T.x, y:chest(T), life:0, max:320 }); burst(T.x, chest(T), 16, 'elec', 5, 4, { max:500 }); }
    } else if (['seisme', 'coupfatal', 'charge', 'precis', 'balle', 'volee', 'tirmulti', 'foudre', 'drain', 'miasme', 'braise', 'brasier', 'detonation', 'givrept', 'morsure', 'lumiere', 'eclatv', 'estocade', 'fiole', 'furie', 'machoires'].includes(e.id)) { await xsAtk(e, A, tg, col); /* animation propre */
    } else { // tir ciblé : flèche (traqueur) ou orbe du néant, du lanceur à la cible, où qu'elle soit
      const T = tg[0], hd = handOf(A), arrow = e.id === 'traque', p = arrow ? { kind:'arrow', x:hd.x, y:hd.y, dir:A.dir, ang:0, fx:'spark' } : { kind:'shot', st:'orb', c:col, pk:'elec', x:hd.x, y:hd.y, dir:A.dir };
      try { sfx(arrow ? 'throw' : 'bolt'); } catch (_) {} PROJ.push(p);
      if (arrow) p.ang = Math.atan2(chest(T) - hd.y, Math.abs(T.x - hd.x) || 1);
      await tween(p, { x:T.x, y:chest(T) }, Math.min(520, 160 + Math.abs(T.x - hd.x)*0.9), arrow ? 'out' : 'io'); PROJ.splice(PROJ.indexOf(p), 1);
      if (!arrow) { screenFlash('#c58bff', 0.22); burst(T.x, chest(T), 26, 'smoke', 4, 7, { max:600 }); }
      ring(T.x, chest(T), 90, col, 6, 420);
    }
    for (const T of tg) { const n = dm.get(C.indexOf(T)) || 0; if (n) { impact(T, A.dir, n, false, col); try { sfx('hit'); } catch (_) {} } }
    await wait(520);
  } else { // bonus / malus / provocation : effet visible sur chaque cible
    if (await xsStyle(e.id, A, tg, foe)) return; /* animation propre à la carte (XSAN) */
    try { sfx(foe ? 'tox' : 'heal'); } catch (_) {} const lb = XSLB[v.fx], up = (v.sg || 0) > 0;
    const tag = e.id === 'provoc' || e.id === 'defi' ? `${v.ic} vise ${A.f ? A.f.name : ''}` : lb ? `${lb[0]} ${(v.fx === 'in' ? !up : up) ? '▲' : '▼'} ${lb[1]}` : v.ic || '';
    if (tg.length > 2) text(A.x, chest(A) - 128*A.k, tag, col, 15, 1200); // plusieurs cibles : l'effet une seule fois, une icône par cible (pas de textes empilés)
    tg.forEach((T, j) => { ring(T.x, chest(T), 70, col, 5, 520); burst(T.x, chest(T) + 20*T.k, 16, foe ? 'smoke' : 'heal', 3, 5, { up:foe ? 0.2 : 1, max:700 }); text(T.x, chest(T) - (78 + (j % 2)*24)*T.k, tg.length > 2 ? (foe ? '▼' : '▲') + (v.ic || '') : tag, col, tg.length > 2 ? 18 : 15, 1100); T.flash = 0.5; tween(T, { flash:0 }, 300); });
    await wait(560);
  }
}
function impact(D, dir, dmg, crit, color = '#ffffff'){
  D.flash = 1; tween(D, { flash:0 }, 240);
  const x0 = D.x; D.sq = 0.12; D.lean = -0.5;
  tween(D, { x:x0 + dir*(crit ? 22 : 12), sq:0, lean:0 }, 90).then(() => tween(D, { x:x0 }, 200, 'io'));
  burst(D.x - dir*10, chest(D), crit ? 26 : 14, 'spark', crit ? 8 : 6, 4, { ang:dir > 0 ? 0 : Math.PI, spread:2.2, max:300 });
  ring(D.x - dir*10, chest(D), crit ? 70 : 44, color, 5, 300);
  const hurtMe = fs.length > 1 && isOwn(D.isPet ? fs[D.side] : D);
  text(D.x, chest(D) - 60, crit ? dmg + ' !' : String(dmg), crit ? '#ffe66b' : hurtMe ? '#ff8a6a' : '#ffffff', crit ? 40 : 26, crit ? 1100 : 900, crit ? { pop:2.2, ink:'#8a4a00' } : {});
  if (crit) { text(D.x, chest(D) - 94, 'Critique !', '#ff7a2f', 19, 1000); screenFlash('#ffffff', 0.25); }
  sfx(crit ? 'crit' : 'hit');
  shake(crit ? 0.6 : 0.36); stop(crit ? 140 : 75); if (crit) slowmo(260, 0.45);
}
function healFx(s, v){ if (!v) return; burst(s.x, chest(s), 14, 'heal', 1.5, 4, { up:1.2, max:800, jx:30, jy:50 }); text(s.x - s.dir*26, chest(s) - 40, '♥ +' + v, '#7dff9a', 24, 1100, { pop:1.25, drift:60, ink:'#1c5a2e' }); }
/* 20/12 : mort d'un familier. Animal : petit bond puis il s'affale sur le flanc (il reste au sol). Drone : court-circuit (étincelles, clignotement), explosion pour les drones d'attaque, chute, rebond, épave fumante. Créatures de race : flamme qui s'éteint, goutte qui s'étale, volant qui tombe sur le dos, marcheur qui s'affaisse. */
async function petDie(p){
  p.dead = true; const k = p.k || 1, dk = droneKind(p.id), cf = creatureForm(p.id), fly = !!(cf && FLYF[cf]);
  sfx('hit'); text(p.x, chest(p) - 40, 'K.O.', '#ff9a8a', 20);
  try {
    if (dk) {
      const at = () => ({ x:p.x, y:p.y - ((p.air || 0) + (dk === 'k' ? 20 : 44)*k)*(1 - (p.dd || 0)) - 8*k });
      for (let i = 0; i < 6; i++) { p.flash = i % 2 ? 0 : 0.9; const c = at(); burst(c.x, c.y, 5, 'spark', 5, 3, { max:260 }); if (i % 2 === 0) burst(c.x, c.y, 3, 'elec', 4, 3, { max:240 }); await wait(75); }
      p.flash = 0;
      if (dk === 'a' || dk === 'b') { const c = at(); sfx('bomb'); burst(c.x, c.y, 18, 'fire', 6, 6, { max:420 }); burst(c.x, c.y, 10, 'smoke', 2, 8, { max:800, up:0.6 }); ring(c.x, c.y, 54*k, '#ffb347', 5, 320); shake(0.3); }
      else { const c = at(); burst(c.x, c.y, 8, 'smoke', 2, 7, { max:800, up:0.6 }); ring(c.x, c.y, 34*k, '#4be3ff', 4, 260); }
      await tween(p, { dd:1 }, 440, 'in'); sfx('hit'); shake(0.2);
      burst(p.x, p.y - 4, 10, 'dust', 3, 6, { up:0.5, max:520 }); burst(p.x, p.y - 8*k, 6, 'spark', 4, 3, { max:260, up:0.8 });
      tween(p, { jump:12 }, 110, 'out').then(() => tween(p, { jump:0 }, 140, 'in'));
      await anim(3500, () => { if (rnd() < 0.2) part({ x:p.x + (rnd()-0.5)*14*k, y:p.y - 12*k, vx:(rnd()-0.5)*0.3, vy:-0.5 - rnd()*0.5, size:6 + rnd()*5, max:900, kind:'smoke' }); if (rnd() < 0.035) burst(p.x, p.y - 12*k, 3, 'spark', 3, 2, { max:200 }); });
    } else if (cf === 'flame') {
      burst(p.x, p.y - 20*k, 12, 'smoke', 2, 7, { max:800, up:0.8 }); await tween(p, { dd:1 }, 600, 'out'); await anim(2500, () => { if (rnd() < 0.12) part({ x:p.x, y:p.y - 8*k, vx:(rnd()-0.5)*0.2, vy:-0.4 - rnd()*0.4, size:5 + rnd()*4, max:800, kind:'smoke' }); });
    } else if (cf === 'drop') {
      burst(p.x, p.y - 12*k, 14, 'frost', 4, 4, { max:420 }); ring(p.x, p.y - 4, 40*k, '#5ab4ff', 4, 300); await tween(p, { dd:1 }, 380, 'out');
    } else if (fly) {
      burst(p.x, p.y - 40*k, 8, 'dust', 2, 5, { max:400 }); await tween(p, { dd:1 }, 460, 'in'); sfx('hit'); burst(p.x, p.y - 4, 10, 'dust', 3, 6, { up:0.5, max:520 }); tween(p, { jump:9 }, 100, 'out').then(() => tween(p, { jump:0 }, 120, 'in'));
    } else {
      burst(p.x, p.y - 10, 12, 'dust', 3, 6, { up:0.6, max:560 });
      tween(p, { jump:16 }, 140, 'out').then(() => tween(p, { jump:0 }, 200, 'in')); await tween(p, { dd:1 }, 420, 'io'); burst(p.x, p.y - 4, 10, 'dust', 3, 6, { up:0.3, max:560 }); shake(0.12);
    }
  } catch (_) { p.dd = 1; }
}
function setHp(e){
  if (typeof cdBadges === 'function') queueMicrotask(cdBadges);
  fs.forEach((s,i) => {
    s.hp = e.hp[i]; s.armr = e.arm ? e.arm[i] : 0; /* 31/12 : l'ARMURE n'écrase plus l'angle du bras (s.arm) : les bras revenaient dans le dos après chaque événement */ s.thp = e.thp ? e.thp[i] : 0; if (e.rbq) s.rbq = e.rbq[i] >= 0 ? e.rbq[i] : null; if (e.osq) s.osq = e.osq[i] >= 0 ? e.osq[i] : null; if (e.elk) s.elk = e.elk[i]; if (e.orq) s.orq = e.orq[i] >= 0 ? e.orq[i] : null; if (e.uc && e.uc[i] >= 0) s.uc = e.uc[i];
    if (e.fxs && e.fxs[i]) { s.awall = e.fxs[i][0]; s.afury = e.fxs[i][1]; } s.cd = (e.cd && e.cd[i] && e.cd[i].length) ? e.cd[i] : null; s.us = (e.us && e.us[i] && e.us[i].length) ? e.us[i] : null; s.bg = (e.bg && e.bg[i] && e.bg[i].length) ? e.bg[i] : null;
    if (e.php) s.pets.forEach((p,j) => {
      p.hp = e.php[i][j] ?? p.hp;
      if (p.hp > 0 && p.dead) { p.dead = false; p.dd = 0; p.fade = 1; }
      if (p.hp <= 0 && !p.dead) petDie(p);
    });
  });
}
function petShot(id){ // compagnons qui tirent de loin : drones des robots, esprits élémentaires, esprit des lichens, dalle de pierre
  const F = droneKind(id), r = petRaceOf(id), role = PETROLE[id];
  if (F) return F === 'b' || id === 'r_drone2' ? { st:'missile', c:'#ff9a3c', n:2, pk:'smoke', f:'Missiles' } : F === 'k' ? { st:'missile', c:'#ffb02e', n:1, pk:'smoke', f:'Obus' } : F === 's' ? { st:'orb', c:'#8fc0ff', pk:'spark', f:'Impulsion' } : F === 't' ? { st:'laser', c:'#ffe14a', n:1 } : { st:'laser', c:'#4be3ff', n:2 };
  if (r === 'elem') return role === 'D' ? { st:'orb', c:'#5ab4ff', pk:'frost' } : role === 'S' ? { st:'orb', c:'#e8fbff', pk:'spark' } : { st:'orb', c:'#ff8a3c', pk:'fire' };
  const cf = creatureForm(id); if (cf === 'sprite') return { st:'orb', c:'#9be15d', pk:'tox' }; if (cf === 'slab') return { st:'orb', c:'#a9a59d', pk:'smoke' };
  return null;
}
function petMuzzle(Pt){ const F = droneKind(Pt.id), cf = creatureForm(Pt.id); return Pt.y - Pt.jump - (Pt.air || 0) - (F ? (F === 't' ? 54 : F === 's' ? 36 : F === 'k' ? 24 : F === 'w' ? 30 : 44) : cf === 'slab' ? 44 : (cf === 'bat' || cf === 'crow' || cf === 'sprite' || cf === 'flame' || cf === 'gust' || cf === 'gargoyle' || cf === 'star') ? 38 : 38)*Pt.k*(F ? 1 : 1.3); }
async function runTo(s, x, back){
  if (back) s.dir *= -1;
  await tween(s, { x }, Math.max(200, Math.abs(x - s.x)*2.0), 'io');
  if (back) s.dir *= -1;
}
let CURW = null; // arme de la frappe en cours (pour les effets propres à l'arme)
// la main qui tient l'arme w : 0 = droite (devant), 1 = gauche (derrière) ; si elle n'est pas affichée (arme rendue après un vol), elle reprend la main indiquée
function holdHand(A, w, hint){ if (!w) return 0; if (hint && A.weapon === w && A.weapon2 === w) return 1; /* 23/12 : paire de poings (même arme aux deux mains) : le 2ᵉ coup part de l'AUTRE poing */ if (A.weapon === w) return 0; if (A.weapon2 === w) return 1; const h = hint ? 1 : 0; A[h ? 'weapon2' : 'weapon'] = w; return h; }
function outcome(A, D, h, e){
  WSND = A.isPet ? '@' + A.id : (e && e.w) || ''; sfx(A.isPet ? 'pet' : 'swing', A.isPet ? A.id : undefined); const aw = A.isPet ? null : CURW; // aw : l'arme qui frappe (une des deux mains)
  const dir = A.dir;
  if (h.r === 'hit' && h.th && !A.isPet) { /* 23/12 : les épines sont annoncées au moment où elles piquent l'attaquant (texte sur celui qui frappe, éclats verts) */ text(A.x, Math.max(A.y - 262*A.k, HUD_END + 40 - OY) + 6, '🌵 Épines !', '#9be36a', 24, 900); burst(A.x, chest(A), 10, 'shard', 5, 3, { max:380, c:'#7fd45a' }); }
  if (h.r === 'hit') {
    SLASH.push({ x:D.x - dir*20*(D.isPet ? 0.6 : 1), y:chest(D) - 6, dir, c:h.im ? ELEM[h.im].c : A.isPet ? '#ffffff' : aw ? '#bfe6ff' : '#ffd36b', life:0, max:240 });
    D.hp = D.isPet ? (e.php ? e.php[D.side][D.j] : Math.max(0, D.hp - h.dmg)) : Math.max(e.hp[fs.indexOf(D)], D.hp - h.dmg);
    impact(D, dir, h.dmg, h.crit);
    if (!D.isPet && !['robot', 'squelette', 'golem'].includes(D.f && D.f.look && D.f.look.race) && h.dmg > 0) burst(D.x - dir*8, chest(D), h.crit ? 12 : 6, 'blood', 4, 3, { ang:dir > 0 ? 0 : Math.PI, spread:2, g:0.12, max:520, up:0.6 }); /* un peu de sang à l'impact (pas sur esquive ni parade : ce code ne tourne que sur un coup au but) */
    if (aw === 'poele') { text(D.x, chest(D) - 120, 'DONG !', '#ffd84a', 30, 1000); ring(D.x, chest(D) - 60, 60, '#ffffff', 6, 300); }
    if (aw === 'poireau') { text(D.x, chest(D) - 120, 'COUIC !', '#ffd84a', 28, 1100); burst(D.x, chest(D), 16, 'spark', 3, 4, { max:500 }); }
    const ST8 = [];
    if (h.burn) { D.burn = 3; burst(D.x, chest(D), 18, 'fire', 3, 8, { up:1, max:500 }); ST8.push(['🔥 En feu', '#ff9a3c']); }
    if (h.tox) { D.tox = 4; D.bld = !!h.bleed; burst(D.x, chest(D), 20, h.bleed ? 'blood' : 'tox', 2, 5, { up:0.6, max:700 }); ST8.push([h.bleed ? '🩸 Saignement' : '☠ Empoisonné', h.bleed ? '#ff6a5a' : '#9be15d']); }
    if (h.stun) { D.stun = true; ST8.push(['💫 Étourdi', '#ffe66b']); }
    if (h.frz) { D.frozen = true; burst(D.x, chest(D), 22, 'frost', 4, 3, { max:700 }); ST8.push(['❄ Gelé', '#7fd3ff']); }
    if (ST8.length) text(D.x, chest(D) - 112, ST8.map(a => a[0]).join(' · '), ST8[0][1], ST8.length > 1 ? 18 : 20, 1100);
    if (h.heal) { A.hp = Math.min(A.max, A.hp + h.heal); healFx(A, h.heal); }
  } else if (h.r === 'dodge') {
    const x0 = D.x;
    for (let i = 0; i < 4; i++) burst(D.x, D.y - 10, 2, 'dust', 1.5, 6, { up:0.5, max:500 });
    text(D.x, chest(D) - 70, '💨 Esquive', '#9fe3ff', 22); sfx('dodge'); for (let i = 1; i <= 3; i++) wait(i*45).then(() => burst(D.x - dir*i*14, chest(D), 3, 'dust', 1, 4, { max:260, up:0.2 }));
    tween(D, { x:x0 + dir*38, jump:22, lean:-0.3 }, 140).then(() => tween(D, { jump:0, lean:0 }, 120, 'in')).then(() => tween(D, { x:x0 }, 220, 'io'));
  } else {
    ring(D.x - dir*26, chest(D), 54, '#7fd3ff', 6, 320);
    burst(D.x - dir*26, chest(D), 18, 'spark', 6, 4, { ang:dir > 0 ? Math.PI : 0, spread:2, max:280 });
    text(D.x, chest(D) - 70, h.guard ? '🛡 Gardé !' : '🛡 Bloqué', '#7fd3ff', 22); sfx('block', (isShield(D.weapon) || isShield(D.weapon2)) ? 'shield' : 'soft'); burst(D.x - dir*26, chest(D), 10, 'spark', 7, 3, { ang:dir > 0 ? Math.PI : 0, spread:1.2, max:220 });
    shake(0.25); stop(60);
    const x0 = D.x; tween(D, { x:x0 + dir*8 }, 70).then(() => tween(D, { x:x0 }, 160));
  }
}
// effets d'état communs aux sorts fusionnés (gel, brûlure, poison, étourdissement)

/* 19/12 : ANIMATIONS DE SORTS VARIÉES. Les ~300 sorts se partageaient ~10 animations (k + fx). Chaque sort NOMMÉ (e.fn) prend maintenant un STYLE de trajectoire et d'impact selon son nom (lance, salve, onde, rocher, baiser, nuée, chaîne, tourbillon) ou, à défaut, un style fixé par son id (droit / ondulé / en cloche). Les sorts de base (sans nom) gardent leur animation d'origine. */
const SPSTY = [[/lance|pointe|dard|trait|missile|flèche|aiguille|épine/, 'dart'], [/salve|rafale|pluie|averse|orage|volée|mitraille/, 'volley'], [/onde|cri |cri$|hurlement|rugissement|souffle|nova|choc|sonique|brouillage|impulsion/, 'wave'], [/rocher|éboulement|séisme|comète|astéroïde|impact|bombe|marmite|piétinement|éclats? de (granit|magma|cristal)/, 'lob'], [/baiser|étreinte|fantôme|vampir|âme|sang|vital|spectral/, 'drain'], [/nuée|brume|nuage|peste|miasme|toxine|entropie|venin|putréf|fléau|linceul|gaz/, 'cloud'], [/chaîne|arc é|foudre|éclair|plasma|ciblage|courant|boucle/, 'chain'], [/tourbillon|tornade|cyclone|vortex|tempête|ouragan|trombe/, 'spiral']];
const SPCOL = { fire:'#ff9a3c', ice:'#bfeaff', toxic:'#9be15d', tox:'#9be15d', gas:'#c8e86a', bolt:'#ffe66b', vamp:'#d23a5a' };
function spStyle(e){
  if (!e || !e.fn) return '';
  const nm = String(e.fn).toLowerCase(); for (const [re, st] of SPSTY) if (re.test(nm)) return st;
  let h = 0; const id = String(e.sp || e.fn); for (let i = 0; i < id.length; i++) h = (h*31 + id.charCodeAt(i)) >>> 0;
  return ['', 'wavy', 'lobby'][h % 3] || 'straight';
}
/* 19/12 : apparence du projectile des sorts de race (bombe, météore) selon le nom : salve de missiles (robot), marmite (orc), crâne spectral (squelette), rocher (orc, golem) */
function raceSkin(e){ const nm = String(e && e.fn || '').toLowerCase(); if (!nm) return ''; if (/missile|salve/.test(nm)) return 'missile'; if (/séisme|piétinement|tonnerre|avalanche|secousse/.test(nm)) return 'quake'; if (/emp\b|brouillage|impulsion|parasite/.test(nm)) return 'emp'; if (/plasma/.test(nm)) return 'plasma'; if (/comète|zénith|cataclysme/.test(nm)) return 'comet'; if (/marmite|chaudron|fiole|gobelin/.test(nm)) return 'pot'; if (/spectr|mort|malédiction|âme|maudit|crâne|nécro|fantôme/.test(nm)) return 'skull'; if (/rocher|éboul|bloc|\broc\b|pierre|caillou|avalanche|jeté/.test(nm)) return 'rock'; return ''; }
/* faisceaux : laser (rouge, fin, coups rapides), plasma (orange, large, ondulant), rail (blanc-bleu, un seul trait épais), rayon générique selon l'élément */
function beamKind(e){
  const nm = String(e.fn || '').toLowerCase(), id = String(e.sp || '');
  if (/rail/.test(nm)) return { c:'#bfe9ff', n:1, d:380, w:12, pk:'elec', wob:0 };
  if (/plasma/.test(nm) || /plasma/.test(id)) return { c:'#ff8a3c', n:1, d:520, w:16, pk:'fire', wob:5 };
  if (/laser|ciblage|rayon|faisceau|photon|rai[^a-z]|ion\b/.test(nm) || /laser|cible/.test(id)) return { c:e.fx === 'ice' ? '#7fe3ff' : e.fx === 'tox' ? '#9be15d' : '#ff4a4a', n:3, d:260, w:6, pk:'spark', wob:0 };
  return null;
}
const SPRC = [[/spectr|fantôme|étreinte/i, '#9bff8a'], [/astral/i, '#c08cff'], [/magma|éruption/i, '#ff5a1a'], [/lierre|racines/i, '#6fbf4a'], [/peste/i, '#a7c93a'], [/cendres/i, '#b3aca4'], [/prisme/i, '#9fd8ff']];
function spCol(e){ const nm = String(e && e.fn || ''); for (const [re, c] of SPRC) if (re.test(nm)) return c; return SPCOL[e.fx] || SPCOL[e.k] || '#cfe8ef'; }
/* 19/12 : effets d'impact propres aux sorts de race (lierre, poison astral, peste, spectre, magma, braise, cendres, prisme), en plus du style de trajectoire */
function raceFlair(e, D, A){
  const nm = String(e && e.fn || '').toLowerCase(); if (!nm || !D) return; const x = D.x, y = chest(D), gy = D.y + 4;
  if (/lierre|racines/.test(nm)) { CIRC.push({ x, y:gy, c:'#6fbf4a', r:80*D.k, life:0, max:1700 }); for (let i = 0; i < 7; i++) wait(60*i).then(() => { const vx = x + (i - 3)*16*D.k; burst(vx, gy, 5, 'tox', 1.4, 7, { ang:-Math.PI/2, spread:0.35, max:700, g:-0.02, up:1.6 }); part({ x:vx, y:gy - 6, vx:0, vy:-2.2, size:6, max:560, kind:'heal' }); }); ring(x, gy, 90, '#6fbf4a', 6, 520); text(x, y - 70, '🌿', '#9be15d', 26, 900); }
  else if (/astral/.test(nm)) { CIRC.push({ x, y:gy, c:'#9a6cff', r:75*D.k, life:0, max:1600 }); ring(x, y, 80, '#c08cff', 6, 480); for (let i = 0; i < 14; i++) { const a = i/14*Math.PI*2; part({ x:x + Math.cos(a)*10, y:y + Math.sin(a)*10, vx:Math.cos(a)*3.4, vy:Math.sin(a)*3.4 - 0.6, size:4, max:760, kind:'elec' }); } text(x, y - 70, '✦', '#e2c8ff', 28, 900); }
  else if (/peste/.test(nm)) { CIRC.push({ x, y:gy, c:'#a7c93a', r:85*D.k, life:0, max:1700 }); burst(x, y, 22, 'tox', 2, 8, { max:1500, up:0.5, jx:50, jy:50, drag:0.97 }); text(x, y - 74, '☠️', '#c8e86a', 30, 1000); }
  else if (/spectr|fantôme|étreinte/.test(nm)) { ring(x, y, 70, '#9bff8a', 5, 480); for (let i = 0; i < 12; i++) wait(40*i).then(() => part({ x:x + (rnd() - 0.5)*44, y:gy - rnd()*30, vx:(rnd() - 0.5)*0.8, vy:-1.2 - rnd()*1.6, size:6, max:1100, kind:'heal' })); text(x, y - 74, '👻', '#d6ffd0', 28, 1000); }
  else if (/magma|éruption/.test(nm)) { CIRC.push({ x, y:gy, c:'#ff5a1a', r:90*D.k, life:0, max:1900 }); burst(x, gy, 26, 'ember', 6, 7, { ang:-Math.PI/2, spread:1.2, g:0.2, max:1100 }); ring(x, gy, 120, '#ff7a2a', 7, 560); shake(0.4); }
  else if (/braise/.test(nm)) { burst(x, y, 28, 'ember', 6, 5, { g:0.12, max:1000 }); ring(x, y, 60, '#ff7a3a', 5, 360); }
  else if (/cendres/.test(nm)) { burst(x, y, 26, 'smoke', 2, 9, { up:0.8, max:1500, jx:44 }); ring(x, y, 70, '#b3aca4', 5, 420); }
  else if (/prisme/.test(nm)) { [['#ff6a6a', 60], ['#ffd36a', 85], ['#7aff9a', 110], ['#7ab8ff', 135], ['#c08cff', 160]].forEach(([c, r], i) => wait(60*i).then(() => ring(x, y, r, c, 5, 460))); burst(x, y, 20, 'shard', 7, 4, { g:0.15, max:800 }); }
}


async function spFly(e, p, D, A, ms){
  const x1 = D.x - A.dir*14, y1 = chest(D), st = spStyle(e), x0 = p.x, y0 = p.y;
  if (!st || st === 'straight' || st === 'drain' || st === 'cloud' || st === 'chain') return tween(p, { x:x1, y:y1 }, ms, 'in');
  const tk = ({ fire:'fire', ice:'frost', toxic:'tox' })[e.k] || 'elec';
  if (st === 'dart') { const tr = (async () => { for (let i = 0; i < 7; i++) { await wait(ms*0.07); burst(p.x, p.y, 3, tk, 1, 3, { max:260 }); } })(); await tween(p, { x:x1, y:y1 }, Math.round(ms*0.55), 'in'); return tr; }
  if (st === 'lob') { const top = Math.min(y0, y1) - 120; await tween(p, { x:(x0 + x1)/2, y:top }, Math.round(ms*0.55), 'out'); return tween(p, { x:x1, y:y1 }, Math.round(ms*0.55), 'in'); }
  if (st === 'wavy' || st === 'wave') { const N = 6; for (let i = 1; i <= N; i++) await tween(p, { x:x0 + (x1 - x0)*i/N, y:y0 + (y1 - y0)*i/N + (i === N ? 0 : (i % 2 ? -34 : 34)) }, Math.round(ms/N), 'lin'); return; }
  if (st === 'spiral') { const N = 8; for (let i = 1; i <= N; i++) { const a = i*1.3, r = 40*(1 - i/N); await tween(p, { x:x0 + (x1 - x0)*i/N + Math.cos(a)*r, y:y0 + (y1 - y0)*i/N + Math.sin(a)*r }, Math.round(ms/N), 'lin'); burst(p.x, p.y, 2, tk, 1, 3, { max:300 }); } return; }
  if (st === 'volley') { const xs = [0, 1, 2].map(i => { if (!i) return null; const q = { kind:p.kind, x:x0, y:y0 - 10*i, dir:p.dir, q:p.q }; PROJ.push(q); return wait(90*i).then(() => tween(q, { x:x1, y:y1 + (i % 2 ? 26 : -26) }, ms, 'in')).then(() => { PROJ.splice(PROJ.indexOf(q), 1); burst(q.x, q.y, 14, tk, 4, 5, { max:420 }); ring(q.x, q.y, 50, spCol(e), 5, 300); }); }); await tween(p, { x:x1, y:y1 }, ms, 'in'); return Promise.all(xs.filter(Boolean)); }
  return tween(p, { x:x1, y:y1 }, ms, 'in');
}
function spFlair(e, D, A){
  try { raceFlair(e, D, A); } catch (_) {}
  const st = spStyle(e); if (!st) return; const c = spCol(e), x = D.x, y = chest(D), tk = ({ fire:'fire', ice:'frost', toxic:'tox' })[e.k] || (e.fx === 'ice' ? 'frost' : e.fx === 'tox' || e.fx === 'gas' ? 'tox' : e.fx === 'fire' ? 'fire' : 'elec');
  if (st === 'dart') { burst(x, y, 16, 'shard', 8, 4, { max:420, g:0.05 }); ring(x, y, 46, c, 4, 260); }
  else if (st === 'volley') { for (let i = 0; i < 3; i++) wait(70*i).then(() => { burst(x + (i - 1)*26, y + (i % 2 ? 22 : -22), 12, tk, 3, 5, { max:380 }); ring(x + (i - 1)*26, y, 40, c, 4, 260); }); }
  else if (st === 'wave') { for (let i = 0; i < 3; i++) wait(110*i).then(() => ring(x, y, 70 + 55*i, c, 7 - i*2, 420 + 80*i)); shake(0.45); }
  else if (st === 'lob') { burst(x, y + 18, 26, 'dust', 4, 6, { g:0.3, max:700, up:1.4 }); ring(x, D.y + 4, 110, c, 6, 420); shake(0.6); }
  else if (st === 'drain') { for (let i = 0; i < 12; i++) wait(40*i).then(() => part({ x:x + (rnd() - 0.5)*30, y:y + (rnd() - 0.5)*40, vx:-A.dir*(5 + rnd()*3), vy:-1 - rnd()*2, size:5, max:700, kind:'heal' })); ring(x, y, 60, '#d23a5a', 5, 380); }
  else if (st === 'cloud') { CIRC.push({ x:D.x, y:D.y + 2, c, r:70*D.k, life:0, max:1500 }); burst(x, y, 24, tk === 'elec' ? 'tox' : tk, 2, 8, { max:1400, up:0.5, jx:46, jy:50, drag:0.97 }); }
  else if (st === 'chain') { for (let i = 0; i < 3; i++) wait(90*i).then(() => { BOLTS.push({ x:x + (rnd() - 0.5)*110, y:y - 30, life:0, max:320 }); }); burst(x, y, 14, 'elec', 7, 4, { max:380 }); }
  else if (st === 'spiral') { ring(x, y, 80, c, 6, 440); for (let i = 0; i < 16; i++) { const a = i*0.8; part({ x:x + Math.cos(a)*8, y:y + Math.sin(a)*8, vx:Math.cos(a)*4, vy:Math.sin(a)*4 - 1, size:4, max:520, kind:tk === 'elec' ? 'ember' : tk }); } }
  else if (st === 'wavy') { ring(x, y, 60, c, 5, 340); burst(x, y, 18, tk, 6, 4, { max:420 }); }
  else if (st === 'lobby') { burst(x, y + 14, 14, 'dust', 3, 5, { g:0.25, max:520, up:1 }); ring(x, y, 90, c, 5, 380); }
}
function fxPost(e, D){
  try { spFlair(e, D, { dir:-(D.dir || 1) }); } catch (_) {}
  if (e.hp[1 - e.a] <= 0) return; let y = 95;
  const say = (t, c) => { text(D.x, chest(D) - y, t, c, 22, 1100); y += 26; };
  if (e.fz) { D.frozen = true; burst(D.x, chest(D), 34, 'frost', 5, 3, { max:800 }); burst(D.x, chest(D), 16, 'shard', 7, 5, { g:0.2, max:900 }); ring(D.x, chest(D), 120, '#a8e8ff', 8, 500); say('Gelé !', '#7fd3ff'); }
  if (e.bn) { D.burn = 3; burst(D.x, chest(D), 36, 'fire', 5, 9, { max:650, up:0.6 }); say('En feu !', '#ff9a3c'); }
  if (e.tx) { D.tox = 4; D.bld = false; burst(D.x, chest(D), 30, 'tox', 3, 7, { max:1100, up:0.3, jx:30, jy:50, drag:0.97 }); say('Empoisonné !', '#9be15d'); }
  if (e.sn) { D.stun = true; burst(D.x, chest(D), 20, 'elec', 6, 4, { max:400 }); say('Assommé !', '#ffe66b'); }
}
async function strike(A, D, h, fast, e, wid, hand){
  const w = wid !== undefined ? wid : e && e.w, hd = hand != null ? hand : holdHand(A, w, e && e.hand), ak = hd ? 'armB' : 'arm', rest = hd ? 0.2 : 0.35; CURW = w || null;
  const stab = w && (WFAM[w] === 'pierce' || w === 'dague' || (SK[w] && SK[w].evo === 'dague')); // armes d'estoc : on recule le bras puis on pointe droit devant
  if (w && /^(poingam|v_w_poing)/.test(w)) { /* 23/12 : poing américain = un vrai COUP DE POING : le poing recule, le buste se tord, puis jab droit devant (un poing après l'autre) */
    await tween(A, { [ak]:-0.35, lean:hd ? 0.22 : -0.22, sq:0.07 }, fast ? 55 : (e && e.follow ? 70 : 130));
    await tween(A, { [ak]:1.55, lean:hd ? -0.5 : 0.5, sq:-0.07 }, fast ? 38 : 52, 'in');
    CURW = w || null; outcome(A, D, h, e);
    if (h && h.r === 'hit') burst(D.x - A.dir*14, chest(D), 7, 'spark', 4, 3, { max:240 });
    await tween(A, { [ak]:rest, lean:0, sq:0 }, fast ? 70 : 130);
    return;
  }
  if (stab) {
    await tween(A, { [ak]:-0.3, lean:-0.04, sq:0.03 }, fast ? 70 : 160);
    await tween(A, { [ak]:1.38, lean:0.08, sq:-0.04 }, fast ? 45 : 70, 'in');
    CURW = w || null; outcome(A, D, h, e);
    await tween(A, { [ak]:rest, lean:0, sq:0 }, fast ? 90 : 180);
    return;
  }
  const cl = w && typeof wcls === 'function' ? wcls(w) : null, dr = A.dir; A.tw = A.tw || 0;
  if (cl === 'pe') { /* 30/12 : PERFORANTE = ESTOC : seuls les bras et l’arme bougent (le corps reste droit), puis l'arme est pointée droit devant à l'horizontale (coup qui transperce, pas de haut en bas) */
    await tween(A, { [ak]:-0.3, lean:-0.04, sq:0.03, tw:0 }, fast ? 90 : 200);
    await tween(A, { [ak]:1.5, lean:0.05, sq:-0.03, tw:0 }, fast ? 40 : 60, 'in');
    CURW = w || null; outcome(A, D, h, e);
    for (let i = 0; i < 4; i++) burst(A.x + dr*(34 + i*16), chest(A) - 8, 1, 'spark', 6, 2, { ang:dr > 0 ? 0 : Math.PI, spread:0.08, max:170 });
    await tween(A, { [ak]:rest, lean:0, sq:0, tw:0 }, fast ? 90 : 190); return;
  }
  if (cl === 'tr') { /* TRANCHANTE = TAILLE : grande levée en diagonale puis balayage ample, arc lumineux dans l'air */
    await tween(A, { [ak]:-2.6, lean:-0.07, sq:0.05, tw:-0.14 }, fast ? 70 : 150);
    SLASH.push({ x:A.x + dr*58, y:chest(A) - 14, dir:dr, c:'#e6f2ff', life:0, max:260, r:50, w:11, rot:-0.7*dr });
    await tween(A, { [ak]:1.95, lean:0.08, sq:-0.05, tw:0.14 }, fast ? 48 : 70, 'in');
    CURW = w || null; outcome(A, D, h, e);
    await tween(A, { [ak]:rest, lean:0, sq:0, tw:0 }, fast ? 90 : 180); return;
  }
  if (cl === 'co') { /* CONTONDANTE = ÉCRASEMENT : levée haute et lente, petit bond, coup vertical lourd, onde au sol */
    await tween(A, { [ak]:-2.95, lean:-0.08, sq:0.1, jump:8 }, fast ? 100 : 240);
    await tween(A, { [ak]:1.95, lean:0.09, sq:-0.1, jump:0 }, fast ? 50 : 75, 'in');
    CURW = w || null; outcome(A, D, h, e);
    ring(D.x - dr*8, GY + 6, 70, '#d9c2a0', 4, 260); burst(D.x - dr*8, GY, 6, 'dust', 3, 2, { max:380 }); shake(0.12);
    await tween(A, { [ak]:rest, lean:0, sq:0, tw:0 }, fast ? 110 : 220); return;
  }
  if (cl === 'sp') { /* SOUPLE = FOUETTÉE : le bras part loin derrière puis balaie en grand, le buste suit le mouvement */
    await tween(A, { [ak]:-1.2, lean:-0.1, sq:0.04 }, fast ? 80 : 160);
    await tween(A, { [ak]:2.3, lean:0.11, sq:-0.05 }, fast ? 60 : 110, 'in');
    CURW = w || null; outcome(A, D, h, e);
    await tween(A, { [ak]:rest, lean:0, sq:0, tw:0 }, fast ? 100 : 200); return;
  }
  await tween(A, { [ak]:-2.15, lean:-0.03, sq:0.05 }, fast ? 80 : 170);
  await tween(A, { [ak]:1.7, lean:0.06, sq:-0.05 }, fast ? 55 : 85, 'in');
  CURW = w || null; outcome(A, D, h, e);
  await tween(A, { [ak]:rest, lean:0, sq:0, tw:0 }, fast ? 90 : 180);
}
async function shootArrow(A, D, h, e, fx){
  sfx('swing'); CURW = e.w;
  await tween(A, { arm:1.5, lean:-0.08 }, 230); // le bras vise, l'arc se bande
  const hd = handOf(A), p = { kind:'arrow', x:hd.x + A.dir*34*A.k, y:hd.y + 2, dir:A.dir, ang:0, fx }; PROJ.push(p); sfx('throw');
  tween(A, { arm:1.4, lean:0.1 }, 120, 'in');
  const tx = h.r === 'dodge' ? D.x + A.dir*140 : D.x - A.dir*8, ty = h.r === 'dodge' ? chest(D) - 14 : chest(D);
  p.ang = Math.atan2(ty - p.y, Math.abs(tx - p.x))*0.7;
  await tween(p, { x:tx, y:ty }, h.r === 'dodge' ? 360 : 260, 'lin');
  PROJ.splice(PROJ.indexOf(p), 1);
  outcome(A, D, h, e);
  if (h.r === 'hit') burst(D.x, chest(D), 8, 'spark', 4, 3, { max:260 });
  await tween(A, { arm:0.35, lean:0 }, 200);
}
/* 1/1 : FRONDE (lance-pierre) : on tend l'élastique en tirant la poche vers soi, on lâche, le caillou part */
async function shootSling(A, D, h, e){
  sfx('swing'); CURW = e.w; SLO.on = true; SLO.p = 0; SLO.st = true;
  try {
    await tween(A, { arm:1.5, lean:-0.08 }, 230); await tween(SLO, { p:1 }, 320, 'out');
    const hd = handOf(A), p = { kind:'rock', c:'#b9b4a8', x:hd.x + A.dir*42*A.k, y:hd.y + 2, dir:A.dir }; SLO.st = false; PROJ.push(p); sfx('throw'); tween(SLO, { p:0 }, 80, 'in'); tween(A, { arm:1.4, lean:0.1 }, 120, 'in');
    const tx = h.r === 'dodge' ? D.x + A.dir*140 : D.x - A.dir*8, ty = h.r === 'dodge' ? chest(D) - 14 : chest(D);
    await tween(p, { x:tx, y:ty }, h.r === 'dodge' ? 330 : 230, 'lin'); PROJ.splice(PROJ.indexOf(p), 1); outcome(A, D, h, e);
    if (h.r === 'hit') burst(D.x, chest(D), 10, 'smoke', 4, 3, { max:280 });
    await tween(A, { arm:0.35, lean:0 }, 200);
  } finally { SLO.on = false; SLO.p = 0; SLO.st = true; }
}
/* 19/12 : armes à distance des races : arc d'os (flèche d'os), javelot orc (grand javelot en cloche), fronde de roc (la main tournoie, un caillou part), trait d'énergie (comète violette) */
async function shootRace(A, D, h, e, kind){
  CURW = e.w; const dodge = h.r === 'dodge', tx = dodge ? D.x + A.dir*150 : D.x - A.dir*8, ty = dodge ? chest(D) - 16 : chest(D);
  let p;
  if (kind === 'sling') { sfx('swing'); for (let i = 0; i < 2; i++) { await tween(A, { arm:-2.6, lean:-0.1 }, 130); await tween(A, { arm:2.2, lean:0.1 }, 130); } await tween(A, { arm:-2.4, lean:-0.2 }, 120); await tween(A, { arm:1.3, lean:0.2 }, 80, 'in'); const hd = handOf(A); p = { kind:'rock', c:'#a9a59d', x:hd.x + A.dir*30*A.k, y:hd.y, dir:A.dir }; PROJ.push(p); sfx('throw'); await tween(p, { x:tx, y:ty }, dodge ? 380 : 290, 'lin'); }
  else if (kind === 'trait') { sfx('bolt'); await tween(A, { arm:-2.0, lean:-0.15 }, 150); await tween(A, { arm:1.3, lean:0.15 }, 80, 'in'); const hd = handOf(A); p = { kind:'orb', c:'#d9b8ff', x:hd.x + A.dir*30*A.k, y:hd.y, dir:A.dir }; PROJ.push(p); ring(p.x, p.y, 26, '#d9b8ff', 4, 240);
    const t0 = performance.now(); await tween(p, { x:tx, y:ty }, dodge ? 330 : 240, 'lin'); }
  else if (kind === 'jav') { sfx('throw'); await tween(A, { arm:-2.6, lean:-0.3 }, 230); await tween(A, { arm:1.2, lean:0.25 }, 90, 'in'); const hd = handOf(A); p = { kind:'arrow', sc:2.1, shaft:'#8b5a2b', head:'#c8ced6', fl:'#c0392b', x:hd.x + A.dir*28*A.k, y:hd.y, dir:A.dir, ang:-0.35 }; PROJ.push(p);
    await tween(p, { x:(p.x + tx)/2, y:Math.min(p.y, ty) - 70 }, dodge ? 200 : 170, 'out'); p.ang = 0.35; await tween(p, { x:tx, y:ty }, dodge ? 240 : 190, 'in'); }
  else { /* arc d'os */ sfx('swing'); await tween(A, { arm:1.5, lean:-0.08 }, 230); const hd = handOf(A); p = { kind:'arrow', sc:1.2, shaft:'#e8e0c8', head:'#d8d2bc', fl:'#8a6cc0', x:hd.x + A.dir*34*A.k, y:hd.y + 2, dir:A.dir, ang:0 }; PROJ.push(p); sfx('throw'); tween(A, { arm:1.4, lean:0.1 }, 120, 'in'); p.ang = Math.atan2(ty - p.y, Math.abs(tx - p.x))*0.7; await tween(p, { x:tx, y:ty }, dodge ? 360 : 260, 'lin'); }
  PROJ.splice(PROJ.indexOf(p), 1); outcome(A, D, h, e);
  if (h.r === 'hit') { const k = kind === 'sling' ? 'smoke' : kind === 'trait' ? 'elec' : 'spark'; burst(D.x, chest(D), kind === 'sling' ? 14 : 10, k, 5, 3, { max:320 }); ring(D.x - A.dir*6, chest(D), 36, kind === 'trait' ? '#d9b8ff' : '#e8e0c8', 4, 240); }
  await tween(A, { arm:0.35, lean:0 }, 160);
}
/* 19/12 : ARMES À FEU laser (robots) : le bras vise, recul, éclair de bouche, FAISCEAU (rapide pour un pistolet, large pour un fusil) ; l'arme reste en main */
async function shootGun(A, D, h, e){
  const two = !!(SK[e.w] && SK[e.w].two), col = two ? '#ff5a3c' : '#4be3ff'; CURW = e.w;
  await tween(A, two ? { arm:1.5, armB:1.4, lean:-0.08 } : { arm:1.5, lean:-0.08 }, two ? 260 : 190);
  const hd = handOf(A), mx = hd.x + A.dir*(two ? 62 : 46)*A.k, my = hd.y + 2*A.k;
  const shots = two ? 1 : (e.fast ? 1 : 2), tx = h.r === 'dodge' ? D.x + A.dir*170 : D.x - A.dir*8, ty = h.r === 'dodge' ? chest(D) - 16 : chest(D);
  for (let i = 0; i < shots; i++) {
    sfx(two ? 'gunbig' : 'gun'); ring(mx, my, two ? 30 : 20, col, 4, 220); burst(mx, my, two ? 14 : 8, 'spark', 5, 3, { max:240 });
    BEAMS.push({ x0:mx, y0:my, x1:tx, y1:ty + i*4, c:col, life:0, max:two ? 300 : 190, w:two ? 12 : 5 });
    tween(A, { lean:-0.18, arm:1.35 }, 60).then(() => tween(A, { lean:-0.06, arm:1.5 }, 110));
    await wait(two ? 160 : 110);
    if (i < shots - 1) await wait(80); }
  outcome(A, D, h, e);
  if (h.r === 'hit') { burst(D.x, chest(D), two ? 18 : 10, 'spark', 6, 3, { max:300 }); ring(D.x - A.dir*6, chest(D), two ? 60 : 40, col, 4, 260); }
  await wait(120); await tween(A, { arm:0.35, armB:0.2, lean:0 }, 160);
}
async function throwStar(A, D, h, e){
  if (e.mg) { /* trait de magie : la main lance une orbe (à la place du coup d'arme) */
    sfx('throw'); await tween(A, { arm:-2.2, lean:-0.15 }, 150); await tween(A, { arm:1.3, lean:0.15 }, 90, 'in');
    const hd = handOf(A), p = { kind:'orb', c:e.mg, x:hd.x + A.dir*30*A.k, y:hd.y, dir:A.dir }; PROJ.push(p);
    const tx = h.r === 'dodge' ? D.x + A.dir*120 : D.x - A.dir*10; await tween(p, { x:tx, y:chest(D) }, h.r === 'dodge' ? 360 : 260, 'lin'); PROJ.splice(PROJ.indexOf(p), 1);
    outcome(A, D, h, e); if (h.r === 'hit') burst(D.x, chest(D), 12, 'spark', 5, 3, { max:320 }); await tween(A, { arm:0.35, lean:0 }, 180); return;
  }
  if (e.w === 'arc') return shootArrow(A, D, h, e);
  if (e.w === 'fronde') return shootSling(A, D, h, e);
  if (e.w === 'sarbacane') { /* 02/01 : SARBACANE : le tube se lève à l'horizontale vers la cible, une fléchette emplumée en part (plus de shuriken qui s'envole) */
    sfx('swing'); CURW = e.w; await tween(A, { arm:1.5, lean:-0.05 }, 200); await wait(60);
    const hd = handOf(A), p = { kind:'arrow', sc:0.75, shaft:'#b99552', head:'#3a3a3a', fl:'#c0392b', x:hd.x + A.dir*40*A.k, y:hd.y + 2, dir:A.dir, ang:0 }; PROJ.push(p); sfx('throw'); burst(p.x, p.y, 4, 'smoke', 2, 2, { max:180 });
    const tx = h.r === 'dodge' ? D.x + A.dir*140 : D.x - A.dir*8, ty = h.r === 'dodge' ? chest(D) - 14 : chest(D);
    await tween(p, { x:tx, y:ty }, h.r === 'dodge' ? 300 : 200, 'lin'); PROJ.splice(PROJ.indexOf(p), 1); outcome(A, D, h, e);
    if (h.r === 'hit') burst(D.x, chest(D), 6, 'spark', 4, 3, { max:220 });
    await tween(A, { arm:0.35, lean:0 }, 180); return;
  }
  if (SK[e.w] && SK[e.w].gun) return shootGun(A, D, h, e);
  if (SK[e.w] && SK[e.w].shot) return shootRace(A, D, h, e, SK[e.w].shot);
  sfx('throw');
  const boom = e.w === 'boomerang', hd0 = holdHand(A, e.w, e.hand), wk = hd0 ? 'weapon2' : 'weapon', ak = hd0 ? 'armB' : 'arm', rest = hd0 ? 0.2 : 0.35, held = A[wk], ox = hd0 ? -16*A.k*A.dir : 0; CURW = e.w;
  await tween(A, { [ak]:-2.2, lean:-0.2 }, 170);
  await tween(A, { [ak]:1.3, lean:0.2 }, 90, 'in'); // le geste part vers l'avant : le projectile quitte la main
  const hd = handOf(A), p = { kind:boom ? 'boom' : 'star', x:hd.x + ox + A.dir*30*A.k, y:hd.y + 4*A.k, dir:A.dir }; PROJ.push(p); A[wk] = null; // l'arme n'est plus en main pendant le vol
  const tx = h.r === 'dodge' ? D.x + A.dir*120 : D.x - A.dir*10;
  await tween(p, { x:tx, y:chest(D) }, h.r === 'dodge' ? 420 : 300, 'lin');
  PROJ.splice(PROJ.indexOf(p), 1);
  CURW = e.w; outcome(A, D, h, e);
  if (h.r === 'hit') burst(D.x, chest(D), 10, 'spark', 5, 3, { max:300 });
  if (boom) { PROJ.push(p); const h2 = handOf(A); await tween(p, { x:h2.x + ox + A.dir*30*A.k, y:h2.y + 4*A.k }, 380, 'io'); PROJ.splice(PROJ.indexOf(p), 1); }
  A[wk] = held;
  await tween(A, { [ak]:rest, lean:0 }, 200);
}
let logHook = () => {};
let CASTI = null; // nom de sort → icône (19/12 : l'icône du sort accompagne son nom au-dessus du cogneur qui le lance)
function castIcon(name){ if (!CASTI) { CASTI = {}; for (const id in SK) { const n = SK[id] && SK[id].n; if (!n || CASTI[n]) continue; const ic = ICO[id] || (SK[id].eng && ICO[SK[id].eng]); if (ic) CASTI[n] = ic; } } return CASTI[name] || '✨'; }
let CWHY = '';
function cast(A, name, c){
  if (CWHY) { const w = CWHY; CWHY = ''; text(A.x, Math.max(A.y - 304*A.k, HUD_END + 40 - OY) + 24, '🎯 ' + w, '#ffffff', 16, 1200); } /* 19/12 : motif du choix (IA étape 2) */
  text(A.x, Math.max(A.y - 304*A.k, HUD_END + 40 - OY), castIcon(name) + ' ' + name + ' !', c, name.length > 13 ? 23 : 28, 1200);
  CIRC.push({ x:A.x, y:A.y + 2, c, r:64*A.k, life:0, max:1000 });
  burst(A.x, A.y - 4, 16, 'spark', 3, 3, { ang:-Math.PI/2, spread:2.4, max:500, jx:60 });
}
function charge(h, kind, ms, big){
  return anim(ms, u => { for (let i = 0; i < 3; i++) { const a = rnd()*6.28, r = 30 + rnd()*20; part({ x:h.x + Math.cos(a)*r, y:h.y + Math.sin(a)*r, vx:-Math.cos(a)*r/14, vy:-Math.sin(a)*r/14, size:big ? 4 + u*5 : 2 + u*2, max:220, kind, drag:1 }); } });
}
function knock(D, dir, px = 16){ D.flash = 1; tween(D, { flash:0 }, 260); const dx = D.x; tween(D, { x:dx + dir*px, lean:-0.4 }, 90).then(() => tween(D, { x:dx, lean:0 }, 220, 'io')); }
const SFXK = { shout:'cry', second:'heal', fire:'fire', burn:'crack', ice:'ice', bolt:'bolt', tox:0, toxic:'tox', bomb:'bomb', meteor:'meteor', potion:'heal', phoenix:'heal', net:'net', tornado:'wind', timestop:'time' };
// ---------- Techniques d'arme : mise en scène (un geste et un effet propres à chacune, puis le coup normal du moteur) ----------
const WTXT = { vuln:'Armure fendue', wk:'Affaibli', gh:'Esquive prête', held:'Repoussé !', thr2:'Traversé' };
async function playWT(e, A, D){
  const T = WT[e.tn], id = e.tn, h = e.h, dir = A.dir, home = A.home ?? homeX(e.a), W = SK[e.w], hh = holdHand(A, e.w, e.hand), ranged = !!e.thr;
  const flags = r => { if (!r || r.r !== 'hit' || D.hp <= 0) return; let y = 116; for (const k of ['vuln', 'wk', 'held', 'thr2']) if (r[k]) { text(D.x, chest(D) - y, WTXT[k], T.c, 19, 1100); y += 24; } if (r.ex) text(D.x, chest(D) - y, id === 'bourreau' ? 'Exécution !' : '×2 : immobilisé !', '#ff6a5a', 23, 1100); };
  cast(A, T.n, T.c); await wait(ranged ? 420 : 300);
  if (ranged) { // arc : on reste en place
    if (id === 'tirvise') { ring(D.x, chest(D), 70, T.c, 3, 520); ring(D.x, chest(D), 38, '#ffffff', 3, 520); text(D.x, chest(D) - 80, 'Visé…', T.c, 18, 700); await wait(380); }
    else if (id === 'ouverture') { ring(D.x, chest(D), 60, T.c, 3, 460); text(D.x, chest(D) - 80, 'Ouverture…', T.c, 17, 600); await wait(300); }
    else if (id === 'barrage') { for (let i = 0; i < 3; i++) { burst(handOf(A).x + dir*(10 + i*14), handOf(A).y, 6, 'spark', 5, 3, { ang:dir > 0 ? 0 : Math.PI, spread:0.3, max:300 }); await wait(70); } }
    else if (id === 'perfor') { ring(handOf(A).x + dir*20, handOf(A).y, 22, '#ffffff', 3, 320); await wait(240); }
    else if (id === 'jambes') { text(D.x, GY - 30, 'Tir bas', T.c, 16, 500); ring(D.x, GY - 6, 40, T.c, 3, 360); await wait(200); }
    else if (id === 'tirvif') { for (let i = 0; i < 3; i++) { burst(handOf(A).x + dir*10, handOf(A).y, 5, 'spark', 6, 3, { ang:dir > 0 ? 0 : Math.PI, spread:0.15, max:200 }); await wait(45); } }
    else if (id === 'etoiles') { for (let i = 0; i < 6; i++) { burst(A.x + (Math.random() - 0.5)*80, chest(A) - 150 - Math.random()*30, 3, 'spark', 3, 4, { max:420 }); } text(A.x, chest(A) - 150, 'Averse !', T.c, 18, 600); await wait(320); }
    else { burst(handOf(A).x, handOf(A).y, 14, 'tox', 2, 4, { max:700, up:0.4 }); await wait(160); }
    await shootArrow(A, D, h, e, id === 'fleche' ? 'tox' : 'aim'); flags(h);
    if (e.h2 && D.hp > 0) { await wait(130); text(A.x, chest(A) - 120, 'Seconde flèche !', T.c, 17, 700); await shootArrow(A, D, e.h2, e, id === 'fleche' ? 'tox' : 'aim'); }
    return;
  }
  const W0 = (W && W.reach ? 120 : 74)*(1), gap = id === 'repousse' || id === 'percee' ? 118 : id === 'coupbas' ? 54 : W0, tx = D.x - dir*gap;
  if (id === 'feinte') { await runTo(A, tx - dir*60); await tween(A, { x:tx - dir*20, lean:0.3 }, 110); text(A.x, chest(A) - 110, 'Feinte !', T.c, 20, 800); await tween(A, { x:tx - dir*70, lean:-0.25 }, 120); for (let i = 0; i < 3; i++) burst(A.x, chest(A), 4, 'spark', 2, 3, { max:260 }); await tween(A, { x:tx, lean:0.2 }, 90, 'in'); }
  else if (!(e.follow && Math.abs(A.x - tx) < 12)) {
    if (id === 'coupbas') { A.sq = 0.16; tween(A, { alpha:0.55 }, 160); }
    if (!(e.chain && Math.abs(A.x - tx) < 40)) await runTo(A, tx);
    if (id === 'coupbas') { tween(A, { alpha:1, sq:0 }, 120); }
  }
  const sx = D.x - dir*30, sy = chest(D);
  if (id === 'taillade') { SLASH.push({ x:sx, y:sy - 10, dir, c:'#ffb0a0', life:0, max:340, r:54, w:15, rot:-0.5*dir }); await wait(110); SLASH.push({ x:sx, y:sy + 8, dir:-dir, c:'#ffffff', life:0, max:340, r:54, w:11, rot:0.5*dir }); burst(sx, sy, 12, 'spark', 5, 3, { ang:dir > 0 ? 0 : Math.PI, spread:2.4, max:300 }); }
  else if (id === 'estoc') { for (let i = 0; i < 6; i++) burst(A.x + dir*(30 + i*18), chest(A) - 10, 2, 'spark', 7, 3, { ang:dir > 0 ? 0 : Math.PI, spread:0.12, max:220 }); ring(sx, sy, 56, '#ffffff', 4, 260); }
  else if (id === 'fendre') { await tween(A, { arm:-2.9, armB:-2.6, lean:-0.3, sq:0.1 }, 190); burst(A.x + dir*20, chest(A) - 90, 10, 'spark', 4, 3, { max:260 }); ring(A.x, A.y, 60, '#ffb070', 5, 300); }
  else if (id === 'bourreau') { await tween(A, { arm:-2.9, lean:-0.35, sq:0.12 }, 260); screenFlash('#5a0d0d', 0.32); ring(D.x, chest(D), 80, '#d86a5a', 5, 420); await wait(80); }
  else if (id === 'fracas') { await tween(A, { arm:-2.8, lean:-0.3, jump:18 }, 170); tween(A, { jump:0 }, 120, 'in'); }
  else if (id === 'briseos') { A.sq = 0.18; await tween(A, { arm:0.6, lean:0.2 }, 120); burst(D.x - dir*18, GY - 6, 8, 'dust', 4, 4, { max:300, up:0.4 }); }
  else if (id === 'coupbas') { burst(A.x, GY, 6, 'dust', 2, 3, { max:260 }); }
  else if (id === 'percee') { for (let i = 0; i < 6; i++) burst(A.x + dir*(30 + i*20), chest(A) - 6, 2, 'spark', 7, 3, { ang:dir > 0 ? 0 : Math.PI, spread:0.1, max:240 }); }
  else if (id === 'repousse') { await tween(A, { arm:-1.0, lean:-0.2 }, 150); }
  /* 01/01 : GESTES PROPRES (lot 1) : un mouvement reconnaissable par technique, avant le coup normal */
  else if (id === 'saignee') { A.sq = 0.1; for (let i = 0; i < 2; i++) { SLASH.push({ x:sx, y:sy + 10 - i*14, dir:i ? -dir : dir, c:'#ff7a8a', life:0, max:260, r:46, w:10, rot:(i ? 0.8 : -0.8)*dir }); burst(sx, sy, 5, 'spark', 5, 3, { max:220 }); await wait(80); } }
  else if (id === 'enchaine') { for (let i = 0; i < 3; i++) { await tween(A, { lean:(i % 2 ? -0.22 : 0.22), arm:i % 2 ? 0.4 : -1.2 }, 70); SLASH.push({ x:sx, y:sy - 14 + i*12, dir:i % 2 ? -dir : dir, c:i === 2 ? '#ffffff' : '#ffd6a0', life:0, max:240, r:42 + i*8, w:9 + i*2, rot:(i % 2 ? 0.5 : -0.5)*dir }); } }
  else if (id === 'coeur') { await tween(A, { arm:-0.8, lean:-0.3 }, 120); ring(D.x, chest(D) + 4, 16, '#ff3a3a', 3, 380); burst(D.x - dir*12, chest(D) + 4, 10, 'spark', 5, 3, { ang:dir > 0 ? Math.PI : 0, spread:0.6, max:260 }); }
  else if (id === 'lames') { for (let i = 0; i < 5; i++) { SLASH.push({ x:A.x + dir*20, y:chest(A) - 4, dir:i % 2 ? -dir : dir, c:i % 2 ? '#ffffff' : '#ffb0e0', life:0, max:260, r:64, w:9, rot:(i*0.9)*dir }); await tween(A, { lean:(i % 2 ? 0.3 : -0.3) }, 60); } ring(A.x, chest(A), 72, '#ffb0e0', 4, 320); }
  else if (id === 'revers') { await tween(A, { arm:1.3, lean:0.3 }, 100); SLASH.push({ x:sx, y:sy - 6, dir:-dir, c:'#ffe0a0', life:0, max:300, r:52, w:12, rot:0.6*dir }); }
  else if (id === 'fente') { await tween(A, { lean:0.5, arm:0.6, sq:0.12 }, 110); for (let i = 0; i < 5; i++) burst(A.x + dir*(24 + i*16), chest(A) + 4, 2, 'spark', 6, 3, { ang:dir > 0 ? 0 : Math.PI, spread:0.08, max:200 }); }
  else if (id === 'ecrase') { await tween(A, { arm:-2.9, lean:-0.35, jump:28, sq:0.05 }, 230); tween(A, { jump:0 }, 110, 'in'); screenFlash('#ffffff', 0.12); ring(D.x, GY - 4, 74, '#d8d0c0', 6, 420); burst(D.x - dir*12, GY - 6, 12, 'dust', 5, 5, { max:420, up:0.5 }); }
  else if (id === 'empale') { for (let i = 0; i < 7; i++) burst(A.x + dir*(26 + i*16), chest(A) - 6, 2, 'spark', 7, 3, { ang:dir > 0 ? 0 : Math.PI, spread:0.08, max:260 }); await tween(A, { x:A.x + dir*18, lean:0.4 }, 120); ring(D.x, chest(D), 44, '#ffe9a0', 4, 420); }
  else if (id === 'fouettee') { await tween(A, { arm:-2.4, lean:-0.3 }, 150); SLASH.push({ x:A.x + dir*40, y:chest(A) - 20, dir, c:'#e8d0a0', life:0, max:340, r:92, w:5, rot:-0.7*dir }); await wait(110); burst(sx, sy, 8, 'spark', 6, 3, { max:220 }); text(sx, sy - 110, 'CLAC !', '#ffe6a0', 18, 400); }
  else if (id === 'maillons') { for (let i = 0; i < 3; i++) { SLASH.push({ x:A.x + dir*(30 + i*22), y:chest(A) - 8 + (i - 1)*8, dir, c:'#c9d0da', life:0, max:220, r:34, w:7, rot:(i - 1)*0.5*dir }); await wait(70); } ring(D.x, chest(D), 40, '#c9d0da', 3, 300); }
  else if (id === 'enroule') { for (let i = 0; i < 3; i++) { ring(D.x, chest(D), 62 - i*16, '#e8d0a0', 3, 360); await wait(90); } }
  else if (id === 'brisebouc') { await tween(A, { arm:-2.5, lean:-0.25, jump:10 }, 150); tween(A, { jump:0 }, 100, 'in'); for (let i = 0; i < 14; i++) burst(D.x - dir*20, chest(D) - 10, 1, 'spark', 7, 3, { ang:Math.random()*6.28, spread:0.3, max:300 }); ring(D.x - dir*20, chest(D) - 10, 44, '#9aa3ae', 4, 360); }
  /* 01/01 : GESTES PROPRES (lot 2) */
  else if (id === 'furie') { for (let i = 0; i < 3; i++) { await tween(A, { arm:i % 2 ? -2.6 : -1.0, lean:-0.25 + i*0.1, sq:0.04*i }, 90); ring(A.x, chest(A) - 20, 30 + i*14, '#ff6a3a', 3, 260); } screenFlash('#7a1a0a', 0.18); }
  else if (id === 'masse') { await tween(A, { arm:-2.4, lean:-0.2, jump:8 }, 130); tween(A, { jump:0 }, 90, 'in'); ring(D.x, chest(D), 38, '#c0c8d4', 5, 300); }
  else if (id === 'cataclysme') { await tween(A, { arm:-2.95, lean:-0.4, jump:34, sq:0.1 }, 300); tween(A, { jump:0 }, 120, 'in'); screenFlash('#ffffff', 0.28); for (const r of [50, 90, 130]) { ring(D.x, GY - 4, r, '#ffd8a0', 6, 520); await wait(60); } burst(D.x, GY - 8, 18, 'dust', 6, 6, { max:520, up:0.6 }); }
  else if (id === 'hampe') { await tween(A, { arm:-0.2, lean:-0.2 }, 100); await tween(A, { arm:1.2, lean:0.3 }, 60, 'in'); ring(D.x - dir*20, chest(D) + 6, 30, '#ffffff', 4, 260); burst(D.x - dir*20, chest(D) + 6, 8, 'spark', 5, 3, { ang:dir > 0 ? Math.PI : 0, spread:0.7, max:240 }); }
  else if (id === 'allonge') { await tween(A, { x:A.x - dir*14, lean:-0.2, arm:-0.2 }, 110); for (let i = 0; i < 8; i++) burst(A.x + dir*(26 + i*20), chest(A) - 4, 2, 'spark', 7, 3, { ang:dir > 0 ? 0 : Math.PI, spread:0.06, max:240 }); }
  else if (id === 'pique') { await tween(A, { arm:0.0, lean:-0.25 }, 90); for (let i = 0; i < 4; i++) burst(A.x + dir*(30 + i*18), chest(A) - 2, 2, 'spark', 6, 3, { ang:dir > 0 ? 0 : Math.PI, spread:0.08, max:200 }); }
  else if (id === 'transperce') { await tween(A, { arm:-0.3, lean:-0.35, sq:0.08 }, 160); ring(A.x + dir*40, chest(A), 24, '#b0e0ff', 3, 320); for (let i = 0; i < 9; i++) burst(A.x + dir*(26 + i*22), chest(A) - 6, 2, 'spark', 8, 3, { ang:dir > 0 ? 0 : Math.PI, spread:0.05, max:300 }); screenFlash('#a0d8ff', 0.16); }
  else if (id === 'piqure') { await tween(A, { arm:0.5, lean:0.15 }, 60); burst(sx, sy, 4, 'spark', 4, 2, { max:160 }); }
  else if (id === 'lamevenin') { burst(handOf(A).x, handOf(A).y, 8, 'tox', 2, 4, { max:500, up:0.3 }); await tween(A, { arm:-0.9, lean:0.15 }, 110); burst(sx, sy, 8, 'tox', 3, 4, { max:420, up:0.3 }); }
  else if (id === 'taille') { SLASH.push({ x:sx, y:sy - 4, dir, c:'#ffffff', life:0, max:260, r:48, w:10, rot:-0.3*dir }); await wait(60); }
  else if (id === 'claque') { await tween(A, { arm:-2.2, lean:-0.2 }, 90); ring(sx, sy, 30, '#e8d0a0', 3, 200); text(sx, sy - 100, 'CLAC', '#ffe6a0', 16, 300); }
  else if (id === 'serpent') { for (let i = 0; i < 3; i++) { SLASH.push({ x:A.x + dir*(34 + i*24), y:chest(A) - 6 + (i % 2 ? 12 : -12), dir:i % 2 ? -dir : dir, c:'#9adf8a', life:0, max:260, r:40, w:7, rot:(i % 2 ? 0.7 : -0.7)*dir }); await wait(80); } ring(D.x, chest(D), 50, '#9adf8a', 4, 420); }
  else if (id === 'vorace') { await tween(A, { arm:-0.8, lean:0.2 }, 100); SLASH.push({ x:sx, y:sy, dir, c:'#ff7a9a', life:0, max:300, r:46, w:11, rot:-0.4*dir }); await wait(110); for (let i = 0; i < 6; i++) burst(D.x, chest(D), 1, 'spark', 6, 3, { ang:Math.atan2(chest(A) - chest(D), A.x - D.x), spread:0.2, max:380 }); }
  else if (id === 'fracasse') { await tween(A, { arm:-2.3, lean:-0.2 }, 120); ring(D.x - dir*20, chest(D) - 6, 40, '#9aa3ae', 4, 340); for (let i = 0; i < 8; i++) burst(D.x - dir*20, chest(D) - 6, 1, 'spark', 6, 3, { ang:Math.random()*6.28, spread:0.3, max:280 }); }
  else { /* 31/12 : techniques sans mise en scène propre : un reflet de leur EFFET avant le coup (saignement : double entaille rouge ; choc : onde + poussière ; perforant : traits ; poison : gouttes ; affaiblissement : anneau ; critique : éclair blanc) */
    const ef = T.ef, c = T.c || '#ffffff';
    if (ef === 'bleed' || ef === 'drain' || ef === 'open') { SLASH.push({ x:sx, y:sy - 8, dir, c:ef === 'drain' ? '#ff7a9a' : '#ff9a8a', life:0, max:320, r:50, w:13, rot:-0.5*dir }); await wait(90); SLASH.push({ x:sx, y:sy + 6, dir:-dir, c:'#ffffff', life:0, max:300, r:46, w:9, rot:0.5*dir }); burst(sx, sy, 8, 'spark', 4, 3, { max:260 }); }
    else if (ef === 'stun' || ef === 'knock' || ef === 'marteau' || ef === 'shatter' || ef === 'pmax') { await tween(A, { arm:-2.6, lean:-0.25, jump:12 }, 150); tween(A, { jump:0 }, 110, 'in'); ring(D.x, GY - 4, 54, c, 4, 320); burst(D.x - dir*14, GY - 6, 7, 'dust', 4, 4, { max:300, up:0.4 }); }
    else if (ef === 'pierce' || ef === 'thru' || ef === 'sure') { for (let i = 0; i < 5; i++) burst(A.x + dir*(30 + i*18), chest(A) - 8, 2, 'spark', 6, 3, { ang:dir > 0 ? 0 : Math.PI, spread:0.1, max:220 }); }
    else if (ef === 'pois') { burst(sx, sy, 10, 'tox', 3, 4, { max:420, up:0.3 }); }
    else if (ef === 'weak' || ef === 'vuln' || ef === 'delay' || ef === 'guard') { ring(D.x, chest(D), 50, c, 3, 360); }
    else if (ef === 'crit' || ef === 'exe') { screenFlash('#ffffff', 0.18); ring(sx, sy, 44, '#ffffff', 3, 240); }
    else if (ef === 'stack' || ef === 'rage' || ef === 'ghost') { ring(A.x, chest(A), 46, c, 3, 300); }
    else { SLASH.push({ x:sx, y:sy, dir, c:c, life:0, max:300, r:50, w:11, rot:-0.4*dir }); }
  }
  if (id !== 'repousse') await strike(A, D, h, id === 'taillade' || id === 'estoc' || id === 'percee' || id === 'coupbas' || id === 'feinte', e, e.w, hh);
  else { await tween(A, { arm:1.6, lean:0.35 }, 70, 'in'); CURW = e.w; outcome(A, D, h, e); await tween(A, { arm:0.35, lean:0 }, 160); }
  // effets d'impact propres à la technique
  if (h.r === 'hit') {
    if (id === 'fendre') { shake(0.8); burst(A.x + dir*60, GY, 22, 'dust', 6, 8, { ang:-Math.PI/2, spread:3, max:600, g:0.1 }); ring(D.x, GY + 6, 110, '#ffb070', 7, 420); burst(D.x, chest(D), 12, 'shard', 6, 3, { g:0.2, max:700 }); }
    else if (id === 'bourreau') { shake(0.9); stop(160); burst(D.x, chest(D), 22, 'blood', 6, 4, { g:0.12, max:700, up:1 }); ring(D.x, chest(D), 100, '#d86a5a', 7, 420); }
    else if (id === 'fracas') { shake(0.8); ring(D.x, GY + 6, 120, '#ffd070', 7, 420); burst(D.x, GY, 22, 'dust', 6, 8, { ang:-Math.PI/2, spread:3, max:600, g:0.1 }); if (h.stun) for (let i = 0; i < 3; i++) burst(D.x + (i - 1)*22, chest(D) - 62, 3, 'spark', 2, 3, { max:600, up:0.4 }); }
    else if (id === 'briseos') { burst(D.x, chest(D) + 20, 12, 'dust', 5, 4, { max:500, g:0.1 }); tween(D, { sq:0.22 }, 120).then(() => tween(D, { sq:0 }, 400)); }
    else if (id === 'taillade' && h.bleed) burst(D.x, chest(D), 16, 'blood', 5, 3, { g:0.12, max:700, up:0.8 });
    else if (id === 'coupbas' && h.ex) { ring(D.x, chest(D), 90, '#c0a0f0', 6, 380); screenFlash('#c0a0f0', 0.2); }
    else if (id === 'percee' && h.thr2) { burst(D.x + dir*70, chest(D), 14, 'spark', 7, 3, { ang:dir > 0 ? 0 : Math.PI, spread:0.4, max:400 }); }
    else if (id === 'repousse') { const x0 = D.x; burst(D.x, GY, 14, 'dust', 5, 6, { max:500, ang:dir > 0 ? 0 : Math.PI, spread:1 }); await tween(D, { x:x0 + dir*70, lean:-0.5 }, 160); await tween(D, { x:x0, lean:0 }, 380, 'io'); }
    else if (id === 'feinte' && h.gh) { tween(A, { alpha:0.55 }, 120).then(() => tween(A, { alpha:1 }, 500)); }
  }
  flags(h);
  if (e.h2 && D.hp > 0) { await wait(140); text(A.x + dir*10, chest(A) - 128, 'Et un second !', T.c, 17, 700); await strike(A, D, e.h2, true, e, e.w, hh); flags(e.h2); }
  if (e.more || e.stay) await wait(e.stay ? 60 : 110); else { await wait(160); await runTo(A, home, true); }
}
/* 17/12 : ULTIMES — animations propres (les événements produits par un ultime portent ux = id de l'ultime). Smash (Titan, Marée de sang et variantes) : une scène par style ; autres : une grande mise en place (aura, ondes, particules) avant l'animation du sort. */
const ULTSTY = { u_h_uppercut:'upper', u_o_botte:'kick', u_o_sanglier:'ram', u_g_belier:'ram', u_r_verin:'punch', u_r_rail:'rail', u_s_crane:'skull', u_g_local:'quake', u_g_titan:'quake', u_s_liche:'quake' };
/* 17/12 : en mêlée (crowd) les mêmes scènes servent : échelle S selon la taille des personnages (≈ 0,5-1), sol propre à chaque combattant (rangs), textes ramenés dans l'arène */
const ultK = A => (typeof crowd !== 'undefined' && crowd) ? Math.max(0.5, Math.min(1, (A.k || 1)/1.1)) : 1;
const ultTx = (S, x, y, s, c, sz, ms) => text(Math.min(LW - 72, Math.max(72, x)), y, s, c, S < 1 ? Math.max(17, Math.round(sz*(0.62 + 0.38*S))) : sz, ms);
const ultRg = (S, x, y, r, c, w, ms) => ring(x, y, r*S, c, w, ms);
/* mêlée : les autres combattants s'effacent le temps de la scène (projecteur sur le lanceur et sa cible) ; rend la fonction qui les rétablit */
function ultSpot(A, D){
  if (typeof crowd === 'undefined' || !crowd) return () => {};
  const o = crowd.filter(x => x !== A && x !== D && !x.ko), a0 = o.map(x => x.alpha); o.forEach(x => tween(x, { alpha:Math.min(x.alpha, 0.38) }, 180));
  const back = () => { o.forEach((x, i) => { if (!x.ko) tween(x, { alpha:a0[i] == null ? 1 : a0[i] }, 260); }); ULTBACK = null; };
  ULTBACK = back; return back;
}
let ULTBACK = null; /* rétablit les combattants estompés si une scène d'ultime échoue */
let ULTSEEN = true;
function ultOut(e, A, D, col){
  const h = e.h || {}; if (h.r === 'hit') { D.hp = e.hp[1 - e.a]; D.net = false; impact(D, A.dir, h.dmg, true, col); if (h.stun) { D.stun = true; text(D.x, chest(D) - 100, 'Étourdi', '#ffe66b', 20); } if (h.heal) healFx(A, h.heal); }
  else { D.hp = e.hp[1 - e.a]; text(D.x, chest(D) - 70, h.r === 'dodge' ? 'Esquive' : 'Bloqué', '#9fe3ff', 22); }
}
async function ultSmash(e, A, D, uid){
  const eng = SK[uid].eng || uid, nm = SK[uid].n, col = SK[uid].c || '#ffd36b', fast = kfastU(), Z = fast ? 0.35 : 1, wt = ms => wait(ms*Z), tw = (o, ms, ez) => tween(A, o, Math.max(1, ms*Z), ez);
  let sty = ULTSTY[uid] || (eng === 'u_sang' ? 'drain' : 'slam'); if (eng === 'u_sang' && ULTSTY[uid]) sty = ULTSTY[uid];
  const S = ultK(A), gD = D.y, home = A.home ?? homeX(e.a), x0 = A.x, dir = A.dir, gap = sty === 'upper' ? 44 : sty === 'ram' ? 40 : 54, tx = D.x - dir*gap;
  holdHand(A, e.w, 0); const unspot = ultSpot(A, D);
  if (!fast) tween(G, { dark:0.5 }, 200);
  screenFlash(col, 0.35); CIRC.push({ x:A.x, y:A.y + 2, c:col, r:90*A.k, life:0, max:1400 });
  ultTx(S, Math.min(LW - 95, Math.max(95, A.x)), Math.max(A.y - 178*A.k, HUD_END + 40 - OY), nm.toUpperCase() + ' !', col, nm.length > 12 ? 24 : 30, 1400);
  const pcol = sty === 'drain' ? '#d4304a' : col;
  if (sty === 'upper' || sty === 'kick' || sty === 'punch') {
    await tw({ sq:0.34, arm:sty === 'kick' ? 0.4 : 2.5, armB:2.2, lean:0.25 }, 380); charge({ x:A.x + dir*18, y:A.y - (sty === 'kick' ? 30 : 46*A.k) }, 'spark', 360*Z, true);
    sfx('swing'); await anim(240*Z, u => { A.x = x0 + (tx - x0)*EASE.out(u); if (rnd() < 0.9) part({ x:A.x - dir*14, y:gD + 2, vx:-dir*(1 + rnd()*2), vy:-rnd()*1.2, size:4 + rnd()*4, max:380, kind:'dust' }); if (rnd() < 0.6) part({ x:A.x - dir*20, y:chest(A) + (rnd()-0.5)*30, vx:-dir*(3 + rnd()*3), vy:0, size:2.5, max:260, kind:'spark' }); });
    ultRg(S, tx + dir*10, chest(D), 130, '#ffffff', 8, 420); ultRg(S, tx + dir*10, chest(D), 90, col, 6, 520);
    if (sty === 'upper') { A.sq = -0.12; A.arm = -2.7; A.armB = -2.4; A.lean = -0.15; tween(A, { jump:46*S }, 130*Z);
      burst(tx + dir*18, chest(D) - 20, 40, 'spark', 9, 4, { ang:-Math.PI/2, spread:1.6, max:420 }); burst(tx + dir*18, gD, 16, 'dust', 5, 8, { ang:-Math.PI/2, spread:2.4, max:520, g:0.1 });
      shake(0.9); stop(Math.max(60, 190*Z)); screenFlash('#ffffff', 0.55);
      tween(D, { jump:210*S, lean:-1.2 }, 340*Z, 'out'); await wt(300);
      ultOut(e, A, D, col); ultTx(S, D.x, chest(D) - 130, 'UPPERCUT !', '#ffe66b', 32, 900); ultRg(S, D.x, chest(D), 170, col, 8, 500);
      await wt(160); await tween(D, { jump:0, lean:0 }, 280*Z, 'in'); burst(D.x, gD, 26, 'dust', 6, 9, { ang:-Math.PI/2, spread:3, max:700, g:0.12 }); shake(0.6); ultRg(S, D.x, gD + 4, 110, '#ffe2b0', 6, 400); }
    else { if (sty === 'kick') { A.arm = 0.2; tween(A, { lean:-0.35, sq:-0.05 }, 110*Z); } else { A.arm = 1.6; A.armB = 1.4; A.sq = 0.1; tween(A, { lean:-0.3 }, 110*Z); }
      burst(tx + dir*24, chest(D), 44, 'spark', 10, 4, { ang:dir > 0 ? 0 : Math.PI, spread:1.6, max:420 }); shake(1); stop(Math.max(60, 170*Z)); screenFlash('#ffffff', 0.5);
      ultOut(e, A, D, col); ultTx(S, D.x, chest(D) - 124, sty === 'kick' ? 'COUP DE BOTTE !' : 'PISTON !', '#ffe66b', 28, 900); const dx = D.x; tween(D, { x:dx + dir*120*S, lean:-0.9, jump:30*S }, 260*Z, 'out'); await wt(300); tween(D, { x:dx, lean:0, jump:0 }, 360*Z, 'io'); await wt(200); }
  } else if (sty === 'ram') {
    await tw({ sq:0.3, arm:1.2, armB:1.2, lean:0.35 }, 320); sfx('swing');
    await anim(620*Z, u => { A.x = x0 + (tx - x0)*EASE.io(u); A.lean = 0.35 + 0.15*Math.sin(u*20); if (rnd() < 0.95) part({ x:A.x - dir*18, y:gD + 2, vx:-dir*(2 + rnd()*3), vy:-rnd()*1.6, size:5 + rnd()*5, max:450, kind:'dust' }); });
    burst(tx + dir*22, chest(D), 50, 'spark', 10, 5, { ang:dir > 0 ? 0 : Math.PI, spread:2, max:450 }); ultRg(S, tx + dir*20, chest(D), 150, '#ffffff', 9, 450); ultRg(S, tx + dir*20, gD + 4, 180, col, 7, 600);
    shake(1.1); stop(Math.max(60, 190*Z)); screenFlash(col, 0.5); ultOut(e, A, D, col); ultTx(S, D.x, chest(D) - 124, 'CHARGE !', '#ffe66b', 30, 900);
    const dx = D.x; tween(D, { x:dx + dir*170*S, lean:-1.1, jump:50 }, 300*Z, 'out'); await wt(340); tween(D, { x:dx, lean:0, jump:0 }, 420*Z, 'io'); await wt(240);
  } else if (sty === 'rail' || sty === 'skull') {
    await tw({ arm:-1.4, armB:-1.2, sq:0.12, lean:0.15 }, 300); await charge({ x:A.x + dir*30, y:chest(A) }, sty === 'rail' ? 'elec' : 'smoke', 560*Z, true);
    sfx(sty === 'rail' ? 'bolt' : 'swing'); const y0 = chest(A), y1 = chest(D);
    if (sty === 'rail') { for (let i = 0; i < 60; i++) { const u = i/59; part({ x:A.x + dir*30 + (D.x - A.x - dir*30)*u, y:y0 + (y1 - y0)*u, vx:0, vy:(rnd()-0.5)*0.6, size:6 + rnd()*5, max:360 + rnd()*200, kind:'elec', drag:1 }); } screenFlash('#e8f6ff', 0.7); ultRg(S, A.x + dir*30, y0, 90, col, 8, 380); shake(0.5); await wt(110); }
    else { const p = { kind:'shot', st:'missile', c:col, pk:'smoke', x:A.x + dir*30, y:y0, dir }; PROJ.push(p); await tween(p, { x:D.x - dir*14, y:y1 - 6 }, 380*Z); PROJ.splice(PROJ.indexOf(p), 1); }
    burst(D.x, y1, 60, 'spark', 11, 4, { max:520 }); ultRg(S, D.x, y1, 160, '#ffffff', 9, 450); ultRg(S, D.x, y1, 120, col, 7, 560); shake(1); stop(Math.max(60, 170*Z)); screenFlash(col, 0.5);
    ultOut(e, A, D, col); ultTx(S, D.x, chest(D) - 124, sty === 'rail' ? 'TIR À RAIL !' : 'CRÂNE-BOULET !', '#ffe66b', 28, 900); const dx = D.x; tween(D, { x:dx + dir*130*S, lean:-0.9 }, 260*Z, 'out'); await wt(300); tween(D, { x:dx, lean:0 }, 340*Z, 'io'); await wt(200);
  } else if (sty === 'drain') {
    await tw({ sq:0.28, arm:1.0, armB:1.0, lean:0.3 }, 320); sfx('swing');
    await anim(260*Z, u => { A.x = x0 + (tx - x0)*EASE.out(u); if (rnd() < 0.8) part({ x:A.x - dir*16, y:chest(A) + (rnd()-0.5)*40, vx:-dir*(2 + rnd()*3), vy:0, size:3, max:300, kind:'blood' }); });
    A.arm = 1.6; A.armB = 1.4; tween(A, { lean:-0.3 }, 100*Z); burst(D.x, chest(D), 50, 'blood', 9, 5, { max:700 }); burst(D.x, chest(D), 30, 'spark', 8, 4, { max:400 }); ultRg(S, D.x, chest(D), 140, pcol, 9, 520); shake(0.9); stop(Math.max(60, 170*Z)); screenFlash(pcol, 0.5);
    ultOut(e, A, D, col); ultTx(S, D.x, chest(D) - 124, 'SAIGNÉE !', '#ff8a8a', 30, 900);
    for (let i = 0; i < 34; i++) { const u = rnd(); part({ x:D.x, y:chest(D) + (rnd()-0.5)*30, vx:(A.x - D.x)/26 + (rnd()-0.5)*1.5, vy:(chest(A) - chest(D))/26 + (rnd()-0.5)*1.5, size:3 + rnd()*3, max:520 + rnd()*200, kind:'blood', drag:1 }); } await wt(520);
  } else { /* slam / quake : bond colossal, onde de choc, éboulis */
    const big = sty === 'quake'; await tw({ sq:0.22, arm:-2.9, armB:-2.9 }, 380); await charge({ x:A.x, y:A.y - 170*A.k }, big ? 'smoke' : 'fire', 460*Z, true); sfx('swing');
    A.sq = -0.12; await anim(560*Z, u => { A.x = x0 + (tx - x0)*EASE.io(u); A.jump = Math.sin(Math.PI*u)*(big ? 260 : 210)*S; if (rnd() < 0.5) part({ x:A.x - dir*10, y:A.y - A.jump + 20, vx:-dir*1.5, vy:1, size:5, max:300, kind:'fire' }); });
    A.jump = 0; A.sq = 0.24; A.arm = 1.6; A.armB = 1.2;
    for (const [r, c, w] of [[big ? 330 : 240, '#ffffff', 11], [big ? 250 : 180, col, 9], [140, '#ffe2b0', 7]]) ultRg(S, tx + dir*20, gD + 4, r, c, w, 700);
    burst(tx + dir*20, gD, 70, 'dust', 8, 11, { ang:-Math.PI/2, spread:3.2, max:900, g:0.12 }); burst(tx + dir*20, gD, 36, 'shard', 10, 6, { ang:-Math.PI/2, spread:3, g:0.22, max:900 });
    for (let i = 1; i <= 6; i++) { const d2 = i*34*S; burst(tx + dir*20 + d2, gD, 5, 'dust', 4, 7, { ang:-Math.PI/2, spread:2.5, max:520, g:0.1 }); burst(tx + dir*20 - d2, gD, 5, 'dust', 4, 7, { ang:-Math.PI/2, spread:2.5, max:520, g:0.1 }); await wt(28); }
    shake(big ? 1.6 : 1.2); stop(Math.max(80, 230*Z)); screenFlash(col, 0.65); ultOut(e, A, D, col); ultTx(S, D.x, chest(D) - 130, big ? 'SÉISME !' : 'ÉCRASEMENT !', '#ffe66b', 32, 900); tween(D, { jump:46*S }, 140*Z).then(() => tween(D, { jump:0 }, 200*Z, 'in')); await wt(560);
  }
  if (!fast) tween(G, { dark:0 }, 260); unspot();
  A.sq = 0; A.arm = 0.35; A.armB = 0.2; A.lean = 0; A.jump = 0; await runTo(A, home, true);
}
/* 17/12 : mise en scène propre à chaque ultime (en plus de la mise en place générique) */
/* 31/12 : ULTIMES PAR ARME, mise en scène des tirs (famille distance) : Volée d'éclats (rafale de projectiles empoisonnés), Trait perforant (un seul tir chargé, énorme), Averse de traits (les flèches tombent du ciel) */
async function uwVolley(e, A, D){
  const id = e.ux, Z = kfastU() ? 0.35 : 1, col = SK[id].c || '#ffd36b', arrow = e.w === 'arc' || !!(SK[e.w] && (SK[e.w].shot || SK[e.w].gun)), S = ultK(A), hits = e.hits || [];
  const rain = id === 'u_w_pluiefl', big = id === 'u_w_trait';
  CURW = e.w; sfx('swing');
  if (big) { await tween(A, { arm:1.5, lean:-0.14 }, 300*Z); charge({ x:handOf(A).x + A.dir*40*A.k, y:handOf(A).y }, 'spark', 520*Z, true); ring(A.x + A.dir*40*A.k, chest(A), 60*A.k, col, 5, 520*Z); await wait(480*Z); }
  else await tween(A, { arm:rain ? -2.6 : 1.5, lean:rain ? -0.2 : -0.1 }, 220*Z);
  const hd = handOf(A);
  const fly = async (h, i) => { await wait(i*(rain ? 90 : 75)*Z); if (D.hp <= 0 && h.r === 'hit' && i > 0 && false) return; sfx('throw'); const dodge = h.r === 'dodge', sy = (i - (hits.length - 1)/2)*(rain ? 0 : 7), tx = dodge ? D.x + A.dir*(60 + rnd()*90) : D.x - A.dir*8 + (rnd() - 0.5)*(rain ? 90 : 10), ty = dodge ? chest(D) + (rnd() - 0.5)*60 : chest(D) + (rnd() - 0.5)*(rain ? 20 : 26);
    const p = rain ? { kind:'arrow', x:tx - A.dir*30, y:-30, dir:A.dir, ang:Math.PI/2 - A.dir*0.25, sc:1.2 } : { kind:arrow ? 'arrow' : 'star', x:hd.x + A.dir*(30 + (big ? 14 : 0))*A.k, y:hd.y + sy, dir:A.dir, ang:Math.atan2(ty - (hd.y + sy), Math.abs(tx - hd.x))*0.7, sc:big ? 2.6 : 1.3, fx:id === 'u_w_volee' || big ? (big ? 'fire' : 'tox') : undefined }; PROJ.push(p);
    if (!rain && !arrow) p.sc = 1;
    await tween(p, rain ? { x:tx, y:ty } : { x:tx, y:ty }, (rain ? 300 : big ? 200 : 230)*Z, rain ? 'in' : 'lin'); PROJ.splice(PROJ.indexOf(p), 1);
    outcome(A, D, h, e); if (h.r === 'hit') { burst(D.x, chest(D), big ? 26 : 8, 'spark', big ? 8 : 4, 3, { max:300 }); if (big) { ultRg(S, D.x, chest(D), 130, col, 7, 520); shake(0.7); stop(Math.max(50, 140*Z)); } else if (i % 2 === 0) ring(tx, ty, 26*D.k, col, 3, 220); } };
  await Promise.all(hits.map(fly));
  await wait(120*Z); await tween(A, { arm:0.35, lean:0 }, 200*Z);
}
function ultFlair(eng, A, D, col, Z){
  const S = ultK(A), gD = D.y, gA = A.y, dir = A.dir, wt = (f, ms) => { wait(ms*Z).then(f); };
  if (eng === 'u_jugement') { /* pilier de lumière + foudre sur la cible */
    for (let i = 0; i < 70; i++) wt(() => part({ x:D.x + (rnd()-0.5)*26*S, y:gD - rnd()*LH, vx:(rnd()-0.5)*0.6, vy:-1 - rnd()*2, size:5 + rnd()*5, max:520, kind:'elec', drag:1 }), i*7);
    wt(() => { ultRg(S, D.x, gD + 4, 150, '#ffffff', 9, 520); ultRg(S, D.x, gD + 4, 230, col, 7, 700); screenFlash('#fff6c0', 0.6); shake(1); burst(D.x, chest(D), 40, 'spark', 10, 4, { max:520 }); }, 420);
  } else if (eng === 'u_pluie') { /* averse de météores sur tout l'écran */
    for (let i = 0; i < 26; i++) wt(() => { const x = D.x + (rnd()-0.5)*340*S; for (let k = 0; k < 9; k++) part({ x:x - k*7, y:-20 - k*9, vx:2.4 + rnd(), vy:7 + rnd()*2, size:9 - k*0.6, max:520, kind:'fire', drag:1 }); wt(() => { burst(x + 160, gD, 10, 'dust', 5, 6, { ang:-Math.PI/2, spread:2.6, max:420, g:0.1 }); ultRg(S, x + 160, gD + 4, 60, col, 5, 380); shake(0.35); }, 420); }, i*38);
  } else if (eng === 'u_zero') { /* éruption de cristaux de givre */
    for (let i = 0; i < 9; i++) wt(() => { const x = D.x + (i - 4)*30*S; burst(x, gD, 8, 'shard', 7, 7, { ang:-Math.PI/2, spread:0.9, max:700, g:0.18 }); burst(x, gD - 20, 6, 'snow', 3, 2, { max:900 }); }, i*45);
    wt(() => { ultRg(S, D.x, gD + 4, 220, '#bfeaff', 8, 700); ultRg(S, D.x, chest(D), 140, col, 6, 600); screenFlash('#cfeeff', 0.5); shake(0.7); }, 300);
  } else if (eng === 'u_phenix') { /* ailes de flammes */
    for (let i = 0; i < 40; i++) wt(() => { const sd = i % 2 ? 1 : -1; part({ x:A.x + sd*8, y:chest(A) - rnd()*20, vx:sd*(2 + rnd()*3.5), vy:-2 - rnd()*3, size:8 + rnd()*7, max:700, kind:'fire', drag:1 }); }, i*14);
    wt(() => { ultRg(S, A.x, chest(A), 170, '#ffb44a', 8, 650); screenFlash('#ff9a3c', 0.4); }, 200);
  } else if (eng === 'u_mur') { /* plaques d'acier qui se referment */
    for (let i = 0; i < 6; i++) wt(() => { const a = (i/6)*Math.PI*2; burst(A.x + Math.cos(a)*46*A.k, chest(A) + Math.sin(a)*52*A.k, 6, 'shard', 4, 3, { max:520 }); ultRg(S, A.x + Math.cos(a)*46*A.k, chest(A) + Math.sin(a)*52*A.k, 36, '#e6edf5', 4, 400); }, i*60);
    wt(() => { ultRg(S, A.x, chest(A), 120, col, 9, 700); shake(0.5); }, 380);
  } else if (eng === 'u_meute') { /* ruée de poussière jusqu'à la cible */
    for (let i = 0; i < 46; i++) wt(() => { const u = i/45; part({ x:A.x + (D.x - A.x)*u, y:gA + 2, vx:dir*1.5, vy:-rnd()*1.4, size:6 + rnd()*6, max:520, kind:'dust' }); if (i % 6 === 0) shake(0.25); }, i*16);
  } else if (typeof ULW !== 'undefined' && ULW[eng]) { /* ultimes par arme : mise en place propre à chaque famille */
    const fam = ULW[eng].fam;
    if (eng === 'u_w_lames' || eng === 'u_w_ombres' || eng === 'u_w_assassin') { for (let i = 0; i < 4; i++) wt(() => { ultRg(S, A.x, chest(A), 60 + i*38, i % 2 ? '#ffffff' : col, 4, 420); burst(A.x, chest(A), 14, 'spark', 8, 3, { max:380 }); }, i*70); if (eng === 'u_w_ombres') for (let i = 0; i < 36; i++) wt(() => part({ x:A.x + (rnd()-0.5)*60, y:gA - rnd()*90*A.k, vx:(rnd()-0.5)*1.2, vy:-0.6 - rnd(), size:6 + rnd()*6, max:600, kind:'ember', drag:1 }), i*12); if (eng === 'u_w_assassin') wt(() => screenFlash('#ff2a4a', 0.4), 200); }
    else if (fam === 'di') { for (let i = 0; i < 3; i++) wt(() => ultRg(S, A.x + dir*30*A.k, chest(A), 50 + i*40, col, 4, 380), i*90); if (eng === 'u_w_pluiefl') for (let i = 0; i < 24; i++) wt(() => part({ x:D.x + (rnd()-0.5)*220, y:-10, vx:(rnd()-0.5)*0.5, vy:3 + rnd()*2, size:3 + rnd()*3, max:500, kind:'snow', drag:1 }), i*18); }
    else if (eng === 'u_w_dragon') { for (let i = 0; i < 40; i++) wt(() => part({ x:A.x + dir*(10 + rnd()*40)*A.k, y:chest(A) - rnd()*70*A.k, vx:dir*(0.5 + rnd()*2), vy:-1 - rnd()*2, size:7 + rnd()*7, max:700, kind:'fire', drag:1 }), i*12); wt(() => screenFlash('#ff7a2a', 0.4), 160); }
    else if (eng === 'u_w_moulinet') { for (let i = 0; i < 5; i++) wt(() => { ultRg(S, A.x, chest(A), 70 + i*30, '#e6edf5', 5, 420); burst(A.x, chest(A), 10, 'shard', 7, 3, { max:360 }); }, i*70); }
    else if (fam === 'co') { for (let i = 0; i < 12; i++) wt(() => burst(A.x + dir*(10 + i*((D.x - A.x)*dir/12)), gA, 8, 'dust', 5, 7, { ang:-Math.PI/2, spread:2.4, max:620, g:0.12 }), i*30); wt(() => shake(0.8), 380); }
    else if (fam === 'pe') { for (let i = 0; i < 30; i++) wt(() => part({ x:A.x + dir*i*((D.x - A.x)*dir/30), y:chest(A) + (rnd()-0.5)*14, vx:dir*(3 + rnd()*3), vy:0, size:3 + rnd()*3, max:300, kind:'spark', drag:1 }), i*8); }
    else if (fam === 'sp') { for (let i = 0; i < 5; i++) wt(() => { ultRg(S, A.x + dir*20*A.k, chest(A), 50 + i*28, col, 4, 380); burst(A.x + dir*20*A.k, chest(A), 8, eng === 'u_w_etreinte' ? 'tox' : 'shard', 6, 3, { max:380 }); }, i*70); }
  } else if (eng === 'u_fureur') { /* aura rouge qui bat */
    for (let i = 0; i < 4; i++) wt(() => ultRg(S, A.x, chest(A), 100 + i*30, '#ff4a4a', 7, 620), i*160);
    for (let i = 0; i < 40; i++) wt(() => part({ x:A.x + (rnd()-0.5)*50, y:A.y, vx:(rnd()-0.5)*0.8, vy:-1.5 - rnd()*2.5, size:5 + rnd()*5, max:700, kind:'ember', drag:1 }), i*14);
    wt(() => { screenFlash('#ff2a2a', 0.45); shake(0.6); }, 150);
  }
}
async function ultPrelude(e, A, D, uid){
  const S = ultK(A), col = SK[uid].c || '#ffd36b', fast = kfastU(), Z = fast ? 0.35 : 1; e.fn = SK[uid].n;
  screenFlash(col, 0.4); shake(0.5); if (!fast) tween(G, { dark:0.45 }, 200); const unspot = ultSpot(A, D); wait(1700*Z).then(unspot);
  CIRC.push({ x:A.x, y:A.y + 2, c:col, r:110*A.k, life:0, max:1500 });
  for (const [r, c, w, d] of [[120, '#ffffff', 6, 0], [190, col, 8, 120], [270, col, 5, 260]]) wait(d*Z).then(() => ultRg(S, A.x, A.y - 60*A.k, r, c, w, 600));
  burst(A.x, A.y - 4, 40, 'spark', 7, 4, { ang:-Math.PI/2, spread:2.6, max:700, jx:40 });
  tween(A, { jump:30*S, sq:-0.06, arm:-2.7, armB:-2.7 }, 220*Z).then(() => tween(A, { jump:0, sq:0 }, 200*Z, 'in'));
  ultFlair(SK[uid].eng || uid, A, D, col, Z);
  await charge({ x:A.x, y:A.y - 150*A.k }, 'spark', 520*Z, true);
}
async function ultScene(e, A, D){
  const uid = e.ux; if (!SK[uid]) return false;
  try { if (e.k === 'smash') { await ultSmash(e, A, D, uid); return true; }
    if (!ULTSEEN && ['melee', 'bolt', 'meteor', 'ice', 'fire', 'potion'].includes(e.k)) { ULTSEEN = true; await ultPrelude(e, A, D, uid); } } catch (err) { console.warn('ultime', err); if (ULTBACK) ULTBACK(); }
  return false;
}
function paSync(e){ try { if (!e || !e.pi || typeof pcolBox === 'undefined') return; for (let i = 0; i < 2; i++) { const pc = pcolBox[i], st = e.pi[i]; if (!pc || !st) continue; pc.querySelectorAll('.pcb[data-k]').forEach(b => { const k = b.dataset.k, off = st[1].includes(k), on = st[0].includes(k); b.classList.toggle('pas-off', off); b.classList.toggle('pas-on', on); }); } } catch (er) {} } /* 22/12 : passifs grisés quand leur condition n'est pas remplie, colorés (liseré) quand ils jouent */
const FLSH = { f:0 }; let KOPRE = null; /* 31/12 : action qui vient de porter le coup fatal (le K.O. démarre pendant son retour ; la victoire l'attend) */
async function play(e){ /* 31/12 : filet de sécurité de POSE : quelle que soit l'animation (sort, technique, ultime, erreur), chaque cogneur debout revient bras devant, arme devant */
  try { return await play0(e); }
  finally { try { for (const s of fs) { if (!s || s.down || s.ko || s.hp <= 0) continue; const off = (s.arm != null && Math.abs(s.arm - 0.35) > 0.06) || (s.armB != null && Math.abs(s.armB - 0.2) > 0.06) || Math.abs(s.lean || 0) > 0.05 || Math.abs(s.tw || 0) > 0.05 || Math.abs(s.sq || 0) > 0.05; if (off) tween(s, { arm:0.35, armB:0.2, lean:0, tw:0, sq:0 }, 150); } } catch (_) {} }
}
async function play0(e){
  paSync(e); logHook(e); CWHY = e.why || '';
  SPQ = (QSPK[e.k] || e.k === 'wt') && !e.ux ? (e.q || 0) : (e.ux || (e.k === 'ult' && e.id)) ? Math.max(0, Math.min(4, (typeof rarOf === 'function' ? rarOf(e.ux || e.id) : 0) || 0)) : 0; /* ultimes : la rareté de l'ultime */ if (e.k === 'ice' || e.fx === 'ice') { const Dq = fs[1 - (e.a ?? 0)]; if (Dq) Dq.fq = SPQ; }
  if (SPQ > 1 && QSPK[e.k] === 'givre') for (let i = 0; i < SPQ*5; i++) { const Dq = fs[1 - (e.a ?? 0)]; if (Dq) part({ x:Dq.x + (rnd()-0.5)*160, y:Dq.y - 200 - rnd()*60, vx:(rnd()-0.5)*0.6, vy:0.5 + rnd()*0.8, size:3 + rnd()*3, max:1500, kind:'snow' }); }
  { const fa = fs[e.a ?? 0], fd = fs[1 - (e.a ?? 0)]; if (fa && fd) { PANA = -fa.dir*0.4; PAND = fa.dir*0.4; } } /* panoramique : lanceur à gauche = son à gauche */
  const rsk0 = raceSkin(e), rsk = ['emp', 'missile', 'plasma'].includes(rsk0) ? rsk0 : '', beamS = e.k === 'bolt' && beamKind(e); /* faisceaux et sorts de race : leur propre son (plus le tonnerre générique) */
  if (rsk === 'emp') sfx('emp'); else if (rsk === 'missile') sfx('missile'); else if (rsk === 'plasma') sfx('plasma');
  if (SFXK[e.k] && !beamS && !rsk) sfx(SFXK[e.k]);
  if (e.fx && !beamS && !rsk) { const q = { fire:'fire', ice:'ice', gas:'tox', tox:'tox', bolt:'bolt' }[e.fx]; if (q) sfx(q); }
  const A = fs[e.a ?? 0], D = fs[1 - (e.a ?? 0)];
  if (A && !quiet && !skipNow && !reduce && fs.length === 2) CIRC.push({ x:A.x, y:A.y + 2, c:'#ffd84a', r:40*A.k, life:0, max:520 }); /* anneau d'acteur */
  if (A && D && !crowd && !quiet && !skipNow && !reduce && fs.length === 2 && !['potion', 'ult', 'wdrop'].includes(e.k) && D !== A) { CIRC.push({ x:D.x, y:D.y + 2, c:'#ff5a4a', r:46*D.k, life:0, max:620 }); } /* 22/12 : marqueur de CIBLE (anneau rouge au sol sous l'adversaire visé, en plus de l'anneau doré de l'acteur) */
  if (e.k === 'ult') ULTSEEN = false; else if (e.ux && await ultScene(e, A, D)) return;
  if (e.thr && e.follow && (e.k === 'melee' || e.k === 'wt')) { /* arme à distance après un coup de mêlée : on se remet en position avant de lancer */ const hm = A.home ?? homeX(e.a ?? 0); if (Math.abs(A.x - hm) > 12) { if (A.homeY != null) tween(A, { y:A.homeY }, 260, 'io'); await runTo(A, hm, true); } }
  if (e.k === 'melee') {
    const home = A.home ?? homeX(e.a), W = e.w ? SK[e.w] : null, bare = e.w ? null : [A.weapon, A.weapon2]; // coup sans arme (désarmé, ultime des compagnons) : les mains sont vides le temps du coup
    const hh = e.w ? holdHand(A, e.w, e.hand) : 0; if (bare) { A.weapon = A.weapon2 = null; }
    if (W && !e.fast && !e.ux && !e.follow && !(typeof meleeOn !== 'undefined' && meleeOn)) text(A.x, Math.max(A.y - 304*A.k, HUD_END + 40 - OY), (castIcon(W.n) || '⚔️') + ' ' + W.n, '#ffffff', W.n.length > 13 ? 19 : 22, 900); /* 21/12 : le coup d'arme normal est annoncé au-dessus de celui qui frappe (ennemi compris) */
    const T = e.tp != null && D.pets[e.tp] ? D.pets[e.tp] : D;
    if (e.fast) { cast(A, e.ux ? SK[e.ux].n : 'Rafale', e.ux ? (SK[e.ux].c || '#ff8a8a') : '#ff8a8a'); await wait(e.ux ? 120 : 450); }
    if (e.ux && typeof ULW !== 'undefined' && ULW[e.ux] && ULW[e.ux].fam === 'di') { await uwVolley(e, A, D); }
    else if (e.thr) { await throwStar(A, T, e.hits[0], e); await wait(e.more ? 70 : 160); }
    else {
      const gap = (W && W.reach ? 120 : e.w && e.w !== 'dague' ? 74 : 58)*(T.isPet ? 0.75 : 1);
      if (!((e.follow || e.chain) && Math.abs(A.x - (T.x - A.dir*gap)) < 12)) await runTo(A, T.x - A.dir*gap); // deuxième arme : on reste au contact et on enchaîne
      if (e.follow) { text(A.x + A.dir*10, chest(A) - 128, 'Et de l’autre main !', '#ffd36b', 15, 700); }
      for (const h of e.hits) { await strike(A, T, h, e.fast, e, e.w, hh); if (e.ux && ULW[e.ux] && h.r === 'hit') ring(T.x, chest(T), 34*T.k, SK[e.ux].c || '#fff', 3, 240); if (T.hp <= 0) break; if (e.fast) await wait(40); }
      if (e.c) { await wait(80); holdHand(D, e.cw, 0); /* 23/12 : la riposte est ANNONCÉE avant le coup (icône + nom, anneau doré, courte pause) */ text(D.x, Math.max(D.y - 168*D.k, HUD_END + 40 - OY) + 6, '↩️ Riposte !', '#ffd36b', 27, 1000); ring(D.x, D.y - 8, 70*D.k, '#ffd36b', 5, 420); sfx('swing'); await wait(kfastU() ? 120 : 380); await strike(D, A, e.c, false, e, e.cw); }
      if (e.more || e.stay) await wait(e.stay ? 60 : 110); else { await wait(160); await runTo(A, home, true); }
    }
    if (bare) { A.weapon = bare[0]; A.weapon2 = bare[1]; }
  } else if (e.k === 'pet') {
    const Pt = fs[e.a].pets[e.p]; if (!Pt) return;
    if (!e.fast && !(typeof meleeOn !== 'undefined' && meleeOn)) { const pn = SK[Pt.id] && SK[Pt.id].n; if (pn) text(Pt.x, Math.max(Pt.y - 120*(Pt.k || 1), HUD_END + 40 - OY), (ICO[Pt.id] || '🐾') + ' ' + ((fs[e.a].f.pnm && fs[e.a].f.pnm[Pt.id]) || pn), '#ffffff', 17, 800); } /* 23/12 : l'action d'un familier est annoncée au-dessus de lui (nom ou surnom) */
    const RG = petShot(Pt.id);
    if (RG) { // tir à distance : le compagnon reste en place
      await tween(Pt, { lean:-0.25, bite:1 }, 110);
      const volley = RG.n || 1, fly1 = async (i) => {
        const p = { kind:'shot', st:RG.st, c:RG.c, pk:RG.pk, x:Pt.x + Pt.dir*22*Pt.k, y:petMuzzle(Pt) + i*6, dir:Pt.dir }; PROJ.push(p); sfx(RG.st === 'missile' ? 'missile' : RG.st === 'laser' ? 'gun' : 'swing');
        if (RG.st === 'missile') { /* 19/12 : le missile part DROIT sur sa cible (plus d'arc) */
          await tween(p, { x:D.x - Pt.dir*14, y:chest(D) - 8 + i*8 }, 330, 'in');
        } else await tween(p, { x:D.x - Pt.dir*14, y:chest(D) - 8 + i*8 }, RG.st === 'laser' ? 170 : 300);
        PROJ.splice(PROJ.indexOf(p), 1); burst(p.x, p.y, 10, RG.pk === 'fire' ? 'fire' : RG.pk === 'frost' ? 'frost' : RG.pk === 'tox' ? 'tox' : 'spark', 4, 6, { max:380 }); ring(p.x, p.y, RG.st === 'missile' ? 60 : 34, RG.c, 4, 260);
      };
      for (let i = 0; i < volley - 1; i++) { fly1(i); await wait(130); }
      await fly1(volley - 1);
      outcome(Pt, D, e.h, e);
      if (e.h.pheal) healFx(fs[e.a], e.h.pheal);
      await tween(Pt, { lean:0, bite:0 }, 140, 'in'); await wait(120);
      return;
    }
    const back = Pt.hx;
    await runTo(Pt, D.x - Pt.dir*(BIGP.has(Pt.id) ? 62 : 44));
    await tween(Pt, { jump:BIGP.has(Pt.id) ? 10 : 26, lean:-0.4, bite:1 }, 130);
    if (BIGP.has(Pt.id)) { shake(0.4); burst(D.x, GY, 14, 'dust', 4, 8, { ang:-Math.PI/2, spread:2.5, max:600 }); }
    outcome(Pt, D, e.h, e);
    if (e.h.pheal) healFx(fs[e.a], e.h.pheal);
    await tween(Pt, { jump:0, lean:0, bite:0 }, 140, 'in');
    await wait(120); await runTo(Pt, back, true);
  } else if (e.k === 'smash') {
    holdHand(A, e.w, 0); const home = A.home ?? homeX(e.a), x0 = A.x, tx = D.x - A.dir*46;
    cast(A, 'Bond écrasant', '#ff8a8a'); await wait(350);
    await tween(A, { sq:0.2, arm:-0.5, armB:-0.5 }, 160);
    burst(A.x, A.y, 12, 'dust', 3, 7, { up:1, max:500, jx:30 });
    A.sq = -0.12; A.arm = -2.7; A.armB = -2.7;
    await anim(560, u => { A.x = x0 + (tx - x0)*EASE.io(u); A.jump = Math.sin(Math.PI*u)*140; });
    A.jump = 0; A.sq = 0.22; A.arm = 1.6; A.armB = 1.2;
    ring(tx + A.dir*20, GY + 4, 140, '#ffe2b0', 8, 450); ring(tx + A.dir*20, GY + 4, 90, '#ffffff', 5, 300);
    burst(tx + A.dir*20, GY, 34, 'dust', 6, 9, { ang:-Math.PI/2, spread:3, max:700, g:0.12 });
    shake(0.85); stop(130);
    const h = e.h;
    if (h.r === 'hit') { D.hp = e.hp[1 - e.a]; D.net = false; impact(D, A.dir, h.dmg, true, '#ffe2b0'); if (h.stun) { D.stun = true; text(D.x, chest(D) - 100, 'Étourdi', '#ffe66b', 20); } if (h.heal) healFx(A, h.heal); }
    else if (h.r === 'dodge') { text(D.x, chest(D) - 70, '💨 Esquive', '#9fe3ff', 22); sfx('dodge'); const dx = D.x; tween(D, { x:dx + A.dir*40, jump:26 }, 150).then(() => tween(D, { jump:0 }, 120, 'in')).then(() => tween(D, { x:dx }, 220)); }
    else { text(D.x, chest(D) - 70, h.guard ? '🛡 Gardé !' : '🛡 Bloqué', '#7fd3ff', 22); sfx('block', (isShield(D.weapon) || isShield(D.weapon2)) ? 'shield' : 'soft'); ring(D.x - A.dir*26, chest(D), 54, '#7fd3ff', 6, 320); }
    await tween(A, { sq:0, arm:0.35, armB:0.2 }, 220);
    await wait(180);
    A.dir *= -1; await anim(380, u => { A.x = tx + (home - tx)*u; A.jump = Math.sin(Math.PI*u)*40; }); A.jump = 0; A.dir *= -1;
  } else if (e.k === 'fire' || e.k === 'ice' || e.k === 'toxic') {
    const fire = e.k === 'fire', tox = e.k === 'toxic';
    cast(A, e.fn || (fire ? 'Boule de feu' : tox ? 'Nuage toxique' : 'Souffle de givre'), fire ? '#ff7a2f' : tox ? '#9be15d' : '#7fd3ff');
    await tween(A, { arm:1.45, armB:1.25, lean:-0.12 }, 180);
    const h = handOf(A);
    await charge(h, fire ? 'fire' : tox ? 'heal' : 'frost', 380, fire);
    const p = { kind:fire ? 'fire' : tox ? 'tox' : 'ice', x:h.x, y:h.y, dir:A.dir, q:SPQ }; PROJ.push(p);
    A.lean = 0.2; tween(A, { lean:0 }, 200);
    await spFly(e, p, D, A, fire ? 430 : tox ? 520 : 380);
    PROJ.splice(PROJ.indexOf(p), 1);
    const x = p.x, y = p.y;
    D.hp = e.hp[1 - e.a]; knock(D, A.dir);
    if (fire) {
      screenFlash('#ff9a3c', 0.22); ring(x, y, 80, '#ffb347', 7, 420);
      burst(x, y, 50, 'fire', 5, 9, { max:650, up:0.6 }); burst(x, y, 22, 'ember', 6, 2, { max:1100, g:0.05, drag:0.97 }); burst(x, y, 12, 'smoke', 1.5, 12, { up:1, max:1200 });
      D.burn = e.hp[1 - e.a] > 0 ? 3 : 0;
      if (e.thermal) { D.frozen = false; burst(x, y, 26, 'shard', 7, 5, { g:0.2, max:900 }); ring(x, y, 130, '#ffffff', 9, 500); screenFlash('#ffffff', 0.5); shake(0.4); }
      text(D.x, chest(D) - 60, String(e.dmg), '#ffb347', e.thermal ? 36 : 28);
      if (SPQ >= 2) { burst(x, y, 16 + 6*SPQ, 'ember', 8, 3, { max:1300, g:-0.04, up:1.2, jx:30 }); ring(x, y, 120, '#ff6a2a', 5, 520); }
      if (SPQ >= 3) { await wait(90); ring(x, y, 170, '#ffd24a', 8, 560); burst(x, y, 40, 'fire', 4, 14, { max:900, up:1.8, jx:26, jy:40 }); CIRC.push({ x:D.x, y:D.y + 2, c:'#ff6a2a', r:60*D.k, life:0, max:1400 }); }
      if (SPQ >= 4) { screenFlash('#fff1c0', 0.5); ring(x, y, 240, '#fff1c0', 12, 700); burst(x, y, 60, 'fire', 8, 12, { max:800, up:0.4 }); shake(0.9); }
      shake(0.55); stop(90);
    } else if (tox) {
      ring(x, y, 90, '#9be15d', 7, 500); screenFlash('#9be15d', 0.15);
      burst(x, y, 40, 'tox', 3, 7, { max:1300, up:0.3, jx:40, jy:60, drag:0.97 }); burst(x, y, 20, 'heal', 3, 3, { max:500 });
      D.tox = e.hp[1 - e.a] > 0 ? 4 : 0; D.bld = false;
      text(D.x, chest(D) - 60, '☠ ' + e.dmg, '#c8ff8a', 20, 900, { pop:1.15, drift:24, ink:'#1d4a12' }); text(D.x, chest(D) - 95, 'Empoisonné !', '#9be15d', 22, 1100);
      if (SPQ >= 2) { burst(x, y, 14 + 6*SPQ, 'heal', 2, 5, { max:1500, up:1.4, jx:50, jy:30, drag:0.98 }); ring(x, y, 130, '#b8f06a', 5, 640); }
      if (SPQ >= 3) { CIRC.push({ x:D.x, y:D.y + 2, c:'#9be15d', r:80*D.k, life:0, max:1800 }); burst(x, y, 30, 'tox', 2, 9, { max:1700, up:0.6, jx:70, jy:50, drag:0.98 }); }
      if (SPQ >= 4) { await wait(120); ring(x, y, 210, '#d4ff7a', 10, 760); burst(x, y, 50, 'tox', 5, 8, { max:1200 }); screenFlash('#c8ff8a', 0.3); shake(0.6); }
      shake(0.35); stop(70);
    } else {
      ring(x, y, 70, '#bfeaff', 6, 400);
      burst(x, y, 26, 'shard', 6, 4.5, { g:0.22, max:900 }); burst(x, y, 30, 'frost', 4, 3, { max:600 });
      text(D.x, chest(D) - 60, String(e.dmg), '#bfeaff', 26);
      if (e.freeze) { D.frozen = true; text(D.x, chest(D) - 95, 'Gelé !', '#7fd3ff', 24, 1100); screenFlash('#bfeaff', 0.25); }
      shake(0.4); stop(70);
    }
    if (e.fn) fxPost(e, D);
    if (e.heal) healFx(A, e.heal);
    await tween(A, { arm:0.35, armB:0.2, lean:0 }, 220);
    await wait(150);
  } else if (e.k === 'meteor' && /trou noir/i.test(e.fn || '')) { /* 19/12 : Trou noir = vide qui aspire (sphère sombre, débris qui convergent, effondrement), pas un météore */
    cast(A, e.fn || 'Trou noir', '#7a5cff');
    await tween(A, { arm:-2.6, armB:-2.6, sq:-0.05 }, 240);
    tween(G, { dark:0.7 }, 500);
    const hx = D.x, hy = chest(D) - 10, R0 = 110 + SPQ*6;
    CIRC.push({ x:hx, y:D.y + 2, c:'#3a1c78', r:100*D.k, life:0, max:2100 });
    await anim(1000, (t) => {
      for (let i = 0; i < 3; i++) { const a = rnd()*Math.PI*2, r = R0*(0.7 + rnd()*0.5); part({ x:hx + Math.cos(a)*r, y:hy + Math.sin(a)*r*0.8, vx:-Math.cos(a)*3.6, vy:-Math.sin(a)*2.9, size:3 + rnd()*3, max:430, kind:rnd() < 0.5 ? 'elec' : 'smoke' }); }
      if (rnd() < 0.25) ring(hx, hy, 46, '#8a60d0', 3, 260);
    });
    const sph = { x:hx, y:hy }; for (let i = 0; i < 4; i++) wait(40*i).then(() => ring(hx, hy, 30 + i*14, '#0d0620', 10 - i*2, 360));
    screenFlash('#ffffff', 0.3); shake(0.9); sfx('bolt');
    burst(hx, hy, 34, 'elec', 8, 6, { max:620, drag:0.97 }); ring(hx, hy, 150, '#a68aff', 7, 560); ring(hx, hy, 100, '#ffffff', 4, 380);
    D.flash = 1; tween(D, { flash:0 }, 300); D.sq = 0.16; tween(D, { sq:0 }, 260);
    D.hp = e.hp[1 - e.a]; fxPost(e, D);
    text(D.x, chest(D) - 60, String(e.dmg), '#c8b4ff', e.sup ? 40 : 32);
    if (e.heal) healFx(A, e.heal);
    tween(G, { dark:0 }, 700); await wait(420); await tween(A, { arm:0.35, armB:0.2, sq:0, lean:0 }, 240);
  } else if (e.k === 'bolt' && /aurore/i.test(e.fn || '')) { /* 19/12 : Lame de l'aurore = colonne de lumière dorée qui descend du ciel, soleil levant, la vie revient au lanceur */
    cast(A, e.fn || 'Lame de l’aurore', '#ffe28a');
    await tween(A, { arm:-2.9, armB:-2.9, sq:-0.05 }, 220);
    const hx = A.x, hy = A.y - 150*A.k;
    CIRC.push({ x:D.x, y:D.y + 2, c:'#ffd24a', r:80*D.k, life:0, max:1500 });
    await anim(520, () => { part({ x:hx + (rnd()-0.5)*40, y:hy + (rnd()-0.5)*20, vx:(rnd()-0.5)*2, vy:-1 - rnd()*2, size:3 + rnd()*4, max:380, kind:'heal' }); if (rnd() < 0.5) ring(hx, hy, 30, '#ffe28a', 3, 260); });
    const top = -OY - 40, ex0 = D.x, ey0 = chest(D);
    for (let i = 0; i < 1 + (SPQ >= 3 ? 1 : 0); i++) {
      BEAMS.push({ x0:ex0, y0:top, x1:ex0, y1:ey0, c:'#ffe28a', life:0, max:480, w:20 + SPQ*2, wob:0 });
      BEAMS.push({ x0:ex0 - 14, y0:top, x1:ex0 - 8, y1:ey0, c:'#fff6c8', life:0, max:420, w:7, wob:0 });
      screenFlash('#ffe9a8', 0.4); shake(0.5); try { sfx('bolt'); } catch (_) {}
      for (let j = 0; j < 9; j++) { const a = -Math.PI + j*Math.PI/8; part({ x:ex0, y:ey0, vx:Math.cos(a)*5, vy:Math.sin(a)*4 - 1, size:4, max:520, kind:'spark' }); }
      ring(ex0, ey0, 90, '#ffe28a', 6, 420); ring(ex0, ey0, 50, '#ffffff', 4, 300);
      D.flash = 1; tween(D, { flash:0 }, 260); D.sq = 0.12; tween(D, { sq:0 }, 200);
      await wait(260); }
    D.hp = e.hp[1 - e.a]; fxPost(e, D);
    text(D.x, chest(D) - 60, String(e.dmg), '#ffe28a', e.sup ? 40 : 32);
    if (e.heal) { for (let j = 0; j < 8; j++) wait(60*j).then(() => part({ x:ex0 + (A.x - ex0)*j/8, y:ey0 + (A.y - 40 - ey0)*j/8, vx:0, vy:-0.6, size:5, max:600, kind:'heal' })); healFx(A, e.heal); }
    await wait(260); await tween(A, { arm:0.35, armB:0.2, sq:0, lean:0 }, 240);
  } else if (e.k === 'meteor') {
    cast(A, e.fn || 'Météore', e.fx === 'ice' ? '#9fe3ff' : e.fx === 'bolt' ? '#ffe66b' : '#ff4d2e');
    await tween(A, { arm:-2.9, armB:-2.9, sq:-0.06 }, 220);
    tween(G, { dark:0.55 }, 400);
    CIRC.push({ x:D.x, y:D.y + 2, c:'#ff4d2e', r:90*D.k, life:0, max:1700 });
    await anim(500, () => { if (rnd() < 0.7) part({ x:A.x + (rnd()-0.5)*40, y:A.y - 160*A.k + (rnd()-0.5)*20, vx:(rnd()-0.5)*2, vy:-1 - rnd()*2, size:4 + rnd()*4, max:300, kind:'fire' }); });
    const sx = D.x - A.dir*300, sy = -OY - 60, ex = D.x, ey = chest(D) + 10;
    const p = { kind:'meteor', x:sx, y:sy, vx:(ex - sx)/40, vy:(ey - sy)/40, rot:0, skin:raceSkin(e), sd:A.dir }; PROJ.push(p);
    shake(0.2);
    await anim(720, u => { const v = EASE.in(u); p.x = sx + (ex - sx)*v; p.y = sy + (ey - sy)*v; p.rot += 0.15; });
    PROJ.splice(PROJ.indexOf(p), 1);
    D.hp = e.hp[1 - e.a]; knock(D, A.dir, 34);
    screenFlash('#ffd9a0', 0.75); shake(1); stop(200);
    ring(ex, GY, 220, '#ffffff', 10, 600); ring(ex, GY, 160, '#ff9a3c', 9, 700); ring(ex, ey, 110, '#ffe2b0', 7, 500);
    burst(ex, ey, 90, 'fire', 8, 11, { max:900, up:1 }); burst(ex, ey, 40, 'ember', 9, 2, { max:1500, g:0.08, drag:0.97 });
    burst(ex, GY, 40, 'dust', 7, 10, { ang:-Math.PI/2, spread:3, max:900, g:0.1 }); burst(ex, ey, 24, 'smoke', 2, 16, { up:1.2, max:1800, jx:60 });
    if (SPQ >= 2) { burst(ex, GY, 14 + 5*SPQ, 'shard', 8, 6, { ang:-Math.PI/2, spread:2.2, g:0.25, max:1000 }); CIRC.push({ x:ex, y:GY + 2, c:'#ff6a2a', r:70*D.k, life:0, max:1600 }); }
    if (SPQ >= 3) { for (let i = 0; i < 3; i++) { await wait(110); const fx = ex + (i - 1)*70; burst(fx, GY - 160, 18, 'fire', 4, 10, { ang:Math.PI/2, spread:0.4, max:420 }); burst(fx, GY, 24, 'fire', 6, 8, { max:600, up:1 }); ring(fx, GY, 90, '#ffb347', 6, 450); shake(0.4); } }
    if (SPQ >= 4) { screenFlash('#fff4d0', 0.6); ring(ex, GY, 380, '#fff4d0', 14, 900); burst(ex, ey, 70, 'ember', 10, 3, { max:1700, g:0.06 }); shake(1.2); }
    D.burn = e.hp[1 - e.a] > 0 ? 3 : 0;
    if (e.fx === 'ice') { burst(ex, ey, 50, 'shard', 9, 5, { g:0.2, max:1100 }); ring(ex, ey, 200, '#a8e8ff', 9, 700); }
    if (e.fx === 'bolt') { burst(ex, ey, 50, 'elec', 10, 4, { max:600 }); ring(ex, ey, 200, '#ffe66b', 9, 700); }
    fxPost(e, D);
    text(D.x, chest(D) - 60, String(e.dmg), '#ffb347', e.apo ? 46 : 40, 1200);
    if (e.apo && e.hp[1 - e.a] > 0) { D.stun = true; text(D.x, chest(D) - 100, 'Étourdi', '#ffe66b', 22); }
    if (e.heal) healFx(A, e.heal);
    await wait(700);
    tween(G, { dark:0 }, 450); await tween(A, { arm:0.35, armB:0.2, sq:0 }, 240);
  } else if (e.k === 'net') {
    cast(A, 'Filet', '#e0b27a');
    await tween(A, { arm:-2.15, lean:-0.2 }, 200);
    const h = handOf(A), p = { kind:'net', x:h.x, y:h.y - 40, r:8, rot:0 }; PROJ.push(p);
    tween(A, { arm:1.4, lean:0.25 }, 100, 'in');
    const sx = p.x, sy = p.y, ex = D.x, ey = D.y - 150*D.k; /* le centre du filet vise la tête */
    await anim(480, u => { p.x = sx + (ex - sx)*u; p.y = sy + (ey - sy)*u - Math.sin(Math.PI*u)*70; p.r = 8 + 56*u; p.rot += 0.05; });
    PROJ.splice(PROJ.indexOf(p), 1);
    D.netT = 0; D.net = true; D.sq = 0.1; tween(D, { sq:0, netT:1 }, 420);
    burst(D.x, chest(D), 14, 'rope', 3, 3, { max:500 }); shake(0.25);
    text(D.x, chest(D) - 90, 'Pris au filet !', '#e0b27a', 24, 1100);
    await tween(A, { arm:0.35, lean:0 }, 200); await wait(200);
  } else if (e.k === 'tornado') {
    cast(A, e.fn || 'Tornade', ({ fire:'#ff8a3c', bolt:'#c8b6ff', ice:'#9fe3ff', tox:'#9be15d' })[e.fx] || '#cfe8ef');
    await tween(A, { arm:-2.15, armB:-2.15, lean:-0.1 }, 200);
    tween(G, { dark:0.45 }, 300);
    const grp = [D, ...D.pets.filter(q => !q.dead)], gx0 = Math.min(...grp.map(q => q.x)), gx1 = Math.max(...grp.map(q => q.x)); // une seule tornade, au milieu de l'équipe visée
    const tors = [{ x:(gx0 + gx1)/2, y:D.y + 6, s:1 + Math.min(0.35, (gx1 - gx0)/400), sp:gx1 - gx0 }];
    const TP = tors.map(o => { const p = { kind:'tornado', x:o.x, y:o.y, h:0, w:0, a:0, s:o.s, sp:o.sp, tint:e.fx }; PROJ.push(p); return p; });
    const rise = D.pets.filter(q => !q.dead);
    await anim(1100, u => {
      const grow = Math.min(1, u*3.2), fade = u > 0.78 ? (1 - u)/0.22 : 1;
      for (const p of TP) { p.h = 330*p.s*grow; p.w = (88*p.s + (p.sp || 0)*0.3)*grow; p.a = Math.min(1, u*6)*fade; }
      for (let i = 0; i < 6; i++) { const T = TP[i % TP.length], t = rnd(), ang = u*30 + i*1.1, r = T.w*(0.2 + 0.9*t); part({ x:T.x + Math.cos(ang)*r, y:T.y - T.h*t, vx:-Math.sin(ang)*3.5, vy:-0.6, size:3 + rnd()*5, max:380, kind:i % 3 ? 'dust' : 'smoke' }); }
      if (e.fx === 'tox') for (let i = 0; i < 3; i++) { const T = TP[i % TP.length], t = rnd(), ang = u*26 + i*2.1, r = T.w*(0.15 + 0.8*t); part({ x:T.x + Math.cos(ang)*r, y:T.y - T.h*t, vx:-Math.sin(ang)*3, vy:-1, size:5 + rnd()*5, max:500, kind:'tox' }); }
      if (e.fx === 'ice') for (let i = 0; i < 3; i++) { const T = TP[i % TP.length], t = rnd(), ang = u*26 + i*2.1, r = T.w*(0.15 + 0.8*t); part({ x:T.x + Math.cos(ang)*r, y:T.y - T.h*t, vx:-Math.sin(ang)*3, vy:0.6, size:2.5 + rnd()*3, max:600, kind:'snow' }); }
      if (e.fx === 'fire') for (let i = 0; i < 3; i++) { const T = TP[i % TP.length], t = rnd(), ang = u*26 + i*2.1, r = T.w*(0.15 + 0.8*t); part({ x:T.x + Math.cos(ang)*r, y:T.y - T.h*t, vx:-Math.sin(ang)*3, vy:-1.6, size:6 + rnd()*6, max:420, kind:'fire' }); }
      if (e.fx === 'bolt' && rnd() < 0.09) { const T = TP[(rnd()*TP.length) | 0]; BOLTS.push({ x:T.x + (rnd() - 0.5)*T.w*1.2, y:T.y - T.h*0.3, life:0, max:380 }); screenFlash('#e8e0ff', 0.18); }
      const lift = Math.sin(Math.min(1, u*1.25)*Math.PI)*46; D.jump = lift; for (const q of rise) q.jump = lift*0.8;
    });
    D.jump = 0; for (const q of rise) q.jump = 0; for (const p of TP) PROJ.splice(PROJ.indexOf(p), 1);
    D.hp = e.hp[1 - e.a]; knock(D, A.dir, 22); D.sq = -0.12; tween(D, { sq:0 }, 260);
    for (const q of D.pets) if (!q.dead) { q.flash = 1; tween(q, { flash:0 }, 300); tween(q, { jump:30 }, 160).then(() => tween(q, { jump:0 }, 200, 'in')); }
    ring(D.x, chest(D), 120, '#e8f6ff', 7, 450); shake(0.5); stop(90);
    text(D.x, chest(D) - 60, String(e.dmg), '#e8f6ff', 28);
    if (e.bz) { D.frozen = true; burst(D.x, chest(D), 30, 'frost', 4, 3, { max:700 }); text(D.x, chest(D) - 95, 'Gelé !', '#7fd3ff', 24, 1100); }
    fxPost(e, D);
    if (e.heal) healFx(A, e.heal);
    tween(G, { dark:0 }, 350); await tween(A, { arm:0.35, armB:0.2, lean:0 }, 220); await wait(150);
  } else if (e.k === 'shout') {
    text(A.x, Math.max(A.y - 168*A.k, 104 - OY), 'Cri de guerre !', '#ff8a8a', 28, 1200);
    await tween(A, { arm:-2.15, armB:-2.15, sq:-0.08, lean:-0.15 }, 180);
    for (let i = 0; i < 3; i++) wait(i*120).then(() => ring(A.x + A.dir*20, chest(A) - 30, 170 + i*40, '#ff8a8a', 6, 520));
    shake(0.4); screenFlash('#ff8a8a', 0.15);
    await tween(D, { lean:0.3 }, 200); text(D.x, chest(D) - 90, `Frappe ${Math.round((1 - e.v)*100)}\u00a0% moins fort`, '#ff8a8a', 18, 1100);
    await wait(380); tween(D, { lean:0 }, 200); await tween(A, { arm:0.35, armB:0.2, sq:0, lean:0 }, 220);
  } else if (e.k === 'second') {
    text(A.x, Math.max(A.y - 168*A.k, 104 - OY), e.n ? '🦴 ' + e.n + ' !' : 'Second souffle !', '#7dff9a', 26, 1200);
    A.burn = 0; A.tox = 0;
    await anim(600, () => { part({ x:A.x + (rnd()-0.5)*60, y:A.y - rnd()*30, vx:(rnd()-0.5)*0.6, vy:-1.2 - rnd()*1.6, size:3 + rnd()*3, max:900, kind:'heal', drag:0.99 }); });
    A.hp = e.hp[e.a]; ring(A.x, chest(A), 110, '#7dff9a', 7, 500);
    text(A.x, chest(A) - 60, '+' + e.heal, '#7dff9a', 30); await wait(200);
  } else if (e.k === 'timestop') {
    cast(A, 'Arrêt du temps', '#9fb8ff');
    await tween(A, { arm:-2.9, armB:-2.9, sq:-0.05 }, 220);
    tween(G, { dark:0.6 }, 350);
    CIRC.push({ x:D.x, y:D.y + 2, c:'#9fb8ff', r:90*D.k, life:0, max:1800 });
    ring(D.x, chest(D), 200, '#ffffff', 9, 700); ring(D.x, chest(D), 140, '#9fb8ff', 8, 900); screenFlash('#c9d6ff', 0.45); shake(0.3);
    burst(D.x, chest(D), 40, 'frost', 3, 3, { max:1200, drag:0.97 });
    D.flash = 1; tween(D, { flash:0 }, 900, 'lin'); D.held = true; /* 23/12 : badge ⏳ tant qu'il est figé */
    text(D.x, chest(D) - 90, `Figé ${e.n} tours !`, '#9fb8ff', 26, 1300);
    await wait(800); tween(G, { dark:0 }, 450); await tween(A, { arm:0.35, armB:0.2, sq:0 }, 240);
  } else if (e.k === 'held') {
    const T = fs[e.t];
    text(T.x, chest(T) - 90, 'Figé dans le temps', '#9fb8ff', 18, 1000);
    T.flash = 0.8; tween(T, { flash:0 }, 600, 'lin'); burst(T.x, chest(T), 14, 'frost', 2, 3, { max:600 });
    await wait(700); if (!(e.left > 0)) T.held = false;
  } else if (e.k === 'wt') { await playWT(e, A, D);
  } else if (e.k === 'steal') {
    const home = A.home ?? homeX(e.a), mine = A.weapon, art = /^(Épée|Dague|Lance|Hache|Hallebarde|Cloche|Cognée|Masse|Chaîne)/.test(SK[e.w].n) ? 'e' : '';
    cast(A, 'Chapardage', '#e0b27a'); await wait(300);
    await runTo(A, D.x - A.dir*58);
    if (D.weapon === e.w) D.weapon = null; else if (D.weapon2 === e.w) D.weapon2 = null; A.weapon = e.w; burst(D.x, chest(D), 16, 'dust', 4, 5, { max:500 }); sfx('swing'); // la victime garde son autre arme
    text(A.x, chest(A) - 110, `${SK[e.w].n} volé${art} !`, '#e0b27a', 22, 1100);
    D.sq = -0.1; tween(D, { sq:0 }, 200);
    await tween(A, { arm:-1.2 }, 140); await wait(180);
    await strike(A, D, e.h, false, e, e.w, 0);
    if (e.t && D.hp > 0) { // la même arme est lancée : elle vole, frappe, puis disparaît (elle revient à son propriétaire)
      await wait(120); await runTo(A, home, true); /* il retourne à sa place avant de lancer : le jet se voit de loin */
      text(A.x, chest(A) - 140, 'Et on la lui renvoie !', '#ffd36b', 20, 1000); sfx('throw');
      await tween(A, { arm:-2.4, lean:-0.25 }, 260); await wait(90); await tween(A, { arm:1.3, lean:0.2 }, 100, 'in');
      const hd = handOf(A), p = { kind:'wpn', w:e.w, x:hd.x + A.dir*30*A.k, y:hd.y, dir:A.dir }; PROJ.push(p); A.weapon = null;
      await tween(p, { x:D.x - A.dir*10, y:chest(D) }, Math.max(520, Math.abs(D.x - hd.x)*1.6), 'lin'); PROJ.splice(PROJ.indexOf(p), 1);
      CURW = e.w; outcome(A, D, e.t, e); burst(D.x, chest(D), 14, 'spark', 5, 3, { max:300 }); ring(D.x, chest(D), 60, '#e0b27a', 5, 300);
      await tween(A, { arm:0.35, lean:0 }, 200);
      if (D.hp > 0) text(D.x, chest(D) - 130, 'Sans arme un tour !', '#e0b27a', 18, 1100);
    }
    A.weapon = mine;
    await wait(160); await runTo(A, home, true);
  } else if (e.k === 'netted') {
    const T = fs[e.t], x0 = T.x;
    text(T.x, chest(T) - 90, e.left > 0 ? `Empêtré (encore ${e.left})` : 'Empêtré, passe son tour', '#e0b27a', 18, 1000);
    for (let i = 0; i < 6; i++) { await tween(T, { x:x0 + (i % 2 ? -5 : 5), lean:i % 2 ? 0.15 : -0.15 }, 70); }
    T.x = x0; T.lean = 0; if (!(e.left > 0)) T.net = false; burst(T.x, chest(T), e.left > 0 ? 8 : 24, 'rope', 4, 3, { max:800, g:0.15 }); await wait(250);
  } else if (e.k === 'bomb' && e.ms) { /* 21/12 : sort MARTIAL de classe (Tank, Mêlée, Distance…) : plus de bombe ni d'explosion de feu — le cogneur fonce au contact et frappe */
    const home = A.home ?? homeX(e.a); cast(A, e.fn || 'Coup', '#ffd36b');
    if (A.weapon && SK[A.weapon] && SK[A.weapon].thr) { /* 23/12 : un archer / lanceur tire (flèche, javelot…) au lieu de foncer au corps à corps */
      await throwStar(A, D, { r:'hit', dmg:e.dmg }, { ...e, w:A.weapon, hand:0 });
      for (const q of D.pets) if (!q.dead) { q.flash = 1; tween(q, { flash:0 }, 300); }
      fxPost(e, D); if (e.heal) healFx(A, e.heal); await wait(120);
    } else {
    await runTo(A, D.x - A.dir*58);
    await tween(A, { arm:-2.0, lean:-0.25 }, 130); tween(A, { arm:1.5, lean:0.3 }, 90, 'in'); await wait(70);
    D.hp = e.hp[1 - e.a]; knock(D, A.dir, 22); D.flash = 1; tween(D, { flash:0 }, 260);
    for (const q of D.pets) if (!q.dead) { q.flash = 1; tween(q, { flash:0 }, 300); }
    const ex = D.x, ey = chest(D); sfx('hit'); shake(0.55); stop(110); ring(ex, ey, 90, '#ffe9a8', 6, 360); burst(ex, ey, 22, 'spark', 7, 4, { max:420 });
    fxPost(e, D);
    text(D.x, chest(D) - 60, String(e.dmg), '#ffd36b', 30);
    if (e.heal) healFx(A, e.heal);
    await tween(A, { arm:0.35, lean:0 }, 160); await wait(140); await runTo(A, home, true);
    }
  } else if (e.k === 'bomb') {
    cast(A, e.fn || 'Bombe', e.fx === 'gas' ? '#c8e86a' : '#ff8a8a');
    await tween(A, { arm:-2.15, lean:-0.2 }, 200);
    const h = handOf(A), p = { kind:'bomb', x:h.x, y:h.y - 40, rot:0, skin:raceSkin(e), dir:A.dir }; PROJ.push(p);
    tween(A, { arm:1.4, lean:0.25 }, 100, 'in');
    const sx = p.x, sy = p.y, ex = D.x - A.dir*10, ey = D.y - 14;
    if (p.skin === 'quake' || p.skin === 'emp') { /* 19/12 : pas de projectile : onde de choc au ras du sol (séisme, piétinement) ou ondes électromagnétiques (EMP) qui vont vers la cible */
      const q = p.skin === 'quake', c0 = q ? '#c9a46a' : '#7fe3ff', y0 = q ? GY - 4 : chest(A); let lastR = 0; sfx(q ? 'bomb' : 'bolt');
      await anim(560, u => { p.x = sx + (ex - sx)*u; p.y = q ? GY - 6 : y0 + (chest(D) - y0)*u; if (u - lastR > 0.09) { lastR = u; ring(p.x, q ? GY : p.y, q ? 46 : 60, c0, q ? 6 : 4, q ? 320 : 280);
        if (q) { burst(p.x, GY - 2, 6, 'dust', 3, 4, { ang:-Math.PI/2, spread:2.4, max:520, g:0.12 }); if (rnd() < 0.6) burst(p.x, GY - 4, 2, 'shard', 4, 3, { ang:-Math.PI/2, spread:1.6, g:0.3, max:700 }); shake(0.18); } else burst(p.x, p.y, 6, 'elec', 4, 3, { max:260 }); } });
    } else await anim(620, u => { p.x = sx + (ex - sx)*u; p.y = sy + (ey - sy)*u - Math.sin(Math.PI*u)*150; p.rot += 0.12*A.dir; });
    PROJ.splice(PROJ.indexOf(p), 1);
    D.hp = e.hp[1 - e.a]; knock(D, A.dir, 28);
    for (const q of D.pets) if (!q.dead) { q.flash = 1; tween(q, { flash:0 }, 300); }
    screenFlash('#fff2c8', 0.6); shake(0.95); stop(170);
    ring(ex, ey, 150, '#ffffff', 10, 500); ring(ex, ey, 100, '#ffb347', 8, 600);
    burst(ex, ey, 60, 'fire', 7, 10, { max:700, up:0.8 }); burst(ex, ey, 30, 'spark', 9, 4, { max:500 }); burst(ex, ey, 20, 'smoke', 2, 16, { up:1.2, max:1600, jx:50 });
    burst(ex, GY, 26, 'dust', 6, 9, { ang:-Math.PI/2, spread:3, max:800, g:0.12 });
    if (e.fx === 'gas') { burst(ex, ey, 56, 'tox', 4, 9, { max:1500, up:0.4, jx:60, jy:70, drag:0.97 }); ring(ex, ey, 180, '#9be15d', 8, 700); screenFlash('#b6e85a', 0.25); }
    if (e.fx === 'ice') { burst(ex, ey, 50, 'shard', 8, 5, { g:0.2, max:1000 }); ring(ex, ey, 170, '#a8e8ff', 8, 650); screenFlash('#cfeeff', 0.3); }
    if (e.fx === 'bolt') { burst(ex, ey, 50, 'elec', 9, 4, { max:500 }); ring(ex, ey, 170, '#ffe66b', 8, 650); screenFlash('#fff6b0', 0.3); }
    fxPost(e, D);
    if (e.art && e.hp[1 - e.a] > 0) { D.burn = 3; text(D.x, chest(D) - 100, 'En feu !', '#ff9a3c', 20); }
    text(D.x, chest(D) - 60, String(e.dmg), '#ffd36b', 32);
    if (e.heal) healFx(A, e.heal);
    await tween(A, { arm:0.35, lean:0 }, 200); await wait(250);
  } else if (e.k === 'shadow') {
    holdHand(A, e.w, 0); const home = A.home ?? homeX(e.a);
    cast(A, 'Frappe de l’ombre', '#b07dff'); await wait(300);
    burst(A.x, chest(A), 40, 'shadow', 3, 12, { max:900, up:0.4, jx:30, jy:80 });
    await tween(A, { alpha:0 }, 160);
    A.x = D.x + A.dir*64; A.dir *= -1;
    burst(A.x, chest(A), 40, 'shadow', 3, 12, { max:900, up:0.4, jx:30, jy:80 }); ring(A.x, chest(A), 80, '#b07dff', 6, 400);
    await tween(A, { alpha:1 }, 120);
    await strike(A, D, e.h, true, e, e.w);
    await wait(200);
    burst(A.x, chest(A), 30, 'shadow', 3, 10, { max:800, up:0.4, jx:30, jy:80 });
    await tween(A, { alpha:0 }, 140);
    A.dir *= -1; A.x = home;
    burst(A.x, chest(A), 30, 'shadow', 3, 10, { max:800, up:0.4, jx:30, jy:80 });
    await tween(A, { alpha:1 }, 160);
  } else if (e.k === 'potion' && e.xs && XSAN[e.xs] && fs[e.by] && !e.src) {
    /* soin d'une carte de soutien : l'animation propre à la carte (soin, soin de groupe, purification, urgence, ferveur…) */
    A.hp = e.hp ? e.hp[e.a] : A.hp; await xsStyle(e.xs, fs[e.by], [A], false); text(A.x, chest(A) - 60, '+' + e.heal, '#7dff9a', 28); await wait(120);
  } else if (e.k === 'potion' && e.src) {
    /* soin d'un effet continu (Renouveau, régénération passive) : discret, sans geste de potion */
    const nm = e.src === 'hot' ? '🌱 Renouveau' : '🌿 Régénération';
    A.hp = e.hp ? e.hp[e.a] : A.hp; text(A.x, chest(A) - 18, nm + ' +' + e.heal, '#9dffb0', 22, 900); /* plus bas : l'icône d'intention au-dessus de la tête le recouvrait */
    part({ x:A.x, y:A.y - 10, vx:0, vy:-1.4, size:4, max:700, kind:'heal', drag:0.99 }); ring(A.x, chest(A), 60, '#7dff9a', 4, 380);
    await wait(320);
  } else if (e.k === 'potion') {
    text(A.x, Math.max(A.y - 168*A.k, 104 - OY), 'Potion !', '#7dff9a', 28, 1200);
    await tween(A, { arm:-2.2, lean:-0.25 }, 220);
    CIRC.push({ x:A.x, y:A.y + 2, c:'#7dff9a', r:70*A.k, life:0, max:1200 });
    await anim(700, () => { part({ x:A.x + (rnd()-0.5)*70, y:A.y - rnd()*20, vx:0, vy:-1.5 - rnd()*2, size:3 + rnd()*3, max:900, kind:'heal', drag:0.99 }); });
    A.hp = e.hp[e.a]; ring(A.x, chest(A), 100, '#7dff9a', 7, 500); screenFlash('#7dff9a', 0.18);
    text(A.x, chest(A) - 60, '+' + e.heal, '#7dff9a', 30);
    await tween(A, { arm:0.35, lean:0 }, 220); await wait(200);
  } else if (e.k === 'phoenix') {
    const T = A, O = D;
    T.burn = 0; T.tox = 0; T.frozen = false; T.stun = false; T.net = false; T.held = false;
    await tween(T, { down:1.4 }, 380, 'in'); shake(0.3);
    await wait(350);
    banner('Phénix !', '#ffb020'); G.dark = 0; tween(G, { dark:0.45 }, 300);
    CIRC.push({ x:T.x, y:T.y + 2, c:'#ffb020', r:90*T.k, life:0, max:1800 });
    await anim(900, u => { for (let i = 0; i < 5; i++) part({ x:T.x + (rnd()-0.5)*90*(1 - u*0.5), y:T.y - rnd()*30, vx:(rnd()-0.5)*0.8, vy:-3 - rnd()*4, size:7 + rnd()*9, max:600, kind:'fire', drag:0.98 }); });
    screenFlash('#ffd36b', 0.7); shake(0.8); stop(150);
    T.hp = e.hp[e.a]; ring(T.x, chest(T), 180, '#ffb020', 10, 700); ring(T.x, chest(T), 120, '#ffffff', 7, 500);
    burst(T.x, chest(T), 70, 'fire', 7, 10, { max:900, up:1 }); burst(T.x, chest(T), 30, 'ember', 7, 2, { max:1500, g:0.05 });
    // ailes de feu
    for (const s of [-1, 1]) burst(T.x + s*40, chest(T) - 30, 30, 'fire', 6, 9, { ang:s > 0 ? -0.5 : Math.PI + 0.5, spread:1.1, max:800 });
    await tween(T, { down:0, jump:50 }, 300); await tween(T, { jump:0 }, 220, 'in');
    text(T.x, chest(T) - 70, 'Renaît avec ' + e.hp[e.a] + ' PV', '#ffd36b', 22, 1300);
    if (e.ardent) {
      await wait(300);
      burst(O.x, chest(O), 50, 'fire', 5, 9, { max:700, up:0.6 }); ring(O.x, chest(O), 90, '#ffb347', 7, 420);
      O.hp = e.hp[1 - e.a]; knock(O, T.dir, 20); O.burn = e.hp[1 - e.a] > 0 ? 3 : 0;
      text(O.x, chest(O) - 60, String(e.dmg), '#ffb347', 28); shake(0.5);
    }
    tween(G, { dark:0 }, 500); await wait(500);
  } else if (e.k === 'bolt' && beamKind(e)) { /* 19/12 : laser / plasma / rail (robots, etc.) : un FAISCEAU droit chargé au canon, pas un éclair du ciel */
    const bc = beamKind(e), col = bc.c; cast(A, e.fn || 'Laser', col); sfx('charge');
    const rbt = A.f && A.f.look && A.f.look.race === 'robot'; /* 20/12 : le robot tire de ses YEUX, bras immobiles (avant : bras tendus vers l'arrière, départ de la poitrine) */
    if (rbt) await tween(A, { sq:0.05, lean:0.06 }, 200); else await tween(A, { arm:-1.45, armB:-1.3, sq:0.1, lean:0.08 }, 220);
    const mx = rbt ? A.x + A.dir*18*A.k : A.x + A.dir*34*A.k, my = rbt ? A.y - 146*A.k : chest(A) - 6; ring(mx, my, rbt ? 14 : 26, col, 5, 320);
    await anim(300, () => { if (rnd() < 0.8) part({ x:mx + (rnd()-0.5)*36, y:my + (rnd()-0.5)*36, vx:-(mx - A.x)*0.01 + (rnd()-0.5)*1.5, vy:(rnd()-0.5)*1.5, size:3, max:220, kind:'spark' }); });
    const pulses = bc.n + (SPQ >= 3 ? 1 : 0), ex0 = D.x - A.dir*8, ey0 = chest(D);
    for (let i = 0; i < pulses; i++) {
      BEAMS.push({ x0:mx, y0:my, x1:ex0, y1:ey0 + (i - (pulses-1)/2)*6, c:col, life:0, max:bc.d, w:bc.w + SPQ, wob:bc.wob });
      try { sfx(bc.wob ? 'plasma' : bc.n === 1 ? 'rail' : 'laser'); } catch (_) {} screenFlash(col, 0.18); shake(0.35);
      burst(ex0, ey0, 20, bc.pk, 7, 4, { max:380 }); ring(ex0, ey0, 70, col, 5, 300);
      D.flash = 1; tween(D, { flash:0 }, 240); D.sq = 0.12; tween(D, { sq:0 }, 200);
      await wait(bc.d*0.55); }
    D.hp = e.hp[1 - e.a]; fxPost(e, D);
    text(D.x, chest(D) - 60, String(e.dmg), col, e.sup ? 40 : 30);
    if (e.heal) healFx(A, e.heal);
    await wait(260); await tween(A, rbt ? { sq:0, lean:0 } : { arm:0.35, armB:0.2, sq:0, lean:0 }, 240);
  } else if (e.k === 'bolt') {
    cast(A, e.fn || 'Éclair', e.fx === 'ice' ? '#a8e8ff' : e.fx === 'tox' ? '#d4f06a' : '#ffe66b'); G.cloudX = D.x;
    await tween(A, { arm:-2.9, armB:-2.9, sq:-0.06 }, 200);
    tween(G, { dark:0.62 }, 300);
    CIRC.push({ x:D.x, y:D.y + 2, c:'#7fd3ff', r:70*D.k, life:0, max:1300 });
    await anim(620, () => { const h = { x:A.x, y:A.y - 160*A.k }; if (rnd() < 0.6) part({ x:h.x + (rnd()-0.5)*30, y:h.y + (rnd()-0.5)*20, vx:(rnd()-0.5)*6, vy:(rnd()-0.5)*6, size:3, max:200, kind:'elec' }); });
    const strikeOnce = sup => {
      BOLTS.push({ x:D.x, y:chest(D) - 20, life:0, max:sup ? 700 : 560 });
      D.zap = 1; tween(D, { zap:0 }, 700, 'lin');
      burst(D.x, D.y + 4, 14, 'smoke', 1.5, 12, { up:0.8, max:1300, jx:40 });
      screenFlash('#e8f6ff', sup ? 0.6 : 0.42);
      burst(D.x, chest(D), 36, 'elec', 8, 4, { max:420 }); burst(D.x, D.y, 16, 'elec', 5, 3, { ang:-Math.PI/2, spread:2.5, max:400 });
      ring(D.x, D.y + 4, 110, '#9fe3ff', 7, 420);
      D.flash = 1; tween(D, { flash:0 }, 300); D.sq = 0.15; tween(D, { sq:0 }, 260);
      shake(sup ? 1 : 0.75); stop(sup ? 160 : 110);
    };
    strikeOnce(e.sup);
    for (let i = 1; i < Math.min(3, SPQ - 1 + 1) && SPQ >= 2; i++) { await wait(140); BOLTS.push({ x:D.x + (i % 2 ? 38 : -38)*D.k, y:chest(D) - 20, life:0, max:420 }); burst(D.x, chest(D), 14, 'elec', 6, 3, { max:360 }); ring(D.x, D.y + 4, 80 + 25*i, '#ffe66b', 5, 360); shake(0.3); }
    if (SPQ >= 4) { await wait(120); strikeOnce(true); }
    D.hp = e.hp[1 - e.a];
    if (e.sup) { D.frozen = false; burst(D.x, chest(D), 30, 'shard', 8, 5, { g:0.2, max:1000 }); await wait(160); strikeOnce(true); }
    fxPost(e, D);
    text(D.x, chest(D) - 60, String(e.dmg), e.fx === 'ice' ? '#bdeeff' : e.fx === 'tox' ? '#e0ff9a' : '#ffe66b', e.sup ? 40 : 30);
    if (e.heal) healFx(A, e.heal);
    await wait(560);
    tween(G, { dark:0 }, 380).then(() => { G.cloudX = null; }); await tween(A, { arm:0.35, armB:0.2, sq:0 }, 240);
  } else if (e.k === 'burn' || e.k === 'tox') {
    const T = fs[e.t], fire = e.k === 'burn', bl = !fire && !!e.bl; if (fire) T.burn = e.left; else { T.tox = e.left; T.bld = bl; } T.hp = e.hp[e.t];
    burst(T.x, chest(T), 26, fire ? 'fire' : bl ? 'blood' : 'tox', fire ? 3 : 2, fire ? 9 : 6, { up:fire ? 1.5 : 0.8, max:600, jx:30, jy:50 });
    T.flash = 0.7; tween(T, { flash:0 }, 220);
    text(T.x, chest(T) - 60, String(e.dmg), fire ? '#ff9a3c' : bl ? '#ff5a5a' : '#9be15d', 24); shake(0.18);
    await wait(520);
  } else if (e.k === 'petdot') { // dégâts sur la durée d'un familier (à son action)
    const T = fs[e.a].pets[e.p]; if (!T) return; const fire = e.t === 'burn', bl = !fire && !!e.bl; if (e.php) T.hp = e.php[e.a][e.p] ?? T.hp;
    burst(T.x, chest(T), 14, fire ? 'fire' : bl ? 'blood' : 'tox', fire ? 3 : 2, fire ? 7 : 5, { up:fire ? 1.2 : 0.6, max:500, jx:20, jy:30 });
    T.flash = 0.7; tween(T, { flash:0 }, 220); text(T.x, chest(T) - 40, String(e.dmg), fire ? '#ff9a3c' : bl ? '#ff5a5a' : '#9be15d', 20);
    /* 23/12 : le tick est ANNONCÉ au-dessus du familier (comme pour son maître) */
    { const lab = e.th ? '🌵 Épines' : fire ? '🔥 Brûlure' : bl ? '🩸 Saignement' : '☠ Poison', col = e.th ? '#9be36a' : fire ? '#ff9a3c' : bl ? '#ff7a7a' : '#9be15d'; text(T.x, chest(T) - 70, lab, col, 16, 900); }
    if (e.th && fs[1 - e.a]) { const O = fs[1 - e.a]; text(O.x, Math.max(O.y - 168*O.k, HUD_END + 40 - OY) + 6, '🌵 Épines !', '#9be36a', 24, 900); } /* 23/12 : celui qui porte les épines l'annonce aussi quand elles piquent un familier */
    await wait(380);
  } else if (e.k === 'react') { // réaction élémentaire : texte, éclat de l'élément, dégâts
    const T = fs[e.t], col = { feu:'#c8e86a', givre:'#ffb070', eclair:'#ffe66b', poison:'#b6f06a' }[e.el] || '#fff';
    if (e.rx === 'shock') T.burn = 0; if (e.rx === 'gas') T.tox = 0; T.hp = e.hp[e.t];
    if (e.rx === 'shock') { burst(T.x, chest(T), 20, 'frost', 4, 4, { max:600 }); burst(T.x, chest(T), 16, 'fire', 3, 6, { up:1, max:500 }); }
    else if (e.rx === 'gas') { burst(T.x, chest(T), 28, 'tox', 5, 6, { max:600 }); burst(T.x, chest(T), 22, 'fire', 5, 8, { up:1, max:500 }); shake(0.4); }
    else if (e.rx === 'cond') { BOLTS.push({ x:T.x, y:chest(T), life:0, max:380 }); BOLTS.push({ x:T.x + 18, y:chest(T) - 20, life:0, max:300 }); burst(T.x, chest(T), 18, 'spark', 4, 4, { max:500 }); screenFlash('#ffe66b', 0.22); }
    else burst(T.x, chest(T), 18, 'tox', 3, 5, { up:0.8, max:600 });
    ring(T.x, chest(T), 110, col, 6, 450); T.flash = 0.8; tween(T, { flash:0 }, 260);
    text(T.x, chest(T) - 100, `${RXI[e.rx]} ${e.n}`, col, 20, 1300); if (e.ally) { text(T.x, chest(T) - 124, '🤝 Combo d’équipe', '#9fe39a', 15, 1300); ring(T.x, chest(T), 70, '#9fe39a', 4, 380); }
    if (e.dmg) text(T.x, chest(T) - 62, String(e.dmg), col, 26);
    await wait(e.dmg ? 650 : 420);
  } else if (e.k === 'frozen') {
    const T = fs[e.t], x0 = T.x;
    text(T.x, chest(T) - 90, 'Gelé, passe son tour', '#7fd3ff', 18, 1000);
    for (let i = 0; i < 4; i++) { await tween(T, { x:x0 + (i % 2 ? -4 : 4) }, 60); }
    T.x = x0; await wait(250);
    T.frozen = false; burst(T.x, chest(T), 34, 'shard', 6, 5, { g:0.25, max:900, jx:50, jy:90 }); burst(T.x, chest(T), 20, 'frost', 3, 3, { max:500 });
    shake(0.3); await wait(300);
  } else if (e.k === 'stunned') {
    const T = fs[e.t]; text(T.x, chest(T) - 90, 'Étourdi, passe son tour', '#ffe66b', 18, 1000);
    await tween(T, { lean:-0.25 }, 250); await wait(450); T.stun = false; await tween(T, { lean:0 }, 200);
  } else if (e.k === 'ult') {
    const uc = SK[e.id].c, sc = SIDEC[e.a] || uc; A.uc = 0; A.ucs = 0; sfx('ult');
    screenFlash(sc, 0.4); shake(0.6); stop(kfastU() ? 40 : 140);
    burst(A.x, A.y - 70, 50, 'spark', 8, 4, { max:800 }); ring(A.x, A.y, 170, sc, 8, 650); ring(A.x, A.y, 260, uc, 5, 850); ring(A.x, A.y, 120, '#ffffff', 4, 500);
    { const eg = SK[e.id].eng || e.id; if (['u_mur', 'u_meute', 'u_fureur'].includes(eg)) ultFlair(eg, A, D, uc, kfastU() ? 0.35 : 1); }
    const fast = kfastU(), box = pbuffEl();
    if (!fast) tween(G, { dark:0.55 }, 220);
    box.innerHTML = `<span class="pbk">${sideTag(A, e.a, 'ULTIME')}</span><span class="pbi" aria-hidden="true">${ICO[e.id] || '💥'}</span><b>${esc(A.f.name)} lance son ultime !</b><em>${esc(SK[e.id].n)}</em><span class="pbt">${esc(SK[e.id].d)}</span>`;
    box.style.setProperty('--pc', sc); box.style.setProperty('--sk', uc); box.hidden = false; box.classList.remove('on'); void box.offsetWidth; box.classList.add('on');
    tween(A, { jump:20, sq:-0.06 }, 160).then(() => tween(A, { jump:0, sq:0 }, 140, 'in'));
    await wait(fast ? 800 : 1700); box.hidden = true;
    if (!fast) await tween(G, { dark:0 }, 200);
  } else if (e.k === 'petbuff') {
    const q = A.pets[e.p], v = SK[e.id], col = SIDEC[e.a] || v.c || '#7dff9a', box = pbuffEl();
    tween(G, { dark:0.5 }, 250);
    if (q) { q.flash = 1; tween(q, { flash:0 }, 700); tween(q, { jump:34 }, 200).then(() => tween(q, { jump:0 }, 260, 'in')); ring(q.x, q.y - 10, 120, col, 8, 700); ring(q.x, q.y - 10, 70, '#ffffff', 6, 500); burst(q.x, q.y - 30, 30, 'heal', 3, 4, { max:900, up:1 }); }
    burst(A.x, chest(A), 20, 'spark', 3, 3, { max:700, up:1 }); A.flash = 0.6; tween(A, { flash:0 }, 600);
    box.innerHTML = `<span class="pbk">${sideTag(A, e.a, 'SOUTIEN')}</span><span class="pbi" aria-hidden="true">${ICO[e.id] || '🐾'}</span><b>${esc(A.f.name)} · ${esc(v.n)}</b><em>${esc(e.n)}</em><span class="pbt">${esc(e.t)}</span>`;
    box.style.setProperty('--pc', col); box.style.setProperty('--sk', v.c || '#7dff9a'); box.hidden = false; box.classList.remove('on'); void box.offsetWidth; box.classList.add('on');
    await wait(1900); box.hidden = true; await tween(G, { dark:0 }, 250);
  } else if (e.k === 'combo') {
    const mj = isMajor(e.n), cc = mj ? '#c77dff' : '#f2b33d';
    banner(e.n + ' !', cc, !mj); screenFlash(cc, mj ? 0.45 : 0.3); shake(mj ? 0.7 : 0.5);
    burst(A.x, A.y - 70, mj ? 60 : 30, 'spark', 7, 4, { max:700 }); ring(A.x, A.y, 160, cc, 8, 600);
    if (mj) { ring(A.x, A.y, 240, '#ffffff', 6, 800); burst(A.x, A.y - 90, 40, 'spark', 9, 5, { max:900 }); }
    await wait(mj ? 1400 : 1000);
  } else if (e.k === 'end') {
    const Wn = fs[e.win], Ls = fs[1 - e.win];
    sfx('ko'); wait(650).then(() => sfx(e.win === 0 ? 'win' : 'lose'));
    Ls.burn = 0; Ls.tox = 0; Ls.frozen = false; Ls.stun = false; Ls.net = false; Ls.held = false; Ls.hp = 0;
    // Défaite : coup d'arrêt, recul en l'air, chute sur le dos avec rebond, poussière et étoiles
    const kfast = skipNow || speed >= 4, kx0 = Ls.x, kd = kfast ? 0.6 : 1;
    stop(kfast ? 60 : 170); shake(0.3); Ls.sq = 0; slowmo(450, 0.4);
    text(Ls.x, chest(Ls) - 120, 'K.O. !', '#ff8a7a', 34, 1500);
    let wfall = null; if (e.dbl) { /* 27/12 : égalité à 0 PV = les DEUX tombent */ Wn.burn = 0; Wn.tox = 0; Wn.frozen = false; Wn.stun = false; Wn.hp = 0; Wn.daze = 1; text(Wn.x, chest(Wn) - 120, 'K.O. !', '#ff8a7a', 34, 1500); wfall = (async () => { const x1 = Wn.x; await anim(kfast ? 260 : 560, u => { Wn.lean = 0.12 + 0.5*EASE.io(u); Wn.sq = 0.2*EASE.io(u); Wn.jump = 0; Wn.arm = 0.5 + 0.5*u; }); await anim(kfast ? 300 : 520, u => { Wn.down = -1.58*EASE.in(u); Wn.lean = 0.62*(1 - EASE.in(u)); Wn.x = x1 - Wn.dir*(70*(Wn.k || 1)*EASE.io(u)); Wn.jump = 0; }); Wn.down = -1.58; Wn.lean = 0; sfx('hit'); })(); }
    Ls.daze = 1; // 16/12 : étoiles autour de la tête jusqu'à la fin
    // 18/12 : il s'affaisse vers l'AVANT : les genoux lâchent, il tombe à genoux, l'arme lui échappe des mains, puis il finit de tomber face contre terre
    { const x1 = Ls.x, k0 = Ls.k; Ls.arm = 0.5; Ls.armB = 0.7;
      await anim(kfast ? 260 : 560, u => { const w = Math.sin(u*Math.PI*2.5)*(1 - u); Ls.lean = 0.12 + 0.5*EASE.io(u) + w*0.12; Ls.sq = 0.2*EASE.io(u); Ls.x = x1 + Ls.dir*10*EASE.io(u); Ls.jump = 0; Ls.arm = 0.5 + 0.5*u; Ls.armB = 0.7 + 0.4*u; });
      sfx('hit'); burst(Ls.x, Ls.y, 8, 'dust', 3, 5, { max:500, g:0.1 }); shake(0.25);
      const hd = handOf(Ls), okW = w => !!w && !/^(poingam|v_w_poing)/.test(w), drops = [Ls.weapon, Ls.weapon2].filter(okW).slice(0, 2); if (okW(Ls.weapon)) Ls.weapon = null; if (okW(Ls.weapon2)) Ls.weapon2 = null;
      drops.forEach(async (w, i) => { // l'arme glisse des doigts, tombe devant lui, rebondit et reste au sol
        const p = { kind:'wdrop', w, x:hd.x + Ls.dir*12*Ls.k, y:hd.y - i*8, dir:Ls.dir, r:0, a:1 }; PROJ.push(p);
        const gx = x1 + Ls.dir*(74 + i*40), gy = Ls.y + 6 - i*3, kk = kfast ? 0.6 : 1;
        await Promise.all([tween(p, { x:gx }, 520*kk, 'out'), tween(p, { r:Ls.dir*(2.1 + i*0.6) }, 520*kk), tween(p, { y:gy - 26*kk }, 230*kk, 'out').then(() => tween(p, { y:gy }, 230*kk, 'in'))]);
        sfx('hit'); burst(p.x, Ls.y, 6, 'dust', 3, 4, { max:420, g:0.1 }); await tween(p, { y:gy - 12 }, 90*kk, 'out'); await tween(p, { y:gy, r:Ls.dir*(1.55 + i*0.3) }, 110*kk, 'in'); });
      await wait(kfast ? 80 : 260);
      const KOB = 70*(Ls.k || 1); /* 19/12 : il recule en s'affaissant, pour tomber SANS empiéter sur le vainqueur */
      Ls.arm = 1.3; Ls.armB = 1.2;
      await anim((kfast ? 300 : 520), u => { Ls.down = -1.58*EASE.in(u); Ls.lean = 0.62*(1 - EASE.in(u)); Ls.sq = 0.2*(1 - u); Ls.x = x1 - Ls.dir*(KOB*EASE.io(u)); Ls.jump = 0; });
      Ls.down = -1.58; Ls.lean = 0; Ls.sq = 0; sfx('hit');
      burst(Ls.x + Ls.dir*40, Ls.y, 30, 'dust', 5, 10, { ang:-Math.PI/2, spread:3, max:800, g:0.1 }); ring(Ls.x + Ls.dir*30, GY + 4, 120, '#ffe2b0', 6, 420); shake(0.65);
      await tween(Ls, { down:-1.42, jump:10 }, 110*(kfast ? 0.6 : 1)); await tween(Ls, { down:-1.58, jump:0 }, 150*(kfast ? 0.6 : 1), 'in');
      burst(Ls.x + Ls.dir*40, Ls.y, 10, 'dust', 3, 6, { ang:-Math.PI/2, spread:3, max:500, g:0.1 }); }
    if (!kfast) { burst(Ls.x + Ls.dir*60, chest(Ls) - 30, 10, 'spark', 2, 4, { up:0.6, max:1100 }); text(Ls.x + Ls.dir*60, chest(Ls) - 70, '💫', '#ffe66b', 30, 1400); await wait(280); }
    if (!kfast) { burst(Ls.x - Ls.dir*70, chest(Ls) - 30, 10, 'spark', 2, 4, { up:0.6, max:1100 }); text(Ls.x - Ls.dir*70, chest(Ls) - 70, '💫', '#ffe66b', 30, 1400); await wait(280); }
    if (e.dr) { banner('Égalité : le temps est écoulé', '#f2b33d'); await wait(fast0() ? 300 : 900); }
    if (e.dbl) { try { await KOPRE; } catch (_) {} await wfall; banner('Égalité : les deux tombent !', '#f2b33d'); await wait(fast0() ? 300 : 900); }
    else {
    try { await KOPRE; } catch (_) {} Wn.cheer = true; await tween(Wn, { arm:-2.9, armB:-2.9 }, 220);
    banner('Victoire de ' + Wn.f.name, '#f2b33d');
    burst(Wn.x, Wn.y - 120, 50, 'conf', 7, 1, { up:3, g:0.15, max:1600, drag:0.97 });
    const fast = skipNow || speed >= 4;
    for (let i = 0; i < (fast ? 1 : 2); i++) { await tween(Wn, { jump:26 }, 180); await tween(Wn, { jump:0 }, 160, 'in'); }
    await wait(fast ? 200 : 500); }
  }
  if (e.hp) setHp(e);
}

const fast0 = () => typeof skipNow !== 'undefined' && (skipNow || speed >= 4);
const kfastU = () => typeof skipNow !== 'undefined' && (skipNow || speed >= 4);
