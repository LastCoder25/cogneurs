// Test de bout en bout de l'expédition à deux : deux contextes de navigateur, un faux serveur Realtime (protocole Phoenix 1.0.0) en local. Aucun accès au vrai réseau.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const errs = []; const subs = new Map(); // topic -> Set(ws)
 const broker = ws => { ws.onMessage(raw => { let m; try { m = JSON.parse(raw); } catch (_) { return; }
   if (m.event === 'phx_join') { (subs.get(m.topic) || subs.set(m.topic, new Set()).get(m.topic)).add(ws); ws.send(JSON.stringify({ topic:m.topic, event:'phx_reply', payload:{ status:'ok', response:{} }, ref:m.ref })); }
   else if (m.event === 'broadcast') { for (const o of subs.get(m.topic) || []) if (o !== ws) o.send(JSON.stringify({ topic:m.topic, event:'broadcast', payload:m.payload })); }
   else if (m.event === 'heartbeat') ws.send(JSON.stringify({ topic:'phoenix', event:'phx_reply', payload:{ status:'ok' }, ref:m.ref })); }); };
 const mk = async (uid, pseudo, seed) => { const cx = await br.newContext({ viewport:{ width:+(process.env.VW||390), height:760 } }); await cx.routeWebSocket(/realtime/, broker);
  await cx.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await cx.addInitScript(([u]) => localStorage.setItem('cogneurs-sb', JSON.stringify({ at:'x', rt:'y', exp:4e9, uid:u })), [uid]);
  const pg = await cx.newPage(); pg.on('pageerror', e => errs.push(pseudo + ': ' + e)); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
  await pg.evaluate(([p, s]) => { Math.random = seeded(hash(s)); window.__DEVP = 1; LIVEV.s = 14; const b = __B.player(30, 'hasard'); b.name = p + 'X'; b.rivals = [0, 1, 2].map(() => makeRival(30, 'humain')); st.roster.push(b); const b2 = __B.player(20, 'hasard'); b2.name = p + 'Y'; b2.rivals = b.rivals; st.roster.push(b2); st.online = { pseudo:p }; apSkipAll = true; try { closeOv(); } catch (_) {} busy = false; liveStart(); }, [pseudo, seed]);
  await pg.waitForFunction(() => LIVE.up, null, { timeout:10000 }); return pg; };
 const A = await mk('aaaaaaaa-0000-0000-0000-000000000001', 'Alice', 's1'), B = await mk('bbbbbbbb-0000-0000-0000-000000000002', 'Bob', 's2');
 await A.evaluate(() => { st.man = true; }); await A.evaluate(() => liveInvite({ p:'Bob', u:'bbbbbbbb-0000-0000-0000-000000000002', T:[] }, 'exp', () => {}));
 await A.waitForSelector('.lpc', { timeout:10000 }); await A.waitForTimeout(300); await A.screenshot({ path:process.argv[2] + '/x_pick_me.png' }); await A.click('.lpc:not(.on)');
 await A.waitForSelector('.xtc', { timeout:10000 }); await A.waitForTimeout(300); await A.screenshot({ path:process.argv[2] + '/x_tier.png' }); await A.click('.xtc.on'); await A.waitForSelector('#xcgo', { timeout:10000 }); await A.waitForTimeout(250); await A.screenshot({ path:process.argv[2] + '/x_cls_a.png' }); await A.click('[data-xk="tank"]'); await A.click('#xcgo');
 await A.waitForSelector('.lobby[data-st="wait"]', { timeout:10000 }); await A.waitForTimeout(400); await A.screenshot({ path:process.argv[2] + '/x_lobby_wait.png' });
 await B.waitForSelector('#lva', { timeout:10000 }); await B.screenshot({ path:process.argv[2] + '/x_inv.png' }); await B.click('#lva'); await B.waitForSelector('.lpc', { timeout:10000 }); await B.click('.lpc.on'); await B.waitForSelector('#xcgo', { timeout:10000 }); await B.waitForTimeout(250); await B.screenshot({ path:process.argv[2] + '/x_cls_b.png' }); await B.click('[data-xk="heal"]'); await B.click('#xcgo');
 await A.waitForSelector('.lobby[data-st="join"]', { timeout:10000 }); await A.screenshot({ path:process.argv[2] + '/x_lobby_join.png' }); await B.screenshot({ path:process.argv[2] + '/x_lobby_b.png' });
 await A.waitForTimeout(2500); console.log('pendant', JSON.stringify(await A.evaluate(() => ({ LIVEX, speed, spd:spdBtn.textContent, skipDis:skipBtn.disabled, eq:EXP.cur && EXP.cur.id ? 1 : 0 }))));
 let shots = 0, ck = {A:0,B:0}, nshot = 0; const t0 = Date.now(); const LIM = +(process.env.LIM||200000);
 const stat = pg => pg.evaluate(() => ({ h:hint.textContent.slice(0, 80), m:Object.keys(MCH.q).length, wait:!!document.querySelector('#mdp.mdwait'), tiles:document.querySelectorAll('#mdp .mdt').length }));
 while (Date.now() - t0 < LIM) { for (const [pg, nm] of [[A, 'A'], [B, 'B']]) {
   const c = await pg.$('[data-xp]'); if (c) { const all = await pg.$$('[data-xp]'); await all[0].click().catch(() => {}); }
   const t = await pg.$$('#mdp .mdt:not(.off)'); if (t.length) { ck[nm]++; if (nshot < 2 && ck[nm] > 3) { nshot++; await pg.screenshot({ path:process.argv[2] + '/mm_' + nm + nshot + '.png' }); } await t[Math.floor(Math.random()*t.length)].click().catch(() => {}); }
 }
 await A.waitForTimeout(250); }
 console.log('clics', JSON.stringify(ck), JSON.stringify(await stat(A)), JSON.stringify(await stat(B)), 'manB', await B.evaluate(() => [st.man, EXP.cur && EXP.cur.id]));
 const r = await Promise.all([A, B].map(pg => pg.evaluate(() => ({ t:document.querySelector('#ovc') ? document.querySelector('#ovc').innerText.slice(0, 300) : '', best:st.expBest, after:{ LIVEX, speed, spd:spdBtn.textContent }, sh:st.roster[0].sh || 0 }))));
 await A.screenshot({ path:process.argv[2] + '/x_end.png' }); console.log(JSON.stringify(r, null, 1)); console.log('erreurs', errs.slice(0, 5), 's', Math.round((Date.now() - t0)/1000)); await br.close(); })();
