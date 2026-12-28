// CALIBRAGE PROPRE des niveaux de cartes (CLV) : états COHÉRENTS avec une vie (mêmes combats joués pour l'ancien modèle à blocs et pour CLV), même cogneur, rivaux bruts de niveau fixe.
// usage : node t_clvcal.js L NCOMBATS [JSON de CLV]   (ex. 30 250)
const { chromium } = require('playwright'); const L=+process.argv[2]||30, NC=+process.argv[3]||250;
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(({L,NC,P})=>{ Math.random=seeded(hash('cal'+L)); const res={}; if(P) Object.assign(CLV,P);
 const rv=[]; for(let i=0;i<6;i++) rv.push(makeRival(L+(L>=50?6:4),'humain'));
 for (const prof of ['sorts2','hasard','armes2']) { const R={off:[],on:[],lv:[]};
  for (let v=0; v<10; v++) { const b0=__B.player(L,prof); b0.name=prof+v; const eqs=()=>actEquipped(b0).filter(k=>clvOk(k));
   const A=JSON.parse(JSON.stringify(b0)), B=JSON.parse(JSON.stringify(b0)); const ids=actEquipped(b0).filter(k=>clvOk(k));
   // départ « carte neuve » pour les deux modèles
   for (const k of ids) { if (hasPot(k)) { A.wp=A.wp||{}; A.wp[k]=0; } A.lv=A.lv||{}; A.lv[k]=1; A.wx=A.wx||{}; A.wx[k]=0; B.cl=B.cl||{}; B.cl[k]=1; B.cx=B.cx||{}; B.cx[k]=0; }
   for (const [X,on] of [[A,false],[B,true]]) { CLV.on=on; st.roster=[X]; for (let c=0;c<NC;c++) { const u={}; for (const k of ids) if (Math.random()<0.3) u[k]=1; gainUse(X,u); } }
   R.lv.push(+(ids.reduce((s,k)=>s+clOf(B,k),0)/ids.length).toFixed(1));
   for (const [X,on] of [[A,false],[B,true]]) { CLV.on=on; let w=0,n=0; for (const r of rv) for (let i=0;i<4;i++){ const ev=simulate(X,r); n++; if(ev[ev.length-1].win===0) w++; } R[on?'on':'off'].push(w/n); } }
  const m=a=>Math.round(1000*a.reduce((s,x)=>s+x,0)/a.length)/10; res[prof]={off:m(R.off),on:m(R.on),niv:+(R.lv.reduce((s,x)=>s+x,0)/R.lv.length).toFixed(1)}; }
 CLV.on=false; return res; },{L,NC,P:process.env.P?JSON.parse(process.env.P):null})), er);
await br.close(); })();
