// WLOOT allumé : coffre de donjon sans cartes d'arme, rivaux armés, double de Traversée armé et simulations sans erreur
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('wl2')); WLOOT.on=true; const o={};
 const b=__B.player(30,'armes2'); st.roster.push(b);
 window.__cap=[]; dunChestUi=(b2,d2,L2,offers)=>{window.__cap=offers;}; let wq=0,tot=0; for(let i=0;i<200;i++){ const dk=DUN[0]||Object.values(DUN)[0]; let off=[]; try{ dunChest(b,dk,10); off=window.__cap||[];}catch(e){ o.err=String(e); break; } for(const x of (off||[])){ tot++; if(x&&x.t==='wq') wq++; } } o.dunWq=wq+'/'+tot;
 let armed=0; for(let i=0;i<30;i++){ const r=makeRival(30,['humain','robot','squelette','orc','golem','elem'][i%6]); if(weaponsOf(r).length||r.sk.some(k=>SK[k]&&SK[k].dmg)) armed++; } o.rivArmed=armed+'/30';
 const res={}; for (const rc of ['humain','robot','squelette','orc','golem','elem']){ let ok=0; for(let i=0;i<4;i++){ const f=expBlank('D'+rc+i,{race:rc},30); xcApply(f,'tank:rempart:5:1'); if(weaponsOf(f).length) ok++; const ev=simulate(f,makeRival(30,'humain')); } res[rc]=ok+'/4'; } o.doubleArmed=res;
 return o; })), er);
await br.close(); })();
