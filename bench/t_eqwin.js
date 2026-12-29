// Équilibre écurie humaine, nouveau système : victoires contre la liste d'adversaires, avec/sans arme de butin
const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:800 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 const PR = (process.env.PR || 'hasard,sorts2,armes2').split(','); const LV = (process.env.LV || '12,30,60').split(',').map(Number), N = +(process.env.N || 4);
 const res = await pg.evaluate(({ LV, N, PR }) => { Math.random = seeded(hash('eqwin' + PR.join())); const out = [];
  for (const L of LV) for (const prof of PR) { let A = { nu:[0,0], arme:[0,0] }, pw = [0, 0], nw = 0;
   for (let v = 0; v < N; v++) { const b = __B.player(L, prof); nw += weaponsOf(b).length; const R = rivalsFor(b);
    const bw = JSON.parse(JSON.stringify(b)); st.roster.push(bw); try { const e = weaponLoot(bw, L); if (e) { const rec = { d:{ t:'w', e }, how:'equip', b:bw, free:1, first:1 }; lootEquipD(bw, rec.d, rec); } } catch (x) {} const nw2 = weaponsOf(bw).length; st.roster.splice(st.roster.indexOf(bw), 1);
    R.forEach((r, i) => { if (i > 7 || i % 2) return; for (let k = 0; k < 2; k++) { const s = hash('f' + L + prof + v + i + k); Math.random = seeded(s); if (simulate(b, r).at(-1).win === 0) A.nu[0]++; A.nu[1]++; Math.random = seeded(s); if (simulate(bw, r).at(-1).win === 0) A.arme[0]++; A.arme[1]++; } });
   }
   out.push({ L, prof, armesBench:nw / N, nu:Math.round(100 * A.nu[0] / A.nu[1]), arme:Math.round(100 * A.arme[0] / A.arme[1]) }); }
  return out; }, { LV, N, PR });
 res.forEach(r => console.log(JSON.stringify(r))); console.log(errs); await br.close(); })();
