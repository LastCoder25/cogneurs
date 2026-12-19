// mêlée 5v5 et relais : 1er tour / champion (bracket de 8, adversaires = 3 premiers du tableau) ; node teamwin.js VIES NIVEAUX
const { chromium } = require('playwright');
const [,, lives = 8, Ls = '10,30,50,70,90'] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const out = await pg.evaluate(({ lives, Ls, CFG }) => { window.__DEVP = 1; if (CFG) (0, eval)(CFG); const res = {};
  for (const mode of ['melee', 'relais']) for (const L of Ls.split(',').map(Number)) { let n = 0, r1 = 0, ch = 0;
   for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('tm' + mode + v + L)); const n5 = mode === 'melee' ? 5 : (typeof relayN === 'function' ? relayN() : 3); const team = []; for (let i = 0; i < n5; i++) team.push(__B.player(L, 'hasard'));
    const field = []; for (let t = 0; t < 7; t++) field.push({ members: team.map(b => makeRival(Math.max(1, b.lvl + (t % 3 === 2 ? 1 : 0)), 'humain')) });
    let F = field; if (L >= TFM.L) { const m = teamMult(team, field[0].members, mode === 'melee' ? TFM.pm : TFM.pr); F = scaleTeam(field.map((f, i) => Object.assign({ name: 'x' + i, lvl: L, isTeam: true }, f)), m); }
    n++; let ok = true; for (let r = 0; r < 3 && ok; r++) { const foe = F[r].members; Math.random = seeded(hash('f' + mode + v + L + r)); const w = mode === 'melee' ? simulateMelee(team, foe).at(-1).win === 0 : relaySim(team, foe, 'k' + v + r); if (!w) ok = false; else if (r === 0) r1++; if (r === 2 && w) ch++; } }
   res[mode + ' niv.' + L] = '1er tour ' + Math.round(100*r1/n) + ' % · champion ' + Math.round(100*ch/n) + ' % (n=' + n + ')'; }
  return res; }, { lives, Ls, CFG: process.env.CFG || '' });
 console.log(JSON.stringify(out, null, 1), errs); await br.close(); })();
