const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:326, height:780 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const o = await pg.evaluate(() => { const r = { solo:{}, ecurie:{}, err:[], txt:0 }; const A = ARCH['pois:venin'];
  for (let i = 0; i < 80; i++) { const c = expBlank('T', {}, 40); xcApply(c, 'pois:venin:10:4'); try { for (const x of expOffs(c, false)) if (x.id && SK[x.id] && SK[x.id].arch) r.solo[x.id] = (r.solo[x.id] || 0) + 1; } catch (e) { r.err.push(e.message); } }
  r.lock = []; for (let i = 0; i < 60; i++) { const c = expBlank('T', {}, 40); xcApply(c, 'pois:venin:3:1'); for (const x of expOffs(c, false)) if (x.id === 'pv_fest' || x.id === 'sp_catal') r.lock.push(x.id); }
  st.xcx = { pois:99999 }; window.__RACE = 'humain'; for (let i = 0; i < 120; i++) { const b = __B.player(30, 'hasard'); st.roster.push(b); try { for (const x of levelChoices(b)) if (x.id && SK[x.id] && SK[x.id].arch) r.ecurie[x.id] = (r.ecurie[x.id] || 0) + 1; } catch (e) { r.err.push(e.message); } st.roster.pop(); }
  for (const [id] of A.cards) for (let L = 1; L <= 3; L++) { const t = lvText0(id, L); if (!t || /undefined|NaN/.test(t)) r.err.push('txt ' + id); else r.txt++; }
  for (let i = 0; i < 8; i++) { const T1 = [0,1,2].map(() => { const b = __B.player(30, 'hasard'); b.sk = b.sk.concat(A.cards.map(c => c[0]).concat(['poison']).filter(x => !b.sk.includes(x))); return b; }); try { simulateMelee(T1, [0,1,2].map(() => makeRival(30, 'humain'))); simulate(T1[0], makeRival(30, 'humain')); } catch (e) { r.err.push(e.message); } }
  CXRACE = 'humain'; document.body.innerHTML = '<div style="padding:8px;background:#1d1410">' + cxClassesHtml() + '</div>'; const d = [...document.querySelectorAll('.cxd')]; d[d.length - 1].open = true; return r; });
 await pg.screenshot({ path:'/tmp/arch.png', fullPage:true }); console.log(JSON.stringify(o), er); await br.close(); })();
