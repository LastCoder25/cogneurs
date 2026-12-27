// costume : garde ses couleurs (teinte, bottes/ceinture/bandeau de création n'y touchent pas) et les retrouve au retrait
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), pg = await br.newPage(), errs = []; pg.on('pageerror', e => errs.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200);
 const r = await pg.evaluate(() => { const o = {}; const b = { name:'Zed', look:{ skin:'#e0b090', hair:'#222222', cloth:'#ffffff', pants:'#111111', boots:'#ff00ff', belt:'#00ff00', band:'#0000ff' } };
  costumeApply(b, 'pirate'); o.worn = { cs:b.look.cs, boots:b.look.boots, belt:b.look.belt, band:b.look.band, cloth:b.look.cloth };
  costumeApply(b, 'pirate'); o.back = { cs:b.look.cs || null, boots:b.look.boots, belt:b.look.belt, band:b.look.band, cloth:b.look.cloth };
  const c = { name:'R', look:{ race:'robot', tint:120, rv:0, rt:0, rh:0 } }; costumeApply(c, 'armure'); o.robot = { cs:c.look.cs, tint:c.look.tint };
  const old = { name:'Y', look:{ skin:'#e0b090', hair:'#222222', cloth:'#fff', pants:'#111', boots:'#ff00ff', old:{ cloth:'#fff' }, cs:'pirate' } }; csDropCols(old.look); o.mig = { boots:old.look.boots, ob:old.look.old.boots };
  return o; });
 console.log(JSON.stringify(r)); console.log('erreurs', JSON.stringify(errs)); await br.close(); })();
