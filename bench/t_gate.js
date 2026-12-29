const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort());
await pg.goto('file://'+__dirname+'/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:__dirname+'/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ const o={}; st.test=false; st.xcxA={humain:{mage:50,pois:50},robot:{}};  const run=race=>{ let n=0,t=0; for(let i=0;i<120;i++){ Math.random=seeded(hash('g'+i)); window.__RACE=race; const b=__B.player(12,'hasard'); st.roster.push(b); const of=levelChoices(b); for(const c of of){ t++; if(c.t==='sk'&&SK[c.id]&&SK[c.id].arch) n++; } st.roster.pop(); } return n+'/'+t; };
 st.test=false; o.lvl={rob:trvRaceLvl('robot'),esp:trvRaceLvl('elem')}; o.humain=run('humain'); o.robot=run('robot'); return o; }))); console.log(er); await br.close(); })();
