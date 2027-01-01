// les points de stats validés survivent à un rechargement (bug : borne de chargement à 2 pts/niveau) ; node t_stpsave.js
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const ctx = await br.newContext({ viewport:{ width:390, height:800 } }); const pg = await ctx.newPage(); const er = []; pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 const a = await pg.evaluate(() => { const b = st.roster[0] || (() => { const x = newFighter('Pts', 'm', undefined, 'humain'); st.roster.push(x); return x; })(); b.lvl = 22; b.stp = { hp:30, str:30, agi:10, spd:10, mag:25 }; const out = { spent:stpSpent(b), total:stpTotal(b), pend:stpPend(b) }; (typeof saveNow === 'function' ? saveNow : save)(); return out; });
 await pg.reload(); await pg.waitForTimeout(2200);
 const c = await pg.evaluate(() => { const b = st.roster.find(x => x.name === 'Pts') || st.roster[0]; return { lvl:b.lvl, stp:b.stp, spent:stpSpent(b), total:stpTotal(b), pend:stpPend(b) }; });
 console.log(JSON.stringify({ avant:a, apres:c }), er); await br.close(); })();
