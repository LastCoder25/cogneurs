// Tournoi hebdomadaire par race (22/12) : à jouer seulement le jour de la race, une fois par semaine. Réseau bloqué.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const errs = []; const all = [];
 const days = ['2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18','2026-12-19','2026-12-20'];
 for (const d of days) {
  const pg = await br.newPage({ viewport:{ width:390, height:800 } }); pg.on('pageerror', e => errs.push(d + ' ' + String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.clock.setFixedTime(new Date(d + 'T12:00:00'));
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
  const out = await pg.evaluate(() => { const mk = (r, n) => { const b = __B.player(30, 'tank'); b.name = n; b.look.race = r; b.race = r; return b; };
   st.roster = ['humain','robot','squelette','orc','golem','elem'].map((r, i) => mk(r, 'C' + r)); cur = 0; busy = false; st.tr = 30;
   const todo = st.roster.filter(x => !tjDone(x)).map(x => raceOf(x)); const R = { ev: evToday().id, todo, q: tourQueueAll().filter(q => q[0] === 'jour').length, txt: tjTxt(st.roster[0]) };
   R.free = toursFree(); R.tours = toursHtml().length; R.hub = hubHtml().length; return R; });
  all.push(d + ' ' + JSON.stringify(out)); await pg.close(); }
 console.log(all.join('\n')); console.log('erreurs', errs); await br.close(); })();
