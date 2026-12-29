// techniques par famille : chaque technique ne se lance qu'avec une arme de SA famille ; sp avec fléau ; 6 familles de techniques équilibrées
const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 const o = await pg.evaluate(() => { const o = {}; const cnt = {}; for (const k in WT) cnt[WT[k].fam] = (cnt[WT[k].fam] || 0) + 1; o.cnt = JSON.stringify(cnt);
  const cases = [['dague','tr'], ['marteau','co'], ['lance','pe'], ['arc','di'], ['fleau','sp']]; o.used = {};
  for (const [w, fam] of cases) { const b = __B.player(30, 'hasard'); b.sk = b.sk.filter(k => !(SK[k] && SK[k].dmg && isWpn(k)) && !WT[k]); b.sk.push(w); b.wq = { [w]:2 }; b.wl = { [w]:30 }; b.wlm = 1; st.roster.push(b);
   const mine = Object.keys(WT).filter(k => WT[k].fam === fam), other = Object.keys(WT).filter(k => WT[k].fam !== fam).slice(0, 8); for (const k of mine.concat(other)) b.sk.push(k);
   let m = 0, x = 0; for (let i = 0; i < 12; i++) { const ev = simulate(b, makeRival(30)); for (const e of ev) { if (e.k === 'wt' && e.a === 0) { const id = e.tn; if (WT[id]) { if (WT[id].fam === fam) m++; else x++; } } } }
   o.used[w] = m + '/' + x; st.roster.splice(st.roster.indexOf(b), 1); } return o; });
 console.log(JSON.stringify(o)); console.log('erreurs', er); await br.close(); })();
