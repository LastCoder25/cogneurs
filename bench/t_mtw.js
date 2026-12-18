// Traversée à deux, de bout en bout : deux contextes, faux serveur Realtime local (aucun vrai réseau). Coupure de Bob (page fermée 35 s → pause chez Alice), retour de Bob (reprise par le journal), fin identique des deux côtés.
const { chromium } = require('playwright');
(async () => { const out = process.argv[2], VW = +(process.env.VW || 390), br = await chromium.launch(), errs = [], subs = new Map();
 const broker = ws => { ws.onMessage(raw => { let m; try { m = JSON.parse(raw); } catch (_) { return; }
   if (m.event === 'phx_join') { (subs.get(m.topic) || subs.set(m.topic, new Set()).get(m.topic)).add(ws); ws.send(JSON.stringify({ topic:m.topic, event:'phx_reply', payload:{ status:'ok', response:{} }, ref:m.ref })); }
   else if (m.event === 'broadcast') { for (const o of subs.get(m.topic) || []) if (o !== ws) try { o.send(JSON.stringify({ topic:m.topic, event:'broadcast', payload:m.payload })); } catch (_) {} }
   else if (m.event === 'heartbeat') ws.send(JSON.stringify({ topic:'phoenix', event:'phx_reply', payload:{ status:'ok' }, ref:m.ref })); });
  ws.onClose(() => { for (const s of subs.values()) s.delete(ws); }); };
 const ctx = {}, open = async (uid, pseudo, seed, fresh) => { let cx = ctx[pseudo]; if (!cx) { cx = ctx[pseudo] = await br.newContext({ viewport:{ width:VW, height:780 } }); await cx.routeWebSocket(/realtime/, broker); await cx.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
   await cx.addInitScript(([u]) => localStorage.setItem('cogneurs-sb', JSON.stringify({ at:'x', rt:'y', exp:4e9, uid:u })), [uid]); }
  const pg = await cx.newPage(); pg.on('pageerror', e => errs.push(pseudo + ': ' + e)); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
  await pg.evaluate(([p, s, fresh]) => { window.__DEVP = 1; LIVEV.s = 14; apSkipAll = true; if (fresh) { Math.random = seeded(hash(s)); const b = __B.player(20, 'hasard'); b.name = p + 'X'; b.rivals = [makeRival(20, 'humain')]; st.roster.push(b); st.online = { pseudo:p }; save(); } try { closeOv(); } catch (_) {} busy = false; refresh(); liveStart(); }, [pseudo, seed, fresh]);
  await pg.waitForFunction(() => LIVE.up, null, { timeout:15000 }); return pg; };
 const UA = 'aaaaaaaa-0000-0000-0000-000000000001', UB = 'bbbbbbbb-0000-0000-0000-000000000002';
 let A = await open(UA, 'Alice', 's1', 1), B = await open(UB, 'Bob', 's2', 1);
 await A.evaluate(() => { st.man = true; }); await A.evaluate(([u]) => liveInvite({ p:'Bob', u, T:[] }, 'trv', () => {}), [UB]);
 await A.waitForSelector('#xcgo', { timeout:10000 }); await A.click('[data-xk="tank"]'); await A.click('#xcgo');
 await B.waitForSelector('#lva', { timeout:10000 }); await B.click('#lva'); await B.waitForSelector('#xcgo', { timeout:10000 }); await B.click('[data-xk="heal"]'); await B.click('#xcgo');
 const shots = new Set(), shot = async (pg, k) => { if (shots.has(k)) return; shots.add(k); await pg.waitForTimeout(250); await pg.screenshot({ path:`${out}/tw_${k}_${VW}.png` }); };
 const act = async (pg, nm) => { { const t = await pg.$$('#mdp .mdt:not(.off)'); if (t.length) { MM[nm]++; await t[Math.floor(Math.random()*t.length)].click().catch(() => {}); return; } } const s = await pg.evaluate(() => { const q = x => !!document.querySelector(x); return { me:q('.twturn.me'), map:q('.trvmap'), card:q('[data-tro]'), rel:q('[data-trp]'), ev:q('[data-tre]'), camp:q('#trvrest'), shop:q('.trvbuy') || (q('#trvok') && /Échoppe/.test((document.querySelector('#ovt') || {}).textContent || '')), ok:q('#trvok'), pz:q('.twpz'), end:!st.tw && q('#trvok'), busy, wait:q('.twturn:not(.me)') }; });
  if (s.busy) { await shot(pg, 'fight'); return; } if (s.end) return 'end'; if (s.pz) { await shot(pg, 'pause'); return 'pause'; }
  if (s.map && s.me) { await shot(pg, 'map_me'); await pg.evaluate(() => document.querySelector('.trvn.av[data-trn]').click()); return; } if (s.map && s.wait) { await shot(pg, 'map_wait'); return; }
  if (s.rel) { await shot(pg, 'relic'); await pg.click('[data-trp]'); return; } if (s.card) { await shot(pg, 'card'); const c = await pg.$$('[data-tro]'); await c[nm === 'A' ? 0 : c.length - 1].click(); return; }
  if (s.ev) { await shot(pg, 'event'); await pg.click('[data-tre]'); return; } if (s.camp) { await shot(pg, 'camp'); await pg.click(nm === 'A' ? '#trvrest' : '#trvtrain'); return; }
  if (s.shop) { await shot(pg, 'shop'); await pg.click('#trvok'); return; } if (s.ok) { await pg.click('#trvok'); return; } };
 const MM = {A:0,B:0}; const t0 = Date.now(); let cut = 1, stA, stB, pauseSeen = 0;
 while (Date.now() - t0 < +(process.env.LIM||240000)) { const ra = await act(A, 'A'); if (ra === 'pause') pauseSeen = 1; const rb = B ? await act(B, 'B') : null;
  const iA = await A.evaluate(() => TWD.cur ? TWD.cur.i : -1);
  if (!cut && iA >= 14 && B) { cut = 1; console.log('coupure de Bob à i =', iA); await B.close(); B = null; setTimeout(async () => { B = await open(UB, 'Bob', 's2', 0); await B.evaluate(() => { DUNOPEN.add('trv'); openHome('donjons'); }); await B.waitForTimeout(400); await B.screenshot({ path:`${out}/tw_resume_${VW}.png` }); await B.click('#twgo'); console.log('Bob reprend'); }, 35000); }
  if (ra === 'end' && B && (await act(B, 'B')) === 'end') break; await A.waitForTimeout(200); }
 const r = await Promise.all([A, B].map(pg => pg && pg.evaluate(() => JSON.stringify((st.trvH || [])[0]))));
 await A.screenshot({ path:`${out}/tw_end_${VW}.png` }); console.log('mf', JSON.stringify(await Promise.all([A, B].map(pg => pg.evaluate(() => { const m = (st.tw && st.tw.mf) || {}; return [Object.keys(m).length, JSON.stringify(m).length, st.tw && st.tw.man, JSON.stringify(m).slice(0,160)]; })))), 'clics', MM); console.log('fin', r, 'pause vue', pauseSeen, 'erreurs', errs.slice(0, 6), Math.round((Date.now() - t0)/1000) + ' s'); await br.close(); })();
