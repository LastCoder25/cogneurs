// WLOOT allumé : armes de race et évolutions d'arme en butin, par race
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('wr')); WLOOT.on=true; const out={};
 for (const rc of ['humain','robot','squelette','orc','golem','elem']) { window.__RACE=rc; const b=__B.player(40,'hasard'); b.race=rc; st.roster.push(b); const o={};
  o.hands=hasHands(b); const ws={}; let n=0,evo=0,nul=0; for(let i=0;i<300;i++){ const e=weaponLoot(b,40); if(!e){nul++;continue;} ws[e.id]=1; n++; }
  o.weapons=Object.keys(ws).length; o.nul=nul; o.fam=Object.keys(ws).filter(id=>wfam(id)).length;
  // évolution : donner une arme maxée
  const w=Object.keys(ws)[0]; if(w){ b.sk=b.sk.filter(k=>!isWpn(k)); b.sk.push(w); b.wp=b.wp||{}; b.wp[w]=3; b.lv=b.lv||{}; b.lv[w]=3; b.wsl=b.wsl||{}; try{ o.full=blkFull(b,w);}catch(e){o.full='err'} const ev={}; for(let i=0;i<300;i++){ const e=evoLoot(b,40); if(e) ev[e.id]=1; } o.evos=Object.keys(ev).length; }
  // simulation avec une arme de race
  let err=0; for(let i=0;i<10;i++){ try{ simulate(b, makeRival(40,'humain')); }catch(e){err++} } o.simErr=err; out[rc]=o; }
 return out; })), er);
await br.close(); })();
