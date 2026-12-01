# Tạo mix0/0.5/1/2/4.wav + mix_times.json: bản ghi 42 phím bấm giữ (train42) + nhạc đệm giả lập rò từ loa vào micro.
# Nhịp nhạc đệm đặt TRƯỚC lần bấm 80ms (trường hợp khó). Dùng cho run15.js.
import wave,numpy as np,json
sr=44100
w=wave.open('train42.wav');x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float64)/32768
J=json.load(open('data/nhan-phim_1.json'))
noise=x[:int(0.85*sr)];pre=np.tile(noise,int(np.ceil(6*sr/len(noise))))[:6*sr]
piano=np.concatenate([pre,x]);N=len(piano)
f=lambda m:440*2**((m-69)/12);rng=np.random.default_rng(1)
def tone(m,dur,vol,h=[[1,1],[2,.5],[3,.22],[4,.1]]):
    n=int((dur+0.05)*sr);t=np.arange(n)/sr;s=sum(a*np.sin(2*np.pi*f(m)*k*t) for k,a in h)
    return s*np.minimum(t/0.01,1)*np.exp(np.log(0.0006/vol)*t/dur)*vol
def kick():
    n=int(0.22*sr);t=np.arange(n)/sr;fr=140*np.exp(np.log(45/140)*np.minimum(t,0.12)/0.12)
    return np.sin(2*np.pi*np.cumsum(fr)/sr)*0.45*np.exp(np.log(0.001/0.45)*t/0.2)
def noiseb(dur,hp,vol):
    n=int(dur*sr);s=rng.standard_normal(n);s=np.diff(s,prepend=0) if hp>3000 else s-np.convolve(s,np.ones(8)/8,'same')
    t=np.arange(n)/sr;return s*vol*np.exp(np.log(0.001/vol)*t/dur)
def pad(ms,dur):
    n=int(dur*sr);t=np.arange(n)/sr;s=0
    for m in ms:
        for dt in (-5,5):s=s+(2/np.pi)*np.arcsin(np.sin(2*np.pi*f(m)*2**(dt/1200)*t))
    s=np.convolve(s,np.ones(20)/20,'same');return s*np.minimum(t/0.08,1)*np.minimum((dur-t)/0.12,1).clip(0,1)*0.035
def bass(m,dur):
    n=int((dur+0.05)*sr);t=np.arange(n)/sr;s=np.sin(2*np.pi*f(m)*t)+0.4*(2/np.pi)*np.arcsin(np.sin(2*np.pi*f(m)*t))
    return s*np.minimum(t/0.01,1)*0.28*np.exp(np.log(0.001/0.28)*t/dur)
back=np.zeros(N+sr*3)
def add(sig,at):
    i=int(at*sr);back[i:i+len(sig)]+=sig[:len(back)-i]
P=[6+p['t_ms']/1000 for p in J['presses']];chords=[[60,64,67],[53,57,60],[55,59,62],[57,60,64]];lhn=[48,52,55,45,53,50]
for k,tp in enumerate(P):
    beat=tp-0.08;add(kick(),beat);add(tone(lhn[k%6],1.0,0.15),beat)
    if k%2==0:add(bass(36+[0,5,7,9][(k//4)%4],0.9),beat)
    nxt=(P[k+1]-0.08) if k+1<len(P) else beat+1.7
    add(noiseb(0.04,7000,0.05),beat+(nxt-beat)/2);add(noiseb(0.15,1200,0.16),beat+(nxt-beat)/2)
    if k%4==0:add(pad(chords[(k//4)%4],min(4*1.75,(P[min(k+4,len(P)-1)]-beat) if k+4<len(P) else 3)),beat)
back=back[:N]
pr=np.sqrt(np.mean([np.mean(x[int((p['t_ms']/1000)*sr):int((p['t_ms']/1000+0.3)*sr)]**2) for p in J['presses']]));br=np.sqrt(np.mean(back[6*sr:]**2))
def wr(name,y):
    o=wave.open(name,'wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());o.close()
wr('mix0.wav',piano)
for lv in [0.5,1,2,4]:wr(f'mix{lv}.wav',piano+back*lv*pr/br)
json.dump([(p['t_ms']-80)/1000 for p in J['presses']],open('mix_times.json','w'))
print('mix ok')
