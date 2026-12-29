const { chromium } = require('playwright');
(async()=>{const br=await chromium.launch();const pg=await br.newPage();const er=[];pg.on('pageerror',e=>er.push(String(e)));
await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await pg.goto('file://'+__dirname+'/../index.html');await pg.waitForTimeout(1500);await pg.addScriptTag({path:__dirname+'/lib.js'});
const r=await pg.evaluate(()=>{window.__DEVP=1;const b=__B.player(40,'hasard');let both=0,n=0,byQ=[0,0,0,0,0],cq=[0,0,0,0,0],set=0,setBoth=0,str=0,mag=0;
for(let i=0;i<4000;i++){const L0=40+(i%20),it=gearMake(b,L0,gearRoll(L0));const ks=Object.keys(it.g);n++;if(ks.includes('str')&&ks.includes('mag')){both++;if(it.set)setBoth++;}if(ks.includes('str'))str++;if(ks.includes('mag'))mag++;const q=gearQi(it);byQ[q]+=ks.length;cq[q]++;if(it.set)set++;}
// forge
let fe=0,fr=0;for(let i=0;i<300;i++){const it=gearMake(b,30,1);st.sh=99999;const p=frgPlan(b,it,'ro');if(!p.no&&p.free&&p.free.length){const to=p.free[0];const q=frgDo(b,it,'ro'+to);}
let k=Object.keys(it.g);if(k.includes('str')&&k.includes('mag'))fe++;
const it2=gearMake(b,30,1);st.sh=99999;const pp=frgPlan(b,it2,'rq');if(!pp.no){frgDo(b,it2,'rq');}k=Object.keys(it2.g);if(k.includes('str')&&k.includes('mag'))fr++;}
return {n,both,setBoth,set,str,mag,avgStats:byQ.map((v,i)=>cq[i]?+(v/cq[i]).toFixed(2):null),forgeRoBoth:fe,forgeRqBoth:fr};});
console.log(JSON.stringify(r),er);await br.close();})();
