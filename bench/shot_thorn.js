const { chromium } = require('playwright');
(async () => { const w = +(process.argv[2]||390); const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:844 }, deviceScaleFactor:2 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(1500);
 await pg.evaluate(() => { const A = makeRival(20), B = makeRival(20); setFighters(A, B); fs[0].thp = 90; fs[1].thp = 30; fs[0].arm = 40; fs[0].max = 95; window.__tp = setInterval(() => { fs[0].thp = 90; fs[1].thp = 30; }, 30); });
 await pg.waitForTimeout(700);
 const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync('/tmp/thorn' + w + '.png', Buffer.from(d.split(',')[1], 'base64'));
 console.log(errs); await br.close(); })();
