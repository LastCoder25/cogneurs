// ================== RENDU ==================
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
/* 22/12 : coût de rendu — les flous d'ombre (shadowBlur, très coûteux sur téléphone) sont réduits de SBF (1 = plein) ; baissé en foule (mêlée) et en « effets simples » */
let SBF = 1;
try { const sd = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'shadowBlur'); if (sd && sd.set) Object.defineProperty(ctx, 'shadowBlur', { configurable:true, get(){ return sd.get.call(this); }, set(v){ sd.set.call(this, SBF === 1 ? v : v*SBF); } }); } catch (_) {}
let g = ctx, W = 600, H = 300, K = 1, LW = 640, dpr = 1;
let LH = 360, OY = 0; const GY = 304; const ARENA_CY = 0.5;
const bgc = document.createElement('canvas'), bgx = bgc.getContext('2d');
const rmq = matchMedia('(prefers-reduced-motion: reduce)'); let reduce = rmq.matches; rmq.addEventListener('change', () => { reduce = rmq.matches; });
const hxC = {};
const hx = c => hxC[c] || (hxC[c] = [parseInt(c.slice(1,3),16), parseInt(c.slice(3,5),16), parseInt(c.slice(5,7),16)]);
const mix = (a,b,t) => { const A = hx(a), B = hx(b); return `rgb(${A[0]+(B[0]-A[0])*t|0},${A[1]+(B[1]-A[1])*t|0},${A[2]+(B[2]-A[2])*t|0})`; };

// résolution adaptative : si les combats tournent sous ~40 images/s, le canvas descend d'un palier (2 → 1,5 → 1), mémorisé
let dprCap = (() => { try { const q = +localStorage.getItem('cogneurs-q'); return q >= 1 && q <= 2 ? q : 2; } catch (_) { return 2; } })(), qSum = 0, qN = 0;
function resize(){
  const v = cv.parentElement;
  W = Math.max(200, v.clientWidth); H = Math.max(180, v.clientHeight);
  dpr = Math.min(dprCap, devicePixelRatio || 1);
  cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr);
  K = Math.min(H/360, W/(W < 500 ? 440 : 520)); LW = W/K; LH = H/K; OY = Math.max(0, (LH - 360)*ARENA_CY); /* 28/12 : la scène (360) est CENTRÉE dans la hauteur (ARENA_CY 0,5) : décor au-dessus ET sol en dessous, au lieu de tout le décor en haut */
  buildBg(); layout(); if (typeof renderBadges === 'function' && fs.length) { renderBadges(); }
}
function rr(x,y,w,h,r){ g.beginPath(); g.roundRect ? g.roundRect(x,y,w,h,r) : g.rect(x,y,w,h); }
function ell(x,y,rx,ry){ g.beginPath(); g.ellipse(x,y,Math.max(0.1,rx),Math.max(0.1,ry),0,0,Math.PI*2); }

const CROWD = [];
const ARENA = {
  base: { n:'Arène de pierre', top:'#16181f', sky:['#1c2029','#2f3643','#4a5262'], glow:['rgba(255,255,255,.12)','rgba(255,255,255,0)'], stars:0, mount:['#2b313d','#202530'], stand:'#262b36', wall:['#5a5f6b','#383c46'], rail:'#8a8f9a', sand:['#9a8a6e','#b4a486','#7a6c54'], grain:['rgba(60,50,35,.25)','rgba(255,245,225,.18)'], crowd:['#3a3f4c','#2d313c'] },
  crep: { n:'Crépuscule', top:'#140f30', sky:['#1b1640','#6b2f5c','#e98a4f'], glow:['rgba(255,214,140,.9)','rgba(255,140,80,0)'], stars:40, mount:['#4a2550','#33193d'], stand:'#2a1530', wall:['#6a3a2c','#3f2120'], rail:'#8a5236', sand:['#b97a45','#d39a5e','#8a5a33'], grain:['rgba(80,45,20,.25)','rgba(255,230,190,.2)'], crowd:['#3a1c40','#2d1533'] },
  desert: { n:'Canyon', top:'#2a1408', sky:['#3b1c2a','#c2553a','#f4b55e'], glow:['rgba(255,226,150,.95)','rgba(255,170,80,0)'], stars:8, sun:true, sunY:52, land:'mesa', mount:['#9c4a2c','#73311d'], stand:'#4a2418', wall:['#a0623a','#6a3a22'], rail:'#c88a4a', sand:['#d9a45e','#ecc07a','#a8743e'], grain:['rgba(110,60,20,.25)','rgba(255,240,200,.25)'], crowd:['#5a2a1c','#4a2016'] },
  foret: { n:'Clairière', top:'#0c1a12', sky:['#16301f','#4f7a44','#d6e39a'], glow:['rgba(255,245,190,.75)','rgba(220,240,160,0)'], stars:0, land:'trees', mount:['#2c5432','#1b3a22'], stand:'#1d2a18', wall:['#6a5530','#40331c'], rail:'#8a6e3c', sand:['#7d8a3e','#98a24e','#5c6a2c'], grain:['rgba(40,60,20,.3)','rgba(230,245,170,.22)'], crowd:['#1a2a16','#142012'] },
  port: { n:'Port au couchant', top:'#101c34', sky:['#1a2850','#6a5a8a','#f4a06a'], glow:['rgba(255,214,150,.9)','rgba(255,150,90,0)'], stars:20, sun:true, sunY:90, land:'sea', mount:['#2f5584','#1b3560'], stand:'#22304a', wall:['#6a4a32','#47301f'], rail:'#8a6a46', sand:['#c9a877','#e0c290','#9a7c52'], grain:['rgba(90,60,30,.22)','rgba(255,240,210,.22)'], crowd:['#1e2a44','#18223a'] },
  volcan: { n:'Volcan', top:'#120606', sky:['#1a0808','#4a1410','#c2481e'], glow:['rgba(255,130,50,.8)','rgba(255,60,0,0)'], stars:25, land:'volcan', mount:['#2e1814','#1c0e0c'], stand:'#1e0c0a', wall:['#4a2a22','#2a1612'], rail:'#6a3a2a', sand:['#5a3a30','#6e4a3c','#3a2420'], grain:['rgba(0,0,0,.3)','rgba(255,120,60,.18)'], crowd:['#2a1010','#1e0a0a'] },
  ruines: { n:'Ruines antiques', top:'#1a1c2e', sky:['#2a3a6a','#7a9ac8','#f2e4bc'], glow:['rgba(255,250,220,.8)','rgba(255,240,200,0)'], stars:0, sun:true, sunY:70, land:'cols', mount:['#c4b490','#a2926e'], stand:'#4a4236', wall:['#c8b898','#9a8a6c'], rail:'#e0d0b0', sand:['#d8c8a0','#eadcb8','#b0a07a'], grain:['rgba(120,100,60,.2)','rgba(255,255,240,.3)'], crowd:['#3a3446','#2e2a3a'] },
  nuit: { lock:'nuit', n:'Nuit étoilée', top:'#04051a', sky:['#05071f','#121a44','#2a3a72'], glow:['rgba(210,225,255,.55)','rgba(120,150,220,0)'], stars:140, moon:true, mount:['#1b2448','#111834'], stand:'#0e1330', wall:['#3b3652','#24203a'], rail:'#5d5780', sand:['#8d7c69','#a8947b','#5f5345'], grain:['rgba(40,30,30,.25)','rgba(220,220,255,.15)'], crowd:['#1a1f40','#131733'] },
  neige: { lock:'neige', n:'Col enneigé', top:'#2a3552', sky:['#34446a','#7d96bf','#dce8f4'], glow:['rgba(255,255,255,.65)','rgba(220,235,255,0)'], stars:70, snow:true, mount:['#d3deec','#aebfd6'], stand:'#36425e', wall:['#66728c','#46516b'], rail:'#a2afc6', sand:['#dfe7f1','#f4f8fc','#b9c6d8'], grain:['rgba(120,140,170,.3)','rgba(255,255,255,.6)'], crowd:['#2b3653','#222b45'] },
};
const BANC = ['#c0392b','#2e6fb3','#3d8b40','#8e44ad','#d68910','#16717a','#b03a6f','#2b2b33'];
const BANE = ['🦁','🐺','🦅','🐉','💀','⚔️','🔥','⭐','🐗','🌙','👑','🍀'];
// l'arène change à chaque combat (tirage parmi les décors disponibles), sauf si le joueur en a fixé une
const shop = () => st.shop || (st.shop = { own:{}, spent:0 });
const arenaPool = () => Object.keys(ARENA).filter(k => k === 'base' || shop().own['a_' + k]);
let arenaK = 'base'; const arnR = seeded((Date.now() % 2147483646) + 1);
function curArena(){ try { const P = arenaPool(); return ARENA[st.arena && P.includes(st.arena) ? st.arena : P.includes(arenaK) ? arenaK : 'base']; } catch (_) { return ARENA.base; } }
function rollArena(){ try { if (st.arena && arenaPool().includes(st.arena)) { buildBg(); return; } const P = arenaPool().filter(k => k !== arenaK); arenaK = P[Math.floor(arnR()*P.length)] || 'base'; buildBg(); } catch (_) {} }
function curBan(){ try { return unl('banniere') && st.ban ? st.ban : null; } catch (_) { return null; } }
const banEmo = () => { const B = curBan(); return B ? BANE[B.e] + ' ' : ''; };
function buildBg(){
  const A = curArena(), BN = curBan();
  bgc.width = cv.width; bgc.height = cv.height;
  const b = bgx; b.setTransform(dpr*K,0,0,dpr*K,0,0);
  { const gt = b.createLinearGradient(0,0,0,OY + 4); gt.addColorStop(0, A.top); gt.addColorStop(1, A.sky[0]); b.fillStyle = gt; } b.fillRect(0,0,LW,OY + 4);
  { const r0 = seeded(11); b.fillStyle = 'rgba(255,240,220,.8)'; for (let i = 0; i < OY/3; i++) { b.globalAlpha = r0()*0.8; b.fillRect(r0()*LW, r0()*OY, 1.5, 1.5); } b.globalAlpha = 1; }
  b.translate(0, OY);
  let gr = b.createLinearGradient(0,0,0,190);
  gr.addColorStop(0,A.sky[0]); gr.addColorStop(0.55,A.sky[1]); gr.addColorStop(1,A.sky[2]);
  b.fillStyle = gr; b.fillRect(0,0,LW,200);
  const gx0 = A.moon ? LW*0.78 : LW*0.5, gy0 = A.moon ? 50 : A.sunY || 175;
  gr = b.createRadialGradient(gx0,gy0,5,gx0,gy0,A.moon ? 120 : 180);
  gr.addColorStop(0,A.glow[0]); gr.addColorStop(1,A.glow[1]);
  b.fillStyle = gr; b.fillRect(0,0,LW,200);
  const r = seeded(7);
  b.fillStyle = A.snow ? 'rgba(255,255,255,.85)' : 'rgba(255,240,220,.7)';
  for (let i = 0; i < A.stars; i++) { b.globalAlpha = r()*0.7; const z = A.snow ? 2.2 : 1.5; b.fillRect(r()*LW, r()*(A.snow ? 150 : 90), z, z); }
  b.globalAlpha = 1;
  if (A.moon) { b.fillStyle = '#f4f1dc'; b.beginPath(); b.arc(gx0, gy0, 17, 0, Math.PI*2); b.fill(); b.fillStyle = A.sky[0]; b.beginPath(); b.arc(gx0 + 8, gy0 - 5, 15, 0, Math.PI*2); b.fill(); }
  if (A.sun) { b.fillStyle = '#ffe9b0'; b.globalAlpha = 0.95; b.beginPath(); b.arc(gx0, gy0 - (A.sunY ? 0 : 38), A.sunY ? 20 : 30, 0, Math.PI*2); b.fill(); b.globalAlpha = 1; }
  if (A.land) drawLand(b, A, r); else
  [[A.mount[0],150,40],[A.mount[1],165,28]].forEach(([c,y,a], j) => {
    b.fillStyle = c; b.beginPath(); b.moveTo(0,200); const pts = [];
    for (let x = 0; x <= LW + 40; x += 40) { const py = y - Math.abs(Math.sin(x*0.013 + a))*a - r()*10; pts.push([x, py]); b.lineTo(x, py); }
    b.lineTo(LW,200); b.closePath(); b.fill();
    if (A.snow && j === 0) { b.fillStyle = '#ffffff'; for (const [x, py] of pts) if (py < y - a*0.55) { b.beginPath(); b.moveTo(x - 12, py + 9); b.lineTo(x, py - 1); b.lineTo(x + 12, py + 9); b.closePath(); b.fill(); } }
  });
  // gradins et mur
  b.fillStyle = A.stand; b.fillRect(0,128,LW,40);
  gr = b.createLinearGradient(0,160,0,222); gr.addColorStop(0,A.wall[0]); gr.addColorStop(1,A.wall[1]);
  b.fillStyle = gr; b.fillRect(0,160,LW,62);
  b.strokeStyle = 'rgba(0,0,0,.35)'; b.lineWidth = 2;
  for (let x = 0; x < LW; x += 34) { b.beginPath(); b.moveTo(x,162); b.lineTo(x,222); b.stroke(); }
  b.fillStyle = A.rail; b.fillRect(0,158,LW,6);
  for (let x = 20; x < LW; x += 90) {
    const j = x/90|0;
    b.fillStyle = BN ? (j % 2 ? '#f2b33d' : BANC[BN.c]) : CLOTH[j % CLOTH.length];
    b.beginPath(); b.moveTo(x,164); b.lineTo(x+30,164); b.lineTo(x+15,192); b.closePath(); b.fill();
    b.fillStyle = 'rgba(255,255,255,.15)'; b.fillRect(x,164,30,3);
    if (BN && !(j % 2)) { b.font = '13px sans-serif'; b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillText(BANE[BN.e], x + 15, 174); }
  }
  // sable
  gr = b.createLinearGradient(0,222,0,360); gr.addColorStop(0,A.sand[0]); gr.addColorStop(0.35,A.sand[1]); gr.addColorStop(1,A.sand[2]);
  b.fillStyle = gr; b.fillRect(0,222,LW,138 + Math.max(0, LH - 360 - OY)); /* 28/12 : le sable continue jusqu'au bas du canevas (scène centrée) */
  b.fillStyle = 'rgba(0,0,0,.18)'; b.fillRect(0,222,LW,5);
  for (let i = 0; i < LW*0.5; i++) { b.fillStyle = r() < 0.5 ? A.grain[0] : A.grain[1]; b.fillRect(r()*LW, 228 + r()*130, 2, 1.5); }
  b.strokeStyle = 'rgba(255,235,200,.18)'; b.lineWidth = 3;
  b.beginPath(); b.ellipse(LW/2, GY+4, LW*0.42, 34, 0, 0, Math.PI*2); b.stroke();
  CROWD.length = 0;
  for (let x = 6; x < LW; x += 13 + r()*6) CROWD.push({ x, y:146 + r()*10, s:0.8 + r()*0.5, ph:r()*6, c:r() < 0.5 ? A.crowd[0] : A.crowd[1] });
  buildWait(A, BN);
}
// décors de fond propres à chaque arène (dans la bande 0–200, derrière les gradins)
function drawLand(b, A, r){
  const M = A.mount;
  if (A.land === 'mesa') {
    for (const [c, y0, n] of [[M[1], 62, 4], [M[0], 84, 5]]) for (let i = 0; i < n; i++) {
      const w = 70 + r()*110, x = (i + r()*0.6)/n*LW - 30, y = y0 + r()*26;
      b.fillStyle = c; b.beginPath(); b.moveTo(x - 18, 200); b.lineTo(x, y); b.lineTo(x + w, y); b.lineTo(x + w + 22, 200); b.closePath(); b.fill();
      b.fillStyle = 'rgba(0,0,0,.14)'; for (let k = 1; k < 4; k++) b.fillRect(x - 4*k, y + k*14, w + 8*k, 3);
      b.fillStyle = 'rgba(255,220,160,.12)'; b.fillRect(x, y, w, 3);
    }
  } else if (A.land === 'trees') {
    for (const [c, y0, rad] of [[M[1], 84, 26], [M[0], 104, 22]]) { b.fillStyle = c; for (let x = -10; x < LW + 30; x += rad*1.3 + r()*10) { const yy = y0 + r()*12; b.beginPath(); b.arc(x, yy, rad + r()*8, 0, Math.PI*2); b.fill(); b.fillRect(x - rad, yy, rad*2, 200 - yy); } }
    b.fillStyle = 'rgba(255,250,200,.10)'; for (let i = 0; i < 6; i++) { const x = r()*LW; b.beginPath(); b.moveTo(x, 0); b.lineTo(x + 24, 0); b.lineTo(x + 70, 200); b.lineTo(x + 40, 200); b.closePath(); b.fill(); }
  } else if (A.land === 'sea') {
    const H0 = 98, gr = b.createLinearGradient(0, H0, 0, 200); gr.addColorStop(0, M[0]); gr.addColorStop(1, M[1]);
    b.fillStyle = gr; b.fillRect(0, H0, LW, 200 - H0);
    b.fillStyle = 'rgba(255,220,160,.6)'; for (let y = H0 + 3; y < 200; y += 5) { const w = 10 + (y - H0)*1.1*r(); b.fillRect(LW*0.5 - w/2 + (r() - 0.5)*10, y, w, 2); }
    b.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 30; i++) b.fillRect(r()*LW, H0 + 4 + r()*90, 8 + r()*10, 1.5);
    for (const [sx, z] of [[LW*0.18, 1], [LW*0.8, 0.7]]) { b.fillStyle = '#1a1420'; b.beginPath(); b.moveTo(sx - 20*z, H0 + 8); b.lineTo(sx + 20*z, H0 + 8); b.lineTo(sx + 14*z, H0 + 15); b.lineTo(sx - 14*z, H0 + 15); b.closePath(); b.fill();
      b.fillRect(sx - 1, H0 + 8 - 34*z, 2, 34*z); b.beginPath(); b.moveTo(sx + 2, H0 + 10 - 32*z); b.lineTo(sx + 20*z, H0 + 4); b.lineTo(sx + 2, H0 + 4); b.closePath(); b.fill(); }
  } else if (A.land === 'volcan') {
    b.fillStyle = M[1]; b.beginPath(); b.moveTo(0, 200); for (let x = 0; x <= LW + 40; x += 40) b.lineTo(x, 150 - r()*20); b.lineTo(LW, 200); b.closePath(); b.fill();
    const vx = LW*0.68; b.fillStyle = M[0]; b.beginPath(); b.moveTo(vx - 170, 200); b.lineTo(vx - 28, 62); b.lineTo(vx + 28, 62); b.lineTo(vx + 170, 200); b.closePath(); b.fill();
    let gr = b.createRadialGradient(vx, 62, 2, vx, 62, 60); gr.addColorStop(0, 'rgba(255,190,80,.95)'); gr.addColorStop(1, 'rgba(255,80,20,0)'); b.fillStyle = gr; b.fillRect(vx - 60, 2, 120, 120);
    b.strokeStyle = '#ff7a2a'; b.lineWidth = 3; b.lineCap = 'round';
    for (const [dx, len] of [[-14, 70], [6, 95], [18, 55]]) { b.beginPath(); b.moveTo(vx + dx, 64); b.quadraticCurveTo(vx + dx*2.4, 64 + len*0.5, vx + dx*3.4 + (r() - 0.5)*20, 64 + len); b.stroke(); }
    b.lineCap = 'butt'; b.fillStyle = 'rgba(40,24,24,.6)'; for (let i = 0; i < 7; i++) { b.beginPath(); b.arc(vx - 10 + i*9 + r()*8, 50 - i*8, 9 + i*2.4, 0, Math.PI*2); b.fill(); }
  } else if (A.land === 'cols') {
    b.fillStyle = M[1]; b.fillRect(0, 168, LW, 32);
    for (let x = 14, i = 0; x < LW; x += 52 + r()*20, i++) {
      const top = i % 3 === 1 ? 120 + r()*30 : 82 + r()*6;
      b.fillStyle = M[0]; b.fillRect(x, top, 18, 200 - top); b.fillStyle = 'rgba(0,0,0,.12)'; b.fillRect(x + 12, top, 6, 200 - top);
      b.fillStyle = 'rgba(0,0,0,.1)'; for (let k = 3; k < 15; k += 5) b.fillRect(x + k, top + 6, 1.5, 200 - top - 6);
      if (top < 100) { b.fillStyle = M[0]; b.fillRect(x - 5, top - 6, 28, 7); if (i % 3 === 0) b.fillRect(x - 5, top - 14, 80, 9); }
    }
  }
}

