// étape 1 : plafonds séparés sorts/martiales (ACTCAP.split) — équipé par type, gain, simulation sans erreur
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('split')); const o={}; const b=__B.player(40,'hasard'); st.roster.push(b); 
 const cnt=f=>{ const e=actEquipped(f); return { s:e.filter(x=>actKind(x)==='s').length, m:e.filter(x=>actKind(x)==='m').length, tot:actCap(f) }; };
 o.off=cnt(b); b.sa=undefined; ACTCAP.split=true; BAG.wa=true; o.on=cnt(b);
 b.sk=[...new Set([...b.sk,'feu','givre','eclair','poison','meteore','bombe','tornade','temps','bond','rafale','ombre','filet'])]; o.owned=actOwned(b).length; o.on2=cnt(b);
 actGain(b,'cri'); o.afterGain=cnt(b); o.full=[actFull(b,'feu'),actFull(b,'bond')];
 let w=0,n=0; for(let i=0;i<30;i++){ const r=makeRival(42,'humain'); const ev=simulate(b,r); n++; if(ev[ev.length-1].win===0) w++; } o.win=w+'/'+n;
 ACTCAP.split=false; BAG.wa=false; return o; })), er);
await br.close(); })();
