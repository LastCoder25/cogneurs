// Bilan de fin de combat : montées de niveau des cartes actives (CLV) dans « Paliers franchis »
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const er=[]; for (const w of [326,390]) { const pg=await br.newPage({viewport:{width:w,height:700},deviceScaleFactor:2}); pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
const o=await pg.evaluate(()=>{ Math.random=seeded(hash('clvb')); const b=__B.player(30,'sorts2'); b.name='Brakka'; st.roster=[b]; CLV.on=true;
 const ids=b.sk.filter(clvOk).slice(0,3); b.cl={}; b.cx={}; ids.forEach((id,i)=>{ b.cl[id]=4+i; b.cx[id]=clNeed(4+i)-0.5; });
 const ups=gainUse(b,{}); const n=ups.filter(u=>u.cl).length;
 const h=blkStripHtml([{who:b.name,evs:ups}]); const d=document.createElement('div'); d.style.cssText='position:fixed;left:0;right:0;top:20px;padding:10px;background:#1a1d2b;z-index:99999'; d.innerHTML=h; document.body.appendChild(d);
 return {n,ids,len:h.length,has:h.includes('niv.')&&h.includes('d’effet'),hdr:/niveaux de cartes/.test(h)}; });
console.log(w,JSON.stringify(o)); await pg.waitForTimeout(400); await pg.screenshot({path:'/tmp/clvb_'+w+'.png'}); await pg.close(); }
console.log(er); await br.close(); })();
