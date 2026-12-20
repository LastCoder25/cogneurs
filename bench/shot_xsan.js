const { chromium } = require('playwright');
const fs = require('fs');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 }, deviceScaleFactor:1 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const TA = [makeRival(20), makeRival(20), makeRival(20)], TB = [makeRival(20), makeRival(20), makeRival(20)]; setCrowd(TA, TB, ['Nous', 'Eux']); meleeOn = true; speed = 1; document.body.classList.add('fighting'); });
 await pg.waitForTimeout(800);
 const ids = await pg.evaluate(() => Object.keys(XSUP).filter(k => XSAN[k] || ['seisme','coupfatal','charge','precis','volee','foudre','drain','miasme'].includes(k) || ['soin','sgroupe','purif','rempart','urgence','ferveur','renouv','aura'].includes(k)));
 const only = process.env.ONLY ? process.env.ONLY.split(',') : null; const done = [];
 for (const id of ids) { if (only && !only.includes(id)) continue;
  await pg.evaluate(async id => { const v = XSUP[id]; const heal = ['soin','sgroupe','purif','rempart','urgence','ferveur','renouv','aura'].includes(id); const atk = !!v.ak || v.at || ['seisme','coupfatal','charge','precis','volee','foudre','drain','miasme'].includes(id); const foe = atk || v.b === 'malus' || id === 'provoc' || id === 'defi'; window.__p = (async () => { try { if (heal) { const hp = [1,2,3,4,5,6].map(() => 50); await play({ k:'potion', a:1, by:0, xs:id, heal:12, hp }); } else if (atk) await xsPlay({ k:'xatk', a:0, d:3, id, hits:[[3, 14], [4, 9], [5, 7]].slice(0, id === 'foudre' || id === 'volee' || id === 'seisme' || id === 'drain' || id === 'miasme' ? 3 : 1) }); else await xsPlay({ k:'xfx', a:0, d:foe ? 3 : 1, id, tg: foe ? [3, 4, 5] : [0, 1, 2] }); } catch (e) { window.__err = String(e); } })(); }, id);
  await pg.waitForTimeout(430);
  const d = await pg.evaluate(() => cv.toDataURL('image/png')); fs.writeFileSync('/tmp/xsan_' + id + '.png', Buffer.from(d.split(',')[1], 'base64')); done.push(id);
  await pg.evaluate(async () => { await window.__p; }); await pg.waitForTimeout(150); }
 console.log(done.length, errs, await pg.evaluate(() => window.__err || null)); await br.close(); })();
