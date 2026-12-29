// sorts hybrides : définis, prérequis des deux stats, offerts, lancés, effet des stats ; prérequis par défaut des sorts épiques/légendaires
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), pg = await br.newPage(), er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 console.log(JSON.stringify(await pg.evaluate(() => { const r = {}; const ids = Object.keys(SK).filter(i => /^sp_hy_/.test(i)); r.n = ids.length; r.reqs = ids.slice(0, 3).map(i => JSON.stringify(reqOf(i)));
  const L = 30; const mk = (stp) => { Math.random = seeded(hash('hy')); const b = __B.player(L, 'hasard'); st.roster.length = 0; st.roster.push(b); b.stp = stp; b.sk = b.sk.filter(k => !SPELL1.includes(k)); return b; };
  const bM = mk({ hp:10, str:0, agi:0, spd:0, mag:48 }), bF = mk({ hp:10, str:48, agi:0, spd:0, mag:0 }), bH = mk({ hp:6, str:24, agi:0, spd:4, mag:24 });
  r.stat = [bM, bF, bH].map(b => { const T = reqTot(b); return [T.str, T.mag]; }); r.okM = reqOk(bM, 'sp_hy_jugement'); r.okF = reqOk(bF, 'sp_hy_jugement'); r.okH = reqOk(bH, 'sp_hy_jugement'); r.okH2 = reqOk(bH, 'sp_hy_lamef');
  // sorts épiques/légendaires normaux : prérequis dérivés
  const el = Object.keys(SK).filter(i => SK[i].k === 'Sort' && FUSD[i] && SK[i].w > 0 && !FUSD[i].hy && (SK[i].rar || 0) >= 3 && !SK[i].dun).slice(0, 400); r.derived = el.filter(i => reqOf(i)).length + '/' + el.length;
  // offres : nombre de cartes hybrides proposées au niveau 30
  let h = 0, t = 0; for (let i = 0; i < 300; i++) { const c = levelChoices(__B.player(30, 'hasard'), 3); for (const o of c) { t++; if (o.id && /^sp_hy_/.test(o.id)) h++; } } r.offered = h + '/' + t;
  // puissance par build pour une même carte hybride
  const cast = (b, id) => { b.sk = b.sk.concat([id]); let d = 0, n = 0; for (let i = 0; i < 40; i++) { Math.random = seeded(hash('c' + i)); const e = simulate(b, makeRival(30, 'humain')); for (const x of e) if (x.a === 0 && x.sp === id) { d += x.dmg || 0; n++; } } b.sk = b.sk.filter(k => k !== id); return n ? Math.round(d/n) : -1; };
  r.dmg = { mage:cast(bM, 'sp_hy_pacte'), guerrier:cast(bF, 'sp_hy_pacte'), hybride:cast(bH, 'sp_hy_pacte') };
  return r; })), er); await br.close(); })();
