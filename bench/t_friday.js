// Vendredi sans épreuve spéciale (l'endurance est retirée, 20/12) : l'écran des tournois, la bannière, l'accueil et la file ne plantent pas ; jeudi/samedi inchangés. Réseau bloqué.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const errs = []; const all = [];
 for (const d of ['2026-12-17', '2026-12-18', '2026-12-19', '2026-12-14']) {
  const pg = await br.newPage({ viewport:{ width:390, height:800 } }); pg.on('pageerror', e => errs.push(d + ' ' + String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.clock.setFixedTime(new Date(d + 'T12:00:00'));
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
  const out = await pg.evaluate(() => { const b = __B.player(30, 'tank'); b.name = 'Testa'; st.roster = [b]; cur = 0; busy = false; st.tr = Math.max(st.tr || 0, 30);
   const R = {}; R.ev = evToday().id; R.playable = evPlayable(evToday()); R.banner = evBanner().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
   R.free = toursFree(); R.q = tourQueueAll().length; R.tours = toursHtml().length; R.hub = hubHtml().length; return R; });
  all.push(d + ' ' + JSON.stringify(out)); await pg.close(); }
 console.log(all.join('\n')); console.log('erreurs', errs); await br.close(); })();
