const { chromium } = require('playwright');
(async()=>{const br=await chromium.launch(),pg=await br.newPage({viewport:{width:326,height:800}}),er=[];pg.on('pageerror',e=>er.push(String(e)));await pg.route(/^(?!file:)/,r=>r.abort());
await pg.goto('file:///home/user/cogneurs/index.html');await pg.waitForTimeout(1500);await pg.evaluate(()=>{ovEl.hidden=true;});
const r=await pg.evaluate(()=>{const b=newFighter('Brakka','m');b.lvl=30;st.roster.push(b);cur=0;b.lt=[];st.arw=1;
 const base=gearMake(b,30,1);base.g={hp:30,str:5};const slot=Object.keys(GSLOT).find(k=>gtype(k)===base.s);b.gear={};b.gear[slot]=base;
 const w={s:'casque',f:'rem',q:1,l:30,g:{hp:20,str:2}};const d={t:'g',it:w};
 const orig=lootDrop;lootDrop=()=>{const w=gearMake(b,30,1);w.s=base.s;w.g={hp:20,str:2};return {t:'g',it:w};};
 LOOTSUM=new Map();const out=lootGive(b,null,3);const R=LOOTSUM.get(b);LOOTSUM=null;lootDrop=orig;return {R,n:st.arwN,s:st.arwS,out:out.length,chest:lootBin(b).length};});
console.log(JSON.stringify(r),JSON.stringify(er));await br.close();})();
