// Compteur d'effets des passifs (PASC) : lectures par combat / par action du porteur, et part des événements où sa condition est remplie (e.pi)
const { chromium } = require('playwright'); const L=+process.argv[2]||30, V=+process.argv[3]||4, FILT=process.argv[4]||'';
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
 const out=await pg.evaluate(({L,V,FILT})=>{ Math.random=seeded(hash('pc'+L)); PASC.on=true; const arch=new Set(); for(const k of Object.keys(ARCH)) for(const c of ARCH[k].cards) arch.add(c[0]);
  const ids=IDS.filter(id=>SK[id]&&SK[id].k==='Passif'&&!arch.has(id)&&okRace('humain',id)&&!/^(d_|g_|b_)/.test(id)&&(!FILT||FILT.split(',').includes(id))); const seen=new Set(), rv=[]; for(let i=0;i<4;i++) rv.push(makeRival(L+2,'humain')); const o=[];
  for(const id of ids){ const n=SK[id].n; if(seen.has(n)) continue; seen.add(n); let calls=0,acts=0,cb=0,on=0,tot=0;
   for(let v=0;v<V;v++){ const b=__B.player(L,'hasard'); b.name='p'+v; if(!b.sk.includes(id)) b.sk.push(id); for(const r of rv){ PASC.n={}; const ev=simulate(b,r); cb++; calls+=(PASC.n[0]||{})[id]||0; acts+=ev.filter(e=>e.a===0&&['melee','spell','wt','skill','bomb','fire','ice','bolt','tox'].includes(e.k)).length||1;
     for(const e of ev) if(e.pi){ const p=e.pi[0]; if(p[0].includes(id)) {on++;tot++;} else if(p[1].includes(id)) tot++; } } }
   o.push([n,id,+(calls/cb).toFixed(1),+(calls/Math.max(1,acts)).toFixed(2),tot?Math.round(100*on/tot):null]); } PASC.on=false; return o; },{L,V,FILT});
 for(const r of out) console.log(r.join('\t')); console.log('erreurs',er); await br.close(); })();
