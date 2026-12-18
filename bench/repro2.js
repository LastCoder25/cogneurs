const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{width:390,height:844} }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500);
 console.log(await pg.evaluate(async () => { const out = [];
  const b = newFighter('Test', 'm', undefined, 'humain'); st.roster.push(b); prep(b); selectSlot(st.roster.length - 1);
  const T = (n, f) => { const t = performance.now(); f(); out.push(n + ' ' + Math.round(performance.now() - t)); };
  await new Promise(r => setTimeout(r, 3000));
  for (let k = 1; k <= 3; k++) {
   foesOpen = true; T('render sheet #' + k, () => renderSide());
   T('powerAll', () => { for (const r of b.rivals) { try { powerCached(r); } catch (_) {} } });
   T('foeRisk x9', () => { for (const r of b.rivals) { try { foeRisk(b, r); } catch (_) {} } });
   const t = performance.now(); const r = b.rivals[0]; const res = simulate(b, r); out.push('simulate ' + Math.round(performance.now() - t));
   b.xp += 30; try { out.push('lvl ' + b.lvl); } catch (_) {}
   await new Promise(r => setTimeout(r, 2500)); foesOpen = false;
  }
  return out.join('\n'); }), errs);
 await br.close(); })();
