const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e))); await pg.route(/^(?!file:)/,r=>r.abort());
await pg.goto('file://'+__dirname+'/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({path:__dirname+'/lib.js'});
console.log(JSON.stringify(await pg.evaluate(()=>{ const o={};
 // 1) Traversée : offres expOffs, rareté de l'exemplaire = rareté de la carte ?
 let sk=0,bad=0,arch=0,inv=0; for(const cls of ['pois:venin','mage:pyro','tank:rempart']) for(let i=0;i<60;i++){ Math.random=seeded(hash('q'+cls+i)); const c=expBlank('Zed',{race:'humain'},30); try{ xcApply(c,cls+':10:5'); }catch(e){} c.lvl=30; const of=expOffs(c); for(const x of of){ if(x.t==='sk'){ sk++; if(x.q!=null && x.q!==rarOf(x.id)) bad++; if(typeof archOf==='function' && archOf(c,x.id)) arch++; } if(x.t==='sq') inv++; } }
 o.trv={sk,rarDiff:bad,arch,sq:inv};
 // 2) rivaux : cartes d'archétype ?
 let nR=0,withArch=0,cards=0; for(let i=0;i<60;i++){ Math.random=seeded(hash('r'+i)); const r=makeRival(30,'humain'); nR++; const A=Object.values(ARCH).flatMap(a=>a.cards||a.ids||[]); const n=(r.sk||[]).filter(k=>SK[k]&&SK[k].arch).length; if(n){withArch++; cards+=n;} }
 o.riv={nR,withArch,cards,ra:null};
 return o; }))); console.log(er); await br.close(); })();
