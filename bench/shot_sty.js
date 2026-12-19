const { chromium } = require('playwright'); const fs = require('fs'); const w = +process.argv[2] || 390;
const CASES = [['fire','Boule de feu'],['fire','Lance ardente'],['fire','Salve de braises'],['fire','Fournaise'],['ice','Pointe de glace'],['ice','Éclat de givre'],['toxic','Nuée toxique'],['toxic','Baiser venimeux'],['bolt','Chaîne d’éclairs'],['bomb','Onde de choc'],['meteor','Rocher de chef'],['tornado','Tourbillon']];
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:844 }, deviceScaleFactor:1 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(1500);
 const shots = [];
 for (const [k, fn] of CASES) { await pg.evaluate(() => { setFighters(makeRival(20), makeRival(20)); }); await pg.waitForTimeout(300);
  await pg.evaluate(({ k, fn }) => { speed = 1; window.__p = play({ k, a:0, fn, fx: k === 'bolt' || k === 'bomb' ? 'bolt' : undefined, dmg:5, hp:[fs[0].hp, fs[1].hp], q:2 }); }, { k, fn });
  for (const t of [450, 450]) { await pg.waitForTimeout(t); const d = await pg.evaluate(() => cv.toDataURL('image/png')); shots.push([fn, d]); }
  await pg.evaluate(() => window.__p); }
 console.log('erreurs', errs); fs.writeFileSync('/tmp/sty.json', JSON.stringify(shots.map(s => s[0]))); shots.forEach((s, i) => fs.writeFileSync('/tmp/sty_' + i + '.png', Buffer.from(s[1].split(',')[1], 'base64'))); await br.close(); })();
