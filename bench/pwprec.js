// Précision du ⚡ des cartes selon le nombre de combats simulés : node bench/pwprec.js NIVEAUX COGNEURS out.json
const { chromium } = require('playwright'); const path = require('path');
const [,, levels = '12,30,60', n = '10', out = '/tmp/pwprec.json'] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 const res = await pg.evaluate(({ levels, n }) => {
  const S = { ref:[12,14,7,7], A:[12,8,7,7], B:[12,8,4,5], C:[8,8,4,5], D:[12,6,4,5], E:[8,6,4,5], F:[6,4,3,3] }, R = {};
  Math.random = seeded(hash('pwprec'));
  const cases = []; for (const L of levels.split(',').map(Number)) for (let i = 0; i < +n; i++) { const b = __B.player(L, ['hasard','armes2','sorts2','tank','familiers2'][i % 5]); b.name = 'p'; const offs = levelChoices(b, 3); cases.push({ L, b, offs }); }
  for (const [k, v] of Object.entries(S)) { [PW_REF, PW_DRAW, PW_CO, PW_PTS] = v; PWR.clear(); const t0 = performance.now(); R[k] = { g:[], t:0 };
   for (const c of cases) { PWQ = 0; const base = power(potClone(c.b)); R[k].g.push(c.offs.map(o => { const x = potClone(c.b); try { apply(x, o); } catch (_) { return 0; } return power(x) - base; })); }
   R[k].t = Math.round(performance.now() - t0); }
  const stat = k => { let se = 0, m = 0, agree = 0, nn = 0, big = 0; cases.forEach((c, i) => { const a = R.ref.g[i], b = R[k].g[i]; a.forEach((x, j) => { se += (x - b[j])**2; m++; if (Math.abs(x - b[j]) > 15) big++; }); const ia = a.indexOf(Math.max(...a)), ib = b.indexOf(Math.max(...b)); nn++; if (ia === ib || a[ib] >= a[ia] - 5) agree++; }); return { rmse:+Math.sqrt(se/m).toFixed(1), meilleureCarteOK:agree + '/' + nn, ecartsMax15:big, ms:R[k].t }; };
  const refSd = (() => { const all = R.ref.g.flat(); const mu = all.reduce((a, x) => a + x, 0)/all.length; return +Math.sqrt(all.reduce((a, x) => a + (x - mu)**2, 0)/all.length).toFixed(1); })();
  return { refSd, res:Object.fromEntries(Object.keys(S).map(k => [k, stat(k)])) };
 }, { levels, n });
 console.log(JSON.stringify(res, null, 1), errs); require('fs').writeFileSync(out, JSON.stringify(res)); await br.close(); })();
