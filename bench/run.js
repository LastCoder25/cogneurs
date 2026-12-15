const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const [,, cfg, levels, profs, lives, duels, seed, out, src = '/home/user/cogneurs'] = process.argv;
(async () => {
  const br = await chromium.launch(); const pg = await br.newPage();
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto('file://' + src + '/index.html'); await pg.waitForTimeout(1500);
  await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
  const res = await pg.evaluate(({ cfg, levels, profs, lives, duels, seed }) => {
    const C = JSON.parse(cfg); if (C.devp != null) window.__DEVP = C.devp; if (C.che != null) window.__CHE = C.che; if (C.js) (0, eval)(C.js); if (C.rivd != null) RIVD.on = C.rivd;
    // MFXK/GRK sont const : GRK.s modifiable ; MFXK non (on l'ignore si besoin)
    if (C.grk != null) GRK.s = C.grk;
    let s = +seed; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const out = {}; const t0 = Date.now();
    for (const L of levels.split(',').map(Number)) {
      const R = []; for (let i = 0; i < 24; i++) R.push(makeRival(L + (C.rl || 0), 'humain'));
      for (const p of profs.split(',')) { let w = 0, n = 0, err = 0;
        for (let v = 0; v < +lives; v++) { let b; try { b = __B.player(L, p); } catch (e) { err++; continue; }
          for (let d = 0; d < +duels; d++) { const r = R[(v*7 + d) % R.length]; try { const win = simulate(b, r).at(-1).win === 0; w += win ? 1 : 0; n++; } catch (e) { err++; } } }
        out[L + ':' + p] = { w, n, pct: n ? +(100*w/n).toFixed(1) : null, err }; } }
    out._ms = Date.now() - t0; return out;
  }, { cfg, levels, profs, lives, duels, seed });
  res._pageErrors = errs.slice(0, 5); fs.writeFileSync(out, JSON.stringify(res, null, 1)); await br.close();
})();
