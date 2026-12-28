// WLOOT : compétences martiales par famille pour les armes de race (robot)
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('x2')); WLOOT.on=true; window.__RACE='robot'; const o={};
 for (const w of ['r_clef','r_taser','r_canon']) { const b=__B.player(30,'hasard'); b.race='robot'; st.roster.push(b); b.sk=b.sk.filter(k=>!isWpn(k)&&k!=='bond'); b.sk.push(w,'bond'); delete b.sa; let n=0; for(let i=0;i<20;i++){ const ev=simulate(b, makeRival(30,'humain')); for(const e of ev||[]) if(e.a===0&&['smash','steal','net','shade'].includes(e.k)) n++; } o[w]={dormant:actDormant(b,'bond'),equipped:actEquipped(b).includes('bond')}; }
 return o; })), er);
await br.close(); })();
