// Lot 1 du pool de base : 20 sorts d'élément ; offres, noms, duel + mêlée sans erreur
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('lot1')); const ids=ELS.filter(r=>/^sp_(braise|eclgl|etinc|spore|lave|bisec|fourche|brumem|rampant|gelprof|rafale|lent|pluief|tempgl|bfoudre|miasme2|soleil2|ageglace|colere|hydre)$/.test(r.id)).map(r=>r.id);
 const names=ids.map(i=>SK[i].n), dup=names.filter((n,i)=>Object.keys(SK).some(k=>k!==ids[i]&&SK[k].n===n));
 const o={n:ids.length,dup,rar:ids.map(i=>rarOf(i)).join(''),ok:ids.every(i=>okRace('humain',i)), esp:ids.every(i=>okRace('elem',i)), cast:0, melee:0};
 for(const id of ids){ const b=__B.player(30,'hasard'); b.sk.push(id); const r=makeRival(30,'humain'); for(let i=0;i<6;i++){ const ev=simulate(b,r); if(ev.some(e=>e.fn===id||e.id===id||e.sp===id)) o.cast++; } const t=[__B.player(30,'hasard'),__B.player(30,'hasard')]; t[0].sk.push(id); try{ simulateMelee([t[0]],[makeRival(30,'humain')]); o.melee++; }catch(e){ o.err=String(e); } }
 let seen=0; for(let i=0;i<300;i++){ const b=__B.player(20,'hasard'); const ch=levelChoices(b,[])||[]; if(ch.some(c=>ids.includes(c.id))) seen++; } o.offers=seen; return o; })), er);
await br.close(); })();
