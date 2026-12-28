const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('jack')); const o={}; for(const L of [10,30]){ for(const p of [0.9,0.2]){ let tot=0,big=0,N=2000; for(let i=0;i<N;i++){ const c=lootCount({lvl:L})+lootJack({__p:p}); tot+=c; if(c>=3)big++; } o['L'+L+'_p'+p]={moy:+(tot/N).toFixed(2),gros:big}; } } return o; })), er);
await br.close(); })();
