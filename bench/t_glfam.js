const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:326,height:800}}); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ WLOOT.on=true; const o={}; for (const id of ['bond','taillade','ombre','feu']) { st.got[id]=1; GL.sel=id; const h=glDetail?glDetail():''; o[id]=/Arme requise : ([^.]*)\./.exec(h.replace(/<[^>]+>/g,''))?.[1]||null; } return o; })), er);
await br.close(); })();
