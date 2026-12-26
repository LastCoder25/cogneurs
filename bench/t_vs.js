const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const W = +process.argv[2]||390; const pg = await br.newPage({ viewport:{ width:W, height:844 } }); const errs = [];
 pg.on('pageerror', e => errs.push(String(e))); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { try { ovEl.hidden = true; } catch (_) {} localStorage.removeItem('cogneurs-vs'); const b = st.roster[0] || newFighter('humain'); if (!st.roster.includes(b)) st.roster.push(b); b.name='Brakka'; selectSlot(0); });
 await pg.waitForFunction(() => !busy, null, { timeout:60000 }).catch(() => {});
 // règle « une fois » : 10 niveaux simulés
 const r = await pg.evaluate(() => { const out = []; for (let L = 0; L < 8; L++) { const pool = [...vsSp(), ...vsWp()]; const c = vsMix(pool).slice(0, L + 1); const A = vsFighter('Toi', 5, L, c), B = vsFighter('Rival', 9, L, vsMix(pool).slice(0, L + 1)); VSIMP = true; const cap = ACTCAP.on; ACTCAP.on = false; let ev; try { ev = simulate(A, B); } finally { VSIMP = false; ACTCAP.on = cap; }
   const cast = {}, wp = {}; for (const e of ev) { if (e.k === 'spell' || (e.sp)) cast[e.a + ':' + (e.id || e.s || e.sp)] = (cast[e.a + ':' + (e.id || e.s || e.sp)] || 0) + 1; if (e.k === 'melee' && e.w) { const k = e.a + ':' + e.w; wp[k] = (wp[k] || 0) + 1; } }
   out.push([L, ev.length, Math.max(0, ...Object.values(cast)), Math.max(0, ...Object.values(wp)), ev[ev.length - 1].win]); } return out; });
 console.log('niv, evts, maxlancers/sort, maxcoups/arme, gagnant', JSON.stringify(r));
 await pg.evaluate(() => vsOpen()); await pg.waitForTimeout(500); await pg.screenshot({ path:'/tmp/vs1_'+W+'.png' });
 await pg.click('[data-vc]'); await pg.waitForTimeout(500); await pg.screenshot({ path:'/tmp/vs2_'+W+'.png' });
 await pg.click('#vsgo'); await pg.waitForSelector('h2.res', { timeout:100000 }); await pg.screenshot({ path:'/tmp/vs3_'+W+'.png' });
 const t = await pg.evaluate(() => document.querySelector('h2.res').textContent); console.log('résultat', t);
 await pg.click('#vsn'); await pg.waitForTimeout(500); await pg.screenshot({ path:'/tmp/vs4_'+W+'.png' });
 console.log('erreurs', errs); await br.close(); })();
