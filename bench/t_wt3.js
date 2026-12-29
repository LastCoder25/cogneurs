// 12 nouvelles techniques d'arme : lancers (duel + mêlée), gain de victoires (arme de la famille, avec/sans la technique)
const { chromium } = require('playwright'); const [,, L='30', V='10'] = process.argv;
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(({L,V})=>{ const IDS={hampe:'lance',perfor:'arc',jambes:'arc',fouettee:'fouet',lanierre:'fouet',maillons:'fleau',enroule:'fouet',fracasse:'fleau',vorace:'fouet',taillade:'epee',saignee:'epee',estoc:'lance',fendre:'hache',tirvise:'arc',fracas:'marteau'};
 Math.random=seeded(hash('wt2')); const R=[]; for(let i=0;i<6;i++) R.push(makeRival(+L,'humain'));
 const mk=(v,id,on)=>{ Math.random=seeded(hash('p'+v)); const b=__B.player(+L,'hasard'); b.sk=b.sk.filter(k=>!isWpn(k)&&!WT[k]); b.sk.push(IDS[id]); if(on) b.sk.push(id); return b; };
 const wr=b=>{ let w=0,n=0,c=0; for(const r of R) for(let k=0;k<5;k++){ Math.random=seeded(hash('a'+n)); const ev=simulate(b,r); w+=ev.at(-1).win===0?1:0; c+=ev.filter(e=>e.k==='wt'&&e.tn===b.__t&&e.a===0).length; n++; } return [w/n,c/n]; };
 const o={}; for(const id in IDS){ let a=0,bb=0,c=0; for(let v=0;v<+V;v++){ const b1=mk(v,id,true); b1.__t=id; const x=wr(b1); a+=x[0]; c+=x[1]; bb+=wr(mk(v,id,false))[0]; } o[id]=[+(100*(a-bb)/+V).toFixed(1), +(c/+V).toFixed(2)]; }
 let m=0; for(const id of Object.keys(IDS)){ const t=[mk(0,id,true),mk(1,id,true)]; try{ simulateMelee([t[0]],[makeRival(+L,'humain')]); m++; }catch(e){ o.err=String(e); } } o.melee=m; return o; },{L,V})), er);
await br.close(); })();
