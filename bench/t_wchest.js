// Coffre avec WLOOT : part d'armes, remplissage sur 100 victoires, tri DPS et filtre Armes sans erreur
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ const o={};
 for (const on of [false,true]) for (const L of [10,30]) { Math.random=seeded(hash('wch'+on+L)); WLOOT.on=on; const b=__B.player(L,'hasard'); b.name='C'+on+L; st.roster=[b]; delete b.lt; delete b.lp; b.fw=on?0:1; b.sk=b.sk.filter(k=>!isWpn(k)); let n=0,w=0,rec=0;
  for(let i=0;i<100;i++){ const r=lootGive(b,{lvl:L},undefined); for(const x of r){ if(x.how!=='blocked')n++; } }
  const bin=lootBin(b); w=bin.filter(d=>d.t==='w').length; o['on'+on+'_L'+L]={objets:n,coffre:bin.length,armes:w,pend:(b.lp||[]).length,porte:weaponsOf(b).length};
  if(on&&L===30){ try{ CHS.so='dps'; CHS.t='w'; lootOpen(b,null,{keep:true}); o.render=document.querySelector('.chfb')?'ok':'?'; const first=[...document.querySelectorAll('.ltc b')].slice(0,3).map(x=>x.textContent); o.top=first; }catch(e){ o.renderErr=String(e);} } }
 return o; })), er);
await br.close(); })();
