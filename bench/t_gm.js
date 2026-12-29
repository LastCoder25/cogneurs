// guerrier pur (1 arme + 8 techniques de sa famille, 70 % Force) contre mage pur (8 sorts d'élément, 70 % Magie) : dégâts par action (mannequin) et victoires contre 8 rivaux bruts
const { chromium } = require('playwright'); const [,, LV = '12,30,45', lives = '8', FAM = 'tr', WP = 'epee'] = process.argv;
(async () => { const br = await chromium.launch(), pg = await br.newPage(), er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 const res = await pg.evaluate(({ LV, lives, FAM, WP }) => { window.__DEVP = 1; DUM.runs = 3; const out = {};
  const sorts = Object.keys(SK).filter(i => FUSD[i] && SK[i].k === 'Sort' && SK[i].w > 0 && !SK[i].dun && !FUSD[i].ms && !FUSD[i].hy && (SK[i].race || 'humain') === 'humain' && (SK[i].rar || 0) <= 3 && !/^sp_(t_|m_|h_|d_|x2|rb|sq|ok|gt|el)/.test(i));
  const techs = Object.keys(WT).filter(i => WT[i].fam === FAM);
  const setStp = (c, a) => { const T = stpTotal(c), p = {}; let n = 0; for (const k of STP.K) { p[k] = Math.round(T*(a[k] || 0)); n += p[k]; } p[Object.keys(a)[0]] += T - n; c.stp = p; };
  for (const L of LV.split(',').map(Number)) { Math.random = seeded(hash('rv' + L)); const R = []; for (let i = 0; i < 8; i++) R.push(makeRival(L, 'humain'));
   const wr = c => { let w = 0, n = 0; for (const rv of R) for (let t = 0; t < 3; t++) { Math.random = seeded(hash('d' + n)); w += simulate(c, rv).at(-1).win === 0 ? 1 : 0; n++; } return 100*w/n; };
   const o = { G:{ w:[], d:[] }, M:{ w:[], d:[] } };
   for (let v = 0; v < +lives; v++) for (const k of ['G', 'M']) { Math.random = seeded(hash('g' + L + v)); const g = __B.player(L, 'hasard'); st.roster.length = 0; st.roster.push(g); delete g.stp; delete g.sa; g.sk = g.sk.filter(x => !isAct(x) && !isWpn(x) || x === 'potion'); g.wq = Object.assign({}, g.wq, { [WP]:2 });
    if (k === 'G') { g.sk.push(WP, ...techs.slice(0, 8)); setStp(g, { str:0.7, hp:0.2, spd:0.1 }); } else { const sh = sorts.slice().sort(() => Math.random() - 0.5).slice(0, 8); g.sk.push(...sh); setStp(g, { mag:0.7, hp:0.2, spd:0.1 }); }
    const s = dummyStats(g); o[k].d.push(s.dmg/s.acts); o[k].w.push(wr(g)); }
   const m = a => +(a.reduce((x, y) => x + y, 0)/a.length).toFixed(1); out[L] = { guerrier:{ dmg:m(o.G.d), win:m(o.G.w) }, mage:{ dmg:m(o.M.d), win:m(o.M.w) } }; }
  return out; }, { LV, lives, FAM, WP });
 console.log(JSON.stringify(res), er); await br.close(); })();
