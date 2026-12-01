/* Bàn thử cố định: phát lại bản ghi qua đúng code nhận nốt của app, từng khung một (không phụ thuộc thời gian thực). */
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]];}}
 for(let len=2;len<=n;len<<=1){const a=-2*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<len/2;k++){const ur=re[i+k],ui=im[i+k],xr=re[i+k+len/2]*cr-im[i+k+len/2]*ci,xi=re[i+k+len/2]*ci+im[i+k+len/2]*cr;re[i+k]=ur+xr;im[i+k]=ui+xi;re[i+k+len/2]=ur-xr;im[i+k+len/2]=ui-xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t;}}}}
const N=16384,WIN=new Float64Array(N).map((_,i)=>0.42-0.5*Math.cos(2*Math.PI*i/N)+0.08*Math.cos(4*Math.PI*i/N));
window.__decoded={};
async function loadWav(name){if(window.__decoded[name])return window.__decoded[name];const b=await (await fetch(name)).arrayBuffer();const c=new OfflineAudioContext(1,1,48000);const ab=await c.decodeAudioData(b);return window.__decoded[name]={x:ab.getChannelData(0),sr:ab.sampleRate};}
window.__noAuto=true;
async function simulate(name,setup,opts={}){
  const {x,sr}=await loadWav(name);const pad=0,dur=x.length/sr+pad+3;let simNow=0;const realNow=performance.now.bind(performance);
  performance.now=()=>simNow;window.requestAnimationFrame=()=>0;
  const G=opts.gain||1;const sample=i=>{i-=Math.floor(pad*sr);return i>=0&&i<x.length?x[i]*G:0;};
  const re=new Float64Array(N),im=new Float64Array(N);
  if(!opts.keepPrac)S.practice={rh:"wait",lh:"wait",both:"wait",main:"wait"};
  AU.binHz=sr/N;AU.fdb=new Float32Array(N/2);AU.tb=new Float32Array(1024);AU.on=true;AU.calib=[];AU.hist=[];AU.calibUntil=1200;AU.lastOnset=-1e9;AU.ignoreUntil=0;AU.lastPress=-1e9;AU.evMax=0;AU.lastLoud=-1e9;EV.on=false;EV.end=0;EV.lastWrong=0;AU.rise={};AU.up={};AU.minS={};
  AU.sm={getFloatTimeDomainData:a=>{const e=Math.floor(simNow/1000*sr);for(let i=0;i<a.length;i++)a[i]=sample(e-a.length+i);}};
  AU.an={getFloatFrequencyData:a=>{const e=Math.floor(simNow/1000*sr);for(let i=0;i<N;i++){re[i]=sample(e-N+i)*WIN[i];im[i]=0;}fft(re,im);for(let k=0;k<N/2;k++){const m=Math.hypot(re[k],im[k])/N;a[k]=m>0?20*Math.log10(m):-Infinity;}}};
  setup();
  const step=opts.step||1000/60;let rnd=opts.seed||1;const rand=()=>(rnd=(rnd*16807)%2147483647)/2147483647;
  let fired=false;
  while(simNow<dur*1000){if(opts.at&&!fired&&simNow>=opts.at){fired=true;window.__atFn&&window.__atFn();}loop();if(S.tl)tlFrame();simNow+=step*(opts.jitter?(0.6+0.8*rand()):1);}
  AU.on=false;performance.now=realNow;
}
