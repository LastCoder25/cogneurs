// Règles et Glossaire : textes des niveaux de cartes (CLV) ; blocs quand éteint
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:326,height:800},deviceScaleFactor:2}); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500);
console.log(JSON.stringify(await pg.evaluate(()=>{ const o={}; for (const on of [false,true]) { CLV.on=on; const t=rulesHtml().replace(/<[^>]+>/g,' '); o[on]={blocs:/Niveau 0 = 70/.test(t), niv:/ont un niveau : max 20 · 30 · 40 · 50 · 60/.test(t), xp:/chaque combat/.test(t)};
  const id=Object.keys(SK).find(k=>clvOk(k)&&SK[k].race==null&&!isWpn(k)); st.got[id]=1; GL.sel=id; const h=glDetail().replace(/<[^>]+>/g,''); o[on].gl=/Niveaux : 1 à \d+/.test(h); }
 CLV.on=true; const d=document.createElement('div'); d.style.cssText='position:fixed;inset:0;overflow:auto;background:#1a1d2b;color:#fff;padding:10px;z-index:99999;font-size:14px'; d.innerHTML=rulesHtml(); document.body.appendChild(d); const dt=d.querySelectorAll('details'); dt.forEach(x=>{ if(/Progression des objets/.test(x.textContent.slice(0,80))) x.open=true; }); return o; })), er);
await pg.waitForTimeout(300); await pg.screenshot({path:'/tmp/clvtxt.png'}); await br.close(); })();
