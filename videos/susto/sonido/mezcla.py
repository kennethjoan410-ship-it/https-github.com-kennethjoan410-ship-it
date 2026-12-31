# Mezcla final del video: la voz al frente, y la noche, los sonidos de adentro y la música se agachan cuando alguien habla.
# uso: python3 -B mezcla.py <voz.npy> <carpetas de efectos separadas por :> <carpeta de trabajo> <salida.m4a>
# La voz sale de voces.py. Los efectos sueltos son de la biblioteca sin costo de vidIQ y no se guardan en el repositorio; lo demás se fabrica aquí y la música es original.
import sys,time
from base import *
import cuarto,adentro,musica
VOZ,SF,WK,SAL=sys.argv[1:5];os.makedirs(WK,exist_ok=True);E=Efectos(*SF.split(':'));t0=time.time()
from concurrent.futures import ProcessPoolExecutor
def _c(q): return cuarto.arma(E) if q=='c' else adentro.arma(E) if q=='a' else musica.arma(WK)[0]
if __name__=='__main__':
    with ProcessPoolExecutor(3) as ex: C,A,M=ex.map(_c,'cam')
    v=np.load(VOZ).astype(np.float64)[:N];v=np.pad(v,(0,N-len(v)))
    ga=lambda n,d:float(os.environ.get(n,d))
    # ---------- voz ---------- un poco de cuerpo y claridad, y los susurros más cerca del oído
    v=fil(v,'high',70);v=v+.16*fil(v,'high',3200)+.10*fil(fil(v,'high',120),'low',260);e=np.sqrt(np.convolve(v**2,np.hanning(960)/np.hanning(960).sum(),'same'));um=db(-17);r=np.where(e>um,(um/np.maximum(e,1e-9))**.38,1);v=v*np.convolve(r,np.hanning(480)/np.hanning(480).sum(),'same')
    ba=sosfiltfilt(sos('band',[300,8000]),v);g=np.ones(N);SUBE={'canelo':-19,'quien':-18,'peligro':-16.5,'adrenalina':-16};nivel=[]    # todas las frases al mismo volumen, medido como se oye en un celular
    for f in TI['frases']:
        i,j=int(f['desde']*SR),int(f['hasta']*SR);q=ba[i:j][:(j-i)//2400*2400].reshape(-1,2400);p=(q**2).mean(1);ac=10*np.log10(p[p>p.max()*db(-20)**2*1.0].mean());k=np.clip(SUBE.get(f['id'],-17.3)-ac,-9,12);nivel.append(f"{f['id']} {k:+.1f}");g*=db(k*(ss(f['desde']-.10,f['desde']-.01,T)*(1-ss(f['hasta']+.01,f['hasta']+.10,T))))
    v*=g*db(-ga('GAN',-2.0));ag=fil(v,'high',1300);e=np.convolve(np.maximum.reduce([np.abs(np.roll(ag,q)) for q in range(-96,97,16)]),np.hanning(192)/np.hanning(192).sum(),'same');um=db(-13-ga('GAN',-2.0));v=v+ag*(np.where(e>um,(um/np.maximum(e,1e-9))**.8,1)-1)    # las c, t y s ásperas, más suaves: solo lo agudo y solo cuando se pasa
    print('ajuste de cada frase (dB):',', '.join(nivel))
    al=sum((ss(F[i]['desde']-.05,F[i]['desde'],T)*(1-ss(F[i]['hasta'],F[i]['hasta']+.05,T))) for i in ('peligro','adrenalina'));V=np.stack([v,v],1);V=V+eco(V,CUARTO)*db(-21)+eco(V*al[:,None],CEREBRO)*db(-13)
    # ---------- cuánto se agacha lo demás ----------
    h=np.sqrt(np.convolve(v**2,np.ones(1200)/1200,'same'));h=np.clip((20*np.log10(h+1e-6)+36+ga('GAN',-2.0))/14,0,1);k=int(.10*SR);h=np.lib.stride_tricks.sliding_window_view(np.pad(h,(k//2,k-k//2)),k+1).max(1)[:N];w=np.hanning(int(.20*SR));h=np.convolve(h,w/w.sum(),'same');h=np.concatenate([h[int(.055*SR):],np.zeros(int(.055*SR))])   # se agacha un poquito antes de que hable
    fx=A;amb=C['noche']+C['hielo']+C['cuarto']
    baja=1-.45*np.exp(-np.clip(T-5.90,0,9)/.25)*(T>=5.90)
    hueco_=lambda a,k=.45:a-k*fil(fil(a,'high',900),'low',3600)                                                          # el lugar de la voz, libre
    M=M*baja[:,None];M=M*(1-h[:,None])+hueco_(M)*h[:,None];X=fx*(1-h[:,None])+hueco_(fx,.55)*h[:,None];Y=amb*(1-h[:,None])+hueco_(amb,.6)*h[:,None]
    M=M*(db(ga('MUS',-6.5)-ga('BM',4.0)*h))[:,None];X=X*(db(ga('FX',.8)-ga('BF',3.0)*h))[:,None];Y=Y*(db(ga('AMB',2)-ga('BA',3.0)*h*(T>6.3)))[:,None]
    V=V*db(ga('VOZ',0));tot=fil(V+M+X+Y,'high',36);g=db(ga('GAN',-2.0));y=lim(tot*g,.80);n=int(.012*SR);y[-n:]*=np.linspace(1,0,n)[:,None];y.astype(np.float32).tofile(f'{WK}/mix.f32');np.save(f'{WK}/capas.npy',np.stack([V,M,X,Y]).astype(np.float32)*g)
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i',f'{WK}/mix.f32','-c:a','aac','-b:a','256k',SAL],check=True)
    rm=lambda a:20*np.log10(np.sqrt((a**2).mean())+1e-9);print('frase       voz   música  golpes  noche | voz sobre lo demás')
    for f in TI['frases']: i,j=int(f['palabras'][0][1]*SR),int(f['hasta']*SR);a=[rm(q[i:j]*g) for q in (V,M,X,Y)];print(f"{f['id']:10s} {a[0]:6.1f} {a[1]:6.1f} {a[2]:6.1f} {a[3]:6.1f} | {a[0]-rm((M+X+Y)[i:j]*g):5.1f}")
    print('segundo a segundo:',' '.join(f'{rm(y[int(s*SR):int((s+1)*SR)]):.0f}' for s in range(int(DUR))));print(subprocess.run(['ffmpeg','-nostdin','-hide_banner','-i',SAL,'-af','ebur128=peak=true','-f','null','-'],stderr=subprocess.PIPE,text=True).stderr.split('Summary:')[-1].replace('\n',' ')[:420]);print('listo en %.0f s'%(time.time()-t0))
