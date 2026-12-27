// ---- 17/12 : DUEL MANUEL (prototype) — tu choisis chaque action de ton cogneur (tuiles), l'adversaire (Boulon) est piloté par le moteur. Hors ligne.
// Principe : le moteur est déterministe (graine fixe) ; à chaque nouveau choix on le REJOUE avec la liste des choix déjà faits (MANU.ch) ; il s'arrête à la prochaine décision (événement « need ») et on n'anime que les nouveaux événements.
const MDK = { atk:['Arme', '#e8b04a'], wt:['Technique', '#e07a3a'], sp:['Sort', '#6aa8ff'], ult:['Ultime', '#c070ff'], xs:['Soutien', '#5cc99b'] };
function manPanel(need, turn){
  document.getElementById('mdp')?.remove();
  const el = document.createElement('div'); el.id = 'mdp'; el.className = 'mdp'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Tes actions');
  const b = need.tiles, nm = t => t.t === 'atk' ? 'Attaque' : t.t === 'ult' ? SK[t.u].n : t.t === 'xs' ? xsName(t) : SK[t.id].n;
  const ic = t => t.t === 'atk' ? '⚔️' : t.t === 'ult' ? (ICO[t.u] || '🌟') : t.t === 'xs' ? xsIco(t) : (ICO[t.id] || '✨');
  const sub = t => t.t === 'atk' ? 'Coup d’arme' : t.t === 'ult' ? (t.ok ? 'Prêt !' : t.pc + ' %') : t.ok ? (t.z ? '💥 Zone' : 'Prêt') : t.cd ? '⏳ ' + t.cd + ' tour' + (t.cd > 1 ? 's' : '') : (t.why || '—');
  el.innerHTML = `<div class="mdh"><b>${typeof turn === 'string' ? esc(turn) : 'Tour ' + turn + ' · à toi !'}</b><button type="button" id="mdq" class="mdq">Abandonner</button></div><div class="mdd" id="mdd" aria-live="polite">Touche une action pour la lancer.</div><div class="mdg">${b.map((t, i) => `<button type="button" class="mdt ${t.t}${t.ok ? '' : ' off'}" data-i="${i}"${t.ok ? '' : ' aria-disabled="true"'} style="--k:${MDK[t.t][1]}"><span class="mdi" aria-hidden="true">${ic(t)}</span><span class="mdn">${esc(nm(t))}</span><small>${esc(sub(t))}</small><em>${MDK[t.t][0]}</em></button>`).join('')}</div>`;
  document.body.appendChild(el); return el;
}
/* choix de la cible d'une attaque ciblée (mêlée manuelle) : une tuile par adversaire debout, réponse « t<indice> » */
function manAskTgt(need, turn){
  return new Promise(res => {
    document.getElementById('mdp')?.remove();
    const el = document.createElement('div'); el.id = 'mdp'; el.className = 'mdp mdtg'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Choisis ta cible');
    const mn = need.mv === 'atk' ? 'Attaque' : (SK[need.mv] || {}).n || '';
    el.innerHTML = `<div class="mdh"><button type="button" id="mdb" class="mdq mdb">← Retour</button><button type="button" id="mdq" class="mdq">Abandonner</button></div><div class="mdd on"><b>🎯 Qui vises-tu avec ${esc(mn)} ?</b></div><div class="mdg mdgt">${need.tgt.map((t, i) => { const pc = Math.max(0, Math.min(100, Math.round(100*t.hp/Math.max(1, t.mx)))); return `<button type="button" class="mdt mdc" data-t="${t.pet ? 'p' + t.pi : t.i}" style="--k:${t.pet ? '#d9a441' : '#e8584a'}"><span class="mdi" aria-hidden="true">${t.pet ? '🐾' : '🎯'}</span><span class="mdn">${esc(t.n || 'Adversaire')}</span><i class="mdhp"><u style="width:${pc}%"></u></i><small>${t.hp} PV${t.st ? ' · ' + esc(t.st) : ''}</small>${t.i === need.d ? '<em>Auto</em>' : ''}</button>`; }).join('')}</div>`;
    document.body.appendChild(el);
    el.querySelectorAll('.mdc').forEach(bt => bt.addEventListener('click', () => { el.remove(); res((/^p/.test(bt.dataset.t) ? '' : 't') + bt.dataset.t); }));
    el.querySelector('#mdq').addEventListener('click', () => { el.remove(); res(null); });
    el.querySelector('#mdb').addEventListener('click', () => { el.remove(); res('<'); }); /* retour : on annule l'action choisie et on revient aux tuiles */
    const f = el.querySelector('.mdc'); if (f) try { f.focus({ preventScroll:true }); } catch (_) {}
  });
}
/* délai de réflexion (combat en direct : l'ami attend) : passé 45 s, action automatique (attaque / cible automatique) ; le décompte s'affiche sous 15 s */
function manAsk(need, turn, secs){
  const p = manAsk0(need, turn); if (!secs) return p;
  return new Promise(res => { let left = secs; const iv = setInterval(() => { left--; const h = document.querySelector('#mdp .mdh b'); if (h && left <= 15 && left > 0) { h.dataset.b = h.dataset.b || h.textContent; h.textContent = h.dataset.b + ' · ⏱ ' + left + ' s'; } if (left <= 0) { clearInterval(iv); document.getElementById('mdp')?.remove(); res(need.tgt ? 't' + need.d : 'atk'); } }, 1000); p.then(c => { clearInterval(iv); res(c); }); });
}
function manAsk0(need, turn){
  if (need.tgt) return manAskTgt(need, turn);
  return new Promise(res => {
    const el = manPanel(need, turn);
    const dd = el.querySelector('#mdd'); let sel = -1;
    const descOf = t => t.t === 'atk' ? 'Ton coup de base (magique pour un Mage, un Soigneur ou un Empoisonneur) ; ton coup d’arme normal (tes deux armes frappent à tour de rôle si tu en portes deux).' : t.t === 'xs' ? (t.k === 'potion' ? (SK.potion || {}).d || '' : ((XSUP[t.k] || {}).d || '').replace(/\{[gh]\}/g, 'une part')) : (SK[t.t === 'ult' ? t.u : t.id] || {}).d || '';
    el.querySelectorAll('.mdt').forEach(bt => { const t = need.tiles[+bt.dataset.i]; bt.title = nameOf(t) + ' : ' + descOf(t);
      bt.addEventListener('click', () => { /* un toucher = l'action part (les cibles sont demandées ensuite s'il y en a plusieurs) ; indisponible : on dit pourquoi */
        if (t.ok) { el.remove(); res(t.id); return; }
        dd.innerHTML = `<b>${esc(nameOf(t))}</b>` + `<p class="mdw">${t.cd ? `⏳ Encore ${t.cd} tour${t.cd > 1 ? 's' : ''} de recharge.` : esc(t.why || 'Pas disponible.')}</p>`; dd.classList.add('on'); }); });
    el.querySelector('#mdq').addEventListener('click', () => { el.remove(); res(null); });
    const f = el.querySelector('.mdt:not(.off)'); if (f) try { f.focus({ preventScroll:true }); } catch (_) {}
  });
}
const xsName = t => t.k === 'potion' ? SK.potion.n : (XSUP[t.k] || {}).n || t.k, xsIco = t => t.k === 'potion' ? (ICO.potion || '🧪') : (XSUP[t.k] || {}).ic || '🤝';
const nameOf = t => t.t === 'atk' ? 'Attaque' : t.t === 'ult' ? SK[t.u].n : t.t === 'xs' ? xsName(t) : SK[t.id].n;
/* décompte 5-4-3-2-1 puis « FIGHT ! » avant le 1er coup (le bot n'attaque plus d'emblée) */
async function manCountdown(b, foe){
  const o = document.createElement('div'); o.id = 'mcd'; o.setAttribute('role', 'status'); o.setAttribute('aria-live', 'assertive');
  o.innerHTML = `<div class="mcdv"><span>${esc(b.name)}</span><i>VS</i><span>${esc(foe.name)}</span></div><div class="mcdn" id="mcdn">5</div>`; document.body.appendChild(o);
  const n = o.querySelector('#mcdn');
  for (let i = 5; i >= 1; i--) { n.textContent = i; n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); try { sfx('tick'); } catch (_) {} await new Promise(r => setTimeout(r, 1000)); }
  n.textContent = 'FIGHT !'; n.classList.remove('pop'); n.classList.add('fight'); void n.offsetWidth; try { sfx('rare'); } catch (_) {}
  await new Promise(r => setTimeout(r, 900)); o.classList.add('out'); await new Promise(r => setTimeout(r, 250)); o.remove();
}
async function manDuel(b){
  if (busy || !b) return; closeOv();
  let foe = makeRival(Math.max(1, b.lvl)); foe.name = LBOT.p; try { hint.textContent = 'Boulon se prépare…'; await wait(30); foe = calibrate(b, foe, 0.4); foe.name = LBOT.p; } catch (e) { console.warn('calibrage', e); } // Boulon est calibré sur ton niveau (le moteur te fait jouer « au hasard » : 40 % de victoires pour lui = un vrai défi quand tu choisis bien)
  const sd = 1 + Math.floor(Math.random()*2000000000), ch = []; let shown = 0, turn = 0, result = null;
  busy = true; skipNow = false; quiet = false; document.body.classList.add('fighting'); if (!arenaFresh) rollArena(); arenaFresh = false; setFighters(b, foe);
  hint.textContent = `Duel manuel : ${b.name} contre ${foe.name}`; speed = baseSpeed;
  try {
    await manCountdown(b, foe);
    for (;;) {
      const orig = Math.random; Math.random = seeded(sd); MANU = { side:0, ch:ch.slice(), pos:0, need:null }; let evs, need;
      try { evs = simulate(b, foe); } finally { Math.random = orig; need = MANU.need; MANU = null; }
      for (let j = shown; j < evs.length; j++) { const e = evs[j]; if (e.k === 'need') break; await play(e); try { if (G.dark > 0.01) tween(G, { dark:0 }, 250); } catch (_) {} if (!e.more) await wait(170); shown = j + 1; }
      const last = evs[evs.length - 1];
      if (last.k === 'end') { result = last.win === 0; break; }
      turn = ch.length + 1;
      const c = await manAsk(last, turn); if (c == null) break; if (c === '<') ch.pop(); else ch.push(c);
    }
  } catch (err) { console.warn('duel manuel', err && err.stack); }
  finally { MANU = null; document.getElementById('mdp')?.remove(); busy = false; document.body.classList.remove('fighting'); }
  idle(); refresh();
  if (result == null) return;
  openOv(`<h2 id="ovt" class="res ${result ? 'win' : 'loss'}">${result ? 'Victoire !' : 'Défaite…'}</h2><p class="small dim">Duel manuel d’essai : ni XP ni jeton. ${ch.length} action${ch.length > 1 ? 's' : ''} choisie${ch.length > 1 ? 's' : ''}.</p><div class="row" style="gap:8px"><button type="button" class="go" id="mdr" data-autofocus>🥊 Rejouer</button><button type="button" id="mdc">Fermer</button></div>`);
  ovc.querySelector('#mdr').addEventListener('click', () => { closeOv(); manDuel(b); }); ovc.querySelector('#mdc').addEventListener('click', closeOv);
}

