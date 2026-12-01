const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/learn-piano/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();
const nm=m=>m;
for(const [f,mode,hands] of [['minuet.mid','mid','auto'],['minuet.mid','easy','rh'],['chords0.mid','full','auto'],['chords0.mid','easy','auto'],['running.mid','mid','auto'],['notmidi.mid','mid','auto']]){
  await p.setInputFiles('#impFile','/tmp/sim/data/midi/'+f);await p.waitForTimeout(300);
  const r=await p.evaluate(([mode,hands])=>{const vis=!$('#impModal').hidden;if(!vis)return 'toast: '+$('#toast').textContent;
    const info=$('#impInfo').textContent,title=$('#impTitle').value;$('#impMode').value=mode;$('#impHands').value=hands;doImport();
    const it=SONGS[SONGS.length-1];const ev=itemEvents(it);
    return `${info} | "${title}" bpm=${it.bpm} beats=${it.beats} pxb=${it.pxb}\n   R: ${ev.filter(e=>e.hand==='R').map(e=>viName(e.m)+(Math.floor(e.m/12)-1)+'@'+e.t+'/'+e.d).join(' ')}\n   L: ${ev.filter(e=>e.hand==='L').map(e=>viName(e.m)+(Math.floor(e.m/12)-1)+'@'+e.t+'/'+e.d).join(' ')}`;},[mode,hands]);
  console.log(f,mode,hands,'→',r);
}
// mở bài nhập và chạy qua 5 bước
const r2=await p.evaluate(async()=>{const it=SONGS.find(s=>s.imported);openItem(it.id);const out=[];
  for(const k of ['listen','rh','lh','both','play']){selectStep(k);out.push(k+':'+(S.mode==='wait'?S.steps.length+' bước':'ok'));}
  selectStep('listen');togglePlay();await new Promise(r=>setTimeout(r,800));togglePlay();
  selectStep('rh');for(let i=0;i<3;i++){expected().forEach(m=>registerHit(m,performance.now()));}out.push('sau 3 lần đúng → bước '+(S.idx+1));
  go('home');return out.join(' | ')+' | thẻ bài của tôi: '+document.querySelectorAll('[id^=card_imp_]').length;});
console.log(r2);
await p.reload();console.log('sau tải lại còn',await p.evaluate(()=>SONGS.filter(s=>s.imported).length),'bài nhập');
await p.evaluate(()=>{go('home');});await p.screenshot({path:'/tmp/imp_home.png',fullPage:false});
await p.evaluate(()=>{document.querySelector('[id^=card_imp_]').scrollIntoView({block:'center'});});await p.screenshot({path:'/tmp/imp_cards.png'});
await p.setInputFiles('#impFile','/tmp/sim/data/midi/minuet.mid');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/imp_modal.png'});
// xoá 2 lần chạm
const d=await p.evaluate(()=>{$('#impModal').hidden=true;const n0=SONGS.filter(s=>s.imported).length;const btn=document.querySelector('[id^=card_imp_] button');btn.click();const mid=SONGS.filter(s=>s.imported).length;document.querySelector('[id^=card_imp_] button').click();return [n0,mid,SONGS.filter(s=>s.imported).length,store('lp_imports').length];});
console.log('xoá:',d,'errors',errs);await b.close();})();
