const { chromium } = require('playwright'); const fs = require('fs'); const r = JSON.parse(fs.readFileSync('/tmp/anim_sig.json'));
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500);
 const res = await pg.evaluate(o => { const g = {}, g0 = {}; for (const [id, v] of Object.entries(o)) { if (!v.sig) continue; const [k, fx] = v.sig.split('|'); const e = { k, fx, fn: v.n, sp: id }; const st = spStyle(e) || 'base'; (g[v.sig + '|' + st] ||= []).push(v.n); (g0[v.sig] ||= []).push(v.n); } return { avant: Object.keys(g0).length, apres: Object.keys(g).length, max0: Math.max(...Object.values(g0).map(a => a.length)), max1: Math.max(...Object.values(g).map(a => a.length)), tot: Object.values(g).reduce((a, b) => a + b.length, 0), big: Object.entries(g).sort((a, b) => b[1].length - a[1].length).slice(0, 5).map(([s, a]) => s + ' ' + a.length) }; }, r.out);
 console.log(JSON.stringify(res)); await br.close(); })();
