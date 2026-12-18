const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 } });
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.addScriptTag({ path: __dirname + '/lib.js' });
 console.log(await pg.evaluate(async () => { const b = __B.player(30, 'hasard'); b.name = 'Brakka'; st.roster.length = 0; st.roster.push(b); st.sel = 0; save();
  const out = []; for (const f of [() => etaDays(b), () => pwUi(b), () => combatHtml(b), () => renderSide()]) { try { f(); out.push('ok'); } catch (e) { out.push(String(e.stack).split('\n').slice(0, 7).join('\n')); } } return out.join('\n---\n'); }));
 await br.close(); })();