function duelsHtml(){ // encart « Duels » à part : bot (Boulon) et amis, sans jeton, sans XP
  return `<details class="box dunbox" data-dk="duels" style="--ac:#e0674f"${DUNOPEN.has('duels') ? ' open' : ''}><summary><span class="dic" aria-hidden="true">🥊</span><span class="dtx"><b>Duels</b><small>Boulon ou un ami · sans jeton ni XP</small></span><span class="chev" aria-hidden="true">›</span></summary>
    ${fh('duel', '🥊', '<b>Duel manuel</b> : à chaque tour, choisis ton action (arme, technique, sort, ultime). Les sorts ont une recharge. Sans jeton ni XP.')}<p class="small dim" style="margin:6px 0">🥊 <b>Duel manuel</b> (essai) : tu choisis chaque action, Boulon se défend (calibré sur toi).</p>
    <div class="row"><button type="button" class="xstm" id="xmdl">🥊 Duel manuel contre Boulon</button></div>
    <div class="row"><button type="button" class="xstm" id="xvs">🧪 Version simplifiée (test)</button></div>
    <p class="small dim" style="margin:10px 0 6px">👥 <b>Amis</b> : défis amicaux et duels en direct depuis leur fiche.</p>
    <div class="row"><button type="button" class="xstm" id="xdfr">👥 Mes amis</button></div></details>`;
}

