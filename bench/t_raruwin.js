// victoires avant/après « une rareté par carte » : mêmes rivaux (bâtis rareté libre), joueurs bâtis avec RARU éteint puis allumé
const { chromium } = require('playwright'); const [,, L='30', V='12', PROF='hasard'] = process.argv;
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(({L,V,PROF})=>{ RARU.on=false; Math.random=seeded(hash('rw'+L)); const R=[]; for(let i=0;i<6;i++) R.push(makeRival(+L,'humain'));
 const o={}; for(const on of [false,true]){ RARU.on=on; let w=0,n=0,pw=0; for(let v=0;v<+V;v++){ Math.random=seeded(hash('pl'+v+L)); const b=__B.player(+L,PROF); for(const r of R) for(let k=0;k<4;k++){ Math.random=seeded(hash('a'+n)); w+=simulate(b,r).at(-1).win===0?1:0; n++; }  } o[on?'on':'off']=[+(100*w/n).toFixed(1), Math.round(pw/+V)]; } return o; },{L,V,PROF})), er);
await br.close(); })();
