const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:326, height:780 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const o = await pg.evaluate(() => { const r = { err:[], offers:{}, n:{}, lock:0, cast:{} };
  for (const k of ['heal:baton','heal:gardien','heal:lumiere']) { const A = ARCH[k]; r.n[k] = A.cards.length; r.offers[k] = {};
   for (const [id] of A.cards) { if (!SK[id]) r.err.push('no SK ' + id); if (!UPG[id]) r.err.push('no UPG ' + id); for (let L = 1; L <= 3; L++) { const t = lvText0(id, L); if (!t || /undefined|NaN/.test(t)) { r.err.push('txt ' + id); break; } } }
   for (let i = 0; i < 80; i++) { const c = expBlank('T', {}, 40); xcApply(c, k + ':10:4'); try { for (const x of expOffs(c, false)) if (x.id && SK[x.id] && SK[x.id].arch === k) r.offers[k][x.id] = 1; } catch (e) { r.err.push(e.message); } }
   r.miss = (r.miss||[]).concat(A.cards.map(c=>c[0]).filter(i=>!r.offers[k][i]).map(i=>i+'@'+A.cards.find(c=>c[0]===i)[1]+'/'+A.cards.find(c=>c[0]===i)[2])); r.offers[k] = Object.keys(r.offers[k]).length;
   const ids = A.cards.map(c => c[0]);
   for (let i = 0; i < 6; i++) { const T1 = [0,1,2].map(() => { const b = __B.player(30, 'hasard'); b.sk = b.sk.concat(ids.filter(x => !b.sk.includes(x))); return b; }); try { const ev = simulateMelee(T1, [0,1,2].map(() => makeRival(30, 'humain'))); for (const e of ev) if (e.id && ids.includes(e.id)) r.cast[e.id] = 1; const e2 = simulate(T1[0], makeRival(30, 'humain')); for (const e of e2) if (e.id && ids.includes(e.id)) r.cast[e.id] = 1; } catch (e) { r.err.push(k + ' ' + e.message); } }
  }
  r.cast = Object.keys(r.cast).length; return r; });
 console.log(JSON.stringify(o), er); await br.close(); })();
