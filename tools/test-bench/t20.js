const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/learn-piano/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();
const r=await p.evaluate(async()=>{const out=[];const ids=['e16','e17','e18','e19','e20','e21','e22','e23','e24','e25','e26','e27','e28','e29','e30','e31','e32','e33','e34','s_yankee','s_susanna','s_saints','s_minuet','s_auralee','s_silent','s_wewish','s_morning','s_macdonald','s_camptown','s_deck','s_moonlight','s_prelude'];
 for(const id of ids){const it=ALL.find(x=>x.id===id);if(!it){out.push(id+' MISSING');continue;}
  openItem(id);let info=S.events.length+' nốt';
  if(it.kind==='song'){for(const k of ['listen','rh','lh','both','play'])selectStep(k);selectStep('both');info+=', '+S.steps.length+' bước hai tay';}
  else info+=', '+(S.steps?S.steps.length:0)+' bước';
  const bad=S.events.filter(e=>!(e.m>=36&&e.m<=96)||isNaN(e.t));if(bad.length)info+=' !! nốt lỗi '+bad.length;
  // nghe mẫu / theo nhịp chạy 0.6s
  if(it.kind==='song'){selectStep('listen');togglePlay();await new Promise(r=>setTimeout(r,500));togglePlay();}
  else if(it.play){togglePlay();await new Promise(r=>setTimeout(r,500));togglePlay();}
  out.push(id+': '+info);}
 go('home');return out.join('\n')+'\nTổng: '+LESSONS.length+' bài luyện, '+SONGS.length+' bài hát';});
console.log(r);
await p.evaluate(()=>{openItem('s_minuet');selectStep('both');});await p.screenshot({path:'/tmp/minuet.png'});
await p.evaluate(()=>{openItem('s_moonlight');selectStep('rh');});await p.screenshot({path:'/tmp/moon.png'});
console.log('errors',errs);await b.close();})();
