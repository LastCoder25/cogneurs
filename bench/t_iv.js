// poids de l'arme : TURN.iv (décalage d'investissement) 0,3 / 0,15 / 0 ; victoires + part d'arme (lancers sur 20 actions)
const { chromium } = require('playwright'); const L=+process.argv[2]||40, RF=+(process.env.RF||12);
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(({L,RF})=>{ Math.random=seeded(hash('iv'+L)); const out={}, ivs=[0.3,0.15,0], rv=[]; for(let i=0;i<6;i++) rv.push(makeRival(L+RF,'humain'));
 const P=[]; for (const prof of ['sorts2','hasard']) for (let v=0; v<6; v++) P.push(__B.player(L,prof));
 for (const iv of ivs){ TURN.iv=iv; let w=0,n=0, wn=0, an=0; for (const b of P){ for (const r of rv) for (let k=0;k<4;k++){ const ev=simulate(b,r); n++; if(ev[ev.length-1].win===0) w++; } const d=dummyRun(b); an+=d.acts; for (const k in d.src) if(k[0]==='w') wn+=d.src[k].n; } out[iv]={ win:Math.round(100*w/n), armeParCombat20:+(wn/P.length).toFixed(1) }; }
 return out; }, {L,RF})), er);
await br.close(); })();
