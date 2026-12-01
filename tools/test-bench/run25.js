const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const http=require('http'),fs=require('fs');const PORT=+process.env.PORT||8920;
const srv=http.createServer((q,r)=>{const f=q.url.startsWith('/app/')?'/home/claude/learn-piano/'+q.url.slice(5).split('?')[0]:'/tmp/sim'+q.url.split('?')[0];fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200);r.end(d);});}).listen(PORT);
const U='/tmp/sim/data/';const rd=f=>JSON.parse(fs.readFileSync(f));
const D={H:rd(U+'nhan-phim_1.json'),F2:rd(U+'nhan-phim_2.json'),F3:rd(U+'nhan-phim_3.json'),mH:rd('/tmp/sim/H1_meta.json'),mF2:rd('/tmp/sim/F2_meta.json'),mF3:rd('/tmp/sim/F3_meta.json')};
const SCEN=(process.env.SCEN||'S3,S2,S1').split(',');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(`http://localhost:${PORT}/app/index.html`);await p.addScriptTag({url:`http://localhost:${PORT}/harness.js`});
 console.log(await p.evaluate(async([D,SCEN])=>{const out=[];const nm=m=>LET[m%12]+(Math.floor(m/12)-1);window.__tp0=window.__tp0||trainPress;
  async function train(wav,J,kind){const before=JSON.stringify([TPL,TPLS]);
    await simulate(wav,()=>{AU.calibUntil=400;go('train');startTrain(kind);TR.list=J.presses.map(p=>p.note);TR.t0=0;const done=new Set();
      window.trainPress=function(t){const k=J.presses.findIndex(p=>Math.abs(p.t_ms-t)<500);if(k<0||done.has(k))return;TR.i=k;const n0=TR.i;window.__tp0(t);if(TR.i>n0)done.add(k);};},{step:1000/60});
    window.trainPress=window.__tp0;return J.presses.filter(p=>!(kind==='fast'?TPLS:TPL)[p.note]).map(p=>nm(p.note));}
  async function play(wav,J,meta,neg,withApps){const shifts=[1,-2,12,-12,7,-1,2,-7];
    const evs=J.presses.map((p,k)=>{let m=p.note;if(neg){m+=shifts[k%8];if(m<36||m>96)m=p.note+1;}return {t:+meta.tt[k].toFixed(3),d:0.5,m,hand:'R',f:null};});
    const it={id:'mixtest',kind:'lesson',play:true,title:'x',tip:'',bpm:60,events:evs};const got=new Set();
    await simulate(wav,()=>{const i=ALL.findIndex(x=>x.id==='mixtest');if(i>=0)ALL.splice(i,1);ALL.push(it);openItem('mixtest');S.mode='play';S.userHands=['R'];fillSpeed(it,1);$('#metro').checked=false;
      window.judge=window.__j0||(window.__j0=judge);const jg=window.__j0;window.judge=function(o,r,dt){if(r!=='miss')got.add(o.e.m+'@'+o.e.t);return jg(o,r,dt);};
      window.__W={};window.__wlog=(o,r,m,ok,now)=>{const nd=vnorm(r.d),cm=proj(r.d,m);let cx=0,cw=null;[-12,12,-7,7,-5,5,-2,2,-1,1].forEach(x=>{if(tplsOf(m+x).length){const c=proj(r.d,m+x);if(c>cx){cx=c;cw=m+x;}}});const sc=nd?cm/nd:0;const q=window.__W[o.e.t]||(window.__W[o.e.t]={s:0});if(sc>q.s){q.s=+sc.toFixed(2);q.c=cw!=null?nm(cw)+':'+(cx/Math.max(cm,1e-9)).toFixed(2):'';q.dt=Math.round(now-o.tt);q.rms=(AU.rms/AU.gate).toFixed(1);}};
      window.__atFn=()=>{togglePlay();if(withApps)meta.apps.forEach(a=>APPS.push({ms:a[0],t:a[1],d:a[2]}));};},{step:1000/60,at:1700,keepPrac:true});
    const miss=evs.filter(e=>!got.has(e.m+'@'+e.t)).map(e=>{const q=window.__W[e.t];return nm(e.m)+(q?`(${q.s}|${q.c}|+${q.dt}ms|${q.rms}g)`:'(không xét)');});return {n:got.size,miss};}
  async function free(wav,J){let det=[];await simulate(wav,()=>{AU.calibUntil=400;go('free');const td=window.__td0||(window.__td0=tplDetect);window.tplDetect=function(v){const r=td(v);det.push([performance.now(),r]);return r;};},{step:1000/60});
    window.tplDetect=window.__td0;let ok=0;for(const pr of J.presses){if(det.filter(([t])=>t>pr.t_ms-500&&t<pr.t_ms+300).flatMap(x=>x[1]||[]).includes(pr.note))ok++;}return ok;}
  async function report(tag){for(const [name,J,meta,raw] of [['42 phím bấm nhanh (file 2)',D.F2,D.mF2,'/fast2.wav'],['22 phím trắng bấm nhanh (file 3)',D.F3,D.mF3,'/fast3.wav'],['42 phím bấm giữ (cũ)',D.H,D.mH,'/train42.wav']]){
      const pre=name.includes('file 2')?'F2':name.includes('file 3')?'F3':'H1';const fr=await free(raw,J);
      const a=await play(`/${pre}_x0.wav`,J,meta,false,false),b=await play(`/${pre}_x0.wav`,J,meta,true,false),c=await play(`/${pre}_x1.wav`,J,meta,false,true),d=await play(`/${pre}_x1.wav`,J,meta,true,true);
      out.push(`    [không nhạc hụt: ${a.miss.join(' ')} | nhầm: ${b.n}]`);out.push(`  ${name}: tự do ${fr}/${J.presses.length} | theo nhịp ${a.n}/${J.presses.length} (nhầm ${b.n}) | có nhạc ${c.n}/${J.presses.length} (nhầm ${d.n})  hụt có nhạc: ${c.miss.join(' ')}`);}}
  for(const sc of SCEN){localStorage.clear();TPL={};TPLS={};
    let miss=await train('/train42.wav',D.H,'full');
    if(sc==='S3'){out.push('S3 · chỉ mẫu bấm giữ cũ (như trước khi bạn dạy thêm):');}
    if(sc==='S2a'){miss=await train('/fast3.wav',D.F3,'fast');out.push('S2a · mẫu bấm nhanh học từ file 3, thử trên file 2 (khách quan): không học được '+miss.join(' '));}
    if(sc==='S2'){miss=await train('/fast2.wav',D.F2,'fast');out.push('S2 · mẫu bấm nhanh học từ file 2, thử trên file 3 (khách quan): không học được '+miss.join(' '));}
    if(sc==='S1'){const m3=await train('/fast3.wav',D.F3,'quick');const m2=await train('/fast2.wav',D.F2,'fast');out.push('S1 · giống iPhone của bạn bây giờ (file 3 đè mẫu giữ phím trắng, file 2 = mẫu nhanh): không học được '+m3.concat(m2).join(' '));}
    await report(sc);}
  return out.join('\n');},[D,SCEN]));
 await b.close();srv.close();})();
