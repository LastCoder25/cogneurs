const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:+(process.argv[2]||390), height:844 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(1500); for (let k = 0; k < 4; k++) { await pg.keyboard.press('Escape'); await pg.waitForTimeout(300); }
 await pg.evaluate(() => { try { speed = 4; } catch(_){} const A = makeRival(20), B = makeRival(20); const evs = simulate(A, B); fight(A, B, evs); });
 let n = 0; for (let i = 0; i < 320 && n < 8; i++) { await pg.waitForTimeout(250); const has = await pg.evaluate(() => PROJ.some(p => p.kind === 'wdrop')); if (has) { n++; await pg.waitForTimeout(150); const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync('/tmp/ko' + n + '.png', Buffer.from(d.split(',')[1], 'base64')); } }
 console.log('frames', n, errs); await br.close(); })();