// ---------- salles d'attente : chaque cogneur a la sienne (tirée de son nom) ----------
const wbc = document.createElement('canvas'), wbx = wbc.getContext('2d');
let waitA = 0, waitF = null, arenaFresh = false; const SCONCE = [];
const WROOM = [
  { k:'pierre', n:'Vestiaire de pierre', wall:'stone', wc:['#1c130d','#3b2719'], sc:[96,66,46], floor:'planks', fc:['#5a3b24','#2c1c11'], light:'torch', gate:'arch', props:['bench','rack','banner','barrels'] },
  { k:'tente', n:'Tente de campement', wall:'tent', wc:['#8a2c24','#e6d2a8'], floor:'rug', fc:['#6a4a2c','#3a2616'], light:'lantern', gate:'flap', props:['chest','mirror','banner','stool'] },
  { k:'grange', n:'Grange', wall:'boards', wc:['#6a4426','#3e2816'], floor:'straw', fc:['#a8823e','#6a4e22'], light:'lantern', gate:'door', props:['hay','fork','banner','bucket'] },
  { k:'taverne', n:'Cave de taverne', wall:'brick', wc:['#26120e','#4a2418'], sc:[150,66,46], floor:'flags', fc:['#4a3a32','#241a16'], light:'candle', gate:'arch', props:['casks','table','banner'] },
  { k:'cour', n:'Cour d’entraînement', wall:'outdoor', floor:'grass', fc:['#6a8a3a','#3a5020'], light:'none', gate:'arch', props:['dummy','rack','banner','barrels'] },
  { k:'forge', n:'Armurerie', wall:'stone', wc:['#140e0c','#2c201a'], sc:[74,64,60], floor:'flags', fc:['#3a3230','#1c1614'], light:'forge', gate:'arch', props:['forge','shields','banner','anvil'] },
];
const roomPool = () => WROOM.filter(r => r.k === 'pierre' || shop().own['r_' + r.k]);
const roomOf = f => { const O = roomPool(); return O[hash('salle:' + ((f && f.name) || '')) % O.length]; };
const waitGate = () => ({ x:LW - Math.min(150, LW*0.2) - 18, w:Math.min(150, LW*0.2) });
function buildWait(A, BN){
  A = A || curArena(); BN = BN === undefined ? curBan() : BN;
  const RM = roomOf(waitF); SCONCE.length = 0;
  wbc.width = cv.width; wbc.height = cv.height;
  const b = wbx, r = seeded(23 + hash(RM.k) % 1000), box = (x, y, w, h, rad) => { b.beginPath(); b.roundRect ? b.roundRect(x, y, w, h, rad) : b.rect(x, y, w, h); };
  const emo = (e, x, y, z = 20) => { b.font = z + 'px sans-serif'; b.textAlign = 'center'; b.textBaseline = 'alphabetic'; b.fillText(e, x, y); };
  b.setTransform(dpr*K,0,0,dpr*K,0,0);
  b.fillStyle = '#1a110c'; b.fillRect(0,0,LW,LH);
  b.translate(0, OY);
  const G = waitGate(), gx = G.x, gw = G.w, top = 92;
  // ---- mur
  let gr;
  if (RM.wall === 'outdoor') {
    gr = b.createLinearGradient(0,-OY,0,200); gr.addColorStop(0,'#3a6ab0'); gr.addColorStop(1,'#bcd8ee'); b.fillStyle = gr; b.fillRect(0,-OY,LW,252 + OY);
    b.fillStyle = '#fff8dc'; b.beginPath(); b.arc(LW*0.3, 40, 20, 0, Math.PI*2); b.fill();
    b.fillStyle = 'rgba(255,255,255,.8)'; for (const [x, y] of [[LW*0.12, 60], [LW*0.55, 30], [LW*0.75, 70]]) for (let k = 0; k < 4; k++) { b.beginPath(); b.arc(x + k*13, y + (k % 2)*5, 12, 0, Math.PI*2); b.fill(); }
    b.fillStyle = '#4c7a3e'; for (let x = -10; x < LW + 30; x += 30 + r()*16) { b.beginPath(); b.arc(x, 150 + r()*12, 22 + r()*10, 0, Math.PI*2); b.fill(); }
    b.fillStyle = '#8a7a64'; b.fillRect(0, 176, LW, 76); b.fillStyle = '#a89878'; b.fillRect(0, 170, LW, 9);
    for (let y = 182, row = 0; y < 252; y += 18, row++) for (let x = row % 2 ? -18 : 0; x < LW; x += 36) { b.fillStyle = `rgba(0,0,0,${0.08 + r()*0.08})`; box(x + 2, y, 32, 15, 3); b.fill(); }
  } else {
    gr = b.createLinearGradient(0,-OY,0,252); gr.addColorStop(0, RM.wall === 'tent' ? '#3a1c16' : RM.wc[0]); gr.addColorStop(1, RM.wall === 'tent' ? '#5a2a20' : RM.wc[1]);
    b.fillStyle = gr; b.fillRect(0,-OY,LW,252 + OY);
    if (RM.wall === 'stone' || RM.wall === 'brick') {
      const bw = RM.wall === 'brick' ? 30 : 44, bh = RM.wall === 'brick' ? 13 : 22, sc = RM.sc;
      for (let y = 252 - bh - 4, row = 0; y > -OY - bh - 4; y -= bh + 4, row++) for (let x = row % 2 ? -bw/2 : 0; x < LW; x += bw) {
        const t = r(); b.fillStyle = `rgba(${sc[0] + t*34 | 0},${sc[1] + t*22 | 0},${sc[2] + t*14 | 0},${0.35 + (y + OY)/(260 + OY)*0.3})`; box(x + 2, y + 2, bw - 4, bh, RM.wall === 'brick' ? 2 : 4); b.fill();
      }
    } else if (RM.wall === 'boards') {
      for (let x = 0, i = 0; x < LW; x += 26, i++) { b.fillStyle = i % 2 ? 'rgba(255,220,170,.06)' : 'rgba(0,0,0,.12)'; b.fillRect(x, -OY, 25, 252 + OY); b.fillStyle = 'rgba(0,0,0,.35)'; b.fillRect(x + 25, -OY, 1.5, 252 + OY); b.fillStyle = 'rgba(0,0,0,.4)'; b.fillRect(x + 11, 120, 3, 3); b.fillRect(x + 11, 214, 3, 3); }
      b.fillStyle = '#3a2414'; b.fillRect(0, 112, LW, 14); b.fillStyle = 'rgba(255,220,170,.12)'; b.fillRect(0, 112, LW, 2);
      b.fillStyle = '#2e1c10'; b.fillRect(0, -OY, LW, 40 + OY);
    } else if (RM.wall === 'tent') {
      for (let x = 0, i = 0; x < LW; x += 34, i++) { gr = b.createLinearGradient(0, -OY, 0, 252); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(0.35, 'rgba(0,0,0,0)'); b.fillStyle = RM.wc[i % 2]; b.fillRect(x, -OY, 34, 252 + OY); b.fillStyle = gr; b.fillRect(x, -OY, 34, 252 + OY); }
      b.fillStyle = 'rgba(40,16,10,.35)'; for (let x = 0; x < LW; x += 34) { b.beginPath(); b.moveTo(x, 40); b.quadraticCurveTo(x + 17, 52, x + 34, 40); b.lineTo(x + 34, 36); b.lineTo(x, 36); b.fill(); }
      b.strokeStyle = '#4a2c1a'; b.lineWidth = 7; b.beginPath(); b.moveTo(LW*0.5, -OY); b.lineTo(LW*0.5, 252); b.stroke();
      b.strokeStyle = 'rgba(60,30,20,.6)'; b.lineWidth = 2; for (const x of [0, LW]) { b.beginPath(); b.moveTo(LW*0.5, -OY + 10); b.lineTo(x, 120); b.stroke(); }
    }
  }
  // ---- ouverture sur l'arène
  const view = () => { gr = b.createLinearGradient(0, top, 0, 252); gr.addColorStop(0, A.sky[1]); gr.addColorStop(0.45, A.sky[2]); gr.addColorStop(0.62, A.wall[0]); gr.addColorStop(0.7, A.sand[1]); gr.addColorStop(1, A.sand[0]); b.fillStyle = gr; b.fill(); b.clip();
    b.fillStyle = A.stand; b.fillRect(gx - 40, top + gw*0.62, gw + 80, 18);
    b.fillStyle = A.crowd[0]; for (let x = gx - 30; x < gx + gw + 30; x += 9) { b.beginPath(); b.ellipse(x, top + gw*0.62 + 2, 3.5, 4.5, 0, 0, Math.PI*2); b.fill(); } };
  { b.save(); b.beginPath();
  if (RM.gate === 'flap') { b.moveTo(gx, 252); b.lineTo(gx + gw/2, 96); b.lineTo(gx + gw, 252); b.closePath(); view(); b.restore();
    b.fillStyle = RM.wc[1]; b.beginPath(); b.moveTo(gx + gw/2, 96); b.lineTo(gx - 26, 252); b.lineTo(gx + 8, 252); b.closePath(); b.fill(); b.beginPath(); b.moveTo(gx + gw/2, 96); b.lineTo(gx + gw + 26, 252); b.lineTo(gx + gw - 8, 252); b.closePath(); b.fill();
    b.fillStyle = 'rgba(0,0,0,.25)'; b.beginPath(); b.moveTo(gx + gw/2, 96); b.lineTo(gx + 8, 252); b.lineTo(gx - 4, 252); b.closePath(); b.fill();
    b.strokeStyle = '#4a2c1a'; b.lineWidth = 3; b.beginPath(); b.moveTo(gx - 26, 186); b.lineTo(gx + 6, 196); b.stroke();
  } else if (RM.gate === 'door') { b.rect(gx, 104, gw, 148); view(); b.restore();
    b.strokeStyle = '#2e1c10'; b.lineWidth = 8; b.strokeRect(gx - 4, 100, gw + 8, 156);
    b.fillStyle = '#5a3a20'; b.save(); b.translate(gx + gw + 4, 100); b.transform(1, 0.12, 0, 1, 0, 0); b.fillRect(0, 0, 26, 152); b.strokeStyle = '#3a2414'; b.lineWidth = 3; b.beginPath(); b.moveTo(0, 6); b.lineTo(26, 146); b.moveTo(26, 6); b.lineTo(0, 146); b.stroke(); b.restore();
  } else {
    b.moveTo(gx, 252); b.lineTo(gx, top + gw/2); b.arc(gx + gw/2, top + gw/2, gw/2, Math.PI, 0); b.lineTo(gx + gw, 252); b.closePath(); view();
    b.strokeStyle = '#2a1d16'; b.lineWidth = 5;
    for (let x = gx + 12; x < gx + gw; x += 20) { b.beginPath(); b.moveTo(x, top - 10); b.lineTo(x, top + gw*0.42); b.stroke(); }
    for (let y = top + 8; y < top + gw*0.42; y += 20) { b.beginPath(); b.moveTo(gx, y); b.lineTo(gx + gw, y); b.stroke(); }
    b.fillStyle = '#2a1d16'; for (let x = gx + 12; x < gx + gw; x += 20) { b.beginPath(); b.moveTo(x - 4, top + gw*0.42); b.lineTo(x + 4, top + gw*0.42); b.lineTo(x, top + gw*0.42 + 9); b.closePath(); b.fill(); }
    b.restore();
    b.strokeStyle = RM.wall === 'outdoor' ? '#a89878' : '#6b5544'; b.lineWidth = 9; b.beginPath(); b.moveTo(gx - 4, 254); b.lineTo(gx - 4, top + gw/2); b.arc(gx + gw/2, top + gw/2, gw/2 + 4, Math.PI, 0); b.lineTo(gx + gw + 4, 254); b.stroke();
  } }
  // ---- sol
  const fb = 108 + Math.max(0, LH - 360 - OY);
  gr = b.createLinearGradient(0,252,0,360); gr.addColorStop(0, RM.fc[0]); gr.addColorStop(1, RM.fc[1]);
  b.fillStyle = gr; b.fillRect(0,252,LW,fb);
  b.fillStyle = 'rgba(0,0,0,.35)'; b.fillRect(0,252,LW,4);
  if (RM.floor === 'planks') { for (let y = 266, k = 0; y < 360; y += 14 + k*3, k++) { b.fillStyle = 'rgba(0,0,0,.22)'; b.fillRect(0, y, LW, 2); for (let x = r()*60; x < LW; x += 70 + r()*60) b.fillRect(x, y - 14 - k*3, 2, 14 + k*3); } }
  else if (RM.floor === 'flags') { for (let y = 258, k = 0; y < 360; y += 16 + k*4, k++) for (let x = -r()*40; x < LW; x += 40 + r()*40 + k*8) { b.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,240,220'},${0.06 + r()*0.08})`; box(x + 2, y + 2, 36 + k*8, 12 + k*4, 3); b.fill(); } }
  else if (RM.floor === 'straw' || RM.floor === 'grass') { b.strokeStyle = RM.floor === 'straw' ? 'rgba(255,230,150,.35)' : 'rgba(200,240,140,.3)'; b.lineWidth = 1.5; for (let i = 0; i < LW*0.9; i++) { const x = r()*LW, y = 258 + r()*100; b.beginPath(); b.moveTo(x, y); b.lineTo(x + (r() - 0.5)*10, y - 4 - r()*5); b.stroke(); } }
  else if (RM.floor === 'rug') { const rx = LW*0.5; b.fillStyle = '#7a2420'; b.beginPath(); b.ellipse(rx, 300, LW*0.32, 34, 0, 0, Math.PI*2); b.fill(); b.strokeStyle = '#e0b060'; b.lineWidth = 3; b.beginPath(); b.ellipse(rx, 300, LW*0.32 - 8, 27, 0, 0, Math.PI*2); b.stroke(); b.strokeStyle = 'rgba(224,176,96,.5)'; b.beginPath(); b.ellipse(rx, 300, LW*0.16, 13, 0, 0, Math.PI*2); b.stroke(); }
  // lumière de l'arène qui entre par l'ouverture
  gr = b.createLinearGradient(gx + gw/2, 252, gx - gw*0.6, 360); gr.addColorStop(0,'rgba(255,214,150,.28)'); gr.addColorStop(1,'rgba(255,214,150,0)');
  b.fillStyle = gr; b.beginPath(); b.moveTo(gx, 254); b.lineTo(gx + gw, 254); b.lineTo(gx + gw*0.8, 360); b.lineTo(gx - gw*0.9, 360); b.closePath(); b.fill();
  // ---- objets (à gauche, contre le mur ; le cogneur se tient au centre)
  const L0 = LW*0.04, slot = Math.min(170, LW*0.27); let x = L0;
  const BNC = BN ? BANC[BN.c] : '#8a2a1f', BNE = BN ? BANE[BN.e] : '⚔️';
  for (const pr of RM.props) {
    if (x > gx - 90) break;
    if (pr === 'banner') { if (x + 40 > LW*0.42) continue; b.fillStyle = '#4a2f1d'; b.fillRect(x - 6, 118, 52, 5); b.fillStyle = BNC; b.beginPath(); b.moveTo(x, 122); b.lineTo(x + 40, 122); b.lineTo(x + 40, 196); b.lineTo(x + 20, 184); b.lineTo(x, 196); b.closePath(); b.fill(); b.fillStyle = '#f2b33d'; b.fillRect(x, 122, 40, 4); emo(BNE, x + 20, 166); x += 70; continue; }
    if (pr === 'bench') { const w = slot; b.fillStyle = '#2a1a10'; b.fillRect(x + 10, 238, 8, 26); b.fillRect(x + w - 18, 238, 8, 26); b.fillStyle = '#7a5233'; box(x, 230, w, 11, 3); b.fill(); emo('🧺', x + w*0.22, 229, 15); emo('🥤', x + w*0.78, 229, 15); x += w*0.2; continue; }
    if (pr === 'rack') { const w = Math.min(150, slot); b.fillStyle = '#4a2f1d'; b.fillRect(x, 168, w, 6); b.fillRect(x, 208, w, 6); ['🗡️','🪓','🔱','🏏'].forEach((e, i) => { b.save(); b.translate(x + 18 + i*(w - 30)/3, 192); b.rotate(-0.15 + i*0.1); emo(e, 0, 8, 22); b.restore(); }); x += w + 20; continue; }
    if (pr === 'barrels') { for (const [dx, w] of [[0, 30], [34, 24]]) { const bx = x + dx; b.fillStyle = '#6a4228'; box(bx, 252 - w*1.3, w, w*1.3, 6); b.fill(); b.fillStyle = '#2a1a10'; b.fillRect(bx, 252 - w*1.05, w, 3); b.fillRect(bx, 252 - w*0.35, w, 3); } x += 80; continue; }
    if (pr === 'chest') { b.fillStyle = '#6a4024'; box(x, 214, 64, 38, 6); b.fill(); b.fillStyle = '#8a5a30'; box(x, 206, 64, 14, 6); b.fill(); b.fillStyle = '#e0b060'; b.fillRect(x + 10, 206, 5, 46); b.fillRect(x + 49, 206, 5, 46); b.fillRect(x + 28, 222, 8, 9); x += 84; continue; }
    if (pr === 'mirror') { b.fillStyle = '#4a2c1a'; b.fillRect(x + 22, 200, 5, 52); b.fillRect(x + 10, 248, 30, 4); gr = b.createLinearGradient(x, 140, x + 50, 200); gr.addColorStop(0, '#d8ecf4'); gr.addColorStop(1, '#6a8aa0'); b.fillStyle = '#c8a050'; b.beginPath(); b.ellipse(x + 25, 168, 21, 34, 0, 0, Math.PI*2); b.fill(); b.fillStyle = gr; b.beginPath(); b.ellipse(x + 25, 168, 16, 29, 0, 0, Math.PI*2); b.fill(); x += 66; continue; }
    if (pr === 'stool') { b.fillStyle = '#5a3a22'; b.fillRect(x + 4, 232, 4, 20); b.fillRect(x + 26, 232, 4, 20); box(x, 226, 34, 7, 3); b.fill(); emo('🍎', x + 17, 225, 14); x += 50; continue; }
    if (pr === 'hay') { for (const [dx, dy, w] of [[0, 0, 66], [70, 0, 56], [24, -30, 60]]) { b.fillStyle = '#d6aa4a'; box(x + dx, 222 + dy, w, 30, 5); b.fill(); b.strokeStyle = 'rgba(120,80,20,.5)'; b.lineWidth = 1.5; for (let k = 6; k < w; k += 7) { b.beginPath(); b.moveTo(x + dx + k, 224 + dy); b.lineTo(x + dx + k - 3, 250 + dy); b.stroke(); } b.fillStyle = '#7a4a1a'; b.fillRect(x + dx + w*0.3, 222 + dy, 3, 30); b.fillRect(x + dx + w*0.7, 222 + dy, 3, 30); } x += 146; continue; }
    if (pr === 'fork') { b.strokeStyle = '#7a5230'; b.lineWidth = 4; b.beginPath(); b.moveTo(x + 6, 252); b.lineTo(x + 26, 140); b.stroke(); b.strokeStyle = '#9aa0a6'; b.lineWidth = 3; for (const d of [-8, 0, 8]) { b.beginPath(); b.moveTo(x + 26 + d*0.2, 142); b.lineTo(x + 29 + d, 116); b.stroke(); } x += 44; continue; }
    if (pr === 'bucket') { emo('🪣', x + 14, 250, 26); x += 36; continue; }
    if (pr === 'casks') { for (const [dx, dy] of [[0, 0], [52, 0], [26, -44]]) { const cx = x + dx + 24, cy = 228 + dy; b.fillStyle = '#6e4428'; b.beginPath(); b.arc(cx, cy, 23, 0, Math.PI*2); b.fill(); b.strokeStyle = '#2a1a10'; b.lineWidth = 3; b.beginPath(); b.arc(cx, cy, 17, 0, Math.PI*2); b.stroke(); b.fillStyle = '#2a1a10'; b.beginPath(); b.arc(cx, cy, 3, 0, Math.PI*2); b.fill(); } x += 110; continue; }
    if (pr === 'table') { b.fillStyle = '#5a3a22'; b.fillRect(x + 8, 222, 6, 30); b.fillRect(x + 66, 222, 6, 30); b.fillStyle = '#7a5233'; box(x, 214, 80, 9, 3); b.fill(); emo('🍺', x + 22, 212, 18); emo('🍗', x + 56, 212, 18); SCONCE.push({ x:x + 40, y:198, kind:'candle' }); b.fillStyle = '#efe2c0'; b.fillRect(x + 37, 202, 6, 12); x += 96; continue; }
    if (pr === 'dummy') { const cx = x + 30; b.fillStyle = '#6a4a2a'; b.fillRect(cx - 3, 150, 6, 102); b.fillRect(cx - 30, 176, 60, 6); b.fillStyle = '#c8a46a'; box(cx - 16, 168, 32, 54, 10); b.fill(); b.beginPath(); b.arc(cx, 152, 13, 0, Math.PI*2); b.fill(); b.strokeStyle = '#8a6a3a'; b.lineWidth = 2; b.beginPath(); b.moveTo(cx - 16, 194); b.lineTo(cx + 16, 194); b.stroke(); b.fillStyle = '#c0392b'; b.beginPath(); b.arc(cx, 188, 6, 0, Math.PI*2); b.fill(); x += 80; continue; }
    if (pr === 'forge') { b.fillStyle = '#3a2c26'; box(x, 188, 76, 64, 6); b.fill(); gr = b.createLinearGradient(0, 206, 0, 236); gr.addColorStop(0, '#ffd27a'); gr.addColorStop(1, '#c2381a'); b.fillStyle = gr; box(x + 12, 206, 52, 26, 8); b.fill(); b.fillStyle = '#2a201c'; b.fillRect(x + 18, 120, 40, 70); SCONCE.push({ x:x + 38, y:214, kind:'forge' }); x += 94; continue; }
    if (pr === 'anvil') { b.fillStyle = '#3c3c44'; b.beginPath(); b.moveTo(x, 222); b.lineTo(x + 62, 222); b.lineTo(x + 50, 232); b.lineTo(x + 14, 232); b.closePath(); b.fill(); b.fillRect(x + 22, 232, 20, 12); b.fillRect(x + 12, 244, 40, 8); b.fillStyle = 'rgba(255,255,255,.2)'; b.fillRect(x + 2, 222, 58, 2); x += 76; continue; }
    if (pr === 'shields') { for (const [dx, c] of [[18, '#2e6fb3'], [62, '#c0392b']]) { b.fillStyle = '#5a4030'; b.beginPath(); b.arc(x + dx, 150, 20, 0, Math.PI*2); b.fill(); b.fillStyle = c; b.beginPath(); b.arc(x + dx, 150, 16, 0, Math.PI*2); b.fill(); b.fillStyle = '#d0d0d0'; b.beginPath(); b.arc(x + dx, 150, 5, 0, Math.PI*2); b.fill(); } x += 92; continue; }
  }
  // ---- éclairage fixe
  if (RM.light === 'torch') for (const lx of [LW*0.36, gx - 30]) { SCONCE.push({ x:lx, y:140, kind:'torch' }); b.fillStyle = '#2a1a10'; b.fillRect(lx - 3, 150, 6, 22); b.fillStyle = '#5a3a24'; b.fillRect(lx - 8, 144, 16, 8); }
  if (RM.light === 'lantern') for (const lx of [LW*0.3, gx - 34]) { SCONCE.push({ x:lx, y:118, kind:'lantern' }); b.strokeStyle = '#2a1a10'; b.lineWidth = 2; b.beginPath(); b.moveTo(lx, -OY); b.lineTo(lx, 104); b.stroke(); b.fillStyle = '#2a1a10'; box(lx - 8, 104, 16, 24, 3); b.fill(); b.fillStyle = '#ffd88a'; b.fillRect(lx - 5, 108, 10, 16); }
  if (RM.light === 'candle') for (const lx of [LW*0.34, gx - 30]) { SCONCE.push({ x:lx, y:150, kind:'candle' }); b.fillStyle = '#3a2a20'; b.fillRect(lx - 9, 166, 18, 4); b.fillStyle = '#efe2c0'; b.fillRect(lx - 3, 154, 6, 12); }
  // pénombre sur les bords (légère en plein air)
  gr = b.createRadialGradient(LW*0.5, 230, 60, LW*0.5, 230, Math.max(LW, 360)*0.75); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1, RM.light === 'none' ? 'rgba(0,0,0,.18)' : 'rgba(0,0,0,.55)');
  b.fillStyle = gr; b.fillRect(0, -OY, LW, LH);
}
const isWaiting = () => fs.length === 1 && isOwn(fs[0]);
let waitSig = '';

// ---------- temps, tweens, effets ----------
let slowMs = 0, slowK = 1; function slowmo(ms, k){ if (reduce || skipNow || speed >= 4) return; slowMs = Math.max(slowMs, ms); slowK = k; }
let speed = 1, hs = 0, wt = 0, last = 0, trauma = 0;
const TORN_C = { none:['rgba(225,240,248,0.62)', 'rgba(120,150,170,0.55)', 'rgba(255,255,255,0.9)'], fire:['rgba(255,205,110,0.66)', 'rgba(215,70,25,0.6)', 'rgba(255,240,170,0.95)'], ice:['rgba(215,240,255,0.7)', 'rgba(110,170,225,0.6)', 'rgba(255,255,255,0.95)'], tox:['rgba(190,235,120,0.62)', 'rgba(70,140,40,0.62)', 'rgba(235,255,190,0.95)'], bolt:['rgba(165,150,210,0.62)', 'rgba(55,50,100,0.66)', 'rgba(230,220,255,0.95)'] };
const CIRC = [], TW = [], WAITS = [], P = [], RINGS = [], TXT = [], BOLTS = [], BEAMS = [], SLASH = [], PROJ = [];
const G = { dark:0, flash:0, flashC:'#ffffff', banner:null, cloudX:null };
const EASE = { lin:u => u, out:u => 1 - (1-u)**3, in:u => u*u*u, io:u => u < 0.5 ? 4*u*u*u : 1 - (-2*u+2)**3/2 };
function tween(o, to, ms, e = 'out'){
  for (const t of TW) if (t.o === o) for (const k in to) delete t.to[k];
  return new Promise(res => { const from = {}; for (const k in to) from[k] = o[k]; TW.push({ o, from, to, t:0, d:ms, e:EASE[e], res }); });
}
function anim(ms, fn){ return new Promise(res => TW.push({ fn, t:0, d:ms, e:EASE.lin, res })); }
function wait(ms){ return new Promise(res => WAITS.push({ at:wt + ms, res })); }
function shake(v){ trauma = Math.min(1, trauma + v); }
function stop(ms){ hs = Math.max(hs, ms); }
function part(o){ if (P.length < 900) P.push(Object.assign({ x:0, y:0, vx:0, vy:0, life:0, max:600, size:4, g:0, drag:0.95, kind:'fire', rot:rnd()*6, vr:(rnd()-0.5)*0.3 }, o)); }
let SPQ = 0; /* rareté du sort en cours : plus de particules, d'éclats et d'ondes */
function burst(x, y, n, kind, sp = 3, size = 5, o = {}){ if (reduce) n = Math.ceil(n*0.5);
  if (SPQ > 0) { n = Math.round(n*(1 + 0.32*SPQ)); size *= 1 + 0.07*SPQ; }
  for (let i = 0; i < n; i++) {
    const a = o.ang != null ? o.ang + (rnd()-0.5)*(o.spread || 1) : rnd()*Math.PI*2, v = sp*(0.3 + rnd());
    part({ x:x + (rnd()-0.5)*(o.jx || 0), y:y + (rnd()-0.5)*(o.jy || 0), vx:Math.cos(a)*v, vy:Math.sin(a)*v - (o.up || 0),
      size:size*(0.5 + rnd()), max:(o.max || 600)*(0.6 + rnd()*0.7), kind, g:o.g || 0, drag:o.drag || 0.94 });
  }
}
function ring(x, y, r1, color, w = 4, max = 380){ if (SPQ > 0) { r1 *= 1 + 0.12*SPQ; w *= 1 + 0.1*SPQ; } RINGS.push({ x, y, r1, color, w, life:0, max }); }
function text(x, y, s, color, size = 22, max = 900, o = {}){
  size = Math.max(size, 16/K); // k : rang dans la pile des textes frais au même endroit (ex. « Critique ! » + « Étourdi »)
  const k = Math.min(3, TXT.filter(t => t.life < t.max*0.6 && Math.abs(t.x - x) < 80 && Math.abs(t.y - y) < 60).length);
  TXT.push({ x:x + (rnd()-0.5)*14, y, s, color, size, life:0, max, k, pop:o.pop || 1.7, ink:o.ink || null, drift:o.drift == null ? 40 : o.drift }); }
// avancement d'un tournoi au-dessus de l'arène : tours gagnés ✓, tour en cours ⚔️, tours à venir
function setStep(title, steps, sub){
  const el = document.getElementById('tstep'); if (!el) return;
  if (!title) { el.hidden = true; el.innerHTML = ''; return; }
  el.innerHTML = `<b class="tst">${esc(title)}</b><ol>${steps.map(x => `<li class="${x.s}" ${x.s === 'cur' ? 'aria-current="step"' : ''}><i aria-hidden="true">${x.s === 'win' ? '✓' : x.s === 'loss' ? '✗' : x.s === 'cur' ? '⚔️' : ''}</i>${esc(x.n)}</li>`).join('')}</ol>${sub ? `<span class="tsub">${esc(sub)}</span>` : ''}`;
  el.hidden = false;
}
function banner(s, color = '#f2b33d', small = false){ G.banner = { s, color, life:0, max:small ? 1100 : 1500, small }; }
function screenFlash(c, a){ const t = performance.now(); if (t - (screenFlash.t || 0) < 333) return; screenFlash.t = t; G.flashC = c; G.flash = Math.min(reduce ? a/3 : a, 0.4); }

function step(dt){
  for (let i = TW.length - 1; i >= 0; i--) {
    const t = TW[i]; t.t += dt; const u = Math.min(1, t.t / t.d), e = t.e(u);
    if (t.fn) t.fn(e); else for (const k in t.to) t.o[k] = t.from[k] + (t.to[k] - t.from[k])*e;
    if (u >= 1) { TW.splice(i,1); t.res(); }
  }
  for (let i = WAITS.length - 1; i >= 0; i--) if (wt >= WAITS[i].at) { const w = WAITS[i]; WAITS.splice(i,1); w.res(); }
  const f = dt/16;
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i]; p.life += dt; if (p.life >= p.max) { P.splice(i,1); continue; }
    p.vx *= p.drag**f; p.vy = p.vy*p.drag**f + p.g*f; p.x += p.vx*f; p.y += p.vy*f; p.rot += p.vr*f;
    if (p.kind === 'fire' || p.kind === 'smoke' || p.kind === 'ember' || p.kind === 'snow') p.x += Math.sin(p.life*(p.kind === 'snow' ? 0.003 : 0.008) + p.rot*6)*(p.kind === 'smoke' ? 0.35 : 0.22)*f;
    if (p.kind === 'drip' && p.size > 2 && p.y > GY + 8) { p.life = p.max; for (let j = 0; j < 3; j++) part({ x:p.x, y:GY + 8, vx:(rnd()-0.5)*1.6, vy:-0.6 - rnd()*0.8, size:1.4, max:260, kind:'drip', g:0.1 }); continue; }
    if (p.kind !== 'smoke' && p.y > GY + 12 && p.g > 0) { p.y = GY + 12; p.vy *= -0.3; p.vx *= 0.6; }
  }
  for (const a of [RINGS, TXT, BOLTS, BEAMS, SLASH, CIRC]) for (let i = a.length - 1; i >= 0; i--) { a[i].life += dt; if (a[i].life >= a[i].max) a.splice(i,1); }
  if (G.banner) { G.banner.life += dt; if (G.banner.life > G.banner.max) G.banner = null; }
  G.flash = Math.max(0, G.flash - dt*0.004);
  for (const p of PROJ) {
    if (p.kind === 'fire') { for (let i = 0; i < 3; i++) part({ x:p.x + (rnd()-0.5)*8, y:p.y + (rnd()-0.5)*8, vx:-p.dir*(1 + rnd()*2), vy:(rnd()-0.5)*1.4 - 0.4, size:6 + rnd()*6, max:320, kind:'fire' }); }
    else if (p.kind === 'ice') for (let i = 0; i < 2; i++) part({ x:p.x + (rnd()-0.5)*14, y:p.y + (rnd()-0.5)*14, vx:-p.dir*(0.5 + rnd()), vy:(rnd()-0.5), size:2 + rnd()*2, max:380, kind:'frost' });
    else if (p.kind === 'tox') { for (let i = 0; i < 2; i++) part({ x:p.x + (rnd()-0.5)*18, y:p.y + (rnd()-0.5)*18, vx:-p.dir*(0.4 + rnd()), vy:-0.3 - rnd()*0.5, size:3 + rnd()*4, max:600, kind:'tox' }); }
    else if (p.kind === 'meteor') { for (let i = 0; i < 6; i++) part({ x:p.x + (rnd()-0.5)*26, y:p.y + (rnd()-0.5)*26, vx:-p.vx*0.12 + (rnd()-0.5), vy:-p.vy*0.12 + (rnd()-0.5), size:8 + rnd()*10, max:420, kind:'fire' }); if (rnd() < 0.5) part({ x:p.x, y:p.y, vx:(rnd()-0.5), vy:(rnd()-0.5), size:10 + rnd()*8, max:1200, kind:'smoke' }); if (rnd() < 0.5) part({ x:p.x, y:p.y, vx:(rnd()-0.5)*4, vy:(rnd()-0.5)*4, max:900, kind:'ember', drag:0.98 }); }
    else if (p.kind === 'shot') { if (p.pk && rnd() < 0.9) part({ x:p.x - p.dir*6 + (rnd()-0.5)*6, y:p.y + (rnd()-0.5)*6, vx:-p.dir*(0.5 + rnd()), vy:(rnd()-0.5)*0.8, size:p.st === 'missile' ? 5 : 4, max:p.pk === 'smoke' ? 520 : 320, kind:p.pk }); }
    else if (p.kind === 'arrow' && p.fx) { for (let i = 0; i < 2; i++) part({ x:p.x - p.dir*10 + (rnd()-0.5)*6, y:p.y + (rnd()-0.5)*6, vx:-p.dir*(0.4 + rnd()), vy:(rnd()-0.5)*0.6, size:p.fx === 'tox' ? 3 + rnd()*3 : 2.4, max:p.fx === 'tox' ? 520 : 260, kind:p.fx === 'tox' ? 'tox' : 'spark' }); }
    else if (p.kind === 'bomb') { if (rnd() < 0.8) part({ x:p.x + 7, y:p.y - 13, vx:(rnd()-0.5)*3, vy:-rnd()*3, size:3, max:220, kind:'spark' }); }
  }
}

