// arme de départ aléatoire : victoires de chaque arme de base (rareté commune) à un niveau bas, mêmes cogneurs sinon
const { chromium } = require('playwright'); const L=+process.argv[2]||5;
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(({L})=>{ Math.random=seeded(hash('ws'+L)); WLOOT.on=false;
 const roots=Object.keys(SK).filter(id=>SK[id].dmg&&!SK[id].evo&&!SK[id].dup&&!SK[id].race&&handsOf(id)>0&&okRace('humain',id)&&!id.startsWith('x_')&&!SK[id].dun); const rv=[]; for(let i=0;i<5;i++) rv.push(makeRival(L,'humain')); const out={};
 for(const id of roots){ let w=0,n=0; for(let v=0;v<6;v++){ const b=__B.player(L,'hasard'); b.sk=b.sk.filter(k=>!isWpn(k)); b.wq={}; b.wl={}; b.lv=b.lv||{}; b.sk.push(id); b.wq[id]=0; b.ar=[]; for(const r of rv) for(let i=0;i<4;i++){ const ev=simulate(b,r); n++; if(ev[ev.length-1].win===0) w++; } } out[id]=Math.round(100*w/n); }
 const vals=Object.values(out); return { n:roots.length, min:Math.min(...vals), max:Math.max(...vals), moy:Math.round(vals.reduce((a,v)=>a+v,0)/vals.length), out }; },{L})), er);
await br.close(); })();
