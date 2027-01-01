# Mezcla de «¡Feliz 2027!».  uso: python3 -B mezcla.py <carpeta con los efectos> <carpeta de trabajo> <salida.m4a>
import sys
from base import *
import musica,efectos
SFX,WK,SAL=sys.argv[1:4];os.makedirs(WK,exist_ok=True)
def sonoridad(a):
    subprocess.run(['ffmpeg','-nostdin','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-',WK+'/mide.wav'],input=a.astype(np.float32).tobytes(),check=True);s=subprocess.run(['ffmpeg','-nostdin','-i',WK+'/mide.wav','-af','ebur128=peak=true','-f','null','-'],stderr=subprocess.PIPE,text=True).stderr.split('Summary')[-1]
    return float(s.split('I:')[1].split('LUFS')[0]),float(s.split('Peak:')[1].split('dBFS')[0])
M=musica.arma(WK);E=efectos.arma(SFX);rms=lambda a,t0,t1:20*np.log10(np.sqrt((a[int(t0*SR):int(t1*SR)]**2).mean())+1e-9)
mus=sum(a for _,a in M);mus=mus+fil(mus,'high',2600,1)*.45;mus=mus+eco(mus,cola(.8,1.0,6000,9,.012,260))*db(-17)
fx={'chat':0,'papel':0,'bola':1,'golpe':0,'cohetes':1,'gente':1,'muelle':-1,'estrellita':-1,'canelo':0,'letras':-1};efe=sum(E[k]*db(g) for k,g in fx.items())
# la música se agacha un poquito en cada trueno grande y cuando ladra Canelo
ag=np.zeros(N)
for c in G['COHETES']: t=T-c['t']-.117;ag=np.maximum(ag,.16*np.exp(-np.maximum(t,0)/.16)*(t>-.01)*(c['tipo']<3))
for t0 in G['LADRA']: ag=np.maximum(ag,.34*ss(t0-.03,t0,T)*(1-ss(t0+.16,t0+.26,T)))
ag=np.maximum(ag,.25*np.exp(-np.abs(T-G['GRAN']-.06)/.10));mus*=(1-ag)[:,None]
mez=mus*db(-13.2)+efe*db(-2.0);mez=fil(mez,'high',32);mez*=(1-ss(DUR-.16,DUR-.005,T))[:,None]
if '-v' in sys.argv:
    for nom,a in M: print(f'  {nom:10s}',' '.join(f'{rms(a*db(-13.2),x,y):6.1f}' for x,y in ((.3,2.3),(2.4,4.3),(4.3,6.3),(6.3,8.3),(8.4,10.3),(10.4,12.3))))
    for nom in fx: print(f'  {nom:10s}',' '.join(f'{rms(E[nom]*db(fx[nom]-2),x,y):6.1f}' for x,y in ((.3,2.3),(2.4,4.3),(4.3,6.3),(6.3,8.3),(8.4,10.3),(10.4,12.3))))
if '-v' in sys.argv: np.save(WK+'/mus.npy',(mus*db(-13.2)).astype(np.float32));np.save(WK+'/efe.npy',(efe*db(-2.)).astype(np.float32))
g=0.
for _ in range(3): o=lim(mez*db(g),db(-1.6));I,P=sonoridad(o);g+=-14-I
print('sonoridad',round(I,1),'LUFS · pico',P,'dB · ganancia',round(g,1))
subprocess.run(['ffmpeg','-nostdin','-y','-v','error','-i',WK+'/mide.wav','-c:a','aac','-b:a','192k','-ar','48000',SAL],check=True)
