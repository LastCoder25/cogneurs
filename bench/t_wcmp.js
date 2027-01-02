// comparaison d'arme du butin (même arme, rareté supérieure) : capture
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:+process.argv[2]||326,height:700},deviceScaleFactor:2}); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
const h=await pg.evaluate(()=>{ const b=__B.player(12,'armes2'); b.name='Cmp'; st.roster=[b]; b.sk=b.sk.filter(k=>!isWpn(k)); b.sk.push('fouet'); b.wq={fouet:0};
 const d={t:'w',e:{id:'fouet',q:2,l:14}}; return lootStatChips(b,d); });
await pg.evaluate(h=>{ document.body.innerHTML='<div style="padding:10px;max-width:320px;color:#f3e6cf;background:#2a1a0e">'+h+'</div>'; },h);
await pg.screenshot({path:'/tmp/wcmp.png'}); console.log(h.length, er); await br.close(); })();
