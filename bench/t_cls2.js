const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage(); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const o = await pg.evaluate(() => { const r = { seen:{}, err:[], txt:0 };
  for (const lvl of [2, 3, 8]) { st.xcx = {}; for (const k of Object.keys(XCLS)) st.xcx[k] = lvl >= 8 ? 250000 : lvl >= 3 ? 400 : 0; /* XP selon xcxLv : valeurs larges */
   const cl = Object.keys(CLSOLO).filter(id => xcxOf(CLSOLO[id].cls).n >= CLSOLO[id].lv); r['unlocked' + lvl] = cl.length; }
  st.xcx = { tank:99999, heal:99999, melee:99999, dist:99999, mage:99999, pois:99999 };
  for (const race of ['humain','robot','squelette','orc','golem','elem']) { window.__RACE = race; for (let i = 0; i < 40; i++) { const b = __B.player(30, 'hasard'); st.roster.push(b); try { for (const x of levelChoices(b)) if (x.id && CLSOLO[x.id]) r.seen[x.id] = (r.seen[x.id] || 0) + 1; } catch (e) { r.err.push(e.message); } st.roster.pop(); } }
  for (const id of Object.keys(CLSOLO)) for (let L = 1; L <= 3; L++) { const t = lvText0(id, L); if (!t || /undefined|NaN/.test(t)) r.err.push('txt ' + id); else r.txt++; }
  for (let i = 0; i < 6; i++) { const T1 = [0,1,2].map(() => { const b = __B.player(30, 'hasard'); b.sk = b.sk.concat(Object.keys(CLSOLO).filter(x => !b.sk.includes(x))); return b; }); try { simulateMelee(T1, [0,1,2].map(() => makeRival(30, 'humain'))); simulate(T1[0], makeRival(30, 'humain')); } catch (e) { r.err.push(e.message); } }
  return r; });
 console.log(JSON.stringify(o)); console.log(er); await br.close(); })();
