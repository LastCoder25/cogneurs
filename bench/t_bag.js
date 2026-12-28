// sac de sorts / poids de l'arme : CFG = JS exécuté avant ; L = niveau ; RF = écart de niveau des rivaux
const { chromium } = require('playwright'); const L=+process.argv[2]||40, RF=+(process.env.RF||12), CFG=process.env.CFG||'';
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(CFG, JSON.stringify(await pg.evaluate(({L,RF,CFG})=>{ Math.random=seeded(hash('bag'+L)); const rv=[]; for(let i=0;i<6;i++) rv.push(makeRival(L+RF,'humain')); const P=[]; for (const prof of ['sorts2','hasard','armes2']) for (let v=0; v<5; v++) P.push([prof,__B.player(L,prof)]);
 if (CFG) (0,eval)(CFG); const out={};
 for (const prof of ['sorts2','hasard','armes2']){ const bs=P.filter(x=>x[0]===prof).map(x=>x[1]); let w=0,n=0, W=0, S=0, D=0, dm=0, dw=0; for (const b of bs){ for (const r of rv) for (let k=0;k<4;k++){ const ev=simulate(b,r); n++; if(ev[ev.length-1].win===0) w++; } const d=dummyRun(b); dm+=d.dmg; for (const k in d.src){ if(k[0]==='w'){ W+=d.src[k].n; dw+=d.src[k].dmg; } if(k[0]==='s') { S+=1; } } }
  out[prof]={ win:Math.round(100*w/n), coupsArme:+(W/bs.length).toFixed(1), partArme:Math.round(100*dw/Math.max(1,dm)), sortsDistincts:+(S/bs.length).toFixed(1) }; }
 return out; }, {L,RF,CFG})), er);
await br.close(); })();
