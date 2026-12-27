// le Grand donjon ne propose jamais de bouclier (arme à 1 main : récompenses de niveau seulement), pour les 6 races
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), pg = await br.newPage(), errs = []; pg.on('pageerror', e => errs.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 const out = await pg.evaluate(() => { const res = {}; const total = DUNIDS.filter(id => SK[id] && isShield(id)).length;
  for (const race of ['humain', 'robot', 'squelette', 'orc', 'golem', 'elem']) { window.__RACE = race; const b = __B.player(40, 'hasard'); let n = 0, sh = 0, uni = new Set(); for (let i = 0; i < 500; i++) { const x = dunDraw(b, DUN[0], 1 + (i % 10), new Set()); if (x && x.id) { n++; uni.add(x.id); if (isShield(x.id)) sh++; } } res[race] = { cartes:n, distinctes:uni.size, boucliers:sh }; }
  return { variantesEnBase:total, res }; });
 console.log(JSON.stringify(out)); console.log('erreurs', JSON.stringify(errs)); await br.close(); })();
