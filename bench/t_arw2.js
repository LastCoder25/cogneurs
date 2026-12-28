// fin de combat réelle (resolveFight) avec l'option « Moins bons » : pièce dominée recyclée, pièce avec une stat meilleure gardée
const { chromium } = require('playwright');
(async()=>{const br=await chromium.launch(),pg=await br.newPage({viewport:{width:390,height:844}}),er=[];pg.on('pageerror',e=>er.push(String(e)));await pg.route(/^(?!file:)/,r=>r.abort());
await pg.goto('file:///home/user/cogneurs/index.html');await pg.waitForTimeout(1500);await pg.evaluate(()=>{ovEl.hidden=true;});
const r=await pg.evaluate(()=>{const out={};
 for (const opt of [0,1]) {
  const b=newFighter('Brakka'+opt,'m');b.lvl=30;b.hp=200;st.roster.push(b);cur=st.roster.length-1;b.lt=[];b.pending=null;st.arw=opt;st.arwN=0;st.arwS=0;LT.two=1;
  const base=gearMake(b,30,1);base.g={hp:30,str:5};const slot=Object.keys(GSLOT).find(k=>gtype(k)===base.s);b.gear={};b.gear[slot]=base;
  let n=0;const orig=lootDrop;lootDrop=()=>{const w=gearMake(b,30,1);w.s=base.s;w.g=(n++%2===0)?{hp:20,str:2}:{hp:20,str:6};return {t:'g',it:w};};
  const foe=makeRival(30);const evs=simSeed(b,foe,1);evs.at(-1).win=0;const snapA=JSON.parse(JSON.stringify(b)),snapB=JSON.parse(JSON.stringify(foe));
  b.inFight={A:snapA,foe:snapB,evs,tier:0,lvl0:30,streak0:0,p:0.5,auto:1,sd:1};
  let res;try{res=resolveFight(b);}catch(e){res='ERR '+e;}lootDrop=orig;
  out['opt'+opt]={res:typeof res==='string'?res:'ok',recycled:st.arwN,shards:st.arwS,chest:lootBin(b).length,worseKept:lootBin(b).filter(d=>d.t==='g'&&d.it.g.str===2).length,betterKept:lootBin(b).filter(d=>d.t==='g'&&d.it.g.str===6).length};
 } return out;});
console.log(JSON.stringify(r),JSON.stringify(er));await br.close();})();
