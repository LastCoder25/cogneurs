// ---------- HUD ----------
// Géométrie du HUD : tailles plancher à l'écran (nom ≥ 15 px, infos ≥ 12 px) quel que soit le zoom K
const isOwn = s => !!s && !!s.f && st.roster.some(b => b.name === s.f.name);
function hudGeom(own, ul){
  const zn = Math.max(1, 15/(20*K)), z = Math.max(1, 12/(13*K)), zb = Math.min(z, 1.5);
  const nameY = 12 + 18*zn, barY = nameY + 8, barH = 14*zb, xpH = 8*zb;
  const uH = ul ? 7*zb : 0, uY = barY + barH + 2, xpY = ul ? uY + uH + 2 : barY + barH + 2, tagY = (own ? xpY + xpH : ul ? uY + uH : barY + barH) + 4 + 12*z; // vie, puis ultime, puis XP
  return { zn, z, zb, nameY, barY, barH, xpY, xpH, uY, uH, tagY, end:tagY + 6 };
}

// ---------- effets de barre de vie, propres à chaque race ----------
const HPP = []; let hpT = 0;
const hpAdd = o => { if (HPP.length < 260) HPP.push(Object.assign({ vx:0, vy:0, g:0, life:0, max:700, w:3, h:3, rot:0, vr:0, add:false, c:'#fff' }, o)); };
function hpPart(){
  const t = performance.now(), dt = Math.min(50, t - (hpT || t)); hpT = t; const k = dt/16.7;
  for (let i = HPP.length - 1; i >= 0; i--) { const p = HPP[i]; p.life += dt; if (p.life >= p.max) { HPP.splice(i, 1); continue; } p.vy += p.g*k; p.x += p.vx*k; p.y += p.vy*k; p.vx *= 0.985; p.rot += p.vr*k; }
}
function hpPartDraw(){
  if (!HPP.length) return; g.save();
  for (const p of HPP) { const u = p.life/p.max; g.globalAlpha = Math.max(0, 1 - u*u); g.globalCompositeOperation = p.add ? 'lighter' : 'source-over'; g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillRect(-p.w/2, -p.h/2, p.w, p.h); g.restore(); }
  g.restore();
}
function hpTrack(s){
  if (s._lh == null) { s._lh = s.hp; return; }
  if (s.hp === s._lh) return;
  const to = Math.max(0, s.hp), from = s.hfx && s.hfx.loss ? s.shown : (s.hfx ? s.shown : s.shown), prev = s._lh; s._lh = s.hp;
  if (Math.abs(s.shown - to) < 0.01 || (prev <= to && s.shown >= to)) { s.hfx = null; return; }
  if (to < from) s.hfx = { loss:true, from, to, t0:wt, t:0, burst:false };
  else s.hfx = { loss:false, from:s.shown, to, t0:wt, t:0, burst:false };
}
function hpBolt(x1, y, x2, h, col, amp, n){ // éclair horizontal ou vertical en zigzag (x1 → x2)
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
  const pts = []; for (let i = 0; i <= n; i++) pts.push([x1 + (x2 - x1)*i/n, y + (i === 0 || i === n ? 0 : (Math.random() - 0.5)*amp)]);
  for (const [w, c] of [[5, col], [2, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = w > 3 ? 0.55 : 1; g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke(); }
  g.restore();
}
function hpLoss(F, s, rc, bx, by, bw, bh){
  const t = wt - F.t0; F.t = t; const x0 = bx + bw*F.to/s.max, x1 = bx + bw*F.from/s.max, w = x1 - x0;
  const T = { robot:[300, 220], humain:[0, 240], squelette:[0, 320], orc:[0, 280], golem:[0, 320], elem:[0, 260] }[rc] || [0, 240], tb = T[0] + T[1];
  const body = F.from/s.max > 0.5 ? '#5fd068' : F.from/s.max > 0.25 ? '#f2b33d' : '#ff5a3c', ph = 0.5 + 0.5*Math.sin(t*0.03);
  if (!F.burst) {
    let col = '#ff5a3c';
    if (rc === 'robot') col = t < T[0] ? body : ph > 0.5 ? '#ff3b2f' : '#ff8a7a';
    else if (rc === 'squelette') col = '#e8e0c8'; else if (rc === 'golem') col = '#8d8f8a'; else if (rc === 'elem') col = mix('#c9a0ff', '#ffffff', ph*0.5); else if (rc === 'orc') col = ph > 0.5 ? '#2f7a1e' : '#7bd23a'; else col = ph > 0.5 ? '#b01414' : '#ff3b2f';
    g.fillStyle = col; g.fillRect(x0, by, w, bh);
    if (rc === 'squelette' || rc === 'golem') { g.strokeStyle = 'rgba(25,22,20,.7)'; g.lineWidth = 1.4; g.beginPath(); for (let i = 1; i < 5; i++) { const cx = x0 + w*i/5; g.moveTo(cx, by); g.lineTo(cx - 2, by + bh*0.4); g.lineTo(cx + 2, by + bh*0.7); g.lineTo(cx, by + bh); } g.stroke(); }
    if (rc === 'robot' && t < T[0]) { const u = t/T[0], ax = x1 - w*u; g.fillStyle = 'rgba(8,20,30,.55)'; g.fillRect(ax, by, x1 - ax, bh); }
    if (t >= tb) {
      F.burst = true; s.shown = F.to; s.chip = F.to;
      const n = rc === 'orc' || rc === 'humain' ? 18 : 16;
      for (let i = 0; i < n; i++) {
        const px = x0 + Math.random()*w, py = by + Math.random()*bh, o = { x:px, y:py };
        if (rc === 'robot') hpAdd({ ...o, vx:(Math.random() - 0.5)*5, vy:(Math.random() - 0.7)*4, g:0.18, max:600, w:3 + Math.random()*3, h:3 + Math.random()*3, c:i % 3 ? '#7dff8a' : '#e8ffe8', add:true, rot:Math.random()*3, vr:0.2 });
        else if (rc === 'squelette') hpAdd({ ...o, vx:(Math.random() - 0.5)*1.4, vy:Math.random()*0.8, g:0.08, max:1000, w:2 + Math.random()*3, h:2 + Math.random()*3, c:i % 3 ? '#e8e0c8' : '#b9b09a', vr:0.1 });
        else if (rc === 'orc' || rc === 'humain') { // sang : rouge chez l’humain, vert chez l’orc
          const BC = rc === 'orc' ? ['#5ec23a', '#2f7a1e', '#9be15d'] : ['#c01818', '#8a0f0f', '#ff3b2f'], big = rc === 'orc' ? 1.3 : 1;
          if (i < 11) hpAdd({ ...o, vx:(Math.random() - 0.4)*5*big, vy:(Math.random() - 0.85)*4.5, g:0.28, max:750, w:(2 + Math.random()*2.5)*big, h:(2 + Math.random()*2.5)*big, c:BC[i % 3] });
          else hpAdd({ ...o, y:by + bh, vx:(Math.random() - 0.5)*0.4, vy:0.4 + Math.random()*0.6, g:0.1, max:1100, w:2.2*big, h:6 + Math.random()*4, c:BC[i % 2] }); }
        else if (rc === 'golem') hpAdd({ ...o, vx:(Math.random() - 0.5)*2, vy:Math.random()*1, g:0.4, max:800, w:3 + Math.random()*4, h:3 + Math.random()*3, c:i % 4 ? '#8d8f8a' : '#6fa04a', vr:0.15 });
        else if (rc === 'elem') hpAdd({ ...o, vx:(Math.random() - 0.5)*1.2, vy:-0.5 - Math.random()*1.5, g:-0.01, max:1100, w:3, h:3, c:['#ffd9ff', '#a8e8ff', '#fff2a8'][i % 3], add:true, vr:0.2 });
        else hpAdd({ ...o, vx:(Math.random() - 0.5)*3, vy:(Math.random() - 0.4)*3, g:0.25, max:700, w:3 + Math.random()*3, h:3 + Math.random()*3, c:i % 2 ? '#e24b3b' : '#ff9a8a', vr:0.25 });
      }
    }
  } else if (rc === 'robot') { const u = (t - tb)/200; if (u < 1) { g.fillStyle = `rgba(125,255,138,${0.6*(1 - u)})`; g.fillRect(x0, by, w, bh); } }
  if (t > tb + 220) s.hfx = null;
}
function hpGain(F, s, rc, bx, by, bw, bh){
  const t = wt - F.t0; F.t = t;
  const x0 = bx + bw*F.from/s.max, x1 = bx + bw*Math.min(s.max, F.to)/s.max, w = Math.max(1, x1 - x0), u = Math.min(1, t/450);
  g.fillStyle = `rgba(255,255,255,${0.55*(1 - u)})`; g.fillRect(x0, by, w, bh);
  if (!F.burst) { F.burst = true; const C = { robot:'#7dff8a', humain:'#7dff8a', squelette:'#c8f5e0', orc:'#b7e36a', golem:'#9ad06a', elem:'#ffd9ff' }[rc] || '#7dff8a';
    for (let i = 0; i < 12; i++) hpAdd({ x:x0 + Math.random()*w, y:by + bh*0.6, vx:(Math.random() - 0.5)*0.8, vy:-0.6 - Math.random()*1.4, g:-0.01, max:800, w:3, h:3, c:C, add:true }); }
  if (t > 520) s.hfx = null;
}
function hpOver(F, s, rc, bx, by, bw, bh){ // éclairs du robot par-dessus la barre (non rognés)
  if (rc !== 'robot' || reduce) return;
  const x0 = bx + bw*Math.min(F.from, F.to)/s.max, x1 = bx + bw*Math.max(F.from, F.to)/s.max, ym = by + bh/2, t = F.t;
  if (F.loss) {
    if (F.burst) return;
    if (t < 300) { const ax = x1 - (x1 - x0)*(t/300); hpBolt(x1, ym, ax, bh, '#4be3ff', bh*0.9, 7); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(ax, by - 2); g.lineTo(ax + (Math.random() - 0.5)*5, ym); g.lineTo(ax + (Math.random() - 0.5)*5, by + bh + 2); g.stroke(); g.restore(); }
    else if (Math.random() < 0.6) hpBolt(x0, ym, x1, bh, '#ff6a5a', bh*0.7, 6);
  } else if (t < 450) { const ax = x0 + (x1 - x0)*(t/450); hpBolt(x0, ym, ax, bh, '#7dff8a', bh*0.9, 7); }
}
let HUD_END = 80;
function hud(){
  hpPart();
  if (crowd) { crowdHud(); return; }
  if (!fs.length) return;
  const bw = Math.min(230, LW*0.38);
  fs.forEach((s, i) => {
    const x = i ? LW - bw - 14 : 14, own = isOwn(s) && Number.isFinite(s.f.xp), G2 = hudGeom(own, !!s.ul);
    g.textAlign = i && fs.length > 1 ? 'right' : 'left';
    const label = `${s.f.name}  niv. ${s.f.lvl}`, tx = i && fs.length > 1 ? x + bw : x;
    let fsz = Math.round(20*G2.zn); g.font = `${fsz}px "Luckiest Guy", Impact, sans-serif`;
    const mw = g.measureText(label).width, lim = fs.length === 1 ? Math.min(LW*0.55, (() => { const hp = document.querySelector('.hpills:not([hidden])'); if (!hp) return LW; const c = cv.getBoundingClientRect(), h = hp.getBoundingClientRect(); return c.width ? Math.max(LW*0.3, (h.left - c.left - 6)/c.width*LW - 14) : LW; })()) : Math.min(bw*1.25, LW/2 - 20);
    if (mw > lim) { fsz = Math.max(10, Math.floor(fsz*lim/mw)); g.font = `${fsz}px "Luckiest Guy", Impact, sans-serif`; }
    g.lineWidth = 4; g.strokeStyle = INK;
    g.strokeText(label, tx, G2.nameY); g.fillStyle = own ? '#ffe2a0' : '#fff1d6'; g.fillText(label, tx, G2.nameY);
    const by = G2.barY, bh = G2.barH;
    rr(x, by, bw, bh, bh/2); g.fillStyle = '#190f0a'; g.fill(); g.lineWidth = 2.5; g.stroke();
    const F = s.hfx && s.hfx.loss ? s.hfx : null, GF = s.hfx && !s.hfx.loss ? s.hfx : null, rc = raceOf(s.f);
    const r = (F ? F.to : s.shown)/s.max, c = Math.max(0, s.chip/s.max), cr = F && !F.burst ? F.from/s.max : r;
    g.save(); if (F && !F.burst && rc === 'orc' && F.t > 0) g.translate((Math.random() - 0.5)*5, (Math.random() - 0.5)*2);
    rr(x + 2, by + 2, bw - 4, bh - 4, (bh - 4)/2); g.clip();
    if (!F) { g.fillStyle = '#ffe7c2'; g.fillRect(x + 2, by + 2, (bw - 4)*c, bh - 4); }
    g.fillStyle = cr > 0.5 ? '#5fd068' : cr > 0.25 ? '#f2b33d' : '#ff5a3c'; g.fillRect(x + 2, by + 2, (bw - 4)*r, bh - 4);
    if (F) hpLoss(F, s, rc, x + 2, by + 2, bw - 4, bh - 4);
    if (GF) hpGain(GF, s, rc, x + 2, by + 2, bw - 4, bh - 4);
    if (s.armr > 0) { const ar = Math.min(1, s.armr/s.max), ah = Math.max(4, (bh - 4)*0.5); g.fillStyle = '#19a7ff'; g.fillRect(x + 2, by + 2, (bw - 4)*ar, ah); g.fillStyle = '#0a4f8a'; g.fillRect(x + 2, by + 2 + ah - 1.5, (bw - 4)*ar, 1.5); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x + 2, by + 2, (bw - 4)*ar, 1.5); }
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 2, by + 2, bw - 4, 3);
    g.restore();
    if (F || GF) hpOver(F || GF, s, rc, x + 2, by + 2, bw - 4, bh - 4);
    // barre d'XP (seulement pour tes cogneurs) sous la barre d'ultime
    if (own) {
      const need = xpNeed(s.f.lvl), xr = clamp(s.f.xp/need, 0, 1);
      rr(x, G2.xpY, bw, G2.xpH, G2.xpH/2); g.fillStyle = '#190f0a'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
      if (xr > 0) { g.save(); rr(x + 1.5, G2.xpY + 1.5, bw - 3, G2.xpH - 3, (G2.xpH - 3)/2); g.clip(); g.fillStyle = '#f2b33d'; g.fillRect(x + 1.5, G2.xpY + 1.5, (bw - 3)*xr, G2.xpH - 3); g.restore(); }
    }
    if (s.ul) { // barre d'ultime : se remplit en frappant et en encaissant, clignote quand elle est pleine
      s.ucs += (s.uc - s.ucs)*0.18; const ur = clamp(s.ucs/100, 0, 1), full = s.uc >= 100, ph = reduce ? 1 : 0.5 + 0.5*Math.sin(performance.now()*0.012);
      rr(x, G2.uY, bw, G2.uH, G2.uH/2); g.fillStyle = '#190f0a'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
      if (ur > 0.01) { g.save(); rr(x + 1.5, G2.uY + 1.5, bw - 3, G2.uH - 3, (G2.uH - 3)/2); g.clip(); g.fillStyle = full ? mix('#ffd23f', '#ffffff', ph*0.6) : '#ffb020'; g.fillRect(x + 1.5, G2.uY + 1.5, (bw - 3)*ur, G2.uH - 3); g.restore(); }
      if (full) { g.save(); g.globalAlpha = 0.35 + 0.35*ph; g.shadowColor = '#ffd23f'; g.shadowBlur = 10; rr(x, G2.uY, bw, G2.uH, G2.uH/2); g.strokeStyle = '#ffd23f'; g.lineWidth = 2; g.stroke(); g.restore(); }
      { const fz = Math.max(8, G2.uH*1.25); g.save(); g.font = `900 ${fz}px Nunito,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = INK; const tx = x + bw/2, ty = G2.uY + G2.uH/2 + 0.5, tt = full ? 'ULTIME PRÊT' : 'ULTIME'; g.strokeText(tt, tx, ty); g.fillStyle = full ? '#fff6c8' : '#e8c27a'; g.fillText(tt, tx, ty); g.restore(); }
    }
    { const hv = Math.max(0, Math.round(s.hfx && s.hfx.loss ? s.hp : s.shown)), fz = Math.max(9, Math.round(bh*0.8)); g.save(); g.font = `900 ${fz}px Nunito, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = INK; g.fillStyle = "#fff8e8"; const ty = by + bh/2 + 0.5, tt = `${hv} / ${s.max}`; g.strokeText(tt, x + bw/2, ty); g.fillText(tt, x + bw/2, ty); g.restore(); } // 19/12 : les PV sont DANS la barre de vie
    g.font = `800 ${Math.round(13*G2.z)}px Nunito, sans-serif`; g.fillStyle = '#fff1d6';
    const tags = [];
    if (own) tags.push(`${s.f.xp}/${xpNeed(s.f.lvl)} XP`);
    if (s.armr > 0) tags.push(`🛡️ ${Math.round(s.armr)}`);
    if (s.thp > 0) tags.push(`🌵 ${s.thp} %`);
    if (s.rbq != null) tags.push(`🔋${s.rbq}`);
    if (s.osq != null) tags.push(`🦴${s.osq}`);
    if (s.elk != null) tags.push('🌀' + s.elk);
    if (s.orq > 0) tags.push(`💢+${s.orq} %`);
    if (s.burn) tags.push(`brûlé\u00a0${s.burn}`); if (s.tox) tags.push(`${s.bld ? 'saigne' : 'empoisonné'}\u00a0${s.tox}`); if (s.frozen) tags.push('gelé'); if (s.stun) tags.push('étourdi'); if (s.net) tags.push('filet'); /* 23/12 : plus de liste ⏳ dans la ligne de pastilles : la recharge est déjà sur chaque icône de carte (évite le débordement) */ // sorts en recharge : prêts dans n tours
    { const tt = tags.join('  ·  '), mw = bw + 4, w0 = g.measureText(tt).width; /* 23/12 : police réduite si la ligne de pastilles dépasse la largeur de la barre (plus de chevauchement avec l'autre camp) */ if (w0 > mw) { const fz = Math.max(9, Math.floor(Math.round(13*G2.z)*mw/w0)); g.font = `800 ${fz}px Nunito, sans-serif`; }
      g.lineWidth = 3; g.strokeStyle = INK; g.strokeText(tt, tx, G2.tagY); g.fillText(tt, tx, G2.tagY); }
  });
  g.textAlign = 'left';
  hpPartDraw();
}

// ---------- boucle ----------
function render(now){
  g = ctx;
  ctx.setTransform(dpr*K,0,0,dpr*K,0,0);
  const sh = reduce ? 0 : trauma*trauma*14;
  ctx.save();
  ctx.translate((rnd()-0.5)*2*sh, (rnd()-0.5)*2*sh);
  if (CAM.a > 0.003 && !reduce) { const z = 1 + 0.2*CAM.a; ctx.translate(CAM.cx, CAM.cy); ctx.scale(z, z); ctx.translate(-CAM.cx, -CAM.cy); }
  ctx.drawImage(bgc, -20, -20, LW + 40, LH + 40);
  ctx.drawImage(bgc, 0, 0, LW, LH);
  ctx.translate(0, OY);
  if (waitA < 0.99) for (const c of CROWD) { const b = Math.abs(Math.sin(now*0.005 + c.ph))*(fs.length > 1 ? 4 : 1.5); ctx.fillStyle = c.c; ell(c.x, c.y - b, 6*c.s, 7*c.s); ctx.fill(); ell(c.x, c.y + 10*c.s - b, 9*c.s, 7*c.s); ctx.fill(); }
  for (const tx of [26, LW - 26]) {
    ctx.fillStyle = '#3b2216'; ctx.fillRect(tx - 4, 196, 8, 110); ctx.fillStyle = '#5a3a24'; ctx.fillRect(tx - 9, 190, 18, 10);
    const gl = ctx.createRadialGradient(tx, 186, 2, tx, 186, 90); gl.addColorStop(0,'rgba(255,170,80,.35)'); gl.addColorStop(1,'rgba(255,120,40,0)');
    ctx.fillStyle = gl; ctx.fillRect(tx - 90, 96, 180, 180);
    if (waitA > 0.5) continue;
    if (rnd() < 0.7) part({ x:tx + (rnd()-0.5)*8, y:186, vx:(rnd()-0.5)*0.6, vy:-1.2 - rnd()*1.2, size:4 + rnd()*4, max:380, kind:'fire' });
    if (rnd() < 0.05) part({ x:tx, y:180, vx:(rnd()-0.5)*1.5, vy:-1.5 - rnd(), max:900, kind:'ember', drag:0.99 });
  }
  if (waitA > 0.01) {
    ctx.save(); ctx.globalAlpha = waitA; ctx.translate(0, -OY); ctx.drawImage(wbc, -20, -20, LW + 40, LH + 40); ctx.drawImage(wbc, 0, 0, LW, LH); ctx.restore();
    for (const L of SCONCE) {
      const fl = 0.85 + Math.sin(now*0.013 + L.x)*0.08 + rnd()*0.07, R0 = L.kind === 'forge' ? 150 : L.kind === 'candle' ? 60 : L.kind === 'lantern' ? 100 : 110;
      const gl = ctx.createRadialGradient(L.x, L.y, 2, L.x, L.y, R0); gl.addColorStop(0,`rgba(255,${L.kind === 'forge' ? 130 : 175},80,${(L.kind === 'forge' ? 0.5 : 0.38)*waitA*fl})`); gl.addColorStop(1,'rgba(255,120,40,0)');
      ctx.fillStyle = gl; ctx.fillRect(L.x - R0, L.y - R0, R0*2, R0*2);
      if (waitA < 0.5) continue;
      if (L.kind === 'torch' && rnd() < 0.6) part({ x:L.x + (rnd()-0.5)*7, y:L.y, vx:(rnd()-0.5)*0.5, vy:-1 - rnd(), size:3.5 + rnd()*3.5, max:340, kind:'fire' });
      if (L.kind === 'candle' && rnd() < 0.35) part({ x:L.x + (rnd()-0.5)*2, y:L.y + 2, vx:(rnd()-0.5)*0.2, vy:-0.5 - rnd()*0.4, size:2 + rnd()*1.5, max:260, kind:'fire' });
      if (L.kind === 'forge' && rnd() < 0.12) part({ x:L.x + (rnd()-0.5)*40, y:L.y, vx:(rnd()-0.5)*1.2, vy:-1.2 - rnd(), max:900, kind:'ember', drag:0.99 });
    }
  }
  ctx.globalCompositeOperation = 'lighter';
  for (const c of CIRC) drawCircle(c, now);
  ctx.globalCompositeOperation = 'source-over';
  drawParticles(false);
  const order = (crowd || fs).slice().sort((a,b) => (b.down ? 1 : 0) - (a.down ? 1 : 0) || a.y - b.y);
  const duel = !crowd && fs.length === 2; /* duel : les familiers qui sont devant leur maître (y plus grand) se dessinent APRÈS lui */
  for (const s of (crowd || fs)) for (const p of (s.pets || [])) if (!duel || p.y <= s.y + 1) drawPet(p, now);
  const front = false;
  for (const s of order) (front && s === fs[0] ? drawFront : drawFighter)(s, now);
  if (duel) for (const s of fs) for (const p of (s.pets || []).slice().sort((a, b) => a.y - b.y)) if (p.y > s.y + 1) drawPet(p, now);
  for (const s of order) if (s.daze > 0.01) drawDaze(s, now);
  for (const s of order) if (!(s.hp <= 0) && (s.frozen || s.net || s.stun || s.held)) drawLock(s, now); /* 22/12 : badge au-dessus de la tête tant que le cogneur est figé (gel, filet, étourdi) : on voit qu'il perd son tour jusqu'à ce qu'il se libère */
  for (const s of order) if (s.thp > 0 && !(s.hp <= 0)) drawThorns(s, now);
  ctx.globalCompositeOperation = 'lighter';
  for (const p of PROJ) {
    const R = p.kind === 'meteor' ? (p.skin === 'rock' || p.skin === 'comet' ? 0 : 95) : p.kind === 'fire' || p.kind === 'ice' || p.kind === 'tox' ? 34 : 0; if (!R) continue;
    const rg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
    if (p.kind === 'fire' || p.kind === 'meteor') { rg.addColorStop(0,'rgba(255,240,190,1)'); rg.addColorStop(0.3,'rgba(255,140,40,.8)'); rg.addColorStop(1,'rgba(255,60,0,0)'); }
    else if (p.kind === 'tox') { rg.addColorStop(0,'rgba(235,255,200,1)'); rg.addColorStop(0.35,'rgba(140,230,70,.65)'); rg.addColorStop(1,'rgba(60,160,30,0)'); }
    else { rg.addColorStop(0,'rgba(230,250,255,1)'); rg.addColorStop(0.3,'rgba(120,210,255,.6)'); rg.addColorStop(1,'rgba(60,150,255,0)'); }
    ctx.fillStyle = rg; ell(p.x, p.y, R, R); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  g = ctx;
  for (const p of PROJ) {
    if (p.kind === 'tornado') { // entonnoir : anneaux empilés qui tournent, plus large en haut, avec des traînées de vent
      const N = 18, ph = now*0.012;
      ctx.save(); ctx.globalAlpha = p.a;
      for (let i = 0; i < N; i++) {
        const t = i/(N - 1), r = p.w*(0.12 + 0.88*Math.pow(t, 1.15)), cy = p.y - p.h*t, cx = p.x + Math.sin(ph*0.7 + t*5)*p.w*0.18*t;
        const TN = TORN_C[p.tint] || TORN_C.none; ctx.fillStyle = i % 2 ? TN[0] : TN[1]; ell(cx, cy, r, r*0.3); ctx.fill();
        ctx.strokeStyle = TN[2]; ctx.lineWidth = 3.4 - t*1.4; const a0 = ph + i*1.3; ctx.beginPath(); ctx.ellipse(cx, cy, r, r*0.3, 0, a0, a0 + 2.2); ctx.stroke();
      }
      ctx.restore(); continue; }
    if (p.kind === 'fire') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.dir > 0 ? -Math.PI/2 : Math.PI/2); flame(0, 9, 12, 40, now*0.035); flame(-5, 6, 7, 26, now*0.035 + 2); ctx.restore();
      ctx.fillStyle = '#fff6c8'; ell(p.x + p.dir*3, p.y, 8 + Math.sin(now*0.05)*1.2, 8); ctx.fill(); }
    else if (p.kind === 'ice') for (let i = 0, ni = 3 + (p.q || 0); i < ni; i++) { const o = { x:p.x + Math.cos(now*0.02 + i*2.1)*9, y:p.y + Math.sin(now*0.02 + i*2.1)*9 }; ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(now*0.01 + i); ctx.fillStyle = '#d8f5ff'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0,-9); ctx.lineTo(4,0); ctx.lineTo(0,9); ctx.lineTo(-4,0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    else if (p.kind === 'meteor' && p.skin === 'comet') { ctx.save(); ctx.translate(p.x, p.y); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(' + (190 - i*10) + ',' + (230 - i*6) + ',255,' + (0.5 - i*0.07) + ')'; ctx.beginPath(); ctx.arc(-i*14*(p.sd || 1), -i*9, 17 - i*2, 0, 7); ctx.fill(); } ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(160,210,255,.8)'; ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.fill(); ctx.restore(); }
    else if (p.kind === 'meteor' && p.skin === 'rock') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = '#8d8a84'; ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = i/10*Math.PI*2, r = 26 + (i % 3)*5 - (i % 2)*3; ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r); } ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.moveTo(-14,-10); ctx.lineTo(-2,-18); ctx.lineTo(4,-8); ctx.lineTo(-8,-3); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(40,30,20,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(6,-2); ctx.lineTo(0,8); ctx.lineTo(10,16); ctx.stroke(); ctx.restore(); }
    else if (p.kind === 'meteor') {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = '#4a2a1e'; ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 0; i < 9; i++) { const a = i/9*Math.PI*2, r = 22 + (i % 3)*4; ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ff7a2f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10,-4); ctx.lineTo(0,2); ctx.lineTo(8,-8); ctx.moveTo(0,2); ctx.lineTo(4,12); ctx.stroke();
      ctx.restore();
    } else if (p.kind === 'arrow') { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.dir*(p.sc || 1.3), p.sc || 1.3); ctx.rotate(p.ang || 0); ctx.lineCap = 'round';
      ctx.strokeStyle = INK; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(10, 0); ctx.stroke();
      ctx.strokeStyle = p.shaft || '#ead9a8'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(10, 0); ctx.stroke();
      ctx.fillStyle = p.head || '#cfd6df'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(8, -4.5); ctx.lineTo(19, 0); ctx.lineTo(8, 4.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = p.fl || '#d6453a'; ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-30, -5); ctx.lineTo(-19, -1); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-30, 5); ctx.lineTo(-19, 1); ctx.closePath(); ctx.fill(); ctx.restore();
    } else if (p.kind === 'orb') { const r = 9 + Math.sin(now*0.02)*1.5; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r*2.4); gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, p.c || '#b58cff'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, r*2.4, 0, 7); ctx.fill(); ctx.restore(); /* 18/12 : trait de magie du Mage / de l'Empoisonneur */
    } else if (p.kind === 'rock') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(now*0.03); ctx.fillStyle = p.c || '#9a9a96'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-9, -3); ctx.lineTo(-3, -9); ctx.lineTo(6, -7); ctx.lineTo(9, 1); ctx.lineTo(3, 8); ctx.lineTo(-6, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(-4, -6, 5, 3); ctx.restore();
    } else if (p.kind === 'star') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(now*0.04); shuriken(12); ctx.restore(); }
    else if (p.kind === 'boom') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(now*0.03*p.dir); boomerang(); ctx.restore(); }
    else if (p.kind === 'wdrop') { ctx.save(); ctx.globalAlpha = (p.a ?? 1); ctx.translate(p.x, p.y); ctx.rotate(p.r || 0); ctx.scale(p.dir || 1, 1); ctx.translate(0, -26); const g0 = g; g = ctx; drawWeapon(p.w, c => c); g = g0; ctx.restore(); }
    else if (p.kind === 'wpn') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(now*0.028*p.dir); ctx.translate(0, -30); const g0 = g; g = ctx; drawWeapon(p.w, c => c); g = g0; ctx.restore(); }
    else if (p.kind === 'bomb' && (p.skin === 'quake' || p.skin === 'emp')) { /* rien : l'effet est fait d'ondes et de poussière */ }
    else if (p.kind === 'bomb' && p.skin === 'plasma') { ctx.save(); ctx.translate(p.x, p.y); ctx.globalCompositeOperation = 'lighter'; for (const [r, c] of [[26, 'rgba(255,120,40,.35)'], [17, 'rgba(255,190,90,.7)'], [9, '#fff6d8']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r + Math.sin(now*0.03 + r)*1.8, 0, 7); ctx.fill(); } ctx.restore(); }
    else if (p.kind === 'bomb' && p.skin === 'missile') { ctx.save(); ctx.translate(p.x, p.y); ctx.scale((p.dir || 1), 1); for (const [dx, dy] of [[0, 0], [-16, -9], [-10, 10]]) { ctx.save(); ctx.translate(dx, dy + Math.sin(now*0.02 + dx)*2); ctx.rotate(0.35 + Math.sin(p.rot)*0.1); ctx.fillStyle = '#d9dee4'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14,0); ctx.lineTo(4,-4); ctx.lineTo(-10,-4); ctx.lineTo(-10,4); ctx.lineTo(4,4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e04a3a'; ctx.beginPath(); ctx.moveTo(14,0); ctx.lineTo(7,-4); ctx.lineTo(7,4); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.moveTo(-10,-3); ctx.lineTo(-22 - Math.random()*8,0); ctx.lineTo(-10,3); ctx.closePath(); ctx.fill(); ctx.restore(); } ctx.restore(); }
    else if (p.kind === 'bomb' && p.skin === 'pot') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = '#4a3a2a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 4, 17, 14, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7bd34a'; ctx.beginPath(); ctx.ellipse(0, -8, 12, 4.5, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#9be15d'; ctx.beginPath(); ctx.arc(-4, -14 + Math.sin(now*0.02)*2, 3, 0, 7); ctx.arc(5, -17 + Math.cos(now*0.02)*2, 2.4, 0, 7); ctx.fill(); ctx.restore(); }
    else if (p.kind === 'bomb' && p.skin === 'skull') { ctx.save(); ctx.translate(p.x, p.y + Math.sin(now*0.01)*4); ctx.globalAlpha = 0.9; ctx.shadowColor = '#9bff8a'; ctx.shadowBlur = 16; ctx.fillStyle = '#eef3e3'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillRect(-8, 10, 16, 8); ctx.strokeRect(-8, 10, 16, 8); ctx.fillStyle = '#33ee66'; ctx.beginPath(); ctx.ellipse(-5.5, -2, 3.8, 4.8, 0, 0, 7); ctx.ellipse(5.5, -2, 3.8, 4.8, 0, 0, 7); ctx.fill(); ctx.fillStyle = INK; ctx.fillRect(-1.2, 4, 2.4, 4); ctx.restore(); }
    else if (p.kind === 'bomb') {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = '#22202a'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ell(0, 0, 13, 13); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ell(-4, -5, 4, 3); ctx.fill();
      ctx.fillStyle = '#5a5560'; ctx.fillRect(-3, -17, 6, 5); ctx.strokeStyle = '#c99a5a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0,-17); ctx.quadraticCurveTo(5,-22,7,-14); ctx.stroke();
      ctx.restore();
    } else if (p.kind === 'shot') {
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.dir, 1); ctx.lineCap = 'round';
      if (p.st === 'laser') { ctx.shadowColor = p.c; ctx.shadowBlur = 12; ctx.strokeStyle = p.c; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(8, 0); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.stroke(); }
      else if (p.st === 'missile') { ctx.strokeStyle = INK; ctx.lineWidth = 2.4; rr(-12, -4, 22, 8, 3); ctx.fillStyle = '#c9ced6'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(10, -4); ctx.lineTo(18, 0); ctx.lineTo(10, 4); ctx.closePath(); ctx.fillStyle = '#e8503a'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-12, -4); ctx.lineTo(-17, -9); ctx.lineTo(-6, -4); ctx.moveTo(-12, 4); ctx.lineTo(-17, 9); ctx.lineTo(-6, 4); ctx.fillStyle = '#7a8290'; ctx.fill(); ctx.stroke(); ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 10; ctx.fillStyle = '#ffd36b'; ell(-16 - Math.sin(now*0.05)*2, 0, 6, 3); ctx.fill(); }
      else { ctx.shadowColor = p.c; ctx.shadowBlur = 16; ctx.fillStyle = p.c; ell(0, 0, 10 + Math.sin(now*0.04), 10); ctx.fill(); ctx.fillStyle = '#ffffff'; ell(1, -1, 4.5, 4.5); ctx.fill(); }
      ctx.restore();
    } else if (p.kind === 'net') { /* filet rond déployé : mailles radiales + anneaux, poids au bord */
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, 0.78); const R = p.r;
      for (const [col, w] of [['#4a3018', 3.6], ['#d9ae6c', 1.8]]) {
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
        for (let i = 0; i < 16; i++) { const a = i/16*Math.PI*2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a)*R, Math.sin(a)*R); ctx.stroke(); }
        for (const f of [0.28, 0.5, 0.72, 1]) { ctx.beginPath(); ctx.arc(0, 0, R*f, 0, Math.PI*2); ctx.stroke(); }
      }
      ctx.fillStyle = '#3a2814'; ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 1.2;
      for (let i = 0; i < 16; i += 2) { const a = i/16*Math.PI*2; ctx.beginPath(); ctx.arc(Math.cos(a)*R, Math.sin(a)*R, Math.max(2.5, R*0.06), 0, Math.PI*2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
  }
  if (typeof TENS !== 'undefined' && TENS.on && !crowd && fs.length === 2 && !reduce) { /* 02/01 (adrénaline, lot 1) : tension en duel : sous 25 % de PV, vignette qui pulse (rouge pour toi, or quand c'est l'adversaire qui vacille), annonce une fois, battement de cœur tant que tu es en danger */
    try { if (!G.low) G.low = [0, 0]; let hot = 0, gold = 0;
      for (let w = 0; w < 2; w++) { const q = fs[w]; if (!q || !q.max || q.hp <= 0 || q.ko || q.down) continue; const r = q.hp/q.max;
        if (r < TENS.t) { if (isOwn(q)) hot = Math.max(hot, 1 - r/TENS.t); else gold = Math.max(gold, 1 - r/TENS.t);
          if (!G.low[w]) { G.low[w] = 1; banner(isOwn(q) ? '⚠️ PV critiques !' : '🎯 Il vacille !', isOwn(q) ? '#ff5a3c' : '#ffd24a', true); if (isOwn(q)) { sfx('heart'); G.hb = now; } } }
        else if (r > TENS.t + 0.08) G.low[w] = 0; }
      if (hot && busy && now - (G.hb || 0) > 1100) { G.hb = now; sfx('heart'); }
      const vg = hot || gold; if (vg > 0) { const pl = 0.5 + 0.5*Math.sin(now*(hot ? 0.008 : 0.005)), a = (0.3 + 0.25*vg)*(0.65 + 0.35*pl), cx = LW/2, cy = LH/2 - OY, gr = ctx.createRadialGradient(cx, cy, Math.min(LW, LH)*0.28, cx, cy, Math.max(LW, LH)*0.75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, hot ? `rgba(230,30,20,${Math.min(0.85, a*1.6)})` : `rgba(255,200,60,${Math.min(0.7, a*1.7)})`); ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = gr; ctx.fillRect(-30, -30 - OY, LW + 60, LH + 60); ctx.restore(); }
    } catch (_) {} }
  if (G.dark > 0.01) {
    ctx.fillStyle = `rgba(10,6,30,${G.dark})`; ctx.fillRect(-30, -30 - OY, LW + 60, LH + 60);
    if (G.cloudX != null) {
      ctx.globalAlpha = Math.min(1, G.dark*1.6);
      for (let i = 0; i < 7; i++) { const cx = G.cloudX + (i - 3)*34, cy = -OY + 34 + Math.sin(i*1.7)*10; ctx.fillStyle = i % 2 ? '#2a2347' : '#1d1838'; ell(cx, cy, 46, 24); ctx.fill(); }
      ctx.globalCompositeOperation = 'lighter';
      if (rnd() < 0.25) { ctx.fillStyle = 'rgba(150,200,255,.35)'; ell(G.cloudX + (rnd() - 0.5)*160, -OY + 40, 40, 18); ctx.fill(); }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
  }
  ctx.globalCompositeOperation = 'lighter';
  drawParticles(true);
  for (const r of RINGS) { const u = r.life/r.max; ctx.globalAlpha = 1 - u; ctx.strokeStyle = r.color; ctx.lineWidth = r.w*(1 - u) + 0.5; ell(r.x, r.y, r.r1*EASE.out(u), r.r1*EASE.out(u)*0.55); ctx.stroke(); }
  for (const s of SLASH) {
    const u = s.life/s.max; ctx.globalAlpha = 1 - u; ctx.save(); if (s.rot) { ctx.translate(s.x, s.y); ctx.rotate(s.rot); ctx.translate(-s.x, -s.y); }
    ctx.strokeStyle = s.c; ctx.lineWidth = (s.w || 12)*(1 - u);
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r || 38, s.dir > 0 ? -1.9 : Math.PI + 1.9 - 3.4*EASE.out(Math.min(1,u*3)), s.dir > 0 ? -1.9 + 3.4*EASE.out(Math.min(1,u*3)) : Math.PI + 1.9, s.dir < 0); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4*(1 - u); ctx.stroke(); ctx.restore();
  }
  for (const b of BEAMS) { /* 19/12 : faisceau droit (laser, plasma, rail) : se resserre puis s'éteint */
    const u = b.life/b.max, w = (b.w || 10)*(u < 0.15 ? u/0.15 : 1 - (u - 0.15)/0.85*0.9); ctx.save(); ctx.lineCap = 'round';
    for (const [m, c, al] of [[3.2, b.c, 0.22], [1.8, b.c, 0.5], [0.9, b.c, 0.95], [0.38, '#ffffff', 1]]) { ctx.globalAlpha = al*(1 - u*0.5); ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, w*m); ctx.shadowColor = b.c; ctx.shadowBlur = m > 1 ? 18 : 0; ctx.beginPath(); ctx.moveTo(b.x0, b.y0); ctx.lineTo(b.x1, b.y1 + Math.sin(b.life*0.05)*(b.wob || 0)); ctx.stroke(); }
    ctx.restore(); ctx.globalAlpha = 1; }
  for (const b of BOLTS) {
    const u = b.life/b.max; if (rnd() < 0.18 && u > 0.3) continue;
    const pts = boltPts(b);
    const gl = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, 120); gl.addColorStop(0,'rgba(160,220,255,.55)'); gl.addColorStop(1,'rgba(60,120,255,0)');
    ctx.globalAlpha = 1 - u; ctx.fillStyle = gl; ell(b.x, b.y, 120, 120); ctx.fill();
    for (const [w, c, a] of [[26,'#2a6bff',0.25],[14,'#5fb4ff',0.45],[7,'#bfe9ff',0.9],[3,'#ffffff',1]]) {
      ctx.globalAlpha = a*(1 - u*0.8); ctx.strokeStyle = c; ctx.lineWidth = w;
      for (const line of pts) { ctx.beginPath(); line.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); ctx.stroke(); }
    }
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  for (const t of TXT) {
    const tp = t.pop || 1.7, u = t.life/t.max, pop = t.life < 120 ? tp - (tp - 1)*(t.life/120) : 1;
    ctx.globalAlpha = u > 0.7 ? (1 - u)/0.3 : 1;
    ctx.font = `${Math.round(t.size*pop)}px "Luckiest Guy", Impact, sans-serif`; ctx.textAlign = 'center';
    const st8 = (t.k || 0)*(t.size + 8), y = Math.max(HUD_END + 14 + t.size - OY + st8, t.y - (reduce ? 0 : EASE.out(u)*(t.drift == null ? 40 : t.drift)) - st8);
    let tw = ctx.measureText(t.s).width; if (tw > LW*0.92) { ctx.font = `${Math.max(10, Math.round(t.size*pop*LW*0.92/tw))}px "Luckiest Guy", Impact, sans-serif`; tw = ctx.measureText(t.s).width; } /* 28/12 : texte flottant jamais rogné par les bords de l'arène */
    const tx = Math.min(LW - tw/2 - 6, Math.max(tw/2 + 6, t.x));
    ctx.lineWidth = t.ink ? 7 : 5; ctx.strokeStyle = t.ink || INK; ctx.strokeText(t.s, tx, y); ctx.fillStyle = t.color; ctx.fillText(t.s, tx, y);
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
  try { intentDraw(now); } catch (_) {}
  ctx.restore();
  if (G.flash > 0.01) { ctx.fillStyle = G.flashC; ctx.globalAlpha = Math.min(1, G.flash); ctx.fillRect(0, 0, LW, LH); ctx.globalAlpha = 1; }
  hud();
  if (G.banner) {
    const b = G.banner, u = b.life/b.max, pop = b.life < 160 ? 2 - b.life/160 : 1;
    ctx.globalAlpha = u > 0.8 ? (1 - u)/0.2 : 1; ctx.textAlign = 'center';
    let bsz = Math.min(44, LW/12)*(b.small ? 0.6 : 1), by = LH*(b.small ? 0.2 : 0.42); ctx.font = `${Math.round(bsz)}px "Luckiest Guy", Impact, sans-serif`;
    const bmw = ctx.measureText(b.s).width; if (bmw > LW - 40) bsz = bsz*(LW - 40)/bmw;
    ctx.font = `${Math.round(bsz*pop)}px "Luckiest Guy", Impact, sans-serif`;
    ctx.lineWidth = b.small ? 5 : 8; ctx.strokeStyle = INK; ctx.strokeText(b.s, LW/2, by); ctx.fillStyle = b.color; ctx.fillText(b.s, LW/2, by);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
}
function boltPts(b){
  const lines = [], main = [];
  let x = b.x + (rnd()-0.5)*80, y = -OY + 40;
  const steps = 14, dy = (b.y - y)/steps;
  for (let i = 0; i <= steps; i++) { main.push([x, y]); y += dy; x += (rnd()-0.5)*34; x += (b.x - x)*0.25; }
  main[main.length - 1] = [b.x, b.y]; lines.push(main);
  for (let k = 0; k < 3; k++) {
    const s = main[2 + Math.floor(rnd()*7)], br = [s.slice()]; let [bx, by] = s; const dir = rnd() < 0.5 ? -1 : 1;
    for (let i = 0; i < 4; i++) { bx += dir*(8 + rnd()*16); by += 10 + rnd()*14; br.push([bx, by]); }
    lines.push(br);
  }
  return lines;
}
function frame(ts){
  const raw = ts - (last || ts), rdt = Math.min(50, raw); last = ts;
  if (busy && raw > 0 && raw < 200 && dprCap > 1 && (devicePixelRatio || 1) > 1) { qSum += raw; if (++qN >= 60) { if (qSum/qN > 26) { dprCap = dprCap > 1.5 ? 1.5 : 1; try { localStorage.setItem('cogneurs-q', String(dprCap)); } catch (_) {} resize(); } qSum = 0; qN = 0; } }
  let dt = rdt*speed; if (slowMs > 0) { dt *= slowK; slowMs -= rdt; }
  if (hs > 0) { hs -= rdt*speed; dt = 0; }
  wt += dt; step(dt); updateFighters(dt, ts);
  { const w = isWaiting() ? 1 : 0; waitA = reduce ? w : waitA + (w - waitA)*Math.min(1, rdt*0.006); }
  trauma = Math.max(0, trauma - rdt*0.0016); CAM.a += (CAM.t - CAM.a)*Math.min(1, rdt*0.009); if (reduce || skipNow) { CAM.t = 0; CAM.a = 0; }
  if (homeOpen && !ovEl.hidden && !busy && ts - (frame.idle || 0) < 250) { /* page plein écran ouverte : l'arène derrière n'est pas visible */ } else if (busy || ts - (frame.r || 0) >= 30) { frame.idle = ts; frame.r = ts; render(ts); } /* 23/12 (audit perf) : hors combat le canvas est redessiné à ~30 fps au lieu de 60 (batterie) */
  requestAnimationFrame(frame);
}


/* 16/12 : K.O. — étoiles qui tournent autour de la tête du vaincu (s.daze = opacité ; la tête suit la chute : pivot aux pieds, rotation −down) */
/* Épines : petites pointes qui sortent du corps dans tous les sens, plus nombreuses et plus longues avec les épines cumulées (s.thp, en %) */
function drawLock(s, now){ const g = ctx, k = s.k || 1, ic = s.frozen ? '❄️' : s.held ? '⏳' : s.net ? '🕸️' : '💫', col = s.frozen ? '#7fd3ff' : s.held ? '#9fb8ff' : s.net ? '#e0b27a' : '#ffe66b', x = s.x, y = s.y - (s.jump || 0) - 178*k + Math.sin(now*0.005 + s.ph)*3, r = 15;
  g.save(); g.globalAlpha = 0.95*(s.alpha ?? 1); g.fillStyle = 'rgba(26,15,10,.96)'; g.strokeStyle = col; g.lineWidth = 3.5; g.shadowColor = col; g.shadowBlur = 8; g.beginPath(); g.arc(x, y, r, 0, Math.PI*2); g.fill(); g.stroke();
  g.font = '19px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(ic, x, y + 1); g.restore(); }
function drawThorns(s, now){ /* 23/12 : bouclier VERT d'épines, même design que le bouclier bleu (bulle translucide + double liseré), un peu plus grand pour se superposer à lui, avec des épines courbes réparties tout autour ; plus il y a d'épines cumulées, plus elles sont longues et nombreuses */
  const g = ctx, k = s.k || 1, cx = s.x, cy = s.y - (s.jump || 0) - 80*k, rx = 46*k, ry = 82*k, lv = clamp(s.thp/120, 0.15, 1), n = Math.round(14 + 10*lv), R = (typeof reduce !== 'undefined' && reduce), t = R ? 0 : now*0.001;
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.globalAlpha = (s.alpha ?? 1)*(0.85 + (R ? 0 : 0.1*Math.sin(now*0.006 + 1.3)));
  g.fillStyle = 'rgba(110,200,90,.26)'; g.strokeStyle = '#8ee06a'; g.lineWidth = 5.5*k; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(cx, cy, rx - 7*k, ry - 8*k, 0, 0, 7); g.stroke();
  for (let i = 0; i < n; i++) {
    const big = i%2 === 0, a = (i + 0.5)/n*Math.PI*2, ph = R ? 1 : 0.85 + 0.15*Math.sin(t*3 + i*1.7), len = (big ? 13 + 10*lv : 7 + 5*lv)*k*ph, w = (big ? 3.4 : 2.5)*k,
      nx = Math.cos(a), ny = Math.sin(a), bx = cx + nx*rx, by = cy + ny*ry, ln = Math.hypot(nx*ry, ny*rx) || 1, ox = nx*ry/ln, oy = ny*rx/ln, cur = (i%4 < 2 ? 1 : -1)*len*0.25, tx = bx + ox*len - oy*cur, ty = by + oy*len + ox*cur;
    g.beginPath(); g.moveTo(bx - oy*w, by + ox*w); g.quadraticCurveTo(bx + ox*len*0.5 - oy*cur*0.2, by + oy*len*0.5 + ox*cur*0.2, tx, ty); g.quadraticCurveTo(bx + ox*len*0.45 + oy*w*0.3, by + oy*len*0.45 - ox*w*0.3, bx + oy*w, by - ox*w); g.closePath();
    g.fillStyle = big ? '#4a9a34' : '#3a7e2a'; g.strokeStyle = '#17300f'; g.lineWidth = 1.3*k; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(bx + (tx - bx)*0.45, by + (ty - by)*0.45); g.lineTo(tx, ty); g.strokeStyle = '#f6f0c8'; g.lineWidth = 1.4*k; g.stroke();
  }
  g.restore();
}
function drawDaze(s, now){ const k = s.k || 1, a = -(s.down || 0) + (s.lean || 0)*0.4, H = 128, hx = s.x + (s.dir || 1)*k*H*Math.sin(a), hy = s.y - (s.jump || 0) - k*H*Math.cos(a) - 14*k, t = now*0.0042, g = ctx;
  for (let i = 0; i < 3; i++) { const ph = t + i*2.094, x = hx + Math.cos(ph)*30*k, y = hy + Math.sin(ph)*9*k, fr = Math.sin(ph) > 0, r = (fr ? 9 : 6.5)*k;
    g.save(); g.globalAlpha = s.daze*(fr ? 1 : 0.6)*(s.alpha ?? 1); g.translate(x, y); g.rotate(t*2 + i); g.beginPath();
    for (let j = 0; j < 10; j++) { const rr = j % 2 ? r*0.45 : r, an = j*Math.PI/5 - Math.PI/2; g.lineTo(Math.cos(an)*rr, Math.sin(an)*rr); }
    g.closePath(); g.fillStyle = '#ffe66b'; g.strokeStyle = '#a8740f'; g.lineWidth = 1.4*k; g.fill(); g.stroke(); g.restore(); } }

/* ---------- 20/12 : INTENTION (à la Slay the Spire) — icône de la PROCHAINE action au-dessus de chaque cogneur, avec sa rareté et les dégâts prévus (sans esquive, parade ni critique : on ne spoile pas le résultat). Elle disparaît quand l'action part, la suivante apparaît après. Un ultime a une aura animée. Duel seulement. ---------- */
const INTK = new Set(['melee', 'smash', 'shadow', 'steal', 'wt', 'ult', 'bolt', 'fire', 'ice', 'bomb', 'net', 'tornado', 'meteor', 'timestop', 'toxic', 'potion', 'shout']);
let INTENT = [null, null], INTENT_ON = true;
const intIc = id => { const v = id && ICO[id]; return typeof v === 'string' && v.length < 12 && v[0] !== '<' ? v : ''; };
const intH = h => h ? (h.ex != null ? h.ex : h.r === 'hit' ? Math.round((h.dmg || 0)/(h.crit ? 1.8 : 1)) : 0) : 0;
function intNum(e){ const k = e.k; if (k === 'melee' && e.hits) { const v = e.hits.reduce((t, h) => t + intH(h), 0); return v > 0 ? v : null; } if ((k === 'smash' || k === 'shadow') && e.h) { const v = intH(e.h); return v > 0 ? v : null; } if (e.hits && e.hits.length) { const v = e.hits.reduce((t, h) => t + intH(h), 0); if (v > 0) return v; } if (e.h && e.h.r) { const v = intH(e.h); if (v > 0) return v; } /* 31/12 : techniques d'arme (k 'wt') : un seul coup dans e.h (Repousse n'affichait aucun chiffre) */ if (typeof e.dmg === 'number' && e.dmg > 0 && k !== 'potion') return Math.round(e.dmg); return null; }
function intentOf(e, f, evs, m){
  if (e.k === 'pet') { const h = e.h || {}, pe = (fs && fs[e.a] && fs[e.a].pets && fs[e.a].pets[e.p]) || null; const sup = !!(h.pheal && !(h.dmg > 0)); return { ic: sup ? '💚' : (intIc(e.pid) || '🐾'), q: 0, n: sup ? null : (intH(h) || null), heal: sup ? h.pheal : 0, ult: false, t: 0, pet: e.p, pk: 1 }; }
  const k = e.k; let id = null, q = 0, heal = 0, ult = false;
  if (k === 'ult') { id = e.id; ult = true; q = rarOf(id) || 0; }
  else if (e.sp && ICO[e.sp] && SK[e.sp] && k !== 'ult' && k !== 'potion') { id = e.sp; q = e.q != null ? e.q : sqOf(f, id); } /* 23/12 : sort de classe / martial : son icône et sa rareté, pas celles de la bombe générique */
  else if (QSPK[k] && k !== 'smash') { id = QSPK[k]; q = e.q != null ? e.q : sqOf(f, id); }
  else if (k === 'potion') { id = 'potion'; heal = e.heal || 0; }
  else if (k === 'steal') id = 'chaparde'; else if (k === 'net') id = 'filet'; else if (k === 'shadow') id = 'ombre';
  else if (e.tn && SK[e.tn]) { id = e.tn; q = sqOf(f, id); } else if (k === 'smash' && !e.w) id = 'bond';
  if (!id && e.w) { id = e.w; q = wq(f, e.w) || 0; }
  let ic = intIc(id) || (e.w && SK[e.w] && intIc(e.w)) || (e.w ? '🗡️' : '✨'); if (ic === '✨' && k === 'toxic') ic = '☠️';
  let n = k === 'potion' ? null : intNum(e);
  if (ult && evs) for (let x = m + 1; x < Math.min(evs.length, m + 4) && n == null; x++) { const e2 = evs[x]; if (e2.a === e.a && e2.k !== 'combo' && e2.k !== 'ult') n = intNum(e2); }
  const rx = []; if (evs) for (let x = m + 1; x < Math.min(evs.length, m + 6); x++) { const e2 = evs[x]; if (!e2 || e2.k === 'end' || e2.k === 'need') break; if (e2.k === 'react' && e2.by === e.a && e2.n) rx.push({ n: e2.n, el: e2.el }); else if (e2.a != null && INTK.has(e2.k) && !e2.follow && !e2.src) break; } /* 26/12 : réaction annoncée AVANT (Conduction, Choc thermique…) */
  return { ic, id, q: Math.max(0, Math.min(4, q || 0)), n: n != null ? Math.round(n) : null, heal, ult, t: 0, rx };
}
const RXIC = { eclair:'⚡', feu:'🔥', givre:'❄️', poison:'☠️' };
/* 28/12 : la carte active qui va agir DESCEND de la barre des cartes actives (en haut) jusqu'à sa place dans la file au-dessus du cogneur ; replié : depuis le haut de l'arène, côté du cogneur */
function intSrc(w, id){ try { const box = badgeBox[w], r = id && box && !box.hidden ? box.querySelector('.badge[data-k="' + id + '"]') : null, c = cv.getBoundingClientRect();
  if (r) { const b = r.getBoundingClientRect(); if (b.width > 0 && K > 0) return { x: (b.left + b.width/2 - c.left)/K, y: (b.top + b.height/2 - c.top)/K - OY }; }
  return { x: w ? LW*0.8 : LW*0.2, y: -OY + 18 }; } catch (_) { return null; } }
function intentSet(evs, j){ if (!INTENT_ON) return; /* 28/12 : TOUTES les actions que le camp va enchaîner (cogneur + familiers) jusqu'à ce que l'adversaire reprenne la main, numérotées 1, 2, 3… au-dessus du COGNEUR (5 au plus) */
  const L = []; let who = null; for (let m = j; m < evs.length && L.length < 5; m++) { const e = evs[m]; if (!e || e.k === 'end') break; if ((e.k === 'burn' || e.k === 'tox') && fs[e.t]) { if (who == null) who = e.t; else if (e.t !== who) break; L.push({ ic: e.k === 'burn' ? '🔥' : e.bl ? '🩸' : '☠️', id: null, q: 0, n: e.dmg > 0 ? Math.round(e.dmg) : null, heal: 0, ult: false, t: 0, rx: [], dot: 1, who: e.t, rk: L.length + 1 }); continue; } /* 28/12 : poison, brûlure, saignement : leurs dégâts passent dans l'ordre, au début du tour de celui qui les subit */
    if ((e.k === 'frozen' || e.k === 'stunned') && fs[e.t] && !crowd) { if (who == null) who = e.t; else if (e.t !== who) break; L.push({ ic: e.k === 'frozen' ? '🧊' : '💫', id: null, q: 0, n: null, heal: 0, ult: false, t: 0, rx: [{ n: e.k === 'frozen' ? 'Dégel' : 'Se relève', el: e.k === 'frozen' ? 'ice' : 'bolt' }], who: e.t, rk: L.length + 1 }); if (L.length >= 1 && who === e.t) { /* 02/01 (demande du responsable) : son tour perdu (gel, étourdissement) est affiché comme SON action (« Dégel ») : ta file s'arrête là, puis reprend après */ } continue; }
    if (e.a == null || !(INTK.has(e.k) || e.k === 'pet') || e.follow || e.src || !fs[e.a]) continue; if (e.k === 'pet' && !(fs[e.a].pets && fs[e.a].pets[e.p])) continue; if (who == null) who = e.a; else if (e.a !== who) break; const it = intentOf(e, fs[e.a].f, evs, m); it.who = e.a; it.rk = L.length + 1; it.bgv = (e.bg && e.bg[e.a]) || null; L.push(it); }
  const old = INTENT; INTENT = [null, null]; const o0 = []; for (const h of old) for (let x = h; x; x = x.nx) o0.push(x);
  for (let q = 0; q < L.length; q++) { const it = L[q], o = o0.find(x => x.ic === it.ic && x.who === it.who && !x.__u); if (o) o.__u = 1; it.t0 = o ? o.t0 : performance.now(); if (o) it.src = o.src; else if (!it.pk && !it.dot) it.src = intSrc(it.who, it.id); if (q) L[q - 1].nx = it; }
  try { for (let w = 0; w < 2; w++) { const last = [...L].reverse().find(x => x.who === w && x.bgv); if (last && fs[w]) fs[w].bg = last.bgv; } } catch (_) {} /* 02/01 (retour du responsable) : l'état des sacs suit la FILE affichée : quand une action du tour suivant entre dans la file, le sac est déjà dégrisé (avant : il ne l'était qu'au moment où l'action partait) */
  try { for (let w = 0; w < 2; w++) { const box = badgeBox[w]; if (!box) continue; const ids = new Set(L.filter(x => x.who === w && x.id).map(x => x.id)); box.querySelectorAll('.badge[data-k]').forEach(bt => { if (ids.has(bt.dataset.k)) bt.dataset.pre = '1'; else delete bt.dataset.pre; }); } if (typeof cdBadges === 'function') cdBadges(); } catch (_) {} /* 29/12 : dès que l'icône quitte la barre des cartes actives, sa carte est GRISÉE (data-pre) jusqu'à ce que l'action soit jouée (le sac prend ensuite le relais) */
  if (L.length) INTENT[L[0].who] = L[0]; }
function intentSetM(evs, j){ if (!INTENT_ON || !crowd) return; /* 22/12 : mêlée / multi : l'icône de la PROCHAINE action (un seul cogneur à la fois, comme en duel) au-dessus de sa tête, pendant l'action en cours */
  let nxt = null; for (let m = j; m < evs.length; m++) { const e = evs[m]; if (!e || e.k === 'end' || e.k === 'need') break; if (e.a == null || !INTK.has(e.k) || e.follow || e.src || !crowd[e.a] || crowd[e.a].ko) continue; nxt = intentOf(e, crowd[e.a].f, evs, m); nxt.who = e.a; break; }
  const old = INTENT; INTENT = new Array(crowd.length).fill(null); if (nxt) { const o = old[nxt.who]; nxt.t0 = o && o.ic === nxt.ic ? o.t0 : performance.now(); INTENT[nxt.who] = nxt; } }
function intentHide(e){ if (e && (e.k === 'frozen' || e.k === 'stunned') && e.t != null) INTENT[e.t] = null; if (e && e.a != null && (INTK.has(e.k) || (e.k === 'pet' && !crowd)) && !e.follow && !e.src) INTENT[e.a] = null; }
/* 28/12 : la pastille d'action VOLE jusqu'à ce qui déclenche l'action (familier, arme, ciel pour foudre/météore/tornade, mains du lanceur pour les autres sorts), puis l'action part ; retourne la durée d'attente (temps de jeu) */
const INTSKY = new Set(['bolt', 'meteor', 'tornado', 'timestop']);
function intentFly(it, e){ try { const s = fs[e.a], d = fs[1 - e.a]; if (!s || !d) return 0; const dir = e.a === 0 ? 1 : -1, k = s.k; let tx, ty;
  if (e.k === 'pet') { const p = s.pets && s.pets[e.p]; if (!p) return 0; tx = p.x; ty = p.y - 30*(p.k || 0.5)*2; }
  else if (INTSKY.has(e.k)) { tx = d.x; ty = Math.max(10, HUD_END - OY + 24); }
  else if (e.k === 'melee' || e.k === 'smash' || e.k === 'shadow' || e.k === 'steal' || e.k === 'wt' || e.k === 'net') { tx = s.x + dir*34*k; ty = s.y - 96*k; }
  else { tx = s.x + dir*22*k; ty = s.y - 112*k; }
  const dur = 300/(speed || 1); it.fly = { t0: performance.now(), dur, tx, ty }; return 300; } catch (_) { return 0; } }
function intentClear(){ INTENT = [null, null]; }
function intentDraw(now){
  if (INTENT_ON && crowd) { for (let i = 0; i < crowd.length; i++) { const it = INTENT[i], s = crowd[i]; if (!it || !s || s.ko || s.hp <= 0) continue;
      const r = Math.max(12, Math.min(17, 13*Math.sqrt(Math.max(0.8, s.k)))), cx = s.x, cy = s.y - (s.jump || 0) - 170*s.k - 12 - 46 - (crowdSmall() ? 12 : 0), col = RAR[it.q].c, pu = 0.5 + 0.5*Math.sin(now*0.006 + i), pop = Math.min(1, (performance.now() - (it.t0 || 0))/180);
      ctx.save(); ctx.translate(cx, cy); ctx.scale(0.6 + 0.4*pop, 0.6 + 0.4*pop); ctx.globalAlpha = pop;
      if (it.ult) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const ar = r*(2 + 0.3*pu), gr = ctx.createRadialGradient(0, 0, r*0.4, 0, 0, ar); gr.addColorStop(0, 'rgba(255,230,120,.85)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, ar, 0, 7); ctx.fill(); ctx.restore(); }
      ctx.beginPath(); ctx.arc(0, 0, r + 1.5, 0, 7); ctx.fillStyle = 'rgba(25,15,10,.92)'; ctx.fill(); ctx.lineWidth = it.ult ? 3.5 : 3; ctx.strokeStyle = col; ctx.stroke();
      ctx.font = `${Math.round(r*1.1)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(it.ic, 0, 1);
      const tx = it.heal ? '+' + it.heal : it.n != null ? String(it.n) : ''; if (tx) { ctx.font = `${Math.round(r*0.85)}px "Luckiest Guy", Impact, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeText(tx, r + 4, 1); ctx.fillStyle = it.heal ? '#7be58a' : '#ffd66b'; ctx.fillText(tx, r + 4, 1); }
      ctx.restore(); }
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; return; }
  if (!INTENT_ON || crowd || fs.length !== 2) return;
  for (let w = 0; w < 2; w++) { const s = fs[w]; if (!s || s.down || s.ko || s.hp <= 0) continue; const chain = []; for (let x = INTENT[w]; x; x = x.nx) chain.push(x); const n = chain.length; if (!n) continue;
   const fit = Math.min(1, 4.6/Math.max(1, n)*0.9 + 0.12), k = s.k, rb = Math.max(18, Math.min(26, 20*Math.sqrt(Math.max(0.8, k)))), gap = 2*rb*fit*1.18;
   for (let q = 0; q < n; q++) { const it = chain[q], i = w, pp = null, isP = !!it.pk;
    const r = isP || it.dot ? rb*0.86 : rb; let cx = Math.max(r + 6, Math.min(LW - r - 6, s.x + (w ? 1 : -1)*(q - (n - 1)/2)*gap)) /* 28/12 : ta file va de la DROITE vers la gauche (miroir de celle de l'adversaire, gauche → droite) */, cy = Math.max(HUD_END + 36 - OY + rb, s.y - 192*k - rb*1.35), fp = 0; if (it.fly) { fp = Math.min(1, (performance.now() - it.fly.t0)/it.fly.dur); const ee = fp*fp*(3 - 2*fp); cx += (it.fly.tx - cx)*ee; cy += (it.fly.ty - cy)*ee; } let ap = 1; if (it.src && !fp) { ap = Math.min(1, (performance.now() - (it.t0 || 0))/(520/(speed || 1))); if (ap < 1) { const e2 = 1 - Math.pow(1 - ap, 3); cx = it.src.x + (cx - it.src.x)*e2; cy = it.src.y + (cy - it.src.y)*e2 - Math.sin(Math.PI*ap)*16; } }
    const col = RAR[it.q].c, pu = 0.5 + 0.5*Math.sin(now*0.006 + q), pop = it.src && ap < 1 ? Math.min(1, ap*4) : Math.min(1, (performance.now() - (it.t0 || 0))/180);
    if (it.src && ap < 1 && !reduce) { ctx.save(); ctx.globalAlpha = 0.35*(1 - ap); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(it.src.x, it.src.y); ctx.lineTo(cx, cy); ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.translate(cx, cy); const rk2 = fit*(q ? 0.94 : 1)*(1 - 0.4*fp); ctx.scale((0.6 + 0.4*pop)*rk2, (0.6 + 0.4*pop)*rk2); ctx.globalAlpha = pop;
    if (it.ult) { /* aura animée, voyante : ultime */
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const ar = r*(2.3 + 0.4*pu), gr = ctx.createRadialGradient(0, 0, r*0.4, 0, 0, ar); gr.addColorStop(0, 'rgba(255,230,120,.85)'); gr.addColorStop(0.5, col + '88'); gr.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, ar, 0, 7); ctx.fill();
      ctx.rotate(now*0.0016); ctx.fillStyle = 'rgba(255,240,170,.55)'; for (let q = 0; q < 8; q++) { ctx.rotate(Math.PI/4); ctx.beginPath(); ctx.moveTo(r*1.1, -2.5); ctx.lineTo(r*(2.1 + 0.5*pu), 0); ctx.lineTo(r*1.1, 2.5); ctx.closePath(); ctx.fill(); } ctx.restore(); }
    if (it.dot) { /* 30/12 : un effet SUBI (brûlure, poison, saignement) n'est pas une action : losange pointillé teinté de l'état, sans pastille de rang */
      const dc = /🔥/.test(it.ic) ? '#ff8a3a' : /🩸/.test(it.ic) ? '#e04848' : '#6fd36b', d = r*1.25; ctx.beginPath(); ctx.moveTo(0, -d - 3); ctx.lineTo(d + 3, 0); ctx.lineTo(0, d + 3); ctx.lineTo(-d - 3, 0); ctx.closePath(); ctx.fillStyle = 'rgba(25,15,10,.92)'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = dc; ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = `${Math.round(r*1.05)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(it.ic, 0, 1.5);
      const tx0 = it.n != null ? String(it.n) : ''; if (tx0) { ctx.font = `${Math.round(r*0.95)}px "Luckiest Guy", Impact, sans-serif`; ctx.textBaseline = 'alphabetic'; ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeText('−' + tx0, 0, d + 19); ctx.fillStyle = dc; ctx.fillText('−' + tx0, 0, d + 19); }
      ctx.restore(); continue; }
    ctx.beginPath(); ctx.arc(0, 0, r + 2, 0, 7); ctx.fillStyle = 'rgba(25,15,10,.92)'; ctx.fill(); ctx.lineWidth = it.ult ? 5 : 4; ctx.strokeStyle = col; ctx.stroke();
    ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r + 4.5, 0, 7); ctx.stroke();
    ctx.font = `${Math.round(r*1.15)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(it.ic, 0, 1.5); { const br = Math.max(8, r*0.46), bx = -r - 1, by = -r - 1; ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fillStyle = (q + 1) === 2 ? '#3a4a6a' : '#ffd24a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); ctx.font = `${Math.round(br*1.25)}px "Luckiest Guy", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = (q + 1) === 2 ? '#fff' : '#2a1608'; ctx.fillText(String(q + 1), bx, by + 1); }
    const tx = it.heal ? '+' + it.heal : it.n != null ? String(it.n) : ''; if (tx) { ctx.font = `${Math.round(r*0.95)}px "Luckiest Guy", Impact, sans-serif`; ctx.textBaseline = 'alphabetic'; ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeText(tx, 0, r + 17); ctx.fillStyle = it.heal ? '#7be58a' : '#ffd66b'; ctx.fillText(tx, 0, r + 17); }
    if (it.rx && it.rx.length) { const rt = it.rx.map(x => (RXIC[x.el] || '✨') + ' ' + x.n).join(' · '); ctx.font = `700 ${Math.max(11, Math.round(r*0.62))}px system-ui, sans-serif`; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center'; ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.strokeText(rt, 0, r + (tx ? 36 : 22)); ctx.fillStyle = '#ffe9a8'; ctx.fillText(rt, 0, r + (tx ? 36 : 22)); }
    ctx.restore(); } }
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
}
