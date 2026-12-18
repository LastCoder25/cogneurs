// tri de la liste d'adversaires par niveau (affichage) ; indices data-f inchangés. Aucun réseau.
const { chromium } = require('playwright'); const w = +process.argv[2] || 390;
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:900 }, deviceScaleFactor:1 }); const er = []; pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const LV = +(process.env.LV || 12); const r = await pg.evaluate(async (LV) => { Math.random = seeded(hash('rvs')); const b = __B.player(LV, 'hasard'); b.name = 'Brakka'; b.fights = 10; st.roster.push(b); b.rivals = rivalsFor(b); b.rvv = RIV_VER; cur = 0; try { closeOv(); } catch (_) {} ovEl.hidden = true; try { refresh(); } catch (_) {}  await new Promise(r => setTimeout(r, 4000)); const o = document.getElementById('fsopen'); if (o) o.click(); await new Promise(r => setTimeout(r, 1500));
  const L = [...document.querySelectorAll('[data-f]')].map(x => b.rivals[+x.dataset.f].lvl); return { fs: !!o, L, n: b.rivals.length, sorted: L.every((v, i) => !i || v >= L[i-1]), lvl: b.lvl, ch: b.rivals.map(r => +Math.round(100*((estimate(b, r) || {}).p || 0))) }; }, LV);
 await pg.screenshot({ path:'/tmp/rvsort_' + w + '.png' }); console.log(w, JSON.stringify(r), er); await br.close(); })();
