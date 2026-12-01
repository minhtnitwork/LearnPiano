const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/app/')?'/home/claude/learn-piano/'+q.url.slice(5).split('?')[0]:'/tmp/sim'+q.url.split('?')[0];fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'audio/wav'});r.end(d);});}).listen(8765);
const CASES=[
 ['rec2.wav','C4 C4 C4 D4 E4 F4 G4 A4 B4 C5','done','Phím 15 ×3 + gam lên phím 22'],
 ['rec3.wav','C3 C3 C5 C5','done','Phím 8 ×2 + phím 22 ×2'],
 ['rec4.wav','C3+E4 C3+E4','done','Đô thấp + Mi ×2'],
 ['rec3.wav','C4 C4 C4 C4','1','Cần phím 15, bấm phím 8,8,22,22 → từ chối'],
 ['rec2.wav','C5 C5 C5 C5 C5','2','Cần phím 22, bấm phím 15 ×3 (+ cuối gam có 1 phím 22 thật)'],
 ['rec3.wav','C5 C5 C5','≥3','Cần phím 22: bấm 8,8 (từ chối) rồi 22,22 (nhận)'],
 ['rec2.wav','E4 E4','2','Chỉ cần Mi: chỉ nhận lúc bấm Mi'],
 ['rec4.wav','C3+E4 C3+E4 C3+E4','3','Hợp âm ×2 không được tính thành 3 lần'],
];
(async()=>{const b=await chromium.launch();let tot=0,ok=0;
 for(const opts of (process.env.GAINS?process.env.GAINS.split(',').map(g=>({step:1000/60,gain:+g})).concat(process.env.GAINS.split(',').map(g=>({step:1000/30,jitter:1,seed:3,gain:+g}))):[{step:1000/60},{step:1000/60,jitter:1,seed:7},{step:1000/40},{step:1000/30,jitter:1,seed:3}])){
  const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('http://localhost:8765/app/index.html');await p.addScriptTag({url:'http://localhost:8765/harness.js'});
  console.log(`--- tốc độ khung: ${Math.round(1000/opts.step)} fps${opts.jitter?' (giật lag ngẫu nhiên)':''}${opts.gain?' · âm lượng x'+opts.gain:''}`);
  for(const [f,seq,exp,label] of CASES){
   const r=await p.evaluate(async([f,seq,o])=>{localStorage.clear();const log=[];
     await simulate('/'+f,()=>{const id='t'+Math.random();const it={id,kind:'lesson',title:'t',tip:'',seq};LESSONS.push(it);ALL.push(it);openItem(id);
       const rh=registerHit,rw=registerWrong;window.registerHit=function(m,t){log.push((t/1000-1.5).toFixed(1)+'✓'+viName(m)+(Math.floor(m/12)-1));return rh(m,t);};window.registerWrong=function(m){log.push('✗'+viName(m)+(Math.floor(m/12)-1));return rw(m);};},o);
     return {done:!S.active,step:S.idx+1,n:S.steps.length,mis:S.mistakes,log:log.join(' ')};},[f,seq,opts]);
   const got=r.done?'done':String(r.step);let pass;
   if(exp==='done')pass=r.done;else if(exp.startsWith('≤'))pass=!r.done&&r.step<=+exp.slice(1);else if(exp.startsWith('≥'))pass=r.done||r.step>=+exp.slice(1);else pass=!r.done&&r.step===+exp;
   tot++;if(pass)ok++;
   console.log(`${pass?'ĐẠT':'LỖI'}  ${label} → ${r.done?'xong':'dừng bước '+r.step+'/'+r.n} · báo nhầm ${r.mis}\n        ${r.log}`);
  }
  await p.close();}
 console.log(`\nTỔNG: đạt ${ok}/${tot}`);await b.close();srv.close();})();
