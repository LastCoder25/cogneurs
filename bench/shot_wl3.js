const { chromium } = require('playwright'); const path = require('path'); const w=+process.argv[2]||326;
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:800 } }); const er=[]; pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 await pg.evaluate(() => { ovEl.hidden = true; WLOOT.on = true; ACTCAP.split = true; const b = __B.player(30, 'sorts2'); b.name = 'Brakka'; b.sk = b.sk.filter(k => !isWpn(k)); for (const k of ['bond', 'taillade', 'fendre']) if (!b.sk.includes(k)) b.sk.push(k); st.roster = [b]; cur = 0; window.__b = b; refresh();
  const d = { t:'w', e:{ id:'epee', q:1, r:0.5, l:30, pu:0, u:Date.now() } }; window.__r = lootEquipD ? 'fn' : ''; try { lootEquipD(b, d, { d, how:'equip', b }); } catch (e) { window.__err = String(e); } });
 await pg.waitForTimeout(500); await pg.screenshot({ path:'/tmp/wl3_' + w + '.png' });
 console.log(w, er, await pg.evaluate(() => [window.__err, document.body.innerText.match(/pour cette arme[^\n]*/)])); await br.close(); })();
