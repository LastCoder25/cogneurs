// la pastille « base (+bonus) » des cartes ne doit pas être rognée (collision de classe .dmb avec le mannequin)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:390, height:780 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 const o = await pg.evaluate(() => { ovEl.hidden = true; busy = false; const b = __B.player(40, 'sorts2'); if (!st.roster.includes(b)) st.roster.push(b); const d = document.createElement('div'); d.className = 'lvx'; d.style.cssText = 'position:fixed;inset:0;z-index:99;background:#2a1a10;overflow:auto;padding:12px'; document.body.appendChild(d);
  d.innerHTML = '<div class="offer">' + [...document.querySelectorAll('.dmgp')].length + '</div>'; const sp = dmgSplit(b, { t:'sk', id:'sp_h_miracle', lv:1 }) || dmgSplit(b, { t:'sk', id:'feu', lv:1 }); d.innerHTML = '<div class="offer"><div class="ohr">' + (sp ? sp.h : '') + '</div></div>';
  const e = d.querySelector('.dmx'), p = d.querySelector('.dmgp'); if (!e) return { none: !!sp, id: typeof dmgSplit }; const r = e.getBoundingClientRect(), q = p.getBoundingClientRect(); return { eh: Math.round(r.height), ph: Math.round(q.height), clipped: r.height < 10, inside: r.bottom <= q.bottom + 1 }; });
 await pg.screenshot({ path:'/tmp/dmx.png' }); console.log(JSON.stringify(o), er); await br.close(); })();
