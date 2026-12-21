const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:326, height:800 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200);
 const out = await pg.evaluate(() => { const r = { bad:[], locked:0, ok:0, nostyle:[] };
  for (const race of ['robot','squelette','orc','golem','elem']) for (const cl of Object.keys(XSTY)) for (const S of xcStyles(cl, race)) { const k = cl + ':' + S.id, U = xsuTab(race)[k];
   if (!U) { r.nostyle.push(race + '/' + k); continue; }
   for (const id of Object.keys(U)) { if (!XSUP[id] || !XCSW[cl].includes(id)) r.bad.push(race + '/' + k + '/' + id);
    const mk = n => ({ __xc: k + ':9', __xl: 9, __xsn: n, look:{ race }, race });
    const a = xcUnl(mk(1), id), b = xcUnl(mk(U[id]), id); if (!a && b) r.ok++; else r.bad.push('verrou ' + race + '/' + k + '/' + id + ' ' + a + b);
    // exclusivité : un autre style de la même classe (même race) ne l'a pas
    for (const S2 of xcStyles(cl, race)) if (S2.id !== S.id && !(xsuTab(race)[cl + ':' + S2.id] || {})[id]) { const c2 = { __xc: cl + ':' + S2.id + ':9', __xl: 9, __xsn: 5, look:{ race }, race }; if (xcUnl(c2, id)) r.bad.push('fuite ' + race + '/' + S2.id + '/' + id); } } }
  return r; });
 console.log(JSON.stringify(out)); console.log(er); await br.close(); })();
