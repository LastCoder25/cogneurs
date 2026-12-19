// petites panoplies : pool, types, cap, effets, tous races
const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(), pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + path.resolve(__dirname, '../index.html')); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  const r = await pg.evaluate(() => { const o = {}; const sm = Object.keys(GSETS).filter(k => GSETS[k].max === 4); o.n = sm.length; o.pool = [gsetPool(4).length, gsetPool(5).length, gsetPool(17).length, gsetPool(18).length, gsetPool(25).length, gsetPool(26).length];
    // chevauchements
    let mn = 9; for (const a of sm) for (const b of sm) if (a < b) mn = Math.min(mn, GSETS[a].types.filter(t => GSETS[b].types.includes(t)).length); o.minOverlap = mn;
    // tirages
    const cnt = {}; let bad = 0, setq = 0, tot = 0; for (let i = 0; i < 3000; i++) { const L = 5 + (i % 13); const b = newFighter ? null : null; }
    window.__DEVP = 1; const b = __B.player(12, 'hasard'); o.hasB = !!b;
    if (b) { for (let i = 0; i < 4000; i++) { const L = 5 + (i % 13), q = gearRoll(L); tot++; if (q === GSET) { setq++; const it = gearMake(b, L, q); if (!it.set || !GSETS[it.set].max) bad++; else if (!GSETS[it.set].types.includes(it.s)) bad++; else cnt[it.set] = (cnt[it.set] || 0) + 1; } }
      o.share = Math.round(100*setq/tot); o.bad = bad; o.cnt = cnt;
      // cap
      b.lvl = 20; b.gear = {}; const mk = (k, s) => { const it = gearFill({ s, f:GSETS[k].f, q:GSET, l:12, set:k, id:'x' + s + k }, b); return it; };
      b.gear.head = mk('sol', 'head'); b.gear.legs = mk('sol', 'legs'); b.gear.feet = mk('sol', 'feet'); b.gear.arms = mk('sol', 'arms'); b.gear.chest = mk('mil', 'chest'); b.gear.neck = mk('mil', 'neck');
      o.sets = gearSets(b).map(g => [g.k, g.n, g.e, g.tier]); o.s4 = set4(b); o.set8 = set8(b); o.gsb = gsBlock(b.gear.chest, b, true).length; o.cmp = setCmpHtml(b, mk('sol', 'chest'), b.gear.chest, 'chest').length; }
    return o; });
  console.log(JSON.stringify(r)); console.log('erreurs', JSON.stringify(errs)); await br.close(); })();
