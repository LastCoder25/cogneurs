const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const W = +process.argv[2]||390; const pg = await br.newPage({ viewport:{ width:W, height:844 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(500);
 await pg.evaluate(() => { const b = newFighter ? newFighter('humain') : null; });
 const r = await pg.evaluate(() => { const b = st.roster[0] || (window.__b = (typeof newFighter==='function'? newFighter('Test'):null)); if(!b) return 'nob'; b.lvl = 30; const dk = DUN[0]; b.dunC = b.dunC || {}; const ids = Object.keys(SK).filter(k => SK[k].dun === 'sorts' || SK[k].dun); const id = ids.find(k => SK[k].dun); b.dunC[SK[id].dun] = id; if (!b.sk.includes(id)) b.sk.push(id);
   const other = ids.find(k => k !== id && SK[k].dun === SK[id].dun); window.__p = dunChestUi(b, dk, 5, [{ t:'sk', id:other, dunRep:1 }, { t:'sq', id, q:3, from:2 }], [id]); return id + ' ' + other; });
 console.log(r); await pg.waitForTimeout(3000); await pg.screenshot({ path:'/tmp/dcw'+W+'.png' }); console.log(errs); await br.close(); })();
