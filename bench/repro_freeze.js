const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{width:390,height:844} }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.addInitScript(() => { window.__lt = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ entryTypes:['longtask'] }); } catch (_) {} });
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500);
 await pg.evaluate(() => { try { localStorage.clear(); } catch (_) {} });
 const info = await pg.evaluate(() => { const b = newFighter('Test', 'm', undefined, 'humain'); st.roster.push(b); prep(b); try { selectSlot(st.roster.length - 1); } catch (e) { return String(e); } return 'ok ' + st.roster.length; });
 console.log(info);
 for (let n = 1; n <= 3; n++) {
  await pg.waitForTimeout(2500);
  const t0 = Date.now();
  const r = await pg.evaluate(async () => { const t = performance.now(); const o = document.querySelector('#fsopen'); if (!o) return 'no fsopen'; o.click(); return Math.round(performance.now() - t); });
  console.log('fight', n, 'click', r, 'ms'); 
  await pg.waitForTimeout(1500);
  const lt = await pg.evaluate(() => window.__lt.splice(0)); console.log(' longtasks', JSON.stringify(lt));
  const r2 = await pg.evaluate(() => { const a = document.querySelector('.atk:not([disabled])'); if (!a) return 'no atk'; const t = performance.now(); a.click(); return Math.round(performance.now() - t); });
  console.log(' atk click', r2);
  for (let i = 0; i < 60; i++) { await pg.waitForTimeout(1000); const s = await pg.evaluate(() => ({ busy: typeof busy !== 'undefined' && busy, p: !!document.querySelector('#pnext,#tnext,.rtile') })); if (!s.busy) break; }
  await pg.evaluate(() => { for (let i = 0; i < 6; i++) { const c = document.querySelector('#pnext, #tnext, .offer, .card[data-i], .rtile:not(.lock)'); if (c) c.click(); } });
  await pg.waitForTimeout(2000);
  console.log(' longtasks after', JSON.stringify(await pg.evaluate(() => window.__lt.splice(0))));
 }
 console.log('errs', errs); await br.close(); })();
