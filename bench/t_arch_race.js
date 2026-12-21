// usage: node t_arch_race.js race cls  -> offres des 3 styles, textes, 25 duels + 8 mêlées avec toutes les cartes
const { chromium } = require('playwright'); const path = require('path');
const RACE = process.argv[2], CLS = process.argv[3];
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:326, height:780 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const o = await pg.evaluate(([RACE, CLS]) => { const r = { err:[], n:{}, offers:{}, cast:{}, noxs:[] };
  const keys = Object.keys(ARCH).filter(k => ARCH[k].race === RACE && ARCH[k].cls === CLS);
  for (const k of keys) { const A = ARCH[k], sid = k.split(':')[1]; r.n[k] = A.cards.length; r.offers[k] = {};
   for (const [id] of A.cards) { if (!SK[id]) r.err.push('no SK ' + id); if (!UPG[id]) r.err.push('no UPG ' + id); if (!ICO[id]) r.err.push('no ICO ' + id); for (let L = 1; L <= 3; L++) { const t = lvText0(id, L); if (!t || /undefined|NaN/.test(t)) { r.err.push('txt ' + id); break; } } }
   for (let i = 0; i < 80; i++) { const c = expBlank('T', { race:RACE }, 40); xcApply(c, CLS + ':' + sid + ':10:4'); try { if (!archOf(c)) { r.err.push('archOf ' + k); break; } for (const x of expOffs(c, false)) if (x.id && SK[x.id] && SK[x.id].arch === k) r.offers[k][x.id] = 1; } catch (e) { r.err.push(e.message); } }
   r.offers[k] = Object.keys(r.offers[k]).length;
   const ids = A.cards.map(c => c[0]);
   for (let i = 0; i < 6; i++) { try { const T1 = [0,1,2].map(() => { const b = expBlank('T', { race:RACE }, 30); b.sk = b.sk.concat(ids.filter(x => !b.sk.includes(x))); return b; }); const ev = simulateMelee(T1, [0,1,2].map(() => makeRival(30, RACE))); for (const e of ev) if (e.id && ids.includes(e.id)) r.cast[e.id] = 1; } catch (e) { r.err.push('mel ' + e.message); } }
   for (let i = 0; i < 20; i++) { try { const b = expBlank('T', { race:RACE }, 30); b.sk = b.sk.concat(ids.filter(x => !b.sk.includes(x))); const ev = simulate(b, makeRival(30, RACE)).ev || []; for (const e of ev) if (e.id && ids.includes(e.id)) r.cast[e.id] = 1; } catch (e) { r.err.push('duel ' + e.message); } } }
  r.cast = Object.keys(r.cast).length; return r; }, [RACE, CLS]);
 console.log(JSON.stringify(o), er); await br.close(); })();
