const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:__dirname+'/lib.js'});
const CFG=process.env.CFG||'', LV=(process.env.LV||'20,40').split(',').map(Number), N=+process.env.N||40;
console.log(await pg.evaluate(({CFG,LV,N})=>{ eval(CFG); const cap=ACTCAP.on; ACTCAP.on=false; const kind=k=>isWpn(k)?'w':SK[k].k==='Sort'?'s':'p';
 const strat={ alea:O=>O[Math.floor(Math.random()*O.length)], sorts:O=>O.find(k=>kind(k)==='s')||O[0], armes:O=>O.find(k=>kind(k)==='w')||O[0], passifs:O=>O.find(k=>kind(k)==='p')||O[0] }; const out={};
 for (const L of LV) for (const sn in strat) { let w=0; for(let t=0;t<N;t++){ const R={lvl:0,sk:[]}; vsRvSync(R,L+1); const S={lvl:0,sk:[]}; for(let l=0;l<=L;l++){S.lvl=S.sk.length; const O=vsOffer(S); S.sk.push(strat[sn](O));} const A=vsFighter('A',t,L,S.sk), B=vsFighter('B',t+9,L,R.rv); VSIMP=true; const ev=simulate(A,B); VSIMP=false; if(ev.at(-1).win===0) w++; } out[L+':'+sn]=Math.round(100*w/N); }
 ACTCAP.on=cap; return JSON.stringify(out); },{CFG,LV,N}));
await br.close(); })();