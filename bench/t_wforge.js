const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:326,height:800}}); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('wfg')); const o={}; WLOOT.on=true;
 const b=__B.player(30,'hasard'); b.name='Forge'; st.roster=[b]; cur=0; b.sk=b.sk.filter(k=>!isWpn(k)); b.sk.push('epee'); b.wq={epee:1}; b.wl={epee:12}; b.wlm=1; st.sh=5000;
 o.d0=+wDmg(b,'epee').toFixed(1); o.plan=JSON.stringify([wfPlan(b,'epee','lv'),wfPlan(b,'epee','rq')]);
 const r1=wfDo(b,'epee','lv'); o.d1=+wDmg(b,'epee').toFixed(1); const r2=wfDo(b,'epee','rq'); o.d2=+wDmg(b,'epee').toFixed(1); o.q=wq(b,'epee'); o.wl=wIl(b,'epee'); o.sh=st.sh; o.again=JSON.stringify(wfPlan(b,'epee','lv'));
 try{ FGS.w='epee'; frgOpen(b,()=>{}); o.ui=/data-wf="rq"|Déjà/.test(document.body.innerHTML)?'ok':'?'; }catch(e){o.uiErr=String(e)}
 return o; })), er);
await br.close(); })();
