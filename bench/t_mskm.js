// dormance en mêlée et duel avec des doubles (__xp) — WLOOT
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('mm')); WLOOT.on=true; const o={};
 const mk=(w)=>{ const f=expBlank('D'+w,{race:'humain'},30); f.sk=f.sk.filter(k=>!isWpn(k)); f.sk.push('bond','ombre','chaparde','filet'); if(w){ f.sk.push(w); f.wq={[w]:1}; } return f; };
 const run=(w)=>{ let n=0, tot=0; for(let i=0;i<8;i++){ const A=[mk(w),mk(w)], B=[makeRival(30,'humain'),makeRival(30,'humain')]; let ev; try{ ev=simulateMelee(A,B);}catch(e){ o.err=String(e); return -1; } for(const e of ev){ if(e.a!=null && e.a<2 && ['smash','steal','net','shade'].includes(e.k)) n++; } tot++; } return n; };
 o.noArm=run(null); o.dague=run('dague'); o.dormDague=['bond','ombre','chaparde','filet'].map(k=>actDormant(mk('dague'),k));
 // duel (simulate) avec double
 const d=mk(null); let nd=0; for(let i=0;i<8;i++){ const ev=simulate(d,makeRival(30,'humain')); nd+=ev.filter(e=>e.a===0&&['smash','steal','net','shade'].includes(e.k)).length; } o.duelNoArm=nd;
 return o; })), er);
await br.close(); })();
