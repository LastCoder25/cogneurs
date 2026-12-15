const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500);
 console.log(await pg.evaluate(() => { const b = newFighter('T', 'm', undefined, 'humain'); b.lvl = 20; b.str = 12; b.mag = 10; st.roster.push(b);
   const o = []; for (const id of ['epee', 'feu', 'givre', 'chien', 'hache']) { if (!b.sk.includes(id)) b.sk.push(id); b.wp = Object.assign({}, b.wp, { [id]:0 }); o.push(id + ' | ' + stepGain(b, id)); b.wp[id] = 1; o.push(id + ' bk1 | ' + stepGain(b, id)); }
   return o.join('\n'); }), errs);
 await br.close(); })();
