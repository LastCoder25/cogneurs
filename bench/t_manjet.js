const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const W = +process.argv[2]||390; const pg = await br.newPage({ viewport:{ width:W, height:844 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)+(e.stack||'').slice(0,500))); pg.on('console', m => { if (m.type()==='warning') console.log('W', m.text().slice(0,600)); });
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const b = st.roster[0] || newFighter('humain'); if (!st.roster.includes(b)) st.roster.push(b); st.tuto='done'; b.lvl = 20; b.name='Brakka'; b.rivals = b.rivals || []; for (const s of ['feu','givre','epee','taillade']) if (SK[s] && !b.sk.includes(s)) b.sk.push(s); save(); refresh(); st.man = true; b.fights = 5; b.rivals = rivalsFor(b); b.rvv = RIV_VER; busy = false; startFight(0); });
 let turns = 0;
 for (let i = 0; i < 40; i++) {
   try { await pg.waitForSelector('#mdp .mdt, h2.res', { timeout: 70000 }); } catch (e) { console.log('STUCK', turns, await pg.evaluate(() => [busy, !!document.getElementById('mdp'), ovEl.hidden, hint.textContent, ovc.textContent.slice(0,80), MANU])); await pg.screenshot({ path:'/tmp/mtstuck.png' }); break; }
   if (await pg.$('h2.res')) break;
   if (turns === 1) await pg.screenshot({ path:'/tmp/mt'+W+'.png' });
   const r = await pg.evaluate(() => { const T = [...document.querySelectorAll('#mdp .mdt')]; const ok = T.filter(t => !t.classList.contains('off')); const pick = ok[ok.length > 1 ? 1 + (Math.random()*(ok.length-1)|0) : 0]; const info = T.map(t => t.textContent.replace(/\s+/g,' ')+(t.classList.contains('off')?' [off]':'')); pick.click(); if (document.getElementById("mdgo")) document.getElementById("mdgo").click(); return info; });
   if (turns < 3) console.log(r.join(' | ')); turns++;
   await pg.waitForTimeout(300);
 }
 console.log('tours', turns, await pg.evaluate(() => (document.querySelector('h2.res')||{}).textContent)); console.log('erreurs', errs); await br.close(); })();
