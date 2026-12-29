const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
 console.log(JSON.stringify(await pg.evaluate(()=>{ const o={}; for (const L of [10,30,60]) for (const prof of ['sorts2','armes2']) { let d=0,PV=0,n=0,wt=0,sk=0; for (let i=0;i<8;i++){ const b=__B.player(L,prof); const r=dummyRun(b); d+=r.dmg; PV+=eff(b).hp; n++; sk+=b.sk.length; wt+=b.sk.filter(s=>WT[s]).length; } o[L+prof]={dmg20:Math.round(d/n),pv:Math.round(PV/n),cartes:+(sk/n).toFixed(1),techn:+(wt/n).toFixed(1)}; } return o; })));
 await br.close(); })();
