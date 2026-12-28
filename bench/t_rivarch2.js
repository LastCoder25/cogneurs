const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:390,height:844}}); const er=[]; pg.on('pageerror',e=>er.push(String(e)));
await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
const o=await pg.evaluate(()=>{ const out={}; st.xcx=Object.assign({}, st.xcx, {pois:4000,mage:4000,melee:4000,tank:4000,heal:4000,dist:4000});
 for (const race of ['humain','robot','squelette','orc','golem','elem']) { const row={};
  for (const on of [false,true]) { RIVA.on=on; let inA=0, n=0, win=0, N=0; const P=[];
   for (let i=0;i<30;i++){ const L=[12,30,60][i%3]; const r=makeRival(L, race); n++; if(r.ra){ const ids=new Set(ARCH[r.ra].cards.map(c=>c[0])); inA+=r.sk.filter(k=>ids.has(k)).length; } P.push(r); }
   for (let i=0;i<30;i++){ const L=[12,30,60][i%3]; const pl=__B.player(L,'hasard'); const r=makeRival(L, race); const ev=simulate(pl,r); N++; if(ev[ev.length-1].win===1) win++; }
   row[on?'on':'off']={arch:+(inA/n).toFixed(1), winPlayer:Math.round(100*win/N)}; }
  out[race]=row; }
 return out; });
console.log(JSON.stringify(o)); console.log('erreurs',JSON.stringify(er)); await br.close(); })();
