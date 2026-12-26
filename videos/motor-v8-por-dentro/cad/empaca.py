"""junta todas las piezas en un solo archivo para la página (modelo/motor.bin y modelo/motor.json)"""
import numpy as np,glob,json,os
A=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(A,'piezas'); S=os.path.join(A,'..','modelo'); M={}; B=[]; o=0; nt=0
for f in sorted(glob.glob(D+'/*.npz')):
    k=os.path.basename(f)[:-4]; z=np.load(f); p=z['p'].astype('<f4'); n=np.c_[np.clip(z['n'],-1,1)*127,np.clip(z['m'],0,1)*127].round().astype('i1'); i=z['i'].reshape(-1); i=i.astype('<u4') if len(p)>65535 else i.astype('<u2'); e={}
    for q,a in (('p',p),('n',n),('i',i)):
        b=a.tobytes(); e[q]=[o,a.size]; b+=b'\0'*(-len(b)%4); B.append(b); o+=len(b)
    e['g']=int(len(p)>65535); M[k]=e; nt+=len(i)//3
open(S+'/motor.bin','wb').write(b''.join(B)); json.dump(M,open(S+'/motor.json','w')); print(len(M),'piezas',nt,'triángulos',round(o/1e6,2),'MB')
