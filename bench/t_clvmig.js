// Migration blocs -> niveaux de cartes actives (CLV) : aucune baisse d'effet, bornes, idempotence
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('clvmig')); const o={bad:[],n:0,low:0,above:0};
 for (const [L,prof] of [[10,'sorts2'],[30,'hasard'],[60,'armes2']]) { const b=__B.player(L,prof); b.name='M'+L; st.roster=[b];
  // etats d'ancien modele varies
  const ids=b.sk.filter(clvOk); b.wp=b.wp||{}; b.lv=b.lv||{}; ids.forEach((id,i)=>{ if(i%3==0){b.wp[id]=0;b.lv[id]=1} else if(i%3==1){b.wp[id]=2;b.lv[id]=2} else delete b.wp[id]; });
  const before={}; ids.forEach(id=>{ CLV.on=false; before[id]=upv(b,id); });
  b.cl={zz:5,feu:-3}; b.cx={feu:'a'};
  const x={roster:[b]}; CLV.on=true; clvMig(x); const x2={roster:[b],clm:1}; const snapCl=JSON.stringify(b.cl); clvMig(x2);
  o.idem=(o.idem!==false)&&snapCl===JSON.stringify(b.cl);
  o.junk=!!(b.cl.zz||b.cl.feu<0);
  for (const id of ids) { o.n++; const a=upv(b,id); if (a < before[id]-1e-6 && b.cl[id] < clMax(b,id)) { o.low++; o.bad.push(id+':'+before[id].toFixed(2)+'>'+a.toFixed(2)); } if (b.cl[id]>clMax(b,id)) o.above++; }
  CLV.on=false; }
 return o; })), er);
await br.close(); })();
