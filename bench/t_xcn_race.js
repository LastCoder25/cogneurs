// Nouvelles cartes de classe : chacune lancée en mêlée 3v3 (événements xatk/xfx), aucune erreur ; progression par niveau. Aucun réseau.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), er = []; const pg = await br.newPage(); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 console.log(JSON.stringify(await pg.evaluate((RACEX) => { window.__RACE = RACEX; const nw = ['danse','ferme','muraille','oeilmal','chant','machoires','tirmulti','furie','fiole','eclatv','estocade','braise','givrept','morsure','balle','cassearm','rappel','lumiere','rugir','couvert1','seisme','entaille','rompre','coupfatal','charge','precis','volee','piege','faucon','couvert','harcele','foudre','drain','gel','barriere','surcharge','eclipse','miasme'], out = { used:{}, lv:{} };
  for (const k of nw) { let n = 0; for (let g = 0; g < 6; g++) { const A = [0,1,2].map(i => { const c = __B.player(30, 'hasard'); c.name = 'A' + i; c.xs = i === 0 ? [k] : []; if (XSUP[k].wn) c.sk = c.sk.concat(['arc']); return c; }), B = [0,1,2].map(i => { const c = __B.player(30, 'hasard'); c.name = 'B' + i; return c; });
      Math.random = seeded(hash(k + g)); const ev = simulateMelee(A, B); n += ev.filter(e => ((e.k === 'xatk' || e.k === 'xfx') && e.id === k) || (k === 'muraille' && e.k === 'combo' && /Muraille/.test(e.n || '')) || (k === 'ferme' && e.k === 'combo' && /Aura de fer/.test(e.n || '')) || (k === 'danse' && e.k === 'combo' && /Pas de danse/.test(e.n || ''))).length; } out.used[k] = n; }
  for (const cl of Object.keys(XCU)) out.lv[cl] = [1, 3, 5, 7].map(l => Object.keys(XCU[cl]).filter(k => XCU[cl][k] <= l).length); return out; }, process.env.RACE || 'humain')));
 console.log('erreurs', er); await br.close(); })();
