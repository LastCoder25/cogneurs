// nouveau système (humain) : création sans arme, combat à mains nues, 1re victoire = arme équipée ; autres races : départ inchangé
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ const o={}; for(const race of ['humain','robot','squelette','orc','golem','elem']){ Math.random=seeded(hash('ng'+race)); MKC=true; let b; try{ b=bkStart(newFighter('Zed','m',undefined,race)); }finally{ MKC=false; } st.roster=[b]; const r={ w0:weaponsOf(b).length, sk0:b.sk.length };
 try{ const f=makeRival(1,race==='elem'?'elem':race); let w=0; for(let i=0;i<10;i++) w+=simulate(b,f).at(-1).win===0?1:0; r.win0=w; }catch(e){ r.err=String(e); }
 try{ b.lvl=3; const out=lootGive(b,{lvl:3},1); r.loot=out.length; r.w1=weaponsOf(b).length; r.fw=b.fw||0; }catch(e){ r.err2=String(e); }
 o[race]=r; } return o; })), er); await br.close(); })();
