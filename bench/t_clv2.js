// CLV : XP de carte à chaque combat, montée de niveau, plafond selon la rareté
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('clv2')); const o={}; CLV.on=true;
 const b=__B.player(30,'sorts2'); b.name='Niv'; st.roster=[b]; const id=b.sk.find(k=>clvOk(k)&&actEquipped(b).includes(k)); b.sq=Object.assign({},b.sq,{[id]:0}); b.cl={[id]:1}; b.cx={};
 o.id=id; o.max=clMax(b,id); o.m1=+clMul(b,id).toFixed(2); let n=0; while(clOf(b,id)<o.max && n<5000){ gainUse(b,{}); n++; } o.combatsToMaxCommun=n; o.mMax=+clMul(b,id).toFixed(2);
 b.sq[id]=4; b.cl[id]=1; b.cx={}; n=0; while(clOf(b,id)<clMax(b,id)&&n<20000){ gainUse(b,{[id]:3}); n++; } o.combatsToMaxLeg=n; o.maxLeg=clMax(b,id); o.mLeg=+clMul(b,id).toFixed(2);
 let w=0; for(let i=0;i<10;i++){ const ev=simulate(b,makeRival(30,'humain')); if(ev[ev.length-1].win===0)w++; } o.win10=w; return o; })), er);
await br.close(); })();
