// valeur d'un plafond de cartes actives : mêmes cogneurs (≥ 14 actives), plafond 7/10/13/16, victoires contre rivaux bruts
const { chromium } = require('playwright'); const L=+process.argv[2]||40;
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(({L,RF})=>{ Math.random=seeded(hash('cap'+L)); const out={}, caps=[7,10,13,16], W={7:0,10:0,13:0,16:0}; let N=0, used={7:0,10:0,13:0,16:0}, cnt=0;
 const rv=[]; for(let i=0;i<6;i++) rv.push(makeRival(L+RF,'humain'));
 for (let v=0; v<10; v++){ const b=__B.player(L,'sorts2'); const n=actOwned(b).length; if(n<14){ continue; } cnt++;
  for (const c of caps){ ACTCAP.base=c-(domLv?0:0); b.sa=undefined; ACTCAP.base=c; const e=actEquipped(b); b.sa=e.slice(); for (const r of rv) for (let k=0;k<6;k++){ const ev=simulate(b,r); if(ev[ev.length-1].win===0) W[c]++; } } }
 const tot=cnt*6*6; return { vies:cnt, victoires:Object.fromEntries(caps.map(c=>[c,Math.round(100*W[c]/Math.max(1,tot))])) }; }, {L, RF:+(process.env.RF||0.8)})), er);
await br.close(); })();
