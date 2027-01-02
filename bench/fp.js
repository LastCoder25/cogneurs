// EMPREINTE DE COMBATS (grand ménage : résultat identique avant/après) : node fp.js → une ligne par cas + empreinte globale
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const out = await pg.evaluate(() => { const seed = s => { let a = s >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const H = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
  const rows = []; let n = 0;
  for (const race of ['humain', 'robot', 'squelette', 'orc', 'golem', 'elem']) for (const pr of ['hasard', 'sorts2', 'armes2', 'tank']) for (const L of [5, 30, 60]) { try { window.__RACE = race; seed(1000 + n++); const a = __B.player(L, pr), f = makeRival(L, race, 0); seed(77 + n); const ev = simulate(a, f); rows.push(race + ' ' + pr + ' ' + L + ' ' + H(JSON.stringify(ev))); } catch (e) { rows.push(race + ' ' + pr + ' ' + L + ' ERR ' + e.message); } }
  for (const L of [10, 40]) { try { seed(5 + L); window.__RACE = 'humain'; const T = k => [0, 1, 2].map(() => __B.player(L, ['hasard', 'sorts2', 'tank'][k++ % 3])); const A = T(0), B = T(1); seed(9 + L); const ev = simulateMelee(A, B); rows.push('melee ' + L + ' ' + H(JSON.stringify(ev))); } catch (e) { rows.push('melee ' + L + ' ERR ' + e.message); } }
  return rows; });
 console.log(out.join('\n')); console.log('GLOBAL', out.length, require('crypto').createHash('md5').update(out.join('|')).digest('hex').slice(0, 12), 'erreurs', errs.length, out.filter(x => x.includes('ERR')).length); await br.close(); })();
