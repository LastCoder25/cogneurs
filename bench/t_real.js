// D10 : partie réelle pilotée par l'INTERFACE (clics sur les écrans) : un cogneur neuf, combats contre les adversaires de la liste choisis par verdict,
// récompense de niveau (carte selon le profil), points de stats (Auto ou manuel), butin (équiper si mieux), jusqu'au niveau visé. Relevé : victoires par verdict, stats, blocages.
// usage : node t_real.js PROFIL(guerrier|mage|hybride) NIVEAU_VISE LARGEUR [seed] [auto|manuel]
const { chromium } = require('playwright'); const [,, PROF = 'hybride', TARGET = '10', W = '390', SEED = '1', MODE = 'auto', RACE = 'humain'] = process.argv;
(async () => { const br = await chromium.launch(), pg = await br.newPage({ viewport:{ width:+W, height:800 } }); const er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const out = await pg.evaluate(async ({ PROF, TARGET, SEED, MODE, RACE }) => {
  const sleep = ms => new Promise(r => setTimeout(r, ms)); Math.random = seeded(hash('real' + PROF + SEED)); st.tuto = 'done'; ovEl.hidden = true; st.seen = {};
  let b; MKC = true; try { b = bkStart(newFighter('Zed', 'm', undefined, RACE)); } finally { MKC = false; } st.roster.length = 0; st.roster.push(b); cur = 0; b.stpa = MODE === 'auto'; if (!(b.fights >= 0)) b.fights = 10; b.rivals = rivalsFor(b); b.rvv = RIV_VER; save(); refresh();
  const log = [], stuck = [], click = sel => { const e = document.querySelector(sel); if (e && !e.disabled) { e.click(); return true; } return false; };
  const kind = id => { try { return actKind(id); } catch (_) { return 's'; } };
  const score = o => { if (o.t !== 'sk') return o.t === 'pa' || o.t === 'sq' ? 1 : 0.5; const id = o.id, k = isAct(id) ? kind(id) : 'p'; if (PROF === 'mage') return k === 's' ? 3 : k === 'p' ? 1.5 : 0; if (PROF === 'guerrier') return k === 'm' ? 3 : k === 'p' ? 1.5 : 0.2; return k === 'p' ? 1.5 : 2 + Math.random(); };
  const manuel = () => { const g = PROF === 'mage' ? { mag:0.55, hp:0.2, spd:0.15, agi:0.1 } : PROF === 'guerrier' ? { str:0.55, hp:0.2, spd:0.15, agi:0.1 } : { str:0.3, mag:0.3, hp:0.2, spd:0.12, agi:0.08 }; const b = me(); const n = stpPend(b); const ks = Object.keys(g); let left = n; const tgt = {}; for (const k of ks) tgt[k] = Math.round(n*g[k]); let s = ks.reduce((a, k) => a + tgt[k], 0); tgt[ks[0]] += n - s; for (const k of ks) for (let i = 0; i < tgt[k]; i++) { const btn = document.querySelector(`[data-sp="${k}"]`); if (btn) btn.click(); } };
  async function overlays() { await sleep(1300); for (let it = 0; it < 80; it++) { await sleep(250); if (document.querySelector('.actsheet.on, .actsheet')) { const inv = document.querySelector('.actinv'); if (inv) { inv.click(); await sleep(250); continue; } }
    { const pp = document.querySelector('.petpick'); if (pp) { const bs = [...pp.querySelectorAll('button')]; const st = bs.find(x => /Chenil|ranger|côté|Au /i.test(x.innerText) && !x.hasAttribute('data-po')) || bs.find(x => x.dataset.po === '') || bs[bs.length-1]; if (st) st.click(); await sleep(300); continue; } }
    if (ovEl.hidden && !b.pending) return true;
    { const lt = [...document.querySelectorAll('#ovc button')].find(x => /Plus tard/.test(x.innerText)); if (lt && /pseudo/i.test(ovc.innerText)) { lt.click(); await sleep(300); continue; } }
    if (click('#pnext')) continue;
    if (b.pending || document.querySelector('#tlv:not([disabled])')) { if (document.querySelector('#tlv:not([disabled])')) { click('#tlv'); await sleep(300); }
      const offs = [...document.querySelectorAll('[data-o]')]; if (offs.length && b.pending) { let bi = 0, bs = -1; b.pending.forEach((o, i) => { const s = score(o) + 0.01*Math.random(); if (s > bs) { bs = s; bi = i; } }); const el = offs.find(x => +x.dataset.o === bi) || offs[0]; el.click(); await sleep(500); continue; } }
    if (document.querySelector('#stpok') ) { if (MODE === 'auto') click('#stpau'); else manuel(); await sleep(200); click('#stpok'); await sleep(300); continue; }
    if (document.querySelector('#tst:not(.done)')) { click('#tst'); await sleep(300); continue; }
    if (document.querySelector('#tlt:not(.done):not([disabled])')) { click('#tlt'); await sleep(300); continue; }
    const lc = document.querySelectorAll('[data-lca^="eq"]'); let did = false; for (const e of lc) { const card = e.closest('.lcard,.lc'); if (card && /▲|Nouvel|Auto-équipé/.test(card.innerText)) { e.click(); did = true; break; } } if (did) { await sleep(300); continue; }
    if (click('#tnext')) { await sleep(300); continue; }
    const cl = document.querySelector('#ovc .go, #ovc button.go'); if (cl && !cl.disabled) { cl.click(); continue; }
    if (it > 60) stuck.push((ovc.innerText || '').replace(/\n+/g, ' ').slice(0, 120)); }
    return false; }
  let raceIntros = 0; const fightReal = fight; let fights = 0, guard = 0; const t0 = Date.now(); baseSpeed = 3; speed = 3;
  while (b.lvl < +TARGET && fights < 400 && guard++ < 600 && Date.now() - t0 < 270000) {
    if (b.fights <= 0) b.fights = 10; if (b.pending || !ovEl.hidden) { await overlays(); if (b.pending) { stuck.push('pending bloqué : ' + (ovc.innerText || '').replace(/\n+/g, ' ').slice(0, 220) + ' BTN:' + [...document.querySelectorAll('#ovc button, .actsheet button')].map(x => (x.id || x.className || x.dataset.o) + (x.disabled ? '(off)' : '')).join(',') + ' pend=' + JSON.stringify(b.pending.map(o => o.t + ':' + (o.id || ''))) + ' sheet=' + !!document.querySelector('.actsheet, .petpick')); break; } continue; }
    rivalsNow(b); const rs = b.rivals || []; if (!rs.length) { b.rivals = rivalsFor(b); continue; }
    // choix : le plus haut niveau « Serré », sinon « Favorable », sinon le moins risqué
    const cand = rs.map((r, i) => { let p = 0.5; try { p = estimate(b, r).p; } catch (_) {} return { i, r, p, v: p >= 0.8 ? 'Favorable' : p <= 0.35 ? 'Risqué' : 'Serré' }; });
    let pick = cand.filter(c => c.v === 'Serré').sort((x, y) => y.r.lvl - x.r.lvl)[0] || cand.filter(c => c.v === 'Favorable').sort((x, y) => y.r.lvl - x.r.lvl)[0] || cand.sort((x, y) => y.p - x.p)[0];
    const L0 = b.lvl, e0 = eff(b); const tt = Date.now(); busy = false; if (fights >= 1) window.fight = async () => []; else window.fight = fightReal; const n0 = b.w + b.l, w0 = b.w; let fin = false; const pr = startFight(pick.i).then(() => { fin = true; }); for (let k = 0; k < 400 && !fin; k++) { await sleep(150); try { if (!skipBtn.disabled) skipBtn.click(); } catch (_) {} if (!ovEl.hidden && !fin && k % 5 === 4) { const g = document.querySelector('#ovc .go'); if (g && !g.disabled) { raceIntros++; g.click(); } } }
    if (b.w + b.l === n0) { stuck.push((ovc.innerText || '').replace(/\n+/g, ' ').slice(0, 100) + ' BTN:' + [...document.querySelectorAll('#ovc button')].map(x => (x.id || x.className) + (x.disabled ? '(off)' : '')).join(',') + ' || combat non lancé : busy=' + busy + ' pend=' + !!b.pending + ' ov=' + !ovEl.hidden + ' f=' + b.fights + ' inF=' + !!b.inFight); busy = false; await overlays(); if (stuck.length > 3) break; continue; }
    fights++; const w = b.w > w0; log.push({ n:fights, L:L0, fl:pick.r.lvl, v:pick.v, p:+pick.p.toFixed(2), w, ms:Date.now() - tt, hp:e0.hp });
    const ok = await overlays(); if (!ok) { await sleep(500); }
  }
  const by = {}; for (const x of log) { const k = x.v; by[k] = by[k] || { n:0, w:0 }; by[k].n++; by[k].w += x.w ? 1 : 0; }
  const e = eff(b); return { lvl:b.lvl, fights, by, stp:b.stp, stats:{ hp:e.hp, str:e.str, mag:e.mag, agi:e.agi, spd:e.spd }, cards:{ act:actEquipped(b).length, sk:b.sk.length }, gear:Object.keys(b.gear || {}).length, weap:weaponsOf(b).length, chest:(b.loot || []).length, raceIntros, stuck, ms:Date.now() - t0, tail:log.slice(-6) }; }, { PROF, TARGET, SEED, MODE, RACE });
 console.log(PROF, TARGET, W, JSON.stringify(out), 'erreurs', er); await pg.screenshot({ path:'/tmp/real_' + PROF + '_' + W + '.png' }); await br.close(); })();
