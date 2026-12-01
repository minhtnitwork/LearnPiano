const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/learn-piano/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();
console.log(await p.evaluate(async()=>{const o=[];
 const run=(label)=>{ // bắt đầu, bỏ trượt hết (không bấm gì), xem nhạc có chạy tới cuối không
   togglePlay();const T=S.tl;const realNow=performance.now.bind(performance);let t=T.pT0;
   let steps=0;while(S.tl&&steps<2000){t+=100;performance.now=()=>t;tlFrame();steps++;}performance.now=realNow;
   o.push(`${label}: mode=${S.mode} · không bấm phím nào → nhạc chạy tới hết, ${T.stats.miss} nốt trượt / ${T.user.length}, hiện kết quả=${!$('#result').hidden}`);};
 openItem('s_twinkle');for(const k of ['rh','lh','both']){selectStep(k);run('Twinkle '+k);}
 openItem('l1');run('Bài luyện l1');
 openItem('e16');run('Bài luyện e16 (gam 2 quãng tám)');
 // đổi sang chờ, có lưu lại không
 $('#practSel').value='wait';$('#practSel').dispatchEvent(new Event('change'));o.push('e16 chọn chờ → '+S.mode+', lưu='+JSON.stringify(store('lp_prac')));
 openItem('l2');o.push('l2 mở ra: '+S.mode+' (nhớ lựa chọn)');$('#practSel').value='play';$('#practSel').dispatchEvent(new Event('change'));
 openItem('e27');o.push('e27 (bài nhịp sẵn): '+S.mode+', ô chọn '+($('#practSel').hidden?'ẩn':'hiện'));
 return o.join('\n');}));
console.log('errors',errs);await b.close();})();
