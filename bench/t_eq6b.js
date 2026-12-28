// Étape 6 : emplacements séparés (sorts spN + martiales 3) et BAG.wa, victoires contre rivaux bruts, mêmes cogneurs/graines
const { chromium } = require('playwright'); const L=+process.argv[2]||30;
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(({L})=>{ Math.random=seeded(hash('eq6'+L)); const res={};
 const cfgs={ actuel:()=>{ACTCAP.split=false;BAG.wa=false;}, s7m3wa:()=>{ACTCAP.split=true;ACTCAP.spN=7;ACTCAP.mtN=3;BAG.wa=true;}, s7m5wa:()=>{ACTCAP.split=true;ACTCAP.spN=7;ACTCAP.mtN=5;BAG.wa=true;}, s7m5:()=>{ACTCAP.split=true;ACTCAP.spN=7;ACTCAP.mtN=5;BAG.wa=false;}, s7m8:()=>{ACTCAP.split=true;ACTCAP.spN=7;ACTCAP.mtN=8;BAG.wa=false;}, s7m3:()=>{ACTCAP.split=true;ACTCAP.spN=7;ACTCAP.mtN=3;BAG.wa=false;} };
 const rv=[]; for(let i=0;i<6;i++) rv.push(makeRival(L+(L>=50?8:6),'humain'));
 for (const prof of ['armes2']) { const lives=[]; for(let v=0;v<14;v++){ const b=__B.player(L,prof); b.name=prof+v; lives.push(b); }
  for (const [k,f] of Object.entries(cfgs)) { f(); let w=0,n=0,sp=0,ac=0; for(const b of lives){ b.sa=undefined; for(const r of rv) for(let i=0;i<4;i++){ const ev=simulate(b,r); n++; if(ev[ev.length-1].win===0) w++; } } (res[prof]=res[prof]||{})[k]=Math.round(100*w/n); } }
 ACTCAP.split=false; BAG.wa=false; return res; },{L})), er);
await br.close(); })();
