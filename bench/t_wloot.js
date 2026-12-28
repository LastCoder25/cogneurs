// étape 2 : armes dans le butin (WLOOT.on) — départ sans arme, arme à la 1re victoire, taux de drop, offres sans cartes d'arme, niveau d'objet, migration
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('wloot')); const o={}; WLOOT.on=true;
 // départ
 let nw=0, N=60; for (let i=0;i<N;i++){ MKC=true; let f; try { f=newFighter('T'+i,'m',undefined,['humain','robot','squelette','orc','golem','elem'][i%6]); } finally { MKC=false; } if (weaponsOf(f).length) nw++; } o.startWithWeapon=nw+'/'+N;
 // 1re victoire
 MKC=true; const b=newFighter('Zed','m'); MKC=false; st.roster.push(b); b.lvl=1; const foe=makeRival(1,'humain');
 o.before=weaponsOf(b).length; const r=lootGive(b,foe,1); o.firstWin=r.map(x=>x.how+(x.first?'*':'')); o.after=weaponsOf(b).length; o.fw=b.fw; o.wl=JSON.stringify(b.wl); o.lvl1=wIl(b,weaponsOf(b)[0]);
 // taux de drop niveau 20
 const c=__B.player(20,'hasard'); st.roster.push(c); let w=0,g=0,v=0,M=600; for(let i=0;i<M;i++){ const d=lootDrop(c,makeRival(20,'humain'),true); if(!d) continue; if(d.t==='w') w++; else if(d.t==='v') v++; else g++; } o.drop={w:+(w/M).toFixed(2),g:+(g/M).toFixed(2),v:+(v/M).toFixed(3)};
 // offres : plus de carte d'arme pour l'écurie
 let wc=0,tot=0,wqn=0; for(let i=0;i<300;i++){ for(const x of levelChoices(c,3)){ tot++; if(x.t==='sk'&&isWpn(x.id)) wc++; if(x.t==='wq'||x.t==='wev') wqn++; } } o.offers={tot,weaponCards:wc,wqwev:wqn};
 // migration : arme périmée remise au niveau du cogneur une seule fois
 const m=__B.player(40,'armes2'); st.roster.push(m); let wp=weaponsOf(m)[0]; if(!wp){ m.sk.push('epee'); wp='epee'; } m.wl={[wp]:5}; delete m.wlm; o.migr={ before:5, after:wIl(m,wp), wlm:m.wlm };
 m.wl[wp]=33; o.stale={ lvl:m.lvl, il:wIl(m,wp), st:+wStale(m,wp).toFixed(2) };
 // une arme de drop garde son niveau
 const e=weaponLoot(m,m.lvl+2); const dm0=wDmg(m,wp); lootEquipW(m,{...e,id:wp,q:Math.max(4,wq_(m,wp))}); o.dropLv=e&&e.l;
 // simulation sans erreur
 let win=0,n=0; for(let i=0;i<20;i++){ const ev=simulate(m,makeRival(m.lvl,'humain')); n++; if(ev[ev.length-1].win===0) win++; } o.sim=win+'/'+n;
 WLOOT.on=false; return o; function wq_(b,id){ return wq(b,id); } })), er);
await br.close(); })();
