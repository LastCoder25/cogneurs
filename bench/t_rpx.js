const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:326, height:800 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const o = await pg.evaluate(() => { const r = { err:[], n:0, offers:{}, txt:0 }; const IDS = { squelette:['s_fauche','s_pestil','s_osdur','s_danse'], orc:['o_ecrase','o_peau','o_charge','o_massacre'], golem:['g_granit','g_inertie','g_cristal','g_racine'], elem:['e_reso','e_halo','e_eclat','e_equi'] };
  for (const race in IDS) { window.__RACE = race; for (const id of IDS[race]) { if (!SK[id] || SK[id].race !== race) r.err.push('SK ' + id); for (let L = 1; L <= 3; L++) { const t = lvText0(id, L); if (!t || /undefined|NaN/.test(t)) r.err.push('txt ' + id); else r.txt++; } }
   for (let i = 0; i < 8; i++) { try { Math.random = seeded(hash('m' + race + i)); const T1 = [0,1,2].map(j => { const b = __B.player(30, 'hasard'); b.sk = b.sk.concat(IDS[race].filter(x => !b.sk.includes(x))); return b; }), T2 = [0,1,2].map(() => makeRival(30, race)); const res = simulateMelee(T1, T2); r.n++; const d = simulate(T1[0], T2[0]); r.n++; } catch (e) { r.err.push(race + ' ' + e.message); } }
   let seen = 0; for (let i = 0; i < 300; i++) { const b = __B.player(30, 'hasard'); } }
  return r; });
 console.log(JSON.stringify(o)); console.log(er); await br.close(); })();
