# El sonido de un V8 hecho desde cero, con el orden real de encendido 1-8-4-3-6-5-7-2 (una explosión cada 90 grados de cigüeñal).
# Cada explosión empuja un golpe de aire por el escape de SU lado (nones a la izquierda, pares a la derecha); como de cada lado no salen parejitas,
# sale solo el «rrrum» típico de un V8. Cuando el tiempo va en cámara lenta, el sonido también se pone lento.
import numpy as np
from scipy.signal import butter,sosfilt,lfilter,fftconvolve
SR=48000;HR=96000
ORDEN=[1,8,4,3,6,5,7,2]
def filt(a,lo=None,hi=None,o=2,fs=SR):
    if lo: a=sosfilt(butter(o,lo,'high',fs=fs,output='sos'),a,axis=0)
    if hi: a=sosfilt(butter(o,hi,'low',fs=fs,output='sos'),a,axis=0)
    return a
def corriendo(seg=5.0,rpm=3000,semilla=3):
    """motor a rpm fijas, a HR muestras por segundo, empezando con la chispa del cilindro 1. Devuelve (N,2)"""
    q=np.random.default_rng(semilla);n=int(seg*HR);per=60/rpm/4;X=np.zeros((n,2));NO=np.zeros((n,2));VA=np.zeros(n)
    m=int(.030*HR);t=np.arange(m)/HR
    fuerza={c:q.uniform(.84,1.10) for c in range(1,9)};largo={c:q.uniform(.92,1.10) for c in range(1,9)};demora={c:q.uniform(0,.00035) for c in range(1,9)}
    k=0
    while k*per<seg:
        c=ORDEN[k%8];lado=0 if c%2 else 1;f=fuerza[c]*q.uniform(.93,1.07);i=int((k*per+demora[c]+q.normal(0,.00007))*HR);k+=1
        if i<0: i=0
        w=largo[c];p=(1-np.exp(-t/.00030))*np.exp(-t/(.0014*w))-.34*np.exp(-t/(.0052*w))*(1-np.exp(-t/.0016))
        z=q.standard_normal(m)*(1-np.exp(-t/.0005))*np.exp(-t/(.0021*w));j=min(n,i+m)
        X[i:j,lado]+=f*p[:j-i];NO[i:j,lado]+=f*z[:j-i]
        for a,g in ((379.5,.8),(599.5,1.0)):   # las válvulas se cierran: tic
            v=int((k*per+a/720*8*per)*HR)
            if v+240<n: VA[v:v+240]+=g*q.uniform(.7,1.2)*q.standard_normal(240)*np.exp(-np.arange(240)/52)
    NO=filt(NO,350,5200,2,HR);X=X+.30*NO
    # tubos: el golpe rebota en la punta del tubo y regresa al revés y más opaco
    def tubo(x,seg,g,hi):
        d=int(seg*HR);sos=butter(1,hi,'low',fs=HR,output='sos');y=x.copy();r=x
        for _ in range(7): r=-g*sosfilt(sos,np.concatenate([np.zeros(d),r[:-d]]));y=y+r
        return y
    L=tubo(tubo(X[:,0],.0031,.62,2600),.0089,.50,1300);R=tubo(tubo(X[:,1],.0034,.60,2500),.0096,.50,1250)
    L,R=L+.34*R,R+.34*L                                                            # los dos lados se juntan un poco
    Y=np.stack([L,R],1);Y=filt(Y,38,3400,2,HR);Y/=np.abs(Y).max();Y=np.tanh(Y*2.6)/np.tanh(2.6)
    cu=lfilter(*(lambda f,Q:(lambda w:(np.array([np.sin(w)/2,0,-np.sin(w)/2])/(1+np.sin(w)/2/Q)/Q,np.array([1+np.sin(w)/2/Q,-2*np.cos(w),1-np.sin(w)/2/Q])/(1+np.sin(w)/2/Q)))(2*np.pi*f/HR))(118,1.1),Y,axis=0)
    va=filt(VA,2600,9000,2,HR);va/=np.abs(va).max()+1e-9;air=filt(q.standard_normal(n),500,2600,1,HR);air/=np.abs(air).max()
    Y=Y*.75+.55*cu+(.050*va+.035*air)[:,None];return Y/np.abs(Y).max()
def velocidad(fi,C,rapido=50.0):
    """vueltas por segundo que se OYEN en cada milésima (el dibujo a toda velocidad no se puede ver a 30 cuadros; el sonido sí se puede oír)"""
    T=np.arange(len(fi))/1000;v=np.gradient(np.asarray(fi),.001)/360
    return T,np.clip(v,0,None),rapido
def giro_oido(fi,C):
    """ángulo que se oye: igual al que se ve en cámara lenta; a 3,000 vueltas por minuto cuando el tiempo es normal"""
    f=np.asarray(fi,float);n=len(f);T=np.arange(n)/1000;W=np.zeros(n)
    ve=np.gradient(f,.001)/360;ic,ie,iff=[int(round(C[k]*1000)) for k in 'cef']
    # A: 50 vueltas por segundo que se van frenando hasta la cámara lenta en 2.74 s (ahí se ve una explosión)
    a1=2.736;i1=int(a1*1000);w1=ve[i1-40:i1+40].mean();u=np.clip((T-1.30)/(a1-1.30),0,1);u=u*u*(3-2*u);W[:]=np.exp(np.log(50)*(1-u)+np.log(w1)*u)
    P=np.zeros(n);P[i1]=round(f[i1]/90)*90
    for i in range(i1-1,-1,-1): P[i]=P[i+1]-W[i]*360*.001
    P[i1:ie]=f[i1:ie]
    # E: del paso de la cámara lenta a 3,000 vueltas por minuto
    w0=(f[ie+2]-f[ie])/.002/360;u=np.clip((T-C['e'])/1.42,0,1);we=np.exp(np.log(w0)*(1-u)+np.log(50)*u);P[ie]=720
    for i in range(ie+1,n): P[i]=P[i-1]+we[i]*360*.001
    W[i1:ie]=np.clip(ve[i1:ie],0,None);W[ie:]=we[ie:];return P,W
def explosiones(P):
    """[segundo, cilindro, grado] de cada explosión que se oye"""
    k=np.floor(P/90+1e-9);L=[]
    for i in np.nonzero(np.diff(k)>0)[0]:
        for q in range(int(k[i])+1,int(k[i+1])+1):
            a=(q*90-P[i])/(P[i+1]-P[i]);
            if 0<=a<=1.0001: L.append(((i+a)/1000,ORDEN[q%8],(q%8)*90))
    return L
def tocar(P,D,base=None):
    """lee el motor corriendo a la velocidad que diga el ángulo P (cámara lenta incluida)"""
    base=corriendo() if base is None else base;n=int(round(D*SR));t=np.arange(n)/SR;p=np.interp(t,np.arange(len(P))/1000,P);largo=int((len(base)/HR-.6)/.04)*720.0
    s=np.mod(p,largo)/360/50*HR+.0*HR;b=filt(base,None,19000,2,HR);i=s.astype(int);a=(s-i)[:,None];i=np.clip(i,0,len(b)-2);return b[i]*(1-a)+b[i+1]*a
