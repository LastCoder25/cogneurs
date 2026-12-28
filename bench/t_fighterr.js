const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:390,height:844}}); const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:__dirname+'/lib.js'});
const o=await pg.evaluate(async()=>{ st.tuto='done'; ovEl.hidden=true; speed=3; const A=__B.player(30,'hasard'), B=makeRival(30); busy=true; setFighters(A,B); const evs=simulate(A,B).slice(0,20); const p0=play; let n=0, thrown=0; window.play=async function(e){ n++; if(n===3){ thrown++; throw new Error('boom'); } return p0.call(this,e); };
 try { play = window.play; } catch(_){}
 await fight(A,B,evs); window.play=p0; return { n, thrown, evs: evs.length, ferr: FIGHTERR.length }; });
console.log(JSON.stringify(o), errs); await br.close(); })();
