const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 }, deviceScaleFactor:1 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(1500);
 await pg.addScriptTag({ path: '/home/user/cogneurs/bench/lib.js' });
 const r = await pg.evaluate(() => { const A = __B.player(30, 'hasard'), B = makeRival(30); A.sk = A.sk.concat(ARCH['tank:lourd'].cards.map(c => c[0])); setFighters(A, B); const evs = simulate(A, B, 3); window.__evs = evs; const i = evs.findIndex(e => e.arm && e.arm[0] > 0); return { n: evs.length, i, arm: evs[i] && evs[i].arm, hp: evs[i] && evs[i].hp }; });
 console.log(JSON.stringify(r));
 if (true) { await pg.evaluate((i) => { fs[0].thp = 85, fs[0].arm = Math.round(fs[0].max*0.4); fs[1].arm = Math.round(fs[1].max*0.15); }, r.i); await pg.waitForTimeout(500);
 console.log(await pg.evaluate(() => JSON.stringify({a:fs[0].arm,m:fs[0].max,n:fs.length,h:hud.toString().includes('s.arm')})));
 await pg.waitForTimeout(1500); const d = await pg.evaluate(() => (fs[0].thp = 85, fs[0].arm = Math.round(fs[0].max*0.4), fs[1].arm = Math.round(fs[1].max*0.15), render(performance.now()), cv.toDataURL('image/png'))); require('fs').writeFileSync('/tmp/arm1.png', Buffer.from(d.split(',')[1], 'base64')); }
 console.log(errs); await br.close(); })();
