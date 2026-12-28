// WLOOT : arme sans niveau d'usage (toujours au plein développement), pas d'XP d'arme
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('wf')); const o={};
 const b=__B.player(30,'hasard'); b.name='Flat'; st.roster=[b]; b.sk=b.sk.filter(k=>!isWpn(k)); b.sk.push('hache'); b.lv={hache:1}; b.wp={hache:0}; b.wq={hache:2};
 WLOOT.on=false; o.offLvl1=+wDmg(b,'hache').toFixed(1); o.offFull=blkFull(b,'hache');
 WLOOT.on=true; o.onLv=lvOf(b,'hache'); o.onDmg=+wDmg(b,'hache').toFixed(1); o.onFull=blkFull(b,'hache');
 b.lv={hache:3}; b.wp={hache:3}; WLOOT.on=false; o.offMax=+wDmg(b,'hache').toFixed(1); WLOOT.on=true;
 const g=gainUse(b,{hache:50}); o.xpUps=g.length;
 let w=0; for(let i=0;i<20;i++){ const ev=simulate(b,makeRival(30,'humain')); if(ev[ev.length-1].win===0)w++; } o.win20=w;
 return o; })), er);
await br.close(); })();
