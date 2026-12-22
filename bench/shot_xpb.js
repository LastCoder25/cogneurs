const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = [];
 for (const [tag, ups, win, gain] of [['loss',0,false,0],['win',1,true,5]]) { const pg = await br.newPage({ viewport:{ width:360, height:700 }, deviceScaleFactor:1 }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  await pg.evaluate(([ups, win, gain]) => { const b = __B.player(10, 'hasard'); b.name = 'Zed'; b.fights = 5; st.roster.push(b); selectSlot(0); try { closeOv(); } catch (_) {} const foe = makeRival(10, 'humain'); const x0 = Math.floor(xpNeed(b.lvl)*0.3); b.xp = ups ? 4 : x0 + gain; showToast({ win, gain, dbl:false, foe, ups, retired:false, saved:false, b, sum:'', jr:null, loot:null, lootDue:null, xp0:x0, l0:b.lvl - ups }).catch(e => { window.__e = String(e.stack).slice(0,300); }); }, [ups, win, gain]);
  await pg.waitForTimeout(700); await pg.screenshot({ path:'/tmp/xpb_' + tag + '_a.png' }); await pg.waitForTimeout(16000); await pg.screenshot({ path:'/tmp/xpb_' + tag + '_b.png' }); console.log(await pg.evaluate(() => window.__e)); await pg.close(); }
 console.log(errs); await br.close(); })();
