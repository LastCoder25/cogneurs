// panoplies de sorts : victoires d'un deck mono-élément (7 sorts de feu) et d'un deck mixte, panoplie éteinte / allumée
const { chromium } = require('playwright'); const [,, L='30', V='10', SPR='0.05'] = process.argv;
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:'/home/user/cogneurs/bench/lib.js'});
console.log(JSON.stringify(await pg.evaluate(({L,V,SPR})=>{ SPSET.per=+SPR; Math.random=seeded(hash('sp')); const R=[]; for(let i=0;i<6;i++) R.push(makeRival(+L,'humain'));
 const pool=el=>ELS.filter(r=>r.fx===el&&!/^sp_(eltarmu|r[bo]|sq|go|el|or|ta_|te_|t_|m_|h_|d_)/.test(r.id)&&r.w>0&&r.rar<=3).map(r=>r.id);
 const P={fire:pool('fire'),ice:pool('ice'),bolt:pool('bolt'),tox:pool('tox')};
 const mk=(v,kind)=>{ Math.random=seeded(hash('b'+v)); const b=__B.player(+L,'hasard'); b.sk=b.sk.filter(k=>!(SK[k]&&SK[k].k==='Sort')&&!SPELL1.includes(k)); const ids=kind==='mono'?P.fire.slice(0,7):['fire','ice','bolt','tox','fire','ice','bolt'].map((e,i)=>P[e][Math.floor(i/4)]); for(const id of ids) b.sk.push(id); b.sa=ids.slice(); return b; };
 const wr=(b)=>{ let w=0,n=0; for(const r of R) for(let k=0;k<6;k++){ Math.random=seeded(hash('a'+n)); w+=simulate(b,r).at(-1).win===0?1:0; n++; } return w/n; };
 const o={}; for(const kind of ['mono','mixte']){ for(const on of [false,true]){ SPSET.on=on; let s=0; for(let v=0;v<+V;v++) s+=wr(mk(v,kind)); o[kind+(on?'_on':'_off')]=+(100*s/+V).toFixed(1); } }
 SPSET.on=true; const b=mk(0,'mono'); o.cnt=spSetCount(b); o.m=spSetM({f:b},P.fire[0]); return o; },{L,V,SPR})), er);
await br.close(); })();
