// équilibre des profils avec les points de stats (répartition auto) : victoires contre 8 rivaux bruts de même niveau (+RO), par niveau
const { chromium } = require('playwright'); const [,, LV = '5,12,20,30,45', lives = '10', RO = '0'] = process.argv;
(async () => { const br = await chromium.launch(), pg = await br.newPage(), er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 const res = await pg.evaluate(({ LV, lives, RO, WS, CFG }) => { window.__DEVP = 1; WSTAT.on = !!WS; if (CFG) (0, eval)(CFG); const out = {};
  for (const L of LV.split(',').map(Number)) { Math.random = seeded(hash('rv' + L)); const R = []; for (let i = 0; i < 8; i++) R.push(makeRival(L + (+RO), 'humain'));
   const wr = c => { let w = 0, n = 0; for (const rv of R) for (let t = 0; t < 3; t++) { Math.random = seeded(hash('d' + n)); w += simulate(c, rv).at(-1).win === 0 ? 1 : 0; n++; } return 100*w/n; };
   const o = {}; for (const pr of ['armes2', 'sorts2', 'familiers2', 'tank', 'hasard']) { const a = []; for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('g' + pr + L + v)); const g = __B.player(L, pr); st.roster.length = 0; st.roster.push(g); a.push(wr(g)); } o[pr] = +(a.reduce((s, x) => s + x, 0)/a.length).toFixed(1); } out[L] = o; }
  return out; }, { LV, lives, RO, WS:!!process.env.WS, CFG:process.env.CFG || '' });
 console.log(JSON.stringify(res), er); await br.close(); })();
