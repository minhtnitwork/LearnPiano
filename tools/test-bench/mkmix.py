import wave,numpy as np,json,sys
# python3 mkmix.py in.wav presses.json outprefix
src,js,out=sys.argv[1:4]
w=wave.open(src);sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float64)/32768
J=json.load(open(js));P=J['presses']
hop=int(0.005*sr);r=np.array([np.sqrt(np.mean(x[i:i+hop]**2)) for i in range(0,len(x)-hop,hop)])
ons=[]
for p in P:
    c=int(p['t_ms']/1000/0.005);lo,hi=max(1,c-80),c+30
    base=np.median(r[max(0,lo-60):lo]);seg=r[lo:hi];i=lo+int(np.argmax(seg>base*2.5+2e-5));ons.append(i*0.005)
d=np.array(ons)-np.array([p['t_ms']/1000 for p in P]);print('onset - t_ms (ms): median',int(np.median(d)*1000),'min',int(d.min()*1000),'max',int(d.max()*1000))
# quiet stretch for padding
q=np.argmin([np.sqrt(np.mean(x[i:i+sr]**2)) for i in range(0,len(x)-sr,sr//4)])*(sr//4);noise=x[q:q+int(0.8*sr)]
pre=np.tile(noise,int(np.ceil(6*sr/len(noise))))[:6*sr]
piano=np.concatenate([pre,x]);N=len(piano)
f=lambda m:440*2**((m-69)/12);rng=np.random.default_rng(1)
def tone(m,dur,vol,h=[[1,1],[2,.5],[3,.22],[4,.1]]):
    n=int((dur+0.05)*sr);t=np.arange(n)/sr;s=sum(a*np.sin(2*np.pi*f(m)*k*t) for k,a in h);return s*np.minimum(t/0.01,1)*np.exp(np.log(0.0006/vol)*t/dur)*vol
def kick():
    n=int(0.22*sr);t=np.arange(n)/sr;fr=140*np.exp(np.log(45/140)*np.minimum(t,0.12)/0.12);return np.sin(2*np.pi*np.cumsum(fr)/sr)*0.45*np.exp(np.log(0.001/0.45)*t/0.2)
def noiseb(dur,hp,vol):
    n=int(dur*sr);s=rng.standard_normal(n);s=np.diff(s,prepend=0) if hp>3000 else s-np.convolve(s,np.ones(8)/8,'same');t=np.arange(n)/sr;return s*vol*np.exp(np.log(0.001/vol)*t/dur)
def pad(ms,dur):
    n=int(dur*sr);t=np.arange(n)/sr;s=0
    for m in ms:
        for dt in (-5,5):s=s+(2/np.pi)*np.arcsin(np.sin(2*np.pi*f(m)*2**(dt/1200)*t))
    s=np.convolve(s,np.ones(20)/20,'same');return s*np.minimum(t/0.08,1)*np.minimum((dur-t)/0.12,1).clip(0,1)*0.035
def bass(m,dur):
    n=int((dur+0.05)*sr);t=np.arange(n)/sr;s=np.sin(2*np.pi*f(m)*t)+0.4*(2/np.pi)*np.arcsin(np.sin(2*np.pi*f(m)*t));return s*np.minimum(t/0.01,1)*0.28*np.exp(np.log(0.001/0.28)*t/dur)
back=np.zeros(N+sr*8)
def add(sig,at):
    i=int(at*sr);back[i:i+len(sig)]+=sig[:len(back)-i]
B=[6+o-0.08 for o in ons];chords=[[60,64,67],[53,57,60],[55,59,62],[57,60,64]];lhn=[48,52,55,45,53,50];apps=[]
for k,b in enumerate(B):
    add(kick(),b);add(tone(lhn[k%6],1.0,0.15),b);apps.append([[lhn[k%6]],b,1.0])
    if k%2==0:m=36+[0,5,7,9][(k//4)%4];add(bass(m,0.9),b);apps.append([[m],b,0.9])
    nx=B[k+1] if k+1<len(B) else b+1.5
    add(noiseb(0.04,7000,0.05),(b+nx)/2);add(noiseb(0.15,1200,0.16),(b+nx)/2)
    if k%4==0:
        dur=min(6,(B[min(k+4,len(B)-1)]-b) if k+4<len(B) else 3);add(pad(chords[(k//4)%4],dur),b);apps.append([chords[(k//4)%4],b,dur])
back=back[:N]
pr=np.sqrt(np.mean([np.mean(x[int(o*sr):int((o+0.15)*sr)]**2) for o in ons]));br=np.sqrt(np.mean(back[6*sr:]**2))
for lv in [0,1]:
    y=np.clip(piano+back*(lv*pr/br),-1,1);o=wave.open(f'{out}_x{lv}.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((y*32767).astype(np.int16).tobytes());o.close()
json.dump({'tt':[o-0.08 for o in ons],'apps':[[a[0],a[1]*1000,a[2]*1000] for a in apps]},open(out+'_meta.json','w'))
print(out,'ok, press rms',round(pr,4))
