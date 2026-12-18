const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const W = +process.argv[2]||390; const pg = await br.newPage({ viewport:{ width:W, height:844 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e) + ' @ ' + String(e.stack||'').split('\n').slice(1,5).join(' | '))); pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)); });
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.addScriptTag({ path: __dirname + '/lib.js' });
 await pg.evaluate(() => { const b = __B.player(+(window.LV||30), 'hasard'); b.name = 'Brakka'; st.roster.length = 0; st.roster.push(b); st.sel = 0; b.fights = 10; (b.atk ||= {}); try { b.atk.d = 3; } catch (_) {} Math.random = Math.random; speed = 8; baseSpeed = 8; save(); showHome('donjons'); ovEl.hidden = false; });
 await pg.waitForTimeout(1500);
 console.log('lancement', await pg.evaluate(() => { const e = document.querySelector('.dl[data-dun]'); if (e) { e.click(); return 'clic'; } return 'aucun'; }));
 // laisse jouer, clique ce qui apparaît (coffre, continuer)
 for (let i = 0; i < 90; i++) { await pg.waitForTimeout(2000);
  const st1 = await pg.evaluate(() => { const o = document.querySelector('#ovc, .ovc'); const txt = (document.body.innerText || '').slice(0, 0);
    const pick = document.querySelector('[data-dc], .dcard, [data-dpick], .dun-card'); const nxt = document.querySelector('#pnext, #tnext, #trvok, .tsticky .go, #dcok');
    return { busy, tourOn: typeof tourOn !== 'undefined' && tourOn, pick: !!pick, nxt: nxt ? nxt.id || nxt.className : null, ov: !ovEl.hidden }; });
  if (i % 5 === 0) console.log(i, JSON.stringify(st1));
  await pg.evaluate(() => { const p = document.querySelector('[data-dc], .dcard, [data-dpick]'); if (p) p.click(); const n = document.querySelector('#pnext, #tnext, #dcok'); if (n) n.click(); });
  if (errs.length) break; if (!st1.busy && !st1.tourOn && !st1.ov && i > 5) break; }
 console.log('erreurs', errs); await pg.screenshot({ path: '/tmp/dunend' + W + '.png' }); await br.close(); })();
