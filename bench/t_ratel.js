// Râtelier -> coffre (armes en butin) : wStash range au coffre, repair migre b.ar
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ const o={}; const b=__B.player(20,'armes2'); b.name='Rat'; st.roster=[b]; b.lt=[];
 const w=weaponsOf(b)[0]; wStash(b,w); o.ltW=b.lt.filter(d=>d.t==='w').length; o.ar=(b.ar||[]).length;
 const c=__B.player(20,'armes2'); c.name='Mig'; c.ar=[{id:'epee',wq:1}]; c.lt=[]; const x=repair({roster:[c],day:today(),cards:3}); const f=x.roster[0]; o.mig=((f.lt||[]).length)+'/'+((f.ar||[]).length)+' wl='+wlOn(f)+' on='+WLOOT.on;
 return o; })), er); await br.close(); })();
