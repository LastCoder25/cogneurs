// étape 3 : techniques d'arme par famille (WLOOT) — dormantes sans arme, actives avec, offertes sans arme
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('wf')); WLOOT.on=true; const o={};
 const b=__B.player(30,'armes2'); st.roster.push(b); for(const k of weaponsOf(b)) b.sk.splice(b.sk.indexOf(k),1); b.sk=b.sk.filter(k=>!WT[k]); b.sa=undefined;
 const ids=Object.keys(WT); const t=ids.find(k=>WT[k].fam==='epee'); o.t=t; b.sk.push(t); o.blockedNoArm=blocked(b,t); o.dormant=actDormant(b,t); o.eq0=actEquipped(b).includes(t);
 b.sk.push('epee'); b.wq={...b.wq,epee:2}; o.dormant2=actDormant(b,t); o.eq1=actEquipped(b).includes(t);
 b.sk=b.sk.filter(k=>k!=='epee'); // offres sans arme
 let n=0,tot=0; for(let i=0;i<300;i++) for(const x of levelChoices(b,3)){tot++; if(x.t==='sk'&&WT[x.id]) n++;} o.techOffers=n+'/'+tot;
 const pill=slotPill(b,{t:'sk',id:ids.find(k=>WT[k].fam==='hache')}); o.pill=pill.replace(/<[^>]+>/g,'');
 // combat sans arme : technique jamais lancée
 b.sk.push(t); let used=0; for(let i=0;i<10;i++){ const ev=simulate(b,makeRival(30,'humain')); used+=ev.filter(e=>e.k==='wt'&&e.tn===t&&e.a===0).length; } o.usedNoArm=used;
 return o; })), er);
await br.close(); })();
