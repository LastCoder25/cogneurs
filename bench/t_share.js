const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ const out={};
 for (const prof of ['hasard','sorts2','armes2','familiers2']) { const T={w:0,s:0,p:0,d:0,r:0}, N={w:0,s:0,p:0,d:0}; let tot=0, burnTicks=0, burnSum=0, spN=0, spSum=0, wN=0, wSum=0; const R=10;
  for (let i=0;i<R;i++){ const b=__B.player(26,prof); const r=dummyRun(b); tot+=r.dmg; for (const k in r.src){ const c=k[0]; T[c]+=r.src[k].dmg; if(N[c]!=null) N[c]+=r.src[k].n; } }
  out[prof]={ arme:Math.round(100*T.w/tot), sorts:Math.round(100*T.s/tot), famil:Math.round(100*T.p/tot), dot:Math.round(100*T.d/tot), react:Math.round(100*T.r/tot), lancersArme:+(N.w/R).toFixed(1), lancersSorts:+(N.s/R).toFixed(1), dmgParCoupArme:+(T.w/Math.max(1,N.w)).toFixed(1), dmgParSort:+(T.s/Math.max(1,N.s)).toFixed(1), dmgParMorsure:+(T.p/Math.max(1,N.p)).toFixed(1), dmgParTickDot:+(T.d/Math.max(1,N.d)).toFixed(1) }; }
 return out; })), er);
await br.close(); })();
