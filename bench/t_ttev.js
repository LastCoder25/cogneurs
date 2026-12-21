// Traversée en équipe : les 16 rencontres (toutes options) et l'échoppe, effets d'équipe ; captures 326/390
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), out = process.argv[2] || '/tmp/ttev', errs = []; require('fs').mkdirSync(out, { recursive:true });
 for (const W of [326, 390]) { const pg = await br.newPage({ viewport:{ width:W, height:780 } }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  const res = await pg.evaluate(async () => { Math.random = seeded(hash('ev')); for (let i = 0; i < 3; i++) { const b = __B.player(25 + i*3, 'hasard'); b.name = ['Brakka','Ysolde','Tarn'][i]; b.fights = 10; st.roster.push(b); } try { closeOv(); } catch (_) {} busy = false;
   ttBegin(st.roster.slice(0, 3), ['tank:rempart:1', 'heal:soin:1', 'melee:brute:1']); await new Promise(r => setTimeout(r, 300)); const T = st.trvT; T.ev = null; T.ec = 200; const bad = []; let n = 0;
   for (let e = 0; e < TRVE.length; e++) for (let o = 0; o < TRVE[e].o.length; o++) { const snap = JSON.stringify([T.hp, T.ec, T.cs.map(c => [c.hp, c.str, c.mag])]); try { const r = ttEvRun(T, TRVE[e].o[o][2]); n++; if (T.hp.some(h => !(h >= 1)) || !(T.ec >= 0) || (typeof r !== 'string')) bad.push([e, o, r, T.hp, T.ec]); } catch (x) { bad.push([e, o, String(x)]); } T.hp = T.cs.map(c => Math.max(1, maxHp(c))); }
   return { n, bad }; });
  console.log(W, 'options jouées', res.n, 'anomalies', JSON.stringify(res.bad));
  await pg.evaluate(() => { const T = st.trvT; T.ev = { k:'event', e:2 }; T.ec = 80; save(); ttResume(); }); await pg.waitForTimeout(500); await pg.screenshot({ path:out + `/ev_${W}.png` });
  await pg.evaluate(() => { document.querySelector('[data-tre]').click(); }); await pg.waitForTimeout(400); await pg.screenshot({ path:out + `/evres_${W}.png` });
  await pg.evaluate(() => { const T = st.trvT; T.ev = { k:'shop' }; T.ec = 140; save(); ttResume(); }); await pg.waitForTimeout(600); await pg.screenshot({ path:out + `/shop_${W}.png` });
  await pg.close(); }
 console.log('erreurs', errs.slice(0, 5)); await br.close(); })();
