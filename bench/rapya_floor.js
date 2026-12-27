const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const er = []; pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 const snap = JSON.parse(fs.readFileSync(process.env.SNAP, 'utf8'));
 const out = await pg.evaluate((snap) => { const b = cleanFoe(snap); if (!b) return 'cleanFoe null';
  const eq = typeof actEquipped === 'function' ? actEquipped(b) : [];
  const names = id => (SK[id] && SK[id].n) || id;
  const R = []; for (let i = 0; i < 6; i++) R.push(calibrate(b, makeRival(b.lvl, 'humain'), 0.5));
  const res = {};
  for (const [pw, fl] of [[8,0],[8,0.05],[8,0.15],[8,0.3],[4,0.15],[2,0.15]]) { TURN.pw = pw; TURN.fl = fl; const cnt = {}; let n = 0, w = 0, dd = 0, casts = 0;
   for (const r of R) for (let k = 0; k < 15; k++) { Math.random = seeded(hash('r' + n)); const ev = simulate(b, r); n++; w += ev.at(-1).win === 0 ? 1 : 0; const c = {};
    for (const e of ev) { if (e.a !== 0) continue; const id = e.sp || (e.k === 'bolt' ? 'eclair' : (e.k === 'wt' ? 'tech' : null)); if (id) { cnt[id] = (cnt[id] || 0) + 1; c[id] = 1; casts++; } }
    dd += Object.keys(c).length; }
   res['pw' + pw + ' fl' + fl] = { victoires: Math.round(100*w/n), actionsMagieTechParCombat: +(casts/n).toFixed(1), differentsParCombat: +(dd/n).toFixed(2), serie: Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([k, v]) => names(k) + ' ' + Math.round(100*v/casts)).join(' · ') }; }
  TURN.pw = 8; TURN.fl = 0; return res; }, snap);
 console.log(JSON.stringify(out, null, 1), er); await br.close(); })();
