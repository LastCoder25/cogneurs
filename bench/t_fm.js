const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e)));
 await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
 console.log(JSON.stringify(await pg.evaluate(()=>{ const o={}; for (const L of [5,10,30,60]) { o[L]={}; for (const prof of ['sorts2','armes2','hasard']) { let s=0,m=0,w=0; const R=8; for (let i=0;i<R;i++){ const b=__B.player(L,prof); const e=eff(b); s+=e.str; m+=e.mag; } o[L][prof]=[+(s/R).toFixed(1),+(m/R).toFixed(1)]; } } return o; })), er);
 await br.close(); })();
