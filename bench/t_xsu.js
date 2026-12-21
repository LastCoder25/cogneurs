const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:326, height:800 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200);
 const out = await pg.evaluate(() => { const r = {}; const ids = Object.keys(XSU['mage:pyro']).concat(['rappel', 'eclipse', 'nova']);
  for (const [st, n, id] of [['mage:pyro:9', 1, 'brasier'], ['mage:pyro:9', 2, 'brasier'], ['mage:pyro:9', 4, 'detonation'], ['mage:baton:9', 4, 'brasier'], ['mage:baton:9', 2, 'rappel'], ['mage:baton:9', 1, 'rappel'], ['mage:baton:9', 1, 'neant'], ['tank:rempart:9', 1, 'provoc']]) { const c = { __xc: st, __xl: 9, __xsn: n }; r[st + '/' + n + '/' + id] = xcUnl(c, id); }
  r.nolvl = xcUnl({ __xc: 'mage:baton:9', __xl: 9 }, 'brasier');
  // cartes réellement distribuées : mage baton niveau de style 1
  const chk = s => Object.values(XSU).every(U => Object.keys(U).every(id => XSUP[id] && XCSW[Object.keys(XSU).find(k => XSU[k] === U).split(':')[0]].includes(id)));
  r.allValid = chk(); return r; });
 console.log(JSON.stringify(out)); console.log(er); await br.close(); })();
