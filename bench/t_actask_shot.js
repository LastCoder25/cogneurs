const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:326, height:700 } }); const errs = [];
pg.on('pageerror', e => errs.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
await pg.goto('file://' + path.resolve(__dirname, '../index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
const r = await pg.evaluate(async () => { ovEl.hidden = true; const b = __B.player(40, 'sorts2'); delete b.sa; if (!st.roster.includes(b)) st.roster.push(b);
  const own = actOwned(b), N = actCap(b); const all = Object.keys(SK).filter(k => isAct(k) && !b.sk.includes(k) && !isWpn(k) && !k.startsWith('d_') && !k.startsWith('b_'));
  while (actOwned(b).length < N) { const k = all.shift(); b.sk.push(k); }
  b.sa = actEquipped(b).slice(); const nid = all[0]; const before = b.sa.slice();
  b.pending = [{ t:'sk', id:nid, q:0 }]; ovEl.hidden = false; fs[0] && 0; try{ sel && 0 }catch(_){} openLevel(); await new Promise(r => setTimeout(r, 500));
  const btn = document.querySelector('[data-o="0"] .ob') || document.querySelector('[data-o="0"]'); if (btn) btn.click(); await new Promise(r => setTimeout(r, 400)); const ask = document.querySelector('.actask'); const nb = ask ? ask.querySelectorAll('.actb').length : -1; let rm = null; if (ask) { window.__shot = 1; await new Promise(r => setTimeout(r, 50)); return { shot:1 }; rm = ask.querySelector('.actb').dataset.ar; ask.querySelector('.actb').click(); await new Promise(r => setTimeout(r, 600)); } return { N, nid, ask: !!ask, nb, rm, eqHasNew: b.sa && b.sa.includes(nid), rmOut: rm && !b.sa.includes(rm), keeps: b.sk.includes(rm), len: b.sa && b.sa.length, has: b.sk.includes(nid), pend: !!b.pending, same: me() === b, sa: b.sa }; });
if (r.shot) await pg.screenshot({ path:'/tmp/actask_326.png' }); console.log(JSON.stringify(r)); console.log('erreurs', JSON.stringify(errs)); await br.close(); })();
