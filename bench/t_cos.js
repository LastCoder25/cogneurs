// Atelier de prestige : achat, équipement, débit exact, persistance, captures. Aucun réseau.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), out = process.argv[2] || '/tmp', errs = []; let bad = 0;
 for (const W of [326, 390]) { const pg = await br.newPage({ viewport:{ width:W, height:780 }, hasTouch:true }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  const r = await pg.evaluate(() => { window.__DEVP = 1; const b = __B.player(30, 'hasard'); b.name = 'Brakka'; st.roster.push(b); cur = st.roster.length - 1; try { closeOv(); } catch (_) {} busy = false;
   b.sh = 5000; const log = []; let s0 = b.sh, p1 = cosPrice(b, 'f_bronze'), p2 = cosPrice(b, 't_app'); const r1 = cosBuy(b, 'f_bronze'); log.push(['f_bronze', p1, s0 - b.sh]);
   s0 = b.sh; const p2b = cosPrice(b, 't_app'); cosBuy(b, 't_app'); log.push(['t_app', p2b, s0 - b.sh, p2b > p2]);
   const again = cosBuy(b, 'f_bronze'); const poor = (b.sh = 10, cosBuy(b, 't_roi')); b.sh = 3000;
   frgOpen(b, () => {}); const ok1 = !!document.querySelector('#atel'); FGS.at = true; FGS.ct = true; frgOpen(b, () => {});
   return { log, p1, p2, again:!!again, poor:!!poor, ok1, cos:JSON.parse(JSON.stringify(b.cos)), exp1:Math.round(300*(1 + 30/60)), exp2:Math.round(400*(1 + 30/60)*1.15) }; });
  console.log(W, JSON.stringify(r)); if (r.p1 !== r.exp1 || r.log[0][2] !== r.exp1 || r.log[1][1] !== r.exp2 || r.log[1][2] !== r.exp2 || r.again || r.poor) bad++;
  await pg.waitForTimeout(300); await pg.evaluate(() => { document.querySelector('#atel').scrollIntoView({ block:'start' }); }); await pg.waitForTimeout(200); await pg.screenshot({ path:out + '/cos_atelier_' + W + '.png' });
  // clic réel : acheter un titre, équiper un cadre
  const c = await pg.evaluate(() => { const b = st.roster[cur], s0 = b.sh, bt = document.querySelector('[data-cb="t_gueule"]'); const h = bt ? bt.getBoundingClientRect().height : 0; bt && bt.click(); return { h, d:s0 - (b.sh || 0), exp:cosPrice({ lvl:30, cos:{ own:{ f_bronze:1, t_app:1 } } }, 't_gueule'), t:b.cos.title }; });
  console.log(W, 'clic', JSON.stringify(c)); if (c.h < 44 || c.d !== c.exp || c.t !== 't_gueule') bad++;
  await pg.waitForTimeout(300);
  // persistance
  const sv = await pg.evaluate(() => { const b = st.roster[cur]; b.cos.frame = 'f_prisme'; b.cos.own.f_prisme = 1; save(); return JSON.stringify(b.cos); });
  await pg.reload(); await pg.waitForTimeout(1500);
  const rl = await pg.evaluate(() => { const b = st.roster.find(x => x.name === 'Brakka'); return b && b.cos ? JSON.stringify(b.cos) : null; });
  console.log(W, 'persist', rl === sv, rl); if (rl !== sv) bad++;
  // validation stricte d'une valeur corrompue
  const cl = await pg.evaluate(() => JSON.stringify([cosClean({ own:{ f_or:1, evil:1, '__proto__':1 }, frame:'f_rubis', title:'t_roi' }), cosClean('x'), cosClean({ own:{ t_app:1 }, title:'t_app', frame:'t_app' })]));
  console.log(W, 'clean', cl);
  await pg.evaluate(() => { try { closeOv(); } catch (_) {} const b = st.roster.find(x => x.name === 'Brakka'); cur = st.roster.indexOf(b); tab = 'fiche'; special = null; refresh(); });
  await pg.waitForTimeout(500); await pg.screenshot({ path:out + '/cos_fiche_' + W + '.png' });
  await pg.evaluate(() => { tab = 'combat'; special = null; homeView = 'ecurie'; try { refresh(); } catch (_) {} document.body.classList.remove('foes'); });
  const ov = await pg.evaluate(() => { try { return typeof tilesHtml === 'function' ? tilesHtml().length : 0; } catch (e) { return String(e); } });
  await pg.evaluate(() => { const d = document.createElement('div'); d.id = 'tt'; d.style.cssText = 'position:fixed;inset:0;z-index:99;background:#2a1c15;padding:10px;overflow:auto'; d.innerHTML = '<div class="htiles" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + tilesHtml() + '</div>'; document.body.appendChild(d); paint(d); });
  await pg.waitForTimeout(500); await pg.screenshot({ path:out + '/cos_tuile_' + W + '.png' }); await pg.close(); }
 console.log('erreurs', errs.slice(0, 5), 'bad', bad); await br.close(); process.exit(bad || errs.length ? 1 : 0); })();
