// D4 : prérequis d'équipement : fréquence par rareté, filtre gearOk, puce
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:390, height:800 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const o = await pg.evaluate(() => { const r = {}; for (const L of [20, 40, 60]) for (const pr of ['sorts2', 'armes2', 'hasard']) { const b = __B.player(L, pr); b.lvl = L; if (!b.stp) stpMig(b); let n = 0, req = 0, ok = 0, tot = 0;
   for (let i = 0; i < 400; i++) { const it = gearLoot(b, L); if (gQ(it) >= 3) { tot++; if (it.req) { req++; if (gearOk(b, it)) ok++; } } n++; } r[L + pr] = { epLeg:tot, req, okAmong:ok, okPct:Math.round(100*ok/Math.max(1, req)) }; }
  const b = __B.player(40, 'sorts2'); if (!b.stp) stpMig(b); r.stp = JSON.stringify(b.stp); let it; for (let i = 0; i < 200 && !(it && it.req && it.req.str); i++) it = gearLoot(b, 40); r.chip = it && it.req ? gearReqChip(b, it).replace(/<[^>]+>/g, '') : null; r.reqs = it && it.req; return r; });
 console.log(JSON.stringify(o, null, 1), er); await br.close(); })();
