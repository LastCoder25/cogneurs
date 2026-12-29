const { chromium } = require('playwright');
const [,, L = '30', pairs = '6', reps = '20'] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const er = []; pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, pairs, reps }) => { window.__DEVP = 1; const P = []; for (let v = 0; v < +pairs; v++) { Math.random = seeded(hash('m' + v)); const m = __B.player(+L, 'sorts2'); Math.random = seeded(hash('g' + v)); const g = __B.player(+L, 'armes2'); P.push([m, g]); }
  const win = (m, g) => { let w = 0, n = 0; for (let k = 0; k < +reps; k++) { Math.random = seeded(hash('d' + n)); w += simulate(m, g).at(-1).win === 0 ? 1 : 0; n++; } return w; };
  const tot = +pairs * +reps; let base = 0; for (const [m, g] of P) base += win(m, g);
  const strip = (b, id) => { const c = Object.assign(Object.create(Object.getPrototypeOf(b)), b); c.sk = b.sk.filter(x => x !== id); if (b.sa) c.sa = b.sa.filter(x => x !== id); return c; };
  const ab = (side) => { const cnt = {}; for (const [m, g] of P) for (const id of (side ? g : m).sk) cnt[id] = (cnt[id] || 0) + 1; const out = [];
   for (const id in cnt) { if (cnt[id] < 2) continue; let w = 0; for (const [m, g] of P) { const x = (side ? g : m); if (!x.sk.includes(id)) { w += win(m, g); continue; } w += side ? win(m, strip(g, id)) : win(strip(m, id), g); } out.push([id, (SK[id] && SK[id].n) || id, cnt[id], +((100*(w - base))/tot).toFixed(1)]); }
   return out.sort((a, b) => side ? b[3] - a[3] : a[3] - b[3]).slice(0, 12); };
  return { base:+(100*base/tot).toFixed(1), mage:ab(0), guerrier:ab(1) }; }, { L, pairs, reps });
 console.log('niv', L, 'mage gagne', res.base, '%'); console.log('Cartes du MAGE (retirer = changement de victoires du mage, points) :'); for (const r of res.mage) console.log(' ', r.join(' | ')); console.log('Cartes du GUERRIER (retirer = changement de victoires du mage) :'); for (const r of res.guerrier) console.log(' ', r.join(' | ')); console.log(er); await br.close(); })();
