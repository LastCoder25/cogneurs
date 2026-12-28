// Migration des sauvegardes sous WLOOT : __wl non enregistré, râtelier et armes portées au niveau d'objet, cartes d'arme en attente retirées, cogneur sans arme
const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ Math.random=seeded(hash('wmig')); const o={};
 const b=__B.player(30,'armes2'); b.name='Migra'; st.roster=[b]; b.ar=[{id:'hache',wq:2}];
 b.pending=[{t:'wq',id:'epee',q:3,l:30},{t:'sk',id:'dague',q:1},{t:'sk',id:'feu'}];
 const snap=JSON.parse(JSON.stringify(st));
 WLOOT.on=true;
 for(const x of [b]) simulate(b, makeRival(30,'humain'));
 o.wlSet=!!b.__wl; try{ saveNow(); }catch(e){o.saveErr=String(e)}
 o.wlSaved=JSON.stringify(st).includes('__wl')?'oui':'non'; 
 const x2=repair(JSON.parse(JSON.stringify(snap)));
 const c=x2.roster[0]; o.noWlAfterRepair=!c.__wl;
 st.roster=x2.roster; st=x2; const cb=prep(st.roster[0]);
 o.pendingHasWpn=(cb.pending||[]).some(p=>p.t==='wq'||p.t==='wev'||(p.t==='sk'&&isWpn(p.id)));
 const w=weaponsOf(cb)[0]; const l=wIl(cb,w); o.wIl=l; o.wl=JSON.stringify(cb.wl); o.stashWl=JSON.stringify(cb.ar); o.lvl=cb.lvl;
 // cogneur sans arme + butin 1re victoire
 const n=__B.player(10,'hasard'); n.name='Nu'; n.sk=n.sk.filter(k=>!isWpn(k)); st.roster.push(n); delete n.fw; n.ar=[];
 const r=lootGive(n,{lvl:10},1); o.firstWin=r.length+'/'+weaponsOf(n).length;
 return o; })), er);
await br.close(); })();
