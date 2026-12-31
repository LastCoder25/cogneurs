// bilans de fin de combat (victoire / défaite / égalité) à une largeur : node shot_bil.js 326 → /tmp/bil_<W>_<cas>.png
const { chromium } = require('playwright'); const W = +process.argv[2] || 326;
(async()=>{ const br=await chromium.launch(); const errs=[];
for (const cas of (process.argv[3]||'win,loss,draw').split(',')) { const pg=await br.newPage({viewport:{width:W,height:760}}); pg.on('pageerror',e=>errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:__dirname+'/lib.js'});
 const info=await pg.evaluate(async(cas)=>{ st.tuto='done'; ovEl.hidden=true; const b=__B.player(12,'hasard'); b.name='Vilbo'; b.fights=5; st.roster.push(b); cur=st.roster.length-1;
  const r=makeRival(cas==='win'?6:cas==='loss'?24:12,'humain',0); b.rivals=[r]; b.rvv=RIV_VER; b.rvSig=null;
  if (cas==='draw') { const s0=simulate; window.simulate=function(){ const e=s0.apply(this,arguments); const l=e[e.length-1]; if (l) { l.win=1; l.dbl=1; l.dr=1; } return e; }; }
  busy=false; baseSpeed=3; speed=3; await Promise.race([startFight(0), new Promise(r=>setTimeout(r,60000))]); await new Promise(r=>setTimeout(r,2500));
  return (ovc.innerText||'').replace(/\n+/g,' ').slice(0,160); }, cas);
 await pg.screenshot({path:`/tmp/bil_${W}_${cas}.png`}); console.log(cas, info); await pg.close(); }
console.log('erreurs', JSON.stringify(errs)); await br.close(); })();
