const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 }, deviceScaleFactor:1 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(1500);
 const r = await pg.evaluate(async () => { const A = makeRival(30), B = makeRival(30); if (!A.sk.includes('chien')) A.sk.push('chien'); A.pets = A.pets || {}; setFighters(A, B); const evs = simulate(A, B); const j = evs.findIndex(e => e.k === 'pet'); if (j < 0) return { none: true, n: evs.length, pets: (fs[0].pets || []).length };
  intentSet(evs, j); const I = JSON.stringify(INTENT); await new Promise(r => setTimeout(r, 500)); const d = cv.toDataURL('image/png'); return { j, I, d }; });
 if (r.d) require('fs').writeFileSync('/tmp/petint.png', Buffer.from(r.d.split(',')[1], 'base64')); delete r.d; console.log(JSON.stringify(r), errs); await br.close(); })();
