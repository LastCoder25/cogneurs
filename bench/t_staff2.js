const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort());
await pg.goto('file://'+__dirname+'/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:__dirname+'/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('s2')); const b=__B.player(4,'hasard'); b.sk=b.sk.filter(k=>!(SK[k]&&SK[k].dmg)); b.ar=[]; b.sk.push('fleau'); st.roster.push(b); b.lt=[]; b.lp=[]; b.fw=1; const res={how:{},cnt:0,staff:[]};
 for(let i=0;i<300;i++){ const out=lootGive(b,{lvl:4},1); for(const r of out){ if(r.d&&r.d.t==='w'){ res.cnt++; res.how[r.how]=(res.how[r.how]||0)+1; res.v=(res.v||0)+(lootValid(r.d)?0:1); if(!lootValid(r.d)) res.bad=(res.bad||[]).concat(r.d.e.id).slice(0,8); if(r.d.e.id==='baton') res.staff.push(r.how); } } b.lt=[];b.lp=[]; b.sk=b.sk.filter(k=>!(SK[k]&&SK[k].dmg)||k==='fleau'); b.ar=[]; }
 return res; }))); console.log(er); await br.close(); })();
