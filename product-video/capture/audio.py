"""Original soundtrack and sound effects, synthesised from cues.json so hits land on the picture."""
import json, numpy as np, wave
from pathlib import Path
R=Path(__file__).parents[1]; C=json.load(open(R/"src/cues.json")); SR=48000; N=int(C["duration"]*SR); B=60/C["bpm"]; BAR=4*B
rng=np.random.default_rng(3); mus=np.zeros((N,2)); fx=np.zeros((N,2)); duck=np.ones(N)
hz=lambda m:440*2**((m-69)/12)
def add(bus,at,x,g=1,pan=0):
    i=int(at*SR)
    if i>=N: return
    x=x[:N-i]; bus[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.41; bus[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.41
T=lambda d:np.arange(int(d*SR))/SR
def band(x,lo,hi):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); F*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4); return np.fft.irfft(F,len(x))
def pluck(m,d=.9):
    t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*5)+.35*np.sin(2*np.pi*4*f*t)*np.exp(-t*18)+.12*np.sin(2*np.pi*2*f*t)*np.exp(-t*8))*np.minimum(1,t*600)
def pad(ms,d):
    t=T(d); x=sum(np.sin(2*np.pi*hz(m)*(1+c)*t+p)/(h) for m in ms for c,p in((-.0015,0),(.0017,1)) for h in(1,)); return x*np.minimum(1,t/.35)*np.minimum(1,(d-t)/.35)/len(ms)
def bass(m,d):
    t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*np.minimum(1,t*150)*np.exp(-t*1.6)*np.minimum(1,(d-t)/.03)
def kick():
    t=T(.32); return np.sin(2*np.pi*(48*t+70*(1-np.exp(-t*32))/32))*np.exp(-t*11)
def noise(d,k,lo,hi): t=T(d); return band(rng.standard_normal(len(t)),lo,hi)*np.exp(-t*k)
# D  A/C#  Bm  G
CH=[([62,66,69,73],38),([61,64,69,73],37),([59,62,66,69],35),([59,62,67,71],31)]
PAT=[0,2,1,3,2,1,3,2]; K=kick(); CL=noise(.18,24,900,5000); HT=noise(.06,70,6000,15000)
for b in range(int(round(C["duration"]/BAR))):
    t0=b*BAR; ch,ro=CH[(b-2)%4]; intro=b<2; brk=b==10; end=b>=15; last=b==16
    if last: break
    if end: ch,ro=CH[0]
    add(mus,t0,pad(ch,BAR*(2 if end else 1)+.3),.10 if intro else .16)
    if intro:
        for q in range(8): add(mus,t0+q*B/2,pluck(50 if q%2==0 else 57,.35),.13)
        continue
    if end:
        for i,m in enumerate([62,66,69,74,78]): add(mus,t0+i*.09,pluck(m,2.5),.2,(-1)**i*.3)
        add(mus,t0,bass(38,3.5),.4); continue
    for q in range(8):
        add(mus,t0+q*B/2,pluck(ch[PAT[q]]+12),.17 if q%2==0 else .11,(-1)**q*.35)
        add(mus,t0+q*B/2+.75*B,pluck(ch[PAT[q]]+12),.035,(-1)**(q+1)*.6)
        if not brk and q%2: add(mus,t0+q*B/2,HT,.11,.25)
    if brk: add(mus,t0,bass(ro,BAR),.25); continue
    for q in(0,1.5,2.5): add(mus,t0+q*B,bass(ro,B*1.1),.34)
    for q in range(4):
        i=int((t0+q*B)*SR); add(mus,t0+q*B,K,.55); L=int(.25*SR); duck[i:i+L]=np.minimum(duck[i:i+L],.6+.4*np.linspace(0,1,len(duck[i:i+L])))
    if b>=3:
        for q in(1,3): add(mus,t0+q*B,CL,.22)
kickfree=mus*duck[:,None]
def whoosh(d=.55):
    t=T(d); n=rng.standard_normal(len(t)); e=np.sin(np.pi*(t/d))**2; return (band(n,300,1400)*(1-t/d)+band(n,1200,5000)*(t/d))*e
for i,t in enumerate(C["pop"]):
    x=T(.12); add(fx,t,np.sin(2*np.pi*(320+i*45)*x*(1+1.2*x))*np.exp(-x*38),.35,(-1)**i*.4)
for i,t in enumerate(C["key"]): add(fx,t,noise(.03,140,1500+rng.uniform(0,900),6000),.22,rng.uniform(-.2,.2))
for t in C["click"]: add(fx,t,noise(.02,220,1800,8000),.55); x=T(.05); add(fx,t,np.sin(2*np.pi*900*x)*np.exp(-x*90),.16)
for t in C["whoosh"]: add(fx,t,whoosh(),.38)
for t in C["chime"]:
    for i,m in enumerate([81,86,90]): add(fx,t+i*.075,pluck(m,1.4),.2,(i-1)*.3)
for t in C["impact"]:
    x=T(1.3); add(fx,t,np.sin(2*np.pi*(42*x+50*(1-np.exp(-x*18))/18))*np.exp(-x*4),.5); add(fx,t,noise(.9,6,2500,9000),.09)
x=T(1.6); r=band(rng.standard_normal(len(x)),500,6000)*(x/1.6)**3; add(fx,3.4,r,.2)
y=kickfree+fx; t=np.arange(N)/SR; y*=np.minimum(1,(C["duration"]-t)/1.6)[:,None]; y=np.tanh(y*1.1); y*=.89/np.abs(y).max()
with wave.open(str(R/"out/raw.wav"),"wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype("<i2").tobytes())
