const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const ctx=await br.newContext({viewport:{width:390,height:844}}); const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,150)));
await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000);
await pg.evaluate(()=>{ st.tuto='done'; ovEl.hidden=true; const b=newFighter('humain'); st.roster.push(b); b.lvl=20; b.name='Brakka'; b.fights=5; st.man=true; b.rivals=rivalsFor(b); b.rvv=RIV_VER; save(); busy=false; startFight(0); });
try{await pg.waitForSelector('#mdp .mdt',{timeout:25000});}catch(e){console.log('NO TILE',await pg.evaluate(()=>[busy,me().fights,!!me().inFight,hint.textContent,document.body.className]));} console.log('inFight', await pg.evaluate(()=>[!!me().inFight, me().inFight.man, me().fights]));
await pg.evaluate(()=>saveNow&&saveNow()); await pg.reload(); await pg.waitForTimeout(3000);
console.log(await pg.evaluate(()=>{ const b=st.roster[0]; return JSON.stringify([b&&!!b.inFight, b&&b.fights, b&&b.streak, (loadWarn||'').slice(0,120)]); })); console.log('erreurs',errs); await br.close(); })();
