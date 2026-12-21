const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = [];
 for (const w of [326, 360, 390]) { const pg = await br.newPage({ viewport:{ width:w, height:900 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
  await pg.evaluate(() => { ovEl.hidden = true; const b = __B.player(40, 'hasard'); const ids = ['sp_t_forteresse','sp_m_titan','sp_h_aube','sp_d_champ','pg_rage','sp_cryo_blizzard'];
   const pick = []; for (const k of ['robot/tank:rempart','squelette/pois:necro','orc/melee:brute','golem/heal:druide','elem/mage:arcan']) { const cs = ARCH[k].cards.map(c => c[0]); pick.push(cs[0], cs[cs.length - 1]); }
   const d = document.createElement('div'); d.id = 'ar'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#14101c;overflow:auto;padding:8px';
   let h = ''; for (const id of pick) { try { h += cardHtml(b, { t:'sk', id, q:2 }, 0); } catch (e) { h += '<div>ERR ' + id + ' ' + e.message + '</div>'; } }
   d.innerHTML = '<div class="ovc">' + h + '</div>'; document.body.appendChild(d); });
  await pg.waitForTimeout(500); await pg.screenshot({ path:'/tmp/arr_' + w + '.png' }); await pg.close(); }
 console.log(er); await br.close(); })();
