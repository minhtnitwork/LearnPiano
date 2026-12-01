# Giả lập "bấm rồi nhấc tay ngay" từ train42: giữ 60/120/200ms rồi tắt nhanh. Tạo stac{h}.wav, stac{h}p.wav (đệm 6s ồn), stac{h}b.wav (+nhạc x1). Dùng cho run16.js.
import wave,numpy as np,json
sr=44100
w=wave.open('train42.wav');x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float64)/32768
J=json.load(open('data/nhan-phim_1.json'))
hop=int(0.005*sr);r=np.array([np.sqrt(np.mean(x[i:i+hop]**2)) for i in range(0,len(x)-hop,hop)])
ons=[]
for p in J['presses']:
    c=int(p['t_ms']/1000/0.005);lo,hi=max(1,c-60),c+20
    base=np.median(r[max(0,lo-40):lo]);ons.append((lo+int(np.argmax(r[lo:hi]>base*3+1e-5)))*0.005)
rd=lambda f:np.frombuffer(wave.open(f).readframes(10**9),np.int16).astype(np.float64)
m0,m1=rd('mix0.wav'),rd('mix1.wav');back=m1-m0;pre=m0[:6*sr]
def wr(name,y):
    o=wave.open(name,'wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes(np.clip(y,-32768,32767).astype(np.int16).tobytes());o.close()
for hold in [60,120,200]:
    env=np.ones_like(x)
    for k,o in enumerate(ons):
        a=int((o+hold/1000)*sr);nxt=int(ons[k+1]*sr)-int(0.02*sr) if k+1<len(ons) else len(x)
        if a<nxt:t=np.arange(nxt-a)/sr;env[a:nxt]=np.maximum(np.exp(-t/0.03),0.004)
    s=x*env*32768;wr(f'stac{hold}.wav',s)
    y=np.concatenate([pre,s])[:len(back)];wr(f'stac{hold}p.wav',y);wr(f'stac{hold}b.wav',y+back[:len(y)])
print('stac ok')
