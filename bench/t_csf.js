const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = []; const pg = await br.newPage({ viewport:{width:326,height:700}, deviceScaleFactor:2 }); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const R = await pg.evaluate(() => { const o = {};
  const f = __B.player(20, 'hasard'); f.look = lookFor('Aly', 'f', 's1', 'humain'); const m = __B.player(20, 'hasard'); m.look = lookFor('Bob', 'm', 's2', 'humain');
  st.roster.push(f, m); shop().own['s_f_felin'] = 1;
  costumeApply(m, 'f_felin'); o.maleRefused = costumeOf(m.look) == null;
  costumeApply(f, 'f_felin'); o.femWears = costumeOf(f.look);
  o.ficheF = /Cambrioleuse/.test(costumeFiche(f)); o.ficheM = /Cambrioleuse/.test(costumeFiche(m));
  try { o.glo = cxCostumesHtml().includes('Cambrioleuse') || cxCostumesHtml().includes('???'); } catch (e) { o.glo = 'ERR ' + e.message; }
  try { o.shop = typeof shopHtml === 'function' ? shopHtml().length : 'n/a'; } catch (e) { o.shop = 'ERR ' + e.message; }
  return o; });
 console.log(JSON.stringify(R), 'erreurs', errs.slice(0, 5)); await br.close(); })();
