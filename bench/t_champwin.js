const { chromium } = require('playwright');
(async()=>{const br=await chromium.launch(),pg=await br.newPage({viewport:{width:390,height:844}}),er=[];pg.on('pageerror',e=>er.push(String(e)));await pg.route(/^(?!file:)/,r=>r.abort());
await pg.goto('file:///home/user/cogneurs/index.html');await pg.waitForTimeout(1500);await pg.addScriptTag({path:__dirname+'/lib.js'});await pg.evaluate(()=>{ovEl.hidden=true;});
const r=await pg.evaluate(()=>{const out=[];for (const ch of [0,1]) { const b=__B.player(12,'hasard');st.roster.length=0;st.roster.push(b);cur=0;b.lt=[];b.pending=null;b.ws=4;
  const foe=makeRival(14);if(ch)foe.champ={n:'La Brute',d:'+35 % de Force',id:'brute'};
  const evs=simSeed(b,foe,1);evs.at(-1).win=0;const sa=JSON.parse(JSON.stringify(b)),sb=JSON.parse(JSON.stringify(foe));
  b.inFight={A:sa,foe:sb,evs,tier:0,lvl0:12,streak0:0,p:0.5,auto:1,sd:1};let res;try{res=resolveFight(b);}catch(e){res='ERR '+e;}
  out.push({ch,gain:res&&res.gain,keys:res&&typeof res==='object'?Object.keys(res).join(','):res,lt:(b.lt||[]).length,due:!!(typeof lootDueG!=='undefined'&&lootDueG),loot:res&&res.loot&&res.loot.length,lootDue:res&&JSON.stringify(res.lootDue)&&JSON.stringify(res.lootDue).slice(0,80)});}return out;});
console.log(JSON.stringify(r),er);await br.close();})();
