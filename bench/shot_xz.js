const { chromium } = require('playwright');
(async () => { const w = +(process.argv[2]||390); const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:844 }, deviceScaleFactor:2 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000);
 const o = await pg.evaluate(() => { try { const k = Object.keys(XCLS)[0]; const R = xcxGive([k], 0, true); openOv('<div class="trvw"><h2 class="res loss">💔 Défaite</h2><div class="row"><button class="go" id="trvok">OK</button></div></div>'); xcxShow(R.length ? R : []); return { n: R.length, k, ex: R[0] && R[0].g }; } catch (e) { return String(e); } });
 await pg.waitForTimeout(1200); await pg.screenshot({ path:'/tmp/xz'+w+'.png' }); console.log(JSON.stringify(o), errs); await br.close(); })();
