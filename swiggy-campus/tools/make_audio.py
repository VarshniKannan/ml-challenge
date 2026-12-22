# Original music and click sounds, generated from scratch. No samples or third-party recordings.
import numpy as np, json, sys, wave
SR=44100; dur=float(sys.argv[1]); clicks=json.load(open(sys.argv[2])); N=int(dur*SR); rng=np.random.default_rng(4)
mus=np.zeros((N+SR*6,2)); f=lambda m:440*2**((m-69)/12)
def add(b,t,x,g=1,pan=0):
    i=int(t*SR); 
    if i<0 or i>=N: return
    e=min(len(b),i+len(x)); b[i:e,0]+=x[:e-i]*g*np.sqrt((1-pan)/2); b[i:e,1]+=x[:e-i]*g*np.sqrt((1+pan)/2)
def keys(m,d):   # soft electric piano
    t=np.arange(int(d*SR))/SR; w=2*np.pi*f(m)
    return np.sin(w*t+.9*np.exp(-t*5)*np.sin(w*t))*np.exp(-t*1.9)*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.08)+.10*np.sin(3*w*t)*np.exp(-t*7)*np.minimum(1,t/.004)
def pad(m,d):
    t=np.arange(int(d*SR))/SR; e=np.minimum(1,t/.9)*np.minimum(1,(d-t)/.9)
    return e*sum(np.sin(2*np.pi*f(m)*k*t+p) for k,p in((1,0),(1.0035,1),(.9965,2)))/3
def bass(m,d):
    t=np.arange(int(d*SR))/SR; return (np.sin(2*np.pi*f(m)*t)+.25*np.sin(4*np.pi*f(m)*t))*np.exp(-t*1.4)*np.minimum(1,t/.012)*np.minimum(1,(d-t)/.05)
def shaker():
    n=int(.07*SR); x=np.diff(rng.standard_normal(n+1)); return x*np.exp(-np.arange(n)/SR*70)
beat=60/88; bar=4*beat
prog=[(36,[60,64,67,71]),(33,[60,64,67,69]),(29,[57,60,64,69]),(31,[59,62,67,69])]   # Cmaj7 Am7 Fmaj7 G6/9
tune=[[76,None,79,None,76,74,None,None],[72,None,76,None,74,None,72,None],[69,None,72,74,None,76,None,None],[74,None,None,71,None,74,None,None]]
b=0; t=0
while t<dur:
    root,ch=prog[b%4]; full=b>=2; mel=(b//4)%2==1
    for m in ch: add(mus,t,pad(m,bar+.9),.045)
    add(mus,t,bass(root+12,beat*1.8),.16); add(mus,t+2.5*beat,bass(root+12,beat*1.3),.11)
    for k,q in enumerate([0,1,2,3,1,2,3,2]):
        if full or k%2==0: add(mus,t+k*beat/2+(.018 if k%2 else 0),keys(ch[q],1.6),.075 if k%4 else .095,(-.35,.35)[k%2])
    if mel:
        for k,m in enumerate(tune[b%4]):
            if m: add(mus,t+k*beat/2,keys(m,2.0),.10,.1)
    if full:
        for k in (1,3): add(mus,t+k*beat,shaker(),.028,.2)
    t+=bar; b+=1
n=int(1.6*SR); ir=rng.standard_normal((n,2))*np.exp(-np.arange(n)/SR*4.2)[:,None]; ir/=np.sqrt((ir**2).sum(0))
L=1<<int(np.ceil(np.log2(len(mus)+n)))
wet=np.fft.irfft(np.fft.rfft(mus,L,axis=0)*np.fft.rfft(ir,L,axis=0),L,axis=0)[:len(mus)]
mus=(mus+.28*wet)[:N]; k=np.exp(-2*np.pi*3800/SR)      # gentle low-pass keeps it behind the captions
F=np.fft.rfft(mus,axis=0); fr=np.fft.rfftfreq(N,1/SR); mus=np.fft.irfft(F/np.sqrt(1+(fr/3800)**4)[:,None],N,axis=0)
tt=np.arange(N)/SR; mus*=(np.minimum(1,tt/1.5)*np.clip((dur-tt)/3.5,0,1))[:,None]
mus*=10**(-27/20)/np.sqrt((mus**2).mean())
clk=np.zeros((N,2)); t=np.arange(int(.06*SR))/SR
c=.75*np.sin(2*np.pi*(1150*t+900*(1-np.exp(-t*160))/160))*np.exp(-t*115)+.35*np.diff(rng.standard_normal(len(t)+1))*np.exp(-t*900)
for x in clicks: add(clk,x,c*(1+.12*rng.standard_normal()),.34)
if len(sys.argv)>3:   # voice-over: python3 make_audio.py DURATION clicks.json vo.json VOICE_DIR
    voice=np.zeros(N); duck=np.zeros(N)
    for key,at in json.load(open(sys.argv[3])):
        w=wave.open(f'{sys.argv[4]}/{key}.wav'); x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768; i=int(at*SR); x=x[:N-i]
        voice[i:i+len(x)]+=x*10**(-19/20)/np.sqrt((x**2).mean()); duck[max(0,i-SR//5):i+len(x)+SR//4]=1
    n=SR//3; duck=np.convolve(duck,np.ones(n)/n,'same') if N<n else (lambda c:np.concatenate([c[n:]-c[:-n],np.zeros(n)])/n)(np.concatenate([np.zeros(n//2),np.cumsum(duck),np.full(n-n//2,duck.sum())]))[:N]
    mus*=(1-.5*duck)[:,None]; clk*=.55; mus=mus+voice[:,None]
out=voice[:,None]*np.ones((1,2)) if 'voice-only' in sys.argv else mus+clk; print('peak',abs(out).max().round(3),'bars',b)
m=abs(out); out=np.where(m>.6,np.sign(out)*(.6+.25*np.tanh((m-.6)/.25)),out)   # soft limit, never clips
print('limited',(m>.6).mean().round(5),'peak',abs(out).max().round(3)); w=wave.open('mix.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes())
