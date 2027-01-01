// Forge (section armes) avec la stat de l'arme ; node shot_forgew.js [largeur]
const { chromium } = require('playwright'); const VW = +(process.argv[2] || 326);
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:VW, height:780 }, deviceScaleFactor:2 }); const er = []; pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 await pg.evaluate(() => { const b = __B.player(30, 'armes2'); b.sk = b.sk.filter(x => !isWpn(x)).concat(['arc']); st.roster.push(b); st.sh = 99999; frgOpen(b); });
 await pg.waitForTimeout(800);
 await pg.evaluate(() => { const el = [...document.querySelectorAll('.fgc, .fgw, [class*=fg]')].find(x => /Armes?/i.test(x.textContent) && x.offsetHeight > 20); const t = [...document.querySelectorAll('*')].find(x => x.children.length === 0 && /Agilité/.test(x.textContent) && x.classList.contains('ostat')); if (t) t.scrollIntoView({ block:'center' }); });
 await pg.waitForTimeout(400); await pg.screenshot({ path:'/tmp/forgew.png' }); console.log(await pg.evaluate(() => !!document.querySelector('.ostat')), er); await br.close(); })();
