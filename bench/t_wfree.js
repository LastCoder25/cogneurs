const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort());
await pg.goto('file://'+__dirname+'/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:__dirname+'/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('wf')); const b=__B.player(3,'hasard'); b.sk=b.sk.filter(k=>!(SK[k]&&SK[k].dmg)); b.ar=[]; b.fw=0; st.roster.push(b); const out=lootGive(b,{lvl:3},0); const x=out[0]; if(!x) return {none:1}; const h=lcCard(x,true); return {how:x.how,free:x.free,chip:/Auto-équipé/.test(h)}; }))); console.log(er); await br.close(); })();
