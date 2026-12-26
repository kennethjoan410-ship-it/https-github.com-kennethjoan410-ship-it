# La música del video, original. La idea: la compone el propio motor.
#   · la batería sigue sus explosiones (lado izquierdo = bombo, lado derecho = tarola)
#   · cada cilindro es una nota de la escala de LA; al sonar en su orden (1-8-4-3-6-5-7-2) sale la melodía
#   · a 3,320 vueltas por minuto el motor explota 221 veces por segundo: casi exacto un LA (220 Hz), así que el rugido va afinado con la música
# Cada escena tiene su función(b, t, n, x): t = segundo en que empieza, n = pulsos que dura, x = momentos importantes.
import banda as BA
from banda import BAJO,LIMPIA,MUTE,ROCK,ORG,PAD,CAMP,CUER,TROMB,DR,MAR,PIZ,TUBA,VIB,EP,ARPA
ORD=[1,8,4,3,6,5,7,2];NOTA={1:69,2:71,3:73,4:74,5:76,6:78,7:79,8:81}
BASE={1:33,8:33,4:38,3:37,6:38,5:40,7:43,2:40}                                             # el bajo que acompaña a cada nota
AC={1:[57,61,64],8:[57,61,64],4:[57,62,66],3:[57,61,64],6:[57,62,66],5:[57,61,64],7:[55,59,62],2:[56,59,64]}
A5,D5,E5,G5=[45,52,57],[50,57,62],[52,59,64],[43,50,55]
class Pieza:
    def __init__(s,B): s.B=B;s.m=B/2
    def bajo(s,b,t,L,v=98,k=.82): [b.n(t+p*s.m,s.m*k,BAJO,q,v) for p,q in L]
    def melodia(s,b,t,paso,N,ch=TROMB,oct=0,v=78,k=.85,desde=0): [b.n(t+i*paso,paso*k,ch,NOTA[ORD[(i+desde)%8]]+12*oct,v+(6 if i%4==0 else 0)) for i in range(N)]
    def golpe(s,b,t,v=108,ac=A5,met=True,largo=1.0):
        b.g(t,36,v+8);b.g(t,49,v-24);b.n(t,s.B*largo,BAJO,ac[0]-12,v);b.ac(t,s.B*largo,ROCK,ac,v-14)
        if met: b.ac(t,s.B*.45,TROMB,[ac[2],ac[2]+4,ac[2]+7],v-20)
    # ---------- 1. gancho ----------
    def gancho(s,b,t,n,x):
        B,m=s.B,s.m;s.golpe(b,t,104,met=False,largo=.9);BA.bateria_v8(b,t,m,88)if n>4 else None
        s.bajo(b,t,((1,45),(2,43),(3,33),(4,40),(5,33),(6,36)),100)
        for p in range(1,7): b.n(t+p*m,m*.4,MUTE,57 if p%3==0 else 45,72)
        g=x['g1'];b.E=[e for e in b.E if not(e[0]>g-.03 and e[2]==DR)]                      # «¡once mil veces!»: todo se calla para el golpe
        s.golpe(b,g,110,largo=2.0);b.g(g,57,70);t2=x['g2'];[b.g(t2-B*(1-i*.25),38,58+9*i) for i in range(4)]
        k=int(round((t+n*B-t2)/B));b.g(t2,57,64);pr=3 if k>3 else 0
        for i in range(pr): s.golpe(b,t2+i*B,104,[q+(0,3,5)[i] for q in A5],met=False,largo=.9);b.g(t2+i*B+m,42,60)   # tres golpes que suben, uno por probadita
        for i in range(pr,k):
            q=t2+i*B;b.g(q,36,96);b.g(q+m,42,58);b.g(q,42,70)
            if i%2: b.g(q,38,84);b.g(q,39,60)
            b.ac(q+m,m*.5,LIMPIA,[57,61,64,67] if i%4<2 else [57,62,66,69],76,.006)
        s.bajo(b,t2,[(p,(33,45,43,33,36,37,38,40,33,45,43,40)[p%12]) for p in range(2*pr,2*k)],96)
        [b.g(t+n*B-B*.5+i*B/8,(50,48,45,43)[i],84+5*i) for i in range(4)]
    # ---------- 2. la cámara entra y el tiempo se frena (mezcla.py lo pone lento, como un disco que se detiene) ----------
    def dentro(s,b,t,n,x):
        m=s.m;s.golpe(b,t,96,met=False);[BA.bateria_v8(b,t+i*8*m,m,94) for i in range(2)];s.bajo(b,t,[(p,(33,45,43,33,40,33,36,37)[p%8]) for p in range(1,2*n)],100)
        for p in range(2*n): b.n(t+p*m,m*.4,MUTE,45 if p%3 else 57,76)
        s.melodia(b,t,m,2*n,LIMPIA,0,72)
    # ---------- 3. ocho cilindros ----------
    def ocho(s,b,t,n,x):
        B,m=s.B,s.m
        for i,k in enumerate((45,49,52,54,57,55)[:n]): b.n(t+i*B,m*1.1,PIZ,k,92);b.n(t+i*B,m*.9,BAJO,k-12,82);b.g(t+i*B+m,37,50)
        for i in range(n): b.g(t+i*B,42,44);b.g(t+i*B,36,58) if i%2==0 else b.g(t+i*B,39,56)
        for i,q in enumerate(x['bolas']): b.n(q,.16,VIB,(69,71,73,74,76,78,80,81)[i],78,False);b.n(q,.12,MAR,(69,71,73,74,76,78,80,81)[i]-12,74,False)
        b.ac(x['c1'],B*.8,VIB,[62,66,69,74],86,.004);b.ac(x['c1'],m,TROMB,[62,66,69],60);b.ac(x['c2'],B*.9,VIB,[61,64,69,73],92,.004);b.ac(x['c2'],m,TROMB,[61,64,69],66)
        [b.g(t+n*B-B*.5+i*B/8,38,46+10*i) for i in range(4)]
    # ---------- 4. en V ----------
    def uve(s,b,t,n,x):
        B,m=s.B,s.m;q=x['v8'];d=q-t
        b.cc(t,CUER,11,40);[b.cc(t+d*i/16,CUER,11,40+80*i/16) for i in range(17)];b.ac(t,d*.97,CUER,[52,59,62,68],78);b.cc(q+.02,CUER,11,115)
        for i,k in enumerate((57,61,64,69,73,76)): b.n(x['tr']+.02+i*.045,.12,MAR,k,72+4*i,False);b.n(x['tr']+.24+i*.045,.12,MAR,k+4,76+4*i,False)
        for i in range(int(d/B)): b.g(t+i*B,36,84);b.n(t+i*B,m*.8,BAJO,40,92);b.g(t+i*B+m,42,56)
        N=8;[b.g(q-B+i*B/N,38,48+6.5*i) for i in range(N)]
        s.golpe(b,q,118,largo=1.6);b.g(q,57,84);b.ac(q,B*1.2,CUER,[57,61,64,69],92);b.n(q,.4,CAMP,93,70)
        f=t+n*B;[b.n(f-B+i*m,m*.8,BAJO,(36,37)[i],104) for i in range(2)];[b.g(f-B+i*m,(36,38)[i],90) for i in range(2)]
    # ---------- 5. la chispa ----------
    def chispa(s,b,t,n,x):
        B,m=s.B,s.m;e=x['ex'];b.cc(t,PAD,11,30);[b.cc(t+(e-t)*i/20,PAD,11,30+85*i/20) for i in range(21)]
        for k in (45,52,59,60): b.n(t,e-t-.12,PAD,k,78,False)
        for i in range(int((e-t-.1)/B)): b.g(t+i*B,76 if i%2 else 77,44);b.n(t+i*B,.10,PIZ,57 if i%2 else 52,58)
        L=[57,58,59,60,61,62,63,64,65,66,67,68];d=(e-.14-x['gas'])/len(L);[b.n(x['gas']+i*d,d*1.4,CUER,k+7,48+5*i,False) for i,k in enumerate(L)]   # la presión sube y sube
        b.n(e,B*3,BAJO,33,118);b.g(e,49,86);b.ac(e,B*2.4,ROCK,A5,82);[b.n(e,B*2.6,PAD,k,82,False) for k in (50,57,62,66)]
        a=x['baja'];z=t+n*B;L=(45,43,42,40,38,37,36,33);d=(z-a)/len(L);[(b.n(a+i*d,d*.9,BAJO,k,96),b.n(a+i*d,d*.8,TROMB,k+12,60)) for i,k in enumerate(L)]   # baja junto con el pistón
        for i in range(int(round((z-a)/B))): b.g(a+i*B,36,80);b.g(a+i*B+m,42,48)
    # ---------- 6. el cigüeñal: cada explosión toca la nota de su cilindro, cada vez más rápido ----------
    def ciguenal(s,b,t,n,x):
        B,m=s.B,s.m;L=[(q,c) for q,c,_ in x['exp'] if q<x['real']-.02];u=-1
        for q,c in L:
            if q-u<.060: continue
            u=q;b.n(q,.16,MAR,NOTA[c],80,False);b.n(q,.16,ORG,NOTA[c]-12,66,False);b.n(q,.14,PIZ,BASE[c]+12,72,False);b.g(q,36 if c%2 else 38,66)
        for i in range(int((x['real']-t)/B)): b.g(t+i*B,42,46)
        q=t+7*B if n>=10 else x['real'];k=int(round((t+n*B-q)/m));s.golpe(b,q,114);BA.bateria_v8(b,q,m,110)
        b.E=[e for e in b.E if not(e[0]>=t+n*B-.01 and e[0]<t+n*B+9)];s.bajo(b,q,[(p,(33,45,33,45,38,50,40,52)[p%8]) for p in range(k)],112)
        for p in range(k): b.n(q+p*m,m*.42,MUTE,45,86);b.n(q+p*m,m*.42,MUTE,52,78)
        s.melodia(b,q,m,k,TROMB,0,86)
    # ---------- 7. los cuatro pasos ----------
    def pasos(s,b,t,n,x):
        B,m=s.B,s.m;c=x['c1'];k=int(round((c-t)/B))
        for i in range(k):
            q=t+i*B;b.g(q,36 if i%2==0 else 38,84 if i%2==0 else 72);b.g(q,42,56);b.g(q+m,42,44);b.ac(q+m,m*.5,LIMPIA,[57,61,64,67] if i%4<2 else [57,62,66,69],70,.006)
        s.bajo(b,t,[(p,(33,33,45,43,38,38,50,45,40,40,43,44)[p%12]) for p in range(2*k)],92)
        for i,q in enumerate(x['tarj']): b.n(q,.2,VIB,(69,73,76,81)[i],82,False)
        S=B/4
        # chupa: sube · aprieta: se amontona · ¡pum! · saca: baja
        b.n(c,2*B*.95,BAJO,33,100);b.g(c,36,96);[b.n(c+i*S,S*1.4,MAR,k_,74+2*i) for i,k_ in enumerate((57,61,64,69,73,76,81,85))];b.ac(c,2*B*.9,CUER,[57,61,64],62)
        q=c+2*B;b.n(q,2*B*.95,BAJO,40,100);b.g(q,36,92);h=0;i=0
        while h<2*B-.03: b.n(q+h,.07,MAR,76+min(i//3,4),66+2.4*i);b.g(q+h,45 if i%2 else 48,44+2.6*i);h+=max(.21-.012*i,.055);i+=1
        [b.n(q+j*2*B/6,2*B/6*1.3,CUER,k_,60+7*j,False) for j,k_ in enumerate((64,65,66,67,68,68))]
        q=c+4*B;s.golpe(b,q,118,largo=1.5);b.ac(q,B*1.4,ORG,[57,61,64,69],86);b.g(q+B,38,86);b.g(q+1.5*B,36,80)
        q=c+6*B;b.n(q,2*B*.9,BAJO,33,96);b.g(q,36,88);[b.n(q+i*S,S*1.4,MAR,k_,82-3*i) for i,k_ in enumerate((85,81,76,73,69,64,61,57))];b.n(q,B*1.5,TROMB,64,72);[b.pb(q+B*.5+i*.03,TROMB,-7*i/18) for i in range(19)];b.pb(q+B*1.7,TROMB,0);b.g(q+B,39,66)
    # ---------- 8. ¿y si explotaran los ocho juntos? ----------
    def juntos(s,b,t,n,x):
        B,m=s.B,s.m;j=x['j'];[b.n(t+i*.034,.7,ARPA,k,64+i,False) for i,k in enumerate((57,59,61,63,65,67,69,71,73,75,77,79,81,83))]
        i=0
        while t+.5+i*.115<j-.30: b.n(t+.5+i*.115,.2,VIB,(69,73,77,81,77,73)[i%6],56+i,False);i+=1                                                   # sueño: escala de tonos enteros
        [b.n(t,j-t-.25,PAD,k,64,False) for k in (57,61,65)];[b.g(j-.62+k*.06,38,40+7*k) for k in range(9)]
        b.n(j,B*2.4,BAJO,28,118);b.g(j,49,104);b.g(j,57,96);b.g(j,36,120)
        for a,k in ((x['no1'],45),(x['no2'],44)): b.n(a+.10,.30,TUBA,k-5,84);b.n(a+.10,.30,TROMB,k+7,62)
        b.n(x['no2']+.42,.45,TUBA,33,78);[b.n(t+n*B-.34+i*.028,.4,ARPA,k,60+2*i,False) for i,k in enumerate((57,61,64,69,73,76,81,85,88,93))]
    # ---------- 9. ¡ah, se turnan!: la melodía, un cilindro por pulso ----------
    def turno(s,b,q,c,v=1.0):
        m=s.m;iz=c%2;b.n(q,s.B*.9,CAMP,NOTA[c]+12,84*v);b.n(q,s.B*.8,TROMB,NOTA[c],82*v);b.n(q,s.B*.8,VIB,NOTA[c],80*v);b.n(q,m*1.5,BAJO,BASE[c],104*v);b.ac(q+m,m*.5,LIMPIA,AC[c],76*v,.006);b.ac(q,s.B*.8,ORG,AC[c],60*v)
        b.g(q,36 if iz else 38,(106 if iz else 98)*v);b.g(q+m,42,58*v)
    def turnos(s,b,t,n,x):
        B,m=s.B,s.m;[b.n(t+.02+i*.055,.5,CAMP,k,80+3*i,False) for i,k in enumerate((81,85,88,93))]
        for i in range(1,4): b.g(t+i*B,39,58);b.g(t+i*B,42,50);b.ac(t+i*B,m*.6,LIMPIA,[57,61,64,67],66,.006);b.n(t+i*B,m*.9,BAJO,(33,40,43)[i-1],90)
        [b.g(x['t0']-B*.5+i*B/8,(50,48,45,43)[i],72+7*i) for i in range(4)]
        for i,c in enumerate(ORD): s.turno(b,x['t0']+i*B,c)
    # ---------- 10. cuatro en cada vuelta ----------
    def vuelta(s,b,t,n,x):
        B,m=s.B,s.m;v=x['tv'];[s.turno(b,t+i*B,ORD[i],1.0) for i in range(4)];[b.g(v-B+i*B/8,38,46+7*i) for i in range(8)]
        k=int(round((t+n*B-v)/m));s.golpe(b,v,118);b.g(v,57,90);[BA.bateria_v8(b,v+j*8*m,m,112) for j in range((k+7)//8)];fin=t+n*B;b.E=[e for e in b.E if not(e[0]>=fin-.01 and e[0]<fin+3)]
        s.bajo(b,v,[(p,(33,45,33,45,38,50,43,40)[p%8]) for p in range(k)],114);s.melodia(b,v,m,k,TROMB,0,92);s.melodia(b,v,m,k,ORG,0,78)
        for p in range(k): r=(45,45,45,45,50,45,43,52)[p%8];b.n(v+p*m,m*.42,MUTE,r,88);b.n(v+p*m,m*.42,MUTE,r+7,80)
        for p in range(0,k,4): b.ac(v+p*m,m*3.4,ROCK,(A5,D5)[(p//4)%2],86)
    # ---------- 11. ¿y por qué no se rompe? ----------
    def porque(s,b,t,n,x):
        B,m=s.B,s.m;b.g(t,36,96);b.g(t,49,60);b.n(t,m*.8,BAJO,33,108)
        for p,k in ((2,64),(3,63),(4,64),(6,70)): b.n(t+p*m,m*.9 if p<6 else B,PIZ,k,86);b.n(t+p*m,m*.8,PIZ,k-12,76)
        for p in (2,6): b.g(t+p*m,37,60)
        [b.n(t+B,B*3,PAD,k,58,False) for k in (52,58,62)]
    # ---------- 12. el aceite: suave y resbaloso ----------
    def aceite(s,b,t,n,x):
        B,m=s.B,s.m;h=n//2
        for a,N in ((0,[54,57,61,64]),(h,[54,57,59,62])): b.ac(t+a*B,h*B*.97,EP,N,78,.018);b.ac(t+a*B,h*B*.97,PAD,[N[0],N[2]],56)
        for a,k,p in ((0,38,2),(1.5,42,1),(3,45,0),(h,47,-2),(h+1.5,42,1),(h+3,40,0)):                                                          # el bajo se desliza
            q=t+a*B
            if q<t+n*B-.05: b.n(q,B*1.35,BAJO,k,98);[b.pb(q+i*.016,BAJO,-p*(1-i/9)) for i in range(10)] if p else None
        for i in range(n): b.g(t+i*B,42,38);b.g(t+i*B+m*1.15,42,28);b.g(t+i*B,37,46) if i%2 else b.g(t+i*B,36,58)
        for i,k in enumerate((73,76,78,81,78,76)): b.n(t+(1+i)*B+m*.15,B*.9,VIB,k,52)
    # ---------- 13. el agua: marimba que corre ----------
    def agua(s,b,t,n,x):
        B,m=s.B,s.m;S=B/4;h=n//2
        for a,N,r in ((0,(59,62,66,69,74,69,66,62),35),(h,(56,59,62,64,68,71,68,64),40)):
            for i in range(int((n-h if a else h)*4)): b.n(t+a*B+i*S,S*1.8,MAR if i%2 else VIB,N[i%8]+(12 if a and i>=8 else 0),62+(10 if i%4==0 else 0))
            b.n(t+a*B,h*B*.95,BAJO,r,90);b.ac(t+a*B,h*B*.95,PAD,[N[0],N[2],N[3]],58);b.ac(t+a*B,h*B*.9,EP,[N[1],N[2],N[3]],60,.02)
        for i in range(2*n): b.g(t+i*m,70,48 if i%2 else 62)
        for i in range(n): b.g(t+i*B,36 if i%2==0 else 37,62)
    # ---------- 14. el elefante: tuba y pisotones ----------
    def elefante(s,b,t,n,x):
        B,m=s.B,s.m;e,l=x['ex'],x['el'];i=0
        while t+i*B<e-.15: b.n(t+i*B,m*1.1,TUBA,(33,40)[i%2],104);b.g(t+i*B,41,88);b.g(t+i*B,36,92);b.ac(t+i*B+m,m*.5,TROMB,[57,60,64],60);i+=1
        s.golpe(b,e,112,met=False,largo=1.4);N=int((l-e-.25)/m);[(b.n(e+.25+j*m,m*.9,TROMB,57+j,66+5*j),b.n(e+.25+j*m,m*.9,TUBA,40+j,84),b.g(e+.25+j*m,45,62+6*j)) for j in range(N)];[b.g(l-B*.75+j*B/8,38,46+9*j) for j in range(6)]
        b.g(l,49,108);b.g(l,57,90);b.g(l,36,122);b.g(l,41,112);b.n(l,B*1.8,TUBA,33,116);b.n(l,B*1.6,BAJO,33,112);b.ac(l,B*1.1,TROMB,[57,61,64,67],96);b.ac(l,B*1.5,ROCK,A5,84)
        z=t+n*B;k=int(round((z-l)/B))
        for j in range(1,k): q=l+j*B;b.n(q,m*1.2,TUBA,(33,40,45,40)[j%4],104);b.g(q,41,96);b.g(q,36,88);b.ac(q+m,m*.5,LIMPIA,[57,61,64,67],76,.006);b.g(q+m,42,54)
        [b.g(z-B*.5+j*B/8,38,56+12*j) for j in range(4)]
    # ---------- 15. ¡once mil! ----------
    def remate(s,b,t,n,x):
        B,m=s.B,s.m;q=x['meta'];s.golpe(b,q,120,largo=1.8);b.g(q,57,98);b.ac(q,B*1.6,CUER,[57,61,64,69,73],96);b.ac(q,B*1.6,ORG,[57,61,64,69],84)
        for i,k in enumerate((81,85,88,93)): b.n(q+i*.07,.5,CAMP,k,86,False)
        for p,k in ((.0,69),(.75,69),(1.0,73),(1.5,76)): b.n(q+p*B,B*.45,TROMB,k,96)
        a=x['maq'];z=x['toca'];i=0                                                                                                                # «y la máquina ni se despeinó»: de puntitas
        while a+i*B<z-.12: b.n(a+i*B,m*.8,PIZ,(57,61,64,66,64)[i%5],84);b.n(a+i*B,m*.7,BAJO,(33,37,40,42,40)[i%5],86);b.g(a+i*B,42,46);b.g(a+i*B+m,37,48);i+=1
        [b.n(z+.10+i*.030,.2,MAR,k,72+i,False) for i,k in enumerate((57,60,63,66,69,72,75,78,81,84,87,90))];b.n(x['uy'],.26,TROMB,58,64);b.n(x['uy']+.28,.42,TROMB,52,64)
    # ---------- 16. ¡y a armarla otra vez!: redoble que desemboca en el principio ----------
    def armar(s,b,t,n,x):
        B,m=s.B,s.m;N=n*4
        for i in range(N): b.g(t+i*B/4,38,(40 if i%2 else 54)+44*(i/N)**1.4);
        for i in range(2*n): b.n(t+i*m,m*.8,BAJO,33+min(i,7),84+3*i);b.g(t+i*m,36,70+4*i) if i%2==0 else None
        for i in range(2*n-2): b.n(t+m+i*m,m*.7,PIZ,57+i,74+2*i)
        b.ac(t+(n-1)*B,B*.9,TROMB,[56,59,64],88);b.ac(t+(n-1)*B,B*.9,ROCK,E5,80)
