const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const http=require('http'),fs=require('fs');const PORT=+process.env.PORT||8820;
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/app/')?'/home/claude/learn-piano/'+q.url.slice(5).split('?')[0]:'/tmp/sim'+q.url.split('?')[0];fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200);r.end(d);});}).listen(PORT);
const J=JSON.parse(fs.readFileSync('/tmp/sim/data/nhan-phim_1.json'));const TT=JSON.parse(fs.readFileSync('/tmp/sim/mix_times.json'));
const LATEBY=+(process.env.LATEBY??80);const LV=(process.env.LV||'0,0.5,1,2,4').split(',');const STEP=+(process.env.STEP||1000/60);
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(`http://localhost:${PORT}/app/index.html`);await p.addScriptTag({url:`http://localhost:${PORT}/harness.js`});
 if(process.env.GRID)await p.evaluate(g=>{window.__GRID=g;window.__USET=[true];},JSON.parse(process.env.GRID));
 const res=await p.evaluate(async([J,TT,LV,STEP,LATEBY])=>{const out=[];localStorage.clear();TPL={};
  await simulate('/train42.wav',()=>{AU.calibUntil=400;go('train');startTrain('full');TR.t0=0;const tp=trainPress;window.trainPress=function(t){const k=J.presses.findIndex(p=>Math.abs(p.t_ms-t)<500);if(k<0||TPL[J.presses[k].note])return;TR.i=k;tp(t);};},{step:STEP});
  const SAVED=JSON.stringify(TPL);out.push('mẫu: '+Object.keys(TPL).length);
  const shifts=[1,-2,12,-12,7,-1,2,-7];
  const GRID=(window.__GRID||[[0.3,1]]);for(const [wth,wconf] of GRID)for(const useT of (window.__USET||[true,false]))for(const lv of LV)for(const neg of [false,true]){
   TPL=useT?JSON.parse(SAVED):{};WTH=wth;WCONF=wconf;
   const evs=J.presses.map((p,k)=>{let m=p.note;if(neg){m+=shifts[k%shifts.length];if(m<36||m>96)m=p.note+1;}return {t:+(TT[k]+(80-LATEBY)/1000).toFixed(3),d:1,m,hand:'R',f:null};});
   const it={id:'mixtest',kind:'lesson',play:true,title:'x',tip:'',bpm:60,events:evs};
   let acc=[];
   await simulate(`/mix${lv}.wav`,()=>{const i=ALL.findIndex(x=>x.id==='mixtest');if(i>=0)ALL.splice(i,1);ALL.push(it);LESSONS.push(it);openItem('mixtest');S.mode='play';S.userHands=['R'];fillSpeed(it,1);$('#metro').checked=false;
     const jg=judge;window.judge=function(o,res,dt){if(res!=='miss')acc.push(o.e.m);return jg(o,res,dt);};window.__atFn=()=>{togglePlay();if(lv!=='0'){const lhn=[48,52,55,45,53,50],ch=[[60,64,67],[53,57,60],[55,59,62],[57,60,64]];TT.forEach((x,k)=>{const b=(6+x)*1000;APPS.push({ms:[lhn[k%6]],t:b,d:1000});if(k%2==0)APPS.push({ms:[36+[0,5,7,9][Math.floor(k/4)%4]],t:b,d:900});if(k%4==0)APPS.push({ms:ch[Math.floor(k/4)%4],t:b,d:6000});});}};},{step:STEP,at:1700,keepPrac:true});
   out.push(`[${wth},${wconf}] ${useT?'mẫu':'chung'} nhạc x${lv} ${neg?'SAI phím → nhận nhầm':'ĐÚNG phím → nhận'}: ${acc.length}/42`);
  }
  return out.join('\n');},[J,TT,LV,STEP,LATEBY]);
 console.log('bấm lệch '+(LATEBY>=0?'trễ ':'sớm ')+Math.abs(LATEBY)+'ms\n'+res);await b.close();srv.close();})();
