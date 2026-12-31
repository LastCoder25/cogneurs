// Audit : les rivaux suivent-ils les MÊMES contraintes et le même rythme que le joueur ? (cartes actives, passifs, mains, familles, points, équipement, prérequis, niveaux)
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), pg = await br.newPage(), er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 const out = await pg.evaluate(() => { window.__DEVP = 1; const avg = a => a.length ? +(a.reduce((x, y) => x + y, 0)/a.length).toFixed(1) : 0, res = {};
  const stat = (b) => { const ws = weaponsEq(b), nws = ws.filter(k => !isShield(k)); let act = 0; try { act = actEquipped(b).length; } catch (_) {} let pas = 0; try { pas = pasEquipped(b).length; } catch (_) {}
   const sk = b.sk.filter(k => SK[k] && !SK[k].inn), g = (typeof gearOf === 'function' ? gearOf(b) : []);
   const spent = b.stp ? STP.K.reduce((t, k) => t + (b.stp[k] || 0), 0) : -1; let reqKo = 0; try { for (const k of sk) { const rq = reqOf(k, b); if (rq) { const T = reqStat(b); for (const q in rq) if ((T[q] || 0) < rq[q]) { reqKo++; break; } } } } catch (_) {}
   return { cards:sk.length, act, pas, hands:handsUsed(b), wpn:nws.length, shield:ws.filter(isShield).length, famClash:(nws.length > 1 && oneH(nws[0]) && oneH(nws[1]) && (wcls(nws[0]) !== wcls(nws[1]) || wStatOf(nws[0]) !== wStatOf(nws[1]))) ? 1 : 0, gear:g.length, stp:spent, stpDue:(b.lvl - 1)*STP.per, reqKo, pets:sk.filter(isPet).length, ult:sk.filter(k => SK[k].ult).length, dun:sk.filter(k => /^[dgb]_/.test(k)).length, sets:(typeof gearSets === 'function' ? gearSets(b).length : 0), rq:avg(sk.map(k => (b.sq && b.sq[k] != null) ? b.sq[k] : rarOf(k))) }; };
  for (const L of [5, 12, 30, 60]) { const P = [], R = []; for (let i = 0; i < 10; i++) { P.push(stat(__B.player(L, ['hasard', 'armes2', 'sorts2', 'tank', 'familiers2'][i % 5]))); R.push(stat(makeRival(L, 'humain'))); }
   const sum = A => { const o = {}; for (const k of Object.keys(A[0])) o[k] = avg(A.map(x => x[k])); return o; }; res[L] = { joueur:sum(P), rival:sum(R) }; }
  return res; });
 for (const L in out) { console.log('niv. ' + L); for (const w of ['joueur', 'rival']) console.log('  ' + w.padEnd(7), JSON.stringify(out[L][w])); } console.log(er.slice(0, 3)); await br.close(); })();
