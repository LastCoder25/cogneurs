// Reliquaire : dépôt d'une pièce de set EN ATTENTE (b.lp) ; aucun réseau.
const { chromium } = require('playwright'); const w = +process.argv[2] || 390;
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:900 }, deviceScaleFactor:1 }); const er = []; pg.on('pageerror', e => er.push(String(e.stack||e).slice(0,300)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const b = newFighter('Brakka', 'm'); b.lvl = 40; st.roster.push(b); cur = 0;
  const mk = (set, s, q) => { const o = gearMake(b, 40, q); o.set = set; o.s = s; gearFill(o, b); return { t:'g', it:o }; };
  b.lt = []; for (let i = 0; i < LOOTCAP; i++) b.lt.push({ t:'g', it:Object.assign(gearMake(b, 40, 1), {}) });
  b.lp = [mk('ber', 'feet', 5), mk('gla', 'arms', 4)]; lootOpen(b, null, {}); });
 await pg.waitForTimeout(700); await pg.evaluate(() => document.querySelectorAll('details').forEach(e => e.open = true));
 const n0 = await pg.$$eval('.chrl', e => e.length); await pg.evaluate(() => { const e = document.querySelector('.chrl'); if (e) e.scrollIntoView({ block:'center' }); }); await pg.waitForTimeout(300); await pg.screenshot({ path:'/tmp/relp_' + w + '.png' });
 if (n0) { await pg.click('.chrl'); await pg.waitForTimeout(400); }
 const r = await pg.evaluate(() => [st.rel ? st.rel.length : 0, (st.roster[0].lp || []).length]);
 console.log(w, 'boutons 🏺', n0, 'rel/lp après', JSON.stringify(r), er); await br.close(); })();
