import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,resample_poly
SR=48000;N=int(10.6*SR);rng=np.random.default_rng(3);t_=lambda d:np.arange(int(d*SR))/SR
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a):return sosfilt(butter(2,a,'low',fs=SR,output='sos'),x)
fx=np.zeros((N,2));mu=np.zeros((N,2))
def put(b,x,t,g=1,pan=0):
    i=int(t*SR);x=x[:max(0,N-i)];b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.4;b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.4
def noise(d):return rng.standard_normal(int(d*SR))
def whoosh(d,f0,f1):
    t=t_(d);n=noise(d);o=np.zeros_like(t);K=8
    for k in range(K):
        c=f0*(f1/f0)**(k/(K-1));o+=bp(n,c*.75,c*1.3)*np.exp(-((t/d-(k+.5)/K)*K/1.3)**2)
    return o*np.sin(np.pi*t/d)*1.2
def thud(f=60,d=.45):
    t=t_(d);return np.sin(2*np.pi*(f*t+f*1.6*(1-np.exp(-t*28))/28))*np.exp(-t*9)+lp(noise(d),900)*np.exp(-t*38)*1.3
def wood():
    t=t_(.2);return (np.sin(2*np.pi*310*t)+.6*np.sin(2*np.pi*520*t))*np.exp(-t*35)
def clang(f):
    t=t_(.9);return sum(np.sin(2*np.pi*f*r*t+i)*np.exp(-t*(5+3*i))/(1+i*.4) for i,r in enumerate([1,1.52,2.31,2.94,4.17,5.43]))+bp(noise(.9),2000,8000)*np.exp(-t*60)
def flick():
    t=t_(.06);return bp(noise(.06),2500,9000)*np.exp(-t*70)*np.minimum(1,t*600)
def pop(f0,f1,d=.13):
    t=t_(d);return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(t/d))/SR)*np.sin(np.pi*t/d)**.6
def ding(f):
    t=t_(1.0);return sum(np.sin(2*np.pi*f*r*t)*np.exp(-t*q)*a for r,q,a in[(1,5,1),(2.76,9,.4),(5.4,16,.2)])
put(fx,whoosh(.55,300,2200),0,.5);put(fx,pop(500,900),.38,.2,-.3)
put(fx,whoosh(.32,2400,400),1.93,.5,.3);put(fx,thud(52),2.24,.95,.1);put(fx,wood(),2.24,.4,.2);put(fx,wood(),2.31,.15,.2)
put(fx,pop(400,950),2.62,.22,-.4);put(fx,ding(1760),2.75,.10,-.3)
C1,C2,C3,C4=3.52,5.52,6.60,7.40
put(fx,whoosh(.3,500,2500),C1-.15,.4);put(fx,whoosh(.45,2500,400),C1+.6,.45)
for i in range(9):put(fx,clang([240,330,520,290,410,610,360,270,480][i]),C1+1.0+i*.05,.085,(-1)**i*.6)
put(fx,thud(70),C1+1.0,.55)
put(fx,whoosh(.25,600,2800),C2-.1,.35);put(fx,wood(),C2+.33,.3)
for i in range(16):put(fx,flick(),C2+.42+i*.035+rng.random()*.02,.35,rng.uniform(-.6,.6))
for i in range(2):put(fx,ding([1568,2093][i]),C2+.44+i*.09,.13,.2)
put(fx,whoosh(.35,400,3000),C3-.12,.5)
for i in range(6):put(fx,thud(95,.12),C3+.02+i*.1496/1.0,.4,(-1)**i*.2)
for i in range(14):put(fx,flick(),C3+i*.055,.22,rng.uniform(-.7,.7))
put(fx,whoosh(.35,2200,350),C4-.05,.35);put(fx,pop(220,760,.2),C4+.27,.35,-.3);put(fx,thud(85,.2),C4+.5,.35,-.2)
F=C4+1.88;put(fx,whoosh(.3,500,2600),F-.14,.45,.3);put(fx,wood(),F+.2,.4,.3);put(fx,wood(),F+.3,.2,.3);put(fx,ding(2093),F+.66,.15,-.2);put(fx,ding(2637),F+.74,.13,-.2)
# gypsy-swing bed: Karplus-Strong guitar + bass, 190bpm
def ks(f,d,br=.5,mute=1.):
    P=int(SR/f);buf=lp(rng.uniform(-1,1,P),3500*br+900);n=int(d*SR);o=np.empty(n);b=buf.copy();i=0
    while i<n:
        m=min(P,n-i);o[i:i+m]=b[:m];b=mute*.5*(b+np.roll(b,1));i+=P
    return o*np.minimum(1,np.arange(n)[::-1]/800)
hz=lambda m:440*2**((m-69)/12)
bt=60/190
ch={'Am':[57,60,64,66],'E7':[56,59,62,64],'Dm':[57,62,65,69]};ba={'Am':(45,40),'E7':(40,47),'Dm':(50,45)}
prog=['Am','Am','E7','E7','Am','Dm','E7','Am','Am'];strings={}
for b in range(33):
    c=prog[min(b//4,8)];T=b*bt
    if 6.52<T<7.5: pass
    if b%2==0:put(mu,ks(hz(ba[c][(b//2)%2]-(12 if ba[c][0]>47 else 0)),bt*1.5,.2,.992),T,.75)
    if T>10.0:break
    for k,m in enumerate(ch[c]):put(mu,ks(hz(m),.13 if b%2 else .2,.8,.97),T+k*.007+(.0),.24 if b%2 else .13,.35)
mel=[(0,69),(1,72),(1.5,71),(2,69),(3,76),(5,75),(5.5,76),(6,81),(8,80),(9,76),(9.5,74),(10,71),(11,68),(13,71),(13.5,74),(14,76),(16,72),(17,69),(17.5,71),(18,72),(19,76),(20,77),(20.5,76),(21,74),(21.5,72),(22,71),(22.5,69),(23,68),(24,69),(26,76),(27,75),(28,76),(29,80),(30,81)]
for b,m in mel:put(mu,ks(hz(m),.55,.9,.995),b*bt,.3,-.35)
sr,v=wavfile.read('vo_bm_george.wav');v=resample_poly(v/32768,2,1);vo=np.zeros(N);n=min(N,len(v));vo[:n]=v[:n]
vo=sosfilt(butter(2,80,'high',fs=SR,output='sos'),vo);env=lp(np.abs(vo),6);env=np.clip(env/np.percentile(env,90),0,1)
norm=lambda x:x/np.abs(x).max()
mix=norm(vo)[:,None]*.85+norm(fx)*.30*(1-.45*env[:,None])+norm(mu)*.19*(1-.55*env[:,None])
fo=np.ones(N);fo[-int(.25*SR):]=np.linspace(1,0,int(.25*SR));mix*=fo[:,None];mix=np.tanh(mix*1.05)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean()));print('vo',rms(norm(vo)*.85),'fx',rms(norm(fx)*.42),'mu',rms(norm(mu)*.3))
wavfile.write('mix.wav',SR,(norm(mix)*.93*32767).astype(np.int16))
