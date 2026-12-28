// nettoyage de l'inventaire de la fiche : pièces dominées recyclées, pièce meilleure/identique/panoplie gardées
const { chromium } = require('playwright'); const w = +process.argv[2] || 326;
(async()=>{const br=await chromium.launch(),pg=await br.newPage({viewport:{width:w,height:800}}),er=[];pg.on('pageerror',e=>er.push(String(e)));await pg.route(/^(?!file:)/,r=>r.abort());
await pg.goto('file:///home/user/cogneurs/index.html');await pg.waitForTimeout(1500);await pg.evaluate(()=>{ovEl.hidden=true;});
const a=await pg.evaluate(()=>{const b=newFighter('Brakka','m');b.lvl=30;b.hp=200;st.roster.push(b);cur=st.roster.length-1;b.lt=[];
 const base=gearMake(b,30,1);base.g={hp:30,str:5};const slot=Object.keys(GSLOT).find(k=>gtype(k)===base.s);b.gear={};b.gear[slot]=base;
 const mk=g=>{const o=gearMake(b,30,1);o.s=base.s;o.g=g;return {t:'g',it:o};};
 lootBin(b).push(mk({hp:20,str:2}),mk({hp:25,str:4}),mk({hp:30,str:5}),mk({hp:20,str:7}));
 const L=mk({hp:10,str:1});L.it.lk=1;lootBin(b).push(L); lootOpen(b,()=>{}); CHS.ax=true; lootOpen(b,()=>{}); return {before:lootBin(b).length,dom:lootBin(b).filter(d=>lootDominated(b,d)).length};});
await pg.waitForTimeout(600);
const btn=await pg.$('[data-chclean]');await btn.evaluate(e=>e.scrollIntoView({block:'center'}));await pg.screenshot({path:'/tmp/chclean_'+w+'.png'});
await btn.evaluate(e=>e.click());await pg.waitForTimeout(300);await pg.screenshot({path:'/tmp/chclean2_'+w+'.png'});
await pg.evaluate(()=>document.querySelector('[data-chclean]').click());await pg.waitForTimeout(500);
const z=await pg.evaluate(()=>{const b=st.roster[cur];return {after:lootBin(b).length,str:lootBin(b).map(d=>d.it.g.str),sh:st.arwS};});
console.log(JSON.stringify(a),JSON.stringify(z),JSON.stringify(er));await br.close();})();
