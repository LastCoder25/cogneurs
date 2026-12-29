const { chromium } = require('playwright');
const [,, L = '30', lives = '8', Fs = '0,0.3,0.6,1', hw = '0.6'] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const er = []; pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, lives, Fs, hw }) => { window.__DEVP = 1; const isSp = id => SPELL1.includes(id); window.__eo = window.__eo || eff;
  eff = function (b) { const r = window.__eo(b), s = b.__sp; if (s) { r.str = Math.round(r.str*(1 + (s.str || 0))); r.mag = Math.round(r.mag*(1 + (s.mag || 0))); r.hp = Math.round(r.hp*(1 + (s.hp || 0))); } return r; };
  const tag = (b, sp) => { Object.defineProperty(b, '__sp', { value: sp, enumerable: true, writable: true, configurable: true }); return b; };
  const P = []; for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('m' + v)); const m = __B.player(+L, 'sorts2'); Math.random = seeded(hash('g' + v)); const g = __B.player(+L, 'armes2'); const c = Object.assign(Object.create(Object.getPrototypeOf(g)), g); c.sk = g.sk.filter(x => !isSp(x)); if (g.sa) c.sa = g.sa.filter(x => !isSp(x)); P.push([m, g, c]); }
  const o = {}; for (const F of Fs.split(',').map(Number)) { let a = 0, b = 0, n = 0; for (const [m, g, c] of P) { tag(m, { mag:F }); tag(g, { str:F, hp:F*+hw }); tag(c, { str:F, hp:F*+hw }); for (let t = 0; t < 20; t++) { Math.random = seeded(hash('d' + n)); a += simulate(m, g).at(-1).win === 0 ? 1 : 0; Math.random = seeded(hash('d' + n)); b += simulate(m, c).at(-1).win === 0 ? 1 : 0; n++; } } o['F=' + F] = { vsHybride:+(100*a/n).toFixed(1), vsPur:+(100*b/n).toFixed(1) }; } return o; }, { L, lives, Fs, hw });
 console.log('niv', L, JSON.stringify(res), er); await br.close(); })();
