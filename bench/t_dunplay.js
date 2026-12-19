// donjon joué jusqu'au bout (avec montée de niveau en fin de donjon si LVUP) : coffre attendu, aucune erreur. PL = niveau du cogneur. Aucun réseau.
const { chromium } = require('playwright'); const LVUP = process.env.LVUP !== '0', PL = +(process.env.PL || 90);
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 } }); const er = [];
 pg.on('pageerror', e => er.push('PE ' + String(e).slice(0, 300))); pg.on('console', m => { if (m.type() === 'error') er.push('CE ' + m.text().slice(0, 300)); });
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 await pg.evaluate(({ LVUP, PL }) => { Math.random = seeded(hash('dp')); const b = __B.player(PL, 'tank'); b.name = 'Brakka'; b.fights = 10; st.roster.length = 0; st.roster.push(b); st.sel = 0; cur = 0; b.rivals = rivalsFor(b); b.rvv = RIV_VER; st.test = 1; if (LVUP) b.xp = xpNeed(b.lvl) - 1; try { closeOv(); } catch (_) {} selectSlot(0); baseSpeed = 4; speed = 4; }, { LVUP, PL });
 for (let t = 0; t < 40 && await pg.evaluate(() => busy); t++) await pg.waitForTimeout(500);
 await pg.evaluate(() => { window.__pd = playDungeon(DUN[0]).then(() => 'fini', e => 'ERR ' + e.message + ' ' + String(e.stack).split('\n').slice(0, 4).join(' | ')); });
 for (let t = 0; t < 330; t++) { await pg.waitForTimeout(1000);
  const s = await pg.evaluate(() => ({ ov: !ovEl.hidden, t: (ovEl.querySelector('h2') || {}).textContent || '', busy, pend: !!me().pending, lvl: me().lvl, nrv: (me().rivals || []).length, dc: !!document.querySelector('#dcnone') }));
  if (s.dc) { console.log('coffre OUVERT à', t, 's', JSON.stringify(s)); await pg.click('#dcnone'); break; }
  if (t % 10 === 0) console.log(t, JSON.stringify(s)); }
 await pg.waitForTimeout(2000); console.log('promesse:', await pg.evaluate(() => Promise.race([window.__pd, new Promise(r => setTimeout(() => r('en cours'), 3000))])), JSON.stringify(er.slice(0, 5)));
 console.log('écran final:', await pg.evaluate(() => ({ ov: !ovEl.hidden, t: (ovEl.querySelector('h2') || {}).textContent || '', busy })));
 await br.close(); })();
