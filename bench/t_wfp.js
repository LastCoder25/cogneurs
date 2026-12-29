// famille d'arme + compétences associées : pastille au butin et à l'inventaire, feuille de détail (326/390)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const W = +(process.argv[2] || 326); const pg = await br.newPage({ viewport:{ width:W, height:780 }, deviceScaleFactor:2 }); const er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 const o = await pg.evaluate(() => { const b = __B.player(20, 'hasard'); b.name = 'Brakka'; b.sk = b.sk.filter(k => !(SK[k] && SK[k].dmg && isWpn(k))); b.sk.push('epee'); b.wq = { epee:1 }; b.wl = { epee:20 }; b.wlm = 1; for (const k of ['taillade', 'saignee', 'ombre', 'bond', 'fracas']) if (!b.sk.includes(k)) b.sk.push(k); st.roster.push(b); b.lbox = b.lbox || []; 
  const e = { id:'cimeterre', q:2, l:20, lv:1 }; try { lootStore && 0; } catch (_) {} b.box = b.box || b.lbox; const d = { t:'w', e };
  try { (b.chest = b.chest || []).push(d); } catch (_) {}
  const h = wfPill(b, 'cimeterre'); const html = `<div style="padding:12px;background:#1b110a">${h}${wfPill(b, 'epee')}${wfPill(b, 'fronde')}${wfPill(b, 'trident')}</div>`;
  document.body.insertAdjacentHTML('afterbegin', html.replace('<div ', '<div id="wfpt" style="position:relative;z-index:50;" ')); return { n:wfSkills(b, 'epee').map(k => k), fronde:wfSkills(b, 'fronde').length }; });
 await pg.click('#wfpt [data-wfk="epee"]'); await pg.waitForTimeout(300); await pg.screenshot({ path:'/tmp/wfp' + W + '.png' }); console.log(JSON.stringify(o), er); await br.close(); })();
