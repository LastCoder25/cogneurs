// Traversée SOLO : courses complètes sans écran ni réseau. node bench/trvsim.js NIV N RANGS POLITIQUE
//   RANGS : « 1,5,10 » ; POLITIQUE : hasard | opt (optimisateur : cartes testées au banc, route selon les PV, achats utiles)
//   env : CLS=tank:rempart (classe:style) ou « - » (Libre, défaut) ; TRVSET='{"lv":[..]}' réglages (Object.assign sur TRV)
const { chromium } = require('playwright');
(async () => { const L = +process.argv[2] || 20, N = +process.argv[3] || 16, RK = (process.argv[4] || '1').split(',').map(Number), POL = process.argv[5] || 'hasard', br = await chromium.launch(), pg = await br.newPage(), errs = [];
 pg.on('pageerror', e => errs.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200);
 if (process.env.CFG) await pg.evaluate(c => (0, eval)(c), process.env.CFG);
 const out = await pg.evaluate(async ([L, N, RK, POL, CLS, SET]) => { console.warn = () => {}; if (SET) Object.assign(TRV, SET.TRV || {}); if (SET && SET.TRKR) Object.assign(TRKR, SET.TRKR); if (SET && SET.TRK) for (const i in SET.TRK) TRK[i].k = SET.TRK[i];
  const OPT = POL === 'opt', res = {};
  const wins = (T, o, foe, n) => { const C = JSON.parse(JSON.stringify(T.c)); C.__xp = 1; try { expAp(C, o); } catch (_) { return -1; } const sv = Math.random; let w = 0; for (let q = 0; q < n; q++) { Math.random = seeded(hash(T.sd + ':bq' + q)); try { const e = simulate(Object.assign({}, C, { hpNow:Math.max(T.hp, trvMax(T)*0.7) }), JSON.parse(JSON.stringify(foe))).at(-1); if (e.win === 0) w++; } catch (_) {} } Math.random = sv; return w; };
  const pickCard = (T, offs) => { offs = offs.filter(o => o && !xPetFull(T.c, o)); if (!offs.length) return null; if (!OPT) return offs[Math.floor(Math.random()*offs.length)];
    const foe = trvFoe(T, T.d, Math.min(3, TRV.rows - 1), 0, 'f'); let bo = offs[0], bs = -1; for (const o of offs) { const w = wins(T, o, foe, 6); if (w > bs) { bs = w; bo = o; } } return bo; };
  const ap = (T, o) => { if (!o) return; expAp(T.c, o, null); T.hp = Math.min(T.hp, trvMax(T)); };
  const RP = ['phenix', 'coeur', 'lame', 'grim', 'tambour', 'gourde', 'braise', 'masque', 'orage', 'bourse', 'carte', 'plume', 'trefle'];
  const pickRel = (T, rel) => OPT ? rel.slice().sort((a, b) => RP.indexOf(a) - RP.indexOf(b))[0] : rel[Math.floor(Math.random()*rel.length)];
  async function course(sd, rk) { Math.random = seeded(hash('tv' + sd)); const b = { name:'S' + sd }, c = expSeed(sd, ':tc', () => expBlank(b.name, { race:'humain' }, L)), xc = CLS; const cl = trvCls(xc); if (cl) trvXc(c, xc);
    const T = st.trv = { v:1, sd, nm:b.name, c, hp:0, ec:0, rel:[], rk, xc, lv:trvLives(rk), d:0, r:-1, col:-1, path:[], map:trvMap(sd, 0, rk), won:0, el:0, mx:0, shEarly:0 }; T.hp = trvMax(T); let why = null;
    try { if (xc === '-') for (const h of [0, 1]) { const O = h && handsUsed(c) !== 1 ? [] : expWOffs(c, h); if (O.length) ap(T, pickCard(T, O)); }
      for (let i = 0; i < trvSt0(rk); i++) { let of = trvOffs(T); if (i === 0 && cl) of = trvKeyIn(c, of, false); ap(T, pickCard(T, of)); }
      let guard = 0; while (!why && guard++ < 200) { const mx = trvMax(T), H = TRV.rows; let nx = T.r >= H - 1 ? ['b'] : trvNext(T).map(q => (T.r + 1) + ':' + q), cell;
        if (OPT) { const sc = s => { if (s === 'b') return 0; const [r, q] = s.split(':').map(Number), t = T.map[r][q].t, low = T.hp < mx*0.6; return t === 'c' ? (low ? 9 : 3) : t === 's' ? (T.ec >= 40 || low ? 6 : 1) : t === 't' ? 8 : t === 'f' ? (low ? 1 : 5) : t === 'e' ? 2 : t === 'x' ? (T.hp > mx*0.8 ? 7 : -3) : 0; }; cell = nx.slice().sort((a, b) => sc(b) - sc(a))[0]; } else cell = nx[Math.floor(Math.random()*nx.length)];
        let r, q, t; if (cell === 'b') { r = H; q = -1; t = 'b'; } else { [r, q] = cell.split(':').map(Number); t = T.map[r][q].t; T.r = r; T.col = q; T.path.push([r, q]); }
        if (t === 'f' || t === 'x' || t === 'b') { const foe = trvFoe(T, T.d, Math.min(r, TRV.rows - 1), q, t), A = Object.assign({}, T.c, { hpNow:T.hp, ucNow:trvHas('orage') ? Math.round(UCH.full/2) : 0 }); Math.random = seeded(hash(sd + ':f' + T.d + ':' + r + ':' + q + ':' + T.lv + ':' + T.won));
          const EV = simulate(A, foe), e = EV.at(-1); (window.__L = window.__L || []).push({ t, n:EV.filter(q => q.a != null && q.k !== 'end').length, win:e.win, lost:(T.hp - e.hp[0])/mx }); Math.random = seeded(hash(sd + 'x' + T.won + T.lv + r));
          if (e.win === 0) { T.hp = Math.max(1, Math.min(mx, Math.round(e.hp[0]))); if (trvHas('gourde')) T.hp = Math.min(mx, T.hp + Math.round(mx*0.08)); T.won++; if (t === 'x') T.el++;
            const g = t === 'b' ? TRV.ecb : ri(...(t === 'x' ? TRV.ecx : TRV.ec)); T.ec += Math.round(g*(trvHas('bourse') ? 1.4 : 1)*trvMods(rk).ec); const rel = t === 'x' || t === 'b' ? trvRelPick(T, t === 'b' ? 3 : 1) : [];
            if (rel.length) trvApplyRel(T, pickRel(T, rel)); if (typeof window.__onBoss === 'function' && t === 'b') window.__onBoss(T); ap(T, pickCard(T, trvOffs(T)));
            if (t === 'b') { if (T.d >= TRV.days - 1) { why = 'win'; break; } T.hp = Math.min(mx, Math.round(T.hp + (mx - T.hp)*TRV.boss*trvMods(rk).heal)); T.d++; T.r = -1; T.col = -1; T.path = []; T.map = trvMap(sd, T.d, rk); } }
          else { if (trvHas('masque')) T.rel = T.rel.filter(k => k !== 'masque'); else T.lv--; T.hp = Math.max(1, Math.round(mx*TRV.lose)); if (r < TRV.rows) { T.path.pop(); const p = T.path.at(-1); T.r = p ? p[0] : -1; T.col = p ? p[1] : -1; } if (T.lv <= 0) why = 'dead'; } continue; }
        if (t === 't') { const k = trvRelPick(T, 1)[0]; if (k) trvApplyRel(T, k); else T.ec += Math.round(45*trvMods(rk).ec); continue; }
        if (t === 'c') { const h = Math.round(mx*(trvHas('braise') ? 0.55 : TRV.rest)*trvMods(rk).heal); if (T.hp < mx*(OPT ? 0.65 : 0.6)) T.hp = Math.min(mx, T.hp + h); else ap(T, pickCard(T, trvOffs(T))); continue; }
        if (t === 'e') { const E = TRVE[trvEvRoll(T)], O = E.o[Math.floor(Math.random()*E.o.length)], rs = O[2](T); if (rs === 'card') ap(T, pickCard(T, trvOffs(T))); else if (rs === 'rel') { const k = trvRelPick(T, 1)[0]; if (k) trvApplyRel(T, k); } continue; }
        if (t === 's') { const offs = trvOffs(T).slice(0, 3), rl = trvRelPick(T, 1), pr = o => trvPrice(rk, TRVP.card[Math.max(0, Math.min(4, cardInfo(o).r | 0))]), pH = trvPrice(rk, TRVP.heal), pR = trvPrice(rk, TRVP.rel);
          if (T.hp < mx*0.6 && T.ec >= pH) { T.ec -= pH; T.hp = Math.min(mx, T.hp + Math.round(mx*Math.round(30*trvMods(rk).heal)/100)); }
          if (rl[0] && T.ec >= pR && (OPT || Math.random() < 0.5)) { T.ec -= pR; trvApplyRel(T, rl[0]); }
          for (const o of offs) { if (T.ec >= pr(o) && !xPetFull(T.c, o) && (OPT ? true : Math.random() < 0.5)) { T.ec -= pr(o); ap(T, o); } } continue; }
      }
    } catch (e) { why = 'err:' + e.message; } finally { st.trv = null; } return { why: why || 'cap', d:T.d, won:T.won, lv:T.lv, el:T.el }; }
  for (const rk of RK) { const r = []; for (let k = 0; k < N; k++) r.push(await course(7000 + k*13 + L, rk)); const ok = r.filter(x => x.why === 'win').length, er = r.filter(x => /^err/.test(x.why)); res[rk] = { ok, N, pct:Math.round(ok/N*100), days:+(r.reduce((a, x) => a + x.d, 0)/N).toFixed(2), won:+(r.reduce((a, x) => a + x.won, 0)/N).toFixed(1), err:er.length ? er[0].why : '' }; }
  const G = {}; for (const x of (window.__L || [])) { const g = G[x.t] = G[x.t] || { n:0, acts:0, w:0, lost:0 }; g.n++; g.acts += x.n; g.w += x.win === 0 ? 1 : 0; g.lost += x.lost; } res.fights = Object.fromEntries(Object.entries(G).map(([t, g]) => [t, { n:g.n, actions:+(g.acts/g.n).toFixed(1), winPct:Math.round(g.w/g.n*100), hpLostPct:Math.round(g.lost/g.n*100) }])); return res; }, [L, N, RK, POL, process.env.CLS || '-', process.env.TRVSET ? JSON.parse(process.env.TRVSET) : null]);
 console.log(`niv. ${L} ${POL}`, JSON.stringify(out), errs.slice(0, 3)); await br.close(); })();
