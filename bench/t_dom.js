const { chromium } = require('playwright');
(async()=>{const br=await chromium.launch(),pg=await br.newPage({viewport:{width:390,height:844}}),er=[];pg.on('pageerror',e=>er.push(String(e)));await pg.route(/^(?!file:)/,r=>r.abort());
await pg.goto('file:///home/user/cogneurs/index.html');await pg.waitForTimeout(1500);await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
const r=await pg.evaluate(()=>{const b=__B.player(30,'hasard');const mk=(g)=>({t:'g',it:{s:'casque',f:'rem',q:1,l:30,g}});
 const slot=Object.keys(GSLOT).find(k=>gtype(k)==='casque'); b.gear=b.gear||{}; b.gear[slot]={s:'casque',f:'rem',q:1,l:30,g:{hp:12,str:3,agi:2}};
 return {worse:lootDominated(b,mk({hp:10,str:3})),mixed:lootDominated(b,mk({hp:6,mag:1})),better:lootDominated(b,mk({hp:14})),same:lootDominated(b,mk({hp:12,str:3,agi:2}))};});
console.log(JSON.stringify(r),JSON.stringify(er));await br.close();})();
