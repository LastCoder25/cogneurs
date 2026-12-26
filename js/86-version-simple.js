/* 27/12 : VERSION SIMPLIFIÉE (test) — un cogneur niveau 0 contre un cogneur adverse, rien d'autre.
   Seulement des SORTS et des ARMES, une seule version de chacun (pas de rareté, pas d'évolution, pas de familier, pas de passif),
   aucune limite de cartes, mais chaque sort et chaque arme ne sert QU'UNE FOIS par combat (VSIMP, js/30). À chaque victoire : une nouvelle carte, qui se cumule.
   État dans localStorage (clé cogneurs-vs) : n'entre jamais dans la sauvegarde du jeu. */
const VS = { K:'cogneurs-vs', SP:['feu','givre','eclair','poison','meteore','bombe','tornade','temps'], WP:['epee','dague','lance','trident','hache','marteau','arc','fleau','boomerang','shuriken','hallebarde','baton','fouet','gourdin'] };
const vsSp = () => VS.SP.filter(k => SK[k]), vsWp = () => VS.WP.filter(k => SK[k] && isWpn(k) && !isShield(k));
function vsLoad(){ try { const o = JSON.parse(localStorage.getItem(VS.K)); if (o && Number.isInteger(o.lvl) && Array.isArray(o.sk)) { const all = new Set([...vsSp(), ...vsWp()]); o.sk = o.sk.filter(k => all.has(k)); o.lvl = Math.max(0, Math.min(200, o.lvl)); return o; } } catch (_) {} return { lvl:0, sk:[], w:0, l:0 }; }
function vsSave(S){ try { localStorage.setItem(VS.K, JSON.stringify(S)); } catch (_) {} }
function vsFighter(name, seed, lvl, cards){
  const b = newFighter(name, 'm', String(seed), 'humain'); b.sk = cards.slice(); b.lvl = lvl + 1; b.sq = {}; b.wq = {}; // niveau d'affichage 0 = niveau moteur 1 ; toutes les cartes à la rareté de base
  for (const id of cards) { if (isWpn(id)) b.wq[id] = 0; else b.sq[id] = 0; }
  lvGrow(b, 1); return b;
}
const vsMix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random()*(i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function vsOffer(S){ // 3 cartes : au départ trois sorts ; ensuite un sort, une arme et une carte libre
  const sp = vsMix(vsSp().filter(k => !S.sk.includes(k))), wp = vsMix(vsWp().filter(k => !S.sk.includes(k)));
  if (!S.sk.length) return sp.slice(0, 3);
  const o = []; if (sp.length) o.push(sp.shift()); if (wp.length) o.push(wp.shift()); const rest = vsMix([...sp, ...wp]); while (o.length < 3 && rest.length) o.push(rest.shift());
  return vsMix(o);
}
const vsIco = id => (typeof ICO !== 'undefined' && ICO[id]) || (isWpn(id) ? '🗡️' : '✨');
const vsTag = id => isWpn(id) ? `🗡️ Arme · ${SK[id].two ? '2 mains' : '1 main'}` : '✨ Sort';
function vsChips(S){ return S.sk.length ? S.sk.map(id => `<span class="vsch ${isWpn(id) ? 'w' : 's'}" title="${esc(SK[id].n)}"><i aria-hidden="true">${vsIco(id)}</i>${esc(SK[id].n)}</span>`).join('') : '<span class="small dim">Aucune carte</span>'; }
function vsOpen(){
  const S = vsLoad(), pick = S.sk.length < S.lvl + 1;
  if (pick) {
    const O = vsOffer(S), first = !S.sk.length;
    openOv(`<h2 id="ovt">🧪 ${first ? 'Choisis ton premier sort' : `Niveau ${S.lvl} : une nouvelle carte`}</h2>
      <div class="vsc3">${O.map(id => `<button type="button" class="vsc ${isWpn(id) ? 'w' : 's'}" data-vc="${id}"><span class="vsci" aria-hidden="true">${vsIco(id)}</span><span class="vsct"><b>${esc(SK[id].n)}</b><em>${vsTag(id)}</em><small>${esc(SK[id].d || '')}</small></span></button>`).join('')}</div>
      <p class="small dim vsnote">Une seule version, sans rareté. Utilisable une fois par combat.</p>
      <div class="row"><button type="button" id="vsx">Fermer</button></div>`);
    ovc.querySelectorAll('[data-vc]').forEach(bt => bt.addEventListener('click', () => { const S2 = vsLoad(); S2.sk.push(bt.dataset.vc); vsSave(S2); closeOv(); vsOpen(); }));
  } else {
    openOv(`<h2 id="ovt">🧪 Version simplifiée</h2>
      <div class="vshd"><b>Niveau ${S.lvl}</b><span>${S.w} victoire${S.w > 1 ? 's' : ''} · ${S.l} défaite${S.l > 1 ? 's' : ''}</span></div>
      <p class="small dim">Un cogneur contre un cogneur. Pas de rareté, pas d’évolution, pas de familier. Chaque sort et chaque arme ne sert <b>qu’une fois</b> par combat, ensuite il frappe à mains nues.</p>
      <div class="vsdeck">${vsChips(S)}</div>
      <div class="row" style="gap:8px"><button type="button" class="go" id="vsgo" data-autofocus>⚔️ Combattre</button><button type="button" id="vsrs">↺ Recommencer</button><button type="button" id="vsx">Fermer</button></div>`);
    ovc.querySelector('#vsgo').addEventListener('click', vsFight);
    ovc.querySelector('#vsrs').addEventListener('click', e => askSure(e.currentTarget, 'Confirmer : tout effacer', () => { vsSave({ lvl:0, sk:[], w:0, l:0 }); closeOv(); vsOpen(); }));
  }
  const x = ovc.querySelector('#vsx'); if (x) x.addEventListener('click', closeOv);
}
async function vsFight(){
  if (busy) return; const S = vsLoad(); closeOv();
  const b = vsFighter('Toi', 101 + S.lvl, S.lvl, S.sk), n = S.sk.length, pool = vsMix([...vsSp(), ...vsWp()]);
  const foe = vsFighter('Rival', Math.floor(Math.random()*1e6), S.lvl, pool.slice(0, n)); // même niveau, autant de cartes tirées au hasard
  let result = null; const cap = ACTCAP.on; ACTCAP.on = false; VSIMP = true;
  busy = true; skipNow = false; quiet = false; document.body.classList.add('fighting'); if (!arenaFresh) rollArena(); arenaFresh = false; setFighters(b, foe); hint.textContent = `Version simplifiée : niveau ${S.lvl}`; speed = baseSpeed;
  try {
    let evs; try { evs = simulate(b, foe); } finally { VSIMP = false; }
    for (const e of evs) { await play(e); if (!e.more) await wait(170); }
    const last = evs[evs.length - 1]; if (last && last.k === 'end') result = last.win === 0;
  } catch (err) { console.warn('version simple', err && err.stack); VSIMP = false; }
  finally { ACTCAP.on = cap; VSIMP = false; busy = false; document.body.classList.remove('fighting'); }
  idle(); refresh();
  if (result == null) return;
  const S2 = vsLoad(); if (result) { S2.w++; S2.lvl++; } else S2.l++; vsSave(S2);
  openOv(`<h2 id="ovt" class="res ${result ? 'win' : 'loss'}">${result ? 'Victoire !' : 'Défaite…'}</h2><p class="small dim">${result ? `Niveau ${S2.lvl} : tu choisis une nouvelle carte.` : 'Même niveau, nouvel adversaire.'}</p><div class="row" style="gap:8px"><button type="button" class="go" id="vsn" data-autofocus>${result ? '🃏 Choisir ma carte' : '⚔️ Réessayer'}</button><button type="button" id="vsx">Fermer</button></div>`);
  ovc.querySelector('#vsn').addEventListener('click', () => { closeOv(); if (result) vsOpen(); else vsFight(); }); ovc.querySelector('#vsx').addEventListener('click', closeOv);
}
