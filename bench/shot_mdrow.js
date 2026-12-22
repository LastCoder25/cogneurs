const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:+process.argv[2]||326,height:844},deviceScaleFactor:2});
await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000);
await pg.evaluate(()=>{ st.tuto='done'; ovEl.hidden=true; const b=newFighter('humain'); st.roster.push(b); b.lvl=20; b.name='Brakka'; b.fights=5; b.rivals=rivalsFor(b); b.rvv=RIV_VER; save(); busy=false; foesOpen=true; window.matchMedia=q=>({matches:false,addEventListener(){},addListener(){}}); refresh(); });
await pg.waitForTimeout(2500); await pg.screenshot({path:'/tmp/mdrow_'+(process.argv[2]||326)+'.png'}); await br.close(); })();
