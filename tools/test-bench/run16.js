const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const http=require('http'),fs=require('fs');const PORT=+process.env.PORT||8880;
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/app/')?'/home/claude/learn-piano/'+q.url.slice(5).split('?')[0]:'/tmp/sim'+q.url.split('?')[0];fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200);r.end(d);});}).listen(PORT);
const J=JSON.parse(fs.readFileSync('/tmp/sim/data/nhan-phim_1.json'));const TT=JSON.parse(fs.readFileSync('/tmp/sim/mix_times.json'));
const HOLDS=(process.env.HOLDS||'60,120,200,full').split(',');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(`http://localhost:${PORT}/app/index.html`);await p.addScriptTag({url:`http://localhost:${PORT}/harness.js`});
 console.log(await p.evaluate(async([J,TT,HOLDS])=>{const out=[];localStorage.clear();TPL={};const nm=m=>LET[m%12]+(Math.floor(m/12)-1);
  await simulate('/train42.wav',()=>{AU.calibUntil=400;go('train');startTrain('full');TR.t0=0;const tp=trainPress;window.trainPress=function(t){const k=J.presses.findIndex(p=>Math.abs(p.t_ms-t)<500);if(k<0||TPL[J.presses[k].note])return;TR.i=k;tp(t);};},{step:1000/60});
  const SAVED=JSON.stringify(TPL);
  for(const h of HOLDS){const f=h==='full'?'/train42.wav':`/stac${h}.wav`;
   // 1) chờ từng nốt (bài 1 phím): đúng phím có được nhận không
   TPL=JSON.parse(SAVED);let det=[];
   await simulate(f,()=>{AU.calibUntil=400;go('free');const td=tplDetect;window.tplDetect=function(v){const D=td(v);det.push([performance.now(),D]);return D;};},{step:1000/60});
   let okF=0;for(const pr of J.presses){const all=det.filter(([t])=>Math.abs(t-pr.t_ms)<450).flatMap(x=>x[1]||[]);if(all.includes(pr.note))okF++;}
   // 2) theo nhịp, không nhạc / có nhạc
   const res={};
   for(const tag of ['p','b']){for(const neg of [false,true]){
     const wf=h==='full'?(tag==='p'?'/mix0.wav':'/mix1.wav'):`/stac${h}${tag}.wav`;
     const shifts=[1,-2,12,-12,7,-1,2,-7];
     const evs=J.presses.map((p,k)=>{let m=p.note;if(neg){m+=shifts[k%8];if(m<36||m>96)m=p.note+1;}return {t:+TT[k].toFixed(3),d:1,m,hand:'R',f:null};});
     const it={id:'mixtest',kind:'lesson',play:true,title:'x',tip:'',bpm:60,events:evs};let acc=0;TPL=JSON.parse(SAVED);
     await simulate(wf,()=>{const i=ALL.findIndex(x=>x.id==='mixtest');if(i>=0)ALL.splice(i,1);ALL.push(it);openItem('mixtest');S.mode='play';S.userHands=['R'];fillSpeed(it,1);$('#metro').checked=false;
       window.judge=window.__j0||(window.__j0=judge);const jg=window.__j0;window.judge=function(o,r,dt){if(r!=='miss')acc++;return jg(o,r,dt);};
       window.__atFn=()=>{togglePlay();if(tag==='b'){const lhn=[48,52,55,45,53,50],ch=[[60,64,67],[53,57,60],[55,59,62],[57,60,64]];TT.forEach((x,k)=>{const bb=(6+x)*1000;APPS.push({ms:[lhn[k%6]],t:bb,d:1000});if(k%2==0)APPS.push({ms:[36+[0,5,7,9][Math.floor(k/4)%4]],t:bb,d:900});if(k%4==0)APPS.push({ms:ch[Math.floor(k/4)%4],t:bb,d:6000});});}};},{step:1000/60,at:1700,keepPrac:true});
     res[tag+(neg?'-':'+')]=acc;}}
   out.push(`giữ ${h==='full'?'lâu (~1,5s)':h+'ms'}: chế độ tự do nhận đúng ${okF}/42 | theo nhịp không nhạc ${res['p+']}/42 (nhầm ${res['p-']}) | có nhạc x1 ${res['b+']}/42 (nhầm ${res['b-']})`);}
  return out.join('\n');},[J,TT,HOLDS]));
 await b.close();srv.close();})();
