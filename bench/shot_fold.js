const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const W = +process.argv[2] || 720, H = +process.argv[3] || 780; const pg = await br.newPage({ viewport:{ width:W, height:H }, deviceScaleFactor:1 }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 const o = await pg.evaluate(async () => { ovEl.hidden = true; const b = __B.player(30, 'sorts2'); st.roster.push(b); st.cur = st.roster.indexOf(b); const foe = makeRival(30, 'humain'); fight(b, foe); await new Promise(r => setTimeout(r, 2500));
  const q = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), Math.round(r.left), Math.round(r.right), getComputedStyle(e).display]; };
  return { H: innerHeight, view: q('.view'), ord: q('.ordb'), spd: q('#spd') || q('.spdb') || q('[id*=spd]'), nav: q('.bnav') || q('nav') , body: document.body.className, ids: [...document.querySelectorAll('button')].filter(x => /×|x1|speed|vit/i.test(x.id + x.textContent)).map(x => x.id + ':' + x.textContent.slice(0, 6)).slice(0, 8) }; });
 await pg.screenshot({ path:'/tmp/fold_' + W + 'x' + H + '.png' }); console.log(JSON.stringify(o), er); await br.close(); })();