/* ---------- 17/12 : combat MANUEL en plus de l'auto (Traversée solo, expéditions) ---------- */
/* pilote : rejoue le moteur (graine fixe) avec les choix déjà faits ; fight / meleeFight l'appellent à chaque événement « need » */
function manDrv(sim, sd, mk, lab, rem){
  const ch = rem && rem.ch0 ? rem.ch0.slice() : [], run = () => { const o = Math.random; Math.random = seeded(sd); MANU = mk(ch.slice()); try { return sim(); } finally { Math.random = o; MANU = null; } };
  const d = { ch, lw:null, evs:null, next: async e => {
    let c;
    if (rem && !rem.mine(e)) { c = await manWaitRemote(rem, ch, e); if (c == null) { d.lw = rem.them; return null; } } /* l'ami s'est retiré ou n'a pas joué à temps : défaite de son côté */
    else { c = await manAsk(e, lab(e), rem ? 45 : 0); document.getElementById('mdp')?.remove(); if (rem) rem.send(ch.length, c); if (c == null) { d.lw = rem ? rem.me : null; return null; } }
    if (c === '<') ch.pop(); else ch.push(c);
    if (rem && rem.save) rem.save(ch);
    return run(); } };
  d.evs = run(); return d;
}
/* ---------- 18/12 : combat MANUEL EN DIRECT avec un ami : chaque joueur choisit pour SON cogneur, les deux jeux rejouent le même moteur (même graine) avec la même liste de choix ---------- */
/* chaque choix est envoyé { id, f (clé du combat), i (rang dans la liste), c } ; i = longueur de la liste AVANT le choix (un « < » retire le dernier) ; file ordonnée, les messages périmés (i ≠ longueur) sont ignorés */
const MCH = { q:{} };
function manRecv(m){
  if (!m || typeof m.id !== 'string' || m.id.length > 60 || typeof m.f !== 'string' || m.f.length > 60 || !Number.isInteger(m.i) || m.i < 0 || m.i > 3000) return;
  const c = m.c === null ? null : typeof m.c === 'string' && /^[\w:.<-]{1,40}$/.test(m.c) ? m.c : undefined; if (c === undefined) return;
  const k = m.id + '|' + m.f, Q = MCH.q[k] || (MCH.q[k] = { a:[], w:null }); if (Q.a.length < 400) Q.a.push({ i:m.i, c }); if (Q.w) { const w = Q.w; Q.w = null; w(); }
}
async function manWaitRemote(rem, ch, e){
  const k = rem.id + '|' + rem.f, Q = MCH.q[k] || (MCH.q[k] = { a:[], w:null }), t0 = Date.now();
  document.getElementById('mdp')?.remove();
  const el = document.createElement('div'); el.id = 'mdp'; el.className = 'mdp mdwait'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  el.innerHTML = `<div class="mdh"><b>⏳ ${esc(rem.pn)} choisit son action…</b></div>`; document.body.appendChild(el);
  try { for (;;) {
    while (Q.a.length) { const m = Q.a.shift(); if (m.i !== ch.length) continue; let c = m.c; if (c != null && c !== '<' && e.tiles && !e.tiles.some(t => t.id === c && t.ok)) c = 'atk'; return c; }
    const left = 50000 - (Date.now() - t0); if (left <= 0) return null;
    await new Promise(res => { const tm = setTimeout(() => { Q.w = null; res(); }, Math.min(left, 1000)); Q.w = () => { clearTimeout(tm); res(); }; });
  } } finally { el.remove(); }
}
/* o : { id, f, me (indice du côté local), pn (pseudo de l'ami), mine(e), other (uid), ch0 } */
function manRem(o){ return { id:o.id, f:o.f, pn:o.pn, me:o.me, them:1 - o.me, mine:o.mine, ch0:o.ch0, save:o.save, send:(i, c) => { try { liveTell(o.other, 'mch', { id:o.id, f:o.f, i, c }); } catch (_) {} } }; }
const manOn = () => !!st.man;
/* duel (Traversée solo) */
const manDrvDuel = (A, B, sd, rem) => manDrv(() => simulate(A, B), sd || (1 + Math.floor(Math.random()*2000000000)), ch => rem ? ({ both:1, ch, pos:0, need:null }) : ({ side:0, ch, pos:0, need:null }), e => 'À toi de jouer !', rem);
/* mêlée (expéditions) : who = noms des cogneurs pilotés (équipe 0) */
const manDrvMelee = (TS, foes, sd, who, rem) => manDrv(() => simulateMelee(TS, foes), sd, ch => ({ who:new Set(who), ch, pos:0, need:null }), e => { const n = TS[e.a] && TS[e.a].name; return n ? n + ' · à toi !' : 'À toi !'; }, rem);
/* interrupteur Auto / Manuel (encarts Traversée et Expédition) */
const manToggleHtml = () => `<button type="button" class="mdtog${st.man ? ' on' : ''}" data-mantog="1" aria-pressed="${st.man ? 'true' : 'false'}"><span aria-hidden="true">${st.man ? '🎮' : '🤖'}</span> Combats : <b>${st.man ? 'manuel' : 'auto'}</b><small>${st.man ? 'tu choisis chaque action' : 'touche pour jouer toi-même'}</small></button>`;
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-mantog]'); if (!t || busy) return; st.man = !st.man; save(); document.querySelectorAll('[data-mantog]').forEach(x => { x.outerHTML = manToggleHtml(); }); });
