// plafond de passifs : remplacer un passif équipé ou mettre le nouveau en réserve (feuille du bas)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:+(process.argv[2] || 326), height:760 }, deviceScaleFactor:2 }); const errs = [];
pg.on('pageerror', e => errs.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
await pg.goto('file://' + path.resolve(__dirname, '../index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
const prep = () => { ovEl.hidden = true; st.roster.length = 0; st.sel = 0; const b = __B.player(30, 'sorts2'); b.sk = b.sk.filter(k => !isPas(k)); if (!st.roster.includes(b)) st.roster.push(b); const P = Object.keys(SK).filter(k => isPas(k) && !SK[k].race && !SK[k].alias && !k.startsWith('ph_')); while (pasOwned(b).length < PCAP.n) b.sk.push(P.shift()); window.__nid = P.shift(); window.__b = b; b.pending = [{ t:'sk', id:window.__nid, q:1 }]; ovEl.hidden = false; openLevel(); };
const out = {};
const prep0 = 1;
for (const mode of ['rep', 'inv', 'free']) {
  await pg.goto('file://' + path.resolve(__dirname, '../index.html')); await pg.waitForTimeout(1000); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
  await pg.evaluate(`(${prep.toString()})()`); await pg.waitForTimeout(400);
  if (mode === 'free') await pg.evaluate(() => { const b = window.__b; b.sk = b.sk.filter(k => !isPas(k) || k === pasOwned(b)[0]); b.pending = [{ t:'sk', id:window.__nid, q:1 }]; openLevel(); });
  await pg.waitForTimeout(300);
  await pg.evaluate(() => { const t = document.querySelector('#tlv'); if (t && !document.querySelector('[data-o]')) t.click(); }); await pg.waitForTimeout(400);
  await pg.evaluate(() => { const btn = document.querySelector('[data-o="0"] .ob') || document.querySelector('[data-o="0"]'); if (btn) btn.click(); }); await pg.waitForTimeout(500);
  out['dbg_'+mode] = await pg.evaluate(() => ({ hid:ovEl.hidden, pend:!!(window.__b && window.__b.pending), ch:choosing, o0:!!document.querySelector('[data-o="0"]'), n:document.querySelectorAll('[data-o]').length, txt:(ovEl.textContent||'').replace(/\s+/g,' ').slice(0,200), ids:[...document.querySelectorAll('#ovc [id]')].map(x=>x.id).slice(0,10).join(',') }));
  const sheet = await pg.evaluate(() => { const a = document.querySelector('.actsheet'); return a ? { grid:a.querySelectorAll('.actb').length, txt:a.querySelector('.actp').textContent } : null; });
  if (sheet && mode === 'rep') { await pg.screenshot({ path:'/tmp/pasask.png' }); await pg.evaluate(() => document.querySelectorAll('[data-sel]')[0].click()); await pg.waitForTimeout(200); await pg.screenshot({ path:'/tmp/pasask2.png' }); await pg.evaluate(() => document.querySelector('#actrep').click()); }
  else if (sheet) await pg.evaluate(() => document.querySelector('.actinv').click());
  await pg.waitForTimeout(500);
  out[mode] = Object.assign({ sheet }, await pg.evaluate(() => { const b = window.__b, eq = pasEquipped(b); return { eqN:eq.length, newEq:eq.includes(window.__nid), owned:b.sk.includes(window.__nid), pq:(b.pq || []).length }; }));
}
console.log(JSON.stringify(out)); console.log('erreurs', JSON.stringify(errs)); await br.close(); })();
