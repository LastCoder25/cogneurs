// niveaux de cartes actives (CLV) : victoires CLV éteint / allumé à niveau de carte par défaut, mêmes cogneurs et rivaux
const { chromium } = require('playwright'); const L=+process.argv[2]||30;
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(({L,P})=>{ Math.random=seeded(hash('clv'+L)); if(P) Object.assign(CLV,P); const res={}; const rv=[]; for(let i=0;i<6;i++) rv.push(makeRival(L+(L>=50?8:6),'humain'));
 const LV={}; for (const prof of ['sorts2','hasard','armes2']){ LV[prof]=[]; for(let v=0;v<12;v++){ const b=__B.player(L,prof); b.name=prof+v; LV[prof].push(b); } }
 for (const prof of ['sorts2','hasard','armes2']) { const lives=LV[prof];
  for (const on of [false,true]) { CLV.on=on;  let w=0,n=0; for(const b of lives){ b.sa=undefined; for(const r of rv) for(let i=0;i<4;i++){ const ev=simulate(b,r); n++; if(ev[ev.length-1].win===0) w++; } } (res[prof]=res[prof]||{})[on?'on':'off']=Math.round(100*w/n); } CLV.on=false; }
 const b=__B.player(L,'sorts2'); const ids=b.sk.filter(k=>clvOk(k)).slice(0,3); res.ex=ids.map(k=>[k,clOf(b,k),clMax(b,k),+clMul(b,k).toFixed(2)]);
 return res; },{L,P:process.env.P?JSON.parse(process.env.P):null})), er);
await br.close(); })();
