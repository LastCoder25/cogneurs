// D5 : part des sorts proposés qui dorment faute de prérequis, par profil/niveau/race
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:390, height:800 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const o = await pg.evaluate(() => { const r = {}; for (const rc of ['humain', 'orc', 'robot']) for (const L of [5, 15, 40]) for (const pr of ['sorts2', 'armes2']) { let n = 0, dorm = 0, rq = 0;
   for (let v = 0; v < 12; v++) { const b = __B.player(L, pr, rc); b.lvl = L; if (!b.stp) stpMig(b); for (let i = 0; i < 6; i++) { let c = []; try { c = levelChoices(b, 3); } catch (e) {} for (const o of c) if (o && o.t === 'sk' && FUSD[o.id]) { n++; if (reqOf(o.id)) { rq++; if (!reqOk(b, o.id)) dorm++; } } } }
   r[rc + L + pr] = [n, rq, dorm]; } return r; });
 console.log(JSON.stringify(o), er); await br.close(); })();
