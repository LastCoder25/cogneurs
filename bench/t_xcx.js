// XP de classe (js/83) : expédition en équipe 3 → gain d'XP par classe, montée de niveau, succès, affichage (écran de classe, fin, récapitulatif, salon). Aucun réseau.
// argv : dossier des captures, largeur (défaut 390)
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), out = process.argv[2] || '.', W = +(process.argv[3] || 390), errs = [], fails = [];
 const pg = await br.newPage({ viewport:{ width:W, height:780 }, deviceScaleFactor:1 }); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const ok = (c, m) => { if (!c) fails.push(m); };
 // unités : courbe, nettoyage de sauvegarde
 const u = await pg.evaluate(() => { const r = {}; r.l1 = xcxLv(0).n; r.l2 = xcxLv(150).n; r.l10 = xcxLv(2430).n; r.l9 = xcxLv(2429).n; r.cap = xcxLv(1e9).n;
   const x = { xcx:{ tank:120.4, heal:-3, zzz:50, mage:'abc', melee:1e9 } }; xcxClean(x); r.clean = x.xcx; return r; });
 ok(u.l1 === 1 && u.l2 === 2 && u.l10 === 10 && u.l9 === 9 && u.cap === 10, 'courbe ' + JSON.stringify(u)); ok(JSON.stringify(u.clean) === JSON.stringify({ tank:120, melee:99999 }), 'nettoyage ' + JSON.stringify(u.clean));
 await pg.evaluate(() => { Math.random = seeded(hash('xcx')); for (let i = 0; i < 3; i++) { const b = __B.player(25 + i*3, 'hasard'); b.name = ['Brakka','Ysolde','Tarn'][i]; b.fights = 10; b.rivals = [makeRival(25, 'humain')]; st.roster.push(b); } try { closeOv(); } catch (_) {} busy = false;
   st.expR = { 0:10, 1:10, 2:10, 't3:0':10, 't3:1':10, 't3:2':10 }; st.xcx = { tank:140, heal:1200, melee:2400 }; cur = 0; });
 // récapitulatif dans l'encart Expédition
 await pg.evaluate(() => { XCXO.open = true; DUNOPEN.add('xsolo'); openHome('donjons'); }); await pg.waitForTimeout(400);
 await pg.evaluate(() => document.querySelector('.xcxbox').scrollIntoView({ block:'start' })); await pg.waitForTimeout(200); await pg.screenshot({ path:out + `/xcx_recap_${W}.png` });
 ok(await pg.evaluate(() => document.querySelectorAll('.xcxbox .xcxc').length === Object.keys(XCLS).length), 'récap : une carte par classe');
 // écran de classe : pastilles
 await pg.evaluate(() => { baseSpeed = 8; }); await pg.click('[data-xtm="3"]'); await pg.waitForTimeout(300); await pg.click('.xtc[data-xt="0"]'); await pg.waitForSelector('#xcgo'); await pg.waitForTimeout(300);
 await pg.click('.xcrow[data-xr="0"] [data-xk="tank"]'); await pg.click('.xcrow[data-xr="1"] [data-xk="heal"]'); await pg.click('.xcrow[data-xr="2"] [data-xk="melee"]'); await pg.waitForTimeout(200);
 await pg.screenshot({ path:out + `/xcx_cls_${W}.png` });
 ok(await pg.evaluate(() => document.querySelectorAll('.xcb .xcxpip').length >= 15 && document.querySelectorAll('.xcxt').length === 3), 'écran de classe : pastilles et titres');
 await pg.click('#xcgo');
 for (let t = 0; t < 4000; t++) { await pg.waitForTimeout(120); const s = await pg.evaluate(() => ({ c:!!document.querySelector('[data-xp]'), e:!!document.querySelector('#xpok'), cr:!!crowd }));
  if (s.e) break; if (s.c) { await pg.evaluate(() => { const c = [...document.querySelectorAll('[data-xp]')]; (c.find(x => x.classList.contains('ocat-sup')) || c[0]).click(); }); continue; }
  if (s.cr) await pg.evaluate(() => { skipNow = true; speed = 14; }); }
 await pg.waitForTimeout(2600); await pg.evaluate(() => { const e = document.querySelector('.xcxend'); if (e) e.scrollIntoView({ block:'center' }); }); await pg.waitForTimeout(300); await pg.screenshot({ path:out + `/xcx_end_${W}.png` });
 const r = await pg.evaluate(() => ({ x:st.xcx, h:st.expH[0], rows:document.querySelectorAll('.xcxend .xcxe').length, lit:document.querySelectorAll('.xcxe.lit').length, ach:Object.keys(st.ach).filter(k => /^xc\d/.test(k)), txt:(document.querySelector('.xcxend') || {}).innerText }));
 console.log(W, JSON.stringify(r));
 const g = Math.round((r.h.w > 0 ? r.h.w*10 : 5) + (r.h.w >= 10 ? 30 : 0));
 ok(r.x.tank === 140 + g && r.x.heal === 1200 + g && r.x.melee === 2400 + g, `gains attendus +${g} : ` + JSON.stringify(r.x)); ok(r.rows === 3, 'fin : 3 lignes de classe');
 if (r.x.melee >= 2430) ok(r.ach.includes('xc10melee') && r.ach.includes('xc5melee'), 'succès niv. 10 mêlée');
 // salon (Traversée) : rangée de pastilles
 await pg.evaluate(() => { closeOv(); duoSalon('trv'); }); await pg.waitForTimeout(400); await pg.screenshot({ path:out + `/xcx_salon_${W}.png` });
 ok(await pg.evaluate(() => document.querySelectorAll('.xcxs .xcxsb').length === Object.keys(XCLS).length), 'salon : pastilles');
 // Traversée : fin simulée (classe Tank, 2 jours, 6 victoires dont 1 élite) via trvEnd
 const tv = await pg.evaluate(() => { closeOv(); const b = st.roster[0], x0 = st.xcx.tank; st.trv = { v:1, sd:'s', nm:b.name, c:expBlank(b.name, b.look, b.lvl), hp:10, ec:0, rel:[], rk:1, xc:'tank:rempart', lv:3, d:2, r:-1, col:-1, path:[], map:[], ev:null, won:6, el:1, t0:Date.now(), mx:0 }; trvEnd('dead'); return { g:st.xcx.tank - x0, end:!!document.querySelector('#trvok') && !!document.querySelector('.xcxend') }; });
 ok(tv.g === 6*8 + 8 + 2*25 && tv.end, 'Traversée : ' + JSON.stringify(tv)); await pg.waitForTimeout(1500); await pg.screenshot({ path:out + `/xcx_trv_${W}.png` });
 console.log('échecs', fails); console.log('erreurs', errs.slice(0, 5)); await br.close(); process.exit(fails.length || errs.length ? 1 : 0); })();