const FIRE = ['#fff6c8','#ffd36b','#ff9a3c','#ff5a1f','#b8260f','#5a0d06'];
function drawParticles(add){
  for (const p of P) {
    const u = p.life/p.max, isAdd = p.kind === 'fire' || p.kind === 'frost' || p.kind === 'elec' || p.kind === 'spark' || p.kind === 'heal' || p.kind === 'ember';
    if (isAdd !== add) continue;
    g.globalAlpha = 1 - u;
    if (p.kind === 'fire') { // langue de flamme : étirée dans le sens du mouvement, couleur qui refroidit, cœur clair au début
      const r = p.size*(1 - u*0.55)*(0.88 + 0.12*Math.sin(p.life*0.05 + p.rot*9)), sp = Math.hypot(p.vx, p.vy), st = 1 + Math.min(1.4, sp*0.45);
      g.fillStyle = FIRE[Math.min(5, u*6.5|0)]; g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(p.vy, p.vx) + Math.PI/2);
      g.beginPath(); g.moveTo(0, -r*st*1.25); g.quadraticCurveTo(r*1.05, -r*0.2, 0, r); g.quadraticCurveTo(-r*1.05, -r*0.2, 0, -r*st*1.25); g.fill();
      if (u < 0.25) { g.globalAlpha = (1 - u/0.25)*0.55; g.fillStyle = '#fffbe6'; ell(0, r*0.15, r*0.42, r*0.5); g.fill(); }
      g.restore(); }
    else if (p.kind === 'ember') { const fl = 0.55 + 0.45*Math.sin(p.life*0.03 + p.rot*7); g.globalAlpha = (1 - u)*fl; g.strokeStyle = u < 0.4 ? '#ffd36b' : '#ff7a2f'; g.lineWidth = 1.6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx*1.8, p.y - p.vy*1.8); g.stroke(); g.lineCap = 'butt'; g.fillStyle = '#ffe9a8'; g.fillRect(p.x - 0.8, p.y - 0.8, 1.6, 1.6); }
    else if (p.kind === 'frost') { const tw = 0.6 + 0.4*Math.sin(p.life*0.025 + p.rot*5), r = p.size*1.4*tw; g.strokeStyle = u < 0.3 ? '#ffffff' : '#bfeaff'; g.lineWidth = 1.2;
      g.beginPath(); for (let i = 0; i < 3; i++) { const an = p.rot + i*Math.PI/3; g.moveTo(p.x - Math.cos(an)*r, p.y - Math.sin(an)*r); g.lineTo(p.x + Math.cos(an)*r, p.y + Math.sin(an)*r); } g.stroke();
      g.fillStyle = '#ffffff'; ell(p.x, p.y, p.size*0.45, p.size*0.45); g.fill(); }
    else if (p.kind === 'heal') { g.fillStyle = '#7dff9a'; g.fillRect(p.x - p.size, p.y - 1.5, p.size*2, 3); g.fillRect(p.x - 1.5, p.y - p.size, 3, p.size*2); }
    else if (p.kind === 'spark' || p.kind === 'elec') {
      g.strokeStyle = p.kind === 'elec' ? (u < 0.4 ? '#ffffff' : '#8fdcff') : (u < 0.4 ? '#ffffff' : '#ffd36b');
      g.lineWidth = Math.max(1, p.size*0.5*(1 - u)); g.beginPath(); g.moveTo(p.x, p.y);
      if (p.kind === 'elec') { const L = 2.4, jx = -p.vy*0.5, jy = p.vx*0.5, z = ((p.life/40) | 0) % 2 ? 1 : -1; g.lineTo(p.x - p.vx*L*0.33 + jx*z, p.y - p.vy*L*0.33 + jy*z); g.lineTo(p.x - p.vx*L*0.66 - jx*z, p.y - p.vy*L*0.66 - jy*z); g.lineTo(p.x - p.vx*L, p.y - p.vy*L); }
      else g.lineTo(p.x - p.vx*2.2, p.y - p.vy*2.2);
      g.stroke();
    } else if (p.kind === 'smoke') { const a = 0.38*(1 - u)*Math.min(1, u*8), r = p.size*(1 + u*1.8); g.globalAlpha = a; g.fillStyle = '#3a2a33'; ell(p.x, p.y, r, r*0.9); g.fill();
      g.globalAlpha = a*0.6; g.fillStyle = '#5a4a52'; ell(p.x + r*0.35*Math.cos(p.rot), p.y - r*0.3, r*0.6, r*0.55); g.fill(); }
    else if (p.kind === 'snow') { g.globalAlpha = Math.min(1, u*5)*(1 - u)*0.9; g.fillStyle = '#f4fbff'; ell(p.x, p.y, p.size, p.size); g.fill(); }
    else if (p.kind === 'drip') { g.fillStyle = '#7fcf3a'; g.strokeStyle = '#d6ff9e'; g.lineWidth = 1; g.beginPath(); g.moveTo(p.x, p.y - p.size*2.4); g.quadraticCurveTo(p.x + p.size*1.2, p.y, p.x, p.y + p.size); g.quadraticCurveTo(p.x - p.size*1.2, p.y, p.x, p.y - p.size*2.4); g.fill(); g.stroke(); }
    else if (p.kind === 'blood') { g.globalAlpha = 0.9*(1 - u); g.fillStyle = '#b3202a'; ell(p.x, p.y, p.size*0.55, p.size*0.8); g.fill(); }
    else if (p.kind === 'dust') { g.globalAlpha = 0.55*(1 - u); g.fillStyle = '#e2bd8a'; ell(p.x, p.y, p.size*(1 + u), p.size*(0.7 + u*0.7)); g.fill(); }
    else if (p.kind === 'shard') {
      g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = '#c9f0ff'; g.strokeStyle = '#ffffff'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(0, -p.size*1.6); g.lineTo(p.size*0.6, 0); g.lineTo(0, p.size*1.6); g.lineTo(-p.size*0.6, 0); g.closePath(); g.fill(); g.stroke(); g.restore();
    } else if (p.kind === 'tox') { // bulle qui ondule puis éclate
      const r = p.size*(1 + u*0.8), wob = 1 + 0.08*Math.sin(p.life*0.02 + p.rot*4);
      if (u < 0.86) { g.globalAlpha = 0.7*(1 - u*0.6); g.fillStyle = '#6fcf3a'; ell(p.x, p.y, r*wob, r/wob); g.fill(); g.strokeStyle = '#d6ff9e'; g.lineWidth = 1.2; g.stroke();
        g.globalAlpha = 0.8*(1 - u); g.fillStyle = '#f0ffd8'; ell(p.x - r*0.35, p.y - r*0.38, r*0.26, r*0.2); g.fill(); }
      else { const v = (u - 0.86)/0.14; g.globalAlpha = 0.8*(1 - v); g.strokeStyle = '#d6ff9e'; g.lineWidth = 1.4; ell(p.x, p.y, r*(1 + v*0.9), r*(1 + v*0.9)); g.stroke(); } }
    else if (p.kind === 'glyph') { g.globalAlpha = Math.min(1, (1 - u)*2.2)*(p.a || 1); g.font = `${Math.round(p.size*2.7)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.t, p.x, p.y); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; } /* 20/12 : icône qui voltige (animations des cartes de soutien : chaque carte a la sienne) */
    else if (p.kind === 'shadow') { g.globalAlpha = 0.65*(1 - u); g.fillStyle = u < 0.25 ? '#9a5cff' : '#2a1440'; ell(p.x, p.y, p.size*(1 + u*1.3), p.size*(1 + u*1.3)); g.fill(); }
    else if (p.kind === 'rope') { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = '#c99a5a'; g.fillRect(-5, -1.2, 10, 2.4); g.restore(); }
    else if (p.kind === 'conf') { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = CLOTH[(p.size*7|0) % CLOTH.length]; g.fillRect(-3, -2, 6, 4); g.restore(); }
  }
  g.globalAlpha = 1;
}

// ---------- dessin des cogneurs ----------
const INK = '#24121c';
const shC = {};
function shade(c, t){
  const key = c + t; if (shC[key]) return shC[key];
  const A = hx(c), f = v => Math.round(clamp(t < 0 ? v*(1 + t) : v + (255 - v)*t, 0, 255)).toString(16).padStart(2,'0');
  return shC[key] = '#' + f(A[0]) + f(A[1]) + f(A[2]);
}
let ARMA = 0; // angle du bras qui tient l'arme (pour orienter l'arc)
const SLO = { on:false, p:0, st:true }; /* tir de fronde : état de la poche */
const RWDRAW = {
  r_clef(col){ rr(-3,16,6,50,3); g.fillStyle = col('#c9d3dc'); g.fill(); g.stroke(); g.beginPath(); g.arc(0,74,11,0.55,Math.PI*2 - 0.55); g.lineWidth = 7; g.stroke(); g.strokeStyle = col('#c9d3dc'); g.lineWidth = 4; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  r_scie(col){ rr(-3,16,6,30,3); g.fillStyle = col('#7a4a1a'); g.fill(); g.stroke(); ell(0,58,17,17); g.fillStyle = col('#cfd6de'); g.fill(); g.stroke();
    g.beginPath(); for (let i = 0; i < 16; i++) { const a = i*Math.PI/8, r0 = 17, r1 = 22; g.moveTo(Math.cos(a)*r0, 58 + Math.sin(a)*r0); g.lineTo(Math.cos(a + 0.2)*r1, 58 + Math.sin(a + 0.2)*r1); g.lineTo(Math.cos(a + 0.39)*r0, 58 + Math.sin(a + 0.39)*r0); } g.stroke(); ell(0,58,5,5); g.fillStyle = col('#ffb02e'); g.fill(); g.stroke(); },
  r_pince(col){ rr(-3,16,6,44,3); g.fillStyle = col('#ffb02e'); g.fill(); g.stroke(); rr(-8,56,16,10,3); g.fillStyle = col('#7a7a85'); g.fill(); g.stroke();
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd*7,64); g.lineTo(sd*13,80); g.lineTo(sd*4,92); g.lineTo(sd*2,80); g.lineTo(sd*3,66); g.closePath(); g.fillStyle = col('#ffb02e'); g.fill(); g.stroke(); } },
  s_arcos(col){ /* ARC D'OS : branche d'os courbée, tête de mort au milieu, corde tendue (dessiné le long de la main) */
    g.beginPath(); g.moveTo(0,18); g.quadraticCurveTo(26,56,0,100); g.lineWidth = 8; g.stroke(); g.strokeStyle = col('#e8e0c8'); g.lineWidth = 4.6; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(0,18); g.lineTo(-3,59); g.lineTo(0,100); g.lineWidth = 1.8; g.stroke(); g.lineWidth = 2.5; ell(9,59,6.5,6); g.fillStyle = col('#f1ecdc'); g.fill(); g.stroke(); g.fillStyle = INK; g.fillRect(6.5,57,2,2.4); g.fillRect(10.5,57,2,2.4);
    for (const y of [18,100]) { ell(0,y,3.4,3.4); g.fillStyle = col('#f1ecdc'); g.fill(); g.stroke(); } },
  o_javelot(col){ /* JAVELOT ORC : hampe de bois sombre, plumes rouges, large pointe de pierre taillée, liens de cuir */
    rr(-2.5,8,5,96,2.5); g.fillStyle = col('#6b4524'); g.fill(); g.stroke(); for (const y of [20,28]) { g.beginPath(); g.moveTo(-2.5,y); g.lineTo(-9,y-8); g.lineTo(-2.5,y-6); g.moveTo(2.5,y); g.lineTo(9,y-8); g.lineTo(2.5,y-6); g.fillStyle = col('#c0392b'); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(0,122); g.lineTo(9,96); g.lineTo(0,100); g.lineTo(-9,96); g.closePath(); g.fillStyle = col('#a8a49a'); g.fill(); g.stroke(); rr(-4,92,8,8,2); g.fillStyle = col('#8a5a2b'); g.fill(); g.stroke(); },
  g_fronde(col){ /* FRONDE DE ROC : manche de pierre, deux lanières de cuir et poche avec un caillou */
    rr(-4,10,8,30,3); g.fillStyle = col('#9a9a96'); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-2,40); g.quadraticCurveTo(-26,62,-4,84); g.moveTo(2,40); g.quadraticCurveTo(26,62,4,84); g.lineWidth = 6; g.stroke(); g.strokeStyle = col('#a8743c'); g.lineWidth = 3; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    rr(-9,80,18,12,5); g.fillStyle = col('#7a5a35'); g.fill(); g.stroke(); ell(0,80,6,5); g.fillStyle = col('#b9b4a8'); g.fill(); g.stroke(); },
  e_trait(col){ /* TRAIT D'ÉNERGIE : tige de lumière cristalline, aura violette, pointe lumineuse */
    g.save(); g.shadowColor = '#c9a0ff'; g.shadowBlur = 14; rr(-2.4,14,4.8,86,2.4); g.fillStyle = col('#e9d5ff'); g.fill(); g.stroke(); g.restore();
    g.beginPath(); g.moveTo(0,122); g.lineTo(8,98); g.lineTo(0,102); g.lineTo(-8,98); g.closePath(); g.fillStyle = col('#ffffff'); g.fill(); g.stroke();
    for (const y of [30,50,70]) { ell(0,y,6,3); g.fillStyle = col('#b58cff'); g.fill(); g.stroke(); } },
  r_aiguille(col){ /* 19/12 : PISTOLET LASER (une main) : crosse, boîtier, canon à lentille cyan */
    g.beginPath(); g.moveTo(-5,2); g.lineTo(6,2); g.lineTo(8,26); g.lineTo(-3,28); g.closePath(); g.fillStyle = col('#3a4452'); g.fill(); g.stroke();
    rr(-8,22,20,15,4); g.fillStyle = col('#7e8da0'); g.fill(); g.stroke(); rr(-6,36,16,40,4); g.fillStyle = col('#aebccb'); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-3,40,3,28); rr(-4,74,12,9,3); g.fillStyle = col('#33414f'); g.fill(); g.stroke(); ell(2,86,5,4); g.fillStyle = col('#4be3ff'); g.fill(); g.stroke();
    ell(2,50,3.2,3.2); g.fillStyle = col('#ff5a5a'); g.fill(); },
  r_fusil(col){ /* FUSIL LASER (deux mains) : crosse, corps, radiateur, longue lunette et canon */
    g.beginPath(); g.moveTo(-6,0); g.lineTo(8,2); g.lineTo(9,30); g.lineTo(-7,26); g.closePath(); g.fillStyle = col('#3a4452'); g.fill(); g.stroke();
    rr(-10,26,22,26,5); g.fillStyle = col('#7e8da0'); g.fill(); g.stroke(); rr(-7,50,16,70,5); g.fillStyle = col('#aebccb'); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-4,56,3,56); for (let y = 64; y < 108; y += 9) { g.fillStyle = col('#4a5666'); g.fillRect(-8,y,18,3); }
    rr(-13,44,8,40,3); g.fillStyle = col('#2b3540'); g.fill(); g.stroke(); ell(-9,46,4.5,4.5); g.fillStyle = col('#4be3ff'); g.fill(); g.stroke();
    rr(-5,116,12,12,3); g.fillStyle = col('#33414f'); g.fill(); g.stroke(); ell(1,131,6,4.5); g.fillStyle = col('#ff4a4a'); g.fill(); g.stroke(); },
  r_taser(col){ /* TASER : poignée, corps jaune, deux électrodes avec arc électrique */
    rr(-4,10,8,26,3); g.fillStyle = col('#2b3540'); g.fill(); g.stroke(); rr(-9,34,18,28,5); g.fillStyle = col('#ffd34a'); g.fill(); g.stroke();
    for (const sd of [-1, 1]) { rr(sd*5 - 1.5,60,3,22,1.5); g.fillStyle = col('#c9d3dc'); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(-5,82); g.lineTo(-1,88); g.lineTo(-3,92); g.lineTo(2,98); g.lineTo(5,82); g.lineWidth = 3; g.strokeStyle = col('#7fe3ff'); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  r_piqueur(col){ /* MARTEAU-PIQUEUR : poignées en D, corps, grand burin */
    g.beginPath(); g.arc(0,18,9,Math.PI*0.1,Math.PI*0.9,true); g.lineWidth = 5; g.stroke(); g.strokeStyle = col('#2b3540'); g.lineWidth = 3; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    rr(-9,22,18,34,4); g.fillStyle = col('#ffcf4a'); g.fill(); g.stroke(); rr(-6,54,12,14,3); g.fillStyle = col('#7a7a85'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-3,68); g.lineTo(3,68); g.lineTo(1.4,102); g.lineTo(-1.4,102); g.closePath(); g.fillStyle = col('#cfd6de'); g.fill(); g.stroke(); },
  r_canon(col){ rr(-6,18,12,16,3); g.fillStyle = col('#4a5260'); g.fill(); g.stroke(); rr(-7,32,14,56,4); g.fillStyle = col('#5d6675'); g.fill(); g.stroke(); rr(-9,84,18,9,3); g.fillStyle = col('#33414f'); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-4,38,3,40); ell(0,95,5,3.5); g.fillStyle = col('#ff7a4a'); g.fill(); },
  stylet(col){ /* STYLET : manche rond, petit pommeau, garde en disque, longue lame très fine à section carrée */
    rr(-2.4,12,4.8,26,2); g.fillStyle = col('#5a2f1a'); g.fill(); g.stroke(); ell(0,11,4,4); g.fillStyle = col('#c9d3dc'); g.fill(); g.stroke();
    ell(0,40,8.5,3.6); g.fillStyle = col('#c9a24a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-2.6,42); g.lineTo(2.6,42); g.lineTo(1,104); g.lineTo(0,110); g.lineTo(-1,104); g.closePath(); g.fillStyle = col('#e4e9f0'); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-0.6,48); g.lineTo(-0.2,100); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  kriss(col){ /* KRISS : lame ondulée en serpent, garde asymétrique, manche courbe */
    g.beginPath(); g.moveTo(-3,12); g.quadraticCurveTo(-7,26,-2,40); g.lineTo(3,40); g.quadraticCurveTo(-1,26,3,12); g.closePath(); g.fillStyle = col('#3b2a1f'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-12,41); g.lineTo(9,41); g.lineTo(6,47); g.lineTo(-12,47); g.closePath(); g.fillStyle = col('#b0883a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-5,47); g.bezierCurveTo(-13,58,2,64,-6,76); g.bezierCurveTo(-12,86,0,92,0,110); g.bezierCurveTo(7,92,12,86,5,76); g.bezierCurveTo(-1,64,12,58,5,47); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-0.5,50); g.bezierCurveTo(-5,60,3,66,-2,78); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  massarm(col){ /* MASSE D'ARMES : manche de bois cerclé de fer, tête métallique à ailettes */
    rr(-3.2,8,6.4,62,3); g.fillStyle = col('#8b5a2b'); g.fill(); g.stroke(); for (const y of [24,40,56]) { g.fillStyle = col('#7a7a85'); g.fillRect(-3.2,y,6.4,3); }
    ell(0,10,4.6,4.6); g.fillStyle = col('#7a7a85'); g.fill(); g.stroke();
    for (const a of [0,1,2,3,4,5]) { const t = a*Math.PI/3 + Math.PI/6; g.save(); g.translate(0,86); g.rotate(t); g.beginPath(); g.moveTo(-5,-9); g.lineTo(-7,-24); g.lineTo(7,-24); g.lineTo(5,-9); g.closePath(); g.fillStyle = col('#aab3be'); g.fill(); g.stroke(); g.restore(); }
    ell(0,86,13,13); g.fillStyle = col('#cfd6de'); g.fill(); g.stroke(); ell(0,86,4.5,4.5); g.fillStyle = col('#7a7a85'); g.fill(); g.stroke(); },
  javeline(col){ /* JAVELINE : courte hampe de bois, plumes, pointe en feuille */
    rr(-2.5,10,5,82,2.5); g.fillStyle = col('#a8743c'); g.fill(); g.stroke(); g.fillStyle = 'rgba(0,0,0,.18)'; for (const y of [26,40]) g.fillRect(-2.5,y,5,1.6);
    for (const sd of [-1,1]) { g.beginPath(); g.moveTo(0,14); g.quadraticCurveTo(sd*10,18,sd*9,32); g.quadraticCurveTo(sd*3,28,0,24); g.closePath(); g.fillStyle = col('#c0392b'); g.fill(); g.stroke(); }
    rr(-4,88,8,7,2); g.fillStyle = col('#7a4a1a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0,94); g.quadraticCurveTo(-11,104,0,126); g.quadraticCurveTo(11,104,0,94); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke(); },
  baguette(col){ /* BAGUETTE : fine baguette de bois sombre, poignée sculptée, éclat de mana au bout */
    g.beginPath(); g.moveTo(-3.6,10); g.lineTo(3.6,10); g.lineTo(2.4,40); g.lineTo(1.2,92); g.lineTo(-1.2,92); g.lineTo(-2.4,40); g.closePath(); g.fillStyle = col('#4a2f55'); g.fill(); g.stroke();
    for (const y of [16,24]) { g.fillStyle = col('#c9a24a'); g.fillRect(-3.4,y,6.8,2.6); }
    ell(0,100,7.5,7.5); g.fillStyle = col('#d9b8ff'); g.fill(); g.stroke(); ell(-2,98,2.4,2.4); g.fillStyle = 'rgba(255,255,255,.9)'; g.fill();
    g.strokeStyle = col('#f4e6ff'); g.lineWidth = 1.6; for (const a of [0,1,2,3]) { const t = a*Math.PI/2 + Math.PI/4; g.beginPath(); g.moveTo(Math.cos(t)*10,100 + Math.sin(t)*10); g.lineTo(Math.cos(t)*15,100 + Math.sin(t)*15); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 2.5; },
  cimeterre(col){ /* CIMETERRE : lame courbe large, garde en S, manche cuir */
    rr(-2.5,12,5,28,2); g.fillStyle = col('#5a2f1a'); g.fill(); g.stroke(); ell(0,12,4,4); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-11,42); g.quadraticCurveTo(-4,36,0,41); g.quadraticCurveTo(5,36,11,44); g.quadraticCurveTo(5,48,0,46); g.quadraticCurveTo(-5,48,-11,42); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-4,46); g.quadraticCurveTo(-8,84,22,108); g.quadraticCurveTo(14,78,7,46); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-1.5,52); g.quadraticCurveTo(-3,80,15,99); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  serpe(col){ /* SERPE : court manche de bois, lame en croissant */
    rr(-2.8,8,5.6,56,2.8); g.fillStyle = col('#8b5a2b'); g.fill(); g.stroke(); g.fillStyle = 'rgba(0,0,0,.2)'; for (const y of [16,24,32]) g.fillRect(-2.8,y,5.6,1.6);
    rr(-4.5,58,9,8,2); g.fillStyle = col('#7a7a85'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-2,64); g.bezierCurveTo(34,58,42,96,16,108); g.bezierCurveTo(30,90,24,74,2,74); g.closePath(); g.fillStyle = col('#cfd6de'); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(8,66); g.bezierCurveTo(30,66,34,88,20,100); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  pertuisane(col){ /* PERTUISANE : longue hampe, large fer en feuille avec deux oreilles */
    rr(-2.5,-14,5,104,2); g.fillStyle = col('#7a5030'); g.fill(); g.stroke(); rr(-4,78,8,9,2); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0,130); g.quadraticCurveTo(15,112,12,98); g.lineTo(2.5,88); g.lineTo(-2.5,88); g.lineTo(-12,98); g.quadraticCurveTo(-15,112,0,130); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke();
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd*2.5,88); g.quadraticCurveTo(sd*20,86,sd*22,98); g.quadraticCurveTo(sd*14,94,sd*4,96); g.closePath(); g.fillStyle = col('#cfd6de'); g.fill(); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0,94); g.lineTo(0,122); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  sagaie(col){ /* SAGAIE : javelot léger, pointe d'obsidienne, plumes et liens */
    rr(-2,6,4,118,2); g.fillStyle = col('#b0803f'); g.fill(); g.stroke();
    for (const y of [14,24]) { g.beginPath(); g.moveTo(-2,y); g.lineTo(-8,y-9); g.lineTo(-2,y-6); g.moveTo(2,y); g.lineTo(8,y-9); g.lineTo(2,y-6); g.fillStyle = col('#e8e0c8'); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(0,152); g.lineTo(7,128); g.lineTo(2,124); g.lineTo(-2,124); g.lineTo(-7,128); g.closePath(); g.fillStyle = col('#3b4048'); g.fill(); g.stroke();
    g.fillStyle = col('#a8341a'); g.fillRect(-3.2,120,6.4,5); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-1,130,1.6,16); },
  esponton(col){ /* ESPONTON : fer en losange sur traverse à ailerons relevés, bout ferré */
    rr(-2.5,-14,5,106,2); g.fillStyle = col('#6b4524'); g.fill(); g.stroke(); rr(-3.6,-18,7.2,8,2); g.fillStyle = col('#7a7a85'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-14,90); g.quadraticCurveTo(-18,98,-12,102); g.lineTo(-3,96); g.lineTo(3,96); g.lineTo(12,102); g.quadraticCurveTo(18,98,14,90); g.lineTo(3,90); g.lineTo(-3,90); g.closePath(); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0,134); g.lineTo(9,112); g.lineTo(0,92); g.lineTo(-9,112); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-3,110); g.lineTo(0,126); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  fronde(col){ /* FRONDE (lance-pierre) : manche tenu en main, fourche en Y, élastique qui pend ; au tir la poche est tirée vers le cogneur (SLO.p 0→1) puis relâchée */
    const pl = SLO.on ? SLO.p : 0, py = 100 - 58*pl, sl = 14*(1 - pl);
    rr(-3.6,8,7.2,40,3); g.fillStyle = col('#7a4b24'); g.fill(); g.stroke(); rr(-4.4,12,8.8,3.4,1.5); g.fillStyle = col('#4a2c12'); g.fill(); rr(-4.4,24,8.8,3.4,1.5); g.fill();
    g.beginPath(); g.moveTo(-3,46); g.quadraticCurveTo(-4,58,-14,78); g.lineTo(-9.5,80); g.quadraticCurveTo(0,62,0,56); g.quadraticCurveTo(0,62,9.5,80); g.lineTo(14,78); g.quadraticCurveTo(4,58,3,46); g.closePath(); g.fillStyle = col('#8a5a2b'); g.fill(); g.stroke();
    g.lineCap = 'round'; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx*12,79); g.quadraticCurveTo(sx*(12 + sl*0.5), (79 + py)/2 + sl*0.6, sx*3.5, py); g.strokeStyle = INK; g.lineWidth = 5.6; g.stroke(); g.strokeStyle = col('#d4503c'); g.lineWidth = 2.8; g.stroke(); }
    g.beginPath(); g.moveTo(-5,py - 2); g.quadraticCurveTo(0,py - 5,5,py - 2); g.quadraticCurveTo(7,py + 9,0,py + 10); g.quadraticCurveTo(-7,py + 9,-5,py - 2); g.fillStyle = col('#6b4524'); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke();
    if (!SLO.on || SLO.st) { ell(0,py + 3,4.2,4,0); g.fillStyle = col('#b9b4a8'); g.fill(); g.stroke(); } },
  sarbacane(col){ /* SARBACANE : long tube de bambou, embout, fléchette emplumée dans le canon */
    rr(-3.6,6,7.2,104,3.2); g.fillStyle = col('#b99552'); g.fill(); g.stroke(); for (const y of [30,62,92]) { g.fillStyle = col('#7a5a2a'); g.fillRect(-3.6,y,7.2,3.4); }
    rr(-5,2,10,9,3); g.fillStyle = col('#3a2a1a'); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-1.4,16,1.8,84);
    g.beginPath(); g.moveTo(0,134); g.lineTo(2,114); g.lineTo(-2,114); g.closePath(); g.fillStyle = col('#c0392b'); g.fill(); g.stroke(); rr(-1,108,2,8,1); g.fillStyle = col('#3a3a3a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0,110); g.lineTo(-5,102); g.lineTo(0,106); g.lineTo(5,102); g.closePath(); g.fillStyle = col('#f2d24a'); g.fill(); g.stroke(); },
  couteaux(col){ /* COUTEAUX DE LANCER : trois lames équilibrées en éventail */
    for (const a of [-0.55, 0, 0.55]) { g.save(); g.translate(0,18); g.rotate(a); g.translate(0,-18);
      rr(-2.2,18,4.4,20,2); g.fillStyle = col('#2b2b33'); g.fill(); g.stroke(); ell(0,19,2.8,2.8); g.fillStyle = col('#c9ced8'); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-4.5,38); g.lineTo(-3,70); g.lineTo(0,90); g.lineTo(4.5,70); g.lineTo(4.5,38); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke(); g.restore(); } },
  nunchaku(col){ /* NUNCHAKU : un manche tenu (fixe) + une courte chaîne + un 2ᵉ manche LIBRE qui pend sous la gravité (31/12 : tige rigide au bout d'une chaîne qui suit, simulation de Verlet) */
    rr(-4,6,8,58,3.5); g.fillStyle = col('#6b4524'); g.fill(); g.stroke(); g.fillStyle = col('#2b2b33'); g.fillRect(-4,10,8,4); g.fillRect(-4,56,8,4);
    const ch = flailChain({ N:4, lens:[5.5, 5.5, 5.5, 56], piv:[0, 66] });
    for (let i = 1; i < 4; i++) { const x1 = ch[i-1][0], y1 = ch[i-1][1], x2 = ch[i][0], y2 = ch[i][1], an = Math.atan2(y2 - y1, x2 - x1); g.save(); g.translate((x1 + x2)/2, (y1 + y2)/2); g.rotate(an); g.lineWidth = 2; g.strokeStyle = col('#c9ced8'); ell(0, 0, i % 2 ? 4.4 : 3.6, i % 2 ? 2.2 : 2.9); g.stroke(); g.strokeStyle = INK; g.lineWidth = 0.8; ell(0, 0, i % 2 ? 5.2 : 4.4, i % 2 ? 3 : 3.7); g.stroke(); g.restore(); }
    g.strokeStyle = INK; g.lineWidth = 2.5; { const a = ch[3], b = ch[4], an = Math.atan2(b[1] - a[1], b[0] - a[0]); g.save(); g.translate(a[0], a[1]); g.rotate(an - Math.PI/2); rr(-4,-2,8,60,3.5); g.fillStyle = col('#6b4524'); g.fill(); g.stroke(); g.fillStyle = col('#2b2b33'); g.fillRect(-4,2,8,4); g.fillRect(-4,48,8,4); g.restore(); } },
  kusarigama(col){ /* KUSARIGAMA : faucille au manche de bois, chaîne lestée d'une boule de fer */
    rr(-2.8,8,5.6,62,2.8); g.fillStyle = col('#6b4524'); g.fill(); g.stroke(); rr(-4.2,64,8.4,8,2); g.fillStyle = col('#7a7a85'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-2,70); g.bezierCurveTo(30,66,40,98,14,110); g.bezierCurveTo(28,92,22,80,2,80); g.closePath(); g.fillStyle = col('#cfd6de'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-1,30); g.bezierCurveTo(-26,34,-34,60,-24,84); g.lineWidth = 5; g.stroke(); g.strokeStyle = col('#aeb6c2'); g.lineWidth = 2.2; g.setLineDash([3,2.4]); g.stroke(); g.setLineDash([]); g.strokeStyle = INK; g.lineWidth = 2.5;
    ell(-23,92,8,8); g.fillStyle = col('#4a5260'); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-27,87,3,3); },
  cravache(col){ /* CRAVACHE : jonc fin et souple, poignée de cuir, languette plate au bout */
    rr(-3.4,8,6.8,28,3); g.fillStyle = col('#4a2b17'); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-1,12,1.6,20); ell(0,8,4,3.4); g.fillStyle = col('#c9a34a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0,36); g.quadraticCurveTo(5,70,-3,104); g.lineWidth = 4.6; g.stroke(); g.strokeStyle = col('#2b2b33'); g.lineWidth = 2; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(-3,102); g.lineTo(-9,112); g.lineTo(-1,124); g.lineTo(5,112); g.closePath(); g.fillStyle = col('#8a5a2b'); g.fill(); g.stroke(); },
  lasso(col){ /* LASSO : corde de chanvre, œillet noué et grande boucle ouverte */
    g.beginPath(); g.moveTo(0,6); g.quadraticCurveTo(-8,26,0,44); g.lineWidth = 6; g.stroke(); g.strokeStyle = col('#c9a46a'); g.lineWidth = 3; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    g.beginPath(); g.ellipse(0,78,24,31,0.12,0,Math.PI*2); g.lineWidth = 6.6; g.stroke(); g.strokeStyle = col('#c9a46a'); g.lineWidth = 3.2; g.stroke(); g.strokeStyle = 'rgba(90,60,25,.55)'; g.lineWidth = 1.2; g.setLineDash([2,3]); g.stroke(); g.setLineDash([]); g.strokeStyle = INK; g.lineWidth = 2.5;
    ell(0,46,6.4,5.4); g.fillStyle = col('#a8743c'); g.fill(); g.stroke(); },
};
/* 30/12 : DESSINS PROPRES À QUELQUES ÉVOLUTIONS D'ARMES (RWEV, lu par la boucle WEVO de js/51 : sans entrée, l'évolution redessine son arme de base) */
/* 31/12 : fouets — manche + lanière souple qui pend (même physique que le fouet de base : gravité donnée par l'angle du bras) */
function whipArt(col, o){
  rr(-3,12,6,54,3); g.fillStyle = col(o.h || '#5b3a1a'); g.fill(); g.stroke(); g.fillStyle = col(o.cap || '#c58a4a'); g.fillRect(-3,62,6,3);
  if (o.grip) { g.fillStyle = col(o.grip); for (const y of [20,30,40,50]) g.fillRect(-3,y,6,2.4); }
  const gx = -Math.cos(ARMA), gy = -Math.sin(ARMA), L = o.L || 62, ox = o.ox || 0;
  const path = (dx) => { const pts = []; for (let i = 0; i <= 12; i++) { const u = i/12, w = u*u*(3 - 2*u); pts.push([ox + dx*u + (gx*w)*L*u*0.9, 66 + (1 - w)*L*u*0.9 + gy*w*L*u*0.9]); } return pts; };
  const line = (pts, wd, c) => { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  const strands = o.strands || [0];
  for (const dx of strands) { const pts = path(dx);
    if (o.chain) { line(pts, 5.4, INK); line(pts, 3, col('#aeb6c2')); g.fillStyle = col('#7a828e'); for (let i = 1; i < pts.length; i += 1) if (i % 2) { ell(pts[i][0], pts[i][1], 2.6, 1.8); g.fill(); } }
    else { line(pts, (o.w || 6) + 2.6, INK); line(pts, o.w || 3.4, col(o.c || '#8a5a2c')); }
    if (o.spikes) { g.fillStyle = col('#cfd6de'); for (let i = 3; i < pts.length; i += 3) { const a = pts[i], b = pts[i - 1], nx = -(a[1] - b[1]), ny = a[0] - b[0], n = Math.hypot(nx, ny) || 1; g.beginPath(); g.moveTo(a[0] - nx/n*2, a[1] - ny/n*2); g.lineTo(a[0] + nx/n*7, a[1] + ny/n*7); g.lineTo(a[0] + nx/n*2, a[1] + ny/n*2); g.closePath(); g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke(); } }
    const e = pts[pts.length - 1]; g.fillStyle = col(o.end || '#5b3a1a'); ell(e[0], e[1], o.er || 3, o.er || 3); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }
  g.lineCap = 'butt'; g.lineJoin = 'miter'; g.strokeStyle = INK; g.lineWidth = 2.5; }
const RWEV = {
  v_w_boom1(col){ /* BOOMERANG D'OS : coude d'os blanc, nœuds aux extrémités */
    g.save(); g.translate(0,42); g.rotate(0.5); g.beginPath(); g.moveTo(-19,5); g.quadraticCurveTo(-10,-13,0,-14); g.quadraticCurveTo(10,-13,19,5); g.lineTo(13,8); g.quadraticCurveTo(6,-5,0,-6); g.quadraticCurveTo(-6,-5,-13,8); g.closePath(); g.fillStyle = col('#ece4cf'); g.fill(); g.lineWidth = 2.5; g.stroke();
    for (const x of [-18,18]) { ell(x,6.5,4.4,4); g.fillStyle = col('#f5efdd'); g.fill(); g.stroke(); } g.strokeStyle = col('#a89c7c'); g.lineWidth = 1.4; g.beginPath(); g.moveTo(-4,-9); g.lineTo(4,-9); g.moveTo(-9,-3); g.lineTo(-6,-5); g.stroke(); g.restore(); },
  v_w_boom3(col){ /* BOOMERANG LOURD : large lame de bois cerclée de métal */
    g.save(); g.translate(0,42); g.rotate(0.5); g.scale(1.25,1.35); g.beginPath(); g.moveTo(-18,6); g.quadraticCurveTo(-10,-14,0,-15); g.quadraticCurveTo(10,-14,18,6); g.lineTo(11,10); g.quadraticCurveTo(6,-2,0,-3); g.quadraticCurveTo(-6,-2,-11,10); g.closePath(); g.fillStyle = col('#8a5a30'); g.fill(); g.lineWidth = 2.2; g.stroke();
    g.fillStyle = col('#9aa3ae'); for (const x of [-14,14]) { g.fillRect(x - 3,2,6,5); g.strokeRect(x - 3,2,6,5); } g.fillRect(-4,-12,8,4); g.strokeRect(-4,-12,8,4); g.restore(); },
  v_w_boom4(col){ /* BOOMERANG DE CHASSE : fin, courbe, bande de cuir et plume */
    g.save(); g.translate(0,42); g.rotate(0.5); g.beginPath(); g.moveTo(-21,4); g.quadraticCurveTo(-8,-9,0,-9); g.quadraticCurveTo(8,-9,21,4); g.lineTo(18,7); g.quadraticCurveTo(7,-3,0,-3); g.quadraticCurveTo(-7,-3,-18,7); g.closePath(); g.fillStyle = col('#b98a55'); g.fill(); g.lineWidth = 2.2; g.stroke();
    g.fillStyle = col('#5a3a20'); g.fillRect(-4,-9,8,6); g.strokeRect(-4,-9,8,6); g.beginPath(); g.moveTo(0,-9); g.quadraticCurveTo(5,-18,10,-15); g.quadraticCurveTo(6,-12,2,-9); g.closePath(); g.fillStyle = col('#d9483c'); g.fill(); g.stroke(); g.restore(); },
  v_w_shur1(col){ /* ÉTOILE NINJA : 4 branches acérées, trou central */
    g.save(); g.translate(0,40); g.rotate(0.4); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i*Math.PI/4 - Math.PI/2, q = i % 2 ? 4.2 : 13; g.lineTo(Math.cos(a)*q, Math.sin(a)*q); } g.closePath(); g.fillStyle = col('#c9d0da'); g.fill(); g.lineWidth = 2; g.stroke(); ell(0,0,3,3); g.fillStyle = col('#3a3f48'); g.fill(); g.stroke(); g.restore(); },
  v_w_shur3(col){ /* SHURIKEN LOURD : disque épais à 6 pointes */
    g.save(); g.translate(0,40); g.rotate(0.4); g.beginPath(); for (let i = 0; i < 12; i++) { const a = i*Math.PI/6, q = i % 2 ? 8 : 14; g.lineTo(Math.cos(a)*q, Math.sin(a)*q); } g.closePath(); g.fillStyle = col('#8e97a4'); g.fill(); g.lineWidth = 2.4; g.stroke(); ell(0,0,5.4,5.4); g.fillStyle = col('#5a616c'); g.fill(); g.stroke(); ell(0,0,2,2); g.fillStyle = col('#1d2026'); g.fill(); g.restore(); },
  v_w_shur4(col){ /* KUNAÏ : lame en feuille, garde, manche enrubanné, anneau */
    g.beginPath(); g.moveTo(0,64); g.quadraticCurveTo(7,52,6,44); g.lineTo(-6,44); g.quadraticCurveTo(-7,52,0,64); g.closePath(); g.fillStyle = col('#d5dbe4'); g.fill(); g.lineWidth = 2.2; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(0,46); g.lineTo(0,60); g.stroke(); g.strokeStyle = INK;
    rr(-8,40,16,5,2); g.fillStyle = col('#4a4f5a'); g.fill(); g.stroke(); rr(-3,18,6,22,2.4); g.fillStyle = col('#3a2f2a'); g.fill(); g.stroke(); g.strokeStyle = col('#9a2a2a'); g.lineWidth = 1.6; for (const y of [22,27,32,37]) { g.beginPath(); g.moveTo(-3,y); g.lineTo(3,y + 3); g.stroke(); } g.beginPath(); g.arc(0,13,5.6,0,6.283); g.strokeStyle = col('#aeb6c2'); g.lineWidth = 3; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  v_w_trid1(col){ /* TRIDENT DE MER : hampe bleutée, dents de corail recourbées */
    rr(-2.6,-10,5.2,96,2.4); g.fillStyle = col('#3f7f8f'); g.fill(); g.stroke(); rr(-14,82,28,6,3); g.fillStyle = col('#7fd0d8'); g.fill(); g.stroke();
    for (const [x,o] of [[-12,-5],[0,0],[12,5]]) { g.beginPath(); g.moveTo(x - 2.4,88); g.lineTo(x - 2.4,100); g.quadraticCurveTo(x + o,108,x + o*1.4,(o ? 113 : 118)); g.quadraticCurveTo(x + 2.4 + o*.6,104,x + 2.4,100); g.lineTo(x + 2.4,88); g.closePath(); g.fillStyle = col('#8fe3df'); g.fill(); g.stroke(); } },
  v_w_trid3(col){ /* TRIDENT COURT : manche court, dents trapues */
    rr(-3,22,6,64,2.4); g.fillStyle = col('#6a4a2c'); g.fill(); g.stroke(); rr(-12,82,24,6,2); g.fillStyle = col('#c9a34a'); g.fill(); g.stroke();
    for (const x of [-9,0,9]) { g.beginPath(); g.moveTo(x - 3,88); g.lineTo(x - 3,97); g.lineTo(x,x ? 103 : 108); g.lineTo(x + 3,97); g.lineTo(x + 3,88); g.closePath(); g.fillStyle = col('#d7d9de'); g.fill(); g.stroke(); } },
  v_w_trid4(col){ /* FOURCHE DE GUERRE : deux dents longues, garde crénelée, hampe cloutée */
    rr(-2.8,-10,5.6,98,2.4); g.fillStyle = col('#4a3f36'); g.fill(); g.stroke(); for (const y of [10,34,58]) { ell(0,y,3.6,3); g.fillStyle = col('#aeb6c2'); g.fill(); g.stroke(); }
    rr(-15,84,30,6,2); g.fillStyle = col('#7d8590'); g.fill(); g.stroke(); for (const x of [-11,11]) { g.beginPath(); g.moveTo(x - 3,90); g.lineTo(x - 3,112); g.lineTo(x,128); g.lineTo(x + 3,112); g.lineTo(x + 3,90); g.closePath(); g.fillStyle = col('#cfd5de'); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(-3,90); g.lineTo(0,100); g.lineTo(3,90); g.closePath(); g.fillStyle = col('#7d8590'); g.fill(); g.stroke(); },
  v_w_fouet1(col){ whipArt(col, { h:'#3b2a1f', c:'#7a6248', spikes:1, w:4 }); },
  v_w_fouet2(col){ whipArt(col, { h:'#9a2a2a', cap:'#e6b84a', grip:'#e6b84a', L:78, c:'#b07a3c', w:3, end:'#e6b84a', er:3.6 }); },
  v_w_fouet3(col){ whipArt(col, { h:'#4a4f5a', cap:'#aeb6c2', chain:1, L:66, end:'#7a828e', er:4 }); },
  v_w_fouet4(col){ whipArt(col, { h:'#6b3f1f', strands:[-9,0,9], L:56, c:'#a06a36', w:2.4, end:'#c58a4a', er:2.4 }); },
  v_w_poing1(col){ /* GANTELET DE FER : brassard, plaques articulées sur les phalanges */
    g.lineWidth = 2.5; rr(-12,14,24,18,3); g.fillStyle = col('#6c747f'); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(-9,20); g.lineTo(9,20); g.moveTo(-9,26); g.lineTo(9,26); g.stroke(); g.strokeStyle = INK;
    rr(-15,31,30,15,4); g.fillStyle = col('#9aa3ae'); g.fill(); g.stroke();
    for (const x of [-9.5,-3.2,3.2,9.5]) { rr(x - 3.4,44,6.8,8,2.6); g.fillStyle = col('#b7bfc9'); g.fill(); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-12,33,24,2); },
  v_w_poing2(col){ /* GRIFFES : plaque de cuir, trois longues griffes d'acier courbes devant les phalanges */
    g.lineWidth = 2.5; rr(-12,33,24,10,4); g.fillStyle = col('#4a3a2a'); g.fill(); g.stroke();
    for (const x of [-7,0,7]) { g.beginPath(); g.moveTo(x - 3,44); g.quadraticCurveTo(x - 1,64,x + (x < 0 ? -3 : x > 0 ? 3 : 0),84); g.quadraticCurveTo(x + 3,62,x + 3,44); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke(); }
    g.fillStyle = col('#aeb6c2'); for (const x of [-7,0,7]) { ell(x,42,3,2.6); g.fill(); g.stroke(); } },
  v_w_poing3(col){ /* GANTS DE BOXE : gros gant rouge rembourré, poignet blanc */
    g.lineWidth = 2.5; rr(-11,14,22,12,3); g.fillStyle = col('#f2f2f2'); g.fill(); g.stroke(); g.fillStyle = col('#d33'); g.fillRect(-11,18,22,2.4);
    ell(0,42,17,15); g.fillStyle = col('#d4302c'); g.fill(); g.stroke(); ell(-6,36,6,4); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill();
    g.strokeStyle = 'rgba(60,0,0,.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-9,52); g.quadraticCurveTo(0,57,10,52); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  v_w_poing4(col){ /* CESTUS À LAMES : sangles de cuir, plaque et quatre lames courtes sur les phalanges */
    g.lineWidth = 2.5; rr(-12,16,24,14,3); g.fillStyle = col('#5a3a22'); g.fill(); g.stroke(); g.strokeStyle = 'rgba(230,200,120,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-12,23); g.lineTo(12,23); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    rr(-14,32,28,12,3); g.fillStyle = col('#8a929c'); g.fill(); g.stroke();
    for (const x of [-9,-3,3,9]) { g.beginPath(); g.moveTo(x - 2.6,44); g.lineTo(x,62); g.lineTo(x + 2.6,44); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke(); } },
  v_w_arc4(col){ /* ARBALÈTE : fût de bois, arc d'acier court et raide, corde, carreau ; mêmes repères que l'arc (le tireur vise vers +x) */
    g.translate(0, 17); g.rotate(Math.PI/2); g.translate(0, -44);
    const aim = clamp((ARMA - 0.9)/0.5, 0, 1);
    g.lineWidth = 3; rr(-34,41,40,7,2.6); g.fillStyle = col('#7a4a22'); g.fill(); g.stroke(); rr(-37,39,8,11,2.4); g.fillStyle = col('#5a3416'); g.fill(); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 5.4; g.beginPath(); g.moveTo(0,10); g.quadraticCurveTo(30,36,8,44); g.quadraticCurveTo(30,52,0,78); g.stroke(); g.strokeStyle = col('#7a828e'); g.lineWidth = 3; g.stroke();
    g.fillStyle = col('#c9a34a'); g.fillRect(4,41,5,7); g.strokeStyle = INK; g.lineWidth = 1.4; g.strokeRect(4,41,5,7);
    g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(0,10); g.lineTo(-6 - 7*aim,44); g.lineTo(0,78); g.stroke();
    g.lineWidth = 2.4; g.strokeStyle = INK; g.beginPath(); g.moveTo(-6 - 7*aim,44.5); g.lineTo(34,44.5); g.stroke(); g.lineWidth = 1.2; g.strokeStyle = col('#e8d6a8'); g.stroke(); g.fillStyle = '#c9d3dc'; g.beginPath(); g.moveTo(40,44.5); g.lineTo(32,40.5); g.lineTo(32,48.5); g.closePath(); g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); },

  v_w_katana(col){ /* KATANA : lame fine à peine courbe, garde ronde (tsuba), long manche enrubanné */
    rr(-2.6,2,5.2,40,2.4); g.fillStyle = col('#1f2a44'); g.fill(); g.stroke(); g.strokeStyle = 'rgba(230,200,120,.8)'; g.lineWidth = 1.4; g.beginPath(); for (let y = 6; y < 40; y += 6) { g.moveTo(-2.6,y); g.lineTo(2.6,y + 5); g.moveTo(2.6,y); g.lineTo(-2.6,y + 5); } g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    ell(0,43,9.5,3.6); g.fillStyle = col('#c9a34a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-3,46); g.quadraticCurveTo(-3,86,14,112); g.lineTo(5,86); g.quadraticCurveTo(4,64,3,46); g.closePath(); g.fillStyle = col('#e6ebf2'); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0,54); g.quadraticCurveTo(1,84,10,104); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  v_w_duel(col){ /* RAPIÈRE : lame très fine, garde en coquille, manche gainé */
    rr(-2.2,8,4.4,30,2); g.fillStyle = col('#5a2f1a'); g.fill(); g.stroke(); ell(0,8,3.8,3.8); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-16,40); g.quadraticCurveTo(0,60,16,40); g.quadraticCurveTo(0,34,-16,40); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-14,40); g.quadraticCurveTo(-18,24,-8,22); g.lineWidth = 2.4; g.stroke(); g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(-2,48); g.lineTo(0,118); g.lineTo(2,48); g.closePath(); g.fillStyle = col('#e8edf4'); g.fill(); g.stroke(); },
  v_w_boom2(col){ /* CHAKRAM : anneau d'acier à tranchant extérieur, petits crans */
    g.beginPath(); g.arc(0,56,26,0,Math.PI*2); g.lineWidth = 11; g.stroke(); g.strokeStyle = col('#cfd6de'); g.lineWidth = 7; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    g.beginPath(); for (let i = 0; i < 12; i++) { const a = i*Math.PI/6; g.moveTo(Math.cos(a)*30,56 + Math.sin(a)*30); g.lineTo(Math.cos(a + 0.2)*35,56 + Math.sin(a + 0.2)*35); g.lineTo(Math.cos(a + 0.4)*30,56 + Math.sin(a + 0.4)*30); } g.fillStyle = col('#cfd6de'); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.4; g.beginPath(); g.arc(0,56,26,3.6,4.9); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  v_w_shur2(col){ /* KUNAI : lame en feuille, manche enrubanné, anneau au pommeau */
    g.beginPath(); g.arc(0,10,6,0,Math.PI*2); g.lineWidth = 4.6; g.stroke(); g.strokeStyle = col('#7a7a85'); g.lineWidth = 2.2; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    rr(-3,15,6,26,2); g.fillStyle = col('#2b2b33'); g.fill(); g.stroke(); g.strokeStyle = 'rgba(200,200,210,.6)'; g.lineWidth = 1.2; g.beginPath(); for (const y of [20,26,32]) { g.moveTo(-3,y); g.lineTo(3,y + 3); } g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    rr(-7,40,14,4,1.5); g.fillStyle = col('#7a7a85'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0,98); g.quadraticCurveTo(11,70,6,46); g.lineTo(-6,46); g.quadraticCurveTo(-11,70,0,98); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke(); },
  v_w_halle3(col){ /* GUISARME : hampe, lame crochue côté tranchant, croc arrière et pointe */
    rr(-2.5,-14,5,110,2); g.fillStyle = col('#7a5030'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0,134); g.lineTo(5,108); g.lineTo(-5,108); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(2.5,92); g.bezierCurveTo(34,92,38,118,20,126); g.bezierCurveTo(24,112,16,104,2.5,106); g.closePath(); g.fillStyle = col('#cfd6de'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-2.5,94); g.lineTo(-17,92); g.lineTo(-10,100); g.lineTo(-2.5,102); g.closePath(); g.fillStyle = col('#cfd6de'); g.fill(); g.stroke(); rr(-4.5,88,9,6,2); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke(); },
  v_w_cloche4(col){ /* GONG DE GUERRE : manche, anneau, disque de bronze bosselé */
    rr(-2.8,0,5.6,56,2.6); g.fillStyle = col('#6b3f1f'); g.fill(); g.stroke(); g.beginPath(); g.arc(0,60,5,Math.PI,0); g.lineWidth = 4; g.stroke(); g.strokeStyle = col('#c9a34a'); g.lineWidth = 1.8; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    ell(0,86,27,27); g.fillStyle = col('#b58a3a'); g.fill(); g.stroke(); ell(0,86,19,19); g.fillStyle = col('#d4a94a'); g.fill(); g.stroke(); ell(0,86,7.5,7.5); g.fillStyle = col('#8a6a2a'); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,245,200,.7)'; g.lineWidth = 1.6; g.beginPath(); g.arc(0,86,23,3.6,4.9); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  v_w_hlancer(col){ /* HACHE DE LANCER : manche court de bois clair, petite tête à barbe, plume au pommeau */
    rr(-2.6,6,5.2,58,2.4); g.fillStyle = col('#c08a50'); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0,8); g.quadraticCurveTo(-8,10,-7,22); g.quadraticCurveTo(-2,20,0,16); g.closePath(); g.fillStyle = col('#c0392b'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(2.6,50); g.lineTo(11,44); g.bezierCurveTo(30,46,32,76,12,82); g.lineTo(2.6,72); g.closePath(); g.fillStyle = col('#cfd6de'); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(14,52); g.quadraticCurveTo(24,62,15,76); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  v_w_espa1(col){ /* ZWEIHÄNDER : très longue lame, parerhaken (crochets) sous la garde, double ricasso */
    rr(-2.6,2,5.2,38,2.4); g.fillStyle = col('#3b2a1f'); g.fill(); g.stroke(); ell(0,2,5,5); g.fillStyle = col('#b0883a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-24,42); g.lineTo(24,42); g.lineTo(22,48); g.lineTo(-22,48); g.closePath(); g.fillStyle = col('#b0883a'); g.fill(); g.stroke();
    for (const sd of [-1,1]) { g.beginPath(); g.moveTo(sd*9,48); g.quadraticCurveTo(sd*18,56,sd*12,64); g.lineWidth = 3.4; g.stroke(); g.strokeStyle = col('#b0883a'); g.lineWidth = 1.8; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; }
    g.beginPath(); g.moveTo(-6,48); g.lineTo(6,48); g.lineTo(5.5,120); g.lineTo(0,134); g.lineTo(-5.5,120); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-1.8,54); g.lineTo(-1.5,118); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  v_w_espa3(col){ /* CLAYMORE : garde aux quillons inclinés vers la lame à bouts en trèfle, large lame à gorge */
    rr(-2.6,2,5.2,36,2.4); g.fillStyle = col('#5a2f1a'); g.fill(); g.stroke(); ell(0,2,5,5); g.fillStyle = col('#c9a34a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-26,34); g.quadraticCurveTo(-8,44,0,42); g.quadraticCurveTo(8,44,26,34); g.lineWidth = 6; g.stroke(); g.strokeStyle = col('#c9a34a'); g.lineWidth = 3.4; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    for (const sd of [-1,1]) for (const o of [[0,0],[-4,-4],[4,-4]]) { ell(sd*26 + o[0]*sd,34 + o[1],3.4,3.4); g.fillStyle = col('#c9a34a'); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(-8,46); g.lineTo(8,46); g.lineTo(7,112); g.lineTo(0,128); g.lineTo(-7,112); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(120,130,145,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0,50); g.lineTo(0,112); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  v_w_trid2(col){ /* TRIDENT DU ROI : hampe dorée, couronne, trois dents ornées */
    rr(-2.8,-10,5.6,106,2.6); g.fillStyle = col('#c9a34a'); g.fill(); g.stroke(); for (const y of [20,50]) { ell(0,y,4.6,3.2); g.fillStyle = col('#7a5030'); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(-15,94); g.lineTo(-11,102); g.lineTo(-5,96); g.lineTo(0,104); g.lineTo(5,96); g.lineTo(11,102); g.lineTo(15,94); g.closePath(); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke();
    for (const [x,x2] of [[-14,-16],[0,0],[14,16]]) { g.beginPath(); g.moveTo(x - 2.4,100); g.lineTo(x2 - 3,118); g.lineTo(x2,130); g.lineTo(x2 + 3,118); g.lineTo(x + 2.4,100); g.closePath(); g.fillStyle = col('#e9d28a'); g.fill(); g.stroke(); } },
  v_w_marteau2(col){ /* MARTEAU DE FORGE : manche de bois, tête carrée d'un côté, panne tranchante de l'autre */
    rr(-3.4,2,6.8,64,3); g.fillStyle = col('#7a4a1a'); g.fill(); g.stroke(); ell(0,3,5,5); g.fillStyle = col('#3b2a1f'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-26,58); g.lineTo(-6,56); g.lineTo(6,56); g.lineTo(22,60); g.lineTo(36,68); g.lineTo(22,76); g.lineTo(6,80); g.lineTo(-6,80); g.lineTo(-26,82); g.closePath(); g.fillStyle = col('#7a7f8a'); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-23,60,14,4); g.fillStyle = col('#ff7a2a'); g.fillRect(-26,68,5,6);
    rr(-5,54,10,28,2); g.fillStyle = col('#5b606b'); g.fill(); g.stroke(); },
  v_w_halle2(col){ /* HALLEBARDE ROYALE : hampe, bannière, hache dorée, pointe en feuille */
    rr(-2.5,-14,5,110,2); g.fillStyle = col('#5a3a20'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(2.5,64); g.lineTo(26,70); g.lineTo(26,92); g.lineTo(2.5,92); g.closePath(); g.fillStyle = col('#a02424'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0,138); g.quadraticCurveTo(-8,118,-5,106); g.lineTo(5,106); g.quadraticCurveTo(8,118,0,138); g.closePath(); g.fillStyle = col('#e9d28a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(2.5,94); g.bezierCurveTo(32,94,38,124,18,130); g.bezierCurveTo(24,114,16,106,2.5,108); g.closePath(); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-2.5,98); g.lineTo(-16,100); g.lineTo(-9,108); g.lineTo(-2.5,106); g.closePath(); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke(); rr(-4.5,90,9,6,2); g.fillStyle = col('#c9a34a'); g.fill(); g.stroke(); },
  v_w_marteau1(col){ /* MAILLET DE GUERRE : gros maillet de bois cerclé de fer, manche long */
    rr(-3.4,2,6.8,70,3); g.fillStyle = col('#7a4a1a'); g.fill(); g.stroke(); ell(0,3,5,5); g.fillStyle = col('#3b2a1f'); g.fill(); g.stroke();
    rr(-24,54,48,32,5); g.fillStyle = col('#9a6a34'); g.fill(); g.stroke(); g.fillStyle = col('#7a828e'); for (const x of [-22,14]) { g.fillRect(x,54,8,32); g.strokeRect(x,54,8,32); }
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-10,60); g.lineTo(-10,80); g.moveTo(2,60); g.lineTo(2,80); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  v_w_marteau3(col){ /* MARTEAU DE LANCER : manche court, lourde tête ronde, boucle de corde */
    rr(-2.8,18,5.6,48,2.6); g.fillStyle = col('#6a4a2c'); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0,14,6,8,0,0,7); g.lineWidth = 3.4; g.stroke(); g.strokeStyle = col('#c9b27a'); g.lineWidth = 1.6; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(-18,62); g.lineTo(18,62); g.lineTo(22,72); g.lineTo(18,82); g.lineTo(-18,82); g.lineTo(-22,72); g.closePath(); g.fillStyle = col('#8e97a4'); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-15,64,12,4); rr(-5,60,10,24,2); g.fillStyle = col('#5b606b'); g.fill(); g.stroke(); },
  v_w_marteau4(col){ /* PIC DE GUERRE : petite masse carrée d'un côté, long pic recourbé de l'autre */
    rr(-3,2,6,72,2.6); g.fillStyle = col('#4a3a2a'); g.fill(); g.stroke(); ell(0,3,4.6,4.6); g.fillStyle = col('#aeb6c2'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-6,54); g.lineTo(-16,54); g.lineTo(-16,72); g.lineTo(-6,72); g.closePath(); g.fillStyle = col('#7a7f8a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(6,56); g.quadraticCurveTo(26,56,40,74); g.quadraticCurveTo(22,68,6,68); g.closePath(); g.fillStyle = col('#cfd5de'); g.fill(); g.stroke();
    rr(-6,52,12,22,2); g.fillStyle = col('#5b606b'); g.fill(); g.stroke(); },
  v_w_halle1(col){ /* VOULGE : longue lame large et courbe sur hampe, rivets */
    rr(-2.6,-12,5.2,104,2); g.fillStyle = col('#5a3a20'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(2.6,84); g.bezierCurveTo(30,84,36,122,14,138); g.lineTo(2.6,140); g.closePath(); g.fillStyle = col('#cfd5de'); g.fill(); g.stroke();
    g.fillStyle = col('#7a7f8a'); for (const y of [92,104]) { ell(8,y,2,2); g.fill(); } rr(-5,80,10,8,2); g.fillStyle = col('#7a7f8a'); g.fill(); g.stroke(); },
  v_w_halle4(col){ /* FAUCHARD : lame de faux recourbée, crochet au dos */
    rr(-2.6,-12,5.2,108,2); g.fillStyle = col('#4a3a2a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(2.6,92); g.quadraticCurveTo(14,118,0,142); g.quadraticCurveTo(26,124,34,90); g.quadraticCurveTo(22,96,2.6,100); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-2.6,98); g.quadraticCurveTo(-16,98,-14,110); g.lineTo(-9,104); g.lineTo(-2.6,106); g.closePath(); g.fillStyle = col('#9aa3ae'); g.fill(); g.stroke(); rr(-5,88,10,7,2); g.fillStyle = col('#7a7f8a'); g.fill(); g.stroke(); },
  v_w_espa2(col){ /* LAME DES GÉANTS : énorme lame très large, garde massive, gorge centrale */
    rr(-3,4,6,34,2.6); g.fillStyle = col('#3b2a1f'); g.fill(); g.stroke(); ell(0,4,6,6); g.fillStyle = col('#7a7f8a'); g.fill(); g.stroke();
    rr(-22,38,44,9,3); g.fillStyle = col('#7a7f8a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-13,47); g.lineTo(13,47); g.lineTo(12,112); g.lineTo(0,132); g.lineTo(-12,112); g.closePath(); g.fillStyle = col('#d2d8e0'); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(110,120,135,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0,52); g.lineTo(0,112); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  v_w_espa4(col){ /* FLAMBERGE : lame ondulée en flamme, garde à anneaux */
    rr(-2.6,2,5.2,34,2.4); g.fillStyle = col('#5a2f1a'); g.fill(); g.stroke(); ell(0,2,5,5); g.fillStyle = col('#c9a34a'); g.fill(); g.stroke();
    rr(-19,38,38,6,3); g.fillStyle = col('#c9a34a'); g.fill(); g.stroke(); for (const sd of [-1,1]) { ell(sd*10,52,5,6); g.lineWidth = 2.2; g.stroke(); g.lineWidth = 2.5; }
    g.beginPath(); g.moveTo(-5,46); g.quadraticCurveTo(-11,62,-5,76); g.quadraticCurveTo(-11,92,-4,106); g.lineTo(0,134); g.lineTo(4,106); g.quadraticCurveTo(11,92,5,76); g.quadraticCurveTo(11,62,5,46); g.closePath(); g.fillStyle = col('#e2e7ee'); g.fill(); g.stroke(); },
  v_w_cloche1(col){ /* GROSSE CLOCHE : cloche de vache énorme, battant visible */
    rr(-2.8,0,5.6,50,2.6); g.fillStyle = col('#6b3f1f'); g.fill(); g.stroke(); rr(-6,46,12,6,2); g.fillStyle = col('#7a7f8a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-9,56); g.lineTo(9,56); g.lineTo(26,100); g.lineTo(-26,100); g.closePath(); g.fillStyle = col('#c9a34a'); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-14,64,5,26);
    g.beginPath(); g.moveTo(-26,100); g.lineTo(26,100); g.lineTo(24,106); g.lineTo(-24,106); g.closePath(); g.fillStyle = col('#a8832f'); g.fill(); g.stroke(); ell(0,110,5,5); g.fillStyle = col('#4a3a2a'); g.fill(); g.stroke(); },
  v_w_cloche2(col){ /* CLOCHE DE CONCOURS : cloche ornée, ruban et rosette */
    rr(-2.8,0,5.6,52,2.6); g.fillStyle = col('#3b2a1f'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-8,56); g.quadraticCurveTo(-8,74,-22,92); g.lineTo(22,92); g.quadraticCurveTo(8,74,8,56); g.closePath(); g.fillStyle = col('#e6c35a'); g.fill(); g.stroke();
    g.strokeStyle = col('#c03a3a'); g.lineWidth = 4; g.beginPath(); g.moveTo(-15,84); g.lineTo(15,84); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    ell(0,66,4,4); g.fillStyle = col('#c03a3a'); g.fill(); g.stroke(); ell(0,96,4,4); g.fillStyle = col('#8a6a2a'); g.fill(); g.stroke(); },
  v_w_cloche3(col){ /* CLOCHETTE : minuscule clochette d'argent au bout d'un manche court */
    rr(-2.4,6,4.8,40,2.4); g.fillStyle = col('#8a5a2c'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-5,52); g.quadraticCurveTo(-5,62,-11,70); g.lineTo(11,70); g.quadraticCurveTo(5,62,5,52); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke(); ell(0,73,2.6,2.6); g.fillStyle = col('#7a7f8a'); g.fill(); g.stroke(); },
  v_w_poulet1(col){ /* POULET GÉANT : énorme, crête et bec larges */
    g.lineWidth = 2.5; g.strokeStyle = col('#e07a1f'); for (const x of [-3,3]) { g.beginPath(); g.moveTo(x,4); g.lineTo(x,22); g.stroke(); } g.strokeStyle = INK;
    rr(-12,20,24,50,11); g.fillStyle = col('#ffd84a'); g.fill(); g.stroke(); ell(0,80,14,14); g.fillStyle = col('#ffd84a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-6,90); g.lineTo(0,102); g.lineTo(6,90); g.closePath(); g.fillStyle = col('#ff9a2f'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-8,70); g.lineTo(-4,60); g.lineTo(0,68); g.lineTo(4,58); g.lineTo(8,70); g.closePath(); g.fillStyle = col('#e8423a'); g.fill(); g.stroke(); g.fillStyle = INK; ell(-5,81,2,2); g.fill(); ell(5,81,2,2); g.fill(); },
  v_w_poulet2(col){ /* POULET DE COMBAT : coq musclé, éperons, crête en bataille */
    g.lineWidth = 2.5; g.strokeStyle = col('#8a5a2c'); for (const x of [-2.5,2.5]) { g.beginPath(); g.moveTo(x,6); g.lineTo(x,22); g.stroke(); } g.strokeStyle = INK;
    rr(-8,20,16,40,7); g.fillStyle = col('#b0452a'); g.fill(); g.stroke(); ell(0,64,9,9); g.fillStyle = col('#c25234'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-3,72); g.lineTo(0,80); g.lineTo(3,72); g.closePath(); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-7,58); g.lineTo(-8,50); g.lineTo(-3,56); g.lineTo(0,48); g.lineTo(4,56); g.lineTo(8,50); g.lineTo(7,58); g.closePath(); g.fillStyle = col('#1d1d24'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(8,40); g.lineTo(18,36); g.lineTo(9,48); g.closePath(); g.fillStyle = col('#8a2a18'); g.fill(); g.stroke(); g.fillStyle = INK; ell(-3,65,1.6,1.6); g.fill(); ell(3,65,1.6,1.6); g.fill(); },
  v_w_poulet3(col){ /* CANARD EN PLASTIQUE : petit canard jaune à bec orange */
    g.beginPath(); g.ellipse(0,46,16,11,0,0,7); g.fillStyle = col('#ffe14a'); g.fill(); g.stroke(); ell(-4,30,10,10); g.fillStyle = col('#ffe14a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-13,30); g.lineTo(-23,32); g.lineTo(-13,36); g.closePath(); g.fillStyle = col('#ff8a2a'); g.fill(); g.stroke(); g.beginPath(); g.moveTo(14,44); g.lineTo(22,40); g.lineTo(16,50); g.closePath(); g.fillStyle = col('#ffe14a'); g.fill(); g.stroke();
    g.fillStyle = INK; ell(-6,28,1.8,1.8); g.fill(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-8,44); g.quadraticCurveTo(0,40,8,46); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; },
  v_w_poulet4(col){ /* POULET KAMIKAZE : poulet chargé de bâtons de dynamite, mèche allumée */
    g.lineWidth = 2.5; g.strokeStyle = col('#e07a1f'); for (const x of [-2.5,2.5]) { g.beginPath(); g.moveTo(x,6); g.lineTo(x,22); g.stroke(); } g.strokeStyle = INK;
    rr(-7,20,14,44,7); g.fillStyle = col('#ffd84a'); g.fill(); g.stroke(); ell(0,70,9,9); g.fillStyle = col('#ffd84a'); g.fill(); g.stroke();
    for (const x of [-11,-4,3]) { rr(x,34,7,22,2); g.fillStyle = col('#c0302a'); g.fill(); g.stroke(); } g.strokeStyle = col('#3a2a1a'); g.lineWidth = 3; g.beginPath(); g.moveTo(-14,44); g.lineTo(11,44); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(11,34); g.quadraticCurveTo(16,26,12,20); g.lineWidth = 1.8; g.stroke(); ell(12,19,3.4,3.4); g.fillStyle = col('#ffb020'); g.fill(); g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(-3,78); g.lineTo(0,86); g.lineTo(3,78); g.closePath(); g.fillStyle = col('#ff9a2f'); g.fill(); g.stroke(); g.fillStyle = INK; ell(-3,71,1.6,1.6); g.fill(); ell(3,71,1.6,1.6); g.fill(); },
  v_w_fleau1(col){ /* FLÉAU D'ARMES : manche, chaîne courte, boule ronde à pointes */
    rr(-3,6,6,50,2.6); g.fillStyle = col('#6b4524'); g.fill(); g.stroke(); rr(-4.4,52,8.8,6,2); g.fillStyle = col('#7a7a85'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0,58); g.quadraticCurveTo(-8,70,-2,82); g.lineWidth = 5; g.stroke(); g.strokeStyle = col('#aeb6c2'); g.lineWidth = 2.2; g.setLineDash([3,2.4]); g.stroke(); g.setLineDash([]); g.strokeStyle = INK; g.lineWidth = 2.5;
    ell(-2,94,11,11); g.fillStyle = col('#5a6270'); g.fill(); g.stroke(); for (let i = 0; i < 8; i++) { const a = i*Math.PI/4; g.beginPath(); g.moveTo(-2 + Math.cos(a - 0.22)*10,94 + Math.sin(a - 0.22)*10); g.lineTo(-2 + Math.cos(a)*17,94 + Math.sin(a)*17); g.lineTo(-2 + Math.cos(a + 0.22)*10,94 + Math.sin(a + 0.22)*10); g.closePath(); g.fillStyle = col('#cfd6de'); g.fill(); g.stroke(); } },
  v_w_fleau3(col){ /* FLÉAU LÉGER : manche fin, fine chaîne, petite boule */
    rr(-2.4,8,4.8,46,2.4); g.fillStyle = col('#8a5a2c'); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0,54); g.quadraticCurveTo(6,66,2,78); g.lineWidth = 3.6; g.stroke(); g.strokeStyle = col('#c9d0da'); g.lineWidth = 1.6; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    ell(2,86,7,7); g.fillStyle = col('#9aa3ae'); g.fill(); g.stroke(); for (let i = 0; i < 6; i++) { const a = i*Math.PI/3; g.beginPath(); g.moveTo(2,86); g.lineTo(2 + Math.cos(a)*12,86 + Math.sin(a)*12); g.lineWidth = 2; g.stroke(); } g.lineWidth = 2.5; },
  v_w_fleau4(col){ /* FLÉAU DE BATAILLE : long manche cerclé, grosse boule lourde hérissée, chaîne épaisse */
    rr(-3.6,4,7.2,62,3); g.fillStyle = col('#5a3416'); g.fill(); g.stroke(); g.fillStyle = col('#7a828e'); for (const y of [16,34,52]) { g.fillRect(-4.6,y,9.2,4); g.strokeRect(-4.6,y,9.2,4); }
    g.beginPath(); g.moveTo(0,66); g.quadraticCurveTo(10,80,4,94); g.lineWidth = 6.4; g.stroke(); g.strokeStyle = col('#8e97a4'); g.lineWidth = 3; g.setLineDash([4,2.6]); g.stroke(); g.setLineDash([]); g.strokeStyle = INK; g.lineWidth = 2.5;
    ell(4,112,15,15); g.fillStyle = col('#3f4654'); g.fill(); g.stroke(); for (let i = 0; i < 10; i++) { const a = i*Math.PI/5; g.beginPath(); g.moveTo(4 + Math.cos(a - 0.2)*13,112 + Math.sin(a - 0.2)*13); g.lineTo(4 + Math.cos(a)*24,112 + Math.sin(a)*24); g.lineTo(4 + Math.cos(a + 0.2)*13,112 + Math.sin(a + 0.2)*13); g.closePath(); g.fillStyle = col('#cfd6de'); g.fill(); g.stroke(); } },
  v_w_arc1(col){ /* ARC LONG : grande branche d'if peu courbée, poignée de cuir, corde fine */
    g.beginPath(); g.moveTo(0,4); g.quadraticCurveTo(22,58,0,114); g.lineWidth = 7; g.stroke(); g.strokeStyle = col('#a8743f'); g.lineWidth = 4; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(0,4); g.lineTo(-3,59); g.lineTo(0,114); g.lineWidth = 2.2; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.2; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; rr(-3.4,50,7.6,18,2); g.fillStyle = col('#5a3a1a'); g.fill(); g.stroke();
    for (const y of [4,114]) { ell(0,y,3,3); g.fillStyle = col('#e8d6a8'); g.fill(); g.stroke(); } },
  v_w_arc2(col){ /* ARC COURT : petit arc très courbé, bois clair, poignée enrubannée rouge */
    g.beginPath(); g.moveTo(0,30); g.quadraticCurveTo(36,58,0,88); g.lineWidth = 7; g.stroke(); g.strokeStyle = col('#d8b06a'); g.lineWidth = 4; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(0,30); g.lineTo(-3,59); g.lineTo(0,88); g.lineWidth = 2.2; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.2; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; rr(8,52,8,14,2); g.fillStyle = col('#b83a3a'); g.fill(); g.stroke();
    for (const y of [30,88]) { ell(0,y,2.8,2.8); g.fillStyle = col('#e8d6a8'); g.fill(); g.stroke(); } },
  v_w_arc3(col){ /* ARC COMPOSITE : branches recourbées en bois et corne, renforts dorés */
    g.beginPath(); g.moveTo(-8,14); g.quadraticCurveTo(6,24,14,40); g.quadraticCurveTo(26,59,14,78); g.quadraticCurveTo(6,94,-8,104); g.lineWidth = 8; g.stroke(); g.strokeStyle = col('#6b4a2a'); g.lineWidth = 4.6; g.stroke();
    g.beginPath(); g.moveTo(14,44); g.quadraticCurveTo(20,59,14,74); g.strokeStyle = col('#e8e0c8'); g.lineWidth = 3; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(-8,14); g.lineTo(-3,59); g.lineTo(-8,104); g.lineWidth = 2.2; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.2; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; rr(8,50,10,18,2); g.fillStyle = col('#c9a34a'); g.fill(); g.stroke();
    for (const y of [14,104]) { ell(-8,y,3.2,3.2); g.fillStyle = col('#c9a34a'); g.fill(); g.stroke(); } },
  v_w_fleau2(col){ /* ÉTOILE DU MATIN : manche court, courte chaîne, boule hérissée de pointes */
    rr(-3,6,6,50,2.6); g.fillStyle = col('#6b4524'); g.fill(); g.stroke(); rr(-4.4,52,8.8,6,2); g.fillStyle = col('#7a7a85'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0,58); g.quadraticCurveTo(10,70,4,82); g.lineWidth = 5; g.stroke(); g.strokeStyle = col('#aeb6c2'); g.lineWidth = 2.2; g.setLineDash([3,2.4]); g.stroke(); g.setLineDash([]); g.strokeStyle = INK; g.lineWidth = 2.5;
    g.save(); g.translate(4,98); for (let i = 0; i < 10; i++) { const a = i*Math.PI/5; g.beginPath(); g.moveTo(Math.cos(a - 0.2)*12,Math.sin(a - 0.2)*12); g.lineTo(Math.cos(a)*21,Math.sin(a)*21); g.lineTo(Math.cos(a + 0.2)*12,Math.sin(a + 0.2)*12); g.closePath(); g.fillStyle = col('#cfd6de'); g.fill(); g.stroke(); }
    ell(0,0,13,13); g.fillStyle = col('#4a5260'); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-6,-7,4,4); g.restore(); },
};
const ART0 = new Set(['epee', 'dague', 'baton', 'lance', 'gourdin', 'hache', 'marteau', 'fouet', 'hallebarde', 'trident', 'fleau', 'shuriken', 'boomerang', 'poele', 'poireau']);
const ARTF = [[/^(grande hache|hache|tomahawk|fendoir|machette|cognoir|faux)/i, 'hache'], [/^massue/i, 'gourdin'], [/^(masse|marteau|maillet|bloc|pioche|pic\b|massue|tronc|clé|pince|scie|bras)/i, 'marteau'], [/^(gourdin|fémur|os\b|crâne)/i, 'gourdin'], [/^(lance|pique|trident|hallebarde|foreuse|javeline)/i, 'lance'], [/^(fouet|chaîne|taser)/i, 'fouet'], [/^(fléau)/i, 'fleau'], [/^(bâton|baguette|sceptre|orbe|rayon|éclat)/i, 'baton'], [/^(dague|pic|stylet|kriss)/i, 'dague'], [/^(javelot|trait|pertuisane|sagaie|esponton)/i, 'lance'], [/^(fronde|sarbacane|couteaux)/i, 'shuriken'], [/^(nunchaku|kusarigama)/i, 'fleau'], [/^(cravache|lasso)/i, 'fouet'], [/^(cimeterre|serpe)/i, 'epee']];
const artOf = id => { const v = SK[id] || {}, n = v.n || ''; for (const [re, a] of ARTF) if (re.test(n)) return a; return v.reach || v.pierce ? 'lance' : v.stun ? 'marteau' : 'epee'; }; // les armes générées (donjons, races) n'ont pas de dessin propre : on prend celui de leur famille
function drawWeapon(id, col){ /* haches : lame vers le bas (le dessin d'origine la met côté +x, qui devient « en haut » une fois le manche à l'horizontale) */
  if (WDEPTH > 0) { drawWeaponB(id, col); return; } /* un dessin de variante qui rappelle le dessin de base : la retouche (retournement, taille) n'est appliquée qu'une fois */
  WTWO = !!(SK[id] && SK[id].two); WDEPTH++; try { drawWeaponA(id, col); } finally { WDEPTH--; WTWO = false; }
}
let WDEPTH = 0, WTWO = false; /* WTWO : l'arme dessinée (ou la variante qui l'appelle) est à deux mains */
function drawWeaponA(id, col){
  const fam = typeof wfam === 'function' && SK[id] ? wfam(id) : null, halle = /^(v_w_halle|hallebarde)/.test(id);
  const big = fam === 'hache' && !halle ? 1.35 : fam === 'epee' && SK[id] && SK[id].two ? 1.3 : 1; /* haches et épées à deux mains : dessin agrandi, tenu au même endroit */
  const short = !WTWO && SK[id] && typeof artOf === 'function' && artOf(id) === 'lance' ? 0.72 : 1; /* 16/12 : une arme à une main dessinée en lance (lance courte, harpon, épieu, trident court…) est nettement plus courte qu'une lance à deux mains */
  g.save(); if (big !== 1) { g.translate(0, 29); g.scale(big, big); g.translate(0, -29); } if (short !== 1) { g.translate(0, 29); g.scale(short + 0.1, short); g.translate(0, -29); }
  if (fam === 'hache' || id === 'hache') g.scale(-1, 1);
  drawWeaponB(id, col); g.restore();
}
function drawWeaponB(id, col){ /* marteaux et massues à deux mains : dessin agrandi, tenu à la base du manche */
  const v = SK[id], art = v && v.two ? (ART0.has(id) || RWDRAW[id] ? id : artOf(id)) : '';
  if (art !== 'marteau' && art !== 'gourdin') { drawWeapon0(id, col); return; }
  g.save(); g.translate(0, 18); g.scale(1.3, 1.3); g.translate(0, -18); drawWeapon0(id, col); g.restore();
}
/* 28/12 : ZONE DE L'ÉLÉMENT D'ARME : l'élément d'une arme enchantée ne couvre que la partie qui frappe (lame, fer, tête). Rectangles dans le repère local du dessin (poignée vers y≈0-40, lame vers +y) ; absent = toute l'arme (bâtons, massues…). */
/* 28/12 : CHAÎNE DU FLÉAU À MAILLONS : simulation de Verlet dans le repère de l'écran (gravité vers le bas) ; le pivot suit la main, la chaîne et la boule traînent, balancent et retombent. L'état est gardé par arme tenue (WFL = {s, k, now}, posé par drawFighter) ; hors combat (cartes, icônes) : chaîne pendante statique. */
let WFL = null;
function flailChain(cfg){ /* cfg (nunchaku) : { N, lens:[longueur de chaque segment], piv } ; le DERNIER segment est une tige rigide (le 2ᵉ manche) */
  const N = cfg ? cfg.N : 6, SEG = 6.4, LN = cfg ? cfg.lens : null, PIV = cfg ? cfg.piv : [0, 68], M = g.getTransform(), sc = Math.hypot(M.a, M.b) || 1;
  const stat = () => { const o = [], gx = -Math.cos(ARMA), gy = -Math.sin(ARMA); let t = 0; for (let i = 0; i <= N; i++) { o.push([PIV[0] + gx*t, PIV[1] + gy*t]); t += LN ? LN[i] || 0 : SEG; } return o; };
  if (!WFL) return stat();
  const S = (WFL.s.__fl = WFL.s.__fl || {}), st = S[WFL.k] || (S[WFL.k] = {});
  if (WZON) return st.loc || stat();
  const inv = M.inverse(), W = (x, y) => [M.a*x + M.c*y + M.e, M.b*x + M.d*y + M.f], P = W(PIV[0], PIV[1]);
  const dtr = st.t == null ? 1 : (WFL.now - st.t)/1000; st.t = WFL.now;
  if (!st.p || st.p.length !== N + 1 || dtr > 0.4 || dtr < 0 || st.sc !== sc) { st.sc = sc; st.p = []; st.q = []; let t = 0; for (let i = 0; i <= N; i++) { st.p.push([P[0], P[1] + sc*t]); st.q.push([P[0], P[1] + sc*t]); t += LN ? LN[i] || 0 : SEG; } }
  else {
    const dt = Math.min(0.05, Math.max(0.001, dtr)), steps = 3, h = dt/steps, grav = 1500*sc, p = st.p, q = st.q;
    for (let k = 0; k < steps; k++) {
      p[0][0] = P[0]; p[0][1] = P[1]; q[0][0] = P[0]; q[0][1] = P[1];
      for (let i = 1; i <= N; i++) { const x = p[i][0], y = p[i][1]; p[i][0] += (x - q[i][0])*0.985; p[i][1] += (y - q[i][1])*0.985 + grav*h*h*(i === N ? (LN ? 3 : 1.8) : (LN && i === N - 1 ? 2 : 1)); q[i][0] = x; q[i][1] = y; }
      for (let it = 0; it < 6; it++) for (let i = 1; i <= N; i++) { const ds = (LN ? LN[i-1] : SEG)*sc, a = p[i-1], b = p[i]; let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1e-6, df = (d - ds)/d; if (i === 1) { b[0] -= dx*df; b[1] -= dy*df; } else { a[0] += dx*df*0.5; a[1] += dy*df*0.5; b[0] -= dx*df*0.5; b[1] -= dy*df*0.5; } }
    }
  }
  st.loc = st.p.map(q => { const dx = q[0] - M.e, dy = q[1] - M.f; return [inv.a*q[0] + inv.c*q[1] + inv.e, inv.b*q[0] + inv.d*q[1] + inv.f]; });
  st.loc[0] = PIV.slice(); return st.loc;
}
let WZON = false;
const WZ = { epee:[[-20,46.5,20,100]], dague:[[-9,43.5,9,90]], hache:[[2.6,38,30,82]], hallebarde:[[2.6,68,31,102],[-16,80,-2.6,94],[-7,102,7,126]], lance:[[-9,84,9,118]], trident:[[-15,88,15,116]], marteau:[[-17,55,17,78]], fleau:[[-120,-150,-5,260],[5,-150,120,260],[-5,68,5,260],[-5,-150,5,10]], fouet:[[-90,64,90,170]], poele:[[-17,44,17,84]],
  r_clef:[[-14,58,14,92]], r_scie:[[-24,34,24,82]], r_pince:[[-16,54,16,94]], o_javelot:[[-10,92,10,124]], g_fronde:[[-12,76,12,94]], r_aiguille:[[-8,34,12,90]], r_fusil:[[-9,50,11,134]], r_taser:[[-12,58,12,100]], r_piqueur:[[-5,64,5,104]], r_canon:[[-8,30,10,98]],
  stylet:[[-3,42,3,112]], kriss:[[-14,46,13,112]], massarm:[[-14,70,14,104]], javeline:[[-12,92,12,128]], baguette:[[-8,92,8,110]],
  v_w_cloche4:[[-30,58,30,114]], v_w_hlancer:[[2.6,42,34,84]], v_w_espa1:[[-7,46,7,136]], v_w_espa3:[[-9,44,9,130]], v_w_trid2:[[-19,98,19,132]], v_w_marteau2:[[-28,54,38,84]], v_w_halle2:[[2.6,92,40,132],[-18,96,-2.6,110],[-7,104,7,140]],
  v_w_fouet1:[[-90,64,90,170]], v_w_fouet2:[[-100,64,100,180]], v_w_fouet3:[[-90,64,90,170]], v_w_fouet4:[[-110,64,110,170]], v_w_poing1:[[-16,30,16,54]], v_w_poing2:[[-9,42,9,88]], v_w_poing3:[[-18,28,18,60]], v_w_poing4:[[-10,42,10,66]], v_w_arc4:[[-8,0,44,100]], v_w_arc1:[[-4,2,26,116]], v_w_arc2:[[-4,28,38,90]], v_w_arc3:[[-12,10,28,108]], v_w_cloche1:[[-28,54,28,108]], v_w_cloche2:[[-24,54,24,98]], v_w_cloche3:[[-12,50,12,76]], v_w_poulet1:[[-14,18,14,102]], v_w_poulet2:[[-10,18,18,82]], v_w_poulet3:[[-24,18,24,58]], v_w_poulet4:[[-14,18,14,88]], v_w_fleau1:[[-16,76,14,112]], v_w_fleau3:[[-12,72,16,100]], v_w_fleau4:[[-22,86,30,138]], v_w_marteau1:[[-26,52,26,88]], v_w_marteau3:[[-24,60,24,84]], v_w_marteau4:[[-18,52,42,76]], v_w_halle1:[[2.6,84,34,142]], v_w_halle4:[[-2,88,36,144]], v_w_espa2:[[-14,46,14,134]], v_w_espa4:[[-6,44,6,136]], v_w_boom1:[[-26,22,26,56]], v_w_boom3:[[-28,20,28,60]], v_w_boom4:[[-28,26,28,54]], v_w_shur1:[[-16,24,16,56]], v_w_shur3:[[-18,22,18,58]], v_w_shur4:[[-8,44,8,66]], v_w_trid1:[[-16,88,16,122]], v_w_trid3:[[-13,88,13,110]], v_w_trid4:[[-15,90,15,130]],
  cimeterre:[[-10,46,26,110]], v_w_katana:[[-6,46,18,114]], v_w_duel:[[-5,48,5,120]], v_w_boom2:[[-40,12,40,100]], v_w_shur2:[[-9,44,9,100]], v_w_halle3:[[-20,88,40,136]], v_w_fleau2:[[-30,66,30,130]], serpe:[[-4,62,40,110]], pertuisane:[[-24,86,24,132]], sagaie:[[-9,122,9,154]], esponton:[[-18,88,18,136]], kusarigama:[[-4,68,42,112]], couteaux:[[-40,36,40,92]], s_sabre:[[-8,36,10,90]], s_faux:[[-1,70,36,100]], s_crane:[[-14,62,14,88]], o_massue:[[-18,58,18,102]], o_machette:[[-8,34,10,90]], o_hache:[[-36,44,36,94]], s_chaine:[[-12,82,12,104]], o_fouet:[[-6,44,20,104]], g_maillet:[[-22,60,22,90]], e_lame:[[-8,32,8,98]], g_bloc:[[-24,54,24,94]], g_pioche:[[-30,70,30,100]], g_cristal:[[-9,36,9,94]], e_orbe:[[-16,26,16,54]], e_sceptre:[[-10,58,10,94]] };
function drawWeapon0(id, col){
  if (WZON) { let r = id; if (!RWDRAW[r] && !ART0.has(r) && SK[r]) r = artOf(r); const z = WZ[r]; if (z) { g.save(); g.beginPath(); for (const q of z) g.rect(q[0], q[1], q[2] - q[0], q[3] - q[1]); g.clip(); drawWeapon00(id, col); g.restore(); return; } }
  drawWeapon00(id, col);
}
function drawWeapon00(id, col){
  g.lineWidth = 2.5;
  if (!RWDRAW[id] && !ART0.has(id) && SK[id]) id = artOf(id);
  if (RWDRAW[id]) { RWDRAW[id](col); return; }
  if (id === 'dague') { rr(-2.5,10,5,30,2); g.fillStyle = col('#6b3f1f'); g.fill(); g.stroke(); ell(0,10,3.6,3.6); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke(); rr(-7,39,14,4,2); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-3.5,43); g.lineTo(0,78); g.lineTo(3.5,43); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke(); }
  else if (id === 'epee') {
    const top = WTWO ? 24 : 10, bw = WTWO ? 7.5 : 4; /* à deux mains : manche plus court, lame plus large */
    rr(-2.5,top,5,42 - top,2); g.fillStyle = col('#6b3f1f'); g.fill(); g.stroke(); ell(0,top,4.2,4.2); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke(); /* manche + pommeau, le poing en recouvre le milieu */
    g.fillStyle = 'rgba(0,0,0,.25)'; for (const y of [top + 8, top + 14, top + 20]) if (y < 40) g.fillRect(-2.5, y, 5, 1.6);
    rr(-10 - (WTWO ? 3 : 0),41,20 + (WTWO ? 6 : 0),5,2); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-bw,46); g.lineTo(-bw,86); g.lineTo(0,95); g.lineTo(bw,86); g.lineTo(bw,46); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-bw*0.38,49); g.lineTo(-bw*0.38,84); g.stroke(); g.strokeStyle = INK;
  } else if (id === 'hache') {
    rr(-2.5,18,5,52,2); g.fillStyle = col('#8b5a2b'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(2,50); g.quadraticCurveTo(26,42,24,60); g.quadraticCurveTo(26,78,2,70); g.closePath(); g.fillStyle = col('#c9ced8'); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(21,50); g.quadraticCurveTo(23,60,21,70); g.stroke(); g.strokeStyle = INK;
  } else if (id === 'baton') { const ext = WTWO ? 50 : 0; /* à deux mains : bâton plus long */ rr(-3,-8,6,96 + ext,3); g.fillStyle = col('#8b5a2b'); g.fill(); g.stroke(); g.fillStyle = col('#c58a4a'); g.fillRect(-3,-3,6,5); g.fillRect(-3,76 + ext,6,5); if (ext) g.fillRect(-3,38,6,4); }
  else if (id === 'lance') {
    rr(-2.5,-14,5,102,2); g.fillStyle = col('#9a6a3a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-7,86); g.lineTo(0,114); g.lineTo(7,86); g.closePath(); g.fillStyle = col('#dfe4ec'); g.fill(); g.stroke();
    g.fillStyle = col('#b8342a'); g.fillRect(-4,80,8,5);
  } else if (id === 'trident') {
    rr(-2.5,-10,5,94,2); g.fillStyle = col('#7a5a3a'); g.fill(); g.stroke();
    rr(-13,82,26,6,2); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke();
    for (const x of [-11, 0, 11]) { g.beginPath(); g.moveTo(x - 2.5, 88); g.lineTo(x - 2.5, x ? 100 : 104); g.lineTo(x, x ? 108 : 113); g.lineTo(x + 2.5, x ? 100 : 104); g.lineTo(x + 2.5, 88); g.closePath(); g.fillStyle = col('#e6b84a'); g.fill(); g.stroke(); }
  } else if (id === 'shuriken') { g.save(); g.translate(0,40); g.rotate(0.4); shuriken(11, col); g.restore(); }
  else if (id === 'fouet') { /* manche + lanière de cuir souple : elle pend au bout du manche (la gravité est donnée par l'angle du bras) */
    rr(-3,12,6,54,3); g.fillStyle = col('#5b3a1a'); g.fill(); g.stroke(); g.fillStyle = col('#c58a4a'); g.fillRect(-3,62,6,3);
    const gx = -Math.cos(ARMA), gy = -Math.sin(ARMA), x0 = 0, y0 = 66, L = 62, pts = [];
    for (let i = 0; i <= 12; i++) { const u = i/12, w = u*u*(3 - 2*u); pts.push([x0 + (0*(1 - w) + gx*w)*L*u*0.9 + (1 - w)*0, y0 + ((1)*(1 - w) + gy*w)*L*u*0.9]); }
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke();
    g.strokeStyle = col('#8a5a2c'); g.lineWidth = 3.4; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke();
    const e = pts[pts.length - 1]; g.fillStyle = col('#5b3a1a'); ell(e[0], e[1], 3, 3); g.fill(); g.stroke(); g.lineCap = 'butt'; g.lineJoin = 'miter';
  } else if (id === 'hallebarde') {
    rr(-2.5,-18,5,124,2); g.fillStyle = col('#7a5a3a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(2,76); g.quadraticCurveTo(30,70,28,88); g.quadraticCurveTo(26,100,2,98); g.closePath(); g.fillStyle = col('#c9ced8'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-2,82); g.lineTo(-14,88); g.lineTo(-2,92); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-4,104); g.lineTo(0,122); g.lineTo(4,104); g.closePath(); g.fill(); g.stroke();
  } else if (id === 'poele') {
    // cloche de vache au bout d'un manche
    rr(-2.5,14,5,34,2); g.fillStyle = col('#6b3f1f'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-9,46); g.lineTo(9,46); g.lineTo(15,78); g.lineTo(-15,78); g.closePath(); g.fillStyle = col('#e8c35a'); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-7,50,4,24);
    g.beginPath(); g.moveTo(-15,72); g.lineTo(15,72); g.stroke();
    ell(0,80,4,3.5); g.fillStyle = col('#7d8590'); g.fill(); g.stroke();
  } else if (id === 'poireau') {
    // poulet en caoutchouc tenu par les pattes
    g.lineWidth = 2.5; g.strokeStyle = col('#e07a1f');
    for (const x of [-2.5, 2.5]) { g.beginPath(); g.moveTo(x,6); g.lineTo(x,22); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 2.5;
    rr(-7,20,14,44,7); g.fillStyle = col('#ffd84a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-7,34); g.quadraticCurveTo(-16,42,-7,50); g.fillStyle = col('#f2c230'); g.fill(); g.stroke();
    ell(0,70,9,9); g.fillStyle = col('#ffd84a'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-3,78); g.lineTo(0,86); g.lineTo(3,78); g.closePath(); g.fillStyle = col('#ff9a2f'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-6,63); g.lineTo(-3,57); g.lineTo(0,62); g.lineTo(3,56); g.lineTo(6,63); g.closePath(); g.fillStyle = col('#e8423a'); g.fill(); g.stroke();
    g.fillStyle = INK; ell(-3,71,1.6,1.6); g.fill(); ell(3,71,1.6,1.6); g.fill();
  }
  else if (id === 'gourdin') {
    rr(-3,16,6,24,3); g.fillStyle = col('#6b3f1f'); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-4,38); g.quadraticCurveTo(-13,64,-9,84); g.quadraticCurveTo(0,94,9,84); g.quadraticCurveTo(13,64,4,38); g.closePath(); g.fillStyle = col('#a8743f'); g.fill(); g.stroke();
    g.fillStyle = col('#6b4424'); ell(-4,62,2.6,3.4); g.fill(); ell(4,74,2.8,3.6); g.fill(); ell(1,52,2,2.4); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6,46); g.quadraticCurveTo(-10,66,-6,80); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
  } else if (id === 'fleau') { /* manche + chaîne souple + boule à piques : la chaîne relie juste la boule au manche, la boule tombe sous la gravité */
    rr(-2.5,12,5,54,2); g.fillStyle = col('#6b3f1f'); g.fill(); g.stroke(); rr(-4.5,62,9,6,2); g.fillStyle = col('#7d8590'); g.fill(); g.stroke();
    const ch = flailChain(); let bx, by, gx, gy;
    { const q = ch[ch.length - 1], r = ch[ch.length - 2]; let dx = q[0] - r[0], dy = q[1] - r[1]; const dl = Math.hypot(dx, dy) || 1; gx = dx/dl; gy = dy/dl; bx = q[0] + gx*9; by = q[1] + gy*9; }
    /* chaîne à maillons : chaque maillon suit l'angle de son segment, un sur deux de profil */
    for (let i = 1; i < ch.length; i++) { const x1 = ch[i-1][0], y1 = ch[i-1][1], x2 = ch[i][0], y2 = ch[i][1], an = Math.atan2(y2 - y1, x2 - x1); g.save(); g.translate((x1 + x2)/2, (y1 + y2)/2); g.rotate(an); g.lineWidth = 2; g.strokeStyle = col('#8a929c'); ell(0, 0, i % 2 ? 4.4 : 3.6, i % 2 ? 2.2 : 2.9); g.stroke(); g.strokeStyle = INK; g.lineWidth = 0.8; ell(0, 0, i % 2 ? 5.2 : 4.4, i % 2 ? 3 : 3.7); g.stroke(); g.restore(); }
    g.strokeStyle = INK; g.lineWidth = 2.5; g.fillStyle = col('#7d8590');
    for (let i = 0; i < 8; i++) { const a = i*Math.PI/4; g.beginPath(); g.moveTo(bx + Math.cos(a - 0.3)*9, by + Math.sin(a - 0.3)*9); g.lineTo(bx + Math.cos(a)*16, by + Math.sin(a)*16); g.lineTo(bx + Math.cos(a + 0.3)*9, by + Math.sin(a + 0.3)*9); g.closePath(); g.fill(); g.stroke(); }
    ell(bx,by,10,10); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.3)'; ell(bx - 3,by - 4,3.5,3); g.fill();
  } else if (id === 'boomerang') { g.save(); g.translate(0,42); g.rotate(0.5); boomerang(col); g.restore(); }
  else if (id === 'marteau') { rr(-2.5,18,5,48,2); g.fillStyle = col('#8b5a2b'); g.fill(); g.stroke(); rr(-15,58,30,18,3); g.fillStyle = col('#7d8590'); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-13,60,26,4); }
}
function boomerang(col = c => c){
  g.beginPath(); g.moveTo(-18,6); g.quadraticCurveTo(-10,-12,0,-13); g.quadraticCurveTo(10,-12,18,6); g.lineTo(12,9); g.quadraticCurveTo(6,-4,0,-5); g.quadraticCurveTo(-6,-4,-12,9); g.closePath();
  g.fillStyle = col('#c98b4f'); g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = col('#7a3b12'); g.lineWidth = 2; g.beginPath(); g.moveTo(-12,0); g.lineTo(-9,-4); g.moveTo(12,0); g.lineTo(9,-4); g.moveTo(-3,-9); g.lineTo(3,-9); g.stroke(); g.strokeStyle = INK;
}
function shuriken(r, col = c => c){
  g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i*Math.PI/4, q = i % 2 ? r*0.32 : r; g.lineTo(Math.cos(a)*q, Math.sin(a)*q); }
  g.closePath(); g.fillStyle = col('#b9c0cc'); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; ell(0,0,2.2,2.2); g.fill();
}
// Animaux : chien, bouc, renard, loup, sanglier (même squelette, pièces différentes)
const PETK = { chien:0.52, chien2:0.6, chien3:0.46, panthere:0.64, ours:0.82, chat:0.42, grizzly:0.9, biche:0.5, ...Object.fromEntries(RPETS.concat(DUNX.filter(r => r.kind === 'p'), RGEN.filter(r => r.kind === 'p')).map(r => [r.id, r.k])) };
const PETT = { chien:'dog', chien2:'goat', chien3:'fox', panthere:'wolf', ours:'boar', chat:'cat', grizzly:'bear', biche:'deer', ...Object.fromEntries(RPETS.concat(DUNX.filter(r => r.kind === 'p'), RGEN.filter(r => r.kind === 'p')).filter(r => r.t).map(r => [r.id, r.t])) };
const PETC = Object.fromEntries(RPETS.concat(DUNX.filter(r => r.kind === 'p'), RGEN.filter(r => r.kind === 'p')).filter(r => r.cl).map(r => [r.id, r.cl]));
const RPETD = { r_drone:'a', r_drone2:'b', r_bouclier:'s', r_leurre:'t' };
const DRAC = ['#4be3ff', '#7dff8a', '#ffe14a', '#ff9a3c', '#ff5ad8']; // couleur du voyant par rareté
const petRaceOf = id => (SK[id] && SK[id].race) || null;
function droneKind(id){ // tout compagnon de robot est un drone volant : attaque, bouclier ou sonde selon son rôle
  if (RPETD[id]) return RPETD[id];
  if (id === 'r_arai') return 'w'; if (id === 'r_char') return 'k';
  if (petRaceOf(id) !== 'robot') return null;
  const t = +((/p(\d)\d$/.exec(id) || [0, 0])[1]), r = PETROLE[id];
  return r === 'D' ? 's' : r === 'S' ? 't' : t >= 3 ? 'b' : 'a';
}
/* 20/12 : drone détruit : fissures, plaque brûlée, voyant barré d'une croix rouge, étincelles qui crépitent */
function droneWreck(p, now, kd){
  const a = Math.min(1, ((p.dd || 0) - 0.35)/0.4); g.save(); g.globalAlpha = p.alpha*a; g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = 'rgba(18,14,16,.5)'; ell(3, 1, 13, 8); g.fill();
  g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-11, -12); g.lineTo(-4, -3); g.lineTo(-10, 3); g.lineTo(-3, 12); g.stroke(); g.beginPath(); g.moveTo(13, -10); g.lineTo(7, -1); g.lineTo(14, 6); g.stroke();
  const ex = (kd === 's' || kd === 't' || kd === 'w') ? 0 : 10; g.strokeStyle = '#ff5a4a'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(ex - 5, -6); g.lineTo(ex + 5, 4); g.moveTo(ex + 5, -6); g.lineTo(ex - 5, 4); g.stroke();
  if (((now*0.012 + p.ph*10) % 3) < 0.6) { const sx = -6 + Math.sin(now*0.05)*10; g.strokeStyle = '#ffe14a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(sx, -12); g.lineTo(sx + 4, -18); g.lineTo(sx - 1, -21); g.lineTo(sx + 5, -28); g.stroke(); }
  g.restore();
}
function drawDrone(p, now){
  const kd = droneKind(p.id), dd = p.dd || 0, ac = RPETD[p.id] ? '#4be3ff' : DRAC[Math.min(4, +((/p(\d)\d$/.exec(p.id) || [0, 0])[1]))], k = p.k, col = c => { if (dd > 0.02) c = mix(c, '#2c2c34', 0.55*dd); return p.flash > 0.02 ? mix(c, '#ffffff', Math.min(1, p.flash)) : c; }, fc = c => { g.fillStyle = col(c); g.fill(); g.stroke(); };
  const hov = kd === 'k' ? 0 : kd === 'w' ? (p.down ? 2 : 22 + Math.sin(now*0.006 + p.ph)*2) : p.down ? 12 : (p.sleep ? 14 : (kd === 't' ? 54 : kd === 's' ? 36 : 44) + Math.sin(now*0.005 + p.ph)*3), spin = Math.abs(Math.sin(now*0.06 + p.ph))*(1 - dd) + 0.12*dd; /* mort : hélices arrêtées */
  g.save(); g.globalAlpha = p.alpha*0.3; g.fillStyle = '#000000'; ell(p.x, p.y + 2, 22*k*(1 - hov/200), 5*k); g.fill(); g.globalAlpha = p.alpha;
  g.translate(p.x, p.y - p.jump - ((p.air || 0) + hov*k)*(1 - dd) - (kd === 'k' ? 0 : 11*k)*dd); g.scale(p.dir*k, k); if (dd) g.rotate(dd*(p.ph > 3 ? -0.5 : 0.5)); g.rotate(p.lean*0.3); g.scale(1 + p.sq, 1 - p.sq); /* 20/12 : drone mort = tombé au sol, de travers */
  g.lineWidth = 3.4; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round';
  const rotor = (x, y, w) => { ell(x, y, w*(0.35 + 0.65*spin), 3); g.fillStyle = 'rgba(200,225,240,.7)'; g.fill(); g.lineWidth = 2; g.stroke(); g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 6); g.stroke(); };
  if (kd === 'w') { // drone araignée : huit pattes articulées sous un corps rond
    const wl = Math.sin(now*0.02 + p.ph);
    for (let i = 0; i < 8; i++) { const sg = i < 4 ? 1 : -1, j = i % 4, bx = -9 + j*6, ph = (j % 2 ? 1 : -1)*wl*3, kx = bx + sg*(15 + j), ky = -3 - (j === 1 || j === 2 ? 8 : 4), fx = bx + sg*(24 + j*2) + ph, fy = 16 + (j % 2)*2;
      g.beginPath(); g.moveTo(bx*0.5, 2); g.lineTo(kx, ky); g.lineTo(fx, fy); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.lineWidth = 3; g.strokeStyle = col('#7f9183'); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3.4; }
    ell(-6, 0, 11, 9); fc('#6f8272'); ell(8, -1, 11, 9.5); fc('#8fa89a'); g.save(); g.shadowColor = ac; g.shadowBlur = 8; for (const [ex, ey] of [[11, -4], [14, 0], [9, 1]]) { ell(ex, ey, 2.2, 2.2); g.fillStyle = col(ac); g.fill(); } g.restore();
    g.lineWidth = 2; g.beginPath(); g.moveTo(-14, -2); g.lineTo(-4, -5); g.moveTo(-14, 3); g.lineTo(-3, 4); g.stroke(); g.lineWidth = 3.4; }
  else if (kd === 'k') { // robot-char : chenilles, caisse, tourelle, canon
    rr(-30, 4, 60, 15, 7); fc('#3a4350'); g.fillStyle = col('#5b6776'); for (const x of [-21, -7, 7, 21]) { ell(x, 11.5, 5, 5); g.fill(); g.lineWidth = 2; g.stroke(); } g.lineWidth = 3.4;
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; g.beginPath(); for (let x = -26; x < 28; x += 8) { const o = (now*0.03*(p.dir || 1) + x) % 8; g.moveTo(x + o - 4, 5); g.lineTo(x + o - 4, 8); } g.stroke(); g.strokeStyle = INK; g.lineWidth = 3.4;
    rr(-24, -14, 48, 20, 6); fc('#8a97a8'); g.fillStyle = col('#ffb02e'); rr(-24, -2, 48, 5, 2); g.fill(); g.lineWidth = 2; g.stroke(); g.lineWidth = 3.4;
    ell(2, -18, 15, 9); fc('#9db3c7'); rr(12, -22, 28, 7, 3); fc('#5d6e7e'); rr(36, -24, 6, 11, 2); fc('#33414f');
    g.save(); g.shadowColor = ac; g.shadowBlur = 8; ell(-2, -19, 3, 3); g.fillStyle = col(ac); g.fill(); g.restore(); }
  else if (kd === 'a') { rotor(-14, -20, 14); rotor(14, -20, 14); ell(0, 0, 22, 14); fc('#8fa4b8'); rr(4, 8, 16, 6, 3); fc('#4a5663'); ell(10, -1, 6.5, 6.5); fc('#17222c'); g.save(); g.shadowColor = ac; g.shadowBlur = 8; ell(11, -1, 3.5, 3.5); g.fillStyle = col(ac); g.fill(); g.restore(); }
  else if (kd === 'b') { rotor(-18, -26, 17); rotor(18, -26, 17); rr(-28, -15, 56, 30, 11); fc('#4a5260'); g.save(); rr(-28, -15, 56, 30, 11); g.clip(); g.fillStyle = col('#ffb02e'); for (let x = -34; x < 30; x += 14) { g.beginPath(); g.moveTo(x, 15); g.lineTo(x + 7, 5); g.lineTo(x + 14, 5); g.lineTo(x + 7, 15); g.fill(); } g.restore(); rr(24, -8, 18, 6, 2); fc('#33414f'); rr(24, 3, 18, 6, 2); fc('#33414f'); g.save(); g.shadowColor = '#ff3b2f'; g.shadowBlur = 10; ell(8, -4, 5, 5); g.fillStyle = col('#ff3b2f'); g.fill(); g.restore(); }
  else if (kd === 's') { rotor(0, -22, 13); ell(0, 0, 26, 14); fc('#9db3c7'); ell(0, -4, 14, 7); fc('#5d6e7e'); g.save(); g.globalAlpha = p.alpha*(0.55 + 0.2*Math.sin(now*0.008 + p.ph))*(1 - dd); ell(0, -2, 34, 30); g.fillStyle = 'rgba(120,170,235,.28)'; g.fill(); g.strokeStyle = '#8fc0ff'; g.lineWidth = 3; g.stroke(); g.restore(); }
  else { rotor(0, -24, 12); g.beginPath(); g.moveTo(0, -16); g.lineTo(0, -24); g.stroke(); ell(0, 0, 16, 16); fc('#f08a3c'); ell(4, -2, 7, 7); fc('#17222c'); g.save(); g.shadowColor = '#ffe14a'; g.shadowBlur = 8; ell(5, -2, 3, 3); g.fillStyle = col('#ffe14a'); g.fill(); g.restore(); g.strokeStyle = 'rgba(120,220,255,.8)'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 18, 18, 5, 0, 0, 7); g.stroke(); }
  if (dd > 0.35) droneWreck(p, now, kd);
  g.restore();
  petBar(p, kd === 'k' ? 52 : kd === 'w' ? 52 : 44 + 26, k);
}
const CRF = { squelette:{ A:'bonedog', D:'bonebrute', S:'bat' }, orc:{ A:'squig', D:'ogre', S:'crow' }, golem:{ A:'rockcrab', D:'slab', S:'sprite' }, elem:{ A:'flame', D:'drop', S:'gust' } };
const CRO = { s_corbeau:'crow', o_warg:null, g_gargouille:'gargoyle', e_luciole:'star' };
const FLYF = { bat:1, crow:1, sprite:1, flame:1, gust:1, gargoyle:1, star:1 };
const isFlier = id => { const f = creatureForm(id); return !!(f && FLYF[f]); };
const creatureForm = id => { if (id in CRO) return CRO[id]; const f = CRF[petRaceOf(id)]; return f ? f[PETROLE[id] || 'A'] : null; };
function petBar(p, topY, k){
  if (p.dead || p.hp >= p.max || fs.length < 2) return;
  const w = 36, x = p.x - w/2, y = p.y - topY*k - 10;
  g.globalAlpha = p.alpha; rr(x, y, w, 6, 3); g.fillStyle = '#190f0a'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#5fd068'; g.fillRect(x + 1, y + 1, (w - 2)*Math.max(0, p.hp/p.max), 4); g.globalAlpha = 1;
}
// Compagnons propres à chaque race : formes différentes (pas seulement des couleurs)
function drawCreature(p, now, F){
  const k = p.k*(F === 'bat' || F === 'crow' || F === 'sprite' || F === 'gust' || F === 'gargoyle' ? 1.45 : F === 'star' ? 1.1 : F === 'squig' || F === 'rockcrab' || F === 'flame' ? 1.2 : 1), col = c => p.flash > 0.02 ? mix(c, '#ffffff', Math.min(1, p.flash)) : c, fc = c => { g.fillStyle = col(c); g.fill(); g.stroke(); };
  const fly = F === 'bat' || F === 'gargoyle' || F === 'star' || F === 'crow' || F === 'sprite' || F === 'flame' || F === 'gust';
  const PAL = { flame:'#ff8a3c', drop:'#5ab4ff', gust:'#cfeeff', bat:'#4a3a6a', crow:'#2c2c3c', slab:'#8d8f8a', rockcrab:'#8a8680', sprite:'#8ec95a', squig:'#8fbf6a', ogre:'#7aa85a', gargoyle:'#8a8a86', star:'#ffe070' };
  const base = PAL[F] || '#e8e0c8', wk = Math.sin(p.walk)*0.55, br = Math.sin(now*0.006 + p.ph), fl = Math.sin(now*(F === 'bat' || F === 'crow' ? 0.03 : 0.012) + p.ph), open = p.bite > 0.3;
  const dd = p.dd || 0, hov = fly ? (p.down ? 4 : p.sleep ? 6 : 34 + Math.sin(now*0.005 + p.ph)*4)*(1 - dd) : 0;
  g.save(); g.globalAlpha = p.alpha*0.3; g.fillStyle = '#000000'; ell(p.x, p.y + 2, (fly ? 16 : 26)*k*(1 - Math.min(hov, 100)/160), 5*k); g.fill(); g.globalAlpha = p.alpha;
  g.translate(p.x, p.y - p.jump - (p.air || 0) - hov*k); g.scale(p.dir*k, k); if (p.down) g.rotate(-p.down*0.9);
  if (dd) { /* 20/12 : mort adaptée à la créature : flamme qui s'éteint, goutte qui s'étale, volant qui tombe sur le dos, marcheur qui s'affaisse à plat */
    if (F === 'flame') g.scale(1 - 0.6*dd, 1 - 0.7*dd); else if (F === 'drop') g.scale(1 + 0.9*dd, 1 - 0.75*dd); else if (fly) { g.translate(0, -8*dd); g.rotate(2.7*dd); } else { g.scale(1 + 0.2*dd, 1 - 0.42*dd); g.rotate(0.1*dd); } }
  g.rotate(p.lean*0.3); g.scale(1 + p.sq, 1 - p.sq); if (p.sleep && !fly) g.scale(1, 0.82);
  g.lineWidth = 3.2; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round';
  const eye = (x, y, r, c) => { g.save(); g.shadowColor = c; g.shadowBlur = 6; ell(x, y, r, r); g.fillStyle = c; g.fill(); g.restore(); };
  const bone = (x1, y1, x2, y2, w) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineWidth = w + 3; g.strokeStyle = INK; g.stroke(); g.lineWidth = w; g.strokeStyle = col(base); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3.2; };
  const wing = (dx, a, c, len) => { g.beginPath(); g.moveTo(dx, -5); g.lineTo(dx - len, -22 - a*16); g.quadraticCurveTo(dx - len*0.8, -8, dx - len*0.62, -8 - a*6); g.quadraticCurveTo(dx - len*0.45, 0, dx - len*0.32, -3); g.quadraticCurveTo(dx - len*0.15, 3, dx, 3); g.closePath(); fc(c); };
  let top = 70;
  if (F === 'bonedog' || F === 'bonebrute') {
    const big = F === 'bonebrute', s = big ? 1.3 : 1, by = -28, bw = big ? 6 : 3.4; g.scale(s, s); top = 60*s;
    const leg = (x, a) => { const kx = x + Math.sin(a)*5, fx = x + Math.sin(a)*11; bone(x, by + 4, kx, -13, bw); bone(kx, -13, fx, -1, bw); ell(fx + 2, -1, 5, 2.4); fc(base); };
    leg(18, -wk); leg(-18, wk);
    bone(-26, by, 22, by - 2, 3);
    for (let i = 0; i < 9; i++) { ell(-26 + i*5.6, by - 1 - (i > 6 ? (i - 6)*1.5 : 0), big ? 3.8 : 3.1, big ? 3.8 : 3.1); fc(base); }
    for (let i = 0; i < 4; i++) { const x = -12 + i*7; bone(x, by + 1, x + 4, by + (big ? 18 : 14), 2.6); bone(x + 4, by + (big ? 18 : 14), x + 1, by + (big ? 25 : 20), 2.2); }
    bone(-12, by + 22, 12, by + 24, 2.2);
    ell(-27, by + 3, 6, 7); fc(base);
    for (let i = 0; i < 5; i++) { ell(-31 - i*6, by - 2 - i*3 + Math.sin(now*0.01 + i)*2, 2.8 - i*0.3, 2.8 - i*0.3); fc(base); }
    leg(26, wk); leg(-10, -wk);
    bone(18, by - 1, 27, by - 10, 4);
    if (big) { for (const hx of [24, 31]) { g.beginPath(); g.moveTo(hx, by - 17); g.lineTo(hx - 3, by - 34); g.lineTo(hx + 7, by - 18); g.closePath(); fc(base); } }
    ell(32, by - 12, 11, 9.5); fc(base); ell(42, by - 8, 8, 5); fc(base);
    ell(41, by - 1 + (open ? 6 : 1), 8, 3); fc(base);
    g.fillStyle = INK; ell(31, by - 14, 3.6, 3.8); g.fill(); eye(31.5, by - 14, 1.6, '#7dff9a');
    g.fillStyle = '#fffbe8'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(40 + i*3.4, by - 4); g.lineTo(41.7 + i*3.4, by + (open ? 3 : 0)); g.lineTo(43.4 + i*3.4, by - 4); g.fill(); }
  } else if (F === 'bat') {
    top = 40; wing(4, fl, '#3a2d52', 36);
    ell(0, 0, 11, 9); fc('#5a4a7a'); ell(10, -4, 8, 7.5); fc('#ece6d2');
    for (const ex of [4, 11]) { g.beginPath(); g.moveTo(ex - 2, -9); g.lineTo(ex + 1, -18); g.lineTo(ex + 4, -9); g.closePath(); fc('#5a4a7a'); }
    g.fillStyle = INK; ell(8, -6, 2.4, 2.8); g.fill(); eye(14, -6, 1.7, '#ff4b4b');
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(11, -1); g.lineTo(12.5, open ? 5 : 2); g.lineTo(14, -1); g.fill();
    wing(-2, -fl, base, 38);
  } else if (F === 'gargoyle') { // gargouille : statue de pierre ailée, cornes, griffes
    top = 48; wing(4, fl, '#55555a', 38);
    ell(0, 2, 12, 11); fc('#8a8a86'); g.strokeStyle = 'rgba(25,22,20,.5)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-4, -4); g.lineTo(-1, 2); g.lineTo(-5, 8); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3.2;
    ell(11, -7, 9, 8.5); fc('#9a9a96');
    for (const ex of [6, 13]) { g.beginPath(); g.moveTo(ex - 2, -13); g.lineTo(ex - (ex > 8 ? -3 : 3), -25); g.lineTo(ex + 4, -13); g.closePath(); fc('#6a6a66'); }
    g.fillStyle = INK; rr(14, -4, 10, 5, 2); g.fill(); eye(11, -8, 2.2, '#ffb040'); eye(17, -8, 2, '#ffb040');
    g.fillStyle = '#fffbe8'; g.beginPath(); g.moveTo(15, -3); g.lineTo(16.4, open ? 3 : 0); g.lineTo(18, -3); g.fill();
    g.lineWidth = 2.6; g.beginPath(); g.moveTo(-3, 12); g.lineTo(-6, 20 + fl); g.moveTo(5, 12); g.lineTo(8, 20 - fl); g.stroke();
    wing(-2, -fl, '#74747a', 40);
  } else if (F === 'star') { // luciole d'astre : petite étoile rayonnante au visage rieur
    top = 44; const pu = 1 + Math.sin(now*0.01 + p.ph)*0.08; g.save(); g.scale(pu, pu);
    g.shadowColor = '#ffe070'; g.shadowBlur = 18; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r = i % 2 ? 9 : 19; g.lineTo(Math.cos(a)*r, Math.sin(a)*r); } g.closePath(); fc('#ffe070'); g.restore();
    g.fillStyle = col('#fff6c8'); ell(0, 0, 7.5, 7.5); g.fill();
    g.fillStyle = INK; ell(-2.6, -1, 1.5, 2.2); g.fill(); ell(3, -1, 1.5, 2.2); g.fill(); g.lineWidth = 1.6; g.beginPath(); g.arc(0.2, 2, 2.4, 0.2, Math.PI - 0.2); g.stroke(); g.lineWidth = 3.2;
    g.fillStyle = col('#fff0a0'); for (let i = 0; i < 4; i++) { const a = now*0.004 + i*1.57 + p.ph; ell(Math.cos(a)*26, Math.sin(a)*14, 2, 2); g.fill(); }
  } else if (F === 'squig') {
    top = 75; const hop = Math.abs(Math.sin(p.walk))*7; g.translate(0, -hop);
    for (const [x, ph] of [[-9, 0], [9, 1]]) { ell(x + (ph ? wk : -wk)*6, -3, 7, 4.5); fc('#6f9c4c'); }
    ell(0, -26, 27, 23); fc(base); g.fillStyle = col('#b7dc93'); ell(3, -18, 19, 12); g.fill();
    g.fillStyle = col('#5e8a3e'); for (const [x, y] of [[-12, -36], [-3, -42], [-18, -26]]) { ell(x, y, 3, 2.4); g.fill(); }
    const mh = open ? 11 : 5; ell(14, -22, 13, mh); g.fillStyle = col('#5a1626'); g.fill(); g.stroke();
    g.fillStyle = '#fffbe8'; g.lineWidth = 1.8; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(5 + i*5.6, -22 - mh + 1); g.lineTo(7.8 + i*5.6, -22 - mh + 8); g.lineTo(10.6 + i*5.6, -22 - mh + 1); g.closePath(); g.fill(); g.stroke(); } g.lineWidth = 3.2;
    for (const [x, y, dx] of [[-3, -47, -2], [9, -47, 2]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y - 10); g.stroke(); ell(x + dx, y - 13, 5, 5); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.fillStyle = INK; ell(x + dx + 1.4, y - 13, 2, 2.6); g.fill(); }
  } else if (F === 'ogre') {
    top = 100; g.fillStyle = INK;
    for (const [x, a] of [[-14, wk], [4, -wk]]) { g.save(); g.translate(x + 6, -22); g.rotate(a*0.5); rr(-6, 0, 13, 22, 5); fc('#5e8a3e'); g.restore(); }
    g.save(); g.rotate(-0.1); ell(0, -46, 25, 27); fc(base); g.fillStyle = col('#b7dc93'); ell(5, -40, 15, 17); g.fill(); rr(-14, -30, 28, 10, 3); fc('#6b4a2a'); g.restore();
    g.beginPath(); g.moveTo(-4, -64); g.lineTo(-22, -40); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); g.lineWidth = 10; g.strokeStyle = col('#5e8a3e'); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3.2;
    ell(18, -70, 12, 10.5); fc(base); rr(12, -64, 18, 8, 3); fc('#5e8a3e');
    g.fillStyle = '#fffbe8'; for (const tx of [15, 26]) { g.beginPath(); g.moveTo(tx, -62); g.lineTo(tx + 2, -73); g.lineTo(tx + 5, -62); g.closePath(); g.fill(); g.stroke(); }
    eye(22, -73, 2.4, '#ff3b2f'); g.lineWidth = 3; g.beginPath(); g.moveTo(15, -78); g.lineTo(28, -74); g.stroke(); g.lineWidth = 3.2;
    const hx = 26 + (open ? 8 : 0), hy = -46 - (open ? 22 : 0);
    g.beginPath(); g.moveTo(12, -62); g.lineTo(hx, hy); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); g.lineWidth = 10; g.strokeStyle = col(base); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3.2;
    g.save(); g.translate(hx, hy); g.rotate(open ? 0.9 : -0.2); rr(-3, -34, 6, 38, 3); fc('#6b4a2a'); ell(0, -38, 9, 14); fc('#7a5632'); g.fillStyle = '#c9ccd4'; for (const [sx, sy] of [[-9, -40], [9, -40], [0, -52]]) { g.beginPath(); g.moveTo(sx - 3, sy); g.lineTo(sx + (sx > 0 ? 7 : sx < 0 ? -7 : 0), sy + (sx ? 0 : -8)); g.lineTo(sx + 3, sy + 4); g.closePath(); g.fill(); g.stroke(); } g.restore();
  } else if (F === 'crow') {
    top = 40; g.save(); g.rotate(-0.15); wing(2, fl, '#1d1d2a', 34);
    g.beginPath(); g.moveTo(-10, 0); g.lineTo(-32, 5 + fl*2); g.lineTo(-30, -3); g.lineTo(-34, -6); g.lineTo(-10, -6); g.closePath(); fc('#1d1d2a');
    ell(0, 0, 14, 9); fc(base); ell(14, -7, 7.5, 6.5); fc(base);
    g.beginPath(); g.moveTo(20, -9); g.lineTo(32, open ? -5 : -4); g.lineTo(20, open ? 0 : -3); g.closePath(); fc('#e0b040');
    g.fillStyle = '#fff'; ell(16, -9, 2.4, 2.4); g.fill(); g.fillStyle = INK; ell(16.6, -9, 1.2, 1.4); g.fill();
    wing(-2, -fl, '#3a3a4e', 30);
    g.lineWidth = 2; g.beginPath(); g.moveTo(-2, 8); g.lineTo(-4, 17 + fl); g.moveTo(5, 8); g.lineTo(6, 17 - fl); g.stroke(); g.restore();
  } else if (F === 'rockcrab') {
    top = 55; for (const x of [-17, -6, 6, 17]) { const o = Math.sin(p.walk + x)*3; rr(x - 5, -11 - o, 10, 11 + o, 3); fc('#6f6c66'); }
    ell(0, -23, 25, 15); fc(base); ell(-13, -31, 10, 8); fc('#9a968f'); ell(9, -33, 9, 7); fc('#a8a49c'); ell(-2, -24, 9, 6); fc('#7a7670');
    g.strokeStyle = 'rgba(25,22,20,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, -36); g.lineTo(-9, -28); g.lineTo(-5, -22); g.moveTo(14, -30); g.lineTo(10, -22); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3.2;
    ell(28, -14 + (open ? -5 : 0), 9, 7); fc('#6f6c66'); ell(28, -14 + (open ? 5 : 0), 9, 6); fc('#6f6c66');
    eye(17, -27, 3.4, '#ff8a2a'); eye(9, -28, 2.4, '#ff8a2a');
  } else if (F === 'slab') {
    top = 85; for (const [x, o] of [[-16, wk], [3, -wk]]) { rr(x, -8 - o*3, 13, 8 + o*3, 3); fc('#6e706b'); }
    rr(-19, -66, 38, 60, 9); fc(base); g.strokeStyle = 'rgba(25,22,20,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-10, -66); g.lineTo(-13, -52); g.lineTo(-8, -46); g.moveTo(12, -20); g.lineTo(8, -12); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3.2;
    g.fillStyle = col('#6fa04a'); ell(-8, -66, 11, 5); g.fill(); ell(10, -65, 7, 4); g.fill();
    eye(-7, -46, 3.6, '#ffb040'); eye(7, -46, 3.6, '#ffb040'); g.strokeStyle = 'rgba(25,22,20,.8)'; g.beginPath(); g.moveTo(-8, -32); g.lineTo(0, -29 + (open ? 3 : 0)); g.lineTo(8, -32); g.stroke(); g.strokeStyle = INK;
    for (const sx of [-30, 30]) { g.save(); g.translate(sx, -38 + Math.sin(now*0.004 + sx)*5); g.rotate(Math.PI/4); rr(-5, -5, 10, 10, 2); fc('#9a9c96'); g.restore(); }
  } else if (F === 'sprite') {
    top = 42; const lf = (sg, a) => { g.save(); g.translate(sg*4, -8); g.rotate(sg*(-0.7 - a*0.5)); ell(sg*13, 0, 14, 6); fc('#5fae4a'); g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(sg*24, 0); g.stroke(); g.restore(); };
    lf(-1, fl); g.lineWidth = 2; g.strokeStyle = col('#6fa04a'); for (let i = 0; i < 12; i++) { const a = i/12*Math.PI*2; g.beginPath(); g.moveTo(Math.cos(a)*13, Math.sin(a)*12); g.lineTo(Math.cos(a)*17, Math.sin(a)*16); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 3.2;
    ell(0, 0, 14, 13); fc(base);
    g.fillStyle = '#fff'; ell(5, -2, 4.4, 5.2); g.fill(); g.lineWidth = 2; g.stroke(); g.fillStyle = INK; ell(6.4, -1.6, 2, 2.8); g.fill();
    g.fillStyle = col('#ff9ad0'); for (let i = 0; i < 5; i++) { const a = i/5*Math.PI*2; ell(Math.cos(a)*4, -17 + Math.sin(a)*4, 3, 3); g.fill(); } g.fillStyle = col('#ffe14a'); ell(0, -17, 2.4, 2.4); g.fill();
    lf(1, -fl);
  } else if (F === 'flame') {
    top = 62; const wv = Math.sin(now*0.012 + p.ph)*4;
    g.save(); g.shadowColor = '#ff9a3c'; g.shadowBlur = 14;
    g.beginPath(); g.moveTo(-15, -2); g.bezierCurveTo(-19, -22, -6, -30, -2 + wv, -50 - wv); g.bezierCurveTo(4, -30, 17, -24, 15, -6); g.bezierCurveTo(11, 7, -11, 7, -15, -2); g.closePath(); fc(base); g.restore();
    g.beginPath(); g.moveTo(-8, -2); g.bezierCurveTo(-10, -14, -3, -18, -1 + wv*0.5, -30); g.bezierCurveTo(3, -18, 10, -14, 8, -3); g.bezierCurveTo(5, 3, -5, 3, -8, -2); g.closePath(); g.fillStyle = col('#ffe58a'); g.fill();
    g.fillStyle = INK; ell(1, -11, 2.4, 3.6); g.fill(); ell(8, -11, 2.4, 3.6); g.fill();
    g.fillStyle = col('#ffb04a'); for (let i = 0; i < 3; i++) { const t = ((now*0.03 + i*17) % 30); ell(-10 + i*10 + wv*0.3, -40 - t, 2.2 - t*0.05, 2.2 - t*0.05); g.fill(); }
  } else if (F === 'drop') {
    top = 80; const sq = br*0.04; g.scale(1 + sq, 1 - sq);
    g.strokeStyle = 'rgba(160,220,255,.9)'; g.lineWidth = 2; ell(0, 2, 28, 5); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3.2;
    g.beginPath(); g.moveTo(0, -62); g.bezierCurveTo(8, -44, 24, -30, 24, -16); g.bezierCurveTo(24, -2, 12, 4, 0, 4); g.bezierCurveTo(-12, 4, -24, -2, -24, -16); g.bezierCurveTo(-24, -30, -8, -44, 0, -62); g.closePath(); g.fillStyle = 'rgba(90,180,255,.8)'; g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.55)'; ell(-10, -26, 4, 9); g.fill();
    g.fillStyle = INK; ell(-3, -16, 2.8, 4); g.fill(); ell(9, -16, 2.8, 4); g.fill(); g.lineWidth = 2; g.beginPath(); g.arc(3, -9, 4, 0.2, Math.PI - 0.2); g.stroke();
  } else if (F === 'gust') {
    top = 50; const a0 = now*0.006;
    for (let i = 0; i < 3; i++) { const r = 10 + i*7, s0 = a0*(i % 2 ? -1 : 1) + i*2; for (const [w, c] of [[8, INK], [5, col(base)]]) { g.beginPath(); g.arc(0, 0, r, s0, s0 + 3.6); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } }
    g.strokeStyle = INK; g.lineWidth = 3.2; g.fillStyle = '#fff'; ell(0, 0, 8, 8); g.fill(); g.stroke(); g.fillStyle = INK; ell(-2.5, -1, 1.6, 2.4); g.fill(); ell(3, -1, 1.6, 2.4); g.fill();
    for (let i = 0; i < 2; i++) { const a = now*0.004 + i*Math.PI; g.save(); g.translate(Math.cos(a)*28, Math.sin(a)*22); g.rotate(a); ell(0, 0, 6, 3); fc('#5fae4a'); g.restore(); }
  }
  g.restore();
  petBar(p, top + hov, k);
}
function drawPet(p, now){
  if (p.alpha < 0.01) return;
  drawPet0(p, now); if (p.nick && !p.dead) { const z = Math.max(0.9, 1/(K || 1)), fs = Math.round(10*z); g.save(); g.globalAlpha = p.alpha*0.95; g.font = '800 ' + fs + 'px Nunito,system-ui,sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = 'rgba(10,8,20,.85)'; g.fillStyle = '#ffe9a8'; const yy = p.y - (p.cy || 36)*(p.k || 1)*1.55 - 6; g.strokeText(p.nick, p.x, yy); g.fillText(p.nick, p.x, yy); g.restore(); }
}
function drawPet0(p, now){
  if (p.alpha < 0.01) return;
  if (droneKind(p.id)) { drawDrone(p, now); return; }
  { const cf = creatureForm(p.id); if (cf) { drawCreature(p, now, cf); return; } }
  const id = p.id, k = p.k, T = PETT[id] || 'dog', boar = T === 'boar', grz = T === 'bear', bear = boar || grz, tab = T === 'cat', cat = T === 'wolf' || tab, goat = T === 'goat', fox = T === 'fox', deer = T === 'deer';
  const baseC = PETC[id] || (deer ? '#c79a63' : grz ? '#6b4a32' : boar ? '#5a3b2a' : tab ? '#e09a48' : cat ? '#7d8590' : goat ? '#e8e2d4' : fox ? '#d9772e' : '#c98b4f');
  const col = c => p.flash > 0.02 ? mix(c, '#ffffff', Math.min(1, p.flash)) : c, dd = p.dd || 0;
  const body = col(baseC), dark = col(shade(baseC, -0.3)), light = col(shade(baseC, 0.3));
  const legH = deer ? 30 : bear ? 26 : cat ? 24 : 22, by = -(legH + (bear ? 18 : 11)), rx = bear ? 40 : cat ? 38 : 30, ry = bear ? 24 : cat ? 12 : deer ? 12 : 15;
  g.save();
  g.globalAlpha = p.alpha*0.3; g.fillStyle = '#000000'; ell(p.x, p.y + 2, (rx + 6)*k, 6*k); g.fill();
  g.globalAlpha = p.alpha;
  const elm = petRaceOf(id) === 'elem' && !p.sleep && !p.down && !dd; if (elm) g.globalAlpha = p.alpha*0.88;
  g.translate(p.x, p.y - p.jump - (elm ? 10 + Math.sin(now*0.005 + p.ph)*3 : 0)); g.scale(p.dir*k, k);
  if (dd) g.translate(0, (-by - ry - 1 + (bear ? 5 : 0))*dd); /* 20/12 : mort = couché sur le flanc : le corps tombe au sol, les pattes raides vers l'avant */
  if (p.down) g.rotate(-p.down); g.rotate(p.lean*0.3); g.scale(1 + p.sq, 1 - p.sq);
  if (p.sleep) g.translate(0, legH - 2); // couché dans la loge : pattes repliées sous le corps
  g.lineWidth = 3.2; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round';
  const wk = Math.sin(p.walk)*0.55, br = Math.sin(now*(p.sleep ? 0.0025 : 0.006) + p.ph)*(p.sleep ? 1.6 : 1);
  const leg = (x, a, far) => { if (p.sleep) return; g.save(); g.translate(x, by + 4); g.rotate(dd ? a*(1 - dd) - dd*(far ? 1.05 : 1.4) : a); const lw = grz ? 17 : goat ? 8 : 11; rr(-lw/2, 0, lw, -by - 2, goat ? 3 : 6); g.fillStyle = far ? dark : body; g.fill(); g.stroke();
    if (goat) { rr(-lw/2 - 0.5, -by - 9, lw + 1, 8, 2); g.fillStyle = far ? col('#2e2822') : col('#443b31'); g.fill(); g.stroke(); }
    if (grz) { const fy = -by - 4; ell(2, fy, 11, 5.5); g.fillStyle = far ? dark : body; g.fill(); g.stroke(); g.lineWidth = 1.3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(9 - i*0.5, fy - 4 + i*3.4); g.lineTo(15.5 - i*0.8, fy - 3 + i*3.8); g.lineTo(9 - i*0.5, fy - 0.6 + i*3.4); g.closePath(); g.fillStyle = col('#f3e6c8'); g.fill(); g.stroke(); } g.lineWidth = 3.2; }
    g.restore(); };
  leg(rx*0.55, -wk, true); leg(-rx*0.55, wk, true);
  // queue
  g.lineWidth = cat ? 5 : 7; g.strokeStyle = INK; g.beginPath();
  if (grz) { g.lineWidth = 3.2; ell(-rx - 1, by - 8, 8, 6.5); g.fillStyle = body; g.fill(); g.stroke(); }
  else if (bear) { g.lineWidth = 2.5; g.moveTo(-rx + 2, by - 6); g.bezierCurveTo(-rx - 10, by - 10, -rx - 4, by - 20, -rx - 12, by - 18); g.stroke(); }
  else if (goat) { g.lineWidth = 3.2; g.beginPath(); g.moveTo(-rx + 6, by - ry*0.3); g.lineTo(-rx - 5, by - ry - 9); g.lineTo(-rx + 11, by - ry*0.75); g.closePath(); g.fillStyle = body; g.fill(); g.stroke(); }
  else if (fox || cat) {
    const wag = Math.sin(now*0.015 + p.ph)*5; g.lineWidth = 3.2;
    g.save(); g.translate(-rx + 4, by - 4); g.rotate(-0.5 + wag*0.02); ell(-16, -6, 18, fox ? 8 : 7); g.fillStyle = body; g.fill(); g.stroke();
    if (fox) { ell(-28, -8, 7, 5.5); g.fillStyle = col('#fff4e6'); g.fill(); g.stroke(); }
    g.restore();
  }
  else {
    const wag = Math.sin(now*0.02 + p.ph)*(cat ? 4 : 8);
    g.moveTo(-rx + 4, by - 4); if (cat) g.bezierCurveTo(-rx - 26, by, -rx - 30, by - 30 + wag, -rx - 16, by - 36); else g.quadraticCurveTo(-rx - 14, by - 10, -rx - 12 + wag, by - 26);
    g.stroke(); g.strokeStyle = body; g.lineWidth = cat ? 2.5 : 4; g.stroke(); g.strokeStyle = INK;
  }
  g.lineWidth = 3.2;
  if (grz) { ell(rx*0.08, by - ry*0.3 + br*0.6, rx*0.52, ry*1.3); g.fillStyle = body; g.fill(); g.stroke(); }
  ell(0, by + br*0.6, rx, ry); g.fillStyle = body; g.fill(); g.stroke();
  if (grz) {
    g.fillStyle = 'rgba(0,0,0,.16)'; ell(-rx*0.05, by + ry*0.55 + br*0.6, rx*0.85, ry*0.38); g.fill();
    g.strokeStyle = dark; g.lineWidth = 2.4; const hcx = rx*0.08, hcy = by - ry*0.3 + br*0.6, ha = rx*0.52, hb = ry*1.3;
    for (let i = 0; i < 6; i++) { const t = -0.8 + i*0.32, x0 = hcx + ha*t, y0 = hcy - hb*Math.sqrt(1 - t*t) + 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + 3.5, y0 - 7); g.lineTo(x0 + 6.5, y0 + 1); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 3.2;
  }
  g.fillStyle = 'rgba(255,255,255,.16)'; ell(4, by - ry*0.45, rx*0.6, ry*0.3); g.fill();
  if (goat) { g.fillStyle = col('#b9ac94'); ell(-rx*0.35, by - ry*0.2 + br*0.6, rx*0.4, ry*0.55); g.fill(); }
  if (!cat && !bear) { g.fillStyle = fox ? col('#fff4e6') : light; ell(rx*0.35, by + ry*0.35, rx*0.35, ry*0.45); g.fill(); }
  if (deer) { g.fillStyle = col('#fff4e6'); for (const [sx, sy] of [[-14, -0.5], [-2, -0.2], [10, -0.6], [-8, 0.3]]) { ell(sx, by + ry*sy, 2.6, 2.2); g.fill(); } }
  if (tab) { g.lineWidth = 2.5; g.strokeStyle = dark; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i*9, by - ry + 1); g.lineTo(i*9 - 3, by - ry*0.1); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 3.2; }
  if (boar) { g.lineWidth = 2.5; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i*8, by - ry + 2); g.lineTo(i*8 - 3, by - ry - 7); g.stroke(); } g.lineWidth = 3.2; }
  leg(rx*0.62, wk, false); leg(-rx*0.5, -wk, false);
  // tête
  const hr = grz ? 21 : bear ? 18 : goat ? 16 : cat ? 13 : 14, hx = rx*0.86, hy = by - ry*0.55 - hr*0.4 + br + (p.sleep ? ry*0.75 + hr*0.25 : 0);
  if (goat) { for (const [ex, fr] of [[0.05, 1], [-0.3, 0]]) { const hx0 = hx + hr*ex, hy0 = hy - hr*0.65; g.beginPath(); g.moveTo(hx0, hy0); g.quadraticCurveTo(hx0 - hr*0.3, hy0 - hr*1.9, hx0 - hr*1.5, hy0 - hr*1.15); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.lineWidth = 5.4; g.strokeStyle = col(fr ? '#c9b88c' : '#a59670'); g.stroke(); g.lineWidth = 1.6; g.strokeStyle = col('#7a6a48'); for (const t of [0.3, 0.5, 0.7]) { const q = (a, b, c) => (1 - t)*(1 - t)*a + 2*(1 - t)*t*b + t*t*c, x = q(hx0, hx0 - hr*0.3, hx0 - hr*1.5), y = q(hy0, hy0 - hr*1.9, hy0 - hr*1.15); g.beginPath(); g.moveTo(x - 2.6, y - 2); g.lineTo(x + 2.6, y + 2); g.stroke(); } } g.strokeStyle = INK; g.lineWidth = 3.2; }
  if (grz) {
    g.beginPath(); g.moveTo(hx - hr*0.75, hy + hr*0.35); g.lineTo(hx - hr*0.55, hy + hr*1.2); g.lineTo(hx - hr*0.15, hy + hr*0.8); g.lineTo(hx + hr*0.1, hy + hr*1.1); g.lineTo(hx + hr*0.3, hy + hr*0.6); g.closePath(); g.fillStyle = dark; g.fill(); g.stroke();
    for (const ex of [-0.55, 0.35]) { ell(hx + hr*ex, hy - hr*0.8, 8.5, 8.5); g.fillStyle = body; g.fill(); g.stroke(); g.fillStyle = col('#a07a5a'); ell(hx + hr*ex + 0.5, hy - hr*0.78, 4.6, 4.6); g.fill(); }
  }
  else if (bear || cat || fox || deer) { for (const ex of [-0.55, 0.3]) { g.beginPath(); g.moveTo(hx + hr*ex - 5, hy - hr*0.6); g.lineTo(hx + hr*ex, hy - hr*1.35); g.lineTo(hx + hr*ex + 6, hy - hr*0.6); g.closePath(); g.fillStyle = body; g.fill(); g.stroke(); } }
  ell(hx, hy, hr, hr*0.92); g.fillStyle = body; g.fill(); g.stroke();
  const open = p.bite > 0.3;
  g.save(); g.translate(hx + hr*0.75, hy + hr*0.3); g.rotate(open ? 0.35 : 0);
  ell(0, 0, hr*(grz ? 0.72 : 0.62), hr*(grz ? 0.52 : 0.42)); g.fillStyle = grz ? col('#cfa87c') : cat && !tab ? dark : fox || tab ? col('#fff4e6') : light; g.fill(); g.stroke(); g.restore();
  if (goat) { g.save(); g.translate(hx + hr*0.95, hy + hr*0.32); g.rotate(open ? 0.3 : 0.05); rr(-hr*0.55, -hr*0.36, hr*1.2, hr*0.72, hr*0.3); g.fillStyle = col('#efe9da'); g.fill(); g.stroke(); g.restore(); }
  if (boar) { // groin et défenses
    g.save(); g.translate(hx + hr*1.25, hy + hr*0.3); ell(0, 0, 5, 7); g.fillStyle = col('#d98c8c'); g.fill(); g.stroke(); g.fillStyle = INK; ell(-1, -2.5, 1.2, 1.6); g.fill(); ell(-1, 2.5, 1.2, 1.6); g.fill(); g.restore();
    g.lineWidth = 2.5; g.fillStyle = '#fffbe8'; g.beginPath(); g.moveTo(hx + hr*0.8, hy + hr*0.6); g.quadraticCurveTo(hx + hr*1.2, hy + hr*0.7, hx + hr*1.1, hy + hr*0.05); g.lineTo(hx + hr*0.95, hy + hr*0.55); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 3.2;
  }
  if (goat) { g.beginPath(); g.moveTo(hx + hr*0.85, hy + hr*0.6); g.lineTo(hx + hr*1.0, hy + hr*1.95); g.lineTo(hx + hr*1.3, hy + hr*0.62); g.closePath(); g.fillStyle = col('#f4efe2'); g.fill(); g.stroke(); }
  if (open) { g.save(); g.translate(hx + hr*0.7, hy + hr*0.62); g.rotate(-0.25); ell(0, 0, hr*0.5, hr*0.22); g.fillStyle = col('#7a2230'); g.fill(); g.stroke(); g.restore(); }
  g.fillStyle = INK; ell(hx + hr*(grz ? 1.4 : goat ? 1.55 : 1.3), hy + hr*(grz ? 0.1 : goat ? 0.2 : 0.18), grz ? 5.2 : 3.4, grz ? 4 : 2.8); g.fill();
  if (p.sleep) { g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath(); g.arc(hx + hr*0.4, hy - hr*0.22, 3.4, 0.25, Math.PI - 0.25); g.stroke(); g.lineWidth = 3.2; }
  else if (goat) { g.fillStyle = '#f2d04a'; ell(hx + hr*0.4, hy - hr*0.2, 4.2, 3.4); g.fill(); g.lineWidth = 1.6; g.stroke(); g.fillStyle = INK; ell(hx + hr*0.4, hy - hr*0.2, 3.2, 1.1); g.fill(); g.lineWidth = 3.2; }
  else if (cat || fox) { g.fillStyle = '#ffd23f'; ell(hx + hr*0.38, hy - hr*0.18, 3.6, 3.2); g.fill(); g.fillStyle = INK; ell(hx + hr*0.45, hy - hr*0.18, 1.1, 2.8); g.fill(); }
  else { g.fillStyle = INK; ell(hx + hr*0.38, hy - hr*0.2, 2.5, 3); g.fill(); g.fillStyle = '#ffffff'; ell(hx + hr*0.45, hy - hr*0.3, 0.9, 0.9); g.fill(); }
  if (grz) {
    if (open) { g.fillStyle = '#fffbe8'; g.lineWidth = 1.8; for (const fx of [0.72, 1.12]) { g.beginPath(); g.moveTo(hx + hr*fx, hy + hr*0.55); g.lineTo(hx + hr*(fx + 0.1), hy + hr*0.95); g.lineTo(hx + hr*(fx + 0.22), hy + hr*0.55); g.closePath(); g.fill(); g.stroke(); } g.lineWidth = 3.2; }
    g.lineWidth = 3.6; g.beginPath(); g.moveTo(hx + hr*0.02, hy - hr*0.62); g.lineTo(hx + hr*0.72, hy - hr*0.2); g.stroke(); g.lineWidth = 3.2;
  }
  if (dd > 0.4) { const ex = hx + hr*0.42, ey = hy - hr*0.2; if (!cat && !bear && !fox && !deer && !goat) { g.fillStyle = col('#e88a9a'); ell(hx + hr*0.95, hy + hr*0.62, 3.4, 6); g.fill(); g.stroke(); } g.fillStyle = body; ell(ex, ey, 5.4, 5.2); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(ex - 3.4, ey - 3.4); g.lineTo(ex + 3.4, ey + 3.4); g.moveTo(ex + 3.4, ey - 3.4); g.lineTo(ex - 3.4, ey + 3.4); g.stroke(); g.lineWidth = 3.2; } /* yeux en croix, langue pendante */
  if (goat) { g.save(); g.translate(hx - hr*0.65, hy - hr*0.1); g.rotate(0.35 + Math.sin(now*0.012 + p.ph)*0.06); g.beginPath(); g.moveTo(0, -4); g.lineTo(-hr*1.15, 1); g.lineTo(0, 6); g.closePath(); g.fillStyle = col('#d8cdb6'); g.fill(); g.stroke(); g.restore(); }
  if (!cat && !bear && !fox && !deer && !goat) { g.save(); g.translate(hx - hr*0.35, hy - hr*0.45); g.rotate(0.5 + Math.sin(now*0.01 + p.ph)*0.08); ell(0, 8, 6, 11); g.fillStyle = dark; g.fill(); g.stroke(); g.restore(); }
  g.restore();
  if (!p.dead && p.hp < p.max && fs.length > 1) {
    const w = 36, x = p.x - w/2, y = p.y - (legH + (bear ? 18 : 11) + ry + hr*2.2)*k - 10;
    g.globalAlpha = p.alpha; rr(x, y, w, 6, 3); g.fillStyle = '#190f0a'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#5fd068'; g.fillRect(x + 1, y + 1, (w - 2)*Math.max(0, p.hp/p.max), 4); g.globalAlpha = 1;
  }
}
// ---------- pièces du personnage (ADN) ----------
// Chaque cogneur porte un ADN tiré de son nom : une variante par pièce (tête, nez, yeux, sourcils, bouche, barbe, tenue, accessoire).
// Pour remplacer une pièce par un dessin : ART['nez:2'] = { img:<Image>, x, y, w, h } (repère de la tête). Sans dessin, le code la trace.
const ART = {};
function piece(slot, v, draw){ const a = ART[slot + ':' + v]; if (a && a.img && a.img.complete && a.img.naturalWidth) g.drawImage(a.img, a.x, a.y, a.w, a.h); else draw(); }
function dnaFor(name, fem){
  const r = seeded(hash('adn:' + (name || '').toLowerCase()) % 2147483646 + 1), n = k => Math.floor(r()*k);
  return { head:n(5), nose:n(6), ear:n(3), eye:n(5), brow:n(4), mouth:n(4), bt:n(4), top:n(fem ? 3 : 4), belly:!fem && r() < 0.08, acc:r() < 0.55 ? 1 + n(5) : 0, wr:r() < 0.4, frk:r() < 0.2 };
}
const dnaOf = f => f.look.d || (f.look.d = dnaFor(f.name, f.look.fem));
// crâne rx, ry ; mâchoire x, y, rx, ry — standard, carrée, longue, grosse mâchoire, ronde
const HEADS = [[19.5,19.5,6,10,15.5,11],[19,19,6,11,17,10.5],[18,22,5,13,14,10.5],[17.5,18,6,11,18,12.5],[21,20.5,6,9,14,9.5]];
function maleHair(st){
  if (st === 1) { g.beginPath(); g.moveTo(-12,-14); for (let i = 0; i < 4; i++) { g.lineTo(-10 + i*6, -32 - (i % 2)*5); g.lineTo(-6 + i*6, -17); } g.closePath(); g.fill(); g.stroke(); }
  else if (st === 2) { g.beginPath(); g.arc(0,-1,20,Math.PI*1.02,Math.PI*1.9); g.quadraticCurveTo(0,-10,-20,-1); g.closePath(); g.fill(); g.stroke(); }
  else if (st === 3) { g.beginPath(); g.arc(0,-1,20,Math.PI*1.02,Math.PI*1.9); g.quadraticCurveTo(0,-10,-20,-1); g.closePath(); g.fill(); g.stroke(); ell(-8,-23,7,7); g.fill(); g.stroke(); }
  else if (st === 4) { for (const [x,y,r] of [[-17,-4,7],[-14,-14,8],[-5,-19,8],[5,-19,7],[-18,6,6]]) { ell(x,y,r,r); g.fill(); g.stroke(); } }
  else if (st === 5) { // crête, côtés rasés
    const hc = g.fillStyle; g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(0,-1,19.5,Math.PI*1.02,Math.PI*1.88); g.quadraticCurveTo(0,-9,-19.5,-1); g.fill(); g.fillStyle = hc;
    const a0 = Math.PI*1.02, a1 = Math.PI*1.74; g.beginPath(); g.arc(0,-1,17,a1,a0,true);
    for (let i = 0; i <= 6; i++) { const a = a0 + (a1 - a0)*i/6, r = i % 2 ? 25 : 31; g.lineTo(Math.cos(a)*r, -1 + Math.sin(a)*r); }
    g.closePath(); g.fill(); g.stroke();
  }
  else if (st === 6) { // cheveux longs attachés
    g.save(); g.translate(-20,-4); g.rotate(0.45); ell(0,13,6,14); g.fill(); g.stroke(); g.restore();
    g.beginPath(); g.arc(0,-1,20.5,Math.PI*0.98,Math.PI*1.9); g.quadraticCurveTo(2,-11,-12,-6); g.quadraticCurveTo(-17,-1,-20,4); g.closePath(); g.fill(); g.stroke();
    const hc = g.fillStyle; g.fillStyle = '#7a4a20'; ell(-20,-4,3.6,3.6); g.fill(); g.lineWidth = 2; g.stroke(); g.lineWidth = 3; g.fillStyle = hc;
  }
  else if (st === 7) { // hirsute
    g.beginPath(); for (let i = 0; i <= 12; i++) { const a = Math.PI*(0.95 + i*0.95/12), r = i % 2 ? 20 : 27; g.lineTo(Math.cos(a)*r, -1 + Math.sin(a)*r); }
    g.quadraticCurveTo(2,-9,-19,3); g.closePath(); g.fill(); g.stroke();
  }
  else { g.fillStyle = 'rgba(255,255,255,.4)'; ell(-3,-12,6,3.5); g.fill(); }
}
function beard(t, hc, jx, jy, jrx, jry){
  g.fillStyle = hc; g.lineWidth = 3;
  if (t === 1) { g.beginPath(); g.moveTo(10,16); g.quadraticCurveTo(12,31,22,19); g.quadraticCurveTo(16,21,10,16); g.closePath(); g.fill(); g.stroke(); }
  else if (t === 2) { g.lineWidth = 2.5; g.beginPath(); g.moveTo(8,10); g.quadraticCurveTo(15,4,22,8); g.quadraticCurveTo(26,11,25,16); g.quadraticCurveTo(21,11,15,11.5); g.quadraticCurveTo(10,12,6,15); g.quadraticCurveTo(5,11,8,10); g.closePath(); g.fill(); g.stroke(); }
  else if (t === 3) { g.beginPath(); g.moveTo(-10,4); g.quadraticCurveTo(-5, jy + jry + 5, jx + jrx*0.75, jy + jry - 2); g.lineWidth = 10; g.stroke(); g.strokeStyle = hc; g.lineWidth = 5.5; g.stroke(); g.strokeStyle = INK; }
  else { g.beginPath(); g.moveTo(-8,8); g.quadraticCurveTo(0,30,20,16); g.quadraticCurveTo(22,10,18,12); g.quadraticCurveTo(6,18,-8,8); g.closePath(); g.fill(); g.stroke(); }
}
let EYEC = null, BROWC = null; /* couleurs d'yeux et de sourcils du cogneur en cours de dessin (null = encre) */
function maleEyes(t, skin){
  const E = [[5,-3,3.6,4.4],[15,-3,4.6,5.2]];
  if (t === 1) { g.fillStyle = EYEC || INK; ell(5.5,-3,2.2,2.6); g.fill(); ell(15.8,-3,2.6,3); g.fill(); g.fillStyle = '#ffffff'; ell(6.2,-4,0.8,0.8); g.fill(); ell(16.6,-4.2,0.9,0.9); g.fill(); return; }
  const big = t === 4 ? 1.3 : 1, pr = t === 4 ? 0.6 : 1;
  g.lineWidth = 1.8; g.fillStyle = '#ffffff';
  for (const [x,y,rx,ry] of E) { ell(x,y,rx*big,ry*big); g.fill(); g.stroke(); }
  g.fillStyle = EYEC || INK; ell(6.4,-2.5,1.8*pr,2.2*pr); g.fill(); ell(16.8,-2.5,2.3*pr,2.6*pr); g.fill();
  if (t === 2 || t === 3) for (const [x,y,rx,ry] of E) {
    g.save(); ell(x,y,rx,ry); g.clip(); g.fillStyle = skin; g.beginPath();
    if (t === 2) { g.rect(x - rx - 1, y - ry - 1, rx*2 + 2, ry + 0.6); g.fill(); g.beginPath(); g.moveTo(x - rx, y - 0.4); g.lineTo(x + rx, y - 0.4); }
    else { const l = x < 10; g.moveTo(x - rx - 1, y - ry - 1); g.lineTo(x + rx + 1, y - ry - 1); g.lineTo(l ? x + rx + 1 : x - rx - 1, y); g.closePath(); g.fill(); g.beginPath(); g.moveTo(l ? x - rx - 1 : x + rx + 1, y - ry - 1); g.lineTo(l ? x + rx + 1 : x - rx - 1, y); }
    g.lineWidth = 2.4; g.stroke(); g.restore(); ell(x,y,rx,ry); g.lineWidth = 1.8; g.stroke();
  }
}
function brows(t){
  g.beginPath(); if (BROWC) g.strokeStyle = BROWC;
  if (t === 1) { g.lineWidth = 4.5; g.moveTo(0,-11); g.quadraticCurveTo(10,-6,21,-12); }
  else if (t === 2) { g.lineWidth = 5.5; g.moveTo(0,-11); g.quadraticCurveTo(4,-15,8,-12); g.moveTo(11,-13); g.quadraticCurveTo(16,-17,21,-12); }
  else if (t === 3) { g.lineWidth = 2.5; g.moveTo(1,-10.5); g.lineTo(8,-11); g.moveTo(11,-11.5); g.lineTo(20.5,-12.5); }
  else { g.lineWidth = 4; g.moveTo(0,-12); g.lineTo(8,-8); g.moveTo(11,-8); g.lineTo(21,-12); }
  g.stroke(); g.strokeStyle = INK;
}
function nose(t, skin, sc, x, y){
  g.save(); g.translate(x, y); g.scale(sc, sc); g.fillStyle = skin; g.lineWidth = 2.5; g.beginPath();
  if (t === 1) { ell(1,1,7,6); g.fill(); g.stroke(); g.fillStyle = 'rgba(0,0,0,.45)'; ell(2.5,3.5,1.6,1.1); g.fill(); }
  else if (t === 2) { g.moveTo(-3,-7); g.lineTo(7,2); g.quadraticCurveTo(3,5.5,-3,4); g.closePath(); g.fill(); g.stroke(); }
  else if (t === 3) { g.moveTo(-4,-8); g.quadraticCurveTo(7,-6,5,3); g.quadraticCurveTo(1,5.5,-3,3); g.closePath(); g.fill(); g.stroke(); }
  else if (t === 4) { ell(-1,0,3.5,3); g.fill(); g.stroke(); }
  else { ell(0,0,5,4.5); g.fill(); g.stroke(); }
  if (t !== 2 && t !== 3) { g.fillStyle = 'rgba(255,255,255,.35)'; ell(-1,-2,1.6,1.1); g.fill(); }
  if (t === 5) { g.rotate(-0.6); rr(-6,-1.8,12,3.6,1); g.fillStyle = '#f4ead2'; g.fill(); g.lineWidth = 1.5; g.stroke(); g.beginPath(); g.moveTo(-1.5,-1.8); g.lineTo(-1.5,1.8); g.moveTo(1.5,-1.8); g.lineTo(1.5,1.8); g.lineWidth = 0.8; g.stroke(); }
  g.restore();
}
function mouthM(t){
  if (t === 1) { g.lineWidth = 2.2; g.beginPath(); g.moveTo(9,13.5); g.quadraticCurveTo(15,14.5,21.5,10); g.stroke(); g.fillStyle = '#ffffff'; rr(15.5,12.4,3.4,3,1); g.fill(); g.lineWidth = 1.2; g.stroke(); }
  else if (t === 2) { g.lineWidth = 2.6; g.beginPath(); g.moveTo(9,15); g.quadraticCurveTo(15,9.5,21,14.5); g.stroke(); }
  else if (t === 3) { rr(9,10,12,6,2.5); g.fillStyle = '#7a2230'; g.fill(); g.lineWidth = 2; g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(10.2,10.8,3.8,2.6); g.fillRect(16.4,10.8,3.6,2.6); }
  else { rr(9,10,12,5.5,2); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 2; g.stroke(); g.beginPath(); g.moveTo(9,12.8); g.lineTo(21,12.8); g.moveTo(15,10); g.lineTo(15,15.5); g.lineWidth = 1.2; g.stroke(); }
}
function headband(c, sx, sy){
  g.save(); g.scale(sx, sy); g.fillStyle = c; g.lineWidth = 2.5;
  for (const a of [0.45,0.85]) { g.save(); g.translate(-20,-6); g.rotate(a); rr(-2.5,0,5,15,2); g.fill(); g.stroke(); g.restore(); }
  g.beginPath(); g.moveTo(-21,-10); g.quadraticCurveTo(-3,-21,13,-16); g.lineTo(15.5,-10.5); g.quadraticCurveTo(-2,-15,-20.5,-3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(-14,-12); g.quadraticCurveTo(-2,-18,10,-15); g.lineTo(10,-13.5); g.quadraticCurveTo(-2,-16,-14,-10); g.closePath(); g.fill();
  g.restore();
}
function eyePatch(x, y){
  g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 5, y - 3); g.lineTo(-18, y - 7); g.moveTo(x + 4, y - 4); g.lineTo(x + 8, y - 9); g.stroke();
  g.fillStyle = INK; ell(x, y, 5.8, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; ell(x + 1.5, y - 2, 2, 1.4); g.fill();
}
function scar(){ g.strokeStyle = 'rgba(150,40,50,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-7,-1); g.lineTo(2,9); for (const t of [0.25,0.5,0.75]) { const x = -7 + 9*t, y = -1 + 10*t; g.moveTo(x - 2.2, y + 2); g.lineTo(x + 2.2, y - 2); } g.stroke(); g.strokeStyle = INK; }
function freckles(){ g.fillStyle = 'rgba(140,70,40,.5)'; for (const [x,y] of [[6,5],[9,7],[12,5],[17,7],[20,5.5],[3,6.5]]) { ell(x,y,0.95,0.95); g.fill(); } }
function necklace(fem, col){
  const [a, b, c] = fem ? [[-12,-91],[4,-75],[14,-92]] : [[-13,-89],[3,-71],[15,-89]];
  g.strokeStyle = col('#6b4423'); g.lineWidth = 2; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], c[0], c[1]); g.stroke(); g.strokeStyle = INK;
  g.fillStyle = col('#f4ead2'); g.lineWidth = 1.5;
  for (const t of [0.25,0.5,0.75]) { const u = 1 - t, x = u*u*a[0] + 2*u*t*b[0] + t*t*c[0], y = u*u*a[1] + 2*u*t*b[1] + t*t*c[1]; g.beginPath(); g.moveTo(x - 2.4, y); g.lineTo(x, y + 7); g.lineTo(x + 2.4, y); g.closePath(); g.fill(); g.stroke(); }
}
// ---------- l'allure suit les compétences (et grandit avec leur niveau) ----------
function skillFx(f){
  const h = id => f.sk && f.sk.includes(id) ? lvOf(f, id) : 0, o = {};
  for (const id of ['hercule','arcane','gaillard','colosse','immortel','feu','givre','eclair','poison','meteore','pierre','vif','felin','vampire','phenix','pyro','bouclier','potion','bombe','rage','maitre']) o[id] = h(id);
  if (!o.bouclier && f.sk) { const sh = f.sk.find(id => isShield(id)); if (sh) o.bouclier = lvOf(f, sh) || 1; } // 16/12 : variantes de bouclier (cartes de départ, races) dessinées aussi
  try { o.laurel = f.lvl >= 20 && (f.own || st.roster.includes(f) || st.pantheon.includes(f)) && unl('neige'); } catch (_) {}
  return o;
}
// flamme vivante : hauteur qui vacille (plusieurs fréquences), pointe qui ondule, petite langue sur le côté, 3 couches de chaleur
function flamePath(x, y, w, h, t){
  const hh = h*(0.86 + 0.1*Math.sin(t*1.7) + 0.06*Math.sin(t*4.1 + 1.3)), sw = Math.sin(t)*w*0.38 + Math.sin(t*2.6 + 0.7)*w*0.16;
  const side = 0.42 + 0.12*Math.sin(t*2.2 + 2), sx = x - w*0.62 + Math.sin(t*1.9)*w*0.2;
  g.beginPath(); g.moveTo(x - w, y);
  g.quadraticCurveTo(x - w*1.1, y - hh*0.3, sx, y - hh*side);
  g.quadraticCurveTo(x - w*0.25, y - hh*side*0.72, x - w*0.32 + sw*0.4, y - hh*0.62);
  g.quadraticCurveTo(x - w*0.2 + sw*0.6, y - hh*0.86, x + sw, y - hh);
  g.quadraticCurveTo(x + w*0.55 + sw*0.3, y - hh*0.62, x + w*1.02, y - hh*0.22);
  g.quadraticCurveTo(x + w*1.05, y - 1, x + w, y);
  g.quadraticCurveTo(x, y + w*0.9, x - w, y); g.closePath();
  return hh;
}
function flame(x, y, w, h, t, inner){
  if (inner) { flamePath(x, y, w, h, t); g.fillStyle = '#ffd23f'; g.fill(); return; }
  const hh = flamePath(x, y, w, h, t), gr = g.createLinearGradient(0, y + w*0.6, 0, y - hh);
  gr.addColorStop(0, '#ffb347'); gr.addColorStop(0.45, '#ff7a2f'); gr.addColorStop(1, '#e2381a');
  g.fillStyle = gr; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
  flamePath(x, y, w*0.62, h*0.66, t + 1.1); g.fillStyle = '#ffd23f'; g.fill();
  flamePath(x, y + w*0.15, w*0.32, h*0.34, t + 2.3); g.fillStyle = '#fff6c8'; g.fill();
}
// éclair qui crépite : tracé brisé qui change de forme ~12 fois par seconde, halo + cœur blanc
function crackle(x0, y0, x1, y1, seed, wd){
  const r = seeded(seed), n = 6, pts = [[x0, y0]];
  for (let i = 1; i < n; i++) { const u = i/n; pts.push([x0 + (x1 - x0)*u + (r() - 0.5)*16, y0 + (y1 - y0)*u + (r() - 0.5)*10]); }
  pts.push([x1, y1]);
  const br = pts[2 + (r()*3 | 0)], bx = br[0] + (r() - 0.5)*30, by = br[1] + 8 + r()*14;
  for (const [lw, c, a] of [[wd*3.2, '#5fb4ff', 0.28], [wd*1.7, '#ffe66b', 0.95], [wd*0.7, '#ffffff', 1]]) {
    g.globalAlpha *= a; g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.moveTo(br[0], br[1]); g.lineTo(bx, by); g.stroke(); g.globalAlpha /= a;
  }
  g.lineJoin = 'miter'; g.strokeStyle = INK;
}
// personnage en feu : langues de flammes accrochées au corps (repère local du cogneur)
function bodyFire(now, ph, lvl, back){
  const t = now*0.014 + ph, sc = 0.8 + 0.12*Math.min(3, lvl);
  g.save(); g.globalAlpha *= back ? 0.95 : 0.88;
  const L = back ? [[-22,-8,11,40,0],[16,-6,10,34,1.4],[-26,-62,10,42,2.5],[22,-56,10,38,3.3],[-8,-108,10,40,4.4],[16,-120,8,30,5.6]]
                 : [[-8,-2,6,18,0.7],[10,-40,5,16,2.1],[-14,-74,5,18,3.9],[6,-96,4,14,5.2]];
  for (const [x, y, w, h, p] of L) flame(x, y, w, h*sc, t*1.3 + p);
  g.restore();
}
function aura(c, lv, now, ph){
  const a = (0.2 + 0.08*lv)*(0.85 + 0.15*Math.sin(now*0.004 + ph));
  const gr = g.createRadialGradient(0, -78, 10, 0, -78, 92);
  gr.addColorStop(0, c + '00'); gr.addColorStop(0.55, c + Math.round(a*255).toString(16).padStart(2, '0')); gr.addColorStop(1, c + '00');
  g.fillStyle = gr; ell(0, -78, 62, 100); g.fill();
}
function bolt(x, y, sc){
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6*sc, y + 9*sc); g.lineTo(x + 1*sc, y + 10*sc); g.lineTo(x + 7*sc, y + 21*sc);
  g.lineWidth = 5.5; g.strokeStyle = INK; g.stroke(); g.lineWidth = 2.6; g.strokeStyle = '#ffe66b'; g.stroke(); g.strokeStyle = INK;
}
// derrière le corps : auras, ailes, cape, bouclier et arme dans le dos
function fxBack(s, fx, now, col){
  const t = now*0.012 + s.ph;
  if (s.burn > 0 && now && !s.frozen) bodyFire(now, s.ph, s.burn, true);
  const el = [['immortel','#ffd34d'],['feu','#ff7a2f'],['givre','#7fd3ff'],['eclair','#ffe66b'],['poison','#9be15d']].filter(([id]) => fx[id]);
  el.slice(0, 2).forEach(([id, c], i) => aura(c, fx[id], now, s.ph + i*2));
  if (fx.phenix) {
    for (const [sx, sc] of [[-1, 1], [1, 0.65]]) {
      g.save(); g.translate(sx < 0 ? -6 : 10, -96); g.scale(sx*sc, sc); g.rotate(-0.15 + Math.sin(now*0.005 + s.ph)*0.06);
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(26, -58, 64, -52);
      for (let i = 0; i < 5; i++) { const x = 64 - i*12, y = -52 + i*14; g.quadraticCurveTo(x + 4, y + 12, x - 8, y + 12); }
      g.quadraticCurveTo(10, 24, 0, 0); g.closePath();
      const gr = g.createLinearGradient(0, 0, 60, -50); gr.addColorStop(0, '#ff7a2f'); gr.addColorStop(1, '#ffd23f');
      g.fillStyle = gr; g.globalAlpha *= 0.9; g.fill(); g.lineWidth = 2.5; g.stroke(); g.globalAlpha /= 0.9; g.restore();
    }
  }
  if (fx.vampire) {
    g.beginPath(); g.moveTo(-6,-104); g.quadraticCurveTo(-40,-86,-44 - Math.sin(t*0.4)*3,-10); g.lineTo(-30,-16); g.lineTo(-20,-8); g.lineTo(-12,-18); g.quadraticCurveTo(-16,-60,10,-100); g.closePath();
    g.fillStyle = col('#5a1020'); g.fill(); g.lineWidth = 3; g.stroke();
    g.fillStyle = col('#a3243b'); g.beginPath(); g.moveTo(-8,-98); g.quadraticCurveTo(-30,-80,-34,-22); g.lineTo(-26,-24); g.quadraticCurveTo(-22,-64,-2,-98); g.closePath(); g.fill();
  }
  if (false && fx.maitre) { /* l'épée dans le dos n'est dessinée que si le cogneur porte une arme : sans arme, le passif n'a aucun effet */
    g.save(); g.translate(-20,-58); g.rotate(-0.42);
    rr(-3,-66,6,60,2); g.fillStyle = col('#d8dde6'); g.fill(); g.lineWidth = 2.5; g.stroke();
    rr(-9,-72,18,5,2); g.fillStyle = col('#c79a3a'); g.fill(); g.stroke(); rr(-2.5,-86,5,14,2); g.fillStyle = col('#6b4423'); g.fill(); g.stroke(); ell(0,-88,3.5,3.5); g.fillStyle = col('#c79a3a'); g.fill(); g.stroke();
    g.restore();
  }
  if (fx.feu) for (const [x, h, p] of [[-40,20,0],[-27,26,1.7],[27,24,3.1],[40,19,4.4]]) flame(x, -3, 6 + fx.feu, h + 7*fx.feu, t + p);
}
/* bouclier tendu devant soi, vu presque de profil : un disque aplati, bord métallique et ombon sur la face tournée vers l'adversaire */
function drawShieldSide(g){ g.save(); g.translate(13, -5); ell(0,0,7.5,18); g.fillStyle = '#8a5a2b'; g.fill(); g.lineWidth = 3; g.stroke();
  g.strokeStyle = '#b8bec6'; g.lineWidth = 3; ell(1.5,0,4.8,14.5); g.stroke(); g.strokeStyle = INK;
  ell(4.2,0,3,5); g.fillStyle = '#b8bec6'; g.fill(); g.lineWidth = 2; g.stroke(); g.lineWidth = 3; g.restore(); }
function drawShield(g, x, y, r){ ell(x,y,r,r); g.fillStyle = '#8a5a2b'; g.fill(); g.lineWidth = 3; g.stroke();
  g.strokeStyle = '#b8bec6'; g.lineWidth = 3.5; ell(x,y,r*0.78,r*0.78); g.stroke(); g.strokeStyle = INK;
  ell(x,y,r*0.28,r*0.28); g.fillStyle = '#b8bec6'; g.fill(); g.lineWidth = 2; g.stroke(); g.lineWidth = 3; }
// devant le corps : givre au sol, éclairs, bulles toxiques, météore en orbite
function fxFront(s, fx, now, calm){
  const t = now*0.012 + s.ph;
  if (fx.bouclier) { if (s.shDrawn && s.shM) { g.save(); g.setTransform(s.shM); drawShieldSide(g); g.restore(); } else drawShield(g, -24, -66, 18); } // repli : si le personnage n'a pas de bras dessiné, le bouclier est tenu devant (sinon il est à la main arrière, voir arm())
  if (fx.givre) {
    for (const [x, h, w] of [[-30,16,6],[-20,10,4.5],[26,18,6],[36,11,4.5]]) { g.beginPath(); g.moveTo(x - w, 2); g.lineTo(x, 2 - h - 4*fx.givre); g.lineTo(x + w, 2); g.closePath(); g.fillStyle = '#bfeaff'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - w*0.2, 0); g.lineTo(x, 2 - h - 4*fx.givre + 4); g.lineTo(x + w*0.35, 0); g.closePath(); g.fill(); }
    g.strokeStyle = '#e6f7ff'; g.lineWidth = 1.8;
    for (const [x, y, p] of [[-40,-120,0],[42,-90,2],[-34,-60,4],[36,-140,5.2]]) { const tw = Math.max(0, Math.sin(t*0.6 + p)), r = 2.5 + 3.5*tw; g.globalAlpha *= 0.4 + 0.6*tw;
      g.beginPath(); for (let i = 0; i < 3; i++) { const an = i*Math.PI/3 + t*0.05; g.moveTo(x - Math.cos(an)*r, y - Math.sin(an)*r); g.lineTo(x + Math.cos(an)*r, y + Math.sin(an)*r); } g.stroke(); g.globalAlpha /= 0.4 + 0.6*tw; }
    g.strokeStyle = INK;
  }
  if (fx.eclair) { if (!now || reduce || calm) { bolt(-42, -150, 0.9 + 0.15*fx.eclair); bolt(40, -128, 0.7 + 0.15*fx.eclair); }
    else { const fr = Math.floor(now/80 + s.ph*7), on = fr % 5 !== 0, w = 1.6 + 0.35*fx.eclair;
      if (on) { crackle(-40, -152, -30 + Math.sin(fr)*6, -112, fr*31 + 7, w); crackle(42, -130, 34, -96 + Math.cos(fr)*6, fr*17 + 3, w*0.85); }
      if (fr % 3 === 0) crackle(-26, -20, 24, -34 + (fr % 7)*3, fr*13 + 1, w*0.6); } }
  if (fx.poison) for (let i = 0; i < 2 + fx.poison; i++) {
    const u = ((now*0.0005 + i*0.37 + s.ph*0.1) % 1), x = (i % 2 ? 38 : -36) + Math.sin(u*9 + i)*4, y = -10 - u*120, r = 3 + (i % 3);
    g.globalAlpha *= 1 - u*0.7; ell(x, y, r, r); g.fillStyle = '#9be15d'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke(); g.globalAlpha /= 1 - u*0.7;
  }
  if (fx.meteore) {
    const a = now*0.0025 + s.ph, x = Math.cos(a)*44, y = -150 + Math.sin(a)*10;
    flame(x - 4, y + 3, 6, 18, t, false); ell(x, y, 7, 6.5); g.fillStyle = '#7a4a2a'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
    g.fillStyle = 'rgba(0,0,0,.3)'; ell(x - 2, y + 1, 2, 1.6); g.fill(); ell(x + 2.5, y - 2, 1.4, 1.2); g.fill();
  }
}
function stone(x, y, r, c){
  g.fillStyle = c; g.lineWidth = 2; g.strokeStyle = INK; g.beginPath();
  for (let i = 0; i < 6; i++) { const a = i*Math.PI/3 + 0.3, q = r*(i % 2 ? 0.78 : 1); g.lineTo(x + Math.cos(a)*q, y + Math.sin(a)*q); }
  g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - r*0.4, y - r*0.3); g.lineTo(x + r*0.2, y - r*0.5); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3;
}
function headFx(fx, L){
  if (fx.laurel) {
    // couronne de lauriers : feuilles dorées le long du bandeau (de l'arrière du crâne vers le front)
    g.save(); g.lineWidth = 1.5; g.strokeStyle = INK;
    const P = t => [(1-t)*(1-t)*-22 + 2*(1-t)*t*-3 + t*t*14, (1-t)*(1-t)*-9 + 2*(1-t)*t*-25 + t*t*-17];
    for (let i = 0; i < 8; i++) {
      const t = i/7, [x, y] = P(t), [x2, y2] = P(Math.min(1, t + 0.05)), a = Math.atan2(y2 - y, x2 - x);
      for (const sd of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(a + sd*0.65); ell(3.6, 0, 4.4, 2.2); g.fillStyle = sd > 0 ? '#e8c35a' : '#f6d977'; g.fill(); g.stroke(); g.restore(); }
    }
    g.restore();
  }
  if (fx.pierre) { stone(-7, 7, 3.5 + fx.pierre*0.7, '#9a9387'); if (fx.pierre > 2) stone(2, -14, 3.5, '#8a847a'); }
  if (fx.felin) { g.strokeStyle = 'rgba(40,20,20,.75)'; g.lineWidth = 2.2; g.beginPath(); for (const y of [3,7,11]) { g.moveTo(-2, y - 1); g.lineTo(6, y); } g.stroke(); g.strokeStyle = INK; }
  if (fx.rage) { g.strokeStyle = '#e23b3b'; g.lineWidth = 2.4; const cx = -7, cy = -12; for (let i = 0; i < 4; i++) { const a = i*Math.PI/2; g.beginPath(); g.arc(cx + Math.cos(a + Math.PI/4)*4.5, cy + Math.sin(a + Math.PI/4)*4.5, 2.6, a + Math.PI*0.75, a + Math.PI*1.75); g.stroke(); } g.strokeStyle = INK; }
}
function maleHead(L, D, s, col, skin, skinD, zapOn){
  EYEC = L.eye || null; BROWC = L.brow || null;
  const [cx, cy, jx, jy, jrx, jry] = HEADS[D.head] || HEADS[0], sq = D.head === 1, ex = -cx*0.67;
  const jaw = () => sq ? rr(jx - jrx, jy - jry, jrx*2, jry*2, 9) : ell(jx, jy, jrx, jry);
  g.fillStyle = skinD; g.lineWidth = 3;
  piece('oreille', D.ear, () => {
    if (D.ear === 1) { ell(ex - 1, 2, 7, 9); g.fill(); g.stroke(); g.lineWidth = 1.8; g.beginPath(); g.arc(ex - 1, 2, 3.5, Math.PI*0.6, Math.PI*1.5); g.stroke(); }
    else if (D.ear === 2) { for (const [x, y, r] of [[ex - 1, -2, 4.5], [ex - 3, 3, 4.5], [ex, 7, 4]]) { ell(x, y, r, r); g.fill(); g.stroke(); } }
    else { ell(ex, 2, 5, 6.5); g.fill(); g.stroke(); }
  });
  g.lineWidth = 6.5; ell(0,0,cx,cy); g.stroke(); jaw(); g.stroke();
  g.fillStyle = skin; ell(0,0,cx,cy); g.fill(); jaw(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.13)'; ell(-cx*0.46,4,8,cy*0.66); g.fill();
  g.fillStyle = 'rgba(255,255,255,.13)'; ell(13,1,6,4.5); g.fill();
  if (D.frk) freckles();
  g.save(); g.scale(cx/19.5, cy/19.5); g.lineWidth = 3; g.fillStyle = col(L.hair);
  piece('cheveux', L.style, () => maleHair(L.style));
  g.restore();
  if (D.acc === 1) headband(col(L.band || L.cloth), cx/19.5, cy/19.5);
  if (!L.beard) { g.fillStyle = 'rgba(40,20,10,.16)'; ell(jx + 3, jy + 3, jrx - 2.5, jry*0.6); g.fill(); }
  else if (D.bt !== 2) piece('barbe', D.bt, () => beard(D.bt, col(L.hair), jx, jy, jrx, jry));
  const hurt = s.flash > 0.3 || Math.abs(s.down) > 0.5 || zapOn;
  if (hurt) { g.lineWidth = 2.5; for (const [x,w] of [[5,3],[15,4]]) { g.beginPath(); g.moveTo(x - w,-6); g.lineTo(x + w,-3); g.lineTo(x - w,0); g.stroke(); } }
  else piece('yeux', D.eye, () => maleEyes(D.eye, skin));
  if (D.acc === 2) eyePatch(15, -3);
  piece('sourcils', D.brow, () => brows(D.brow));
  if (s.cheer) { g.lineWidth = 2.5; g.beginPath(); g.moveTo(8,10); g.quadraticCurveTo(14,22,21,10); g.closePath(); g.fillStyle = '#7a2230'; g.fill(); g.stroke(); }
  else piece('bouche', D.mouth, () => mouthM(D.mouth));
  if (L.beard && D.bt === 2) piece('barbe', 2, () => beard(2, col(L.hair), jx, jy, jrx, jry));
  piece('nez', D.nose, () => nose(D.nose, skin, 1, 22, 3));
  if (D.acc === 3) scar();
  if (D.acc === 4) { g.lineWidth = 2; g.strokeStyle = col('#f2c14e'); g.beginPath(); g.arc(ex + 1, 9, 2.8, 0, Math.PI*2); g.stroke(); g.strokeStyle = INK; }
}
function femHead(L, D, s, col, skin, skinD, zapOn){
  EYEC = L.eye || null; BROWC = L.brow || null;
  const hair = col(L.hair), hairD = col(shade(L.hair, -0.25)), st = L.style;
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK;
  // cheveux de derrière
  g.lineWidth = 3; g.fillStyle = hairD; g.beginPath();
  if (st === 0) { g.moveTo(4,-21); g.bezierCurveTo(-26,-27,-35,-4,-31,20); g.bezierCurveTo(-29,36,-25,48,-13,51); g.quadraticCurveTo(-5,40,-8,22); g.lineTo(-2,6); g.closePath(); g.fill(); g.stroke(); }
  else if (st === 1) { g.moveTo(-13,-19); g.bezierCurveTo(-42,-24,-48,6,-37,36); g.quadraticCurveTo(-35,16,-25,5); g.quadraticCurveTo(-20,-3,-13,-6); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-24,-12); g.quadraticCurveTo(-38,2,-36,26); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; }
  else if (st === 2) { ell(-9,-21,11,10); g.fill(); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.6; g.beginPath(); g.arc(-9,-21,6,Math.PI*1.1,Math.PI*1.9); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; }
  else if (st === 4) { g.moveTo(-6,-20); g.bezierCurveTo(-26,-42,-48,-22,-41,8); g.bezierCurveTo(-39,20,-31,30,-27,37); g.quadraticCurveTo(-31,14,-22,-1); g.quadraticCurveTo(-16,-9,-8,-9); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = col(L.cloth); ell(-20,-18,4,4.5); g.fill(); g.lineWidth = 2; g.stroke(); g.lineWidth = 3; g.fillStyle = hairD; }
  else if (st === 5) { g.moveTo(4,-21); g.bezierCurveTo(-22,-27,-31,-6,-27,8); g.lineTo(-12,8); g.closePath(); g.fill(); g.stroke();
    for (let i = 4; i >= 0; i--) { ell(-22 - i*0.8, 8 + i*8, 6.5 - i*0.5, 5.5); g.fill(); g.stroke(); }
    g.fillStyle = col(L.cloth); ell(-25.5,47,3.5,2.6); g.fill(); g.lineWidth = 2; g.stroke(); g.lineWidth = 3; g.fillStyle = hairD; }
  else { g.moveTo(4,-21); g.bezierCurveTo(-24,-27,-33,-4,-29,14); g.quadraticCurveTo(-27,25,-14,25); g.quadraticCurveTo(-3,24,0,12); g.closePath(); g.fill(); g.stroke(); }
  // visage : plus rond, mâchoire douce
  g.lineWidth = 6.5; ell(0,0,19,19); g.stroke(); ell(6,8,13.5,10); g.stroke();
  g.fillStyle = skin; ell(0,0,19,19); g.fill(); ell(6,8,13.5,10); g.fill();
  g.fillStyle = 'rgba(0,0,0,.1)'; ell(-9,4,8,12); g.fill();
  g.fillStyle = 'rgba(255,255,255,.13)'; ell(13,2,6,4.5); g.fill();
  if (D.frk) freckles();
  // cheveux de devant, avec une frange en mèches
  g.lineWidth = 3; g.fillStyle = hair; g.beginPath();
  g.moveTo(-20,6); g.arc(0,-1,21.5,Math.PI*0.97,Math.PI*1.86);
  g.quadraticCurveTo(17,-5,12,-11); g.quadraticCurveTo(7,-6,1,-12); g.quadraticCurveTo(-6,-6,-11,-6); g.quadraticCurveTo(-14,0,-13,8); g.closePath(); g.fill(); g.stroke();
  if (st === 0 || st === 3) { g.beginPath(); g.moveTo(-15,-4); g.quadraticCurveTo(-21,14,-12,st ? 22 : 30); g.quadraticCurveTo(-8,12,-9,-2); g.closePath(); g.fill(); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2.5; g.beginPath(); g.arc(-1,-1,16,Math.PI*1.2,Math.PI*1.45); g.stroke(); g.strokeStyle = INK;
  if (st === 1) { g.fillStyle = col(L.cloth); ell(-21,-11,4,5); g.fill(); g.lineWidth = 2; g.stroke(); }
  if (st === 2) { g.fillStyle = col(L.cloth); g.save(); g.translate(-12,-14); g.rotate(-0.5); rr(-6,-2,12,4.5,2); g.fill(); g.lineWidth = 2; g.stroke(); g.restore(); }
  if (D.acc === 1) headband(col(L.band || L.cloth), 1.05, 1.05);
  // boucle d'oreille
  g.lineWidth = 2; g.strokeStyle = col('#f2c14e'); g.beginPath(); g.arc(-11,14,2.8,0,Math.PI*2); g.stroke(); g.strokeStyle = INK;
  // yeux
  const hurt = s.flash > 0.3 || Math.abs(s.down) > 0.5 || zapOn;
  if (hurt) { g.lineWidth = 2.5; for (const [x,w] of [[5,3],[15.5,4]]) { g.beginPath(); g.moveTo(x - w,-5); g.lineTo(x + w,-2); g.lineTo(x - w,1); g.stroke(); } }
  else {
    g.lineWidth = 1.6; g.fillStyle = '#ffffff';
    ell(5,-2,3.9,4.8); g.fill(); g.stroke(); ell(15.5,-2,4.9,5.6); g.fill(); g.stroke();
    g.fillStyle = EYEC || INK; ell(6.4,-1.4,2.3,2.9); g.fill(); ell(17.2,-1.4,2.8,3.3); g.fill();
    g.fillStyle = '#ffffff'; ell(7.2,-2.6,0.9,0.9); g.fill(); ell(18.2,-2.8,1.1,1.1); g.fill();
    if (BROWC) g.strokeStyle = BROWC; g.lineWidth = 2.6; g.beginPath(); g.moveTo(1,-4.5); g.quadraticCurveTo(5,-9,8.8,-5); g.moveTo(10.5,-5); g.quadraticCurveTo(15.5,-10.5,20.6,-5.2); g.stroke(); g.strokeStyle = INK;
    g.lineWidth = 2; g.beginPath(); g.moveTo(20.4,-5.4); g.lineTo(23.3,-7.8); g.moveTo(19,-7.4); g.lineTo(21.2,-10.4); g.moveTo(1.3,-4.6); g.lineTo(-1.2,-6.8); g.stroke();
  }
  if (D.acc === 2) eyePatch(15.5, -2);
  // sourcils fins et levés
  g.lineWidth = 2.2; g.beginPath(); g.moveTo(1.5,-11); g.quadraticCurveTo(5,-13.5,8.5,-11.5); g.moveTo(11.5,-12.5); g.quadraticCurveTo(16.5,-16,21,-12.5); g.stroke();
  // nez, joues, bouche
  piece('nez', D.nose, () => nose(D.nose === 1 || D.nose === 5 ? 0 : D.nose, skin, 0.72, 21.6, 3.5));
  g.fillStyle = 'rgba(255,100,120,.35)'; ell(18,7.5,4.2,2.4); g.fill(); ell(2,6.5,3.2,2); g.fill();
  if (s.cheer) { g.beginPath(); g.moveTo(9.5,9.5); g.quadraticCurveTo(16,20,22.5,9); g.closePath(); g.fillStyle = '#7a2230'; g.fill(); g.lineWidth = 2; g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(11,9.6,10,2); }
  else piece('bouche', D.mouth % 3, () => {
    const m = D.mouth % 3;
    if (m === 1) { g.beginPath(); g.moveTo(10,11); g.quadraticCurveTo(16,10,22.5,7.5); g.quadraticCurveTo(18,15,10,11); g.closePath(); g.fillStyle = col('#e2557a'); g.fill(); g.lineWidth = 1.8; g.stroke(); }
    else if (m === 2) { g.beginPath(); g.moveTo(9.8,9.5); g.quadraticCurveTo(16,9,22.4,8.3); g.quadraticCurveTo(18,18,9.8,9.5); g.closePath(); g.fillStyle = '#7a2230'; g.fill(); g.fillStyle = '#ffffff'; g.fillRect(11,9.3,10.5,2.2); g.lineWidth = 1.8; g.stroke(); }
    else { g.beginPath(); g.moveTo(9.8,10.2); g.quadraticCurveTo(16,7.6,22.4,8.6); g.quadraticCurveTo(18,17,9.8,10.2); g.closePath(); g.fillStyle = col('#e2557a'); g.fill(); g.lineWidth = 1.8; g.stroke();
      g.lineWidth = 1.2; g.beginPath(); g.moveTo(11.5,10.8); g.quadraticCurveTo(16,11.4,21,9.6); g.stroke(); }
  });
  if (D.acc === 3) scar();
}


/* 16/12 : ARME IMPRÉGNÉE d'un élément (Forge des sorts) : l'effet se voit sur l'arme — flammes, éclairs, givre, gouttes de poison — le long de la lame (repère de l'arme : poignée vers y≈29, pointe vers y≈−35) */
let WELY = 52, WELS = 1.15;
function weaponElemOld(e, t, ph){ if (!e || !ELEM[e]) return; const T = t*0.012 + ph, c = ELEM[e].c; g.save(); g.lineCap = 'round'; g.translate(0, WELY); g.rotate(Math.PI); g.scale(1, WELS); /* repère de l'arme : la lame part de la poignée (y≈29) vers les y croissants */
  if (e === 'feu') { /* lame chauffée au rouge : halo braise, gaine de flamme qui ondule, cœur blanc-jaune, braises qui s'échappent */
    const fl = 0.85 + 0.15*Math.sin(T*3.1) + 0.08*Math.sin(T*7.3);
    g.globalAlpha = 0.32*fl; g.fillStyle = '#ff4a1c'; g.shadowColor = '#ff5a1a'; g.shadowBlur = 14; ell(0, -6, 7.5, 28); g.fill();
    const gr = g.createLinearGradient(0, 22, 0, -36); gr.addColorStop(0, '#ff3a14'); gr.addColorStop(0.55, '#ff8a26'); gr.addColorStop(1, '#ffd24a');
    g.shadowBlur = 8; g.globalAlpha = 0.62*fl; g.fillStyle = gr; g.beginPath(); const N = 9;
    for (let n = 0; n <= N; n++) { const y = 20 - n*6.2, w = 4.6*(1 - n/(N + 3)) + 1.3*Math.sin(T*2.6 + n*1.7); g.lineTo(-w, y); }
    g.lineTo(0, -40 - 3*Math.sin(T*3.3)); for (let n = N; n >= 0; n--) { const y = 20 - n*6.2, w = 4.6*(1 - n/(N + 3)) + 1.3*Math.sin(T*2.9 + n*1.3 + 2); g.lineTo(w, y); } g.closePath(); g.fill();
    g.shadowBlur = 0; g.globalAlpha = 0.55*fl; g.fillStyle = '#fff1b8'; ell(0, -8, 1.6, 22); g.fill();
    for (let k = 0; k < 5; k++) { const u = (T*0.28 + k*0.2) % 1, y = 18 - k*12 - u*10, x = Math.sin(k*2.3 + T*0.9)*3 + (k % 2 ? 1 : -1)*u*9; g.globalAlpha = (1 - u)*0.95; g.fillStyle = u < 0.4 ? '#ffe08a' : '#ff7a2f'; ell(x, y, 1.8*(1 - u*0.5), 1.8*(1 - u*0.5)); g.fill(); } }
  else if (e === 'eclair') { g.strokeStyle = c; g.shadowColor = c; g.shadowBlur = 8; g.lineWidth = 1.8; for (let k = 0; k < 2; k++) { const s0 = Math.floor(T*6 + k*3); const R = n => { const v = Math.sin((s0 + n)*12.9898 + k*78.2)*43758.5; return v - Math.floor(v); }; g.globalAlpha = 0.65 + 0.35*R(9); g.beginPath(); let y = 18 - k*6; g.moveTo((R(0) - 0.5)*10, y); for (let n = 1; n < 6; n++) { y -= 9; g.lineTo((R(n) - 0.5)*14, y); } g.stroke(); } }
  else if (e === 'givre') { g.globalAlpha = 0.45 + 0.15*Math.sin(T); g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 10; ell(0, -6, 6, 26); g.fill(); g.globalAlpha = 0.95; g.shadowBlur = 0; g.fillStyle = '#e9f8ff'; for (const [x, y, p] of [[-4, 10, 0], [4, -8, 2], [-3, -24, 4]]) { const r = 2 + Math.sin(T*1.5 + p); g.save(); g.translate(x, y); g.rotate(T*0.5 + p); g.fillRect(-r, -0.6, r*2, 1.2); g.fillRect(-0.6, -r, 1.2, r*2); g.restore(); } }
  else if (e === 'poison') { g.globalAlpha = 0.35; g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 8; ell(0, -6, 5, 24); g.fill(); g.shadowBlur = 0; g.globalAlpha = 0.9; for (let k = 0; k < 3; k++) { const u = ((T*0.35 + k/3) % 1), y = -26 + k*16 + u*14; g.fillStyle = c; ell(Math.sin(k*2.1)*4, y, 2.2*(1 - u*0.4), 2.8*(1 - u*0.4)); g.fill(); } }
  g.restore(); }

/* 19/12 : l'élément d'une arme enchantée couvre TOUTE l'arme (lame, hampe, bâton…) : la silhouette de l'arme est redessinée hors écran, teintée de l'élément (source-in), puis posée avec un halo ; le niveau (rang 1-3) renforce l'intensité (opacité, halo, particules). */
let WEC = null, WEG = null; const WEB = new Map(), WES = 1.2, WESZ = 560;
function weaponElem(e, t, ph, id, col, lv){
  if (!e || !ELEM[e]) return; if (!id || typeof drawWeapon !== 'function') { weaponElemOld(e, t, ph); return; }
  const g0 = g; try {
    if (!WEC) { WEC = document.createElement('canvas'); WEC.width = WEC.height = WESZ; WEG = WEC.getContext('2d'); }
    const T = t*0.012 + ph, c = ELEM[e].c, L = Math.max(1, Math.min(3, lv || 1)), I = (L - 1)/2, H = WESZ/2;
    WEG.setTransform(1, 0, 0, 1, 0, 0); WEG.globalCompositeOperation = 'source-over'; WEG.clearRect(0, 0, WESZ, WESZ); WEG.globalAlpha = 1; WEG.shadowBlur = 0;
    g = WEG; g.save(); g.translate(H, H); g.scale(WES, WES); WZON = true; try { drawWeapon(id, col || (x => x)); } finally { WZON = false; } g.restore();
    /* boîte englobante de l'arme (calculée une fois par arme) */
    let B = WEB.get(id); if (!B) { const d = WEG.getImageData(0, 0, WESZ, WESZ).data; let x0 = WESZ, x1 = 0, y0 = WESZ, y1 = 0; for (let y = 0; y < WESZ; y += 2) for (let x = 0; x < WESZ; x += 2) if (d[(y*WESZ + x)*4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } B = { x0:(x0 - H)/WES, x1:(x1 - H)/WES, y0:(y0 - H)/WES, y1:(y1 - H)/WES }; WEB.set(id, B); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in';
    const gr = g.createLinearGradient(0, H + B.y0*WES, 0, H + B.y1*WES), mv = (T*0.18) % 1;
    if (e === 'feu') { gr.addColorStop(0, '#ffe58a'); gr.addColorStop(0.45, '#ff8a26'); gr.addColorStop(1, '#e32a10'); }
    else if (e === 'givre') { gr.addColorStop(0, '#f4fdff'); gr.addColorStop(0.5, '#9fe0ff'); gr.addColorStop(1, '#4aa8e8'); }
    else if (e === 'eclair') { gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.5, '#ffe66b'); gr.addColorStop(1, '#ffc21a'); }
    else { gr.addColorStop(0, '#d6ff9a'); gr.addColorStop(0.5, '#8fe03a'); gr.addColorStop(1, '#3f9a1a'); }
    g.fillStyle = gr; g.fillRect(0, 0, WESZ, WESZ);
    g.globalCompositeOperation = 'source-atop';
    const spanY = (B.y1 - B.y0) || 1, px = (x, y) => [H + x*WES, H + y*WES];
    if (e === 'feu') { g.globalAlpha = 0.5; for (let k = 0; k < 5; k++) { const y = B.y0 + ((k/5 + T*0.22) % 1)*spanY, [X, Y] = px(0, y); g.fillStyle = '#fff3b0'; g.beginPath(); g.ellipse(X, Y, 40, 5 + 3*Math.sin(T*3 + k), 0, 0, 6.3); g.fill(); } }
    else if (e === 'givre') { g.globalAlpha = 0.9; g.fillStyle = '#ffffff'; for (let k = 0; k < 7; k++) { const u = (k*0.137 + 0.05*Math.sin(T*0.6 + k)) % 1, [X, Y] = px((k % 3 - 1)*3, B.y0 + u*spanY), r = (1.2 + ((T*0.8 + k) % 2 < 1 ? 1.4 : 0.4))*WES; g.beginPath(); g.arc(X, Y, r, 0, 6.3); g.fill(); } }
    else if (e === 'eclair') { g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.globalAlpha = 0.95; const s0 = Math.floor(T*5); for (let k = 0; k < 2 + L; k++) { g.beginPath(); let y = B.y0, [X, Y] = px(0, y); g.moveTo(X, Y); for (let n = 1; n <= 6; n++) { const r = Math.sin((s0 + n*3 + k*7)*12.9898)*43758.5453; y = B.y0 + spanY*n/6; [X, Y] = px(((r - Math.floor(r)) - 0.5)*10, y); g.lineTo(X, Y); } g.stroke(); } }
    else { g.globalAlpha = 0.55; g.fillStyle = '#d9ff8a'; for (let k = 0; k < 5; k++) { const u = ((T*0.2 + k/5) % 1), [X, Y] = px(Math.sin(k*2.1 + T*0.5)*3, B.y1 - u*spanY); g.beginPath(); g.arc(X, Y, (1.6 + (k % 3))*WES*(0.6 + u*0.6), 0, 6.3); g.fill(); } }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g = g0;
    /* pose sur l'écran : halo (plus fort avec le niveau) puis l'arme teintée */
    const fl = e === 'feu' ? 0.85 + 0.15*Math.sin(T*3.1) + 0.08*Math.sin(T*7.3) : e === 'eclair' ? (Math.sin(T*11) > 0.6 ? 1.15 : 0.9) : 0.9 + 0.1*Math.sin(T*1.6);
    g.save(); g.shadowColor = c; g.shadowBlur = (3 + 6*I)*fl; g.globalAlpha = Math.min(1, (0.28 + 0.5*I)*fl); g.drawImage(WEC, -H/WES, -H/WES, WESZ/WES, WESZ/WES);
    g.shadowBlur = 0; g.globalAlpha = 0.1 + 0.2*I; g.drawImage(WEC, -H/WES, -H/WES, WESZ/WES, WESZ/WES);
    /* particules autour de l'arme (nombre selon le niveau) */
    const nP = 2 + 3*L; g.shadowBlur = 0;
    for (let k = 0; k < nP; k++) { const u = (T*0.25 + k/nP) % 1, ry = Math.sin(k*127.1)*43758.5453, rx = Math.sin(k*311.7)*12543.1, fy = ry - Math.floor(ry), fx = rx - Math.floor(rx);
      const x = B.x0 + fx*((B.x1 - B.x0) || 1) + (e === 'feu' ? Math.sin(k + T*0.9)*2 : 0), y = B.y0 + fy*spanY - (e === 'feu' ? u*10 : e === 'poison' ? u*8 : 0);
      g.globalAlpha = (1 - u)*0.9; g.fillStyle = e === 'feu' ? (u < 0.4 ? '#ffe08a' : '#ff7a2f') : e === 'givre' ? '#ffffff' : e === 'eclair' ? '#fffbd0' : '#c8ff7a';
      g.beginPath(); g.arc(x, y, (e === 'givre' ? 1.3 : 1.8)*(1 - u*0.5), 0, 6.3); g.fill(); }
    g.restore();
  } catch (_) { g = g0; try { weaponElemOld(e, t, ph); } catch (__) {} }
}

/* 30/12 : VIGNETTES D'ARMES DESSINÉES — l'arme est dessinée hors écran avec le même dessin qu'en combat, pivotée (pointe en haut à droite), cadrée sur sa boîte englobante, mise en cache (data URL). Seules les armes qui ont LEUR PROPRE dessin en ont une (les évolutions et les armes qui réutilisent le dessin d'une autre gardent leur emoji unique). */
const WTH = new Map(); let WTC = null;
const wthOwn = id => { const v = SK[id]; if (RWEV[id] && v && v.dmg) return true; if (!v || !v.dmg || v.evo || v.dup || /^(d_|g_|b_|x_|v_w_)/.test(id)) return false; return ART0.has(id) || id === 'arc' || id === 'poingam' || !!RWDRAW[id]; };
const wthDraw = id => { const v = SK[id]; return !!(v && v.dmg && !/^(d_|g_|b_|x_)/.test(id) && !/#2$/.test(id)); };
function wthumb(id){
  if (!wthDraw(id)) return null; if (WTH.has(id)) return WTH.get(id);
  let url = null; const g0 = g;
  try {
    const S = 320, O = 64; if (!WTC) { WTC = document.createElement('canvas'); WTC.width = WTC.height = S; } const c = WTC.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, S, S); c.globalAlpha = 1; c.shadowBlur = 0; c.globalCompositeOperation = 'source-over';
    g = c; g.save(); g.translate(S/2, S/2); g.rotate(5*Math.PI/4); g.translate(0, -45); WZON = false; try { drawWeapon(id, x => x); } finally { g.restore(); g = g0; }
    const d = c.getImageData(0, 0, S, S).data; let x0 = S, x1 = 0, y0 = S, y1 = 0; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y*S + x)*4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 > x0 && y1 > y0) { const w = x1 - x0 + 1, h = y1 - y0 + 1, k = (O - 6)/Math.max(w, h), o = document.createElement('canvas'); o.width = o.height = O; const q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(WTC, x0, y0, w, h, (O - w*k)/2, (O - h*k)/2, w*k, h*k); url = o.toDataURL('image/png'); }
  } catch (_) { g = g0; }
  WTH.set(id, url); return url;
}
const icoH = id => { try { const u = typeof wthumb === 'function' && wthumb(id); if (u) { const im = `<img class="thw" src="${u}" alt="" draggable="false">`; return wthOwn(id) || !ICO[id] ? im : `<span class="thwr">${im}<i class="thb">${ICO[id]}</i></span>`; } } catch (_) {} return ICO[id] || ''; };
