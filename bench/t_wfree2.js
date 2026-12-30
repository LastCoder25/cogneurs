// R11 : armes tombées : pas d'auto-équipement hors style ; biais de famille du butin
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), pg = await br.newPage(); const er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 console.log(JSON.stringify(await pg.evaluate(() => { const b = __B.player(20, 'sorts2'); st.roster.length = 0; st.roster.push(b); b.sk = b.sk.filter(k => !isWpn(k)).concat(['epee']); const o = {}; const d = id => ({ t:'w', e:{ id, q:1, r:0.5, l:20 } }); o.espadon = lootFree(b, d('espadon')); o.dague = lootFree(b, d('dague')); o.fleau = lootFree(b, d('fleau')); b.sk = b.sk.filter(k => !isWpn(k)); o.nue = lootFree(b, d('espadon'));
  b.sk.push('epee'); const c = {}; b.sk = b.sk.filter(k => !isWpn(k)); b.sk.push('taillade'); for (let i = 0; i < 600; i++) { const w = weaponLoot(b, 20); const f = wcls(w.id); c[f] = (c[f] || 0) + 1; } o.bias = c; return o; })), er); await br.close(); })();
