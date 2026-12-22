const { chromium } = require('playwright');
(async()=>{ const W=+process.argv[2]||326, N=+process.argv[3]||3; const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:W,height:844},deviceScaleFactor:2}); const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,150)));
await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:__dirname+'/lib.js'});
await pg.evaluate(async(N)=>{ st.tuto='done'; ovEl.hidden=true; const nm=['Alexandre','Bo','Cyrielle','Dominique','Eve','Fabrice','Gwenael','Hugo','Ines','Jules']; const mk=(n)=>{const b=__B.player(30,'tank'); b.name=n; return b;}; const A=nm.slice(0,N).map(mk), B=nm.slice(5,5+N).map(mk); busy=true; document.body.classList.add('fighting'); crowdExp = true; setCrowd(A,B,['Nous','Eux']); renderBadges(); }, N);
await pg.waitForTimeout(800); await pg.screenshot({path:`/tmp/nm_${W}_${N}.png`, clip:{x:0,y:130,width:W,height:560}}); console.log(errs); await br.close(); })();
