const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:+(process.argv[2]||390), height:844 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(1500);
 const n = await pg.evaluate(() => { speed = 1; const A = makeRival(20), B = makeRival(20); A.__xc = 'mage'; const ev = simulate(A, B); window.__mg = ev.filter(e => e.mg).length; fight(A, B, ev); return ev.filter(e => e.mg).length; });
 console.log('evenements mg', n);
 let got = 0; for (let i = 0; i < 900 && got < 3; i++) { await pg.waitForTimeout(40); const ks = await pg.evaluate(() => PROJ.map(p => p.kind).join()); if (ks && !(global.seen = global.seen || {})[ks]) { seen[ks] = 1; console.log('proj', ks); } if (ks.includes('orb')) { got++; const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync('/tmp/orbx' + got + '.png', Buffer.from(d.split(',')[1], 'base64')); await pg.waitForTimeout(60); } }
 console.log('orbes vus', got);
 console.log(errs); await br.close(); })();
