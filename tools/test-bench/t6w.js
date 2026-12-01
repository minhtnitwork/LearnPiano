const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1100,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file:///home/claude/learn-piano/index.html');
const chk=await p.evaluate(()=>{const out=[];ALL.forEach(it=>{
 if(!it.seq){const bt=it.beats||4,pu=it.pickup||0;const tot={};
  ['rh','lh'].forEach(h=>{if(!it[h])return;let t=0,bars=[],cur=0;it[h].trim().split(/\s+/).forEach(tok=>{if(tok==='|'){bars.push(cur);cur=0;return;}const d=parseFloat(tok.split('/')[1]||1);cur+=d;t+=d;});bars.push(cur);tot[h]=t;
   if(!it.lh&&!it.rh)return;
   const hasBars=it[h].includes('|');if(hasBars){const bad=bars.map((x,i)=>({i,x})).filter(o=>!((o.i===0&&pu&&Math.abs(o.x-pu)<1e-6)||Math.abs(o.x-bt)<1e-6||(o.i===bars.length-1&&pu&&Math.abs(o.x-(bt-pu))<1e-6)));if(bad.length)out.push(it.id+' '+h+' BAD '+JSON.stringify(bad));}});
  if(tot.rh!=null&&tot.lh!=null&&Math.abs(tot.rh-tot.lh)>1e-6)out.push(it.id+' rh/lh len mismatch '+tot.rh+' '+tot.lh);
  if(it.chords){const tt=Math.max(tot.rh||0,tot.lh||0);const nb=Math.round((tt-pu)/bt);const cb=it.chords.split('|').length;if(nb!==cb)out.push(it.id+' chords '+cb+' vs bars '+nb);it.chords.split(/[|\s]+/).filter(Boolean).forEach(c=>{if(c!=='N'&&!parseChord(c))out.push(it.id+' bad chord '+c)});}
 }});
 return {n:ALL.length,lessons:LESSONS.length,songs:SONGS.length,out};});
console.log(JSON.stringify(chk));
// play every item in wait mode via taps
const r=await p.evaluate(()=>{const bad=[];let n=0;for(const it of ALL){S.practice={rh:"wait",lh:"wait",both:"wait",main:"wait"};openItem(it.id,it.kind==='song'?'both':undefined);if(S.mode!=="wait")continue;n++;let g=0;while(S.active&&g++<600)expected().forEach(m=>userKey(m));if(document.querySelector('#result').hidden)bad.push(it.id);}return [n,bad];});
console.log('wait-mode failures',JSON.stringify(r));
// listen with backing
await p.evaluate(()=>{openItem('s_jingle','listen');document.querySelector('#speedSel').value='1';startTimeline('listen');});
await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/listen.png'});
await p.evaluate(()=>{openItem('s_row','play');startTimeline('play');});await p.waitForTimeout(1500);
await p.evaluate(()=>{openItem('s_turkish','play');startTimeline('play');});await p.waitForTimeout(1500);
await p.evaluate(()=>go('home'));await p.screenshot({path:'/tmp/home3.png',fullPage:true});
console.log('errors',errs);await b.close();})();
