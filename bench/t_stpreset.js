// remise à zéro des points (coût en éclats, compteur) + désactivation des cartes/pièces dont le prérequis n'est plus rempli
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), pg = await br.newPage({ viewport:{ width:390, height:800 } }), er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 const o = await pg.evaluate(async () => { ovEl.hidden = true; const r = {}; const b = __B.player(30, 'sorts2'); st.roster.length = 0; st.roster.push(b); cur = 0; stpPend(b); b.stp = { hp:10, str:0, agi:0, spd:0, mag:48 };
  const sp = b.sk.find(k => SPELL1.includes(k) && SK[k].k === 'Sort'); const M0 = reqTot(b).mag; r.mag0 = M0; SK[sp].req = { mag:M0 - 2 }; r.sp = sp; r.okBefore = reqOk(b, sp); r.eqBefore = actEquipped(b).includes(sp);
  const pas = b.sk.find(k => SK[k] && SK[k].k === 'Passif' && !SK[k].ult); SK[pas].req = { mag:M0 - 1 }; r.pas = pas;
  const it = { t:'g', it:{ k:'head', q:1, l:20, st:{ mag:3 }, req:{ mag:M0 - 3 } } }; b.gear = b.gear || {}; b.gear.head = it.it; r.gearOkBefore = gearOk(b, it.it);
  r.cost0 = stpResetCost(b); st.sh = r.cost0 - 1; r.noFunds = stpReset(b); st.sh = r.cost0 + 500; const rr = stpReset(b); r.reset = rr && { cost:rr.cost, off:rr.off, offG:rr.offG.length }; r.sh = st.sh; r.stp = JSON.stringify(b.stp); r.pend = stpPend(b); r.rsN = b.rsN; r.cost1 = stpResetCost(b);
  r.okAfter = reqOk(b, sp); r.eqAfter = actEquipped(b).includes(sp); r.gearOnBody = !!b.gear.head; r.dorm = actDormant(b, sp); r.chest = (b.loot || []).length + lootN(b);
  // simulation : la carte dormante ne se lance pas, le passif sans effet
  let n = 0, w = 0; for (let i = 0; i < 12; i++) { const e = simulate(b, makeRival(30, 'humain')); n += e.filter(x => x.a === 0 && x.sp === sp).length; } r.cast = n;
  // l'écran et le bouton
  b.stp = { hp:10, str:0, agi:0, spd:0, mag:20 }; st.sh = 900; openStatsScreen(b, () => {}); await new Promise(q => setTimeout(q, 300)); const bt = document.getElementById('stprs'); r.btn = bt ? bt.textContent.trim() : null; if (bt) { bt.click(); await new Promise(q => setTimeout(q, 100)); r.conf = bt.textContent.trim(); }
  return r; });
 await pg.screenshot({ path:'/tmp/stp/reset_390.png' }); console.log(JSON.stringify(o), er); await br.close(); })();
