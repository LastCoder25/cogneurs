/* 22/12 : renommer un cogneur depuis la fiche (✏️) : doublon refusé, vide refusé, aventure en cours refusée, nom enregistré */
const { chromium } = require('playwright');
(async () => { for (const W of [326, 390]) { const br = await chromium.launch(), pg = await br.newPage({ viewport:{ width:W, height:780 } }), errs = [];
  pg.on('pageerror', e => errs.push(String(e).slice(0, 200))); await pg.route(/^https?:/, r => r.abort());
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  await pg.evaluate(() => { const a = __B.player(12, 'hasard'); a.name = 'Garie'; const b = __B.player(12, 'hasard'); b.name = 'Tomi'; st.roster.push(a, b); st.cur = 0; st.tuto = 'done'; saveLast = 0; save(); });
  await pg.reload(); await pg.waitForTimeout(2500);
  const r = await pg.evaluate(() => { const o = {}; o.dup = renameFighter(st.roster[0], 'tomi'); o.empty = renameFighter(st.roster[0], '   '); o.ok = renameFighter(st.roster[0], '  Zorg  '); o.name = st.roster[0].name; st.wbPend = 'Zorg'; o.busy = renameFighter(st.roster[0], 'Autre'); st.wbPend = null; o.btn = !!document.querySelector('[data-ren]'); return o; });
  await pg.evaluate(() => { closeOv(); document.querySelector('[data-ren]').click(); }); await pg.waitForTimeout(300); await pg.fill('#rnin', 'Brakka'); await pg.click('#rnok'); await pg.waitForTimeout(400);
  r.ui = await pg.evaluate(() => st.roster[0].name); await pg.screenshot({ path:'/tmp/ren' + W + '.png' });
  console.log(W, JSON.stringify(r), 'erreurs', errs); await br.close(); } })();
