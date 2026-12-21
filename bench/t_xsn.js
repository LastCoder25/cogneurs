const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:326, height:800 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200);
 const o = await pg.evaluate(() => { const mk = k => { const c = expBlank('T', {}, 20); xcApply(c, k); return c; }; const r = {};
  r.sn1 = mk('tank:rempart:10:1').__xsn; r.mur1 = xcUnl(mk('tank:rempart:10:1'), 'muraille'); r.sn2 = mk('tank:rempart:10:2').__xsn; r.mur2 = xcUnl(mk('tank:rempart:10:2'), 'muraille');
  r.old = mk('tank:rempart:5').__xsn; r.badsn = mk('tank:rempart:5:9').__xsn; r.len = 'melee:lames:10:5'.length;
  r.valid = xcV('mage:pyro:10:5'); return r; });
 console.log(JSON.stringify(o)); console.log(er); await br.close(); })();
