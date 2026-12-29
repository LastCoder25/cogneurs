const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort());
await pg.goto('file://'+__dirname+'/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:__dirname+'/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('st')); const b=__B.player(5,'hasard'); b.sk=b.sk.filter(k=>!(SK[k]&&SK[k].dmg)); b.ar=[]; b.sk.push('fleau'); st.roster.push(b); b.lt=[]; b.lp=[];
 for(let i=0;i<20;i++){ b.lt.push(lootDrop(b,{lvl:5},true)); } b.lt=b.lt.filter(Boolean); const e={id:'baton',q:1,l:5}; const d={t:'w',e}; const rec=lootStore(b,d,false); const h=invHtml(b); return {how:rec.how,free:rec.free,lt:b.lt.length,lp:(b.lp||[]).length,inHtml:/bâton|Bâton/i.test(h),len:h.length,valid:lootValid(d),n:wN('baton',1)}; }))); console.log(er); await br.close(); })();
