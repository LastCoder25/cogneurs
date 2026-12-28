// étape 3 (suite) : compétences martiales par famille (WLOOT)
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('mf')); WLOOT.on=true; const o={};
 const b=__B.player(30,'armes2'); st.roster.push(b); b.sk=b.sk.filter(k=>!isWpn(k)&&!WT[k]&&!MSKF[k]); b.sa=undefined; b.sk.push('bond','ombre','filet','chaparde');
 o.dormantNoArm=['bond','ombre','filet','chaparde'].map(k=>actDormant(b,k));
 const cnt=(f,ids)=>{ let n=0; for(let i=0;i<12;i++){ const ev=simulate(f,makeRival(30,'humain')); n+=ev.filter(e=>e.a===0&&ids.includes(e.k)).length; } return n; };
 const kinds=['smash','net','steal','shade','ombre']; o.eventKeys=null;
 const ev0=simulate(b,makeRival(30,'humain')); o.kindsSeen=[...new Set(ev0.filter(e=>e.a===0).map(e=>e.k))];
 o.usedNoArm=cnt(b,kinds);
 b.sk.push('dague'); b.wq={...b.wq,dague:1};
 o.dormantDague=['bond','ombre','filet','chaparde'].map(k=>actDormant(b,k)); o.usedDague=cnt(b,kinds);
 o.pill=slotPill(b,{t:'sk',id:'bond'}); o.pillOk=/arme/.test(o.pill)||o.pill===''; return o; })), er);
await br.close(); })();
