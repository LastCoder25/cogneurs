const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,150)));
await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500);
console.log(await pg.evaluate(()=>{ st.xcx={}; const mk=n=>{const b=newFighter('humain'); b.name=n; st.roster.push(b); return b;}; const bs=[mk('A'),mk('B'),mk('C')];
 const T={ nm:['A','B','C'], cs:bs.map(b=>({lvl:10})), xcs:['tank:rempart','tank:rempart','mage:cryo'], won:6, el:1, d:2, lv:0 }; const G=xcxTrvG(6,1,2,false,1); const RW=ttRewards(T,'lose'); return JSON.stringify({G, tank:st.xcx.tank, mage:st.xcx.mage, att:[Math.round(G*2/3),Math.round(G/3)]}); }));
console.log(errs); await br.close(); })();
