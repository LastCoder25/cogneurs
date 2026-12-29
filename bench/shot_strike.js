const { chromium } = require('playwright');
(async()=>{const br=await chromium.launch();const pg=await br.newPage({viewport:{width:390,height:700},deviceScaleFactor:1});const er=[];pg.on('pageerror',e=>er.push(String(e)));
await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await pg.goto('file:///home/user/cogneurs/index.html');await pg.waitForTimeout(1500);
const cls=process.argv[2]||'lance';
const res=await pg.evaluate(async w=>{ovEl.hidden=true;const A={dir:1,x:100,arm:0.35,lean:0,sq:0,k:1},D={dir:-1,x:260};
 const out=[];const o=window.__t={};return typeof strike+'|'+(typeof wcls==='function'?wcls(w):'nowcls');},cls);
console.log(res,er);await br.close();})();
