// Audit : chaque classe × style × race a-t-elle sa carte clé, ses cartes de soutien propres, son arme ? Aucun réseau.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = [];
 const pg = await br.newPage({ viewport:{ width:390, height:780 } }); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500);
 const R = await pg.evaluate(() => { const out = [], races = ['humain','robot','squelette','orc','golem','elem'];
  for (const race of races) for (const k of Object.keys(XCLS)) { if (!xcOk(race, k)) { out.push([race,k,'—','grisé']); continue; }
   for (const S of xcStyles(k, race)) { const pb = [], K = S.key;
    const keyOk = !K ? 'AUCUNE' : XSUP[K] ? 'soutien' : SK[K] ? (SK[K].race && SK[K].race !== race && race !== 'humain' ? 'AUTRE RACE' : 'carte') : 'INCONNUE:' + K;
    if (SK[K] && !XSUP[K] && race !== 'humain' && !racePool(race).includes(K) && !(XCRF[race]&&XCRF[race][k]&&XCRF[race][k].includes(K))) pb.push('clé hors pool race');
    const xs = S.xs || XCLS[k].xs || [], bad = xs.filter(i => !XSUP[i]); if (bad.length) pb.push('soutien inconnu ' + bad);
    const foreign = xs.filter(i => !(XCSW[k] || []).includes(i) && !S.xs); if (foreign.length) pb.push('hors XCSW ' + foreign);
    const w = S.w.filter(id => !SK[id]); if (w.length) pb.push('arme inconnue ' + w);
    out.push([race, k, S.id, keyOk + (K ? ' ' + K : ''), pb.join(' ; ')]); } }
  return out; });
 for (const r of R) console.log(r.join(' | ')); console.log('erreurs', errs.slice(0,5)); await br.close(); })();
