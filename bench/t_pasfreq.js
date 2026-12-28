// Fréquence de déclenchement des passifs humains : nombre de lectures de leur valeur (U) par combat et par action du cogneur (proxy du déclenchement)
const { chromium } = require('playwright'); const fs=require('fs'); const L=+process.argv[2]||30, N=+process.argv[3]||24;
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e)));
 await pg.route(/^(?!file:)/,r=>r.abort());
 await pg.route('**/js/30-simulation.js*', r=>{ let s=fs.readFileSync('/home/user/cogneurs/js/30-simulation.js','utf8'); const a='U = (x,id) => upv(x.f, id)'; if(!s.includes(a)) throw new Error('U introuvable'); s=s.replace(a,'U = (x,id) => { if (window.__UC && x.i === 0) window.__UC[id] = (window.__UC[id]||0) + 1; return upv(x.f, id); }'); r.fulfill({contentType:'application/javascript', body:s}); });
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
 console.log(JSON.stringify(await pg.evaluate(({L,N})=>{ Math.random=seeded(hash('pf'+L)); const arch=new Set(); for (const k of Object.keys(ARCH)) for (const c of ARCH[k].cards) arch.add(c[0]);
  const ids=IDS.filter(id=>SK[id]&&SK[id].k==='Passif'&&!arch.has(id)&&okRace('humain',id)&&!/^(d_|g_|b_)/.test(id)); const seen=new Set(); const rv=[]; for(let i=0;i<4;i++) rv.push(makeRival(L+4,'humain'));
  const out=[]; for (const id of ids){ const n=SK[id].n; if(seen.has(n)) continue; seen.add(n); let calls=0, acts=0, cb=0;
   for (let v=0; v<4; v++){ const b=__B.player(L,'hasard'); b.name='p'+v; if(!b.sk.includes(id)) b.sk.push(id); b.sa=undefined; window.__UC={};
    for (const r of rv) for (let i=0;i<Math.ceil(N/16);i++){ const ev=simulate(b,r); cb++; acts+=ev.filter(e=>e.a===0&&['melee','spell','wt','skill','bomb'].includes(e.k)).length||ev.filter(e=>e.a===0).length; } calls+=(window.__UC[id]||0); }
   out.push([n,id,+(calls/cb).toFixed(1),+(calls/Math.max(1,acts)).toFixed(2)]); }
  return out; },{L,N})), er); await br.close(); })();
