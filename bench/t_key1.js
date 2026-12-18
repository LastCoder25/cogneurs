// la carte clé du style est-elle dans la 1re offre ? (race × classe × style, 20 tirages). Aucun réseau.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = [];
 const pg = await br.newPage(); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500);
 const R = await pg.evaluate(() => { console.warn = () => {}; const out = [];
  for (const race of ['humain','robot','squelette','orc','golem','elem']) for (const k of Object.keys(XCLS)) { if (!xcOk(race, k)) continue;
   for (const S of xcStyles(k, race)) { let n = 0, e = 0; const N = 20;
    for (let i = 0; i < N; i++) { try { Math.random = seeded(hash(race + k + S.id + i)); const c = xcApply(expBlank('T' + i, { race }, 15), k + ':' + S.id + ':1'); const L = xcKeyIn(c, expOffs(c, 3) || [], 3); if (L.some(o => o && o.id === S.key)) n++; } catch (x) { e++; } }
    out.push([race, k, S.id, S.key, n + '/' + N, e ? 'ERR ' + e : '']); } }
  return out; });
 for (const r of R) if (!/^20\/20/.test(r[4]) || r[5]) console.log(r.join(' | ')); console.log('lignes', R.length, 'erreurs', errs.slice(0, 3)); await br.close(); })();
