// captures avec WLOOT + emplacements séparés : cartes de récompense (arme absente), fiche > Compétences, toast de réveil
const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = [];
 for (const w of [326, 360, 390]) { const pg = await br.newPage({ viewport:{ width:w, height:900 }, deviceScaleFactor:1 }); pg.on('pageerror', e => er.push(w + ' ' + String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
  await pg.evaluate(() => { ovEl.hidden = true; WLOOT.on = true; ACTCAP.split = true; BAG.wa = true; const b = __B.player(30, 'sorts2'); b.name = 'Brakka'; b.sk = b.sk.filter(k => !isWpn(k)); b.sk.push('dague'); for (const k of ['bond', 'taillade', 'fendre']) if (SK[k] && !b.sk.includes(k)) b.sk.push(k); st.roster = [b]; cur = 0; b.fights = 5; window.__b = b; refresh(); });
  await pg.waitForTimeout(800); await pg.screenshot({ path:'/tmp/wl2_fiche_' + w + '.png' });
  await pg.evaluate(() => { skillsAll(window.__b); }); await pg.waitForTimeout(600); await pg.screenshot({ path:'/tmp/wl2_comp_' + w + '.png' });
  await pg.evaluate(() => { closeOv(); const b = window.__b; b.pending = [{ t:'sk', id:'fendre', q:1 }, { t:'sk', id:'bond', q:1 }, { t:'sk', id:'feu', q:1 }]; try { openLevel(); } catch (e) { window.__le = String(e); } });
  await pg.waitForTimeout(900); await pg.screenshot({ path:'/tmp/wl2_cards_' + w + '.png' });
  await pg.evaluate(() => { const b = window.__b; b.sk.push('epee'); b.wq = { epee:0 }; if (typeof wakeToast === 'function') wakeToast(b); }); await pg.waitForTimeout(400);
  console.log(w, await pg.evaluate(() => { const t = [...document.querySelectorAll('.toast,#toast,.snack')].map(x => x.textContent.slice(0, 120)); return t; }));
  await pg.close(); }
 console.log(er); await br.close(); })();
