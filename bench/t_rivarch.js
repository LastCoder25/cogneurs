// rivaux à style : style tiré, cartes d'archétype, 6 races, aucune erreur
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:390,height:844}}); const er=[]; pg.on('pageerror',e=>er.push(String(e)));
await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
const o=await pg.evaluate(()=>{ const out={}; st.xcx=Object.assign({}, st.xcx, {pois:4000,mage:4000,melee:4000,tank:4000,heal:4000,dist:4000});
 for (const race of ['humain','robot','squelette','orc','golem','elem']) { let n=0, withRa=0, arch=0, tot=0; const sty={};
  for (let i=0;i<12;i++){ const L=[10,30,60][i%3]; const r=makeRival(L, race); n++; if(r.ra){withRa++; sty[ARCH[r.ra].n]=1; } arch += r.sk.filter(k=>SK[k]&&SK[k].arch).length; tot+=r.sk.length; try{ simulate(r, makeRival(L,race)); }catch(e){ out.err=String(e); } }
  out[race]={n,withRa,archPerRival:+(arch/n).toFixed(1),tot:+(tot/n).toFixed(1),styles:Object.keys(sty).length}; }
 out.accLv=accLv(); return out; });
console.log(JSON.stringify(o)); console.log('erreurs',JSON.stringify(er)); await br.close(); })();
