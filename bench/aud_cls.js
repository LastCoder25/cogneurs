const { chromium } = require('playwright');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); await pg.route(/^(?!file:)/,r=>r.abort());
await pg.goto('file://'+__dirname+'/../index.html'); await pg.waitForTimeout(1500);
const r=await pg.evaluate(()=>{ const out=[]; for(const [k,A] of Object.entries(ARCH)){ if(A.race!=='humain') continue; const c={sort:{},pas:0,tech:0,oth:0,rar:[0,0,0,0,0],n:0};
 for(const [id] of A.cards){ const s=SK[id]; if(!s) continue; c.n++; c.rar[s.rar|0]++; if(s.k==='Passif'||(typeof RPX!=='undefined'&&RPX[id])||(typeof PASSK!=='undefined'&&PASSK[id])||!(FUSD&&FUSD[id])){ c.pas++; continue; } const el=s.ms?'martial':(spElOf(id)||'neutre'); c.sort[el]=(c.sort[el]||0)+1; }
 out.push([k,c]); } return out; });
for(const [k,c] of r) console.log(k.padEnd(14),'n',c.n,'pass',c.pas,'raretés',c.rar.join('/'),JSON.stringify(c.sort));
await br.close(); })();
