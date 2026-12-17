// primes de maîtrise (17/12) : rang de Traversée par cogneur, éclats de niveau de classe, bonus Maître, Abîme. Aucun réseau.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = []; const pg = await br.newPage({ viewport:{ width:360, height:780 } }); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 console.log(JSON.stringify(await pg.evaluate(() => { const b = __B.player(30, 'hasard'); b.sh = 0; st.roster.push(b); const o = {};
  o.p1 = trvRankPrime(b, 1); o.p1b = trvRankPrime(b, 1); o.p5 = trvRankPrime(b, 5); o.p3 = trvRankPrime(b, 3); o.p10 = trvRankPrime(b, 10); o.rc = b.trvRc; o.sh = b.sh;
  const R = [{ k:'tank', g:100, a:xcxLv(0), b:xcxLv(900) }]; xcxShards(R, [b], ['tank:rempart']); o.cl = R[0].sh; o.lv = R[0].b.n; o.sh2 = b.sh;
  const c = { hp:100, str:10, mag:10, agi:10, spd:10, sk:[] }; xcxMasterB(c, 'tank:rempart'); o.m0 = c.hp; st.xcx = { tank:99999 }; xcxMasterB(c, 'tank:rempart'); o.m10 = [c.hp, c.str, c.agi];
  o.ab = [xtAbyss(b, 1), xtAbyss(b, 5), xtAbyss(b, 99), xtBonus(10, b), EXPT.length, expIsAb(10)];
  return o; })), errs);
 console.log(JSON.stringify(await pg.evaluate(() => { const b = st.roster[0]; b.rivals = [makeRival(30, "humain")]; try { selectSlot(0); } catch (_) {} st.xcx = { tank:0 }; st.trv = { nm:b.name, c:{ name:b.name, lvl:b.lvl }, won:12, el:2, d:3, rk:4, lv:3, xc:'tank:rempart', hp:10 }; const sh0 = b.sh; trvEnd('win'); return { d:b.sh - sh0, rc:b.trvRc, txt:(document.querySelector('#ovc')||{}).innerText.replace(/\s+/g,' ').slice(0, 500) }; })), errs);
 await br.close(); })();
