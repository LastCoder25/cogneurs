// une rareté par carte : offres de niveau (sorts à leur rareté d'origine, pas de cartes « sq »), toutes races
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ const o={}; for(const race of ['humain','robot','squelette','orc','golem','elem']) for(const L of [12,30,60]){ Math.random=seeded(hash('r'+race+L)); let sq=0,sorts=0,bad=0; const d=[0,0,0,0,0]; for(let i=0;i<40;i++){ const b=__B.player(L,'hasard'); b.race=race; let ch=[]; try{ ch=levelChoices(b,3)||[]; }catch(e){ o.err=String(e); }
   for(const c of ch){ if(c.t==='sq') sq++; if(c.t==='sk'&&SQS.has(c.id)){ sorts++; const q=c.q==null?rarOf(c.id):c.q; if(q!==rarOf(c.id)) bad++; d[rarOf(c.id)]++; } } } o[race+L]={sq,sorts,bad,d:d.join('/')}; } return o; })), er);
await br.close(); })();
