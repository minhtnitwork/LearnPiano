const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const http=require('http'),fs=require('fs');
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/app/')?'/home/claude/learn-piano/'+q.url.slice(5).split('?')[0]:'/tmp/sim'+q.url.split('?')[0];fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200);r.end(d);});}).listen(8960);
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 for(const opts of [{step:1000/60},{step:1000/40},{step:1000/30,jitter:1,seed:3}]){
  const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('http://localhost:8960/app/index.html');await p.addScriptTag({url:'http://localhost:8960/harness.js'});
  const r=await p.evaluate(async(o)=>{localStorage.clear();
    // Mary theo nhịp: nốt đầu tiên trong file ở 4.0s (+1.5s đệm) ; timeline: lead .3 + 4 phách đếm (0.6s) = 2.7s
    window.__atFn=()=>startTimeline('play');
    await simulate('/mary.wav',()=>{openItem('s_mary','play');$('#speedSel').value='1';$('#handSel').value='R';S.userHands=['R'];$('#backing').checked=false;},{...o,at:4000-2700});
    const T=S.tl;return $('#rTitle').textContent+' | '+$('#rText').textContent;},opts);
  const r2=await p.evaluate(async(o)=>{localStorage.clear();const log=[];
    await simulate('/leg2.wav',()=>{openItem('l2');const rh=registerHit;window.registerHit=function(m,t){log.push(viName(m));return rh(m,t);};},o);
    return (S.active?'dừng bước '+(S.idx+1)+'/'+S.steps.length:'XONG')+' sai '+S.mistakes+' · '+log.join(' ');},opts);
  console.log(`${Math.round(1000/opts.step)}fps${opts.jitter?' lag':''}\n  Theo nhịp (Mary): ${r}\n  Nối tiếp (Đô Rê Mi…): ${r2}`);
  await p.close();}
 await b.close();srv.close();})();
