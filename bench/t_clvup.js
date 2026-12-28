// Sous CLV, plus aucune carte « +1 niveau » (t:'up') pour les cartes actives qui montent par XP ; inchangé quand éteint
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('clvup')); const res={};
 for (const on of [false,true]) { CLV.on=on; let up=0,upCl=0,tot=0;
  for (let i=0;i<150;i++) { const b=__B.player(10+(i%5)*10,['hasard','sorts2','armes2'][i%3]); st.roster=[b]; for (const lv of [1,2]) { let ch=[]; try{ ch=levelChoices(b, st.cards); }catch(e){ } for (const c of ch) { tot++; if (c.t==='up') { up++; if (clvOk(c.id)) upCl++; } } } }
  res[on?'on':'off']={tot,up,upCl}; }
 CLV.on=false; return res; })), er);
await br.close(); })();
