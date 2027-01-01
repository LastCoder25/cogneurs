// part de cartes mortes par offre, garantie OFFJ on/off
const { chromium } = require('playwright');
(async()=>{const br=await chromium.launch();const er=[];const pg=await br.newPage();pg.on('pageerror',e=>er.push(e.message));
await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await pg.goto('file://'+__dirname+'/../index.html');await pg.waitForTimeout(1200);await pg.addScriptTag({path:__dirname+'/lib.js'});
const o=await pg.evaluate(()=>{const R={};for(const on of [false,true]){OFFJ.on=on;for(const L of [5,15,30])for(const PR of ['armes2','sorts2','hasard']){let dead=0,tot=0,lt2=0,N=0;for(let v=0;v<8;v++){const b=__B.player(L,PR);b.__wl=1;st.roster.length=0;st.roster.push(b);for(let i=0;i<10;i++){const of=levelChoices(b,3);if(!of||of.length<3)continue;N++;let d=0;for(const x of of){tot++;if(x.t==='sk'&&SK[x.id]&&actDormant(b,x.id)){dead++;d++;}}if(3-d<2)lt2++;}}R[(on?'on ':'off ')+L+' '+PR]=[Math.round(100*dead/tot)+'% mortes',lt2+'/'+N+' offres <2 jouables'];}}return R;});
console.log(JSON.stringify(o,null,1),er);await br.close();})();
