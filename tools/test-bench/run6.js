const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const http=require('http'),fs=require('fs');
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/app/')?'/home/claude/learn-piano/'+q.url.slice(5).split('?')[0]:'/tmp/sim'+q.url.split('?')[0];fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200);r.end(d);});}).listen(8946);
const J=JSON.parse(fs.readFileSync('/tmp/sim/data/nhan-phim_1.json'));
(async()=>{const b=await chromium.launch();
 for(const opts of [{step:1000/60,gain:1},{step:1000/30,jitter:1,seed:5,gain:1}]){
 const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://localhost:8946/app/index.html');await p.addScriptTag({url:'http://localhost:8946/harness.js'});
 const r=await p.evaluate(async([o,J])=>{localStorage.clear();TPL={};const out={};const nm=m=>LET[m%12]+(Math.floor(m/12)-1);
  // 1) dạy app lại từ bản ghi
  const tl=[];await simulate('/train42.wav',()=>{AU.calibUntil=400;go('train');startTrain('full');TR.t0=0;const tp=trainPress;window.trainPress=function(t){const k=J.presses.findIndex(p=>Math.abs(p.t_ms-t)<500);if(k<0||TPL[J.presses[k].note]){return;}TR.i=k;const b=TR.i;tp(t);tl.push((t/1000).toFixed(2)+(b===TR.i?'✗':'✓')+nm(TR.list[b]));};},o);
  out.learned=Object.keys(TPL).length;out.miss=J.presses.filter(p=>!TPL[p.note]).map(p=>nm(p.note)).join(' ');window.__TPL=JSON.stringify(TPL);out.trainLog=tl.filter(x=>x.includes('✗')).join(' ');
  // 2) chế độ tự do: mỗi lần bấm app nghe ra nốt gì
  const det=[];await simulate('/train42.wav',()=>{AU.calibUntil=400;go('free');const td=tplDetect;window.tplDetect=function(v){const D=td(v);det.push([performance.now(),D]);return D;};},o);
  const res=[];for(const pr of J.presses){const near=det.filter(([t])=>Math.abs(t-pr.t_ms)<450);const all=near.flatMap(x=>x[1]||[]);
    res.push(nm(pr.note)+':'+(all.length?[...new Set(all)].map(nm).join('+'):'—'));}
  out.free=res;out.extra=det.filter(([t])=>!J.presses.some(p=>Math.abs(t-p.t_ms)<450)&&true).map(([t,D])=>(t/1000).toFixed(2)+':'+(D||[]).map(nm).join('+')).join(' ');
  // 3) bài cần đúng 1 phím X (×2) trong khi bản ghi chạy qua cả 42 phím: chỉ được tiến 1 bước
  const bad=[];for(const pr of J.presses){const id='t'+pr.note;const it={id,kind:'lesson',title:'t',tip:'',seq:nm(pr.note).replace('#','#')+' '+nm(pr.note)};
    let hits=[];await simulate('/train42.wav',()=>{AU.calibUntil=400;LESSONS.push(it);ALL.push(it);openItem(id);const rh=registerHit;window.registerHit=function(m,t){hits.push(t);return rh(m,t);};},o);
    const okT=hits.length===1&&Math.abs(hits[0]-pr.t_ms)<600;if(!okT)bad.push(nm(pr.note)+' nhận lúc '+hits.map(t=>(t/1000).toFixed(1)+'s').join(',')+' (đúng: '+(pr.t_ms/1000).toFixed(1)+'s)');}
  out.wrong=bad;return out;},[opts,J]);
 console.log(`=== ${Math.round(1000/opts.step)}fps${opts.jitter?' lag':''}: học ${r.learned}/42 (thiếu: ${r.miss||'không'}) · từ chối khi dạy: ${r.trainLog||'không'}`);
 const miss=r.free.filter(s=>{const [a,b]=s.split(':');return b!==a;});console.log('Tự do — khớp '+(42-miss.length)+'/42; lệch: '+miss.join('  '));
 console.log('Sự kiện thừa: '+(r.extra||'không'));
 console.log('Bài 1 phím ×42: lỗi '+r.wrong.length+(r.wrong.length?'\n  '+r.wrong.join('\n  '):''));
 await p.close();}
 await b.close();srv.close();})();
