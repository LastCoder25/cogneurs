// Maîtrise d'arme par FAMILLE : le niveau est partagé entre armes de la même famille, migration racine -> famille, armes sans type (boomerang) = distance
const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 const o = await pg.evaluate(() => { const o = {}; const b = __B.player(30, 'hasard'); b.sk = b.sk.filter(k => !(SK[k] && SK[k].dmg && isWpn(k))); b.sk.push('epee'); b.wq = { epee:0 }; b.wl = { epee:30 }; b.wlm = 1; st.roster.push(b);
  o.cls = ['epee','hache','dague','marteau','lance','hallebarde','arc','boomerang','fleau','baton','r_taser','e_orbe'].map(w => w + ':' + wcls(w)).join(' ');
  b.wm = { tr:7 }; o.lvEpee = wmLv(b, 'epee'); o.lvHache = wmLv(b, 'hache'); o.lvDague = wmLv(b, 'dague'); o.lvMarteau = wmLv(b, 'marteau');
  b.wm = {}; for (let i = 0; i < 40; i++) gainUse(b, { epee:4 }); o.afterTr = wmLv(b, 'dague'); o.keys = Object.keys(b.wm).join(',');
  b.sk.push('boomerang'); b.wq.boomerang = 0; b.wl.boomerang = 30; for (let i = 0; i < 5; i++) gainUse(b, { boomerang:3 }); o.keys2 = Object.keys(b.wm).join(','); o.ui = lvB(b, 'boomerang').slice(0, 120);
  // migration anciennes clés (racine) -> famille
  b.wm = { epee:9, hache:4, marteau:6, boomerang:3 }; b.wmx = { epee:2 }; st.xcxA = st.xcxA || {}; const x = clvMig({ roster:[b] }); o.mig = JSON.stringify(b.wm) + JSON.stringify(b.wmx);
  o.err = []; return o; });
 console.log(JSON.stringify(o)); console.log('erreurs', er); await br.close(); })();
