const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const http=require('http'),fs=require('fs');
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/app/')?'/home/claude/learn-piano/'+q.url.slice(5).split('?')[0]:'/tmp/sim'+q.url.split('?')[0];fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200);r.end(d);});}).listen(8961);
const CASES=[
 ['rec2.wav','C4 C4 C4 D4 E4 F4 G4 A4 B4 C5','done','Phím 15 ×3 + gam lên phím 22'],
 ['rec3.wav','C3 C3 C5 C5','done','Phím 8 ×2 + phím 22 ×2'],
 ['rec4.wav','C3+E4 C3+E4','done','Đô thấp + Mi ×2'],
 ['rec3.wav','C4 C4 C4 C4','1','Cần phím 15, bấm 8,8,22,22 → từ chối'],
 ['rec2.wav','C5 C5 C5 C5 C5','2','Cần phím 22, bấm phím 15 ×3 (+1 phím 22 thật cuối gam)'],
 ['rec3.wav','C5 C5 C5','≥3','Cần phím 22: bấm 8,8 (từ chối) rồi 22,22 (nhận)'],
 ['rec2.wav','E4 E4','2','Chỉ cần Mi: chỉ nhận lúc bấm Mi'],
 ['rec4.wav','C3+E4 C3+E4 C3+E4','3','Hợp âm ×2 không thành 3 lần'],
];
(async()=>{const b=await chromium.launch();let tot=0,ok=0;
 for(const opts of [{step:1000/60,gain:1},{step:1000/60,gain:0.2},{step:1000/40,gain:0.1},{step:1000/30,jitter:1,seed:3,gain:0.3}]){
  const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('http://localhost:8961/app/index.html');await p.addScriptTag({url:'http://localhost:8961/harness.js'});
  // DẠY APP bằng bản ghi (cùng điều kiện âm lượng)
  const tr=await p.evaluate(async(o)=>{localStorage.clear();TPL={};const msgs=[];
    for(const [f,list] of [['/rec2.wav',[60,62,64,65,67,69,71,72]],['/rec3.wav',[48,72]]]){
      await simulate(f,()=>{go('train');startTrain('quick');TR.list=list;TR.i=0;showTrainStep();
        const tp=trainPress;window.trainPress=function(t){const before=TR.i;tp(t);msgs.push((before===TR.i?'✗ ':'✓ ')+viName(list[before]||0)+(Math.floor((list[before]||0)/12)-1));};},o);
      finishTrain(false);}
    return 'Đã học: '+Object.keys(TPL).map(m=>viName(+m)+(Math.floor(m/12)-1)).join(' ')+'\n        lượt bấm khi dạy: '+msgs.join(', ');},opts);
  console.log(`--- ${Math.round(1000/opts.step)} fps${opts.jitter?' lag':''} · âm lượng x${opts.gain}\n        ${tr}`);
  for(const [f,seq,exp,label] of CASES){
   const r=await p.evaluate(async([f,seq,o])=>{const log=[];
     await simulate('/'+f,()=>{const id='t'+Math.random();const it={id,kind:'lesson',title:'t',tip:'',seq};LESSONS.push(it);ALL.push(it);openItem(id);
       const rh=registerHit,rw=registerWrong;window.registerHit=function(m,t){log.push((t/1000).toFixed(1)+'✓'+viName(m)+(Math.floor(m/12)-1));return rh(m,t);};window.registerWrong=function(m){log.push('✗'+viName(m)+(Math.floor(m/12)-1));return rw(m);};},o);
     return {done:!S.active,step:S.idx+1,n:S.steps.length,mis:S.mistakes,log:log.join(' ')};},[f,seq,opts]);
   let pass;if(exp==='done')pass=r.done;else if(exp.startsWith('≥'))pass=r.done||r.step>=+exp.slice(1);else pass=!r.done&&r.step===+exp;
   tot++;if(pass)ok++;
   console.log(`${pass?'ĐẠT':'LỖI'}  ${label} → ${r.done?'xong':'dừng bước '+r.step+'/'+r.n} · báo nhầm ${r.mis}\n        ${r.log}`);
  }
  await p.close();}
 console.log(`\nTỔNG (dùng mẫu đã học): đạt ${ok}/${tot}`);await b.close();srv.close();})();
