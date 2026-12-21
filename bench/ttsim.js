// Traversée en équipe : parties complètes sans écran (cogneurs « hasard » de niveau L, choix au hasard ou « optimisateur » SMART=1). node bench/ttsim.js L N n
//   env : CLS='tank:rempart,heal:baton,melee:brute' (classes, « - » = Libre) ; CFG = JS exécuté dans la page (ex. TRVT.m[3]=1.1) ; SMART=1
const { chromium } = require('playwright');
(async () => { const L = +process.argv[2] || 20, N = +process.argv[3] || 12, n = +process.argv[4] || 3, br = await chromium.launch(), pg = await br.newPage(), errs = [];
 pg.on('pageerror', e => errs.push(String(e))); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 if (process.env.CFG) await pg.evaluate(c => (0, eval)(c), process.env.CFG);
 const res = await pg.evaluate(async ([L, N, n, cls0, smart]) => { const out = []; const DC = ['tank:rempart', 'heal:baton', 'melee:brute', 'dist:archer', 'mage:baton'];
  for (let k = 0; k < N; k++) { Math.random = seeded(hash('ttsim' + L + ':' + n + ':' + k)); const cls = Array.from({ length:n }, (_, i) => (cls0 && cls0[i % cls0.length]) || DC[i % DC.length]);
   const bs = cls.map((x, i) => { const b = __B.player(L, 'hasard'); b.name = 'C' + i; return b; }), sd = 'S' + hash('s' + L + k), cs = bs.map((b, i) => expSeed(sd, ':c' + i, () => expBlank(b.name, b.look, b.lvl)));
   cs.forEach((c, i) => { xcApply(c, cls[i]); xcxMasterB(c, cls[i], bs[i]); }); xcTeam(cs, cls);
   const pick = (c, tag, i) => { const O = expSeed(sd, ':o' + tag + i, () => expOffs(c, n) || []); if (!O.length) return; let x = O[Math.floor(Math.random()*O.length)]; if (smart) { const xs = O.find(o => o.t === 'xs'); if (xs && Math.random() < 0.6) x = xs; } expSeed(sd, ':a' + tag + i, () => expAp(c, x, null)); };
   for (let s = 0; s < TRVT.st0; s++) cs.forEach((c, i) => pick(c, 'z' + s, i));
   const T = { sd, n, nm:bs.map(b => b.name), cs, xcs:cls, hp:cs.map(c => Math.max(1, maxHp(c))), rel:[], rk:1, lv:1, d:0, r:-1, col:-1, path:[], map:trvMap(sd, 0, 1), L:Math.round(bs.reduce((a, b) => a + b.lvl, 0)/n), won:0, el:0 };
   const mx = i => Math.max(1, maxHp(T.cs[i])); let why = null, steps = 0, boss = 0;
   const battle = (t, r, c) => { for (const ph of t === 'b' ? [1, 2] : [1]) { const foes = ttFoes(T, t, r, c, ph), TA = T.cs.map((x, i) => Object.assign({}, x, { hpNow:T.hp[i], ucNow:0 })), XO = xrOrder(TA), TS = XO.T; Math.random = seeded(hash(sd + ':f' + steps + ':' + ph)); let evs; try { evs = simulateMelee(TS, foes); } finally { Math.random = Math.random; }
     const e = evs.at(-1), ok = e.win === 0 && !e.to; T.cs.forEach((x, i) => { T.hp[i] = Math.max(0, Math.min(mx(i), Math.round(e.hpa[XO.ix.indexOf(i)]))); }); if (!ok) return false; if (t === 'b' && ph === 1) T.cs.forEach((x, i) => { if (T.hp[i] <= 0) T.hp[i] = Math.round(mx(i)*TRVT.rv); }); } return true; };
   while (!why && steps++ < 40) { const nx = trvNext(T), r = T.r + 1; let t, c; if (T.r >= TRV.rows - 1) { t = 'b'; c = -1; } else { c = nx[Math.floor(Math.random()*nx.length)]; t = T.map[r][c].t; if (t !== 'f' && t !== 'x') { if (t === 't') { const kk = ttRelPick(T); if (kk) ttRel(T, kk); } else ttHeal(T, TRVT.hl); T.r = r; T.col = c; T.path.push([r, c]); continue; } T.r = r; T.col = c; T.path.push([r, c]); }
    if (t === 'b') boss = 1; const ok = battle(t, t === 'b' ? TRV.rows : r, c); if (!ok) { why = t === 'b' ? 'bossloss' : 'dead'; break; } T.won++; T.cs.forEach((x, i) => { if (T.hp[i] <= 0) T.hp[i] = Math.round(mx(i)*TRVT.rv); }); if (t === 'x') { const kk = ttRelPick(T); if (kk) ttRel(T, kk); } if (t === 'b') { if (T.d >= TRVT.days - 1) { why = 'win'; break; } T.d++; T.r = -1; T.col = -1; T.path = []; T.map = trvMap(sd, T.d, 1); ttHeal(T, 1); continue; } T.cs.forEach((c2, i) => pick(c2, 'r' + T.won, i)); }
   out.push({ why:why || 'steps', won:T.won, boss }); }
  return out; }, [L, N, n, process.env.CLS ? process.env.CLS.split(',') : null, !!process.env.SMART]);
 const ok = res.filter(r => r.why === 'win').length, bo = res.filter(r => r.boss).length; console.log(`niv. ${L} ${n}v${n} : ${ok}/${N} réussies (${Math.round(ok/N*100)} %), boss atteint ${bo}, victoires ${(res.reduce((a, r) => a + r.won, 0)/N).toFixed(1)}`, errs.length ? errs.slice(0, 3) : '');
 await br.close(); })();
